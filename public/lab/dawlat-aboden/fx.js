// Aboden Assets — country/fx.js — مؤثرات «دولة عبودين»: نار ودخان وانفجارات (جسيمات في نداءي رسم فقط)،
// و«المنظر المصغّر»: معالجة بعد الرسم تخلّي العالم يبان مثل مجسّم صغير مصوّر بعدسة ماكرو —
// عمق ميدان (tilt-shift) يغبّش فوق وتحت ويبعد عن نقطة التركيز، وتلوين ذهبي دافئ، وتباين وتشبع أعلى، وتعتيم أطراف وحبيبات فيلم.
(function (g) {
  'use strict';
  const FX = g.CFX = {};
  let T, scene, camera, renderer;
  const rand = (a, b) => a + Math.random() * (b - a);

  // ---------- قوام الجسيمات (تُرسم بالكود) ----------
  function puffTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
    for (let i = 0; i < 7; i++) { const px = 32 + rand(-9, 9), py = 32 + rand(-9, 9), r = rand(14, 24), gr = x.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
    const t = new T.CanvasTexture(c); return t; }
  function flameTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 34, 0, 32, 34, 30);
    gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.25, 'rgba(255,220,120,0.95)'); gr.addColorStop(0.6, 'rgba(255,120,30,0.5)'); gr.addColorStop(1, 'rgba(120,20,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c); }
  function dotTex() { const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(8, 8, 6, 0, 7); x.fill(); return new T.CanvasTexture(c); }

  // ---------- نظام جسيمات: Points واحد بخصائص لكل جسيم ----------
  function system(n, tex, additive) {
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 4), size = new Float32Array(n), rot = new Float32Array(n);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('pcol', new T.BufferAttribute(col, 4)); geo.setAttribute('psize', new T.BufferAttribute(size, 1)); geo.setAttribute('prot', new T.BufferAttribute(rot, 1));
    const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending,
      uniforms: { map: { value: tex }, scale: { value: 600 }, fogColor: { value: new T.Color() }, fogNear: { value: 100 }, fogFar: { value: 600 } },
      vertexShader: `attribute vec4 pcol; attribute float psize; attribute float prot; varying vec4 vC; varying float vR; varying float vFog; uniform float scale; uniform float fogNear; uniform float fogFar;
        void main(){ vC = pcol; vR = prot; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = psize * scale / max(0.5, -mv.z); gl_Position = projectionMatrix * mv; vFog = smoothstep(fogNear, fogFar, -mv.z); }`,
      fragmentShader: `uniform sampler2D map; uniform vec3 fogColor; varying vec4 vC; varying float vR; varying float vFog;
        void main(){ vec2 p = gl_PointCoord - 0.5; float c = cos(vR), s = sin(vR); p = vec2(c * p.x - s * p.y, s * p.x + c * p.y) + 0.5; vec4 t = texture2D(map, p);
          vec4 o = t * vC; ${additive ? 'o.rgb *= (1.0 - vFog); o.rgb *= o.a;' : 'o.rgb = mix(o.rgb, fogColor, vFog);'} gl_FragColor = o; }` });
    const pts = new T.Points(geo, mat); pts.frustumCulled = false; pts.renderOrder = additive ? 3 : 2; scene.add(pts);
    const P = []; for (let i = 0; i < n; i++) P.push({ life: 0 });
    return { n, pos, col, size, rot, geo, mat, pts, P, next: 0, additive };
  }
  function emit(S, o) { // o: x,y,z, vx,vy,vz, life, s0, s1, c0 [r,g,b,a], c1, rot, vr, drag, grav
    const p = S.P[S.next]; S.next = (S.next + 1) % S.n; Object.assign(p, { t: 0, rot: rand(0, 6.28), vr: rand(-0.6, 0.6), drag: 0.6, grav: 0 }, o); p.life = o.life; return p; }
  function stepSys(S, dt) {
    let alive = 0;
    for (let i = 0; i < S.n; i++) { const p = S.P[i];
      if (p.life <= 0 || p.t >= p.life) { S.size[i] = 0; S.col[i * 4 + 3] = 0; continue; }
      p.t += dt; const k = Math.min(1, p.t / p.life), f = Math.exp(-p.drag * dt);
      p.vx *= f; p.vz *= f; p.vy = p.vy * f - p.grav * dt; p.x += (p.vx + WIND[0]) * dt; p.y += p.vy * dt; p.z += (p.vz + WIND[1]) * dt; p.rot += p.vr * dt;
      if (p.floor != null && p.y < p.floor) { p.y = p.floor; p.vy *= -0.3; p.vx *= 0.5; p.vz *= 0.5; }
      S.pos[i * 3] = p.x; S.pos[i * 3 + 1] = p.y; S.pos[i * 3 + 2] = p.z;
      const fadeIn = Math.min(1, p.t / (p.fin || 0.08)), a = p.c0[3] + (p.c1[3] - p.c0[3]) * k;
      S.col[i * 4] = p.c0[0] + (p.c1[0] - p.c0[0]) * k; S.col[i * 4 + 1] = p.c0[1] + (p.c1[1] - p.c0[1]) * k; S.col[i * 4 + 2] = p.c0[2] + (p.c1[2] - p.c0[2]) * k; S.col[i * 4 + 3] = a * fadeIn;
      S.size[i] = p.s0 + (p.s1 - p.s0) * Math.sqrt(k); S.rot[i] = p.rot; alive++;
    }
    S.geo.attributes.position.needsUpdate = S.geo.attributes.pcol.needsUpdate = S.geo.attributes.psize.needsUpdate = S.geo.attributes.prot.needsUpdate = true;
    return alive;
  }
  const WIND = [0.8, 0.3];
  let SMOKE, FIRE, DEBRIS, lights = [], fires = [], booms = [], snd = null, ground = null, flash = null;

  FX.init = function (opt) {
    T = opt.THREE; scene = opt.scene; camera = opt.camera; renderer = opt.renderer; ground = opt.groundAt; snd = opt.sound || null;
    const q = opt.quality || 'med', mul = q === 'low' ? 0.5 : q === 'high' ? 1.4 : 1;
    SMOKE = system(Math.round(1400 * mul), puffTex(), false); FIRE = system(Math.round(900 * mul), flameTex(), true); DEBRIS = system(300, dotTex(), false);
    for (let i = 0; i < (q === 'low' ? 1 : 3); i++) { const l = new T.PointLight(0xff8a30, 0, 30, 2); scene.add(l); lights.push(l); }
    flash = new T.PointLight(0xffc070, 0, 120, 2); scene.add(flash);
  };
  // نار دائمة (سيارة محترقة، برميل): size 0.5 برميل … 2 شاحنة
  FX.addFire = (x, y, z, size) => { fires.push({ x, y, z, size, acc: 0, sacc: 0 }); };
  // انفجار: كرة نار ودخان وشظايا وومضة وصوت، ويرجّع شدة الهزة حسب البعد
  FX.explode = function (x, z, power) {
    power = power || 1; const y = ground(x, z);
    for (let i = 0; i < 46 * power; i++) { const a = rand(0, 6.28), up = rand(0.2, 1), sp = rand(4, 14) * power;
      emit(FIRE, { x, y: y + 0.5, z, vx: Math.cos(a) * sp * (1 - up * 0.5), vy: up * sp * 0.9, vz: Math.sin(a) * sp * (1 - up * 0.5), life: rand(0.35, 0.8), s0: rand(1.5, 3) * power, s1: rand(4, 7) * power, c0: [1, 0.9, 0.6, 1], c1: [0.8, 0.2, 0.02, 0], drag: 3.2 }); }
    for (let i = 0; i < 34 * power; i++) { const a = rand(0, 6.28), sp = rand(1, 6) * power;
      emit(SMOKE, { x: x + rand(-1, 1), y: y + rand(0.5, 3), z: z + rand(-1, 1), vx: Math.cos(a) * sp, vy: rand(1.5, 5), vz: Math.sin(a) * sp, life: rand(4, 9), s0: rand(2, 4) * power, s1: rand(9, 16) * power, c0: [0.16, 0.13, 0.11, 0.85], c1: [0.42, 0.38, 0.33, 0], drag: 1.3, fin: 0.3 }); }
    for (let i = 0; i < 26 * power; i++) { const a = rand(0, 6.28), sp = rand(6, 18);
      emit(DEBRIS, { x, y: y + 0.6, z, vx: Math.cos(a) * sp * 0.6, vy: rand(6, 16), vz: Math.sin(a) * sp * 0.6, life: rand(1.5, 3), s0: rand(0.12, 0.3), s1: 0.12, c0: [0.08, 0.07, 0.06, 1], c1: [0.1, 0.09, 0.08, 1], grav: 18, drag: 0.2, floor: y + 0.05 }); }
    // حلقة غبار على الأرض
    for (let i = 0; i < 36; i++) { const a = i / 36 * 6.28 + rand(-0.08, 0.08), sp = rand(9, 16); emit(SMOKE, { x: x + Math.cos(a) * 2, y: y + 0.4, z: z + Math.sin(a) * 2, vx: Math.cos(a) * sp, vy: rand(0.2, 1.2), vz: Math.sin(a) * sp, life: rand(1.6, 3), s0: 2.5, s1: rand(8, 12), c0: [0.72, 0.6, 0.44, 0.32], c1: [0.8, 0.7, 0.55, 0], drag: 2.4, fin: 0.15 }); }
    booms.push({ x, y, z, t: 0, power });
    const d = Math.hypot(x - camera.position.x, z - camera.position.z);
    if (snd) snd(power, d);
    return Math.max(0, 1 - d / (90 * power)) * power;
  };
  FX.step = function (dt, fog) {
    const cx = camera.position.x, cz = camera.position.z;
    // النار الدائمة: لهب وجمر ودخان أسود يرتفع ويميل مع الريح
    const near = [];
    for (const f of fires) { const d = Math.hypot(f.x - cx, f.z - cz); if (d > 450) continue; near.push([d, f]);
      f.acc += dt * 34 * f.size * (d < 200 ? 1 : 0.5); while (f.acc > 1) { f.acc--; emit(FIRE, { x: f.x + rand(-0.6, 0.6) * f.size, y: f.y + rand(0, 0.4), z: f.z + rand(-0.6, 0.6) * f.size, vx: rand(-0.4, 0.4), vy: rand(1.8, 3.4) * Math.sqrt(f.size), vz: rand(-0.4, 0.4), life: rand(0.45, 1.0), s0: rand(1.3, 2.1) * f.size, s1: rand(0.3, 0.8) * f.size, c0: [1, 0.78, 0.35, 0.95], c1: [0.9, 0.22, 0.04, 0], drag: 0.8 }); }
      f.sacc += dt * 7 * f.size; while (f.sacc > 1) { f.sacc--; emit(SMOKE, { x: f.x + rand(-0.4, 0.4), y: f.y + 1.2 * f.size, z: f.z + rand(-0.4, 0.4), vx: rand(-0.3, 0.3), vy: rand(1.6, 2.6) * Math.sqrt(f.size), vz: rand(-0.3, 0.3), life: rand(6, 11), s0: rand(1.2, 2) * f.size, s1: rand(7, 12) * f.size, c0: [0.09, 0.08, 0.07, 0.75], c1: [0.32, 0.3, 0.28, 0], drag: 0.15, fin: 0.5 }); } }
    near.sort((a, b) => a[0] - b[0]);
    lights.forEach((l, i) => { const n = near[i]; if (!n) { l.intensity = 0; return; } const f = n[1]; l.position.set(f.x, f.y + 1.2 * f.size, f.z); l.intensity = (1.4 + Math.random() * 0.8) * f.size; l.distance = 14 + 10 * f.size; });
    for (let i = booms.length - 1; i >= 0; i--) { const b = booms[i]; b.t += dt; if (b.t > 0.5) { booms.splice(i, 1); continue; } }
    const b = booms[booms.length - 1]; if (b) { flash.position.set(b.x, b.y + 3, b.z); flash.intensity = 18 * b.power * Math.max(0, 1 - b.t / 0.45); } else flash.intensity = 0;
    stepTr(dt);
    for (const S of [SMOKE, FIRE, DEBRIS]) { S.mat.uniforms.scale.value = renderer.domElement.height / 2 / Math.tan(camera.fov * Math.PI / 360) * 0.5; if (fog) { S.mat.uniforms.fogColor.value.copy(fog.color); S.mat.uniforms.fogNear.value = fog.near; S.mat.uniforms.fogFar.value = fog.far; } stepSys(S, dt); }
  };

  // ---------- الهجولة: دخان الكفرات وآثار التفحيط ----------
  // دخان أبيض على الأسفلت، وغبار بلون الأرض على الرمل والتراب
  FX.tireSmoke = function (x, y, z, vx, vz, k, sandy) {
    const c0 = sandy ? [0.78, 0.66, 0.5, 0.5 * k] : [0.92, 0.92, 0.94, 0.55 * k], c1 = sandy ? [0.84, 0.74, 0.6, 0] : [0.85, 0.85, 0.88, 0];
    emit(SMOKE, { x: x + rand(-0.3, 0.3), y: y + 0.25, z: z + rand(-0.3, 0.3), vx: vx * 0.25 + rand(-0.6, 0.6), vy: rand(0.4, 1.3), vz: vz * 0.25 + rand(-0.6, 0.6), life: rand(1.4, 2.8) * (0.6 + k * 0.6), s0: rand(0.8, 1.4), s1: rand(4, 7) * (0.6 + 0.5 * k), c0, c1, drag: 1.6, fin: 0.12 });
  };
  // آثار الكفرات: شرائط سوداء على الأرض (حلقة دوّارة، الأقدم ينمسح)
  let SK = null;
  function skidInit() {
    const N = 1600, pos = new Float32Array(N * 4 * 3), idx = new Uint32Array(N * 6);
    for (let i = 0; i < N; i++) { const a = i * 4; idx.set([a, a + 1, a + 2, a + 1, a + 3, a + 2], i * 6); }
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setIndex(new T.BufferAttribute(idx, 1));
    const mat = new T.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, side: T.DoubleSide });
    const m = new T.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = 1; scene.add(m);
    SK = { N, pos, geo, m, i: 0, last: {} };
  }
  // key: عجلة (مثلاً 'rl')، w عرض الأثر. استدعِها كل إطار وقت الانزلاق، وFX.skidEnd(key) لما يوقف
  FX.skid = function (key, x, y, z, w) {
    if (!SK) skidInit(); const L = SK.last[key]; SK.last[key] = { x, y, z };
    if (!L) return; const dx = x - L.x, dz = z - L.z, d = Math.hypot(dx, dz); if (d < 0.05 || d > 3) { if (d > 3) SK.last[key] = { x, y, z }; return; }
    const nx = -dz / d * w / 2, nz = dx / d * w / 2, o = SK.i * 12, P = SK.pos;
    P.set([L.x + nx, L.y + 0.04, L.z + nz, L.x - nx, L.y + 0.04, L.z - nz, x + nx, y + 0.04, z + nz, x - nx, y + 0.04, z - nz], o);
    SK.i = (SK.i + 1) % SK.N; SK.geo.attributes.position.needsUpdate = true;
  };
  FX.skidEnd = key => { if (SK) delete SK.last[key]; };

  // ---------- الأسلحة: ومضة الفوهة وخط الطلقة وشرار الإصابة ----------
  let TR = null;
  function trInit() {
    const N = 48, pos = new Float32Array(N * 6), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    const mat = new T.LineBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false });
    const l = new T.LineSegments(geo, mat); l.frustumCulled = false; l.renderOrder = 4; scene.add(l); TR = { N, pos, geo, l, i: 0, life: new Float32Array(N) };
    TR.light = new T.PointLight(0xffc060, 0, 10, 2); scene.add(TR.light); TR.lt = 0;
  }
  FX.shot = function (x0, y0, z0, x1, y1, z1, big) {
    if (!TR) trInit(); const i = TR.i; TR.i = (i + 1) % TR.N;
    const t = 0.12 + Math.random() * 0.3; // الخط يبدأ من قدّام الفوهة شوي عشان ما يغطي السلاح
    TR.pos.set([x0 + (x1 - x0) * t * 0.05, y0 + (y1 - y0) * t * 0.05, z0 + (z1 - z0) * t * 0.05, x1, y1, z1], i * 6); TR.life[i] = 0.06; TR.geo.attributes.position.needsUpdate = true;
    for (let k = 0; k < (big ? 5 : 3); k++) emit(FIRE, { x: x0, y: y0, z: z0, vx: (x1 - x0) * 0.02 + rand(-0.5, 0.5), vy: rand(-0.3, 0.5), vz: (z1 - z0) * 0.02 + rand(-0.5, 0.5), life: rand(0.04, 0.09), s0: big ? 0.9 : 0.55, s1: 0.1, c0: [1, 0.9, 0.55, 1], c1: [1, 0.5, 0.1, 0], drag: 6 });
    emit(SMOKE, { x: x0, y: y0, z: z0, vx: rand(-0.3, 0.3), vy: rand(0.2, 0.6), vz: rand(-0.3, 0.3), life: rand(0.6, 1.2), s0: 0.25, s1: big ? 1.6 : 1, c0: [0.85, 0.85, 0.85, 0.35], c1: [0.9, 0.9, 0.9, 0], drag: 1.5 });
    TR.light.position.set(x0, y0, z0); TR.light.intensity = big ? 5 : 3.5; TR.lt = 0.05;
  };
  // إصابة: شرار وغبار (أسلوب روبلكس — بدون دم)
  FX.hit = function (x, y, z, soft) {
    for (let k = 0; k < (soft ? 4 : 7); k++) emit(soft ? SMOKE : DEBRIS, soft ? { x, y, z, vx: rand(-1, 1), vy: rand(0.2, 1.2), vz: rand(-1, 1), life: rand(0.3, 0.6), s0: 0.3, s1: 0.9, c0: [1, 1, 1, 0.6], c1: [1, 1, 1, 0], drag: 3 }
      : { x, y, z, vx: rand(-3, 3), vy: rand(1, 4), vz: rand(-3, 3), life: rand(0.3, 0.7), s0: 0.09, s1: 0.05, c0: [1, 0.85, 0.4, 1], c1: [0.4, 0.3, 0.2, 1], grav: 12, drag: 0.5 });
  };
  function stepTr(dt) { if (!TR) return; let ch = false; for (let i = 0; i < TR.N; i++) if (TR.life[i] > 0) { TR.life[i] -= dt; if (TR.life[i] <= 0) { TR.pos.fill(0, i * 6, i * 6 + 6); ch = true; } } if (ch) TR.geo.attributes.position.needsUpdate = true; TR.lt -= dt; if (TR.lt <= 0) TR.light.intensity = 0; }

  // ---------- المنظر المصغّر (معالجة بعد الرسم) ----------
  const POST = FX.post = { on: false, focus: 20, range: 18, tilt: 1, strength: 1 };
  let rtMain, rtA, rtB, quad, qScene, qCam, mBlurH, mBlurV, mFinal, W = 0, H = 0;
  const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  function setupPost() {
    // المشهد يترسم خطياً بدون tone mapping في هدف عائم (نفس النتيجة في كل إصدارات three)، والتحويل لـ sRGB والـ ACES في آخر مرحلة
    rtMain = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: T.HalfFloatType }); rtMain.depthTexture = new T.DepthTexture(4, 4); rtMain.depthTexture.type = T.UnsignedIntType;
    rtA = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: T.HalfFloatType }); rtB = rtA.clone();
    const common = { tDepth: { value: null }, near: { value: 0.1 }, far: { value: 2600 }, focus: { value: 20 }, range: { value: 18 }, tilt: { value: 1 }, strength: { value: 1 } };
    // الغباش لكل بكسل (coc): حسب بعده عن مسافة التركيز + حسب بعده عن منتصف الشاشة عمودياً (tilt-shift)
    const COC = `uniform sampler2D tDepth; uniform float near; uniform float far; uniform float focus; uniform float range; uniform float tilt; uniform float strength;
      float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
      float coc(vec2 uv){ float d = lin(texture2D(tDepth, uv).x); float dc = clamp(abs(d - focus) / range, 0.0, 1.0); float tc = smoothstep(0.08, 0.42, abs(uv.y - 0.47)) * tilt; return clamp(max(dc * 0.85, tc), 0.0, 1.0) * strength; }`;
    const BLUR = dir => `uniform sampler2D tColor; uniform vec2 px; varying vec2 vUv; ${COC}
      void main(){ float c0 = ${dir === 'h' ? 'coc(vUv)' : 'texture2D(tColor, vUv).a'}; vec4 acc = vec4(0.0); float wsum = 0.0;
        for (int i = -6; i <= 6; i++) { vec2 o = ${dir === 'h' ? 'vec2(float(i), 0.0)' : 'vec2(0.0, float(i))'} * px * c0 * 2.2; vec2 u = vUv + o; float ci = ${dir === 'h' ? 'coc(u)' : 'texture2D(tColor, u).a'};
          float w = exp(-float(i * i) / 18.0) * (0.15 + ci); acc.rgb += texture2D(tColor, u).rgb * w; wsum += w; }
        gl_FragColor = vec4(acc.rgb / wsum, c0); }`;
    mBlurH = new T.ShaderMaterial({ uniforms: Object.assign({ tColor: { value: null }, px: { value: new T.Vector2() } }, common), vertexShader: VS, fragmentShader: BLUR('h'), depthTest: false, depthWrite: false });
    mBlurV = new T.ShaderMaterial({ uniforms: Object.assign({ tColor: { value: null }, px: { value: new T.Vector2() } }, common), vertexShader: VS, fragmentShader: BLUR('v'), depthTest: false, depthWrite: false });
    mFinal = new T.ShaderMaterial({ uniforms: Object.assign({ tColor: { value: null }, tBlur: { value: null }, time: { value: 0 }, grade: { value: 1 }, exposure: { value: 1 }, debug: { value: 0 } }, common), vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tColor; uniform sampler2D tBlur; uniform float time; uniform float grade; uniform float exposure; uniform float debug; varying vec2 vUv; ${COC}
        vec3 RRT(vec3 v){ vec3 a = v * (v + 0.0245786) - 0.000090537; vec3 b = v * (0.983729 * v + 0.4329510) + 0.238081; return a / b; }
        vec3 aces(vec3 c){ const mat3 I = mat3(vec3(0.59719, 0.07600, 0.02840), vec3(0.35458, 0.90834, 0.13383), vec3(0.04823, 0.01566, 0.83777)); const mat3 O = mat3(vec3(1.60475, -0.10208, -0.00327), vec3(-0.53108, 1.10813, -0.07276), vec3(-0.07367, -0.00605, 1.07602));
          c *= exposure / 0.6; c = I * c; c = RRT(c); c = O * c; return clamp(c, 0.0, 1.0); }
        vec3 toSRGB(vec3 c){ return mix(c * 12.92, pow(c, vec3(1.0 / 2.4)) * 1.055 - 0.055, step(vec3(0.0031308), c)); }
        float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + time) * 43758.5453); }
        void main(){ float c = coc(vUv); if (debug > 0.5) { gl_FragColor = vec4(vec3(debug > 1.5 ? texture2D(tDepth, vUv).x : c), 1.0); return; }
          vec3 sharp = texture2D(tColor, vUv).rgb, blur = texture2D(tBlur, vUv).rgb; vec3 col = toSRGB(aces(mix(sharp, blur, smoothstep(0.05, 0.6, c))));
          // تلوين ذهبي: ظلال دافئة، تشبع وتباين أعلى (مثل لقطات المجسّمات)
          vec3 g = col; float l = dot(g, vec3(0.299, 0.587, 0.114)); g = mix(vec3(l), g, 1.28); g = (g - 0.5) * 1.12 + 0.5; g *= vec3(1.07, 1.0, 0.86); g += vec3(0.035, 0.02, 0.0) * (1.0 - l);
          col = mix(col, g, grade);
          float v = smoothstep(0.95, 0.35, length((vUv - 0.5) * vec2(1.15, 1.0))); col *= mix(1.0, v, 0.55 * grade);
          col += (hash(vUv * 977.0) - 0.5) * 0.035 * grade;
          gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0); }` });
    qScene = new T.Scene(); qCam = new T.Camera(); quad = new T.Mesh(new T.PlaneGeometry(2, 2), mBlurH); quad.frustumCulled = false; qScene.add(quad);
  }
  function sizePost() { const s = renderer.getDrawingBufferSize(new T.Vector2()); if (s.x === W && s.y === H) return; W = s.x; H = s.y; rtMain.setSize(W, H); rtA.setSize(W >> 1, H >> 1); rtB.setSize(W >> 1, H >> 1); }
  FX.render = function (time) {
    if (!POST.on) { renderer.render(scene, camera); return; }
    if (!rtMain) setupPost(); sizePost();
    const tm = renderer.toneMapping; renderer.toneMapping = T.NoToneMapping; renderer.setRenderTarget(rtMain); renderer.render(scene, camera); renderer.toneMapping = tm;
    mFinal.uniforms.exposure.value = renderer.toneMappingExposure; mFinal.uniforms.debug.value = POST.debug || 0;
    for (const m of [mBlurH, mBlurV, mFinal]) { const u = m.uniforms; u.tDepth.value = rtMain.depthTexture; u.near.value = camera.near; u.far.value = camera.far; u.focus.value = POST.focus; u.range.value = POST.range; u.tilt.value = POST.tilt; u.strength.value = POST.strength; }
    mBlurH.uniforms.tColor.value = rtMain.texture; mBlurH.uniforms.px.value.set(2 / W, 2 / H); quad.material = mBlurH; renderer.setRenderTarget(rtA); renderer.render(qScene, qCam);
    mBlurV.uniforms.tColor.value = rtA.texture; mBlurV.uniforms.px.value.set(2 / W, 2 / H); quad.material = mBlurV; renderer.setRenderTarget(rtB); renderer.render(qScene, qCam);
    mFinal.uniforms.tColor.value = rtMain.texture; mFinal.uniforms.tBlur.value = rtB.texture; mFinal.uniforms.time.value = time % 100; quad.material = mFinal; renderer.setRenderTarget(null); renderer.render(qScene, qCam);
  };
})(typeof window !== 'undefined' ? window : globalThis);

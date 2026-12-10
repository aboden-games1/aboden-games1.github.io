// Aboden Assets — surreal/surreal.js — «عالم الحلم»: عالم سريالي مستقل تتجول فيه بشخصية تختارها.
// خمس مناطق تتمازج سماها وضبابها وأرضها وضوءها وأنت تمشي: سهل المجسّات، سياج الغروب، صحراء الساعات، جزر الحلم، غابة العيون.
// كائنات وناس يعيشون فيها: يتمشون ويتجمعون ويطالعونك، وإذا سلّمت عليهم ينطّون ويقولون كلام من عالم الأحلام، وبعضهم يمشي معك.
(function () {
  'use strict';
  const T = window.THREE, $ = id => document.getElementById(id);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
  const wrapA = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };
  let sd = 12345; const rnd = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; }, rr = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];
  const HASH = Object.fromEntries(location.hash.slice(1).split('&').filter(Boolean).map(s => { const [k, v] = s.split('='); return [k, v == null ? true : decodeURIComponent(v)]; }));
  const SKEY = 'aboden-surreal-v1', load = () => { try { return JSON.parse(localStorage.getItem(SKEY)) || {}; } catch (e) { return {}; } }, save = o => { try { localStorage.setItem(SKEY, JSON.stringify(o)); } catch (e) { } };
  const SET = Object.assign({ q: 'med', sound: true, look: 'horn_rabbit' }, load()); if (HASH.q) SET.q = HASH.q;
  const Q = SET.q, isTouch = matchMedia('(pointer: coarse)').matches;
  SUR.init(T);

  // ---------- المناطق ----------
  const REG = [
    { id: 'tent', name: 'سهل المجسّات', x: 0, z: 0, skyT: '#93ab79', skyB: '#c7d4a3', fog: '#b4c390', ground: '#9c7f7b', ground2: '#8a6d6a', hemiS: '#eef0d8', hemiG: '#6b5a54', sun: '#fff1d6', sunI: 2.0, sunDir: [-0.5, 0.8, 0.4], fogN: 18, fogF: 150, grav: 1, moon: '#e6eccf',
      lines: ['لا تدوس على الخيط، هذا حلم أحد.', 'المجسّات تكبر لما ننام.', 'الثعابين هنا تكتب أسماءنا بالرمل.', 'الطير اللي على كتفي يعرف الطريق.'] },
    { id: 'fence', name: 'سياج الغروب', x: 165, z: 70, skyT: '#c4929a', skyB: '#e6bba8', fog: '#d6a9a0', ground: '#7f6a52', ground2: '#6e5a45', hemiS: '#f6e0d2', hemiG: '#5e4a40', sun: '#ffd9b8', sunI: 1.7, sunDir: [0.7, 0.45, -0.3], fogN: 16, fogF: 140, grav: 1, moon: '#f3e1d8',
      lines: ['الحلزونات بتسابق، راهنت على اللي بالنص.', 'الإشارة خضرا من ثلاث سنين.', 'نستنى الغروب يخلص… ما يخلص.', 'السياج يحمي الحلم من الصحيان.'] },
    { id: 'desert', name: 'صحراء الساعات', x: -45, z: 185, skyT: '#7d9fc6', skyB: '#f2d59c', fog: '#ecd0a0', ground: '#d8ae70', ground2: '#c99b5e', hemiS: '#fff2d8', hemiG: '#8a6a44', sun: '#ffe2b0', sunI: 2.6, sunDir: [-0.85, 0.28, 0.3], fogN: 30, fogF: 230, grav: 1, moon: '#fff4dc',
      lines: ['الساعة ذابت من الملل.', 'الوقت هنا يمشي على أربع.', 'الفيلة مستعجلة… من مية سنة.', 'ظلّي أطول مني، وأعقل.'] },
    { id: 'dream', name: 'جزر الحلم', x: -170, z: -25, skyT: '#b3a3e6', skyB: '#f7d3e2', fog: '#ecd6ee', ground: '#bfe0bb', ground2: '#a8d4b4', hemiS: '#fff6ff', hemiG: '#9a8ab0', sun: '#fff6f0', sunI: 1.8, sunDir: [0.3, 0.9, 0.4], fogN: 25, fogF: 200, grav: 0.45, moon: '#fffbe6',
      lines: ['هنا تقدر تنط لين الغيم.', 'السمك يطير، والطير يسبح.', 'الجزر ما تطيح لأنها نسيت.', 'الدرج يطلع لفوق… وفوق ما فيه شي.'] },
    { id: 'eyes', name: 'غابة العيون', x: 70, z: -170, skyT: '#1f1a3c', skyB: '#4c406f', fog: '#3a3260', ground: '#5a546a', ground2: '#665e78', hemiS: '#b9b0e6', hemiG: '#3a3448', sun: '#d0c8ff', sunI: 1.2, sunDir: [0.2, 0.9, -0.3], fogN: 10, fogF: 110, grav: 1, moon: '#f6f0c8',
      lines: ['الأشجار تطالعك لأنها تحبك… غالباً.', 'كل باب يفتح على يوم ثاني.', 'لا تخاف، العيون بس فضولية.', 'الفانوس اللي براسي ما ينطفي.'] }
  ];
  const GEN = ['أنا أحلم فيك ولا أنت تحلم فيني؟', 'سمعت صوت لون؟', 'شفت ظلي؟ طلع يتمشى وما رجع.', 'كل شي هنا طبيعي… تقريباً.', 'القمر قال لي سر… نسيته.', 'الطريق يمشي، واحنا واقفين.', 'هلا والله! نورت الحلم.'];
  REG.forEach(r => { for (const k of ['skyT', 'skyB', 'fog', 'ground', 'ground2', 'hemiS', 'hemiG', 'sun', 'moon']) r['c_' + k] = new T.Color(r[k]); });
  function weights(x, z) { let s = 0; const w = REG.map(r => { const d = Math.hypot(x - r.x, z - r.z), v = Math.exp(-(d * d) / (2 * 62 * 62)) + 1e-6; s += v; return v; }); return w.map(v => v / s); }
  function dominant(x, z) { const w = weights(x, z); let b = 0; w.forEach((v, i) => { if (v > w[b]) b = i; }); return b; }

  // ---------- الأرض ----------
  function vnoise(x, z) { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, h = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
    const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v); }
  const WR = 300; // نصف قطر العالم
  function groundY(x, z) {
    const w = weights(x, z), r = Math.hypot(x, z);
    let y = Math.sin(x * 0.021) * Math.cos(z * 0.018) * 0.7 + (vnoise(x * 0.04, z * 0.04) - 0.5) * 1.2;
    y += w[2] * (Math.sin(x * 0.08 + z * 0.03) * 1.1 + vnoise(x * 0.06, z * 0.06) * 1.6); // كثبان الصحراء
    y += w[3] * (vnoise(x * 0.03, z * 0.03) * 2.5);
    if (r > WR - 70) { const k = Math.min(1.1, (r - (WR - 70)) / 70); y += k * k * (26 + vnoise(x * 0.05, z * 0.05) * 28); } // جبال الحافة تخفي نهاية العالم
    return y;
  }

  // ---------- المشهد ----------
  const renderer = new T.WebGLRenderer({ antialias: Q !== 'low', powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, Q === 'high' ? 2 : Q === 'med' ? 1.5 : 1)); renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = Q !== 'low'; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  if ('outputEncoding' in renderer && T.sRGBEncoding) renderer.outputEncoding = T.sRGBEncoding;
  $('app').appendChild(renderer.domElement);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 1400);
  scene.fog = new T.Fog(0xb4c390, 18, 150);
  const hemi = new T.HemisphereLight(0xeef0d8, 0x6b5a54, 1.5); scene.add(hemi);
  const sun = new T.DirectionalLight(0xfff1d6, 2); sun.castShadow = true; sun.shadow.mapSize.set(Q === 'high' ? 2048 : 1024, Q === 'high' ? 2048 : 1024);
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 220 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; if ('radius' in sun.shadow) sun.shadow.radius = 5;
  scene.add(sun); scene.add(sun.target);
  // السما: قبة بتدرّج وغيوم مرسومة خفيفة (مثل ضربات فرشاة)
  const skyU = { top: { value: new T.Color() }, bot: { value: new T.Color() }, t: { value: 0 } };
  const sky = new T.Mesh(new T.SphereGeometry(1000, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 bot; uniform float t; varying vec3 vP;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), u.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), u.x), u.y); }
      void main(){ float y = clamp(vP.y, -0.2, 1.0); vec3 c = mix(bot, top, smoothstep(-0.02, 0.6, y));
        vec2 q = vec2(atan(vP.z, vP.x) * 3.0, y * 9.0); float s = n(q * vec2(1.0, 0.6) + vec2(t * 0.01, 0.0)) * 0.6 + n(q * 2.3) * 0.4;
        c = mix(c, mix(c, vec3(1.0), 0.12), smoothstep(0.55, 0.9, s) * smoothstep(0.0, 0.25, y) * (1.0 - smoothstep(0.4, 0.8, y)));
        c *= 1.0 - 0.06 * n(q * 7.0); gl_FragColor = vec4(c, 1.0); }` }));
  sky.renderOrder = -10; scene.add(sky);
  const moon = SUR.moon('#e6eccf'); moon.scale.setScalar(16); scene.add(moon);

  // الأرض: شبكة كبيرة بألوان المناطق ممزوجة في كل نقطة + بقع فرشاة
  let groundMesh = null;
  function buildGround() {
    const S = WR * 2 + 60, N = Q === 'low' ? 140 : 220, geo = new T.PlaneGeometry(S, S, N, N); geo.rotateX(-Math.PI / 2);
    const P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new T.Color(), c2 = new T.Color();
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, groundY(x, z)); const w = weights(x, z); c.setRGB(0, 0, 0);
      const nn = vnoise(x * 0.09, z * 0.09), mm = vnoise(x * 0.015 + 9, z * 0.015);
      REG.forEach((r, k) => { c2.copy(r.c_ground).lerp(r.c_ground2, nn * 0.8 + mm * 0.3); c.r += c2.r * w[k]; c.g += c2.g * w[k]; c.b += c2.b * w[k]; });
      const rr2 = Math.hypot(x, z); if (rr2 > WR - 60) c.lerp(new T.Color('#8f8086'), clamp((rr2 - WR + 60) / 80, 0, 0.6));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    geo.setAttribute('color', new T.BufferAttribute(col, 3)); geo.computeVertexNormals();
    groundMesh = new T.Mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); groundMesh.receiveShadow = true; scene.add(groundMesh);
  }

  // ---------- العوائق والتوزيع ----------
  const COL = [], CELL = 16, GRID = new Map();
  const gkey = (i, j) => i * 10007 + j;
  function addCol(x, z, r) { const c = { x, z, r }; COL.push(c); const i0 = Math.floor((x - r) / CELL), i1 = Math.floor((x + r) / CELL), j0 = Math.floor((z - r) / CELL), j1 = Math.floor((z + r) / CELL);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = gkey(i, j); if (!GRID.has(k)) GRID.set(k, []); GRID.get(k).push(c); } }
  const SEGS = []; // سياجات
  function collide(x, z, r) {
    const k = GRID.get(gkey(Math.floor(x / CELL), Math.floor(z / CELL))); let hit = false;
    if (k) for (const c of k) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = c.r + r; if (d < m && d > 1e-5) { x = c.x + dx / d * m; z = c.z + dz / d * m; hit = true; } }
    for (const s of SEGS) { const ax = s[2] - s[0], az = s[3] - s[1], L2 = ax * ax + az * az, t = clamp(((x - s[0]) * ax + (z - s[1]) * az) / L2, 0, 1), px = s[0] + ax * t, pz = s[1] + az * t, dx = x - px, dz = z - pz, d = Math.hypot(dx, dz);
      if (d < r + 0.1 && d > 1e-5) { x = px + dx / d * (r + 0.1); z = pz + dz / d * (r + 0.1); hit = true; } }
    const R = Math.hypot(x, z); if (R > WR - 40) { x *= (WR - 40) / R; z *= (WR - 40) / R; hit = true; }
    return [x, z, hit];
  }
  function free(x, z, r) { const k = GRID.get(gkey(Math.floor(x / CELL), Math.floor(z / CELL))); if (k) for (const c of k) if (Math.hypot(x - c.x, z - c.z) < c.r + r) return false; for (const s of SEGS) { const ax = s[2] - s[0], az = s[3] - s[1], t = clamp(((x - s[0]) * ax + (z - s[1]) * az) / (ax * ax + az * az), 0, 1); if (Math.hypot(x - s[0] - ax * t, z - s[1] - az * t) < r + 0.5) return false; } return Math.hypot(x, z) < WR - 45; }
  // نقطة عشوائية حول مركز منطقة (بدون تداخل)
  function spot(R, rad, r, tries) { for (let t = 0; t < (tries || 30); t++) { const a = rr(0, TAU), d = Math.sqrt(rnd()) * rad, x = R.x + Math.cos(a) * d, z = R.z + Math.sin(a) * d; if (free(x, z, r)) return [x, z]; } return null; }
  function put(o, x, z, rot, colR) { o.position.set(x, groundY(x, z), z); if (rot != null) o.rotation.y = rot; scene.add(o); if (colR) addCol(x, z, colR); return o; }
  // الأشياء الثابتة تنحط بخلايا وتنخفي إذا بعدت (أداء)
  const STATIC = [];
  function stat(o, x, z, far) { STATIC.push({ o, x, z, far: far || 170 }); return o; }

  const ANIM = { tent: [], snakes: [], snails: [], eles: [], isl: [], fish: [], eyeT: [], doors: [], lights: [], ribbons: [], clouds: [], flies: null };
  const tentColors = ['#22362a', '#2a4130', '#1d2e24', '#304a35'];
  function populate() {
    sd = 777;
    const [R1, R2, R3, R4, R5] = REG;
    // ---- مركز البداية: ساحة صغيرة فاضية ----
    // ---- سهل المجسّات ----
    for (let i = 0; i < (Q === 'low' ? 30 : 45); i++) { const p = spot(R1, 100, 3, 40); if (!p || Math.hypot(p[0], p[1]) < 30) continue; const h = rr(9, 17), t = SUR.tentacle({ seed: 900 + i, h, col: pick(tentColors) }); stat(put(t, p[0], p[1], rr(0, TAU), h * 0.075 + 0.3), p[0], p[1], 260); ANIM.tent.push(t); }
    for (let i = 0; i < (Q === 'low' ? 80 : 140); i++) { const p = spot(R1, 100, 2.2); if (!p) continue; if (Math.hypot(p[0] - 1.5, p[1] + 2.5) < 6 || Math.hypot(p[0], p[1] - 4) < 5) continue; const h = rr(2.5, 9), t = SUR.tentacle({ seed: i + 1, h, col: pick(tentColors) }); stat(put(t, p[0], p[1], rr(0, TAU), h * 0.075 + 0.3), p[0], p[1], 125); ANIM.tent.push(t); }
    for (let i = 0; i < (Q === 'low' ? 40 : 90); i++) { const p = spot(R1, 120, 0.4); if (!p) continue; const s = SUR.sprout({ seed: i + 50, h: rr(1.5, 5), col: pick(['#5f7a52', '#6f8a5c', '#d8d6c4']) }); stat(put(s, p[0], p[1], rr(0, TAU)), p[0], p[1], 110); }
    for (let i = 0; i < 6; i++) { const s = SUR.snake(pick(['#c9cc7a', '#e5e2cf', '#9fb86a']), rr(2.6, 4)); const p = spot(R1, 70, 1); if (!p) continue; put(s, p[0], p[1], rr(0, TAU)); ANIM.snakes.push({ g: s, x: p[0], z: p[1], h: rr(0, TAU), t: rr(0, 9), home: [p[0], p[1]] }); }
    // ---- سياج الغروب ----
    const fl = [[R2.x - 40, R2.z - 18, R2.x + 30, R2.z - 30], [R2.x + 30, R2.z - 30, R2.x + 55, R2.z + 10], [R2.x - 60, R2.z + 25, R2.x - 20, R2.z + 40]];
    for (const [x1, z1, x2, z2] of fl) { const L = Math.hypot(x2 - x1, z2 - z1), f = SUR.fence({ len: L }); const mx = (x1 + x2) / 2, mz = (z1 + z2) / 2; f.position.set(mx, Math.min(groundY(x1, z1), groundY(x2, z2), groundY(mx, mz)) - 0.1, mz); f.rotation.y = -Math.atan2(z2 - z1, x2 - x1); scene.add(f); stat(f, mx, mz, 220); SEGS.push([x1, z1, x2, z2]); }
    // سباق الحلزونات + إشارة
    for (let r = 0; r < 2; r++) { const bx = R2.x - 8 + r * 26, bz = R2.z + 2 + r * 8; const tl = SUR.trafficLight(); put(tl, bx + 6, bz + 2.2, -Math.PI / 2, 0.2); ANIM.lights.push({ g: tl, t: rr(0, 9) });
      for (let k = 0; k < 3; k++) { const sn = SUR.snail(); const z = bz + k * 0.9 - 0.9; put(sn, bx - 3, z, 0); ANIM.snails.push({ g: sn, x0: bx - 3, x: bx - 3, z, sp: rr(0.04, 0.12), light: ANIM.lights[ANIM.lights.length - 1] }); }
      // خطوط السباق
      for (let k = 0; k < 3; k++) { const l = new T.Mesh(new T.PlaneGeometry(8, 0.05), new T.MeshBasicMaterial({ color: '#c9b9a0', transparent: true, opacity: 0.5 })); l.rotation.x = -Math.PI / 2; const z = bz + k * 0.9 - 0.9 - 0.3; l.position.set(bx + 1, groundY(bx + 1, z) + 0.03, z); scene.add(l); } }
    for (let i = 0; i < 10; i++) { const p = spot(R2, 90, 0.4); if (p) stat(put(SUR.lamp(), p[0], p[1], 0, 0.25), p[0], p[1]); }
    for (let i = 0; i < 14; i++) { const p = spot(R2, 95, 1.5); if (!p) continue; const t = SUR.tentacle({ seed: 300 + i, h: rr(2, 5), col: '#3a3a30' }); stat(put(t, p[0], p[1], rr(0, TAU), 0.5), p[0], p[1]); ANIM.tent.push(t); }
    // تلال بنفسجية بعيدة (مثل خلفية اللوحة)
    for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4, d = 80, x = R2.x + Math.cos(a) * d, z = R2.z + Math.sin(a) * d; const h = new T.Mesh(new T.SphereGeometry(rr(18, 30), 18, 10, 0, TAU, 0, Math.PI / 2), SUR.mat('#8a6f7c')); h.scale.y = rr(0.25, 0.4); put(h, x, z); stat(h, x, z, 400); }
    // ---- صحراء الساعات ----
    for (let i = 0; i < 16; i++) { const p = spot(R3, 95, 1.5); if (!p) continue; stat(put(SUR.twistTree({ seed: 40 + i }), p[0], p[1], rr(0, TAU), 0.4), p[0], p[1]); }
    for (let i = 0; i < 12; i++) { const p = spot(R3, 90, 2); if (!p) continue; const G = new T.Group(), w = rr(1.2, 2.4), h = rr(0.6, 1.4); const b = new T.Mesh(new T.BoxGeometry(w, h, w * rr(0.6, 1)), SUR.mat(pick(['#b98a5a', '#a87c50', '#caa06a']))); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; G.add(b);
      const c = SUR.meltClock({ r: rr(0.35, 0.6) }); const cr = c.children[0].geometry.parameters ? 0.5 : 0.5; c.position.set(w / 2 - 0.25, h + 0.02, 0); G.add(c); stat(put(G, p[0], p[1], rr(0, TAU), w * 0.75), p[0], p[1]); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, x = R3.x + Math.cos(a) * 140, z = R3.z + Math.sin(a) * 140; if (Math.hypot(x, z) > WR - 30) continue; const m = new T.Mesh(new T.CylinderGeometry(rr(10, 18), rr(16, 26), rr(14, 26), 9), SUR.mat(pick(['#c58f5a', '#b57f4e', '#d2a06a']))); m.position.y = 6; const g = new T.Group(); g.add(m); m.castShadow = true; put(g, x, z, rr(0, TAU)); stat(g, x, z, 500); }
    for (let i = 0; i < 3; i++) { const e = SUR.elephant({ leg: rr(6, 9) }); const a = rr(0, TAU); const o = { g: e, cx: R3.x, cz: R3.z, R: rr(50, 80), a, sp: rr(0.012, 0.02) * (i % 2 ? 1 : -1) }; scene.add(e); ANIM.eles.push(o); }
    // ---- جزر الحلم ----
    for (let i = 0; i < 14; i++) { const p = spot(R4, 80, 0); if (!p) continue; const is = SUR.island({ seed: 60 + i, r: rr(3, 8), rock: pick(['#b79a9e', '#a99ab9', '#c2a6a0']), grass: pick(['#a7c79a', '#c2e0b0', '#f0c6d6']) }); const y = groundY(p[0], p[1]) + rr(10, 34); is.position.set(p[0], y, p[1]); is.traverse(o => { o.castShadow = false; }); scene.add(is); stat(is, p[0], p[1], 170); ANIM.isl.push({ g: is, y, t: rr(0, 9) }); }
    for (let i = 0; i < 30; i++) { const p = spot(R4, 100, 1.2); if (!p) continue; const t = SUR.puffTree({ seed: 90 + i }); t.scale.setScalar(rr(1, 1.8)); stat(put(t, p[0], p[1], rr(0, TAU), 0.5), p[0], p[1]); }
    for (let i = 0; i < 3; i++) { const p = spot(R4, 70, 3); if (!p) continue; stat(put(SUR.stairs({ n: 14 + i * 4 }), p[0], p[1], rr(0, TAU), 2.6), p[0], p[1], 260); }
    for (let i = 0; i < 6; i++) { const school = []; const cx = R4.x + rr(-60, 60), cz = R4.z + rr(-60, 60); for (let k = 0; k < 5; k++) { const f = SUR.fish(pick(['#f0a35e', '#f2c94c', '#e58fa8', '#8fc7e8'])); scene.add(f); school.push({ g: f, off: [rr(-2, 2), rr(-1, 1), rr(-2, 2)] }); } ANIM.fish.push({ school, cx, cz, R: rr(10, 25), y: rr(4, 12), a: rr(0, TAU), sp: rr(0.15, 0.3) }); }
    for (let i = 0; i < 14; i++) { const c = SUR.cloud({ seed: 200 + i, w: rr(8, 20), col: pick(['#fbf7f2', '#fde8f0', '#efe8fb']) }); const a = rr(0, TAU), d = rr(0, 140); const x = R4.x + Math.cos(a) * d, z = R4.z + Math.sin(a) * d; c.position.set(x, rr(25, 55), z); scene.add(c); ANIM.clouds.push({ g: c, sp: rr(0.3, 0.8) }); }
    // ---- غابة العيون ----
    for (let i = 0; i < (Q === 'low' ? 40 : 65); i++) { const p = spot(R5, 100, 1.4); if (!p) continue; const t = SUR.eyeTree({ seed: 120 + i, h: rr(3, 7) }); stat(put(t, p[0], p[1], rr(0, TAU), 0.45), p[0], p[1]); ANIM.eyeT.push({ g: t, x: p[0], z: p[1] }); }
    for (let i = 0; i < 9; i++) { const p = spot(R5, 90, 1.4); if (!p) continue; const d = SUR.door({ open: rr(0.3, 1.4), skyTop: pick(['#7fb6e6', '#f2b38a', '#b3a3e6']), skyBot: pick(['#f2d4e0', '#f6e3a0', '#c7e3c0']) }); stat(put(d, p[0], p[1], rr(0, TAU), 0.9), p[0], p[1]); ANIM.doors.push({ g: d, t: rr(0, 9) }); }
    for (let i = 0; i < 12; i++) { const p = spot(R5, 90, 0.4); if (p) stat(put(SUR.lamp(), p[0], p[1], 0, 0.25), p[0], p[1]); }
    // يراعات (نقاط مضيئة)
    { const n = 260, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rr(0, TAU), d = Math.sqrt(rnd()) * 100, x = R5.x + Math.cos(a) * d, z = R5.z + Math.sin(a) * d; pos.set([x, groundY(x, z) + rr(0.5, 4), z], i * 3); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); const m = new T.PointsMaterial({ color: '#fff3a0', size: 0.18, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false });
      const pts = new T.Points(g, m); scene.add(pts); ANIM.flies = { pts, base: pos.slice() }; }
    // ---- خيوط السما (فوق كل المناطق) ----
    for (let i = 0; i < 26; i++) { const R = REG[i % 5], col = { tent: '#4f6b45', fence: '#f6eee6', desert: '#fff6e0', dream: '#ffffff', eyes: '#c9c0ff' }[R.id];
      const rb = SUR.ribbon({ seed: 500 + i, len: rr(50, 100), r: rr(0.12, 0.22), col }); const ra = rr(0, TAU), rd = rr(45, 110); rb.position.set(R.x + Math.cos(ra) * rd - 30, groundY(R.x, R.z) + rr(26, 46), R.z + Math.sin(ra) * rd - 30); rb.rotation.y = rr(0, TAU); const bm = new T.MeshBasicMaterial({ color: col, fog: false }); rb.traverse(o => { if (o.material) o.material = bm; }); scene.add(rb); ANIM.ribbons.push({ g: rb, t: rr(0, 9), R }); }
  }

  // ---------- الكائنات والناس ----------
  const NPC = [];
  const ROSTER = [...Object.keys(SUR.CREATURES).map(k => ({ k, type: 'c', name: SUR.CREATURES[k].name })), ...Object.keys(SUR.PEOPLE).map(k => ({ k, type: 'p', name: SUR.PEOPLE[k].name }))];
  function make(k, seed) { const isP = !!SUR.PEOPLE[k]; const o = isP ? SUR.person(k, { seed }) : SUR.creature(k, { seed }); SUR.bake(o); return o; }
  const HOME = {
    tent: ['shade_cat', 'horn_rabbit', 'pink_snout', 'green_chick', 'horn_rabbit', 'shade_cat', 'apple_man'],
    fence: ['tall_crown', 'crow_skull', 'spiky_cream', 'pink_horned', 'ivory_beak', 'green_chick', 'apple_man'],
    desert: ['sand_ghost', 'sand_ghost', 'clock_man', 'ivory_beak', 'clock_man', 'spiky_cream'],
    dream: ['moon_blob', 'cloud_man', 'moon_blob', 'horn_rabbit', 'cloud_man', 'green_chick', 'cage_man'],
    eyes: ['eye_stalk', 'eye_stalk', 'lamp_man', 'moon_lady', 'door_man', 'shade_cat', 'cage_man']
  };
  function spawnNPCs() {
    sd = 4242; const per = Q === 'low' ? 9 : Q === 'med' ? 14 : 18;
    for (const R of REG) {
      // تجمعات صغيرة (مثل اللوحات: ٣-٦ واقفين مع بعض)
      const groups = Math.ceil(per / 4);
      for (let gi = 0; gi < groups; gi++) { const c = R.id === 'tent' && gi === 0 ? [1.5, -2.5] : gi === 0 ? spot(R, 20, 3) || spot(R, 70, 3) : spot(R, 70, 3); if (!c) continue; const n = Math.min(per - gi * 4, 3 + Math.floor(rnd() * 3));
        for (let i = 0; i < n; i++) { const k = pick(HOME[R.id]), o = make(k, gi * 10 + i); const a = i / n * TAU + rr(-0.3, 0.3), x = c[0] + Math.cos(a) * rr(1, 2.4), z = c[1] + Math.sin(a) * rr(1, 2.4);
          const np = { o, k, x, z, h: Math.atan2(c[0] - x, c[1] - z), v: 0, home: [c[0], c[1]], tx: x, tz: z, wait: rr(2, 12), reg: R, hop: 0, follow: 0, look: 0, speed: (SUR.PEOPLE[k] ? 1.1 : 0.7 + o.h * 0.25), r: SUR.PEOPLE[k] ? 0.3 : Math.max(0.25, (SUR.CREATURES[k].wm || 0.3) * 0.9) };
          o.g.position.set(x, groundY(x, z), z); o.g.rotation.y = np.h; scene.add(o.g); NPC.push(np); } }
      // طيور بيضا واقفة
      for (let i = 0; i < 3; i++) { const p = spot(R, 80, 0.3); if (p && R.id !== 'eyes') put(SUR.bird(), p[0], p[1], rr(0, TAU)); }
    }
  }

  // ---------- اللاعب ----------
  const PL = { x: 0, z: 4, y: 0, vy: 0, h: Math.PI, v: 0, air: false, o: null, k: SET.look, hop: 0, r: 0.35 };
  function setLook(k) {
    if (!ROSTER.find(r => r.k === k)) k = 'horn_rabbit'; SET.look = k; save(SET);
    if (PL.o) scene.remove(PL.o.g); PL.o = make(k, 1); PL.k = k; scene.add(PL.o.g); PL.speed = SUR.PEOPLE[k] ? 1.5 : 1.0 + PL.o.h * 0.35;
    document.querySelectorAll('.looks button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
  }

  // ---------- الإدخال ----------
  const keys = {}, INPUT = { mx: 0, mz: 0, run: false, jump: false, act: false };
  addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'Space') INPUT.jump = true; if (e.code === 'KeyE') INPUT.act = true; if (e.code === 'Escape') closePanels(); });
  addEventListener('keyup', e => { keys[e.code] = false; });
  const CAM = { yaw: Math.PI, pitch: 0.13, dist: 5.4 };
  const cv = renderer.domElement, JOY = { id: null, x: 0, y: 0, dx: 0, dy: 0 }, LOOK = { id: null, x: 0, y: 0 };
  cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.45 && JOY.id == null) { JOY.id = e.pointerId; JOY.x = e.clientX; JOY.y = e.clientY; JOY.dx = JOY.dy = 0; const j = $('joy'); j.style.display = 'block'; j.style.left = (e.clientX - 55) + 'px'; j.style.top = (e.clientY - 55) + 'px'; }
    else { LOOK.id = e.pointerId; LOOK.x = e.clientX; LOOK.y = e.clientY; } cv.setPointerCapture(e.pointerId); audio(); });
  cv.addEventListener('pointermove', e => { if (e.pointerId === JOY.id) { JOY.dx = clamp((e.clientX - JOY.x) / 45, -1, 1); JOY.dy = clamp((e.clientY - JOY.y) / 45, -1, 1); $('joyK').style.transform = `translate(${JOY.dx * 30}px,${JOY.dy * 30}px)`; }
    else if (e.pointerId === LOOK.id) { CAM.yaw -= (e.clientX - LOOK.x) * 0.006; CAM.pitch = clamp(CAM.pitch + (e.clientY - LOOK.y) * 0.004, -0.08, 1.2); LOOK.x = e.clientX; LOOK.y = e.clientY; } });
  const up = e => { if (e.pointerId === JOY.id) { JOY.id = null; JOY.dx = JOY.dy = 0; $('joy').style.display = 'none'; $('joyK').style.transform = ''; } if (e.pointerId === LOOK.id) LOOK.id = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { CAM.dist = clamp(CAM.dist + e.deltaY * 0.01, 3, 22); }, { passive: true });
  $('bJump').addEventListener('pointerdown', e => { e.preventDefault(); INPUT.jump = true; audio(); });
  $('bAct').addEventListener('pointerdown', e => { e.preventDefault(); INPUT.act = true; audio(); });
  $('bRun').addEventListener('pointerdown', e => { e.preventDefault(); INPUT.runT = !INPUT.runT; $('bRun').classList.toggle('on', INPUT.runT); });
  function readInput() {
    let mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), mz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
    if (JOY.id != null) { mx = JOY.dx; mz = -JOY.dy; } INPUT.mx = mx; INPUT.mz = mz; INPUT.run = keys.ShiftLeft || keys.ShiftRight || INPUT.runT;
  }

  // ---------- الكلام (فقاعات) ----------
  const BUB = [];
  function say(np, text, dur) { const el = document.createElement('div'); el.className = 'bubble'; el.innerHTML = `<b>${np.o.name}</b>${text}`; $('bubbles').appendChild(el); BUB.push({ np, el, t: dur || 4.5 }); }
  const _v = new T.Vector3();
  function stepBubbles(dt) { for (let i = BUB.length - 1; i >= 0; i--) { const b = BUB[i]; b.t -= dt; const o = b.np.o || b.np; _v.set(b.np.x, groundY(b.np.x, b.np.z) + o.h + 0.7, b.np.z).project(camera);
    if (b.t <= 0 || _v.z > 1) { b.el.remove(); BUB.splice(i, 1); continue; } b.el.style.transform = `translate(-50%,-100%) translate(${(_v.x * 0.5 + 0.5) * innerWidth}px,${(-_v.y * 0.5 + 0.5) * innerHeight}px)`; b.el.style.opacity = Math.min(1, b.t * 2); } }

  // ---------- التحديث ----------
  let near = null;
  function stepPlayer(dt) {
    const I = INPUT, mag = Math.min(1, Math.hypot(I.mx, I.mz)), w = weights(PL.x, PL.z), grav = 22 * REG.reduce((s, r, i) => s + r.grav * w[i], 0);
    const sp = mag > 0.05 ? PL.speed * (I.run ? 2.3 : 1) * mag : 0;
    if (mag > 0.05) { const a = CAM.yaw + Math.atan2(I.mx, I.mz); PL.h += wrapA(a - PL.h) * Math.min(1, dt * 9); }
    PL.v += (sp - PL.v) * Math.min(1, dt * 7);
    let [nx, nz] = collide(PL.x + Math.sin(PL.h) * PL.v * dt, PL.z + Math.cos(PL.h) * PL.v * dt, PL.r);
    for (const n of NPC) { if (n.follow > 0) continue; const dx = nx - n.x, dz = nz - n.z, d = Math.hypot(dx, dz), m = PL.r + n.r; if (d < m && d > 1e-4) { nx = n.x + dx / d * m; nz = n.z + dz / d * m; } }
    PL.x = nx; PL.z = nz;
    const gy = groundY(PL.x, PL.z);
    if (I.jump && !PL.air) { PL.vy = 7.5; PL.air = true; PL.hop = 0.001; } I.jump = false;
    if (PL.air) { PL.vy -= grav * dt; PL.y += PL.vy * dt; if (PL.y <= gy) { PL.y = gy; PL.air = false; PL.vy = 0; } } else PL.y = gy;
    if (PL.hop > 0) { PL.hop += dt * 1.6; if (!PL.air || PL.hop > 1) PL.hop = PL.air ? 0.5 : 0; }
    PL.o.g.position.set(PL.x, PL.y, PL.z); PL.o.g.rotation.y = PL.h;
    SUR.animate(PL.o, { v: PL.air ? 0 : PL.v, hop: PL.air ? 0.5 : 0, lean: PL.air ? -0.1 : 0 }, dt);
    // أقرب واحد تقدر تسلّم عليه
    near = null; let bd = 3.2; for (const n of NPC) { const d = Math.hypot(n.x - PL.x, n.z - PL.z); if (d < bd) { bd = d; near = n; } }
    $('actHint').classList.toggle('hidden', !near); if (near) $('actHint').innerHTML = (isTouch ? '' : '<kbd>E</kbd> ') + 'سلّم على ' + near.o.name;
    if (I.act) { I.act = false; if (near) greet(near); }
  }
  function greet(n) {
    n.hop = 0.001; n.wave = 1.6; n.wait = 3; n.v = 0;
    const lines = n.reg.lines.concat(GEN); let t = pick(lines);
    if (rnd() < 0.35 && n.follow <= 0) { n.follow = 45; t = pick(['بمشي معك شوي!', 'خذني معك، الحلم هنا طويل.', 'وين رايح؟ بجي!']); }
    say(n, t); chime();
  }
  function stepNPC(n, dt) {
    const dP = Math.hypot(PL.x - n.x, PL.z - n.z), far = dP > 95; n.o.g.visible = dP < 140;
    if (far) return;
    if (n.hop > 0) { n.hop += dt * 1.8; if (n.hop > 1) n.hop = 0; } if (n.wave > 0) n.wave -= dt;
    let tx = n.tx, tz = n.tz, sp = 0;
    if (n.follow > 0) { n.follow -= dt; const back = -PL.h, ox = Math.sin(PL.h + Math.PI + (NPC.indexOf(n) % 3 - 1) * 0.8) * 2.2, oz = Math.cos(PL.h + Math.PI + (NPC.indexOf(n) % 3 - 1) * 0.8) * 2.2; tx = PL.x + ox; tz = PL.z + oz; const d = Math.hypot(tx - n.x, tz - n.z); sp = d > 0.6 ? Math.min(n.speed * 2.4, d * 1.5) : 0; if (n.follow <= 0) { n.home = [n.x, n.z]; say(n, 'خلاص، بقعد هنا. حلم سعيد!', 3); } }
    else {
      n.wait -= dt;
      if (n.wait <= 0) { const a = rr(0, TAU), d = rr(0.5, 7); n.tx = n.home[0] + Math.cos(a) * d; n.tz = n.home[1] + Math.sin(a) * d; n.wait = rr(4, 14); }
      const d = Math.hypot(n.tx - n.x, n.tz - n.z); if (d > 0.4 && n.wait > 2) sp = n.speed; tx = n.tx; tz = n.tz;
      if (dP < 5) sp *= 0.3;
    }
    if (sp > 0) { const a = Math.atan2(tx - n.x, tz - n.z); n.h += wrapA(a - n.h) * Math.min(1, dt * 4); }
    n.v += (sp - n.v) * Math.min(1, dt * 4);
    let [nx, nz] = collide(n.x + Math.sin(n.h) * n.v * dt, n.z + Math.cos(n.h) * n.v * dt, n.r);
    if (Math.hypot(nx - PL.x, nz - PL.z) < n.r + PL.r) { const dx = nx - PL.x, dz = nz - PL.z, dd = Math.hypot(dx, dz) || 1; nx = PL.x + dx / dd * (n.r + PL.r); nz = PL.z + dz / dd * (n.r + PL.r); }
    n.x = nx; n.z = nz;
    // يطالعك إذا قربت
    const look = dP < 9 ? wrapA(Math.atan2(PL.x - n.x, PL.z - n.z) - n.h) : 0;
    n.o.g.position.set(n.x, groundY(n.x, n.z), n.z); n.o.g.rotation.y = n.h;
    SUR.animate(n.o, { v: n.v, look, hop: n.hop, wave: n.wave > 0 }, dt);
  }
  function stepWorld(dt, t) {
    for (const s of ANIM.snakes) { if (Math.hypot(s.x - PL.x, s.z - PL.z) > 80) continue; s.t += dt; const dh = Math.hypot(s.x - s.home[0], s.z - s.home[1]); if (dh > 12) s.h += wrapA(Math.atan2(s.home[0] - s.x, s.home[1] - s.z) - s.h) * dt; s.h += Math.sin(s.t * 0.3) * dt * 0.4;
      const [x, z] = collide(s.x + Math.cos(-s.h + Math.PI / 2) * 0.5 * dt, s.z + Math.sin(-s.h + Math.PI / 2) * 0.5 * dt, 0.2); s.x = x; s.z = z; s.g.position.set(x, groundY(x, z), z); s.g.rotation.y = s.h - Math.PI / 2; SUR.stepSnake(s.g, s.t); }
    for (const L of ANIM.lights) { L.t += dt; const ph = Math.floor(L.t / 4) % 3; L.g.userData.lights.forEach((l, i) => { l.material.emissiveIntensity = (2 - ph === i) ? 1.6 : 0.05; }); L.green = ph === 0; }
    for (const s of ANIM.snails) { if (s.light.green) s.x += s.sp * dt; if (s.x > s.x0 + 8) s.x = s.x0; s.g.position.set(s.x, groundY(s.x, s.z), s.z); }
    for (const e of ANIM.eles) { e.a += e.sp * dt; const x = e.cx + Math.cos(e.a) * e.R, z = e.cz + Math.sin(e.a) * e.R; e.g.position.set(x, groundY(x, z), z); const sg = Math.sign(e.sp); e.g.rotation.y = Math.atan2(-Math.cos(e.a) * sg, -Math.sin(e.a) * sg); SUR.stepElephant(e.g, dt, 1); }
    for (const I of ANIM.isl) { I.t += dt; I.g.position.y = I.y + Math.sin(I.t * 0.4) * 0.8; I.g.rotation.y += dt * 0.02; const f = I.g.userData.fall; if (f) f.material.opacity = 0.45 + Math.sin(I.t * 3) * 0.1; }
    for (const F of ANIM.fish) { F.a += F.sp * dt; const x = F.cx + Math.cos(F.a) * F.R, z = F.cz + Math.sin(F.a) * F.R, y = groundY(x, z) + F.y + Math.sin(F.a * 3) * 1.5, hd = Math.atan2(-Math.sin(F.a), Math.cos(F.a));
      F.school.forEach((f, i) => { f.g.position.set(x + f.off[0], y + f.off[1], z + f.off[2]); f.g.rotation.y = Math.atan2(-Math.cos(F.a), -Math.sin(F.a)); if (f.g.userData.tail) f.g.userData.tail.rotation.y = Math.sin(t * 9 + i) * 0.5; }); }
    for (const c of ANIM.clouds) { c.g.position.x += c.sp * dt; if (c.g.position.x > REG[3].x + 160) c.g.position.x = REG[3].x - 160; }
    for (const E of ANIM.eyeT) { const dx = PL.x - E.x, dz = PL.z - E.z; if (dx * dx + dz * dz > 50 * 50) continue; const lx = dx * Math.cos(E.g.rotation.y) - dz * Math.sin(E.g.rotation.y), lz = dx * Math.sin(E.g.rotation.y) + dz * Math.cos(E.g.rotation.y); SUR.stepEyes(E.g, dt, lx, lz); }
    for (const D of ANIM.doors) { D.t += dt; D.g.userData.hinge.rotation.y = -(0.7 + Math.sin(D.t * 0.5) * 0.5); }
    for (const R of ANIM.ribbons) { R.t += dt; R.g.position.y += Math.sin(R.t * 0.2) * dt * 0.3; R.g.rotation.y += dt * 0.005; }
    if (ANIM.flies) { const P = ANIM.flies.pts.geometry.attributes.position, B = ANIM.flies.base; for (let i = 0; i < P.count; i++) { P.setXYZ(i, B[i * 3] + Math.sin(t * 0.7 + i) * 0.6, B[i * 3 + 1] + Math.sin(t * 1.3 + i * 2) * 0.4, B[i * 3 + 2] + Math.cos(t * 0.6 + i) * 0.6); } P.needsUpdate = true; ANIM.flies.pts.material.opacity = 0.6 + Math.sin(t * 2) * 0.3; }
    for (const tt of ANIM.tent) { if (!tt.visible) continue; tt.rotation.z = Math.sin(t * 0.5 + tt.userData.sway) * 0.015; }
  }
  // مزج الجو حسب مكانك
  const cA = new T.Color(), cB = new T.Color(), cC = new T.Color();
  let regIdx = -1;
  function stepMood(dt) {
    const w = weights(PL.x, PL.z), mix = key => { cA.setRGB(0, 0, 0); REG.forEach((r, i) => { const c = r['c_' + key]; cA.r += c.r * w[i]; cA.g += c.g * w[i]; cA.b += c.b * w[i]; }); return cA; }, num = key => REG.reduce((s, r, i) => s + r[key] * w[i], 0);
    skyU.top.value.lerp(mix('skyT'), Math.min(1, dt * 2)); skyU.bot.value.lerp(mix('skyB'), Math.min(1, dt * 2)); scene.fog.color.lerp(mix('fog'), Math.min(1, dt * 2));
    scene.fog.near = lerp(scene.fog.near, num('fogN'), Math.min(1, dt * 2)); scene.fog.far = lerp(scene.fog.far, num('fogF'), Math.min(1, dt * 2));
    hemi.color.copy(mix('hemiS')); hemi.groundColor.copy(mix('hemiG')); sun.color.copy(mix('sun')); sun.intensity = num('sunI'); hemi.intensity = 0.9 + num('sunI') * 0.3;
    const dx = num('sunDir') || 0; const d = REG.reduce((a, r, i) => [a[0] + r.sunDir[0] * w[i], a[1] + r.sunDir[1] * w[i], a[2] + r.sunDir[2] * w[i]], [0, 0, 0]); const L = Math.hypot(...d);
    sun.position.set(PL.x + d[0] / L * 90, PL.y + d[1] / L * 90, PL.z + d[2] / L * 90); sun.target.position.set(PL.x, PL.y, PL.z);
    moon.material.color.copy(mix('moon')); moon.position.set(camera.position.x + 330, camera.position.y + 240, camera.position.z - 560);
    sky.position.copy(camera.position);
    const di = dominant(PL.x, PL.z); if (di !== regIdx) { regIdx = di; $('area').textContent = REG[di].name; if (started) { toast('✦ ' + REG[di].name); droneTo(di); } }
    renderer.toneMappingExposure = lerp(renderer.toneMappingExposure, di === 4 ? 1.25 : 1.0, Math.min(1, dt));
  }
  function stepStatic() { for (const s of STATIC) { const d = Math.hypot(s.x - PL.x, s.z - PL.z); s.o.visible = d < s.far; } }
  function updateCamera(dt) {
    const tx = PL.x, ty = PL.y + 0.7 + PL.o.h * 0.5, tz = PL.z, d = CAM.dist + PL.o.h * 0.9;
    let cx = tx - Math.sin(CAM.yaw) * Math.cos(CAM.pitch) * d, cz = tz - Math.cos(CAM.yaw) * Math.cos(CAM.pitch) * d, cy = ty + Math.sin(CAM.pitch) * d;
    cy = Math.max(cy, groundY(cx, cz) + 0.6);
    camera.position.lerp(_v.set(cx, cy, cz), Math.min(1, dt * 8)); camera.lookAt(tx, ty, tz);
    if (!LOOK.id && INPUT.mz > 0.2 && Math.abs(INPUT.mx) < 0.3) CAM.yaw += wrapA(PL.h - CAM.yaw) * Math.min(1, dt * 0.8);
  }

  // ---------- الصوت: نغمات حالمة لكل منطقة ----------
  let AC = null, master = null, DR = null;
  const CHORDS = [[196, 247, 294], [220, 262, 330], [174.6, 220, 262], [262, 330, 392], [146.8, 174.6, 220]];
  function audio() { if (AC || !SET.sound) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.5; master.connect(AC.destination);
      const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(master);
      DR = CHORDS[0].map(f => { const o = AC.createOscillator(), o2 = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = f; o2.frequency.value = f * 1.003; g.gain.value = 0.035; o.connect(g); o2.connect(g); g.connect(lp); o.start(); o2.start(); return { o, o2, g }; });
      droneTo(Math.max(0, regIdx)); } catch (e) { } }
  function droneTo(i) { if (!DR) return; CHORDS[i].forEach((f, k) => { DR[k].o.frequency.setTargetAtTime(f, AC.currentTime, 1.5); DR[k].o2.frequency.setTargetAtTime(f * 1.004, AC.currentTime, 1.5); }); }
  function chime() { if (!AC) return; const t = AC.currentTime; [784, 988, 1175].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + i * 0.08); g.gain.exponentialRampToValueAtTime(0.08, t + i * 0.08 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.08 + 0.7); o.connect(g); g.connect(master); o.start(t + i * 0.08); o.stop(t + i * 0.08 + 0.8); }); }

  // ---------- واجهة ----------
  function toast(m, ms) { const el = document.createElement('div'); el.className = 'toast'; el.textContent = m; $('toasts').appendChild(el); setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 500); }, ms || 2400); }
  function closePanels() { $('setPanel').classList.add('hidden'); }
  $('bSet').onclick = () => $('setPanel').classList.toggle('hidden'); $('setClose').onclick = closePanels;
  document.querySelectorAll('[data-q]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.q === Q)); b.onclick = () => { SET.q = b.dataset.q; save(SET); location.reload(); }; });
  $('sSound').checked = SET.sound; $('sSound').onchange = e => { SET.sound = e.target.checked; save(SET); if (master) master.gain.value = SET.sound ? 0.5 : 0; else audio(); };
  // صور الشخصيات للقائمة (تُرسم بنفس المحرك)
  function thumbs() {
    const W = 120, H = 150, rt = new T.WebGLRenderTarget(W, H), sc = new T.Scene(), cam = new T.PerspectiveCamera(30, W / H, 0.05, 50), px = new Uint8Array(W * H * 4);
    sc.add(new T.HemisphereLight(0xfff4ec, 0x7a6460, 1.6)); const dl = new T.DirectionalLight(0xffffff, 1.8); dl.position.set(-2, 3, 4); sc.add(dl); sc.background = new T.Color('#e9dcc8');
    const cvs = document.createElement('canvas'); cvs.width = W; cvs.height = H; const cx = cvs.getContext('2d'), img = cx.createImageData(W, H), out = {};
    const tm = renderer.toneMapping; renderer.toneMapping = T.NoToneMapping;
    for (const r of ROSTER) { const o = make(r.k, 1); sc.add(o.g); o.g.rotation.y = -0.35; SUR.animate(o, { v: 0 }, 0.016); const h = o.h + (r.k === 'horn_rabbit' ? 0.4 : 0.1);
      cam.position.set(0.4 * h, h * 0.6, h * 2.6 + 0.6); cam.lookAt(0, h * 0.48, 0); renderer.setRenderTarget(rt); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, j = ((H - 1 - y) * W + x) * 4; for (let c = 0; c < 3; c++) img.data[j + c] = Math.round(255 * Math.pow(px[i + c] / 255, 1 / 2.2)); img.data[j + 3] = 255; }
      cx.putImageData(img, 0, 0); out[r.k] = cvs.toDataURL('image/jpeg', 0.85); sc.remove(o.g); }
    renderer.setRenderTarget(null); renderer.toneMapping = tm; rt.dispose(); return out;
  }
  function buildPicker() { let im = {}; try { im = thumbs(); } catch (e) { console.warn(e); }
    for (const id of ['looksTitle', 'looksSet']) { const box = $(id); box.innerHTML = ''; ROSTER.forEach(r => { const b = document.createElement('button'); b.dataset.k = r.k; b.setAttribute('aria-pressed', String(r.k === SET.look)); b.innerHTML = (im[r.k] ? `<img src="${im[r.k]}" alt="">` : '<i></i>') + `<span>${r.name}</span>`; b.onclick = () => setLook(r.k); box.appendChild(b); }); } }

  // ---------- الحلقة ----------
  let started = false, last = performance.now(), T0 = 0;
  function frame(dt) {
    T0 += dt; readInput(); if (started) stepPlayer(dt); else { PL.o.g.position.set(PL.x, groundY(PL.x, PL.z), PL.z); SUR.animate(PL.o, { v: 0 }, dt); CAM.yaw += dt * 0.08; }
    for (const n of NPC) stepNPC(n, dt); stepWorld(dt, T0); stepMood(dt); stepStatic(); updateCamera(dt); stepBubbles(dt); skyU.t.value = T0;
    renderer.render(scene, camera);
  }
  function loop() { if (HASH.still) return; requestAnimationFrame(loop); const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; frame(dt); }
  addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); });

  // ---------- البداية ----------
  setTimeout(() => { $('splash').classList.add('out'); setTimeout(() => $('splash').remove(), 800); }, HASH.auto ? 30 : 1600);
  const steps = [['الأرض', buildGround], ['الطبيعة', populate], ['الكائنات', spawnNPCs], ['شخصيتك', () => setLook(SET.look)], ['القائمة', buildPicker]];
  (async () => {
    for (let i = 0; i < steps.length; i++) { $('loadTxt').textContent = 'نبني ' + steps[i][0] + '…'; $('loadBar').style.width = (i / steps.length * 100) + '%'; await new Promise(r => setTimeout(r, 20)); steps[i][1](); }
    $('loadBar').style.width = '100%'; $('loadTxt').textContent = 'الحلم جاهز'; $('pick').classList.remove('hidden'); $('startBtn').classList.remove('hidden');
    stepMood(1); scene.fog.color.copy(cA); camera.position.set(PL.x, 4, PL.z - 8); loop();
    const go = () => { started = true; $('title').classList.add('hidden'); $('hud').classList.remove('hidden'); audio(); toast('✦ ' + REG[regIdx].name); };
    $('startBtn').onclick = go; if (HASH.auto) go();
    window.__S = { ANIM, STATIC, PL, NPC, REG, CAM, scene, renderer, camera, setLook, step: (n, dt) => { for (let i = 0; i < n; i++) frame(dt || 1 / 30); }, tp: (x, z) => { PL.x = x; PL.z = z; PL.y = groundY(x, z); camera.position.set(x, PL.y + 4, z - 8); }, greet, INPUT, keys, ROSTER };
    window.__ready = true;
  })();
})();

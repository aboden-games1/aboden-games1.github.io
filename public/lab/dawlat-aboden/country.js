// Aboden Assets — country/country.js — «دولة عبودين»: عالم مفتوح من كل أصول المستودع.
// تتمشى بشخصية، وتسوق أي سيارة تلقاها (واقفة أو ماشية بالشارع)، وحولك ناس وسيارات وحلال عايشين،
// ودورة نهار وليل، وأربعة فصول تغيّر لون الأرض والنبات والجو (مطر الشتاء، خضرة الربيع، غبار الصيف والخريف).
(function () {
  'use strict';
  const T = window.THREE, AA = window.AA, X = AA.three, CM = window.CM;
  const $ = id => document.getElementById(id);
  const PI = Math.PI, TAU = PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const sm = (a, b, t) => { const k = clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));
  const ar = n => Math.round(n).toLocaleString('ar-SA');

  // ---------- الإعدادات ----------
  const HASH = {}; location.hash.slice(1).split('&').forEach(kv => { const [k, v] = kv.split('='); if (k) HASH[k] = v == null ? '1' : decodeURIComponent(v); });
  const isTouch = matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
  const SKEY = 'aboden-country-settings', STKEY = 'aboden-country-state';
  const load = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* التخزين غير متاح */ } };
  const SET = Object.assign({ quality: isTouch ? 'low' : 'med', dayMin: 16, sound: true, seasonDays: 3, mini: false, battle: true }, load(SKEY) || {});
  if (HASH.mini) SET.mini = true;
  if (HASH.q) SET.quality = HASH.q;
  const Q = SET.quality, QA = Q === 'high' ? 'med' : 'low';
  const VIEW = Q === 'low' ? 420 : Q === 'med' ? 620 : 850; // مدى الرؤية
  const NPED = Q === 'low' ? 24 : Q === 'med' ? 44 : 64, NCAR = Q === 'low' ? 12 : Q === 'med' ? 24 : 34;

  // ---------- العارض ----------
  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: Q !== 'low', powerPreference: 'high-performance' }); }
  catch (e) { $('loadTxt').textContent = 'جهازك لا يدعم WebGL في هذا العرض.'; return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q === 'low' ? 1.2 : Q === 'med' ? 1.5 : 2));
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = Q !== 'low'; renderer.shadowMap.type = T.PCFSoftShadowMap;
  $('app').appendChild(renderer.domElement);
  X.anisotropy = Q === 'low' ? 2 : 4;
  const scene = new T.Scene();
  scene.fog = new T.Fog(0xd8c8b0, 120, VIEW);
  const camera = new T.PerspectiveCamera(62, 1, 0.1, 2600); camera.rotation.order = 'YXZ'; scene.add(camera);
  // السماء: كرة بتدرج يتغير مع الوقت، وقرص شمس وقمر ونجوم
  const skyU = { top: { value: new T.Color() }, hor: { value: new T.Color() }, sunDir: { value: new T.Vector3(0, 1, 0) }, sunCol: { value: new T.Color() }, moonDir: { value: new T.Vector3(0, -1, 0) }, night: { value: 0 } };
  const sky = new T.Mesh(new T.SphereGeometry(2000, 32, 16), new T.ShaderMaterial({ uniforms: skyU, side: T.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform vec3 top; uniform vec3 hor; uniform vec3 sunDir; uniform vec3 sunCol; uniform vec3 moonDir; uniform float night; varying vec3 vD;
      void main(){ float y = max(vD.y, 0.0); vec3 c = mix(hor, top, pow(y, 0.55)); if (vD.y < 0.0) c = hor * 0.92;
        float s = max(dot(vD, sunDir), 0.0); c += sunCol * (pow(s, 900.0) * 6.0 + pow(s, 12.0) * 0.28);
        float m = max(dot(vD, moonDir), 0.0); c += vec3(0.85, 0.88, 1.0) * pow(m, 1400.0) * 2.5 * night;
        gl_FragColor = vec4(c, 1.0); }` }));
  sky.renderOrder = -2; scene.add(sky);
  const stars = (() => { const n = 1400, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, a = Math.random() * TAU, r = Math.sqrt(1 - u * u); p[i * 3] = r * Math.cos(a) * 1900; p[i * 3 + 1] = Math.abs(u) * 1900; p[i * 3 + 2] = r * Math.sin(a) * 1900; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const m = new T.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
    const s = new T.Points(g, m); s.renderOrder = -1; scene.add(s); return s; })();
  const hemi = new T.HemisphereLight(0xdfe8ff, 0x9a7a58, 0.7); scene.add(hemi);
  const sun = new T.DirectionalLight(0xffffff, 1.2);
  sun.castShadow = Q !== 'low'; sun.shadow.mapSize.set(Q === 'high' ? 2048 : 1024, Q === 'high' ? 2048 : 1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
  Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 1, far: 400 }); sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun, sun.target);

  // ---------- التحميل ----------
  const setLoad = (k, txt) => { $('loadBar').style.width = Math.round(k * 100) + '%'; if (txt) $('loadTxt').textContent = txt; };
  const nextFrame = () => new Promise(r => setTimeout(r, 0));
  setTimeout(() => { $('splash').classList.add('out'); setTimeout(() => $('splash').remove(), 800); }, HASH.auto ? 30 : 1600);

  // ---------- بناء الأصول (بذاكرة، وعدد محدود من النسخ لكل أصل) ----------
  const BUILT = {}, VARS = {}, MAXV = Q === 'low' ? 3 : 5;
  const keyOf = o => JSON.stringify(Object.keys(o).filter(k => k !== 'seed').sort().map(k => [k, o[k]]));
  function variant(id, over) { // يرجّع over المعتمد (أحد النسخ المحدودة)
    const L = VARS[id] = VARS[id] || [], k = keyOf(over || {});
    let v = L.find(x => x.k === k); if (v) return v.o;
    if (L.length < MAXV) { v = { k, o: over || {} }; L.push(v); return v.o; }
    let h = 0; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; return L[h % L.length].o;
  }
  function built(id, over, q) {
    const A = AA.assets[id]; if (!A) return null;
    const o = over || {}, key = id + '|' + (q || QA) + '|' + keyOf(o);
    if (BUILT[key]) return BUILT[key];
    let b = null;
    try { const out = A.generate(AA.params(A, Object.assign({ seed: 7 }, o)), q || QA); b = X.build(out, q || QA); b.id = id;
      // صندوق محيط محلي (للتصادم والتسوية)
      const bb = new T.Box3(); for (const p of b.parts) { p.geo.computeBoundingBox(); const g = p.geo.boundingBox.clone(); const pv = pivotOf(p); if (pv) g.translate(new T.Vector3(pv[0], pv[1], pv[2])); bb.union(g); } b.box = bb;
    } catch (e) { console.warn('build', id, e); }
    return (BUILT[key] = b);
  }
  const pivotOf = p => (p.spin && p.spin.pivot) || (p.rotor && p.rotor.pivot) || (p.orbit && p.orbit.anchor) || (p.hinge && p.hinge.pivot) || null;
  const shareGeo = src => { const g = new T.BufferGeometry(); for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); g.setIndex(src.index); return g; };

  // ---------- الأرض ----------
  // ألوان الأرض لكل نوع ولكل فصل [ربيع، صيف، خريف، شتاء]
  const GROUND = {
    plain: [[0.62, 0.6, 0.38], [0.8, 0.68, 0.5], [0.76, 0.62, 0.44], [0.68, 0.62, 0.52]],
    nafud: [[0.88, 0.7, 0.48], [0.93, 0.72, 0.48], [0.9, 0.68, 0.46], [0.84, 0.68, 0.52]],
    jebel: [[0.52, 0.42, 0.34], [0.58, 0.44, 0.34], [0.56, 0.42, 0.33], [0.5, 0.44, 0.4]],
    wadi: [[0.46, 0.56, 0.3], [0.7, 0.62, 0.44], [0.66, 0.58, 0.4], [0.56, 0.56, 0.42]],
    town: [[0.74, 0.62, 0.46], [0.8, 0.67, 0.5], [0.78, 0.64, 0.47], [0.72, 0.64, 0.52]],
    city: [[0.72, 0.66, 0.56], [0.78, 0.7, 0.58], [0.76, 0.68, 0.56], [0.7, 0.66, 0.6]]
  };
  const TN = Q === 'low' ? 200 : 240, TS = CM.SIZE / TN;
  let terrain, terrGeo, terrBiome, terrNoise;
  function buildTerrain() {
    const g = new T.PlaneGeometry(CM.SIZE, CM.SIZE, TN, TN); g.rotateX(-PI / 2);
    const p = g.attributes.position, n = p.count; terrBiome = []; terrNoise = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, CM.h(x, z) - 0.05); terrBiome.push(CM.biome(x, z)); terrNoise[i] = CM.noise(x / 70, z / 70, 3, 3); }
    g.computeVertexNormals(); g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3));
    const tx = X.texture('sand', 'med'), map = tx.map.clone(), nm = tx.normal.clone(); map.repeat.set(CM.SIZE / 9, CM.SIZE / 9); nm.repeat.copy(map.repeat); map.needsUpdate = nm.needsUpdate = true;
    terrain = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, map, normalMap: nm, normalScale: new T.Vector2(0.6, 0.6), roughness: 0.95 }));
    terrain.receiveShadow = true; scene.add(terrain); terrGeo = g;
  }
  function paintTerrain(season, k) { // season: 0..3، k: مزج للفصل التالي
    const c = terrGeo.attributes.color, s2 = (season + 1) % 4;
    for (let i = 0; i < c.count; i++) { const G = GROUND[terrBiome[i]], a = G[season], b = G[s2], nz = 0.86 + terrNoise[i] * 0.28;
      let r = lerp(a[0], b[0], k), gg = lerp(a[1], b[1], k), bl = lerp(a[2], b[2], k);
      if (terrBiome[i] === 'plain' || terrBiome[i] === 'wadi') { const green = (season === 0 ? 1 - k : season === 3 ? k * 0.6 : 0) * sm(0.45, 0.7, terrNoise[i]); r = lerp(r, 0.42, green * 0.6); gg = lerp(gg, 0.58, green * 0.6); bl = lerp(bl, 0.28, green * 0.6); }
      c.setXYZ(i, Math.pow(r * nz, 2.2), Math.pow(gg * nz, 2.2), Math.pow(bl * nz, 2.2)); }
    c.needsUpdate = true;
  }

  // ---------- الطرق والأرصفة ----------
  function asphaltTex(dirt) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    x.fillStyle = dirt ? '#a07f5a' : '#4a4a4c'; x.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 2600; i++) { const v = Math.random(); x.fillStyle = dirt ? `rgba(${v < 0.5 ? '70,50,30' : '200,170,130'},${0.15 + Math.random() * 0.2})` : `rgba(${v < 0.5 ? '20,20,22' : '120,120,125'},${0.12 + Math.random() * 0.2})`; x.fillRect(Math.random() * 128, Math.random() * 128, 1 + Math.random() * 2, 1 + Math.random() * 2); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = X.anisotropy; return t;
  }
  let roadMat, dirtMat, lineMat, yellowMat;
  function buildRoads() {
    roadMat = new T.MeshStandardMaterial({ map: asphaltTex(false), roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    dirtMat = new T.MeshStandardMaterial({ map: asphaltTex(true), roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    lineMat = new T.MeshStandardMaterial({ color: 0xf2f0e8, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    yellowMat = new T.MeshStandardMaterial({ color: 0xe8b830, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const R = { pos: [], uv: [], idx: [] }, D = { pos: [], uv: [], idx: [] }, LW = { pos: [], idx: [] }, LY = { pos: [], idx: [] };
    const strip = (B, ax, az, bx, bz, w, y0, uv, ext0, ext1) => { // شريط مستطيل يتبع الأرض
      const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, nx = -dz, nz = dx, n = Math.max(1, Math.ceil((L + ext0 + ext1) / 6));
      const base = B.pos.length / 3;
      for (let i = 0; i <= n; i++) { const s = -ext0 + (L + ext0 + ext1) * i / n, cx = ax + dx * s, cz = az + dz * s;
        for (const sd of [-1, 1]) { const x = cx + nx * w / 2 * sd, z = cz + nz * w / 2 * sd; B.pos.push(x, CM.h(x, z) + y0, z); if (uv) B.uv.push((sd + 1) / 2 * w / 8, s / 8); } }
      for (let i = 0; i < n; i++) { const a = base + i * 2; B.idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    };
    for (const e of CM.edges) {
      const A = CM.nodes[e.a], B = CM.nodes[e.b], dirt = e.type === 'dirt';
      const extA = A.e.length > 2 || A.city ? e.w / 2 : 1.5, extB = B.e.length > 2 || B.city ? e.w / 2 : 1.5;
      strip(dirt ? D : R, A.x, A.z, B.x, B.z, e.w, 0.06, true, A.e.length === 2 ? 3 : extA, B.e.length === 2 ? 3 : extB);
      if (dirt) continue;
      // خطوط الطريق: متقطع أبيض للمسار الواحد، وخط أصفر مزدوج ومتقطع للطرق الكبيرة، وتتوقف قبل التقاطعات
      const L = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / L, dz = (B.z - A.z) / L, nx = -dz, nz = dx;
      const t0 = (A.city || A.e.length > 2) ? e.w / 2 + 4 : 0, t1 = L - ((B.city || B.e.length > 2) ? e.w / 2 + 4 : 0);
      const seg = (B2, off, w, dash) => { for (let s = t0; s < t1 - 0.5; s += dash ? 9 : 1e9) { const s1 = dash ? Math.min(t1, s + 4.5) : t1; strip(B2, A.x + dx * s + nx * off, A.z + dz * s + nz * off, A.x + dx * s1 + nx * off, A.z + dz * s1 + nz * off, w, 0.08, false, 0, 0); if (!dash) break; } };
      if (e.lanes === 2) { seg(LY, -0.18, 0.14, false); seg(LY, 0.18, 0.14, false); seg(LW, -e.w / 4, 0.15, true); seg(LW, e.w / 4, 0.15, true); seg(LW, -e.w / 2 + 0.5, 0.15, false); seg(LW, e.w / 2 - 0.5, 0.15, false); }
      else seg(LW, 0, 0.14, true);
    }
    // التقاطعات: مربعات أسفلت
    for (const n of CM.nodes) if (n.e.length > 2 || n.city) { const w = Math.max(...n.e.map(i => CM.edges[i].w), 8); strip(R, n.x - w / 2, n.z, n.x + w / 2, n.z, w, 0.061, true, 0, 0); }
    const mk = (B, mat, uv) => { if (!B.idx.length) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(B.pos, 3)); if (uv) g.setAttribute('uv', new T.Float32BufferAttribute(B.uv, 2)); g.setIndex(B.idx); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.receiveShadow = true; scene.add(m); return m; };
    mk(R, roadMat, true); mk(D, dirtMat, true); mk(LW, lineMat); mk(LY, yellowMat);
    // أرصفة الكتل: لوح مرفوع 15 سم بحافة
    const pave = { pos: [], col: [], idx: [] };
    const box = (x0, x1, z0, z1, y0, y1, c) => { const b = pave.pos.length / 3, P = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
      for (const [x, z] of P) { pave.pos.push(x, y1, z); pave.col.push(...c); } for (const [x, z] of P) { pave.pos.push(x, y0, z); pave.col.push(c[0] * 0.8, c[1] * 0.8, c[2] * 0.8); }
      pave.idx.push(b, b + 2, b + 1, b, b + 3, b + 2); for (let i = 0; i < 4; i++) { const a = b + i, c2 = b + (i + 1) % 4; pave.idx.push(a, c2, a + 4, c2, c2 + 4, a + 4); } };
    for (const p of CM.PLATES) { const y = CM.h((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2);
      box(p.x0, p.x1, p.z0, p.z1, y - 0.3, y + 0.15, p.kind === 'pave' ? [0.62, 0.6, 0.56] : [0.66, 0.62, 0.55]);
      if (p.kind !== 'pave') box(p.x0 + 4, p.x1 - 4, p.z0 + 4, p.z1 - 4, y, y + 0.17, p.kind === 'park' ? [0.3, 0.46, 0.2] : [0.7, 0.62, 0.5]); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pave.pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(pave.col.map(v => Math.pow(v, 2.2)), 3)); g.setIndex(pave.idx); g.computeVertexNormals();
    const pm = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); pm.receiveShadow = true; scene.add(pm);
  }
  // ارتفاع سطح المشي: الأرض أو الرصيف
  const PLATE_GRID = {};
  function indexPlates() { for (const p of CM.PLATES) for (let i = Math.floor(p.x0 / 100); i <= Math.floor(p.x1 / 100); i++) for (let j = Math.floor(p.z0 / 100); j <= Math.floor(p.z1 / 100); j++) (PLATE_GRID[i + ',' + j] = PLATE_GRID[i + ',' + j] || []).push(p); }
  function groundY(x, z) { const L = PLATE_GRID[Math.floor(x / 100) + ',' + Math.floor(z / 100)]; if (L) for (const p of L) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) return CM.h((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2) + (p.kind !== 'pave' && x > p.x0 + 4 && x < p.x1 - 4 && z > p.z0 + 4 && z < p.z1 - 4 ? 0.17 : 0.15); return CM.h(x, z); }

  // ---------- العناصر الثابتة: InstancedMesh مقسّمة على خلايا 200 م ----------
  const CELL = 200, STATIC = [], OBST = [], OGRID = {};
  const glassMats = new Set(), leafMats = new Set();
  const NOSH = { flame: 1, water: 1, glass: 1, leaves: 0, road: 1, paint: 0 };
  function addObst(o) { OBST.push(o); const r = o.r || Math.hypot(o.hx, o.hz); for (let i = Math.floor((o.x - r) / 20); i <= Math.floor((o.x + r) / 20); i++) for (let j = Math.floor((o.z - r) / 20); j <= Math.floor((o.z + r) / 20); j++) (OGRID[i + ',' + j] = OGRID[i + ',' + j] || []).push(o); }
  // يضيف مجموعة نسخ لنفس الأصل: items [{x,z,rot,s,y?}]
  function placeAll(id, over, items, o) {
    o = o || {}; const b = built(id, over, o.q); if (!b || !items.length) return;
    const cells = {}; for (const it of items) { const k = Math.floor((it.x + 1200) / CELL) + ':' + Math.floor((it.z + 1200) / CELL); (cells[k] = cells[k] || []).push(it); }
    const q = new T.Quaternion(), e = new T.Euler(), m4 = new T.Matrix4(), v3 = new T.Vector3(), s3 = new T.Vector3(), pm = new T.Matrix4();
    const bx = b.box, hgt = bx.max.y;
    if (o.glow) for (const p of b.parts) if (p.kind === 'glassSolid' || p.kind === 'glass') { if (!p.mat.emissive || p.mat.emissive.getHex() === 0) { p.mat.emissive = new T.Color(1, 0.72, 0.38); p.mat.emissiveIntensity = 0; } glassMats.add(p.mat); }
    if (o.burnt && !b.burnt) { b.burnt = true; for (const p of b.parts) { p.mat.color.lerp(new T.Color(0.05, 0.045, 0.04), p.kind === 'glass' || p.kind === 'glassSolid' ? 0.95 : 0.85); p.mat.roughness = 1; p.mat.metalness = 0.15; if (p.mat.emissive) p.mat.emissive.setScalar(0); p.mat.map = p.mat.map || null; } } // محترقة: سواد وفحم
    if (o.leaf) for (const p of b.parts) if (p.kind === 'leaves' || p.kind === 'grass') { p.mat.userData.base = p.mat.color.clone(); leafMats.add(p.mat); }
    for (const k in cells) {
      const list = cells[k], [ci, cj] = k.split(':').map(Number), cx = ci * CELL - 1200 + CELL / 2, cz = cj * CELL - 1200 + CELL / 2;
      const mats = list.map(it => { const s = it.s || 1, y = it.y != null ? it.y : groundY(it.x, it.z) - (o.sink || 0); q.setFromEuler(e.set(0, it.rot || 0, 0)); m4.compose(v3.set(it.x, y, it.z), q, s3.set(s, s, s));
        if (o.pillars) { const hx = (bx.max.x - bx.min.x) / 2 * s, hz = (bx.max.z - bx.min.z) / 2 * s, ph = Math.max(0.4, hx * 0.2), c = Math.cos(it.rot || 0), sn = Math.sin(it.rot || 0); // البوابة: عمودين على الجنبين والوسط مفتوح
          for (const sd of [-1, 1]) { const lx = sd * (hx - ph); addObst({ x: it.x + lx * c, z: it.z - lx * sn, hx: ph, hz: Math.max(0.4, hz), rot: it.rot || 0, h: bx.max.y * s }); } }
        if (o.coll !== false) { const hx = (bx.max.x - bx.min.x) / 2 * s, hz = (bx.max.z - bx.min.z) / 2 * s, ox = (bx.max.x + bx.min.x) / 2 * s, oz = (bx.max.z + bx.min.z) / 2 * s, c = Math.cos(it.rot || 0), sn = Math.sin(it.rot || 0);
          if (o.circle) addObst({ x: it.x, z: it.z, r: o.circle * s }); else if (hx > 0.25 && hz > 0.25 || o.thin) addObst({ x: it.x + ox * c + oz * sn, z: it.z - ox * sn + oz * c, hx: Math.max(0.3, hx), hz: Math.max(0.3, hz), rot: it.rot || 0, h: bx.max.y * s }); }
        return m4.clone(); });
      for (const p of b.parts) {
        const pv = pivotOf(p), geo = shareGeo(p.geo), sphere = new T.Sphere(new T.Vector3(cx, CM.h(cx, cz) + hgt / 2, cz), CELL * 0.75 + hgt);
        const im = new T.InstancedMesh(geo, p.mat, mats.length);
        mats.forEach((mm, i) => { if (pv) { pm.makeTranslation(pv[0], pv[1], pv[2]); im.setMatrixAt(i, mm.clone().multiply(pm)); } else im.setMatrixAt(i, mm); });
        im.instanceMatrix.needsUpdate = true; im.castShadow = !!o.shadow && !NOSH[p.kind]; im.receiveShadow = true; im.customDepthMaterial = X.depthMaterial();
        im.frustumCulled = false; // نقطع الخلايا بأنفسنا (مسافة + مخروط الكاميرا) لأن كرة الحدود تختلف بين إصدارات three
        scene.add(im); STATIC.push({ mesh: im, x: cx, z: cz, max: o.maxDist || VIEW, id, sphere, shadow: im.castShadow });
      }
    }
  }
  // عناصر متحركة خاصة (عجلة الملاهي، المروحية…) نسخة كاملة لكل واحد
  const SPECIALS = [];
  function placeSpecial(sp) { const b = built(sp.id, sp.over, 'low'); if (!b) return; const g = X.instance(b); g.position.set(sp.x, groundY(sp.x, sp.z), sp.z); g.rotation.y = sp.rot || 0; scene.add(g); SPECIALS.push({ g, x: sp.x, z: sp.z });
    const bx = b.box, hx = (bx.max.x - bx.min.x) / 2, hz = (bx.max.z - bx.min.z) / 2; if (sp.id !== 'mil_helicopter') addObst({ x: sp.x, z: sp.z, hx: hx * 0.7, hz: hz * 0.7, rot: sp.rot || 0, h: bx.max.y }); }
  // التصادم: يدفع دائرة (x,z,r) خارج العوائق — يرجع [x,z,hit]
  function collide(x, z, r, skipLow) {
    let hit = false; const gi = Math.floor(x / 20), gj = Math.floor(z / 20), seen = new Set();
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = OGRID[(gi + a) + ',' + (gj + b)]; if (!L) continue;
      for (const o of L) { if (seen.has(o)) continue; seen.add(o); if (skipLow && o.h != null && o.h < 0.6) continue;
        if (o.r) { const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), m = o.r + r; if (d < m && d > 1e-4) { x = o.x + dx / d * m; z = o.z + dz / d * m; hit = true; } continue; }
        const c = Math.cos(o.rot), s = Math.sin(o.rot), lx = (x - o.x) * c - (z - o.z) * s, lz = (x - o.x) * s + (z - o.z) * c; // للإطار المحلي (rot حول y)
        const px = clamp(lx, -o.hx, o.hx), pz = clamp(lz, -o.hz, o.hz), dx = lx - px, dz = lz - pz, d = Math.hypot(dx, dz);
        if (d < r) { let nx, nz, pen; if (d > 1e-4) { nx = dx / d; nz = dz / d; pen = r - d; } else { const ex = o.hx - Math.abs(lx), ez = o.hz - Math.abs(lz); if (ex < ez) { nx = Math.sign(lx) || 1; nz = 0; pen = ex + r; } else { nx = 0; nz = Math.sign(lz) || 1; pen = ez + r; } }
          const wx = nx * c + nz * s, wz = -nx * s + nz * c; x += wx * pen; z += wz * pen; hit = true; } } }
    return [x, z, hit];
  }

  // ---------- الإنارة الليلية: أعمدة الشوارع، وأضواء حقيقية قليلة حول اللاعب ----------
  const LAMP_LIGHTS = [];
  function setupLampLights() { const n = Q === 'low' ? 4 : 8; for (let i = 0; i < n; i++) { const l = new T.PointLight(0xffc98a, 0, 26, 2); scene.add(l); LAMP_LIGHTS.push(l); } }
  let lampGrid = {};
  function indexLamps() { for (const l of CM.LAMPS) { const k = Math.floor(l[0] / 50) + ',' + Math.floor(l[1] / 50); (lampGrid[k] = lampGrid[k] || []).push(l); } }
  function updateLampLights(night) {
    const px = camTarget.x, pz = camTarget.z, near = [];
    if (night > 0.05) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = lampGrid[(Math.floor(px / 50) + a) + ',' + (Math.floor(pz / 50) + b)]; if (L) for (const l of L) near.push([Math.hypot(l[0] - px, l[1] - pz), l]); }
    near.sort((a, b) => a[0] - b[0]);
    LAMP_LIGHTS.forEach((L, i) => { const n = near[i]; if (!n) { L.intensity = 0; return; } const l = n[1], off = l[4] != null ? l[4] : 2.6, ox = Math.sin(l[2]) * off, oz = Math.cos(l[2]) * off; L.position.set(l[0] + ox, groundY(l[0], l[1]) + (l[3] || 6.8), l[1] + oz); L.intensity = night * (l[3] ? 1.1 : 1.6); L.distance = l[3] ? 16 : 26; L.color.set(l[3] ? 0xffa850 : 0xffc98a); });
  }

  // ---------- السيارات ----------
  // كل سيارة: { id, over, b(البناء), grp, x,z,y,h, v, steer, mode: parked|ai|player, e,dir,s (للمرور) }
  const CARS = [], CAR_SPEC = {};
  const carHalf = c => { const bx = c.b.box; return { w: Math.max(0.7, (bx.max.x - bx.min.x) / 2), l: Math.max(1.2, (bx.max.z - bx.min.z) / 2) }; };
  function carBuilt(id, over) { const o = variant(id, over); return built(id, o, Q === 'high' ? 'med' : 'low'); }
  function showCar(c) { if (c.grp || !c.b) return; c.grp = X.instance(c.b); c.grp.rotation.order = 'YXZ'; scene.add(c.grp); poseCar(c, true); }
  function hideCar(c) { if (!c.grp) return; scene.remove(c.grp); X.release(c.grp); c.grp = null; }
  function newCar(id, over, x, z, h, mode) { const b = carBuilt(id, over); if (!b) return null; const c = { id, over, b, grp: null, x, z, y: groundY(x, z), h: h || 0, v: 0, vs: 0, steer: 0, yawRate: 0, mode, pitch: 0, roll: 0, horn: 0 }; const hl = carHalf(c); c.hw = hl.w; c.hl = hl.l; CARS.push(c); return c; }
  function poseCar(c, snap) {
    const fx = Math.sin(c.h), fz = Math.cos(c.h), rx = Math.cos(c.h), rz = -Math.sin(c.h), L = c.hl * 0.8, W = c.hw * 0.8;
    const hf = groundY(c.x + fx * L, c.z + fz * L), hb = groundY(c.x - fx * L, c.z - fz * L), hr = groundY(c.x + rx * W, c.z + rz * W), hl = groundY(c.x - rx * W, c.z - rz * W);
    const k = snap ? 1 : 0.25; c.pitch += (Math.atan2(hf - hb, 2 * L) - c.pitch) * k; c.roll += (Math.atan2(hr - hl, 2 * W) - c.roll) * k; c.y = (hf + hb + hr + hl) / 4;
    if (!c.grp) return; c.grp.position.set(c.x, c.y, c.z); c.grp.rotation.set(-c.pitch, c.h, c.roll);
  }
  // سيارات واقفة من الخريطة
  function setupParked() { for (const p of CM.PARKED) newCar(p.id, p.over, p.x, p.z, p.rot, 'parked'); }

  // ----- المرور -----
  const LIGHT_CYCLE = 22; // ثانية لكل دورة إشارة
  const lightGreenFor = (n, ax) => { const ph = ((NOW + (n.x * 0.013 + n.z * 0.007)) % LIGHT_CYCLE) / LIGHT_CYCLE; return ax === 'x' ? ph < 0.45 : ph >= 0.5 && ph < 0.95; };
  const ROAD_SPEED = { city: 12.5, hw: 22, local: 8.5, dirt: 10 };
  const AI_LIST = [['kit_sedan', { color: 'white' }], ['kit_sedan', { color: 'silver' }], ['kit_sedan', { color: 'black' }], ['kit_sedan', { livery: 'taxi', color: 'white' }], ['kit_suv', { color: 'white' }], ['kit_suv', { color: 'black' }], ['jeep', { color: 'white' }], ['jeep', { color: 'beige' }], ['pickup', { color: 'white' }], ['kit_van', { color: 'white' }], ['kit_bus', { color: 'white' }], ['kit_sedan', { color: 'red', body: 'hatch' }], ['lorry', { color: 'blue', load: 'sacks' }], ['wayt', { color: 'white' }], ['kit_truck', { color: 'white' }], ['kit_pickup', { color: 'grey' }], ['kit_sedan', { livery: 'police', color: 'white' }]];
  const laneOff = (e, lane) => { const lw = e.w / 2 / e.lanes; return (lane + 0.5) * lw; };
  function lanePoint(e, dir, lane, s) { // نقطة على المسار: dir=1 من a إلى b
    const A = CM.nodes[dir > 0 ? e.a : e.b], B = CM.nodes[dir > 0 ? e.b : e.a], L = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / L, dz = (B.z - A.z) / L, o = laneOff(e, lane);
    return [A.x + dx * s - dz * o, A.z + dz * s + dx * o, L, Math.atan2(dx, dz)];
  }
  const edgeLen = e => Math.hypot(CM.nodes[e.b].x - CM.nodes[e.a].x, CM.nodes[e.b].z - CM.nodes[e.a].z);
  function pickNext(c) { // الطريق التالي من العقدة اللي وصلها
    const nid = c.dir > 0 ? c.e.b : c.e.a, n = CM.nodes[nid], opts = n.e.filter(i => i !== c.e.id).map(i => CM.edges[i]);
    if (!opts.length) return { e: c.e, dir: -c.dir };
    const ne = opts[Math.floor(Math.random() * opts.length)]; return { e: ne, dir: ne.a === nid ? 1 : -1 };
  }
  function spawnAI(near) {
    const cand = CM.edges.filter(e => { const A = CM.nodes[e.a], B = CM.nodes[e.b], mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, d = Math.hypot(mx - near.x, mz - near.z); return d > 40 && d < 210; });
    if (!cand.length) return;
    const e = cand[Math.floor(Math.random() * cand.length)], dir = Math.random() < 0.5 ? 1 : -1, lane = Math.floor(Math.random() * e.lanes), L = edgeLen(e), s = 6 + Math.random() * Math.max(1, L - 12);
    let list = AI_LIST; if (e.type === 'dirt') list = [['jeep', { color: 'white', dirt: 0.6 }], ['pickup', { color: 'white', dirt: 0.7 }]];
    const R = CM.regionAt((CM.nodes[e.a].x + CM.nodes[e.b].x) / 2, (CM.nodes[e.a].z + CM.nodes[e.b].z) / 2); if (R && R.id === 'camp') list = [['mil_army_truck', {}], ['mil_patrol_vehicle', {}]];
    const [id, over] = list[Math.floor(Math.random() * list.length)];
    const [x, z, , h] = lanePoint(e, dir, lane, s);
    for (const o of CARS) if (Math.hypot(o.x - x, o.z - z) < 14) return;
    const c = newCar(id, over, x, z, h, 'ai'); if (!c) return; showCar(c); c.e = e; c.dir = dir; c.lane = lane; c.s = s; c.v = ROAD_SPEED[e.type] * 0.7; c.next = pickNext(c);
  }
  function stepAI(c, dt) {
    if (c.kv) { stepKnockCar(c, dt); if (!c.kv) c.hitT = 2; return; }
    if (c.hitT > 0) { c.hitT -= dt; if (c.hitT > 0) { c.v = 0; if (c.horn <= 0 && Math.random() < dt) { honk(c, 1); c.horn = 3; } c.horn -= dt; poseCar(c); return; } }
    const e = c.e, L = edgeLen(e), vmax = ROAD_SPEED[e.type] * (c.id === 'kit_bus' || c.id === 'lorry' || c.id === 'wayt' || c.id === 'kit_truck' || c.id.startsWith('mil_') ? 0.75 : 1);
    // نقطة متقدمة على المسار (pure pursuit)
    const look = clamp(c.v * 0.8, 5, 14); let tx, tz;
    if (c.s + look <= L) [tx, tz] = lanePoint(e, c.dir, c.lane, c.s + look);
    else { const ne = c.next.e, lane = Math.min(c.lane, ne.lanes - 1); [tx, tz] = lanePoint(ne, c.next.dir, lane, Math.min(edgeLen(ne), c.s + look - L)); }
    const want = Math.atan2(tx - c.x, tz - c.z), dh = wrapA(want - c.h), turn = clamp(dh, -1, 1);
    let target = vmax * (1 - Math.min(0.65, Math.abs(dh) * 1.1));
    // الإشارات: وقوف قبل التقاطع إذا الإشارة حمراء لاتجاهه
    const nEnd = CM.nodes[c.dir > 0 ? e.b : e.a], toEnd = L - c.s;
    if (nEnd.light && toEnd < 26 && toEnd > e.w / 2 + 1) { const A = CM.nodes[e.a], B = CM.nodes[e.b], ax = Math.abs(B.x - A.x) > Math.abs(B.z - A.z) ? 'x' : 'z'; if (!lightGreenFor(nEnd, ax)) target = Math.min(target, Math.max(0, (toEnd - e.w / 2 - 3) * 0.9)); }
    // اللي قدّامه: سيارات وناس واللاعب
    const fx = Math.sin(c.h), fz = Math.cos(c.h); let gap = 1e9;
    for (const o of CARS) { if (o === c || !o.grp && o.mode === 'parked') continue; const dx = o.x - c.x, dz = o.z - c.z, f = dx * fx + dz * fz; if (f < 0 || f > 30) continue; const side = Math.abs(dx * fz - dz * fx); if (side < (o.hw + c.hw) * 0.9 + 0.4) gap = Math.min(gap, f - o.hl - c.hl); }
    for (const p of PEDS) { const dx = p.x - c.x, dz = p.z - c.z, f = dx * fx + dz * fz; if (f > 0 && f < 18 && Math.abs(dx * fz - dz * fx) < c.hw + 0.8) gap = Math.min(gap, f - c.hl - 0.5); }
    if (!PL.car) { const dx = PL.x - c.x, dz = PL.z - c.z, f = dx * fx + dz * fz; if (f > 0 && f < 18 && Math.abs(dx * fz - dz * fx) < c.hw + 0.9) { gap = Math.min(gap, f - c.hl - 0.5); if (f < 12 && c.horn <= 0) { c.horn = 4; honk(c, 0.5); } } }
    if (gap < 1e8 && !(c.push > 0)) target = Math.min(target, Math.max(0, (gap - 2.5) * 0.8));
    // فك الاختناق: إذا وقفت طويلاً بدون إشارة حمراء، تتقدم شوي متجاهلة اللي قدامها (أو تختفي إذا بعيدة عن الكاميرا)
    if (c.v < 0.3 && target < 0.5 && !(nEnd.light && toEnd < 26)) { c.stuck = (c.stuck || 0) + dt; if (c.stuck > 7) { c.stuck = 0; if (Math.hypot(c.x - camTarget.x, c.z - camTarget.z) > 60) c.dead = true; else c.push = 2.5; } } else c.stuck = 0;
    if (c.push > 0) { c.push -= dt; target = Math.max(target, 3); }
    c.horn -= dt;
    c.v += clamp(target - c.v, -9 * dt, 3.5 * dt);
    c.h += turn * Math.min(1, dt * (1.6 + c.v * 0.12)) * (c.v > 0.2 ? 1 : 0);
    c.x += Math.sin(c.h) * c.v * dt; c.z += Math.cos(c.h) * c.v * dt;
    // تقدّم على المسار (إسقاط الموقع)
    const A = CM.nodes[c.dir > 0 ? e.a : e.b], B = CM.nodes[c.dir > 0 ? e.b : e.a], dx = (B.x - A.x) / L, dz = (B.z - A.z) / L;
    c.s = (c.x - A.x) * dx + (c.z - A.z) * dz;
    if (c.s >= L) { const nx = c.next; c.e = nx.e; c.dir = nx.dir; c.lane = Math.min(c.lane, nx.e.lanes - 1); const A2 = CM.nodes[c.dir > 0 ? c.e.a : c.e.b], B2 = CM.nodes[c.dir > 0 ? c.e.b : c.e.a], L2 = edgeLen(c.e); c.s = (c.x - A2.x) * (B2.x - A2.x) / L2 + (c.z - A2.z) * (B2.z - A2.z) / L2; c.next = pickNext(c); }
    if (c.grp) { X.roll(c.grp, c.v * dt); X.steer(c.grp, turn * 25); }
    poseCar(c);
  }

  // ----- سيارة اللاعب -----
  // ----- سيارة اللاعب: الفيزياء في physics.js -----
  const PHY = window.CPHYS;
  const ENV = {
    groundAt: (x, z) => groundY(x, z),
    surfaceAt: (x, z) => { const r = CM.nearRoad(x, z); if (r && r.d < r.e.w / 2 + 0.4) return r.e.type === 'dirt' ? PHY.SURF.dirt : WEATHER.rain > 0.35 ? PHY.SURF.wet : PHY.SURF.road;
      const L = PLATE_GRID[Math.floor(x / 100) + ',' + Math.floor(z / 100)]; if (L) for (const p of L) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) return PHY.SURF.city; return PHY.SURF[CM.biome(x, z)] || PHY.SURF.plain; }
  };
  function obstaclesNear(x, z, r) { const out = new Set(); for (let i = Math.floor((x - r) / 20); i <= Math.floor((x + r) / 20); i++) for (let j = Math.floor((z - r) / 20); j <= Math.floor((z + r) / 20); j++) { const L = OGRID[i + ',' + j]; if (L) for (const o of L) out.add(o); } return out; }
  const asBox = o => o.r ? { x: o.x, z: o.z, hx: o.r, hz: o.r, rot: 0 } : o;
  // تصادم سيارة (أي نوع) مع العوائق الثابتة: يرجع أقوى سرعة اصطدام
  function carVsWorld(c) { let imp = 0; for (const o of obstaclesNear(c.x, c.z, c.hl + 3)) { if (o.h != null && o.h < 0.5) continue; imp = Math.max(imp, PHY.resolveStatic(c, asBox(o), 0.18)); } return imp; }
  function stepPlayerCar(c, dt) {
    if (!c.ph) PHY.init(c);
    const p = c.ph, res = PHY.step(c, INPUT, dt, ENV);
    let imp = carVsWorld(c);
    for (const o of CARS) { if (o === c || Math.abs(o.x - c.x) > 14 || Math.abs(o.z - c.z) > 14) continue; if (!o.grp) showCar(o);
      const v = PHY.resolvePair(c, o, 0.22); if (v > 0) { imp = Math.max(imp, v); if (o.mode === 'ai') { o.v = 0; o.hitT = 4; } } }
    // الناس: إذا السيارة سريعة يطيحون، وإذا بطيئة ينزاحون
    const box = PHY.carBox(c), sp = Math.abs(p.u);
    for (const q of PEDS) { if (q.knock) continue; const dx = q.x - c.x, dz = q.z - c.z; if (Math.abs(dx) > 8 || Math.abs(dz) > 8) continue;
      const lx = dx * Math.cos(c.h) - dz * Math.sin(c.h), lz = dx * Math.sin(c.h) + dz * Math.cos(c.h);
      if (Math.abs(lx) < box.hx + 0.35 && Math.abs(lz) < box.hz + 0.35) { if (sp > 4.5) { if (q.dead) continue; knockPed(q, Math.sin(c.h) * p.u * 0.7 + (Math.random() - 0.5) * 2, Math.cos(c.h) * p.u * 0.7 + (Math.random() - 0.5) * 2); CB.carHit(q, sp, true); } else { const k = (box.hx + 0.4 - Math.abs(lx)) * Math.sign(lx || 1); q.x += Math.cos(c.h) * k; q.z -= Math.sin(c.h) * k; q.scare = 1.5; } } }
    if (imp > 2.5) { CAMS.shake = Math.min(1.2, CAMS.shake + imp * 0.05); thud(Math.min(1, imp / 15)); }
    if (res.landed > 2) { CAMS.shake = Math.min(1.2, CAMS.shake + res.landed * 0.06); thud(Math.min(1, res.landed / 8)); dust(c.x, c.z, 3); }
    const lim = 1190; c.x = clamp(c.x, -lim, lim); c.z = clamp(c.z, -lim, lim);
    if (c.grp) { X.roll(c.grp, p.u * dt); X.steer(c.grp, p.delta * 57.3); }
    posePhysCar(c, dt);
    const fx = Math.sin(c.h), fz = Math.cos(c.h);
    if ((res.surf.sink > 0.02 && sp > 5 && Math.random() < dt * sp * 0.5) || (res.slip > 3.5 && Math.random() < dt * 20)) dust(c.x - fx * c.hl, c.z - fz * c.hl, 1);
    SKID.slip = res.slip; SKID.surf = res.surf; SKID.drift = res.drift; SKID.burn = res.burn;
    // الهجولة: دخان من الكفرات الخلفية وآثار سوداء على الأسفلت، وغبار على الرمل
    const sk = Math.max(res.drift > 0.22 ? Math.min(1, res.drift) : 0, res.burn, INPUT.hand && sp > 6 ? 0.6 : 0) * (p.air ? 0 : 1);
    const hard = res.surf && !res.surf.sink, rx = Math.cos(c.h), rz = -Math.sin(c.h), vx = fx * p.u + rx * p.w, vz = fz * p.u + rz * p.w;
    for (const [k, sd] of [['rl', -1], ['rr', 1]]) {
      const wx = c.x - fx * c.hl * 0.68 + rx * c.hw * 0.78 * sd, wz = c.z - fz * c.hl * 0.68 + rz * c.hw * 0.78 * sd;
      if (sk > 0) { const wy = groundY(wx, wz); if (hard) CFX.skid(k, wx, wy, wz, 0.26); SKID.acc = (SKID.acc || 0) + dt * 26 * sk * (Q === 'low' ? 0.5 : 1); while (SKID.acc > 1) { SKID.acc--; CFX.tireSmoke(wx, wy, wz, -vx, -vz, sk, !hard); } }
      else CFX.skidEnd(k);
    }
  }
  const SKID = { slip: 0, surf: null };
  // وضعية جسم السيارة: الارتفاع من الفيزياء، والميلان من الأرض (لما تكون على الأرض) + النوابض
  function posePhysCar(c, dt) {
    const p = c.ph, fx = Math.sin(c.h), fz = Math.cos(c.h), rx = Math.cos(c.h), rz = -Math.sin(c.h), L = c.hl * 0.8, W = c.hw * 0.8;
    if (!p.air) { const hf = groundY(c.x + fx * L, c.z + fz * L), hb = groundY(c.x - fx * L, c.z - fz * L), hr = groundY(c.x + rx * W, c.z + rz * W), hl = groundY(c.x - rx * W, c.z - rz * W);
      c.pitch += (Math.atan2(hf - hb, 2 * L) - c.pitch) * Math.min(1, dt * 14); c.roll += (Math.atan2(hr - hl, 2 * W) - c.roll) * Math.min(1, dt * 14); }
    else c.pitch += (-0.12 - c.pitch) * dt * 0.8; // بالطيران المقدمة تنزل شوي
    if (!c.grp) return; c.grp.position.set(c.x, c.y + p.bob, c.z); c.grp.rotation.set(-(c.pitch + p.sp), c.h, c.roll + p.sr);
  }
  // سيارة مدفوعة (واقفة أو مرور انضربت)
  function stepKnockCar(c, dt) {
    const moving = PHY.stepKnock(c, dt, (ENV.surfaceAt(c.x, c.z).mu || 0.7)); if (!moving) return false;
    carVsWorld(c); c.y = groundY(c.x, c.z); if (c.grp) X.roll(c.grp, Math.hypot(c.kv ? c.kv.x : 0, c.kv ? c.kv.z : 0) * dt); poseCar(c); return true;
  }

  // ---------- اللاعب ----------
  const PL = { x: CM.START.x, z: CM.START.z, y: 0, h: CM.START.yaw, v: 0, car: null, grp: null, b: null, clip: '', vy: 0, air: false };
  const st0 = load(STKEY); if (st0 && st0.x != null && !HASH.fresh) { PL.x = st0.x; PL.z = st0.z; PL.h = st0.h || 0; }
  if (HASH.at) { const [x, z] = HASH.at.split(',').map(Number); PL.x = x; PL.z = z; }
  function setupPlayer() { setPlayerLook(SET.look || 0); PL.y = groundY(PL.x, PL.z); }
  function setPlayerLook(i) {
    const L = PLAYER_LOOKS[i] || PLAYER_LOOKS[0]; SET.look = PLAYER_LOOKS.indexOf(L); save(SKEY, SET);
    const b = built(L.id || 'rbx_person', L.o, Q === 'low' ? 'low' : 'med'); if (!b) return;
    if (PL.grp) { scene.remove(PL.grp); X.release(PL.grp); }
    PL.b = b; PL.grp = X.instance(b); PL.grp.scale.setScalar(RB); PL.clip = ''; scene.add(PL.grp); PL.R = CANIM.rig(PL.grp); if (typeof CB !== 'undefined' && CB.S) { if (L.wep) CB.S.owned[L.wep] = 1; CANIM.setWeapon(PL.R, PL.wep && PL.wep !== 'fists' ? PL.wep : '', T); if (L.wep) CB.setWeapon(L.wep); }
    PL.grp.position.set(PL.x, PL.y || groundY(PL.x, PL.z), PL.z); PL.grp.rotation.y = PL.h || 0; PL.grp.visible = !PL.car;
    PL.walk = ((b.meta && b.meta.walkSpeed) || 0.55) * RB;
    document.querySelectorAll('.looks button').forEach(e => e.setAttribute('aria-pressed', String(Number(e.dataset.look) === SET.look)));
  }
  function playerAnim(name, ts) { if (!PL.grp) return; if (PL.clip !== name) { X.play(PL.grp, name, 0.25); PL.clip = name; } const st = PL.grp.userData.anim; if (st && st.current) st.current.timeScale = ts || 1; }
  // صور شخصيات القائمة: نصوّر كل شكل بنفس المحرك في مشهد صغير مستقل
  function lookThumbs() {
    const W = 120, H = 160, rt = new T.WebGLRenderTarget(W, H), sc = new T.Scene(), cam = new T.PerspectiveCamera(26, W / H, 0.1, 50), px = new Uint8Array(W * H * 4);
    sc.add(new T.HemisphereLight(0xfff4e6, 0x8a6a52, 1.1)); const dl = new T.DirectionalLight(0xffffff, 1.6); dl.position.set(2, 4, 5); sc.add(dl);
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d'), img = cx.createImageData(W, H), out = [];
    const tm = renderer.toneMapping, prevRT = renderer.getRenderTarget(), bg = new T.Color(0xf3dcc0); renderer.toneMapping = T.NoToneMapping;
    for (const L of PLAYER_LOOKS) {
      const b = built(L.id || 'rbx_person', L.o, Q === 'low' ? 'low' : 'med'); if (!b) { out.push(''); continue; }
      const g = X.instance(b); sc.add(g); sc.background = bg;
      const h = (b.box ? b.box.max.y : 1.1); cam.position.set(0.45, h * 0.6, 2.6 * h / 1.1); cam.lookAt(0, h * 0.5, 0); g.rotation.y = 0.25;
      g.updateMatrixWorld(true); renderer.setRenderTarget(rt); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, o = ((H - 1 - y) * W + x) * 4; for (let c = 0; c < 3; c++) img.data[o + c] = Math.round(255 * Math.pow(px[i + c] / 255, 1 / 2.2)); img.data[o + 3] = 255; }
      cx.putImageData(img, 0, 0); out.push(cv.toDataURL('image/jpeg', 0.86)); sc.remove(g); X.release(g);
    }
    renderer.setRenderTarget(prevRT); renderer.toneMapping = tm; rt.dispose(); return out;
  }
  function buildLookPicker() {
    let imgs = []; try { imgs = lookThumbs(); } catch (e) { console.warn('thumbs', e); }
    for (const id of ['looksTitle', 'looksSet']) { const box = $(id); if (!box) continue; box.innerHTML = '';
      PLAYER_LOOKS.forEach((L, i) => { const b = document.createElement('button'); b.dataset.look = i; b.setAttribute('aria-pressed', String(i === SET.look));
        b.innerHTML = (imgs[i] ? `<img src="${imgs[i]}" alt="">` : '<i></i>') + `<span>${L.name}</span>`; b.onclick = () => setPlayerLook(i); box.appendChild(b); }); }
  }
  function stepPlayer(dt) {
    if (CB.stepPlayer(dt)) { // طايح
      const lie = Math.min(1, PL.dead.t / 0.45); PL.v = 0; if (PL.grp) { PL.grp.position.set(PL.x, PL.y + 0.12 * lie, PL.z); PL.grp.rotation.set(-lie * Math.PI / 2 * 0.96, PL.h, 0, 'YXZ'); }
      CANIM.pose(PL.R, { v: 0, scale: RB, down: lie }, dt); return; }
    if (PL.grp && PL.grp.rotation.x) PL.grp.rotation.set(0, PL.h, 0);
    const I = INPUT; let mx = I.mx, mz = I.mz; const mag = Math.min(1, Math.hypot(mx, mz));
    const run = I.run || mag > 0.92 && isTouch, busy = PL.act && /jab|cross|hook|kick|swing/.test(PL.act.kind), aiming = PL.aimT > 0 || CB.input.atk;
    const speed = mag > 0.05 ? PL.walk * (run && !aiming ? 4.2 : aiming ? 1.6 : 1.4) * mag * (busy ? 0.35 : 1) : 0;
    if (PL.mh == null) PL.mh = PL.h;
    if (mag > 0.05) { const ang = CAMS.yaw + Math.atan2(mx, mz); PL.mh = ang; if (!aiming && !busy) PL.h += wrapA(ang - PL.h) * Math.min(1, dt * 10); }
    PL.v += (speed - PL.v) * Math.min(1, dt * 8);
    let nx = PL.x + Math.sin(PL.mh) * PL.v * dt, nz = PL.z + Math.cos(PL.mh) * PL.v * dt;
    [nx, nz] = collide(nx, nz, 0.35);
    for (const c of CARS) { if (!c.grp) continue; const dx = nx - c.x, dz = nz - c.z, f = dx * Math.sin(c.h) + dz * Math.cos(c.h), sd = dx * Math.cos(c.h) - dz * Math.sin(c.h);
      if (Math.abs(f) < c.hl + 0.3 && Math.abs(sd) < c.hw + 0.3) { const pf = c.hl + 0.3 - Math.abs(f), ps = c.hw + 0.3 - Math.abs(sd); if (ps < pf) { const k = Math.sign(sd) * ps; nx += Math.cos(c.h) * k; nz -= Math.sin(c.h) * k; } else { const k = Math.sign(f) * pf; nx += Math.sin(c.h) * k; nz += Math.cos(c.h) * k; } } }
    for (const o of PEDS) { if (o.knock || o.dead) continue; const dx = nx - o.x, dz = nz - o.z, d = Math.hypot(dx, dz); if (d < 0.7 && d > 1e-4) { nx = o.x + dx / d * 0.7; nz = o.z + dz / d * 0.7; } }
    for (const an of HERD_ANIMALS) { const r = an.rad || 0.9, dx = nx - an.x, dz = nz - an.z, d = Math.hypot(dx, dz); if (d < r + 0.35 && d > 1e-4) { nx = an.x + dx / d * (r + 0.35); nz = an.z + dz / d * (r + 0.35); } }
    // ما يطلع منحدر أشد من ~40° (الجبال)
    const g0 = groundY(PL.x, PL.z), g1 = groundY(nx, nz), stepL = Math.hypot(nx - PL.x, nz - PL.z); if (stepL > 1e-4 && (g1 - g0) / stepL > 0.85 && !PL.air) { nx = PL.x; nz = PL.z; }
    PL.x = clamp(nx, -1190, 1190); PL.z = clamp(nz, -1190, 1190);
    const gy = groundY(PL.x, PL.z);
    if (I.jump && !PL.air) { PL.vy = 4.6; PL.air = true; I.jump = false; }
    if (PL.air) { PL.vy -= 14 * dt; PL.y += PL.vy * dt; if (PL.y <= gy) { PL.y = gy; PL.air = false; } } else PL.y += (gy - PL.y) * Math.min(1, dt * 15);
    if (PL.grp) { PL.grp.position.set(PL.x, PL.y, PL.z); PL.grp.rotation.y = PL.h; }
    // الحركة الإجرائية: الخطوة تتبع السرعة، ولو ماشي بعكس اتجاه وجهك (وأنت تصوّب) تمشي لورا
    const P = CB.poseOf(PL); P.v = PL.v * (Math.cos(wrapA(PL.mh - PL.h)) < -0.2 ? -1 : 1); P.v = Math.abs(P.v); P.scale = RB; P.air = PL.air; CANIM.pose(PL.R, P, dt);
  }
  function nearestCar() { let best = null, bd = 5.5; for (const c of CARS) { if (c.mode === 'player') continue; const d = Math.hypot(c.x - PL.x, c.z - PL.z) - c.hw; if (d < bd) { bd = d; best = c; } } return best; }
  function enterCar(c) {
    if (!c) return; if (!c.grp) showCar(c);
    if (c.mode === 'ai') { const ped = spawnPedAt(c.x + Math.cos(c.h) * (c.hw + 1.2), c.z - Math.sin(c.h) * (c.hw + 1.2), 'city'); if (ped) { ped.scare = 3; toast('نزّلت السواق وأخذت سيارته 😅'); } }
    c.mode = 'player'; PL.car = c; c.kv = null; PHY.init(c); c.ph.u = 0; if (PL.grp) PL.grp.visible = false; document.body.classList.add('driving'); CAMS.init = false;
    $('spdBox').classList.remove('hidden'); engineStart(c); updateActionBtn();
  }
  function exitCar(force) {
    const c = PL.car; if (!c) return; if (!force && (Math.abs(c.v) > 3 || (c.ph && c.ph.air))) { toast('وقّف السيارة أول'); return; }
    let ex = c.x + Math.cos(c.h) * (c.hw + 1.1), ez = c.z - Math.sin(c.h) * (c.hw + 1.1); // باب السواق (يسار السيارة)
    [ex, ez] = collide(ex, ez, 0.4);
    c.mode = 'parked'; c.v = 0; c.ph = null; PL.car = null; PL.x = ex; PL.z = ez; PL.y = groundY(ex, ez); PL.h = c.h - PI / 2 + PI;
    if (PL.grp) PL.grp.visible = true; document.body.classList.remove('driving'); $('spdBox').classList.add('hidden'); engineStop(); CAMS.init = false; updateActionBtn();
  }

  // ---------- الناس ----------
  const PEDS = [];
  // ---------- القتال والأسلحة (country/combat.js) ----------
  const CB = CCOMBAT.init({ T, scene, PEDS, PL, CARS, CFX, AN: CANIM, get RB() { return RB; }, collide, groundY, knockPed: (p, vx, vz) => knockPed(p, vx, vz),
    toast: (m, ms) => toast(m, ms), onDie: () => { if (PL.car) exitCar(true); }, shake: k => { CAMS.shake = Math.min(1.5, CAMS.shake + k); }, camYaw: () => CAMS.yaw,
    audio: () => { audio(); return AC ? { AC, master } : null; },
    spawnSoldier: (x, z) => { const [qx, qz, hit] = collide(x, z, 0.4); if (hit) return null; const p = spawnPedAt(qx, qz, 'cop'); if (p) { p.zone = null; } return p; },
    // أول نقطة يصطدم فيها خط الطلقة بجدار أو سيارة (مسافة) أو null
    blocked: (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 0.7), dx = (x1 - x0) / L, dz = (z1 - z0) / L;
      for (let i = 1; i <= n; i++) { const t = Math.min(L, i * 0.7), x = x0 + dx * t, z = z0 + dz * t; if (collide(x, z, 0.02)[2]) return t;
        for (const c of CARS) { if (!c.grp || c === PL.car || Math.abs(c.x - x) > 6 || Math.abs(c.z - z) > 6) continue; const rx = x - c.x, rz = z - c.z, f = rx * Math.sin(c.h) + rz * Math.cos(c.h), sd = rx * Math.cos(c.h) - rz * Math.sin(c.h); if (Math.abs(f) < c.hl && Math.abs(sd) < c.hw) return t; } }
      return null; } });
  // علامة الهدف
  const _lk = new T.Vector3();
  function drawLock() { const el = $('lock'); if (!el) return; const t = CB.lockTarget(); if (!t) { el.style.display = 'none'; return; }
    _lk.set(t.x, groundY(t.x, t.z) + 1.3, t.z).project(camera); if (_lk.z > 1) { el.style.display = 'none'; return; }
    el.style.display = 'block'; el.style.transform = `translate(${(_lk.x * 0.5 + 0.5) * innerWidth - 16}px,${(-_lk.y * 0.5 + 0.5) * innerHeight - 16}px)`; el.classList.toggle('melee', !!CB.WEP[PL.wep].melee); }
  // كل الناس بشخصيات روبلكس (rbx_person / rbx_mil_soldier): أخف بكثير من الواقعية فنكثّر العدد
  const RB = 1.68; // مقاس روبلكس (الأصل ~١٫٠٤م) ← طول بالغ ~١٫٧٥م
  const RP = o => ['rbx_person', o], RS = o => ['rbx_mil_soldier', o];
  const PLOOK = { // قوالب جاهزة تتكرر بين الأحياء
    shemagh: RP({ outfit: 'thobe', head: 'shemagh', height: 1.76 }), shemaghB: RP({ outfit: 'thobe', head: 'shemagh', beard: true, skin: 'tan', height: 1.78 }),
    ghutra: RP({ outfit: 'thobe', head: 'ghutra', skin: 'light', height: 1.74 }), ghutraB: RP({ outfit: 'thobe', head: 'ghutra', beard: true, height: 1.8 }),
    abaya: RP({ outfit: 'abaya', head: 'shayla', height: 1.62 }), abayaT: RP({ outfit: 'abaya', head: 'shayla', skin: 'light', height: 1.6 }),
    suit: RP({ outfit: 'suit', shirt: '#2a2a2d', pants: '#2a2a2d', head: 'hair', height: 1.78 }), suitG: RP({ outfit: 'suit', shirt: '#4a5361', pants: '#4a5361', head: 'hair', skin: 'light', beard: true, height: 1.76 }),
    casualB: RP({ outfit: 'tshirt', shirt: '#3d7fd9', pants: '#2a3442', head: 'hair', height: 1.74 }), casualR: RP({ outfit: 'tshirt', shirt: '#d9483b', pants: '#3a3f4a', head: 'cap', skin: 'dark', height: 1.72 }),
    casualW: RP({ outfit: 'tshirt', shirt: '#f4f2ec', pants: '#5a6a82', head: 'hair', skin: 'tan', height: 1.75 }),
    sport: RP({ outfit: 'sport', shirt: '#3f9b55', head: 'cap', height: 1.74 }), sportB: RP({ outfit: 'sport', shirt: '#2a4fa0', head: 'hair', skin: 'tan', height: 1.7 }),
    girl: RP({ outfit: 'tshirt', shirt: '#e7849f', pants: '#2a2a2d', head: 'girlHair', height: 1.5 }), girlT: RP({ outfit: 'sport', shirt: '#2fa39a', head: 'girlHair', skin: 'light', height: 1.45 }),
    girlP: RP({ outfit: 'tshirt', shirt: '#9b6fd0', pants: '#3a3f4a', head: 'girlHair', height: 1.35 }),
    kid: RP({ outfit: 'tshirt', shirt: '#e9b23a', pants: '#3d7fd9', head: 'cap', height: 1.1 }), kidG: RP({ outfit: 'tshirt', shirt: '#3fb37a', pants: '#2a2a2d', head: 'hair', skin: 'tan', height: 1.15 }),
    kidT: RP({ outfit: 'thobe', head: 'hair', height: 1.15 }), kidS: RP({ outfit: 'thobe', head: 'shemagh', height: 1.2 }),
    shaib: RP({ outfit: 'thobe', head: 'shemagh', beard: true, bisht: '#5a3b24', skin: 'tan', height: 1.72 }), shaibK: RP({ outfit: 'thobe', head: 'ghutra', beard: true, bisht: '#d9c49a', height: 1.7 }),
    shaibN: RP({ outfit: 'thobe', head: 'shemagh', beard: true, skin: 'dark', height: 1.7 }), shaibBl: RP({ outfit: 'thobe', head: 'ghutra', beard: true, bisht: '#1f1b1a', height: 1.74 }),
    workerO: RP({ outfit: 'tshirt', shirt: '#2f5f9e', pants: '#2a3442', head: 'hardhat', hiVis: '#ff8a1f', height: 1.75 }),
    workerL: RP({ outfit: 'tshirt', shirt: '#6b6f74', pants: '#3a3f4a', head: 'hardhat', hat: '#f4f2ec', hiVis: '#c8e83a', skin: 'dark', height: 1.76 }),
    workerK: RP({ outfit: 'sport', shirt: '#b49a6a', head: 'hardhat', hat: '#e06a1f', hiVis: '#ff8a1f', skin: 'tan', height: 1.73 }),
    workerB: RP({ outfit: 'tshirt', shirt: '#2a4fa0', pants: '#2a4fa0', head: 'hardhat', hat: '#2f6fd0', skin: 'tan', beard: true, height: 1.78 }),
    porter: RP({ outfit: 'tshirt', shirt: '#b49a6a', pants: '#6a5a44', head: 'cap', skin: 'dark', height: 1.72 }),
    badawiya: RP({ outfit: 'abaya', head: 'shayla', skin: 'tan', height: 1.6 }),
    soldier: RS({ head: 'milHelmet', vest: true, rifle: false }), soldierT: RS({ uniform: 'tan', head: 'milHelmet', vest: true, pack: true, rifle: false }),
    guard: RS({ uniform: 'khaki', head: 'patrolCap', vest: false, rifle: false }), officer: RS({ head: 'beret', vest: false, rifle: false, beard: true }),
    soldierS: RS({ uniform: 'tan', head: 'shemagh', vest: true, rifle: false, beard: true, skin: 'tan' })
  };
  const L_ = (...k) => k.map(n => PLOOK[n]);
  const PED_TYPES = {
    city: L_('shemagh', 'ghutra', 'abaya', 'abayaT', 'suit', 'suitG', 'casualB', 'casualR', 'casualW', 'sport', 'girl', 'girlT', 'kid', 'kidG', 'ghutraB', 'workerO'),
    park: L_('kid', 'kidG', 'kidT', 'girlP', 'girl', 'abaya', 'shemagh', 'sport', 'sportB', 'casualW'),
    fair: L_('kid', 'kidG', 'kidS', 'girlP', 'girlT', 'abaya', 'abayaT', 'shemagh', 'casualR', 'casualB'),
    souq: L_('shaib', 'shaibK', 'shaibBl', 'shemagh', 'shemaghB', 'ghutra', 'abaya', 'abayaT', 'porter', 'kidT'),
    old: L_('shaib', 'shaibN', 'shemaghB', 'ghutraB', 'abaya', 'kidS'),
    industry: L_('workerO', 'workerL', 'workerK', 'workerB', 'porter'),
    camp: L_('soldier', 'soldier', 'soldierT', 'guard', 'officer', 'soldierS'),
    village: L_('shaibN', 'shaib', 'badawiya', 'abaya', 'kidT', 'kidS', 'shemagh', 'shemaghB'),
    badia: L_('shaib', 'shaibK', 'shaibN', 'badawiya', 'badawiya', 'shemaghB', 'kidS'),
    cop: L_('soldier', 'soldierT', 'soldierS') // جنود يطاردونك إذا كنت مطلوب
  };
  // شكل شخصيتك (تختاره قبل البداية أو من الإعدادات)
  const PLAYER_LOOKS = [
    { name: 'بثوب وشماغ', o: { outfit: 'thobe', head: 'shemagh', height: 1.78, seed: 3 } },
    { name: 'بثوب وغترة', o: { outfit: 'thobe', head: 'ghutra', beard: true, height: 1.8, seed: 3 } },
    { name: 'كاجوال', o: { outfit: 'tshirt', shirt: '#3d7fd9', pants: '#2a3442', head: 'cap', height: 1.76, seed: 3 } },
    { name: 'رياضي', o: { outfit: 'sport', shirt: '#d9483b', head: 'hair', skin: 'tan', height: 1.76, seed: 3 } },
    { name: 'ببدلة', o: { outfit: 'suit', shirt: '#2a2a2d', pants: '#2a2a2d', head: 'hair', beard: true, height: 1.8, seed: 3 } },
    { name: 'بنت', o: { outfit: 'tshirt', shirt: '#e7849f', pants: '#2a2a2d', head: 'girlHair', skin: 'light', height: 1.62, seed: 3 } },
    { name: 'بعباية', o: { outfit: 'abaya', head: 'shayla', height: 1.66, seed: 3 } },
    { name: 'عامل', o: { outfit: 'tshirt', shirt: '#2f5f9e', pants: '#2a3442', head: 'hardhat', hiVis: '#ff8a1f', skin: 'dark', height: 1.78, seed: 3 } },
    { name: 'شايب ببشت', o: { outfit: 'thobe', head: 'shemagh', beard: true, bisht: '#5a3b24', skin: 'tan', height: 1.74, seed: 3 } },
    { name: 'جندي', id: 'rbx_mil_soldier', wep: 'rifle', o: { head: 'milHelmet', vest: true, rifle: false, height: 1.8, seed: 3 } }
  ];
  function pedBuilt(kind) { const L = PED_TYPES[kind] || PED_TYPES.city, [id, over] = L[Math.floor(Math.random() * L.length)]; const b = built(id, over, 'low'); return b ? [b, over] : [null]; }
  function spawnPedAt(x, z, kind) {
    const [b, look] = pedBuilt(kind); if (!b) return null; const g = X.instance(b); scene.add(g);
    const p = { x, z, h: Math.random() * TAU, g, b, look, kind, v: 0, walk: (b.meta && b.meta.walkSpeed) || 1.1, tx: x, tz: z, wait: 0, clip: '', scale: RB, zone: null, scare: 0, soldier: kind === 'camp' || kind === 'cop' };
    g.scale.setScalar(p.scale); p.R = CANIM.rig(g); g.position.set(x, groundY(x, z), z); PEDS.push(p); CB.onSpawn(p); return p;
  }
  function pedTarget(p) {
    const Z = p.zone;
    if (Z && Z.kind === 'city') { // على الأرصفة: نقطة على رصيف شارع قريب
      const r = CM.nearRoad(p.x + (Math.random() - 0.5) * 60, p.z + (Math.random() - 0.5) * 60); if (r) { const A = CM.nodes[r.e.a], B = CM.nodes[r.e.b], L = edgeLen(r.e), t = Math.random(), off = (r.e.w / 2 + 2.2) * (Math.random() < 0.5 ? -1 : 1), dx = (B.x - A.x) / L, dz = (B.z - A.z) / L; p.tx = A.x + (B.x - A.x) * t - dz * off; p.tz = A.z + (B.z - A.z) * t + dx * off; return; } }
    if (Z && Z.path && Math.random() < 0.7) { const [a, b] = Z.path, t = Math.random(); p.tx = lerp(a[0], b[0], t) + (Math.random() - 0.5) * 6; p.tz = lerp(a[1], b[1], t); return; }
    const c = Z || { x: p.x, z: p.z, r: 20 }, a = Math.random() * TAU, d = Math.sqrt(Math.random()) * c.r; p.tx = c.x + Math.cos(a) * d; p.tz = c.z + Math.sin(a) * d;
  }
  // الحركة الإجرائية (country/anim.js) + وقفة القتال من combat.js
  function posePed(p, dt, down) { if (!p.R) return; const P = CB.poseOf(p); P.v = p.v; P.scale = p.scale; P.down = down || 0; if (p.state === 'flee') P.guard = false; CANIM.pose(p.R, P, dt); }
  function pedAnim(p, name, ts) { if (p.clip !== name) { X.play(p.g, name, 0.3); p.clip = name; } const s = p.g.userData.anim; if (s && s.current) s.current.timeScale = ts || 1; }
  function managePeds(night) {
    const cx = camTarget.x, cz = camTarget.z, want = Math.round(NPED * (1 - night * 0.7));
    for (let i = PEDS.length - 1; i >= 0; i--) { const p = PEDS[i]; if (p.gone || Math.hypot(p.x - cx, p.z - cz) > 170 || (PEDS.length > want && Math.random() < 0.01 && Math.hypot(p.x - cx, p.z - cz) > 60)) { scene.remove(p.g); X.release(p.g); PEDS.splice(i, 1); } }
    if (PEDS.length >= want) return;
    const zs = CM.PEDZ.filter(z => Math.hypot(z.x - cx, z.z - cz) < z.r + 140); if (!zs.length) return;
    // روبلكس خفيف: نعبّي أسرع (لين ٣ أشخاص كل دفعة لما يكون النقص كبير)
    for (let n = Math.min(3, Math.ceil((want - PEDS.length) / 6)); n > 0; n--) spawnPedIn(zs[Math.floor(Math.random() * zs.length)], cx, cz);
  }
  function spawnPedIn(Z, cx, cz) {
    for (let t = 0; t < 6; t++) { let x, z;
      if (Z.kind === 'city') { const r = CM.nearRoad(cx + (Math.random() - 0.5) * 220, cz + (Math.random() - 0.5) * 220); if (!r || r.e.type !== 'city') continue; const A = CM.nodes[r.e.a], B = CM.nodes[r.e.b], L = edgeLen(r.e), tt = Math.random(), off = (r.e.w / 2 + 2.2) * (Math.random() < 0.5 ? -1 : 1); x = A.x + (B.x - A.x) * tt - (B.z - A.z) / L * off; z = A.z + (B.z - A.z) * tt + (B.x - A.x) / L * off; }
      else { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * Z.r; x = Z.x + Math.cos(a) * d; z = Z.z + Math.sin(a) * d; }
      const d = Math.hypot(x - cx, z - cz); if (d < 35 || d > 150) continue; if (collide(x, z, 0.4)[2]) continue;
      const p = spawnPedAt(x, z, Z.kind); if (p) { p.zone = Z; pedTarget(p); } break; }
  }
  function knockPed(p, vx, vz) { p.knock = { vx, vz, vy: 2 + Math.hypot(vx, vz) * 0.12, t: 0, y: 0 }; p.scare = 4; }
  function stepPed(p, dt) {
    if (p.knock) { // طاح: يطير شوي ويطيح على ظهره، بعدين يقوم
      const k = p.knock; k.t += dt;
      if (k.t < 1.2) { k.vy -= 9.8 * dt; k.y = Math.max(0, k.y + k.vy * dt); const f = Math.exp(-dt * (k.y > 0 ? 0.5 : 6)); k.vx *= f; k.vz *= f; const [qx, qz] = collide(p.x + k.vx * dt, p.z + k.vz * dt, 0.3); p.x = qx; p.z = qz; }
      const lie = k.t < 0.35 ? k.t / 0.35 : k.t < 2.6 ? 1 : Math.max(0, 1 - (k.t - 2.6) / 0.6);
      if (p.pendingDeath && k.t > 1.0) { p.knock = null; p.dead = { t: 1, vx: 0, vz: 0 }; p.state = 'dead'; p.pendingDeath = false; if (p.R) CANIM.setWeapon(p.R, '', T); return; }
      p.g.position.set(p.x, groundY(p.x, p.z) + k.y + 0.12 * lie, p.z); p.g.rotation.set(-lie * Math.PI / 2 * 0.96, p.h, 0, 'YXZ'); p.v = 0; posePed(p, dt, lie);
      if (k.t > 3.2) { p.knock = null; p.g.rotation.set(0, p.h, 0); p.wait = 0.5; }
      return; }
    // القتال والهروب والموت (combat.js)
    if (CB.thinkPed(p, dt)) {
      if (p.dead) { const lie = Math.min(1, p.dead.t / 0.45); p.g.position.set(p.x, groundY(p.x, p.z) + 0.12 * lie, p.z); p.g.rotation.set(-lie * Math.PI / 2 * 0.96, p.h, 0, 'YXZ'); }
      posePed(p, dt, p.dead ? Math.min(1, p.dead.t / 0.45) : 0); return; }
    if (p.scare > 0) p.scare -= dt;
    const dx = p.tx - p.x, dz = p.tz - p.z, d = Math.hypot(dx, dz);
    if (p.wait > 0) { p.wait -= dt; p.v = 0; if (p.wait <= 0) pedTarget(p); }
    else if (d < 0.8) { p.wait = 1 + Math.random() * (p.zone && p.zone.kind === 'souq' ? 8 : 4); }
    else { const want = Math.atan2(dx, dz); p.h += wrapA(want - p.h) * Math.min(1, dt * 4); p.v = p.walk * (p.scare > 0 ? 4.4 : 1.35 + (p.look && p.look.height < 1.3 ? 0.25 : 0)) * p.scale; }
    let nx = p.x + Math.sin(p.h) * p.v * dt, nz = p.z + Math.cos(p.h) * p.v * dt;
    // ما يدخلون في بعض ولا في اللاعب: دفع خفيف للتباعد
    for (const o of PEDS) { if (o === p || o.knock) continue; const dx = nx - o.x, dz = nz - o.z, d = dx * dx + dz * dz; if (d < 0.49 && d > 1e-6) { const k = (0.7 - Math.sqrt(d)) * 0.5 / Math.sqrt(d); nx += dx * k; nz += dz * k; } }
    if (!PL.car) { const dx = nx - PL.x, dz = nz - PL.z, d = Math.hypot(dx, dz); if (d < 0.7 && d > 1e-4) { nx = PL.x + dx / d * 0.7; nz = PL.z + dz / d * 0.7; } }
    const [qx, qz, hit] = collide(nx, nz, 0.3); if (hit && p.v > 0) { p.stuck = (p.stuck || 0) + dt; if (p.stuck > 1.5) { p.stuck = 0; pedTarget(p); } }
    p.x = qx; p.z = qz;
    p.g.position.set(p.x, groundY(p.x, p.z), p.z); p.g.rotation.y = p.h;
    posePed(p, dt, 0);
  }

  // ---------- الحلال ----------
  const HERD_ANIMALS = [];
  function manageHerds() {
    const cx = camTarget.x, cz = camTarget.z;
    for (const H of CM.HERDS) { const near = Math.hypot(H.x - cx, H.z - cz) < 260;
      if (near && !H.live) { H.live = []; for (let i = 0; i < H.n; i++) { const over = H.sp === 'camel' ? { coat: ['shael', 'majaheem', 'wadh', 'humr', 'sufr'][i % 5], seed: i } : H.sp === 'sheep' ? { breed: ['najdi', 'naimi', 'goat'][i % 3] } : {}; const b = built(H.sp, variant(H.sp, over), 'low'); if (!b) continue;
          const g = X.instance(b), a = Math.random() * TAU, d = Math.random() * H.r; const an = { rad: H.sp === 'camel' ? 1.0 : H.sp === 'donkey' ? 0.6 : 0.45, g, x: H.x + Math.cos(a) * d, z: H.z + Math.sin(a) * d, h: Math.random() * TAU, tx: 0, tz: 0, t: Math.random() * 6, H, walk: (b.meta && b.meta.walkSpeed) || 0.9, clip: '' }; an.tx = an.x; an.tz = an.z; scene.add(g); H.live.push(an); HERD_ANIMALS.push(an); } }
      else if (!near && H.live && Math.hypot(H.x - cx, H.z - cz) > 300) { for (const an of H.live) { scene.remove(an.g); X.release(an.g); HERD_ANIMALS.splice(HERD_ANIMALS.indexOf(an), 1); } H.live = null; } }
  }
  function stepAnimal(an, dt) {
    an.t -= dt; const dx = an.tx - an.x, dz = an.tz - an.z, d = Math.hypot(dx, dz);
    if (an.t <= 0) { an.t = 4 + Math.random() * 10; if (Math.random() < 0.5) { const a = Math.random() * TAU, r = Math.random() * an.H.r; an.tx = an.H.x + Math.cos(a) * r; an.tz = an.H.z + Math.sin(a) * r; } }
    let clip = 'graze', v = 0; if (d > 0.6) { const want = Math.atan2(dx, dz); an.h += wrapA(want - an.h) * Math.min(1, dt * 1.5); v = an.walk; clip = 'walk'; } else if (an.t % 7 > 5) clip = 'idle';
    let ax = an.x + Math.sin(an.h) * v * dt, az = an.z + Math.cos(an.h) * v * dt; const rr = an.rad || 0.8;
    for (const o of an.H.live) { if (o === an) continue; const dx = ax - o.x, dz = az - o.z, d = Math.hypot(dx, dz), m = rr + (o.rad || 0.8); if (d < m && d > 1e-4) { ax += dx / d * (m - d) * 0.5; az += dz / d * (m - d) * 0.5; } }
    const [cx2, cz2, hit] = collide(ax, az, rr); if (hit && v > 0) { an.t = 0; } an.x = cx2; an.z = cz2;
    an.g.position.set(an.x, groundY(an.x, an.z), an.z); an.g.rotation.y = an.h;
    if (an.clip !== clip) { X.play(an.g, clip, 0.4); an.clip = clip; }
  }

  // ---------- الوقت والفصول والطقس ----------
  const SEASONS = ['الربيع', 'الصيف', 'الخريف', 'الشتاء'], SEASON_ICON = ['🌼', '☀️', '🍂', '🌧️'];
  const TIME = Object.assign({ day: 0, min: 9 * 60 }, (st0 && st0.time) || {});
  if (HASH.time) TIME.min = Number(HASH.time) * 60; if (HASH.season) TIME.day = Number(HASH.season) * SET.seasonDays;
  let NOW = 0, lastSeasonPaint = -1;
  const WEATHER = { rain: 0, rainT: 0, dust: 0, cloud: 0 };
  const seasonOf = () => Math.floor(TIME.day / SET.seasonDays) % 4;
  const seasonBlend = () => { const d = TIME.day % SET.seasonDays + TIME.min / 1440; return sm(SET.seasonDays - 0.6, SET.seasonDays, d); };
  // ألوان الإضاءة حسب ارتفاع الشمس
  const C = (h) => new T.Color(h);
  const SKY_KEYS = [ // [ارتفاع الشمس، أعلى السماء، الأفق، لون الشمس، شدة الشمس، الإضاءة العامة]
    [-0.35, C(0x050812), C(0x0c1426), C(0x334466), 0.0, 0.14],
    [-0.08, C(0x141d3a), C(0x4a3c58), C(0x8a6a7a), 0.0, 0.22],
    [0.02, C(0x3b5d92), C(0xf0a070), C(0xff9a50), 0.55, 0.42],
    [0.15, C(0x5b8fd0), C(0xf3d2a8), C(0xffd8a0), 1.0, 0.62],
    [0.5, C(0x4f8ee0), C(0xd8e4ee), C(0xfff4e4), 1.25, 0.75],
    [1.0, C(0x3f80e0), C(0xcfe0f0), C(0xffffff), 1.3, 0.8]];
  function skyAt(el) { let i = 0; while (i < SKY_KEYS.length - 2 && el > SKY_KEYS[i + 1][0]) i++; const a = SKY_KEYS[i], b = SKY_KEYS[i + 1], k = sm(a[0], b[0], el);
    return { top: a[1].clone().lerp(b[1], k), hor: a[2].clone().lerp(b[2], k), sun: a[3].clone().lerp(b[3], k), si: lerp(a[4], b[4], k), amb: lerp(a[5], b[5], k) }; }
  const _sd = new T.Vector3(), _md = new T.Vector3();
  function updateTime(dt) {
    TIME.min += dt * 1440 / (SET.dayMin * 60); if (TIME.min >= 1440) { TIME.min -= 1440; TIME.day++; }
    const season = seasonOf(), sk = seasonBlend();
    if (season !== lastSeasonPaint || Math.abs(sk - (TIME._pk || 0)) > 0.04) { paintTerrain(season, sk); tintPlants(season, sk); lastSeasonPaint = season; TIME._pk = sk; }
    // الشمس: النهار أطول بالصيف وأقصر بالشتاء
    const dayLen = [12.5, 13.6, 11.8, 10.6][season] * 60, rise = 720 - dayLen / 2, t = (TIME.min - rise) / dayLen; // 0 عند الشروق، 1 عند الغروب
    const ang = t * PI, maxEl = [1.15, 1.35, 1.0, 0.85][season];
    _sd.set(-Math.cos(ang), Math.sin(ang) * Math.sin(maxEl), -Math.sin(ang) * Math.cos(maxEl) * 0.6).normalize();
    _md.copy(_sd).negate(); _md.y = Math.abs(_md.y) * 0.8 + 0.15; _md.normalize();
    const el = _sd.y, S = skyAt(el), night = 1 - sm(-0.12, 0.08, el);
    // الطقس: مطر الشتاء والربيع، غبار الصيف والخريف — يتغير كل ساعتين لعبة تقريباً
    WEATHER.rainT -= dt; if (WEATHER.rainT <= 0) { WEATHER.rainT = 60 + Math.random() * 120; const r = Math.random(); WEATHER.want = { rain: (season === 3 && r < 0.45) || (season === 0 && r < 0.18) ? 1 : 0, dust: (season === 1 && r > 0.75) || (season === 2 && r > 0.6) ? 1 : 0 }; if (HASH.rain) WEATHER.want.rain = 1; }
    const W = WEATHER.want || { rain: 0, dust: 0 }; WEATHER.rain += (W.rain - WEATHER.rain) * Math.min(1, dt * 0.15); WEATHER.dust += (W.dust - WEATHER.dust) * Math.min(1, dt * 0.15);
    WEATHER.cloud = Math.max(WEATHER.rain, season === 3 ? 0.35 : 0);
    const gloom = 1 - WEATHER.cloud * 0.45 - WEATHER.dust * 0.2;
    const grey = new T.Color(0x9aa2ac), dustC = new T.Color(0xd8b07a);
    skyU.top.value.copy(S.top).lerp(grey.clone().multiplyScalar(0.8 + 0.2 * (1 - night)), WEATHER.cloud * 0.6 * (1 - night)).lerp(dustC, WEATHER.dust * 0.5 * (1 - night));
    skyU.hor.value.copy(S.hor).lerp(grey, WEATHER.cloud * 0.5 * (1 - night)).lerp(dustC, WEATHER.dust * 0.6 * (1 - night));
    skyU.sunDir.value.copy(_sd); skyU.sunCol.value.copy(S.sun).multiplyScalar(gloom * (1 - night)); skyU.moonDir.value.copy(_md); skyU.night.value = night;
    stars.material.opacity = night * (1 - WEATHER.cloud * 0.9) * 0.9;
    // الضوء: شمس بالنهار وقمر خافت بالليل
    if (el > -0.05) { sun.position.copy(camTarget).addScaledVector(_sd, 200); sun.color.copy(S.sun); sun.intensity = S.si * gloom * 1.15; }
    else { sun.position.copy(camTarget).addScaledVector(_md, 200); sun.color.set(0x8ea4d8); sun.intensity = 0.22 * (1 - WEATHER.cloud * 0.7); }
    sun.target.position.copy(camTarget);
    hemi.color.copy(S.top).lerp(new T.Color(0xffffff), 0.5); hemi.groundColor.set(0x8a6c4c).multiplyScalar(0.6 + 0.4 * (1 - night)); hemi.intensity = S.amb * (0.85 + 0.15 * gloom) + 0.05;
    scene.fog.color.copy(skyU.hor.value); scene.fog.near = 60 * (1 - WEATHER.dust * 0.7) * (1 - WEATHER.rain * 0.4); scene.fog.far = VIEW * (1 - WEATHER.dust * 0.55) * (1 - WEATHER.rain * 0.35);
    renderer.toneMappingExposure = 1.0 + night * 0.35;
    X.setGlow(0.25 + night * 2.2);
    for (const m of glassMats) m.emissiveIntensity = night * 0.22;
    roadMat.roughness = 0.92 - WEATHER.rain * 0.6; roadMat.color.setScalar(1 - WEATHER.rain * 0.35);
    updateLampLights(night); headlights(night);
    // واجهة الوقت
    const hh = Math.floor(TIME.min / 60), mm = Math.floor(TIME.min % 60), h12 = ((hh + 11) % 12) + 1;
    $('clock').textContent = `${ar(h12)}:${mm < 10 ? '٠' : ''}${ar(mm)} ${hh < 12 ? 'ص' : 'م'}`;
    $('season').textContent = `${SEASON_ICON[season]} ${SEASONS[season]} · اليوم ${ar(TIME.day % SET.seasonDays + 1)}`;
    const base = [27, 44, 33, 14][season], swing = [9, 8, 9, 7][season], temp = base + swing * Math.sin((TIME.min / 60 - 9) / 24 * TAU) - WEATHER.rain * 4;
    $('temp').textContent = `${ar(temp)}°`;
    return night;
  }
  function tintPlants(season, k) {
    const tint = [[1.08, 1.12, 0.9], [0.95, 0.88, 0.72], [1.05, 0.86, 0.6], [0.92, 0.95, 0.88]], a = tint[season], b = tint[(season + 1) % 4];
    for (const m of leafMats) { const base = m.userData.base; if (base) m.color.setRGB(base.r * lerp(a[0], b[0], k), base.g * lerp(a[1], b[1], k), base.b * lerp(a[2], b[2], k)); }
  }
  // المطر: خطوط تسقط حول الكاميرا
  let rain;
  function setupRain() { const n = Q === 'low' ? 1500 : 3500, p = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = (Math.random() - 0.5) * 80, y = Math.random() * 40, z = (Math.random() - 0.5) * 80; p.set([x, y, z, x + 0.05, y - 0.7, z], i * 6); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); rain = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xbfd0e0, transparent: true, opacity: 0 })); rain.frustumCulled = false; scene.add(rain); }
  function stepRain(dt) { rain.material.opacity = WEATHER.rain * 0.45; rain.visible = WEATHER.rain > 0.02; if (!rain.visible) return; const p = rain.geometry.attributes.position.array;
    for (let i = 0; i < p.length; i += 6) { p[i + 1] -= 26 * dt; p[i + 4] -= 26 * dt; if (p[i + 4] < -2) { p[i + 1] += 40; p[i + 4] += 40; } } rain.geometry.attributes.position.needsUpdate = true; rain.position.set(camera.position.x, camera.position.y - 15, camera.position.z); }
  // غبار السيارات والريح
  const DUST = []; let dustMat = null;
  function dust(x, z, n) { if (!dustMat) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); dustMat = new T.SpriteMaterial({ map: new T.CanvasTexture(c), color: 0xd4b48a, transparent: true, depthWrite: false }); }
    for (let i = 0; i < n; i++) { if (DUST.length > 60) { const o = DUST.shift(); scene.remove(o.s); } const s = new T.Sprite(dustMat.clone()); s.position.set(x + (Math.random() - 0.5), groundY(x, z) + 0.5, z + (Math.random() - 0.5)); s.scale.setScalar(1.5); scene.add(s); DUST.push({ s, t: 0 }); } }
  function stepDust(dt) { for (let i = DUST.length - 1; i >= 0; i--) { const d = DUST[i]; d.t += dt; d.s.scale.setScalar(1.5 + d.t * 4); d.s.position.y += dt * 0.8; d.s.material.opacity = Math.max(0, 0.6 - d.t * 0.4); if (d.t > 1.6) { scene.remove(d.s); d.s.material.dispose(); DUST.splice(i, 1); } } }
  // أنوار سيارة اللاعب بالليل
  const HEAD = new T.SpotLight(0xfff1d8, 0, 70, 0.55, 0.5, 1.3); scene.add(HEAD, HEAD.target);
  function headlights(night) { const c = PL.car; if (!c || night < 0.2) { HEAD.intensity = 0; return; } const fx = Math.sin(c.h), fz = Math.cos(c.h); HEAD.position.set(c.x + fx * c.hl, c.y + 0.9, c.z + fz * c.hl); HEAD.target.position.set(c.x + fx * (c.hl + 25), c.y, c.z + fz * (c.hl + 25)); HEAD.intensity = 2.2 * night; }

  // ---------- المعركة عند نقطة التفتيش: قذائف تسقط حولها بين فترة وفترة ----------
  const BAT = { t: 4 };
  function stepBattle(dt) {
    const B = CM.BATTLE; if (!B || !SET.battle) return; const d = Math.hypot(camTarget.x - B.x, camTarget.z - B.z); if (d > 320) return;
    BAT.t -= dt; if (BAT.t > 0) return; BAT.t = 3 + Math.random() * 6;
    for (let k = 0; k < 8; k++) { const a = Math.random() * TAU, r = 20 + Math.random() * B.r, x = B.x + Math.cos(a) * r, z = B.z + Math.sin(a) * r;
      if (Math.hypot(x - PL.x, z - PL.z) < 22 || CM.nearRoad(x, z) && CM.nearRoad(x, z).d < 9) continue;
      const shake = CFX.explode(x, z, 0.8 + Math.random() * 0.6); CAMS.shake = Math.min(1.5, CAMS.shake + shake * 1.2);
      // الناس القريبين يطيحون أو يهربون
      for (const p of PEDS) { const dd = Math.hypot(p.x - x, p.z - z); if (dd < 7 && !p.knock && !p.dead) { knockPed(p, (p.x - x) / (dd || 1) * 6, (p.z - z) / (dd || 1) * 6); CB.carHit(p, 9 * (1 - dd / 7), false); } else if (dd < 30) p.scare = 3; }
      for (const c of CARS) { if (c.mode === 'player' || !c.grp) continue; const dd = Math.hypot(c.x - x, c.z - z); if (dd < 9) { c.kv = c.kv || { x: 0, z: 0, r: 0 }; c.kv.x += (c.x - x) / (dd || 1) * 3; c.kv.z += (c.z - z) / (dd || 1) * 3; c.kv.r += (Math.random() - 0.5) * 1.5; } }
      break; }
  }
  function boom(power, d) { audio(); if (!AC) return; const v = Math.min(1, power * 60 / (d + 25)); if (v < 0.03) return; const t = AC.currentTime + d / 340, len = 1.6, buf = AC.createBuffer(1, AC.sampleRate * len, AC.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) { const k = i / ch.length; ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, 3); }
    const src = AC.createBufferSource(), f = AC.createBiquadFilter(), gN = AC.createGain(); src.buffer = buf; f.type = 'lowpass'; f.frequency.value = 900 - Math.min(700, d * 2); gN.gain.value = 0.55 * v; src.connect(f); f.connect(gN); gN.connect(master); src.start(t); }

  // ---------- المنظر المصغّر والتصوير السينمائي ----------
  // المصغّر: عمق ميدان + تلوين ذهبي (fx.js). السينمائي: كاميرا تطوف على أماكن مختارة لحالها بلقطات بطيئة مثل فيديوهات المجسّمات
  const CINE = { on: false, i: -1, t: 0, shots: [] };
  function cineShots() { const B = CM.BATTLE, R = id => CM.REGIONS.find(r => r.id === id), L = [];
    if (B) L.push({ c: [B.x, B.z], r: 26, h: 10, a0: 0.4, da: 0.55, dur: 14 }, { c: CM.FIRES && CM.FIRES[0] ? [CM.FIRES[0][0], CM.FIRES[0][1]] : [B.x, B.z], r: 16, h: 6.5, a0: 2.2, da: -0.45, dur: 11 });
    const old = R('old'); L.push({ c: [old.x, old.z - 40], r: 30, h: 15, a0: -0.6, da: 0.5, dur: 12 });
    L.push({ c: [-100, 300], r: 70, h: 32, a0: 3.6, da: 0.45, dur: 13 }, { c: [-50, -150], r: 60, h: 26, a0: 1.0, da: 0.5, dur: 12 });
    const v = R('village'); L.push({ c: [v.x + 90, v.z], r: 34, h: 14, a0: 2.5, da: 0.5, dur: 11 });
    const bd = R('badia'); L.push({ c: [bd.x + 20, bd.z + 40], r: 40, h: 13, a0: 4.2, da: 0.45, dur: 12 });
    const ind = R('industry'); L.push({ c: [ind.x, ind.z], r: 55, h: 24, a0: 0.8, da: 0.4, dur: 11 });
    return L; }
  function setMini(on) { SET.mini = on; save(SKEY, SET); CFX.post.on = on || CINE.on; document.querySelectorAll('[data-mini]').forEach(b => b.setAttribute('aria-pressed', String(on))); }
  function setCine(on) { CINE.on = on; CINE.i = -1; CINE.t = 1e9; if (!CINE.shots.length) CINE.shots = cineShots(); document.body.classList.toggle('cine', on); CFX.post.on = on || SET.mini; CAMS.init = false; if (!on) toast('رجعت للعب'); }
  function cineCamera(dt) {
    let S = CINE.shots[CINE.i]; CINE.t += dt;
    if (!S || CINE.t > S.dur) { CINE.i = (CINE.i + 1) % CINE.shots.length; CINE.t = 0; S = CINE.shots[CINE.i]; }
    const k = CINE.t / S.dur, e = k * k * (3 - 2 * k), a = S.a0 + S.da * e, gy = groundY(S.c[0], S.c[1]);
    camTarget.set(S.c[0], gy + 1, S.c[1]);
    camera.position.set(S.c[0] + Math.cos(a) * S.r, gy + S.h + Math.sin(k * PI) * 1.5, S.c[1] + Math.sin(a) * S.r);
    camera.lookAt(S.c[0], gy + 1.5, S.c[1]);
    CFX.post.focus = camera.position.distanceTo(camTarget); CFX.post.range = CFX.post.focus * 0.8; CFX.post.tilt = 1; CFX.post.strength = 1;
    $('cineName').textContent = CM.areaName(S.c[0], S.c[1]); $('cineBar').style.width = (k * 100) + '%';
  }

  // ---------- الكاميرا ----------
  const CAMS = { yaw: PI, pitch: 0.32, dist: 7, mdist: 17, init: false, shake: 0, pos: new T.Vector3(), look: new T.Vector3(), drag: 0 };
  const camTarget = new T.Vector3();
  let MK = 0; // انتقال ناعم لمنظر المصغّر
  function updateCamera(dt) {
    MK += ((SET.mini ? 1 : 0) - MK) * Math.min(1, dt * 2.5);
    if (CINE.on) { cineCamera(dt); sky.position.copy(camera.position); stars.position.copy(camera.position); return; }
    if (PL.car) { const c = PL.car, big = c.hl > 3;
      if (CAMS.drag <= 0) CAMS.yaw += wrapA(c.h - CAMS.yaw) * Math.min(1, dt * (Math.abs(c.v) > 2 ? 2.2 : 0.6)); else CAMS.drag -= dt;
      const dist = lerp((big ? 14 : 9) + Math.abs(c.v) * 0.12, CAMS.mdist * 1.25 + (big ? 8 : 0) + Math.abs(c.v) * 0.25, MK), hgt = lerp((big ? 5 : 3.4) + CAMS.pitch * 6, dist * 0.7, MK);
      camTarget.set(c.x, c.y + 1.4, c.z);
      const tx = c.x - Math.sin(CAMS.yaw) * dist, tz = c.z - Math.cos(CAMS.yaw) * dist, ty = Math.max(c.y + hgt, groundY(tx, tz) + 1.2);
      if (!CAMS.init) { CAMS.pos.set(tx, ty, tz); CAMS.init = true; } CAMS.pos.lerp(_v.set(tx, ty, tz), Math.min(1, dt * 5));
      camera.position.copy(CAMS.pos); camera.lookAt(c.x + Math.sin(c.h) * 4, c.y + 1.2, c.z + Math.cos(c.h) * 4);
    } else {
      camTarget.set(PL.x, PL.y + 1.55, PL.z);
      // المصغّر: الكاميرا تبتعد وتعلو (منظر مجسّم من فوق) فتصير الشخصية صغيرة مثل باقي العالم
      const d = lerp(CAMS.dist, CAMS.mdist, MK), pt = lerp(CAMS.pitch, 0.58, MK), tx = PL.x - Math.sin(CAMS.yaw) * Math.cos(pt) * d, tz = PL.z - Math.cos(CAMS.yaw) * Math.cos(pt) * d;
      let ty = PL.y + 1.6 + Math.sin(pt) * d; ty = Math.max(ty, groundY(tx, tz) + 0.6);
      if (!CAMS.init) { CAMS.pos.set(tx, ty, tz); CAMS.init = true; } CAMS.pos.lerp(_v.set(tx, ty, tz), Math.min(1, dt * 10));
      camera.position.copy(CAMS.pos); camera.lookAt(camTarget);
    }
    if (CAMS.shake > 0.01) { camera.position.x += (Math.random() - 0.5) * CAMS.shake * 0.3; camera.position.y += (Math.random() - 0.5) * CAMS.shake * 0.3; CAMS.shake *= Math.exp(-dt * 5); }
    sky.position.copy(camera.position); stars.position.copy(camera.position);
    if (SET.mini) { CFX.post.focus = camera.position.distanceTo(camTarget); CFX.post.range = Math.max(12, CFX.post.focus * 1.5); CFX.post.tilt = 1; CFX.post.strength = MK; }
  }
  const _v = new T.Vector3();

  // ---------- الصوت (يُصنع بالكود) ----------
  let AC = null, master = null, ENG = null;
  function audio() { if (AC || !SET.sound) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.5; master.connect(AC.destination); } catch (e) { AC = null; } }
  function engineStart(c) { audio(); if (!AC) return; engineStop(); const o = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(); o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0.0001; o.connect(f); o2.connect(f); f.connect(g); g.connect(master); o.start(); o2.start(); g.gain.setTargetAtTime(0.06, AC.currentTime, 0.2); ENG = { o, o2, g, heavy: c.hl > 3 }; }
  function engineStop() { if (!ENG || !AC) return; const e = ENG; ENG = null; e.g.gain.setTargetAtTime(0.0001, AC.currentTime, 0.12); e.o.stop(AC.currentTime + 0.6); e.o2.stop(AC.currentTime + 0.6); if (e.sq) { e.sq.g.gain.setTargetAtTime(0.0001, AC.currentTime, 0.08); e.sq.n.stop(AC.currentTime + 0.5); } }
  // صوت التفحيط: ضجيج مفلتر يعلى مع الانزلاق
  function squeal() { const b = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = AC.createBufferSource(); n.buffer = b; n.loop = true; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1300; f.Q.value = 6; const g = AC.createGain(); g.gain.value = 0.0001; n.connect(f); f.connect(g); g.connect(master); n.start(); return { n, f, g }; }
  function engineTick() { if (!ENG || !PL.car) return; const v = Math.abs(PL.car.v), gear = v % 9, base = ENG.heavy ? 32 : 48; ENG.o.frequency.setTargetAtTime(base + gear * 9 + v * 1.2, AC.currentTime, 0.05); ENG.o2.frequency.setTargetAtTime((base + gear * 9 + v * 1.2) / 2, AC.currentTime, 0.05); ENG.g.gain.setTargetAtTime(0.04 + (INPUT.gas ? 0.04 : 0), AC.currentTime, 0.1);
    const sk = SKID.surf && !SKID.surf.sink ? Math.max(Math.min(1, (SKID.drift || 0) - 0.2), SKID.burn || 0, INPUT.hand && v > 6 ? 0.5 : 0) : 0;
    if (sk > 0 && !ENG.sq) ENG.sq = squeal();
    if (ENG.sq) { ENG.sq.g.gain.setTargetAtTime(sk > 0 ? 0.05 + 0.09 * sk : 0.0001, AC.currentTime, 0.06); ENG.sq.f.frequency.setTargetAtTime(1100 + 500 * sk + Math.random() * 120, AC.currentTime, 0.05); } }
  function honk(c, vol) { audio(); if (!AC) return; const d = c ? Math.hypot(c.x - camTarget.x, c.z - camTarget.z) : 0; const v = (vol || 1) * Math.max(0, 1 - d / 60); if (v <= 0.02) return; const t = AC.currentTime, g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12 * v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45); g.connect(master);
    for (const f of [392, 494]) { const o = AC.createOscillator(); o.type = 'square'; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + 0.5); } }
  function thud(k) { if (!AC) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.2); g.gain.setValueAtTime(0.25 * k, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.32); }

  // ---------- التحكم ----------
  const INPUT = { mx: 0, mz: 0, run: false, jump: false, gas: 0, brake: 0, steer: 0, hand: false };
  const keys = {};
  addEventListener('keydown', e => { if (CINE.on) { setCine(false); return; } if (e.repeat) { keys[e.code] = true; return; } keys[e.code] = true; audio();
    if (e.code === 'KeyC') setCine(true); if (e.code === 'KeyT') setMini(!SET.mini);
    if (e.code === 'KeyE' || e.code === 'KeyF') action(); if (e.code === 'KeyH') { honk(PL.car || null, 1); } if (e.code === 'KeyM') togglePanel('mapPanel'); if (e.code === 'Space' && !PL.car) INPUT.jump = true; if (e.code === 'Escape') closePanels();
    // القتال: J أو كلك يسار = ضرب/إطلاق، 1-5 السلاح، Q التالي، R تعبئة
    if (e.code === 'KeyJ') CB.input.atk = true; if (/^Digit[1-5]$/.test(e.code)) CB.setWeapon(CB.ORDER[+e.code.slice(5) - 1]); if (e.code === 'KeyQ') CB.nextWeapon(1); if (e.code === 'KeyR') CB.reload(); });
  addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyJ') CB.input.atk = false; });
  function readKeys() {
    if (!JOY.id) { INPUT.mx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0); INPUT.mz = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0); INPUT.mx *= -1; }
    INPUT.run = !!(keys.ShiftLeft || keys.ShiftRight) || HELD.run;
    if (PL.car) { let s = STEER.val; if (keys.KeyA || keys.ArrowLeft) s = -1; if (keys.KeyD || keys.ArrowRight) s = 1; INPUT.steer = s; INPUT.gas = (keys.KeyW || keys.ArrowUp || HELD.gas) ? 1 : 0; INPUT.brake = (keys.KeyS || keys.ArrowDown || HELD.brake) ? 1 : 0; INPUT.hand = !!keys.Space || HELD.hand; }
  }
  // سحب الشاشة للنظر (الماوس أو اللمس على النصف الأيمن)
  const JOY = { id: null, x0: 0, y0: 0 }, LOOK = { id: null, x: 0, y: 0 }, STEER = { id: null, x0: 0, val: 0 }, HELD = {};
  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', e => { audio(); if (CINE.on) { setCine(false); return; }
    if (isTouch && e.clientX < innerWidth * 0.45 && !JOY.id) { if (PL.car) { STEER.id = e.pointerId; STEER.x0 = e.clientX; } else { JOY.id = e.pointerId; JOY.x0 = e.clientX; JOY.y0 = e.clientY; $('joy').style.cssText = `display:block;left:${e.clientX - 55}px;top:${e.clientY - 55}px`; } }
    else { LOOK.id = e.pointerId; LOOK.x = e.clientX; LOOK.y = e.clientY; LOOK.mv = 0; if (!isTouch && e.button === 0 && !PL.car) { CB.input.atk = true; LOOK.atk = true; } } cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (e.pointerId === JOY.id) { const dx = (e.clientX - JOY.x0) / 50, dy = (e.clientY - JOY.y0) / 50, m = Math.min(1, Math.hypot(dx, dy)), a = Math.atan2(dx, dy); INPUT.mx = -Math.sin(a) * m; INPUT.mz = -Math.cos(a) * m; $('joyK').style.transform = `translate(${Math.sin(a) * m * 40}px,${Math.cos(a) * m * 40}px)`; }
    else if (e.pointerId === STEER.id) { STEER.val = clamp((e.clientX - STEER.x0) / 60, -1, 1); }
    else if (e.pointerId === LOOK.id) { const dx = e.clientX - LOOK.x, dy = e.clientY - LOOK.y; LOOK.x = e.clientX; LOOK.y = e.clientY; LOOK.mv += Math.abs(dx) + Math.abs(dy); if (LOOK.atk && LOOK.mv > 10 && !CB.WEP[PL.wep].auto) { CB.input.atk = false; LOOK.atk = false; } CAMS.yaw -= dx * 0.006; CAMS.pitch = clamp(CAMS.pitch + dy * 0.004, -0.15, 1.2); CAMS.drag = 2; } });
  const endPtr = e => { if (e.pointerId === JOY.id) { JOY.id = null; INPUT.mx = INPUT.mz = 0; $('joy').style.display = 'none'; $('joyK').style.transform = ''; } if (e.pointerId === STEER.id) { STEER.id = null; STEER.val = 0; } if (e.pointerId === LOOK.id) { LOOK.id = null; if (LOOK.atk) { CB.input.atk = false; LOOK.atk = false; } } };
  cv.addEventListener('pointerup', endPtr); cv.addEventListener('pointercancel', endPtr);
  cv.addEventListener('wheel', e => { if (SET.mini) CAMS.mdist = clamp(CAMS.mdist + e.deltaY * 0.03, 14, 48); else CAMS.dist = clamp(CAMS.dist + e.deltaY * 0.01, 3, 18); }, { passive: true });
  for (const [id, k] of [['bGas', 'gas'], ['bBrake', 'brake'], ['bHand', 'hand'], ['bRun', 'run']]) { const b = $(id); if (!b) continue; b.addEventListener('pointerdown', e => { e.preventDefault(); HELD[k] = true; b.classList.add('on'); }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => { HELD[k] = false; b.classList.remove('on'); }); }
  { const b = $('bAtk'); b.addEventListener('pointerdown', e => { e.preventDefault(); CB.input.atk = true; b.classList.add('on'); }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => { CB.input.atk = false; b.classList.remove('on'); }); }
  $('bWep').onclick = () => CB.nextWeapon(1); $('wepChip').onclick = () => CB.nextWeapon(1);
  $('bAct').onclick = () => action(); $('bJump').onclick = () => { INPUT.jump = true; }; $('bHorn').onclick = () => honk(PL.car || null, 1);
  $('bCine').onclick = () => setCine(true); $('cineExit').onclick = () => setCine(false); document.querySelectorAll('[data-mini]').forEach(b => b.onclick = () => setMini(!SET.mini));
  $('sBattle').onchange = e => { SET.battle = e.target.checked; save(SKEY, SET); };
  $('bMap').onclick = () => togglePanel('mapPanel'); $('bSet').onclick = () => togglePanel('setPanel');
  function action() { if (PL.car) exitCar(); else { const c = nearestCar(); if (c) enterCar(c); else toast('ما فيه سيارة قريبة'); } }
  let actionNear = null;
  function updateActionBtn() { const b = $('bAct'); if (PL.car) { b.textContent = 'انزل'; b.classList.remove('hidden'); $('carHint').classList.add('hidden'); return; } const c = nearestCar(); actionNear = c; b.textContent = 'اركب'; b.classList.toggle('hidden', !c); $('carHint').classList.toggle('hidden', !c || isTouch); }

  // ---------- الواجهة: الخريطة واللوحات ----------
  function toast(msg, ms) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; $('toasts').appendChild(d); setTimeout(() => d.remove(), ms || 2600); }
  function togglePanel(id) { const el = $(id), open = el.classList.contains('hidden'); closePanels(); if (open) { el.classList.remove('hidden'); if (id === 'mapPanel') drawBigMap(); if (id === 'setPanel') syncSettings(); } }
  function closePanels() { for (const id of ['mapPanel', 'setPanel']) $(id).classList.add('hidden'); }
  document.querySelectorAll('[data-close]').forEach(b => b.onclick = closePanels);
  // صورة الخريطة الأساسية (مرة)
  let mapImg = null;
  function makeMapImage() {
    const N = 300, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), img = g.createImageData(N, N), S = CM.SIZE / N;
    const col = { city: [168, 164, 156], town: [206, 176, 130], nafud: [232, 194, 132], jebel: [140, 108, 84], wadi: [150, 168, 104], plain: [208, 184, 144] };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -1200 + (i + 0.5) * S, z = -1200 + (j + 0.5) * S, b = col[CM.biome(x, z)], h = CM.h(x, z), k = 0.82 + clamp((h - 15) / 140, -0.2, 0.35), o = (j * N + i) * 4; img.data[o] = b[0] * k; img.data[o + 1] = b[1] * k; img.data[o + 2] = b[2] * k; img.data[o + 3] = 255; }
    g.putImageData(img, 0, 0);
    const P = (x, z) => [(x + 1200) / S, (z + 1200) / S];
    g.fillStyle = 'rgba(120,120,118,0.9)'; for (const p of CM.PLATES) { const [a, b] = P(p.x0, p.z0), [c2, d] = P(p.x1, p.z1); g.fillStyle = p.kind === 'pave' ? '#9d9a94' : '#7aa05a'; g.fillRect(a, b, c2 - a, d - b); }
    for (const e of CM.edges) { const A = CM.nodes[e.a], B = CM.nodes[e.b]; g.strokeStyle = e.type === 'dirt' ? '#9a7450' : e.type === 'hw' ? '#3c3a38' : '#55524e'; g.lineWidth = e.type === 'hw' ? 2.2 : e.type === 'dirt' ? 1.2 : 1.4; g.beginPath(); g.moveTo(...P(A.x, A.z)); g.lineTo(...P(B.x, B.z)); g.stroke(); }
    mapImg = c;
  }
  function drawMiniMap() {
    const c = $('mini'), g = c.getContext('2d'), W = c.width, S = CM.SIZE / 300, zoom = 2.2, px = PL.car ? PL.car.x : PL.x, pz = PL.car ? PL.car.z : PL.z;
    g.save(); g.clearRect(0, 0, W, W); g.beginPath(); g.arc(W / 2, W / 2, W / 2 - 2, 0, TAU); g.clip();
    g.translate(W / 2, W / 2); g.rotate(-(PI - CAMS.yaw)); g.scale(zoom, zoom); g.translate(-(px + 1200) / S, -(pz + 1200) / S); g.drawImage(mapImg, 0, 0);
    g.fillStyle = '#2f6fd0'; for (const o of CARS) if (o.mode === 'ai' && o.grp) { g.fillRect((o.x + 1200) / S - 0.7, (o.z + 1200) / S - 0.7, 1.4, 1.4); }
    g.restore();
    g.save(); g.translate(W / 2, W / 2); g.rotate(PI - CAMS.yaw - (PL.car ? PL.car.h : PL.h) + PI); g.fillStyle = '#e8524a'; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -8); g.lineTo(6, 6); g.lineTo(0, 3); g.lineTo(-6, 6); g.closePath(); g.fill(); g.stroke(); g.restore();
    // اتجاه الشمال
    g.save(); g.translate(W / 2, W / 2); g.rotate(-(PI - CAMS.yaw)); g.fillStyle = '#fff'; g.font = '700 12px sans-serif'; g.textAlign = 'center'; g.fillText('ش', 0, -W / 2 + 14); g.restore();
  }
  function drawBigMap() {
    const c = $('bigMap'), g = c.getContext('2d'), W = c.width; g.imageSmoothingEnabled = true; g.drawImage(mapImg, 0, 0, W, W); const S = CM.SIZE / W, P = (x, z) => [(x + 1200) / S, (z + 1200) / S];
    g.font = '700 15px "Baloo Bhaijaan 2", sans-serif'; g.textAlign = 'center';
    for (const r of CM.REGIONS) { const [x, y] = P(r.x, r.z); g.fillStyle = 'rgba(255,248,236,.85)'; const w = g.measureText(r.name).width + 14; g.fillRect(x - w / 2, y - 12, w, 22); g.fillStyle = '#3b2a26'; g.fillText(r.name, x, y + 4); }
    const [px, py] = P(PL.car ? PL.car.x : PL.x, PL.car ? PL.car.z : PL.z); g.fillStyle = '#e8524a'; g.beginPath(); g.arc(px, py, 6, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
  }
  // الانتقال من الخريطة: اضغط مكان
  $('bigMap').addEventListener('click', e => { const r = e.target.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * CM.SIZE - 1200, z = (e.clientY - r.top) / r.height * CM.SIZE - 1200; teleport(x, z); });
  function teleport(x, z) { if (PL.car) { const c = PL.car; c.x = x; c.z = z; c.v = 0; PHY.init(c); c.ph.u = 0; c.y = groundY(x, z); poseCar(c, true); } else { const q = collide(x, z, 0.5); PL.x = q[0]; PL.z = q[1]; PL.y = groundY(PL.x, PL.z); } CAMS.init = false; closePanels(); toast('وصلت ' + CM.areaName(x, z)); }
  const regionList = $('regionList'); if (CM.BATTLE) { const b = document.createElement('button'); b.innerHTML = '<b>🔥 نقطة التفتيش</b><small>ساحة معركة عند بوابة المعسكر: دخان ونار وانفجارات</small>'; b.onclick = () => teleport(CM.BATTLE.x + 30, CM.BATTLE.z + 20); regionList.appendChild(b); }
  for (const r of CM.REGIONS) { const b = document.createElement('button'); b.innerHTML = `<b>${r.name}</b><small>${r.desc}</small>`; b.onclick = () => { const n = CM.nodes.reduce((best, n) => Math.hypot(n.x - r.x, n.z - r.z) < Math.hypot(best.x - r.x, best.z - r.z) ? n : best, CM.nodes[0]); teleport(n.x + 10, n.z + 10); }; regionList.appendChild(b); }
  // الإعدادات
  function syncSettings() { $('sDay').value = SET.dayMin; $('sDayV').textContent = ar(SET.dayMin) + ' دقيقة'; $('sTime').value = Math.round(TIME.min / 60); document.querySelectorAll('[data-q]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.q === SET.quality))); document.querySelectorAll('[data-season]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.season) === seasonOf()))); $('sSound').checked = SET.sound; $('sBattle').checked = SET.battle !== false; }
  $('sDay').oninput = e => { SET.dayMin = Number(e.target.value); $('sDayV').textContent = ar(SET.dayMin) + ' دقيقة'; save(SKEY, SET); };
  $('sTime').oninput = e => { TIME.min = Number(e.target.value) * 60; };
  document.querySelectorAll('[data-season]').forEach(b => b.onclick = () => { TIME.day = Number(b.dataset.season) * SET.seasonDays; lastSeasonPaint = -1; WEATHER.rainT = 0; syncSettings(); });
  document.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { SET.quality = b.dataset.q; save(SKEY, SET); saveState(); location.reload(); });
  $('sSound').onchange = e => { SET.sound = e.target.checked; save(SKEY, SET); if (master) master.gain.value = SET.sound ? 0.5 : 0; };
  function saveState() { save(STKEY, { x: PL.car ? PL.car.x : PL.x, z: PL.car ? PL.car.z : PL.z, h: PL.h, time: { day: TIME.day, min: TIME.min } }); }
  setInterval(saveState, 5000);
  $('howto').innerHTML = isTouch ? '<b>اللمس:</b> اسحب يسار الشاشة للمشي، ويمينها للتلفت. جنب أي سيارة يطلع زر «اركب». بالسواقة: اسحب يسار للدركسون، وبنزين وفرامل يمين، و«هاند» للهجولة. «ضرب» للكم والرمي (اضغط مطوّل للرشاش)، و«سلاح» تبدّل.'
    : '<b>الكيبورد:</b> WASD أو الأسهم للمشي، Shift ركض، المسافة قفز، اسحب بالماوس للتلفت والعجلة للتقريب. E تركب أي سيارة وتنزل، H بوري، M الخريطة. بالسواقة: W بنزين، S فرامل ورجوع، A/D دركسون، المسافة هاند (اسحبها وأنت مسرع وكمّل بنزين وعاكس الدركسون = هجولة، وبنزين+فرامل واقف = تفحيط). <b>القتال:</b> كلك يسار أو J ضرب/إطلاق (مطوّل للرشاش)، 1-5 أو Q السلاح، R تعبئة. الأسلحة اللي تطيح من الناس امشِ عليها وتاخذها.';

  // ---------- بناء العالم ----------
  async function buildWorld() {
    setLoad(0.05, 'نرسم الأرض…'); await nextFrame(); buildTerrain(); paintTerrain(seasonOf(), seasonBlend());
    setLoad(0.12, 'نسفلت الطرق…'); await nextFrame(); buildRoads(); indexPlates();
    // العناصر الثابتة مجمّعة حسب الأصل والنسخة
    const groups = {};
    for (const p of CM.PL) { const o = variant(p.id, p.over), k = p.id + '|' + keyOf(o); (groups[k] = groups[k] || { id: p.id, over: o, tag: p.tag, items: [] }).items.push({ x: p.x, z: p.z, rot: p.rot, s: p.s }); }
    const keysG = Object.keys(groups); let i = 0;
    for (const k of keysG) { const G = groups[k]; i++; if (i % 4 === 0) { setLoad(0.15 + 0.5 * i / keysG.length, 'نبني ' + ((AA.assets[G.id] || {}).name || G.id) + '…'); await nextFrame(); }
      const opt = { burnt: G.tag === 'wreck', shadow: G.tag === 'bld' || G.tag === 'mud' || G.tag === 'palm' || G.tag === 'wall' || G.tag === 'gate' || G.tag === 'wreck', glow: G.tag === 'bld', leaf: G.tag === 'palm' || G.tag === 'tree', coll: G.tag !== 'flat' && G.tag !== 'gate', pillars: G.tag === 'gate', thin: G.tag === 'wall', maxDist: G.tag === 'prop' ? 260 : G.tag === 'tree' || G.tag === 'palm' ? 420 : G.tag === 'wall' ? 420 : VIEW };
      if (G.tag === 'tree' || G.tag === 'palm') opt.circle = G.tag === 'palm' ? 0.45 : 0.5;
      placeAll(G.id, G.over, G.items, opt); }
    setLoad(0.68, 'نزرع البر…'); await nextFrame();
    const ng = {}; for (const n of CM.NAT) { const vi = n.v < 0.5 ? 0 : 1, k = n.id + '|' + vi + '|' + keyOf(n.over); (ng[k] = ng[k] || { id: n.id, over: Object.assign({ seed: 11 + vi * 7 }, n.over), items: [] }).items.push({ x: n.x, z: n.z, rot: n.rot, s: n.s }); }
    for (const k in ng) { const G = ng[k], tree = G.id === 'talh' || G.id === 'sidr' || G.id === 'athl'; placeAll(G.id, G.over, G.items, { leaf: true, shadow: tree, coll: tree || G.id === 'rocks', circle: tree ? 0.5 : G.id === 'rocks' ? 0.9 : null, maxDist: (tree ? 300 : G.id === 'rocks' ? 300 : 150) * (Q === 'low' ? 0.72 : Q === 'high' ? 1.3 : 1), q: 'low' }); await nextFrame(); }
    setLoad(0.8, 'نركّب أعمدة الإنارة…'); await nextFrame();
    placeAll('kit_street_lamp', {}, CM.LAMPS.map(l => ({ x: l[0], z: l[1], rot: l[2] })), { circle: 0.25, maxDist: 360 });
    placeAll('kit_traffic_light', {}, CM.nodes.filter(n => n.light).flatMap(n => { const w = 9; return [[n.x + w, n.z + w, 0], [n.x - w, n.z - w, PI], [n.x + w, n.z - w, PI / 2], [n.x - w, n.z + w, -PI / 2]].map(([x, z, rot]) => ({ x, z, rot })); }), { circle: 0.3, maxDist: 300 });
    indexLamps(); setupLampLights();
    setLoad(0.86, 'نشغّل الملاهي والمعسكر…'); await nextFrame();
    for (const sp of CM.SPECIAL) placeSpecial(sp);
    for (const o of CM.OBST_EXTRA || []) addObst(Object.assign({ h: 3 }, o));
    CFX.init({ THREE: T, scene, camera, renderer, groundAt: groundY, quality: Q, sound: boom });
    for (const [x, z, sz] of CM.FIRES || []) CFX.addFire(x, groundY(x, z) + (sz > 0.8 ? 0.9 : 0.85), z, sz);
    setLoad(0.9, 'نوقّف السيارات…'); await nextFrame();
    setupParked(); setupPlayer(); setupRain(); makeMapImage();
    setLoad(1, 'جاهز'); await nextFrame();
  }

  // ---------- الحلقة ----------
  let last = performance.now(), frameN = 0, fpsAcc = 0, fpsN = 0;
  function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.fov = h > w ? 72 : 60; camera.updateProjectionMatrix(); const m = $('mini'); const s = Math.round(Math.min(150, w * 0.32)); m.width = m.height = s * Math.min(2, devicePixelRatio || 1); m.style.width = m.style.height = s + 'px'; }
  addEventListener('resize', resize);
  let lastArea = '';
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt);
    CFX.render(NOW);
    fpsAcc += dt; fpsN++; if (fpsAcc > 1) { window.__fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
  }
  const FRU = new T.Frustum(), _pm = new T.Matrix4();
  function cullStatic(full) { // المسافة كل ربع ثانية، والمخروط كل إطار
    camera.updateMatrixWorld(); _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); FRU.setFromProjectionMatrix(_pm);
    for (const s of STATIC) { if (full) { const d = Math.hypot(s.x - camTarget.x, s.z - camTarget.z); s.near = d < s.max + CELL * 0.7; s.mesh.castShadow = s.shadow && d < CELL * 0.75 + 90; } s.mesh.visible = s.near && FRU.intersectsSphere(s.sphere); } }
  function update(dt) {
    NOW += dt; frameN++;
    readKeys();
    if (PL.car) stepPlayerCar(PL.car, dt); else stepPlayer(dt);
    for (const c of CARS) { if (c.mode === 'ai') stepAI(c, dt); else if (c.mode === 'parked' && c.kv) stepKnockCar(c, dt); }
    updateCamera(dt);
    const night = updateTime(dt);
    // تدفق السيارات والناس حول اللاعب
    if (frameN % 20 === 0) {
      const ai = CARS.filter(c => c.mode === 'ai').length; if (ai < NCAR) spawnAI(camTarget);
      for (let i = CARS.length - 1; i >= 0; i--) { const c = CARS[i], d = Math.hypot(c.x - camTarget.x, c.z - camTarget.z);
        if (c.mode === 'ai' && (d > 280 || c.dead)) { hideCar(c); CARS.splice(i, 1); continue; }
        if (c.mode === 'parked') { if (d < 230 && !c.grp) showCar(c); else if (d > 260 && c.grp) hideCar(c); } }
      managePeds(night); manageHerds(); updateActionBtn();
      const a = CM.areaName(camTarget.x, camTarget.z); if (a && a !== lastArea) { lastArea = a; $('area').textContent = a; if (frameN > 60) toast('📍 ' + a); }
    }
    for (const p of PEDS) stepPed(p, dt);
    for (const an of HERD_ANIMALS) stepAnimal(an, dt);
    // إخفاء الخلايا البعيدة
    cullStatic(frameN % 15 === 0);
    CB.step(dt); drawLock();
    stepRain(dt); stepDust(dt); stepBattle(dt); CFX.step(dt, scene.fog);
    X.tick(NOW, dt);
    if (PL.car) { $('spd').textContent = ar(Math.abs(PL.car.v) * 3.6); engineTick(); }
    if (frameN % 3 === 0) drawMiniMap();
  }

  (async () => {
    resize();
    await buildWorld();
    buildLookPicker(); $('pick').classList.remove('hidden');
    $('startBtn').classList.remove('hidden'); $('loadTxt').textContent = 'العالم جاهز';
    const go = () => { $('title').classList.add('hidden'); audio(); $('hud').classList.remove('hidden'); setMini(!!SET.mini); if (HASH.cine) setCine(true); };
    $('startBtn').onclick = go; if (HASH.auto) go();
    window.__C = { CB, CANIM, setPlayerLook, PLAYER_LOOKS, spawnPedAt, CFX, setCine, setMini, CINE, PHY, ENV, OBST, collide, groundY, knockPed, PL, CARS, PEDS, TIME, WEATHER, CAMS, teleport, enterCar, nearestCar, exitCar, INPUT, scene, renderer, STATIC, CM, HERD_ANIMALS, setTime: h => { TIME.min = h * 60; }, setSeason: s => { TIME.day = s * SET.seasonDays; lastSeasonPaint = -1; }, keys };
    updateCamera(0.016); cullStatic(true);
    window.__C.step = (n, dt) => { for (let i = 0; i < n; i++) update(dt || 0.033); };
    last = performance.now(); requestAnimationFrame(loop);
    window.__ready = true;
  })();
})();

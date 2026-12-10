// رملة ومرج — عالم القنص · اللعبة
// عالم مفتوح بمنظور الشخص الأول: المشي والجثو والركض، وثلاث طرق للقنص (البندقية بالمنظار، الصقر، السلق)،
// وحيوانات تعيش في بيئاتها وتنتبه وتهرب. كل المجسمات من أصول حزمة «رملة ومرج» في المستودع.
(function () {
  'use strict';
  const T = window.THREE, AA = window.AA, X = AA.three, RM = AA.ramla, WT = window.WT;
  const $ = id => document.getElementById(id);
  const PI = Math.PI, TAU = PI * 2, clamp = AA.clamp, lerp = AA.lerp, sm = AA.smooth;
  const ar = n => Math.round(n).toLocaleString('ar-SA');
  const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

  // ---------- الإعدادات والوسيطات ----------
  const HASH = {}; location.hash.slice(1).split('&').forEach(kv => { const [k, v] = kv.split('='); if (k) HASH[k] = v == null ? '1' : decodeURIComponent(v); });
  const isTouch = matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
  const SKEY = 'ramla-world-settings', LKEY = 'ramla-world-log';
  const SET = Object.assign({ quality: isTouch ? 'low' : 'med', rules: true, sound: true, invert: false, sens: 1 }, load(SKEY) || {});
  if (HASH.q) SET.quality = HASH.q;
  const Q = SET.quality, QA = Q === 'high' ? 'med' : 'low'; // جودة بناء الأصول
  function load(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* التخزين غير متاح */ } }
  const LOG = Object.assign({ points: 0, species: {}, violations: 0, shots: 0 }, load(LKEY) || {});

  // ---------- العارض ----------
  const host = $('app');
  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: Q !== 'low', powerPreference: 'high-performance' }); }
  catch (e) { $('loadTxt').textContent = 'جهازك لا يدعم WebGL في هذا العرض.'; return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q === 'low' ? 1.25 : Q === 'med' ? 1.5 : 2));
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.NoToneMapping;
  renderer.shadowMap.enabled = Q !== 'low'; renderer.shadowMap.type = T.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);
  X.anisotropy = Q === 'low' ? 2 : 4;
  const scene = new T.Scene();
  const ATM = RM.ATMOS.desert, ATJ = RM.ATMOS.jungle;
  const FOG_FAR = Q === 'low' ? 230 : 280;
  scene.fog = new T.Fog(new T.Color(ATM.fog), 55, FOG_FAR);
  scene.background = new T.Color(ATM.fog);
  const camera = new T.PerspectiveCamera(70, 1, 0.05, 900); camera.rotation.order = 'YXZ';
  scene.add(camera);
  // سماء متدرجة تتبع الكاميرا
  const skyGeo = new T.SphereGeometry(800, 24, 12), skyCol = [];
  { const top = new T.Color(ATM.sky[0]), mid = new T.Color(ATM.sky[1]), bot = new T.Color(ATM.fog), p = skyGeo.attributes.position, c = new T.Color();
    for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 800; c.copy(y > 0.25 ? mid.clone().lerp(top, sm(0.25, 0.9, y)) : bot.clone().lerp(mid, sm(-0.05, 0.25, y))); skyCol.push(c.r, c.g, c.b); }
    skyGeo.setAttribute('color', new T.Float32BufferAttribute(skyCol, 3)); }
  const sky = new T.Mesh(skyGeo, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false }));
  sky.renderOrder = -1; scene.add(sky);
  const hemi = new T.HemisphereLight(new T.Color(ATM.hemiSky), new T.Color(ATM.hemiGround), 0.85); scene.add(hemi);
  const sun = new T.DirectionalLight(new T.Color(ATM.sun), 0.95);
  const SUN_DIR = new T.Vector3(-30, 26, -12).normalize();
  sun.castShadow = Q !== 'low'; sun.shadow.mapSize.set(Q === 'high' ? 2048 : 1024, Q === 'high' ? 2048 : 1024);
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 260 }); sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun, sun.target);

  // ---------- واجهة التحميل ----------
  const setLoad = (k, txt) => { $('loadBar').style.width = Math.round(k * 100) + '%'; if (txt) $('loadTxt').textContent = txt; };
  const frame = () => new Promise(r => requestAnimationFrame(() => r()));
  $('howto').innerHTML = isTouch
    ? '<b>اللمس:</b> اسحب يسار الشاشة للمشي (لآخره للركض)، واسحب يمينها للنظر. «أطلق» للرمي أو إطلاق الصقر والسلق، «نشّن» للمنظار، «نادِ» يرجّع الصقر والسلق. السيارة واقفة جنب المخيم: قرّب منها واضغط «اركب».'
    : '<b>الكيبورد:</b> WASD مشي، Shift ركض، C جاثي، زر الفأرة الأيمن منظار، الأيسر أطلق، 1/2/3 بندقية/صقر/سلق، المسافة تحبس النفَس، F نادِ، M خريطة، E تركب السيارة وتنزل، V الكاميرا.';
  setTimeout(() => { $('splash').classList.add('out'); setTimeout(() => $('splash').remove(), 800); }, HASH.auto ? 50 : 1700);

  // ---------- بناء الأصول ----------
  const has = id => !!AA.assets[id];
  function build(id, over, q) {
    const A = AA.assets[id]; if (!A) return null;
    const out = A.generate(AA.params(A, over || {}), q || QA);
    const b = X.build(out, q || QA); b.id = id; return b;
  }
  function shareGeo(src) { const g = new T.BufferGeometry(); for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); g.setIndex(src.index); return g; }

  // ---------- النباتات والصخور: InstancedMesh مقسّمة على خلايا ----------
  const CELL = 110, STATIC = [], COLL = [], PERCHES = [], ROCKTOPS = [];
  const NOSH = { flame: 1, water: 1, glass: 1, leaves: 0 };
  // id: الأصل، variants: إعدادات (نسخ مختلفة)، pts: [[x,z,rot,k]]، o: { scale:[a,b], shadow, maxDist, collide (نصف قطر بالمتر عند مقاس 1), y: (x,z)=>y }
  function place(id, variants, pts, o) {
    o = o || {}; if (!pts.length) return;
    const builts = variants.map(v => build(id, v, o.q)).filter(Boolean); if (!builts.length) return;
    const qv = new T.Quaternion(), e = new T.Euler(), m4 = new T.Matrix4(), v3 = new T.Vector3(), s3 = new T.Vector3();
    builts.forEach((b, bi) => {
      const mine = pts.filter(p => Math.floor(p[3] * builts.length) === bi);
      const cells = {};
      for (const p of mine) { const key = Math.floor((p[0] + 360) / CELL) + ':' + Math.floor((p[1] + 360) / CELL); (cells[key] = cells[key] || []).push(p); }
      const meta = b.meta || {}, height = meta.height || 2;
      for (const key in cells) {
        const list = cells[key], [ci, cj] = key.split(':').map(Number), cx = ci * CELL - 360 + CELL / 2, cz = cj * CELL - 360 + CELL / 2;
        const mats = list.map(p => {
          const s = o.scale ? lerp(o.scale[0], o.scale[1], (p[3] * 7.31) % 1) : 1, y = o.y ? o.y(p[0], p[1]) : WT.h(p[0], p[1]) - 0.06;
          qv.setFromEuler(e.set(0, p[2], 0)); m4.compose(v3.set(p[0], y, p[1]), qv, s3.set(s, s, s));
          if (o.collide) COLL.push({ x: p[0], z: p[1], r: o.collide * s });
          if (meta.perches) for (const pp of meta.perches) { const w = new T.Vector3(pp[0] * s, pp[1] * s, pp[2] * s).applyQuaternion(qv); PERCHES.push([p[0] + w.x, y + w.y, p[1] + w.z]); }
          else if (o.perch) PERCHES.push([p[0], y + height * s * o.perch, p[1]]);
          if (o.rockTop) { const tp = Array.isArray(meta.top) ? meta.top[1] : (meta.top || height); ROCKTOPS.push([p[0], y + tp * s * 0.95, p[1], (meta.radius || 1) * s]); }
          return m4.clone();
        });
        let yAvg = 0; list.forEach(p => { yAvg += WT.h(p[0], p[1]); }); yAvg /= list.length;
        for (const part of b.parts) {
          const geo = shareGeo(part.geo);
          geo.boundingSphere = new T.Sphere(new T.Vector3(cx, yAvg + height / 2, cz), CELL * 0.75 + height * 1.5);
          const im = new T.InstancedMesh(geo, part.mat, mats.length);
          mats.forEach((mm, i) => im.setMatrixAt(i, mm));
          im.instanceMatrix.needsUpdate = true;
          im.castShadow = !!o.shadow && !NOSH[part.kind]; im.receiveShadow = true;
          im.customDepthMaterial = X.depthMaterial();
          scene.add(im);
          STATIC.push({ mesh: im, x: cx, z: cz, max: o.maxDist || 200 });
        }
      }
    });
  }
  // شبكة تصادم بسيطة (جذوع وصخور)
  let collGrid = {};
  function indexColl() { collGrid = {}; for (const c of COLL) { const k = Math.floor(c.x / 20) + ':' + Math.floor(c.z / 20); (collGrid[k] = collGrid[k] || []).push(c); } }
  function collide(x, z, r) {
    const gi = Math.floor(x / 20), gj = Math.floor(z / 20);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = collGrid[(gi + a) + ':' + (gj + b)]; if (!L) continue;
      for (const c of L) { const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = c.r + r; if (d < m && d > 1e-4) { x = c.x + dx / d * m; z = c.z + dz / d * m; } } }
    return [x, z];
  }

  // ---------- الحيوانات ----------
  // kind: ground | bird | perch | hyrax · cat: game (صيد مسموح) | protected | jungle | domestic | ambient
  const SP = {
    hare: { asset: 'rm_hare', name: 'أرنب', cat: 'game', detect: 20, flee: 60, run: 11, zig: 1, falcon: 0.7, dogs: 1, pts: 50 },
    gazelle: { asset: 'rm_gazelle', name: 'غزال', cat: 'game', detect: 50, flee: 150, run: 15, dogs: 1, pts: 150, burst: 0.35 },
    oryx: { asset: 'rm_oryx', name: 'المها العربي', cat: 'protected', detect: 55, flee: 160, run: 12, pts: 0 },
    houbara: { asset: 'rm_houbara', name: 'حبارى', cat: 'game', kind: 'bird', detect: 42, flee: 130, run: 6, fly: 13, falcon: 0.5, pts: 150, runFirst: 1 },
    grouse: { asset: 'rm_grouse', name: 'قطا', cat: 'game', kind: 'bird', detect: 26, flee: 120, run: 2.5, fly: 15, falcon: 0.6, pts: 40 },
    dukhal: { asset: 'rm_dukhal', name: 'دخّل', cat: 'game', kind: 'perch', detect: 14, flee: 60, fly: 8, falcon: 0.45, pts: 30 },
    fox: { asset: 'rm_fox', name: 'ثعلب', cat: 'game', detect: 36, flee: 110, run: 11, dogs: 1, pts: 80 },
    hyrax: { asset: 'rm_hyrax', name: 'وبر', cat: 'game', kind: 'hyrax', detect: 26, flee: 30, run: 5, pts: 40 },
    lizard: { asset: 'rm_lizard', name: 'ضب', cat: 'game', detect: 12, flee: 22, run: 3.5, pts: 30 },
    camel: { asset: 'rm_camel', name: 'ناقة', cat: 'domestic', detect: 0, run: 3 },
    hen: { asset: 'rm_hen', name: 'دجاجة', cat: 'domestic', detect: 4, flee: 7, run: 2 },
    snake: { asset: 'rm_snake', name: 'ثعبان', cat: 'ambient', detect: 4, flee: 8, run: 0.7 },
    scorpion: { asset: 'rm_scorpion', name: 'عقرب', cat: 'ambient', detect: 2, flee: 4, run: 0.5 },
    elephant: { asset: 'rm_elephant', name: 'فيل', cat: 'jungle', detect: 30, flee: 60, run: 4, alertClip: 'trumpet' },
    lion: { asset: 'rm_lion', name: 'أسد', cat: 'jungle', detect: 28, flee: 40, run: 8, alertClip: 'roar' },
    tiger: { asset: 'rm_tiger', name: 'نمر', cat: 'jungle', detect: 28, flee: 50, run: 9, alertClip: 'roar' },
    gorilla: { asset: 'rm_gorilla', name: 'غوريلا', cat: 'jungle', detect: 22, flee: 40, run: 4, alertClip: 'beat' },
    crocodile: { asset: 'rm_crocodile', name: 'تمساح', cat: 'jungle', detect: 14, flee: 20, run: 3, water: 1, alertClip: 'snap' },
    monkey: { asset: 'rm_monkey', name: 'قرد', cat: 'jungle', detect: 18, flee: 40, run: 4 },
    parrot: { asset: 'rm_parrot', name: 'ببغاء', cat: 'jungle', kind: 'bird', detect: 16, flee: 60, run: 1, fly: 9 },
    toucan: { asset: 'rm_toucan', name: 'طوقان', cat: 'jungle', kind: 'bird', detect: 16, flee: 60, run: 1, fly: 8 },
    frog: { asset: 'rm_frog', name: 'ضفدع', cat: 'jungle', detect: 3, flee: 5, run: 1 }
  };
  const ANIMALS = [], DEADS = [];
  const builtAnimal = {};
  function animalBuilt(spKey, over) {
    const sp = SP[spKey], key = spKey + JSON.stringify(over || {});
    if (builtAnimal[key] !== undefined) return builtAnimal[key];
    return (builtAnimal[key] = has(sp.asset) ? build(sp.asset, Object.assign({ seed: 3 }, over || {}), QA) : null);
  }
  function addAnimal(spKey, x, z, o) {
    o = o || {}; const sp = SP[spKey], b = animalBuilt(spKey, o.over); if (!b) return null;
    const grp = X.instance(b); X.release(grp); grp.rotation.order = 'YXZ';
    grp.traverse(m => { if (m.isMesh) m.castShadow = Q === 'high' || (b.meta.height || 1) > 0.8; });
    scene.add(grp);
    const clips = new Set(b.clipNames), m = b.meta || {};
    const a = {
      sp, key: spKey, grp, clips, meta: m, x, z, y: WT.h(x, z), h: Math.random() * TAU, state: 'idle', t: Math.random() * 4, tx: x, tz: z,
      speed: 0, alive: true, wound: 0, home: [x, z], range: o.range || 25, herd: o.herd || null, clip: '', fatigue: 0, flying: false, alt: 0,
      walk: m.walkSpeed || 1, run: sp.run || (m.walkSpeed || 1) * 3, height: m.height || 0.5, radius: m.radius || 0.4, perch: o.perch || null, rock: o.rock || null,
      vy: 0, tip: 0, hiddenT: 0, near: false, mixT: 0, threatT: 0, fx: 0, fz: 0, zig: Math.random() * 10, burstT: 0
    };
    if (a.perch) { a.x = a.perch[0]; a.z = a.perch[2]; a.y = a.perch[1]; a.state = 'perch'; }
    if (a.rock) { a.x = a.rock[0] + (Math.random() - 0.5) * a.rock[3] * 0.5; a.z = a.rock[2] + (Math.random() - 0.5) * a.rock[3] * 0.5; a.y = a.rock[1]; }
    if (o.state) a.state = o.state;
    ANIMALS.push(a); anim(a, o.clip || (a.state === 'perch' ? 'idle' : 'idle'));
    if (a.grp.userData.anim && a.grp.userData.anim.current) a.grp.userData.anim.current.time = Math.random() * 3;
    a.grp.position.set(a.x, a.y, a.z); a.grp.rotation.y = a.h;
    return a;
  }
  const FALLBACK = { run: ['walk'], graze: ['peck', 'idle'], alert: ['idle'], fly: ['flap', 'walk'], swim: ['walk'], catch: ['idle'], sit: ['lie', 'idle'], glide: ['fly', 'flap'], stoop: ['fly', 'flap'], roar: ['idle'], trumpet: ['idle'], beat: ['idle'], snap: ['idle'] };
  function anim(a, name, ts) {
    let n = name;
    if (!a.clips.has(n)) { n = null; for (const f of FALLBACK[name] || []) if (a.clips.has(f)) { n = f; break; } if (!n) n = a.clips.has('idle') ? 'idle' : [...a.clips][0]; }
    const st = a.grp.userData.anim; if (!st) return;
    if (a.clip !== n) { X.play(a.grp, n, 0.25); a.clip = n; }
    if (st.current) st.current.timeScale = ts == null ? 1 : ts;
  }

  // ---------- اللاعب ----------
  const P = { x: 0, z: 11, y: 5, yaw: 0, pitch: -0.05, crouch: false, stam: 1, noise: 1, moving: false, running: false, bob: 0, eye: 1.65, scoped: false, breath: 1, holding: false, breathLock: 0, recoil: 0, weapon: 'rifle', cool: 0 };
  if (HASH.at) { const [x, z, d] = HASH.at.split(',').map(Number); P.x = x; P.z = z; if (Number.isFinite(d)) P.yaw = -d * PI / 180; }
  const keys = {};
  const move = { x: 0, y: 0, mag: 0 }; // من عصا اللمس

  // نماذج اليد (بندقية، قفاز وصقر)
  const fp = new T.Group(); camera.add(fp);
  let rifle = null, glove = null, fpFalcon = null, fpFalconBuilt = null, muzzle = new T.Vector3(0, 0.05, 0.95);
  function setupHands() {
    const rb = build('rm_rifle', {}, 'med');
    rifle = new T.Group();
    if (rb) { const g = X.instance(rb); g.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } }); rifle.add(g); if (rb.meta && rb.meta.muzzle) muzzle.fromArray(rb.meta.muzzle); }
    else { // بندقية بسيطة لو الأصل مو جاهز
      const M = c => new T.MeshLambertMaterial({ color: c });
      const parts = [[0.05, 0.07, 0.42, 0, -0.03, -0.05, '#6e4a32'], [0.03, 0.03, 0.62, 0, 0.02, 0.45, '#2c2826'], [0.045, 0.045, 0.32, 0, 0.09, 0.2, '#1e1a18']];
      for (const [w, h, l, x, y, z, c] of parts) { const m = new T.Mesh(new T.BoxGeometry(w, h, l), M(c)); m.position.set(x, y, z); rifle.add(m); }
    }
    rifle.rotation.y = PI + 0.05; rifle.scale.setScalar(0.62); rifle.position.set(0.15, -0.16, -0.36); fp.add(rifle);
    const gb = build('rm_glove', {}, 'med');
    glove = new T.Group();
    let perch = new T.Vector3(0, 0.07, 0.12);
    if (gb) { const g = X.instance(gb); glove.add(g); if (gb.meta && gb.meta.perch) perch.fromArray(gb.meta.perch); }
    else { const m = new T.Mesh(new T.CylinderGeometry(0.05, 0.06, 0.28, 8), new T.MeshLambertMaterial({ color: '#8a5a36' })); m.rotation.x = PI / 2; m.position.z = 0.04; glove.add(m); }
    fpFalconBuilt = build('rm_falcon', { hood: false }, 'med');
    if (fpFalconBuilt) { fpFalcon = X.instance(fpFalconBuilt); X.release(fpFalcon); fpFalcon.position.copy(perch); glove.add(fpFalcon); }
    glove.rotation.y = PI * 0.85; glove.scale.setScalar(0.8); glove.position.set(-0.17, -0.3, -0.48); fp.add(glove);
    fp.traverse(m => { if (m.isMesh) { m.castShadow = false; m.frustumCulled = false; } });
  }

  // ---------- الصقر ----------
  const FAL = { state: 'glove', grp: null, pos: new T.Vector3(), vel: new T.Vector3(), prey: null, t: 0, tries: 0, clip: '' };
  function falconSetup() { const b = build('rm_falcon', { hood: false }, QA); if (!b) return; FAL.grp = X.instance(b); X.release(FAL.grp); FAL.grp.rotation.order = 'YXZ'; FAL.grp.visible = false; FAL.grp.scale.setScalar(1.25); FAL.clips = new Set(b.clipNames); scene.add(FAL.grp); }
  function falAnim(n) { if (!FAL.grp) return; const c = FAL.clips.has(n) ? n : (FALLBACK[n] || []).find(f => FAL.clips.has(f)) || 'idle'; if (FAL.clip !== c) { X.play(FAL.grp, c, 0.2); FAL.clip = c; } }
  // ---------- السلق ----------
  const DOGS = [];
  function dogsSetup() {
    for (let i = 0; i < 2; i++) {
      const b = build('rm_saluki', { seed: 11 + i, coat: i ? 'cream' : 'sand' }, QA); if (!b) return;
      const grp = X.instance(b); X.release(grp); grp.rotation.order = 'YXZ'; scene.add(grp);
      DOGS.push({ grp, clips: new Set(b.clipNames), clip: '', x: P.x + (i ? 1.6 : -1.6), z: P.z + 3, h: 0, state: 'follow', prey: null, t: 0, idle: 0, walk: (b.meta && b.meta.walkSpeed) || 1.4, run: (b.meta && b.meta.runSpeed) || 17.5, side: i ? 1 : -1, catchT: 0, grpA: null });
    }
  }
  function dogAnim(d, n, ts) { const c = d.clips.has(n) ? n : (FALLBACK[n] || []).find(f => d.clips.has(f)) || 'idle'; if (d.clip !== c) { X.play(d.grp, c, 0.2); d.clip = c; } const st = d.grp.userData.anim; if (st && st.current) st.current.timeScale = ts || 1; }

  // ---------- الإشارات: فوق الصيد بعد قتله، وللصقر والسلق والسيارة إذا بعدوا ----------
  // لوحة صغيرة (اسم ومسافة) ودبوس، ترسم فوق كل شيء وبحجم ثابت على الشاشة، وتظهر في البوصلة والخريطة
  const MARKS = [];
  const MCOL = { kill: '#d0602c', bad: '#a8322a', falcon: '#4a3a36', dogs: '#7a5232', car: '#2f5d7a' };
  function makeMarker(kind, target) {
    const cv = document.createElement('canvas'); cv.width = 320; cv.height = 150;
    const tex = new T.CanvasTexture(cv); tex.encoding = T.sRGBEncoding; tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, depthWrite: false, transparent: true, sizeAttenuation: false, fog: false }));
    sp.renderOrder = 999; sp.center.set(0.5, 0); sp.frustumCulled = false; scene.add(sp);
    const m = { kind, target, cv, ctx: cv.getContext('2d'), tex, sp, last: '', visible: true, bob: Math.random() * TAU, color: MCOL[kind] || MCOL.kill, label: '', dist: 0, wx: 0, wz: 0 };
    MARKS.push(m); return m;
  }
  function removeMarker(m) { if (!m) return; const i = MARKS.indexOf(m); if (i >= 0) MARKS.splice(i, 1); scene.remove(m.sp); m.sp.material.map.dispose(); m.sp.material.dispose(); }
  function paintMarker(m, text) {
    if (m.last === text) return; m.last = text;
    const c = m.ctx, W = m.cv.width, H = m.cv.height, small = m.kind !== 'kill';
    c.clearRect(0, 0, W, H);
    c.font = `800 ${small ? 34 : 38}px "Baloo Bhaijaan 2", Tahoma, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const tw = Math.min(W - 10, c.measureText(text).width + 34), ph = small ? 50 : 56, x0 = (W - tw) / 2, r = ph / 2;
    c.fillStyle = 'rgba(30,18,14,.28)'; c.beginPath(); c.roundRect ? c.roundRect(x0 + 2, 6, tw, ph, r) : c.rect(x0 + 2, 6, tw, ph); c.fill();
    c.fillStyle = m.color; c.beginPath(); c.roundRect ? c.roundRect(x0, 3, tw, ph, r) : c.rect(x0, 3, tw, ph); c.fill();
    c.fillStyle = '#fff6ea'; c.fillText(text, W / 2, 3 + ph / 2 + 2);
    // الدبوس: رأس دائري وسهم ينزل على الصيد
    const cy = ph + 30, pr = small ? 13 : 17;
    c.fillStyle = m.color; c.beginPath(); c.arc(W / 2, cy, pr, PI, 0); c.lineTo(W / 2, H - 2); c.closePath(); c.fill();
    c.strokeStyle = '#fff6ea'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#fff6ea'; c.beginPath(); c.arc(W / 2, cy, pr * 0.42, 0, TAU); c.fill();
    m.tex.needsUpdate = true;
  }
  function markKill(a) { const m = makeMarker(a.violation ? 'bad' : 'kill', a); a.mark = m; }
  let markT = 0;
  function updateMarkers(dt) {
    markT -= dt; const relabel = markT <= 0; if (relabel) markT = 0.2;
    const frac = clamp(64 / Math.max(320, innerHeight), 0.055, 0.12), tanF = Math.tan(camera.fov * PI / 360);
    const cx = camera.position.x, cz = camera.position.z;
    for (const m of MARKS) {
      let x, y, z, name, show = true;
      if (m.kind === 'kill' || m.kind === 'bad') { const a = m.target; x = a.x; z = a.z; y = a.y + Math.max(0.5, a.height * 0.7) + 0.5; name = a.sp.name; }
      else if (m.kind === 'falcon') { show = !!FAL.grp && FAL.state !== 'glove'; x = FAL.pos.x; y = FAL.pos.y + 0.9; z = FAL.pos.z; name = 'الصقر'; }
      else if (m.kind === 'dogs') { const d = DOGS[0]; show = !!d && !CAR.driving && d.grp.visible; if (d) { x = d.x; z = d.z; y = WT.h(d.x, d.z) + 1.4; } name = 'السلق'; }
      else if (m.kind === 'car') { show = !!CAR.grp && !CAR.driving; x = CAR.x; z = CAR.z; y = CAR.y + 2.6; name = 'السيارة'; }
      const dist = show ? Math.hypot(x - P.x, z - P.z) : 0;
      if (show && m.kind === 'falcon') show = dist > 14;
      if (show && m.kind === 'dogs') show = dist > 22;
      if (show && m.kind === 'car') show = dist > 30;
      if (show && (m.kind === 'kill' || m.kind === 'bad')) show = dist > 3.2;
      m.visible = show; m.sp.visible = show; m.dist = dist; m.wx = x; m.wz = z; m.label = name;
      if (!show) continue;
      if (relabel) paintMarker(m, `${name} · ${ar(dist)} م`);
      m.bob += dt * 2.4;
      const k = (m.kind === 'kill' || m.kind === 'bad') ? 1 : 0.78, sy = frac * 2 * tanF * k;
      m.sp.scale.set(sy * (m.cv.width / m.cv.height), sy, 1);
      m.sp.position.set(x, y + Math.sin(m.bob) * Math.min(0.35, 0.03 * Math.hypot(x - cx, z - cz) + 0.1), z);
    }
  }

  // ---------- السيارة: جيب لاند كروزر (lp_jeep) تقدر تسوقه، ووانيت (lp_pickup) واقف بالمخيم ----------
  // فيزياء السيارة وتأثيراتها (الغبار، رشّ الرمل، آثار الكفرات، القفز والهبوط، الكاميرا، صوت المكينة والرمل)
  // منقولة من لعبة «تطعيس كساب» (3wasfnjd/Kassab، نسخة الويب) ومكيّفة لأرض «عالم القنص» وألوانها.
  const CAR = { grp: null, x: -6.5, z: 9.5, y: 0, h: -0.6, vx: 0, vz: 0, vy: 0, yaw: 0, air: false, airT: 0, slip: 0, spd: 0, vF: 0, vS: 0, sink: 0, soft: 0, softK: 0, wet: false, awd: false,
    pitch: 0, roll: 0, lean: 0, squat: 0, driving: false, view: 'chase', camYaw: 0, camPitch: 0.22, lookT: 0, eng: null, bumpT: 0, shake: 0, halfW: 0.82, halfL: 1.35,
    in: { steer: 0, gas: 0, brake: 0, hand: false }, cam: { yaw: 0, pos: new T.Vector3(), look: new T.Vector3(), init: false }, wheels: null, toldStuck: false };
  // مواضع الكفرات بالنسبة لمركز السيارة (يمين/قدّام)
  CAR.wheels = [[-0.8, 1.25, true], [0.8, 1.25, true], [-0.8, -1.2, false], [0.8, -1.2, false]].map(([x, z, f]) => ({ x, z, front: f, px: 0, pz: 0, has: false }));
  function carSetup() {
    if (has('lp_jeep')) {
      const b = build('lp_jeep', { seed: 4, color: 'white', dirt: 0.45, rack: true, spare: true, snorkel: true }, 'med');
      if (b) { CAR.grp = X.instance(b); CAR.grp.rotation.order = 'YXZ'; scene.add(CAR.grp); }
    }
    if (has('lp_pickup')) {
      const b = build('lp_pickup', { seed: 5, color: 'beige', dirt: 0.55, load: 'none' }, 'med');
      if (b) { const g2 = X.instance(b); const px = -13.5, pz = 2.5, ph = 0.55; g2.rotation.order = 'YXZ'; g2.position.set(px, WT.h(px, pz) - 0.02, pz); g2.rotation.y = ph; scene.add(g2);
        COLL.push({ x: px, z: pz, r: 1.6 }, { x: px + Math.sin(ph) * 1.6, z: pz + Math.cos(ph) * 1.6, r: 1.2 }, { x: px - Math.sin(ph) * 1.6, z: pz - Math.cos(ph) * 1.6, r: 1.2 }); }
    }
    CAR.y = WT.h(CAR.x, CAR.z); CAR.cam.yaw = CAR.h;
    if (CAR.grp) { carPose(0, true); makeMarker('car', CAR); }
    indexColl();
  }
  // وضعية السيارة على الأرض من أربع نقاط (مثل كساب)، مع ميلان الجسم من الحمل الجانبي والتسارع
  function carPose(dt, snap) {
    const fx = Math.sin(CAR.h), fz = Math.cos(CAR.h), rx = Math.cos(CAR.h), rz = -Math.sin(CAR.h), k = snap ? 1 : Math.min(1, 12 * dt);
    if (!CAR.air) {
      const hf = WT.h(CAR.x + fx * 1.4, CAR.z + fz * 1.4), hb = WT.h(CAR.x - fx * 1.4, CAR.z - fz * 1.4), hr = WT.h(CAR.x + rx * 0.82, CAR.z + rz * 0.82), hl = WT.h(CAR.x - rx * 0.82, CAR.z - rz * 0.82);
      const pitch = Math.atan2(hf - hb, 2.8), roll = Math.atan2(hr - hl, 1.64);
      CAR.pitch += (pitch - CAR.pitch) * k; CAR.roll += (roll - CAR.roll) * k;
    } else CAR.pitch += (-0.08 - CAR.pitch) * Math.min(1, 1.5 * dt);
    if (snap) { CAR.y = WT.h(CAR.x, CAR.z); }
    const lean = clamp(-(CAR.vS || 0) * 0.012 - CAR.yaw * (CAR.vF || 0) * 0.004, -0.09, 0.09), squat = (CAR.in.gas && !CAR.air ? -0.025 : 0) + (CAR.in.brake ? 0.035 : 0);
    CAR.lean += (lean - CAR.lean) * Math.min(1, 8 * (dt || 1)); CAR.squat += (squat - CAR.squat) * Math.min(1, 6 * (dt || 1));
    CAR.grp.position.set(CAR.x, CAR.y - CAR.sink * 0.32 - 0.02, CAR.z);
    CAR.grp.rotation.set(-CAR.pitch + CAR.squat, CAR.h, CAR.roll + CAR.lean);
  }
  function nearCar() { return CAR.grp && !CAR.driving && Math.hypot(P.x - CAR.x, P.z - CAR.z) < 4.6; }
  function enterCar() {
    if (!CAR.grp || CAR.driving) return;
    setScope(false); CAR.driving = true; CAR.view = CAR.view || 'chase'; CAR.camYaw = 0; CAR.cam.init = false; CAR.cam.yaw = CAR.h; P.crouch = false; $('bCrouch').classList.remove('on');
    fp.visible = false; document.body.classList.add('driving'); joyId = null; move.x = move.y = move.mag = 0; $('joy').style.display = 'none';
    for (const d of DOGS) { d.state = 'car'; d.prey = null; d.grp.visible = false; }
    engineStart(); resize(); CAR.hintWas = $('hint').innerHTML; $('hint').textContent = 'W بنزين · S فرامل ورجوع · A/D دركسون · مسافة هاند · X دبل · R عدّل السيارة · V الكاميرا · E انزل';
    toast(isTouch ? 'اسحب يسار الشاشة للدركسون، وبنزين وفرامل وهاند يمين' : 'W بنزين، S فرامل ورجوع، A/D دركسون، المسافة هاند، R تعديل', '', 3600);
  }
  function exitCar() {
    if (!CAR.driving) return;
    if (CAR.spd > 3 || CAR.air) { toast('وقّف السيارة أول'); return; }
    const s = Math.sin(CAR.h), c = Math.cos(CAR.h);
    let ex = CAR.x + c * 2.1, ez = CAR.z - s * 2.1; // باب السواق (يسار السيارة)
    if (WT.inWater(ex, ez) || carBlockedPoint(ex, ez)) { ex = CAR.x - c * 2.1; ez = CAR.z + s * 2.1; }
    CAR.driving = false; CAR.vx = CAR.vz = CAR.vy = CAR.yaw = 0; CAR.spd = CAR.vF = CAR.vS = 0; CAR.in.gas = CAR.in.brake = 0; CAR.in.hand = false; CAR.in.steer = 0;
    document.body.classList.remove('driving'); steerEnd();
    P.x = ex; P.z = ez; P.y = WT.h(ex, ez); P.yaw = CAR.h + PI; P.pitch = -0.05; fp.visible = true; setWeapon(P.weapon);
    DOGS.forEach((d, i) => { d.x = ex + s * (i ? 1.6 : -1.6) + c * 0.6; d.z = ez + c * (i ? 1.6 : -1.6) - s * 0.6; d.state = 'follow'; d.grp.visible = true; });
    engineStop(); resize(); if (CAR.hintWas) $('hint').innerHTML = CAR.hintWas;
  }
  function carBlockedPoint(x, z) { const gi = Math.floor(x / 20), gj = Math.floor(z / 20); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = collGrid[(gi + a) + ':' + (gj + b)]; if (L) for (const cc of L) if (Math.hypot(x - cc.x, z - cc.z) < cc.r + 0.4) return true; } return false; }
  // ↺ يعدّل السيارة (يقلبها على كفراتها) في مكانها، وإذا كانت عالقة بشي يرجعها للمخيم
  function resetCar() {
    if (!CAR.driving) return;
    CAR.vx = CAR.vz = CAR.vy = CAR.yaw = 0; CAR.air = false; CAR.sink = 0; CAR.pitch = CAR.roll = 0;
    if (carBlockedPoint(CAR.x, CAR.z) || WT.inWater(CAR.x, CAR.z)) { CAR.x = -6.5; CAR.z = 9.5; CAR.h = -0.6; toast('رجعت السيارة للمخيم'); }
    CAR.y = WT.h(CAR.x, CAR.z) + 0.6; CAR.air = true; CAR.airT = 0; CAR.cam.init = false;
  }
  // الصدمات: نقطتين على طول السيارة ضد عوائق دائرية، تدفع وترتد (مثل collideCar في كساب)
  function collideCar() {
    const fx = Math.sin(CAR.h), fz = Math.cos(CAR.h);
    for (const off of [1.45, -1.45]) {
      let cx = CAR.x + fx * off, cz = CAR.z + fz * off; const cr = 1.15, gi = Math.floor(cx / 20), gj = Math.floor(cz / 20);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = collGrid[(gi + a) + ':' + (gj + b)]; if (!L) continue;
        for (const c of L) { const dx = cx - c.x, dz = cz - c.z, d = Math.hypot(dx, dz), m = cr + c.r;
          if (d < m && d > 1e-4) { const nx = dx / d, nz = dz / d, pen = m - d; CAR.x += nx * pen; CAR.z += nz * pen; cx += nx * pen; cz += nz * pen;
            const vn = CAR.vx * nx + CAR.vz * nz; if (vn < 0) { CAR.vx -= 1.35 * vn * nx; CAR.vz -= 1.35 * vn * nz; CAR.vx *= 0.85; CAR.vz *= 0.85;
              if (-vn > 4) { dustPuff(cx - nx * cr, cz - nz * cr, 6, 2); if (CAR.bumpT <= 0) { beep('bump'); CAR.bumpT = 0.6; } CAR.shake = Math.min(1, CAR.shake + -vn * 0.05); } } } } }
    }
    const lim = 336; if (Math.abs(CAR.x) > lim) { CAR.vx *= -0.4; CAR.x = Math.sign(CAR.x) * lim; } if (Math.abs(CAR.z) > lim) { CAR.vz *= -0.4; CAR.z = Math.sign(CAR.z) * lim; }
  }
  // الرمل الناعم: وجوه الطعوس الحادة في النفود تغرّز السيارة إذا زحفت والكفرات تدور، و«الدبل» يطلّعها (softAt في كساب)
  function softAt(x, z) {
    const b = WT.biome(x, z); if (b !== 'nafud') return b === 'river' || b === 'water' ? 0 : b === 'jungle' ? 0.12 : 0;
    const sl = WT.slope(x, z); return Math.min(1, 0.35 + 0.65 * sm(0.15, 0.4, sl)) * (0.55 + 0.45 * RM.noise(x * 0.02 + 9, z * 0.02 - 4, 7));
  }
  const _n3 = new T.Vector3();
  function groundN(x, z) { const e = 1; return _n3.set(WT.h(x - e, z) - WT.h(x + e, z), 2 * e, WT.h(x, z - e) - WT.h(x, z + e)).normalize(); }
  function readCarInput() {
    const I = CAR.in;
    if (window.__carAuto) { Object.assign(I, window.__carAuto(NOW)); return; }
    let s = steerT.val; if (keys.ArrowLeft || keys.KeyA) s = -1; if (keys.ArrowRight || keys.KeyD) s = 1;
    I.steer += (s - I.steer) * 0.25;
    I.gas = (held.gas || keys.ArrowUp || keys.KeyW) ? 1 : 0;
    I.brake = (held.brake || keys.ArrowDown || keys.KeyS) ? 1 : 0;
    I.hand = held.hand || !!keys.Space;
  }
  function stepCar(dt) {
    const I = CAR.in, fx = Math.sin(CAR.h), fz = Math.cos(CAR.h), rx = Math.cos(CAR.h), rz = -Math.sin(CAR.h);
    let vF = CAR.vx * fx + CAR.vz * fz, vS = CAR.vx * rx + CAR.vz * rz, spin = 0;
    if (!CAR.air) {
      if (((CAR.softK = CAR.softK + 1) % 6) === 0) CAR.soft = CAR.wet ? 0 : softAt(CAR.x, CAR.z);
      const crawl = (I.gas || (I.brake && vF < 0.5)) && Math.abs(vF) < 7;
      if (CAR.soft > 0.25 && crawl) CAR.sink = Math.min(1, CAR.sink + dt * (CAR.awd ? 0.04 : 0.42) * CAR.soft);
      else if (Math.abs(vF) > 9 || CAR.soft < 0.15) CAR.sink = Math.max(0, CAR.sink - dt * 0.5);
      if (CAR.awd && (I.gas || I.brake)) CAR.sink = Math.max(0, CAR.sink - dt * 0.22);
      const bog = 1 - CAR.sink * (CAR.awd ? 0.35 : 0.97);
      if (!CAR.awd && CAR.sink > 0.8 && !CAR.toldStuck) { CAR.toldStuck = true; toast('غرّزت! شغّل الدبل 4×4', 'warn', 3000); } else if (CAR.sink < 0.2) CAR.toldStuck = false;
      if (I.gas) { const a = 15 * Math.max(0.15, 1 - vF / (CAR.awd ? 30 : 58)) * (CAR.awd ? 1.15 : 1) * bog; vF += a * dt; if (vF < 6) spin = 1 - vF / 6; }
      if (I.brake) { if (vF > 0.5) vF -= 22 * dt; else vF = Math.max(-11, vF - 7 * bog * dt); }
      vF -= vF * CAR.sink * 2.2 * dt;
      vF -= vF * 0.18 * dt + Math.sign(vF) * Math.min(Math.abs(vF), (I.gas ? 0.3 : 1.8) * dt);
      const grip = I.hand ? 1.1 : (Math.abs(vS) > 3.5 ? 2.6 : 5.5);
      vS *= Math.exp(-grip * dt);
      if (I.hand) vF -= Math.sign(vF) * Math.min(Math.abs(vF), 3.2 * dt);
      CAR.wet = WT.inWater(CAR.x, CAR.z); if (CAR.wet) { vF *= 1 - 1.2 * dt; vS *= 1 - 1.5 * dt; }
      CAR.vx = fx * vF + rx * vS; CAR.vz = fz * vF + rz * vS;
      const n = groundN(CAR.x, CAR.z); CAR.vx += n.x * 16 * dt; CAR.vz += n.z * 16 * dt; // الجاذبية على المنحدرات
      const sp = Math.abs(vF);
      let target = -I.steer * Math.min(1, sp / 5) * (2.1 - Math.min(1.1, sp * 0.03)) * Math.sign(vF || 1);
      if (I.hand) target *= 1.55;
      CAR.yaw += (target - CAR.yaw) * Math.min(1, 7 * dt);
    } else CAR.yaw *= Math.exp(-0.6 * dt);
    CAR.h += CAR.yaw * dt;
    CAR.x += CAR.vx * dt; CAR.z += CAR.vz * dt;
    collideCar();
    const gy = WT.h(CAR.x, CAR.z);
    // ثقيلة: جاذبية قوية بالهواء، والطعوس الحادة بس اللي تطيّرها، والمساعدات تمتص أغلب الدفعة
    if (CAR.air) { CAR.vy -= 27 * dt; CAR.y += CAR.vy * dt; CAR.airT += dt;
      if (CAR.y <= gy) { const hard = -CAR.vy; CAR.y = gy; CAR.air = false; CAR.vy = 0; if (hard > 4 || CAR.airT > 0.25) { dustPuff(CAR.x, CAR.z, Math.min(40, 10 + hard * 3), 2 + hard * 0.35); landThump(Math.min(1, 0.3 + hard * 0.05 + 0.4)); CAR.shake = Math.min(1, CAR.shake + 0.15 + hard * 0.04); } } }
    else { const pred = CAR.y + CAR.vy * dt - 16 * dt * dt;
      if (pred > gy + 0.22 && CAR.vy > 5.2) { CAR.air = true; CAR.airT = 0; CAR.vy *= 0.78; CAR.y = CAR.y + CAR.vy * dt; }
      else { const vy = (gy - CAR.y) / dt; CAR.vy += (clamp(vy, -30, 30) - CAR.vy) * 0.5; CAR.y = gy; } }
    CAR.slip = Math.abs(vS) + (I.hand ? Math.abs(vF) * 0.35 : 0) + spin * 6;
    CAR.spd = Math.hypot(CAR.vx, CAR.vz); CAR.vF = vF; CAR.vS = vS;
  }
  function updateCar(dt) {
    readCarInput();
    CAR.bumpT -= dt;
    // خطوات فرعية حتى تبقى الفيزياء ثابتة مع إطارات بطيئة
    const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n; for (let i = 0; i < n; i++) stepCar(h);
    carPose(dt);
    X.roll(CAR.grp, CAR.vF * dt); X.steer(CAR.grp, -CAR.in.steer * 0.5 * 180 / PI);
    carEffects(dt);
    P.x = CAR.x; P.z = CAR.z; P.y = WT.h(CAR.x, CAR.z); P.moving = CAR.spd > 0.5; P.running = false;
    P.noise = 1.8 + Math.min(CAR.spd, 30) / 22 * 2.6 + (CAR.slip > 4 ? 0.6 : 0); // صوت المكينة والتطعيس يكشفك من بعيد
    P.stam = Math.min(1, P.stam + dt / 6);
    engineUpdate(dt);
    $('spd').textContent = ar(CAR.spd * 3.6);
    carCamera(dt);
  }
  // الكاميرا: عالية ومائلة وتلحق اتجاه السير بكسل (كاميرا كساب)، تبعد مع السرعة وتهتز مع الصدمات؛ أو كاميرا الكبوت
  function carCamera(dt) {
    const fovT = innerHeight > innerWidth ? 60 : 44;
    CAR.lookT -= dt; if (CAR.lookT <= 0) { CAR.camYaw *= Math.max(0, 1 - dt * 1.5); CAR.camPitch += (0.22 - CAR.camPitch) * Math.min(1, dt); }
    CAR.shake = Math.max(0, CAR.shake - dt * 1.8);
    if (CAR.view === 'driver') {
      if (Math.abs(camera.fov - BASE_FOV) > 0.05) { camera.fov = BASE_FOV; camera.updateProjectionMatrix(); }
      const v3 = new T.Vector3(0, 1.78, 1.7); CAR.grp.localToWorld(v3); camera.position.copy(v3);
      camera.rotation.set(CAR.pitch + CAR.camPitch - 0.22 - 0.03, CAR.h + PI + CAR.camYaw, 0);
    } else {
      const fv = fovT; if (Math.abs(camera.fov - fv) > 0.05) { camera.fov += (fv - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix(); }
      const C = CAR.cam, sp = CAR.spd;
      if (sp > 4) { const vyaw = Math.atan2(CAR.vx, CAR.vz); C.yaw += wrapA(vyaw - C.yaw) * Math.min(1, 0.9 * dt); }
      const portrait = innerHeight > innerWidth, yaw = C.yaw + CAR.camYaw;
      const dist = ((portrait ? 29 : 26.5) + sp * 0.15) * 0.87 * (0.75 + CAR.camPitch * 1.1), hgt = ((portrait ? 26 : 20.5) + sp * 0.12) * 0.87 * (0.55 + CAR.camPitch * 2); // كاميرا كساب، أقرب بنسبة طول الجيب لوانيت كساب
      const tx = CAR.x - Math.sin(yaw) * dist, tz = CAR.z - Math.cos(yaw) * dist, ty = Math.max(CAR.y, WT.h(tx, tz)) + hgt;
      const lx = CAR.x + Math.sin(yaw) * 4, lz = CAR.z + Math.cos(yaw) * 4;
      if (!C.init) { C.pos.set(tx, ty, tz); C.look.set(lx, CAR.y, lz); C.init = true; }
      C.pos.lerp(_cv.set(tx, ty, tz), Math.min(1, 2.4 * dt)); C.look.lerp(_cv.set(lx, CAR.y, lz), Math.min(1, 5 * dt));
      camera.position.copy(C.pos); camera.up.set(0, 1, 0); camera.lookAt(C.look);
      if (CAR.shake > 0.01) { const s = CAR.shake * CAR.shake * 0.5; camera.position.x += (Math.random() - 0.5) * s; camera.position.y += (Math.random() - 0.5) * s; camera.rotation.z += (Math.random() - 0.5) * s * 0.04; }
    }
  }
  const _cv = new T.Vector3();
  function setCarView(v) { CAR.view = v || (CAR.view === 'chase' ? 'driver' : 'chase'); CAR.camYaw = 0; CAR.cam.init = false; camera.rotation.order = 'YXZ'; }

  // ---------- غبار السيارة ورشّ الرمل وآثار الكفرات (من كساب) ----------
  // الغبار: نقاط كبيرة ناعمة مضاءة من الشمس، لونها من لون الأرض تحت الكفر، وتتلاشى بالضباب
  const DUST_N = Q === 'low' ? 520 : Q === 'med' ? 850 : 1100, DUST_K = Q === 'low' ? 0.6 : 1;
  const dPos = new Float32Array(DUST_N * 3), dSize = new Float32Array(DUST_N), dAlpha = new Float32Array(DUST_N), dSeed = new Float32Array(DUST_N), dCol = new Float32Array(DUST_N * 3);
  const dVel = new Float32Array(DUST_N * 3), dLife = new Float32Array(DUST_N), dMax = new Float32Array(DUST_N), dS0 = new Float32Array(DUST_N), dS1 = new Float32Array(DUST_N), dA = new Float32Array(DUST_N);
  for (let i = 0; i < DUST_N; i++) { dSeed[i] = Math.random(); dPos[i * 3 + 1] = -999; }
  const dGeo = new T.BufferGeometry();
  dGeo.setAttribute('position', new T.BufferAttribute(dPos, 3).setUsage(T.DynamicDrawUsage));
  dGeo.setAttribute('aSize', new T.BufferAttribute(dSize, 1).setUsage(T.DynamicDrawUsage));
  dGeo.setAttribute('aAlpha', new T.BufferAttribute(dAlpha, 1).setUsage(T.DynamicDrawUsage));
  dGeo.setAttribute('aSeed', new T.BufferAttribute(dSeed, 1));
  dGeo.setAttribute('aCol', new T.BufferAttribute(dCol, 3).setUsage(T.DynamicDrawUsage));
  const dustU = { uScale: { value: 600 }, uMaxPx: { value: 400 }, uSun: { value: new T.Vector3() }, uFog: { value: new T.Vector3() }, uFogNear: { value: 55 }, uFogFar: { value: FOG_FAR }, uCar: { value: new T.Vector3() }, uAspect: { value: 1 } };
  const dMat = new T.ShaderMaterial({ uniforms: dustU, transparent: true, depthWrite: false,
    vertexShader: `attribute float aSize;attribute float aAlpha;attribute float aSeed;attribute vec3 aCol;uniform float uScale,uMaxPx,uFogNear,uFogFar,uAspect;uniform vec3 uCar;
      varying float vA;varying float vSeed;varying float vFog;varying vec3 vCol;
      void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(aSize*uScale/-mv.z,0.0,uMaxPx);vA=aAlpha;vCol=aCol;
        vec2 nd=gl_Position.xy/gl_Position.w-uCar.xy;nd.x*=uAspect;
        if(-mv.z<uCar.z+1.5)vA*=mix(0.06,1.0,smoothstep(0.05,0.3,length(nd)));vSeed=aSeed;vFog=smoothstep(uFogNear,uFogFar,-mv.z);
        if(aAlpha<=0.001)gl_Position=vec4(2.0,2.0,2.0,1.0);}`,
    fragmentShader: `uniform vec3 uSun,uFog;varying float vA;varying float vSeed;varying float vFog;varying vec3 vCol;
      void main(){vec2 p=gl_PointCoord*2.0-1.0;p.y=-p.y;float r2=dot(p,p);if(r2>1.0)discard;
        vec3 n=normalize(vec3(p,sqrt(1.0-r2)));float l=clamp(dot(n,uSun)*0.6+0.5,0.0,1.0);
        float b=0.7+0.3*sin(p.x*4.0+vSeed*40.0)*sin(p.y*3.3-vSeed*23.0)+0.15*sin(p.x*9.0-vSeed*17.0);
        float a=smoothstep(1.0,0.25,r2)*vA*b;
        vec3 c=mix(vCol*vec3(0.80,0.74,0.70),min(vec3(1.0),vCol*1.12+0.04),l);c=mix(c,uFog,vFog*0.8);
        gl_FragColor=vec4(c,a);}` });
  const dust = new T.Points(dGeo, dMat); dust.frustumCulled = false; dust.renderOrder = 5; scene.add(dust);
  { const fc = scene.fog.color; dustU.uFog.value.set(fc.r, fc.g, fc.b); } // الألوان هنا بقيم sRGB (بدون tone mapping)
  let dHead = 0;
  const _gc = [0.84, 0.68, 0.5];
  function groundCol(x, z) { const c = WT.paintAt(x, z); _gc[0] = c[0] / 255; _gc[1] = c[1] / 255; _gc[2] = c[2] / 255; return _gc; }
  function emitDust(x, y, z, vx, vy, vz, s0, s1, life, a, col) {
    const i = dHead; dHead = (dHead + 1) % DUST_N;
    dPos[i * 3] = x; dPos[i * 3 + 1] = y; dPos[i * 3 + 2] = z; dVel[i * 3] = vx; dVel[i * 3 + 1] = vy; dVel[i * 3 + 2] = vz;
    dLife[i] = 0; dMax[i] = life; dS0[i] = s0; dS1[i] = s1; dA[i] = a;
    const c = col || _gc; dCol[i * 3] = Math.min(1, c[0] * 1.06 + 0.03); dCol[i * 3 + 1] = Math.min(1, c[1] * 1.06 + 0.03); dCol[i * 3 + 2] = Math.min(1, c[2] * 1.06 + 0.03);
  }
  // رشّ الرمل: حبيبات صغيرة تطير وتطيح بالجاذبية (وماء بالنهر وموارد الماء)
  const SP_N = Q === 'low' ? 260 : 500;
  const sPos = new Float32Array(SP_N * 3), sVel = new Float32Array(SP_N * 3), sLife = new Float32Array(SP_N), sSize = new Float32Array(SP_N);
  for (let i = 0; i < SP_N; i++) { sPos[i * 3 + 1] = -999; sLife[i] = -1; }
  const sGeo = new T.BufferGeometry(); sGeo.setAttribute('position', new T.BufferAttribute(sPos, 3).setUsage(T.DynamicDrawUsage));
  sGeo.setAttribute('aSize', new T.BufferAttribute(sSize, 1).setUsage(T.DynamicDrawUsage));
  const sMat = new T.ShaderMaterial({ uniforms: { uScale: dustU.uScale, uCol: { value: new T.Vector3(0.72, 0.56, 0.4) } }, transparent: true, depthWrite: false,
    vertexShader: `attribute float aSize;uniform float uScale;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aSize*uScale/-mv.z,0.0,24.0);}`,
    fragmentShader: `uniform vec3 uCol;void main(){vec2 p=gl_PointCoord*2.0-1.0;float r=dot(p,p);if(r>1.0)discard;gl_FragColor=vec4(uCol,0.85*(1.0-r));}` });
  const spray = new T.Points(sGeo, sMat); spray.frustumCulled = false; spray.renderOrder = 4; scene.add(spray);
  let sHead = 0;
  function emitSpray(x, y, z, vx, vy, vz) { const i = sHead; sHead = (sHead + 1) % SP_N; sPos[i * 3] = x; sPos[i * 3 + 1] = y; sPos[i * 3 + 2] = z; sVel[i * 3] = vx; sVel[i * 3 + 1] = vy; sVel[i * 3 + 2] = vz; sLife[i] = 0; sSize[i] = 0.12 + Math.random() * 0.22; }
  function dustPuff(x, z, count, power) { const y = WT.h(x, z), c = groundCol(x, z).slice(), k = dustAmt(x, z); if (k <= 0.05) return; count = Math.round(count * DUST_K * Math.max(0.3, k));
    for (let i = 0; i < count; i++) { const a = Math.random() * 6.28, r = Math.random() * power;
      emitDust(x + Math.cos(a) * r * 0.4, y + 0.3, z + Math.sin(a) * r * 0.4, Math.cos(a) * r, 0.6 + Math.random() * 1.2, Math.sin(a) * r, 1.2, 4 + power * 1.4, 1.6 + Math.random() * 1.6, 0.42 * Math.min(1, k + 0.2), c); } }
  // كم يطلع غبار من الأرض: الرمل والحصى كثير، العشب والأدغال قليل، الماء ما فيه
  function dustAmt(x, z) { const b = WT.biome(x, z); return b === 'nafud' ? 1 : b === 'steppe' || b === 'plain' || b === 'wadi' ? 0.85 : b === 'jebel' ? 0.55 : b === 'meadow' ? 0.18 : b === 'jungle' ? 0.12 : 0; }
  // آثار الكفرات: شرائط على الأرض بلون أغمق من لونها، تبقى وتبهت مع الوقت (حلقة دوّارة)
  const SKID_N = Q === 'low' ? 900 : Q === 'med' ? 1500 : 2200, skPos = new Float32Array(SKID_N * 12), skCol = new Float32Array(SKID_N * 16), skBorn = new Float32Array(SKID_N), skA = new Float32Array(SKID_N);
  let skI = 0, skDirty = false, skFadeT = 0;
  const skGeo = new T.BufferGeometry(); skGeo.setAttribute('position', new T.BufferAttribute(skPos, 3).setUsage(T.DynamicDrawUsage)); skGeo.setAttribute('color', new T.BufferAttribute(skCol, 4).setUsage(T.DynamicDrawUsage));
  { const id = new Uint32Array(SKID_N * 6); for (let i = 0; i < SKID_N; i++) { const a = i * 4; id.set([a, a + 2, a + 1, a + 1, a + 2, a + 3], i * 6); } skGeo.setIndex(new T.BufferAttribute(id, 1)); }
  for (let i = 0; i < SKID_N * 4; i++) skPos[i * 3 + 1] = -999;
  const skMesh = new T.Mesh(skGeo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  skMesh.frustumCulled = false; skMesh.renderOrder = 2; scene.add(skMesh);
  function addSkid(x0, z0, x1, z1, w, a, dark) {
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz) || 1, nx = -dz / L * w / 2, nz = dx / L * w / 2, o = skI * 12, c = skI * 16;
    const y0 = WT.h(x0, z0) + 0.05, y1 = WT.h(x1, z1) + 0.05; skPos.set([x0 - nx, y0, z0 - nz, x0 + nx, y0, z0 + nz, x1 - nx, y1, z1 - nz, x1 + nx, y1, z1 + nz], o);
    const g = groundCol((x0 + x1) / 2, (z0 + z1) / 2), r = g[0] * dark, gg = g[1] * dark, b = g[2] * dark;
    for (let k = 0; k < 4; k++) skCol.set([r, gg, b, a], c + k * 4);
    skBorn[skI] = NOW; skA[skI] = a; skI = (skI + 1) % SKID_N; skDirty = true;
  }
  function fadeSkids(dt) { // الآثار تبهت على مدى ~٩٠ ثانية
    skFadeT -= dt; if (skFadeT > 0) { if (skDirty) { skGeo.attributes.position.needsUpdate = true; skGeo.attributes.color.needsUpdate = true; skDirty = false; } return; }
    skFadeT = 0.5;
    for (let i = 0; i < SKID_N; i++) { if (skA[i] <= 0) continue; const age = NOW - skBorn[i], a = skA[i] * Math.max(0, 1 - age / 90); const c = i * 16; skCol[c + 3] = skCol[c + 7] = skCol[c + 11] = skCol[c + 15] = a; if (a <= 0) skA[i] = 0; }
    skGeo.attributes.position.needsUpdate = true; skGeo.attributes.color.needsUpdate = true; skDirty = false;
  }
  // تأثيرات السيارة لكل كفر (carEffects في كساب): آثار، غبار من الكفرات الخلفية، رشّ عند الانزلاق والتغريز، وماء بالنهر
  function carEffects(dt) {
    const sp = CAR.spd, slip = CAR.slip, I = CAR.in;
    const fx = Math.sin(CAR.h), fz = Math.cos(CAR.h), rx = Math.cos(CAR.h), rz = -Math.sin(CAR.h);
    if (CAR.wet && sp > 2) { sMat.uniforms.uCol.value.set(0.82, 0.88, 0.88); const wy = WT.h(CAR.x, CAR.z) + 0.6;
      for (let k = 0; k < Math.min(6, sp * 0.4); k++) { const a = Math.random() * 6.283; emitSpray(CAR.x + Math.cos(a) * 1.4, wy, CAR.z + Math.sin(a) * 2, Math.cos(a) * 3 + CAR.vx * 0.3, 2 + Math.random() * 4, Math.sin(a) * 3 + CAR.vz * 0.3); } }
    else { const g = groundCol(CAR.x, CAR.z); sMat.uniforms.uCol.value.set(g[0] * 0.86, g[1] * 0.84, g[2] * 0.82); }
    CAR.wheels.forEach(w => {
      const x = CAR.x + rx * w.x + fx * w.z, z = CAR.z + rz * w.x + fz * w.z, wetW = WT.inWater(x, z);
      if (!CAR.air && w.has) { const d = Math.hypot(x - w.px, z - w.pz);
        if (d > 0.25) { if (!wetW && d < 4) { addSkid(w.px, w.pz, x, z, 0.32, Math.min(0.62, 0.3 + Math.min(0.24, slip * 0.025) + CAR.sink * 0.18), 0.8);
            if (!w.front && slip > 4) addSkid(w.px, w.pz, x, z, 1.4, Math.min(0.2, slip * 0.014), 0.88); }
          w.px = x; w.pz = z; } }
      else { w.px = x; w.pz = z; w.has = true; }
      if (CAR.air) w.has = false;
      if (!CAR.air && !w.front && !CAR.wet && !wetW) {
        const amt = dustAmt(x, z); if (amt <= 0.05) return;
        const y = WT.h(x, z), col = groundCol(x, z).slice(), inten = Math.min(1.6, slip * 0.11 + sp * 0.02) * amt;
        let n = inten * 2.8 * (dt * 60) * DUST_K; while (n > 0) { if (Math.random() < n) {
            const back = -0.22, side = (Math.random() - 0.5) * 2.5;
            emitDust(x + (Math.random() - 0.5) * 0.6, y + 0.25, z + (Math.random() - 0.5) * 0.6,
              CAR.vx * back + rx * CAR.vS * -0.08 + (Math.random() - 0.5) * side, 1.6 + Math.random() * 2.4, CAR.vz * back + rz * CAR.vS * -0.08 + (Math.random() - 0.5) * side,
              1.0 + Math.random() * 0.9, 4.0 + Math.random() * 3.5 * inten, 1.8 + Math.random() * 2.4, 0.30 + 0.22 * Math.min(1, inten), col); } n -= 1; }
        if (CAR.sink > 0.3 && I.gas) { for (let k = 0; k < 4; k++) if (Math.random() < 0.8) emitSpray(x, y + 0.15, z, -fx * (4 + Math.random() * 5) + (Math.random() - 0.5) * 2, 2.5 + Math.random() * 3.5, -fz * (4 + Math.random() * 5) + (Math.random() - 0.5) * 2); }
        if (slip > 3.5) { const m = Math.min(4, slip * 0.25) * amt; for (let k = 0; k < m; k++) { if (Math.random() < 0.6)
          emitSpray(x, y + 0.2, z, -CAR.vx * 0.2 + rx * Math.sign(CAR.vS) * -(2 + Math.random() * 4) + (Math.random() - 0.5) * 3, 2 + Math.random() * 4, -CAR.vz * 0.2 + rz * Math.sign(CAR.vS) * -(2 + Math.random() * 4) + (Math.random() - 0.5) * 3); } }
      }
    });
  }
  // تحريك الجزيئات كل إطار (stepParticles في كساب) + بهتان الآثار
  let partIdle = 0;
  function stepParticles(dt) {
    fadeSkids(dt);
    if (!CAR.driving) { partIdle += dt; if (partIdle > 8) return; } else partIdle = 0; // بعد ما تنزل من السيارة بثواني ما يحتاج تحديث
    const wind = 0.9;
    for (let i = 0; i < DUST_N; i++) { if (dMax[i] <= 0) { dAlpha[i] = 0; continue; }
      dLife[i] += dt; const t = dLife[i] / dMax[i]; if (t >= 1) { dMax[i] = 0; dAlpha[i] = 0; continue; }
      const dr = Math.exp(-1.6 * dt); dVel[i * 3] = dVel[i * 3] * dr + wind * dt * 0.6; dVel[i * 3 + 1] = dVel[i * 3 + 1] * Math.exp(-0.9 * dt) + 0.35 * dt; dVel[i * 3 + 2] = dVel[i * 3 + 2] * dr + wind * dt * 0.4;
      dPos[i * 3] += dVel[i * 3] * dt; dPos[i * 3 + 1] += dVel[i * 3 + 1] * dt; dPos[i * 3 + 2] += dVel[i * 3 + 2] * dt;
      const e = 1 - Math.pow(1 - t, 2.2); dSize[i] = dS0[i] + (dS1[i] - dS0[i]) * e;
      dAlpha[i] = dA[i] * sm(0, 0.22, t) * Math.pow(1 - t, 1.3); }
    dGeo.attributes.position.needsUpdate = true; dGeo.attributes.aSize.needsUpdate = true; dGeo.attributes.aAlpha.needsUpdate = true; dGeo.attributes.aCol.needsUpdate = true;
    for (let i = 0; i < SP_N; i++) { if (sLife[i] < 0) continue; sLife[i] += dt; sVel[i * 3 + 1] -= 20 * dt;
      sPos[i * 3] += sVel[i * 3] * dt; sPos[i * 3 + 1] += sVel[i * 3 + 1] * dt; sPos[i * 3 + 2] += sVel[i * 3 + 2] * dt;
      if (sPos[i * 3 + 1] < WT.h(sPos[i * 3], sPos[i * 3 + 2]) || sLife[i] > 2.5) { sLife[i] = -1; sPos[i * 3 + 1] = -999; } }
    sGeo.attributes.position.needsUpdate = true; sGeo.attributes.aSize.needsUpdate = true;
    // اتجاه ضوء الغبار ومكان السيارة على الشاشة (حتى ما يغطي الغبار السيارة نفسها)
    dustU.uSun.value.copy(SUN_DIR).transformDirection(camera.matrixWorldInverse);
    dustU.uScale.value = renderer.domElement.height * 0.75 / Math.tan(camera.fov * PI / 360) * 0.5;
    camera.updateMatrixWorld(); _cv.set(CAR.x, CAR.y + 1, CAR.z); const cz = _cv.clone().applyMatrix4(camera.matrixWorldInverse).z; _cv.project(camera);
    dustU.uCar.value.set(_cv.x, _cv.y, CAR.driving ? -cz : -1e5); dustU.uAspect.value = camera.aspect;
  }

  // ---------- صوت السيارة (initSound / soundTick من كساب) ----------
  // المكينة: نبضات V8 مسجّلة بالكود على ١٠٠٠ دورة، طبقتها تتبع الدورات وقير أوتوماتيك، ومرشح ينفتح مع البنزين؛ وصوت الرمل والهسهسة
  let engBuf = null, sandBuf = null;
  function engineBuffers() {
    if (engBuf) return; const SR = AC.sampleRate, CYC = 0.12, NC = 10; engBuf = AC.createBuffer(1, Math.round(SR * CYC * NC), SR); const ed = engBuf.getChannelData(0);
    const fire = [0, 0.115, 0.25, 0.365, 0.5, 0.625, 0.75, 0.87];
    for (let k = 0; k < NC; k++) fire.forEach((ph, j) => {
      const t0 = Math.round(SR * CYC * (k + ph + (Math.random() - 0.5) * 0.012)), amp = 0.75 + Math.random() * 0.35 + (j % 2 ? 0 : 0.12), f = 58 + Math.random() * 10; let nlp = 0;
      for (let i = 0; i < SR * 0.05; i++) { const t = i / SR, idx = t0 + i; if (idx >= ed.length) break;
        const env = Math.exp(-t * 55) * (1 - Math.exp(-t * 900)); nlp = nlp * 0.82 + (Math.random() * 2 - 1) * 0.18;
        ed[idx] += amp * env * (Math.sin(2 * PI * f * t) * 0.85 + Math.sin(2 * PI * f * 2.02 * t) * 0.25 + nlp * 0.9); } });
    let pk = 0; for (let i = 0; i < ed.length; i++) pk = Math.max(pk, Math.abs(ed[i])); for (let i = 0; i < ed.length; i++) ed[i] /= pk;
    sandBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const nd = sandBuf.getChannelData(0); let last = 0;
    for (let i = 0; i < nd.length; i++) { const w = Math.random() * 2 - 1; last = last * 0.6 + w * 0.4; nd[i] = last; }
  }
  function engineStart() {
    audioInit(); if (!AC || CAR.eng) return; engineBuffers();
    const out = AC.createGain(); out.gain.value = 0.0001; out.connect(master); out.gain.setTargetAtTime(0.9, AC.currentTime, 0.25);
    const es = AC.createBufferSource(); es.buffer = engBuf; es.loop = true; es.playbackRate.value = 0.9; es.start();
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 0.7;
    const lp2 = AC.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = 1800; lp2.Q.value = 0.5;
    const shp = AC.createWaveShaper(); const cv = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; cv[i] = Math.tanh(x * 1.4) / Math.tanh(1.4); } shp.curve = cv;
    const body = AC.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 110; body.gain.value = 5; body.Q.value = 0.9;
    const eng = AC.createGain(); eng.gain.value = 0.2;
    es.connect(lp); lp.connect(shp); shp.connect(body); body.connect(lp2); lp2.connect(eng); eng.connect(out);
    const ns = AC.createBufferSource(); ns.buffer = sandBuf; ns.loop = true; ns.start();
    const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 0.8; const sand = AC.createGain(); sand.gain.value = 0;
    const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800; const hiss = AC.createGain(); hiss.gain.value = 0;
    ns.connect(bp); bp.connect(sand); sand.connect(out); ns.connect(hp); hp.connect(hiss); hiss.connect(out);
    CAR.eng = { out, es, ns, eng, lp, sand, bp, hiss, rpm: 900, gear: 1, shift: 0 };
  }
  const GEARS = [0, 9, 17, 25, 33, 99];
  function engineUpdate(dt) {
    const e = CAR.eng; if (!e || !AC || AC.state !== 'running') return;
    const t = AC.currentTime, sp = Math.abs(CAR.vF || 0), thr = CAR.in.gas ? 1 : 0;
    let g = 1; while (g < GEARS.length - 2 && sp > GEARS[g]) g++;
    if (g !== e.gear) { e.gear = g; e.shift = 0.12; }
    const lo = GEARS[g - 1], hi = GEARS[g], within = Math.min(1, Math.max(0, (sp - lo) / (hi - lo)));
    let target = 900 + within * 4200 * (g === 1 ? 1 : 0.85) + (g > 1 ? 900 : 0);
    const spin = (CAR.air ? 1 : 0) + (CAR.in.hand && thr ? 1 : 0) + Math.min(1, CAR.slip * 0.06) * thr;
    target += spin * 1800 * thr; if (!thr) target = Math.max(900, target * 0.75);
    if (e.shift > 0) { e.shift -= dt; target *= 0.8; }
    e.rpm += (target - e.rpm) * Math.min(1, dt * (thr ? 6 : 3));
    e.es.playbackRate.setTargetAtTime(e.rpm / 1000, t, 0.04);
    e.lp.frequency.setTargetAtTime(300 + thr * 700 + e.rpm * 0.09, t, 0.06);
    e.eng.gain.setTargetAtTime(0.2 + thr * 0.16 + Math.min(0.06, sp * 0.002), t, 0.08);
    const onSand = !CAR.air && !CAR.wet, slipK = Math.min(1, CAR.slip * 0.07), amt = onSand ? Math.max(0.25, dustAmt(CAR.x, CAR.z)) : 0;
    const grit = onSand ? Math.min(0.32, slipK * 0.3 + sp * 0.0025) * (0.85 + 0.3 * Math.random()) * amt : 0;
    e.sand.gain.setTargetAtTime(grit, t, 0.04); e.bp.frequency.setTargetAtTime(380 + slipK * 500, t, 0.08);
    e.hiss.gain.setTargetAtTime(onSand ? slipK * 0.05 * amt : (CAR.wet && sp > 2 ? Math.min(0.25, sp * 0.015) : 0), t, 0.05);
  }
  function landThump(k) { if (!AC || !SET.sound) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(35, t + 0.25);
    g.gain.setValueAtTime(0.5 * k, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.4); }
  function engineStop() { const e = CAR.eng; if (!e) return; CAR.eng = null; const t = AC.currentTime; e.out.gain.setTargetAtTime(0.0001, t, 0.15); e.es.stop(t + 0.8); e.ns.stop(t + 0.8); }

  // ---------- أزرار السواقة باللمس (نفس ترتيب كساب): اسحب يسار الشاشة للدركسون، وبنزين / فرامل / هاند / دبل يمين ----------
  const steerT = { id: null, x0: 0, val: 0 }, held = { gas: false, brake: false, hand: false };
  function steerStart(e) { steerT.id = e.pointerId; steerT.x0 = e.clientX; }
  function steerMove(e) { if (e.pointerId !== steerT.id) return false; steerT.val = clamp((e.clientX - steerT.x0) / 55, -1, 1); $('sKnob').style.transform = `translateX(${steerT.val * 46}px)`; return true; }
  function steerEnd(e) { if (e && e.pointerId !== steerT.id) return false; steerT.id = null; steerT.val = 0; $('sKnob').style.transform = ''; return true; }
  ['gas', 'brake', 'hand'].forEach(k => { const el = $('p' + k[0].toUpperCase() + k.slice(1));
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); audioInit(); held[k] = true; el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch (er) { /* */ } });
    const up = () => { held[k] = false; el.classList.remove('on'); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up); });
  $('pAwd').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); CAR.awd = !CAR.awd; $('pAwd').classList.toggle('on', CAR.awd); $('pAwd').setAttribute('aria-pressed', String(CAR.awd)); toast(CAR.awd ? 'الدبل شغّال 4×4' : 'الدبل طافي'); });
  $('pReset').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); resetCar(); });

  // ---------- أهل المخيم: الشايب والولد جالسين عند النار (من حزمة اللو-بولي) ----------
  const PEOPLE = [];
  function campPeople() {
    const add = (id, over, x, z, clip) => {
      if (!has(id)) return; const b = build(id, over, 'low'); if (!b) return;
      const g2 = X.instance(b); X.release(g2); g2.rotation.order = 'YXZ'; g2.position.set(x, WT.h(x, z) + 0.02, z); g2.rotation.y = Math.atan2(-x, -z); scene.add(g2);
      if (b.clipNames.includes(clip)) X.play(g2, clip, 0); PEOPLE.push({ grp: g2, x, z });
    };
    add('lp_shaib', { seed: 3, bisht: 'brown', grey: 0.6 }, -2.1, 1.3, 'sit_floor');
    add('lp_boy', { seed: 4, headwear: 'shemagh', agal: true }, 2.0, 1.9, 'sit_floor');
  }

  // ---------- بناء العالم ----------
  async function buildWorld() {
    const N = Q === 'low' ? 200 : Q === 'med' ? 256 : 320, RES = Q === 'low' ? 1024 : Q === 'med' ? 1536 : 2048;
    setLoad(0.03, 'نرسم التضاريس…'); await frame();
    WT.build(N); setLoad(0.12, 'نلوّن الرمل والمرج…'); await frame();
    await WT.paint(RES, k => setLoad(0.12 + k * 0.3));
    const tex = new T.CanvasTexture(WT.canvas); tex.encoding = T.sRGBEncoding; tex.anisotropy = X.anisotropy;
    const ground = WT.mesh(T, tex); scene.add(ground);
    // الماء: المورد والنهر
    const wmat = new T.MeshStandardMaterial({ color: new T.Color(RM.PAL.water), roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.86 });
    const hole = new T.Mesh(new T.CircleGeometry(WT.WATERHOLE.r * 1.5, 40), wmat); hole.rotation.x = -PI / 2; hole.position.set(WT.WATERHOLE.x, WT.WATER_HOLE_Y, WT.WATERHOLE.z); scene.add(hole);
    const riv = new T.Mesh(new T.PlaneGeometry(280, 280), wmat); riv.rotation.x = -PI / 2; riv.position.set(WT.JUNGLE.x + 10, WT.RIVER_Y, WT.JUNGLE.z + 20); scene.add(riv);
    setLoad(0.45, 'نزرع الشجر والعشب…'); await frame();

    const B = WT.biome, sc = WT.scatter, fld = WT.f;
    const notCamp = (x, z, r) => Math.hypot(x, z) > (r || 16);
    const vg = (id, vars, pts, o) => place(id, vars, pts, o);
    const alt = (a, b) => has(a) ? a : b;
    // المخيم
    if (has('rm_tent')) vg('rm_tent', [{ seed: 1 }], [[-8, -7, 0.5, 0]], { shadow: true, collide: 2.2 });
    vg('rm_campfire', [{ seed: 2 }], [[0, 0, 0, 0]], { shadow: true, collide: 0.9, q: 'med' });
    vg('rm_crate', [{ seed: 3, kind: 'stack' }, { seed: 4 }], [[5.5, -4.5, 0.3, 0.1], [6.4, -3.2, -0.2, 0.7]], { shadow: true, collide: 0.6, q: 'med' });
    vg('rm_tripod', [{ seed: 5 }], [[2.6, 1.4, 0, 0]], { shadow: true, q: 'med' });
    vg('rm_dallah', [{ seed: 6 }, { seed: 7, metal: 'copper' }], [[1.8, -1.6, 0.6, 0.1], [2.2, -1.9, 2.4, 0.8]], { q: 'med' });
    vg('rm_tent_pole', [{ seed: 8 }], [[-4.5, 4, 0, 0]], { shadow: true, q: 'med' });
    if (has('rm_rug')) vg('rm_rug', [{ seed: 9 }], [[-2.5, -3, 0.4, 0]], {});
    // من حزمة اللو-بولي (نفس الأسلوب المسطّح): زوالي حول النار، طقم قهوة، حطب، وجلسة أرضية قدّام بيت الشعر
    if (has('lp_carpet')) vg('lp_carpet', [{ seed: 1, length: 2.4, width: 1.5 }], [[-2.3, 1.5, 0.95, 0], [2.2, 2.1, -0.75, 0]], { q: 'low' });
    if (has('lp_coffee_set')) vg('lp_coffee_set', [{ seed: 2, dallahs: 2, cups: 5 }], [[-1.2, 1.9, 0.4, 0]], { q: 'low' });
    if (has('lp_firewood')) vg('lp_firewood', [{ seed: 3, rows: 3 }], [[3.4, -1.8, 0.9, 0]], { shadow: true, collide: 0.6, q: 'low' });
    if (has('lp_majlis_seat')) vg('lp_majlis_seat', [{ seed: 4, layout: 'u', length: 4, depth: 3, rug: true }], [[-8, -2.4, 0.5 + PI, 0]], { q: 'low' });
    // المرج
    const meadow = (x, z) => B(x, z) === 'meadow';
    vg('rm_tree', [{ seed: 1, height: 8 }, { seed: 2, height: 6, foliage: 'olive' }, { seed: 3, height: 7 }], sc(11, 22, (x, z) => fld('md', x, z) < -8 && notCamp(x, z, 22), [-110, -110, 110, 110], 9), { shadow: true, collide: 0.5, maxDist: 280, perch: 0.75 });
    vg('rm_grass', [{ seed: 1, kind: 'green' }, { seed: 2, kind: 'green', height: 0.8 }], sc(12, Q === 'low' ? 900 : 1600, (x, z) => meadow(x, z) && notCamp(x, z, 7), [-120, -120, 120, 120]), { maxDist: 120 });
    vg('rm_grass', [{ seed: 3, kind: 'dry' }], sc(13, Q === 'low' ? 350 : 600, (x, z) => { const m = fld('md', x, z); return m > 0 && m < 16 && B(x, z) === 'steppe'; }, [-140, -140, 140, 140]), { maxDist: 120 });
    vg('rm_flowers', [{ seed: 1, color: 'orange' }, { seed: 2, color: 'white' }, { seed: 3, color: 'yellow' }], sc(14, 160, (x, z) => meadow(x, z) && fld('md', x, z) < -4 && notCamp(x, z, 9), [-110, -110, 110, 110]), { maxDist: 110 });
    vg('rm_bush', [{ seed: 1 }, { seed: 2, tone: 'green' }], sc(15, 30, (x, z) => meadow(x, z) && notCamp(x, z, 14), [-110, -110, 110, 110]), { shadow: true, maxDist: 200 });
    setLoad(0.52); await frame();
    // البر المفتوح والنفود
    vg('rm_grass', [{ seed: 4, kind: 'desert', height: 0.45 }], sc(16, Q === 'low' ? 500 : 900, (x, z) => { const b = B(x, z); return b === 'steppe' || (b === 'nafud' && Math.random() < 0.35); }), { maxDist: 120 });
    vg('rm_bush', [{ seed: 3 }, { seed: 4 }], sc(17, 70, (x, z) => B(x, z) === 'steppe' && notCamp(x, z, 20)), { shadow: true, maxDist: 220 });
    vg('rm_rock', [{ seed: 1, size: 1.6 }, { seed: 2, kind: 'cluster', size: 1.2 }, { seed: 3, kind: 'single', size: 2.2 }], sc(18, 60, (x, z) => B(x, z) === 'steppe' && notCamp(x, z, 25)), { shadow: true, collide: 0.9, maxDist: 240 });
    // السهل الحصوي
    const plain = (x, z) => B(x, z) === 'plain';
    vg(alt('rm_arfaj', 'rm_bush'), [{ seed: 1 }, { seed: 2 }], sc(19, 320, plain), { maxDist: 170, shadow: Q === 'high' });
    vg(alt('rm_rimth', 'rm_bush'), [{ seed: 3 }, { seed: 4 }], sc(20, 200, plain), { maxDist: 160 });
    if (has('rm_gravel')) vg('rm_gravel', [{ seed: 1 }, { seed: 2 }], sc(21, 160, plain), { maxDist: 120 });
    else vg('rm_rock', [{ seed: 4, kind: 'cluster', size: 0.35, tone: 'sand' }], sc(21, 160, plain), { maxDist: 100 });
    vg(alt('rm_acacia', 'rm_tree'), [has('rm_acacia') ? { seed: 5 } : { seed: 5, foliage: 'olive', height: 5 }], sc(22, 12, plain, null, 30), { shadow: true, collide: 0.4, maxDist: 280, perch: 0.8 });
    setLoad(0.58); await frame();
    // الجبال
    const jebel = (x, z) => B(x, z) === 'jebel';
    if (has('rm_boulder')) vg('rm_boulder', [{ seed: 1 }, { seed: 2, kind: 'stack' }, { seed: 3, size: 4 }], sc(23, 300, jebel, [-360, -330, -60, 330]), { shadow: true, collide: 1.2, scale: [0.8, 2.2], maxDist: 300, rockTop: true });
    else vg('rm_rock', [{ seed: 5, size: 3, kind: 'cluster' }, { seed: 6, size: 4.5 }], sc(23, 260, jebel, [-360, -330, -60, 330]), { shadow: true, collide: 2, scale: [0.8, 1.8], maxDist: 300, rockTop: true });
    if (has('rm_cliff')) vg('rm_cliff', [{ seed: 1 }, { seed: 2 }], sc(24, 26, (x, z) => jebel(x, z) && WT.slope(x, z) > 0.5, [-360, -330, -60, 330], 25), { shadow: true, collide: 5, maxDist: 340 });
    vg('rm_bush', [{ seed: 5 }], sc(25, 50, jebel, [-360, -330, -60, 330]), { maxDist: 160 });
    vg(alt('rm_acacia', 'rm_tree'), [has('rm_acacia') ? { seed: 6 } : { seed: 6, foliage: 'olive', height: 5 }], sc(26, 10, (x, z) => jebel(x, z) && WT.slope(x, z) < 0.25, [-360, -330, -60, 330], 25), { shadow: true, collide: 0.4, maxDist: 280, perch: 0.8 });
    setLoad(0.64); await frame();
    // الوادي والمورد
    const wadi = (x, z) => { const b = B(x, z); return b === 'wadi' || b === 'steppe' && z > 60; };
    const nearWater = (x, z, a, b) => { const d = Math.hypot(x - WT.WATERHOLE.x, z - WT.WATERHOLE.z) / WT.WATERHOLE.r; return d > a && d < b; };
    vg(alt('rm_acacia', 'rm_tree'), has('rm_acacia') ? [{ seed: 7 }, { seed: 8 }, { seed: 9 }] : [{ seed: 7, foliage: 'olive', height: 6 }], sc(27, 46, (x, z) => wadi(x, z) && fld('ch', x, z) > 0.15 && !nearWater(x, z, 0, 1.3), [-150, 60, 120, 340], 12), { shadow: true, collide: 0.4, maxDist: 280, perch: 0.8 });
    vg(alt('rm_sidr', 'rm_tree'), has('rm_sidr') ? [{ seed: 1 }, { seed: 2 }] : [{ seed: 8, foliage: 'green', height: 6 }], sc(28, 14, (x, z) => wadi(x, z) && !nearWater(x, z, 0, 1.4), [-150, 60, 120, 340], 18), { shadow: true, collide: 0.5, maxDist: 280, perch: 0.75 });
    if (has('rm_palm')) vg('rm_palm', [{ seed: 1 }, { seed: 2 }, { seed: 3 }], sc(29, 24, (x, z) => nearWater(x, z, 1.15, 2.2), [-100, 100, 70, 260], 6), { shadow: true, collide: 0.35, maxDist: 300, perch: 0.92 });
    vg(alt('rm_reeds', 'rm_grass'), has('rm_reeds') ? [{ seed: 1 }, { seed: 2 }] : [{ seed: 9, kind: 'jungle', height: 1.3 }], sc(30, 90, (x, z) => nearWater(x, z, 0.75, 1.15), [-80, 120, 50, 240]), { maxDist: 140 });
    vg('rm_grass', [{ seed: 10, kind: 'green' }], sc(31, 260, (x, z) => nearWater(x, z, 1.0, 1.9), [-90, 110, 60, 250]), { maxDist: 120 });
    vg('rm_grass', [{ seed: 11, kind: 'dry' }], sc(32, 300, (x, z) => wadi(x, z) && fld('ch', x, z) > 0.3, [-150, 60, 120, 340]), { maxDist: 120 });
    setLoad(0.7); await frame();
    // الأدغال
    const jungle = (x, z) => B(x, z) === 'jungle';
    const jbox = [WT.JUNGLE.x - 150, WT.JUNGLE.z - 150, 360, 360];
    vg('rm_jungle_tree', [{ seed: 1, height: 14 }, { seed: 2, height: 17, vines: false }, { seed: 3, height: 12 }], sc(33, 60, (x, z) => jungle(x, z) && fld('rd', x, z) > 4, jbox, 11), { shadow: true, collide: 0.9, maxDist: 320, perch: 0.7 });
    vg('rm_bamboo', [{ seed: 1 }], sc(34, 16, (x, z) => jungle(x, z) && fld('rd', x, z) > 5, jbox, 15), { shadow: true, collide: 0.8, maxDist: 240 });
    vg('rm_palm_fern', [{ seed: 1 }, { seed: 2 }], sc(35, Q === 'low' ? 160 : 280, (x, z) => jungle(x, z) && fld('rd', x, z) > 2, jbox), { maxDist: 150 });
    vg('rm_monstera', [{ seed: 1 }], sc(36, Q === 'low' ? 90 : 160, (x, z) => jungle(x, z) && fld('rd', x, z) > 3, jbox), { maxDist: 140 });
    vg('rm_vines', [{ seed: 1 }], sc(37, 16, (x, z) => jungle(x, z) && fld('rd', x, z) > 5, jbox), { maxDist: 160 });
    vg('rm_jungle_flowers', [{ seed: 1, color: 'mixed' }], sc(38, 90, (x, z) => jungle(x, z) && fld('rd', x, z) > 2, jbox), { maxDist: 110 });
    vg('rm_grass', [{ seed: 12, kind: 'jungle' }], sc(39, Q === 'low' ? 350 : 600, (x, z) => jungle(x, z) && fld('rd', x, z) > 1, jbox), { maxDist: 110 });
    vg('rm_log', [{ seed: 1 }, { seed: 2, length: 5 }], sc(40, 12, (x, z) => jungle(x, z) && fld('rd', x, z) > 3, jbox, 20), { shadow: true, collide: 0.6, maxDist: 200 });
    vg('rm_rock', [{ seed: 7, tone: 'jungle' }, { seed: 8, tone: 'jungle', kind: 'cluster' }], sc(41, 30, (x, z) => { const r = fld('rd', x, z); return fld('j', x, z) > 0.6 && r > 0.5 && r < 6; }, jbox), { shadow: true, collide: 0.8, maxDist: 220 });
    vg('rm_lily_pads', [{ seed: 1 }], sc(42, 14, (x, z) => fld('j', x, z) > 0.6 && fld('rd', x, z) < -1.5, jbox), { y: () => WT.RIVER_Y + 0.01, maxDist: 120 });
    vg('rm_lily_pads', [{ seed: 2 }], sc(43, 5, (x, z) => nearWater(x, z, 0.2, 0.6), [-60, 140, 30, 220]), { y: () => WT.WATER_HOLE_Y + 0.01, maxDist: 120 });
    indexColl();
    setLoad(0.78, 'نطلق الحيوانات في مراعيها…'); await frame();
    spawnAnimals();
    setLoad(0.92, 'نجهّز البندقية والصقر والسلق…'); await frame();
    setupHands(); falconSetup(); dogsSetup(); carSetup(); campPeople(); makeMarker('falcon'); makeMarker('dogs');
    setLoad(1, 'جاهز.');
  }

  function spawnAnimals() {
    const B = WT.biome, sc = WT.scatter;
    const herd = (spKey, seed, groups, size, test, box, range, over) => {
      sc(seed, groups, test, box, 50).forEach(([hx, hz]) => {
        const H = { members: [], home: [hx, hz], dir: 0 };
        const n = size[0] + Math.floor(Math.random() * (size[1] - size[0] + 1));
        for (let i = 0; i < n; i++) { const a = addAnimal(spKey, hx + (Math.random() - 0.5) * 10, hz + (Math.random() - 0.5) * 10, { herd: H, range: range || 35, over: Object.assign({ seed: seed + (i % 2) }, over || {}) }); if (a) H.members.push(a); }
      });
    };
    const solo = (spKey, seed, n, test, box, range, over) => sc(seed, n, test, box, 8).forEach(([x, z], i) => addAnimal(spKey, x, z, { range: range || 25, over: Object.assign({ seed: seed + (i % 3) }, over || {}) }));
    // المخيم: الإبل والدجاج
    [[11, 7, 'sit'], [14, 3, 'graze'], [17, -6, 'graze'], [9, 12, 'sit']].forEach(([x, z, c], i) => addAnimal('camel', x, z, { clip: c, state: c === 'sit' ? 'rest' : 'idle', range: 8, over: { seed: 40 + (i % 2) } }));
    [[-5, -10], [-4, -11.5], [-6.5, -9.2]].forEach(([x, z], i) => addAnimal('hen', x, z, { range: 5, over: { seed: 50 + i, color: ['rust', 'white', 'black'][i] } }));
    solo('hare', 60, 14, (x, z) => { const b = B(x, z); return (b === 'meadow' || b === 'steppe') && Math.hypot(x, z) > 25; }, [-160, -160, 160, 160], 30);
    herd('oryx', 70, 3, [4, 6], (x, z) => B(x, z) === 'nafud', [-250, -340, 250, -130], 40);
    herd('gazelle', 80, 4, [3, 5], (x, z) => B(x, z) === 'plain', [90, -300, 340, 200], 40);
    solo('houbara', 90, 7, (x, z) => B(x, z) === 'plain', [90, -300, 340, 200], 40);
    solo('fox', 100, 5, (x, z) => { const b = B(x, z); return b === 'jebel' && WT.slope(x, z) < 0.5 || b === 'plain' && x < 150; }, [-330, -300, 200, 300], 50);
    // الوبر على الصخور
    const rocks = ROCKTOPS.filter(r => B(r[0], r[2]) === 'jebel');
    for (let c = 0; c < 4 && rocks.length; c++) { const base = rocks[(c * 37) % rocks.length]; const nearR = rocks.filter(r => Math.hypot(r[0] - base[0], r[2] - base[2]) < 25).slice(0, 5); nearR.forEach((r, i) => addAnimal('hyrax', r[0], r[2], { rock: r, range: 10, over: { seed: 110 + (i % 2) } })); }
    if (!rocks.length) solo('hyrax', 110, 10, (x, z) => B(x, z) === 'jebel', [-330, -300, -80, 300], 12);
    // القطا عند المورد
    for (let f = 0; f < 3; f++) { const ang = f * 2.1, hx = WT.WATERHOLE.x + Math.cos(ang) * WT.WATERHOLE.r * 1.35, hz = WT.WATERHOLE.z + Math.sin(ang) * WT.WATERHOLE.r * 1.35;
      const H = { members: [], home: [hx, hz], dir: 0 }; for (let i = 0; i < 7; i++) { const a = addAnimal('grouse', hx + (Math.random() - 0.5) * 6, hz + (Math.random() - 0.5) * 6, { herd: H, range: 10, over: { seed: 120, color: i % 3 ? 'grey' : 'sand' } }); if (a) H.members.push(a); } }
    // الدخل في الشجر
    const treeP = PERCHES.filter(p => { const b = B(p[0], p[2]); return b === 'wadi' || b === 'steppe' || b === 'meadow' || b === 'plain'; });
    for (let i = 0; i < 14 && treeP.length; i++) addAnimal('dukhal', 0, 0, { perch: treeP[(i * 13) % treeP.length], over: { seed: 150 + (i % 2) } });
    solo('lizard', 160, 10, (x, z) => { const b = B(x, z); return b === 'nafud' || b === 'steppe' || b === 'plain'; }, [-200, -300, 300, 200], 15);
    solo('snake', 170, 5, (x, z) => { const b = B(x, z); return b === 'nafud' || b === 'steppe'; }, [-200, -300, 200, 100], 10, { kind: 'horned' });
    solo('scorpion', 180, 6, (x, z) => { const b = B(x, z); return b === 'steppe' || b === 'jebel'; }, [-200, -200, 200, 200], 6);
    // الأدغال
    const jg = (x, z) => B(x, z) === 'jungle' && WT.f('rd', x, z) > 4, jb = [WT.JUNGLE.x - 120, WT.JUNGLE.z - 120, 345, 345];
    herd('elephant', 200, 1, [3, 4], jg, jb, 40);
    herd('lion', 210, 1, [2, 3], jg, jb, 25);
    solo('tiger', 220, 2, jg, jb, 40);
    herd('gorilla', 230, 1, [2, 3], jg, jb, 20);
    solo('monkey', 240, 6, jg, jb, 25);
    solo('parrot', 250, 4, jg, jb, 30);
    solo('toucan', 260, 3, jg, jb, 30);
    solo('crocodile', 270, 4, (x, z) => { const r = WT.f('rd', x, z); return WT.f('j', x, z) > 0.6 && r > -1 && r < 3; }, jb, 12);
    solo('frog', 280, 5, (x, z) => { const r = WT.f('rd', x, z); return WT.f('j', x, z) > 0.6 && r > 0.3 && r < 2.5; }, jb, 4, { size: 0.12 });
  }

  // ---------- منطق الحيوانات ----------
  const SHOTS = []; // أحداث طلقات { x, z, t }
  let NOW = 0;
  function randomTarget(a) {
    const [hx, hz] = a.herd ? a.herd.home : a.home;
    for (let i = 0; i < 12; i++) {
      const r = Math.sqrt(Math.random()) * a.range, an = Math.random() * TAU, x = hx + Math.cos(an) * r, z = hz + Math.sin(an) * r;
      if (okGround(a, x, z)) return [x, z];
    }
    return [hx, hz];
  }
  function okGround(a, x, z) {
    if (Math.abs(x) > 335 || Math.abs(z) > 335) return false;
    if (a.sp.water) return true;
    if (a.sp.kind === 'bird' && a.flying) return true;
    return !WT.inWater(x, z);
  }
  function protectedNow(sp) { return sp.cat === 'domestic' || (SET.rules && (sp.cat === 'protected' || sp.cat === 'jungle')); }

  function think(a, dt) {
    const sp = a.sp; a.t -= dt;
    if (a.wound > 0) { a.wound -= dt; if (a.wound <= 0) { killAnimal(a, a.woundHow || 'rifle', a.woundDist || 0); return; } }
    // مصدر الخطر
    let thr = null, td = 1e9, det = 0;
    if (sp.cat !== 'domestic' || a.key === 'hen') {
      const dp = Math.hypot(P.x - a.x, P.z - a.z);
      det = sp.detect * P.noise * (a.state === 'alert' ? 1.25 : 1);
      if (dp < det) { thr = [P.x, P.z]; td = dp; }
      for (const d of DOGS) if (d.state === 'chase' || d.state === 'follow' && d.running) { const dd = Math.hypot(d.x - a.x, d.z - a.z); if (dd < (d.prey === a ? 80 : 28) && dd < td) { thr = [d.x, d.z]; td = dd; a.byDog = d.prey === a; } }
      if (sp.falcon && FAL.grp && (FAL.state === 'chase' || FAL.state === 'stoop') && FAL.prey === a) { thr = [FAL.pos.x, FAL.pos.z]; td = 10; a.falconPanic = true; }
      for (const s of SHOTS) { const ds = Math.hypot(s.x - a.x, s.z - a.z); if (ds < 300 && NOW - s.t < 0.2) { if (ds < 180 || a.state === 'alert') { thr = [P.x, P.z]; td = Math.min(td, det * 0.3 + 1); } else if (a.state !== 'flee') { a.state = 'alert'; a.t = 5; } } }
    }
    const st = a.state;
    if (thr && sp.detect > 0 && st !== 'flee' && st !== 'hidden' && st !== 'fly') {
      const panic = td < det * 0.6 || P.running || a.byDog || a.falconPanic;
      if (st === 'alert' && panic || (st !== 'alert' && panic)) { startFlee(a, thr); }
      else if (st !== 'alert') { a.state = 'alert'; a.t = 3 + Math.random() * 3; a.fx = thr[0]; a.fz = thr[1]; if (a.herd) for (const m of a.herd.members) if (m !== a && m.alive && m.state !== 'flee') { m.state = 'alert'; m.t = a.t; m.fx = thr[0]; m.fz = thr[1]; } }
    }
    if (a.state === 'flee' && thr) { a.fx = thr[0]; a.fz = thr[1]; }
    switch (a.kind || sp.kind || 'ground') {
      case 'perch': return perchThink(a, dt);
      case 'hyrax': return hyraxThink(a, dt);
      default: return groundThink(a, dt);
    }
  }
  function startFlee(a, thr) {
    a.fx = thr[0]; a.fz = thr[1];
    const sp = a.sp;
    if (sp.kind === 'bird' && sp.fly && (!sp.runFirst || Math.hypot(P.x - a.x, P.z - a.z) < sp.detect * 0.45 || a.falconPanic || Math.random() < 0.4)) { takeOff(a); }
    else { a.state = 'flee'; a.t = 4 + Math.random() * 3; if (a.byDog && sp.burst && Math.random() < sp.burst) a.burstT = 14; }
    if (a.herd) for (const m of a.herd.members) if (m !== a && m.alive && m.state !== 'flee' && m.state !== 'fly') { m.fx = thr[0]; m.fz = thr[1]; if (sp.kind === 'bird' && sp.fly) takeOff(m, a); else { m.state = 'flee'; m.t = a.t; } }
  }
  function takeOff(a, leader) {
    a.state = 'fly'; a.flying = true; a.t = 30;
    const away = Math.atan2(a.x - a.fx, a.z - a.fz) + (Math.random() - 0.5) * 0.8, dist = 80 + Math.random() * 90;
    let tx = (leader ? leader.tx : a.x + Math.sin(away) * dist), tz = (leader ? leader.tz : a.z + Math.cos(away) * dist);
    if (a.key === 'grouse') { const an = Math.random() * TAU; tx = WT.WATERHOLE.x + Math.cos(an) * WT.WATERHOLE.r * 1.5; tz = WT.WATERHOLE.z + Math.sin(an) * WT.WATERHOLE.r * 1.5; if (Math.hypot(tx - a.x, tz - a.z) < 40) { tx = a.x + Math.sin(away) * dist; tz = a.z + Math.cos(away) * dist; } }
    if (leader) { tx += (Math.random() - 0.5) * 6; tz += (Math.random() - 0.5) * 6; }
    a.tx = clamp(tx, -330, 330); a.tz = clamp(tz, -330, 330); a.cruise = 9 + Math.random() * 7;
    if (a.herd && !leader) a.herd.home = [a.tx, a.tz];
  }
  function stepTo(a, tx, tz, speed, dt, turn) {
    const want = Math.atan2(tx - a.x, tz - a.z); a.h += wrapA(want - a.h) * Math.min(1, dt * (turn || 6));
    const nx = a.x + Math.sin(a.h) * speed * dt, nz = a.z + Math.cos(a.h) * speed * dt;
    if (okGround(a, nx, nz)) { a.x = nx; a.z = nz; return true; }
    a.h += PI * 0.6; return false;
  }
  function groundThink(a, dt) {
    const sp = a.sp;
    if (a.state === 'fly') return flyThink(a, dt);
    if (a.state === 'rest') { anim(a, a.clips.has('sit') ? 'sit' : 'idle'); a.speed = 0; return; }
    if (a.state === 'flee') {
      const away = Math.atan2(a.x - a.fx, a.z - a.fz);
      a.zig += dt * (sp.zig ? 3.2 : 0.8);
      let dir = away + Math.sin(a.zig) * (sp.zig ? 0.8 : 0.25);
      if (a.herd && a.herd.members[0] && a.herd.members[0] !== a && a.herd.members[0].state === 'flee') dir = lerp(dir, a.herd.members[0].h, 0.5);
      if (a.byDog) { a.fatigue += dt; }
      let sp2 = a.run * clamp(1 - a.fatigue / 38, 0.55, 1) * (a.wound > 0 ? 0.8 : 1);
      if (a.burstT > 0) { a.burstT -= dt; sp2 *= 1.2; }
      stepTo(a, a.x + Math.sin(dir) * 20, a.z + Math.cos(dir) * 20, sp2, dt, sp.zig ? 9 : 5);
      a.speed = sp2;
      anim(a, 'run', a.clips.has('run') ? clamp(sp2 / a.run, 0.6, 1.6) : clamp(sp2 / a.walk * 0.45, 1, 4));
      const far = Math.hypot(a.x - a.fx, a.z - a.fz) > (sp.flee || 40);
      if (a.t <= 0 && far) { a.state = 'walk'; a.byDog = false; a.falconPanic = false; a.fatigue = Math.max(0, a.fatigue - 10); const t = randomTarget(a); a.tx = t[0]; a.tz = t[1]; a.t = 8; if (a.herd) a.herd.home = [a.x, a.z]; }
      return;
    }
    if (a.state === 'alert') {
      a.h += wrapA(Math.atan2(a.fx - a.x, a.fz - a.z) - a.h) * Math.min(1, dt * 3); a.speed = 0;
      anim(a, sp.alertClip || 'alert');
      if (a.t <= 0) { a.state = 'idle'; a.t = 2 + Math.random() * 3; }
      return;
    }
    if (a.state === 'walk') {
      if (a.herd && a.herd.members[0] !== a && Math.random() < dt * 0.2) { const t = randomTarget(a); a.tx = t[0]; a.tz = t[1]; }
      const d = Math.hypot(a.tx - a.x, a.tz - a.z);
      if (d < 0.6 || a.t <= -10) { a.state = 'idle'; a.t = 2 + Math.random() * 6; return; }
      stepTo(a, a.tx, a.tz, a.walk, dt); a.speed = a.walk;
      anim(a, sp.water && WT.inWater(a.x, a.z) ? 'swim' : 'walk');
      return;
    }
    // idle / graze
    a.speed = 0;
    anim(a, a.grazing ? 'graze' : 'idle');
    if (a.t <= 0) {
      if (Math.random() < 0.55) { const t = randomTarget(a); a.tx = t[0]; a.tz = t[1]; a.state = 'walk'; a.t = 20; }
      else { a.grazing = Math.random() < 0.6; a.t = 3 + Math.random() * 6; }
    }
  }
  function flyThink(a, dt) {
    const sp = a.sp, d = Math.hypot(a.tx - a.x, a.tz - a.z), gy = WT.h(a.x, a.z);
    const landing = d < 12;
    const targetAlt = landing ? 0 : a.cruise;
    a.alt += (targetAlt - a.alt) * Math.min(1, dt * (landing ? 1.6 : 1.1));
    stepTo(a, a.tx, a.tz, sp.fly * (landing ? clamp(d / 12, 0.25, 1) : 1), dt, 3);
    a.y = gy + a.alt; a.speed = sp.fly;
    anim(a, 'fly', 1.2);
    if ((landing && a.alt < 0.15) || a.t < -20) {
      a.flying = false; a.alt = 0; a.state = 'idle'; a.t = 3 + Math.random() * 4; a.falconPanic = false;
      if (a.perchNext) { a.perch = a.perchNext; a.perchNext = null; a.state = 'perch'; }
      a.home = [a.x, a.z];
    }
  }
  function perchThink(a, dt) {
    if (a.state === 'fly') {
      const p = a.perchNext; if (!p) { a.state = 'perch'; return; }
      const d = Math.hypot(p[0] - a.x, p[2] - a.z), dy = p[1] - a.y;
      stepTo(a, p[0], p[2], a.sp.fly * clamp(d / 6, 0.4, 1), dt, 4);
      const k = clamp(1 - d / Math.max(1, a.flyD), 0, 1);
      a.y = lerp(a.y0, p[1], k) + Math.sin(k * PI) * Math.min(8, a.flyD * 0.25);
      anim(a, 'fly', 1.3);
      if (d < 0.4) { a.x = p[0]; a.z = p[2]; a.y = p[1]; a.perch = p; a.perchNext = null; a.state = 'perch'; a.flying = false; a.t = 4 + Math.random() * 8; a.falconPanic = false; }
      return;
    }
    if (a.state === 'flee' || a.state === 'alert' && a.t < 1 || a.state === 'perch' && a.t <= 0 && Math.random() < 0.5) {
      const options = PERCHES.filter(p => p !== a.perch && Math.hypot(p[0] - a.x, p[2] - a.z) < (a.state === 'flee' ? 120 : 60) && Math.hypot(p[0] - a.x, p[2] - a.z) > 6);
      if (options.length) { a.perchNext = options[Math.floor(Math.random() * options.length)]; a.state = 'fly'; a.flying = true; a.y0 = a.y; a.flyD = Math.hypot(a.perchNext[0] - a.x, a.perchNext[2] - a.z); return; }
    }
    if (a.state !== 'perch' && a.state !== 'alert') a.state = 'perch';
    if (a.t <= 0) a.t = 4 + Math.random() * 8;
    if (a.perch) { a.x = a.perch[0]; a.z = a.perch[2]; a.y = a.perch[1]; }
    a.h += Math.sin(NOW * 0.7 + a.zig) * dt * 0.6;
    anim(a, 'idle');
  }
  function hyraxThink(a, dt) {
    if (a.state === 'hidden') { a.grp.visible = false; if (a.t <= 0) { a.state = 'idle'; a.t = 3; a.grp.visible = true; } return; }
    if (a.state === 'flee') {
      if (!a.hide) { let best = null, bd = 1e9; for (const r of ROCKTOPS) { const d = Math.hypot(r[0] - a.x, r[2] - a.z); if (d < bd && d > 2) { bd = d; best = r; } } a.hide = best || [a.x + 5, 0, a.z + 5, 1]; }
      const d = Math.hypot(a.hide[0] - a.x, a.hide[2] - a.z);
      stepTo(a, a.hide[0], a.hide[2], a.run, dt, 8); anim(a, 'run', 1.2); a.speed = a.run;
      if (d < Math.max(1, a.hide[3] * 0.4)) { a.state = 'hidden'; a.t = 15 + Math.random() * 15; a.hide = null; if (a.rock) { a.x = a.rock[0]; a.z = a.rock[2]; } }
      return;
    }
    if (a.state === 'alert') { a.h += wrapA(Math.atan2(a.fx - a.x, a.fz - a.z) - a.h) * Math.min(1, dt * 3); anim(a, 'alert'); if (a.t <= 0) { a.state = 'idle'; a.t = 3; } return; }
    anim(a, 'idle'); a.speed = 0;
    if (a.t <= 0) { a.t = 3 + Math.random() * 5; a.h += (Math.random() - 0.5) * 1.5; }
  }

  // ---------- القتل والجمع ----------
  function killAnimal(a, how, dist) {
    if (!a.alive) return;
    a.alive = false; a.how = how; a.dist = dist; a.deadT = 0; a.speed = 0; a.wound = 0;
    const st = a.grp.userData.anim; if (st && st.current) st.current.timeScale = 0;
    if (a.state === 'hidden') a.grp.visible = true;
    a.falling = a.flying || a.state === 'perch' || a.y > WT.h(a.x, a.z) + 0.3;
    DEADS.push(a);
    const sp = a.sp;
    if (protectedNow(sp)) {
      const pen = sp.cat === 'domestic' ? 300 : 500;
      LOG.points -= pen; LOG.violations++; saveLog();
      toast(sp.cat === 'domestic' ? `مخالفة: ${sp.name} حلال ناس! −${ar(pen)}` : `مخالفة: ${sp.name} محمي! غرامة −${ar(pen)}`, 'bad', 4200);
      a.violation = true;
    } else if (how === 'rifle') toast(`أصبت ${sp.name}${dist ? ' · ' + ar(dist) + ' م' : ''}`, 'good');
    else if (how === 'falcon') toast(`الصقر صاد ${sp.name}!`, 'good');
    else if (how === 'dogs') toast(`السلق مسكوا ${sp.name}!`, 'good');
    beep('hit'); markKill(a);
  }
  function collect(a) {
    a.collected = true; a.grp.visible = false; scene.remove(a.grp); removeMarker(a.mark); a.mark = null;
    const sp = a.sp, rec = LOG.species[a.key] = LOG.species[a.key] || { n: 0, best: 0 };
    rec.n++; if (a.how === 'rifle' && a.dist > rec.best) rec.best = Math.round(a.dist);
    let pts = 0;
    if (!a.violation && sp.pts) { pts = sp.pts + (a.how === 'rifle' ? Math.floor((a.dist || 0) / 10) * 2 : Math.round(sp.pts * 0.2)); LOG.points += pts; }
    saveLog();
    toast(pts ? `+${ar(pts)} ${sp.name}` : `جمعت ${sp.name}`, pts ? 'good' : '');
    if (FAL.state === 'onPrey' && FAL.prey === a) falconRecall();
    for (const d of DOGS) if (d.prey === a) { d.state = 'follow'; d.prey = null; }
    updatePoints();
  }
  function saveLog() { save(LKEY, LOG); updatePoints(); }

  // ---------- الرمي ----------
  const ray = new T.Raycaster();
  const tmpV = new T.Vector3(), tmpD = new T.Vector3();
  function aimRay() { // من حالة اللاعب مباشرة (نفس ما يُرسم في الإطار التالي)
    const pitch = P.pitch + sway.x + P.recoil, yaw = P.yaw + sway.y, cp = Math.cos(pitch);
    return { o: new T.Vector3(P.x, P.y + P.eye, P.z), d: new T.Vector3(-Math.sin(yaw) * cp, Math.sin(pitch), -Math.cos(yaw) * cp) };
  }
  function terrainHit(o, d, maxT) {
    let t = 1.5, step = 1.5;
    while (t < maxT) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (y < WT.h(x, z)) return t; step = Math.min(4, 1 + t * 0.02); t += step; }
    return Infinity;
  }
  // اختبار إصابة: كبسولة للجسم وكرة للمقتل (الصدر والرأس)
  function animalHit(o, d, a, drop) {
    const fwd = new T.Vector3(Math.sin(a.h), 0, Math.cos(a.h)), hc = a.height * (a.sp.kind === 'bird' || a.sp.kind === 'perch' ? 0.5 : 0.58);
    const L = Math.max(0.08, Math.min(a.radius * 0.55, a.height * 1.1)), r = Math.max(0.06, a.height * (a.sp.kind ? 0.38 : 0.27));
    const c = new T.Vector3(a.x, a.y + hc, a.z);
    const tc = c.clone().sub(o).dot(d); if (tc < 0) return null;
    const dy = drop(tc); c.y += dy;
    const A = c.clone().addScaledVector(fwd, -L), Bv = c.clone().addScaledVector(fwd, L);
    // أقرب نقطة بين الشعاع والقطعة
    const u = d, v = Bv.clone().sub(A), w0 = o.clone().sub(A);
    const aa = u.dot(u), b = u.dot(v), cc = v.dot(v), dd = u.dot(w0), e = v.dot(w0), den = aa * cc - b * b;
    let sc2 = den > 1e-6 ? (b * e - cc * dd) / den : 0, tc2 = den > 1e-6 ? (aa * e - b * dd) / den : 0;
    tc2 = clamp(tc2, 0, 1); sc2 = Math.max(0, (tc2 * b - dd) / aa);
    const pr = o.clone().addScaledVector(u, sc2), ps = A.clone().addScaledVector(v, tc2), dist = pr.distanceTo(ps);
    if (dist > r) return null;
    const chest = c.clone().addScaledVector(fwd, L * 0.45), head = c.clone().addScaledVector(fwd, L * 1.05).add(new T.Vector3(0, a.height * 0.25, 0));
    const dC = pr.distanceTo(chest), dH = o.clone().addScaledVector(u, head.clone().sub(o).dot(u)).distanceTo(head);
    const vital = dC < r * 0.7 || dH < r * 0.6 || a.sp.kind === 'bird' || a.sp.kind === 'perch' || a.height < 0.3;
    return { t: sc2, vital };
  }
  function shoot() {
    if (P.cool > 0) return; P.cool = 1.1; LOG.shots++;
    const { o, d } = aimRay(), drop = t => (t > 110 ? 4.9 * Math.pow((t - 110) / 800, 2) : 0);
    let best = null, bt = 1e9;
    for (const a of ANIMALS) { if (!a.alive || a.collected || !a.grp.visible) continue; const dx = a.x - o.x, dz = a.z - o.z; if (dx * dx + dz * dz > 600 * 600) continue; const h = animalHit(o, d, a, drop); if (h && h.t < bt) { bt = h.t; best = { a, h }; } }
    const tg = terrainHit(o, d, Math.min(bt, 700));
    beep('shot'); SHOTS.push({ x: P.x, z: P.z, t: NOW }); if (SHOTS.length > 5) SHOTS.shift();
    P.recoil = 0.07; if (rifle) rifle.position.z = -0.3;
    if (best && bt < tg) {
      const a = best.a, dist = Math.round(Math.hypot(a.x - P.x, a.z - P.z));
      if (best.h.vital) killAnimal(a, 'rifle', dist);
      else { a.wound = 2.5 + Math.random() * 3; a.woundHow = 'rifle'; a.woundDist = dist; startFlee(a, [P.x, P.z]); toast(`إصابة في ${a.sp.name} — بيطيح قريب`, ''); }
    } else if (tg < Infinity) { puff(o.clone().addScaledVector(d, tg)); }
  }
  // غبار مكان الطلقة
  const puffs = [];
  const puffMat = new T.SpriteMaterial({ color: 0xd9bd98, transparent: true, opacity: 0.8, depthWrite: false });
  function puff(p) { for (let i = 0; i < 6; i++) { const s = new T.Sprite(puffMat.clone()); s.position.copy(p).add(new T.Vector3((Math.random() - 0.5) * 0.4, Math.random() * 0.3, (Math.random() - 0.5) * 0.4)); s.scale.setScalar(0.4); scene.add(s); puffs.push({ s, t: 0, v: new T.Vector3((Math.random() - 0.5) * 0.8, 0.8 + Math.random(), (Math.random() - 0.5) * 0.8) }); } }

  // الهدف تحت المؤشر (للصقر والسلق، والاسم في المنظار)
  function targetUnder(filter, cone, maxD) {
    const { o, d } = aimRay(); let best = null, bs = 1e9;
    for (const a of ANIMALS) {
      if (!a.alive || a.collected || !a.grp.visible || (filter && !filter(a))) continue;
      const v = new T.Vector3(a.x - o.x, a.y + a.height * 0.5 - o.y, a.z - o.z), dist = v.length(); if (dist > maxD || dist < 1) continue;
      const ang = Math.acos(clamp(v.dot(d) / dist, -1, 1)), lim = Math.max(cone, Math.atan2(a.height * 0.6, dist));
      if (ang < lim) { const s = ang / lim + dist / maxD * 0.3; if (s < bs) { bs = s; best = a; } }
    }
    return best;
  }

  // ---------- الصقر: إطلاق ومطاردة ورجوع ----------
  function falconRelease() {
    if (!FAL.grp) { toast('الصقر غير متاح في هذه النسخة'); return; }
    if (FAL.state !== 'glove') { falconRecall(); return; }
    const prey = targetUnder(a => !!a.sp.falcon && !protectedNow(a.sp), 0.16, 260);
    if (!prey) { toast('وجّه الصقر على حبارى أو قطا أو أرنب (أقل من ٢٦٠ م)'); return; }
    if (fpFalcon) fpFalcon.getWorldPosition(FAL.pos); else camera.getWorldPosition(FAL.pos);
    camera.getWorldDirection(tmpD);
    FAL.vel.copy(tmpD).multiplyScalar(10).add(new T.Vector3(0, 7, 0));
    FAL.prey = prey; FAL.state = 'launch'; FAL.t = 0; FAL.tries = 0; FAL.grp.visible = true;
    if (fpFalcon) fpFalcon.visible = false;
    toast(`انطلق الصقر على ${prey.sp.name}`); beep('bell');
  }
  function falconRecall() { if (!FAL.grp || FAL.state === 'glove') return; FAL.state = 'return'; FAL.t = 0; toast('تنادي الصقر…'); beep('bell'); }
  function falconUpdate(dt) {
    if (!FAL.grp || FAL.state === 'glove') return;
    FAL.t += dt; const p = FAL.pos, v = FAL.vel, prey = FAL.prey;
    const steer = (target, speed, rate) => { const want = target.clone().sub(p); const dist = want.length(); want.normalize().multiplyScalar(speed); v.lerp(want, Math.min(1, dt * rate)); return dist; };
    if ((FAL.state === 'chase' || FAL.state === 'stoop' || FAL.state === 'launch') && (!prey || !prey.alive)) { FAL.state = prey && !prey.alive && !prey.collected ? 'toPrey' : 'return'; }
    if (FAL.state === 'launch') { v.y += dt * 2; v.multiplyScalar(1 + dt * 0.4); if (FAL.t > 1.3) FAL.state = 'chase'; falAnim('fly'); }
    else if (FAL.state === 'chase') {
      const pp = new T.Vector3(prey.x, prey.y + prey.height * 0.5, prey.z), hd = Math.hypot(pp.x - p.x, pp.z - p.z);
      const alt = prey.flying ? 2 : clamp(hd * 0.3, 5, 28);
      steer(pp.clone().add(new T.Vector3(0, alt, 0)), 21, 2.4);
      falAnim(v.y < -1.5 ? 'glide' : 'fly');
      if ((hd < 28 && p.y > pp.y + 3) || (prey.flying && p.distanceTo(pp) < 14)) { FAL.state = 'stoop'; FAL.t = 0; }
      if (FAL.t > 40) { toast('الصقر تعب ورجع'); FAL.state = 'return'; }
    } else if (FAL.state === 'stoop') {
      const pp = new T.Vector3(prey.x, prey.y + prey.height * 0.4, prey.z), d = steer(pp, prey.flying ? 26 : 34, 6);
      falAnim('stoop');
      if (d < 1.4) {
        const chance = prey.sp.falcon * (prey.flying ? 0.85 : 1) * (FAL.tries ? 1.1 : 1);
        if (Math.random() < chance) { killAnimal(prey, 'falcon', 0); FAL.state = 'onPrey'; FAL.t = 0; p.set(prey.x, WT.h(prey.x, prey.z), prey.z); v.set(0, 0, 0); falAnim('catch'); }
        else { FAL.tries++; toast(FAL.tries < 3 ? `${prey.sp.name} فلت! الصقر يعاود` : `${prey.sp.name} فلت من الصقر`); v.y = 9; if (prey.sp.kind === 'bird' && !prey.flying) takeOff(prey); else startFlee(prey, [p.x, p.z]); FAL.state = FAL.tries < 3 ? 'chase' : 'return'; FAL.t = 0; }
      }
    } else if (FAL.state === 'toPrey') {
      const pp = new T.Vector3(prey.x, WT.h(prey.x, prey.z), prey.z), d = steer(pp, 14, 4); falAnim('glide');
      if (d < 1) { FAL.state = 'onPrey'; p.copy(pp); v.set(0, 0, 0); falAnim('catch'); FAL.t = 0; }
    } else if (FAL.state === 'onPrey') {
      if (prey) p.set(prey.x, WT.h(prey.x, prey.z) + 0.05, prey.z); v.set(0, 0, 0); if (FAL.t > 1.4) falAnim('idle');
    } else if (FAL.state === 'return') {
      const tgt = new T.Vector3(); camera.getWorldPosition(tgt); camera.getWorldDirection(tmpD); tgt.addScaledVector(tmpD, 0.6); tgt.y -= 0.2;
      const d = steer(tgt, clamp(p.distanceTo(tgt) * 0.8, 6, 20), 3); falAnim(d > 20 ? 'fly' : 'glide');
      if (d < 1.4) { FAL.state = 'glove'; FAL.grp.visible = false; FAL.prey = null; if (fpFalcon) fpFalcon.visible = true; toast('رجع الصقر على اليد'); }
    }
    if (FAL.state !== 'onPrey') {
      p.addScaledVector(v, dt);
      const gy = WT.h(p.x, p.z) + 0.8; if (p.y < gy && FAL.state !== 'stoop') { p.y = gy; v.y = Math.abs(v.y) * 0.5; }
    }
    FAL.grp.position.copy(p);
    if (v.lengthSq() > 0.5) { FAL.grp.rotation.y = Math.atan2(v.x, v.z); FAL.grp.rotation.x = clamp(-Math.atan2(v.y, Math.hypot(v.x, v.z)), -1.2, 1.2) * 0.8; } else FAL.grp.rotation.x = 0;
    const st = FAL.grp.userData.anim; if (st) st.mixer.update(dt);
  }

  // ---------- السلق ----------
  function dogsSend() {
    if (!DOGS.length) { toast('السلق غير متاحة في هذه النسخة'); return; }
    if (DOGS.some(d => d.state === 'chase' || d.state === 'hold')) { dogsCall(); return; }
    const prey = targetUnder(a => !!a.sp.dogs && !protectedNow(a.sp), 0.2, 220);
    if (!prey) { toast('وجّه السلق على أرنب أو غزال أو ثعلب (أقل من ٢٢٠ م)'); return; }
    for (const d of DOGS) { d.state = 'chase'; d.prey = prey; d.t = 0; }
    prey.fatigue = 0; prey.byDog = true; startFlee(prey, [DOGS[0].x, DOGS[0].z]);
    toast(`أطلقت السلق على ${prey.sp.name}`); beep('bark');
  }
  function dogsCall() { for (const d of DOGS) { d.state = 'follow'; d.prey = null; } beep('whistle'); }
  function dogsUpdate(dt) {
    for (const d of DOGS) {
      if (d.state === 'car') { d.grp.visible = false; d.running = false; continue; }
      d.t += dt; d.running = false;
      let tx = d.x, tz = d.z, speed = 0;
      if (d.state === 'chase') {
        const p = d.prey;
        if (!p || !p.alive) { if (p && !p.alive && !p.collected) { d.state = 'hold'; } else d.state = 'follow'; continue; }
        const lead = 0.35; tx = p.x + Math.sin(p.h) * p.speed * lead + d.side * 0.4; tz = p.z + Math.cos(p.h) * p.speed * lead;
        const dist = Math.hypot(p.x - d.x, p.z - d.z); speed = d.run * (d.t > 18 ? 0.8 : 1); d.running = true;
        if (dist < 1.3) { killAnimal(p, 'dogs', 0); d.state = 'hold'; d.catchT = 1.2; beep('bark'); }
        else if (d.t > 26 || dist > 160) { d.state = 'follow'; d.prey = null; if (d === DOGS[0]) toast('السلق ما لحقوا الصيد ورجعوا'); }
      } else if (d.state === 'hold') {
        const p = d.prey; if (!p || p.collected) { d.state = 'follow'; d.prey = null; continue; }
        tx = p.x + d.side * 1.1; tz = p.z + 0.8; speed = Math.min(4, Math.hypot(tx - d.x, tz - d.z) * 2);
      } else {
        const bx = Math.sin(P.yaw), bz = Math.cos(P.yaw), rx = Math.cos(P.yaw), rz = -Math.sin(P.yaw);
        tx = P.x + bx * 3.4 + rx * d.side * 1.6; tz = P.z + bz * 3.4 + rz * d.side * 1.6;
        const dist = Math.hypot(tx - d.x, tz - d.z); speed = dist > 1 ? clamp(dist * 1.4, d.walk, d.run * 0.75) : 0; d.running = speed > 5;
      }
      const dist = Math.hypot(tx - d.x, tz - d.z);
      if (speed > 0 && dist > 0.2) {
        const want = Math.atan2(tx - d.x, tz - d.z); d.h += wrapA(want - d.h) * Math.min(1, dt * 8);
        const nx = d.x + Math.sin(d.h) * speed * dt, nz = d.z + Math.cos(d.h) * speed * dt;
        if (!WT.inWater(nx, nz)) { const c = collide(nx, nz, 0.4); d.x = c[0]; d.z = c[1]; }
        d.idle = 0; dogAnim(d, speed > 4 ? 'run' : 'walk', speed > 4 ? clamp(speed / d.run, 0.6, 1.3) : clamp(speed / d.walk, 0.7, 2));
      } else {
        d.idle += dt;
        if (d.state === 'hold') { d.catchT -= dt; dogAnim(d, d.catchT > 0 ? 'catch' : 'sit'); }
        else dogAnim(d, d.idle > 4 ? 'sit' : 'idle');
        if (d.state === 'follow') d.h += wrapA(Math.atan2(P.x - d.x, P.z - d.z) - d.h) * Math.min(1, dt * 2);
      }
      d.grp.position.set(d.x, WT.h(d.x, d.z), d.z); d.grp.rotation.y = d.h;
      const st = d.grp.userData.anim; if (st) st.mixer.update(dt);
    }
  }

  // ---------- الصوت (يُصنع بالكود) ----------
  let AC = null, master = null, noiseBuf = null;
  function audioInit() {
    if (AC) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = AC.createGain(); master.gain.value = SET.sound ? 0.7 : 0; master.connect(AC.destination);
    noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    // ريح خفيفة
    const n = AC.createBufferSource(); n.buffer = noiseBuf; n.loop = true; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380; const gg = AC.createGain(); gg.gain.value = 0.05; n.connect(f).connect(gg).connect(master); n.start();
  }
  function env(node, t0, a, d, peak) { const gn = AC.createGain(); gn.gain.setValueAtTime(0.0001, t0); gn.gain.exponentialRampToValueAtTime(peak, t0 + a); gn.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d); node.connect(gn); gn.connect(master); return gn; }
  function beep(kind) {
    if (!AC || !SET.sound) return; const t = AC.currentTime;
    if (kind === 'shot') {
      const n = AC.createBufferSource(); n.buffer = noiseBuf; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(3500, t); f.frequency.exponentialRampToValueAtTime(300, t + 0.4); n.connect(f); env(f, t, 0.003, 0.45, 1.0); n.start(t); n.stop(t + 0.6);
      const o = AC.createOscillator(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.25); env(o, t, 0.002, 0.3, 0.8); o.start(t); o.stop(t + 0.35);
      const n2 = AC.createBufferSource(); n2.buffer = noiseBuf; const f2 = AC.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 700; n2.connect(f2); env(f2, t + 0.45, 0.02, 0.9, 0.18); n2.start(t + 0.45); n2.stop(t + 1.5);
    } else if (kind === 'hit') {
      const o = AC.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(180, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.12); env(o, t + 0.05, 0.005, 0.15, 0.4); o.start(t + 0.05); o.stop(t + 0.3);
    } else if (kind === 'bell') {
      for (let i = 0; i < 4; i++) for (const fr of [2600, 3350]) { const o = AC.createOscillator(); o.frequency.value = fr + Math.random() * 60; env(o, t + i * 0.09, 0.003, 0.25, 0.08); o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.3); }
    } else if (kind === 'bark') {
      for (let i = 0; i < 2; i++) { const o = AC.createOscillator(); o.type = 'sawtooth'; const s = t + i * 0.22; o.frequency.setValueAtTime(520, s); o.frequency.exponentialRampToValueAtTime(220, s + 0.12); const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; o.connect(f); env(f, s, 0.005, 0.14, 0.35); o.start(s); o.stop(s + 0.2); }
    } else if (kind === 'bump') {
      const n = AC.createBufferSource(); n.buffer = noiseBuf; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; n.connect(f); env(f, t, 0.004, 0.3, 0.5); n.start(t); n.stop(t + 0.4);
    } else if (kind === 'whistle') {
      const o = AC.createOscillator(); o.frequency.setValueAtTime(1800, t); o.frequency.linearRampToValueAtTime(2600, t + 0.25); o.frequency.linearRampToValueAtTime(1900, t + 0.5); env(o, t, 0.02, 0.5, 0.15); o.start(t); o.stop(t + 0.6);
    }
  }

  // ---------- الواجهة ----------
  function toast(msg, cls, ms) {
    const el = document.createElement('div'); el.className = 'toast' + (cls ? ' ' + cls : ''); el.textContent = msg; $('toasts').appendChild(el);
    while ($('toasts').children.length > 3) $('toasts').firstChild.remove();
    setTimeout(() => el.remove(), ms || 2600);
  }
  function updatePoints() { $('points').textContent = ar(LOG.points) + ' نقطة'; }
  function setWeapon(w) {
    P.weapon = w; if (P.scoped && w !== 'rifle') { /* المنظار يصير دربيل */ }
    document.querySelectorAll('#weapons button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.w === w)));
    $('bFire').textContent = w === 'rifle' ? 'أطلق' : w === 'falcon' ? (FAL.state === 'glove' ? 'أطلق' : 'نادِ') : 'أطلق';
    if (rifle) rifle.visible = w === 'rifle'; if (glove) glove.visible = w === 'falcon';
  }
  function setScope(on) {
    if (on && CAR.driving) return;
    P.scoped = on; $('scope').classList.toggle('hidden', !on || P.weapon !== 'rifle'); $('bino').classList.toggle('hidden', !on || P.weapon === 'rifle');
    $('range').classList.toggle('hidden', !on); $('reticle').classList.toggle('hidden', on && P.weapon === 'rifle');
    $('bBreath').classList.toggle('hidden', !(on && P.weapon === 'rifle') || !isTouch); $('breath').classList.toggle('hidden', !(on && P.weapon === 'rifle'));
    $('bScope').classList.toggle('on', on);
    if (on && P.weapon !== 'rifle') drawBino();
    fp.visible = !on; document.body.classList.toggle('scoped', on);
  }
  function drawBino() {
    const w = innerWidth, h = innerHeight, r = Math.min(w * 0.26, h * 0.34), cx1 = w / 2 - r * 0.72, cx2 = w / 2 + r * 0.72, cy = h / 2;
    $('bino').innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path fill="#0b0807" fill-opacity="0.96" fill-rule="evenodd" d="M0 0H${w}V${h}H0Z M${cx1 - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z M${cx2 - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z"/></svg>`;
  }
  // البوصلة
  const ccv = $('compass'), cctx = ccv.getContext('2d');
  function drawCompass() {
    const w = ccv.width, h = ccv.height, bearing = ((-P.yaw * 180 / PI) % 360 + 360) % 360;
    cctx.clearRect(0, 0, w, h); cctx.font = '700 26px "Baloo Bhaijaan 2", Tahoma, sans-serif'; cctx.textAlign = 'center'; cctx.textBaseline = 'middle';
    const span = 100, L = { 0: 'شمال', 90: 'شرق', 180: 'جنوب', 270: 'غرب' };
    for (let a = -180; a <= 540; a += 15) {
      let d = a - bearing; if (d > 180) d -= 360; if (d < -180) d += 360; if (Math.abs(d) > span / 2) continue;
      const x = w / 2 + d / span * w, A = ((a % 360) + 360) % 360;
      if (L[A] != null) { cctx.fillStyle = A === 0 ? '#b8402e' : '#3b2a26'; cctx.fillText(L[A], x, h / 2 + 2); }
      else { cctx.fillStyle = 'rgba(59,42,38,.55)'; cctx.fillRect(x - 1.5, h / 2 - (A % 45 ? 5 : 9), 3, A % 45 ? 10 : 18); }
    }
    // الإشارات على البوصلة
    for (const m of MARKS) { if (!m.visible) continue;
      const tb = ((Math.atan2(m.wx - P.x, -(m.wz - P.z)) * 180 / PI) % 360 + 360) % 360; let d = tb - bearing; if (d > 180) d -= 360; if (d < -180) d += 360;
      const edge = Math.abs(d) > span / 2, x = w / 2 + clamp(d, -span / 2, span / 2) / span * w, r = m.kind === 'kill' || m.kind === 'bad' ? 9 : 7;
      cctx.fillStyle = m.color; cctx.strokeStyle = '#fff6ea'; cctx.lineWidth = 3; cctx.beginPath();
      if (edge) { const sgn = d > 0 ? 1 : -1, xx = clamp(x, 14, w - 14); cctx.moveTo(xx + sgn * 10, h / 2); cctx.lineTo(xx - sgn * 4, h / 2 - 10); cctx.lineTo(xx - sgn * 4, h / 2 + 10); cctx.closePath(); }
      else { cctx.arc(x, h / 2 - 3, r, PI, 0); cctx.lineTo(x, h - 4); cctx.closePath(); }
      cctx.stroke(); cctx.fill(); }
    cctx.fillStyle = '#3b2a26'; cctx.beginPath(); cctx.moveTo(w / 2 - 8, 0); cctx.lineTo(w / 2 + 8, 0); cctx.lineTo(w / 2, 9); cctx.fill();
  }
  // الخريطة
  function drawMap() {
    const cv = $('mapCv'), c = cv.getContext('2d'), S = cv.width, k = S / WT.SIZE, tx = x => (x + WT.SIZE / 2) * k;
    c.drawImage(WT.canvas, 0, 0, S, S);
    c.fillStyle = 'rgba(255,240,220,.08)'; c.fillRect(0, 0, S, S);
    c.font = '700 24px "Baloo Bhaijaan 2", Tahoma, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const b of WT.BIOMES) { c.lineWidth = 5; c.strokeStyle = 'rgba(255,245,230,.9)'; c.strokeText(b.name, tx(b.x), tx(b.z)); c.fillStyle = '#3b2a26'; c.fillText(b.name, tx(b.x), tx(b.z)); }
    const pin = (x, y, col, label) => { c.fillStyle = col; c.strokeStyle = '#fff6ea'; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 18, 10, PI, 0); c.lineTo(x, y); c.closePath(); c.stroke(); c.fill(); c.fillStyle = '#fff6ea'; c.beginPath(); c.arc(x, y - 18, 4, 0, TAU); c.fill();
      if (label) { c.font = '700 18px "Baloo Bhaijaan 2", Tahoma, sans-serif'; c.lineWidth = 4; c.strokeStyle = 'rgba(255,245,230,.95)'; c.strokeText(label, x, y - 38); c.fillStyle = col; c.fillText(label, x, y - 38); c.font = '700 24px "Baloo Bhaijaan 2", Tahoma, sans-serif'; } };
    for (const a of DEADS) if (!a.collected) pin(tx(a.x), tx(a.z), a.violation ? MCOL.bad : MCOL.kill, a.sp.name);
    if (CAR.grp) { c.save(); c.translate(tx(CAR.x), tx(CAR.z)); c.rotate(-CAR.h); c.fillStyle = MCOL.car; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.rect(-7, -11, 14, 22); c.stroke(); c.fill(); c.fillStyle = '#cfe4f0'; c.fillRect(-5, 3, 10, 5); c.restore(); }
    for (const d of DOGS) { c.fillStyle = '#c9995a'; c.beginPath(); c.arc(tx(d.x), tx(d.z), 5, 0, TAU); c.fill(); }
    if (FAL.grp && FAL.state !== 'glove') { c.fillStyle = '#4a3a36'; c.beginPath(); c.arc(tx(FAL.pos.x), tx(FAL.pos.z), 5, 0, TAU); c.fill(); }
    if (!CAR.driving) { c.save(); c.translate(tx(P.x), tx(P.z)); c.rotate(-P.yaw); c.fillStyle = '#b8402e'; c.strokeStyle = '#fff'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, -16); c.lineTo(10, 10); c.lineTo(0, 5); c.lineTo(-10, 10); c.closePath(); c.stroke(); c.fill(); c.restore(); }
  }
  function renderLog() {
    const rows = Object.entries(LOG.species).map(([k, r]) => `<tr><td>${SP[k] ? SP[k].name : k}</td><td class="n">${ar(r.n)}</td><td class="n">${r.best ? ar(r.best) + ' م' : '—'}</td></tr>`).join('');
    $('logBody').innerHTML = `<div class="row"><span>النقاط</span><b>${ar(LOG.points)}</b></div><div class="row"><span>الطلقات</span><b>${ar(LOG.shots)}</b></div><div class="row"><span>المخالفات</span><b>${ar(LOG.violations)}</b></div>
      <table><thead><tr><th>الصيد</th><th>العدد</th><th>أبعد طلقة</th></tr></thead><tbody>${rows || '<tr><td colspan="3">ما صدت شي للحين. الأرانب حول المخيم، والغزلان والحبارى شرق، والقطا عند المورد جنوب.</td></tr>'}</tbody></table>
      <p class="note">الصيد المسموح: أرنب، غزال، حبارى، قطا، دخّل، ثعلب، وبر، ضب. المحمي: المها العربي وحيوانات الأدغال${SET.rules ? '' : ' (القوانين موقفة الحين)'}.</p>
      <button type="button" id="logReset" class="chip" style="margin-top:8px">تصفير السجل</button>`;
    $('logReset').onclick = () => { LOG.points = 0; LOG.species = {}; LOG.violations = 0; LOG.shots = 0; saveLog(); renderLog(); };
  }
  function openPanel(id) { ['mapPanel', 'logPanel', 'setPanel'].forEach(p => $(p).classList.toggle('hidden', p !== id || !$(p).classList.contains('hidden'))); if (id === 'logPanel') renderLog(); if (id === 'setPanel') syncSettings(); if (document.pointerLockElement) document.exitPointerLock(); }
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => $(b.dataset.close).classList.add('hidden')));
  $('bMap').onclick = () => openPanel('mapPanel'); $('bLog').onclick = () => openPanel('logPanel'); $('bSet').onclick = () => openPanel('setPanel');
  function syncSettings() {
    const seg = (id, v) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
    seg('sQuality', SET.quality); seg('sRules', SET.rules ? 'on' : 'off'); seg('sSound', SET.sound ? 'on' : 'off'); seg('sInvert', SET.invert ? 'on' : 'off'); $('sSens').value = SET.sens;
  }
  $('sQuality').onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.v === SET.quality) return; SET.quality = b.dataset.v; save(SKEY, SET); location.reload(); };
  $('sRules').onclick = e => { const b = e.target.closest('button'); if (!b) return; SET.rules = b.dataset.v === 'on'; save(SKEY, SET); syncSettings(); };
  $('sSound').onclick = e => { const b = e.target.closest('button'); if (!b) return; SET.sound = b.dataset.v === 'on'; if (master) master.gain.value = SET.sound ? 0.7 : 0; save(SKEY, SET); syncSettings(); };
  $('sInvert').onclick = e => { const b = e.target.closest('button'); if (!b) return; SET.invert = b.dataset.v === 'on'; save(SKEY, SET); syncSettings(); };
  $('sSens').oninput = e => { SET.sens = parseFloat(e.target.value); save(SKEY, SET); };

  // ---------- التحكم ----------
  function primary() { if (CAR.driving) { toast('انزل من السيارة عشان تقنص'); return; } if (P.weapon === 'rifle') shoot(); else if (P.weapon === 'falcon') falconRelease(); else dogsSend(); }
  function recall() { falconRecall(); if (DOGS.some(d => d.state !== 'follow')) { dogsCall(); toast('ناديت السلق'); } }
  function look(dx, dy) {
    const k = 0.0024 * SET.sens * (camera.fov / BASE_FOV);
    if (CAR.driving) { CAR.camYaw -= dx * k; CAR.camPitch = clamp(CAR.camPitch - dy * k * (SET.invert ? -1 : 1), CAR.view === 'driver' ? -0.6 : 0.02, CAR.view === 'driver' ? 0.9 : 1.1); CAR.lookT = 1.6; return; }
    P.yaw -= dx * k; P.pitch = clamp(P.pitch - dy * k * (SET.invert ? -1 : 1), -1.4, 1.35);
  }
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    keys[e.code] = true;
    if (e.code === 'Digit1') setWeapon('rifle'); if (e.code === 'Digit2') setWeapon('falcon'); if (e.code === 'Digit3') setWeapon('dogs');
    if (e.code === 'KeyC') P.crouch = !P.crouch; if (e.code === 'KeyF') recall(); if (e.code === 'KeyM') { openPanel('mapPanel'); }
    if (e.code === 'Space') { P.holding = true; e.preventDefault(); }
    if (e.code === 'KeyQ' && !CAR.driving) setScope(!P.scoped);
    if (e.code === 'KeyE') { if (CAR.driving) exitCar(); else if (nearCar()) enterCar(); }
    if (e.code === 'KeyV' && CAR.driving) setCarView();
    if (e.code === 'KeyR' && CAR.driving) resetCar();
    if (e.code === 'KeyX' && CAR.driving) $('pAwd').dispatchEvent(new PointerEvent('pointerdown'));
  });
  addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'Space') P.holding = false; });
  const cvs = renderer.domElement;
  cvs.addEventListener('contextmenu', e => e.preventDefault());
  cvs.addEventListener('mousedown', e => {
    if (isTouch || !started) return;
    if (!document.pointerLockElement) { cvs.requestPointerLock && cvs.requestPointerLock(); return; }
    if (e.button === 0) primary(); if (e.button === 2 && !CAR.driving) setScope(true);
  });
  addEventListener('mouseup', e => { if (e.button === 2 && !isTouch) setScope(false); });
  addEventListener('mousemove', e => { if (document.pointerLockElement === cvs) look(e.movementX, e.movementY); });
  // اللمس: عصا يسار، نظر يمين
  let joyId = null, lookId = null, joyC = [0, 0], lookP = [0, 0];
  const joy = $('joy'), knob = joy.querySelector('i');
  cvs.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || !started) return;
    if (CAR.driving && e.clientX < innerWidth * 0.48 && steerT.id == null) steerStart(e); // سواقة: يسار الشاشة دركسون (مثل كساب)
    else if (!CAR.driving && e.clientX < innerWidth * 0.45 && joyId == null) { joyId = e.pointerId; joyC = [e.clientX, e.clientY]; joy.style.display = 'block'; joy.style.left = (e.clientX - 60) + 'px'; joy.style.top = (e.clientY - 60) + 'px'; knob.style.transform = ''; }
    else if (lookId == null) { lookId = e.pointerId; lookP = [e.clientX, e.clientY]; }
    try { cvs.setPointerCapture(e.pointerId); } catch (er) { /* */ }
  });
  cvs.addEventListener('pointermove', e => {
    if (steerMove(e)) return;
    if (e.pointerId === joyId) { let dx = e.clientX - joyC[0], dy = e.clientY - joyC[1]; const m = Math.hypot(dx, dy), R = 55; if (m > R) { dx *= R / m; dy *= R / m; } knob.style.transform = `translate(${dx}px,${dy}px)`; move.x = dx / R; move.y = dy / R; move.mag = Math.min(1, m / R); }
    else if (e.pointerId === lookId) { look((e.clientX - lookP[0]) * 1.5, (e.clientY - lookP[1]) * 1.5); lookP = [e.clientX, e.clientY]; }
  });
  const endP = e => { steerEnd(e); if (e.pointerId === joyId) { joyId = null; move.x = move.y = move.mag = 0; joy.style.display = 'none'; } if (e.pointerId === lookId) lookId = null; };
  cvs.addEventListener('pointerup', endP); cvs.addEventListener('pointercancel', endP);
  const tap = (id, fn) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); audioInit(); fn(e); });
  tap('bCar', () => { if (CAR.driving) exitCar(); else if (nearCar()) enterCar(); }); tap('bCam', () => setCarView());
  tap('bFire', primary); tap('bScope', () => setScope(!P.scoped)); tap('bCrouch', () => { P.crouch = !P.crouch; $('bCrouch').classList.toggle('on', P.crouch); }); tap('bCall', recall);
  $('bBreath').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); P.holding = true; });
  $('bBreath').addEventListener('pointerup', () => { P.holding = false; }); $('bBreath').addEventListener('pointercancel', () => { P.holding = false; });
  document.querySelectorAll('#weapons button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); setWeapon(b.dataset.w); setScope(false); }));

  // ---------- الحلقة ----------
  let started = false, statT = 0, rangeT = 0, tgtT = 0, cullT = 0, frames = 0, fpsT = 0;
  const sway = { x: 0, y: 0 };
  let BASE_FOV = 70;
  function updatePlayer(dt) {
    let fx = 0, fz = 0;
    if (keys.KeyW || keys.ArrowUp) fz -= 1; if (keys.KeyS || keys.ArrowDown) fz += 1; if (keys.KeyA || keys.ArrowLeft) fx -= 1; if (keys.KeyD || keys.ArrowRight) fx += 1;
    fx += move.x; fz += move.y;
    const m = Math.min(1, Math.hypot(fx, fz));
    const wantRun = (keys.ShiftLeft || keys.ShiftRight || move.mag > 0.95) && !P.crouch && !P.scoped && m > 0.5;
    P.running = wantRun && P.stam > 0.05;
    let speed = P.crouch ? 1.5 : P.running ? 6 : 3; if (P.scoped) speed *= 0.45;
    if (WT.inWater(P.x, P.z)) speed *= 0.5;
    P.moving = m > 0.05;
    if (P.moving) {
      const a = Math.atan2(fx, fz), s = Math.sin(P.yaw), c = Math.cos(P.yaw), lx = Math.sin(a) * m, lz = Math.cos(a) * m;
      let nx = P.x + (lx * c + lz * s) * speed * dt, nz = P.z + (-lx * s + lz * c) * speed * dt;
      const sl = (WT.h(nx, nz) - WT.h(P.x, P.z)) / Math.max(1e-3, speed * dt);
      if (sl < 1.3) { let cc = collide(nx, nz, 0.35);
        if (CAR.grp && !CAR.driving) { const s2 = Math.sin(CAR.h), c2 = Math.cos(CAR.h); for (const k of [-1.45, 0, 1.45]) { const ox = CAR.x + s2 * k, oz = CAR.z + c2 * k, dx = cc[0] - ox, dz = cc[1] - oz, d = Math.hypot(dx, dz), m = 1.25; if (d < m && d > 1e-4) cc = [ox + dx / d * m, oz + dz / d * m]; } }
        P.x = clamp(cc[0], -338, 338); P.z = clamp(cc[1], -338, 338); }
      P.bob += dt * speed * 2.2;
    }
    P.stam = clamp(P.stam + (P.running ? -dt / 9 : dt / 6), 0, 1);
    P.noise = P.moving ? (P.crouch ? 0.5 : P.running ? 1.7 : 1) : (P.crouch ? 0.3 : 0.6);
    P.eye += ((P.crouch ? 1.0 : 1.65) - P.eye) * Math.min(1, dt * 8);
    const gy = WT.h(P.x, P.z); P.y += (gy - P.y) * Math.min(1, dt * 12);
    // التنفس والمنظار
    if (P.scoped && P.weapon === 'rifle') {
      if (P.holding && P.breathLock <= 0 && P.breath > 0) P.breath -= dt / 4; else P.breath = Math.min(1, P.breath + dt / 5);
      if (P.breath <= 0 && P.breathLock <= 0) { P.breathLock = 2.5; P.breath = 0; }
    } else P.breath = Math.min(1, P.breath + dt / 3);
    if (P.breathLock > 0) P.breathLock -= dt;
    const steady = P.holding && P.breathLock <= 0 && P.breath > 0 ? 0.12 : P.breathLock > 0 ? 2.2 : 1;
    const amp = (P.crouch ? 0.0016 : 0.0034) * (P.moving ? 2.5 : 1) * steady * (P.scoped ? 1 : 0.3);
    sway.x = Math.sin(NOW * 0.9) * Math.cos(NOW * 0.37) * amp; sway.y = Math.sin(NOW * 0.61 + 1) * amp * 1.3;
    $('breath').firstElementChild.style.width = Math.round(P.breath * 100) + '%';
    $('stam').firstElementChild.style.width = Math.round(P.stam * 100) + '%';
    P.recoil *= Math.max(0, 1 - dt * 7); P.cool -= dt;
    if (rifle) rifle.position.z += (-0.36 - rifle.position.z) * Math.min(1, dt * 8);
    const fov = P.scoped ? (P.weapon === 'rifle' ? BASE_FOV / 7 : BASE_FOV / 4) : BASE_FOV;
    if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 12); camera.updateProjectionMatrix(); }
    const bobY = P.moving && !P.scoped ? Math.sin(P.bob) * 0.04 : 0;
    camera.position.set(P.x, P.y + P.eye + bobY, P.z);
    camera.rotation.set(P.pitch + sway.x + P.recoil, P.yaw + sway.y, 0);
    fp.position.set(P.moving ? Math.sin(P.bob * 0.5) * 0.008 : 0, bobY * 0.3, 0);
  }
  function updateAtmos() {
    const j = clamp(WT.f('j', P.x, P.z) * 1.3, 0, 1);
    scene.fog.color.set(ATM.fog).lerp(new T.Color(ATJ.fog), j); scene.background.copy(scene.fog.color);
    hemi.color.set(ATM.hemiSky).lerp(new T.Color(ATJ.hemiSky), j); hemi.groundColor.set(ATM.hemiGround).lerp(new T.Color(ATJ.hemiGround), j);
    scene.fog.near = lerp(55, 35, j); scene.fog.far = lerp(FOG_FAR, FOG_FAR * 0.75, j);
  }
  function updateAnimals(dt) {
    for (const a of ANIMALS) {
      if (a.collected) continue;
      const dx = a.x - P.x, dz = a.z - P.z, d2 = dx * dx + dz * dz;
      if (a.alive) { think(a, dt); a.threatT -= dt; }
      else { // سقوط وانقلاب الجثة
        a.deadT += dt;
        const gy = WT.h(a.x, a.z);
        if (a.falling) { a.vy -= 9.8 * dt; a.y += a.vy * dt; if (a.y <= gy) { a.y = gy; a.falling = false; } }
        else a.y += (gy - a.y) * Math.min(1, dt * 6);
        a.tip = Math.min(1, a.tip + dt * 1.8);
        a.grp.rotation.z = sm(0, 1, a.tip) * PI / 2 * (a.key === 'snake' || a.key === 'scorpion' || a.key === 'lizard' || a.key === 'crocodile' || a.key === 'frog' ? 0.0 : 1);
        if (d2 < (CAR.driving ? 20 : 9) && !a.collected) collect(a);
      }
      if (a.alive && !a.flying && a.state !== 'perch' && a.sp.kind !== 'hyrax') {
        const gy = (a.sp.water && WT.inWater(a.x, a.z)) ? WT.RIVER_Y - 0.25 : WT.h(a.x, a.z);
        a.y += (gy - a.y) * Math.min(1, dt * 10);
      } else if (a.alive && a.sp.kind === 'hyrax' && a.state !== 'hidden') { const gy = a.rock && Math.hypot(a.x - a.rock[0], a.z - a.rock[2]) < a.rock[3] * 0.5 ? a.rock[1] : WT.h(a.x, a.z); a.y += (gy - a.y) * Math.min(1, dt * 6); }
      const lift = a.alive ? 0 : sm(0, 1, a.tip) * a.height * 0.18;
      a.grp.position.set(a.x, a.y + lift, a.z); a.grp.rotation.y = a.h;
      // الظهور والتحريك حسب المسافة
      const vis = d2 < 245 * 245 && !(a.state === 'hidden' && a.alive);
      a.grp.visible = vis;
      if (vis) {
        const st = a.grp.userData.anim;
        if (st) { a.mixT += dt; const every = d2 < 60 * 60 ? 0 : d2 < 140 * 140 ? 0.066 : 0.2; if (a.mixT >= every) { st.mixer.update(a.mixT); a.mixT = 0; } }
      }
    }
  }
  function cullStatic() {
    const cx = camera.position.x, cz = camera.position.z;
    for (const s of STATIC) s.mesh.visible = Math.hypot(s.x - cx, s.z - cz) < s.max + CELL * 0.75;
  }
  function updatePeople(dt) { for (const p of PEOPLE) { const near = Math.hypot(p.x - P.x, p.z - P.z) < 70; p.grp.visible = Math.hypot(p.x - P.x, p.z - P.z) < 240; if (near && p.grp.userData.anim) p.grp.userData.anim.mixer.update(dt); } }
  function updateHUD(dt) {
    drawCompass();
    tgtT -= dt;
    if (tgtT <= 0) {
      tgtT = 0.12;
      const cone = P.scoped ? (P.weapon === 'rifle' ? 0.012 : 0.03) : P.weapon === 'rifle' ? 0.04 : 0.16;
      const a = targetUnder(P.weapon === 'falcon' ? x => !!x.sp.falcon : P.weapon === 'dogs' ? x => !!x.sp.dogs : null, cone, P.scoped ? 450 : P.weapon === 'rifle' ? 120 : 260);
      const el = $('tgt');
      if (a) { const d = Math.hypot(a.x - P.x, a.z - P.z), prot = protectedNow(a.sp); el.textContent = `${a.sp.name} · ${ar(d)} م${prot ? ' · محمي' : ''}`; el.classList.toggle('prot', prot); el.classList.remove('hidden'); }
      else el.classList.add('hidden');
    }
    if (P.scoped) { rangeT -= dt; if (rangeT <= 0) { rangeT = 0.15; const { o, d } = aimRay(), t = terrainHit(o, d, 900); $('range').textContent = t < Infinity ? `المسافة ${ar(t)} م` : 'المسافة —'; } }
    if (!$('mapPanel').classList.contains('hidden')) drawMap();
    const nc = nearCar(); $('bCar').classList.toggle('hidden', !(nc || CAR.driving)); $('bCar').textContent = CAR.driving ? 'انزل' : 'اركب'; $('bCam').classList.toggle('hidden', !CAR.driving);
    if (nc && !isTouch && !CAR.hinted) { CAR.hinted = true; toast('اضغط E عشان تركب السيارة'); } if (!nc) CAR.hinted = false;
    $('bFire').textContent = P.weapon === 'falcon' && FAL.state !== 'glove' ? 'نادِ' : P.weapon === 'dogs' && DOGS.some(d => d.state === 'chase' || d.state === 'hold') ? 'نادِ' : 'أطلق';
  }
  const clock = new T.Clock();
  function loop() {
    const dt = Math.min(clock.getDelta(), 0.08); NOW += dt;
    X.uniforms.uTime.value = NOW; X.tick(NOW, 0);
    if (started) { if (CAR.driving) updateCar(dt); else updatePlayer(dt); updateAnimals(dt); falconUpdate(dt); dogsUpdate(dt); updatePeople(dt); updateHUD(dt); }
    else { P.yaw += dt * 0.05; updatePlayer(0.0001); }
    if (fpFalcon && fpFalcon.visible && fpFalcon.userData.anim) fpFalcon.userData.anim.mixer.update(dt);
    for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.t += dt; p.s.position.addScaledVector(p.v, dt); p.s.scale.setScalar(0.4 + p.t * 1.2); p.s.material.opacity = 0.8 * (1 - p.t / 1.2); if (p.t > 1.2) { scene.remove(p.s); puffs.splice(i, 1); } }
    cullT -= dt; if (cullT <= 0) { cullT = 0.3; cullStatic(); updateAtmos(); }
    // الشمس وظلها يتبعان اللاعب (بخطوات حتى لا يرتجف الظل)
    const sx = Math.round(P.x / 4) * 4, sz = Math.round(P.z / 4) * 4;
    sun.target.position.set(sx, P.y, sz); sun.position.set(sx + SUN_DIR.x * 120, P.y + SUN_DIR.y * 120, sz + SUN_DIR.z * 120);
    sky.position.copy(camera.position);
    updateMarkers(dt);
    stepParticles(dt);
    renderer.render(scene, camera);
    frames++; fpsT += dt; if (fpsT > 1) { window.__fps = frames / fpsT; frames = 0; fpsT = 0; }
    requestAnimationFrame(loop);
  }
  function resize() { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; BASE_FOV = w < h ? 82 : 70; fp.scale.setScalar(w < h ? 0.72 : 1); if (!P.scoped) camera.fov = BASE_FOV; camera.updateProjectionMatrix(); if (P.scoped && P.weapon !== 'rifle') drawBino(); }
  addEventListener('resize', resize); resize();

  function start() {
    started = true; audioInit();
    $('title').classList.add('hidden'); $('hud').classList.remove('hidden'); $('touch').classList.remove('hidden');
    document.body.classList.toggle('touchUI', isTouch); document.body.classList.toggle('desk', !isTouch);
    setWeapon(HASH.w || 'rifle'); updatePoints();
    if (HASH.scope) setScope(true);
    if (HASH.map) openPanel('mapPanel');
    if (!isTouch && !HASH.auto && renderer.domElement.requestPointerLock) renderer.domElement.requestPointerLock();
    toast(isTouch ? 'اسحب يسار الشاشة للمشي ويمينها للنظر' : 'اضغط على الشاشة لتثبيت الفأرة', '', 3500);
  }
  $('startBtn').addEventListener('click', start);

  // واجهة اختبار (للتجربة الآلية)
  window.GAME = { CAR, enterCar, exitCar, setCarView, resetCar, carPose, updateCar: dt => updateCar(dt), stepParticles: dt => stepParticles(dt), sim: (sec, dt) => { dt = dt || 1 / 30; for (let t = 0; t < sec; t += dt) { NOW += dt; updateCar(dt); stepParticles(dt); } }, MARKS, P, ANIMALS, collect, killAnimal, FAL, DOGS, SP, WT, setWeapon, setScope, shoot, falconRelease, dogsSend, recall, start, toast,
    teleport(x, z, deg) { P.x = clamp(x, -330, 330); P.z = clamp(z, -330, 330); P.y = WT.h(P.x, P.z); if (deg != null) P.yaw = -deg * PI / 180; },
    face(a) { P.y = WT.h(P.x, P.z); const v = new T.Vector3(a.x - P.x, a.y + a.height * 0.5 - (P.y + P.eye), a.z - P.z); P.yaw = Math.atan2(-v.x, -v.z); P.pitch = Math.atan2(v.y, Math.hypot(v.x, v.z)); },
    standoff(a, dist) { // يقف على مسافة من الحيوان بخط نظر مكشوف
      for (let i = 0; i < 24; i++) { const an = i / 24 * TAU, x = a.x + Math.sin(an) * dist, z = a.z + Math.cos(an) * dist; if (WT.inWater(x, z)) continue;
        const o = new T.Vector3(x, WT.h(x, z) + 1.0, z), tgt = new T.Vector3(a.x, a.y + a.height * 0.5, a.z), d = tgt.clone().sub(o), L = d.length(); d.normalize();
        if (terrainHit(o, d, L) === Infinity) { this.teleport(x, z); this.face(a); return true; } }
      this.teleport(a.x + dist, a.z); this.face(a); return false; },
    nearest(key) { let b = null, bd = 1e9; for (const a of ANIMALS) if (a.key === key && a.alive) { const d = Math.hypot(a.x - P.x, a.z - P.z); if (d < bd) { bd = d; b = a; } } return b; } };

  (async () => {
    try { await buildWorld(); }
    catch (e) { console.error(e); $('loadTxt').textContent = 'صار خطأ أثناء بناء العالم: ' + e.message; return; }
    $('startBtn').classList.remove('hidden');
    requestAnimationFrame(loop);
    if (HASH.auto) start();
  })();
})();

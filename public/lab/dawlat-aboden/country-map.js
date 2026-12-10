// Aboden Assets — country/country-map.js — خريطة «دولة عبودين»: الأرض والأقاليم والطرق ومواضع كل الأصول.
// كل شي هنا بيانات فقط (بدون رسم)، حتمي من بذرة واحدة، ويشتغل في المتصفح وفي Node للاختبار.
// الإحداثيات بالمتر: x شرق، z جنوب (الشمال = -z). الخريطة 2400×2400 م.
(function (g) {
  'use strict';
  const CM = g.CM = {};
  const HALF = 1200, SIZE = HALF * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const sm = (a, b, t) => { const k = clamp((t - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  // ---------- عشوائية وضجيج حتميان ----------
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const hash2 = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s); return lerp(lerp(a, b, u), lerp(c, d, u), v); }
  function fbm(x, y, s, oct) { let t = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < (oct || 4); i++) { t += a * vnoise(x * f, y * f, s + i * 17); n += a; a *= 0.5; f *= 2.03; } return t / n; }
  CM.noise = fbm; CM.rng = rng;
  const segDist = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = clamp(((px - ax) * dx + (pz - az) * dz) / L2, 0, 1), x = ax + dx * t, z = az + dz * t; return [Math.hypot(px - x, pz - z), t]; };

  // ---------- الأقاليم ----------
  const REGIONS = [
    { id: 'capital', name: 'العاصمة', x: 0, z: 0, r: 430, h: 20, square: 430, desc: 'أبراج ومول وأحياء فلل وشقق وحدائق وملاهي' },
    { id: 'old', name: 'الديرة', x: -640, z: 190, r: 175, h: 23, desc: 'بيوت طين وسوق شعبي ومسجد وسور وبوابة' },
    { id: 'industry', name: 'المدينة الصناعية', x: 640, z: -540, r: 200, h: 17, desc: 'مستودعات وشاحنات ولواري ووايتات' },
    { id: 'camp', name: 'المعسكر', x: -650, z: -650, r: 210, h: 24, desc: 'ثكنات وقيادة وحظائر ومهبط ودبابات وجنود' },
    { id: 'village', name: 'قرية النخيل', x: 300, z: 790, r: 175, h: 13, desc: 'بيوت نجدية ومزارع نخيل وبئر وحلال' },
    { id: 'badia', name: 'البادية', x: 850, z: 380, r: 150, h: 31, desc: 'بيوت شعر وخيام وإبل في النفود' }
  ];
  CM.REGIONS = REGIONS;
  // مسار الوادي (من الجبال غرباً إلى الشرق، يمر شمال القرية)
  const WADI = [[-1180, 760], [-900, 640], [-560, 560], [-200, 600], [120, 640], [420, 620], [760, 700], [1180, 640]];
  CM.WADI = WADI;
  function wadiDist(x, z) { let d = 1e9; for (let i = 0; i < WADI.length - 1; i++) d = Math.min(d, segDist(x, z, WADI[i][0], WADI[i][1], WADI[i + 1][0], WADI[i + 1][1])[0]); return d; }

  // الأرض الخام قبل التسوية: سهل بتموجات، نفود بعروق رملية شرقاً، جبال غرباً وشمالاً، ووادٍ منخفض
  function nafudMask(x, z) { return sm(430, 650, x) * sm(-230, -40, z) * (1 - sm(1000, 1180, z)); }
  function jebelMask(x, z) { return Math.max(sm(-820, -1060, x), sm(-860, -1120, z) * 0.75); }
  function rawH(x, z) {
    let h = 18 + (fbm(x / 420, z / 420, 3, 4) - 0.5) * 14 + (fbm(x / 90, z / 90, 5, 3) - 0.5) * 3;
    const nf = nafudMask(x, z);
    if (nf > 0) { // عروق رملية طويلة باتجاه الريح (شمال غرب ← جنوب شرق) فوقها طعوس
      const u = x * 0.8 + z * 0.6, v = -x * 0.6 + z * 0.8, ridge = Math.pow(Math.abs(Math.sin(v / 46 + fbm(u / 300, v / 300, 9, 3) * 5)), 2.2);
      h += nf * (6 + ridge * 16 + fbm(x / 60, z / 60, 11, 3) * 7);
    }
    const jb = jebelMask(x, z);
    if (jb > 0) { const r = 1 - Math.abs(fbm(x / 160, z / 160, 21, 5) * 2 - 1); h += jb * (30 + Math.pow(r, 2.2) * 150 + fbm(x / 40, z / 40, 23, 3) * 14); }
    const wd = wadiDist(x, z); h -= 7 * (1 - sm(14, 70, wd));
    return h;
  }
  CM.nafudMask = nafudMask; CM.jebelMask = jebelMask; CM.wadiDist = wadiDist;

  // ---------- الطرق ----------
  const nodes = [], edges = [];
  const node = (x, z, o) => { nodes.push(Object.assign({ x, z, id: nodes.length, e: [] }, o || {})); return nodes.length - 1; };
  const edge = (a, b, w, type) => { const e = { id: edges.length, a, b, w, type: type || 'city', lanes: w >= 15 ? 2 : 1 }; edges.push(e); nodes[a].e.push(e.id); nodes[b].e.push(e.id); return e.id; };
  // شبكة العاصمة: خطوط كل 100 م من -400 إلى 400، الشوارع الرئيسية (0 والحلقة) عرضها 16 والباقي 12
  const GL = [-400, -300, -200, -100, 0, 100, 200, 300, 400], GN = {};
  const wideLine = v => v === 0 || Math.abs(v) === 400;
  for (const x of GL) for (const z of GL) GN[x + ',' + z] = node(x, z, { city: true });
  // الملاهي تاخذ أربع كتل (حول التقاطع -100,300) فنشيل الشوارع الداخلية
  const FAIR = { x: -100, z: 300 }, inFair = (ax, az, bx, bz) => (ax === FAIR.x && bx === FAIR.x && Math.min(az, bz) >= FAIR.z - 100 && Math.max(az, bz) <= FAIR.z + 100) || (az === FAIR.z && bz === FAIR.z && Math.min(ax, bx) >= FAIR.x - 100 && Math.max(ax, bx) <= FAIR.x + 100);
  for (const x of GL) for (let k = 0; k < GL.length - 1; k++) {
    if (!inFair(x, GL[k], x, GL[k + 1])) edge(GN[x + ',' + GL[k]], GN[x + ',' + GL[k + 1]], wideLine(x) ? 16 : 12);
    if (!inFair(GL[k], x, GL[k + 1], x)) edge(GN[GL[k] + ',' + x], GN[GL[k + 1] + ',' + x], wideLine(x) ? 16 : 12); }
  for (const n of nodes) if (n.city && n.e.length === 4 && (wideLine(n.x) || wideLine(n.z)) && !(Math.abs(n.x) === 400 && Math.abs(n.z) === 400)) n.light = true;
  // طريق بمنحنى ناعم يمر بنقاط تحكم (Catmull-Rom) ويتقسّم عقداً كل ~28 م
  function polyRoad(startNode, pts, w, type, endNode) {
    const P = [[nodes[startNode].x, nodes[startNode].z]].concat(pts), out = [];
    for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)], L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), n = Math.max(1, Math.round(L / 28));
      for (let k = (i ? 1 : 1); k <= n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); } }
    let prev = startNode; const ids = [startNode];
    out.forEach((p, i) => { const last = i === out.length - 1; const id = last && endNode != null ? endNode : node(p[0], p[1], { hw: true }); edge(prev, id, w, type); ids.push(id); prev = id; });
    return ids;
  }
  const local = {};
  // الديرة: شارع رئيسي شرق-غرب يدخل من البوابة الشرقية، وشارع السوق شمال-جنوب
  const R = id => REGIONS.find(r => r.id === id);
  { const c = R('old'); local.oldE = node(c.x + 120, c.z); local.oldC = node(c.x, c.z); local.oldW = node(c.x - 110, c.z); local.oldN = node(c.x, c.z - 105); local.oldS = node(c.x, c.z + 105);
    edge(local.oldE, local.oldC, 10, 'local'); edge(local.oldC, local.oldW, 10, 'local'); edge(local.oldN, local.oldC, 9, 'local'); edge(local.oldC, local.oldS, 9, 'local'); }
  // الصناعية: شبكة 3×3 كل 100 م
  { const c = R('industry'), IN = {}; for (const a of [-100, 0, 100]) for (const b of [-100, 0, 100]) IN[a + ',' + b] = node(c.x + a, c.z + b, { city: true });
    for (const a of [-100, 0, 100]) for (const [b0, b1] of [[-100, 0], [0, 100]]) { edge(IN[a + ',' + b0], IN[a + ',' + b1], 12, 'city'); edge(IN[b0 + ',' + a], IN[b1 + ',' + a], 12, 'city'); }
    local.indNW = IN['-100,-100']; local.indW = IN['-100,0']; local.indN = IN['0,-100']; local.indSW = IN['-100,100']; }
  // المعسكر: بوابة شمالية شرقية وطريق حلقي داخلي
  { const c = R('camp'), K = [[-90, -90], [90, -90], [90, 90], [-90, 90]].map(([a, b]) => node(c.x + a, c.z + b, { camp: true }));
    for (let i = 0; i < 4; i++) edge(K[i], K[(i + 1) % 4], 10, 'local');
    local.campGate = node(c.x + 215, c.z - 60); edge(local.campGate, K[1], 10, 'local'); local.campNE = K[1]; } // البوابة خارج السور الشرقي
  // القرية: شارع رئيسي
  { const c = R('village'); local.vilN = node(c.x - 20, c.z - 110); local.vilC = node(c.x, c.z); local.vilS = node(c.x + 30, c.z + 110); local.vilE = node(c.x + 120, c.z + 10);
    edge(local.vilN, local.vilC, 10, 'local'); edge(local.vilC, local.vilS, 10, 'local'); edge(local.vilC, local.vilE, 8, 'local'); }
  // البادية: درب ترابي ينتهي بالمخيم
  { const c = R('badia'); local.badC = node(c.x - 70, c.z + 40); } // نهاية الدرب قبل المخيم
  // الطرق السريعة بين المدن (4 مسارات)
  polyRoad(GN['-400,0'], [[-470, 60], [-520, 150]], 16, 'hw', local.oldE);
  polyRoad(GN['-400,-400'], [[-415, -480], [-420, -600]], 16, 'hw', local.campGate);
  polyRoad(GN['400,-400'], [[470, -440], [520, -480]], 16, 'hw', local.indNW);
  polyRoad(GN['0,400'], [[60, 500], [150, 600], [250, 660]], 16, 'hw', local.vilN);
  polyRoad(local.oldS, [[-640, 380], [-520, 520], [-300, 640], [-80, 700], [120, 720]], 12, 'hw', local.vilC);
  polyRoad(GN['400,200'], [[520, 250], [640, 300], [760, 350]], 8, 'dirt', local.badC);
  polyRoad(local.indSW, [[480, -320], [430, -250]], 12, 'hw', GN['400,-200']);
  CM.nodes = nodes; CM.edges = edges;

  // ---------- الارتفاع النهائي: تسوية الأقاليم والطرق ----------
  // شبكة ارتفاعات كل 4 م (601×601) تُحسب مرة: الأرض الخام ← تسوية الأقاليم ← تسوية مسار الطرق
  const STEP = 4, NG = SIZE / STEP + 1, HG = new Float32Array(NG * NG);
  const regionBlend = (x, z, h) => { for (const r of REGIONS) { const d = r.square ? Math.max(Math.abs(x - r.x), Math.abs(z - r.z)) : Math.hypot(x - r.x, z - r.z); const k = 1 - sm(r.r, r.r + 90, d); if (k > 0) h = lerp(h, r.h + (r.id === 'badia' ? (rawH(x, z) - r.h) * 0.25 : 0), k); } return h; };
  const preH = (x, z) => regionBlend(x, z, rawH(x, z));
  // ارتفاع كل عقدة طريق، ثم متوسط مع الجيران عشان الطريق يكون ناعماً
  for (const n of nodes) n.y = preH(n.x, n.z);
  for (let it = 0; it < 6; it++) for (const n of nodes) { if (n.city) continue; let s = n.y * 2, c = 2; for (const ei of n.e) { const e = edges[ei], o = nodes[e.a === n.id ? e.b : e.a]; s += o.y; c++; } n.yy = s / c; }
  for (const n of nodes) if (n.yy != null) { n.y = n.yy; delete n.yy; }
  // شبكة تسريع للطرق (خلايا 50 م)
  const EG = {}, EGS = 50;
  for (const e of edges) { const A = nodes[e.a], B = nodes[e.b], pad = e.w / 2 + 24;
    for (let i = Math.floor((Math.min(A.x, B.x) - pad) / EGS); i <= Math.floor((Math.max(A.x, B.x) + pad) / EGS); i++)
      for (let j = Math.floor((Math.min(A.z, B.z) - pad) / EGS); j <= Math.floor((Math.max(A.z, B.z) + pad) / EGS); j++) (EG[i + ',' + j] = EG[i + ',' + j] || []).push(e.id); }
  function nearRoad(x, z) { // أقرب طريق: { d، e، t، y }
    const L = EG[Math.floor(x / EGS) + ',' + Math.floor(z / EGS)]; if (!L) return null; let best = null;
    for (const ei of L) { const e = edges[ei], A = nodes[e.a], B = nodes[e.b], [d, t] = segDist(x, z, A.x, A.z, B.x, B.z); if (!best || d - e.w / 2 < best.d - best.e.w / 2) best = { d, e, t, y: lerp(A.y, B.y, t) }; }
    return best;
  }
  CM.nearRoad = nearRoad;
  for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) {
    const x = -HALF + i * STEP, z = -HALF + j * STEP; let h = preH(x, z);
    const r = nearRoad(x, z); if (r) { const k = 1 - sm(r.e.w / 2 + 1, r.e.w / 2 + 22, r.d); if (k > 0) h = lerp(h, r.y - 0.02, k); }
    HG[j * NG + i] = h;
  }
  function H(x, z) { const fx = clamp((x + HALF) / STEP, 0, NG - 1.001), fz = clamp((z + HALF) / STEP, 0, NG - 1.001), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const a = HG[j * NG + i], b = HG[j * NG + i + 1], c = HG[(j + 1) * NG + i], d = HG[(j + 1) * NG + i + 1]; return lerp(lerp(a, b, u), lerp(c, d, u), v); }
  CM.h = H; CM.HALF = HALF; CM.SIZE = SIZE;
  function regionAt(x, z) { for (const r of REGIONS) { const d = r.square ? Math.max(Math.abs(x - r.x), Math.abs(z - r.z)) : Math.hypot(x - r.x, z - r.z); if (d < r.r + 30) return r; } return null; }
  CM.regionAt = regionAt;
  // نوع الأرض: city | town | nafud | jebel | wadi | plain
  CM.biome = (x, z) => { const r = regionAt(x, z); if (r) return r.id === 'badia' ? 'nafud' : r.id === 'capital' || r.id === 'industry' || r.id === 'camp' ? 'city' : 'town';
    if (wadiDist(x, z) < 45) return 'wadi'; if (jebelMask(x, z) > 0.45) return 'jebel'; if (nafudMask(x, z) > 0.5) return 'nafud'; return 'plain'; };
  CM.areaName = (x, z) => { const r = regionAt(x, z); if (r) return r.name; const b = CM.biome(x, z); return { wadi: 'وادي الطلح', jebel: 'جبال الغرب', nafud: 'النفود', plain: 'السهل' }[b] || ''; };

  // ---------- مواضع الأصول ----------
  // كل عنصر: { id، over، x، z، rot، s، tag } — rot: اتجاه واجهة الأصل (+z المحلي) بالراديان
  const PL = [], PARKED = [], PEDZ = [], HERDS = [], PLATES = [], LAMPS = [], SPECIAL = [];
  const R0 = rng(20261115);
  // ---------- منع التداخل: بصمة كل أصل (country-foot.js، يولّدها tools/country-audit.js) وشبكة إشغال ----------
  const FOOT = g.CM_FOOT || {};
  const TRUNK = { kit_tree: 0.35, palm: 0.4, talh: 0.45, sidr: 0.45, athl: 0.45, kit_park_planter: 1.15, rocks: 0.9 }; // الشجر: الجذع أو الحوض فقط
  const OCC = {}, OS = 20; let CONFLICTS = 0;
  function fp(id, x, z, rot, s) {
    s = s || 1; rot = rot || 0;
    if (TRUNK[id]) { const h = TRUNK[id] * s; return { x, z, hx: h, hz: h, rot: 0, id }; }
    const f = FOOT[id]; if (!f) return null;
    const hx = Math.max(0.1, (f[1] - f[0]) / 2 * s - 0.08), hz = Math.max(0.1, (f[3] - f[2]) / 2 * s - 0.08), ox = (f[1] + f[0]) / 2 * s, oz = (f[3] + f[2]) / 2 * s, c = Math.cos(rot), sn = Math.sin(rot);
    return { x: x + ox * c + oz * sn, z: z - ox * sn + oz * c, hx, hz, rot, id };
  }
  function obbPen(a, b) { // عمق التداخل بين مستطيلين مدوّرين (SAT)، 0 = لا تداخل
    const A = [[Math.cos(a.rot), -Math.sin(a.rot)], [Math.sin(a.rot), Math.cos(a.rot)]], B = [[Math.cos(b.rot), -Math.sin(b.rot)], [Math.sin(b.rot), Math.cos(b.rot)]], dx = b.x - a.x, dz = b.z - a.z; let m = 1e9;
    for (const n of [A[0], A[1], B[0], B[1]]) { const ra = a.hx * Math.abs(A[0][0] * n[0] + A[0][1] * n[1]) + a.hz * Math.abs(A[1][0] * n[0] + A[1][1] * n[1]), rb = b.hx * Math.abs(B[0][0] * n[0] + B[0][1] * n[1]) + b.hz * Math.abs(B[1][0] * n[0] + B[1][1] * n[1]), pen = ra + rb - Math.abs(dx * n[0] + dz * n[1]); if (pen <= 0) return 0; if (pen < m) m = pen; }
    return m;
  }
  CM.obbPen = obbPen;
  const occCells = (o, cb) => { const r = Math.hypot(o.hx, o.hz); for (let i = Math.floor((o.x - r) / OS); i <= Math.floor((o.x + r) / OS); i++) for (let j = Math.floor((o.z - r) / OS); j <= Math.floor((o.z + r) / OS); j++) cb(i + ',' + j); };
  const occAdd = (o, kind) => { o.kind = kind; occCells(o, k => (OCC[k] = OCC[k] || []).push(o)); };
  function occHit(o, ignore) { let hit = false; occCells(o, k => { if (hit) return; const L = OCC[k]; if (L) for (const q of L) { if (ignore && ignore(q)) continue; if (obbPen(o, q) > 0.04) { hit = true; return; } } }); return hit; }
  function onRoad(o, m) { const c = Math.cos(o.rot), sn = Math.sin(o.rot); for (const [u, v] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const lx = u * o.hx, lz = v * o.hz, x = o.x + lx * c + lz * sn, z = o.z - lx * sn + lz * c, r = nearRoad(x, z); if (r && r.d < r.e.w / 2 + m) return true; } return false; }
  const GATE_RE = /tower|gate|guard|checkpoint/;
  const SOLID = { bld: 1, mud: 1, wall: 1, prop: 1, tree: 1, palm: 1, gate: 1, wreck: 1 };
  const fits = (id, x, z, rot, s, m) => { const o = fp(id, x, z, rot, s); return !o || (!occHit(o) && !onRoad(o, m == null ? 0.3 : m)); };
  // put يرجع false إذا ما انحط (الأغراض والشجر تُترك إذا تتداخل، والأسوار تنفتح فيها فتحة للطريق)
  const put = (id, x, z, rot, over, s, tag) => {
    if (SOLID[tag]) { const o = fp(id, x, z, rot, s);
      if (o) { const soft = tag === 'prop' || tag === 'tree' || tag === 'palm';
        const ign = tag === 'wall' ? q => q.kind === 'wall' || q.kind === 'gate' || GATE_RE.test(q.id) : GATE_RE.test(id) || tag === 'gate' ? q => q.kind === 'wall' : null;
        const hit = occHit(o, ign), road = tag !== 'gate' && onRoad(o, soft ? 0.3 : 0);
        if (hit || road) { if (soft || tag === 'wall') return false; CONFLICTS++; if (g.CM_DEBUG) console.warn('conflict', id, x.toFixed(1), z.toFixed(1), hit ? 'hit' : 'road'); }
        occAdd(o, tag); } }
    PL.push({ id, x, z, rot: rot || 0, over: over || {}, s: s || 1, tag: tag || '' }); return true;
  };
  // محاولة وضع أصل في مكان عشوائي من مولّد مواقع حتى ينجح
  const tryPut = (n, gen, id, tag) => { for (let t = 0; t < n; t++) { const [x, z, rot, over, s] = gen(); if (fits(id, x, z, rot, s, tag === 'mud' || tag === 'bld' ? 1.5 : 0.3)) { put(id, x, z, rot, over, s, tag); return true; } } return false; };
  const pick = (r, arr) => arr[Math.floor(r() * arr.length) % arr.length];
  const face = (fx, fz) => Math.atan2(fx, fz); // دوران يخلّي +z المحلي يطالع الاتجاه (fx,fz)
  const roadFree = (x, z, m) => { const r = nearRoad(x, z); return !r || r.d > r.e.w / 2 + (m || 2); };

  // ----- العاصمة -----
  const DIST = [
    'VVHHHHVV',
    'VAAKSAAV',
    'HATTTMAH',
    'HSTQTCSH',
    'HSTTTPAH',
    'HAASGAAH',
    'VVFFHKVV',
    'VVFFHHVV'];
  const lineW = v => wideLine(v) ? 16 : 12;
  const CARS_CITY = [['kit_sedan', { color: 'white' }], ['kit_sedan', { color: 'silver' }], ['kit_sedan', { color: 'black' }], ['kit_suv', { color: 'white' }], ['kit_suv', { color: 'sandstone' }], ['jeep', { color: 'white' }], ['jeep', { color: 'champagne' }], ['pickup', { color: 'white' }], ['kit_sedan', { color: 'red', body: 'hatch' }], ['kit_van', { color: 'white' }], ['kit_sedan', { color: 'navy' }], ['kit_pickup', { color: 'grey' }]];
  // سيارة واقفة: تتزحزح شوي جنب أو قدام إذا مكانها مشغول، وإذا ما لقت مكان ما تنحط
  const park = (x, z, rot, list, r) => { const [id, over] = pick(r, list || CARS_CITY), c = Math.cos(rot), sn = Math.sin(rot);
    for (const [u, v] of [[0, 0], [1.5, 0], [-1.5, 0], [0, 2], [0, -2], [3, 0], [-3, 0], [0, 4], [0, -4]]) { const px = x + u * c + v * sn, pz = z - u * sn + v * c, o = fp(id, px, pz, rot, 1);
      if (o && (occHit(o) || onRoad(o, 0.2))) continue; if (o) occAdd(o, 'car'); PARKED.push({ id, over: Object.assign({ seed: Math.floor(r() * 1e6) }, over), x: px, z: pz, rot }); return true; }
    return false; };
  // إشارات المرور (يركّبها المحرك عند زوايا التقاطع) تحجز مكانها
  for (const n of nodes) if (n.light) for (const [a, b] of [[9, 9], [-9, -9], [9, -9], [-9, 9]]) occAdd({ x: n.x + a, z: n.z + b, hx: 0.3, hz: 0.3, rot: 0, id: 'light' }, 'prop');
  for (let bj = 0; bj < 8; bj++) for (let bi = 0; bi < 8; bi++) {
    const code = DIST[bj][bi], xa = GL[bi], xb = GL[bi + 1], za = GL[bj], zb = GL[bj + 1];
    const x0 = xa + lineW(xa) / 2, x1 = xb - lineW(xb) / 2, z0 = za + lineW(za) / 2, z1 = zb - lineW(zb) / 2; // حدود الرصيف
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, W = x1 - x0, D = z1 - z0, r = rng(1000 + bj * 8 + bi);
    if (code === 'F') { if (bi === 2 && bj === 6) PLATES.push({ x0, x1: GL[4] - 8, z0, z1: GL[8] - 8, kind: 'fair' }); }
    else PLATES.push({ x0, x1, z0, z1, kind: code === 'K' || code === 'P' ? 'park' : 'pave' });
    const ix0 = x0 + 5, ix1 = x1 - 5, iz0 = z0 + 5, iz1 = z1 - 5; // داخل الرصيف
    // أقرب ضلع للمركز يحدد واجهة المبنى
    const facing = (x, z) => { const d = [[x - ix0, -1, 0], [ix1 - x, 1, 0], [z - iz0, 0, -1], [iz1 - z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; return face(d[1], d[2]); };
    const CH = { plaster: 1, sandstone: 1, white: 1, concrete: 1 };
    if (code === 'V') { // 4 فلل بأسوار، وسيارة قدام أغلبها
      // كل فيلا في قطعة 34×34 بسور من أربع جهات (البوابة على الشارع)، وفناء أمامي فيه السيارة
      for (const [a, b] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
        const x = lerp(x0, x1, a), z = lerp(z0, z1, b), s = b < 0.5 ? -1 : 1, rot = face(0, s), col = pick(r, Object.keys(CH)), acc = pick(r, ['wood', 'grey', 'brown', 'navy', 'teal', 'sandstone']), HW = 17, SEG = 34 / 3;
        put('kit_villa', x, z - s * 3, rot, { color: col, accent: acc, wall: false, floors: r() < 0.6 ? 2 : 1, width: 13 + Math.round(r() * 3), depth: 11 + Math.round(r() * 2), seed: Math.floor(r() * 1e5) }, 1, 'bld');
        for (let k = -1; k <= 1; k++) { put('kit_compound_wall', x + k * SEG, z + s * HW, rot, { length: SEG, gate: k === 0 ? 'both' : 'none', color: col }, 1, 'wall'); put('kit_compound_wall', x + k * SEG, z - s * HW, rot, { length: SEG, gate: 'none', color: col }, 1, 'wall');
          for (const sx of [-1, 1]) put('kit_compound_wall', x + sx * HW, z + k * SEG, face(1, 0), { length: SEG, gate: 'none', color: col }, 1, 'wall'); }
        if (r() < 0.8) park(x + 7, z + s * 12.5, rot + (r() < 0.5 ? 0 : Math.PI), null, r);
      }
    } else if (code === 'H') { // 9 بيوت صغيرة
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { if (a === 1 && b === 1) { put('kit_tree', cx, cz, 0, {}, 1.4, 'tree'); continue; }
        const x = lerp(ix0 + 7, ix1 - 7, a / 2), z = lerp(iz0 + 7, iz1 - 7, b / 2);
        put('kit_house', x, z, facing(x, z), { color: pick(r, ['plaster', 'sandstone', 'white', '#e9c7a0']), roofColor: pick(r, ['roofRed', 'roofGrey', 'white']), floors: r() < 0.5 ? 2 : 1, seed: Math.floor(r() * 1e5) }, 1, 'bld');
        }
    } else if (code === 'A') { // 4 عمائر شقق بمحلات أرضية
      for (const [a, b] of [[0.28, 0.27], [0.72, 0.27], [0.28, 0.73], [0.72, 0.73]]) { const x = lerp(x0, x1, a), z = lerp(z0, z1, b);
        put('kit_apartment', x, z, b < 0.5 ? face(0, -1) : face(0, 1), { floors: 3 + Math.floor(r() * 4), color: pick(r, ['plaster', 'sandstone', 'white', 'concrete']), shops: r() < 0.6, seed: Math.floor(r() * 1e5) }, 1, 'bld'); }
      for (let k = 0; k < 6; k++) park(lerp(ix0, ix1, 0.1 + 0.16 * k), cz, face(1, 0), null, r);
    } else if (code === 'T') { // أبراج مكاتب وساحة
      const n = r() < 0.5 ? 2 : 3;
      for (let k = 0; k < n; k++) { const x = n === 2 ? lerp(x0, x1, 0.3 + 0.4 * k) : lerp(x0, x1, [0.27, 0.73, 0.5][k]), z = n === 2 ? lerp(z0, z1, k ? 0.68 : 0.32) : lerp(z0, z1, [0.3, 0.3, 0.72][k]);
        put('kit_office_tower', x, z, facing(x, z), { floors: 10 + Math.floor(r() * 16), glass: pick(r, ['glassDark', 'glass', '#5a8f7a', '#8a7a5a']), crown: r() < 0.5, seed: Math.floor(r() * 1e5) }, 1, 'bld'); }
      put('kit_tree', cx - 14, cz + 2, 0, {}, 1.3, 'tree'); put('kit_tree', cx + 14, cz - 2, 0, {}, 1.3, 'tree'); put('kit_bench', cx, cz + 6, 0, {}, 1, 'prop');
    } else if (code === 'Q') { // الجامع الكبير وساحته
      put('kit_mosque_modern', cx, cz - 6, face(0, 1), { seed: 3 }, 1.6, 'bld');
      for (const [a, b] of [[-30, 28], [30, 28], [-30, -32], [30, -32]]) put('palm', cx + a, cz + b, r() * 6, { height: 8, fronds: 14, bunches: 2 }, 1, 'palm');
      put('kit_park_fountain', cx, cz + 26, 0, {}, 1.2, 'prop');
    } else if (code === 'M') { put('kit_mall_building', cx, cz - 4, face(0, 1), { seed: 2 }, 0.7, 'bld'); }
    else if (code === 'C') { put('kit_parking_lot', cx, cz, face(1, 0), { seed: 2 }, 1, 'flat');
      for (let row = 0; row < 4; row++) for (let k = 0; k < 7; k++) if (r() < 0.6) park(cx - 30 + k * 10 + (r() - 0.5), cz - 18 + row * 12, row % 2 ? 0 : Math.PI, null, r); }
    else if (code === 'S') { // محلات على الشارع ومواقف أمامها
      const kinds = ['grocery', 'cafe', 'pharmacy', 'barber', 'bakery', 'restaurant'];
      for (let k = 0; k < 6; k++) { put('kit_shop', lerp(ix0 + 5, ix1 - 5, k / 5), iz0 + 4, face(0, -1), { kind: kinds[k], color: pick(r, ['plaster', 'sandstone', 'white']) }, 1, 'bld');
        put('kit_shop', lerp(ix0 + 5, ix1 - 5, k / 5), iz1 - 4, face(0, 1), { kind: kinds[(k + 3) % 6], color: pick(r, ['plaster', 'sandstone', 'white']) }, 1, 'bld'); }
      for (let k = 0; k < 8; k++) if (r() < 0.75) park(lerp(ix0 + 4, ix1 - 4, k / 7), cz + (k % 2 ? 6 : -6), face(0, k % 2 ? 1 : -1), null, r);
      put('kit_bus_stop', x0 + 3, cz, face(-1, 0), {}, 1, 'prop');
    } else if (code === 'G') { put('kit_gas_station', cx, cz, face(0, 1), { seed: 7 }, 1, 'bld'); for (let k = 0; k < 3; k++) park(cx - 10 + k * 10, cz + 4, face(0, 1), null, r); }
    else if (code === 'K' || code === 'P') { // حديقة حي
      put('kit_walkway', cx, cz, 0, { seed: bi * 9 + bj }, 1.6, 'flat');
      put('kit_park_fountain', cx, cz, 0, {}, 1.3, 'prop');
      if (code === 'K') { put('kit_sports_court', cx + 26, cz, face(1, 0), {}, 1, 'prop'); put('kit_kids_area', cx - 26, cz + 20, 0, {}, 1, 'prop'); }
      else { put('kit_lawn', cx - 24, cz - 22, 0, {}, 1.4, 'flat'); put('kit_lawn', cx + 24, cz + 22, 0, {}, 1.4, 'flat'); put('kit_playground', cx + 24, cz - 24, 0, {}, 1.2, 'prop'); }
      for (const [a, b] of [[-22, -28], [22, 28], [-34, 10], [34, -10]]) put('kit_park_shade', cx + a, cz + b, face(-a, -b), {}, 1, 'prop');
      for (let k = 0; k < 10; k++) { const a = r() * 6.283, d = 30 + r() * 6; put('kit_tree', cx + Math.cos(a) * d, cz + Math.sin(a) * d, r() * 6, {}, 1.2 + r() * 0.5, 'tree'); }
      for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; put('kit_bench', cx + Math.cos(a) * 12, cz + Math.sin(a) * 12, face(-Math.cos(a), -Math.sin(a)), {}, 1, 'prop'); }
      PEDZ.push({ x: cx, z: cz, r: 34, kind: 'park', n: 8 });
    } else if (code === 'F' && bi === 2 && (bj === 6)) { // الملاهي: كتلة 2×2 (نرسمها مرة من الركن)
      const fx = xb, fz = zb; // مركز التقاء الكتل الأربع
      SPECIAL.push({ id: 'kit_ferris_wheel', x: fx - 40, z: fz - 40, rot: face(0, 1), over: {} }, { id: 'kit_carousel', x: fx + 40, z: fz - 42, rot: 0, over: {} },
        { id: 'kit_coaster', x: fx - 34, z: fz + 40, rot: 0, over: {} }, { id: 'kit_drop_tower', x: fx + 46, z: fz + 46, rot: 0, over: {} },
        { id: 'kit_teacups', x: fx + 20, z: fz + 14, rot: 0, over: {} }, { id: 'kit_pirate_ship', x: fx + 26, z: fz - 14, rot: face(1, 0), over: {} }, { id: 'kit_bumper_cars', x: fx - 18, z: fz + 6, rot: 0, over: {} });
      for (const sp of SPECIAL) { const o = fp(sp.id, sp.x, sp.z, sp.rot, 1); if (o) occAdd(o, 'bld'); }
      put('kit_park_gate', fx, zb - 100 + lineW(za) / 2 + 3, face(0, -1), {}, 1.2, 'gate');
      for (let k = 0; k < 6; k++) put('kit_food_stall', fx - 30 + k * 12, fz - 70, face(0, 1), { seed: k }, 1, 'prop');
      for (let k = 0; k < 4; k++) put('kit_game_booth', fx + 60, fz - 20 + k * 12, face(-1, 0), { seed: k }, 1, 'prop');
      PEDZ.push({ x: fx, z: fz, r: 70, kind: 'fair', n: 16 });
    }
    // آخر شي بالكتلة: أعمدة الإنارة كل ~33 م، وشجر الشوارع بينها (نخيل بأحواض على الشوارع الكبيرة)، والملاهي بدون حوافها الداخلية
    const inner = (v, axis) => code === 'F' && (axis === 'x' ? v === FAIR.x : v === FAIR.z);
    const SIDES = [[za, 'z', t => [lerp(x0, x1, t), z0], Math.PI, 0, 1], [zb, 'z', t => [lerp(x0, x1, t), z1], 0, 0, -1], [xa, 'x', t => [x0, lerp(z0, z1, t)], -Math.PI / 2, 1, 0], [xb, 'x', t => [x1, lerp(z0, z1, t)], Math.PI / 2, -1, 0]];
    for (const [line, axis, at, lrot, ix, iz] of SIDES) { if (inner(line, axis)) continue;
      for (let t = 0.17; t < 1; t += 0.33) { const [x, z] = at(t), lx = x + ix * 1, lz = z + iz * 1; if (code === 'F' && occHit({ x: lx, z: lz, hx: 0.3, hz: 0.3, rot: 0 })) continue; LAMPS.push([lx, lz, lrot]); occAdd({ x: lx, z: lz, hx: 0.25, hz: 0.25, rot: 0, id: 'lamp' }, 'prop'); }
      for (let t = 0.33; t < 0.9; t += 0.33) { const [x, z] = at(t), wide = wideLine(line); put(wide ? 'kit_park_planter' : 'kit_tree', x + ix * 2.6, z + iz * 2.6, r() * 6, wide ? { kind: 'date', height: 5, ring: true } : {}, wide ? 0.8 : 1.1, 'tree'); } }
  }
  // الشوارع: ناس على الأرصفة، وإشارات وإنارة
  PEDZ.push({ x: 0, z: 0, r: 420, kind: 'city', n: 30 });
  // ----- الديرة -----
  { const c = R('old'), r = rng(77);
    // سور مربع ببوابة شرقية وأبراج بالأركان
    const S = 135;
    put('gate', c.x + S, c.z, face(1, 0), { open: 1 }, 1.25, 'gate');
    for (const [a, b] of [[-S, -S], [S, -S], [S, S], [-S, S]]) put('tower', c.x + a, c.z + b, 0, { height: 9 }, 1, 'bld');
    for (const [ax, az, bx, bz] of [[-S, -S, S, -S], [S, S, -S, S], [-S, S, -S, -S], [S, -S, S, S]]) { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 8);
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; put('sur', c.x + lerp(ax, bx, t), c.z + lerp(az, bz, t), Math.atan2(bx - ax, bz - az) + Math.PI / 2, { length: 8, crenels: true, worn: 0.3 }, 1, 'wall'); } } // اللي على طريق ينترك (فتحة)
    put('mosque', c.x - 40, c.z - 40, face(0, 1), { minaret: true, seed: 5 }, 1, 'bld');
    // بيوت الطين على الأزقة
    // السوق أولاً (يحجز جنبتي شارعه)، بعدين البيوت حوله
    const goods = ['dates', 'spices', 'fruit', 'pottery', 'brass', 'cloth'], roofs = ['palm', 'red', 'green', 'blue'];
    for (let k = 0; k < 9; k++) for (const sd of [-1, 1]) { const z = c.z - 92 + k * 10 + (k > 4 ? 14 : 0); if (Math.abs(z - c.z) < 10) continue; // تقاطع الشارع الرئيسي
      if (k % 3 === 2) put('shop', c.x + sd * 12, z, face(-sd, 0), { goods: pick(r, ['spices', 'grain']), roof: pick(r, roofs) }, 1, 'bld');
      else put('kiosk', c.x + sd * 9.5, z, face(-sd, 0), { goods: goods[(k + (sd > 0 ? 3 : 0)) % 6], roof: pick(r, roofs), seed: k }, 1, 'bld'); }
    for (let i = 0; i < 46; i++) tryPut(30, () => { const x = c.x + (r() - 0.5) * 240, z = c.z + (r() - 0.5) * 240, sideX = Math.abs(x - c.x) >= Math.abs(z - c.z);
      return [x, z, face(sideX ? Math.sign(c.x - x) : 0, sideX ? 0 : Math.sign(c.z - z)), { floors: r() < 0.4 ? 2 : 1, tower: r() < 0.15, worn: 0.2 + r() * 0.4, seed: Math.floor(r() * 1e5) }, 1]; }, 'najdi_house', 'mud');
    for (let k = 0; k < 10; k++) tryPut(10, () => [c.x + (r() < 0.5 ? -6.5 : 6.5), c.z - 90 + r() * 180, r() * 6, { goods: pick(r, ['dates', 'oranges', 'lemons', 'spice_red', 'rice', 'coffee']) }, 1], pick(r, ['sack', 'basket', 'crate']), 'prop');
    // فوانيس على أعمدة في السوق والشارع الرئيسي (تضوي بالليل)
    for (let k = 0; k < 10; k++) { const z = c.z - 95 + k * 21; put('lantern', c.x + 13, z, 0, { mount: 'pole', lit: true }, 1.3, 'prop'); LAMPS.push([c.x + 13, z, 0, 2.6, 0]); }
    for (let k = 0; k < 6; k++) { const x = c.x + 20 + k * 18; put('lantern', x, c.z + 8, 0, { mount: 'pole', lit: true }, 1.3, 'prop'); LAMPS.push([x, c.z + 8, 0, 2.6, 0]); }
    put('cart', c.x + 4, c.z + 60, 0, { animal: 'donkey', load: 'dates' }, 1, 'prop'); put('well', c.x + 30, c.z + 30, 0, {}, 1, 'prop'); put('well', c.x - 70, c.z + 60, 0, {}, 1, 'prop');
    for (let k = 0; k < 18; k++) { const a = r() * 6.283, d = 150 + r() * 30; put('palm', c.x + Math.cos(a) * d, c.z + Math.sin(a) * d, r() * 6, { height: 6 + r() * 5, fronds: 14, bunches: r() < 0.5 ? 2 : 0 }, 1, 'palm'); }
    for (let k = 0; k < 8; k++) park(c.x + 30 + k * 8, c.z + 12, face(0, 1), [['pickup', { color: 'white', dirt: 0.4 }], ['pickup', { color: 'beige', dirt: 0.5 }], ['jeep', { color: 'white', dirt: 0.3 }], ['lorry', { color: 'blue', load: 'sacks' }]], r);
    PEDZ.push({ x: c.x, z: c.z - 40, r: 70, kind: 'souq', n: 22, path: [[c.x, c.z - 100], [c.x, c.z + 100]] }, { x: c.x, z: c.z, r: 130, kind: 'old', n: 10 });
    HERDS.push({ sp: 'donkey', x: c.x + 60, z: c.z + 80, r: 12, n: 2 }); }
  // ----- المدينة الصناعية -----
  { const c = R('industry'), r = rng(88);
    for (const [a, b] of [[-50, -50], [50, -50], [-50, 50], [50, 50]]) for (const [u, v] of [[-22, -22], [22, -22], [-22, 22], [22, 22]]) { const x = c.x + a + u, z = c.z + b + v;
      put('kit_warehouse', x, z, face(0, v < 0 ? -1 : 1), { seed: Math.floor(r() * 1e4) }, 1, 'bld'); }
    put('mil_fuel_depot', c.x + 150, c.z - 60, 0, {}, 1, 'bld'); put('mil_fuel_depot', c.x + 150, c.z + 10, 0, {}, 1, 'bld');
    for (let k = 0; k < 40; k++) tryPut(15, () => [c.x + (r() - 0.5) * 190, c.z + (r() - 0.5) * 190, r() * 6, {}, 1], pick(r, ['kit_pallet', 'kit_barrel', 'kit_crate', 'kit_dumpster']), 'prop');
    const TR = [['lorry', { color: 'red', load: 'crates' }], ['lorry', { color: 'green', load: 'hay' }], ['wayt', { color: 'white', band: 'blue' }], ['wayt', { color: 'white', band: 'green' }], ['kit_truck', { color: 'white' }], ['pickup', { color: 'white', load: 'water' }], ['kit_van', { color: 'white' }]];
    for (let k = 0; k < 24; k++) park(c.x + (r() - 0.5) * 180, c.z + (r() - 0.5) * 180, r() * 6.283, TR, r);
    for (let k = 0; k < 14; k++) put('kit_power_pole', c.x - 130 + k * 30, c.z - 130, face(0, 1), {}, 1, 'prop');
    PEDZ.push({ x: c.x, z: c.z, r: 110, kind: 'industry', n: 10 }); }
  // ----- المعسكر -----
  { const c = R('camp'), r = rng(99), S = 175;
    for (const [ax, az, bx, bz] of [[-S, -S, S, -S], [S, -S, S, S], [S, S, -S, S], [-S, S, -S, -S]]) { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / 8);
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; put('mil_fence', c.x + lerp(ax, bx, t), c.z + lerp(az, bz, t), Math.atan2(bx - ax, bz - az) + Math.PI / 2, {}, 1, 'wall'); } } // السور ينفتح وحده عند طريق البوابة
    for (const [a, b] of [[-S, -S], [S, -S], [S, S], [-S, S]]) put('mil_guard_tower', c.x + a, c.z + b, face(-a, -b), {}, 1, 'bld');
    put('mil_checkpoint', c.x + S + 9, c.z - 63, face(1, 0), {}, 1, 'gate');
    put('mil_hq', c.x, c.z - 40, face(0, 1), {}, 1, 'bld'); put('mil_flagpole', c.x, c.z - 10, 0, {}, 1, 'prop');
    for (let k = 0; k < 6; k++) put('mil_barracks', c.x - 158 + (k % 3) * 22, c.z - 40 + Math.floor(k / 3) * 34, face(1, 0), {}, 1, 'bld');
    for (let k = 0; k < 2; k++) put('mil_hangar', c.x + 40 + k * 40, c.z + 120, face(0, -1), {}, 1, 'bld');
    put('mil_helipad', c.x + 130, c.z + 40, 0, {}, 1, 'flat'); SPECIAL.push({ id: 'mil_helicopter', x: c.x + 130, z: c.z + 40, rot: 0.6, over: {} });
    for (let k = 0; k < 3; k++) put('mil_vehicle_shed', c.x - 120 + k * 22, c.z + 120, face(0, -1), {}, 1, 'bld');
    put('mil_radar', c.x + 140, c.z - 100, 0, {}, 1, 'prop'); put('mil_comms_mast', c.x + 120, c.z - 120, 0, {}, 1, 'bld'); put('mil_ammo_depot', c.x - 130, c.z - 120, face(0, 1), {}, 1, 'bld');
    for (let k = 0; k < 8; k++) put('mil_tent', c.x - 40 + (k % 4) * 12, c.z + 50 + Math.floor(k / 4) * 12, 0, {}, 1, 'bld');
    for (let k = 0; k < 6; k++) put('mil_obstacle', c.x + 30 + k * 10, c.z - 120, 0, {}, 1, 'prop');
    for (let k = 0; k < 8; k++) put('mil_target', c.x - 60 + k * 6, c.z - 150, face(0, 1), {}, 1, 'prop');
    for (let k = 0; k < 10; k++) tryPut(20, () => [c.x + (r() - 0.5) * 260, c.z + (r() - 0.5) * 260, r() * 6, {}, 1], pick(r, ['mil_ammo_crate', 'mil_jerrycan', 'mil_generator', 'mil_camo_net']), 'prop');
    const MV = [['mil_tank', {}], ['mil_apc', {}], ['mil_army_truck', {}], ['mil_patrol_vehicle', {}]];
    for (let k = 0; k < 3; k++) PARKED.push({ id: MV[k % 4][0], over: {}, x: c.x - 120 + k * 22, z: c.z + 116, rot: face(0, -1) });
    for (let k = 0; k < 6; k++) park(c.x + 20 + k * 12, c.z + 20, face(0, -1), [MV[k % 4]], r);
    PEDZ.push({ x: c.x, z: c.z, r: 150, kind: 'camp', n: 18 }); }
  // ----- ساحة المعركة عند بوابة المعسكر: بوابة تفتيش فوق الطريق، دشم ورشاشات وكشافات، سيارات محترقة ونار ودخان، وانفجارات -----
  const FIRES = [], OBST_EXTRA = []; let BATTLE = null;
  { const r = rng(4242), q = nearRoad(-424, -655), e = q.e, A = nodes[e.a], B = nodes[e.b], L = Math.hypot(B.x - A.x, B.z - A.z), dx = (B.x - A.x) / L, dz = (B.z - A.z) / L;
    const gx = A.x + (B.x - A.x) * q.t, gz = A.z + (B.z - A.z) * q.t, rot = Math.atan2(dx, dz), W = e.w + 1, X0 = W / 2 + 0.7, nx = dz, nz = -dx; // n: عمودي على الطريق
    BATTLE = { x: gx, z: gz, r: 110, name: 'نقطة التفتيش' };
    put('mil_gantry', gx, gz, rot, { width: W, color: 'tan' }, 1, 'gate');
    for (const sd of [-1, 1]) OBST_EXTRA.push({ x: gx + nx * X0 * sd, z: gz + nz * X0 * sd, hx: 0.8, hz: 0.8, rot }); // أعمدة البوابة
    // الحواجز الخرسانية المتعرجة داخل البوابة: [عرضي، طولي]
    for (const [u, v] of [[-W / 2 + 1.2, 6], [W / 2 - 1.2, 10], [-W / 2 + 1.2, -6], [W / 2 - 1.2, -10]]) OBST_EXTRA.push({ x: gx + nx * u + dx * v, z: gz + nz * u + dz * v, hx: 0.3, hz: 1.5, rot });
    const at = (u, v) => [gx + nx * u + dx * v, gz + nz * u + dz * v];
    for (const sd of [-1, 1]) { let [x, z] = at(sd * (W / 2 + 9), -4); put('mil_bunker', x, z, rot + (sd > 0 ? 0 : 0), { top: 'sandbag', color: 'khaki' }, 1, 'bld');
      [x, z] = at(sd * (W / 2 + 6), 10); put('mil_mounted_gun', x, z, rot + Math.PI, {}, 1, 'prop');
      [x, z] = at(sd * (W / 2 + 13), 12); put('mil_searchlight', x, z, rot + Math.PI, {}, 1, 'prop'); }
    // سيارات محترقة على جنب الطريق والنار فيها
    for (const [id, u, v, a, fs] of [['mil_patrol_vehicle', -(W / 2 + 5.5), 15, 0.35, 1.3], ['mil_patrol_vehicle', W / 2 + 7, 28, 2.4, 1.0], ['mil_army_truck', W / 2 + 16, -24, -0.4, 1.7], ['kit_sedan', -(W / 2 + 22), -18, 1.9, 1.0], ['pickup', W / 2 + 24, 34, 2.6, 1.1]]) {
      const [x, z] = at(u, v); if (put(id, x, z, rot + a, { burnt: true, color: 'white' }, 1, 'wreck')) FIRES.push([x, z, fs]); }
    for (let k = 0; k < 5; k++) { const [x, z] = at((r() < 0.5 ? -1 : 1) * (W / 2 + 4 + r() * 20), -30 + r() * 60); if (put('kit_barrel', x, z, r() * 6, {}, 1, 'prop')) FIRES.push([x, z, 0.45]); }
    for (let k = 0; k < 14; k++) { const [x, z] = at((r() < 0.5 ? -1 : 1) * (W / 2 + 3 + r() * 26), -40 + r() * 80); put(pick(r, ['mil_ammo_crate', 'mil_jerrycan', 'kit_barrier']), x, z, r() * 6, { kind: 'jersey' }, 1, 'prop'); }
    for (let k = 0; k < 2; k++) { const [x, z] = at(W / 2 + 34 + k * 12, 6); park(x, z, rot + Math.PI, [['mil_tank', {}]], r); }
    { const [x, z] = at(-(W / 2 + 34), 0); park(x, z, rot, [['mil_apc', {}]], r); }
    PEDZ.push({ x: gx, z: gz, r: 45, kind: 'camp', n: 12 }); }
  // ----- القرية -----
  { const c = R('village'), r = rng(111);
    put('mosque', c.x - 50, c.z + 20, face(1, 0), { minaret: true, width: 12, depth: 12, seed: 8 }, 0.8, 'bld');
    put('pen', c.x - 70, c.z + 80, 0, { style: 'fronds', feeder: true }, 1, 'bld'); put('pen', c.x - 45, c.z + 88, 0.2, { style: 'rails' }, 1, 'bld');
    for (let i = 0; i < 16; i++) tryPut(30, () => { const x = c.x - 30 + (r() - 0.5) * 140, z = c.z + (r() - 0.5) * 150; return [x, z, face(Math.sign(c.x - x) || 1, 0), { floors: r() < 0.3 ? 2 : 1, worn: 0.3 + r() * 0.4, seed: Math.floor(r() * 1e5) }, 1]; }, 'najdi_house', 'mud');
    // مزرعة نخيل بصفوف وساقية
    for (let a = 0; a < 7; a++) for (let b = 0; b < 8; b++) { const x = c.x + 60 + a * 11 + (r() - 0.5) * 2, z = c.z - 40 + b * 11 + (r() - 0.5) * 2; put('palm', x, z, r() * 6, { height: 5 + r() * 5, fronds: 14, bunches: r() < 0.6 ? 2 : 0, stage: pick(r, ['khalal', 'rutab', 'tamr']) }, 1, 'palm'); }
    for (let b = 0; b < 8; b++) put('water_channel', c.x + 55, c.z - 40 + b * 11, 0, { length: 11 }, 1, 'flat');
    for (let k = 0; k < 6; k++) { const z = c.z - 100 + k * 40; put('lantern', c.x + 8, z, 0, { mount: 'pole', lit: true }, 1.3, 'prop'); LAMPS.push([c.x + 8, z, 0, 2.6, 0]); }
    put('well', c.x + 50, c.z - 52, 0, {}, 1, 'prop'); put('oasis', c.x - 90, c.z - 70, 0, { radius: 12 }, 1, 'flat');
    for (let k = 0; k < 5; k++) park(c.x + 15 + (r() - 0.5) * 20, c.z - 20 + k * 14, face(0, 1), [['pickup', { color: 'white', dirt: 0.5, load: 'hay' }], ['pickup', { color: 'beige', dirt: 0.6, load: 'sheep', cage: true }], ['jeep', { color: 'white', dirt: 0.5 }], ['wayt', { color: 'white' }]], r);
    PEDZ.push({ x: c.x, z: c.z, r: 90, kind: 'village', n: 10 });
    HERDS.push({ sp: 'sheep', x: c.x - 60, z: c.z + 110, r: 22, n: 14 }, { sp: 'camel', x: c.x - 120, z: c.z + 40, r: 30, n: 5 }); }
  // ----- البادية -----
  { const c = R('badia'), r = rng(122);
    put('bait_shaar', c.x, c.z, face(0, 1), { furnish: true, majlis: true, seed: 2 }, 1, 'bld'); put('bait_shaar', c.x + 40, c.z - 30, face(-1, 1), { color: 'brown', seed: 3 }, 1, 'bld');
    put('khaima', c.x - 36, c.z + 20, face(1, 0), { style: 'bell', color: 'white' }, 1, 'bld'); put('khaima', c.x - 20, c.z - 40, 0, { style: 'box', color: 'beige' }, 1, 'bld');
    put('fire_pit', c.x, c.z + 14, 0, { lit: true, dallahs: 3 }, 1, 'prop');
    put('lantern', c.x + 6, c.z + 8, 0, { mount: 'floor', lit: true }, 1.2, 'prop'); LAMPS.push([c.x, c.z + 14, 0, 1.2, 0]); put('majlis_seat', c.x, c.z + 20, face(0, -1), { layout: 'u' }, 1, 'prop');
    for (let k = 0; k < 3; k++) park(c.x - 58 + k * 6, c.z + 52, face(0, 1), [['jeep', { color: 'white', dirt: 0.7, rack: true, spare: true }], ['pickup', { color: 'white', dirt: 0.8, load: 'water' }], ['lorry', { color: 'green', load: 'camel' }]], r);
    PEDZ.push({ x: c.x, z: c.z + 10, r: 30, kind: 'badia', n: 6 });
    HERDS.push({ sp: 'camel', x: c.x + 60, z: c.z + 70, r: 45, n: 12 }, { sp: 'sheep', x: c.x - 60, z: c.z + 60, r: 25, n: 10 }); }

  // ----- الطبيعة: أشجار وشجيرات وصخور حسب نوع الأرض، بعيداً عن الطرق والمدن -----
  const NAT = [];
  { const r = rng(555);
    for (let i = 0; i < 9000; i++) {
      const x = (r() - 0.5) * SIZE * 0.98, z = (r() - 0.5) * SIZE * 0.98; if (regionAt(x, z) && regionAt(x, z).id !== 'badia') continue; if (!roadFree(x, z, 6)) continue;
      const b = CM.biome(x, z), q = r();
      let id = null, s = 0.8 + r() * 0.5, over = {};
      if (b === 'wadi') id = q < 0.35 ? 'talh' : q < 0.55 ? 'sidr' : q < 0.65 ? 'athl' : q < 0.85 ? 'arfaj' : 'thumam';
      else if (b === 'plain') id = q < 0.05 ? 'talh' : q < 0.08 ? 'sidr' : q < 0.5 ? 'arfaj' : q < 0.85 ? 'thumam' : 'rocks';
      else if (b === 'nafud') id = q < 0.45 ? 'thumam' : q < 0.7 ? 'arfaj' : q < 0.73 ? 'athl' : null;
      else if (b === 'jebel') { id = q < 0.6 ? 'rocks' : q < 0.7 ? 'talh' : null; if (id === 'rocks') { s = 1 + r() * 3; over = { tone: pick(r, ['dark', 'red', 'sand']) }; } }
      if (!id) continue; if (b === 'plain' && fbm(x / 120, z / 120, 41, 2) < 0.42) continue; // بقع
      const big = TRUNK[id]; if (big) { const o = fp(id, x, z, 0, s); if (occHit(o) || onRoad(o, 0.5)) continue; occAdd(o, 'nat'); } else if (occHit({ x, z, hx: 0.5, hz: 0.5, rot: 0 })) continue;
      NAT.push({ id, x, z, rot: r() * 6.283, s, over, v: r() });
    } }
  CM.FIRES = FIRES; CM.OBST_EXTRA = OBST_EXTRA; CM.BATTLE = BATTLE; CM.PL = PL; CM.PARKED = PARKED; CM.PEDZ = PEDZ; CM.HERDS = HERDS; CM.PLATES = PLATES; CM.LAMPS = LAMPS; CM.SPECIAL = SPECIAL; CM.NAT = NAT;
  CM.LOCAL = local; CM.GN = GN; CM.CONFLICTS = CONFLICTS; CM.fp = fp; CM.TRUNK = TRUNK;
  // نقطة البداية: الساحة جنب الجامع الكبير
  CM.START = { x: -14, z: -40, yaw: 0 };
})(typeof window !== 'undefined' ? window : globalThis);

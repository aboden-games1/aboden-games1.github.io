// Aboden Assets — ramla/rm-core.js — حزمة «رملة ومرج»: لو-بولي دافئ بأرض مرسومة
// الأسلوب: أوجه مسطحة بألوان دافئة قليلة التشبع، ظلال بنفسجية وردية، ضباب دافئ، وأرض ملوّنة بدرجات محدودة
// (posterize) وحدود متعرجة كأنها ضربات فرشاة. نفس مبدأ المستودع: كل أصل مولّد بالكود ويرجع بيانات خام للمحرك.
// بيئتان: الصحراء والمرج (رملة ومرج)، والأدغال. المحاور: الأمام = +Z، الأصل على الأرض، الوحدة المتر.
(function (g) {
  'use strict';
  const AA = g.AA, LP = AA.lp;
  const RM = AA.ramla = {};

  // ---------- لوحة الألوان ----------
  RM.PAL = {
    // الرمل والمرج
    sand: '#d6ae80', sandLight: '#e2bd8f', sandDark: '#c29d73', sandDeep: '#b48e68', dry: '#c9c48c', dryDark: '#b8b47c',
    grass: '#88a763', grassLight: '#95b26d', grassDark: '#7c9a59', tuft: '#739350', tuft2: '#6a8a4a', tuft3: '#7e9c58', dryTuft: '#b4ae74', dryTuft2: '#a9a46c', ash: '#a88a76',
    rock: '#a8807a', rock2: '#b58c7c', rock3: '#9c7774', bush: '#8c9e78', bush2: '#7d9070', bush3: '#96a782',
    bark: '#4f3639', bark2: '#5e4240', autumn: '#a95c45', autumn2: '#bb6c4f', autumn3: '#8c504f', autumn4: '#c77b55', leafGreen: '#7f9a55', leafGreen2: '#93ab62', leafGreen3: '#6e8a4a',
    flowerOrange: '#e9874e', flowerWhite: '#f3ece0', flowerPink: '#e39a9a', flowerYellow: '#ecc25a',
    // المخيم
    log: '#8a7464', log2: '#7a6658', log3: '#96806e', stone: '#cdbcae', stone2: '#bfae9f', crate: '#b5876a', crate2: '#a07558', wood: '#6e5a4c', iron: '#4a3a36', brass: '#c9a24a', rope: '#c7b08a', cloth: '#c8664a',
    flame: '#ff7a2a', flame2: '#ff9a3a', flame3: '#ffbe5c', flame4: '#ffd98a', ember: '#f2a050',
    // الأدغال
    jGrass: '#6f9a4e', jGrass2: '#7ea85a', jGrassDark: '#5c8641', jMoss: '#86a95c', jSoil: '#8a6a48', jMud: '#8c7a5a', jMud2: '#7a6a4c', water: '#5f9a96', water2: '#7ab0a2',
    jLeaf: '#5f8f45', jLeaf2: '#78a552', jLeaf3: '#4d7a3a', jLeaf4: '#8db35e', jTrunk: '#6b5444', jTrunk2: '#7d6450', vine: '#5a7f3c', fern: '#6c9a48', bamboo: '#a8b25e', bamboo2: '#8f9a4a',
    jRock: '#8f8a7a', jRock2: '#7d7a6c', jFlowerRed: '#d8573e', jFlowerPink: '#e07a8a', jFlowerYellow: '#efc64e', jFlowerPurple: '#9a6aa8',
    // عام
    black: '#1e1a18', white: '#f1ebe0', eye: '#d8a23a', red: '#c0402e'
  };
  RM.c = n => (Array.isArray(n) ? n : AA.hex(RM.PAL[n] || n));
  RM.GROUPS = { land: 'الأرض والنبات', camp: 'المخيم', desert: 'حيوانات الصحراء والمرج', jungle: 'نبات الأدغال', wild: 'حيوانات الأدغال' };
  // ألوان الجو لكل بيئة (للمعارض والمحركات): ضباب، سماء، إضاءة سماوية وأرضية، شمس
  RM.ATMOS = {
    desert: { fog: '#eac2a0', sky: ['#e9b99a', '#eec7a6', '#f3d7b8'], hemiSky: '#ffe2c8', hemiGround: '#9c7484', sun: '#fff0d8' },
    jungle: { fog: '#cfc893', sky: ['#c9cf9a', '#d9d4a0', '#e8dcb0'], hemiSky: '#fff0c8', hemiGround: '#6f7a62', sun: '#fff2d0' }
  };

  // ---------- تسجيل أصل ----------
  // RM.def(id, { name, nameEn, group, schema, presets, clips, generate })
  RM.def = function (id, o) { AA.assets['rm_' + id] = Object.assign({ id: 'rm_' + id, category: 'ramla', group: o.group, schema: [], presets: {} }, o, { id: 'rm_' + id }); };
  RM.color = (key, label, def, options) => ({ key, label, type: 'enum', options, def });
  RM.sides = (q, n) => Math.max(3, Math.round(n * (q === 'low' ? 0.6 : q === 'high' ? 1.4 : 1)));

  // ---------- الأجزاء والمواد (كلها مطفية: الأسلوب يعتمد على الضوء والألوان لا اللمعان) ----------
  const MATS = {
    body: () => LP.mat('matte', { roughness: 1 }), fur: () => LP.mat('matte', { roughness: 1 }), dark: () => LP.mat('dark', { roughness: 0.8 }),
    eyes: () => LP.mat('plastic', { roughness: 0.3 }), wood: () => LP.mat('wood', { roughness: 1 }), stone: () => LP.mat('stone', { roughness: 1 }),
    leaves: () => LP.mat('leaves', { roughness: 1, doubleSided: true }), grass: () => LP.mat('leaves', { roughness: 1, doubleSided: true }), flower: () => LP.mat('flower', { roughness: 1 }),
    ground: () => LP.mat('ground', { roughness: 1 }), metal: () => LP.mat('metal', { metalness: 0.35, roughness: 0.5 }), brass: () => LP.mat('metal', { metalness: 0.5, roughness: 0.4 }),
    cloth: () => LP.mat('cloth', { roughness: 1, doubleSided: true }),
    flame: () => LP.mat('lamp', { emissive: [1, 0.55, 0.18], glow: 1.6 }), ember: () => LP.mat('lamp', { emissive: [1, 0.35, 0.08], glow: 0.9 }),
    water: () => LP.mat('water', { roughness: 0.15, metalness: 0.05, opacity: 0.85 })
  };
  RM.parts = function () {
    const map = {}, extra = {};
    const P = name => map[name] || (map[name] = new AA.Builder());
    P.map = map; P.extra = extra;
    P.custom = (name, material) => { extra[name] = material; return P(name); };
    return P;
  };
  RM.done = function (id, P, meta) {
    const parts = {}; let top = 0, rad = 0;
    for (const [name, b] of Object.entries(P.map)) {
      if (!b.idx.length) continue;
      parts[name] = { builder: b, material: P.extra[name] || (MATS[name] ? MATS[name]() : LP.mat(name, { roughness: 1 })) };
      for (let i = 0; i < b.pos.length; i += 3) { top = Math.max(top, b.pos[i + 1]); rad = Math.max(rad, Math.hypot(b.pos[i], b.pos[i + 2])); }
    }
    return LP.finalize('rm_' + id, parts, Object.assign({ stiffness: 0, height: top, radius: rad, style: 'ramla' }, meta || {}));
  };
  RM.on = (B, sk, bone) => B.setSkin([[sk.id(bone), 1]]);
  RM.auto = (B, sk, bones, s) => { B.skinFn = AA.autoSkin(sk, bones, s || 4); };
  // كتلة مشوّهة ثابتة (صخرة، شجيرة، أوراق): كرة أوجه بتشويش يعتمد على الاتجاه والبذرة
  RM.blob = function (B, c, r, colorFn, rng, o) {
    o = o || {}; const seed = rng() * 100, j = o.jitter == null ? 0.25 : o.jitter, rr = Array.isArray(r) ? r : [r, r, r];
    const h = d => { const s = Math.sin(d[0] * 12.9898 + d[1] * 78.233 + d[2] * 37.719 + seed) * 43758.5453; return s - Math.floor(s); };
    LP.ico(B, c, rr, o.detail == null ? 1 : o.detail, colorFn, { shape: d => { const k = 1 + (h(d) - 0.5) * 2 * j; return [d[0] * k, d[1] * k * (d[1] < 0 ? (o.flat == null ? 0.6 : o.flat) : 1), d[2] * k]; }, sway: o.sway || 0, phase: o.phase || 0, flutter: o.flutter || 0, keep: o.keep });
  };
  // دوران (lathe): حلقات منشورات على مقطع [[r, y]...] حول المحور الرأسي في c
  RM.lathe = function (B, c, prof, n, colorFn) {
    for (let i = 0; i < prof.length - 1; i++) { const a = prof[i], b = prof[i + 1]; LP.prism(B, [c[0], c[1] + a[1], c[2]], [c[0], c[1] + b[1], c[2]], Math.max(a[0], 0.0005), Math.max(b[0], 0.0005), n, colorFn(i), { noCaps: i > 0 && i < prof.length - 2 }); }
  };
  // نصل عشب/ورقة مثلث مزدوج الوجه بين القاعدة والرأس
  RM.blade = function (B, base, tip, w, col, o) {
    const d = AA.v.sub(tip, base), side = AA.v.norm(AA.v.cross(d, [0, 1, 0])), s = Number.isFinite(side[0]) ? side : [1, 0, 0];
    const a = AA.v.madd(base, s, -w / 2), b = AA.v.madd(base, s, w / 2), sw = o && o.sway ? o.sway : 0, ph = o && o.phase || 0;
    const ia = B.v(a, col, 0, ph, 0), ib = B.v(b, col, 0, ph, 0), it = B.v(tip, col, sw, ph, o && o.flutter || 0);
    B.t(ia, ib, it); B.t(ib, ia, it);
  };

  // ---------- ضوضاء ثابتة (نفس البذرة = نفس الأرض) ----------
  function hash(i, j, s) { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s | 0, 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
  function vn(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
  function fbm(x, y, o, s) { let t = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < (o || 3); i++) { t += vn(x * f, y * f, s) * a; n += a; a *= 0.5; f *= 2.03; } return t / n; }
  RM.noise = vn; RM.fbm = fbm;

  // ---------- الأرض: الارتفاع والألوان المرسومة ----------
  // cfg = { biome: 'desert'|'jungle', seed, dunes (0..1.5),
  //         meadow: { x, z, r } أو null — بقعة مرج بحافة متعرجة وحزام عشب يابس,
  //         fire: { x, z } — ساحة نار مسطحة برماد,
  //         river: { pts: [[x,z]...], w } — نهر (الأدغال)، clearing: { x, z, r } — فسحة ترابية }
  function segDist(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }
  RM.land = function (cfg) {
    const s = cfg.seed || 1, dunes = cfg.dunes == null ? 1 : cfg.dunes, M = cfg.meadow, F = cfg.fire, Rv = cfg.river, Cl = cfg.clearing;
    const meadowD = (x, z) => M ? Math.hypot(x - M.x, z - M.z) - M.r - (fbm(x * 0.04, z * 0.04, 3, s) * 16 - 8) - vn(x * 0.7, z * 0.7, s + 3) * 1.8 : 1e9;
    const riverD = (x, z) => { if (!Rv) return 1e9; let d = 1e9; for (let i = 0; i < Rv.pts.length - 1; i++) d = Math.min(d, segDist(x, z, Rv.pts[i], Rv.pts[i + 1])); return d - Rv.w / 2 - (vn(x * 0.25, z * 0.25, s + 7) - 0.5) * 1.6; };
    const desertH = (x, z) => (fbm(x * 0.018 + 3, z * 0.018, 3, s) * 10 + Math.sin(x * 0.05 + z * 0.03) * 2.2 + 2.2) * dunes;
    const fireBase = F ? desertH(F.x, F.z) : 0;
    let height, paint;
    if (cfg.biome === 'jungle') {
      height = (x, z) => {
        let h = (fbm(x * 0.03, z * 0.03, 3, s) * 5 + 1.5) * dunes;
        if (Rv) { const d = riverD(x, z); h = h * AA.smooth(-1, 6, d) - 1.1 * (1 - AA.smooth(-2.5, 0.5, d)) + 0.0; }
        if (Cl) { const k = AA.smooth(Cl.r * 0.6, Cl.r * 1.3, Math.hypot(x - Cl.x, z - Cl.z)); h = AA.lerp(1.4 * dunes, h, k); }
        return h;
      };
      paint = (x, z) => {
        const n = fbm(x * 0.08, z * 0.08, 2, s + 1), m = fbm(x * 0.03 + 7, z * 0.11, 3, s + 2);
        let c = n > 0.63 ? 'jGrass2' : n < 0.35 ? 'jGrassDark' : (m > 0.62 ? 'jMoss' : 'jGrass');
        if (Cl) { const d = Math.hypot(x - Cl.x, z - Cl.z) - Cl.r - (vn(x * 0.5, z * 0.5, s + 4) - 0.5) * 2.2; if (d < 0) c = fbm(x * 0.12, z * 0.12, 2, s + 5) > 0.6 ? 'jMud2' : 'jSoil'; }
        if (Rv) { const d = riverD(x, z); if (d < 0) c = 'jMud2'; else if (d < 1.6 + vn(x * 0.6, z * 0.6, s + 6) * 1.4) c = fbm(x * 0.2, z * 0.2, 2, s) > 0.55 ? 'jMud2' : 'jMud'; }
        return RM.c(c);
      };
    } else {
      height = (x, z) => {
        const m = meadowD(x, z); let h = AA.lerp((fbm(x * 0.03, z * 0.03, 3, s) * 3 + 2) * dunes, desertH(x, z), AA.smooth(-6, 22, m));
        if (F) h = AA.lerp(fireBase, h, AA.smooth(7, 20, Math.hypot(x - F.x, z - F.z)));
        return h;
      };
      paint = (x, z) => {
        const m = meadowD(x, z); let c;
        if (m < 0) { const n = fbm(x * 0.08, z * 0.08, 2, s + 1); c = n > 0.62 ? 'grassLight' : n < 0.36 ? 'grassDark' : 'grass'; }
        else if (m < 8 + vn(x * 0.25, z * 0.25, s + 2) * 4) c = fbm(x * 0.1, z * 0.1, 2, s + 3) > 0.6 ? 'dryDark' : 'dry';
        else { const w = fbm(x * 0.02, z * 0.02, 2, s + 4) * 3, st = fbm(x * 0.035 + w, z * 0.14, 3, s + 5), t = fbm(x * 0.06, z * 0.06, 2, s + 6); c = st > 0.64 ? 'sandDeep' : st > 0.57 ? 'sandDark' : (t < 0.34 ? 'sandLight' : 'sand'); }
        if (F && Math.hypot(x - F.x, z - F.z) < 2.6 + vn(x * 1.5, z * 1.5, s) * 0.9) c = 'ash';
        return RM.c(c);
      };
    }
    return { height, paint, meadowD, riverD, water: Rv ? -0.55 : null };
  };
  // نقاط موزّعة بثبات داخل مستطيل تحقق شرطاً (للمشاهد)
  RM.scatter = function (seed, n, x0, z0, x1, z1, ok, tries) {
    const rng = AA.rng(seed), out = []; let t = 0;
    while (out.length < n && t++ < (tries || n * 40)) { const x = AA.lerp(x0, x1, rng()), z = AA.lerp(z0, z1, rng()); if (!ok || ok(x, z, rng)) out.push([x, z, rng() * Math.PI * 2, rng()]); }
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);

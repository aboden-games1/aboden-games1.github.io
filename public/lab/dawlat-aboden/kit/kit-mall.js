// Aboden Assets — kit/kit-mall.js — المول والمواقف (أسلوب الأساسيات): مبنى المول من الخارج، واجهات المحلات، ممر المول بطابقين،
// الساحة الوسطى (سلالم كهربائية ومصعد زجاجي يتحرك)، ساحة المطاعم، الأكشاك، عربات التسوق، المواقف المكشوفة بالمظلات،
// مبنى المواقف متعدد الطوابق، بوابة المواقف، ولوحات المواقف وأغراضها. السيارات في المواقف تُعطى في meta.spawn من أصول السيارات نفسها.
(function (g) {
  'use strict';
  const AA = g.AA, K = AA.kit, LP = AA.lp, V = AA.v;
  K.GROUPS.mall = 'المول والمواقف';
  const G = 'mall';
  const STORES = [['fashion', 'أزياء', 'FASHION', 'pink'], ['tech', 'إلكترونيات', 'TECH', 'blue'], ['oud', 'عطور وعود', 'OUD', 'gold'], ['gold', 'ذهب ومجوهرات', 'GOLD', 'brown'], ['toys', 'ألعاب', 'TOYS', 'orange'], ['coffee', 'كوفي', 'COFFEE', 'woodDark'], ['cinema', 'سينما', 'CINEMA', 'red'], ['market', 'سوبرماركت', 'MARKET', 'green'], ['shoes', 'أحذية', 'SHOES', 'teal'], ['sports', 'رياضة', 'SPORT', 'navy']];
  const CARS = ['kit_sedan', 'kit_suv', 'kit_pickup', 'kit_sedan', 'kit_van', 'kit_suv'];
  const CARCOL = ['white', 'white', 'black', 'grey', 'greyLight', 'red', 'navy', 'white', 'sand', 'brown'];

  // ---------- واجهة محل (تُستعمل مستقلة وداخل الممر) ----------
  // تواجه +Z، عرضها W، ارتفاعها H، عمقها الداخلي D
  function storeInto(P, kind, o, W, H, D, rng, lite) {
    const st = STORES.find(s => s[0] === kind) || STORES[0], col = st[3], X = v => AA.xform(v, o);
    K.box(P('stone'), [0, 0.02, -D / 2], [W, 0.04, D], 'walk2', o); // أرضية المحل
    K.box(P('stone'), [0, H / 2, -D], [W, H, 0.12], 'offwhite', o); // الجدار الخلفي
    for (const sd of [-1, 1]) K.box(P('stone'), [sd * (W / 2 - 0.06), H / 2, -D / 2], [0.12, H, D], 'offwhite', o);
    K.box(P('stone'), [0, H - 0.05, -D / 2], [W, 0.1, D], 'white', o); K.box(P('lamp'), [0, H - 0.11, -D / 2], [W * 0.6, 0.02, 0.15], 'white', o);
    // اللوحة والواجهة الزجاجية والباب
    K.box(P('paint'), [0, H - 0.5, 0.05], [W, 1.0, 0.12], col, o); K.text(P('neon'), st[2], 0, H - 0.5, 0.12, Math.min(0.11, W * 0.7 / (st[2].length * 6)), 'white', o);
    K.box(P('glass'), [0, (H - 1.0) / 2, 0], [W - 0.2, H - 1.0, 0.04], 'glass', o);
    for (const x of [-W / 2 + 0.1, -0.9, 0.9, W / 2 - 0.1]) K.box(P('metal'), [x, (H - 1) / 2, 0.02], [0.06, H - 1, 0.06], 'steel', o);
    K.box(P('metal'), [0, 2.4, 0.02], [1.8, 0.06, 0.06], 'steel', o);
    if (lite) { K.box(P('lamp'), [0, H * 0.45, -D + 0.08], [W * 0.7, H * 0.5, 0.02], col, o); return; }
    // المحتوى حسب النوع
    const shelf = (x, z, w, h, c) => { K.box(P('wood'), [x, h / 2, z], [w, h, 0.45], 'white', o); for (let i = 1; i < 4; i++) K.box(P('plastic'), [x, h * i / 4, z + 0.05], [w - 0.1, 0.04, 0.4], 'greyLight', o); for (let i = 0; i < Math.floor(w / 0.25); i++) for (let r = 0; r < 3; r++) K.box(P('plastic'), [x - w / 2 + 0.15 + i * 0.25, h * (r + 1) / 4 + 0.12, z + 0.05], [0.18, 0.22, 0.25], c || ['red', 'yellow', 'blue', 'green', 'orange'][(i + r) % 5], o); };
    const mannequin = (x, z, c) => { K.cyl(P('plastic'), X([x, 0.04, z]), X([x, 1.0, z]), 0.03, 0.03, 6, 'grey'); K.box(P('cloth'), [x, 1.25, z], [0.4, 0.55, 0.22], c, o); K.box(P('cloth'), [x, 0.8, z], [0.32, 0.4, 0.2], 'navy', o); K.ball(P('plastic'), X([x, 1.65, z]), 0.11, 'white'); };
    if (kind === 'fashion' || kind === 'shoes' || kind === 'sports') { for (let i = 0; i < 3; i++) mannequin(-W / 2 + 1 + i * (W - 2) / 2, -0.8, ['pink', 'red', 'teal', 'white', 'yellow'][(i + (rng() * 5 | 0)) % 5]); K.rod(P('metal'), X([-W / 2 + 0.4, 1.6, -D + 0.5]), X([W / 2 - 0.4, 1.6, -D + 0.5]), 0.02, 'chrome'); for (let i = 0; i < Math.floor(W / 0.35); i++) K.box(P('cloth'), [-W / 2 + 0.6 + i * 0.35, 1.2, -D + 0.5], [0.06, 0.75, 0.45], ['white', 'navy', 'pink', 'black', 'teal', 'cream'][i % 6], o); if (kind === 'shoes') for (let i = 0; i < 8; i++) K.box(P('plastic'), [-W / 2 + 0.8 + (i % 4) * 0.6, 0.9 + Math.floor(i / 4) * 0.4, -D + 0.3], [0.3, 0.12, 0.12], ['white', 'black', 'red', 'blue'][i % 4], o); }
    else if (kind === 'tech') { for (let i = 0; i < 2; i++) { const x = -W / 4 + i * W / 2; K.box(P('wood'), [x, 0.45, -D / 2], [1.8, 0.9, 0.9], 'white', o); for (let j = 0; j < 4; j++) K.box(P('screen'), [x - 0.6 + j * 0.4, 0.95, -D / 2], [0.2, 0.02, 0.3], 'white', o); } for (let i = 0; i < 3; i++) K.box(P('screen'), [-W / 3 + i * W / 3, 2.0, -D + 0.1], [1.4, 0.8, 0.04], 'white', o); }
    else if (kind === 'oud') { for (let i = 0; i < 3; i++) { K.box(P('wood'), [-W / 2 + 0.6 + i * (W - 1.2) / 2, 1.1, -D + 0.35], [1.2, 2.2, 0.5], 'woodDark', o); for (let j = 0; j < 8; j++) K.cyl(P('glass'), X([-W / 2 + 0.25 + i * (W - 1.2) / 2 + (j % 4) * 0.22, 0.6 + Math.floor(j / 4) * 0.6, -D + 0.55]), X([-W / 2 + 0.25 + i * (W - 1.2) / 2 + (j % 4) * 0.22, 0.85 + Math.floor(j / 4) * 0.6, -D + 0.55]), 0.06, 0.04, 6, 'gold'); } K.box(P('wood'), [0, 0.5, -D / 2 + 0.3], [2, 1.0, 0.6], 'woodDark', o); K.cyl(P('metal'), X([0, 1.0, -D / 2 + 0.3]), X([0, 1.25, -D / 2 + 0.3]), 0.08, 0.12, 8, 'gold'); }
    else if (kind === 'gold') { for (let i = 0; i < 3; i++) { const x = -W / 3 + i * W / 3; K.box(P('wood'), [x, 0.5, -D / 2], [1.4, 1.0, 0.6], 'woodDark', o); K.box(P('glass'), [x, 1.15, -D / 2], [1.4, 0.3, 0.6], 'glass', o); for (let j = 0; j < 5; j++) K.box(P('metal'), [x - 0.5 + j * 0.25, 1.03, -D / 2], [0.12, 0.04, 0.3], 'gold', o); } K.box(P('lamp'), [0, H - 1.3, -D + 0.08], [W * 0.8, 0.5, 0.02], 'gold', o); }
    else if (kind === 'toys') { shelf(-W / 4, -D + 0.3, W / 2 - 0.4, 2.0); shelf(W / 4, -D + 0.3, W / 2 - 0.4, 2.0); for (let i = 0; i < 4; i++) K.ball(P('plastic'), X([-1 + i * 0.6, 0.25, -1.2]), 0.22, ['red', 'yellow', 'blue', 'green'][i]); K.box(P('plastic'), [1.2, 0.35, -1.4], [0.6, 0.7, 0.6], 'pink', o); }
    else if (kind === 'coffee') { K.box(P('wood'), [0, 0.55, -D + 1.2], [W - 1, 1.1, 0.7], 'woodDark', o); K.box(P('metal'), [-0.8, 1.35, -D + 1.2], [0.6, 0.5, 0.45], 'chrome', o); K.box(P('lamp'), [0, 2.3, -D + 0.1], [W - 1.2, 0.8, 0.02], 'cream', o); for (let i = 0; i < 2; i++) { const x = -W / 4 + i * W / 2; K.cyl(P('wood'), X([x, 0, -1.3]), X([x, 0.75, -1.3]), 0.04, 0.04, 6, 'dark'); K.cyl(P('wood'), X([x, 0.75, -1.3]), X([x, 0.78, -1.3]), 0.35, 0.35, 10, 'woodLight'); for (const s of [-0.5, 0.5]) K.box(P('cloth'), [x + s, 0.45, -1.3], [0.4, 0.45, 0.4], 'cream', o); } }
    else if (kind === 'cinema') { K.box(P('paint'), [0, 0.55, -D + 1.5], [W * 0.6, 1.1, 0.6], 'red', o); for (let i = 0; i < 3; i++) { K.box(P('paint'), [-W / 3 + i * W / 3, 2.1, -D + 0.08], [1.2, 1.7, 0.03], ['navy', 'purple', 'teal'][i], o); K.box(P('lamp'), [-W / 3 + i * W / 3, 2.1, -D + 0.1], [1.0, 1.4, 0.01], ['blue', 'pink', 'yellow'][i], o); } K.cyl(P('paint'), X([W / 2 - 0.8, 0, -1]), X([W / 2 - 0.8, 1.6, -1]), 0.35, 0.45, 8, 'red'); K.ball(P('flower'), X([W / 2 - 0.8, 1.7, -1]), 0.35, 'cream'); }
    else { for (let r = 0; r < Math.max(1, Math.floor((D - 1.5) / 1.6)); r++) shelf(0, -D + 0.6 + r * 1.6, W - 1.2, 1.8); K.box(P('wood'), [W / 2 - 1.0, 0.5, -0.9], [1.2, 1.0, 0.6], 'grey', o); }
  }
  K.storeInto = storeInto;

  K.def('storefront', { name: 'واجهة محل مول', nameEn: 'Mall storefront', group: G,
    schema: [{ key: 'kind', label: 'المحل', type: 'enum', options: STORES.map(s => [s[0], s[1]]), def: 'fashion' }, { key: 'width', label: 'العرض', min: 4, max: 16, step: 0.5, def: 8, unit: 'م' }],
    presets: { 'أزياء': {}, 'عطور وعود': { kind: 'oud' }, 'سينما': { kind: 'cinema', width: 12 }, 'سوبرماركت': { kind: 'market', width: 14 } },
    generate: (p, q) => { const P = K.parts(), rng = AA.rng(p.seed); storeInto(P, p.kind, { at: [0, 0, 0] }, p.width, 5, 6, rng); return K.done('storefront', P, { collider: K.boxCol(p.width, 5, 6), interior: true }); } });

  // ---------- مبنى المول من الخارج ----------
  K.def('mall_building', { name: 'مبنى المول', nameEn: 'Shopping mall', group: G,
    schema: [{ key: 'width', label: 'العرض', min: 50, max: 160, step: 5, def: 100, unit: 'م' }, { key: 'depth', label: 'العمق', min: 30, max: 90, step: 5, def: 55, unit: 'م' }, { key: 'floors', label: 'الطوابق', min: 1, max: 3, step: 1, def: 2 }, K.color('color', 'لون الواجهة', 'sandstone'), { key: 'sign', label: 'اللوحة', type: 'enum', options: [['ABODEN MALL', 'ABODEN MALL'], ['CITY MALL', 'CITY MALL'], ['MALL', 'MALL']], def: 'ABODEN MALL' }],
    presets: { 'مول كبير': {}, 'مول متوسط': { width: 70, depth: 40, floors: 1 }, 'أبيض بثلاثة أدوار': { color: 'offwhite', floors: 3, width: 140 } },
    generate: (p, q) => {
      const P = K.parts(), W = p.width, D = p.depth, F = p.floors, FH = 6, H = F * FH + 1.5, c = p.color, S = P('stone');
      K.box(P('concrete'), [0, 0.1, D / 2 + 4], [W + 10, 0.2, 8], 'walk'); K.box(P('concrete'), [0, 0.1, 0], [W + 4, 0.2, D + 4], 'walk2');
      K.box(S, [0, H / 2 + 0.2, 0], [W, H, D], c);
      // شريط زعانف عمودية وواجهات زجاجية في الدور الأرضي
      const fins = Math.round(W / 3); for (let i = 0; i <= fins; i++) { const x = -W / 2 + i * W / fins; K.box(S, [x, H / 2 + 0.2, D / 2 + 0.25], [0.35, H, 0.5], 'offwhite'); }
      for (let f = 0; f < F; f++) K.box(P('glassSolid'), [0, f * FH + 3.2, D / 2 + 0.02], [W - 0.4, f === 0 ? 4.4 : 2.2, 0.04], 'glassDark');
      K.box(S, [0, H + 0.1, 0], [W + 0.6, 0.6, D + 0.6], 'offwhite');
      // المدخل الرئيسي: صندوق زجاجي بارز ومظلة ولوحة كبيرة
      const EW = Math.min(24, W * 0.25), EH = H + 4; K.box(P('glassSolid'), [0, EH / 2, D / 2 + 3], [EW, EH, 6], 'glass'); for (let i = 0; i <= 8; i++) K.box(P('metal'), [-EW / 2 + i * EW / 8, EH / 2, D / 2 + 6.02], [0.15, EH, 0.15], 'steel'); for (let y = 4; y < EH; y += 4) K.box(P('metal'), [0, y, D / 2 + 6.02], [EW, 0.15, 0.15], 'steel');
      K.box(S, [0, EH + 0.4, D / 2 + 3], [EW + 1.5, 0.8, 7], c); K.box(P('paint'), [0, EH + 2.2, D / 2 + 5.8], [EW * 0.9, 2.6, 0.4], 'navy'); K.text(P('neon'), p.sign, 0, EH + 2.2, D / 2 + 6.02, Math.min(0.42, EW * 0.8 / (p.sign.length * 6)), 'white');
      K.box(P('metal'), [0, 4.5, D / 2 + 10], [EW + 6, 0.4, 8], 'steel'); for (const x of [-EW / 2 - 2.5, EW / 2 + 2.5]) for (const z of [D / 2 + 7, D / 2 + 13]) K.cyl(P('metal'), [x, 0, z], [x, 4.5, z], 0.25, 0.25, 8, 'chrome');
      for (const x of [-2.4, 0, 2.4]) K.box(P('dark'), [x, 1.5, D / 2 + 6.05], [2.0, 2.8, 0.05], 'glassDark'); // أبواب دوارة/منزلقة
      // مداخل جانبية للمحلات الكبرى بألوانها
      for (const [x, txt, col] of [[-W / 2 + 10, 'MARKET', 'green'], [W / 2 - 10, 'CINEMA', 'red']]) { K.box(S, [x, H / 2 + 0.2, D / 2 + 0.8], [16, H + 1.5, 1.6], col); K.box(P('glassSolid'), [x, 2.4, D / 2 + 1.62], [8, 4.2, 0.04], 'glassDark'); K.box(P('paint'), [x, H - 1, D / 2 + 1.65], [12, 2, 0.1], 'white'); K.text(P('neon'), txt, x, H - 1, D / 2 + 1.72, 0.25, col); }
      // السطح: قباب منور، وحدات تكييف
      for (let i = 0; i < Math.round(W / 25); i++) { const x = -W / 2 + 12 + i * 25; K.box(P('glassSolid'), [x, H + 1.4, 0], [8, 2, 8], 'glass'); K.box(P('metal'), [x, H + 2.45, 0], [8.2, 0.1, 8.2], 'steel'); }
      for (let i = 0; i < Math.round(W / 12); i++) { const x = -W / 2 + 6 + i * 12; K.box(P('metal'), [x, H + 1.2, -D / 2 + 6], [3, 1.6, 2], 'greyLight'); K.cyl(P('dark'), [x, H + 2.0, -D / 2 + 6], [x, H + 2.05, -D / 2 + 6], 0.7, 0.7, 10, 'dark'); }
      // أحواض نخيل على الرصيف
      for (let i = 0; i < Math.round(W / 16); i++) { const x = -W / 2 + 8 + i * 16; if (Math.abs(x) < EW / 2 + 4) continue; K.box(P('stone'), [x, 0.45, D / 2 + 6], [1.8, 0.5, 1.8], 'offwhite'); if (K.palmInto) K.palmInto(P, [x, 0.6, D / 2 + 6], 6.5, 'washi', AA.rng(p.seed + i), q); }
      return K.done('mall_building', P, { collider: K.boxCol(W, H, D), entrance: [0, 0, D / 2 + 14], floors: F });
    } });

  // ---------- ممر المول ----------
  K.def('mall_corridor', { name: 'ممر المول', nameEn: 'Mall corridor', group: G,
    schema: [{ key: 'length', label: 'الطول', min: 16, max: 60, step: 4, def: 32, unit: 'م' }, { key: 'floors', label: 'الطوابق', min: 1, max: 2, step: 1, def: 2 }, { key: 'skylight', label: 'سقف زجاجي', type: 'bool', def: true }, { key: 'walls', label: 'محلات الجانبين', type: 'enum', options: [['both', 'الجانبين'], ['one', 'جانب واحد (للعرض)']], def: 'both' }],
    presets: { 'ممر بطابقين': {}, 'طابق واحد': { floors: 1, length: 24 }, 'جانب واحد': { walls: 'one' } },
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed), L = p.length, CW = 12, FH = 5.5, F = p.floors, SW = 8;
      // الأرضية بلاط لامع بنقشة
      K.box(P('stone'), [0, 0.05, 0], [CW, 0.1, L], 'offwhite'); for (let z = -L / 2 + 2; z < L / 2; z += 4) K.box(P('stone'), [0, 0.102, z], [CW * 0.5, 0.004, 0.25], 'sandstone'); K.box(P('stone'), [0, 0.103, 0], [0.3, 0.004, L], 'sandstone');
      const sides = p.walls === 'both' ? [-1, 1] : [-1];
      for (let f = 0; f < F; f++) for (const sd of sides) for (let i = 0; i < Math.floor(L / SW); i++) {
        const z = -L / 2 + SW / 2 + i * SW, kind = STORES[(i * 3 + f * 5 + (sd > 0 ? 2 : 0) + p.seed) % STORES.length][0];
        storeInto(P, kind, { at: [sd * CW / 2, f * FH + 0.1, z], rot: sd > 0 ? -Math.PI / 2 : Math.PI / 2 }, SW - 0.3, FH - 0.6, 6, rng, q === 'low'); }
      if (F > 1) { // ممرات الدور العلوي بزجاج ودرابزين
        for (const sd of sides) { K.box(P('stone'), [sd * (CW / 2 - 1.5), FH, 0], [3, 0.35, L], 'white'); K.box(P('glass'), [sd * (CW / 2 - 3), FH + 0.65, 0], [0.04, 1.0, L], 'glass'); K.box(P('metal'), [sd * (CW / 2 - 3), FH + 1.17, 0], [0.08, 0.05, L], 'chrome'); K.box(P('lamp'), [sd * (CW / 2 - 3.02), FH - 0.2, 0], [0.04, 0.06, L], 'white'); }
        for (let z = -L / 2 + 8; z < L / 2; z += 16) K.box(P('stone'), [0, FH, z], [CW - 6, 0.35, 3], 'white'); // جسور عرضية
        for (const sd of sides) for (let z = -L / 2 + 4; z <= L / 2 - 4; z += 8) K.cyl(P('stone'), [sd * (CW / 2 - 3.2), 0, z], [sd * (CW / 2 - 3.2), FH, z], 0.3, 0.3, 10, 'white'); }
      const top = F * FH + 0.3;
      if (p.skylight) { for (const sd of [-1, 1]) K.quad(P('glass'), [sd * CW / 2, top, -L / 2], [0, top + 2.2, -L / 2], [0, top + 2.2, L / 2], [sd * CW / 2, top, L / 2], 'glass', [0, 1, 0]); for (let z = -L / 2; z <= L / 2; z += 4) for (const sd of [-1, 1]) K.rod(P('metal'), [sd * CW / 2, top, z], [0, top + 2.2, z], 0.06, 'white'); K.rod(P('metal'), [0, top + 2.2, -L / 2], [0, top + 2.2, L / 2], 0.08, 'white'); }
      else K.box(P('stone'), [0, top, 0], [CW, 0.3, L], 'white');
      // أحواض وكراسي في الوسط
      for (let z = -L / 2 + 6; z < L / 2 - 2; z += 12) { K.box(P('stone'), [0, 0.35, z], [2.4, 0.6, 2.4], 'sandstone'); K.box(P('ground'), [0, 0.66, z], [2.1, 0.04, 2.1], 'soil'); if (K.palmInto && q !== 'low') K.palmInto(P, [0, 0.66, z], 4.5, 'date', rng, q); else K.ball(P('leaves'), [0, 1.2, z], 0.8, 'leaf'); for (const sd of [-1, 1]) { const o = { at: [sd * 2.1, 0.1, z], rot: sd * Math.PI / 2 }; K.box(P('wood'), [0, 0.42, 0], [2.0, 0.08, 0.5], 'woodLight', o); K.box(P('stone'), [0, 0.2, 0], [1.6, 0.4, 0.4], 'offwhite', o); } }
      return K.done('mall_corridor', P, { collider: { type: 'mesh' }, interior: { width: CW, length: L, floors: F } });
    } });

  // ---------- الساحة الوسطى: سلالم كهربائية ومصعد زجاجي ----------
  function escalatorInto(P, o, H, up, col) {
    const L = H / Math.tan(0.52), W = 1.2, X = v => AA.xform(v, o);
    for (const sd of [-1, 1]) { K.quad(P('glass'), X([sd * W / 2, 0.15, -L / 2 - 1]), X([sd * W / 2, 0.15, L / 2 + 1]), X([sd * W / 2, H + 1.1, L / 2 + 1]), X([sd * W / 2, 1.1, -L / 2 - 1]), 'glass', null); K.rod(P('rubber'), X([sd * W / 2, 1.1, -L / 2 - 1]), X([sd * W / 2, H + 1.1, L / 2 - 0.5]), 0.05, 'black'); }
    K.quad(P('metal'), X([-W / 2 - 0.1, 0, -L / 2 - 1]), X([W / 2 + 0.1, 0, -L / 2 - 1]), X([W / 2 + 0.1, H - 0.4, L / 2]), X([-W / 2 - 0.1, H - 0.4, L / 2]), col, [0, -1, 0]);
    const steps = Math.round(L / 0.4); for (let i = 0; i < steps; i++) { const t = i / steps, y = t * H, z = -L / 2 + t * L; K.box(P('metal'), [0, y + 0.12, z], [W - 0.1, 0.06, 0.38], i % 2 ? 'steel' : 'gunmetal', o); }
    K.box(P('metal'), [0, 0.06, -L / 2 - 0.6], [W + 0.2, 0.12, 1.2], 'steel', o); K.box(P('metal'), [0, H + 0.06, L / 2 + 0.6], [W + 0.2, 0.12, 1.2], 'steel', o);
    K.box(P('lamp'), [0, 0.13, -L / 2 - 0.2], [W, 0.01, 0.06], up ? 'green' : 'red', o);
  }
  K.def('mall_atrium', { name: 'ساحة المول الوسطى', nameEn: 'Mall atrium', group: G,
    schema: [{ key: 'height', label: 'ارتفاع الدور', min: 4.5, max: 7, step: 0.5, def: 5.5, unit: 'م' }, { key: 'lift', label: 'مصعد زجاجي يتحرك', type: 'bool', def: true }, { key: 'center', label: 'وسط الساحة', type: 'enum', options: [['fountain', 'نافورة'], ['car', 'سيارة معروضة'], ['tree', 'شجرة كبيرة'], ['stage', 'منصة فعاليات']], def: 'fountain' }],
    presets: { 'نافورة': {}, 'سيارة معروضة': { center: 'car' }, 'منصة فعاليات': { center: 'stage' } },
    generate: (p, q) => {
      const P = K.parts(), H = p.height, R = 12, n = K.sides(q, 16) + 8, rng = AA.rng(p.seed);
      K.cyl(P('stone'), [0, 0, 0], [0, 0.1, 0], R + 3, R + 3, n + 8, 'offwhite'); for (let k = 0; k < 3; k++) K.cyl(P('stone'), [0, 0.1, 0], [0, 0.104, 0], R - k * 3.5, R - k * 3.5 - 0.3, n + 8, k % 2 ? 'sandstone' : 'offwhite');
      // حلقة الدور العلوي وأعمدة
      const ringW = 3; for (let k = 0; k < n + 8; k++) { const a0 = k / (n + 8) * Math.PI * 2, a1 = (k + 1) / (n + 8) * Math.PI * 2, am = (a0 + a1) / 2, Lg = 2 * (R + ringW / 2) * Math.sin(Math.PI / (n + 8)) + 0.05; const o = { at: [Math.cos(am) * (R + ringW / 2), 0, Math.sin(am) * (R + ringW / 2)], rot: -am }; K.box(P('stone'), [0, H, 0], [ringW, 0.4, Lg], 'white', o); K.box(P('glass'), [-ringW / 2, H + 0.7, 0], [0.04, 1.0, Lg], 'glass', o); K.box(P('metal'), [-ringW / 2, H + 1.22, 0], [0.08, 0.05, Lg], 'chrome', o); }
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; K.cyl(P('stone'), [Math.cos(a) * (R + 0.3), 0, Math.sin(a) * (R + 0.3)], [Math.cos(a) * (R + 0.3), H * 2 + 0.5, Math.sin(a) * (R + 0.3)], 0.4, 0.4, 10, 'white'); }
      // قبة زجاجية
      K.dome(P('glass'), [0, H * 2 + 0.5, 0], R + 1, R * 0.45, 4, n + 8, 'glass'); K.cyl(P('stone'), [0, H * 2 + 0.3, 0], [0, H * 2 + 0.6, 0], R + 1.4, R + 1.4, n + 8, 'white', null, { noCaps: true });
      // سلالم كهربائية متقابلة
      escalatorInto(P, { at: [-4, 0.1, -R + 4.5], rot: Math.PI / 2 }, H, true, 'steel'); escalatorInto(P, { at: [-4, 0.1, -R + 6.4], rot: -Math.PI / 2 }, H, false, 'steel');
      // المصعد الزجاجي (يصعد وينزل)
      const ex = R - 2.5; for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.cyl(P('metal'), [ex + dx * 1.1, 0, dz * 1.1], [ex + dx * 1.1, H * 2 + 0.5, dz * 1.1], 0.08, 0.08, 6, 'chrome');
      const Lf = P.custom('lift', LP.mat('glass', { opacity: 0.45, rotor: { pivot: [ex, 0.1, 0], axis: 'y', speed: p.lift ? 0.5 : 0, bob: p.lift ? H : 0 } })), LfM = P.custom('liftFrame', LP.mat('metal', { metalness: 0.5, roughness: 0.3, rotor: { pivot: [ex, 0.1, 0], axis: 'y', speed: p.lift ? 0.5 : 0, bob: p.lift ? H : 0 } }));
      K.cyl(Lf, [ex, 0.25, 0], [ex, 2.6, 0], 1.0, 1.0, 12, 'glass', null, { noCaps: true }); K.cyl(LfM, [ex, 0.1, 0], [ex, 0.25, 0], 1.05, 1.05, 12, 'chrome'); K.cyl(LfM, [ex, 2.6, 0], [ex, 2.8, 0], 1.05, 1.05, 12, 'chrome');
      // وسط الساحة
      if (p.center === 'fountain') { K.cyl(P('stone'), [0, 0.1, 0], [0, 0.6, 0], 4, 4, n + 4, 'sandstone'); K.cyl(P('water'), [0, 0.2, 0], [0, 0.55, 0], 3.7, 3.7, n + 4, 'water'); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; K.cyl(P('water'), [Math.cos(a) * 2.5, 0.55, Math.sin(a) * 2.5], [Math.cos(a) * 1.4, 2.4, Math.sin(a) * 1.4], 0.05, 0.08, 4, 'water2'); } K.cyl(P('water'), [0, 0.55, 0], [0, 3.4, 0], 0.12, 0.2, 6, 'water2'); }
      else if (p.center === 'car') { K.cyl(P('stone'), [0, 0.1, 0], [0, 0.5, 0], 3.5, 3.5, n + 4, 'dark'); K.cyl(P('lamp'), [0, 0.45, 0], [0, 0.5, 0], 3.55, 3.55, n + 4, 'white', null, { noCaps: true }); }
      else if (p.center === 'tree') { K.cyl(P('stone'), [0, 0.1, 0], [0, 0.6, 0], 3, 3, n + 4, 'sandstone'); K.treeInto(P, [0, 0.6, 0], 7, 'round', rng, q); }
      else { K.box(P('wood'), [0, 0.5, 0], [8, 0.8, 5], 'dark'); K.box(P('cloth'), [0, 3.2, -2.4], [8, 4.6, 0.1], 'purple'); for (const x of [-3.8, 3.8]) K.box(P('metal'), [x, 3.0, -2.2], [0.15, 5, 0.15], 'dark'); K.box(P('screen'), [0, 3.6, -2.3], [5, 2.6, 0.05], 'white'); }
      // أكشاك حول الساحة
      for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + 0.6, o = { at: [Math.cos(a) * 8.5, 0.1, Math.sin(a) * 8.5], rot: -a }; kioskInto(P, ['phone', 'sweets', 'glasses', 'coffee'][k], o); }
      return K.done('mall_atrium', P, { collider: { type: 'mesh' }, interior: { radius: R, floors: 2 }, light: { at: [0, H * 2, 0], color: [1, 0.97, 0.9], intensity: 1.3, distance: R * 3 }, spawn: p.center === 'car' && AA.assets.kit_sedan ? [{ id: 'kit_sedan', at: [0, 0.5, 0], rot: 0.7, params: { seed: 3, color: 'red', kind: 'coupe' } }] : undefined });
    } });

  // ---------- الأكشاك ----------
  function kioskInto(P, kind, o) {
    const X = v => AA.xform(v, o), col = { phone: 'blue', sweets: 'pink', glasses: 'black', coffee: 'woodDark', info: 'navy', perfume: 'gold' }[kind] || 'teal';
    K.box(P('wood'), [0, 0.5, 0], [2.4, 1.0, 1.4], 'white', o); K.box(P('paint'), [0, 0.5, 0.71], [2.4, 0.8, 0.02], col, o); K.box(P('stone'), [0, 1.03, 0], [2.6, 0.06, 1.6], 'offwhite', o);
    for (const [x, z] of [[-1.15, -0.65], [1.15, -0.65], [-1.15, 0.65], [1.15, 0.65]]) K.cyl(P('metal'), X([x, 1.05, z]), X([x, 2.6, z]), 0.03, 0.03, 6, 'chrome');
    K.box(P('paint'), [0, 2.65, 0], [2.7, 0.15, 1.7], col, o); K.text(P('neon'), { phone: 'PHONE', sweets: 'SWEETS', glasses: 'OPTICS', coffee: 'COFFEE', info: 'INFO', perfume: 'OUD' }[kind] || 'SHOP', 0, 2.65, 0.86, 0.03, 'white', o);
    if (kind === 'phone') for (let i = 0; i < 10; i++) K.box(P('plastic'), [-1 + (i % 5) * 0.5, 1.2 + Math.floor(i / 5) * 0.35, -0.6], [0.2, 0.3, 0.03], ['red', 'blue', 'black', 'pink', 'white'][i % 5], o);
    if (kind === 'sweets') for (let i = 0; i < 8; i++) K.cyl(P('glass'), X([-0.9 + (i % 4) * 0.6, 1.06, -0.2 + Math.floor(i / 4) * 0.4]), X([-0.9 + (i % 4) * 0.6, 1.35, -0.2 + Math.floor(i / 4) * 0.4]), 0.12, 0.12, 8, ['pink', 'yellow', 'green', 'red'][i % 4]);
    if (kind === 'glasses') for (let i = 0; i < 12; i++) K.box(P('dark'), [-1 + (i % 6) * 0.4, 1.4 + Math.floor(i / 6) * 0.3, -0.62], [0.28, 0.08, 0.03], 'black', o);
    if (kind === 'coffee') { K.box(P('metal'), [0, 1.3, -0.3], [0.7, 0.5, 0.5], 'chrome', o); for (let i = 0; i < 6; i++) K.cyl(P('plastic'), X([-1 + i * 0.4, 1.06, 0.4]), X([-1 + i * 0.4, 1.2, 0.4]), 0.04, 0.05, 6, 'white'); }
    if (kind === 'info') { K.box(P('screen'), [0, 1.35, 0], [0.6, 0.4, 0.04], 'white', o); }
    if (kind === 'perfume') for (let i = 0; i < 8; i++) K.cyl(P('glass'), X([-0.9 + i * 0.26, 1.06, 0]), X([-0.9 + i * 0.26, 1.3, 0]), 0.05, 0.03, 6, 'gold');
  }
  K.def('mall_kiosk', { name: 'كشك مول', nameEn: 'Mall kiosk', group: G,
    schema: [{ key: 'kind', label: 'الكشك', type: 'enum', options: [['phone', 'إكسسوارات جوال'], ['sweets', 'حلويات'], ['glasses', 'نظارات'], ['coffee', 'قهوة'], ['perfume', 'عطور'], ['info', 'مكتب استعلامات']], def: 'phone' }],
    presets: { 'جوالات': {}, 'حلويات': { kind: 'sweets' }, 'استعلامات': { kind: 'info' } },
    generate: (p, q) => { const P = K.parts(); kioskInto(P, p.kind, { at: [0, 0, 0] }); return K.done('mall_kiosk', P, { collider: K.boxCol(2.6, 2.8, 1.6), interact: 'buy' }); } });

  // ---------- ساحة المطاعم ----------
  K.def('food_court', { name: 'ساحة المطاعم', nameEn: 'Food court', group: G,
    schema: [{ key: 'counters', label: 'المطاعم', min: 3, max: 8, step: 1, def: 5 }, { key: 'tables', label: 'الطاولات', min: 4, max: 30, step: 1, def: 16 }],
    presets: { 'متوسطة': {}, 'كبيرة': { counters: 8, tables: 30 } },
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed), W = p.counters * 6, D = 22, n = K.sides(q, 10);
      K.box(P('stone'), [0, 0.05, 0], [W + 4, 0.1, D], 'walk2');
      const names = ['BURGER', 'SHAWARMA', 'PIZZA', 'NOODLES', 'KABSA', 'CHICKEN', 'JUICE', 'DONUTS'], cols = ['red', 'orange', 'green', 'yellow', 'brown', 'red', 'teal', 'pink'];
      for (let i = 0; i < p.counters; i++) { const x = -W / 2 + 3 + i * 6, o = { at: [x, 0.1, -D / 2] };
        K.box(P('stone'), [0, 2.5, 0], [5.8, 5, 4], 'offwhite', o); K.box(P('paint'), [0, 4.3, 2.05], [5.6, 1.1, 0.12], cols[i], o); K.text(P('neon'), names[i], 0, 4.3, 2.12, Math.min(0.1, 4.6 / (names[i].length * 6)), 'white', o);
        K.box(P('wood'), [0, 0.55, 2.3], [5.4, 1.1, 0.6], cols[i], o); K.box(P('stone'), [0, 1.13, 2.3], [5.6, 0.06, 0.8], 'offwhite', o); K.box(P('screen'), [0, 3.1, 2.03], [4.4, 1.0, 0.04], 'white', o); for (let j = 0; j < 3; j++) K.box(P('lamp'), [-1.5 + j * 1.5, 3.1, 2.06], [1.2, 0.8, 0.01], ['yellow', 'orange', 'cream'][j], o); }
      for (let k = 0; k < p.tables; k++) { const cx = (k % Math.ceil(Math.sqrt(p.tables * 1.6))), cz = Math.floor(k / Math.ceil(Math.sqrt(p.tables * 1.6))), nx = Math.ceil(Math.sqrt(p.tables * 1.6)), x = -W / 2 + 2 + cx * (W - 4) / Math.max(1, nx - 1), z = -D / 2 + 7 + cz * 2.8; if (z > D / 2 - 1) continue;
        K.cyl(P('metal'), [x, 0.1, z], [x, 0.8, z], 0.04, 0.04, 6, 'chrome'); K.box(P('plastic'), [x, 0.82, z], [1.0, 0.04, 0.8], 'white');
        for (const [dx, dz] of [[-0.75, 0], [0.75, 0]]) { K.box(P('plastic'), [x + dx, 0.48, z + dz], [0.42, 0.05, 0.42], ['orange', 'teal', 'yellow'][k % 3]); K.box(P('plastic'), [x + dx * 1.27, 0.75, z + dz], [0.05, 0.5, 0.42], ['orange', 'teal', 'yellow'][k % 3]); K.rod(P('metal'), [x + dx, 0.1, z + dz], [x + dx, 0.46, z + dz], 0.02, 'chrome'); }
        if (rng() < 0.4) { K.box(P('plastic'), [x - 0.2, 0.86, z], [0.35, 0.04, 0.26], 'red'); K.cyl(P('plastic'), [x + 0.25, 0.84, z + 0.1], [x + 0.25, 1.0, z + 0.1], 0.04, 0.05, 6, cols[k % 8]); } }
      for (let k = 0; k < 3; k++) K.box(P('plastic'), [W / 2 + 1, 0.5, -4 + k * 4], [0.6, 1.0, 0.6], k === 1 ? 'blue' : 'green');
      return K.done('food_court', P, { collider: { type: 'mesh' }, interior: { width: W + 4, depth: D } });
    } });

  // ---------- عربات التسوق ----------
  function cartInto(P, o, col) {
    const X = v => AA.xform(v, o);
    K.quad(P('metal'), X([-0.28, 0.45, -0.45]), X([0.28, 0.45, -0.45]), X([0.3, 0.45, 0.4]), X([-0.3, 0.45, 0.4]), 'chrome', [0, 1, 0]);
    for (const sd of [-1, 1]) K.quad(P('metal'), X([sd * 0.28, 0.45, -0.45]), X([sd * 0.3, 0.45, 0.4]), X([sd * 0.33, 0.95, 0.45]), X([sd * 0.3, 0.95, -0.45]), 'chrome', [sd, 0, 0]);
    K.quad(P('metal'), X([-0.3, 0.45, 0.4]), X([0.3, 0.45, 0.4]), X([0.33, 0.95, 0.45]), X([-0.33, 0.95, 0.45]), 'chrome', [0, 0, 1]);
    K.rod(P('plastic'), X([-0.32, 1.0, -0.55]), X([0.32, 1.0, -0.55]), 0.025, col); for (const sd of [-1, 1]) { K.rod(P('metal'), X([sd * 0.3, 0.95, -0.45]), X([sd * 0.32, 1.0, -0.55]), 0.015, 'chrome'); K.rod(P('metal'), X([sd * 0.25, 0.45, -0.4]), X([sd * 0.25, 0.08, -0.4]), 0.015, 'chrome'); K.rod(P('metal'), X([sd * 0.25, 0.45, 0.35]), X([sd * 0.25, 0.08, 0.35]), 0.015, 'chrome'); }
    for (const [x, z] of [[-0.25, -0.4], [0.25, -0.4], [-0.25, 0.35], [0.25, 0.35]]) K.cyl(P('rubber'), X([x - 0.02, 0.06, z]), X([x + 0.02, 0.06, z]), 0.06, 0.06, 8, 'black');
  }
  K.def('shopping_cart', { name: 'عربات تسوق', nameEn: 'Shopping carts', group: G,
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['single', 'عربة'], ['row', 'صف عربات متداخلة'], ['corral', 'مظلة تجميع العربات'], ['basket', 'سلال يد']], def: 'single' }, K.color('color', 'لون المقبض', 'red')],
    presets: { 'عربة': {}, 'صف': { kind: 'row' }, 'مظلة تجميع': { kind: 'corral', color: 'blue' } },
    generate: (p, q) => {
      const P = K.parts(), k = p.kind;
      if (k === 'single') cartInto(P, { at: [0, 0, 0] }, p.color);
      else if (k === 'row') for (let i = 0; i < 6; i++) cartInto(P, { at: [0, 0, i * 0.32] }, p.color);
      else if (k === 'corral') { for (const x of [-0.6, 0.6]) { K.box(P('metal'), [x, 0.5, 0], [0.05, 1.0, 4], 'steel'); for (const z of [-2, 2]) K.cyl(P('metal'), [x, 0, z], [x, 2.3, z], 0.04, 0.04, 6, 'steel'); } K.box(P('metal'), [0, 2.35, 0], [1.6, 0.06, 4.4], p.color); K.box(P('paint'), [0, 2.0, 2.05], [1.2, 0.5, 0.04], p.color); K.text(P('neon'), 'CARTS', 0, 2.0, 2.08, 0.03, 'white'); for (let i = 0; i < 8; i++) cartInto(P, { at: [0, 0, -1.6 + i * 0.32] }, p.color); }
      else for (let i = 0; i < 5; i++) { const y = i * 0.12, o = { at: [0, y, 0] }; K.box(P('plastic'), [0, 0.12, 0], [0.45, 0.22, 0.3], p.color, o); K.rod(P('plastic'), AA.xform([-0.18, 0.24, 0], o), AA.xform([0.18, 0.24, 0], o), 0.012, 'black'); }
      return K.done('shopping_cart', P, { collider: K.boxCol(0.7, 1.0, k === 'single' ? 1.0 : 2.4), pickup: k === 'basket' });
    } });

  // ---------- المواقف المكشوفة ----------
  K.def('parking_lot', { name: 'مواقف سيارات', nameEn: 'Parking lot', group: G,
    schema: [{ key: 'rows', label: 'الصفوف المزدوجة', min: 1, max: 6, step: 1, def: 3 }, { key: 'stalls', label: 'المواقف في الصف', min: 4, max: 30, step: 1, def: 14 }, { key: 'shades', label: 'مظلات سيارات', type: 'bool', def: true }, K.color('shadeColor', 'لون المظلات', 'white', [['beige', 'رملي']]), { key: 'fill', label: 'امتلاء السيارات', min: 0, max: 1, step: 0.05, def: 0.55 }, { key: 'trees', label: 'أشجار وجزر', type: 'bool', def: true }],
    presets: { 'مواقف مول': {}, 'صغيرة بدون مظلات': { rows: 1, stalls: 8, shades: false }, 'كبيرة ممتلئة': { rows: 4, stalls: 20, fill: 0.85 } },
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed), sw = 2.6, sl = 5.4, aisle = 7, n = p.stalls, R = p.rows, W = n * sw + 6, blockD = sl * 2 + aisle, D = R * blockD + aisle, sc = p.shadeColor === 'beige' ? 'sand' : p.shadeColor;
      K.box(P('road'), [0, 0.04, 0], [W, 0.08, D], 'asphalt'); for (const [x, z, w, d] of [[0, D / 2, W + 0.3, 0.3], [0, -D / 2, W + 0.3, 0.3], [W / 2, 0, 0.3, D], [-W / 2, 0, 0.3, D]]) K.box(P('concrete'), [x, 0.12, z], [w, 0.2, d], 'curb');
      const spawn = [];
      for (let r = 0; r < R; r++) { const zc = -D / 2 + aisle + r * blockD + sl;
        // خط الوسط بين الصفين وخطوط المواقف
        K.box(P('paint'), [0, 0.085, zc], [n * sw, 0.004, 0.12], 'white');
        for (let i = 0; i <= n; i++) { const x = -n * sw / 2 + i * sw; for (const sd of [-1, 1]) K.box(P('paint'), [x, 0.085, zc + sd * sl / 2], [0.12, 0.004, sl], 'white'); }
        for (let i = 0; i < n; i++) for (const sd of [-1, 1]) { const x = -n * sw / 2 + (i + 0.5) * sw; if (q !== 'low') K.box(P('concrete'), [x, 0.14, zc + sd * 0.6], [1.6, 0.12, 0.18], 'curbRed'); // مصد العجلات قرب خط الوسط
          if (i === 0 && sd < 0) { K.box(P('paint'), [x, 0.086, zc - sl / 2], [sw - 0.2, 0.004, sl - 0.2], 'blue'); K.box(P('paint'), [x, 0.088, zc - sl / 2], [0.8, 0.003, 0.8], 'white'); }
          if (rng() < p.fill && !(i === 0 && sd < 0)) spawn.push({ id: CARS[(rng() * CARS.length) | 0], at: [x, 0.08, zc + sd * sl / 2], rot: sd > 0 ? 0 : Math.PI, params: { seed: (rng() * 1000) | 0, color: CARCOL[(rng() * CARCOL.length) | 0] } }); }
        if (p.shades) { for (let i = 0; i <= n; i += 2) { const x = -n * sw / 2 + i * sw; K.cyl(P('metal'), [x, 0, zc], [x, 3.0, zc], 0.12, 0.12, 8, 'steel'); for (const sd of [-1, 1]) K.rod(P('metal'), [x, 2.9, zc], [x, 2.6, zc + sd * sl * 0.95], 0.08, 'steel'); }
          for (const sd of [-1, 1]) { K.quad(P('cloth2'), [-n * sw / 2, 3.0, zc], [n * sw / 2, 3.0, zc], [n * sw / 2, 2.5, zc + sd * sl], [-n * sw / 2, 2.5, zc + sd * sl], sc, [0, 1, 0]); K.quad(P('cloth2'), [-n * sw / 2, 2.5, zc + sd * sl], [n * sw / 2, 2.5, zc + sd * sl], [n * sw / 2, 3.0, zc], [-n * sw / 2, 3.0, zc], K.c(sc).map(v => v * 0.8), [0, -1, 0]); } }
        if (p.trees) for (const sd of [-1, 1]) { const x = sd * (n * sw / 2 + 1.5); K.box(P('concrete'), [x, 0.15, zc], [2.4, 0.25, sl * 2], 'curb'); K.box(P('grass'), [x, 0.28, zc], [2.1, 0.02, sl * 2 - 0.3], 'grass'); if (q === 'low') { K.cyl(P('wood'), [x, 0.28, zc], [x, 3, zc], 0.15, 0.12, 5, 'trunk'); K.ball(P('leaves'), [x, 3.6, zc], 1.2, 'palmGreen'); } else if (K.palmInto) K.palmInto(P, [x, 0.28, zc], 6, 'washi', rng, q); }
      }
      // أعمدة إنارة في الممرات وأسهم اتجاه
      for (let r = 0; r <= R; r++) { const z = -D / 2 + aisle / 2 + r * blockD; for (let i = -1; i <= 1; i++) { const x = i * W * 0.35; K.cyl(P('metal'), [x, 0, z + aisle / 2 - 0.5], [x, 8, z + aisle / 2 - 0.5], 0.1, 0.08, 8, 'steel'); for (const sd of [-1, 1]) { K.rod(P('metal'), [x, 7.8, z + aisle / 2 - 0.5], [x + sd * 1.2, 8, z + aisle / 2 - 0.5], 0.05, 'steel'); K.box(P('lamp'), [x + sd * 1.25, 7.95, z + aisle / 2 - 0.5], [0.5, 0.12, 0.3], 'white'); } }
        for (let i = -2; i <= 2; i++) { const x = i * W * 0.18, dir = r % 2 ? 1 : -1; K.box(P('paint'), [x, 0.085, z], [1.4, 0.004, 0.25], 'white'); K.tri(P('paint'), [x + dir * 0.7, 0.086, z - 0.45], [x + dir * 1.3, 0.086, z], [x + dir * 0.7, 0.086, z + 0.45], 'white', [0, 1, 0]); } }
      return K.done('parking_lot', P, { collider: { type: 'mesh' }, spawn, parking: { stalls: R * n * 2, filled: spawn.length } });
    } });

  // ---------- مبنى المواقف ----------
  K.def('parking_garage', { name: 'مبنى مواقف', nameEn: 'Parking garage', group: G,
    schema: [{ key: 'floors', label: 'الطوابق', min: 2, max: 6, step: 1, def: 3 }, { key: 'width', label: 'العرض', min: 30, max: 80, step: 2, def: 44, unit: 'م' }, K.color('color', 'لون الواجهة', 'concrete'), { key: 'fill', label: 'امتلاء السيارات', min: 0, max: 1, step: 0.05, def: 0.45 }, { key: 'cutaway', label: 'واجهة مفتوحة للعرض', type: 'bool', def: true }],
    presets: { 'ثلاثة أدوار': {}, 'خمسة أدوار': { floors: 5, width: 60 }, 'فارغ': { fill: 0 } },
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed), F = p.floors, FH = 3.2, W = p.width, D = 34, sw = 2.6, sl = 5.2, c = p.color, spawn = [];
      for (let f = 0; f <= F; f++) { const y = f * FH; K.box(P('concrete'), [0, y + (f === 0 ? 0.05 : 0), 0], [W, f === 0 ? 0.1 : 0.3, D], f === F ? 'concreteDark' : 'concrete');
        if (f < F) { const n = Math.floor((W - 14) / sw), y0 = y + (f === 0 ? 0.1 : 0.15);
          for (const zc of [-D / 2 + sl / 2 + 0.5, D / 2 - sl / 2 - 0.5]) for (let i = 0; i < n; i++) { const x = -W / 2 + 12 + (i + 0.5) * sw; K.box(P('paint'), [x - sw / 2, y0 + 0.003, zc], [0.1, 0.004, sl], 'white'); if (rng() < p.fill) spawn.push({ id: CARS[(rng() * CARS.length) | 0], at: [x, y0, zc], rot: zc > 0 ? Math.PI : 0, params: { seed: (rng() * 1000) | 0, color: CARCOL[(rng() * CARCOL.length) | 0] } }); }
          for (let i = 0; i < n; i++) { const x = -W / 2 + 12 + (i + 0.5) * sw; K.box(P('paint'), [x, y0 + 0.003, 0], [0.8, 0.004, 0.15], 'yellow'); }
          K.text(P('paint'), 'P' + (f + 1), -W / 2 + 6, y0 + 1.6, D / 2 - 6.9, 0.1, 'yellow', { rot: 0 }); } }
      // أعمدة
      for (let x = -W / 2 + 12; x <= W / 2; x += sw * 3) for (const z of [-D / 2 + sl + 0.8, D / 2 - sl - 0.8]) K.box(P('concrete'), [x, F * FH / 2, z], [0.5, F * FH, 0.5], 'concreteDark');
      // المنحدر بين الطوابق (على الجانب الأيسر)
      for (let f = 0; f < F; f++) { const y0 = f * FH, z0 = f % 2 ? D / 2 - 2 : -D / 2 + 2, z1 = f % 2 ? -D / 2 + 2 : D / 2 - 2; K.quad(P('road'), [-W / 2 + 1, y0 + 0.2, z0], [-W / 2 + 7, y0 + 0.2, z0], [-W / 2 + 7, y0 + FH + 0.15, z1], [-W / 2 + 1, y0 + FH + 0.15, z1], 'asphalt2', [0, 1, 0]); K.quad(P('road'), [-W / 2 + 1, y0 + FH + 0.15, z1], [-W / 2 + 7, y0 + FH + 0.15, z1], [-W / 2 + 7, y0 + 0.2, z0], [-W / 2 + 1, y0 + 0.2, z0], 'concreteDark', [0, -1, 0]); }
      // الحواجز الخارجية (الجهة الأمامية مفتوحة للعرض اختيارياً)
      for (let f = 1; f <= F; f++) { const y = f * FH; for (const [x, z, w, d, front] of [[0, -D / 2, W, 0.25, 0], [W / 2, 0, 0.25, D, 0], [-W / 2, 0, 0.25, D, 0], [0, D / 2, W, 0.25, 1]]) { if (front && p.cutaway) continue; K.box(P('stone'), [x, y + 0.6, z], [w, 1.0, d], c); } }
      if (!p.cutaway) for (let f = 0; f < F; f++) for (let i = 0; i < Math.round(W / 4); i++) K.box(P('metal'), [-W / 2 + 2 + i * 4, f * FH + 2.2, D / 2 + 0.1], [0.12, 1.6, 0.12], 'steel');
      // برج الدرج والمصعد ولوحة P
      K.box(P('stone'), [W / 2 - 3, (F * FH + 3) / 2, -D / 2 - 2.5], [6, F * FH + 3, 5], c); K.box(P('glassSolid'), [W / 2 - 3, (F * FH + 3) / 2, -D / 2 + 0.02 - 5.01 + 0.01], [3, F * FH, 0.04], 'glassDark');
      K.box(P('paint'), [W / 2 - 3, F * FH + 1.5, -D / 2 - 5.05], [2.6, 2.6, 0.1], 'blue'); K.text(P('neon'), 'P', W / 2 - 3, F * FH + 1.5, -D / 2 - 5.12, 0.3, 'white', { rot: Math.PI });
      K.box(P('paint'), [-W / 2 + 4, 2.6, D / 2 + 0.2], [5, 0.4, 0.15], 'yellow'); K.text(P('dark'), 'MAX 2.1M', -W / 2 + 4, 2.6, D / 2 + 0.29, 0.035, 'black');
      for (let f = 0; f < F; f++) K.box(P('lamp'), [0, f * FH + FH - 0.1, 0], [W - 14, 0.04, 0.15], 'white');
      return K.done('parking_garage', P, { collider: { type: 'mesh' }, spawn, parking: { floors: F, filled: spawn.length } });
    } });

  // ---------- بوابة المواقف ----------
  K.def('parking_gate', { name: 'بوابة مواقف', nameEn: 'Parking barrier gate', group: G,
    schema: [{ key: 'open', label: 'فتح الذراع', min: 0, max: 1, step: 0.05, def: 0 }, { key: 'machine', label: 'جهاز التذاكر', type: 'enum', options: [['ticket', 'سحب تذكرة'], ['pay', 'جهاز دفع'], ['none', 'بدون']], def: 'ticket' }],
    presets: { 'مغلقة': {}, 'مفتوحة': { open: 1 }, 'جهاز دفع': { machine: 'pay' } },
    generate: (p, q) => {
      const P = K.parts(), a = p.open * 1.45;
      K.box(P('concrete'), [0, 0.1, 0], [1.2, 0.2, 3], 'curbRed'); K.box(P('paint'), [0, 0.6, 0], [0.45, 1.0, 0.45], 'yellow'); K.box(P('paint'), [0, 1.12, 0], [0.5, 0.05, 0.5], 'black');
      const arm = P.custom('arm', LP.mat('paint', { roughness: 0.5, hinge: { pivot: [0.15, 0.95, 0], axis: 'x', angle: 0 } }));
      const L = 4.2, tip = [0.15, 0.95 + Math.sin(a) * L, -Math.cos(a) * L]; for (let i = 0; i < 6; i++) { const t0 = i / 6, t1 = (i + 1) / 6; K.rod(arm, V.lerp([0.15, 0.95, 0], tip, t0), V.lerp([0.15, 0.95, 0], tip, t1), 0.05, i % 2 ? 'red' : 'white'); }
      K.box(P('lamp'), [0, 1.2, 0], [0.12, 0.12, 0.12], p.open > 0.5 ? 'green' : 'red');
      if (p.machine !== 'none') { const o = { at: [-1.2, 0.2, 0.6] }; K.box(P('metal'), [0, 0.6, 0], [0.45, 1.2, 0.35], p.machine === 'pay' ? 'blue' : 'steel', o); K.box(P('screen'), [0, 1.0, 0.18], [0.25, 0.15, 0.01], 'white', o); K.box(P('dark'), [0, 0.75, 0.18], [0.15, 0.03, 0.02], 'black', o); K.box(P('paint'), [0, 1.3, 0], [0.5, 0.15, 0.4], 'yellow', o); }
      return K.done('parking_gate', P, { collider: K.boxCol(1.2, 1.2, 3) });
    } });

  // ---------- لوحات المواقف وأغراضها ----------
  K.def('parking_sign', { name: 'لوحات وأغراض المواقف', nameEn: 'Parking signs & props', group: G,
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['psign', 'لوحة P'], ['level', 'لوحة الطابق والاتجاه'], ['disabled', 'موقف ذوي الإعاقة'], ['wheelstop', 'مصدات عجلات'], ['bump', 'مطب'], ['column', 'حماية عمود'], ['height', 'عارضة الارتفاع'], ['charger', 'شاحن سيارات كهربائية']], def: 'psign' }],
    presets: { 'لوحة P': {}, 'مطب': { kind: 'bump' }, 'شاحن': { kind: 'charger' } },
    generate: (p, q) => {
      const P = K.parts(), k = p.kind;
      if (k === 'psign') { K.cyl(P('metal'), [0, 0, 0], [0, 2.6, 0], 0.05, 0.05, 8, 'steel'); K.box(P('paint'), [0, 2.5, 0.06], [0.7, 0.7, 0.04], 'blue'); K.text(P('paint'), 'P', 0, 2.5, 0.085, 0.09, 'white'); }
      else if (k === 'level') { K.box(P('paint'), [0, 2.6, 0], [1.6, 0.6, 0.06], 'yellow'); for (const x of [-0.6, 0.6]) K.rod(P('metal'), [x, 2.9, 0], [x, 3.2, 0], 0.02, 'steel'); K.text(P('dark'), 'P2  EXIT', 0, 2.6, 0.035, 0.04, 'black'); }
      else if (k === 'disabled') { K.box(P('paint'), [0, 0.01, 0], [2.4, 0.004, 5], 'blue'); K.box(P('paint'), [0, 0.014, 0], [1, 0.003, 1], 'white'); K.cyl(P('metal'), [0, 0, -2.3], [0, 2.0, -2.3], 0.04, 0.04, 6, 'steel'); K.box(P('paint'), [0, 1.8, -2.27], [0.45, 0.45, 0.03], 'blue'); }
      else if (k === 'wheelstop') { for (let i = 0; i < 4; i++) K.box(P('concrete'), [i * 2.6, 0.06, 0], [1.6, 0.12, 0.18], i % 2 ? 'yellow' : 'curb'); }
      else if (k === 'bump') { for (let i = 0; i < 6; i++) K.box(P('rubber'), [-1.5 + i * 0.6 + 0.3, 0.04, 0], [0.6, 0.08, 0.5], i % 2 ? 'yellow' : 'black'); }
      else if (k === 'column') { K.box(P('concrete'), [0, 1.5, 0], [0.5, 3, 0.5], 'concrete'); for (let i = 0; i < 6; i++) K.box(P('rubber'), [0, 0.1 + i * 0.16, 0], [0.56, 0.15, 0.56], i % 2 ? 'yellow' : 'black'); }
      else if (k === 'height') { for (const x of [-3, 3]) K.cyl(P('metal'), [x, 0, 0], [x, 2.6, 0], 0.08, 0.08, 8, 'yellow'); K.box(P('paint'), [0, 2.3, 0], [6, 0.25, 0.2], 'yellow'); for (let i = 0; i < 10; i++) K.box(P('paint'), [-2.7 + i * 0.6, 2.3, 0.11], [0.3, 0.24, 0.01], 'black'); }
      else { K.box(P('metal'), [0, 0.8, 0], [0.5, 1.6, 0.3], 'white'); K.box(P('paint'), [0, 1.35, 0.16], [0.4, 0.2, 0.01], 'green'); K.box(P('screen'), [0, 1.05, 0.16], [0.28, 0.2, 0.01], 'white'); K.rod(P('rubber'), [0.25, 0.9, 0.1], [0.5, 0.3, 0.4], 0.025, 'black'); K.box(P('paint'), [0, 0.01, 1.8], [2.4, 0.004, 3.4], 'green'); }
      return K.done('parking_sign', P, {});
    } });
})(typeof window !== 'undefined' ? window : globalThis);

// Aboden Assets — military/mil-rooms.js — الغرف العسكرية وأثاثها: غرفة (عنبر نوم، غرفة عمليات، مخزن سلاح، مطعم، قاعة إيجاز، عيادة ميدانية)،
// سرير طابقين، خزائن، حامل بنادق، طاولة خرائط، طاولة لاسلكي، سرير ميداني، لوح إيجاز.
(function (g) {
  'use strict';
  const AA = g.AA, K = AA.kit, M = AA.mil;
  const S = M.shade, T = M.tint;

  // ---------- قطع الأثاث (كل واحدة دالة تُستعمل في الغرفة وكأصل مستقل) ----------
  function bunkInto(P, o, levels, col, rng) {
    const W = 0.95, L = 2.0, legs = [[-W / 2, -L / 2], [W / 2, -L / 2], [-W / 2, L / 2], [W / 2, L / 2]], H = levels === 2 ? 1.75 : 0.85;
    for (const [x, z] of legs) K.box(P('metal'), [x, H / 2 + 0.05, z], [0.05, H + 0.1, 0.05], col, o);
    for (let l = 0; l < levels; l++) { const y = 0.42 + l * 0.95;
      K.box(P('metal'), [0, y, 0], [W, 0.05, L], col, o);
      K.box(P('cloth'), [0, y + 0.1, 0], [W - 0.08, 0.14, L - 0.08], 'olive2', o);
      K.box(P('cloth'), [0, y + 0.2, -L / 2 + 0.3], [W - 0.25, 0.1, 0.38], 'white', o);
      K.box(P('cloth'), [0, y + 0.18, 0.25], [W - 0.06, 0.04, L * 0.55], rng() < 0.5 ? 'oliveDark' : 'khaki2', o); // بطانية مطوية
      for (const z of [-L / 2, L / 2]) K.box(P('metal'), [0, y + 0.25, z], [W, 0.04, 0.04], col, o); }
    if (levels === 2) for (let k = 0; k < 4; k++) K.box(P('metal'), [W / 2 + 0.02, 0.55 + k * 0.32, L / 2 - 0.2], [0.03, 0.03, 0.3], col, o); // سلّم
  }
  function lockerInto(P, o, count, col) {
    const w = 0.42, H = 1.85, D = 0.5;
    for (let k = 0; k < count; k++) { const x = (k - (count - 1) / 2) * (w + 0.01);
      K.box(P('metal'), [x, H / 2, 0], [w, H, D], col, o);
      K.box(P('metal'), [x, H / 2 + 0.02, D / 2 + 0.005], [w - 0.04, H - 0.1, 0.01], T(col, 0.05), o);
      for (let s = 0; s < 4; s++) K.box(P('dark'), [x, H - 0.2 - s * 0.03, D / 2 + 0.012], [w * 0.5, 0.01, 0.005], 'black', o); // فتحات تهوية
      K.box(P('chrome'), [x + w / 2 - 0.07, 1.05, D / 2 + 0.02], [0.02, 0.12, 0.02], 'greyLight', o);
      K.text(P('paint'), String(k + 1), x, 1.45, D / 2 + 0.012, 0.012, 'white', o); }
  }
  // حامل جداري: البنادق أفقية فوق بعض على أوتاد (الفوهة يميناً)
  function rackInto(P, o, n, col) {
    const L = 1.25, H = Math.max(1.2, n * 0.2 + 0.4), oo = o || {}, X = (p) => (o ? AA.xform(p, o) : p);
    K.box(P('wood'), [0, H / 2 + 0.1, -0.08], [L + 0.1, H, 0.04], 'woodDark', o);
    for (const x of [-L / 2, L / 2]) K.box(P('wood'), [x, H / 2 + 0.1, -0.02], [0.06, H, 0.1], 'woodDark', o);
    K.box(P('wood'), [0, 0.06, 0], [L + 0.1, 0.12, 0.3], 'woodDark', o);
    for (let k = 0; k < n; k++) { const y = 0.35 + k * 0.2;
      for (const x of [-0.35, 0.3]) K.box(P('metal'), [x, y - 0.03, -0.01], [0.03, 0.03, 0.1], 'gunmetal', o);
      M.gunInto(P, k % 3 === 2 ? 'carbine' : 'assault', col, { at: X([-0.05, y - 0.05, 0.03]), rot: (oo.rot || 0) + Math.PI / 2 }, 1); }
  }
  function mapTableInto(P, o, col) {
    const W = 2.2, D = 1.3, H = 0.9;
    K.box(P('wood'), [0, H, 0], [W, 0.06, D], 'woodDark', o);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.box(P('metal'), [x * (W / 2 - 0.08), H / 2, z * (D / 2 - 0.08)], [0.06, H, 0.06], col, o);
    K.box(P('paint'), [0, H + 0.035, 0], [W - 0.2, 0.01, D - 0.2], 'khaki', o); // الخريطة
    const lines = [['olive', [-0.4, 0.1], [0.5, 0.2]], ['teamRed', [0.3, -0.3], [0.2, 0.4]], ['teamBlue', [-0.7, -0.3], [-0.2, 0.15]]];
    for (const [c, a, s] of lines) K.box(P('paint'), [a[0], H + 0.042, a[1]], [s[0] || 0.04, 0.004, s[1] || 0.04], c, o);
    for (let k = 0; k < 5; k++) K.cyl(P('paint'), [-0.6 + k * 0.3, H + 0.04, 0.2 - (k % 2) * 0.35], [-0.6 + k * 0.3, H + 0.1, 0.2 - (k % 2) * 0.35], 0.025, 0.012, 6, k < 3 ? 'teamBlue' : 'teamRed', o);
    K.cyl(P('lamp'), [0.85, H + 0.04, -0.45], [0.85, H + 0.4, -0.45], 0.012, 0.012, 6, 'gunmetal', o);
  }
  function radioDeskInto(P, o, col) {
    const W = 1.6, D = 0.75, H = 0.76;
    K.box(P('metal'), [0, H, 0], [W, 0.05, D], 'milGrey', o);
    for (const x of [-1, 1]) K.box(P('metal'), [x * (W / 2 - 0.25), H / 2, 0], [0.45, H, D - 0.05], S('milGrey', 0.1), o);
    for (let k = 0; k < 2; k++) { const x = -0.4 + k * 0.75; K.box(P('metal'), [x, H + 0.18, -0.12], [0.55, 0.3, 0.38], col, o); K.box(P('screen'), [x - 0.1, H + 0.22, 0.075], [0.22, 0.12, 0.01], 'white', o); for (let j = 0; j < 3; j++) K.cyl(P('dark'), [x + 0.1 + j * 0.06, H + 0.14, 0.07], [x + 0.1 + j * 0.06, H + 0.14, 0.1], 0.02, 0.02, 6, 'black', o); }
    K.rod(P('metal'), [0.55, H + 0.33, -0.2], [0.55, H + 1.1, -0.25], 0.008, 'black', o); // هوائي
    K.box(P('dark'), [-0.1, H + 0.05, 0.25], [0.18, 0.06, 0.1], 'black', o); K.rod(P('dark'), [-0.1, H + 0.08, 0.25], [-0.25, H + 0.25, 0.1], 0.006, 'black', o); // سماعة
  }
  function cotInto(P, o, col) {
    for (const x of [-0.35, 0.35]) K.box(P('metal'), [x, 0.4, 0], [0.04, 0.04, 1.95], 'gunmetal', o);
    for (const z of [-0.85, 0, 0.85]) for (const x of [-1, 1]) K.rod(P('metal'), [x * 0.35, 0.4, z], [x * 0.2, 0, z + 0.1], 0.015, 'gunmetal', o);
    K.box(P('cloth'), [0, 0.43, 0], [0.7, 0.03, 1.9], col, o);
  }
  function boardInto(P, o) {
    K.box(P('metal'), [0, 1.5, 0], [2.0, 1.1, 0.04], 'greyLight', o); K.box(P('paint'), [0, 1.5, 0.022], [1.9, 1.0, 0.005], 'white', o);
    for (let k = 0; k < 4; k++) K.box(P('paint'), [-0.6 + k * 0.4, 1.6 - (k % 2) * 0.25, 0.026], [0.3, 0.02, 0.003], ['teamBlue', 'teamRed', 'olive', 'black'][k], o);
    for (const x of [-0.9, 0.9]) K.rod(P('metal'), [x, 0, 0.1], [x, 1.5, 0], 0.02, 'gunmetal', o);
  }
  function benchInto(P, o, L) { K.box(P('wood'), [0, 0.45, 0], [L, 0.05, 0.35], 'woodDark', o); for (const x of [-L / 2 + 0.15, L / 2 - 0.15]) K.box(P('metal'), [x, 0.22, 0], [0.05, 0.44, 0.3], 'gunmetal', o); }
  function tableInto(P, o, L) { K.box(P('metal'), [0, 0.76, 0], [L, 0.04, 0.8], 'greyLight', o); for (const x of [-L / 2 + 0.1, L / 2 - 0.1]) for (const z of [-0.3, 0.3]) K.box(P('metal'), [x, 0.38, z], [0.04, 0.76, 0.04], 'gunmetal', o); }
  M.furniture = { bunkInto, lockerInto, rackInto, mapTableInto, radioDeskInto, cotInto, boardInto, benchInto, tableInto };

  // ---------- الغرفة ----------
  M.def('room', { name: 'غرفة عسكرية', nameEn: 'Military room', group: 'mil_rooms',
    schema: [{ key: 'kind', label: 'نوع الغرفة', type: 'enum', options: [['dorm', 'عنبر نوم'], ['ops', 'غرفة عمليات'], ['armory', 'مخزن سلاح'], ['mess', 'مطعم'], ['briefing', 'قاعة إيجاز'], ['medical', 'عيادة ميدانية']], def: 'dorm' },
      { key: 'width', label: 'العرض', min: 4, max: 12, step: 0.5, def: 7, unit: 'م' }, { key: 'depth', label: 'العمق', min: 4, max: 10, step: 0.5, def: 6, unit: 'م' },
      M.camo('wall', 'لون الجدار', 'khaki'), M.camo('metal', 'لون المعدن', 'olive'), { key: 'walls', label: 'الجدران', type: 'enum', options: [['back2', 'جداران (للعرض)'], ['all', 'أربعة'], ['none', 'بدون']], def: 'back2' }],
    presets: { 'عنبر': {}, 'عمليات': { kind: 'ops', wall: 'milGrey' }, 'مخزن سلاح': { kind: 'armory', width: 6 }, 'مطعم': { kind: 'mess', width: 9 }, 'إيجاز': { kind: 'briefing' }, 'عيادة': { kind: 'medical', wall: 'white' } },
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed), W = p.width, D = p.depth, H = 3, t = 0.2, col = p.metal;
      K.floorInto(P, W, D, 0.1, 'concrete', rng, q);
      const walls = p.walls === 'none' ? [] : p.walls === 'all' ? [0, 1, 2, 3] : [2, 3];
      const face = [[W, [0, 0, D / 2 + t / 2], 0], [D + 2 * t, [W / 2 + t / 2, 0, 0], Math.PI / 2], [W, [0, 0, -D / 2 - t / 2], Math.PI], [D + 2 * t, [-W / 2 - t / 2, 0, 0], -Math.PI / 2]];
      for (const k of walls) { const [L, at, rot] = face[k], o = { at, rot };
        K.box(P('stone'), [0, H / 2 + 0.1, 0], [L, H, t], p.wall, o); K.box(P('stone'), [0, 0.35, -t / 2 - 0.005], [L - 0.02, 0.5, 0.01], S(p.wall, 0.25), { at, rot }); // إزار داكن من الداخل
        K.box(P('lamp'), [0, H - 0.1, -t / 2 - 0.06], [1.2, 0.06, 0.1], 'white', o); }
      const k = p.kind, ix = (x, z, r) => ({ at: [x, 0.1, z], rot: r || 0 });
      if (k === 'dorm') { const n = Math.max(1, Math.floor((W - 1) / 1.4)); for (let i = 0; i < n; i++) bunkInto(P, ix(-W / 2 + 0.9 + i * 1.4, -D / 2 + 1.15), 2, col, rng); lockerInto(P, ix(-W / 2 + 0.35, D / 2 - 1.6, Math.PI / 2), Math.min(6, Math.floor(D / 0.5) - 3), col); }
      if (k === 'ops') { mapTableInto(P, ix(0, 0.3), col); radioDeskInto(P, ix(-W / 2 + 0.5, -0.5, Math.PI / 2), col); radioDeskInto(P, ix(W / 2 - 1.2, -D / 2 + 0.45), col); boardInto(P, ix(-0.6, -D / 2 + 0.1)); for (let i = 0; i < 4; i++) K.box(P('screen'), [-W / 2 + 0.11, 1.9, -D / 2 + 1 + i * 1.1], [0.02, 0.6, 0.95], 'white'); }
      if (k === 'armory') { const n = Math.max(1, Math.floor((W - 1) / 1.9)); for (let i = 0; i < n; i++) rackInto(P, ix(-W / 2 + 1.2 + i * 1.9, -D / 2 + 0.12), 6, 'gunmetal'); for (let i = 0; i < 3; i++) M.crate(name => P(name), [-W / 2 + 0.6, 0.1 + i * 0.32, D / 2 - 1.2], [0.9, 0.3, 0.45], 'olive', { rot: Math.PI / 2 }, i % 2 ? 'metal' : 'wood'); lockerInto(P, ix(W / 2 - 0.35, 0.5, -Math.PI / 2), 4, col); }
      if (k === 'mess') { const rows = Math.max(1, Math.floor((D - 1.5) / 1.8)), L = Math.min(3.2, W - 2); for (let r = 0; r < rows; r++) for (const x of (W > 7 ? [-W / 4, W / 4] : [0])) { const z = -D / 2 + 1.6 + r * 1.8; tableInto(P, ix(x, z), L * (W > 7 ? 0.8 : 1)); benchInto(P, ix(x, z - 0.6), L * (W > 7 ? 0.8 : 1)); benchInto(P, ix(x, z + 0.6), L * (W > 7 ? 0.8 : 1)); } K.box(P('metal'), [0, 0.55, -D / 2 + 0.4], [W - 1, 0.9, 0.6], 'greyLight'); for (let i = 0; i < 4; i++) K.box(P('chrome'), [-1.2 + i * 0.8, 1.02, -D / 2 + 0.4], [0.6, 0.06, 0.45], 'greyLight'); }
      if (k === 'briefing') { boardInto(P, ix(0, -D / 2 + 0.15)); const rows = Math.max(2, Math.floor((D - 2) / 0.9)); for (let r = 0; r < rows; r++) for (const x of [-W / 4, W / 4]) benchInto(P, ix(x, -D / 2 + 1.8 + r * 0.9), W / 2 - 0.6); K.box(P('wood'), [W / 2 - 1.2, 0.6, -D / 2 + 0.9], [0.6, 1.0, 0.45], 'woodDark'); }
      if (k === 'medical') { const n = Math.max(1, Math.floor((W - 1) / 1.2)); for (let i = 0; i < n; i++) cotInto(P, ix(-W / 2 + 0.8 + i * 1.2, -D / 2 + 1.2), 'white'); K.box(P('metal'), [W / 2 - 0.35, 1.0, D / 2 - 1.2], [0.5, 1.8, 0.9], 'white'); K.box(P('paint'), [W / 2 - 0.6, 1.3, D / 2 - 1.2], [0.01, 0.3, 0.1], 'red'); K.box(P('paint'), [W / 2 - 0.6, 1.3, D / 2 - 1.2], [0.01, 0.1, 0.3], 'red'); tableInto(P, ix(0, D / 2 - 1.2), 1.6); }
      return M.done('room', P, { collider: K.boxCol(W, 0.1, D), interior: { width: W, depth: D, height: H, floorTop: 0.1 }, light: { at: [0, H - 0.3, 0], color: [1, 0.95, 0.85], intensity: 1.4, distance: Math.max(W, D) * 1.4 } });
    } });

  // ---------- أثاث مستقل ----------
  const piece = (id, name, nameEn, schema, presets, fn, col) => M.def(id, { name, nameEn, group: 'mil_rooms', schema, presets, generate: (p, q) => { const P = K.parts(), rng = AA.rng(p.seed); fn(P, p, rng); return M.done(id, P, { collider: col(p) }); } });
  piece('bunk_bed', 'سرير طابقين', 'Bunk bed', [{ key: 'levels', label: 'الطوابق', min: 1, max: 2, step: 1, def: 2 }, M.camo('color', 'اللون', 'olive')], { 'طابقين': {}, 'مفرد': { levels: 1 } }, (P, p, r) => bunkInto(P, null, p.levels, p.color, r), p => K.boxCol(1, p.levels === 2 ? 1.9 : 1, 2.05));
  piece('locker', 'خزائن', 'Lockers', [{ key: 'count', label: 'العدد', min: 1, max: 8, step: 1, def: 4 }, M.camo('color', 'اللون', 'olive')], { 'أربع': {}, 'رمادية': { color: 'milGrey', count: 6 } }, (P, p) => lockerInto(P, null, p.count, p.color), p => K.boxCol(p.count * 0.43, 1.85, 0.5));
  piece('weapon_rack', 'حامل بنادق', 'Weapon rack', [{ key: 'count', label: 'البنادق', min: 0, max: 10, step: 1, def: 6 }, M.camo('color', 'لون البنادق', 'black')], { 'ممتلئ': {}, 'فارغ': { count: 0 } }, (P, p) => rackInto(P, null, p.count, p.color), p => K.boxCol(1.35, Math.max(1.2, p.count * 0.2 + 0.5), 0.3));
  piece('map_table', 'طاولة خرائط', 'Map table', [M.camo('color', 'لون الأرجل', 'olive')], {}, (P, p) => mapTableInto(P, null, p.color), () => K.boxCol(2.2, 1, 1.3));
  piece('radio_desk', 'طاولة لاسلكي', 'Radio desk', [M.camo('color', 'لون الأجهزة', 'olive')], {}, (P, p) => radioDeskInto(P, null, p.color), () => K.boxCol(1.6, 1.2, 0.75));
  piece('cot', 'سرير ميداني', 'Field cot', [M.camo('color', 'لون القماش', 'olive')], { 'زيتي': {}, 'أبيض (عيادة)': { color: 'white' } }, (P, p) => cotInto(P, null, p.color), () => K.boxCol(0.75, 0.45, 1.95));
  piece('briefing_board', 'لوح إيجاز', 'Briefing board', [], {}, (P) => boardInto(P, null), () => K.boxCol(2, 2.05, 0.2));
})(typeof window !== 'undefined' ? window : globalThis);

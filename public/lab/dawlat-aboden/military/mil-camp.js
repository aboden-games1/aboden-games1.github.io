// Aboden Assets — military/mil-camp.js — المعسكر: أسوار وحواجز، برج حراسة، نقطة تفتيش، دشمة، خيام، سارية علم، مهبط، رادار،
// برج اتصالات، مولد، شبكة تمويه، كشاف، ميدان تدريب، أهداف رماية
(function (g) {
  'use strict';
  const AA = g.AA, K = AA.kit, V = AA.v, M = AA.mil, LP = AA.lp;
  const S = M.shade, T = M.tint;

  // ---------- سور / حاجز ----------
  M.def('fence', { name: 'سور وحاجز', nameEn: 'Perimeter fence', group: 'mil_camp',
    schema: [{ key: 'style', label: 'النوع', type: 'enum', options: [['chain', 'شبك بسلك شائك'], ['hesco', 'سلال ترابية'], ['twall', 'جدار خرساني T'], ['sandbag', 'أكياس رمل'], ['wire', 'سلك شائك ملفوف']], def: 'chain' },
      { key: 'length', label: 'الطول', min: 2, max: 20, step: 0.5, def: 8, unit: 'م' }, { key: 'height', label: 'الارتفاع', min: 0.8, max: 4, step: 0.1, def: 2.4, unit: 'م' }, M.camo('color', 'اللون', 'tan')],
    presets: { 'شبك': {}, 'سلال ترابية': { style: 'hesco', height: 2.2 }, 'جدار T': { style: 'twall', height: 3.6 }, 'أكياس رمل': { style: 'sandbag', height: 1.2, length: 5 }, 'سلك شائك': { style: 'wire', height: 0.9 } },
    generate: (p, q) => {
      const P = K.parts(), L = p.length, H = p.height, rng = AA.rng(p.seed);
      if (p.style === 'chain') {
        const n = Math.max(1, Math.round(L / 2.5));
        for (let i = 0; i <= n; i++) { const x = -L / 2 + L * i / n; K.rod(P('metal'), [x, 0, 0], [x, H, 0], 0.035, 'steel'); K.rod(P('metal'), [x, H, 0], [x, H + 0.4, -0.25], 0.025, 'steel'); }
        K.box(P.custom('mesh', LP.mat('metal', { metalness: 0.4, roughness: 0.5, opacity: 0.5, doubleSided: true })), [0, H / 2 + 0.05, 0], [L, H - 0.1, 0.01], 'greyLight');
        K.rod(P('metal'), [-L / 2, H - 0.05, 0], [L / 2, H - 0.05, 0], 0.02, 'steel'); K.rod(P('metal'), [-L / 2, 0.08, 0], [L / 2, 0.08, 0], 0.015, 'steel');
        for (const k of [0.15, 0.3]) K.rod(P('metal'), [-L / 2, H + k * 1.2, -k * 0.75], [L / 2, H + k * 1.2, -k * 0.75], 0.007, 'steel', null, 3);
        M.wire(P('metal'), -L / 2, L / 2, H + 0.25, -0.12, 0.17);
      } else if (p.style === 'hesco') {
        const n = Math.max(1, Math.round(L / 1.1)), w = L / n;
        for (let i = 0; i < n; i++) { const x = -L / 2 + w * (i + 0.5); K.box(P('stone'), [x, H / 2, 0], [w - 0.02, H, 1.05], rng() < 0.3 ? 'hesco' : p.color === 'tan' ? 'sandbag' : p.color); K.box(P('stone'), [x, H + 0.02, 0], [w - 0.12, 0.04, 0.95], S('sandbag', 0.12));
          for (const z of [0.53, -0.53]) { for (const y of [H * 0.33, H * 0.66, H - 0.02]) K.box(P('metal'), [x, y, z], [w - 0.02, 0.02, 0.012], 'steel'); for (const dx of [-0.5, 0.5]) K.box(P('metal'), [x + dx * (w - 0.04), H / 2, z], [0.02, H, 0.012], 'steel'); } }
      } else if (p.style === 'twall') {
        const n = Math.max(1, Math.round(L / 1.25)), w = L / n;
        for (let i = 0; i < n; i++) { const x = -L / 2 + w * (i + 0.5), c = rng() < 0.4 ? S('milConcrete', 0.06) : 'milConcrete'; K.box(P('stone'), [x, H / 2 + 0.25, 0], [w - 0.03, H - 0.5, 0.3], c); K.extrude(P('stone'), [[-0.7, 0], [0.7, 0], [0.7, 0.2], [0.15, 0.5], [-0.15, 0.5], [-0.7, 0.2]], 'x', x - w / 2 + 0.015, x + w / 2 - 0.015, c);
          K.box(P('metal'), [x, H - 0.1, 0], [0.1, 0.1, 0.32], 'steel'); }
      } else if (p.style === 'sandbag') {
        const rows = Math.max(2, Math.round(H / 0.13)); M.sandbags(P('cloth'), -L / 2, L / 2, 0.16, rows, p.color === 'tan' ? 'sandbag' : p.color, null, rng); M.sandbags(P('cloth'), -L / 2, L / 2, -0.16, rows, p.color === 'tan' ? 'sandbag' : p.color, null, rng);
      } else {
        const r = H / 2; for (const [dz, y] of [[0.35, r], [-0.35, r], [0, r * 2.4]]) M.wire(P('metal'), -L / 2, L / 2, y, dz, r);
        const n = Math.max(1, Math.round(L / 3)); for (let i = 0; i <= n; i++) { const x = -L / 2 + L * i / n; K.rod(P('metal'), [x, 0, 0], [x, H * 1.6, 0], 0.02, 'gunmetal'); }
      }
      const D = p.style === 'hesco' ? 1.05 : p.style === 'wire' ? 1.4 : 0.6;
      return M.done('fence', P, { collider: K.boxCol(L, H, D), snap: { length: L } });
    } });

  // ---------- برج حراسة ----------
  M.def('guard_tower', { name: 'برج حراسة', nameEn: 'Guard tower', group: 'mil_camp',
    schema: [{ key: 'height', label: 'ارتفاع المنصة', min: 2.5, max: 8, step: 0.5, def: 4.5, unit: 'م' }, { key: 'walls', label: 'الجدار', type: 'enum', options: [['wood', 'خشب'], ['sandbag', 'أكياس رمل'], ['metal', 'صاج']], def: 'wood' },
      { key: 'light', label: 'كشاف', type: 'bool', def: true }, M.camo('color', 'اللون', 'olive')],
    presets: { 'خشبي': {}, 'أكياس رمل': { walls: 'sandbag', height: 3.5 }, 'صاج عالي': { walls: 'metal', height: 7, color: 'milGrey' } },
    generate: (p, q) => {
      const P = K.parts(), H = p.height, W = 2.6, h = 1.1, rng = AA.rng(p.seed), Wd = P('wood');
      for (const x of [1, -1]) for (const z of [1, -1]) K.rod(Wd, [x * W * 0.55, 0, z * W * 0.55], [x * W * 0.45, H, z * W * 0.45], 0.09, 'woodDark', null, 4);
      for (let k = 0; k < 2; k++) { const y0 = H * k / 2 + 0.3, y1 = H * (k + 1) / 2; for (const [a, b] of [[[1, 1], [-1, 1]], [[1, -1], [-1, -1]], [[1, 1], [1, -1]], [[-1, 1], [-1, -1]]]) K.rod(Wd, [a[0] * W * 0.53, y0, a[1] * W * 0.53], [b[0] * W * 0.49, y1, b[1] * W * 0.49], 0.035, 'wood', null, 4); }
      K.box(Wd, [0, H + 0.08, 0], [W + 0.2, 0.16, W + 0.2], 'wood');
      const wc = p.walls === 'metal' ? p.color : 'woodLight';
      if (p.walls === 'sandbag') for (const [rot, z] of [[0, W / 2 - 0.05], [Math.PI, W / 2 - 0.05], [Math.PI / 2, W / 2 - 0.05], [-Math.PI / 2, W / 2 - 0.05]]) M.sandbags(P('cloth'), -W / 2 + 0.1, W / 2 - 0.1, z, 7, 'sandbag', { at: [0, H + 0.16, 0], rot }, rng);
      else for (const [rot] of [[0], [Math.PI], [Math.PI / 2], [-Math.PI / 2]]) { const o = { at: [0, H + 0.16, 0], rot }; K.box(P(p.walls === 'metal' ? 'metal' : 'wood'), [0, h / 2, W / 2 + 0.05], [W + 0.2, h, 0.08], wc, o); if (p.walls === 'wood') for (let i = 0; i < 4; i++) K.box(Wd, [0, 0.15 + i * 0.27, W / 2 + 0.1], [W + 0.2, 0.03, 0.02], S('woodLight', 0.15), o); }
      for (const x of [1, -1]) for (const z of [1, -1]) K.rod(Wd, [x * W * 0.48, H + 0.16, z * W * 0.48], [x * W * 0.48, H + 2.3, z * W * 0.48], 0.05, 'woodDark', null, 4);
      K.extrude(P('metal'), [[-W / 2 - 0.4, 0], [W / 2 + 0.4, 0], [W / 2 + 0.4, 0.08], [0, 0.55], [-W / 2 - 0.4, 0.08]], 'z', -W / 2 - 0.4, W / 2 + 0.4, p.color, { at: [0, H + 2.3, 0] });
      // سلم
      const lz = W / 2 + 0.6; for (const x of [0.25, -0.25]) K.rod(P('metal'), [x, 0, lz + 0.5], [x, H + 0.2, lz - 0.45], 0.03, 'steel', null, 4); for (let i = 1; i < Math.floor(H / 0.32); i++) { const t = i * 0.32 / (H + 0.2); K.rod(P('metal'), [-0.25, t * (H + 0.2), lz + 0.5 - t * 0.95], [0.25, t * (H + 0.2), lz + 0.5 - t * 0.95], 0.02, 'steel', null, 4); }
      if (p.light) { const at = [W / 2 - 0.2, H + 1.4, W / 2 - 0.2]; K.box(P('metal'), V.add(at, [0, -0.15, 0]), [0.1, 0.3, 0.1], 'gunmetal'); K.cyl(P('metal'), V.add(at, [0, 0.05, -0.15]), V.add(at, [0, 0.12, 0.15]), 0.16, 0.18, 10, 'gunmetal'); K.cyl(P('lamp'), V.add(at, [0, 0.12, 0.15]), V.add(at, [0, 0.13, 0.17]), 0.15, 0.15, 10, 'white'); }
      return M.done('guard_tower', P, { collider: K.boxCol(W + 0.4, H + 2.9, W + 0.4), lookout: [0, H + 0.2, 0] });
    } });

  // ---------- نقطة تفتيش ----------
  M.def('checkpoint', { name: 'نقطة تفتيش', nameEn: 'Checkpoint', group: 'mil_camp',
    schema: [{ key: 'open', label: 'فتح الحاجز', min: 0, max: 1, step: 0.05, def: 0 }, { key: 'width', label: 'عرض الممر', min: 3, max: 8, step: 0.5, def: 5, unit: 'م' }, M.camo('color', 'لون الكشك', 'olive'), { key: 'spikes', label: 'شريط مسامير', type: 'bool', def: true }],
    presets: { 'مغلق': {}, 'مفتوح': { open: 1 }, 'صحراوي': { color: 'tan', width: 6 } },
    generate: (p, q) => {
      const P = K.parts(), Wd = p.width, rng = AA.rng(p.seed), bx = -Wd / 2 - 1.3, o = { at: [bx, 0, 0], rot: Math.PI / 2 };
      // الكشك
      K.box(P('stone'), [bx, 0.08, 0], [2.0, 0.16, 2.2], 'milConcrete');
      K.box(P('paint'), [bx, 1.35, 0], [1.8, 2.4, 2.0], p.color); K.box(P('metal'), [bx, 2.62, 0], [2.1, 0.14, 2.3], S(p.color, 0.25));
      for (const [rot, w] of [[0, 1.2], [Math.PI / 2, 1.2], [Math.PI, 1.2]]) K.win(P, 0, 1.55, w, 0.75, { at: [bx + (rot === Math.PI / 2 ? 0.9 : 0), 0, rot === 0 ? 1.0 : rot === Math.PI ? -1.0 : 0], rot }, { frame: 'gunmetal', sill: false });
      K.door(P, 0.2, 0.8, 2.0, { at: [bx - 0.9, 0.16, 0], rot: -Math.PI / 2 }, 'gunmetal');
      M.sandbags(P('cloth'), -1.2, 1.2, 1.45, 6, 'sandbag', { at: [bx, 0, 0], rot: 0 }, rng);
      // الحاجز: ذراع يدور حول المفصل
      const piv = [-Wd / 2 - 0.1, 1.0, 0], a = p.open * 1.45, arm = P.custom('boom', LP.mat('paint', { roughness: 0.5, hinge: { pivot: piv, axis: 'z' } }));
      K.box(P('metal'), [piv[0], 0.5, 0], [0.4, 1.0, 0.4], 'yellow'); K.box(P('metal'), [piv[0] - 0.35, 0.9, 0], [0.35, 0.35, 0.3], 'gunmetal');
      const n = 8; for (let i = 0; i < n; i++) { const t0 = i / n * (Wd + 0.2), t1 = (i + 1) / n * (Wd + 0.2), c = i % 2 ? 'red' : 'white', m = (t0 + t1) / 2; K.box(arm, [piv[0] + Math.cos(a) * m, piv[1] + Math.sin(a) * m, 0], [t1 - t0, 0.1, 0.1], c, null, a); }
      K.box(P('metal'), [Wd / 2 + 0.15, 0.45, 0], [0.12, 0.9, 0.12], 'gunmetal'); K.box(P('metal'), [Wd / 2 + 0.15, 0.95, 0], [0.25, 0.1, 0.18], 'yellow');
      // لوحة قف
      K.rod(P('metal'), [-Wd / 2 - 0.2, 0, 2.4], [-Wd / 2 - 0.2, 2.0, 2.4], 0.03, 'steel'); K.cyl(P('paint'), [-Wd / 2 - 0.2, 2.05, 2.42], [-Wd / 2 - 0.2, 2.05, 2.45], 0.34, 0.34, 8, 'red', null, { rot: Math.PI / 8 }); K.text(P('stone'), 'STOP', -Wd / 2 - 0.2, 2.05, 2.455, 0.035, 'white');
      if (p.spikes) { K.box(P('metal'), [0.5, 0.025, 3.2], [Wd - 0.6, 0.05, 0.25], 'gunmetal'); for (let i = 0; i < Math.round((Wd - 0.8) / 0.18); i++) K.cyl(P('metal'), [-Wd / 2 + 0.8 + i * 0.18 + 0.5, 0.05, 3.2], [-Wd / 2 + 0.8 + i * 0.18 + 0.5, 0.11, 3.2], 0.025, 0.004, 4, 'steel'); }
      for (const [x, z] of [[Wd / 2 + 1.2, -3], [-Wd / 2 - 1.5, -3.2], [Wd / 2 + 1.0, 3.5]]) K.box(P('stone'), [x, 0.45, z], [1.2, 0.9, 0.5], 'milConcrete');
      return M.done('checkpoint', P, { collider: { type: 'box', size: [2.1, 2.7, 2.3], center: [bx, 1.35, 0] }, lane: [0, 0, 0], laneWidth: Wd });
    } });

  // ---------- بوابة نقطة تفتيش فوق الطريق ----------
  // عمودان شبكيان وجسر علوي يمر فوق الطريق، ولوحة «SECURITY CHECK POINT» بإشارة قف، وأضواء تحذير وكاميرات وحواجز خرسانية
  M.def('gantry', { name: 'بوابة نقطة تفتيش', nameEn: 'Checkpoint gantry', group: 'mil_camp',
    schema: [{ key: 'width', label: 'عرض الطريق', min: 6, max: 24, step: 1, def: 16, unit: 'م' }, { key: 'height', label: 'الارتفاع', min: 5, max: 9, step: 0.5, def: 6.5, unit: 'م' }, M.camo('color', 'لون الهيكل', 'tan'), { key: 'barriers', label: 'حواجز خرسانية', type: 'bool', def: true }],
    presets: { 'صحراوية': {}, 'رمادية': { color: 'milGrey' }, 'طريق ضيق': { width: 9 } },
    generate: (p, q) => {
      const P = K.parts(), W = p.width, H = p.height, X0 = W / 2 + 0.7, Mt = P('metal'), Pt = P('paint'), St = P('stone'), Lm = P('lamp'), col = p.color, n = K.sides(q, 6);
      // العمودان: أربع زوايا ودعامات متقاطعة
      for (const s of [-1, 1]) { const cx = s * X0;
        K.box(St, [cx, 0.25, 0], [1.6, 0.5, 1.6], 'milConcrete');
        for (const [dx, dz] of [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]]) K.rod(Mt, [cx + dx, 0.5, dz], [cx + dx, H + 0.6, dz], 0.06, col);
        for (let y = 0.5; y < H; y += 1.1) for (const [a0, a1] of [[[-0.45, -0.45], [0.45, -0.45]], [[0.45, 0.45], [-0.45, 0.45]], [[-0.45, -0.45], [-0.45, 0.45]], [[0.45, -0.45], [0.45, 0.45]]]) {
          K.rod(Mt, [cx + a0[0], y, a0[1]], [cx + a1[0], y + 1.1, a1[1]], 0.03, col); K.rod(Mt, [cx + a0[0], y + 1.1, a0[1]], [cx + a1[0], y + 1.1, a1[1]], 0.03, col); }
        // خطوط تحذير صفراء وسوداء أسفل العمود
        for (let k = 0; k < 6; k++) K.box(Pt, [cx, 0.62 + k * 0.22, 0.56], [1.0, 0.22, 0.04], k % 2 ? '#1c1c1c' : 'yellow');
        // ضوء تحذير وكاميرا فوق العمود
        K.cyl(Mt, [cx, H + 0.6, 0], [cx, H + 0.75, 0], 0.18, 0.18, n, 'gunmetal'); K.cyl(Lm, [cx, H + 0.75, 0], [cx, H + 1.0, 0], 0.15, 0.12, n, 'orange');
        K.box(Mt, [cx - s * 0.3, H + 0.2, 0.7], [0.18, 0.16, 0.4], 'white'); K.box(P('dark'), [cx - s * 0.3, H + 0.2, 0.91], [0.1, 0.1, 0.02], '#111');
      }
      // الجسر العلوي: وتران وشبكة مثلثات
      const y0 = H - 0.9, y1 = H + 0.3, nb = Math.max(4, Math.round(2 * X0 / 1.4));
      for (const z of [-0.4, 0.4]) { K.rod(Mt, [-X0, y0, z], [X0, y0, z], 0.07, col); K.rod(Mt, [-X0, y1, z], [X0, y1, z], 0.07, col);
        for (let i = 0; i < nb; i++) { const xa = -X0 + i * 2 * X0 / nb, xb = xa + 2 * X0 / nb; K.rod(Mt, [xa, i % 2 ? y0 : y1, z], [xb, i % 2 ? y1 : y0, z], 0.035, col); } }
      for (let i = 0; i <= nb; i++) { const x = -X0 + i * 2 * X0 / nb; K.rod(Mt, [x, y0, -0.4], [x, y0, 0.4], 0.03, col); K.rod(Mt, [x, y1, -0.4], [x, y1, 0.4], 0.03, col); }
      // اللوحة: بيضاء بإطار أحمر، على الوجهين
      const BW = Math.min(W * 0.62, 10.5), BH = 1.7, by = y0 - BH / 2 - 0.15;
      K.box(Pt, [0, by, 0], [BW + 0.16, BH + 0.16, 0.16], 'red'); K.box(Pt, [0, by, 0], [BW, BH, 0.2], 'white');
      for (const r of [0, Math.PI]) { const o = { at: [0, 0, 0], rot: r }, z = 0.105, cell = Math.min(0.085, BW / 70);
        K.cyl(Pt, [-BW / 2 + 0.95, by, z], [-BW / 2 + 0.95, by, z + 0.03], 0.62, 0.62, 8, 'red', o, { rot: Math.PI / 8 });
        K.text(St, 'STOP', -BW / 2 + 0.95, by, z + 0.035, 0.05, 'white', o);
        K.text(St, 'SECURITY', 0.55, by + 0.28, z + 0.005, cell * 1.35, 'red', o);
        K.text(St, 'CHECK POINT', 0.55, by - 0.42, z + 0.005, cell * 0.9, '#1c1c1c', o); }
      // كشافات تحت الجسر تضوي على الطريق
      for (const x of [-W / 4, W / 4]) { K.box(Mt, [x, y0 - 0.15, 0], [0.5, 0.2, 0.3], 'gunmetal'); K.box(Lm, [x, y0 - 0.26, 0], [0.4, 0.03, 0.22], 'white'); }
      // حواجز خرسانية بشكل متعرج قبل البوابة (تخفف السرعة) — على أطراف الطريق
      if (p.barriers) for (const [x, z] of [[-W / 2 + 1.2, 6], [W / 2 - 1.2, 10], [-W / 2 + 1.2, -6], [W / 2 - 1.2, -10]])
        K.extrude(P('concrete'), [[-0.3, 0], [0.3, 0], [0.28, 0.08], [0.12, 0.3], [0.09, 0.82], [-0.09, 0.82], [-0.12, 0.3], [-0.28, 0.08]].map(([a, b]) => [a, b]), 'z', z - 1.5, z + 1.5, 'milConcrete', { at: [x, 0, 0], rot: 0 });
      return M.done('gantry', P, { collider: { type: 'box', size: [1.6, H, 1.6], center: [X0, H / 2, 0] }, lights: [[-X0, H + 0.9, 0], [X0, H + 0.9, 0]] });
    } });

  // ---------- دشمة / ملجأ ----------
  M.def('bunker', { name: 'دشمة', nameEn: 'Bunker', group: 'mil_camp',
    schema: [{ key: 'width', label: 'العرض', min: 3, max: 8, step: 0.5, def: 4.5, unit: 'م' }, { key: 'depth', label: 'العمق', min: 2.5, max: 6, step: 0.5, def: 3.5, unit: 'م' }, { key: 'top', label: 'السقف', type: 'enum', options: [['sandbag', 'أكياس رمل'], ['earth', 'تراب'], ['concrete', 'خرسانة']], def: 'sandbag' }, M.camo('color', 'لون الخرسانة', 'khaki')],
    presets: { 'أكياس رمل': {}, 'ترابية': { top: 'earth' }, 'خرسانية': { top: 'concrete', color: 'milGrey', width: 6 } },
    generate: (p, q) => {
      const P = K.parts(), W = p.width, D = p.depth, H = 1.9, rng = AA.rng(p.seed), St = P('stone');
      // جدران بفتحة رماية أمامية وباب خلفي
      K.box(St, [0, 0.6, D / 2 - 0.2], [W, 1.2, 0.4], p.color); K.box(St, [0, H - 0.2, D / 2 - 0.2], [W, 0.4, 0.4], p.color);
      for (const s of [1, -1]) { K.box(St, [s * (W / 2 - 0.35), 1.45, D / 2 - 0.2], [0.7, 0.5, 0.4], p.color); K.box(St, [s * (W / 2 - 0.2), H / 2, 0], [0.4, H, D - 0.8], p.color); }
      K.box(P('dark'), [0, 1.45, D / 2 - 0.15], [W - 1.4, 0.5, 0.3], '#1a1b1c');
      K.box(St, [-W / 4 - 0.4, H / 2, -D / 2 + 0.2], [W / 2 - 0.8, H, 0.4], p.color); K.box(St, [W / 4 + 0.4, H / 2, -D / 2 + 0.2], [W / 2 - 0.8, H, 0.4], p.color); K.box(St, [0, H - 0.25, -D / 2 + 0.2], [1.6, 0.5, 0.4], p.color);
      K.box(P('dark'), [0, 0.7, -D / 2 + 0.15], [1.6, 1.4, 0.3], '#1a1b1c');
      if (p.top === 'sandbag') { K.box(St, [0, H + 0.06, 0], [W, 0.12, D], S(p.color, 0.1)); for (let r = 0; r < 2; r++) for (let z = -D / 2 + 0.25; z < D / 2 - 0.1; z += 0.34) M.sandbags(P('cloth'), -W / 2, W / 2, z, 1, 'sandbag', { at: [0, H + 0.12 + r * 0.13, 0], rot: 0 }, rng); }
      else if (p.top === 'earth') { K.extrude(P('ground'), [[-W / 2 - 1.2, 0], [W / 2 + 1.2, 0], [W / 2 - 0.2, H + 0.5], [-W / 2 + 0.2, H + 0.5]], 'z', -D / 2 + 0.4, D / 2 - 0.4, { side: 'soil', cap: 'soilDark' }); K.box(P('grass'), [0, H + 0.52, 0], [W - 0.5, 0.06, D - 0.9], 'grass2'); }
      else { K.box(St, [0, H + 0.15, 0], [W + 0.3, 0.3, D + 0.3], S(p.color, 0.08)); K.box(St, [0, H + 0.34, 0], [W - 0.2, 0.08, D - 0.2], S(p.color, 0.16)); }
      M.sandbags(P('cloth'), -W / 2, W / 2, D / 2 + 0.25, 4, 'sandbag', null, rng);
      return M.done('bunker', P, { collider: K.boxCol(W, H + 0.4, D), interior: { floorTop: 0 } });
    } });

  // ---------- خيمة عسكرية ----------
  M.def('tent', { name: 'خيمة عسكرية', nameEn: 'Military tent', group: 'mil_camp',
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['ridge', 'خيمة جملونية'], ['arch', 'خيمة مقوسة كبيرة'], ['pup', 'خيمة فردين']], def: 'ridge' },
      { key: 'length', label: 'الطول', min: 2, max: 16, step: 0.5, def: 6, unit: 'م' }, M.camo('color', 'لون القماش', 'olive'), { key: 'open', label: 'الباب مفتوح', type: 'bool', def: true }],
    presets: { 'جملونية': {}, 'مقوسة كبيرة': { kind: 'arch', length: 10, color: 'tan' }, 'فردين': { kind: 'pup', length: 2.2 } },
    generate: (p, q) => {
      const P = K.parts(), L = p.length, Cl = P.custom('canvas', LP.mat('cloth', { roughness: 0.95, doubleSided: true })), c = p.color, dk = S(c, 0.25), n = K.sides(q, 10);
      const W = p.kind === 'arch' ? 6 : p.kind === 'pup' ? 1.6 : 4.4, H = p.kind === 'arch' ? 3.4 : p.kind === 'pup' ? 1.1 : 2.8, wall = p.kind === 'ridge' ? 1.5 : 0;
      let prof;
      if (p.kind === 'arch') { prof = []; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; prof.push([Math.cos(a) * W / 2, Math.sin(a) * H]); } prof.push([-W / 2, 0]); prof = prof.slice(0, -1); }
      else prof = [[W / 2, 0], [W / 2, wall], [0, H], [-W / 2, wall], [-W / 2, 0]];
      K.extrude(Cl, prof, 'z', -L / 2, L / 2, { side: c, cap: c, noCaps: true });
      // الطرفان: خلفي مغلق، أمامي بباب
      const ring = prof.map(([x, y]) => [x, y]);
      for (const [z, front] of [[-L / 2, false], [L / 2, true]]) { const { tris } = K.earclip(ring); for (const [a, b, cc] of tris) { const A = ring[a], B = ring[b], C = ring[cc]; if (front && p.open && Math.abs((A[0] + B[0] + C[0]) / 3) < W * 0.2) continue; K.tri(Cl, [A[0], A[1], z], [B[0], B[1], z], [C[0], C[1], z], dk, [0, 0, front ? 1 : -1]); } }
      if (front_open(p)) { K.box(P('dark'), [0, Math.min(H, 2.0) / 2 * 0.95, L / 2 - 0.05], [W * 0.36, Math.min(H * 0.85, 1.9), 0.02], '#2a2a22'); K.extrude(Cl, [[W * 0.18, 0], [W * 0.18 + 0.4, 0], [W * 0.18, H * 0.75]], 'z', L / 2, L / 2 + 0.02, dk); }
      // أعمدة وحبال وأوتاد
      if (p.kind !== 'arch') { K.rod(P('wood'), [0, 0, L / 2 + 0.02], [0, H + 0.15, L / 2 + 0.02], 0.04, 'woodDark'); K.rod(P('wood'), [0, 0, -L / 2 - 0.02], [0, H + 0.15, -L / 2 - 0.02], 0.04, 'woodDark'); }
      const nz = Math.max(2, Math.round(L / 1.5));
      for (let i = 0; i <= nz; i++) { const z = -L / 2 + L * i / nz; for (const s of [1, -1]) { const top = p.kind === 'arch' ? [s * W * 0.35, H * 0.72, z] : [s * W / 2, wall || H * 0.4, z], peg = [s * (W / 2 + (p.kind === 'pup' ? 0.5 : 1.1)), 0, z]; K.rod(P('cloth'), top, peg, 0.008, 'khaki2', null, 3); K.box(P('wood'), V.add(peg, [0, 0.05, 0]), [0.05, 0.1, 0.05], 'woodDark'); } }
      if (p.kind === 'arch') for (let i = 0; i <= nz; i++) { const z = -L / 2 + L * i / nz; const pts = []; for (let k = 0; k <= n; k++) { const a = Math.PI * k / n; pts.push([Math.cos(a) * (W / 2 + 0.03), Math.sin(a) * (H + 0.03), z]); } for (let k = 0; k < n; k++) K.rod(P('cloth'), pts[k], pts[k + 1], 0.03, dk, null, 4); }
      return M.done('tent', P, { collider: K.boxCol(W, H, L), interior: { floorTop: 0 }, door: [0, 0, L / 2] });
      function front_open(pp) { return pp.open; }
    } });

  // ---------- سارية علم ----------
  M.def('flagpole', { name: 'سارية علم', nameEn: 'Flagpole', group: 'mil_camp',
    schema: [{ key: 'height', label: 'الارتفاع', min: 3, max: 15, step: 0.5, def: 8, unit: 'م' }, { key: 'flag', label: 'العلم', type: 'enum', options: [['teamRed', 'فريق أحمر'], ['teamBlue', 'فريق أزرق'], ['olive', 'زيتي'], ['tan', 'رملي'], ['white', 'أبيض'], ['black', 'أسود']], def: 'teamRed' },
      { key: 'emblem', label: 'الرمز', type: 'enum', options: [['star', 'نجمة'], ['stripe', 'شريط'], ['chevron', 'شارة'], ['none', 'بدون']], def: 'star' }, { key: 'base', label: 'قاعدة', type: 'bool', def: true }],
    presets: { 'أحمر': {}, 'أزرق': { flag: 'teamBlue', emblem: 'chevron' }, 'أبيض': { flag: 'white', emblem: 'stripe', height: 5 } },
    generate: (p, q) => {
      const P = K.parts(), H = p.height, Fl = P.custom('flag', LP.mat('cloth', { roughness: 0.9, doubleSided: true })), fw = Math.min(2.4, H * 0.28), fh = fw * 0.62, y1 = H - 0.25;
      if (p.base) { K.box(P('stone'), [0, 0.15, 0], [1.6, 0.3, 1.6], 'milConcrete'); K.box(P('stone'), [0, 0.38, 0], [1.0, 0.16, 1.0], S('milConcrete', 0.08)); }
      K.cyl(P('metal'), [0, 0, 0], [0, H, 0], 0.07, 0.04, 8, 'chrome'); K.ball(P('metal'), [0, H + 0.06, 0], 0.08, 'gold');
      // علم بموجة خفيفة (شرائح)
      const nS = 6, wave = t => Math.sin(t * Math.PI * 1.5) * 0.12 * t;
      for (let i = 0; i < nS; i++) { const t0 = i / nS, t1 = (i + 1) / nS, x0 = 0.06 + t0 * fw, x1 = 0.06 + t1 * fw; K.quad(Fl, [x0, y1 - fh, wave(t0)], [x1, y1 - fh, wave(t1)], [x1, y1, wave(t1)], [x0, y1, wave(t0)], p.flag, [0, 0, 1]); }
      const em = p.flag === 'white' ? 'teamRed' : 'white', at = t => [0.06 + t * fw, 0, wave(t) + 0.012];
      if (p.emblem === 'stripe') for (let i = 0; i < nS; i++) { const t0 = i / nS, t1 = (i + 1) / nS; K.quad(Fl, [at(t0)[0], y1 - fh * 0.6, at(t0)[2]], [at(t1)[0], y1 - fh * 0.6, at(t1)[2]], [at(t1)[0], y1 - fh * 0.4, at(t1)[2]], [at(t0)[0], y1 - fh * 0.4, at(t0)[2]], em, [0, 0, 1]); }
      else if (p.emblem !== 'none') { const c = at(0.33), r = fh * 0.24, pts = []; const k = p.emblem === 'star' ? 10 : 3; for (let i = 0; i < k; i++) { const a = Math.PI / 2 + i / k * Math.PI * 2, rr = p.emblem === 'star' ? (i % 2 ? r * 0.45 : r) : r; pts.push([c[0] + Math.cos(a) * rr, y1 - fh / 2 + Math.sin(a) * rr, c[2]]); } const ctr = [c[0], y1 - fh / 2, c[2]]; for (let i = 0; i < k; i++) K.tri(Fl, ctr, pts[i], pts[(i + 1) % k], em, [0, 0, 1]); }
      return M.done('flagpole', P, { collider: { type: 'box', size: [0.2, H, 0.2], center: [0, H / 2, 0] } });
    } });

  // ---------- مهبط هليكوبتر ----------
  M.def('helipad', { name: 'مهبط هليكوبتر', nameEn: 'Helipad', group: 'mil_camp',
    schema: [{ key: 'size', label: 'القطر', min: 10, max: 24, step: 1, def: 16, unit: 'م' }, { key: 'shape', label: 'الشكل', type: 'enum', options: [['square', 'مربع'], ['round', 'دائري']], def: 'square' }, { key: 'lights', label: 'إضاءة', type: 'bool', def: true }],
    presets: { 'مربع': {}, 'دائري': { shape: 'round', size: 14 } },
    generate: (p, q) => {
      const P = K.parts(), Sz = p.size, St = P('road'), y = 0.08;
      if (p.shape === 'round') K.cyl(St, [0, 0, 0], [0, y, 0], Sz / 2, Sz / 2, K.sides(q, 20), 'asphalt'); else K.box(St, [0, y / 2, 0], [Sz, y, Sz], 'asphalt');
      const ringN = K.sides(q, 20), r = Sz * 0.36;
      for (let i = 0; i < ringN; i++) { const a0 = i / ringN * Math.PI * 2, a1 = (i + 1) / ringN * Math.PI * 2, A = [Math.cos(a0), Math.sin(a0)], B = [Math.cos(a1), Math.sin(a1)]; K.quad(P('stone'), [A[0] * r, y + 0.004, A[1] * r], [B[0] * r, y + 0.004, B[1] * r], [B[0] * (r - 0.4), y + 0.004, B[1] * (r - 0.4)], [A[0] * (r - 0.4), y + 0.004, A[1] * (r - 0.4)], 'yellow', [0, 1, 0]); }
      const h = Sz * 0.3, t = Sz * 0.055; for (const s of [1, -1]) K.box(P('stone'), [s * h * 0.38, y + 0.006, 0], [t, 0.008, h], 'white'); K.box(P('stone'), [0, y + 0.007, 0], [h * 0.76 - t, 0.008, t], 'white');
      if (p.shape === 'square') for (const s of [1, -1]) { K.box(P('stone'), [s * (Sz / 2 - 0.3), y + 0.004, 0], [0.25, 0.008, Sz - 0.6], 'white'); K.box(P('stone'), [0, y + 0.005, s * (Sz / 2 - 0.3)], [Sz - 0.6, 0.008, 0.25], 'white'); }
      if (p.lights) for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, d = Sz / 2 - 0.15, pos = p.shape === 'round' ? [Math.cos(a) * d, y, Math.sin(a) * d] : [Math.max(-d, Math.min(d, Math.cos(a) * d * 1.42)), y, Math.max(-d, Math.min(d, Math.sin(a) * d * 1.42))]; K.cyl(P('sigGreen'), pos, V.add(pos, [0, 0.08, 0]), 0.07, 0.05, 6, 'white'); }
      return M.done('helipad', P, { collider: K.boxCol(Sz, y, Sz), top: y, landing: [0, y, 0] });
    } });

  // ---------- رادار ----------
  M.def('radar', { name: 'رادار', nameEn: 'Radar', group: 'mil_camp',
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['dish', 'صحن دوّار'], ['panel', 'لوح مسطح'], ['dome', 'قبة رادار']], def: 'dish' }, M.camo('color', 'اللون', 'olive'), { key: 'trailer', label: 'على مقطورة', type: 'bool', def: true }],
    presets: { 'صحن': {}, 'لوح': { kind: 'panel', color: 'tan' }, 'قبة': { kind: 'dome', trailer: false, color: 'white' } },
    generate: (p, q) => {
      const P = K.parts(), n = K.sides(q, 12); let y = 0;
      if (p.trailer) { K.box(P('paint'), [0, 0.9, 0], [2.2, 0.35, 4.2], p.color); K.wheels(P, [{ z: -1.0, x: 0.95, R: 0.45, w: 0.3 }, { z: -2.0 + 0.4, x: 0.95, R: 0.45, w: 0.3 }], q, 'gunmetal'); K.box(P('metal'), [0, 0.75, 2.5], [0.12, 0.12, 1.0], 'gunmetal'); K.box(P('paint'), [0, 1.5, -0.6], [1.8, 0.9, 1.8], S(p.color, 0.12)); y = 1.95; }
      else { K.box(P('stone'), [0, 1.0, 0], [3, 2, 3], 'milConcrete'); y = 2.0; }
      if (p.kind === 'dome') { K.cyl(P('paint'), [0, y, 0], [0, y + 0.6, 0], 1.6, 1.6, n, p.color); K.ball(P('paint'), [0, y + 0.6, 0], 1.6, p.color, null, 1); return M.done('radar', P, { collider: K.boxCol(3.2, y + 2.2, 3.2) }); }
      const rot = P.custom('rotor', LP.mat('paint', { roughness: 0.5, rotor: { pivot: [0, 0, 0.6], axis: 'y', speed: 1.2 } })), ax = [0, y, 0.6];
      K.cyl(P('metal'), V.add(ax, [0, 0, 0]), V.add(ax, [0, 0.5, 0]), 0.22, 0.18, 8, 'gunmetal');
      if (p.kind === 'dish') { K.cyl(rot, V.add(ax, [0, 1.6, -0.35]), V.add(ax, [0, 1.75, 0.25]), 1.3, 0.12, n, 'white', null, { sx: 1.25 }); K.rod(rot, V.add(ax, [0, 0.5, 0]), V.add(ax, [0, 1.6, -0.2]), 0.07, 'gunmetal'); K.rod(rot, V.add(ax, [0, 1.75, 0.25]), V.add(ax, [0, 2.2, 0.9]), 0.03, 'gunmetal'); K.box(rot, V.add(ax, [0, 2.2, 0.9]), [0.18, 0.18, 0.18], 'gunmetal'); }
      else { K.box(rot, V.add(ax, [0, 1.6, 0]), [2.6, 2.0, 0.25], p.color); K.box(rot, V.add(ax, [0, 1.6, 0.14]), [2.4, 1.8, 0.03], S(p.color, 0.3)); for (let i = -3; i <= 3; i++) K.box(rot, V.add(ax, [i * 0.33, 1.6, 0.16]), [0.02, 1.8, 0.02], T(p.color, 0.2)); K.rod(rot, V.add(ax, [0, 0.5, 0]), V.add(ax, [0, 0.62, 0]), 0.1, 'gunmetal'); }
      return M.done('radar', P, { collider: K.boxCol(2.6, y + 2.8, 4.2) });
    } });

  // ---------- برج اتصالات ----------
  M.def('comms_mast', { name: 'برج اتصالات', nameEn: 'Comms mast', group: 'mil_camp',
    schema: [{ key: 'height', label: 'الارتفاع', min: 6, max: 30, step: 1, def: 14, unit: 'م' }, { key: 'dishes', label: 'الصحون', min: 0, max: 4, step: 1, def: 2 }, { key: 'beacon', label: 'ضوء تحذير', type: 'bool', def: true }],
    presets: { 'متوسط': {}, 'عالي': { height: 26, dishes: 4 }, 'صغير': { height: 7, dishes: 1 } },
    generate: (p, q) => {
      const P = K.parts(), H = p.height, B = P('metal'), w0 = 1.4, w1 = 0.5;
      const at = (s, t, y) => { const w = w0 + (w1 - w0) * y / H; return [s * w / 2, y, t * w / 2]; };
      K.box(P('stone'), [0, 0.15, 0], [2.2, 0.3, 2.2], 'milConcrete');
      const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
      for (const [s, t] of corners) K.rod(B, at(s, t, 0.3), at(s, t, H), 0.045, (Math.floor(H) % 2) ? 'white' : 'white', null, 4);
      const seg = Math.round(H / 1.6);
      for (let i = 0; i < seg; i++) { const y0 = 0.3 + (H - 0.3) * i / seg, y1 = 0.3 + (H - 0.3) * (i + 1) / seg, col = i % 2 ? 'red' : 'white'; for (let c = 0; c < 4; c++) { const [s0, t0] = corners[c], [s1, t1] = corners[(c + 1) % 4]; K.rod(B, at(s0, t0, y0), at(s1, t1, y1), 0.02, col, null, 3); K.rod(B, at(s0, t0, y1), at(s1, t1, y1), 0.02, col, null, 3); } }
      K.rod(B, [0, H, 0], [0, H + 2.5, 0], 0.03, 'steel');
      for (let k = 0; k < p.dishes; k++) { const y = H * (0.55 + 0.12 * (k % 3)), a = k * Math.PI / 2 + 0.4, d = [Math.cos(a), 0, Math.sin(a)], c0 = V.add([0, y, 0], V.scale(d, 0.55)); K.cyl(P('paint'), c0, V.add(c0, V.scale(d, 0.25)), 0.08, 0.5, 10, 'white'); }
      for (const a of [0, Math.PI]) K.rod(B, [0, H * 0.9, 0], [Math.cos(a) * 0.9, H * 0.9 + 0.6, Math.sin(a) * 0.9], 0.015, 'steel', null, 3);
      if (p.beacon) K.ball(P('sigRed'), [0, H + 2.55, 0], 0.08, 'white');
      return M.done('comms_mast', P, { collider: K.boxCol(2.2, H + 2.6, 2.2) });
    } });

  // ---------- مولد كهرباء ----------
  M.def('generator', { name: 'مولد كهرباء', nameEn: 'Generator', group: 'mil_camp',
    schema: [{ key: 'size', label: 'الحجم', type: 'enum', options: [['small', 'صغير'], ['trailer', 'على مقطورة'], ['big', 'كبير']], def: 'trailer' }, M.camo('color', 'اللون', 'olive'), { key: 'running', label: 'شغّال', type: 'bool', def: true }],
    presets: { 'مقطورة': {}, 'صغير': { size: 'small' }, 'كبير صحراوي': { size: 'big', color: 'tan' } },
    generate: (p, q) => {
      const P = K.parts(), sz = p.size === 'small' ? 0.6 : p.size === 'big' ? 1.6 : 1, Bd = P('paint'), y0 = p.size === 'trailer' ? 0.75 : 0.1;
      if (p.size === 'trailer') { K.box(P('metal'), [0, 0.6, 0], [1.5, 0.12, 2.6], 'gunmetal'); K.wheels(P, [{ z: -0.3, x: 0.75, R: 0.33, w: 0.22 }], q, 'gunmetal'); K.rod(P('metal'), [0, 0.6, 1.3], [0, 0.55, 2.1], 0.04, 'gunmetal'); }
      else K.box(P('metal'), [0, 0.05, 0], [1.3 * sz + 0.2, 0.1, 2.0 * sz + 0.2], 'gunmetal');
      K.box(Bd, [0, y0 + 0.6 * sz, 0], [1.3 * sz, 1.2 * sz, 2.0 * sz], p.color); K.box(Bd, [0, y0 + 1.22 * sz, 0], [1.36 * sz, 0.05, 2.06 * sz], S(p.color, 0.2));
      for (const s of [1, -1]) { for (let i = 0; i < 5; i++) K.box(P('dark'), [s * 0.655 * sz, y0 + (0.35 + i * 0.12) * sz, -0.45 * sz], [0.01, 0.05 * sz, 0.6 * sz], 'black'); K.box(P('metal'), [s * 0.655 * sz, y0 + 0.6 * sz, 0.5 * sz], [0.01, 0.6 * sz, 0.6 * sz], S(p.color, 0.12)); }
      K.box(P('screen'), [0, y0 + 0.85 * sz, 1.005 * sz], [0.3 * sz, 0.2 * sz, 0.01], 'white'); K.box(P(p.running ? 'sigGreen' : 'sigRed'), [0.3 * sz, y0 + 0.85 * sz, 1.005 * sz], [0.06, 0.06, 0.01], 'white');
      K.cyl(P('metal'), [0.4 * sz, y0 + 1.2 * sz, -0.6 * sz], [0.4 * sz, y0 + 1.7 * sz, -0.6 * sz], 0.07 * sz, 0.07 * sz, 8, 'gunmetal');
      return M.done('generator', P, { collider: K.boxCol(1.4 * sz + 0.2, y0 + 1.3 * sz, 2.1 * sz), noise: p.running });
    } });

  // ---------- شبكة تمويه ----------
  M.def('camo_net', { name: 'شبكة تمويه', nameEn: 'Camo net', group: 'mil_camp',
    schema: [{ key: 'width', label: 'العرض', min: 4, max: 14, step: 0.5, def: 8, unit: 'م' }, { key: 'depth', label: 'العمق', min: 4, max: 14, step: 0.5, def: 7, unit: 'م' }, { key: 'height', label: 'الارتفاع', min: 2, max: 5, step: 0.1, def: 3, unit: 'م' }, M.camo('color', 'اللون', 'olive')],
    presets: { 'زيتي': {}, 'صحراوي': { color: 'tan', width: 10, depth: 9 } },
    generate: (p, q) => {
      const P = K.parts(), W = p.width, D = p.depth, H = p.height, rng = AA.rng(p.seed), N = P.custom('net', LP.mat('leaves', { roughness: 1, doubleSided: true }));
      const nx = Math.round(W / 1.0), nz = Math.round(D / 1.0), cols = [p.color, S(p.color, 0.18), T(p.color, 0.12), p.color === 'tan' ? 'khaki2' : 'oliveDark'];
      const posts = [[-W / 2 + 0.5, -D / 2 + 0.5], [W / 2 - 0.5, -D / 2 + 0.5], [W / 2 - 0.5, D / 2 - 0.5], [-W / 2 + 0.5, D / 2 - 0.5], [0, 0]];
      const yAt = (x, z) => { let y = H * 0.55; for (const [px, pz] of posts) { const d = Math.hypot(x - px, z - pz); y = Math.max(y, H - d * 0.45 + (px === 0 && pz === 0 ? 0.4 : 0)); } const edge = Math.min(W / 2 - Math.abs(x), D / 2 - Math.abs(z)); return Math.min(y, 1.3 + edge * 1.1); };
      const grid = []; for (let i = 0; i <= nx; i++) { const row = []; for (let j = 0; j <= nz; j++) { const x = -W / 2 + W * i / nx, z = -D / 2 + D * j / nz; row.push([x + (rng() - 0.5) * 0.15, yAt(x, z) + (rng() - 0.5) * 0.12, z + (rng() - 0.5) * 0.15]); } grid.push(row); }
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { K.tri(N, grid[i][j], grid[i + 1][j], grid[i + 1][j + 1], cols[Math.floor(rng() * 4)], [0, 1, 0]); K.tri(N, grid[i][j], grid[i + 1][j + 1], grid[i][j + 1], cols[Math.floor(rng() * 4)], [0, 1, 0]); }
      for (const [x, z] of posts) K.rod(P('wood'), [x, 0, z], [x, yAt(x, z) - 0.05, z], 0.05, 'woodDark', null, 5);
      return M.done('camo_net', P, { collider: K.boxCol(W, H, D) });
    } });

  // ---------- كشاف ----------
  M.def('searchlight', { name: 'كشاف', nameEn: 'Searchlight', group: 'mil_camp',
    schema: [{ key: 'aim', label: 'زاوية الرفع', min: 0, max: 60, step: 5, def: 25, unit: '°' }, { key: 'height', label: 'ارتفاع الحامل', min: 0.6, max: 3, step: 0.1, def: 1.2, unit: 'م' }, M.camo('color', 'اللون', 'olive')],
    presets: { 'أرضي': {}, 'عالي': { height: 2.6, aim: 10 } },
    generate: (p, q) => {
      const P = K.parts(), H = p.height, a = p.aim * Math.PI / 180, n = K.sides(q, 12), c = [0, H + 0.3, 0], d = [0, Math.sin(a), Math.cos(a)];
      for (let k = 0; k < 3; k++) { const b = k / 3 * Math.PI * 2; K.rod(P('metal'), [Math.cos(b) * 0.55, 0, Math.sin(b) * 0.55], [0, H, 0], 0.03, 'gunmetal', null, 4); }
      K.box(P('metal'), [0, H + 0.05, 0], [0.5, 0.1, 0.12], 'gunmetal'); for (const s of [1, -1]) K.box(P('paint'), [s * 0.36, H + 0.25, 0], [0.06, 0.45, 0.1], p.color);
      K.cyl(P('paint'), V.madd(c, d, -0.35), V.madd(c, d, 0.3), 0.3, 0.36, n, p.color); K.cyl(P('lamp'), V.madd(c, d, 0.3), V.madd(c, d, 0.32), 0.33, 0.33, n, 'white');
      for (let i = -2; i <= 2; i++) K.box(P('metal'), V.madd(V.add(c, [i * 0.12, 0, 0]), d, 0.34), [0.015, 0.62, 0.015], 'gunmetal', { at: [0, 0, 0], rot: 0 }, 0);
      return M.done('searchlight', P, { collider: K.boxCol(1.1, H + 0.7, 1.1), light: { at: V.madd(c, d, 0.45), color: [1, 0.95, 0.84], intensity: 2.5, distance: 18 }, beam: d });
    } });

  // ---------- ميدان تدريب ----------
  M.def('obstacle', { name: 'ميدان تدريب', nameEn: 'Obstacle course', group: 'mil_camp',
    schema: [{ key: 'kind', label: 'العقبة', type: 'enum', options: [['wall', 'جدار تسلق'], ['tires', 'إطارات'], ['crawl', 'زحف تحت السلك'], ['beam', 'عارضة توازن'], ['bars', 'سلم أفقي'], ['rope', 'حبل تسلق']], def: 'wall' }, { key: 'size', label: 'المقياس', min: 0.7, max: 1.5, step: 0.05, def: 1 }],
    presets: { 'جدار': {}, 'إطارات': { kind: 'tires' }, 'زحف': { kind: 'crawl' }, 'عارضة': { kind: 'beam' }, 'سلم أفقي': { kind: 'bars' }, 'حبل': { kind: 'rope' } },
    generate: (p, q) => {
      const P = K.parts(), s = p.size, Wd = P('wood'), n = K.sides(q, 10), rng = AA.rng(p.seed);
      if (p.kind === 'wall') { K.box(Wd, [0, 1.1 * s, 0], [3 * s, 2.2 * s, 0.12], 'woodLight'); for (let i = 0; i < 8; i++) K.box(Wd, [0, (0.14 + i * 0.27) * s, 0.065], [3 * s, 0.02, 0.01], 'wood'); for (const x of [1, -1]) { K.box(Wd, [x * 1.55 * s, 1.2 * s, 0], [0.14, 2.4 * s, 0.14], 'woodDark'); K.rod(Wd, [x * 1.5 * s, 1.6 * s, -0.08], [x * 1.4 * s, 0, -1.2 * s], 0.06, 'woodDark', null, 4); } K.rod(P('cloth'), [0, 2.2 * s, 0.07], [0, 0.4, 0.4], 0.02, 'khaki2', null, 4); }
      else if (p.kind === 'tires') for (let r = 0; r < 4; r++) for (const x of [-0.5, 0.5]) { const c = [x * s + (r % 2 ? 0.1 : 0), 0, (r - 1.5) * 0.9 * s]; K.cyl(P('rubber'), c, V.add(c, [0, 0.22, 0]), 0.4 * s, 0.4 * s, n, 'rubber'); K.cyl(P('dark'), V.add(c, [0, 0.005, 0]), V.add(c, [0, 0.226, 0]), 0.24 * s, 0.24 * s, n, '#1a1a1a'); }
      else if (p.kind === 'crawl') { for (let i = 0; i < 4; i++) for (const x of [-1, 1]) K.rod(Wd, [x * 1.0 * s, 0, (i - 1.5) * 1.3 * s], [x * 1.0 * s, 0.55, (i - 1.5) * 1.3 * s], 0.04, 'woodDark', null, 4); for (let i = 0; i < 6; i++) K.rod(P('metal'), [-1.0 * s, 0.5, (-2 + i * 0.8) * s], [1.0 * s, 0.48, (-1.9 + i * 0.8) * s], 0.008, 'steel', null, 3); for (const x of [-1, 0, 1]) K.rod(P('metal'), [x * s, 0.5, -2 * s], [x * s, 0.5, 2 * s], 0.008, 'steel', null, 3); K.box(P('ground'), [0, 0.02, 0], [2 * s, 0.04, 4.4 * s], 'soil'); }
      else if (p.kind === 'beam') { K.box(Wd, [0, 0.9 * s, 0], [0.12, 0.12, 5 * s], 'woodLight'); for (const z of [-2.2, 0, 2.2]) { K.rod(Wd, [0, 0, z * s], [0, 0.84 * s, z * s], 0.07, 'woodDark', null, 4); K.box(Wd, [0, 0.82 * s, z * s], [0.5, 0.06, 0.12], 'wood'); } }
      else if (p.kind === 'bars') { for (const x of [1, -1]) { for (const z of [-2, 2]) K.rod(P('metal'), [x * 0.35 * s, 0, z * s], [x * 0.35 * s, 2.3 * s, z * s], 0.05, 'gunmetal'); K.rod(P('metal'), [x * 0.35 * s, 2.3 * s, -2 * s], [x * 0.35 * s, 2.3 * s, 2 * s], 0.04, 'gunmetal'); } for (let i = 0; i <= 10; i++) K.rod(P('metal'), [-0.35 * s, 2.3 * s, (-2 + i * 0.4) * s], [0.35 * s, 2.3 * s, (-2 + i * 0.4) * s], 0.022, 'steel'); }
      else { K.box(Wd, [0, 4.5 * s, 0], [2.4 * s, 0.18, 0.18], 'woodDark'); for (const x of [1, -1]) K.rod(Wd, [x * 1.1 * s, 0, 0], [x * 1.1 * s, 4.5 * s, 0], 0.09, 'woodDark', null, 5); for (const x of [-0.5, 0.5]) { K.rod(P('cloth'), [x * s, 4.45 * s, 0], [x * s + (rng() - 0.5) * 0.1, 0.3, 0.05], 0.025, 'khaki', null, 5); } }
      return M.done('obstacle', P, { collider: K.boxCol(3 * s, 2.4 * s, 4.4 * s) });
    } });

  // ---------- هدف رماية ----------
  M.def('target', { name: 'هدف رماية', nameEn: 'Shooting target', group: 'mil_camp',
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['bull', 'دوائر'], ['silhouette', 'هيئة'], ['plate', 'صفائح معدنية'], ['barrel', 'براميل']], def: 'bull' }, { key: 'count', label: 'العدد', min: 1, max: 6, step: 1, def: 1 }, { key: 'berm', label: 'ساتر ترابي خلفه', type: 'bool', def: false }],
    presets: { 'دوائر': {}, 'هيئة ×3': { kind: 'silhouette', count: 3, berm: true }, 'صفائح': { kind: 'plate', count: 4 }, 'براميل': { kind: 'barrel', count: 3 } },
    generate: (p, q) => {
      const P = K.parts(), n = p.count, gap = 1.4, n12 = K.sides(q, 12);
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * gap, Wd = P('wood');
        if (p.kind === 'barrel') { K.cyl(P('metal'), [x, 0, 0], [x, 0.9, 0], 0.3, 0.3, n12, i % 2 ? 'teamRed' : 'olive'); K.cyl(P('metal'), [x, 0.9, 0], [x, 0.92, 0], 0.28, 0.28, n12, 'gunmetal'); continue; }
        if (p.kind === 'plate') { K.rod(P('metal'), [x, 0, 0], [x, 0.9, 0], 0.03, 'gunmetal'); K.cyl(P('metal'), [x, 1.05, 0.02], [x, 1.05, 0.05], 0.18, 0.18, n12, i % 2 ? 'white' : 'orange'); K.box(P('metal'), [x, 0.03, 0], [0.4, 0.06, 0.4], 'gunmetal'); continue; }
        for (const s of [1, -1]) K.box(Wd, [x + s * 0.4, 0.7, 0], [0.06, 1.4, 0.06], 'woodDark');
        K.box(Wd, [x, 1.15, 0], [0.75, 0.95, 0.02], 'cream');
        if (p.kind === 'bull') for (let r = 0; r < 4; r++) K.cyl(P('stone'), [x, 1.15, 0.011 + r * 0.002], [x, 1.15, 0.013 + r * 0.002], 0.33 - r * 0.08, 0.33 - r * 0.08, n12, r % 2 ? 'white' : r === 3 ? 'red' : 'black');
        else { K.ball(P('stone'), [x, 1.48, 0.015], [0.12, 0.14, 0.004], 'black'); K.extrude(P('stone'), [[-0.3, 0.68], [0.3, 0.68], [0.3, 1.2], [0.15, 1.33], [-0.15, 1.33], [-0.3, 1.2]], 'z', 0.011, 0.016, 'black', { at: [x, 0, 0] }); K.cyl(P('stone'), [x, 1.05, 0.016], [x, 1.05, 0.019], 0.08, 0.08, n12, 'white'); }
      }
      if (p.berm) K.extrude(P('ground'), [[-1.6, 0], [1.6, 0], [0.6, 2.2], [-0.6, 2.2]], 'x', -n * gap / 2 - 0.8, n * gap / 2 + 0.8, { side: 'soil', cap: 'soilDark' }, { at: [0, 0, -1.6] });
      return M.done('target', P, { collider: K.boxCol(n * gap, 1.6, 0.4) });
    } });
})(typeof window !== 'undefined' ? window : globalThis);

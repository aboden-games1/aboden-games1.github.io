// Aboden Assets — military/mil-vehicles.js — مركبات عسكرية (مجسمات لعب مبسطة): عربة دورية 4×4، شاحنة عسكرية (شادر، جنود، وقود، منصة صواريخ)،
// مدرعة بثماني عجلات، دبابة بجنزير وبرج يدور، ومروحية نقل. العجلات تدور والأمامية تلف، والبرج والمراوح أجزاء متحركة.
(function (g) {
  'use strict';
  const AA = g.AA, K = AA.kit, M = AA.mil, LP = AA.lp;
  const S = M.shade, T = M.tint;
  const G = 'mil_vehicles';
  const wheelsDone = (id, P, s, q, extra) => {
    K.wheels(P, s.axles.map((z, k) => ({ z, x: s.W / 2 - 0.15, R: s.R, w: s.tw || 0.32, steer: k === 0 })), q, 'gunmetal2');
    return M.done(id, P, Object.assign({ collider: K.boxCol(s.W, s.H, s.L), physics: { wheelbase: s.axles[0] - s.axles[s.axles.length - 1], mass: s.mass }, walkSpeed: s.speed, driver: [0.45, s.seatY, s.cab], seats: s.seats || [[0.45, s.seatY, s.cab], [-0.45, s.seatY, s.cab]] }, extra || {}));
  };
  const lights = (P, W, y, z) => { for (const x of [1, -1]) { K.box(P('lamp'), [x * (W / 2 - 0.2), y, z + 0.01], [0.16, 0.1, 0.03], 'white'); K.box(P('tail'), [x * (W / 2 - 0.15), y, -z - 0.01], [0.1, 0.08, 0.03], 'red'); } };

  // ---------- عربة دورية 4×4 ----------
  M.def('patrol_vehicle', { name: 'عربة دورية 4×4', nameEn: 'Patrol 4x4', group: G,
    schema: [M.camo('color', 'اللون', 'tan'), { key: 'top', label: 'السقف', type: 'enum', options: [['hard', 'صلب'], ['turret', 'حلقة برج برشاش'], ['open', 'مكشوف'], ['canvas', 'شادر']], def: 'turret' }, { key: 'doors', label: 'فتح الأبواب', min: 0, max: 1, step: 0.05, def: 0 }],
    presets: { 'دورية صحراوية': {}, 'زيتي مكشوف': { color: 'olive', top: 'open' }, 'شادر': { top: 'canvas', color: 'khaki' } },
    generate: (p, q) => {
      const P = K.parts(), c = p.color, W = 2.2, L = 4.9, R = 0.45, b0 = 0.55, belt = 1.35, roof = 1.95, Bd = P('paint');
      // البدن: مقدمة منخفضة عريضة ثم غمارة صندوقية
      K.extrude(Bd, [[-L / 2, b0], [L / 2 - 0.1, b0], [L / 2, b0 + 0.25], [L / 2, belt - 0.1], [L / 2 - 1.3, belt], [-L / 2, belt]], 'x', -W / 2, W / 2, c);
      if (p.top !== 'open') { const roofC = p.top === 'canvas' ? 'canvas' : c; K.extrude(p.top === 'canvas' ? P('cloth') : Bd, [[L / 2 - 1.35, belt], [L / 2 - 1.55, roof], [-L / 2 + 0.15, roof], [-L / 2 + 0.05, belt]], 'x', -W / 2 + 0.06, W / 2 - 0.06, roofC); }
      else { K.box(Bd, [0, belt + 0.25, L / 2 - 1.45], [W - 0.1, 0.5, 0.08], S(c, 0.1)); K.box(P('dark'), [0, belt + 0.05, -0.5], [W - 0.3, 0.1, 2.2], 'black'); }
      // زجاج أمامي مقسوم ونوافذ جانبية صغيرة
      for (const x of [-1, 1]) K.box(P('glassSolid'), [x * 0.48, belt + 0.28, L / 2 - 1.43], [0.82, 0.42, 0.03], 'glassDark', { rot: 0 });
      if (p.top !== 'open') for (const sd of [1, -1]) for (const z of [0.6, -0.6]) K.box(P('glassSolid'), [sd * (W / 2 - 0.05), belt + 0.3, z], [0.02, 0.32, 0.6], 'glassDark');
      // أبواب جانبية بمفصّل أمامي
      for (const sd of [1, -1]) for (const [k, z] of [[0, 0.6], [1, -0.6]]) { const hz = z + 0.42, hinge = { pivot: [sd * W / 2, 0, hz], axis: 'y', angle: sd * p.doors * 1.1 }; const D = P.custom('door' + k + (sd > 0 ? 'R' : 'L'), LP.mat('paint', { hinge })); K.box(D, [sd * (W / 2 + 0.02), (b0 + belt) / 2 + 0.05, z], [0.05, belt - b0 - 0.1, 0.82], S(c, 0.06)); K.box(D, [sd * (W / 2 + 0.05), belt - 0.2, z - 0.25], [0.03, 0.04, 0.14], 'gunmetal'); }
      // شبك أمامي ومصدات وأضواء
      for (let i = 0; i < 7; i++) K.box(P('dark'), [-0.6 + i * 0.2, b0 + 0.45, L / 2 + 0.005], [0.06, 0.4, 0.02], 'black');
      K.box(P('metal'), [0, b0 + 0.05, L / 2 + 0.12], [W + 0.1, 0.18, 0.2], 'gunmetal'); K.box(P('metal'), [0, b0 + 0.05, -L / 2 - 0.1], [W, 0.16, 0.18], 'gunmetal');
      lights(P, W, b0 + 0.45, L / 2);
      for (const x of [1, -1]) K.box(P('paint'), [x * (W / 2 + 0.01), b0 + 0.1, L / 2 - 0.65], [0.06, 0.4, 1.1], S(c, 0.15)); // رفارف
      K.box(P('metal'), [0, belt + 0.02, -L / 2 + 0.3], [0.8, 0.5, 0.3], S(c, 0.12)); // كفر احتياطي/صندوق
      K.cyl(P('rubber'), [W / 2 - 0.25, belt + 0.1, -L / 2 - 0.2], [W / 2 - 0.25, belt + 0.1, -L / 2 - 0.02], 0.38, 0.38, 10, 'black');
      if (p.top === 'turret') { K.cyl(Bd, [0, roof, -0.3], [0, roof + 0.18, -0.3], 0.55, 0.55, 12, S(c, 0.08)); const tr = { pivot: [0, roof, -0.3], axis: 'y' }; const Tt = P.custom('turret', LP.mat('paint', { spin: Object.assign({ speed: 0 }, tr) })); K.box(Tt, [0, roof + 0.45, -0.05], [0.9, 0.5, 0.06], S(c, 0.04)); for (const s of [1, -1]) K.box(Tt, [s * 0.5, roof + 0.4, -0.25], [0.06, 0.4, 0.45], S(c, 0.04)); M.gunInto(name => (name === 'metal' || name === 'dark') ? Tt : P(name), 'lmg', 'gunmetal', { at: [0, roof + 0.35, -0.15], rot: 0 }, 1.2); }
      K.rod(P('metal'), [W / 2 - 0.1, belt, -L / 2 + 0.15], [W / 2 - 0.1, belt + 2.2, -L / 2 + 0.2], 0.01, 'black'); // هوائي
      return wheelsDone('patrol_vehicle', P, { W, L, R, H: roof + 0.5, axles: [L / 2 - 1.0, -L / 2 + 1.05], tw: 0.36, mass: 5500, speed: 9, seatY: b0 + 0.6, cab: 0.4, seats: [[0.45, b0 + 0.6, 0.4], [-0.45, b0 + 0.6, 0.4], [0.45, b0 + 0.6, -0.8], [-0.45, b0 + 0.6, -0.8]] }, q, { door: [W / 2, 0, 0.6], hatch: p.top === 'turret' ? [0, roof, -0.3] : null });
    } });

  // ---------- شاحنة عسكرية ----------
  M.def('army_truck', { name: 'شاحنة عسكرية', nameEn: 'Army truck', group: G,
    schema: [{ key: 'body', label: 'الحمولة', type: 'enum', options: [['canvas', 'صندوق بشادر'], ['troop', 'نقل جنود (مقاعد)'], ['fuel', 'صهريج وقود'], ['launcher', 'منصة صواريخ']], def: 'canvas' }, M.camo('color', 'اللون', 'olive'), { key: 'raise', label: 'رفع المنصة', min: 0, max: 1, step: 0.05, def: 0.35 }],
    presets: { 'بشادر': {}, 'نقل جنود صحراوي': { body: 'troop', color: 'tan' }, 'صهريج': { body: 'fuel', color: 'khaki' }, 'منصة صواريخ': { body: 'launcher', color: 'oliveDark' } },
    generate: (p, q) => {
      const P = K.parts(), c = p.color, W = 2.5, L = 7.6, R = 0.55, b0 = 0.85, ch = 2.85, cabL = 2.0, Bd = P('paint'), n = K.sides(q, 12);
      K.extrude(Bd, [[L / 2 - cabL, b0], [L / 2, b0], [L / 2, b0 + 0.9], [L / 2 - 0.5, ch - 0.6], [L / 2 - 0.6, ch], [L / 2 - cabL, ch]], 'x', -W / 2, W / 2, c);
      K.box(P('glassSolid'), [0, ch - 0.55, L / 2 - 0.55 + 0.03], [W - 0.4, 0.55, 0.02], 'glassDark', { rot: 0 });
      for (const x of [1, -1]) K.box(P('glassSolid'), [x * (W / 2 + 0.005), ch - 0.6, L / 2 - cabL / 2 - 0.2], [0.01, 0.5, 0.75], 'glassDark');
      for (let i = 0; i < 8; i++) K.box(P('dark'), [-0.7 + i * 0.2, b0 + 0.45, L / 2 + 0.005], [0.07, 0.6, 0.02], 'black');
      lights(P, W, b0 + 0.6, L / 2); K.box(P('metal'), [0, b0 - 0.05, L / 2 + 0.1], [W, 0.22, 0.2], 'gunmetal');
      K.box(P('dark'), [0, b0 - 0.15, -0.5], [1.1, 0.3, L - 1.2], 'dark');
      for (const x of [1, -1]) K.box(P('paint'), [x * (W / 2 - 0.05), b0 + 0.15, L / 2 - 0.9], [0.1, 0.3, 1.3], S(c, 0.12));
      const z0 = L / 2 - cabL - 0.15, z1 = -L / 2, bed = b0 + 0.3;
      if (p.body === 'canvas' || p.body === 'troop') {
        K.box(P('wood'), [0, bed, (z0 + z1) / 2], [W, 0.1, z0 - z1], 'woodDark');
        for (const x of [1, -1]) K.box(Bd, [x * (W / 2 - 0.03), bed + 0.35, (z0 + z1) / 2], [0.06, 0.6, z0 - z1], c);
        K.box(Bd, [0, bed + 0.35, z1 + 0.03], [W, 0.6, 0.06], c);
        if (p.body === 'canvas') { K.extrude(P('cloth2'), [[-W / 2, 0], [W / 2, 0], [W / 2, 1.3], [W / 2 - 0.3, 1.6], [-W / 2 + 0.3, 1.6], [-W / 2, 1.3]], 'z', z1, z0, 'canvas', { at: [0, bed + 0.6, 0] }); for (let k = 0; k <= 4; k++) K.box(P('cloth'), [0, bed + 2.2, z1 + (z0 - z1) * k / 4], [W - 0.5, 0.04, 0.06], 'canvas2'); }
        else { for (const x of [1, -1]) { K.box(P('wood'), [x * (W / 2 - 0.35), bed + 0.45, (z0 + z1) / 2], [0.35, 0.06, z0 - z1 - 0.3], 'woodDark'); K.box(P('wood'), [x * (W / 2 - 0.12), bed + 0.75, (z0 + z1) / 2], [0.05, 0.35, z0 - z1 - 0.3], 'woodDark'); } for (let k = 0; k <= 4; k++) { const z = z1 + 0.1 + (z0 - z1 - 0.2) * k / 4; K.rod(P('metal'), [-W / 2 + 0.03, bed + 0.65, z], [-W / 2 + 0.03, bed + 1.9, z], 0.025, 'gunmetal'); K.rod(P('metal'), [W / 2 - 0.03, bed + 0.65, z], [W / 2 - 0.03, bed + 1.9, z], 0.025, 'gunmetal'); K.rod(P('metal'), [-W / 2 + 0.03, bed + 1.9, z], [W / 2 - 0.03, bed + 1.9, z], 0.025, 'gunmetal'); } }
      } else if (p.body === 'fuel') {
        const r = 1.0, cy = bed + r; K.cyl(Bd, [0, cy, z0 - 0.1], [0, cy, z1 + 0.15], r, r, n, c, null, { rot: Math.PI / n });
        for (const z of [z0 - 0.1, z1 + 0.15]) K.cyl(Bd, [0, cy, z], [0, cy, z + (z > 0 ? 0.12 : -0.12)], r, r * 0.6, n, S(c, 0.08));
        for (let k = 0; k < 3; k++) K.cyl(P('metal'), [0, cy + r - 0.05, z1 + 1 + k * 1.3], [0, cy + r + 0.1, z1 + 1 + k * 1.3], 0.22, 0.22, 10, 'gunmetal');
        K.box(P('paint'), [W / 2 - 0.01, cy, (z0 + z1) / 2], [0.02, 0.3, 1.2], 'yellow'); K.text(P('dark'), 'FUEL', W / 2 + 0.01, cy, (z0 + z1) / 2, 0.035, 'black', { rot: Math.PI / 2 });
      } else {
        K.box(P('metal'), [0, bed, (z0 + z1) / 2], [W - 0.2, 0.2, z0 - z1], 'gunmetal');
        const ang = 0.15 + p.raise * 0.75, hinge = { pivot: [0, bed + 0.3, z1 + 0.3], axis: 'x', angle: 0 };
        const Lb = P.custom('launcher', LP.mat('paint', { hinge })), len = z0 - z1 - 0.4;
        const rot = v => [v[0], bed + 0.3 + (v[2] - z1 - 0.3) * Math.sin(ang) + v[1] * Math.cos(ang), z1 + 0.3 + (v[2] - z1 - 0.3) * Math.cos(ang) - v[1] * Math.sin(ang)];
        for (const x of [-0.55, 0, 0.55]) { const a = rot([x, 0.35, z1 + 0.3]), b = rot([x, 0.35, z1 + 0.3 + len]); K.cyl(Lb, a, b, 0.3, 0.3, 10, c); K.cyl(P('dark'), b, [b[0], b[1] + 0.03 * Math.sin(ang), b[2] + 0.03 * Math.cos(ang)], 0.25, 0.25, 10, 'black'); }
        K.rod(P('metal'), [0, bed + 0.1, (z0 + z1) / 2 + 0.6], rot([0, 0, (z0 + z1) / 2 + 0.6]), 0.08, 'gunmetal');
      }
      return wheelsDone('army_truck', P, { W, L, R, H: 3.3, axles: [L / 2 - 1.1, -L / 2 + 2.3, -L / 2 + 1.05], tw: 0.42, mass: 12000, speed: 6, seatY: b0 + 0.6, cab: L / 2 - 1.2 }, q, { cargo: p.body });
    } });

  // ---------- مدرعة 8×8 ----------
  M.def('apc', { name: 'مدرعة 8×8', nameEn: 'Armored personnel carrier', group: G,
    schema: [M.camo('color', 'اللون', 'tan'), { key: 'ramp', label: 'فتح الباب الخلفي', min: 0, max: 1, step: 0.05, def: 0 }],
    presets: { 'صحراوية': {}, 'زيتية': { color: 'olive' }, 'الباب مفتوح': { ramp: 1 } },
    generate: (p, q) => {
      const P = K.parts(), c = p.color, W = 2.8, L = 7.4, R = 0.55, b0 = 0.6, top = 2.2, Bd = P('paint');
      // بدن مشطوف (مقطع سداسي) وأنف مائل
      K.extrude(Bd, [[-W / 2 + 0.25, b0], [W / 2 - 0.25, b0], [W / 2, b0 + 0.6], [W / 2 - 0.15, top], [-W / 2 + 0.15, top], [-W / 2, b0 + 0.6]], 'z', -L / 2, L / 2 - 1.2, c);
      K.extrude(Bd, [[L / 2 - 1.2, b0], [L / 2 - 0.2, b0 + 0.3], [L / 2, b0 + 0.9], [L / 2 - 1.2, top]], 'x', -W / 2 + 0.15, W / 2 - 0.15, S(c, 0.04));
      for (let i = 0; i < 4; i++) for (const sd of [1, -1]) K.box(P('glassSolid'), [sd * (W / 2 - 0.08), top - 0.4, 1.2 - i * 1.1], [0.02, 0.18, 0.3], 'glassDark');
      K.box(P('glassSolid'), [-0.55, top - 0.2, L / 2 - 1.15], [0.5, 0.18, 0.02], 'glassDark');
      // برج صغير بمدفع (مجسم) ودوّار
      const tr = { pivot: [0, top, 0.6], axis: 'y', speed: 0 }; const Tt = P.custom('turret', LP.mat('paint', { spin: tr }));
      K.extrude(Tt, [[-0.7, 0], [0.7, 0], [0.55, 0.5], [-0.55, 0.5]], 'z', 0.0, 1.4, S(c, 0.06), { at: [0, top, 0] });
      K.cyl(Tt, [0, top + 0.28, 1.4], [0, top + 0.28, 3.4], 0.07, 0.06, 8, 'gunmetal'); K.cyl(Tt, [0, top + 0.28, 1.4], [0, top + 0.28, 1.7], 0.12, 0.12, 8, S(c, 0.1));
      K.cyl(Bd, [0.9, top, -1.6], [0.9, top + 0.1, -1.6], 0.35, 0.35, 10, S(c, 0.1)); // فتحة علوية
      // الباب الخلفي المنحدر
      const hinge = { pivot: [0, b0, -L / 2], axis: 'x', angle: -p.ramp * 1.3 }; const Rp = P.custom('ramp', LP.mat('paint', { hinge }));
      const a = p.ramp * 1.3;
      const corners = [[-W / 2 + 0.3, b0 + 0.05, -L / 2 - 0.02], [W / 2 - 0.3, b0 + 0.05, -L / 2 - 0.02], [W / 2 - 0.3, top - 0.25, -L / 2 - 0.02], [-W / 2 + 0.3, top - 0.25, -L / 2 - 0.02]];
      const rc = corners.map(v => { const dy = v[1] - b0; return [v[0], b0 + dy * Math.cos(a), -L / 2 - 0.02 - dy * Math.sin(a)]; });
      K.quad(Rp, rc[0], rc[1], rc[2], rc[3], S(c, 0.08)); K.quad(Rp, rc[3], rc[2], rc[1], rc[0], S(c, 0.15));
      lights(P, W - 0.4, b0 + 0.8, L / 2 - 0.1); K.box(P('dark'), [0, b0 - 0.05, 0], [W - 0.6, 0.3, L - 1], 'dark');
      for (const sd of [1, -1]) K.box(P('metal'), [sd * (W / 2 - 0.05), top - 0.05, -0.5], [0.1, 0.08, L - 2], 'gunmetal'); // سكك جانبية
      return wheelsDone('apc', P, { W: W + 0.1, L, R, H: top + 0.6, axles: [L / 2 - 1.3, L / 2 - 2.7, -L / 2 + 2.6, -L / 2 + 1.2], tw: 0.4, mass: 18000, speed: 7, seatY: b0 + 0.7, cab: L / 2 - 1.6 }, q, { ramp: [0, b0, -L / 2], turret: [0, top, 0.6] });
    } });

  // ---------- دبابة ----------
  M.def('tank', { name: 'دبابة', nameEn: 'Tank', group: G,
    schema: [M.camo('color', 'اللون', 'tan'), { key: 'turretRot', label: 'دوران البرج', min: -3.14, max: 3.14, step: 0.05, def: 0 }],
    presets: { 'صحراوية': {}, 'زيتية': { color: 'olive' }, 'برج ملتفت': { turretRot: 0.8 } },
    generate: (p, q) => {
      const P = K.parts(), c = p.color, W = 3.6, L = 7.8, Rw = 0.42, hull0 = 0.55, hull1 = 1.55, Bd = P('paint');
      M.tracksInto(P, W, L, Rw, q, c);
      K.extrude(Bd, [[-L / 2 + 0.2, hull0], [L / 2 - 0.8, hull0], [L / 2, hull0 + 0.5], [L / 2 - 0.3, hull1], [-L / 2, hull1], [-L / 2, hull0 + 0.4]], 'x', -W / 2 + 0.55, W / 2 - 0.55, c);
      for (const sd of [1, -1]) K.box(Bd, [sd * (W / 2 - 0.25), hull1 - 0.35, 0], [0.5, 0.06, L - 0.3], S(c, 0.06)); // سواتر فوق الجنزير
      for (const sd of [1, -1]) K.box(Bd, [sd * (W / 2 - 0.25), hull1 - 0.6, 0], [0.04, 0.5, L - 0.6], S(c, 0.1));
      lights(P, W - 1.2, hull0 + 0.6, L / 2 - 0.1);
      // البرج (جزء يدور حول Y) والمدفع
      const piv = [0, hull1, -0.4], spin = { pivot: piv, axis: 'y', speed: 0 }; const Tt = P.custom('turret', LP.mat('paint', { spin }));
      const tr = p.turretRot, ct = Math.cos(tr), st = Math.sin(tr), o = { at: piv, rot: tr };
      K.extrude(Tt, [[-1.25, 0], [1.25, 0], [1.05, 0.75], [-1.05, 0.75]], 'z', -1.6, 1.6, S(c, 0.04), o);
      K.extrude(Tt, [[-0.9, 0], [0.9, 0], [0.4, 0.6], [-0.4, 0.6]], 'x', -1.0, 1.0, S(c, 0.02), { at: [piv[0] + 1.6 * st, piv[1], piv[2] + 1.6 * ct], rot: tr + Math.PI / 2 });
      K.cyl(Tt, [0, 0.42, 1.8], [0, 0.42, 6.0], 0.11, 0.09, 10, S(c, 0.05), o); K.cyl(Tt, [0, 0.42, 1.6], [0, 0.42, 2.2], 0.22, 0.2, 10, S(c, 0.1), o); K.cyl(Tt, [0, 0.42, 4.2], [0, 0.42, 4.7], 0.15, 0.15, 10, S(c, 0.1), o);
      K.cyl(Tt, [0.6, 0.75, -0.4], [0.6, 0.9, -0.4], 0.35, 0.33, 10, S(c, 0.08), o); K.cyl(Tt, [-0.55, 0.75, -0.2], [-0.55, 0.85, -0.2], 0.28, 0.28, 10, S(c, 0.08), o);
      K.box(Tt, [0, 0.4, -1.75], [2.0, 0.5, 0.3], S(c, 0.12), o); // سلة خلفية
      K.rod(Tt, [-0.9, 0.75, -1.3], [-0.95, 2.6, -1.4], 0.01, 'black', o);
      return M.done('tank', P, { collider: K.boxCol(W, 2.7, L), physics: { mass: 60000, tracked: true }, walkSpeed: 5, turret: piv, hatch: [0.6, hull1 + 0.9, -0.4], driver: [0, hull0 + 0.6, L / 2 - 1.4] });
    } });

  // ---------- مروحية نقل ----------
  M.def('helicopter', { name: 'مروحية عسكرية', nameEn: 'Military helicopter', group: G,
    schema: [M.camo('color', 'اللون', 'oliveDark'), { key: 'door', label: 'فتح الباب الجانبي', min: 0, max: 1, step: 0.05, def: 0.6 }, { key: 'skids', label: 'زلاجات بدل العجلات', type: 'bool', def: false }],
    presets: { 'نقل': {}, 'صحراوية بزلاجات': { color: 'tan', skids: true }, 'رمادية': { color: 'navyGrey' } },
    generate: (p, q) => {
      const P = K.parts(), c = p.color, Bd = P('paint'), n = K.sides(q, 10), W = 2.2, y0 = 0.6, H = 2.0, Lc = 5.0;
      K.extrude(Bd, [[-W / 2 + 0.2, 0], [W / 2 - 0.2, 0], [W / 2, 0.3], [W / 2, H - 0.3], [W / 2 - 0.3, H], [-W / 2 + 0.3, H], [-W / 2, H - 0.3], [-W / 2, 0.3]], 'z', -Lc / 2, Lc / 2 - 0.8, c, { at: [0, y0, 0] });
      K.extrude(Bd, [[Lc / 2 - 0.8, y0], [Lc / 2 + 0.3, y0 + 0.35], [Lc / 2 + 0.5, y0 + 0.9], [Lc / 2 - 0.2, y0 + H - 0.1], [Lc / 2 - 0.8, y0 + H]], 'x', -W / 2 + 0.15, W / 2 - 0.15, S(c, 0.04));
      K.box(P('glassSolid'), [0, y0 + 1.25, Lc / 2 + 0.05], [W - 0.5, 0.7, 0.02], 'glassDark', { rot: 0 });
      for (const sd of [1, -1]) K.box(P('glassSolid'), [sd * (W / 2 - 0.12), y0 + 1.3, Lc / 2 - 0.45], [0.02, 0.6, 0.7], 'glassDark');
      // الذيل
      K.cyl(Bd, [0, y0 + H - 0.5, -Lc / 2], [0, y0 + H - 0.2, -Lc / 2 - 5.0], 0.5, 0.18, n, c);
      K.extrude(Bd, [[-Lc / 2 - 4.6, 0], [-Lc / 2 - 5.2, 1.4], [-Lc / 2 - 5.5, 1.4], [-Lc / 2 - 5.1, 0]], 'x', -0.06, 0.06, c, { at: [0, y0 + H - 0.4, 0] });
      K.box(Bd, [0, y0 + H - 0.25, -Lc / 2 - 4.2], [2.0, 0.06, 0.5], c);
      const tail = { pivot: [0.15, y0 + H + 0.6, -Lc / 2 - 5.15], axis: 'x', speed: 30 }; const TR = P.custom('tailRotor', LP.mat('metal', { rotor: tail }));
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; K.box(TR, [0.15, y0 + H + 0.6 + Math.sin(a) * 0.45, -Lc / 2 - 5.15 + Math.cos(a) * 0.45], [0.03, 0.9 * Math.abs(Math.sin(a)) + 0.12, 0.9 * Math.abs(Math.cos(a)) + 0.12], 'gunmetal'); }
      // المحرك والمروحة الرئيسية
      K.box(Bd, [0, y0 + H + 0.3, 0.2], [1.3, 0.6, 2.6], S(c, 0.06)); K.cyl(P('metal'), [0, y0 + H + 0.6, 0.2], [0, y0 + H + 1.0, 0.2], 0.12, 0.12, 8, 'gunmetal');
      const rot = { pivot: [0, y0 + H + 1.0, 0.2], axis: 'y', speed: 12 }; const RT = P.custom('rotor', LP.mat('metal', { rotor: rot }));
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; K.box(RT, [Math.sin(a) * 3.6, y0 + H + 1.0, 0.2 + Math.cos(a) * 3.6], [0.35, 0.04, 7.0], 'gunmetal', { rot: a, at: [0, 0, 0] }); }
      // الباب الجانبي المنزلق
      for (const sd of [1, -1]) { const dz = sd > 0 ? -p.door * 1.3 : 0; K.box(Bd, [sd * (W / 2 + 0.03), y0 + 0.95, 0.1 + dz], [0.04, 1.5, 1.4], S(c, 0.1)); K.box(P('glassSolid'), [sd * (W / 2 + 0.055), y0 + 1.35, 0.1 + dz], [0.01, 0.4, 0.6], 'glassDark'); }
      if (p.door > 0.3) K.box(P('dark'), [W / 2 - 0.02, y0 + 0.95, 0.1], [0.02, 1.45, 1.35], 'black');
      // العجلات أو الزلاجات
      if (p.skids) for (const sd of [1, -1]) { K.cyl(P('metal'), [sd * 1.3, 0.08, -2.0], [sd * 1.3, 0.08, 2.2], 0.06, 0.06, 6, 'gunmetal'); for (const z of [-1.2, 1.2]) K.rod(P('metal'), [sd * 1.3, 0.08, z], [sd * 0.9, y0 + 0.1, z], 0.05, 'gunmetal'); }
      else { for (const [x, z] of [[1.1, 1.6], [-1.1, 1.6], [0, -1.8]]) { K.rod(P('metal'), [x * 0.8, y0, z], [x, 0.28, z], 0.05, 'gunmetal'); K.cyl(P('rubber'), [x - 0.1, 0.28, z], [x + 0.1, 0.28, z], 0.28, 0.28, 10, 'black'); } }
      for (const sd of [1, -1]) K.box(P('dark'), [sd * (W / 2 + 0.25), y0 + 0.9, 0.6], [0.4, 0.3, 1.2], S(c, 0.2)); // جناحان صغيران/خزانات
      return M.done('helicopter', P, { collider: K.boxCol(W, y0 + H + 1.2, Lc + 5.5), physics: { mass: 9000, flying: true }, walkSpeed: 25, door: [W / 2, y0, 0.1], seats: [[0.45, y0 + 0.6, Lc / 2 - 0.6], [-0.45, y0 + 0.6, Lc / 2 - 0.6]] });
    } });
})(typeof window !== 'undefined' ? window : globalThis);

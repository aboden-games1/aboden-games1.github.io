// Aboden Assets — military/mil-buildings.js — مباني وحظائر: ثكنة، كرفانات سكن، حظيرة طائرات، مظلة آليات، مستودع ذخيرة،
// مستودع إمداد، مستودع وقود، مبنى القيادة، منصة إطلاق صواريخ
(function (g) {
  'use strict';
  const AA = g.AA, K = AA.kit, V = AA.v, M = AA.mil, LP = AA.lp;
  const S = M.shade, T = M.tint;
  const FACES = (W, D) => [[W, { at: [0, 0, D / 2], rot: 0 }], [D, { at: [W / 2, 0, 0], rot: Math.PI / 2 }], [W, { at: [0, 0, -D / 2], rot: Math.PI }], [D, { at: [-W / 2, 0, 0], rot: -Math.PI / 2 }]];
  const sign = (P, txt, at, cell, bg, fg, o) => { const w = (txt.length * 4 + 1) * cell; K.box(P('paint'), at, [w, 7 * cell, 0.04], bg, o); K.text(P('stone'), txt, at[0], at[1], at[2] + 0.021, cell, fg, o); };

  // ---------- ثكنة ----------
  M.def('barracks', { name: 'ثكنة', nameEn: 'Barracks', group: 'mil_buildings',
    schema: [{ key: 'length', label: 'الطول', min: 8, max: 30, step: 1, def: 16, unit: 'م' }, { key: 'floors', label: 'الأدوار', min: 1, max: 3, step: 1, def: 1 }, M.camo('color', 'لون الجدار', 'khaki'), M.camo('roof', 'لون السقف', 'olive'), { key: 'ac', label: 'مكيفات', type: 'bool', def: true }],
    presets: { 'دور واحد': {}, 'دورين': { floors: 2, length: 20, color: 'tan', roof: 'milGrey' }, 'قصيرة': { length: 9 } },
    generate: (p, q) => {
      const P = K.parts(), L = p.length, D = 7, fh = 3.1, H = p.floors * fh, St = P('stone');
      K.box(St, [0, 0.15, 0], [L + 0.4, 0.3, D + 0.4], 'milConcrete');
      K.box(St, [0, 0.3 + H / 2, 0], [L, H, D], p.color);
      for (let f = 1; f < p.floors; f++) K.box(St, [0, 0.3 + f * fh, 0], [L + 0.1, 0.18, D + 0.1], S(p.color, 0.12));
      // سقف جملوني
      K.extrude(P('metal'), [[-D / 2 - 0.4, 0], [D / 2 + 0.4, 0], [D / 2 + 0.4, 0.1], [0, 1.4], [-D / 2 - 0.4, 0.1]], 'x', -L / 2 - 0.3, L / 2 + 0.3, { side: p.roof, cap: S(p.roof, 0.1) }, { at: [0, 0.3 + H, 0] });
      for (const z of [-1, 1]) K.extrude(St, [[-D / 2, 0], [D / 2, 0], [0, 1.25]], 'x', z * L / 2 - (z > 0 ? 0.05 : -0.05), z * L / 2 + (z > 0 ? 0 : 0), p.color, { at: [0, 0.3 + H, 0] });
      const nW = Math.max(2, Math.floor(L / 2.6));
      for (let f = 0; f < p.floors; f++) for (const [fw, o] of [FACES(L, D)[0], FACES(L, D)[2]]) for (let i = 0; i < nW; i++) {
        const x = -L / 2 + L * (i + 0.5) / nW, y = 0.3 + f * fh + 1.7, mid = i === Math.floor(nW / 2);
        if (mid && f === 0 && o.rot === 0) { K.door(P, x, 1.2, 2.2, { at: [o.at[0], 0.3, o.at[2]], rot: o.rot }, 'gunmetal'); K.box(St, [x, 0.3 + 2.55, D / 2 + 0.6], [2.2, 0.12, 1.3], S(p.color, 0.18)); sign(P, 'BARRACKS', [x, 0.3 + 2.95, D / 2 + 0.02], 0.045, 'oliveDark', 'white'); }
        else K.win(P, x, y - 0.3 + (o.rot ? 0 : 0), 1.1, 0.9, { at: [o.at[0], o.at[1], o.at[2]], rot: o.rot }, { frame: 'gunmetal', shade: S(p.color, 0.2), sillCol: S(p.color, 0.1) });
      }
      if (p.ac) for (let i = 0; i < nW; i += 2) K.acInto(P, [-L / 2 + L * (i + 0.5) / nW, 0.3, -D / 2 - 0.25], Math.PI);
      K.box(St, [0, 0.22, D / 2 + 0.8], [2.4, 0.15, 1.2], 'milConcrete');
      if (p.floors > 1) { // درج خارجي
        for (let f = 1; f < p.floors; f++) { const n = 16; for (let i = 0; i < n; i++) K.box(P('metal'), [L / 2 + 0.7, 0.3 + (f - 1) * fh + (i + 0.5) * fh / n, -D / 2 + 0.6 + i * (D - 1.4) / n], [1.1, 0.06, 0.32], 'gunmetal'); K.box(P('metal'), [L / 2 + 0.7, 0.3 + f * fh, D / 2 - 0.5], [1.1, 0.08, 1.2], 'gunmetal'); K.door(P, D / 2 - 0.6, 1.0, 2.1, { at: [L / 2, 0.3 + f * fh, 0], rot: Math.PI / 2 }, 'gunmetal'); }
      }
      return M.done('barracks', P, { collider: K.boxCol(L, H + 1.7, D), door: [0, 0.3, D / 2] });
    } });

  // ---------- كرفانات سكن (حاويات) ----------
  M.def('container_unit', { name: 'كرفانات سكن', nameEn: 'Container housing', group: 'mil_buildings',
    schema: [{ key: 'count', label: 'العدد', min: 1, max: 6, step: 1, def: 3 }, { key: 'stack', label: 'دورين', type: 'bool', def: false }, M.camo('color', 'اللون', 'tan'), { key: 'kind', label: 'الاستخدام', type: 'enum', options: [['living', 'سكن'], ['office', 'مكتب'], ['storage', 'تخزين']], def: 'living' }],
    presets: { 'صف سكن': {}, 'دورين': { count: 4, stack: true, color: 'olive' }, 'تخزين': { kind: 'storage', count: 2, color: 'milGrey' } },
    generate: (p, q) => {
      const P = K.parts(), Lc = 6.06, Wc = 2.44, Hc = 2.59, levels = p.stack ? 2 : 1, n = p.count, gap = 0.6, rng = AA.rng(p.seed);
      for (let lv = 0; lv < levels; lv++) for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * (Wc + gap), y0 = 0.2 + lv * Hc, c = rng() < 0.25 ? S(p.color, 0.08) : p.color, Bd = P('metal');
        K.box(Bd, [x, y0 + Hc / 2, 0], [Wc, Hc, Lc], c);
        for (let k = 0; k < 9; k++) K.box(Bd, [x + Wc / 2 + 0.01, y0 + Hc / 2, -Lc / 2 + 0.4 + k * 0.65], [0.02, Hc - 0.2, 0.08], S(c, 0.1));
        for (let k = 0; k < 9; k++) K.box(Bd, [x - Wc / 2 - 0.01, y0 + Hc / 2, -Lc / 2 + 0.4 + k * 0.65], [0.02, Hc - 0.2, 0.08], S(c, 0.1));
        const o = { at: [x, y0, Lc / 2], rot: 0 };
        if (p.kind === 'storage') { K.box(Bd, [0, Hc / 2, 0.02], [Wc - 0.1, Hc - 0.1, 0.04], S(c, 0.06), o); K.box(Bd, [0, Hc / 2, 0.05], [0.03, Hc - 0.2, 0.02], S(c, 0.3), o); for (const s of [0.3, -0.3]) K.box(P('metal'), [s, Hc / 2, 0.07], [0.04, Hc - 0.3, 0.04], 'gunmetal', o); }
        else { K.door(P, -0.45, 0.9, 2.05, o, 'white'); K.win(P, 0.6, 1.5, 0.7, 0.7, o, { frame: 'white', sill: false }); if (p.kind === 'living') K.acInto(P, [x + 0.6, y0 + 1.95, Lc / 2 + 0.2], 0); else sign(P, 'OFFICE', [0.55, 2.3, 0.02], 0.03, 'navy', 'white', o); }
        for (const s of [1, -1]) for (const z of [1, -1]) K.box(P('metal'), [x + s * (Wc / 2 - 0.08), y0 + 0.08, z * (Lc / 2 - 0.08)], [0.17, 0.17, 0.17], 'gunmetal');
        if (lv === 0) K.box(P('stone'), [x, 0.1, 0], [Wc + 0.2, 0.2, Lc + 0.2], 'milConcrete');
      }
      if (p.stack) { const w = n * (Wc + gap); K.box(P('metal'), [0, Hc + 0.2, Lc / 2 + 0.7], [w, 0.08, 1.2], 'gunmetal'); for (let i = 0; i <= n; i++) K.rod(P('metal'), [-w / 2 + w * i / n, 0, Lc / 2 + 1.25], [-w / 2 + w * i / n, Hc + 1.2, Lc / 2 + 1.25], 0.035, 'gunmetal'); K.rod(P('metal'), [-w / 2, Hc + 1.2, Lc / 2 + 1.25], [w / 2, Hc + 1.2, Lc / 2 + 1.25], 0.03, 'gunmetal'); const ns = 14; for (let i = 0; i < ns; i++) K.box(P('metal'), [w / 2 + 0.6, 0.2 + (i + 0.5) * Hc / ns, Lc / 2 + 1.3 - (i + 1) * 0.28], [1.0, 0.05, 0.3], 'gunmetal'); }
      return M.done('container_unit', P, { collider: K.boxCol(n * (Wc + gap), levels * Hc + 0.2, Lc) });
    } });

  // ---------- حظيرة طائرات ----------
  M.def('hangar', { name: 'حظيرة طائرات', nameEn: 'Hangar', group: 'mil_buildings',
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['arch', 'مقوسة'], ['steel', 'هيكل حديدي'], ['shelter', 'ملجأ محصّن']], def: 'arch' }, { key: 'width', label: 'العرض', min: 12, max: 40, step: 1, def: 22, unit: 'م' }, { key: 'length', label: 'العمق', min: 12, max: 50, step: 1, def: 26, unit: 'م' },
      { key: 'open', label: 'فتح البوابة', min: 0, max: 1, step: 0.05, def: 0.7 }, M.camo('color', 'اللون', 'milGrey')],
    presets: { 'مقوسة': {}, 'هيكل حديدي': { kind: 'steel', color: 'tan', width: 30 }, 'ملجأ محصّن': { kind: 'shelter', color: 'khaki', width: 18, length: 30, open: 1 } },
    generate: (p, q) => {
      const P = K.parts(), W = p.width, L = p.length, n = K.sides(q, 16), Bd = P('metal'), c = p.color, dk = S(c, 0.18);
      let H, prof;
      if (p.kind === 'steel') { H = W * 0.42; prof = [[W / 2, 0], [W / 2, H * 0.7], [0, H], [-W / 2, H * 0.7], [-W / 2, 0]]; }
      else { H = p.kind === 'shelter' ? W * 0.42 : W * 0.5; prof = []; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; prof.push([Math.cos(a) * W / 2, Math.sin(a) * H]); } }
      const thick = p.kind === 'shelter' ? 1.2 : 0.15, inner = prof.map(([x, y]) => [x * (1 - thick / (W / 2)), Math.max(0, y - thick)]);
      // القشرة: شرائح بين البروفايل الخارجي والداخلي
      for (let i = 0; i < prof.length - 1; i++) K.extrude(Bd, [prof[i], prof[i + 1], inner[i + 1], inner[i]].map(([x, y]) => [x, y]), 'z', -L / 2, L / 2, { side: i % 2 ? c : S(c, 0.05), cap: dk });
      if (p.kind === 'shelter') K.extrude(P('ground'), [[-W / 2 - 3, 0], [W / 2 + 3, 0], [W / 2 - 1, H + 0.8], [-W / 2 + 1, H + 0.8]], 'z', -L / 2 + 0.5, L / 2 - 1.5, { side: 'soil', cap: 'soilDark' });
      // ضلوع خارجية
      if (p.kind !== 'shelter') for (let k = 0; k <= 5; k++) { const z = -L / 2 + L * k / 5; for (let i = 0; i < prof.length - 1; i++) K.extrude(Bd, [prof[i], prof[i + 1], prof[i + 1].map((v, j) => j ? v + 0.12 : v * 1.004), prof[i].map((v, j) => j ? v + 0.12 : v * 1.004)], 'z', z - 0.15, z + 0.15, S(c, 0.3)); }
      // الجدار الخلفي
      const back = []; for (const pt of prof) back.push(pt); const { tris } = K.earclip(back);
      for (const [a, b, d] of tris) K.tri(Bd, [back[a][0], back[a][1], -L / 2 + 0.05], [back[b][0], back[b][1], -L / 2 + 0.05], [back[d][0], back[d][1], -L / 2 + 0.05], dk, [0, 0, -1]);
      // البوابة الأمامية: لوحان ينزلقان للجانبين
      const dh = p.kind === 'steel' ? H * 0.65 : H * 0.72, dw = W * 0.8, slide = p.open * dw / 2 * 0.95;
      const yTop = x => { for (let i = 0; i < prof.length - 1; i++) { const [x0, y0] = prof[i], [x1, y1] = prof[i + 1]; if ((x - x0) * (x - x1) <= 0 && x0 !== x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return 0; };
      const front = L / 2 - 0.1;
      // الجزء العلوي الثابت فوق البوابة
      const top = []; const m = 10; for (let i = 0; i <= m; i++) { const x = W / 2 - W * i / m; top.push([x, Math.max(dh, yTop(x))]); } top.push([-W / 2, dh]); top.push([W / 2, dh]);
      const tt = K.earclip(top.slice(0, -2).concat([[-W / 2, dh], [W / 2, dh]]).filter((v, i, arr) => i === 0 || v[0] !== arr[i - 1][0] || v[1] !== arr[i - 1][1]));
      const tp = top.slice(0, -2).concat([[-W / 2, dh], [W / 2, dh]]).filter((v, i, arr) => i === 0 || v[0] !== arr[i - 1][0] || v[1] !== arr[i - 1][1]);
      for (const [a, b, d] of tt.tris) K.tri(Bd, [tp[a][0], tp[a][1], front], [tp[b][0], tp[b][1], front], [tp[d][0], tp[d][1], front], dk, [0, 0, 1]);
      const door = P.custom('doors', LP.mat('metal', { metalness: 0.4, roughness: 0.5 }));
      for (const s of [1, -1]) { const cx = s * (dw / 4 + slide); K.box(door, [cx, dh / 2, front + 0.12 + (s > 0 ? 0 : 0.14)], [dw / 2, dh, 0.1], S(c, 0.08)); for (let k = 1; k < 4; k++) K.box(door, [cx - dw / 4 + dw / 2 * k / 4, dh / 2, front + 0.18 + (s > 0 ? 0 : 0.14)], [0.06, dh - 0.1, 0.02], dk); }
      K.box(P('metal'), [0, dh + 0.1, front + 0.2], [W, 0.18, 0.22], 'gunmetal');
      // جانبا البوابة الثابتان (بين حافة البوابة وجدار الحظيرة)
      for (const s of [1, -1]) { const x0 = dw / 2, x1 = W / 2 - thick; const pts = [[s * x0, 0], [s * x1, 0], [s * x1, Math.min(dh, yTop(s * x1))], [s * x0, dh]]; if (s < 0) pts.reverse(); const t2 = K.earclip(pts); for (const [a, b, d] of t2.tris) K.tri(Bd, [pts[a][0], pts[a][1], front], [pts[b][0], pts[b][1], front], [pts[d][0], pts[d][1], front], dk, [0, 0, 1]); }
      K.box(P('road'), [0, 0.03, 0], [W - 0.2, 0.06, L - 0.2], 'milConcrete');
      K.box(P('road'), [0, 0.03, L / 2 + 6], [dw, 0.06, 12], 'asphalt'); K.box(P('stone'), [0, 0.065, L / 2 + 6], [0.25, 0.01, 11], 'yellow');
      for (let k = 0; k < 4; k++) K.box(P('lamp'), [(k - 1.5) * W * 0.22, H * 0.85, 0], [0.8, 0.08, 0.3], 'white');
      return M.done('hangar', P, { collider: K.boxCol(W, H, L), interior: { floorTop: 0.06 }, door: [0, 0, L / 2], doorWidth: dw, doorHeight: dh });
    } });

  // ---------- مظلة آليات ----------
  M.def('vehicle_shed', { name: 'مظلة آليات', nameEn: 'Vehicle shed', group: 'mil_buildings',
    schema: [{ key: 'bays', label: 'عدد المواقف', min: 1, max: 8, step: 1, def: 4 }, { key: 'depth', label: 'العمق', min: 6, max: 14, step: 0.5, def: 9, unit: 'م' }, M.camo('color', 'لون السقف', 'olive'), { key: 'walls', label: 'جدار خلفي', type: 'bool', def: true }],
    presets: { '٤ مواقف': {}, 'طويلة': { bays: 7, color: 'tan' } },
    generate: (p, q) => {
      const P = K.parts(), n = p.bays, bw = 4.2, W = n * bw, D = p.depth, H = 4.6;
      K.box(P('road'), [0, 0.04, 0], [W + 0.4, 0.08, D + 0.4], 'milConcrete');
      for (let i = 0; i <= n; i++) { const x = -W / 2 + i * bw; for (const z of [D / 2 - 0.2, -D / 2 + 0.2]) K.box(P('metal'), [x, H / 2, z], [0.25, H, 0.25], 'gunmetal'); K.box(P('metal'), [x, H + 0.15, 0], [0.18, 0.3, D], 'gunmetal'); if (i < n) K.box(P('stone'), [x + bw / 2, 0.085, 0], [0.12, 0.01, D - 1], 'yellow'); }
      K.extrude(P('metal'), [[-D / 2 - 0.5, 0], [D / 2 + 0.6, 0.55], [D / 2 + 0.6, 0.65], [-D / 2 - 0.5, 0.1]], 'x', -W / 2 - 0.3, W / 2 + 0.3, { side: S(p.color, 0.2), cap: p.color }, { at: [0, H + 0.3, 0] });
      if (p.walls) K.box(P('stone'), [0, H / 2 + 0.08, -D / 2 - 0.05], [W + 0.25, H, 0.2], 'milConcrete');
      for (let i = 0; i < n; i++) { const x = -W / 2 + (i + 0.5) * bw; K.text(P('stone'), String(i + 1), x, 0.09, D / 2 - 0.9, 0.12, 'white', { at: [0, 0, 0], rot: 0 }); }
      return M.done('vehicle_shed', P, { collider: K.boxCol(W, H + 0.9, D), bays: Array.from({ length: n }, (_, i) => [-W / 2 + (i + 0.5) * bw, 0.08, 0]) });
    } });

  // ---------- مستودع ذخيرة (قبو مدفون) ----------
  M.def('ammo_depot', { name: 'مستودع ذخيرة', nameEn: 'Ammo depot', group: 'mil_buildings',
    schema: [{ key: 'width', label: 'العرض', min: 6, max: 16, step: 1, def: 9, unit: 'م' }, { key: 'length', label: 'العمق', min: 8, max: 24, step: 1, def: 14, unit: 'م' }, { key: 'open', label: 'فتح الباب', min: 0, max: 1, step: 0.05, def: 0 }, M.camo('color', 'لون الواجهة', 'milGrey')],
    presets: { 'مغلق': {}, 'مفتوح': { open: 1 } },
    generate: (p, q) => {
      const P = K.parts(), W = p.width, L = p.length, H = W * 0.45, n = K.sides(q, 12);
      const mound = []; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; mound.push([Math.cos(a) * (W / 2 + 2.5), Math.sin(a) * (H + 1.2)]); }
      K.extrude(P('ground'), mound, 'z', -L / 2, L / 2 - 1.5, { side: 'soil', cap: 'soilDark' });
      K.box(P('grass'), [0, H + 1.21, -0.75], [1.6, 0.04, L - 1.6], 'grass2');
      // الواجهة الخرسانية بجناحين
      K.box(P('stone'), [0, H / 2 + 0.6, L / 2 - 1.3], [W + 1, H + 1.2, 0.5], p.color);
      for (const s of [1, -1]) K.extrude(P('stone'), [[0, 0], [3.2, 0], [0, H + 1.0]], 'x', s * (W / 2 + 0.25) - 0.25, s * (W / 2 + 0.25) + 0.25, p.color, { at: [0, 0, L / 2 - 1.05] });
      const dw = W * 0.55, dh = H * 0.75, door = P.custom('door', LP.mat('metal', { metalness: 0.45, roughness: 0.45 })), sl = p.open * dw / 2;
      K.box(P('dark'), [0, dh / 2, L / 2 - 1.04], [dw, dh, 0.02], '#141516');
      for (const s of [1, -1]) { K.box(door, [s * (dw / 4 + sl), dh / 2, L / 2 - 0.95], [dw / 2, dh, 0.14], 'gunmetal2'); K.box(door, [s * (dw / 4 + sl), dh * 0.5, L / 2 - 0.87], [dw / 2 - 0.2, 0.08, 0.02], 'yellow'); }
      sign(P, 'DANGER', [0, dh + 0.5, L / 2 - 1.03], 0.06, 'red', 'white');
      K.box(P('road'), [0, 0.03, L / 2 + 3], [dw + 1, 0.06, 8], 'milConcrete');
      K.cyl(P('lamp'), [0, dh + 1.1, L / 2 - 0.95], [0, dh + 1.1, L / 2 - 0.85], 0.15, 0.12, 8, 'white');
      return M.done('ammo_depot', P, { collider: K.boxCol(W + 5, H + 1.2, L), door: [0, 0, L / 2 - 1] });
    } });

  // ---------- مستودع إمداد ----------
  M.def('supply_depot', { name: 'مستودع إمداد', nameEn: 'Supply depot', group: 'mil_buildings',
    schema: [{ key: 'width', label: 'العرض', min: 10, max: 30, step: 1, def: 16, unit: 'م' }, { key: 'length', label: 'العمق', min: 10, max: 40, step: 1, def: 20, unit: 'م' }, { key: 'doors', label: 'أبواب الشحن', min: 1, max: 5, step: 1, def: 3 }, M.camo('color', 'اللون', 'tan'), { key: 'open', label: 'باب مفتوح', type: 'bool', def: true }],
    presets: { 'رملي': {}, 'زيتي كبير': { color: 'olive', width: 24, length: 30, doors: 4 } },
    generate: (p, q) => {
      const P = K.parts(), W = p.width, L = p.length, H = 7, Bd = P('metal'), c = p.color, n = p.doors;
      K.box(P('stone'), [0, 0.6, 0], [W + 0.4, 1.2, L + 0.4], 'milConcrete');
      K.box(Bd, [0, 1.2 + H / 2, 0], [W, H, L], c);
      for (let k = 0; k <= Math.round(W / 1.2); k++) for (const z of [L / 2 + 0.01, -L / 2 - 0.01]) K.box(Bd, [-W / 2 + k * W / Math.round(W / 1.2), 1.2 + H / 2, z], [0.06, H, 0.02], S(c, 0.1));
      K.extrude(Bd, [[-W / 2 - 0.4, 0], [W / 2 + 0.4, 0], [W / 2 + 0.4, 0.15], [0, 1.6], [-W / 2 - 0.4, 0.15]], 'z', -L / 2 - 0.3, L / 2 + 0.3, { side: S(c, 0.25), cap: S(c, 0.12) }, { at: [0, 1.2 + H, 0] });
      for (const z of [1, -1]) K.extrude(Bd, [[-W / 2, 0], [W / 2, 0], [0, 1.45]], 'z', z * L / 2 - 0.02, z * L / 2 + 0.02, S(c, 0.05), { at: [0, 1.2 + H, 0] });
      // أبواب شحن على الجانب الطويل (+X) ومنصة
      const side = { at: [W / 2, 0, 0], rot: Math.PI / 2 };
      for (let i = 0; i < n; i++) { const z = -L / 2 + L * (i + 0.5) / n, op = p.open && i === 0; K.box(P('dark'), [z, 1.2 + 1.9, 0.02], [3.4, 3.8, 0.02], '#18191a', side); if (!op) { K.box(Bd, [z, 1.2 + 1.9, 0.05], [3.2, 3.8, 0.06], 'greyLight', side); for (let k = 1; k < 10; k++) K.box(Bd, [z, 1.2 + k * 0.38, 0.09], [3.2, 0.03, 0.02], 'grey', side); } else K.box(Bd, [z, 1.2 + 3.6, 0.05], [3.2, 0.4, 0.3], 'greyLight', side); K.box(P('dark'), [z - 1.85, 0.7, 0.25], [0.2, 0.6, 0.3], 'black', side); K.box(P('dark'), [z + 1.85, 0.7, 0.25], [0.2, 0.6, 0.3], 'black', side); K.box(P('lamp'), [z, 1.2 + 4.2, 0.08], [0.5, 0.1, 0.12], 'white', side); }
      K.box(P('stone'), [W / 2 + 1.0, 0.6, 0], [2.0, 1.2, L], 'milConcrete'); K.box(P('stone'), [W / 2 + 2.05, 1.05, 0], [0.1, 0.3, L], 'yellow');
      K.door(P, -L / 2 + 2, 1.0, 2.2, { at: [0, 1.2, L / 2], rot: 0 }, 'gunmetal');
      for (let i = 0; i < 3; i++) M.crate(P, [W / 2 + 1.2, 1.2, -L / 2 + 2 + i * 1.4], [1.1, 0.9, 1.1], 'olive', null, 'wood');
      sign(P, 'SUPPLY', [0, 1.2 + H - 1.0, L / 2 + 0.03], 0.09, 'oliveDark', 'white');
      return M.done('supply_depot', P, { collider: K.boxCol(W + 2.4, H + 2.8, L), dock: [W / 2 + 2, 1.2, 0] });
    } });

  // ---------- مستودع وقود ----------
  M.def('fuel_depot', { name: 'مستودع وقود', nameEn: 'Fuel depot', group: 'mil_buildings',
    schema: [{ key: 'tanks', label: 'الخزانات', min: 1, max: 6, step: 1, def: 3 }, { key: 'kind', label: 'النوع', type: 'enum', options: [['horizontal', 'أفقية'], ['vertical', 'عمودية'], ['bladder', 'خزانات مرنة']], def: 'horizontal' }, M.camo('color', 'اللون', 'olive'), { key: 'berm', label: 'جدار احتواء', type: 'bool', def: true }],
    presets: { 'أفقية': {}, 'عمودية': { kind: 'vertical', tanks: 2, color: 'white' }, 'مرنة': { kind: 'bladder', tanks: 4, color: 'oliveDark' } },
    generate: (p, q) => {
      const P = K.parts(), n = p.tanks, sp = p.kind === 'vertical' ? 6 : p.kind === 'bladder' ? 5.5 : 3.6, W = n * sp + 2, D = p.kind === 'horizontal' ? 11 : 8, nn = K.sides(q, 14), c = p.color;
      for (let i = 0; i < n; i++) {
        const x = (i - (n - 1) / 2) * sp;
        if (p.kind === 'horizontal') { for (const z of [-2.5, 2.5]) K.box(P('stone'), [x, 0.5, z], [2.4, 1.0, 0.5], 'milConcrete'); K.cyl(P('paint'), [x, 2.25, -4], [x, 2.25, 4], 1.35, 1.35, nn, c); for (const z of [-4, 4]) K.cyl(P('paint'), [x, 2.25, z], [x, 2.25, z + Math.sign(z) * 0.35], 1.35, 0.6, nn, S(c, 0.08)); K.box(P('metal'), [x, 3.65, 0], [0.5, 0.1, 0.5], 'gunmetal'); K.text(P('stone'), 'FUEL', x, 2.4, 0, 0.12, 'white', { at: [1.351, 0, 0], rot: Math.PI / 2 }); }
        else if (p.kind === 'vertical') { K.cyl(P('paint'), [x, 0, 0], [x, 6, 0], 2.4, 2.4, nn, c); K.cyl(P('paint'), [x, 6, 0], [x, 6.7, 0], 2.4, 0.4, nn, S(c, 0.08)); for (let k = 0; k < 18; k++) K.box(P('metal'), [x + 2.5 * Math.cos(-0.6 + k * 0.08), 0.3 + k * 0.33, 2.5 * Math.sin(-0.6 + k * 0.08)], [0.7, 0.05, 0.3], 'gunmetal', { at: [0, 0, 0], rot: 0 }); K.text(P('stone'), 'FUEL', x, 3.5, 2.41, 0.18, 'red'); }
        else { K.ball(P('cloth'), [x, 0.45, 0], [2.3, 0.5, 3.4], c, null, 1); K.cyl(P('metal'), [x, 0.85, 3.0], [x, 0.85, 3.6], 0.12, 0.12, 8, 'gunmetal'); }
      }
      K.box(P('metal'), [0, 0.6, D / 2 - 0.6], [W - 2, 0.2, 0.2], 'gunmetal'); for (let i = 0; i < n; i++) K.rod(P('metal'), [(i - (n - 1) / 2) * sp, 0.6, D / 2 - 0.6], [(i - (n - 1) / 2) * sp, p.kind === 'bladder' ? 0.85 : 1.2, D / 2 - (p.kind === 'bladder' ? 0.9 : 1.5)], 0.08, 'gunmetal');
      K.box(P('metal'), [W / 2 - 0.4, 0.9, D / 2 - 0.6], [0.8, 1.8, 0.6], 'yellow'); K.rod(P('cloth'), [W / 2 - 0.4, 1.2, D / 2 - 0.3], [W / 2 + 0.6, 0.05, D / 2 + 0.6], 0.04, 'black');
      if (p.berm) { const t = 0.4, h = 0.9; for (const [x, z, w, d] of [[0, D / 2 + 0.6, W + 1.6, t], [0, -D / 2 - 0.6, W + 1.6, t], [W / 2 + 0.6, 0, t, D + 1.2], [-W / 2 - 0.6, 0, t, D + 1.2]]) K.box(P('stone'), [x, h / 2, z], [w, h, d], 'milConcrete'); }
      K.box(P('road'), [0, 0.02, 0], [W + 1, 0.04, D + 1], 'concreteDark');
      return M.done('fuel_depot', P, { collider: K.boxCol(W + 1.6, p.kind === 'vertical' ? 6.7 : 3.7, D + 1.6), refuel: [W / 2 + 0.6, 0, D / 2 + 0.6] });
    } });

  // ---------- مبنى القيادة ----------
  M.def('hq', { name: 'مبنى القيادة', nameEn: 'Command HQ', group: 'mil_buildings',
    schema: [{ key: 'floors', label: 'الأدوار', min: 1, max: 4, step: 1, def: 2 }, { key: 'width', label: 'العرض', min: 10, max: 24, step: 1, def: 14, unit: 'م' }, M.camo('color', 'لون الجدار', 'khaki'), { key: 'antenna', label: 'هوائيات وصحن', type: 'bool', def: true }],
    presets: { 'دورين': {}, 'برج قيادة': { floors: 4, width: 11, color: 'milGrey' }, 'دور واحد': { floors: 1, width: 18, color: 'tan' } },
    generate: (p, q) => {
      const P = K.parts(), W = p.width, D = 10, fh = 3.4, H = p.floors * fh, St = P('stone'), c = p.color;
      K.box(St, [0, 0.25, 0], [W + 1, 0.5, D + 1], 'milConcrete');
      K.box(St, [0, 0.5 + H / 2, 0], [W, H, D], c);
      for (let f = 0; f < p.floors; f++) { K.box(St, [0, 0.5 + f * fh + 0.12, 0], [W + 0.12, 0.24, D + 0.12], S(c, 0.12)); for (const [fw, o] of FACES(W, D)) { const nW = Math.max(1, Math.floor(fw / 2.4)); for (let i = 0; i < nW; i++) { const x = -fw / 2 + fw * (i + 0.5) / nW; if (f === 0 && o.rot === 0 && Math.abs(x) < 2) continue; K.win(P, x, 0.5 + f * fh + 1.8, 1.4, 1.1, { at: [o.at[0], o.at[1], o.at[2]], rot: o.rot }, { frame: 'gunmetal', glass: 'glassDark', mullion: false, shade: S(c, 0.25) }); } } }
      K.box(St, [0, 0.5 + H + 0.4, 0], [W + 0.2, 0.8, D + 0.2], S(c, 0.08)); K.box(St, [0, 0.5 + H + 0.05, 0], [W - 0.3, 0.1, D - 0.3], S(c, 0.25));
      // مدخل بمظلة وأعمدة
      K.door(P, 0, 2.2, 2.6, { at: [0, 0.5, D / 2], rot: 0 }, 'gunmetal', true);
      K.box(St, [0, 0.5 + 3.3, D / 2 + 1.6], [5.4, 0.3, 3.2], S(c, 0.1)); for (const s of [1, -1]) K.box(St, [s * 2.4, 0.5 + 1.65, D / 2 + 2.9], [0.4, 3.3, 0.4], T(c, 0.15));
      sign(P, 'HQ', [0, 0.5 + 3.75, D / 2 + 3.22], 0.12, 'oliveDark', 'gold');
      for (let i = 0; i < 4; i++) K.box(St, [0, 0.25 - i * 0.0, D / 2 + 3.5 + i * 0.35], [5.4, 0.5 - i * 0.12, 0.35], 'milConcrete');
      if (p.antenna) { const y = 0.5 + H + 0.8; K.dishInto(P, [W / 2 - 2, y, -D / 2 + 2]); for (const [x, h] of [[-W / 2 + 1.5, 5], [-W / 2 + 3, 3.2]]) K.rod(P('metal'), [x, y, -D / 2 + 1.5], [x, y + h, -D / 2 + 1.5], 0.04, 'steel'); K.ball(P('sigRed'), [-W / 2 + 1.5, y + 5.05, -D / 2 + 1.5], 0.07, 'white'); for (let k = 0; k < 3; k++) K.acInto(P, [W / 2 - 2 - k * 1.3, y, D / 2 - 1.2], 0); }
      // سارية بجانب المدخل
      K.cyl(P('metal'), [W / 2 - 1, 0.5, D / 2 + 3], [W / 2 - 1, 0.5 + H + 3, D / 2 + 3], 0.06, 0.04, 8, 'chrome');
      return M.done('hq', P, { collider: K.boxCol(W + 1, H + 1.3, D + 1), door: [0, 0.5, D / 2] });
    } });

  // ---------- منصة إطلاق صواريخ ----------
  M.def('launch_pad', { name: 'منصة إطلاق صواريخ', nameEn: 'Missile launch pad', group: 'mil_buildings',
    schema: [{ key: 'missiles', label: 'الصواريخ', min: 1, max: 4, step: 1, def: 2 }, { key: 'angle', label: 'زاوية الإطلاق', min: 20, max: 85, step: 5, def: 60, unit: '°' }, M.camo('color', 'لون القاذف', 'olive'), { key: 'missile', label: 'لون الصاروخ', type: 'enum', options: [['white', 'أبيض'], ['olive', 'زيتي'], ['teamRed', 'أحمر'], ['teamBlue', 'أزرق']], def: 'white' }, { key: 'console', label: 'طاولة التحكم', type: 'bool', def: true }],
    presets: { 'صاروخين': {}, 'أربعة صحراوي': { missiles: 4, color: 'tan', angle: 45 }, 'صاروخ أحمر': { missiles: 1, missile: 'teamRed', angle: 75 } },
    generate: (p, q) => {
      const P = K.parts(), a = p.angle * Math.PI / 180, n = p.missiles, Wd = 9, St = P('stone'), c = p.color, ML = 4.6, rr = 0.26;
      K.cyl(St, [0, 0, 0], [0, 0.5, 0], Wd / 2, Wd / 2, K.sides(q, 16), 'milConcrete'); K.cyl(St, [0, 0.5, 0], [0, 0.56, 0], Wd / 2 - 0.3, Wd / 2 - 0.3, K.sides(q, 16), S('milConcrete', 0.1));
      for (let k = 0; k < 8; k++) { const b = k / 8 * Math.PI * 2; K.box(P('stone'), [Math.cos(b) * (Wd / 2 - 0.15), 0.505, Math.sin(b) * (Wd / 2 - 0.15)], [0.6, 0.012, 0.25], 'yellow', { at: [0, 0, 0], rot: -b }); }
      // قاعدة دوارة وذراع رفع
      K.cyl(P('paint'), [0, 0.56, 0], [0, 1.1, 0], 1.4, 1.3, K.sides(q, 12), c); K.box(P('paint'), [0, 1.5, -0.3], [2.2, 0.8, 2.6], S(c, 0.08));
      const pv = [0, 1.9, -1.2], d = [0, Math.sin(a), Math.cos(a)], at = (t, up, x) => V.add(V.add(pv, V.scale(d, t)), [x || 0, up * Math.cos(a), -up * Math.sin(a)]);
      const rw = n * 0.75 + 0.3;
      // القضيب المائل: موشورات مربعة على طول d (عارضتان وقاعدة)
      for (const x of [-rw / 2 + 0.1, rw / 2 - 0.1]) K.cyl(P('paint'), at(0, 0, x), at(ML + 0.4, 0, x), 0.14, 0.14, 4, S(c, 0.05), null, { rot: Math.PI / 4 });
      for (let k = 0; k <= 4; k++) K.rod(P('paint'), at(k / 4 * (ML + 0.3), 0, -rw / 2 + 0.1), at(k / 4 * (ML + 0.3), 0, rw / 2 - 0.1), 0.07, c, null, 4);
      K.rod(P('metal'), [0, 1.1, 1.2], at(ML * 0.45, -0.15), 0.12, 'chrome'); K.rod(P('metal'), [0, 1.1, 1.2], [0, 0.9, 1.2], 0.18, 'gunmetal');
      for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.75; M.missileInto(P, at(ML / 2 + 0.3, 0.15 + rr, x), ML, rr, p.missile, null, q, a); }
      // جدار حماية خلفي
      K.extrude(St, [[-0.3, 0], [0.3, 0], [0.15, 2.4], [-0.15, 2.4]], 'x', -3, 3, 'milConcrete', { at: [0, 0, -Wd / 2 - 1.2] });
      if (p.console) { // طاولة عليها كمبيوتر وزر إطلاق
        const o = { at: [Wd / 2 + 2.5, 0, 2.5], rot: -Math.PI / 2 - 0.5 }; K.box(P('wood'), [0, 0.76, 0], [1.6, 0.06, 0.8], 'woodLight', o); for (const sx of [1, -1]) for (const sz of [1, -1]) K.box(P('metal'), [sx * 0.72, 0.37, sz * 0.32], [0.05, 0.74, 0.05], 'gunmetal', o);
        K.box(P('metal'), [0, 1.05, -0.2], [0.7, 0.45, 0.05], 'black', o); K.box(P('screen'), [0, 1.05, -0.17], [0.62, 0.38, 0.01], 'white', o); K.box(P('metal'), [0, 0.85, -0.25], [0.08, 0.15, 0.08], 'black', o);
        K.box(P('plastic'), [0, 0.8, 0.15], [0.55, 0.03, 0.18], 'dark', o); K.box(P('metal'), [0.55, 0.82, 0.1], [0.24, 0.07, 0.24], 'yellow', o); K.cyl(P('sigRed'), [0.55, 0.855, 0.1], [0.55, 0.9, 0.1], 0.06, 0.06, 10, 'white', o);
      }
      return M.done('launch_pad', P, { collider: K.boxCol(Wd, 3, Wd), console: p.console ? [Wd / 2 + 2.5, 0.8, 2.5] : null, launchDir: d, missileCount: n });
    } });
})(typeof window !== 'undefined' ? window : globalThis);

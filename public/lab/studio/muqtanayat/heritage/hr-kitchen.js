// Aboden Assets — heritage/hr-kitchen.js — المطبخ وحفظ الطعام: الرحى، المنخل، القدر النحاسي، الصحون والطاسات، المغرفة والقدح الخشبي،
// السفرة الخوص، المهفّة، الزبيل والمخرفة، مكواة الفحم.
(function (g) {
  'use strict';
  const AA = g.AA, V = AA.v, HR = AA.hr;
  const S = q => HR.SIDES[q];

  // نسيج خوص مضفور حلزونياً: حلقات أفقية متلاصقة (للسفرة والزبيل والمهفّة)
  // r(t) نصف القطر عند الارتفاع/الحلقة t، وكل حلقة أنبوب رفيع؛ لون الحلقة من colorFn(k)
  function coil(B, rings, n, colorFn, r, at) {
    for (let k = 0; k < rings.length; k++) {
      const [y, R] = rings[k], pts = []; if (R < 0.004) continue;
      for (let j = 0; j <= n; j++) { const a = j / n * Math.PI * 2; pts.push(V.add(at || [0, 0, 0], [Math.cos(a) * R, y, Math.sin(a) * R])); }
      const c = colorFn(k); AA.loft(B, { path: pts, sides: 5, radius: () => r, color: () => c });
    }
  }
  HR.coil = coil;
  const DYE = { red: [0.72, 0.18, 0.14], green: [0.2, 0.42, 0.26], purple: [0.42, 0.18, 0.38], black: [0.18, 0.15, 0.13], natural: [1, 1, 1] };

  // ---------- الرحى ----------
  HR.def('raha', { name: 'رحى', nameEn: 'Hand quern (raha)', group: 'kitchen',
    schema: [{ key: 'size', label: 'القطر', min: 0.35, max: 0.6, step: 0.01, def: 0.46, unit: 'م' }, { key: 'mat', label: 'النطع (فرش جلد)', type: 'bool', def: true }, { key: 'flour', label: 'طحين حولها', min: 0, max: 1, step: 0.05, def: 0.6 }, { key: 'grain', label: 'حب في الفتحة', type: 'bool', def: true }],
    presets: { 'تطحن': {}, 'بدون نطع': { mat: false, flour: 0.2 } },
    generate: (p, q) => {
      const P = HR.kit(), rng = AA.rng(p.seed), R = p.size / 2, n = S(q) + 16, y0 = p.mat ? 0.006 : 0;
      if (p.mat) { // نطع دائري بحواف متموجة
        const N = n, ring = [], c = P.leather.v([0, 0.004, 0], [1, 1, 1], 0, 0, 0, [0.5, 0.5]);
        for (let j = 0; j <= N; j++) { const a = j / N * Math.PI * 2, rr = R * 1.75 * (1 + 0.06 * Math.sin(a * 5 + 1) + 0.03 * Math.sin(a * 11)); ring.push(P.leather.v([Math.cos(a) * rr, 0.002 + 0.004 * Math.max(0, Math.sin(a * 7)), Math.sin(a) * rr], [0.95, 0.95, 0.95], 0, 0, 0, [0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5])); }
        for (let j = 0; j < N; j++) P.leather.t(c, ring[j + 1], ring[j]);
      }
      // الحجر السفلي (أكبر وأسمك قليلاً) والعلوي (بفتحة)
      AA.lathe(P.stone, [[0, 0], [0.0005, R * 1.02], [0.012, R * 1.04], [0.07, R * 1.02], [0.078, R * 0.98], [0.08, 0.03], [0.095, 0.012], [0.11, 0]], { at: [0, y0, 0], sides: n, uvU: 3, uvV: 2, color: (y) => y > 0.075 ? [1.06, 1.05, 1.03] : [0.95, 0.94, 0.92] });
      const yt = y0 + 0.082;
      AA.lathe(P.stone, [[0, 0.032], [0.002, R * 0.99], [0.012, R], [0.062, R * 0.97], [0.07, R * 0.9], [0.072, 0.07], [0.06, 0.045], [0.04, 0.032]], { at: [0, yt, 0], sides: n, uvU: 3, uvV: 2 });
      // مقبض خشبي عمودي قرب الحافة
      const hx = R * 0.72; HR.cyl(P.wood, [hx, yt + 0.06, 0], [hx * 1.02, yt + 0.24, 0], 0.017, 0.014, [1, 1, 1], 10); AA.lathe(P.wood, [[0, 0], [0.005, 0.017], [0.015, 0.019], [0.02, 0]], { at: [hx * 1.02, yt + 0.235, 0], sides: 10 });
      // الطحين: هالة بيضاء حول الحجر السفلي
      if (p.flour > 0) { // طبقة طحين ناعمة حول الحجر مع أكوام صغيرة
        const R2 = R * (1.08 + 0.4 * p.flour); AA.lathe(P.goods, [[y0 + 0.001, R * 1.0], [y0 + 0.012 * p.flour, R * 1.04], [y0 + 0.006 * p.flour, R * 1.15], [y0 + 0.001, R2]], { sides: n, capBottom: false, capTop: false, color: (y, a) => { const v = 0.93 + 0.05 * Math.sin(a * 7 + 1) * Math.sin(a * 3); return [v, v * 0.98, v * 0.92]; } });
        for (let k = 0; k < 5 * p.flour; k++) { const a = rng() * 6.283, d = R * (1.06 + rng() * 0.12); AA.blob(P.goods, [Math.cos(a) * d, y0 + 0.004, Math.sin(a) * d], [0.035, 0, 0], [0, 0.012, 0], [0, 0, 0.03], () => [0.94, 0.92, 0.86], 0, 0, 0, rng, 0.15, false); } }
      if (p.grain) HR.beans(P, [0, yt + 0.036, 0], 0.028, 20, '#b89660', rng, 0.004, 0.006);
      return HR.done('raha', P, { collider: { type: 'cylinder', radius: R, height: 0.16 }, physics: { mass: 40, friction: 0.8 } });
    } });

  // ---------- المنخل ----------
  HR.def('sieve', { name: 'منخل', nameEn: 'Sieve (minkhal)', group: 'kitchen',
    schema: [{ key: 'size', label: 'القطر', min: 0.25, max: 0.5, step: 0.01, def: 0.36, unit: 'م' }, { key: 'kind', label: 'الشبك', type: 'enum', options: [['hair', 'شعر (ناعم)'], ['wire', 'سلك (خشن)']], def: 'hair' }, { key: 'flour', label: 'فيه طحين', type: 'bool', def: false }],
    presets: { 'ناعم': {}, 'خشن مع طحين': { kind: 'wire', flour: true } },
    generate: (p, q) => {
      const P = HR.kit(), R = p.size / 2, n = S(q) + 8, h = 0.07;
      AA.lathe(P.wood, [[0, R], [h, R], [h, R - 0.006], [0.004, R - 0.006]], { sides: n, uvU: 6, uvV: 1, capBottom: false, capTop: false });
      AA.lathe(P.wood, [[0.012, R + 0.004], [0.03, R + 0.004], [0.03, R], [0.012, R]], { sides: n, color: () => [0.85, 0.85, 0.85] });
      // الشبك
      const c = P.mesh.v([0, 0.012, 0], [1, 1, 1], 0, 0, 0, [0.5, 0.5]), ring = [];
      for (let j = 0; j <= n; j++) { const a = j / n * Math.PI * 2; ring.push(P.mesh.v([Math.cos(a) * (R - 0.006), 0.012, Math.sin(a) * (R - 0.006)], p.kind === 'wire' ? [1, 1, 1] : [0.45, 0.38, 0.3], 0, 0, 0, [0.5 + Math.cos(a) * 8, 0.5 + Math.sin(a) * 8])); }
      for (let j = 0; j < n; j++) P.mesh.t(c, ring[j], ring[j + 1]);
      // خيوط الشبك
      const L = p.kind === 'wire' ? 14 : 22; for (let k = 1; k < L; k++) { const x = -R + 2 * R * k / L, zz = Math.sqrt(Math.max(0, (R - 0.007) ** 2 - x * x)); if (zz < 0.01) continue; HR.wire(p.kind === 'wire' ? P.metal : P.dark, [[x, 0.0125, -zz], [x, 0.0125, zz]], 0.0007, [1, 1, 1], 3); HR.wire(p.kind === 'wire' ? P.metal : P.dark, [[-zz, 0.0128, x], [zz, 0.0128, x]], 0.0007, [1, 1, 1], 3); }
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; AA.blob(P.metal, [Math.cos(a) * (R + 0.005), 0.021, Math.sin(a) * (R + 0.005)], [0.003, 0, 0], [0, 0.003, 0], [0, 0, 0.003], () => [1, 1, 1], 0, 0, 0, () => 0.5, 0, true); }
      if (p.flour) AA.lathe(P.goods, [[0.013, R * 0.7], [0.02, R * 0.5], [0.03, R * 0.2], [0.034, 0]], { at: [0.01, 0, -0.01], sides: 16, color: (y, a) => [0.94, 0.92, 0.86] });
      return HR.done('sieve', P, { lift: 0.0 }, { finish: 'tin' });
    } });

  // ---------- القدر النحاسي ----------
  HR.def('qidr', { name: 'قدر نحاس', nameEn: 'Copper cooking pot', group: 'kitchen',
    schema: [{ key: 'size', label: 'الحجم', min: 0.6, max: 2, step: 0.05, def: 1, pct: true }, { key: 'lid', label: 'الغطاء', type: 'enum', options: [['on', 'مغطى'], ['off', 'مفتوح بجانبه'], ['none', 'بدون']], def: 'on' }, { key: 'tinned', label: 'مبيّض (مقصدر) من الداخل', type: 'bool', def: true }, { key: 'soot', label: 'سخام النار', min: 0, max: 1, step: 0.05, def: 0.35 }, HR.finishOpt('copper', ['copper', 'brass'])],
    presets: { 'قدر عرس كبير': { size: 1.9 }, 'مفتوح': { lid: 'off' }, 'جديد لامع': { soot: 0 } },
    generate: (p, q) => {
      const P = HR.kit(), s = p.size, n = S(q) + 4, R = 0.17 * s, H = 0.2 * s;
      const sootC = y => { const k = Math.max(0, 1 - y / (H * 0.6)) * p.soot; return [1 - k * 0.8, 1 - k * 0.82, 1 - k * 0.84]; };
      AA.lathe(P.metal, [[0, 0], [0.0005, R * 0.75], [H * 0.06, R * 0.95], [H * 0.3, R], [H * 0.75, R * 0.97], [H * 0.9, R * 0.88], [H * 0.95, R * 0.86], [H, R * 0.93], [H + 0.006, R * 0.95]], { sides: n, color: (y) => sootC(y) });
      AA.lathe(p.tinned ? P.metal2 : P.metal, [[H + 0.006, R * 0.95], [H + 0.004, R * 0.9], [H * 0.9, R * 0.84], [H * 0.3, R * 0.96], [H * 0.06, R * 0.91], [0.006, R * 0.7], [0.006, 0]], { sides: n });
      for (const sd of [1, -1]) { const x = sd * R * 0.93; HR.ring(P.metal, [x + sd * 0.02 * s, H * 0.86, 0], 0.022 * s, 0.005 * s, [1, 1, 1], 12, 'x'); HR.cyl(P.metal, [x, H * 0.86, 0], [x + sd * 0.008 * s, H * 0.86, 0], 0.012 * s, 0.012 * s, [1, 1, 1], 8); }
      if (p.lid !== 'none') {
        const LP = [[0, R * 0.99], [0.008 * s, R * 0.97], [0.03 * s, R * 0.7], [0.045 * s, R * 0.25], [0.05 * s, 0.03 * s], [0.06 * s, 0.025 * s], [0.07 * s, 0.03 * s], [0.075 * s, 0]], n0 = P.metal.vertexCount;
        AA.lathe(P.metal, [[-0.004 * s, R * 0.88], [-0.004 * s, R * 0.99]].concat(LP), { sides: n });
        if (p.lid === 'on') HR.place(P.metal, n0, [0, H + 0.002, 0], 0); else { const a = -1.3, ca = Math.cos(a), sa = Math.sin(a); for (let i = n0; i < P.metal.vertexCount; i++) { const x = P.metal.pos[i * 3], y = P.metal.pos[i * 3 + 1]; P.metal.pos[i * 3] = x * ca - y * sa + R * 1.38; P.metal.pos[i * 3 + 1] = x * sa + y * ca + R * 0.97; } }
      }
      return HR.done('qidr', P, { collider: { type: 'cylinder', radius: R, height: H }, physics: { mass: 4 * s * s, friction: 0.5 } }, { finish: p.finish, finish2: 'tin' });
    } });

  // ---------- الصحون والطاسات النحاسية ----------
  HR.def('sahn', { name: 'صحن وطاسات نحاس', nameEn: 'Copper platter & bowls', group: 'kitchen',
    schema: [{ key: 'bowls', label: 'الطاسات', min: 0, max: 4, step: 1, def: 3 }, { key: 'food', label: 'الأكل', type: 'enum', options: [['none', 'فارغ'], ['rice', 'رز ولحم (كبسة)'], ['dates', 'تمر'], ['jareesh', 'جريش/مرقوق']], def: 'rice' }, { key: 'size', label: 'قطر الصحن', min: 0.4, max: 1.2, step: 0.05, def: 0.7, unit: 'م' }, HR.finishOpt('copper', ['copper', 'brass', 'tin'])],
    presets: { 'كبسة': {}, 'تمر': { food: 'dates', size: 0.45, bowls: 0 }, 'فارغ': { food: 'none' } },
    generate: (p, q) => {
      const P = HR.kit(), rng = AA.rng(p.seed), R = p.size / 2, n = S(q) + 12;
      AA.lathe(P.metal, [[0, 0], [0.0005, R * 0.55], [0.008, R * 0.6], [0.012, R * 0.62], [0.03, R * 0.92], [0.036, R], [0.04, R * 1.01], [0.037, R * 0.98], [0.03, R * 0.9], [0.016, R * 0.6], [0.014, 0]], { sides: n, color: (y, a, i) => i === 6 ? [1.08, 1.06, 1] : (i > 7 && Math.abs(Math.sin(a * 16)) > 0.95 ? [0.85, 0.8, 0.75] : [1, 1, 1]) });
      if (p.food === 'rice') { AA.lathe(P.goods, [[0.014, R * 0.85], [0.04, R * 0.8], [0.08, R * 0.5], [0.1, R * 0.2], [0.104, 0]], { sides: n, color: (y, a) => AA.vary([0.92, 0.72, 0.42], () => 0.5 + 0.5 * Math.sin(a * 37 + y * 300), 0.15) }); for (let k = 0; k < (q === 'low' ? 4 : 9); k++) { const a = k * 2.4, d = R * 0.25 * Math.sqrt(k / 9 + 0.1); AA.blob(P.goods, [Math.cos(a) * d, 0.1 - d * 0.3, Math.sin(a) * d], [0.045, 0, 0], [0, 0.03, 0], [0, 0, 0.035], () => [0.5, 0.3, 0.17], 0, 0, 0, rng, 0.35, false); } for (let k = 0; k < 30; k++) { const a = rng() * 6.28, d = R * (0.35 + rng() * 0.4); AA.blob(P.goods, [Math.cos(a) * d, 0.1 - (d / R) * 0.075, Math.sin(a) * d], [0.006, 0, 0], [0, 0.004, 0], [0, 0, 0.006], () => rng() < 0.5 ? [0.85, 0.75, 0.3] : [0.35, 0.18, 0.1], 0, 0, 0, rng, 0.1, true); } }
      else if (p.food === 'dates') { for (let k = 0; k < (q === 'low' ? 30 : 70); k++) { const a = rng() * 6.28, d = Math.sqrt(rng()) * R * 0.75, y = 0.02 + (1 - d / R) * 0.05 + rng() * 0.01, ax = V.norm([Math.cos(rng() * 6), 0.2, Math.sin(rng() * 6)]), [u, w] = AA.basis(ax); AA.blob(P.goods, [Math.cos(a) * d, y, Math.sin(a) * d], V.scale(u, 0.011), V.scale(w, 0.011), V.scale(ax, 0.02), () => AA.vary([0.38, 0.18, 0.08], rng, 0.3), 0, 0, 0, rng, 0.1, false); } }
      else if (p.food === 'jareesh') AA.lathe(P.goods, [[0.014, R * 0.85], [0.03, R * 0.82], [0.045, R * 0.5], [0.05, 0]], { sides: n, color: (y, a) => [0.88, 0.8, 0.62] });
      for (let k = 0; k < p.bowls; k++) { const a = 0.6 + k * 0.9, r = 0.075, at = [Math.cos(a) * (R + 0.12), 0, Math.sin(a) * (R + 0.12)]; AA.lathe(P.metal, [[0, 0], [0.0005, r * 0.5], [0.004, r * 0.55], [0.03, r * 0.95], [0.055, r], [0.058, r * 1.02], [0.056, r * 0.95], [0.008, r * 0.5], [0.008, 0]], { at, sides: S(q), color: (y, a2, i) => i === 5 ? [1.08, 1.06, 1] : [1, 1, 1] }); if (k === 0) AA.lathe(P.goods, [[0.008, r * 0.52], [0.04, r * 0.9], [0.042, 0]], { at, sides: S(q), color: () => [0.95, 0.94, 0.88] }); if (k === 1) AA.lathe(P.goods, [[0.008, r * 0.52], [0.038, r * 0.88], [0.04, 0]], { at, sides: S(q), color: () => [0.55, 0.28, 0.12] }); }
      return HR.done('sahn', P, { collider: { type: 'cylinder', radius: R, height: 0.05 } }, { finish: p.finish });
    } });

  // ---------- المغرفة والقدح والملاس (خشب) ----------
  HR.def('wood_utensils', { name: 'أواني خشب', nameEn: 'Wooden bowl, ladle & spoons', group: 'kitchen',
    schema: [{ key: 'bowl', label: 'قدح/جفنة', type: 'bool', def: true }, { key: 'ladle', label: 'مغرفة', type: 'bool', def: true }, { key: 'spoons', label: 'ملاعق', min: 0, max: 4, step: 1, def: 2 }, { key: 'dark', label: 'خشب أثل غامق', type: 'bool', def: false }],
    presets: { 'كاملة': {}, 'غامق': { dark: true } },
    generate: (p, q) => {
      const P = HR.kit(), B = p.dark ? P.woodDark : P.wood, n = S(q);
      if (p.bowl) { AA.lathe(B, [[0, 0], [0.0005, 0.06], [0.006, 0.065], [0.012, 0.07], [0.05, 0.13], [0.08, 0.15], [0.088, 0.152], [0.09, 0.146], [0.08, 0.138], [0.05, 0.115], [0.02, 0.05], [0.018, 0]], { sides: n + 4, uvU: 3, uvV: 2, color: (y, a, i) => i === 6 ? [0.8, 0.8, 0.8] : [1, 1, 1] }); AA.lathe(P.metal, [[0.035, 0.1], [0.035, 0.103], [0.045, 0.111], [0.045, 0.108]], { sides: n + 4 }); }
      if (p.ladle) { const at = [0.24, 0, 0.05]; AA.lathe(B, [[0, 0], [0.002, 0.03], [0.02, 0.045], [0.038, 0.05], [0.04, 0.046], [0.024, 0.038], [0.008, 0.02], [0.008, 0]], { at, sides: 14, uvU: 2 }); AA.loft(B, { path: AA.bezier([V.add(at, [0, 0.035, -0.045]), V.add(at, [0, 0.07, -0.12]), V.add(at, [0, 0.03, -0.3]), V.add(at, [0, 0.02, -0.42])], 10), sides: 6, radius: t => [0.012 - t * 0.003, 0.006], up: () => [0, 1, 0] }); }
      for (let k = 0; k < p.spoons; k++) { const at = [-0.22 - k * 0.06, 0, 0.02 + k * 0.03]; AA.lathe(B, [[0, 0], [0.002, 0.016], [0.01, 0.022], [0.016, 0.024], [0.017, 0.02], [0.008, 0.014], [0.004, 0]], { at, sides: 10, sx: 0.8, sz: 1.2 }); AA.loft(B, { path: [V.add(at, [0, 0.014, -0.026]), V.add(at, [0, 0.022, -0.1]), V.add(at, [0, 0.016, -0.2])], sides: 5, radius: t => [0.006 - t * 0.001, 0.003], up: () => [0, 1, 0] }); }
      return HR.done('wood_utensils', P, { lift: 0.001 });
    } });

  // ---------- السفرة (سماط الخوص) ----------
  HR.def('sufra', { name: 'سفرة خوص', nameEn: 'Palm-leaf food mat (sufra)', group: 'kitchen',
    schema: [{ key: 'size', label: 'القطر', min: 0.6, max: 1.4, step: 0.05, def: 1, unit: 'م' }, { key: 'dye', label: 'لون الزخرفة', type: 'enum', options: [['red', 'أحمر'], ['green', 'أخضر'], ['purple', 'بنفسجي'], ['mixed', 'ملوّن']], def: 'mixed' }, { key: 'rolled', label: 'ملفوفة', type: 'bool', def: false }],
    presets: { 'مفرودة': {}, 'ملفوفة': { rolled: true }, 'حمراء': { dye: 'red' } },
    generate: (p, q) => {
      const P = HR.kit(), R = p.size / 2, step = q === 'low' ? 0.03 : 0.015, nn = S(q) + 16;
      const dyeAt = k => { const band = Math.floor(k * step / 0.06); if (band % 3 !== 1) return null; return p.dye === 'mixed' ? [DYE.red, DYE.green, DYE.purple][band % 3 === 1 ? (Math.floor(band / 3) % 3) : 0] : DYE[p.dye]; };
      if (!p.rolled) {
        const rings = []; for (let r = step; r <= R; r += step) rings.push([0.005, r]);
        for (let k = 0; k < rings.length; k++) { const d = dyeAt(k); coil(d ? P.palmDye : P.palm, [rings[k]], nn, () => d || [1, 1, 1], step * 0.55); }
        // حاشية جلدية
        coil(P.leather, [[0.006, R + step * 0.4]], nn, () => [0.9, 0.9, 0.9], step * 0.6);
        AA.lathe(P.palm, [[0.001, 0], [0.001, R]], { sides: nn });
        // عروة التعليق
        HR.ring(P.leather, [R + 0.03, 0.006, 0], 0.025, 0.004, [1, 1, 1], 12, 'y');
      } else {
        const L = p.size * 0.6, rr = 0.07; for (let k = 0; k < 6; k++) { const rad = rr * (1 - k * 0.12); const d = k % 2 ? (p.dye === 'mixed' ? DYE.red : DYE[p.dye]) : null; AA.lathe(d ? P.palmDye : P.palm, [[-L / 2, 0], [-L / 2, rad], [L / 2, rad], [L / 2, 0]], { at: [0, rr, 0], sides: 14, color: () => d || [1, 1, 1] }); }
        for (let i = 0; i < P.palm.vertexCount; i++) { const x = P.palm.pos[i * 3], y = P.palm.pos[i * 3 + 1]; P.palm.pos[i * 3] = y - rr; P.palm.pos[i * 3 + 1] = x + rr; }
        for (let i = 0; i < P.palmDye.vertexCount; i++) { const x = P.palmDye.pos[i * 3], y = P.palmDye.pos[i * 3 + 1]; P.palmDye.pos[i * 3] = y - rr; P.palmDye.pos[i * 3 + 1] = x + rr; }
        for (const z of [-L * 0.3, L * 0.3]) HR.ring(P.leather, [0, rr, z], rr + 0.004, 0.005, [1, 1, 1], 16, 'z');
        for (const B of [P.palm, P.palmDye, P.leather]) for (let i = 0; i < B.vertexCount; i++) { const x = B.pos[i * 3], z = B.pos[i * 3 + 2]; B.pos[i * 3] = z; B.pos[i * 3 + 2] = x; }
      }
      return HR.done('sufra', P, { collider: { type: 'cylinder', radius: R, height: 0.01 } });
    } });

  // ---------- المهفّة ----------
  HR.def('mahaf', { name: 'مهفّة', nameEn: 'Palm hand fan (mahafa)', group: 'kitchen',
    schema: [{ key: 'dye', label: 'لون الزخرفة', type: 'enum', options: [['red', 'أحمر'], ['green', 'أخضر'], ['purple', 'بنفسجي'], ['natural', 'طبيعي']], def: 'red' }, { key: 'stand', label: 'معروضة واقفة', type: 'bool', def: true }],
    presets: { 'حمراء': {}, 'خضراء مستلقية': { dye: 'green', stand: false } },
    generate: (p, q) => {
      const P = HR.kit(), W = 0.26, H = 0.2, rows = q === 'low' ? 8 : 16;
      // لوح مضفور مربع منحني قليلاً + يد خشب على جانب واحد (المهفّة النجدية: علم مربع على عصا)
      for (let r = 0; r < rows; r++) { const y = 0.02 + r * H / rows, d = r % 4 === 1 || r % 4 === 2; const c = d && p.dye !== 'natural' ? DYE[p.dye] : [1, 1, 1]; AA.box(d ? P.palmDye : P.palm, [W / 2 + 0.012, y + H / rows / 2, 0], [W, H / rows * 0.92, 0.006], c, 1, {}); }
      for (let k = 0; k < 7; k++) AA.box(P.palm, [0.012 + k * W / 6, 0.02 + H / 2, 0.0035], [0.008, H, 0.002], [0.85, 0.82, 0.75], 1, {});
      AA.box(P.cloth, [W + 0.014, 0.02 + H / 2, 0], [0.008, H + 0.004, 0.01], p.dye === 'natural' ? [0.6, 0.2, 0.15] : DYE[p.dye], 1, {});
      HR.cyl(P.wood, [0.006, -0.18, 0], [0.006, 0.02 + H + 0.02, 0], 0.009, 0.008, [1, 1, 1], 10);
      const all = [P.palm, P.palmDye, P.cloth, P.wood];
      if (p.stand) { for (const B of all) for (let i = 0; i < B.vertexCount; i++) B.pos[i * 3 + 1] += 0.18; AA.lathe(P.woodDark, [[0, 0], [0.002, 0.06], [0.02, 0.055], [0.025, 0.02], [0.05, 0.015], [0.05, 0]], { at: [0.006, 0, 0], sides: 14 }); }
      else for (const B of all) for (let i = 0; i < B.vertexCount; i++) { const y = B.pos[i * 3 + 1], z = B.pos[i * 3 + 2]; B.pos[i * 3 + 1] = 0.01 + z; B.pos[i * 3 + 2] = -y; }
      return HR.done('mahaf', P, {});
    } });

  // ---------- الزبيل والمخرفة والقفة ----------
  HR.def('basket', { name: 'زبيل وقفة خوص', nameEn: 'Palm baskets (zabeel, quffa)', group: 'kitchen',
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['zabeel', 'زبيل بعروتين'], ['quffa', 'قفّة واسعة'], ['mikhrafa', 'مخرفة (لجني التمر)'], ['mikab', 'مكبّة بغطاء مخروطي']], def: 'zabeel' }, { key: 'dye', label: 'أشرطة ملونة', type: 'bool', def: true }, { key: 'fill', label: 'المحتوى', type: 'enum', options: [['none', 'فارغ'], ['dates', 'تمر'], ['bread', 'خبز']], def: 'dates' }],
    presets: { 'زبيل تمر': {}, 'قفة': { kind: 'quffa', fill: 'none' }, 'مخرفة': { kind: 'mikhrafa' }, 'مكبّة': { kind: 'mikab', fill: 'bread' } },
    generate: (p, q) => {
      const P = HR.kit(), rng = AA.rng(p.seed), k = p.kind, nn = S(q) + 6, step = q === 'low' ? 0.02 : 0.011;
      const prof = k === 'zabeel' ? (t => [t * 0.3, 0.13 + 0.06 * Math.sin(t * 2.2)]) : k === 'quffa' ? (t => [t * 0.2, 0.17 + 0.07 * t]) : k === 'mikhrafa' ? (t => [t * 0.34, 0.08 + 0.09 * Math.sin(t * 1.9)]) : (t => [t * 0.16, 0.16 + 0.02 * t]);
      const H = prof(1)[0], rings = []; for (let y = 0; y <= H; y += step) rings.push(prof(y / H));
      const dyeCol = [DYE.red, DYE.green, DYE.purple][Math.floor(rng() * 3)];
      rings.forEach((rg, i) => { const d = p.dye && (Math.floor(i * step / 0.035) % 3 === 1); coil(d ? P.palmDye : P.palm, [[rg[0] + step * 0.5, rg[1]]], nn, () => d ? dyeCol : [1, 1, 1], step * 0.6); });
      AA.lathe(P.palm, [[0.002, 0], [0.002, prof(0)[1]]], { sides: nn }); AA.lathe(P.palm, [[0, prof(0)[1] * 0.98]].concat(rings.map(r => [r[0] + step * 0.5, r[1] * 0.97])), { sides: nn, capBottom: false, capTop: false, color: () => [0.75, 0.68, 0.55] });
      const top = prof(1); coil(P.palm, [[top[0] + step, top[1]]], nn, () => [0.9, 0.85, 0.75], step * 0.9);
      if (k === 'zabeel' || k === 'mikhrafa') for (const sd of [1, -1]) { const pts = AA.bezier([[sd * top[1] * 0.85, top[0], -0.04], [sd * top[1] * 1.15, top[0] + 0.12, -0.03], [sd * top[1] * 1.15, top[0] + 0.12, 0.03], [sd * top[1] * 0.85, top[0], 0.04]], 10); AA.loft(P.rope, { path: pts, sides: 6, radius: () => 0.009 }); }
      if (k === 'quffa') for (const a of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) HR.ring(P.rope, [Math.cos(a) * top[1], top[0] - 0.01, Math.sin(a) * top[1]], 0.02, 0.005, [1, 1, 1], 10, Math.abs(Math.cos(a)) > 0.5 ? 'z' : 'x');
      if (k === 'mikab') { const ys = top[0] + 0.01, rr = top[1] + 0.02; for (let i = 0; i <= 10; i++) { const t = i / 10, d = p.dye && i % 3 === 1; coil(d ? P.palmDye : P.palm, [[ys + t * 0.18, rr * (1 - t) + 0.004]], nn, () => d ? dyeCol : [1, 1, 1], 0.009); } AA.lathe(P.palm, [[ys, rr], [ys + 0.18, 0.004]], { sides: nn, color: () => [0.8, 0.72, 0.58] }); HR.ring(P.leather, [0, ys + 0.2, 0], 0.02, 0.005, [1, 1, 1], 10, 'z'); }
      if (p.fill === 'dates' && k !== 'mikab') { const y = top[0] - 0.01; for (let i = 0; i < (q === 'low' ? 25 : 60); i++) { const a = rng() * 6.28, d = Math.sqrt(rng()) * top[1] * 0.85, ax = V.norm([Math.cos(rng() * 6), 0.3, Math.sin(rng() * 6)]), [u, w] = AA.basis(ax); AA.blob(P.goods, [Math.cos(a) * d, y + (1 - d / top[1]) * 0.03, Math.sin(a) * d], V.scale(u, 0.011), V.scale(w, 0.011), V.scale(ax, 0.019), () => AA.vary([0.4, 0.2, 0.08], rng, 0.3), 0, 0, 0, rng, 0.1, false); } }
      if (p.fill === 'bread') for (let i = 0; i < 4; i++) AA.lathe(P.goods, [[0, 0], [0.002, top[1] * 0.85], [0.008, top[1] * 0.83], [0.012, 0]], { at: [0, top[0] - 0.03 - i * 0.012, 0], sides: 16, color: (y, a) => [0.85, 0.62, 0.36].map(c => c * (0.85 + 0.15 * Math.sin(a * 9 + i))) });
      return HR.done('basket', P, {});
    } });

  // ---------- مكواة الفحم ----------
  HR.def('coal_iron', { name: 'مكواة فحم', nameEn: 'Charcoal clothes iron', group: 'kitchen',
    schema: [{ key: 'lit', label: 'فيها جمر', type: 'bool', def: false }, { key: 'open', label: 'غطاء مفتوح', type: 'bool', def: false }, HR.finishOpt('iron', ['iron', 'brass'])],
    presets: { 'مقفلة': {}, 'مفتوحة بجمر': { lit: true, open: true } },
    generate: (p, q) => {
      const P = HR.kit(), L = 0.22, W = 0.11, H = 0.075;
      // الجسم: قارب مدبب من الأمام
      const shape = t => { const w = t > 0.55 ? W / 2 * Math.sqrt(Math.max(0, 1 - ((t - 0.55) / 0.45) ** 2)) : W / 2; return w; };
      const N = 14, rows = []; for (let i = 0; i <= N; i++) { const t = i / N, z = -L / 2 + t * L, w = Math.max(0.002, shape(t)); rows.push([[-w, 0, z], [-w * 0.95, H * 0.65, z], [w * 0.95, H * 0.65, z], [w, 0, z]].map((pp, j) => P.metal.v(pp, [1, 1, 1], 0, 0, 0, [j / 3, t]))); }
      for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) { const a = rows[i][j], b = rows[i][j + 1], c = rows[i + 1][j + 1], d = rows[i + 1][j]; P.metal.t(a, b, c); P.metal.t(a, c, d); }
      const c0 = P.metal.v([0, 0, -L / 2], [1, 1, 1], 0, 0, 0, [0, 0]); for (let j = 0; j < 3; j++) P.metal.t(c0, rows[0][j + 1], rows[0][j]);
      for (let i = 0; i < N; i++) { P.metal.t(rows[i][0], rows[i + 1][0], rows[i + 1][3]); P.metal.t(rows[i][0], rows[i + 1][3], rows[i][3]); }
      // ثقوب التهوية بالجانب
      for (const sd of [1, -1]) for (let k = 0; k < 5; k++) AA.blob(P.dark, [sd * (W / 2 + 0.0005), H * 0.32, -L * 0.35 + k * 0.03], [0.0015, 0, 0], [0, 0.007, 0], [0, 0, 0.007], () => [1, 1, 1], 0, 0, 0, () => 0.5, 0, true);
      // الغطاء ومدخنته
      const n0 = P.metal.vertexCount; AA.box(P.metal, [0, 0.006, 0], [W * 0.95, 0.012, L * 0.62], [1.05, 1.05, 1.05], 1, {}); HR.cyl(P.metal, [0, 0.012, L * 0.18], [0, 0.05, L * 0.2], 0.012, 0.009, [1, 1, 1], 10); AA.box(P.metal, [0, 0.016, L * 0.15], [0.03, 0.01, 0.03], [1, 1, 1], 1, {});
      for (let i = n0; i < P.metal.vertexCount; i++) { let y = P.metal.pos[i * 3 + 1], z = P.metal.pos[i * 3 + 2] + L * 0.31; if (p.open) { const a = -1.1, yy = y * Math.cos(a) - z * Math.sin(a), zz = y * Math.sin(a) + z * Math.cos(a); y = yy; z = zz; } P.metal.pos[i * 3 + 1] = y + H * 0.65; P.metal.pos[i * 3 + 2] = z - L * 0.31 + (-L * 0.0); }
      // اليد: قوسان حديد ومقبض خشب
      for (const z of [-L * 0.28, L * 0.18]) HR.cyl(P.metal, [0, H * 0.65, z], [0, H * 0.65 + 0.07, z], 0.005, 0.005, [1, 1, 1], 6);
      HR.cyl(P.wood, [0, H * 0.65 + 0.075, -L * 0.3], [0, H * 0.65 + 0.075, L * 0.2], 0.014, 0.014, [1, 1, 1], 12);
      HR.cyl(P.metal, [0, H * 0.65 + 0.075, -L * 0.3], [0, H * 0.65 + 0.075, L * 0.2], 0.005, 0.005, [1, 1, 1], 6);
      if (p.lit) { const rng = AA.rng(p.seed); for (let k = 0; k < 10; k++) AA.blob(rng() < 0.4 ? P.dark : P.ember, [(rng() - 0.5) * W * 0.6, H * 0.55, -L * 0.25 + rng() * L * 0.5], [0.014, 0, 0], [0, 0.01, 0], [0, 0, 0.012], () => [1, 0.7, 0.4], 0, 0, 0, rng, 0.2, true); }
      return HR.done('coal_iron', P, { light: p.lit && p.open ? { at: [0, H, 0], color: [1, 0.45, 0.15], intensity: 0.5, distance: 1.2 } : null }, { finish: p.finish });
    } });
})(typeof window !== 'undefined' ? window : globalThis);

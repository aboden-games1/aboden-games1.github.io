// Aboden Assets — heritage/hr-badia.js — أدوات البادية والإبل: الشداد (رحل الهجن) مع الخرج المنسوج بالسدو، النول الأرضي للسدو، المغزل، والمشعاب (عصا الهجّان).
// (بيت الشعر والخيمة في badia/، والجمل في animals/)
(function (g) {
  'use strict';
  const AA = g.AA, V = AA.v, HR = AA.hr;

  // خرج/حقيبة منسوجة بالسدو مع شراشيب
  function khurjInto(P, c, w, h, d, side, rng, q) {
    AA.roundBox(P.sadu, c, [w, h, d], Math.min(d * 0.45, 0.04), { seg: q === 'low' ? 1 : 3, bulge: d * 0.25 });
    const n = q === 'low' ? 6 : 12; for (let k = 0; k < n; k++) { const x = c[0] - w / 2 + (k + 0.5) * w / n, top = [x, c[1] - h / 2, c[2] + side * d * 0.1]; const col = [[0.7, 0.12, 0.1], [0.9, 0.85, 0.75], [0.15, 0.12, 0.1]][k % 3]; AA.loft(P.wool, { path: [top, V.add(top, [0, -0.04, side * 0.005]), V.add(top, [(rng() - 0.5) * 0.01, -0.09, side * 0.01])], sides: 4, radius: t => 0.006 * (1 - t * 0.5), color: () => col }); }
  }

  // ---------- الشداد ----------
  HR.def('shdad', { name: 'شداد مع خرج', nameEn: 'Camel saddle (shdad) with saddlebags', group: 'badia',
    schema: [{ key: 'bags', label: 'الخرج (سدو)', type: 'bool', def: true }, { key: 'blanket', label: 'المسند/الفروة تحته', type: 'bool', def: true }, { key: 'stand', label: 'على الأرض', type: 'bool', def: true }],
    presets: { 'كامل': {}, 'هيكل فقط': { bags: false, blanket: false } },
    generate: (p, q) => {
      const P = HR.kit(), rng = AA.rng(p.seed), y0 = 0;
      // هيكل خشبي: قوسان (أمامي وخلفي) على شكل ∩ يربطهما لوحان جانبيان، وقرنان مرتفعان
      const span = 0.5, H = 0.42, L = 0.55;
      for (const z of [-L / 2, L / 2]) {
        AA.loft(P.wood, { path: AA.bezier([[-span / 2, y0 + 0.04, z], [-span * 0.35, y0 + H, z], [span * 0.35, y0 + H, z], [span / 2, y0 + 0.04, z]], 14), sides: 8, radius: () => [0.03, 0.022], up: () => [0, 0, 1] });
        // القرن (الزند) المرتفع ورأسه
        HR.cyl(P.wood, [0, y0 + H * 0.74, z], [0, y0 + H + 0.2, z * 1.15], 0.022, 0.018, [1, 1, 1], 10);
        AA.lathe(P.wood, [[0, 0], [0.004, 0.024], [0.02, 0.03], [0.035, 0.022], [0.045, 0.026], [0.05, 0]], { at: [0, y0 + H + 0.19, z * 1.15], sides: 12 });
        for (let k = 0; k < 3; k++) HR.ring(P.metal, [0, y0 + H + 0.05 + k * 0.045, z * (1 + 0.15 * (0.25 + k * 0.25))], 0.021, 0.004, [1, 1, 1], 12);
      }
      for (const sd of [1, -1]) { AA.box(P.wood, [sd * span * 0.38, y0 + 0.2, 0], [0.025, 0.12, L + 0.08], [0.9, 0.9, 0.9], 1, {}, sd * 0.55); for (let k = 0; k < 6; k++) AA.blob(P.metal, [sd * (span * 0.38 + 0.015), y0 + 0.2 + 0.03 * Math.sin(k), -L / 2 + 0.03 + k * (L - 0.06) / 5], [0.005, 0, 0], [0, 0.005, 0], [0, 0, 0.005], () => [1, 1, 1], 0, 0, 0, rng, 0, true); }
      // الحبال الملفوفة على الأضلاع
      for (const sd of [1, -1]) for (const z of [-L / 2, L / 2]) for (let k = 0; k < 4; k++) HR.ring(P.rope, [sd * span * 0.38, y0 + 0.16 + k * 0.025, z], 0.03, 0.005, [1, 1, 1], 10, 'x');
      if (p.blanket) { // فروة غنم تحت الهيكل
        const N = q === 'low' ? 10 : 20, rows = []; for (let i = 0; i <= 8; i++) { const t = i / 8, z = (t - 0.5) * (L + 0.35), row = []; for (let j = 0; j <= N; j++) { const u = j / N, x = (u - 0.5) * (span + 0.45), y = y0 + 0.02 + 0.03 * Math.cos((u - 0.5) * Math.PI) + 0.006 * Math.sin(u * 40 + t * 13); row.push(P.wool.v([x, y, z], AA.vary([0.62, 0.5, 0.38], () => 0.5 + 0.5 * Math.sin(x * 60 + z * 47), 0.25), 0, 0, 0, [u * 3, t * 3])); } rows.push(row); }
        for (let i = 0; i < 8; i++) for (let j = 0; j < N; j++) { P.wool.t(rows[i][j], rows[i + 1][j], rows[i + 1][j + 1]); P.wool.t(rows[i][j], rows[i + 1][j + 1], rows[i][j + 1]); }
        AA.box(P.wool, [0, y0 + 0.012, 0], [span + 0.4, 0.02, L + 0.3], [0.5, 0.4, 0.3], 1, {});
      }
      if (p.bags) for (const sd of [1, -1]) khurjInto(P, [sd * (span / 2 + 0.06), y0 + 0.2, 0], 0.08, 0.32, L * 0.9, sd, rng, q);
      return HR.done('shdad', P, { collider: { type: 'box', size: [0.8, 0.65, 0.9], center: [0, 0.3, 0] }, mount: 'camel_back' });
    } });

  // ---------- النول الأرضي (السدو) ----------
  HR.def('sadu_loom', { name: 'نول السدو', nameEn: 'Sadu ground loom', group: 'badia',
    schema: [{ key: 'length', label: 'طول السداة', min: 1.5, max: 4, step: 0.1, def: 2.6, unit: 'م' }, { key: 'woven', label: 'نسبة المنسوج', min: 0.1, max: 0.9, step: 0.05, def: 0.45 }, { key: 'balls', label: 'كبب الصوف', type: 'bool', def: true }],
    presets: { 'قيد النسج': {}, 'بداية': { woven: 0.15 } },
    generate: (p, q) => {
      const P = HR.kit(), rng = AA.rng(p.seed), L = p.length, W = 0.42, y = 0.09;
      // وتدان في الطرفين وعارضتان (المطرق)
      for (const z of [-L / 2, L / 2]) { for (const x of [-W / 2 - 0.08, W / 2 + 0.08]) HR.cyl(P.woodDark, [x, -0.05, z + Math.sign(z) * 0.1], [x, 0.12, z + Math.sign(z) * 0.06], 0.02, 0.016, [1, 1, 1], 8); HR.cyl(P.woodDark, [-W / 2 - 0.1, y, z], [W / 2 + 0.1, y, z], 0.018, 0.018, [1, 1, 1], 10); HR.wire(P.rope, [[-W / 2 - 0.08, y, z], [-W / 2 - 0.08, 0.11, z + Math.sign(z) * 0.07]], 0.005, [1, 1, 1], 4); HR.wire(P.rope, [[W / 2 + 0.08, y, z], [W / 2 + 0.08, 0.11, z + Math.sign(z) * 0.07]], 0.005, [1, 1, 1], 4); }
      // الجزء المنسوج (سدو) والسداة المكشوفة
      const zw = -L / 2 + L * p.woven;
      { const N = 10, rows = []; for (let i = 0; i <= N; i++) { const t = i / N, z = -L / 2 + t * (zw + L / 2), row = []; for (const x of [-W / 2, W / 2]) row.push(P.sadu.v([x, y - 0.002 - Math.sin(t * Math.PI) * 0.004, z], [1, 1, 1], 0, 0, 0, [(x + W / 2) / W * 1, t * (zw + L / 2) / W])); rows.push(row); } for (let i = 0; i < N; i++) { P.sadu.t(rows[i][0], rows[i + 1][0], rows[i + 1][1]); P.sadu.t(rows[i][0], rows[i + 1][1], rows[i][1]); P.sadu.t(rows[i][0], rows[i + 1][1], rows[i + 1][0]); P.sadu.t(rows[i][0], rows[i][1], rows[i + 1][1]); } }
      const threads = q === 'low' ? 12 : 28, cols = [[0.75, 0.15, 0.12], [0.92, 0.88, 0.78], [0.12, 0.1, 0.09], [0.6, 0.5, 0.38]];
      for (let k = 0; k < threads; k++) { const x = -W / 2 + (k + 0.5) * W / threads, up = k % 2 ? 0.05 : 0; const c = cols[Math.floor(k / 3) % 4]; HR.wire(P.wool, [[x, y, zw], [x, y + up, zw + 0.25], [x, y, L / 2]], 0.0025, c, 3); }
      // عصا التقسيم (النيرة) والمنشزة (القرن المستعمل لرص اللحمة)
      HR.cyl(P.wood, [-W / 2 - 0.04, y + 0.035, zw + 0.25], [W / 2 + 0.04, y + 0.035, zw + 0.25], 0.012, 0.012, [1, 1, 1], 8);
      HR.cyl(P.wood, [-W / 2 - 0.03, y + 0.01, zw + 0.08], [W / 2 + 0.03, y + 0.01, zw + 0.08], 0.01, 0.01, [0.9, 0.9, 0.9], 8);
      AA.loft(P.goods, { path: AA.bezier([[W / 2 + 0.1, 0.01, zw - 0.05], [W / 2 + 0.2, 0.02, zw - 0.1], [W / 2 + 0.28, 0.04, zw - 0.05]], 8), sides: 8, radius: t => 0.018 * (1 - t * 0.85), color: () => [0.85, 0.8, 0.7] });
      if (p.balls) for (let k = 0; k < 4; k++) { const c = cols[k], at = [-W / 2 - 0.25 - (k % 2) * 0.12, 0.05, zw - 0.2 + k * 0.14]; AA.blob(P.wool, at, [0.05, 0, 0], [0, 0.045, 0], [0, 0, 0.05], () => c, 0, 0, 0, rng, 0.08, false); }
      return HR.done('sadu_loom', P, { collider: { type: 'box', size: [W + 0.3, 0.15, L + 0.2], center: [0, 0.07, 0] } });
    } });

  // ---------- المغزل وكبة الصوف ----------
  HR.def('spindle', { name: 'مغزل', nameEn: 'Drop spindle (maghzal)', group: 'badia',
    schema: [{ key: 'yarn', label: 'لون الغزل', type: 'enum', options: [['natural', 'أبيض طبيعي'], ['black', 'شعر ماعز أسود'], ['red', 'أحمر مصبوغ']], def: 'natural' }, { key: 'wool', label: 'كومة صوف بجانبه', type: 'bool', def: true }],
    presets: { 'أبيض': {}, 'أسود': { yarn: 'black' } },
    generate: (p, q) => {
      const P = HR.kit(), rng = AA.rng(p.seed), yc = { natural: [0.92, 0.88, 0.78], black: [0.15, 0.13, 0.12], red: [0.72, 0.15, 0.12] }[p.yarn];
      // مستلقٍ على الأرض: عود طويل بخطاف وصنارة متصالبة (الفلكة)
      const L = 0.42; HR.cyl(P.wood, [-L / 2, 0.035, 0], [L / 2, 0.035, 0], 0.007, 0.005, [1, 1, 1], 8);
      HR.wire(P.metal, [[L / 2, 0.035, 0], [L / 2 + 0.02, 0.035, 0], [L / 2 + 0.025, 0.045, 0], [L / 2 + 0.018, 0.05, 0]], 0.0015, [1, 1, 1], 4);
      for (const a of [0.3, 0.3 + Math.PI / 2]) HR.cyl(P.wood, [-L / 2 + 0.06, 0.035 - Math.cos(a) * 0.03, -Math.sin(a) * 0.12], [-L / 2 + 0.06, 0.035 + Math.cos(a) * 0.03, Math.sin(a) * 0.12], 0.008, 0.008, [0.9, 0.9, 0.9], 6);
      // الغزل الملفوف حول العود
      AA.lathe(P.wool, [[-0.05, 0.007], [-0.03, 0.03], [0.05, 0.032], [0.09, 0.008]], { sides: 14, color: () => yc });
      const nW = P.wool.vertexCount; for (let i = 0; i < nW; i++) { const x = P.wool.pos[i * 3], y = P.wool.pos[i * 3 + 1], z = P.wool.pos[i * 3 + 2]; P.wool.pos[i * 3] = -L / 2 + 0.14 + y; P.wool.pos[i * 3 + 1] = 0.035 + x; P.wool.pos[i * 3 + 2] = z; }
      HR.wire(P.wool, AA.bezier([[L / 2 + 0.018, 0.05, 0], [L / 2 + 0.1, 0.02, 0.05], [L / 2 + 0.15, 0.02, 0.15], [L / 2 + 0.1, 0.03, 0.25]], 10), 0.002, yc, 3);
      if (p.wool) AA.blob(P.wool, [L / 2 + 0.12, 0.05, 0.3], [0.1, 0, 0], [0, 0.05, 0], [0, 0, 0.08], () => yc.map(c => c * 0.95), 0, 0, 0, rng, 0.3, false);
      return HR.done('spindle', P, {});
    } });

  // ---------- المشعاب ----------
  HR.def('mishab', { name: 'مشعاب', nameEn: 'Camel herder stick (mish\'ab)', group: 'badia',
    schema: [{ key: 'style', label: 'النوع', type: 'enum', options: [['hooked', 'مشعاب معقوف'], ['bakoora', 'باكورة بفضة'], ['straight', 'عصا مستقيمة']], def: 'hooked' }, { key: 'lean', label: 'مسنود', type: 'bool', def: true }],
    presets: { 'معقوف': {}, 'باكورة': { style: 'bakoora' } },
    generate: (p, q) => {
      const P = HR.kit(), L = p.style === 'bakoora' ? 0.85 : 1.05;
      let path = [[0, 0, 0], [0, L * 0.5, 0], [0, L * 0.9, 0]];
      if (p.style === 'hooked') path = path.concat(AA.bezier([[0, L * 0.9, 0], [0, L + 0.06, 0], [0.09, L + 0.06, 0], [0.1, L - 0.02, 0]], 10).slice(1));
      else if (p.style === 'bakoora') path = path.concat(AA.bezier([[0, L * 0.9, 0], [0, L, 0], [0.04, L + 0.04, 0], [0.09, L + 0.02, 0]], 8).slice(1));
      else path.push([0, L, 0]);
      AA.loft(P.woodDark, { path, sides: 8, radius: t => 0.011 + 0.002 * Math.sin(t * 40), capStart: true, capEnd: true });
      if (p.style === 'bakoora') for (let k = 0; k < 5; k++) HR.ring(P.metal, [0, L * 0.55 + k * 0.05, 0], 0.012, 0.003, [1, 1, 1], 10);
      AA.lathe(P.metal, [[0, 0], [0.002, 0.012], [0.02, 0.012], [0.022, 0]], { sides: 10 });
      if (p.lean) { const a = 0.2; for (const B of [P.woodDark, P.metal]) for (let i = 0; i < B.vertexCount; i++) { const x = B.pos[i * 3], y = B.pos[i * 3 + 1]; B.pos[i * 3] = x * Math.cos(a) + y * Math.sin(a); B.pos[i * 3 + 1] = -x * Math.sin(a) + y * Math.cos(a); } }
      return HR.done('mishab', P, { grip: [0, L * 0.85, 0] }, { finish: 'silver' });
    } });
})(typeof window !== 'undefined' ? window : globalThis);

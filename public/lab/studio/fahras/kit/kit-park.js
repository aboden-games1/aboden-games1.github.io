// Aboden Assets — kit/kit-park.js — حدائق الأحياء (أسلوب الأساسيات): الممشى، المسطح الأخضر، المظلات والجلسات، الأجهزة الرياضية،
// النافورة، سور الحديقة وبوابتها، المرافق (دورات مياه، مصلى، كشك، غرفة حارس)، برادة الماء، لوحات الحديقة، جلسة العائلة،
// إنارة الحديقة، النخيل والأحواض، الملاعب الصغيرة، ومنطقة الأطفال المسورة.
(function (g) {
  'use strict';
  const AA = g.AA, K = AA.kit, LP = AA.lp, V = AA.v;
  K.GROUPS.park = 'حدائق الأحياء';
  const G = 'park';
  const ring = (B, c, r, w, h, n, col, y0) => { for (let k = 0; k < n; k++) { const am = (k + 0.5) / n * Math.PI * 2, L = 2 * r * Math.sin(Math.PI / n) + 0.02; K.box(B, [0, (y0 || 0) + h / 2, 0], [w, h, L], col, { at: [c[0] + Math.cos(am) * r, 0, c[2] + Math.sin(am) * r], rot: -am }); } };
  // نخلة (واشنطونيا أو نخلة تمر) بأسلوب الأساسيات
  function palmInto(P, at, h, kind, rng, q) {
    const n = K.sides(q, 7), T = P('wood'), L = P('leaves'), lean = (rng() - 0.5) * 0.25, top = V.add(at, [lean * h * 0.3, h, lean * h * 0.15]);
    const segs = Math.round(h / 0.6); for (let i = 0; i < segs; i++) { const a = V.lerp(at, top, i / segs), b = V.lerp(at, top, (i + 1) / segs), r = (kind === 'washi' ? 0.22 : 0.18) * (1 - i / segs * 0.25); K.cyl(T, a, b, r * 1.08, r, n, i % 2 ? 'trunk2' : 'trunk'); }
    const fronds = q === 'low' ? 9 : 14;
    for (let k = 0; k < fronds; k++) { const a = k / fronds * Math.PI * 2 + rng() * 0.3, droop = 0.3 + rng() * 0.5, len = kind === 'washi' ? 1.4 : 2.4, d = [Math.cos(a), 0, Math.sin(a)];
      const mid = V.add(top, [d[0] * len * 0.5, 0.25 - droop * 0.1, d[2] * len * 0.5]), tip = V.add(top, [d[0] * len, -droop * len * 0.6, d[2] * len]), side = [-d[2], 0, d[0]], w = kind === 'washi' ? 0.55 : 0.28;
      const col = rng() < 0.5 ? 'palmGreen' : 'palmGreen2';
      K.quad(L, top, V.add(mid, V.scale(side, w)), tip, V.add(mid, V.scale(side, -w)), col, [0, 1, 0]); K.quad(L, top, V.add(mid, V.scale(side, -w)), tip, V.add(mid, V.scale(side, w)), K.c(col).map(v => v * 0.8), [0, -1, 0]); }
    if (kind === 'date') for (let k = 0; k < 4; k++) { const a = k * 1.6 + 0.4; K.ball(P('flower'), V.add(top, [Math.cos(a) * 0.3, -0.35, Math.sin(a) * 0.3]), 0.17, 'date'); }
    if (kind === 'washi') K.cyl(P('leaves'), V.sub(top, [0, 0.9, 0]), V.sub(top, [0, 0.1, 0]), 0.3, 0.38, n, 'sand2'); // تنورة السعف اليابس
  }
  K.palmInto = palmInto;

  // ---------- الممشى ----------
  K.def('walkway', { name: 'ممشى', nameEn: 'Walking track', group: G,
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['straight', 'مستقيم'], ['curve', 'منحنى'], ['loop', 'حلقة كاملة']], def: 'loop' }, { key: 'surface', label: 'السطح', type: 'enum', options: [['rubber', 'مطاط أحمر'], ['rubberBlue', 'مطاط أزرق'], ['pavers', 'بلاط إنترلوك']], def: 'rubber' }, { key: 'length', label: 'الطول/القطر', min: 6, max: 60, step: 1, def: 30, unit: 'م' }, { key: 'width', label: 'العرض', min: 1.5, max: 4, step: 0.25, def: 2.5, unit: 'م' }],
    presets: { 'حلقة مطاط': {}, 'مستقيم إنترلوك': { kind: 'straight', surface: 'pavers', length: 12 }, 'منحنى أزرق': { kind: 'curve', surface: 'rubberBlue' } },
    generate: (p, q) => {
      const P = K.parts(), W = p.width, col = p.surface === 'rubber' ? '#b5523f' : p.surface === 'rubberBlue' ? '#3f6f9a' : 'walk', S = P(p.surface === 'pavers' ? 'stone' : 'rubber'), C = P('concrete');
      const seg = (a, b) => { const d = V.sub(b, a), L = Math.hypot(d[0], d[2]), yaw = Math.atan2(d[0], d[2]), m = V.lerp(a, b, 0.5), o = { at: [m[0], 0, m[2]], rot: yaw };
        K.box(S, [0, 0.04, 0], [W, 0.08, L + 0.04], col, o); for (const sd of [-1, 1]) K.box(C, [sd * (W / 2 + 0.06), 0.07, 0], [0.12, 0.14, L + 0.04], 'curb', o);
        if (p.surface === 'pavers') for (let z = -L / 2 + 0.25; z < L / 2; z += 0.5) K.box(S, [0, 0.081, z], [W, 0.002, 0.03], 'walk2', o); else K.box(S, [0, 0.082, 0], [0.08, 0.002, L], 'white', o); };
      const pts = [];
      if (p.kind === 'straight') pts.push([0, 0, -p.length / 2], [0, 0, p.length / 2]);
      else if (p.kind === 'curve') { const R = p.length / 2; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI / 2; pts.push([R - Math.cos(a) * R, 0, Math.sin(a) * R]); } }
      else { const a = p.length / 2, b = p.length * 0.32, n = K.sides(q, 24) + 12; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2; pts.push([Math.cos(t) * a, 0, Math.sin(t) * b]); } }
      for (let i = 0; i < pts.length - 1; i++) seg(pts[i], pts[i + 1]);
      if (p.kind === 'loop') for (let k = 0; k < 6; k++) { const t = k / 6 * Math.PI * 2, x = Math.cos(t) * (p.length / 2 + W / 2 + 0.4), z = Math.sin(t) * (p.length * 0.32 + W / 2 + 0.4); K.box(P('paint'), [x, 0.4, z], [0.12, 0.8, 0.12], 'white'); K.box(P('paint'), [x, 0.85, z], [0.35, 0.25, 0.04], 'green', { rot: -t + Math.PI / 2 }); }
      return K.done('walkway', P, { collider: { type: 'mesh' }, walk: true });
    } });

  // ---------- المسطح الأخضر ----------
  K.def('lawn', { name: 'مسطح أخضر', nameEn: 'Lawn', group: G,
    schema: [{ key: 'shape', label: 'الشكل', type: 'enum', options: [['rect', 'مستطيل'], ['round', 'دائري'], ['oval', 'بيضاوي']], def: 'rect' }, { key: 'size', label: 'المقاس', min: 4, max: 40, step: 1, def: 14, unit: 'م' }, { key: 'sprinklers', label: 'رشاشات', type: 'bool', def: true }, { key: 'flowers', label: 'حافة ورد', type: 'bool', def: true }],
    presets: { 'مستطيل': {}, 'دائري بورد': { shape: 'round', size: 10 }, 'بيضاوي كبير': { shape: 'oval', size: 30 } },
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed), S = p.size, Gr = P('grass'), C = P('concrete'), n = K.sides(q, 20) + 12;
      const D = p.shape === 'oval' ? S * 0.6 : S;
      if (p.shape === 'rect') { K.box(Gr, [0, 0.05, 0], [S, 0.1, D], 'grass'); for (const [x, z, w, d] of [[0, D / 2, S + 0.3, 0.15], [0, -D / 2, S + 0.3, 0.15], [S / 2, 0, 0.15, D], [-S / 2, 0, 0.15, D]]) K.box(C, [x, 0.1, z], [w, 0.2, d], 'curb'); for (let i = 0; i < S / 2; i++) K.box(Gr, [-S / 2 + 1 + i * 2, 0.101, 0], [1, 0.002, D - 0.1], 'grass2'); }
      else { const sx = S / 2, sz = D / 2, top = Gr.v([0, 0.1, 0], K.c('grass'), 0, 0, 0), rimI = []; for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2; rimI.push(Gr.v([Math.cos(a) * sx, 0.1, Math.sin(a) * sz], K.c(k % 2 ? 'grass' : 'grass2'), 0, 0, 0)); } for (let k = 0; k < n; k++) Gr.t(top, rimI[k + 1], rimI[k]);
        for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2, A = [Math.cos(a0) * sx, 0, Math.sin(a0) * sz], B = [Math.cos(a1) * sx, 0, Math.sin(a1) * sz], m = V.lerp(A, B, 0.5), L = Math.hypot(B[0] - A[0], B[2] - A[2]) + 0.03; K.box(C, [0, 0.1, 0], [0.15, 0.2, L], 'curb', { at: [m[0], 0, m[2]], rot: Math.atan2(B[0] - A[0], B[2] - A[2]) }); } }
      if (p.flowers) { const N = Math.round(S * 2.2); for (let k = 0; k < N; k++) { let x, z; if (p.shape === 'rect') { const t = k / N * 2 * (S + D), e = t < S ? [t - S / 2, D / 2 - 0.35] : t < S + D ? [S / 2 - 0.35, t - S - D / 2] : t < 2 * S + D ? [S / 2 - (t - S - D), -D / 2 + 0.35] : [-S / 2 + 0.35, -D / 2 + (t - 2 * S - D)]; x = e[0]; z = e[1]; } else { const a = k / N * Math.PI * 2; x = Math.cos(a) * (S / 2 - 0.35); z = Math.sin(a) * (D / 2 - 0.35); }
        K.ball(P('leaves'), [x, 0.2, z], 0.18, 'leaf'); K.ball(P('flower'), [x + 0.05, 0.33, z], 0.08, ['red', 'yellow', 'pink', 'white', 'purple'][k % 5]); } }
      if (p.sprinklers) for (let k = 0; k < Math.max(2, Math.round(S / 5)); k++) { const x = (rng() - 0.5) * S * 0.7, z = (rng() - 0.5) * D * 0.7; K.cyl(P('plastic'), [x, 0.1, z], [x, 0.18, z], 0.035, 0.03, 6, 'black'); }
      return K.done('lawn', P, { collider: { type: 'mesh' }, walk: true });
    } });

  // ---------- المظلات والجلسات ----------
  K.def('park_shade', { name: 'مظلة جلسات', nameEn: 'Park shade', group: G,
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['sail', 'مظلة قماش مشدودة'], ['pergola', 'برجولة خشب'], ['kiosk', 'جلسة خرسانية بسقف'], ['umbrella', 'مظلة هرمية بأعمدة']], def: 'sail' }, K.color('color', 'لون القماش/السقف', 'white', [['beige', 'رملي']]), { key: 'seats', label: 'جلسات تحتها', type: 'bool', def: true }],
    presets: { 'قماش أبيض': {}, 'برجولة': { kind: 'pergola' }, 'هرمية خضراء': { kind: 'umbrella', color: 'green' }, 'خرسانية': { kind: 'kiosk', color: 'sandstone' } },
    generate: (p, q) => {
      const P = K.parts(), k = p.kind, c = p.color === 'beige' ? 'sand' : p.color, n = K.sides(q, 10);
      const seat = (x, z, r) => { const o = { at: [x, 0, z], rot: r || 0 }; K.box(P('wood'), [0, 0.45, 0], [1.8, 0.06, 0.45], 'wood', o); K.box(P('wood'), [0, 0.75, -0.2], [1.8, 0.35, 0.05], 'wood', o); for (const sx of [-0.75, 0.75]) K.box(P('metal'), [sx, 0.22, 0], [0.06, 0.44, 0.4], 'dark', o); };
      if (k === 'sail') { const pts = [[-3.2, 3.4, -2.6], [3.4, 2.6, -2.8], [3.0, 3.6, 2.8], [-3.4, 2.5, 2.6]];
        for (const pt of pts) { K.cyl(P('metal'), [pt[0], 0, pt[2]], [pt[0], pt[1] + 0.3, pt[2]], 0.08, 0.07, 8, 'steel'); K.box(P('concrete'), [pt[0], 0.1, pt[2]], [0.45, 0.2, 0.45], 'concrete'); }
        const mid = [0, 2.6, 0]; const Cl = P('cloth2'); for (let i = 0; i < 4; i++) { const a = pts[i], b = pts[(i + 1) % 4]; K.tri(Cl, a, b, mid, c, [0, 1, 0]); }
        if (p.seats) { seat(-1.2, -0.8); seat(1.2, 0.8, Math.PI); K.box(P('stone'), [0, 0.38, 0], [1.2, 0.08, 0.7], 'concrete'); K.box(P('stone'), [0, 0.18, 0], [0.3, 0.36, 0.3], 'concreteDark'); } }
      else if (k === 'pergola') { for (const x of [-2, 2]) for (const z of [-1.5, 1.5]) K.box(P('wood'), [x, 1.3, z], [0.2, 2.6, 0.2], 'woodDark'); for (const z of [-1.5, 1.5]) K.box(P('wood'), [0, 2.65, z], [4.8, 0.2, 0.14], 'woodDark'); for (let i = 0; i < 11; i++) K.box(P('wood'), [-2.4 + i * 0.48, 2.82, 0], [0.08, 0.14, 3.6], 'wood');
        for (let i = 0; i < 18; i++) K.ball(P('leaves'), [-2 + (i % 6) * 0.8, 2.95, -1.4 + Math.floor(i / 6) * 1.4], 0.35, i % 3 ? 'leaf' : 'leaf2'); for (const x of [-2, 2]) for (let j = 0; j < 4; j++) K.ball(P('leaves'), [x + 0.12, 0.5 + j * 0.6, -1.5], 0.22, 'leaf');
        if (p.seats) { seat(0, -0.9); seat(0, 0.9, Math.PI); } }
      else if (k === 'kiosk') { K.box(P('concrete'), [0, 0.1, 0], [4.6, 0.2, 4.6], 'concrete'); for (const x of [-2, 2]) for (const z of [-2, 2]) K.box(P('stone'), [x, 1.5, z], [0.3, 2.8, 0.3], c); K.box(P('stone'), [0, 3.0, 0], [5, 0.3, 5], c); K.box(P('stone'), [0, 3.25, 0], [4.2, 0.2, 4.2], c);
        for (const [x, z, w, d] of [[0, -1.9, 3.6, 0.45], [-1.9, 0, 0.45, 3.6], [1.9, 0, 0.45, 3.6]]) K.box(P('stone'), [x, 0.45, z], [w, 0.5, d], 'concreteDark'); }
      else { K.cyl(P('metal'), [0, 0, 0], [0, 3.1, 0], 0.1, 0.1, 8, 'steel'); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; K.cyl(P('metal'), [Math.cos(a) * 2.6, 0, Math.sin(a) * 2.6], [Math.cos(a) * 2.6, 2.3, Math.sin(a) * 2.6], 0.06, 0.06, 6, 'steel'); }
        for (let i = 0; i < 6; i++) { const a0 = i / 6 * Math.PI * 2, a1 = (i + 1) / 6 * Math.PI * 2; K.tri(P('cloth2'), [0, 3.3, 0], [Math.cos(a1) * 2.9, 2.3, Math.sin(a1) * 2.9], [Math.cos(a0) * 2.9, 2.3, Math.sin(a0) * 2.9], i % 2 ? c : 'white', [0, 1, 0]); }
        if (p.seats) { const T = P('stone'); K.cyl(T, [0, 0, 0], [0, 0.72, 0], 0.15, 0.15, n, 'concreteDark'); K.cyl(T, [0, 0.72, 0], [0, 0.78, 0], 0.9, 0.9, n + 6, 'concrete'); ring(T, [0, 0, 0], 1.6, 0.45, 0.45, 10, 'wood'); } }
      return K.done('park_shade', P, { collider: K.boxCol(6, 3.6, 6), shade: true });
    } });

  // ---------- الأجهزة الرياضية ----------
  K.def('fitness', { name: 'جهاز رياضي خارجي', nameEn: 'Outdoor fitness station', group: G,
    schema: [{ key: 'kind', label: 'الجهاز', type: 'enum', options: [['walker', 'جهاز مشي هوائي'], ['bike', 'دراجة ثابتة'], ['press', 'جهاز ضغط صدر'], ['pullup', 'عقلة'], ['twist', 'جهاز دوران الخصر'], ['bars', 'متوازي'], ['situp', 'لوح بطن'], ['set', 'محطة كاملة']], def: 'set' }, K.color('color', 'اللون', 'yellow')],
    presets: { 'محطة كاملة': {}, 'مشي هوائي': { kind: 'walker' }, 'عقلة': { kind: 'pullup', color: 'green' } },
    generate: (p, q) => {
      const P = K.parts(), c = p.color, M = P('metal'), n = K.sides(q, 8);
      const post = (x, z, h) => { K.cyl(M, [x, 0, z], [x, h, z], 0.07, 0.07, n, c); K.cyl(P('concrete'), [x, 0, z], [x, 0.05, z], 0.18, 0.18, n, 'concreteDark'); };
      const items = p.kind === 'set' ? ['walker', 'bike', 'pullup', 'twist', 'press'] : [p.kind];
      items.forEach((it, i) => { const ox = (i - (items.length - 1) / 2) * 1.8, o = { at: [ox, 0, 0] }, X = v => AA.xform(v, o);
        if (it === 'walker') { post(ox, 0, 1.5); K.rod(M, X([0, 1.4, 0]), X([0, 1.4, 0.4]), 0.04, c); for (const sd of [-0.18, 0.18]) { K.rod(M, X([sd, 1.3, 0.05]), X([sd, 0.25, 0.05 + sd]), 0.03, 'steel'); K.box(P('rubber'), [sd, 0.22, 0.12 + sd], [0.16, 0.04, 0.32], 'black', o); K.rod(M, X([sd * 1.5, 1.35, 0.4]), X([sd * 1.5, 1.05, 0.5]), 0.025, 'steel'); } }
        if (it === 'bike') { post(ox, -0.3, 0.6); K.rod(M, X([0, 0.6, -0.3]), X([0, 1.0, 0.25]), 0.05, c); K.box(P('rubber'), [0, 0.65, -0.3], [0.25, 0.06, 0.3], 'black', o); K.cyl(M, X([-0.12, 0.35, 0.15]), X([0.12, 0.35, 0.15]), 0.18, 0.18, 10, 'steel'); K.rod(M, X([-0.2, 1.0, 0.25]), X([0.2, 1.0, 0.25]), 0.025, 'black'); }
        if (it === 'pullup') { post(ox - 0.6, 0, 2.3); post(ox + 0.6, 0, 2.3); K.rod(M, X([-0.6, 2.25, 0]), X([0.6, 2.25, 0]), 0.03, 'steel'); K.rod(M, X([-0.6, 1.6, 0]), X([0.6, 1.6, 0]), 0.03, 'steel'); }
        if (it === 'twist') { post(ox, -0.35, 1.3); K.rod(M, X([-0.3, 1.25, -0.35]), X([0.3, 1.25, -0.35]), 0.03, 'steel'); K.cyl(P('rubber'), X([0, 0.1, 0.1]), X([0, 0.2, 0.1]), 0.32, 0.32, 12, 'black'); K.cyl(M, X([0, 0, 0.1]), X([0, 0.1, 0.1]), 0.1, 0.1, 8, c); }
        if (it === 'press') { post(ox, -0.35, 1.3); K.box(P('rubber'), [0, 0.5, -0.25], [0.45, 0.06, 0.4], 'black', o); K.box(P('rubber'), [0, 0.9, -0.42], [0.4, 0.55, 0.06], 'black', o); for (const sd of [-0.35, 0.35]) K.rod(M, X([sd, 1.1, -0.35]), X([sd, 1.1, 0.25]), 0.03, 'steel'); }
        if (it === 'bars') { for (const sd of [-0.3, 0.3]) { post(ox + sd, -0.9, 1.1); post(ox + sd, 0.9, 1.1); K.rod(M, X([sd, 1.1, -0.9]), X([sd, 1.1, 0.9]), 0.03, 'steel'); } }
        if (it === 'situp') { post(ox, -0.7, 0.5); post(ox, 0.7, 0.15); K.box(P('rubber'), [0, 0.38, 0], [0.45, 0.06, 1.5], 'black', o, 0); K.rod(M, X([-0.2, 0.55, -0.75]), X([0.2, 0.55, -0.75]), 0.03, 'steel'); }
        K.box(P('paint'), [0, 0.02, 0], [1.4, 0.04, 1.4], '#3f7a6a', o); });
      if (p.kind === 'set') { K.box(P('paint'), [items.length * 0.9 + 0.3, 1.0, 0], [0.05, 0.9, 0.6], 'white'); K.box(P('metal'), [items.length * 0.9 + 0.3, 0.3, 0], [0.06, 0.6, 0.06], 'steel'); }
      return K.done('fitness', P, { collider: K.boxCol(items.length * 1.8, 2.3, 1.5), interact: 'exercise' });
    } });

  // ---------- النافورة ----------
  K.def('park_fountain', { name: 'نافورة', nameEn: 'Fountain', group: G,
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['tiered', 'طبقات'], ['jets', 'رشاشات أرضية'], ['basin', 'حوض بوسط']], def: 'tiered' }, { key: 'size', label: 'القطر', min: 2, max: 10, step: 0.5, def: 5, unit: 'م' }],
    presets: { 'طبقات': {}, 'رشاشات أرضية': { kind: 'jets', size: 6 }, 'حوض كبير': { kind: 'basin', size: 8 } },
    generate: (p, q) => {
      const P = K.parts(), R = p.size / 2, n = K.sides(q, 16) + 8, St = P('stone'), Wt = P('water');
      if (p.kind === 'jets') { K.cyl(P('stone'), [0, 0, 0], [0, 0.04, 0], R, R, n, 'walk'); K.cyl(Wt, [0, 0.04, 0], [0, 0.05, 0], R * 0.9, R * 0.9, n, 'water2'); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, r = i === 8 ? 0 : R * 0.55, x = Math.cos(a) * r, z = Math.sin(a) * r, h = i === 8 ? 2.2 : 1.2; K.cyl(Wt, [x, 0.05, z], [x, h, z], 0.06, 0.12, 6, 'water2'); K.ball(Wt, [x, h, z], 0.16, 'water2'); } return K.done('park_fountain', P, { collider: { type: 'cylinder', radius: R, height: 0.1 }, sound: 'fountain' }); }
      K.cyl(St, [0, 0, 0], [0, 0.55, 0], R, R, n, 'sandstone'); K.cyl(St, [0, 0.55, 0], [0, 0.62, 0], R + 0.08, R + 0.08, n, 'offwhite'); K.cyl(Wt, [0, 0.1, 0], [0, 0.48, 0], R - 0.2, R - 0.2, n, 'water');
      if (p.kind === 'tiered') { const tiers = [[0.48, 1.4, 0.25, R * 0.45], [1.4, 2.3, 0.18, R * 0.28]]; for (const [y0, y1, rs, rb] of tiers) { K.cyl(St, [0, y0, 0], [0, y1, 0], rs, rs * 0.8, 10, 'offwhite'); K.cyl(St, [0, y1, 0], [0, y1 + 0.18, 0], rb * 0.6, rb, n, 'sandstone'); K.cyl(Wt, [0, y1 + 0.1, 0], [0, y1 + 0.17, 0], rb * 0.9, rb * 0.9, n, 'water'); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; K.cyl(Wt, [Math.cos(a) * rb, y1 + 0.15, Math.sin(a) * rb], [Math.cos(a) * rb * 1.08, y0 + 0.05, Math.sin(a) * rb * 1.08], 0.03, 0.05, 4, 'water2'); } } K.ball(St, [0, 2.75, 0], 0.18, 'offwhite'); K.cyl(Wt, [0, 2.8, 0], [0, 3.4, 0], 0.04, 0.02, 6, 'water2'); }
      else { K.cyl(St, [0, 0.48, 0], [0, 1.0, 0], 0.5, 0.4, 10, 'offwhite'); K.cyl(Wt, [0, 1.0, 0], [0, 2.2, 0], 0.08, 0.15, 8, 'water2'); K.ball(Wt, [0, 2.2, 0], 0.3, 'water2'); }
      return K.done('park_fountain', P, { collider: { type: 'cylinder', radius: R, height: 0.6 }, sound: 'fountain' });
    } });

  // ---------- السور والبوابة ----------
  K.def('park_fence', { name: 'سور الحديقة', nameEn: 'Park fence & gate', group: G,
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['fence', 'سور حديد'], ['gate', 'بوابة دخول'], ['low', 'سور منخفض بأعمدة']], def: 'fence' }, { key: 'length', label: 'الطول', min: 3, max: 30, step: 1, def: 10, unit: 'م' }, K.color('color', 'اللون', 'green')],
    presets: { 'سور': {}, 'بوابة': { kind: 'gate' }, 'منخفض': { kind: 'low', color: 'black' } },
    generate: (p, q) => {
      const P = K.parts(), L = p.length, c = p.color, M = P('metal');
      if (p.kind === 'gate') { const W = 6; for (const x of [-W / 2 - 0.6, W / 2 + 0.6]) { K.box(P('stone'), [x, 1.6, 0], [1.0, 3.2, 1.0], 'sandstone'); K.box(P('stone'), [x, 3.3, 0], [1.2, 0.2, 1.2], 'offwhite'); K.box(P('lamp'), [x, 3.55, 0], [0.3, 0.3, 0.3], 'white'); }
        K.box(P('stone'), [0, 3.6, 0], [W + 2.2, 0.6, 0.6], 'sandstone'); K.box(P('paint'), [0, 3.6, 0.31], [3.4, 0.45, 0.02], 'green'); K.text(P('neon'), 'PARK', 0, 3.6, 0.33, 0.07, 'white');
        for (const sd of [-1, 1]) { const H = P.custom('gate' + (sd > 0 ? 'R' : 'L'), LP.mat('metal', { metalness: 0.45, roughness: 0.4, hinge: { pivot: [sd * W / 2, 0, 0], axis: 'y', angle: sd * 1.2 } })); K.box(H, [sd * W / 4, 0.15, 0], [W / 2, 0.06, 0.06], c); K.box(H, [sd * W / 4, 2.0, 0], [W / 2, 0.06, 0.06], c); for (let i = 0; i <= 12; i++) K.box(H, [sd * (i / 12) * W / 2, 1.08, 0], [0.03, 1.9, 0.03], c); }
        return K.done('park_fence', P, { collider: K.boxCol(W + 2.2, 3.9, 1.2), entrance: [0, 0, 1.5] }); }
      const H = p.kind === 'low' ? 0.7 : 1.8, step = p.kind === 'low' ? 2 : 2.5, posts = Math.max(1, Math.round(L / step));
      if (p.kind !== 'low') K.box(P('stone'), [0, 0.2, 0], [L, 0.4, 0.3], 'sandstone');
      for (let i = 0; i <= posts; i++) { const x = -L / 2 + i * L / posts; K.box(p.kind === 'low' ? P('stone') : M, [x, H / 2 + (p.kind === 'low' ? 0 : 0.2), 0], p.kind === 'low' ? [0.2, H, 0.2] : [0.08, H, 0.08], p.kind === 'low' ? 'sandstone' : c); }
      if (p.kind === 'low') { for (const y of [0.3, 0.55]) K.rod(M, [-L / 2, y, 0], [L / 2, y, 0], 0.025, c); }
      else { for (const y of [0.5, 1.9]) K.box(M, [0, y, 0], [L, 0.05, 0.05], c); const bars = Math.round(L / 0.14); for (let i = 0; i <= bars; i++) K.box(M, [-L / 2 + i * L / bars, 1.2, 0], [0.02, 1.4, 0.02], c); }
      return K.done('park_fence', P, { collider: K.boxCol(L, H + 0.2, 0.3) });
    } });

  // ---------- المرافق ----------
  K.def('park_facility', { name: 'مرافق الحديقة', nameEn: 'Park facility', group: G,
    schema: [{ key: 'kind', label: 'المبنى', type: 'enum', options: [['restroom', 'دورات مياه'], ['musalla', 'مصلى'], ['kiosk', 'كشك قهوة ووجبات'], ['guard', 'غرفة حارس']], def: 'musalla' }, K.color('color', 'اللون', 'sandstone')],
    presets: { 'مصلى': {}, 'دورات مياه': { kind: 'restroom' }, 'كشك': { kind: 'kiosk', color: 'white' }, 'حارس': { kind: 'guard' } },
    generate: (p, q) => {
      const P = K.parts(), k = p.kind, c = p.color, St = P('stone');
      const box = (W, D, H) => { K.box(P('concrete'), [0, 0.1, 0], [W + 1, 0.2, D + 1], 'concrete'); K.box(St, [0, 0.2 + H / 2, 0], [W, H, D], c); K.box(St, [0, H + 0.3, 0], [W + 0.3, 0.2, D + 0.3], 'offwhite'); };
      if (k === 'musalla') { const W = 7, D = 5, H = 3.2; box(W, D, H); for (let i = 0; i < 4; i++) K.box(P('glassSolid'), [-2.4 + i * 1.6, 1.8, D / 2 + 0.01], [0.7, 1.2, 0.02], 'glassDark'); K.box(P('wood'), [2.9, 1.25, D / 2 + 0.01], [1.0, 2.1, 0.03], 'woodDark');
        K.box(St, [-W / 2 + 0.4, H + 1.4, -D / 2 + 0.4], [0.8, 2.6, 0.8], c); K.box(St, [-W / 2 + 0.4, H + 2.8, -D / 2 + 0.4], [1.0, 0.2, 1.0], 'offwhite'); K.cyl(St, [-W / 2 + 0.4, H + 2.9, -D / 2 + 0.4], [-W / 2 + 0.4, H + 3.5, -D / 2 + 0.4], 0.3, 0.05, 8, 'green');
        K.box(P('paint'), [0, H - 0.2, D / 2 + 0.02], [2.2, 0.4, 0.02], 'green'); for (let i = 0; i < 4; i++) K.cyl(P('metal'), [-W / 2 - 0.6, 0.2, -1.5 + i * 0.8], [-W / 2 - 0.6, 0.9, -1.5 + i * 0.8], 0.03, 0.03, 6, 'chrome'); K.box(St, [-W / 2 - 0.6, 0.45, 0], [0.5, 0.5, 3.6], 'offwhite'); }
      if (k === 'restroom') { const W = 6, D = 3.5, H = 3; box(W, D, H); for (const [x, col] of [[-1.5, 'blue'], [1.5, 'pink']]) { K.box(P('wood'), [x, 1.2, D / 2 + 0.01], [1.0, 2.0, 0.03], 'grey'); K.box(P('paint'), [x, 2.45, D / 2 + 0.02], [0.4, 0.4, 0.02], col); } K.box(St, [0, 1.2, D / 2 + 0.6], [0.2, 2.0, 1.0], c); }
      if (k === 'kiosk') { const W = 3.6, D = 2.6, H = 2.8; box(W, D, H); K.box(P('glassSolid'), [0, 1.6, D / 2 + 0.01], [2.6, 1.2, 0.02], 'glassDark'); K.box(St, [0, 0.95, D / 2 + 0.2], [3.0, 0.08, 0.45], 'offwhite'); for (let i = 0; i < 6; i++) { const x0 = -1.8 + i * 0.6, x1 = x0 + 0.6; K.quad(P('cloth2'), [x0, 2.9, D / 2], [x1, 2.9, D / 2], [x1, 2.55, D / 2 + 1.0], [x0, 2.55, D / 2 + 1.0], i % 2 ? 'white' : 'orange', [0, 1, 0.3]); } K.box(P('paint'), [0, 3.25, D / 2 + 0.17], [2.4, 0.5, 0.05], 'orange'); K.text(P('neon'), 'CAFE', 0, 3.25, D / 2 + 0.2, 0.06, 'white');
        for (const x of [-1.5, 1.5]) { const o = { at: [x, 0, D / 2 + 2.2] }; K.cyl(P('metal'), AA.xform([0, 0, 0], o), AA.xform([0, 0.75, 0], o), 0.04, 0.04, 6, 'dark'); K.cyl(P('plastic'), AA.xform([0, 0.75, 0], o), AA.xform([0, 0.78, 0], o), 0.4, 0.4, 10, 'white'); for (const s of [-0.65, 0.65]) K.box(P('plastic'), [s, 0.45, 0], [0.4, 0.05, 0.4], 'orange', o); } }
      if (k === 'guard') { const W = 2.4, D = 2.4, H = 2.6; box(W, D, H); for (const [x, z, r] of [[0, D / 2 + 0.01, 0], [W / 2 + 0.01, 0, Math.PI / 2]]) K.box(P('glassSolid'), [x, 1.6, z], [1.4, 0.9, 0.02], 'glassDark', { rot: r }); K.box(P('wood'), [-W / 2 - 0.01, 1.1, 0], [0.03, 1.9, 0.9], 'grey'); K.box(P('lamp'), [0, H + 0.45, D / 2], [0.3, 0.1, 0.1], 'white'); }
      return K.done('park_facility', P, { collider: K.boxCol(7, 4, 5) });
    } });

  // ---------- برادة الماء وأغراض صغيرة ----------
  K.def('water_cooler', { name: 'برادة ماء', nameEn: 'Public water cooler', group: G,
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['sabeel', 'برادة سبيل'], ['fountain', 'مشربية (نافورة شرب)'], ['bottle', 'محطة تعبئة']], def: 'sabeel' }],
    presets: { 'سبيل': {}, 'نافورة شرب': { kind: 'fountain' } },
    generate: (p, q) => {
      const P = K.parts(), k = p.kind;
      if (k === 'sabeel') { K.box(P('stone'), [0, 0.1, 0], [1.4, 0.2, 0.9], 'concrete'); K.box(P('metal'), [0, 0.85, 0], [1.1, 1.3, 0.6], 'chrome'); K.box(P('metal'), [0, 1.55, 0], [1.2, 0.1, 0.7], 'steel'); for (const x of [-0.25, 0.25]) { K.cyl(P('metal'), [x, 1.1, 0.3], [x, 1.1, 0.4], 0.03, 0.03, 6, 'chrome'); K.cyl(P('metal'), [x, 1.1, 0.4], [x, 1.02, 0.42], 0.025, 0.02, 6, 'chrome'); } K.box(P('metal'), [0, 0.65, 0.33], [0.9, 0.05, 0.12], 'steel'); K.box(P('paint'), [0, 1.35, 0.31], [0.7, 0.18, 0.01], 'blue'); K.box(P('stone'), [0, 2.2, -0.2], [1.6, 0.1, 1.2], 'sandstone'); for (const x of [-0.75, 0.75]) K.box(P('stone'), [x, 1.15, -0.6], [0.12, 2.1, 0.12], 'sandstone'); }
      else if (k === 'fountain') { K.cyl(P('stone'), [0, 0, 0], [0, 0.85, 0], 0.18, 0.15, 8, 'sandstone'); K.cyl(P('metal'), [0, 0.85, 0], [0, 0.95, 0], 0.25, 0.22, 10, 'chrome'); K.cyl(P('metal'), [0.05, 0.95, 0], [0.05, 1.02, 0], 0.015, 0.015, 6, 'chrome'); K.box(P('metal'), [0.18, 0.92, 0], [0.06, 0.04, 0.06], 'steel'); }
      else { K.box(P('metal'), [0, 0.8, 0], [0.5, 1.6, 0.35], 'teal'); K.box(P('dark'), [0, 1.0, 0.18], [0.35, 0.4, 0.02], 'dark'); K.cyl(P('metal'), [0, 1.15, 0.2], [0, 1.1, 0.24], 0.02, 0.02, 6, 'chrome'); K.box(P('screen'), [0, 1.35, 0.18], [0.2, 0.1, 0.01], 'white'); }
      return K.done('water_cooler', P, { collider: K.boxCol(1.4, 2.3, 1.2), interact: 'drink' });
    } });

  // ---------- لوحات الحديقة ----------
  K.def('park_sign', { name: 'لوحات الحديقة', nameEn: 'Park signs', group: G,
    schema: [{ key: 'kind', label: 'اللوحة', type: 'enum', options: [['map', 'خريطة الحديقة'], ['rules', 'تعليمات'], ['distance', 'علامة مسافة'], ['nograss', 'ممنوع الدوس على العشب'], ['direction', 'لوحة اتجاهات']], def: 'map' }],
    presets: { 'خريطة': {}, 'اتجاهات': { kind: 'direction' } },
    generate: (p, q) => {
      const P = K.parts(), k = p.kind;
      if (k === 'map' || k === 'rules') { for (const x of [-0.7, 0.7]) K.box(P('metal'), [x, 0.9, 0], [0.08, 1.8, 0.08], 'dark'); K.box(P('paint'), [0, 1.35, 0], [1.6, 1.0, 0.06], 'green'); K.box(P('paint'), [0, 1.33, 0.035], [1.45, 0.82, 0.01], 'cream');
        if (k === 'map') { K.box(P('paint'), [0, 1.33, 0.042], [1.1, 0.6, 0.005], 'grass'); K.box(P('paint'), [0, 1.33, 0.046], [0.9, 0.04, 0.003], '#b5523f'); K.box(P('paint'), [0, 1.33, 0.046], [0.04, 0.45, 0.003], '#b5523f'); K.box(P('paint'), [0.3, 1.45, 0.047], [0.12, 0.1, 0.003], 'blue'); K.box(P('paint'), [-0.3, 1.2, 0.047], [0.15, 0.1, 0.003], 'yellow'); K.ball(P('paint'), [0.05, 1.3, 0.05], 0.025, 'red'); }
        else for (let i = 0; i < 6; i++) K.box(P('paint'), [0.1, 1.6 - i * 0.11, 0.042], [1.0, 0.03, 0.003], 'dark'); }
      else if (k === 'distance') { K.box(P('paint'), [0, 0.4, 0], [0.15, 0.8, 0.15], 'white'); K.box(P('paint'), [0, 0.85, 0], [0.45, 0.3, 0.05], 'green'); K.text(P('paint'), '500M', 0, 0.85, 0.03, 0.022, 'white'); }
      else if (k === 'nograss') { K.box(P('metal'), [0, 0.3, 0], [0.04, 0.6, 0.04], 'dark'); K.box(P('paint'), [0, 0.65, 0], [0.4, 0.25, 0.03], 'white'); K.cyl(P('paint'), [0, 0.65, 0.016], [0, 0.65, 0.02], 0.09, 0.09, 12, 'red'); K.cyl(P('paint'), [0, 0.65, 0.021], [0, 0.65, 0.024], 0.07, 0.07, 12, 'white'); K.box(P('paint'), [0, 0.65, 0.025], [0.13, 0.025, 0.002], 'red', null, 0.7); }
      else { K.cyl(P('metal'), [0, 0, 0], [0, 2.4, 0], 0.05, 0.05, 8, 'dark'); [['green', 0.3], ['blue', -0.6], ['orange', 1.4]].forEach(([c, r], i) => { K.box(P('paint'), [0.45, 2.1 - i * 0.35, 0], [0.9, 0.25, 0.04], c, { rot: r }); K.tri(P('paint'), AA.xform([0.9, 2.22 - i * 0.35, 0.025], { rot: r }), AA.xform([1.1, 2.1 - i * 0.35, 0.025], { rot: r }), AA.xform([0.9, 1.98 - i * 0.35, 0.025], { rot: r }), c, null); }); }
      return K.done('park_sign', P, {});
    } });

  // ---------- جلسة العائلة ----------
  K.def('family_picnic', { name: 'جلسة عائلية', nameEn: 'Family picnic', group: G,
    schema: [{ key: 'kind', label: 'الجلسة', type: 'enum', options: [['carpet', 'فرشة وقهوة على العشب'], ['table', 'طاولة نزهة'], ['camping', 'كراسي رحلات']], def: 'carpet' }, K.color('color', 'لون الفرشة/الكراسي', 'red', [['navy', 'كحلي']])],
    presets: { 'فرشة وقهوة': {}, 'طاولة نزهة': { kind: 'table' }, 'كراسي رحلات': { kind: 'camping', color: 'navy' } },
    generate: (p, q) => {
      const P = K.parts(), k = p.kind, c = p.color, n = K.sides(q, 10);
      if (k === 'carpet') { K.box(P('cloth'), [0, 0.015, 0], [3, 0.03, 2.2], c); K.box(P('cloth'), [0, 0.032, 0], [2.6, 0.005, 1.8], 'cream'); K.box(P('cloth'), [0, 0.035, 0], [2.2, 0.005, 1.4], c); for (const x of [-1.5, 1.5]) for (let i = 0; i < 8; i++) K.box(P('cloth'), [x * 1.03, 0.01, -1 + i * 0.28], [0.12, 0.01, 0.03], 'cream');
        for (const [x, z, r] of [[-1.3, -0.55, 0], [-1.3, 0.55, 0], [1.3, 0, Math.PI]]) K.box(P('cloth'), [0, 0.2, 0], [0.3, 0.35, 0.7], 'navy', { at: [x, 0, z], rot: r });
        K.cyl(P('metal'), [0.2, 0.04, 0.1], [0.2, 0.35, 0.1], 0.1, 0.09, n, 'chrome'); K.cyl(P('metal'), [0.2, 0.35, 0.1], [0.2, 0.4, 0.1], 0.05, 0.05, n, 'black'); // ترمس
        K.cyl(P('metal'), [-0.2, 0.04, 0.2], [-0.2, 0.18, 0.2], 0.09, 0.07, n, 'gold'); K.cyl(P('metal'), [-0.2, 0.18, 0.2], [-0.2, 0.3, 0.2], 0.04, 0.03, n, 'gold'); K.rod(P('metal'), [-0.27, 0.2, 0.2], [-0.38, 0.28, 0.2], 0.012, 'gold'); // دلة
        for (let i = 0; i < 4; i++) K.cyl(P('ceramic'), [0.5 + i * 0.12, 0.04, -0.2], [0.5 + i * 0.12, 0.09, -0.2], 0.03, 0.035, 8, 'white'); K.box(P('plastic'), [-0.1, 0.06, -0.35], [0.45, 0.05, 0.3], 'woodLight'); for (let i = 0; i < 6; i++) K.ball(P('flower'), [-0.25 + (i % 3) * 0.12, 0.1, -0.4 + Math.floor(i / 3) * 0.1], 0.03, 'date2'); }
      else if (k === 'table') { K.box(P('wood'), [0, 0.75, 0], [1.9, 0.06, 0.8], 'wood'); for (const sd of [-1, 1]) { K.box(P('wood'), [0, 0.45, sd * 0.65], [1.9, 0.05, 0.3], 'wood'); for (const x of [-0.7, 0.7]) K.rod(P('wood'), [x, 0.72, 0], [x, 0, sd * 0.75], 0.05, 'woodDark'); } K.box(P('cloth'), [0, 0.785, 0], [1.2, 0.01, 0.6], 'red'); }
      else { for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4, o = { at: [Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0], rot: -a - Math.PI / 2 }; K.box(P('cloth'), [0, 0.42, 0], [0.5, 0.04, 0.45], c, o); K.box(P('cloth'), [0, 0.72, -0.22], [0.5, 0.55, 0.04], c, o); for (const s of [-1, 1]) { K.rod(P('metal'), AA.xform([s * 0.25, 0, 0.2], o), AA.xform([s * 0.25, 0.42, -0.2], o), 0.015, 'dark'); K.rod(P('metal'), AA.xform([s * 0.25, 0, -0.2], o), AA.xform([s * 0.25, 0.42, 0.2], o), 0.015, 'dark'); } } K.box(P('plastic'), [0, 0.45, 0], [0.6, 0.04, 0.45], 'grey'); }
      return K.done('family_picnic', P, { seat: [0, 0.05, 0] });
    } });

  // ---------- إنارة الحديقة ----------
  K.def('park_lamp', { name: 'إنارة الحديقة', nameEn: 'Park lighting', group: G,
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['bollard', 'عمود قصير'], ['globe', 'كرة على عمود'], ['double', 'عمود مزدوج زخرفي'], ['ground', 'كشاف أرضي للشجر']], def: 'globe' }, K.color('color', 'لون العمود', 'black')],
    presets: { 'كرة': {}, 'قصير': { kind: 'bollard' }, 'مزدوج': { kind: 'double', color: 'green' } },
    generate: (p, q) => {
      const P = K.parts(), k = p.kind, c = p.color, n = K.sides(q, 8);
      if (k === 'bollard') { K.cyl(P('metal'), [0, 0, 0], [0, 0.8, 0], 0.09, 0.09, n, c); K.cyl(P('lamp'), [0, 0.6, 0], [0, 0.75, 0], 0.092, 0.092, n, 'white'); K.cyl(P('metal'), [0, 0.8, 0], [0, 0.86, 0], 0.11, 0.11, n, c); }
      else if (k === 'globe') { K.cyl(P('metal'), [0, 0, 0], [0, 0.3, 0], 0.15, 0.12, n, c); K.cyl(P('metal'), [0, 0.3, 0], [0, 3.2, 0], 0.06, 0.05, n, c); K.ball(P('lamp'), [0, 3.45, 0], 0.28, 'white'); }
      else if (k === 'double') { K.cyl(P('metal'), [0, 0, 0], [0, 3.6, 0], 0.08, 0.06, n, c); for (const sd of [-1, 1]) { K.rod(P('metal'), [0, 3.4, 0], [sd * 0.6, 3.6, 0], 0.03, c); K.cyl(P('metal'), [sd * 0.6, 3.6, 0], [sd * 0.6, 3.3, 0], 0.03, 0.03, 6, c); K.cyl(P('lamp'), [sd * 0.6, 3.3, 0], [sd * 0.6, 2.95, 0], 0.15, 0.1, n, 'white'); K.cyl(P('metal'), [sd * 0.6, 3.32, 0], [sd * 0.6, 3.42, 0], 0.22, 0.05, n, c); } K.ball(P('metal'), [0, 3.65, 0], 0.08, 'gold'); }
      else { K.cyl(P('metal'), [0, 0, 0], [0, 0.12, 0], 0.12, 0.12, n, c); K.cyl(P('lamp'), [0, 0.12, 0], [0, 0.14, 0], 0.1, 0.1, n, 'white'); }
      const h = { bollard: 0.7, globe: 3.45, double: 3.1, ground: 0.2 }[k];
      return K.done('park_lamp', P, { light: { at: [0, h, 0], color: [1, 0.9, 0.7], intensity: k === 'ground' ? 0.6 : 1, distance: k === 'bollard' || k === 'ground' ? 4 : 10 } });
    } });

  // ---------- النخيل والأحواض ----------
  K.def('park_planter', { name: 'نخيل وأحواض', nameEn: 'Palms & planters', group: G,
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['washi', 'نخلة واشنطونيا'], ['date', 'نخلة تمر'], ['planter', 'حوض خرساني بورد'], ['raised', 'حوض مرتفع بجلسة'], ['hedge', 'سياج شجيرات']], def: 'date' }, { key: 'height', label: 'ارتفاع النخلة', min: 3, max: 14, step: 0.5, def: 6, unit: 'م' }, { key: 'ring', label: 'حلقة حول الجذع', type: 'bool', def: true }],
    presets: { 'نخلة تمر': {}, 'واشنطونيا عالية': { kind: 'washi', height: 11 }, 'حوض ورد': { kind: 'planter' }, 'سياج': { kind: 'hedge' } },
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed), k = p.kind, n = K.sides(q, 12);
      if (k === 'washi' || k === 'date') { palmInto(P, [0, 0.1, 0], p.height, k, rng, q); if (p.ring) { ring(P('stone'), [0, 0, 0], 0.75, 0.15, 0.25, 10, 'curb'); K.cyl(P('ground'), [0, 0, 0], [0, 0.18, 0], 0.7, 0.7, n, 'soil'); } }
      else if (k === 'planter') { K.box(P('stone'), [0, 0.3, 0], [1.8, 0.6, 0.9], 'concrete'); K.box(P('ground'), [0, 0.58, 0], [1.6, 0.04, 0.7], 'soil'); for (let i = 0; i < 12; i++) { const x = -0.65 + (i % 6) * 0.26, z = -0.18 + Math.floor(i / 6) * 0.36; K.ball(P('leaves'), [x, 0.72, z], 0.15, 'leaf'); K.ball(P('flower'), [x, 0.85, z], 0.07, ['red', 'pink', 'yellow', 'white'][i % 4]); } }
      else if (k === 'raised') { const r = 1.4; K.cyl(P('stone'), [0, 0, 0], [0, 0.45, 0], r, r, n + 4, 'sandstone'); K.cyl(P('stone'), [0, 0.45, 0], [0, 0.5, 0], r + 0.1, r + 0.1, n + 4, 'offwhite'); K.cyl(P('ground'), [0, 0.5, 0], [0, 0.52, 0], r - 0.1, r - 0.1, n + 4, 'soil'); K.treeInto(P, [0, 0.5, 0], 3.5, 'round', rng, q); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; K.ball(P('leaves'), [Math.cos(a) * (r - 0.35), 0.65, Math.sin(a) * (r - 0.35)], 0.2, 'leaf2'); } }
      else { const L = 6; for (let i = 0; i < 12; i++) K.box(P('leaves'), [-L / 2 + (i + 0.5) * L / 12, 0.5, 0], [L / 12 + 0.06, 1.0 + (rng() - 0.5) * 0.06, 0.7], i % 2 ? 'leaf' : 'leaf3'); }
      return K.done('park_planter', P, { collider: k === 'hedge' ? K.boxCol(6, 1, 0.7) : { type: 'cylinder', radius: 0.8, height: 1 } });
    } });

  // ---------- ملاعب صغيرة ----------
  K.def('sports_court', { name: 'ملعب حي', nameEn: 'Neighborhood court', group: G,
    schema: [{ key: 'kind', label: 'الملعب', type: 'enum', options: [['football', 'كرة قدم صغير'], ['basketball', 'نصف ملعب سلة'], ['volley', 'كرة طائرة'], ['padel', 'بادل']], def: 'football' }, { key: 'fence', label: 'سياج شبك', type: 'bool', def: true }],
    presets: { 'قدم': {}, 'سلة': { kind: 'basketball' }, 'طائرة': { kind: 'volley' }, 'بادل': { kind: 'padel' } },
    generate: (p, q) => {
      const P = K.parts(), k = p.kind, dims = { football: [24, 14], basketball: [15, 14], volley: [18, 9], padel: [20, 10] }[k], [L, W] = dims, S = P('road');
      const floor = { football: 'grass', basketball: '#c9643f', volley: '#3f7aa0', padel: '#3a6fa8' }[k];
      K.box(k === 'football' ? P('grass') : S, [0, 0.05, 0], [W + 2, 0.1, L + 2], k === 'football' ? 'grass2' : '#4b8a5a'); K.box(k === 'football' ? P('grass') : S, [0, 0.11, 0], [W, 0.02, L], floor);
      const line = (x, z, w, d) => K.box(P('paint'), [x, 0.125, z], [w, 0.005, d], 'white');
      line(0, L / 2, W, 0.08); line(0, -L / 2, W, 0.08); line(W / 2, 0, 0.08, L); line(-W / 2, 0, 0.08, L);
      if (k !== 'basketball') line(0, 0, W, 0.08);
      if (k === 'football') { for (const sd of [-1, 1]) { const z = sd * L / 2; for (const x of [-1.5, 1.5]) K.box(P('metal'), [x, 1.0, z], [0.08, 2.0, 0.08], 'white'); K.box(P('metal'), [0, 2.0, z], [3.08, 0.08, 0.08], 'white'); K.box(P('glass'), [0, 1.0, z + sd * 0.5], [3, 2, 0.02], 'white'); } K.cyl(P('paint'), [0, 0.125, 0], [0, 0.13, 0], 1.8, 1.8, 20, 'white'); K.cyl(P('grass'), [0, 0.126, 0], [0, 0.131, 0], 1.72, 1.72, 20, floor); }
      if (k === 'basketball') { const z = -L / 2 + 1.2; K.box(P('metal'), [0, 1.6, z - 0.6], [0.15, 3.2, 0.15], 'dark'); K.box(P('paint'), [0, 3.4, z], [1.8, 1.05, 0.05], 'white'); K.cyl(P('metal'), [0, 3.05, z + 0.25], [0, 3.07, z + 0.25], 0.23, 0.23, 12, 'orange', null, { noCaps: true }); K.box(P('paint'), [0, 0.125, -L / 2 + 2.9], [4.9, 0.005, 5.8], '#b85434'); K.cyl(P('paint'), [0, 0.126, -L / 2 + 5.8], [0, 0.13, -L / 2 + 5.8], 1.8, 1.8, 16, 'white'); }
      if (k === 'volley' || k === 'padel') { for (const x of [-W / 2 - 0.3, W / 2 + 0.3]) K.box(P('metal'), [x, k === 'volley' ? 1.25 : 0.5, 0], [0.08, k === 'volley' ? 2.5 : 1.0, 0.08], 'white'); K.box(P('glass'), [0, k === 'volley' ? 2.2 : 0.7, 0], [W + 0.6, k === 'volley' ? 0.9 : 0.85, 0.02], 'white'); }
      if (p.fence || k === 'padel') { const H = k === 'padel' ? 3 : 3.5; const posts = (a, b) => { const d = V.sub(b, a), len = Math.hypot(d[0], d[2]), m = Math.max(1, Math.round(len / 3)); for (let i = 0; i <= m; i++) { const pt = V.lerp(a, b, i / m); K.box(P('metal'), [pt[0], H / 2, pt[2]], [0.07, H, 0.07], 'dark'); } const mid = V.lerp(a, b, 0.5); K.box(P('glass'), [mid[0], H / 2, mid[2]], [Math.abs(d[0]) + 0.02, H, Math.abs(d[2]) + 0.02], k === 'padel' ? 'glass' : 'dark', null); };
        const X = W / 2 + 0.9, Z = L / 2 + 0.9; posts([-X, 0, -Z], [X, 0, -Z]); posts([-X, 0, Z], [X, 0, Z]); posts([-X, 0, -Z], [-X, 0, Z]); posts([X, 0, -Z], [X, 0, Z]); }
      return K.done('sports_court', P, { collider: K.boxCol(W + 2, 3.5, L + 2) });
    } });

  // ---------- منطقة الأطفال المسورة ----------
  K.def('kids_area', { name: 'منطقة أطفال مسورة', nameEn: 'Fenced kids area', group: G,
    schema: [{ key: 'size', label: 'المقاس', min: 8, max: 20, step: 1, def: 12, unit: 'م' }, K.color('floor', 'لون الأرضية المطاطية', 'green', [['purple', 'بنفسجي']]), { key: 'shade', label: 'مظلة فوقها', type: 'bool', def: true }],
    presets: { 'خضراء بمظلة': {}, 'زرقاء بدون مظلة': { floor: 'blue', shade: false } },
    generate: (p, q) => {
      const P = K.parts(), S = p.size, D = S * 0.75, R = P('rubber');
      K.box(R, [0, 0.04, 0], [S, 0.08, D], p.floor); for (let i = 0; i < 6; i++) K.cyl(R, [-S / 3 + (i % 3) * S / 3, 0.081, -D / 4 + Math.floor(i / 3) * D / 2], [-S / 3 + (i % 3) * S / 3, 0.085, -D / 4 + Math.floor(i / 3) * D / 2], 0.9, 0.9, 12, ['yellow', 'blue', 'red', 'orange', 'teal', 'purple'][i]);
      // سور منخفض ملون
      const fence = (a, b) => { const d = V.sub(b, a), len = Math.hypot(d[0], d[2]), m = Math.round(len / 0.25); for (let i = 0; i <= m; i++) { const pt = V.lerp(a, b, i / m); K.box(P('plastic'), [pt[0], 0.55, pt[2]], [0.1, 1.1, 0.1], ['red', 'yellow', 'blue', 'green'][i % 4]); } K.rod(P('metal'), V.add(a, [0, 1.05, 0]), V.add(b, [0, 1.05, 0]), 0.04, 'white'); };
      fence([-S / 2, 0, -D / 2], [S / 2, 0, -D / 2]); fence([-S / 2, 0, -D / 2], [-S / 2, 0, D / 2]); fence([S / 2, 0, -D / 2], [S / 2, 0, D / 2]); fence([-S / 2, 0, D / 2], [-1, 0, D / 2]); fence([1, 0, D / 2], [S / 2, 0, D / 2]);
      // مجسم لعب مركب: برجان وجسر وزحليقة أنبوبية
      const tower = (x, z, col) => { for (const dx of [-0.6, 0.6]) for (const dz of [-0.6, 0.6]) K.box(P('metal'), [x + dx, 1.4, z + dz], [0.1, 2.8, 0.1], 'blue'); K.box(P('plastic'), [x, 1.4, z], [1.3, 0.08, 1.3], 'yellow'); stripeRoof(P('plastic'), [x, 2.8, z], 1.0, 0.9, col); };
      const stripeRoof = (B, c, r, h, col) => { for (let k = 0; k < 4; k++) { const a0 = k / 4 * Math.PI * 2 + Math.PI / 4, a1 = (k + 1) / 4 * Math.PI * 2 + Math.PI / 4; K.tri(B, [c[0], c[1] + h, c[2]], [c[0] + Math.cos(a1) * r, c[1], c[2] + Math.sin(a1) * r], [c[0] + Math.cos(a0) * r, c[1], c[2] + Math.sin(a0) * r], k % 2 ? col : 'white', [0, 1, 0]); } };
      tower(-2, -0.5, 'red'); tower(2, -0.5, 'blue'); K.box(P('wood'), [0, 1.4, -0.5], [2.8, 0.08, 0.8], 'woodLight'); for (const sd of [-0.4, 0.4]) K.rod(P('metal'), [-1.4, 2.0, -0.5 + sd], [1.4, 2.0, -0.5 + sd], 0.03, 'red');
      const tube = []; for (let i = 0; i <= 14; i++) { const t = i / 14, a = t * Math.PI * 1.3; tube.push([2.7 + Math.sin(a) * 1.2, 1.4 * (1 - t) + 0.3, -0.5 + Math.cos(a) * 1.2 - 1.2 + 1.2]); } for (let i = 0; i < 14; i++) K.cyl(P('plastic'), tube[i], tube[i + 1], 0.38, 0.38, 10, 'green', null, { noCaps: true });
      for (let s = 0; s < 5; s++) K.box(P('plastic'), [-2.75, 0.25 + s * 0.27, 0.3 - s * 0.12], [0.6, 0.06, 0.25], 'red');
      // أراجيح
      for (const x of [-S / 2 + 1.5, -S / 2 + 3.5]) for (const z of [D / 2 - 2.2]) { for (const dz of [-1, 1]) K.rod(P('metal'), [x, 2.4, z + dz * 0.2], [x - 0.8, 0, z + dz * 1.0], 0.05, 'yellow'); }
      K.rod(P('metal'), [-S / 2 + 1.5, 2.4, D / 2 - 2.2], [-S / 2 + 3.5, 2.4, D / 2 - 2.2], 0.06, 'yellow'); for (const x of [-S / 2 + 2.1, -S / 2 + 2.9]) { for (const dx of [-0.2, 0.2]) K.rod(P('metal'), [x + dx, 2.4, D / 2 - 2.2], [x + dx, 0.5, D / 2 - 2.2], 0.01, 'steel'); K.box(P('rubber'), [x, 0.48, D / 2 - 2.2], [0.5, 0.05, 0.2], 'black'); }
      if (p.shade) { for (const x of [-S / 2, S / 2]) for (const z of [-D / 2, D / 2]) K.cyl(P('metal'), [x, 0, z], [x, 4.2, z], 0.1, 0.1, 8, 'steel'); for (let i = 0; i < 2; i++) K.tri(P('cloth2'), [-S / 2, 4.2, -D / 2], i ? [S / 2, 4.2, D / 2] : [S / 2, 4.2, -D / 2], i ? [-S / 2, 4.2, D / 2] : [S / 2, 4.2, D / 2], 'white', [0, 1, 0]); K.tri(P('cloth2'), [-S / 2, 4.2, -D / 2], [-S / 2, 4.2, D / 2], [S / 2, 4.2, D / 2], 'white', [0, -1, 0]); }
      for (const x of [-S / 2 + 1, S / 2 - 1]) { const o = { at: [x, 0, D / 2 + 0.8] }; K.box(P('wood'), [0, 0.45, 0], [1.6, 0.06, 0.45], 'wood', o); K.box(P('wood'), [0, 0.72, -0.2], [1.6, 0.3, 0.05], 'wood', o); }
      return K.done('kids_area', P, { collider: K.boxCol(S, 4.3, D), kids: true });
    } });
})(typeof window !== 'undefined' ? window : globalThis);

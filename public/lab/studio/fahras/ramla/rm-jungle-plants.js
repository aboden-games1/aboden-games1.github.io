// Aboden Assets — ramla/rm-jungle-plants.js — نبات الأدغال بأسلوب «رملة ومرج»
// شجرة أدغال بجذور دعامية ومظلة طبقات، سرخس، مونستيرا، خيزران، ستارة متسلقات، ورد استوائي، جذع ساقط بطحالب، أوراق زنبق الماء.
// الأمام = +Z، الأصل على الأرض، الوحدة المتر. الأوراق فيها أوزان رياح والجذوع ثابتة.
(function (g) {
  'use strict';
  const AA = g.AA, RM = AA.ramla, LP = AA.lp, V = AA.v, mixc = AA.mixc, lerp = AA.lerp;
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, C = n => RM.c(n);
  const LEAF = ['jLeaf', 'jLeaf2', 'jLeaf3', 'jLeaf4'];
  // ورقة مسطحة على مستوى: مركز القاعدة b، اتجاه الطول dir، اتجاه العرض side، شكل بيضاوي من fan مثلثات
  function leaf(B, b, dir, side, L, W, col, o) {
    o = o || {}; const n = o.n || 6, ph = o.phase || 0, sw = o.sway || 0;
    const pts = []; for (let i = 0; i <= n; i++) { const t = i / n, w = sin(t * PI) * W * (o.heart ? (1 - 0.4 * t) : 1); pts.push([t, w]); }
    const P3 = (t, w, s) => V.add(V.add(b, V.scale(dir, t * L)), V.add(V.scale(side, w * s), [0, -(o.droop || 0) * t * t * L, 0]));
    const mid = mixc(col, [0.2, 0.25, 0.1], 0.15);
    for (let i = 0; i < n; i++) for (const s of [1, -1]) {
      const c = s > 0 ? col : mixc(col, [1, 1, 0.85], 0.08), t0 = pts[i][0], t1 = pts[i + 1][0], fl = o.flutter || 0.3;
      // شقوق المونستيرا: الجزء الخارجي من كل شريحة ثانية مقطوع، والداخلي باقٍ
      const cutAt = o.split && i > 0 && i < n - 1 && i % 2 === 0 ? 0.45 : 1;
      const v = (t, w, cc, f) => B.v(P3(t, w, s), cc, sw * t, ph, f);
      const a = v(t0, 0, mid, 0), b2 = v(t0, pts[i][1] * cutAt, c, fl), d = v(t1, pts[i + 1][1] * cutAt, c, fl), e = v(t1, 0, mid, 0);
      B.t(a, b2, d); B.t(a, d, e);
    }
  }

  // ================= 1) شجرة أدغال =================
  RM.def('jungle_tree', { name: 'شجرة أدغال', nameEn: 'Jungle tree', group: 'jungle',
    schema: [
      { key: 'height', label: 'الطول', min: 8, max: 25, step: 0.5, def: 15, unit: 'م' },
      { key: 'layers', label: 'طبقات المظلة', min: 1, max: 3, step: 1, def: 2 },
      { key: 'vines', label: 'متسلقات متدلية', type: 'bool', def: true }
    ],
    presets: { 'عملاقة': { height: 22, layers: 3 }, 'بدون متسلقات': { vines: false } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), W = P('wood'), Lf = P('leaves'), H = p.height, k = H / 15, n = RM.sides(q, 7), det = q === 'high' ? 1 : 0;
      const t0 = C('jTrunk'), t1 = C('jTrunk2'), bend = [(rng() - 0.5) * 0.8 * k, 0, (rng() - 0.5) * 0.8 * k];
      const pt = t => [bend[0] * sin(t * PI), H * t, bend[2] * sin(t * PI)];
      for (let i = 0; i < 4; i++) LP.prism(W, pt(i / 4), pt((i + 1) / 4), lerp(0.75, 0.35, i / 4) * k, lerp(0.75, 0.35, (i + 1) / 4) * k, n, (e, kk) => kk % 2 ? t0 : t1, { noCaps: i > 0 && i < 3 });
      // جذور دعامية: زعانف مسطحة من الجذع للأرض
      for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + rng() * 0.4, d = [cos(a), 0, sin(a)], side = [-sin(a), 0, cos(a)], th = 0.09 * k;
        const top = [d[0] * 0.5 * k, 2.4 * k, d[2] * 0.5 * k], out = [d[0] * 2.3 * k, 0, d[2] * 2.3 * k], inn = [d[0] * 0.5 * k, 0, d[2] * 0.5 * k];
        for (const s of [1, -1]) LP.tri(W, V.madd(inn, side, s * th), V.madd(top, side, s * th), V.madd(out, side, s * th * 0.4), s > 0 ? t1 : t0, V.scale(side, s));
        LP.tri(W, V.madd(top, side, th), V.madd(top, side, -th), V.madd(out, side, 0), t0, V.add(d, [0, 1, 0])); }
      // فروع ومظلة طبقات: كتل مسطحة عريضة
      const cl = [];
      for (let L = 0; L < p.layers; L++) {
        const y = H * (0.62 + L * (0.38 / Math.max(1, p.layers - 1 || 1))) - (p.layers === 1 ? -H * 0.3 : 0), m = 4 + (L === p.layers - 1 ? 1 : 2);
        for (let i = 0; i < m; i++) { const a = i / m * PI * 2 + rng() * 0.6 + L, r = (L === p.layers - 1 ? 1.6 : 3.4) * k * (0.7 + rng() * 0.5), s0 = pt(Math.min(1, y / H - 0.05)), e = [s0[0] + cos(a) * r, Math.min(H, y) + rng() * 0.8 * k, s0[2] + sin(a) * r];
          LP.prism(W, s0, e, 0.22 * k, 0.08 * k, 5, t1); cl.push(e); }
      }
      cl.push(pt(1));
      for (const c of cl) { const r = (2.2 + rng() * 1.2) * k, c0 = C(LEAF[Math.floor(rng() * 4)]);
        RM.blob(Lf, [c[0], c[1] + 0.4 * k, c[2]], [r, r * 0.45, r], d => d[1] > 0.4 ? mixc(c0, [1, 1, 0.8], 0.12) : d[1] < -0.2 ? mixc(c0, [0.1, 0.15, 0.1], 0.25) : c0, rng, { detail: det + 1, jitter: 0.3, flat: 0.8, sway: 0.15 * k, phase: rng() * 6, flutter: 0.2 }); }
      // متسلقات متدلية من الفروع
      if (p.vines) { const Vn = P('grass'), vc = C('vine');
        for (let i = 0; i < Math.min(cl.length, q === 'low' ? 4 : 9); i++) { const c = cl[i], len = (2.5 + rng() * 4) * k, segs = 5, ph = rng() * 6; let prev = [c[0], c[1] - 0.2 * k, c[2]];
          for (let s = 1; s <= segs; s++) { const t = s / segs, nx = [c[0] + sin(t * 3 + ph) * 0.2 * k, c[1] - 0.2 * k - len * t, c[2] + cos(t * 2 + ph) * 0.2 * k];
            LP.prism(Vn, prev, nx, 0.035 * k, 0.03 * k, 4, vc, { sway: pt2 => 0.25 * Math.max(0, c[1] - pt2[1]) / len, phase: ph });
            if (s < segs) RM.blade(Vn, nx, V.add(nx, [(rng() - 0.5) * 0.7 * k, -0.15 * k, (rng() - 0.5) * 0.7 * k]), 0.3 * k, C(LEAF[s % 4]), { sway: 0.25 * t, phase: ph, flutter: 0.4 });
            prev = nx; } } }
      return RM.done('jungle_tree', P, { collider: { type: 'cylinder', radius: 0.8 * k, height: H } });
    } });

  // ================= 2) سرخس =================
  RM.def('palm_fern', { name: 'سرخس', nameEn: 'Fern', group: 'jungle',
    schema: [
      { key: 'fronds', label: 'السعف', min: 6, max: 18, step: 1, def: 11 },
      { key: 'length', label: 'طول السعفة', min: 0.6, max: 3, step: 0.1, def: 1.6, unit: 'م' }
    ],
    presets: { 'كبير': { fronds: 15, length: 2.6 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), G = P('leaves'), Ln = p.length, segs = q === 'low' ? 5 : 8;
      LP.ico(P('wood'), [0, 0.08, 0], [0.14, 0.12, 0.14], 0, () => C('jTrunk'));
      for (let f = 0; f < p.fronds; f++) {
        const a = f / p.fronds * PI * 2 + rng() * 0.3, up = 0.55 + rng() * 0.6, dir = [cos(a), 0, sin(a)], side = [-sin(a), 0, cos(a)], ph = rng() * 6, c0 = C(f % 2 ? 'fern' : 'jLeaf2');
        const at = t => [dir[0] * Ln * t, 0.1 + Ln * (up * t - 0.75 * t * t) * 0.9, dir[2] * Ln * t];
        for (let s = 0; s < segs; s++) { const t0 = s / segs, t1 = (s + 1) / segs, a0 = at(t0), a1 = at(t1);
          LP.prism(G, a0, a1, 0.012, 0.008, 3, mixc(c0, [0.2, 0.15, 0.1], 0.3), { sway: pt => 0.12 * t0, phase: ph });
          const w = 0.22 * Ln * sin((t0 + 0.1) * PI) * 0.8; for (const sd of [1, -1]) RM.blade(G, a0, V.add(V.add(a1, V.scale(side, sd * w)), [0, -0.05, 0]), 0.09 * Ln / segs * 3, AA.vary(c0, rng, 0.08), { sway: 0.14 * t1, phase: ph, flutter: 0.35 }); }
      }
      return RM.done('palm_fern', P, { collider: { type: 'none' } });
    } });

  // ================= 3) مونستيرا =================
  RM.def('monstera', { name: 'مونستيرا', nameEn: 'Monstera', group: 'jungle',
    schema: [
      { key: 'leaves', label: 'الأوراق', min: 3, max: 12, step: 1, def: 7 },
      { key: 'size', label: 'حجم الورقة', min: 0.3, max: 1.2, step: 0.05, def: 0.65, unit: 'م' }
    ],
    presets: { 'كبيرة': { leaves: 10, size: 1 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), G = P('leaves'), n = q === 'low' ? 7 : 11, S = p.size;
      for (let i = 0; i < p.leaves; i++) {
        const a = i / p.leaves * PI * 2 + rng() * 0.5, h = (0.5 + rng() * 0.7) * S * 1.6, d = [cos(a), 0, sin(a)], tip = [d[0] * S * 0.6, h, d[2] * S * 0.6], ph = rng() * 6, c0 = C(LEAF[i % 4]);
        LP.prism(G, [0, 0, 0], tip, 0.018, 0.012, 4, C('vine'), { sway: pt => 0.05 * pt[1] / h, phase: ph });
        const ldir = V.norm([d[0], -0.35, d[2]]), side = [-sin(a), 0, cos(a)];
        leaf(G, tip, ldir, side, S, S * 0.5, c0, { n, split: true, droop: 0.15, sway: 0.08, phase: ph });
      }
      return RM.done('monstera', P, { collider: { type: 'none' } });
    } });

  // ================= 4) خيزران =================
  RM.def('bamboo', { name: 'خيزران', nameEn: 'Bamboo', group: 'jungle',
    schema: [
      { key: 'stalks', label: 'العيدان', min: 3, max: 14, step: 1, def: 7 },
      { key: 'height', label: 'الطول', min: 3, max: 12, step: 0.5, def: 6, unit: 'م' }
    ],
    presets: { 'كثيف': { stalks: 12, height: 8 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), W = P('wood'), G = P('leaves'), n = RM.sides(q, 6), c0 = C('bamboo'), c1 = C('bamboo2');
      for (let s = 0; s < p.stalks; s++) {
        const a = rng() * PI * 2, d = Math.sqrt(rng()) * 0.6, base = [cos(a) * d, 0, sin(a) * d], H = p.height * (0.7 + rng() * 0.4), lean = [(rng() - 0.5) * 0.12 * H, 0, (rng() - 0.5) * 0.12 * H], r = 0.035 + rng() * 0.02, ph = rng() * 6, nodes = Math.round(H / 0.45);
        const at = t => [base[0] + lean[0] * t * t, H * t, base[2] + lean[2] * t * t], sw = pt => 0.18 * Math.pow(Math.max(0, pt[1]) / H, 2);
        for (let i = 0; i < nodes; i++) { const t0 = i / nodes, t1 = (i + 1) / nodes; LP.prism(W, at(t0), at(t1), r, r * 0.97, n, i % 2 ? c0 : mixc(c0, [1, 1, 0.85], 0.08), { noCaps: true, sway: sw, phase: ph });
          LP.prism(W, at(t1 - 0.004), at(t1 + 0.004), r * 1.15, r * 1.15, n, c1, { sway: sw, phase: ph });
          if (t0 > 0.55 && (i % 2 === 0)) { const st = at(t1), la = rng() * PI * 2; for (let l = 0; l < 3; l++) { const b = la + l * 0.5, len = 0.5 + rng() * 0.25; RM.blade(G, st, [st[0] + cos(b) * len, st[1] - 0.15, st[2] + sin(b) * len], 0.12, C(LEAF[(l + i) % 4]), { sway: sw(st) + 0.04, phase: ph, flutter: 0.4 }); } } }
      }
      return RM.done('bamboo', P, { collider: { type: 'cylinder', radius: 0.7, height: p.height } });
    } });

  // ================= 5) ستارة متسلقات =================
  RM.def('vines', { name: 'متسلقات', nameEn: 'Hanging vines', group: 'jungle',
    schema: [
      { key: 'width', label: 'العرض', min: 1.5, max: 8, step: 0.5, def: 4, unit: 'م' },
      { key: 'length', label: 'الطول', min: 1.5, max: 6, step: 0.25, def: 3.5, unit: 'م' },
      { key: 'density', label: 'الكثافة', min: 4, max: 20, step: 1, def: 10 }
    ],
    presets: { 'كثيفة': { density: 18 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), W = P('wood'), G = P('grass'), top = p.length + 0.3, w = p.width, vc = C('vine');
      LP.prism(W, [-w / 2 - 0.2, top, 0], [w / 2 + 0.2, top + 0.15, 0], 0.12, 0.1, RM.sides(q, 6), C('jTrunk')); // غصن أفقي تتدلى منه
      const n = q === 'low' ? Math.ceil(p.density * 0.6) : p.density;
      for (let i = 0; i < n; i++) { const x = -w / 2 + (i + rng() * 0.8) / n * w, len = p.length * (0.45 + rng() * 0.55), segs = 5, ph = rng() * 6; let prev = [x, top, 0];
        for (let s = 1; s <= segs; s++) { const t = s / segs, nx = [x + sin(t * 4 + ph) * 0.08, top - len * t, cos(t * 3 + ph) * 0.1];
          LP.prism(G, prev, nx, 0.022, 0.018, 4, vc, { sway: pt => 0.22 * (top - pt[1]) / p.length, phase: ph });
          for (const sd of [1, -1]) if (rng() < 0.75) RM.blade(G, nx, V.add(nx, [sd * (0.2 + rng() * 0.12), 0.08, (rng() - 0.5) * 0.2]), 0.16, C(LEAF[(s + i) % 4]), { sway: 0.22 * t, phase: ph, flutter: 0.5 });
          prev = nx; } }
      return RM.done('vines', P, { collider: { type: 'none' } });
    } });

  // ================= 6) ورد استوائي =================
  const TROP = { red: ['jFlowerRed'], pink: ['jFlowerPink'], yellow: ['jFlowerYellow'], purple: ['jFlowerPurple'], mixed: ['jFlowerRed', 'jFlowerPink', 'jFlowerYellow', 'jFlowerPurple'] };
  RM.def('jungle_flowers', { name: 'ورد استوائي', nameEn: 'Tropical flowers', group: 'jungle',
    schema: [
      RM.color('color', 'اللون', 'red', [['red', 'أحمر'], ['pink', 'وردي'], ['yellow', 'أصفر'], ['purple', 'بنفسجي'], ['mixed', 'منوّع']]),
      { key: 'count', label: 'عدد الزهور', min: 2, max: 10, step: 1, def: 5 }
    ],
    presets: { 'منوّع': { color: 'mixed', count: 8 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), G = P('leaves'), F = P('flower'), pal = TROP[p.color] || TROP.red;
      // أوراق عريضة في القاعدة
      for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + rng() * 0.4, ph = rng() * 6; leaf(G, [0, 0.05, 0], V.norm([cos(a), 0.9, sin(a)]), [-sin(a), 0, cos(a)], 0.55, 0.12, C(LEAF[i % 4]), { n: 4, droop: 0.4, sway: 0.06, phase: ph }); }
      for (let i = 0; i < p.count; i++) {
        const a = rng() * PI * 2, d = rng() * 0.3, hh = 0.45 + rng() * 0.35, top = [cos(a) * d, hh, sin(a) * d], ph = rng() * 6, fc = C(pal[Math.floor(rng() * pal.length)]);
        RM.blade(G, [cos(a) * d * 0.3, 0, sin(a) * d * 0.3], top, 0.03, C('vine'), { sway: 0.04, phase: ph });
        // خمس بتلات عريضة وعمود أصفر في الوسط (مثل الكركديه)
        for (let k = 0; k < 5; k++) { const b = k / 5 * PI * 2 + a, dir = V.norm([cos(b), 0.45, sin(b)]); leaf(F, top, dir, [-sin(b), 0, cos(b)], 0.11, 0.05, k % 2 ? fc : mixc(fc, [1, 1, 1], 0.12), { n: 3, sway: 0.05, phase: ph, flutter: 0.2 }); }
        LP.prism(F, top, V.add(top, [cos(a) * 0.04, 0.09, sin(a) * 0.04]), 0.008, 0.004, 3, C('jFlowerYellow'), { sway: () => 0.05, phase: ph });
      }
      return RM.done('jungle_flowers', P, { collider: { type: 'none' } });
    } });

  // ================= 7) جذع ساقط =================
  RM.def('log', { name: 'جذع ساقط', nameEn: 'Fallen log', group: 'jungle',
    schema: [
      { key: 'length', label: 'الطول', min: 1.5, max: 8, step: 0.25, def: 4, unit: 'م' },
      { key: 'radius', label: 'نصف القطر', min: 0.15, max: 0.8, step: 0.05, def: 0.35, unit: 'م' },
      { key: 'moss', label: 'طحالب وفطر', type: 'bool', def: true }
    ],
    presets: { 'جاف': { moss: false }, 'ضخم': { length: 7, radius: 0.7 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), W = P('wood'), L = p.length, r = p.radius, n = RM.sides(q, 8), c0 = C('jTrunk'), c1 = C('jTrunk2'), cut = C('#c9a77a');
      const segs = 4, at = t => [(t - 0.5) * L, r * 0.92 + sin(t * PI) * 0.05, sin(t * 2.3) * 0.15 * L / 4];
      for (let i = 0; i < segs; i++) LP.prism(W, at(i / segs), at((i + 1) / segs), r * (1 - i * 0.04), r * (1 - (i + 1) * 0.04), n, (e, k) => k % 2 ? c0 : c1, { noCaps: true });
      for (const [t, rr] of [[0, r], [1, r * (1 - segs * 0.04)]]) { const c = at(t), s = t ? 1 : -1; LP.prism(W, c, V.add(c, [s * 0.01, 0, 0]), rr, rr * 0.98, n, cut); LP.prism(W, V.add(c, [s * 0.011, 0, 0]), V.add(c, [s * 0.012, 0, 0]), rr * 0.6, rr * 0.55, n, mixc(cut, [0.4, 0.25, 0.15], 0.3)); }
      // جذع جانبي مكسور
      const bs = at(0.35); LP.prism(W, bs, V.add(bs, [0.3 * r, r * 1.3, 0.5 * r]), r * 0.3, r * 0.2, 5, c1);
      if (p.moss) { const M = P('leaves'), F = P('flower');
        for (let i = 0; i < 6; i++) { const c = at(0.1 + rng() * 0.8), mc = C(i % 2 ? 'jMoss' : 'jGrass2'); RM.blob(M, [c[0], c[1] + r * 0.75, c[2]], [r * (0.5 + rng() * 0.4), r * 0.3, r * 0.6], () => mc, rng, { detail: 0, jitter: 0.3, flat: 0.4 }); }
        for (let i = 0; i < 4; i++) { const c = at(0.2 + rng() * 0.6), side = rng() < 0.5 ? 1 : -1, b = [c[0], c[1] - r * 0.1, c[2] + side * r * 0.95];
          LP.prism(F, b, V.add(b, [0, 0.03, side * 0.04]), 0.015, 0.015, 4, C('flowerWhite')); LP.ico(F, V.add(b, [0, 0.04, side * 0.05]), [0.06, 0.025, 0.06], 0, d => d[1] > 0 ? C('#c8664a') : C('flowerWhite')); } }
      return RM.done('log', P, { collider: { type: 'capsule', radius: r, height: L, axis: 'x' } });
    } });

  // ================= 8) زنبق الماء =================
  RM.def('lily_pads', { name: 'زنبق الماء', nameEn: 'Lily pads', group: 'jungle',
    schema: [
      { key: 'count', label: 'الأوراق', min: 2, max: 14, step: 1, def: 6 },
      { key: 'flower', label: 'زهرة', type: 'bool', def: true }
    ],
    presets: { 'كثيرة': { count: 12 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), G = P('leaves'), n = q === 'low' ? 8 : 12;
      for (let i = 0; i < p.count; i++) { const a = rng() * PI * 2, d = Math.sqrt(rng()) * 1, c = [cos(a) * d, 0.012 + i * 0.001, sin(a) * d], r = 0.15 + rng() * 0.15, gap = rng() * PI * 2, c0 = C(LEAF[i % 4]), ph = rng() * 6;
        const ctr = G.v(c, mixc(c0, [0.2, 0.25, 0.1], 0.1), 0.01, ph, 0);
        for (let k = 0; k < n; k++) { const b0 = gap + 0.35 + k / n * (PI * 2 - 0.4), b1 = gap + 0.35 + (k + 1) / n * (PI * 2 - 0.4); const e0 = G.v([c[0] + cos(b0) * r, c[1], c[2] + sin(b0) * r], c0, 0.015, ph, 0.1), e1 = G.v([c[0] + cos(b1) * r, c[1], c[2] + sin(b1) * r], k % 2 ? c0 : mixc(c0, [1, 1, 0.8], 0.08), 0.015, ph, 0.1); G.t(ctr, e1, e0); } }
      if (p.flower) { const F = P('flower'), pc = C('jFlowerPink'), c = [0.1, 0.02, 0.05];
        for (let ring = 0; ring < 2; ring++) for (let k = 0; k < 6; k++) { const b = k / 6 * PI * 2 + ring * 0.5, len = ring ? 0.09 : 0.13; RM.blade(F, c, V.add(c, [cos(b) * len, 0.07 + ring * 0.04, sin(b) * len]), 0.06, ring ? mixc(pc, [1, 1, 1], 0.3) : pc, { sway: 0.01 }); }
        LP.ico(F, [c[0], 0.06, c[2]], 0.025, 0, () => C('jFlowerYellow')); }
      return RM.done('lily_pads', P, { collider: { type: 'none' }, onWater: true });
    } });
})(typeof window !== 'undefined' ? window : globalThis);

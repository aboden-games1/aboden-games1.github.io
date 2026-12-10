// Aboden Assets — ramla/rm-arabia-land.js — نبات الجزيرة وصخورها وعدة القنص بأسلوب «رملة ومرج»
// طلح، سدر، نخلة، عرفج، رمث، قصب، جلاميد جرانيت، حافة جبل رسوبي، حصى، بيت شعر صغير،
// وعدة القنص: بندقية بمنظار ومنقلة الصقر. نفس قواعد الحزمة: أوجه مسطحة وألوان ترابية دافئة،
// الأمام = +Z، الأصل على الأرض في المنتصف، الوحدة المتر، والأوراق فيها أوزان رياح والجذوع ثابتة.
(function (g) {
  'use strict';
  const AA = g.AA, RM = AA.ramla, LP = AA.lp, V = AA.v, mixc = AA.mixc, lerp = AA.lerp;
  const sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const C = n => RM.c(n);
  RM.GROUPS.arabia_land = 'نبات الجزيرة وعدة القنص';
  const light = (c, k) => mixc(c, [1, 0.96, 0.88], k == null ? 0.14 : k);
  const shade = (c, k) => mixc(c, [0.22, 0.13, 0.17], k == null ? 0.2 : k);
  // صندوق مائل بمحاور حرة (للبندقية والأعمدة): مركز + ثلاثة أنصاف محاور
  function obox(B, c, ex, ey, ez, col) {
    const P = (a, b, d) => [c[0] + ex[0] * a + ey[0] * b + ez[0] * d, c[1] + ex[1] * a + ey[1] * b + ez[1] * d, c[2] + ex[2] * a + ey[2] * b + ez[2] * d];
    const quad = (p0, p1, p2, p3, n, cc) => { LP.tri(B, p0, p1, p2, cc, n); LP.tri(B, p0, p2, p3, cc, n); };
    const ny = V.norm(ey), nx = V.norm(ex), nz = V.norm(ez), top = light(col, 0.1), bot = shade(col, 0.15);
    quad(P(-1, 1, -1), P(1, 1, -1), P(1, 1, 1), P(-1, 1, 1), ny, top);
    quad(P(-1, -1, -1), P(1, -1, -1), P(1, -1, 1), P(-1, -1, 1), V.scale(ny, -1), bot);
    quad(P(1, -1, -1), P(1, 1, -1), P(1, 1, 1), P(1, -1, 1), nx, col);
    quad(P(-1, -1, -1), P(-1, 1, -1), P(-1, 1, 1), P(-1, -1, 1), V.scale(nx, -1), col);
    quad(P(-1, -1, 1), P(1, -1, 1), P(1, 1, 1), P(-1, 1, 1), nz, col);
    quad(P(-1, -1, -1), P(1, -1, -1), P(1, 1, -1), P(-1, 1, -1), V.scale(nz, -1), shade(col, 0.08));
  }
  // صندوق بين نقطتين (عرض أفقي w وسماكة رأسية h)
  function beam(B, a, b, w, h, col) {
    const d = V.sub(b, a), L = V.len(d), ez = V.scale(V.norm(d), L / 2);
    let ex = V.cross([0, 1, 0], V.norm(d)); if (V.len(ex) < 1e-4) ex = [1, 0, 0]; ex = V.scale(V.norm(ex), w / 2);
    const ey = V.scale(V.norm(V.cross(V.norm(d), V.norm(ex))), h / 2);
    obox(B, V.scale(V.add(a, b), 0.5), ex, ey[1] < 0 ? V.scale(ey, -1) : ey, ez, col);
  }
  // يرجع أعلى ارتفاع لرؤوس البنّاء قرب نقطة (لحساب أماكن الجلوس)
  function topAt(B, x, z, r) { let y = -1e9; for (let i = 0; i < B.pos.length; i += 3) if (Math.hypot(B.pos[i] - x, B.pos[i + 2] - z) < r) y = Math.max(y, B.pos[i + 1]); return y; }

  // ================= 1) طلح / سمر =================
  // جذع داكن يتفرع على ارتفاع منخفض، وتاج مسطح عريض كالمظلة، وجهه السفلي أغمق
  const ACACIA = { olive: ['#7f8f52', '#71834a', '#8a9a5c'], dry: ['#a8a466', '#99955c', '#b5ae74'], green: ['#7f9a55', '#6e8a4a', '#93ab62'] };
  RM.def('acacia', { name: 'طلح', nameEn: 'Umbrella acacia (talh)', group: 'arabia_land',
    schema: [
      { key: 'height', label: 'الطول', min: 3, max: 9, step: 0.25, def: 5.5, unit: 'م' },
      { key: 'spread', label: 'عرض التاج', min: 0.8, max: 1.8, step: 0.05, def: 1.25, pct: true },
      RM.color('leaf', 'الأوراق', 'olive', [['olive', 'زيتوني'], ['dry', 'يابس مصفر'], ['green', 'أخضر']]),
      { key: 'branches', label: 'الأفرع', min: 2, max: 6, step: 1, def: 4 }
    ],
    presets: { 'سمرة صغيرة': { height: 3.5, spread: 1.1, branches: 3 }, 'طلحة عريضة': { height: 7.5, spread: 1.7, branches: 5 }, 'يابسة': { leaf: 'dry' } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), W = P('wood'), Lf = P('leaves'), H = p.height, n = RM.sides(q, 5), det = q === 'low' ? 0 : 1;
      const bark = C('bark'), bark2 = C('bark2'), pal = ACACIA[p.leaf] || ACACIA.olive;
      const fork = [(rng() - 0.5) * 0.3, H * (0.28 + rng() * 0.1), (rng() - 0.5) * 0.3], R = H * 0.42 * p.spread, crownY = H * 0.86;
      LP.prism(W, [0, 0, 0], fork, H * 0.045, H * 0.035, n, (e, k) => k % 2 ? bark : bark2);
      // أفرع تميل للخارج ثم تنثني للأعلى نحو قاعدة التاج
      const ends = [];
      for (let b = 0; b < p.branches; b++) {
        const a = b / p.branches * PI * 2 + rng() * 0.8, d = R * (0.45 + rng() * 0.3);
        const mid = [fork[0] + cos(a) * d * 0.55, lerp(fork[1], crownY, 0.5), fork[2] + sin(a) * d * 0.55], end = [cos(a) * d, crownY - H * 0.06, sin(a) * d];
        LP.prism(W, fork, mid, H * 0.03, H * 0.022, Math.max(4, n - 1), bark2, { noCaps: true });
        LP.prism(W, mid, end, H * 0.022, H * 0.01, Math.max(3, n - 2), bark);
        // غصين جانبي
        const tw = [mid[0] + cos(a + 1) * d * 0.4, crownY - H * 0.1, mid[2] + sin(a + 1) * d * 0.4];
        LP.prism(W, mid, tw, H * 0.012, H * 0.005, 3, bark);
        ends.push(end, tw);
      }
      // التاج: كتل مسطحة متداخلة على شكل قرص عريض، والقمة فاتحة
      const blobs = [], nb = q === 'low' ? 6 : 9;
      blobs.push([0, crownY, 0, R * 0.62]);
      for (let i = 0; i < nb; i++) { const a = i / nb * PI * 2 + rng() * 0.5, d = R * (0.45 + rng() * 0.35); blobs.push([cos(a) * d, crownY + (rng() - 0.5) * H * 0.04, sin(a) * d, R * (0.32 + rng() * 0.18)]); }
      const perches = [];
      blobs.forEach(([x, y, z, r], i) => {
        const c0 = AA.vary(C(pal[i % 3]), rng, 0.05), hy = Math.max(0.28, H * 0.055) + r * 0.1;
        RM.blob(Lf, [x, y, z], [r, hy, r * (0.85 + rng() * 0.3)], d => d[1] > 0.5 ? light(c0, 0.07) : d[1] < -0.25 ? shade(c0, 0.32) : c0, rng, { detail: det, jitter: 0.22, flat: 0.55, sway: 0.05 + H * 0.012, phase: rng() * 6, flutter: 0.3 });
        perches.push([x + (rng() - 0.5) * r * 0.5, y + hy * 0.9, z + (rng() - 0.5) * r * 0.5]);
      });
      // أطراف التاج (للطيور الصغيرة على الحافة)
      for (let i = 0; i < 4; i++) { const a = rng() * PI * 2, d = R * 0.95; perches.push([cos(a) * d, crownY + 0.05, sin(a) * d]); }
      return RM.done('acacia', P, { collider: { type: 'cylinder', radius: H * 0.05, height: H }, perches, canopy: { y: crownY, r: R } });
    } });

  // ================= 2) سدر =================
  RM.def('sidr', { name: 'سدرة', nameEn: 'Sidr (Ziziphus)', group: 'arabia_land',
    schema: [
      { key: 'height', label: 'الطول', min: 2.5, max: 9, step: 0.25, def: 5, unit: 'م' },
      { key: 'density', label: 'الكثافة', min: 6, max: 16, step: 1, def: 11 },
      { key: 'fruit', label: 'نبق', type: 'bool', def: true }
    ],
    presets: { 'سدرة كبيرة': { height: 8, density: 15 }, 'بدون نبق': { fruit: false } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), W = P('wood'), Lf = P('leaves'), Fr = P('flower'), H = p.height, n = RM.sides(q, 6), det = q === 'high' ? 2 : q === 'low' ? 0 : 1;
      const bark = C('#5a4238'), bark2 = C('#4a362e');
      // جذع قصير ملتوٍ بعدة سيقان
      const stems = 2 + Math.floor(rng() * 2), tops = [];
      for (let s = 0; s < stems; s++) { const a = s / stems * PI * 2 + rng(), top = [cos(a) * H * 0.12, H * 0.45, sin(a) * H * 0.12];
        LP.prism(W, [cos(a) * 0.1, 0, sin(a) * 0.1], [cos(a) * H * 0.06, H * 0.22, sin(a) * H * 0.06], H * 0.04, H * 0.032, n, (e, k) => k % 2 ? bark : bark2, { noCaps: true });
        LP.prism(W, [cos(a) * H * 0.06, H * 0.22, sin(a) * H * 0.06], top, H * 0.032, H * 0.018, n, bark); tops.push(top); }
      // تاج دائري كثيف من كتل صغيرة متراكبة
      const pal = ['#7f9455', '#6e8a4a', '#8ba05e', '#748e4e'], R = H * 0.42, cy = H * 0.66, perches = [];
      for (let i = 0; i < p.density; i++) {
        const u = rng() * 2 - 1, a = rng() * PI * 2, rr = Math.sqrt(1 - u * u), d = R * (0.35 + rng() * 0.45);
        const c = [cos(a) * rr * d, cy + u * R * 0.45, sin(a) * rr * d], r = R * (0.3 + rng() * 0.2), c0 = AA.vary(C(pal[i % 4]), rng, 0.05);
        RM.blob(Lf, c, [r, r * 0.8, r], dd => dd[1] > 0.4 ? light(c0, 0.15) : dd[1] < -0.3 ? shade(c0, 0.25) : c0, rng, { detail: det, jitter: 0.32, flat: 0.75, sway: 0.04 + H * 0.01, phase: rng() * 6, flutter: 0.35 });
        if (u > 0.1) perches.push([c[0], c[1] + r * 0.75, c[2]]);
        if (p.fruit && q !== 'low') for (let k = 0; k < 3; k++) { const fa = rng() * PI * 2, fu = rng() - 0.3; LP.ico(Fr, [c[0] + cos(fa) * r * 0.95, c[1] + fu * r * 0.7, c[2] + sin(fa) * r * 0.95], 0.045, 0, () => C(k % 2 ? '#d29a3e' : '#c47a34')); }
      }
      if (!perches.length) perches.push([0, cy + R * 0.6, 0]);
      perches.push([0, topAt(Lf, 0, 0, R * 0.4) - 0.05, 0]);
      return RM.done('sidr', P, { collider: { type: 'cylinder', radius: H * 0.08, height: H }, perches, canopy: { y: cy, r: R } });
    } });

  // ================= 3) نخلة =================
  // جذع بحلقات (قواعد الكرب)، سعف مقوّس بخوص على الجانبين، وسعف يابس تحت، وعذوق اختيارية
  RM.def('palm', { name: 'نخلة', nameEn: 'Date palm', group: 'arabia_land',
    schema: [
      { key: 'height', label: 'الطول', min: 4, max: 12, step: 0.25, def: 8, unit: 'م' },
      { key: 'fronds', label: 'السعف', min: 10, max: 26, step: 1, def: 18 },
      { key: 'lean', label: 'الميلان', min: 0, max: 0.25, step: 0.01, def: 0.06 },
      { key: 'dates', label: 'عذوق', type: 'bool', def: true },
      RM.color('ripe', 'لون التمر', 'orange', [['orange', 'برتقالي'], ['red', 'أحمر'], ['yellow', 'أصفر']])
    ],
    presets: { 'نخلة صغيرة': { height: 4.5, fronds: 14, dates: false }, 'نخلة طويلة مائلة': { height: 11, lean: 0.2 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), W = P('wood'), Lf = P('leaves'), Fr = P('flower'), H = p.height, n = RM.sides(q, 7);
      const ang = rng() * PI * 2, lx = sin(ang) * p.lean * H, lz = cos(ang) * p.lean * H;
      const at = t => [lx * t * t, H * t, lz * t * t];
      const segN = Math.min(q === 'low' ? 12 : q === 'high' ? 36 : 24, Math.round(H / 0.32)), tc = [C('#8a6a4a'), C('#7a5c40'), C('#96764f')];
      for (let i = 0; i < segN; i++) { const t0 = i / segN, t1 = (i + 1) / segN, r = lerp(0.24, 0.17, t0) * (H / 8) ** 0.4;
        LP.prism(W, at(t0), at(t1), r * 1.12, r * 0.9, n, (e, k) => tc[(i + (k % 2)) % 3], { noCaps: i > 0 && i < segN - 1 }); }
      const top = at(1), crown = V.add(top, [0, 0.1, 0]);
      LP.ico(W, crown, [0.3, 0.35, 0.3].map(v => v * (H / 8) ** 0.4), 0, () => C('#7d6a3e'));
      const segs = q === 'low' ? 5 : q === 'high' ? 10 : 8, live = ['#8a9a58', '#97a462', '#7f9050'], dead = ['#a88a5a', '#9a7c50'];
      const Lfr = 2.6 * (H / 8) ** 0.35;
      for (let f = 0; f < p.fronds; f++) {
        const a = f * 2.39996 + rng() * 0.2, lower = f < p.fronds * 0.22, up = lower ? -0.55 - rng() * 0.3 : 0.15 + (f / p.fronds) * 0.75 + rng() * 0.15;
        const dir = [cos(a), 0, sin(a)], side = [-sin(a), 0, cos(a)], ph = rng() * 6, c0 = C(lower ? dead[f % 2] : live[f % 3]), Lf2 = Lfr * (lower ? 0.85 : 0.9 + rng() * 0.25);
        const ptAt = t => V.add(crown, [dir[0] * Lf2 * t, Lf2 * (up * t - (lower ? 0.15 : 0.55) * t * t), dir[2] * Lf2 * t]);
        for (let s = 0; s < segs; s++) {
          const t0 = s / segs, t1 = (s + 1) / segs, a0 = ptAt(t0), a1 = ptAt(t1), sw = lower ? 0.02 : 0.16;
          LP.prism(Lf, a0, a1, 0.03 * (1 - t0) + 0.008, 0.03 * (1 - t1) + 0.006, 3, shade(c0, 0.2), { noCaps: true, sway: () => sw * t1, phase: ph });
          if (t0 < 0.12) continue;
          const w = Lf2 * 0.3 * sin(Math.min(1, t0 + 0.15) * PI) + 0.05, droop = lower ? -0.05 : -0.22, subs = q === 'low' ? 1 : 2;
          for (let k = 0; k < subs; k++) { const b0 = [lerp(a0[0], a1[0], k / subs), lerp(a0[1], a1[1], k / subs), lerp(a0[2], a1[2], k / subs)], fw = V.norm(V.sub(a1, a0));
            for (const sd of [1, -1]) RM.blade(Lf, b0, V.add(V.madd(b0, fw, w * 0.55), [side[0] * sd * w, droop * w, side[2] * sd * w]), Lf2 / segs * 0.32, AA.vary(c0, rng, 0.08), { sway: sw * t1 + 0.02, phase: ph, flutter: 0.45 }); }
        }
      }
      if (p.dates) {
        const dc = { orange: ['#d0823a', '#c06e30'], red: ['#a8402c', '#8c3424'], yellow: ['#e0b448', '#d2a03a'] }[p.ripe] || ['#d0823a', '#c06e30'], nb = 3 + Math.floor(rng() * 3);
        for (let b = 0; b < nb; b++) { const a = b / nb * PI * 2 + rng() * 0.5, st = V.add(crown, [cos(a) * 0.3, -0.05, sin(a) * 0.3]), hang = V.add(crown, [cos(a) * 0.75, -0.75, sin(a) * 0.75]);
          LP.prism(Fr, st, hang, 0.025, 0.02, 3, C('#c9a24a'));
          const k = q === 'low' ? 5 : 11; for (let i = 0; i < k; i++) LP.ico(Fr, V.add(hang, [(rng() - 0.5) * 0.32, -rng() * 0.45, (rng() - 0.5) * 0.32]), 0.06 + rng() * 0.02, 0, () => C(dc[i % 2])); }
      }
      return RM.done('palm', P, { collider: { type: 'cylinder', radius: 0.25, height: H }, crown: top });
    } });

  // ================= 4) عرفج ورمث =================
  RM.def('arfaj', { name: 'عرفج', nameEn: 'Arfaj shrub', group: 'arabia_land',
    schema: [{ key: 'size', label: 'المقاس', min: 0.3, max: 1.4, step: 0.05, def: 0.75, unit: 'م' }, { key: 'bloom', label: 'زهر أصفر', type: 'bool', def: false }],
    presets: { 'مزهر بعد المطر': { bloom: true, size: 0.9 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), Lf = P('leaves'), Tw = P('wood'), S = p.size, pal = ['#a39f5e', '#949152', '#aeaa68'];
      // عيدان رفيعة تخرج من المركز
      const tw = q === 'low' ? 6 : 12;
      for (let i = 0; i < tw; i++) { const a = rng() * PI * 2, e = [cos(a) * S * 0.45, S * (0.5 + rng() * 0.4), sin(a) * S * 0.45]; LP.prism(Tw, [0, 0, 0], e, 0.012, 0.004, 3, C('#8a6e4a')); }
      const nb = q === 'low' ? 5 : 9, Fl = P('flower');
      for (let i = 0; i < nb; i++) { const a = rng() * PI * 2, d = Math.sqrt(rng()) * S * 0.32, r = S * (0.16 + rng() * 0.1), c0 = AA.vary(C(pal[i % 3]), rng, 0.05), c = [cos(a) * d, S * (0.2 + rng() * 0.35) + r * 0.3, sin(a) * d];
        RM.blob(Lf, c, r, dd => dd[1] > 0.45 ? light(c0, 0.1) : dd[1] < -0.3 ? shade(c0, 0.3) : c0, rng, { detail: q === 'low' ? 0 : 1, jitter: 0.35, flat: 0.7, sway: 0.03, phase: rng() * 6, flutter: 0.3 });
        if (p.bloom) for (let k = 0; k < 4; k++) { const fa = rng() * PI * 2; LP.ico(Fl, [c[0] + cos(fa) * r * 0.8, c[1] + r * (0.3 + rng() * 0.5), c[2] + sin(fa) * r * 0.8], S * 0.035, 0, () => C(k % 2 ? '#e8c24a' : '#f0d060')); } }
      return RM.done('arfaj', P, { collider: { type: 'none' } });
    } });
  RM.def('rimth', { name: 'رمث', nameEn: 'Rimth saltbush', group: 'arabia_land',
    schema: [{ key: 'size', label: 'المقاس', min: 0.4, max: 2, step: 0.05, def: 1, unit: 'م' }],
    presets: { 'رمث عريض': { size: 1.7 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), Lf = P('leaves'), S = p.size, pal = ['#8a9672', '#7b8866', '#94a07c'], nb = q === 'low' ? 3 : 6;
      for (let i = 0; i < nb; i++) { const r = S * (0.22 + rng() * 0.14), c0 = AA.vary(C(pal[i % 3]), rng, 0.05), a = rng() * PI * 2, d = rng() * S * 0.35, c = [cos(a) * d, r * 0.45, sin(a) * d];
        RM.blob(Lf, c, [r, r * 0.6, r], dd => dd[1] > 0.5 ? light(c0, 0.06) : dd[1] < -0.2 ? shade(c0, 0.22) : c0, rng, { detail: q === 'low' ? 0 : 1, jitter: 0.3, flat: 0.5, sway: 0.02, phase: rng() * 6, flutter: 0.2 }); }
      return RM.done('rimth', P, { collider: { type: 'none' } });
    } });

  // ================= 5) قصب =================
  RM.def('reeds', { name: 'قصب', nameEn: 'Reeds', group: 'arabia_land',
    schema: [{ key: 'height', label: 'الطول', min: 0.6, max: 2.8, step: 0.1, def: 1.6, unit: 'م' }, { key: 'stems', label: 'العيدان', min: 8, max: 40, step: 1, def: 22 }, { key: 'heads', label: 'رؤوس بنية', type: 'bool', def: true }],
    presets: { 'قصب طويل': { height: 2.5, stems: 32 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), G = P('grass'), Hd = P('flower'), n = q === 'low' ? Math.ceil(p.stems * 0.5) : p.stems, pal = ['#8f9a4a', '#a8b25e', '#7d8a40'];
      for (let i = 0; i < n; i++) {
        const a = rng() * PI * 2, d = Math.sqrt(rng()) * 0.45, b = [cos(a) * d, 0, sin(a) * d], hh = p.height * (0.6 + rng() * 0.45), lean = 0.08 + rng() * 0.12;
        const tip = [b[0] + cos(a) * hh * lean, hh, b[2] + sin(a) * hh * lean], ph = rng() * 6, c0 = AA.vary(C(pal[i % 3]), rng, 0.06);
        RM.blade(G, b, tip, 0.035, c0, { sway: 0.12 * hh, phase: ph, flutter: 0.3 });
        if (i % 3 === 0) RM.blade(G, b, [b[0] - sin(a) * hh * 0.3, hh * 0.65, b[2] + cos(a) * hh * 0.3], 0.05, light(c0, 0.08), { sway: 0.08 * hh, phase: ph, flutter: 0.4 });
        if (p.heads && i % 4 === 1) { const h0 = V.lerp ? V.lerp(b, tip, 0.82) : [lerp(b[0], tip[0], 0.82), lerp(b[1], tip[1], 0.82), lerp(b[2], tip[2], 0.82)];
          LP.prism(Hd, h0, [lerp(b[0], tip[0], 0.95), lerp(b[1], tip[1], 0.95), lerp(b[2], tip[2], 0.95)], 0.03, 0.026, 5, C('#6b4a32'), { sway: () => 0.11 * hh, phase: ph }); }
      }
      return RM.done('reeds', P, { collider: { type: 'none' } });
    } });

  // ================= 6) جلمود جرانيت =================
  // جرانيت وردي رمادي مدوّر مثل جبال الحجاز ونجد. meta.top = ارتفاع سطح شبه مسطح يجلس عليه الوبر
  const GRANITE = ['#c09a8a', '#b08a7c', '#a87f74', '#b8968a'];
  RM.def('boulder', { name: 'جلمود جرانيت', nameEn: 'Granite boulder', group: 'arabia_land',
    schema: [
      { key: 'size', label: 'المقاس', min: 0.5, max: 8, step: 0.1, def: 2.5, unit: 'م' },
      RM.color('kind', 'الشكل', 'single', [['single', 'جلمود'], ['stack', 'جلاميد متراكبة'], ['pile', 'كومة']]),
      RM.color('tone', 'اللون', 'pink', [['pink', 'وردي رمادي'], ['grey', 'رمادي'], ['dark', 'بركاني داكن']])
    ],
    presets: { 'متراكبة': { kind: 'stack', size: 4 }, 'كومة كبيرة': { kind: 'pile', size: 6 }, 'حرّة سوداء': { tone: 'dark', kind: 'pile', size: 3 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), B = P('stone'), S = p.size, det = q === 'high' ? 2 : q === 'low' ? 0 : 1;
      const pal = p.tone === 'grey' ? ['#a8a29a', '#9a948c', '#b2aca2', '#8e8880'] : p.tone === 'dark' ? ['#5a4c4a', '#4a3e3c', '#66564f', '#53463f'] : GRANITE;
      // حجر واحد: كرة مدوّرة بتشويش قليل، قمة مسطحة قليلاً وقاعدة مدفونة
      const stone = (c0p, r, sy) => {
        const ry = r * sy, c = [c0p[0], c0p[1] != null ? c0p[1] : ry - Math.min(0.32 * ry, 0.4), c0p[2]];
        const c0 = AA.vary(C(pal[Math.floor(rng() * pal.length)]), rng, 0.04), seed = rng() * 100;
        const h = d => { const s = Math.sin(d[0] * 12.9898 + d[1] * 78.233 + d[2] * 37.719 + seed) * 43758.5453; return s - Math.floor(s); };
        LP.ico(B, c, [r * (0.95 + rng() * 0.2), r * sy, r * (0.85 + rng() * 0.25)], det, d => d[1] > 0.55 ? light(c0, 0.2) : d[1] < -0.15 ? shade(c0, 0.22) : (h(d) > 0.8 ? shade(c0, 0.08) : c0),
          { shape: d => { const k = 1 + (h(d) - 0.5) * 0.22; return [d[0] * k, Math.min(d[1], 0.72) * k, d[2] * k]; } });
        return c[1] + r * sy * 0.72;
      };
      let top = 0;
      if (p.kind === 'single') { const r = S / 2; top = stone([0, null, 0], r, 0.7 + rng() * 0.2); }
      else if (p.kind === 'stack') {
        const r1 = S * 0.42, t1 = stone([0, null, 0], r1, 0.65);
        stone([r1 * 1.15, null, (rng() - 0.5) * r1], r1 * 0.6, 0.7);
        const r2 = S * 0.27; top = stone([(rng() - 0.5) * r1 * 0.4, t1 + r2 * 0.45, (rng() - 0.5) * r1 * 0.4], r2, 0.72);
      } else {
        const big = S * 0.36; top = stone([0, null, 0], big, 0.7);
        const k = q === 'low' ? 5 : 9;
        for (let i = 0; i < k; i++) { const a = i / k * PI * 2 + rng() * 0.5, d = S * (0.35 + rng() * 0.25), r = S * (0.1 + rng() * 0.14); stone([cos(a) * d, null, sin(a) * d], r, 0.75); }
      }
      return RM.done('boulder', P, { collider: { type: 'sphere', radius: S / 2 }, top });
    } });

  // ================= 7) حافة جبل رسوبي =================
  // طبقات حجر رملي أفقية، كل طبقة متراجعة قليلاً، قمة فاتحة وكومة ركام عند القاعدة. تُصف بجانب بعضها لتصنع سلسلة جبلية
  RM.def('cliff', { name: 'حافة جبل', nameEn: 'Sandstone escarpment', group: 'arabia_land',
    schema: [
      { key: 'width', label: 'العرض', min: 8, max: 25, step: 0.5, def: 14, unit: 'م' },
      { key: 'height', label: 'الارتفاع', min: 4, max: 15, step: 0.5, def: 8, unit: 'م' },
      { key: 'depth', label: 'العمق', min: 4, max: 12, step: 0.5, def: 6, unit: 'م' },
      RM.color('tone', 'اللون', 'sand', [['sand', 'رملي (طويق)'], ['red', 'أحمر'], ['pink', 'جرانيت وردي']])
    ],
    presets: { 'جرف عالي': { height: 14, width: 18 }, 'أحمر': { tone: 'red' } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), B = P('stone'), Wd = p.width, Ht = p.height, Dp = p.depth, det = q === 'low' ? 0 : 1;
      const pal = { sand: ['#c79a6e', '#b5875e', '#d1a77a', '#bf9066'], red: ['#b46a4e', '#a05a42', '#c27a5a', '#ad6448'], pink: GRANITE }[p.tone] || ['#c79a6e', '#b5875e', '#d1a77a', '#bf9066'];
      const layers = Math.max(3, Math.round(Ht / 1.7)), lh = Ht / layers;
      for (let L = 0; L < layers; L++) {
        const y = L * lh + lh * 0.5, back = L * Dp * 0.06, wL = Wd * (1 - L * 0.04), nb = Math.max(2, Math.ceil(wL / (q === 'low' ? 5 : 3.2))), c0 = C(pal[L % pal.length]);
        for (let i = 0; i < nb; i++) {
          const x = -wL / 2 + (i + 0.5) * wL / nb + (rng() - 0.5) * 0.6, rx = wL / nb * 0.68, rz = Dp * 0.5 * (0.85 + rng() * 0.2);
          RM.blob(B, [x, y, -back + (rng() - 0.5) * 0.3], [rx, lh * 0.62, rz], d => d[1] > 0.5 ? light(c0, L === layers - 1 ? 0.3 : 0.16) : d[1] < -0.35 ? shade(c0, 0.3) : (d[2] > 0.3 ? c0 : shade(c0, 0.06)), rng, { detail: det, jitter: 0.18, flat: 1 });
        }
      }
      // ركام عند القاعدة من الأمام
      const k = q === 'low' ? 4 : 9;
      for (let i = 0; i < k; i++) { const r = 0.35 + rng() * 0.8, c0 = C(pal[i % pal.length]); RM.blob(B, [(rng() - 0.5) * Wd * 0.9, r * 0.4, Dp * 0.45 + rng() * 1.5], r, d => d[1] > 0.4 ? light(c0) : c0, rng, { detail: 0, jitter: 0.4, flat: 0.6 }); }
      return RM.done('cliff', P, { collider: { type: 'box', size: [Wd, Ht, Dp], center: [0, Ht / 2, 0] }, top: Ht });
    } });

  // ================= 8) حصى =================
  RM.def('gravel', { name: 'حصى', nameEn: 'Gravel patch', group: 'arabia_land',
    schema: [
      { key: 'radius', label: 'نصف القطر', min: 2, max: 6, step: 0.25, def: 3.5, unit: 'م' },
      { key: 'density', label: 'الكثافة', min: 0.3, max: 1.5, step: 0.05, def: 0.8, pct: true },
      RM.color('tone', 'اللون', 'mixed', [['mixed', 'مخلوط'], ['dark', 'أسود (حرّة)'], ['light', 'فاتح']])
    ],
    presets: { 'حصى الحرّة': { tone: 'dark', density: 1.2 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), B = P('stone'), R = p.radius;
      const pal = { mixed: ['#9a7c66', '#b5967c', '#7d6a5c', '#c4a888', '#a8807a'], dark: ['#4a3e3c', '#5a4c48', '#3e3432', '#66564f'], light: ['#cdbcae', '#bfae9f', '#d8c8b4'] }[p.tone] || ['#9a7c66'];
      const n = Math.min(q === 'low' ? 50 : 150, Math.round(R * R * 6 * p.density));
      for (let i = 0; i < n; i++) { const a = rng() * PI * 2, d = R * Math.sqrt(rng()), r = 0.06 + rng() * rng() * 0.22, c0 = C(pal[i % pal.length]);
        LP.ico(B, [cos(a) * d, r * 0.3, sin(a) * d], [r * (1 + rng() * 0.4), r * 0.55, r], 0, dd => dd[1] > 0.3 ? light(c0, 0.15) : c0); }
      return RM.done('gravel', P, { collider: { type: 'none' } });
    } });

  // ================= 9) بيت شعر صغير =================
  // سقف شعر ماعز أسود بخطوط فاتحة، مشدود على ثلاثة أعمدة بالوسط وأعمدة أقصر على الأطراف، رواق خلفي، وحبال وأوتاد وبساط
  RM.def('tent', { name: 'بيت شعر', nameEn: 'Bedouin hair tent', group: 'arabia_land',
    schema: [
      { key: 'length', label: 'الطول', min: 4, max: 10, step: 0.5, def: 6, unit: 'م' },
      { key: 'depth', label: 'العمق', min: 3, max: 6, step: 0.25, def: 4, unit: 'م' },
      { key: 'rug', label: 'بساط', type: 'bool', def: true }
    ],
    presets: { 'بيت كبير': { length: 9, depth: 5 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), Cl = P('cloth'), Wd = P('wood'), Rp = P('flower'), Lx = p.length, Dz = p.depth, hx = Lx / 2, hz = Dz / 2;
      const ridgeH = 2.1, edgeH = 1.25, poles = [-hx * 0.62, 0, hx * 0.62], nX = q === 'low' ? 12 : 24, nZ = q === 'low' ? 6 : 10;
      // ارتفاع السقف: أعلى على خط الأعمدة الوسطى ويرتخي بين الأعمدة
      const roofY = (x, z) => { const ridge = lerp(ridgeH, edgeH, Math.min(1, Math.abs(z) / hz)); let sag = 1; for (const px of poles) sag = Math.min(sag, Math.abs(x - px) / (hx * 0.62)); return ridge - 0.28 * sag * sag * (1 - Math.abs(z) / hz * 0.5) - 0.12 * (Math.abs(x) / hx) ** 3; };
      const black = C('#2e2622'), stripe = C('#4a3e36'), stripe2 = C('#5c4e42'), grid = [];
      for (let j = 0; j <= nZ; j++) for (let i = 0; i <= nX; i++) { const x = -hx + i / nX * Lx, z = -hz + j / nZ * Dz; grid.push([x, roofY(x, z), z]); }
      const G = (i, j) => grid[j * (nX + 1) + i];
      for (let j = 0; j < nZ; j++) for (let i = 0; i < nX; i++) { const col = j % 3 === 1 ? (i % 2 ? stripe : stripe2) : black, a = G(i, j), b = G(i + 1, j), c = G(i + 1, j + 1), d = G(i, j + 1);
        LP.tri(Cl, a, d, c, col, [0, 1, 0]); LP.tri(Cl, a, c, b, col, [0, 1, 0]); }
      // الجدار الخلفي (الرواق) من حافة السقف إلى الأرض
      for (let i = 0; i < nX; i++) { const a = G(i, 0), b = G(i + 1, 0), a0 = [a[0], 0, a[2] - 0.35], b0 = [b[0], 0, b[2] - 0.35], col = i % 4 === 0 ? stripe : black;
        LP.tri(Cl, a, b, b0, col, [0, 0, -1]); LP.tri(Cl, a, b0, a0, col, [0, 0, -1]); }
      // جوانب مغلقة نصف إغلاق
      for (const sx of [-1, 1]) for (let j = 0; j < nZ / 2; j++) { const a = G(sx < 0 ? 0 : nX, j), b = G(sx < 0 ? 0 : nX, j + 1), a0 = [a[0] + sx * 0.3, 0, a[2]], b0 = [b[0] + sx * 0.3, 0, b[2]];
        LP.tri(Cl, a, b, b0, black, [sx, 0, 0]); LP.tri(Cl, a, b0, a0, black, [sx, 0, 0]); }
      // الأعمدة والحبال والأوتاد
      const pc = C('#8a6a4a'), rope = C('rope');
      for (const px of poles) LP.prism(Wd, [px, 0, 0], [px, roofY(px, 0) + 0.05, 0], 0.045, 0.035, 5, pc);
      for (const px of [-hx * 0.95, hx * 0.95]) for (const pz of [hz * 0.95]) LP.prism(Wd, [px, 0, pz], [px, roofY(px, pz), pz], 0.035, 0.03, 5, pc);
      for (const px of [-hx, -hx * 0.33, hx * 0.33, hx]) for (const sz of [-1, 1]) {
        const a = [px * 0.98, roofY(px * 0.98, sz * hz * 0.98), sz * hz * 0.98], st = [px * 1.05, 0.05, sz * (hz + 1.6)];
        LP.prism(Rp, a, st, 0.012, 0.012, 3, rope); LP.prism(Wd, [st[0], -0.05, st[2]], [st[0], 0.25, st[2]], 0.03, 0.02, 4, C('#6e5a4c'));
      }
      if (p.rug) { const rug = P('cloth'), red = C('#9a3a2e'), dk = C('#5a2420'), wht = C('#e6d6b8'), bands = 8;
        for (let i = 0; i < bands; i++) { const x0 = -hx * 0.7 + i / bands * hx * 1.4, x1 = x0 + hx * 1.4 / bands, col = i % 4 === 1 ? wht : i % 2 ? dk : red;
          LP.tri(rug, [x0, 0.02, -hz * 0.6], [x0, 0.02, hz * 0.5], [x1, 0.02, hz * 0.5], col, [0, 1, 0]); LP.tri(rug, [x0, 0.02, -hz * 0.6], [x1, 0.02, hz * 0.5], [x1, 0.02, -hz * 0.6], col, [0, 1, 0]); }
        // مساند
        for (let i = 0; i < 3; i++) LP.prism(P('cloth'), [-hx * 0.5 + i * hx * 0.5 - 0.35, 0.18, -hz * 0.55], [-hx * 0.5 + i * hx * 0.5 + 0.35, 0.18, -hz * 0.55], 0.16, 0.16, 6, C(i % 2 ? '#c8664a' : '#7a2e26'));
      }
      return RM.done('tent', P, { collider: { type: 'box', size: [Lx, ridgeH, Dz], center: [0, ridgeH / 2, 0] }, door: [0, 0, hz] });
    } });

  // ================= 10) بندقية صيد بمنظار =================
  // بندقية ترباس بأخمص خشب. الأصل عند القبضة، والسبطانة للأمام +Z. meta.muzzle فوهة السبطانة، meta.scope نقطة العين خلف المنظار
  RM.def('rifle', { name: 'بندقية صيد', nameEn: 'Hunting rifle with scope', group: 'arabia_land',
    schema: [
      RM.color('wood', 'الخشب', 'walnut', [['walnut', 'جوز'], ['light', 'فاتح'], ['black', 'أسود صناعي']]),
      { key: 'scope', label: 'منظار', type: 'bool', def: true },
      { key: 'sling', label: 'حزام', type: 'bool', def: true }
    ],
    presets: { 'خشب فاتح': { wood: 'light' }, 'بدون منظار': { scope: false } },
    generate: (p, q) => {
      const P = RM.parts(), Wd = P('wood'), M = P('metal'), Dk = P('dark'), n = RM.sides(q, 8);
      const wood = C({ walnut: '#7a4a2a', light: '#a8774a', black: '#2e2c2a' }[p.wood] || '#7a4a2a'), wood2 = shade(wood, 0.15), steel = C('#2c2c30'), steel2 = C('#3c3c42');
      const by = 0.065; // ارتفاع محور السبطانة فوق القبضة
      // السبطانة والجسم
      LP.prism(M, [0, by, 0.2], [0, by, 0.72], 0.012, 0.009, n, steel);
      LP.prism(M, [0, by, 0.69], [0, by, 0.725], 0.013, 0.013, n, steel2);
      LP.prism(M, [0, by, -0.06], [0, by, 0.2], 0.02, 0.018, n, steel2);
      // الترباس ومقبضه على اليمين
      LP.prism(M, [0.018, by + 0.006, 0.02], [0.06, by - 0.02, 0.0], 0.006, 0.005, 4, steel);
      LP.ico(M, [0.064, by - 0.024, -0.002], 0.012, 0, () => steel2);
      // الأخمص: مقدمة تحت السبطانة، قبضة، وكعب ينزل للخلف
      beam(Wd, [0, by - 0.022, 0.05], [0, by - 0.02, 0.48], 0.042, 0.04, wood);
      beam(Wd, [0, by - 0.03, 0.08], [0, by - 0.035, -0.06], 0.04, 0.05, wood);
      beam(Wd, [0, by - 0.035, -0.05], [0, -0.035, 0.005], 0.034, 0.05, wood2); // القبضة
      beam(Wd, [0, by - 0.03, -0.06], [0, by - 0.05, -0.38], 0.04, 0.06, wood);
      beam(Wd, [0, by - 0.085, -0.04], [0, by - 0.12, -0.38], 0.038, 0.07, wood2);
      beam(Dk, [0, by - 0.07, -0.385], [0, by - 0.07, -0.4], 0.042, 0.13, C('#1e1a18')); // لبادة الكعب
      // الزناد وواقيه
      LP.prism(M, [0, by - 0.045, 0.03], [0, by - 0.075, 0.025], 0.004, 0.004, 3, steel);
      LP.prism(M, [0, by - 0.05, 0.075], [0, by - 0.09, 0.04], 0.004, 0.004, 3, steel2);
      LP.prism(M, [0, by - 0.09, 0.04], [0, by - 0.085, -0.01], 0.004, 0.004, 3, steel2);
      LP.prism(M, [0, by - 0.085, -0.01], [0, by - 0.05, -0.015], 0.004, 0.004, 3, steel2);
      let scope = [0, by + 0.012, -0.2];
      if (p.scope) {
        const sy = by + 0.05;
        LP.prism(Dk, [0, sy, -0.04], [0, sy, 0.24], 0.015, 0.015, n, steel);
        LP.prism(Dk, [0, sy, 0.22], [0, sy, 0.3], 0.017, 0.024, n, steel); // عدسة أمامية أعرض
        LP.prism(Dk, [0, sy, -0.1], [0, sy, -0.04], 0.02, 0.016, n, steel);
        LP.prism(Dk, [0, sy + 0.015, 0.09], [0, sy + 0.028, 0.09], 0.008, 0.008, 6, steel2); // مقبض الضبط
        LP.prism(Dk, [0.015, sy, 0.09], [0.028, sy, 0.09], 0.008, 0.008, 6, steel2);
        const lens = P('eyes'); LP.prism(lens, [0, sy, 0.3], [0, sy, 0.302], 0.022, 0.022, n, C('#3a5a6a')); LP.prism(lens, [0, sy, -0.102], [0, sy, -0.1], 0.017, 0.017, n, C('#2a3a44'));
        for (const z of [0.0, 0.16]) beam(M, [0, by + 0.018, z], [0, sy - 0.012, z], 0.016, 0.02, steel2);
        scope = [0, sy, -0.18];
      } else { LP.prism(M, [0, by + 0.012, 0.69], [0, by + 0.024, 0.69], 0.003, 0.002, 3, steel2); }
      if (p.sling) { const s = P('cloth'), c0 = C('#5a3a24'), pts = [[0, by - 0.045, 0.42]]; for (let i = 1; i <= 6; i++) { const t = i / 6; pts.push([0.025, by - 0.05 - sin(t * PI) * 0.14, lerp(0.42, -0.3, t)]); }
        for (let i = 0; i < pts.length - 1; i++) beam(s, pts[i], pts[i + 1], 0.024, 0.004, c0); }
      return RM.done('rifle', P, { collider: { type: 'box', size: [0.06, 0.2, 1.12], center: [0, 0.03, 0.17] }, muzzle: [0, by, 0.725], scope, grip: [0, 0, 0], length: 1.12 });
    } });

  // ================= 11) منقلة الصقر =================
  // قفاز جلد على الساعد (الساعد للخلف -Z)، القبضة للأمام، وكم ثوب أبيض. meta.perch مكان رجلي الصقر فوق القبضة
  RM.def('glove', { name: 'منقلة الصقر', nameEn: 'Falconry glove', group: 'arabia_land',
    schema: [
      RM.color('leather', 'الجلد', 'brown', [['brown', 'بني'], ['tan', 'فاتح'], ['black', 'أسود']]),
      RM.color('trim', 'التطريز', 'gold', [['gold', 'ذهبي'], ['red', 'أحمر'], ['green', 'أخضر']]),
      { key: 'sleeve', label: 'كم الثوب', type: 'bool', def: true }
    ],
    presets: { 'منقلة سوداء': { leather: 'black', trim: 'red' } },
    generate: (p, q) => {
      const P = RM.parts(), L = P('cloth'), Tr = P('flower'), n = RM.sides(q, 9);
      const lc = C({ brown: '#8a5a34', tan: '#b5875a', black: '#2e2622' }[p.leather] || '#8a5a34'), tc = C({ gold: '#c9a24a', red: '#b0402e', green: '#4a7a46' }[p.trim] || '#c9a24a');
      // الكم الجلدي الطويل
      LP.prism(L, [0, 0, 0.0], [0, 0, -0.28], 0.048, 0.062, n, (e, k) => k % 2 ? lc : shade(lc, 0.08));
      LP.prism(Tr, [0, 0, -0.2], [0, 0, -0.24], 0.064, 0.065, n, tc); LP.prism(Tr, [0, 0, -0.27], [0, 0, -0.285], 0.066, 0.066, n, tc);
      LP.prism(Tr, [0, 0, -0.08], [0, 0, -0.095], 0.054, 0.055, n, tc);
      // القبضة: كف مضموم وأصابع ملفوفة والإبهام فوق
      LP.ico(L, [0, 0.005, 0.06], [0.05, 0.045, 0.06], 1, d => d[1] > 0.3 ? light(lc, 0.12) : lc);
      for (let i = 0; i < 4; i++) { const x = -0.03 + i * 0.02; LP.prism(L, [x, 0.03, 0.09], [x, -0.02, 0.115], 0.011, 0.01, 5, shade(lc, 0.05)); }
      LP.prism(L, [0.04, 0.02, 0.03], [0.02, 0.04, 0.09], 0.012, 0.01, 5, lc);
      // سير الصقر (المرسل) يتدلى من القبضة
      LP.prism(Tr, [0.0, -0.03, 0.08], [0.02, -0.18, 0.06], 0.004, 0.004, 3, C('#c7b08a'));
      if (p.sleeve) LP.prism(P('fur'), [0, 0, -0.27], [0, -0.01, -0.45], 0.07, 0.075, n, C('white'));
      return RM.done('glove', P, { collider: { type: 'none' }, perch: [0, 0.05, 0.065], wrist: [0, 0, 0] });
    } });
})(typeof window !== 'undefined' ? window : globalThis);

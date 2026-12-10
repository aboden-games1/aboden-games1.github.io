// Aboden Assets — heritage/hr-coffee.js — القهوة والضيافة: المحماس ويده، المبرد، النجر ويده، المنفاخ، المنقلة، علبة البن والهيل،
// إبريق الشاي (الغوري)، المرش، والملقاط. (الدلة والفناجيل والمبخرة في majlis/)
(function (g) {
  'use strict';
  const AA = g.AA, V = AA.v, HR = AA.hr, hex = AA.hex;
  const S = q => HR.SIDES[q];

  // ---------- المحماس ----------
  // صحن حديدي ضحل بيد طويلة تنتهي بحلقة، ومعه «يد المحماس» (محراك طويل طرفه ملعقة مسطحة)
  HR.def('mihmas', { name: 'محماس', nameEn: 'Coffee roasting pan', group: 'coffee',
    schema: [{ key: 'roast', label: 'درجة التحميص', min: 0, max: 1, step: 0.05, def: 0.55 }, { key: 'beans', label: 'حبوب القهوة', type: 'bool', def: true }, { key: 'stirrer', label: 'يد المحماس', type: 'bool', def: true }, HR.finishOpt('iron', ['iron', 'brass', 'copper'])],
    presets: { 'تحميص شقراء': { roast: 0.2 }, 'تحميص غامق': { roast: 0.95 }, 'نحاسي فارغ': { finish: 'brass', beans: false } },
    generate: (p, q) => {
      const P = HR.kit(), rng = AA.rng(p.seed), R = 0.11;
      AA.lathe(P.metal, [[0, 0], [0.0005, R * 0.7], [0.012, R * 0.96], [0.032, R], [0.034, R + 0.006], [0.031, R - 0.003], [0.01, R * 0.92], [0.004, 0]], { sides: S(q), color: (y, a, i) => i === 4 ? [1.05, 1.05, 1.05] : [1, 1, 1] });
      // اليد: قضيب مبروم يصعد بزاوية ويلتوي إلى حلقة
      const hp = [[0, 0.03, -R], [0, 0.05, -R - 0.12], [0, 0.07, -R - 0.28], [0, 0.085, -R - 0.42]];
      AA.loft(P.metal, { path: AA.bezier(hp, 10), sides: 6, radius: t => 0.0065 - t * 0.0015 });
      HR.ring(P.metal, [0, 0.085, -R - 0.45], 0.028, 0.005, [1, 1, 1], 14, 'x');
      for (let k = 0; k < 3; k++) HR.ring(P.metal, [0, 0.044 + k * 0.01, -R - 0.08 - k * 0.07], 0.009, 0.0035, [1.1, 1.1, 1.1], 10, 'z');
      if (p.beans) { const col = AA.mixc(hex('#7a5a2c'), hex('#2a160a'), p.roast); HR.beans(P, [0, 0.006, 0], R * 0.85, q === 'low' ? 40 : 110, '#' + col.map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join(''), rng, 0.0055, 0.008); }
      if (p.stirrer) { const a = [0.05, 0.045, 0.03], b = [0.2, 0.06, -0.45]; AA.loft(P.metal, { path: [a, V.lerp(a, b, 0.5), b], sides: 5, radius: () => 0.004 }); const sp = V.add(a, [-0.012, -0.03, 0.035]); AA.lathe(P.metal, [[0, 0], [0.002, 0.02], [0.004, 0.022], [0.0045, 0]], { at: sp, sides: 10, sx: 0.8, sz: 1.3 }); AA.loft(P.metal, { path: [V.add(sp, [0, 0.004, 0]), a], sides: 5, radius: () => 0.004 }); HR.ring(P.metal, V.add(b, [0.01, 0.002, -0.02]), 0.018, 0.0035, [1, 1, 1], 12, 'x'); }
      return HR.done('mihmas', P, { lift: 0.002, grip: [0, 0.08, -0.5], collider: { type: 'cylinder', radius: R, height: 0.04 } }, { finish: p.finish });
    } });

  // ---------- المبرد ----------
  // صحن خشبي مستطيل مقعّر بطرف ضيق يُسكب منه، تبرد فيه القهوة بعد التحميص
  HR.def('mubrad', { name: 'مبرد', nameEn: 'Coffee cooling tray', group: 'coffee',
    schema: [{ key: 'length', label: 'الطول', min: 0.3, max: 0.6, step: 0.01, def: 0.44, unit: 'م' }, { key: 'beans', label: 'فيه قهوة', type: 'bool', def: true }, { key: 'studs', label: 'مسامير نحاس', type: 'bool', def: true }],
    presets: { 'مع القهوة': {}, 'فارغ': { beans: false } },
    generate: (p, q) => {
      const P = HR.kit(), rng = AA.rng(p.seed), L = p.length, W = L * 0.42, n = q === 'low' ? 8 : 16;
      // مقطع عرضي ضحل يتحرك على طول z، يضيق في المقدمة ليصير مصبّاً
      const prof = t => { const w = W * (t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25 * 0.65), d = 0.035 * (t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15 * 0.6); return [w, d]; };
      const rings = [];
      const N = 18;
      for (let i = 0; i <= N; i++) { const t = i / N, z = -L / 2 + t * L, [w, d] = prof(t), ring = []; for (let j = 0; j <= n; j++) { const u = j / n, x = (u - 0.5) * w, outer = Math.abs(u - 0.5) * 2; const y = 0.045 - d * Math.cos(outer * Math.PI / 2) * (1 - outer * outer * 0.2); ring.push(P.wood.v([x, y, z], [1, 1, 1], 0, 0, 0, [u, t * 2])); } rings.push(ring); }
      for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) { const a = rings[i][j], b = rings[i][j + 1], c = rings[i + 1][j + 1], d = rings[i + 1][j]; P.wood.t(a, c, b); P.wood.t(a, d, c); }
      // القاع والجوانب الخارجية
      for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N, z0 = -L / 2 + t0 * L, z1 = -L / 2 + t1 * L, w0 = prof(t0)[0], w1 = prof(t1)[0]; for (const s of [1, -1]) { const a = P.wood.v([s * w0 / 2, 0.045, z0], [0.92, 0.92, 0.92], 0, 0, 0, [0, t0]), b = P.wood.v([s * w1 / 2, 0.045, z1], [0.92, 0.92, 0.92], 0, 0, 0, [0, t1]), c = P.wood.v([s * w1 / 2 * 0.85, 0, z1], [0.8, 0.8, 0.8], 0, 0, 0, [1, t1]), d = P.wood.v([s * w0 / 2 * 0.85, 0, z0], [0.8, 0.8, 0.8], 0, 0, 0, [1, t0]); if (s > 0) { P.wood.t(a, b, c); P.wood.t(a, c, d); } else { P.wood.t(a, c, b); P.wood.t(a, d, c); } } }
      AA.box(P.wood, [0, 0.005, 0], [W * 0.82, 0.01, L * 0.92], [0.78, 0.78, 0.78], 1, {});
      AA.box(P.wood, [0, 0.042, -L / 2 - 0.012], [W, 0.012, 0.03], [0.9, 0.9, 0.9], 1, {});
      if (p.studs) for (let k = 0; k < 7; k++) for (const s of [1, -1]) AA.blob(P.metal, [s * (prof(k / 7)[0] / 2 - 0.006), 0.046, -L / 2 + 0.03 + k * (L * 0.7) / 7], [0.004, 0, 0], [0, 0.002, 0], [0, 0, 0.004], () => [1, 1, 1], 0, 0, 0, rng, 0, true);
      if (p.beans) HR.beans(P, [0, 0.028, -L * 0.12], W * 0.32, q === 'low' ? 30 : 80, '#4a2a12', rng, 0.0055, 0.012);
      return HR.done('mubrad', P, { lift: 0.002, collider: { type: 'box', size: [W, 0.05, L], center: [0, 0.025, 0] } });
    } });

  // ---------- النجر (الهاون) ----------
  HR.def('nijr', { name: 'نجر ويده', nameEn: 'Mortar and pestle (nijr)', group: 'coffee',
    schema: [{ key: 'style', label: 'النوع', type: 'enum', options: [['najdi', 'نجر نحاسي نجدي طويل'], ['short', 'هاون نحاس قصير'], ['stone', 'نجر حجري'], ['wood', 'مهباش خشب']], def: 'najdi' }, { key: 'pestle', label: 'اليد', type: 'enum', options: [['in', 'داخل النجر'], ['side', 'بجانبه']], def: 'in' }, HR.finishOpt('brass', ['brass', 'copper', 'silver'])],
    presets: { 'نجدي': {}, 'هاون': { style: 'short' }, 'حجري': { style: 'stone' }, 'مهباش': { style: 'wood' } },
    generate: (p, q) => {
      const P = HR.kit(), st = p.style, B = st === 'stone' ? P.stone : st === 'wood' ? P.woodDark : P.metal, n = S(q);
      let H, Rtop;
      if (st === 'najdi') { H = 0.32; Rtop = 0.06; AA.lathe(B, [[0, 0], [0.0005, 0.085], [0.012, 0.088], [0.02, 0.07], [0.04, 0.06], [0.05, 0.068], [0.056, 0.06], [0.16, 0.05], [0.17, 0.056], [0.176, 0.05], [0.26, 0.055], [0.29, 0.062], [0.3, 0.07], [0.315, 0.072], [0.32, 0.066], [0.318, 0.05], [0.04, 0.04], [0.04, 0]], { sides: n, color: (y, a, i) => [5, 9, 13].includes(i) ? [1.08, 1.06, 1.0] : [1, 1, 1] }); for (const y of [0.1, 0.215]) for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, r = 0.053; AA.blob(B, [Math.sin(a) * r, y, Math.cos(a) * r], [0.004, 0, 0], [0, 0.004, 0], [0, 0, 0.004], () => [1.05, 1.05, 1], 0, 0, 0, () => 0.5, 0, true); } }
      else if (st === 'short') { H = 0.14; Rtop = 0.075; AA.lathe(B, [[0, 0], [0.0005, 0.07], [0.015, 0.072], [0.025, 0.06], [0.11, 0.066], [0.13, 0.08], [0.14, 0.082], [0.138, 0.068], [0.04, 0.045], [0.04, 0]], { sides: n }); for (const s of [1, -1]) HR.ring(B, [s * 0.075, 0.09, 0], 0.016, 0.004, [1, 1, 1], 10, 'z'); }
      else if (st === 'stone') { H = 0.2; Rtop = 0.1; AA.lathe(B, [[0, 0], [0.0005, 0.12], [0.03, 0.13], [0.17, 0.12], [0.2, 0.11], [0.198, 0.07], [0.08, 0.05], [0.08, 0]], { sides: n, uvU: 2, uvV: 6 }); }
      else { H = 0.3; Rtop = 0.06; AA.lathe(B, [[0, 0], [0.0005, 0.09], [0.03, 0.095], [0.06, 0.07], [0.2, 0.065], [0.27, 0.075], [0.3, 0.078], [0.298, 0.055], [0.08, 0.04], [0.08, 0]], { sides: n, uvU: 2, uvV: 6 }); for (const y of [0.06, 0.2]) AA.lathe(P.metal, [[y - 0.008, 0.071], [y - 0.008, 0.074], [y + 0.008, 0.074], [y + 0.008, 0.07]], { sides: n }); }
      // اليد
      const L = st === 'najdi' ? 0.44 : st === 'short' ? 0.2 : st === 'stone' ? 0.25 : 0.42, PB = st === 'stone' ? P.stone : st === 'wood' ? P.woodDark : P.metal, n0 = PB.vertexCount;
      if (st === 'stone') AA.lathe(PB, [[0, 0], [0.002, 0.025], [0.04, 0.03], [0.16, 0.022], [0.24, 0.026], [0.25, 0]], { sides: 12 });
      else AA.lathe(PB, [[0, 0], [0.003, 0.016], [0.02, 0.02], [0.05, 0.014], [L * 0.5, 0.012], [L - 0.06, 0.013], [L - 0.04, 0.019], [L - 0.025, 0.014], [L - 0.01, 0.017], [L, 0]], { sides: 12, color: (y, a, i) => i === 6 || i === 8 ? [1.08, 1.06, 1] : [1, 1, 1] });
      if (p.pestle === 'in') {
        // مائلة داخل الفوهة
        const c = Math.cos(0.18), sn = Math.sin(0.18);
        for (let i = n0; i < PB.vertexCount; i++) { const x = PB.pos[i * 3], y = PB.pos[i * 3 + 1], z = PB.pos[i * 3 + 2]; PB.pos[i * 3] = x + 0.012; PB.pos[i * 3 + 1] = H * 0.25 + y * c - z * sn; PB.pos[i * 3 + 2] = y * sn + z * c; }
      } else {
        // ملقاة على الأرض بجانبه (محورها على X)
        const rr = st === 'stone' ? 0.03 : 0.02;
        for (let i = n0; i < PB.vertexCount; i++) { const x = PB.pos[i * 3], y = PB.pos[i * 3 + 1], z = PB.pos[i * 3 + 2]; PB.pos[i * 3] = y - L / 2; PB.pos[i * 3 + 1] = rr + x; PB.pos[i * 3 + 2] = Rtop + 0.09 + z; }
      }
      return HR.done('nijr', P, { lift: 0.001, collider: { type: 'cylinder', radius: Rtop, height: H }, sound: 'nijr' }, { finish: p.finish });
    } });

  // ---------- المنفاخ ----------
  // لوحان خشبيان على شكل كمثرى بمقبضين في الخلف، بينهما جلد بثنيات، ومنفث نحاسي في المقدمة (+Z)
  HR.def('bellows', { name: 'منفاخ', nameEn: 'Fire bellows', group: 'coffee',
    schema: [{ key: 'open', label: 'الانتفاخ', min: 0, max: 1, step: 0.05, def: 0.6 }, { key: 'size', label: 'الحجم', min: 0.7, max: 1.4, step: 0.05, def: 1, pct: true }, { key: 'carved', label: 'نقش ومسامير', type: 'bool', def: true }],
    presets: { 'منفوخ': { open: 1 }, 'مضغوط': { open: 0.1 } },
    generate: (p, q) => {
      const P = HR.kit(), s = p.size, W = 0.22 * s, L = 0.3 * s, n = q === 'low' ? 14 : 28;
      // محيط اللوح: بطن دائري من الخلف يضيق إلى عنق عند المنفث
      const body = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, x = Math.cos(a), z = Math.sin(a), neck = z > 0 ? 1 - 0.72 * Math.pow(z, 1.6) : 1; body.push([x * W / 2 * neck, -0.02 * s + z * (z > 0 ? L * 0.62 : L * 0.38)]); }
      const handle = [[-0.022 * s, -0.12 * s], [0.022 * s, -0.12 * s], [0.026 * s, -0.33 * s], [0.02 * s, -0.36 * s], [-0.02 * s, -0.36 * s], [-0.026 * s, -0.33 * s]];
      const t = 0.014 * s, ang = 0.04 + p.open * 0.22, y0 = 0.012 * s;
      const hinge = [0, y0 + t, L * 0.6 - 0.02 * s];
      HR.slab(P.wood, body, y0, t); HR.slab(P.wood, handle, y0, t, [0.95, 0.95, 0.95], [0, -0.24 * s]);
      const n1 = P.wood.vertexCount; HR.slab(P.wood, body, 0, t); HR.slab(P.wood, handle, 0, t, [0.95, 0.95, 0.95], [0, -0.24 * s]);
      // اللوح العلوي يدور حول المفصل عند المنفث
      const rotUp = (pp) => { const dz = pp[2] - hinge[2], dy = pp[1]; return [pp[0], hinge[1] + dy + -dz * Math.sin(ang), hinge[2] + dz * Math.cos(ang)]; };
      for (let i = n1; i < P.wood.vertexCount; i++) { const r = rotUp([P.wood.pos[i * 3], P.wood.pos[i * 3 + 1], P.wood.pos[i * 3 + 2]]); P.wood.pos[i * 3] = r[0]; P.wood.pos[i * 3 + 1] = r[1]; P.wood.pos[i * 3 + 2] = r[2]; }
      // الجلد: حلقات بين محيط اللوحين مع ثنيات للخارج
      const shrink = 0.94, lev = q === 'low' ? 4 : 8, rings = [];
      for (let l = 0; l <= lev; l++) { const u = l / lev, fold = l % 2 ? 1.06 + 0.06 * p.open : 1, ring = []; for (let k = 0; k <= n; k++) { const b0 = body[k % n], lo = [b0[0] * shrink, y0 + t, b0[1] * shrink], hi = rotUp([b0[0] * shrink, 0, b0[1] * shrink]), pt = V.lerp(lo, hi, u), front = Math.max(0, (b0[1] - L * 0.35) / (L * 0.25)), f = 1 + (fold - 1) * (1 - Math.min(1, front)); ring.push(P.leather.v([pt[0] * f, pt[1], (pt[2] - 0.0) * (1 + (f - 1) * 0.6)], l % 2 ? [1, 1, 1] : [0.8, 0.78, 0.76], 0, 0, 0, [k / n * 4, u])); } rings.push(ring); }
      for (let l = 0; l < lev; l++) for (let k = 0; k < n; k++) { const a = rings[l][k], b = rings[l][k + 1], c = rings[l + 1][k + 1], d = rings[l + 1][k]; P.leather.t(a, b, c); P.leather.t(a, c, d); }
      // المنفث النحاسي
      const tip = [0, y0 + t * 0.9, L * 0.6]; AA.lathe(P.metal, [[0, 0.02 * s], [0.03 * s, 0.017 * s], [0.035 * s, 0.019 * s], [0.04 * s, 0.014 * s], [0.12 * s, 0.007 * s], [0.13 * s, 0.009 * s], [0.135 * s, 0]], { sides: 12, at: [0, 0, 0] });
      // تدوير المنفث ليشير +Z
      for (let i = 0; i < P.metal.vertexCount; i++) { const x = P.metal.pos[i * 3], y = P.metal.pos[i * 3 + 1], z = P.metal.pos[i * 3 + 2]; P.metal.pos[i * 3] = tip[0] + x; P.metal.pos[i * 3 + 1] = tip[1] + z; P.metal.pos[i * 3 + 2] = tip[2] - 0.03 * s + y; }
      // شريط نحاس حول العنق ومسامير على الوجه
      if (p.carved) { const N = 12; for (let k = 0; k < N; k++) { const a = k / N * Math.PI * 2, rr = 0.3; const pt = rotUp([Math.cos(a) * W * rr, 0, -0.03 * s + Math.sin(a) * L * 0.28]); AA.blob(P.metal, [pt[0], pt[1] + t + 0.001, pt[2]], [0.005 * s, 0, 0], [0, 0.003 * s, 0], [0, 0, 0.005 * s], () => [1.1, 1.05, 1], 0, 0, 0, () => 0.5, 0, true); }
        const c = rotUp([0, 0, -0.03 * s]); AA.blob(P.metal, [c[0], c[1] + t + 0.001, c[2]], [0.022 * s, 0, 0], [0, 0.004 * s, 0], [0, 0, 0.022 * s], () => [1.05, 1, 0.95], 0, 0, 0, () => 0.5, 0, true);
        HR.ring(P.metal, [0, y0 + t * 0.9, L * 0.57], 0.024 * s, 0.004 * s, [1, 1, 1], 14, 'z'); }
      return HR.done('bellows', P, { collider: { type: 'box', size: [W, 0.1 * s, L * 1.6], center: [0, 0.05 * s, 0] } });
    } });

  // ---------- المنقلة (موقد فحم نحاسي) ----------
  HR.def('brazier', { name: 'منقلة', nameEn: 'Charcoal brazier', group: 'coffee',
    schema: [{ key: 'lit', label: 'جمر مشتعل', type: 'bool', def: true }, { key: 'size', label: 'الحجم', min: 0.7, max: 1.5, step: 0.05, def: 1, pct: true }, { key: 'dallah', label: 'دلة فوقها', type: 'bool', def: true }, HR.finishOpt('brass')],
    presets: { 'مع دلة': {}, 'مطفأة': { lit: false, dallah: false }, 'نحاس أحمر': { finish: 'copper' } },
    generate: (p, q) => {
      const P = HR.kit(), s = p.size, rng = AA.rng(p.seed), n = S(q);
      const prof = [[0, 0], [0.0005, 0.12], [0.03, 0.125], [0.05, 0.09], [0.08, 0.085], [0.09, 0.11], [0.15, 0.16], [0.16, 0.175], [0.165, 0.172], [0.158, 0.16], [0.1, 0.1], [0.09, 0]].map(([y, r]) => [y * s, r * s]);
      AA.lathe(P.metal, prof, { sides: n, color: (y, a, i) => i === 7 ? [1.1, 1.08, 1.02] : [1, 1, 1] });
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; HR.cyl(P.metal, [Math.sin(a) * 0.118 * s, 0.1 * s, Math.cos(a) * 0.118 * s], [Math.sin(a) * 0.15 * s, 0.14 * s, Math.cos(a) * 0.15 * s], 0.006 * s, 0.006 * s, [0.9, 0.9, 0.9], 5); }
      for (const a of [0, Math.PI]) HR.ring(P.metal, [Math.sin(a) * 0.18 * s, 0.15 * s, Math.cos(a) * 0.18 * s], 0.025 * s, 0.005 * s, [1, 1, 1], 12, a === 0 ? 'x' : 'x');
      for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + 0.5; HR.cyl(P.metal, [Math.sin(a) * 0.1 * s, 0.155 * s, Math.cos(a) * 0.1 * s], [Math.sin(a) * 0.1 * s, 0.185 * s, Math.cos(a) * 0.1 * s], 0.01 * s, 0.008 * s, [1, 1, 1], 6); }
      // الفحم
      AA.lathe(P.dark, [[0.128 * s, 0], [0.128 * s, 0.135 * s], [0.135 * s, 0.1 * s], [0.14 * s, 0]], { sides: n, color: () => [0.35, 0.33, 0.3] });
      for (let k = 0; k < (q === 'low' ? 14 : 40); k++) { const a = rng() * 6.283, d = Math.sqrt(rng()) * 0.12 * s, hot = p.lit && rng() < 0.55, sz = (0.012 + rng() * 0.01) * s, ax = V.norm([rng() - 0.5, 0.4, rng() - 0.5]), [u, w] = AA.basis(ax); AA.blob(hot ? P.ember : P.dark, [Math.cos(a) * d, 0.142 * s + rng() * 0.01 * s, Math.sin(a) * d], V.scale(u, sz * 1.2), V.scale(ax, sz * 0.75), V.scale(w, sz), () => hot ? [0.95, 0.3 + rng() * 0.25, 0.08] : AA.vary([0.16, 0.15, 0.14], rng, 0.4), 0, 0, 0, rng, 0.3, false); }
      if (p.lit) for (let k = 0; k < 12; k++) { const a = rng() * 6.283, d = Math.sqrt(rng()) * 0.1 * s; AA.blob(P.goods, [Math.cos(a) * d, 0.141 * s, Math.sin(a) * d], [0.015 * s, 0, 0], [0, 0.003 * s, 0], [0, 0, 0.015 * s], () => [0.72, 0.7, 0.66], 0, 0, 0, rng, 0.3, true); }
      if (p.dallah && AA.majlis) AA.majlis.dallahInto(P, [0, 0.185 * s, 0], 0.85, 0.4, q, P.metal);
      return HR.done('brazier', P, { collider: { type: 'cylinder', radius: 0.17 * s, height: 0.17 * s }, light: p.lit ? { at: [0, 0.22 * s, 0], color: [1, 0.45, 0.15], intensity: 0.5, distance: 2.5 } : null }, { finish: p.finish });
    } });

  // ---------- علبة البن والهيل ----------
  HR.def('canister', { name: 'علب البن والهيل', nameEn: 'Coffee & cardamom tins', group: 'coffee',
    schema: [{ key: 'count', label: 'العدد', min: 1, max: 3, step: 1, def: 3 }, HR.finishOpt('brass', ['brass', 'copper', 'tin', 'silver'])],
    presets: { 'ثلاث علب': {}, 'علبة صفيح': { count: 1, finish: 'tin' } },
    generate: (p, q) => {
      const P = HR.kit(), n = S(q);
      for (let k = 0; k < p.count; k++) {
        const x = (k - (p.count - 1) / 2) * 0.13, h = [0.16, 0.12, 0.09][k], r = [0.05, 0.042, 0.034][k], at = [x, 0, k % 2 ? 0.02 : 0];
        AA.lathe(P.metal, [[0, 0], [0.0005, r], [0.004, r + 0.003], [0.008, r], [h * 0.85, r], [h * 0.85 + 0.004, r + 0.004], [h * 0.85 + 0.006, r + 0.001]], { at, sides: n, color: (y, a, i) => i === 2 || i === 5 ? [1.08, 1.06, 1] : [1, 1, 1] });
        AA.lathe(P.metal, [[h * 0.85 + 0.006, r + 0.004], [h * 0.85 + 0.02, r + 0.004], [h * 0.95, r * 0.8], [h, r * 0.3], [h + 0.01, r * 0.25], [h + 0.02, 0]], { at, sides: n, color: () => [1.04, 1.03, 1] });
        AA.lathe(P.metal, [[h * 0.3, r + 0.0005], [h * 0.3, r + 0.0025], [h * 0.6, r + 0.0025], [h * 0.6, r + 0.0005]], { at, sides: n, color: (y, a) => { const v = Math.sin(a * 18) * Math.sin((y - h * 0.3) / (h * 0.3) * Math.PI * 3); return v > 0.3 ? [0.62, 0.55, 0.45] : [1.1, 1.08, 1.02]; } });
      }
      return HR.done('canister', P, { lift: 0.001 }, { finish: p.finish });
    } });

  // ---------- إبريق الشاي (الغوري) ----------
  HR.def('teapot', { name: 'إبريق شاي', nameEn: 'Teapot (ghouri)', group: 'coffee',
    schema: [{ key: 'style', label: 'النوع', type: 'enum', options: [['ghouri', 'غوري خزفي'], ['kettle', 'براد معدني'], ['enamel', 'إبريق مطلي (مينا)']], def: 'kettle' }, HR.finishOpt('brass', ['brass', 'copper', 'silver', 'enamel']), { key: 'glasses', label: 'استكانات', min: 0, max: 6, step: 1, def: 3 }],
    presets: { 'براد': {}, 'غوري': { style: 'ghouri', glasses: 4 }, 'مينا': { style: 'enamel', finish: 'enamel' } },
    generate: (p, q) => {
      const P = HR.kit(), n = S(q), por = p.style === 'ghouri', B = por ? P.porcelain : P.metal;
      const prof = por ? [[0, 0], [0.0005, 0.045], [0.01, 0.055], [0.05, 0.075], [0.09, 0.07], [0.115, 0.05], [0.125, 0.04], [0.13, 0.042], [0.128, 0]] : [[0, 0], [0.0005, 0.06], [0.01, 0.068], [0.06, 0.08], [0.11, 0.07], [0.15, 0.05], [0.165, 0.035], [0.172, 0.036], [0.17, 0]];
      AA.lathe(B, prof, { sides: n, color: (y, a, i) => por ? (i === 3 || i === 5 ? [0.2, 0.35, 0.65] : (Math.sin(a * 6) > 0.85 && y > 0.04 && y < 0.09 ? [0.75, 0.25, 0.25] : [0.96, 0.95, 0.92])) : (p.style === 'enamel' ? (y > 0.05 && y < 0.09 && Math.sin(a * 5) > 0.6 ? [0.85, 0.3, 0.3] : [0.95, 0.95, 0.9]) : [1, 1, 1]) });
      const top = prof[prof.length - 2][0];
      AA.lathe(B, [[top, 0.038], [top + 0.012, 0.03], [top + 0.022, 0.01], [top + 0.028, 0.012], [top + 0.036, 0]], { sides: n });
      const sp = AA.bezier([[0, 0.04, 0.06], [0, 0.07, 0.11], [0, 0.11, 0.13], [0, por ? 0.12 : 0.15, 0.16]], 8);
      AA.loft(B, { path: sp, sides: 8, capEnd: true, radius: t => 0.016 - t * 0.009 });
      const hp = por ? AA.bezier([[0, 0.1, -0.06], [0, 0.12, -0.12], [0, 0.04, -0.11], [0, 0.03, -0.065]], 10) : AA.bezier([[-0.05, top + 0.005, 0], [-0.04, top + 0.09, 0], [0.04, top + 0.09, 0], [0.05, top + 0.005, 0]], 10);
      AA.loft(por ? B : P.wood, { path: hp, sides: 6, radius: () => por ? 0.008 : 0.007, color: () => p.style === 'kettle' || p.style === 'enamel' ? [0.4, 0.3, 0.22] : [0.96, 0.95, 0.92] });
      for (let k = 0; k < p.glasses; k++) { const a = 0.8 + k * 0.55, at = [Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17]; AA.lathe(P.glass, [[0, 0], [0.002, 0.018], [0.03, 0.014], [0.07, 0.022], [0.072, 0.021], [0.005, 0.012], [0.004, 0]], { at, sides: 10 }); AA.lathe(P.goods, [[0.005, 0], [0.005, 0.0125], [0.05, 0.018], [0.05, 0]], { at, sides: 10, color: () => [0.55, 0.2, 0.08] }); AA.lathe(P.porcelain, [[0, 0], [0.002, 0.035], [0.006, 0.04], [0.004, 0]], { at: [at[0], -0.004, at[2]], sides: 12, color: () => [0.95, 0.94, 0.9] }); }
      return HR.done('teapot', P, { lift: 0.004 }, { finish: p.style === 'enamel' ? 'enamel' : p.finish });
    } });

  // ---------- المرش (ماء الورد) ----------
  HR.def('mirash', { name: 'مرش ماء ورد', nameEn: 'Rose-water sprinkler', group: 'coffee',
    schema: [HR.finishOpt('silver', ['silver', 'brass', 'copper']), { key: 'tray', label: 'على صينية مع المبخرة', type: 'bool', def: false }],
    presets: { 'فضي': {}, 'ذهبي على صينية': { finish: 'brass', tray: true } },
    generate: (p, q) => {
      const P = HR.kit(), n = S(q);
      AA.lathe(P.metal, [[0, 0], [0.0005, 0.04], [0.01, 0.042], [0.02, 0.03], [0.03, 0.035], [0.06, 0.055], [0.09, 0.05], [0.11, 0.03], [0.13, 0.012], [0.2, 0.008], [0.22, 0.012], [0.24, 0.006], [0.26, 0.004], [0.262, 0]], { sides: n, color: (y, a, i) => [2, 6, 10].includes(i) ? [1.1, 1.08, 1.04] : [1, 1, 1] });
      for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; AA.blob(P.metal, [Math.sin(a) * 0.054, 0.075, Math.cos(a) * 0.054], [0.007, 0, 0], [0, 0.01, 0], [0, 0, 0.007], () => [1.08, 1.06, 1.02], 0, 0, 0, () => 0.5, 0, true); }
      if (p.tray) { AA.lathe(P.metal, [[-0.008, 0], [-0.008, 0.2], [0, 0.21], [0.006, 0.2], [0.002, 0]], { sides: n + 8 }); if (AA.assets.mabkhara) { /* المبخرة من majlis تعرض بجانبه في المشهد */ } }
      return HR.done('mirash', P, { lift: p.tray ? 0.01 : 0.001 }, { finish: p.finish });
    } });
})(typeof window !== 'undefined' ? window : globalThis);

// Aboden Assets — heritage/hr-leather.js — الجلود والماء: القربة على المركاز (الحمّالة الخشبية)، السقاء/السميل لخض اللبن، العكة للسمن،
// الراوية (قربة الماء الكبيرة للإبل)، والدلو الجلدي. (البئر والمحالة في architecture/water.js، والزير في majlis/)
(function (g) {
  'use strict';
  const AA = g.AA, V = AA.v, HR = AA.hr;

  // جلد ماعز مدبوغ ممتلئ: جسم بيضاوي على المحور axis، بأرجل مربوطة وعنق؛ fill يتحكم بالانتفاخ والترهل
  function skinInto(P, c, axis, len, rad, fill, q, o) {
    o = o || {};
    const ax = V.norm(axis), [u, w] = AA.basis(ax), sides = q === 'low' ? 10 : 18, seg = q === 'low' ? 8 : 16, B = o.B || P.leather;
    const path = []; for (let i = 0; i <= seg; i++) { const t = i / seg; path.push(V.add(c, V.add(V.scale(ax, (t - 0.5) * len), V.scale(o.sagDir || [0, -1, 0], Math.sin(t * Math.PI) * (1 - fill) * rad * 0.35)))); }
    AA.loft(B, { path, sides, up: () => u, capStart: true, capEnd: true, radius: (t, ang) => { const body = Math.pow(Math.sin(Math.max(0.02, Math.min(0.98, t)) * Math.PI), 0.55), flat = 1 - (1 - fill) * 0.35 * Math.max(0, -Math.cos(ang)); const wr = rad * body * (0.75 + 0.25 * fill) * (1 + 0.04 * Math.sin(ang * 3 + t * 9)); return [wr, wr * flat * (o.flat || 1)]; }, color: (t) => { const v = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 7 + 1); return [v, v * 0.97, v * 0.93]; } });
    // الأرجل المربوطة (أربع) والعنق
    const legs = o.legs === false ? [] : [[0.18, 1], [0.18, -1], [0.82, 1], [0.82, -1]];
    for (const [t, sd] of legs) { const base = V.add(c, V.add(V.scale(ax, (t - 0.5) * len), V.scale(w, sd * rad * 0.7))), tip = V.add(base, V.add(V.scale(w, sd * rad * 0.45), V.add(V.scale(ax, (t - 0.5) * rad * 0.5), [0, rad * 0.25, 0]))); AA.loft(B, { path: [base, V.lerp(base, tip, 0.6), tip], sides: 6, radius: k => rad * (0.16 - k * 0.08), capEnd: true }); HR.ring(P.rope, V.lerp(base, tip, 0.85), rad * 0.07, rad * 0.025, [1, 1, 1], 8, Math.abs(w[0]) > 0.5 ? 'x' : 'z'); }
    if (o.neck !== false) { const nb = V.add(c, V.scale(ax, len * 0.47)), nt = V.add(nb, V.add(V.scale(ax, rad * 0.5), V.scale(o.neckUp || [0, 1, 0], rad * 0.35))); AA.loft(B, { path: [nb, V.lerp(nb, nt, 0.5), nt], sides: 8, radius: k => rad * (0.28 - k * 0.12), capEnd: true }); HR.ring(P.rope, V.lerp(nb, nt, 0.8), rad * 0.18, rad * 0.035, [1, 1, 1], 10, 'x'); return nt; }
    return null;
  }
  HR.skinInto = skinInto;

  // مركاز/حمّالة خشب ثلاثية من جذوع الأثل مربوطة من الأعلى
  function tripodInto(P, h, spread, rng) {
    const top = [0, h, 0];
    for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2 + 0.3, foot = [Math.sin(a) * spread, 0, Math.cos(a) * spread], over = V.add(top, V.scale(V.norm(V.sub(top, foot)), 0.12)); AA.loft(P.woodDark, { path: [foot, V.lerp(foot, top, 0.5), top, over], sides: 7, radius: t => 0.022 - t * 0.006, color: () => AA.vary([1, 1, 1], rng, 0.1) }); }
    for (let k = 0; k < 4; k++) HR.ring(P.rope, [0, h - 0.02 - k * 0.012, 0], 0.035 - k * 0.002, 0.005, [1, 1, 1], 12);
    return top;
  }

  // ---------- القربة على المركاز ----------
  HR.def('qirba', { name: 'قربة ماء', nameEn: 'Water skin (qirba)', group: 'leather',
    schema: [{ key: 'stand', label: 'المركاز', type: 'enum', options: [['tripod', 'معلقة على مركاز'], ['ground', 'على الأرض']], def: 'tripod' }, { key: 'fill', label: 'الامتلاء', min: 0.1, max: 1, step: 0.05, def: 0.85 }, { key: 'size', label: 'الحجم', min: 0.7, max: 1.4, step: 0.05, def: 1, pct: true }, { key: 'wet', label: 'رطوبة/تعرّق', type: 'bool', def: true }],
    presets: { 'معلقة': {}, 'على الأرض': { stand: 'ground' }, 'شبه فارغة': { fill: 0.25 } },
    generate: (p, q) => {
      const P = HR.kit(), rng = AA.rng(p.seed), s = p.size;
      if (p.stand === 'tripod') {
        const top = tripodInto(P, 1.25, 0.55, rng);
        // القربة معلقة أفقياً بحبلين من أرجلها
        const c = [0, 0.72, 0], len = 0.55 * s, rad = 0.17 * s * (0.6 + 0.4 * p.fill);
        skinInto(P, c, [1, 0, 0], len, rad, p.fill, q, { neckUp: [0, 0.4, 0] });
        for (const sd of [1, -1]) HR.wire(P.rope, [V.add(top, [0, -0.06, 0]), [sd * len * 0.33, c[1] + rad * 0.9, 0], [sd * len * 0.34, c[1] + rad * 0.4, 0]], 0.005, [1, 1, 1], 5);
        // صحن تحتها للتقطير
        AA.lathe(P.clay, [[0, 0], [0.0005, 0.08], [0.02, 0.12], [0.03, 0.13], [0.028, 0.12], [0.008, 0.08], [0.008, 0]], { at: [0.05, 0, 0], sides: 16 });
        if (p.wet) AA.lathe(P.dark, [[0.009, 0.075], [0.009, 0]], { at: [0.05, 0, 0], sides: 16, color: () => [0.3, 0.3, 0.35] });
      } else { const len = 0.55 * s, rad = 0.17 * s * (0.55 + 0.45 * p.fill); skinInto(P, [0, rad * (0.55 + 0.4 * p.fill), 0], [1, 0, 0.2], len, rad, p.fill * 0.85, q, { flat: 0.8 }); }
      return HR.done('qirba', P, { physics: { mass: 2 + 18 * p.fill * s, friction: 0.7 }, wet: p.wet });
    } });

  // ---------- السميل (سقاء خض اللبن) ----------
  HR.def('sameel', { name: 'سميل لخض اللبن', nameEn: 'Butter churn skin (sameel)', group: 'leather',
    schema: [{ key: 'swing', label: 'زاوية الهز', min: -1, max: 1, step: 0.05, def: 0.35 }, { key: 'fill', label: 'الامتلاء', min: 0.3, max: 1, step: 0.05, def: 0.8 }],
    presets: { 'أثناء الخض': {}, 'ساكن': { swing: 0 } },
    generate: (p, q) => {
      const P = HR.kit(), rng = AA.rng(p.seed);
      const top = tripodInto(P, 1.35, 0.6, rng);
      const sw = p.swing * 0.35, c = [Math.sin(sw) * 0.62, 1.3 - Math.cos(sw) * 0.62, 0], len = 0.5, rad = 0.15 * (0.7 + 0.3 * p.fill);
      skinInto(P, c, [Math.cos(sw), Math.sin(sw), 0], len, rad, p.fill, q, { neckUp: [0, 0.3, 0.3] });
      for (const sd of [1, -1]) HR.wire(P.rope, [V.add(top, [0, -0.07, 0]), V.add(c, [Math.cos(sw) * sd * len * 0.32, rad * 0.8, sd * 0.02])], 0.005, [1, 1, 1], 5);
      return HR.done('sameel', P, {});
    } });

  // ---------- العكة (وعاء السمن) ----------
  HR.def('okka', { name: 'عكّة سمن', nameEn: 'Ghee skin (okka)', group: 'leather',
    schema: [{ key: 'fill', label: 'الامتلاء', min: 0.3, max: 1, step: 0.05, def: 0.85 }, { key: 'count', label: 'العدد', min: 1, max: 3, step: 1, def: 2 }],
    presets: { 'اثنتان': {}, 'واحدة': { count: 1 } },
    generate: (p, q) => {
      const P = HR.kit();
      for (let k = 0; k < p.count; k++) { const s = 1 - k * 0.18, rad = 0.075 * s, at = [(k - (p.count - 1) / 2) * 0.2, 0, k % 2 * 0.06];
        // جسم قائم كمثري بعنق مربوط وسدادة خشبية
        const n0 = P.leather.vertexCount; AA.lathe(P.leather, [[0, 0], [0.002, rad * 0.8], [0.02 * s, rad], [0.08 * s, rad * 1.05 * p.fill + rad * 0.2], [0.13 * s, rad * 0.75], [0.16 * s, rad * 0.35], [0.18 * s, rad * 0.3], [0.19 * s, rad * 0.34], [0.195 * s, 0]], { at, sides: q === 'low' ? 10 : 18, color: (y, a) => { const v = 0.8 + 0.12 * Math.sin(a * 2 + y * 30); return [v * 0.8, v * 0.62, v * 0.42]; } });
        for (let i = n0; i < P.leather.vertexCount; i++) { const x = P.leather.pos[i * 3] - at[0], z = P.leather.pos[i * 3 + 2] - at[2]; P.leather.pos[i * 3] = at[0] + x * (1 + 0.08 * Math.sin(Math.atan2(x, z) * 2)); }
        HR.ring(P.rope, [at[0], 0.172 * s, at[2]], rad * 0.32, 0.004, [1, 1, 1], 10); AA.lathe(P.wood, [[0, 0], [0.002, 0.012 * s], [0.02 * s, 0.01 * s], [0.022 * s, 0]], { at: [at[0], 0.19 * s, at[2]], sides: 8 });
        HR.wire(P.rope, AA.bezier([[at[0] - rad * 0.3, 0.17 * s, at[2]], [at[0] - rad * 0.8, 0.26 * s, at[2]], [at[0] + rad * 0.8, 0.26 * s, at[2]], [at[0] + rad * 0.3, 0.17 * s, at[2]]], 8), 0.003, [1, 1, 1], 4); }
      return HR.done('okka', P, {});
    } });

  // ---------- الراوية (قربة الماء الكبيرة) ----------
  HR.def('rawiyah', { name: 'راوية', nameEn: 'Large water skin (rawiyah)', group: 'leather',
    schema: [{ key: 'fill', label: 'الامتلاء', min: 0.2, max: 1, step: 0.05, def: 0.9 }, { key: 'pair', label: 'زوج مربوط بحبل (للحمل على الجمل)', type: 'bool', def: true }],
    presets: { 'زوج': {}, 'واحدة': { pair: false } },
    generate: (p, q) => {
      const P = HR.kit(), len = 0.9, rad = 0.26 * (0.6 + 0.4 * p.fill);
      const xs = p.pair ? [-rad * 1.1, rad * 1.1] : [0];
      for (const x of xs) skinInto(P, [x, rad * (0.6 + 0.35 * p.fill), 0], [0, 0, 1], len, rad, p.fill * 0.9, q, { flat: 0.75, neckUp: [0, 0.6, 0] });
      if (p.pair) { HR.wire(P.rope, AA.bezier([[xs[0], rad * 1.5, -len * 0.25], [0, rad * 2.2, -len * 0.25], [xs[1], rad * 1.5, -len * 0.25]], 8), 0.01, [1, 1, 1], 6); HR.wire(P.rope, AA.bezier([[xs[0], rad * 1.5, len * 0.25], [0, rad * 2.2, len * 0.25], [xs[1], rad * 1.5, len * 0.25]], 8), 0.01, [1, 1, 1], 6); }
      return HR.done('rawiyah', P, { physics: { mass: 60 * p.fill * xs.length, friction: 0.8 } });
    } });

  // ---------- الدلو الجلدي (الغرب) ----------
  HR.def('dalw', { name: 'دلو جلد', nameEn: 'Leather well bucket (dalw)', group: 'leather',
    schema: [{ key: 'size', label: 'الحجم', min: 0.6, max: 1.6, step: 0.05, def: 1, pct: true }, { key: 'rope', label: 'الرشا (الحبل)', type: 'bool', def: true }, { key: 'water', label: 'فيه ماء', type: 'bool', def: false }],
    presets: { 'دلو': {}, 'غرب كبير': { size: 1.5 }, 'بماء': { water: true } },
    generate: (p, q) => {
      const P = HR.kit(), s = p.size, n = q === 'low' ? 10 : 20, R = 0.15 * s, H = 0.28 * s;
      // كيس جلدي يتدلى من حلقة خشبية، بقاع مستدير
      AA.lathe(P.leather, [[0, 0], [0.002, R * 0.5], [H * 0.12, R * 0.85], [H * 0.4, R * 1.02], [H * 0.8, R * 0.97], [H, R]], { sides: n, capTop: false, color: (y, a) => { const v = 0.8 + 0.15 * Math.sin(a * 4 + y * 20); return [v, v * 0.95, v * 0.9]; } });
      AA.lathe(P.leather, [[H, R * 0.99], [H * 0.12, R * 0.82], [0.004, R * 0.48]], { sides: n, capTop: false, capBottom: false, color: () => [0.6, 0.55, 0.5] });
      // خياطة جانبية
      for (let k = 0; k < 9; k++) { const y = H * 0.12 + k * H * 0.09; AA.blob(P.rope, [0, y, R * 1.01], [0.004 * s, 0, 0], [0, 0.007 * s, 0], [0, 0, 0.003 * s], () => [1, 1, 1], 0, 0, 0, () => 0.5, 0, true); }
      HR.ring(P.woodDark, [0, H, 0], R, 0.012 * s, [1, 1, 1], n);
      // العرقوتان (عودان متصالبان) والحبل
      for (const a of [0, Math.PI / 2]) HR.cyl(P.woodDark, [-Math.cos(a) * R, H + 0.012 * s, -Math.sin(a) * R], [Math.cos(a) * R, H + 0.012 * s, Math.sin(a) * R], 0.01 * s, 0.01 * s, [0.95, 0.95, 0.95], 6);
      for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2; HR.wire(P.rope, [[Math.cos(a) * R * 0.98, H + 0.012 * s, Math.sin(a) * R * 0.98], [0, H + 0.16 * s, 0]], 0.004 * s, [1, 1, 1], 4); }
      if (p.rope) { const pts = [[0, H + 0.16 * s, 0]]; for (let k = 0; k <= 30; k++) { const a = k * 0.55, r = 0.12 + k * 0.004; pts.push([R * 2 + Math.cos(a) * r * s, 0.015 * s + k * 0.0012, Math.sin(a) * r * s]); } HR.wire(P.rope, [[0, H + 0.16 * s, 0], [R * 1.2, 0.12 * s, 0], [R * 2 + 0.12 * s, 0.015 * s, 0]], 0.009 * s, [1, 1, 1], 6); HR.wire(P.rope, pts.slice(1), 0.009 * s, [1, 1, 1], 6); }
      if (p.water) AA.lathe(P.glass, [[H * 0.85, R * 0.94], [H * 0.85, 0]], { sides: n, color: () => [0.6, 0.75, 0.8] });
      return HR.done('dalw', P, {});
    } });
})(typeof window !== 'undefined' ? window : globalThis);

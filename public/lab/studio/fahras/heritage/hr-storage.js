// Aboden Assets — heritage/hr-storage.js — الصناديق والحفظ: المندوس (صندوق الخشب المطعّم بالنحاس)، والصندوق الحديدي المزخرف (صندوق السفر)، وسحّارة/تجوري صغيرة للحلي.
(function (g) {
  'use strict';
  const AA = g.AA, V = AA.v, HR = AA.hr;

  // مسامير نحاسية مرصوصة على خط
  function studLine(B, a, b, n, r, nrm) { for (let k = 0; k <= n; k++) { const p = V.lerp(a, b, k / n); const [u, w] = AA.basis(nrm); AA.blob(B, V.add(p, V.scale(nrm, r * 0.2)), V.scale(u, r), V.scale(nrm, r * 0.6), V.scale(w, r), () => [1.08, 1.04, 0.95], 0, 0, 0, () => 0.5, 0, true); } }
  HR.studLine = studLine;

  // ---------- المندوس ----------
  HR.def('mandoos', { name: 'مندوس', nameEn: 'Brass-studded wooden chest (mandoos)', group: 'storage',
    schema: [{ key: 'width', label: 'العرض', min: 0.6, max: 1.4, step: 0.05, def: 1, unit: 'م' }, { key: 'open', label: 'فتح الغطاء', min: 0, max: 1, step: 0.05, def: 0 }, { key: 'brass', label: 'كثافة النحاس', type: 'enum', options: [['rich', 'مطعّم بالكامل'], ['bands', 'أشرطة'], ['plain', 'سادة']], def: 'rich' }, { key: 'feet', label: 'أرجل', type: 'bool', def: true }, { key: 'contents', label: 'محتوى (أقمشة)', type: 'bool', def: true }],
    presets: { 'مندوس العروس': {}, 'مفتوح': { open: 1 }, 'سادة صغير': { width: 0.7, brass: 'bands', feet: false } },
    generate: (p, q) => {
      const P = HR.kit(), W = p.width, D = W * 0.52, H = W * 0.48, LH = H * 0.2, fh = p.feet ? 0.06 : 0, bh = H - LH;
      // الجسم
      AA.roundBox(P.woodDark, [0, fh + bh / 2, 0], [W, bh, D], 0.008, { seg: 1 });
      // التجويف لو مفتوح
      if (p.open > 0) { AA.box(P.dark, [0, fh + bh - 0.004, 0], [W - 0.04, 0.008, D - 0.04], [0.5, 0.4, 0.3], 1, {}); if (p.contents) { const rng = AA.rng(p.seed); for (let k = 0; k < 4; k++) { const fc = [[0.65, 0.12, 0.12], [0.15, 0.35, 0.3], [0.85, 0.7, 0.3], [0.35, 0.2, 0.45]][k]; AA.roundBox(P.cloth, [(-0.3 + k * 0.2) * W, fh + bh - 0.02, (rng() - 0.5) * 0.08], [W * 0.22, 0.05, D * 0.75], 0.02, { seg: 2, bulge: 0.01, color: () => fc }); } } }
      // الأرجل الكروية
      if (p.feet) for (const sx of [1, -1]) for (const sz of [1, -1]) AA.lathe(P.woodDark, [[0, 0], [0.002, 0.025], [0.02, 0.032], [0.045, 0.026], [0.06, 0.03], [0.061, 0]], { at: [sx * (W / 2 - 0.04), 0, sz * (D / 2 - 0.04)], sides: 12 });
      // الغطاء يدور حول المفصل الخلفي
      const n0w = P.woodDark.vertexCount, n0m = P.metal.vertexCount;
      AA.roundBox(P.woodDark, [0, LH / 2, D / 2], [W + 0.012, LH, D + 0.012], 0.01, { seg: 2 });
      const lidMetal = () => {
        if (p.brass === 'plain') return;
        // أشرطة على الغطاء
        for (const x of [-W * 0.42, 0, W * 0.42]) { AA.box(P.metal, [x, LH + 0.0015, D / 2], [0.035, 0.003, D + 0.014], [1, 1, 1], 1, {}); studLine(P.metal, [x, LH + 0.003, 0.01], [x, LH + 0.003, D - 0.01], 10, 0.004, [0, 1, 0]); }
        if (p.brass === 'rich') { AA.box(P.metal, [0, LH + 0.0012, D / 2], [W * 0.5, 0.0025, D * 0.5], [0.95, 0.93, 0.9], 1, {}); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; AA.blob(P.metal, [Math.cos(a) * W * 0.1, LH + 0.004, D / 2 + Math.sin(a) * D * 0.12], [0.005, 0, 0], [0, 0.003, 0], [0, 0, 0.005], () => [1.08, 1.04, 0.95], 0, 0, 0, () => 0.5, 0, true); } AA.blob(P.metal, [0, LH + 0.004, D / 2], [0.025, 0, 0], [0, 0.006, 0], [0, 0, 0.025], () => [1.1, 1.05, 0.95], 0, 0, 0, () => 0.5, 0, true); }
        // حافة الغطاء الأمامية
        studLine(P.metal, [-W / 2 + 0.02, LH / 2, D + 0.007], [W / 2 - 0.02, LH / 2, D + 0.007], 22, 0.0045, [0, 0, 1]);
      };
      lidMetal();
      // الغطاء بُني ومفصله عند z=0,y=0 ويمتد للأمام حتى z=D؛ يدور للأعلى ثم يُنقل لمكانه
      const th = p.open * 1.75, ct = Math.cos(th), st = Math.sin(th);
      for (const [B, from] of [[P.woodDark, n0w], [P.metal, n0m]]) for (let i = from; i < B.vertexCount; i++) { const y = B.pos[i * 3 + 1], z = B.pos[i * 3 + 2]; B.pos[i * 3 + 1] = fh + bh + y * ct + z * st; B.pos[i * 3 + 2] = z * ct - y * st - D / 2; }
      // نحاس الجسم الأمامي
      if (p.brass !== 'plain') {
        const zf = D / 2 + 0.002;
        for (const x of [-W * 0.42, W * 0.42]) { AA.box(P.metal, [x, fh + bh / 2, zf], [0.035, bh, 0.003], [1, 1, 1], 1, {}); studLine(P.metal, [x, fh + 0.015, zf + 0.002], [x, fh + bh - 0.015, zf + 0.002], 8, 0.004, [0, 0, 1]); }
        studLine(P.metal, [-W / 2 + 0.02, fh + 0.02, zf], [W / 2 - 0.02, fh + 0.02, zf], 24, 0.004, [0, 0, 1]);
        studLine(P.metal, [-W / 2 + 0.02, fh + bh - 0.02, zf], [W / 2 - 0.02, fh + bh - 0.02, zf], 24, 0.004, [0, 0, 1]);
        if (p.brass === 'rich') { for (const x of [-W * 0.21, W * 0.21]) { AA.box(P.metal, [x, fh + bh / 2, zf], [W * 0.26, bh * 0.6, 0.0025], [0.94, 0.92, 0.88], 1, {}); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; AA.blob(P.metal, [x + Math.cos(a) * W * 0.07, fh + bh / 2 + Math.sin(a) * bh * 0.18, zf + 0.003], [0.005, 0, 0], [0, 0.005, 0], [0, 0, 0.003], () => [1.08, 1.04, 0.95], 0, 0, 0, () => 0.5, 0, true); } AA.blob(P.metal, [x, fh + bh / 2, zf + 0.004], [0.018, 0, 0], [0, 0.018, 0], [0, 0, 0.005], () => [1.1, 1.05, 0.95], 0, 0, 0, () => 0.5, 0, true); } }
        // الجوانب
        for (const sd of [1, -1]) { const xf = sd * (W / 2 + 0.002); studLine(P.metal, [xf, fh + 0.02, -D / 2 + 0.02], [xf, fh + 0.02, D / 2 - 0.02], 12, 0.004, [sd, 0, 0]); studLine(P.metal, [xf, fh + bh - 0.02, -D / 2 + 0.02], [xf, fh + bh - 0.02, D / 2 - 0.02], 12, 0.004, [sd, 0, 0]); }
      }
      // القفل الأمامي ومقابض الجانبين
      AA.box(P.metal, [0, fh + bh - 0.04, D / 2 + 0.006], [0.07, 0.07, 0.006], [1, 1, 1], 1, {}); AA.blob(P.dark, [0, fh + bh - 0.045, D / 2 + 0.0095], [0.005, 0, 0], [0, 0.012, 0], [0, 0, 0.001], () => [1, 1, 1], 0, 0, 0, () => 0.5, 0, true);
      if (p.open < 0.05) HR.ring(P.metal, [0, fh + bh - 0.005, D / 2 + 0.016], 0.016, 0.003, [1, 1, 1], 12, 'z');
      for (const sd of [1, -1]) { AA.box(P.metal, [sd * (W / 2 + 0.004), fh + bh * 0.62, 0], [0.004, 0.05, 0.08], [1, 1, 1], 1, {}); HR.wire(P.metal, AA.bezier([[sd * (W / 2 + 0.01), fh + bh * 0.62, -0.05], [sd * (W / 2 + 0.03), fh + bh * 0.55, -0.04], [sd * (W / 2 + 0.03), fh + bh * 0.55, 0.04], [sd * (W / 2 + 0.01), fh + bh * 0.62, 0.05]], 8), 0.005, [1, 1, 1], 6); }
      return HR.done('mandoos', P, { collider: { type: 'box', size: [W, H + fh, D], center: [0, (H + fh) / 2, 0] }, physics: { mass: 25 * W, friction: 0.6 }, interact: 'open' }, { finish: 'brass' });
    } });

  // ---------- صندوق الصفيح المزخرف (صندوق السفر) ----------
  HR.def('tin_trunk', { name: 'صندوق صفيح ملوّن', nameEn: 'Painted tin trunk', group: 'storage',
    schema: [{ key: 'color', label: 'اللون', type: 'enum', options: [['green', 'أخضر'], ['red', 'أحمر'], ['blue', 'أزرق']], def: 'green' }, { key: 'size', label: 'الحجم', min: 0.6, max: 1.4, step: 0.05, def: 1, pct: true }, { key: 'stack', label: 'فوقه صندوق أصغر', type: 'bool', def: true }],
    presets: { 'أخضر': {}, 'أحمر مفرد': { color: 'red', stack: false } },
    generate: (p, q) => {
      const P = HR.kit(), base = { green: [0.16, 0.42, 0.3], red: [0.62, 0.14, 0.12], blue: [0.16, 0.3, 0.55] }[p.color];
      const one = (W, D, H, y0, rot) => {
        const n0 = P.bakelite.vertexCount, n1 = P.metal.vertexCount, n2 = P.iron.vertexCount;
        AA.roundBox(P.bakelite, [0, H * 0.42, 0], [W, H * 0.84, D], 0.006, { seg: 1, color: () => base }); // الجسم
        AA.roundBox(P.bakelite, [0, H * 0.92, 0], [W + 0.01, H * 0.16, D + 0.01], 0.012, { seg: 2, bulge: 0.01, color: () => base.map(c => c * 0.9) });
        // زخارف ورود مرسومة (بقع ملونة) وحواف صفراء
        const rng = AA.rng(p.seed + W * 100);
        for (let k = 0; k < 7; k++) { const x = (k - 3) * W * 0.12, y = H * (0.35 + 0.18 * Math.sin(k * 1.7)); for (let j = 0; j < 5; j++) { const a = j / 5 * Math.PI * 2; AA.blob(P.porcelain, [x + Math.cos(a) * 0.012, y + Math.sin(a) * 0.012, D / 2 + 0.002], [0.009, 0, 0], [0, 0.009, 0], [0, 0, 0.001], () => [[0.92, 0.85, 0.3], [0.95, 0.95, 0.9], [0.85, 0.3, 0.3]][k % 3], 0, 0, 0, rng, 0, true); } }
        for (const yy of [0.02, H * 0.82]) AA.box(P.metal, [0, yy, D / 2 + 0.002], [W, 0.012, 0.003], [1, 1, 1], 1, {});
        for (const x of [-W / 2 + 0.008, W / 2 - 0.008]) AA.box(P.metal, [x, H * 0.5, D / 2 + 0.003], [0.016, H, 0.004], [1, 1, 1], 1, {});
        AA.box(P.metal, [0, H * 0.8, D / 2 + 0.006], [0.045, 0.06, 0.004], [1, 1, 1], 1, {});
        for (const sd of [1, -1]) HR.wire(P.iron, AA.bezier([[sd * (W / 2 + 0.004), H * 0.7, -0.04], [sd * (W / 2 + 0.03), H * 0.6, -0.03], [sd * (W / 2 + 0.03), H * 0.6, 0.03], [sd * (W / 2 + 0.004), H * 0.7, 0.04]], 8), 0.005, [1, 1, 1], 5);
        for (const [B, f] of [[P.bakelite, n0], [P.metal, n1], [P.iron, n2]]) for (let i = f; i < B.vertexCount; i++) { const x = B.pos[i * 3], z = B.pos[i * 3 + 2], c = Math.cos(rot), s = Math.sin(rot); B.pos[i * 3] = x * c + z * s; B.pos[i * 3 + 2] = -x * s + z * c; B.pos[i * 3 + 1] += y0; }
      };
      const s = p.size;
      one(0.8 * s, 0.45 * s, 0.4 * s, 0, 0);
      const nP2 = P.porcelain.vertexCount;
      if (p.stack) one(0.55 * s, 0.32 * s, 0.28 * s, 0.4 * s + 0.01, 0.12);
      // زخارف الصندوق الثاني تتحرك معه
      if (p.stack) for (let i = nP2; i < P.porcelain.vertexCount; i++) { const x = P.porcelain.pos[i * 3], z = P.porcelain.pos[i * 3 + 2], c = Math.cos(0.12), sn = Math.sin(0.12); P.porcelain.pos[i * 3] = x * c + z * sn; P.porcelain.pos[i * 3 + 2] = -x * sn + z * c; P.porcelain.pos[i * 3 + 1] += 0.4 * s + 0.01; }
      const o = HR.done('tin_trunk', P, { collider: { type: 'box', size: [0.8 * s, 0.4 * s, 0.45 * s], center: [0, 0.2 * s, 0] } }, { finish: 'brass' });
      return o;
    } });
})(typeof window !== 'undefined' ? window : globalThis);

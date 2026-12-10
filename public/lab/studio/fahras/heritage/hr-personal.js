// Aboden Assets — heritage/hr-personal.js — مقتنيات الرجال والبيت: الخنجر بغمده وحزامه، السيف بجرابه، المسباح، المكحلة والمرآة،
// الراديو القديم، والهاتف ذو القرص.
(function (g) {
  'use strict';
  const AA = g.AA, V = AA.v, HR = AA.hr;
  const S = q => HR.SIDES[q];

  // ---------- الخنجر ----------
  HR.def('khanjar', { name: 'خنجر وحزام', nameEn: 'Khanjar dagger with belt', group: 'personal',
    schema: [{ key: 'drawn', label: 'مسلول (النصل ظاهر)', type: 'bool', def: false }, { key: 'belt', label: 'الحزام', type: 'bool', def: true }, HR.finishOpt('silver', ['silver', 'brass']), { key: 'display', label: 'على حامل عرض', type: 'bool', def: true }],
    presets: { 'في غمده': {}, 'مسلول': { drawn: true }, 'ذهبي': { finish: 'brass' } },
    generate: (p, q) => {
      const P = HR.kit(), rng = AA.rng(p.seed);
      // الغمد المعقوف (الطرف ينثني للأعلى) في المستوى XY، ثم يوضع مائلاً على حامل
      const sp = AA.bezier([[0, 0, 0], [0.02, -0.14, 0], [0.08, -0.22, 0], [0.16, -0.17, 0]], 14);
      if (!p.drawn) { AA.loft(P.metal, { path: sp, sides: 10, up: () => [0, 0, 1], capEnd: true, radius: t => { const w = 0.03 * (1 - t * 0.6) + 0.004; return [w, 0.012 * (1 - t * 0.4) + 0.003]; }, color: t => { const v = Math.sin(t * 60) > 0.6 ? 1.1 : 0.88; return [v, v, v]; } }); for (let k = 0; k < 4; k++) { const t = 0.1 + k * 0.22, i = Math.round(t * 14), a = sp[Math.min(13, i)], b = sp[Math.min(14, i + 1)], d = V.norm(V.sub(b, a)); HR.ring(P.metal, a, 0.03 * (1 - t * 0.6) + 0.006, 0.003, [1.1, 1.1, 1.05], 12, Math.abs(d[0]) > Math.abs(d[1]) ? 'x' : 'y'); } AA.lathe(P.metal, [[0, 0], [0.003, 0.012], [0.012, 0.01], [0.018, 0]], { at: sp[14], sides: 10 }); }
      // المقبض: قبضة قرن/خشب بتاج مسطح على شكل T
      HR.cyl(P.woodDark, [0, 0.0, 0], [0, 0.085, 0], 0.016, 0.014, [0.5, 0.35, 0.25], 10);
      AA.lathe(P.metal, [[0, 0.018], [0.006, 0.02], [0.008, 0.016]], { at: [0, 0.0, 0], sides: 12 });
      AA.roundBox(P.woodDark, [0, 0.1, 0], [0.07, 0.022, 0.024], 0.008, { seg: 2, color: () => [0.5, 0.35, 0.25] });
      for (let k = 0; k < 5; k++) AA.blob(P.metal, [(k - 2) * 0.012, 0.1, 0.013], [0.003, 0, 0], [0, 0.003, 0], [0, 0, 0.002], () => [1.1, 1.1, 1.05], 0, 0, 0, rng, 0, true);
      if (p.drawn) { // النصل المعقوف بحرف مزدوج وأخدود
        AA.loft(P.blade, { path: sp, sides: 4, up: () => [0, 0, 1], capEnd: true, radius: t => [0.022 * (1 - t * 0.85) + 0.001, 0.003 * (1 - t * 0.6)], color: () => [1, 1, 1] });
        // الغمد بجانبه
        const sp2 = sp.map(p0 => [p0[0] + 0.12, p0[1] + 0.02, p0[2] + 0.03]); AA.loft(P.metal, { path: sp2, sides: 10, up: () => [0, 0, 1], capEnd: true, radius: t => [0.03 * (1 - t * 0.6) + 0.004, 0.012 * (1 - t * 0.4) + 0.003] });
      }
      // الحزام الجلدي المطرز
      if (p.belt) { const N = 24, R = 0.17, pts = []; for (let k = 0; k <= N; k++) { const a = -Math.PI * 0.85 + k / N * Math.PI * 1.7; pts.push([Math.sin(a) * R * 0.2, -0.02 + Math.cos(a) * 0.01, -0.03 - R + Math.cos(a) * R]); }
        AA.loft(P.leather, { path: pts.map(p0 => [p0[0] - 0.03, p0[1], p0[2] + R]), sides: 4, up: () => [0, 1, 0], radius: () => [0.003, 0.03], color: () => [0.45, 0.3, 0.2] });
        for (let k = 0; k < 20; k++) { const pp = pts[1 + k % (N - 1)]; AA.blob(P.metal, [pp[0] - 0.033, pp[1] + (k % 2 ? 0.012 : -0.012), pp[2] + R], [0.003, 0, 0], [0, 0.003, 0], [0, 0, 0.003], () => [1.1, 1.1, 1], 0, 0, 0, rng, 0, true); } }
      // حامل العرض: قاعدة خشبية وتوضع القطعة مائلة
      const all = [P.metal, P.woodDark, P.blade, P.leather];
      if (p.display) { for (const B of all) for (let i = 0; i < B.vertexCount; i++) { const x = B.pos[i * 3], y = B.pos[i * 3 + 1], z = B.pos[i * 3 + 2], a = 0.35; B.pos[i * 3] = x * Math.cos(a) - y * Math.sin(a); B.pos[i * 3 + 1] = 0.26 + x * Math.sin(a) + y * Math.cos(a); B.pos[i * 3 + 2] = z; } AA.roundBox(P.wood, [0.03, 0.012, 0], [0.34, 0.024, 0.14], 0.008, { seg: 2 }); HR.cyl(P.wood, [-0.04, 0.02, 0], [-0.04, 0.22, 0], 0.01, 0.01, [1, 1, 1], 8); HR.cyl(P.wood, [0.12, 0.02, 0], [0.12, 0.1, 0], 0.01, 0.01, [1, 1, 1], 8); }
      else for (const B of all) for (let i = 0; i < B.vertexCount; i++) { const x = B.pos[i * 3], y = B.pos[i * 3 + 1], z = B.pos[i * 3 + 2]; B.pos[i * 3] = x; B.pos[i * 3 + 1] = 0.014 + z; B.pos[i * 3 + 2] = -y; }
      return HR.done('khanjar', P, { grip: [0, 0.05, 0] }, { finish: p.finish });
    } });

  // ---------- السيف ----------
  HR.def('saif', { name: 'سيف بجرابه', nameEn: 'Saif sword with scabbard', group: 'personal',
    schema: [{ key: 'drawn', label: 'مسلول جزئياً', min: 0, max: 1, step: 0.05, def: 0.25 }, { key: 'mount', label: 'العرض', type: 'enum', options: [['wall', 'معلق على حامل'], ['floor', 'على الأرض']], def: 'wall' }, HR.finishOpt('silver', ['silver', 'brass'])],
    presets: { 'معلق': {}, 'مغمد': { drawn: 0 }, 'ذهبي': { finish: 'brass' } },
    generate: (p, q) => {
      const P = HR.kit(), L = 0.82, cur = 0.06;
      // الجراب: منحنٍ قليلاً على المحور X
      const sc = []; for (let k = 0; k <= 16; k++) { const t = k / 16; sc.push([t * L, cur * Math.sin(t * Math.PI * 0.9) * 0.6, 0]); }
      AA.loft(P.leather, { path: sc, sides: 8, up: () => [0, 0, 1], capEnd: true, radius: t => [0.022 * (1 - t * 0.3), 0.009], color: () => [0.25, 0.17, 0.12] });
      for (let k = 0; k < 4; k++) AA.lathe(P.metal, [[-0.012, 0.024], [-0.012, 0.026], [0.012, 0.026], [0.012, 0.024]], { sides: 10 });
      // تحويل الحلقات المبنية على Y إلى X ووضعها
      { const B = P.metal; let off = 0; const per = B.vertexCount / 4; for (const t of [0.02, 0.2, 0.5, 0.97]) { const pt = sc[Math.round(t * 16)]; for (let j = off; j < off + per; j++) { const x = B.pos[j * 3], y = B.pos[j * 3 + 1], z = B.pos[j * 3 + 2]; B.pos[j * 3] = pt[0] + y; B.pos[j * 3 + 1] = pt[1] + x * 0.42; B.pos[j * 3 + 2] = z * 0.42; } off += per; } }
      HR.ring(P.metal, [0.2 * L, 0.02, 0], 0.012, 0.003, [1, 1, 1], 10, 'z'); HR.ring(P.metal, [0.5 * L, 0.035, 0], 0.012, 0.003, [1, 1, 1], 10, 'z');
      // النصل الظاهر (جزء مسحوب) والواقية والمقبض
      const dx = -p.drawn * 0.5;
      if (p.drawn > 0) AA.box(P.blade, [dx / 2, 0, 0], [-dx, 0.03, 0.004], [1, 1, 1], 1, {});
      AA.box(P.metal, [dx - 0.004, 0, 0], [0.008, 0.016, 0.1], [1, 1, 1], 1, {}); for (const sd of [1, -1]) AA.lathe(P.metal, [[0, 0], [0.002, 0.009], [0.01, 0.008], [0.014, 0]], { at: [dx - 0.004, -0.007, sd * 0.05], sides: 8 });
      HR.cyl(P.woodDark, [dx - 0.008, 0, 0], [dx - 0.13, 0.008, 0], 0.012, 0.013, [0.4, 0.28, 0.2], 10);
      for (let k = 0; k < 6; k++) HR.ring(P.metal, [dx - 0.02 - k * 0.02, 0.0015 * k, 0], 0.013, 0.002, [1, 1, 1], 10, 'x');
      AA.lathe(P.metal, [[0, 0], [0.003, 0.014], [0.015, 0.018], [0.025, 0.01], [0.03, 0]], { at: [0, 0, 0], sides: 10 });
      const all = [P.metal, P.blade, P.leather, P.woodDark];
      if (p.mount === 'wall') { // حامل خشبي بوتدين: السيف أفقي على ارتفاع 0.9
        for (const B of all) for (let i = 0; i < B.vertexCount; i++) { B.pos[i * 3] -= L * 0.35; B.pos[i * 3 + 1] += 0.95; B.pos[i * 3 + 2] += 0.03; }
        AA.roundBox(P.wood, [0, 0.95, -0.02], [0.9, 0.12, 0.025], 0.008, { seg: 2 }); for (const x of [-0.25, 0.25]) HR.cyl(P.wood, [x, 0.93, -0.01], [x + 0.005, 0.925, 0.06], 0.008, 0.007, [1, 1, 1], 8);
      } else for (const B of all) for (let i = 0; i < B.vertexCount; i++) { const y = B.pos[i * 3 + 1], z = B.pos[i * 3 + 2]; B.pos[i * 3] -= L * 0.35; B.pos[i * 3 + 1] = 0.015 + z; B.pos[i * 3 + 2] = -y; }
      return HR.done('saif', P, {}, { finish: p.finish });
    } });

  // ---------- المسباح ----------
  HR.def('misbaha', { name: 'مسباح', nameEn: 'Prayer beads (misbaha)', group: 'personal',
    schema: [{ key: 'beads', label: 'عدد الحبات', type: 'enum', options: [['33', '33'], ['99', '99']], def: '33' }, { key: 'material', label: 'الخامة', type: 'enum', options: [['amber', 'كهرمان'], ['yusr', 'يسر أسود'], ['wood', 'عود'], ['pearl', 'لؤلؤ']], def: 'amber' }],
    presets: { 'كهرمان': {}, 'يسر': { material: 'yusr' }, 'لؤلؤ 99': { material: 'pearl', beads: '99' } },
    generate: (p, q) => {
      const P = HR.kit(), rng = AA.rng(p.seed), N = +p.beads, r = N === 33 ? 0.0055 : 0.0042;
      const col = { amber: [0.85, 0.5, 0.12], yusr: [0.08, 0.07, 0.06], wood: [0.45, 0.28, 0.16], pearl: [0.95, 0.93, 0.88] }[p.material];
      const B = p.material === 'amber' ? P.glass : p.material === 'pearl' ? P.porcelain : P.bakelite;
      // حلقة ملقاة على شكل قطرة غير منتظمة
      const pts = []; for (let k = 0; k < N; k++) { const t = k / N * Math.PI * 2, rr = 0.07 + 0.02 * Math.sin(t * 2 + 0.5) + 0.01 * Math.sin(t * 5); pts.push([Math.cos(t) * rr, r, Math.sin(t) * rr * 0.75]); }
      for (let k = 0; k < N; k++) { const c = pts[k], big = k % 11 === 0 && N === 33 || k % 33 === 0; const rr = big ? r * 1.1 : r; AA.lathe(B, [[-rr, 0], [-rr * 0.7, rr * 0.75], [0, rr], [rr * 0.7, rr * 0.75], [rr, 0]], { at: [c[0], c[1] - rr + r, c[2]], sides: 8, color: () => AA.vary(col, rng, 0.12) }); }
      if (p.material === 'amber') for (let k = 0; k < N; k++) { const c = pts[k]; AA.blob(P.goods, c, [r * 0.8, 0, 0], [0, r * 0.8, 0], [0, 0, r * 0.8], () => col.map(x => x * 0.85), 0, 0, 0, rng, 0, true); }
      // الشاهد والشرابة
      AA.lathe(B, [[0, 0], [0.003, r * 0.9], [0.012, r * 0.8], [0.02, r * 0.5], [0.024, 0]], { at: [0, 0, 0], sides: 10, color: () => col });
      HR.cyl(B, [0.09, r, 0], [0.12, r, 0], r * 0.9, r * 0.5, col, 10);
      for (let k = 0; k < 8; k++) HR.wire(P.cloth, [[0.12, r, 0], [0.135 + k * 0.002, r * 0.6, (k - 3.5) * 0.002], [0.155 + k * 0.002, 0.0015, (k - 3.5) * 0.004]], 0.0009, col.map(x => x * 0.8 + 0.1), 3);
      return HR.done('misbaha', P, {});
    } });

  // ---------- الراديو القديم ----------
  HR.def('radio', { name: 'راديو قديم', nameEn: 'Vintage tube radio', group: 'personal',
    schema: [{ key: 'style', label: 'النوع', type: 'enum', options: [['wood', 'صندوق خشب بقماش'], ['leather', 'ترانزستور بجلد']], def: 'wood' }, { key: 'on', label: 'شغّال', type: 'bool', def: true }],
    presets: { 'خشب': {}, 'ترانزستور': { style: 'leather' } },
    generate: (p, q) => {
      const P = HR.kit(), wood = p.style === 'wood';
      const W = wood ? 0.42 : 0.26, H = wood ? 0.26 : 0.17, D = wood ? 0.2 : 0.08;
      AA.roundBox(wood ? P.woodDark : P.leather, [0, H / 2, 0], [W, H, D], wood ? 0.03 : 0.012, { seg: 3, color: () => wood ? [1, 1, 1] : [0.45, 0.25, 0.15] });
      // واجهة القماش (السماعة) والمؤشر والأزرار
      const zf = D / 2 + 0.001;
      AA.roundBox(P.cloth, [-W * 0.18, H * 0.55, zf], [W * 0.5, H * 0.62, 0.004], 0.01, { seg: 1, color: () => [0.75, 0.66, 0.5] });
      for (let k = 0; k < 6; k++) AA.box(P.woodDark, [-W * 0.18, H * 0.3 + k * H * 0.1, zf + 0.003], [W * 0.5, 0.006, 0.004], [0.7, 0.7, 0.7], 1, {});
      AA.roundBox(P.glass, [W * 0.24, H * 0.65, zf], [W * 0.32, H * 0.3, 0.006], 0.006, { seg: 1 });
      AA.box(p.on ? P.flame : P.porcelain, [W * 0.24, H * 0.65, zf - 0.001], [W * 0.3, H * 0.27, 0.002], p.on ? [1, 0.85, 0.5] : [0.92, 0.88, 0.75], 1, {});
      for (let k = 0; k < 7; k++) AA.box(P.dark, [W * 0.24 - W * 0.12 + k * W * 0.04, H * 0.65, zf + 0.0005], [0.0015, H * 0.12, 0.001], [1, 1, 1], 1, {});
      AA.box(P.metal, [W * 0.2, H * 0.65, zf + 0.002], [0.002, H * 0.24, 0.001], [1, 0.3, 0.2], 1, {});
      for (const x of [W * 0.13, W * 0.35]) { AA.lathe(P.bakelite, [[0, 0], [0, 0.02], [0.012, 0.022], [0.018, 0.016], [0.02, 0]], { at: [x, H * 0.25, zf], sides: 14, color: () => [0.25, 0.15, 0.08] }); }
      // تدوير الأزرار لتواجه +Z
      { const B = P.bakelite; for (let i = 0; i < B.vertexCount; i++) { const x = B.pos[i * 3], y = B.pos[i * 3 + 1], z = B.pos[i * 3 + 2]; const cx = x > W * 0.24 ? W * 0.35 : W * 0.13, cy = H * 0.25; const lx = x - cx, lz = z - zf; B.pos[i * 3] = cx + lx; B.pos[i * 3 + 1] = cy + lz; B.pos[i * 3 + 2] = zf + (y - cy); } }
      if (!wood) { HR.wire(P.leather, AA.bezier([[-W / 2 + 0.02, H, 0], [-W * 0.3, H + 0.08, 0], [W * 0.3, H + 0.08, 0], [W / 2 - 0.02, H, 0]], 10), 0.006, [0.4, 0.22, 0.13], 4); HR.cyl(P.metal, [W / 2 - 0.03, H, -D / 4], [W / 2 - 0.06, H + 0.35, -D / 4], 0.003, 0.002, [1, 1, 1], 6); }
      else for (const sd of [1, -1]) AA.box(P.woodDark, [sd * (W / 2 - 0.03), 0.008, 0], [0.04, 0.016, D - 0.02], [0.8, 0.8, 0.8], 1, {});
      return HR.done('radio', P, { sound: p.on ? 'radio' : undefined, light: p.on ? { at: [W * 0.24, H * 0.65, D / 2 + 0.05], color: [1, 0.8, 0.45], intensity: 0.15, distance: 0.8 } : null }, { finish: 'brass' });
    } });

  // ---------- الهاتف ذو القرص ----------
  HR.def('phone', { name: 'هاتف قرص', nameEn: 'Rotary telephone', group: 'personal',
    schema: [{ key: 'color', label: 'اللون', type: 'enum', options: [['black', 'أسود'], ['red', 'أحمر'], ['ivory', 'عاجي'], ['green', 'أخضر']], def: 'black' }, { key: 'lifted', label: 'السماعة مرفوعة', type: 'bool', def: false }],
    presets: { 'أسود': {}, 'عاجي': { color: 'ivory' }, 'أحمر مرفوع': { color: 'red', lifted: true } },
    generate: (p, q) => {
      const P = HR.kit(), c = { black: [0.06, 0.06, 0.06], red: [0.6, 0.08, 0.06], ivory: [0.9, 0.86, 0.75], green: [0.12, 0.32, 0.22] }[p.color], n = S(q);
      // القاعدة: هرم مقطوع مدوّر
      AA.roundBox(P.bakelite, [0, 0.03, 0], [0.2, 0.06, 0.22], 0.025, { seg: 3, color: () => c });
      AA.roundBox(P.bakelite, [0, 0.075, -0.01], [0.16, 0.04, 0.16], 0.02, { seg: 3, color: () => c });
      // القرص المائل في الأمام
      const dc = [0, 0.075, 0.075], tilt = 0.55, n0 = P.metal.vertexCount;
      AA.lathe(P.metal, [[0, 0], [0.0005, 0.045], [0.006, 0.046], [0.008, 0]], { sides: n });
      AA.lathe(P.porcelain, [[0.0085, 0.018], [0.0086, 0]], { sides: n, color: () => [0.96, 0.95, 0.9] });
      for (let k = 0; k < 10; k++) { const a = 0.9 + k * 0.48; AA.lathe(P.dark, [[0.0082, 0.0065], [0.0083, 0]], { at: [Math.sin(a) * 0.033, 0, Math.cos(a) * 0.033], sides: 10, color: () => [0.95, 0.95, 0.92] }); }
      for (const B of [P.metal, P.porcelain, P.dark]) for (let i = (B === P.metal ? n0 : 0); i < B.vertexCount; i++) { const x = B.pos[i * 3], y = B.pos[i * 3 + 1], z = B.pos[i * 3 + 2]; B.pos[i * 3] = dc[0] + x; B.pos[i * 3 + 1] = dc[1] + y * Math.cos(tilt) + z * Math.sin(tilt); B.pos[i * 3 + 2] = dc[2] - y * Math.sin(tilt) + z * Math.cos(tilt); }
      // السماعة: مقبض مقوّس بطرفين كأسيين
      const hs = (at, rot) => { const n2 = P.bakelite.vertexCount; AA.loft(P.bakelite, { path: AA.bezier([[-0.1, 0.0, 0], [-0.05, 0.03, 0], [0.05, 0.03, 0], [0.1, 0.0, 0]], 10), sides: 8, radius: () => [0.016, 0.013], color: () => c }); for (const sd of [1, -1]) AA.lathe(P.bakelite, [[0, 0], [0.002, 0.03], [0.012, 0.03], [0.03, 0.014], [0.035, 0]], { at: [sd * 0.1, -0.03, 0], sides: 14, color: () => c }); HR.place(P.bakelite, n2, at, rot); };
      if (!p.lifted) { for (const sd of [1, -1]) AA.roundBox(P.bakelite, [sd * 0.065, 0.105, -0.01], [0.03, 0.03, 0.04], 0.01, { seg: 2, color: () => c }); hs([0, 0.145, -0.01], 0); }
      else hs([0.25, 0.04, 0.05], 0.6);
      // السلك الحلزوني
      const coil = []; const a0 = [-0.1, 0.03, 0], a1 = p.lifted ? [0.15, 0.02, 0.06] : [-0.12, 0.1, -0.01]; for (let k = 0; k <= 80; k++) { const t = k / 80, b = V.lerp(a0, a1, t), ang = t * Math.PI * 2 * 18; coil.push([b[0] - 0.01, b[1] + Math.cos(ang) * 0.006 - Math.sin(t * Math.PI) * 0.03, b[2] + Math.sin(ang) * 0.006 + 0.06]); }
      HR.wire(P.bakelite, coil, 0.0018, c, 4);
      return HR.done('phone', P, {}, { finish: 'silver' });
    } });

  // ---------- المكحلة والمرآة ----------
  HR.def('mukhula', { name: 'مكحلة ومرآة', nameEn: 'Kohl pot & hand mirror', group: 'personal',
    schema: [HR.finishOpt('silver', ['silver', 'brass']), { key: 'mirror', label: 'المرآة', type: 'bool', def: true }],
    presets: { 'فضية': {}, 'نحاسية': { finish: 'brass' } },
    generate: (p, q) => {
      const P = HR.kit(), n = S(q);
      AA.lathe(P.metal, [[0, 0], [0.0005, 0.018], [0.004, 0.02], [0.01, 0.014], [0.03, 0.026], [0.05, 0.024], [0.065, 0.012], [0.075, 0.006], [0.085, 0.008], [0.09, 0]], { sides: n, color: (y, a, i) => [3, 7].includes(i) ? [1.1, 1.08, 1.04] : [1, 1, 1] });
      AA.lathe(P.metal, [[0.09, 0.004], [0.1, 0.003], [0.11, 0.006], [0.115, 0]], { sides: 10 });
      HR.cyl(P.metal, [0.03, 0.002, 0.03], [0.12, 0.004, 0.06], 0.0018, 0.0012, [1, 1, 1], 5); // الميل
      HR.wire(P.metal, [[0.0, 0.08, 0], [0.025, 0.07, 0.01], [0.03, 0.04, 0.02], [0.03, 0.01, 0.03]], 0.0008, [1, 1, 1], 3);
      if (p.mirror) { const at = [-0.12, 0.006, 0.02]; AA.lathe(P.metal, [[0, 0.07], [0.008, 0.07], [0.01, 0.065], [0.008, 0]], { at, sides: n + 8 }); AA.lathe(P.glass, [[0.0105, 0.062], [0.0106, 0]], { at, sides: n + 8, color: () => [0.85, 0.9, 0.95] }); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; AA.blob(P.metal, [at[0] + Math.sin(a) * 0.072, 0.01, at[2] + Math.cos(a) * 0.072], [0.006, 0, 0], [0, 0.004, 0], [0, 0, 0.006], () => [1.1, 1.08, 1.04], 0, 0, 0, () => 0.5, 0, true); } HR.cyl(P.metal, [at[0] - 0.07, 0.006, at[2] - 0.02], [at[0] - 0.17, 0.008, at[2] - 0.06], 0.009, 0.007, [1, 1, 1], 10); }
      return HR.done('mukhula', P, {}, { finish: p.finish });
    } });
})(typeof window !== 'undefined' ? window : globalThis);

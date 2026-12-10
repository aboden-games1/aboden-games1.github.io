// Aboden Assets — heritage/hr-light.js — الإضاءة والكيروسين: السراج الفخاري، الفنر (فانوس الإعصار)، الأتريك (فانوس الضغط)، والدافور (البريمس).
// (الفانوس المعلّق للمجلس موجود في majlis/ باسم lantern)
(function (g) {
  'use strict';
  const AA = g.AA, V = AA.v, HR = AA.hr;
  const S = q => HR.SIDES[q];

  // ---------- السراج ----------
  HR.def('siraj', { name: 'سراج', nameEn: 'Clay oil lamp (siraj)', group: 'light',
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['clay', 'فخار مفتوح'], ['brass', 'نحاس بغطاء'], ['stand', 'على قاعدة عالية']], def: 'clay' }, { key: 'lit', label: 'مشتعل', type: 'bool', def: true }],
    presets: { 'فخار': {}, 'نحاسي': { kind: 'brass' }, 'على حامل': { kind: 'stand' } },
    generate: (p, q) => {
      const P = HR.kit(), B = p.kind === 'clay' ? P.clay : P.metal, n = S(q), base = p.kind === 'stand' ? 0.22 : 0;
      if (p.kind === 'stand') { AA.lathe(P.metal, [[0, 0], [0.0005, 0.07], [0.01, 0.072], [0.02, 0.05], [0.03, 0.02], [0.08, 0.012], [0.09, 0.02], [0.1, 0.012], [0.2, 0.01], [0.21, 0.04], [0.22, 0.045], [0.222, 0]], { sides: n, color: (y, a, i) => [6, 8].includes(i) ? [1.1, 1.08, 1] : [1, 1, 1] }); }
      // جسم السراج: صحن صغير مقروص من جهة لمكان الفتيلة (+Z)
      const n0 = B.vertexCount;
      AA.lathe(B, [[0, 0], [0.0005, 0.03], [0.006, 0.04], [0.018, 0.048], [0.026, 0.05], [0.028, 0.047], [0.024, 0.04], [0.01, 0.03], [0.008, 0]], { sides: n, uvU: 2, uvV: 1 });
      for (let i = n0; i < B.vertexCount; i++) { const x = B.pos[i * 3], z = B.pos[i * 3 + 2], r = Math.hypot(x, z); if (r < 1e-5) continue; const a = Math.atan2(x, z), pinch = Math.max(0, Math.cos(a)) ** 6; B.pos[i * 3 + 2] = z + pinch * r * 0.9; B.pos[i * 3] = x * (1 - pinch * 0.55); B.pos[i * 3 + 1] += base; }
      if (p.kind === 'brass') { AA.lathe(P.metal, [[0.026, 0.042], [0.034, 0.03], [0.038, 0.012], [0.04, 0.006], [0.044, 0]], { at: [0, base, -0.004], sides: n }); HR.ring(P.metal, [0, base + 0.02, -0.06], 0.016, 0.003, [1, 1, 1], 12, 'x'); }
      if (p.kind === 'clay') AA.loft(P.clay, { path: AA.bezier([[0, 0.02, -0.045], [0, 0.04, -0.07], [0, 0.015, -0.075]], 6), sides: 6, radius: () => 0.006 });
      // الزيت والفتيلة
      AA.lathe(P.dark, [[0.012, 0.035], [0.016, 0]], { at: [0, base, 0], sides: n, color: () => [0.35, 0.25, 0.12] });
      HR.cyl(P.cloth, [0, base + 0.016, 0.04], [0, base + 0.032, 0.072], 0.003, 0.0025, [0.25, 0.22, 0.2], 5);
      if (p.lit) HR.flameInto(P, [0, base + 0.032, 0.073], 0.035, 0.007);
      return HR.done('siraj', P, { light: p.lit ? { at: [0, base + 0.06, 0.07], color: [1, 0.62, 0.28], intensity: 0.3, distance: 2, flicker: true } : null });
    } });

  // ---------- الفنر (فانوس الإعصار) ----------
  HR.def('fanar', { name: 'فنر (فانوس كيروسين)', nameEn: 'Hurricane kerosene lantern', group: 'light',
    schema: [{ key: 'lit', label: 'مشتعل', type: 'bool', def: true }, { key: 'color', label: 'اللون', type: 'enum', options: [['red', 'أحمر'], ['green', 'أخضر'], ['tin', 'صفيح'], ['brass', 'نحاس']], def: 'red' }, { key: 'rust', label: 'صدأ وقدم', min: 0, max: 1, step: 0.05, def: 0.3 }, { key: 'soot', label: 'سخام الزجاجة', min: 0, max: 1, step: 0.05, def: 0.2 }],
    presets: { 'أحمر مشتعل': {}, 'أخضر': { color: 'green' }, 'قديم مطفأ': { lit: false, rust: 0.9, soot: 0.8, color: 'tin' } },
    generate: (p, q) => {
      const P = HR.kit(), n = S(q), rng = AA.rng(p.seed);
      const paint = p.color === 'red' ? [0.62, 0.1, 0.08] : p.color === 'green' ? [0.12, 0.32, 0.18] : p.color === 'brass' ? [1, 1, 1] : [0.85, 0.86, 0.85];
      const B = p.color === 'brass' ? P.metal : P.metal2;
      const pc = (y, a) => { const r = p.rust * Math.max(0, Math.sin(a * 5 + y * 40) * Math.sin(a * 3 - y * 70)); return paint.map((c, i) => c * (1 - r) + [0.4, 0.22, 0.1][i] * r); };
      // الخزان
      AA.lathe(B, [[0, 0], [0.0005, 0.07], [0.008, 0.078], [0.03, 0.08], [0.045, 0.075], [0.055, 0.06], [0.06, 0.04], [0.062, 0]], { sides: n, color: pc });
      HR.cyl(B, [0.05, 0.05, 0], [0.065, 0.06, 0], 0.01, 0.009, [1, 1, 1], 8); // فتحة التعبئة
      // الحامل والأنابيب الجانبية (تهوية الإعصار)
      for (const sd of [1, -1]) { const x = sd * 0.075; AA.loft(B, { path: [[x, 0.04, 0], [x, 0.21, 0], [x * 0.85, 0.23, 0], [x * 0.5, 0.245, 0]], sides: 8, radius: () => 0.007, color: (t) => pc(t, sd) }); }
      AA.box(B, [0, 0.04, 0], [0.16, 0.006, 0.016], paint, 1, {});
      // حامل الفتيلة ومفتاحها
      AA.lathe(P.metal, [[0.062, 0.03], [0.075, 0.028], [0.08, 0.02], [0.082, 0]], { sides: 12 });
      HR.cyl(P.metal, [0.022, 0.072, 0], [0.04, 0.072, 0.03], 0.004, 0.004, [1, 1, 1], 6); AA.lathe(P.metal, [[0, 0], [0.002, 0.008], [0.004, 0]], { at: [0.04, 0.068, 0.032], sides: 10 });
      // الزجاجة (منتفخة) والقبعة
      AA.lathe(P.glass, [[0.082, 0.04], [0.09, 0.045], [0.12, 0.058], [0.15, 0.058], [0.175, 0.045], [0.19, 0.035], [0.2, 0.034]], { sides: n, capBottom: false, capTop: false, color: (y) => { const sk = p.soot * Math.max(0, (y - 0.13) / 0.07); return [1 - sk * 0.8, 1 - sk * 0.82, 1 - sk * 0.85]; } });
      AA.lathe(B, [[0.2, 0.036], [0.21, 0.05], [0.235, 0.052], [0.245, 0.04], [0.255, 0.02], [0.26, 0]], { sides: n, color: pc });
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; AA.blob(P.dark, [Math.sin(a) * 0.05, 0.226, Math.cos(a) * 0.05], [0.004, 0, 0], [0, 0.006, 0], [0, 0, 0.004], () => [1, 1, 1], 0, 0, 0, rng, 0, true); }
      // حمّالة السلك والحلقة
      HR.wire(P.metal, AA.bezier([[-0.078, 0.2, 0], [-0.07, 0.36, 0], [0.07, 0.36, 0], [0.078, 0.2, 0]], 12), 0.0022, [0.9, 0.9, 0.9], 5);
      for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + 0.4; HR.wire(P.metal, [[Math.sin(a) * 0.058, 0.13, Math.cos(a) * 0.058], [Math.sin(a) * 0.062, 0.2, Math.cos(a) * 0.062]], 0.0016, [1, 1, 1], 4); }
      AA.lathe(P.cloth, [[0, 0.006], [0.012, 0.006], [0.014, 0]], { at: [0, 0.082, 0], sides: 8, color: () => [0.95, 0.92, 0.85] });
      if (p.lit) { HR.flameInto(P, [0, 0.094, 0], 0.045, 0.012); }
      return HR.done('fanar', P, { light: p.lit ? { at: [0, 0.13, 0], color: [1, 0.68, 0.34], intensity: 0.6, distance: 4, flicker: true } : null, hang: [0, 0.36, 0] }, { finish: 'brass', finish2: p.color === 'tin' ? 'tin' : 'enamel' });
    } });

  // ---------- الأتريك (فانوس الضغط) ----------
  HR.def('atreek', { name: 'أتريك (فانوس ضغط)', nameEn: 'Pressure lantern (atreek)', group: 'light',
    schema: [{ key: 'lit', label: 'مشتعل', type: 'bool', def: true }, HR.finishOpt('brass', ['brass', 'silver', 'tin'])],
    presets: { 'مضاء': {}, 'نيكل مطفأ': { finish: 'silver', lit: false } },
    generate: (p, q) => {
      const P = HR.kit(), n = S(q);
      // خزان الضغط مع المضخة والساعة
      AA.lathe(P.metal, [[0, 0], [0.0005, 0.08], [0.01, 0.085], [0.03, 0.09], [0.08, 0.088], [0.11, 0.075], [0.125, 0.05], [0.13, 0.02], [0.132, 0]], { sides: n, color: (y, a, i) => i === 3 ? [1.08, 1.06, 1] : [1, 1, 1] });
      HR.cyl(P.metal, [0.07, 0.06, 0.04], [0.098, 0.06, 0.06], 0.009, 0.009, [1, 1, 1], 8); AA.lathe(P.bakelite, [[0, 0], [0.002, 0.012], [0.012, 0.012], [0.014, 0]], { at: [0.1, 0.055, 0.062], sides: 10, color: () => [0.15, 0.1, 0.07] });
      AA.lathe(P.metal, [[0, 0], [0, 0.02], [0.008, 0.02], [0.008, 0]], { at: [-0.075, 0.07, 0.05], sides: 14 });
      AA.lathe(P.porcelain, [[0.008, 0.017], [0.0085, 0]], { at: [-0.075, 0.07, 0.05], sides: 14, color: () => [0.96, 0.95, 0.9] });
      // أنبوب المزج والقاعدة
      HR.cyl(P.metal, [0, 0.13, 0], [0, 0.17, 0], 0.012, 0.012, [1, 1, 1], 10);
      AA.lathe(P.metal, [[0.17, 0.04], [0.175, 0.07], [0.18, 0.072], [0.182, 0.04]], { sides: n });
      // الرتينة (القميص) والزجاجة الأسطوانية
      AA.lathe(p.lit ? P.flame : P.cloth, [[0, 0], [0.004, 0.012], [0.02, 0.02], [0.04, 0.018], [0.05, 0.008], [0.052, 0]], { at: [0, 0.2, 0], sides: 14, color: () => p.lit ? [1, 0.95, 0.85] : [0.95, 0.94, 0.9] });
      AA.lathe(P.glass, [[0.182, 0.066], [0.3, 0.066]], { sides: n, capBottom: false, capTop: false });
      for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; HR.cyl(P.metal, [Math.sin(a) * 0.07, 0.18, Math.cos(a) * 0.07], [Math.sin(a) * 0.07, 0.305, Math.cos(a) * 0.07], 0.003, 0.003, [1, 1, 1], 5); }
      // القبعة والمدخنة والمقبض
      AA.lathe(P.metal, [[0.3, 0.07], [0.305, 0.09], [0.315, 0.09], [0.34, 0.06], [0.35, 0.035], [0.37, 0.03], [0.372, 0.035], [0.38, 0.034], [0.385, 0]], { sides: n, color: (y, a, i) => [1, 2].includes(i) ? [1.08, 1.06, 1] : [1, 1, 1] });
      for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; AA.blob(P.dark, [Math.sin(a) * 0.068, 0.33, Math.cos(a) * 0.068], [0.005, 0, 0], [0, 0.004, 0], [0, 0, 0.005], () => [1, 1, 1], 0, 0, 0, () => 0.5, 0, true); }
      HR.wire(P.metal, AA.bezier([[-0.035, 0.375, 0], [-0.04, 0.47, 0], [0.04, 0.47, 0], [0.035, 0.375, 0]], 12), 0.0035, [1, 1, 1], 6);
      return HR.done('atreek', P, { light: p.lit ? { at: [0, 0.22, 0], color: [1, 0.92, 0.78], intensity: 1.0, distance: 7 } : null, hang: [0, 0.47, 0], sound: p.lit ? 'hiss' : undefined }, { finish: p.finish });
    } });

  // ---------- الدافور (بريمس) ----------
  HR.def('primus', { name: 'دافور (بريمس)', nameEn: 'Kerosene primus stove', group: 'light',
    schema: [{ key: 'lit', label: 'مشتعل', type: 'bool', def: true }, { key: 'pot', label: 'إناء فوقه', type: 'enum', options: [['none', 'بدون'], ['teapot', 'براد'], ['qidr', 'قدر']], def: 'teapot' }, HR.finishOpt('brass', ['brass', 'copper'])],
    presets: { 'يغلي الشاي': {}, 'بدون إناء': { pot: 'none' }, 'مطفأ': { lit: false, pot: 'none' } },
    generate: (p, q) => {
      const P = HR.kit(), n = S(q);
      AA.lathe(P.metal, [[0, 0.06], [0.0005, 0.07], [0.01, 0.08], [0.05, 0.085], [0.08, 0.075], [0.095, 0.05], [0.1, 0.02], [0.102, 0]], { at: [0, 0.01, 0], sides: n, color: (y, a, i) => i === 3 ? [1.08, 1.06, 1] : [1, 1, 1] });
      // ثلاث أرجل مقوسة وحلقة الحامل وأذرعه
      for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); HR.wire(P.iron, [[s * 0.06, 0.03, c * 0.06], [s * 0.1, 0.01, c * 0.1], [s * 0.11, 0, c * 0.11]], 0.004, [1, 1, 1], 5); HR.wire(P.iron, [[s * 0.075, 0.085, c * 0.075], [s * 0.1, 0.16, c * 0.1], [s * 0.1, 0.19, c * 0.1], [s * 0.03, 0.19, c * 0.03]], 0.004, [1, 1, 1], 5); }
      HR.ring(P.iron, [0, 0.19, 0], 0.1, 0.004, [1, 1, 1], 24);
      // عمود الموقد والرأس
      HR.cyl(P.metal, [0, 0.1, 0], [0, 0.14, 0], 0.008, 0.008, [1, 1, 1], 8);
      AA.lathe(P.metal, [[0.14, 0.012], [0.15, 0.03], [0.16, 0.034], [0.165, 0.03], [0.166, 0]], { sides: 14 });
      AA.lathe(P.iron, [[0.168, 0.042], [0.172, 0.045], [0.175, 0.03], [0.176, 0]], { sides: 14 });
      // المضخة
      HR.cyl(P.metal, [0.07, 0.07, 0.03], [0.07, 0.11, 0.03], 0.008, 0.008, [1, 1, 1], 8); AA.lathe(P.metal, [[0, 0], [0.002, 0.012], [0.006, 0.012], [0.008, 0]], { at: [0.07, 0.11, 0.03], sides: 10 });
      if (p.lit) { for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, c = [Math.sin(a) * 0.028, 0.17, Math.cos(a) * 0.028]; AA.lathe(P.flame, [[0, 0], [0.002, 0.004], [0.012, 0.005], [0.022, 0]], { at: c, sides: 6, color: () => [0.45, 0.6, 1] }); } }
      if (p.pot === 'teapot') { AA.lathe(P.metal2, [[0, 0], [0.0005, 0.055], [0.01, 0.065], [0.05, 0.075], [0.09, 0.065], [0.115, 0.04], [0.12, 0.035], [0.13, 0]], { at: [0, 0.192, 0], sides: n, color: (y) => [1 - Math.max(0, 1 - y / 0.05) * 0.6, 1 - Math.max(0, 1 - y / 0.05) * 0.6, 1 - Math.max(0, 1 - y / 0.05) * 0.6] }); AA.loft(P.metal2, { path: AA.bezier([[0, 0.23, 0.06], [0, 0.26, 0.1], [0, 0.29, 0.12]], 6), sides: 8, radius: t => 0.012 - t * 0.007, capEnd: true }); HR.wire(P.bakelite, AA.bezier([[-0.045, 0.315, 0], [-0.04, 0.38, 0], [0.04, 0.38, 0], [0.045, 0.315, 0]], 10), 0.006, [0.15, 0.1, 0.07], 6); }
      if (p.pot === 'qidr') { AA.lathe(P.metal2, [[0, 0], [0.0005, 0.1], [0.01, 0.12], [0.1, 0.12], [0.11, 0.125], [0.104, 0.11], [0.01, 0.11], [0.01, 0]], { at: [0, 0.192, 0], sides: n, color: (y) => y < 0.04 ? [0.4, 0.4, 0.4] : [1, 1, 1] }); }
      return HR.done('primus', P, { light: p.lit ? { at: [0, 0.18, 0], color: [0.6, 0.7, 1], intensity: 0.4, distance: 1.5 } : null, sound: p.lit ? 'roar' : undefined }, { finish: p.finish, finish2: 'tin' });
    } });
})(typeof window !== 'undefined' ? window : globalThis);

// Aboden Assets — theeban/tb-corridor.js — ممرات مهجورة متسخة: قطع ممر 4 م (مستقيم، زاوية، تقاطع، نهاية بباب) بأرضية ملطخة
// وجدران متقشرة وآثار رطوبة، ونفايات وأوراق متناثرة، وإضاءة نيون زرقاء خافتة (بعضها مطفأ أو يرمش)؛ وكومة نفايات وأوراق كأصول منفصلة
(function (g) {
  'use strict';
  const AA = g.AA, K = AA.kit, V = AA.v, TB = AA.tb, LP = AA.lp;
  const sh = TB.shade, ti = TB.tint;
  const SEG = 4, CW = 2.4, CH = 2.8, T = 0.2;
  const BLUE = [0.32, 0.5, 1.0];

  // ---------- قطع النفايات ----------
  // كيس نفايات: كتلة منتفخة بعقدة
  TB.bagInto = function (P, c, s, col, rng) {
    const B = P.custom('trashBag', LP.mat('plastic', { roughness: 0.35, metalness: 0.05 }));
    LP.ico(B, [c[0], c[1] + 0.2 * s, c[2]], [0.26 * s, 0.22 * s, 0.24 * s], 1, d => AA.mixc(K.c(col), [1, 1, 1], d[1] > 0.4 ? 0.12 : 0), { shape: d => { const k = 0.85 + 0.3 * TB.hash3(d.map(x => x + c[0])); return [d[0] * k, Math.max(d[1] * k, -0.85), d[2] * k]; } });
    K.cyl(B, [c[0], c[1] + 0.38 * s, c[2]], [c[0] + 0.02 * s, c[1] + 0.5 * s, c[2]], 0.05 * s, 0.015 * s, 5, col);
    void rng;
  };
  // علبة مشروب (واقفة أو ملقاة)
  TB.canInto = function (P, c, lying, rot, col) {
    const d = lying ? [Math.cos(rot), 0, Math.sin(rot)] : [0, 1, 0], a = lying ? [c[0], 0.033, c[2]] : c, b = V.madd(a, d, 0.12), M = P('metal');
    K.cyl(M, a, b, 0.033, 0.033, 8, col); K.cyl(M, V.madd(b, d, -0.004), V.madd(b, d, 0.004), 0.028, 0.028, 8, 'tbSteel');
    K.cyl(P('stone'), V.madd(a, d, 0.05), V.madd(a, d, 0.08), 0.0335, 0.0335, 8, 'tbWhite', null, { noCaps: true });
  };
  // قارورة
  TB.bottleInto = function (P, c, lying, rot, glassCol) {
    const d = lying ? [Math.cos(rot), 0, Math.sin(rot)] : [0, 1, 0], a = lying ? [c[0], 0.04, c[2]] : c, G = P.custom('bottle', LP.mat('glass', { roughness: 0.15, opacity: 0.6 }));
    K.cyl(G, a, V.madd(a, d, 0.18), 0.04, 0.04, 8, glassCol); K.cyl(G, V.madd(a, d, 0.18), V.madd(a, d, 0.24), 0.04, 0.014, 8, glassCol); K.cyl(P('plastic'), V.madd(a, d, 0.24), V.madd(a, d, 0.26), 0.015, 0.015, 6, 'tbRawafid');
  };
  // كرة ورق مكرمش
  TB.crumpleInto = function (P, c, s, col) { LP.ico(P('paper'), [c[0], c[1] + 0.035 * s, c[2]], [0.04 * s, 0.035 * s, 0.04 * s], 1, () => K.c(col || '#e4dfd2'), { shape: d => { const k = 0.7 + 0.5 * TB.hash3(d.map(x => x * 3 + c[2])); return d.map(x => x * k); } }); };
  // ورقة مسطحة (A4 تقريباً) بانحناء خفيف
  TB.sheetInto = function (P, c, rot, col, lines, w, h, tilt) {
    w = w || 0.21; h = h || 0.297; const B = P.custom('paper', LP.mat('paper', { roughness: 0.95, doubleSided: true })), o = { at: c, rot }, y = tilt || 0;
    K.quad(B, [-w / 2, 0.003 + y, -h / 2], [w / 2, 0.003, -h / 2], [w / 2, 0.006, h / 2], [-w / 2, 0.003 + y * 0.5, h / 2], col || '#ebe6da', [0, 1, 0], o);
    if (lines) for (let k = 0; k < 5; k++) K.quad(P('paperInk'), [-w * 0.38, 0.0068, -h * 0.35 + k * 0.045], [w * (0.1 + (k % 3) * 0.12), 0.0068, -h * 0.35 + k * 0.045], [w * (0.1 + (k % 3) * 0.12), 0.0068, -h * 0.35 + k * 0.045 + 0.012], [-w * 0.38, 0.0068, -h * 0.35 + k * 0.045 + 0.012], '#55606a', [0, 1, 0], o);
  };
  // كرتون مفرود أو صندوق مفتوح
  TB.cardboardInto = function (P, c, rot, open, s) {
    s = s || 1; const B = P('cardboard'), o = { at: c, rot }, col = '#a8865a';
    if (!open) { K.quad(B, [-0.35 * s, 0.006, -0.25 * s], [0.35 * s, 0.006, -0.25 * s], [0.38 * s, 0.006, 0.25 * s], [-0.33 * s, 0.006, 0.26 * s], col, [0, 1, 0], o); K.box(P('paperInk'), [0, 0.0075, 0], [0.5 * s, 0.002, 0.04 * s], '#8a6c45', o); return; }
    const w = 0.45 * s, h = 0.32 * s, d = 0.35 * s;
    for (const [x, z, sx, sz] of [[0, d / 2, w, 0.012], [0, -d / 2, w, 0.012], [w / 2, 0, 0.012, d], [-w / 2, 0, 0.012, d]]) K.box(B, [x, h / 2, z], [sx, h, sz], col, o);
    K.box(B, [0, 0.006, 0], [w, 0.012, d], sh(col, 0.15), o);
    K.quad(B, [-w / 2, h, d / 2], [w / 2, h, d / 2], [w / 2, h + 0.05, d / 2 + 0.17 * s], [-w / 2, h + 0.05, d / 2 + 0.17 * s], ti(col, 0.05), [0, 1, 0.3], o);
    K.quad(B, [w / 2, h, -d / 2], [w / 2, h, d / 2], [w / 2 + 0.16 * s, h - 0.08, d / 2], [w / 2 + 0.16 * s, h - 0.08, -d / 2], ti(col, 0.05), [1, 1, 0], o);
    K.box(P('paperInk'), [0, h * 0.6, d / 2 + 0.007], [w * 0.5, 0.05 * s, 0.002], '#6b5236', o);
  };
  // بقعة على الأرض (مضلع رقيق)
  TB.stainInto = function (P, c, r, col, rng, y) {
    const n = 9, poly = []; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2, rr = r * (0.6 + rng() * 0.6); poly.push([Math.cos(a) * rr, Math.sin(a) * rr * (0.6 + rng() * 0.4)]); }
    K.extrude(P('grime'), poly, 'y', y || 0.004, (y || 0.004) + 0.002, col, { at: c, rot: rng() * 6 });
  };
  // نثر نفايات على مساحة (x0..x1, z0..z1) بكثافة density
  TB.litter = function (P, x0, x1, z0, z1, density, papers, rng, opts) {
    opts = opts || {}; const A = (x1 - x0) * (z1 - z0), n = Math.round(A * density * 5), np = Math.round(A * papers * 3.5);
    const rx = () => x0 + rng() * (x1 - x0), rz = () => z0 + rng() * (z1 - z0);
    const cans = ['tbRed', 'tbRawafid', '#2f8a4a', 'tbYellow', 'tbSteel'];
    for (let i = 0; i < n; i++) {
      const k = rng(), c = [rx(), 0, rz()];
      if (k < 0.32) TB.canInto(P, c, rng() < 0.7, rng() * 6, cans[Math.floor(rng() * 5)]);
      else if (k < 0.5) TB.crumpleInto(P, c, 0.8 + rng() * 0.6, rng() < 0.3 ? '#cfc6b0' : '#e4dfd2');
      else if (k < 0.62) TB.bottleInto(P, c, rng() < 0.75, rng() * 6, rng() < 0.5 ? '#3d7a46' : '#7a5a2e');
      else if (k < 0.78) { const o = { at: c, rot: rng() * 6 }; K.quad(P('wrapper'), [-0.07, 0.004, -0.04], [0.07, 0.004, -0.05], [0.06, 0.006, 0.05], [-0.06, 0.004, 0.04], ['#d23c35', '#e9b23a', '#2f6fb3', '#f4f2ec'][Math.floor(rng() * 4)], [0, 1, 0], o); }
      else if (k < 0.9 && !opts.noBags) TB.bagInto(P, c, 0.6 + rng() * 0.6, rng() < 0.6 ? '#1d1f22' : '#2e3a2a', rng);
      else TB.stainInto(P, c, 0.15 + rng() * 0.25, rng() < 0.5 ? '#3a3228' : '#2b2a26', rng, 0.003);
    }
    for (let i = 0; i < np; i++) { const c = [rx(), 0, rz()]; if (rng() < 0.18) { for (let k = 0; k < 3 + Math.floor(rng() * 3); k++) TB.sheetInto(P, [c[0] + (rng() - 0.5) * 0.08, 0.002 * k, c[2] + (rng() - 0.5) * 0.08], rng() * 6, k % 2 ? '#e8e2d4' : '#ddd5c2', k === 0); } else TB.sheetInto(P, c, rng() * 6, ['#ebe6da', '#e0d8c5', '#d9e0e6', '#efe9c9'][Math.floor(rng() * 4)], rng() < 0.6, null, null, rng() < 0.3 ? 0.03 : 0); }
  };
  // مواد الحزمة الإضافية
  const mats = P => { P.custom('paper', LP.mat('paper', { roughness: 0.95, doubleSided: true })); P.custom('paperInk', LP.mat('paper', { roughness: 0.95 })); P.custom('grime', LP.mat('stone', { roughness: 1 })); P.custom('wrapper', LP.mat('plastic', { roughness: 0.4, doubleSided: true })); P.custom('cardboard', LP.mat('paper', { roughness: 0.95, doubleSided: true })); };

  // ---------- قطعة ممر ----------
  TB.def('corridor', { name: 'ممر مهجور', nameEn: 'Dirty corridor', group: 'tb_tunnel',
    schema: [{ key: 'kind', label: 'القطعة', type: 'enum', options: [['straight', 'مستقيم'], ['corner', 'زاوية'], ['tee', 'تقاطع T'], ['end', 'نهاية بباب']], def: 'straight' },
      { key: 'trash', label: 'كمية النفايات', min: 0, max: 1, step: 0.05, def: 0.6 }, { key: 'papers', label: 'كمية الأوراق', min: 0, max: 1, step: 0.05, def: 0.5 }, { key: 'dirt', label: 'الاتساخ', min: 0, max: 1, step: 0.05, def: 0.7 },
      { key: 'light', label: 'الإضاءة', type: 'enum', options: [['blue', 'زرقاء خافتة'], ['flicker', 'زرقاء ترمش'], ['broken', 'مكسورة (مطفأة)'], ['red', 'حمراء طوارئ']], def: 'blue' }, { key: 'wall', label: 'لون الجدار', type: 'enum', options: [['#7f8a86', 'أخضر رمادي'], ['#8a8478', 'بيج متسخ'], ['#6f7b88', 'أزرق رمادي'], ['tbConcrete', 'خرسانة']], def: '#7f8a86' },
      { key: 'cutaway', label: 'بدون سقف (للكاميرا العلوية)', type: 'bool', def: true }],
    presets: { 'مستقيم': {}, 'زاوية': { kind: 'corner' }, 'تقاطع': { kind: 'tee', trash: 0.8 }, 'نهاية بباب': { kind: 'end', light: 'flicker' }, 'نظيف نسبياً': { trash: 0.15, papers: 0.2, dirt: 0.3 }, 'طوارئ': { light: 'red', trash: 0.9, papers: 0.9 } },
    generate: (p, q) => {
      const P = K.parts(); mats(P);
      const rng = AA.rng(p.seed), h = SEG / 2, St = P('stone'), wc = p.wall, dirt = p.dirt;
      const open = { n: true, s: true, e: false, w: false };
      if (p.kind === 'corner') Object.assign(open, { n: false, e: true });
      if (p.kind === 'tee') Object.assign(open, { e: true });
      if (p.kind === 'end') Object.assign(open, { n: false });
      // الأرضية: بلاط مكسور الألوان
      TB.box(St, [0, -0.1, 0], [CW + 2 * T, 0.2, SEG], 'tbConcreteDark', 0.02);
      for (const dir of ['e', 'w']) if (open[dir]) TB.box(St, [(dir === 'e' ? 1 : -1) * (CW / 2 + T + (h - CW / 2 - T) / 2), -0.1, 0], [h - CW / 2 - T, 0.2, CW + 2 * T], 'tbConcreteDark', 0.02);
      const tile = 0.6, nx = Math.ceil(SEG / tile);
      for (let i = 0; i < nx; i++) for (let j = 0; j < nx; j++) { const x = -h + (i + 0.5) * SEG / nx, z = -h + (j + 0.5) * SEG / nx; if (Math.abs(x) > CW / 2 + 0.05 && !(open.e && x > 0 && Math.abs(z) < CW / 2) && !(open.w && x < 0 && Math.abs(z) < CW / 2)) continue; const v = rng(); K.box(St, [x, 0.005, z], [SEG / nx - 0.015, 0.01, SEG / nx - 0.015], v < 0.15 ? '#7d786c' : v < 0.5 ? '#9a9486' : '#8c8679'); if (rng() < 0.12 * dirt) K.box(P('dark'), [x + (rng() - 0.5) * 0.2, 0.0105, z], [0.01, 0.002, SEG / nx * 0.7], '#2a2722', null, 0); }
      // الجدران
      const wallPiece = (o, x0, x1) => {
        const w = x1 - x0, cx = (x0 + x1) / 2;
        TB.box(St, [cx, CH / 2, 0], [w, CH, T], 'tbConcrete2', 0.02, o);
        K.box(St, [cx, 0.65, T / 2 + 0.004], [w, 1.3, 0.008], wc, o); K.box(St, [cx, 1.31, T / 2 + 0.006], [w, 0.04, 0.01], sh(wc, 0.35), o);
        K.box(St, [cx, 0.06, T / 2 + 0.008], [w, 0.12, 0.012], '#3a3631', o);
        // آثار رطوبة وتقشر وملصقات ممزقة
        const nG = Math.round(w * 2 * dirt);
        for (let k = 0; k < nG; k++) { const x = x0 + 0.1 + rng() * (w - 0.2), hh = 0.3 + rng() * 1.2; K.box(P('grime'), [x, CH - 0.2 - hh / 2, T / 2 + 0.009], [0.03 + rng() * 0.08, hh, 0.002], rng() < 0.5 ? '#6a665c' : '#726d62', o); }
        for (let k = 0; k < Math.round(w * 1.2 * dirt); k++) { const x = x0 + 0.2 + rng() * (w - 0.4), y = 0.2 + rng() * 1.0; K.box(St, [x, y, T / 2 + 0.01], [0.12 + rng() * 0.3, 0.08 + rng() * 0.2, 0.003], ti('tbConcrete2', 0.1), o, (rng() - 0.5) * 0.3); }
        if (rng() < 0.7 * p.papers + 0.2) { const x = x0 + 0.4 + rng() * (w - 0.8), y = 1.5 + rng() * 0.4; K.box(P('paper'), [x, y, T / 2 + 0.011], [0.3, 0.42, 0.002], rng() < 0.5 ? '#e0d8c5' : '#d9e0e6', o, (rng() - 0.5) * 0.15); K.box(P('paperInk'), [x, y + 0.1, T / 2 + 0.013], [0.22, 0.05, 0.002], rng() < 0.5 ? 'tbRed' : '#3a4a6a', o); if (rng() < 0.5) K.tri(P('paper'), [x - 0.15, y - 0.21, T / 2 + 0.012], [x + 0.05, y - 0.21, T / 2 + 0.012], [x - 0.15, y - 0.4, T / 2 + 0.03], '#e0d8c5', [0, 0, 1], o); }
        // كابلات وأنابيب أعلى الجدار
        K.cyl(P('metal'), [x0, CH - 0.25, T / 2 + 0.08], [x1, CH - 0.25, T / 2 + 0.08], 0.05, 0.05, 8, 'tbSteel2', o); K.cyl(P('rubber'), [x0, CH - 0.38, T / 2 + 0.04], [x1, CH - 0.38, T / 2 + 0.04], 0.02, 0.02, 5, 'tbRubber', o);
      };
      const side = (dir) => { const sx = dir === 'e' ? 1 : -1, o = { at: [sx * (CW / 2 + T / 2), 0, 0], rot: dir === 'e' ? -Math.PI / 2 : Math.PI / 2 }; if (!open[dir]) wallPiece(o, -h, h); else { wallPiece(o, -h, -CW / 2); wallPiece(o, CW / 2, h); for (const z of [CW / 2 + T / 2, -CW / 2 - T / 2]) wallPiece({ at: [sx * (CW / 2 + T + (h - CW / 2 - T) / 2), 0, z], rot: z > 0 ? Math.PI : 0 }, -(h - CW / 2 - T) / 2, (h - CW / 2 - T) / 2); } };
      side('e'); side('w');
      if (!open.n) { wallPiece({ at: [0, 0, -h + T / 2], rot: 0 }, -CW / 2 - T, CW / 2 + T);
        if (p.kind === 'end') { const o = { at: [0, 0, -h + T], rot: 0 }; TB.box(P('metal'), [0, 1.05, 0.03], [1.0, 2.1, 0.05], 'tbSteel2', 0.01, o); TB.box(P('metal'), [0, 1.05, 0.0], [1.15, 2.2, 0.04], 'tbGunmetal', 0.01, o); K.box(P('metal'), [0.38, 1.0, 0.065], [0.04, 0.16, 0.03], 'tbSteel', o); K.box(P('grime'), [0, 0.3, 0.059], [0.95, 0.5, 0.002], '#3e3a34', o); TB.sign(P, 'EXIT', [0, 2.45, 0.02], 0.035, '#1f6f4a', 'tbWhite', o); } }
      if (!p.cutaway) TB.box(St, [0, CH + 0.1, 0], [CW + 2 * T, 0.2, SEG], 'tbConcrete2', 0.02);
      // الإضاءة: مصباح نيون طولي على الجدار الأيمن
      const lc = p.light === 'red' ? [1, 0.12, 0.08] : BLUE, lit = p.light !== 'broken', lo = { at: [CW / 2, 0, 0], rot: -Math.PI / 2 };
      TB.box(P('metal'), [0, CH - 0.55, 0.06], [1.3, 0.1, 0.12], 'tbGunmetal', 0.01, lo);
      K.box(lit ? P.custom('neon', LP.mat('lamp', { emissive: lc, glow: p.light === 'flicker' ? 1.1 : 0.9 })) : P('dark'), [0, CH - 0.6, 0.1], [1.15, 0.035, 0.035], lit ? 'white' : '#2a2d33', lo);
      if (!lit) { K.box(P('glass'), [0.3, 0.012, 0.6], [0.3, 0.004, 0.05], 'glass', lo, 0.4); }
      // اتساخ الأرضية: بقع ورطوبة وبركة
      const nS = Math.round(4 * dirt) + 1; for (let k = 0; k < nS; k++) TB.stainInto(P, [(rng() - 0.5) * (CW - 0.3), 0, (rng() - 0.5) * (SEG - 0.4)], 0.2 + rng() * 0.45, ['#5e5446', '#6a5f4e', '#504a42'][Math.floor(rng() * 3)], rng, 0.011 + k * 0.0005);
      if (dirt > 0.5 && rng() < 0.6) K.extrude(P.custom('puddle', LP.mat('water', { roughness: 0.05, metalness: 0.3, opacity: 0.8 })), K.circle(0.35 + rng() * 0.3, 10).map(([x, z]) => [x * (1 + rng() * 0.3), z * 0.6]), 'y', 0.014, 0.016, '#1d2228', { at: [(rng() - 0.5) * 0.8, 0, (rng() - 0.5) * 2], rot: rng() * 3 });
      // النفايات (قرب الجدارين، والوسط شبه فاضي للمرور) والأوراق في كل مكان
      for (const sx of [1, -1]) TB.litter(P, sx > 0 ? CW / 2 - 0.55 : -CW / 2 + 0.05, sx > 0 ? CW / 2 - 0.05 : -CW / 2 + 0.55, -h + 0.2, h - 0.2, p.trash, p.papers * 0.3, rng);
      TB.litter(P, -CW / 2 + 0.5, CW / 2 - 0.5, -h + 0.2, h - 0.2, p.trash * 0.25, p.papers, rng, { noBags: true });
      if (p.trash > 0.4) { TB.cardboardInto(P, [-CW / 2 + 0.4, 0, (rng() - 0.5) * 2], rng() * 0.5, rng() < 0.5, 0.9); if (rng() < 0.6) TB.cardboardInto(P, [CW / 2 - 0.45, 0, (rng() - 0.5) * 2.5], 1.4 + rng() * 0.4, false, 1); }
      if (p.trash > 0.6) { const c = [CW / 2 - 0.35, 0, -h + 0.6]; TB.cyl(P('metal'), c, V.add(c, [0, 0.75, 0]), 0.25, 'tbOlive2', 10, 0.02); K.cyl(P('metal'), V.add(c, [0, 0.75, 0]), V.add(c, [0, 0.78, 0]), 0.27, 0.27, 10, 'tbSteel2'); TB.bagInto(P, V.add(c, [-0.35, 0, 0.35]), 1, '#1d1f22', rng); }
      const light = lit ? { at: K.X([0, CH - 1.1, 0.9], lo), color: lc, intensity: p.light === 'red' ? 3.6 : 3.4, distance: 7, flicker: p.light === 'flicker' } : null;
      return TB.done('corridor', P, { snap: { size: SEG, open }, light, interior: { floorTop: 0.01 }, cover: false }, { ao: 0.18, dust: 0.05 });
    } });

  // ---------- كومة نفايات ----------
  TB.def('trash', { name: 'كومة نفايات', nameEn: 'Trash pile', group: 'tb_props',
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['bags', 'أكياس'], ['bin', 'حاوية مقلوبة'], ['cardboard', 'كراتين'], ['mixed', 'خليط']], def: 'mixed' }, { key: 'size', label: 'المساحة', min: 0.6, max: 3, step: 0.1, def: 1.4, unit: 'م' }],
    presets: { 'خليط': {}, 'أكياس': { kind: 'bags' }, 'حاوية مقلوبة': { kind: 'bin' }, 'كراتين': { kind: 'cardboard', size: 1.8 } },
    generate: (p, q) => {
      const P = K.parts(); mats(P); const rng = AA.rng(p.seed), s = p.size;
      if (p.kind === 'bags' || p.kind === 'mixed') for (let k = 0; k < Math.round(s * (p.kind === 'bags' ? 5 : 2.5)); k++) { const a = rng() * 6, d = rng() * s * 0.4; TB.bagInto(P, [Math.cos(a) * d, k > 4 ? 0.25 : 0, Math.sin(a) * d], 0.8 + rng() * 0.6, ['#1d1f22', '#2e3a2a', '#20262e'][Math.floor(rng() * 3)], rng); }
      if (p.kind === 'bin') { const M = P('metal'), a = [0, 0.3, -0.2], b = [0, 0.3, 0.55]; TB.cyl(M, a, b, 0.3, 'tbOlive2', 12, 0.02); K.cyl(P('dark'), V.add(b, [0, 0, 0.001]), V.add(b, [0, 0, 0.004]), 0.27, 0.27, 12, '#121416'); TB.box(M, [0.35, 0.02, 0.8], [0.6, 0.03, 0.6], 'tbOlive2', 0.01, { at: [0, 0, 0], rot: 0.5 }); TB.litter(P, -s / 2, s / 2, 0.5, 0.5 + s, 1.0, 0.7, rng); }
      if (p.kind === 'cardboard' || p.kind === 'mixed') for (let k = 0; k < Math.round(s * 2); k++) TB.cardboardInto(P, [(rng() - 0.5) * s, 0, (rng() - 0.5) * s], rng() * 6, rng() < 0.6, 0.8 + rng() * 0.5);
      TB.litter(P, -s / 2, s / 2, -s / 2, s / 2, p.kind === 'mixed' ? 1 : 0.5, 0.6, rng, { noBags: true });
      return TB.done('trash', P, { collider: K.boxCol(s, 0.6, s), cover: 'crouch', noise: 'rustle' }, { ao: 0.25, dust: 0.05 });
    } });

  // ---------- أوراق متناثرة ----------
  TB.def('papers', { name: 'أوراق متناثرة', nameEn: 'Scattered papers', group: 'tb_props',
    schema: [{ key: 'size', label: 'المساحة', min: 0.5, max: 4, step: 0.1, def: 1.5, unit: 'م' }, { key: 'amount', label: 'الكمية', min: 0.1, max: 1, step: 0.05, def: 0.6 }, { key: 'files', label: 'ملفات ومجلدات', type: 'bool', def: true }],
    presets: { 'متناثرة': {}, 'كثيفة': { amount: 1, size: 2.5 }, 'قليلة': { amount: 0.25, files: false } },
    generate: (p, q) => {
      const P = K.parts(); mats(P); const rng = AA.rng(p.seed), s = p.size, n = Math.round(s * s * p.amount * 8) + 2;
      for (let i = 0; i < n; i++) TB.sheetInto(P, [(rng() - 0.5) * s, 0.0015 * (i % 4), (rng() - 0.5) * s], rng() * 6, ['#ebe6da', '#e0d8c5', '#d9e0e6', '#efe9c9'][Math.floor(rng() * 4)], rng() < 0.7, null, null, rng() < 0.25 ? 0.03 : 0);
      for (let i = 0; i < Math.round(n / 4); i++) TB.crumpleInto(P, [(rng() - 0.5) * s, 0, (rng() - 0.5) * s], 0.8 + rng() * 0.5);
      if (p.files) for (let k = 0; k < 2; k++) { const o = { at: [(rng() - 0.5) * s * 0.6, 0, (rng() - 0.5) * s * 0.6], rot: rng() * 6 }, col = k ? '#c9a24a' : '#3d6fa8'; TB.box(P('cardboard'), [0, 0.01, 0], [0.24, 0.02, 0.32], col, 0.004, o); TB.box(P('paper'), [0.01, 0.022, 0.005], [0.22, 0.006, 0.3], '#ebe6da', 0.002, o); K.quad(P('cardboard'), [-0.12, 0.024, -0.16], [0.12, 0.024, -0.16], [0.12, 0.09, -0.3], [-0.12, 0.09, -0.3], col, [0, 1, -0.5], o); }
      return TB.done('papers', P, { pickup: false, noise: 'rustle' }, { ao: 0, dust: 0 });
    } });
})(typeof window !== 'undefined' ? window : globalThis);

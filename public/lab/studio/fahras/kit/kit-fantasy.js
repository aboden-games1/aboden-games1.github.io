// Aboden Assets — kit/kit-fantasy.js — شخصيات خيالية: السعلاة، الجني الأزرق، فارس الرمال، حارس النخيل، روبوت الصحراء، عفريت القلم، ساحرة الواحة، وحش الكثبان
// كلها بهيكل عظمي وحركات (وقوف، مشي أو طيران، هجوم/سحر، وحركة خاصة)، وبنفس أسلوب الحزمة: أوجه مسطحة وألوان من اللوحة.
// الأمام = +Z، الأصل بين القدمين على الأرض.
(function (g) {
  'use strict';
  const AA = g.AA, K = AA.kit, LP = AA.lp, V = AA.v, lerp = AA.lerp, mixc = AA.mixc;
  const sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const glowMat = (c, k) => LP.mat('lamp', { emissive: c, glow: k || 1.4 });

  // ---------- هيكل إنسان (يقبل نسباً مختلفة) ----------
  // d = { hip, knee, ankle, chest, sh, neck, top, shX, hipX, elbow, hand, foot, noLegs, tail:[...نقاط ذيل بدل الرجلين] }
  function biped(d) {
    const k = new AA.Skeleton();
    k.add('root', null, [0, 0, 0], [0, 0.1, 0]);
    k.add('hips', 'root', [0, d.hip, 0], [0, d.hip + 0.08, 0]);
    k.add('spine', 'hips', [0, d.hip + 0.08, 0], [0, d.chest, 0]);
    k.add('chest', 'spine', [0, d.chest, 0], [0, d.neck, 0]);
    k.add('neck', 'chest', [0, d.neck, 0], [0, d.neck + 0.06, 0]);
    k.add('head', 'neck', [0, d.neck + 0.06, 0], [0, d.top, 0.01]);
    for (const [sd, x] of [['L', 1], ['R', -1]]) {
      k.add('clav' + sd, 'chest', [0.03 * x, d.sh, 0], [d.shX * x, d.sh, 0]);
      k.add('upArm' + sd, 'clav' + sd, [d.shX * x, d.sh, 0], [(d.shX + 0.04) * x, d.elbow, 0]);
      k.add('loArm' + sd, 'upArm' + sd, [(d.shX + 0.04) * x, d.elbow, 0], [(d.shX + 0.06) * x, d.hand + 0.05, 0.02]);
      k.add('hand' + sd, 'loArm' + sd, [(d.shX + 0.06) * x, d.hand + 0.05, 0.02], [(d.shX + 0.065) * x, d.hand - 0.05, 0.03]);
      if (!d.noLegs) {
        k.add('thigh' + sd, 'hips', [d.hipX * x, d.hip, 0], [d.hipX * x, d.knee, 0.01]);
        k.add('shin' + sd, 'thigh' + sd, [d.hipX * x, d.knee, 0.01], [d.hipX * x, d.ankle, 0]);
        k.add('foot' + sd, 'shin' + sd, [d.hipX * x, d.ankle, 0], [d.hipX * x, 0.01, d.foot || 0.1]);
      }
    }
    if (d.tail) d.tail.forEach((p, i) => k.add('tail' + i, i ? 'tail' + (i - 1) : 'hips', i ? d.tail[i - 1] : [0, d.hip, 0], p));
    return k;
  }
  // مشية برجلين بقدم مثبتة + حركات ثانوية
  const walkClip = (sk, dur, speed, lift, extra) => AA.gaitClip(sk, { duration: dur, speed, extra,
    legs: [['L', 0], ['R', 0.5]].map(([sd, ph]) => ({ chain: ['thigh' + sd, 'shin' + sd], foot: 'foot' + sd, phase: ph, duty: 0.6, lift, limits: [[-70, 40], [0, 120]], init: [-5, 10], footSwing: 0 })) });
  const breathe = (t, T) => sin(t / T * PI * 2);
  const on = (B, sk, bone) => B.setSkin([[sk.id(bone), 1]]);
  const auto = (B, sk, bones, s) => { B.skinFn = AA.autoSkin(sk, bones, s || 4); };
  // ذراع (منشورين) ويد
  function arm(B, sk, d, sd, x, col, r0, r1, handCol, handR) {
    on(B, sk, 'upArm' + sd); LP.prism(B, [d.shX * x, d.sh, 0], [(d.shX + 0.04) * x, d.elbow, 0], r0, r0 * 0.85, 6, col);
    on(B, sk, 'loArm' + sd); LP.prism(B, [(d.shX + 0.04) * x, d.elbow, 0], [(d.shX + 0.06) * x, d.hand + 0.05, 0.02], r0 * 0.85, r1, 6, col);
    if (handCol) { on(B, sk, 'hand' + sd); LP.ico(B, [(d.shX + 0.062) * x, d.hand, 0.025], handR || r1 * 1.25, 0, () => handCol); }
  }
  function leg(B, sk, d, sd, x, col, r0, footCol, footR) {
    on(B, sk, 'thigh' + sd); LP.prism(B, [d.hipX * x, d.hip + 0.02, 0], [d.hipX * x, d.knee, 0.01], r0, r0 * 0.85, 6, col);
    on(B, sk, 'shin' + sd); LP.prism(B, [d.hipX * x, d.knee, 0.01], [d.hipX * x, d.ankle + 0.02, 0], r0 * 0.85, r0 * 0.7, 6, col);
    on(B, sk, 'foot' + sd); LP.ico(B, [d.hipX * x, d.ankle * 0.6, 0.04], footR || [r0 * 0.9, d.ankle * 0.6, r0 * 1.5], 0, () => footCol || col);
  }
  const done = (id, P, sk, clips, meta) => K.done(id, P, Object.assign({ skeleton: sk.toJSON(), clips, collider: { type: 'capsule', radius: 0.3, height: meta.h || 1.5, axis: 'y' } }, meta));
  const CL = (...a) => a; // قائمة الحركات للمعرض

  // ================= 1) السعلاة =================
  K.def('silah', { name: 'السعلاة', nameEn: 'Siʿla (desert ghoul)', group: 'fantasy',
    schema: [{ key: 'height', label: 'الطول', min: 1.4, max: 2.6, step: 0.1, def: 1.9, unit: 'م' }, K.color('dress', 'لون الثوب', '#5a4a3a', [['#5a4a3a', 'بني ممزق'], ['#3a3d44', 'رمادي'], ['#4a2a2a', 'عنابي']]), K.color('eyes', 'لون العيون', 'yellow', [['red', 'أحمر'], ['teal', 'أخضر مزرق']]), { key: 'hair', label: 'طول الشعر', min: 0.3, max: 1, step: 0.05, def: 0.8, pct: true }],
    presets: { 'عيون حمراء': { eyes: 'red', dress: '#4a2a2a' }, 'صغيرة': { height: 1.4 } },
    clips: CL(['idle', 'وقوف'], ['walk', 'مشي'], ['attack', 'خمش'], ['scream', 'صراخ']),
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed), S = p.height / 1.9, skinC = K.c('#8f7d6a'), hairC = K.c('#1c1918'), dc = K.c(p.dress);
      const d = { hip: 0.82, knee: 0.45, ankle: 0.08, chest: 1.25, sh: 1.42, neck: 1.48, top: 1.95, shX: 0.17, hipX: 0.09, elbow: 1.02, hand: 0.55, foot: 0.14 };
      const sk = biped(d), B = P('cloth'), Sk = P('ceramic'), H = P('grass'), D = P('dark'), G = P.custom('eyes', glowMat(K.c(p.eyes), 1.8));
      // ثوب ممزق: مخروط بحافة مسننة
      auto(B, sk, ['hips', 'spine', 'chest', 'thighL', 'thighR', 'shinL', 'shinR'], 3);
      const n = K.sides(q, 10), rows = [[d.neck - 0.02, 0.1], [d.sh, 0.2], [d.chest, 0.19], [d.hip, 0.22], [d.knee, 0.27], [0.3, 0.32]];
      for (let i = 0; i < rows.length - 1; i++) LP.prism(B, [0, rows[i][0], 0], [0, rows[i + 1][0], 0], rows[i][1], rows[i + 1][1], n, mixc(dc, [0, 0, 0], i * 0.04), { noCaps: i > 0 });
      for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * PI * 2, a0 = k / n * PI * 2, a1 = (k + 1) / n * PI * 2, r = 0.32, h = 0.1 + rng() * 0.16; LP.tri(B, [sin(a0) * r, 0.3, cos(a0) * r], [sin(a1) * r, 0.3, cos(a1) * r], [sin(a) * r * 1.05, 0.3 - h, cos(a) * r * 1.05], mixc(dc, [0, 0, 0], 0.2), [sin(a), 0, cos(a)]); }
      // أذرع طويلة نحيلة بمخالب
      for (const [sd, x] of [['L', 1], ['R', -1]]) { arm(Sk, sk, d, sd, x, skinC, 0.045, 0.035, skinC, 0.05); on(D, sk, 'hand' + sd); for (let f = 0; f < 4; f++) LP.prism(D, [(d.shX + 0.06) * x + (f - 1.5) * 0.018, d.hand - 0.02, 0.04], [(d.shX + 0.065) * x + (f - 1.5) * 0.022, d.hand - 0.16, 0.08], 0.01, 0.002, 4, K.c('black')); }
      for (const [sd, x] of [['L', 1], ['R', -1]]) { on(Sk, sk, 'shin' + sd); LP.prism(Sk, [d.hipX * x, 0.3, 0], [d.hipX * x, d.ankle, 0], 0.035, 0.03, 5, skinC); on(Sk, sk, 'foot' + sd); LP.ico(Sk, [d.hipX * x, 0.04, 0.05], [0.05, 0.04, 0.1], 0, () => skinC); }
      // الرأس والوجه
      on(Sk, sk, 'head'); LP.ico(Sk, [0, 1.66, 0.02], [0.13, 0.15, 0.13], 1, dd => mixc(skinC, [0, 0, 0], dd[1] < -0.3 ? 0.2 : 0));
      on(G, sk, 'head'); for (const s of [1, -1]) LP.ico(G, [s * 0.05, 1.68, 0.13], [0.03, 0.022, 0.012], 0, () => [1, 1, 1]);
      on(D, sk, 'head'); for (let k = 0; k < 4; k++) LP.prism(D, [-0.045 + k * 0.03, 1.585, 0.12], [-0.045 + k * 0.03, 1.555, 0.125], 0.008, 0.001, 3, K.c('#efe6d0'));
      // شعر طويل منكوش: خصل تبدأ من الرأس وتنسدل على الظهر والكتفين
      auto(H, sk, ['head', 'neck', 'chest', 'spine'], 3);
      const L = 0.4 + p.hair * 0.9;
      for (let k = 0; k < (q === 'low' ? 14 : 24); k++) { const a = -PI * 0.8 + rng() * PI * 1.6 + PI, r = 0.14, s0 = [sin(a) * r, 1.74 + rng() * 0.06, cos(a) * r * 0.9], s1 = V.add(s0, [sin(a) * 0.12 + (rng() - 0.5) * 0.1, -L * (0.7 + rng() * 0.4), cos(a) * 0.1 - 0.04]); LP.prism(H, s0, s1, 0.035, 0.008, 4, AA.vary(hairC, rng, 0.2), { rot: rng() }); }
      LP.ico(H, [0, 1.74, -0.01], [0.15, 0.1, 0.15], 0, () => hairC);
      const clips = {}, hunch = 22;
      clips.idle = AA.clip(sk, 3.2, 30, true, t => { const b = breathe(t, 3.2); return { spine: [hunch, 0, 0], chest: [8 + 2 * b, 0, 0], neck: [-18, 6 * sin(t * 1.3), 0], head: [-8, 10 * sin(t * 0.9), 4 * sin(t * 2.1)], upArmL: [-8, 0, 12 + 3 * b], upArmR: [-8, 0, -12 - 3 * b], loArmL: [-25, 0, 0], loArmR: [-25, 0, 0], move: [0, 0.005 * b, 0] }; });
      clips.walk = walkClip(sk, 1.2, 0.7, 0.08, t => { const ph = t / 1.2 * PI * 2, s = sin(ph); return { spine: [hunch + 4, 0, 0], chest: [8, -8 * s, 0], neck: [-20, 0, 0], head: [-6, 0, 8 * sin(ph * 0.5)], upArmL: [-30 + 18 * s, 0, 14], upArmR: [-30 - 18 * s, 0, -14], loArmL: [-35, 0, 0], loArmR: [-35, 0, 0], hips: [0, 10 * s, 5 * s] }; });
      clips.attack = AA.clip(sk, 1.0, 30, true, t => { const u = t / 1.0, w = u < 0.45 ? AA.smooth(0, 0.45, u) : 1 - AA.smooth(0.45, 1, u), hit = AA.smooth(0.35, 0.5, u) * (1 - AA.smooth(0.6, 1, u)); return { spine: [hunch + 10 * hit, -15 * w + 25 * hit, 0], chest: [10, -10 * w + 20 * hit, 0], neck: [-22, 0, 0], upArmR: [-60 - 70 * w + 120 * hit, 0, -40 * w], loArmR: [-40 + 20 * hit, 0, 0], upArmL: [-20, 0, 20], loArmL: [-40, 0, 0], thighL: [-20, 0, 0], shinL: [20, 0, 0], move: [0, -0.04 * hit, 0.08 * hit] }; });
      clips.scream = AA.clip(sk, 1.6, 30, true, t => { const u = t / 1.6, w = AA.smooth(0, 0.25, u) * (1 - AA.smooth(0.8, 1, u)); return { spine: [hunch - 30 * w, 0, 0], chest: [8 - 20 * w, 0, 0], neck: [-20 - 25 * w, 0, 0], head: [-10 * w, 6 * sin(t * 40) * w, 0], upArmL: [-20 * w, 0, 12 + 80 * w], upArmR: [-20 * w, 0, -12 - 80 * w], loArmL: [-20, 0, 0], loArmR: [-20, 0, 0] }; });
      const out = done('silah', P, sk, clips, { h: 1.95, walkSpeed: 0.7, light: { at: [0, 1.68, 0.3], color: K.c(p.eyes), intensity: 0.4, distance: 2 } });
      return LP.scaleOut(out, S);
    } });

  // ================= 2) الجني الأزرق =================
  K.def('genie', { name: 'الجني الأزرق', nameEn: 'Genie', group: 'fantasy',
    schema: [{ key: 'size', label: 'الحجم', min: 0.6, max: 2, step: 0.05, def: 1, pct: true }, K.color('skin', 'اللون', '#4f8fd9', [['#4f8fd9', 'أزرق'], ['#57b38a', 'أخضر'], ['#9a6ad0', 'بنفسجي'], ['#d96b4f', 'ناري']]), K.color('vest', 'لون الصديري', 'red', [['gold', 'ذهبي']]), { key: 'lamp', label: 'الفانوس تحته', type: 'bool', def: true }],
    presets: { 'أخضر': { skin: '#57b38a', vest: 'gold' }, 'ناري': { skin: '#d96b4f', vest: 'black' }, 'بدون فانوس': { lamp: false } },
    clips: CL(['idle', 'يطفو'], ['walk', 'يطير'], ['cast', 'سحر'], ['laugh', 'يضحك']),
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed), sc = K.c(p.skin), dark = mixc(sc, [0, 0, 0], 0.25), light = mixc(sc, [1, 1, 1], 0.25), gold = K.c('gold');
      const F = 0.55; // ارتفاع الطفو
      const d = { hip: F + 0.45, chest: F + 0.82, sh: F + 1.02, neck: F + 1.08, top: F + 1.5, shX: 0.22, elbow: F + 0.75, hand: F + 0.5, noLegs: true, tail: [[0.02, F + 0.25, -0.08], [0.1, F + 0.05, -0.2], [0.18, F - 0.18, -0.1], [0.12, 0.22, 0.12]] };
      const sk = biped(d), Sk = P('ceramic'), C = P('cloth'), M = P('metal'), G = P.custom('eyes', glowMat([1, 1, 0.85], 1.6)), Sm = P.custom('smoke', LP.mat('plastic', { roughness: 0.6, emissive: mixc(sc, [0, 0, 0], 0.6), glow: 0.5 }));
      // ذيل دخاني يلتف: حلقات تصغر وتلف حول محور مائل
      auto(Sm, sk, ['hips', 'tail0', 'tail1', 'tail2', 'tail3'], 4);
      const pts = [[0, d.hip, 0]].concat(d.tail), m = q === 'low' ? 8 : 14;
      for (let i = 0; i < m; i++) { const t0 = i / m, t1 = (i + 1) / m, at = t => { const f = t * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(f)), u = f - k; return V.add(V.scale(pts[k], 1 - u), V.scale(pts[k + 1], u)); }, tw = t => [0.06 * sin(t * 9), 0, 0.06 * cos(t * 9)];
        LP.prism(Sm, V.add(at(t0), tw(t0)), V.add(at(t1), tw(t1)), lerp(0.24, 0.03, Math.pow(t0, 0.8)), lerp(0.24, 0.03, Math.pow(t1, 0.8)), 7, i % 2 ? sc : light, { noCaps: i > 0 && i < m - 1, rot: i * 0.5 }); }
      // جذع عريض وصديري
      auto(Sk, sk, ['hips', 'spine', 'chest'], 3);
      LP.prism(Sk, [0, d.hip - 0.05, 0], [0, d.chest, 0], 0.22, 0.27, 8, sc, { noCaps: false }); LP.prism(Sk, [0, d.chest, 0], [0, d.sh + 0.04, 0], 0.27, 0.16, 8, sc);
      auto(C, sk, ['spine', 'chest'], 3); for (const s of [1, -1]) { LP.tri(C, [s * 0.04, d.sh + 0.02, 0.17], [s * 0.26, d.chest - 0.05, 0.16], [s * 0.2, d.hip + 0.05, 0.2], K.c(p.vest), [0, 0, 1]); LP.tri(C, [s * 0.04, d.sh + 0.02, 0.17], [s * 0.2, d.hip + 0.05, 0.2], [s * 0.06, d.hip + 0.12, 0.23], K.c(p.vest), [0, 0, 1]); }
      on(M, sk, 'hips'); LP.prism(M, [0, d.hip - 0.02, 0], [0, d.hip + 0.05, 0], 0.235, 0.235, 8, gold, { noCaps: true });
      for (const [sd, x] of [['L', 1], ['R', -1]]) { arm(Sk, sk, d, sd, x, sc, 0.075, 0.055, sc, 0.07); on(M, sk, 'loArm' + sd); LP.prism(M, [(d.shX + 0.055) * x, d.hand + 0.12, 0.015], [(d.shX + 0.058) * x, d.hand + 0.06, 0.02], 0.065, 0.065, 8, gold); }
      // الرأس: أصلع بخصلة علوية، أذنان مدببتان، لحية صغيرة، حلق ذهب
      on(Sk, sk, 'head'); LP.ico(Sk, [0, d.neck + 0.2, 0.02], [0.16, 0.18, 0.16], 1, () => sc);
      for (const s of [1, -1]) { LP.tri(Sk, [s * 0.15, d.neck + 0.24, 0], [s * 0.15, d.neck + 0.17, -0.02], [s * 0.26, d.neck + 0.3, -0.04], dark, [s, 0, 0]); LP.tri(Sk, [s * 0.15, d.neck + 0.24, 0], [s * 0.26, d.neck + 0.3, -0.04], [s * 0.15, d.neck + 0.17, -0.02], dark, [-s, 0, 0]); }
      on(C, sk, 'head'); LP.prism(C, [0, d.neck + 0.36, -0.02], [0, d.neck + 0.52, -0.08], 0.05, 0.01, 6, K.c('black')); LP.prism(C, [0, d.neck + 0.06, 0.13], [0, d.neck - 0.06, 0.17], 0.04, 0.005, 5, K.c('black'));
      on(M, sk, 'head'); LP.prism(M, [-0.155, d.neck + 0.15, 0], [-0.155, d.neck + 0.08, 0], 0.03, 0.03, 6, gold, { noCaps: true });
      on(G, sk, 'head'); for (const s of [1, -1]) LP.ico(G, [s * 0.06, d.neck + 0.23, 0.15], [0.03, 0.02, 0.01], 0, () => [1, 1, 1]);
      on(P('dark'), sk, 'head'); for (const s of [1, -1]) LP.prism(P('dark'), [s * 0.02, d.neck + 0.28, 0.155], [s * 0.1, d.neck + 0.3, 0.14], 0.012, 0.012, 4, dark); LP.prism(P('dark'), [-0.06, d.neck + 0.12, 0.15], [0.06, d.neck + 0.12, 0.15], 0.01, 0.01, 4, K.c('#3a1e2a'));
      if (p.lamp) { const Lm = P('chrome'); on(Lm, sk, 'root'); LP.prism(Lm, [0.12, 0.0, 0.12], [0.12, 0.12, 0.12], 0.14, 0.18, 8, gold); LP.prism(Lm, [0.12, 0.12, 0.12], [0.12, 0.2, 0.12], 0.12, 0.06, 8, gold); LP.prism(Lm, [0.12, 0.08, 0.28], [0.12, 0.13, 0.48], 0.04, 0.02, 6, gold); LP.prism(Lm, [0.12, 0.08, -0.04], [0.12, 0.18, -0.12], 0.02, 0.02, 5, gold); }
      const clips = {}, bob = t => 0.06 * sin(t * 1.8);
      clips.idle = AA.clip(sk, 3.5, 30, true, t => { const w = t / 3.5 * PI * 2; return { move: [0, 0.05 * sin(w), 0], spine: [0, 5 * sin(w), 0], tail0: [8 * sin(w), 0, 6 * sin(w * 2)], tail1: [10 * sin(w + 1), 0, 10 * sin(w * 2 + 1)], tail2: [12 * sin(w + 2), 0, 12 * sin(w * 2 + 2)], tail3: [10 * sin(w + 3), 0, 0], upArmL: [-40, -30, 20], upArmR: [-40, 30, -20], loArmL: [-100, 0, 0], loArmR: [-100, 0, 0], head: [0, 10 * sin(w * 0.5), 0] }; });
      clips.walk = AA.clip(sk, 1.6, 30, true, t => { const w = t / 1.6 * PI * 2; return { move: [0, 0.04 * sin(w * 2), 0], spine: [18, 0, 0], chest: [6, 0, 0], head: [-15, 0, 0], tail0: [-25 + 6 * sin(w), 0, 0], tail1: [-15 + 10 * sin(w + 1), 0, 0], tail2: [-10 + 14 * sin(w + 2), 0, 0], tail3: [10 * sin(w + 3), 0, 0], upArmL: [20, 0, 35], upArmR: [20, 0, -35], loArmL: [-20, 0, 0], loArmR: [-20, 0, 0] }; });
      clips.cast = AA.clip(sk, 1.4, 30, true, t => { const u = t / 1.4, w = AA.smooth(0, 0.4, u) * (1 - AA.smooth(0.75, 1, u)); return { move: [0, 0.1 * w, 0], spine: [-10 * w, 0, 0], upArmL: [-80 - 40 * w, 0, 20 + 40 * w], upArmR: [-80 - 40 * w, 0, -20 - 40 * w], loArmL: [-20, 0, 0], loArmR: [-20, 0, 0], head: [-15 * w, 0, 0], tail1: [20 * w, 0, 0], tail2: [-20 * w, 0, 0] }; });
      clips.laugh = AA.clip(sk, 0.8, 30, true, t => { const w = t / 0.8 * PI * 2; return { move: [0, 0.03 * Math.abs(sin(w * 2)), 0], spine: [-12, 0, 0], chest: [-6 + 4 * sin(w * 4), 0, 0], head: [-18 + 5 * sin(w * 4), 0, 0], upArmL: [-20, 0, 50], upArmR: [-20, 0, -50], loArmL: [-110, 0, 0], loArmR: [-110, 0, 0] }; });
      return LP.scaleOut(done('genie', P, sk, clips, { h: d.top, walkSpeed: 1.4, fly: true }), p.size);
    } });

  // ================= 3) فارس الرمال =================
  K.def('sand_knight', { name: 'فارس الرمال', nameEn: 'Sand knight', group: 'fantasy',
    schema: [K.color('cloak', 'لون الوشاح', '#c9a24a', [['#c9a24a', 'رملي'], ['#7a2a2a', 'عنابي'], ['navy', 'كحلي'], ['black', 'أسود']]), K.color('armor', 'لون الدرع', '#8a5a34', [['#8a5a34', 'جلد'], ['steel', 'حديد'], ['gold', 'ذهبي']]), { key: 'shield', label: 'درقة', type: 'bool', def: true }, { key: 'weapon', label: 'السلاح', type: 'enum', options: [['sword', 'سيف معقوف'], ['spear', 'رمح']], def: 'sword' }],
    presets: { 'فارس الليل': { cloak: 'black', armor: 'steel' }, 'برمح': { weapon: 'spear', shield: false }, 'ذهبي': { armor: 'gold', cloak: '#7a2a2a' } },
    clips: CL(['idle', 'وقوف'], ['walk', 'مشي'], ['attack', 'ضربة'], ['block', 'صد']),
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed), skinC = K.c('skin'), ck = K.c(p.cloak), ar = K.c(p.armor), dkc = K.c('#3a2c22');
      const d = { hip: 0.42, knee: 0.23, ankle: 0.06, chest: 0.66, sh: 0.8, neck: 0.88, top: 1.42, shX: 0.19, hipX: 0.09, elbow: 0.62, hand: 0.46 };
      const sk = biped(d), C = P('cloth'), M = P('metal'), Sk = P('ceramic'), D = P('dark'), W = P('wood'), C2 = P('cloth2');
      // جسم: ثوب داكن تحت درع صدر
      auto(C, sk, ['hips', 'spine', 'chest', 'thighL', 'thighR'], 3);
      LP.prism(C, [0, 0.22, 0], [0, d.hip, 0], 0.22, 0.19, 8, dkc, { noCaps: true }); LP.prism(C, [0, d.hip, 0], [0, d.sh + 0.02, 0], 0.19, 0.2, 8, dkc); LP.prism(C, [0, d.sh + 0.02, 0], [0, d.neck + 0.02, 0], 0.2, 0.09, 8, dkc);
      auto(M, sk, ['spine', 'chest'], 3); LP.prism(M, [0, d.hip + 0.04, 0], [0, d.sh - 0.02, 0], 0.205, 0.215, 8, ar); LP.prism(M, [0, d.hip, 0], [0, d.hip + 0.05, 0], 0.21, 0.21, 8, K.c('#3a2418'), { noCaps: true });
      on(M, sk, 'chest'); for (const s of [1, -1]) LP.ico(M, [s * 0.2, d.sh + 0.01, 0], [0.09, 0.06, 0.09], 0, () => ar);
      for (const [sd, x] of [['L', 1], ['R', -1]]) { arm(C, sk, d, sd, x, dkc, 0.06, 0.05, skinC, 0.05); on(M, sk, 'loArm' + sd); LP.prism(M, [(d.shX + 0.045) * x, d.elbow - 0.02, 0.005], [(d.shX + 0.058) * x, d.hand + 0.06, 0.02], 0.06, 0.058, 6, ar); leg(C, sk, d, sd, x, dkc, 0.07, K.c('#3a2418'), [0.06, 0.05, 0.1]); }
      // رأس بعمامة ولثام: تظهر العيون فقط
      on(Sk, sk, 'head'); LP.ico(Sk, [0, 1.12, 0.01], [0.2, 0.19, 0.19], 1, () => skinC);
      on(C2, sk, 'head'); LP.ico(C2, [0, 1.12, 0.01], [0.215, 0.205, 0.205], 1, () => ck, { keep: dd => !(dd[2] > 0.5 && dd[1] > -0.12 && dd[1] < 0.18) });
      LP.ico(C2, [0, 1.25, -0.01], [0.23, 0.13, 0.22], 1, dd => mixc(ck, [1, 1, 1], dd[1] > 0.4 ? 0.12 : 0), { keep: dd => dd[1] > -0.2 });
      on(D, sk, 'head'); for (const s of [1, -1]) AA.box(D, [s * 0.07, 1.14, 0.18], [0.045, 0.05, 0.02], K.c('black'), 1, {});
      // وشاح يرفرف خلف الظهر
      auto(C2, sk, ['chest', 'spine', 'hips'], 3); for (let k = 0; k < 5; k++) { const x0 = (k - 2) * 0.07, z0 = -0.19; LP.tri(C2, [x0 - 0.04, d.sh, z0], [x0 + 0.04, d.sh, z0], [x0 * 1.3, 0.24 - k % 2 * 0.06, z0 - 0.12], AA.vary(ck, rng, 0.08), [0, 0, -1]); }
      // سيف معقوف أو رمح باليد اليمنى، ودرقة دائرية باليسرى
      on(M, sk, 'handR'); on(W, sk, 'handR'); const h0 = [-(d.shX + 0.065), d.hand - 0.01, 0.05];
      if (p.weapon === 'sword') { LP.prism(W, h0, V.add(h0, [0, 0, -0.08]), 0.018, 0.018, 5, K.c('woodDark')); W.setSkin([[sk.id('handR'), 1]]); AA.box(M, V.add(h0, [0, 0, 0.03]), [0.03, 0.03, 0.14], K.c('gold'), 1, {});
        const blade = AA.bezier([V.add(h0, [0, 0, 0.04]), V.add(h0, [0, 0.03, 0.35]), V.add(h0, [0, 0.16, 0.6])], 5); for (let i = 0; i < blade.length - 1; i++) LP.prism(M, blade[i], blade[i + 1], 0.022 * (1 - i / 6), 0.022 * (1 - (i + 1) / 6) + 0.003, 4, K.c('chrome'), { sx: 0.35 }); }
      else { W.setSkin([[sk.id('handR'), 1]]); LP.prism(W, V.add(h0, [0, -0.35, -0.3]), V.add(h0, [0, 0.55, 0.45]), 0.018, 0.016, 5, K.c('woodDark')); LP.prism(M, V.add(h0, [0, 0.55, 0.45]), V.add(h0, [0, 0.66, 0.54]), 0.035, 0.002, 4, K.c('chrome')); }
      if (p.shield) { on(M, sk, 'loArmL'); const c = [d.shX + 0.12, d.hand + 0.12, 0.06]; LP.prism(M, V.add(c, [-0.02, 0, 0]), V.add(c, [0.03, 0, 0]), 0.2, 0.17, 10, ar); LP.prism(M, V.add(c, [0.03, 0, 0]), V.add(c, [0.06, 0, 0]), 0.06, 0.02, 6, K.c('gold')); for (let k = 0; k < 6; k++) { const a = k / 6 * PI * 2; LP.ico(M, V.add(c, [0.035, cos(a) * 0.13, sin(a) * 0.13]), 0.015, 0, () => K.c('gold')); } }
      const clips = {};
      clips.idle = AA.clip(sk, 3, 30, true, t => { const b = breathe(t, 3); return { chest: [2 * b, 0, 0], head: [0, 8 * sin(t * 0.8), 0], upArmL: [-30, 0, 18], loArmL: [-60, 0, 0], upArmR: [-10, 0, -10], loArmR: [-40, 0, 0], handR: [-30, 0, 0], move: [0, 0.004 * b, 0] }; });
      clips.walk = walkClip(sk, 0.75, 0.62, 0.09, t => { const ph = t / 0.75 * PI * 2, s = sin(ph); return { hips: [0, 8 * s, 0], chest: [4, -6 * s, 0], upArmL: [-30, 0, 18], loArmL: [-60, 0, 0], upArmR: [-14 * s, 0, -10], loArmR: [-35, 0, 0], move: [0, 0.012 * cos(ph * 2), 0] }; });
      clips.attack = AA.clip(sk, 0.9, 30, true, t => { const u = t / 0.9, up = AA.smooth(0, 0.35, u) * (1 - AA.smooth(0.35, 0.55, u)), hit = AA.smooth(0.35, 0.55, u) * (1 - AA.smooth(0.7, 1, u)); return { chest: [10 * hit, 30 * up - 30 * hit, 0], spine: [6 * hit, 0, 0], upArmR: [-150 * up - 60 * hit - 20, 0, -20 * up], loArmR: [-30 * up - 10, 0, 0], upArmL: [-40, 0, 20], loArmL: [-70, 0, 0], thighL: [-30 * hit, 0, 0], shinL: [30 * hit, 0, 0], move: [0, -0.03 * hit, 0.06 * hit] }; });
      clips.block = AA.clip(sk, 1.2, 30, true, t => { const u = t / 1.2, w = AA.smooth(0, 0.25, u) * (1 - AA.smooth(0.8, 1, u)); return { upArmL: [-70 * w - 20, 0, 10], loArmL: [-60 - 30 * w, 30 * w, 0], chest: [8 * w, 15 * w, 0], thighL: [-20 * w, 0, 0], shinL: [25 * w, 0, 0], thighR: [10 * w, 0, 0], move: [0, -0.04 * w, 0], upArmR: [-20, 0, -15], loArmR: [-40, 0, 0] }; });
      return done('sand_knight', P, sk, clips, { h: 1.42, walkSpeed: 0.62, seat: [0, 0.47, 0] });
    } });

  // ================= 4) حارس النخيل =================
  K.def('palm_guardian', { name: 'حارس النخيل', nameEn: 'Palm guardian', group: 'fantasy',
    schema: [{ key: 'height', label: 'الطول', min: 2, max: 6, step: 0.25, def: 3.2, unit: 'م' }, K.color('eyes', 'لون العيون', 'yellow', [['green', 'أخضر'], ['orange', 'برتقالي']]), { key: 'dates', label: 'عذوق تمر', type: 'bool', def: true }, { key: 'moss', label: 'طحالب', type: 'bool', def: true }],
    presets: { 'عملاق': { height: 5.5 }, 'عيون خضراء': { eyes: 'green', dates: false } },
    clips: CL(['idle', 'وقوف'], ['walk', 'مشي'], ['attack', 'ضربة أرض'], ['roar', 'زئير']),
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed), S = p.height / 3.2, tr = K.c('trunk'), tr2 = K.c('trunk2'), Lf = P('grass'), W = P('wood'), G = P.custom('eyes', glowMat(K.c(p.eyes), 1.8));
      const d = { hip: 1.2, knee: 0.62, ankle: 0.12, chest: 2.0, sh: 2.3, neck: 2.45, top: 3.2, shX: 0.42, hipX: 0.24, elbow: 1.65, hand: 1.0, foot: 0.3 };
      const sk = biped(d);
      // جذع بحلقات ليف (قشور معيّنة)
      auto(W, sk, ['hips', 'spine', 'chest'], 3); const rings = 9, n = K.sides(q, 8);
      for (let i = 0; i < rings; i++) { const y0 = lerp(d.hip - 0.15, d.neck, i / rings), y1 = lerp(d.hip - 0.15, d.neck, (i + 1) / rings), r0 = lerp(0.42, 0.36, i / rings) + (i === rings - 1 ? 0 : 0.03), r1 = lerp(0.42, 0.36, (i + 1) / rings); LP.prism(W, [0, y0, 0], [0, y1, 0], r0 + 0.04, r1, n, i % 2 ? tr : tr2, { rot: i * 0.4, noCaps: i > 0 && i < rings - 1 }); }
      // أرجل وأذرع كجذور وأغصان
      for (const [sd, x] of [['L', 1], ['R', -1]]) { leg(W, sk, d, sd, x, tr2, 0.18, K.c('bark'), [0.22, 0.1, 0.32]); arm(W, sk, d, sd, x, tr, 0.13, 0.09, K.c('bark'), 0.14); on(W, sk, 'hand' + sd); for (let f = 0; f < 3; f++) LP.prism(W, [(d.shX + 0.06) * x, d.hand - 0.05, 0.03], [(d.shX + 0.06) * x + (f - 1) * 0.1, d.hand - 0.35, 0.1 + (f === 1 ? 0.06 : 0)], 0.05, 0.015, 4, K.c('bark'));
        if (p.moss) { on(Lf, sk, 'upArm' + sd); LP.ico(Lf, [(d.shX + 0.02) * x, d.sh - 0.1, 0.08], [0.14, 0.08, 0.12], 0, () => K.c('leaf3')); } }
      // الوجه محفور في الجذع وعيون تتوهج
      on(P('dark'), sk, 'chest'); AA.box(P('dark'), [0, 2.08, 0.38], [0.32, 0.06, 0.06], K.c('#2a1d12'), 1, {});
      on(G, sk, 'head'); for (const s of [1, -1]) LP.ico(G, [s * 0.13, 2.38, 0.37], [0.06, 0.04, 0.02], 0, () => [1, 1, 1]);
      on(W, sk, 'head'); for (const s of [1, -1]) AA.box(W, [s * 0.13, 2.46, 0.38], [0.16, 0.05, 0.06], K.c('bark'), 1, {}, s * -0.3);
      // تاج سعف
      auto(Lf, sk, ['head', 'neck'], 4);
      const nf = q === 'low' ? 8 : 12, top = [0, d.neck + 0.2, 0];
      for (let k = 0; k < nf; k++) { const a = k / nf * PI * 2 + rng() * 0.3, el = 0.6 + rng() * 0.5, L = 1.3 + rng() * 0.5, tip = V.add(top, [sin(a) * L * cos(el), L * sin(el) - 0.6, cos(a) * L * cos(el)]), mid = V.add(V.scale(V.add(top, tip), 0.5), [0, 0.35, 0]), side = V.scale([cos(a), 0, -sin(a)], 0.22), c = AA.vary(K.c(k % 3 ? 'palmGreen' : 'palmGreen2'), rng, 0.1);
        LP.tri(Lf, top, V.add(mid, side), mid, c, null); LP.tri(Lf, mid, V.add(mid, side), tip, c, null); LP.tri(Lf, top, mid, V.sub(mid, side), mixc(c, [0, 0, 0], 0.15), null); LP.tri(Lf, mid, tip, V.sub(mid, side), mixc(c, [0, 0, 0], 0.15), null); }
      if (p.dates) { on(P('flower'), sk, 'chest'); for (const s of [1, -1]) for (let k = 0; k < 6; k++) LP.ico(P('flower'), [s * (0.3 + rng() * 0.08), d.neck - 0.05 - k * 0.07, 0.15 + rng() * 0.1], 0.06, 0, () => K.c(k % 2 ? 'date' : 'date2')); }
      const clips = {};
      clips.idle = AA.clip(sk, 5, 30, true, t => { const b = breathe(t, 5); return { chest: [2 * b, 0, 2 * sin(t * 0.7)], head: [0, 6 * sin(t * 0.5), 3 * b], upArmL: [0, 0, 12 + 2 * b], upArmR: [0, 0, -12 - 2 * b], loArmL: [-15, 0, 0], loArmR: [-15, 0, 0], move: [0, 0.01 * b, 0] }; });
      clips.walk = walkClip(sk, 1.8, 0.9, 0.18, t => { const ph = t / 1.8 * PI * 2, s = sin(ph); return { hips: [0, 6 * s, 6 * s], chest: [4, -6 * s, -4 * s], head: [0, 0, 4 * s], upArmL: [14 * s, 0, 14], upArmR: [-14 * s, 0, -14], loArmL: [-20, 0, 0], loArmR: [-20, 0, 0], move: [0, 0.03 * cos(ph * 2), 0] }; });
      clips.attack = AA.clip(sk, 1.8, 30, true, t => { const u = t / 1.8, up = AA.smooth(0, 0.45, u) * (1 - AA.smooth(0.45, 0.6, u)), hit = AA.smooth(0.45, 0.6, u) * (1 - AA.smooth(0.75, 1, u)); return { chest: [-15 * up + 30 * hit, 0, 0], spine: [-10 * up + 20 * hit, 0, 0], upArmL: [-160 * up - 60 * hit, 0, 20], upArmR: [-160 * up - 60 * hit, 0, -20], loArmL: [-20, 0, 0], loArmR: [-20, 0, 0], thighL: [-30 * hit, 0, 0], shinL: [40 * hit, 0, 0], thighR: [-30 * hit, 0, 0], shinR: [40 * hit, 0, 0], move: [0, -0.25 * hit, 0] }; });
      clips.roar = AA.clip(sk, 2, 30, true, t => { const u = t / 2, w = AA.smooth(0, 0.3, u) * (1 - AA.smooth(0.8, 1, u)); return { chest: [-15 * w, 0, 0], head: [-25 * w, 4 * sin(t * 30) * w, 0], upArmL: [-30 * w, 0, 12 + 70 * w], upArmR: [-30 * w, 0, -12 - 70 * w], loArmL: [-30 * w, 0, 0], loArmR: [-30 * w, 0, 0] }; });
      return LP.scaleOut(done('palm_guardian', P, sk, clips, { h: 3.2, walkSpeed: 0.9, boss: true, collider: { type: 'capsule', radius: 0.6, height: 3.2, axis: 'y' } }), S);
    } });

  // ================= 5) روبوت الصحراء =================
  K.def('desert_robot', { name: 'روبوت الصحراء', nameEn: 'Desert robot', group: 'fantasy',
    schema: [K.color('color', 'اللون', 'orange', [['silver', 'فضي'], ['#6f8fa8', 'أزرق معدني']]), K.color('eye', 'لون العين', 'teal', [['red', 'أحمر'], ['green', 'أخضر']]), { key: 'drive', label: 'الحركة', type: 'enum', options: [['wheel', 'عجلة'], ['hover', 'مروحة طيران'], ['legs', 'رجلين']], def: 'wheel' }, { key: 'size', label: 'الحجم', min: 0.5, max: 2.5, step: 0.05, def: 1, pct: true }],
    presets: { 'طائر': { drive: 'hover', color: 'silver', eye: 'red' }, 'برجلين': { drive: 'legs', color: '#6f8fa8' } },
    clips: CL(['idle', 'وقوف'], ['walk', 'تحرك'], ['wave', 'يلوّح'], ['scan', 'يمسح']),
    generate: (p, q) => {
      const P = K.parts(), c = K.c(p.color === 'silver' ? 'greyLight' : p.color), dk = mixc(c, [0, 0, 0], 0.3), M = P('paint'), D = P('dark'), Ch = P('chrome'), G = P.custom('eye', glowMat(K.c(p.eye), 2));
      const hov = p.drive === 'hover', legs = p.drive === 'legs', base = hov ? 0.55 : legs ? 0.45 : 0.32, bc = [0, base + 0.32, 0];
      const k = new AA.Skeleton(); k.add('root', null, [0, 0, 0], [0, 0.1, 0]); k.add('body', 'root', [0, base, 0], [0, base + 0.6, 0]); k.add('head', 'body', [0, base + 0.55, 0], [0, base + 0.8, 0]); k.add('antenna', 'head', [0, base + 0.7, 0], [0, base + 0.95, 0]);
      for (const [sd, x] of [['L', 1], ['R', -1]]) { k.add('arm' + sd, 'body', [0.3 * x, base + 0.4, 0], [0.42 * x, base + 0.18, 0.05]); k.add('claw' + sd, 'arm' + sd, [0.42 * x, base + 0.18, 0.05], [0.45 * x, base + 0.05, 0.1]); if (legs) { k.add('thigh' + sd, 'root', [0.14 * x, base + 0.05, 0], [0.14 * x, 0.22, 0.02]); k.add('shin' + sd, 'thigh' + sd, [0.14 * x, 0.22, 0.02], [0.14 * x, 0.04, 0]); k.add('foot' + sd, 'shin' + sd, [0.14 * x, 0.04, 0], [0.14 * x, 0.01, 0.1]); } }
      k.add('drive', 'root', hov ? [0, base - 0.12, 0] : [0, 0.2, 0], hov ? [0, base - 0.02, 0] : [0, 0.2, 0.2]);
      const sk = k;
      // جسم كروي بحزام، وغطاء رأس نصف كرة
      on(M, sk, 'body'); LP.ico(M, bc, [0.34, 0.3, 0.32], 1, dd => dd[1] < -0.4 ? dk : c);
      on(D, sk, 'body'); LP.prism(D, V.add(bc, [0, -0.04, 0]), V.add(bc, [0, 0.04, 0]), 0.345, 0.345, 12, K.c('dark'), { noCaps: true }); AA.box(D, V.add(bc, [0, -0.1, 0.3]), [0.2, 0.08, 0.04], K.c('black'), 1, {}); for (let i = 0; i < 3; i++) AA.box(P('sigGreen'), V.add(bc, [-0.06 + i * 0.06, -0.1, 0.322]), [0.03, 0.03, 0.01], [1, 1, 1], 1, {});
      on(M, sk, 'head'); LP.ico(M, [0, base + 0.6, 0], [0.24, 0.2, 0.24], 1, () => mixc(c, [1, 1, 1], 0.1), { keep: dd => dd[1] > -0.1 });
      on(D, sk, 'head'); LP.prism(D, [0, base + 0.68, 0.17], [0, base + 0.68, 0.25], 0.11, 0.1, 10, K.c('black')); on(G, sk, 'head'); LP.prism(G, [0, base + 0.68, 0.25], [0, base + 0.68, 0.262], 0.075, 0.07, 10, [1, 1, 1]);
      on(Ch, sk, 'antenna'); LP.prism(Ch, [0, base + 0.78, -0.05], [0, base + 0.98, -0.05], 0.012, 0.012, 5, K.c('chrome')); on(P('sigRed'), sk, 'antenna'); LP.ico(P('sigRed'), [0, base + 1.0, -0.05], 0.03, 0, () => [1, 1, 1]);
      for (const [sd, x] of [['L', 1], ['R', -1]]) { on(Ch, sk, 'arm' + sd); LP.prism(Ch, [0.3 * x, base + 0.4, 0], [0.42 * x, base + 0.18, 0.05], 0.03, 0.025, 5, K.c('chrome')); on(M, sk, 'arm' + sd); LP.ico(M, [0.31 * x, base + 0.4, 0], 0.07, 0, () => dk); on(D, sk, 'claw' + sd); for (const s of [1, -1]) LP.prism(D, [0.42 * x, base + 0.18, 0.05], [0.44 * x + s * 0.03, base + 0.06, 0.1], 0.02, 0.008, 4, K.c('dark'));
        if (legs) { on(Ch, sk, 'thigh' + sd); LP.prism(Ch, [0.14 * x, base + 0.05, 0], [0.14 * x, 0.22, 0.02], 0.035, 0.03, 5, K.c('chrome')); on(Ch, sk, 'shin' + sd); LP.prism(Ch, [0.14 * x, 0.22, 0.02], [0.14 * x, 0.06, 0], 0.03, 0.03, 5, K.c('chrome')); on(M, sk, 'foot' + sd); AA.box(M, [0.14 * x, 0.03, 0.04], [0.12, 0.06, 0.2], dk, 1, {}); } }
      on(D, sk, 'drive');
      if (p.drive === 'wheel') { const Rb = P('rubber'); on(Rb, sk, 'drive'); on(Ch, sk, 'drive'); LP.prism(Rb, [-0.09, 0.2, 0], [0.09, 0.2, 0], 0.2, 0.2, 10, K.c('rubber'), { rot: 0.3 }); LP.prism(Ch, [-0.1, 0.2, 0], [0.1, 0.2, 0], 0.09, 0.09, 6, K.c('chrome')); for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2; AA.box(Ch, [0.095, 0.2 + cos(a) * 0.12, sin(a) * 0.12], [0.02, 0.05, 0.05], K.c('chrome'), 1, {}); } on(M, sk, 'body'); LP.prism(M, [0, base - 0.02, 0], [0, 0.3, 0], 0.08, 0.06, 6, dk); for (const s of [1, -1]) LP.prism(M, [s * 0.12, 0.25, 0], [s * 0.12, base, 0], 0.025, 0.025, 4, dk); }
      else if (hov) { on(M, sk, 'body'); LP.prism(M, [0, base - 0.02, 0], [0, base - 0.14, 0], 0.06, 0.04, 6, dk); on(D, sk, 'drive'); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; AA.box(D, [cos(a) * 0.22, base - 0.15, sin(a) * 0.22], [0.36, 0.015, 0.07], K.c('dark'), 1, {}, 0); } on(P('lampCool'), sk, 'body'); LP.prism(P('lampCool'), [0, base - 0.19, 0], [0, base - 0.22, 0], 0.08, 0.05, 8, [1, 1, 1]); }
      const clips = {}, T = 1.0;
      clips.idle = AA.clip(sk, 3, 30, true, t => { const w = t / 3 * PI * 2; return { move: [0, hov ? 0.04 * sin(w * 2) : 0, 0], body: [3 * sin(w), 0, 2 * sin(w * 2)], head: [0, 25 * sin(w), 0], antenna: [10 * sin(w * 3), 0, 12 * sin(w * 2)], armL: [-10, 0, 8 * sin(w)], armR: [-10, 0, -8 * sin(w)], drive: hov ? [0, t / 3 * 360 * 8, 0] : [0, 0, 0] }; });
      clips.walk = legs ? walkClip(sk, 0.6, 0.6, 0.06, t => { const ph = t / 0.6 * PI * 2; return { body: [0, 0, 5 * sin(ph)], head: [0, 0, -4 * sin(ph)], antenna: [15 * sin(ph * 2), 0, 0], armL: [-30 * sin(ph), 0, 10], armR: [30 * sin(ph), 0, -10] }; })
        : AA.clip(sk, T, 30, true, t => { const w = t / T * PI * 2; return { move: [0, hov ? 0.03 * sin(w * 2) : 0.005 * Math.abs(sin(w * 4)), 0], body: [hov ? 14 : 8, 0, 0], head: [-6, 0, 0], antenna: [-25 + 10 * sin(w * 2), 0, 0], armL: [20, 0, 15], armR: [20, 0, -15], drive: hov ? [0, t / T * 360 * 3, 0] : [t / T * 360, 0, 0] }; });
      clips.wave = AA.clip(sk, 1.2, 30, true, t => { const w = t / 1.2 * PI * 2; return { armR: [0, 0, -130], clawR: [0, 0, 25 * sin(w * 2)], head: [0, -15, 12 * sin(w)], body: [0, 0, -5], antenna: [0, 0, 20 * sin(w * 2)], drive: hov ? [0, t / 1.2 * 360 * 3, 0] : [0, 0, 0] }; });
      clips.scan = AA.clip(sk, 2.4, 30, true, t => { const w = t / 2.4 * PI * 2; return { head: [-10, 70 * sin(w), 0], antenna: [0, 0, 30 * sin(w * 4)], body: [0, 10 * sin(w), 0], drive: hov ? [0, t / 2.4 * 360 * 6, 0] : [0, 0, 0] }; });
      return LP.scaleOut(done('desert_robot', P, sk, clips, { h: base + 1.0, walkSpeed: legs ? 0.6 : 1.2, light: { at: [0, base + 0.68, 0.45], color: K.c(p.eye), intensity: 0.6, distance: 3 } }), p.size);
    } });

  // ================= 6) عفريت القلم =================
  K.def('ink_imp', { name: 'عفريت القلم', nameEn: 'Ink imp', group: 'fantasy',
    schema: [K.color('ink', 'لون الحبر', 'black', [['navy', 'أزرق'], ['#6a2a8a', 'بنفسجي'], ['#2a5a3a', 'أخضر']]), K.color('paper', 'لون الورق', 'cream', [['white', 'أبيض'], ['#e8d9a8', 'أصفر قديم']]), { key: 'size', label: 'الحجم', min: 0.3, max: 1.5, step: 0.05, def: 0.6, pct: true }, { key: 'nib', label: 'قرون رأس القلم', type: 'bool', def: true }],
    presets: { 'حبر أزرق': { ink: 'navy', paper: 'white' }, 'كبير': { size: 1.2 } },
    clips: CL(['idle', 'وقوف'], ['walk', 'نطنطة'], ['attack', 'رشّة حبر'], ['dance', 'رقص']),
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed), ink = K.c(p.ink), paper = K.c(p.paper), I = P('glassSolid'), Pp = P('cloth2'), W = P('ceramic'), D = P('dark'), M = P('chrome');
      const d = { hip: 0.42, knee: 0.24, ankle: 0.05, chest: 0.72, sh: 0.82, neck: 0.9, top: 1.5, shX: 0.25, hipX: 0.12, elbow: 0.64, hand: 0.5 };
      const sk = biped(d);
      // جسم كقطرة حبر كبيرة (الرأس والجسم كتلة وحدة) بقطرات تسيل
      auto(I, sk, ['hips', 'spine', 'chest', 'neck', 'head'], 3);
      LP.ico(I, [0, 0.82, 0], [0.38, 0.48, 0.34], q === 'low' ? 1 : 2, dd => mixc(ink, [1, 1, 1], dd[1] > 0.6 ? 0.12 : 0), { shape: dd => [dd[0] * (1 - 0.25 * Math.max(0, dd[1])), dd[1], dd[2] * (1 - 0.2 * Math.max(0, dd[1]))] });
      for (let k = 0; k < 5; k++) { const a = rng() * PI * 2, x = sin(a) * 0.3, z = cos(a) * 0.27, y = 0.62 + rng() * 0.2; LP.prism(I, [x, y, z], [x * 1.05, y - 0.14 - rng() * 0.12, z * 1.05], 0.035, 0.012, 5, ink); LP.ico(I, [x * 1.05, y - 0.2 - rng() * 0.05, z * 1.05], 0.025, 0, () => ink); }
      // قصاصات ورق ممزقة ملصوقة على الجسم
      for (let k = 0; k < 6; k++) { const a = (k / 6) * PI * 2 + rng() * 0.3, el = (rng() - 0.3) * 0.8, n0 = V.norm([sin(a) * cos(el), sin(el), cos(a) * cos(el)]), c = [n0[0] * 0.36, 0.82 + n0[1] * 0.45, n0[2] * 0.33], t1 = V.norm(V.cross(n0, [0, 1, 0])), t2 = V.cross(t1, n0), s = 0.09 + rng() * 0.05;
        const pts = [0, 1, 2, 3, 4].map(i => { const b = i / 5 * PI * 2, r = s * (0.7 + rng() * 0.5); return V.add(V.add(c, V.scale(n0, 0.012)), V.add(V.scale(t1, cos(b) * r), V.scale(t2, sin(b) * r))); });
        for (let i = 1; i < 4; i++) LP.tri(Pp, pts[0], pts[i], pts[i + 1], AA.vary(paper, rng, 0.06), n0); }
      // عيون كبيرة وفم
      on(W, sk, 'head'); for (const s of [1, -1]) { LP.ico(W, [s * 0.12, 1.05, 0.27], [0.1, 0.12, 0.05], 1, () => [1, 1, 1]); on(D, sk, 'head'); LP.ico(D, [s * 0.1, 1.04, 0.315], [0.045, 0.06, 0.02], 0, () => K.c('black')); LP.ico(W, [s * 0.09, 1.07, 0.33], 0.015, 0, () => [1, 1, 1]); }
      on(D, sk, 'head'); LP.prism(D, [-0.08, 0.88, 0.31], [0.08, 0.88, 0.31], 0.02, 0.02, 4, K.c('#a8323a'));
      if (p.nib) { on(M, sk, 'head'); for (const s of [1, -1]) { const b = [s * 0.14, 1.22, 0.02]; LP.prism(M, b, V.add(b, [s * 0.06, 0.2, 0.0]), 0.05, 0.002, 4, K.c('gold'), { sx: 0.4 }); } }
      // أذرع ورجول نحيلة من حبر
      for (const [sd, x] of [['L', 1], ['R', -1]]) { arm(I, sk, d, sd, x, ink, 0.035, 0.028, ink, 0.05); leg(I, sk, d, sd, x, ink, 0.04, ink, [0.06, 0.04, 0.09]); }
      on(M, sk, 'handR'); LP.prism(M, [-(d.shX + 0.06), d.hand - 0.05, 0.03], [-(d.shX + 0.06), d.hand + 0.35, 0.03], 0.015, 0.015, 5, K.c('woodDark')); LP.prism(M, [-(d.shX + 0.06), d.hand + 0.35, 0.03], [-(d.shX + 0.06), d.hand + 0.43, 0.03], 0.015, 0.002, 4, K.c('gold')); // ريشة قلم
      const clips = {};
      clips.idle = AA.clip(sk, 1.6, 30, true, t => { const w = t / 1.6 * PI * 2; return { move: [0, 0.015 * Math.abs(sin(w)), 0], spine: [0, 0, 4 * sin(w)], head: [0, 12 * sin(w * 0.5), -4 * sin(w)], upArmL: [0, 0, 25 + 10 * sin(w)], upArmR: [0, 0, -25 + 10 * sin(w)], loArmL: [-20, 0, 0], loArmR: [-20, 0, 0] }; });
      clips.walk = AA.clip(sk, 0.5, 30, true, t => { const u = t / 0.5, h = sin(u * PI); return { move: [0, 0.12 * h, 0], spine: [8 - 16 * h, 0, 0], thighL: [-30 * h, 0, 0], shinL: [50 * h, 0, 0], thighR: [-30 * h, 0, 0], shinR: [50 * h, 0, 0], upArmL: [0, 0, 20 + 50 * h], upArmR: [0, 0, -20 - 50 * h], head: [-8 * h, 0, 0] }; });
      clips.attack = AA.clip(sk, 0.9, 30, true, t => { const u = t / 0.9, w = AA.smooth(0, 0.3, u) * (1 - AA.smooth(0.3, 0.5, u)), hit = AA.smooth(0.3, 0.5, u) * (1 - AA.smooth(0.7, 1, u)); return { spine: [-20 * w + 25 * hit, 0, 0], upArmR: [-150 * w - 30 * hit, 0, -20], upArmL: [-30 * hit, 0, 30], loArmR: [-20, 0, 0], move: [0, 0.05 * w, 0.08 * hit] }; });
      clips.dance = AA.clip(sk, 1.2, 30, true, t => { const w = t / 1.2 * PI * 2; return { move: [0.05 * sin(w), 0.03 * Math.abs(sin(w * 2)), 0], hips: [0, 25 * sin(w), 0], spine: [0, 0, 10 * sin(w)], upArmL: [0, 0, 120 + 30 * sin(w * 2)], upArmR: [0, 0, -120 + 30 * sin(w * 2)], thighL: [-25 * Math.max(0, sin(w)), 0, 0], shinL: [40 * Math.max(0, sin(w)), 0, 0], thighR: [-25 * Math.max(0, -sin(w)), 0, 0], shinR: [40 * Math.max(0, -sin(w)), 0, 0] }; });
      return LP.scaleOut(done('ink_imp', P, sk, clips, { h: 1.35, walkSpeed: 0.9 }), p.size);
    } });

  // ================= 7) ساحرة الواحة =================
  K.def('oasis_witch', { name: 'ساحرة الواحة', nameEn: 'Oasis witch', group: 'fantasy',
    schema: [K.color('robe', 'لون العباية', '#2f3e7a', [['#2f3e7a', 'كحلي ليلي'], ['#6a2a6a', 'بنفسجي'], ['#1f5a4a', 'زمردي'], ['#7a2a2a', 'عنابي']]), K.color('glow', 'لون السحر', 'teal', [['purple', 'بنفسجي'], ['orange', 'ذهبي']]), { key: 'hat', label: 'قبعة', type: 'bool', def: true }, { key: 'cat', label: 'قطة على الكتف', type: 'bool', def: true }],
    presets: { 'بنفسجية بلا قبعة': { robe: '#6a2a6a', glow: 'purple', hat: false }, 'زمردية': { robe: '#1f5a4a', glow: 'orange' } },
    clips: CL(['idle', 'وقوف'], ['walk', 'مشي'], ['cast', 'سحر'], ['float', 'تطفو']),
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed), rb = K.c(p.robe), gl = K.c(p.glow), skinC = K.c('skin'), gold = K.c('gold');
      const d = { hip: 0.38, knee: 0.21, ankle: 0.06, chest: 0.6, sh: 0.72, neck: 0.8, top: 1.32, shX: 0.17, hipX: 0.075, elbow: 0.55, hand: 0.4 };
      const sk = biped(d), C = P('cloth'), Sk = P('ceramic'), H = P('cloth2'), Gm = P.custom('glow', glowMat(gl, 1.8)), Wd = P('wood'), Cat = P('dark');
      // عباية واسعة بنجوم ذهبية
      auto(C, sk, ['hips', 'spine', 'chest', 'thighL', 'thighR', 'shinL', 'shinR'], 3); const n = K.sides(q, 10);
      const prof = [[0.04, 0.26], [0.2, 0.22], [0.38, 0.18], [0.55, 0.17], [0.7, 0.18], [0.76, 0.1]];
      for (let i = 0; i < prof.length - 1; i++) LP.prism(C, [0, prof[i][0], 0], [0, prof[i + 1][0], 0], prof[i][1], prof[i + 1][1], n, rb, { noCaps: i > 0 && i < prof.length - 2 });
      for (let k = 0; k < 14; k++) { const a = rng() * PI * 2, y = 0.08 + rng() * 0.55, r = lerp(0.26, 0.17, y / 0.7) + 0.004, c = [sin(a) * r, y, cos(a) * r], nn = [sin(a), 0, cos(a)], t1 = [cos(a), 0, -sin(a)], s = 0.022; const st = [0, 1, 2, 3, 4].map(i => { const b = PI / 2 + i * 4 * PI / 5; return V.add(c, V.add(V.scale(t1, cos(b) * s), [0, sin(b) * s, 0])); }); LP.tri(C, st[0], st[2], st[4], gold, nn); LP.tri(C, st[1], st[3], st[0], gold, nn); }
      for (const [sd, x] of [['L', 1], ['R', -1]]) { arm(C, sk, d, sd, x, rb, 0.065, 0.075, skinC, 0.045); on(P('metal'), sk, 'loArm' + sd); LP.prism(P('metal'), [(d.shX + 0.055) * x, d.hand + 0.09, 0.015], [(d.shX + 0.058) * x, d.hand + 0.06, 0.02], 0.075, 0.075, 8, gold, { noCaps: true }); on(Sk, sk, 'foot' + sd); LP.ico(Sk, [d.hipX * x, 0.03, 0.08], [0.04, 0.03, 0.06], 0, () => K.c('#3a2418')); }
      // الرأس بشيلة ونقاب خفيف أو مكشوف
      on(Sk, sk, 'head'); LP.ico(Sk, [0, 1.0, 0.01], [0.19, 0.185, 0.18], 1, () => skinC);
      on(P('dark'), sk, 'head'); for (const s of [1, -1]) { AA.box(P('dark'), [s * 0.065, 1.01, 0.17], [0.035, 0.05, 0.02], K.c('black'), 1, {}); AA.box(P('dark'), [s * 0.08, 1.045, 0.165], [0.05, 0.01, 0.02], K.c('black'), 1, {}, s * 0.25); }
      AA.box(P('dark'), [0, 0.93, 0.18], [0.04, 0.01, 0.01], K.c('#7a3a2a'), 1, {});
      on(H, sk, 'head'); LP.ico(H, [0, 1.0, -0.005], [0.205, 0.2, 0.2], 1, () => rb, { keep: dd => !(dd[2] > 0.45 && dd[1] < 0.42 && dd[1] > -0.5) });
      auto(H, sk, ['head', 'neck', 'chest'], 4); LP.prism(H, [0, 0.95, -0.12], [0, 0.55, -0.2], 0.16, 0.2, 6, rb);
      if (p.hat) { on(H, sk, 'head'); LP.prism(H, [0, 1.15, 0], [0, 1.17, 0], 0.36, 0.36, n, rb); const hp = AA.bezier([[0, 1.17, 0], [0, 1.4, -0.02], [0.02, 1.58, -0.12], [0.12, 1.62, -0.25]], 6); for (let i = 0; i < hp.length - 1; i++) LP.prism(H, hp[i], hp[i + 1], lerp(0.19, 0.01, i / 6), lerp(0.19, 0.01, (i + 1) / 6), 8, i % 2 ? rb : mixc(rb, [0, 0, 0], 0.15), { noCaps: i > 0 }); LP.prism(P('metal'), [0, 1.17, 0], [0, 1.22, 0], 0.195, 0.185, n, gold, { noCaps: true }); }
      // عصا بكريستالة تتوهج
      on(Wd, sk, 'handR'); const h0 = [-(d.shX + 0.065), d.hand, 0.04]; LP.prism(Wd, V.add(h0, [0, -0.35, 0]), V.add(h0, [0, 0.65, 0.04]), 0.018, 0.015, 5, K.c('woodDark')); LP.prism(Wd, V.add(h0, [0, 0.62, 0.04]), V.add(h0, [0.05, 0.72, 0.04]), 0.02, 0.01, 4, K.c('woodDark'));
      on(Gm, sk, 'handR'); LP.prism(Gm, V.add(h0, [0, 0.7, 0.04]), V.add(h0, [0, 0.8, 0.04]), 0.0, 0.05, 6, [1, 1, 1]); LP.prism(Gm, V.add(h0, [0, 0.8, 0.04]), V.add(h0, [0, 0.94, 0.04]), 0.05, 0.0, 6, [1, 1, 1]);
      // قطة سوداء على الكتف الأيسر
      if (p.cat) { on(Cat, sk, 'clavL'); const c = [0.16, d.sh + 0.07, -0.02], bl = K.c('#1e1c22'); LP.ico(Cat, c, [0.08, 0.06, 0.1], 0, () => bl); LP.ico(Cat, V.add(c, [0.0, 0.07, 0.09]), 0.06, 0, () => bl); for (const s of [1, -1]) LP.prism(Cat, V.add(c, [s * 0.03, 0.11, 0.09]), V.add(c, [s * 0.04, 0.16, 0.08]), 0.02, 0.002, 3, bl); LP.prism(Cat, V.add(c, [0, 0, -0.09]), V.add(c, [0.06, -0.12, -0.12]), 0.015, 0.012, 4, bl); on(P.custom('catEyes', glowMat([1, 0.85, 0.2], 1.2)), sk, 'clavL'); for (const s of [1, -1]) LP.ico(P.map.catEyes, V.add(c, [s * 0.022, 0.08, 0.145]), 0.012, 0, () => [1, 1, 1]); }
      const clips = {};
      clips.idle = AA.clip(sk, 3.4, 30, true, t => { const b = breathe(t, 3.4); return { chest: [1.5 * b, 0, 0], head: [0, 10 * sin(t * 0.7), 3 * sin(t * 1.4)], upArmR: [-12, 0, -10], loArmR: [-50, 0, 0], handR: [40, 0, 0], upArmL: [4, 0, 10], loArmL: [-12, 0, 0], move: [0, 0.004 * b, 0] }; });
      clips.walk = walkClip(sk, 0.85, 0.5, 0.07, t => { const ph = t / 0.85 * PI * 2, s = sin(ph); return { hips: [0, 6 * s, 0], chest: [0, -4 * s, 0], upArmL: [16 * s, 0, 8], loArmL: [-14, 0, 0], upArmR: [-12, 0, -10], loArmR: [-50, 0, 0], handR: [40, 0, 0], move: [0, 0.01 * cos(ph * 2), 0] }; });
      clips.cast = AA.clip(sk, 1.6, 30, true, t => { const u = t / 1.6, w = AA.smooth(0, 0.35, u) * (1 - AA.smooth(0.8, 1, u)); return { chest: [-8 * w, 0, 0], head: [-10 * w, 0, 0], upArmR: [-12 - 140 * w, 0, -10], loArmR: [-50 + 40 * w, 0, 0], handR: [40 - 40 * w, 0, 0], upArmL: [-70 * w, 0, 10 + 30 * w], loArmL: [-12, 0, 0], move: [0, 0.03 * w, 0] }; });
      clips.float = AA.clip(sk, 3, 30, true, t => { const w = t / 3 * PI * 2; return { move: [0, 0.35 + 0.06 * sin(w), 0], thighL: [-20, 0, 0], shinL: [40, 0, 0], thighR: [-10, 0, 0], shinR: [30, 0, 0], upArmL: [0, 0, 40], upArmR: [-20, 0, -40], loArmR: [-40, 0, 0], head: [8, 15 * sin(w * 0.5), 0] }; });
      return done('oasis_witch', P, sk, clips, { h: p.hat ? 1.62 : 1.32, walkSpeed: 0.5, light: { at: [-(d.shX + 0.065), d.hand + 0.82, 0.1], color: gl, intensity: 1.2, distance: 4 } });
    } });

  // ================= 8) وحش الكثبان =================
  K.def('dune_monster', { name: 'وحش الكثبان', nameEn: 'Dune monster', group: 'fantasy',
    schema: [{ key: 'length', label: 'الطول', min: 2, max: 10, step: 0.5, def: 5, unit: 'م' }, K.color('color', 'اللون', 'sand2', [['sand2', 'رملي'], ['#a8643a', 'أحمر صحراوي'], ['#6f6a55', 'رمادي صخري']]), K.color('eyes', 'لون العيون', 'orange', [['red', 'أحمر'], ['teal', 'أخضر']]), { key: 'spikes', label: 'صخور الظهر', type: 'bool', def: true }],
    presets: { 'وحش أحمر': { color: '#a8643a', eyes: 'red' }, 'صغير': { length: 2.5 } },
    clips: CL(['idle', 'وقوف'], ['walk', 'زحف'], ['attack', 'هجوم'], ['emerge', 'يطلع من الرمل']),
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed), S = p.length / 5, bc = K.c(p.color), belly = mixc(bc, [1, 1, 1], 0.3), dk = mixc(bc, [0, 0, 0], 0.25), B = P('stone'), R = P('ground'), G = P.custom('eyes', glowMat(K.c(p.eyes), 2)), D = P('dark');
      const k = new AA.Skeleton(); const Y = 0.75;
      k.add('root', null, [0, Y, 0], [0, Y, -0.4]); k.add('rear', 'root', [0, Y, -0.4], [0, Y - 0.05, -1.1]); k.add('chest', 'root', [0, Y, 0.3], [0, Y + 0.05, 1.0]);
      k.add('neck', 'chest', [0, Y + 0.05, 1.0], [0, Y + 0.15, 1.5]); k.add('head', 'neck', [0, Y + 0.15, 1.5], [0, Y + 0.1, 2.3]); k.add('jaw', 'head', [0, Y - 0.02, 1.6], [0, Y - 0.08, 2.25]);
      k.add('tail0', 'rear', [0, Y - 0.05, -1.1], [0, Y - 0.15, -1.8]); k.add('tail1', 'tail0', [0, Y - 0.15, -1.8], [0, Y - 0.3, -2.5]); k.add('tail2', 'tail1', [0, Y - 0.3, -2.5], [0, Y - 0.42, -3.1]);
      for (const [sd, x] of [['L', 1], ['R', -1]]) { k.add('upF' + sd, 'chest', [0.42 * x, Y - 0.05, 0.75], [0.68 * x, 0.42, 0.85]); k.add('lowF' + sd, 'upF' + sd, [0.68 * x, 0.42, 0.85], [0.7 * x, 0.04, 0.95]); k.add('upB' + sd, 'rear', [0.42 * x, Y - 0.05, -0.85], [0.7 * x, 0.42, -0.9]); k.add('lowB' + sd, 'upB' + sd, [0.7 * x, 0.42, -0.9], [0.72 * x, 0.04, -0.8]); }
      const sk = k, n = K.sides(q, 8);
      // جسم مقاطع متصلة من الرأس للذيل
      const spine = [[0, Y, -1.1, 0.42, 'rear'], [0, Y + 0.05, -0.4, 0.5, 'root'], [0, Y + 0.06, 0.3, 0.52, 'chest'], [0, Y + 0.05, 1.0, 0.4, 'chest'], [0, Y + 0.12, 1.5, 0.3, 'neck']];
      for (let i = 0; i < spine.length - 1; i++) { const a = spine[i], b = spine[i + 1]; B.skinFn = AA.autoSkin(sk, [a[4], b[4], 'root'], 4); LP.prism(B, a.slice(0, 3), b.slice(0, 3), a[3], b[3], n, dd => i % 2 ? bc : mixc(bc, [0, 0, 0], 0.06), { sx: 1.3, noCaps: i > 0 && i < spine.length - 2 }); }
      const tl = [[0, Y, -1.1, 0.42], [0, Y - 0.15, -1.8, 0.3], [0, Y - 0.3, -2.5, 0.18], [0, Y - 0.42, -3.1, 0.04]];
      for (let i = 0; i < 3; i++) { on(B, sk, 'tail' + i); LP.prism(B, tl[i].slice(0, 3), tl[i + 1].slice(0, 3), tl[i][3], tl[i + 1][3], n, i % 2 ? bc : dk, { sx: 1.2, noCaps: i < 2 }); }
      // الرأس: جمجمة مسطحة، فك منفصل، أسنان، وعيون تتوهج
      on(B, sk, 'head'); LP.ico(B, [0, Y + 0.12, 1.85], [0.34, 0.2, 0.48], 1, dd => dd[1] < -0.2 ? belly : bc, { shape: dd => [dd[0], dd[1] * (dd[2] > 0 ? 0.85 : 1), dd[2]] });
      on(B, sk, 'jaw'); LP.ico(B, [0, Y - 0.06, 1.88], [0.3, 0.08, 0.42], 0, () => belly);
      on(D, sk, 'jaw'); for (let i = 0; i < 6; i++) { const z = 1.6 + i * 0.1, x = 0.24 - i * 0.02; for (const s of [1, -1]) LP.prism(D, [s * x, Y + 0.0, z], [s * x, Y + 0.07, z + 0.01], 0.025, 0.002, 3, K.c('#efe6d0')); }
      on(G, sk, 'head'); for (const s of [1, -1]) LP.ico(G, [s * 0.22, Y + 0.24, 1.95], [0.05, 0.035, 0.06], 0, () => [1, 1, 1]);
      on(R, sk, 'head'); for (const s of [1, -1]) LP.prism(R, [s * 0.2, Y + 0.3, 1.75], [s * 0.32, Y + 0.5, 1.5], 0.06, 0.005, 4, dk);
      // أرجل قصيرة بمخالب
      for (const [sd, x] of [['L', 1], ['R', -1]]) for (const [u, l, a, m, e] of [['upF', 'lowF', [0.42, Y - 0.05, 0.75], [0.68, 0.42, 0.85], [0.7, 0.05, 0.95]], ['upB', 'lowB', [0.42, Y - 0.05, -0.85], [0.7, 0.42, -0.9], [0.72, 0.05, -0.8]]]) {
        const X3 = v => [v[0] * x, v[1], v[2]]; on(B, sk, u + sd); LP.prism(B, X3(a), X3(m), 0.15, 0.12, 6, dk); on(B, sk, l + sd); LP.prism(B, X3(m), X3(e), 0.12, 0.1, 6, dk); LP.ico(B, X3(e), [0.13, 0.06, 0.16], 0, () => dk);
        on(D, sk, l + sd); for (const f of [-1, 0, 1]) LP.prism(D, X3([e[0] + f * 0.06, 0.04, e[2] + 0.12]), X3([e[0] + f * 0.08, 0.01, e[2] + 0.24]), 0.025, 0.003, 3, K.c('black')); }
      // صخور على الظهر
      if (p.spikes) for (let i = 0; i < 9; i++) { const t = i / 8, z = lerp(1.2, -2.2, t), y = (z > -1.1 ? Y + 0.45 : lerp(Y + 0.35, Y - 0.2, (-1.1 - z) / 1.1)) - (z > 0.8 ? (z - 0.8) * 0.4 : 0), bone = z > 0.5 ? 'chest' : z > -0.8 ? 'root' : z > -1.5 ? 'tail0' : 'tail1'; on(R, sk, bone); LP.prism(R, [0, y - 0.15, z], [(rng() - 0.5) * 0.1, y + (0.3 - Math.abs(t - 0.4) * 0.3) * (0.8 + rng() * 0.4), z - 0.05], 0.14 - t * 0.06, 0.01, 5, AA.vary(K.c(i % 2 ? 'rock' : 'rock2'), rng, 0.1), { rot: rng() }); }
      const clips = {};
      const tailSway = (w, a) => ({ tail0: [0, a * sin(w), 0], tail1: [0, a * 1.3 * sin(w - 0.8), 0], tail2: [0, a * 1.6 * sin(w - 1.6), 0] });
      clips.idle = AA.clip(sk, 4, 30, true, t => { const w = t / 4 * PI * 2; return Object.assign({ move: [0, 0.02 * sin(w * 2), 0], chest: [2 * sin(w * 2), 0, 0], neck: [-4 + 3 * sin(w), 12 * sin(w * 0.5), 0], head: [0, 0, 4 * sin(w)], jaw: [4 + 3 * sin(w * 2), 0, 0] }, tailSway(w, 10)); });
      clips.walk = AA.gaitClip(sk, { duration: 1.4, speed: 1.1, extra: t => { const ph = t / 1.4 * PI * 2; return Object.assign({ move: [0, 0.02 * cos(ph * 2), 0], root: [0, 8 * sin(ph), 0], chest: [0, -8 * sin(ph), 0], neck: [0, 6 * sin(ph), 0] }, tailSway(ph, 14)); },
        legs: [['L', 0, 0.5], ['R', 0.5, 0]].flatMap(([sd, fp, bp]) => [
          { chain: ['upF' + sd, 'lowF' + sd], foot: null, phase: fp, duty: 0.65, lift: 0.14, limits: [[-50, 50], [-10, 90]], init: [0, 0] },
          { chain: ['upB' + sd, 'lowB' + sd], foot: null, phase: bp, duty: 0.65, lift: 0.14, limits: [[-50, 50], [-10, 90]], init: [0, 0] }]) });
      clips.attack = AA.clip(sk, 1.3, 30, true, t => { const u = t / 1.3, pre = AA.smooth(0, 0.4, u) * (1 - AA.smooth(0.4, 0.55, u)), hit = AA.smooth(0.4, 0.55, u) * (1 - AA.smooth(0.7, 1, u)); return Object.assign({ chest: [12 * pre - 10 * hit, 0, 0], neck: [-25 * pre + 15 * hit, 0, 0], head: [-10 * pre, 0, 0], jaw: [45 * pre + 10 * hit, 0, 0], move: [0, 0.05 * pre, -0.2 * pre + 0.5 * hit] }, tailSway(u * PI * 4, 20 * pre)); });
      clips.emerge = AA.clip(sk, 3, 30, true, t => { const u = t / 3, up = AA.smooth(0, 0.6, u), back = AA.smooth(0.85, 1, u); return Object.assign({ move: [0, -1.4 * (1 - up) - 1.4 * back * 0, 0], chest: [-20 * (1 - up), 0, 0], neck: [-30 * (1 - up) + 20 * sin(u * PI * 6) * up * (1 - back), 0, 0], jaw: [40 * up * (1 - back) * Math.abs(sin(u * PI * 3)), 0, 0] }, tailSway(u * PI * 8, 15)); });
      return LP.scaleOut(done('dune_monster', P, sk, clips, { h: Y + 0.8, walkSpeed: 1.1, boss: true, collider: { type: 'capsule', radius: 0.6, height: 5, axis: 'z' }, light: { at: [0, Y + 0.25, 2.2], color: K.c(p.eyes), intensity: 0.8, distance: 3 } }), S);
    } });
})(typeof window !== 'undefined' ? window : globalThis);

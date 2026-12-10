// Aboden Assets — ramla/rm-jungle-animals.js — حيوانات الأدغال الكبيرة بأسلوب «رملة ومرج»: فيل، نمر، أسد، غوريلا، تمساح
// أوجه مسطحة كبيرة وثلاث إلى أربع درجات لكل حيوان، كلها بهيكل عظمي وحركات. المقاسات حقيقية بالمتر.
// الأمام = +Z، الأصل على الأرض في منتصف الجسم.
(function (g) {
  'use strict';
  const AA = g.AA, LP = AA.lp, RM = AA.ramla, V = AA.v, mixc = AA.mixc, lerp = AA.lerp;
  const sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const dk = (c, k) => mixc(c, [0, 0, 0], k), lt = (c, k) => mixc(c, [1, 1, 1], k);
  const MX = (a, x) => [a[0] * x, a[1], a[2]];
  const on = RM.on, auto = RM.auto;
  const SIDES = [['L', 1], ['R', -1]];

  // صفوف الجسم [z، نصف العرض، الارتفاع للأعلى، العمق للأسفل، مركز y] تُنعَّم إلى n صفاً
  function smoothRows(rows, n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (rows.length - 1), k = Math.min(rows.length - 2, Math.floor(f)), u = f - k, e = u * u * (3 - 2 * u);
      out.push(rows[k].map((v, j) => lerp(v, rows[k + 1][j], j === 0 ? u : e)));
    }
    return out;
  }
  // جسم ممدود على Z بمقاطع بيضاوية (أعلى/أسفل مختلفين)، لون لكل نقطة من colorFn(t, a, p)
  function loftBody(B, rows, n, sides, colorFn) {
    const R = smoothRows(rows, n);
    AA.loft(B, { path: R.map(r => [0, r[4], r[0]]), sides, up: () => [0, 1, 0], capStart: true, capEnd: true,
      radius: (t, a) => { const r = R[Math.round(t * (R.length - 1))]; return [r[1], cos(a) > 0 ? r[2] : r[3]]; },
      color: colorFn });
  }
  // عين: كرة داكنة صغيرة ولمعة
  function eye(D, sk, bone, c, r, iris) { on(D, sk, bone); LP.ico(D, c, r, 0, () => iris || RM.c('black')); }
  // سلسلة منشورات بمفاصل كروية (رجل، ذيل، خرطوم): pts نقاط، bones عظمة لكل قطعة
  function limb(B, sk, pts, bones, radii, n, colFn, balls) {
    for (let i = 0; i < pts.length - 1; i++) {
      on(B, sk, bones[i]); LP.prism(B, pts[i], pts[i + 1], radii[i], radii[i + 1], n, colFn(i), { noCaps: i > 0 && i < pts.length - 2 });
      if (balls && i > 0) LP.ico(B, pts[i], radii[i] * 1.02, 0, () => colFn(i));
    }
  }

  // ================= 1) القطط الكبيرة: نمر وأسد =================
  const CATS = {
    tiger: { base: '#d8823e', dark: '#2e2420', belly: '#f1e6d4', light: '#e8a060' },
    white: { base: '#ece4d6', dark: '#3a3433', belly: '#f7f2ea', light: '#f4ede2' },
    lion: { base: '#c9995a', dark: '#6e4a2c', belly: '#e8d2a6', light: '#d9ae72', mane: '#8a5a32' },
    lionDark: { base: '#b98a50', dark: '#4a3020', belly: '#dcc398', light: '#c99c62', mane: '#3e2a1e' }
  };
  const CJ = { sh: [0.15, 0.72, 0.5], el: [0.16, 0.42, 0.53], wr: [0.16, 0.1, 0.56], pw: [0.16, 0.035, 0.66],
    hp: [0.15, 0.76, -0.52], kn: [0.16, 0.46, -0.36], hk: [0.16, 0.22, -0.62], an: [0.16, 0.07, -0.57], pwb: [0.16, 0.035, -0.47] };
  const TAIL = [[0, 0.8, -0.68], [0, 0.66, -0.92], [0, 0.5, -1.1], [0, 0.37, -1.3], [0, 0.3, -1.54]];
  function catSkeleton() {
    const k = new AA.Skeleton();
    k.add('root', null, [0, 0.74, 0], [0, 0.74, -0.3]);
    k.add('rear', 'root', [0, 0.75, -0.3], [0, 0.78, -0.62]);
    k.add('chest', 'root', [0, 0.74, 0.2], [0, 0.8, 0.55]);
    k.add('neck', 'chest', [0, 0.82, 0.58], [0, 0.92, 0.82]);
    k.add('head', 'neck', [0, 0.92, 0.82], [0, 0.92, 1.12]);
    k.add('jaw', 'head', [0, 0.86, 0.95], [0, 0.82, 1.14]);
    for (let i = 0; i < 4; i++) k.add('t' + i, i ? 't' + (i - 1) : 'rear', TAIL[i], TAIL[i + 1]);
    for (const [sd, x] of SIDES) {
      k.add('upF' + sd, 'chest', MX(CJ.sh, x), MX(CJ.el, x)); k.add('lowF' + sd, 'upF' + sd, MX(CJ.el, x), MX(CJ.wr, x)); k.add('pawF' + sd, 'lowF' + sd, MX(CJ.wr, x), MX(CJ.pw, x));
      k.add('thighB' + sd, 'rear', MX(CJ.hp, x), MX(CJ.kn, x)); k.add('shankB' + sd, 'thighB' + sd, MX(CJ.kn, x), MX(CJ.hk, x));
      k.add('metB' + sd, 'shankB' + sd, MX(CJ.hk, x), MX(CJ.an, x)); k.add('pawB' + sd, 'metB' + sd, MX(CJ.an, x), MX(CJ.pwb, x));
    }
    return k;
  }
  function bigCat(id, kind, p, q) {
    const P = RM.parts(), sk = catSkeleton(), rng = AA.rng(p.seed), C = CATS[p.color] || CATS[kind === 'tiger' ? 'tiger' : 'lion'];
    const base = RM.c(C.base), dark = RM.c(C.dark), belly = RM.c(C.belly), light = RM.c(C.light), stripes = kind === 'tiger';
    const B = P('fur'), D = P('dark'), n = RM.sides(q, 8);
    // الجسم: ظهر منحني وخصر أنحف وصدر عميق؛ خطوط النمر أوجه داكنة على الظهر والجنبين
    const rows = [[-0.7, 0.09, 0.08, 0.1, 0.77], [-0.6, 0.17, 0.14, 0.18, 0.76], [-0.4, 0.2, 0.16, 0.21, 0.74], [-0.15, 0.19, 0.15, 0.19, 0.72],
      [0.1, 0.2, 0.17, 0.22, 0.73], [0.35, 0.22, 0.19, 0.25, 0.75], [0.55, 0.2, 0.19, 0.22, 0.79], [0.68, 0.13, 0.14, 0.15, 0.84]];
    const off = rng() * 3;
    auto(B, sk, ['root', 'rear', 'chest'], 3);
    loftBody(B, rows, q === 'low' ? 12 : 20, n, (t, a, pt) => {
      const c = cos(a);
      if (c < -0.45) return belly;
      if (stripes && c > -0.3) { const s = ((pt[2] * 5.2 + 0.18 * sin(a * 3 + off) + off) % 1 + 1) % 1; if (s < 0.2 && pt[2] < 0.6) return dark; }
      return c > 0.7 ? dk(base, 0.06) : base;
    });
    // الرقبة والرأس
    auto(B, sk, ['chest', 'neck', 'head'], 4);
    LP.prism(B, [0, 0.8, 0.56], [0, 0.92, 0.84], 0.16, 0.13, n, base, { noCaps: true });
    on(B, sk, 'head');
    LP.ico(B, [0, 0.95, 0.95], [0.15, 0.14, 0.16], 1, d => d[1] < -0.4 ? belly : (d[1] > 0.6 ? dk(base, 0.06) : base));
    LP.ico(B, [0, 0.885, 1.085], [0.085, 0.065, 0.085], 0, d => d[1] > 0.5 ? light : belly);
    for (const s of [1, -1]) { LP.prism(B, [s * 0.085, 1.04, 0.92], [s * 0.11, 1.12, 0.9], 0.05, 0.006, 4, dk(base, 0.25)); LP.ico(B, [s * 0.09, 0.9, 1.02], [0.06, 0.05, 0.05], 0, () => belly); }
    on(B, sk, 'jaw'); LP.ico(B, [0, 0.835, 1.04], [0.075, 0.032, 0.085], 0, () => belly);
    on(D, sk, 'head');
    LP.ico(D, [0, 0.925, 1.16], [0.03, 0.022, 0.02], 0, () => dk(dark, 0.2));
    for (const s of [1, -1]) { eye(D, sk, 'head', [s * 0.072, 0.99, 1.075], 0.022, RM.c('#d9b24a')); LP.ico(D, [s * 0.074, 0.99, 1.093], 0.011, 0, () => RM.c('black')); }
    if (stripes) for (const s of [1, -1]) for (let i = 0; i < 3; i++) LP.prism(D, [s * 0.08, 1.02 - i * 0.04, 1.0], [s * 0.15, 0.99 - i * 0.05, 0.92], 0.012, 0.003, 3, dark);
    // لبدة الأسد (ذكر)
    if (kind === 'lion' && p.mane) {
      const M = P('mane'), mc = RM.c(C.mane); auto(M, sk, ['neck', 'head', 'chest'], 4);
      RM.blob(M, [0, 0.93, 0.83], [0.27, 0.3, 0.24], d => d[1] > 0.3 ? mc : dk(mc, 0.12), rng, { jitter: 0.28, flat: 0.9 });
      RM.blob(M, [0, 0.82, 0.68], [0.22, 0.25, 0.2], () => dk(mc, 0.08), rng, { jitter: 0.25, detail: 0 });
    }
    // الأرجل: عضد ثخين ثم ساعد، مفاصل كروية، وكفوف عريضة
    for (const [sd, x] of SIDES) {
      const X = a => MX(a, x);
      limb(B, sk, [X(CJ.sh), X(CJ.el), X(CJ.wr)], ['upF' + sd, 'lowF' + sd], [0.11, 0.07, 0.055], 6, i => i === 0 ? base : (stripes ? light : base), true);
      on(B, sk, 'pawF' + sd); LP.ico(B, X([0.16, 0.045, 0.62]), [0.065, 0.045, 0.085], 0, () => belly);
      limb(B, sk, [X(CJ.hp), X(CJ.kn), X(CJ.hk), X(CJ.an)], ['thighB' + sd, 'shankB' + sd, 'metB' + sd], [0.13, 0.08, 0.055, 0.05], 6, () => base, true);
      on(B, sk, 'pawB' + sd); LP.ico(B, X([0.16, 0.045, -0.51]), [0.06, 0.045, 0.085], 0, () => belly);
      on(B, sk, 'thighB' + sd); LP.ico(B, X([0.13, 0.66, -0.47]), [0.09, 0.16, 0.14], 0, () => base);
    }
    // الذيل: حلقات داكنة للنمر وخصلة للأسد
    for (let i = 0; i < 4; i++) { on(B, sk, 't' + i); LP.prism(B, TAIL[i], TAIL[i + 1], 0.045 - i * 0.006, 0.039 - i * 0.006, 5, stripes ? (i % 2 ? dark : base) : base, { noCaps: i > 0 && i < 3 }); }
    if (kind === 'lion') { on(D, sk, 't3'); LP.ico(D, TAIL[4], [0.05, 0.05, 0.07], 0, () => RM.c(C.mane)); }

    // ---------- الحركات ----------
    const tailSw = (w, a) => ({ t0: [8, a * sin(w), 0], t1: [6, a * 1.2 * sin(w - 0.7), 0], t2: [4, a * 1.4 * sin(w - 1.4), 0], t3: [0, a * 1.6 * sin(w - 2.1), 0] });
    const clips = {};
    clips.idle = AA.clip(sk, 4, 30, true, t => { const w = t / 4 * PI * 2; return Object.assign(tailSw(w, 14), { chest: [1.5 * sin(w * 2), 0, 0], neck: [-3, 14 * sin(w * 0.5), 0], head: [3 * sin(w), 6 * sin(w * 0.5 + 1), 0], jaw: [2 + 2 * sin(w * 2), 0, 0], move: [0, 0.004 * sin(w * 2), 0] }); });
    clips.walk = AA.gaitClip(sk, { duration: 1.15, speed: 1.05, extra: t => { const ph = t / 1.15 * PI * 2; return Object.assign(tailSw(ph, 10), { move: [0, 0.012 * cos(ph * 2), 0], chest: [0, 0, 3 * sin(ph)], rear: [0, 0, -3 * sin(ph)], neck: [3 * sin(ph * 2), 0, 0], head: [-3 * sin(ph * 2), 0, 0] }); },
      legs: [['L', 0.25, 0], ['R', 0.75, 0.5]].flatMap(([sd, fp, hp]) => [
        { chain: ['upF' + sd, 'lowF' + sd], foot: 'pawF' + sd, phase: fp, duty: 0.62, lift: 0.1, footSwing: 25, limits: [[-45, 45], [-5, 110]], init: [0, 0], pref: [0, 0], swingPref: [-10, 70] },
        { chain: ['thighB' + sd, 'shankB' + sd, 'metB' + sd], foot: 'pawB' + sd, phase: hp, duty: 0.62, lift: 0.1, footSwing: 20, limits: [[-45, 40], [-60, 30], [-100, 15]], init: [0, 0, 0], pref: [0, 0, 0], swingPref: [15, -10, -55] }]) });
    clips.roar = AA.clip(sk, 2.4, 30, true, t => { const u = t / 2.4, w = AA.smooth(0, 0.25, u) * (1 - AA.smooth(0.75, 1, u)), sh = sin(u * PI * 26) * w;
      return Object.assign(tailSw(u * PI * 4, 18 * w), { chest: [-6 * w, 0, 0], neck: [-22 * w, 0, 0], head: [-12 * w + 2 * sh, 3 * sh, 0], jaw: [38 * w, 0, 0], upFL: [-6 * w, 0, 0], upFR: [-6 * w, 0, 0], move: [0, 0.03 * w, -0.04 * w] }); });
    // استلقاء (وضعية أبو الهول): الجسم على الأرض والكفوف للأمام والأرجل الخلفية مطوية
    clips.lie = AA.clip(sk, 4, 30, true, t => { const w = t / 4 * PI * 2; const o = Object.assign(tailSw(w, 8), { move: [0, -0.48, 0], neck: [-12, 10 * sin(w * 0.5), 0], head: [8, 0, 0], chest: [1.5 * sin(w * 2), 0, 0] });
      for (const [sd, x] of SIDES) { o['upF' + sd] = [-62, 0, 0]; o['lowF' + sd] = [-28, 0, 0]; o['pawF' + sd] = [90, 0, 0]; o['thighB' + sd] = [-32, 0, x * 14]; o['shankB' + sd] = [75, 0, 0]; o['metB' + sd] = [-115, 0, 0]; o['pawB' + sd] = [52, 0, 0]; }
      o.t0 = [20, 25 + 8 * sin(w), 0]; o.t1 = [12, 25, 0]; o.t2 = [5, 20 * sin(w - 1), 0]; return o; });
    const out = RM.done(id, P, { skeleton: sk.toJSON(), clips, walkSpeed: 1.05, collider: { type: 'capsule', radius: 0.3, height: 1.9, axis: 'z' } });
    return LP.scaleOut(out, p.size);
  }
  RM.def('tiger', { name: 'نمر', nameEn: 'Tiger', group: 'wild',
    schema: [{ key: 'size', label: 'الحجم', min: 0.35, max: 1.4, step: 0.05, def: 1, pct: true }, RM.color('color', 'اللون', 'tiger', [['tiger', 'برتقالي مخطط'], ['white', 'نمر أبيض']])],
    presets: { 'نمر أبيض': { color: 'white' }, 'شبل': { size: 0.45 } },
    clips: [['idle', 'وقوف'], ['walk', 'مشي'], ['roar', 'زئير'], ['lie', 'استلقاء']],
    generate: (p, q) => bigCat('tiger', 'tiger', p, q) });
  RM.def('lion', { name: 'أسد', nameEn: 'Lion', group: 'wild',
    schema: [{ key: 'size', label: 'الحجم', min: 0.35, max: 1.4, step: 0.05, def: 1, pct: true }, RM.color('color', 'اللون', 'lion', [['lion', 'ذهبي'], ['lionDark', 'لبدة سوداء']]), { key: 'mane', label: 'لبدة (ذكر)', type: 'bool', def: true }],
    presets: { 'لبؤة': { mane: false, size: 0.9 }, 'لبدة سوداء': { color: 'lionDark' } },
    clips: [['idle', 'وقوف'], ['walk', 'مشي'], ['roar', 'زئير'], ['lie', 'استلقاء']],
    generate: (p, q) => bigCat('lion', 'lion', p, q) });

  // ================= 2) الفيل =================
  const ELE = { mauve: '#9a8a88', dusty: '#a89a8c', dark: '#7f7a80' };
  const EJ = { sh: [0.5, 1.8, 0.75], el: [0.52, 1.0, 0.8], wr: [0.52, 0.25, 0.78], ft: [0.52, 0.02, 0.84], hp: [0.5, 1.85, -1.05], kn: [0.52, 1.05, -0.95], an: [0.52, 0.25, -1.0], ftb: [0.52, 0.02, -0.94] };
  const TRUNK = [[0, 2.22, 1.98], [0, 1.78, 2.16], [0, 1.32, 2.22], [0, 0.92, 2.22], [0, 0.58, 2.18], [0, 0.32, 2.12]];
  RM.def('elephant', { name: 'فيل', nameEn: 'Elephant', group: 'wild',
    schema: [{ key: 'size', label: 'الحجم (ارتفاع الكتف 2.8 م)', min: 0.35, max: 1.3, step: 0.05, def: 1, pct: true }, RM.color('color', 'اللون', 'mauve', [['mauve', 'رمادي وردي'], ['dusty', 'ترابي'], ['dark', 'رمادي غامق']]), { key: 'tusks', label: 'أنياب', type: 'bool', def: true }],
    presets: { 'فيل صغير': { size: 0.42, tusks: false }, 'رمادي غامق': { color: 'dark' } },
    clips: [['idle', 'وقوف'], ['walk', 'مشي'], ['trumpet', 'يصيح'], ['spray', 'يشرب ويرش']],
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), base = RM.c(ELE[p.color] || ELE.mauve), dark = dk(base, 0.18), light = lt(base, 0.14), inner = mixc(base, RM.c('#d9a4a0'), 0.35);
      const k = new AA.Skeleton();
      k.add('root', null, [0, 2.1, 0], [0, 2.1, -0.6]);
      k.add('rear', 'root', [0, 2.1, -0.6], [0, 2.0, -1.35]);
      k.add('chest', 'root', [0, 2.15, 0.5], [0, 2.25, 1.1]);
      k.add('head', 'chest', [0, 2.35, 1.15], [0, 2.55, 1.75]);
      for (const [sd, x] of SIDES) k.add('ear' + sd, 'head', [x * 0.5, 2.7, 1.38], [x * 0.62, 2.6, 0.95]);
      for (let i = 0; i < 5; i++) k.add('tr' + i, i ? 'tr' + (i - 1) : 'head', TRUNK[i], TRUNK[i + 1]);
      k.add('tail', 'rear', [0, 1.98, -1.42], [0, 1.2, -1.56]);
      for (const [sd, x] of SIDES) {
        k.add('upF' + sd, 'chest', MX(EJ.sh, x), MX(EJ.el, x)); k.add('lowF' + sd, 'upF' + sd, MX(EJ.el, x), MX(EJ.wr, x)); k.add('footF' + sd, 'lowF' + sd, MX(EJ.wr, x), MX(EJ.ft, x));
        k.add('thighB' + sd, 'rear', MX(EJ.hp, x), MX(EJ.kn, x)); k.add('shankB' + sd, 'thighB' + sd, MX(EJ.kn, x), MX(EJ.an, x)); k.add('footB' + sd, 'shankB' + sd, MX(EJ.an, x), MX(EJ.ftb, x));
      }
      const sk = k, B = P('body'), D = P('dark'), n = RM.sides(q, 9);
      // جسم ضخم بتجاعيد: صفوف متناوبة أغمق قليلاً
      const rows = [[-1.5, 0.3, 0.3, 0.35, 1.95], [-1.35, 0.65, 0.55, 0.65, 1.98], [-1.0, 0.82, 0.72, 0.8, 2.0], [-0.5, 0.88, 0.78, 0.85, 2.02], [0, 0.9, 0.8, 0.88, 2.05], [0.5, 0.88, 0.84, 0.85, 2.1], [0.9, 0.78, 0.76, 0.75, 2.17], [1.2, 0.5, 0.5, 0.52, 2.25]];
      auto(B, sk, ['root', 'rear', 'chest'], 3);
      loftBody(B, rows, q === 'low' ? 10 : 16, n, (t, a) => { const c = cos(a), band = Math.round(t * 15) % 2; return c < -0.6 ? dark : (c > 0.75 ? light : (band ? dk(base, 0.05) : base)); });
      // الرأس: جبهة عالية وخدود
      on(B, sk, 'head');
      LP.ico(B, [0, 2.55, 1.55], [0.55, 0.62, 0.55], 1, d => d[1] > 0.6 ? light : d[1] < -0.5 ? dark : base);
      LP.ico(B, [0, 2.3, 1.85], [0.32, 0.32, 0.3], 0, () => base);
      for (const [sd, x] of SIDES) { eye(D, sk, 'head', [x * 0.43, 2.6, 1.78], 0.06); }
      // الخرطوم: خمس قطع تصغر، بحلقات تجاعيد
      const tr = [0.25, 0.21, 0.17, 0.13, 0.1, 0.075];
      for (let i = 0; i < 5; i++) { on(B, sk, 'tr' + i); LP.prism(B, TRUNK[i], TRUNK[i + 1], tr[i], tr[i + 1], 7, i % 2 ? dk(base, 0.06) : base, { noCaps: i < 4 }); if (i) LP.ico(B, TRUNK[i], tr[i] * 1.02, 0, () => base); }
      on(D, sk, 'tr4'); LP.ico(D, TRUNK[5], [0.085, 0.05, 0.085], 0, () => dark);
      // الأنياب
      if (p.tusks) { const T = P('tusk'), iv = RM.c('#efe4cf'); on(T, sk, 'head');
        for (const s of [1, -1]) { const pts = [[s * 0.2, 2.2, 1.9], [s * 0.27, 1.88, 2.12], [s * 0.26, 1.72, 2.42], [s * 0.2, 1.8, 2.7]]; for (let i = 0; i < 3; i++) LP.prism(T, pts[i], pts[i + 1], 0.075 - i * 0.02, 0.055 - i * 0.02, 6, i ? iv : dk(iv, 0.08), { noCaps: i === 1 }); } }
      // الأذنان: صفيحتان كبيرتان (وجه خارجي ووجه داخلي وردي) تتحركان على مفصل
      const E = P.custom('ears', LP.mat('matte', { roughness: 1, doubleSided: true }));
      const outline = [[2.95, 1.42], [3.18, 1.12], [3.08, 0.78], [2.72, 0.56], [2.2, 0.6], [1.78, 0.82], [1.72, 1.12], [2.08, 1.36], [2.5, 1.44]];
      for (const [sd, x] of SIDES) {
        on(E, sk, 'ear' + sd);
        const pt = (y, z, off) => [x * (0.5 + (1.42 - z) * 0.32 + off), y, z], ctr = [2.48, 1.02];
        for (const [off, col, flip] of [[0.02, base, x > 0], [-0.02, inner, x < 0]]) for (let i = 0; i < outline.length; i++) {
          const a = outline[i], b = outline[(i + 1) % outline.length];
          LP.tri(E, pt(ctr[0], ctr[1], off), pt(a[0], a[1], off), pt(b[0], b[1], off), i % 2 ? col : dk(col, 0.05), [x * (flip ? 1 : -1), 0, 0]);
        }
      }
      // الأرجل: أعمدة غليظة، وأقدام مستديرة بأظافر فاتحة
      for (const [sd, x] of SIDES) {
        const X = a => MX(a, x);
        limb(B, sk, [X(EJ.sh), X(EJ.el), X(EJ.wr)], ['upF' + sd, 'lowF' + sd], [0.34, 0.28, 0.25], n, i => i ? base : dk(base, 0.04), true);
        limb(B, sk, [X(EJ.hp), X(EJ.kn), X(EJ.an)], ['thighB' + sd, 'shankB' + sd], [0.38, 0.29, 0.25], n, i => i ? base : dk(base, 0.04), true);
        for (const [f, J] of [['footF', [EJ.wr, EJ.ft]], ['footB', [EJ.an, EJ.ftb]]]) {
          on(B, sk, f + sd); LP.prism(B, X([J[0][0], 0.25, J[0][2]]), X([J[0][0], 0.0, J[1][2] - 0.04]), 0.25, 0.3, n, dark);
          on(D, sk, f + sd); for (const o of [-0.13, 0, 0.13]) LP.ico(D, X([J[0][0] + o, 0.06, J[1][2] + 0.2]), [0.06, 0.05, 0.035], 0, () => RM.c('#e6dccb'));
        }
      }
      on(B, sk, 'tail'); LP.prism(B, [0, 1.98, -1.42], [0, 1.2, -1.56], 0.06, 0.025, 5, base); on(D, sk, 'tail'); LP.ico(D, [0, 1.15, -1.57], [0.05, 0.1, 0.04], 0, () => RM.c('black'));

      // ---------- الحركات ----------
      const ears = a => ({ earL: [0, -a, 0], earR: [0, a, 0] });
      const trunk = (a) => { const o = {}; a.forEach((r, i) => { o['tr' + i] = r; }); return o; };
      const clips = {};
      clips.idle = AA.clip(sk, 5, 30, true, t => { const w = t / 5 * PI * 2; return Object.assign(ears(12 + 12 * sin(w * 2)), trunk([[4 * sin(w), 0, 0], [6 * sin(w - 0.5), 8 * sin(w), 0], [8 * sin(w - 1), 10 * sin(w - 0.5), 0], [10 * sin(w - 1.5), 10 * sin(w - 1), 0], [16 + 10 * sin(w - 2), 0, 0]]), { head: [2 * sin(w), 4 * sin(w * 0.5), 0], tail: [0, 0, 18 * sin(w * 2)], move: [0, 0.01 * sin(w * 2), 0] }); });
      clips.walk = AA.gaitClip(sk, { duration: 1.8, speed: 1.3, extra: t => { const ph = t / 1.8 * PI * 2; return Object.assign(ears(10 + 6 * sin(ph * 2)), trunk([[6 * sin(ph), 4 * sin(ph), 0], [8 * sin(ph - 0.6), 6 * sin(ph - 0.4), 0], [10 * sin(ph - 1.2), 8 * sin(ph - 0.8), 0], [12 * sin(ph - 1.8), 0, 0], [14, 0, 0]]), { move: [0, 0.03 * cos(ph * 2), 0], head: [3 * sin(ph * 2), 5 * sin(ph), 0], tail: [0, 0, 14 * sin(ph)], chest: [0, 0, 2 * sin(ph)] }); },
        legs: [['L', 0.25, 0], ['R', 0.75, 0.5]].flatMap(([sd, fp, hp]) => [
          { chain: ['upF' + sd, 'lowF' + sd], foot: 'footF' + sd, phase: fp, duty: 0.66, lift: 0.18, footSwing: 10, limits: [[-30, 30], [-5, 70]], init: [0, 0], pref: [0, 0], swingPref: [-8, 40] },
          { chain: ['thighB' + sd, 'shankB' + sd], foot: 'footB' + sd, phase: hp, duty: 0.66, lift: 0.18, footSwing: 10, limits: [[-30, 30], [-40, 10]], init: [0, 0], pref: [0, 0], swingPref: [12, -30] }]) });
      clips.trumpet = AA.clip(sk, 2.6, 30, true, t => { const u = t / 2.6, w = AA.smooth(0, 0.3, u) * (1 - AA.smooth(0.8, 1, u)), sh = sin(u * PI * 20) * w;
        return Object.assign(ears(12 + 30 * w + 4 * sh), trunk([[-45 * w, 0, 0], [-40 * w, 0, 0], [-40 * w + 3 * sh, 0, 0], [-35 * w, 0, 0], [-25 * w, 0, 0]]), { head: [-20 * w, 0, 0], chest: [-4 * w, 0, 0], upFL: [-8 * w, 0, 0], upFR: [-8 * w, 0, 0], tail: [0, 0, 20 * w] }); });
      clips.spray = AA.clip(sk, 5, 30, true, t => { const u = t / 5, down = AA.smooth(0, 0.18, u) * (1 - AA.smooth(0.32, 0.42, u)), curl = AA.smooth(0.32, 0.45, u) * (1 - AA.smooth(0.55, 0.65, u)), up = AA.smooth(0.58, 0.7, u) * (1 - AA.smooth(0.88, 1, u));
        const tr0 = 12 * down + 10 * curl - 70 * up, tr1 = 14 * down + 30 * curl - 50 * up, tr2 = 10 * down + 55 * curl - 30 * up, tr3 = 8 * down + 60 * curl - 15 * up, tr4 = 30 * down + 55 * curl - 10 * up;
        return Object.assign(ears(14 + 10 * up), trunk([[tr0, 0, 0], [tr1, 0, 0], [tr2, 0, 0], [tr3, 0, 0], [tr4, 0, 0]]), { head: [10 * down - 15 * up, 0, 0], chest: [4 * down, 0, 0] }); });
      return LP.scaleOut(RM.done('elephant', P, { skeleton: sk.toJSON(), clips, walkSpeed: 1.3, collider: { type: 'capsule', radius: 0.95, height: 3.6, axis: 'z' } }), p.size);
    } });

  // ================= 3) الغوريلا =================
  const GJ = { sh: [0.3, 1.12, 0.25], el: [0.36, 0.66, 0.32], wr: [0.35, 0.15, 0.37], kn: [0.33, 0.035, 0.45],
    hp: [0.17, 0.82, -0.32], knee: [0.22, 0.45, -0.12], an: [0.2, 0.1, -0.32], toe: [0.2, 0.03, -0.12] };
  RM.def('gorilla', { name: 'غوريلا', nameEn: 'Gorilla', group: 'wild',
    schema: [{ key: 'size', label: 'الحجم', min: 0.4, max: 1.3, step: 0.05, def: 1, pct: true }, { key: 'silver', label: 'ظهر فضي (ذكر)', type: 'bool', def: true }, RM.color('color', 'اللون', '#3e3a3a', [['#3e3a3a', 'فحمي'], ['#4a3e38', 'بني غامق']])],
    presets: { 'أنثى': { silver: false, size: 0.82 }, 'صغير': { silver: false, size: 0.45 } },
    clips: [['idle', 'وقوف'], ['walk', 'مشي على المفاصل'], ['beat', 'يضرب صدره'], ['sit', 'جلوس']],
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), base = RM.c(p.color), dark = dk(base, 0.25), face = mixc(base, RM.c('#5a5250'), 0.5), silver = RM.c('#a9a39d'), light = lt(base, 0.1);
      const k = new AA.Skeleton();
      k.add('root', null, [0, 0.82, -0.3], [0, 0.95, -0.1]);
      k.add('spine', 'root', [0, 0.95, -0.1], [0, 1.12, 0.15]);
      k.add('chest', 'spine', [0, 1.12, 0.15], [0, 1.2, 0.35]);
      k.add('head', 'chest', [0, 1.2, 0.38], [0, 1.25, 0.62]);
      for (const [sd, x] of SIDES) {
        k.add('upA' + sd, 'chest', MX(GJ.sh, x), MX(GJ.el, x)); k.add('loA' + sd, 'upA' + sd, MX(GJ.el, x), MX(GJ.wr, x)); k.add('hand' + sd, 'loA' + sd, MX(GJ.wr, x), MX(GJ.kn, x));
        k.add('thigh' + sd, 'root', MX(GJ.hp, x), MX(GJ.knee, x)); k.add('shin' + sd, 'thigh' + sd, MX(GJ.knee, x), MX(GJ.an, x)); k.add('foot' + sd, 'shin' + sd, MX(GJ.an, x), MX(GJ.toe, x));
      }
      const sk = k, B = P('fur'), D = P('dark'), n = RM.sides(q, 8);
      // جذع ضخم مرتفع من الأمام، وسرج فضي على الظهر للذكر
      const rows = [[-0.48, 0.12, 0.1, 0.12, 0.8], [-0.38, 0.22, 0.18, 0.2, 0.83], [-0.15, 0.27, 0.24, 0.25, 0.93], [0.1, 0.3, 0.28, 0.28, 1.03], [0.3, 0.3, 0.25, 0.28, 1.1], [0.44, 0.19, 0.16, 0.2, 1.16]];
      auto(B, sk, ['root', 'spine', 'chest'], 3);
      loftBody(B, rows, q === 'low' ? 8 : 12, n, (t, a, pt) => { const c = cos(a); if (p.silver && c > 0.2 && pt[2] < 0.12 && pt[2] > -0.42) return silver; return c < -0.5 ? face : (c > 0.7 ? light : base); });
      // الرأس: قمة مخروطية، حاجب بارز، وجه داكن عريض
      on(B, sk, 'head');
      LP.ico(B, [0, 1.27, 0.48], [0.14, 0.16, 0.15], 1, d => d[1] > 0.5 ? (p.silver ? dk(base, -0.05) : base) : base);
      LP.ico(B, [0, 1.37, 0.43], [0.07, 0.1, 0.12], 0, () => base);
      on(D, sk, 'head');
      LP.ico(D, [0, 1.22, 0.59], [0.11, 0.1, 0.075], 0, d => d[1] < -0.3 ? dk(face, 0.15) : face);
      LP.prism(D, [-0.11, 1.3, 0.6], [0.11, 1.3, 0.6], 0.035, 0.035, 5, dk(face, 0.25));
      for (const s of [1, -1]) { eye(D, sk, 'head', [s * 0.045, 1.265, 0.645], 0.018, RM.c('#5a3a24')); LP.ico(D, [s * 0.02, 1.2, 0.665], 0.014, 0, () => RM.c('black')); }
      // الذراعان الطويلتان والساقان القصيرتان
      for (const [sd, x] of SIDES) {
        const X = a => MX(a, x);
        limb(B, sk, [X(GJ.sh), X(GJ.el), X(GJ.wr)], ['upA' + sd, 'loA' + sd], [0.12, 0.1, 0.085], n, i => i ? base : light, true);
        on(D, sk, 'hand' + sd); LP.ico(D, X([0.34, 0.08, 0.41]), [0.085, 0.075, 0.1], 0, () => face);
        limb(B, sk, [X(GJ.hp), X(GJ.knee), X(GJ.an)], ['thigh' + sd, 'shin' + sd], [0.12, 0.09, 0.07], n, () => base, true);
        on(D, sk, 'foot' + sd); LP.ico(D, X([0.2, 0.05, -0.24]), [0.065, 0.045, 0.12], 0, () => face);
      }
      // ---------- الحركات ----------
      const clips = {};
      clips.idle = AA.clip(sk, 4, 30, true, t => { const w = t / 4 * PI * 2; return { chest: [2 * sin(w * 2), 0, 0], head: [-4 + 3 * sin(w), 20 * sin(w * 0.5), 0], move: [0, 0.006 * sin(w * 2), 0] }; });
      clips.walk = AA.gaitClip(sk, { duration: 1.3, speed: 0.9, extra: t => { const ph = t / 1.3 * PI * 2; return { move: [0, 0.02 * cos(ph * 2), 0], spine: [0, 6 * sin(ph), 4 * sin(ph)], head: [0, -5 * sin(ph), 0] }; },
        legs: [['L', 0.25, 0], ['R', 0.75, 0.5]].flatMap(([sd, ap, lp]) => [
          { chain: ['upA' + sd, 'loA' + sd], foot: 'hand' + sd, phase: ap, duty: 0.6, lift: 0.1, footSwing: 10, limits: [[-50, 45], [-5, 100]], init: [0, 0], pref: [0, 0], swingPref: [-10, 30] },
          { chain: ['thigh' + sd, 'shin' + sd], foot: 'foot' + sd, phase: lp, duty: 0.6, lift: 0.09, footSwing: 10, limits: [[-60, 40], [-10, 120]], init: [0, 0], pref: [0, 0], swingPref: [-25, 45] }]) });
      // يقف ويضرب صدره بالتناوب
      clips.beat = AA.clip(sk, 3, 30, true, t => { const u = t / 3, st = AA.smooth(0, 0.25, u) * (1 - AA.smooth(0.85, 1, u)), b = sin(u * PI * 16), act = AA.smooth(0.25, 0.32, u) * (1 - AA.smooth(0.75, 0.82, u));
        const o = { move: [0, 0.12 * st, -0.05 * st], root: [-25 * st, 0, 0], spine: [-38 * st, 0, 0], chest: [-12 * st, 0, 0], head: [55 * st, 0, 0] };
        for (const [sd, x] of SIDES) { const k2 = (x > 0 ? b : -b) * act, hit = Math.max(0, k2); o['upA' + sd] = [(70 - 30 * hit) * st, 0, -x * 18 * st]; o['loA' + sd] = [(-115 + 15 * hit) * st, x * 25 * st, 0]; o['hand' + sd] = [-20 * st, 0, 0];
          o['thigh' + sd] = [22 * st, 0, 0]; o['shin' + sd] = [12 * st, 0, 0]; o['foot' + sd] = [-35 * st, 0, 0]; }
        return o; });
      clips.sit = AA.clip(sk, 4, 30, true, t => { const w = t / 4 * PI * 2; const o = { move: [0, -0.62, 0.05], root: [-30, 0, 0], spine: [-35, 0, 0], chest: [-5 + 2 * sin(w * 2), 0, 0], head: [60, 15 * sin(w * 0.5), 0] };
        for (const [sd, x] of SIDES) { o['upA' + sd] = [62, 0, -x * 8]; o['loA' + sd] = [-60, 0, 0]; o['hand' + sd] = [20, 0, 0]; o['thigh' + sd] = [-32, 0, x * 20]; o['shin' + sd] = [-28, 0, 0]; o['foot' + sd] = [45, 0, 0]; }
        return o; });
      return LP.scaleOut(RM.done('gorilla', P, { skeleton: sk.toJSON(), clips, walkSpeed: 0.9, collider: { type: 'capsule', radius: 0.4, height: 1.4, axis: 'y' } }), p.size);
    } });

  // ================= 4) التمساح =================
  const CROC = { olive: ['#6f7448', '#55583a', '#b9b087'], brown: ['#7a6a4a', '#5e5038', '#c2b28a'], dark: ['#4f5440', '#3c402f', '#a8a07c'] };
  const CTAIL = [[0, 0.25, -0.5], [0, 0.24, -0.95], [0, 0.22, -1.4], [0, 0.2, -1.8], [0, 0.18, -2.15], [0, 0.16, -2.42]];
  const KJ = { sh: [0.2, 0.24, 0.62], el: [0.42, 0.2, 0.66], ft: [0.45, 0.03, 0.74], toe: [0.47, 0.015, 0.86], hp: [0.22, 0.24, -0.42], kn: [0.5, 0.22, -0.45], ftb: [0.52, 0.03, -0.38], toeb: [0.55, 0.015, -0.24] };
  RM.def('crocodile', { name: 'تمساح', nameEn: 'Crocodile', group: 'wild',
    schema: [{ key: 'size', label: 'الحجم (الطول 4 م)', min: 0.3, max: 1.5, step: 0.05, def: 1, pct: true }, RM.color('color', 'اللون', 'olive', [['olive', 'زيتوني'], ['brown', 'بني'], ['dark', 'غامق']])],
    presets: { 'تمساح صغير': { size: 0.35 }, 'غامق': { color: 'dark', size: 1.3 } },
    clips: [['idle', 'وقوف'], ['walk', 'زحف'], ['snap', 'يعض'], ['swim', 'سباحة']],
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), C = (CROC[p.color] || CROC.olive).map(RM.c), [base, dark, belly] = C, light = lt(base, 0.12);
      const k = new AA.Skeleton();
      k.add('root', null, [0, 0.26, 0], [0, 0.26, 0.35]);
      k.add('chest', 'root', [0, 0.26, 0.35], [0, 0.27, 0.75]);
      k.add('neck', 'chest', [0, 0.27, 0.75], [0, 0.28, 1.0]);
      k.add('head', 'neck', [0, 0.28, 1.0], [0, 0.26, 1.7]);
      k.add('jaw', 'head', [0, 0.21, 1.0], [0, 0.19, 1.7]);
      k.add('rear', 'root', [0, 0.26, 0], [0, 0.25, -0.5]);
      for (let i = 0; i < 5; i++) k.add('t' + i, i ? 't' + (i - 1) : 'rear', CTAIL[i], CTAIL[i + 1]);
      for (const [sd, x] of SIDES) {
        k.add('upF' + sd, 'chest', MX(KJ.sh, x), MX(KJ.el, x)); k.add('lowF' + sd, 'upF' + sd, MX(KJ.el, x), MX(KJ.ft, x)); k.add('footF' + sd, 'lowF' + sd, MX(KJ.ft, x), MX(KJ.toe, x));
        k.add('upB' + sd, 'rear', MX(KJ.hp, x), MX(KJ.kn, x)); k.add('lowB' + sd, 'upB' + sd, MX(KJ.kn, x), MX(KJ.ftb, x)); k.add('footB' + sd, 'lowB' + sd, MX(KJ.ftb, x), MX(KJ.toeb, x));
      }
      const sk = k, B = P('body'), D = P('dark'), n = RM.sides(q, 8);
      const scale = (t, a, pt) => { const c = cos(a); if (c < -0.4) return belly; const s = Math.round(pt[2] * 7) % 2; return c > 0.6 ? (s ? dark : base) : (s ? base : light); };
      // جسم مسطح عريض
      auto(B, sk, ['root', 'chest', 'rear', 'neck'], 3);
      loftBody(B, [[-0.62, 0.24, 0.12, 0.13, 0.25], [-0.3, 0.3, 0.14, 0.16, 0.26], [0, 0.33, 0.15, 0.17, 0.26], [0.35, 0.32, 0.14, 0.16, 0.27], [0.7, 0.25, 0.12, 0.13, 0.27], [1.0, 0.17, 0.1, 0.1, 0.28]], q === 'low' ? 8 : 12, n, scale);
      // الذيل: مضغوط من الجانبين ويصغر
      const TB = ['rear', 't0', 't1', 't2', 't3', 't4']; auto(B, sk, TB, 4);
      const tr = CTAIL.map((c, i) => { const f = i / (CTAIL.length - 1); return [c[2], lerp(0.22, 0.03, f), lerp(0.13, 0.06, f), lerp(0.12, 0.03, f), c[1]]; }).reverse();
      loftBody(B, tr, q === 'low' ? 8 : 14, n, scale);
      // الرأس: جمجمة وخطم طويل، وفك سفلي مستقل، وعيون بارزة وأسنان
      on(B, sk, 'head');
      LP.ico(B, [0, 0.3, 1.1], [0.18, 0.1, 0.17], 0, d => d[1] > 0.3 ? dark : base);
      LP.ico(B, [0, 0.265, 1.42], [0.115, 0.055, 0.3], 0, d => d[1] > 0.4 ? base : light);
      for (const s of [1, -1]) LP.ico(B, [s * 0.09, 0.37, 1.08], [0.05, 0.04, 0.05], 0, () => dark);
      on(B, sk, 'jaw'); LP.ico(B, [0, 0.205, 1.36], [0.11, 0.045, 0.34], 0, d => d[1] < 0 ? belly : base);
      on(D, sk, 'head');
      for (const s of [1, -1]) { eye(D, sk, 'head', [s * 0.095, 0.4, 1.1], 0.024, RM.c('#c9b84a')); LP.ico(D, [s * 0.1, 0.405, 1.12], 0.01, 0, () => RM.c('black')); LP.ico(D, [s * 0.03, 0.305, 1.68], 0.012, 0, () => RM.c('black')); }
      const T = P('teeth'); on(T, sk, 'head');
      for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const z = 1.2 + i * 0.08, x = s * (0.1 - i * 0.008); LP.prism(T, [x, 0.24, z], [x, 0.205, z + 0.005], 0.012, 0.001, 3, RM.c('#efe6d0')); }
      // صفّان من الحراشف البارزة على الظهر والذيل
      on(D, sk, 'root'); D.skinFn = AA.autoSkin(sk, ['root', 'chest', 'rear', 't0', 't1', 't2', 't3'], 4);
      for (let i = 0; i < 18; i++) { const z = lerp(0.85, -2.1, i / 17), y = z > -0.5 ? 0.39 : lerp(0.37, 0.24, (-0.5 - z) / 1.6), xs = z > -0.5 ? [0.1, -0.1] : [0]; for (const x of xs) LP.prism(D, [x, y - 0.03, z], [x, y + 0.04 - i * 0.001, z - 0.02], 0.03, 0.004, 4, dk(base, 0.3)); }
      // أرجل مفرودة للجانبين
      for (const [sd, x] of SIDES) {
        const X = a => MX(a, x);
        limb(B, sk, [X(KJ.sh), X(KJ.el), X(KJ.ft)], ['upF' + sd, 'lowF' + sd], [0.075, 0.06, 0.045], 6, () => base, true);
        limb(B, sk, [X(KJ.hp), X(KJ.kn), X(KJ.ftb)], ['upB' + sd, 'lowB' + sd], [0.09, 0.07, 0.05], 6, () => base, true);
        on(B, sk, 'footF' + sd); LP.ico(B, X([0.46, 0.025, 0.8]), [0.06, 0.022, 0.08], 0, () => dark);
        on(B, sk, 'footB' + sd); LP.ico(B, X([0.53, 0.025, -0.31]), [0.07, 0.022, 0.1], 0, () => dark);
      }
      // ---------- الحركات ----------
      const tailW = (w, a, f) => { const o = {}; ['t0', 't1', 't2', 't3', 't4'].forEach((b, i) => { o[b] = [0, a * (1 + i * 0.25) * sin(w - i * (f || 0.8)), 0]; }); return o; };
      const legs = (ph, amp) => { const o = {}; for (const [sd, x] of SIDES) for (const [u, l, f, off] of [['upF', 'lowF', 'footF', x > 0 ? 0 : PI], ['upB', 'lowB', 'footB', x > 0 ? PI : 0]]) {
        const w = ph + off, lift = Math.max(0, cos(w)); o[u + sd] = [0, -x * amp * 28 * sin(w), x * amp * 22 * lift]; o[l + sd] = [0, 0, -x * amp * 16 * lift]; o[f + sd] = [0, 0, 0]; } return o; };
      const clips = {};
      clips.idle = AA.clip(sk, 5, 30, true, t => { const w = t / 5 * PI * 2; return Object.assign(tailW(w, 4), { jaw: [3 + 3 * Math.max(0, sin(w * 0.5)), 0, 0], neck: [0, 4 * sin(w * 0.5), 0], move: [0, 0.004 * sin(w * 2), 0] }); });
      clips.walk = AA.clip(sk, 1.6, 30, true, t => { const ph = t / 1.6 * PI * 2; return Object.assign(tailW(ph, 9), legs(ph, 1), { root: [0, 6 * sin(ph), 0], chest: [0, -8 * sin(ph), 0], rear: [0, -6 * sin(ph), 0], neck: [0, 5 * sin(ph), 0], move: [0, 0.05, 0] }); });
      clips.snap = AA.clip(sk, 1.4, 30, true, t => { const u = t / 1.4, op = AA.smooth(0, 0.35, u) * (1 - AA.smooth(0.42, 0.48, u)), lunge = AA.smooth(0.4, 0.48, u) * (1 - AA.smooth(0.6, 1, u));
        return Object.assign(tailW(u * PI * 2, 10 * lunge), { head: [-14 * op - 4 * lunge, 0, 0], jaw: [42 * op + 2, 0, 0], neck: [-6 * op, 0, 0], chest: [-4 * op, 0, 0], move: [0, 0.03 * op, 0.25 * lunge] }); });
      clips.swim = AA.clip(sk, 2, 30, true, t => { const ph = t / 2 * PI * 2; const o = Object.assign(tailW(ph, 22, 0.9), { root: [0, 5 * sin(ph + 1), 0], neck: [0, -6 * sin(ph + 1), 0], move: [0, 0.02 * sin(ph * 2), 0] });
        for (const [sd, x] of SIDES) { o['upF' + sd] = [0, x * 55, x * 25]; o['lowF' + sd] = [0, x * 20, -x * 50]; o['upB' + sd] = [0, x * 60, x * 25]; o['lowB' + sd] = [0, x * 20, -x * 50]; }
        return o; });
      return LP.scaleOut(RM.done('crocodile', P, { skeleton: sk.toJSON(), clips, walkSpeed: 0.7, collider: { type: 'capsule', radius: 0.3, height: 4, axis: 'z' } }), p.size);
    } });
})(typeof window !== 'undefined' ? window : globalThis);

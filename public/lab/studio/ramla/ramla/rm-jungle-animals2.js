// Aboden Assets — ramla/rm-jungle-animals2.js — حيوانات الأدغال الصغيرة بأسلوب «رملة ومرج»
// قرد، ببغاء (مكاو)، طوقان، ضفدع — بهيكل عظمي وحركات، وأوجه مسطحة وألوان دافئة قليلة.
// الأمام = +Z، الأصل على الأرض تحت منتصف الجسم، المقاسات حقيقية بالمتر ثم تُكبَّر بمعامل الحجم (LP.scaleOut).
(function (g) {
  'use strict';
  const AA = g.AA, RM = AA.ramla, LP = AA.lp, V = AA.v, mixc = AA.mixc, lerp = AA.lerp;
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, on = RM.on;
  const pulse = (u, a, b, c, d) => AA.smooth(a, b, u) * (1 - AA.smooth(c, d, u));
  const dk = (c, k) => mixc(c, [0, 0, 0], k), lt = (c, k) => mixc(c, [1, 1, 1], k);
  const SIDES = [['L', 1], ['R', -1]];
  const sizeKey = (def, min, max) => ({ key: 'size', label: 'الحجم', min: min || 0.6, max: max || 1.5, step: 0.05, def: def || 1, pct: true });

  // ================= 1) القرد =================
  // وضع الراحة: واقف على أربع. الحركات تجلسه (الجذع يرتفع والحوض يبقى)، والذيل سلسلة تلتف للأعلى.
  const MONKEY = { brown: ['#8a6248', '#d9b38a', '#6e4c38'], golden: ['#b07a42', '#e6c494', '#8c5e30'], grey: ['#7a706a', '#cdbca6', '#5e5650'] };
  const MJ = s => ({ sh: [s * 0.085, 0.36, 0.13], el: [s * 0.1, 0.2, 0.15], wr: [s * 0.1, 0.045, 0.16], hd: [s * 0.1, 0.025, 0.19],
    hp: [s * 0.075, 0.3, -0.12], kn: [s * 0.09, 0.19, -0.03], an: [s * 0.09, 0.05, -0.12], ft: [s * 0.09, 0.02, -0.07] });
  RM.def('monkey', { name: 'قرد', nameEn: 'Monkey', group: 'wild',
    schema: [sizeKey(1, 0.5, 1.6), RM.color('color', 'اللون', 'brown', [['brown', 'بني'], ['golden', 'ذهبي'], ['grey', 'رمادي']])],
    presets: { 'قرد ذهبي': { color: 'golden' }, 'صغير': { size: 0.6, color: 'grey' } },
    clips: [['idle', 'جالس يحك راسه'], ['walk', 'مشي'], ['sit', 'جالس'], ['wave', 'يلوّح']],
    generate: (p, q) => {
      const P = RM.parts(), C = MONKEY[p.color] || MONKEY.brown, fur = RM.c(C[0]), face = RM.c(C[1]), dark = RM.c(C[2]), det = q === 'low' ? 0 : 1, n = RM.sides(q, 6);
      const k = new AA.Skeleton();
      k.add('root', null, [0, 0.32, -0.05], [0, 0.35, 0.13]);
      k.add('hips', 'root', [0, 0.32, -0.05], [0, 0.3, -0.16]);
      k.add('head', 'root', [0, 0.39, 0.15], [0, 0.45, 0.27]);
      for (const [sd, s] of SIDES) { const j = MJ(s);
        k.add('upArm' + sd, 'root', j.sh, j.el); k.add('loArm' + sd, 'upArm' + sd, j.el, j.wr); k.add('hand' + sd, 'loArm' + sd, j.wr, j.hd);
        k.add('thigh' + sd, 'hips', j.hp, j.kn); k.add('shin' + sd, 'thigh' + sd, j.kn, j.an); k.add('foot' + sd, 'shin' + sd, j.an, j.ft); }
      // الذيل: ست قطع تميل للأعلى ثم تلتف للأمام
      const tp = [[0, 0.33, -0.17]], TA = [12, 28, 50, 80, 115, 155];
      TA.forEach(a => { const r = a * PI / 180, l = tp[tp.length - 1]; tp.push([0, l[1] + sin(r) * 0.075, l[2] - cos(r) * 0.075]); });
      for (let i = 0; i < 6; i++) k.add('t' + i, i ? 't' + (i - 1) : 'hips', tp[i], tp[i + 1]);
      const sk = k, B = P('fur'), F = P('body'), D = P('dark');
      // الجذع والصدر
      RM.auto(B, sk, ['root', 'hips'], 4);
      LP.ico(B, [0, 0.33, -0.03], [0.095, 0.09, 0.15], det, d => d[1] < -0.55 ? lt(fur, 0.15) : fur);
      on(B, sk, 'root'); LP.ico(B, [0, 0.355, 0.09], [0.1, 0.095, 0.1], det, () => fur);
      // الرأس: جمجمة بنية ووجه فاتح وأذنان وكمامة
      on(B, sk, 'head'); LP.ico(B, [0, 0.45, 0.2], [0.075, 0.072, 0.072], det, () => fur);
      on(F, sk, 'head');
      LP.ico(F, [0, 0.44, 0.252], [0.058, 0.055, 0.03], det, () => face);
      LP.ico(F, [0, 0.415, 0.272], [0.038, 0.028, 0.03], 0, () => lt(face, 0.1));
      for (const s of [1, -1]) LP.ico(F, [s * 0.078, 0.452, 0.2], [0.012, 0.028, 0.025], 0, () => face);
      on(D, sk, 'head'); for (const s of [1, -1]) LP.ico(D, [s * 0.024, 0.455, 0.275], 0.011, 0, () => RM.c('black'));
      LP.prism(D, [-0.015, 0.405, 0.3], [0.015, 0.405, 0.3], 0.004, 0.004, 3, dark);
      // الأطراف: أذرع طويلة، أكف وأقدام فاتحة
      for (const [sd, s] of SIDES) { const j = MJ(s);
        on(B, sk, 'upArm' + sd); LP.prism(B, j.sh, j.el, 0.03, 0.024, n, fur);
        on(B, sk, 'loArm' + sd); LP.prism(B, j.el, j.wr, 0.024, 0.019, n, fur);
        on(F, sk, 'hand' + sd); LP.ico(F, V.add(j.hd, [0, 0, -0.005]), [0.022, 0.016, 0.032], 0, () => face);
        on(B, sk, 'thigh' + sd); LP.prism(B, j.hp, j.kn, 0.036, 0.027, n, fur);
        on(B, sk, 'shin' + sd); LP.prism(B, j.kn, j.an, 0.027, 0.02, n, fur);
        on(F, sk, 'foot' + sd); LP.ico(F, j.ft, [0.024, 0.016, 0.045], 0, () => face); }
      for (let i = 0; i < 6; i++) { on(B, sk, 't' + i); LP.prism(B, tp[i], tp[i + 1], lerp(0.02, 0.008, i / 6), lerp(0.02, 0.008, (i + 1) / 6), 5, i % 2 ? fur : dk(fur, 0.08)); }
      on(D, sk, 't5'); LP.ico(D, tp[6], 0.009, 0, () => dark);

      // ---------- الحركات ----------
      const tailSway = (t, a) => ({ t0: [0, a * sin(t), 0], t2: [6 * sin(t * 0.7), 0, 0], t4: [10 * sin(t * 0.9 + 1), 0, 0] });
      // الجلوس: الجذع يرتفع 60° حول الحوض، والرجلان تنطويان أمامه، والذراعان على الركبتين
      const SIT = (w) => ({ root: [-62 * w, 0, 0], hips: [62 * w, 0, 0], head: [52 * w, 0, 0], thighL: [-85 * w, 0, 8 * w], thighR: [-85 * w, 0, -8 * w], shinL: [95 * w, 0, 0], shinR: [95 * w, 0, 0], footL: [-10 * w, 0, 0], footR: [-10 * w, 0, 0],
        upArmL: [52 * w, 0, 8 * w], upArmR: [52 * w, 0, -8 * w], loArmL: [-22 * w, 0, 0], loArmR: [-22 * w, 0, 0], t0: [55 * w, 0, 0], t1: [10 * w, 0, 0], move: [0, -0.15 * w, 0.04 * w] });
      const merge = (...o) => { const r = {}; for (const x of o) for (const kk in x) { if (!r[kk]) { r[kk] = x[kk].slice(); continue; } for (let i = 0; i < 3; i++) r[kk][i] += x[kk][i]; } return r; };
      const clips = {};
      clips.idle = AA.clip(sk, 5, 30, true, t => { const u = t / 5, sc = pulse(u, 0.08, 0.16, 0.5, 0.58), sw = sin(t * 18) * sc, look = sin(u * PI * 2);
        return merge(SIT(1), tailSway(t, 8), { upArmR: [-165 * sc, 0, -22 * sc], loArmR: [-60 * sc, 0, 0], handR: [15 * sw, 0, 0], head: [-6 * sc, 30 * look * (1 - sc), -10 * sc] }); });
      clips.sit = AA.clip(sk, 4, 30, true, t => { const u = t / 4, b = sin(u * PI * 2); return merge(SIT(1), tailSway(t * 0.6, 5), { root: [-1.5 * b, 0, 0], head: [2 * b, 10 * sin(u * PI * 2 + 1), 0] }); });
      clips.wave = AA.clip(sk, 2, 30, true, t => { const ph = t / 2 * PI * 2, w = sin(ph * 2);
        return merge(SIT(1), tailSway(t, 6), { upArmR: [-158, 0, -28 + 14 * w], loArmR: [-25 - 15 * w, 0, 0], handR: [0, 0, 20 * w], head: [-5, -20, 10] }); });
      clips.walk = AA.clip(sk, 0.7, 30, true, t => { const ph = t / 0.7 * PI * 2, s0 = sin(ph), s1 = sin(ph + PI), up0 = Math.max(0, cos(ph)), up1 = Math.max(0, cos(ph + PI));
        return Object.assign(tailSway(ph, 10), { upArmL: [-26 * s0, 0, 0], loArmL: [-25 * up0, 0, 0], upArmR: [-26 * s1, 0, 0], loArmR: [-25 * up1, 0, 0],
          thighR: [-24 * s0, 0, 0], shinR: [30 * up0, 0, 0], thighL: [-24 * s1, 0, 0], shinL: [30 * up1, 0, 0], root: [0, 4 * s0, 0], head: [-3 * sin(ph * 2), -4 * s0, 0], move: [0, 0.008 * Math.abs(sin(ph * 2)), 0] }); });
      const out = RM.done('monkey', P, { skeleton: sk.toJSON(), clips, walkSpeed: 0.9, collider: { type: 'capsule', radius: 0.12, height: 0.5, axis: 'z' } });
      return LP.scaleOut(out, p.size);
    } });

  // ================= 2) و 3) الطيور: الببغاء والطوقان (مولّد طائر مشترك) =================
  // الجسم شبه منتصب على رجلين قصيرتين، جناحان (عظمة لكل جناح)، رأس، فك سفلي، وذيل.
  function bird(id, p, q, o) {
    const P = RM.parts(), det = q === 'low' ? 0 : 1, n = RM.sides(q, 6), rng = AA.rng(p.seed);
    const k = new AA.Skeleton();
    k.add('root', null, [0, 0.12, -0.03], [0, 0.3, 0.03]);
    k.add('head', 'root', [0, 0.3, 0.03], [0, 0.4, 0.07]);
    k.add('jaw', 'head', [0, 0.325, 0.085], o.jawTip);
    k.add('tail', 'root', [0, 0.13, -0.07], [0, 0.05, -0.12 - o.tail]);
    for (const [sd, s] of SIDES) { k.add('wing' + sd, 'root', [s * 0.07, 0.29, 0.03], [s * 0.08, 0.12, -0.12]); k.add('leg' + sd, 'root', [s * 0.03, 0.11, 0], [s * 0.03, 0.0, 0.01]); }
    const sk = k, B = P('body'), D = P('dark'), Bk = P('flower');
    // الجسم: صدر ملوّن (الحلق للطوقان، والبطن للببغاء) والظهر بلون الجسم
    on(B, sk, 'root'); LP.ico(B, [0, 0.2, 0], [0.072, 0.115, 0.08], det, d => o.bodyCol(d));
    LP.ico(B, [0, 0.285, 0.03], [0.058, 0.06, 0.062], det, d => o.bodyCol([d[0], d[1] * 0.4 + 0.5, d[2]]));
    if (o.under) LP.ico(B, [0, 0.105, -0.055], [0.035, 0.025, 0.035], 0, () => o.under);
    on(B, sk, 'head'); LP.ico(B, [0, 0.335, 0.05], 0.062, det, d => o.headCol(d));
    on(D, sk, 'head');
    for (const s of [1, -1]) {
      if (o.ring) LP.ico(D, [s * 0.048, 0.348, 0.07], [0.012, 0.024, 0.024], 0, () => o.ring);
      if (o.patch) LP.ico(D, [s * 0.044, 0.33, 0.072], [0.016, 0.03, 0.032], 0, () => o.patch);
      LP.ico(D, [s * 0.056, 0.35, 0.072], 0.011, 0, () => RM.c('black'));
    }
    // المنقار: علوي ثابت مع الرأس وسفلي مع الفك
    on(Bk, sk, 'head'); o.beakTop(Bk); on(Bk, sk, 'jaw'); o.beakLow(Bk);
    // الجناحان: ثلاث قطع تتدرج ألوانها حتى الأطراف
    for (const [sd, s] of SIDES) {
      on(B, sk, 'wing' + sd);
      const w = [[s * 0.074, 0.29, 0.03], [s * 0.084, 0.22, -0.02], [s * 0.084, 0.15, -0.08], [s * 0.074, 0.1, -0.15]], R = [0.034, 0.038, 0.026, 0.006];
      for (let i = 0; i < 3; i++) LP.prism(B, w[i], w[i + 1], R[i], R[i + 1], n, o.wing[i], { noCaps: i > 0 && i < 2 });
    }
    // الذيل: ريشات طويلة متدرجة
    on(B, sk, 'tail');
    const tl = [[0, 0.13, -0.07], [0, 0.1, -0.12 - o.tail * 0.35], [0, 0.05, -0.12 - o.tail]];
    for (const off of o.tailFan) { LP.prism(B, V.add(tl[0], [off, 0, 0]), V.add(tl[1], [off * 1.6, 0, 0]), 0.026, 0.02, 4, o.tailCol[0]); LP.prism(B, V.add(tl[1], [off * 1.6, 0, 0]), V.add(tl[2], [off * 2.2, -0.01 * Math.abs(off) * 40, -Math.abs(off) * 2]), 0.02, 0.004, 4, o.tailCol[1]); }
    // الرجلان: قصيرتان بأصابع (اثنان للأمام واثنان للخلف)
    const legC = o.legCol;
    for (const [sd, s] of SIDES) { on(D, sk, 'leg' + sd); LP.prism(D, [s * 0.03, 0.12, 0], [s * 0.03, 0.012, 0.01], 0.011, 0.008, 4, legC);
      for (const [a, l] of [[-0.25, 0.035], [0.25, 0.035], [PI - 0.3, 0.03], [PI + 0.3, 0.03]]) LP.prism(D, [s * 0.03, 0.008, 0.01], [s * 0.03 + sin(a) * l, 0.004, 0.01 + cos(a) * l], 0.005, 0.002, 3, legC); }
    // ---------- الحركات ----------
    const clips = {};
    clips.idle = AA.clip(sk, 4, 30, true, t => { const u = t / 4, tilt = pulse(u, 0.1, 0.18, 0.4, 0.48) - pulse(u, 0.55, 0.63, 0.85, 0.93), look = sin(u * PI * 2);
      return { head: [-4 * Math.abs(look), 30 * look * (1 - Math.abs(tilt)), 28 * tilt], tail: [4 * sin(t * 2), 0, 0], wingL: [0, 0, 3 * Math.max(0, sin(t * 7)) * pulse(u, 0.7, 0.72, 0.78, 0.8)], move: [0, 0.002 * sin(t * 3), 0] }; });
    clips.walk = AA.clip(sk, 0.5, 30, true, t => { const u = t / 0.5, air = Math.max(0, sin(u * PI * 2));
      return { move: [0, 0.045 * air, 0], legL: [-25 * air, 0, 0], legR: [-25 * air, 0, 0], root: [10 * air, 0, 0], head: [-8 * air, 0, 0], tail: [12 * air, 0, 0], wingL: [0, 0, 14 * air], wingR: [0, 0, -14 * air] }; });
    clips.fly = AA.clip(sk, 0.6, 30, true, t => { const ph = t / 0.6 * PI * 2, f = sin(ph);
      return { root: [52, 0, 0], head: [-42, 0, 0], tail: [-8 + 6 * f, 0, 0], legL: [70, 0, 0], legR: [70, 0, 0], wingL: [-30, 0, 75 + 45 * f], wingR: [-30, 0, -75 - 45 * f], move: [0, 0.45 + 0.03 * f, 0] }; });
    o.extra(clips, sk);
    const out = RM.done(id, P, { skeleton: sk.toJSON(), clips, walkSpeed: 0.3, flySpeed: 4, collider: { type: 'capsule', radius: 0.08, height: 0.4, axis: 'y' } });
    return LP.scaleOut(out, p.size * o.scale);
  }

  // ---------- الببغاء (مكاو) ----------
  const MACAW = { scarlet: ['#c8432e', '#e8b440', '#3f6fa8', '#b23a28'], green: ['#5f9a48', '#c8432e', '#3f6fa8', '#4e8a3c'], blue: ['#3f6fa8', '#e8b440', '#2f5a90', '#2f5a90'] };
  RM.def('parrot', { name: 'ببغاء', nameEn: 'Macaw parrot', group: 'wild',
    schema: [sizeKey(), RM.color('color', 'اللون', 'scarlet', [['scarlet', 'أحمر وأصفر وأزرق'], ['green', 'أخضر'], ['blue', 'أزرق وأصفر']])],
    presets: { 'ببغاء أخضر': { color: 'green' }, 'أزرق وأصفر': { color: 'blue' } },
    clips: [['idle', 'وقوف'], ['walk', 'قفز'], ['fly', 'طيران'], ['talk', 'يتكلم']],
    generate: (p, q) => {
      const C = MACAW[p.color] || MACAW.scarlet, main = RM.c(C[0]), mid = RM.c(C[1]), tip = RM.c(C[2]), deep = RM.c(C[3]), blue = p.color === 'blue';
      const ivory = RM.c('#e8dcc8'), beakDark = RM.c('#2a2422');
      return bird('parrot', p, q, { scale: 1.25, tail: 0.3, tailFan: [-0.012, 0, 0.012], jawTip: [0, 0.3, 0.12],
        bodyCol: d => blue ? (d[2] > 0.25 && d[1] < 0.6 ? mid : main) : main,
        headCol: d => blue ? (d[1] > 0.6 ? RM.c('#5f9a48') : main) : (p.color === 'green' && d[1] > 0.5 && d[2] > 0.3 ? mid : main),
        patch: RM.c('#f1ebe0'), wing: blue ? [main, tip, deep] : [main, mid, tip], tailCol: blue ? [main, deep] : [main, p.color === 'green' ? tip : deep], legCol: RM.c('#5a5050'),
        beakTop: Bk => { const top = blue ? beakDark : ivory; LP.prism(Bk, [0, 0.35, 0.09], [0, 0.335, 0.135], 0.028, 0.02, 5, top); LP.prism(Bk, [0, 0.335, 0.135], [0, 0.302, 0.128], 0.02, 0.003, 5, top); },
        beakLow: Bk => LP.prism(Bk, [0, 0.318, 0.09], [0, 0.305, 0.118], 0.02, 0.004, 5, beakDark),
        extra: (clips, sk) => {
          clips.talk = AA.clip(sk, 1.6, 30, true, t => { const u = t / 1.6, op = Math.max(0, sin(u * PI * 8)) * pulse(u, 0.05, 0.1, 0.7, 0.8);
            return { jaw: [28 * op, 0, 0], head: [-8 * op + 4 * sin(u * PI * 2), 10 * sin(u * PI * 2), 8 * sin(u * PI * 4)], root: [-3 * op, 0, 0] }; });
        } });
    } });

  // ---------- الطوقان ----------
  RM.def('toucan', { name: 'طوقان', nameEn: 'Toucan', group: 'wild',
    schema: [sizeKey(), RM.color('beak', 'لون المنقار', 'orange', [['orange', 'برتقالي وأصفر'], ['rainbow', 'ملوّن']])],
    presets: { 'منقار ملوّن': { beak: 'rainbow' }, 'صغير': { size: 0.75 } },
    clips: [['idle', 'وقوف'], ['walk', 'قفز'], ['fly', 'طيران'], ['peck', 'ينقر']],
    generate: (p, q) => {
      const black = RM.c('#262222'), white = RM.c('#f1e6c8'), yel = RM.c('#efc64e'), org = RM.c('#e8803a'), red = RM.c('#c8432e'), grn = RM.c('#6aa04a'), blu = RM.c('#4a8ab8');
      const rb = p.beak === 'rainbow';
      // منقار كبير مقوّس: أربع قطع تصغر للطرف الأسود
      const pts = [[0, 0.345, 0.085], [0, 0.345, 0.15], [0, 0.333, 0.22], [0, 0.318, 0.275], [0, 0.302, 0.3]], R = [0.034, 0.03, 0.022, 0.012, 0.002];
      const cols = rb ? [grn, org, red, black] : [yel, org, org, black];
      return bird('toucan', p, q, { scale: 1, tail: 0.13, tailFan: [-0.01, 0.01], jawTip: [0, 0.3, 0.28],
        bodyCol: d => d[2] > 0.35 && d[1] > 0.0 ? white : black, headCol: d => d[2] > 0.2 && d[1] < 0.1 ? white : black,
        ring: blu, under: red, wing: [black, black, dk(black, 0.1)], tailCol: [black, black], legCol: RM.c('#4a6a8a'),
        beakTop: Bk => { for (let i = 0; i < 4; i++) LP.prism(Bk, V.add(pts[i], [0, 0.006, 0]), V.add(pts[i + 1], [0, 0.006, 0]), R[i] * 0.85, R[i + 1] * 0.85, 6, cols[i], { noCaps: i > 0 && i < 3 }); if (!rb) LP.prism(Bk, [0, 0.36, 0.088], [0, 0.35, 0.2], 0.012, 0.006, 4, red); },
        beakLow: Bk => { for (let i = 0; i < 4; i++) LP.prism(Bk, V.add(pts[i], [0, -0.016, 0]), V.add(pts[i + 1], [0, -0.012, -0.004]), R[i] * 0.6, R[i + 1] * 0.6, 5, cols[i], { noCaps: i > 0 && i < 3 }); },
        extra: (clips, sk) => {
          clips.peck = AA.clip(sk, 1.4, 30, true, t => { const u = t / 1.4, pk = Math.max(0, sin(u * PI * 4)) * pulse(u, 0, 0.1, 0.8, 0.95);
            return { root: [30 * pulse(u, 0, 0.12, 0.85, 1), 0, 0], head: [55 * pk, 0, 0], jaw: [12 * pk, 0, 0], tail: [-15 * pulse(u, 0, 0.12, 0.85, 1), 0, 0] }; });
        } });
    } });

  // ================= 4) الضفدع =================
  // يُبنى بوحدة = طول الجسم تقريباً، ثم يُصغَّر لمقاسه الحقيقي بالمتر. وضع الراحة: قاعد على رجليه المطويتين.
  const FROG = { green: ['#6c9a3e', '#e3cf6a', '#4d7030', '#2a2422'], red: ['#d24a32', '#e8a070', '#2a2422', '#2a2422'], blue: ['#3f78b8', '#6f9ad0', '#1f2a3a', '#2a2422'] };
  RM.def('frog', { name: 'ضفدع', nameEn: 'Frog', group: 'wild',
    schema: [{ key: 'size', label: 'الطول', min: 0.04, max: 0.6, step: 0.01, def: 0.08, unit: 'م' }, RM.color('color', 'اللون', 'green', [['green', 'أخضر'], ['red', 'أحمر سام'], ['blue', 'أزرق سام']])],
    presets: { 'ضفدع سام أحمر': { color: 'red', size: 0.05 }, 'ضفدع عملاق': { size: 0.5 } },
    clips: [['idle', 'وقوف'], ['walk', 'قفز'], ['croak', 'نقيق']],
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), C = FROG[p.color] || FROG.green, c0 = RM.c(C[0]), belly = RM.c(C[1]), spot = RM.c(C[2]), det = q === 'low' ? 0 : 1, n = RM.sides(q, 6);
      const k = new AA.Skeleton();
      k.add('root', null, [0, 0.3, -0.25], [0, 0.36, 0.2]);
      k.add('head', 'root', [0, 0.36, 0.15], [0, 0.42, 0.6]);
      k.add('throat', 'head', [0, 0.3, 0.25], [0, 0.18, 0.42]);
      const J = s => ({ sh: [s * 0.24, 0.3, 0.3], el: [s * 0.3, 0.16, 0.4], hd: [s * 0.3, 0.02, 0.46], hp: [s * 0.24, 0.28, -0.22], kn: [s * 0.46, 0.22, 0.08], an: [s * 0.42, 0.06, -0.3], ft: [s * 0.44, 0.02, 0.05] });
      for (const [sd, s] of SIDES) { const j = J(s); k.add('arm' + sd, 'root', j.sh, j.el); k.add('fore' + sd, 'arm' + sd, j.el, j.hd);
        k.add('thigh' + sd, 'root', j.hp, j.kn); k.add('shin' + sd, 'thigh' + sd, j.kn, j.an); k.add('foot' + sd, 'shin' + sd, j.an, j.ft); }
      const sk = k, B = P('body'), D = P('dark'), E = P('eyes');
      // الجسم والرأس العريض المسطح، وبقع على الظهر
      const back = d => d[1] < -0.25 ? belly : (d[1] > 0.3 && sin(d[0] * 9) * sin(d[2] * 7 + 0.5) > 0.35 ? spot : c0);
      RM.auto(B, sk, ['root', 'head'], 4);
      LP.ico(B, [0, 0.3, -0.05], [0.33, 0.24, 0.38], det, back, { shape: d => [d[0], d[1] * (d[1] < 0 ? 0.7 : 1), d[2]] });
      on(B, sk, 'head'); LP.ico(B, [0, 0.38, 0.3], [0.34, 0.18, 0.3], det, back, { shape: d => [d[0] * (d[2] > 0.3 ? 0.9 : 1), d[1], d[2]] });
      // عيون بارزة فوق الرأس
      on(E, sk, 'head'); for (const s of [1, -1]) { LP.ico(E, [s * 0.2, 0.52, 0.34], 0.11, det, () => c0); LP.ico(E, [s * 0.25, 0.56, 0.4], [0.06, 0.07, 0.06], 0, () => p.color === 'green' ? RM.c('#d8a23a') : RM.c('black')); }
      on(D, sk, 'head'); for (const s of [1, -1]) LP.ico(D, [s * 0.285, 0.575, 0.43], [0.02, 0.04, 0.03], 0, () => RM.c('black'));
      LP.prism(D, [-0.25, 0.32, 0.5], [0.25, 0.32, 0.5], 0.008, 0.008, 3, dk(c0, 0.45));
      // كيس الحلق ينتفخ بدوران عظمته للأسفل
      on(B, sk, 'throat'); LP.ico(B, [0, 0.25, 0.4], [0.18, 0.09, 0.14], det, () => lt(belly, 0.15));
      // الأطراف: يدان قصيرتان ورجلان طويلتان مطويتان بأصابع
      for (const [sd, s] of SIDES) { const j = J(s);
        on(B, sk, 'arm' + sd); LP.prism(B, j.sh, j.el, 0.06, 0.045, n, c0);
        on(B, sk, 'fore' + sd); LP.prism(B, j.el, j.hd, 0.045, 0.035, n, c0); for (const a of [-0.6, 0, 0.6]) LP.prism(B, j.hd, V.add(j.hd, [s * sin(a + 0.3) * 0.1, -0.01, cos(a + 0.3) * 0.1]), 0.02, 0.012, 3, c0);
        on(B, sk, 'thigh' + sd); LP.prism(B, j.hp, j.kn, 0.11, 0.07, n, c0);
        on(B, sk, 'shin' + sd); LP.prism(B, j.kn, j.an, 0.07, 0.045, n, p.color === 'green' ? c0 : spot);
        on(B, sk, 'foot' + sd); LP.prism(B, j.an, j.ft, 0.045, 0.03, n, p.color === 'green' ? c0 : spot);
        for (const a of [-0.5, -0.15, 0.2, 0.55]) LP.prism(B, j.ft, V.add(j.ft, [s * sin(a + 0.2) * 0.14, -0.012, cos(a + 0.2) * 0.14]), 0.022, 0.012, 3, p.color === 'green' ? c0 : spot); }
      // ---------- الحركات ----------
      const clips = {};
      clips.idle = AA.clip(sk, 2.4, 30, true, t => { const u = t / 2.4, th = Math.max(0, sin(u * PI * 6)), bl = pulse(u, 0.7, 0.72, 0.76, 0.78);
        return { throat: [14 * th, 0, 0], root: [-1.5 * th, 0, 0], head: [-3 * bl + 4 * sin(u * PI * 2) * 0, 6 * sin(u * PI * 2), 0] }; });
      clips.croak = AA.clip(sk, 1.6, 30, true, t => { const u = t / 1.6, c = pulse(u, 0.05, 0.25, 0.45, 0.6) + pulse(u, 0.6, 0.72, 0.85, 0.98);
        return { throat: [38 * c, 0, 0], head: [-12 * c, 0, 0], root: [-6 * c, 0, 0], armL: [-8 * c, 0, 0], armR: [-8 * c, 0, 0] }; });
      // قفزة: انطلاق بمد الرجلين، طيران قصير للأمام، ثم هبوط ورجوع الجسم لنقطة البداية أثناء التحفّز
      clips.walk = AA.clip(sk, 0.9, 30, true, t => { const u = t / 0.9, air = pulse(u, 0.15, 0.3, 0.55, 0.7), arc = u > 0.15 && u < 0.7 ? sin((u - 0.15) / 0.55 * PI) : 0, crouch = pulse(u, 0, 0.12, 0.15, 0.2) + pulse(u, 0.65, 0.72, 0.8, 1) * 0.6;
        const z = u < 0.7 ? AA.smooth(0.15, 0.7, u) : 1 - AA.smooth(0.72, 1, u);
        return { move: [0, 0.6 * arc - 0.04 * crouch, 0.6 * z], root: [-8 * air + 6 * crouch, 0, 0], head: [10 * air, 0, 0],
          thighL: [105 * air, 0, -10 * air], thighR: [105 * air, 0, 10 * air], shinL: [-60 * air, 0, 0], shinR: [-60 * air, 0, 0], footL: [40 * air, 0, 0], footR: [40 * air, 0, 0],
          armL: [-40 * air, 0, 0], armR: [-40 * air, 0, 0], foreL: [20 * air, 0, 0], foreR: [20 * air, 0, 0] }; });
      const out = RM.done('frog', P, { skeleton: sk.toJSON(), clips, walkSpeed: 1.0, collider: { type: 'box', size: [0.8, 0.6, 1.1], center: [0, 0.3, 0.05] } });
      return LP.scaleOut(out, p.size);
    } });
})(typeof window !== 'undefined' ? window : globalThis);

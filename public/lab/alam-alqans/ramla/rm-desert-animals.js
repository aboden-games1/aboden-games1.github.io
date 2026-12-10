// Aboden Assets — ramla/rm-desert-animals.js — حيوانات الصحراء والمرج بأسلوب «رملة ومرج»
// أرنب بري، دجاجة، ضب، قطا، ثعبان (ومعه الأصلة للأدغال)، عقرب — كلها بهيكل عظمي وحركات، وأوجه مسطحة وألوان دافئة.
// الأمام = +Z، الأصل على الأرض تحت منتصف الجسم، المقاسات حقيقية بالمتر ثم تُكبَّر بمعامل الحجم (LP.scaleOut).
(function (g) {
  'use strict';
  const AA = g.AA, RM = AA.ramla, LP = AA.lp, V = AA.v, mixc = AA.mixc, lerp = AA.lerp;
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, on = RM.on;
  const pulse = (u, a, b, c, d) => AA.smooth(a, b, u) * (1 - AA.smooth(c, d, u));
  const sizeKey = (def, min, max) => ({ key: 'size', label: 'الحجم', min: min || 0.6, max: max || 1.6, step: 0.05, def: def || 1, pct: true });
  const EYES = [['#d8a23a', 'ذهبي'], ['#2a2a2d', 'أسود']];

  // ---------- جناح طائر مسطح بوجهين (يستعمله القطا وطيور rm-arabia-animals.js) ----------
  // يُبنى مفروداً (الامتداد للخارج، الوتر للأمام والخلف) ثم يُطوى على الظهر: الامتداد يصير للخلف والحافة الأمامية للخارج.
  // للفرد في الحركة: عظمة wing حول Y (‎-90 لليسار، ‎+90 لليمين)، وعظمة hand حول X لتأخر الطرف، ورفرفة العظمة الأب (flap) حول Z.
  // o = { s, S (الكتف), span, hand (0..1), n, cIn, cTip, taper, sweep, droop, top, under, tip, tipFrom, bar }
  RM.birdWing = function (B, sk, wingBone, handBone, o) {
    const N = o.n || 6, s = o.s, S0 = o.S, wid = sk.id(wingBone), hid = sk.id(handBone), dr = o.droop || 0;
    const fold = (d, z, tr) => [S0[0] + s * z, S0[1] - dr * (z - tr), S0[2] - d];
    const st = [];
    for (let i = 0; i <= N; i++) { const u = i / N, ch = lerp(o.cIn, o.cTip, Math.pow(u, o.taper || 1.2)), z0 = -(o.sweep || 0) * u * u; st.push({ u, d: u * o.span, lead: z0 + 0.3 * ch, trail: z0 - 0.7 * ch }); }
    for (let i = 0; i < N; i++) {
      const a = st[i], b = st[i + 1], um = (a.u + b.u) / 2;
      const P4 = [fold(a.d, a.lead, a.trail), fold(b.d, b.lead, b.trail), fold(b.d, b.trail, b.trail), fold(a.d, a.trail, a.trail)], W4 = [a, b, b, a].map(t => t.u <= o.hand + 1e-6 ? wid : hid);
      const top = um > (o.tipFrom || 2) ? o.tip : (o.bar && i % 2 ? o.bar : o.top), und = um > (o.tipFrom || 2) ? mixc(o.under, o.tip, 0.45) : o.under;
      const nn = V.cross(V.sub(P4[1], P4[0]), V.sub(P4[2], P4[0])), ord = nn[1] < 0 ? [0, 3, 2, 1] : [0, 1, 2, 3];
      const vt = ord.map(k => { B.setSkin([[W4[k], 1]]); return B.v(P4[k], top); }); B.t(vt[0], vt[1], vt[2]); B.t(vt[0], vt[2], vt[3]);
      const vu = ord.map(k => { B.setSkin([[W4[k], 1]]); return B.v(P4[k], und); }); B.t(vu[0], vu[2], vu[1]); B.t(vu[0], vu[3], vu[2]);
    }
  };

  // ================= 1) الأرنب البري =================
  const HARE = { brown: ['#8b6a52', '#7a5a45', '#b49478'], sand: ['#b08a62', '#9a7652', '#d2b48e'], grey: ['#857a70', '#6f655c', '#b0a596'] };
  RM.def('hare', { name: 'أرنب بري', nameEn: 'Hare', group: 'desert',
    schema: [sizeKey(), RM.color('coat', 'اللون', 'brown', [['brown', 'بني'], ['sand', 'رملي'], ['grey', 'رمادي']])],
    presets: { 'رملي': { coat: 'sand' }, 'صغير': { size: 0.7, coat: 'grey' } },
    clips: [['idle', 'وقوف'], ['walk', 'قفز'], ['alert', 'منتبه'], ['run', 'ركض']],
    generate: (p, q) => {
      const P = RM.parts(), C = HARE[p.coat] || HARE.brown, c0 = RM.c(C[0]), cEar = RM.c(C[1]), belly = RM.c(C[2]), n = RM.sides(q, 6), det = q === 'low' ? 0 : 1;
      const k = new AA.Skeleton();
      k.add('root', null, [0, 0.17, 0.02], [0, 0.19, 0.12]);
      k.add('hips', 'root', [0, 0.17, 0.02], [0, 0.15, -0.12]);
      k.add('head', 'root', [0, 0.24, 0.12], [0, 0.28, 0.24]);
      for (const [sd, s] of [['L', 1], ['R', -1]]) {
        k.add('ear' + sd, 'head', [s * 0.03, 0.31, 0.17], [s * 0.045, 0.45, 0.13]);
        k.add('legF' + sd, 'root', [s * 0.045, 0.14, 0.11], [s * 0.045, 0.01, 0.13]);
        k.add('legB' + sd, 'hips', [s * 0.065, 0.15, -0.06], [s * 0.07, 0.04, -0.12]);
        k.add('footB' + sd, 'legB' + sd, [s * 0.07, 0.04, -0.12], [s * 0.07, 0.01, 0.0]);
      }
      k.add('tail', 'hips', [0, 0.19, -0.15], [0, 0.21, -0.2]);
      const sk = k, B = P('fur'), D = P('dark'), W = P('body');
      RM.auto(B, sk, ['root', 'hips'], 4);
      LP.ico(B, [0, 0.17, -0.02], [0.1, 0.1, 0.16], det, d => d[1] < -0.45 ? belly : c0);
      on(B, sk, 'root'); LP.ico(B, [0, 0.185, 0.09], [0.08, 0.085, 0.09], det, d => d[1] < -0.4 ? belly : c0);
      on(B, sk, 'head'); LP.ico(B, [0, 0.27, 0.2], [0.058, 0.058, 0.08], det, d => d[1] < -0.5 ? belly : c0);
      on(D, sk, 'head'); LP.ico(D, [0, 0.265, 0.278], 0.012, 0, () => RM.c('#4a3434'));
      for (const s of [1, -1]) LP.ico(D, [s * 0.044, 0.288, 0.222], 0.013, 0, () => RM.c('black'));
      for (const [sd, s] of [['L', 1], ['R', -1]]) {
        on(B, sk, 'ear' + sd); LP.prism(B, [s * 0.03, 0.305, 0.17], [s * 0.045, 0.43, 0.135], 0.022, 0.014, 4, cEar, { sx: 0.5 });
        on(D, sk, 'ear' + sd); LP.prism(D, [s * 0.045, 0.43, 0.135], [s * 0.047, 0.455, 0.128], 0.014, 0.003, 4, RM.c('#3a2c26'), { sx: 0.5 });
        on(B, sk, 'legF' + sd); LP.prism(B, [s * 0.045, 0.14, 0.11], [s * 0.045, 0.015, 0.13], 0.017, 0.014, 5, c0); LP.ico(B, [s * 0.045, 0.012, 0.14], [0.018, 0.012, 0.024], 0, () => belly);
        on(B, sk, 'legB' + sd); LP.ico(B, [s * 0.066, 0.115, -0.07], [0.048, 0.072, 0.085], 0, d => d[1] < -0.4 ? belly : c0);
        on(B, sk, 'footB' + sd); LP.prism(B, [s * 0.07, 0.04, -0.12], [s * 0.07, 0.014, 0.0], 0.026, 0.016, 5, c0);
      }
      on(W, sk, 'tail'); LP.ico(W, [0, 0.195, -0.175], 0.035, 0, () => RM.c('white'));
      const clips = {};
      clips.idle = AA.clip(sk, 3, 30, true, t => { const u = t / 3, sn = pulse(u, 0.1, 0.15, 0.4, 0.45) * sin(t * 40), tw = pulse(u, 0.6, 0.63, 0.7, 0.73);
        return { head: [3 * sn - 4 * pulse(u, 0.45, 0.55, 0.85, 0.95), 0, 0], earL: [-6 * tw, 0, 10 * tw], earR: [0, 0, -4 * sin(t * 2)], root: [1.5 * sin(u * PI * 4), 0, 0], move: [0, 0.002 * sin(u * PI * 4), 0] }; });
      clips.walk = AA.clip(sk, 0.5, 30, true, t => { const u = t / 0.5, ph = u * PI * 2, air = Math.max(0, sin(ph));
        return { move: [0, 0.07 * air, 0], root: [-8 * cos(ph), 0, 0], hips: [6 * cos(ph), 0, 0], legBL: [35 * sin(ph + 0.6), 0, 0], legBR: [35 * sin(ph + 0.7), 0, 0], footBL: [-20 * Math.max(0, sin(ph + 0.6)), 0, 0], footBR: [-20 * Math.max(0, sin(ph + 0.7)), 0, 0],
          legFL: [-30 * sin(ph + 1.8), 0, 0], legFR: [-30 * sin(ph + 1.9), 0, 0], earL: [-25, 0, 6], earR: [-25, 0, -6], head: [6 * cos(ph), 0, 0] }; });
      clips.alert = AA.clip(sk, 2.5, 30, true, t => { const u = t / 2.5, w = pulse(u, 0, 0.2, 0.85, 1), lk = sin(u * PI * 2);
        return { root: [-28 * w, 0, 0], hips: [24 * w, 0, 0], legFL: [30 * w, 0, 4 * w], legFR: [30 * w, 0, -4 * w], head: [22 * w, 25 * lk * w, 0], earL: [10 * w, 0, -4 * w], earR: [10 * w, 0, 4 * w], move: [0, 0.015 * w, 0] }; });
      // الركض: عدو بقفزات طويلة، الجسم يتمدد وينطوي، والأذنان مسطحتان للخلف
      clips.run = AA.clip(sk, 0.34, 30, true, t => { const u = t / 0.34, ph = u * PI * 2, air = Math.max(0, sin(ph)), st = sin(ph);
        return { move: [0, 0.11 * air - 0.01, 0], root: [-12 * cos(ph), 0, 0], hips: [14 * cos(ph), 0, 0], legBL: [-55 * st, 0, 0], legBR: [-55 * sin(ph + 0.25), 0, 0], footBL: [-35 * Math.max(0, cos(ph)), 0, 0], footBR: [-35 * Math.max(0, cos(ph + 0.25)), 0, 0],
          legFL: [55 * st, 0, 0], legFR: [55 * sin(ph + 0.3), 0, 0], earL: [-70, 0, 4], earR: [-70, 0, -4], head: [-10 + 5 * cos(ph), 0, 0], tail: [20, 0, 0] }; });
      const out = RM.done('hare', P, { skeleton: sk.toJSON(), clips, walkSpeed: 1.3, runSpeed: 11, collider: { type: 'capsule', radius: 0.1, height: 0.42, axis: 'z' } });
      return LP.scaleOut(out, p.size);
    } });

  // ================= 2) الدجاجة =================
  const HEN = { rust: ['#9b4a2a', '#8a3f24', '#a55233', '#6e2f1c'], white: ['#e8e0d2', '#d6ccbc', '#efe8dc', '#cfc4b2'], black: ['#2f2a2a', '#3b3433', '#2f2a2a', '#1f1c1c'] };
  RM.def('hen', { name: 'دجاجة', nameEn: 'Hen', group: 'desert',
    schema: [sizeKey(), RM.color('color', 'اللون', 'rust', [['rust', 'حمراء'], ['white', 'بيضاء'], ['black', 'سوداء']])],
    presets: { 'بيضاء': { color: 'white' }, 'سوداء': { color: 'black', size: 0.9 } },
    clips: [['idle', 'وقوف'], ['walk', 'مشي'], ['peck', 'تنقر'], ['flap', 'ترفرف']],
    generate: (p, q) => {
      const P = RM.parts(), C = HEN[p.color] || HEN.rust, body = RM.c(C[0]), wing = RM.c(C[1]), headC = RM.c(C[2]), tailC = RM.c(C[3]), det = q === 'low' ? 0 : 1;
      const red = RM.c('red'), beak = RM.c('#d8a24a'), legC = RM.c('#c08040');
      const k = new AA.Skeleton();
      k.add('root', null, [0, 0.25, 0], [0, 0.25, 0.1]);
      k.add('neck', 'root', [0, 0.31, 0.08], [0, 0.41, 0.13]);
      k.add('head', 'neck', [0, 0.41, 0.13], [0, 0.42, 0.22]);
      k.add('tail', 'root', [0, 0.3, -0.12], [0, 0.42, -0.24]);
      for (const [sd, s] of [['L', 1], ['R', -1]]) { k.add('wing' + sd, 'root', [s * 0.11, 0.31, 0.05], [s * 0.12, 0.25, -0.12]); k.add('leg' + sd, 'root', [s * 0.05, 0.16, 0], [s * 0.05, 0.0, 0.01]); }
      const sk = k, B = P('body'), D = P('dark'), Y = P('flower');
      on(B, sk, 'root'); LP.ico(B, [0, 0.26, -0.01], [0.12, 0.12, 0.16], det, d => d[1] < -0.5 ? mixc(body, [1, 1, 1], 0.12) : body);
      RM.auto(B, sk, ['root', 'neck'], 4); LP.prism(B, [0, 0.29, 0.07], [0, 0.41, 0.13], 0.06, 0.045, 6, headC);
      on(B, sk, 'head'); LP.ico(B, [0, 0.43, 0.14], 0.055, det, () => headC);
      on(B, sk, 'tail'); for (const s of [1, 0, -1]) LP.prism(B, [s * 0.02, 0.3, -0.11], [s * 0.035, 0.44, -0.22], 0.045, 0.01, 4, tailC, { rot: s * 0.4 });
      for (const [sd, s] of [['L', 1], ['R', -1]]) { on(B, sk, 'wing' + sd); LP.ico(B, [s * 0.112, 0.27, -0.01], [0.03, 0.08, 0.12], 0, () => wing); }
      on(Y, sk, 'head'); LP.prism(Y, [0, 0.43, 0.185], [0, 0.424, 0.232], 0.017, 0.001, 4, beak);
      for (let i = 0; i < 3; i++) LP.ico(Y, [0, 0.482 - Math.abs(i - 1) * 0.008, 0.115 + i * 0.025], 0.016, 0, () => red);
      LP.ico(Y, [0, 0.393, 0.178], [0.012, 0.02, 0.012], 0, () => red);
      on(D, sk, 'head'); for (const s of [1, -1]) LP.ico(D, [s * 0.042, 0.445, 0.16], 0.011, 0, () => RM.c('black'));
      for (const [sd, s] of [['L', 1], ['R', -1]]) {
        on(Y, sk, 'leg' + sd); LP.prism(Y, [s * 0.05, 0.17, 0], [s * 0.05, 0.012, 0.01], 0.011, 0.009, 4, legC);
        for (const a of [-0.5, 0, 0.5]) LP.prism(Y, [s * 0.05, 0.01, 0.01], [s * 0.05 + sin(a) * 0.05, 0.004, 0.01 + cos(a) * 0.05], 0.006, 0.003, 3, legC);
      }
      const clips = {};
      clips.idle = AA.clip(sk, 4, 30, true, t => { const look = Math.round(sin(t * 1.3) * 2) / 2, tilt = Math.round(sin(t * 0.9 + 1) * 2) / 2;
        return { neck: [-4, 25 * look, 0], head: [0, 0, 15 * tilt], tail: [3 * sin(t * 2), 0, 0], move: [0, 0.002 * sin(t * 3), 0] }; });
      clips.walk = AA.clip(sk, 0.8, 30, true, t => { const ph = t / 0.8 * PI * 2, b = sin(ph * 2);
        return { legL: [30 * sin(ph), 0, 0], legR: [-30 * sin(ph), 0, 0], neck: [12 * b, 0, 0], head: [-12 * b, 0, 0], root: [0, 0, 5 * sin(ph)], tail: [4 * b, 0, 0], move: [0, 0.012 * Math.abs(sin(ph)), 0] }; });
      clips.peck = AA.clip(sk, 1.2, 30, true, t => { const u = t / 1.2, pk = Math.max(0, sin(u * PI * 4)) * pulse(u, 0, 0.1, 0.8, 0.95);
        return { root: [12 * pulse(u, 0, 0.1, 0.85, 1), 0, 0], neck: [75 * pk + 15, 0, 0], head: [-25 * pk, 0, 0], tail: [-6, 0, 0] }; });
      clips.flap = AA.clip(sk, 1, 30, true, t => { const u = t / 1, f = Math.abs(sin(u * PI * 6)) * pulse(u, 0, 0.1, 0.8, 1);
        return { wingL: [0, 0, 70 * f], wingR: [0, 0, -70 * f], neck: [-15 * f, 0, 0], root: [-10 * f, 0, 0], tail: [-10 * f, 0, 0], move: [0, 0.04 * f, 0] }; });
      const out = RM.done('hen', P, { skeleton: sk.toJSON(), clips, walkSpeed: 0.35, collider: { type: 'capsule', radius: 0.13, height: 0.45, axis: 'y' } });
      return LP.scaleOut(out, p.size);
    } });

  // ================= 3) الضب =================
  const DHUB = { sand: ['#8e6a44', '#6e5034', '#c8a878'], olive: ['#7f7a4a', '#5f5a34', '#b8b07a'], yellow: ['#b8964a', '#8a6a30', '#e0c88a'] };
  RM.def('lizard', { name: 'ضب', nameEn: 'Spiny-tailed lizard (dhub)', group: 'desert',
    schema: [sizeKey(1, 0.5, 2), RM.color('color', 'اللون', 'sand', [['sand', 'رملي'], ['olive', 'زيتي'], ['yellow', 'أصفر']])],
    presets: { 'أصفر': { color: 'yellow' }, 'كبير': { size: 1.6, color: 'olive' } },
    clips: [['idle', 'وقوف'], ['walk', 'مشي'], ['run', 'ركض']],
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), C = DHUB[p.color] || DHUB.sand, c0 = RM.c(C[0]), spot = RM.c(C[1]), belly = RM.c(C[2]), det = q === 'low' ? 0 : 1, n = RM.sides(q, 6);
      const Y0 = 0.045, k = new AA.Skeleton();
      k.add('root', null, [0, Y0, 0], [0, Y0, 0.1]);
      k.add('head', 'root', [0, Y0 + 0.005, 0.1], [0, Y0 + 0.005, 0.2]);
      k.add('hips', 'root', [0, Y0, 0], [0, Y0 - 0.005, -0.07]);
      const tz = [-0.07, -0.14, -0.21, -0.28, -0.35];
      for (let i = 0; i < 4; i++) k.add('t' + i, i ? 't' + (i - 1) : 'hips', [0, Y0 - 0.005 - i * 0.006, tz[i]], [0, Y0 - 0.011 - i * 0.006, tz[i + 1]]);
      const LEG = (s, z) => ({ hip: [s * 0.05, Y0, z], el: [s * 0.1, Y0 + 0.008, z + 0.01], ft: [s * 0.115, 0.004, z + 0.035] });
      for (const [sd, s] of [['L', 1], ['R', -1]]) { const f = LEG(s, 0.07), b = LEG(s, -0.05); k.add('legF' + sd, 'root', f.hip, f.ft); k.add('legB' + sd, 'hips', b.hip, b.ft); }
      const sk = k, B = P('body'), D = P('dark');
      // جسم عريض مفلطح بنقاط داكنة على الظهر
      RM.auto(B, sk, ['root', 'hips'], 4);
      LP.ico(B, [0, Y0, 0], [0.065, 0.034, 0.11], det, d => d[1] < -0.3 ? belly : (d[1] > 0.45 && sin(d[0] * 11 + 1) * sin(d[2] * 9) > 0.25 ? spot : c0));
      on(B, sk, 'head'); LP.ico(B, [0, Y0 + 0.006, 0.14], [0.045, 0.031, 0.055], det, d => d[1] < -0.3 ? belly : c0, { shape: d => [d[0] * (d[2] > 0.3 ? 0.85 : 1), d[1], d[2]] });
      on(D, sk, 'head'); for (const s of [1, -1]) LP.ico(D, [s * 0.034, Y0 + 0.017, 0.157], 0.008, 0, () => RM.c('black'));
      // ذيل غليظ بحلقات شوكية
      const tb = ['hips', 't0', 't1', 't2', 't3'], rings = q === 'low' ? 6 : 9;
      for (let i = 0; i < rings; i++) {
        const u0 = i / rings, u1 = (i + 1) / rings, z0 = lerp(-0.06, -0.35, u0), z1 = lerp(-0.06, -0.35, u1), r0 = lerp(0.034, 0.006, u0), r1 = lerp(0.034, 0.006, u1), y0 = Y0 - u0 * 0.025, y1 = Y0 - u1 * 0.025;
        RM.auto(B, sk, tb, 4); LP.prism(B, [0, y0, z0], [0, y1, z1], r0, r1, n, i % 2 ? spot : c0, { sx: 1.25, noCaps: i > 0 && i < rings - 1 });
        D.skinFn = B.skinFn;
        if (i < rings - 2) for (const a of [-1.1, -0.4, 0.4, 1.1]) { const zz = lerp(z0, z1, 0.4), yy = lerp(y0, y1, 0.4), r = lerp(r0, r1, 0.4); LP.prism(D, [sin(a) * r * 1.1, yy + cos(a) * r * 0.85, zz], [sin(a) * r * 1.6, yy + cos(a) * r * 1.35, zz - 0.006], r * 0.18, 0.0005, 3, mixc(spot, [0, 0, 0], 0.2)); }
      }
      // أرجل قصيرة بمخالب
      for (const [sd, s] of [['L', 1], ['R', -1]]) for (const [bn, z] of [['legF', 0.07], ['legB', -0.05]]) {
        const l = LEG(s, z); on(B, sk, bn + sd); LP.prism(B, l.hip, l.el, 0.014, 0.011, 4, c0); LP.prism(B, l.el, l.ft, 0.011, 0.008, 4, c0);
        on(D, sk, bn + sd); for (const a of [-0.4, 0, 0.4]) LP.prism(D, l.ft, V.add(l.ft, [s * sin(a + 0.6) * 0.022, -0.002, cos(a + 0.6) * 0.022]), 0.004, 0.001, 3, spot);
      }
      const legs = (ph, A, L) => { const o = {}; for (const [sd, s] of [['L', 1], ['R', -1]]) for (const [bn, off] of [['legF', s > 0 ? 0 : PI], ['legB', s > 0 ? PI : 0]]) { const w = ph + off; o[bn + sd] = [0, s * A * sin(w), s * L * Math.max(0, -cos(w))]; } return o; };
      const tailWave = (ph, a) => { const o = {}; ['t0', 't1', 't2', 't3'].forEach((b, i) => { o[b] = [0, a * sin(ph - (i + 1) * 0.9), 0]; }); return o; };
      const clips = {};
      clips.idle = AA.clip(sk, 4, 30, true, t => { const u = t / 4, pu = Math.max(0, sin(u * PI * 6)) * pulse(u, 0.05, 0.1, 0.5, 0.55);
        return Object.assign(tailWave(u * PI * 2, 5), { move: [0, 0.014 * pu, 0], legFL: [0, 0, -22 * pu], legFR: [0, 0, 22 * pu], head: [-10 * pu + 4 * pulse(u, 0.6, 0.65, 0.85, 0.9), 15 * pulse(u, 0.6, 0.65, 0.85, 0.9), 0], root: [-6 * pu, 0, 0] }); });
      clips.walk = AA.clip(sk, 0.8, 30, true, t => { const ph = t / 0.8 * PI * 2;
        return Object.assign(legs(ph, 30, 18), tailWave(ph, 14), { root: [0, 10 * sin(ph), 0], hips: [0, -14 * sin(ph), 0], head: [0, -8 * sin(ph), 0] }); });
      clips.run = AA.clip(sk, 0.36, 30, true, t => { const ph = t / 0.36 * PI * 2;
        return Object.assign(legs(ph, 42, 28), tailWave(ph, 18), { root: [-4, 14 * sin(ph), 0], hips: [0, -18 * sin(ph), 0], head: [6, -10 * sin(ph), 0], t0: [-8, 18 * sin(ph - 0.9), 0], move: [0, 0.01, 0] }); });
      const out = RM.done('lizard', P, { skeleton: sk.toJSON(), clips, walkSpeed: 0.4, runSpeed: 1.6, collider: { type: 'capsule', radius: 0.05, height: 0.5, axis: 'z' } });
      return LP.scaleOut(out, p.size);
    } });

  // ================= 4) القطا =================
  const GROUSE = { grey: ['#666a74', '#5a5d66', '#e8e2d8', '#4e5058'], sand: ['#c7a56e', '#b08e5c', '#efe2c4', '#6b5038'] };
  RM.def('grouse', { name: 'قطا', nameEn: 'Sandgrouse', group: 'desert',
    schema: [sizeKey(), RM.color('color', 'الريش', 'grey', [['grey', 'رمادي منقّط'], ['sand', 'رملي']])],
    presets: { 'رملي': { color: 'sand' } },
    clips: [['idle', 'وقوف'], ['walk', 'مشي'], ['peck', 'ينقر'], ['flap', 'يرفرف'], ['run', 'ركض'], ['fly', 'طيران']],
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), C = GROUSE[p.color] || GROUSE.grey, body = RM.c(C[0]), wing = RM.c(C[1]), dot = RM.c(C[2]), belly = RM.c(C[3]), det = q === 'low' ? 0 : 1;
      const k = new AA.Skeleton();
      k.add('root', null, [0, 0.12, 0], [0, 0.12, 0.08]);
      k.add('head', 'root', [0, 0.15, 0.07], [0, 0.2, 0.12]);
      k.add('tail', 'root', [0, 0.13, -0.08], [0, 0.125, -0.19]);
      const SH = s => [s * 0.04, 0.178, 0.045], SPAN = 0.24, HAND = 0.5; // كتف الجناح وطوله
      for (const [sd, s] of [['L', 1], ['R', -1]]) { const S0 = SH(s); k.add('flap' + sd, 'root', S0, [S0[0] + s * 0.01, S0[1], S0[2]]); k.add('wing' + sd, 'flap' + sd, S0, [S0[0], S0[1], S0[2] - SPAN * HAND]); k.add('hand' + sd, 'wing' + sd, [S0[0], S0[1], S0[2] - SPAN * HAND], [S0[0], S0[1], S0[2] - SPAN]); k.add('leg' + sd, 'root', [s * 0.03, 0.07, 0], [s * 0.03, 0, 0.01]); }
      const sk = k, B = P('body'), D = P('dark'), Y = P('flower');
      on(B, sk, 'root'); LP.ico(B, [0, 0.12, 0], [0.075, 0.065, 0.11], det, d => d[1] < -0.5 ? belly : body);
      on(B, sk, 'head'); LP.ico(B, [0, 0.185, 0.1], 0.04, det, d => d[2] > 0.5 && d[1] < 0 ? mixc(body, [0.85, 0.6, 0.3], 0.35) : body);
      on(B, sk, 'tail'); LP.prism(B, [0, 0.13, -0.09], [0, 0.125, -0.2], 0.026, 0.002, 4, wing, { sx: 1.6 });
      for (const [sd, s] of [['L', 1], ['R', -1]]) RM.birdWing(B, sk, 'wing' + sd, 'hand' + sd, { s, S: SH(s), span: SPAN, hand: HAND, n: q === 'low' ? 4 : 6, cIn: 0.085, cTip: 0.02, sweep: 0.05, droop: 0.3, top: wing, under: belly, tip: mixc(wing, [0, 0, 0], 0.3), tipFrom: 0.7, bar: dot });
      on(Y, sk, 'head'); LP.prism(Y, [0, 0.183, 0.135], [0, 0.178, 0.16], 0.01, 0.001, 4, RM.c('#5a4a3a'));
      on(D, sk, 'head'); for (const s of [1, -1]) LP.ico(D, [s * 0.03, 0.195, 0.118], 0.008, 0, () => RM.c('black'));
      // نقاط فاتحة على الظهر والجناحين
      for (let i = 0; i < (q === 'low' ? 6 : 12); i++) {
        const side = i % 2 ? 1 : -1, onWing = false, a = 0.15 + rng() * 0.6, zz = lerp(0.6, -0.6, rng());
        const dd = V.norm([side * sin(a), cos(a), zz]);
        const pnt = onWing ? [side * 0.084, 0.135 + (rng() - 0.5) * 0.05, -0.01 + (rng() - 0.5) * 0.12] : [dd[0] * 0.074, 0.12 + dd[1] * 0.064, dd[2] * 0.108];
        on(Y, sk, onWing ? (side > 0 ? 'wingL' : 'wingR') : 'root'); LP.ico(Y, pnt, 0.009, 0, () => dot);
      }
      for (const [sd, s] of [['L', 1], ['R', -1]]) { on(B, sk, 'leg' + sd); LP.prism(B, [s * 0.03, 0.075, 0], [s * 0.03, 0.008, 0.01], 0.013, 0.01, 4, belly); LP.ico(B, [s * 0.03, 0.006, 0.02], [0.014, 0.006, 0.02], 0, () => belly); }
      const clips = {};
      clips.idle = AA.clip(sk, 3, 30, true, t => { const look = Math.round(sin(t * 1.1) * 2) / 2; return { head: [-5, 30 * look, 0], tail: [0, 4 * sin(t * 2), 0], move: [0, 0.0015 * sin(t * 3), 0] }; });
      clips.walk = AA.clip(sk, 0.45, 30, true, t => { const ph = t / 0.45 * PI * 2;
        return { legL: [35 * sin(ph), 0, 0], legR: [-35 * sin(ph), 0, 0], root: [0, 4 * sin(ph), 7 * sin(ph)], head: [8 * sin(ph * 2), 0, -5 * sin(ph)], tail: [0, -6 * sin(ph), 0], move: [0, 0.006 * Math.abs(sin(ph)), 0] }; });
      clips.peck = AA.clip(sk, 1, 30, true, t => { const u = t / 1, pk = Math.max(0, sin(u * PI * 4)) * pulse(u, 0, 0.1, 0.8, 0.95); return { root: [10 * pulse(u, 0, 0.1, 0.85, 1), 0, 0], head: [80 * pk, 0, 0], tail: [-8 * pk, 0, 0] }; });
      const wings = (spread, flap, hand) => ({ wingL: [0, -spread, 0], wingR: [0, spread, 0], flapL: [0, 0, flap], flapR: [0, 0, -flap], handL: [hand, 0, 0], handR: [hand, 0, 0] });
      clips.flap = AA.clip(sk, 0.8, 30, true, t => { const u = t / 0.8, e = pulse(u, 0, 0.12, 0.8, 1), f = sin(u * PI * 8); return Object.assign(wings(80 * e, (30 + 35 * f) * e, 20 * f * e), { head: [-12 * e, 0, 0], tail: [-10 * e, 0, 0], move: [0, 0.03 * e, 0] }); });
      clips.run = AA.clip(sk, 0.28, 30, true, t => { const ph = t / 0.28 * PI * 2;
        return Object.assign(wings(10, 6, 0), { legL: [45 * sin(ph), 0, 0], legR: [-45 * sin(ph), 0, 0], root: [8, 3 * sin(ph), 6 * sin(ph)], head: [-10 + 6 * sin(ph * 2), 0, 0], tail: [-6, -4 * sin(ph), 0], move: [0, 0.012 * Math.abs(sin(ph)) - 0.004, 0] }); });
      clips.fly = AA.clip(sk, 0.22, 30, true, t => { const ph = t / 0.22 * PI * 2;
        return Object.assign(wings(88, 40 * sin(ph) + 8, 24 * sin(ph - 1.1)), { legL: [80, 0, 0], legR: [80, 0, 0], root: [-3 * cos(ph), 0, 0], head: [4 + 2 * cos(ph), 0, 0], tail: [-4 * sin(ph), 0, 0], move: [0, -0.008 * sin(ph), 0] }); });
      const out = RM.done('grouse', P, { skeleton: sk.toJSON(), clips, walkSpeed: 0.4, runSpeed: 3, flySpeed: 12, collider: { type: 'sphere', radius: 0.1, center: [0, 0.12, 0] } });
      return LP.scaleOut(out, p.size);
    } });

  // ================= 5) الثعبان (ومعه الأصلة) =================
  // مقاس مرجعي: طول 1.5 م ممدود على محور Z (الرأس عند +Z). الجذر في منتصف الجسم، وسلسلتان: للأمام (للرأس) وللخلف (للذيل).
  const SNAKES = {
    horned: { base: '#d0ab7c', spot: '#9a7350', belly: '#ead4ae', head: '#c49c6c' }, // الحية القرناء
    black: { base: '#2f2a28', spot: '#3d3633', belly: '#57504a', head: '#28231f' },  // الصل الأسود
    sand: { base: '#c9a36e', spot: '#e3c79a', belly: '#efdcba', head: '#b8915e' },   // رملية مخططة
    green: { base: '#7c8a4a', spot: '#5c6a36', belly: '#c9c88a', head: '#6f7c42' },
    python: { base: '#b4a25a', spot: '#5a4a2a', belly: '#e2d6a8', head: '#a8964e' }  // أصلة (الأدغال)
  };
  RM.def('snake', { name: 'ثعبان', nameEn: 'Snake', group: 'desert',
    schema: [
      { key: 'kind', label: 'النوع', type: 'enum', options: [['horned', 'الحية القرناء'], ['black', 'الصل الأسود'], ['sand', 'رملية مخططة'], ['green', 'خضراء'], ['python', 'أصلة']], def: 'horned' },
      { key: 'length', label: 'الطول', min: 0.5, max: 6, step: 0.1, def: 1.2, unit: 'م' },
      { key: 'thick', label: 'السماكة', min: 0.6, max: 2, step: 0.05, def: 1, pct: true },
      { key: 'horns', label: 'قرون', type: 'bool', def: true },
      RM.color('eyes', 'لون العيون', '#d8a23a', EYES)
    ],
    presets: { 'الصل الأسود': { kind: 'black', horns: false, length: 1.8, eyes: '#2a2a2d' }, 'أصلة (بايثون)': { kind: 'python', horns: false, length: 3, thick: 1.6, eyes: '#2a2a2d' } },
    clips: [['idle', 'وقوف'], ['walk', 'زحف'], ['attack', 'لدغة'], ['coil', 'ينتصب']],
    generate: (p, q) => {
      const P = RM.parts(), S = p.length / 1.5, C = SNAKES[p.kind] || SNAKES.horned, base = RM.c(C.base), spot = RM.c(C.spot), belly = RM.c(C.belly), hc = RM.c(C.head);
      const T = p.thick, R = 0.042 * T, y0 = R * 0.9;
      const k = new AA.Skeleton();
      k.add('root', null, [0, y0, -0.05], [0, y0, 0.15]);
      k.add('f1', 'root', [0, y0, 0.15], [0, y0, 0.35]); k.add('f2', 'f1', [0, y0, 0.35], [0, y0, 0.55]);
      k.add('neck', 'f2', [0, y0, 0.55], [0, y0, 0.64]); k.add('head', 'neck', [0, y0, 0.64], [0, y0, 0.76]);
      k.add('tongue', 'head', [0, y0 - 0.006, 0.73], [0, y0 - 0.006, 0.82]);
      const back = ['b1', 'b2', 'b3', 'b4', 'b5'], bz = [-0.05, -0.25, -0.42, -0.56, -0.67, -0.75];
      back.forEach((n, i) => k.add(n, i ? back[i - 1] : 'root', [0, y0, bz[i]], [0, y0, bz[i + 1]]));
      const sk = k, body = ['root', 'f1', 'f2', 'neck', 'b1', 'b2', 'b3', 'b4', 'b5'];
      // الجسم: مقاطع على مسار مستقيم بنصف قطر متغير، الظهر مبقّع والبطن فاتح
      const B = P('body'), n = RM.sides(q, 6), seg = q === 'low' ? 12 : q === 'high' ? 30 : 20;
      const rad = s => R * (s < 0.06 ? lerp(0.62, 0.55, s / 0.06) : s < 0.3 ? lerp(0.55, 1, (s - 0.06) / 0.24) : s < 0.65 ? 1 : lerp(1, 0.08, Math.pow((s - 0.65) / 0.35, 1.3)));
      const zAt = s => lerp(0.64, -0.75, s), dir = [0, 0, -1], [u, w] = AA.basis(dir);
      B.skinFn = AA.autoSkin(sk, body, 4);
      for (let i = 0; i < seg; i++) {
        const s0 = i / seg, s1 = (i + 1) / seg, band = Math.floor(s0 * seg * (p.kind === 'sand' ? 1 : 0.5)) % 2;
        const col = (e, kk) => { const t = kk / n * PI * 2, up = u[1] * cos(t) + w[1] * sin(t), side = Math.abs(u[0] * cos(t) + w[0] * sin(t)); if (up < -0.35) return belly; if (p.kind === 'python') return band ? (side > 0.6 ? base : spot) : (up > 0.6 ? spot : base); return band && up > -0.1 ? spot : base; };
        LP.prism(B, [0, rad(s0) * 0.9, zAt(s0)], [0, rad(s1) * 0.9, zAt(s1)], rad(s0), rad(s1), n, col, { sx: 1.15, noCaps: i > 0 && i < seg - 1 });
      }
      // الرأس: مثلث مسطح أعرض من الرقبة، عيون، وقرون فوق العيون (للقرناء)
      const H = P('fur'); RM.on(H, sk, 'head');
      LP.ico(H, [0, y0 + 0.004, 0.7], [R * 0.95, R * 0.55, R * 1.55], 1, d => d[1] < -0.3 ? belly : hc, { shape: d => [d[0] * (d[2] > 0 ? 1 - d[2] * 0.35 : 1), d[1], d[2]] });
      const D = P('dark'); RM.on(D, sk, 'head');
      for (const s of [1, -1]) {
        LP.ico(D, [s * R * 0.72, y0 + R * 0.28, 0.715], R * 0.2, 0, () => RM.c(p.eyes));
        LP.ico(D, [s * R * 0.78, y0 + R * 0.3, 0.72], R * 0.09, 0, () => RM.c('black'));
        if (p.horns && p.kind !== 'python') LP.prism(D, [s * R * 0.6, y0 + R * 0.4, 0.705], [s * R * 0.7, y0 + R * 1.25, 0.695], R * 0.13, 0.001, 4, mixc(hc, [0, 0, 0], 0.25));
      }
      // اللسان المشقوق (عظمة خاصة تطلع وتدخل)
      const Tg = P('flower'); RM.on(Tg, sk, 'tongue');
      LP.prism(Tg, [0, y0 - 0.006, 0.74], [0, y0 - 0.006, 0.8], R * 0.06, R * 0.05, 3, RM.c('red'));
      for (const s of [1, -1]) LP.prism(Tg, [0, y0 - 0.006, 0.8], [s * R * 0.25, y0 - 0.004, 0.835], R * 0.05, 0.001, 3, RM.c('red'));
      // ---------- الحركات ----------
      const front = ['f1', 'f2', 'neck'], tail = back;
      const wave = (ph, a) => { const o = {}; tail.forEach((b, i) => { o[b] = [0, a * cos(ph - (i + 1) * 1.1), 0]; }); front.forEach((b, i) => { o[b] = [0, -a * 0.8 * cos(ph + (i + 1) * 1.1), 0]; }); o.root = [0, a * 0.4 * cos(ph), 0]; return o; };
      const flick = t => { const u = (t % 1.3) / 1.3; return u < 0.35 ? [0, 0, 0] : [0, 180, 0]; }; // 180° حول Y = اللسان داخل الرأس
      const clips = {};
      clips.idle = AA.clip(sk, 4, 30, true, t => { const ph = t / 4 * PI * 2; return Object.assign(wave(ph, 14), { f2: [-6 - 3 * sin(ph), 10 * sin(ph), 0], neck: [-8, -8 * sin(ph + 0.6), 0], head: [12, 4 * sin(ph * 2), 0], tongue: flick(t) }); });
      clips.walk = AA.clip(sk, 1.4, 30, true, t => { const ph = t / 1.4 * PI * 2; return Object.assign(wave(ph, 26), { head: [0, 18 * cos(ph + 3.3), 0], tongue: flick(t * 1.3) }); });
      clips.attack = AA.clip(sk, 1.6, 30, true, t => { const u = t / 1.6, rise = AA.smooth(0, 0.35, u) * (1 - AA.smooth(0.85, 1, u)), hit = AA.smooth(0.42, 0.5, u) * (1 - AA.smooth(0.55, 0.8, u));
        return Object.assign(wave(u * PI * 2, 10 * (1 - rise)), { f1: [-35 * rise + 25 * hit, 0, 0], f2: [-30 * rise + 35 * hit, 0, 0], neck: [55 * rise - 35 * hit, 0, 0], head: [10 * rise - 20 * hit, 0, 0], tongue: [0, 180, 0], move: [0, 0, 0.25 * hit] }); });
      clips.coil = AA.clip(sk, 3, 30, true, t => { const ph = t / 3 * PI * 2, up = AA.smooth(0, 0.3, t / 3) * (1 - AA.smooth(0.85, 1, t / 3)); const o = {}; tail.forEach((b, i) => { o[b] = [0, 52 * up + 6 * sin(ph - i), 0]; });
        return Object.assign(o, { root: [0, 30 * up, 0], f1: [-40 * up, 0, 0], f2: [-25 * up, 8 * sin(ph), 0], neck: [55 * up, -8 * sin(ph), 0], head: [10 * up, 6 * sin(ph * 2), 0], tongue: flick(t) }); });
      const out = RM.done('snake', P, { skeleton: sk.toJSON(), clips, walkSpeed: 0.35, collider: { type: 'capsule', radius: R * 1.2, height: 1.5, axis: 'z' } });
      return LP.scaleOut(out, S);
    } });

  // ================= 6) العقرب =================
  // مقاس مرجعي: الجسم والذيل ممدودين ≈ 1 م، ثم يُكبَّر بالمقاس المطلوب. الذيل ملتف فوق الظهر في وضع الراحة.
  const SCORP = { black: ['#3a2e28', '#4a3a32', '#271f1b'], yellow: ['#d2ae62', '#bf9a4c', '#8a6a32'], brown: ['#8a5c3a', '#744c2e', '#4c301e'], red: ['#a44c30', '#8a3e26', '#5a2818'] };
  RM.def('scorpion', { name: 'عقرب', nameEn: 'Scorpion', group: 'desert',
    schema: [
      { key: 'kind', label: 'اللون', type: 'enum', options: [['black', 'أسود (غليظ الذيل)'], ['yellow', 'أصفر'], ['brown', 'بني'], ['red', 'أحمر']], def: 'black' },
      { key: 'size', label: 'المقاس', min: 0.08, max: 3, step: 0.01, def: 0.3, unit: 'م' },
      { key: 'claws', label: 'حجم الكلاليب', min: 0.6, max: 1.6, step: 0.05, def: 1, pct: true },
      { key: 'glow', label: 'يتوهج (ضوء فوق بنفسجي)', type: 'bool', def: false }
    ],
    presets: { 'أصفر': { kind: 'yellow', claws: 0.75 }, 'عقرب عملاق': { kind: 'red', size: 2.4, claws: 1.3 } },
    clips: [['idle', 'وقوف'], ['walk', 'مشي'], ['attack', 'لسعة'], ['pinch', 'يقرص']],
    generate: (p, q) => {
      const P = RM.parts(), S = p.size, cols = SCORP[p.kind] || SCORP.black, c0 = RM.c(cols[0]), c1 = RM.c(cols[1]), c2 = RM.c(cols[2]), CL = p.claws;
      const Y = 0.11, k = new AA.Skeleton();
      k.add('root', null, [0, Y, 0.18], [0, Y, -0.1]);
      // الذيل: 5 حلقات تلتف للأعلى ثم للأمام، وإبرة
      const tp = [[0, Y + 0.01, -0.3]], ang = [25, 60, 100, 140, 170], L = 0.1;
      ang.forEach(a => { const r = a * PI / 180, l = tp[tp.length - 1]; tp.push([0, l[1] + sin(r) * L, l[2] - cos(r) * L]); });
      k.add('abd', 'root', [0, Y, -0.1], tp[0]);
      for (let i = 0; i < 5; i++) k.add('t' + i, i ? 't' + (i - 1) : 'abd', tp[i], tp[i + 1]);
      const sting = V.madd(tp[5], [0, -0.75, 0.66], 0.09);
      k.add('sting', 't4', tp[5], sting);
      // الكلاليب: عضد، ساعد، كف، وإصبع متحرك
      const arm = s => ({ sh: [s * 0.08, Y, 0.24], el: [s * 0.2 * CL, Y + 0.02, 0.3], wr: [s * 0.22 * CL, Y + 0.02, 0.3 + 0.12 * CL], tip: [s * 0.2 * CL, Y + 0.02, 0.3 + 0.27 * CL] });
      for (const [sd, s] of [['L', 1], ['R', -1]]) { const a = arm(s); k.add('arm' + sd, 'root', a.sh, a.el); k.add('fore' + sd, 'arm' + sd, a.el, a.wr); k.add('hand' + sd, 'fore' + sd, a.wr, a.tip); k.add('pinch' + sd, 'hand' + sd, V.add(a.wr, [-s * 0.035 * CL, 0, 0.06 * CL]), V.add(a.tip, [-s * 0.05 * CL, 0, 0])); }
      // الأرجل: أربع لكل جهة، فخذ وساق
      const LZ = [0.17, 0.1, 0.03, -0.04], SP = [0.07, 0.02, -0.04, -0.1];
      const legPts = (s, i) => ({ hip: [s * 0.07, Y - 0.01, LZ[i]], knee: [s * 0.2, Y + 0.07, LZ[i] + SP[i]], foot: [s * 0.3, 0.0, LZ[i] + SP[i] * 1.8] });
      for (const [sd, s] of [['L', 1], ['R', -1]]) for (let i = 0; i < 4; i++) { const l = legPts(s, i); k.add('leg' + sd + i, 'root', l.hip, l.knee); k.add('shin' + sd + i, 'leg' + sd + i, l.knee, l.foot); }
      const sk = k, n = RM.sides(q, 6);
      const glow = p.glow ? LP.mat('plastic', { roughness: 0.5, emissive: [0.35, 0.95, 0.85], glow: 0.6 }) : null;
      const B = glow ? P.custom('shell', glow) : P('body'), D = P('dark');
      // الرأس والصدر (درع) والبطن (صفائح متداخلة)
      RM.on(B, sk, 'root');
      LP.ico(B, [0, Y, 0.13], [0.085, 0.04, 0.1], 1, d => d[1] > 0.3 ? c0 : c1, { shape: d => [d[0], d[1] * (d[1] < 0 ? 0.6 : 1), d[2]] });
      for (let i = 0; i < 6; i++) { const z = 0.03 - i * 0.058, w = 0.09 + (i < 4 ? i * 0.006 : (3 - i) * 0.02); B.setSkin(i < 2 ? [[sk.id('root'), 1]] : [[sk.id('abd'), 1]]); LP.ico(B, [0, Y + 0.005, z], [w, 0.04, 0.045], 0, d => d[1] > 0.4 ? (i % 2 ? c0 : c1) : c2); }
      RM.on(D, sk, 'root'); for (const s of [1, -1]) LP.ico(D, [s * 0.018, Y + 0.04, 0.19], 0.012, 0, () => RM.c('black'));
      // الذيل
      for (let i = 0; i < 5; i++) { RM.on(B, sk, 't' + i); const r0 = (i === 0 ? 0.04 : 0.036 - i * 0.002) * (p.kind === 'black' ? 1.25 : 1); LP.prism(B, tp[i], tp[i + 1], r0, r0 * 0.92, n, i % 2 ? c1 : c0); LP.ico(B, tp[i + 1], r0 * 0.95, 0, () => c2); }
      RM.on(B, sk, 'sting'); const sd0 = V.norm(V.sub(sting, tp[5])), bulb = V.madd(tp[5], sd0, 0.03);
      LP.ico(B, bulb, [0.035, 0.035, 0.04], 0, () => c1);
      RM.on(D, sk, 'sting'); LP.prism(D, V.madd(bulb, sd0, 0.025), sting, 0.012, 0.001, 4, RM.c('#1a1412'));
      // الكلاليب
      for (const [sd, s] of [['L', 1], ['R', -1]]) {
        const a = arm(s);
        RM.on(B, sk, 'arm' + sd); LP.prism(B, a.sh, a.el, 0.022, 0.024 * CL, n, c1);
        RM.on(B, sk, 'fore' + sd); LP.prism(B, a.el, a.wr, 0.024 * CL, 0.03 * CL, n, c0);
        RM.on(B, sk, 'hand' + sd); LP.ico(B, V.add(a.wr, [0, 0, 0.035 * CL]), [0.045 * CL, 0.03 * CL, 0.06 * CL], 0, d => d[1] > 0.2 ? c0 : c1);
        LP.prism(B, V.add(a.wr, [s * 0.015 * CL, 0, 0.08 * CL]), a.tip, 0.016 * CL, 0.002, 4, c2);
        RM.on(B, sk, 'pinch' + sd); LP.prism(B, V.add(a.wr, [-s * 0.035 * CL, 0, 0.06 * CL]), V.add(a.tip, [-s * 0.05 * CL, 0, -0.01]), 0.014 * CL, 0.002, 4, c2);
      }
      // الأرجل
      for (const [sd, s] of [['L', 1], ['R', -1]]) for (let i = 0; i < 4; i++) { const l = legPts(s, i); RM.on(B, sk, 'leg' + sd + i); LP.prism(B, l.hip, l.knee, 0.011, 0.009, 4, c1); RM.on(B, sk, 'shin' + sd + i); LP.prism(B, l.knee, l.foot, 0.009, 0.003, 4, c2); }
      // ---------- الحركات ----------
      // مشية رباعية متبادلة: (يسار 0 و2، يمين 1 و3) ضد البقية. الرفع حول Z والدفع حول Y.
      const legs = (ph, amp) => { const o = {}; for (const [sd, s] of [['L', 1], ['R', -1]]) for (let i = 0; i < 4; i++) { const g2 = ((i + (s > 0 ? 0 : 1)) % 2) * PI, w = ph + g2; o['leg' + sd + i] = [0, s * amp * 22 * sin(w), s * amp * 18 * Math.max(0, cos(w))]; o['shin' + sd + i] = [0, 0, -s * amp * 10 * Math.max(0, cos(w))]; } return o; };
      const claws = (open, sway) => ({ armL: [0, 8 + sway, 0], armR: [0, -8 - sway, 0], foreL: [0, -10, 0], foreR: [0, 10, 0], pinchL: [0, -open, 0], pinchR: [0, open, 0] });
      const tailIdle = (t, a) => ({ t0: [0, a * sin(t), 0], t1: [3 * sin(t * 1.3), 0, 0], t3: [4 * sin(t * 1.3 + 1), 0, 0], sting: [6 * sin(t * 2), 0, 0] });
      const clips = {};
      clips.idle = AA.clip(sk, 3, 30, true, t => { const ph = t / 3 * PI * 2; return Object.assign(claws(10 + 10 * Math.max(0, sin(ph * 2)), 4 * sin(ph)), tailIdle(ph, 6), { move: [0, 0.003 * sin(ph * 2), 0] }); });
      clips.walk = AA.clip(sk, 0.6, 30, true, t => { const ph = t / 0.6 * PI * 2; return Object.assign(legs(ph, 1), claws(8, 6 * sin(ph)), tailIdle(ph, 4), { root: [0, 3 * sin(ph), 0], move: [0, 0.004 * Math.abs(sin(ph)), 0] }); });
      clips.attack = AA.clip(sk, 1.2, 30, true, t => { const u = t / 1.2, pre = AA.smooth(0, 0.4, u) * (1 - AA.smooth(0.4, 0.5, u)), hit = AA.smooth(0.4, 0.5, u) * (1 - AA.smooth(0.65, 1, u));
        return Object.assign(claws(25 * pre, 10 * pre), { abd: [-10 * pre + 5 * hit, 0, 0], t0: [-8 * pre + 10 * hit, 0, 0], t1: [-10 * pre + 18 * hit, 0, 0], t2: [-8 * pre + 22 * hit, 0, 0], t3: [-6 * pre + 25 * hit, 0, 0], t4: [20 * hit, 0, 0], move: [0, 0, 0.03 * hit] }); });
      clips.pinch = AA.clip(sk, 1, 30, true, t => { const u = t / 1, snap = Math.abs(sin(u * PI * 3)); return Object.assign(claws(30 * snap, 0), { armL: [0, 25 - 30 * snap, 0], armR: [0, -25 + 30 * snap, 0], foreL: [0, -25 + 20 * snap, 0], foreR: [0, 25 - 20 * snap, 0] }, tailIdle(u * PI * 2, 8)); });
      const out = RM.done('scorpion', P, { skeleton: sk.toJSON(), clips, walkSpeed: 0.6, collider: { type: 'box', size: [0.6, 0.35, 1], center: [0, 0.17, 0] } });
      if (p.glow) out.meta.light = { at: [0, 0.3 * S, 0], color: [0.35, 0.95, 0.85], intensity: 0.3, distance: 1.5 * S };
      return LP.scaleOut(out, S);
    } });
})(typeof window !== 'undefined' ? window : globalThis);

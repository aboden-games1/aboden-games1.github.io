// Aboden Assets — ramla/rm-arabia-animals.js — حيوانات الجزيرة والقنص بأسلوب «رملة ومرج»
// المها العربي، الغزال (الريم)، الحبارى، الجمل، الثعلب، الوبر، الدخل، والسلوقي والصقر للقنص.
// كلها بهيكل عظمي وحركات بأسماء ثابتة تعتمد عليها لعبة العالم المفتوح، ومع كل حيوان meta.walkSpeed و meta.runSpeed.
// الأمام = +Z، الأصل على الأرض تحت منتصف الجسم، المقاسات حقيقية بالمتر ثم تُكبَّر بمعامل الحجم (LP.scaleOut).
// الجناح المطوي والمفرود من RM.birdWing (معرّف في rm-desert-animals.js، ويُستدعى وقت التوليد).
(function (g) {
  'use strict';
  const AA = g.AA, LP = AA.lp, RM = AA.ramla, V = AA.v, mixc = AA.mixc, lerp = AA.lerp;
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, D2R = PI / 180;
  const dk = (c, k) => mixc(c, [0, 0, 0], k), lt = (c, k) => mixc(c, [1, 1, 1], k);
  const MX = (a, x) => [a[0] * x, a[1], a[2]];
  const on = RM.on, auto = RM.auto;
  const SIDES = [['L', 1], ['R', -1]];
  const pulse = (u, a, b, c, d) => AA.smooth(a, b, u) * (1 - AA.smooth(c, d, u));
  const sizeKey = (def, min, max) => ({ key: 'size', label: 'الحجم', min: min || 0.6, max: max || 1.4, step: 0.05, def: def || 1, pct: true });
  RM.GROUPS.arabia = 'حيوانات الجزيرة والقنص';

  // ---------- أدوات مشتركة ----------
  function smoothRows(rows, n) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (rows.length - 1), k = Math.min(rows.length - 2, Math.floor(f)), u = f - k, e = u * u * (3 - 2 * u);
      out.push(rows[k].map((v, j) => lerp(v, rows[k + 1][j], j === 0 ? u : e)));
    }
    return out;
  }
  // جسم ممدود على Z: صفوف [z، نصف العرض، للأعلى، للأسفل، مركز y]
  function loftBody(B, rows, n, sides, colorFn) {
    const R = smoothRows(rows, n);
    AA.loft(B, { path: R.map(r => [0, r[4], r[0]]), sides, up: () => [0, 1, 0], capStart: true, capEnd: true,
      radius: (t, a) => { const r = R[Math.round(t * (R.length - 1))]; return [r[1], cos(a) > 0 ? r[2] : r[3]]; }, color: colorFn });
  }
  function limb(B, sk, pts, bones, radii, n, colFn, balls) {
    for (let i = 0; i < pts.length - 1; i++) {
      on(B, sk, bones[i]); LP.prism(B, pts[i], pts[i + 1], radii[i], radii[i + 1], n, colFn(i), { noCaps: i > 0 && i < pts.length - 2 });
      if (balls && i > 0) LP.ico(B, pts[i], radii[i] * 1.02, 0, () => colFn(i));
    }
  }
  // إزاحة الجذر حتى تبقى نقطة pt ثابتة عند ميل الجسم بزاوية th (درجات حول X) حول رأس عظمة الجذر r
  function keepPoint(pt, r, th) {
    const y = pt[1] - r[1], z = pt[2] - r[2], c = cos(th * D2R), s = sin(th * D2R);
    return [0, -((y * c - z * s) - y), -((y * s + z * c) - z)];
  }
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  // ================= 1) رباعي الأرجل العام =================
  // S: مواصفات الحيوان (المقاسات بالمتر). نفس أسماء العظام في كل الحيوانات حتى تتشارك المشية والركض.
  function quad(id, S, p, q) {
    const P = RM.parts(), rng = AA.rng(p.seed), n = RM.sides(q, 7), det = q === 'low' ? 0 : 1;
    const H = S.H, Lb = S.Lb, W = S.W, D = S.D, yc = H - D, xL = S.xL, k = H * (S.lt || 1);
    const J = Object.assign({
      sh: [xL, yc + 0.1 * D, 0.3 * Lb], el: [xL, yc - 0.85 * D, 0.27 * Lb], wr: [xL, 0.09 * H, 0.29 * Lb], pw: [xL, 0.012, 0.29 * Lb + (S.toe || 0)],
      hp: [xL, yc + 0.15 * D, -0.33 * Lb], kn: [xL, yc - 0.75 * D, -0.22 * Lb], hk: [xL, 0.34 * H, -0.43 * Lb], an: [xL, 0.085 * H, -0.39 * Lb], pwb: [xL, 0.012, -0.39 * Lb + (S.toe || 0)]
    }, S.J ? S.J(yc) : {});
    // الرقبة والرأس
    const nk = S.neck, a1 = nk.ang * D2R, a2 = (nk.ang2 == null ? nk.ang : nk.ang2) * D2R;
    const n0 = [0, yc + 0.45 * D, 0.4 * Lb], n1 = add(n0, [0, sin(a1) * nk.len * 0.5, cos(a1) * nk.len * 0.5]), n2 = add(n1, [0, sin(a2) * nk.len * 0.5, cos(a2) * nk.len * 0.5]);
    const hs = S.head, ha = hs.ang * D2R, hd = [0, -sin(ha), cos(ha)], up = [0, cos(ha), sin(ha)];
    const hc = V.madd(n2, hd, hs.r[2] * 0.35), snS = V.madd(hc, hd, hs.r[2] * 0.55), snE = V.madd(snS, hd, hs.snout);
    const k0 = new AA.Skeleton();
    k0.add('root', null, [0, yc, 0], [0, yc, -0.2 * Lb]);
    k0.add('rear', 'root', [0, yc, -0.2 * Lb], [0, yc, -0.45 * Lb]);
    k0.add('chest', 'root', [0, yc, 0.15 * Lb], [0, yc, 0.42 * Lb]);
    k0.add('neck', 'chest', n0, n1); k0.add('neck2', 'neck', n1, n2); k0.add('head', 'neck2', n2, snE);
    const earB = [], tl = S.tail;
    for (const [sd, x] of SIDES) {
      const base = add(V.madd(V.madd(hc, up, hs.r[1] * 0.75), hd, -hs.r[2] * 0.25), [x * hs.r[0] * 0.55, 0, 0]);
      const e = S.ears, dir = V.norm(e.droop ? [x * 0.3, -0.9, -0.3] : add(V.scale(up, cos(e.out * D2R)), [x * sin(e.out * D2R), 0, -(e.back || 0.15)]));
      const tip = V.madd(base, dir, e.len); earB.push([sd, x, base, tip]);
      k0.add('ear' + sd, 'head', base, tip);
      k0.add('upF' + sd, 'chest', MX(J.sh, x), MX(J.el, x)); k0.add('lowF' + sd, 'upF' + sd, MX(J.el, x), MX(J.wr, x)); k0.add('pawF' + sd, 'lowF' + sd, MX(J.wr, x), MX(J.pw, x));
      k0.add('thighB' + sd, 'rear', MX(J.hp, x), MX(J.kn, x)); k0.add('shankB' + sd, 'thighB' + sd, MX(J.kn, x), MX(J.hk, x));
      k0.add('metB' + sd, 'shankB' + sd, MX(J.hk, x), MX(J.an, x)); k0.add('pawB' + sd, 'metB' + sd, MX(J.an, x), MX(J.pwb, x));
    }
    // الذيل: سلسلة نقاط من أعلى الردف
    const tp = [];
    if (tl.type !== 'none') {
      let pt = [0, yc + D * (tl.y == null ? 0.55 : tl.y), -0.5 * Lb], ang = tl.ang * D2R; tp.push(pt);
      for (let i = 0; i < 3; i++) { pt = add(pt, [0, -sin(ang) * tl.len / 3, -cos(ang) * tl.len / 3]); tp.push(pt); ang += (tl.curve || 0) * D2R; }
      for (let i = 0; i < 3; i++) k0.add('t' + i, i ? 't' + (i - 1) : 'rear', tp[i], tp[i + 1]);
    }
    const sk = k0, B = P('fur'), Dk = P('dark'), C = S.col;
    // ---------- الهندسة ----------
    const ch = S.chest || 1, tk = S.tuck || 1;
    const rows = [[-0.5 * Lb, 0.5 * W, 0.55 * D, 0.5 * D, yc + 0.05 * D], [-0.4 * Lb, 0.92 * W, 0.92 * D, 0.85 * D, yc + 0.02 * D], [-0.2 * Lb, 0.95 * W, 0.95 * D, 0.88 * D * lerp(1, tk, 0.5), yc],
      [0.02 * Lb, 0.88 * W, 0.95 * D, 0.9 * D * tk, yc - 0.02 * D + (1 - tk) * 0.3 * D], [0.22 * Lb, W, D, D * ch, yc], [0.4 * Lb, 0.92 * W, 0.98 * D, 0.95 * D * ch, yc + 0.06 * D], [0.5 * Lb, 0.55 * W, 0.65 * D, 0.6 * D * ch, yc + 0.15 * D]];
    auto(B, sk, ['root', 'rear', 'chest'], 3);
    loftBody(B, rows, q === 'low' ? 10 : 16, n + 1, (t, a, pt) => S.bodyCol(cos(a), pt, yc));
    if (S.hump) { auto(B, sk, ['root', 'chest', 'rear'], 3); RM.blob(B, [0, H - S.hump[1] * 0.15, -0.02 * Lb], S.hump, d => d[1] > 0.4 ? dk(C.base, 0.04) : C.base, rng, { jitter: 0.12, flat: 1, detail: det }); }
    // الرقبة
    auto(B, sk, ['chest', 'neck', 'neck2', 'head'], 5);
    LP.prism(B, V.madd(n0, [0, 0, -1], 0.04 * Lb), n1, nk.r0, lerp(nk.r0, nk.r1, 0.5), n, S.neckCol ? S.neckCol(0) : C.base, { noCaps: true });
    LP.prism(B, n1, n2, lerp(nk.r0, nk.r1, 0.5), nk.r1, n, S.neckCol ? S.neckCol(1) : C.base, { noCaps: true });
    LP.ico(B, n1, lerp(nk.r0, nk.r1, 0.5) * 1.01, 0, () => S.neckCol ? S.neckCol(1) : C.base);
    // الرأس: جمجمة وخطم وأنف وعيون
    on(B, sk, 'head');
    LP.ico(B, hc, hs.r, det, d => S.headCol ? S.headCol(d) : (d[1] < -0.45 ? C.belly : C.base));
    LP.prism(B, snS, snE, hs.snR, hs.snR * (hs.snTip || 0.72), n, S.snoutCol || C.base);
    LP.ico(B, snE, [hs.snR * 0.75, hs.snR * 0.68, hs.snR * 0.55], 0, () => S.snoutCol || C.base);
    on(Dk, sk, 'head'); LP.ico(Dk, V.madd(snE, hd, hs.snR * 0.35), [hs.snR * 0.45, hs.snR * 0.32, hs.snR * 0.25], 0, () => C.nose || RM.c('#2a2220'));
    for (const x of [1, -1]) {
      const ep = add(V.madd(V.madd(hc, up, hs.r[1] * 0.25), hd, hs.r[2] * 0.3), [x * hs.r[0] * 0.86, 0, 0]);
      LP.ico(Dk, ep, hs.eye || hs.r[0] * 0.2, 0, () => RM.c('#1e1a18'));
      LP.ico(Dk, add(ep, [x * 0.004 * H, (hs.eye || hs.r[0] * 0.2) * 0.35, 0]), (hs.eye || hs.r[0] * 0.2) * 0.3, 0, () => RM.c('#f1ebe0'));
    }
    if (S.face) S.face(Dk, sk, { hc, hd, up, snS, snE, r: hs.r, B });
    // الأذنان
    for (const [sd, x, base, tip] of earB) {
      on(B, sk, 'ear' + sd); LP.prism(B, base, tip, S.ears.w, S.ears.w * 0.25, 4, S.earCol || C.base, { sx: 0.45 });
      if (S.ears.tip) { on(Dk, sk, 'ear' + sd); LP.prism(Dk, V.lerp(base, tip, 0.65), tip, S.ears.w * 0.5, S.ears.w * 0.2, 4, S.ears.tip, { sx: 0.45 }); }
    }
    if (S.horns) S.horns(Dk, sk, { hc, hd, up, r: hs.r }, p, rng);
    // الأرجل
    const lr = S.legR || [0.15, 0.095, 0.074, 0.176, 0.108, 0.074, 0.068];
    for (const [sd, x] of SIDES) {
      const X = a => MX(a, x);
      limb(B, sk, [X(J.sh), X(J.el), X(J.wr)], ['upF' + sd, 'lowF' + sd], [lr[0] * k, lr[1] * k, lr[2] * k], 6, i => S.legCol(i === 0 ? 'up' : 'low'), true);
      limb(B, sk, [X(J.hp), X(J.kn), X(J.hk), X(J.an)], ['thighB' + sd, 'shankB' + sd, 'metB' + sd], [lr[3] * k, lr[4] * k, lr[5] * k, lr[6] * k], 6, i => S.legCol(['thigh', 'shank', 'met'][i]), true);
      on(B, sk, 'thighB' + sd); LP.ico(B, X(V.lerp(J.hp, J.kn, 0.35)), [lr[3] * k * 0.85, lr[3] * k * 1.5, lr[3] * k * 1.25], 0, () => S.legCol('thigh'));
      on(B, sk, 'upF' + sd); LP.ico(B, X(V.lerp(J.sh, J.el, 0.3)), [lr[0] * k * 0.8, lr[0] * k * 1.4, lr[0] * k * 1.1], 0, () => S.legCol('up'));
      if (S.hoof) { // حوافر: منشور قصير داكن
        on(Dk, sk, 'pawF' + sd); LP.prism(Dk, X(J.wr), X(J.pw), lr[2] * k * 0.95, lr[2] * k * 1.05, 5, S.hoof);
        on(Dk, sk, 'pawB' + sd); LP.prism(Dk, X(J.an), X(J.pwb), lr[6] * k * 0.95, lr[6] * k * 1.05, 5, S.hoof);
      } else { // كفوف
        const pc = S.legCol('paw');
        on(B, sk, 'pawF' + sd); LP.prism(B, X(J.wr), X(V.lerp(J.wr, J.pw, 0.6)), lr[2] * k, lr[2] * k * 0.9, 5, pc); LP.ico(B, X(add(J.pw, [0, lr[2] * k * 0.4, 0])), [lr[2] * k * 1.1, lr[2] * k * 0.6, lr[2] * k * 1.5], 0, () => pc);
        on(B, sk, 'pawB' + sd); LP.prism(B, X(J.an), X(V.lerp(J.an, J.pwb, 0.6)), lr[6] * k, lr[6] * k * 0.9, 5, pc); LP.ico(B, X(add(J.pwb, [0, lr[6] * k * 0.4, 0])), [lr[6] * k * 1.1, lr[6] * k * 0.6, lr[6] * k * 1.5], 0, () => pc);
      }
    }
    // الذيل
    if (tp.length) {
      if (tl.type === 'bushy') {
        // ذيل كثيف: أنبوب منتفخ في الوسط ومدبب الطرف، طرفه بلون مختلف
        auto(B, sk, ['rear', 't0', 't1', 't2'], 6);
        const path = []; for (let i = 0; i <= 9; i++) { const f = i / 9 * 3, kk = Math.min(2, Math.floor(f)); path.push(V.lerp(tp[kk], tp[kk + 1], f - kk)); }
        AA.loft(B, { path, sides: 6, up: () => [0, 1, 0], capStart: true, capEnd: true, radius: t => tl.r * (0.35 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 0.85 + 0.08))), color: t => t > 0.82 && tl.tipCol ? tl.tipCol : (t > 0.5 ? dk(C.base, 0.05) : C.base) });
      } else {
        for (let i = 0; i < 3; i++) { on(B, sk, 't' + i); LP.prism(B, tp[i], tp[i + 1], tl.r * (1 - i * 0.22), tl.r * (1 - (i + 1) * 0.22), 4, tl.col || C.base, { noCaps: i > 0 && i < 2 }); }
        if (tl.type === 'tuft') { on(Dk, sk, 't2'); LP.prism(Dk, tp[2], V.madd(tp[3], V.norm(V.sub(tp[3], tp[2])), tl.len * 0.12), tl.r * 0.9, tl.r * 0.3, 5, tl.tuftCol || RM.c('#2a2220')); }
        if (tl.type === 'feather') for (let i = 0; i < 3; i++) { on(B, sk, 't' + i); LP.prism(B, add(tp[i], [0, -tl.r * 1.4, 0]), add(tp[i + 1], [0, -tl.r * 1.6, 0]), tl.r * 1.5, tl.r * 1.2, 4, tl.fringe || C.base, { sx: 0.25 }); }
      }
    }

    // ---------- الحركات ----------
    const tailBones = tp.length ? ['t0', 't1', 't2'] : [];
    const tailSw = (w, a, lift) => { const o = {}; tailBones.forEach((b, i) => { o[b] = [(lift || 0) * (i === 0 ? 1 : 0.3), a * (1 + i * 0.3) * sin(w - i * 0.7), 0]; }); return o; };
    const ears = (x, z) => ({ earL: [x, 0, z], earR: [x, 0, -z] });
    const rootR = [0, yc, 0], shoulder = J.sh;
    const clips = {};
    clips.idle = AA.clip(sk, 5, 30, true, t => { const w = t / 5 * PI * 2, look = pulse(t / 5, 0.3, 0.42, 0.62, 0.74);
      return Object.assign(tailSw(w * 2, S.tailIdle == null ? 8 : S.tailIdle), ears(4 * sin(w * 3), 6 * pulse(t / 5, 0.1, 0.13, 0.18, 0.21)), { chest: [1.2 * sin(w * 2), 0, 0], neck: [-2 + 2 * sin(w), 0, 0], head: [2 * sin(w * 2), 28 * look, 0], move: [0, 0.003 * H * sin(w * 2), 0] }); });
    const legsCfg = [['L', 0.25, S.pace ? 0.25 : 0], ['R', 0.75, S.pace ? 0.75 : 0.5]].flatMap(([sd, fp, hp]) => [
      { chain: ['upF' + sd, 'lowF' + sd], foot: 'pawF' + sd, phase: fp, duty: 0.62, lift: 0.12 * H, footSwing: 25, limits: [[-45, 45], [-5, 110]], init: [0, 0], pref: [0, 0], swingPref: [-10, 70] },
      { chain: ['thighB' + sd, 'shankB' + sd, 'metB' + sd], foot: 'pawB' + sd, phase: hp, duty: 0.62, lift: 0.12 * H, footSwing: 20, limits: [[-45, 40], [-60, 30], [-100, 15]], init: [0, 0, 0], pref: [0, 0, 0], swingPref: [15, -10, -55] }]);
    clips.walk = AA.gaitClip(sk, { duration: S.walkDur, speed: S.walkSpeed, legs: legsCfg, extra: t => { const ph = t / S.walkDur * PI * 2;
      return Object.assign(tailSw(ph, 8), ears(-4, 0), { move: [0, 0.012 * H * cos(ph * 2), 0], chest: [0, 0, (S.pace ? 5 : 3) * sin(ph)], rear: [0, 0, -3 * sin(ph)], neck: [3 * sin(ph * 2), 0, 0], head: [-3 * sin(ph * 2), 0, 0] }); } });
    // الركض: عدو بخطوة دوّارة (قفزة واحدة للحوافر، وقفزتان للكلاب والثعالب)
    const A = S.runAmp || 1;
    clips.run = AA.clip(sk, S.runDur, 30, true, t => { const u = t / S.runDur, o = {};
      const L = (off) => { const w = (u + off) * PI * 2; return [sin(w), Math.max(0, cos(w))]; };
      const offs = { FL: 0, FR: 0.1, BL: 0.6, BR: 0.5 };
      for (const [sd] of SIDES) {
        const [sf, ff] = L(offs['F' + sd]), [sb, fb] = L(offs['B' + sd]);
        o['upF' + sd] = [-40 * A * sf, 0, 0]; o['lowF' + sd] = [75 * A * ff, 0, 0]; o['pawF' + sd] = [35 * ff, 0, 0];
        o['thighB' + sd] = [-34 * A * sb, 0, 0]; o['shankB' + sd] = [28 * A * fb, 0, 0]; o['metB' + sd] = [-60 * A * fb, 0, 0]; o['pawB' + sd] = [-25 * fb, 0, 0];
      }
      const sh = -sin(u * PI * 2) * (S.double ? 1.6 : 1); // انثناء الظهر
      const bounce = S.double ? 0.5 - 0.5 * cos(u * PI * 4) : 0.5 + 0.5 * sin(u * PI * 2 + 0.6);
      return Object.assign(o, tailSw(u * PI * 4, 6, S.tailRun == null ? 20 : S.tailRun), ears(S.ears.droop ? -10 : -40, 0), { rear: [-9 * A * sh, 0, 0], chest: [5 * A * sh, 0, 0], neck: [6 + 8 * sin(u * PI * 2 + 1), 0, 0], neck2: [S.runNeck || 0, 0, 0], head: [-6 * sin(u * PI * 2 + 1), 0, 0], move: [0, (bounce * 0.07 - 0.04) * H, 0] }); });
    // الرعي: الرقبة للأرض ومضغ خفيف
    const gz = S.graze || [70, 25, 20];
    clips.graze = AA.clip(sk, 4, 30, true, t => { const w = t / 4 * PI * 2, d = 0.85 + 0.15 * sin(w * 0.5);
      return Object.assign(tailSw(w * 2, 10), ears(-6, 8 * sin(w)), { chest: [5, 0, 0], neck: [gz[0] * d, 0, 0], neck2: [gz[1] * d, 0, 0], head: [gz[2] + 6 * sin(w * 4), 8 * sin(w), 0], upFL: [-5, 0, 0], upFR: [6, 0, 0], move: [0, -0.02 * H, 0] }); });
    if (S.clipSet.includes('alert')) clips.alert = AA.clip(sk, 3, 30, true, t => { const u = t / 3, w = pulse(u, 0, 0.12, 0.9, 1), look = sin(u * PI * 2) * pulse(u, 0.25, 0.4, 0.8, 0.9);
      if (S.alertSit) { const th = -26 * w, mv = keepPoint(MX(J.hp, 1), rootR, th); return Object.assign(ears(14 * w, 0), { root: [th, 0, 0], upFL: [-th + 12 * w, 0, 0], upFR: [-th + 12 * w, 0, 0], lowFL: [25 * w, 0, 0], lowFR: [25 * w, 0, 0], thighBL: [-th, 0, 0], thighBR: [-th, 0, 0], neck: [-10 * w, 0, 0], head: [8 * w, 35 * look, 0], move: mv }); }
      return Object.assign(tailSw(u * PI * 6, 4, (S.tailRun == null ? 20 : S.tailRun) * 0.6 * w), ears(14 * w, -6 * w), { chest: [-3 * w, 0, 0], neck: [-14 * w, 0, 0], neck2: [-8 * w, 0, 0], head: [-6 * w, 32 * look, 0], move: [0, 0.01 * H * w, 0] }); });
    if (S.clipSet.includes('sit')) {
      if (S.sit === 'couch') clips.sit = AA.clip(sk, 4, 30, true, t => { const w = t / 4 * PI * 2, o = Object.assign(tailSw(w, 6), { move: [0, -(yc - D * ch) + 0.04 * H, 0], neck: [-6, 0, 0], neck2: [4 + 3 * sin(w), 0, 0], head: [6, 10 * sin(w * 0.5), 0], chest: [1.5 * sin(w * 2), 0, 0] });
        for (const [sd, x] of SIDES) { o['upF' + sd] = [88, 0, 0]; o['lowF' + sd] = [-172, 0, 0]; o['pawF' + sd] = [60, 0, 0]; o['thighB' + sd] = [-80, 0, x * 8]; o['shankB' + sd] = [150, 0, 0]; o['metB' + sd] = [-80, 0, 0]; o['pawB' + sd] = [40, 0, 0]; }
        return o; });
      else clips.sit = AA.clip(sk, 4, 30, true, t => { const w = t / 4 * PI * 2, th = -48, mv = keepPoint(shoulder, rootR, th), o = Object.assign(tailSw(w, 6), ears(0, 4 * sin(w)), { root: [th, 0, 0], move: add(mv, [0, -0.02 * H, 0]), neck: [42, 0, 0], neck2: [8, 0, 0], head: [12 + 2 * sin(w), 14 * sin(w * 0.5), 0] });
        for (const [sd, x] of SIDES) { o['upF' + sd] = [48, 0, 0]; o['lowF' + sd] = [-4, 0, 0]; o['pawF' + sd] = [0, 0, 0]; o['thighB' + sd] = [-38, 0, x * 10]; o['shankB' + sd] = [95, 0, 0]; o['metB' + sd] = [-95, 0, 0]; o['pawB' + sd] = [48, 0, 0]; }
        tailBones.forEach((b, i) => { o[b] = [i === 0 ? 60 : -10, 15 * (i + 1) * sin(w), 0]; });
        return o; });
    }
    if (S.clipSet.includes('catch')) clips.catch = AA.clip(sk, 0.8, 30, true, t => { const u = t / 0.8, w = sin(u * PI * 2), lunge = pulse(u, 0, 0.35, 0.55, 0.95);
      return Object.assign(tailSw(u * PI * 4, 18, 10), ears(-20, 0), { root: [10 * lunge, 0, 0], chest: [8 * lunge, 0, 0], neck: [35 * lunge, 0, 0], neck2: [15 * lunge, 0, 0], head: [20 * lunge, 6 * w, 0],
        upFL: [-45 * lunge, 0, 0], upFR: [-30 * lunge, 0, 0], lowFL: [20 * lunge, 0, 0], thighBL: [-20 * lunge, 0, 0], thighBR: [-15 * lunge, 0, 0], move: [0, -0.05 * H * lunge, 0.25 * H * lunge] }); });
    const out = RM.done(id, P, { skeleton: sk.toJSON(), clips, walkSpeed: S.walkSpeed, runSpeed: S.runSpeed, collider: { type: 'capsule', radius: Math.max(W, D) * 1.1, height: Lb + S.neck.len * 0.6, axis: 'z' } });
    return LP.scaleOut(out, p.size);
  }
  const QCLIPS = names => names.map(n => [n, { idle: 'وقوف', walk: 'مشي', run: 'ركض', graze: 'رعي', alert: 'منتبه', sit: 'جلوس', catch: 'ينقض' }[n]]);

  // ---------- المها العربي ----------
  const ORYX = { white: ['#eee8dc', '#4a3a32', '#5e4a3c'], cream: ['#e8dcc6', '#4e3e34', '#6a5444'] };
  RM.def('oryx', { name: 'المها العربي', nameEn: 'Arabian oryx', group: 'arabia',
    schema: [sizeKey(1, 0.5, 1.3), RM.color('coat', 'اللون', 'white', [['white', 'أبيض'], ['cream', 'كريمي']]), { key: 'horns', label: 'طول القرون', min: 0.3, max: 1.2, step: 0.05, def: 1, pct: true }],
    presets: { 'عجل مها': { size: 0.55, horns: 0.35 }, 'كريمي': { coat: 'cream' } },
    clips: QCLIPS(['idle', 'walk', 'run', 'graze', 'alert']),
    generate: (p, q) => {
      const c = ORYX[p.coat] || ORYX.white, base = RM.c(c[0]), dark = RM.c(c[1]), leg = RM.c(c[2]), flank = mixc(base, leg, 0.35);
      const S = { H: 1.0, Lb: 1.2, W: 0.19, D: 0.26, xL: 0.12, lt: 0.62, toe: 0.02, hoof: RM.c('#2a2220'),
        col: { base, belly: lt(base, 0.3), nose: RM.c('#1e1a18') },
        bodyCol: (cc, pt, yc) => cc < -0.3 && cc > -0.55 && pt[2] > -0.45 && pt[2] < 0.45 ? flank : (cc > 0.75 ? dk(base, 0.04) : base),
        legCol: s => (s === 'up' || s === 'thigh') ? base : (s === 'low' || s === 'met' ? leg : dark),
        neck: { len: 0.42, ang: 42, r0: 0.12, r1: 0.075 }, head: { r: [0.075, 0.085, 0.12], ang: 52, snout: 0.16, snR: 0.05, eye: 0.017 },
        headCol: d => d[1] < -0.5 ? lt(base, 0.2) : base, snoutCol: base,
        face: (Dk, sk, h) => { on(Dk, sk, 'head'); // قناع الوجه الداكن: خط على الجبهة وبقعتان عند العينين والخطم
          LP.ico(Dk, V.madd(V.madd(h.hc, h.up, h.r[1] * 0.75), h.hd, h.r[2] * 0.5), [h.r[0] * 0.45, h.r[1] * 0.3, h.r[2] * 0.6], 0, () => dark);
          for (const x of [1, -1]) LP.ico(Dk, add(V.madd(h.hc, h.hd, h.r[2] * 0.45), [x * h.r[0] * 0.78, 0, 0]), [h.r[0] * 0.3, h.r[1] * 0.42, h.r[2] * 0.42], 0, () => dark);
          LP.ico(Dk, V.madd(h.snS, h.hd, 0.08), [0.04, 0.03, 0.06], 0, () => dark); },
        ears: { len: 0.13, w: 0.04, out: 55 }, earCol: base,
        horns: (Dk, sk, h, p2) => { on(Dk, sk, 'head'); // قرنان مستقيمان طويلان للخلف بحلقات
          const L = 0.62 * p2.horns, dir0 = V.norm(add(V.scale(h.hd, -1), [0, 0.45, 0]));
          for (const x of [1, -1]) { const b = add(V.madd(h.hc, h.up, h.r[1] * 0.8), [x * 0.03, 0, 0]), dir = V.norm(add(dir0, [x * 0.06, 0, 0]));
            for (let i = 0; i < 4; i++) LP.prism(Dk, V.madd(b, dir, L * i / 4), V.madd(b, dir, L * (i + 1) / 4), 0.018 * (1 - i * 0.2), 0.018 * (1 - (i + 1) * 0.2) + 0.002, 5, i % 2 ? RM.c('#3a302a') : RM.c('#2a2220'), { noCaps: i > 0 && i < 3 }); } },
        tail: { type: 'tuft', len: 0.38, ang: 70, r: 0.025, col: base }, tailIdle: 14,
        walkDur: 1.1, walkSpeed: 1.2, runDur: 0.55, runSpeed: 11, graze: [72, 28, 18], clipSet: ['alert'] };
      return quad('oryx', S, p, q);
    } });

  // ---------- الغزال (الريم) ----------
  const GAZ = { sand: ['#c9a274', '#7a5a3e', '#d8b88c'], pale: ['#d6b88e', '#8a6a4a', '#e2c8a0'], dark: ['#b08a5e', '#5e4430', '#c49c6e'] };
  RM.def('gazelle', { name: 'غزال (ريم)', nameEn: 'Gazelle', group: 'arabia',
    schema: [sizeKey(1, 0.5, 1.3), RM.color('coat', 'اللون', 'sand', [['sand', 'رملي'], ['pale', 'فاتح (ريم)'], ['dark', 'غامق (إدمي)']]), { key: 'male', label: 'ذكر بقرون', type: 'bool', def: true }],
    presets: { 'أنثى': { male: false, size: 0.9 }, 'ريم فاتح': { coat: 'pale' }, 'خشف': { size: 0.5, male: false } },
    clips: QCLIPS(['idle', 'walk', 'run', 'graze', 'alert']),
    generate: (p, q) => {
      const c = GAZ[p.coat] || GAZ.sand, base = RM.c(c[0]), stripe = RM.c(c[1]), light = RM.c(c[2]), white = RM.c('#f3ece0');
      const S = { H: 0.66, Lb: 0.78, W: 0.115, D: 0.155, xL: 0.075, lt: 0.55, toe: 0.015, hoof: RM.c('#2a2220'), chest: 1.05, tuck: 0.8,
        col: { base, belly: white, nose: RM.c('#2a2220') },
        bodyCol: (cc, pt) => cc < -0.42 ? white : (cc < -0.18 && pt[2] > -0.34 && pt[2] < 0.32 ? stripe : (pt[2] < -0.34 && cc < 0.55 ? white : (cc > 0.7 ? dk(base, 0.05) : base))),
        legCol: s => s === 'up' || s === 'thigh' ? base : light,
        neck: { len: 0.3, ang: 52, r0: 0.07, r1: 0.045 }, neckCol: () => base,
        head: { r: [0.05, 0.058, 0.075], ang: 40, snout: 0.1, snR: 0.032, eye: 0.013 },
        headCol: d => d[1] < -0.45 ? white : base,
        face: (Dk, sk, h) => { on(h.B, sk, 'head'); for (const x of [1, -1]) LP.prism(h.B, add(V.madd(h.hc, h.up, h.r[1] * 0.55), [x * h.r[0] * 0.55, 0, 0]), add(V.madd(h.snS, h.up, 0.012), [x * 0.016, 0, 0.0]), 0.012, 0.008, 4, white);
          on(Dk, sk, 'head'); for (const x of [1, -1]) LP.prism(Dk, add(V.madd(h.hc, h.hd, h.r[2] * 0.45), [x * h.r[0] * 0.75, 0, 0]), add(V.madd(h.snS, h.hd, 0.03), [x * 0.022, -0.005, 0]), 0.009, 0.006, 4, stripe); },
        ears: { len: 0.12, w: 0.04, out: 50, tip: RM.c('#3a2c24') }, earCol: base,
        horns: (Dk, sk, h, p2) => { if (!p2.male) return; on(Dk, sk, 'head'); // قرنان بشكل القيثارة
          for (const x of [1, -1]) { const b = add(V.madd(h.hc, h.up, h.r[1] * 0.8), [x * 0.02, 0, -0.01]); const pts = [b, add(b, [x * 0.025, 0.09, -0.06]), add(b, [x * 0.045, 0.2, -0.07]), add(b, [x * 0.03, 0.28, -0.03])];
            for (let i = 0; i < 3; i++) LP.prism(Dk, pts[i], pts[i + 1], 0.014 - i * 0.004, 0.01 - i * 0.004 + 0.001, 5, i ? RM.c('#3a3028') : RM.c('#2a2220'), { noCaps: i === 1 }); } },
        tail: { type: 'tuft', len: 0.12, ang: 75, r: 0.014, col: base, tuftCol: RM.c('#2a2220') }, tailIdle: 20, tailRun: 60,
        walkDur: 0.85, walkSpeed: 0.9, runDur: 0.42, runSpeed: 14, runAmp: 1.1, graze: [80, 25, 15], clipSet: ['alert'] };
      return quad('gazelle', S, p, q);
    } });

  // ---------- الجمل ----------
  const CAMEL = { asfar: ['#c9a272', '#9a7650', '#d8b88a'], majaheem: ['#4a3a32', '#2e2420', '#5e4a40'], wadh: ['#e8dcc8', '#c4b49c', '#f2e8d8'], shaele: ['#b07a4a', '#86583a', '#c48e5e'] };
  RM.def('camel', { name: 'جمل', nameEn: 'Camel', group: 'arabia',
    schema: [sizeKey(1, 0.5, 1.2), RM.color('coat', 'اللون', 'asfar', [['asfar', 'صفر'], ['majaheem', 'مجاهيم'], ['wadh', 'وضح'], ['shaele', 'شعل']])],
    presets: { 'مجاهيم': { coat: 'majaheem' }, 'وضح': { coat: 'wadh' }, 'حوار': { size: 0.55, coat: 'asfar' } },
    clips: QCLIPS(['idle', 'walk', 'run', 'graze', 'sit']),
    generate: (p, q) => camel(p, q) });
  // الجمل مبني على نسب جمل حزمة اللو-بولي (lowpoly/lp-animals.js): جسم وسنام واحد ناعم في قطعة، رقبة S طويلة من ثلاث قطع،
  // رأس بخطم منحدر وشفة متدلية، أرجل نحيلة بركب ظاهرة (ثفنات أغمق) وخف عريض. أضيف له الجري والبروك.
  const CJ = {
    front: { sh: [0.19, 1.42, 0.56], el: [0.2, 1.12, 0.6], kn: [0.2, 0.62, 0.62], fe: [0.2, 0.2, 0.62], ft: [0.2, 0.05, 0.71] },
    hind:  { hp: [0.21, 1.55, -0.72], st: [0.22, 1.08, -0.52], hk: [0.22, 0.64, -0.84], fe: [0.22, 0.2, -0.82], ft: [0.22, 0.05, -0.74] }
  };
  function camelSkeleton() {
    const k = new AA.Skeleton();
    k.add('root', null, [0, 1.5, 0], [0, 1.52, -0.4]);
    k.add('rear', 'root', [0, 1.52, -0.45], [0, 1.42, -0.95]);
    k.add('chest', 'root', [0, 1.5, 0.35], [0, 1.46, 0.8]);
    k.add('neck1', 'chest', [0, 1.55, 0.78], [0, 1.38, 1.15]);
    k.add('neck2', 'neck1', [0, 1.38, 1.15], [0, 1.66, 1.48]);
    k.add('neck3', 'neck2', [0, 1.66, 1.48], [0, 2.12, 1.6]);
    k.add('head', 'neck3', [0, 2.12, 1.6], [0, 2.0, 2.12]);
    k.add('tail', 'rear', [0, 1.46, -1.0], [0, 0.78, -1.1]);
    for (const [sd, x] of SIDES) {
      const f = CJ.front, h = CJ.hind;
      k.add('upF' + sd, 'chest', MX(f.sh, x), MX(f.el, x)); k.add('lowF' + sd, 'upF' + sd, MX(f.el, x), MX(f.kn, x));
      k.add('canF' + sd, 'lowF' + sd, MX(f.kn, x), MX(f.fe, x)); k.add('footF' + sd, 'canF' + sd, MX(f.fe, x), MX(f.ft, x));
      k.add('thighB' + sd, 'rear', MX(h.hp, x), MX(h.st, x)); k.add('shankB' + sd, 'thighB' + sd, MX(h.st, x), MX(h.hk, x));
      k.add('canB' + sd, 'shankB' + sd, MX(h.hk, x), MX(h.fe, x)); k.add('footB' + sd, 'canB' + sd, MX(h.fe, x), MX(h.ft, x));
    }
    return k;
  }
  function camel(p, q) {
    const sk = camelSkeleton(), id = n => sk.id(n), rng = AA.rng(p.seed), cc = CAMEL[p.coat] || CAMEL.asfar, C = [RM.c(cc[0]), RM.c(cc[1]), RM.c(cc[2])];
    const P = RM.parts(), Bd = P('fur'), Dk = P('dark'), jit = c => AA.vary(c, rng, 0.06);
    // الجسم والسنام: صفوف [z، نصف العرض، للأعلى، للأسفل، مركز y]، النصف العلوي يرتفع ويضيق عند السنام
    const rows = [[-1.02, 0.1, 0.1, 0.12, 1.47], [-0.86, 0.26, 0.23, 0.3, 1.46], [-0.62, 0.33, 0.3, 0.36, 1.45], [-0.42, 0.35, 0.42, 0.38, 1.46], [-0.22, 0.36, 0.6, 0.4, 1.47],
      [0.0, 0.36, 0.68, 0.41, 1.47], [0.18, 0.35, 0.62, 0.42, 1.48], [0.36, 0.34, 0.45, 0.44, 1.48], [0.56, 0.32, 0.32, 0.43, 1.49], [0.76, 0.28, 0.27, 0.4, 1.5], [0.95, 0.19, 0.2, 0.3, 1.53]];
    Bd.skinFn = AA.autoSkin(sk, ['root', 'rear', 'chest'], 3);
    AA.loft(Bd, { path: rows.map(r => [0, r[4], r[0]]), sides: q === 'low' ? 8 : 10, up: () => [0, 1, 0], capStart: true, capEnd: true,
      radius: (t, a) => { const r = rows[Math.round(t * (rows.length - 1))], c = cos(a), hump = AA.clamp((r[2] - 0.32) / 0.36, 0, 1);
        return [r[1] * (1 - 0.42 * hump * Math.max(0, c) ** 2), c > 0 ? r[2] : r[3]]; },
      color: (t, a) => { const c = cos(a), r = rows[Math.round(t * (rows.length - 1))]; return jit(c < -0.5 ? C[2] : c > 0.75 && r[2] > 0.45 ? dk(C[0], 0.07) : C[0]); } });
    Bd.skinFn = null;
    // الرقبة: ثلاث قطع متناقصة ومفاصل كروية تخفي الفواصل
    const nb = [['neck1', [0, 1.58, 0.74], [0, 1.38, 1.15], 0.2, 0.16], ['neck2', [0, 1.38, 1.15], [0, 1.66, 1.48], 0.16, 0.125], ['neck3', [0, 1.66, 1.48], [0, 2.12, 1.6], 0.12, 0.1]];
    for (const [b, a, e, r0, r1] of nb) { on(Bd, sk, b); LP.prism(Bd, a, e, r0, r1, 6, jit(C[0]), { noCaps: true, rot: 0.26 }); }
    on(Bd, sk, 'neck2'); LP.ico(Bd, [0, 1.38, 1.15], 0.158, 0, () => jit(C[0]));
    on(Bd, sk, 'neck3'); LP.ico(Bd, [0, 1.66, 1.48], 0.125, 0, () => jit(C[0]));
    // الرأس: جمجمة، خطم منحدر، شفة متدلية، أذنان صغيرتان، عينان وفتحتا أنف
    on(Bd, sk, 'head');
    LP.ico(Bd, [0, 2.15, 1.67], [0.11, 0.115, 0.14], 0, d => jit(d[1] > 0.5 ? dk(C[0], 0.06) : C[0]));
    LP.prism(Bd, [0, 2.13, 1.74], [0, 2.01, 2.12], 0.1, 0.075, 6, jit(C[0]), { sx: 0.82, rot: 0.26 });
    LP.prism(Bd, [0, 2.02, 2.1], [0, 1.99, 2.17], 0.07, 0.05, 6, C[2], { sx: 0.95, rot: 0.26 });
    LP.prism(Bd, [0, 1.985, 1.9], [0, 1.965, 2.11], 0.05, 0.045, 5, C[2], { sx: 1.2 });
    for (const s of [1, -1]) LP.prism(Bd, [s * 0.075, 2.22, 1.62], [s * 0.11, 2.31, 1.55], 0.035, 0.0, 4, C[1]);
    on(Dk, sk, 'head');
    for (const s of [1, -1]) { AA.box(Dk, [s * 0.09, 2.165, 1.76], [0.014, 0.034, 0.04], RM.c('black'), 1, {}); AA.box(Dk, [s * 0.035, 2.0, 2.165], [0.025, 0.018, 0.02], RM.c('black'), 1, {}); }
    // الأرجل: أفخاذ تدخل الجسم، مفاصل كروية، ثفنات الركبة أغمق، وخف عريض مفلطح
    const leg = [['upF', 'sh', 'el', 0.12, 0.092], ['lowF', 'el', 'kn', 0.09, 0.07], ['canF', 'kn', 'fe', 0.064, 0.054], ['thighB', 'hp', 'st', 0.16, 0.11], ['shankB', 'st', 'hk', 0.1, 0.07], ['canB', 'hk', 'fe', 0.064, 0.054]];
    const balls = [['lowF', 'el', 0.098, 0], ['canF', 'kn', 0.085, 1], ['footF', 'fe', 0.06, 0], ['shankB', 'st', 0.112, 0], ['canB', 'hk', 0.08, 1], ['footB', 'fe', 0.06, 0]];
    for (const [sd, x] of SIDES) {
      const X = a => MX(a, x);
      for (const [b, ja, jb, r0, r1] of leg) { const JJ = b.endsWith('F') ? CJ.front : CJ.hind; on(Bd, sk, b + sd); LP.prism(Bd, X(JJ[ja]), X(JJ[jb]), r0, r1, 6, jit(C[0]), { noCaps: true }); }
      for (const [b, j, r, dark] of balls) { const JJ = b.endsWith('F') ? CJ.front : CJ.hind; on(Bd, sk, b + sd); LP.ico(Bd, X(JJ[j]), r, 0, () => dark ? jit(C[1]) : jit(C[0])); }
      for (const [b, JJ] of [['footF', CJ.front], ['footB', CJ.hind]]) {
        on(Bd, sk, b + sd); LP.prism(Bd, X(JJ.fe), [JJ.ft[0] * x, 0.07, JJ.ft[2]], 0.052, 0.08, 6, C[1], { noCaps: true });
        on(Dk, sk, b + sd); LP.ico(Dk, [JJ.ft[0] * x, 0.05, JJ.ft[2] + 0.01], [0.105, 0.05, 0.13], 0, d => mixc(C[1], [0, 0, 0], d[1] > 0 ? 0.15 : 0.4));
      }
    }
    // الذيل بخصلة في طرفه
    on(Bd, sk, 'tail'); LP.prism(Bd, [0, 1.48, -1.0], [0, 0.95, -1.1], 0.04, 0.022, 4, C[1]);
    on(Dk, sk, 'tail'); LP.ico(Dk, [0, 0.9, -1.1], [0.05, 0.11, 0.04], 0, () => mixc(C[1], [0, 0, 0], 0.4));

    // ---------- الحركات ----------
    const clips = {}, TAU = PI * 2;
    clips.idle = AA.clip(sk, 5, 30, true, t => { const w = t / 5 * TAU; return { neck1: [2 * sin(w), 0, 0], neck3: [0, 8 * sin(w), 0], head: [4 * sin(w * 2), 6 * sin(w), 0], tail: [0, 0, 12 * sin(w * 2)], move: [0, 0.006 * sin(w * 2), 0] }; });
    const Lf = [[-40, 40], [-40, 20], [0, 105]], Lh = [[-40, 35], [-55, 25], [-95, 10]];
    const gait = (dur, speed, duty, lfF, lfH, swF, swH, extra) => AA.gaitClip(sk, { duration: dur, speed, extra,
      legs: [['L', 0, 0.94], ['R', 0.5, 0.44]].flatMap(([sd, hp, fp]) => [
        { chain: ['upF' + sd, 'lowF' + sd, 'canF' + sd], foot: 'footF' + sd, phase: fp, duty, lift: lfF, footSwing: 30, limits: Lf, init: [0, 0, 0], pref: [0, 0, 0], swingPref: swF },
        { chain: ['thighB' + sd, 'shankB' + sd, 'canB' + sd], foot: 'footB' + sd, phase: hp, duty, lift: lfH, footSwing: 25, limits: Lh, init: [0, 0, 0], pref: [0, 0, 0], swingPref: swH }]) });
    // المشي: رهوان (رجلا الجنب الواحد معاً)
    clips.walk = gait(1.3, 1.25, 0.62, 0.16, 0.14, [-8, -18, 75], [12, -10, -55], t => { const ph = t / 1.3 * TAU; return { move: [0, 0.02 * cos(ph * 2), 0], rear: [0, 0, 4 * sin(ph)], chest: [0, 0, 4 * sin(ph)], neck1: [5 * sin(ph * 2), 0, 0], neck3: [-3 * sin(ph * 2), 0, 0], tail: [0, 0, 12 * sin(ph)] }; });
    // الجري: نفس الرهوان بخطوة أطول ورفعة أعلى، والرقبة تمتد للأمام
    clips.run = gait(0.72, 3.4, 0.42, 0.3, 0.26, [-14, -30, 100], [20, -18, -80], t => { const ph = t / 0.72 * TAU; return { move: [0, 0.07 * Math.abs(sin(ph)), 0], root: [3 * sin(ph * 2), 0, 0], rear: [0, 0, 7 * sin(ph)], chest: [0, 0, 7 * sin(ph)], neck1: [-14 + 6 * sin(ph * 2), 0, 0], neck2: [8, 0, 0], neck3: [10 - 5 * sin(ph * 2), 0, 0], head: [8, 0, 0], tail: [-20, 0, 18 * sin(ph)] }; });
    clips.graze = AA.clip(sk, 3.4, 30, true, t => { const w = t / 3.4 * TAU; return { neck1: [58, 0, 0], neck2: [30, 0, 0], neck3: [18 + 3 * sin(w * 3), 0, 0], head: [-12 + 4 * sin(w * 6), 5 * sin(w), 0], upFL: [-4, 0, 0], upFR: [-4, 0, 0], tail: [0, 0, 10 * sin(w * 2)] }; });
    // البروك: الصدر على الأرض، الأرجل الأمامية مطوية تحت الصدر (الركبة على الأرض) والخلفية تحت البطن، والرقبة قائمة
    const couch = { root: [0, 0, 0], upFL: [30, 0, 0], upFR: [30, 0, 0], lowFL: [-110, 0, 0], lowFR: [-110, 0, 0], canFL: [172, 0, 0], canFR: [172, 0, 0], footFL: [-40, 0, 0], footFR: [-40, 0, 0],
      thighBL: [-8, 0, 0], thighBR: [-8, 0, 0], shankBL: [66, 0, 0], shankBR: [66, 0, 0], canBL: [-150, 0, 0], canBR: [-150, 0, 0], footBL: [60, 0, 0], footBR: [60, 0, 0] };
    clips.sit = AA.clip(sk, 4, 30, true, t => { const w = t / 4 * TAU; return Object.assign({}, couch, { move: [0, -0.98, 0], neck1: [-6 + 2 * sin(w), 0, 0], neck3: [0, 10 * sin(w), 0], head: [6 + 3 * sin(w * 2), 8 * sin(w), 0], tail: [0, 0, 8 * sin(w)] }); });
    const out = RM.done('camel', P, { skeleton: sk.toJSON(), clips, walkSpeed: 1.25, runSpeed: 9, collider: { type: 'capsule', radius: 0.45, height: 2.2, axis: 'z' } });
    return LP.scaleOut(out, p.size || 1);
  }

  // ---------- الثعلب ----------
  const FOX = { ruppell: ['#c9a070', '#e8d8bc', '#3a2c24', '#f3ece0'], red: ['#c46a32', '#ecdcc4', '#2a201c', '#f3ece0'], grey: ['#9a8a7a', '#ddd2c2', '#3a322e', '#f1ebe0'] };
  RM.def('fox', { name: 'ثعلب', nameEn: 'Fox', group: 'arabia',
    schema: [sizeKey(1, 0.6, 1.3), RM.color('coat', 'النوع', 'ruppell', [['ruppell', 'ثعلب الرمل'], ['red', 'ثعلب أحمر'], ['grey', 'رمادي']])],
    presets: { 'ثعلب أحمر': { coat: 'red' }, 'جرو': { size: 0.65 } },
    clips: QCLIPS(['idle', 'walk', 'run', 'sit', 'alert']),
    generate: (p, q) => {
      const c = FOX[p.coat] || FOX.ruppell, base = RM.c(c[0]), belly = RM.c(c[1]), sock = RM.c(c[2]), tip = RM.c(c[3]);
      const S = { H: 0.36, Lb: 0.5, W: 0.075, D: 0.095, xL: 0.048, lt: 0.75, toe: 0.025, chest: 1.05, tuck: 0.75,
        col: { base, belly, nose: RM.c('#1e1a18') },
        bodyCol: (cc) => cc < -0.45 ? belly : (cc > 0.7 ? dk(base, 0.06) : base),
        legCol: s => s === 'up' || s === 'thigh' ? base : (p.coat === 'red' ? sock : mixc(base, sock, 0.25)),
        neck: { len: 0.12, ang: 35, r0: 0.055, r1: 0.045 },
        head: { r: [0.05, 0.045, 0.058], ang: 12, snout: 0.085, snR: 0.024, snTip: 0.55, eye: 0.011 },
        headCol: d => d[1] < -0.35 || (d[2] > 0.3 && d[1] < 0) ? belly : base, snoutCol: base,
        ears: { len: p.coat === 'ruppell' ? 0.1 : 0.08, w: 0.042, out: 32, tip: sock }, earCol: base,
        tail: { type: 'bushy', len: 0.36, ang: 40, curve: 8, r: 0.042, tipCol: tip, y: 0.45 }, tailIdle: 10, tailRun: 8,
        walkDur: 0.65, walkSpeed: 0.9, runDur: 0.34, runSpeed: 10, double: true, sit: 'dog', clipSet: ['sit', 'alert'] };
      return quad('fox', S, p, q);
    } });

  // ---------- الوبر ----------
  RM.def('hyrax', { name: 'وبر', nameEn: 'Rock hyrax', group: 'arabia',
    schema: [sizeKey(1, 0.6, 1.3), RM.color('coat', 'اللون', 'brown', [['brown', 'بني'], ['grey', 'رمادي']])],
    presets: { 'صغير': { size: 0.65 } },
    clips: QCLIPS(['idle', 'walk', 'run', 'alert']),
    generate: (p, q) => {
      const base = RM.c(p.coat === 'grey' ? '#857a6e' : '#7a6250'), light = RM.c(p.coat === 'grey' ? '#a49a8c' : '#9a8270'), belly = RM.c('#c8b496'), dark = RM.c('#3e3029');
      const S = { H: 0.21, Lb: 0.34, W: 0.095, D: 0.095, xL: 0.055, lt: 1.25, toe: 0.012,
        J: yc => ({ sh: [0.055, yc, 0.1], el: [0.055, 0.07, 0.1], wr: [0.055, 0.02, 0.105], pw: [0.055, 0.008, 0.125], hp: [0.055, yc + 0.01, -0.11], kn: [0.055, 0.075, -0.06], hk: [0.055, 0.03, -0.13], an: [0.055, 0.012, -0.11], pwb: [0.055, 0.006, -0.08] }),
        col: { base, belly, nose: RM.c('#1e1a18') },
        bodyCol: (cc, pt, yc) => cc < -0.45 ? belly : (cc > 0.85 && Math.abs(pt[2] + 0.02) < 0.03 ? dark : (cc > 0.4 ? mixc(base, light, 0.5 + 0.5 * sin(pt[2] * 90)) : base)),
        legCol: () => dk(base, 0.08),
        neck: { len: 0.035, ang: 20, r0: 0.08, r1: 0.075 },
        head: { r: [0.05, 0.05, 0.06], ang: 12, snout: 0.035, snR: 0.035, snTip: 0.8, eye: 0.009 },
        headCol: d => d[1] < -0.4 ? belly : base,
        ears: { len: 0.022, w: 0.02, out: 55, back: 0.4 },
        tail: { type: 'none' },
        walkDur: 0.5, walkSpeed: 0.45, runDur: 0.3, runSpeed: 4.5, runAmp: 0.8, double: true, alertSit: true, clipSet: ['alert'] };
      return quad('hyrax', S, p, q);
    } });

  // ---------- السلوقي ----------
  const SALUKI = { cream: ['#d9bf94', '#eedcbc', '#c4a476'], red: ['#c48a52', '#e2c098', '#a86e3e'], blacktan: ['#2e2622', '#b07a48', '#3a302a'], grizzle: ['#9a8a78', '#d8c8b0', '#7a6a5a'] };
  RM.def('saluki', { name: 'سلوقي', nameEn: 'Saluki', group: 'arabia',
    schema: [sizeKey(1, 0.6, 1.2), RM.color('coat', 'اللون', 'cream', [['cream', 'أشقر'], ['red', 'أحمر'], ['blacktan', 'أسود وبني'], ['grizzle', 'رمادي']]), { key: 'feathered', label: 'ريش (شعر الأذن والذيل)', type: 'bool', def: true }],
    presets: { 'أسود وبني': { coat: 'blacktan' }, 'أحمر أملس': { coat: 'red', feathered: false } },
    clips: QCLIPS(['idle', 'walk', 'run', 'sit', 'catch']),
    generate: (p, q) => {
      const c = SALUKI[p.coat] || SALUKI.cream, base = RM.c(c[0]), light = RM.c(c[1]), feather = RM.c(c[2]), bt = p.coat === 'blacktan';
      const S = { H: 0.62, Lb: 0.62, W: 0.08, D: 0.12, chest: 1.35, tuck: 0.42, xL: 0.055, lt: 0.52, toe: 0.03,
        col: { base, belly: light, nose: RM.c('#1e1a18') },
        bodyCol: (cc) => cc < -0.55 ? light : (cc > 0.7 ? dk(base, 0.05) : base),
        legCol: s => s === 'up' || s === 'thigh' ? base : (bt ? light : lt(base, 0.08)),
        neck: { len: 0.23, ang: 46, r0: 0.06, r1: 0.044 },
        head: { r: [0.046, 0.05, 0.075], ang: 14, snout: 0.12, snR: 0.034, snTip: 0.62, eye: 0.011 },
        headCol: d => bt && d[2] > 0.2 ? light : base, snoutCol: bt ? light : base,
        ears: { len: p.feathered ? 0.13 : 0.1, w: 0.055, droop: true }, earCol: p.feathered ? feather : base,
        tail: p.feathered ? { type: 'feather', len: 0.48, ang: 55, curve: -35, r: 0.016, col: base, fringe: feather, y: 0.35 } : { type: 'whip', len: 0.45, ang: 60, curve: -30, r: 0.016, col: base, y: 0.35 }, tailIdle: 6, tailRun: -10,
        walkDur: 0.8, walkSpeed: 1.1, runDur: 0.36, runSpeed: 16, runAmp: 1.15, double: true, runNeck: -10, sit: 'dog', clipSet: ['sit', 'catch'] };
      return quad('saluki', S, p, q);
    } });

  // ================= 2) الطيور =================
  // جسم أفقي ورقبة ورأس وذيل مروحي وجناحان مطويان (RM.birdWing) ورجلان. الجناح: flap (رفرفة حول Z) ← wing (فرد حول Y) ← hand (طرف حول X).
  function flatQuad(B, a, b, c, d, top, under) { // رباعي بوجهين: الوجه العلوي top والسفلي under
    let n0 = V.cross(V.sub(b, a), V.sub(c, a)); const flip = n0[1] < 0;
    const T = flip ? [a, d, c, b] : [a, b, c, d];
    const i = T.map(p => B.v(p, top)); B.t(i[0], i[1], i[2]); B.t(i[0], i[2], i[3]);
    const j = T.map(p => B.v(p, under)); B.t(j[0], j[2], j[1]); B.t(j[0], j[3], j[2]);
  }
  function bird(id, S, p, q) {
    const P = RM.parts(), rng = AA.rng(p.seed), n = RM.sides(q, 7), det = q === 'low' ? 0 : 1;
    const L = S.len, yb = S.yb, C = S.col;
    const nkS = [0, yb + S.bodyUp * 0.55, L * 0.36], hc = S.headAt, tailS = [0, yb + S.bodyUp * 0.15, -L * 0.42];
    const sh = s => [s * S.bodyW * 0.55, yb + S.bodyUp * 0.92, L * 0.22];
    const k = new AA.Skeleton();
    k.add('root', null, [0, yb, 0], [0, yb, L * 0.3]);
    k.add('neck', 'root', nkS, V.lerp(nkS, hc, 0.7)); k.add('head', 'neck', V.lerp(nkS, hc, 0.7), add(hc, [0, 0, S.headR * 2]));
    k.add('tail', 'root', tailS, add(tailS, [0, -0.1 * S.tailLen, -S.tailLen]));
    for (const [sd, s] of SIDES) {
      const S0 = sh(s); k.add('flap' + sd, 'root', S0, add(S0, [s * 0.01, 0, 0]));
      k.add('wing' + sd, 'flap' + sd, S0, add(S0, [0, 0, -S.span * S.hand]));
      k.add('hand' + sd, 'wing' + sd, add(S0, [0, 0, -S.span * S.hand]), add(S0, [0, 0, -S.span]));
      k.add('leg' + sd, 'root', [s * S.legX, yb - S.bodyDown * 0.6, S.legZ || 0], [s * S.legX, 0, (S.legZ || 0) + 0.01]);
    }
    const sk = k, B = P('body'), Dk = P('dark'), Y = P('flower');
    // الجسم
    const rows = [[-L * 0.5, S.bodyW * 0.35, S.bodyUp * 0.35, S.bodyDown * 0.3, yb + S.bodyUp * 0.15], [-L * 0.3, S.bodyW * 0.85, S.bodyUp * 0.8, S.bodyDown * 0.8, yb], [0, S.bodyW, S.bodyUp, S.bodyDown, yb],
      [L * 0.28, S.bodyW * 0.92, S.bodyUp * 0.95, S.bodyDown * 1.02, yb + S.bodyUp * 0.05], [L * 0.5, S.bodyW * 0.45, S.bodyUp * 0.5, S.bodyDown * 0.5, yb + S.bodyUp * 0.35]];
    auto(B, sk, ['root'], 3);
    loftBody(B, rows, q === 'low' ? 8 : 12, n + 1, (t, a, pt) => S.bodyCol(cos(a), pt, rng));
    // الرقبة والرأس
    auto(B, sk, ['root', 'neck', 'head'], 5);
    LP.prism(B, add(nkS, [0, -0.02 * L, -0.06 * L]), V.lerp(nkS, hc, 0.9), S.neckR[0], S.neckR[1], n, S.neckCol || C.base, { noCaps: true });
    on(B, sk, 'head'); LP.ico(B, hc, [S.headR * 0.9, S.headR, S.headR * 1.1], det, d => S.headCol ? S.headCol(d) : C.base);
    // المنقار
    const bk = S.beak; on(Y, sk, 'head');
    const b0 = add(hc, [0, bk.y || 0, S.headR * 0.85]), b1 = add(b0, [0, -bk.len * (bk.drop || 0.2), bk.len]);
    LP.prism(Y, b0, b1, bk.r, bk.r * 0.25, 5, bk.col);
    if (bk.hook) LP.prism(Y, b1, add(b1, [0, -bk.len * 0.45, -bk.len * 0.05]), bk.r * 0.35, 0.001, 4, dk(bk.col, 0.35));
    if (bk.cere) LP.ico(Y, add(b0, [0, bk.r * 0.6, -bk.r * 0.2]), bk.r * 0.75, 0, () => bk.cere);
    // العيون
    on(Dk, sk, 'head');
    for (const s of [1, -1]) {
      const ep = add(hc, [s * S.headR * 0.78, S.headR * 0.22, S.headR * 0.45]);
      if (S.eyeRing) LP.ico(Y, add(ep, [s * 0.002, 0, 0]), S.eye * 1.35, 0, () => S.eyeRing);
      LP.ico(Dk, add(ep, [s * S.eye * 0.4, 0, 0]), S.eye, 0, () => RM.c('#1a1614')); LP.ico(Dk, add(ep, [s * S.eye * 0.9, S.eye * 0.35, S.eye * 0.2]), S.eye * 0.3, 0, () => RM.c('#f1ebe0'));
    }
    if (S.head2) S.head2(B, Dk, Y, sk, hc, rng);
    // الذيل المروحي
    on(B, sk, 'tail');
    const tw0 = S.tailW[0], tw1 = S.tailW[1], te = add(tailS, [0, -0.1 * S.tailLen, -S.tailLen]);
    flatQuad(B, add(tailS, [tw0, 0, 0]), add(te, [tw1, 0, 0]), add(te, [-tw1, 0, 0]), add(tailS, [-tw0, 0, 0]), S.tailTop || C.wing, S.tailUnder || C.under);
    if (S.tailBand) flatQuad(B, add(te, [tw1, 0.001, 0.02 * S.tailLen]), add(te, [tw1 * 1.02, 0.001, -0.002]), add(te, [-tw1 * 1.02, 0.001, -0.002]), add(te, [-tw1, 0.001, 0.02 * S.tailLen]), S.tailBand, S.tailBand);
    // الجناحان
    for (const [sd, s] of SIDES) RM.birdWing(B, sk, 'wing' + sd, 'hand' + sd, Object.assign({ s, S: sh(s), span: S.span, hand: S.hand, n: q === 'low' ? 4 : 6 }, S.wing));
    // الرجلان والأصابع
    for (const [sd, s] of SIDES) {
      const hip = [s * S.legX, yb - S.bodyDown * 0.6, S.legZ || 0], ft = [s * S.legX, S.legR * 1.5, (S.legZ || 0) + 0.005];
      if (S.pants) { on(B, sk, 'leg' + sd); LP.ico(B, V.lerp(hip, ft, 0.25), [S.legR * 2.2, S.legLen * 0.3, S.legR * 2.4], 0, () => S.pants); }
      on(Y, sk, 'leg' + sd); LP.prism(Y, hip, ft, S.legR, S.legR * 0.85, 5, S.legCol);
      for (const a of [-0.45, 0, 0.45]) LP.prism(Y, ft, add(ft, [sin(a) * S.toe, -ft[1] + 0.002, cos(a) * S.toe]), S.legR * 0.7, S.legR * 0.35, 4, S.legCol);
      LP.prism(Y, ft, add(ft, [0, -ft[1] + 0.002, -S.toe * 0.6]), S.legR * 0.6, S.legR * 0.3, 4, S.legCol);
      if (S.talons) { on(Dk, sk, 'leg' + sd); for (const a of [-0.45, 0, 0.45]) LP.ico(Dk, add(ft, [sin(a) * S.toe * 1.05, -ft[1] + 0.004, cos(a) * S.toe * 1.05]), S.legR * 0.5, 0, () => RM.c('#1e1a18')); }
      if (S.jesses) { on(Dk, sk, 'leg' + sd); LP.prism(Dk, V.lerp(hip, ft, 0.7), add(ft, [s * 0.004, 0.012, -0.05]), 0.004, 0.003, 3, S.jesses); }
    }
    if (S.extra) S.extra(B, Dk, Y, sk, rng, { nkS, hc });
    // ---------- الحركات ----------
    const wings = (spread, flap, hand) => ({ wingL: [0, -spread, 0], wingR: [0, spread, 0], flapL: [0, 0, flap], flapR: [0, 0, -flap], handL: [hand, 0, 0], handR: [hand, 0, 0] });
    const legs = (x) => ({ legL: [x, 0, 0], legR: [x, 0, 0] });
    const clips = {};
    clips.idle = S.idle ? S.idle(sk, wings, legs) : AA.clip(sk, 4, 30, true, t => { const u = t / 4, look = Math.round(sin(t * 1.4) * 2) / 2, rouse = pulse(u, 0.7, 0.74, 0.8, 0.84);
      return Object.assign(wings(rouse * 15, rouse * 10, 0), { neck: [-4, 0, 0], head: [3 * sin(t * 2), 35 * look, 0], tail: [0, 6 * sin(t * 3) * rouse, 0], move: [0, 0.002 * sin(t * 2), 0] }); });
    clips.walk = AA.clip(sk, S.walkDur, 30, true, t => { const ph = t / S.walkDur * PI * 2;
      if (S.hop) { const air = Math.max(0, sin(ph)); return Object.assign(legs(-20 * air), { root: [-6 * air, 0, 0], head: [6 * cos(ph), 0, 0], tail: [-12 * air, 0, 0], move: [0, S.hop * air, 0] }); }
      return { legL: [32 * sin(ph), 0, 0], legR: [-32 * sin(ph), 0, 0], root: [0, 3 * sin(ph), 5 * sin(ph)], neck: [8 * sin(ph * 2) - 4, 0, 0], head: [-8 * sin(ph * 2), 0, 0], tail: [0, -4 * sin(ph), 0], move: [0, 0.01 * S.legLen * Math.abs(sin(ph)) * 3, 0] }; });
    if (S.clipSet.includes('run')) clips.run = AA.clip(sk, S.walkDur * 0.55, 30, true, t => { const ph = t / (S.walkDur * 0.55) * PI * 2;
      return Object.assign(wings(18, 12 + 6 * sin(ph * 2), 0), { legL: [48 * sin(ph), 0, 0], legR: [-48 * sin(ph), 0, 0], root: [10, 0, 6 * sin(ph)], neck: [18 + 6 * sin(ph * 2), 0, 0], head: [-14, 0, 0], move: [0, 0.03 * S.legLen * Math.abs(sin(ph)) * 3 - 0.01 * S.legLen, 0] }); });
    // الطيران في مكانه: الرجلان مطويتان للخلف، رفرفة مع تأخر الطرف، وتمايل خفيف للجسم
    clips.fly = AA.clip(sk, S.flapDur, 30, true, t => { const ph = t / S.flapDur * PI * 2;
      return Object.assign(wings(88, S.flapAmp * sin(ph) + 8, 22 * sin(ph - 1.1)), legs(80), { root: [-3 * cos(ph), 0, 0], neck: [S.flyNeck || 0, 0, 0], head: [-(S.flyNeck || 0) * 0.6 + 2 * cos(ph), 0, 0], tail: [-4 * sin(ph), 0, 0], move: [0, -0.04 * L * sin(ph), 0] }); });
    if (S.clipSet.includes('alert')) clips.alert = AA.clip(sk, 3, 30, true, t => { const u = t / 3, w = pulse(u, 0, 0.15, 0.85, 1), look = sin(u * PI * 2) * w;
      return Object.assign(wings(0, 4 * w, 0), { root: [-8 * w, 0, 0], neck: [-25 * w, 0, 0], head: [16 * w, 35 * look, 0], tail: [6 * w, 0, 0], move: [0, 0.02 * S.legLen * w, 0] }); });
    if (S.clipSet.includes('glide')) clips.glide = AA.clip(sk, 3, 30, true, t => { const w = t / 3 * PI * 2;
      return Object.assign(wings(88, 9 + 3 * sin(w), 6 + 2 * sin(w + 1)), legs(82), { root: [0, 0, 5 * sin(w)], tail: [0, 4 * sin(w), 0], head: [0, -4 * sin(w), 0], move: [0, 0.01 * sin(w), 0] }); });
    if (S.clipSet.includes('stoop')) clips.stoop = AA.clip(sk, 1, 30, true, t => { const w = t * PI * 2;
      return Object.assign(wings(22 + 3 * sin(w * 2), 14, -14), legs(85), { neck: [6, 0, 0], head: [-6, 0, 0], tail: [0, 2 * sin(w * 3), 0] }); });
    if (S.clipSet.includes('catch')) clips.catch = AA.clip(sk, 1.2, 30, true, t => { const u = t / 1.2, w = u * PI * 2, k2 = 0.5 + 0.5 * sin(w * 2);
      return Object.assign(wings(80, 48 + 14 * k2, 18 * k2), legs(-70), { root: [-42, 0, 0], neck: [32, 0, 0], head: [12, 0, 0], tail: [12, 0, 0], move: [0, 0.05 * L, 0] }); });
    const out = RM.done(id, P, { skeleton: sk.toJSON(), clips, walkSpeed: S.walkSpeed, runSpeed: S.runSpeed, flySpeed: S.flySpeed, stoopSpeed: S.stoopSpeed, collider: { type: 'sphere', radius: L * 0.5, center: [0, yb, 0] } });
    return LP.scaleOut(out, p.size);
  }
  const BCLIPS = names => names.map(n => [n, { idle: 'وقوف', walk: 'مشي', run: 'ركض', fly: 'طيران', alert: 'منتبه', glide: 'انزلاق', stoop: 'انقضاض', catch: 'يمسك الطريدة' }[n]]);

  // ---------- الحبارى ----------
  RM.def('houbara', { name: 'حبارى', nameEn: 'Houbara bustard', group: 'arabia',
    schema: [sizeKey(1, 0.6, 1.3), { key: 'display', label: 'ريش الرقبة منفوش', type: 'bool', def: false }],
    presets: { 'ذكر يستعرض': { display: true } },
    clips: BCLIPS(['idle', 'walk', 'run', 'fly', 'alert']),
    generate: (p, q) => {
      const sand = RM.c('#c9a87a'), speck = RM.c('#6a5038'), white = RM.c('#f1ebe0'), black = RM.c('#2a2220'), grey = RM.c('#b8ad9c');
      const S = { len: 0.42, yb: 0.36, bodyW: 0.1, bodyUp: 0.09, bodyDown: 0.1, legX: 0.04, legZ: 0.0, legLen: 0.3, legR: 0.011, toe: 0.035, legCol: RM.c('#c9b48a'),
        headAt: [0, 0.68, 0.28], headR: 0.042, neckR: [0.062, 0.04], neckCol: grey, eye: 0.009, eyeRing: RM.c('#e0c070'),
        beak: { len: 0.035, r: 0.01, col: RM.c('#5a4a3a'), drop: 0.15 },
        col: { base: sand, wing: sand, under: white },
        bodyCol: (cc, pt, rng) => cc < -0.3 ? white : ((Math.abs(sin(pt[2] * 160 + pt[0] * 90)) > 0.85 && cc > 0) ? speck : sand),
        headCol: d => d[1] > 0.5 ? mixc(grey, white, 0.4) : grey,
        head2: (B, Dk, Y, sk, hc) => { on(Y, sk, 'head'); LP.prism(Y, add(hc, [0, 0.04, -0.01]), add(hc, [0, 0.07, -0.04]), 0.008, 0.002, 4, white); LP.prism(Y, add(hc, [0, 0.04, 0]), add(hc, [0, 0.065, -0.05]), 0.006, 0.001, 4, black); },
        extra: (B, Dk, Y, sk, rng, gm) => { // خط الرقبة الأسود على جانبي الرقبة، وطوق ريش أبيض تحته
          auto(Dk, sk, ['root', 'neck', 'head'], 5); auto(Y, sk, ['root', 'neck'], 5);
          const big = p.display ? 1.7 : 1;
          for (const s2 of [1, -1]) {
            const a = add(V.lerp(gm.nkS, gm.hc, 0.3), [s2 * 0.042, 0, 0.006]), b = add(V.lerp(gm.nkS, gm.hc, 0.68), [s2 * 0.032, 0, 0.006]);
            LP.prism(Dk, a, b, 0.011, 0.008, 4, black, { sx: 0.5 });
            RM.blob(Y, add(V.lerp(gm.nkS, gm.hc, 0.22), [s2 * 0.045 * big, -0.01, -0.01]), [0.03 * big, 0.045 * big, 0.03 * big], d => d[1] > 0.5 ? black : white, rng, { jitter: 0.3, detail: 0, flat: 1 });
          } },
        tailLen: 0.13, tailW: [0.035, 0.06], tailTop: sand, tailUnder: white, tailBand: black,
        span: 0.62, hand: 0.5, wing: { cIn: 0.2, cTip: 0.08, sweep: 0.06, droop: 0.25, top: sand, under: white, tip: black, tipFrom: 0.6 },
        walkDur: 0.9, walkSpeed: 0.55, runSpeed: 5, flySpeed: 11, flapDur: 0.42, flapAmp: 34, flyNeck: 40, clipSet: ['run', 'alert'] };
      return bird('houbara', S, p, q);
    } });

  // ---------- الدخل ----------
  RM.def('dukhal', { name: 'دخل', nameEn: 'Warbler (dukhal)', group: 'arabia',
    schema: [{ key: 'size', label: 'الحجم', min: 0.8, max: 3, step: 0.1, def: 1, pct: true }, RM.color('color', 'اللون', 'olive', [['olive', 'زيتوني'], ['grey', 'رمادي']])],
    presets: { 'كبير للعرض': { size: 3 } },
    clips: BCLIPS(['idle', 'walk', 'fly']),
    generate: (p, q) => {
      const base = RM.c(p.color === 'grey' ? '#8a8a84' : '#8a8a62'), belly = RM.c('#ddd6b4'), dark = RM.c('#5a5a48');
      const S = { len: 0.075, yb: 0.032, bodyW: 0.019, bodyUp: 0.018, bodyDown: 0.02, legX: 0.007, legLen: 0.02, legR: 0.0018, toe: 0.009, legCol: RM.c('#5a4a3e'),
        headAt: [0, 0.056, 0.035], headR: 0.0115, neckR: [0.013, 0.01], eye: 0.0026, beak: { len: 0.009, r: 0.0022, col: RM.c('#4a3e32'), drop: 0.05 },
        col: { base, wing: dk(base, 0.08), under: belly },
        bodyCol: cc => cc < -0.25 ? belly : base,
        headCol: d => d[1] < -0.3 ? belly : base,
        head2: (B, Dk, Y, sk, hc) => { on(Y, sk, 'head'); for (const s of [1, -1]) LP.prism(Y, add(hc, [s * 0.0095, 0.004, 0.009]), add(hc, [s * 0.0095, 0.005, -0.006]), 0.0015, 0.0012, 3, RM.c('#e8e2c0')); },
        tailLen: 0.04, tailW: [0.006, 0.01], tailTop: dk(base, 0.12), tailUnder: belly,
        span: 0.085, hand: 0.5, wing: { cIn: 0.032, cTip: 0.014, sweep: 0.01, droop: 0.2, top: dk(base, 0.05), under: belly, tip: dark, tipFrom: 0.7 },
        walkDur: 0.35, hop: 0.012, walkSpeed: 0.3, runSpeed: 7, flySpeed: 7, flapDur: 0.14, flapAmp: 48, clipSet: [],
        idle: (sk, wings, legs) => AA.clip(sk, 3, 30, true, t => { const u = t / 3, look = Math.round(sin(t * 2.3) * 2) / 2, flick = pulse(u, 0.4, 0.43, 0.47, 0.5) + pulse(u, 0.8, 0.83, 0.87, 0.9);
          return Object.assign(wings(flick * 10, flick * 12, 0), { head: [4 * sin(t * 3), 40 * look, 10 * look], tail: [18 * flick, 0, 0], move: [0, 0.001 * sin(t * 4), 0] }); }) };
      return bird('dukhal', S, p, q);
    } });

  // ---------- الصقر ----------
  const FALCON = { saker: { back: '#8a6648', under: '#e6d6bc', head: '#c4a888', streak: '#7a5a42', tip: '#4a3a30' }, peregrine: { back: '#5e6470', under: '#ece4d6', head: '#2e3036', streak: '#4a4e58', tip: '#2e3036' }, gyr: { back: '#ece6dc', under: '#f4f0e8', head: '#ece6dc', streak: '#5a5a5e', tip: '#3a3a40' } };
  RM.def('falcon', { name: 'صقر', nameEn: 'Falcon', group: 'arabia',
    schema: [sizeKey(1, 0.8, 1.3), RM.color('kind', 'النوع', 'saker', [['saker', 'حر'], ['peregrine', 'شاهين'], ['gyr', 'جير أبيض']]), { key: 'hood', label: 'برقع', type: 'bool', def: false }, { key: 'jesses', label: 'سبوق (سيور الرجل)', type: 'bool', def: true }],
    presets: { 'شاهين': { kind: 'peregrine' }, 'جير مبرقع': { kind: 'gyr', hood: true } },
    clips: BCLIPS(['idle', 'fly', 'glide', 'stoop', 'catch']),
    generate: (p, q) => {
      const F = FALCON[p.kind] || FALCON.saker, back = RM.c(F.back), under = RM.c(F.under), headC = RM.c(F.head), streak = RM.c(F.streak), tip = RM.c(F.tip), yel = RM.c('#e0b84a');
      const S = { len: 0.3, yb: 0.13, bodyW: 0.065, bodyUp: 0.06, bodyDown: 0.072, legX: 0.032, legZ: 0.02, legLen: 0.07, legR: 0.008, toe: 0.03, legCol: yel, talons: true, pants: under,
        jesses: p.jesses ? RM.c('#6a4a32') : null,
        headAt: [0, 0.2, 0.15], headR: 0.042, neckR: [0.05, 0.04], neckCol: under, eye: 0.011, eyeRing: yel,
        beak: { len: 0.026, r: 0.012, col: RM.c('#5a6070'), drop: 0.35, hook: true, cere: yel, y: -0.008 },
        col: { base: back, wing: back, under },
        bodyCol: (cc, pt) => cc < -0.15 ? ((Math.abs(sin(pt[2] * 140)) > 0.82 && cc > -0.85) ? streak : under) : (cc > 0.4 && Math.abs(sin(pt[2] * 90 + 0.5)) > 0.9 ? dk(back, 0.12) : back),
        headCol: d => (d[1] < -0.2 && d[2] > -0.2) ? under : headC,
        head2: (B, Dk, Y, sk, hc) => { on(Dk, sk, 'head'); for (const s of [1, -1]) LP.prism(Dk, add(hc, [s * 0.036, 0.0, 0.012]), add(hc, [s * 0.03, -0.035, 0.01]), 0.007, 0.005, 3, p.kind === 'gyr' ? streak : tip); // خط الشارب
          if (p.hood) { const P2 = RM.c('#7a4a2a'); on(Dk, sk, 'head'); LP.ico(Dk, add(hc, [0, 0.008, -0.004]), [0.047, 0.044, 0.049], 1, d => d[1] > 0.6 ? dk(P2, 0.15) : P2); LP.prism(Dk, add(hc, [0, 0.045, -0.005]), add(hc, [0, 0.075, -0.012]), 0.006, 0.012, 4, RM.c('#c9a24a')); } },
        tailLen: 0.17, tailW: [0.03, 0.05], tailTop: back, tailUnder: under, tailBand: tip,
        span: 0.5, hand: 0.48, wing: { cIn: 0.16, cTip: 0.035, sweep: 0.1, droop: 0.22, taper: 0.9, top: back, under: mixc(under, back, 0.15), tip, tipFrom: 0.68, bar: dk(back, 0.06) },
        walkDur: 0.6, walkSpeed: 0.3, runSpeed: 18, flySpeed: 18, stoopSpeed: 35, flapDur: 0.36, flapAmp: 36, clipSet: ['glide', 'stoop', 'catch'],
        // جالس منتصب على اليد: الجسم مائل للأعلى والرجلان رأسيتان، والقدمان ثابتتان عند الأصل
        idle: (sk, wings, legs) => { const r = [0, 0.13, 0], th = -52, hip = [0, 0.13 - 0.072 * 0.6, 0.02], mv = keepPoint(hip, r, th);
          return AA.clip(sk, 5, 30, true, t => { const u = t / 5, look = Math.round(sin(t * 1.2) * 2) / 2, rouse = pulse(u, 0.72, 0.76, 0.84, 0.88);
            return Object.assign(wings(rouse * 18, rouse * 14, 0), legs(-th), { root: [th + 2 * sin(t * 1.5), 0, 0], neck: [-th * 0.55, 0, 0], head: [-th * 0.35 + 4 * sin(t * 2), 40 * look, 0], tail: [-12, 5 * rouse * sin(t * 20), 0], move: mv }); }); } };
      return bird('falcon', S, p, q);
    } });
})(typeof window !== 'undefined' ? window : globalThis);

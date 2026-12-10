// Aboden Assets — country/physics.js — فيزياء «دولة عبودين».
// مركبات بنموذج الدراجة (bicycle model): انزلاق الإطارات وقوة الكفرات المحدودة بالاحتكاك، انتقال الوزن عند التسارع والفرامل،
// قوة المكينة حسب القدرة، مقاومة الهواء والتدحرج حسب الأرض، الميلان والجاذبية، الطيران عن الطعوس والهبوط،
// ونوابض تهز جسم السيارة (غطس بالفرامل، رفعة بالتسارع، ميلان بالمنعطفات).
// والتصادم: صناديق مدوّرة (OBB) بنظرية المحور الفاصل، مع دفعات (impulses) تحفظ الزخم بين السيارات وتلف السيارة حول نقطة الضربة.
(function (g) {
  'use strict';
  const PH = g.CPHYS = {};
  const G = 9.81, clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // ---------- مواصفات المركبات ----------
  // m كتلة كغ، P قدرة واط، top سرعة قصوى م/ث، steer أقصى زاوية دركسون، cg ارتفاع مركز الثقل، grip مضاعف التماسك
  // d قابلية الهجولة (0..1): دفع خلفي يكسر التماسك بالبنزين، وانزلاق يثبت بعد ما ينكسر الكفر؛ heavy للكبيرة (عزم دوران أثقل وتنزلق ببطء)
  const SPEC = {
    _car: { m: 1350, acc: 4.4, P: 115e3, top: 52, steer: 0.6, cg: 0.55, grip: 1, d: 1 },
    kit_sedan: { m: 1350, acc: 4.4, P: 115e3, top: 52, steer: 0.6, cg: 0.5, grip: 1, d: 1 },
    kit_suv: { m: 2100, acc: 4.0, P: 180e3, top: 50, steer: 0.55, cg: 0.75, grip: 0.97, d: 0.9 },
    kit_van: { m: 2200, acc: 3.0, P: 120e3, top: 40, steer: 0.55, cg: 0.85, grip: 0.95, d: 0.7 },
    kit_pickup: { m: 1900, acc: 3.8, P: 150e3, top: 46, steer: 0.55, cg: 0.7, grip: 0.95, d: 0.95 },
    kit_bus: { m: 11000, acc: 1.4, P: 230e3, top: 29, steer: 0.5, cg: 1.25, grip: 0.9, d: 0.28, heavy: 1 },
    kit_truck: { m: 8000, acc: 1.6, P: 200e3, top: 30, steer: 0.5, cg: 1.1, grip: 0.9, d: 0.3, heavy: 1 },
    kit_motorbike: { m: 260, acc: 6.0, P: 60e3, top: 55, steer: 0.5, cg: 0.6, grip: 1.05, d: 0.5 },
    jeep: { m: 2400, acc: 4.2, P: 210e3, top: 50, steer: 0.55, cg: 0.8, grip: 1, offroad: 1, d: 0.95 },
    pickup: { m: 1900, acc: 3.8, P: 155e3, top: 46, steer: 0.55, cg: 0.72, grip: 0.95, offroad: 0.6, d: 0.95 },
    lorry: { m: 7000, acc: 1.5, P: 160e3, top: 28, steer: 0.5, cg: 1.15, grip: 0.9, d: 0.3, heavy: 1 },
    wayt: { m: 9500, acc: 1.3, P: 190e3, top: 26, steer: 0.48, cg: 1.25, grip: 0.9, d: 0.26, heavy: 1 },
    mil_tank: { m: 42000, acc: 1.1, P: 1100e3, top: 18, steer: 0.9, cg: 1.0, grip: 1.4, offroad: 1, tracks: true, d: 0 },
    mil_apc: { m: 15000, acc: 1.8, P: 330e3, top: 25, steer: 0.55, cg: 1.0, grip: 1.1, offroad: 1, d: 0.3, heavy: 1 },
    mil_army_truck: { m: 9000, acc: 1.6, P: 220e3, top: 27, steer: 0.5, cg: 1.2, grip: 0.95, offroad: 0.8, d: 0.3, heavy: 1 },
    mil_patrol_vehicle: { m: 2600, acc: 3.6, P: 220e3, top: 42, steer: 0.55, cg: 0.85, grip: 1, offroad: 1, d: 0.9 }
  };
  PH.spec = id => SPEC[id] || SPEC._car;

  // ---------- أنواع الأرض ----------
  // mu تماسك، roll مقاومة تدحرج (نسبة من الوزن)، sink غوص بصري
  const SURF = {
    road: { mu: 1.0, roll: 0.013, sink: 0, name: 'أسفلت' }, wet: { mu: 0.68, roll: 0.015, sink: 0, name: 'أسفلت مبلول' },
    dirt: { mu: 0.78, roll: 0.035, sink: 0.01, drag: 0.0012, name: 'تراب' }, plain: { mu: 0.72, roll: 0.05, sink: 0.02, drag: 0.0022, name: 'سهل' },
    nafud: { mu: 0.58, roll: 0.13, sink: 0.07, drag: 0.006, name: 'رمل' }, jebel: { mu: 0.85, roll: 0.05, sink: 0, drag: 0.002, name: 'صخر' },
    wadi: { mu: 0.7, roll: 0.06, sink: 0.03, drag: 0.003, name: 'وادي' }, town: { mu: 0.8, roll: 0.03, sink: 0.01, name: 'أرض' }, city: { mu: 0.95, roll: 0.015, sink: 0, name: 'بلاط' }
  };
  PH.SURF = SURF;

  // يجهّز حالة الفيزياء لسيارة (أول مرة)
  PH.init = function (c) {
    const s = PH.spec(c.id); c.ph = c.ph || {};
    const L = Math.max(1.6, c.hl * 1.55); // قاعدة العجلات تقريباً
    Object.assign(c.ph, { m: s.m, I: s.m * ((c.hl * 2) ** 2 + (c.hw * 2) ** 2) / 12 * (s.heavy ? 1.5 : 1), beta: 0, drift: 0, L, a: L * 0.48, b: L * 0.52, s, u: c.v || 0, w: 0, r: 0, delta: 0, ax: 0, ay: 0, vy: 0, air: 0,
      sp: 0, spv: 0, sr: 0, srv: 0, bob: 0, bobv: 0, k: s.P / Math.pow(s.top, 3) });
    return c.ph;
  };

  // خطوة سيارة اللاعب. env: { groundAt(x,z), surfaceAt(x,z) → SURF، wet }
  // input: { gas 0..1, brake 0..1, steer -1..1 (موجب = يمين), hand bool }
  PH.step = function (c, I, dt, env) {
    const p = c.ph || PH.init(c), s = p.s, m = p.m;
    const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; // خطوات صغيرة للثبات
    let landed = 0;
    for (let k = 0; k < n; k++) {
      const surf = env.surfaceAt(c.x, c.z), mu = surf.mu * s.grip * (surf === SURF.nafud && s.offroad ? 1 + 0.5 * s.offroad : 1), rollC = surf.roll * (s.offroad && surf.sink ? 1 - 0.5 * s.offroad : 1);
      const sn = Math.sin(c.h), cs = Math.cos(c.h);
      // الدركسون: أقل زاوية كل ما زادت السرعة، وحركته بسرعة محدودة
      // وقت الهجولة: عكس الدركسون (باتجاه الانزلاق) يكون كامل بدون تخفيف السرعة عشان تقدر تمسكها
      const st = I.steer || 0, counter = p.drift > 0.15 && Math.sign(-st) === Math.sign(p.beta) && st !== 0;
      const want = -st * s.steer * (counter ? 0.55 : 1 / (1 + p.u * p.u / (220 + 260 * p.drift * s.d)));
      p.delta += clamp(want - p.delta, -(2.6 + 2.4 * p.drift) * h, (2.6 + 2.4 * p.drift) * h);
      const grounded = p.air <= 0;
      // ---- القوى الطولية ----
      const N = m * G * Math.cos(c.pitch || 0), slopeF = -m * G * Math.sin(c.pitch || 0); // الميلان: الطلعة تبطّئ والنزلة تسرّع
      let Fx = 0;
      if (grounded) {
        const au = Math.abs(p.u);
        if (I.gas > 0) { if (p.u < -0.5) Fx += -Math.sign(p.u) * m * 8 * I.gas; else Fx += Math.min(m * Math.min(s.acc || 4, G * mu * 0.75), s.P / Math.max(au, 3)) * I.gas; } // كيف تتحرك قدّام
        if (I.brake > 0) { if (p.u > 0.6) Fx -= m * 8.5 * mu * I.brake; else Fx += -Math.min(m * G * mu * 0.5, s.P * 0.35 / Math.max(au, 2)) * I.brake * (p.u > -9 ? 1 : 0); } // فرامل، وإذا وقفت رجوع
        if (I.hand) Fx -= Math.sign(p.u) * Math.min(au * m / h * 0.5, m * 4.5 * mu);
        Fx -= rollC * N * Math.sign(p.u) * Math.min(1, au * 2) + p.k * p.u * au * (1 + 0.6 * (s.tracks ? 1 : 0)) + (surf.drag || 0) * (1 - 0.45 * (s.offroad || 0)) * m * p.u * au; // تدحرج + هواء + غوص الرمل
        Fx += slopeF;
        if (I.gas > 0 && p.drift > 0.2 && p.u > 4) Fx += m * 2.2 * s.d * Math.min(1, p.drift) * I.gas; // تحافظ على سرعتها وهي منزلقة
      } else Fx -= p.k * p.u * Math.abs(p.u);
      // ---- انتقال الوزن ----
      const Nf = Math.max(0.15 * N, N * p.b / p.L - m * p.ax * s.cg / p.L), Nr = Math.max(0.15 * N, N * p.a / p.L + m * p.ax * s.cg / p.L);
      // ---- قوة الكفرات الجانبية ----
      let Fyf = 0, Fyr = 0, r = p.r;
      const au = Math.abs(p.u);
      if (grounded) {
        if (au < 2.5) { // سرعة بطيئة: نموذج حركي (بدون انزلاق) عشان ما يرتجف وقت الوقوف
          const rk = p.u * Math.tan(p.delta) / p.L; p.r += (rk - p.r) * Math.min(1, h * 12); p.w *= Math.exp(-h * 10); r = p.r;
        } else {
          const Cf = 8 * Nf, Cr = 11 * Nr * (I.hand ? 0.5 : 1);
          const af = Math.atan2(p.w + p.a * r, au) - p.delta * Math.sign(p.u), ar = Math.atan2(p.w - p.b * r, au);
          // دائرة الاحتكاك للكفر الخلفي (دفع خلفي): البنزين القوي ياكل من التماسك الجانبي فينكسر الخلفي (هجولة)
          const drive = I.gas > 0 && p.u > 0 ? Math.min(s.P / Math.max(au, 3), m * 9) * I.gas * s.d * (s.heavy ? 0.5 : 1) : 0;
          let lr = mu * Nr * 1.08 * (I.hand ? 0.36 + 0.1 * (1 - s.d) : 1);
          lr = Math.sqrt(Math.max(lr * lr * 0.09, lr * lr - (drive * 0.95) ** 2));
          const lf = mu * Nf;
          // الكفر بعد ما ينزلق يمسك أقل من قمته (احتكاك انزلاق) — هذا اللي يخلي الانزلاق يثبت وتقدر تسحبه
          const slide = (F, lim) => { const sat = Math.abs(F) / lim; return sat <= 1 ? F : Math.sign(F) * lim * (1 - (0.2 * s.d + 0.04) * Math.min(1, (sat - 1) * 1.5)); };
          Fyf = slide(-Cf * af, lf); Fyr = slide(-Cr * ar, lr);
          if (s.tracks) { Fyr = clamp(-Cr * ar, -mu * Nr * 1.7, mu * Nr * 1.7); }
          // مساعد الهجولة: لا تلف السيارة على نفسها إلا بالهاندبريك (دوران «تخميس»)، ولو زاد الانزلاق يرجّعها بهدوء
          const b = Math.atan2(p.w, au);
          if (!I.hand && Math.abs(b) > 0.9) p.r *= Math.exp(-h * (Math.abs(b) - 0.9) * 9);
          // مساعد الهجولة (مثل ألعاب السيارات): وأنت منزلق ودايس بنزين، الدركسون يتحكم بزاوية الانزلاق نفسها:
          // بدون دركسون تثبت على ~٢٥°، لداخل المنعطف تعمق لين ~٤٥°، وعكسها تعدّل وتطلع منها
          if (!I.hand && p.drift > 0.3 && I.gas > 0 && s.d > 0.4 && p.u > 3) {
            const into = st * Math.sign(b), bt = Math.sign(b) * (0.44 + 0.34 * into);
            p.r += -(bt - b) * 8 * s.d * Math.min(1, p.drift) * h;
            if (Math.abs(b) > Math.abs(bt) + 0.12 && Math.sign(-p.r) === Math.sign(b)) p.r *= Math.exp(-h * 7 * s.d); // يمسك الدوران الزايد قبل لا تلف
          }
          // الكبيرة: ما تنزلق بسهولة وتهدأ بسرعة
          if (s.heavy) p.r *= Math.exp(-h * 0.6 * Math.abs(b));
        }
      }
      // ---- المعادلات ----
      const du = (Fx - Fyf * Math.sin(p.delta)) / m + p.w * p.r;
      const dw = (Fyf * Math.cos(p.delta) + Fyr) / m - p.u * p.r;
      const dr = (p.a * Fyf * Math.cos(p.delta) - p.b * Fyr) / p.I;
      p.u += du * h; p.w += dw * h; if (au >= 2.5 && grounded) p.r += dr * h; else if (!grounded) p.r *= Math.exp(-h * 0.3);
      if (s.tracks && grounded && au < 3) p.r += (-(I.steer || 0) * 0.7 - p.r) * Math.min(1, h * 6); // الدبابة تلف بمكانها
      if (grounded && !I.gas && Math.abs(p.u) < 0.25 && !I.brake) p.u *= Math.exp(-h * 6);
      p.beta = Math.atan2(p.w, Math.max(1, Math.abs(p.u))); p.drift += (clamp((Math.abs(p.beta) - 0.08) * 3, 0, 1.5) * (Math.abs(p.u) > 4 ? 1 : 0) - p.drift) * Math.min(1, h * 6);
      p.ax += (du - p.ax) * Math.min(1, h * 8); p.ay += (dw + p.u * p.r - p.ay) * Math.min(1, h * 8);
      // ---- الحركة ----
      c.h += p.r * h;
      c.x += (sn * p.u + cs * p.w) * h; c.z += (cs * p.u - sn * p.w) * h;
      // ---- الارتفاع: يتبع الأرض أو يطير ----
      // الارتفاع: السيارة تتبع مسار قذيفة (سرعتها العمودية والجاذبية)، والأرض تمسكها إذا ارتفعت فوقه.
      // إذا الأرض نزلت أسرع من الجاذبية تنفصل السيارة، وتعتبر «طايرة» إذا ارتفعت فوق الأرض أكثر من 12 سم
      const gy = env.groundAt(c.x, c.z) - surf.sink, yb = c.y + p.vy * h - 0.5 * G * h * h, vyb = p.vy - G * h;
      if (gy >= yb) { const vg = (gy - c.y) / h; if (p.air && vyb < -1.5) landed = Math.max(landed, -vyb); p.vy = p.air ? Math.max(0, vg) : p.vy + (clamp(vg, -15, 15) - p.vy) * Math.min(1, h * 25); c.y = gy; p.air = 0; }
      else { c.y = yb; p.vy = vyb; if (yb - gy > 0.12) p.air = 1; }
    }
    c.v = p.u;
    // ---- النوابض: غطسة ورفعة وميلان ----
    const tp = clamp(-p.ax * 0.012, -0.07, 0.07) * (p.air ? 0 : 1), tr = clamp(p.ay * 0.011, -0.08, 0.08) * (p.air ? 0 : 1);
    p.spv += ((tp - p.sp) * 90 - p.spv * 11) * dt; p.sp += p.spv * dt;
    p.srv += ((tr - p.sr) * 80 - p.srv * 10) * dt; p.sr += p.srv * dt;
    if (landed > 1.5) p.bobv -= landed * 0.35;
    p.bobv += ((0 - p.bob) * 120 - p.bobv * 12) * dt; p.bob += p.bobv * dt;
    return { landed, slip: Math.abs(p.w) + Math.abs(p.r) * c.hl, drift: p.drift, beta: p.beta, burn: I.gas > 0 && p.u > 0 && p.u < 9 && s.d > 0.5 && I.brake > 0 ? 1 : 0, surf: env.surfaceAt(c.x, c.z) };
  };

  // ---------- التصادم: صناديق مدوّرة ----------
  // صندوق: { x, z, hx, hz, rot } — rot حول y، +z المحلي = (sin rot, cos rot)
  function axes(o) { const c = Math.cos(o.rot), s = Math.sin(o.rot); return [[c, -s], [s, c]]; } // محور x المحلي، ومحور z المحلي
  function verts(o) { const [ax, az] = axes(o), out = []; for (const [u, v] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) out.push([o.x + ax[0] * u * o.hx + az[0] * v * o.hz, o.z + ax[1] * u * o.hx + az[1] * v * o.hz]); return out; }
  function inside(o, x, z, pad) { const [ax, az] = axes(o), dx = x - o.x, dz = z - o.z; return Math.abs(dx * ax[0] + dz * ax[1]) <= o.hx + (pad || 0) && Math.abs(dx * az[0] + dz * az[1]) <= o.hz + (pad || 0); }
  // يرجع { nx, nz (من B إلى A), pen, px, pz (نقطة التلامس) } أو null
  PH.obbHit = function (A, B) {
    const AA = axes(A), BB = axes(B), dx = A.x - B.x, dz = A.z - B.z; let best = null;
    for (const n of [AA[0], AA[1], BB[0], BB[1]]) {
      const ra = A.hx * Math.abs(AA[0][0] * n[0] + AA[0][1] * n[1]) + A.hz * Math.abs(AA[1][0] * n[0] + AA[1][1] * n[1]);
      const rb = B.hx * Math.abs(BB[0][0] * n[0] + BB[0][1] * n[1]) + B.hz * Math.abs(BB[1][0] * n[0] + BB[1][1] * n[1]);
      const d = dx * n[0] + dz * n[1], pen = ra + rb - Math.abs(d); if (pen <= 0) return null;
      if (!best || pen < best.pen) best = { nx: n[0] * Math.sign(d || 1), nz: n[1] * Math.sign(d || 1), pen };
    }
    // نقطة التلامس: متوسط رؤوس كل صندوق داخل الثاني، وإلا منتصف المسافة
    let sx = 0, sz = 0, cnt = 0;
    for (const v of verts(A)) if (inside(B, v[0], v[1], 0.02)) { sx += v[0]; sz += v[1]; cnt++; }
    for (const v of verts(B)) if (inside(A, v[0], v[1], 0.02)) { sx += v[0]; sz += v[1]; cnt++; }
    if (cnt) { best.px = sx / cnt; best.pz = sz / cnt; } else { best.px = (A.x + B.x) / 2; best.pz = (A.z + B.z) / 2; }
    return best;
  };
  // صندوق السيارة الحالي
  PH.carBox = c => ({ x: c.x, z: c.z, hx: c.hw * 0.96, hz: c.hl * 0.97, rot: c.h });
  // سرعة نقطة على السيارة (في العالم)
  function pointVel(c, px, pz) {
    const p = c.ph, sn = Math.sin(c.h), cs = Math.cos(c.h);
    let vx = 0, vz = 0, r = 0;
    if (p && c.mode === 'player') { vx = sn * p.u + cs * p.w; vz = cs * p.u - sn * p.w; r = p.r; }
    else if (c.mode === 'ai' && !c.kv) { vx = sn * (c.v || 0); vz = cs * (c.v || 0); }
    if (c.kv) { vx += c.kv.x; vz += c.kv.z; r += c.kv.r; }
    const rx = px - c.x, rz = pz - c.z; // ω × r في المستوى (ω حول y: دوران h يزيد = عكس عقارب من فوق)
    return [vx + r * rz, vz - r * rx];
  }
  // يطبّق دفعة J (في العالم) على سيارة عند نقطة
  function applyImpulse(c, jx, jz, px, pz) {
    const p = c.ph, m = p ? p.m : PH.spec(c.id).m, I = p ? p.I : m * ((c.hl * 2) ** 2 + (c.hw * 2) ** 2) / 12;
    const rx = px - c.x, rz = pz - c.z, dvx = jx / m, dvz = jz / m, dr = (rz * jx - rx * jz) / I;
    if (p && c.mode === 'player') { const sn = Math.sin(c.h), cs = Math.cos(c.h); p.u += dvx * sn + dvz * cs; p.w += dvx * cs - dvz * sn; p.r += dr; }
    else { c.kv = c.kv || { x: 0, z: 0, r: 0 }; c.kv.x += dvx; c.kv.z += dvz; c.kv.r += dr; }
  }
  const massOf = c => c.ph ? c.ph.m : PH.spec(c.id).m, inertiaOf = c => c.ph ? c.ph.I : massOf(c) * ((c.hl * 2) ** 2 + (c.hw * 2) ** 2) / 12;
  // تصادم سيارة مع عائق ثابت: يدفعها برا ويعكس سرعتها عند نقطة الضربة. يرجع سرعة الاصطدام
  PH.resolveStatic = function (c, B, e) {
    const A = PH.carBox(c), hit = PH.obbHit(A, B); if (!hit) return 0;
    c.x += hit.nx * hit.pen; c.z += hit.nz * hit.pen;
    const [vx, vz] = pointVel(c, hit.px, hit.pz), vn = vx * hit.nx + vz * hit.nz; if (vn >= 0) return 0;
    const m = massOf(c), I = inertiaOf(c), rx = hit.px - c.x, rz = hit.pz - c.z, rn = rz * hit.nx - rx * hit.nz;
    const j = -(1 + (e == null ? 0.2 : e)) * vn / (1 / m + rn * rn / I);
    // احتكاك جانبي عند الحك
    const tx = -hit.nz, tz = hit.nx, vt = vx * tx + vz * tz, jt = clamp(-vt / (1 / m) * 0.25, -j * 0.4, j * 0.4);
    applyImpulse(c, hit.nx * j + tx * jt, hit.nz * j + tz * jt, hit.px, hit.pz);
    return -vn;
  };
  // تصادم سيارتين: يحفظ الزخم (الثقيلة تدف الخفيفة)
  PH.resolvePair = function (a, b, e) {
    const A = PH.carBox(a), B = PH.carBox(b), hit = PH.obbHit(A, B); if (!hit) return 0;
    const ma = massOf(a), mb = massOf(b), ia = 1 / ma, ib = 1 / mb, t = ia + ib;
    a.x += hit.nx * hit.pen * ia / t; a.z += hit.nz * hit.pen * ia / t; b.x -= hit.nx * hit.pen * ib / t; b.z -= hit.nz * hit.pen * ib / t;
    const [ax, az] = pointVel(a, hit.px, hit.pz), [bx, bz] = pointVel(b, hit.px, hit.pz), vn = (ax - bx) * hit.nx + (az - bz) * hit.nz; if (vn >= 0) return 0;
    const ra = (hit.pz - a.z) * hit.nx - (hit.px - a.x) * hit.nz, rb = (hit.pz - b.z) * hit.nx - (hit.px - b.x) * hit.nz;
    const j = -(1 + (e == null ? 0.25 : e)) * vn / (ia + ib + ra * ra / inertiaOf(a) + rb * rb / inertiaOf(b));
    applyImpulse(a, hit.nx * j, hit.nz * j, hit.px, hit.pz); applyImpulse(b, -hit.nx * j, -hit.nz * j, hit.px, hit.pz);
    return -vn;
  };
  // حركة سيارة مدفوعة (واقفة أو مرور انضربت): تنزلق وتلف وتوقف بالاحتكاك
  PH.stepKnock = function (c, dt, mu) {
    const k = c.kv; if (!k) return false;
    const sp = Math.hypot(k.x, k.z), dec = (mu || 0.7) * G * dt;
    if (sp > dec) { k.x -= k.x / sp * dec; k.z -= k.z / sp * dec; } else { k.x = 0; k.z = 0; }
    k.r *= Math.exp(-dt * 2.5); if (Math.abs(k.r) < 0.02) k.r = 0;
    c.x += k.x * dt; c.z += k.z * dt; c.h += k.r * dt;
    if (!k.x && !k.z && !k.r) { c.kv = null; return false; }
    return true;
  };
})(typeof window !== 'undefined' ? window : globalThis);

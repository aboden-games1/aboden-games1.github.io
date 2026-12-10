// Aboden Assets — surreal/surreal-assets.js — أصول «عالم الحلم» السريالي، كلها مبنية بالكود.
// الأسلوب: لوحات زيتية ناعمة مطفية — كائنات بأجسام بسيطة مدوّرة وعيون نقط صغيرة، مناقير وقرون وآذان،
// نباتات مجسّات شوكية، خيوط متموجة بالسماء، ثعابين وحلزونات، ساعات ذايبة، فيلة بأرجل طويلة، جزر طايرة، أشجار بعيون، أبواب بالفراغ.
// كل دالة ترجع THREE.Group جاهز، والكائنات والناس ترجع { g, kind, h, parts } وتتحرك بـ SUR.animate.
(function (g) {
  'use strict';
  const SUR = g.SUR = {};
  let T = null;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
  let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }, rr = (a, b) => a + rnd() * (b - a);
  SUR.seed = s => { seed = Math.max(1, Math.floor(s * 7919) % 2147483646); };
  const MAT = {};
  // مادة مطفية (مثل الألوان الزيتية): خشونة كاملة، وشوية «تشبّع» من الإضاءة النصفية
  function mat(c, o) { o = o || {}; const k = c + JSON.stringify(o); if (MAT[k]) return MAT[k];
    const m = new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 1, metalness: 0 }, o)); return (MAT[k] = m); }
  SUR.mat = (c, o) => mat(c, o);
  function mesh(geo, m, cast) { const o = new T.Mesh(geo, m); o.castShadow = cast !== false; o.receiveShadow = true; return o; }
  function at(par, o, y) { o.position.y = y; par.add(o); return o; }
  function V2(x, y) { return new T.Vector2(x, y); } function V3(x, y, z) { return new T.Vector3(x, y, z); }
  function smoothProfile(pts, n) { const c = new T.SplineCurve(pts.map(p => V2(p[0], p[1]))); return c.getPoints(n || 28).map(p => V2(Math.max(0.0001, p.x), p.y)); }
  // جسم مخروطي ناعم من بروفايل [نصف القطر، الارتفاع]
  function lathe(pts, segs, n) { const g = new T.LatheGeometry(smoothProfile(pts, n), segs || 28); g.computeVertexNormals(); return g; }
  // أنبوب على منحنى مع تدرّج السماكة
  function taperTube(points, r0, r1, segs, rad) {
    const curve = new T.CatmullRomCurve3(points.map(p => V3(p[0], p[1], p[2]))), geo = new T.TubeGeometry(curve, segs || 24, 1, rad || 8, false), P = geo.attributes.position, N = (segs || 24) + 1, R = (rad || 8) + 1;
    const fr = curve.computeFrenetFrames(segs || 24, false);
    for (let i = 0; i < N; i++) { const t = i / (N - 1), c = curve.getPointAt(t), r = lerp(r0, r1, t);
      for (let j = 0; j < R; j++) { const k = i * R + j, v = V3(P.getX(k), P.getY(k), P.getZ(k)).sub(c); P.setXYZ(k, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r); } }
    geo.computeVertexNormals(); return geo;
  }
  function sphere(r, sx, sy, sz, seg) { const g = new T.SphereGeometry(r, seg || 18, Math.max(8, (seg || 18) * 0.7 | 0)); g.scale(sx || 1, sy || 1, sz || 1); return g; }

  // ---------- قوام مرسوم ----------
  function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; }
  let CLOCKTEX = null;
  function clockTex() { return CLOCKTEX || (CLOCKTEX = canvasTex(256, 256, (x, w) => {
    x.fillStyle = '#efe6cf'; x.fillRect(0, 0, w, w); const r = w / 2; x.strokeStyle = '#2b2622'; x.lineWidth = 6; x.beginPath(); x.arc(r, r, r - 10, 0, TAU); x.stroke();
    x.fillStyle = '#2b2622'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.beginPath(); x.arc(r + Math.sin(a) * (r - 30), r - Math.cos(a) * (r - 30), i % 3 ? 4 : 7, 0, TAU); x.fill(); }
    x.lineCap = 'round'; x.lineWidth = 9; x.beginPath(); x.moveTo(r, r); x.lineTo(r + 50, r - 40); x.stroke(); x.lineWidth = 5; x.beginPath(); x.moveTo(r, r); x.lineTo(r - 20, r - 85); x.stroke();
    x.beginPath(); x.arc(r, r, 9, 0, TAU); x.fill(); })); }
  let FENCETEX = null;
  function fenceTex() { return FENCETEX || (FENCETEX = (() => { const t = canvasTex(128, 128, (x, w) => { x.clearRect(0, 0, w, w); x.strokeStyle = 'rgba(120,118,112,1)'; x.lineWidth = 3;
    for (let i = -w; i < w * 2; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + w, w); x.stroke(); x.beginPath(); x.moveTo(i + w, 0); x.lineTo(i, w); x.stroke(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })()); }

  SUR.init = function (THREE) { T = THREE; };

  // ======================================================================
  // الكائنات
  // ======================================================================
  // بروفايل الجسم: h طول، wb عرض تحت، wm وسط، wt فوق، top استدارة الرأس (0 مسطح .. 1 قبة)
  function bodyPts(h, wb, wm, wt, top) {
    top = top == null ? 0.6 : top;
    return [[0.001, 0], [wb * 0.8, 0.012 * h], [wb, 0.1 * h], [lerp(wb, wm, 0.6), 0.3 * h], [wm, 0.5 * h], [lerp(wm, wt, 0.7), 0.72 * h], [wt, (0.86 - 0.08 * top) * h], [wt * (0.82 - 0.2 * top), (0.95 - 0.02 * top) * h], [wt * 0.35 * (1 - top * 0.6), h], [0.001, h]];
  }
  function rAtFn(pts) { const P = smoothProfile(pts, 60); return y => { for (let i = 1; i < P.length; i++) if (P[i].y >= y) { const a = P[i - 1], b = P[i], t = (y - a.y) / Math.max(1e-6, b.y - a.y); return lerp(a.x, b.x, t); } return 0.01; }; }

  // تعريف الكائنات (من اللوحات المرجعية + زيادات)
  const C = SUR.CREATURES = {
    shade_cat: { name: 'قطّ الظل', col: '#1d2620', h: 1.75, wb: 0.36, wm: 0.38, wt: 0.3, top: 0.5, leg: 0.22, face: '#b8c79a', ears: 'cat', arms: 1, whistle: '#3d5236', depth: 0.88 },
    horn_rabbit: { name: 'أرنب القرون', col: '#ece8df', h: 1.05, wb: 0.2, wm: 0.21, wt: 0.17, top: 0.8, leg: 0.2, horns: 'long', hornCol: '#ece8df', arms: 1, depth: 0.85 },
    pink_snout: { name: 'أبو خشم', col: '#c8909c', h: 0.95, wb: 0.27, wm: 0.28, wt: 0.22, top: 0.9, leg: 0.12, snout: 0.42, ears: 'tiny', arms: 1, armUp: 0.7, depth: 0.9 },
    tall_crown: { name: 'الطويل أبو تاج', col: '#18191b', h: 2.7, wb: 0.3, wm: 0.27, wt: 0.17, top: 0.85, leg: 0.16, crown: 3, whistle: '#f1ece4', depth: 0.85, armless: 1 },
    crow_skull: { name: 'أبو منقار', col: '#2a292d', h: 1.55, wb: 0.42, wm: 0.45, wt: 0.36, top: 0.95, leg: 0.12, skull: '#ece4cf', arms: 0, depth: 0.95 },
    spiky_cream: { name: 'المسنّن', col: '#eee4c6', h: 1.15, wb: 0.26, wm: 0.27, wt: 0.22, top: 0.85, leg: 0.16, dorsal: 6, horns: 'nub', hornCol: '#eee4c6', arms: 1, depth: 0.9 },
    green_chick: { name: 'الصوص الأخضر', col: '#8ba35b', h: 0.72, wb: 0.24, wm: 0.24, wt: 0.18, top: 1, leg: 0.08, beak: [0.16, '#e3dcc5'], arms: 1, depth: 0.95 },
    pink_horned: { name: 'الوردي أبو قرون', col: '#d79c8f', h: 1.6, wb: 0.27, wm: 0.27, wt: 0.24, top: 0.35, leg: 0.24, horns: 'short', hornCol: '#d79c8f', pig: 1, arms: 1, clasp: 1, depth: 0.88 },
    ivory_beak: { name: 'البطريق العاجي', col: '#ebe3cd', h: 1.25, wb: 0.2, wm: 0.22, wt: 0.16, top: 0.95, leg: 0.16, beak: [0.3, '#ebe3cd', -0.5], arms: 1, armTight: 1, depth: 0.85 },
    // زيادات للمناطق الثانية
    moon_blob: { name: 'كائن القمر', col: '#d8d3ee', h: 1.0, wb: 0.32, wm: 0.34, wt: 0.3, top: 1, leg: 0.1, arms: 1, glow: '#fff6c8', depth: 1, antenna: 1 },
    sand_ghost: { name: 'شبح الرمل', col: '#d8b47a', h: 1.4, wb: 0.34, wm: 0.26, wt: 0.2, top: 0.9, leg: 0.0, drape: 1, arms: 1, depth: 0.9 },
    eye_stalk: { name: 'أبو عين', col: '#4b3f63', h: 1.3, wb: 0.28, wm: 0.24, wt: 0.12, top: 0.4, leg: 0.12, bigEye: 1, arms: 0, depth: 0.95 }
  };

  SUR.creature = function (kind, opt) {
    opt = opt || {}; const D = Object.assign({}, C[kind] || C.horn_rabbit, opt); SUR.seed((opt.seed || 1) * 13 + kind.length);
    const G = new T.Group(), body = new T.Group(), parts = { body, legs: [], arms: [], eyes: [], ribbon: null, head: null }; G.add(body);
    const h = D.h * (opt.scale || 1), leg = D.leg * (opt.scale || 1), bh = h - leg, k = bh / D.h, pts = bodyPts(bh, D.wb * k, D.wm * k, D.wt * k, D.top), rAt = rAtFn(pts), dz = D.depth || 0.9;
    const M = mat(D.col), dark = mat('#141313'), ivory = mat(D.hornCol || '#ece4cf');
    const bgeo = lathe(pts, 30, 40); bgeo.scale(1, 1, dz); const bm = mesh(bgeo, M); bm.position.y = leg; body.add(bm);
    if (D.drape) { // ذيل مثل الشرشف بدل الرجلين
      const sk = lathe([[0.001, -0.02], [D.wb * k * 1.15, 0.0], [D.wb * k * 1.05, bh * 0.25], [D.wm * k, bh * 0.4], [0.001, bh * 0.42]], 26, 20); sk.scale(1, 1, dz); body.add(mesh(sk, M));
    }
    // الرجلين: قصيرة ومدوّرة
    if (leg > 0.01) for (const s of [-1, 1]) {
      const L = new T.Group(); L.position.set(s * D.wb * k * 0.45, leg + 0.02, 0); body.add(L);
      const lg = lathe([[0.001, -leg - 0.02], [D.wb * k * 0.26, -leg], [D.wb * k * 0.25, -leg * 0.5], [D.wb * k * 0.3, 0.02], [0.001, 0.06]], 14, 14); lg.scale(1, 1, 1.1);
      L.add(mesh(lg, M)); parts.legs.push(L);
    }
    const front = y => rAt(y) * dz; // سطح الوجه
    // الوجه الفاتح (قطّ الظل)
    let eyeY = bh * (D.face ? 0.8 : D.skull ? 0.7 : 0.82), eyeX = D.wt * k * 0.32, eyeZ = front(eyeY), eyeR = 0.02 + 0.012 * D.h * 0.5;
    if (D.face) { const fr = D.wt * k * 0.62, fg = sphere(fr, 1, 1.05, 0.35, 24), f = mesh(fg, mat(D.face)); f.position.set(0, leg + eyeY - 0.02, front(eyeY) - fr * 0.1); body.add(f); eyeZ = front(eyeY) + fr * 0.22; eyeX = fr * 0.4; }
    if (D.ears === 'cat') for (const s of [-1, 1]) { const e = new T.ConeGeometry(D.wt * k * 0.32, D.wt * k * 0.9, 12); const o = mesh(e, M); o.position.set(s * D.wt * k * 0.55, leg + bh * 0.97, 0); o.rotation.z = -s * 0.28; o.scale.z = 0.6; body.add(o); }
    if (D.ears === 'tiny') for (const s of [-1, 1]) { const o = mesh(sphere(D.wt * k * 0.22, 1, 1.3, 0.6), M); o.position.set(s * D.wt * k * 0.55, leg + bh * 0.95, -0.02); o.rotation.z = -s * 0.5; body.add(o); }
    if (D.horns) {
      const L = D.horns === 'long' ? h * 0.45 : D.horns === 'short' ? h * 0.18 : h * 0.07, r0 = D.wt * k * (D.horns === 'long' ? 0.28 : 0.2);
      for (const s of [-1, 1]) { const x0 = s * D.wt * k * 0.5, y0 = leg + bh * 0.93, p = D.horns === 'long' ? [[x0, y0, 0], [x0 + s * L * 0.25, y0 + L * 0.45, 0.01], [x0 + s * L * 0.18, y0 + L * 0.85, 0], [x0 - s * L * 0.02, y0 + L, -0.02]] : [[x0, y0, 0], [x0 + s * L * 0.3, y0 + L * 0.6, 0], [x0 + s * L * 0.15, y0 + L, 0]];
        body.add(mesh(taperTube(p, r0, 0.004, 14, 10), ivory)); }
    }
    if (D.crown) for (let i = 0; i < D.crown; i++) { const s = (i - (D.crown - 1) / 2), o = mesh(new T.ConeGeometry(D.wt * k * 0.2, h * 0.09, 10), M); o.position.set(s * D.wt * k * 0.45, leg + bh + h * 0.03 - Math.abs(s) * 0.02, 0); o.rotation.z = -s * 0.25; body.add(o); }
    if (D.dorsal) for (let i = 0; i < D.dorsal; i++) { const y = bh * (0.35 + 0.1 * i), o = mesh(new T.ConeGeometry(0.035, 0.11, 8), M); o.position.set(-rAt(y) * 0.85, leg + y, -rAt(y) * dz * 0.4); o.rotation.z = Math.PI / 2 + 0.2; o.rotation.y = 0.5; body.add(o); }
    if (D.snout) { const s = D.snout * D.h, o = mesh(lathe([[0.001, 0], [D.wt * k * 0.45, 0.0], [D.wt * k * 0.2, s * 0.5], [D.wt * k * 0.1, s], [0.001, s + 0.02]], 14, 14), M); o.rotation.x = Math.PI / 2 - 0.12; o.position.set(0, leg + bh * 0.76, front(bh * 0.76) - D.wt * k * 0.3); body.add(o); eyeY = bh * 0.86; eyeZ = front(eyeY); }
    if (D.beak) { const [bl, bc, tilt] = D.beak, s = bl * D.h, o = mesh(lathe([[0.001, 0], [D.wt * k * 0.32, 0], [D.wt * k * 0.18, s * 0.6], [0.001, s]], 12, 14), mat(bc)); o.rotation.x = Math.PI / 2 + (tilt || 0) * 0.5; o.position.set(0, leg + bh * 0.8, front(bh * 0.8) - 0.02); body.add(o); eyeY = bh * 0.88; eyeZ = front(eyeY); eyeX = D.wt * k * 0.45; }
    if (D.skull) { // رأس جمجمة طير بمنقار طويل معقوف
      const H = new T.Group(); H.position.set(0, leg + bh * 0.86, front(bh * 0.86) * 0.62); body.add(H); parts.head = H;
      const sk = mesh(sphere(D.wt * k * 0.62, 1, 0.9, 1.05, 22), mat(D.skull)); H.add(sk);
      H.add(mesh(taperTube([[0, 0.02, D.wt * k * 0.4], [0, -0.02, D.wt * k * 0.9], [0, -0.12, D.wt * k * 1.3], [0, -0.26, D.wt * k * 1.45]], D.wt * k * 0.3, 0.008, 16, 12), mat(D.skull)));
      eyeY = 0; eyeZ = D.wt * k * 0.42; eyeX = D.wt * k * 0.3;
      for (const s of [-1, 1]) { const e = mesh(sphere(eyeR, 1, 1, 0.5, 10), dark, false); e.position.set(s * eyeX, 0.03, eyeZ * 0.85); H.add(e); parts.eyes.push(e); }
    }
    if (D.pig) { const o = mesh(new T.BoxGeometry(D.wt * k * 0.85, D.wt * k * 0.4, 0.05), mat('#a56d68')); o.geometry.translate(0, 0, 0); o.position.set(0, leg + bh * 0.83, front(bh * 0.83) + 0.005); body.add(o); for (const s of [-1, 1]) { const n = mesh(sphere(0.018, 1, 1, 0.5, 8), dark, false); n.position.set(s * 0.04, leg + bh * 0.83, front(bh * 0.83) + 0.03); body.add(n); } eyeY = bh * 0.92; eyeZ = front(eyeY); }
    if (D.bigEye) { const e = mesh(sphere(D.wt * k * 1.4, 1, 1, 1, 22), mat('#f1ede4')); e.position.set(0, leg + bh + D.wt * k * 0.9, 0); body.add(e); const p = mesh(sphere(D.wt * k * 0.6, 1, 1, 0.4, 16), dark, false); p.position.set(0, 0, D.wt * k * 1.25); e.add(p); parts.bigEye = e; parts.eyes.push(p); }
    if (D.antenna) { body.add(mesh(taperTube([[0, leg + bh * 0.95, 0], [0.04, leg + bh * 1.15, 0.02], [0.1, leg + bh * 1.3, 0]], 0.012, 0.008, 8, 6), M)); const b = mesh(sphere(0.045), mat(D.glow, { emissive: D.glow, emissiveIntensity: 0.9 })); b.position.set(0.1, leg + bh * 1.32, 0); body.add(b); parts.glow = b; }
    if (D.glow && !D.antenna) { }
    // العيون: نقطتين صغار
    if (!D.skull && !D.bigEye) for (const s of [-1, 1]) { const e = mesh(sphere(eyeR, 1, 1, 0.45, 10), dark, false); e.position.set(s * eyeX, leg + eyeY, eyeZ + 0.004); body.add(e); parts.eyes.push(e); }
    // الذراعين: نحيفة ومتدلية
    if (D.arms) for (const s of [-1, 1]) {
      const A = new T.Group(), sy = bh * 0.62, sx = rAt(sy) * 0.92; A.position.set(s * sx, leg + sy, 0); body.add(A);
      const al = bh * 0.38, ag = lathe([[0.001, -al], [0.035 * D.h, -al * 0.95], [0.03 * D.h, -al * 0.4], [0.036 * D.h, -0.02], [0.001, 0.03]], 10, 12);
      const am = mesh(ag, M); A.add(am); A.rotation.z = s * (D.armTight ? 0.06 : 0.14); if (D.armUp) { A.rotation.x = -D.armUp; } if (D.clasp) { A.rotation.x = -0.75; A.rotation.z = -s * 0.5; }
      parts.arms.push(A); A.userData.rest = [A.rotation.x, A.rotation.z];
    }
    // الصفّارة وخيط الحلم الطالع منها
    if (D.whistle) {
      const my = leg + bh * (D.face ? 0.72 : 0.83), mz = D.face ? front(bh * 0.72) + 0.04 : front(bh * 0.83);
      const st = mesh(new T.CylinderGeometry(0.008, 0.008, 0.12, 6), mat('#efe8dc'), false); st.rotation.z = Math.PI / 2 - 0.2; st.rotation.y = 0.5; st.position.set(0.07, my, mz); body.add(st);
      const pts = [[0.13, my + 0.01, mz]]; let x = 0.13, y = my, z = mz;
      for (let i = 0; i < 14; i++) { x += rr(0.15, 0.55) * (i < 3 ? 1 : rr(-0.4, 1)); y += rr(0.0, 0.35) * (i < 6 ? 1 : 0.4); z += rr(-0.3, 0.3); if (i === 7) { x -= 1.4; } pts.push([x, y, z]); }
      const rib = mesh(taperTube(pts, 0.012, 0.018, 140, 5), mat(D.whistle), false); body.add(rib); parts.ribbon = rib;
    }
    G.userData.sur = { kind, h, D, parts, ph: rr(0, 6), t: rr(0, 10), blink: rr(1, 4) };
    return { g: G, kind, h, name: D.name, parts };
  };

  // ======================================================================
  // ناس بلمسة سريالية (رؤوس مستحيلة)
  // ======================================================================
  SUR.PEOPLE = {
    apple_man: { name: 'أبو تفاحة', head: 'apple', body: 'suit', col: '#2a2c33', hat: 'bowler' },
    cloud_man: { name: 'راس غيمة', head: 'cloud', body: 'thobe', col: '#efece6' },
    moon_lady: { name: 'راس القمر', head: 'moon', body: 'abaya', col: '#24222b' },
    door_man: { name: 'راس الباب', head: 'door', body: 'suit', col: '#5a4a3a' },
    clock_man: { name: 'راس الساعة', head: 'clock', body: 'thobe', col: '#e8e1d2' },
    lamp_man: { name: 'راس الفانوس', head: 'lamp', body: 'suit', col: '#3b4a5a' },
    cage_man: { name: 'راس القفص', head: 'cage', body: 'thobe', col: '#d9cdb5' }
  };
  SUR.person = function (kind, opt) {
    opt = opt || {}; const D = Object.assign({}, SUR.PEOPLE[kind] || SUR.PEOPLE.apple_man, opt); SUR.seed((opt.seed || 1) * 7 + kind.length);
    const G = new T.Group(), body = new T.Group(), parts = { body, legs: [], arms: [], eyes: [], head: null }; G.add(body);
    const M = mat(D.col), skin = mat('#c99c78'), shoe = mat('#1d1b1a'), hgt = 1.75, leg = D.body === 'suit' ? 0.82 : 0.12;
    if (D.body === 'suit') {
      at(body, mesh(lathe([[0.001, 0], [0.2, 0.01], [0.22, 0.12], [0.2, 0.45], [0.23, 0.6], [0.24, 0.66], [0.1, 0.72], [0.001, 0.72]], 22, 24), M), leg);
      for (const s of [-1, 1]) { const L = new T.Group(); L.position.set(s * 0.1, leg, 0); body.add(L); L.add(mesh(lathe([[0.001, -leg], [0.075, -leg + 0.01], [0.07, -leg * 0.5], [0.085, -0.02], [0.001, 0.02]], 10, 10), M)); const sh = mesh(sphere(0.07, 1, 0.5, 1.6), shoe); sh.position.set(0, -leg + 0.02, 0.04); L.add(sh); parts.legs.push(L); }
    } else { // ثوب أو عباية لين الأرض
      body.add(mesh(lathe([[0.001, 0], [0.26, 0.0], [0.25, 0.08], [0.21, 0.6], [0.2, 1.1], [0.24, 1.35], [0.12, 1.45], [0.001, 1.45]], 24, 26), M));
      for (const s of [-1, 1]) { const L = new T.Group(); L.position.set(s * 0.09, 0.08, 0.03); body.add(L); const sh = mesh(sphere(0.07, 1, 0.5, 1.6), shoe); sh.position.set(0, -0.06, 0.06); L.add(sh); parts.legs.push(L); }
    }
    const top = D.body === 'suit' ? leg + 0.72 : 1.45;
    for (const s of [-1, 1]) { const A = new T.Group(); A.position.set(s * 0.24, top - 0.08, 0); body.add(A); A.add(mesh(lathe([[0.001, -0.62], [0.05, -0.6], [0.055, -0.3], [0.065, -0.02], [0.001, 0.03]], 10, 10), M)); const hd = mesh(sphere(0.045, 1, 1.2, 0.8), skin); hd.position.y = -0.65; A.add(hd); A.rotation.z = s * 0.1; A.userData.rest = [0, A.rotation.z]; parts.arms.push(A); }
    const neck = mesh(new T.CylinderGeometry(0.05, 0.06, 0.1, 10), D.body === 'suit' ? skin : M); neck.position.y = top + 0.04; body.add(neck);
    const H = new T.Group(); H.position.y = top + 0.12; body.add(H); parts.head = H;
    const hy = 0.13;
    if (D.head === 'apple') { at(H, mesh(sphere(0.12, 1, 1.12, 1), skin), hy); const ap = mesh(sphere(0.105, 1, 0.95, 1, 22), mat('#7da045')); ap.position.set(0, hy, 0.16); H.add(ap); const lf = mesh(sphere(0.035, 1.8, 0.2, 1), mat('#3f6b2a')); lf.position.set(0.04, hy + 0.11, 0.17); lf.rotation.z = -0.5; H.add(lf); const stem = mesh(new T.CylinderGeometry(0.006, 0.006, 0.05), mat('#4a3626')); stem.position.set(0, hy + 0.11, 0.16); H.add(stem); }
    if (D.hat === 'bowler') { const b = mesh(sphere(0.125, 1, 0.75, 1), mat('#1b1a1c')); b.position.y = hy + 0.08; H.add(b); const br = mesh(new T.CylinderGeometry(0.19, 0.19, 0.012, 22), mat('#1b1a1c')); br.position.y = hy + 0.06; H.add(br); }
    if (D.head === 'cloud') { const cm = mat('#f6f5f1'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, s = mesh(sphere(rr(0.09, 0.14)), cm); s.position.set(Math.cos(a) * 0.12, hy + Math.sin(a * 2) * 0.05 + 0.03, Math.sin(a) * 0.09); H.add(s); } at(H, mesh(sphere(0.15), cm), hy + 0.06); parts.cloud = true; }
    if (D.head === 'moon') { const mm = mesh(sphere(0.16, 1, 1, 1, 26), mat('#f3edc6', { emissive: '#f3e6a0', emissiveIntensity: 0.55 })); mm.position.y = hy + 0.03; H.add(mm); const cut = mesh(sphere(0.135, 1, 1, 1, 20), mat('#24222b')); cut.position.set(0.07, hy + 0.05, 0.06); H.add(cut); parts.glow = mm; }
    if (D.head === 'door') { const fr = mat('#efe6d6'); const f = new T.Group(); f.position.y = hy + 0.02; H.add(f);
      for (const [w, h2, x, y] of [[0.03, 0.34, -0.12, 0], [0.03, 0.34, 0.12, 0], [0.27, 0.03, 0, 0.17]]) { const o = mesh(new T.BoxGeometry(w, h2, 0.06), fr); o.position.set(x, y, 0); f.add(o); }
      const sky = mesh(new T.PlaneGeometry(0.21, 0.32), new T.MeshBasicMaterial({ color: '#9fd0ef' })); sky.position.set(0, -0.01, -0.005); f.add(sky); const cl = mesh(sphere(0.04, 1.6, 0.8, 0.3), new T.MeshBasicMaterial({ color: '#ffffff' }), false); cl.position.set(0.03, 0.06, 0.0); f.add(cl);
      const dr = new T.Group(); dr.position.set(-0.105, 0, 0.0); f.add(dr); const ds = mesh(new T.BoxGeometry(0.21, 0.32, 0.02), mat('#7a5a3c')); ds.position.x = 0.105; dr.add(ds); dr.rotation.y = -1.1; parts.door = dr; }
    if (D.head === 'clock') { const cg = new T.CylinderGeometry(0.17, 0.17, 0.04, 30); cg.rotateX(Math.PI / 2); const P = cg.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < -0.05) P.setY(i, y - (y + 0.05) * (y + 0.05) * 8 - Math.abs(P.getX(i)) * 0.05); } cg.computeVertexNormals();
      const cm = [mat('#c9b07a'), mat('#c9b07a'), new T.MeshStandardMaterial({ map: clockTex(), roughness: 1 })]; const c = new T.Mesh(cg, cm); c.position.y = hy + 0.04; c.castShadow = true; H.add(c);
      const cg2 = new T.CircleGeometry(0.165, 30); const P2 = cg2.attributes.position; for (let i = 0; i < P2.count; i++) { const y = P2.getY(i); if (y < -0.05) P2.setY(i, y - (y + 0.05) * (y + 0.05) * 8 - Math.abs(P2.getX(i)) * 0.05); }
      const face = mesh(cg2, new T.MeshStandardMaterial({ map: clockTex(), roughness: 1 }), false); face.position.set(0, hy + 0.04, 0.021); H.add(face); parts.clockFace = face; }
    if (D.head === 'lamp') { const gl = mesh(sphere(0.13, 1, 1.15, 1, 22), mat('#fff3c4', { emissive: '#ffd77a', emissiveIntensity: 1.1, transparent: true, opacity: 0.92 })); gl.position.y = hy + 0.05; H.add(gl); const cap = mesh(new T.CylinderGeometry(0.06, 0.09, 0.07, 14), mat('#3b3a36')); cap.position.y = hy - 0.1; H.add(cap); const tp = mesh(new T.ConeGeometry(0.09, 0.08, 14), mat('#3b3a36')); tp.position.y = hy + 0.21; H.add(tp); parts.glow = gl; }
    if (D.head === 'cage') { const cm = mat('#b48a3c'); const n = 10; for (let i = 0; i < n; i++) { const a = i / n * TAU; H.add(mesh(taperTube([[Math.cos(a) * 0.15, hy - 0.12, Math.sin(a) * 0.15], [Math.cos(a) * 0.16, hy + 0.05, Math.sin(a) * 0.16], [Math.cos(a) * 0.06, hy + 0.2, Math.sin(a) * 0.06], [0, hy + 0.23, 0]], 0.007, 0.006, 8, 4), cm, false)); }
      const ring = mesh(new T.TorusGeometry(0.15, 0.01, 6, 24), cm); ring.rotation.x = Math.PI / 2; ring.position.y = hy - 0.12; H.add(ring);
      const bird = SUR.bird('#f2c94c', 0.5); bird.position.set(0, hy - 0.08, 0); H.add(bird); parts.bird = bird; }
    G.userData.sur = { kind, h: hgt, D, parts, ph: rr(0, 6), t: rr(0, 10), blink: 3, person: true };
    return { g: G, kind, h: hgt, name: D.name, parts };
  };

  // دمج القطع الثابتة في الجسم (نداء رسم واحد لكل مادة) — الرجلين والذراعين والعيون والراس تبقى منفصلة للحركة
  SUR.bake = function (o) {
    const U = o.g.userData.sur, P = U.parts, body = P.body, keep = new Set();
    for (const x of [...P.legs, ...P.arms, ...P.eyes, P.head, P.ribbon, P.glow, P.door, P.clockFace, P.bird, P.bigEye].filter(Boolean)) x.traverse(c => keep.add(c));
    const groups = {}; body.updateMatrixWorld(true); const inv = new T.Matrix4().copy(body.matrixWorld).invert();
    body.children.slice().forEach(c => { if (!c.isMesh || c.isInstancedMesh || keep.has(c) || Array.isArray(c.material) || c.material.map || c.material.transparent) return;
      const m = new T.Matrix4().multiplyMatrices(inv, c.matrixWorld); let g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone(); g.applyMatrix4(m);
      (groups[c.material.uuid] = groups[c.material.uuid] || { mat: c.material, geos: [], cast: c.castShadow }).geos.push(g); body.remove(c); });
    for (const k in groups) { const G = groups[k]; let n = 0; G.geos.forEach(g => n += g.attributes.position.count); const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o2 = 0;
      G.geos.forEach(g => { pos.set(g.attributes.position.array, o2 * 3); nor.set(g.attributes.normal.array, o2 * 3); o2 += g.attributes.position.count; g.dispose(); });
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.computeBoundingSphere();
      const m = new T.Mesh(geo, G.mat); m.castShadow = G.cast; m.receiveShadow = true; body.add(m); }
    return o;
  };

  // ======================================================================
  // الحركة: تمايل وخطوات ورمش ولفتة
  // s: { v سرعة م/ث، look زاوية للنظر (نسبية)، hop 0..1 قفزة فرح، talk }
  // ======================================================================
  SUR.animate = function (o, s, dt) {
    const U = o.g ? o.g.userData.sur : o.userData.sur; if (!U) return; const P = U.parts, v = s.v || 0, h = U.h;
    U.t += dt; const A = clamp(v / (0.5 + h * 0.25), 0, 1.4), f = U.person ? 1.7 : 2.6 / Math.sqrt(h);
    U.ph += dt * TAU * f * Math.max(A, 0) * 0.9;
    const sn = Math.sin(U.ph), bob = Math.abs(sn) * 0.035 * h * A, br = Math.sin(U.t * 1.6) * 0.012;
    const hop = s.hop || 0, hy = hop > 0 ? Math.sin(Math.min(1, hop) * Math.PI) * 0.35 : 0;
    P.body.position.y = bob + hy; P.body.rotation.z = sn * 0.07 * A * (U.person ? 0.5 : 1); P.body.rotation.x = 0.05 * A + (s.lean || 0);
    P.body.scale.set(1 - br * 0.5, 1 + br - (hop > 0 && hop < 0.15 ? 0.08 : 0), 1 - br * 0.5);
    P.legs.forEach((L, i) => { L.rotation.x = (i ? 1 : -1) * sn * 0.55 * A; L.position.y = L.userData.y0 == null ? (L.userData.y0 = L.position.y) : L.userData.y0; });
    P.arms.forEach((a, i) => { const r = a.userData.rest || [0, 0]; a.rotation.x = r[0] + (i ? -1 : 1) * sn * 0.4 * A * (U.D.clasp ? 0.2 : 1) + (s.wave && i === 1 ? -2.4 + Math.sin(U.t * 12) * 0.3 : 0); a.rotation.z = r[1] + (s.wave && i === 1 ? -0.4 : 0) + (hop > 0 ? (i ? -1 : 1) * 0.8 * Math.sin(hop * Math.PI) : 0); });
    // نظرة: الجسم يلف شوي باتجاه اللي يطالعه
    const look = clamp(s.look || 0, -0.9, 0.9); P.body.rotation.y += (look - P.body.rotation.y) * Math.min(1, dt * 3);
    if (P.head) P.head.rotation.y = look * 0.6 + Math.sin(U.t * 0.4) * 0.15 * (1 - A), P.head.rotation.x = Math.sin(U.t * 0.7) * 0.05;
    // رمش
    U.blink -= dt; const bl = U.blink < 0.12 && U.blink > 0 ? 0.1 : 1; if (U.blink < 0) U.blink = rr(2, 5);
    P.eyes.forEach(e => { e.scale.y = bl; });
    if (P.bigEye) { P.bigEye.rotation.y = look; P.bigEye.rotation.x = Math.sin(U.t * 0.5) * 0.2; }
    if (P.ribbon) { P.ribbon.rotation.y = Math.sin(U.t * 0.25) * 0.12; P.ribbon.rotation.z = Math.sin(U.t * 0.31) * 0.05; }
    if (P.glow && P.glow.material.emissiveIntensity != null) P.glow.material.emissiveIntensity = 0.7 + Math.sin(U.t * 2) * 0.25;
    if (P.door) P.door.rotation.y = -0.6 - Math.sin(U.t * 0.8) * 0.5;
    if (P.clockFace) P.clockFace.rotation.z = -U.t * 0.2;
    if (P.bird) P.bird.rotation.y = Math.sin(U.t * 1.5) * 0.8;
  };

  // ======================================================================
  // حيوانات صغيرة
  // ======================================================================
  // ثعبان: أنبوب يتلوّى بالشيدر (موجة تمشي على طوله)
  SUR.snake = function (col, len) {
    len = len || 3.2; const N = 70, pts = []; for (let i = 0; i <= N; i++) pts.push([-i / N * len, 0.05, 0]);
    const geo = taperTube(pts, 0.05, 0.012, N, 8); // الراس عند x=0
    const m = new T.MeshStandardMaterial({ color: col || '#c9cc7a', roughness: 1 }); const U = { time: { value: 0 }, amp: { value: 0.28 } };
    m.onBeforeCompile = sh => { sh.uniforms.time = U.time; sh.uniforms.amp = U.amp; sh.vertexShader = 'uniform float time; uniform float amp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float sx = -position.x; transformed.z += sin(sx * 3.2 - time * 4.0) * amp * smoothstep(0.0, 0.6, sx);'); };
    const G = new T.Group(), body = mesh(geo, m); G.add(body);
    const head = mesh(sphere(0.07, 1.5, 0.7, 1), mat(col || '#c9cc7a')); head.position.set(0.06, 0.05, 0); G.add(head);
    for (const s of [-1, 1]) { const e = mesh(sphere(0.012, 1, 1, 1, 8), mat('#141313'), false); e.position.set(0.1, 0.08, s * 0.035); G.add(e); }
    const tg = mesh(new T.BoxGeometry(0.08, 0.004, 0.01), mat('#c04a4a'), false); tg.position.set(0.17, 0.045, 0); G.add(tg);
    G.userData.snake = { U, tg }; return G;
  };
  SUR.stepSnake = (G, t) => { const S = G.userData.snake; S.U.time.value = t; S.tg.visible = Math.sin(t * 3) > 0.3; };
  SUR.snail = function () {
    const G = new T.Group(), shell = new T.Group(); G.add(shell);
    const pts = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU * 2.4, r = 0.11 * Math.exp(-a * 0.17); pts.push([Math.cos(a) * r, 0.13 + Math.sin(a) * r, a * 0.006]); }
    shell.add(mesh(taperTube(pts, 0.06, 0.012, 60, 10), mat('#8a6a46')));
    shell.add(mesh(taperTube(pts.map(p => [p[0] * 1.02, p[1], p[2] + 0.005]), 0.035, 0.008, 60, 6), mat('#c79b62')));
    const b = mesh(lathe([[0.001, 0], [0.03, 0.01], [0.045, 0.12], [0.042, 0.3], [0.03, 0.38], [0.001, 0.4]], 12, 16), mat('#5a4c40')); b.rotation.z = -Math.PI / 2; b.position.set(-0.17, 0.035, 0); b.scale.set(1, 0.8, 1); G.add(b);
    for (const s of [-1, 1]) { G.add(mesh(taperTube([[0.17, 0.05, s * 0.015], [0.22, 0.12, s * 0.04], [0.24, 0.16, s * 0.05]], 0.006, 0.004, 6, 4), mat('#2e2b28'), false)); const e = mesh(sphere(0.012), mat('#2e2b28'), false); e.position.set(0.24, 0.165, s * 0.05); G.add(e); }
    G.scale.setScalar(1.6); return G;
  };
  SUR.bird = function (col, sc) {
    const G = new T.Group(), M = mat(col || '#f1efe9');
    const b = mesh(sphere(0.08, 1.6, 0.9, 0.9), M); b.position.y = 0.3; b.rotation.z = 0.35; G.add(b);
    G.add(mesh(taperTube([[0.08, 0.32, 0], [0.12, 0.42, 0], [0.11, 0.5, 0]], 0.025, 0.02, 8, 6), M));
    const hd = mesh(sphere(0.035, 1.2, 1, 1), M); hd.position.set(0.11, 0.51, 0); G.add(hd);
    const bk = mesh(new T.ConeGeometry(0.01, 0.09, 6), mat('#e0b84a')); bk.rotation.z = -Math.PI / 2; bk.position.set(0.18, 0.505, 0); G.add(bk);
    const tl = mesh(new T.ConeGeometry(0.035, 0.12, 6), M); tl.rotation.z = Math.PI / 2 + 0.6; tl.position.set(-0.13, 0.25, 0); G.add(tl);
    for (const s of [-1, 1]) G.add(mesh(taperTube([[0, 0.24, s * 0.03], [0.01, 0.12, s * 0.03], [0, 0, s * 0.03]], 0.006, 0.005, 6, 4), mat('#3a3633'), false));
    G.scale.setScalar(sc || 1); return G;
  };
  // سمكة تسبح بالهوا
  SUR.fish = function (col) {
    const G = new T.Group(), M = mat(col || '#f0a35e');
    const b = mesh(lathe([[0.001, 0], [0.06, 0.04], [0.1, 0.16], [0.07, 0.32], [0.001, 0.36]], 16, 16), M); b.rotation.z = -Math.PI / 2; b.scale.set(1, 1, 0.55); G.add(b);
    const tail = mesh(new T.ConeGeometry(0.1, 0.14, 4), M); tail.rotation.z = Math.PI / 2; tail.scale.set(1, 1, 0.2); tail.position.x = -0.06; G.add(tail); G.userData.tail = tail;
    for (const s of [-1, 1]) { const e = mesh(sphere(0.014), mat('#141313'), false); e.position.set(0.27, 0.02, s * 0.04); G.add(e); }
    G.scale.setScalar(2.2); return G;
  };

  // ======================================================================
  // الطبيعة
  // ======================================================================
  // نبتة المجسّ الشوكية (مثل الصبار الطويل المعقوف)
  SUR.tentacle = function (o) {
    o = o || {}; SUR.seed(o.seed || 3); const H = o.h || rr(3, 9), R = o.r || H * 0.075, curl = o.curl == null ? rr(0.15, 0.4) : o.curl, side = rnd() < 0.5 ? -1 : 1, col = o.col || '#25392a';
    const pts = []; const N = 9; for (let i = 0; i <= N; i++) { const t = i / N; pts.push([side * Math.pow(t, 3) * H * curl, t * H * (1 - 0.12 * Math.pow(t, 4)), Math.sin(t * 3) * H * 0.02]); }
    // طرف معقوف
    pts[N][0] += side * H * 0.06; pts[N][1] -= H * 0.03;
    const geo = taperTube(pts, R, 0.006, 40, 10); geo.scale(1, 1, 0.55);
    const G = new T.Group(), M = mat(col); G.add(mesh(geo, M));
    // الأشواك على الحافتين
    const curve = new T.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], p[2]))), sg = new T.ConeGeometry(R * 0.17, R * 0.55, 4); sg.translate(0, R * 0.2, 0); sg.scale(1, 1, 0.5);
    const n = Math.floor(H * 6), im = new T.InstancedMesh(sg, M, n * 2), m4 = new T.Matrix4(), q = new T.Quaternion(), Y = V3(0, 1, 0), sc = V3(1, 1, 1);
    let k = 0; for (let i = 0; i < n; i++) { const t = 0.03 + i / n * 0.92, p = curve.getPointAt(t), tg = curve.getTangentAt(t), r = lerp(R, 0.006, t) * 0.9;
      for (const s of [-1, 1]) { const nx = tg.y * s, ny = -tg.x * s, dir = V3(nx + tg.x * 0.7, ny + tg.y * 0.7, 0).normalize(); q.setFromUnitVectors(Y, dir); sc.setScalar(lerp(1, 0.35, t)); m4.compose(V3(p.x + nx * r, p.y + ny * r, p.z), q, sc); im.setMatrixAt(k++, m4); } }
    im.castShadow = true; G.add(im);
    // ظل غامق تحتها (مثل اللوحة)
    if (o.pit !== false) { const pit = new T.Mesh(new T.CircleGeometry(R * 2.2, 20), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false })); pit.rotation.x = -Math.PI / 2; pit.position.y = 0.02; G.add(pit); }
    G.userData.sway = rr(0, 6); return G;
  };
  // نبتة رفيعة متعرّجة (بالخلفية)
  SUR.sprout = function (o) { o = o || {}; SUR.seed(o.seed || 5); const H = o.h || rr(1.5, 4), pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push([Math.sin(t * 5 + rr(0, 2)) * 0.25 * t, t * H, Math.cos(t * 4) * 0.1 * t]); } const G = new T.Group(); G.add(mesh(taperTube(pts, H * 0.025, 0.004, 20, 6), mat(o.col || '#5f7a52'))); return G; };
  // خيط متموّج بالسماء
  SUR.ribbon = function (o) { o = o || {}; SUR.seed(o.seed || 9); const pts = []; let x = 0, y = 0, z = 0; const L = o.len || 60;
    for (let i = 0; i < 18; i++) { x += rr(2, 6) * (i % 7 === 5 ? -2.2 : 1); y += rr(-1.2, 1.4); z += rr(-2, 2); pts.push([x, y, z]); }
    const G = new T.Group(), m = mesh(taperTube(pts, o.r || 0.12, (o.r || 0.12) * 1.2, 220, 5), mat(o.col || '#4d6a44', { emissive: o.col || '#4d6a44', emissiveIntensity: 0.25 }), false); G.add(m); G.scale.setScalar(L / 60); return G; };
  // ساعة ذايبة: قرص ساعة يتدلى من حافة (مثل دالي)
  SUR.meltClock = function (o) {
    o = o || {}; const r = o.r || 0.6, geo = new T.CylinderGeometry(r, r, r * 0.06, 40, 1); geo.rotateX(Math.PI / 2); geo.rotateX(-Math.PI / 2); // وجهها لفوق
    const P = geo.attributes.position, edge = o.edge == null ? r * 0.15 : o.edge;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (x > edge) { const d = x - edge; P.setXYZ(i, edge + Math.sin(d / r * 1.5) * r * 0.55, y - (1 - Math.cos(d / r * 1.5)) * r * 1.1 - d * d * 0.4, z * (1 - d * 0.15)); } }
    geo.computeVertexNormals();
    const top = mat('#efe6cf'), side = mat('#c9a65a'), face = new T.MeshStandardMaterial({ map: clockTex(), roughness: 1 });
    const G = new T.Group(), body = new T.Mesh(geo, [side, face, side]); body.castShadow = true; body.receiveShadow = true; G.add(body);
    // التاج الصغير
    const cr = mesh(new T.CylinderGeometry(0.04 * r / 0.6, 0.04 * r / 0.6, 0.08, 10), side); cr.rotation.z = Math.PI / 2; cr.position.set(-r - 0.03, 0, 0); G.add(cr);
    return G;
  };
  // شجرة ميتة ملتوية بفرع أفقي (تتعلق عليه ساعة)
  SUR.twistTree = function (o) {
    o = o || {}; SUR.seed(o.seed || 4); const H = o.h || rr(2.2, 3.6), col = o.col || '#4a3627', M = mat(col), G = new T.Group();
    const trunk = [[0, 0, 0], [rr(-0.2, 0.2), H * 0.3, 0.05], [rr(-0.3, 0.3), H * 0.6, -0.05], [rr(-0.2, 0.2), H * 0.85, 0], [0, H, 0]]; G.add(mesh(taperTube(trunk, H * 0.07, H * 0.02, 20, 8), M));
    const by = H * 0.75, bx = trunk[3][0]; const br = [[bx, by, 0], [bx + 0.6, by + 0.15, 0], [bx + 1.3, by + 0.1, 0.05], [bx + 1.6, by - 0.05, 0]]; G.add(mesh(taperTube(br, H * 0.035, H * 0.012, 14, 6), M));
    for (let i = 0; i < 3; i++) { const a = rr(0, TAU), b0 = trunk[4]; G.add(mesh(taperTube([[b0[0], b0[1] - 0.1, 0], [b0[0] + Math.cos(a) * 0.4, b0[1] + 0.3, Math.sin(a) * 0.4], [b0[0] + Math.cos(a) * 0.7, b0[1] + 0.5, Math.sin(a) * 0.7]], H * 0.02, 0.005, 8, 5), M)); }
    if (o.clock !== false) { const c = SUR.meltClock({ r: 0.38 }); c.position.set(bx + 1.05, by + 0.12, 0); G.add(c); }
    return G;
  };
  // فيل بأرجل طويلة نحيفة (يمشي ببطء)
  SUR.elephant = function (o) {
    o = o || {}; const M = mat(o.col || '#8d8077'), G = new T.Group(), legH = o.leg || 7, body = new T.Group(); body.position.y = legH; G.add(body);
    body.add(mesh(sphere(1, 1.5, 0.9, 0.85, 22), M));
    const hd = mesh(sphere(0.6, 1, 1, 0.95, 18), M); hd.position.set(1.5, 0.3, 0); body.add(hd);
    body.add(mesh(taperTube([[1.9, 0.2, 0], [2.3, -0.4, 0], [2.3, -1.2, 0], [2.0, -1.8, 0.1]], 0.22, 0.07, 16, 8), M));
    for (const s of [-1, 1]) { const e = mesh(sphere(0.55, 0.25, 1, 0.9, 14), M); e.position.set(1.3, 0.35, s * 0.6); body.add(e); const t = mesh(new T.ConeGeometry(0.06, 0.6, 8), mat('#ece4cf')); t.position.set(1.95, -0.25, s * 0.2); t.rotation.z = 2.3; body.add(t); }
    // مسلّة على الظهر
    const ob = mesh(new T.CylinderGeometry(0.08, 0.2, 1.6, 4), mat('#c9a65a')); ob.position.set(0, 1.5, 0); body.add(ob); const cloth = mesh(new T.BoxGeometry(1.4, 0.08, 1.4), mat('#a63a2c')); cloth.position.y = 0.82; body.add(cloth);
    const legs = []; for (const [x, z] of [[0.9, 0.45], [0.9, -0.45], [-0.9, 0.45], [-0.9, -0.45]]) { const L = new T.Group(); L.position.set(x, -0.3, z); body.add(L);
      L.add(mesh(taperTube([[0, 0, 0], [0, -legH * 0.5, 0.05], [0, -legH + 0.3, 0]], 0.09, 0.05, 12, 6), M)); const ft = mesh(sphere(0.12, 1, 0.6, 1), M); ft.position.y = -legH + 0.3; L.add(ft); legs.push(L); }
    const tail = mesh(taperTube([[-1.4, 0.2, 0], [-1.7, -0.3, 0], [-1.75, -0.8, 0]], 0.04, 0.02, 8, 5), M); body.add(tail);
    G.userData.ele = { body, legs, t: rr(0, 6), legH }; return G;
  };
  SUR.stepElephant = (G, dt, v) => { const E = G.userData.ele; E.t += dt * v * 0.6; E.legs.forEach((L, i) => { L.rotation.z = Math.sin(E.t + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * 0.12; }); E.body.position.y = E.legH + Math.abs(Math.sin(E.t)) * 0.08; };
  // جزيرة طايرة: صخرة مقلوبة فوقها عشب وشجرة مدوّرة، وشلال يطلع لفوق
  SUR.island = function (o) {
    o = o || {}; SUR.seed(o.seed || 7); const R = o.r || rr(4, 9), G = new T.Group(), rock = mat(o.rock || '#b79a9e'), grass = mat(o.grass || '#a7c79a');
    const pts = [[0.001, -R * 1.2], [R * 0.2, -R * 1.0], [R * 0.5, -R * 0.6], [R * 0.85, -R * 0.2], [R, 0], [0.001, 0.02]];
    const geo = lathe(pts, 14, 14), P = geo.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < -0.1) { const n = 1 + Math.sin(P.getX(i) * 2.1 + y) * 0.08 + Math.cos(P.getZ(i) * 1.7) * 0.08; P.setX(i, P.getX(i) * n); P.setZ(i, P.getZ(i) * n); } } geo.computeVertexNormals();
    G.add(mesh(geo, rock, false)); const top = mesh(new T.CylinderGeometry(R * 1.02, R * 0.98, 0.35, 28), grass); top.position.y = 0.1; G.add(top);
    for (let i = 0; i < 3; i++) { const a = rr(0, TAU), d = rr(0, R * 0.6), tr = SUR.puffTree({ seed: i + (o.seed || 7), col: o.tree }); tr.position.set(Math.cos(a) * d, 0.25, Math.sin(a) * d); tr.scale.setScalar(rr(0.6, 1.1)); G.add(tr); }
    if (o.fall !== false) { const fm = new T.MeshBasicMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false }), f = new T.Mesh(new T.PlaneGeometry(R * 0.35, R * 3), fm); f.position.set(R * 0.9, R * 1.4, 0); f.rotation.y = Math.PI / 2; G.add(f); G.userData.fall = f; }
    G.userData.float = { t: rr(0, 6), y0: 0 }; return G;
  };
  // شجرة مدوّرة (بستيل)
  SUR.puffTree = function (o) { o = o || {}; SUR.seed(o.seed || 2); const G = new T.Group(), H = o.h || rr(1.6, 2.6); G.add(mesh(taperTube([[0, 0, 0], [0.05, H * 0.5, 0], [0, H, 0]], 0.1, 0.05, 8, 6), mat('#6b5143')));
    const cm = mat(o.col || ['#f0b8c8', '#c9b8f0', '#f6d48a', '#a8dcc4'][Math.floor(rnd() * 4)]); for (let i = 0; i < 4; i++) { const s = mesh(sphere(rr(0.45, 0.75), 1, 0.9, 1, 14), cm); s.position.set(rr(-0.35, 0.35), H + rr(-0.1, 0.4), rr(-0.35, 0.35)); G.add(s); } return G; };
  // غيمة كبيرة منفوخة
  SUR.cloud = function (o) { o = o || {}; SUR.seed(o.seed || 11); const G = new T.Group(), m = mat(o.col || '#fbf7f2', { emissive: o.col || '#fbf7f2', emissiveIntensity: 0.25 }); const n = o.n || 7, W = o.w || 8;
    for (let i = 0; i < n; i++) { const s = mesh(sphere(rr(W * 0.15, W * 0.28), 1, 0.8, 1, 14), m, false); s.position.set(rr(-W / 2, W / 2), rr(0, W * 0.12), rr(-W * 0.2, W * 0.2)); G.add(s); } return G; };
  // شجرة بعيون تطالعك وترمش
  SUR.eyeTree = function (o) {
    o = o || {}; SUR.seed(o.seed || 6); const H = o.h || rr(3, 5.5), G = new T.Group(), M = mat(o.col || '#3a3048');
    const trunk = [[0, 0, 0], [rr(-0.3, 0.3), H * 0.4, 0], [rr(-0.4, 0.4), H * 0.75, 0], [rr(-0.2, 0.2), H, 0]]; G.add(mesh(taperTube(trunk, H * 0.08, H * 0.035, 16, 8), M));
    for (let i = 0; i < 5; i++) { const a = rr(0, TAU), y = H * rr(0.6, 1), t = trunk[3]; G.add(mesh(taperTube([[t[0] * 0.8, y, 0], [Math.cos(a) * H * 0.25, y + H * 0.15, Math.sin(a) * H * 0.25], [Math.cos(a) * H * 0.4, y + H * 0.1, Math.sin(a) * H * 0.4]], H * 0.025, 0.006, 8, 5), M)); }
    const eyes = []; const n = o.eyes || (1 + Math.floor(rnd() * 3));
    for (let i = 0; i < n; i++) { const e = new T.Group(), r = H * rr(0.05, 0.085), y = H * rr(0.35, 0.8), x = lerp(trunk[1][0], trunk[2][0], (y / H - 0.4) / 0.35);
      const w = mesh(sphere(r, 1, 1, 0.6, 16), mat('#efe9dc', { emissive: '#efe9dc', emissiveIntensity: 0.25 })); e.add(w); const p = mesh(sphere(r * 0.45, 1, 1, 0.5, 10), mat('#141313'), false); p.position.z = r * 0.45; e.add(p);
      e.position.set(x + rr(-0.05, 0.05), y, H * 0.07); G.add(e); eyes.push({ e, p, r, bl: rr(1, 5) }); }
    G.userData.eyes = eyes; return G;
  };
  SUR.stepEyes = (G, dt, lx, lz) => { for (const E of G.userData.eyes) { E.bl -= dt; E.e.scale.y = E.bl < 0.12 && E.bl > 0 ? 0.1 : 1; if (E.bl < 0) E.bl = rr(2, 6); const a = Math.atan2(lx, lz); E.p.position.x = Math.sin(clamp(a, -0.8, 0.8)) * E.r * 0.45; E.p.position.z = Math.cos(clamp(a, -0.8, 0.8)) * E.r * 0.45; } };
  // باب واقف بالفراغ، وراه سما ثانية
  SUR.door = function (o) {
    o = o || {}; const G = new T.Group(), fr = mat(o.frame || '#efe6d6'), W = 1.1, H = 2.2;
    for (const [w, h, x, y] of [[0.12, H, -W / 2, H / 2], [0.12, H, W / 2, H / 2], [W + 0.12, 0.12, 0, H]]) { const b = mesh(new T.BoxGeometry(w, h, 0.18), fr); b.position.set(x, y, 0); G.add(b); }
    const tx = canvasTex(64, 128, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, o.skyTop || '#7fb6e6'); gr.addColorStop(1, o.skyBot || '#f2d4e0'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(rr(10, 54), rr(20, 90), rr(8, 16), rr(4, 7), 0, 0, TAU); x.fill(); } });
    const sky = new T.Mesh(new T.PlaneGeometry(W - 0.02, H - 0.02), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide })); sky.position.set(0, H / 2, 0); G.add(sky);
    const hinge = new T.Group(); hinge.position.set(-W / 2 + 0.04, 0, 0.06); G.add(hinge); const d = mesh(new T.BoxGeometry(W - 0.08, H - 0.06, 0.06), mat(o.col || '#8a5f3c')); d.position.set((W - 0.08) / 2, (H - 0.06) / 2, 0); hinge.add(d);
    const kn = mesh(sphere(0.04), mat('#c9a65a')); kn.position.set(W - 0.2, H * 0.48, 0.05); hinge.add(kn); hinge.rotation.y = -(o.open == null ? 1.0 : o.open);
    G.userData.hinge = hinge; return G;
  };
  // سياج شبك
  SUR.fence = function (o) {
    o = o || {}; const L = o.len || 12, H = o.h || 2.1, G = new T.Group(), pm = mat('#7a7872');
    const tx = fenceTex().clone(); tx.needsUpdate = true; tx.repeat.set(L / 0.9, H / 0.9);
    const net = new T.Mesh(new T.PlaneGeometry(L, H), new T.MeshStandardMaterial({ map: tx, transparent: true, alphaTest: 0.4, side: T.DoubleSide, roughness: 1 })); net.position.y = H / 2; net.castShadow = true; G.add(net);
    for (let x = -L / 2; x <= L / 2 + 0.01; x += 3) { const p = mesh(new T.CylinderGeometry(0.04, 0.04, H + 0.1, 8), pm); p.position.set(x, H / 2, 0); G.add(p); }
    const top = mesh(new T.CylinderGeometry(0.025, 0.025, L, 6), pm); top.rotation.z = Math.PI / 2; top.position.y = H; G.add(top); return G;
  };
  // إشارة مرور صغيرة (لسباق الحلزونات)
  SUR.trafficLight = function () {
    const G = new T.Group(); at(G, mesh(new T.CylinderGeometry(0.03, 0.03, 0.9, 8), mat('#2a2a2c')), 0.45);
    const b = mesh(new T.BoxGeometry(0.16, 0.36, 0.14), mat('#232325')); b.position.y = 1.05; G.add(b); const L = [];
    [['#e5533d', 0.11], ['#f2b84a', 0], ['#5bd17a', -0.11]].forEach(([c, y]) => { const l = mesh(sphere(0.04, 1, 1, 0.5), new T.MeshStandardMaterial({ color: '#333', emissive: c, emissiveIntensity: 0.05, roughness: 0.6 })); l.position.set(0, 1.05 + y, 0.07); G.add(l); L.push(l); });
    G.userData.lights = L; return G;
  };
  // عمود نور (مثل لوحة ماغريت: لمبة مولّعة بعز النهار)
  SUR.lamp = function () { const G = new T.Group(), m = mat('#1f1e22'); at(G, mesh(new T.CylinderGeometry(0.05, 0.08, 3.4, 8), m), 1.7); const hd = mesh(new T.CylinderGeometry(0.12, 0.22, 0.32, 8), m); hd.position.y = 3.5; G.add(hd); const gl = mesh(sphere(0.13), mat('#fff1b8', { emissive: '#ffd76a', emissiveIntensity: 1.4 })); gl.position.y = 3.3; G.add(gl); return G; };
  // درج يطلع للسما وما يوصل لشي
  SUR.stairs = function (o) { o = o || {}; const G = new T.Group(), m = mat(o.col || '#efe2cf'), n = o.n || 16; for (let i = 0; i < n; i++) { const a = i / n * TAU * 0.9, s = mesh(new T.BoxGeometry(1.4, 0.18, 0.5), m); s.position.set(Math.cos(a) * 1.6, i * 0.32 + 0.1, Math.sin(a) * 1.6); s.rotation.y = -a; G.add(s); } return G; };
  // قمر صغير شاحب
  SUR.moon = function (col) { return new T.Mesh(new T.SphereGeometry(1, 24, 16), new T.MeshBasicMaterial({ color: col || '#e9f0d8', fog: false, transparent: true, opacity: 0.95 })); };
})(typeof window !== 'undefined' ? window : globalThis);

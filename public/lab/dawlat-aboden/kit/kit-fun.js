// Aboden Assets — kit/kit-fun.js — الملاهي والألعاب (أسلوب الأساسيات): العجلة الدوارة، دوامة الخيول، الأفعوانية، سيارات التصادم، برج السقوط،
// الفناجين الدوارة، السفينة المتأرجحة، ملعب الأطفال، عربات الأكل، بوابة الملاهي وشباك التذاكر، أكشاك الألعاب والجوائز، والقلعة النطاطة.
// الأجزاء المتحركة: rotor (دوران/تأرجح/صعود) و orbit (كبائن تدور حول مركز وتبقى قائمة) — يحركها المعرض، وتُقرأ في المحرك من مادة الجزء.
(function (g) {
  'use strict';
  const AA = g.AA, K = AA.kit, LP = AA.lp, V = AA.v;
  K.GROUPS.fun = 'الملاهي والألعاب';
  const G = 'fun', FUN = ['red', 'yellow', 'blue', 'green', 'orange', 'purple', 'teal', 'pink'];
  const funColor = (key, label, def) => K.color(key, label, def, [['purple', 'بنفسجي'], ['pink', 'وردي']]);
  const spinMat = (kind, rotor, extra) => LP.mat(kind, Object.assign(kind === 'metal' ? { metalness: 0.45, roughness: 0.4 } : kind === 'lamp' ? { emissive: [1, 0.85, 0.5], glow: 1.3 } : { roughness: 0.55 }, extra || {}, { rotor }));
  const stripeCone = (B, c, r, h, n, cols, o) => { for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2; K.tri(B, [c[0], c[1] + h, c[2]], [c[0] + Math.cos(a1) * r, c[1], c[2] + Math.sin(a1) * r], [c[0] + Math.cos(a0) * r, c[1], c[2] + Math.sin(a0) * r], cols[k % cols.length], null, o); } };
  // حصان دوامة مبسط (يواجه +Z)
  function horseInto(B, at, rot, col, mane) {
    const o = { at, rot };
    K.box(B, [0, 0, 0], [0.32, 0.36, 0.95], col, o); K.box(B, [0, 0.3, 0.42], [0.22, 0.5, 0.24], col, o, 0); K.box(B, [0, 0.52, 0.6], [0.2, 0.2, 0.42], col, o);
    K.box(B, [0, 0.42, 0.33], [0.06, 0.45, 0.2], mane, o); K.box(B, [0, 0.2, -0.5], [0.08, 0.35, 0.08], mane, o); K.box(B, [0, 0.2, 0], [0.36, 0.08, 0.36], 'red', o);
    for (const [x, z, f] of [[0.1, 0.35, 1], [-0.1, 0.35, 1], [0.1, -0.35, -1], [-0.1, -0.35, -1]]) K.rod(B, K.X ? K.X([x, -0.15, z], o) : AA.xform([x, -0.15, z], o), AA.xform([x, -0.5, z + f * 0.18], o), 0.04, col);
  }

  // ---------- العجلة الدوارة ----------
  K.def('ferris_wheel', { name: 'العجلة الدوارة', nameEn: 'Ferris wheel', group: G,
    schema: [{ key: 'size', label: 'القطر', min: 10, max: 40, step: 1, def: 18, unit: 'م' }, { key: 'cabins', label: 'الكبائن', min: 6, max: 24, step: 1, def: 12 }, funColor('frame', 'لون الهيكل', 'white'), { key: 'turning', label: 'تدور', type: 'bool', def: true }, { key: 'lights', label: 'إنارة', type: 'bool', def: true }],
    presets: { 'كلاسيكية': {}, 'كبيرة': { size: 34, cabins: 20 }, 'صغيرة حمراء': { size: 11, cabins: 8, frame: 'red' } },
    generate: (p, q) => {
      const P = K.parts(), R = p.size / 2, H = R + 2.2, n = K.sides(q, 24) * 2, sp = p.turning ? 0.12 : 0, piv = [0, H, 0];
      const W = P.custom('wheel', spinMat('metal', { pivot: piv, axis: 'z', speed: sp })), Lt = p.lights ? P.custom('wheelLights', spinMat('lamp', { pivot: piv, axis: 'z', speed: sp })) : null;
      const rim = (r, z) => { for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2; K.rod(W, [Math.sin(a0) * r, H + Math.cos(a0) * r, z], [Math.sin(a1) * r, H + Math.cos(a1) * r, z], 0.09, p.frame); } };
      for (const z of [-0.7, 0.7]) { rim(R, z); rim(R * 0.92, z); }
      for (let k = 0; k < p.cabins * 2; k++) { const a = k / (p.cabins * 2) * Math.PI * 2, e = [Math.sin(a), Math.cos(a)]; for (const z of [-0.7, 0.7]) K.rod(W, [0, H, z * 0.3], [e[0] * R, H + e[1] * R, z], 0.05, p.frame); K.rod(W, [e[0] * R, H + e[1] * R, -0.7], [e[0] * R, H + e[1] * R, 0.7], 0.05, p.frame);
        if (Lt && k % 1 === 0) K.box(Lt, [e[0] * (R + 0.12), H + e[1] * (R + 0.12), 0.75], [0.16, 0.16, 0.06], 'white'); }
      K.cyl(W, [0, H, -0.9], [0, H, 0.9], 0.45, 0.45, 10, 'steel');
      // الحامل: أرجل A على الجانبين
      for (const z of [-1.4, 1.4]) { for (const x of [-1, 1]) K.rod(P('metal'), [0, H, z], [x * R * 0.6, 0, z * 2.2], 0.22, 'steel'); K.rod(P('metal'), [-R * 0.3, H * 0.5, z * 1.6], [R * 0.3, H * 0.5, z * 1.6], 0.12, 'steel'); }
      K.cyl(P('metal'), [0, H, -1.6], [0, H, 1.6], 0.25, 0.25, 8, 'steel');
      // الكبائن: كل كابينة تدور مع العجلة وتبقى قائمة
      for (let k = 0; k < p.cabins; k++) { const a = k / p.cabins * Math.PI * 2, A = [Math.sin(a) * R, H + Math.cos(a) * R, 0], col = FUN[k % FUN.length];
        const C = P.custom('cabin' + k, LP.mat('paint', { roughness: 0.55, orbit: { anchor: A, center: piv, axis: 'z', speed: sp } }));
        K.rod(C, A, [A[0], A[1] - 0.6, A[2]], 0.05, 'steel'); K.box(C, [A[0], A[1] - 0.7, 0], [1.5, 0.12, 1.2], col);
        K.box(C, [A[0], A[1] - 1.5, 0], [1.4, 0.9, 1.1], col); K.box(C, [A[0], A[1] - 1.25, 0], [1.42, 0.35, 1.12], 'white'); K.box(C, [A[0], A[1] - 1.98, 0], [1.3, 0.08, 1.0], 'dark'); }
      // المنصة وشباك صغير
      K.box(P('concrete'), [0, 0.15, 0], [6, 0.3, 3.4], 'concrete'); for (let s = 0; s < 3; s++) K.box(P('concrete'), [0, 0.05 + s * 0.1, 1.9 + s * 0.3 * -1 + 0.6], [2.4, 0.1, 0.3], 'concreteDark');
      K.box(P('paint'), [R * 0.6 + 1.5, 1.2, 2.6], [1.8, 2.4, 1.6], 'yellow'); K.box(P('paint'), [R * 0.6 + 1.5, 2.5, 2.6], [2.1, 0.2, 1.9], 'red'); K.box(P('glassSolid'), [R * 0.6 + 1.5, 1.4, 3.41], [1.1, 0.7, 0.02], 'glassDark');
      return K.done('ferris_wheel', P, { collider: K.boxCol(p.size + 1, H + R + 0.5, 5), ride: { capacity: p.cabins * 4, speed: sp }, light: p.lights ? { at: [0, H, 2], color: [1, 0.85, 0.55], intensity: 1.2, distance: R * 2 } : undefined });
    } });

  // ---------- دوامة الخيول ----------
  K.def('carousel', { name: 'دوامة الخيول', nameEn: 'Carousel', group: G,
    schema: [{ key: 'radius', label: 'نصف القطر', min: 3, max: 8, step: 0.5, def: 5, unit: 'م' }, { key: 'horses', label: 'الخيول', min: 6, max: 24, step: 1, def: 12 }, funColor('roof', 'لون المظلة', 'red'), { key: 'turning', label: 'تدور', type: 'bool', def: true }],
    presets: { 'حمراء': {}, 'زرقاء صغيرة': { radius: 3.5, horses: 8, roof: 'blue' }, 'كبيرة': { radius: 7.5, horses: 20, roof: 'purple' } },
    generate: (p, q) => {
      const P = K.parts(), R = p.radius, n = K.sides(q, 16) + 8, sp = p.turning ? 0.45 : 0, piv = [0, 0, 0];
      const S = P.custom('ride', spinMat('paint', { pivot: piv, axis: 'y', speed: sp })), Sm = P.custom('rideMetal', spinMat('metal', { pivot: piv, axis: 'y', speed: sp })), SL = P.custom('rideLights', spinMat('lamp', { pivot: piv, axis: 'y', speed: sp }));
      K.cyl(P('concrete'), [0, 0, 0], [0, 0.25, 0], R + 0.4, R + 0.4, n, 'concrete');
      K.cyl(S, [0, 0.25, 0], [0, 0.45, 0], R, R, n, 'woodLight'); K.cyl(S, [0, 0.25, 0], [0, 0.45, 0], R + 0.02, R + 0.02, n, p.roof, null, { noCaps: true });
      K.cyl(S, [0, 0.45, 0], [0, 3.6, 0], 0.9, 0.9, 10, 'yellow'); for (let k = 0; k < 10; k++) K.box(P('mirror'), [Math.cos(k / 10 * 6.283) * 0.91, 2, Math.sin(k / 10 * 6.283) * 0.91], [0.08, 1.4, 0.4], 'chrome', { rot: -k / 10 * 6.283 });
      // المظلة المخططة
      const roofY = 3.6; K.cyl(S, [0, roofY, 0], [0, roofY + 0.45, 0], R + 0.3, R + 0.3, n, p.roof);
      for (let k = 0; k < n; k++) { const a = (k + 0.5) / n * Math.PI * 2; K.box(S, [Math.cos(a) * (R + 0.31), roofY + 0.05, Math.sin(a) * (R + 0.31)], [0.05, 0.35, 0.9 * 2 * Math.PI * R / n], k % 2 ? 'white' : p.roof, { rot: -a + Math.PI / 2 }); K.box(SL, [Math.cos(a) * (R + 0.33), roofY + 0.3, Math.sin(a) * (R + 0.33)], [0.04, 0.1, 0.1], 'white', { rot: -a }); }
      stripeCone(S, [0, roofY + 0.45, 0], R + 0.3, 1.8, n, [p.roof, 'white']); K.cyl(Sm, [0, roofY + 2.2, 0], [0, roofY + 2.9, 0], 0.04, 0.04, 6, 'gold'); K.ball(S, [0, roofY + 2.95, 0], 0.15, 'gold');
      // الخيول على أعمدة ذهبية، صفّان
      for (let k = 0; k < p.horses; k++) { const ring = k % 2, a = k / p.horses * Math.PI * 2, rr = R * (ring ? 0.58 : 0.82), x = Math.cos(a) * rr, z = Math.sin(a) * rr, y = 1.25 + (k % 3) * 0.15;
        K.cyl(Sm, [x, 0.45, z], [x, roofY, z], 0.04, 0.04, 6, 'gold'); horseInto(S, [x, y, z], -a + Math.PI, ['white', 'brown', 'black', 'cream'][k % 4], ['yellow', 'black', 'woodLight', 'red'][k % 4]); }
      return K.done('carousel', P, { collider: { type: 'cylinder', radius: R + 0.4, height: roofY + 3 }, ride: { capacity: p.horses, speed: sp } });
    } });

  // ---------- الأفعوانية ----------
  K.def('coaster', { name: 'الأفعوانية', nameEn: 'Roller coaster', group: G,
    schema: [{ key: 'layout', label: 'المسار', type: 'enum', options: [['hills', 'تلال'], ['loop', 'تلال ودائرة'], ['kids', 'صغيرة للأطفال']], def: 'loop' }, funColor('track', 'لون السكة', 'red'), funColor('support', 'لون الأعمدة', 'white'), { key: 'cars', label: 'عربات القطار', min: 0, max: 6, step: 1, def: 4 }],
    presets: { 'بدائرة': {}, 'تلال زرقاء': { layout: 'hills', track: 'blue', support: 'yellow' }, 'للأطفال': { layout: 'kids', track: 'yellow', support: 'green', cars: 3 } },
    generate: (p, q) => {
      const P = K.parts(), kids = p.layout === 'kids', s = kids ? 0.45 : 1, Lx = 26 * s, Rz = 7 * s, N = q === 'low' ? 90 : 170;
      // المسار: بيضاوي على XZ بارتفاعات (صعود طويل ثم انحدارات)، ودائرة رأسية اختيارية في الضلع الخلفي
      const pts = [], ups = [];
      const hgt = u => { const a = u * Math.PI * 2; let h = 1.2 * s; if (u < 0.22) h = 1.2 * s + (u / 0.22) * 15 * s; else if (u < 0.32) h = 16.2 * s - ((u - 0.22) / 0.1) * 15 * s; else h = 1.2 * s + (4 + 3 * Math.cos(a * 3)) * s * Math.max(0, 1 - (u - 0.32) / 0.68 * 0.4); return kids ? Math.min(h, 5) : h; };
      for (let i = 0; i < N; i++) { const u = i / N, a = u * Math.PI * 2; const x = Math.sin(a) * Lx / 2, z = -Math.cos(a) * Rz; pts.push([x, hgt(u), z]); ups.push([0, 1, 0]); }
      if (p.layout === 'loop') { // استبدال جزء من الضلع الخلفي بدائرة رأسية (مع إزاحة جانبية بسيطة)
        const i0 = Math.round(N * 0.68), m = Math.round(N * 0.16), c = pts[i0 + Math.floor(m / 2)], r = 5.5, yb = pts[i0][1];
        for (let j = 0; j <= m; j++) { const t = j / m, a = t * Math.PI * 2; const dir = Math.sign(pts[i0 + m][0] - pts[i0][0]) || -1; pts[i0 + j] = [c[0] + dir * Math.sin(a) * r, yb + r - Math.cos(a) * r, c[2] + (t - 0.5) * 1.6]; ups[i0 + j] = [-dir * Math.sin(a), Math.cos(a), 0].map((v, k) => k === 1 ? Math.cos(a) : (k === 0 ? -Math.sin(a) * dir : 0)); }
      }
      const T = P('metal');
      const rail = [], off = kids ? 0.35 : 0.55;
      for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N], t = V.norm(V.sub(b, a)), up = V.norm(ups[i]), bi = V.norm(V.cross(t, up)); rail.push({ a, t, up, bi }); }
      for (let i = 0; i < N; i++) { const r0 = rail[i], r1 = rail[(i + 1) % N];
        for (const sd of [1, -1]) K.rod(T, V.add(r0.a, V.scale(r0.bi, sd * off)), V.add(r1.a, V.scale(r1.bi, sd * off)), 0.08 * s + 0.02, p.track);
        K.rod(T, V.sub(r0.a, V.scale(r0.up, 0.25 * s)), V.sub(r1.a, V.scale(r1.up, 0.25 * s)), 0.12 * s + 0.02, p.track);
        if (i % 2 === 0) K.rod(T, V.add(r0.a, V.scale(r0.bi, off)), V.add(r0.a, V.scale(r0.bi, -off)), 0.05, 'steel');
        if (i % 5 === 0 && r0.a[1] > 1 && r0.up[1] > 0.7) K.rod(P('paint'), V.sub(r0.a, V.scale(r0.up, 0.3 * s)), [r0.a[0], 0, r0.a[2]], 0.14 * s + 0.04, p.support); }
      // المحطة والقطار
      const st = pts[N - 4]; K.box(P('concrete'), [st[0] - 2 * s, 0.6 * s, st[2] - 2.2 * s], [8 * s, 1.2 * s, 2.2 * s], 'concrete');
      for (const x of [-5, 1]) K.rod(P('metal'), [st[0] + x * s, 1.2 * s, st[2] - 3 * s], [st[0] + x * s, 4.2 * s, st[2] - 3 * s], 0.1, 'steel'); K.box(P('paint'), [st[0] - 2 * s, 4.3 * s, st[2] - 1.5 * s], [8.5 * s, 0.2, 4 * s], 'blue');
      for (let k = 0; k < p.cars; k++) { const r0 = rail[(N - 3 - k * 3 + N) % N], o = r0.a, yaw = Math.atan2(r0.t[0], r0.t[2]), col = FUN[k % FUN.length];
        K.box(P('paint'), [0, 0.35 * s, 0], [1.4 * s, 0.6 * s, 1.8 * s], col, { at: o, rot: yaw }); K.box(P('paint'), [0, 0.75 * s, 0.75 * s], [1.4 * s, 0.4 * s, 0.25 * s], col, { at: o, rot: yaw });
        K.box(P('dark'), [0, 0.68 * s, 0], [1.2 * s, 0.1, 1.2 * s], 'dark', { at: o, rot: yaw }); K.box(P('metal'), [0, 0.9 * s, -0.1 * s], [1.2 * s, 0.08, 0.08], 'yellow', { at: o, rot: yaw }); }
      return K.done('coaster', P, { collider: K.boxCol(Lx + 2, 17 * s, Rz * 2 + 4), ride: { track: pts, capacity: p.cars * 4 } });
    } });

  // ---------- سيارات التصادم ----------
  K.def('bumper_cars', { name: 'سيارات التصادم', nameEn: 'Bumper cars', group: G,
    schema: [{ key: 'width', label: 'العرض', min: 8, max: 24, step: 1, def: 14, unit: 'م' }, { key: 'cars', label: 'السيارات', min: 0, max: 16, step: 1, def: 8 }, funColor('roof', 'لون السقف', 'blue')],
    presets: { 'ساحة': {}, 'صغيرة': { width: 9, cars: 4, roof: 'red' } },
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed), W = p.width, D = W * 0.65, H = 4.2;
      K.box(P('road'), [0, 0.1, 0], [W, 0.2, D], 'asphalt'); for (let i = -2; i <= 2; i++) K.box(P('metal'), [i * W / 5, 0.205, 0], [0.04, 0.01, D], 'steel');
      for (const [x, z, w, d] of [[0, D / 2, W, 0.3], [0, -D / 2, W, 0.3], [W / 2, 0, 0.3, D], [-W / 2, 0, 0.3, D]]) { K.box(P('paint'), [x, 0.5, z], [w, 0.6, d], 'yellow'); K.box(P('rubber'), [x, 0.5, z], [w + 0.05, 0.25, d + 0.05], 'black'); }
      for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) K.cyl(P('metal'), [x, 0, z], [x, H, z], 0.15, 0.15, 8, 'steel');
      K.box(P('paint'), [0, H + 0.3, 0], [W + 0.6, 0.5, D + 0.6], p.roof); K.box(P('metal'), [0, H - 0.02, 0], [W, 0.04, D], 'steel'); K.box(P('lamp'), [0, H - 0.06, 0], [W * 0.8, 0.04, 0.2], 'white');
      K.text(P('neon'), 'BUMPER CARS', 0, H + 0.3, D / 2 + 0.31, Math.min(0.12, W / 90), 'white');
      for (let k = 0; k < p.cars; k++) { const x = (rng() - 0.5) * (W - 3), z = (rng() - 0.5) * (D - 3), o = { at: [x, 0.2, z], rot: rng() * 6.283 }, col = FUN[k % FUN.length];
        K.box(P('rubber'), [0, 0.25, 0], [1.3, 0.3, 1.9], 'black', o); K.box(P('paint'), [0, 0.5, 0], [1.15, 0.35, 1.7], col, o); K.box(P('dark'), [0, 0.65, -0.1], [0.8, 0.12, 0.8], 'dark', o); K.box(P('paint'), [0, 0.85, -0.45], [0.8, 0.5, 0.15], col, o);
        K.cyl(P('dark'), AA.xform([0, 0.7, 0.4], o), AA.xform([0, 0.9, 0.3], o), 0.03, 0.03, 6, 'black'); K.cyl(P('dark'), AA.xform([0, 0.92, 0.3], o), AA.xform([0, 0.95, 0.28], o), 0.17, 0.17, 10, 'black');
        K.rod(P('metal'), AA.xform([0, 0.9, -0.7], o), AA.xform([0, H - 0.05, -0.7], o), 0.03, 'chrome'); }
      return K.done('bumper_cars', P, { collider: K.boxCol(W, 0.8, D), ride: { capacity: p.cars * 2 }, light: { at: [0, H - 0.4, 0], color: [1, 0.95, 0.85], intensity: 1, distance: W } });
    } });

  // ---------- برج السقوط ----------
  K.def('drop_tower', { name: 'برج السقوط', nameEn: 'Drop tower', group: G,
    schema: [{ key: 'height', label: 'الارتفاع', min: 15, max: 70, step: 1, def: 35, unit: 'م' }, { key: 'pos', label: 'مكان الحلقة', min: 0, max: 1, step: 0.05, def: 0.7 }, funColor('color', 'اللون', 'orange'), { key: 'moving', label: 'تتحرك', type: 'bool', def: true }],
    presets: { 'برتقالي': {}, 'عملاق': { height: 65, color: 'red' }, 'صغير': { height: 16, color: 'teal' } },
    generate: (p, q) => {
      const P = K.parts(), H = p.height, n = K.sides(q, 12), y0 = 1.2, travel = H - 6, yr = y0 + (p.moving ? 0 : p.pos * travel);
      K.cyl(P('concrete'), [0, 0, 0], [0, 1, 0], 4.5, 4.5, n + 4, 'concrete');
      K.cyl(P('metal'), [0, 1, 0], [0, H, 0], 1.0, 0.8, n, 'steel'); for (let y = 2; y < H - 2; y += 3) K.cyl(P('paint'), [0, y, 0], [0, y + 0.25, 0], 1.02, 1.02, n, p.color);
      K.cyl(P('paint'), [0, H, 0], [0, H + 1.4, 0], 1.6, 1.3, n, p.color); K.ball(P('lamp'), [0, H + 1.8, 0], 0.35, 'white'); K.text(P('neon'), 'DROP', 0, H + 0.7, 1.62, 0.12, 'white');
      const R = P.custom('ring', LP.mat('paint', { roughness: 0.55, rotor: { pivot: [0, yr, 0], axis: 'y', speed: p.moving ? 0.35 : 0, bob: p.moving ? travel : 0 } }));
      K.cyl(R, [0, yr, 0], [0, yr + 0.8, 0], 2.3, 2.3, n + 4, p.color); K.cyl(R, [0, yr + 0.8, 0], [0, yr + 1.1, 0], 2.0, 1.4, n + 4, 'yellow');
      const seats = Math.round(10 + H / 10); for (let k = 0; k < seats; k++) { const a = k / seats * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); K.box(R, [c * 2.5, yr + 0.25, s * 2.5], [0.55, 0.9, 0.5], 'dark', { rot: -a + Math.PI / 2 }); K.box(R, [c * 2.75, yr - 0.35, s * 2.75], [0.45, 0.12, 0.45], 'dark', { rot: -a }); K.rod(R, [c * 2.7, yr + 0.7, s * 2.7], [c * 2.95, yr + 0.1, s * 2.95], 0.04, 'yellow'); }
      return K.done('drop_tower', P, { collider: { type: 'cylinder', radius: 4.5, height: H + 2 }, ride: { capacity: seats, travel } });
    } });

  // ---------- الفناجين الدوارة ----------
  K.def('teacups', { name: 'الفناجين الدوارة', nameEn: 'Spinning teacups', group: G,
    schema: [{ key: 'cups', label: 'الفناجين', min: 3, max: 9, step: 1, def: 6 }, { key: 'turning', label: 'تدور', type: 'bool', def: true }],
    presets: { 'ست فناجين': {}, 'تسعة': { cups: 9 } },
    generate: (p, q) => {
      const P = K.parts(), R = 5.5, n = K.sides(q, 16) + 8, sp = p.turning ? 0.35 : 0, piv = [0, 0, 0];
      K.cyl(P('concrete'), [0, 0, 0], [0, 0.2, 0], R + 0.5, R + 0.5, n, 'concrete');
      const Pl = P.custom('platform', spinMat('paint', { pivot: piv, axis: 'y', speed: sp }));
      K.cyl(Pl, [0, 0.2, 0], [0, 0.35, 0], R, R, n, 'teal'); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; K.box(Pl, [Math.cos(a) * R * 0.5, 0.36, Math.sin(a) * R * 0.5], [R, 0.01, 0.3], 'white', { rot: -a }); }
      K.cyl(Pl, [0, 0.35, 0], [0, 1.3, 0], 0.9, 1.2, 10, 'pink'); K.dome(Pl, [0, 1.3, 0], 0.7, 0.5, 2, 10, 'white'); // إبريق في الوسط
      for (let k = 0; k < p.cups; k++) { const a = k / p.cups * Math.PI * 2, c = [Math.cos(a) * R * 0.66, 0.35, Math.sin(a) * R * 0.66], col = FUN[k % FUN.length];
        const C = P.custom('cup' + k, LP.mat('paint', { roughness: 0.4, orbit: { anchor: c, center: piv, axis: 'y', speed: sp } }));
        K.cyl(C, c, V.add(c, [0, 0.2, 0]), 0.5, 0.6, 12, 'white'); K.cyl(C, V.add(c, [0, 0.2, 0]), V.add(c, [0, 1.1, 0]), 0.75, 1.05, 14, col, null, { noCaps: true }); K.cyl(C, V.add(c, [0, 0.2, 0]), V.add(c, [0, 1.08, 0]), 0.95, 0.68, 14, 'white', null, { noCaps: true });
        K.box(C, V.add(c, [1.05, 0.7, 0]), [0.12, 0.45, 0.12], col); K.cyl(C, V.add(c, [0, 0.25, 0]), V.add(c, [0, 0.55, 0]), 0.2, 0.2, 8, 'dark'); K.cyl(C, V.add(c, [0, 0.55, 0]), V.add(c, [0, 0.62, 0]), 0.35, 0.35, 10, 'dark'); }
      return K.done('teacups', P, { collider: { type: 'cylinder', radius: R + 0.5, height: 1.5 }, ride: { capacity: p.cups * 4, speed: sp } });
    } });

  // ---------- السفينة المتأرجحة ----------
  K.def('pirate_ship', { name: 'السفينة المتأرجحة', nameEn: 'Swinging pirate ship', group: G,
    schema: [{ key: 'length', label: 'الطول', min: 8, max: 18, step: 1, def: 13, unit: 'م' }, funColor('hull', 'لون السفينة', 'brown'), { key: 'swinging', label: 'تتأرجح', type: 'bool', def: true }],
    presets: { 'خشبية': {}, 'حمراء': { hull: 'red', length: 10 } },
    generate: (p, q) => {
      const P = K.parts(), L = p.length, H = L * 0.75 + 2, piv = [0, H, 0], arm = H - 2.6;
      const S = P.custom('ship', LP.mat('paint', { roughness: 0.6, rotor: { pivot: piv, axis: 'x', speed: p.swinging ? 1.0 : 0, swing: p.swinging ? 0.95 : 0 } })), Sm = P.custom('shipMetal', LP.mat('metal', { metalness: 0.45, roughness: 0.4, rotor: { pivot: piv, axis: 'x', speed: p.swinging ? 1.0 : 0, swing: p.swinging ? 0.95 : 0 } }));
      const yb = H - arm; // قاع السفينة
      K.extrude(S, [[-L / 2, yb + 0.9], [-L / 2 + 1.2, yb], [L / 2 - 1.2, yb], [L / 2, yb + 0.9], [L / 2 + 0.4, yb + 1.8], [-L / 2 - 0.4, yb + 1.8]], 'z', -1.6, 1.6, p.hull, null);
      for (const z of [-1.62, 1.62]) { K.box(S, [0, yb + 1.3, z], [L - 1, 0.18, 0.04], 'yellow'); for (let i = 0; i < 5; i++) K.box(S, [-L / 2 + 2 + i * (L - 4) / 4, yb + 0.85, z], [0.5, 0.4, 0.04], 'dark'); }
      for (let r = 0; r < Math.floor(L / 1.6); r++) { const z0 = 0, z = -L / 2 + 1.3 + r * 1.6; K.box(S, [z, yb + 1.85, z0], [0.5, 0.5, 2.8], 'red'); K.box(S, [z - 0.25, yb + 2.3, z0], [0.12, 0.6, 2.8], 'red'); }
      for (const sd of [-1, 1]) K.box(S, [sd * (L / 2 + 0.6), yb + 2.2, 0], [0.8, 0.8, 1.2], p.hull);
      K.box(S, [L / 2 + 0.8, yb + 2.8, 0], [0.4, 0.8, 0.6], 'gold'); // رأس السفينة
      // الذراعان من المحور إلى السفينة
      for (const z of [-1.3, 1.3]) for (const x of [-1, 1]) K.rod(Sm, [0, H, z], [x * L * 0.3, yb + 1.8, z], 0.12, 'steel');
      // الحامل
      for (const z of [-2.2, 2.2]) for (const x of [-1, 1]) K.rod(P('metal'), [0, H + 0.2, z], [x * L * 0.45, 0, z * 1.4], 0.25, 'yellow');
      K.cyl(P('metal'), [0, H, -2.4], [0, H, 2.4], 0.35, 0.35, 10, 'steel'); K.box(P('concrete'), [0, 0.15, 0], [L + 2, 0.3, 7], 'concrete');
      // الصاري والعلم (مع السفينة)
      K.rod(Sm, [0, yb + 1.8, 0], [0, yb + 1.8 + L * 0.35, 0], 0.08, 'woodDark'); K.box(S, [0.6, yb + 1.8 + L * 0.3, 0], [1.2, 0.8, 0.04], 'black');
      return K.done('pirate_ship', P, { collider: K.boxCol(L + 2, H + 1, 7), ride: { capacity: Math.floor(L / 1.6) * 5 } });
    } });

  // ---------- ملعب الأطفال ----------
  K.def('playground', { name: 'ملعب أطفال', nameEn: 'Playground', group: G,
    schema: [{ key: 'kind', label: 'اللعبة', type: 'enum', options: [['slide', 'زحليقة'], ['seesaw', 'ميزان (طرنبة)'], ['climber', 'برج تسلق بزحليقة'], ['sandbox', 'حوض رمل'], ['merry', 'دوّارة يدوية'], ['spring', 'حصان بزنبرك'], ['trampoline', 'ترامبولين']], def: 'climber' }, funColor('color', 'اللون', 'yellow'), funColor('color2', 'اللون الثاني', 'blue')],
    presets: { 'برج': {}, 'زحليقة حمراء': { kind: 'slide', color: 'red' }, 'ميزان': { kind: 'seesaw' }, 'دوّارة': { kind: 'merry', color: 'green' } },
    generate: (p, q) => {
      const P = K.parts(), k = p.kind, c1 = p.color, c2 = p.color2, n = K.sides(q, 12);
      // زحليقة: سطح منحنٍ متصل (شرائح مائلة) وحافتان
      const slideInto = (x0, y0, len, o) => { const X = v => AA.xform(v, o || {}), pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([x0, 0.35 + (y0 - 0.35) * Math.pow(1 - t, 1.6), len * t]); }
        for (let i = 0; i < 10; i++) { const a = pts[i], b = pts[i + 1], L0 = X([a[0] - 0.35, a[1], a[2]]), R0 = X([a[0] + 0.35, a[1], a[2]]), L1 = X([b[0] - 0.35, b[1], b[2]]), R1 = X([b[0] + 0.35, b[1], b[2]]);
          K.quad(P('plastic'), L0, R0, R1, L1, c1, null); K.quad(P('plastic'), L1, R1, R0, L0, K.c(c1).map(v => v * 0.8), null);
          for (const sd of [-0.37, 0.37]) K.rod(P('plastic'), X([a[0] + sd, a[1] + 0.12, a[2]]), X([b[0] + sd, b[1] + 0.12, b[2]]), 0.05, c2); }
        K.rod(P('metal'), X([x0, 0, len]), X([x0, 0.35, len]), 0.05, c2); };
      if (k === 'slide') { slideInto(0, 1.8, 3.2); for (let s = 0; s < 6; s++) K.rod(P('metal'), [-0.3, s * 0.3, -0.9 + s * 0.15], [0.3, s * 0.3, -0.9 + s * 0.15], 0.03, 'steel'); for (const x of [-0.35, 0.35]) K.rod(P('metal'), [x, 0, -0.95], [x, 2.6, -0.05], 0.05, c2); K.box(P('plastic'), [0, 1.8, -0.15], [0.9, 0.08, 0.4], c2); }
      else if (k === 'seesaw') { K.cyl(P('metal'), [0, 0.45, -0.25], [0, 0.45, 0.25], 0.1, 0.1, 8, c2); for (const z of [-0.25, 0.25]) K.rod(P('metal'), [0, 0.45, z], [0, 0, z * 1.8], 0.06, c2); K.box(P('plastic'), [0, 0.55, 0], [3.4, 0.08, 0.3], c1, null, 0.12); for (const x of [-1.5, 1.5]) { K.box(P('plastic'), [x, 0.6 + x * 0.04 * 3, 0], [0.4, 0.06, 0.32], c2); K.rod(P('metal'), [x * 0.85, 0.6 + x * 0.1, -0.15], [x * 0.85, 0.85 + x * 0.1, 0.15], 0.03, 'steel'); } }
      else if (k === 'climber') { const h = 1.6; for (const x of [-0.9, 0.9]) for (const z of [-0.9, 0.9]) K.rod(P('metal'), [x, 0, z], [x, h + 1.4, z], 0.07, c2); K.box(P('wood'), [0, h, 0], [1.9, 0.1, 1.9], 'woodLight'); stripeCone(P('plastic'), [0, h + 1.4, 0], 1.4, 1, 4, [c1, 'white'], { rot: Math.PI / 4 });
        for (let s = 0; s < 6; s++) K.rod(P('metal'), [-0.9, 0.25 + s * 0.27, -0.9], [-0.9, 0.25 + s * 0.27, 0.9], 0.03, 'steel'); for (const z of [-0.9, 0.9]) K.box(P('plastic'), [0, h + 0.45, z], [1.8, 0.7, 0.05], z > 0 ? c1 : 'white'); slideInto(1.2, h, 3, { at: [0, 0, 0], rot: Math.PI / 2 }); }
      else if (k === 'sandbox') { for (const [x, z, w, d] of [[0, 1.5, 3.3, 0.3], [0, -1.5, 3.3, 0.3], [1.5, 0, 0.3, 3], [-1.5, 0, 0.3, 3]]) K.box(P('wood'), [x, 0.15, z], [w, 0.3, d], c1); K.box(P('ground'), [0, 0.12, 0], [2.7, 0.2, 2.7], 'sand'); K.cyl(P('plastic'), [0.6, 0.22, 0.5], [0.6, 0.45, 0.5], 0.18, 0.22, 8, c2); K.box(P('plastic'), [-0.5, 0.25, -0.4], [0.5, 0.04, 0.12], 'red', null, 0.3); K.ball(P('ground'), [-0.3, 0.25, 0.6], 0.25, 'sand2'); }
      else if (k === 'merry') { const M = P.custom('merry', spinMat('metal', { pivot: [0, 0, 0], axis: 'y', speed: 0.8 })); K.cyl(P('concrete'), [0, 0, 0], [0, 0.1, 0], 1.6, 1.6, n, 'concrete'); K.cyl(M, [0, 0.25, 0], [0, 0.35, 0], 1.4, 1.4, n + 4, c1); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; K.box(M, [Math.cos(a) * 0.7, 0.36, Math.sin(a) * 0.7], [1.4, 0.01, 0.2], c2, { rot: -a }); K.rod(M, [Math.cos(a) * 1.3, 0.35, Math.sin(a) * 1.3], [Math.cos(a) * 0.3, 1.0, Math.sin(a) * 0.3], 0.03, 'steel'); } K.cyl(M, [0, 0.9, 0], [0, 1.05, 0], 0.35, 0.35, 10, c2); }
      else if (k === 'spring') { K.cyl(P('concrete'), [0, 0, 0], [0, 0.08, 0], 0.4, 0.4, 10, 'concrete'); for (let i = 0; i < 8; i++) K.cyl(P('metal'), [0, 0.1 + i * 0.05, 0], [0, 0.13 + i * 0.05, 0], 0.11, 0.11, 8, 'steel'); horseInto(P('plastic'), [0, 0.85, 0], 0, c1, c2); for (const x of [-0.18, 0.18]) K.rod(P('metal'), [x, 1.0, 0.3], [x, 1.25, 0.35], 0.03, 'black'); }
      else { K.cyl(P('metal'), [0, 0.65, 0], [0, 0.75, 0], 1.7, 1.7, n + 8, c1, null, { noCaps: true }); K.cyl(P('dark'), [0, 0.7, 0], [0, 0.72, 0], 1.5, 1.5, n + 8, 'black'); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; K.rod(P('metal'), [Math.cos(a) * 1.6, 0.68, Math.sin(a) * 1.6], [Math.cos(a) * 1.7, 0, Math.sin(a) * 1.7], 0.04, 'steel'); K.rod(P('metal'), [Math.cos(a) * 1.65, 0.75, Math.sin(a) * 1.65], [Math.cos(a) * 1.65, 2.3, Math.sin(a) * 1.65], 0.025, c2); } }
      return K.done('playground', P, { collider: K.boxCol(3.4, 3, 3.4) });
    } });

  // ---------- عربات الأكل ----------
  K.def('food_stall', { name: 'عربة أكل', nameEn: 'Food cart', group: G,
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['popcorn', 'فشار'], ['cotton', 'غزل البنات'], ['icecream', 'آيس كريم'], ['drinks', 'عصيرات'], ['balloons', 'بالونات'], ['corn', 'ذرة مشوية']], def: 'popcorn' }, funColor('color', 'اللون', 'red')],
    presets: { 'فشار': {}, 'غزل بنات': { kind: 'cotton', color: 'pink' }, 'آيس كريم': { kind: 'icecream', color: 'teal' }, 'بالونات': { kind: 'balloons', color: 'yellow' } },
    generate: (p, q) => {
      const P = K.parts(), k = p.kind, c = p.color, rng = AA.rng(p.seed), n = K.sides(q, 12);
      if (k === 'balloons') { K.cyl(P('paint'), [0, 0, 0], [0, 0.9, 0], 0.25, 0.2, 8, c); for (let i = 0; i < 14; i++) { const a = rng() * 6.283, r = rng() * 0.6, top = [Math.cos(a) * r, 1.9 + rng() * 0.8, Math.sin(a) * r]; K.rod(P('dark'), [0, 0.9, 0], top, 0.006, 'white'); K.ball(P('plastic'), V.add(top, [0, 0.22, 0]), 0.22, FUN[i % FUN.length]); } return K.done('food_stall', P, {}); }
      K.box(P('paint'), [0, 0.65, 0], [1.6, 0.9, 0.85], c); K.box(P('paint'), [0, 1.12, 0], [1.7, 0.06, 0.95], 'white');
      for (const x of [-0.55, 0.55]) K.cyl(P('rubber'), [x, 0.22, 0.45], [x, 0.22, 0.52], 0.22, 0.22, 10, 'black'); K.rod(P('metal'), [0.85, 0.9, 0], [1.25, 0.95, 0], 0.03, 'chrome');
      for (const [x, z] of [[-0.75, -0.4], [0.75, -0.4], [-0.75, 0.4], [0.75, 0.4]]) K.rod(P('metal'), [x, 1.15, z], [x, 2.2, z], 0.025, 'chrome');
      // مظلة مخططة
      for (let i = 0; i < 8; i++) K.box(P('cloth'), [-0.8 + (i + 0.5) * 0.2, 2.25, 0], [0.2, 0.06, 1.1], i % 2 ? 'white' : c); for (let i = 0; i < 8; i++) K.box(P('cloth'), [-0.8 + (i + 0.5) * 0.2, 2.12, 0.56], [0.2, 0.22, 0.02], i % 2 ? 'white' : c);
      const label = { popcorn: 'POPCORN', cotton: 'CANDY', icecream: 'ICE CREAM', drinks: 'JUICE', corn: 'CORN' }[k];
      K.box(P('paint'), [0, 0.8, 0.43], [1.3, 0.3, 0.02], 'white'); K.text(P('paint'), label, 0, 0.8, 0.445, 0.035, c);
      if (k === 'popcorn') { K.box(P('glass'), [0, 1.5, 0], [0.7, 0.7, 0.6], 'glass'); K.box(P('lamp'), [0, 1.85, 0], [0.5, 0.04, 0.4], 'white'); K.box(P('flower'), [0, 1.25, 0], [0.62, 0.18, 0.52], 'cream'); for (let i = 0; i < 3; i++) K.cyl(P('paint'), [-0.6 + i * 0.12, 1.15, 0.2], [-0.62 + i * 0.12, 1.4, 0.2], 0.04, 0.055, 6, i % 2 ? 'white' : 'red'); }
      if (k === 'cotton') { K.cyl(P('metal'), [0, 1.15, 0], [0, 1.4, 0], 0.35, 0.35, 12, 'chrome', null, { noCaps: true }); for (let i = 0; i < 4; i++) { const x = -0.6 + i * 0.4; K.rod(P('wood'), [x, 1.2, 0.3], [x, 1.55, 0.3], 0.01, 'woodLight'); K.ball(P('flower'), [x, 1.68, 0.3], 0.13, i % 2 ? 'pink' : 'blue'); } }
      if (k === 'icecream') { K.box(P('glass'), [0, 1.3, 0], [1.3, 0.35, 0.6], 'glass'); for (let i = 0; i < 5; i++) K.box(P('flower'), [-0.5 + i * 0.25, 1.2, 0], [0.2, 0.08, 0.4], ['pink', 'cream', 'brown', 'green', 'yellow'][i]); K.cyl(P('paint'), [0.65, 1.75, 0], [0.65, 2.0, 0], 0.01, 0.08, 6, 'woodLight'); K.ball(P('flower'), [0.65, 2.05, 0], 0.09, 'pink'); }
      if (k === 'drinks') { for (let i = 0; i < 3; i++) { K.cyl(P('glass'), [-0.45 + i * 0.45, 1.15, 0], [-0.45 + i * 0.45, 1.65, 0], 0.16, 0.16, 10, 'glass'); K.cyl(P('flower'), [-0.45 + i * 0.45, 1.16, 0], [-0.45 + i * 0.45, 1.5, 0], 0.15, 0.15, 10, ['orange', 'red', 'green'][i]); } }
      if (k === 'corn') { K.box(P('dark'), [0, 1.2, 0], [1.2, 0.12, 0.6], 'black'); for (let i = 0; i < 5; i++) K.cyl(P('flower'), [-0.4 + i * 0.2, 1.3, -0.15], [-0.4 + i * 0.2, 1.3, 0.15], 0.04, 0.04, 6, 'yellow'); K.box(P('lamp'), [0, 1.13, 0], [1.1, 0.02, 0.5], 'orange'); }
      return K.done('food_stall', P, { collider: K.boxCol(1.8, 2.3, 1.1), interact: 'buy' });
    } });

  // ---------- بوابة الملاهي وشباك التذاكر ----------
  K.def('park_gate', { name: 'بوابة الملاهي', nameEn: 'Theme park gate', group: G,
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['gate', 'بوابة بقوس'], ['booth', 'شباك تذاكر'], ['turnstile', 'بوابة دوّارة']], def: 'gate' }, funColor('color', 'اللون', 'purple'), { key: 'sign', label: 'اللوحة', type: 'enum', options: [['FUN LAND', 'FUN LAND'], ['FUN PARK', 'FUN PARK'], ['ABODEN PARK', 'ABODEN PARK']], def: 'FUN LAND' }],
    presets: { 'بوابة': {}, 'شباك تذاكر': { kind: 'booth', color: 'red' }, 'بوابة دوارة': { kind: 'turnstile' } },
    generate: (p, q) => {
      const P = K.parts(), c = p.color, n = K.sides(q, 12);
      if (p.kind === 'gate') { const W = 10, H = 6;
        for (const x of [-W / 2, W / 2]) { K.cyl(P('paint'), [x, 0, 0], [x, H, 0], 0.7, 0.6, n, c); for (let y = 1; y < H; y += 1.2) K.cyl(P('paint'), [x, y, 0], [x, y + 0.3, 0], 0.72, 0.72, n, 'yellow'); stripeCone(P('paint'), [x, H, 0], 0.95, 1.6, n, [c, 'white']); K.ball(P('paint'), [x, H + 1.7, 0], 0.2, 'gold'); }
        const arc = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16; arc.push([-Math.cos(a) * W / 2, H - 0.8 + Math.sin(a) * 1.6, 0]); } for (let i = 0; i < 16; i++) { K.rod(P('paint'), arc[i], arc[i + 1], 0.35, 'yellow'); K.ball(P('lamp'), V.add(arc[i], [0, 0, 0.38]), 0.09, 'white'); }
        K.box(P('paint'), [0, H + 0.4, 0.1], [W * 0.62, 1.1, 0.25], c); K.text(P('neon'), p.sign, 0, H + 0.4, 0.24, Math.min(0.16, W * 0.55 / (p.sign.length * 6)), 'white');
        for (let i = 0; i < 3; i++) K.box(P('metal'), [-2.4 + i * 2.4, 1.1, 0], [0.08, 2.2, 0.08], 'steel'); K.box(P('metal'), [0, 2.2, 0], [W - 1.5, 0.08, 0.08], 'steel');
        return K.done('park_gate', P, { collider: K.boxCol(W + 1.6, H + 2, 1.6), entrance: [0, 0, 2] }); }
      if (p.kind === 'booth') { K.box(P('paint'), [0, 1.3, 0], [2.4, 2.6, 2], c); K.box(P('paint'), [0, 1.0, 1.01], [2.4, 0.08, 0.3], 'white'); K.box(P('glassSolid'), [0, 1.65, 1.005], [1.6, 0.9, 0.02], 'glassDark'); K.box(P('dark'), [0, 1.17, 1.02], [0.4, 0.12, 0.02], 'black');
        stripeCone(P('paint'), [0, 2.6, 0], 1.9, 1.3, 8, [c, 'white'], { rot: Math.PI / 8 }); K.box(P('paint'), [0, 2.85, 1.15], [2.2, 0.5, 0.1], 'yellow'); K.text(P('paint'), 'TICKETS', 0, 2.85, 1.21, 0.05, 'red');
        return K.done('park_gate', P, { collider: K.boxCol(2.4, 3.9, 2), interact: 'tickets' }); }
      for (let i = 0; i < 3; i++) { const x = (i - 1) * 1.2; K.box(P('metal'), [x, 0.5, 0], [0.3, 1.0, 0.9], 'steel'); K.box(P('paint'), [x, 1.02, 0], [0.32, 0.06, 0.92], c); const T = P.custom('arms' + i, LP.mat('metal', { metalness: 0.45, roughness: 0.4, rotor: { pivot: [x + 0.15, 0.85, 0], axis: 'x', speed: 0 } })); for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; K.rod(T, [x + 0.16, 0.85, 0], [x + 0.6, 0.85 + Math.sin(a) * 0.4, Math.cos(a) * 0.4], 0.025, 'chrome'); } K.box(P('lamp'), [x, 1.06, 0.3], [0.1, 0.02, 0.1], 'green'); }
      return K.done('park_gate', P, { collider: K.boxCol(3.6, 1.1, 0.9) });
    } });

  // ---------- أكشاك الألعاب والجوائز ----------
  K.def('game_booth', { name: 'كشك ألعاب', nameEn: 'Carnival game booth', group: G,
    schema: [{ key: 'kind', label: 'اللعبة', type: 'enum', options: [['rings', 'رمي الحلقات'], ['cans', 'إسقاط العلب'], ['ducks', 'صيد البط'], ['hammer', 'مطرقة القوة'], ['claw', 'آلة الدباديب']], def: 'cans' }, funColor('color', 'اللون', 'red')],
    presets: { 'إسقاط العلب': {}, 'رمي الحلقات': { kind: 'rings', color: 'blue' }, 'صيد البط': { kind: 'ducks', color: 'teal' }, 'مطرقة القوة': { kind: 'hammer', color: 'orange' }, 'آلة الدباديب': { kind: 'claw', color: 'pink' } },
    generate: (p, q) => {
      const P = K.parts(), k = p.kind, c = p.color, rng = AA.rng(p.seed);
      const teddy = (at, col, s) => { s = s || 1; K.ball(P('cloth'), V.add(at, [0, 0.12 * s, 0]), 0.13 * s, col); K.ball(P('cloth'), V.add(at, [0, 0.3 * s, 0]), 0.09 * s, col); for (const x of [-0.06, 0.06]) K.ball(P('cloth'), V.add(at, [x * s, 0.38 * s, 0]), 0.035 * s, col); K.ball(P('dark'), V.add(at, [0, 0.29 * s, 0.085 * s]), 0.02 * s, 'black'); };
      if (k === 'hammer') { K.box(P('concrete'), [0, 0.1, 0], [1.4, 0.2, 1.4], 'concreteDark'); K.box(P('paint'), [0, 0.3, 0.3], [0.5, 0.25, 0.5], 'red'); K.box(P('paint'), [0, 3.2, -0.3], [0.5, 6, 0.3], c); for (let i = 0; i < 10; i++) K.box(P(i < 7 ? 'paint' : 'lamp'), [0, 0.6 + i * 0.55, -0.14], [0.35, 0.4, 0.02], ['green', 'green', 'yellow', 'yellow', 'yellow', 'orange', 'orange', 'red', 'red', 'red'][i]); K.ball(P('lamp'), [0, 6.4, -0.3], 0.3, 'yellow'); K.rod(P('wood'), [0.6, 0, 0.5], [0.4, 1.1, 0.6], 0.04, 'woodLight'); K.box(P('rubber'), [0.4, 1.15, 0.6], [0.35, 0.2, 0.2], 'black'); return K.done('game_booth', P, { collider: K.boxCol(1.4, 6.8, 1.4), interact: 'play' }); }
      if (k === 'claw') { K.box(P('paint'), [0, 0.5, 0], [1.1, 1, 1.1], c); K.box(P('glass'), [0, 1.5, 0], [1.08, 1.0, 1.08], 'glass'); K.box(P('paint'), [0, 2.15, 0], [1.15, 0.3, 1.15], c); K.text(P('neon'), 'PRIZE', 0, 2.15, 0.58, 0.035, 'white');
        for (let i = 0; i < 12; i++) teddy([(rng() - 0.5) * 0.8, 1.0, (rng() - 0.5) * 0.8], FUN[i % FUN.length], 0.6); K.rod(P('metal'), [0.1, 2.0, 0.1], [0.1, 1.55, 0.1], 0.01, 'chrome'); for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283; K.rod(P('metal'), [0.1, 1.55, 0.1], [0.1 + Math.cos(a) * 0.08, 1.42, 0.1 + Math.sin(a) * 0.08], 0.012, 'chrome'); }
        K.box(P('paint'), [0, 0.95, 0.6], [0.6, 0.1, 0.2], 'black'); K.rod(P('dark'), [-0.1, 1.0, 0.62], [-0.1, 1.12, 0.62], 0.015, 'black'); K.ball(P('paint'), [-0.1, 1.14, 0.62], 0.035, 'red'); K.cyl(P('paint'), [0.12, 1.0, 0.62], [0.12, 1.03, 0.62], 0.04, 0.04, 8, 'green');
        return K.done('game_booth', P, { collider: K.boxCol(1.15, 2.3, 1.15), interact: 'play' }); }
      // كشك: منضدة وأعمدة وسقف مخطط ورفوف جوائز
      const W = 3.2, D = 2.2; K.box(P('paint'), [0, 0.5, D / 2 - 0.2], [W, 1.0, 0.4], c); K.box(P('wood'), [0, 1.03, D / 2 - 0.2], [W + 0.1, 0.06, 0.5], 'woodLight');
      for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) K.box(P('wood'), [x, 1.35, z], [0.1, 2.7, 0.1], 'white');
      for (let i = 0; i < 8; i++) K.box(P('cloth'), [-W / 2 + (i + 0.5) * W / 8, 2.75, 0], [W / 8, 0.08, D + 0.3], i % 2 ? 'white' : c);
      for (let i = 0; i < 8; i++) K.box(P('cloth'), [-W / 2 + (i + 0.5) * W / 8, 2.55, D / 2 + 0.15], [W / 8, 0.35, 0.02], i % 2 ? 'white' : c);
      K.box(P('paint'), [0, 1.4, -D / 2], [W, 2.6, 0.06], 'yellow'); for (let r = 0; r < 3; r++) { K.box(P('wood'), [0, 1.3 + r * 0.45, -D / 2 + 0.15], [W - 0.2, 0.04, 0.3], 'woodDark'); for (let i = 0; i < 7; i++) teddy([-W / 2 + 0.4 + i * (W - 0.8) / 6, 1.32 + r * 0.45, -D / 2 + 0.15], FUN[(i + r) % FUN.length], 0.8 - r * 0.15); }
      const label = { rings: 'RING TOSS', cans: 'KNOCK DOWN', ducks: 'DUCK POND' }[k]; K.box(P('paint'), [0, 3.1, D / 2 + 0.15], [W * 0.8, 0.5, 0.06], 'white'); K.text(P('paint'), label, 0, 3.1, D / 2 + 0.19, 0.045, c);
      if (k === 'cans') { K.box(P('wood'), [0, 1.0, -0.2], [1.2, 0.06, 0.5], 'woodDark'); K.box(P('wood'), [0, 0.5, -0.2], [0.15, 1.0, 0.15], 'woodDark'); let i = 0; for (let r = 0; r < 4; r++) for (let j = 0; j < 4 - r; j++, i++) { const x = (j - (3 - r) / 2) * 0.13; K.cyl(P('metal'), [x, 1.03 + r * 0.17, -0.2], [x, 1.19 + r * 0.17, -0.2], 0.055, 0.055, 8, i % 3 ? 'red' : 'chrome'); } for (let b = 0; b < 3; b++) K.ball(P('plastic'), [-1 + b * 0.15, 1.12, D / 2 - 0.15], 0.05, 'white'); }
      if (k === 'rings') { for (let r = 0; r < 3; r++) for (let j = 0; j < 5; j++) { const x = -0.8 + j * 0.4, z = -0.1 - r * 0.25; K.box(P('wood'), [x, 0.5 + r * 0.15, z], [0.3, 1.0 + r * 0.3, 0.2], 'woodDark'); K.cyl(P('glass'), [x, 1.0 + r * 0.3, z], [x, 1.25 + r * 0.3, z], 0.04, 0.02, 6, 'glass'); } for (let b = 0; b < 4; b++) K.cyl(P('plastic'), [-1.1 + b * 0.18, 1.07, D / 2 - 0.15], [-1.1 + b * 0.18, 1.09, D / 2 - 0.15], 0.08, 0.08, 10, FUN[b], null, { noCaps: true }); }
      if (k === 'ducks') { K.box(P('paint'), [0, 0.45, -0.2], [2.4, 0.5, 0.9], 'blue'); K.box(P('water'), [0, 0.68, -0.2], [2.3, 0.04, 0.8], 'water'); for (let i = 0; i < 9; i++) { const x = -1 + (i % 5) * 0.5, z = -0.45 + Math.floor(i / 5) * 0.4; K.ball(P('plastic'), [x, 0.75, z], 0.08, 'yellow'); K.ball(P('plastic'), [x + 0.06, 0.85, z], 0.05, 'yellow'); K.box(P('plastic'), [x + 0.12, 0.85, z], [0.05, 0.02, 0.03], 'orange'); } K.rod(P('wood'), [1.3, 1.05, 0.6], [0.9, 1.5, 0.3], 0.015, 'woodLight'); }
      return K.done('game_booth', P, { collider: K.boxCol(W, 3.2, D), interact: 'play' });
    } });

  // ---------- القلعة النطاطة ----------
  K.def('bouncy_castle', { name: 'القلعة النطاطة', nameEn: 'Bouncy castle', group: G,
    schema: [{ key: 'size', label: 'المقاس', min: 3, max: 8, step: 0.5, def: 5, unit: 'م' }, funColor('color', 'اللون', 'red'), funColor('color2', 'اللون الثاني', 'yellow')],
    presets: { 'حمراء': {}, 'وردية': { color: 'pink', color2: 'purple' }, 'كبيرة زرقاء': { size: 7.5, color: 'blue', color2: 'yellow' } },
    generate: (p, q) => {
      const P = K.parts(), S = p.size, c1 = p.color, c2 = p.color2, n = K.sides(q, 12), B = P('plastic');
      K.box(B, [0, 0.3, 0], [S, 0.6, S], c2); K.box(B, [0, 0.62, 0], [S - 0.6, 0.06, S - 0.6], 'blue');
      for (const [x, z, w, d] of [[0, -S / 2 + 0.2, S, 0.4], [-S / 2 + 0.2, 0, 0.4, S], [S / 2 - 0.2, 0, 0.4, S]]) { K.box(B, [x, 1.3, z], [w, 1.4, d], c1); for (let i = 0; i < 5; i++) K.box(B, [x + (w > 1 ? -S / 2 + (i + 0.5) * S / 5 : 0), 2.15, z + (d > 1 ? -S / 2 + (i + 0.5) * S / 5 : 0)], [w > 1 ? S / 10 : 0.42, 0.35, d > 1 ? S / 10 : 0.42], i % 2 ? c2 : c1); }
      K.box(P('glass'), [0, 1.3, S / 2 - 0.1], [S - 1.2, 1.2, 0.04], 'white');
      for (const x of [-S / 2 + 0.3, S / 2 - 0.3]) for (const z of [-S / 2 + 0.3, S / 2 - 0.3]) { K.cyl(B, [x, 0.6, z], [x, 2.9, z], 0.38, 0.38, n, c2); K.cyl(B, [x, 2.9, z], [x, 3.1, z], 0.42, 0.42, n, c1); stripeCone(B, [x, 3.1, z], 0.45, 0.9, n, [c1, 'white']); }
      K.box(B, [0, 0.25, S / 2 + 0.6], [S * 0.6, 0.3, 1.2], c1, null, 0); for (let i = 0; i < 4; i++) K.cyl(B, [-S * 0.3 + 0.2, 0.42, S / 2 + 0.1 + i * 0.32], [S * 0.3 - 0.2, 0.42, S / 2 + 0.1 + i * 0.32], 0.12, 0.12, 8, c2);
      K.box(P('paint'), [-S / 2 - 0.5, 0.35, -S / 2 + 0.6], [0.6, 0.5, 0.5], 'green'); K.rod(P('dark'), [-S / 2 - 0.2, 0.4, -S / 2 + 0.6], [-S / 2 + 0.1, 0.5, -S / 2 + 0.8], 0.08, c2); // منفاخ الهواء
      return K.done('bouncy_castle', P, { collider: K.boxCol(S, 3.2, S + 1.2), bouncy: true });
    } });
})(typeof window !== 'undefined' ? window : globalThis);

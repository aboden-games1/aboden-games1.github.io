// Aboden Assets — military/mil-core.js — حزمة المعسكرات (العسكرية)
// معسكرات ومستودعات وغرف عسكرية وحظائر ولوازم الجيش وأسلحة ومركبات وعسكر — بنفس أسلوب حزمة الأساسيات (لو-بولي بأوجه ظاهرة)
// ونفس أدواتها (AA.kit). كل أصل اسمه mil_X، وله نظير بأسلوب روبلكس rbx_mil_X تلقائياً (roblox/rbx-core.js).
// المحاور: الأمام +Z، Y للأعلى، الوحدة المتر. الأسلحة كلها أشكال ألعاب مبسطة (مجسمات عرض) بلا أي تفاصيل تشغيل.
(function (g) {
  'use strict';
  const AA = g.AA, K = AA.kit, V = AA.v, LP = AA.lp;
  const M = AA.mil = {};
  // ألوان عسكرية تضاف للوحة الحزمة
  Object.assign(K.PAL, {
    olive: '#5d6838', olive2: '#4b552c', oliveDark: '#383f22', oliveLight: '#7d8a4e', khaki: '#b9a37a', khaki2: '#a08b62', tan: '#c8b088', tanDark: '#a8915f',
    camoBrown: '#76603f', gunmetal: '#363a3e', gunmetal2: '#4f5459', canvas: '#9c9474', canvas2: '#857d5f', sandbag: '#b9a67d', sandbag2: '#a6936b',
    hesco: '#b29d72', milConcrete: '#a9a59b', milGrey: '#6f767c', navyGrey: '#5d6873', armyGreen: '#4f5b31', teamRed: '#b8392f', teamBlue: '#2f5fa8'
  });
  M.GROUPS = { mil_camp: 'المعسكر', mil_buildings: 'مباني وحظائر', mil_rooms: 'الغرف العسكرية', mil_gear: 'لوازم الجيش', mil_weapons: 'الأسلحة', mil_vehicles: 'مركبات عسكرية', mil_people: 'العسكر' };
  Object.assign(K.GROUPS, M.GROUPS);
  // ألوان التمويه المتاحة في كل أصل
  M.CAMO = [['olive', 'زيتي'], ['tan', 'صحراوي'], ['khaki', 'خاكي'], ['milGrey', 'رمادي'], ['navyGrey', 'رمادي بحري'], ['oliveDark', 'زيتي غامق'], ['black', 'أسود'], ['white', 'أبيض (ثلجي)']];
  M.camo = (key, label, def) => ({ key, label, type: 'enum', options: M.CAMO, def: def || 'olive' });
  M.def = function (id, o) {
    AA.assets['mil_' + id] = Object.assign({ id: 'mil_' + id, category: 'military', group: o.group, schema: [], presets: {} }, o, { id: 'mil_' + id });
  };
  M.done = function (id, P, meta) { const out = K.done('mil_' + id, P, meta); if (out.id === 'kit_mil_' + id) out.id = 'mil_' + id; return out; };
  const shade = (c, k) => AA.mixc(K.c(c), [0, 0, 0], k), tint = (c, k) => AA.mixc(K.c(c), [1, 1, 1], k);
  M.shade = shade; M.tint = tint;
  M.hex = c => { const v = K.c(c); return '#' + v.map(x => Math.max(0, Math.min(255, Math.round(x * 255))).toString(16).padStart(2, '0')).join(''); };

  // صف أكياس رمل بين x0 و x1 على عمق z، بطبقات متداخلة (كل كيس صندوق بحافة أنحف فوقه)
  M.bagInto = (B, c, w, col, o, rz) => { K.box(B, c, [w * 0.96, 0.11, 0.3], col, o, rz); K.box(B, [c[0], c[1] + 0.062, c[2]], [w * 0.8, 0.025, 0.24], tint(col, 0.06), o, rz); };
  M.sandbags = function (B, x0, x1, z, rows, col, o, rng) {
    const w = 0.55; let y = 0.055;
    for (let r = 0; r < rows; r++, y += 0.13) {
      const off = r % 2 ? w / 2 : 0, n = Math.max(1, Math.floor((x1 - x0 - off) / w));
      for (let k = 0; k < n; k++) { const x = x0 + off + (k + 0.5) * w, c = rng && rng() < 0.3 ? 'sandbag2' : col; M.bagInto(B, [x, y, z + (rng ? (rng() - 0.5) * 0.03 : 0)], w, c, o); }
    }
    return y + 0.02;
  };
  // سلك شائك ملفوف (كونسرتينا) على طول x بين x0 و x1 عند ارتفاع y
  M.wire = function (B, x0, x1, y, z, r, o) {
    const n = Math.max(4, Math.round((x1 - x0) / 0.25)); let prev = null;
    for (let i = 0; i <= n * 4; i++) { const t = i / (n * 4), a = t * n * Math.PI * 2, p = [x0 + (x1 - x0) * t, y + Math.sin(a) * r, z + Math.cos(a) * r]; if (prev) K.rod(B, prev, p, 0.008, 'steel', o, 3); prev = p; }
  };
  // صندوق ذخيرة/عتاد: لوح جسم وأطراف وغطاء
  M.crate = function (P, c, size, col, o, kind) {
    const [w, h, d] = size, B = P(kind === 'metal' ? 'metal' : 'wood');
    K.box(B, [c[0], c[1] + h / 2, c[2]], [w, h, d], col, o);
    const dk = shade(col, 0.22);
    if (kind === 'metal') { K.box(P('metal'), [c[0], c[1] + h + 0.012, c[2]], [w * 0.9, 0.024, d * 0.6], dk, o); K.box(P('dark'), [c[0], c[1] + h + 0.035, c[2]], [w * 0.4, 0.025, 0.03], 'black', o); for (const s of [1, -1]) K.box(P('metal'), [c[0] + s * (w / 2 + 0.01), c[1] + h * 0.7, c[2]], [0.02, 0.05, 0.12], 'gunmetal', o); }
    else { for (const s of [1, -1]) K.box(B, [c[0] + s * (w / 2 - 0.04), c[1] + h / 2, c[2]], [0.08, h + 0.02, d + 0.02], dk, o); K.box(B, [c[0], c[1] + h + 0.01, c[2]], [w - 0.18, 0.02, d * 0.9], tint(col, 0.08), o); for (const s of [1, -1]) K.box(P('metal'), [c[0] + s * (w / 2 + 0.015), c[1] + h * 0.6, c[2]], [0.03, 0.04, 0.16], 'gunmetal', o); }
  };
  M.stencil = (B, txt, c, cell, col, o) => K.text(B, txt, c[0], c[1], c[2], cell, col, o);

  // ---------- الأسلحة (مجسمات عرض مبسطة) ----------
  // كل سلاح مرسوم على محور z (الفوهة للأمام +z)، والقبضة عند الأصل تقريباً. s = المقياس، col لون الجسم
  M.gunInto = function (P, kind, col, o, s) {
    s = s || 1; const B = P('metal'), D = P('dark'), body = K.c(col || 'gunmetal'), dk = shade(body, 0.35), S = v => v.map(x => x * s);
    const box = (Bq, c, sz, cc, rz) => K.box(Bq, S(c), S(sz), cc, o, rz), rod = (Bq, a, b, r, cc, n) => K.cyl(Bq, S(a), S(b), r * s, r * s, n || 6, cc, o);
    if (kind === 'pistol') {
      box(B, [0, 0.07, 0.04], [0.032, 0.035, 0.19], body); box(D, [0, 0.1, 0.045], [0.03, 0.03, 0.18], dk);
      box(B, [0, 0.0, -0.03], [0.03, 0.12, 0.05], body, 0); box(D, [0, 0.03, 0.015], [0.006, 0.03, 0.03], dk);
      return { muzzle: S([0, 0.1, 0.14]), grip: S([0, 0, -0.03]) };
    }
    const L = { assault: 0.92, battle: 1.08, sniper: 1.22, carbine: 0.78, smg: 0.62, shotgun: 1.0, lmg: 1.12 }[kind] || 0.9;
    const z0 = -L * 0.42, z1 = L * 0.58; // من نهاية الأخمص إلى الفوهة
    // الأخمص
    if (kind === 'smg') rod(D, [0, 0.04, z0], [0, 0.04, z0 + 0.22], 0.012, dk, 4);
    else { K.extrude(P(kind === 'battle' || kind === 'shotgun' ? 'wood' : 'metal'), [[-0.0, 0.02], [0.0, 0.1], [0.05, 0.1], [0.24, 0.07], [0.24, 0.0], [0.05, -0.03]].map(([z, y]) => [z0 + z * s, y * s]), 'x', -0.022 * s, 0.022 * s, kind === 'battle' || kind === 'shotgun' ? 'woodDark' : body, { at: o && o.at, rot: o && o.rot }); }
    // الجسم والقبضة والمخزن
    const bz0 = z0 + 0.24, bz1 = bz0 + L * 0.34;
    box(B, [0, 0.05, (bz0 + bz1) / 2], [0.05, 0.085, bz1 - bz0], body);
    box(D, [0, 0.0, bz0 + 0.06], [0.035, 0.1, 0.04], dk, 0.25);
    if (kind !== 'shotgun') { const mL = kind === 'lmg' ? 0.08 : kind === 'sniper' ? 0.08 : 0.14; box(D, [0, -0.02 - mL / 2 + 0.04, bz0 + 0.17], [0.03, mL, 0.05], dk, -0.18); }
    if (kind === 'lmg') K.cyl(D, S([-0.04, 0.0, bz0 + 0.16]), S([0.06, 0.0, bz0 + 0.16]), 0.07 * s, 0.07 * s, 8, dk, o);
    // الواقي والسبطانة
    const hz1 = bz1 + L * (kind === 'smg' ? 0.08 : 0.2);
    box(kind === 'battle' || kind === 'shotgun' ? P('wood') : B, [0, 0.055, (bz1 + hz1) / 2], [0.046, 0.06, hz1 - bz1], kind === 'battle' || kind === 'shotgun' ? 'woodDark' : shade(body, 0.12));
    rod(D, [0, 0.06, hz1], [0, 0.06, z1], kind === 'shotgun' ? 0.016 : 0.011, dk);
    if (kind === 'shotgun') rod(D, [0, 0.03, bz1], [0, 0.03, z1 - 0.05], 0.012, dk);
    if (kind !== 'smg' && kind !== 'shotgun') box(D, [0, 0.06, z1 + 0.01], [0.024, 0.024, 0.04], dk);
    // التصويب
    if (kind === 'sniper') { rod(D, [0, 0.13, bz0 + 0.02], [0, 0.13, bz1 + 0.06], 0.022, dk, 8); for (const z of [bz0 + 0.01, bz1 + 0.07]) K.cyl(D, S([0, 0.13, z]), S([0, 0.13, z + 0.02]), 0.03 * s, 0.03 * s, 8, dk, o); }
    else if (kind !== 'shotgun') { box(B, [0, 0.105, bz0 + 0.12], [0.03, 0.03, 0.06], dk); }
    if (kind === 'sniper' || kind === 'lmg') for (const x of [1, -1]) rod(D, [0, 0.04, hz1 - 0.04], [x * 0.09, -0.18, hz1 + 0.02], 0.007, dk, 4);
    return { muzzle: S([0, 0.06, z1 + 0.03]), grip: S([0, 0, bz0 + 0.06]), length: L * s };
  };
  // قاذف على الكتف: أنبوب بقبضتين ومنظار
  M.launcherInto = function (P, kind, col, o, s) {
    s = s || 1; const B = P('metal'), D = P('dark'), body = K.c(col || 'olive'), S = v => v.map(x => x * s);
    const L = kind === 'rpg' ? 1.0 : 1.1, r = kind === 'heavy' ? 0.075 : 0.05;
    K.cyl(B, S([0, 0.12, -L * 0.45]), S([0, 0.12, L * 0.55]), r * s, r * s, 8, body, o);
    K.cyl(D, S([0, 0.12, L * 0.55]), S([0, 0.12, L * 0.6]), r * 1.12 * s, r * 1.12 * s, 8, shade(body, 0.4), o);
    if (kind === 'rpg') { K.cyl(B, S([0, 0.12, L * 0.6]), S([0, 0.12, L * 0.82]), 0.04 * s, 0.075 * s, 8, 'oliveLight', o); K.cyl(B, S([0, 0.12, L * 0.82]), S([0, 0.12, L * 0.9]), 0.075 * s, 0.01 * s, 8, 'oliveLight', o); }
    for (const z of [-0.05, 0.18]) K.box(D, S([0, 0.03, z]), S([0.03, 0.12, 0.04]), 'gunmetal', o, 0.2);
    K.box(D, S([-r - 0.02, 0.18, 0.05]), S([0.03, 0.05, 0.1]), 'gunmetal', o);
    return { muzzle: S([0, 0.12, L * 0.62]), grip: S([0, 0, 0.18]) };
  };
  // صاروخ (لمنصة الإطلاق والشاحنة): على محور +Z، طوله L
  M.missileInto = function (P, at, L, r, col, o, q, rot) {
    const n = K.sides(q, 10), B = P('paint'), Rr = rot || 0;
    const base = { at: o ? K.X(at, o) : at, rot: (o && o.rot || 0) };
    const tilt = p => [p[0], p[1] * Math.cos(Rr) + p[2] * Math.sin(Rr), -p[1] * Math.sin(Rr) + p[2] * Math.cos(Rr)];
    const pt = p => tilt(p);
    K.cyl(B, pt([0, 0, -L / 2]), pt([0, 0, L * 0.3]), r, r, n, col, base);
    K.cyl(B, pt([0, 0, L * 0.3]), pt([0, 0, L * 0.5]), r, 0.01, n, 'white', base);
    K.cyl(P('dark'), pt([0, 0, -L / 2 - 0.05]), pt([0, 0, -L / 2]), r * 0.7, r * 0.85, n, 'gunmetal', base);
    K.cyl(B, pt([0, 0, L * 0.1]), pt([0, 0, L * 0.14]), r * 1.01, r * 1.01, n, 'teamRed', base);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, d = [Math.cos(a), Math.sin(a)]; K.tri(B, pt([d[0] * r, d[1] * r, -L / 2]), pt([d[0] * r * 2.6, d[1] * r * 2.6, -L / 2]), pt([d[0] * r, d[1] * r, -L / 2 + L * 0.2]), col, null, base); K.tri(B, pt([d[0] * r, d[1] * r, -L / 2]), pt([d[0] * r, d[1] * r, -L / 2 + L * 0.2]), pt([d[0] * r * 2.6, d[1] * r * 2.6, -L / 2]), col, null, base); }
  };
  // عجلات جنزير (دبابة/ناقلة مجنزرة): جانبان، لكل جانب حزام وعجلات
  M.tracksInto = function (P, W, L, R, q, col) {
    const n = K.sides(q, 8), D = P('rubber'), Wh = P('metal');
    for (const s of [1, -1]) {
      const x = s * (W / 2 - 0.25), w = 0.5;
      K.extrude(D, [[-L / 2, R * 0.6], [-L / 2 + R * 0.6, 0.02], [L / 2 - R * 0.6, 0.02], [L / 2, R * 0.6], [L / 2 - R * 0.3, R * 1.75], [-L / 2 + R * 0.3, R * 1.75]].map(([z, y]) => [z, y]), 'x', x - w / 2, x + w / 2, 'rubber');
      const k = Math.max(4, Math.round((L - R * 1.4) / (R * 1.05)));
      for (let i = 0; i <= k; i++) { const z = -L / 2 + R * 0.75 + (L - R * 1.5) * i / k; K.cyl(Wh, [x - w / 2 - 0.02, R * 0.75, z], [x + w / 2 + 0.02, R * 0.75, z], R * 0.58, R * 0.58, n, col || 'gunmetal2'); }
      K.box(P('paint'), [x, R * 1.85, 0], [w + 0.1, 0.06, L + 0.1], col || 'olive');
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);

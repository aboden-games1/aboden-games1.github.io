// Aboden Assets — country/anim.js — حركة إجرائية لشخصيات روبلكس في «دولة عبودين».
// بدل مقاطع الحركة الجاهزة: كل عظمة تتحرك بالكود كل إطار حسب السرعة والحالة —
// مشي وركض بخطوة تتبع السرعة الحقيقية (ما تنزلق الرجول)، ميلان وتأرجح، وقفة قتال، لكمات وركلة وضربة عصا،
// تصويب مسدس ورشاش وارتداد، ترنّح من الضربة، وطيحة. وتعليق السلاح في اليد اليمنى.
(function (g) {
  'use strict';
  const AN = g.CANIM = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'upArmL', 'loArmL', 'handL', 'thighL', 'shinL', 'footL', 'upArmR', 'loArmR', 'handR', 'thighR', 'shinR', 'footR'];

  // يجهّز نسخة شخصية للحركة الإجرائية: يوقف مقاطع الحركة ويحفظ العظام
  AN.rig = function (grp) {
    const st = grp.userData.anim; if (st) { st.mixer.stopAllAction(); st.current = null; st.clips = {}; }
    const b = {}; grp.traverse(o => { if (o.isBone && BONES.includes(o.name)) b[o.name] = o; });
    if (!b.hips || !b.upArmR) return null;
    const R = { grp, b, hipY: b.hips.position.y, ph: Math.random() * 6.28, t: Math.random() * 10, tgt: {}, wep: null, wepKind: '' };
    for (const n of BONES) if (b[n]) { b[n].rotation.set(0, 0, 0); R.tgt[n] = [0, 0, 0]; }
    return R;
  };

  // ---------- الأسلحة (أسلوب روبلكس: قطع مكعبة) ----------
  // كل سلاح ماسورته على محور -y المحلي لليد (اتجاه الذراع)، والمقبض على -z
  let T = null; const GEO = {}, MAT = {};
  function mat(c, m) { const k = c + (m || ''); return MAT[k] || (MAT[k] = new T.MeshStandardMaterial({ color: c, roughness: m === 'metal' ? 0.35 : 0.7, metalness: m === 'metal' ? 0.6 : 0 })); }
  function box(grp, w, h, d, x, y, z, c, m) { const k = [w, h, d].join(); const geo = GEO[k] || (GEO[k] = new T.BoxGeometry(w, h, d)); const o = new T.Mesh(geo, mat(c, m)); o.position.set(x, y, z); o.castShadow = true; grp.add(o); return o; }
  function cyl(grp, r0, r1, h, x, y, z, c, m) { const k = 'c' + [r0, r1, h].join(); const geo = GEO[k] || (GEO[k] = new T.CylinderGeometry(r0, r1, h, 10)); const o = new T.Mesh(geo, mat(c, m)); o.position.set(x, y, z); o.castShadow = true; grp.add(o); return o; }
  const MAKE = {
    bat: G => { cyl(G, 0.034, 0.02, 0.3, 0, -0.19, 0, 0x9a6a3c); cyl(G, 0.021, 0.021, 0.1, 0, -0.0, 0, 0x222222); cyl(G, 0.028, 0.028, 0.012, 0, 0.05, 0, 0x222222); },
    pistol: G => { box(G, 0.034, 0.15, 0.05, 0, -0.05, -0.0, 0x2b2d31, 'metal'); box(G, 0.03, 0.04, 0.085, 0, 0.0, -0.06, 0x1d1e21); box(G, 0.012, 0.03, 0.02, 0, -0.03, -0.035, 0x1d1e21); },
    rifle: G => { box(G, 0.04, 0.34, 0.07, 0, -0.08, 0, 0x2a2c2f, 'metal'); box(G, 0.02, 0.16, 0.02, 0, -0.32, 0.012, 0x1e1f22, 'metal'); box(G, 0.036, 0.15, 0.065, 0, 0.16, -0.012, 0x5b4630); box(G, 0.032, 0.035, 0.11, 0, -0.06, -0.08, 0x1e1f22); box(G, 0.03, 0.03, 0.06, 0, 0.03, -0.055, 0x1e1f22); box(G, 0.02, 0.06, 0.03, 0, -0.08, 0.05, 0x1e1f22); },
    shotgun: G => { box(G, 0.042, 0.2, 0.06, 0, -0.02, 0, 0x2a2c2f, 'metal'); cyl(G, 0.014, 0.014, 0.28, 0, -0.26, 0.012, 0x222326, 'metal'); box(G, 0.034, 0.12, 0.036, 0, -0.2, -0.026, 0x6b4a2c); box(G, 0.038, 0.18, 0.07, 0, 0.16, -0.02, 0x6b4a2c); box(G, 0.03, 0.03, 0.05, 0, 0.04, -0.05, 0x1e1f22); }
  };
  AN.setWeapon = function (R, kind, THREE) {
    T = T || THREE; if (!R || R.wepKind === kind) return; if (R.wep) { R.b.handR.remove(R.wep); R.wep = null; }
    R.wepKind = kind || ''; if (!kind || !MAKE[kind]) return;
    const G = new T.Group(); MAKE[kind](G); G.position.set(0, -0.05, 0.01); R.b.handR.add(G); R.wep = G;
  };
  // موضع الفوهة في العالم (لخط الطلقة)
  AN.muzzle = function (R, out) {
    const L = { pistol: -0.13, rifle: -0.41, shotgun: -0.4, bat: -0.3 }[R.wepKind] || -0.1;
    out.set(0, L, 0.01); if (R.wep) R.wep.localToWorld(out); else R.b.handR.localToWorld(out); return out;
  };

  // ---------- الوقفات ----------
  function P(R, n, x, y, z) { const t = R.tgt[n]; if (t) { t[0] = x; t[1] = y; t[2] = z; } }
  function add(R, n, x, y, z) { const t = R.tgt[n]; if (t) { t[0] += x; t[1] += y || 0; t[2] += z || 0; } }
  function mixTo(R, n, x, y, z, k) { const t = R.tgt[n]; if (t) { t[0] = lerp(t[0], x, k); t[1] = lerp(t[1], y, k); t[2] = lerp(t[2], z, k); } }
  const ease = k => k * k * (3 - 2 * k);
  // منحنى ضربة: سريع للأمام وبطيء للرجوع
  const strike = (k, peak) => k < peak ? ease(k / peak) : 1 - ease((k - peak) / (1 - peak));

  // s: { v سرعة العالم م/ث، scale، air، guard، aim ('pistol'|'rifle'|'shotgun')، carry (نوع السلاح)، act {kind,t,dur}، hit 0..1، down 0..1، dead، talk }
  AN.pose = function (R, s, dt) {
    if (!R) return; R.t += dt;
    const sc = s.scale || 1, v = (s.v || 0) / sc; // سرعة بوحدات الموديل
    const A = clamp(v / 0.62, 0, 1), Rn = clamp((v - 1.0) / 1.2, 0, 1);
    // الخطوة تتبع المسافة: طول الخطوة يكبر مع الركض فما تنزلق الرجول
    const stride = 0.42 + 0.38 * Rn; R.ph += dt * Math.PI * 2 * Math.max(0.0, v / (stride * 2)) * 1.0;
    const ph = R.ph, sn = Math.sin(ph), cs = Math.cos(ph);
    for (const n in R.tgt) { const t = R.tgt[n]; t[0] = t[1] = t[2] = 0; }
    // تنفّس ووقفة
    const br = Math.sin(R.t * 1.7) * 0.025 * (1 - A);
    P(R, 'chest', br, 0, 0); P(R, 'upArmL', 0, 0, 0.07); P(R, 'upArmR', 0, 0, -0.07); P(R, 'loArmL', -0.1, 0, 0); P(R, 'loArmR', -0.1, 0, 0);
    if (A < 0.05) { P(R, 'hips', 0, Math.sin(R.t * 0.4) * 0.05, Math.sin(R.t * 0.55) * 0.025); P(R, 'head', Math.sin(R.t * 0.3) * 0.05, Math.sin(R.t * 0.23) * 0.25, 0); }
    // مشي/ركض
    if (A > 0.01) {
      const legA = (0.5 + 0.32 * Rn) * A, knee = (0.22 + 1.05 * Rn) * A, armA = (0.42 + 0.55 * Rn) * A;
      add(R, 'thighL', -sn * legA - 0.12 * Rn * A); add(R, 'thighR', sn * legA - 0.12 * Rn * A);
      add(R, 'shinL', knee * Math.max(0, cs) + 0.08 * A); add(R, 'shinR', knee * Math.max(0, -cs) + 0.08 * A);
      add(R, 'footL', -0.25 * knee * Math.max(0, cs)); add(R, 'footR', -0.25 * knee * Math.max(0, -cs));
      add(R, 'upArmL', sn * armA, 0, 0.05 * Rn); add(R, 'upArmR', -sn * armA, 0, -0.05 * Rn);
      add(R, 'loArmL', -(0.1 + 1.05 * Rn) * A + Math.min(0, sn) * 0.25 * A); add(R, 'loArmR', -(0.1 + 1.05 * Rn) * A + Math.min(0, -sn) * 0.25 * A);
      add(R, 'spine', 0.05 * A + 0.2 * Rn * A); add(R, 'head', -0.06 * A - 0.12 * Rn * A);
      add(R, 'hips', 0, sn * 0.14 * A, 0); add(R, 'chest', 0, -sn * 0.2 * A, 0);
    }
    // في الهواء (قفزة): الرجول تنثني والذراعين تنفتح
    if (s.air) { mixTo(R, 'thighL', -0.7, 0, 0, 0.8); mixTo(R, 'thighR', -0.2, 0, 0, 0.8); mixTo(R, 'shinL', 1.1, 0, 0, 0.8); mixTo(R, 'shinR', 0.5, 0, 0, 0.8); mixTo(R, 'upArmL', -0.4, 0, 0.6, 0.7); mixTo(R, 'upArmR', -0.4, 0, -0.6, 0.7); }
    // حمل السلاح (بدون تصويب)
    if (s.carry === 'rifle' || s.carry === 'shotgun') { mixTo(R, 'upArmR', -0.45, 0, 0.1, 0.9); mixTo(R, 'loArmR', -1.15, 0, 0, 0.9); mixTo(R, 'upArmL', -0.95, 0, -0.45, 0.9); mixTo(R, 'loArmL', -0.95, 0, 0, 0.9); }
    // وقفة القتال: قبضات قدّام الوجه، ورجل قدّام رجل، ونط خفيف
    if (s.guard) {
      const bob = Math.sin(R.t * 9) * 0.03;
      mixTo(R, 'upArmL', -0.8, 0, -0.28, 0.9); mixTo(R, 'loArmL', -1.95, 0, 0, 0.9); mixTo(R, 'upArmR', -0.7, 0, 0.3, 0.9); mixTo(R, 'loArmR', -2.0, 0, 0, 0.9);
      if (A < 0.3) { mixTo(R, 'thighL', -0.28, 0, 0.05, 0.8); mixTo(R, 'thighR', 0.22, 0, -0.05, 0.8); mixTo(R, 'shinL', 0.3 + bob, 0, 0, 0.8); mixTo(R, 'shinR', 0.25 + bob, 0, 0, 0.8); }
      add(R, 'spine', 0.12); add(R, 'chest', 0, -0.25, 0); add(R, 'head', -0.08, 0.2, 0);
    }
    // التصويب
    if (s.aim === 'pistol') { mixTo(R, 'upArmR', -1.52, 0, 0.12, 1); mixTo(R, 'loArmR', -0.05, 0, 0, 1); mixTo(R, 'upArmL', -1.38, 0, -0.55, 1); mixTo(R, 'loArmL', -0.32, 0, 0, 1); add(R, 'chest', 0, 0.08, 0); add(R, 'head', 0.05, 0, 0); }
    else if (s.aim === 'rifle' || s.aim === 'shotgun') { mixTo(R, 'upArmR', -1.05, 0, 0.28, 1); mixTo(R, 'loArmR', -0.85, 0, 0, 1); mixTo(R, 'upArmL', -1.45, 0, -0.42, 1); mixTo(R, 'loArmL', -0.3, 0, 0, 1); add(R, 'chest', 0, 0.12, 0); add(R, 'head', 0.1, -0.05, 0); }
    // الحركات القصيرة (ضربة، ركلة، طلقة)
    const a = s.act;
    if (a && a.t < a.dur) {
      const k = clamp(a.t / a.dur, 0, 1);
      if (a.kind === 'cross') { const e = strike(k, 0.32); mixTo(R, 'upArmR', -1.55, 0, 0.04, e); mixTo(R, 'loArmR', -0.08, 0, 0, e); add(R, 'chest', 0, 0.55 * e, 0); add(R, 'spine', 0.1 * e); add(R, 'thighR', 0.2 * e); }
      else if (a.kind === 'jab') { const e = strike(k, 0.3); mixTo(R, 'upArmL', -1.55, 0, -0.04, e); mixTo(R, 'loArmL', -0.08, 0, 0, e); add(R, 'chest', 0, -0.45 * e, 0); add(R, 'spine', 0.08 * e); }
      else if (a.kind === 'hook') { const e = strike(k, 0.36); mixTo(R, 'upArmR', -1.4, 0, 0.9, e); mixTo(R, 'loArmR', -1.3, 0, 0, e); add(R, 'chest', 0, 0.8 * e, 0); }
      else if (a.kind === 'kick') { const e = strike(k, 0.38); mixTo(R, 'thighR', -1.45, 0, 0, e); mixTo(R, 'shinR', 0.15, 0, 0, e); mixTo(R, 'footR', -0.4, 0, 0, e); add(R, 'spine', -0.28 * e); mixTo(R, 'thighL', 0.1, 0, 0, e); mixTo(R, 'shinL', 0.2, 0, 0, e); }
      else if (a.kind === 'swing') { // ضربة عصا: رفعة ثم ضربة عرضية
        const w = k < 0.4 ? ease(k / 0.4) : 1, h2 = k < 0.4 ? 0 : k < 0.62 ? ease((k - 0.4) / 0.22) : 1, back = k > 0.62 ? ease((k - 0.62) / 0.38) : 0;
        mixTo(R, 'upArmR', lerp(-2.4 * w, -1.25, h2), 0, lerp(0.2, 0.7, h2), 1 - back); mixTo(R, 'loArmR', lerp(-0.9 * w, -0.2, h2), 0, 0, 1 - back);
        mixTo(R, 'upArmL', lerp(-2.0 * w, -1.25, h2), 0, lerp(-0.6, 0.5, h2), 1 - back); mixTo(R, 'loArmL', lerp(-1.0 * w, -0.4, h2), 0, 0, 1 - back);
        add(R, 'chest', 0, (lerp(-0.7 * w, 0.85, h2)) * (1 - back), 0); add(R, 'spine', 0.15 * h2 * (1 - back));
      }
      else if (a.kind === 'recoil') { const e = 1 - k; add(R, 'upArmR', 0.28 * e); add(R, 'upArmL', 0.18 * e); add(R, 'chest', -0.06 * e); add(R, 'head', -0.04 * e); }
      else if (a.kind === 'reload') { const e = Math.sin(k * Math.PI); mixTo(R, 'upArmL', -0.6, 0, -0.2, e); mixTo(R, 'loArmL', -1.6, 0, 0, e); add(R, 'head', 0.25 * e); }
    }
    // ترنّح من ضربة
    if (s.hit > 0) { const e = s.hit; add(R, 'chest', -0.45 * e, 0.3 * e * (s.hitSide || 1), 0); add(R, 'head', -0.35 * e, 0, 0); add(R, 'upArmL', -0.3 * e, 0, 0.5 * e); add(R, 'upArmR', -0.3 * e, 0, -0.5 * e); add(R, 'thighL', 0.2 * e); add(R, 'shinL', 0.3 * e); }
    // طايح: الذراعين والرجول منفرجة
    if (s.down > 0) { const e = s.down; mixTo(R, 'upArmL', -0.4, 0, 1.25, e); mixTo(R, 'upArmR', -0.2, 0, -1.1, e); mixTo(R, 'loArmL', -0.4, 0, 0, e); mixTo(R, 'loArmR', -0.7, 0, 0, e); mixTo(R, 'thighL', -0.25, 0, 0.2, e); mixTo(R, 'thighR', 0.05, 0, -0.18, e); mixTo(R, 'shinL', 0.6, 0, 0, e); mixTo(R, 'shinR', 0.15, 0, 0, e); mixTo(R, 'head', 0, 0.35, 0, e); mixTo(R, 'chest', 0, 0, 0, e); mixTo(R, 'spine', 0, 0, 0, e); }
    // تطبيق ناعم
    const kk = Math.min(1, dt * (s.snap ? 40 : 22));
    for (const n in R.tgt) { const t = R.tgt[n], o = R.b[n].rotation; o.x += (t[0] - o.x) * kk; o.y += (t[1] - o.y) * kk; o.z += (t[2] - o.z) * kk; }
    const bob = A > 0.01 && !s.air && !(s.down > 0) ? (Math.abs(cs) - 0.6) * (0.012 + 0.03 * Rn) * A : 0;
    R.b.hips.position.y += (R.hipY + bob - (s.guard ? 0.015 : 0) - R.b.hips.position.y) * Math.min(1, dt * 25);
  };
})(typeof window !== 'undefined' ? window : globalThis);

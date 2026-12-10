// Aboden Assets — roblox/rbx-people.js — شخص بجسم روبلكس المكعب
// نفس معاملات kit_person وقوالبه وحركاته، لكن الجسم قطع روبلكس صلبة: رأس أسطواني مدوّر بوجه مبتسم،
// جذع علوي وسفلي، ذراع علوي وسفلي وكف، فخذ وساق وقدم — كل قطعة مربوطة بعظمة واحدة مثل R15.
// الهيكل والحركات (وقوف، مشي، تلويح، جلوس، تربّع) نفسها من مولّد حزمة الأساسيات، فالمقاسات تتبع نفس العظام.
(function (g) {
  'use strict';
  const AA = g.AA, R = AA.rbx, K = AA.kit, LP = AA.lp;
  const A0 = AA.assets.kit_person;
  const SKIN = { mid: '#e0a676', light: '#efc19a', tan: '#c98d5e', dark: '#a8714a' };

  function generate(p, q) {
    const lp = A0.generate(p, 'low'); // الهيكل والحركات والبيانات (بمقاس الطول المطلوب)
    const k = LP.chibiScale(p.height), bi = {}; lp.skeleton.bones.forEach((b, i) => { bi[b.name] = i; });
    R.on++; const q0 = R.q; R.q = q || 'med';
    try {
      const P = K.parts(), S = (v) => v.map(x => x * k);
      let cur = null; const on = (B, bone) => { B.setSkin([[bi[bone], 1]]); cur = B; return B; };
      const box = (B, bone, c, s, col, rz) => K.box(on(B, bone), S(c), S(s), col, null, rz);
      const cyl = (B, bone, a, b, r, col) => K.cyl(on(B, bone), S(a), S(b), r * k, r * k, 16, col);
      const ball = (B, bone, c, r, col) => K.ball(on(B, bone), S(c), r.map(x => x * k), col);
      const o = p.outfit, skin = SKIN[p.skin] || SKIN.mid, Cl = P('cloth'), Sk = P('plastic'), D = P('dark');
      const white = '#f4f2ec', black = '#1f1b1a', gold = '#c9a24a';
      const top = o === 'thobe' ? white : o === 'abaya' ? black : p.shirt;
      const legs = o === 'thobe' ? white : o === 'abaya' ? black : o === 'sport' ? p.shirt : p.pants;
      const sleeveLong = o !== 'tshirt';
      const shoes = o === 'thobe' ? '#6a4529' : o === 'abaya' ? black : o === 'suit' ? '#2a2420' : white;

      // الجذع
      box(Cl, 'hips', [0, 0.43, 0], [0.31, 0.14, 0.15], o === 'tshirt' || o === 'suit' ? legs : top);
      box(Cl, 'chest', [0, 0.625, 0], [0.31, 0.25, 0.16], top);
      if (o === 'tshirt') box(Cl, 'chest', [0, 0.64, 0.082], [0.12, 0.08, 0.004], p.shirt === white ? '#3d7fd9' : white);
      if (o === 'suit') { box(Cl, 'chest', [0, 0.68, 0.082], [0.08, 0.13, 0.004], white); box(Cl, 'chest', [0, 0.665, 0.086], [0.03, 0.12, 0.004], '#b8322c'); }
      if (o === 'thobe') box(Cl, 'chest', [0, 0.68, 0.082], [0.03, 0.12, 0.004], '#d9d5ca');
      if (o === 'abaya') box(Cl, 'chest', [0, 0.6, 0.082], [0.02, 0.28, 0.004], gold);
      for (const [sd, x] of [['L', 1], ['R', -1]]) {
        // الذراع
        box(Cl, 'upArm' + sd, [0.215 * x, 0.64, 0], [0.11, 0.21, 0.13], top);
        box(sleeveLong ? Cl : Sk, 'loArm' + sd, [0.215 * x, 0.465, 0], [0.105, 0.14, 0.125], sleeveLong ? top : skin);
        box(Sk, 'hand' + sd, [0.215 * x, 0.355, 0.005], [0.1, 0.08, 0.11], skin);
        if (o === 'abaya') box(Cl, 'loArm' + sd, [0.215 * x, 0.405, 0], [0.113, 0.02, 0.133], gold);
        // الرجل
        box(Cl, 'thigh' + sd, [0.075 * x, 0.285, 0], [0.14, 0.17, 0.144], legs);
        box(Cl, 'shin' + sd, [0.075 * x, 0.125, 0], [0.138, 0.15, 0.142], legs);
        box(Cl, 'foot' + sd, [0.075 * x, 0.025, 0.015], [0.14, 0.05, 0.18], shoes);
        if (o === 'sport') { for (const [bn, y, hh] of [['upArm', 0.64, 0.21], ['loArm', 0.465, 0.14]]) box(Cl, bn + sd, [0.273 * x, y, 0], [0.006, hh, 0.03], white); for (const [bn, y, hh] of [['thigh', 0.285, 0.17], ['shin', 0.125, 0.15]]) box(Cl, bn + sd, [0.148 * x, y, 0], [0.006, hh, 0.03], white); }
      }
      // الرأس: أسطوانة مدوّرة الطرفين، ووجه مبتسم
      cyl(Sk, 'head', [0, 0.76, 0], [0, 0.98, 0], 0.17, skin);
      ball(Sk, 'head', [0, 0.98, 0], [0.17, 0.05, 0.17], skin); ball(Sk, 'head', [0, 0.76, 0], [0.17, 0.035, 0.17], skin);
      for (const s of [1, -1]) ball(D, 'head', [s * 0.06, 0.9, 0.158], [0.02, 0.028, 0.012], black);
      box(D, 'head', [0, 0.836, 0.166], [0.05, 0.012, 0.012], black);
      for (const s of [1, -1]) box(D, 'head', [s * 0.033, 0.845, 0.162], [0.025, 0.012, 0.012], black, s * 0.55);
      if (p.beard) { box(D, 'head', [0, 0.8, 0.105], [0.3, 0.07, 0.13], '#2b211b'); box(D, 'head', [0, 0.858, 0.166], [0.08, 0.016, 0.012], '#2b211b'); }
      // غطاء الرأس
      const hd = p.head;
      if (hd === 'hair' || hd === 'girlHair') {
        const hc = hd === 'girlHair' ? '#3a241a' : '#2b211b';
        box(D, 'head', [0, 0.995, -0.01], [0.36, 0.09, 0.37], hc); box(D, 'head', [0, 0.9, -0.12], [0.36, 0.17, 0.13], hc); box(D, 'head', [0, 0.975, 0.165], [0.3, 0.05, 0.05], hc);
        if (hd === 'girlHair') { box(D, 'head', [0, 0.76, -0.14], [0.36, 0.34, 0.09], hc); for (const s of [1, -1]) box(D, 'head', [s * 0.175, 0.86, 0.02], [0.04, 0.22, 0.12], hc); }
      } else if (hd === 'cap') {
        const cc = o === 'sport' ? white : '#c23b33';
        cyl(Cl, 'head', [0, 0.97, 0], [0, 1.05, 0], 0.18, cc); box(Cl, 'head', [0, 0.975, 0.21], [0.26, 0.02, 0.13], cc);
        box(D, 'head', [0, 0.9, -0.13], [0.33, 0.12, 0.1], '#2b211b');
      } else {
        const cc = hd === 'shemagh' ? '#c23b3b' : hd === 'ghutra' ? white : black, tall = hd === 'shayla';
        cyl(Cl, 'head', [0, tall ? 0.95 : 0.97, -0.005], [0, 1.06, -0.005], 0.185, cc);
        for (const s of [1, -1]) box(Cl, 'head', [s * 0.18, 0.855, -0.01], [0.03, 0.23, tall ? 0.3 : 0.28], cc);
        box(Cl, 'head', [0, tall ? 0.78 : 0.76, -0.17], [0.39, tall ? 0.42 : 0.42, 0.03], cc);
        if (tall) box(Cl, 'head', [0, 0.765, 0.06], [0.3, 0.04, 0.22], cc);
        if (hd !== 'shayla') cyl(D, 'head', [0, 1.02, -0.005], [0, 1.045, -0.005], 0.192, black); // العقال
      }
      void cur;
      const meta = Object.assign({}, lp.meta, { skeleton: lp.skeleton, clips: lp.clips });
      const out = K.done('person', P, meta);
      return out;
    } finally { R.on--; R.q = q0; }
  }
  AA.assets.rbx_person = Object.assign({}, A0, { id: 'rbx_person', category: 'roblox', base: 'kit_person', generate });
})(typeof window !== 'undefined' ? window : globalThis);

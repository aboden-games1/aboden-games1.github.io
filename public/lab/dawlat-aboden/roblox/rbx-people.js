// Aboden Assets — roblox/rbx-people.js — شخص بجسم روبلكس المكعب
// نفس معاملات kit_person وقوالبه وحركاته، لكن الجسم قطع روبلكس صلبة: رأس أسطواني مدوّر بوجه مبتسم،
// جذع علوي وسفلي، ذراع علوي وسفلي وكف، فخذ وساق وقدم — كل قطعة مربوطة بعظمة واحدة مثل R15.
// الهيكل والحركات (وقوف، مشي، تلويح، جلوس، تربّع) نفسها من مولّد حزمة الأساسيات، فالمقاسات تتبع نفس العظام.
(function (g) {
  'use strict';
  const AA = g.AA, R = AA.rbx, K = AA.kit, LP = AA.lp;
  const A0 = AA.assets.kit_person;
  const SKIN = { mid: '#e0a676', light: '#efc19a', tan: '#c98d5e', dark: '#a8714a' };

  function generate(p, q, src) {
    const SRC = src || A0, mil = SRC.id === 'mil_soldier';
    const lp = SRC.generate(p, 'low'); // الهيكل والحركات والبيانات (بمقاس الطول المطلوب)
    const k = LP.chibiScale(p.height), bi = {}; lp.skeleton.bones.forEach((b, i) => { bi[b.name] = i; });
    R.on++; const q0 = R.q; R.q = q || 'med';
    try {
      const P = K.parts(), S = (v) => v.map(x => x * k);
      let cur = null; const on = (B, bone) => { B.setSkin([[bi[bone], 1]]); cur = B; return B; };
      const box = (B, bone, c, s, col, rz) => K.box(on(B, bone), S(c), S(s), col, null, rz);
      const cyl = (B, bone, a, b, r, col) => K.cyl(on(B, bone), S(a), S(b), r * k, r * k, 16, col);
      const ball = (B, bone, c, r, col) => K.ball(on(B, bone), S(c), r.map(x => x * k), col);
      const o = mil ? 'uniform' : p.outfit, skin = SKIN[p.skin] || SKIN.mid, Cl = P('cloth'), Sk = P('plastic'), D = P('dark');
      const white = '#f4f2ec', black = '#1f1b1a', gold = '#c9a24a';
      const uni = mil ? K.c(p.uniform) : null;
      const top = mil ? uni : o === 'thobe' ? white : o === 'abaya' ? black : p.shirt;
      const legs = mil ? uni : o === 'thobe' ? white : o === 'abaya' ? black : o === 'sport' ? p.shirt : p.pants;
      const sleeveLong = o !== 'tshirt';
      const shoes = mil ? '#2a2420' : o === 'thobe' ? '#6a4529' : o === 'abaya' ? black : o === 'suit' ? '#2a2420' : white;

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
        if (mil) box(Cl, 'shin' + sd, [0.075 * x, 0.075, 0], [0.144, 0.05, 0.148], shoes); // بسطار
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
      if (mil && hd !== 'shemagh') {
        const hc = '#2b211b', cc = hd === 'beret' ? (p.beret || '#8e2b2b') : uni, dk = AA.mixc(K.c(cc), [0, 0, 0], 0.25);
        box(D, 'head', [0, 0.9, -0.12], [0.36, 0.17, 0.13], hc);
        if (hd === 'milHelmet') { cyl(Cl, 'head', [0, 0.95, -0.01], [0, 1.06, -0.01], 0.195, cc); ball(Cl, 'head', [0, 1.06, -0.01], [0.195, 0.065, 0.195], cc); cyl(Cl, 'head', [0, 0.95, -0.01], [0, 0.975, -0.01], 0.21, dk); }
        else if (hd === 'beret') { box(D, 'head', [0, 0.995, -0.01], [0.36, 0.06, 0.37], hc); ball(Cl, 'head', [-0.03, 1.05, -0.01], [0.2, 0.05, 0.19], cc); cyl(Cl, 'head', [0, 0.99, -0.01], [0, 1.02, -0.01], 0.18, dk); box(Cl, 'head', [0.09, 1.0, 0.17], [0.05, 0.05, 0.012], '#d0a443'); }
        else { cyl(Cl, 'head', [0, 0.96, -0.005], [0, 1.1, -0.005], 0.185, cc); box(Cl, 'head', [0, 0.965, 0.21], [0.27, 0.02, 0.13], dk); }
      } else if (hd === 'hair' || hd === 'girlHair') {
        const hc = hd === 'girlHair' ? '#3a241a' : '#2b211b';
        box(D, 'head', [0, 0.995, -0.01], [0.36, 0.09, 0.37], hc); box(D, 'head', [0, 0.9, -0.12], [0.36, 0.17, 0.13], hc); box(D, 'head', [0, 0.975, 0.165], [0.3, 0.05, 0.05], hc);
        if (hd === 'girlHair') { box(D, 'head', [0, 0.76, -0.14], [0.36, 0.34, 0.09], hc); for (const s of [1, -1]) box(D, 'head', [s * 0.175, 0.86, 0.02], [0.04, 0.22, 0.12], hc); }
      } else if (hd === 'hardhat') { // خوذة عمل بحافة
        const hc = K.c(p.hat || '#f2c230'), dk = AA.mixc(hc, [0, 0, 0], 0.2);
        box(D, 'head', [0, 0.9, -0.12], [0.36, 0.15, 0.13], '#2b211b');
        cyl(Cl, 'head', [0, 0.95, 0], [0, 1.05, 0], 0.19, hc); ball(Cl, 'head', [0, 1.05, 0], [0.19, 0.07, 0.19], hc);
        cyl(Cl, 'head', [0, 0.95, 0.01], [0, 0.97, 0.01], 0.225, dk); box(Cl, 'head', [0, 1.07, 0], [0.05, 0.05, 0.36], dk);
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
      if (!mil && p.hiVis) { // سترة عاكسة للعمال
        const vc = K.c(p.hiVis === true ? '#ff8a1f' : p.hiVis), ref = '#e8ecef';
        box(Cl, 'chest', [0, 0.615, 0], [0.326, 0.235, 0.178], vc);
        for (const y of [0.575, 0.665]) box(Cl, 'chest', [0, y, 0], [0.332, 0.026, 0.184], ref);
        for (const x of [-0.075, 0.075]) box(Cl, 'chest', [x, 0.7, 0.091], [0.03, 0.12, 0.004], ref);
      }
      if (!mil && p.bisht && o === 'thobe') { // بشت فوق الثوب: ظهر وجانبين وأكمام واسعة بحاشية ذهبية
        const bc = K.c(p.bisht), tr = gold;
        box(Cl, 'chest', [0, 0.56, -0.088], [0.34, 0.4, 0.02], bc);
        for (const x of [1, -1]) { box(Cl, 'chest', [x * 0.162, 0.56, 0], [0.024, 0.4, 0.176], bc); box(Cl, 'chest', [x * 0.11, 0.6, 0.088], [0.09, 0.32, 0.006], bc); box(Cl, 'chest', [x * 0.064, 0.62, 0.092], [0.012, 0.28, 0.004], tr); }
        for (const [sd, x] of [['L', 1], ['R', -1]]) { box(Cl, 'upArm' + sd, [0.215 * x, 0.635, 0], [0.13, 0.23, 0.15], bc); box(Cl, 'loArm' + sd, [0.215 * x, 0.47, 0], [0.13, 0.13, 0.15], bc); }
      }
      if (mil && p.vest) { const vc = K.c(p.vest === true ? 'oliveDark' : p.vest), vd = AA.mixc(vc, [0, 0, 0], 0.25); box(Cl, 'chest', [0, 0.6, 0], [0.33, 0.26, 0.185], vc); for (const x of [-0.11, -0.037, 0.037, 0.11]) box(Cl, 'chest', [x, 0.53, 0.105], [0.065, 0.08, 0.03], vd); }
      if (mil && p.pack) { box(Cl, 'chest', [0, 0.6, -0.17], [0.3, 0.3, 0.14], AA.mixc(uni, [0, 0, 0], 0.18)); box(Cl, 'chest', [0, 0.5, -0.25], [0.22, 0.11, 0.04], AA.mixc(uni, [0, 0, 0], 0.3)); }
      if (mil && p.rifle) { const gm = '#33373b'; box(D, 'chest', [0.02, 0.59, 0.135], [0.46, 0.06, 0.05], gm, 0.7); box(D, 'chest', [-0.02, 0.53, 0.165], [0.04, 0.09, 0.04], gm, 0.3); /* البندقية على الصدر */ }
      void cur;
      const meta = Object.assign({}, lp.meta, { skeleton: lp.skeleton, clips: lp.clips });
      const out = K.done(mil ? 'mil_soldier' : 'person', P, meta);
      return out;
    } finally { R.on--; R.q = q0; }
  }
  // نفس معاملات kit_person + خيارات روبلكس فقط: خوذة عمل، سترة عاكسة، بشت فوق الثوب
  const schema = A0.schema.map(f => f.key === 'head' ? Object.assign({}, f, { options: f.options.concat([['hardhat', 'خوذة عمل']]) }) : f).concat([
    { key: 'hat', label: 'لون خوذة العمل', type: 'enum', options: [['#f2c230', 'أصفر'], ['#f4f2ec', 'أبيض'], ['#e06a1f', 'برتقالي'], ['#2f6fd0', 'أزرق']], def: '#f2c230' },
    { key: 'hiVis', label: 'سترة عاكسة', type: 'enum', options: [['', 'بدون'], ['#ff8a1f', 'برتقالية'], ['#c8e83a', 'فسفورية']], def: '' },
    { key: 'bisht', label: 'بشت (مع الثوب)', type: 'enum', options: [['', 'بدون'], ['#5a3b24', 'بني'], ['#1f1b1a', 'أسود'], ['#d9c49a', 'كريمي']], def: '' }]);
  const presets = Object.assign({}, A0.presets, { 'عامل بخوذة': { outfit: 'tshirt', shirt: '#2f5f9e', pants: '#2a3442', head: 'hardhat', hiVis: '#ff8a1f', height: 1.75 }, 'شايب ببشت': { outfit: 'thobe', head: 'shemagh', beard: true, bisht: '#5a3b24', height: 1.72 } });
  AA.assets.rbx_person = Object.assign({}, A0, { id: 'rbx_person', category: 'roblox', base: 'kit_person', schema, presets, generate: (p, q) => generate(p, q) });
  const S0 = AA.assets.mil_soldier;
  if (S0) AA.assets.rbx_mil_soldier = Object.assign({}, S0, { id: 'rbx_mil_soldier', category: 'roblox', base: 'mil_soldier', generate: (p, q) => generate(p, q, S0) });
})(typeof window !== 'undefined' ? window : globalThis);

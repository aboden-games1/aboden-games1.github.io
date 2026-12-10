// Aboden Assets — military/mil-gear.js — لوازم الجيش والأسلحة (مجسمات عرض مبسطة):
// صناديق ذخيرة ومعدات، جالونات وقود، عتاد الجندي (خوذة، سترة، حقيبة، بسطار)، جهاز لاسلكي محمول، حقيبة إسعاف، علب الإعاشة،
// بندقية ومسدس وقاذف للعرض، رشاش على حامل، هاون، وصاروخ عرض. لا تفاصيل تشغيل في أي سلاح.
(function (g) {
  'use strict';
  const AA = g.AA, K = AA.kit, M = AA.mil;
  const S = M.shade, T = M.tint;
  const G = 'mil_gear', Wp = 'mil_weapons';

  // ---------- صناديق ----------
  M.def('ammo_crate', { name: 'صناديق ذخيرة ومعدات', nameEn: 'Ammo & equipment crates', group: G,
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['wood', 'خشب'], ['metal', 'علب معدنية'], ['mixed', 'مختلط']], def: 'mixed' }, { key: 'stack', label: 'الكومة', min: 1, max: 12, step: 1, def: 6 }, M.camo('color', 'اللون', 'olive')],
    presets: { 'كومة مختلطة': {}, 'خشب': { kind: 'wood', stack: 4, color: 'khaki' }, 'علب معدنية': { kind: 'metal', stack: 9 } },
    generate: (p, q) => {
      const P = K.parts(), rng = AA.rng(p.seed); let n = 0;
      for (let layer = 0; n < p.stack && layer < 8; layer++) for (let i = 0, per = Math.max(1, 3 - layer); i < per && n < p.stack; i++, n++) {
        const metal = p.kind === 'metal' || (p.kind === 'mixed' && rng() < 0.45), size = metal ? [0.3, 0.2, 0.16] : [0.9, 0.32, 0.5];
        const per = Math.max(1, 3 - layer), step = metal ? 0.34 : 0.95, x = (i - (per - 1) / 2) * step, y = layer * (metal ? 0.2 : 0.33);
        M.crate(P, [x + (rng() - 0.5) * 0.04, y, (rng() - 0.5) * 0.06], size, metal ? p.color : (rng() < 0.3 ? 'khaki2' : p.color === 'olive' ? 'oliveLight' : p.color), { rot: (rng() - 0.5) * 0.1 }, metal ? 'metal' : 'wood');
        if (!metal) M.stencil(P('paint'), 'AMMO', [x, y + 0.17, 0.252], 0.012, 'white');
      }
      return M.done('ammo_crate', P, { collider: K.boxCol(2.8, 1, 0.6), cover: 'crouch' });
    } });

  // ---------- جالونات ----------
  M.def('jerrycan', { name: 'جالونات', nameEn: 'Jerrycans', group: G,
    schema: [{ key: 'count', label: 'العدد', min: 1, max: 8, step: 1, def: 3 }, M.camo('color', 'اللون', 'olive'), { key: 'water', label: 'ماء (أزرق)', type: 'bool', def: false }],
    presets: { 'وقود': {}, 'ماء': { water: true, count: 4 } },
    generate: (p, q) => {
      const P = K.parts(), col = p.water ? 'teamBlue' : p.color;
      for (let k = 0; k < p.count; k++) { const x = (k % 4 - (Math.min(4, p.count) - 1) / 2) * 0.2, y = Math.floor(k / 4) * 0.47, o = { at: [x, y, 0], rot: 0 };
        K.box(P('paint'), [0, 0.22, 0], [0.17, 0.44, 0.34], col, o);
        for (const s of [1, -1]) { K.box(P('paint'), [s * 0.087, 0.22, 0], [0.006, 0.36, 0.26], S(col, 0.12), o); K.box(P('paint'), [s * 0.087, 0.22, 0], [0.008, 0.04, 0.3], T(col, 0.08), o); }
        for (const z of [-0.08, 0, 0.08]) K.box(P('metal'), [0, 0.47, z], [0.04, 0.05, 0.03], S(col, 0.2), o); // المقابض الثلاثة
        K.cyl(P('metal'), [0, 0.44, 0.13], [0, 0.49, 0.15], 0.025, 0.022, 8, 'gunmetal', o); }
      return M.done('jerrycan', P, { collider: K.boxCol(Math.min(4, p.count) * 0.2, 0.5, 0.35) });
    } });

  // ---------- عتاد الجندي ----------
  function helmetInto(P, c, col, o) { K.dome(P('paint'), K.X(c, o), 0.14, 0.13, 3, 10, col); K.cyl(P('paint'), K.X([c[0], c[1] - 0.005, c[2]], o), K.X([c[0], c[1] + 0.02, c[2]], o), 0.155, 0.15, 10, S(col, 0.15)); K.box(P('cloth'), [c[0], c[1] - 0.01, c[2] + 0.1], [0.12, 0.02, 0.06], 'black', o); }
  function vestInto(P, c, col, o) { K.box(P('cloth'), [c[0], c[1] + 0.22, c[2]], [0.42, 0.44, 0.08], col, o); for (let i = 0; i < 3; i++) K.box(P('cloth'), [c[0] - 0.12 + i * 0.12, c[1] + 0.1, c[2] + 0.06], [0.1, 0.13, 0.05], S(col, 0.1), o); K.box(P('cloth'), [c[0], c[1] + 0.33, c[2] + 0.045], [0.3, 0.06, 0.02], S(col, 0.2), o); for (const s of [1, -1]) K.box(P('cloth'), [c[0] + s * 0.14, c[1] + 0.47, c[2]], [0.08, 0.06, 0.08], col, o); }
  function packInto(P, c, col, o) { K.box(P('cloth'), [c[0], c[1] + 0.28, c[2]], [0.38, 0.56, 0.24], col, o); K.box(P('cloth'), [c[0], c[1] + 0.5, c[2] + 0.02], [0.4, 0.14, 0.27], S(col, 0.08), o); for (const s of [1, -1]) K.box(P('cloth'), [c[0] + s * 0.22, c[1] + 0.2, c[2]], [0.08, 0.24, 0.18], S(col, 0.12), o); K.box(P('cloth'), [c[0], c[1] + 0.18, c[2] + 0.14], [0.26, 0.2, 0.06], S(col, 0.06), o); K.cyl(P('cloth'), K.X([c[0] - 0.2, c[1] + 0.62, c[2]], o), K.X([c[0] + 0.2, c[1] + 0.62, c[2]], o), 0.06, 0.06, 8, 'khaki2'); }
  function bootsInto(P, c, o) { for (const s of [1, -1]) { K.box(P('rubber'), [c[0] + s * 0.07, c[1] + 0.02, c[2] + 0.03], [0.11, 0.04, 0.3], 'black', o); K.box(P('cloth'), [c[0] + s * 0.07, c[1] + 0.13, c[2] - 0.04], [0.1, 0.2, 0.13], 'tanDark', o); K.box(P('cloth'), [c[0] + s * 0.07, c[1] + 0.07, c[2] + 0.07], [0.1, 0.08, 0.14], 'tanDark', o); } }
  M.def('gear_set', { name: 'عتاد الجندي', nameEn: 'Soldier gear set', group: G,
    schema: [{ key: 'layout', label: 'العرض', type: 'enum', options: [['full', 'طقم كامل على الأرض'], ['helmet', 'خوذة'], ['vest', 'سترة'], ['pack', 'حقيبة ظهر'], ['boots', 'بسطار']], def: 'full' }, M.camo('color', 'لون العتاد', 'tan')],
    presets: { 'طقم كامل': {}, 'زيتي': { color: 'olive' }, 'حقيبة': { layout: 'pack' } },
    generate: (p, q) => {
      const P = K.parts(), c = p.color, L = p.layout;
      if (L === 'helmet') helmetInto(P, [0, 0.02, 0], c);
      else if (L === 'vest') vestInto(P, [0, 0, 0], c);
      else if (L === 'pack') packInto(P, [0, 0, 0], c);
      else if (L === 'boots') bootsInto(P, [0, 0, 0]);
      else { packInto(P, [-0.35, 0, -0.1], c, { rot: 0.2 }); vestInto(P, [0.15, 0, -0.15], c, { rot: -0.15 }); helmetInto(P, [0.55, 0.02, 0.15], c); bootsInto(P, [0.2, 0, 0.35], { rot: 0.4 }); M.gunInto(P, 'assault', 'black', { at: [-0.1, 0.02, 0.45], rot: Math.PI / 2 - 0.15 }, 1); }
      return M.done('gear_set', P, { pickup: L !== 'full' });
    } });

  // ---------- لاسلكي محمول، إسعاف، إعاشة ----------
  M.def('field_radio', { name: 'لاسلكي محمول', nameEn: 'Field radio pack', group: G, schema: [M.camo('color', 'اللون', 'olive')], presets: {},
    generate: (p, q) => { const P = K.parts(), c = p.color; K.box(P('metal'), [0, 0.2, 0], [0.32, 0.4, 0.16], c); K.box(P('metal'), [0, 0.42, 0], [0.3, 0.04, 0.14], S(c, 0.2)); for (let i = 0; i < 3; i++) K.cyl(P('dark'), [-0.08 + i * 0.08, 0.44, 0], [-0.08 + i * 0.08, 0.47, 0], 0.018, 0.018, 6, 'black'); K.box(P('screen'), [0.06, 0.3, 0.082], [0.12, 0.06, 0.005], 'white'); K.rod(P('metal'), [0.12, 0.44, -0.04], [0.15, 1.1, -0.07], 0.006, 'black'); K.box(P('dark'), [-0.2, 0.15, 0.05], [0.06, 0.12, 0.04], 'black'); K.rod(P('dark'), [-0.2, 0.2, 0.05], [-0.1, 0.35, 0.08], 0.005, 'black'); return M.done('field_radio', P, { pickup: true }); } });
  M.def('medkit', { name: 'حقيبة إسعاف', nameEn: 'Medical kit', group: G, schema: [{ key: 'open', label: 'مفتوحة', type: 'bool', def: false }], presets: { 'مغلقة': {}, 'مفتوحة': { open: true } },
    generate: (p, q) => { const P = K.parts(); K.box(P('cloth'), [0, 0.1, 0], [0.42, 0.2, 0.28], 'olive'); if (p.open) { K.box(P('cloth'), [0, 0.215, -0.24], [0.42, 0.03, 0.2], 'olive'); for (let i = 0; i < 4; i++) K.box(P('paint'), [-0.13 + i * 0.09, 0.2, 0], [0.06, 0.04, 0.12], ['white', 'white', 'red', 'tan'][i]); } else { K.box(P('paint'), [0, 0.202, 0], [0.12, 0.004, 0.04], 'red'); K.box(P('paint'), [0, 0.202, 0], [0.04, 0.004, 0.12], 'red'); K.box(P('paint'), [0, 0.202, 0], [0.16, 0.003, 0.16], 'white'); } K.box(P('cloth'), [0, 0.215, 0], [0.12, 0.03, 0.03], 'oliveDark'); return M.done('medkit', P, { pickup: true }); } });
  M.def('rations', { name: 'علب الإعاشة', nameEn: 'Ration boxes', group: G, schema: [{ key: 'count', label: 'العدد', min: 1, max: 12, step: 1, def: 6 }], presets: {},
    generate: (p, q) => { const P = K.parts(), rng = AA.rng(p.seed); for (let k = 0; k < p.count; k++) { const x = (k % 3 - 1) * 0.36, y = Math.floor(k / 3) * 0.13, o = { at: [x, y, (rng() - 0.5) * 0.05], rot: (rng() - 0.5) * 0.15 }; K.box(P('paint'), [0, 0.06, 0], [0.34, 0.12, 0.24], 'khaki', o); K.box(P('paint'), [0, 0.121, 0], [0.2, 0.003, 0.08], 'tanDark', o); } return M.done('rations', P, {}); } });

  // ---------- الأسلحة (عرض) ----------
  M.def('rifle', { name: 'بندقية (عرض)', nameEn: 'Rifle prop', group: Wp,
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['assault', 'هجومية'], ['carbine', 'قصيرة'], ['battle', 'أخمص خشب'], ['sniper', 'قنص بمنظار'], ['smg', 'رشاش صغير'], ['shotgun', 'خرطوش'], ['lmg', 'رشاش خفيف']], def: 'assault' }, M.camo('color', 'اللون', 'black'), { key: 'display', label: 'على حامل', type: 'bool', def: true }],
    presets: { 'هجومية': {}, 'قنص صحراوي': { kind: 'sniper', color: 'tan' }, 'خشبية': { kind: 'battle', color: 'gunmetal' }, 'رشاش خفيف': { kind: 'lmg', color: 'olive' } },
    generate: (p, q) => { const P = K.parts(); const y = p.display ? 0.12 : 0.03; const r = M.gunInto(P, p.kind, p.color, { at: [0, y, 0], rot: 0 }, 1); if (p.display) { K.box(P('wood'), [0, 0.02, 0], [0.25, 0.04, (r.length || 0.9) * 0.8], 'woodDark'); for (const z of [-0.2, 0.25]) K.box(P('wood'), [0, 0.07, z], [0.05, 0.1, 0.04], 'woodDark'); } return M.done('rifle', P, { grip: r.grip, muzzle: r.muzzle, pickup: true }); } });
  M.def('pistol', { name: 'مسدس (عرض)', nameEn: 'Pistol prop', group: Wp, schema: [M.camo('color', 'اللون', 'black')], presets: { 'أسود': {}, 'صحراوي': { color: 'tan' } },
    generate: (p, q) => { const P = K.parts(); const r = M.gunInto(P, 'pistol', p.color, { at: [0, 0.07, 0], rot: 0 }, 1); return M.done('pistol', P, { grip: r.grip, pickup: true }); } });
  M.def('launcher', { name: 'قاذف كتف (عرض)', nameEn: 'Shoulder launcher prop', group: Wp, schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['rpg', 'برأس'], ['tube', 'أنبوب'], ['heavy', 'ثقيل']], def: 'rpg' }, M.camo('color', 'اللون', 'olive')], presets: { 'برأس': {}, 'أنبوب صحراوي': { kind: 'tube', color: 'tan' } },
    generate: (p, q) => { const P = K.parts(); const r = M.launcherInto(P, p.kind, p.color, null, 1); return M.done('launcher', P, { grip: r.grip, muzzle: r.muzzle, pickup: true }); } });
  M.def('mounted_gun', { name: 'رشاش على حامل', nameEn: 'Tripod machine gun', group: Wp, schema: [M.camo('color', 'اللون', 'gunmetal'), { key: 'sandbags', label: 'أكياس رمل', type: 'bool', def: true }], presets: { 'بأكياس رمل': {}, 'حامل فقط': { sandbags: false } },
    generate: (p, q) => { const P = K.parts(), rng = AA.rng(p.seed), y = 0.7;
      for (const a of [0, 2.1, -2.1]) K.rod(P('metal'), [0, y - 0.05, 0], [Math.sin(a) * 0.55, 0, -Math.cos(a) * 0.55 + 0.1], 0.02, 'gunmetal');
      K.cyl(P('metal'), [0, y - 0.1, 0], [0, y + 0.02, 0], 0.04, 0.04, 8, 'gunmetal');
      M.gunInto(P, 'lmg', p.color, { at: [0, y - 0.02, 0.05], rot: 0 }, 1.25);
      if (p.sandbags) { const B = P('cloth'); for (let r = 0; r < 4; r++) for (let k = -3; k <= 3; k++) { const a = k * 0.32 + (r % 2) * 0.16; M.bagInto(B, [0, 0.055 + r * 0.13, 1.1], 0.55, rng() < 0.3 ? 'sandbag2' : 'sandbag', { rot: a }); } }
      return M.done('mounted_gun', P, { collider: K.boxCol(2.4, 1, 2.4), cover: p.sandbags ? 'crouch' : undefined, seat: [0, 0, -0.6] }); } });
  M.def('mortar', { name: 'هاون (عرض)', nameEn: 'Mortar prop', group: Wp, schema: [M.camo('color', 'اللون', 'olive'), { key: 'shells', label: 'قذائف بجانبه', type: 'bool', def: true }], presets: {},
    generate: (p, q) => { const P = K.parts(), a = 0.85, L = 1.1, base = [0, 0.06, -0.2], top = [0, 0.06 + Math.sin(a) * L, -0.2 + Math.cos(a) * L];
      K.cyl(P('metal'), [0, 0, -0.2], [0, 0.06, -0.2], 0.28, 0.25, 10, S(p.color, 0.15));
      K.cyl(P('metal'), base, top, 0.045, 0.045, 10, p.color); K.cyl(P('dark'), top, [top[0], top[1] + 0.02, top[2] + 0.015], 0.05, 0.05, 10, 'black');
      const mid = [0, 0.06 + Math.sin(a) * L * 0.6, -0.2 + Math.cos(a) * L * 0.6]; for (const s of [1, -1]) K.rod(P('metal'), mid, [s * 0.3, 0, mid[2] + 0.15], 0.018, 'gunmetal'); K.rod(P('metal'), [-0.15, 0.3, mid[2] + 0.08], [0.15, 0.3, mid[2] + 0.08], 0.015, 'gunmetal');
      if (p.shells) for (let k = 0; k < 4; k++) { const x = 0.55 + k * 0.1; K.cyl(P('paint'), [x, 0, 0.3], [x, 0.32, 0.3], 0.04, 0.04, 8, 'oliveDark'); K.cyl(P('paint'), [x, 0.32, 0.3], [x, 0.4, 0.3], 0.04, 0.01, 8, 'oliveDark'); }
      return M.done('mortar', P, {}); } });
  M.def('missile_display', { name: 'صاروخ عرض', nameEn: 'Display missile', group: Wp, schema: [{ key: 'length', label: 'الطول', min: 1.5, max: 8, step: 0.5, def: 4, unit: 'م' }, M.camo('color', 'اللون', 'white')], presets: { 'أبيض': {}, 'زيتي كبير': { length: 7, color: 'olive' } },
    generate: (p, q) => { const P = K.parts(), L = p.length, r = L * 0.045; for (const z of [-L * 0.25, L * 0.2]) { K.box(P('metal'), [0, r * 0.6, z], [r * 3, r * 1.2, 0.15], 'gunmetal'); } M.missileInto(P, [0, r * 1.25 + 0.05, 0], L, r, p.color, null, q, 0); K.box(P('stone'), [0, 0.02, 0], [r * 4, 0.04, L * 0.8], 'milConcrete'); return M.done('missile_display', P, { collider: K.boxCol(r * 4, r * 2.6, L) }); } });
})(typeof window !== 'undefined' ? window : globalThis);

// Aboden Assets — military/mil-people.js — العسكر: جندي تشيبي بزي ميداني (نفس مولّد شخص حزمة الأساسيات LP.person ونفس الحركات)
(function (g) {
  'use strict';
  const AA = g.AA, K = AA.kit, LP = AA.lp, M = AA.mil;
  M.def('soldier', { name: 'جندي', nameEn: 'Soldier', group: 'mil_people',
    schema: [
      M.camo('uniform', 'لون الزي', 'olive'),
      { key: 'head', label: 'غطاء الرأس', type: 'enum', options: [['milHelmet', 'خوذة'], ['beret', 'بيريه'], ['patrolCap', 'كاب ميداني'], ['shemagh', 'شماغ']], def: 'milHelmet' },
      { key: 'beret', label: 'لون البيريه', type: 'enum', options: [['#8e2b2b', 'أحمر'], ['#2f4f2a', 'أخضر'], ['#1f2a44', 'كحلي'], ['#2a2a2d', 'أسود'], ['#c9a96a', 'رملي']], def: '#8e2b2b' },
      { key: 'vest', label: 'سترة تكتيكية', type: 'bool', def: true },
      { key: 'pack', label: 'حقيبة ظهر', type: 'bool', def: false },
      { key: 'rifle', label: 'بندقية على الصدر', type: 'bool', def: true },
      { key: 'height', label: 'الطول', min: 1.5, max: 1.95, step: 0.01, def: 1.76, unit: 'م' },
      { key: 'skin', label: 'لون البشرة', type: 'enum', options: [['mid', 'حنطي'], ['light', 'فاتح'], ['tan', 'أسمر'], ['dark', 'داكن']], def: 'mid' },
      { key: 'beard', label: 'لحية', type: 'bool', def: false }
    ],
    presets: { 'جندي ميداني': {}, 'صحراوي بحقيبة': { uniform: 'tan', pack: true }, 'ضابط ببيريه': { head: 'beret', vest: false, rifle: false, beard: true }, 'حرس بكاب': { head: 'patrolCap', uniform: 'khaki', vest: false }, 'بشماغ': { head: 'shemagh', uniform: 'tan', beard: true }, 'قوات خاصة': { uniform: 'black', head: 'beret', beret: '#2a2a2d', pack: true } },
    clips: [['idle', 'وقوف'], ['walk', 'مشي'], ['wave', 'يلوّح'], ['sit', 'جالس'], ['sit_floor', 'متربّع']],
    generate: (p, q) => {
      const uni = M.hex(p.uniform), boots = '#2a2420';
      const head = p.head === 'shemagh' ? { type: 'shemagh', agal: true } : p.head === 'beret' ? { type: 'beret', color: p.beret } : { type: p.head, color: uni };
      const out = LP.person(p, q, { id: 'mil_soldier', k: LP.chibiScale(p.height), skin: p.skin, garment: { type: 'casual', color: uni, pants: uni, belt: true }, head, beard: p.beard ? 0.5 : 0, shoes: boots,
        tactical: p.vest ? M.hex(M.shade(uni, 0.28)) : null, pack: p.pack ? M.hex(M.shade(uni, 0.15)) : null, rifle: p.rifle ? true : null });
      out.id = 'mil_soldier';
      return out;
    } });
})(typeof window !== 'undefined' ? window : globalThis);

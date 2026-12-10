// Aboden Assets — terrain/dunes.js — الكثبان والأرض والواحة بالأسلوب الواقعي:
// كثيب (هلالي «برخان»، سيف طولي، نجمي، تلّة)، قطعة أرض (نفود بتموجات، حمادة حصوية، سبخة متشققة، بطن وادي)، وواحة بماء ونخيل وقصب.
// كلها حقول ارتفاع تنزل حوافها إلى الصفر لتلتحم بأرض المشهد. الريح تهب نحو +Z.
(function (g) {
  'use strict';
  const AA = g.AA, V = AA.v, clamp = AA.clamp;
  const RES = { high: 96, med: 64, low: 32 };
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const TONES = { golden: [0.96, 0.8, 0.56], red: [0.93, 0.62, 0.4], white: [0.97, 0.9, 0.76], grey: [0.78, 0.72, 0.64] };

  // حقل ارتفاع مربع: hf(x,z) → ارتفاع، cf(x,z,h) → لون. الحواف تُسحب إلى y=-0.03
  function heightfield(B, W, D, n, hf, cf, uvScale) {
    const nx = n, nz = Math.max(4, Math.round(n * D / W)), ids = [];
    for (let i = 0; i <= nz; i++) { const row = []; for (let j = 0; j <= nx; j++) { const x = (j / nx - 0.5) * W, z = (i / nz - 0.5) * D, edge = Math.min(j, nx - j, i, nz - i) === 0; const h = edge ? -0.03 : hf(x, z); row.push(B.v([x, h, z], cf(x, z, h), 0, 0, 0, [x / (uvScale || 2), z / (uvScale || 2)])); } ids.push(row); }
    for (let i = 0; i < nz; i++) for (let j = 0; j < nx; j++) { const a = ids[i][j], b = ids[i][j + 1], c = ids[i + 1][j + 1], d = ids[i + 1][j]; B.t(a, c, b); B.t(a, d, c); }
  }
  AA.heightfield = heightfield;

  // يدمج أصلاً جاهزاً (مثل النخلة) داخل ناتج أصل آخر: نقل ودوران حول Y، وأسماء أجزاء مستقلة
  AA.mergeAsset = function (out, other, at, rot, prefix) {
    const c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    for (const [name, p] of Object.entries(other.parts)) {
      const pos = new Float32Array(p.positions.length), nor = new Float32Array(p.normals.length);
      for (let i = 0; i < pos.length; i += 3) { const x = p.positions[i], z = p.positions[i + 2]; pos[i] = at[0] + x * c + z * s; pos[i + 1] = at[1] + p.positions[i + 1]; pos[i + 2] = at[2] - x * s + z * c; const nx = p.normals[i], nz = p.normals[i + 2]; nor[i] = nx * c + nz * s; nor[i + 1] = p.normals[i + 1]; nor[i + 2] = -nx * s + nz * c; }
      out.parts[prefix + '_' + name] = Object.assign({}, p, { positions: pos, normals: nor });
    }
    out.triangles += other.triangles; out.vertices += other.vertices;
    return out;
  };

  // ---------- الكثيب ----------
  function duneHeight(kind, H, L, x, z, seed) {
    const n = AA.fbm3 ? (AA.fbm3(x * 0.08 + seed, 0, z * 0.08, seed) - 0.5) : 0;
    if (kind === 'barchan') { // هلال: ظهر طويل لطيف عكس الريح، ووجه انهيار حاد، وقرنان يمتدان مع الريح
      const W = L * 0.55, ax = Math.abs(x) / W; if (ax >= 1) return 0;
      const hx = H * (1 - ax * ax), zc = -L * 0.05 + L * 0.42 * ax * ax, back = L * 0.55 * (1 - 0.4 * ax), slip = Math.max(0.3, hx * 1.6);
      const t = z < zc ? 1 - (zc - z) / back : 1 - (z - zc) / slip; if (t <= 0) return 0;
      const shape = z < zc ? Math.pow(t, 1.6) : Math.pow(t, 0.9);
      return hx * shape * (1 + n * 0.25);
    }
    if (kind === 'seif') { // سيف طولي متعرج بقمة حادة، يمتد مع الريح
      const sx = Math.sin(z / L * Math.PI * 1.6 + seed) * L * 0.06, w = H * 3.2, dx = x - sx, side = dx < 0 ? w * 1.4 : w * 0.8;
      const t = 1 - Math.abs(dx) / side, ends = smooth(-L / 2, -L * 0.3, z) * (1 - smooth(L * 0.3, L / 2, z)); if (t <= 0) return 0;
      return H * Math.pow(t, 1.4) * ends * (0.85 + 0.15 * Math.sin(z * 0.15 + seed)) * (1 + n * 0.2);
    }
    if (kind === 'star') { // نجمي: قمة وسطى وأذرع حادة
      const r = Math.hypot(x, z) / (L / 2), a = Math.atan2(z, x), arms = Math.pow(Math.abs(Math.cos(a * 1.5 + seed)), 3);
      const t = 1 - r / (0.55 + 0.45 * arms); if (t <= 0) return 0;
      return H * Math.pow(t, 1.3) * (1 + n * 0.25);
    }
    const r = Math.hypot(x, z * 1.3) / (L / 2); return r >= 1 ? 0 : H * Math.pow(Math.cos(r * Math.PI / 2), 1.6) * (1 + n * 0.3);
  }
  AA.assets.dune = { id: 'dune', name: 'كثيب رملي', nameEn: 'Sand dune', category: 'terrain',
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['barchan', 'هلالي (برخان)'], ['seif', 'سيف طولي'], ['star', 'نجمي'], ['mound', 'تلّة']], def: 'barchan' },
      { key: 'length', label: 'الطول', min: 8, max: 80, step: 1, def: 28, unit: 'م' }, { key: 'height', label: 'الارتفاع', min: 1, max: 20, step: 0.5, def: 6, unit: 'م' },
      { key: 'tone', label: 'لون الرمل', type: 'enum', options: [['golden', 'ذهبي'], ['red', 'نفود أحمر'], ['white', 'أبيض'], ['grey', 'رمادي']], def: 'golden' },
      { key: 'ripples', label: 'تموجات الريح', min: 0, max: 1, step: 0.05, def: 0.6 }, { key: 'tracks', label: 'آثار أقدام', type: 'bool', def: false }],
    presets: { 'هلال ذهبي': {}, 'سيف النفود': { kind: 'seif', tone: 'red', length: 60, height: 9 }, 'نجمي كبير': { kind: 'star', length: 50, height: 14 }, 'تلّة صغيرة': { kind: 'mound', length: 12, height: 2 } },
    generate: (p, q) => {
      const B = new AA.Builder(), L = p.length, H = p.height, seed = p.seed % 97, tone = TONES[p.tone];
      const W = p.kind === 'seif' ? H * 8 : L * 1.25, D = p.kind === 'seif' ? L : L * 1.25, n = RES[q];
      const hf = (x, z) => {
        let h = duneHeight(p.kind, H, L, x, z, seed);
        const edge = Math.min(1, (W / 2 - Math.abs(x)) / (W * 0.12), (D / 2 - Math.abs(z)) / (D * 0.12)); h *= smooth(0, 1, edge);
        // تموجات عمودية على الريح (أوضح على الظهر)
        const rip = p.ripples * 0.05 * Math.min(1, h / 0.5 + 0.3) * Math.sin(z * 4.2 + Math.sin(x * 0.7) * 1.5);
        let tr = 0; if (p.tracks) { const tz = x * 0.3 + Math.sin(x * 0.4) * 1.2, step = (Math.floor(x / 0.7) % 2) ? 0.18 : -0.18; tr = -0.06 * Math.exp(-((z - tz - step) ** 2) / 0.01) * (Math.abs(x) < W * 0.35 ? 1 : 0); }
        return Math.max(0, h) + rip + tr;
      };
      const cf = (x, z, h) => { const k = clamp(h / H, 0, 1), sh = 0.92 + 0.08 * Math.sin(z * 4.2 + Math.sin(x * 0.7) * 1.5); const lee = p.kind === 'barchan' && z > 0 ? 0.94 : 1; return tone.map((c, i) => c * sh * lee * (0.9 + 0.12 * k) * (i === 2 ? 0.97 + 0.05 * k : 1)); };
      heightfield(B, W, D, n, hf, cf, 3);
      return AA.finalize('dune', { sand: { builder: B, material: { kind: 'ground', texture: 'sand', roughness: 1 } } },
        { stiffness: 0, height: H, radius: Math.max(W, D) / 2, collider: { type: 'heightfield' }, ground: true });
    } };

  // ---------- قطعة أرض ----------
  AA.assets.ground_patch = { id: 'ground_patch', name: 'قطعة أرض', nameEn: 'Desert ground patch', category: 'terrain',
    schema: [{ key: 'kind', label: 'النوع', type: 'enum', options: [['nafud', 'نفود بتموجات'], ['hamada', 'حمادة حصوية'], ['sabkha', 'سبخة متشققة'], ['wadi', 'بطن وادي']], def: 'nafud' },
      { key: 'size', label: 'المقاس', min: 6, max: 40, step: 1, def: 16, unit: 'م' }, { key: 'density', label: 'كثافة الحصى/الشقوق', min: 0, max: 1, step: 0.05, def: 0.6 }],
    presets: { 'نفود': {}, 'حمادة': { kind: 'hamada' }, 'سبخة': { kind: 'sabkha' }, 'وادي': { kind: 'wadi', size: 24 } },
    generate: (p, q) => {
      const ground = new AA.Builder(), stones = new AA.Builder(), rng = AA.rng(p.seed), S = p.size, n = RES[q], k = p.kind, seed = p.seed % 89;
      const edge = (x, z) => smooth(0, 1, Math.min((S / 2 - Math.abs(x)) / (S * 0.1), (S / 2 - Math.abs(z)) / (S * 0.1)));
      // خلايا فورونوي للشقوق
      const cells = []; for (let i = 0; i < 60; i++) cells.push([(rng() - 0.5) * S, (rng() - 0.5) * S]);
      const crack = (x, z) => { let d1 = 1e9, d2 = 1e9; for (const c of cells) { const d = Math.hypot(x - c[0], z - c[1]); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } return d2 - d1; };
      const wadiD = z => Math.sin(z / S * 2.2 + seed) * S * 0.12;
      const hf = (x, z) => {
        const e = edge(x, z), nn = AA.fbm3 ? AA.fbm3(x * 0.15 + seed, 0, z * 0.15, seed) - 0.5 : 0;
        if (k === 'nafud') return e * (0.25 * nn + 0.035 * Math.sin(z * 3.6 + Math.sin(x * 0.6) * 2) + 0.4 * Math.max(0, Math.sin(x * 0.18 + seed)) * Math.sin(z * 0.2));
        if (k === 'hamada') return e * 0.12 * nn;
        if (k === 'sabkha') return e * (0.03 * nn - (crack(x, z) < 0.06 ? 0.015 : 0));
        const dx = Math.abs(x - wadiD(z)), bed = S * 0.16; return e * (0.4 + (dx < bed ? -0.35 * Math.cos(dx / bed * Math.PI / 2) : 0.15 * smooth(bed, bed * 2, dx) + 0.1 * nn));
      };
      const cf = (x, z, h) => {
        const v = 0.94 + 0.08 * (AA.fbm3 ? AA.fbm3(x * 0.4 + 7, 0, z * 0.4, seed) - 0.5 : 0);
        if (k === 'nafud') return [0.95 * v, 0.66 * v, 0.44 * v];
        if (k === 'hamada') return [0.66 * v, 0.55 * v, 0.44 * v];
        if (k === 'sabkha') { const c = crack(x, z) < 0.06 ? 0.72 : 1; return [0.95 * v * c, 0.93 * v * c, 0.88 * v * c]; }
        const dx = Math.abs(x - wadiD(z)), wet = 1 - smooth(S * 0.08, S * 0.16, dx); return [0.86 - wet * 0.18, 0.74 - wet * 0.18, 0.58 - wet * 0.16].map(c => c * v);
      };
      heightfield(ground, S, S, n, hf, cf, 2.5);
      const pebble = (x, z, s, col) => { const ax = V.norm([rng() - 0.5, 0.3, rng() - 0.5]), [u, w] = AA.basis(ax); AA.blob(stones, [x, hf(x, z) + s * 0.25, z], V.scale(u, s * (1 + rng() * 0.4)), V.scale(ax, s * 0.6), V.scale(w, s), () => AA.vary(col, rng, 0.15), 0, 0, 0, rng, 0.25, q === 'low'); };
      if (k === 'hamada') { const N = Math.round((q === 'low' ? 120 : 420) * p.density); for (let i = 0; i < N; i++) { const x = (rng() - 0.5) * S * 0.85, z = (rng() - 0.5) * S * 0.85; pebble(x, z, 0.02 + rng() * rng() * 0.09, rng() < 0.5 ? [0.35, 0.28, 0.22] : [0.55, 0.45, 0.36]); } }
      if (k === 'wadi') { const N = Math.round((q === 'low' ? 60 : 200) * p.density); for (let i = 0; i < N; i++) { const z = (rng() - 0.5) * S * 0.85, x = wadiD(z) + (rng() - 0.5) * S * 0.28; pebble(x, z, 0.04 + rng() * rng() * 0.22, [0.72, 0.66, 0.58]); } }
      if (k === 'nafud') for (let i = 0; i < 12 * p.density; i++) { const x = (rng() - 0.5) * S * 0.8, z = (rng() - 0.5) * S * 0.8; pebble(x, z, 0.03 + rng() * 0.03, [0.6, 0.45, 0.35]); }
      return AA.finalize('ground_patch', {
        ground: { builder: ground, material: { kind: 'ground', texture: k === 'sabkha' ? 'gypsum' : k === 'wadi' ? 'clay' : 'sand', roughness: 1 } },
        stones: { builder: stones, material: { kind: 'stone', texture: 'sandstone', roughness: 0.95 } }
      }, { stiffness: 0, height: 0.4, radius: S * 0.7, collider: { type: 'heightfield' }, ground: true });
    } };

  // ---------- الواحة ----------
  AA.assets.oasis = { id: 'oasis', name: 'واحة', nameEn: 'Oasis', category: 'terrain',
    schema: [{ key: 'radius', label: 'نصف قطر الماء', min: 2, max: 12, step: 0.5, def: 5, unit: 'م' }, { key: 'palms', label: 'النخيل', min: 0, max: 12, step: 1, def: 7 },
      { key: 'reeds', label: 'القصب', min: 0, max: 1, step: 0.05, def: 0.7 }, { key: 'grass', label: 'العشب', min: 0, max: 1, step: 0.05, def: 0.6 }, { key: 'water', label: 'مستوى الماء', min: 0.2, max: 1, step: 0.05, def: 0.8 }],
    presets: { 'واحة': {}, 'عين صغيرة': { radius: 2.5, palms: 3 }, 'جافة': { water: 0.2, reeds: 0.2, grass: 0.2 } },
    generate: (p, q) => {
      const ground = new AA.Builder(), water = new AA.Builder(), reeds = new AA.Builder(), grass = new AA.Builder(), stones = new AA.Builder(), rng = AA.rng(p.seed), R = p.radius, seed = p.seed % 71;
      const S = R * 5, n = RES[q], shore = a => R * (1 + 0.18 * Math.sin(a * 3 + seed) + 0.08 * Math.sin(a * 7 + seed * 2));
      // الواحة مرفوعة قليلاً عن أرض المشهد حتى يبقى الحوض والماء فوقها (الأرض العامة تغطي ما تحت y=0)
      const depth = 0.5 + R * 0.06, lift = depth * 0.85, wl = lift - depth * (1 - p.water) * 0.8 - 0.05;
      const hf = (x, z) => { const r = Math.hypot(x, z), a = Math.atan2(z, x), sr = shore(a), t = r / sr; const e = smooth(0, 1, Math.min((S / 2 - Math.abs(x)), (S / 2 - Math.abs(z))) / (S * 0.1)); const nn = AA.fbm3 ? AA.fbm3(x * 0.2 + seed, 0, z * 0.2, seed) - 0.5 : 0; if (t < 1) return lift - depth * Math.pow(1 - t * t, 0.7) + 0.02; return e * (lift * (1 - smooth(1.3, 2.4, t)) + 0.12 * smooth(1, 1.4, t) * (1 - smooth(1.6, 2.2, t)) + 0.12 * nn); };
      const cf = (x, z, h) => { const r = Math.hypot(x, z), a = Math.atan2(z, x), t = r / shore(a), wet = 1 - smooth(0.95, 1.35, t), green = smooth(1.05, 1.3, t) * (1 - smooth(1.6, 2.2, t)); const v = 0.95 + 0.08 * Math.sin(x * 3) * Math.sin(z * 2.6); const sand = [0.93, 0.78, 0.56], mud = [0.42, 0.33, 0.24], gr = [0.55, 0.6, 0.34]; return sand.map((c, i) => (c * (1 - wet) + mud[i] * wet) * (1 - green * 0.6 * p.grass) * v + gr[i] * green * 0.6 * p.grass); };
      heightfield(ground, S, S, n, hf, cf, 2.5);
      // سطح الماء
      if (p.water > 0.25) { const N = 48, c = water.v([0, wl, 0], [1, 1, 1], 0, 0, 0, [0, 0]), ring = []; for (let j = 0; j <= N; j++) { const a = j / N * Math.PI * 2, r = shore(a) * (0.98 - (1 - p.water) * 0.35); ring.push(water.v([Math.cos(a) * r, wl, Math.sin(a) * r], [1, 1, 1], 0, 0, 0, [Math.cos(a) * r / 3, Math.sin(a) * r / 3])); } for (let j = 0; j < N; j++) water.t(c, ring[j + 1], ring[j]); }
      // القصب على الحافة
      const blade = (B, base, h, col, lean) => { const top = V.add(base, [lean[0] * h, h, lean[1] * h]); const mid = V.add(V.lerp(base, top, 0.55), [lean[0] * h * 0.15, 0, lean[1] * h * 0.15]); AA.tube(B, [base, mid, top], [0.012, 0.008, 0.001], 3, () => col, (t) => t * 0.8, rng() * 6, () => 0.3); };
      const nReeds = Math.round((q === 'low' ? 14 : q === 'med' ? 30 : 50) * p.reeds);
      for (let k = 0; k < nReeds; k++) { const a = rng() * 6.283, r = shore(a) * (0.92 + rng() * 0.2), base = [Math.cos(a) * r, hf(Math.cos(a) * r, Math.sin(a) * r) - 0.05, Math.sin(a) * r]; const cnt = q === 'low' ? 4 : 9; for (let j = 0; j < cnt; j++) { const o = [base[0] + (rng() - 0.5) * 0.3, base[1], base[2] + (rng() - 0.5) * 0.3]; blade(reeds, o, 1.2 + rng() * 1.2, AA.vary([0.45, 0.55, 0.28], rng, 0.2), [(rng() - 0.5) * 0.25, (rng() - 0.5) * 0.25]); if (rng() < 0.3) AA.blob(reeds, V.add(o, [0, 1.3 + rng() * 0.6, 0]), [0.02, 0, 0], [0, 0.09, 0], [0, 0, 0.02], () => [0.42, 0.28, 0.16], 0.6, rng() * 6, 0, rng, 0.1, true); } }
      // العشب
      const nGrass = Math.round((q === 'low' ? 30 : 110) * p.grass);
      for (let k = 0; k < nGrass; k++) { const a = rng() * 6.283, r = shore(a) * (1.05 + rng() * 0.6), base = [Math.cos(a) * r, 0, Math.sin(a) * r]; base[1] = hf(base[0], base[2]) - 0.01; for (let j = 0; j < 5; j++) blade(grass, [base[0] + (rng() - 0.5) * 0.15, base[1], base[2] + (rng() - 0.5) * 0.15], 0.2 + rng() * 0.25, AA.vary([0.5, 0.58, 0.3], rng, 0.25), [(rng() - 0.5) * 0.6, (rng() - 0.5) * 0.6]); }
      // حجارة على الضفة
      for (let k = 0; k < 10; k++) { const a = rng() * 6.283, r = shore(a) * (0.98 + rng() * 0.15), x = Math.cos(a) * r, z = Math.sin(a) * r, s = 0.1 + rng() * 0.25; AA.blob(stones, [x, hf(x, z) + s * 0.2, z], [s, 0, 0], [0, s * 0.6, 0], [0, 0, s * 0.9], () => AA.vary([0.72, 0.64, 0.54], rng, 0.1), 0, 0, 0, rng, 0.3, q === 'low'); }
      const out = AA.finalize('oasis', {
        ground: { builder: ground, material: { kind: 'ground', texture: 'sand', roughness: 1 } },
        water: { builder: water, material: { kind: 'water', texture: 'water', roughness: 0.05, opacity: 0.82, flow: [0.02, 0.01] } },
        reeds: { builder: reeds, material: { kind: 'leaves', roughness: 0.85, doubleSided: true } },
        grass: { builder: grass, material: { kind: 'leaves', roughness: 0.9, doubleSided: true } },
        stones: { builder: stones, material: { kind: 'stone', texture: 'sandstone', roughness: 0.95 } }
      }, { stiffness: 0.05, height: 2.5, radius: S / 2, collider: { type: 'heightfield' }, water: { level: wl, radius: R }, ground: true });
      // أماكن النخيل حول الماء: تُعطى في meta.spawn ليضعها المحرك كنسخ (instancing) من أصل النخلة بدل دمج آلاف المثلثات هنا
      out.meta.spawn = []; for (let k = 0; k < p.palms; k++) { const a = k / Math.max(1, p.palms) * Math.PI * 2 + rng() * 0.6, r = shore(a) * (1.25 + rng() * 0.5), x = Math.cos(a) * r, z = Math.sin(a) * r, rr = rng(); out.meta.spawn.push(k % 3 === 2 ? { id: 'fasila', at: [x, hf(x, z) - 0.05, z], rot: rr * 6.28, params: { seed: p.seed * 13 + k } } : { id: 'palm', at: [x, hf(x, z) - 0.05, z], rot: rr * 6.28, params: { seed: p.seed * 13 + k, height: 5 + rr * 6, lean: rr * 0.5 } }); }
      return out;
    } };
})(typeof window !== 'undefined' ? window : globalThis);

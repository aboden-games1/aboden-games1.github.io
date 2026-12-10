// Aboden Assets — ramla/rm-land.js — الأرض والنبات والمخيم بأسلوب «رملة ومرج»
// قطعة أرض مرسومة (صحراء، مرج، حافة، ساحة نار، أدغال، نهر)، شجرة خريفية، صخور، شجيرة، عشب، ورد،
// وأغراض المخيم: شبّة نار، صندوق، ركيزة وقدر، دلّة، عمود خيمة بعلم.
// الأمام = +Z، الأصل على الأرض في المنتصف، الوحدة المتر. النبات فيه أوزان رياح (sway/phase/flutter) والجذوع ثابتة.
(function (g) {
  'use strict';
  const AA = g.AA, RM = AA.ramla, LP = AA.lp, V = AA.v, mixc = AA.mixc, lerp = AA.lerp;
  const sin = Math.sin, cos = Math.cos, PI = Math.PI;
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length) % arr.length];
  const C = n => RM.c(n);

  // ================= 1) قطعة أرض =================
  // الألوان لكل وجه من land.paint عند مركز الوجه، فتطلع حدود الألوان متعرجة ومرسومة.
  RM.def('ground', { name: 'قطعة أرض', nameEn: 'Painted ground patch', group: 'land',
    schema: [
      { key: 'size', label: 'المقاس', min: 10, max: 80, step: 1, def: 30, unit: 'م' },
      RM.color('biome', 'البيئة', 'edge', [['desert', 'صحراء'], ['meadow', 'مرج'], ['edge', 'حافة مرج وصحراء'], ['camp', 'ساحة نار'], ['jungle', 'أدغال'], ['river', 'أدغال بنهر']]),
      { key: 'dunes', label: 'الارتفاعات', min: 0, max: 1.5, step: 0.05, def: 0.5, pct: true }
    ],
    presets: { 'أدغال بنهر': { biome: 'river', size: 40 }, 'كثبان': { biome: 'desert', dunes: 1.2 } },
    generate: (p, q) => {
      const P = RM.parts(), S = p.size, h = S / 2, b = p.biome;
      const cfg = { biome: b === 'jungle' || b === 'river' ? 'jungle' : 'desert', seed: p.seed, dunes: p.dunes };
      if (b === 'meadow') cfg.meadow = { x: 0, z: 0, r: S * 0.32 };
      if (b === 'edge') cfg.meadow = { x: -S * 0.4, z: 0, r: S * 0.45 };
      if (b === 'camp') cfg.fire = { x: 0, z: 0 };
      if (b === 'jungle') cfg.clearing = { x: 0, z: 0, r: S * 0.18 };
      if (b === 'river') cfg.river = { pts: [[-S, -S * 0.12], [-S * 0.2, S * 0.08], [S * 0.3, -S * 0.04], [S, S * 0.1]], w: Math.max(3, S * 0.14) };
      const L = RM.land(cfg), N = q === 'high' ? 100 : q === 'med' ? 70 : 36, d = S / N;
      // نخفض الأرض بحيث يكون المنتصف عند الصفر تقريباً، وقاع النهر لا ينزل تحت -0.5
      const y0 = L.height(0, 0), H = (x, z) => Math.max(-0.5, L.height(x, z) - y0 + (cfg.river ? 0.6 : 0));
      const G = P('ground'), grid = [];
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = -h + i * d, z = -h + j * d; grid.push([x, H(x, z), z]); }
      const at = (i, j) => grid[j * (N + 1) + i];
      const tri = (a, b2, c) => { const cx = (a[0] + b2[0] + c[0]) / 3, cz = (a[2] + b2[2] + c[2]) / 3, col = L.paint(cx, cz);
        const n = V.cross(V.sub(b2, a), V.sub(c, a)); const ia = G.v(a, col), ib = G.v(b2, col), ic = G.v(c, col); if (n[1] >= 0) G.t(ia, ib, ic); else G.t(ia, ic, ib); };
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const a = at(i, j), b2 = at(i + 1, j), c = at(i + 1, j + 1), e = at(i, j + 1);
        if ((i + j) % 2) { tri(a, e, b2); tri(b2, e, c); } else { tri(a, e, c); tri(a, c, b2); }
      }
      let water = null;
      if (cfg.river) { // سطح ماء مسطح فوق مجرى النهر
        water = -0.5 + 0.38; const W = P('water'), wc = C('water'), wc2 = C('water2');
        for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
          const x = -h + (i + 0.5) * d, z = -h + (j + 0.5) * d; if (L.riverD(x, z) > 1.2) continue;
          const col = RM.fbm(x * 0.15, z * 0.15, 2, p.seed) > 0.6 ? wc2 : wc, ps = [[x - d / 2, water, z - d / 2], [x + d / 2, water, z - d / 2], [x + d / 2, water, z + d / 2], [x - d / 2, water, z + d / 2]].map(v => W.v(v, col));
          W.t(ps[0], ps[3], ps[2]); W.t(ps[0], ps[2], ps[1]);
        }
      }
      return RM.done('ground', P, { collider: { type: 'heightfield', size: [S, 0, S] }, ground: true, water, biome: b });
    } });

  // ================= 2) شجرة خريفية =================
  const FOL = { autumn: ['autumn', 'autumn2', 'autumn3', 'autumn4'], green: ['leafGreen', 'leafGreen2', 'leafGreen3', 'grassLight'], olive: ['bush', 'bush2', 'bush3', 'leafGreen3'] };
  RM.def('tree', { name: 'شجرة', nameEn: 'Deciduous tree', group: 'land',
    schema: [
      { key: 'height', label: 'الطول', min: 3, max: 14, step: 0.5, def: 8, unit: 'م' },
      RM.color('foliage', 'الأوراق', 'autumn', [['autumn', 'خريفية'], ['green', 'خضراء'], ['olive', 'زيتونية']]),
      { key: 'clusters', label: 'كتل الأوراق', min: 4, max: 14, step: 1, def: 9 },
      { key: 'lean', label: 'الميلان', min: 0, max: 0.3, step: 0.01, def: 0.06 }
    ],
    presets: { 'خضراء': { foliage: 'green' }, 'صغيرة': { height: 4.5, clusters: 6 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), k = p.height / 10, W = P('wood'), Lf = P('leaves'), n = RM.sides(q, 6), det = q === 'high' ? 2 : q === 'low' ? 0 : 1;
      const ang = rng() * PI * 2, lean = [sin(ang) * p.lean, 0, cos(ang) * p.lean];
      const pt = t => [lean[0] * 10 * k * t * t, 10 * k * t, lean[2] * 10 * k * t * t];
      const bark = C('bark'), bark2 = C('bark2');
      // جذع بثلاث قطع يضعف للأعلى
      const ts = [0, 0.35, 0.7, 1];
      for (let i = 0; i < 3; i++) LP.prism(W, pt(ts[i]), pt(ts[i + 1]), lerp(0.75, 0.32, ts[i]) * k, lerp(0.75, 0.32, ts[i + 1]) * k, n, (e, kk) => kk % 2 ? bark : bark2, { noCaps: i > 0 && i < 2 });
      // فروع
      const top = pt(1), cl = [];
      for (let b = 0; b < 3; b++) { const a = ang + b * 2.1 + rng(), s0 = pt(0.62 + b * 0.1), e = [s0[0] + sin(a) * 2.8 * k, s0[1] + 2.4 * k, s0[2] + cos(a) * 2.8 * k];
        LP.prism(W, s0, e, 0.2 * k, 0.08 * k, Math.max(4, n - 1), bark); cl.push(e); }
      cl.push(top);
      // كتل أوراق مضلعة حول الأطراف
      const cols = FOL[p.foliage] || FOL.autumn;
      for (let i = 0; i < p.clusters; i++) {
        const base = cl[i % cl.length], r = (1.7 + rng() * 1.6) * k;
        const c = [base[0] + (rng() - 0.5) * 3.2 * k, base[1] + (rng() - 0.3) * 1.8 * k, base[2] + (rng() - 0.5) * 3.2 * k], c0 = C(cols[i % 4]);
        RM.blob(Lf, c, [r, r * 0.85, r], d => AA.vary(d[1] > 0.45 ? mixc(c0, [1, 0.95, 0.85], 0.12) : d[1] < -0.3 ? mixc(c0, [0.2, 0.1, 0.15], 0.18) : c0, rng, 0.08), rng, { detail: det, jitter: 0.3, flat: 0.7, sway: 0.12 * k, phase: rng() * 6, flutter: 0.25 });
      }
      return RM.done('tree', P, { collider: { type: 'cylinder', radius: 0.6 * k, height: 10 * k } });
    } });

  // ================= 3) صخور =================
  const ROCK = { mauve: ['rock', 'rock2', 'rock3'], sand: ['sandDeep', 'sandDark', '#a98a6a'], jungle: ['jRock', 'jRock2', '#9a9585'] };
  function rockInto(B, c, r, pal, rng, det, moss) {
    const sy = 0.75 + rng() * 0.35, c0 = C(pick(rng, pal)), light = mixc(c0, [1, 0.96, 0.9], 0.18), dark = mixc(c0, [0.25, 0.15, 0.2], 0.2), mc = C('jMoss');
    RM.blob(B, [c[0], r * sy * 0.8, c[2]], [r, r * sy, r * (0.85 + rng() * 0.3)], d => moss && d[1] > 0.55 ? mc : d[1] > 0.45 ? light : d[1] < -0.2 ? dark : c0, rng, { detail: det, jitter: 0.45, flat: 0.6 });
  }
  RM.def('rock', { name: 'صخرة', nameEn: 'Rock', group: 'land',
    schema: [
      { key: 'size', label: 'المقاس', min: 0.3, max: 4, step: 0.1, def: 1.4, unit: 'م' },
      RM.color('kind', 'النوع', 'pair', [['single', 'صخرة'], ['pair', 'صخرتان'], ['cluster', 'مجموعة']]),
      RM.color('tone', 'اللون', 'mauve', [['mauve', 'وردي بنفسجي'], ['sand', 'رملي'], ['jungle', 'رمادي بطحالب']])
    ],
    presets: { 'مجموعة': { kind: 'cluster' }, 'صخرة أدغال': { tone: 'jungle', kind: 'single' } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), B = P('stone'), r = p.size / 2, det = q === 'high' ? 1 : 0, pal = ROCK[p.tone] || ROCK.mauve, moss = p.tone === 'jungle';
      rockInto(B, [0, 0, 0], r, pal, rng, det, moss);
      if (p.kind !== 'single') rockInto(B, [r * 1.25, 0, (rng() - 0.5) * r], r * 0.55, pal, rng, det, moss);
      if (p.kind === 'cluster') for (let i = 0; i < 4; i++) { const a = rng() * PI * 2, d = r * (1.2 + rng() * 0.6); rockInto(B, [cos(a) * d, 0, sin(a) * d], r * (0.18 + rng() * 0.3), pal, rng, 0, moss); }
      return RM.done('rock', P, { collider: { type: 'sphere', radius: r } });
    } });

  // ================= 4) شجيرة =================
  const BUSH = { sage: ['bush', 'bush2', 'bush3'], green: ['tuft', 'tuft3', 'grassLight'], jungle: ['jLeaf', 'jLeaf2', 'jLeaf3'] };
  RM.def('bush', { name: 'شجيرة', nameEn: 'Bush', group: 'land',
    schema: [
      { key: 'size', label: 'المقاس', min: 0.5, max: 2.5, step: 0.05, def: 1.2, unit: 'م' },
      RM.color('tone', 'اللون', 'sage', [['sage', 'أخضر رمادي'], ['green', 'أخضر'], ['jungle', 'أدغال']])
    ],
    presets: { 'خضراء': { tone: 'green' } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), Lf = P('leaves'), k = p.size / 1.2, pal = BUSH[p.tone] || BUSH.sage, det = q === 'low' ? 0 : 1, n = 3 + Math.floor(rng() * 3);
      for (let i = 0; i < n; i++) { const r = (0.38 + rng() * 0.32) * k, c0 = C(pal[i % 3]), c = [(rng() - 0.5) * 1.1 * k, r * 0.65, (rng() - 0.5) * 1.1 * k];
        RM.blob(Lf, c, r, d => d[1] > 0.4 ? mixc(c0, [1, 1, 0.9], 0.1) : d[1] < -0.3 ? mixc(c0, [0.2, 0.15, 0.2], 0.2) : c0, rng, { detail: det, jitter: 0.3, flat: 0.55, sway: 0.04 * k, phase: rng() * 6, flutter: 0.15 }); }
      return RM.done('bush', P, { collider: { type: 'sphere', radius: 0.6 * k } });
    } });

  // ================= 5) خصلة عشب =================
  const GRASS = { green: ['tuft', 'tuft2', 'tuft3'], dry: ['dryTuft', 'dryTuft2', 'dryDark'], desert: ['#b59a70', '#a98d68', '#c2a67a'], jungle: ['jLeaf', 'jLeaf2', 'fern'] };
  RM.def('grass', { name: 'خصلة عشب', nameEn: 'Grass tuft', group: 'land',
    schema: [
      RM.color('kind', 'النوع', 'green', [['green', 'أخضر'], ['dry', 'يابس'], ['desert', 'صحراوي'], ['jungle', 'أدغال']]),
      { key: 'blades', label: 'عدد النصال', min: 4, max: 30, step: 1, def: 12 },
      { key: 'height', label: 'الطول', min: 0.2, max: 1.4, step: 0.05, def: 0.6, unit: 'م' }
    ],
    presets: { 'يابس': { kind: 'dry', height: 0.45 }, 'طويل': { height: 1.1, blades: 20 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), G = P('grass'), pal = GRASS[p.kind] || GRASS.green, n = q === 'low' ? Math.ceil(p.blades * 0.6) : p.blades;
      for (let i = 0; i < n; i++) {
        const a = i / n * PI * 2 + rng() * 0.6, r0 = 0.04 + rng() * 0.06, hh = p.height * (0.6 + rng() * 0.5), out = 0.15 + rng() * 0.35 * p.height;
        RM.blade(G, [cos(a) * r0, 0, sin(a) * r0], [cos(a) * (r0 + out), hh, sin(a) * (r0 + out)], 0.05 + rng() * 0.03, AA.vary(C(pal[i % 3]), rng, 0.1), { sway: 0.06 * p.height + 0.02, phase: rng() * 6, flutter: 0.4 });
      }
      return RM.done('grass', P, { collider: { type: 'none' } });
    } });

  // ================= 6) ورد =================
  const FLW = { orange: ['flowerOrange'], white: ['flowerWhite'], pink: ['flowerPink'], yellow: ['flowerYellow'], mixed: ['flowerOrange', 'flowerWhite', 'flowerPink', 'flowerYellow'] };
  RM.def('flowers', { name: 'ورد بري', nameEn: 'Wild flowers', group: 'land',
    schema: [
      RM.color('color', 'اللون', 'orange', [['orange', 'برتقالي'], ['white', 'أبيض'], ['pink', 'وردي'], ['yellow', 'أصفر'], ['mixed', 'منوّع']]),
      { key: 'count', label: 'العدد', min: 3, max: 14, step: 1, def: 6 },
      { key: 'height', label: 'الطول', min: 0.15, max: 0.6, step: 0.05, def: 0.3, unit: 'م' }
    ],
    presets: { 'أبيض': { color: 'white' }, 'منوّع': { color: 'mixed', count: 10 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), G = P('grass'), F = P('flower'), stem = C('tuft'), pal = FLW[p.color] || FLW.orange;
      for (let i = 0; i < p.count; i++) {
        const a = rng() * PI * 2, d = Math.sqrt(rng()) * 0.35, x = cos(a) * d, z = sin(a) * d, hh = p.height * (0.7 + rng() * 0.5), ph = rng() * 6, top = [x + (rng() - 0.5) * 0.05, hh, z + (rng() - 0.5) * 0.05];
        RM.blade(G, [x, 0, z], top, 0.025, stem, { sway: 0.03, phase: ph });
        RM.blade(G, [x, 0, z], [x + cos(a + 1) * 0.12, hh * 0.35, z + sin(a + 1) * 0.12], 0.05, mixc(stem, [1, 1, 0.8], 0.1), { sway: 0.02, phase: ph });
        const fc = C(pick(rng, pal)), r = 0.045 + rng() * 0.025;
        LP.ico(F, top, [r, r * 0.6, r], 0, dd => dd[1] > 0.3 ? mixc(fc, [1, 1, 1], 0.12) : fc, { sway: 0.04, phase: ph });
        LP.ico(F, [top[0], top[1] + r * 0.45, top[2]], r * 0.35, 0, () => C(p.color === 'yellow' ? 'flowerOrange' : 'flowerYellow'), { sway: 0.04, phase: ph });
      }
      return RM.done('flowers', P, { collider: { type: 'none' } });
    } });

  // ================= 7) شبّة نار =================
  RM.def('campfire', { name: 'شبّة نار', nameEn: 'Campfire', group: 'camp',
    schema: [
      { key: 'size', label: 'الحجم', min: 0.6, max: 2, step: 0.05, def: 1, pct: true },
      { key: 'lit', label: 'مشتعلة', type: 'bool', def: true },
      { key: 'logs', label: 'الحطب', min: 5, max: 12, step: 1, def: 8 },
      { key: 'stones', label: 'حجارة حولها', type: 'bool', def: true }
    ],
    presets: { 'مطفية': { lit: false }, 'كبيرة': { size: 1.6, logs: 11 } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), k = p.size, W = P('wood'), S = P('stone'), n = RM.sides(q, 6);
      // رماد
      const ash = C('ash'); LP.prism(S, [0, 0, 0], [0, 0.02 * k, 0], 0.6 * k, 0.55 * k, 10, (e, i) => i % 2 ? ash : mixc(ash, [0.3, 0.25, 0.25], 0.15));
      // حطب على شكل خيمة
      const lt = ['log', 'log2', 'log3'], apex = [0, 0.8 * k, 0];
      for (let i = 0; i < p.logs; i++) {
        const a = i / p.logs * PI * 2 + rng() * 0.3, base = [cos(a) * 0.5 * k, 0.04 * k, sin(a) * 0.5 * k], tip = V.add(apex, [(rng() - 0.5) * 0.15 * k, (rng() - 0.3) * 0.12 * k, (rng() - 0.5) * 0.15 * k]);
        const c0 = C(lt[i % 3]), burnt = mixc(c0, [0.1, 0.07, 0.06], p.lit ? 0.6 : 0.4), mid = V.add(V.scale(base, 0.45), V.scale(tip, 0.55));
        LP.prism(W, base, mid, 0.065 * k, 0.055 * k, n, c0); LP.prism(W, mid, tip, 0.055 * k, 0.04 * k, n, burnt);
      }
      if (p.stones) for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2 + rng() * 0.15, r = (0.09 + rng() * 0.05) * k;
        RM.blob(S, [cos(a) * 0.72 * k, r * 0.6, sin(a) * 0.72 * k], [r * 1.2, r * 0.8, r], d => d[1] > 0.4 ? mixc(C('stone'), C('rock'), 0.35) : mixc(C('stone2'), C('rock3'), 0.45), rng, { detail: 0, jitter: 0.3 }); }
      if (p.lit) {
        // ألسنة اللهب: مخاريط تتمايل وترفرف مع الريح (العارض يحركها)
        const Fl = P('flame'), fc = ['flame', 'flame2', 'flame3', 'flame4'];
        for (let i = 0; i < 7; i++) { const a = rng() * PI * 2, d = rng() * 0.18 * k, b = [cos(a) * d, 0.08 * k, sin(a) * d], hh = (0.55 + rng() * 0.35) * k * (i < 3 ? 1.2 : 0.75);
          LP.prism(Fl, b, [b[0] * 0.6, b[1] + hh, b[2] * 0.6], (0.2 + rng() * 0.09) * k, 0.002, 5, C(fc[i % 4]), { sway: pt => 0.06 * Math.max(0, pt[1] / k - 0.15), phase: rng() * 6 }); }
        const E = P('ember'); for (let i = 0; i < 10; i++) { const a = rng() * PI * 2, d = (0.15 + rng() * 0.3) * k; LP.ico(E, [cos(a) * d, 0.03 * k, sin(a) * d], 0.03 * k, 0, () => C(i % 2 ? 'ember' : 'flame')); }
      }
      const meta = { collider: { type: 'cylinder', radius: 0.8 * k, height: 0.5 * k } };
      if (p.lit) meta.light = { at: [0, 0.55 * k, 0], color: [1, 0.55, 0.2], intensity: 2.2, distance: 7 * k, flicker: true };
      return RM.done('campfire', P, meta);
    } });

  // ================= 8) صندوق خشب =================
  RM.def('crate', { name: 'صندوق خشب', nameEn: 'Wooden crate', group: 'camp',
    schema: [
      { key: 'size', label: 'المقاس', min: 0.3, max: 1.2, step: 0.05, def: 0.6, unit: 'م' },
      RM.color('kind', 'الترتيب', 'single', [['single', 'صندوق'], ['stack', 'كومة']])
    ],
    presets: { 'كومة': { kind: 'stack' } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), W = P('wood'), s = p.size, c0 = C('crate'), c1 = C('crate2');
      const crate = (at, rot) => {
        AA.box(W, [0, s / 2, 0], [s, s * 0.9, s], c0, 1, { at, rot });
        // ألواح بارزة: إطار وقطر على كل جهة
        for (const sd of [1, -1]) { for (const [o, w] of [[s / 2 - s * 0.05, s * 0.1], [-(s / 2 - s * 0.05), s * 0.1]]) { AA.box(W, [sd * (s / 2 + 0.006), s / 2, o], [0.014, s * 0.9, w], c1, 1, { at, rot }); AA.box(W, [o, s / 2, sd * (s / 2 + 0.006)], [w, s * 0.9, 0.014], c1, 1, { at, rot }); }
          AA.box(W, [sd * (s / 2 + 0.006), s / 2, 0], [0.014, s * 0.1, s * 1.15], c1, 1, { at, rot }, 0); }
        AA.box(W, [0, s * 0.905, 0], [s * 1.02, 0.02, s * 1.02], mixc(c0, [1, 1, 1], 0.08), 1, { at, rot });
      };
      crate([0, 0, 0], rng() * 0.3);
      if (p.kind === 'stack') { crate([s * 1.12, 0, s * 0.15], -0.2 + rng() * 0.2); crate([s * 0.5, s * 0.92, s * 0.05], 0.3 + rng() * 0.3); }
      return RM.done('crate', P, { collider: { type: 'box', size: [s, s, s], center: [0, s / 2, 0] } });
    } });

  // ================= 9) ركيزة وقدر =================
  RM.def('tripod', { name: 'ركيزة وقدر', nameEn: 'Tripod and pot', group: 'camp',
    schema: [
      { key: 'height', label: 'الارتفاع', min: 1.1, max: 2.4, step: 0.05, def: 1.6, unit: 'م' },
      { key: 'pot', label: 'القدر', type: 'bool', def: true }
    ],
    presets: { 'بدون قدر': { pot: false } },
    generate: (p, q) => {
      const P = RM.parts(), W = P('wood'), M = P('metal'), H = p.height, n = RM.sides(q, 6), apex = [0, H, 0], wood = C('wood');
      for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + 0.3, foot = [cos(a) * 0.6 * H / 1.6, 0, sin(a) * 0.6 * H / 1.6]; LP.prism(W, foot, V.add(apex, V.scale(V.norm(V.sub(apex, foot)), 0.12)), 0.035, 0.028, 5, wood); }
      LP.prism(W, [0, H - 0.04, 0], [0, H + 0.04, 0], 0.06, 0.06, 6, C('rope'));
      if (p.pot) {
        const py = H * 0.38; LP.prism(M, [0, H - 0.02, 0], [0, py + 0.33, 0], 0.008, 0.008, 4, C('iron'));
        const iron = C('iron'), rim = mixc(iron, [1, 1, 1], 0.15);
        RM.lathe(M, [0, py, 0], [[0.02, 0], [0.16, 0.03], [0.22, 0.12], [0.21, 0.22], [0.18, 0.26], [0.2, 0.28]], RM.sides(q, 8), i => i === 4 ? rim : i % 2 ? iron : mixc(iron, [0, 0, 0], 0.15));
        for (const s of [1, -1]) LP.prism(M, [s * 0.19, py + 0.27, 0], [s * 0.05, py + 0.33, 0], 0.008, 0.008, 4, iron);
      }
      return RM.done('tripod', P, { collider: { type: 'cylinder', radius: 0.5, height: H } });
    } });

  // ================= 10) دلّة =================
  const DALLAH = { brass: '#c9a24a', copper: '#b8714a', silver: '#c9c4bb' };
  RM.def('dallah', { name: 'دلّة', nameEn: 'Dallah (coffee pot)', group: 'camp',
    schema: [
      { key: 'height', label: 'الارتفاع', min: 0.15, max: 0.6, step: 0.01, def: 0.32, unit: 'م' },
      RM.color('metal', 'المعدن', 'brass', [['brass', 'نحاس أصفر'], ['copper', 'نحاس أحمر'], ['silver', 'فضي']])
    ],
    presets: { 'فضية': { metal: 'silver' } },
    generate: (p, q) => {
      const P = RM.parts(), M = P('brass'), k = p.height / 0.32, n = RM.sides(q, 10), c0 = AA.hex(DALLAH[p.metal] || DALLAH.brass), hi = mixc(c0, [1, 1, 0.9], 0.2), lo = mixc(c0, [0.2, 0.1, 0.05], 0.25);
      const prof = [[0.075, 0], [0.085, 0.01], [0.07, 0.05], [0.09, 0.09], [0.088, 0.12], [0.055, 0.15], [0.035, 0.18], [0.04, 0.2], [0.06, 0.22], [0.045, 0.255], [0.02, 0.28], [0.012, 0.3], [0.018, 0.31], [0.001, 0.325]].map(([r, y]) => [r * k, y * k]);
      RM.lathe(M, [0, 0, 0], prof, n, i => i === 3 || i === 8 ? hi : i % 3 === 0 ? lo : c0);
      // المنقار: قوس طويل يطلع للأعلى والأمام
      const sp = [[0, 0.09, 0.075], [0, 0.15, 0.12], [0, 0.22, 0.15], [0, 0.27, 0.19], [0, 0.285, 0.23]].map(v => V.scale(v, k));
      for (let i = 0; i < sp.length - 1; i++) LP.prism(M, sp[i], sp[i + 1], lerp(0.022, 0.008, i / 4) * k, lerp(0.022, 0.008, (i + 1) / 4) * k, 5, i % 2 ? c0 : hi, { noCaps: i > 0 && i < sp.length - 2 });
      // المقبض في الخلف
      const hd = [[0, 0.21, -0.05], [0, 0.22, -0.11], [0, 0.17, -0.13], [0, 0.11, -0.12], [0, 0.07, -0.09]].map(v => V.scale(v, k));
      for (let i = 0; i < hd.length - 1; i++) LP.prism(M, hd[i], hd[i + 1], 0.007 * k, 0.007 * k, 4, lo);
      return RM.done('dallah', P, { collider: { type: 'cylinder', radius: 0.09 * k, height: 0.33 * k } });
    } });

  // ================= 11) عمود خيمة بعلم =================
  const FLAG = { red: '#c8664a', green: '#6f8f50', white: '#efe6d6', blue: '#5a7a9a' };
  RM.def('tent_pole', { name: 'عمود بعلم', nameEn: 'Pole with pennant', group: 'camp',
    schema: [
      { key: 'height', label: 'الطول', min: 1.5, max: 5, step: 0.1, def: 3.2, unit: 'م' },
      RM.color('flag', 'لون العلم', 'red', [['red', 'أحمر'], ['green', 'أخضر'], ['white', 'أبيض'], ['blue', 'أزرق']])
    ],
    presets: { 'علم أخضر': { flag: 'green' } },
    generate: (p, q) => {
      const P = RM.parts(), rng = AA.rng(p.seed), W = P('wood'), Cl = P('cloth'), H = p.height, wood = C('wood'), fc = AA.hex(FLAG[p.flag] || FLAG.red);
      LP.prism(W, [0, 0, 0], [0, H, 0], 0.045, 0.035, RM.sides(q, 6), wood);
      LP.ico(W, [0, H + 0.03, 0], 0.05, 0, () => C('brass'));
      // علم مثلث مقسوم لشرائح ترفرف (الرفرفة تزيد بعيداً عن العمود)
      const L = 0.9, top = H - 0.08, bot = H - 0.55, seg = 4, ph = rng() * 6;
      for (let i = 0; i < seg; i++) {
        const t0 = i / seg, t1 = (i + 1) / seg, x0 = t0 * L, x1 = t1 * L, m = (top + bot) / 2, h0 = (top - bot) / 2 * (1 - t0), h1 = (top - bot) / 2 * (1 - t1);
        const col = i % 2 ? fc : mixc(fc, [1, 1, 1], 0.12), v = (x, y) => Cl.v([0.04 + x, y, 0], col, 0.05 * x, ph, 0.8 * x);
        const a = v(x0, m + h0), b = v(x0, m - h0), c = v(x1, m - h1), d = v(x1, m + h1); Cl.t(a, b, c); Cl.t(a, c, d);
      }
      return RM.done('tent_pole', P, { collider: { type: 'cylinder', radius: 0.05, height: H } });
    } });
})(typeof window !== 'undefined' ? window : globalThis);

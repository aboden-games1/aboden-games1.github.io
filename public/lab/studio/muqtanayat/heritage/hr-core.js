// Aboden Assets — heritage/hr-core.js — مقتنيات وأدوات سعودية تراثية (الأسلوب الواقعي مثل majlis/)
// أدوات القهوة والضيافة، المطبخ وحفظ الطعام، الإضاءة والطبخ بالكيروسين، الجلود والماء، الصناديق، البادية والإبل، ومقتنيات الرجال والبيت القديمة.
// كل أصل اسمه hr_X. المحاور: الأمام +Z، Y للأعلى، المتر بمقاسات حقيقية. الأجسام الدورانية بـ AA.lathe والأنابيب بـ AA.loft.
// المراجع في docs/heritage-research.md.
(function (g) {
  'use strict';
  const AA = g.AA, V = AA.v;
  const HR = AA.hr = {};
  HR.SIDES = { high: 32, med: 20, low: 10 };
  HR.FINISH = {
    brass: { c: [0.82, 0.62, 0.28], m: 0.6, r: 0.3 }, copper: { c: [0.76, 0.43, 0.27], m: 0.55, r: 0.33 }, silver: { c: [0.84, 0.84, 0.82], m: 0.65, r: 0.26 },
    iron: { c: [0.24, 0.23, 0.22], m: 0.5, r: 0.55 }, tin: { c: [0.66, 0.67, 0.66], m: 0.55, r: 0.38 }, enamel: { c: [0.9, 0.9, 0.86], m: 0.05, r: 0.25 }
  };
  HR.finishOpt = (def, list) => ({ key: 'finish', label: 'المعدن', type: 'enum', options: (list || ['brass', 'copper', 'silver']).map(k => [k, { brass: 'نحاس أصفر', copper: 'نحاس أحمر', silver: 'فضة', iron: 'حديد', tin: 'صفيح', enamel: 'مطلي' }[k]]), def: def || 'brass' });
  const NAMES = ['metal', 'metal2', 'iron', 'wood', 'woodDark', 'palm', 'palmDye', 'leather', 'clay', 'stone', 'glass', 'flame', 'ember', 'cloth', 'sadu', 'wool', 'rope', 'dark', 'bakelite', 'porcelain', 'mesh', 'goods', 'blade', 'gold'];
  HR.kit = () => { const k = {}; for (const n of NAMES) k[n] = new AA.Builder(); return k; };
  HR.def = (id, o) => { AA.assets['hr_' + id] = Object.assign({ id: 'hr_' + id, category: 'heritage', schema: [], presets: {} }, o, { id: 'hr_' + id }); };
  HR.GROUPS = { coffee: 'القهوة والضيافة', kitchen: 'المطبخ وحفظ الطعام', light: 'الإضاءة والكيروسين', leather: 'الجلود والماء', storage: 'الصناديق', badia: 'البادية والإبل', personal: 'مقتنيات الرجال والبيت' };
  // نقل نقاط بُنيت عند الأصل إلى مكانها
  HR.place = (B, n0, at, rot, s) => { for (let i = n0; i < B.vertexCount; i++) { const p = AA.xform(V.scale([B.pos[i * 3], B.pos[i * 3 + 1], B.pos[i * 3 + 2]], s || 1), { at, rot: rot || 0 }); B.pos[i * 3] = p[0]; B.pos[i * 3 + 1] = p[1]; B.pos[i * 3 + 2] = p[2]; } };
  // أنبوب بسيط بين نقاط (حلقة/مقبض/سلك)
  HR.wire = (B, pts, r, col, sides) => AA.loft(B, { path: pts, sides: sides || 6, radius: () => r, color: () => col || [1, 1, 1] });
  // حلقة دائرية (torus) حول محور Y
  HR.ring = (B, c, R, r, col, n, axis) => { const pts = []; const N = n || 18; for (let k = 0; k <= N; k++) { const a = k / N * Math.PI * 2; pts.push(axis === 'x' ? [c[0], c[1] + Math.cos(a) * R, c[2] + Math.sin(a) * R] : axis === 'z' ? [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R, c[2]] : [c[0] + Math.cos(a) * R, c[1], c[2] + Math.sin(a) * R]); } return HR.wire(B, pts, r, col, 6); };
  // قرص/أسطوانة بين نقطتين بغطاءين (عبر lathe محلي)
  HR.cyl = (B, a, b, r0, r1, col, sides) => {
    const d = V.sub(b, a), L = V.len(d); if (L < 1e-6) return;
    const n0 = B.vertexCount; AA.lathe(B, [[0, 0], [0, r0], [L, r1], [L, 0]], { sides: sides || 12, color: () => col || [1, 1, 1] });
    const y = V.norm(d), [u, w] = AA.basis(y);
    for (let i = n0; i < B.vertexCount; i++) { const x = B.pos[i * 3], yy = B.pos[i * 3 + 1], z = B.pos[i * 3 + 2]; const p = V.add(a, V.add(V.add(V.scale(u, x), V.scale(y, yy)), V.scale(w, z))); B.pos[i * 3] = p[0]; B.pos[i * 3 + 1] = p[1]; B.pos[i * 3 + 2] = p[2]; }
  };
  // لوح مسطح من مضلع محدب/نجمي حول مركزه (outline بنقاط [x,z]) بسماكة t عند الارتفاع y — للألواح والأغطية
  HR.slab = (B, outline, y, t, col, c) => {
    const n = outline.length, cc = c || outline.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]), C = col || [1, 1, 1];
    for (const [yy, up] of [[y + t, true], [y, false]]) { const m = B.v([cc[0], yy, cc[1]], C, 0, 0, 0, [0.5, 0.5]), r = outline.map(p => B.v([p[0], yy, p[1]], C, 0, 0, 0, [p[0] * 3, p[1] * 3])); for (let k = 0; k < n; k++) up ? B.t(m, r[(k + 1) % n], r[k]) : B.t(m, r[k], r[(k + 1) % n]); }
    for (let k = 0; k < n; k++) { const a = outline[k], b = outline[(k + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 3, s = C.map(x => x * 0.9); const i0 = B.v([a[0], y, a[1]], s, 0, 0, 0, [0, 0]), i1 = B.v([b[0], y, b[1]], s, 0, 0, 0, [L, 0]), i2 = B.v([b[0], y + t, b[1]], s, 0, 0, 0, [L, t * 3]), i3 = B.v([a[0], y + t, a[1]], s, 0, 0, 0, [0, t * 3]); B.t(i0, i2, i1); B.t(i0, i3, i2); }
  };
  HR.done = function (id, P, meta, o) {
    o = o || {};
    if (meta.height == null) { let top = 0, rad = 0; for (const k in P) { const B = P[k]; for (let i = 0; i < B.pos.length; i += 3) { top = Math.max(top, B.pos[i + 1]); rad = Math.max(rad, Math.hypot(B.pos[i], B.pos[i + 2])); } } meta.height = top; if (meta.radius == null) meta.radius = rad; }
    if (meta.lift) { for (const k in P) { const B = P[k]; for (let i = 1; i < B.pos.length; i += 3) B.pos[i] += meta.lift; } meta.height = (meta.height || 0) + meta.lift; delete meta.lift; }
    const F = HR.FINISH[o.finish || 'brass'] || HR.FINISH.brass, F2 = HR.FINISH[o.finish2 || 'iron'];
    return AA.finalize('hr_' + id, {
      metal: { builder: P.metal, material: { kind: 'metal', roughness: F.r, metalness: F.m, color: F.c } },
      metal2: { builder: P.metal2, material: { kind: 'metal', roughness: F2.r, metalness: F2.m, color: F2.c } },
      iron: { builder: P.iron, material: { kind: 'metal', roughness: 0.6, metalness: 0.45, color: [0.2, 0.19, 0.18] } },
      gold: { builder: P.gold, material: { kind: 'metal', roughness: 0.25, metalness: 0.7, color: [0.92, 0.72, 0.32] } },
      blade: { builder: P.blade, material: { kind: 'metal', roughness: 0.2, metalness: 0.75, color: [0.78, 0.8, 0.82] } },
      wood: { builder: P.wood, material: { kind: 'wood', texture: 'wood', roughness: 0.72 } },
      woodDark: { builder: P.woodDark, material: { kind: 'wood', texture: 'wood', roughness: 0.8, color: [0.5, 0.38, 0.28] } },
      palm: { builder: P.palm, material: { kind: 'cloth', texture: 'weave', roughness: 0.95, color: [0.92, 0.8, 0.58], doubleSided: true } },
      palmDye: { builder: P.palmDye, material: { kind: 'cloth', texture: 'weave', roughness: 0.95, doubleSided: true } },
      leather: { builder: P.leather, material: { kind: 'leather', texture: 'canvas', roughness: 0.62, color: [0.55, 0.38, 0.24] } },
      clay: { builder: P.clay, material: { kind: 'clay', texture: 'clay', roughness: 0.92 } },
      stone: { builder: P.stone, material: { kind: 'stone', texture: 'sandstone', roughness: 0.95, color: [0.62, 0.6, 0.57] } },
      cloth: { builder: P.cloth, material: { kind: 'cloth', texture: 'cloth', roughness: 0.9 } },
      sadu: { builder: P.sadu, material: { kind: 'cloth', texture: 'sadu', roughness: 0.95 } },
      wool: { builder: P.wool, material: { kind: 'cloth', texture: 'wool', roughness: 1 } },
      rope: { builder: P.rope, material: { kind: 'rope', texture: 'burlap', roughness: 1, color: [0.72, 0.6, 0.42] } },
      dark: { builder: P.dark, material: { kind: 'dark', roughness: 0.9, color: [0.08, 0.07, 0.06] } },
      bakelite: { builder: P.bakelite, material: { kind: 'plastic', roughness: 0.3, metalness: 0.05 } },
      porcelain: { builder: P.porcelain, material: { kind: 'porcelain', roughness: 0.22 } },
      mesh: { builder: P.mesh, material: { kind: 'metal', roughness: 0.6, metalness: 0.4, opacity: 0.6, doubleSided: true, color: [0.5, 0.48, 0.44] } },
      goods: { builder: P.goods, material: { kind: 'fruit', roughness: 0.55 } },
      ember: { builder: P.ember, material: { kind: 'flame', roughness: 0.9, emissive: [1, 0.32, 0.06], glow: 1.4 } },
      flame: { builder: P.flame, material: { kind: 'flame', roughness: 1, emissive: [1, 0.55, 0.15], glow: 1.6, doubleSided: true } },
      glass: { builder: P.glass, material: { kind: 'glass', roughness: 0.08, opacity: 0.3, doubleSided: true, color: [0.95, 0.97, 1] } }
    }, Object.assign({ stiffness: 0 }, meta));
  };
  // لهب صغير (سراج، فنر)
  HR.flameInto = (P, c, h, w) => { AA.lathe(P.flame, [[0, 0], [0.002, w * 0.6], [h * 0.35, w], [h * 0.75, w * 0.55], [h, 0]], { at: c, sides: 8, color: y => (y < h * 0.25 ? [0.5, 0.65, 1] : [1, 1, 1]) }); };
  // حبات (قهوة، هيل، تمر) مبعثرة داخل دائرة
  HR.beans = (P, c, R, n, col, rng, size, h) => { for (let k = 0; k < n; k++) { const a = rng() * 6.283, d = Math.sqrt(rng()) * R, p = [c[0] + Math.cos(a) * d, c[1] + (h || 0) * (1 - d / R) + rng() * 0.004, c[2] + Math.sin(a) * d], an = V.norm([Math.cos(rng() * 6), 0.3, Math.sin(rng() * 6)]), [u, w] = AA.basis(an), cc = AA.vary(AA.hex(col), rng, 0.25); AA.blob(P.goods, p, V.scale(u, size), V.scale(an, size * 0.7), V.scale(w, size * 1.3), () => cc, 0, 0, 0, rng, 0.05, true); } };
})(typeof window !== 'undefined' ? window : globalThis);

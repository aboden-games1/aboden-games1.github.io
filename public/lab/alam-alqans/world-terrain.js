// رملة ومرج — عالم القنص · الأرض
// عالم 720×720 م: المخيم في الوسط على طرف مرج، النفود شمالاً، السهل الحصوي شرقاً، الجبال الجرانيتية غرباً،
// الوادي بالسمر والسدر والمورد جنوباً، ووادي الأدغال (السفاري) في الجنوب الشرقي.
// الشمال = −Z. كل شيء محسوب من شبكة ارتفاعات وأوزان بيئات (تُحسب مرة)، والألوان ترسم بنفس أسلوب AA.ramla.land.
(function (g) {
  'use strict';
  const AA = g.AA, sm = AA.smooth, lerp = AA.lerp;
  // ضوضاء سريعة بجدول ثابت (أسرع بكثير من التجزئة في كل نداء — مهمة لزمن التحميل على الجوال)
  const TBL = new Float32Array(65536); { const r = AA.rng(1907); for (let i = 0; i < 65536; i++) TBL[i] = r(); }
  function vn(x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const o = (s | 0) * 97, x0 = (xi + o) & 255, x1 = (x0 + 1) & 255, y0 = ((yi + o * 3) & 255) << 8, y1 = (y0 + 256) & 65535;
    const a = TBL[y0 + x0], b = TBL[y0 + x1], c = TBL[y1 + x0], d = TBL[y1 + x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, o, s) { let t = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < (o || 3); i++) { t += vn(x * f, y * f, s + i) * a; n += a; a *= 0.5; f *= 2.03; } return t / n; }
  const WT = g.WT = {};
  const W = WT.SIZE = 720, HALF = W / 2;
  WT.CAMP = { x: 0, z: 0 };
  WT.WATERHOLE = { x: -18, z: 178, r: 26 };
  WT.JUNGLE = { x: 228, z: 218, r: 118 };
  WT.RIVER = [[120, 345], [165, 285], [205, 245], [250, 215], [300, 190], [370, 175]];
  WT.WATER_HOLE_Y = 1.15; WT.RIVER_Y = 1.0;
  WT.BIOMES = [
    { id: 'camp', name: 'المخيم', x: 0, z: 0 }, { id: 'nafud', name: 'النفود', x: 0, z: -230 },
    { id: 'plain', name: 'السهل الحصوي', x: 230, z: -20 }, { id: 'jebel', name: 'الجبال', x: -235, z: -10 },
    { id: 'wadi', name: 'الوادي والمورد', x: -20, z: 205 }, { id: 'jungle', name: 'الأدغال', x: 235, z: 225 }
  ];
  const S = 7; // بذرة العالم

  function segDist(x, z, a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }
  function riverD(x, z) { let d = 1e9; for (let i = 0; i < WT.RIVER.length - 1; i++) d = Math.min(d, segDist(x, z, WT.RIVER[i], WT.RIVER[i + 1])); return d - 6 - (vn(x * 0.06, z * 0.06, S + 9) - 0.5) * 5; }
  const wadiX = z => -18 + Math.sin(z * 0.018) * 26 + Math.sin(z * 0.047 + 1) * 8;

  // أوزان البيئات (0..1) في نقطة
  function fields(x, z) {
    const wx = (fbm(x * 0.006, z * 0.006, 2, S) - 0.5) * 70, wz = (fbm(x * 0.006 + 9, z * 0.006, 2, S + 1) - 0.5) * 70;
    const X = x + wx, Z = z + wz;
    const jd = Math.hypot(x - WT.JUNGLE.x, z - WT.JUNGLE.z);
    const j = 1 - sm(WT.JUNGLE.r * 0.72, WT.JUNGLE.r * 1.12, jd + (vn(x * 0.02, z * 0.02, S + 2) - 0.5) * 40);
    let w = sm(-70, -165, X), n = sm(-55, -150, Z), e = sm(65, 160, X), s = sm(60, 135, Z);
    w *= 1 - j; n *= (1 - w * 0.85); e *= (1 - n * 0.6) * (1 - j); s *= (1 - j) * (1 - w * 0.5);
    const md = Math.hypot(x - WT.CAMP.x, z - WT.CAMP.z) - 62 - (fbm(x * 0.03, z * 0.03, 3, S + 3) - 0.5) * 36 - vn(x * 0.5, z * 0.5, S + 4) * 2;
    const wd = Math.abs(x - wadiX(z)), ch = (1 - sm(5, 20, wd)) * sm(70, 110, z) * (1 - j);
    const hd = Math.hypot(x - WT.WATERHOLE.x, z - WT.WATERHOLE.z);
    return { n, e, w, s, j, md, ch, hd, rd: j > 0.05 ? riverD(x, z) : 99 };
  }
  function heightAt(x, z, f) {
    let h = fbm(x * 0.01, z * 0.01, 3, S + 5) * 6 + 2;
    // النفود: كثبان طولية حمراء
    const ridge = 1 - Math.abs(Math.sin((x * 0.55 + z) * 0.042 + fbm(x * 0.008, z * 0.008, 2, S + 6) * 6));
    h += f.n * (Math.pow(ridge, 1.7) * 10 + fbm(x * 0.03, z * 0.03, 2, S + 7) * 3);
    // الجبال: تضاريس حادة
    const rf = 1 - Math.abs(fbm(x * 0.011, z * 0.011, 4, S + 8) * 2 - 1);
    h += f.w * (Math.pow(rf, 2.2) * 62 + fbm(x * 0.05, z * 0.05, 2, S + 10) * 7 + 4);
    // الوادي: مجرى ومورد
    h -= f.ch * 3.2;
    const basin = 1 - sm(WT.WATERHOLE.r * 0.45, WT.WATERHOLE.r * 1.25, f.hd);
    h = lerp(h, WT.WATER_HOLE_Y - 1.4, basin);
    // الأدغال: تلال ونهر
    if (f.j > 0) {
      let jh = fbm(x * 0.02, z * 0.02, 3, S + 11) * 9 + 3;
      jh = lerp(WT.RIVER_Y - 1.5, jh, sm(-1, 9, f.rd));
      h = lerp(h, jh, f.j);
    }
    // المخيم مسطح
    const cd = Math.hypot(x - WT.CAMP.x, z - WT.CAMP.z);
    h = lerp(3.1, h, sm(14, 34, cd));
    // أطراف العالم ترتفع
    const edge = Math.max(Math.abs(x), Math.abs(z));
    h += sm(300, 360, edge) * 30;
    return h;
  }

  // ---------- البناء ----------
  // N: عدد خلايا الشبكة، TEX: دقة خامة الأرض
  WT.build = function (N) {
    const n1 = N + 1, H = new Float32Array(n1 * n1), F = { n: new Float32Array(n1 * n1), e: new Float32Array(n1 * n1), w: new Float32Array(n1 * n1), s: new Float32Array(n1 * n1), j: new Float32Array(n1 * n1), md: new Float32Array(n1 * n1), ch: new Float32Array(n1 * n1), hd: new Float32Array(n1 * n1), rd: new Float32Array(n1 * n1) };
    for (let jj = 0; jj < n1; jj++) for (let ii = 0; ii < n1; ii++) {
      const x = -HALF + ii * W / N, z = -HALF + jj * W / N, k = jj * n1 + ii, f = fields(x, z);
      for (const key in F) F[key][k] = f[key];
      H[k] = heightAt(x, z, f);
    }
    WT.N = N; WT.H = H; WT.F = F;
  };
  function samp(arr, x, z) {
    const N = WT.N, n1 = N + 1, fx = AA.clamp((x + HALF) / W * N, 0, N - 1e-4), fz = AA.clamp((z + HALF) / W * N, 0, N - 1e-4);
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * n1 + i;
    return (arr[k] * (1 - u) + arr[k + 1] * u) * (1 - v) + (arr[k + n1] * (1 - u) + arr[k + n1 + 1] * u) * v;
  }
  WT.h = (x, z) => samp(WT.H, x, z);
  WT.f = (key, x, z) => samp(WT.F[key], x, z);
  WT.slope = (x, z) => { const e = 2; return Math.hypot(WT.h(x + e, z) - WT.h(x - e, z), WT.h(x, z + e) - WT.h(x, z - e)) / (2 * e); };
  // البيئة الغالبة في نقطة
  WT.biome = function (x, z) {
    const j = WT.f('j', x, z), w = WT.f('w', x, z), n = WT.f('n', x, z), e = WT.f('e', x, z), s = WT.f('s', x, z), md = WT.f('md', x, z);
    if (j > 0.5) return WT.f('rd', x, z) < 0 ? 'river' : 'jungle';
    if (w > 0.5) return 'jebel';
    if (n > 0.5) return 'nafud';
    if (Math.hypot(x - WT.WATERHOLE.x, z - WT.WATERHOLE.z) < WT.WATERHOLE.r * 0.75) return 'water';
    if (s > 0.5) return 'wadi';
    if (e > 0.5) return 'plain';
    if (md < 0) return 'meadow';
    return 'steppe';
  };
  WT.inWater = (x, z) => { const b = WT.biome(x, z); return (b === 'water' && WT.h(x, z) < WT.WATER_HOLE_Y - 0.1) || (b === 'river' && WT.h(x, z) < WT.RIVER_Y - 0.1); };

  // ألوان الأرض المرسومة (درجات محدودة وحدود متعرجة)
  const C = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
  const P = {
    sand: C(0xd6ae80), sandL: C(0xe2bd8f), sandD: C(0xc29d73), sandDD: C(0xb48e68),
    red: C(0xd9985f), redL: C(0xe5ab72), redD: C(0xc68552), redDD: C(0xb27347),
    grav: C(0xc8ae88), gravL: C(0xd8c19c), gravD: C(0xa98f6e), pebble: C(0x8e7660),
    rock: C(0xa3887d), rockD: C(0x8b7067), rockL: C(0xb69a8c), scree: C(0xc3a585),
    grass: C(0x88a763), grassL: C(0x95b26d), grassD: C(0x7c9a59), dry: C(0xc9c48c), dryD: C(0xb8b47c),
    silt: C(0xc0a27a), wet: C(0x8fa868), wetD: C(0x7b9658), mud: C(0x8c7a5a), mudD: C(0x7a6a4c),
    jg: C(0x6f9a4e), jg2: C(0x7ea85a), jgD: C(0x5c8641), moss: C(0x86a95c), ash: C(0xa88a76)
  };
  WT.paintAt = function (x, z) {
    const jag = (vn(x * 0.45, z * 0.45, S + 20) - 0.5) * 0.28, j = WT.f('j', x, z) + jag;
    if (j > 0.5) {
      const rd = WT.f('rd', x, z);
      if (rd < 0.6) return P.mudD;
      if (rd < 2.2 + vn(x * 0.5, z * 0.5, S) * 1.6) return vn(x * 0.2, z * 0.2, S + 1) > 0.5 ? P.mudD : P.mud;
      const q = vn(x * 0.09, z * 0.09, S + 21) * 0.6 + vn(x * 0.25, z * 0.25, S + 22) * 0.4;
      return q > 0.63 ? P.jg2 : q < 0.36 ? P.jgD : (vn(x * 0.04 + 5, z * 0.12, S + 23) > 0.66 ? P.moss : P.jg);
    }
    const w = WT.f('w', x, z) + jag;
    if (w > 0.5) {
      const sl = WT.slope(x, z), q = vn(x * 0.3, z * 0.3, S + 24);
      if (sl > 0.75) return q > 0.55 ? P.rockD : P.rock;
      if (sl > 0.42) return q > 0.7 ? P.rockL : P.rock;
      return q > 0.72 ? P.rock : P.scree;
    }
    const hd = Math.hypot(x - WT.WATERHOLE.x, z - WT.WATERHOLE.z) - (vn(x * 0.3, z * 0.3, S + 25) - 0.5) * 6;
    if (hd < WT.WATERHOLE.r * 0.7) return P.mudD;
    if (hd < WT.WATERHOLE.r * 0.95) return P.mud;
    if (hd < WT.WATERHOLE.r * 1.7) return vn(x * 0.15, z * 0.15, S + 26) > 0.55 ? P.wetD : P.wet;
    const n = WT.f('n', x, z) + jag;
    if (n > 0.5) {
      const st = vn(x * 0.03 + vn(x * 0.01, z * 0.01, S + 27) * 3, z * 0.13, S + 28), t = vn(x * 0.06, z * 0.06, S + 29);
      return st > 0.66 ? P.redDD : st > 0.58 ? P.redD : (t < 0.33 ? P.redL : P.red);
    }
    const s = WT.f('s', x, z) + jag, ch = WT.f('ch', x, z) + jag * 0.5;
    if (s > 0.5) {
      if (ch > 0.45) return vn(x * 0.12, z * 0.12, S + 30) > 0.6 ? P.sandDD : P.silt;
      const t = vn(x * 0.07, z * 0.07, S + 31); return t > 0.66 ? P.sandD : t < 0.3 ? P.sandL : P.sand;
    }
    const e = WT.f('e', x, z) + jag;
    if (e > 0.5) {
      const pb = vn(x * 1.3, z * 1.3, S + 32), t = vn(x * 0.05, z * 0.05, S + 33);
      return pb > 0.74 ? P.pebble : pb < 0.18 ? P.gravL : (t > 0.64 ? P.gravD : P.grav);
    }
    const md = WT.f('md', x, z) + jag * 6;
    if (Math.hypot(x, z) < 4.2 + vn(x, z, S) * 1.5) return P.ash;
    if (md < 0) { const q = vn(x * 0.08, z * 0.08, S + 34); return q > 0.62 ? P.grassL : q < 0.36 ? P.grassD : P.grass; }
    if (md < 12 + vn(x * 0.2, z * 0.2, S + 35) * 6) return vn(x * 0.1, z * 0.1, S + 36) > 0.6 ? P.dryD : P.dry;
    const st = vn(x * 0.035 + vn(x * 0.01, z * 0.01, S + 37) * 3, z * 0.14, S + 38), t = vn(x * 0.06, z * 0.06, S + 39);
    return st > 0.66 ? P.sandDD : st > 0.58 ? P.sandD : (t < 0.33 ? P.sandL : P.sand);
  };
  // يرسم خامة الأرض على دفعات (yield بين الصفوف حتى تتحدث شاشة التحميل)
  WT.paint = async function (RES, onProgress) {
    const cv = document.createElement('canvas'); cv.width = cv.height = RES;
    const cx = cv.getContext('2d'), img = cx.createImageData(RES, RES), d = img.data;
    const step = Math.max(16, RES >> 4);
    for (let j0 = 0; j0 < RES; j0 += step) {
      for (let j = j0; j < Math.min(RES, j0 + step); j++) for (let i = 0; i < RES; i++) {
        const c = WT.paintAt((i + 0.5) / RES * W - HALF, (j + 0.5) / RES * W - HALF), k = (j * RES + i) * 4;
        d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
      }
      if (onProgress) onProgress(Math.min(1, (j0 + step) / RES));
      await new Promise(r => setTimeout(r, 0));
    }
    cx.putImageData(img, 0, 0);
    WT.canvas = cv;
    return cv;
  };
  WT.mesh = function (T, tex) {
    const N = WT.N, g2 = new T.PlaneGeometry(W, W, N, N); g2.rotateX(-Math.PI / 2);
    const pos = g2.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, WT.H[i]);
    g2.computeVertexNormals(); g2.computeBoundingSphere();
    const m = new T.Mesh(g2, new T.MeshLambertMaterial({ map: tex }));
    m.receiveShadow = true;
    return m;
  };
  // نقاط داخل بيئة معينة (للتوزيع) — ثابتة بالبذرة
  WT.scatter = function (seed, n, test, box, minGap) {
    const rng = AA.rng(seed), out = []; let t = 0; box = box || [-330, -330, 330, 330];
    while (out.length < n && t++ < n * 60) {
      const x = lerp(box[0], box[2], rng()), z = lerp(box[1], box[3], rng());
      if (!test(x, z, rng)) continue;
      if (minGap && out.some(p => (p[0] - x) ** 2 + (p[1] - z) ** 2 < minGap * minGap)) continue;
      out.push([x, z, rng() * Math.PI * 2, rng()]);
    }
    return out;
  };
  WT.wadiX = wadiX;
})(typeof window !== 'undefined' ? window : globalThis);

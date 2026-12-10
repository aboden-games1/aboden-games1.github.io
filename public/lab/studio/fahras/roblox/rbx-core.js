// Aboden Assets — roblox/rbx-core.js — حزمة روبلكس
// نفس أصول حزمة الأساسيات (kit/) بأسلوب روبلكس: كل أصل يتكوّن من قطع روبلكس الأصلية فقط
// (Block مكعب، Cylinder أسطوانة، Ball كرة، WedgePart إسفين، وكرة مطاوعة = Block + SpecialMesh Sphere)،
// ببلاستيك ناعم وتظليل ناعم. نفس القطع تُرسم في المعرض وتُصدَّر إلى Roblox Studio (rbx-export.js) فما تراه هو ما يصل.
// الطريقة: نشغّل مولّد أصل الحزمة نفسه، لكن بنّاءات الأجزاء "تسجّل" القطع بدل المثلثات:
//   صندوق → Block، منشور متساوي → Cylinder (أو Block لو كان مربعاً)، مخروط → أسطوانات متدرجة، كرة → Ball/كرة مطاوعة،
//   مثلث → إسفينان رقيقان، بثق مقطع → Block (مستطيل) أو Cylinder (دائرة) أو إسفينين لكل مثلث من المقطع (موشور دقيق).
// المحاور مثل الحزمة: الأمام = +Z، Y للأعلى، الوحدة المتر. عند التصدير: 1 م = 1/0.28 ستد، والأمام يصير -Z (LookVector في روبلكس).
(function (g) {
  'use strict';
  const AA = g.AA, LP = AA.lp, K = AA.kit, V = AA.v;
  const R = AA.rbx = { on: 0, q: 'med' };
  R.STUD = 1 / 0.28;   // ستد لكل متر
  R.THIN = 0.02;       // سماكة المثلثات المفردة (م)

  const { sub, add, dot, cross, len, norm } = V, sc = V.scale;
  const I3 = () => [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const ry = (v, o) => { if (!o || !o.rot) return v; const c = Math.cos(o.rot), s = Math.sin(o.rot); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };
  const at = (p, o) => (o ? AA.xform(p, o) : p);
  function frame(X, Y) { X = norm(X); Y = norm(sub(Y, sc(X, dot(Y, X)))); return [X, Y, cross(X, Y)]; }
  function perp(X) { const b = AA.basis(norm(X)); return frame(X, b[1]); }
  R.frame = frame;
  const colv = (c, a, b) => (typeof c === 'function' ? c(a, b) : c);
  function colOf(c) { const v = Array.isArray(c) ? c : (typeof c === 'string' ? AA.hex(c) : [0.8, 0.8, 0.8]); return [v[0], v[1], v[2]]; }
  function boneAt(B, c) { if (!B.skinFn) return -1; let bi = -1, bw = -1; for (const [i, x] of B.skinFn(c) || []) if (x > bw) { bw = x; bi = i; } return bi; }

  // بنّاء يسجّل القطع (ويقبل النقاط والمثلثات الخام أيضاً، فتتحول لاحقاً إلى أسافين)
  class RecBuilder extends AA.Builder { constructor() { super(); this.rec = true; this.parts = []; } }
  R.RecBuilder = RecBuilder;
  // قطعة: t نوعها، c مركزها، ax محاورها [X,Y,Z]، s مقاسها، col لونها، bone عظمتها (للشخصيات)
  function put(B, t, c, ax, s, col) {
    if (!(s[0] > 1e-5 && s[1] > 1e-5 && s[2] > 1e-5) || ![...c, ...s].every(Number.isFinite)) return;
    B.parts.push({ t, c: c.slice(), ax, s: s.slice(), col: colOf(col), bone: boneAt(B, c) });
  }
  R.put = put;

  // مثلث → إسفينان (الطريقة المعروفة في روبلكس). th = السماكة على متعامد المثلث، والمثلث في منتصفها
  function triWedges(B, a, b, c, th, col) {
    let ab = sub(b, a), ac = sub(c, a), bc = sub(c, b);
    const abd = dot(ab, ab), acd = dot(ac, ac), bcd = dot(bc, bc);
    if (abd > acd && abd > bcd) { const t = c; c = a; a = t; } else if (acd > bcd && acd > abd) { const t = a; a = b; b = t; }
    ab = sub(b, a); ac = sub(c, a); bc = sub(c, b);
    const n = cross(ac, ab); if (len(n) < 1e-10) return;
    const right = norm(n), up = norm(cross(bc, right)), back = norm(bc), h = Math.abs(dot(ab, up));
    const d1 = Math.abs(dot(ab, back)), d2 = Math.abs(dot(ac, back));
    if (d1 > 1e-5) put(B, 'wedge', sc(add(a, b), 0.5), [right, up, back], [th, h, d1], col);
    if (d2 > 1e-5) put(B, 'wedge', sc(add(a, c), 0.5), [sc(right, -1), up, sc(back, -1)], [th, h, d2], col);
  }
  R.triWedges = triWedges;
  function thinTri(B, a, b, c, col, want) {
    let n = cross(sub(b, a), sub(c, a)); if (len(n) < 1e-12) return; n = norm(n);
    if (want && dot(n, want) < 0) n = sc(n, -1);
    const off = sc(n, -R.THIN / 2); triWedges(B, add(a, off), add(b, off), add(c, off), R.THIN, col);
  }

  // ---------- اعتراض أدوات الرسم (فقط لما يكون البنّاء مسجّلاً) ----------
  const oBox = AA.box;
  AA.box = function (B, c, size, color, tile, o, rotZ) {
    if (!B || !B.rec) return oBox.apply(this, arguments);
    const cz = Math.cos(rotZ || 0), sz = Math.sin(rotZ || 0);
    put(B, 'block', at(c, o || {}), [ry([cz, sz, 0], o), ry([-sz, cz, 0], o), ry([0, 0, 1], o)], size, color);
  };

  // قطعة واحدة من منشور: مثلث → موشور إسفيني، مربع → Block، غير ذلك → Cylinder
  function prismPiece(B, a, b, r, sides, u, w, sx, col) {
    const d = sub(b, a), L = len(d), m = sc(add(a, b), 0.5);
    if (sides <= 3) {
      const ring = []; for (let k = 0; k < 3; k++) { const t = k / 3 * Math.PI * 2; ring.push(V.madd(V.madd(m, u, Math.cos(t) * r * sx), w, Math.sin(t) * r)); }
      triWedges(B, ring[0], ring[1], ring[2], L, col);
    } else if (sides === 4) {
      const e1 = sub(sc(w, r), sc(u, r * sx)), e2 = add(sc(w, r), sc(u, r * sx)); // ضلعا المربع
      const F = frame(d, e1); put(B, 'block', m, F, [L, len(e1), len(e2)], col);
    } else put(B, 'cyl', m, perp(d), [L, 2 * r * (1 + sx) / 2, 2 * r * (1 + sx) / 2], col);
  }
  const oPrism = LP.prism;
  LP.prism = function (B, a, b, r0, r1, sides, color, o) {
    if (!B || !B.rec) return oPrism.apply(this, arguments);
    o = o || {};
    const d = sub(b, a), L = len(d); if (L < 1e-6 || (r0 < 1e-5 && r1 < 1e-5)) return;
    const col = AA.mixc(colOf(colv(color, 0, 0)), colOf(colv(color, 1, 0)), 0.5);
    let [u, w] = AA.basis(norm(d));
    if (o.rot) { const c = Math.cos(o.rot), s = Math.sin(o.rot); const u2 = add(sc(u, c), sc(w, s)), w2 = add(sc(u, -s), sc(w, c)); u = u2; w = w2; }
    const sx = o.sx || 1, rm = Math.max(r0, r1), taper = Math.abs(r0 - r1) / rm;
    // المخروط في روبلكس: درجات (أسطوانات تصغر) بدل السطح المائل
    const n = taper < 0.2 || L < rm * 0.4 ? 1 : taper > 0.6 ? 3 : 2;
    for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = (k + 1) / n, tm = (t0 + t1) / 2, r = n === 1 ? (r0 + r1) / 2 : r0 + (r1 - r0) * tm;
      if (r > 1e-5) prismPiece(B, V.madd(a, d, t0), V.madd(a, d, t1), r, sides, u, w, sx, col);
    }
  };
  const oIco = LP.ico;
  LP.ico = function (B, c, r, detail, colorFn, o) {
    if (!B || !B.rec) return oIco.apply(this, arguments);
    const rr = Array.isArray(r) ? r : [r, r, r], uni = Math.abs(rr[0] - rr[1]) < 1e-4 && Math.abs(rr[1] - rr[2]) < 1e-4;
    put(B, uni ? 'ball' : 'ell', c, I3(), rr.map(x => 2 * x), colorFn(norm([0.25, 0.6, 0.75])));
  };
  const oBlob = AA.blob;
  AA.blob = function (B, c, ax, ay, az, colorFn) {
    if (!B || !B.rec) return oBlob.apply(this, arguments);
    put(B, 'ell', c, frame(ax, ay), [2 * len(ax), 2 * len(ay), 2 * len(az)], colorFn([0, 1, 0]));
  };
  const oTri = LP.tri;
  LP.tri = function (B, a, b, c, col, want) {
    if (!B || !B.rec) return oTri.apply(this, arguments);
    thinTri(B, a, b, c, col, want);
  };
  const oQuad = K.quad;
  K.quad = function (B, a, b, c, d, col, want, o) {
    if (!B || !B.rec) return oQuad.apply(this, arguments);
    const A = at(a, o), Bp = at(b, o), C = at(c, o), D = at(d, o), e1 = sub(Bp, A), e2 = sub(D, A), l1 = len(e1), l2 = len(e2);
    if (l1 > 1e-6 && l2 > 1e-6 && len(sub(C, add(A, add(e1, e2)))) < 1e-4 * (l1 + l2) && Math.abs(dot(e1, e2)) < 1e-3 * l1 * l2) {
      let n = norm(cross(e1, e2)); const W = want ? ry(want, o) : null; if (W && dot(n, W) < 0) n = sc(n, -1);
      put(B, 'block', add(sc(add(A, C), 0.5), sc(n, -R.THIN / 2)), frame(e1, e2), [l1, l2, R.THIN], K.c(col));
    } else return oQuad.apply(this, arguments);
  };
  const oDome = K.dome; // القبة في روبلكس: كرة مطاوعة نصفها السفلي داخل القاعدة
  K.dome = function (B, c, r, h, rings, n, col) { if (!B || !B.rec) return oDome.apply(this, arguments); put(B, 'ell', c, I3(), [2 * r, 2 * h, 2 * r], K.c(col)); };
  const oExt = K.extrude;
  K.extrude = function (B, prof, axis, a0, a1, col, o) {
    if (!B || !B.rec) return oExt.apply(this, arguments);
    const L = Math.abs(a1 - a0); if (L < 1e-6 || prof.length < 3) return;
    const tm = (a0 + a1) / 2, P3 = (pt, t) => (axis === 'x' ? [t, pt[1], pt[0]] : axis === 'z' ? [pt[0], pt[1], t] : [pt[0], t, pt[1]]);
    const U = axis === 'x' ? [0, 0, 1] : [1, 0, 0], Vv = axis === 'y' ? [0, 0, 1] : [0, 1, 0], AX = axis === 'x' ? [1, 0, 0] : axis === 'z' ? [0, 0, 1] : [0, 1, 0];
    let area = 0, cx = 0, cy = 0, mn = [Infinity, Infinity], mx = [-Infinity, -Infinity];
    prof.forEach((p, i) => { const q = prof[(i + 1) % prof.length]; area += p[0] * q[1] - q[0] * p[1]; cx += p[0]; cy += p[1]; for (const j of [0, 1]) { mn[j] = Math.min(mn[j], p[j]); mx[j] = Math.max(mx[j], p[j]); } });
    area = Math.abs(area) / 2; cx /= prof.length; cy /= prof.length;
    const bw = mx[0] - mn[0], bh = mx[1] - mn[1];
    // لون القطعة: لون الغطاء لو كان البثق قصيراً (أرضية، لوحة)، وإلا لون الجوانب
    const pick = x => (typeof x === 'function' ? x(0) : x);
    const side = col && typeof col === 'object' && !Array.isArray(col) ? (col.side || col.cap) : col, cap = col && typeof col === 'object' && !Array.isArray(col) ? (col.cap || col.side) : col;
    const C = K.c(pick(L < Math.sqrt(area) ? cap : side) || 'grey');
    const dirs = [ry(U, o), ry(Vv, o), ry(AX, o)];
    if (area > 0.9 * bw * bh) { put(B, 'block', at(P3([(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2], tm), o), frame(dirs[0], dirs[1]), [bw, bh, L], C); return; }
    const ds = prof.map(p => Math.hypot(p[0] - cx, p[1] - cy)), dm = ds.reduce((s, x) => s + x, 0) / ds.length;
    if (prof.length >= 8 && ds.every(x => Math.abs(x - dm) < 0.06 * dm)) { put(B, 'cyl', at(P3([cx, cy], tm), o), perp(dirs[2]), [L, 2 * dm, 2 * dm], C); return; }
    const { tris } = K.earclip(prof);
    for (const [i, j, k] of tris) triWedges(B, at(P3(prof[i], tm), o), at(P3(prof[j], tm), o), at(P3(prof[k], tm), o), L, C);
  };

  // ---------- تحويل القطع إلى شبكة للمعرض (ناعمة للأسطوانات والكرات، حادة للمكعبات والأسافين) ----------
  function emit(B, p, q) {
    const [X, Y, Z] = p.ax, c = p.c, col = p.col, h = p.s.map(v => v / 2);
    const W = (a, b, d) => [c[0] + X[0] * a + Y[0] * b + Z[0] * d, c[1] + X[1] * a + Y[1] * b + Z[1] * d, c[2] + X[2] * a + Y[2] * b + Z[2] * d];
    const L = (i, j, k) => W(i * h[0], j * h[1], k * h[2]);
    B.setSkin(p.bone >= 0 ? [[p.bone, 1]] : null);
    const tri = (i0, i1, i2, out) => { const P = B.pos, a = [P[i0 * 3], P[i0 * 3 + 1], P[i0 * 3 + 2]], n = cross(sub([P[i1 * 3], P[i1 * 3 + 1], P[i1 * 3 + 2]], a), sub([P[i2 * 3], P[i2 * 3 + 1], P[i2 * 3 + 2]], a)); if (dot(n, out) < 0) B.t(i0, i2, i1); else B.t(i0, i1, i2); };
    const face = (pts, out) => { const ids = pts.map(x => B.v(x, col, 0, 0, 0)); for (let k = 1; k < ids.length - 1; k++) tri(ids[0], ids[k], ids[k + 1], out); };
    if (p.t === 'block') {
      for (let ax = 0; ax < 3; ax++) for (const s of [1, -1]) {
        const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const l = [0, 0, 0]; l[ax] = s; l[(ax + 1) % 3] = u; l[(ax + 2) % 3] = v; return L(l[0], l[1], l[2]); });
        face(pts, sc(p.ax[ax], s));
      }
    } else if (p.t === 'wedge') {
      face([L(-1, -1, -1), L(1, -1, -1), L(1, -1, 1), L(-1, -1, 1)], sc(Y, -1));
      face([L(-1, -1, 1), L(1, -1, 1), L(1, 1, 1), L(-1, 1, 1)], Z);
      face([L(-1, -1, -1), L(1, -1, -1), L(1, 1, 1), L(-1, 1, 1)], sub(sc(Y, p.s[2]), sc(Z, p.s[1])));
      for (const s of [1, -1]) face([L(s, -1, -1), L(s, -1, 1), L(s, 1, 1)], sc(X, s));
    } else if (p.t === 'cyl') {
      const small = Math.max(p.s[1], p.s[2]) < 0.06, n = small ? 8 : q === 'low' ? 10 : q === 'high' ? 24 : 16, rings = [[], []];
      for (let k = 0; k < n; k++) { const t = k / n * Math.PI * 2; for (const r of [0, 1]) rings[r].push(B.v(L(r ? 1 : -1, Math.cos(t), Math.sin(t)), col, 0, 0, 0)); }
      for (let k = 0; k < n; k++) { const j = (k + 1) % n, t = (k + 0.5) / n * Math.PI * 2, out = add(sc(Y, Math.cos(t)), sc(Z, Math.sin(t))); tri(rings[0][k], rings[1][k], rings[1][j], out); tri(rings[0][k], rings[1][j], rings[0][j], out); }
      for (const s of [1, -1]) { const pts = []; for (let k = 0; k < n; k++) { const t = k / n * Math.PI * 2; pts.push(L(s, Math.cos(t), Math.sin(t))); } face(pts, sc(X, s)); }
    } else { // ball / ell
      const nl = q === 'low' ? 10 : q === 'high' ? 20 : 14, nt = Math.max(5, nl >> 1), ids = [];
      for (let i = 0; i <= nt; i++) { const ph = i / nt * Math.PI, row = []; for (let k = 0; k < (i === 0 || i === nt ? 1 : nl); k++) { const t = k / nl * Math.PI * 2; row.push(B.v(L(Math.sin(ph) * Math.cos(t), Math.cos(ph), Math.sin(ph) * Math.sin(t)), col, 0, 0, 0)); } ids.push(row); }
      const outOf = (...vs) => { const P = B.pos; let m = [0, 0, 0]; for (const v of vs) m = add(m, [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]]); return sub(sc(m, 1 / vs.length), c); };
      for (let i = 0; i < nt; i++) for (let k = 0; k < nl; k++) {
        const j = (k + 1) % nl, A = ids[i][i === 0 ? 0 : k], Bq = ids[i][i === 0 ? 0 : j], Cq = ids[i + 1][i + 1 === nt ? 0 : j], D = ids[i + 1][i + 1 === nt ? 0 : k];
        if (i > 0) tri(A, Bq, D, outOf(A, Bq, D));
        if (i + 1 < nt) tri(Bq, Cq, D, outOf(Bq, Cq, D));
      }
    }
  }
  R.emit = emit;

  // المثلثات الخام (رسم مباشر بـ B.v/B.t) → أسافين رقيقة
  function rawToParts(b, list) {
    const P = b.pos, C = b.col;
    for (let i = 0; i < b.idx.length; i += 3) {
      const v = [0, 1, 2].map(k => b.idx[i + k]), pt = v.map(x => [P[x * 3], P[x * 3 + 1], P[x * 3 + 2]]);
      const T = { parts: [], skinFn: null }; thinTri(T, pt[0], pt[1], pt[2], [C[v[0] * 3], C[v[0] * 3 + 1], C[v[0] * 3 + 2]]);
      const bone = b.skinned ? b.sk[v[0] * 8] : -1; for (const p of T.parts) { p.bone = bone; list.push(p); }
    }
  }

  // مادة روبلكس للمعرض: بلاستيك ناعم لامع قليلاً
  function rbxMat(m) {
    const o = Object.assign({}, m, { flat: false });
    if (!o.emissive && o.opacity == null && o.kind !== 'glass' && o.kind !== 'water') { o.roughness = Math.min(o.roughness == null ? 0.8 : o.roughness, 0.5); if (o.metalness) o.metalness = Math.min(o.metalness, 0.3); }
    return o;
  }

  // ---------- تشغيل مولّد الحزمة بأسلوب روبلكس ----------
  const oParts = K.parts;
  K.parts = function () {
    const P = oParts(); if (!R.on) return P;
    const map = P.map, Q = name => map[name] || (map[name] = new RecBuilder());
    Q.map = map; Q.extra = P.extra; Q.custom = (name, m) => { P.extra[name] = m; return Q(name); };
    return Q;
  };
  const oDone = K.done;
  K.done = function (id, P, meta) {
    if (!R.on) return oDone.apply(this, arguments);
    const real = {}, all = [];
    for (const [name, b] of Object.entries(P.map)) {
      const list = (b.parts || []).slice(); if (b.idx.length) rawToParts(b, list);
      if (!list.length) continue;
      const B2 = new AA.Builder(); for (const p of list) { emit(B2, p, R.q); p.mat = name; all.push(p); }
      real[name] = B2;
    }
    const Q = n => real[n]; Q.map = real; Q.extra = P.extra;
    const fin = LP.finalize; let out;
    LP.finalize = (fid, parts, m) => { const o = AA.finalize(fid, parts, m); for (const pp of Object.values(o.parts)) pp.material = rbxMat(pp.material); o.style = 'roblox'; return o; };
    try { out = oDone.call(this, id, Q, meta); } finally { LP.finalize = fin; }
    out.id = 'rbx_' + id; out.rbx = { parts: all }; out.meta.parts = all.length;
    return out;
  };
  const oScale = LP.scaleOut;
  LP.scaleOut = function (out, k) { if (out && out.rbx && Math.abs(k - 1) > 1e-4) for (const p of out.rbx.parts) { p.c = sc(p.c, k); p.s = sc(p.s, k); } return oScale.apply(this, arguments); };

  // تدوير قطع (للأصول التي تدوّر شبكتها بعد البناء: السلم المائل، غطاء الصندوق)
  R.rotX = function (out, filter, a, py, pz) {
    const c = Math.cos(a), s = Math.sin(a), rot = v => [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
    for (const p of out.rbx.parts) if (!filter || filter(p)) { const q = rot([p.c[0], p.c[1] - py, p.c[2] - pz]); p.c = [q[0], q[1] + py, q[2] + pz]; p.ax = p.ax.map(rot); }
  };
  const FIX = {
    kit_safety: (p, out) => { if (p.item === 'ladder') R.rotX(out, null, 0.28, 0, 0); },
    kit_chest: (p, out) => R.rotX(out, x => x.mat === 'lid', -p.open * 1.9, 0.5, -0.3)
  };
  R.FIX = FIX;
  // src = معرّف الأصل الأصلي (kit_X أو mil_X)
  R.run = function (src, p, q) {
    R.on++; const q0 = R.q; R.q = q || 'med';
    try { const out = AA.assets[src].generate(p, q); if (FIX[src]) FIX[src](p, out); return out; } finally { R.on--; R.q = q0; }
  };

  // كل أصل kit_X يحصل على نظير rbx_X، وكل أصل mil_X على rbx_mil_X، بنفس المعاملات والقوالب والحركات
  // (الشخص والعسكري لهما مولّد خاص في rbx-people.js)
  R.idOf = src => 'rbx_' + src.replace(/^kit_/, '');
  R.def = function (src, gen) {
    const A0 = AA.assets[src], id = R.idOf(src);
    AA.assets[id] = Object.assign({}, A0, { id, category: 'roblox', base: src, generate: gen || ((p, q) => R.run(src, p, q)) });
  };
  for (const id of Object.keys(AA.assets)) if ((id.startsWith('kit_') || id.startsWith('mil_')) && id !== 'kit_person' && id !== 'mil_soldier') R.def(id);
})(typeof window !== 'undefined' ? window : globalThis);

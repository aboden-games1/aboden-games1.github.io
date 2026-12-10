// Aboden Assets — sketch/sketch.js — شخبطات عبودين: أدوات قلم وألوان مائية و27 شخصية مرسومة بالكود، وحركاتها.
// الاستعمال: AASketch.render(ctx, i, AASketch.pose(actor, t), x, y, scale, t) — actor = AASketch.actor(i)، والحركة: actor.act = 'يقفز'; actor.t0 = t
(function (g) {
'use strict';
let ctx = null;
const INK = '#1b1a1c', PAPER = '#fbf9f4';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
let seed = 1; const R = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; const J = a => (R() - .5) * 2 * a;
const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- pencil and watercolour primitives ----------
function path(p, closed) {
  ctx.beginPath(); const n = p.length; if (n < 2) return;
  if (closed) { const m = [(p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2]; ctx.moveTo(m[0], m[1]); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } }
  else { ctx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < n - 1; i++) ctx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); ctx.lineTo(p[n - 1][0], p[n - 1][1]); }
}
const jit = (p, a) => p.map(([x, y]) => [x + J(a), y + J(a)]);
function ink(p, o = {}) {
  const w = o.w ?? 1.9, j = o.j ?? 1.3, n = o.n ?? ((o.w ?? 1.9) >= 2 ? 3 : 2), a = o.a ?? .92, col = o.col ?? INK, closed = !!o.closed;
  ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let k = 0; k < n; k++) {
    let q = jit(p, j * (k ? 1.6 : 1));
    if (!closed && q.length > 1 && k === 0) { const [x0, y0] = q[0], [x1, y1] = q[1], [xa, ya] = q[q.length - 1], [xb, yb] = q[q.length - 2]; const o1 = .15 + R() * .2, o2 = .15 + R() * .2; q = [[x0 + (x0 - x1) * o1, y0 + (y0 - y1) * o1], ...q, [xa + (xa - xb) * o2, ya + (ya - yb) * o2]]; }
    ctx.globalAlpha = a * (k ? .4 : 1); ctx.lineWidth = w * (k ? .5 : 1) * (.8 + R() * .4); path(q, closed); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function ell(cx, cy, rx, ry, o = {}) {
  const n = o.n ?? 28, wob = o.wob ?? .045, over = o.over ?? .4, rot = o.rot ?? 0, s = o.start ?? R() * 6.283, tot = Math.PI * 2 + over, c = Math.cos(rot), sn = Math.sin(rot), pts = [];
  const cnt = over ? n : n - 1;
  for (let i = 0; i <= cnt; i++) { const a = s + tot * i / n, r = 1 + J(wob), x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r; pts.push([cx + x * c - y * sn, cy + x * sn + y * c]); }
  return pts;
}
const shape = (cx, cy, rx, ry, rot = 0, wob = .03) => ell(cx, cy, rx, ry, { over: 0, rot, wob, n: 30, start: 0 });
function fill(p, col, a = 1) { ctx.globalAlpha = a; ctx.fillStyle = col; path(p, true); ctx.fill(); ctx.globalAlpha = 1; }
function wash(p, col, a = .62, spread = 3) {
  for (let k = 0; k < 3; k++) fill(jit(p, spread + k * 1.6), col, a * (k ? .32 : .7));
  ctx.globalAlpha = a * .35; ctx.strokeStyle = col; ctx.lineWidth = 2.2; path(jit(p, 1.5), true); ctx.stroke(); ctx.globalAlpha = 1;
}
function hatch(p, ang, gap, a = .3, w = 1) {
  ctx.save(); path(p, true); ctx.clip(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, L = Math.hypot(x1 - x0, y1 - y0) / 2 + 4, c = Math.cos(ang), s = Math.sin(ang);
  ctx.globalAlpha = a * .32; ctx.fillStyle = '#8f877e'; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.ellipse(cx + J(4), cy + J(4), (x1 - x0) / 2, (y1 - y0) / 2, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.globalAlpha = a;
  for (let d = -L; d <= L; d += gap) { const ox = -s * d, oy = c * d; ctx.beginPath(); ctx.moveTo(cx + ox - c * L + J(2), cy + oy - s * L + J(2)); ctx.lineTo(cx + ox + c * L + J(2), cy + oy + s * L + J(2)); ctx.stroke(); }
  ctx.restore(); ctx.globalAlpha = 1;
}
function line(x1, y1, x2, y2, o = {}) { const b = o.bow ?? 0, mx = (x1 + x2) / 2 - (y2 - y1) * b, my = (y1 + y2) / 2 + (x2 - x1) * b; ink([[x1, y1], [mx, my], [x2, y2]], o); }
function fur(cx, cy, rx, ry, a0, a1, count, len, o = {}) { // short strokes flicking outward from an outline
  for (let i = 0; i < count; i++) { const a = a0 + (a1 - a0) * (i + R()) / count, l = len * (.5 + R() * .8), x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry, b = a + J(.35); line(x, y, x + Math.cos(b) * l, y + Math.sin(b) * l, { w: o.w ?? 1.1, n: 1, j: .6, a: o.a ?? .75 }); }
}
function dots(cx, cy, r, count, col, a = .5) { for (let i = 0; i < count; i++) { const ang = R() * 6.283, d = r * Math.sqrt(R()); ctx.globalAlpha = a * (.4 + R() * .6); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, .8 + R() * 1.8, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
function scribbleFill(p, col = INK, a = .9) { fill(p, col, a * .85); ink(p, { closed: true, w: 1.6, col, a }); }

// ---------- reusable parts ----------
function egg(x, y, rx, ry, rot, style) {
  const p = shape(x, y, rx, ry, rot, .02);
  fill(p, '#fff', 1);
  ctx.save(); path(p, true); ctx.clip();
  if (style === 'stripes') { const cols = ['#f39a2e', '#86c35a', '#f06e8e', '#f7d046', '#f39a2e']; for (let i = 0; i < 5; i++) { const yy = y - ry + (i + .5) * ry * 2 / 5; wash([[x - rx * 1.4, yy - ry * .16], [x + rx * 1.4, yy - ry * .2 + J(2)], [x + rx * 1.4, yy + ry * .18], [x - rx * 1.4, yy + ry * .2]], cols[i], .7, 2); } }
  else if (style === 'dots') { wash(p, '#fbe3ea', .6); const cs = ['#f06e8e', '#f7d046', '#86c35a', '#7cc4e8']; for (let i = 0; i < 6; i++) { const a = i * 1.1, d = .45; wash(shape(x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, rx * .24, rx * .2), cs[i % 4], .7, 1.5); } }
  else { wash(p, style || '#f6b33a', .75); wash(shape(x - rx * .2, y + ry * .25, rx * .7, ry * .45), '#f07a2a', .45); }
  ctx.restore();
  ink(ell(x, y, rx, ry, { rot, wob: .03, over: .3 }), { w: 1.7 });
}
function eyes(st, ex, ey, rx, ry, gap) {
  const s = st.eyeScale * 1.28, b = st.blink, happy = st.happy;
  for (const side of [-1, 1]) {
    const cx = side * gap + ex, cy = ey, erx = rx * s, ery = ry * s * (1 - b * .92);
    if (happy > .5) { ink([[cx - erx * .8, cy + ery * .2], [cx, cy - ery * .55], [cx + erx * .8, cy + ery * .2]], { w: 2.6 }); continue; }
    if (b > .85) { ink([[cx - erx, cy], [cx, cy + 3], [cx + erx, cy]], { w: 2.4 }); continue; }
    fill(shape(cx, cy, erx, ery), '#ffffff');
    ink(ell(cx, cy, erx, ery, { over: .5 }), { w: 3, n: 3, j: 1.6 });
    const px = cx + st.lookX * erx * .42 + side * st.cross * erx * -.35, py = cy + st.lookY * ery * .35 + ery * .1, pr = Math.min(erx, ery) * .27 * st.pupil;
    fill(shape(px, py, pr, pr * 1.1), INK); ink(ell(px, py, pr, pr * 1.1), { w: 1.2, n: 1 });
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - pr * .35, py - pr * .4, pr * .32, 0, 7); ctx.fill();
  }
}
function mouth(st, x, y, w) {
  if (st.mouth === 'o') { const r = w * .22 * (1 + st.open); fill(shape(x, y + 4, r, r * 1.2), '#3a1418'); ink(ell(x, y + 4, r, r * 1.2), { w: 1.8 }); fill(shape(x, y + 4 + r * .5, r * .55, r * .35), '#e46a7a', .9); return; }
  if (st.mouth === 'laugh') { const p = [[x - w * .55, y - 2], [x, y + w * .55], [x + w * .55, y - 2]]; fill([...p, [x, y + 2]], '#3a1418'); fill(shape(x, y + w * .32, w * .22, w * .12), '#e46a7a'); ink(p, { w: 2 }); line(x - w * .55, y - 2, x + w * .55, y - 2, { w: 1.4, n: 1 }); return; }
  ink([[x - w * .5, y - 3], [x - w * .2, y + w * .22], [x + w * .2, y + w * .22], [x + w * .5, y - 3]], { w: 2 });
  line(x - w * .56, y - 6, x - w * .46, y, { w: 1.2, n: 1 }); line(x + w * .56, y - 6, x + w * .46, y, { w: 1.2, n: 1 });
}
function whiskers(x, y, side, n = 3, len = 46) { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .16 + (side > 0 ? 0 : Math.PI); line(x, y + i * 3, x + Math.cos(a) * len, y + i * 3 + Math.sin(a) * len * .6 - 3, { w: 1, n: 1, a: .8 }); } }
function blush(x, y, r, col = '#f4a07a') { wash(shape(x, y, r, r * .65), col, .45, 2.5); }

// ---------- the rig: shared legs, body, arms; each animal adds head and props ----------
function legsAndBody(st, o) {
  const hipY = -o.legLen, legGap = o.legGap ?? 9, footW = o.footW ?? 15;
  for (const side of [-1, 1]) {
    const lift = side < 0 ? st.liftL : st.liftR, fx = side * (legGap + 3) + st.stepX * side, fy = -lift;
    line(side * legGap, hipY + 4, fx, fy - 3, { w: o.legW ?? 2.2, bow: side * .04 });
    if (o.legInk) line(side * legGap + 3, hipY + 4, fx + 3, fy - 3, { w: 1.2, n: 1 });
    const f = shape(fx + side * 5, fy - 2, footW, 5.5, side * .05);
    if (o.feet === 'orange') { line(fx, fy - 2, fx + side * 16, fy, { w: 2.4, col: '#e2701e' }); line(fx, fy - 2, fx + side * 10, fy + 3, { w: 2, col: '#e2701e' }); line(fx, fy - 2, fx - side * 6, fy + 1, { w: 2, col: '#e2701e' }); }
    else scribbleFill(f, INK, .9);
  }
  const by = hipY - o.bodyRy + 8, bp = shape(0, by, o.bodyRx, o.bodyRy);
  fill(bp, '#fff'); if (o.bodyTint) wash(shape(o.bodyRx * .25, by + o.bodyRy * .2, o.bodyRx * .7, o.bodyRy * .7), o.bodyTint, .35);
  hatch(shape(o.bodyRx * .45, by + o.bodyRy * .25, o.bodyRx * .7, o.bodyRy * .85), -.9, 4.5, .22);
  ink(ell(0, by, o.bodyRx, o.bodyRy), { w: 2 });
  if (o.bodyFur) fur(0, by, o.bodyRx, o.bodyRy, 0, Math.PI * 2, 22, 7);
  return { by, top: by - o.bodyRy };
}
function drawArm(s, h, side, o, up) {
  const mid = [(s[0] + h[0]) / 2 + side * 6, (s[1] + h[1]) / 2 + 4];
  ink([s, mid, h], { w: o.w ?? 2 }); if (o.thick) ink([[s[0] + side * 4, s[1] + 3], [mid[0] + side * 4, mid[1] + 2], [h[0] + side * 3, h[1]]], { w: 1.3, n: 1 });
  if (up) { const pm = shape(h[0], h[1] - 4, 8, 9); fill(pm, '#fff'); ink(ell(h[0], h[1] - 4, 8, 9, { over: .3 }), { w: 1.8 }); for (let f = -1; f <= 1; f++) line(h[0] + f * 4, h[1] - 11, h[0] + f * 6, h[1] - 18, { w: 1.5, n: 1 }); line(h[0] - side * 7, h[1] - 3, h[0] - side * 13, h[1] - 8, { w: 1.5, n: 1 }); for (let k = 0; k < 2; k++) ink([[h[0] + side * (14 + k * 6), h[1] - 16], [h[0] + side * (18 + k * 6), h[1] - 6], [h[0] + side * (14 + k * 6), h[1] + 4]], { w: 1.1, n: 1, a: .7 }); }
  else ink(ell(h[0], h[1], 4.5, 4, { over: .3 }), { w: 1.6, n: 1 });
}
function arms(st, sh, hands, o = {}) { // shoulders [x,y], hands: [[x,y],[x,y]] targets
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1, s = [side * sh[0], sh[1]];
    let h = hands[i];
    if (st.wave > 0 && side === (o.waveSide ?? 1)) { const tx = side * 46 + Math.sin(st.t * 14) * 10, ty = s[1] - 46 + Math.cos(st.t * 14) * 3; h = [lerp(h[0], tx, st.wave), lerp(h[1], ty, st.wave)]; }
    if (st.cheer > 0) { const a = -Math.PI / 2 - side * .7 + Math.sin(st.t * 10 + i * 3) * .3, L = o.armLen ?? 38; h = [lerp(h[0], s[0] + Math.cos(a) * L * -side * -1, st.cheer), lerp(h[1], s[1] + Math.sin(a) * L, st.cheer)]; }
    const raised = (st.wave > .15 && side === (o.waveSide ?? 1)) || st.cheer > .15;
    if (raised) { (st._late ||= []).push([s, h, side, o]); continue; }
    drawArm(s, h, side, o, false);
  }
}
function shadow(st, w) { const k = 1 - clamp(-st.y / 120, 0, .6); ctx.globalAlpha = .1 * k; ctx.fillStyle = '#6b6058'; ctx.beginPath(); ctx.ellipse(0, 2, w * k, 6 * k, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; for (let i = 0; i < 3; i++) line(-w * (.9 + R() * .3), 4 + i * 2.5, w * (.9 + R() * .3), 4 + i * 2.5 + J(1.5), { w: i ? .8 : 1.4, n: 1, a: .55 - i * .12 }); }
function fx(st, hy) { // surprise marks and laugh lines
  if (st.marks > .05) for (let i = -1; i <= 1; i++) { const a = -Math.PI / 2 + i * .55, r0 = 88, r1 = 88 + 26 * st.marks; line(Math.cos(a) * r0, hy + Math.sin(a) * r0, Math.cos(a) * r1, hy + Math.sin(a) * r1, { w: 2.2 }); }
  if (st.laugh > .05) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) ink([[s * (78 + i * 10), hy - 12 + i * 14], [s * (86 + i * 10), hy - 18 + i * 14], [s * (94 + i * 10), hy - 10 + i * 14]], { w: 1.4, n: 1, a: st.laugh });
  if (st.music > .05) { const x = 70, y = hy - 70 + Math.sin(st.t * 5) * 6; ctx.globalAlpha = st.music; ink([[x, y], [x, y - 22], [x + 12, y - 26]], { w: 1.8, n: 1 }); fill(shape(x - 4, y, 5, 4, -.3), INK); ctx.globalAlpha = 1; }
}

// ---------- the nine characters ----------
const CH = [
  { name: 'أرنوب', draw(st) {
      const B = legsAndBody(st, { legLen: 46, bodyRx: 20, bodyRy: 30, legGap: 6, footW: 12 });
      const hy = B.top - 52 + st.headBob;
      // basket hanging from both hands
      const bx = 0, byy = B.by + 22, bas = [[bx - 25, byy - 12], [bx + 25, byy - 12], [bx + 20, byy + 18], [bx - 20, byy + 18]];
      fill(bas, '#fff'); wash(bas, '#f5a83a', .75); hatch(bas, .3, 5, .25); ink([...bas, bas[0]], { w: 2 });
      for (const [ex, c] of [[-12, '#7cc4e8'], [0, '#f06e8e'], [12, '#86c35a']]) { const e = shape(bx + ex, byy - 15, 7, 9); fill(e, '#fff'); wash(e, c, .8, 1.5); ink(ell(bx + ex, byy - 15, 7, 9), { w: 1.3, n: 1 }); }
      ink([[bx - 22, byy - 12], [bx - 16, byy - 38], [bx + 16, byy - 38], [bx + 22, byy - 12]], { w: 1.6, n: 1 });
      arms(st, [14, B.top + 12], [[-9, byy - 36], [9, byy - 36]], { waveSide: 1 });
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      for (const s of [-1, 1]) { const a = s * (.12 + st.ear * .25) + Math.sin(st.t * 2 + s) * .04, L = 112; ctx.save(); ctx.translate(s * 16, -38); ctx.rotate(a); const e = shape(0, -L / 2, 12, L / 2); fill(e, '#fff'); ink(ell(0, -L / 2, 12, L / 2), { w: 2.2 }); ink([[0, -14], [-2, -L * .5], [0, -L + 18]], { w: 1.2, n: 1, a: .7 }); hatch(shape(4, -L / 2, 6, L / 2 - 8), -1, 4, .2); ctx.restore(); }
      const hp = shape(0, 0, 48, 42); fill(hp, '#fff'); hatch(shape(22, 14, 26, 26), -.8, 4.5, .18); ink(ell(0, 0, 48, 42), { w: 2.2 }); fur(0, 0, 48, 42, .2, 1.2, 5, 9); fur(0, 0, 48, 42, 1.9, 2.9, 5, 9);
      eyes(st, 0, -8, 17, 19, 19); fill(shape(0, 13, 5, 3.5), INK); mouth(st, 0, 21, 16); whiskers(-14, 14, -1, 3, 40); whiskers(14, 14, 1, 3, 40);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'فرفور', draw(st) {
      ink([[16, -14], [44, -6], [62, -24], [52, -46], [38, -34]], { w: 1.5, n: 1 }); // tail
      const B = legsAndBody(st, { legLen: 40, bodyRx: 22, bodyRy: 30, bodyTint: '#9fd2ec', footW: 16 });
      const hy = B.top - 48 + st.headBob;
      egg(-16, B.by + 4, 15, 20, .25, '#f6b33a'); ink([[-26, B.by - 14], [-18, B.by - 10], [-10, B.by - 16]], { w: 1.6, col: '#d8323a' }); wash(shape(-14, B.by - 14, 6, 4), '#e8524a', .8, 1);
      arms(st, [15, B.top + 10], [[-26, B.by + 6], [-6, B.by - 2]], { waveSide: 1 });
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt - .08);
      for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 46, -26); ctx.rotate(s * (.25 + st.ear * .3)); const e = shape(0, 0, 30, 34); fill(e, '#fff'); wash(shape(s * 2, 3, 22, 25), '#f2774a', .7); ink(ell(0, 0, 30, 34), { w: 2.2 }); ctx.restore(); }
      const hp = [[-38, -20], [-10, -40], [26, -32], [44, -8], [34, 18], [6, 34], [-20, 26], [-40, 6]]; fill(hp, '#fff'); hatch([[10, 0], [44, -8], [34, 18], [6, 34]], -.9, 4.5, .2); ink([...hp, hp[0]], { w: 2.2, closed: true });
      eyes(st, -2, -14, 15, 18, 16); const nose = shape(4, 18, 12, 9); scribbleFill(nose); fill(shape(1, 15, 3, 2), '#fff'); mouth({ ...st, mouth: st.mouth }, 2, 30, 18); whiskers(-14, 20, -1, 3, 46); whiskers(18, 20, 1, 3, 46);
      ink([[-4, -40], [0, -54], [6, -46], [10, -58]], { w: 1.2, n: 1 });
      ctx.restore(); fx(st, hy);
  } },
  { name: 'دبدوب', draw(st) {
      const B = legsAndBody(st, { legLen: 32, bodyRx: 36, bodyRy: 40, legGap: 14, footW: 20, legW: 2.6 });
      const hy = B.top - 54 + st.headBob;
      ink([[34, B.by + 8], [42, B.by + 4], [44, B.by + 14]], { w: 1.6, n: 1 }); // tail nub
      egg(-30, B.by - 10, 26, 34, .2, 'stripes'); ink([[-56, B.by - 28], [-46, B.by - 22], [-58, B.by - 16]], { w: 1.4, col: '#c8327a' }); ink([[-56, B.by - 28], [-62, B.by - 36]], { w: 1.2, col: '#c8327a', n: 1 });
      arms(st, [28, B.top + 12], [[-48, B.by - 6], [-8, B.by - 4]], { waveSide: 1, thick: true });
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      for (const s of [-1, 1]) { const e = shape(s * 52, -42, 18, 17); fill(e, '#fff'); ink(ell(s * 52, -42, 18, 17), { w: 2.2 }); ink(ell(s * 52, -40, 8, 8), { w: 1.2, n: 1 }); }
      const hp = shape(0, 0, 62, 54); fill(hp, '#fff'); hatch(shape(30, 18, 30, 32), -.8, 4.5, .2); ink(ell(0, 0, 62, 54), { w: 2.4 }); fur(0, 0, 62, 54, Math.PI * 1.2, Math.PI * 1.8, 8, 10);
      eyes(st, 0, -14, 16, 19, 20); const nose = shape(6, 18, 24, 15); scribbleFill(nose); fill(shape(0, 12, 7, 3.5), '#fff', .9); mouth(st, 6, 36, 26); line(-42, 10, -36, 8, { w: 1, n: 1 }); dots(-36, 16, 8, 4, INK, .6); dots(44, 16, 8, 4, INK, .6);
      ctx.restore(); dots(60, hy - 30, 30, 8, '#e8524a', .5); fx(st, hy);
  } },
  { name: 'قطقوط', draw(st) {
      ink([[22, -18], [44, -14], [52, -30], [44, -38]], { w: 2 }); fill(shape(46, -32, 10, 8), '#fff'); ink(ell(46, -32, 10, 8), { w: 1.6, n: 1 });
      const B = legsAndBody(st, { legLen: 38, bodyRx: 26, bodyRy: 36, legGap: 9, footW: 15, bodyFur: true });
      const hy = B.top - 50 + st.headBob;
      // plush bunny hugged on the left
      const px = -22, py = B.by - 8; for (const s of [-1, 1]) { ctx.save(); ctx.translate(px + s * 12, py - 22); ctx.rotate(s * .5 - .3); const e = shape(0, -16, 9, 18); fill(e, '#fff'); wash(e, '#e8a25a', .8); wash(shape(0, -16, 4, 12), '#f2879a', .7, 1); ink(ell(0, -16, 9, 18), { w: 1.8 }); ctx.restore(); }
      const pb = shape(px, py, 26, 22); fill(pb, '#fff'); wash(pb, '#e8a25a', .85); dots(px, py, 14, 10, '#8a4a18', .7); ink(ell(px, py, 26, 22), { w: 2 }); fill(shape(px - 6, py - 2, 2.5, 3), INK); fill(shape(px + 6, py - 2, 2.5, 3), INK); fill(shape(px, py + 5, 3, 2), '#8a3a20');
      arms(st, [20, B.top + 12], [[-40, py + 4], [-2, py + 10]], { waveSide: 1, thick: true });
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt + .08);
      for (const s of [-1, 1]) { const tri = [[s * 22, -40], [s * 48, -66 - st.ear * 8], [s * 52, -24]]; fill(tri, '#fff'); wash([[s * 30, -40], [s * 46, -58], [s * 48, -32]], '#f2a3a3', .5); ink([...tri, tri[0]], { w: 2 }); }
      const hp = shape(0, 0, 58, 48); fill(hp, '#fff'); hatch(shape(28, 14, 28, 28), -.8, 4.5, .2); ink(ell(0, 0, 58, 48), { w: 2.3 }); fur(0, 0, 58, 48, 0, Math.PI * 2, 18, 9);
      eyes(st, -4, -10, 17, 19, 20); fill([[-6, 10], [6, 10], [0, 17]], INK); mouth({ ...st, mouth: st.mouth === 'smile' ? 'laugh' : st.mouth }, 0, 24, 30); whiskers(-18, 14, -1, 3, 56); whiskers(18, 14, 1, 3, 56);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'خرفوش', draw(st) {
      const B = legsAndBody(st, { legLen: 40, bodyRx: 24, bodyRy: 30, legW: 3.2, footW: 13, bodyFur: true });
      const hy = B.top - 48 + st.headBob;
      egg(0, B.by + 2, 13, 17, 0, '#f6b33a'); wash(shape(0, B.by + 10, 10, 6), '#86c35a', .7, 1.5);
      ink([[-14, B.top + 6], [0, B.top + 12], [14, B.top + 6]], { w: 1.6, col: '#d8323a' }); ink([[0, B.top + 12], [-16, B.top + 22]], { w: 1.4, col: '#d8323a', n: 1 }); ink([[0, B.top + 12], [18, B.top + 20]], { w: 1.4, col: '#d8323a', n: 1 });
      arms(st, [16, B.top + 10], [[-12, B.by + 2], [12, B.by + 2]], { waveSide: 1 });
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 46, -6); ctx.rotate(s * (.25 - st.ear * .3) + Math.sin(st.t * 3 + s) * .05); const e = shape(s * 22, 0, 30, 12); fill(e, '#fff'); wash(shape(s * 22, 2, 22, 6), '#f2a3a3', .6); ink(ell(s * 22, 0, 30, 12), { w: 2 }); ctx.restore(); }
      const hp = shape(0, 4, 50, 46); fill(hp, '#fff'); wash(shape(0, 8, 44, 40), '#cfc9c2', .45); hatch(shape(24, 18, 24, 26), -.8, 4.5, .2); ink(ell(0, 4, 50, 46), { w: 2.2 });
      for (let i = 0; i < 9; i++) { const a = Math.PI * 1.05 + i * .14, x = Math.cos(a) * 42, y = Math.sin(a) * 40 - 8; ink(ell(x, y, 11, 9, { over: .9 }), { w: 1.3, n: 1 }); }
      eyes(st, 0, -6, 17, 19, 18); mouth(st, 0, 26, 18); line(-3, 18, 3, 18, { w: 1.4, n: 1 });
      ctx.restore(); fx(st, hy);
  } },
  { name: 'صوصو', draw(st) {
      const B = legsAndBody(st, { legLen: 44, bodyRx: 4, bodyRy: 4, legGap: 10, feet: 'orange', legW: 2.4 });
      const hy = -112 + st.headBob;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      const hp = shape(0, 0, 60, 66); fill(hp, '#fff'); hatch(shape(30, 20, 30, 40), -.8, 4.5, .18); ink(ell(0, 0, 60, 66), { w: 2.2 }); fur(0, 0, 60, 66, Math.PI * .75, Math.PI * 1.35, 10, 10);
      for (let i = 0; i < 6; i++) line(-6 + i * 3, -64, -16 + i * 7 + J(3), -86 - R() * 10, { w: 1.2, n: 1 });
      eyes(st, -2, -24, 18, 21, 20);
      const op = st.mouth === 'o' || st.mouth === 'laugh' ? 8 : 0, bk = [[-16, -4], [14, -6], [-2, 18 + op]]; fill(bk, '#fff'); wash(bk, '#f39a2e', .9, 1.5); ink([...bk, bk[0]], { w: 2 }); if (op) fill([[-10, 2], [8, 1], [-2, 10]], '#3a1418');
      ctx.restore();
      egg(30, -56, 30, 38, -.25, 'dots'); wash(shape(46, -84, 8, 12), '#e2701e', .7);
      ink([[-40, hy + 30], [-10, -54], [24, -60]], { w: 2 }); ink([[-34, hy + 38], [-8, -48], [20, -52]], { w: 1.2, n: 1 }); // wing
      fx(st, hy);
  } },
  { name: 'شوكي', draw(st) {
      const B = legsAndBody(st, { legLen: 34, bodyRx: 22, bodyRy: 28, footW: 14 });
      const hy = B.top - 48 + st.headBob;
      egg(-6, B.by + 4, 14, 18, .15, '#f6b33a'); egg(-22, B.by - 8, 8, 11, -.3, '#7cc4e8'); wash(shape(-30, B.by - 18, 5, 3), '#e8524a', .8, 1);
      arms(st, [14, B.top + 8], [[-22, B.by + 4], [8, B.by + 2]], { waveSide: 1 });
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      const sp = 1 + st.marks * .35; for (let i = 0; i < 46; i++) { const a = Math.PI * .82 + i / 46 * Math.PI * 1.36 + J(.04), r0 = 44, r1 = 44 + (22 + R() * 22) * sp; line(Math.cos(a) * r0, Math.sin(a) * r0 * .92, Math.cos(a) * r1, Math.sin(a) * r1 * .92, { w: 1.3, n: 1, a: .85 }); }
      for (const s of [-1, 1]) { const e = shape(s * 40, -34, 11, 10); fill(e, '#fff'); wash(e, '#a8714a', .8); ink(ell(s * 40, -34, 11, 10), { w: 1.8 }); }
      const hp = shape(0, 4, 48, 44); fill(hp, '#fff'); ink(ell(0, 4, 48, 44), { w: 2.2 });
      blush(-30, 18, 14); blush(30, 18, 14);
      eyes(st, 0, -6, 15, 17, 18); const nose = shape(0, 14, 12, 9); scribbleFill(nose); fill(shape(-3, 11, 3, 2), '#fff'); mouth(st, 0, 26, 26); dots(-22, 12, 6, 3, INK, .7); dots(22, 12, 6, 3, INK, .7);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'بطبوط', draw(st) {
      shadow(st, 50);
      // cracked eggshell on the ground beside it
      const sh = [[-80, -4], [-84, -34], [-74, -28], [-68, -42], [-60, -30], [-50, -44], [-44, -30], [-40, -36], [-42, -4]]; fill(sh, '#fff'); wash(shape(-62, -14, 16, 8), '#e8524a', .5); dots(-62, -18, 12, 6, '#d8323a', .7); ink([...sh, [-80, -4]], { w: 2, closed: true });
      const B = legsAndBody(st, { legLen: 40, bodyRx: 24, bodyRy: 34, bodyTint: '#f7d046', feet: 'orange', legW: 2.2 });
      wash(shape(4, B.by, 22, 32), '#f7d046', .55); ink([[-20, B.by - 6], [-8, B.by + 14], [-18, B.by + 22]], { w: 1.6 });
      const hy = B.top - 46 + st.headBob;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      for (let i = 0; i < 5; i++) line(-4 + i * 3, -46, -12 + i * 6 + J(3), -70 - R() * 10, { w: 1.2, n: 1 });
      const hp = shape(0, 0, 46, 46); fill(hp, '#fff'); wash(shape(-4, -22, 22, 14), '#f7d046', .5); hatch(shape(24, 16, 22, 24), -.8, 4.5, .18); ink(ell(0, 0, 46, 46), { w: 2.2 });
      eyes(st, -2, -12, 17, 20, 19);
      const open = st.mouth === 'o' || st.mouth === 'laugh' ? 10 : 2, bk = [[-10, 6], [64, -4], [58, 8 + open * .3], [-6, 18 + open]]; fill(bk, '#fff'); wash(bk, '#f39a2e', .9, 2); ink([...bk, bk[0]], { w: 2.2, closed: true }); line(-6, 12 + open * .5, 60, 4, { w: 1.3, n: 1 });
      ctx.restore(); fx(st, hy);
  } },
  { name: 'كلبوز', draw(st) {
      ink([[22, -30], [36, -40], [40, -54]], { w: 2 });
      const B = legsAndBody(st, { legLen: 36, bodyRx: 26, bodyRy: 34, footW: 16 });
      const hy = B.top - 52 + st.headBob;
      egg(0, B.by + 4, 17, 22, .1, '#f6b33a'); wash(shape(4, B.by + 12, 10, 7), '#86c35a', .6, 1.5); wash(shape(-6, B.by - 8, 5, 4), '#e8524a', .7, 1);
      arms(st, [18, B.top + 10], [[-16, B.by + 4], [16, B.by + 4]], { waveSide: 1 });
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      { ctx.save(); ctx.translate(-34, -40); ctx.rotate(-.7 - st.ear * .25 + Math.sin(st.t * 3) * .06); const e = [[0, 0], [-46, -8], [-40, 8], [-6, 10]]; fill(e, INK, .9); ink([...e, e[0]], { w: 2, closed: true }); ctx.restore(); }
      { ctx.save(); ctx.translate(30, -44); ctx.rotate(.15 + st.ear * .3); const e = [[0, 0], [14, -40], [40, -24], [14, 4]]; fill(e, '#fff'); wash(e, '#f07a2a', .9, 2); ink([...e, e[0]], { w: 2, closed: true }); ctx.restore(); }
      const hp = shape(0, 0, 50, 48); fill(hp, '#fff'); hatch(shape(26, 16, 24, 26), -.8, 4.5, .2); ink(ell(0, 0, 50, 48), { w: 2.3 }); fur(0, 0, 50, 48, Math.PI * 1.25, Math.PI * 1.75, 6, 8);
      eyes(st, 0, -14, 16, 18, 19); const nose = shape(0, 12, 22, 13); scribbleFill(nose); fill(shape(-6, 8, 6, 3), '#fff', .9); mouth(st, 4, 32, 24); dots(-28, 18, 7, 3, INK, .7);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'ضفدوع', draw(st) {
      const B = legsAndBody(st, { legLen: 30, bodyRx: 30, bodyRy: 30, bodyTint: '#8cc84b', footW: 18, legGap: 12 });
      wash(shape(0, B.by + 4, 24, 24), '#8cc84b', .55);
      const hy = B.top - 36 + st.headBob;
      // a pink flower held in front
      const fx0 = 2, fy0 = B.by - 2; for (let k = 0; k < 5; k++) { const a = k * 1.256 + .3, p = shape(fx0 + Math.cos(a) * 9, fy0 + Math.sin(a) * 9, 8, 6, a); fill(p, '#fff'); wash(p, '#f27aa4', .8, 1.5); ink(ell(fx0 + Math.cos(a) * 9, fy0 + Math.sin(a) * 9, 8, 6, { rot: a }), { w: 1.2, n: 1 }); }
      wash(shape(fx0, fy0, 5, 5), '#f7d046', .9, 1); line(fx0, fy0 + 8, fx0 + 4, fy0 + 34, { w: 1.6, col: '#4f8a22' });
      arms(st, [22, B.top + 10], [[-8, fy0 + 10], [10, fy0 + 12]], { waveSide: 1 });
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      for (const s of [-1, 1]) { const e = shape(s * 26, -26, 26, 24); fill(e, '#fff'); wash(e, '#8cc84b', .75); ink(ell(s * 26, -26, 26, 24), { w: 2.2 }); }
      const hp = shape(0, 0, 66, 40); fill(hp, '#fff'); wash(hp, '#8cc84b', .7); hatch(shape(30, 14, 30, 22), -.8, 4.5, .2); ink(ell(0, 0, 66, 40), { w: 2.3 });
      eyes(st, 0, -30, 15, 17, 26); blush(-40, 10, 12, '#f27a8a'); blush(40, 10, 12, '#f27a8a');
      if (st.mouth === 'smile') ink([[-40, 6], [-20, 20], [20, 20], [40, 6]], { w: 2.2 }); else mouth(st, 0, 12, 34);
      dots(-50, -8, 10, 4, '#3f6f18', .7); dots(48, -6, 10, 4, '#3f6f18', .7); fill(shape(-6, -4, 2, 1.6), INK); fill(shape(6, -4, 2, 1.6), INK);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'بومبوم', draw(st) {
      const B = legsAndBody(st, { legLen: 30, bodyRx: 4, bodyRy: 4, legGap: 12, feet: 'orange', legW: 2.4 });
      const hy = -108 + st.headBob;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      for (const s of [-1, 1]) { const tri = [[s * 26, -60], [s * 50, -96 - st.ear * 10], [s * 52, -54]]; fill(tri, '#fff'); wash(tri, '#9a6a42', .7); ink([...tri, tri[0]], { w: 2 }); }
      const hp = shape(0, 0, 62, 76); fill(hp, '#fff'); wash(shape(0, 10, 58, 70), '#c49a6c', .5); wash(shape(0, 30, 34, 40), '#f3e6d0', .7); hatch(shape(30, 24, 30, 44), -.8, 4.5, .2); ink(ell(0, 0, 62, 76), { w: 2.3 });
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) ink([[-14 + j * 14, 30 + i * 11], [-7 + j * 14, 35 + i * 11], [0 + j * 14, 30 + i * 11]], { w: 1, n: 1, a: .6 });
      for (const s of [-1, 1]) { const r = shape(s * 22, -26, 28, 28); fill(r, '#fff'); wash(r, '#f39a2e', .55); ink(ell(s * 22, -26, 28, 28), { w: 1.6, n: 1 }); }
      eyes(st, 0, -26, 19, 20, 22);
      const bk = [[-8, -4], [8, -4], [0, 12]]; fill(bk, '#fff'); wash(bk, '#e2701e', .9, 1); ink([...bk, bk[0]], { w: 1.8 }); if (st.mouth === 'o' || st.mouth === 'laugh') fill(shape(0, 16, 5, 4), '#3a1418');
      for (const s of [-1, 1]) { const w = [[s * 56, -6], [s * 72, 30 + (st.cheer + st.wave) * -30 * (s > 0 ? 1 : .3)], [s * 50, 58]]; fill(w, '#fff'); wash(w, '#9a6a42', .7); ink(w, { w: 2 }); }
      ctx.restore(); fx(st, hy);
  } },
  { name: 'فيلو', draw(st) {
      const B = legsAndBody(st, { legLen: 30, bodyRx: 34, bodyRy: 38, bodyTint: '#a9b4c0', legGap: 15, footW: 19, legW: 3 });
      wash(shape(0, B.by + 4, 30, 34), '#a9b4c0', .45);
      const hy = B.top - 46 + st.headBob;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 50, -4); ctx.rotate(s * (st.ear * .5 + Math.sin(st.t * 2.4 + s) * .08)); const e = shape(s * 22, 4, 40, 50); fill(e, '#fff'); wash(e, '#a9b4c0', .6); wash(shape(s * 24, 6, 26, 36), '#f2b0bc', .45); ink(ell(s * 22, 4, 40, 50), { w: 2.2 }); ctx.restore(); }
      const hp = shape(0, 0, 54, 50); fill(hp, '#fff'); wash(hp, '#a9b4c0', .6); hatch(shape(26, 14, 26, 28), -.8, 4.5, .2); ink(ell(0, 0, 54, 50), { w: 2.3 });
      eyes(st, 0, -14, 15, 17, 19);
      const sw = Math.sin(st.t * 2) * 6 + (st.cheer + st.wave + st.marks) * -26, tr = [[-12, 14], [-14, 46], [-6, 74], [10 + sw * .4, 92 + sw * .3], [24 + sw, 82 + sw * .8]], tr2 = [[12, 14], [10, 44], [12, 66], [18 + sw * .4, 76 + sw * .3], [22 + sw, 72 + sw * .8]];
      fill([...tr, ...tr2.slice().reverse()], '#fff'); wash([...tr, ...tr2.slice().reverse()], '#a9b4c0', .6); ink(tr, { w: 2.2 }); ink(tr2, { w: 2 }); for (let k = 0; k < 4; k++) line(-12, 30 + k * 12, 10, 30 + k * 11, { w: .9, n: 1, a: .6 });
      if (st.mouth !== 'smile') mouth(st, -26, 30, 16); else ink([[-30, 26], [-24, 34], [-16, 30]], { w: 1.6 });
      ctx.restore(); fx(st, hy);
  } },
  { name: 'زروف', draw(st) {
      const B = legsAndBody(st, { legLen: 54, bodyRx: 24, bodyRy: 30, bodyTint: '#f4c95a', legGap: 9, footW: 12, legW: 2.4 });
      wash(shape(0, B.by, 22, 28), '#f4c95a', .55); for (let k = 0; k < 5; k++) wash(shape(-12 + (k % 3) * 12, B.by - 14 + Math.floor(k / 3) * 18, 6, 5), '#b8692a', .7, 1.5);
      const sway = Math.sin(st.t * 1.4) * 6 + st.tilt * 40, nk = [[-8, B.top + 6], [-10 + sway * .3, B.top - 40], [-8 + sway, B.top - 86]], nk2 = [[10, B.top + 6], [8 + sway * .3, B.top - 40], [8 + sway, B.top - 86]];
      fill([...nk, ...nk2.slice().reverse()], '#fff'); wash([...nk, ...nk2.slice().reverse()], '#f4c95a', .7); for (let k = 0; k < 4; k++) wash(shape(sway * (.2 + k * .2) + (k % 2 ? 2 : -2), B.top - 10 - k * 22, 5, 7), '#b8692a', .75, 1.5); ink(nk, { w: 2.1 }); ink(nk2, { w: 2.1 });
      for (let k = 0; k < 7; k++) line(-12 + sway * (k / 7), B.top - 8 - k * 12, -18 + sway * (k / 7), B.top - 14 - k * 12, { w: 1.2, n: 1, col: '#8a4a18' });
      const hy = B.top - 112 + st.headBob;
      ctx.save(); ctx.translate(sway, hy); ctx.rotate(st.tilt);
      for (const s of [-1, 1]) { line(s * 12, -26, s * 16, -52 - st.ear * 6, { w: 2.2 }); fill(shape(s * 16, -54 - st.ear * 6, 6, 6), '#b8692a'); ink(ell(s * 16, -54 - st.ear * 6, 6, 6), { w: 1.4, n: 1 }); const e = shape(s * 38, -18, 14, 7, s * .4); fill(e, '#fff'); wash(e, '#f4c95a', .7); ink(ell(s * 38, -18, 14, 7, { rot: s * .4 }), { w: 1.8 }); }
      const hp = shape(0, 0, 34, 38); fill(hp, '#fff'); wash(hp, '#f4c95a', .7); wash(shape(0, 22, 22, 16), '#e9b98a', .6); ink(ell(0, 0, 34, 38), { w: 2.2 });
      eyes(st, 0, -10, 13, 15, 14); fill(shape(-6, 22, 2, 2), INK); fill(shape(6, 22, 2, 2), INK); mouth(st, 0, 30, 14);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'بطروق', draw(st) {
      const B = legsAndBody(st, { legLen: 22, bodyRx: 4, bodyRy: 4, legGap: 12, feet: 'orange', legW: 2.4 });
      const hy = -96 + st.headBob;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      const hp = shape(0, 0, 56, 76); fill(hp, '#fff'); wash(hp, '#2d3440', .8, 2); const face = [[-44, -8], [-30, -52], [0, -40], [30, -52], [44, -8], [36, 50], [0, 66], [-36, 50]]; fill(face, '#fff'); wash(face, '#f4efe6', .4); hatch(shape(30, 20, 24, 40), -.8, 4.5, .15); ink(ell(0, 0, 56, 76), { w: 2.3 }); ink([...face, face[0]], { w: 1.4, n: 1, closed: true });
      eyes(st, 0, -24, 15, 17, 17);
      const bk = [[-12, -2], [12, -2], [0, 16]]; fill(bk, '#fff'); wash(bk, '#f39a2e', .95, 1); ink([...bk, bk[0]], { w: 1.8 }); if (st.mouth === 'o' || st.mouth === 'laugh') fill(shape(0, 20, 5, 4), '#3a1418');
      blush(-28, 4, 9, '#f28aa0'); blush(28, 4, 9, '#f28aa0');
      for (const s of [-1, 1]) { const up = (s > 0 ? st.wave : 0) + st.cheer; const fl = [[s * 50, -10], [s * (70 + up * 10), 24 - up * 50], [s * 54, 40]]; fill(fl, '#fff'); wash(fl, '#2d3440', .85, 1.5); ink(fl, { w: 2 }); }
      // little scarf
      const sc = [[-40, 30], [0, 40], [40, 30], [40, 40], [0, 50], [-40, 40]]; fill(sc, '#fff'); wash(sc, '#e8524a', .85, 1.5); ink([...sc, sc[0]], { w: 1.6, closed: true }); const tl = [[20, 44], [30, 70], [40, 68], [32, 42]]; fill(tl, '#fff'); wash(tl, '#e8524a', .85, 1.5); ink([...tl, tl[0]], { w: 1.4, closed: true });
      ctx.restore(); fx(st, hy);
  } },
  { name: 'جمّول', draw(st) {
      const B = legsAndBody(st, { legLen: 50, bodyRx: 40, bodyRy: 26, bodyTint: '#d9a866', legGap: 18, footW: 14, legW: 2.4 });
      wash(shape(0, B.by, 36, 22), '#d9a866', .55);
      const hump = shape(-6, B.top + 4, 24, 20); fill(hump, '#fff'); wash(hump, '#d9a866', .7); ink(ell(-6, B.top + 2, 24, 20, { over: 0, start: Math.PI * 1.05 }), { w: 2.2 });
      const sw = Math.sin(st.t * 1.6) * 4 + st.tilt * 30, nk = [[26, B.by - 8], [44, B.top - 18], [46 + sw, B.top - 56]], nk2 = [[38, B.by + 6], [58, B.top - 14], [62 + sw, B.top - 54]];
      fill([...nk, ...nk2.slice().reverse()], '#fff'); wash([...nk, ...nk2.slice().reverse()], '#d9a866', .7); ink(nk, { w: 2.1 }); ink(nk2, { w: 2.1 });
      // a red-and-white shmagh tied round the neck
      const sh = [[34, B.top - 10], [64, B.top - 6], [66, B.top + 6], [36, B.top + 2]]; fill(sh, '#fff'); ctx.save(); path(sh, true); ctx.clip(); for (let k = -4; k < 8; k++) { line(30 + k * 6, B.top - 14, 40 + k * 6, B.top + 10, { w: 1.6, n: 1, col: '#d22a2a', a: .8 }); line(30 + k * 6, B.top + 10, 40 + k * 6, B.top - 14, { w: 1.6, n: 1, col: '#d22a2a', a: .8 }); } ctx.restore(); ink([...sh, sh[0]], { w: 1.6, closed: true });
      const tail = [[34, B.top + 2], [30, B.top + 26], [42, B.top + 24], [46, B.top + 4]]; fill(tail, '#fff'); wash(tail, '#d22a2a', .6, 1); ink([...tail, tail[0]], { w: 1.3, closed: true });
      ink([[-40, B.by - 6], [-52, B.by + 6], [-48, B.by + 20]], { w: 1.6 });
      const hy = B.top - 76 + st.headBob;
      ctx.save(); ctx.translate(54 + sw, hy); ctx.rotate(st.tilt + .05);
      for (const s of [-1, 1]) { const e = shape(s * 22 - 6, -30, 6, 12, s * .5); fill(e, '#fff'); wash(e, '#d9a866', .7); ink(ell(s * 22 - 6, -30, 6, 12, { rot: s * .5 }), { w: 1.6 }); }
      const hp = [[-34, -18], [-14, -34], [22, -30], [40, -8], [44, 22], [26, 36], [-4, 30], [-28, 12]]; fill(hp, '#fff'); wash(hp, '#d9a866', .7); hatch([[10, 0], [40, -8], [44, 22], [26, 36]], -.8, 4.5, .2); ink([...hp, hp[0]], { w: 2.2, closed: true });
      eyes(st, -6, -12, 13, 15, 13); ink([[-10, -24], [-2, -27], [6, -24]], { w: 1.4, n: 1 }); fill(shape(30, 8, 3, 2), INK); fill(shape(38, 8, 3, 2), INK);
      if (st.mouth === 'smile') ink([[14, 24], [28, 30], [40, 24]], { w: 1.8 }); else mouth(st, 28, 22, 14);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'ثعلوب', draw(st) {
      const tsw = Math.sin(st.t * 3) * .2; ctx.save(); ctx.translate(20, -40); ctx.rotate(-.9 + tsw); const tl = shape(0, -32, 18, 36); fill(tl, '#fff'); wash(tl, '#ef8a2c', .8); fill(shape(0, -62, 10, 9), '#fff'); ink(ell(0, -32, 18, 36), { w: 2 }); ctx.restore();
      const B = legsAndBody(st, { legLen: 38, bodyRx: 22, bodyRy: 30, bodyTint: '#ef8a2c', footW: 14 });
      wash(shape(-4, B.by - 4, 18, 26), '#ef8a2c', .55); fill(shape(0, B.by + 4, 10, 16), '#fff', .8);
      arms(st, [16, B.top + 10], [[-10, B.by + 6], [12, B.by + 6]], { waveSide: 1 });
      const hy = B.top - 44 + st.headBob;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      for (const s of [-1, 1]) { const tri = [[s * 14, -36], [s * 46, -76 - st.ear * 8], [s * 48, -22]]; fill(tri, '#fff'); wash(tri, '#ef8a2c', .85); fill([[s * 40, -62 - st.ear * 6], [s * 46, -76 - st.ear * 8], [s * 47, -60]], INK, .85); ink([...tri, tri[0]], { w: 2 }); }
      const hp = [[-50, -16], [-26, -40], [26, -40], [50, -16], [44, 10], [10, 34], [0, 40], [-10, 34], [-44, 10]]; fill(hp, '#fff'); wash(hp, '#ef8a2c', .8); const ck = [[-44, 8], [-14, 4], [0, 40], [14, 4], [44, 8], [10, 34], [-10, 34]]; fill(ck, '#fff', .9); ink([...hp, hp[0]], { w: 2.2, closed: true });
      eyes(st, 0, -14, 14, 16, 17); fill(shape(0, 30, 6, 4.5), INK); mouth(st, 0, 36, 12); whiskers(-10, 30, -1, 2, 30); whiskers(10, 30, 1, 2, 30);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'قرقور', draw(st) {
      ink([[16, -24], [40, -30], [46, -54], [36, -66], [26, -58], [32, -50]], { w: 2 });
      const B = legsAndBody(st, { legLen: 36, bodyRx: 24, bodyRy: 30, bodyTint: '#9a6a42', footW: 15 });
      wash(shape(0, B.by, 20, 26), '#9a6a42', .55); fill(shape(0, B.by + 4, 13, 18), '#fff', .7); wash(shape(0, B.by + 4, 13, 18), '#f0c9a0', .5);
      const bn = [[-34, B.by - 16], [-20, B.by - 4], [-4, B.by - 6], [8, B.by - 18], [-2, B.by - 10], [-20, B.by - 10]]; fill(bn, '#fff'); wash(bn, '#f7d046', .9, 1.5); ink([...bn, bn[0]], { w: 1.8, closed: true }); fill(shape(-34, B.by - 16, 3, 3), '#5a3a18');
      arms(st, [16, B.top + 10], [[-26, B.by - 8], [2, B.by - 8]], { waveSide: 1 });
      const hy = B.top - 46 + st.headBob;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      for (const s of [-1, 1]) { const e = shape(s * 52, -2, 18, 20); fill(e, '#fff'); wash(e, '#9a6a42', .7); wash(shape(s * 52, -2, 10, 12), '#f0c9a0', .7); ink(ell(s * 52, -2, 18, 20), { w: 2 }); }
      const hp = shape(0, 0, 48, 46); fill(hp, '#fff'); wash(hp, '#9a6a42', .75); ink(ell(0, 0, 48, 46), { w: 2.2 }); fur(0, 0, 48, 46, Math.PI * 1.3, Math.PI * 1.7, 6, 8);
      const face = [[-34, -16], [-10, -20], [0, -12], [10, -20], [34, -16], [34, 14], [0, 38], [-34, 14]]; fill(face, '#fff'); wash(face, '#f0c9a0', .75); ink([...face, face[0]], { w: 1.4, n: 1, closed: true });
      eyes(st, 0, -4, 13, 15, 15); fill(shape(-4, 14, 2, 2), INK); fill(shape(4, 14, 2, 2), INK); mouth(st, 0, 24, 24);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'أسدو', draw(st) {
      ink([[18, -20], [42, -26], [52, -12]], { w: 2 }); const tf = shape(54, -10, 7, 9); fill(tf, '#fff'); wash(tf, '#b8692a', .8); ink(ell(54, -10, 7, 9), { w: 1.6, n: 1 });
      const B = legsAndBody(st, { legLen: 36, bodyRx: 26, bodyRy: 32, bodyTint: '#f4c95a', footW: 16 });
      wash(shape(0, B.by, 22, 28), '#f4c95a', .5);
      arms(st, [18, B.top + 10], [[-14, B.by + 10], [14, B.by + 10]], { waveSide: 1, thick: true });
      const hy = B.top - 50 + st.headBob;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      const mane = shape(0, 4, 74, 70); fill(mane, '#fff'); wash(mane, '#e2802a', .75, 4); wash(shape(0, 4, 66, 62), '#c9601a', .35, 4);
      const mk = 1 + st.marks * .3; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, r0 = 50, r1 = (66 + R() * 18) * mk; line(Math.cos(a) * r0, 4 + Math.sin(a) * r0, Math.cos(a + J(.15)) * r1, 4 + Math.sin(a + J(.15)) * r1, { w: 1.4, n: 1, a: .8 }); }
      for (const s of [-1, 1]) { const e = shape(s * 34, -34, 11, 11); fill(e, '#fff'); wash(e, '#f4c95a', .8); ink(ell(s * 34, -34, 11, 11), { w: 1.8 }); }
      const hp = shape(0, 4, 48, 46); fill(hp, '#fff'); wash(hp, '#f4c95a', .7); hatch(shape(24, 18, 24, 26), -.8, 4.5, .2); ink(ell(0, 4, 48, 46), { w: 2.2 });
      eyes(st, 0, -8, 15, 17, 17); fill([[-9, 14], [9, 14], [0, 22]], '#7a3a20'); ink([[-9, 14], [9, 14], [0, 22], [-9, 14]], { w: 1.4, n: 1 }); mouth(st, 0, 30, 22); whiskers(-12, 24, -1, 2, 30); whiskers(12, 24, 1, 2, 30);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'بندوش', draw(st) {
      const B = legsAndBody(st, { legLen: 30, bodyRx: 34, bodyRy: 38, legGap: 14, footW: 19, legW: 3.4 });
      const blk = [[-34, B.top + 10], [34, B.top + 10], [30, B.top + 26], [-30, B.top + 26]]; fill(blk, INK, .85); ink([...blk, blk[0]], { w: 1.6, closed: true });
      egg(0, B.by + 6, 15, 20, 0, '#86c35a'); wash(shape(-4, B.by - 2, 6, 4), '#f06e8e', .8, 1);
      arms(st, [28, B.top + 14], [[-14, B.by + 8], [14, B.by + 8]], { waveSide: 1, thick: true, w: 4 });
      const hy = B.top - 50 + st.headBob;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      for (const s of [-1, 1]) { const e = shape(s * 44, -40, 17, 16); scribbleFill(e); }
      const hp = shape(0, 0, 58, 52); fill(hp, '#fff'); hatch(shape(28, 16, 28, 30), -.8, 4.5, .18); ink(ell(0, 0, 58, 52), { w: 2.3 }); fur(0, 0, 58, 52, Math.PI * 1.25, Math.PI * 1.75, 6, 8);
      for (const s of [-1, 1]) scribbleFill(shape(s * 22, -8, 20, 24, s * -.5), INK, .8);
      eyes(st, 0, -8, 15, 17, 21); const nose = shape(0, 16, 11, 8); scribbleFill(nose); mouth(st, 0, 28, 20);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'بقورة', draw(st) {
      ink([[24, -40], [40, -30], [46, -48]], { w: 1.8 }); fill(shape(46, -50, 5, 7), INK, .8);
      const B = legsAndBody(st, { legLen: 36, bodyRx: 30, bodyRy: 32, legGap: 12, footW: 16 });
      for (const [x, y, r] of [[-12, -6, 12], [14, 10, 9], [4, -22, 7]]) scribbleFill(shape(x, B.by + y, r, r * .8, .4), INK, .85);
      const ud = shape(0, B.by + 28, 12, 7); fill(ud, '#fff'); wash(ud, '#f2a3b4', .8); ink(ell(0, B.by + 28, 12, 7), { w: 1.4, n: 1 });
      arms(st, [22, B.top + 12], [[-16, B.by + 4], [16, B.by + 4]], { waveSide: 1 });
      const hy = B.top - 48 + st.headBob;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      for (const s of [-1, 1]) { ink([[s * 20, -36], [s * 34, -52], [s * 30, -66]], { w: 2.6 }); const e = shape(s * 52, -20, 18, 9, s * .3); fill(e, '#fff'); wash(shape(s * 52, -18, 12, 5, s * .3), '#f2a3b4', .6); ink(ell(s * 52, -20, 18, 9, { rot: s * .3 }), { w: 1.8 }); }
      const hp = shape(0, 0, 46, 46); fill(hp, '#fff'); scribbleFill(shape(22, -22, 16, 14, .5), INK, .85); hatch(shape(22, 14, 22, 26), -.8, 4.5, .18); ink(ell(0, 0, 46, 46), { w: 2.2 });
      eyes(st, 0, -14, 14, 16, 16);
      const mz = shape(0, 26, 36, 22); fill(mz, '#fff'); wash(mz, '#f2a3b4', .75); ink(ell(0, 26, 36, 22), { w: 2 }); fill(shape(-12, 22, 4, 5), INK); fill(shape(12, 22, 4, 5), INK); mouth(st, 0, 36, 16);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'نمورة', draw(st) {
      ink([[20, -26], [44, -22], [56, -44], [50, -60]], { w: 2.2 }); for (let k = 0; k < 3; k++) line(42 + k * 4, -24 - k * 10, 50 + k * 4, -28 - k * 10, { w: 1.6, n: 1 });
      const B = legsAndBody(st, { legLen: 36, bodyRx: 26, bodyRy: 32, bodyTint: '#f08a2a', footW: 15 });
      wash(shape(0, B.by, 22, 28), '#f08a2a', .6); fill(shape(0, B.by + 6, 12, 18), '#fff', .85); for (let k = 0; k < 4; k++) { line(-24, B.by - 18 + k * 12, -12, B.by - 14 + k * 12, { w: 1.8, n: 1 }); line(24, B.by - 18 + k * 12, 12, B.by - 14 + k * 12, { w: 1.8, n: 1 }); }
      arms(st, [18, B.top + 10], [[-14, B.by + 8], [14, B.by + 8]], { waveSide: 1 });
      const hy = B.top - 48 + st.headBob;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      for (const s of [-1, 1]) { const e = shape(s * 38, -36, 13, 13); fill(e, '#fff'); wash(e, '#f08a2a', .85); fill(shape(s * 38, -36, 6, 6), '#fff'); ink(ell(s * 38, -36, 13, 13), { w: 1.8 }); }
      const hp = shape(0, 0, 52, 46); fill(hp, '#fff'); wash(hp, '#f08a2a', .8); fill(shape(0, 18, 30, 20), '#fff', .9); ink(ell(0, 0, 52, 46), { w: 2.2 });
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) line(s * 52, -10 + k * 10, s * 36, -6 + k * 10, { w: 2, n: 1 });
      for (let k = 0; k < 3; k++) line(-8 + k * 8, -46, -6 + k * 7, -30, { w: 2, n: 1 });
      eyes(st, 0, -10, 14, 16, 17); fill([[-8, 10], [8, 10], [0, 17]], '#e2626a'); ink([[-8, 10], [8, 10], [0, 17], [-8, 10]], { w: 1.2, n: 1 }); mouth(st, 0, 24, 20); whiskers(-12, 18, -1, 2, 34); whiskers(12, 18, 1, 2, 34);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'تمسوح', draw(st) {
      const tl = [[18, -30], [52, -24], [74, -8], [40, -14], [20, -16]]; fill(tl, '#fff'); wash(tl, '#6fb24a', .8); ink([...tl, tl[0]], { w: 2, closed: true });
      const B = legsAndBody(st, { legLen: 28, bodyRx: 28, bodyRy: 34, bodyTint: '#6fb24a', footW: 18, legGap: 13 });
      wash(shape(0, B.by, 24, 30), '#6fb24a', .65); const bel = shape(0, B.by + 4, 14, 24); fill(bel, '#fff', .85); wash(bel, '#e8e2a0', .6); for (let k = 0; k < 4; k++) line(-12, B.by - 12 + k * 10, 12, B.by - 12 + k * 10, { w: 1, n: 1 });
      arms(st, [22, B.top + 12], [[-16, B.by - 2], [16, B.by - 2]], { waveSide: 1 });
      const hy = B.top - 34 + st.headBob, open = st.mouth === 'o' || st.mouth === 'laugh' ? 14 : 0;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      const top = [[-44, -4], [-34, -34], [34, -34], [44, -10], [78, -2], [80, 8], [-44, 8]]; fill(top, '#fff'); wash(top, '#6fb24a', .85); ink([...top, top[0]], { w: 2.2, closed: true });
      for (let k = 0; k < 7; k++) fill([[-26 + k * 14, 8], [-20 + k * 14, 8], [-23 + k * 14, 15]], '#fff');
      const jaw = [[-40, 10 + open], [78, 12 + open * .5], [70, 24 + open], [-36, 26 + open]]; fill(jaw, '#fff'); wash(jaw, '#6fb24a', .8); ink([...jaw, jaw[0]], { w: 2, closed: true }); if (open) fill([[-34, 10], [74, 9], [70, 12 + open * .5], [-34, 10 + open]], '#3a1418', .9);
      for (const s of [-1, 1]) { const e = shape(s * 18, -38, 16, 14); fill(e, '#fff'); wash(e, '#6fb24a', .8); ink(ell(s * 18, -38, 16, 14), { w: 2 }); }
      eyes(st, 0, -40, 12, 13, 18); fill(shape(70, -2, 2.5, 2), INK); fill(shape(76, 0, 2.5, 2), INK);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'سلحوف', draw(st) {
      const B = legsAndBody(st, { legLen: 22, bodyRx: 4, bodyRy: 4, legGap: 22, footW: 15, legW: 4 });
      const sh = shape(0, -50, 58, 42); fill(sh, '#fff'); wash(sh, '#7c9a4a', .75); hatch(shape(22, -40, 32, 30), -.8, 4.5, .2);
      for (const [x, y] of [[0, -62], [-28, -48], [28, -48], [-14, -30], [14, -30]]) { const hx = []; for (let k = 0; k < 6; k++) hx.push([x + Math.cos(k * 1.047) * 13, y + Math.sin(k * 1.047) * 11]); wash(hx, '#c9a256', .6, 1.5); ink([...hx, hx[0]], { w: 1.4, n: 1, closed: true }); }
      ink(ell(0, -50, 58, 42), { w: 2.3 }); line(-60, -24, 60, -24, { w: 2, bow: -.04 });
      const hy = -74 + st.headBob - st.marks * 6;
      ctx.save(); ctx.translate(-52 + (st.wave + st.cheer) * -4, hy); ctx.rotate(st.tilt - .1);
      const nk = [[18, 30], [6, 10], [12, 4], [26, 22]]; fill(nk, '#fff'); wash(nk, '#9cc06a', .8); ink(nk, { w: 1.8 });
      const hp = shape(0, 0, 30, 26); fill(hp, '#fff'); wash(hp, '#9cc06a', .8); ink(ell(0, 0, 30, 26), { w: 2.1 });
      eyes(st, -2, -6, 10, 12, 11); mouth(st, -4, 10, 14);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'كنغور', draw(st) {
      const tl = [[16, -16], [52, -4], [70, 0], [48, -12], [20, -30]]; fill(tl, '#fff'); wash(tl, '#c88a52', .75); ink([...tl, tl[0]], { w: 2, closed: true });
      const B = legsAndBody(st, { legLen: 40, bodyRx: 26, bodyRy: 36, bodyTint: '#c88a52', footW: 22, legW: 2.6 });
      wash(shape(0, B.by, 22, 32), '#c88a52', .6); const pouch = [[-16, B.by + 4], [16, B.by + 4], [12, B.by + 26], [-12, B.by + 26]]; fill(pouch, '#fff'); wash(pouch, '#e8c49a', .8); ink(pouch, { w: 1.6 });
      // a joey peeking from the pouch
      const jy = B.by - 2 + Math.sin(st.t * 3) * 2; fill(shape(0, jy, 9, 8), '#fff'); wash(shape(0, jy, 9, 8), '#c88a52', .8); ink(ell(0, jy, 9, 8), { w: 1.4, n: 1 }); fill(shape(-3, jy - 1, 1.6, 1.8), INK); fill(shape(3, jy - 1, 1.6, 1.8), INK); line(-6, jy - 6, -8, jy - 14, { w: 1.4, n: 1 }); line(6, jy - 6, 8, jy - 14, { w: 1.4, n: 1 });
      arms(st, [18, B.top + 12], [[-20, B.by - 6], [20, B.by - 6]], { waveSide: 1 });
      const hy = B.top - 44 + st.headBob;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 22, -34); ctx.rotate(s * (.25 + st.ear * .3)); const e = shape(0, -22, 10, 24); fill(e, '#fff'); wash(e, '#c88a52', .75); wash(shape(0, -20, 5, 16), '#f2a3a3', .6); ink(ell(0, -22, 10, 24), { w: 1.9 }); ctx.restore(); }
      const hp = [[-38, -12], [-20, -38], [20, -38], [38, -12], [34, 16], [10, 36], [-10, 36], [-34, 16]]; fill(hp, '#fff'); wash(hp, '#c88a52', .75); ink([...hp, hp[0]], { w: 2.2, closed: true });
      eyes(st, 0, -12, 13, 15, 15); fill(shape(0, 22, 7, 5), INK); mouth(st, 0, 30, 14);
      ctx.restore(); fx(st, hy);
  } },
  { name: 'سنجوب', draw(st) {
      const tsw = Math.sin(st.t * 2.4) * .12; ctx.save(); ctx.translate(16, -24); ctx.rotate(tsw); const tl = [[0, 0], [30, -10], [44, -50], [30, -90], [6, -96], [16, -70], [20, -40]]; fill(tl, '#fff'); wash(tl, '#d0743a', .8); fur(24, -50, 16, 40, 0, Math.PI * 2, 18, 8); ink([...tl, tl[0]], { w: 2, closed: true }); ctx.restore();
      const B = legsAndBody(st, { legLen: 32, bodyRx: 22, bodyRy: 28, bodyTint: '#d0743a', footW: 14 });
      wash(shape(0, B.by, 18, 24), '#d0743a', .6); fill(shape(0, B.by + 4, 11, 16), '#fff', .85);
      const nut = shape(0, B.by - 2, 12, 10); fill(nut, '#fff'); wash(nut, '#8a5a2a', .9); ink(ell(0, B.by - 2, 12, 10), { w: 1.6 }); const cap = [[-12, B.by - 6], [12, B.by - 6], [8, B.by - 14], [-8, B.by - 14]]; fill(cap, '#fff'); wash(cap, '#5a3a18', .85); ink([...cap, cap[0]], { w: 1.2, n: 1, closed: true });
      arms(st, [15, B.top + 10], [[-12, B.by - 2], [12, B.by - 2]], { waveSide: 1 });
      const hy = B.top - 42 + st.headBob;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      for (const s of [-1, 1]) { const tri = [[s * 16, -30], [s * 30, -60 - st.ear * 6], [s * 40, -24]]; fill(tri, '#fff'); wash(tri, '#d0743a', .85); ink([...tri, tri[0]], { w: 1.9 }); for (let k = 0; k < 3; k++) line(s * 30, -58, s * (28 + k * 3), -70 - k * 2, { w: 1, n: 1 }); }
      const hp = shape(0, 0, 44, 40); fill(hp, '#fff'); wash(hp, '#d0743a', .8); for (const s of [-1, 1]) fill(shape(s * 22, 16, 18, 14), '#fff', .9); ink(ell(0, 0, 44, 40), { w: 2.2 });
      eyes(st, 0, -10, 14, 16, 16); fill(shape(0, 12, 5, 3.5), INK); mouth(st, 0, 20, 16); fill([[-5, 22], [5, 22], [5, 30], [-5, 30]], '#fff'); ink([[-5, 22], [-5, 30], [5, 30], [5, 22]], { w: 1.1, n: 1 });
      ctx.restore(); fx(st, hy);
  } },
  { name: 'صقور', draw(st) {
      const B = legsAndBody(st, { legLen: 30, bodyRx: 4, bodyRy: 4, legGap: 10, feet: 'orange', legW: 2.6 });
      const hy = -104 + st.headBob;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      const bd = shape(0, 20, 46, 66); fill(bd, '#fff'); wash(bd, '#8a6440', .75); wash(shape(0, 34, 30, 44), '#f2e4cc', .85); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) ink([[-16 + j * 14, 20 + i * 12], [-9 + j * 14, 24 + i * 12], [-2 + j * 14, 20 + i * 12]], { w: 1.2, n: 1, a: .7 }); ink(ell(0, 20, 46, 66), { w: 2.2 });
      for (const s of [-1, 1]) { const up = (s > 0 ? st.wave : 0) + st.cheer * .7; const w = [[s * 40, -10], [s * (64 + up * 20), 30 - up * 60], [s * 46, 70]]; fill(w, '#fff'); wash(w, '#6a4a2c', .8); ink(w, { w: 2.1 }); for (let k = 0; k < 3; k++) line(s * 46, 20 + k * 14, s * (58 + up * 8), 26 + k * 14 - up * 20, { w: 1, n: 1 }); }
      const hp = shape(0, -34, 36, 32); fill(hp, '#fff'); wash(hp, '#8a6440', .8); ink(ell(0, -34, 36, 32), { w: 2.2 });
      // falconer's hood strap colours and a hooked beak
      line(-34, -46, 34, -46, { w: 2.4, col: '#c22a2a', bow: -.06 });
      eyes(st, 0, -38, 12, 13, 13); const bk = [[-8, -26], [10, -26], [6, -10], [0, -6]]; fill(bk, '#fff'); wash(bk, '#f2c230', .95, 1); ink([...bk, bk[0]], { w: 1.8, closed: true }); line(6, -10, 2, -4, { w: 1.6, n: 1 });
      ctx.restore(); fx(st, hy - 30);
  } },
  { name: 'مهاوي', draw(st) {
      ink([[24, -40], [36, -34], [38, -48]], { w: 1.6 }); fill(shape(38, -50, 4, 7), INK, .8);
      const B = legsAndBody(st, { legLen: 50, bodyRx: 30, bodyRy: 26, legGap: 12, footW: 10, legW: 2 });
      hatch(shape(0, B.by + 10, 28, 14), -.6, 4, .25); for (const s of [-1, 1]) wash(shape(0, B.by + 24, 20, 4), '#8a8070', .35);
      arms(st, [22, B.top + 10], [[-16, B.by - 2], [16, B.by - 2]], { waveSide: 1 });
      const hy = B.top - 42 + st.headBob;
      ctx.save(); ctx.translate(0, hy); ctx.rotate(st.tilt);
      // long straight Arabian oryx horns with rings
      for (const s of [-1, 1]) { line(s * 10, -30, s * 26, -118, { w: 3 }); line(s * 14, -30, s * 30, -116, { w: 1.6, n: 1 }); for (let k = 0; k < 7; k++) line(s * (10 + k * 2), -38 - k * 9, s * (15 + k * 2), -38 - k * 9, { w: 1, n: 1 }); const e = shape(s * 38, -18, 15, 7, s * .35); fill(e, '#fff'); ink(ell(s * 38, -18, 15, 7, { rot: s * .35 }), { w: 1.8 }); }
      const hp = [[-28, -26], [28, -26], [24, 20], [10, 40], [-10, 40], [-24, 20]]; fill(hp, '#fff'); ink([...hp, hp[0]], { w: 2.2, closed: true });
      for (const s of [-1, 1]) scribbleFill([[s * 22, -18], [s * 8, -2], [s * 10, 30], [s * 18, 22]], INK, .8); scribbleFill(shape(0, -16, 6, 7), INK, .8);
      eyes(st, 0, -6, 11, 13, 12); fill(shape(0, 32, 6, 4), INK); mouth(st, 0, 36, 12);
      ctx.restore(); fx(st, hy);
  } },
];

// ---------- actions and poses ----------
const ACTS = { 'يقفز': 1.1, 'يلوّح': 2.2, 'يرقص': 3.2, 'ينصدم': 1.6, 'يضحك': 2.2, 'يمشي': 3.2 };
function pose(a, t) {
  const st = { t, y: 0, sx: 1, sy: 1, lean: 0, tilt: 0, headBob: 0, blink: 0, eyeScale: 1, pupil: 1, mouth: 'smile', open: 0, wave: 0, cheer: 0, liftL: 0, liftR: 0, stepX: 0, ear: 0, marks: 0, laugh: 0, music: 0, happy: 0, lookX: a.look[0], lookY: a.look[1], cross: 0, x: 0 };
  const br = Math.sin(t * 2.2 + a.phase); st.sy = 1 + br * .015; st.headBob = br * 1.5; st.tilt = Math.sin(t * .8 + a.phase) * .04; st.ear = Math.sin(t * 1.5 + a.phase) * .15;
  st.blink = a.blink;
  if (a.act) {
    const p = (t - a.t0) / ACTS[a.act], q = clamp(p, 0, 1), env = Math.sin(Math.PI * q);
    if (a.act === 'يقفز') {
      if (q < .22) { const k = ease(q / .22); st.sy = 1 - .16 * k; st.sx = 1 + .12 * k; }
      else if (q < .78) { const k = (q - .22) / .56; st.y = -Math.sin(Math.PI * k) * 90; st.sy = 1.08; st.sx = .94; st.liftL = st.liftR = 10 * Math.sin(Math.PI * k); st.cheer = Math.sin(Math.PI * k); st.mouth = 'laugh'; st.ear = -.4; }
      else { const k = (q - .78) / .22; st.sy = 1 - .12 * Math.sin(Math.PI * k); st.sx = 1 + .1 * Math.sin(Math.PI * k); }
    } else if (a.act === 'يلوّح') { st.wave = clamp(env * 3, 0, 1); st.tilt = .12 * env; st.mouth = 'laugh'; st.ear = .3 * env; }
    else if (a.act === 'يرقص') { const k = clamp(env * 3, 0, 1); st.lean = Math.sin(t * 7) * .14 * k; st.y = -Math.abs(Math.sin(t * 7)) * 14 * k; st.liftL = Math.max(0, Math.sin(t * 7)) * 14 * k; st.liftR = Math.max(0, -Math.sin(t * 7)) * 14 * k; st.cheer = k; st.tilt = -Math.sin(t * 7) * .18 * k; st.happy = k; st.mouth = 'laugh'; st.music = k; st.ear = Math.sin(t * 14) * .3 * k; }
    else if (a.act === 'ينصدم') { const k = clamp(env * 2.5, 0, 1); st.eyeScale = 1 + .3 * k; st.pupil = 1 - .45 * k; st.mouth = 'o'; st.open = k; st.marks = k; st.ear = -.6 * k; st.y = -Math.sin(Math.PI * clamp(q / .35, 0, 1)) * 26; st.sy = 1 + .08 * k; st.sx = 1 - .05 * k; st.blink = 0; }
    else if (a.act === 'يضحك') { const k = clamp(env * 3, 0, 1); st.happy = k; st.mouth = 'laugh'; st.lean = Math.sin(t * 30) * .03 * k; st.y = -Math.abs(Math.sin(t * 15)) * 4 * k; st.laugh = k; st.tilt = .15 * k; }
    else if (a.act === 'يمشي') { const k = clamp(env * 3, 0, 1), w = t * 7; st.x = Math.sin(Math.PI * 2 * q) * 34; st.liftL = Math.max(0, Math.sin(w)) * 12 * k; st.liftR = Math.max(0, -Math.sin(w)) * 12 * k; st.y = -Math.abs(Math.sin(w)) * 5 * k; st.lean = Math.cos(Math.PI * 2 * q) * .08 * k; st.lookX = Math.cos(Math.PI * 2 * q) * k; st.stepX = Math.sin(w) * 3 * k; }
    if (p >= 1) a.act = null;
  }
  return st;
}

function render(c2, i, st, x, y, s, t, sel) {
  ctx = c2; const boil = reduce ? 0 : Math.floor(t * 9); seed = 1 + ((boil * 977 + i * 7919) % 2147480000);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (sel) { ctx.save(); ctx.globalAlpha = .7; ink(ell(0, 10, 70, 10, { over: .6 }), { w: 2.6, col: '#f39a2e', n: 1 }); ctx.restore(); }
  shadow(st, 48);
  ctx.translate(0, st.y); ctx.rotate(st.lean); ctx.scale(st.sx, st.sy);
  CH[i].draw(st);
  if (st._late) for (const [s0, h0, sd, o0] of st._late) drawArm(s0, h0, sd, o0, true);
  ctx.restore();
}
const actor = i => ({ i, act: null, t0: 0, x: 0, phase: Math.random() * 10, blinkT: 1 + Math.random() * 3, blink: 0, look: [0, 0], lookT: 0, hold: 2 + i * .7 });
g.AASketch = { CH, ACTS, pose, render, actor, PAPER, INK };
})(typeof window !== 'undefined' ? window : globalThis);

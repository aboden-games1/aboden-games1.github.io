// Aboden Assets — roblox/rbx-export.js — تصدير أصول حزمة روبلكس إلى Roblox Studio
// R.toModel(out) يرجع ملف .rbxmx (موديل XML): Model باسم الأصل، وداخله Model لكل جزء (أو لكل عظمة في الشخصيات)،
// وكل قطعة Part/WedgePart مثبتة (Anchored) ببلاستيك ناعم؛ الأضواء Neon والزجاج Glass.
// R.toPlace(list) يرجع ملف مكان .rbxlx فيه أرضية وكل الأصول مصفوفة للعرض.
// التحويل: 1 م = 1/0.28 ستد، ويُدار الأصل نصف لفة حتى يصير أمامه -Z (اتجاه LookVector في روبلكس).
(function (g) {
  'use strict';
  const AA = g.AA, R = AA.rbx;
  const MAT = { SmoothPlastic: 272, Neon: 288, Glass: 1568 };
  R.matOf = function (m) {
    m = m || {};
    if (m.emissive) return { mat: MAT.Neon, tr: 0, rf: 0 };
    if (m.kind === 'water') return { mat: MAT.Glass, tr: 0.3, rf: 0 };
    if (m.kind === 'glass') return { mat: MAT.Glass, tr: m.opacity != null ? 0.45 : 0.1, rf: (m.metalness || 0) >= 0.5 ? 0.3 : 0 };
    if ((m.metalness || 0) >= 0.4) return { mat: MAT.SmoothPlastic, tr: 0, rf: m.metalness >= 0.55 ? 0.35 : 0.18 };
    return { mat: MAT.SmoothPlastic, tr: 0, rf: 0 };
  };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const f = x => { const v = Math.round(x * 10000) / 10000; return Object.is(v, -0) ? '0' : String(v); };
  const c8 = c => { const b = c.map(x => Math.max(0, Math.min(255, Math.round(x * 255)))); return String(((255 << 24) >>> 0) + (b[0] << 16) + (b[1] << 8) + b[2]); };
  const SHAPE = { ball: 0, block: 1, cyl: 2, ell: 1 };
  const NAME = { ball: 'Ball', block: 'Block', cyl: 'Cylinder', ell: 'Sphere', wedge: 'Wedge' };

  function writer() { let n = 0; return { ref: () => 'RBX' + (n++).toString(16).toUpperCase(), get count() { return n; } }; }
  // قطعة واحدة: off = [x,z] إزاحة بالمتر، yaw = دوران إضافي حول Y
  function partXML(W, p, m, off, yaw) {
    const S = R.STUD, cy = Math.cos(yaw || 0), sy = Math.sin(yaw || 0);
    const tw = v => { const x = -v[0], z = -v[2]; return [x * cy + z * sy, v[1], -x * sy + z * cy]; }; // نصف لفة ثم دوران العرض
    const pc = tw(p.c), c = [(pc[0] + off[0]) * S, pc[1] * S, (pc[2] + off[1]) * S], [X, Y, Z] = p.ax.map(tw);
    const cf = `<X>${f(c[0])}</X><Y>${f(c[1])}</Y><Z>${f(c[2])}</Z><R00>${f(X[0])}</R00><R01>${f(Y[0])}</R01><R02>${f(Z[0])}</R02><R10>${f(X[1])}</R10><R11>${f(Y[1])}</R11><R12>${f(Z[1])}</R12><R20>${f(X[2])}</R20><R21>${f(Y[2])}</R21><R22>${f(Z[2])}</R22>`;
    const s = p.s.map(v => Math.max(0.001, v * S)), wedge = p.t === 'wedge';
    let x = `<Item class="${wedge ? 'WedgePart' : 'Part'}" referent="${W.ref()}"><Properties><string name="Name">${NAME[p.t]}</string><bool name="Anchored">true</bool>`;
    if (!wedge) x += `<token name="shape">${SHAPE[p.t]}</token>`;
    x += `<CoordinateFrame name="CFrame">${cf}</CoordinateFrame><Vector3 name="size"><X>${f(s[0])}</X><Y>${f(s[1])}</Y><Z>${f(s[2])}</Z></Vector3>`;
    x += `<Color3uint8 name="Color3uint8">${c8(p.col)}</Color3uint8><token name="Material">${m.mat}</token><token name="TopSurface">0</token><token name="BottomSurface">0</token>`;
    if (m.tr) x += `<float name="Transparency">${m.tr}</float>`;
    if (m.rf) x += `<float name="Reflectance">${m.rf}</float>`;
    x += '</Properties>';
    if (p.t === 'ell') x += `<Item class="SpecialMesh" referent="${W.ref()}"><Properties><string name="Name">Mesh</string><token name="MeshType">3</token></Properties></Item>`;
    return x + '</Item>';
  }
  // موديل الأصل: Model > Model لكل مجموعة > القطع
  R.modelXML = function (W, out, name, off, yaw) {
    off = off || [0, 0];
    const bones = out.skeleton ? out.skeleton.bones.map(b => b.name) : null, groups = {};
    for (const p of out.rbx.parts) { const key = bones ? (bones[p.bone] || 'root') : p.mat; (groups[key] = groups[key] || []).push(p); }
    let x = `<Item class="Model" referent="${W.ref()}"><Properties><string name="Name">${esc(name)}</string></Properties>`;
    for (const [key, list] of Object.entries(groups)) {
      const m = R.matOf(out.parts[list[0].mat] ? out.parts[list[0].mat].material : null);
      x += `<Item class="Model" referent="${W.ref()}"><Properties><string name="Name">${esc(key)}</string></Properties>`;
      for (const p of list) x += partXML(W, p, out.parts[p.mat] ? R.matOf(out.parts[p.mat].material) : m, off, yaw);
      x += '</Item>';
    }
    return x + '</Item>';
  };
  const HEAD = '<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://www.roblox.com/roblox.xsd" version="4">';
  R.toModel = function (out, name) { const W = writer(); return HEAD + R.modelXML(W, out, name || out.id) + '</roblox>'; };
  // مكان للعرض: items = [{ out, name, x, z, yaw }]
  R.toPlace = function (items, o) {
    o = o || {}; const W = writer(), S = R.STUD, size = (o.size || 200) * S;
    let x = HEAD + `<Item class="Workspace" referent="${W.ref()}"><Properties><string name="Name">Workspace</string></Properties>`;
    x += `<Item class="Part" referent="${W.ref()}"><Properties><string name="Name">Baseplate</string><bool name="Anchored">true</bool><bool name="Locked">true</bool><token name="shape">1</token><CoordinateFrame name="CFrame"><X>0</X><Y>${f(-0.5 * S)}</Y><Z>0</Z><R00>1</R00><R01>0</R01><R02>0</R02><R10>0</R10><R11>1</R11><R12>0</R12><R20>0</R20><R21>0</R21><R22>1</R22></CoordinateFrame><Vector3 name="size"><X>${f(size)}</X><Y>${f(S)}</Y><Z>${f(size)}</Z></Vector3><Color3uint8 name="Color3uint8">${c8(AA.hex(o.ground || '#8fbf5a'))}</Color3uint8><token name="Material">${MAT.SmoothPlastic}</token><token name="TopSurface">0</token><token name="BottomSurface">0</token></Properties></Item>`;
    x += `<Item class="SpawnLocation" referent="${W.ref()}"><Properties><string name="Name">SpawnLocation</string><bool name="Anchored">true</bool><CoordinateFrame name="CFrame"><X>0</X><Y>0.5</Y><Z>${f((o.spawnZ || 0) * S)}</Z><R00>1</R00><R01>0</R01><R02>0</R02><R10>0</R10><R11>1</R11><R12>0</R12><R20>0</R20><R21>0</R21><R22>1</R22></CoordinateFrame><Vector3 name="size"><X>12</X><Y>1</Y><Z>12</Z></Vector3><token name="Material">${MAT.SmoothPlastic}</token><token name="TopSurface">0</token><token name="BottomSurface">0</token></Properties></Item>`;
    for (const it of items) x += R.modelXML(W, it.out, it.name || it.out.id, [it.x || 0, it.z || 0], it.yaw || 0);
    return x + '</Item></roblox>';
  };
  // ملف zip بسيط (بدون ضغط) — للأماكن التي لا تسمح بتحميل .rbxmx مباشرة. files = [{ name, data: string }]
  R.zip = function (files) {
    const enc = new TextEncoder(), T = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
    const crc = b => { let c = 0xffffffff; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
    const chunks = [], central = []; let off = 0;
    const u16 = v => [v & 255, (v >>> 8) & 255], u32 = v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
    for (const f of files) {
      const name = enc.encode(f.name), data = enc.encode(f.data), c = crc(data);
      const common = [...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(data.length), ...u32(data.length), ...u16(name.length), ...u16(0)];
      const local = new Uint8Array([...u32(0x04034b50), ...common]);
      chunks.push(local, name, data);
      central.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...common, ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), name);
      off += local.length + name.length + data.length;
    }
    const size = central.reduce((s, b) => s + b.length, 0);
    const end = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(size), ...u32(off), ...u16(0)]);
    const all = chunks.concat(central, [end]), out = new Uint8Array(all.reduce((s, b) => s + b.length, 0)); let p = 0; for (const b of all) { out.set(b, p); p += b.length; }
    return out;
  };
  // عدد القطع والحجم للتقرير
  R.stats = out => ({ parts: out.rbx.parts.length, wedges: out.rbx.parts.filter(p => p.t === 'wedge').length });
})(typeof window !== 'undefined' ? window : globalThis);

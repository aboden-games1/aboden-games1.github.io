// Aboden Assets — country/combat.js — القتال والأسلحة في «دولة عبودين» (أسلوب قراند، بشخصيات روبلكس وبدون دم).
// - اللاعب: يد (لكمات متتالية وركلة)، عصا، مسدس، رشاش، شوزن. تصويب تلقائي على أقرب شخص قدّامك.
// - الناس: لكل واحد شخصية — الشجاع يرد الضربة ويتهاوش، الخواف يهرب، وبعضهم معه مسدس أو عصا، والجنود معهم رشاشات.
//   أي واحد ينضرب يرد على اللي ضربه (حتى لو اللي ضربه واحد من الناس)، وأحياناً تقوم هوشة بين اثنين من المارة،
//   واللي حولهم يهربون من صوت الرصاص أو يفزعون لربعهم.
// - مطلوب (نجوم): ضرب الناس والقتل يرفع النجوم، ومن نجمتين يجيك جنود يطاردونك ويرمونك، وتنزل النجوم إذا هديت.
(function (g) {
  'use strict';
  const CB = g.CCOMBAT = {};
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
  const wrapA = a => { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; };

  // ---------- الأسلحة ----------
  const WEP = CB.WEP = {
    fists: { name: 'يد', icon: '👊', melee: true, dmg: 10, rng: 1.35, cd: 0.36 },
    bat: { name: 'عصا', icon: '🏏', melee: true, dmg: 26, rng: 1.75, cd: 0.72 },
    pistol: { name: 'مسدس', icon: '🔫', dmg: 25, rng: 70, cd: 0.26, mag: 12, rel: 1.2, spread: 0.02, aim: 'pistol' },
    rifle: { name: 'رشاش', icon: '🪖', dmg: 18, rng: 100, cd: 0.105, mag: 30, rel: 1.8, spread: 0.035, auto: true, aim: 'rifle' },
    shotgun: { name: 'شوزن', icon: '💥', dmg: 12, pellets: 7, rng: 26, cd: 0.85, mag: 6, rel: 2.2, spread: 0.11, aim: 'shotgun' }
  };
  const ORDER = CB.ORDER = ['fists', 'bat', 'pistol', 'rifle', 'shotgun'];

  CB.init = function (C) {
    // C: { T, scene, PEDS, PL, CARS, collide, groundY, CFX, AN, RB, toast, shake, knockPed, spawnSoldier(x,z), audio() → {AC, master}|null, blocked(x0,z0,x1,z1) → t|null, camYaw(), hud: el ids }
    const { T, PEDS, PL, AN, CFX } = C, $ = id => document.getElementById(id);
    const S = { wanted: 0, crimeT: 99, brawlT: 12, copT: 0, pickups: [], owned: { fists: 1, bat: 1, pistol: 1 }, deadT: 0, flash: 0, lock: null };
    const _v = new T.Vector3();

    // ---------- الصوت ----------
    let NB = null;
    function noiseBuf(AC) { if (NB) return NB; NB = AC.createBuffer(1, AC.sampleRate * 0.5, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return NB; }
    function vol(x, z, r) { return Math.max(0, 1 - Math.hypot(x - PL.x, z - PL.z) / r); }
    function sndShot(kind, x, z) {
      const A = C.audio(); if (!A) return; const v = vol(x, z, 160); if (v < 0.02) return; const { AC, master } = A, t = AC.currentTime;
      const n = AC.createBufferSource(); n.buffer = noiseBuf(AC); const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(kind === 'shotgun' ? 2600 : 4200, t); f.frequency.exponentialRampToValueAtTime(300, t + 0.25);
      const gn = AC.createGain(), L = kind === 'shotgun' ? 0.5 : kind === 'rifle' ? 0.2 : 0.28; gn.gain.setValueAtTime(0.45 * v * v, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + L);
      n.connect(f); f.connect(gn); gn.connect(master); n.start(t); n.stop(t + L + 0.05);
      const o = AC.createOscillator(), og = AC.createGain(); o.frequency.setValueAtTime(kind === 'shotgun' ? 90 : 140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15); og.gain.setValueAtTime(0.35 * v, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.18); o.connect(og); og.connect(master); o.start(t); o.stop(t + 0.2);
    }
    function sndPunch(x, z, heavy) {
      const A = C.audio(); if (!A) return; const v = vol(x, z, 40); if (v < 0.02) return; const { AC, master } = A, t = AC.currentTime;
      const n = AC.createBufferSource(); n.buffer = noiseBuf(AC); const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = heavy ? 500 : 900; f.Q.value = 1.2;
      const gn = AC.createGain(); gn.gain.setValueAtTime(0.5 * v, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); n.connect(f); f.connect(gn); gn.connect(master); n.start(t); n.stop(t + 0.1);
      const o = AC.createOscillator(), og = AC.createGain(); o.frequency.setValueAtTime(heavy ? 120 : 180, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.1); og.gain.setValueAtTime(0.4 * v, t); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.12); o.connect(og); og.connect(master); o.start(t); o.stop(t + 0.13);
    }
    function sndSwoosh(x, z) { const A = C.audio(); if (!A) return; const v = vol(x, z, 25); if (v < 0.02) return; const { AC, master } = A, t = AC.currentTime; const n = AC.createBufferSource(); n.buffer = noiseBuf(AC); const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(2200, t + 0.12); const gn = AC.createGain(); gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(0.12 * v, t + 0.05); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.15); n.connect(f); f.connect(gn); gn.connect(master); n.start(t); n.stop(t + 0.16); }
    function sndClick() { const A = C.audio(); if (!A) return; const { AC, master } = A, t = AC.currentTime, o = AC.createOscillator(), gn = AC.createGain(); o.type = 'square'; o.frequency.value = 1800; gn.gain.setValueAtTime(0.05, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.04); o.connect(gn); gn.connect(master); o.start(t); o.stop(t + 0.05); }

    // ---------- الممثلين (اللاعب والناس) ----------
    function ensure(a) {
      if (a.hp != null) return a;
      a.maxhp = a.maxhp || 100; a.hp = a.maxhp; a.wep = a.wep || 'fists'; a.mag = {}; a.cd = 0; a.act = null; a.hit = 0; a.hitSide = 1; a.combo = 0; a.aimT = 0; a.relT = 0; a.pend = null; a.lastHurt = 99;
      return a;
    }
    const alive = a => a && !a.dead && a.hp > 0 && !a.gone;
    const isPL = a => a === PL;
    const posY = a => (isPL(a) ? PL.y : C.groundY(a.x, a.z)) + 1.25;
    function magOf(a, w) { const W = WEP[w]; if (!W.mag) return Infinity; if (a.mag[w] == null) a.mag[w] = W.mag; return a.mag[w]; }

    // شخصية كل واحد من الناس حسب شكله
    CB.onSpawn = function (p) {
      ensure(p); const o = p.look || {}, soldier = p.b && /mil_soldier/.test(p.b.id || '') || p.soldier;
      const kid = (o.height || 1.7) < 1.3, female = o.outfit === 'abaya' || o.head === 'girlHair' || o.head === 'shayla';
      if (soldier) { p.soldier = true; p.brave = 1; p.maxhp = p.hp = 130; p.wep = o.head === 'beret' ? 'pistol' : 'rifle'; }
      else if (kid) { p.brave = 0; p.maxhp = p.hp = 50; }
      else if (female) { p.brave = 0.08; p.maxhp = p.hp = 70; }
      else { p.brave = o.bisht ? 0.3 : 0.55; p.maxhp = p.hp = 90; const r = Math.random(); if (p.kind !== 'park' && p.kind !== 'fair' && r < 0.12) p.wep = 'pistol'; else if (r < (p.kind === 'industry' ? 0.3 : 0.16)) p.wep = 'bat'; }
      p.kid = kid; p.female = female; p.state = 'walk';
      if (p.R && p.wep !== 'fists') AN.setWeapon(p.R, p.wep, T);
    };

    // ---------- الضرر ----------
    function damage(v, dmg, att, kind, dx, dz) {
      ensure(v); if (!alive(v)) return;
      if (isPL(v) && PL.car) dmg *= 0.35; // داخل السيارة تحميك
      v.hp -= dmg; v.lastHurt = 0;
      // هوشات الناس بالأيدي ما توصل للموت: المغلوب يهرب، والغالب يتركه
      const brawl = att && !isPL(att) && !isPL(v) && (kind === 'melee' || kind === 'heavy') && att.wep === 'fists';
      if (brawl) { v.hp = Math.max(v.hp, 6); if (v.hp < v.maxhp * 0.35) { v.hit = 1; flee(v, att.x, att.z, rnd(6, 10)); att.state = 'walk'; att.target = null; att.wait = rnd(1, 2); return; } } v.hit = 1; v.hitSide = Math.random() < 0.5 ? -1 : 1;
      CFX.hit(v.x, posY(v) - (kind === 'melee' ? 0.1 : rnd(0, 0.5)), v.z, kind === 'melee');
      if (isPL(v)) { S.flash = Math.min(1, S.flash + dmg / 30); C.shake(Math.min(0.6, dmg / 40)); }
      if (kind === 'melee' && !isPL(v)) { const d = Math.hypot(dx, dz) || 1; const [qx, qz] = C.collide(v.x + dx / d * 0.25, v.z + dz / d * 0.25, 0.3); v.x = qx; v.z = qz; }
      if (att === PL && !isPL(v)) crime(kind === 'gun' ? 0.3 : 0.12, v);
      if (v.hp <= 0) { die(v, att, dx, dz, kind); return; }
      if (!isPL(v)) {
        if (kind === 'heavy' && Math.random() < 0.5) C.knockPed(v, dx * 2.5, dz * 2.5);
        react(v, att);
      }
    }
    CB.damage = damage;
    function die(v, att, dx, dz, kind) {
      v.hp = 0;
      if (isPL(v)) { if (C.onDie) C.onDie(); PL.dead = { t: 0 }; C.toast('انهزمت… ترجع بعد شوي', 3500); return; }
      v.dead = { t: 0, vx: (dx || 0) * 3, vz: (dz || 0) * 3 }; v.state = 'dead'; v.target = null; v.knock = null;
      if (att === PL) crime(0.75, v);
      if (v.wep && v.wep !== 'fists' && Math.random() < 0.85) dropPickup(v.x + rnd(-0.6, 0.6), v.z + rnd(-0.6, 0.6), v.wep);
      if (v.R) AN.setWeapon(v.R, '', T);
      alarm(v.x, v.z, 18, att, false);
    }
    // ضربة سيارة (من محرك اللعبة)
    CB.carHit = function (p, speed, byPlayer) { ensure(p); const dmg = speed * speed * 0.9; p.hp -= dmg; p.lastHurt = 0; if (byPlayer) crime(0.25, p); if (p.hp <= 0) { p.hp = 0; p.pendingDeath = true; if (byPlayer) crime(0.6, p); } else if (byPlayer && !PL.car) react(p, PL); };

    // ردة الفعل: يرد الضربة أو يهرب
    function react(p, att) {
      if (!att || !alive(att) || p.dead) return;
      const low = p.hp < p.maxhp * 0.3, armed = p.wep !== 'fists';
      if (p.target === att && p.state === 'fight') return;
      const fight = p.soldier || (!low && Math.random() < p.brave + (armed ? 0.35 : 0)) || (p.state === 'fight' && !low);
      if (fight) startFight(p, att); else flee(p, att.x, att.z, rnd(6, 11));
      // الربع يفزعون: اللي قريب وشجاع ممكن يدخل الهوشة ضد المعتدي
      if (!isPL(att) || Math.random() < 0.6) for (const o of PEDS) { if (o === p || o === att || !alive(o) || o.state === 'fight' || o.kid || o.female) continue; ensure(o);
        const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < 7 && Math.random() < o.brave * 0.45) startFight(o, att); }
    }
    function startFight(p, t) { if (!alive(t) || p === t) return; p.state = 'fight'; p.target = t; p.fightT = 0; p.cd = rnd(0.2, 0.6); }
    function flee(p, x, z, dur) { p.state = 'flee'; p.fx = x; p.fz = z; p.fleeT = dur; p.target = null; }
    // إنذار: صوت رصاص أو ضربة — الناس حولك يهربون، والجنود والشجعان المسلحين يفزعون
    function alarm(x, z, r, att, gun) {
      for (const o of PEDS) { if (!alive(o) || o === att) continue; ensure(o); const d = Math.hypot(o.x - x, o.z - z); if (d > r) continue;
        if (o.state === 'fight') continue;
        if (o.soldier && att && alive(att) && (isPL(att) ? S.wanted >= 1 || d < 30 : true)) { startFight(o, att); continue; }
        if (gun && o.wep !== 'fists' && o.brave > 0.4 && att && Math.random() < 0.5) { startFight(o, att); continue; }
        if (gun || d < r * 0.5) flee(o, x, z, rnd(5, 10)); else if (Math.random() < 0.5) { o.watch = 3; o.wx = x; o.wz = z; }
      }
    }
    function crime(k, v) { S.wanted = Math.min(5, S.wanted + k * (v && v.soldier ? 1.5 : 1)); S.crimeT = 0; }
    CB.crime = crime;

    // ---------- الهجوم ----------
    // يهاجم a: هدف (أو null)، ويرجع true إذا بدأ ضربة
    function attack(a, tgt) {
      ensure(a); const W = WEP[a.wep]; if (a.cd > 0 || a.relT > 0) return false;
      if (W.melee) {
        let kind, dmg = W.dmg, heavy = false, dur = 0.34;
        if (a.wep === 'bat') { kind = 'swing'; dur = 0.62; heavy = true; }
        else { a.combo = (a.combo + 1) % 4; kind = ['jab', 'cross', 'hook', 'kick'][a.combo]; if (kind === 'hook') { dmg *= 1.3; dur = 0.4; } if (kind === 'kick') { dmg *= 1.8; dur = 0.5; heavy = true; } }
        if (!isPL(a)) dmg *= 0.75;
        a.act = { kind, t: 0, dur }; a.cd = (isPL(a) ? W.cd : W.cd * rnd(1.8, 2.8)) * (kind === 'kick' ? 1.4 : 1); a.combT = 1.1;
        a.pend = { t: dur * (kind === 'swing' ? 0.5 : 0.32), tgt, dmg, heavy }; sndSwoosh(a.x, a.z);
        return true;
      }
      // سلاح ناري
      if (magOf(a, a.wep) <= 0) { reload(a); return false; }
      a.mag[a.wep]--; a.cd = isPL(a) ? W.cd : W.cd * (W.auto ? rnd(1.6, 3) : rnd(2.5, 4.5)); a.aimT = 1.4; a.act = { kind: 'recoil', t: 0, dur: 0.16 };
      const x0 = a.x, z0 = a.z, base = tgt ? Math.atan2(tgt.x - x0, tgt.z - z0) : a.h, sp = W.spread * (isPL(a) ? 1 : a.soldier ? 2.2 : 3.2) * (isPL(a) && PL.v > 1 ? 1.8 : 1);
      if (a.R) AN.muzzle(a.R, _v); else _v.set(x0 + Math.sin(base) * 0.6, posY(a), z0 + Math.cos(base) * 0.6);
      const mx = _v.x, my = _v.y, mz = _v.z;
      for (let i = 0; i < (W.pellets || 1); i++) {
        const ang = base + (Math.random() + Math.random() - 1) * sp, dx = Math.sin(ang), dz = Math.cos(ang);
        const r = ray(a, x0, z0, dx, dz, W.rng), L = r ? r.t : W.rng, ty = tgt && r && r.a === tgt ? posY(tgt) - rnd(0, 0.4) : my - 0.25 + rnd(-0.15, 0.1);
        CFX.shot(mx, my, mz, x0 + dx * L, r && r.a ? ty : ty, z0 + dz * L, a.wep !== 'pistol');
        if (r && r.a) damage(r.a, W.dmg * (isPL(a) ? 1 : 0.7) * (W.pellets ? clamp(1.4 - L / W.rng, 0.3, 1.3) : 1), a, 'gun', dx, dz);
        else if (r && r.wall) CFX.hit(x0 + dx * L, ty, z0 + dz * L, true);
      }
      sndShot(a.wep, x0, z0); alarm(x0, z0, a.wep === 'pistol' ? 45 : 70, a, true);
      if (isPL(a)) C.shake(a.wep === 'shotgun' ? 0.25 : 0.08);
      return true;
    }
    function reload(a) { const W = WEP[a.wep]; if (!W.mag || a.relT > 0 || a.mag[a.wep] === W.mag) return; a.relT = W.rel; a.act = { kind: 'reload', t: 0, dur: W.rel }; if (isPL(a)) sndClick(); }
    // شعاع الطلقة: أول شخص أو جدار في الطريق
    function ray(a, x0, z0, dx, dz, rng) {
      let best = null, bt = rng;
      const wt = C.blocked(x0, z0, x0 + dx * rng, z0 + dz * rng); if (wt != null) { bt = wt; best = { t: wt, wall: true }; }
      const test = o => { if (o === a || !alive(o) || (isPL(o) && PL.car && false)) return; const ox = o.x - x0, oz = o.z - z0, t = ox * dx + oz * dz; if (t < 0.3 || t > bt) return; const px = ox - dx * t, pz = oz - dz * t; if (px * px + pz * pz < 0.42 * 0.42) { bt = t; best = { t, a: o }; } };
      for (const o of PEDS) test(o); test(PL);
      return best;
    }
    function resolvePend(a) { // لحظة وصول الضربة
      const P = a.pend; a.pend = null; const W = WEP[a.wep];
      // اللي قدّامه بالمدى (الهدف أو أي أحد ثاني)
      let hit = null, bd = 9;
      for (const o of (isPL(a) ? PEDS : PEDS.concat([PL]))) { if (o === a || !alive(o) || (isPL(o) && PL.car)) continue; const dx = o.x - a.x, dz = o.z - a.z, d = Math.hypot(dx, dz); if (d > W.rng + 0.25) continue;
        const ang = Math.abs(wrapA(Math.atan2(dx, dz) - a.h)); if (ang > 0.95) continue; const sc = d + ang * 0.8 - (o === P.tgt ? 0.6 : 0); if (sc < bd) { bd = sc; hit = o; } }
      if (!hit) return;
      const dx = hit.x - a.x, dz = hit.z - a.z, d = Math.hypot(dx, dz) || 1;
      damage(hit, P.dmg, a, P.heavy ? 'heavy' : 'melee', dx / d, dz / d); sndPunch(hit.x, hit.z, P.heavy);
      if (isPL(a)) C.shake(P.heavy ? 0.18 : 0.07);
    }
    function tickActor(a, dt) {
      if (a.cd > 0) a.cd -= dt; if (a.aimT > 0) a.aimT -= dt; if (a.combT > 0) a.combT -= dt; else a.combo = -1;
      if (a.relT > 0) { a.relT -= dt; if (a.relT <= 0) a.mag[a.wep] = WEP[a.wep].mag; }
      if (a.act) { a.act.t += dt; if (a.act.t >= a.act.dur) a.act = null; }
      if (a.pend) { a.pend.t -= dt; if (a.pend.t <= 0) resolvePend(a); }
      a.hit = Math.max(0, a.hit - dt * 3); a.lastHurt += dt;
    }

    // ---------- اللاعب ----------
    const IN = CB.input = { atk: false, atkTap: false };
    CB.setWeapon = function (w) { if (!S.owned[w]) return; ensure(PL); if (PL.wep === w) return; PL.wep = w; PL.relT = 0; if (PL.R) AN.setWeapon(PL.R, w === 'fists' ? '' : w, T); sndClick(); hud(true); };
    CB.nextWeapon = function (dir) { ensure(PL); const own = ORDER.filter(w => S.owned[w]); const i = own.indexOf(PL.wep); CB.setWeapon(own[(i + (dir || 1) + own.length) % own.length]); };
    CB.reload = () => { ensure(PL); reload(PL); };
    function pickTarget() {
      const W = WEP[PL.wep], yaw = W.melee ? PL.h : C.camYaw(), maxA = W.melee ? 1.2 : 0.5, rng = W.melee ? 3 : Math.min(W.rng, 60);
      let best = null, bs = 1e9;
      for (const o of PEDS) { if (!alive(o)) continue; const dx = o.x - PL.x, dz = o.z - PL.z, d = Math.hypot(dx, dz); if (d > rng || d < 0.2) continue;
        const ang = Math.abs(wrapA(Math.atan2(dx, dz) - yaw)); if (ang > maxA) continue;
        if (!W.melee && C.blocked(PL.x, PL.z, o.x, o.z) != null) continue;
        const sc = d * (W.melee ? 1 : 0.15) + ang * 6 - (o.target === PL ? 4 : 0); if (sc < bs) { bs = sc; best = o; } }
      return best;
    }
    CB.stepPlayer = function (dt) {
      ensure(PL); tickActor(PL, dt);
      if (PL.dead) { PL.dead.t += dt; if (PL.dead.t > 4) respawn(); return true; }
      if (PL.lastHurt > 5 && PL.hp < PL.maxhp) PL.hp = Math.min(PL.maxhp, PL.hp + dt * 5);
      if (PL.car) { S.lock = null; return false; }
      const W = WEP[PL.wep], want = IN.atk || IN.atkTap; IN.atkTap = false;
      if (want) { const t = pickTarget(); S.lock = t; if (t) PL.h += wrapA(Math.atan2(t.x - PL.x, t.z - PL.z) - PL.h) * (W.melee ? 1 : Math.min(1, dt * 20)); else if (!W.melee) PL.h += wrapA(C.camYaw() - PL.h) * Math.min(1, dt * 20); attack(PL, t); }
      else if (PL.aimT > 0 && S.lock && alive(S.lock) && !W.melee) PL.h += wrapA(Math.atan2(S.lock.x - PL.x, S.lock.z - PL.z) - PL.h) * Math.min(1, dt * 12);
      if (!W.melee && magOf(PL, PL.wep) <= 0 && PL.relT <= 0) reload(PL);
      return false;
    };
    // وقفة اللاعب للحركة الإجرائية
    CB.poseOf = function (a) {
      ensure(a); const W = WEP[a.wep];
      const fighting = isPL(a) ? (a.combT > 0 && W.melee) : a.state === 'fight' && W.melee;
      const aim = !W.melee && (a.aimT > 0 || (!isPL(a) && a.state === 'fight')) && a.relT <= 0 ? W.aim : null;
      return { guard: fighting && a.wep === 'fists', aim, carry: W.melee ? null : a.wep, act: a.act, hit: a.hit, hitSide: a.hitSide };
    };
    function respawn() {
      PL.dead = null; PL.hp = PL.maxhp; S.wanted = 0; S.flash = 0;
      for (const o of PEDS) if (o.target === PL) { o.state = 'walk'; o.target = null; if (o.cop) o.gone = true; }
      C.toast('رجعت! ارتاح شوي');
    }

    // ---------- ذكاء الناس ----------
    // يرجع true إذا تحكّم بحركة الشخص هذا الإطار (هوشة، هروب، موت)
    CB.thinkPed = function (p, dt) {
      ensure(p); tickActor(p, dt);
      if (p.dead) { const d = p.dead; d.t += dt; d.vx *= Math.exp(-dt * 4); d.vz *= Math.exp(-dt * 4); const [qx, qz] = C.collide(p.x + d.vx * dt, p.z + d.vz * dt, 0.3); p.x = qx; p.z = qz; p.v = 0;
        if (d.t > 30 && Math.hypot(p.x - PL.x, p.z - PL.z) > 25) p.gone = true; return true; }
      if (p.watch > 0) { p.watch -= dt; }
      if (p.state === 'flee') {
        p.fleeT -= dt; if (p.fleeT <= 0) { p.state = 'walk'; p.wait = 0.3; return false; }
        const a = Math.atan2(p.x - p.fx, p.z - p.fz) + Math.sin(p.fleeT * 1.3 + p.x) * 0.4; move(p, a, p.walk * p.scale * 4.6, dt); return true;
      }
      if (p.state === 'fight') {
        const t = p.target; p.fightT += dt;
        if (!alive(t) || (isPL(t) && PL.dead)) { p.state = 'walk'; p.target = null; p.wait = rnd(1, 3); return false; }
        const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz), ang = Math.atan2(dx, dz), W = WEP[p.wep];
        if (d > (p.cop ? 140 : 50) || (p.fightT > 40 && !p.soldier)) { p.state = 'walk'; p.target = null; return false; }
        if (!isPL(t) && t.state === 'flee' && !p.soldier) { p.chase = (p.chase || 0) + dt; if (p.chase > 4) { p.chase = 0; p.state = 'walk'; p.target = null; p.wait = rnd(1, 3); return false; } } else p.chase = 0;
        if (p.hp < p.maxhp * 0.25 && !p.soldier && Math.random() < dt * 0.5) { flee(p, t.x, t.z, 10); return true; }
        if (W.melee) {
          if (isPL(t) && PL.car) { flee(p, t.x, t.z, 4); return true; }
          if (d > W.rng * 0.85) { move(p, ang, p.walk * p.scale * (d > 4 ? 4.4 : 2.2), dt); }
          else { p.h += wrapA(ang - p.h) * Math.min(1, dt * 10); p.v = 0; place(p); if (p.cd <= 0 && !p.act) attack(p, t); }
        } else {
          const want = p.soldier ? 12 : 9, los = C.blocked(p.x, p.z, t.x, t.z) == null;
          if (d > want + 6 || !los) move(p, ang + (los ? 0 : Math.sin(p.fightT) * 0.8), p.walk * p.scale * 4.2, dt);
          else if (d < 4) move(p, ang + Math.PI, p.walk * p.scale * 2.5, dt);
          else { p.h += wrapA(ang - p.h) * Math.min(1, dt * 8); p.v = 0; place(p); }
          if (los && d < W.rng && Math.abs(wrapA(ang - p.h)) < 0.25 && p.cd <= 0 && p.relT <= 0) { if (magOf(p, p.wep) <= 0) reload(p); else attack(p, t); }
          p.aimT = 0.5;
        }
        return true;
      }
      if (p.watch > 0) { p.h += wrapA(Math.atan2(p.wx - p.x, p.wz - p.z) - p.h) * Math.min(1, dt * 4); p.v = 0; place(p); return true; }
      return false;
    };
    function move(p, ang, sp, dt) {
      p.h += wrapA(ang - p.h) * Math.min(1, dt * 7); p.v = sp;
      let nx = p.x + Math.sin(p.h) * sp * dt, nz = p.z + Math.cos(p.h) * sp * dt;
      for (const o of PEDS) { if (o === p || o.dead || o.knock) continue; const ddx = nx - o.x, ddz = nz - o.z, d2 = ddx * ddx + ddz * ddz; if (d2 < 0.5 && d2 > 1e-6) { const k = (0.71 - Math.sqrt(d2)) * 0.5 / Math.sqrt(d2); nx += ddx * k; nz += ddz * k; } }
      if (!PL.car && !PL.dead) { const ddx = nx - PL.x, ddz = nz - PL.z, d = Math.hypot(ddx, ddz); if (d < 0.7 && d > 1e-4) { nx = PL.x + ddx / d * 0.7; nz = PL.z + ddz / d * 0.7; } }
      const [qx, qz] = C.collide(nx, nz, 0.3); p.x = qx; p.z = qz; place(p);
    }
    function place(p) { p.g.position.set(p.x, C.groundY(p.x, p.z), p.z); p.g.rotation.y = p.h; }

    // ---------- الغنائم (أسلحة على الأرض) ----------
    function dropPickup(x, z, w) {
      if (!WEP[w] || w === 'fists') return; const grp = new T.Group(), R = { b: { handR: grp }, wepKind: '' };
      AN.setWeapon(R, w, T); if (R.wep) { R.wep.position.set(0, 0, 0); R.wep.rotation.set(Math.PI / 2, 0, 0); R.wep.scale.setScalar(C.RB); }
      const ring = new T.Mesh(new T.RingGeometry(0.35, 0.45, 24), new T.MeshBasicMaterial({ color: 0xffd36a, transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = -0.38;
      grp.add(ring); grp.position.set(x, C.groundY(x, z) + 0.45, z); C.scene.add(grp);
      S.pickups.push({ x, z, w, grp, t: 0 });
    }
    CB.dropPickup = dropPickup;
    function stepPickups(dt) {
      for (let i = S.pickups.length - 1; i >= 0; i--) { const k = S.pickups[i]; k.t += dt; k.grp.rotation.y += dt * 1.6; k.grp.position.y = C.groundY(k.x, k.z) + 0.45 + Math.sin(k.t * 2.5) * 0.06;
        if (!PL.car && !PL.dead && Math.hypot(PL.x - k.x, PL.z - k.z) < 1.1) { const had = S.owned[k.w]; S.owned[k.w] = 1; ensure(PL); PL.mag[k.w] = WEP[k.w].mag; C.toast(had ? 'أخذت ذخيرة ' + WEP[k.w].name : 'حصّلت ' + WEP[k.w].name + ' ' + WEP[k.w].icon); if (!had) CB.setWeapon(k.w); C.scene.remove(k.grp); S.pickups.splice(i, 1); hud(true); continue; }
        if (k.t > (k.perm ? 1e9 : 120)) { C.scene.remove(k.grp); S.pickups.splice(i, 1); } }
    }

    // ---------- العالم: هوشات، جنود، نجوم ----------
    CB.step = function (dt) {
      stepPickups(dt);
      S.crimeT += dt; if (S.crimeT > 18 && S.wanted > 0) { S.wanted = Math.max(0, S.wanted - dt / 12); if (S.wanted < 0.5 && S.wanted > 0) { S.wanted = 0; for (const o of PEDS) if (o.cop && o.target === PL) { o.state = 'walk'; o.target = null; } } }
      // هوشة بين اثنين من المارة
      S.brawlT -= dt;
      if (S.brawlT <= 0) { S.brawlT = rnd(14, 32); const near = PEDS.filter(o => alive(o) && o.state !== 'fight' && o.state !== 'flee' && !o.kid && !o.female && !o.soldier && Math.hypot(o.x - PL.x, o.z - PL.z) < 60);
        let pair = null; for (let i = 0; i < near.length && !pair; i++) for (let j = i + 1; j < near.length; j++) if (Math.hypot(near[i].x - near[j].x, near[i].z - near[j].z) < 14) { pair = [near[i], near[j]]; break; }
        if (pair) { const [a, b] = pair; ensure(a); ensure(b); startFight(a, b); b.brave = Math.max(b.brave, 0.75); react(b, a); if (Math.hypot(a.x - PL.x, a.z - PL.z) < 40) C.toast('هوشة قريبة منك! 👀'); } }
      // جنود يطاردونك إذا كنت مطلوب
      const stars = Math.floor(S.wanted + 0.001);
      if (stars >= 2 && !PL.dead) { S.copT -= dt; const cops = PEDS.filter(o => o.cop && alive(o)).length;
        if (S.copT <= 0 && cops < stars * 2) { S.copT = Math.max(2.5, 9 - stars * 1.4); const a = Math.random() * TAU, d = rnd(45, 65); const p = C.spawnSoldier(PL.x + Math.sin(a) * d, PL.z + Math.cos(a) * d); if (p) { p.cop = true; startFight(p, PL); } } }
      for (const o of PEDS) if (o.cop && alive(o) && stars >= 1 && o.state !== 'fight') startFight(o, PL);
      if (S.flash > 0) S.flash = Math.max(0, S.flash - dt * 1.5);
      hud();
    };

    // ---------- الواجهة ----------
    let lastHud = '';
    function hud(force) {
      ensure(PL); const W = WEP[PL.wep], stars = Math.floor(S.wanted + 0.001);
      const hp = Math.max(0, PL.hp) / PL.maxhp, ammo = W.mag ? (PL.relT > 0 ? '…' : magOf(PL, PL.wep) + '/' + W.mag) : '';
      const key = [Math.round(hp * 100), PL.wep, ammo, stars, Math.round(S.flash * 20)].join();
      if (key === lastHud && !force) return; lastHud = key;
      const hb = $('hpFill'); if (hb) { hb.style.width = (hp * 100) + '%'; hb.style.background = hp > 0.5 ? '#5bd17a' : hp > 0.25 ? '#f2b84a' : '#e5533d'; }
      const wc = $('wepChip'); if (wc) wc.innerHTML = `<b>${W.icon}</b><span>${W.name}</span>${ammo ? `<i>${ammo}</i>` : ''}`;
      const st = $('stars'); if (st) { st.innerHTML = stars ? '★'.repeat(stars) + '<s>' + '★'.repeat(5 - stars) + '</s>' : ''; st.classList.toggle('on', stars > 0); }
      const fl = $('hurt'); if (fl) fl.style.opacity = Math.min(0.75, S.flash * 0.9);
      const ws = $('wepList'); if (ws && force) ws.querySelectorAll('button').forEach(b => { b.classList.toggle('own', !!S.owned[b.dataset.w]); b.setAttribute('aria-pressed', String(b.dataset.w === PL.wep)); });
    }
    CB.hud = hud;
    CB.S = S;
    // علامة الهدف فوق المقفول عليه
    CB.lockTarget = () => (S.lock && alive(S.lock) && !PL.car && (PL.aimT > 0 || IN.atk) ? S.lock : null);
    CB.alive = alive; CB.ensure = ensure; CB.startFight = startFight; CB.attack = attack;
    return CB;
  };
})(typeof window !== 'undefined' ? window : globalThis);

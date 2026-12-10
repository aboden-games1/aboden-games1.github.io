// حُرّاس الممرّ — منطق المرحلة 1 (النسخة 2). خطوة زمنية ثابتة، بلا رسم، قابل للاختبار في node.
export const PATH = [[-6.4,-4.2],[-2.2,-4.2],[-0.9,-1.2],[1.0,0.9],[1.3,4.2],[5.0,4.6]];
export const PADS = [[-3.5,-2.75],[2.75,2.5],[-0.25,1.25],[0.25,-2],[-3.75,-5.5],[2.25,5.5]];
export const HINT_PAD = 3;
// ترتيب القائد الآلي: المنصة ونوع البرج الذي يبنيه عليها
export const AI_PLAN = [[0,'artillery'],[1,'lightning'],[2,'freeze'],[4,'laser'],[5,'mlrs'],[3,'lightning']];

// الأسلحة مأخوذة من حزمة أسلحة عبودين (aboden-blaster-kit): المدفعية والراجمة من أسلحة البارجة، والصاعقة والثلج والليزر من الحزمة المرحة
export const TOWERS = {
  artillery: { name: 'المدفع',     code: 'AB-W-025', icon: 'mil_artillery', cost: 60, up: [80, 120],  range: [4.2, 4.8, 5.4], min: 1.1, dmg: [30, 50, 80], rate: [2.2, 1.9, 1.6], splash: [1.1, 1.25, 1.4], flight: 0.8, note: 'قذيفة تنفجر على مجموعة' },
  mlrs:      { name: 'الراجمة',    code: 'AB-W-026', icon: 'mil_mlrs',      cost: 90, up: [100, 140], range: [4.8, 5.4, 6.0], min: 1.4, dmg: [16, 22, 30], n: [4, 6, 8], rate: [5.0, 4.6, 4.2], splash: [0.8, 0.85, 0.9], flight: 1.0, note: 'دفعة صواريخ تغطي منطقة' },
  lightning: { name: 'الصاعقة',    code: 'AB-W-011', icon: 'lightning',     cost: 70, up: [90, 120],  range: [3.4, 3.8, 4.2], dmg: [16, 24, 36], chain: [3, 4, 5], rate: [1.1, 0.95, 0.8], jump: 1.7, note: 'تقفز بين عدة أعداء' },
  freeze:    { name: 'الثلج',      code: 'AB-W-014', icon: 'freeze',        cost: 50, up: [60, 90],   range: [2.6, 3.0, 3.4], slow: [0.55, 0.45, 0.35], dps: [4, 7, 11], note: 'يبطّئ كل من حوله' },
  laser:     { name: 'الليزر',     code: 'AB-W-007', icon: 'laser',         cost: 70, up: [90, 130],  range: [3.6, 4.0, 4.4], dps: [8, 13, 21], ramp: 2.0, note: 'شعاع يشتدّ كلما ثبت على الهدف — قاتل للمدرّعين' },
};
export const ENEMIES = {
  skel:   { name: 'هيكل',        hp: 1.0, spd: 0.85, gold: 6,   leak: 1 },
  runner: { name: 'عدّاء',        hp: 0.5, spd: 1.55, gold: 5,   leak: 1 },
  brute:  { name: 'مدرّع',        hp: 2.8, spd: 0.6,  gold: 14,  leak: 2, armor: 0.5 },
  boss:   { name: 'العملاق العظمي', hp: 20, spd: 0.42, gold: 120, leak: 5, armor: 0.25 },
};
export const CFG = {
  lives: 20, gold: 150, sell: 0.6, waveBonus: 30, aiEvery: 4.5, firstBreak: 14, breakTime: 10,
  spark: { kills: 12, dmg: 95, radius: 1.25, bombs: 4, gap: 0.95, delay: 0.9 },
  combo: { window: 1.4, steps: [[5, 15], [10, 35], [15, 60]] },
  waves: [
    { base: 48, groups: [['skel', 8, 1.3]] },
    { base: 68, groups: [['skel', 8, 1.1], ['runner', 6, 0.55, 3]] },
    { base: 88, groups: [['skel', 10, 0.95], ['brute', 3, 3.2, 4], ['runner', 8, 0.5, 10]] },
    { base: 104, groups: [['skel', 12, 0.85], ['runner', 10, 0.45, 5], ['brute', 4, 2.8, 8], ['boss', 1, 1, 22]] },
  ],
};

const SEG = []; let LEN = 0;
for (let i = 1; i < PATH.length; i++) { const a = PATH[i-1], b = PATH[i], l = Math.hypot(b[0]-a[0], b[1]-a[1]); SEG.push({ a, b, l, s: LEN }); LEN += l; }
export const PATH_LEN = LEN;
export function posAt(d) {
  d = Math.max(0, Math.min(LEN, d));
  for (const g of SEG) if (d <= g.s + g.l) { const t = (d - g.s) / g.l; return [g.a[0] + (g.b[0]-g.a[0])*t, g.a[1] + (g.b[1]-g.a[1])*t, Math.atan2(g.b[0]-g.a[0], g.b[1]-g.a[1])]; }
  const g = SEG[SEG.length-1]; return [g.b[0], g.b[1], Math.atan2(g.b[0]-g.a[0], g.b[1]-g.a[1])];
}
export const lat = id => (((id * 53) % 7) - 3) * 0.09;
export function enemyXZ(e) { const q = posAt(e.d), o = e.type === 'boss' ? 0 : lat(e.id); return [q[0] + Math.cos(q[2]) * o, q[1] - Math.sin(q[2]) * o, q[2]]; }

function schedule(w) {
  const out = [];
  for (const [type, n, gap, delay = 0] of w.groups) for (let k = 0; k < n; k++) out.push({ at: delay + k * gap, type });
  return out.sort((a, b) => a.at - b.at);
}

export function createGame(cfg = CFG) {
  const G = {
    cfg, phase: 'build', wave: 0, lives: cfg.lives, gold: cfg.gold, kills: 0, leaks: 0, countdown: cfg.firstBreak,
    aiTimer: cfg.aiEvery - 1.5, ai: true, enemies: [], nextId: 1, queue: [], waveT: 0, time: 0,
    pads: PADS.map(([x, z], i) => ({ i, x, z, owner: null, type: null, level: 0, target: 0, spent: 0, cd: 0, fired: 0 })),
    shots: [], charge: 0, combo: 0, comboT: 0, comboBest: 0, events: [], stars: 0, boss: null,
  };
  const emit = (type, data = {}) => G.events.push({ type, ...data });
  const T = p => TOWERS[p.type];
  G.cost = (p, type) => p.level === 0 ? TOWERS[type || 'fire'].cost : p.level < 3 ? T(p).up[p.level-1] : Infinity;
  G.claim = i => { const p = G.pads[i]; if (p.owner !== 'player') { p.owner = 'player'; emit('claim', { i }); } };
  G.build = (i, type, by = 'player') => {
    const p = G.pads[i];
    if (G.phase === 'won' || G.phase === 'lost') return false;
    if (by === 'ai' && p.owner === 'player') return false;
    if (p.level === 0) { if (!TOWERS[type]) return false; } else type = p.type;
    const c = G.cost(p, type); if (c === Infinity || G.gold < c) return false;
    G.gold -= c; p.spent += c; p.level++; p.type = type; p.cd = 0.3;
    if (!p.owner) p.owner = by;
    emit(p.level === 1 ? 'build' : 'upgrade', { i, by, level: p.level, kind: type });
    return true;
  };
  G.sell = i => { const p = G.pads[i]; if (!p.level) return false; G.gold += Math.floor(p.spent * cfg.sell); Object.assign(p, { spent: 0, level: 0, type: null, target: 0 }); emit('sell', { i }); return true; };
  G.startWave = () => {
    if (G.phase !== 'build') return;
    G.phase = 'wave'; G.queue = schedule(cfg.waves[G.wave]); G.waveT = 0;
    emit('waveStart', { wave: G.wave, boss: G.queue.some(q => q.type === 'boss') });
  };
  G.onRoad = () => G.enemies.length + G.queue.length;
  G.sparkReady = () => G.charge >= 1;
  G.spark = (x, z) => {
    if (G.charge < 1 || G.phase === 'won' || G.phase === 'lost') return false;
    G.charge = 0; const S = cfg.spark, dx = Math.SQRT1_2, dz = Math.SQRT1_2;
    for (let k = 0; k < S.bombs; k++) {
      const o = (k - (S.bombs - 1) / 2) * S.gap, t = S.delay + k * 0.13;
      G.shots.push({ kind: 'bomb', x: x + dx * o, z: z + dz * o, t, T: t, dmg: S.dmg, r: S.radius });
    }
    emit('spark', { x, z }); return true;
  };
  function aiAct() {
    if (!G.ai) return;
    for (const [i, type] of AI_PLAN) {
      const p = G.pads[i]; if (p.owner === 'player' || p.level) continue;
      if (G.gold >= TOWERS[type].cost) G.build(i, type, 'ai');
      return;
    }
    const mine = G.pads.filter(p => p.owner === 'ai' && p.level && p.level < 3).sort((a, b) => a.level - b.level);
    if (mine.length && G.gold >= G.cost(mine[0])) G.build(mine[0].i, null, 'ai');
  }
  function damage(e, amt, src) {
    if (e.hp <= 0) return;
    const a = ENEMIES[e.type].armor;
    if (a && (src === 'artillery' || src === 'mlrs' || src === 'lightning')) amt *= 1 - a;
    e.hp -= amt; e.hit = 0.12;
    if (e.hp <= 0) {
      const gold = ENEMIES[e.type].gold; G.kills++; G.gold += gold;
      G.charge = Math.min(1, G.charge + (e.type === 'boss' ? 1 : e.type === 'brute' ? 2 : 1) / cfg.spark.kills);
      G.combo = G.comboT > 0 ? G.combo + 1 : 1; G.comboT = cfg.combo.window; G.comboBest = Math.max(G.comboBest, G.combo);
      const step = cfg.combo.steps.find(s => s[0] === G.combo);
      if (step) { G.gold += step[1]; emit('combo', { n: G.combo, gold: step[1] }); }
      const [x, z] = enemyXZ(e);
      emit('kill', { id: e.id, x, z, kind: e.type, gold, src });
    }
  }
  const dist2 = (e, x, z) => { const [ex, ez] = enemyXZ(e); return Math.hypot(ex - x, ez - z); };

  G.tick = dt => {
    if (G.phase === 'won' || G.phase === 'lost') return;
    G.time += dt; G.aiTimer += dt;
    if (G.aiTimer >= cfg.aiEvery) { G.aiTimer = 0; aiAct(); }
    G.comboT = Math.max(0, G.comboT - dt); if (!G.comboT) G.combo = 0;
    if (G.phase === 'build') { G.countdown -= dt; if (G.countdown <= 0) G.startWave(); }

    if (G.phase === 'wave') {
      const w = cfg.waves[G.wave], hpMul = w.base;
      G.waveT += dt;
      while (G.queue.length && G.queue[0].at <= G.waveT) {
        const { type } = G.queue.shift(), E = ENEMIES[type];
        const e = { id: G.nextId++, type, d: 0, hp: hpMul * E.hp, max: hpMul * E.hp, spd: E.spd * (0.95 + ((G.nextId * 37) % 11) / 100), slow: 1, burn: 0, hit: 0, age: 0 };
        G.enemies.push(e); if (type === 'boss') { G.boss = e; emit('boss', { id: e.id }); }
        emit('spawn', { id: e.id, kind: type });
      }
    }
    // التبطيء (الثلج)
    for (const e of G.enemies) e.slow = 1;
    for (const p of G.pads) if (p.type === 'freeze' && p.level) {
      const D = TOWERS.freeze, L = p.level - 1; let any = false;
      for (const e of G.enemies) if (e.hp > 0 && dist2(e, p.x, p.z) <= D.range[L]) { e.slow = Math.min(e.slow, e.type === 'boss' ? 0.5 + D.slow[L] / 2 : D.slow[L]); e.cold = 0.3; damage(e, D.dps[L] * dt, 'freeze'); any = true; }
      p.target = any ? -1 : 0;
    }
    for (const e of G.enemies) { e.d += e.spd * e.slow * dt; e.age += dt; e.hit = Math.max(0, e.hit - dt); e.cold = Math.max(0, (e.cold || 0) - dt); }

    // الأبراج
    for (const p of G.pads) {
      if (!p.level || p.type === 'freeze') continue;
      const D = T(p), L = p.level - 1, r = D.range[L], min = D.min || 0;
      p.cd = Math.max(0, p.cd - dt); p.fired = Math.max(0, p.fired - dt);
      const ok = e => { if (e.hp <= 0) return false; const d = dist2(e, p.x, p.z); return d <= r && d >= min; };
      let t = G.enemies.find(e => e.id === p.target && ok(e));
      if (!t) { t = null; for (const e of G.enemies) if (ok(e) && (!t || e.d > t.d)) t = e; }
      if (!t || t.id !== p.target) p.lock = 0;
      p.target = t ? t.id : 0;
      if (!t) continue;
      if (p.type === 'laser') {
        p.lock = (p.lock || 0) + dt; const k = 1 + Math.min(1, p.lock / D.ramp) * (D.rampMax ?? 1.0);
        damage(t, D.dps[L] * k * dt, 'laser'); t.burn = 0.2; p.heat = k;
      } else if (p.cd <= 0) {
        p.cd = D.rate[L]; p.fired = 0.35;
        if (p.type === 'lightning') {
          const hit = [t]; let cur = t, amt = D.dmg[L];
          while (hit.length < D.chain[L]) {
            const [cx, cz] = enemyXZ(cur); let nx = null, nd = D.jump;
            for (const e of G.enemies) if (e.hp > 0 && !hit.includes(e)) { const d = dist2(e, cx, cz); if (d < nd) { nd = d; nx = e; } }
            if (!nx) break; hit.push(nx); cur = nx;
          }
          emit('zap', { i: p.i, ids: hit.map(e => e.id), pts: hit.map(e => enemyXZ(e)) });
          hit.forEach((e, k) => damage(e, amt * Math.pow(0.82, k), 'lightning'));
        } else {
          const n = p.type === 'mlrs' ? D.n[L] : 1;
          for (let k = 0; k < n; k++) {
            const lead = posAt(t.d + t.spd * t.slow * D.flight), o = lat(t.id);
            let x = lead[0] + Math.cos(lead[2]) * o, z = lead[1] - Math.sin(lead[2]) * o;
            if (n > 1) { const a = k * 2.4, rr = 0.25 + 0.5 * ((k * 7) % 5) / 4; x += Math.cos(a) * rr; z += Math.sin(a) * rr; }
            const fl = D.flight + k * 0.09;
            G.shots.push({ kind: p.type, from: p.i, x, z, t: fl, T: fl, dmg: D.dmg[L], r: D.splash[L] });
            emit('shoot', { i: p.i, kind: p.type, x, z, fl, k });
          }
        }
      }
    }
    // المقذوفات
    for (const s of G.shots) {
      s.t -= dt; if (s.t > 0) continue;
      for (const e of G.enemies) { const d = dist2(e, s.x, s.z); if (d <= s.r) damage(e, s.dmg * (d < s.r * 0.4 ? 1 : 0.65), s.kind === 'bomb' ? 'spark' : s.kind); }
      emit('boom', { x: s.x, z: s.z, r: s.r, kind: s.kind });
    }
    G.shots = G.shots.filter(s => s.t > 0);
    // التسرّب
    for (const e of G.enemies) if (e.hp > 0 && e.d >= LEN) {
      e.hp = 0; const k = ENEMIES[e.type].leak; G.lives -= k; G.leaks += k; emit('leak', { id: e.id, n: k, kind: e.type });
    }
    G.enemies = G.enemies.filter(e => e.hp > 0);
    if (G.boss && G.boss.hp <= 0) G.boss = null;

    if (G.lives <= 0) { G.lives = 0; G.phase = 'lost'; emit('lost'); return; }
    if (G.phase === 'wave' && !G.queue.length && !G.enemies.length) {
      G.gold += cfg.waveBonus; emit('waveEnd', { wave: G.wave }); G.wave++;
      if (G.wave >= cfg.waves.length) {
        const aiTowers = G.pads.filter(p => p.owner === 'ai' && p.level > 0).length;
        G.stars = G.lives < 16 ? 1 : (G.lives === cfg.lives || aiTowers <= PADS.length / 2) ? 3 : 2;
        G.phase = 'won'; emit('won', { stars: G.stars });
      } else { G.phase = 'build'; G.countdown = cfg.breakTime; }
    }
  };
  return G;
}

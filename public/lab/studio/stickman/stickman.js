// Aboden Assets — stickman/stickman.js — ستيك مان عبودين: محرك شخصية عصوية ثنائية الأبعاد على Canvas.
// هيكل عظمي بزوايا (جذع، رأس، ذراعان بمرفقين، رجلان بركبتين) + حركات إجرائية (مشي، جري) وحركات بإطارات مفتاحية
// (قفز، شقلبة، دحرجة، زحلقة، تسلق، لكمات، ركلات، سيف، صد، انصدام، سقوط وقيام، تلويح، رقص، فرحة، جلوس…)،
// وتعابير وجه، وإكسسوارات (شماغ وعقال، عصابة نينجا، تاج، كاب، عباءة، وشاح، قفازات، سيف، مضرب، عصا)، وأسلوبان للرسم
// (خط نظيف للألعاب، أو قلم يرتجف مثل الرسم اليدوي)، وتأثيرات (غبار، شرر الضربة، ظلال الحركة)، وتصدير شيت صور.
// الاستعمال: const s = new StickMan({ preset: 'ninja' }); s.play('punch'); s.update(dt); s.draw(ctx, x, groundY);
(function (g) {
  'use strict';
  const PI = Math.PI, TAU = PI * 2;
  // أطوال العظام بوحدة «بكسل عند مقياس 1» (طول الشخصية ~ 100)
  const L = { torso: 30, neck: 5, head: 10, ua: 16, fa: 15, th: 21, sh: 21 };
  const HIP = L.th + L.sh; // ارتفاع الورك فوق الأرض واقفاً
  const KEYS = ['x', 'y', 'rot', 'torso', 'neck', 'uaL', 'faL', 'uaR', 'faR', 'thL', 'shL', 'thR', 'shR', 'wpn'];
  const STAND = { x: 0, y: 0, rot: 0, torso: 0, neck: 0, uaL: 0.18, faL: 0.15, uaR: -0.12, faR: 0.2, thL: 0.06, shL: -0.04, thR: -0.06, shR: -0.02, wpn: 0 };
  const P = o => Object.assign({}, STAND, o);
  const GUARD = P({ torso: 0.12, uaL: 0.75, faL: 2.3, uaR: 0.45, faR: 2.4, thL: 0.32, shL: -0.25, thR: -0.28, shR: -0.15, y: 3 });
  const CROUCH = P({ y: 13, torso: 0.35, thL: 1.05, shL: -1.6, thR: 0.75, shR: -1.6, uaL: 0.6, faL: 1.2, uaR: 0.3, faR: 1.4 });
  const LYING = P({ rot: -PI / 2, y: HIP - 5, x: -22, torso: 0, neck: 0.1, uaL: 2.6, faL: 0.3, uaR: 2.9, faR: -0.2, thL: 0.25, shL: -0.4, thR: -0.05, shR: 0 });

  // ---------- الحركات ----------
  // كل حركة: frames [[زمن 0..1, وضعية]]، dur بالثواني، loop أو hold، face (تعبير)، hit (نافذة ضربة للعب)، trail (ظلال)
  const A = {
    idle: { label: 'وقوف', cat: 'move', dur: 2.2, loop: true, frames: [[0, P({})], [0.5, P({ y: 1.2, uaL: 0.22, uaR: -0.16, torso: 0.02 })], [1, P({})]] },
    walk: { label: 'مشي', cat: 'move', proc: 'walk', loop: true, dur: 1 },
    run: { label: 'جري', cat: 'move', proc: 'run', loop: true, dur: 1, dust: true },
    crouch: { label: 'انحناء', cat: 'move', dur: 0.25, hold: true, frames: [[0, P({})], [1, CROUCH]] },
    jump: { label: 'قفز', cat: 'move', dur: 0.95, frames: [[0, P({})], [0.1, P({ y: 11, torso: 0.3, thL: 0.95, shL: -1.5, thR: 0.75, shR: -1.5, uaL: -0.5, uaR: -0.7, faL: 0.4, faR: 0.4 })], [0.3, P({ y: -42, torso: -0.05, thL: 0.35, shL: -0.6, thR: -0.25, shR: -0.4, uaL: 2.7, faL: 0.2, uaR: 2.5, faR: 0.3 })], [0.6, P({ y: -50, torso: 0.15, thL: 1.2, shL: -1.9, thR: 0.9, shR: -1.7, uaL: 1.4, faL: 0.6, uaR: 1.2, faR: 0.8 })], [0.82, P({ y: 9, torso: 0.3, thL: 0.9, shL: -1.4, thR: 0.7, shR: -1.4, uaL: 0.5, uaR: 0.3 })], [1, P({})]], land: 0.82 },
    flip: { label: 'شقلبة خلفية', cat: 'move', dur: 1.05, frames: [[0, P({})], [0.15, P({ y: 10, torso: 0.3, thL: 0.9, shL: -1.5, thR: 0.8, shR: -1.5, uaL: -0.6, uaR: -0.6 })], [0.3, P({ y: -45, rot: -0.6, uaL: 2.8, uaR: 2.8, thL: 0.2, thR: 0.1 })], [0.55, P({ y: -58, rot: -PI, torso: 0.4, thL: 1.6, shL: -2.2, thR: 1.5, shR: -2.2, uaL: 1.2, faL: 1, uaR: 1.2, faR: 1 })], [0.78, P({ y: -20, rot: -TAU + 0.5, thL: 0.5, shL: -0.6, thR: 0.4, shR: -0.5, uaL: 2.2, uaR: 2.0 })], [0.88, P({ y: 9, rot: -TAU, torso: 0.3, thL: 0.9, shL: -1.4, thR: 0.7, shR: -1.4 })], [1, P({ rot: -TAU })]], land: 0.88, trail: true, face: 'happy' },
    roll: { label: 'دحرجة', cat: 'move', dur: 0.85, frames: [[0, P({})], [0.18, P({ y: 14, x: 8, torso: 0.9, thL: 1.3, shL: -2.2, thR: 1.2, shR: -2.2, uaL: 1.2, uaR: 1.0 })], [0.6, P({ y: 24, x: 46, rot: TAU * 0.75, torso: 1.2, thL: 1.8, shL: -2.5, thR: 1.7, shR: -2.5, uaL: 1.6, faL: 1.4, uaR: 1.5, faR: 1.4 })], [0.82, P({ y: 12, x: 64, rot: TAU, torso: 0.4, thL: 1, shL: -1.6, thR: 0.8, shR: -1.6 })], [1, P({ x: 70, rot: TAU })]], dash: 70, dust: true },
    slide: { label: 'زحلقة', cat: 'move', dur: 0.85, frames: [[0, P({})], [0.15, P({ y: 10, x: 14, torso: -0.3, thL: 0.9, shL: -0.6, thR: 0.2, shR: -1.4 })], [0.3, P({ y: 27, x: 40, torso: -1.0, neck: 0.4, thL: 1.55, shL: -0.05, thR: 0.75, shR: -1.9, uaL: -0.9, faL: 0.2, uaR: 0.8, faR: 0.3 })], [0.75, P({ y: 27, x: 78, torso: -0.95, neck: 0.4, thL: 1.5, shL: -0.05, thR: 0.75, shR: -1.9, uaL: -0.9, faL: 0.2, uaR: 0.8, faR: 0.3 })], [1, P({ x: 90 })]], dash: 90, dust: true, trail: true },
    climb: { label: 'تسلق', cat: 'move', dur: 1.1, loop: true, frames: [[0, P({ torso: 0.08, uaL: 3.0, faL: -0.3, uaR: 2.5, faR: 0.5, thL: 0.9, shL: -1.6, thR: 0.25, shR: -0.4, y: -2 })], [0.5, P({ torso: 0.08, uaL: 2.5, faL: 0.5, uaR: 3.0, faR: -0.3, thL: 0.25, shL: -0.4, thR: 0.9, shR: -1.6, y: -8 })], [1, P({ torso: 0.08, uaL: 3.0, faL: -0.3, uaR: 2.5, faR: 0.5, thL: 0.9, shL: -1.6, thR: 0.25, shR: -0.4, y: -2 })]] },
    punch: { label: 'لكمات', cat: 'fight', dur: 0.55, frames: [[0, GUARD], [0.12, P(Object.assign({}, GUARD, { torso: 0.2, uaR: 1.57, faR: 0.05 }))], [0.25, GUARD], [0.38, P(Object.assign({}, GUARD, { torso: 0.3, x: 6, uaL: 1.6, faL: 0.0, uaR: 0.2, faR: 2.4 }))], [0.55, GUARD], [1, P({})]], hit: [[0.08, 0.17, 30, -38, 'light'], [0.33, 0.43, 34, -38, 'light']], face: 'angry', trail: true },
    kick: { label: 'ركلة', cat: 'fight', dur: 0.65, frames: [[0, GUARD], [0.2, P(Object.assign({}, GUARD, { thR: 1.3, shR: -1.9, torso: -0.15 }))], [0.36, P(Object.assign({}, GUARD, { torso: -0.42, thR: 1.6, shR: -0.02, thL: 0.05, shL: -0.1, uaL: 1.0, faL: 1.8 }))], [0.55, P(Object.assign({}, GUARD, { thR: 1.2, shR: -1.8 }))], [0.75, GUARD], [1, P({})]], hit: [[0.3, 0.45, 38, -16, 'heavy']], face: 'angry', trail: true },
    uppercut: { label: 'لكمة صاعدة', cat: 'fight', dur: 0.6, frames: [[0, GUARD], [0.2, P(Object.assign({}, GUARD, { y: 10, torso: 0.4, uaR: 0.1, faR: 2.0, thL: 0.8, shL: -1.2, thR: 0.4, shR: -1.1 }))], [0.38, P(Object.assign({}, GUARD, { y: -10, torso: -0.15, uaR: 2.7, faR: 0.5, thL: 0.2, shL: -0.1, thR: -0.3, shR: -0.4 }))], [0.6, GUARD], [1, P({})]], hit: [[0.3, 0.45, 26, -55, 'launch']], face: 'angry', trail: true },
    flykick: { label: 'ركلة طائرة', cat: 'fight', dur: 0.95, frames: [[0, GUARD], [0.15, P({ y: 10, torso: 0.3, thL: 0.9, shL: -1.5, thR: 0.8, shR: -1.5, uaL: -0.5, uaR: -0.5 })], [0.35, P({ y: -38, x: 30, torso: -0.5, thR: 1.65, shR: 0, thL: 0.6, shL: -2.2, uaL: 2.0, faL: 0.4, uaR: -1.2, faR: 0.5 })], [0.62, P({ y: -26, x: 70, torso: -0.55, thR: 1.7, shR: 0, thL: 0.6, shL: -2.2, uaL: 2.0, faL: 0.4, uaR: -1.2, faR: 0.5 })], [0.85, P({ y: 8, x: 86, torso: 0.3, thL: 0.9, shL: -1.4, thR: 0.7, shR: -1.4 })], [1, P({ x: 90 })]], hit: [[0.33, 0.66, 40, -26, 'launch']], dash: 90, face: 'angry', trail: true, land: 0.85 },
    block: { label: 'صدّ', cat: 'fight', dur: 0.2, hold: true, frames: [[0, P({})], [1, P({ y: 6, torso: 0.15, uaL: 1.25, faL: 2.5, uaR: 1.0, faR: 2.6, thL: 0.45, shL: -0.6, thR: -0.25, shR: -0.4 })]], face: 'angry' },
    slash: { label: 'ضربة سيف', cat: 'fight', dur: 0.6, frames: [[0, GUARD], [0.22, P(Object.assign({}, GUARD, { torso: -0.25, uaR: -2.7, faR: 0.4, wpn: -0.4 }))], [0.36, P(Object.assign({}, GUARD, { torso: 0.45, x: 8, uaR: 1.3, faR: 0.1, wpn: 0.6, thL: 0.6, shL: -0.6 }))], [0.6, P(Object.assign({}, GUARD, { torso: 0.3, uaR: 0.9, faR: 0.4, wpn: 0.9 }))], [1, P({})]], hit: [[0.26, 0.42, 46, -30, 'heavy']], face: 'angry', trail: true, weapon: true },
    hurt: { label: 'انصدام', cat: 'fight', dur: 0.5, frames: [[0, P({})], [0.18, P({ x: -10, torso: -0.5, neck: -0.45, uaL: -1.2, faL: 0.9, uaR: -0.9, faR: 1.2, thL: -0.2, thR: 0.25, shR: -0.3 })], [0.5, P({ x: -14, torso: -0.2, neck: -0.1, uaL: 0.4, uaR: 0.2 })], [1, P({ x: -14 })]], dash: -14, face: 'hurt' },
    knockdown: { label: 'سقوط', cat: 'fight', dur: 1.0, hold: true, frames: [[0, P({})], [0.18, P({ x: -12, torso: -0.6, neck: -0.5, uaL: -1.6, uaR: -1.3, faL: 0.8, faR: 1 })], [0.45, P({ x: -20, y: -10, rot: -0.9, torso: -0.3, uaL: 2.2, uaR: 2.5, thL: 0.9, shL: -0.6, thR: 0.6, shR: -0.2 })], [0.7, P(Object.assign({}, LYING, { y: HIP - 12 }))], [0.82, P(Object.assign({}, LYING, { y: HIP - 8 }))], [1, LYING]], face: 'ko', dust: 0.7 },
    getup: { label: 'قيام', cat: 'fight', dur: 1.0, frames: [[0, LYING], [0.3, P({ rot: -0.9, x: -14, y: 24, torso: 0.9, uaL: 0.8, faL: 0.2, uaR: 0.6, faR: 0.2, thL: 1.8, shL: -2.3, thR: 1.5, shR: -2.2 })], [0.65, P(Object.assign({}, CROUCH, { x: -6 }))], [1, P({})]], face: 'hurt' },
    wave: { label: 'تلويح', cat: 'fun', dur: 1.1, loop: true, frames: [[0, P({ uaR: 2.7, faR: 0.6, neck: 0.1 })], [0.25, P({ uaR: 2.7, faR: -0.3, neck: 0.1 })], [0.5, P({ uaR: 2.7, faR: 0.6, neck: 0.1 })], [0.75, P({ uaR: 2.7, faR: -0.3, neck: 0.1 })], [1, P({ uaR: 2.7, faR: 0.6, neck: 0.1 })]], face: 'happy' },
    dance: { label: 'رقص', cat: 'fun', dur: 1.4, loop: true, frames: [[0, P({ x: -4, torso: -0.15, uaL: 2.7, faL: 0.5, uaR: 0.6, faR: 1.4, thL: 0.35, shL: -0.6, thR: -0.1 })], [0.25, P({ y: 4, uaL: 1.6, faL: 1.6, uaR: 1.6, faR: 1.6, thL: 0.5, shL: -0.9, thR: 0.5, shR: -0.9 })], [0.5, P({ x: 4, torso: 0.15, uaR: 2.7, faR: 0.5, uaL: 0.6, faL: 1.4, thR: 0.35, shR: -0.6, thL: -0.1 })], [0.75, P({ y: 4, uaL: 1.6, faL: 1.6, uaR: 1.6, faR: 1.6, thL: 0.5, shL: -0.9, thR: 0.5, shR: -0.9 })], [1, P({ x: -4, torso: -0.15, uaL: 2.7, faL: 0.5, uaR: 0.6, faR: 1.4, thL: 0.35, shL: -0.6, thR: -0.1 })]], face: 'happy' },
    floss: { label: 'رقصة فلوس', cat: 'fun', dur: 0.8, loop: true, frames: [[0, P({ x: 3, torso: -0.08, uaL: 0.9, faL: 0.1, uaR: 0.6, faR: 0.1 })], [0.25, P({ x: -3, torso: 0.08, uaL: -0.7, faL: 0.1, uaR: -0.9, faR: 0.1 })], [0.5, P({ x: 3, torso: -0.08, uaL: 0.9, faL: 0.1, uaR: 0.6, faR: 0.1 })], [0.75, P({ x: -3, torso: 0.08, uaL: -0.7, faL: 0.1, uaR: -0.9, faR: 0.1 })], [1, P({ x: 3, torso: -0.08, uaL: 0.9, faL: 0.1, uaR: 0.6, faR: 0.1 })]], face: 'cool' },
    cheer: { label: 'فرحة', cat: 'fun', dur: 0.75, loop: true, frames: [[0, P({ y: 4, uaL: 2.5, faL: 0.3, uaR: 2.3, faR: 0.3, thL: 0.4, shL: -0.7, thR: 0.3, shR: -0.7 })], [0.45, P({ y: -18, uaL: 2.9, faL: 0.0, uaR: 2.7, faR: 0.0, thL: 0.25, shL: -0.8, thR: -0.1, shR: -0.9 })], [1, P({ y: 4, uaL: 2.5, faL: 0.3, uaR: 2.3, faR: 0.3, thL: 0.4, shL: -0.7, thR: 0.3, shR: -0.7 })]], face: 'happy' },
    sit: { label: 'جلوس', cat: 'fun', dur: 0.4, hold: true, frames: [[0, P({})], [1, P({ y: 20, torso: -0.08, thL: 1.57, shL: -1.5, thR: 1.45, shR: -1.45, uaL: 0.5, faL: 0.6, uaR: 0.4, faR: 0.7 })]] },
    think: { label: 'تفكير', cat: 'fun', dur: 0.4, hold: true, frames: [[0, P({})], [1, P({ neck: 0.25, uaR: 0.55, faR: 2.55, uaL: 0.6, faL: 1.7, thL: 0.12, thR: -0.1 })]], face: 'think' },
    laugh: { label: 'ضحك', cat: 'fun', dur: 0.5, loop: true, frames: [[0, P({ torso: -0.25, neck: -0.25, uaL: 0.7, faL: 1.6, uaR: 0.6, faR: 1.6 })], [0.5, P({ torso: 0.15, neck: 0.1, uaL: 0.8, faL: 1.7, uaR: 0.7, faR: 1.7, y: 2 })], [1, P({ torso: -0.25, neck: -0.25, uaL: 0.7, faL: 1.6, uaR: 0.6, faR: 1.6 })]], face: 'laugh' }
  };
  A.walk.frames = A.run.frames = null;

  // ---------- الشخصيات الجاهزة ----------
  const PRESETS = {
    classic: { name: 'كلاسيكي', color: '#1d1d1f', face: true },
    ninja: { name: 'نينجا', color: '#17171a', accent: '#d83a2a', hat: 'headband', mask: true, scarf: true },
    samurai: { name: 'ساموراي', color: '#1f3a6a', accent: '#c9302c', hat: 'topknot', weapon: 'sword' },
    hero: { name: 'بطل خارق', color: '#c62828', accent: '#1e5bd8', cape: true, hat: 'mask' },
    king: { name: 'الملك', color: '#5b2a86', accent: '#d8a71e', hat: 'crown', cape: true, capeColor: '#b3261e', weapon: 'staff' },
    saudi: { name: 'ابن البلد', color: '#1d1d1f', accent: '#c62828', hat: 'shmagh', face: true },
    boxer: { name: 'ملاكم', color: '#1d1d1f', accent: '#d32f2f', gloves: true, hat: 'headband' },
    player: { name: 'لاعب', color: '#2e7d32', accent: '#f9a825', hat: 'cap', weapon: 'bat' },
    robot: { name: 'روبوت', color: '#546e7a', accent: '#26c6da', head: 'square', face: true }
  };

  // ---------- أدوات ----------
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const dir = a => [Math.sin(a), Math.cos(a)]; // 0 = للأسفل، الموجب = للأمام
  function mix(a, b, t) { const o = {}; for (const k of KEYS) o[k] = lerp(a[k] || 0, b[k] || 0, t); return o; }
  function sample(anim, t) {
    const f = anim.frames; if (t <= f[0][0]) return f[0][1];
    for (let i = 0; i < f.length - 1; i++) { const [t0, p0] = f[i], [t1, p1] = f[i + 1]; if (t <= t1) return mix(p0, p1, ease((t - t0) / Math.max(1e-6, t1 - t0))); }
    return f[f.length - 1][1];
  }
  // حركة المشي والجري إجرائياً بطور phase
  function gait(ph, run) {
    const s = Math.sin(ph), c = Math.cos(ph), A1 = run ? 0.85 : 0.42, knee = run ? 1.9 : 0.85;
    const legL = A1 * s, legR = -A1 * s;
    const bendL = -knee * Math.pow(Math.max(0, Math.sin(ph + 1.9)), 1.5) - (run ? 0.25 : 0.05), bendR = -knee * Math.pow(Math.max(0, Math.sin(ph + 1.9 + PI)), 1.5) - (run ? 0.25 : 0.05);
    return P({ y: (run ? -3 : 0) - Math.abs(c) * (run ? 4 : 1.6) + (run ? 2 : 0.6), torso: run ? 0.32 : 0.06, neck: run ? -0.15 : 0,
      thL: legL + (run ? 0.15 : 0), shL: bendL, thR: legR + (run ? 0.15 : 0), shR: bendR,
      uaL: -A1 * 0.9 * s + (run ? 0.2 : 0.05), faL: run ? 1.5 : 0.35 + 0.2 * Math.max(0, -s), uaR: A1 * 0.9 * s + (run ? 0.2 : 0.05), faR: run ? 1.5 : 0.35 + 0.2 * Math.max(0, s) });
  }
  // ضجيج حتمي لارتجاف الخط
  const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };

  class StickMan {
    constructor(o) {
      o = o || {};
      this.opt = Object.assign({ scale: 1, width: 5, sketch: false, face: true, trail: true, facing: 1 }, PRESETS[o.preset || 'classic'], o);
      this.facing = this.opt.facing; this.state = 'idle'; this.t = 0; this.phase = 0; this.pose = P({}); this.hist = []; this.time = 0; this.fx = []; this.done = null; this.speed = 1;
    }
    setPreset(id) { const keep = { scale: this.opt.scale, width: this.opt.width, sketch: this.opt.sketch, trail: this.opt.trail }; this.opt = Object.assign({ face: true, facing: this.facing }, PRESETS[id], keep); this.opt.preset = id; }
    play(name, onDone) { if (!A[name]) return; if (this.state === name && (A[name].loop || A[name].hold)) return; this.state = name; this.t = 0; this.done = onDone || null; this.hitDone = {}; }
    get anim() { return A[this.state]; }
    update(dt) {
      this.time += dt; const a = A[this.state];
      if (a.proc) { this.phase += dt * (a.proc === 'run' ? 11 : 6.5) * this.speed; this.pose = gait(this.phase, a.proc === 'run'); if (a.dust && Math.sin(this.phase) * Math.sin(this.phase - dt * 11) < 0) this.puff(0, 0, 3); }
      else {
        const prev = this.t; this.t += dt / a.dur;
        if (a.land && prev < a.land && this.t >= a.land) this.puff(this.pose.x, 0, 8);
        if (typeof a.dust === 'number' && prev < a.dust && this.t >= a.dust) this.puff(this.pose.x - 20, 0, 10);
        if (this.t >= 1) { if (a.loop) this.t %= 1; else if (a.hold) this.t = 1; else { if (a.dash) { this.pose.x -= a.dash; this.moved = (this.moved || 0) + a.dash; } const d = this.done; this.done = null; this.state = 'idle'; this.t = 0; if (d) d(); } }
        const target = sample(A[this.state], Math.min(1, this.t));
        // انتقال ناعم من الوضعية السابقة في أول جزء من الحركة
        this.pose = mix(this.pose, target, Math.min(1, dt * 22));
      }
      if (this.opt.trail && (A[this.state].trail)) { this.hist.push(Object.assign({}, this.pose)); if (this.hist.length > 5) this.hist.shift(); } else if (this.hist.length) this.hist.shift();
      for (const f of this.fx) { f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.g || 0) * dt; } this.fx = this.fx.filter(f => f.life > 0);
    }
    // نافذة الضربة الحالية (للعب): {x,y,r,kind} نسبة لنقطة الشخصية أو null
    hitbox() { const a = A[this.state]; if (!a.hit) return null; for (const [t0, t1, hx, hy, kind] of a.hit) if (this.t >= t0 && this.t <= t1) return { x: hx * this.facing * this.opt.scale, y: hy * this.opt.scale, r: 16 * this.opt.scale, kind, key: t0 }; return null; }
    puff(x, y, n) { for (let i = 0; i < n; i++) this.fx.push({ type: 'dust', x: x * this.facing + (Math.random() - 0.5) * 14, y: -2, vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 40, life: 0.35 + Math.random() * 0.3, max: 0.65, r: 2 + Math.random() * 3 }); }
    impact(x, y, kind) { const n = kind === 'light' ? 8 : 14; for (let i = 0; i < n; i++) { const a = i / n * TAU; this.fx.push({ type: 'spark', x, y, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, life: 0.18, max: 0.18, a }); } this.fx.push({ type: 'ring', x, y, vx: 0, vy: 0, life: 0.22, max: 0.22 }); }

    // حساب المفاصل (Forward Kinematics) بإحداثيات الشاشة نسبة لنقطة القدم على الأرض
    joints(p, rootX) {
      const s = this.opt.scale, f = this.facing, ax = rootX === false ? 0 : p.x;
      const hip = [ax * f * s, -(HIP - p.y) * s], rot = p.rot || 0;
      const R = v => { const c = Math.cos(rot * f), sn = Math.sin(rot * f), dx = v[0] - hip[0], dy = v[1] - hip[1]; return [hip[0] + dx * c - dy * sn, hip[1] + dx * sn + dy * c]; };
      const add = (a, d, len) => [a[0] + d[0] * len * s * f, a[1] + d[1] * len * s];
      const up = [Math.sin(p.torso), -Math.cos(p.torso)];
      const chest = add(hip, up, L.torso), hd = [Math.sin(p.torso + p.neck), -Math.cos(p.torso + p.neck)];
      const neckTop = add(chest, hd, L.neck), head = add(chest, hd, L.neck + L.head);
      const elL = add(chest, dir(p.uaL), L.ua), haL = add(elL, dir(p.uaL + p.faL), L.fa), elR = add(chest, dir(p.uaR), L.ua), haR = add(elR, dir(p.uaR + p.faR), L.fa);
      const knL = add(hip, dir(p.thL), L.th), ftL = add(knL, dir(p.thL + p.shL), L.sh), knR = add(hip, dir(p.thR), L.th), ftR = add(knR, dir(p.thR + p.shR), L.sh);
      const J = { hip, chest, neckTop, head, elL, haL, elR, haR, knL, ftL, knR, ftR };
      if (rot) for (const k in J) if (k !== 'hip') J[k] = R(J[k]);
      J.headAng = (p.torso + p.neck + rot) * f; J.handAngR = (p.uaR + p.faR + (rot || 0)) * f; J.p = p;
      return J;
    }
    // ---------- الرسم ----------
    draw(ctx, x, y, o) {
      o = o || {}; const s = this.opt.scale;
      ctx.save(); ctx.translate(x, y);
      // الظل على الأرض
      const lift = Math.max(0, -this.pose.y); ctx.fillStyle = 'rgba(0,0,0,' + (0.13 * Math.max(0.3, 1 - lift / 70)) + ')'; ctx.beginPath(); ctx.ellipse(this.pose.x * this.facing * s * (o.rootX === false ? 0 : 1), 0, 20 * s * Math.max(0.5, 1 - lift / 90), 4 * s, 0, 0, TAU); ctx.fill();
      // ظلال الحركة
      if (this.opt.trail) this.hist.forEach((hp, i) => { ctx.globalAlpha = 0.08 + i * 0.05; this.drawBody(ctx, this.joints(hp, o.rootX), true); }); ctx.globalAlpha = 1;
      this.drawBody(ctx, this.joints(this.pose, o.rootX), false);
      // التأثيرات
      for (const f of this.fx) { const k = f.life / f.max; ctx.globalAlpha = k;
        if (f.type === 'dust') { ctx.fillStyle = '#b8ab98'; ctx.beginPath(); ctx.arc(f.x * s, f.y * s, f.r * s * (1.6 - k * 0.6), 0, TAU); ctx.fill(); }
        else if (f.type === 'spark') { ctx.strokeStyle = '#ffb300'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x - Math.cos(f.a) * 14 * s * k, f.y - Math.sin(f.a) * 14 * s * k); ctx.stroke(); }
        else if (f.type === 'ring') { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4 * s * k; ctx.beginPath(); ctx.arc(f.x, f.y, (1 - k) * 34 * s + 6 * s, 0, TAU); ctx.stroke(); } }
      ctx.globalAlpha = 1; ctx.restore();
    }
    drawBody(ctx, J, ghost) {
      const o = this.opt, s = o.scale, w = o.width * s, col = ghost ? (o.accent || '#888') : o.color, f = this.facing;
      const boil = o.sketch ? Math.floor(this.time * 9) : 0;
      const jit = (pt, i) => o.sketch ? [pt[0] + (hash(i, boil) - 0.5) * 3.4 * s, pt[1] + (hash(i + 50, boil) - 0.5) * 3.4 * s] : pt;
      const line = (pts, width, c, id) => { ctx.strokeStyle = c; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const pass = (k) => { ctx.beginPath(); pts.forEach((pt, i) => { const q = jit(pt, id * 7 + i + k * 31); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); };
        pass(0); if (o.sketch && !ghost) { ctx.globalAlpha *= 0.45; ctx.lineWidth = width * 0.55; pass(1); ctx.globalAlpha /= 0.45; } };
      const back = ghost ? col : shade(col, 0.35);
      // العباءة خلف كل شيء
      if (o.cape && !ghost) { const sway = Math.sin(this.time * 7) * 4 * s, spd = this.state === 'run' || this.state === 'slide' || this.state === 'flykick' ? 1.6 : 1; const c = J.chest, h = J.hip; ctx.fillStyle = o.capeColor || o.accent; ctx.beginPath(); ctx.moveTo(c[0] - 4 * s * f, c[1] + 2 * s); ctx.quadraticCurveTo(c[0] - 18 * s * f * spd, (c[1] + h[1]) / 2 + sway, h[0] - (22 + 10 * spd) * s * f, h[1] + 14 * s - 6 * s * (spd - 1) + sway); ctx.lineTo(h[0] - 8 * s * f, h[1] + 16 * s); ctx.quadraticCurveTo(h[0] - 4 * s * f, (c[1] + h[1]) / 2, c[0] + 3 * s * f, c[1] + 2 * s); ctx.closePath(); ctx.fill(); }
      // الوشاح يطير خلف الرقبة
      if (o.scarf && !ghost) { const n = J.neckTop, t = this.time; ctx.strokeStyle = o.accent; ctx.lineWidth = w * 0.8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(n[0], n[1] + 3 * s); for (let i = 1; i <= 4; i++) ctx.lineTo(n[0] - i * 7 * s * f, n[1] + 3 * s + Math.sin(t * 9 + i) * 3 * s + i * 1.5 * s); ctx.stroke(); }
      // الأطراف الخلفية
      line([J.chest, J.elR, J.haR], w, back, 1); line([J.hip, J.knR, J.ftR], w, back, 2);
      // الجذع والرجل الأمامية
      line([J.hip, J.chest, J.neckTop], w * 1.05, col, 3); line([J.hip, J.knL, J.ftL], w, col, 4);
      // الرأس
      const hr = L.head * s, H = J.head;
      ctx.lineWidth = w; ctx.strokeStyle = col; ctx.fillStyle = o.fill || '#ffffff';
      if (o.head === 'square') { ctx.save(); ctx.translate(H[0], H[1]); ctx.rotate(J.headAng); roundRect(ctx, -hr, -hr, hr * 2, hr * 2, 3 * s); ctx.fill(); ctx.stroke(); ctx.fillStyle = o.accent; ctx.fillRect(-1.5 * s, -hr - 6 * s, 3 * s, 6 * s); ctx.beginPath(); ctx.arc(0, -hr - 7 * s, 2.5 * s, 0, TAU); ctx.fill(); ctx.restore(); }
      else { const q = jit(H, 99); ctx.beginPath(); ctx.arc(q[0], q[1], hr, 0, TAU); ctx.fill(); ctx.stroke(); }
      if (!ghost) { this.drawFace(ctx, J, hr); this.drawHat(ctx, J, hr, w); }
      // الذراع الأمامية والسلاح والقفازات
      line([J.chest, J.elL, J.haL], w, col, 5);
      if (o.weapon && !ghost) this.drawWeapon(ctx, J, w);
      if (o.gloves && !ghost) { ctx.fillStyle = o.accent; for (const hnd of [J.haL, J.haR]) { ctx.beginPath(); ctx.arc(hnd[0], hnd[1], 5.2 * s, 0, TAU); ctx.fill(); } }
    }
    drawFace(ctx, J, hr) {
      const o = this.opt, s = o.scale, f = this.facing; if (o.face === false) return;
      const a = A[this.state], mood = this.forceFace || a.face || 'calm';
      ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(J.headAng); ctx.scale(f, 1);
      const ink = o.head === 'square' ? o.accent : (o.faceColor || o.color);
      ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 1.8 * s; ctx.lineCap = 'round';
      if (o.mask) { ctx.fillStyle = o.color; ctx.beginPath(); ctx.arc(0, 0, hr, 0.15 * PI, 0.85 * PI); ctx.lineTo(-hr, -1 * s); ctx.lineTo(hr, -1 * s); ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, hr, PI * 1.05, PI * 1.95); ctx.lineTo(hr, -4.5 * s); ctx.lineTo(-hr, -4.5 * s); ctx.fill(); ctx.fillStyle = '#fff'; }
      const ex = 3.2 * s, ey = -2 * s, blink = (Math.sin(this.time * 2.3) > 0.985);
      const eye = (x) => { if (mood === 'ko') { ctx.beginPath(); ctx.moveTo(x - 1.8 * s, ey - 1.8 * s); ctx.lineTo(x + 1.8 * s, ey + 1.8 * s); ctx.moveTo(x + 1.8 * s, ey - 1.8 * s); ctx.lineTo(x - 1.8 * s, ey + 1.8 * s); ctx.stroke(); }
        else if (mood === 'hurt' || mood === 'laugh' || blink) { ctx.beginPath(); ctx.moveTo(x - 1.8 * s, ey); ctx.lineTo(x + 1.8 * s, ey + (mood === 'laugh' ? -1 : 0.6) * s); ctx.stroke(); }
        else if (mood === 'happy') { ctx.beginPath(); ctx.arc(x, ey + 0.8 * s, 1.7 * s, PI * 1.1, PI * 1.9); ctx.stroke(); }
        else { ctx.beginPath(); ctx.arc(x, ey, 1.35 * s, 0, TAU); ctx.fill(); } };
      if (mood === 'cool') { ctx.fillStyle = '#111'; roundRect(ctx, 0, ey - 2 * s, 9 * s, 3.6 * s, 1.2 * s); ctx.fill(); ctx.fillRect(-3 * s, ey - 1.6 * s, 4 * s, 1.2 * s); }
      else { eye(ex * 0.35); eye(ex * 1.75); }
      if (mood === 'angry') { ctx.beginPath(); ctx.moveTo(0, ey - 3.4 * s); ctx.lineTo(2.6 * s, ey - 2.4 * s); ctx.moveTo(4.4 * s, ey - 2.4 * s); ctx.lineTo(7 * s, ey - 3.6 * s); ctx.stroke(); }
      if (!o.mask) { ctx.beginPath();
        if (mood === 'happy' || mood === 'cool') ctx.arc(3.6 * s, 2.5 * s, 2.6 * s, 0.15 * PI, 0.85 * PI);
        else if (mood === 'laugh') { ctx.arc(3.6 * s, 2.6 * s, 2.8 * s, 0, PI); ctx.closePath(); ctx.fill(); }
        else if (mood === 'hurt' || mood === 'ko') { ctx.arc(3.6 * s, 5 * s, 1.8 * s, PI * 1.15, PI * 1.85); }
        else if (mood === 'angry') { ctx.moveTo(1.6 * s, 4.4 * s); ctx.lineTo(5.6 * s, 4 * s); }
        else if (mood === 'think') { ctx.moveTo(2 * s, 4 * s); ctx.lineTo(5 * s, 4.6 * s); }
        else ctx.arc(3.6 * s, 2.8 * s, 1.8 * s, 0.2 * PI, 0.8 * PI);
        ctx.stroke(); }
      ctx.restore();
    }
    drawHat(ctx, J, hr, w) {
      const o = this.opt, s = o.scale, f = this.facing, t = this.time; if (!o.hat) return;
      ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(J.headAng); ctx.scale(f, 1);
      const spd = this.state === 'run' || this.state === 'slide' || this.state === 'flykick' ? 1.7 : 1;
      if (o.hat === 'headband' || o.hat === 'mask') { ctx.fillStyle = o.hat === 'mask' ? o.accent : o.accent; if (o.hat === 'mask') { ctx.beginPath(); ctx.moveTo(-hr * 0.95, -4.5 * s); ctx.lineTo(hr * 0.98, -4.5 * s); ctx.lineTo(hr * 0.96, 0.6 * s); ctx.lineTo(-hr * 0.9, 0.2 * s); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(1.3 * s, -2 * s, 1.6 * s, 1.2 * s, 0, 0, TAU); ctx.ellipse(6 * s, -2 * s, 1.6 * s, 1.2 * s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = o.color; ctx.beginPath(); ctx.arc(1.6 * s, -2 * s, 0.7 * s, 0, TAU); ctx.arc(6.3 * s, -2 * s, 0.7 * s, 0, TAU); ctx.fill(); }
        else { ctx.fillRect(-hr - 0.5 * s, -6.5 * s, hr * 2 + 1 * s, 3.4 * s); ctx.strokeStyle = o.accent; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round'; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.moveTo(-hr, -5 * s); ctx.quadraticCurveTo(-hr - 8 * s * spd, -4 * s + Math.sin(t * 10 + k) * 3 * s, -hr - (14 + k * 4) * s * spd, -1 * s + Math.sin(t * 9 + k * 2) * 4 * s + k * 3 * s); ctx.stroke(); } } }
      else if (o.hat === 'crown') { ctx.fillStyle = o.accent; ctx.beginPath(); ctx.moveTo(-7 * s, -hr + 1 * s); ctx.lineTo(-8 * s, -hr - 7 * s); ctx.lineTo(-4 * s, -hr - 3 * s); ctx.lineTo(0, -hr - 9 * s); ctx.lineTo(4 * s, -hr - 3 * s); ctx.lineTo(8 * s, -hr - 7 * s); ctx.lineTo(7 * s, -hr + 1 * s); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.arc(0, -hr - 2 * s, 1.4 * s, 0, TAU); ctx.fill(); }
      else if (o.hat === 'cap') { ctx.fillStyle = o.accent; ctx.beginPath(); ctx.arc(0, -1.5 * s, hr + 0.6 * s, PI, TAU); ctx.fill(); ctx.fillRect(2 * s, -2.5 * s, hr + 6 * s, 2.6 * s); }
      else if (o.hat === 'topknot') { ctx.fillStyle = o.color; ctx.beginPath(); ctx.arc(-2 * s, -hr - 3 * s, 3.6 * s, 0, TAU); ctx.fill(); ctx.fillStyle = o.accent; ctx.fillRect(-hr - 0.4 * s, -5.5 * s, hr * 2 + 0.8 * s, 2.4 * s); }
      else if (o.hat === 'shmagh') { // شماغ أحمر بأبيض يغطي الرأس وينسدل خلفه، وعقال أسود
        const sw = Math.sin(t * 6) * 1.6 * s * spd; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = o.color; ctx.lineWidth = 1.4 * s;
        ctx.beginPath(); ctx.moveTo(hr * 0.75, 3 * s); ctx.quadraticCurveTo(hr * 1.15, -hr * 1.1, 0, -hr - 2.4 * s); ctx.quadraticCurveTo(-hr * 1.3, -hr * 0.9, -hr - 3 * s * spd, 6 * s + sw); ctx.lineTo(-hr - 8 * s * spd, hr + 9 * s + sw * 2); ctx.lineTo(-hr * 0.2, hr + 3 * s); ctx.quadraticCurveTo(-hr * 0.7, 0, hr * 0.75, 3 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.clip(); ctx.strokeStyle = o.accent; ctx.lineWidth = 1.1 * s; for (let k = -24; k < 24; k += 3.2) { ctx.beginPath(); ctx.moveTo(k * s, -30 * s); ctx.lineTo(k * s + 30 * s, 30 * s); ctx.moveTo(k * s, 30 * s); ctx.lineTo(k * s + 30 * s, -30 * s); ctx.stroke(); } ctx.restore();
        ctx.strokeStyle = '#111'; ctx.lineWidth = 2.1 * s; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.ellipse(-0.6 * s, -hr * 0.62 + k * 2.3 * s, hr * 0.92, 2 * s, -0.08, PI * 0.95, TAU * 1.02); ctx.stroke(); } }
      ctx.restore();
    }
    drawWeapon(ctx, J, w) {
      const o = this.opt, s = o.scale, f = this.facing, h = J.haR, a = J.handAngR + (J.p.wpn || 0) * f;
      const d = [Math.sin(a) * f * f, Math.cos(a)]; // اتجاه الساعد
      const fwd = [d[0], d[1]];
      ctx.lineCap = 'round';
      if (o.weapon === 'sword') { const tip = [h[0] + fwd[0] * 44 * s, h[1] + fwd[1] * 44 * s]; ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 3.2 * s; ctx.beginPath(); ctx.moveTo(h[0] + fwd[0] * 5 * s, h[1] + fwd[1] * 5 * s); ctx.lineTo(tip[0], tip[1]); ctx.stroke(); ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 1 * s; ctx.stroke(); ctx.strokeStyle = o.accent; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(h[0] - fwd[1] * 5 * s, h[1] + fwd[0] * 5 * s); ctx.lineTo(h[0] + fwd[1] * 5 * s, h[1] - fwd[0] * 5 * s); ctx.stroke(); ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 3.4 * s; ctx.beginPath(); ctx.moveTo(h[0], h[1]); ctx.lineTo(h[0] - fwd[0] * 7 * s, h[1] - fwd[1] * 7 * s); ctx.stroke();
        if (this.state === 'slash' && this.t > 0.22 && this.t < 0.5) { ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.arc(J.chest[0], J.chest[1], 50 * s, f > 0 ? -1.9 : PI - 0.7, f > 0 ? 0.7 : PI + 1.9); ctx.stroke(); } }
      else if (o.weapon === 'bat') { ctx.strokeStyle = '#a1662f'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(h[0] - fwd[0] * 4 * s, h[1] - fwd[1] * 4 * s); ctx.lineTo(h[0] + fwd[0] * 16 * s, h[1] + fwd[1] * 16 * s); ctx.stroke(); ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(h[0] + fwd[0] * 16 * s, h[1] + fwd[1] * 16 * s); ctx.lineTo(h[0] + fwd[0] * 34 * s, h[1] + fwd[1] * 34 * s); ctx.stroke(); }
      else if (o.weapon === 'staff') { ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(h[0] - fwd[0] * 26 * s, h[1] - fwd[1] * 26 * s); ctx.lineTo(h[0] + fwd[0] * 30 * s, h[1] + fwd[1] * 30 * s); ctx.stroke(); ctx.fillStyle = o.accent; ctx.beginPath(); ctx.arc(h[0] + fwd[0] * 32 * s, h[1] + fwd[1] * 32 * s, 4 * s, 0, TAU); ctx.fill(); }
    }
    // شيت صور: صف لكل حركة، cols إطارات، كل إطار size×size (خلفية شفافة)
    static sheet(opts, names, cols, size) {
      cols = cols || 12; size = size || 128; names = names || Object.keys(A);
      const cv = document.createElement('canvas'); cv.width = cols * size; cv.height = names.length * size; const ctx = cv.getContext('2d'), meta = { frameWidth: size, frameHeight: size, columns: cols, animations: {} };
      names.forEach((n, r) => { const sm = new StickMan(Object.assign({}, opts, { scale: size / 175, trail: false })); sm.play(n); const a = A[n]; const total = a.proc ? 1 : a.dur, frames = cols;
        meta.animations[n] = { row: r, frames, loop: !!(a.loop || a.proc), duration: total, label: a.label };
        for (let c = 0; c < frames; c++) { if (a.proc) { sm.phase = c / frames * TAU; sm.pose = gait(sm.phase, a.proc === 'run'); } else { sm.t = Math.min(0.999, c / (frames - 1 || 1)); sm.pose = sample(a, sm.t); } sm.fx = []; sm.draw(ctx, c * size + size / 2 - (a.dash ? (sm.pose.x * size / 175) : 0), r * size + size * 0.9, { rootX: true }); } });
      return { canvas: cv, meta };
    }
  }
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255, m = v => Math.round(v + (255 - v) * k); return '#' + [m(r), m(gg), m(b)].map(v => v.toString(16).padStart(2, '0')).join(''); }
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  StickMan.ANIMS = A; StickMan.PRESETS = PRESETS; StickMan.HIP = HIP; StickMan.LEN = L;
  g.StickMan = StickMan;
})(typeof window !== 'undefined' ? window : globalThis);

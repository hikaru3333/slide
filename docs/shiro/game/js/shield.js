// 夜明けの城 — 盾の系統と、砲台の系統
//   盾　　：盾（3面〜・段階3〜9）→ カラクリ盾（12面〜・段階8〜15、矢を飛ばす）→ 王の盾（27面〜、レーザーを飛ばす）
//   　　　　手に持っているだけで、段階に応じた確率でダメージを無効にする（段階3で10% … 段階17で70%。5%きざみ）
//   　　　　両手に持ったときは、高い方だけが効く。無効・軽減のカード、使い魔の守りとは、これまでどおり掛け算
//   　　　　押すと前へ突き出して殴り、0.42秒は前からの攻撃を必ず受け止め、弾をはね返す
//   砲台　：矢の砲台（4面〜・段階4〜8）→ からくり砲台（6面〜、鉄の弾の破片がまわりの敵にも当たる）→ 光の砲台（20面〜・段階12〜、貫くレーザー）
'use strict';
const shieldLv = T => Math.max(2, Math.min(14, 2 + Math.round((T - 3) * 12 / 14))); // 無効カードと同じ物差し（Lv1＝5%）
const shInnate = T => ({ dodge: shieldLv(T) });
const addKin = (g0, F) => { for (let T = F.lo; T <= F.hi; T++) { const k = T - F.t0, B = F.base; WEAPONS[g0 + '_' + T] = Object.assign({}, B, { g: g0, b: F.b || g0, t: 'gun', tier: T, from: F.from, innate: F.innate, kit: 1, dmg: +(B.dmg * (k >= 0 ? Math.pow(2.2, k) : Math.pow(1.8, k))).toFixed(1), cd: +(B.cd * Math.pow(.985, Math.max(0, k))).toFixed(3) }); } };
addKin('buckler', { from: 3, lo: 3, hi: 9, t0: 5, base: { dmg: 92, cd: .8, cost: { gear: 1 }, per: 6, shield: 1 }, innate: shInnate });
addKin('karashield', { from: 12, lo: 8, hi: 15, t0: 7, base: { dmg: 470, cd: .85, cost: { gear: 1, nail: 1 }, per: 5, shield: 2 }, innate: shInnate });
for (const W of Object.values(WEAPONS)) if (W.g === 'aegis') { W.shield = 3; W.innate = shInnate; }
addKin('bowturret', { from: 4, lo: 4, hi: 8, t0: 5, base: { dmg: 20, cd: 2.4, cost: { nail: 1 }, per: 1, tur: 1 }, innate: () => ({}) });
addKin('beamturret', { from: 20, lo: 12, hi: TIER_TOP, t0: 5, base: { dmg: 30, cd: 2.4, cost: { gear: 2 }, per: 1, tur: 3 }, innate: () => ({}) });
for (const W of Object.values(WEAPONS)) if (W.g === 'turret') W.tur = 2;
Object.assign(RANGE_G, { buckler: 62, karashield: 300, aegis: 380, bowturret: 230, beamturret: 230 }); Object.assign(W_NAME, { buckler: '盾', karashield: 'カラクリ盾', bowturret: '矢の砲台', beamturret: '光の砲台' });

// ---- 持っているだけの守り ----
function shieldPct() { let m = 0; for (const s of ['right', 'left']) { const w = wOf(s), W = w && WEAPONS[w.id]; if (W && W.shield) m = Math.max(m, wardPct(shieldLv(W.tier)) / 100); } return m; }
{ const b0 = bodyDef; bodyDef = function () { const r = b0(), s = shieldPct(); if (s) r.dodge = 1 - (1 - r.dodge) * (1 - s); return r; }; }
// ---- 高ランクの盾には、軽減・無効のおまけが付きやすい（段階7から。一つ目は7割、二つ目は35%） ----
{ const r0 = rollBonus; rollBonus = function (T, W) { const out = r0(T); if (!W || !W.shield || T < 7) return out;
  const top = Math.max(1, Math.floor((T - 3) * .7)), D = Math.random() < .5 ? ['ward', 'dodge'] : ['dodge', 'ward'], add = []; // 上限の Lv：段階8で3、段階15で8、段階17で9
  if (Math.random() < .7) add.push(D[0]); if (add.length && Math.random() < .35) add.push(D[1]);
  add.forEach((t, i) => { out[i] = { t, lv: Math.max(1, Math.ceil(top * (.5 + Math.random() * .5))) }; }); return out; }; }

// ---- 盾の技：カラクリ盾は矢、王の盾はレーザーを、突き出した先へ飛ばす（カードの弾数・属性は、ほかの銃と同じように乗る） ----
{ const e0 = emit; emit = function (w, dir, mul = 1) { e0(w, dir, mul); const W = WEAPONS[w.id]; if (!(W.shield >= 2)) return;
  const id = (W.shield === 2 ? 'crossbow_' : 'laser_') + W.tier; if (!WEAPONS[id]) return; e0({ id, lv: w.lv, ench: w.ench, bonus: w.bonus }, dir, mul * (W.shield === 2 ? 1.5 : .8)); }; }

// ---- 絵：盾 ----
function buck27(x, y, s, T) { const m = WA.metal(T), C = (col, r, dx = 0, dy = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x + dx * s, y + dy * s, r * s, r * 1.06 * s, 0, 0, 7); g.fill(); }; C('#12101c', 25); C('#5a3a20', 23); C('#9a6a3a', 20.6, -.6, -.8); for (const q of [-12, -4, 4, 12]) { g.fillStyle = 'rgba(50,26,12,.55)'; g.fillRect(x + q * s, y - 18 * s, 1.6 * s, 36 * s); } g.strokeStyle = m.D; g.lineWidth = 5 * s; g.beginPath(); g.arc(x, y, 21 * s, 0, 7); g.stroke(); g.strokeStyle = m.L; g.lineWidth = 2 * s; g.stroke(); C('#12101c', 8.6); C(m.M, 7); C(m.L, 3, -1.6, -2); for (let k = 0; k < 6; k++) { g.fillStyle = m.L; g.beginPath(); g.arc(x + Math.cos(k * 1.047) * 21 * s, y + Math.sin(k * 1.047) * 21 * s, 1.8 * s, 0, 7); g.fill(); } }
function kara27(x, y, s, T, a = 0) { const m = WA.metal(T), P = (col, ...p) => { g.fillStyle = col; g.beginPath(); g.moveTo(x + p[0] * s, y + p[1] * s); for (let i = 2; i < p.length; i += 2) g.lineTo(x + p[i] * s, y + p[i + 1] * s); g.closePath(); g.fill(); }; P('#12101c', -21, -30, 21, -30, 26, -22, 26, 18, 14, 31, -14, 31, -26, 18, -26, -22); P(m.D, -19, -27, 19, -27, 23, -20, 23, 16, 12, 28, -12, 28, -23, 16, -23, -20); P(m.M, -17, -24, 17, -24, 20, -18, 20, 14, 10, 25, -10, 25, -20, 14, -20, -18); P(m.L, -17, -24, -3, -24, -8, 25, -10, 25, -20, 14, -20, -18);
  for (const q of [-13, 13]) { P('#14121c', q - 4, -22, q + 4, -22, q + 4, -13, q - 4, -13); P('#e8d0a0', q - 1.4, -21, q + 1.4, -21, q + 1.4, -14, q - 1.4, -14); } g.save(); g.translate(x, y + 4 * s); g.rotate(a); g.fillStyle = '#5a3c1a'; for (let k = 0; k < 8; k++) { g.rotate(.7854); g.fillRect(-2.6 * s, -14 * s, 5.2 * s, 6 * s); } g.beginPath(); g.arc(0, 0, 11 * s, 0, 7); g.fill(); g.fillStyle = '#e0b050'; g.beginPath(); g.arc(0, 0, 9 * s, 0, 7); g.fill(); g.fillStyle = '#fff0b0'; g.beginPath(); g.arc(-2 * s, -2 * s, 4 * s, 0, 7); g.fill(); g.fillStyle = '#3a2412'; g.beginPath(); g.arc(0, 0, 3 * s, 0, 7); g.fill(); g.restore(); }
const drawHeld = (W, x, y, s) => W.shield === 1 ? buck27(x, y, s, W.tier) : W.shield === 2 ? kara27(x, y, s, W.tier, time * 6) : kite27(x, y, s, 1, 0);
// 無効が出たとき、盾が一瞬うかぶ
let shFx = null; { const d0 = dodgeFx; dodgeFx = function () { d0(); const L = ['right', 'left'].map(s => wOf(s)).filter(w => w && WEAPONS[w.id].shield).map(w => WEAPONS[w.id]).sort((a, b) => b.tier - a.tier); if (L.length) { shFx = { W: L[0], t: 0 }; SFX.armor(); } }; }
{ const u0 = updateBolts; updateBolts = function (dt) { if (shFx && (shFx.t += dt) > .38) shFx = null; return u0(dt); }; const d0 = drawShots; drawShots = function () { d0(); if (!shFx) return; const k = shFx.t / .38; g.save(); g.globalAlpha = 1 - k * k; drawHeld(shFx.W, girl.x, girl.y - 17, .62 + k * .22); g.restore(); }; }
// 装備画面の小さな絵
const onCtx = (c, f) => { const g0 = g; g = c; try { f(); } finally { g = g0; } };
WA.D.buckler = (c, m) => { const C = (col, r, x = 16, y = 16) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }; C('#14121e', 13.4); C('#5a3a20', 12); C('#9a6a3a', 10.4, 15.6, 15.4); c.fillStyle = 'rgba(50,26,12,.6)'; for (const x of [9.6, 13.4, 17.6, 21.4]) c.fillRect(x, 7, 1, 18); c.strokeStyle = m.D; c.lineWidth = 3.4; c.beginPath(); c.arc(16, 16, 11, 0, 7); c.stroke(); c.strokeStyle = m.L; c.lineWidth = 1.4; c.stroke(); C('#14121e', 5); C(m.M, 4); C(m.L, 1.7, 15, 14.8); for (let k = 0; k < 6; k++) C(m.L, 1, 16 + Math.cos(k * 1.047) * 11, 16 + Math.sin(k * 1.047) * 11); };
WA.D.karashield = (c, m) => { const Q = (col, ...p) => { c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); }; Q('#14121e', 7, 3, 25, 3, 28, 7, 28, 22, 22, 30, 10, 30, 4, 22, 4, 7); Q(m.D, 8, 4.4, 24, 4.4, 26.6, 7.6, 26.6, 21.4, 21.4, 28.4, 10.6, 28.4, 5.4, 21.4, 5.4, 7.6); Q(m.M, 9, 6, 23, 6, 25, 8.4, 25, 21, 20.6, 26.8, 11.4, 26.8, 7, 21, 7, 8.4); Q(m.L, 9, 6, 14.6, 6, 12.6, 26.8, 11.4, 26.8, 7, 21, 7, 8.4); for (const x of [10.4, 21.6]) { Q('#14121e', x - 2, 6.6, x + 2, 6.6, x + 2, 11, x - 2, 11); Q('#f0dcb0', x - .8, 7, x + .8, 7, x + .8, 10.4, x - .8, 10.4); } c.save(); c.translate(16, 18); c.fillStyle = '#5a3c1a'; for (let k = 0; k < 8; k++) { c.rotate(.7854); c.fillRect(-1.4, -7.4, 2.8, 3.4); } c.beginPath(); c.arc(0, 0, 5.6, 0, 7); c.fill(); c.fillStyle = '#e0b050'; c.beginPath(); c.arc(0, 0, 4.5, 0, 7); c.fill(); c.fillStyle = '#fff0b0'; c.beginPath(); c.arc(-1, -1, 1.8, 0, 7); c.fill(); c.fillStyle = '#3a2412'; c.beginPath(); c.arc(0, 0, 1.4, 0, 7); c.fill(); c.restore(); };
const TRI = c => { for (const [a, b] of [[5, 30], [27, 30], [16, 31]]) { c.lineCap = 'round'; c.beginPath(); c.moveTo(16, 18); c.lineTo(a, b); c.strokeStyle = '#4a2c16'; c.lineWidth = 4; c.stroke(); c.strokeStyle = '#a8703e'; c.lineWidth = 2; c.stroke(); } };
WA.D.bowturret = (c, m) => { TRI(c); c.fillStyle = '#4a2c16'; c.fillRect(12, 12, 8, 9); c.fillStyle = '#a8703e'; c.fillRect(13, 13, 6, 7); c.save(); c.translate(15, 12); c.rotate(-.28); c.strokeStyle = m.D; c.lineWidth = 4.4; c.beginPath(); c.arc(-2, 0, 11, -1.15, 1.15); c.stroke(); c.strokeStyle = m.M; c.lineWidth = 2.4; c.stroke(); c.strokeStyle = '#f0e4c8'; c.lineWidth = 1; c.beginPath(); c.moveTo(2.5, -10); c.lineTo(-7, 0); c.lineTo(2.5, 10); c.stroke(); c.fillStyle = '#6a4428'; c.fillRect(-9, -1.8, 18, 3.6); c.fillStyle = '#d8a870'; c.fillRect(-8, -.8, 20, 1.6); c.fillStyle = m.L; c.beginPath(); c.moveTo(11, -3); c.lineTo(17, 0); c.lineTo(11, 3); c.fill(); c.restore(); };
WA.D.beamturret = (c, m) => { TRI(c); c.fillStyle = '#1c1830'; c.fillRect(7, 9, 15, 12); c.fillStyle = '#4a4078'; c.fillRect(8, 10, 13, 10); c.fillStyle = '#8a7ac8'; c.fillRect(8, 10, 13, 2); c.save(); c.translate(17, 13); c.rotate(-.28); c.fillStyle = m.D; c.fillRect(-7, -5, 17, 10); c.fillStyle = m.M; c.fillRect(-6, -4, 15, 8); c.fillStyle = m.L; c.fillRect(-6, -4, 15, 2.2); for (const q of [-3, 1, 5]) { c.fillStyle = '#ff5a6a'; c.fillRect(q, -5, 1.8, 10); } c.fillStyle = '#14141c'; c.beginPath(); c.arc(11, 0, 4.6, 0, 7); c.fill(); c.fillStyle = '#ff4a5a'; c.beginPath(); c.arc(11.4, 0, 3.4, 0, 7); c.fill(); c.fillStyle = '#ffe0e0'; c.beginPath(); c.arc(11, -.8, 1.4, 0, 7); c.fill(); c.restore(); };
NEWG['g:buckler'] = (c, R) => { for (const [col, r] of [['#5a3a20', 7], ['#9a6a3a', 5.6], ['#c8ccd8', 2.4]]) { c.fillStyle = col; c.beginPath(); c.arc(8, 8, r, 0, 7); c.fill(); } };
NEWG['g:karashield'] = (c, R) => { R(2, 1, 12, 12, '#6a7088'); R(4, 13, 8, 2, '#6a7088'); R(3, 2, 10, 10, '#a0a8c0'); c.fillStyle = '#e0b050'; c.beginPath(); c.arc(8, 8, 3.4, 0, 7); c.fill(); R(7, 7, 2, 2, '#3a2412'); };
NEWG['g:bowturret'] = (c, R, L) => { L(8, 9, 3, 15, '#8a5a32', 1.6); L(8, 9, 13, 15, '#8a5a32', 1.6); c.strokeStyle = '#c8a070'; c.lineWidth = 1.6; c.beginPath(); c.arc(6, 6, 6, -1.1, 1.1); c.stroke(); L(2, 6, 14, 6, '#e8eef8', 1.4); };
NEWG['g:beamturret'] = (c, R, L) => { L(8, 9, 3, 15, '#8a5a32', 1.6); L(8, 9, 13, 15, '#8a5a32', 1.6); R(3, 3, 8, 6, '#6a5aa8'); R(11, 4, 3, 4, '#ff5a6a'); };

// ---- 出どころ ----
{ const cut = (k, it) => { if (FAVOR[k]) FAVOR[k] = FAVOR[k].filter(([i]) => i !== it); }, put = (k, ...L) => { (FAVOR[k] = FAVOR[k] || []).push(...L); };
  cut('sentry', 'w:turret'); put('sentry', ['w:bowturret', .05]); put('sawbot', ['w:bowturret', .3]); put('archer', ['w:turret', .03]); put('weldspider', ['w:beamturret', .3]); put('protodrone', ['w:beamturret', .04]); put('knight', ['w:buckler', .35]); put('golem', ['w:buckler', .04]); put('graveknight', ['w:buckler', .3]); put('armork', ['w:buckler', .05]);
  put('potlid', ['w:karashield', .04]); put('goldgolem', ['w:karashield', .3]); put('mirrorling', ['w:karashield', .03]); put('pikeman', ['w:karashield', .04]); put('captain', ['w:karashield', .3]); put('gatekeeper', ['w:buckler', .3]); }

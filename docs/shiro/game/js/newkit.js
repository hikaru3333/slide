// 夜明けの城 — 追加の武器（4面から手に入る、動きの新しい三種）
//   角笛（4〜）        … 前方へ音の波。範囲の敵を全部押し返し、敵の弾も消す
//   からくり砲台（6〜）… 目の前に置くと7秒のあいだ近くの敵を撃つ。二台まで
//   月の輪（9〜）      … 三日月の刃が6秒のあいだ自分のまわりを回る。触れた敵を切り、敵の弾を切り落とす
'use strict';
const NEW_KIT = {
  horn:   { from: 4, lo: 4, base: { dmg: 62, cd: .8, cost: { wood: 1 }, per: 4 }, innate: T => ({ knock: 1 }) },
  turret: { from: 6, lo: 5, base: { dmg: 24, cd: 2.4, cost: { gear: 1, nail: 1 }, per: 1 }, innate: () => ({}) },
  moon:   { from: 9, lo: 6, base: { dmg: 42, cd: 2.6, cost: { gear: 1 }, per: 1 }, innate: () => ({}) },
};
// 段階5の値がもと。上は一段2.2倍、下は一段1.8分の1（ほかの武器と同じ伸び方）
for (const [g0, F] of Object.entries(NEW_KIT)) for (let T = F.lo; T <= TIER_TOP; T++) { const k = T - 5; WEAPONS[g0 + '_' + T] = Object.assign({}, F.base, { g: g0, b: g0, t: 'gun', tier: T, from: F.from, innate: F.innate, kit: 1, dmg: +(F.base.dmg * (k >= 0 ? Math.pow(2.2, k) : Math.pow(1.8, k))).toFixed(1), cd: +(F.base.cd * Math.pow(.985, Math.max(0, k))).toFixed(3) }); }
Object.assign(RANGE_G, { horn: 130, turret: 230, moon: 62 }); Object.assign(W_NAME, { horn: '角笛', turret: 'からくり砲台', moon: '月の輪' });

const turrets = [], hornW = []; let moon = null, kitST = 0;
const seeFrom = (x, y, h) => { const L = Math.hypot(h.x - x, h.y - y); for (let q = 8; q < L - 6; q += 8) { const tx = (x + (h.x - x) * q / L) / TS | 0, ty = (y + (h.y - y) * q / L + 14) / TS | 0; if (solidAt(tx, ty) && !(HOOK.shotThru && HOOK.shotThru(at(tx, ty)))) return false; } return true; };
{ const e0 = emit; emit = function (w, dir, mul = 1) {
  const W = WEAPONS[w.id]; if (!W.kit) return e0(w, dir, mul);
  // 平行・扇の倍率はいったん威力に（砲台は、撃つときに弾の数へ分ける）、連射は続けて呼ばれるぶんをまとめる（合計の強さは、ほかの武器と同じく倍率どおり）
  const f = fx(w), pw = wDmg(w) * mul * Math.max(1, Math.round(f.fan)) * Math.max(1, Math.round(f.para)) * (1 + .12 * (f.giant || 0)), big = 1 + .12 * (f.giant || 0), [dx, dy] = aimDir(dir, 0);
  if (W.g === 'horn') { const R = 130 * big, half = .75 + .07 * Math.min(6, f.fan), x = girl.x, y = girl.y - 18, a = Math.atan2(dy, dx), inC = (X, Y, r) => { const d = Math.hypot(X - x, Y - y); if (d > R + r) return false; return d < 26 || Math.abs(Math.atan2(Math.sin(Math.atan2(Y - y, X - x) - a), Math.cos(Math.atan2(Y - y, X - x) - a))) < half + Math.min(.5, r / d); };
    hornW.push({ x, y, a, half, R, t: 0, f }); tone(233, 220, .32, 'sawtooth', .035); tone(349, 330, .3, 'triangle', .05); tone(466, 440, .25, 'sine', .03);
    for (const n of enemies.slice()) { if (n.hp <= 0 || n.st === 'sleep') continue; const h = enemyHitbox(n); if (inC(h.x, h.y, h.r) && (f.ghost > 0 || seeFrom(x, y, h))) { damage(n, pw, x, y, 'melee'); onHit(n, h, f, pw); } }
    for (let i = fshots.length - 1; i >= 0; i--) { const s = fshots[i]; if (inC(s.x, s.y, 4)) { sparks(s.x, s.y, '#ffe8b0', 2); fshots.splice(i, 1); } }
    for (let ty = (y - 70) / TS | 0; ty <= (y + 80) / TS; ty++) for (let tx = (x - 70) / TS | 0; tx <= (x + 70) / TS; tx++) if ('ock'.includes(at(tx, ty)) && Math.hypot(TC(tx) - x, TC(ty) - y - 14) < 70 && inC(TC(tx), TC(ty) - 14, 10)) hitProp(tx, ty, 2);
    if (f.blast) explodeAt(x + dx * 70, y + dy * 70 + 12, 26 + 8 * Math.min(8, f.blast), pw * (.3 + .1 * f.blast), { f, quiet: true });
    return; }
  if (W.tur) { const last = turrets.findLast(q => q.w === w); if (last && last.t < .9) { last.pw += pw; return; } // 連射の続きは、同じ武器で置いたばかりの一台に足す（反対の手の砲台とは混ざらない）
    let X = girl.x + dx * 36, Y = girl.y + dy * 26; if (solidAt(X / TS | 0, (Y - 4) / TS | 0) || at(X / TS | 0, (Y - 4) / TS | 0) === 'v') { X = girl.x; Y = girl.y + 2; }
    for (const [ox, oy] of [[0, 0], [0, 26], [0, -26], [28, 0], [-28, 0], [28, 26], [-28, -26]]) { const nx = X + ox, ny = Y + oy; if (!solidAt(nx / TS | 0, (ny - 4) / TS | 0) && at(nx / TS | 0, (ny - 4) / TS | 0) !== 'v' && !turrets.some(q => Math.hypot(q.x - nx, q.y - ny) < 22)) { X = nx; Y = ny; break; } } // 先に置いた砲台と重なるなら、となりへ
    turrets.push({ x: X, y: Y, t: 0, cd: .45, a: Math.atan2(dy, dx), pw, f, w, born: 1, T: W.tier, big, rec: 0, tur: W.tur }); // 台数の上限はない。7秒で消える
    SFX.thunk(); tone(500, 900, .12, 'square', .03); return; }
  if (W.g === 'moon') { if (moon && moon.w === w && moon.t < .9 && moon.born) { moon.pw += pw; return; }
    moon = { t: 0, pw, f, w, born: 1, n: Math.min(6, 3 + (Math.log2(Math.max(1, f.fan * f.para)) | 0)), R: 54 * big, hit: new Map(), a: moon ? moon.a : 0, T: W.tier }; tone(900, 1500, .25, 'sine', .05); tone(1350, 2100, .3, 'sine', .03, .08); }
}; }
const moonPos = k => { const a = moon.a + k * 6.2832 / moon.n, r = moon.R * Math.min(1, moon.t * 4) * Math.min(1, (6 - moon.t) * 4 + .15); return [girl.x + Math.cos(a) * r, girl.y - 16 + Math.sin(a) * r * .8, a]; };
{ const u0 = updateBolts; updateBolts = function (dt) {
  if (kitST !== STAGE) { kitST = STAGE; turrets.length = 0; hornW.length = 0; moon = null; }
  for (let i = hornW.length - 1; i >= 0; i--) if ((hornW[i].t += dt) > .34) hornW.splice(i, 1);
  for (let i = turrets.length - 1; i >= 0; i--) { const q = turrets[i]; q.t += dt; q.cd -= dt; q.rec = Math.max(0, q.rec - dt * 8); if (q.t > 7) { turrets.splice(i, 1); SFX.clank(); for (let k = 0; k < 10; k++) sparks(q.x, q.y - 12, k % 2 ? '#c8a050' : '#8a8a9a', 1); continue; }
    let best = null, bd = 240; for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const h = enemyHitbox(n), d = Math.hypot(h.x - q.x, h.y - q.y + 16); if (d < bd && (q.f.ghost > 0 || seeFrom(q.x, q.y - 16, h))) { bd = d; best = h; } }
    if (!best) continue; const a = Math.atan2(best.y - q.y + 16, best.x - q.x); q.a += Math.atan2(Math.sin(a - q.a), Math.cos(a - q.a)) * Math.min(1, dt * 14);
    if (q.cd <= 0) { // 連射＝撃つ間隔が短くなる（3.2倍まで。超えた分は威力）　平行＝並べて撃つ　扇＝その数の敵を同時に狙う（少なければ重ねる）。一度に8発まで、超えた分は威力。合計の強さは倍率どおり
      const v = Math.min(3.2, Math.max(1, Math.round(q.f.vol))), cap = Math.max(2, Math.min(8, 24 / turrets.length | 0)) /* 台数が多いときは一台の弾を減らし、その分を威力に（重くならないように） */, fan = Math.min(cap, Math.max(1, Math.round(q.f.fan))), par = Math.max(1, Math.min(Math.max(1, Math.round(q.f.para)), cap / fan | 0)), D = q.pw / (v * fan * par);
      const L = enemies.filter(n => n.hp > 0 && n.st !== 'sleep').map(n => enemyHitbox(n)).map(h => [h, h.x === best.x && h.y === best.y ? -1 : Math.hypot(h.x - q.x, h.y - q.y + 16)]).filter(([h, d]) => d < 240 && (d < 0 || q.f.ghost > 0 || seeFrom(q.x, q.y - 16, h))).sort((A, B) => A[1] - B[1]).slice(0, fan).map(A => A[0]); if (!L.length) L.push(best);
      q.rec = 1;
      if (q.tur === 3) { // 光の砲台：1.5倍ゆっくり撃つ代わりに、一本が1.5倍。多い分は3本までにまとめて、威力へ
        q.cd = Math.max(-.05, q.cd) + .48 / v; L.forEach((h, i) => { const n = ((fan / L.length | 0) + (i < fan % L.length ? 1 : 0)) * par, m = Math.min(3, n), b = Math.atan2(h.y - q.y + 16, h.x - q.x); for (let k = 0; k < m; k++) { const o = (k - (m - 1) / 2) * 6; laserShot(q.x + Math.cos(b) * 16 - Math.sin(b) * o, q.y - 16 + Math.sin(b) * 16 + Math.cos(b) * o, Math.cos(b), Math.sin(b), D * 1.5 * n / m, q.f); } }); tone(1700, 500, .1, 'sawtooth', .025); continue; }
      q.cd = Math.max(-.05, q.cd) + .32 / v; L.forEach((h, i) => { const n = (fan / L.length | 0) + (i < fan % L.length ? 1 : 0), m = n * par, b = Math.atan2(h.y - q.y + 16, h.x - q.x), gap = Math.min(5, 20 / m); for (let k = 0; k < m; k++) { const o = (k - (m - 1) / 2) * gap; bolts.push(mkShot('bolt', q.x + Math.cos(b) * 14 - Math.sin(b) * o, q.y - 16 + Math.sin(b) * 14 + Math.cos(b) * o, Math.cos(b) * 340, Math.sin(b) * 340, D, q.f)); if (q.tur === 2) bolts[bolts.length - 1].ball = 1; } });
      tone(700, 300, .07, 'square', .025); } }
  if (moon) { const m = moon; m.t += dt; m.a += dt * 4.6; if (m.t > 6 || girl.hp <= 0) moon = null; else for (let k = 0; k < m.n; k++) { const [X, Y] = moonPos(k);
    for (const n of enemies.slice()) { if (n.hp <= 0 || n.st === 'sleep' || m.hit.get(n) > time) continue; const h = enemyHitbox(n); if (Math.hypot(h.x - X, h.y - Y) < h.r + 11) { m.hit.set(n, time + .3); KBK = gunKB(m.f); damage(n, m.pw, X, Y, 'melee'); KBK = 1; onHit(n, h, m.f, m.pw); } }
    for (let i = fshots.length - 1; i >= 0; i--) if (Math.hypot(fshots[i].x - X, fshots[i].y - Y) < 14) { sparks(fshots[i].x, fshots[i].y, '#e8f0ff', 3); fshots.splice(i, 1); }
    const tx = X / TS | 0, ty = (Y + 14) / TS | 0; if ('ock'.includes(at(tx, ty))) hitProp(tx, ty, 2); } }
  return u0(dt); }; }
{ const x0 = window.extraObjs; window.extraObjs = function (objs) { if (x0) x0(objs); for (const q of turrets) objs.push({ y: q.y, d: () => drawTurret(q) }); }; }
function drawTurret(q) { const x = q.x, y = q.y - (q.t < .15 ? (1 - q.t / .15) * 14 : 0), m = WA.metal(q.T), s = q.big; if (q.t > 5.6 && (time * 10 | 0) % 2) g.globalAlpha = .55;
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(q.x, q.y + 1, 13, 5, 0, 0, 7); g.fill(); for (const [a, b] of [[-9, 0], [9, 0], [0, 3]]) { g.strokeStyle = '#1e1810'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + a, y + b); g.stroke(); g.strokeStyle = '#8a5a32'; g.lineWidth = 2; g.stroke(); }
  g.save(); g.translate(x, y - 15); g.scale(s, s); g.fillStyle = '#1e1810'; g.fillRect(-7, -5, 14, 11); g.fillStyle = '#a87838'; g.fillRect(-6, -4, 12, 9); g.fillStyle = '#e0b860'; g.fillRect(-6, -4, 12, 2); g.rotate(q.a); if (q.tur === 1) { g.strokeStyle = '#1e1810'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 12, -1.1, 1.1); g.stroke(); g.strokeStyle = m.M; g.lineWidth = 2; g.stroke(); g.strokeStyle = '#f0e4c8'; g.lineWidth = 1; g.beginPath(); g.moveTo(5, -11); g.lineTo(5 - 11 * (1 - q.rec), 0); g.lineTo(5, 11); g.stroke(); g.fillStyle = '#6a4428'; g.fillRect(-9, -2, 20, 4); if (q.rec < .4) { g.fillStyle = '#e8eef8'; g.fillRect(-4, -.8, 21, 1.6); } } else if (q.tur === 3) { g.fillStyle = '#14141c'; g.fillRect(-7, -5, 20, 10); g.fillStyle = '#5a4a98'; g.fillRect(-6, -4, 18, 8); g.fillStyle = '#a898e8'; g.fillRect(-6, -4, 18, 2); g.fillStyle = '#ff5a6a'; for (const k of [-3, 1, 5]) g.fillRect(k, -5, 2, 10); g.fillStyle = '#14141c'; g.beginPath(); g.arc(13, 0, 5, 0, 7); g.fill(); g.fillStyle = q.rec > .4 ? '#ffffff' : '#ff4a5a'; g.beginPath(); g.arc(13.4, 0, 3.6, 0, 7); g.fill(); } else { g.fillStyle = '#14141c'; g.fillRect(-4 - q.rec * 3, -4, 20, 8); g.fillStyle = m.M; g.fillRect(-3 - q.rec * 3, -3, 18, 6); g.fillStyle = m.L; g.fillRect(-3 - q.rec * 3, -3, 18, 2); g.fillStyle = '#14141c'; g.fillRect(12 - q.rec * 3, -4.5, 3, 9); if (q.rec > .6) { g.fillStyle = '#ffe29a'; g.beginPath(); g.arc(17, 0, 5, 0, 7); g.fill(); } } g.restore();
  g.save(); g.translate(x, y - 15); g.rotate(time * 3); g.fillStyle = '#c8a050'; for (let k = 0; k < 6; k++) { g.rotate(1.0472); g.fillRect(-1, -5, 2, 2); } g.beginPath(); g.arc(0, 0, 3.2, 0, 7); g.fill(); g.restore(); g.globalAlpha = 1; g.fillStyle = 'rgba(10,10,16,.7)'; g.fillRect(q.x - 10, q.y + 5, 20, 2); g.fillStyle = '#ffd27a'; g.fillRect(q.x - 10, q.y + 5, 20 * (1 - q.t / 7), 2); }
const kitCol = f => f.dawn ? '255,226,122' : f.fire ? '255,150,80' : f.ice ? '170,232,255' : f.shock ? '255,240,110' : f.poison ? '150,230,90' : null;
{ const d0 = drawShots; drawShots = function () { d0();
  for (const w of hornW) { const k = w.t / .34, c = kitCol(w.f) || '255,226,160'; for (let q = 0; q < 4; q++) { const r = w.R * (k * 1.1 - q * .13); if (r < 8 || r > w.R) continue; g.strokeStyle = `rgba(${c},${(1 - k) * (.95 - q * .2)})`; g.lineWidth = 5 - q; g.beginPath(); g.arc(w.x, w.y, r, w.a - w.half, w.a + w.half); g.stroke(); } }
  if (moon) { const c = kitCol(moon.f), m = WA.metal(moon.T); for (let k = 0; k < moon.n; k++) { const [X, Y, a] = moonPos(k); g.strokeStyle = `rgba(${c || '200,220,255'},.3)`; g.lineWidth = 5; g.beginPath(); g.ellipse(girl.x, girl.y - 16, moon.R, moon.R * .8, 0, a - .55, a); g.stroke();
    g.save(); g.translate(X, Y); g.rotate(a + time * 9); g.fillStyle = '#1a1c30'; g.beginPath(); g.arc(0, 0, 10, .6, 5.7); g.quadraticCurveTo(-4, 0, 8.2, 5.6); g.fill(); g.fillStyle = c ? `rgb(${c})` : m.L; g.beginPath(); g.arc(0, 0, 8.4, .7, 5.6); g.quadraticCurveTo(-4, 0, 6.4, 5.4); g.fill(); g.restore(); } } }; }
// ---- 絵（武器） ----
Object.assign(WA.D, {
  horn(c, m) { c.lineCap = 'round'; const arc = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(5, 22); c.quadraticCurveTo(15, 27, 21, 14); c.stroke(); }; arc(8, '#6a4a28'); arc(6, '#c89a60'); c.strokeStyle = '#f0d8a0'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(6, 20.4); c.quadraticCurveTo(14, 24, 19, 13); c.stroke(); c.fillStyle = '#e8c890'; c.beginPath(); c.moveTo(17, 15); c.lineTo(15, 3); c.lineTo(30, 7); c.lineTo(24, 17); c.fill(); c.fillStyle = '#3a2414'; c.beginPath(); c.ellipse(22.5, 5.6, 7.2, 3, .26, 0, 7); c.fill(); c.strokeStyle = m.M; c.lineWidth = 2; c.stroke(); c.strokeStyle = m.L; c.lineWidth = .8; c.stroke(); for (const [x, y, a] of [[9, 23.6, .1], [17, 20, -.9]]) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = m.D; c.fillRect(-1.6, -4.4, 3.2, 8.8); c.fillStyle = m.L; c.fillRect(-1, -4, 1.4, 8); c.restore(); } c.fillStyle = m.M; c.beginPath(); c.arc(4, 21.5, 2.4, 0, 7); c.fill(); },
  turret(c, m) { for (const [a, b] of [[5, 30], [27, 30], [16, 31]]) { c.strokeStyle = '#4a2c16'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(16, 18); c.lineTo(a, b); c.stroke(); c.strokeStyle = '#a8703e'; c.lineWidth = 2; c.stroke(); } c.fillStyle = '#6a4a1e'; c.fillRect(6, 9, 16, 12); c.fillStyle = '#c89a48'; c.fillRect(7, 10, 14, 10); c.fillStyle = '#ffe29a'; c.fillRect(7, 10, 14, 2); c.save(); c.translate(17, 13); c.rotate(-.28); c.fillStyle = m.D; c.fillRect(-6, -5, 21, 10); c.fillStyle = m.M; c.fillRect(-5, -4, 19, 8); c.fillStyle = m.L; c.fillRect(-5, -4, 19, 2.4); c.fillStyle = m.D; c.fillRect(10, -5.6, 4, 11.2); c.fillStyle = '#14141c'; c.fillRect(13.4, -2, 2, 4); c.restore(); c.save(); c.translate(10, 16); c.fillStyle = '#6a4a1e'; for (let k = 0; k < 8; k++) { c.rotate(.7854); c.fillRect(-1.2, -6, 2.4, 3); } c.beginPath(); c.arc(0, 0, 4.2, 0, 7); c.fill(); c.fillStyle = '#ffd27a'; c.beginPath(); c.arc(0, 0, 2.2, 0, 7); c.fill(); c.restore(); },
  moon(c, m) { c.strokeStyle = 'rgba(200,220,255,.55)'; c.lineWidth = 1.4; c.beginPath(); c.arc(16, 16, 12, 0, 7); c.stroke(); const cr = (x, y, r, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = m.D; c.beginPath(); c.arc(0, 0, r + 1, .6, 5.7); c.quadraticCurveTo(-r * .4, 0, r * .82, r * .56); c.fill(); c.fillStyle = m.M; c.beginPath(); c.arc(0, 0, r, .7, 5.6); c.quadraticCurveTo(-r * .42, 0, r * .74, r * .62); c.fill(); c.strokeStyle = m.L; c.lineWidth = 1.2; c.beginPath(); c.arc(0, 0, r - .8, 2, 4.6); c.stroke(); c.restore(); }; cr(16, 6.5, 6, 1.2); cr(7, 22, 6, 3.4); cr(25, 22, 6, 5.5); c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(16, 17, 2.6, 0, 7); c.fill(); },
});

// ---- 体を守るカード：軽減（ward）と無効（dodge） ----
//   Lv1つにつき5%。Lv14 の70%が上限で、30面のころに届く（ほかのカードと同じく、面が進むほど高い Lv が出る）
//   武器3つと使い魔の、どの枠に挿しても体に効く。何枚でも重ねられ、残りの割合どうしを掛け算する
//     例：軽減50%を2枚 → 受けるのは .5×.5＝25%　　無効50%を2枚 → 当たるのは25%。使い魔の守りとも掛け算
const wardPct = l => Math.min(70, 5 * l);
CARD_T.splice(CARD_T.indexOf('poison'), 0, 'ward', 'dodge');
Object.assign(CARD_FROM, { ward: 3, dodge: 3 }); Object.assign(CARD_COL, { ward: '#8ab4e8', dodge: '#7ae0c0' }); Object.assign(CARD_MAX, { ward: 14, dodge: 14 }); Object.assign(CARD_NAME, { ward: '軽減', dodge: '無効' });
// ---- 幸運（luck）：敵が物を落とす確率が上がる ----
//   Lv1つにつき +20%、Lv5 で +100%＝2倍。何枚でも重ねられ、増える分どうしを足し算する（+100%を2枚で3倍）
//   100%を超えても、一つの落とし物は一つまで。いくつかの面のボスが、まれに落とす
const luckPct = l => 20 * l;
CARD_T.splice(CARD_T.indexOf('vamp'), 0, 'luck'); RARE_CARDS.push('luck');
Object.assign(CARD_FROM, { luck: 3 }); Object.assign(CARD_COL, { luck: '#f0c840' }); Object.assign(CARD_MAX, { luck: 5 }); Object.assign(CARD_NAME, { luck: '幸運' });
const gearOn = () => [...new Set([wOf('melee'), wOf('right'), wOf('left'), curFam()])].filter(Boolean);
function luckMul() { let s = 0; for (const E of gearOn()) for (const c of [...(E.ench || []), ...(E.bonus || [])]) if (c && c.t === 'luck') s += luckPct(c.lv); return 1 + s / 100; }
const DROP_MAX = .6; // 落とし物の確率の上限。幸運をいくら重ねても、確定にはならない
// 後半ほど確率は低め（幸運のカードで引き上げる前提）：第1章（〜10面）そのまま、第2章（〜20面）0.75倍、第3章（21面〜）0.5倍。敵・中ボス・ボス・仕掛けの褒美すべて
const DROP_CH = [1, .75, .5], chOf = s => s < 11 ? 0 : s < 21 ? 1 : 2, chMul = s => DROP_CH[chOf(s)];
function LKR(p, flat) { return Math.random() < Math.min(DROP_MAX, p * (flat ? 1 : chMul(STAGE)) * luckMul()); } // 落とし物のくじ。flat：面で下げない（パン・幸運のカード）
CARD_ART2.luck = (c, k, D) => { c.fillStyle = D; for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2 + Math.PI / 4, X = 8 * k + Math.cos(a) * 3.1 * k, Y = 7.2 * k + Math.sin(a) * 3.1 * k; c.beginPath(); c.arc(X, Y, 2.5 * k, 0, 7); c.fill(); } c.strokeStyle = D; c.lineWidth = 1.4 * k; c.beginPath(); c.moveTo(8 * k, 8 * k); c.quadraticCurveTo(8.6 * k, 12 * k, 11 * k, 14 * k); c.stroke(); };
// ---- 体力（vital）と俊足（swift） ----
//   そのカードが出る面（Lv×2）で想定する体力・足の速さの、ちょうど半分を足す。どの枠でも効き、何枚でも足し算
//   想定：20面で体力42・速さ388%。Lv10（20面）で体力 +21・速さ +194%
const vitalAt = l => Math.round(.5 * (3 + 3.9 * l)), swiftAt = l => Math.round(.5 * (100 + 28.8 * l));
CARD_T.splice(CARD_T.indexOf('ward'), 0, 'vital', 'swift');
Object.assign(CARD_FROM, { vital: 3, swift: 3 }); Object.assign(CARD_COL, { vital: '#ff7a8a', swift: '#9fe08a' }); Object.assign(CARD_MAX, { vital: 15, swift: 15 }); Object.assign(CARD_NAME, { vital: '体力', swift: '俊足' });
const gearSum = (t, f) => { let s = 0; if (S.inv && S.inv.w) for (const E of gearOn()) for (const c of [...(E.ench || []), ...(E.bonus || [])]) if (c && c.t === t) s += f(+c.lv); return s; };
window.vitalAdd = () => gearSum('vital', vitalAt); window.swiftAdd = () => gearSum('swift', swiftAt);
CARD_ART2.vital = (c, k, D) => { c.fillStyle = D; c.beginPath(); c.moveTo(8 * k, 14 * k); c.quadraticCurveTo(1 * k, 8.6 * k, 2.4 * k, 5 * k); c.quadraticCurveTo(4.6 * k, 1.6 * k, 8 * k, 5 * k); c.quadraticCurveTo(11.4 * k, 1.6 * k, 13.6 * k, 5 * k); c.quadraticCurveTo(15 * k, 8.6 * k, 8 * k, 14 * k); c.fill(); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(7.1 * k, 5.8 * k, 1.8 * k, 5 * k); c.fillRect(5.5 * k, 7.4 * k, 5 * k, 1.8 * k); };
CARD_ART2.swift = (c, k, D) => { c.fillStyle = D; c.beginPath(); c.moveTo(5.5 * k, 3 * k); c.lineTo(9 * k, 3 * k); c.lineTo(9 * k, 8.4 * k); c.lineTo(14 * k, 10.4 * k); c.lineTo(14 * k, 13 * k); c.lineTo(5.5 * k, 13 * k); c.closePath(); c.fill(); for (const [y, x] of [[4.5, 1.5], [7.5, .5], [10.5, 1.5]]) c.fillRect(x * k, y * k, 3.4 * k, 1.2 * k); };
// 付け外しで上限が変わったら合わせる。増えた分は空のまま（付け直しでは回復しない）
let vitalWas = -1;
{ const u0 = updateBolts; updateBolts = function (dt) { const v = vitalAdd(); if (vitalWas < 0) vitalWas = v; if (v !== vitalWas) { vitalWas = v; girl.maxHp = maxHp(); girl.hp = Math.min(girl.hp, girl.maxHp); } return u0(dt); }; }
function bodyDef() {
  let w = 1, d = 1; const see1 = c => { if (!c) return; if (c.t === 'ward') w *= 1 - wardPct(c.lv) / 100; else if (c.t === 'dodge') d *= 1 - wardPct(c.lv) / 100; };
  for (const E of gearOn()) { (E.ench || []).forEach(see1); (E.bonus || []).forEach(see1); }
  return { ward: 1 - w, dodge: 1 - d };
}
let guardFx = null; // 盾の光
function wardFx() { guardFx = { t: 0, k: 'ward' }; for (let k = 0; k < 5; k++) sparks(girl.x, girl.y - 18, '#8ab4e8', 1); }
function dodgeFx() { guardFx = { t: 0, k: 'dodge' }; SFX.armor(); for (let k = 0; k < 10; k++) sparks(girl.x, girl.y - 18, '#7ae0c0', 1); rings.push({ x: girl.x, y: girl.y - 10, r: 24, t: 0, dur: .25, wave: true }); }
const shieldPath = (c, k) => { c.beginPath(); c.moveTo(8 * k, 2 * k); c.lineTo(13 * k, 4 * k); c.quadraticCurveTo(13 * k, 11 * k, 8 * k, 14 * k); c.quadraticCurveTo(3 * k, 11 * k, 3 * k, 4 * k); c.closePath(); };
CARD_ART2.ward = (c, k, D) => { c.fillStyle = D; shieldPath(c, k); c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5 * k; c.beginPath(); c.moveTo(8 * k, 5 * k); c.lineTo(8 * k, 10.5 * k); c.moveTo(5.8 * k, 8.4 * k); c.lineTo(8 * k, 10.8 * k); c.lineTo(10.2 * k, 8.4 * k); c.stroke(); };
CARD_ART2.dodge = (c, k, D) => { c.strokeStyle = D; c.lineWidth = 1.7 * k; shieldPath(c, k); c.stroke(); c.beginPath(); c.moveTo(5.8 * k, 5.6 * k); c.lineTo(10.2 * k, 10 * k); c.moveTo(10.2 * k, 5.6 * k); c.lineTo(5.8 * k, 10 * k); c.stroke(); };
{ const d0 = drawShots; drawShots = function () { d0(); if (!guardFx) return; const q = guardFx, k = q.t / .4; if (k >= 1) { guardFx = null; return; } const s = 2.1 + k * .8; g.save(); g.globalAlpha = (1 - k) * (q.k === 'ward' ? .55 : .9); g.translate(girl.x - 8 * s, girl.y - 18 - 8 * s); shieldPath(g, s); g.lineWidth = 2.5; g.strokeStyle = CARD_COL[q.k]; g.stroke(); if (q.k === 'dodge') { g.globalAlpha *= .3; g.fillStyle = CARD_COL.dodge; g.fill(); } g.restore(); }; }
{ const u0 = updateBolts; updateBolts = function (dt) { if (guardFx) guardFx.t += dt; return u0(dt); }; }
// 持ち物画面：左の装備の下に、いま効いている合計を出す
{ const d0 = drawCraft; drawCraft = function () { d0(); const B = bodyDef(), LM = luckMul(); const VA = vitalAdd(); [[LM > 1, 'luck', '幸運 +' + Math.round((LM - 1) * 100) + '%'], [VA > 0, 'vital', '体力 +' + VA]].forEach(([on, t, s], i) => { if (!on) return; const x = 16 + i * 96; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, 246, 90, 18); g.save(); g.translate(x + 2, 247); cardMini(g, t, 0); g.restore(); txt(s, x + 22, 259, CARD_COL[t], 11); }); if (!(B.ward || B.dodge)) return; const pc = v => { const x = v * 100; return (x > 99 ? Math.min(99.9, Math.floor(x * 10) / 10) : Math.round(x)) + '%'; };
  [['ward', B.ward], ['dodge', B.dodge]].forEach(([t, v], i) => { const x = 16 + i * 96, y = 226; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y, 90, 18); g.save(); g.translate(x + 2, y + 1); cardMini(g, t, 0); g.restore(); txt(CARD_NAME[t] + ' ' + (v ? pc(v) : '―'), x + 22, y + 13, v ? CARD_COL[t] : '#6a6480', 11); }); }; }

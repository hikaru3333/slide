// 夜明けの城 — 第3章（21面〜）の武器・カードと、強さの表
//   投げ歯車（21〜）… 敵を貫いて飛び、行きと帰りで二度当たる。壁に当たると戻ってくる。風で曲がる
//   鎖鎌（23〜）    … とても長い近接。当てた雑魚を手元へ引き寄せる
//   共鳴（22〜・カード）… 同じ敵に三回当てるごとに、鐘の音の輪が広がって、まわりの敵を縛る。縛られた雑魚は動けず、ボスは半分の速さ。受けるダメージも増える
'use strict';
const NEW_FAM3 = {
  cog:    { b: 'beam', t: 'gun',   from: 21, base: { dmg: 330, cd: .56, cost: { gear: 1 }, per: 2, pierce: 90, cog: 1 }, innate: T => ({ knock: 1 }) },
  bolter: { b: 'bolter', t: 'gun', from: 24, base: { dmg: 520, cd: .8, cost: { powder: 1 }, per: 3, kit: 1 }, innate: () => ({}) },
  aegis:  { b: 'aegis', t: 'gun', from: 27, base: { dmg: 640, cd: .85, cost: { gear: 1 }, per: 4, kit: 1 }, innate: () => ({}) },
  sickle: { b: 'whip', t: 'melee', from: 23, base: { dmg: 520, reach: 96, cd: .3, arc: 0, lash: 1 }, innate: T => ({ pull: 1 }) },
};
for (const [g0, F] of Object.entries(NEW_FAM3)) { NEW_FAM[g0] = F; for (let T = 7; T <= TIER_TOP; T++) { const k = T - 7, B = F.base, W = Object.assign({}, B, { g: g0, b: F.b, t: F.t, tier: T, from: F.from, innate: F.innate, dmg: +(B.dmg * Math.pow(2.2, k)).toFixed(1), cd: +(B.cd * Math.pow(.985, k)).toFixed(3) }); if (B.reach) W.reach = Math.round(B.reach * (1 + .015 * k)); WEAPONS[g0 + '_' + T] = W; } }
Object.assign(RANGE_G, { cog: 230, bolter: 270, aegis: 66 }); Object.assign(W_NAME, { cog: '投げ歯車', bolter: '雷管杖', aegis: '王の盾', sickle: '鎖鎌' });

// ---- 強さの表（21面〜）。武器の段階に合わせて一段2.2倍、さらに一面ごとに少しずつ硬く（11〜20面と同じ式の続き） ----
for (let s = 21; s <= 30; s++) { DMGMUL[s] = 6.8 + .68 * (s - 10); HPMUL[s] = 18 * Math.pow(1.12, s - 10); EHP[s] = 2.9 * Math.pow(2.2, tierMax(s) - 7) * Math.pow(1.15, s - 10); }
Object.assign(HARD, { 21: [2.3, 4.3, 4.8], 22: [1.6, 3, 6], 23: [1.7, 4, 6.2], 24: [1.2, 5, 6.5], 25: [1.2, 5, 7], 26: [1.1, 4.2, 6.5] });
Object.assign(BOSS_W, { lookout: 'w:cog_13', grandbell: 'w:rocket_14', dialmaster: 'w:sickle_14', stormdragon: 'w:bolter_15', cagequeen: 'w:cog_15', gardenheart: 'w:sickle_16' });

// ---- カード：共鳴 ----
CARD_T.splice(CARD_T.indexOf('timestop'), 0, 'reson');
Object.assign(CARD_FROM, { reson: 22 }); Object.assign(CARD_COL, { reson: '#ffd890' }); Object.assign(CARD_MAX, { reson: 6 }); Object.assign(CARD_NAME, { reson: '共鳴' });
CARD_ART2.reson = (c, k, D) => { c.fillStyle = D; c.beginPath(); c.moveTo(5 * k, 10 * k); c.quadraticCurveTo(5.5 * k, 4 * k, 8 * k, 3.5 * k); c.quadraticCurveTo(10.5 * k, 4 * k, 11 * k, 10 * k); c.fill(); c.fillRect(4 * k, 10 * k, 8 * k, 1.4 * k); c.beginPath(); c.arc(8 * k, 12.4 * k, 1.2 * k, 0, 7); c.fill(); c.strokeStyle = D; c.lineWidth = 1 * k; for (const s of [-1, 1]) { c.beginPath(); c.arc(8 * k, 7.5 * k, 6.2 * k, s > 0 ? -.7 : Math.PI - .7, s > 0 ? .7 : Math.PI + .7); c.stroke(); } };
let resonBusy = false;
// 縛り：雑魚 0.8＋0.2×Lv 秒、ボス 1＋0.25×Lv 秒を、面の耐性で縮める。解けたあと、雑魚1.2秒・ボス4秒は次が入らない。縛られている間、受けるダメージ +（10＋5×Lv）%
function bindFoe(m, lv) {
  if (m.hp <= 0 || m.bind > 0 || m.bindOff > time) return; const big = isBig(m) || m.bossPart, d = (big ? 1 + .25 * lv : .8 + .2 * lv) * ccRate(m, 2 + 1.2 * lv);
  m.bind = m.bind0 = d; m.bindK = .1 + .05 * lv; m.bindOff = time + d + (big ? 4 : 1.2); const h = enemyHitbox(m); for (let k = 0; k < 6; k++) sparks(h.x, h.y, '#ffd890', 1); }
damage = (d0 => function (n, a, x, y, k) { return d0(n, n.bind > 0 ? a * (1 + n.bindK) : a, x, y, k); })(damage);
{ const d0 = drawShots; drawShots = function () { d0(); for (const n of enemies) { if (!(n.bind > 0) || n.hp <= 0) continue; const h = enemyHitbox(n), q = Math.max(0, 1 - (n.bind0 - n.bind) * 6), al = Math.min(1, n.bind * 4), r = Math.min(46, h.r + 5) * (1 + q * .8); // 音の輪が体に巻きついて締まる
  for (const [o, s] of [[-.45, 1], [.05, -1], [.5, 1]]) { const y = h.y + o * h.r + Math.sin(time * 14 + o * 9) * .8; g.strokeStyle = `rgba(90,60,20,${.7 * al})`; g.lineWidth = 4; g.beginPath(); g.ellipse(h.x, y, r, r * .3, .12 * s, 0, Math.PI); g.stroke(); g.strokeStyle = `rgba(255,216,130,${al})`; g.lineWidth = 2; g.beginPath(); g.ellipse(h.x, y, r, r * .3, .12 * s, 0, Math.PI); g.stroke(); g.strokeStyle = `rgba(255,216,130,${.3 * al})`; g.lineWidth = 1; g.beginPath(); g.ellipse(h.x, y, r, r * .3, .12 * s, Math.PI, 6.283); g.stroke(); } } }; }
{ const h0 = onHit; onHit = function (n, h, f, dmg) {
  h0(n, h, f, dmg);
  // 共鳴：三回ごとに音の輪
  if (f.reson && !resonBusy) { n.rsn = (n.rsn || 0) + 1; if (n.rsn >= 3) { n.rsn = 0; resonBusy = true; try { const R = 54 + 10 * f.reson, D = dmg * (.5 + .22 * f.reson); rings.push({ x: h.x, y: h.y + 10, r: R, t: 0, dur: .3, wave: true }); if (time - (h0.t || 0) > .12) { h0.t = time; tone(880, 860, .35, 'sine', .035); tone(1320, 1300, .25, 'sine', .018); } for (const m of enemies) { if (m.hp <= 0 || m.st === 'sleep') continue; const q = enemyHitbox(m); if (Math.hypot(q.x - h.x, q.y - h.y) < R + q.r * .6) { damage(m, m === n ? D : D * .8, h.x, h.y, 'melee'); bindFoe(m, f.reson); } } } finally { resonBusy = false; } } }
  // 鎖鎌：雑魚を手元へ
  if (f.pull && n.hp > 0 && !isBig(n) && !n.bossPart) { const ux = girl.x - n.x, uy = girl.y - n.y, d = Math.hypot(ux, uy) || 1; if (d > 44) { n.vx = ux / d * Math.min(460, d * 5); n.vy = uy / d * Math.min(460, d * 5); n.stun = Math.max(n.stun || 0, .22); } }
}; }
// ---- 投げ歯車：行って、戻る ----
{ const m0 = mkShot; mkShot = function (k, x, y, vx, vy, d, f, o) { const b = m0(k, x, y, vx, vy, d, f, o); if (CUR_W && CUR_W.cog && k === 'orb') { b.cog = 1; b.ct = 0; b.pierce = 99; b.vx *= 1.05; b.vy *= 1.05; b.sp = Math.hypot(b.vx, b.vy); } return b; }; }
{ const u0 = updateBolts; updateBolts = function (dt) {
  for (const b of bolts) { if (!b.cog) continue; b.ct += dt; b.life = .6; b.refl = 0;
    if (!b.back) { const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt, c = at(nx / TS | 0, (ny + 14) / TS | 0), wall = !b.ghost && solidAt(nx / TS | 0, (ny + 14) / TS | 0) && !(HOOK.shotThru && HOOK.shotThru(c)); if (wall && 'ock'.includes(c)) hitProp(nx / TS | 0, (ny + 14) / TS | 0, 2); if (b.ct > .4 || wall) { b.back = 1; b.ghost = true; b.homing = 0; b.hits.clear(); if (wall) { SFX.clank(); sparks(b.x, b.y, '#ffe0a0', 3); } } }
    else { const ex = girl.x - b.x, ey = girl.y - 18 - b.y, d = Math.hypot(ex, ey) || 1, q = Math.min(1, dt * 14), sp = Math.min(620, b.sp * (1 + (b.ct - .4) * 1.2)); b.vx += (ex / d * sp - b.vx) * q; b.vy += (ey / d * sp - b.vy) * q; if (d < 18 || b.ct > 2.5) b.life = 0; } }
  return u0(dt); }; }
{ const d0 = drawShots; drawShots = function () { d0(); for (const b of bolts) { if (!b.cog) continue; const r = 8 * (b.big || 1), a = time * (b.back ? -22 : 22); g.save(); g.translate(b.x, b.y); if (b.back) { g.fillStyle = 'rgba(255,220,140,.16)'; g.beginPath(); g.arc(0, 0, r + 5, 0, 7); g.fill(); } g.rotate(a); g.fillStyle = '#3a2814'; for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * Math.PI / 4); g.fillRect(-2.5, -r - 3, 5, 6); g.restore(); } g.fillStyle = b.fire ? '#ff9a4a' : b.ice ? '#a8e0ff' : b.shock ? '#fff06a' : b.poison ? '#8ae04a' : '#d8a848'; for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * Math.PI / 4); g.fillRect(-1.6, -r - 2, 3.2, 5); g.restore(); } g.beginPath(); g.arc(0, 0, r - .5, 0, 7); g.fill(); g.fillStyle = '#ffeab0'; g.beginPath(); g.arc(-1, -1, r * .62, 0, 7); g.fill(); g.fillStyle = '#6a4a1e'; g.beginPath(); g.arc(0, 0, r * .4, 0, 7); g.fill(); g.restore(); } }; }
// ---- 絵 ----
NEWG['g:cog'] = (c, R, L) => { c.save(); c.translate(8, 8); for (let k = 0; k < 8; k++) { c.rotate(Math.PI / 4); R(-1.5, -7, 3, 3, '#c89a40'); } c.fillStyle = '#d8a848'; c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill(); c.fillStyle = '#5a3c1a'; c.beginPath(); c.arc(0, 0, 2, 0, 7); c.fill(); c.restore(); };
NEWG['g:sickle'] = (c, R, L) => { c.strokeStyle = '#8a8a9a'; c.lineWidth = 1; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(2 + k * 1.8, 14 - k * 1.4, 1.2, 0, 7); c.stroke(); } c.strokeStyle = '#d8dce8'; c.lineWidth = 2.4; c.beginPath(); c.arc(9, 6, 5, -2.4, .9); c.stroke(); R(10, 8, 2, 4, '#6a4428'); };

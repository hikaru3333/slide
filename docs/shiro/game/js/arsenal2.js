// 夜明けの城 — 第2章後半の武器とカード（14〜20面）
// 新しい種類（段階7が基本・一段ごとに威力2.2倍）
//   散弾銃（14）  … 大きく広がる10粒。素でノックバック
//   ロケット砲（15）… 追尾して大きく爆ぜる弾。素で追尾＋爆風
//   プリズム（16）… 三色に分かれるレーザー。壁で跳ね返る（素で反射）
//   連弩（17）    … 一度に3本ずつ撃つ速い弩
//   ライフル（18）… とても速く遠くまで届き、敵を何体も貫く重い一発
//   氷の槍（19）  … 素で氷結の付いた長い槍
//   蒼炎放射器（19）… 壁を抜けて燃え広がる青い炎
// 新しいカード
//   巨大化（15〜）… 弾が大きくなり、当たりやすく、少し強くなる
//   反射（16〜）  … 弾が壁で跳ね返る（Lvの回数まで）。レーザーも跳ね返る
//   重力（18〜）  … 当たった所に小さな渦ができ、まわりの雑魚を吸い寄せる
//   時止め（20〜・ボスだけが落とす）… 当てると、まれに少しのあいだ敵と敵の弾が止まる
'use strict';
const NEW_FAM2 = {
  scatter:    { b: 'blunder',  t: 'gun',   from: 14, base: { dmg: 19 * 4.84 * 1.1, cd: .78, cost: { nail: 1, powder: 1 }, per: 2, pellets: 10 }, innate: T => ({ knock: Math.min(4, 1 + ((T - 7) >> 1)) }) },
  rocket:     { b: 'bombgun',  t: 'gun',   from: 15, base: { dmg: 468.5 * 1.9 /* 同じ段階の爆弾の1.9倍 */, cd: .8, cost: { powder: 1 }, per: 2, R: 84, rocket: 1 }, innate: T => ({ homing: Math.min(4, 1 + ((T - 7) >> 1)), blast: 1 }) },
  prism:      { b: 'laser',    t: 'gun',   from: 16, base: { dmg: 95 * 4.84 * .9, cd: .95, cost: { gear: 2, nail: 1 }, per: 1 }, innate: T => ({ reflect: Math.min(3, 1 + ((T - 7) >> 1)), fan: 2, prism: 1 }) },
  repeater:   { b: 'crossbow', t: 'gun',   from: 17, base: { dmg: 40 * 4.84 * .75, cd: .26, cost: { nail: 1, gear: 1 }, per: 3 }, innate: T => ({ vol: T >= 12 ? 3 : 2 }) },
  rifle:      { b: 'crossbow', t: 'gun',   from: 18, base: { dmg: 40 * 4.84 * 8.4, cd: .9, cost: { nail: 1, powder: 1 }, per: 2, rifle: 1 }, innate: T => ({ knock: 2 }) },
  icespear:   { b: 'spear',    t: 'melee', from: 19, base: { dmg: 60 * 4.84 * 1.1, reach: 60, cd: .42 }, innate: T => ({ ice: Math.min(8, 3 + (T - 7)) }) },
  blueflamer: { b: 'flamer',   t: 'gun',   from: 19, base: { dmg: 11 * 4.84 * 1.25, cd: .09, cost: { wood: 1 }, per: 18, blue: 1 }, innate: T => ({ fire: Math.min(8, 3 + (T - 7)), ghost: 1 }) },
};
for (const [g0, F] of Object.entries(NEW_FAM2)) { NEW_FAM[g0] = F; for (let T = 7; T <= TIER_TOP; T++) { const k = T - 7, B = F.base, W = Object.assign({}, B, { g: g0, b: F.b, t: F.t, tier: T, from: F.from, innate: F.innate, dmg: +(B.dmg * Math.pow(2.2, k)).toFixed(1), cd: +(B.cd * Math.pow(.985, k)).toFixed(3) }); if (B.reach) W.reach = Math.round(B.reach * (1 + .015 * k)); if (B.R) W.R = Math.round(B.R * (1 + .02 * k)); WEAPONS[g0 + '_' + T] = W; } }
Object.assign(RANGE_G, { scatter: 140, rocket: 270, prism: 380, repeater: 360, rifle: 540, blueflamer: 100 });

// ---- カード ----
CARD_T.splice(CARD_T.indexOf('vamp'), 0, 'giant', 'reflect', 'gravity', 'timestop');
Object.assign(CARD_FROM, { giant: 15, reflect: 16, gravity: 18, timestop: 20 });
Object.assign(CARD_COL, { giant: '#ffa040', reflect: '#c0f0ff', gravity: '#9a7aff', timestop: '#e8e0c0' });
Object.assign(CARD_MAX, { giant: 7, reflect: 5, gravity: 6, timestop: 5 });
RARE_CARDS.push('timestop');

// ---- 撃った弾に効果を足す ----
let CUR_W = null;
const _emit2 = emit; emit = function (w, dir, mul) { CUR_W = WEAPONS[w.id]; try { if (CUR_W.rifle) { shake = Math.max(shake, 5); noise(.18, .07, 500); tone(140, 50, .22, 'square', .06); } return _emit2(w, dir, mul); } finally { CUR_W = null; } };
const _mkShot2 = mkShot;
mkShot = function (kind, x, y, vx, vy, dmg, f, o) {
  const b = _mkShot2(kind, x, y, vx, vy, dmg, f, o); if (BUNDLE > 1) b.bundle = BUNDLE;
  if (f.giant) { b.big = 1 + .35 * f.giant; b.dmg *= 1 + .12 * f.giant; }
  if (f.reflect) { b.refl = f.reflect; b.life += .25 * f.reflect; }
  if (f.gravity) b.grav = f.gravity;
  if (CUR_W) { if (CUR_W.rifle && kind === 'bolt') { b.vx *= 2.3; b.vy *= 2.3; b.pierce += 3; b.rifle = 1; b.life = 1; } if (CUR_W.rocket && kind === 'shell') { b.rocket = 1; b.life = 1.4; } if (CUR_W.blue && kind === 'jet') b.blue = 1; }
  return b;
};
// レーザー：反射のLvだけ壁で跳ね返る。プリズムは虹の色
const _laser2 = laserShot;
laserShot = function (x, y, ux, uy, dmg, f, depth = 0, hue = 0) {
  _laser2(x, y, ux, uy, dmg, f); if (BUNDLE > 1 && beams.length) beams[beams.length - 1].w = BUNDLE;
  if (f.prism && beams.length) beams[beams.length - 1].col = ['255,90,90', '255,220,90', '90,255,140', '90,200,255', '200,120,255'][(hue + depth) % 5];
  if (!(f.reflect > depth) || f.ghost > 0) return;
  let L = 0; for (; L < 380; L += 4) if (solidAt((x + ux * L) / TS | 0, (y + uy * L + 14) / TS | 0)) break;
  if (L >= 380 || L < 8) return;
  const px = x + ux * (L - 4), py = y + uy * (L - 4), hx = solidAt((px + ux * 8) / TS | 0, (py + 14) / TS | 0), hy = solidAt(px / TS | 0, (py + uy * 8 + 14) / TS | 0);
  let nx = ux, ny = uy; if (hx) nx = -ux; if (hy) ny = -uy; if (!hx && !hy) { nx = -ux; ny = -uy; }
  for (let k = 0; k < 4; k++) sparks(px, py, '#e8fbff', 1);
  laserShot(px, py, nx, ny, dmg * .85, f, depth + 1, hue);
};
// 当てたとき：重力の渦・時止め
const wells = []; window.TSTOP = 0; let tstopCd = 0;
const _onHit2 = onHit;
onHit = function (n, h, f, dmg) {
  _onHit2(n, h, f, dmg);
  if (f.gravity && wells.length < 10 && !wells.some(w => Math.hypot(w.x - h.x, w.y - h.y) < 24)) wells.push({ x: h.x, y: h.y + 12, t: 0, R: 40 + 12 * f.gravity, lv: f.gravity, dmg: dmg * .04 });
  if (f.timestop && tstopCd <= 0 && Math.random() < .035 * f.timestop) { TSTOP = .9 + .35 * f.timestop; tstopCd = 8; tone(1200, 200, .6, 'sine', .06); tone(600, 100, .8, 'triangle', .04, .1); }
};
const _updBolts2 = updateBolts;
updateBolts = function (dt) {
  if (TSTOP > 0) TSTOP = Math.max(0, TSTOP - dt); if (tstopCd > 0) tstopCd -= dt;
  for (const b of bolts) {
    // 反射：次の位置が壁なら向きを変える
    if (b.refl > 0 && !b.ghost) { const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt; if (solidAt(nx / TS | 0, (ny + 14) / TS | 0)) { const hx = solidAt(nx / TS | 0, (b.y + 14) / TS | 0), hy = solidAt(b.x / TS | 0, (ny + 14) / TS | 0); if (hx) b.vx = -b.vx; if (hy) b.vy = -b.vy; if (!hx && !hy) { b.vx = -b.vx; b.vy = -b.vy; } b.refl--; b.hits.clear(); sparks(b.x, b.y, '#c0f0ff', 2); if (b.kind !== 'pellet' && b.kind !== 'jet') tone(1500, 900, .05, 'triangle', .02); } }
    // 巨大化：当たりが広い（近くの敵へ寄せる）
    if (b.big > 1) { const extra = (b.big - 1) * 12; for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep' || b.hits.has(n)) continue; const h = enemyHitbox(n); if (Math.hypot(h.x - b.x, h.y - b.y) < h.r + 3 + extra) { b.x = h.x - b.vx * dt; b.y = h.y - b.vy * dt; break; } } }
  }
  _updBolts2(dt);
  // 重力の渦：雑魚を吸い寄せ、少しずつ削る
  for (let i = wells.length - 1; i >= 0; i--) { const w = wells[i]; w.t += dt; if (w.t > .7 + .1 * w.lv) { wells.splice(i, 1); continue; }
    for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep' || isBig(n)) continue; const ex = w.x - n.x, ey = w.y - n.y, d = Math.hypot(ex, ey); if (d < w.R && d > 4) { move(n, ex / d * 170 * dt, ey / d * 170 * dt, 6); if (Math.random() < dt * 4) damage(n, w.dmg, w.x, w.y, 'poison'); } } }
};
const _drawShots2 = drawShots;
drawShots = function () {
  // 渦
  for (const w of wells) { const a = 1 - w.t / (.7 + .1 * w.lv); g.strokeStyle = `rgba(154,122,255,${.6 * a})`; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(w.x, w.y - 8, w.R * (.3 + k * .25) * (1 - (w.t * 2 % .5)), time * 8 + k * 2, time * 8 + k * 2 + 3.5); g.stroke(); } g.fillStyle = `rgba(30,10,60,${.7 * a})`; g.beginPath(); g.arc(w.x, w.y - 8, 6, 0, 7); g.fill(); }
  // 巨大化した弾は大きく描く
  const bigs = bolts.filter(b => b.big > 1); for (const b of bigs) { g.fillStyle = 'rgba(255,160,64,.25)'; g.beginPath(); g.arc(b.x, b.y, 4 * b.big + 3, 0, 7); g.fill(); }
  _drawShots2();
  // まとめた弾：同じ弾を少しずらして重ねて描く（多いほど重なりと光が増える）
  for (const b of bolts) { if (!(b.bundle > 1) || b.kind === 'jet') continue; const n = Math.min(5, 1 + Math.ceil(Math.log2(b.bundle))), sp = Math.hypot(b.vx, b.vy) || 1, px = -b.vy / sp, py = b.vx / sp, col = b.fire ? '255,154,77' : b.ice ? '168,232,255' : b.shock ? '255,240,106' : b.poison ? '138,224,74' : b.kind === 'orb' ? '127,230,255' : '255,226,154';
    g.fillStyle = `rgba(${col},.18)`; g.beginPath(); g.arc(b.x, b.y, 4 + 2.5 * n, 0, 7); g.fill();
    for (let k = 1; k < n; k++) { const o = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 3, bx = b.x + px * o - b.vx * .012 * k, by = b.y + py * o - b.vy * .012 * k; g.fillStyle = `rgba(${col},.75)`; g.beginPath(); g.arc(bx, by, b.kind === 'pellet' ? 1.6 : 2.6, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(bx - .5, by - .5, 1, 1); } }
  for (const b of bigs) { if (b.kind === 'jet') continue; g.fillStyle = '#ffd8a0'; g.beginPath(); g.arc(b.x, b.y, 2.5 * b.big, 0, 7); g.fill(); }
  for (const b of bolts) {
    if (b.rifle) { g.strokeStyle = 'rgba(255,240,200,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * .04, b.y - b.vy * .04); g.stroke(); g.strokeStyle = 'rgba(255,200,120,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * .07, b.y - b.vy * .07); g.stroke(); }
    else if (b.rocket) { const a = Math.atan2(b.vy, b.vx); g.save(); g.translate(b.x, b.y); g.rotate(a); g.fillStyle = '#5a5a6a'; g.fillRect(-9, -3, 14, 6); g.fillStyle = '#c83a2a'; g.beginPath(); g.moveTo(5, -3); g.lineTo(10, 0); g.lineTo(5, 3); g.fill(); g.fillStyle = '#3a3a48'; g.fillRect(-10, -5, 3, 10); g.fillStyle = (time * 30 | 0) % 2 ? '#ffd166' : '#ff6a3d'; g.beginPath(); g.moveTo(-10, -2); g.lineTo(-17 - Math.random() * 5, 0); g.lineTo(-10, 2); g.fill(); g.restore(); if (Math.random() < .5) parts.push({ x: b.x - Math.cos(a) * 12, y: b.y - Math.sin(a) * 12, vx: 0, vy: -10, life: .5, col: 'rgba(160,150,150,.5)', g: -10 }); }
    else if (b.blue && b.kind === 'jet') { const age = .38 - b.life, rr = 3 + age * 16; g.fillStyle = age < .12 ? 'rgba(220,240,255,.95)' : `rgba(${80 - age * 100 | 0},${150 + age * 80 | 0},255,${Math.max(0, .85 - age * 1.8)})`; g.beginPath(); g.arc(b.x, b.y, rr, 0, 7); g.fill(); }
  }
  if (TSTOP > 0) { const a = Math.min(1, TSTOP * 2); g.fillStyle = `rgba(200,210,255,${.12 * a})`; g.fillRect(girl.x - VW, girl.y - VH, VW * 2, VH * 2); g.strokeStyle = `rgba(232,224,192,${.6 * a})`; g.lineWidth = 2; g.beginPath(); g.arc(girl.x, girl.y - 16, 30, 0, 7); g.stroke(); g.save(); g.translate(girl.x, girl.y - 16); g.rotate(-time * .3); g.fillStyle = `rgba(232,224,192,${.8 * a})`; g.fillRect(-1, -24, 2, 24); g.restore(); }
};

// ---- 絵：武器 ----
const NEWG = {
  'g:scatter': (c, R, L) => { R(1, 9, 5, 4, '#5a3a28'); R(5, 7, 10, 4, '#3a3a48'); R(5, 7, 10, 1, '#7a7a8a'); R(13, 6, 3, 6, '#2a2a34'); R(6, 11, 3, 3, '#5a3a28'); c.fillStyle = '#ffd166'; for (let k = 0; k < 4; k++) c.fillRect(14 + (k % 2), 3 + k * 3, 1, 1); },
  'g:rocket': (c, R, L) => { R(1, 6, 13, 5, '#4a5a3a'); R(1, 6, 13, 1, '#7a8a5a'); R(12, 5, 4, 7, '#2a3020'); R(5, 11, 3, 4, '#3a2a1a'); c.fillStyle = '#c83a2a'; c.beginPath(); c.moveTo(14, 7); c.lineTo(16, 8.5); c.lineTo(14, 10); c.fill(); R(3, 3, 4, 3, '#2a3020'); },
  'g:prism': (c, R, L) => { R(1, 8, 6, 4, '#3a3448'); R(2, 11, 3, 4, '#2a2436'); c.fillStyle = '#d8f4ff'; c.beginPath(); c.moveTo(7, 13); c.lineTo(11, 3); c.lineTo(15, 13); c.closePath(); c.fill(); c.fillStyle = 'rgba(120,200,255,.6)'; c.beginPath(); c.moveTo(11, 3); c.lineTo(15, 13); c.lineTo(11, 13); c.closePath(); c.fill(); for (const [col, y] of [['#ff6a6a', 6], ['#ffe06a', 8], ['#6aff9a', 10]]) R(13, y, 3, 1, col); },
  'g:repeater': (c, R, L) => { R(2, 7, 10, 3, '#6a4428'); L(9, 3, 9, 14, '#8a6a4a', 2); L(9, 3, 14, 8, '#c8b890', 1); L(9, 14, 14, 9, '#c8b890', 1); R(4, 3, 4, 4, '#3a2a1a'); R(5, 4, 2, 2, '#c8a050'); for (let k = 0; k < 3; k++) R(11 + k, 7 + (k % 2), 4, 1, '#e8eef8'); R(1, 9, 3, 5, '#5a3a28'); },
  'g:rifle': (c, R, L) => { R(0, 8, 5, 4, '#6a4428'); R(4, 7, 12, 3, '#3a3a48'); R(4, 7, 12, 1, '#8a8a9a'); R(6, 4, 5, 2, '#1a1a22'); R(7, 3, 1, 1, '#9fe8ff'); R(6, 10, 2, 4, '#5a3a28'); R(15, 6, 1, 5, '#1a1a22'); },
  'g:icespear': (c, R, L) => { L(1, 15, 11, 5, '#5a7a9a', 2); c.fillStyle = '#d8f4ff'; c.beginPath(); c.moveTo(16, 0); c.lineTo(9, 4); c.lineTo(12, 7); c.closePath(); c.fill(); c.fillStyle = '#9fd8ff'; c.beginPath(); c.moveTo(16, 0); c.lineTo(12, 7); c.lineTo(14, 5); c.closePath(); c.fill(); R(9, 6, 2, 2, '#a8e8ff'); R(3, 11, 1, 1, '#ffffff'); },
  'g:blueflamer': (c, R, L) => { R(1, 9, 4, 5, '#2a3a5a'); R(4, 7, 4, 6, '#3a5aa8'); R(5, 8, 2, 4, '#6a8ad8'); R(8, 9, 5, 2, '#6a6a7a'); c.fillStyle = '#6ac8ff'; c.beginPath(); c.moveTo(13, 7); c.lineTo(16, 10); c.lineTo(13, 13); c.closePath(); c.fill(); R(14, 9, 1, 2, '#e8f8ff'); },
};
const _glyph2 = glyph;
glyph = function (c, name, x, y, s = 1) {
  if (NEWG[name]) { c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(s, s); const R = (x0, y0, w, h, col) => { c.fillStyle = col; c.fillRect(x0, y0, w, h); }, L = (x0, y0, x1, y1, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }; NEWG[name](c, R, L); c.restore(); return; }
  return _glyph2(c, name, x, y, s);
};
// ---- 絵：カード（小さな札と大きな札）----
const CARD_ART2 = {
  // 巨大化：小さな弾と大きな弾
  giant: (c, k, D) => { c.fillStyle = D; c.beginPath(); c.arc(4 * k, 9 * k, 1.6 * k, 0, 7); c.fill(); c.beginPath(); c.arc(10 * k, 8 * k, 4 * k, 0, 7); c.fill(); c.fillRect(5.5 * k, 8.5 * k, 2 * k, 1 * k); },
  // 反射：壁に当たって折れる矢
  reflect: (c, k, D) => { c.fillStyle = D; c.fillRect(12 * k, 2 * k, 2 * k, 12 * k); c.strokeStyle = D; c.lineWidth = 1.5 * k; c.beginPath(); c.moveTo(2 * k, 4 * k); c.lineTo(11 * k, 8 * k); c.lineTo(3 * k, 13 * k); c.stroke(); c.beginPath(); c.moveTo(3 * k, 13 * k); c.lineTo(6 * k, 13 * k); c.moveTo(3 * k, 13 * k); c.lineTo(4 * k, 10.5 * k); c.stroke(); },
  // 重力：渦
  gravity: (c, k, D) => { c.strokeStyle = D; c.lineWidth = 1.5 * k; c.beginPath(); for (let a = 0; a < 12; a += .3) { const r = a * .55 * k; c.lineTo(8 * k + Math.cos(a) * r, 8 * k + Math.sin(a) * r * .8); } c.stroke(); c.fillStyle = D; c.beginPath(); c.arc(8 * k, 8 * k, 1.5 * k, 0, 7); c.fill(); },
  // 時止め：止まった時計
  timestop: (c, k, D) => { c.strokeStyle = D; c.lineWidth = 1.5 * k; c.beginPath(); c.arc(8 * k, 8.5 * k, 5 * k, 0, 7); c.stroke(); c.beginPath(); c.moveTo(8 * k, 8.5 * k); c.lineTo(8 * k, 5 * k); c.moveTo(8 * k, 8.5 * k); c.lineTo(10.5 * k, 9.5 * k); c.stroke(); c.fillStyle = D; c.fillRect(6 * k, 1.5 * k, 4 * k, 1.5 * k); },
};
const _cardMini2 = cardMini;
cardMini = function (c, t, lv) { _cardMini2(c, t, lv); if (CARD_ART2[t]) { c.save(); c.translate(0, -1); CARD_ART2[t](c, 1, '#1a1520'); c.restore(); } };
const _drawCard2 = drawCard;
drawCard = function (c, card, x, y, s = 1) {
  _drawCard2(c, card, x, y, s);
  const f = CARD_ART2[card.t]; if (!f) return; c.save(); c.translate(x, y); c.scale(s, s); c.translate(4, 8); f(c, 1, CARD_COL[card.t]); c.restore();
};

// ---- ボスの報酬（その面のふだんの一番上より一つ上）・植物は火に弱い ----
Object.assign(BOSS_W, { gardener: 'w:scatter_10', vaultlord: 'w:rocket_10', mirrorwitch: 'w:prism_11', ballerina: 'w:repeater_11', warmachine: 'w:rifle_12', protoking: 'w:icespear_12', tinkerer: 'w:blueflamer_13' });
for (const k of ['vineflower', 'flytrap']) RESIST[k] = { fire: 1.6 };

// 夜明けの城 — 装備（v10）
// 近接(Z)・右手(X)・左手(C)・使い魔(Q) の4枠に、拾った武器と使い魔を自由に付け替える。
// 遠距離武器は撃つたびに素材を使う（素の威力が高いほど多く使う）。
// エンチャントカードは武器ごとに2枚まで。カードで上がった威力は、使う素材の量には関係しない。
// 作業台では、体力・足の速さ・武器の素の威力を、素材を払って上限なく強くできる。
'use strict';

const WEAPONS = {
  // reach：体の中心から届く距離。前と横と、少しだけ後ろまで当たる
  wrench: { t: 'melee', dmg: 3, reach: 24, cd: .42 },
  dagger: { t: 'melee', dmg: 2, reach: 24, cd: .16 },
  sword: { t: 'melee', dmg: 6, reach: 34, cd: .55 },
  spear: { t: 'melee', dmg: 9, reach: 50, cd: .9 },
  // cost は per 発ぶんの代金（素材1組で per 発撃てる）
  crossbow: { t: 'gun', dmg: 3, cd: .5, cost: { nail: 1 }, per: 3 },
  blunder: { t: 'gun', dmg: 2, cd: .9, cost: { nail: 1, powder: 1 }, per: 2 },
  beam: { t: 'gun', dmg: 5, cd: .45, cost: { gear: 1 }, per: 2 },
  laser: { t: 'gun', dmg: 9, cd: 1.0, cost: { gear: 2, nail: 1 }, per: 1 },
  bomb: { t: 'gun', dmg: 7, cd: .8, cost: { powder: 1 }, per: 1 },
};
const CARD_T = ['multi', 'side', 'blast', 'ghost', 'fire'];
const CARD_COL = { multi: '#ffd27a', side: '#9fd8ec', blast: '#ff8a5a', ghost: '#c8a0ff', fire: '#ff6a3d' };
const FAM_T = ['bird', 'bat', 'beetle', 'wyvern'];
const FAM_CD = { bird: 4, bat: 2.4, beetle: 3, wyvern: 4 };
const MATS = ['gear', 'nail', 'wood', 'powder', 'goldgear', 'core'];

S.inv = { w: [{ id: 'wrench', lv: 0, ench: [null, null] }], cards: [], fams: [] };
S.eq = { melee: 0, right: -1, left: -1, fam: 'bird' };
S.grow = { hp: 0, spd: 0 };
S.mid = {};
girl.cdR = 0; girl.cdL = 0; girl.reSwing = 0; girl.reT = 0;

const matN = k => k === 'gear' ? S.gears : (S.mats[k] || 0);
const canPay = c => Object.entries(c).every(([k, n]) => matN(k) >= n);
function pay(c) { if (!canPay(c)) return false; for (const [k, n] of Object.entries(c)) { if (k === 'gear') S.gears -= n; else S.mats[k] -= n; } return true; }
const wOf = slot => { const i = S.eq[slot]; return i >= 0 ? S.inv.w[i] : null; };
const enchN = (w, t) => w ? w.ench.filter(c => c === t).length : 0;
const wDmg = w => WEAPONS[w.id].dmg * (1 + .25 * w.lv);
function spdMul() { return 1 + .08 * (S.grow ? S.grow.spd : 0); }
const owns = id => S.inv.w.some(w => w.id === id);

function addWeapon(id, quiet) {
  S.inv.w.push({ id, lv: 0, ench: [null, null] }); const i = S.inv.w.length - 1;
  if (WEAPONS[id].t === 'gun') { if (S.eq.right < 0) S.eq.right = i; else if (S.eq.left < 0) S.eq.left = i; }
  if (!quiet) notify('w:' + id);
}
function addCard(t, quiet) { S.inv.cards.push(t); if (!quiet) notify('c:' + t); }
function addFam(t, quiet) { if (!S.inv.fams.includes(t)) S.inv.fams.push(t); if (!quiet) notify('f:' + t); }
function notify(kind) { S.notes.push({ icon: kind, t: 0 }); SFX.craft(); burst(girl.x, girl.y - 30, '#ffd27a', 24); }
function rollCard() { return 'c:' + CARD_T[Math.random() * CARD_T.length | 0]; }
function rollWeapon() { const ids = ['sword', 'dagger', 'spear', 'blunder', 'beam', 'laser', 'bomb', 'crossbow']; return 'w:' + ids[Math.random() * ids.length | 0]; }

// ---- 絵（文字なし）。c は描く先のキャンバス ----
function glyph(c, name, x, y, s = 1) {
  c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(s, s);
  const L = (x0, y0, x1, y1, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  const R = (x0, y0, w, h, col) => { c.fillStyle = col; c.fillRect(x0, y0, w, h); };
  switch (name) {
    case 'sword': L(3, 13, 13, 3, '#2a2230', 4); L(4, 12, 13, 3, '#e8eef8', 2); L(3, 9, 7, 13, '#a8752e', 2); L(1, 15, 4, 12, '#6a4428', 2); break;
    case 'dagger': L(6, 11, 12, 5, '#2a2230', 4); L(7, 10, 12, 5, '#d8e0ee', 2); L(5, 8, 8, 12, '#a8752e', 2); L(3, 14, 6, 11, '#6a4428', 2); break;
    case 'spear': L(2, 14, 12, 4, '#7c5232', 2); c.fillStyle = '#d8e0ee'; c.beginPath(); c.moveTo(15, 1); c.lineTo(10, 3); c.lineTo(13, 6); c.closePath(); c.fill(); R(10, 5, 2, 2, '#a8752e'); break;
    case 'blunder': R(1, 8, 5, 4, '#6a4428'); R(5, 7, 7, 3, '#a8752e'); c.fillStyle = '#c8962e'; c.beginPath(); c.moveTo(11, 6); c.lineTo(15, 4); c.lineTo(15, 12); c.lineTo(11, 10); c.closePath(); c.fill(); R(6, 10, 2, 3, '#4a3020'); break;
    case 'beam': R(2, 7, 9, 5, '#2e4a54'); R(3, 8, 7, 1, '#4e7a88'); R(4, 11, 3, 4, '#1e3038'); c.fillStyle = '#7fe6ff'; c.beginPath(); c.arc(13, 9, 3, 0, 7); c.fill(); R(12, 8, 2, 2, '#e8fbff'); break;
    case 'laser': R(1, 8, 6, 5, '#3a2a3a'); R(6, 8, 9, 2, '#6a5a6e'); R(14, 7, 2, 4, '#ff3a3a'); R(3, 12, 3, 3, '#2a1a2a'); R(7, 10, 5, 1, '#ff8080'); break;
    case 'boot': R(5, 2, 5, 9, '#7c5232'); R(5, 10, 9, 4, '#7c5232'); R(4, 13, 11, 2, '#3a2414'); R(6, 4, 3, 1, '#a8752e'); L(1, 6, 4, 6, '#ffe29a', 1); L(0, 9, 3, 9, '#ffe29a', 1); break;
    case 'f:bat': c.fillStyle = '#3a3448'; c.beginPath(); c.moveTo(8, 6); c.lineTo(1, 3); c.lineTo(3, 9); c.lineTo(5, 8); c.lineTo(8, 12); c.lineTo(11, 8); c.lineTo(13, 9); c.lineTo(15, 3); c.closePath(); c.fill(); R(6, 6, 4, 4, '#5a5068'); R(6, 7, 1, 1, '#ff5a4a'); R(9, 7, 1, 1, '#ff5a4a'); break;
    case 'f:beetle': c.fillStyle = '#3e5a2e'; c.beginPath(); c.ellipse(8, 9, 6, 5, 0, 0, 7); c.fill(); L(8, 4, 8, 14, '#1e2e16', 1); R(6, 2, 4, 3, '#2a3a20'); R(7, 0, 2, 2, '#a8752e'); R(4, 7, 2, 1, '#8ab06a'); break;
    case 'f:wyvern': c.fillStyle = '#a83a2a'; c.beginPath(); c.moveTo(3, 4); c.lineTo(8, 8); c.lineTo(13, 4); c.lineTo(11, 11); c.lineTo(8, 13); c.lineTo(5, 11); c.closePath(); c.fill(); R(7, 5, 3, 4, '#c85a3a'); R(9, 3, 3, 3, '#c85a3a'); R(11, 4, 1, 1, '#ffe29a'); R(12, 6, 3, 1, '#ff9a4d'); break;
    case 'f:bird': c.drawImage(IMG.bird, 0, 0, 16, 16, 0, 0, 16, 16); break;
    default:
      if (name.startsWith('c:')) { drawCard(c, name.slice(2), 2, 0, .5); break; }
      if (name.startsWith('w:')) { c.restore(); return glyph(c, name.slice(2), x, y, s); }
      { const i = ATLAS.icons2.indexOf(name); if (i >= 0) c.drawImage(IMG.icons2, (i % 8) * 16, (i / 8 | 0) * 16, 16, 16, 0, 0, 16, 16); }
  }
  c.restore();
}
// エンチャントカード：24×32。何が起きるかが絵で分かるように
function drawCard(c, t, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#efe6d2'; c.fillRect(0, 0, 24, 32); c.fillStyle = CARD_COL[t]; c.fillRect(2, 2, 20, 28); c.fillStyle = '#1a1520'; c.fillRect(3, 3, 18, 26);
  const arrow = (ax, ay, a, col = '#efe6d2', len = 8) => { c.save(); c.translate(ax, ay); c.rotate(a); c.fillStyle = col; c.fillRect(-len / 2, -1, len, 2); c.beginPath(); c.moveTo(len / 2 + 3, 0); c.lineTo(len / 2 - 1, -3); c.lineTo(len / 2 - 1, 3); c.closePath(); c.fill(); c.restore(); };
  const col = CARD_COL[t];
  if (t === 'multi') { arrow(9, 10, 0, col, 6); arrow(9, 16, 0, col, 6); arrow(9, 22, 0, col, 6); }
  if (t === 'side') { arrow(12, 16, -Math.PI / 2, col, 8); arrow(8, 18, -Math.PI / 2 - .55, col, 8); arrow(16, 18, -Math.PI / 2 + .55, col, 8); }
  if (t === 'blast') { arrow(8, 22, -.8, '#efe6d2', 7); c.fillStyle = col; c.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, r = k % 2 ? 4 : 8; c.lineTo(15 + Math.cos(a) * r, 11 + Math.sin(a) * r); } c.closePath(); c.fill(); c.fillStyle = '#fff0c0'; c.fillRect(14, 10, 3, 3); }
  if (t === 'ghost') { c.fillStyle = '#6a5a4a'; c.fillRect(10, 6, 5, 20); c.fillStyle = '#4a3a2e'; for (let k = 0; k < 4; k++) c.fillRect(10, 9 + k * 5, 5, 1); c.globalAlpha = .55; arrow(12, 16, 0, col, 14); c.globalAlpha = 1; arrow(19, 16, 0, col, 2); arrow(4, 16, 0, col, 2); }
  if (t === 'fire') { arrow(15, 9, -Math.PI / 2 + .6, '#efe6d2', 6); for (let k = 0; k < 4; k++) { const fx = 13 - k * 2.6, fy = 13 + k * 3.6; c.fillStyle = k % 2 ? '#ffd166' : col; c.beginPath(); c.moveTo(fx - 3, fy + 2); c.quadraticCurveTo(fx, fy - 5, fx + 3, fy + 2); c.closePath(); c.fill(); } }
  c.restore();
}
// 既存のアイコン描画に、新しい武器・カード・使い魔の絵を足す
const _icon = icon;
icon = function (name, x, y, a = 1) {
  if (WEAPONS[name] && !['wrench', 'crossbow', 'bomb'].includes(name) || /^[wcf]:/.test(name) || name === 'boot') { g.globalAlpha = a; glyph(g, name.startsWith('w:') ? name.slice(2) : name, x, y); g.globalAlpha = 1; return; }
  _icon(name, x, y, a);
};
window.iconTo = (c, name, x, y, s) => glyph(c, name.startsWith('w:') ? name.slice(2) : name, x, y, s);

// ================= 近接 =================
attack = function () {
  if (mode !== 'play' || girl.atkCd > 0) return;
  const w = wOf('melee'), W = WEAPONS[w.id];
  girl.idleT = 0; girl.mw = w; girl.atkMax = Math.min(.22, W.cd * .7); girl.atk = girl.atkMax; girl.atkCd = W.cd; girl.hitList = new Set(); SFX.swing();
  girl.reSwing = enchN(w, 'multi'); girl.reT = .13;
  if (enchN(w, 'ghost')) slashWave(w);
};
function slashWave(w) { // すり抜けのカード：振るたびに、壁を抜ける斬撃が飛ぶ
  const [dx, dy] = DV[girl.dir], n = enchN(w, 'ghost');
  for (const a of n > 1 ? [-.2, .2] : [0]) { const c = Math.cos(a), s = Math.sin(a); bolts.push(mkShot('slash', girl.x + dx * 10, girl.y - 18 + dy * 6, (dx * c - dy * s) * 320, (dx * s + dy * c) * 320, wDmg(w) * .6, w, { life: .38, pierce: 99, ghost: true })); }
}
const BACK = -.35; // これより後ろ（真後ろ寄り）は当たらない。約110度まで
function meleeTick(dt) {
  if (girl.reSwing > 0 && girl.atk <= 0) { girl.reT -= dt; if (girl.reT <= 0) { girl.reSwing--; girl.reT = .1; girl.atk = girl.atkMax; girl.hitList = new Set(); SFX.swing(); if (enchN(girl.mw, 'ghost')) slashWave(girl.mw); } }
  if (girl.atk <= .03) return;
  const w = girl.mw || wOf('melee'), W = WEAPONS[w.id], [dx, dy] = DV[girl.dir], side = enchN(w, 'side');
  const cx = girl.x, cy = girl.y - 16, R = W.reach + side * 10, back = side ? -1.01 : BACK;
  for (const n of enemies) {
    if (girl.hitList.has(n)) continue; const h = enemyHitbox(n), ex = h.x - cx, ey = h.y - cy, d = Math.hypot(ex, ey) || 1;
    if (d - h.r <= R && ((ex * dx + ey * dy) / d >= back || d - h.r < 8)) { girl.hitList.add(n); meleeHit(n, h, w); }
  }
  for (let ty = (cy - R) / TS | 0; ty <= (cy + R + 16) / TS; ty++) for (let tx = (cx - R) / TS | 0; tx <= (cx + R) / TS; tx++) {
    const k = 'p' + tx + ',' + ty; if (!'ock'.includes(at(tx, ty)) || girl.hitList.has(k)) continue;
    const px = Math.max(tx * TS, Math.min(cx, tx * TS + TS)), py = Math.max(ty * TS - 16, Math.min(cy, ty * TS + 16)), ex = px - cx, ey = py - cy, d = Math.hypot(ex, ey) || 1;
    if (d <= R && ((ex * dx + ey * dy) / d >= back || d < 10)) { girl.hitList.add(k); hitProp(tx, ty); }
  }
}
// 振りの見た目：持っている近接武器で、前を中心に左右へ大きく払う
function drawSwing() {
  const w = girl.mw || wOf('melee'); if (!w) return; const W = WEAPONS[w.id], [dx, dy] = DV[girl.dir];
  const k = 1 - girl.atk / girl.atkMax, base = Math.atan2(dy, dx), sweep = enchN(w, 'side') ? 3.1 : 1.95, a = base - sweep + k * sweep * 2;
  const cx = girl.x, cy = girl.y - 16, R = W.reach + enchN(w, 'side') * 10;
  const col = w.id === 'spear' ? [200, 210, 230] : w.id === 'sword' ? [235, 240, 255] : w.id === 'dagger' ? [210, 220, 240] : [230, 236, 250];
  for (let q = 0; q < 3; q++) { g.strokeStyle = `rgba(${col},${(.8 - q * .22) * (1 - k * .5)})`; g.lineWidth = 3 + q * 3; g.beginPath(); g.arc(cx, cy, R - 4 - q * 3, base - sweep, a); g.stroke(); }
  g.save(); g.translate(cx, cy); g.rotate(a + Math.PI / 4); const sc = Math.max(1, R / 20);
  if (w.id === 'wrench') { g.rotate(-Math.PI / 4); g.drawImage(IMG.wrench, R - 20, -3); } else { g.scale(sc, sc); glyph(g, w.id, -3, -13); }
  g.restore();
}
meleeHit = function (n, h, w) {
  w = w || wOf('melee'); const heavy = w.id === 'sword' || w.id === 'spear';
  damage(n, wDmg(w), girl.x, girl.y, heavy ? 'heavy' : 'melee');
  if (heavy) { for (let k = 0; k < 8; k++) sparks(h.x, h.y, '#e8eef8', 1); shake = Math.max(shake, 2); }
  const b = enchN(w, 'blast'); if (b) explodeAt(h.x, h.y + 10, 26 + 8 * b, wDmg(w) * .5 * b, { quiet: b < 2 });
  const f = enchN(w, 'fire'); if (f) for (let k = 0; k < 2 + f; k++) flame(h.x + (Math.random() - .5) * 24, h.y + 10 + (Math.random() - .5) * 16, f);
};

// ================= 遠距離（右手 X・左手 C） =================
const volleys = [];
function fireHand(slot) {
  if (mode !== 'play') return; const w = wOf(slot), cdk = slot === 'right' ? 'cdR' : 'cdL';
  if (!w) { SFX.clank(); return; } if (girl[cdk] > 0) return;
  const W = WEAPONS[w.id];
  if (w.left > 0) w.left--; else if (pay(W.cost)) w.left = (W.per || 1) - 1; else { SFX.clank(); girl[cdk] = .3; S.noAmmo = { slot, t: .6 }; return; }
  girl[cdk] = W.cd; girl.idleT = 0;
  const n = 1 + enchN(w, 'multi'), dir = girl.dir; for (let k = 0; k < n; k++) volleys.push({ t: k * .1, w, dir, mul: k ? .75 : 1 });
}
shoot = () => fireHand('right');
throwBomb = () => fireHand('left');
function aimDir(dir) {
  let [dx, dy] = DV[dir || girl.dir], best = null, bd = 1e9;
  for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const h = enemyHitbox(n), ex = h.x - girl.x, ey = h.y - (girl.y - 18), d = Math.hypot(ex, ey); if (d > 320) continue; if ((ex * dx + ey * dy) / d > .82 && d < bd) { bd = d; const lt = d / 300, lx = ex + (n.evx || 0) * lt, ly = ey + (n.evy || 0) * lt, ld = Math.hypot(lx, ly) || 1; best = [lx / ld, ly / ld]; } } // 動く敵には少し先を狙う
  return best || [dx, dy];
}
function mkShot(kind, x, y, vx, vy, dmg, w, o = {}) {
  return Object.assign({ kind, x, y, vx, vy, life: 1.2, hits: new Set(), dmg, pierce: 0, ghost: enchN(w, 'ghost') > 0, blast: enchN(w, 'blast'), fire: enchN(w, 'fire'), fd: 0 }, o);
}
function emit(w, dir, mul = 1) {
  const [dx, dy] = aimDir(dir), side = enchN(w, 'side'), ox = girl.x + dx * 10, oy = girl.y - 18 + dy * 6, dmg0 = wDmg(w) * mul;
  const angs = [0]; for (let k = 1; k <= side; k++) angs.push(-.22 * k, .22 * k);
  for (const a of angs) {
    const c = Math.cos(a), s = Math.sin(a), ux = dx * c - dy * s, uy = dx * s + dy * c, dmg = a ? dmg0 * .6 : dmg0;
    if (w.id === 'crossbow') bolts.push(mkShot('bolt', ox, oy, ux * 300, uy * 300, dmg, w));
    else if (w.id === 'blunder') for (let k = 0; k < 5; k++) { const b = (Math.random() - .5) * .62, sp = 300 + Math.random() * 60, c2 = Math.cos(b), s2 = Math.sin(b); bolts.push(mkShot('pellet', ox, oy, (ux * c2 - uy * s2) * sp, (ux * s2 + uy * c2) * sp, dmg, w, { life: .42 })); }
    else if (w.id === 'beam') bolts.push(mkShot('orb', ox, oy, ux * 380, uy * 380, dmg, w, { life: 1, pierce: 2 }));
    else if (w.id === 'laser') laserShot(ox, oy, ux, uy, dmg, w);
    else if (w.id === 'bomb') lobBomb(ux, uy, dmg, w);
  }
  if (w.id === 'blunder') { shake = Math.max(shake, 3); SFX.boom(); } else if (w.id === 'laser') { tone(1800, 300, .25, 'sawtooth', .05); } else if (w.id === 'beam') tone(900, 1400, .12, 'triangle', .05); else if (w.id === 'bomb') SFX.swing(); else SFX.bolt();
  for (let k = 0; k < 5; k++) sparks(ox + dx * 6, oy + dy * 6, w.id === 'beam' ? '#7fe6ff' : w.id === 'laser' ? '#ff6a6a' : '#ffe29a', 1);
}
const beams = [];
function laserShot(x, y, ux, uy, dmg, w) {
  const ghost = enchN(w, 'ghost') > 0; let L = 0;
  for (; L < 360; L += 4) if (!ghost && solidAt((x + ux * L) / TS | 0, (y + uy * L + 14) / TS | 0)) break;
  const x1 = x + ux * L, y1 = y + uy * L; beams.push({ x0: x, y0: y, x1, y1, t: 0 });
  for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const h = enemyHitbox(n), t = Math.max(0, Math.min(L, (h.x - x) * ux + (h.y - y) * uy)); if (Math.hypot(x + ux * t - h.x, y + uy * t - h.y) < h.r + 5) damage(n, dmg, x, y, 'laser'); }
  const f = enchN(w, 'fire'); if (f) for (let t = 20; t < L; t += 34) flame(x + ux * t, y + uy * t + 14, f);
  const b = enchN(w, 'blast'); if (b) explodeAt(x1, y1 + 12, 26 + 8 * b, dmg * .5 * b);
  if (!ghost) { const tx = x1 / TS | 0, ty = (y1 + 14) / TS | 0; if ('ock'.includes(at(tx, ty))) hitProp(tx, ty); }
}
function lobBomb(ux, uy, dmg, w) {
  let tx = girl.x + ux * 112, ty = girl.y + uy * 112, best = null, bd = 1e9; const ghost = enchN(w, 'ghost') > 0;
  for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const ex = n.x - girl.x, ey = n.y - girl.y, d = Math.hypot(ex, ey); if (d < 190 && d > 20 && (ex * ux + ey * uy) / d > .75 && d < bd) { bd = d; best = n; } }
  if (best) { tx = best.x; ty = best.y; }
  if (!ghost) { const L = Math.hypot(tx - girl.x, ty - girl.y); let s = 0; for (; s < L; s += 6) if (solidAt((girl.x + (tx - girl.x) * s / L) / TS | 0, (girl.y + (ty - girl.y) * s / L) / TS | 0)) break; if (s < L) { tx = girl.x + (tx - girl.x) * Math.max(0, s - 10) / L; ty = girl.y + (ty - girl.y) * Math.max(0, s - 10) / L; } }
  bombs.push({ sx: girl.x, sy: girl.y, tx, ty, x: girl.x, y: girl.y, h: 20, t: 0, landed: false, R: 40 + 10 * enchN(w, 'blast'), dmg, fire: enchN(w, 'fire') });
}
updateBombs = function (dt) {
  for (let i = bombs.length - 1; i >= 0; i--) {
    const b = bombs[i]; b.t += dt;
    if (!b.landed) { const k = Math.min(1, b.t / .55); b.x = b.sx + (b.tx - b.sx) * k; b.y = b.sy + (b.ty - b.sy) * k; b.h = 20 + Math.sin(k * Math.PI) * 46 - 20 * k; if (k >= 1) { b.landed = true; b.t = 0; b.h = 0; SFX.thunk(); } }
    else if (b.t > .35) { explodeAt(b.x, b.y, b.R || 40, b.dmg || 6); if (b.fire) for (let k = 0; k < 4 + b.fire * 2; k++) { const a = k / (4 + b.fire * 2) * 6.28; flame(b.x + Math.cos(a) * 26, b.y + Math.sin(a) * 16, b.fire); } bombs.splice(i, 1); }
  }
};
function explodeAt(x, y, Rr, dmg, o = {}) {
  if (!o.quiet) { SFX.boom(); shake = Math.max(shake, 6); hitStop = .03; }
  rings.push({ x, y, r: Rr, t: 0, dur: .35, wave: true });
  for (let k = 0; k < Rr * .7; k++) sparks(x, y - 6, k % 3 ? '#ffb060' : '#fff0c0', 1);
  for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const h = enemyHitbox(n); if (Math.hypot(h.x - x, (h.y - y + 10) * .8) < Rr + h.r * .6) damage(n, dmg, x, y, 'bomb'); }
  for (let ty = (y - Rr) / TS | 0; ty <= (y + Rr) / TS; ty++) for (let tx = (x - Rr) / TS | 0; tx <= (x + Rr) / TS; tx++) if ('ock'.includes(at(tx, ty)) && Math.hypot(tx * TS + 16 - x, ty * TS + 16 - y) < Rr + 12) { hitProp(tx, ty); if ('ock'.includes(at(tx, ty))) hitProp(tx, ty); }
  if (HOOK.explode) HOOK.explode(x, y, Rr);
}
explode = (x, y) => explodeAt(x, y, 40, 6);
// 弾道の炎：その場でしばらく燃え、触れた敵を焼き続ける
const flames = [];
function flame(x, y, lv = 1) { if (flames.length > 60) flames.shift(); flames.push({ x, y, t: 0, life: 1.6 + .4 * lv, tick: .1, dmg: lv, r: 12 + 2 * lv }); }

updateBolts = function (dt) {
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i];
    if (!b.kind) { bolts.splice(i, 1); continue; }
    if (b.fire) { b.fd += Math.hypot(b.vx, b.vy) * dt; if (b.fd > 24) { b.fd = 0; flame(b.x, b.y + 14, b.fire); } }
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    let gone = false;
    for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep' || b.hits.has(n)) continue; const h = enemyHitbox(n); if (Math.hypot(h.x - b.x, h.y - b.y) < h.r + (b.kind === 'orb' ? 6 : 3)) {
      b.hits.add(n); damage(n, b.dmg, b.x - b.vx * .05, b.y - b.vy * .05, b.kind === 'slash' ? 'melee' : 'bolt');
      if (b.blast) explodeAt(b.x, b.y + 12, 24 + 8 * b.blast, b.dmg * .5 * b.blast, { quiet: b.kind === 'pellet' });
      if (b.pierce > 0) b.pierce--; else { gone = true; break; }
    } }
    if (!gone && !b.ghost && solidAt(b.x / TS | 0, (b.y + 14) / TS | 0)) {
      gone = true; if (b.kind !== 'pellet') SFX.thunk();
      const tx = b.x / TS | 0, ty = (b.y + 14) / TS | 0; if ('ock'.includes(at(tx, ty))) hitProp(tx, ty);
      if (b.blast) explodeAt(b.x - b.vx * .03, b.y + 12 - b.vy * .03, 24 + 8 * b.blast, b.dmg * .5 * b.blast, { quiet: b.kind === 'pellet' });
    }
    if (b.life <= 0 || b.x < 0 || b.y < 0 || b.x > MW * TS || b.y > MH * TS) gone = true;
    if (gone) bolts.splice(i, 1);
  }
  for (let i = shocks.length - 1; i >= 0; i--) { shocks[i].t += dt; if (shocks[i].t > .25) shocks.splice(i, 1); }
};
function drawShots() {
  for (const b of bolts) {
    if (b.kind === 'bolt') { g.strokeStyle = b.fire ? '#ff9a4d' : '#c8a070'; g.lineWidth = 2; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * .025, b.y - b.vy * .025); g.stroke(); g.fillStyle = b.ghost ? '#d8c0ff' : '#e8eef8'; g.fillRect(b.x - 1, b.y - 1, 2, 2); }
    else if (b.kind === 'pellet') { g.fillStyle = b.fire ? '#ff9a4d' : '#ffe29a'; g.fillRect(b.x - 1.5, b.y - 1.5, 3, 3); }
    else if (b.kind === 'orb') { g.fillStyle = 'rgba(127,230,255,.35)'; g.beginPath(); g.arc(b.x - b.vx * .02, b.y - b.vy * .02, 4, 0, 7); g.fill(); g.fillStyle = '#7fe6ff'; g.beginPath(); g.arc(b.x, b.y, 4, 0, 7); g.fill(); g.fillStyle = '#e8fbff'; g.fillRect(b.x - 1, b.y - 1, 2, 2); }
    else if (b.kind === 'slash') { const a = Math.atan2(b.vy, b.vx); g.strokeStyle = `rgba(216,200,255,${Math.min(1, b.life * 4)})`; g.lineWidth = 3; g.beginPath(); g.arc(b.x - Math.cos(a) * 10, b.y - Math.sin(a) * 10, 12, a - 1.1, a + 1.1); g.stroke(); }
  }
}

// ================= 使い魔（Q） =================
function famHit(n) {
  const t = S.eq.fam || 'bird', big = ['boss', 'pboss', 'tboss', 'valve'].includes(n.kind) || (FOES[n.kind] && FOES[n.kind].mid);
  bird.cd = FAM_CD[t];
  if (t === 'bird') { n.stun = Math.max(n.stun || 0, big ? 1.2 : n.kind === 'war' ? 2.6 : 3); SFX.wind(); sparks(n.x, bird.y, '#ffd27a', 6); if (n.kind === 'war' || n.kind === 'boss') { n.st = n.st === 'sleep' ? n.st : 'stun'; } }
  else if (t === 'bat') { // 超音波：まわりの敵をまとめて
    const h = enemyHitbox(n); for (let k = 0; k < 3; k++) rings.push({ x: h.x, y: h.y + 10, r: 22 + k * 16, t: -k * .06, dur: .3, wave: true });
    tone(3200, 2400, .25, 'sine', .04); for (const m of enemies) { if (m.hp <= 0 || m.st === 'sleep') continue; const q = enemyHitbox(m); if (Math.hypot(q.x - h.x, q.y - h.y) < 60) { damage(m, 4, h.x, h.y, 'melee'); if (!big && !(FOES[m.kind] && FOES[m.kind].mid)) m.stun = Math.max(m.stun || 0, .25); } }
  } else if (t === 'beetle') { // 体当たり
    damage(n, 8, bird.x, bird.y - 30, 'heavy'); shake = Math.max(shake, 4); SFX.stomp(); for (let k = 0; k < 12; k++) sparks(n.x, bird.y, '#8ab06a', 1);
  } else if (t === 'wyvern') { // 炎
    const h = enemyHitbox(n); damage(n, 3, bird.x, bird.y, 'fire'); for (let k = 0; k < 6; k++) flame(h.x + (Math.random() - .5) * 40, h.y + 12 + (Math.random() - .5) * 24, 2); noise(.4, .05, 900);
  }
}
const _drawBird = drawBird;
drawBird = function () {
  const t = S.eq.fam || 'bird';
  if (t === 'bird' || bird.st === 'broken' || bird.st === 'wind') return _drawBird();
  g.save(); if (bird.cd > 0 && bird.st === 'shoulder') g.globalAlpha = .55;
  const flap = ['fly', 'back', 'hop', 'pull'].includes(bird.st) ? Math.sin(bird.t * 30) : 0, y = bird.y - 12 + flap;
  if (t === 'beetle' && bird.st === 'pull') g.translate((Math.random() - .5) * 3, 0);
  glyph(g, 'f:' + t, bird.x - 8, y);
  if (t === 'wyvern' && bird.st === 'pull') { for (let k = 0; k < 3; k++) parts.push({ x: bird.x + 4, y: bird.y - 4, vx: (Math.random() - .5) * 40, vy: 30 + Math.random() * 30, life: .3, col: k % 2 ? '#ffd166' : '#ff8a3d', g: 0 }); }
  g.restore();
};
// 修理した機械鳥を、使い魔の持ち物に入れる
const _repairBird = repairBird;
repairBird = function () { _repairBird(); addFam('bird', true); S.eq.fam = 'bird'; };
function setFam(t) {
  if (bird.st === 'broken' && t !== 'bird') { bird.st = 'shoulder'; bird.x = girl.x; bird.y = girl.y - 34; }
  S.eq.fam = t; bird.cd = 0;
}

// ================= ドロップ =================
function lootMats(n, count, spread = 14) {
  for (let k = 0; k < count; k++) { const r = Math.random(), m = r < .36 ? 'gear' : r < .66 ? 'nail' : r < .86 ? 'wood' : 'powder'; drop(m, n.x + (Math.random() - .5) * spread * 2, n.y + 4 + (Math.random() - .5) * spread, 1); }
}
const LOOT = { rat: [3, .01, 0], war: [6, .06, .02], machine: [8, .15, .03], pump: [5, .05, .01], keeper: [6, .08, .03], valve: [3, 0, 0] };
// 回復のパンが落ちる確率
const BREAD = { rat: .1, war: .25, machine: .4, pump: .2, keeper: .25, bat: .12, beetle: .15, wyvern: .2, spider: .1, brute: .35 };
const _defeat = defeat;
defeat = function (n) {
  _defeat(n);
  if (Math.random() < (BREAD[n.kind] || 0)) drop('bread', n.x - 6, n.y + 10, 1);
  if (FOES[n.kind] && FOES[n.kind].mid) for (let k = 0; k < 3; k++) drop('bread', n.x - 30 + k * 30, n.y + 40, 1);
  if (['boss', 'pboss', 'tboss'].includes(n.kind)) for (let k = 0; k < 3; k++) drop('bread', n.x - 30 + k * 30, n.y + 80, 1);
  const L = LOOT[n.kind]; if (L) { lootMats(n, L[0]); if (Math.random() < L[1]) drop(rollCard().replace(/^/, ''), n.x, n.y + 14, 1); if (Math.random() < L[2]) drop(rollWeapon(), n.x - 10, n.y + 16, 1); }
  if (['boss', 'pboss', 'tboss'].includes(n.kind)) { const o = { x: n.x, y: n.y + 46 }; lootMats(o, 10, 30); drop(rollCard(), n.x - 40, n.y + 50, 1); drop(rollCard(), n.x + 40, n.y + 50, 1); drop('goldgear', n.x - 20, n.y + 64, 2); drop('core', n.x + 20, n.y + 64, 2); }
};
const _collect = collect;
collect = function (p) {
  if (/^w:/.test(p.kind)) return addWeapon(p.kind.slice(2));
  if (/^c:/.test(p.kind)) return addCard(p.kind.slice(2));
  if (/^f:/.test(p.kind)) return addFam(p.kind.slice(2));
  if (p.kind === 'card') return addCard(rollCard().slice(2));
  return _collect(p);
};
// 古い品の置き場所を、新しい品に置き換える
for (const [k, v] of Object.entries({ '15,4': 'card', '22,14': 'w:bomb', '34,4': 'w:dagger', '17,22': 'card', '17,13': 'goldgear', '54,2': 'card', '50,22': 'goldgear' })) FIXED_LOOT[k] = v;

// ================= 休むと雑魚が戻る（素材を稼げる） =================
const NO_RESPAWN = ['boss', 'pboss', 'valve', 'tboss', 'cboss'];
function snapshotSpawns() {
  S.tplStage = STAGE; S.tpl = [];
  enemies.forEach((n, i) => { if (n.hp <= 0 || NO_RESPAWN.includes(n.kind) || (FOES[n.kind] && FOES[n.kind].mid)) return; n.sid = n.sid || 's' + STAGE + '_' + i; S.tpl.push({ sid: n.sid, d: JSON.stringify(n) }); });
}
// 倒した雑魚は、しばらくすると元の場所に戻ってくる。ただし少女から離れている（画面の外の）ときだけ
const RESPAWN_T = 35, RESPAWN_D = 420;
function trickleRespawn() {
  if (!S.tpl) return; S.deadAt = S.deadAt || {};
  for (const t of S.tpl) {
    if (enemies.some(e => e.sid === t.sid && e.hp > 0)) { delete S.deadAt[t.sid]; continue; }
    if (S.deadAt[t.sid] === undefined) { S.deadAt[t.sid] = S.playT; continue; }
    if (S.playT - S.deadAt[t.sid] < RESPAWN_T) continue;
    const n = JSON.parse(t.d); if (Math.hypot(n.x - girl.x, n.y - girl.y) < RESPAWN_D) continue;
    for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].sid === t.sid) enemies.splice(i, 1);
    n.t = 0; enemies.push(n); delete S.deadAt[t.sid];
  }
}
function respawnMobs() {
  if (!S.tpl) return;
  for (const t of S.tpl) { if (enemies.some(e => e.sid === t.sid && e.hp > 0)) continue; for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].sid === t.sid) enemies.splice(i, 1); const n = JSON.parse(t.d); n.t = 0; enemies.push(n); }
}

// ================= 毎フレーム =================
function arsenalUpdate(dt, FZ) {
  if (S.tplStage !== STAGE && mode === 'play') snapshotSpawns();
  for (const n of enemies) { if (n.ox !== undefined && dt > 0) { n.evx = n.evx * .7 + (n.x - n.ox) / dt * .3; n.evy = n.evy * .7 + (n.y - n.oy) / dt * .3; } else { n.evx = 0; n.evy = 0; } n.ox = n.x; n.oy = n.y; }
  if (FZ) return;
  S.rsT = (S.rsT || 0) - dt; if (S.rsT <= 0) { S.rsT = 1; if (mode === 'play') trickleRespawn(); }
  girl.cdR = Math.max(0, girl.cdR - dt); girl.cdL = Math.max(0, girl.cdL - dt);
  if (S.noAmmo) { S.noAmmo.t -= dt; if (S.noAmmo.t <= 0) S.noAmmo = null; }
  for (let i = volleys.length - 1; i >= 0; i--) { volleys[i].t -= dt; if (volleys[i].t <= 0) { if (mode === 'play') emit(volleys[i].w, volleys[i].dir, volleys[i].mul); volleys.splice(i, 1); } }
  for (let i = beams.length - 1; i >= 0; i--) { beams[i].t += dt; if (beams[i].t > .16) beams.splice(i, 1); }
  for (let i = flames.length - 1; i >= 0; i--) {
    const f = flames[i]; f.t += dt; f.tick -= dt;
    if (Math.random() < .5) parts.push({ x: f.x + (Math.random() - .5) * f.r, y: f.y - 4 + (Math.random() - .5) * f.r * .5, vx: 0, vy: -24 - Math.random() * 20, life: .35, col: Math.random() < .5 ? '#ff8a3d' : '#ffd166', g: -20 });
    if (f.tick <= 0) { f.tick = .35; for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const h = enemyHitbox(n); if (Math.hypot(h.x - f.x, (h.y + 12 - f.y) / .7) < f.r + h.r * .5) damage(n, f.dmg, f.x, f.y, 'fire'); } }
    if (f.t > f.life) flames.splice(i, 1);
  }
  if (window.foesUpdate) foesUpdate(dt);
}
function extraObjs(objs) { if (window.foesObjs) foesObjs(objs); }
function extraLights(L) { for (const f of flames) L.push({ x: f.x, y: f.y - 6, r: 18 }); for (const b of beams) L.push({ x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, r: 60 }); if (window.foesLights) foesLights(L); }
function extraGlow(G) { for (const f of flames) G.push({ x: f.x, y: f.y - 6, r: 22, c: 'rgba(255,120,40,.25)' }); }
function extraGlowDraw() {
  for (const b of beams) { const a = 1 - b.t / .16; g.strokeStyle = `rgba(255,80,80,${a})`; g.lineWidth = 6 * a + 1; g.beginPath(); g.moveTo(b.x0, b.y0); g.lineTo(b.x1, b.y1); g.stroke(); g.strokeStyle = `rgba(255,230,230,${a})`; g.lineWidth = 2; g.beginPath(); g.moveTo(b.x0, b.y0); g.lineTo(b.x1, b.y1); g.stroke(); }
  for (const f of flames) { const a = Math.min(1, (f.life - f.t) * 2); const r = g.createRadialGradient(f.x, f.y - 4, 0, f.x, f.y - 4, f.r + 6); r.addColorStop(0, `rgba(255,140,50,${.45 * a})`); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(f.x - f.r - 6, f.y - f.r - 10, (f.r + 6) * 2, (f.r + 6) * 2); }
  for (const b of bolts) if (b.kind === 'orb') { const r = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, 14); r.addColorStop(0, 'rgba(127,230,255,.5)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(b.x - 14, b.y - 14, 28, 28); }
  if (window.foesGlowDraw) foesGlowDraw();
}

// ================= 作業台・装備の画面 =================
let held = null; S.atBench = false;
workbench = function () {
  rest('bench'); S.atBench = true;
  if (S.frame && S.spring && !owns('crossbow')) { S.frame = false; S.spring = false; addWeapon('crossbow'); S.crossbow = true; }
  openEquip(true);
};
function openEquip(bench) { S.atBench = !!bench; mode = 'craft'; craftSel = 0; held = null; }
function closeEquip() { if (held) { S.inv.cards.push(held); held = null; } mode = 'play'; S.atBench = false; }
const hpCost = lv => ({ gear: 3 + 2 * lv, nail: 2 + lv });
const spdCost = lv => ({ wood: 2 + lv, gear: 2 + lv });
const powCost = lv => Object.assign({ gear: 3 + 2 * lv, nail: 1 + lv }, lv % 4 === 3 ? { goldgear: 1 } : {});
function equipGun(i) {
  if (S.eq.right === i) { S.eq.right = -1; if (S.eq.left < 0) S.eq.left = i; return; }
  if (S.eq.left === i) { S.eq.left = -1; return; }
  if (S.eq.right < 0) S.eq.right = i; else if (S.eq.left < 0) S.eq.left = i; else S.eq.right = i;
}
function drawCostList(c, x, y) {
  let xx = x; for (const [k, n] of Object.entries(c)) { icon(k, xx, y); digitsC(n, xx + 17, y + 9, matN(k) >= n ? '#9fe08a' : '#e07a6a'); xx += 17 + String(n).length * 5 + 6; }
}
drawCraft = function () {
  g.fillStyle = 'rgba(4,4,10,.72)'; g.fillRect(0, 0, VW, VH);
  const X0 = 8, Y0 = 26, W = VW - 16, H = VH - 34;
  g.fillStyle = '#1a1520'; g.fillRect(X0, Y0, W, H); g.strokeStyle = '#a8752e'; g.lineWidth = 2; g.strokeRect(X0 + 1, Y0 + 1, W - 2, H - 2);
  // 持っている素材（上）
  g.fillStyle = '#0a0810'; g.fillRect(0, 0, VW, 25);
  let mx = X0 + 6; for (const m of MATS) { icon(m, mx, 6); digitsC(matN(m), mx + 18, 15, '#ffe29a'); mx += 44; }
  // 閉じる：Q（ブラウザの Esc は使わない）。右上の×を押しても閉じる
  g.fillStyle = '#2a2230'; g.fillRect(VW - 52, 3, 48, 20); g.strokeStyle = '#a8752e'; g.strokeRect(VW - 51.5, 3.5, 47, 19); g.strokeStyle = '#efe6d2'; g.lineWidth = 2; g.beginPath(); g.moveTo(VW - 46, 8); g.lineTo(VW - 36, 18); g.moveTo(VW - 36, 8); g.lineTo(VW - 46, 18); g.stroke(); keycap(VW - 30, 5, 'Q');
  const cells = [];
  const sel = i => i === craftSel;
  const box = (x, y, w, h, on, tint) => { g.fillStyle = tint || 'rgba(255,255,255,.05)'; g.fillRect(x, y, w, h); g.strokeStyle = on ? '#ffd27a' : 'rgba(255,255,255,.12)'; g.lineWidth = on ? 2 : 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1); };
  // ---- 左：装備中の4枠 ----
  const SL = [['melee', 'Z'], ['right', 'X'], ['left', 'C'], ['fam', 'Q']];
  SL.forEach(([slot, key], r) => {
    const y = Y0 + 10 + r * 54, x = X0 + 30;
    keycap(X0 + 8, y + 12, key);
    const ci = cells.length, w = slot === 'fam' ? null : wOf(slot);
    cells.push({ x, y, w: 40, h: 40, act: () => { if (slot === 'right' || slot === 'left') S.eq[slot] = -1; } });
    box(x, y, 40, 40, sel(ci), 'rgba(255,210,122,.08)');
    if (slot === 'fam') { if (S.eq.fam && S.inv.fams.includes(S.eq.fam)) glyph(g, 'f:' + S.eq.fam, x + 4, y + 4, 2); }
    else if (w) { g.save(); g.translate(x + 4, y + 4); g.scale(2, 2); icon(w.id, 0, 0); g.restore(); if (w.lv) { g.fillStyle = '#9fe08a'; g.fillRect(x + 30, y + 4, 5, 1); g.fillRect(x + 32, y + 2, 1, 5); digitsC(w.lv, x + 30, y + 12, '#9fe08a'); } }
    if (w) for (let k = 0; k < 2; k++) {
      const cx = x + 48 + k * 30, ci2 = cells.length, c = w.ench[k];
      cells.push({ x: cx, y: y + 2, w: 26, h: 36, act: () => { const old = w.ench[k]; w.ench[k] = held; held = old; SFX.pick(); } });
      box(cx, y + 2, 26, 36, sel(ci2), 'rgba(0,0,0,.3)'); if (c) drawCard(g, c, cx + 1, y + 4, 1); else { g.strokeStyle = 'rgba(255,255,255,.15)'; g.setLineDash([2, 2]); g.strokeRect(cx + 4.5, y + 6.5, 17, 27); g.setLineDash([]); }
    }
    if (w && WEAPONS[w.id].cost) { const cx = x + 112; g.fillStyle = '#9a93b3'; g.fillRect(cx, y + 18, 3, 3); drawCostList(WEAPONS[w.id].cost, cx + 6, y + 12); }
  });
  // ---- 右：持ち物 ----
  const RX = X0 + 222;
  g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(RX - 6, Y0 + 6, W - 222, 206);
  S.inv.w.forEach((w, i) => {
    const x = RX + (i % 10) * 38, y = Y0 + 10 + (i / 10 | 0) * 38, ci = cells.length;
    cells.push({ x, y, w: 34, h: 34, act: () => { if (WEAPONS[w.id].t === 'melee') S.eq.melee = i; else equipGun(i); SFX.pick(); } });
    box(x, y, 34, 34, sel(ci)); g.save(); g.translate(x + 1, y + 1); g.scale(2, 2); icon(w.id, 0, 0); g.restore();
    const mark = S.eq.melee === i ? 'Z' : S.eq.right === i ? 'X' : S.eq.left === i ? 'C' : null; if (mark) { g.fillStyle = '#efe6d2'; g.fillRect(x + 23, y + 1, 10, 10); g.fillStyle = '#2a2230'; g.font = 'bold 9px monospace'; g.textAlign = 'center'; g.fillText(mark, x + 28, y + 9); g.textAlign = 'start'; }
    if (w.lv) digitsC(w.lv, x + 3, y + 30, '#9fe08a');
    w.ench.forEach((c, k) => { if (c) { g.fillStyle = CARD_COL[c]; g.fillRect(x + 26 + 0, y + 20 + k * 6, 5, 5); } });
  });
  const cy0 = Y0 + 10 + Math.max(1, Math.ceil(S.inv.w.length / 10)) * 38 + 4;
  S.inv.cards.forEach((c, i) => {
    const x = RX + (i % 14) * 27, y = cy0 + (i / 14 | 0) * 38, ci = cells.length;
    cells.push({ x, y, w: 25, h: 34, act: () => { S.inv.cards.splice(i, 1); if (held) S.inv.cards.push(held); held = c; SFX.pick(); } });
    box(x, y, 25, 34, sel(ci), 'rgba(0,0,0,.25)'); drawCard(g, c, x + 1, y + 1, 1);
  });
  const fy = cy0 + Math.max(1, Math.ceil(S.inv.cards.length / 14)) * 38 + 4;
  S.inv.fams.forEach((t, i) => {
    const x = RX + i * 38, y = fy, ci = cells.length;
    cells.push({ x, y, w: 34, h: 34, act: () => { setFam(t); SFX.flap(); } });
    box(x, y, 34, 34, sel(ci), S.eq.fam === t ? 'rgba(255,210,122,.15)' : null); glyph(g, 'f:' + t, x + 1, y + 1, 2);
  });
  // ---- 下：作業台での強化（上限なし） ----
  const GY = Y0 + 226, bench = S.atBench;
  g.fillStyle = bench ? 'rgba(255,210,122,.07)' : 'rgba(255,255,255,.03)'; g.fillRect(X0 + 6, GY - 4, W - 12, 102);
  g.drawImage(IMG.props2, 0, 0, 32, 32, X0 + 10, GY + 20, 32, 32); if (!bench) { g.strokeStyle = '#c0392b'; g.lineWidth = 2; g.beginPath(); g.moveTo(X0 + 12, GY + 50); g.lineTo(X0 + 40, GY + 22); g.stroke(); }
  const G = [
    { ic: 'lamp_on', lv: S.grow.hp, cost: hpCost(S.grow.hp), buy: () => { S.grow.hp++; girl.maxHp = maxHp(); girl.hp = girl.maxHp; } },
    { ic: 'boot', lv: S.grow.spd, cost: spdCost(S.grow.spd), buy: () => { S.grow.spd++; } },
    ...['melee', 'right', 'left'].map(s => wOf(s)).filter(Boolean).map(w => ({ ic: w.id, lv: w.lv, cost: powCost(w.lv), buy: () => { w.lv++; } })),
  ];
  G.forEach((o, i) => {
    const x = X0 + 50 + i * 114, y = GY, ci = cells.length;
    cells.push({ x, y, w: 108, h: 92, act: () => { if (!bench) { SFX.clank(); return; } if (!pay(o.cost)) { SFX.clank(); return; } o.buy(); SFX.craft(); shake = 2; burst(girl.x, girl.y - 30, '#9fe08a', 20); } });
    box(x, y, 108, 92, sel(ci), bench ? null : 'rgba(0,0,0,.35)');
    g.globalAlpha = bench ? 1 : .45;
    g.save(); g.translate(x + 6, y + 8); g.scale(2, 2); icon(o.ic, 0, 0); g.restore();
    g.fillStyle = '#9fe08a'; g.fillRect(x + 44, y + 18, 7, 2); g.fillRect(x + 46.5, y + 15.5, 2, 7); digitsC(o.lv, x + 56, y + 20, '#ffe29a');
    const ents = Object.entries(o.cost); ents.forEach(([k, n], j) => { icon(k, x + 6 + (j % 2) * 50, y + 48 + (j >> 1) * 20); digitsC(n, x + 24 + (j % 2) * 50, y + 57 + (j >> 1) * 20, matN(k) >= n ? '#9fe08a' : '#e07a6a'); });
    g.globalAlpha = 1;
  });
  craftCells = cells;
  if (craftSel >= cells.length) craftSel = cells.length - 1;
  const c = cells[craftSel]; if (c) { keycap(c.x + c.w - 12, c.y + c.h - 12, 'E'); if (held) drawCard(g, held, c.x + c.w - 10, c.y - 18, .8); }
};
craftKey = function (k) {
  const cur = craftCells[craftSel];
  const mv = (dx, dy) => { if (!cur) return; const cx = cur.x + cur.w / 2, cy = cur.y + cur.h / 2; let best = -1, bd = 1e9; craftCells.forEach((c, i) => { if (i === craftSel) return; const ex = c.x + c.w / 2 - cx, ey = c.y + c.h / 2 - cy; if (dx && Math.sign(ex) !== dx) return; if (dy && Math.sign(ey) !== dy) return; if (dx && Math.abs(ex) < 4) return; if (dy && Math.abs(ey) < 4) return; const d = dx ? Math.abs(ex) + Math.abs(ey) * 2.5 : Math.abs(ey) + Math.abs(ex) * 1.2; if (d < bd) { bd = d; best = i; } }); if (best >= 0) craftSel = best; };
  if (k === 'arrowleft' || k === 'a') mv(-1, 0); else if (k === 'arrowright' || k === 'd') mv(1, 0);
  else if (k === 'arrowup' || k === 'w') mv(0, -1); else if (k === 'arrowdown' || k === 's') mv(0, 1);
  else if (k === 'e' || k === ' ' || k === 'enter') { if (cur) cur.act(); }
  else if (['escape', 'q', 'i', 'tab', 'x', 'c'].includes(k)) closeEquip();
};

// ================= 画面の下の表示 =================
drawHUD = function () {
  g.fillStyle = 'rgba(216,208,230,.35)'; g.font = '8px monospace'; g.textAlign = 'right'; g.fillText('v10.4', VW - 4, 34); if (S.debug) { g.fillStyle = '#ff6a6a'; g.fillText('DEBUG', VW - 32, 34); } g.textAlign = 'start';
  if (!window.TOUCH && mode === 'play') drawMenuButton();
  const per = Math.min(18, Math.floor((VW - 120) / Math.max(1, girl.maxHp)));
  for (let k = 0; k < girl.maxHp; k++) icon(k < girl.hp ? 'lamp_on' : 'lamp_off', 8 + k * per, 8);
  // 4つの枠
  let hx = 6; const hy = VH - 38;
  const famOk = bird.st !== 'broken' && bird.st !== 'wind' && S.inv.fams.includes(S.eq.fam);
  for (const [slot, key] of [['melee', 'Z'], ['right', 'X'], ['left', 'C'], ['fam', 'Q']]) {
    const w = slot === 'fam' ? null : wOf(slot), ok = slot === 'fam' ? famOk : !!w, sw = 44;
    g.fillStyle = 'rgba(10,10,18,.9)'; g.fillRect(hx, hy, sw, 32); g.strokeStyle = ok ? 'rgba(255,210,122,.35)' : 'rgba(255,255,255,.08)'; g.lineWidth = 1; g.strokeRect(hx + .5, hy + .5, sw - 1, 31);
    if (slot === 'fam') { if (famOk) glyph(g, 'f:' + S.eq.fam, hx + 6, hy + 8); if (famOk && bird.cd > 0) { g.fillStyle = 'rgba(10,10,18,.65)'; g.fillRect(hx + 1, hy + 1, sw - 2, 30 * Math.min(1, bird.cd / FAM_CD[S.eq.fam])); } }
    else if (w) {
      const cost = WEAPONS[w.id].cost, shots = cost ? Math.min(99, Math.min(...Object.entries(cost).map(([k, n]) => Math.floor(matN(k) / n))) * (WEAPONS[w.id].per || 1) + (w.left || 0)) : -1;
      icon(w.id, hx + 4, hy + 8, shots === 0 ? .4 : 1);
      if (shots >= 0) digitsC(shots, hx + 22, hy + 16, shots === 0 ? '#e07a6a' : '#ffe29a');
      w.ench.forEach((c, k) => { if (c) { g.fillStyle = CARD_COL[c]; g.fillRect(hx + sw - 8, hy + 3 + k * 7, 5, 6); } });
      if (w.lv) digitsC(w.lv, hx + 22, hy + 27, '#9fe08a');
      const cd = slot === 'right' ? girl.cdR : slot === 'left' ? girl.cdL : girl.atkCd, cdMax = WEAPONS[w.id].cd;
      if (cd > 0) { g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(hx + 1, hy + 30, (sw - 2) * Math.min(1, cd / cdMax), 1); }
      if (S.noAmmo && S.noAmmo.slot === slot) { g.strokeStyle = '#e07a6a'; g.lineWidth = 2; g.strokeRect(hx + 1, hy + 1, sw - 2, 30); }
    }
    keycap(hx - 3, hy - 10, key, ok ? 1 : .5);
    hx += sw + 8;
  }
  // 素材と大事な品（右下）
  let rx = VW - 6; const ry = VH - 22;
  const box = (draw) => { rx -= 22; g.fillStyle = 'rgba(10,10,18,.85)'; g.fillRect(rx, ry - 2, 20, 20); draw(rx + 2, ry); };
  const mat = (name, n) => { const sw = 18 + String(n).length * 5 + 4; rx -= sw + 2; g.fillStyle = 'rgba(10,10,18,.85)'; g.fillRect(rx, ry - 2, sw, 20); icon(name, rx + 2, ry); digitsC(n, rx + 19, ry + 9, '#ffe29a'); };
  if (S.windKey) box((x, y) => icon('windkey', x, y));
  if (S.crank) box((x, y) => drawCrank(x + 8, y + 9, .7));
  if (S.spring) box((x, y) => icon('spring', x, y)); if (S.frame) box((x, y) => icon('frame', x, y));
  if (S.hasKey) box((x, y) => g.drawImage(IMG.icons, 16, 0, 16, 16, x, y, 16, 16));
  if (girl.hasGear) box((x, y) => g.drawImage(IMG.icons, 0, 0, 16, 16, x, y, 16, 16));
  for (const m of ['core', 'goldgear', 'powder', 'wood', 'nail', 'gear']) if (matN(m)) mat(m, matN(m));
  // 手に入れた品の知らせ
  if (mode !== 'craft') S.notes.slice(0, 3).forEach((n, i) => { n.t += 1 / 60; const a = Math.min(1, n.t * 4, (3 - n.t) * 2); if (a <= 0) return; const x = VW - 44, y = 40 + i * 40; g.globalAlpha = a; g.fillStyle = 'rgba(26,21,32,.9)'; g.fillRect(x, y, 36, 36); g.strokeStyle = '#ffd27a'; g.strokeRect(x + .5, y + .5, 35, 35); if (/^c:/.test(n.icon)) drawCard(g, n.icon.slice(2), x + 7, y + 2, 1); else glyph(g, n.icon, x + 2, y + 2, 2); g.globalAlpha = 1; });
  S.notes = S.notes.filter(n => n.t < 3);
  if (HOOK.hud) HOOK.hud();
  // ボスと中ボスの体力
  const b = enemies.find(n => n.kind === 'boss');
  if (b && S.bossLock && b.st !== 'dying') bossBarDraw(b.hp / b.maxHp, '#8e2233');
  const m = enemies.find(n => FOES[n.kind] && FOES[n.kind].mid && n.st !== 'sleep' && n.hp > 0);
  if (m) bossBarDraw(m.hp / m.maxHp, '#b8742e', 24);
};
// 持ち物（装備）画面を開くボタン：右上。クリックか I キー
const MENU_BTN = { x: VW - 58, y: 3, w: 54, h: 22 };
function drawMenuButton() {
  const b = MENU_BTN; g.fillStyle = 'rgba(26,21,32,.9)'; g.fillRect(b.x, b.y, b.w, b.h); g.strokeStyle = 'rgba(255,210,122,.6)'; g.lineWidth = 1; g.strokeRect(b.x + .5, b.y + .5, b.w - 1, b.h - 1);
  // かばんの絵
  const x = b.x + 5, y = b.y + 4; g.fillStyle = '#7c5232'; g.fillRect(x, y + 4, 16, 11); g.fillStyle = '#5a3a22'; g.fillRect(x, y + 4, 16, 5); g.fillStyle = '#a8752e'; g.fillRect(x + 7, y + 7, 3, 3); g.strokeStyle = '#5a3a22'; g.lineWidth = 2; g.beginPath(); g.arc(x + 8, y + 4, 5, Math.PI, 0); g.stroke();
  keycap(b.x + 30, b.y + 3, 'I');
}
function bossBarDraw(f, col, y = 10) { g.fillStyle = 'rgba(10,10,18,.75)'; g.fillRect(VW / 2 - 102, y, 204, 8); g.fillStyle = col; g.fillRect(VW / 2 - 100, y + 2, 200 * Math.max(0, f), 4); g.fillStyle = '#e8b85a'; g.fillRect(VW / 2 - 104, y - 1, 3, 10); g.fillRect(VW / 2 + 101, y - 1, 3, 10); }

// ================= デバッグ =================
applyDebug = function () {
  for (const id of Object.keys(WEAPONS)) if (!owns(id)) addWeapon(id, true);
  S.inv.w.forEach(w => w.lv = Math.max(w.lv, 3));
  for (const t of CARD_T) for (let k = 0; k < 2; k++) addCard(t, true);
  for (const t of FAM_T) addFam(t, true);
  S.grow.hp = Math.max(S.grow.hp, 9); S.grow.spd = Math.max(S.grow.spd, 2);
  for (const m of MATS) { if (m === 'gear') S.gears = Math.max(S.gears, 99); else S.mats[m] = Math.max(S.mats[m] || 0, m === 'goldgear' || m === 'core' ? 20 : 99); }
  S.crossbow = true; S.bombs = true;
  if (bird.st === 'broken' || bird.st === 'wind') { bird.st = 'shoulder'; bird.cd = 0; }
  girl.maxHp = maxHp(); girl.hp = girl.maxHp;
};
see = function (kind) { S.seen[kind] = 1; };

// 与えたダメージを数字で出す（強化の効き目が見えるように）
const pops = [];
const _damage = damage;
damage = function (n, amt, fx, fy, kind) {
  const before = n.hp; _damage(n, amt, fx, fy, kind);
  const dealt = before - Math.max(n.hp, before - 999); if (!(dealt > 0) || !(before > 0)) return;
  const h = enemyHitbox(n), v = Math.max(1, Math.round(dealt));
  const near = pops.find(p => p.n === n && p.t < .12 && kind === 'fire'); if (near) { near.v += v; return; }
  pops.push({ n, x: h.x + (Math.random() - .5) * 8, y: h.y - h.r - 4, v, t: 0, col: kind === 'fire' ? '#ffb060' : dealt < amt * .8 ? '#9aa4b8' : '#ffffff' });
  if (pops.length > 40) pops.shift();
};
const _arsenalUpdate = arsenalUpdate;
arsenalUpdate = function (dt, FZ) { _arsenalUpdate(dt, FZ); for (let i = pops.length - 1; i >= 0; i--) { pops[i].t += dt; pops[i].y -= 22 * dt; if (pops[i].t > .7) pops.splice(i, 1); } };
const _extraGlowDraw = extraGlowDraw;
extraGlowDraw = function () {
  _extraGlowDraw();
  g.save(); g.globalCompositeOperation = 'source-over';
  for (const p of pops) { g.globalAlpha = Math.min(1, (0.7 - p.t) * 4); const s = String(p.v), w = s.length * 5 + 2; g.fillStyle = 'rgba(10,10,18,.7)'; g.fillRect(p.x - w / 2, p.y - 6, w, 8); digitsC(p.v, p.x - w / 2 + 1, p.y, p.col); }
  g.restore();
};

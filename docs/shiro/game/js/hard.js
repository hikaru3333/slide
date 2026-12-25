// 夜明けの城 — 4面からの難しさ：敵の速さ・数・強い個体
// 体力と一撃の重さの上乗せは arsenal.js の HARD と DMGMUL
'use strict';
// 動きの速さ：面が進むほど、敵も敵の弾も少しずつ速くなる（少女の足も強化で速くなるため）。ボスはひかえめ
const hardK = () => Math.max(0, STAGE - 3), tempo = n => n.elite === 'fast' ? (1 + .02 * hardK()) * 1.3 : isBig(n) || n.bossPart ? 1 + .008 * hardK() : 1 + .02 * hardK();
{ const u = updateEnemy; const CC = ['stun', 'frozen', 'conf', 'chill', 'web'], b0 = [0, 0, 0, 0, 0];
  updateEnemy = function (n, dt) {
    if (STAGE < 4) return u(n, dt); const k = tempo(n), d = dt * k; for (let i = 0; i < 5; i++) b0[i] = n[CC[i]] || 0; const r = u(n, d);
    // 妨害の残り時間は、敵の速さに関わらず本当の秒数で減らす（持ち物画面の秒数と同じになる）
    for (let i = 0; i < 5; i++) { const v = n[CC[i]], w = b0[i] - v; if (v > 0 && w > 0 && w <= d * 1.5) n[CC[i]] = b0[i] - w / k; } return r; }; }
{ const s = fshot; fshot = function (x, y, vx, vy, o) { const k = STAGE >= 4 ? 1 + .018 * hardK() : 1; return s(x, y, vx * k, vy * k, o); }; }
// 数：ふつうの雑魚を1.2倍（4面）〜1.5倍（20面）に。強い個体：8%（4面）〜30%（20面）
//   fast 速い（青）　tough 硬い（金・はじかれない）　burst 倒すと少しして爆ぜる（赤）
const ELITE_COL = { fast: '#6ad0ff', tough: '#ffc84a', burst: '#ff6a3d' };
const STAY = ['sentry', 'pump', 'machine', 'cagebot', 'dynamo', 'mimic', 'vineflower', 'lampbot', 'eel', 'cannoncart', 'mirrorling', 'shade16', 'mannequin'];
const plainMob = n => n.hp > 0 && !isBig(n) && !n.bossPart && !n.minion && !n.unique && !n.twin && !n.wave && FOES[n.kind];
window.hardSpawn = () => {
  if (STAGE < 4) return; const M = enemies.filter(plainMob), add = .2 + .3 * (STAGE - 4) / 16, el = .08 + .22 * (STAGE - 4) / 16;
  let quota = Math.min(16, Math.round(M.length * add)); const pool = M.filter(n => !STAY.includes(n.kind) && n.st !== 'sleep').sort(() => Math.random() - .5);
  for (const n of pool) { if (quota <= 0) break; const c0 = at(n.x / TS | 0, n.y / TS | 0); for (let k = 0; k < 12; k++) { const a = Math.random() * 6.283, r = 40 + Math.random() * 60, x = n.x + Math.cos(a) * r, y = n.y + Math.sin(a) * r, tx = x / TS | 0, ty = y / TS | 0;
    if (at(tx, ty) !== c0 || solidAt(tx, ty) || solidAt((x - 12) / TS | 0, ty) || solidAt((x + 12) / TS | 0, ty) || solidAt(tx, (y + 8) / TS | 0) || !los(n.x, n.y - 12, x, y - 12)) continue;
    const m = JSON.parse(JSON.stringify(n)); m.x = m.hx = x; m.y = m.hy = y; delete m.sid; delete m.ox; delete m.oy; m.cd = 1 + Math.random(); enemies.push(m); quota--; break; } }
  for (const n of enemies) if (plainMob(n) && !n.elite && Math.random() < el) { n.elite = ['fast', 'tough', 'burst'][Math.random() * 3 | 0]; const k = n.elite === 'tough' ? 2.4 : 1.5; n.hp *= k; n.maxHp *= k; }
};
{ const d = damage; damage = function (n, a, x, y, k) { if (n.elite !== 'tough') return d(n, a, x, y, k); const vx = n.vx, vy = n.vy; d(n, a, x, y, k); n.vx = vx; n.vy = vy; }; }
// ごほうび（何度倒しても同じ確率）：青＝カード40%　金＝金の歯車60%と武器25%　赤＝素材がたくさんとカード20%
// 転がる樽がひいた個体だけは控えめ（放っておいて無限に稼げないように）
function eliteLoot(n) {
  const X = n.x, Y = n.y + 14; if (window.BARREL_KILL) { lootMats(n, 5); if (LKR(.08)) drop(rollCard(), X, Y, 1); return; }
  if (n.elite === 'fast') { lootMats(n, 5); if (LKR(.4)) drop(rollCard(), X, Y, 1); }
  else if (n.elite === 'tough') { lootMats(n, 5); if (LKR(.6)) drop('goldgear', X, Y, 1); if (LKR(.25)) drop(rollWeapon(), X + 12, Y + 2, 1); }
  else { lootMats(n, 14, 26); if (LKR(.2)) drop(rollCard(), X, Y, 1); }
  const c = ELITE_COL[n.elite]; for (let k = 0; k < 18; k++) sparks(n.x, n.y - 16, k % 3 ? c : '#ffffff', 1); rings.push({ x: n.x, y: n.y, r: 46, t: 0, dur: .4, wave: true }); tone(880, 1320, .18, 'triangle', .04); tone(1320, 1760, .22, 'triangle', .03, .1);
}
{ const f = defeat; defeat = function (n) { const r = f(n); if (n.elite && !n.eDone) { n.eDone = 1; eliteLoot(n); if (n.elite === 'burst') eruptAt([[n.x, n.y]], 46, .8, 1, '#ff8a3d'); } return r; }; }
// 見分け：足元の輪と、頭の上のしるし
{ const d = drawEnemy; drawEnemy = function (n) {
  if (!n.elite || n.hp <= 0 || n.x < cam.x - 60 || n.x > cam.x + VW + 60 || n.y < cam.y - 60 || n.y > cam.y + VH + 80) return d(n);
  const c = ELITE_COL[n.elite], h = enemyHitbox(n), p = .6 + .4 * Math.sin(time * 5 + n.hx); g.save(); g.globalAlpha = .35 + .35 * p; g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.ellipse(n.x, n.y, h.r + 7, (h.r + 7) * .42, 0, 0, 7); g.stroke(); g.globalAlpha = .16; g.fillStyle = c; g.fill(); g.restore();
  d(n); const X = Math.round(h.x), Y = Math.round(h.y - h.r - 13 + Math.sin(time * 3 + n.hx) * 1.5); g.fillStyle = '#17121c'; g.beginPath(); g.moveTo(X, Y - 6); g.lineTo(X + 6, Y); g.lineTo(X, Y + 6); g.lineTo(X - 6, Y); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(X, Y - 4); g.lineTo(X + 4, Y); g.lineTo(X, Y + 4); g.lineTo(X - 4, Y); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(X - 1, Y - 2, 1, 2); }; }
// ラスボス：カラクリ師の体力が尽きても、王の体が動くまでは倒れない。変身を飛ばして倒すこともできない
{ const f = defeat; defeat = function (n) { if (n.kind === 'tinkerer' && !hold20(n)) return; return f(n); }; }

// ---- 当たったときの一瞬の止め：画面の外の出来事では止めない。続けて当たっても 0.16 秒に一度まで（連射や大勢を巻き込んだとき、カクカクしない） ----
{ const d = damage; let last = -9, deep = 0; damage = function (n, a, x, y, k) { if (deep) return d(n, a, x, y, k); const h0 = Math.max(0, hitStop); deep = 1; try { d(n, a, x, y, k); } finally { deep = 0; } if (hitStop <= h0) return;
  if (n.x < cam.x - 30 || n.x > cam.x + VW + 30 || n.y < cam.y - 30 || n.y > cam.y + VH + 60 || (time >= last && time - last < .16)) hitStop = h0; else last = time; }; }

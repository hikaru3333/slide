'use strict';
// ================= 隠し部屋（全ステージに一つずつ） =================
// 壁の中に閉じた小部屋がある。仕掛けを解くと壁が崩れて入れるようになり、中の宝箱から武器かカードが一つ出る。
// 仕掛けは面ごとに三種類：
//   crack  … ひびの入った壁。爆発（爆弾・爆発する弾・ガスなど）で崩れる
//   lever  … 壁に隠れたレバー。近くで E で引く
//   emblem … 壁の紋章。叩くか撃つと光る。trio は三つを 8 秒のうちに全部光らせる
// 中身：武器かカードが半々。そのステージでふだん出る一番上より一つ上のランクが 20%、残りはふだんの一番上。
// 入るたびに閉じ直し、中身も引き直す（倒れても同じ挑戦のあいだは開いたまま）
const SECRET = {
  1: { room: [12, 18, 18, 22], door: [15, 18], fill: true, kind: 'lever', at: [[9, 12]] },
  2: { room: [33, 24, 39, 28], door: [36, 24], kind: 'crack' },
  3: { room: [32, 20, 38, 24], door: [35, 20], kind: 'trio', at: [[30, 14], [35, 14], [39, 14]] },
  4: { room: [60, 12, 66, 16], door: [63, 12], kind: 'lever', at: [[59, 1]] },
  5: { room: [46, 19, 52, 23], door: [49, 19], kind: 'crack' },
  6: { room: [34, 18, 40, 22], door: [40, 20], kind: 'crack' },
  7: { room: [41, 34, 47, 38], door: [44, 34], kind: 'emblem', at: [[39, 28]] },
  8: { room: [59, 19, 63, 23], door: [59, 21], kind: 'lever', at: [[50, 18]] },
  9: { room: [34, 12, 40, 16], door: [34, 14], kind: 'trio', at: [[23, 12], [26, 12], [30, 12]] },
  10: { room: [15, 12, 21, 16], door: [21, 14], kind: 'emblem', at: [[22, 3]] },
  11: { room: [47, 19, 53, 23], door: [50, 19], kind: 'lever', at: [[58, 6]] },
  12: { room: [41, 21, 47, 25], door: [44, 21], kind: 'emblem', at: [[33, 2]] },
  13: { room: [15, 23, 21, 27], door: [15, 25], kind: 'trio', at: [[4, 20], [10, 20], [13, 20]] },
  14: { room: [21, 19, 27, 23], door: [24, 19], kind: 'lever', at: [[13, 20]] },
  15: { room: [41, 25, 47, 29], door: [41, 27], kind: 'crack' },
  16: { room: [13, 34, 19, 38], door: [16, 34], kind: 'emblem', at: [[16, 22]] },
  17: { room: [8, 19, 14, 23], door: [11, 19], kind: 'trio', at: [[9, 30], [11, 30], [13, 30]] },
  18: { room: [49, 34, 55, 38], door: [55, 36], kind: 'crack' },
  19: { room: [46, 28, 52, 32], door: [46, 30], kind: 'lever', at: [[40, 26]] },
  20: { room: [49, 29, 55, 33], door: [49, 31], kind: 'trio', at: [[30, 44], [36, 44], [41, 44]] },
};
const SEC = { st: 0, map: null, open: false, got: false, lit: [], litT: 0, lever: false, openT: 0, lid: 0 };
const secD = () => SECRET[STAGE];
const secChest = D => [TC((D.room[0] + D.room[2]) / 2), TC((D.room[1] + D.room[3]) / 2) + 6];
function secReset() { SEC.st = STAGE; SEC.map = null; SEC.open = false; SEC.got = false; SEC.lit = []; SEC.litT = 0; SEC.lever = false; SEC.lid = 0; }
// 壁を作る（埋める）・部屋を掘る
function secCarve(D) {
  const [x0, y0, x1, y1] = D.room;
  if (D.fill && !SEC.open) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) MAP[y][x] = '#';
  if (SEC.open) { for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) MAP[y][x] = '.'; MAP[D.door[1]][D.door[0]] = '.'; }
  dirty = true; if (typeof REACH !== 'undefined') reachT = -1;
}
function secOpen() {
  const D = secD(); if (!D || SEC.open) return; SEC.open = true; SEC.openT = time; secCarve(D);
  const dx = TC(D.door[0]), dy = TC(D.door[1]);
  SFX.gate(); SFX.boom(); shake = 7; for (let k = 0; k < 30; k++) sparks(dx, dy, k % 2 ? '#8a7a6a' : '#c8b8a0', 1);
  for (let k = 0; k < 18; k++) parts.push({ x: dx + (Math.random() - .5) * 30, y: dy + (Math.random() - .5) * 20, vx: (Math.random() - .5) * 60, vy: -10 - Math.random() * 30, life: 1.2, col: 'rgba(160,150,140,.6)', g: 10, s: 3 });
  for (let k = 0; k < 4; k++) tone(392 * [1, 1.25, 1.5, 2][k], 392, .5, 'triangle', .05, .3 + k * .15);
}
// 中身：武器かカード。ふだん出る一番上より、さらに一つ上のランクが 20%、残りはふだんの一番上
function secRoll() {
  const top = Math.random() < .2;
  if (Math.random() < .5) {
    const hi = tierMax(STAGE) + 1, want = top ? hi : hi - 1;
    let ids = Object.keys(WEAPONS).filter(id => id !== 'wrench' && WEAPONS[id].tier === want && wAvail(id));
    if (!ids.length) ids = Object.keys(WEAPONS).filter(id => id !== 'wrench' && WEAPONS[id].tier <= hi);
    return 'w:' + ids[Math.random() * ids.length | 0];
  }
  const pool = CARD_T.filter(t => !RARE_CARDS.includes(t) && cardOk(t)), t = pool[Math.random() * pool.length | 0];
  const mx = Math.min(CARD_MAX[t], cardTopT(t, STAGE) + 1), lv = top ? mx : Math.max(1, mx - 1);
  return 'c:' + t + ':' + lv;
}
function secTake() {
  const D = secD(); if (!D || SEC.got) return; SEC.got = true; SEC.lid = time;
  const [x, y] = secChest(D), k = secRoll(); drop(k, x, y + 20, 1);
  SFX.craft(); burst(x, y - 20, '#ffd27a', 40); for (let q = 0; q < 5; q++) tone(523 * [1, 1.25, 1.5, 2, 2.5][q], 523, .5, 'triangle', .05, q * .1);
}
function secHitEmblem(i) {
  if (SEC.open || SEC.lit[i]) return; SEC.lit[i] = time; tone(600 + i * 150, 1200, .3, 'triangle', .05);
  const D = secD(), [x, y] = D.at[i]; for (let k = 0; k < 12; k++) sparks(TC(x), y * TS + 18, '#ffd27a', 1);
  if (D.at.every((_, j) => SEC.lit[j])) later(.4, secOpen);
}
window.secretUpdate = function (dt) {
  const D = secD(); if (!D) return;
  if (SEC.st !== STAGE) secReset();
  if (SEC.map !== MAP) { SEC.map = MAP; secCarve(D); }
  // 地図が作り直された（倒れて戻った等）のに開いたはずの部屋が埋まっていたら、掘り直す
  if (SEC.open && MAP[D.door[1]][D.door[0]] !== '.') secCarve(D);
  if (SEC.open || mode !== 'play') return;
  if (D.kind === 'emblem' || D.kind === 'trio') {
    // 三つ組は 8 秒で消える
    if (D.kind === 'trio') D.at.forEach((_, i) => { if (SEC.lit[i] && time - SEC.lit[i] > 8) { SEC.lit[i] = 0; tone(500, 200, .3, 'sine', .04); } });
    D.at.forEach(([x, y], i) => {
      if (SEC.lit[i]) return; const X = TC(x), Y = y * TS + 20;
      if (girl.atk > .03 && Math.hypot(girl.x - X, girl.y - 16 - Y) < 56) return secHitEmblem(i);
      for (const b of bolts) if (Math.hypot(b.x - X, b.y - Y) < 20) return secHitEmblem(i);
      if (typeof beams !== 'undefined') for (const b of beams) if (segD(X, Y, b.x0, b.y0, b.x1, b.y1) < 14) return secHitEmblem(i);
    });
  }
};
window.secretExplode = function (x, y, R) {
  const D = secD(); if (!D || SEC.open) return;
  if (D.kind === 'crack' && Math.hypot(TC(D.door[0]) - x, TC(D.door[1]) - y) < R + 26) secOpen();
  if (D.kind === 'emblem' || D.kind === 'trio') D.at.forEach(([ex, ey], i) => { if (Math.hypot(TC(ex) - x, ey * TS + 20 - y) < R + 16) secHitEmblem(i); });
};
window.secretInteract = function (L) {
  const D = secD(); if (!D) return;
  if (D.kind === 'lever' && !SEC.open && !SEC.lever) for (const [x, y] of D.at) L.push({ p: [TC(x), (y + 1.2) * TS], act: () => { SEC.lever = true; SFX.clank(); tone(200, 120, .5, 'square', .05); later(.7, secOpen); } });
  if (SEC.open && !SEC.got) { const [x, y] = secChest(D); L.push({ p: [x, y + 4], act: secTake }); }
};
window.secretLights = function (L) {
  const D = secD(); if (!D) return;
  if (SEC.open) { const [x, y] = secChest(D); L.push({ x, y: y - 10, r: SEC.got ? 50 : 70 + 6 * Math.sin(time * 5) }); }
  if (D.kind === 'emblem' || D.kind === 'trio') D.at.forEach(([x, y], i) => { if (SEC.lit[i] || SEC.open) L.push({ x: TC(x), y: y * TS + 22, r: 40 }); });
};
// 絵：ひび・レバー・紋章・宝箱
window.secretObjs = function (objs) {
  const D = secD(); if (!D) return;
  const near = (x, y) => Math.max(0, 1 - Math.hypot(girl.x - x, girl.y - y) / 200);
  if (D.kind === 'crack' && !SEC.open) { const X = D.door[0] * TS, Y = D.door[1] * TS; objs.push({ y: Y + TS + 1, d: () => {
    g.strokeStyle = `rgba(20,14,10,${.55 + .35 * near(X + 16, Y + 16)})`; g.lineWidth = 2; g.beginPath();
    g.moveTo(X + 6, Y + 4); g.lineTo(X + 13, Y + 12); g.lineTo(X + 10, Y + 19); g.lineTo(X + 17, Y + 27);
    g.moveTo(X + 13, Y + 12); g.lineTo(X + 22, Y + 9); g.lineTo(X + 27, Y + 15); g.moveTo(X + 10, Y + 19); g.lineTo(X + 4, Y + 24); g.stroke();
    g.fillStyle = 'rgba(255,210,140,.12)'; g.fillRect(X + 11, Y + 11, 3, 3); } }); }
  if (D.kind === 'lever' && !SEC.open) for (const [x, y] of D.at) { const X = x * TS, Y = y * TS; objs.push({ y: Y + TS + 1, d: () => {
    g.fillStyle = '#3a3440'; g.fillRect(X + 10, Y + 14, 12, 14); g.fillStyle = '#5a5466'; g.fillRect(X + 11, Y + 15, 10, 2);
    g.save(); g.translate(X + 16, Y + 22); g.rotate(SEC.lever ? .7 : -.7); g.fillStyle = '#8a8a9a'; g.fillRect(-1.5, -12, 3, 12); g.fillStyle = '#c84a3a'; g.beginPath(); g.arc(0, -12, 3, 0, 7); g.fill(); g.restore();
    const a = .15 + .25 * near(X + 16, Y + 30) * (.5 + .5 * Math.sin(time * 5)); g.fillStyle = `rgba(255,226,154,${a})`; g.fillRect(X + 8, Y + 6, 16, 24); } }); }
  if (D.kind === 'emblem' || D.kind === 'trio') D.at.forEach(([x, y], i) => { const X = TC(x), Y = y * TS + 20; objs.push({ y: (y + 1) * TS + 1, d: () => {
    const on = SEC.lit[i] || SEC.open, a = on ? .9 : .25 + .35 * near(X, Y + 10);
    g.strokeStyle = on ? `rgba(255,214,110,${a})` : `rgba(180,170,200,${a})`; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, 8, 0, 7); g.stroke();
    g.beginPath(); for (let k = 0; k < 3; k++) { const b = time * (on ? 2 : .4) + k * 2.09; g.moveTo(X, Y); g.lineTo(X + Math.cos(b) * 7, Y + Math.sin(b) * 7); } g.stroke();
    if (on) { g.fillStyle = 'rgba(255,214,110,.25)'; g.beginPath(); g.arc(X, Y, 12, 0, 7); g.fill(); }
    // 三つ組の残り時間
    if (D.kind === 'trio' && SEC.lit[i] && !SEC.open) { const k = 1 - (time - SEC.lit[i]) / 8; g.fillStyle = '#ffd27a'; g.fillRect(X - 10, Y + 13, 20 * k, 2); } } }); });
  if (SEC.open) { const [x, y] = secChest(D); objs.push({ y: y + 6, d: () => {
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y + 6, 16, 5, 0, 0, 7); g.fill();
    g.fillStyle = '#4a2a5a'; g.fillRect(x - 14, y - 14, 28, 18); g.fillStyle = '#c8a050'; g.fillRect(x - 14, y - 14, 28, 2); g.fillRect(x - 14, y + 2, 28, 2); g.fillRect(x - 2, y - 14, 4, 18);
    const open = SEC.got ? Math.min(1, (time - SEC.lid) * 4) : 0;
    g.fillStyle = '#5a3a6a'; g.fillRect(x - 15, y - 22 - open * 8, 30, 9 - open * 4); g.fillStyle = '#c8a050'; g.fillRect(x - 15, y - 22 - open * 8, 30, 2);
    g.fillStyle = '#ffd27a'; g.fillRect(x - 2, y - 16, 4, 4);
    if (!SEC.got) { const a = .3 + .2 * Math.sin(time * 6); g.fillStyle = `rgba(255,226,154,${a})`; for (let k = 0; k < 3; k++) { const b = time * 2 + k * 2.1; g.fillRect(x + Math.cos(b) * 18, y - 18 + Math.sin(b * 1.3) * 8, 2, 2); } } } }); }
};
// ステージが始まるたびに閉じ直す
for (let n = 2; n <= 10; n++) { const f = window['startStage' + n]; if (f) window['startStage' + n] = function () { const r = f.apply(this, arguments); secReset(); return r; }; }

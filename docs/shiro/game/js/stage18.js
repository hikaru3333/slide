// 夜明けの城 — ステージ18「兵舎と武器庫」
// 城を守る人形の兵たちの兵舎。練兵場には大砲がずらりと並び、決まった間合いで撃ってくる。
// 仕掛け：
//   大砲の列 … 練兵場の北の壁の大砲が、順番に南へまっすぐ撃つ（1秒前に導火線が光り、通り道に線が出る）
//              大砲の弾は、通り道の雑魚もまとめて吹き飛ばす。叩く（または E）と、すぐに撃たせられる
//   槍兵の隊 … 三体で横一列に並んで進む。前は盾で固い。隊はゆっくりしか向きを変えないので、横か後ろを突く
// 中ボス：隊長人形（笛で槍兵の隊を呼ぶ。号令の間は止まる＝弱い）
// ボス：攻城の将軍（背中の臼砲・腕の連射砲・踏みつけ。連射のあとは熱を吐いて止まる＝弱い。
//        部屋の大砲を撃って当てると、よろける＝弱い）
'use strict';
const S18 = { can: [], balls: [] };
const ARENA18 = [28, 2, 61, 19];
// 大砲：[x, y, 自動で撃つ間隔（null は手動だけ）, ずれ]
const CANNONS18 = [[14, 23, 7, 0], [22, 23, 7, 1.75], [30, 23, 7, 3.5], [38, 23, 7, 5.25], [46, 23, 7, 2.6], [33, 3, null, 0], [41, 3, null, 0], [49, 3, null, 0], [57, 3, null, 0]];
function build18() {
  const m = blankMap(64, 46);
  // 南の入口（衛兵の詰め所）
  room(m, 26, 36, 37, 44); m[37][27] = 'W'; for (const x of [29, 34]) m[36][x] = 'T';
  // 練兵場：北の壁に大砲の列
  room(m, 10, 22, 53, 33); for (const x of [18, 26, 34, 42, 50]) m[22][x] = 'T';
  for (const [x, y] of [[18, 28], [26, 30], [34, 27], [42, 30], [50, 28]]) m[y][x] = 'o';
  // 西の武器庫
  room(m, 2, 22, 7, 44); m[23][3] = 'W'; for (let y = 26; y <= 42; y += 4) m[y][2] = 'a';
  // 東の兵舎（寝台）
  room(m, 56, 22, 61, 44); for (let y = 25; y <= 41; y += 4) { m[y][60] = 'b'; m[y][61] = 'b'; }
  // 北西の士官の間（中ボス）
  room(m, 2, 2, 24, 18); for (const x of [6, 12, 18]) m[2][x] = 'T'; for (const [x, y] of [[8, 8], [16, 8], [8, 13], [16, 13]]) m[y][x] = 'a';
  // 将軍の間（ボス）
  fillM(m, 25, 8, 26, 10, '.'); fillM(m, 27, 8, 27, 10, 'Z');
  room(m, 28, 2, 61, 19);
  for (const [x, y] of CANNONS18) m[y][x] = '&';
  // 通り道（部屋を描いたあと）
  fillM(m, 30, 34, 32, 36, '.'); fillM(m, 8, 30, 9, 32, '.'); fillM(m, 54, 27, 55, 29, '.'); fillM(m, 16, 19, 17, 22, '.');
  for (const [x, y] of [[37, 43], [2, 43], [61, 23], [3, 3], [53, 32]]) m[y][x] = 'c';
  for (const [x, y] of [[26, 43], [7, 23], [56, 43], [24, 17], [10, 33]]) m[y][x] = 'o';
  return m;
}
// '&' 大砲、'a' 武器の棚、'b' 寝台
const s18solid = c => c === '&' || c === 'a' || c === 'b' ? true : undefined;
const s18sight = c => c === '&' || c === 'b' ? false : c === 'a' ? true : undefined;
function s18tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  const floor = () => { gg.fillStyle = (x * 3 + y) % 5 === 0 ? '#3a3630' : '#36322c'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = 'rgba(0,0,0,.25)'; gg.fillRect(X, Y + TS - 1, TS, 1); gg.fillRect(X + ((y % 2) ? 0 : 16), Y, 1, TS); gg.fillStyle = 'rgba(255,240,200,.04)'; gg.fillRect(X, Y, TS, 2); };
  if (c === '.' || c === '&') { floor(); return true; }
  if (c === 'a') { floor(); // 武器の棚：槍と剣
    gg.fillStyle = '#4a3020'; gg.fillRect(X + 2, Y - 12, TS - 4, TS + 8); gg.fillStyle = '#6a4a2a'; gg.fillRect(X + 2, Y - 12, TS - 4, 3); gg.fillRect(X + 2, Y + 8, TS - 4, 3);
    for (let k = 0; k < 4; k++) { gg.fillStyle = '#8a6a4a'; gg.fillRect(X + 6 + k * 6, Y - 10, 2, 28); gg.fillStyle = '#c8ccd8'; gg.fillRect(X + 5 + k * 6, Y - 16, 4, 7); } return true; }
  if (c === 'b') { floor(); gg.fillStyle = '#5a3a24'; gg.fillRect(X + 1, Y + 4, TS - 2, 24); gg.fillStyle = '#8a8a9a'; gg.fillRect(X + 3, Y + 6, TS - 6, 18); gg.fillStyle = '#c8c8d8'; gg.fillRect(X + 3, Y + 6, 10, 8); return true; }
  return false;
}
// ---- 大砲 ----
function fireCannon18(c, delay = 1) {
  if (c.busy > 0) return; c.busy = delay + .4; const X = TC(c.x), Y = TC(c.y) + 10; let L = 0; for (let y = c.y + 1; y < MH && !solidAt(c.x, y); y++) L = (y - c.y) * TS;
  lineShot(X, Y, Math.PI / 2, L, delay, 0); tone(1800, 1600, delay, 'square', .01);
  later(delay, () => { S18.balls.push({ x: X, y: Y, vy: 420, hit: new Set(), L: Y + L }); sndAt(X, Y, SFX.boom); shake = Math.max(shake, 5 * hearAt(X, Y)); for (let k = 0; k < 14; k++) parts.push({ x: X + (Math.random() - .5) * 16, y: Y, vx: (Math.random() - .5) * 60, vy: 20 + Math.random() * 60, life: .7, col: 'rgba(200,200,200,.6)', g: -20 }); c.kick = .3; });
}

// ================= 雑魚：槍兵 =================
// 三体で一隊。隊の向き（fa）はゆっくりしか変わらない。前からは盾で固い
window.makePikeman = (x, y, sq, slot) => mk('pikeman', x, y, 44, { sq: sq || ('p' + Math.random().toString(36).slice(2, 7)), slot: slot === undefined ? 1 : slot, fa: Math.PI / 2 });
window.makePikesquad = (x, y) => { const sq = 'p' + Math.random().toString(36).slice(2, 7); enemies.push(makePikeman(x - 26, y, sq, 0)); enemies.push(makePikeman(x + 26, y, sq, 2)); return makePikeman(x, y, sq, 1); };
const front18 = n => { const a = Math.atan2(girl.y - n.y, girl.x - n.x); let da = a - n.fa; da = Math.atan2(Math.sin(da), Math.cos(da)); return Math.abs(da) < 1; };
FOES.pikeman = {
  kb: 30, fade: 1, hit: n => ({ x: n.x, y: n.y - 20, r: 11 }),
  armor: n => front18(n) ? { mul: .3, armored: true } : { mul: 1.5, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.cd -= dt; if (!n.mchk) { n.mchk = 1; if (enemies.some(m => m.sq === n.sq && m.minion)) n.minion = true; }
    if (n.st === 'idle') { if (seesGirl(n, 240)) { for (const m of enemies) if (m.sq === n.sq && m.st === 'idle') m.st = 'march'; } return; }
    const mates = enemies.filter(m => m.sq === n.sq && m.hp > 0), lead = mates.find(m => m.slot === 1) || mates[0];
    if (lead === n) { const ta = Math.atan2(dy, dx); let da = ta - n.fa; da = Math.atan2(Math.sin(da), Math.cos(da)); n.fa += Math.max(-1, Math.min(1, da)) * .9 * dt; if (d > 50) move(n, Math.cos(n.fa) * 38 * dt, Math.sin(n.fa) * 38 * dt, 8); for (const m of mates) if (m !== n) m.fa = n.fa; }
    else { const px = -Math.sin(lead.fa), py = Math.cos(lead.fa), off = (n.slot - 1) * 26, tx = lead.x + px * off, ty = lead.y + py * off * .8; move(n, (tx - n.x) * Math.min(1, dt * 5), (ty - n.y) * Math.min(1, dt * 5), 8); }
    n.face = Math.cos(n.fa) >= 0 ? 1 : -1;
    if (front18(n) && d < 70 && n.cd <= 0) { n.cd = 1.3; n.thrust = .3; lineShot(n.x, n.y - 18, n.fa, 74, .35, 1); }
    n.thrust = Math.max(0, (n.thrust || 0) - dt);
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y, 10, 3, 0, 0, 7); g.fill();
    flashDraw(() => { if (dead) { g.fillStyle = '#3a4a6a'; g.fillRect(x - 10, y - 4, 20, 4); g.fillStyle = '#c8ccd8'; g.fillRect(x - 14, y - 2, 28, 1); return; }
      const st = Math.sin(time * 6 + n.slot) * 1.5; for (const s2 of [-1, 1]) { g.fillStyle = '#2a2a3a'; g.fillRect(x + s2 * 4 - 2, y - 10 + s2 * st * .5, 4, 10); }
      g.fillStyle = '#3a4a7a'; g.fillRect(x - 7, y - 26, 14, 17); g.fillStyle = '#c8a050'; g.fillRect(x - 7, y - 18, 14, 2);
      g.fillStyle = '#efe0d8'; g.beginPath(); g.arc(x, y - 31, 6, 0, 7); g.fill(); g.fillStyle = '#6a6a7a'; g.beginPath(); g.arc(x, y - 33, 7, Math.PI, 0); g.fill(); g.fillRect(x - 1, y - 44, 2, 6); g.fillStyle = '#2a1a20'; g.fillRect(x - 3, y - 32, 1, 2); g.fillRect(x + 2, y - 32, 1, 2);
      // 槍：隊の向きに構える
      const th = n.thrust > 0 ? 14 : 0, c = Math.cos(n.fa), s = Math.sin(n.fa); g.strokeStyle = '#8a6a4a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - c * 14, y - 22 - s * 8); g.lineTo(x + c * (30 + th), y - 22 + s * (16 + th * .6)); g.stroke(); g.fillStyle = '#d8dce8'; g.beginPath(); g.arc(x + c * (32 + th), y - 22 + s * (17 + th * .6), 3, 0, 7); g.fill();
      // 盾：前に
      g.fillStyle = '#6a5a3a'; g.beginPath(); g.ellipse(x + c * 9, y - 20 + s * 5, 7, 10, 0, 0, 7); g.fill(); g.fillStyle = '#c8a050'; g.beginPath(); g.arc(x + c * 9, y - 20 + s * 5, 2.5, 0, 7); g.fill(); }, n.flash > 0);
  },
  defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 4, 12); cardDrop(n, .06); },
};
// ================= 雑魚：大砲台車 =================
window.makeCannoncart = (x, y) => mk('cannoncart', x, y, 60, { aim: 0 });
FOES.cannoncart = {
  kb: 20, fade: 1, hit: n => ({ x: n.x, y: n.y - 16, r: 13 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'idle') { if (seesGirl(n, 260)) { n.st = 'roll'; n.cd = 1.5; } return; }
    if (n.st === 'roll') { if (d > 230) move(n, dx / d * 40 * dt, dy / d * 40 * dt, 12); else if (d < 150) move(n, -dx / d * 40 * dt, -dy / d * 40 * dt, 12); n.cd -= dt; if (n.cd <= 0 && seesGirl(n, 320)) { n.st = 'aim'; n.t = 0; n.tx = girl.x; n.ty = girl.y; rings.push({ x: girl.x, y: girl.y, r: 34, t: 0, dur: 1.1, warn: true }); } }
    else if (n.st === 'aim') { n.aim = Math.min(1, n.t); if (n.t > 1.1) { n.st = 'roll'; n.cd = 2.6 + Math.random(); SFX.boom(); eruptAt([[n.tx, n.ty]], 34, .01, 1, '#ff9a4d'); n.aim = 0; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y, 14, 4, 0, 0, 7); g.fill();
    flashDraw(() => { for (const s2 of [-1, 1]) { g.fillStyle = '#4a3020'; g.beginPath(); g.arc(x + s2 * 9, y - 6, 6, 0, 7); g.fill(); g.fillStyle = '#8a6a4a'; g.beginPath(); g.arc(x + s2 * 9, y - 6, 2, 0, 7); g.fill(); }
      g.fillStyle = '#6a4a2a'; g.fillRect(x - 12, y - 14, 24, 6); if (dead) return;
      const up = n.aim * .7; g.save(); g.translate(x, y - 16); g.rotate(n.face > 0 ? -up : Math.PI + up); g.fillStyle = '#2a2a34'; g.fillRect(-6, -5, 24, 10); g.fillStyle = '#4a4a58'; g.fillRect(-6, -5, 24, 2); g.fillStyle = '#1a1a20'; g.beginPath(); g.arc(18, 0, 5, 0, 7); g.fill(); g.restore();
      if (n.st === 'aim' && (time * 12 | 0) % 2) { g.fillStyle = '#ffd166'; g.fillRect(x - n.face * 8, y - 22, 2, 2); } }, n.flash > 0);
  },
  defeat(n) { SFX.boom(); n.st = 'dead'; lootMats(n, 6, 14); cardDrop(n, .08); explodeAt(n.x, n.y - 10, 40, 0, { quiet: true }); },
};

// ================= 中ボス：隊長人形 =================
window.makeCaptain = (x, y) => mk('captain', x, y, 32000, { st: 'sleep', calls: 0 });
FOES.captain = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [14, ['cannoncart']], [11, ['cannoncart']]] },
  hit: n => ({ x: n.x, y: n.y - 34, r: 20 }),
  armor: n => n.st === 'order' ? { mul: 2, armored: false } : { mul: .75, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { wakeMid(n); return; }
    if (n.st === 'roar') { if (n.t > 1.2) { n.st = 'walk'; n.cd = 1; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'walk') { if (d > 100) move(n, dx / d * 50 * dt, dy / d * 50 * dt, 18); n.cd -= dt;
      if (n.cd <= 0) { n.t = 0; n.did = 0; const r = Math.random(), sq = enemies.filter(e => e.kind === 'pikeman' && e.hp > 0 && e.minion).length; n.st = r < .3 && sq < 6 ? 'order' : r < .6 ? 'lunge' : r < .85 ? 'volley' : 'stomp'; if (n.st === 'lunge') { n.dd = [dx / d, dy / d]; lineShot(n.x, n.y - 20, Math.atan2(dy, dx), 260, .5, 2); } } }
    // 号令：笛を吹いて槍兵の隊を呼ぶ（吹いている間は止まって弱い）
    else if (n.st === 'order') { if (n.t > .6 && !n.did) { n.did = 1; tone(1800, 2200, .5, 'square', .04); tone(1800, 2200, .5, 'square', .04, .6); for (let k = 0; k < 4; k++) { const a = Math.random() * 6.28, x = n.x + Math.cos(a) * 90, y = n.y + Math.sin(a) * 60; if (!solidAt(x / TS | 0, (y - 4) / TS | 0)) { const s = makePikesquad(x, y); s.minion = true; enemies.push(s); for (const e of enemies) if (e.sq === s.sq) { e.minion = true; e.st = 'march'; } break; } } } if (n.t > 2.2) { n.st = 'walk'; n.cd = .6; } }
    else if (n.st === 'lunge') { if (n.t > .5 && n.t < .85) { move(n, n.dd[0] * 520 * dt, n.dd[1] * 520 * dt, 18); if (d < 34) hurtGirl(2, n.x, n.y); } if (n.t > 1.4) { n.st = 'walk'; n.cd = .6; } }
    // 一斉射撃：剣を振り下ろすと、扇に線が走る
    else if (n.st === 'volley') { if (!n.did) { n.did = 1; const a = Math.atan2(dy, dx); for (let k = 0; k < 3 + p; k++) lineShot(n.x, n.y - 30, a + (k - (2 + p) / 2) * .22, 380, .7 + k * .08, 1); } if (n.t > 1.5) { n.st = 'walk'; n.cd = .7; } }
    else if (n.st === 'stomp') { if (n.t > .6 && !n.did) { n.did = 1; SFX.slam(); shake = 6; for (let k = 0; k < p; k++) later(k * .4, () => shockwave(n.x, n.y, 240, 160, 1)); } if (n.t > 1.4) { n.st = 'walk'; n.cd = .6; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 20, 7, 0, 0, 7); g.fill();
    flashDraw(() => { if (dead) { g.fillStyle = '#7a2a2a'; g.fillRect(x - 18, y - 8, 36, 8); return; }
      const st = n.st === 'walk' ? Math.sin(n.t * 6) * 2 : 0; for (const s2 of [-1, 1]) { g.fillStyle = '#1a1a24'; g.fillRect(x + s2 * 6 - 4, y - 22 + s2 * st * .4, 8, 22); }
      g.fillStyle = '#8a2a2a'; g.fillRect(x - 13, y - 50, 26, 30); g.fillStyle = '#ffd27a'; for (let k = 0; k < 4; k++) g.fillRect(x - 4, y - 46 + k * 6, 8, 2); g.fillRect(x - 15, y - 50, 6, 4); g.fillRect(x + 9, y - 50, 6, 4); g.fillStyle = '#efe6d2'; g.fillRect(x - 13, y - 22, 26, 3);
      g.fillStyle = '#efe0d8'; g.beginPath(); g.arc(x, y - 58, 9, 0, 7); g.fill(); g.fillStyle = '#1a1a28'; g.fillRect(x - 11, y - 74, 22, 12); g.fillStyle = '#ffd27a'; g.fillRect(x - 11, y - 64, 22, 2); g.fillStyle = '#ff5a4a'; g.fillRect(x - 2, y - 82, 4, 9);
      g.fillStyle = '#2a1a20'; g.fillRect(x - 4, y - 59, 2, 2); g.fillRect(x + 2, y - 59, 2, 2); g.fillStyle = '#4a3a2a'; g.fillRect(x - 5, y - 54, 10, 2);
      if (n.st === 'order') { g.fillStyle = '#c8a050'; g.fillRect(x + n.face * 6, y - 56, n.face * 10, 3); for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(255,255,255,${.5 - k * .15})`; g.lineWidth = 1; g.beginPath(); g.arc(x + n.face * 18, y - 56, 6 + k * 6 + (n.t * 20 % 6), -1, 1); g.stroke(); } }
      else { g.save(); g.translate(x + n.face * 14, y - 40); g.rotate(n.st === 'lunge' ? 0 : -1 * n.face); g.fillStyle = '#d8dce8'; g.fillRect(0, -2, 30 * n.face, 3); g.fillStyle = '#c8a050'; g.fillRect(-2, -5, 4, 10); g.restore(); } }, n.flash > 0);
  },
  defeat(n) { midDefeat(n, 'rifle_11'); },
};

// ================= ボス：攻城の将軍 =================
window.makeWarmachine = (x, y) => mk('warmachine', x, y, 95000, { st: 'sleep', combo: 0, heat: 0, gun: 0 });
FOES.warmachine = {
  boss: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0, sum: [[15, ['cannoncart']], [12, ['cannoncart', 'pikesquad']], [10, ['pikesquad', 'cannoncart']]] },
  hit: n => ({ x: n.x, y: n.y - 50, r: 32 }),
  armor: n => n.st === 'vent' || n.st === 'stagger' ? { mul: 2.2, armored: false } : { mul: .7, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { if (SK.bossOn) { n.st = 'wake'; n.t = 0; SFX.alert(); for (let k = 0; k < 4; k++) tone(90, 60, .3, 'sawtooth', .07, k * .25); } return; }
    if (n.st === 'wake') { if (n.t > 1.8) { n.st = 'idle'; n.cd = .8; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1; const A = ARENA18;
    if (n.st === 'stagger') { if (n.t > 2.4) { n.st = 'idle'; n.cd = .4; } return; }
    if (n.st === 'idle') { n.cd -= dt; if (d > 140) move(n, dx / d * (p >= 3 ? 50 : 36) * dt, dy / d * (p >= 3 ? 50 : 36) * dt, 30);
      if (n.cd <= 0) { n.t = 0; n.did = 0; n.combo++; const r = Math.random(); n.st = r < .3 ? 'mortar' : r < .62 ? 'gatling' : r < .85 ? 'stomp' : 'rocket'; } }
    // 臼砲：背中の砲から、あちこちに砲弾が落ちる
    else if (n.st === 'mortar') { if (n.t > .4 && n.did < 2 + (p >= 3)) { n.did++; n.t = .1; const pts = [[girl.x, girl.y]]; for (let k = 0; k < 3 + p * 2; k++) pts.push([TC(A[0] + 1 + Math.random() * (A[2] - A[0] - 2)), TC(A[1] + 2 + Math.random() * (A[3] - A[1] - 2))]); eruptAt(pts, 30, 1.1, 1, '#ff9a4d'); SFX.boom(); n.kick = .3; } if (n.did >= 2 + (p >= 3) && n.t > 1.2) { n.st = 'idle'; n.cd = .6; } }
    // 連射：腕の砲を回しながら弾をばらまく。撃ち終わると熱を吐いて止まる（第2段階から）
    else if (n.st === 'gatling') { n.gun += dt * 30; n.sp = (n.sp || 0) + dt; if (n.t > .6 && n.t < 3 && n.sp > (p >= 3 ? .06 : .08)) { n.sp = 0; const a = Math.atan2(girl.y - 16 - (n.y - 40), girl.x - n.x) + Math.sin(n.t * 3) * .5; fshot(n.x + n.face * 34, n.y - 40, Math.cos(a) * 200, Math.sin(a) * 200, { col: '#ffd166', r: 3 }); if (Math.random() < .4) noise(.03, .02, 2000); }
      if (n.t > 3.1) { if (p >= 2) { n.st = 'vent'; n.t = 0; noise(1.5, .05, 3000); } else { n.st = 'idle'; n.cd = .7; } } }
    else if (n.st === 'vent') { if (Math.random() < .5) parts.push({ x: n.x + (Math.random() - .5) * 40, y: n.y - 80, vx: (Math.random() - .5) * 40, vy: -80, life: .8, col: 'rgba(230,230,240,.5)', g: -30 }); if (n.t > 2.6) { n.st = 'idle'; n.cd = .4; } }
    else if (n.st === 'stomp') { if (n.t > .8 && !n.did) { n.did = 1; SFX.slam(); shake = 10; if (d < 80) hurtGirl(2, n.x, n.y); for (let k = 0; k < p + 1; k++) later(k * .35, () => shockwave(n.x, n.y, 320, 170, 1)); } if (n.t > 1.8) { n.st = 'idle'; n.cd = .6; } }
    // 追尾弾
    else if (n.st === 'rocket') { if (n.t > .5 && n.did < 2 + p) { n.did++; n.t = .3; const a = Math.atan2(dy, dx) + (Math.random() - .5); fshot(n.x, n.y - 70, Math.cos(a) * 110, Math.sin(a) * 110, { col: '#ff6a3d', r: 6, home: 1.6, life: 4 }); tone(300, 600, .3, 'sawtooth', .04); } if (n.did >= 2 + p && n.t > .8) { n.st = 'idle'; n.cd = .7; } }
    n.kick = Math.max(0, (n.kick || 0) - dt);
    n.x = Math.max((A[0] + 2) * TS, Math.min((A[2] - 1) * TS, n.x)); n.y = Math.max((A[1] + 4) * TS, Math.min((A[3] + .5) * TS, n.y));
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0; g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(x, y, 40, 12, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { g.fillStyle = '#3a3a44'; g.fillRect(x - 36, y - 20, 72, 18); g.fillStyle = '#5a5a66'; g.fillRect(x - 10, y - 30, 26, 10); return; }
      const st = n.st === 'idle' ? Math.sin(time * 4) * 2 : 0, sh = n.st === 'stagger' ? Math.sin(n.t * 40) * 3 : 0, X = x + sh;
      // 脚：四本の鉄の脚
      for (const s2 of [-1, 1]) for (const f of [-1, 1]) { g.fillStyle = '#3a3a44'; g.fillRect(X + s2 * (16 + f * 8) - 5, y - 22 + (s2 * f > 0 ? st : -st), 10, 22); g.fillStyle = '#5a5a66'; g.fillRect(X + s2 * (16 + f * 8) - 7, y - 4, 14, 4); }
      // 胴：鋲を打った鉄の箱
      const by = y - 22; g.fillStyle = '#4a4a56'; g.fillRect(X - 34, by - 48, 68, 48); g.fillStyle = '#6a6a78'; g.fillRect(X - 34, by - 48, 68, 5); g.fillStyle = '#8a2a2a'; g.fillRect(X - 34, by - 20, 68, 6);
      g.fillStyle = '#9a9aa8'; for (let k = 0; k < 8; k++) { g.fillRect(X - 30 + k * 8, by - 42, 2, 2); g.fillRect(X - 30 + k * 8, by - 8, 2, 2); }
      // 背中の臼砲
      g.fillStyle = '#2a2a34'; g.save(); g.translate(X - n.face * 10, by - 50); g.rotate(-.3 * n.face); g.fillRect(-10, -26 + (n.kick ? 6 : 0), 20, 28); g.fillStyle = '#1a1a20'; g.beginPath(); g.ellipse(0, -26 + (n.kick ? 6 : 0), 10, 4, 0, 0, 7); g.fill(); g.restore();
      // 顔：のぞき窓の目
      g.fillStyle = '#1a1a20'; g.fillRect(X - 16, by - 36, 32, 10); const hot = n.st === 'vent' || n.st === 'gatling'; g.fillStyle = n.st === 'stagger' ? '#8a8a8a' : hot ? '#ff6a3d' : '#ffd166'; g.fillRect(X - 12, by - 33, 8, 4); g.fillRect(X + 4, by - 33, 8, 4);
      // 腕の連射砲（回る砲身）
      g.save(); g.translate(X + n.face * 38, by - 20); g.fillStyle = '#3a3a44'; g.fillRect(-8, -10, 16, 20); for (let k = 0; k < 3; k++) { const a = n.gun + k * 2.09; g.fillStyle = k % 2 ? '#5a5a66' : '#4a4a56'; g.fillRect(0, -6 + Math.sin(a) * 4, 26 * n.face, 4); } g.restore();
      if (n.st === 'vent' || n.heat > 0) { g.fillStyle = `rgba(255,120,60,${.3 + .2 * Math.sin(time * 20)})`; g.fillRect(X - 34, by - 48, 68, 48); }
    }, n.flash > 0);
    if ((n.st === 'stagger' || n.st === 'vent') && !dead) stars(x, y - 110);
  },
  defeat(n) { bossDown(n); S18.balls.length = 0; },
};

defineStage(18, {
  build: build18, start: [31, 41], cp: [28.5, 38.6], benches: [[27, 37, 28.5, 38.6], [3, 23, 4.5, 24.6]],
  loot: { '37,43': 'card', '2,43': 'w:rifle_10', '61,23': 'card', '3,3': 'goldgear', '53,32': 'card' },
  spawn(E) {
    E(makePikesquad, [[20, 26], [36, 29], [46, 26], [12, 10]]);
    E(makeCannoncart, [[14, 31], [44, 32], [58, 34], [20, 14], [5, 36]]);
    E(makeBat, [[30, 25], [58, 40]]); E(makeSentry, [[5, 28], [59, 26]]);
  },
  mid: { make: makeCaptain, at: [13, 10] }, boss: { make: makeWarmachine, at: [45, 12] }, arena: ARENA18, needMid: true, stairs: [45, 3],
  lantern: 130, ambient: .4, tint: 'rgba(160,120,80,.05)',
  solid: s18solid, sight: s18sight, tile: s18tile,
  onStart() { S18.can = CANNONS18.map(([x, y, iv, off]) => ({ x, y, iv, t: off || 0, busy: 0, kick: 0 })); S18.balls = []; },
  onRespawn() { S18.balls = []; },
  update(dt) {
    for (const c of S18.can) { c.busy = Math.max(0, c.busy - dt); c.kick = Math.max(0, c.kick - dt);
      if (c.iv) { c.t += dt; if (c.t >= c.iv) { c.t -= c.iv; const near = Math.hypot(girl.x - TC(c.x), girl.y - TC(c.y)) < 700; if (near && mode === 'play') fireCannon18(c, 1); } } }
    // 砲弾：まっすぐ南へ。少女・雑魚・将軍に当たる
    for (let i = S18.balls.length - 1; i >= 0; i--) { const b = S18.balls[i]; b.y += b.vy * dt; if (Math.random() < .6) parts.push({ x: b.x + (Math.random() - .5) * 6, y: b.y - 10, vx: 0, vy: -20, life: .4, col: 'rgba(160,160,160,.5)', g: -10 });
      if (mode === 'play' && Math.abs(girl.x - b.x) < 16 && Math.abs(girl.y - 12 - b.y) < 16) hurtGirl(2, b.x, b.y - 20);
      for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep' || b.hit.has(n)) continue; const h = enemyHitbox(n); if (Math.abs(h.x - b.x) < h.r + 10 && Math.abs(h.y - b.y) < h.r + 12) { b.hit.add(n);
        if (n.kind === 'warmachine') { _damage(n, n.maxHp * .05, b.x, b.y, 'heavy'); n.st = 'stagger'; n.t = 0; SFX.slam(); shake = 10; b.y = 1e9; break; }
        else if (isBig(n)) _damage(n, n.maxHp * .03, b.x, b.y, 'heavy'); else _damage(n, n.maxHp * 2, b.x, b.y, 'heavy'); } }
      if (b.y >= b.L || b.y > MH * TS) { S18.balls.splice(i, 1); for (let k = 0; k < 10; k++) parts.push({ x: b.x, y: Math.min(b.y, b.L), vx: (Math.random() - .5) * 100, vy: -Math.random() * 60, life: .5, col: '#8a7a6a', g: 120 }); sndAt(b.x, Math.min(b.y, b.L), SFX.thunk); } }
    if (mode !== 'play') return;
    // 叩いても撃てる（導火線に火がつく）
    for (const c of S18.can) { if (c.busy > 0) continue; if ((girl.atk > .03 && Math.hypot(girl.x - TC(c.x), girl.y - 16 - TC(c.y)) < 48) || bolts.some(b => Math.hypot(b.x - TC(c.x), b.y + 14 - TC(c.y)) < 18)) { if (c.iv) c.t = 0; fireCannon18(c, .45); } }
  },
  interact(L) { for (const c of S18.can) if (c.busy <= 0 && Math.hypot(girl.x - TC(c.x), girl.y - TC(c.y) - 30) < 50) L.push({ p: [TC(c.x), TC(c.y) + 26], act: () => { if (c.iv) c.t = 0; fireCannon18(c, .45); } }); },
  objs(objs) {
    for (const c of S18.can) objs.push({ y: (c.y + 1) * TS, d: () => { const X = TC(c.x), Y = TC(c.y) - 6 - (c.kick > 0 ? c.kick * 20 : 0); g.fillStyle = '#4a3020'; g.fillRect(X - 14, Y + 4, 28, 10); for (const s2 of [-1, 1]) { g.fillStyle = '#5a3a24'; g.beginPath(); g.arc(X + s2 * 12, Y + 14, 6, 0, 7); g.fill(); g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(X + s2 * 12, Y + 14, 2, 0, 7); g.fill(); }
      g.fillStyle = '#2a2a34'; g.fillRect(X - 8, Y - 10, 16, 32); g.fillStyle = '#4a4a58'; g.fillRect(X - 8, Y - 10, 3, 32); g.fillStyle = '#1a1a20'; g.beginPath(); g.ellipse(X, Y + 22, 8, 4, 0, 0, 7); g.fill(); g.fillStyle = '#3a3a48'; g.fillRect(X - 10, Y + 18, 20, 3);
      if (c.busy > .4) { g.fillStyle = (time * 20 | 0) % 2 ? '#ffd166' : '#ff6a3d'; g.fillRect(X - 1, Y - 14, 3, 4); if (Math.random() < .5) parts.push({ x: X, y: Y - 14, vx: (Math.random() - .5) * 30, vy: -30, life: .3, col: '#ffd166', g: 60 }); } } });
    for (const b of S18.balls) objs.push({ y: b.y + 14, d: () => { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(b.x, b.y + 14, 9, 3, 0, 0, 7); g.fill(); g.fillStyle = '#1a1a20'; g.beginPath(); g.arc(b.x, b.y, 9, 0, 7); g.fill(); g.fillStyle = '#5a5a66'; g.fillRect(b.x - 4, b.y - 5, 3, 3); } });
  },
  lights(L) { for (const c of S18.can) if (c.busy > .4) L.push({ x: TC(c.x), y: TC(c.y), r: 50 }); },
  glow(G) { const n = enemies.find(e => e.kind === 'warmachine' && e.hp > 0); if (n && (n.st === 'vent' || n.st === 'gatling')) G.push({ x: n.x, y: n.y - 50, r: 40, c: 'rgba(255,120,60,.25)' }); },
});

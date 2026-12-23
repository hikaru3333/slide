// 夜明けの城 — ステージ4「親方の工房」
// 少女の親方の仕事場。暴走する機械は、どれも親方が作ったものだった。
// 仕掛け：ベルトコンベア（レバーで向きが変わる）、プレス機（予告の影のあと落ちる）、炉の噴き出し口（光ってから炎の柱）。
// 中ボス：丸鋸の試作機。ボス：親方の最高傑作「大工作機」。倒したあと、胸に埋め込まれた赤い暴走の歯車を引き抜くと、
// 正気に戻った大工作機が立ち上がり、上への階段をふさぐ瓦礫を砕いて道を開け、手を振って眠りにつく。
'use strict';
const S4 = { ct: 0, sA: 1, sB: -1, leverCd: 0, cp: [4.5, 37.6], bossOn: false, bossDead: false, deadT: 0, fixed: false, stairs: false };
const BELT = {}; // 'x,y' → { g: 'A'|'B', d: [dx,dy] }（向きは群ごとの符号を掛ける）
const PRESSES = [20, 27, 34, 41].map((x, i) => ({ x, y0: 38, y1: 41, ph: i * .55 }));
const VENTS = [22, 28, 34, 40].map((x, i) => ({ x, y0: 2, y1: 20, ph: i * .85 }));

function buildStage4() {
  const W = 80, H = 46, m = Array.from({ length: H }, () => Array(W).fill('#'));
  const fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m[y][x] = c; };
  for (const k in BELT) delete BELT[k];
  const belt = (x0, y0, x1, y1, gr, d) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { m[y][x] = '~'; BELT[x + ',' + y] = { g: gr, d }; } };
  fill(2, 35, 14, 35, 'w'); fill(2, 36, 14, 43, '.'); m[36][3] = 'W'; m[36][9] = 'h';               // 上ってきた部屋（背丈の刻まれた柱）
  fill(15, 37, 46, 37, 'w'); belt(15, 38, 46, 41, 'A', [1, 0]);                                       // ベルトの廊下（群A）
  fill(47, 25, 62, 25, 'w'); fill(47, 26, 62, 43, '.'); m[26][49] = '!'; m[26][61] = 'W';            // 分かれ道の広間
  fill(53, 25, 55, 25, '.'); belt(53, 12, 55, 25, 'B', [0, -1]);                                      // 上へのベルト（群B）
  fill(44, 1, 74, 1, 'w'); fill(44, 2, 74, 11, '.'); fill(43, 5, 43, 7, 'Z');                         // 製図室（丸鋸の試作機）
  fill(18, 1, 42, 1, 'w'); fill(18, 2, 42, 20, '.'); m[19][41] = 'W';                                // ボイラーの間
  for (const v of VENTS) { m[1][v.x] = 'F'; m[1][v.x + 1] = 'F'; }
  fill(17, 10, 17, 12, '.'); fill(2, 7, 16, 7, 'w'); fill(2, 8, 16, 31, '.');                        // 大工作機の間
  for (const [x, y] of [[48, 1], [52, 1], [60, 1], [66, 1], [70, 1]]) m[y][x] = 'b';                 // 壁の設計図
  for (const [x, y] of [[4, 35], [12, 35], [50, 25], [58, 25], [46, 1], [56, 1], [64, 1], [20, 1], [26, 1], [32, 1], [38, 1], [5, 7], [13, 7]]) m[y][x] = 'T';
  for (const x of [22, 29, 36, 43]) m[37][x] = 'T';
  for (const [x, y] of [[8, 35], [18, 37], [25, 37], [32, 37], [39, 37], [44, 37], [54, 1], [62, 1]]) if (m[y][x] === 'w') m[y][x] = 'M';
  for (const [x, y] of [[13, 42], [48, 42], [60, 30], [45, 10], [73, 3], [19, 18], [40, 3]]) m[y][x] = 'k';
  for (const [x, y] of [[2, 42], [61, 42], [48, 30], [73, 10], [19, 3], [30, 19], [3, 30]]) m[y][x] = 'c';
  for (const [x, y] of [[14, 36], [57, 35], [44, 2], [25, 19]]) m[y][x] = 'o';
  for (const [x, y] of [[51, 33], [58, 33], [50, 5], [62, 8], [24, 10], [36, 10], [6, 14], [12, 14], [6, 24], [12, 24]]) m[y][x] = 'P';
  return m;
}
const beltDir = (tx, ty) => { const b = BELT[tx + ',' + ty]; if (!b) return null; const s = b.g === 'A' ? S4.sA : S4.sB; return [b.d[0] * s, b.d[1] * s]; };
const pressState = p => { const T = 2.4, t = (S4.ct + p.ph) % T; return t < .25 ? 'slam' : t < .9 ? 'up' : t > T - .7 ? 'warn' : 'idle'; };
const pressDrop = p => { const T = 2.4, t = (S4.ct + p.ph) % T; return t < .25 ? 1 : t < .9 ? 1 - (t - .25) / .65 : t > T - .7 ? (t - (T - .7)) / .7 * .15 : 0; };
const ventState = v => { const T = 3.4, t = (S4.ct + v.ph) % T; return t < 1 ? 'fire' : t > T - .8 ? 'warn' : 'idle'; };

// ---- 地形 ----
const s4solid = c => c === '~' ? false : c === '!' || c === 'F' || c === 'h' || c === 'b' ? true : c === 'U' ? false : undefined;
const s4sight = c => c === '~' ? false : c === '!' || c === 'h' ? false : c === 'F' || c === 'b' ? true : undefined;
function floor4(gg, x, y) { const i = ATLAS.tiles['floor' + (x * 7 + y * 13) % 6]; gg.drawImage(IMG.tiles, (i % 8) * TS, (i / 8 | 0) * TS, TS, TS, x * TS, y * TS, TS, TS); }
function wall4(gg, x, y) { const i = ATLAS.tiles['wall' + (x + y) % 4]; gg.drawImage(IMG.tiles, (i % 8) * TS, (i / 8 | 0) * TS, TS, TS, x * TS, y * TS, TS, TS); }
function s4tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  if (c === '~') { gg.fillStyle = '#1e1c22'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#2a2830'; gg.fillRect(X, Y + 2, TS, 1); gg.fillRect(X, Y + TS - 3, TS, 1); gg.fillStyle = '#4a4458'; if (!BELT[x + ',' + (y - 1)]) gg.fillRect(X, Y, TS, 2); if (!BELT[x + ',' + (y + 1)]) gg.fillRect(X, Y + TS - 2, TS, 2); return true; }
  if (c === '!' || c === 'U') { floor4(gg, x, y); if (c === 'U') for (let k = 0; k < 5; k++) { gg.fillStyle = k % 2 ? '#2a3040' : '#3e4658'; gg.fillRect(X + 2, Y + 2 + k * 6, 28, 6); } return true; }
  if (c === 'h') { floor4(gg, x, y); return true; }
  if (c === 'F') { wall4(gg, x, y); gg.fillStyle = '#1a1010'; gg.fillRect(X + 6, Y + 18, 20, 14); gg.fillStyle = '#4a2a20'; gg.fillRect(X + 6, Y + 18, 20, 2); for (let k = 0; k < 4; k++) gg.fillRect(X + 8 + k * 5, Y + 22, 2, 10); return true; }
  if (c === 'b') { // 設計図：大きな機械と、その横に小さな人影
    wall4(gg, x, y); gg.fillStyle = '#c8d4e0'; gg.fillRect(X + 3, Y + 4, 26, 22); gg.fillStyle = '#3a5a8a'; gg.fillRect(X + 4, Y + 5, 24, 20);
    gg.strokeStyle = '#c8d4e0'; gg.lineWidth = 1; gg.strokeRect(X + 9.5, Y + 8.5, 10, 12); gg.beginPath(); gg.arc(X + 14.5, Y + 8, 3, 0, 7); gg.moveTo(X + 9, Y + 12); gg.lineTo(X + 6, Y + 18); gg.moveTo(X + 20, Y + 12); gg.lineTo(X + 23, Y + 18); gg.stroke();
    gg.fillStyle = '#ffd27a'; gg.fillRect(X + 24, Y + 18, 2, 5); gg.fillStyle = '#c0392b'; gg.fillRect(X + 24, Y + 16, 2, 2); return true;
  }
  return false;
}
function s4under() {
  // ベルト：流れる向きに山形の印が動く
  const ox = cam.x / TS | 0, oy = cam.y / TS | 0;
  for (let y = oy; y < oy + VH / TS + 2; y++) for (let x = ox; x < ox + VW / TS + 2; x++) {
    const d = beltDir(x, y); if (!d) continue; const X = x * TS, Y = y * TS, o = (S4.ct * 60) % 16;
    g.fillStyle = 'rgba(160,150,120,.5)';
    for (let k = -1; k < 2; k++) { const px = X + 16 + d[0] * (k * 16 + o - 8), py = Y + 16 + d[1] * (k * 16 + o - 8); if (px < X || px > X + TS || py < Y || py > Y + TS) continue; g.save(); g.translate(px, py); g.rotate(Math.atan2(d[1], d[0])); g.fillRect(-3, -6, 2, 5); g.fillRect(-1, -2, 2, 4); g.fillRect(-3, 1, 2, 5); g.restore(); }
  }
  // プレス機の影（落ちる前ほど濃い）
  for (const p of PRESSES) { const st = pressState(p), k = pressDrop(p); g.fillStyle = st === 'warn' ? `rgba(255,60,40,${.15 + .25 * ((time * 10 | 0) % 2)})` : `rgba(0,0,0,${.15 + .35 * k})`; g.fillRect(p.x * TS, p.y0 * TS, 2 * TS, (p.y1 - p.y0 + 1) * TS); }
}
function s4objs(objs) {
  // 上への階段をふさぐ瓦礫の山（大工作機が砕く）
  if (!S4.stairs) objs.push({ y: 13 * TS, d: () => { const X = 9.5 * TS, Y = 12.9 * TS; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(X, Y, 34, 9, 0, 0, 7); g.fill(); for (const [ox, oy, w, h, c] of [[-28, -14, 22, 14, '#5a5a66'], [-6, -22, 26, 20, '#6a6a76'], [14, -12, 20, 12, '#4a4a56'], [-18, -30, 18, 12, '#7a7a86'], [4, -36, 16, 14, '#5a5a66'], [-30, -4, 60, 6, '#3a3a44']]) { g.fillStyle = c; g.fillRect(X + ox, Y + oy, w, h); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(X + ox, Y + oy, w, 2); } g.fillStyle = '#8a6a4a'; g.fillRect(X - 34, Y - 26, 30, 4); g.fillRect(X + 10, Y - 30, 4, 22); } });
  if (S4.core) objs.push({ y: S4.core.y + 40, d: () => { const c = S4.core; g.save(); g.translate(c.x, c.y); g.rotate(time * 8); g.fillStyle = '#ff2a4a'; g.beginPath(); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, rr = k % 2 ? 6 : 10; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.fillStyle = '#3a0a14'; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill(); g.restore(); } });
  for (const p of PRESSES) objs.push({ y: (p.y1 + 1) * TS, d: () => {
    const k = pressDrop(p), X = p.x * TS, top = (p.y0 - 1) * TS, len = (p.y1 - p.y0 + 1) * TS, h = 18 + k * (len - 18);
    g.fillStyle = '#3a3e4a'; g.fillRect(X + 4, top - 30, 4, h + 30); g.fillRect(X + 56, top - 30, 4, h + 30);
    g.fillStyle = '#5a6070'; g.fillRect(X + 2, top + h, 60, 14); g.fillStyle = '#8a94a8'; g.fillRect(X + 2, top + h, 60, 3); g.fillStyle = '#c0392b'; for (let q = 0; q < 6; q++) g.fillRect(X + 6 + q * 10, top + h + 8, 6, 3);
  } });
  for (const v of VENTS) { const st = ventState(v); if (st === 'idle') continue; objs.push({ y: (v.y1 + 1) * TS, d: () => {
    const X = v.x * TS, y0 = (v.y0) * TS, y1 = (v.y1 + 1) * TS;
    if (st === 'warn') { g.fillStyle = `rgba(255,120,40,${.1 + .15 * ((time * 10 | 0) % 2)})`; g.fillRect(X + 4, y0, 56, y1 - y0); }
    else { for (let y = y0; y < y1; y += 10) { const w = 20 + Math.sin(time * 30 + y) * 6; g.fillStyle = (y / 10 | 0) % 2 ? '#ff8a3d' : '#ffd166'; g.fillRect(X + 32 - w, y, w * 2, 10); } }
  } }); }
  // 背丈の刻まれた柱：低いところから高いところへ、何本もの線と日付の代わりの小さな印
  objs.push({ y: 36 * TS + 31, d: () => { const X = 9 * TS, Y = 36 * TS; g.fillStyle = '#6a5034'; g.fillRect(X + 10, Y - 40, 12, 70); g.fillStyle = '#8a6a44'; g.fillRect(X + 10, Y - 40, 3, 70); for (let k = 0; k < 6; k++) { const yy = Y + 26 - k * 9; g.fillStyle = '#2a1a10'; g.fillRect(X + 8, yy, 16, 1); g.fillStyle = '#ffd27a'; g.fillRect(X + 24, yy - 1, 2, 2); } g.fillStyle = '#c0392b'; g.fillRect(X + 9, Y - 21, 14, 3); } });
  // レバー
  objs.push({ y: 26 * TS + 26, d: () => { const X = 49 * TS + 16, Y = 26 * TS + 24, on = S4.sB > 0; g.fillStyle = '#2a2430'; g.fillRect(X - 10, Y - 6, 20, 10); g.strokeStyle = '#a8752e'; g.lineWidth = 3; g.beginPath(); g.moveTo(X, Y - 4); g.lineTo(X + (on ? -10 : 10), Y - 22); g.stroke(); g.fillStyle = '#c0392b'; g.fillRect(X + (on ? -13 : 7), Y - 26, 6, 6); } });
}
function toggleBelts() { if (S4.leverCd > 0) return; S4.leverCd = 1; S4.sA = -S4.sA; S4.sB = -S4.sB; SFX.lever(); setTimeout(() => SFX.gate(), 200); shake = 4; for (let k = 0; k < 3; k++) tone(300 + k * 120, 200, .2, 'square', .03, k * .1); }

// ================= 中ボス：丸鋸の試作機 =================
window.makeSawbot = (x, y) => ({ kind: 'sawbot', x, y, hx: x, hy: y, hp: 2200, maxHp: 2200, st: 'sleep', t: 0, cd: 1.5, stun: 0, flash: 0, vx: 0, vy: 0, face: 1, spin: 0 });
const saws = [];
FOES.sawbot = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [10, ['spider', 'spider', 'golem']], [7, ['golem', 'spider', 'spider']]] },
  hit: n => ({ x: n.x, y: n.y - 22, r: 18 }),
  armor: n => ({ mul: n.st === 'stall' ? 1.7 : 1, armored: false }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.spin += dt * 20;
    if (n.st === 'sleep') { if (d < 240 && los(n.x, n.y - 20, girl.x, girl.y - 18)) { n.st = 'roar'; n.t = 0; SFX.alert(); tone(120, 300, .8, 'sawtooth', .07); } return; }
    n.face = dx >= 0 ? 1 : -1; const p3 = n.hp < n.maxHp * .3;
    if (n.st === 'roar') { if (n.t > 1) { n.st = 'roll'; n.cd = 1; } return; }
    if (n.st === 'roll') {
      const s2 = Math.sin(n.t * 1.2) * .8, want = d > 160 ? 1 : d < 90 ? -1 : 0; move(n, (dx / d * want - dy / d * s2) * 50 * dt, (dy / d * want + dx / d * s2) * 50 * dt, 14); n.cd -= dt;
      if (n.cd <= 0) { const r = Math.random();
        if (r < .4) { n.st = 'dprep'; n.t = 0; n.dd = [dx / d, dy / d]; SFX.alert(); }
        else if (r < .7) { n.st = 'throw'; n.t = 0; }
        else { n.st = 'laser'; n.t = 0; const a = Math.atan2(girl.y - 14 - (n.y - 22), girl.x - n.x), c = p3 ? 5 : 3; for (let k = 0; k < c; k++) lineShot(n.x, n.y - 22, a + (k - (c - 1) / 2) * .3, 300, .9, 1); }
      }
    } else if (n.st === 'dprep') { if (n.t < .35) n.dd = [dx / d, dy / d]; if (n.t > .7) { n.st = 'dash'; n.t = 0; SFX.stomp(); } }
    else if (n.st === 'dash') { const hit = move(n, n.dd[0] * 320 * dt, n.dd[1] * 320 * dt, 14); if (d < 26) hurtGirl(1, n.x, n.y); for (let k = 0; k < 2; k++) sparks(n.x, n.y - 10, '#ffd27a', 1); if (hit || n.t > .7) { n.st = hit ? 'stall' : 'roll'; n.t = 0; n.cd = 1.2; if (hit) { SFX.slam(); shake = 7; } } }
    else if (n.st === 'stall') { if (n.t > 1.4) { n.st = 'roll'; n.cd = .8; } }
    else if (n.st === 'throw') { if (n.t > .5) { const a = Math.atan2(girl.y - 16 - (n.y - 22), girl.x - n.x); for (const o of p3 ? [-.4, 0, .4] : [0]) saws.push({ x: n.x, y: n.y - 22, a: a + o, out: 0, back: false, owner: n }); noise(.3, .05, 2500); n.st = 'roll'; n.cd = 1.6; } }
    else if (n.st === 'laser') { if (n.t > 1.2) { n.st = 'roll'; n.cd = 1.2; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, pr = (n.st === 'dprep' || n.st === 'throw') && (n.t * 12 | 0) % 2;
    if (n.st === 'dprep') { g.strokeStyle = `rgba(255,90,60,${.3 + .5 * Math.min(1, n.t / .5)})`; g.lineWidth = 12; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + n.dd[0] * 220, y - 8 + n.dd[1] * 220); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, 24, 8, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { g.fillStyle = '#3a3e4a'; g.fillRect(x - 22, y - 12, 44, 12); return; }
      g.fillStyle = '#2a2e38'; g.beginPath(); g.arc(x - 14, y - 6, 7, 0, 7); g.arc(x + 14, y - 6, 7, 0, 7); g.fill();
      g.fillStyle = pr ? '#ffffff' : '#a85a2a'; g.fillRect(x - 18, y - 36, 36, 28); g.fillStyle = '#c87a3a'; g.fillRect(x - 18, y - 36, 36, 4); g.fillStyle = '#2a2230'; g.fillRect(x - 8, y - 30, 16, 6); g.fillStyle = '#ffb060'; g.fillRect(x - 6 + n.face * 3, y - 29, 4, 4);
      for (const s of [-1, 1]) { const sx = x + s * 26, sy = y - 24; g.fillStyle = '#c8d0e0'; g.beginPath(); for (let k = 0; k < 16; k++) { const a = n.spin + k * Math.PI / 8, r = k % 2 ? 9 : 12; g.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } g.closePath(); g.fill(); g.fillStyle = '#3a3e4a'; g.beginPath(); g.arc(sx, sy, 3, 0, 7); g.fill(); }
    }, n.flash > 0);
    if (n.st === 'stall' && !dead) stars(x, y - 48);
  },
  defeat(n) { midDefeat(n, 'beam2'); saws.length = 0; },
};

// ================= ボス：大工作機（親方の最高傑作） =================
window.makeColossus = (x, y) => ({ kind: 'colossus', x, y, hx: x, hy: y, hp: 5000, maxHp: 5000, st: 'sleep', t: 0, cd: 2, stun: 0, flash: 0, vx: 0, vy: 0, face: 1, open: 0, combo: 0 });
FOES.colossus = {
  boss: 1, kb: 0, cfg: { on: n => S4.bossOn && n.hp > 0, sum: [[11, ['golem']], [8, ['golem', 'spider', 'spider']], [6, ['golem', 'bat', 'bat', 'spider']]] },
  hit: n => ({ x: n.x, y: n.y - 50, r: 26 }),
  armor: (n, kind) => n.open > 0 ? { mul: 1.8, armored: false } : { mul: .55, armored: true },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.open = Math.max(0, n.open - dt);
    if (n.st === 'sleep') { if (girl.x < 17 * TS && girl.y < 32 * TS) { n.st = 'wake'; n.t = 0; S4.bossOn = true; SFX.alert(); for (let k = 0; k < 4; k++) tone(110, 80, .8, 'sawtooth', .08, k * .3); shake = 6; } return; }
    if (n.st === 'wake') { if (n.t > 1.6) { n.st = 'walk'; n.t = 0; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1;
    if (d < 40) hurtGirl(1, n.x, n.y);
    if (n.st === 'walk') {
      if (d > 90) move(n, dx / d * 22 * dt, dy / d * 22 * dt, 22); n.cd -= dt;
      if (n.cd <= 0) { n.combo++; const r = Math.random();
        if (n.combo % 4 === 0) { n.st = 'vent'; n.t = 0; SFX.hiss(); } // 4回に1回、胸を開いて熱を逃がす（狙い目）
        else if (r < .3) { n.st = 'fist'; n.t = 0; const pts = [[girl.x, girl.y]]; for (let k = 0; k < p * 2; k++) { const a = Math.random() * 6.28, rr = 50 + Math.random() * 70; pts.push([girl.x + Math.cos(a) * rr, girl.y + Math.sin(a) * rr * .7]); } eruptAt(pts, 46, 1, 2, '#cfd6e6'); }
        else if (r < .55) { n.st = 'rocket'; n.t = 0; n.fired = 0; }
        else if (r < .8) { n.st = 'eyes'; n.t = 0; const a0 = Math.atan2(girl.y - n.y, girl.x - n.x) - 1.2; rings.push({ x: n.x, y: n.y, r: 230, t: 0, dur: .8, warn: true }); later(.8, () => { sweepBeam(n.x, n.y - 70, 240, a0, p >= 2 ? 1.6 : 1.2, 2.2, 2); if (p >= 3) sweepBeam(n.x, n.y - 70, 240, a0 + Math.PI, 1.6, 2.2, 2); }); }
        else { n.st = 'stomp'; n.t = 0; rings.push({ x: n.x, y: n.y, r: 80, t: 0, dur: .8, warn: true }); SFX.alert(); }
      }
    } else if (n.st === 'fist') { if (n.t > 1.4) { n.st = 'walk'; n.cd = 1; } }
    else if (n.st === 'rocket') { const N = p + 1; while (n.fired < N && n.t > .5 + n.fired * .45) { const a = Math.atan2(girl.y - 16 - (n.y - 50), girl.x - n.x); fshot(n.x + (n.fired % 2 ? -30 : 30), n.y - 50, Math.cos(a) * 220, Math.sin(a) * 220, { col: '#a8b0c0', r: 11, dmg: 2, life: 2.5 }); SFX.boom(); n.fired++; } if (n.t > .9 + N * .45) { n.st = 'walk'; n.cd = 1.1; } }
    else if (n.st === 'eyes') { if (n.t > 3.2) { n.st = 'walk'; n.cd = .8; } }
    else if (n.st === 'stomp') { if (n.t > .8 && !n.done) { n.done = 1; SFX.slam(); shake = 10; rings.push({ x: n.x, y: n.y, r: 80, t: 0, dur: .3, wave: true }); if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < 80) hurtGirl(2, n.x, n.y); shockwave(n.x, n.y, 260, 170, 1); if (p >= 2) later(.4, () => shockwave(n.x, n.y, 260, 170, 1)); if (p >= 3) later(.8, () => shockwave(n.x, n.y, 260, 170, 1)); } if (n.t > 1.6) { n.done = 0; n.st = 'walk'; n.cd = 1; } }
    else if (n.st === 'vent') { if (n.t > .6 && n.open <= 0 && !n.opened) { n.opened = 1; n.open = 2.6; for (let k = 0; k < 20; k++) steam(n.x + (Math.random() - .5) * 40, n.y - 50); } if (n.t > 3.2) { n.opened = 0; n.st = 'walk'; n.cd = .8; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, open = n.open > 0;
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 40, 12, 0, 0, 7); g.fill();
    flashDraw(() => {
      const st = n.st === 'walk' || (S4.ev && S4.ev.st === 'walk') ? Math.sin(n.t * 6) * 3 : 0, kneel = dead ? (S4.kneel != null ? S4.kneel : 16) : 0;
      g.fillStyle = '#3a3e4a'; g.fillRect(x - 26 + st, y - 30 + kneel, 16, 30 - kneel); g.fillRect(x + 10 - st, y - 30 + kneel, 16, 30 - kneel);
      g.fillStyle = '#6a6070'; g.fillRect(x - 36, y - 96 + kneel, 72, 68); g.fillStyle = '#8a7a84'; g.fillRect(x - 36, y - 96 + kneel, 72, 6); g.fillStyle = '#a8752e'; for (let k = 0; k < 5; k++) g.fillRect(x - 30 + k * 14, y - 40 + kneel, 6, 4);
      // 胸：開くと赤く光る炉心
      g.fillStyle = '#1a1018'; g.fillRect(x - 14, y - 78 + kneel, 28, 24); if (open) { g.fillStyle = (time * 10 | 0) % 2 ? '#ff7a3c' : '#ffd27a'; g.fillRect(x - 11, y - 75 + kneel, 22, 18); } else { g.fillStyle = '#5a5060'; g.fillRect(x - 14, y - 78 + kneel, 28, 24); g.fillStyle = '#3a3440'; g.fillRect(x - 1, y - 78 + kneel, 2, 24); }
      if (dead && !S4.fixed && !(S4.ev && S4.ev.st === 'pull')) { const px = x, py = y - 66 + kneel; g.fillStyle = '#1a1018'; g.fillRect(px - 12, py - 10, 24, 20); g.fillStyle = (time * 6 | 0) % 2 ? '#ff2a4a' : '#a01a3a'; g.beginPath(); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + time * 2, rr = k % 2 ? 6 : 9; g.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } g.closePath(); g.fill(); }
      // 頭：大きな一つ目（正気に戻ると暖かい色になる）
      g.fillStyle = '#4a4458'; g.fillRect(x - 18, y - 118 + kneel, 36, 24); g.fillStyle = S4.fixed ? (S4.ev && S4.ev.st === 'rest' ? `rgba(255,210,122,${.4 + .2 * Math.sin(time * 1.5)})` : '#ffd27a') : dead ? '#3a2020' : '#ff3a3a'; g.beginPath(); g.arc(x, y - 106 + kneel, 6, 0, 7); g.fill();
      // 腕
      const arm = S4.arm != null ? S4.arm : n.st === 'fist' ? -20 : n.st === 'stomp' && n.t < .8 ? -26 : 0;
      for (const s of [-1, 1]) { const armS = arm + (S4.waveT > 0 && s === 1 ? -40 + Math.sin(time * 10) * 8 : 0); g.fillStyle = '#5a5464'; g.fillRect(x + s * 44 - 9, y - 92 + armS + kneel, 18, 46); g.fillStyle = '#3a3440'; g.fillRect(x + s * 44 - 11, y - 50 + armS + kneel, 22, 14); }
    }, n.flash > 0);
    if (n.st === 'sleep') { g.fillStyle = 'rgba(255,58,58,.3)'; g.beginPath(); g.arc(x, y - 106, 10 + Math.sin(time * 2) * 2, 0, 7); g.fill(); }
  },
  defeat(n) { SFX.boom(); shake = 12; n.st = 'down'; S4.bossDead = true; S4.deadT = 0; fshots.length = 0; hazards.length = 0; pend.length = 0; for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].minion) enemies[i].hp = 0; },
};

// ---- フック一式 ----
function stage4Hooks() {
  for (const k of Object.keys(HOOK)) delete HOOK[k];
  HOOK.solid = s4solid; HOOK.sight = s4sight; HOOK.tile = s4tile; HOOK.drawUnder = s4under; HOOK.objs = s4objs;
  HOOK.loot = { '2,42': 'w:crossbow3', '61,42': 'w:spear2', '48,30': 'card', '73,10': 'w:bomb2', '19,3': 'card', '30,19': 'goldgear', '3,30': 'card' };
  HOOK.groundAfter = gg => { gg.fillStyle = 'rgba(90,50,20,.12)'; gg.fillRect(0, 0, MW * TS, MH * TS); };
  HOOK.interact = (L, P) => {
    L.push({ p: P(3.5, 37.2), act: () => { S4.cp = [4.5, 37.6]; workbench(); }, bench: true });
    L.push({ p: P(61.5, 27.2), act: () => { S4.cp = [60.5, 27.6]; workbench(); }, bench: true });
    L.push({ p: P(41.5, 20.2), act: () => { S4.cp = [40.5, 20.6]; workbench(); }, bench: true });
    L.push({ p: P(49.5, 27.3), act: toggleBelts });
    const c = enemies.find(e => e.kind === 'colossus'); if (c && S4.bossDead && !S4.fixed && !S4.ev && S4.deadT > 1.5) L.push({ p: [c.x, c.y + 10], act: fixColossus });
  };
  HOOK.birdTargets = () => S4.leverCd > 0 ? [] : [{ x: 49.5 * TS, y: 26.4 * TS, act: toggleBelts }];
  HOOK.lights = L => { for (const v of VENTS) if (ventState(v) === 'fire') L.push({ x: (v.x + 1) * TS, y: 10 * TS, r: 160 }); for (const s of saws) L.push({ x: s.x, y: s.y, r: 20 }); const c = enemies.find(e => e.kind === 'colossus'); if (c) L.push({ x: c.x, y: c.y - 80, r: 140 }); };
  HOOK.glow = G => { for (const v of VENTS) { const st = ventState(v); if (st !== 'idle') G.push({ x: (v.x + 1) * TS, y: 3 * TS, r: st === 'fire' ? 90 : 40, c: 'rgba(255,120,40,.3)' }); } if (S4.stairs) G.push({ x: 9.5 * TS, y: 12.5 * TS, r: 60, c: 'rgba(255,220,150,.3)' }); };
  HOOK.drawGlow = () => { for (const s of saws) { g.fillStyle = '#c8d0e0'; g.beginPath(); for (let k = 0; k < 16; k++) { const a = time * 25 + k * Math.PI / 8, r = k % 2 ? 7 : 10; g.lineTo(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r); } g.closePath(); g.fill(); } };
  HOOK.hud = () => { };
  HOOK.respawn = () => {
    girl.x = S4.cp[0] * TS; girl.y = S4.cp[1] * TS; girl.maxHp = maxHp(); girl.hp = girl.maxHp; girl.inv = 1.5; girl.dir = 'down'; girl.kx = girl.ky = 0;
    if (bird.st !== 'broken') { bird.st = 'shoulder'; bird.cd = 0; }
    if (window.resetMids) resetMids(); saws.length = 0;
    if (!S4.bossDead) { for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].kind === 'colossus' || enemies[i].minion) enemies.splice(i, 1); enemies.push(makeColossus(9.5 * TS, 16 * TS)); S4.bossOn = false; }
    bolts.length = 0; rings.length = 0; bombs.length = 0; dirty = true; mode = 'intro'; fade = 1;
  };
  HOOK.update = dt => {
    S4.ct += dt; S4.leverCd = Math.max(0, S4.leverCd - dt);
    if (mode !== 'play') return;
    // ベルト：上に乗っているものを運ぶ（少女・地面を歩く敵・落ちている品）
    const carry = (o, r) => { const d = beltDir(o.x / TS | 0, (o.y - 4) / TS | 0); if (d) move(o, d[0] * 60 * dt, d[1] * 60 * dt, r); };
    carry(girl, 6); for (const n of enemies) if (n.hp > 0 && !['bat', 'beetle', 'wyvern', 'colossus'].includes(n.kind)) carry(n, 6); for (const p of pickups) { const d = beltDir(p.x / TS | 0, p.y / TS | 0); if (d) { p.x += d[0] * 60 * dt; p.y += d[1] * 60 * dt; } }
    // プレス機と炉の炎
    for (const p of PRESSES) if (pressState(p) === 'slam') { const tx = girl.x / TS, ty = (girl.y - 4) / TS; if (tx >= p.x && tx < p.x + 2 && ty >= p.y0 && ty < p.y1 + 1) hurtGirl(2, girl.x, girl.y - 40); if ((S4.ct + p.ph) % 2.4 < dt * 1.5) { const X = (p.x + 1) * TS, Y = (p.y0 + p.y1 + 1) / 2 * TS; shake = Math.max(shake, 3 * hearAt(X, Y)); sndAt(X, Y, SFX.thunk); } }
    for (const v of VENTS) if (ventState(v) === 'fire') { const tx = girl.x / TS, ty = (girl.y - 4) / TS; if (tx >= v.x && tx < v.x + 2 && ty >= v.y0 && ty < v.y1 + 1) hurtGirl(1, (v.x + 1) * TS, girl.y - 30); }
    // 丸鋸：飛んで、持ち主へ戻る
    for (let i = saws.length - 1; i >= 0; i--) { const s = saws[i], o = s.owner; if (!s.back) { s.x += Math.cos(s.a) * 260 * dt; s.y += Math.sin(s.a) * 260 * dt; s.out += 260 * dt; if (s.out > 230 || blocksSight(s.x / TS | 0, (s.y + 14) / TS | 0)) s.back = true; } else { const ex = o.x - s.x, ey = o.y - 22 - s.y, e = Math.hypot(ex, ey); if (e < 16 || o.hp <= 0) { saws.splice(i, 1); continue; } s.x += ex / e * 300 * dt; s.y += ey / e * 300 * dt; } if (Math.hypot(girl.x - s.x, girl.y - 16 - s.y) < 13) hurtGirl(1, s.x, s.y); }
    // 大工作機を倒したら、直す。直すと、上への階段が見える
    if (S4.bossDead) { S4.deadT += dt; colossusEvent(dt); }
    if (S4.stairs && Math.abs(girl.x - 9.5 * TS) < 14 && Math.abs(girl.y - 12.8 * TS) < 14) askExit();
  };
}
// 胸の赤い歯車（暴走のもと）を引き抜く → 歯車が砕け、大工作機が正気に戻る
function fixColossus() {
  const c = enemies.find(e => e.kind === 'colossus'); if (!c || S4.ev) return;
  S4.ev = { st: 'pull', t: 0 }; S4.core = { x: c.x, y: c.y - 50, vx: (girl.x - c.x) * 1.2, vy: -160 }; SFX.clank(); tone(200, 900, .5, 'sawtooth', .05);
}
function colossusEvent(dt) {
  const e = S4.ev, c = enemies.find(q => q.kind === 'colossus'); if (!e || !c) return; e.t += dt; c.t = (c.t || 0) + dt;
  const to = (tx, ty, sp) => { const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy); if (d < 3) return true; c.x += dx / d * Math.min(d, sp * dt); c.y += dy / d * Math.min(d, sp * dt); if (Math.random() < dt * 3) { shake = Math.max(shake, 2); SFX.stomp && SFX.stomp(); } return false; };
  if (e.st === 'pull') { const k = S4.core; if (k) { k.vy += 400 * dt; k.x += k.vx * dt; k.y += k.vy * dt; }
    if (e.t > .8) { if (k) for (let q = 0; q < 30; q++) sparks(k.x, k.y, q % 2 ? '#ff2a4a' : '#ffd27a', 1); S4.core = null; S4.fixed = true; SFX.boom(); shake = 6; for (let q = 0; q < 5; q++) tone(392 * [1, 1.25, 1.5, 2, 1.5][q], 392, .8, 'triangle', .05, .3 + q * .3); e.st = 'rise'; e.t = 0; } }
  else if (e.st === 'rise') { S4.kneel = 16 * Math.max(0, 1 - e.t / 1.5); if (Math.random() < dt * 8) steam(c.x + (Math.random() - .5) * 60, c.y - 40); if (e.t > 1.8) { e.st = 'walk'; e.t = 0; S4.kneel = 0; } }
  else if (e.st === 'walk') { if (to(9.5 * TS, 14.4 * TS, 55) || e.t > 8) { e.st = 'smash'; e.t = 0; } }
  else if (e.st === 'smash') { S4.arm = e.t < .7 ? -34 * Math.min(1, e.t / .4) : 6;
    if (e.t > .7 && !e.did) { e.did = 1; SFX.slam(); shake = 14; for (let q = 0; q < 40; q++) parts.push({ x: 9.5 * TS + (Math.random() - .5) * 70, y: 12.6 * TS, vx: (Math.random() - .5) * 160, vy: -60 - Math.random() * 120, life: 1, col: q % 3 ? 'rgba(120,120,130,.8)' : 'rgba(180,150,110,.8)', g: 300 }); S4.stairs = true; MAP[12][9] = 'U'; dirty = true; later(.4, () => SFX.gate()); }
    if (e.t > 1.6) { e.st = 'aside'; e.t = 0; S4.arm = null; } }
  else if (e.st === 'aside') { if (to(13 * TS, 15.6 * TS, 55) || e.t > 6) { e.st = 'wave'; e.t = 0; S4.waveT = 2.4; tone(500, 700, .3, 'triangle', .05); tone(600, 800, .3, 'triangle', .05, .35); } }
  else if (e.st === 'wave') { S4.waveT -= dt; if (S4.waveT <= 0) { e.st = 'rest'; e.t = 0; S4.waveT = 0; } }
  else if (e.st === 'rest') { S4.kneel = 16 * Math.min(1, e.t / 1.5); if (e.t > 1.5) e.st = 'done'; }
}

window.startStage4 = function () {
  STAGE = 4; MAP = buildStage4(); MW = MAP[0].length; MH = MAP.length; stage4Hooks();
  ground = null; dirty = true; scanLights(); scanTrays(); S.trays = {}; S.propHit = {}; S.kegs = {};
  enemies.length = 0; pickups.length = 0; bolts.length = 0; bombs.length = 0; rings.length = 0; fires.length = 0; saws.length = 0;
  if (window.resetMids) resetMids();
  for (const [x, y] of [[8, 41], [30, 36], [50, 30], [57, 40], [48, 8], [26, 6], [32, 16]]) enemies.push(makeGolem(x * TS, y * TS));
  for (const [x, y] of [[60, 28], [47, 40], [70, 4], [20, 15], [40, 8]]) enemies.push(makeSentry(x * TS, y * TS));
  for (const [x, y] of [[52, 36], [56, 32], [60, 6], [30, 10], [22, 4]]) enemies.push(makeSpider(x * TS, y * TS));
  for (const [x, y] of [[54, 28], [66, 9], [36, 14]]) enemies.push(makeWyvern(x * TS, y * TS));
  for (const [x, y] of [[49, 35], [28, 4]]) enemies.push(makeBat(x * TS, y * TS));
  for (const [x, y] of [[45, 6], [20, 12]]) enemies.push(makeBeetle(x * TS, y * TS));
  enemies.push(makeBrute(58 * TS, 37 * TS), makeBrute(34 * TS, 6 * TS));
  enemies.push(makeSawbot(66 * TS, 7 * TS), makeColossus(9.5 * TS, 16 * TS));
  S4.sA = 1; S4.sB = -1; S4.ct = 0; S4.cp = [4.5, 37.6];
  girl.x = 6.5 * TS; girl.y = 40 * TS; girl.dir = 'right'; girl.kx = girl.ky = 0; girl.hp = girl.maxHp;
  if (bird.st !== 'broken') bird.st = 'shoulder';
  S.checkpoint = 'bench'; S.bossLock = false; cam.x = 0; cam.y = 0; mode = 'intro'; fade = 1;
};

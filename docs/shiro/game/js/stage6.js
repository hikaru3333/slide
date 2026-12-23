// 夜明けの城 — ステージ6「氷室」
// 城の食料を冷やす氷の倉。床は凍って滑り、壁の吹き出し口から冷気が吹く（当たると痛く、足が遅くなる）。
// 道をふさぐ氷の塊は、炭火の台から燃える炭を運ぶか、火の攻撃（火炎放射器・炎のカード・爆発・飛竜）で溶かす。
// 中ボス：カラクリ白熊（滑りながら突進）。ボス：冷凍機（冷気の光線・つらら・雪玉。胸の扉が開くと弱い）
'use strict';
const S6 = { mx: 0, my: 0, ax: 0, ay: 0, allIce: false, ice: [], iceT: 2 };
// 冷気の回廊：天井の吹き出し口4つ（x は左のマス。2マス幅で、回廊の床 y0〜y1 を吹き抜ける）
const VENTS6 = [17, 23, 29, 35].map((x, i) => ({ x, y0: 5, y1: 10, ph: i * .85 }));
const ARENA6 = [2, 23, 19, 43], STORE6 = [41, 2, 61, 20];
const vent6 = v => { const T = 3.4, t = (time + v.ph) % T; return t < 1.2 ? 'blow' : t > T - .7 ? 'warn' : 'idle'; };
function wallTile(gg, x, y) { const i = ATLAS.tiles['wall' + (x + y) % 4]; gg.drawImage(IMG.tiles, (i % 8) * TS, (i / 8 | 0) * TS, TS, TS, x * TS, y * TS, TS, TS); }
// 地図：北西の入口 → 冷気の回廊（吹き出し口の下を抜ける）→ 東の貯蔵庫（氷の棚が蛇行する通路。つららが落ちる）
//       → 南の凍った湖（滑る。白熊が待つ）→ 西の控えの間 → 冷凍機の間（南西）。回廊の途中に肉の貯蔵室（寄り道）
function build6() {
  const m = blankMap(64, 46);
  room(m, 2, 2, 12, 10); m[3][3] = 'W'; m[2][6] = m[2][10] = 'T';
  room(m, 13, 4, 40, 9); for (const v of VENTS6) m[4][v.x] = m[4][v.x + 1] = 'V'; for (const x of [15, 21, 27, 33, 39]) m[4][x] = 'T';
  // 肉の貯蔵室（寄り道）：奥の宝箱は氷の壁の向こう
   room(m, 19, 11, 28, 17); fillM(m, 25, 13, 25, 17, 'X'); fillM(m, 26, 13, 28, 13, 'X'); m[11][20] = 'T';
  // 貯蔵庫：氷の棚（X）が三段。すき間を縫って進む
  room(m, 41, 2, 61, 20); fillM(m, 41, 7, 57, 7, 'X'); fillM(m, 44, 12, 61, 12, 'X'); fillM(m, 41, 16, 57, 16, 'X');
  m[4][41] = 'X'; m[3][42] = m[4][42] = 'X'; m[4][60] = 'h'; for (const x of [45, 52, 58]) m[2][x] = 'T';
  // 凍った湖
   room(m, 30, 25, 61, 43); fillM(m, 32, 28, 59, 41, 'I');
  for (const [x, y] of [[38, 30], [39, 30], [38, 31], [52, 30], [53, 30], [45, 38], [46, 38], [46, 39], [56, 37], [35, 37], [35, 38]]) m[y][x] = 'X';
  for (const x of [34, 42, 56]) m[25][x] = 'T'; m[42][31] = 'h'; m[42][60] = 'h';
  // 控えの間（白熊を倒すと開く）と冷凍機の間
  fillM(m, 29, 33, 29, 36, 'Z'); room(m, 21, 30, 28, 39); m[31][22] = 'W'; m[30][25] = 'T'; m[38][27] = 'h';
  fillM(m, 20, 33, 20, 36, '.'); room(m, 2, 23, 19, 43); for (const x of [5, 10, 15]) m[23][x] = 'T';
  for (const [x, y] of [[5, 28], [15, 28], [5, 39], [15, 39]]) m[y][x] = 'X';
  for (const [x, y] of [[20, 16], [27, 16], [41, 3], [60, 27], [28, 31]]) m[y][x] = 'c';
  for (const [x, y] of [[11, 9], [19, 12], [61, 19], [31, 26], [61, 43], [21, 38]]) m[y][x] = 'o';
  for (const [x, y] of [[3, 9], [21, 13], [22, 13], [47, 19], [31, 43], [26, 39]]) m[y][x] = 'k';
  // 部屋どうしをつなぐ通り道（部屋の壁を描いたあとで開ける）
  fillM(m, 23, 10, 24, 11, '.'); fillM(m, 50, 21, 52, 25, '.');
  return m;
}
const s6solid = c => c === 'I' ? false : c === 'X' || c === 'V' ? true : undefined;
const s6sight = c => c === 'I' ? false : c === 'X' ? true : undefined;
function s6tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  if (c === 'I') { floorTile(gg, x, y, 'rgba(150,210,255,.35)'); gg.fillStyle = 'rgba(230,248,255,.35)'; gg.fillRect(X + (x * 7 % 18), Y + (y * 5 % 20) + 4, 10, 2); gg.fillRect(X + (x * 3 % 14) + 8, Y + (y * 11 % 16) + 10, 6, 1); return true; }
  if (c === 'X') { floorTile(gg, x, y); gg.fillStyle = 'rgba(140,200,240,.85)'; gg.fillRect(X + 1, Y - 6, TS - 2, TS + 6); gg.fillStyle = 'rgba(220,245,255,.7)'; gg.fillRect(X + 4, Y - 3, 4, TS - 4); gg.fillRect(X + 12, Y - 4, 2, 10); gg.fillStyle = 'rgba(80,140,190,.6)'; gg.fillRect(X + 1, Y + TS - 4, TS - 2, 4); return true; }
  if (c === 'V') { wallTile(gg, x, y); gg.fillStyle = '#1a2230'; gg.fillRect(X + 4, Y + 18, 24, 12); gg.fillStyle = '#6a8aa8'; for (let k = 0; k < 4; k++) gg.fillRect(X + 6 + k * 6, Y + 18, 2, 12); return true; }
  return false;
}
function melt(tx, ty) { if (at(tx, ty) !== 'X') return false; const n = clearGroup(tx, ty, 'X'); SFX.hiss(); for (let k = 0; k < n * 6; k++) parts.push({ x: tx * TS + 16 + (Math.random() - .5) * 60, y: ty * TS + (Math.random() - .5) * 40, vx: (Math.random() - .5) * 30, vy: -30 - Math.random() * 40, life: 1, col: 'rgba(230,240,255,.8)', g: 0 }); return true; }
function meltNear(x, y, R) { for (let ty = (y - R) / TS | 0; ty <= (y + R) / TS; ty++) for (let tx = (x - R) / TS | 0; tx <= (x + R) / TS; tx++) if (at(tx, ty) === 'X') melt(tx, ty); }

// ================= 雑魚：雪だるま運搬機 =================
window.makeSnowman = (x, y) => mk('snowman', x, y, 30);
FOES.snowman = {
  kb: 40, fade: 1, hit: n => ({ x: n.x, y: n.y - 20, r: 13 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'idle') { if (seesGirl(n, 230)) n.st = 'roll'; return; }
    n.face = dx >= 0 ? 1 : -1; n.cd -= dt;
    if (n.st === 'roll') { if (d > 120) move(n, dx / d * 85 * dt, dy / d * 85 * dt, 9); else if (d < 60) move(n, -dx / d * 50 * dt, -dy / d * 50 * dt, 9); if (d < 26 && n.cd <= 0) { hurtGirl(1, n.x, n.y); n.cd = 1; }
      if (n.cd <= 0 && d < 260 && los(n.x, n.y - 30, girl.x, girl.y - 16)) { n.st = 'wind'; n.t = 0; } }
    else if (n.st === 'wind') { if (n.t > .5) { const a = Math.atan2(girl.y - 16 - (n.y - 36), girl.x - n.x); fshot(n.x, n.y - 36, Math.cos(a) * 150, Math.sin(a) * 150, { col: '#eef6ff', r: 7, slow: 1.8 }); SFX.swing(); n.st = 'roll'; n.cd = 2.2; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0; shadow(x, y, 12);
    flashDraw(() => {
      if (dead) { g.fillStyle = '#d8e8f4'; g.beginPath(); g.ellipse(x, y - 4, 14, 5, 0, 0, 7); g.fill(); g.fillStyle = '#5a5a66'; g.fillRect(x - 8, y - 3, 4, 4); g.fillRect(x + 5, y - 3, 4, 4); return; }
      g.fillStyle = '#3a3a44'; g.fillRect(x - 10, y - 5, 5, 5); g.fillRect(x + 5, y - 5, 5, 5);
      g.fillStyle = n.st === 'wind' && (n.t * 12 | 0) % 2 ? '#ffffff' : '#e4eef8'; g.beginPath(); g.arc(x, y - 16, 13, 0, 7); g.fill(); g.beginPath(); g.arc(x, y - 34, 9, 0, 7); g.fill();
      g.fillStyle = '#b8c8d8'; g.fillRect(x - 13, y - 14, 26, 3);
      g.fillStyle = '#2a2a30'; g.fillRect(x - 4 + n.face, y - 37, 2, 2); g.fillRect(x + 2 + n.face, y - 37, 2, 2); g.fillStyle = '#ff8a3d'; g.fillRect(x + n.face * 4, y - 34, n.face * 6, 2);
      g.fillStyle = '#7a5a3a'; const up = n.st === 'wind' ? -10 : 0; g.fillRect(x + n.face * 11, y - 26 + up, n.face * 8, 2);
      g.fillStyle = '#4a5a8a'; g.fillRect(x - 7, y - 46, 14, 5); g.fillRect(x - 5, y - 50, 10, 5);
    }, n.flash > 0);
  },
  defeat(n) { SFX.thunk(); n.st = 'dead'; lootMats(n, 6, 16); cardDrop(n, .08); for (let k = 0; k < 12; k++) sparks(n.x, n.y - 20, '#eef6ff', 1); },
};

// ================= 中ボス：カラクリ白熊 =================
window.makeYeti = (x, y) => mk('yeti', x, y, 9000, { st: 'sleep', dd: [1, 0] });
FOES.yeti = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [10, ['snowman']], [7, ['snowman', 'bat']]] },
  hit: n => ({ x: n.x, y: n.y - 26, r: 24 }),
  armor: n => n.st === 'dizzy' ? { mul: 1.8, armored: false } : { mul: 1, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { wakeMid(n); return; }
    if (n.st === 'roar') { if (n.t > 1.2) { n.st = 'walk'; n.cd = 1; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3;
    if (n.st !== 'charge' && n.st !== 'skid') n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'walk') { if (d > 80) move(n, dx / d * 60 * dt, dy / d * 60 * dt, 18); if (d < 34) hurtGirl(1, n.x, n.y); n.cd -= dt;
      if (n.cd <= 0) { const r = Math.random(); n.t = 0; n.did = 0; if (r < .35) { n.st = 'cprep'; n.dd = [dx / d, dy / d]; SFX.alert(); } else if (r < .6) n.st = 'slam'; else if (r < .8) { n.st = 'growl'; rings.push({ x: n.x, y: n.y, r: 170, t: 0, dur: .8, warn: true }); } else n.st = 'snow'; } }
    else if (n.st === 'cprep') { if (n.t < .45) n.dd = [dx / d, dy / d]; n.face = n.dd[0] >= 0 ? 1 : -1; if (n.t > (p >= 3 ? .6 : .8)) { n.st = 'charge'; n.t = 0; SFX.stomp(); } }
    else if (n.st === 'charge') { const hit = move(n, n.dd[0] * 340 * dt, n.dd[1] * 340 * dt, 20); if (d < 36) hurtGirl(2, n.x, n.y); for (let k = 0; k < 2; k++) sparks(n.x, n.y - 4, '#dff2ff', 1);
      if (hit) { n.st = 'dizzy'; n.t = 0; shake = 9; SFX.slam(); const pts = []; for (let k = 0; k < 3 + p; k++) pts.push([girl.x + (Math.random() - .5) * 160, girl.y + (Math.random() - .5) * 100]); eruptAt(pts, 30, .9, 1, '#dff2ff'); }
      else if (n.t > 1.1) { n.st = 'skid'; n.t = 0; } }
    else if (n.st === 'skid') { move(n, n.dd[0] * 340 * (1 - n.t / .5) * dt, n.dd[1] * 340 * (1 - n.t / .5) * dt, 20); if (n.t > .5) { n.st = 'walk'; n.cd = 1; } }
    else if (n.st === 'dizzy') { if (n.t > 1.8) { n.st = 'walk'; n.cd = .8; } }
    else if (n.st === 'slam') { if (n.t > .7 && !n.did) { n.did = 1; SFX.slam(); shake = 6; for (let k = 0; k < 3; k++) { const R = 50 + k * 50, N = 6 + k * 4, pts = []; for (let q = 0; q < N; q++) { const a = q / N * 6.28 + k; pts.push([n.x + Math.cos(a) * R, n.y + Math.sin(a) * R * .7]); } later(k * .3, () => eruptAt(pts, 22, .5, 1, '#dff2ff')); } } if (n.t > 2) { n.st = 'walk'; n.cd = 1; } }
    else if (n.st === 'growl') { if (n.t > .8 && !n.did) { n.did = 1; tone(120, 60, .8, 'sawtooth', .08); shake = 5; shockwave(n.x, n.y, 220, 170, 1); if (Math.hypot(girl.x - n.x, girl.y - n.y) < 170) girl.slowT = Math.max(girl.slowT || 0, 2.5); } if (n.t > 1.4) { n.st = 'walk'; n.cd = 1; } }
    else if (n.st === 'snow') { if (n.t > .5 && !n.did) { n.did = 1; const a = Math.atan2(girl.y - 16 - (n.y - 30), girl.x - n.x); for (const o of p >= 2 ? [-.3, -.1, .1, .3] : [-.25, 0, .25]) fshot(n.x, n.y - 30, Math.cos(a + o) * 160, Math.sin(a + o) * 160, { col: '#eef6ff', r: 9, slow: 2 }); SFX.swing(); } if (n.t > 1) { n.st = 'walk'; n.cd = 1; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, f = n.face;
    if (n.st === 'cprep') { g.strokeStyle = `rgba(255,90,60,${.3 + .5 * Math.min(1, n.t / .6)})`; g.lineWidth = 20; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + n.dd[0] * 300, y - 8 + n.dd[1] * 300); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, 30, 9, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { g.fillStyle = '#b8c8d8'; g.beginPath(); g.ellipse(x, y - 8, 30, 10, 0, 0, 7); g.fill(); g.fillStyle = '#6a7a8a'; g.fillRect(x - 6, y - 14, 12, 4); return; }
      const pr = (n.st === 'cprep' || n.st === 'slam' && n.t < .7) && (n.t * 12 | 0) % 2, st = n.st === 'walk' ? Math.sin(n.t * 6) * 2 : 0;
      g.fillStyle = '#8a9aaa'; for (const [ox, s2] of [[-18, 1], [-6, -1], [8, 1], [20, -1]]) g.fillRect(x + ox + st * s2, y - 14, 8, 14);
      g.fillStyle = pr ? '#ffffff' : '#e4eef8'; g.beginPath(); g.ellipse(x, y - 28, 30, 18, 0, 0, 7); g.fill();
      g.fillStyle = '#c4d4e4'; for (let k = 0; k < 4; k++) g.fillRect(x - 20 + k * 11, y - 40, 2, 20);
      g.fillStyle = '#e4eef8'; g.beginPath(); g.ellipse(x + f * 28, y - 34, 13, 11, 0, 0, 7); g.fill(); g.fillStyle = '#6a7a8a'; g.fillRect(x + f * 34 - 4, y - 30, 10, 5);
      g.fillStyle = '#ff4a4a'; g.fillRect(x + f * 30 - 1, y - 38, 3, 3); g.fillStyle = '#e4eef8'; g.fillRect(x + f * 20 - 3, y - 46, 6, 5);
    }, n.flash > 0);
    if (n.st === 'dizzy' && !dead) stars(x, y - 56);
  },
  defeat(n) { midDefeat(n, 'axe4'); },
};

// ================= ボス：冷凍機 =================
window.makeFrostworks = (x, y) => ({ kind: 'frostworks', x, y, hx: x, hy: y, hp: 16000, maxHp: 16000, st: 'sleep', t: 0, cd: 2, stun: 0, flash: 0, vx: 0, vy: 0, face: 1, core: 0, combo: 0, aim: Math.PI / 2 });
FOES.frostworks = {
  boss: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0, sum: [[12, ['snowman']], [9, ['snowman', 'bat']], [7, ['snowman', 'snowman', 'bat', 'bat']]] },
  hit: n => ({ x: n.x, y: n.y - 34, r: 34 }),
  armor: n => n.core > 0 ? { mul: 1.8, armored: false } : { mul: .4, armored: true },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.core = Math.max(0, n.core - dt);
    if (n.st === 'sleep') { if (SK.bossOn) { n.st = 'wake'; n.t = 0; SFX.alert(); for (let k = 0; k < 4; k++) tone(160, 90, .7, 'sawtooth', .07, k * .3); } return; }
    if (n.st === 'wake') { if (n.t > 1.5) { n.st = 'idle'; n.cd = 1; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3;
    // 体力が6割を切ると、部屋じゅうの床を凍らせる（ここから先は滑る）
    if (p >= 2 && !S6.allIce) { S6.allIce = true; SFX.hiss(); dirty = true; n.st = 'freezeAll'; n.t = 0; for (let k = 0; k < 40; k++) steam(n.x + (Math.random() - .5) * 400, n.y + Math.random() * 300); rings.push({ x: n.x, y: n.y - 20, r: 520, t: 0, dur: 1.2, wave: true }); }
    if (n.st === 'freezeAll') { if (n.t > 1.2) { n.st = 'idle'; n.cd = .4; } return; }
    n.aim = Math.atan2(girl.y - (n.y - 20), girl.x - n.x);
    // 歩く：部屋の中を少女へ寄っていく（離れて撃ち続けても、向こうから来る）
    const far = d > 230; if (far) n.farT = (n.farT || 0) + dt; else n.farT = 0;
    if (!['vent', 'skate', 'bliz'].includes(n.st) && d > 110) { const sp = (p >= 3 ? 90 : p >= 2 ? 70 : 55) * (far ? 1.4 : 1) * dt; n.x += dx / d * sp; n.y += dy / d * sp; }
    n.x = Math.max((ARENA6[0] + 3) * TS, Math.min((ARENA6[2] - 2) * TS, n.x)); n.y = Math.max((ARENA6[1] + 3.5) * TS, Math.min((ARENA6[3] - 1.5) * TS, n.y));
    if (n.st === 'idle') { n.cd -= dt; if (n.cd <= 0) { n.t = 0; n.did = 0; n.combo++; const r = Math.random();
        if (n.combo % 4 === 0) { n.st = 'vent'; SFX.hiss(); }
        else if (p >= 2 && n.combo % 6 === 3) { n.st = 'bliz'; SFX.hiss(); const A = ARENA6; n.safe = []; for (let k = 0; k < 40 && n.safe.length < 2; k++) { const x = (A[0] + 2 + Math.random() * (A[2] - A[0] - 4)) * TS, y = (A[1] + 3 + Math.random() * (A[3] - A[1] - 5)) * TS; if (!solidAt(x / TS | 0, y / TS | 0) && Math.hypot(x - n.x, y - n.y) > 120 && n.safe.every(q => Math.hypot(q[0] - x, q[1] - y) > 200)) n.safe.push([x, y]); } }
        else if (far && (r < .45 || n.farT > 3)) { n.st = 'icicles'; n.farT = 0; }
        else if (r < (far ? .8 : .25)) { n.st = 'skate'; n.sk = null; rings.push({ x: n.x, y: n.y - 20, r: 70, t: 0, dur: .6, warn: true }); }
        else if (r < .55) { n.st = 'breath'; rings.push({ x: n.x, y: n.y - 20, r: 60, t: 0, dur: .7, warn: true }); }
        else if (r < .8) n.st = 'hail'; else n.st = 'balls'; } }
    // 遠くへ、つららを雨のように落とす（少女のまわりと、部屋じゅうに）
    else if (n.st === 'icicles') { if (!n.did) { n.did = 1; SFX.hiss(); const N = 8 + 4 * p; for (let k = 0; k < N; k++) { const near = k < N / 2, a = Math.random() * 6.28, rr = near ? 20 + Math.random() * 90 : 0; const x = near ? girl.x + Math.cos(a) * rr : (ARENA6[0] + 1 + Math.random() * (ARENA6[2] - ARENA6[0] - 1)) * TS, y = near ? girl.y + Math.sin(a) * rr * .7 : (ARENA6[1] + 2 + Math.random() * (ARENA6[3] - ARENA6[1] - 2)) * TS; if (!solidAt(x / TS | 0, (y - 4) / TS | 0)) S6.ice.push({ x, y, t: 0, warn: .95 + k * .05 }); } S6.ice.push({ x: girl.x, y: girl.y, t: 0, warn: 1.15 }); } if (n.t > 1.6) { n.st = 'idle'; n.cd = p >= 3 ? .5 : .8; } }
    // 氷の上を滑って体当たり（壁にぶつかるまで止まらない）
    else if (n.st === 'skate') {
      if (n.t > .6 && !n.sk) { const a = Math.atan2(girl.y - n.y, girl.x - n.x), v = p >= 3 ? 480 : 400; n.sk = { vx: Math.cos(a) * v, vy: Math.sin(a) * v }; SFX.swing(); }
      if (n.sk) { const ox = n.x, oy = n.y; n.x += n.sk.vx * dt; n.y += n.sk.vy * dt; const cx = Math.max((ARENA6[0] + 3) * TS, Math.min((ARENA6[2] - 2) * TS, n.x)), cy = Math.max((ARENA6[1] + 3.5) * TS, Math.min((ARENA6[3] - 1.5) * TS, n.y)); const wall = cx !== n.x || cy !== n.y; n.x = cx; n.y = cy;
        if (Math.random() < .6) parts.push({ x: ox + (Math.random() - .5) * 40, y: oy, vx: 0, vy: -6, life: .9, col: 'rgba(200,235,255,.7)', g: 0 });
        if (Math.hypot(girl.x - n.x, girl.y - n.y + 10) < 50) hurtGirl(1, n.x, n.y);
        if (wall || n.t > 2) { if (wall) { shake = 6; SFX.thunk(); eruptAt([[n.x, n.y + 10], [n.x - 60, n.y + 30], [n.x + 60, n.y + 30]], 30, .5, 1, '#dff2ff'); } n.st = 'idle'; n.cd = p >= 3 ? .5 : .9; } } }
    // 吹雪：部屋じゅうが凍りつく。床に浮かぶ暖かい輪の中に入っていないと、凍えて大きく削られる
    else if (n.st === 'bliz') { if (n.t > 1.8 && !n.did) { n.did = 1; noise(1.4, .08, 2500); shake = 8; for (let k = 0; k < 60; k++) parts.push({ x: (ARENA6[0] + 1 + Math.random() * (ARENA6[2] - ARENA6[0])) * TS, y: (ARENA6[1] + 1 + Math.random() * (ARENA6[3] - ARENA6[1])) * TS, vx: 60, vy: 20, life: 1, col: 'rgba(235,248,255,.8)', g: 0 }); if (!n.safe.some(q => Math.hypot(girl.x - q[0], girl.y - q[1]) < 48)) { girl.inv = 0; hurtGirl(1, n.x, n.y); girl.slowT = Math.max(girl.slowT || 0, 3); } } if (n.t > 2.6) { n.st = 'idle'; n.cd = .7; n.safe = null; } }
    else if (n.st === 'breath') { if (n.t > .7 && !n.did) { n.did = 1; const a0 = n.aim - .9; sweepBeam(n.x, n.y - 20, 260, a0, p >= 3 ? 1.5 : 1.1, 1.6, 1); if (p >= 2) sweepBeam(n.x, n.y - 20, 260, a0 + 1.8, -(p >= 3 ? 1.5 : 1.1), 1.6, 1); noise(1.2, .04, 3000); } if (n.t > 2.5) { n.st = 'idle'; n.cd = p >= 3 ? .6 : 1; } }
    else if (n.st === 'hail') { if (!n.did) { n.did = 1; const pts = [[girl.x, girl.y]]; for (let k = 0; k < 4 + 2 * p; k++) { const a = Math.random() * 6.28, rr = 40 + Math.random() * 110; pts.push([girl.x + Math.cos(a) * rr, girl.y + Math.sin(a) * rr * .7]); } eruptAt(pts, 32, 1, 1, '#dff2ff'); } if (n.t > 1.4) { n.st = 'idle'; n.cd = p >= 3 ? .6 : 1; } }
    else if (n.st === 'balls') { if (n.t > .5 && !n.did) { n.did = 1; const N = p >= 3 ? 16 : 10; for (let k = 0; k < N; k++) { const a = k / N * 6.28 + Math.random() * .2; fshot(n.x, n.y - 30, Math.cos(a) * 140, Math.sin(a) * 140, { col: '#eef6ff', r: 7, slow: 1.5 }); } SFX.swing(); } if (n.t > 1.1) { n.st = 'idle'; n.cd = p >= 3 ? .6 : 1; } }
    else if (n.st === 'vent') { if (n.t > .5 && n.core <= 0 && !n.did) { n.did = 1; n.core = 3.2; for (let k = 0; k < 20; k++) steam(n.x + (Math.random() - .5) * 50, n.y - 40); } if (n.t > 3.8) { n.st = 'idle'; n.cd = .8; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, open = n.core > 0;
    if (n.st === 'bliz' && n.safe) { const k = Math.min(1, n.t / 1.8); g.fillStyle = `rgba(200,230,255,${.08 + .22 * k + (n.t > 1.8 ? .3 : 0)})`; g.fillRect(ARENA6[0] * TS, ARENA6[1] * TS, (ARENA6[2] - ARENA6[0] + 1) * TS, (ARENA6[3] - ARENA6[1] + 1) * TS);
      for (const [sx, sy] of n.safe) { g.fillStyle = `rgba(255,170,90,${.25 + .15 * Math.sin(time * 8)})`; g.beginPath(); g.ellipse(sx, sy, 48, 34, 0, 0, 7); g.fill(); g.strokeStyle = '#ffb060'; g.lineWidth = 2; g.beginPath(); g.ellipse(sx, sy, 48, 34, 0, 0, 7); g.stroke(); g.fillStyle = (time * 10 | 0) % 2 ? '#ffd166' : '#ff8a3d'; g.fillRect(sx - 3, sy - 10, 6, 8); } }
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 52, 14, 0, 0, 7); g.fill();
    flashDraw(() => {
      g.fillStyle = dead ? '#3a4450' : '#5a6a7a'; g.fillRect(x - 48, y - 60, 96, 60); g.fillStyle = dead ? '#4a5460' : '#7a8a9a'; g.fillRect(x - 48, y - 60, 96, 6);
      g.fillStyle = '#c8e4f4'; for (let k = 0; k < 6; k++) g.fillRect(x - 46 + k * 17, y - 54, 3, 6 + (k * 7) % 9);
      for (const s2 of [-1, 1]) { g.fillStyle = '#4a5866'; g.fillRect(x + s2 * 40 - 8, y - 84, 16, 30); g.fillStyle = '#8ab0c8'; g.fillRect(x + s2 * 40 - 6, y - 82, 12, 4); }
      g.fillStyle = '#1a2230'; g.fillRect(x - 16, y - 44, 32, 30);
      if (open) { g.fillStyle = (time * 10 | 0) % 2 ? '#7fe6ff' : '#e8fbff'; g.fillRect(x - 13, y - 41, 26, 24); } else { g.fillStyle = '#6a7a8a'; for (let k = 0; k < 4; k++) g.fillRect(x - 16, y - 44 + k * 8, 32, 5); }
      // 吹き出し口（少女の方を向く）
      g.save(); g.translate(x, y - 66); g.rotate(n.aim); g.fillStyle = '#3a4656'; g.fillRect(-6, -7, 30, 14); g.fillStyle = dead ? '#2a3440' : '#9fd8ec'; g.fillRect(22, -5, 5, 10); g.restore();
      g.fillStyle = dead ? '#3a2020' : '#7fe6ff'; g.fillRect(x - 30, y - 70, 6, 4); g.fillRect(x + 24, y - 70, 6, 4);
    }, n.flash > 0);
    if (!dead && Math.random() < .3) parts.push({ x: x + (Math.random() - .5) * 90, y: y - 60, vx: (Math.random() - .5) * 10, vy: -10, life: .8, col: 'rgba(220,240,255,.6)', g: 0 });
  },
  defeat(n) { bossDown(n); S6.allIce = false; S6.ice.length = 0; },
};

defineStage(6, {
  build: build6, start: [6, 7], cp: [4.5, 4.6], benches: [[3, 3, 4.5, 4.6], [22, 31, 23.5, 32.6]],
  loot: { '20,16': 'w:flamer4', '27,16': 'card', '41,3': 'w:dagger4', '60,27': 'card', '28,31': 'goldgear' },
  spawn(E) {
    E(makeSnowman, [[26, 7], [34, 6], [48, 9], [53, 14], [45, 18], [36, 32], [54, 33], [48, 41], [16, 6]]);
    E(makeBat, [[30, 8], [55, 4], [40, 40], [57, 31], [24, 14]]); E(makePickman, [[22, 15], [56, 10], [50, 18], [42, 34]]);
    E(makeGolem, [[38, 41], [57, 40]]); E(makeBrute, [[48, 14]]); E(makeSpider, [[21, 15], [47, 4], [58, 19], [33, 34]]); E(makeSentry, [[60, 15]]);
  },
  mid: { make: makeYeti, at: [46, 34] }, boss: { make: makeFrostworks, at: [10, 30] }, arena: ARENA6, needMid: true, stairs: [10, 24],
  lantern: 80, tint: 'rgba(120,170,230,.12)', floorTint: 'rgba(150,210,255,.15)',
  solid: s6solid, sight: s6sight, tile: s6tile,
  objs(objs) {
    for (const v of VENTS6) { const st = vent6(v); if (st === 'idle') continue; objs.push({ y: v.y1 * TS, d: () => { const X = v.x * TS, y0 = v.y0 * TS, y1 = v.y1 * TS; if (st === 'warn') { g.fillStyle = `rgba(160,220,255,${.08 + .1 * ((time * 10 | 0) % 2)})`; g.fillRect(X, y0, 64, y1 - y0); } else for (let yy = y0; yy < y1; yy += 8) { const w = 24 + Math.sin(time * 20 + yy) * 6; g.fillStyle = `rgba(220,240,255,${.35 + .2 * Math.sin(yy + time * 30)})`; g.fillRect(X + 32 - w, yy, w * 2, 8); } } }); }
    for (const r of S6.ice) objs.push({ y: r.y + 2, d: () => { const k = Math.min(1, r.t / r.warn); if (r.t < r.warn) { g.fillStyle = `rgba(0,0,0,${.15 + .4 * k})`; g.beginPath(); g.ellipse(r.x, r.y, 5 + 10 * k, 3 + 4 * k, 0, 0, 7); g.fill(); const fy = r.y - 200 * (1 - k); g.fillStyle = '#c8e8ff'; g.beginPath(); g.moveTo(r.x - 4, fy - 24); g.lineTo(r.x + 4, fy - 24); g.lineTo(r.x, fy); g.closePath(); g.fill(); } else { g.fillStyle = 'rgba(200,232,255,.7)'; g.fillRect(r.x - 6, r.y - 2, 12, 3); } } });
  },
  interact(L) { if (girl.coal) { const x = adjTile('X', 1); if (x) L.push({ p: [girl.x, girl.y], act: () => { melt(x[0], x[1]); girl.coal = false; } }); } },
  explode(x, y, R) { meltNear(x, y, R + 10); },
  onStart() { Object.assign(S6, { mx: 0, my: 0, ax: girl.x, ay: girl.y, allIce: false, ice: [], iceT: 2 }); },
  onRespawn() { S6.allIce = false; S6.ice.length = 0; S6.mx = S6.my = 0; S6.ax = girl.x; S6.ay = girl.y; },
  update(dt) {
    if (mode !== 'play') { S6.ax = girl.x; S6.ay = girl.y; return; }
    // 滑る床：入力で動いた分の勢いが残る
    const onIce = at(girl.x / TS | 0, (girl.y - 4) / TS | 0) === 'I' || (S6.allIce && inRect(girl.x, girl.y, ARENA6));
    const vx = (girl.x - S6.ax) / Math.max(dt, .001), vy = (girl.y - S6.ay) / Math.max(dt, .001), k = Math.pow(.3, dt);
    if (onIce) { S6.mx = S6.mx * k + vx * (1 - k); S6.my = S6.my * k + vy * (1 - k); const sp = Math.hypot(S6.mx, S6.my); if (sp > 260) { S6.mx *= 260 / sp; S6.my *= 260 / sp; } move(girl, S6.mx * dt * .85, S6.my * dt * .85, 6); }
    else { S6.mx *= Math.pow(.001, dt); S6.my *= Math.pow(.001, dt); }
    S6.ax = girl.x; S6.ay = girl.y;
    // 冷気の吹き出し口
    // 吹き出し口の冷気：当たると凍えて痛み（1）、足が遅くなり、下へ吹き飛ばされる
    for (const v of VENTS6) if (vent6(v) === 'blow' && girl.x >= v.x * TS - 4 && girl.x < (v.x + 2) * TS + 4 && girl.y > v.y0 * TS && girl.y < (v.y1 + .5) * TS) { girl.slowT = Math.max(girl.slowT || 0, 2.5); if (!(girl.inv > 0)) { hurtGirl(1, girl.x, (v.y0 - 1) * TS); girl.kx *= .4; girl.ky = 260; for (let q = 0; q < 8; q++) sparks(girl.x, girl.y - 16, '#dff2ff', 1); } }
    // 火で氷を溶かす：地面の炎・火の弾
    for (const f of flames) meltNear(f.x, f.y - 10, 20);
    for (const b of bolts) if (b.kind === 'jet' || b.fire) meltNear(b.x, b.y + 10, 14);
    if (girl.coal && S.eq.fam === 'wyvern') { /* 飛竜がいれば、近くの氷も少しずつ溶ける */ }
    // つらら：北の倉（雪の広間）で、天井から落ちてくる
    if (inRect(girl.x, girl.y, STORE6)) { S6.iceT -= dt; if (S6.iceT <= 0) { S6.iceT = 1.6 + Math.random(); const x = girl.x + (Math.random() - .5) * 160, y = girl.y + (Math.random() - .5) * 110; if (!solidAt(x / TS | 0, y / TS | 0)) S6.ice.push({ x, y, t: 0, warn: .9 }); } }
    for (let i = S6.ice.length - 1; i >= 0; i--) { const r = S6.ice[i], was = r.t < r.warn; r.t += dt; if (was && r.t >= r.warn) { sndAt(r.x, r.y, SFX.thunk); for (let q = 0; q < 8; q++) sparks(r.x, r.y - 4, '#dff2ff', 1); if (Math.hypot(girl.x - r.x, (girl.y - r.y) * 1.3) < 18) hurtGirl(1, r.x, r.y - 10); } if (r.t > r.warn + 2) S6.ice.splice(i, 1); }
  },
  lights(L) { for (const v of VENTS6) if (vent6(v) === 'blow') L.push({ x: (v.x + 1) * TS, y: (v.y0 + 2) * TS, r: 60 }); const fw = enemies.find(e => e.kind === 'frostworks' && e.st === 'bliz' && e.safe); if (fw) for (const [x, y] of fw.safe) L.push({ x, y, r: 90 }); },
});

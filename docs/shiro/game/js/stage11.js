// 夜明けの城 — ステージ11「厨房」（第2章のはじまり）
// 城の一階の大厨房。もう誰も食べない宴のために、カラクリの料理番たちが今も料理を作り続けている。
// 仕掛け：
//   かまど（北の壁）… 決まった拍子で、下の通路へ炎を吐く。調理台の陰は炎が届かない。炎は敵も焼く（おびき寄せるとよい）
//   回る串 … 焼き場の大きな串が回り続ける。腕に当たると痛い。叩くと串が止まる（しばらくのあいだ）
//   大鍋の蒸気 … 鍋がときどき蒸気を噴く。熱くて足が遅くなる
// 中ボス：大鍋の番人（足の生えた大鍋。煮え湯をまき、蓋を投げる。傾けて中身を注いだあとは、底の火が見えて弱い）
// ボス：料理長（四本の腕：包丁・肉切り包丁・フライパン・おたま。味見の間は、うっとりして無防備）
'use strict';
const S11 = { spits: [], steam: [], pans: [], stopT: {} };
// 北の壁のかまど（x は左のマス。2マス幅）。ph は拍子のずれ
const OVENS11 = [19, 24, 29, 34, 39, 44].map((x, i) => ({ x, y: 22, ph: (i % 3) * 1.15 + (i >> 1) * .3 }));
// ボスの部屋のかまど（体力が減ると火が入る）
const BOVENS11 = [4, 9, 14, 19].map((x, i) => ({ x, y: 2, ph: i * .7 }));
const ARENA11 = [2, 2, 22, 18], POTS11 = [[27, 8], [40, 8], [27, 15], [40, 15]];
const SPITS11 = [{ cx: 53, cy: 29, len: 3.4, spd: .9 }, { cx: 57, cy: 36, len: 3.4, spd: -1.1 }];
// かまどの拍子：4秒ごとに 0.8秒の予告 → 1.2秒炎
const oven11 = (o, T = 4) => { const t = (time + o.ph) % T; return t < 1.2 ? 'fire' : t > T - .8 ? 'warn' : 'idle'; };
// 炎が下へ届く長さ（固い所で止まる）
function ovenReach11(o) { let y = o.y + 1; while (y < MH && !solidAt(o.x, y) && !solidAt(o.x + 1, y) && y - o.y < 20) y++; return y; }

// 地図：南西の食料庫（入口）→ 大厨房（北の壁のかまどの前を、調理台の陰を伝って抜ける）→ 南東の焼き場（回る串）
//       → 北へ上がって東の貯蔵室 → 西の大鍋の間（中ボス）→ さらに西の宴の厨房（ボス）
function build11() {
  const m = blankMap(64, 44);
  room(m, 2, 30, 14, 41); m[31][3] = 'W'; for (const x of [5, 11]) m[30][x] = 'T';
  for (const [x, y] of [[3, 40], [4, 40], [13, 40], [13, 39]]) m[y][x] = 'k'; for (const [x, y] of [[13, 32], [12, 32]]) m[y][x] = 'o';
  fillM(m, 15, 35, 16, 37, '.');
  // 大厨房：北の壁にかまど。調理台（2）がところどころ炎をさえぎる
  room(m, 17, 22, 46, 41); for (const o of OVENS11) m[o.y][o.x] = m[o.y][o.x + 1] = '1';
  for (const [x0, y0] of [[19, 30], [29, 30], [39, 30], [24, 36], [34, 36], [44, 36]]) fillM(m, x0, y0, x0 + 1, y0 + 1, '2');
  for (const [x, y] of [[17, 40], [46, 23], [46, 40]]) m[y][x] = 'o';
  fillM(m, 47, 34, 48, 36, '.');
  // 焼き場：回る大串。真ん中の軸（4）は固い。床の下に火
  room(m, 49, 24, 61, 41); for (const s of SPITS11) m[s.cy][s.cx] = '4'; for (const x of [51, 59]) m[24][x] = 'T'; m[40][60] = 'h';
  // 北へ上がる通路と、東の貯蔵室（棚と樽）
  fillM(m, 55, 19, 56, 24, '.'); room(m, 46, 6, 61, 18); m[7][59] = 'W'; for (const x of [49, 55]) m[6][x] = 'T';
  for (const [x, y] of [[47, 8], [48, 8], [47, 9], [52, 17], [53, 17], [60, 9], [60, 10], [60, 11]]) m[y][x] = 'k';
  fillM(m, 50, 11, 54, 12, '2');
  fillM(m, 45, 10, 45, 12, '.');
  // 大鍋の間（中ボス）
  room(m, 24, 4, 44, 18); for (const [x, y] of POTS11) fillM(m, x, y, x + 1, y + 1, '3'); for (const x of [28, 34, 40]) m[4][x] = 'T';
  // 宴の厨房（ボス）。中ボスを倒すと西の扉が開く
  fillM(m, 23, 9, 23, 12, 'Z'); room(m, 2, 2, 22, 18); for (const o of BOVENS11) m[o.y][o.x] = m[o.y][o.x + 1] = '1';
  for (const [x, y] of [[2, 17], [22, 17]]) m[y][x] = 'h';
  for (const [x, y] of [[13, 38], [44, 26], [60, 40], [47, 17], [26, 17]]) m[y][x] = 'c';
  for (const [x, y] of [[3, 33], [18, 23], [60, 25], [61, 7], [43, 5]]) m[y][x] = 'o';
  return m;
}
const s11solid = c => c === '1' || c === '2' || c === '3' || c === '4' ? true : undefined;
const s11sight = c => c === '2' || c === '4' ? false : c === '1' || c === '3' ? true : undefined;
function s11tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  if (c === '.' || c === 'h') { // 白と黒の市松のタイル（厨房らしく）
    gg.fillStyle = (x + y) % 2 ? '#3a3640' : '#4a4652'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = 'rgba(255,255,255,.04)'; gg.fillRect(X, Y, TS, 2); gg.fillStyle = 'rgba(0,0,0,.18)'; gg.fillRect(X, Y + TS - 2, TS, 2); return c === '.'; }
  if (c === '1') { // かまど：煉瓦の口
    wallTile(gg, x, y); gg.fillStyle = '#6a3a2a'; gg.fillRect(X + 2, Y + 6, TS - 4, TS - 6); gg.fillStyle = '#8a4a32'; for (let k = 0; k < 3; k++) gg.fillRect(X + 2, Y + 8 + k * 8, TS - 4, 1);
    gg.fillStyle = '#1a0a06'; gg.beginPath(); gg.arc(X + (x % 2 ? 0 : TS), Y + TS, 14, Math.PI, 0); gg.fill(); return true; }
  if (c === '2') { // 調理台：木の天板と脚
    gg.fillStyle = (x + y) % 2 ? '#3a3640' : '#4a4652'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#5a3a22'; gg.fillRect(X + 1, Y - 8, TS - 2, TS); gg.fillStyle = '#8a5a32'; gg.fillRect(X + 1, Y - 8, TS - 2, 5);
    gg.fillStyle = '#2a1a10'; gg.fillRect(X + 3, Y + TS - 8, 3, 8); gg.fillRect(X + TS - 6, Y + TS - 8, 3, 8);
    if ((x * 7 + y) % 3 === 0) { gg.fillStyle = '#c8d0e0'; gg.fillRect(X + 8, Y - 6, 12, 2); gg.fillStyle = '#6a4428'; gg.fillRect(X + 20, Y - 6, 5, 2); } else { gg.fillStyle = '#9ad06a'; gg.beginPath(); gg.arc(X + 12, Y - 3, 4, 0, 7); gg.fill(); gg.fillStyle = '#d84a3a'; gg.beginPath(); gg.arc(X + 21, Y - 3, 3, 0, 7); gg.fill(); }
    return true; }
  if (c === '3') { gg.fillStyle = (x + y) % 2 ? '#3a3640' : '#4a4652'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = 'rgba(0,0,0,.35)'; gg.fillRect(X, Y, TS, TS); return true; } // 大鍋は objs で描く
  if (c === '4') { gg.fillStyle = (x + y) % 2 ? '#3a3640' : '#4a4652'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#2a1a12'; gg.beginPath(); gg.arc(X + 16, Y + 20, 15, 0, 7); gg.fill(); gg.fillStyle = '#ff7a3d'; for (let k = 0; k < 4; k++) gg.fillRect(X + 6 + k * 6, Y + 18, 3, 6); gg.fillStyle = '#5a5a66'; gg.fillRect(X + 12, Y + 2, 8, 22); return true; }
  return false;
}

// ================= 雑魚：料理番人形 =================
// 白い帽子と前掛けの人形。離れていれば包丁を三本投げ、近いとフライパンで叩く
window.makeCook = (x, y) => mk('cook', x, y, 40, { face: 1 });
FOES.cook = {
  kb: 60, fade: 1, hit: n => ({ x: n.x, y: n.y - 22, r: 11 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'idle') { n.wob = (n.wob || 0) + dt; if (seesGirl(n, 240)) { n.st = 'walk'; n.cd = .6; } return; }
    n.face = dx >= 0 ? 1 : -1; n.cd -= dt;
    if (n.st === 'walk') { if (d > 70) move(n, dx / d * 70 * dt, dy / d * 70 * dt, 8); else if (d < 34) move(n, -dx / d * 40 * dt, -dy / d * 40 * dt, 8);
      if (n.cd <= 0) { n.t = 0; n.st = d < 60 ? 'pan' : 'throw'; } }
    else if (n.st === 'throw') { if (n.t > .45 && !n.did) { n.did = 1; const a = Math.atan2(girl.y - 16 - (n.y - 26), girl.x - n.x); for (const o of [-.22, 0, .22]) fshot(n.x, n.y - 26, Math.cos(a + o) * 170, Math.sin(a + o) * 170, { col: '#d8e0ee', r: 4, knife: 1 }); SFX.swing(); } if (n.t > .8) { n.st = 'walk'; n.cd = 1.8 + Math.random(); n.did = 0; } }
    else if (n.st === 'pan') { if (n.t > .4 && !n.did) { n.did = 1; SFX.thunk(); rings.push({ x: n.x + n.face * 18, y: n.y, r: 30, t: 0, dur: .25, wave: true }); if (Math.hypot(girl.x - n.x - n.face * 18, girl.y - n.y) < 36) hurtGirl(1, n.x, n.y); } if (n.t > .8) { n.st = 'walk'; n.cd = 1.4; n.did = 0; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, f = n.face, bob = n.st === 'walk' ? Math.abs(Math.sin(n.t * 9)) * 2 : 0; shadow(x, y, 10);
    flashDraw(() => {
      if (dead) { g.fillStyle = '#efe6d2'; g.fillRect(x - 10, y - 5, 20, 5); g.fillStyle = '#8a8a9a'; g.fillRect(x + 4, y - 8, 8, 3); return; }
      g.fillStyle = '#3a3440'; g.fillRect(x - 6, y - 8, 4, 8); g.fillRect(x + 2, y - 8, 4, 8);
      g.fillStyle = '#c8c0b0'; g.fillRect(x - 8, y - 26 - bob, 16, 18); g.fillStyle = '#efe6d2'; g.fillRect(x - 7, y - 22 - bob, 14, 15); g.fillStyle = '#c84a3a'; g.fillRect(x - 7, y - 22 - bob, 14, 2);
      g.fillStyle = '#e8d8c0'; g.beginPath(); g.arc(x, y - 32 - bob, 7, 0, 7); g.fill(); g.fillStyle = '#2a2230'; g.fillRect(x - 3 + f * 2, y - 33 - bob, 2, 2); g.fillRect(x + 1 + f * 2, y - 33 - bob, 2, 2);
      // 白い帽子
      g.fillStyle = '#f8f4ec'; g.fillRect(x - 6, y - 42 - bob, 12, 6); g.beginPath(); g.arc(x - 4, y - 44 - bob, 4, 0, 7); g.arc(x + 4, y - 44 - bob, 4, 0, 7); g.arc(x, y - 46 - bob, 5, 0, 7); g.fill();
      // 手：投げる前は包丁、叩く前はフライパン
      if (n.st === 'pan') { const sw = Math.min(1, n.t / .4); g.save(); g.translate(x + f * 8, y - 24 - bob); g.rotate(f * (-1.6 + sw * 2.2)); g.fillStyle = '#3a3440'; g.fillRect(0, -2, 10, 3); g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(16, 0, 8, 6, 0, 0, 7); g.fill(); g.restore(); }
      else { g.fillStyle = '#d8e0ee'; g.fillRect(x + f * 9, y - 30 - bob - (n.st === 'throw' ? 6 : 0), f * 3, 9); g.fillStyle = '#6a4428'; g.fillRect(x + f * 9, y - 22 - bob - (n.st === 'throw' ? 6 : 0), f * 3, 4); }
    }, n.flash > 0);
  },
  defeat(n) { SFX.wound(); n.st = 'dead'; lootMats(n, 6, 16); cardDrop(n, .08); },
};

// ================= 雑魚：鍋蓋兵 =================
// 大きな鍋蓋の盾を前に構えて、じりじり近づく。正面からはほとんど効かない（横か後ろへ回るか、爆発で）
window.makePotlid = (x, y) => mk('potlid', x, y, 60, { dd: [1, 0] });
FOES.potlid = {
  kb: 20, fade: 1, hit: n => ({ x: n.x, y: n.y - 20, r: 12 }),
  armor: (n, kind, fx2, fy) => { const ux = fx2 - n.x, uy = fy - n.y, d = Math.hypot(ux, uy) || 1; return (ux * n.dd[0] + uy * n.dd[1]) / d > .35 && kind !== 'bomb' && kind !== 'fire' ? { mul: .15, armored: true } : { mul: 1.3, armored: false }; },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'idle') { if (seesGirl(n, 220)) n.st = 'walk'; return; }
    // 盾はゆっくり少女の方へ向き直る
    const a0 = Math.atan2(n.dd[1], n.dd[0]), a1 = Math.atan2(dy, dx); let da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)); const na = a0 + Math.max(-2.2 * dt, Math.min(2.2 * dt, da)); n.dd = [Math.cos(na), Math.sin(na)]; n.face = n.dd[0] >= 0 ? 1 : -1;
    n.cd -= dt;
    if (n.st === 'walk') { if (d > 30) move(n, dx / d * 42 * dt, dy / d * 42 * dt, 9); if (d < 46 && n.cd <= 0) { n.st = 'bash'; n.t = 0; } }
    else if (n.st === 'bash') { if (n.t > .5 && !n.did) { n.did = 1; SFX.thunk(); shake = Math.max(shake, 3); if (d < 50) { hurtGirl(1, n.x, n.y); girl.kx = dx / d * 260; girl.ky = dy / d * 260; } } if (n.t > 1) { n.st = 'walk'; n.cd = 1.6; n.did = 0; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0; shadow(x, y, 11);
    flashDraw(() => {
      if (dead) { g.fillStyle = '#8a8a9a'; g.beginPath(); g.ellipse(x, y - 3, 14, 5, 0, 0, 7); g.fill(); g.fillStyle = '#5a5a66'; g.fillRect(x - 2, y - 7, 4, 3); return; }
      const lunge = n.st === 'bash' ? Math.sin(Math.min(1, n.t / .5) * Math.PI) * 8 : 0;
      g.fillStyle = '#4a4458'; g.fillRect(x - 6, y - 8, 4, 8); g.fillRect(x + 2, y - 8, 4, 8); g.fillStyle = '#6a5a4a'; g.fillRect(x - 8, y - 26, 16, 18); g.fillStyle = '#8a8a9a'; g.beginPath(); g.arc(x, y - 32, 7, 0, 7); g.fill(); g.fillStyle = '#5a5a66'; g.fillRect(x - 7, y - 36, 14, 3);
      // 鍋蓋の盾（向いている方に）
      const sx = x + n.dd[0] * (14 + lunge), sy = y - 20 + n.dd[1] * (8 + lunge * .5);
      g.fillStyle = '#9aa0b0'; g.beginPath(); g.ellipse(sx, sy, 6 + Math.abs(n.dd[1]) * 8, 13 - Math.abs(n.dd[1]) * 4, 0, 0, 7); g.fill(); g.fillStyle = '#c8ccd8'; g.beginPath(); g.ellipse(sx - 1, sy - 3, 3 + Math.abs(n.dd[1]) * 4, 6, 0, 0, 7); g.fill(); g.fillStyle = '#3a3440'; g.fillRect(sx - 2, sy - 2, 4, 4);
    }, n.flash > 0);
  },
  defeat(n) { SFX.armor(); n.st = 'dead'; lootMats(n, 7, 18); cardDrop(n, .1); },
};

// ================= 中ボス：大鍋の番人 =================
window.makeCauldron = (x, y) => mk('cauldron', x, y, 22000, { st: 'sleep', tilt: 0, lid: 1 });
FOES.cauldron = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [11, ['cook']], [8, ['cook', 'potlid']]] },
  hit: n => ({ x: n.x, y: n.y - 34, r: 28 }),
  armor: n => n.st === 'pour' && n.t > .6 ? { mul: 1.9, armored: false } : n.st === 'spin' ? { mul: .35, armored: true } : { mul: .8, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { wakeMid(n); return; }
    if (n.st === 'roar') { if (n.t > 1.2) { n.st = 'walk'; n.cd = 1; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'walk') { if (d > 90) move(n, dx / d * 55 * dt, dy / d * 55 * dt, 22); if (d < 40) hurtGirl(1, n.x, n.y); n.cd -= dt;
      if (n.cd <= 0) { n.t = 0; n.did = 0; const r = Math.random(); n.st = r < .3 ? 'splash' : r < .55 ? (n.lid ? 'lid' : 'splash') : r < .75 ? 'pour' : r < .9 ? 'spin' : 'steam'; if (n.st === 'pour') { n.pa = Math.atan2(dy, dx); } } }
    // 煮え湯をまく：周りへ輪のように
    else if (n.st === 'splash') { if (n.t > .6 && !n.did) { n.did = 1; SFX.hiss(); for (let k = 0; k < 2 + p; k++) { const R = 50 + k * 45, N = 6 + k * 3, pts = []; for (let q = 0; q < N; q++) { const a = q / N * 6.28 + k * .5; pts.push([n.x + Math.cos(a) * R, n.y + Math.sin(a) * R * .7]); } later(k * .25, () => eruptAt(pts, 20, .55, 1, '#e8c070')); } } if (n.t > 1.6) { n.st = 'walk'; n.cd = p >= 3 ? .6 : 1; } }
    // 蓋を投げる：跳ね返りながら戻ってくる円盤
    else if (n.st === 'lid') { if (n.t > .5 && !n.did) { n.did = 1; n.lid = 0; const a = Math.atan2(dy, dx); S11.pans.push({ x: n.x, y: n.y - 40, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, t: 0, home: n, lid: 1, bounce: 2 + p }); SFX.swing(); } if (n.t > .9) { n.st = 'walk'; n.cd = 1; } }
    // 傾けて中身を注ぐ：前に煮え湯の帯。注いでいる間は、底の火が見えて弱い
    else if (n.st === 'pour') { n.tilt = Math.min(1, n.t / .6); if (n.t > .6 && !n.did) { n.did = 1; sweepBeam(n.x, n.y - 20, 190, n.pa - .5, 1, 1.2, 1); if (p >= 2) sweepBeam(n.x, n.y - 20, 190, n.pa + .5, -1, 1.2, 1); SFX.hiss(); } if (n.t > 2.6) { n.st = 'walk'; n.cd = .9; n.tilt = 0; } }
    // 回る：鍋ごと回って突っ込む（硬い）
    else if (n.st === 'spin') { if (n.t > .4) { const sp = p >= 3 ? 230 : 190; move(n, dx / d * sp * dt, dy / d * sp * dt, 22); if (d < 44) hurtGirl(2, n.x, n.y); if (Math.random() < .4) fshot(n.x, n.y - 30, (Math.random() - .5) * 220, (Math.random() - .5) * 220, { col: '#e8c070', r: 4 }); } if (n.t > 2.2) { n.st = 'walk'; n.cd = 1; } }
    else if (n.st === 'steam') { if (n.t > .4 && !n.did) { n.did = 1; S11.steam.push({ x: girl.x, y: girl.y, r: 70, t: 0, life: 4 }); SFX.hiss(); } if (n.t > 1) { n.st = 'walk'; n.cd = .8; } }
    // 蓋はしばらくすると戻る
    if (!n.lid && !S11.pans.some(q => q.lid && q.home === n)) { n.lidT = (n.lidT || 0) + dt; if (n.lidT > 1.5) { n.lid = 1; n.lidT = 0; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, tl = n.tilt || 0, spin = n.st === 'spin' && n.t > .4;
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 36, 10, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(x, y - 10, 34, 14, 0, 0, 7); g.fill(); g.fillStyle = '#c8a050'; g.beginPath(); g.ellipse(x + 20, y - 4, 16, 6, 0, 0, 7); g.fill(); return; }
      const step = n.st === 'walk' ? Math.sin(n.t * 7) * 3 : 0;
      g.fillStyle = '#3a3440'; for (const [ox, s2] of [[-20, 1], [-7, -1], [7, 1], [20, -1]]) g.fillRect(x + ox + step * s2 - 2, y - 14, 5, 14);
      g.save(); g.translate(x, y - 34); g.rotate(spin ? n.t * 14 : n.face * tl * .9);
      g.fillStyle = '#3a3a44'; g.beginPath(); g.ellipse(0, 4, 32, 24, 0, 0, Math.PI); g.fill(); g.fillRect(-32, -10, 64, 14); g.fillStyle = '#5a5a66'; g.fillRect(-36, -12, 72, 5);
      for (const s2 of [-1, 1]) { g.strokeStyle = '#5a5a66'; g.lineWidth = 3; g.beginPath(); g.arc(s2 * 36, -2, 6, 0, 7); g.stroke(); }
      // 中身と、目（二つの泡）
      g.fillStyle = '#c8a050'; g.beginPath(); g.ellipse(0, -12, 30, 7, 0, 0, 7); g.fill(); g.fillStyle = '#ff6a3d'; g.beginPath(); g.arc(-9, -13, 3, 0, 7); g.arc(9, -13, 3, 0, 7); g.fill();
      if (n.lid) { g.fillStyle = '#8a8a9a'; g.beginPath(); g.ellipse(0, -16, 31, 8, 0, Math.PI, 0); g.fill(); g.fillStyle = '#c8ccd8'; g.fillRect(-4, -26, 8, 5); }
      if (tl > .5) { g.fillStyle = '#ff8a3d'; for (let k = 0; k < 4; k++) g.fillRect(-16 + k * 8, 20 + Math.sin(time * 20 + k) * 2, 5, 6); }
      g.restore();
    }, n.flash > 0);
    if (!dead && Math.random() < .3) steam(x + (Math.random() - .5) * 40, y - 50);
  },
  defeat(n) { midDefeat(n, 'flameaxe_7'); },
};

// ================= ボス：料理長 =================
// 四本の腕の大きなカラクリの料理人。白い長い帽子。部屋の真ん中の大鍋で、ときどき味見をする（その間は無防備）
window.makeChef = (x, y) => ({ kind: 'chef', x, y, hx: x, hy: y, hp: 75000, maxHp: 75000, st: 'sleep', t: 0, cd: 2, stun: 0, flash: 0, vx: 0, vy: 0, face: 1, combo: 0, arm: 0 });
FOES.chef = {
  boss: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0, sum: [[13, ['cook']], [10, ['cook', 'potlid']], [8, ['cook', 'cook', 'potlid']]] },
  hit: n => ({ x: n.x, y: n.y - 44, r: 30 }),
  armor: n => n.st === 'taste' && n.t > .5 ? { mul: 2, armored: false } : n.st === 'dizzy' ? { mul: 1.5, armored: false } : { mul: .6, armored: true },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; n.arm += dt * (n.st === 'storm' ? 14 : 3);
    if (n.st === 'sleep') { if (SK.bossOn) { n.st = 'wake'; n.t = 0; SFX.alert(); for (let k = 0; k < 4; k++) tone(330 * [1, 1.25, 1.5, 2][k], 330, .3, 'triangle', .06, k * .18); } return; }
    if (n.st === 'wake') { if (n.t > 1.6) { n.st = 'idle'; n.cd = .8; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1;
    // 体力が減ると、部屋のかまどに火が入る
    S11.bossOven = p >= 2;
    const A = ARENA11; if (!['taste', 'charge', 'storm'].includes(n.st) && d > 120) { const sp = (p >= 3 ? 80 : 60) * dt; move(n, dx / d * sp, dy / d * sp, 20); }
    n.x = Math.max((A[0] + 2) * TS, Math.min((A[2] - 1) * TS, n.x)); n.y = Math.max((A[1] + 4) * TS, Math.min((A[3] - .5) * TS, n.y));
    if (n.st === 'idle') { n.cd -= dt; if (n.cd <= 0) { n.t = 0; n.did = 0; n.combo++; const r = Math.random();
        if (n.combo % 5 === 0) { n.st = 'taste'; SFX.pick(); }
        else if (p >= 3 && n.combo % 4 === 2) n.st = 'storm';
        else n.st = r < .26 ? 'knives' : r < .48 ? 'cleaver' : r < .66 ? 'pans' : r < .84 ? 'eggs' : 'charge';
        if (n.st === 'cleaver') { n.ca = Math.atan2(dy, dx); for (const o of p >= 2 ? [-.5, 0, .5] : [-.35, .35]) lineShot(n.x, n.y - 20, n.ca + o, 330, .75, 2); }
        if (n.st === 'charge') { n.dd = [dx / d, dy / d]; rings.push({ x: n.x, y: n.y, r: 50, t: 0, dur: .6, warn: true }); } } }
    // 包丁の扇：段階ごとに数が増える。三段目は二重
    else if (n.st === 'knives') { const waves = p >= 3 ? 3 : 2; if (n.t > .4 && n.did < waves && n.t > .4 + n.did * .35) { const a = Math.atan2(girl.y - 16 - (n.y - 50), girl.x - n.x), N = 5 + p * 2; for (let k = 0; k < N; k++) { const o = (k - (N - 1) / 2) * .16 + (n.did % 2) * .08; fshot(n.x, n.y - 50, Math.cos(a + o) * 190, Math.sin(a + o) * 190, { col: '#d8e0ee', r: 4, knife: 1 }); } n.did++; SFX.swing(); } if (n.t > 1.5) { n.st = 'idle'; n.cd = p >= 3 ? .5 : .8; } }
    // 肉切り包丁：赤い線の予告のあとに叩きつけ、線に沿って衝撃
    else if (n.st === 'cleaver') { if (n.t > .75 && !n.did) { n.did = 1; SFX.slam(); shake = 8; shockwave(n.x, n.y, 120, 160, 1); } if (n.t > 1.3) { n.st = 'idle'; n.cd = p >= 3 ? .5 : .8; } }
    // 燃えるフライパンケーキ：ゆっくり飛んで、落ちた所が燃える
    else if (n.st === 'pans') { if (n.t > .5 && !n.did) { n.did = 1; for (let k = 0; k < 1 + p; k++) { const a = Math.random() * 6.28, rr = 20 + Math.random() * 110, tx = girl.x + Math.cos(a) * rr * (k ? 1 : 0), ty = girl.y + Math.sin(a) * rr * .7 * (k ? 1 : 0); S11.pans.push({ x: n.x, y: n.y - 60, sx: n.x, sy: n.y - 60, tx, ty, t: 0, dur: 1.1 + k * .15, cake: 1 }); rings.push({ x: tx, y: ty, r: 30, t: 0, dur: 1.1 + k * .15, warn: true }); } SFX.swing(); } if (n.t > 1.6) { n.st = 'idle'; n.cd = p >= 3 ? .5 : .8; } }
    // 卵の爆弾：あちこちに落ちて弾ける
    else if (n.st === 'eggs') { if (!n.did) { n.did = 1; const pts = [[girl.x, girl.y]]; for (let k = 0; k < 4 + p * 2; k++) { const a = Math.random() * 6.28, rr = 30 + Math.random() * 130; pts.push([girl.x + Math.cos(a) * rr, girl.y + Math.sin(a) * rr * .7]); } eruptAt(pts, 28, 1, 1, '#ffe8a0'); } if (n.t > 1.4) { n.st = 'idle'; n.cd = p >= 3 ? .5 : .8; } }
    // 突進：止まりきれずに壁にぶつかると、目を回す
    else if (n.st === 'charge') { if (n.t > .6) { const hit = move(n, n.dd[0] * 330 * dt, n.dd[1] * 330 * dt, 20); if (d < 46) hurtGirl(2, n.x, n.y); if (hit || n.t > 1.6) { if (hit) { n.st = 'dizzy'; n.t = 0; shake = 8; SFX.slam(); } else { n.st = 'idle'; n.cd = .6; } } } }
    else if (n.st === 'dizzy') { if (n.t > 1.6) { n.st = 'idle'; n.cd = .5; } }
    // 味見：おたまで一口。うっとりしている間は無防備（大きく効く）。体力が減るほど短い
    else if (n.st === 'taste') { if (n.t > .5 && !n.did) { n.did = 1; for (let k = 0; k < 6; k++) parts.push({ x: n.x + (Math.random() - .5) * 20, y: n.y - 80, vx: (Math.random() - .5) * 20, vy: -30, life: 1, col: '#ff9ad8', g: 0 }); tone(660, 990, .4, 'sine', .05); } if (n.t > [0, 3.2, 2.6, 2][p]) { n.st = 'idle'; n.cd = .4; } }
    // 嵐：四本の腕の包丁を回しながら、うずまきに投げる
    else if (n.st === 'storm') { n.sp = (n.sp || 0) + dt; if (n.t > .5 && n.sp > .06) { n.sp = 0; for (let q = 0; q < 4; q++) { const a = n.t * 3.2 + q * 1.571; fshot(n.x + Math.cos(a) * 30, n.y - 44 + Math.sin(a) * 20, Math.cos(a) * 160, Math.sin(a) * 160, { col: '#d8e0ee', r: 4, knife: 1 }); } } if (d > 60) move(n, dx / d * 70 * dt, dy / d * 70 * dt, 20); if (n.t > 3.2) { n.st = 'idle'; n.cd = .8; } }
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, f = n.face, taste = n.st === 'taste';
    if (n.st === 'charge' && n.t < .6) { g.strokeStyle = `rgba(255,90,60,${.3 + .5 * n.t / .6})`; g.lineWidth = 22; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + n.dd[0] * 300, y - 10 + n.dd[1] * 300); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 34, 10, 0, 0, 7); g.fill();
    flashDraw(() => {
      if (dead) { g.fillStyle = '#efe6d2'; g.beginPath(); g.ellipse(x, y - 10, 34, 12, 0, 0, 7); g.fill(); g.fillStyle = '#f8f4ec'; g.fillRect(x + 18, y - 14, 18, 10); g.fillStyle = '#8a8a9a'; g.fillRect(x - 30, y - 6, 20, 3); return; }
      const bob = Math.sin(time * 4) * 2;
      // 脚・胴（前掛け）
      g.fillStyle = '#3a3440'; g.fillRect(x - 14, y - 22, 9, 22); g.fillRect(x + 5, y - 22, 9, 22);
      g.fillStyle = '#d8d0c0'; g.fillRect(x - 22, y - 64 + bob, 44, 44); g.fillStyle = '#f8f4ec'; g.fillRect(x - 18, y - 58 + bob, 36, 38); g.fillStyle = '#c84a3a'; g.fillRect(x - 18, y - 58 + bob, 36, 3);
      g.fillStyle = '#c8a050'; for (let k = 0; k < 3; k++) g.fillRect(x - 2, y - 52 + k * 9 + bob, 4, 4);
      // 四本の腕：包丁・肉切り包丁・フライパン・おたま。回りながらゆらゆら
      const tools = ['knife', 'cleaver', 'pan', 'ladle'];
      for (let k = 0; k < 4; k++) { const side = k % 2 ? 1 : -1, up = k < 2 ? -1 : 0, a = n.arm + k * 1.57, sw = Math.sin(a) * (n.st === 'storm' ? 1.4 : .5);
        const sx = x + side * 22, sy = y - 56 + up * -14 + bob; g.save(); g.translate(sx, sy); g.rotate(side * (.6 + sw) + (up ? -.4 * side : .3 * side));
        g.fillStyle = '#8a8a9a'; g.fillRect(-2, 0, 4, 18); g.fillStyle = '#5a5a66'; g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill();
        const tl = tools[k]; g.translate(0, 20);
        if (tl === 'knife') { g.fillStyle = '#6a4428'; g.fillRect(-1.5, 0, 3, 6); g.fillStyle = '#e8eef8'; g.beginPath(); g.moveTo(-3, 6); g.lineTo(3, 6); g.lineTo(0, 22); g.closePath(); g.fill(); }
        else if (tl === 'cleaver') { g.fillStyle = '#6a4428'; g.fillRect(-1.5, 0, 3, 6); g.fillStyle = '#c8ccd8'; g.fillRect(-8, 6, 14, 16); g.fillStyle = '#ffffff'; g.fillRect(-8, 20, 14, 2); g.fillStyle = '#3a3440'; g.beginPath(); g.arc(-4, 10, 1.5, 0, 7); g.fill(); }
        else if (tl === 'pan') { g.fillStyle = '#2a2a30'; g.fillRect(-1.5, 0, 3, 8); g.beginPath(); g.ellipse(0, 16, 9, 8, 0, 0, 7); g.fill(); g.fillStyle = '#4a4a58'; g.beginPath(); g.ellipse(0, 15, 6, 5, 0, 0, 7); g.fill(); }
        else { g.fillStyle = '#c8a050'; g.fillRect(-1, 0, 2, 14); g.beginPath(); g.arc(0, 16, 5, 0, Math.PI); g.fill(); }
        g.restore(); }
      // 顔：丸い陶器の顔に、ちょびひげ。味見の間はうっとり（目を閉じ、頬が赤い）
      g.fillStyle = '#efe6d2'; g.beginPath(); g.arc(x, y - 76 + bob, 14, 0, 7); g.fill();
      if (taste && n.t > .5) { g.strokeStyle = '#2a2230'; g.lineWidth = 2; for (const s2 of [-1, 1]) { g.beginPath(); g.arc(x + s2 * 6, y - 77 + bob, 3, Math.PI, 0); g.stroke(); } g.fillStyle = 'rgba(255,120,140,.6)'; g.fillRect(x - 12, y - 73 + bob, 5, 3); g.fillRect(x + 7, y - 73 + bob, 5, 3); }
      else { g.fillStyle = '#2a2230'; g.fillRect(x - 8 + f * 2, y - 80 + bob, 4, 4); g.fillRect(x + 4 + f * 2, y - 80 + bob, 4, 4); g.fillStyle = n.st === 'dizzy' ? '#ffd27a' : '#ff5a4a'; g.fillRect(x - 7 + f * 2, y - 79 + bob, 2, 2); g.fillRect(x + 5 + f * 2, y - 79 + bob, 2, 2); }
      g.fillStyle = '#3a2a1a'; g.beginPath(); g.moveTo(x - 10, y - 70 + bob); g.quadraticCurveTo(x - 4, y - 74 + bob, x, y - 70 + bob); g.quadraticCurveTo(x + 4, y - 74 + bob, x + 10, y - 70 + bob); g.quadraticCurveTo(x, y - 68 + bob, x - 10, y - 70 + bob); g.fill();
      // 高い帽子
      g.fillStyle = '#f8f4ec'; g.fillRect(x - 12, y - 102 + bob, 24, 14); for (const [ox, oy, rr] of [[-9, -104, 8], [0, -110, 10], [9, -104, 8]]) { g.beginPath(); g.arc(x + ox, y + oy + bob, rr, 0, 7); g.fill(); } g.fillStyle = '#e0d8c8'; g.fillRect(x - 12, y - 90 + bob, 24, 2);
    }, n.flash > 0);
    if (n.st === 'dizzy' && !dead) stars(x, y - 116);
    if (taste && n.t > .5 && !dead) { g.fillStyle = '#ff9ad8'; const hx = x + 22, hy = y - 110 - (n.t * 20) % 20; g.beginPath(); g.arc(hx - 3, hy, 3, 0, 7); g.arc(hx + 3, hy, 3, 0, 7); g.moveTo(hx - 6, hy + 1); g.lineTo(hx, hy + 8); g.lineTo(hx + 6, hy + 1); g.fill(); }
  },
  defeat(n) { bossDown(n); S11.bossOven = false; S11.pans.length = 0; },
};

// 飛ぶフライパンケーキ・鍋蓋（毎フレーム）
function pans11(dt) {
  for (let i = S11.pans.length - 1; i >= 0; i--) { const q = S11.pans[i]; q.t += dt;
    if (q.cake) { const k = Math.min(1, q.t / q.dur); q.x = q.sx + (q.tx - q.sx) * k; q.y = q.sy + (q.ty - q.sy) * k - Math.sin(k * Math.PI) * 90; if (k >= 1) { S11.pans.splice(i, 1); SFX.thunk(); for (let s2 = 0; s2 < 5; s2++) flameE11(q.tx + (Math.random() - .5) * 40, q.ty + (Math.random() - .5) * 26); if (Math.hypot(girl.x - q.tx, (girl.y - q.ty) / .7) < 30) hurtGirl(1, q.tx, q.ty); } continue; }
    if (q.lid) { // 鍋蓋：壁で跳ね返り、最後は持ち主へ戻る
      const back = q.bounce <= 0 || q.t > 3; if (back && q.home && q.home.hp > 0) { const ex = q.home.x - q.x, ey = q.home.y - 40 - q.y, e = Math.hypot(ex, ey) || 1; q.vx = ex / e * 300; q.vy = ey / e * 300; if (e < 20) { S11.pans.splice(i, 1); q.home.lid = 1; continue; } }
      const nx = q.x + q.vx * dt, ny = q.y + q.vy * dt; if (!back) { if (solidAt(nx / TS | 0, (q.y + 30) / TS | 0)) { q.vx = -q.vx; q.bounce--; sndAt(q.x, q.y, SFX.thunk); } if (solidAt(q.x / TS | 0, (ny + 30) / TS | 0)) { q.vy = -q.vy; q.bounce--; sndAt(q.x, q.y, SFX.thunk); } }
      q.x += q.vx * dt; q.y += q.vy * dt; if (Math.hypot(girl.x - q.x, girl.y - 16 - q.y) < 22) hurtGirl(1, q.x, q.y); if (q.t > 6 || !q.home || q.home.hp <= 0) S11.pans.splice(i, 1); }
  }
}
// 敵が起こす床の炎（少女だけを焼く）
function flameE11(x, y) { S11.fires = S11.fires || []; S11.fires.push({ x, y, t: 0, life: 2.6 }); }

defineStage(11, {
  build: build11, start: [6, 36], cp: [4.5, 32.6], benches: [[3, 31, 4.5, 32.6], [59, 7, 58.5, 8.6]],
  loot: { '13,38': 'card', '44,26': 'w:flameaxe_7', '60,40': 'goldgear', '47,17': 'card', '26,17': 'card' },
  spawn(E) {
    E(makeCook, [[22, 27], [32, 25], [41, 33], [28, 39], [52, 31], [58, 27], [54, 39], [50, 14], [57, 10], [37, 39]]);
    E(makePotlid, [[36, 27], [44, 39], [56, 33], [52, 9]]); E(makeBat, [[12, 34], [53, 15], [30, 24]]);
    for (const [x, y] of [[8, 38], [10, 33], [48, 9], [58, 15], [25, 40]]) enemies.push(makeRat(TC(x), TC(y)));
    E(makeSpider, [[48, 16], [60, 30]]);
  },
  mid: { make: makeCauldron, at: [34, 12] }, boss: { make: makeChef, at: [12, 10] }, arena: ARENA11, needMid: true, stairs: [12, 3],
  lantern: 110, ambient: .42, tint: 'rgba(255,170,90,.06)', floorTint: null,
  solid: s11solid, sight: s11sight, tile: s11tile,
  onStart() { S11.spits = SPITS11.map(s => ({ ...s, a: Math.random() * 6.28 })); S11.steam = []; S11.pans = []; S11.fires = []; S11.stopT = {}; S11.potT = POTS11.map((_, i) => 2 + i * 1.3); S11.bossOven = false; },
  onRespawn() { S11.steam = []; S11.pans = []; S11.fires = []; S11.bossOven = false; },
  update(dt) {
    pans11(dt);
    // 回る串：腕に触れると痛い。叩くか撃つと、しばらく止まる
    for (let i = 0; i < S11.spits.length; i++) { const s = S11.spits[i]; S11.stopT[i] = Math.max(0, (S11.stopT[i] || 0) - dt); if (S11.stopT[i] <= 0) s.a += s.spd * dt;
      const X = TC(s.cx), Y = TC(s.cy) - 8;
      for (const sg of [0, Math.PI]) { const ex = X + Math.cos(s.a + sg) * s.len * TS, ey = Y + Math.sin(s.a + sg) * s.len * TS;
        if (mode === 'play' && S11.stopT[i] <= 0 && segD(girl.x, girl.y - 12, X, Y, ex, ey) < 12) hurtGirl(1, ex, ey);
        // 敵に当たったら、まとめて一撃（0.6秒に一度まで）。毎フレーム当てると、当たった瞬間の止まりが続いてカクつくため
        if (S11.stopT[i] <= 0) for (const n of enemies) if (n.hp > 0 && !isBig(n) && !(n.envHit > time) && segD(n.x, n.y - 12, X, Y, ex, ey) < 12) { n.envHit = time + .6; damage(n, n.maxHp * .3, X, Y, 'heavy'); } }
      if (mode === 'play' && S11.stopT[i] <= 0 && ((girl.atk > .03 && Math.hypot(girl.x - X, girl.y - 16 - Y) < 60) || bolts.some(b => Math.hypot(b.x - X, b.y - Y) < 20))) { S11.stopT[i] = 6; SFX.clank(); tone(200, 80, .5, 'square', .05); for (let k = 0; k < 10; k++) sparks(X, Y, '#c8ccd8', 1); } }
    // かまどの炎（大厨房と、体力の減ったボスの部屋）
    for (const [list, on] of [[OVENS11, true], [BOVENS11, S11.bossOven]]) { if (!on) continue; for (const o of list) { if (oven11(o) !== 'fire') continue; const y1 = ovenReach11(o), X0 = o.x * TS, X1 = (o.x + 2) * TS;
      if (mode === 'play' && girl.x > X0 - 2 && girl.x < X1 + 2 && girl.y > (o.y + 1) * TS && girl.y < y1 * TS + 8) hurtGirl(1, (o.x + 1) * TS, o.y * TS);
      for (const n of enemies) if (n.hp > 0 && !isBig(n) && !(n.envHit > time) && n.x > X0 && n.x < X1 && n.y > (o.y + 1) * TS && n.y < y1 * TS + 8) { n.envHit = time + .5; damage(n, n.maxHp * .12, n.x, n.y - 30, 'fire'); n.burn = (n.burn || 0) + n.maxHp * .02; }
      if (Math.random() < .15 && Math.abs(X0 - cam.x - VW / 2) < VW) parts.push({ x: X0 + Math.random() * 64, y: (o.y + 1) * TS + Math.random() * (y1 - o.y - 1) * TS, vx: (Math.random() - .5) * 20, vy: -30, life: .4, col: Math.random() < .5 ? '#ffd166' : '#ff6a3d', g: 0 }); } }
    // 大鍋の蒸気：鍋ごとに、ときどき噴く
    for (let i = 0; i < POTS11.length; i++) { S11.potT[i] -= dt; if (S11.potT[i] <= 0) { S11.potT[i] = 4.5 + Math.random() * 2; const [x, y] = POTS11[i]; S11.steam.push({ x: (x + 1) * TS, y: (y + 2.4) * TS, r: 66, t: 0, life: 2.4, warn: .6 }); } }
    for (let i = S11.steam.length - 1; i >= 0; i--) { const q = S11.steam[i]; q.t += dt; const hot = q.t > (q.warn || 0) && q.t < q.life - .4;
      if (hot && mode === 'play' && Math.hypot(girl.x - q.x, (girl.y - q.y) * 1.2) < q.r) { girl.slowT = Math.max(girl.slowT || 0, 1.5); if (q.t - (q.lastHit || -9) > 1) { q.lastHit = q.t; hurtGirl(1, q.x, q.y); } }
      if (q.t > q.life) S11.steam.splice(i, 1); }
    S11.fires = S11.fires || []; for (let i = S11.fires.length - 1; i >= 0; i--) { const f = S11.fires[i]; f.t += dt; if (mode === 'play' && Math.hypot(girl.x - f.x, (girl.y - f.y) * 1.3) < 16) hurtGirl(1, f.x, f.y); if (f.t > f.life) S11.fires.splice(i, 1); }
  },
  objs(objs) {
    // 大鍋（2×2）：かまどの火の上に、煮えたぎる大鍋
    for (const [px, py] of POTS11) { const X = px * TS, Y = py * TS; objs.push({ y: (py + 2) * TS, d: () => {
      g.fillStyle = '#2a1a12'; g.fillRect(X + 4, Y + 42, 56, 20); for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#ffd166' : '#ff6a3d'; const h = 6 + Math.sin(time * 10 + k * 1.7 + px) * 3; g.beginPath(); g.moveTo(X + 8 + k * 11, Y + 58); g.quadraticCurveTo(X + 11 + k * 11, Y + 58 - h * 2, X + 14 + k * 11, Y + 58); g.fill(); }
      g.fillStyle = '#3a3a44'; g.beginPath(); g.ellipse(X + 32, Y + 30, 30, 24, 0, 0, Math.PI); g.fill(); g.fillRect(X + 2, Y + 16, 60, 14); g.fillStyle = '#4a4a56'; g.fillRect(X + 2, Y + 16, 60, 3);
      g.fillStyle = '#5a5a66'; g.beginPath(); g.ellipse(X + 32, Y + 16, 31, 8, 0, 0, 7); g.fill(); g.fillStyle = '#b88a3a'; g.beginPath(); g.ellipse(X + 32, Y + 16, 26, 6, 0, 0, 7); g.fill();
      for (let k = 0; k < 3; k++) { const bx = X + 20 + ((k * 13 + time * 9) % 26), by = Y + 15 + Math.sin(time * 5 + k) * 2; g.fillStyle = '#e8c070'; g.beginPath(); g.arc(bx, by, 2 + (time * 3 + k) % 2, 0, 7); g.fill(); }
      for (const s2 of [-1, 1]) { g.strokeStyle = '#5a5a66'; g.lineWidth = 3; g.beginPath(); g.arc(X + 32 + s2 * 33, Y + 22, 5, 0, 7); g.stroke(); } } }); }
    // 回る串（肉と、軸の下の火）
    S11.spits.forEach((s, i) => { const X = TC(s.cx), Y = TC(s.cy) - 8, stop = S11.stopT[i] > 0; objs.push({ y: TC(s.cy) + 14, d: () => {
      for (const sg of [0, Math.PI]) { const ex = X + Math.cos(s.a + sg) * s.len * TS, ey = Y + Math.sin(s.a + sg) * s.len * TS;
        g.strokeStyle = '#3a3440'; g.lineWidth = 6; g.beginPath(); g.moveTo(X, Y); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = stop ? '#8a8a9a' : '#c8ccd8'; g.lineWidth = 3; g.beginPath(); g.moveTo(X, Y); g.lineTo(ex, ey); g.stroke();
        // 腕の先の大きな肉の塊
        const mx = X + Math.cos(s.a + sg) * s.len * TS * .72, my = Y + Math.sin(s.a + sg) * s.len * TS * .72; g.fillStyle = '#7a3a22'; g.beginPath(); g.ellipse(mx, my, 12, 9, s.a + sg, 0, 7); g.fill(); g.fillStyle = '#a85a32'; g.beginPath(); g.ellipse(mx - 2, my - 2, 7, 5, s.a + sg, 0, 7); g.fill(); g.fillStyle = '#efe6d2'; g.fillRect(mx - 1, my - 1, 3, 3); }
      g.fillStyle = '#5a5a66'; g.beginPath(); g.arc(X, Y, 7, 0, 7); g.fill(); g.fillStyle = stop ? '#c84a3a' : '#c8a050'; g.fillRect(X - 2, Y - 2, 4, 4);
      if (stop) { const k = S11.stopT[i] / 6; g.fillStyle = '#ffd27a'; g.fillRect(X - 14, Y - 20, 28 * k, 3); } } }); });
    // かまどの炎の柱
    for (const [list, on] of [[OVENS11, true], [BOVENS11, S11.bossOven]]) { if (!on) continue; for (const o of list) { const st = oven11(o); if (st === 'idle') continue; const y1 = ovenReach11(o), X = o.x * TS, y0 = (o.y + 1) * TS;
      objs.push({ y: y0 + 2, d: () => { if (st === 'warn') { g.fillStyle = `rgba(255,120,60,${.12 + .12 * ((time * 10 | 0) % 2)})`; g.fillRect(X, y0, 64, (y1 - o.y - 1) * TS); g.fillStyle = '#ffd166'; g.fillRect(X + 24, y0 - 6, 16, 4); }
        else { const H = y1 * TS - y0; g.fillStyle = 'rgba(255,140,50,.55)'; g.fillRect(X + 4, y0, 56, H); g.fillStyle = 'rgba(255,230,160,.55)'; g.fillRect(X + 20, y0, 24, H); for (let yy = y0; yy < y1 * TS; yy += 16) { const w = 28 + Math.sin(time * 24 + yy * .3) * 6; g.fillStyle = 'rgba(255,190,80,.5)'; g.fillRect(X + 32 - w, yy, w * 2, 8); } } } }); } }
    for (const q of S11.steam) objs.push({ y: q.y + 20, d: () => { const k = q.t < (q.warn || 0) ? q.t / q.warn : 1, fade = Math.min(1, (q.life - q.t) / .5); for (let j = 0; j < 7; j++) { const a = j * .9 + q.t * .8, rr = q.r * (.4 + .3 * Math.sin(j * 1.7)) * k; g.fillStyle = `rgba(235,238,245,${(q.t < (q.warn || 0) ? .15 : .35) * fade})`; g.beginPath(); g.arc(q.x + Math.cos(a) * rr * .6, q.y - 10 + Math.sin(a) * rr * .35 - q.t * 8, rr * .55, 0, 7); g.fill(); } } });
    for (const q of S11.pans) objs.push({ y: q.cake ? (q.ty || q.y) : q.y + 40, d: () => { if (q.cake) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(q.tx, q.ty, 12, 4, 0, 0, 7); g.fill(); g.save(); g.translate(q.x, q.y); g.rotate(q.t * 12); g.fillStyle = '#c8823a'; g.beginPath(); g.ellipse(0, 0, 12, 7, 0, 0, 7); g.fill(); g.fillStyle = '#e8a85a'; g.beginPath(); g.ellipse(-2, -2, 7, 4, 0, 0, 7); g.fill(); g.restore(); for (let k = 0; k < 2; k++) parts.push({ x: q.x, y: q.y, vx: (Math.random() - .5) * 30, vy: 20, life: .3, col: '#ff8a3d', g: 0 }); }
      else { g.save(); g.translate(q.x, q.y); g.rotate(q.t * 16); g.fillStyle = '#8a8a9a'; g.beginPath(); g.ellipse(0, 0, 16, 8, 0, 0, 7); g.fill(); g.fillStyle = '#c8ccd8'; g.fillRect(-3, -3, 6, 6); g.restore(); } } });
    for (const f of S11.fires || []) objs.push({ y: f.y, d: () => { const k = 1 - f.t / f.life; for (let q = 0; q < 3; q++) { g.fillStyle = q === 1 ? '#ffd166' : '#ff7a3d'; const fx2 = f.x - 6 + q * 6, h = (7 + Math.sin(time * 9 + q * 2 + f.x) * 3) * k; g.beginPath(); g.moveTo(fx2 - 4, f.y); g.quadraticCurveTo(fx2, f.y - h * 2, fx2 + 4, f.y); g.fill(); } } });
  },
  lights(L) {
    for (const o of OVENS11) if (oven11(o) !== 'idle') L.push({ x: (o.x + 1) * TS, y: (o.y + 3) * TS, r: oven11(o) === 'fire' ? 120 : 50 });
    if (S11.bossOven) for (const o of BOVENS11) if (oven11(o) !== 'idle') L.push({ x: (o.x + 1) * TS, y: (o.y + 3) * TS, r: oven11(o) === 'fire' ? 120 : 50 });
    for (const s of SPITS11) L.push({ x: TC(s.cx), y: TC(s.cy), r: 60 });
    for (let i = 0; i < (S11.fires || []).length; i += 3) { const f = S11.fires[i]; L.push({ x: f.x, y: f.y - 6, r: 40 }); }
  },
  glow(G) { for (const o of OVENS11) if (oven11(o) !== 'idle') G.push({ x: (o.x + 1) * TS, y: (o.y + 1) * TS, r: 50, c: 'rgba(255,120,50,.3)' }); },
});

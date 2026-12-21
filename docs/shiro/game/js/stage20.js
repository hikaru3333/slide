// 夜明けの城 — ステージ20「大実験場」（第2章のボス）
// 城の真ん中の大きな実験場。天井から巨大な腕が吊られ、作業台には組み立て途中の部品。
// ボス：狂えるカラクリ師
//   第1段階：背負い椅子の機械の腕を付け替えながら戦う（のこぎり・火炎・磁石・盾）。付け替えの間は、本体ががら空き
//             ときどき作業台で雑魚を組み立てる（部品が集まっていくのが見える）。組み立て中の作業台を叩き壊すと止まる
//   第2段階：天井の巨大な腕が動き出す（床を叩く・つかんで投げる。影が出てから来る）
//   第3段階：椅子が壊れ、自分の体にカラクリをつないで巨大になる。とても速いが、攻撃のあとに長い隙がある
// 倒したあと：面を外す。少女と同じ見習いの印の入った古い手袋。親方と二人で写った古い絵が床に落ちる。
//             手の中の小さな歯車を少女に差し出して、動かなくなる
'use strict';
const S20 = { wb: [], arm: null, pic: null };
const ARENA20 = [6, 2, 57, 27];
const WBENCH20 = [[12, 6], [51, 6], [12, 23], [51, 23]];
function build20() {
  const m = blankMap(64, 46);
  // 南の前室：親方の工房と同じ作業台
  room(m, 24, 34, 39, 44); m[35][25] = 'W'; for (const x of [28, 35]) m[34][x] = 'T';
  for (const [x, y] of [[38, 43], [25, 43]]) m[y][x] = 'o';
  // 大実験場
  room(m, 6, 2, 57, 27); for (const x of [10, 18, 26, 38, 46, 54]) m[2][x] = 'T';
  for (const [x, y] of WBENCH20) m[y][x] = 'j';
  for (const [x, y] of [[20, 10], [43, 10], [20, 19], [43, 19]]) m[y][x] = 'P';
  // 通り道
  fillM(m, 30, 28, 33, 34, '.');
  m[42][38] = 'c';
  return m;
}
const s20solid = c => c === 'j' ? true : undefined;
const s20sight = c => c === 'j' ? false : undefined;
function s20tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  if (c === '.' || c === 'j') { // 鉄板の床。真ん中に大きな円の印
    gg.fillStyle = (x + y) % 2 ? '#30302e' : '#34342f'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = 'rgba(0,0,0,.3)'; gg.fillRect(X, Y + TS - 1, TS, 1); gg.fillRect(X + TS - 1, Y, 1, TS); gg.fillStyle = '#5a5a54'; gg.fillRect(X + 3, Y + 3, 2, 2); gg.fillRect(X + TS - 5, Y + TS - 5, 2, 2);
    return true; }
  return false;
}

// ---- 作業台の組み立て ----
const ASM20 = ['chimera', 'protodrone', 'pikesquad', 'mimic', 'dancer', 'cannoncart', 'beebot'];
function startAsm20(n) { const free = S20.wb.filter(w => !w.broken && !w.asm); if (!free.length) return; const w = free[Math.random() * free.length | 0]; w.asm = 0.01; w.kind = ASM20[Math.random() * ASM20.length | 0]; w.hits = 0; tone(300, 600, .5, 'square', .04); }

// ================= ボス：狂えるカラクリ師 =================
const ARMS20 = ['saw', 'flame', 'magnet', 'shield'];
window.makeTinkerer = (x, y) => mk('tinkerer', x, y, 140000, { st: 'sleep', combo: 0, arm: 0, sw: 0, giant: 0, asmT: 6, armT: 0, fa: 0 });
FOES.tinkerer = {
  boss: 1, chapter: 1, kb: 0, cfg: { on: n => SK.bossOn && n.hp > 0 && n.giant > 0, sum: [[0], [0], [12, ['chimera', 'protodrone']]] },
  hit: n => n.giant ? ({ x: n.x, y: n.y - 70, r: 42 }) : ({ x: n.x, y: n.y - 50, r: 28 }),
  armor: n => n.st === 'swap' || n.st === 'recover' ? { mul: 2.2, armored: false } : (ARMS20[n.arm] === 'shield' && !n.giant && Math.abs(Math.atan2(Math.sin(Math.atan2(girl.y - n.y, girl.x - n.x) - n.fa), Math.cos(Math.atan2(girl.y - n.y, girl.x - n.x) - n.fa))) < 1.1) ? { mul: .15, armored: true } : { mul: .8, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { if (SK.bossOn) { n.st = 'wake'; n.t = 0; SFX.alert(); for (let k = 0; k < 6; k++) tone(150 + k * 60, 100, .25, 'sawtooth', .05, k * .15); } return; }
    if (n.st === 'wake') { n.sw += dt * 8; if (n.t > 2.2) { n.st = 'idle'; n.cd = .6; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3, A = ARENA20; n.face = dx >= 0 ? 1 : -1;
    { const ta = Math.atan2(dy, dx); let da = ta - n.fa; da = Math.atan2(Math.sin(da), Math.cos(da)); n.fa += Math.max(-1, Math.min(1, da)) * 2 * dt; }
    // 第3段階へ：椅子が壊れて巨大化
    if (p >= 3 && !n.giant && n.st !== 'transform') { n.st = 'transform'; n.t = 0; fshots.length = 0; hazards.length = 0; SFX.boom(); shake = 14; tone(80, 40, 2, 'sawtooth', .08); for (let k = 0; k < 40; k++) parts.push({ x: n.x, y: n.y - 40, vx: (Math.random() - .5) * 300, vy: -Math.random() * 200, life: 1.2, col: k % 2 ? '#5a5a66' : '#c8a050', g: 300 }); }
    if (n.st === 'transform') { if (n.t > 2.2) { n.giant = 1; n.st = 'gidle'; n.cd = .5; } return; }
    // 作業台：ときどき組み立てを始める（第1・第2段階）
    if (!n.giant) { n.asmT -= dt; if (n.asmT <= 0) { n.asmT = p >= 2 ? 8 : 10; startAsm20(n); } }
    // 天井の腕：第2段階から
    if (p >= 2 && S20.arm && !S20.arm.on) { S20.arm.on = 1; S20.arm.t = 0; S20.arm.cd = 2; tone(60, 120, 1.2, 'sawtooth', .07); shake = 6; }
    if (n.giant) return giant20(n, dt, dx, dy, d, p);
    // 磁石の腕：少女の弾を引き寄せて呑みこむ
    if (ARMS20[n.arm] === 'magnet' && n.st !== 'swap') for (let i = bolts.length - 1; i >= 0; i--) { const b = bolts[i], ex = n.x - b.x, ey = n.y - 50 - b.y, e = Math.hypot(ex, ey); if (e < 280) { const sp = Math.hypot(b.vx, b.vy) || 1; b.vx += ex / e * 900 * dt; b.vy += ey / e * 900 * dt; const s2 = Math.hypot(b.vx, b.vy); b.vx *= sp / s2; b.vy *= sp / s2; if (e < 30) { bolts.splice(i, 1); sparks(n.x, n.y - 50, '#9fd8ff', 2); } } }
    if (n.st === 'idle') { n.cd -= dt; if (d > 120) move(n, dx / d * 48 * dt, dy / d * 48 * dt, 28);
      if (n.cd <= 0) { n.t = 0; n.did = 0; n.combo++; if (n.combo % 3 === 0) { n.st = 'swap'; n.next = (n.arm + 1 + (Math.random() * 3 | 0)) % 4; tone(400, 800, .4, 'square', .04); } else n.st = 'attack'; } }
    // 付け替え：がら空き
    else if (n.st === 'swap') { n.sw += dt * 6; if (n.t > 1.4) { n.arm = n.next; n.st = 'idle'; n.cd = .3; SFX.clank(); } }
    else if (n.st === 'attack') { const W = ARMS20[n.arm], a = Math.atan2(girl.y - 16 - (n.y - 50), girl.x - n.x);
      if (W === 'saw') { // 回る丸のこを投げる（壁で跳ね返る）、近いと薙ぐ
        if (d < 90 && !n.did) { n.did = 1; n.t = .6; sweepBeam(n.x, n.y - 40, 110, a - 1.4, 2.8, .7, 2); SFX.swing(); }
        if (n.t > .5 && n.did < 2 + p) { n.did = Math.max(n.did, 1) + 1; n.t = .2; for (const o of p >= 2 ? [-.3, .3] : [0]) fshot(n.x, n.y - 50, Math.cos(a + o) * 190, Math.sin(a + o) * 190, { col: '#d8dce8', r: 7 }); SFX.swing(); } if (n.did >= 2 + p && n.t > .6) { n.st = 'idle'; n.cd = .7; } }
      else if (W === 'flame') { n.sp = (n.sp || 0) + dt; if (n.t > .5 && n.t < 2.2 && n.sp > .05) { n.sp = 0; const b = a + Math.sin(n.t * 4) * .4; fshot(n.x + Math.cos(b) * 30, n.y - 44, Math.cos(b) * 170 + (Math.random() - .5) * 30, Math.sin(b) * 170 + (Math.random() - .5) * 30, { col: '#ff9a4d', r: 5, life: .9 }); if (Math.random() < .3) noise(.05, .02, 800); } if (n.t > 2.4) { n.st = 'idle'; n.cd = .7; } }
      else if (W === 'magnet') { // 磁石：少女を引き寄せ、まわりの鉄くずを撃ち出す
        if (n.t < 1.6 && d > 40) move(girl, -dx / d * 70 * dt, -dy / d * 70 * dt); if (n.t > .6 && n.did < 3) { n.did++; n.t = .3; const N = 6 + p * 2; for (let k = 0; k < N; k++) { const b = k / N * 6.28 + n.did * .3; fshot(n.x + Math.cos(b) * 70, n.y - 40 + Math.sin(b) * 40, -Math.cos(b) * 60 + Math.cos(a) * 90, -Math.sin(b) * 60 + Math.sin(a) * 90, { col: '#9a9aa8', r: 4 }); } } if (n.did >= 3 && n.t > .8) { n.st = 'idle'; n.cd = .7; } }
      else { // 盾：前を固めて突進
        if (!n.did) { n.did = 1; n.dd = [dx / d, dy / d]; lineShot(n.x, n.y - 20, Math.atan2(dy, dx), 460, .7, 2); }
        if (n.t > .7 && n.t < 1.6) { move(n, n.dd[0] * 420 * dt, n.dd[1] * 420 * dt, 28); if (d < 44) hurtGirl(2, n.x, n.y); } if (n.t > 2) { n.st = 'idle'; n.cd = .6; } } }
    n.x = Math.max((A[0] + 2) * TS, Math.min((A[2] - 1) * TS, n.x)); n.y = Math.max((A[1] + 4) * TS, Math.min((A[3] + .5) * TS, n.y));
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0;
    if (dead) return drawFinale20(n);
    if (n.giant || n.st === 'transform') return drawGiant20(n);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(x, y, 34, 11, 0, 0, 7); g.fill();
    flashDraw(() => {
      // 背負い椅子：車輪と、背もたれから生えた機械の腕
      for (const s2 of [-1, 1]) { g.fillStyle = '#2a2a34'; g.beginPath(); g.arc(x + s2 * 22, y - 10, 10, 0, 7); g.fill(); g.fillStyle = '#6a6a7a'; g.save(); g.translate(x + s2 * 22, y - 10); g.rotate(time * 2); g.fillRect(-1, -8, 2, 16); g.fillRect(-8, -1, 16, 2); g.restore(); }
      g.fillStyle = '#5a3a24'; g.fillRect(x - 26, y - 30, 52, 14); g.fillStyle = '#7a5a34'; g.fillRect(x - 26, y - 30, 52, 3); g.fillStyle = '#4a4a56'; g.fillRect(x - 20, y - 80, 40, 52); g.fillStyle = '#6a6a78'; g.fillRect(x - 20, y - 80, 40, 4);
      // 男：やせた体、溶接の面
      g.fillStyle = '#4a3a30'; g.fillRect(x - 9, y - 58, 18, 28); g.fillStyle = '#6a5a48'; g.fillRect(x - 9, y - 58, 18, 3); g.fillStyle = '#3a3a44'; g.fillRect(x - 10, y - 74, 20, 17); g.fillStyle = '#1a1a20'; g.fillRect(x - 7, y - 68, 14, 4); g.fillStyle = n.st === 'swap' ? '#ffffff' : '#ff9a4d'; g.fillRect(x - 5 + n.face, y - 67, 10, 2);
      // 腕：四本。今の腕が前に出る
      const W = ARMS20[n.arm], sw = n.st === 'swap' ? Math.sin(n.sw) : 0;
      for (let k = 0; k < 4; k++) { const side = k % 2 ? 1 : -1, up = k < 2, ax = x + side * 22, ay = y - (up ? 72 : 52); g.strokeStyle = '#6a6a7a'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + side * 16, y - (up ? 70 : 50)); g.quadraticCurveTo(ax + side * 10, ay - 16, ax + side * 22 + (k === 0 ? sw * 10 : 0), ay - 4); g.stroke(); g.fillStyle = '#c8a050'; g.beginPath(); g.arc(ax + side * 22, ay - 4, 4, 0, 7); g.fill(); }
      const hx = x + Math.cos(n.fa) * 40, hy = y - 50 + Math.sin(n.fa) * 20;
      g.strokeStyle = '#7a7a8a'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y - 60); g.lineTo(hx, hy); g.stroke();
      if (n.st === 'swap') { g.fillStyle = '#ffd166'; for (let k = 0; k < 3; k++) g.fillRect(hx - 6 + Math.random() * 12, hy - 6 + Math.random() * 12, 2, 2); }
      else if (W === 'saw') { g.save(); g.translate(hx, hy); g.rotate(time * 20); g.fillStyle = '#d8dce8'; g.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * 6.28, r = k % 2 ? 14 : 11; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.fillStyle = '#5a5a66'; g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill(); g.restore(); }
      else if (W === 'flame') { g.fillStyle = '#8a3a2a'; g.fillRect(hx - 6, hy - 6, 12, 12); g.fillStyle = (time * 20 | 0) % 2 ? '#ffd166' : '#ff6a3d'; g.beginPath(); g.arc(hx + Math.cos(n.fa) * 8, hy + Math.sin(n.fa) * 6, 4, 0, 7); g.fill(); }
      else if (W === 'magnet') { g.save(); g.translate(hx, hy); g.rotate(n.fa); g.strokeStyle = '#c83a2a'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 10, -1.4, 1.4); g.stroke(); g.fillStyle = '#e8e8f0'; g.fillRect(6, -12, 5, 5); g.fillRect(6, 7, 5, 5); g.restore(); for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(160,200,255,${.3 - k * .08})`; g.lineWidth = 1; g.beginPath(); g.arc(hx, hy, 18 + k * 10 + (time * 30 % 10), 0, 7); g.stroke(); } }
      else { g.save(); g.translate(hx, hy); g.rotate(n.fa); g.fillStyle = '#6a6a7a'; g.fillRect(-4, -20, 10, 40); g.fillStyle = '#c8a050'; g.fillRect(-4, -20, 10, 3); g.fillRect(-4, 17, 10, 3); g.restore(); }
    }, n.flash > 0);
    if (n.st === 'swap') stars(x, y - 96);
  },
  defeat(n) {
    S.kills = S.kills || {}; const first = !S.kills.tinkerer;
    bossDown(n); n.st = 'finale'; n.ft = 0; S20.arm && (S20.arm.on = 0); for (const w of S20.wb) w.asm = 0;
    S20.pic = { x: n.x + 30, y: n.y - 40, vy: -60, z: 40, t: 0 };
    later(3.2, () => { drop('goldgear', n.x + 16, n.y + 20, 3); if (first) drop('c:timestop:1', n.x - 16, n.y + 26, 1); for (let k = 0; k < 5; k++) tone([392, 494, 587, 784, 988][k], 392, .5, 'triangle', .04, k * .14); });
  },
};
// 巨大化したカラクリ師：速い突進と叩きつけ。攻撃のあとは長く止まる
function giant20(n, dt, dx, dy, d, p) {
  const A = ARENA20;
  if (n.st === 'gidle') { n.cd -= dt; if (d > 160) move(n, dx / d * 80 * dt, dy / d * 80 * dt, 34); if (n.cd <= 0) { n.t = 0; n.did = 0; const r = Math.random(); n.st = r < .45 ? 'gdash' : r < .75 ? 'gpound' : 'gspray'; if (n.st === 'gdash') { n.dd = [dx / d, dy / d]; lineShot(n.x, n.y - 30, Math.atan2(dy, dx), 700, .6, 2); } } }
  else if (n.st === 'gdash') { if (n.t > .6) { const ox = n.x, oy = n.y; move(n, n.dd[0] * 640 * dt, n.dd[1] * 640 * dt, 34); if (d < 54) hurtGirl(2, n.x, n.y); if (Math.hypot(n.x - ox, n.y - oy) < 640 * dt * .3 || n.t > 1.8) { n.st = 'recover'; n.t = 0; SFX.slam(); shake = 10; } } }
  else if (n.st === 'gpound') { if (n.t > .7 && n.did < 3) { n.did++; n.t = .45; SFX.slam(); shake = 10; if (d < 90) hurtGirl(2, n.x, n.y); shockwave(n.x, n.y, 360, 180, 1); } if (n.did >= 3 && n.t > .7) { n.st = 'recover'; n.t = 0; } }
  else if (n.st === 'gspray') { n.sp = (n.sp || 0) + dt; if (n.t > .4 && n.t < 2.4 && n.sp > .08) { n.sp = 0; for (let q = 0; q < 4; q++) { const a = n.t * 2 + q * 1.571; fshot(n.x, n.y - 80, Math.cos(a) * 150, Math.sin(a) * 150, { col: ['#ff9a4d', '#9fd8ff', '#d8dce8', '#ffd166'][q], r: 5 }); } } if (n.t > 2.6) { n.st = 'recover'; n.t = 0; } }
  else if (n.st === 'recover') { if (Math.random() < .3) parts.push({ x: n.x + (Math.random() - .5) * 50, y: n.y - 100, vx: 0, vy: -50, life: .7, col: 'rgba(220,220,230,.5)', g: -20 }); if (n.t > 1.8) { n.st = 'gidle'; n.cd = .3; } }
  n.x = Math.max((A[0] + 2) * TS, Math.min((A[2] - 1) * TS, n.x)); n.y = Math.max((A[1] + 4) * TS, Math.min((A[3] + .5) * TS, n.y));
}
function drawGiant20(n) {
  const x = n.x, y = n.y, tr = n.st === 'transform' ? Math.min(1, n.t / 2) : 1, s = .7 + .5 * tr; g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(x, y, 46 * s, 14 * s, 0, 0, 7); g.fill();
  flashDraw(() => { g.save(); g.translate(x, y); g.scale(s, s); const st = n.st === 'gidle' ? Math.sin(time * 6) * 3 : 0;
    // 脚：むき出しの機械の脚
    for (const s2 of [-1, 1]) { g.fillStyle = '#4a4a56'; g.fillRect(s2 * 16 - 8, -40 + (s2 > 0 ? st : -st), 16, 40); g.fillStyle = '#c8a050'; g.fillRect(s2 * 16 - 9, -22, 18, 3); }
    // 胴：男の体に、管と歯車がつながっている
    g.fillStyle = '#5a4a3a'; g.fillRect(-26, -96, 52, 58); g.strokeStyle = '#3a8ac8'; g.lineWidth = 3; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-26 + k * 17, -96); g.quadraticCurveTo(-30 + k * 20, -70, -20 + k * 14, -40); g.stroke(); }
    g.fillStyle = '#1a1a20'; g.beginPath(); g.arc(0, -70, 12, 0, 7); g.fill(); g.save(); g.translate(0, -70); g.rotate(time * 6); g.fillStyle = '#ff9a4d'; for (let k = 0; k < 6; k++) { g.rotate(1.047); g.fillRect(-2, -11, 4, 5); } g.restore();
    // 頭：割れた溶接の面
    g.fillStyle = '#3a3a44'; g.fillRect(-14, -122, 28, 26); g.fillStyle = '#1a1a20'; g.fillRect(-10, -114, 20, 5); g.fillStyle = n.st === 'recover' ? '#8a8a8a' : '#ff5a3a'; g.fillRect(-8, -113, 16, 3); g.strokeStyle = '#8a8a9a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-4, -122); g.lineTo(2, -110); g.lineTo(-2, -98); g.stroke();
    // 腕：四本の機械の腕を両肩に
    for (const s2 of [-1, 1]) for (const k of [0, 1]) { g.strokeStyle = '#6a6a7a'; g.lineWidth = 7; g.beginPath(); g.moveTo(s2 * 26, -90 + k * 20); g.quadraticCurveTo(s2 * 52, -100 + k * 30 + Math.sin(time * 4 + k) * 6, s2 * 58, -60 + k * 30); g.stroke(); g.fillStyle = '#c8a050'; g.beginPath(); g.arc(s2 * 58, -60 + k * 30, 6, 0, 7); g.fill(); }
    g.restore(); }, n.flash > 0);
  if (n.st === 'recover') stars(x, y - 150);
}
// 倒したあと：崩れた椅子に座りこみ、面を外す。手袋、落ちた絵、差し出した歯車
function drawFinale20(n) {
  const x = n.x, y = n.y, T = (n.ft = (n.ft || 0) + 1 / 60); g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 34, 10, 0, 0, 7); g.fill();
  // 壊れた椅子のかけら
  g.fillStyle = '#4a4a56'; g.fillRect(x - 30, y - 14, 24, 12); g.fillRect(x + 8, y - 10, 22, 10); g.fillStyle = '#5a3a24'; g.fillRect(x - 20, y - 24, 40, 10);
  // 男：座りこんで、うなだれる
  const bow = Math.min(1, T / 2); g.fillStyle = '#4a3a30'; g.fillRect(x - 9, y - 48 + bow * 4, 18, 26); g.fillStyle = '#c8a888'; g.beginPath(); g.arc(x + 2 * bow, y - 56 + bow * 6, 8, 0, 7); g.fill(); g.fillStyle = '#8a8a8a'; g.fillRect(x - 8 + 2 * bow, y - 64 + bow * 6, 16, 4);
  g.fillStyle = '#2a2a30'; g.fillRect(x - 3 + 2 * bow, y - 57 + bow * 6, 2, 1); g.fillRect(x + 3 + 2 * bow, y - 57 + bow * 6, 2, 1);
  // 外した面（足元）
  g.fillStyle = '#3a3a44'; g.fillRect(x - 34, y - 10, 18, 14); g.fillStyle = '#1a1a20'; g.fillRect(x - 32, y - 6, 14, 3);
  // 手袋：見習いの印（少女の手袋と同じ、歯車の刺繍）。手のひらに小さな歯車
  const hx = x + 16 + Math.min(1, Math.max(0, (T - 2) / 1)) * 10, hy = y - 30; g.fillStyle = '#8a5a3a'; g.fillRect(hx - 6, hy - 4, 12, 8); g.strokeStyle = '#ffd27a'; g.lineWidth = 1; g.beginPath(); g.arc(hx - 1, hy, 2.5, 0, 7); g.stroke();
  if (T > 2) { g.save(); g.translate(hx + 6, hy - 4); g.rotate(time * .5); g.fillStyle = '#ffd27a'; for (let k = 0; k < 6; k++) { g.rotate(1.047); g.fillRect(-1, -5, 2, 3); } g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill(); g.restore(); if ((time * 2 | 0) % 2) { g.fillStyle = '#ffffff'; g.fillRect(hx + 8, hy - 8, 2, 2); } }
}

defineStage(20, {
  build: build20, start: [31, 40], cp: [26.5, 36.6], benches: [[25, 35, 26.5, 36.6]],
  loot: { '38,42': 'card' },
  spawn(E) { },
  boss: { make: makeTinkerer, at: [31, 12] }, arena: ARENA20, needMid: false, stairs: [31, 3],
  lantern: 140, ambient: .42, tint: 'rgba(200,150,90,.06)',
  solid: s20solid, sight: s20sight, tile: s20tile,
  under(ox, oy) { // 床の大きな円の印（組み立ての魔法陣のような、真鍮の象嵌）
    const X = 32 * TS, Y = 15 * TS; g.strokeStyle = 'rgba(200,160,80,.28)'; g.lineWidth = 3; g.beginPath(); g.ellipse(X, Y, 8 * TS, 6 * TS, 0, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.ellipse(X, Y, 4 * TS, 3 * TS, 0, 0, 7); g.stroke();
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; g.beginPath(); g.moveTo(X + Math.cos(a) * 4 * TS, Y + Math.sin(a) * 3 * TS); g.lineTo(X + Math.cos(a) * 8 * TS, Y + Math.sin(a) * 6 * TS); g.stroke(); } },
  onStart() { S20.wb = WBENCH20.map(([x, y]) => ({ x, y, asm: 0, broken: false, hits: 0 })); S20.arm = { x: TC(31), y: TC(14), on: 0, st: 'idle', t: 0, cd: 2, sx: TC(31), sy: TC(14) }; S20.pic = null; },
  onRespawn() { for (const w of S20.wb) { w.asm = 0; w.broken = false; } if (S20.arm) { S20.arm.on = 0; S20.arm.st = 'idle'; } S20.pic = null; },
  update(dt) {
    // 作業台の組み立て
    for (const w of S20.wb) { if (!w.asm || w.broken) continue; w.asm += dt / 6; if (Math.random() < .3) parts.push({ x: TC(w.x) + (Math.random() - .5) * 200, y: TC(w.y) + (Math.random() - .5) * 140, vx: 0, vy: 0, life: .5, col: '#c8a050', g: 0, tx: TC(w.x), ty: TC(w.y) });
      if (w.asm >= 1) { w.asm = 0; const m = window['make' + w.kind[0].toUpperCase() + w.kind.slice(1)](TC(w.x), TC(w.y) + 30); m.minion = true; m.st = m.kind === 'mimic' ? 'reveal' : m.kind === 'pikeman' ? 'march' : 'walk'; enemies.push(m); for (const e of enemies) if (e.sq && e.sq === m.sq) { e.minion = true; e.st = 'march'; } SFX.clank(); for (let k = 0; k < 12; k++) sparks(TC(w.x), TC(w.y), '#ffd27a', 1); }
      // 組み立て中の作業台は、叩くと壊れる（4回）
      const X = TC(w.x), Y = TC(w.y); if (mode === 'play' && ((girl.atk > .03 && Math.hypot(girl.x - X, girl.y - 16 - Y) < 50 && w.ht !== Math.floor(time * 4)) || bolts.some(b => !b.wb20 && Math.hypot(b.x - X, b.y + 14 - Y) < 20 && (b.wb20 = 1)))) { w.ht = Math.floor(time * 4); w.hits++; SFX.thunk(); for (let k = 0; k < 5; k++) sparks(X, Y - 10, '#c8a050', 1);
        if (w.hits >= 4) { w.broken = true; w.asm = 0; SFX.boom(); shake = 6; lootMats({ x: X, y: Y + 20 }, 6, 20); } } }
    // 天井の腕：影が出て、叩きつけるか、つかんで投げる
    const R = S20.arm; if (R && R.on && mode === 'play') { R.t += dt;
      if (R.st === 'idle') { R.cd -= dt; R.x += (R.sx - R.x) * Math.min(1, dt * 2); R.y += (R.sy - R.y) * Math.min(1, dt * 2); if (R.cd <= 0) { R.st = Math.random() < .55 ? 'slam' : 'grab'; R.t = 0; R.tx = girl.x; R.ty = girl.y; } }
      else if (R.st === 'slam') { if (R.t < 1.1) { R.x += (R.tx - R.x) * Math.min(1, dt * 5); R.y += (R.ty - R.y) * Math.min(1, dt * 5); } if (R.t > 1.3 && !R.did) { R.did = 1; SFX.slam(); shake = 12; rings.push({ x: R.x, y: R.y, r: 56, t: 0, dur: .3, wave: true }); if (Math.hypot(girl.x - R.x, girl.y - R.y) < 56) hurtGirl(2, R.x, R.y); shockwave(R.x, R.y, 220, 170, 1); for (const n of enemies) if (n.hp > 0 && !isBig(n) && Math.hypot(n.x - R.x, n.y - R.y) < 56) _damage(n, n.maxHp, R.x, R.y, 'heavy'); }
        if (R.t > 2.2) { R.st = 'idle'; R.cd = 2.6; R.did = 0; } }
      else if (R.st === 'grab') { if (R.t < 1.5) { R.x += (girl.x - R.x) * Math.min(1, dt * 2.2); R.y += (girl.y - R.y) * Math.min(1, dt * 2.2); } if (R.t > 1.7 && !R.did) { R.did = 1; SFX.clank(); if (Math.hypot(girl.x - R.x, girl.y - R.y) < 34 && !(girl.inv > 0)) { hurtGirl(2, R.x, R.y); const a = Math.random() * 6.28; girl.kx = Math.cos(a) * 700; girl.ky = Math.sin(a) * 500; } }
        if (R.t > 2.4) { R.st = 'idle'; R.cd = 2.4; R.did = 0; } } }
    // 落ちる絵
    if (S20.pic) { const P = S20.pic; P.t += dt; P.z = Math.max(0, 40 * (1 - P.t / .7)) + (P.t < .7 ? 0 : Math.max(0, Math.sin((P.t - .7) * 9) * 6 * Math.max(0, 1 - (P.t - .7) * 2))); }
  },
  objs(objs) {
    // 作業台：組み立て中は部品が集まり、ゲージが伸びる
    for (const w of S20.wb) objs.push({ y: (w.y + 1) * TS, d: () => { const X = w.x * TS, Y = w.y * TS; if (w.broken) { g.fillStyle = '#3a2a1a'; g.fillRect(X - 6, Y + 14, TS + 12, 10); g.fillStyle = '#5a5a66'; g.fillRect(X + 4, Y + 10, 8, 6); return; }
      g.fillStyle = '#5a3a24'; g.fillRect(X - 8, Y + 4, TS + 16, 14); g.fillStyle = '#7a5a34'; g.fillRect(X - 8, Y + 4, TS + 16, 3); g.fillStyle = '#3a2a1a'; g.fillRect(X - 6, Y + 18, 4, 12); g.fillRect(X + TS + 2, Y + 18, 4, 12);
      if (w.asm) { const k = w.asm; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(X - 6, Y - 18, TS + 12, 5); g.fillStyle = '#ff9a4d'; g.fillRect(X - 6, Y - 18, (TS + 12) * k, 5); g.fillStyle = '#6a6a7a'; for (let q = 0; q < 1 + k * 6; q++) g.fillRect(X + 2 + (q * 7) % 24, Y - 4 - (q / 4 | 0) * 5, 6, 5); g.fillStyle = '#c8a050'; g.fillRect(X + 12, Y - 10 - k * 8, 8, 6);
        for (let q = 0; q < w.hits; q++) { g.strokeStyle = '#1a1a20'; g.lineWidth = 2; g.beginPath(); g.moveTo(X + q * 8, Y + 4); g.lineTo(X + 6 + q * 8, Y + 16); g.stroke(); } }
      else { g.fillStyle = '#6a6a7a'; g.fillRect(X + 4, Y - 2, 10, 6); g.fillStyle = '#c8a050'; g.fillRect(X + 18, Y, 6, 4); } } });
    // 天井の腕：影と、上から降りてくる大きな手
    const R = S20.arm; if (R && R.on) { const down = R.st === 'slam' ? (R.t > 1.1 ? Math.min(1, (R.t - 1.1) / .2) : 0) : R.st === 'grab' ? (R.t > 1.5 ? Math.min(1, (R.t - 1.5) / .2) : 0) : 0, up = (R.st === 'slam' && R.t > 1.6) || (R.st === 'grab' && R.t > 1.9) ? 1 : 0, h = 220 * (1 - down) + (up ? 60 : 0);
      objs.push({ y: R.y, d: () => { const warn = (R.st === 'slam' || R.st === 'grab') && !down; g.fillStyle = `rgba(0,0,0,${.25 + (warn ? .25 * Math.sin(time * 14) ** 2 : 0)})`; g.beginPath(); g.ellipse(R.x, R.y, 46, 16, 0, 0, 7); g.fill(); if (warn) { g.strokeStyle = 'rgba(255,90,60,.7)'; g.lineWidth = 2; g.beginPath(); g.ellipse(R.x, R.y, 50, 18, 0, 0, 7); g.stroke(); } } });
      objs.push({ y: 1e5 - 2, d: () => { const X = R.x, Y = R.y - h; g.strokeStyle = '#4a4a56'; g.lineWidth = 12; g.beginPath(); g.moveTo(X, Y - 400); g.lineTo(X, Y - 40); g.stroke(); g.fillStyle = '#5a5a66'; g.fillRect(X - 30, Y - 44, 60, 30); g.fillStyle = '#c8a050'; g.fillRect(X - 30, Y - 44, 60, 4);
        const open = R.st === 'grab' && !(R.t > 1.7) ? 1 : R.st === 'slam' ? 0 : .4; for (let k = 0; k < 4; k++) { const fx2 = X - 24 + k * 16; g.save(); g.translate(fx2, Y - 14); g.rotate((k - 1.5) * .25 * open); g.fillStyle = '#6a6a7a'; g.fillRect(-5, 0, 10, 26); g.fillStyle = '#4a4a56'; g.fillRect(-5, 12, 10, 3); g.restore(); } } }); }
    // 落ちた古い絵：親方と、若い兄弟子
    if (S20.pic) { const P = S20.pic; objs.push({ y: P.y + 40, d: () => { const X = P.x, Y = P.y + 40 - Math.max(0, P.z); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(P.x - 14, P.y + 38, 28, 4); g.fillStyle = '#8a6a3a'; g.fillRect(X - 14, Y - 18, 28, 20); g.fillStyle = '#d8c8a0'; g.fillRect(X - 12, Y - 16, 24, 16);
      g.fillStyle = '#5a4a3a'; g.fillRect(X - 9, Y - 10, 7, 10); g.beginPath(); g.arc(X - 5.5, Y - 12, 3, 0, 7); g.fill(); g.fillStyle = '#8a7a6a'; g.fillRect(X - 7, Y - 15, 4, 1); // 親方（ひげの大きな人）
      g.fillStyle = '#6a5a48'; g.fillRect(X + 3, Y - 8, 5, 8); g.beginPath(); g.arc(X + 5.5, Y - 10, 2.5, 0, 7); g.fill(); g.fillStyle = '#8a5a3a'; g.fillRect(X + 2, Y - 6, 2, 2); } }); }
  },
  lights(L) { for (const w of S20.wb) if (w.asm) L.push({ x: TC(w.x), y: TC(w.y), r: 60 }); },
  glow(G) { for (const w of S20.wb) if (w.asm) G.push({ x: TC(w.x), y: TC(w.y) - 10, r: 24, c: 'rgba(255,154,77,.25)' }); },
});

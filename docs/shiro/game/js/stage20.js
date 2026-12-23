// 夜明けの城 — ステージ20「大実験場」（第2章のボス）
// 兄弟子（狂えるカラクリ師）が「王の体」を組み立てている、城でいちばん大きな作業場。
// 道のり：試作品の陳列廊 → 組み立て路（プレス機・部品選び）→ 溶接蜘蛛の間（中ボス）→ 図面の間（作業台）→ 大実験場
//   陳列廊：これまでの面の人形の試作品が、ガラスの箱に並ぶ。見回りの灯に照らされると、近くの箱が割れて動き出す。
//           最後の箱だけは空で、赤い頭巾の絵が貼ってある
//   組み立て路：図面どおりの頭・胴・足を棚から選び、台で組むと、小さなからくり（ネジ坊）が生まれる。ネジ坊が扉の鍵になる
//   中ボス：溶接蜘蛛。大プレスの下に誘い込み、レバーで落とすと装甲が割れる
// ボス：体力の帯は二本。それぞれの途中で二回ずつ姿を変える
//   前半 カラクリ師：1 背負い椅子の四本腕と作業台 → 2 歯車の光輪（回る床と天井の腕。腕をボスに当てると目を回す）→ 3 蜘蛛の脚（椅子が立ち上がり、腕を二本同時に使う）
//   体力が尽きると、後ろに吊られた「王の体」に乗り込む。体力は満タンに戻り、受けるダメージは半分。外側の床が落ちる
//   後半 からくりの王：1 籠手と骨の腕 → 2 溶けた大砲（骨の腕が砲になる）→ 3 歯車の翼（胸の炉が青白く燃える）。四隅の動力栓を全部抜くと、王が膝をつく
'use strict';
const S20 = { wb: [], arm: null, pic: null, press: [], pick: [-1, -1, -1], want: [0, 0, 0], doll: null, cases: [], lamps: [], plugs: [], ph: 1, rot: 0, fallT: -1, king: 'hang', saved: null };
const ARENA20 = [69, 3, 103, 35], BOX20 = [68, 2, 104, 36];
const CX20 = 86.5 * 32, CY20 = 19.5 * 32, RX20 = 15.5 * 32, RY20 = 11.5 * 32;
const ell20 = (x, y) => Math.hypot((x - CX20) / RX20, (y - CY20) / RY20);
const WBENCH20 = [[72, 12], [100, 12], [72, 27], [100, 27]];
// 組み立て路のプレス機：仕切り壁の口をふさぐように落ちる
const PRESS20 = [{ x0: 35, x1: 36, y0: 33, y1: 35, ph: 0 }, { x0: 23, x1: 24, y0: 27, y1: 29, ph: 1.1 }, { x0: 11, x1: 12, y0: 35, y1: 37, ph: 2.1 }], PCYC20 = 3.2;
const BELTS20 = [[37, 33, 43, 35], [25, 27, 34, 29], [13, 35, 22, 37]]; // 東へ流れる（先へ進む向きの逆）
const SHELF20 = [[[39, 29], [41, 29], [43, 29]], [[27, 36], [29, 36], [31, 36]], [[15, 29], [17, 29], [19, 29]]]; // 頭・胴・足
const TABLE20 = [5, 32], LOCK20 = [[5, 22], [6, 22], [7, 22]];
const PLATE20 = [[12, 13], [30, 13]], LEVER20 = [[12, 6], [30, 6]];
const CASES20 = [[8, 46, 0], [13, 46, 1], [18, 46, 2], [23, 46, 3], [28, 46, 4], [33, 46, 5], [38, 46, 6], [10, 53, 7], [17, 53, 8], [24, 53, 9], [31, 53, 10], [41, 53, 11]];
const WAKE20 = { 0: 'Doll', 2: 'Bubble', 3: 'Flybook', 4: 'Sproutling', 6: 'Shade16', 7: 'Mannequin', 8: 'Pikeman', 9: 'Chimera' }; // 絵の番号 → 動き出すもの
const PLUG20 = [[.62, 0], [2.52, 1], [3.76, 2], [5.66, 3]].map(([a]) => [CX20 + Math.cos(a) * RX20 * .88, CY20 + Math.sin(a) * RY20 * .88]);
function build20() {
  const m = blankMap(107, 58);
  // 1 試作品の陳列廊
  room(m, 2, 44, 48, 55); for (const x of [6, 15, 25, 35]) m[44][x] = 'T'; m[45][3] = 'W';
  for (const [x, y] of CASES20) m[y][x] = '3'; m[54][47] = 'c'; m[54][3] = 'o'; m[45][47] = 'o';
  // 2 組み立て路
  room(m, 2, 24, 48, 40); for (const x of [3, 18, 30, 46]) m[24][x] = 'T';
  for (const P of PRESS20) { fillM(m, P.x0, 25, P.x1, 40, '#'); fillM(m, P.x0, P.y0 - 1, P.x1, P.y0 - 1, 'w'); fillM(m, P.x0, P.y0, P.x1, P.y1, '7'); }
  for (const [x0, y0, x1, y1] of BELTS20) fillM(m, x0, y0, x1, y1, '_');
  for (const S3 of SHELF20) for (const [x, y] of S3) m[y][x] = '4';
  m[TABLE20[1]][TABLE20[0]] = m[TABLE20[1]][TABLE20[0] + 1] = '1'; m[39][14] = 'c'; for (const [x, y] of [[47, 26], [33, 39], [3, 39], [21, 26]]) m[y][x] = 'o'; m[39][32] = 'k';
  fillM(m, 44, 41, 46, 44, '.');
  // 3 溶接蜘蛛の間
  room(m, 2, 4, 40, 20); for (const x of [5, 21, 37]) m[4][x] = 'T'; for (const [x, y] of LEVER20) m[y][x] = '0';
  for (const [x, y] of [[21, 7], [21, 18]]) m[y][x] = 'P'; m[19][39] = 'c'; m[5][39] = 'o'; m[19][3] = 'k';
  fillM(m, 5, 21, 7, 24, '.'); for (const [x, y] of LOCK20) m[y][x] = '!';
  // 4 図面の間
  fillM(m, 41, 11, 43, 13, '.'); fillM(m, 42, 11, 42, 13, 'Z'); room(m, 44, 6, 58, 20); for (const x of [45, 57]) m[6][x] = 'T'; m[7][46] = 'W'; m[7][57] = 't'; m[19][45] = 'o';
  // 5 大実験場
  room(m, 68, 2, 104, 36); for (const x of [71, 78, 94, 101]) m[2][x] = 'T';
  for (const [x, y] of WBENCH20) m[y][x] = 'j'; for (const [x, y] of [[74, 7], [98, 7], [74, 32], [98, 32]]) m[y][x] = 'P';
  fillM(m, 83, 3, 89, 5, '2');
  fillM(m, 59, 17, 67, 17, 'w'); fillM(m, 59, 18, 67, 20, '.');
  return m;
}
const pressT20 = P => ((S20.time || 0) + P.ph) % PCYC20;
// プレスの高さ（0＝落ちきった、1＝上）
const pressH20 = P => { const t = pressT20(P); return t < 1.8 ? 1 : t < 2.35 ? 1 : t < 2.45 ? 1 - (t - 2.35) / .1 : t < 2.75 ? 0 : (t - 2.75) / (PCYC20 - 2.75); };
const s20solid = (c, x, y) => 'j12340980'.includes(c) ? true : c === '_' ? false : c === '!' ? !(S20.doll && S20.doll.st === 'lock') : c === '7' ? PRESS20.some(P => x >= P.x0 && x <= P.x1 && y >= P.y0 && y <= P.y1 && pressH20(P) < .35) : undefined;
const s20sight = c => 'j1234097_'.includes(c) ? false : c === '8' ? true : c === '!' ? !(S20.doll && S20.doll.st === 'lock') : undefined;
function s20tile(gg, x, y, c) {
  const X = x * TS, Y = y * TS;
  if (c === '8' || c === '!' || c === '7' || c === '_' || c === '2' || c === '3' || c === '4' || c === '1' || c === '0') { s20tile(gg, x, y, '.');
    if (c === '7') { gg.fillStyle = '#1e1e22'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = '#3a3a42'; gg.fillRect(X + 2, Y + 2, TS - 4, TS - 4); gg.fillStyle = '#2a2a30'; for (let k = 0; k < 4; k++) gg.fillRect(X + 4, Y + 5 + k * 7, TS - 8, 2); }
    if (c === '_') { gg.fillStyle = '#24242a'; gg.fillRect(X, Y, TS, TS); }
    return true; }
  if (c === '9') { gg.fillStyle = '#07070c'; gg.fillRect(X, Y, TS, TS); const up = at(x, y - 1); if (up !== '9' && up !== '#') { gg.fillStyle = '#4a4238'; gg.fillRect(X, Y, TS, 6); gg.fillStyle = '#2a2620'; gg.fillRect(X, Y + 6, TS, 8); for (let k = 0; k < 4; k++) { gg.fillStyle = '#1a1814'; gg.fillRect(X + k * 8 + (x * 3 % 5), Y + 12, 4, 6 + (x * 7 + k * 5) % 9); } } return true; }
  if (c === '.' || c === 'j') {
    if (x >= 68) { // 大実験場：黒い鉄板に、真鍮の継ぎ目。円の内側は磨いた真鍮色の床
      const e = ell20(TC(x), TC(y)), in2 = e < 1; gg.fillStyle = in2 ? ((x + y) % 2 ? '#4a4236' : '#50483a') : (x + y) % 2 ? '#30333a' : '#363a42'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = in2 ? 'rgba(255,214,140,.10)' : 'rgba(255,255,255,.05)'; gg.fillRect(X, Y, TS, 1); gg.fillRect(X, Y, 1, TS); gg.fillStyle = 'rgba(0,0,0,.35)'; gg.fillRect(X, Y + TS - 1, TS, 1); gg.fillRect(X + TS - 1, Y, 1, TS);
      gg.fillStyle = in2 ? '#8a744a' : '#6a6e7a'; for (const [a, b] of [[3, 3], [TS - 5, 3], [3, TS - 5], [TS - 5, TS - 5]]) gg.fillRect(X + a, Y + b, 2, 2);
      if ((x * 7 + y * 13) % 11 === 0) { gg.fillStyle = 'rgba(0,0,0,.18)'; gg.beginPath(); gg.ellipse(X + 14, Y + 18, 11, 6, x, 0, 7); gg.fill(); } return true; }
    if (y >= 44 || (y >= 41 && y < 44)) { // 陳列廊：黒と濃緑の市松の石床と、赤い絨毯
      gg.fillStyle = (x + y) % 2 ? '#262a2c' : '#2e3436'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = 'rgba(255,255,255,.05)'; gg.fillRect(X, Y, TS, 1);
      if ((y === 49 || y === 50) && x < 46 || (y <= 50 && x === 45)) { gg.fillStyle = '#4e1820'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = 'rgba(0,0,0,.15)'; for (let k = 0; k < 4; k++) gg.fillRect(X, Y + k * 8 + 3, TS, 1); gg.fillStyle = '#a07a3a'; if (y === 49 && x < 45) gg.fillRect(X, Y + 2, TS, 2); if (y === 50 && x < 46) gg.fillRect(X, Y + TS - 4, TS, 2); } return true; }
    gg.fillStyle = (x + y) % 2 ? '#34332f' : '#3a3934'; gg.fillRect(X, Y, TS, TS); gg.fillStyle = 'rgba(0,0,0,.3)'; gg.fillRect(X, Y + TS - 1, TS, 1); gg.fillRect(X + TS - 1, Y, 1, TS); gg.fillStyle = '#5a5a54'; gg.fillRect(X + 3, Y + 3, 2, 2); gg.fillRect(X + TS - 5, Y + TS - 5, 2, 2);
    const q = (x * 31 + y * 17) % 23; if (q === 0) { gg.fillStyle = '#57534a'; gg.fillRect(X + 9, Y + 12, 7, 2); gg.fillRect(X + 15, Y + 14, 2, 5); } if (q === 5) { gg.fillStyle = 'rgba(0,0,0,.22)'; gg.beginPath(); gg.ellipse(X + 16, Y + 16, 10, 6, 0, 0, 7); gg.fill(); }
    return true; }
  return false;
}

// ================= 陳列廊：ガラスの箱と、見回りの灯 =================
function wakeCase20(i) {
  const C = S20.cases[i]; if (!C || C.open || !WAKE20[C.k]) return; C.open = 1; const X = TC(C.x), Y = TC(C.y); SFX.hit(); noise(.4, .06, 3500); tone(2400, 900, .3, 'triangle', .04);
  for (let k = 0; k < 22; k++) parts.push({ x: X + (Math.random() - .5) * 26, y: Y - Math.random() * 44, vx: (Math.random() - .5) * 160, vy: -Math.random() * 90, life: .9, col: k % 2 ? 'rgba(200,240,235,.8)' : '#8ad8c8', g: 320 });
  const mk2 = window['make' + WAKE20[C.k]]; if (mk2) { const n = mk2(X, Y + (C.y > 50 ? -40 : 40)); n.woke20 = 1; if (n.st === 'sleep') n.st = 'idle'; enemies.push(n); }
}
function lampUpdate20(dt) {
  for (const L of S20.lamps) { L.x += L.v * dt; if (L.x < 9 * TS) L.v = Math.abs(L.v); if (L.x > 43 * TS) L.v = -Math.abs(L.v); L.y = TC(L.row) + Math.sin(time * .9 + L.ph) * 58; L.cd = Math.max(0, L.cd - dt);
    if (mode === 'play' && L.cd <= 0 && Math.hypot(girl.x - L.x, (girl.y - L.y) / .6) < 40) { L.cd = 5; SFX.alert(); let b = -1, bd = 1e9; S20.cases.forEach((C, i) => { const d = Math.hypot(TC(C.x) - girl.x, TC(C.y) - girl.y); if (!C.open && WAKE20[C.k] && d < bd) { bd = d; b = i; } }); if (b >= 0 && bd < 330) wakeCase20(b); } }
}
// 箱の中身：0 踊る人形 1 道化の仮面 2 洗濯桶の泡 3 飛ぶ本 4 芽 5 金の兵の頭 6 鏡の影 7 マネキン 8 槍の兜 9 つぎはぎ 10 梟 11 空（赤い頭巾の絵）
function drawCase20(C) {
  const X = TC(C.x), Y = (C.y + 1) * TS, k = C.k, t = time + C.x; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(X, Y, 21, 6, 0, 0, 7); g.fill();
  g.fillStyle = '#3a2618'; g.fillRect(X - 18, Y - 14, 36, 14); g.fillStyle = '#5a3c24'; g.fillRect(X - 18, Y - 14, 36, 3); g.fillStyle = '#c8a050'; g.fillRect(X - 7, Y - 9, 14, 5); g.fillStyle = '#5a4420'; g.fillRect(X - 5, Y - 7, 10, 1);
  if (!C.open) { g.fillStyle = 'rgba(40,90,86,.35)'; g.fillRect(X - 16, Y - 62, 32, 48); const by = Y - 18 + Math.sin(t) * 1.5; g.save(); g.translate(X, by);
    if (k === 0) { g.fillStyle = '#c8485a'; g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.lineTo(0, -20); g.fill(); g.fillStyle = '#f0e2d0'; g.beginPath(); g.arc(0, -24, 6, 0, 7); g.fill(); g.fillStyle = '#1a1a20'; g.fillRect(-3, -25, 2, 2); g.fillRect(2, -25, 2, 2); }
    else if (k === 1) { g.fillStyle = '#f4f0e8'; g.beginPath(); g.ellipse(0, -18, 9, 13, 0, 0, 7); g.fill(); g.fillStyle = '#1a1a20'; g.fillRect(-5, -22, 3, 4); g.fillRect(2, -22, 3, 4); g.strokeStyle = '#a82a3a'; g.lineWidth = 2; g.beginPath(); g.arc(0, -16, 6, .3, 2.8); g.stroke(); g.fillStyle = '#c8203a'; g.fillRect(-1, -19, 2, 2); }
    else if (k === 2) { g.strokeStyle = '#a8d8f0'; g.lineWidth = 1.5; for (const [a, b, r] of [[0, -14, 9], [-6, -28, 5], [6, -33, 3]]) { g.beginPath(); g.arc(a, b, r, 0, 7); g.stroke(); g.fillStyle = 'rgba(200,235,255,.25)'; g.fill(); } }
    else if (k === 3) { const f = Math.sin(t * 2) * 3; g.fillStyle = '#7a2a3a'; g.beginPath(); g.moveTo(0, -14); g.lineTo(-13, -22 - f); g.lineTo(-13, -12 - f); g.lineTo(0, -5); g.lineTo(13, -12 - f); g.lineTo(13, -22 - f); g.fill(); g.fillStyle = '#efe6d2'; g.fillRect(-10, -18 - f, 9, 4); g.fillRect(1, -18 - f, 9, 4); }
    else if (k === 4) { g.strokeStyle = '#5aa84a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-6, -12, 0, -22); g.stroke(); g.fillStyle = '#8ad86a'; g.beginPath(); g.ellipse(-7, -23, 7, 4, .5, 0, 7); g.fill(); g.beginPath(); g.ellipse(7, -24, 7, 4, -.5, 0, 7); g.fill(); }
    else if (k === 5) { g.fillStyle = '#c8a050'; g.fillRect(-10, -26, 20, 22); g.fillStyle = '#e8c878'; g.fillRect(-10, -26, 20, 3); g.fillStyle = '#2a1a0a'; g.fillRect(-7, -18, 14, 4); g.fillStyle = '#ff9a3d'; g.fillRect(-4, -17, 3, 2); g.fillRect(2, -17, 3, 2); }
    else if (k === 6) { g.fillStyle = '#0c0c18'; g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.lineTo(5, -26); g.lineTo(-5, -26); g.fill(); g.beginPath(); g.arc(0, -29, 7, 0, 7); g.fill(); g.fillStyle = '#a060ff'; g.fillRect(-3, -30, 2, 2); g.fillRect(2, -30, 2, 2); }
    else if (k === 7) { g.fillStyle = '#c8b8a0'; g.beginPath(); g.moveTo(-8, -4); g.lineTo(8, -4); g.lineTo(5, -22); g.lineTo(-5, -22); g.fill(); g.beginPath(); g.ellipse(0, -29, 5, 7, 0, 0, 7); g.fill(); g.fillStyle = '#6a5a4a'; g.fillRect(-1, -4, 2, 4); }
    else if (k === 8) { g.fillStyle = '#7a7e8e'; g.beginPath(); g.arc(0, -16, 9, Math.PI, 0); g.fill(); g.fillRect(-9, -16, 18, 10); g.fillStyle = '#1a1a20'; g.fillRect(-6, -14, 12, 3); g.fillStyle = '#a82a3a'; g.fillRect(-1, -34, 3, 10); g.fillStyle = '#c8ccd8'; g.fillRect(11, -38, 2, 36); }
    else if (k === 9) { g.fillStyle = '#6a8a6a'; g.fillRect(-9, -18, 9, 18); g.fillStyle = '#8a6a5a'; g.fillRect(0, -18, 9, 18); g.fillStyle = '#c8b090'; g.fillRect(-6, -30, 12, 12); g.fillStyle = '#1a1a20'; g.fillRect(-4, -26, 3, 3); g.fillRect(2, -25, 2, 2); g.fillStyle = '#3a2a2a'; for (let q = 0; q < 4; q++) g.fillRect(-2, -17 + q * 4, 4, 1); }
    else if (k === 10) { g.fillStyle = '#6a5038'; g.beginPath(); g.ellipse(0, -14, 9, 13, 0, 0, 7); g.fill(); g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(-4, -20, 3.5, 0, 7); g.arc(4, -20, 3.5, 0, 7); g.fill(); g.fillStyle = '#1a1a20'; g.fillRect(-5, -21, 2, 2); g.fillRect(3, -21, 2, 2); }
    else { g.fillStyle = '#e8dcc0'; g.fillRect(-9, -36, 18, 24); g.fillStyle = '#b8a888'; g.fillRect(-9, -36, 18, 1); g.fillStyle = '#a8323a'; g.beginPath(); g.moveTo(-6, -14); g.lineTo(6, -14); g.lineTo(4, -26); g.arc(0, -27, 5, 0, Math.PI, true); g.fill(); g.fillStyle = '#f0d8c0'; g.fillRect(-2, -28, 4, 4); }
    g.restore();
    g.fillStyle = 'rgba(190,240,235,.10)'; g.fillRect(X - 16, Y - 62, 32, 48); g.fillStyle = 'rgba(230,255,250,.35)'; g.fillRect(X - 13, Y - 58, 2, 38); g.fillRect(X - 9, Y - 58, 1, 20); }
  else { g.fillStyle = 'rgba(190,240,235,.45)'; for (let q = 0; q < 6; q++) { const a = X - 16 + q * 6; g.beginPath(); g.moveTo(a, Y - 14); g.lineTo(a + 6, Y - 14); g.lineTo(a + (q * 5 % 6), Y - 18 - (q * 7 % 11)); g.fill(); } }
  g.fillStyle = '#6a5030'; g.fillRect(X - 18, Y - 64, 3, 50); g.fillRect(X + 15, Y - 64, 3, 50); g.fillRect(X - 19, Y - 68, 38, 5); g.fillStyle = '#a07a3a'; g.fillRect(X - 19, Y - 68, 38, 2);
}

// ================= 組み立て路：部品・ネジ坊 =================
// 小さなからくり。a=[頭, 胴, 足]（-1 はまだ無い）。頭：灯籠・やかん・鈴／胴：樽・時計・箱／足：車輪・ばね・長靴
function drawPart20(kind, v, x, y, s = 1) { g.save(); g.translate(x, y); g.scale(s, s);
  if (kind === 0) { if (v === 0) { g.fillStyle = '#c8a050'; g.fillRect(-6, -12, 12, 2); g.fillRect(-6, -1, 12, 2); g.fillStyle = '#ffd98a'; g.fillRect(-5, -10, 10, 9); g.fillStyle = '#3a2a1a'; g.fillRect(-3, -7, 2, 3); g.fillRect(2, -7, 2, 3); g.fillStyle = '#c8a050'; g.fillRect(-1, -15, 2, 3); }
    else if (v === 1) { g.fillStyle = '#8a94a8'; g.beginPath(); g.ellipse(0, -5, 7, 6, 0, 0, 7); g.fill(); g.fillRect(6, -9, 5, 3); g.fillStyle = '#c0cadc'; g.fillRect(-4, -9, 5, 2); g.fillStyle = '#1a1a20'; g.fillRect(-4, -6, 2, 3); g.fillRect(1, -6, 2, 3); g.fillStyle = '#5a6478'; g.fillRect(-2, -13, 4, 3); }
    else { g.fillStyle = '#d8a838'; g.beginPath(); g.moveTo(-7, 0); g.quadraticCurveTo(-6, -13, 0, -13); g.quadraticCurveTo(6, -13, 7, 0); g.fill(); g.fillStyle = '#f0d070'; g.fillRect(-3, -11, 2, 7); g.fillStyle = '#2a1a0a'; g.fillRect(-4, -6, 2, 3); g.fillRect(2, -6, 2, 3); g.fillRect(-1, 0, 2, 2); } }
  else if (kind === 1) { if (v === 0) { g.fillStyle = '#8a5a34'; g.beginPath(); g.ellipse(0, -6, 8, 7, 0, 0, 7); g.fill(); g.fillStyle = '#4a4a56'; g.fillRect(-8, -9, 16, 2); g.fillRect(-8, -4, 16, 2); }
    else if (v === 1) { g.fillStyle = '#c8a050'; g.beginPath(); g.arc(0, -6, 8, 0, 7); g.fill(); g.fillStyle = '#f4ecd8'; g.beginPath(); g.arc(0, -6, 6, 0, 7); g.fill(); g.strokeStyle = '#1a1a20'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -10); g.lineTo(0, -6); g.lineTo(3, -5); g.stroke(); }
    else { g.fillStyle = '#4a6a8a'; g.fillRect(-8, -13, 16, 13); g.fillStyle = '#7a9aba'; g.fillRect(-8, -13, 16, 2); g.fillStyle = '#c8a050'; g.fillRect(-2, -8, 4, 4); } }
  else { if (v === 0) { for (const s2 of [-5, 5]) { g.fillStyle = '#2a2a32'; g.beginPath(); g.arc(s2, -4, 4, 0, 7); g.fill(); g.fillStyle = '#8a8a9a'; g.fillRect(s2 - 1, -5, 2, 2); } g.fillStyle = '#6a6a7a'; g.fillRect(-5, -8, 10, 2); }
    else if (v === 1) { g.strokeStyle = '#b8bccc'; g.lineWidth = 1.5; for (const s2 of [-4, 4]) { g.beginPath(); for (let q = 0; q < 5; q++) g.lineTo(s2 + (q % 2 ? 2.5 : -2.5), -9 + q * 2.2); g.stroke(); } }
    else { g.fillStyle = '#7a3a2a'; for (const s2 of [-6, 2]) { g.fillRect(s2, -9, 4, 7); g.fillRect(s2, -3, 6, 3); } g.fillStyle = '#a85a3a'; g.fillRect(-6, -9, 4, 1); g.fillRect(2, -9, 4, 1); } }
  g.restore(); }
function drawDoll20(x, y, a, s = 1, bob = 0) { drawPart20(2, a[2], x, y, s); drawPart20(1, a[1], x, y - 8 * s + bob, s); drawPart20(0, a[0], x, y - 20 * s + bob * 1.5, s); g.fillStyle = '#a8323a'; g.fillRect(x - 5 * s, y - 21 * s + bob, 10 * s, 2 * s); }
function drawBlueprint20(x, y) { g.fillStyle = '#1e3c66'; g.fillRect(x - 26, y - 30, 52, 44); g.fillStyle = '#2c5288'; g.fillRect(x - 24, y - 28, 48, 40); g.strokeStyle = 'rgba(200,225,255,.25)'; g.lineWidth = 1; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(x - 24 + k * 8, y - 28); g.lineTo(x - 24 + k * 8, y + 12); g.stroke(); } g.fillStyle = '#c8a050'; g.fillRect(x - 28, y - 32, 56, 3); g.fillRect(x - 28, y + 13, 56, 3); drawDoll20(x, y + 9, S20.want, 1.15); }
function assemble20() {
  if (S20.doll) return; const P = S20.pick; if (P.some(v => v < 0)) { SFX.clank(); return; }
  if (P.every((v, i) => v === S20.want[i])) { S20.doll = { x: TC(TABLE20[0]) + 16, y: TC(TABLE20[1]) + 34, st: 'born', t: 0, a: P.slice() }; SFX.craft(); for (let k = 0; k < 24; k++) sparks(TC(TABLE20[0]) + 16, TC(TABLE20[1]) - 6, k % 2 ? '#ffd27a' : '#fff0c0', 1); }
  else { // 違う部品だと、ばらばらになって床に散る（合っていた部品は残る）
    SFX.boom(); shake = 4; P.forEach((v, i) => { if (v !== S20.want[i]) P[i] = -1; }); for (let k = 0; k < 14; k++) sparks(TC(TABLE20[0]) + 16, TC(TABLE20[1]) - 10, '#8a8a9a', 1); }
}
function dollUpdate20(dt) {
  const d = S20.doll; if (!d) return; d.t += dt; const go = (tx, ty, sp) => { const dx = tx - d.x, dy = ty - d.y, e = Math.hypot(dx, dy); if (e > 3) { const k = Math.min(1, sp * dt / e); d.x += dx * k; d.y += dy * k; } d.walk = e > 6; return e; };
  if (d.st === 'born') { if (d.t > 1.3) { d.st = 'go'; d.t = 0; tone(900, 1400, .15, 'triangle', .04); tone(1200, 1700, .15, 'triangle', .04, .15); } }
  else if (d.st === 'go') { if (go(TC(6), d.y > TC(24) && Math.abs(d.x - TC(6)) > 8 ? d.y - 1 : TC(23) + 4, 70) < 8) { d.st = 'turn'; d.t = 0; } }
  else if (d.st === 'turn') { if (d.t > .5 && !d.c) { d.c = 1; SFX.clank(); } if (d.t > 1.2) { d.st = 'lock'; d.t = 0; dirty = true; if (typeof reachT !== 'undefined') reachT = -1; SFX.gate(); shake = 5; } }
  // ボス戦：王が動き出すと、扉から駆けてきて足に飛びつき、歯車をかみ止める（一度だけ）
  else if (d.st === 'run') { const n = enemies.find(e => e.kind === 'tinkerer'); if (!n || n.hp <= 0) { d.st = 'after'; return; } if (go(n.x - 34, n.y + 4, 260) < 14 && n.st !== 'kmorph') { d.st = 'bite'; d.t = 0; n.st = 'kneel'; n.t = 0; n.kd = 5; SFX.clank(); SFX.slam(); shake = 10; for (let k = 0; k < 20; k++) sparks(n.x - 30, n.y - 14, '#ffd27a', 1); } }
  else if (d.st === 'bite') { const n = enemies.find(e => e.kind === 'tinkerer'); if (n) { d.x = n.x - 34; d.y = n.y + 4; } if (d.t > 5) { d.st = 'thrown'; d.t = 0; d.fx = d.x; d.fy = d.y; const a = Math.atan2(CY20 - d.y, CX20 - d.x) + .6; d.tx = Math.max(CX20 - 250, Math.min(CX20 + 250, d.x + Math.cos(a) * 200)); d.ty = Math.max(CY20 - 170, Math.min(CY20 + 200, d.y + Math.sin(a) * 130)); SFX.squeak(); } }
  else if (d.st === 'thrown') { const k = Math.min(1, d.t / .7); d.x = d.fx + (d.tx - d.fx) * k; d.y = d.fy + (d.ty - d.fy) * k; d.h = Math.sin(k * Math.PI) * 70; if (k >= 1) { d.st = 'down'; d.h = 0; SFX.clank(); } }
  else if (d.st === 'after') { const n = enemies.find(e => e.kind === 'tinkerer'); if (n) go(n.x - 46, n.y + 14, 60); }
  if (d.st === 'down' && SK.bossDead && SK.deadT > 1.5) { d.st = 'after'; tone(900, 1400, .2, 'triangle', .04); }
}

// ================= 中ボス：溶接蜘蛛 =================
// 天井を伝って組み立てをする六本足の機械。面をかぶり、腕の先で鉄を焼き切る。大プレスの下に誘い込んでレバーを引くと、殻が割れる
window.makeWeldspider = (x, y) => mk('weldspider', x, y, 38000, { st: 'sleep', cnt: 0, h: 0, la: 0 });
FOES.weldspider = {
  mid: 1, kb: 0, cfg: { on: n => n.st !== 'sleep', sum: [[0], [13, ['protodrone']], [11, ['protodrone', 'chimera']]] },
  hit: n => ({ x: n.x, y: n.y - 30 - (n.h || 0), r: n.h > 40 ? 0 : 30 }),
  armor: n => n.st === 'crush' ? { mul: 2.6, armored: false } : n.st === 'tired' ? { mul: 1.6, armored: false } : { mul: .6, armored: true },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return; if (n.st === 'sleep') { wakeMid(n, 300); return; } n.h = n.h || 0;
    if (n.st === 'roar') { if (n.t > 1.2) { n.st = 'walk'; n.cd = 1; } return; }
    const p = n.hp > n.maxHp * .6 ? 1 : n.hp > n.maxHp * .3 ? 2 : 3; n.face = dx >= 0 ? 1 : -1;
    if (n.st === 'walk') { if (d > 70) { move(n, dx / d * (66 + p * 8) * dt, dy / d * (66 + p * 8) * dt, 22); n.la += dt * 9; } if (d < 40) hurtGirl(1, n.x, n.y); n.cd -= dt;
      if (n.cd <= 0) { n.t = 0; n.did = 0; n.cnt++; const o = ['spit', 'torch', 'leap', 'wire']; n.st = n.cnt % 5 === 0 ? 'tired' : o[(n.cnt + (Math.random() < .3 ? 1 : 0)) % 4]; if (n.st === 'torch') n.ta = Math.atan2(dy, dx); if (n.st === 'leap') SFX.hiss(); } }
    // 火花を扇に吐く
    else if (n.st === 'spit') { if (n.t > .5 && n.did < 2 + p) { n.did++; n.t = .2; const a = Math.atan2(girl.y - 16 - (n.y - 30), dx), N = 5 + p; for (let k = 0; k < N; k++) { const b = a + (k - (N - 1) / 2) * .17; fshot(n.x + n.face * 20, n.y - 30, Math.cos(b) * (170 + n.did * 15), Math.sin(b) * (170 + n.did * 15), { col: k % 2 ? '#ffd27a' : '#ff9a4d', r: 4 }); } noise(.12, .04, 3000); } if (n.did >= 2 + p && n.t > .5) { n.st = 'walk'; n.cd = .7; } }
    // 焼き切る光を回す
    else if (n.st === 'torch') { if (n.t > .7 && !n.did) { n.did = 1; sweepBeam(n.x, n.y - 24, 210, n.ta - 1.3, 1.9, 1.4, 2); if (p >= 2) sweepBeam(n.x, n.y - 24, 210, n.ta + Math.PI + 1.3, -1.9, 1.4, 2); noise(1.3, .04, 4000); } if (n.t > 2.4) { n.st = 'walk'; n.cd = .6; } }
    // 天井へ跳び上がり、影で追って落ちる
    else if (n.st === 'leap') { if (n.t < .5) n.h = n.t / .5 * 260; else if (n.t < 1.9) { n.h = 260; const e = Math.min(1, dt * 3); n.x += dx * e; n.y += dy * e; n.x = Math.max(4 * TS, Math.min(39 * TS, n.x)); n.y = Math.max(7 * TS, Math.min(20 * TS, n.y)); if (n.t > 1.5 && !n.wr) { n.wr = 1; rings.push({ x: n.x, y: n.y, r: 60, t: 0, dur: .55, warn: true }); } } else if (n.t < 2.05) n.h = 260 * (1 - (n.t - 1.9) / .15); else if (!n.did) { n.did = 1; n.h = 0; n.wr = 0; SFX.slam(); shake = 9; if (d < 56) hurtGirl(2, n.x, n.y); shockwave(n.x, n.y, 230, 175, 1); if (p >= 3) later(.4, () => shockwave(n.x, n.y, 230, 175, 1)); } else if (n.t > 2.9) { n.st = 'walk'; n.cd = .5; } }
    // 赤く焼けた針金を張る
    else if (n.st === 'wire') { if (n.t > .3 && n.did < 2 + p) { n.did++; n.t = 0; const a = Math.random() * Math.PI, L = 330; lineShot(girl.x - Math.cos(a) * L / 2, girl.y - 14 - Math.sin(a) * L / 2, a, L, .85, 1); tone(1500, 700, .12, 'square', .02); } if (n.did >= 2 + p && n.t > 1) { n.st = 'walk'; n.cd = .7; } }
    else if (n.st === 'tired') { if (Math.random() < .3) steam(n.x, n.y - 40); if (n.t > 2) { n.st = 'walk'; n.cd = .5; } }
    else if (n.st === 'crush') { if (Math.random() < .5) sparks(n.x + (Math.random() - .5) * 50, n.y - 20, '#ffd27a', 1); if (n.t > 4) { n.st = 'walk'; n.cd = .6; } }
  },
  draw(n) {
    const x = n.x, dead = n.hp <= 0, sq = n.st === 'crush' ? .55 : 1, y = n.y - (n.h || 0), k0 = Math.max(.35, 1 - (n.h || 0) / 400); g.fillStyle = `rgba(0,0,0,${.45 * k0})`; g.beginPath(); g.ellipse(x, n.y, 46 * k0, 14 * k0, 0, 0, 7); g.fill(); if (n.h > 200 && !dead) return;
    flashDraw(() => {
      const by = y - (dead ? 12 : 34 * sq), leg = (s2, k) => { const ph = Math.sin(n.la + k * 2.1 + (s2 > 0 ? 1.6 : 0)) * (n.st === 'walk' ? 6 : 0), bx = x + s2 * (12 + k * 5), kx = x + s2 * (40 + k * 7), ky = by - 26 * sq + k * 13 + ph, fx2 = x + s2 * (46 + k * 5) + ph, fy = y - 8 + k * 7; g.strokeStyle = '#1e2028'; g.lineWidth = 7; g.beginPath(); g.moveTo(bx, by); g.lineTo(kx, ky); g.lineTo(fx2, fy); g.stroke(); g.strokeStyle = '#6a7084'; g.lineWidth = 3.5; g.stroke(); g.fillStyle = '#c8a050'; g.beginPath(); g.arc(kx, ky, 4, 0, 7); g.fill(); };
      for (const s2 of [-1, 1]) for (let k = 0; k < 3; k++) leg(s2, k);
      // 腹：鋲を打った丸い釜。赤い熱がすきまから漏れる
      g.fillStyle = '#23252e'; g.beginPath(); g.ellipse(x, by - 2, 30, 22 * sq, 0, 0, 7); g.fill(); g.fillStyle = '#444858'; g.beginPath(); g.ellipse(x, by - 5, 27, 18 * sq, 0, 0, 7); g.fill(); g.fillStyle = '#666c80'; g.beginPath(); g.ellipse(x - 6, by - 11, 14, 7 * sq, -.3, 0, 7); g.fill();
      const hot = n.st === 'crush' || n.st === 'tired' ? 1 : .5 + .3 * Math.sin(time * 5); g.fillStyle = `rgba(255,${120 + 60 * hot | 0},50,${dead ? .1 : hot})`; for (let k = -1; k <= 1; k++) g.fillRect(x + k * 11 - 3, by + 4, 6, 3); g.fillStyle = '#c8a050'; for (let k = 0; k < 7; k++) { const a = Math.PI + k / 6 * Math.PI; g.fillRect(x + Math.cos(a) * 24 - 1, by - 5 + Math.sin(a) * 15 * sq - 1, 2, 2); }
      if (n.st === 'crush') { g.strokeStyle = '#ffb25a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 20, by - 12); g.lineTo(x - 8, by - 4); g.lineTo(x - 12, by + 6); g.moveTo(x + 4, by - 14); g.lineTo(x + 10, by - 2); g.lineTo(x + 20, by + 2); g.stroke(); }
      // 頭：溶接の面。横長ののぞき窓が光る
      const hx = x + n.face * 20, hy = by + 2; g.fillStyle = '#2e2a2a'; g.fillRect(hx - 11, hy - 12, 22, 22); g.fillStyle = '#57504c'; g.fillRect(hx - 11, hy - 12, 22, 4); g.fillStyle = '#0e1a12'; g.fillRect(hx - 8, hy - 5, 16, 6); g.fillStyle = dead ? '#3a3a3a' : n.st === 'crush' ? '#8a8a8a' : '#6affa0'; g.fillRect(hx - 7 + (Math.sin(time * 2) + 1) * 3, hy - 4, 7, 4);
      // 溶接の腕
      if (!dead) { const tx = x + n.face * 44, ty = by - 4 + Math.sin(time * 4) * 3; g.strokeStyle = '#7a8094'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + n.face * 14, by - 14); g.lineTo(x + n.face * 34, by - 24); g.lineTo(tx, ty); g.stroke(); g.fillStyle = '#c86a3a'; g.fillRect(tx - 3, ty - 2, 6, 8); g.fillStyle = (time * 20 | 0) % 2 ? '#fff6d0' : '#8ad8ff'; g.beginPath(); g.arc(tx, ty + 9, n.st === 'torch' ? 6 : 3, 0, 7); g.fill(); }
    }, n.flash > 0); if (n.st === 'crush' || n.st === 'tired') stars(x, y - 76);
  },
  defeat(n) { n.h = 0; midDefeat(n, 'blueflamer_12'); },
};
// 大プレス（蜘蛛の間）
function pullPlate20(i) { const P = S20.plates[i]; if (P.cd > 0) return; P.cd = 7; P.t = 0; SFX.lever(); const [x, y] = PLATE20[i]; rings.push({ x: TC(x), y: TC(y), r: 62, t: 0, dur: .6, warn: true });
  later(.6, () => { SFX.slam(); shake = 14; P.dn = 1; const X = TC(x), Y = TC(y); for (let k = 0; k < 20; k++) sparks(X + (Math.random() - .5) * 90, Y, '#cfd6e6', 1);
    if (Math.hypot(girl.x - X, (girl.y - Y) / .7) < 54) { hurtGirl(3, X, Y); }
    for (const n of enemies) { if (n.hp <= 0 || n.h > 40 || Math.hypot(n.x - X, (n.y - Y) / .7) > 74) continue; if (n.kind === 'weldspider') { if (n.st !== 'sleep') { n.st = 'crush'; n.t = 0; n.h = 0; hazards.length = 0; _damage(n, n.maxHp * .035, n.x, n.y, 'heavy'); } } else if (!isBig(n)) _damage(n, n.maxHp * 2, X, Y, 'heavy'); } }); }

// ---- 作業台の組み立て ----
const ASM20 = ['chimera', 'protodrone', 'pikesquad', 'mimic', 'dancer', 'cannoncart', 'beebot'];
function startAsm20(n) { const free = S20.wb.filter(w => !w.broken && !w.asm); if (!free.length) return; const w = free[Math.random() * free.length | 0]; w.asm = 0.01; w.kind = ASM20[Math.random() * ASM20.length | 0]; w.hits = 0; tone(300, 600, .5, 'square', .04); }

// ================= ボス：狂えるカラクリ師 =================
const ARMS20 = ['saw', 'flame', 'magnet', 'shield'];
window.makeTinkerer = (x, y) => mk('tinkerer', x, y, 140000, { st: 'sleep', combo: 0, arm: 0, sw: 0, giant: 0, asmT: 6, armT: 0, fa: 0 });
FOES.tinkerer = {
  boss: 1, chapter: 1, kb: 0, bars: bars20, cfg: { on: n => SK.bossOn && n.hp > 0 && n.giant > 0, sum: [[0], [0], [12, ['chimera', 'protodrone']]] },
  hit: n => n.giant ? ({ x: n.x, y: n.y - 58 + (n.kn || 0) * 14, r: 50 }) : ({ x: n.x, y: n.y - 54 - (n.h || 0), r: (n.h || 0) > 60 ? 0 : 34 }),
  armor: n => busy20(n) ? { mul: 0, armored: true } : n.giant ? (n.st === 'kneel' ? { mul: 1.4, armored: false } : n.st === 'vent' ? { mul: .85, armored: false } : { mul: [.6, .48, .35, .25, .18][plugsOn20()], armored: plugsOn20() > 1 }) /* 王の体：受けるダメージは半分 */ : n.st === 'dizzy' ? { mul: 2.6, armored: false } : n.st === 'swap' || n.st === 'recover' ? { mul: 2.2, armored: false } : (ARMS20[n.arm] === 'shield' && !n.giant && Math.abs(Math.atan2(Math.sin(Math.atan2(girl.y - n.y, girl.x - n.x) - n.fa), Math.cos(Math.atan2(girl.y - n.y, girl.x - n.x) - n.fa))) < 1.1) ? { mul: .15, armored: true } : { mul: .8, armored: false },
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'sleep') { if (SK.bossOn) { n.st = 'wake'; n.t = 0; SFX.alert(); for (let k = 0; k < 6; k++) tone(150 + k * 60, 100, .25, 'sawtooth', .05, k * .15); } return; }
    if (n.st === 'wake') { n.sw += dt * 8; if (n.t > 2.2) { n.st = 'idle'; n.cd = .6; } return; }
    const p = n.giant ? 3 : form20(n), A = ARENA20; n.face = dx >= 0 ? 1 : -1;
    { const ta = Math.atan2(dy, dx); let da = ta - n.fa; da = Math.atan2(Math.sin(da), Math.cos(da)); n.fa += Math.max(-1, Math.min(1, da)) * 2 * dt; }
    // 変身：次の姿の境目まで減ったら、そこで止めて姿を変える（一気に削っても飛ばさない）
    n.form = n.form || 1; if (!n.giant && n.st !== 'transform' && n.st !== 'morph' && !n.zero && p > n.form) { n.hp = Math.max(n.hp, n.maxHp * FORM20[n.form] - 1); n.form++; n.st = 'morph'; n.t = 0; n.h = 0; morph20(n); }
    if (n.st === 'morph') { if (Math.random() < .5) sparks(n.x + (Math.random() - .5) * 70, n.y - 40 - Math.random() * 50, n.form === 3 ? '#ff6a3d' : '#ffd27a', 1); if (n.t > 1.9) { n.st = 'idle'; n.cd = .3; n.combo = 0; shockwave(n.x, n.y, 240, 190, 1); if (n.form === 3) later(.45, () => shockwave(n.x, n.y, 240, 190, 1)); SFX.slam(); shake = 10; } return; }
    // 体力が尽きた：椅子が砕け、王の体へ
    if (n.zero && !n.giant && n.st !== 'transform') { n.h = 0; n.burn = n.psn = 0; n.st = 'transform'; n.t = 0; n.tx0 = n.x; n.ty0 = n.y; n.landed = n.sit = 0; n.lift = 0; S20.arm.on = 1; S20.arm.up = 0; fshots.length = 0; hazards.length = 0; pend.length = 0; for (const e of enemies) if (e.minion && e.hp > 0) _damage(e, e.maxHp * 9, n.x, n.y, 'heavy'); SFX.boom(); shake = 14; tone(80, 40, 2, 'sawtooth', .08); for (let k = 0; k < 40; k++) parts.push({ x: n.x, y: n.y - 40, vx: (Math.random() - .5) * 300, vy: -Math.random() * 200, life: 1.2, col: k % 2 ? '#5a5a66' : '#c8a050', g: 300, s: 3 }); }
    if (n.st === 'transform') { transform20(n, dt); return; }
    n.orb = (n.orb || 0) + dt * 2.6; if (n.form === 3 && !(n.h > 0) && n.st !== 'dizzy') for (let k = 0; k < 4; k++) { const [ox, oy] = saw20(n, k); if (Math.hypot(girl.x - ox, girl.y - 14 - oy) < 17) hurtGirl(1, ox, oy); }
    if (n.st === 'dizzy') { if (n.t > 3.2) { n.st = 'idle'; n.cd = .4; } return; }
    // 作業台：ときどき組み立てを始める（第1・第2段階）
    if (!n.giant && p === 1) { n.asmT -= dt; if (n.asmT <= 0) { n.asmT = 9; startAsm20(n); } }
    if (n.giant) return king20(n, dt, dx, dy, d);
    // 磁石の腕：少女の弾を引き寄せて呑みこむ
    if (ARMS20[n.arm] === 'magnet' && n.st !== 'swap') for (let i = bolts.length - 1; i >= 0; i--) { const b = bolts[i], ex = n.x - b.x, ey = n.y - 50 - b.y, e = Math.hypot(ex, ey); if (e < 280) { const sp = Math.hypot(b.vx, b.vy) || 1; b.vx += ex / e * 900 * dt; b.vy += ey / e * 900 * dt; const s2 = Math.hypot(b.vx, b.vy); b.vx *= sp / s2; b.vy *= sp / s2; if (e < 30) { bolts.splice(i, 1); sparks(n.x, n.y - 50, '#9fd8ff', 2); } } }
    if (n.st === 'idle') { n.cd -= dt; if (d > 120) move(n, dx / d * 48 * dt, dy / d * 48 * dt, 28);
      if (n.cd <= 0) { n.t = 0; n.did = 0; n.combo++; if (n.combo % 3 === 0) { n.st = 'swap'; n.next = (n.arm + 1 + (Math.random() * 3 | 0)) % 4; tone(400, 800, .4, 'square', .04); } else if (n.form >= 2 && n.combo % 4 === 0) { n.st = 'storm'; SFX.alert(); } else if (n.form >= 3 && n.combo % 4 === 1) { n.st = 'pounce'; SFX.hiss(); } else n.st = 'attack'; } }
    // 歯車の嵐（第2の姿から）：光輪の歯車を渦に放つ。第3の姿では二重の渦
    else if (n.st === 'storm') { n.sp = (n.sp || 0) + dt; if (n.t > .6 && n.t < 2.8 && n.sp > .11) { n.sp = 0; const N = n.form >= 3 ? 4 : 3; for (let k = 0; k < N; k++) { const a = n.t * (n.form >= 3 && k % 2 ? -2.4 : 2.4) + k * 6.283 / N; fshot(n.x + Math.cos(a) * 30, n.y - 50, Math.cos(a) * 150, Math.sin(a) * 150, { col: k % 2 ? '#c8a050' : '#ff9a4d', r: 5 }); } } if (n.t > 3.2) { n.st = 'idle'; n.cd = .5; } }
    // 跳びかかり（第3の姿）：影が追い、二度つづけて落ちる
    else if (n.st === 'pounce') { if (n.t < .45) n.h = n.t / .45 * 210; else if (n.t < 1.35) { n.h = 210; const e = Math.min(1, dt * 4.5); n.x += dx * e; n.y += dy * e; if (n.t > 1 && !n.wr) { n.wr = 1; rings.push({ x: n.x, y: n.y, r: 58, t: 0, dur: .45, warn: true }); } } else if (n.t < 1.47) n.h = 210 * (1 - (n.t - 1.35) / .12); else if (!n.hitG) { n.hitG = 1; n.h = 0; SFX.slam(); shake = 11; if (d < 56) hurtGirl(2, n.x, n.y); shockwave(n.x, n.y, 260, 190, 1); n.did++; } else if (n.t > 1.75) { n.hitG = n.wr = 0; n.t = 0; if (n.did >= 2) { n.st = 'idle'; n.cd = .9; } } }
    // 付け替え：がら空き
    else if (n.st === 'swap') { n.sw += dt * 6; if (n.t > 1.4) { n.arm = n.next; n.st = 'idle'; n.cd = .3; SFX.clank(); } }
    else if (n.st === 'attack') { if (n.form >= 3) { n.s2 = (n.s2 || 0) - dt; if (n.s2 <= 0) { n.s2 = .85; const b = Math.atan2(girl.y - 16 - (n.y - 60), dx); for (const o of [-.22, 0, .22]) fshot(n.x, n.y - 64, Math.cos(b + o) * 215, Math.sin(b + o) * 215, { col: '#ff6a3d', r: 4 }); tone(700, 300, .1, 'square', .02); } } // 二本目の腕も同時に撃つ
      const W = ARMS20[n.arm], a = Math.atan2(girl.y - 16 - (n.y - 50), girl.x - n.x);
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
    if (n.giant || (n.st === 'transform' && n.sit)) { g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(x, y, 92, 22, 0, 0, 7); g.fill(); if (n.st === 'kfist' && n.t < 1.05) { g.fillStyle = `rgba(0,0,0,${.2 + .3 * Math.min(1, n.t)})`; g.beginPath(); g.ellipse(n.fx, n.fy, 50, 30, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,80,50,.85)'; g.lineWidth = 2; g.stroke(); } if (n.st === 'kmorph') { g.globalAlpha = .5 + .3 * Math.sin(time * 20); g.strokeStyle = n.gform === 3 ? '#8ad8ff' : '#ff8a3d'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y, 60 + n.t * 40 % 90, 18 + n.t * 12 % 27, 0, 0, 7); g.stroke(); g.globalAlpha = 1; } flashDraw(() => drawKing20(x, y - (n.jump || 0), { rider: 1, form: n.giant ? n.gform || 1 : 1, pow: n.st === 'transform' ? Math.min(1, Math.max(0, (n.t - 2.4) / 1.2)) : .3 + .175 * plugsOn20(), kneel: n.kn || 0, fist: n.fist || 0, step: n.kstep || 0, eye: n.st === 'kneel' || n.st === 'vent' ? '#6a6a70' : n.st === 'keyes' ? '#ffffff' : (n.gform || 1) >= 3 ? '#9ae4ff' : '#ff5a3a' }), n.flash > 0); if (n.st === 'kneel' || n.st === 'vent') stars(x, y - 200); return; }
    if (n.st === 'transform') { const ly = y - (n.lift || 0); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, 16, 6, 0, 0, 7); g.fill(); const kx = Math.sin(time * 9) * 3; g.fillStyle = '#2e2620'; g.fillRect(x - 7 + kx, ly - 30, 5, 18); g.fillRect(x + 2 - kx, ly - 30, 5, 18); g.fillStyle = '#4a3a30'; g.fillRect(x - 9, ly - 56, 18, 28); g.fillStyle = '#6a5a48'; g.fillRect(x - 9, ly - 56, 18, 3); g.fillStyle = '#3a3a44'; g.fillRect(x - 10, ly - 73, 20, 17); g.fillStyle = '#ff5a3a'; g.fillRect(x - 6, ly - 66, 12, 3); if (n.t < 1.6) { g.fillStyle = '#4a4a56'; g.fillRect(n.tx0 - 30, n.ty0 - 12, 26, 12); g.fillStyle = '#5a3a24'; g.fillRect(n.tx0 + 2, n.ty0 - 9, 28, 9); } return; }
    if (n.st === 'dizzy') stars(x, y - 124);
    const fm = n.form || 1, up = (n.h || 0) / 1.3 + (fm >= 3 ? 14 : 0), mk0 = n.st === 'morph' ? Math.min(1, n.t / 1.2) : 1;
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(x, y, fm >= 3 ? 52 : 34, fm >= 3 ? 16 : 11, 0, 0, 7); g.fill();
    g.save(); g.translate(x, y); g.scale(1.3, 1.3); g.translate(-x, -y); if (n.st === 'morph') g.translate((Math.random() - .5) * 4, 0); flashDraw(() => {
      if (fm >= 3) { // 蜘蛛の脚：椅子の下から六本。踏みかえながら立つ
        for (const s2 of [-1, 1]) for (let k = 0; k < 3; k++) { const ph = Math.sin(time * 8 + k * 2 + s2) * (n.st === 'idle' ? 4 : 1), bx = x + s2 * (10 + k * 6), by = y - up - 16, kx = x + s2 * (30 + k * 9) * mk0, ky = by - 20 + k * 9 + ph, ex = x + s2 * (38 + k * 9) * mk0 + ph, ey = y - (n.h || 0) / 1.3 - 3 + k * 5; g.strokeStyle = '#17181e'; g.lineWidth = 7; g.beginPath(); g.moveTo(bx, by); g.lineTo(kx, ky); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = '#7a8096'; g.lineWidth = 3.5; g.stroke(); g.fillStyle = '#ff7a3a'; g.beginPath(); g.arc(kx, ky, 3, 0, 7); g.fill(); } }
      g.translate(0, -up);
      if (fm >= 2) { const cx = x, cy = y - 66, R = 40 * mk0; g.fillStyle = `rgba(255,${fm >= 3 ? 90 : 190},60,.16)`; g.beginPath(); g.arc(cx, cy, R + 12, 0, 7); g.fill(); g.save(); g.translate(cx, cy); g.rotate(time * (fm >= 3 ? 3 : 1.4)); g.strokeStyle = '#3a2a14'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke(); g.strokeStyle = fm >= 3 ? '#e07a3a' : '#c8a050'; g.lineWidth = 6; g.stroke(); g.fillStyle = fm >= 3 ? '#ffb060' : '#f0d488'; for (let k = 0; k < 12; k++) { g.rotate(6.2832 / 12); g.beginPath(); g.moveTo(R - 1, -5); g.lineTo(R + 11, 0); g.lineTo(R - 1, 5); g.fill(); } g.restore(); }
      // 背負い椅子：車輪と、背もたれから生えた機械の腕
      if (fm < 3) for (const s2 of [-1, 1]) { g.fillStyle = '#2a2a34'; g.beginPath(); g.arc(x + s2 * 22, y - 10, 10, 0, 7); g.fill(); g.fillStyle = '#6a6a7a'; g.save(); g.translate(x + s2 * 22, y - 10); g.rotate(time * 2); g.fillRect(-1, -8, 2, 16); g.fillRect(-8, -1, 16, 2); g.restore(); }
      g.fillStyle = '#5a3a24'; g.fillRect(x - 26, y - 30, 52, 14); g.fillStyle = '#7a5a34'; g.fillRect(x - 26, y - 30, 52, 3); g.fillStyle = '#4a4a56'; g.fillRect(x - 20, y - 80, 40, 52); g.fillStyle = '#6a6a78'; g.fillRect(x - 20, y - 80, 40, 4);
      // 男：やせた体、溶接の面
      g.fillStyle = '#4a3a30'; g.fillRect(x - 9, y - 58, 18, 28); g.fillStyle = '#6a5a48'; g.fillRect(x - 9, y - 58, 18, 3); g.fillStyle = '#3a3a44'; g.fillRect(x - 10, y - 74, 20, 17); g.fillStyle = '#1a1a20'; g.fillRect(x - 7, y - 68, 14, 4); g.fillStyle = n.st === 'swap' ? '#ffffff' : fm >= 3 ? '#ff3a2a' : '#ff9a4d'; g.fillRect(x - 5 + n.face, y - 67, 10, 2);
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
    }, n.flash > 0); g.restore();
    if (fm >= 3 && !(n.h > 0)) for (let k = 0; k < 4; k++) { const [ox, oy] = saw20(n, k); g.save(); g.translate(ox, oy); g.rotate(time * 18); g.fillStyle = '#17181e'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); g.fillStyle = '#d8dce8'; g.beginPath(); for (let q = 0; q < 16; q++) { const b = q / 16 * 6.283, r = q % 2 ? 12 : 9; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.closePath(); g.fill(); g.fillStyle = '#ff7a3a'; g.beginPath(); g.arc(0, 0, 3.5, 0, 7); g.fill(); g.restore(); }
    if (n.st === 'swap') stars(x, y - 122 - up);
  },
  defeat(n) {
    S.kills = S.kills || {}; const first = !S.kills.tinkerer;
    bossDown(n); n.st = 'finale'; n.ft = 0; n.wx = n.x; n.wy = n.y; n.y += 70; S20.arm && (S20.arm.on = 0); for (const w of S20.wb) w.asm = 0; for (const D0 of [S20.doll]) if (D0 && ['run', 'bite'].includes(D0.st)) D0.st = 'after';
    S20.pic = { x: n.x + 30, y: n.y - 40, vy: -60, z: 40, t: 0 };
    later(3.2, () => { drop('goldgear', n.x + 16, n.y + 20, 3); if (first) drop('c:timestop:1', n.x - 16, n.y + 26, 1); for (let k = 0; k < 5; k++) tone([392, 494, 587, 784, 988][k], 392, .5, 'triangle', .04, k * .14); });
  },
};
// ================= 「王の体」 =================
// 2倍の人より大きい、鉄と真鍮の王。片腕は籠手、片腕はまだ骨組み。胸のまるい穴にカラクリ師が乗り込む
// o: rider 乗っている, kneel 0..1, fist 0..1（籠手を振り上げる）, pow 動力 0..1, step 歩み, wreck 倒れた残骸
function drawKing20(x, y, o = {}) {
  const pw = o.pow ?? 0, kn = o.kneel || 0, st = o.step || 0, eye = o.eye || (pw > .05 ? '#ff5a3a' : '#2a2a30'), I0 = '#1b1d26', I1 = '#363a48', I2 = '#565c70', I3 = '#868da4', G1 = '#7a5a24', G2 = '#c8a050', G3 = '#f0d488';
  g.save(); g.translate(x, y); const dy = kn * 34;
  const box = (a, b, w, h, c1, c2, c3) => { g.fillStyle = c1; g.fillRect(a, b, w, h); g.fillStyle = c2; g.fillRect(a, b, w, Math.max(2, h * .12)); g.fillRect(a, b, 2, h); g.fillStyle = c3; g.fillRect(a + w - 3, b, 3, h); g.fillRect(a, b + h - 3, w, 3); };
  const fm = o.form || 1;
  // 第3の姿：背中に大きな歯車と、刃の翼
  if (fm >= 3) { g.save(); g.translate(0, -140 + dy); g.fillStyle = `rgba(120,200,255,${.12 + .05 * Math.sin(time * 5)})`; g.beginPath(); g.arc(0, 0, 132, 0, 7); g.fill();
    for (const s2 of [-1, 1]) for (let k = 0; k < 6; k++) { g.save(); g.scale(s2, 1); g.rotate(-1.15 + k * .3 + Math.sin(time * 2 + k * .4) * .06); g.fillStyle = I0; g.beginPath(); g.moveTo(30, -8); g.lineTo(150 - k * 9, -3); g.lineTo(164 - k * 9, 4); g.lineTo(30, 10); g.fill(); g.fillStyle = k % 2 ? I2 : I3; g.beginPath(); g.moveTo(32, -5); g.lineTo(148 - k * 9, -1); g.lineTo(158 - k * 9, 3); g.lineTo(32, 5); g.fill(); g.fillStyle = '#8ad8ff'; g.fillRect(40, -1, 88 - k * 8, 2); g.restore(); }
    g.rotate(time * .7); g.strokeStyle = G1; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 84, 0, 7); g.stroke(); g.strokeStyle = G2; g.lineWidth = 11; g.stroke(); g.fillStyle = G3; for (let k = 0; k < 16; k++) { g.rotate(.3927); g.fillRect(88, -7, 14, 14); } g.restore(); }
  // 破れた赤いマント（背中）
  g.fillStyle = fm >= 3 ? '#1a2c50' : '#3c0f18'; g.beginPath(); g.moveTo(-58, -158 + dy); g.lineTo(58, -158 + dy); g.lineTo(78 + Math.sin(time * 1.3) * 4, -22); for (let k = 0; k < 8; k++) g.lineTo(66 - k * 19, -10 - (k % 2) * 16 + Math.sin(time * 2 + k) * 2); g.lineTo(-78 + Math.sin(time * 1.1) * 4, -22); g.closePath(); g.fill(); g.fillStyle = '#5c1824'; for (let k = 0; k < 5; k++) g.fillRect(-56 + k * 26, -150 + dy, 5, 118 - dy);
  // 脚
  for (const s2 of [-1, 1]) { const up = Math.max(0, Math.sin(st + (s2 > 0 ? Math.PI : 0))) * 12, lx = s2 * 26; box(lx - 13, -66 + dy - up, 26, 40 - dy * .6, I1, I2, I0); g.fillStyle = G2; g.beginPath(); g.arc(lx, -40 + dy * .7 - up, 9, 0, 7); g.fill(); g.fillStyle = G1; g.beginPath(); g.arc(lx, -40 + dy * .7 - up, 4, 0, 7); g.fill(); box(lx - 15, -32 + dy * .6 - up, 30, 24 - dy * .4, I1, I2, I0); box(lx - 19 + s2 * 3, -11 - up, 38, 11, I2, I3, I0); g.fillStyle = G2; g.fillRect(lx - 19 + s2 * 3, -11 - up, 38, 2); }
  g.translate(0, dy);
  // 腰の前垂れ
  box(-34, -82, 68, 20, I1, I2, I0); g.fillStyle = '#7a1e2e'; g.fillRect(-15, -78, 30, 40 - dy * .5); g.fillStyle = G2; g.fillRect(-15, -78, 30, 3); g.fillRect(-15, -41 - dy * .5, 30, 3); g.fillStyle = G3; g.beginPath(); g.arc(0, -60, 5, 0, 7); g.fill();
  // 骨組みの腕（右）：むき出しの棒と歯車と管
  { const ex = 82, ey = -112 + Math.sin(time * 1.7) * 3, hx = 86, hy = -64 + Math.sin(time * 1.7) * 5; g.strokeStyle = I0; g.lineWidth = 9; g.beginPath(); g.moveTo(58, -146); g.lineTo(ex, ey); g.lineTo(hx, hy); g.stroke(); g.strokeStyle = I3; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#a84a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(54, -138); g.quadraticCurveTo(96, -130, hx + 5, hy); g.stroke(); g.save(); g.translate(ex, ey); g.rotate(time * (1 + pw * 3)); g.fillStyle = G2; for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.fillRect(-3, -14, 6, 6); } g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.fillStyle = I0; g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill(); g.restore(); g.strokeStyle = I2; g.lineWidth = 4; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + k * 9, hy + 13); g.lineTo(hx + k * 7, hy + 22); g.stroke(); } }
  // 第2の姿から：骨の腕が溶けた鉄の大砲になる
  if (fm >= 2) { const ax = 84, ay = -92 + Math.sin(time * 1.7) * 3; g.save(); g.translate(ax, ay); g.rotate(.32); g.fillStyle = I0; g.fillRect(-21, -46, 42, 84); g.fillStyle = I1; g.fillRect(-18, -44, 36, 80); g.fillStyle = I2; g.fillRect(-18, -44, 11, 80); g.fillStyle = G2; for (const q of [-40, -10, 22]) g.fillRect(-21, q, 42, 6); g.fillStyle = I0; g.beginPath(); g.ellipse(0, 40, 21, 8, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,${120 + 60 * Math.sin(time * 6) | 0},50,.95)`; g.beginPath(); g.ellipse(0, 40, 14, 5, 0, 0, 7); g.fill(); g.fillStyle = '#ff9a3d'; for (let q = 0; q < 3; q++) g.fillRect(-6 + q * 5, -30 + q * 14, 3, 11); g.restore(); if (Math.random() < .12) parts.push({ x: x + 72, y: y + dy - 50, vx: (Math.random() - .5) * 20, vy: 30, life: .6, col: '#ff9a3d', g: 90 }); }
  // 胴：樽のような胸当て
  g.fillStyle = I0; g.beginPath(); g.moveTo(-56, -152); g.lineTo(56, -152); g.lineTo(48, -84); g.lineTo(34, -72); g.lineTo(-34, -72); g.lineTo(-48, -84); g.closePath(); g.fill();
  g.fillStyle = I1; g.beginPath(); g.moveTo(-53, -149); g.lineTo(53, -149); g.lineTo(45, -86); g.lineTo(32, -75); g.lineTo(-32, -75); g.lineTo(-45, -86); g.closePath(); g.fill(); g.fillStyle = I2; g.beginPath(); g.moveTo(-53, -149); g.lineTo(-10, -149); g.lineTo(-26, -78); g.lineTo(-45, -86); g.closePath(); g.fill(); g.fillStyle = I3; g.fillRect(-50, -149, 100, 3); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(-46, -142, 5, 48);
  if (fm >= 2) { g.strokeStyle = fm >= 3 ? `rgba(140,220,255,${.7 + .3 * Math.sin(time * 6)})` : `rgba(255,140,50,${.7 + .3 * Math.sin(time * 6)})`; g.lineWidth = 2; g.beginPath(); g.moveTo(-44, -140); g.lineTo(-30, -122); g.lineTo(-38, -102); g.moveTo(42, -138); g.lineTo(31, -120); g.lineTo(39, -100); g.stroke(); }
  g.fillStyle = G2; g.fillRect(-49, -92, 98, 4); g.fillStyle = G1; g.fillRect(-49, -88, 98, 2); g.fillStyle = G3; for (let k = 0; k < 9; k++) g.fillRect(-46 + k * 11, -145, 3, 3);
  // 胸の穴：炉の口。中にカラクリ師
  g.fillStyle = G1; g.beginPath(); g.arc(0, -117, 27, 0, 7); g.fill(); g.fillStyle = G2; g.beginPath(); g.arc(0, -118, 26, 0, 7); g.fill(); g.fillStyle = '#0c0a10'; g.beginPath(); g.arc(0, -117, 21, 0, 7); g.fill();
  if (pw > 0) { g.fillStyle = fm >= 3 ? `rgba(150,225,255,${.55 + .3 * Math.sin(time * 7)})` : `rgba(255,${110 + 40 * Math.sin(time * 7) | 0},40,${.25 + .4 * pw})`; g.beginPath(); g.arc(0, -117, 21, 0, 7); g.fill(); }
  if (o.rider) { g.fillStyle = '#4a3a30'; g.fillRect(-9, -114, 18, 16); g.fillStyle = '#6a5a48'; g.fillRect(-9, -114, 18, 3); g.fillStyle = '#2e2e38'; g.fillRect(-10, -131, 20, 17); g.fillStyle = '#57575f'; g.fillRect(-10, -131, 20, 4); g.fillStyle = '#0c0c12'; g.fillRect(-7, -125, 14, 5); g.fillStyle = kn > .3 ? '#8a8a8a' : '#ff5a3a'; g.fillRect(-6, -124, 12, 3); for (const s2 of [-1, 1]) { g.strokeStyle = '#a84a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(s2 * 9, -108); g.lineTo(s2 * 19, -114); g.stroke(); } }
  else { g.save(); g.translate(0, -117); g.rotate(time * .6); g.fillStyle = '#3a3440'; for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.fillRect(-2, -14, 4, 5); } g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.restore(); }
  g.strokeStyle = 'rgba(200,160,80,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-15, -132); g.lineTo(-15, -102); g.moveTo(15, -132); g.lineTo(15, -102); g.stroke();
  // 肩当て
  for (const s2 of [-1, 1]) { g.fillStyle = I0; g.beginPath(); g.ellipse(s2 * 58, -146, 25, 19, s2 * .25, 0, 7); g.fill(); g.fillStyle = s2 < 0 ? I2 : I1; g.beginPath(); g.ellipse(s2 * 58, -148, 22, 15, s2 * .25, 0, 7); g.fill(); g.fillStyle = I3; g.beginPath(); g.ellipse(s2 * 58 - 6, -154, 10, 4, s2 * .25, 0, 7); g.fill(); g.strokeStyle = G2; g.lineWidth = 3; g.beginPath(); g.ellipse(s2 * 58, -145, 24, 17, s2 * .25, .3, 2.8); g.stroke(); }
  // 籠手の腕（左）
  { const f = o.fist || 0, ex = -80 - f * 4, ey = -108 - f * 58, hx = -84 + f * 14, hy = -62 - f * 142; g.strokeStyle = I0; g.lineWidth = 24; g.beginPath(); g.moveTo(-60, -140); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = I1; g.lineWidth = 19; g.stroke(); g.strokeStyle = I0; g.lineWidth = 28; g.beginPath(); g.moveTo(ex, ey); g.lineTo(hx, hy); g.stroke(); g.strokeStyle = I2; g.lineWidth = 22; g.stroke(); g.fillStyle = G2; g.beginPath(); g.arc(ex, ey, 9, 0, 7); g.fill(); g.fillStyle = G1; g.beginPath(); g.arc(ex, ey, 4, 0, 7); g.fill(); box(hx - 18, hy - 6, 36, 28, I2, I3, I0); g.fillStyle = I0; for (let k = 0; k < 3; k++) g.fillRect(hx - 9 + k * 9, hy + 6, 2, 16); g.fillStyle = G2; g.fillRect(hx - 18, hy - 6, 36, 4); }
  // 首・頭：鉄の仮面と、鎖のひげ、煙突の冠
  const tw = Math.sin(time * 1.1) * 2 * pw + kn * 5; g.translate(tw, kn * 8); g.fillStyle = I0; g.fillRect(-14, -166, 28, 18);
  box(-23, -202, 46, 42, I2, I3, I0); g.fillStyle = I1; g.fillRect(-23, -180, 46, 20); g.fillStyle = I0; g.fillRect(-18, -190, 14, 8); g.fillRect(4, -190, 14, 8); g.fillStyle = eye; g.fillRect(-15, -188, 8, 4); g.fillRect(7, -188, 8, 4); g.fillStyle = I3; g.fillRect(-3, -194, 6, 18); g.fillStyle = I0; for (let k = 0; k < 5; k++) g.fillRect(-14 + k * 6, -172, 3, 9);
  g.strokeStyle = '#9a9eae'; g.lineWidth = 2; g.setLineDash([3, 2]); for (let k = 0; k < 7; k++) { const a = -18 + k * 6, L = 20 + 14 * (1 - Math.abs(k - 3) / 3); g.beginPath(); g.moveTo(a, -161); g.quadraticCurveTo(a + Math.sin(time * 2 + k) * 2, -161 + L / 2, a * .8, -161 + L); g.stroke(); } g.setLineDash([]);
  g.fillStyle = G1; g.fillRect(-27, -210, 54, 11); g.fillStyle = G2; g.fillRect(-27, -210, 54, 7); g.fillStyle = G3; g.fillRect(-27, -210, 54, 2); for (let k = 0; k < 5; k++) { const a = -25 + k * 11, h = [16, 21, 28, 21, 16][k]; g.fillStyle = G1; g.fillRect(a, -210 - h, 7, h); g.fillStyle = G2; g.fillRect(a, -210 - h, 4, h); g.fillStyle = I0; g.fillRect(a - 1, -212 - h, 9, 4); g.fillStyle = k % 2 ? '#a82a3a' : '#3a8ac8'; g.fillRect(a + 1, -207, 4, 3); if (pw > .4 && Math.random() < .06) parts.push({ x: x + a + 3, y: y + dy - 214 - h, vx: (Math.random() - .5) * 10, vy: -34, life: 1, col: 'rgba(150,150,165,.6)', g: -10, s: 4 }); }
  g.restore();
}
// 足場に吊られた王（動き出す前）。鎖・足場・管
function drawHung20() {
  const X = CX20, Y = 6 * TS + 4; g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(X, Y, 100, 16, 0, 0, 7); g.fill();
  for (const s2 of [-1, 1]) { const a = X + s2 * 112; g.fillStyle = '#2a2220'; g.fillRect(a - 5, Y - 230, 10, 232); g.fillStyle = '#5a4430'; g.fillRect(a - 5, Y - 230, 3, 232); for (let k = 0; k < 5; k++) { g.strokeStyle = '#3a2c20'; g.lineWidth = 3; g.beginPath(); g.moveTo(a - 5, Y - 20 - k * 44); g.lineTo(a + 5, Y - 42 - k * 44); g.stroke(); } }
  g.fillStyle = '#4a3828'; g.fillRect(X - 118, Y - 74, 236, 6); g.fillRect(X - 118, Y - 158, 236, 6); g.fillStyle = '#7a5c3c'; g.fillRect(X - 118, Y - 74, 236, 2); g.fillRect(X - 118, Y - 158, 236, 2);
  g.strokeStyle = '#8a8e9e'; g.lineWidth = 3; g.setLineDash([5, 3]); for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(X + s2 * 40, Y - 330); g.lineTo(X + s2 * 56, Y - 150); g.stroke(); } g.setLineDash([]);
  drawKing20(X, Y - 4, { pow: SK.bossOn ? .25 + .1 * Math.sin(time * 3) : 0 });
  g.strokeStyle = '#a84a2a'; g.lineWidth = 3; for (const [px, py] of [[-116, -40], [116, -50]]) { g.beginPath(); g.moveTo(X + px, Y + py); g.quadraticCurveTo(X + px * .6, Y - 20, X + px * .25, Y - 104); g.stroke(); }
}
const plugsOn20 = () => S20.plugs.filter(p => p.on).length;
const clampKing20 = n => { const e = ell20(n.x, n.y), m2 = .72; if (e > m2) { n.x = CX20 + (n.x - CX20) * m2 / e; n.y = CY20 + (n.y - CY20) * m2 / e; return true; } return false; };
// 王に乗り込んだカラクリ師
function king20(n, dt, dx, dy, d) {
  const G = n.gform = n.gform || 1, rage = n.hp < n.maxHp * .12, q = [1, 1, 1.15, 1.3][G] * (rage ? 1.15 : 1); n.kstep = n.kstep || 0;
  const rest2 = c => { n.st = 'gidle'; n.t = 0; n.cd = c / q; n.did = 0; };
  n.fist = (n.fist || 0) * Math.pow(.02, dt); n.kn = (n.kn || 0) + ((n.st === 'kneel' ? 1 : 0) - (n.kn || 0)) * Math.min(1, dt * 5);
  // 変身：境目で止まり、姿を変える
  if (n.st !== 'kmorph' && gform20(n) > G) { n.hp = Math.max(n.hp, n.maxHp * FORM20[G] - 1); n.gform = G + 1; n.st = 'kmorph'; n.t = 0; n.fist = 0; hazards.length = 0; fshots.length = 0; for (const p of S20.plugs) { p.on = true; p.off = 0; } SFX.boom(); shake = 18; tone(40, G === 1 ? 200 : 420, 1.8, 'sawtooth', .09); }
  if (n.st === 'kmorph') { const c = n.gform === 3 ? '#8ad8ff' : '#ff8a3d'; shake = Math.max(shake, 3); for (let k = 0; k < 2; k++) sparks(n.x + (Math.random() - .5) * 150, n.y - 30 - Math.random() * 150, c, 1); if (n.t > 2.3) { SFX.slam(); shake = 20; for (let k = 0; k < 3; k++) later(k * .4, () => { if (n.hp > 0) shockwave(n.x, n.y, 250, 230, 1); }); n.last = null; rest2(1.2); } return; }
  // 第3の姿：戦いのあいだ、青い雷が降りつづける
  if (G === 3 && n.st !== 'kneel') { n.bolt = (n.bolt || 3) - dt; if (n.bolt <= 0) { n.bolt = 3.6; const pts = [[girl.x, girl.y]]; for (let k = 0; k < 4; k++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * .85; pts.push([CX20 + Math.cos(a) * RX20 * r, CY20 + Math.sin(a) * RY20 * r]); } eruptAt(pts, 32, 1, 2, '#8ad8ff'); tone(1800, 500, .3, 'square', .03); } }
  // 四隅の動力栓が全部抜けると、膝をつく
  if (n.st !== 'kneel' && S20.plugs.length && !plugsOn20()) { n.st = 'kneel'; n.t = 0; n.kd = 7; hazards.length = 0; SFX.slam(); SFX.hiss(); shake = 14; tone(300, 40, 1.6, 'sawtooth', .06); shockwave(n.x, n.y, 200, 220, 0); }
  if (n.st === 'kneel') { if (Math.random() < .4) steam(n.x + (Math.random() - .5) * 90, n.y - 80); if (n.t > (n.kd || 7)) { for (const p of S20.plugs) { if (!p.on) sparks(p.x, p.y - 10, '#8ad8ff', 12); p.on = true; p.off = 0; } tone(60, 300, 1, 'sawtooth', .06); shake = 6; rest2(.8); } return; }
  if (n.st === 'gidle') { n.cd -= dt; if (d > 90) { move(n, dx / d * 58 * q * dt, dy / d * 58 * q * dt, 30); n.kstep += dt * 5; if ((n.kstep / Math.PI | 0) !== ((n.kstep - dt * 5) / Math.PI | 0)) { SFX.stomp(); shake = Math.max(shake, 2.5); } }
    if (n.cd <= 0) { n.t = 0; n.did = 0; n.cnt = (n.cnt || 0) + 1; if (n.cnt % 5 === 0) { n.st = 'vent'; SFX.hiss(); } else { const o = [...['kfist', 'kstride', 'keyes', 'kgear', 'krain'], ...(G >= 2 ? ['kcannon', 'kcannon', 'kslag'] : []), ...(G >= 3 ? ['kcross', 'kcross', 'knova'] : [])].filter(s => s !== n.last); n.st = n.last = o[Math.random() * o.length | 0]; if (n.st === 'kstride') { n.dd = [dx / d, dy / d]; lineShot(n.x, n.y - 14, Math.atan2(dy, dx), 520, .85, 0); SFX.alert(); } if (n.st === 'kfist') { n.fx = girl.x; n.fy = girl.y; } if (n.st === 'keyes') tone(300, 1800, .9, 'sine', .04); } } }
  // 籠手の三連打：影が追い、止まってから落ちる
  else if (n.st === 'kfist') { if (n.t < .75) { n.fist = Math.min(1, n.t / .4); n.fx += (girl.x - n.fx) * Math.min(1, dt * 5); n.fy += (girl.y - n.fy) * Math.min(1, dt * 5); } else if (n.t < 1.05) n.fist = 1; else { n.fist = 0; n.did++; n.t = n.did < 3 ? .1 : 5; SFX.slam(); shake = 12; rings.push({ x: n.fx, y: n.fy, r: 50, t: 0, dur: .3, wave: true }); if (Math.hypot(girl.x - n.fx, (girl.y - n.fy) / .7) < 50) hurtGirl(2, n.fx, n.fy); shockwave(n.fx, n.fy, 150, 190, 1); for (let k = 0; k < 14; k++) parts.push({ x: n.fx, y: n.fy - 4, vx: (Math.random() - .5) * 260, vy: -Math.random() * 180, life: .8, col: k % 2 ? '#6a6458' : '#c8a050', g: 420, s: 3 }); if (n.did >= 3) rest2(1); } }
  // 踏み込み：円の縁まで一直線。勢い余って縁でよろける
  else if (n.st === 'kstride') { if (n.t > .85) { n.kstep += dt * 16; move(n, n.dd[0] * 440 * q * dt, n.dd[1] * 440 * q * dt, 30); if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .8) < 46) hurtGirl(2, n.x, n.y); if (clampKing20(n) || n.t > 2) { SFX.slam(); shake = 13; shockwave(n.x, n.y, 260, 200, 1); n.st = 'vent'; n.t = .6; } } }
  // 目から二本の光
  else if (n.st === 'keyes') { if (n.t > .9 && !n.did) { n.did = 1; const a = Math.atan2((girl.y - 12 - (n.y - 150)) / .7, dx); for (const s2 of [-1, 1]) sweepBeam(n.x + s2 * 11, n.y - 184, 560, a - s2 * .75, s2 * .95 * q, 1.5, 2); noise(1.4, .05, 2500); } if (n.t > 2.7) rest2(.8); }
  // 冠の歯車を渦に放つ
  else if (n.st === 'kgear') { n.sp = (n.sp || 0) + dt; if (n.t > .5 && n.t < 2.7 && n.sp > .1 / q) { n.sp = 0; for (let k = 0; k < 3; k++) { const a = n.t * 2.3 + k * 2.094; fshot(n.x + Math.cos(a) * 34, n.y - 60, Math.cos(a) * 155, Math.sin(a) * 155, { col: k ? '#c8a050' : '#ff9a4d', r: 5, gear20: 1 }); } } if (n.t > 3.1) rest2(.7); }
  // 天井の瓦礫
  else if (n.st === 'krain') { if (n.t > .4 && n.did < 3) { n.did++; n.t = 0; debris20(3 + n.did); n.fist = .6; } if (n.did >= 3 && n.t > 1) rest2(.8); }
  // 大砲（第2の姿から）：三筋の予告のあと、まっすぐ撃ち抜く。狙いなおして三度
  else if (n.st === 'kcannon') { if (n.t > .2 && n.did < 3 && !n.shot) { n.shot = 1; const X = n.x + 78, Y = n.y - 56, a = Math.atan2(girl.y - 14 - Y, girl.x - X); for (const o of [-.24, 0, .24]) lineShot(X, Y, a + o, 760, .75 / q, 2); tone(300, 900, .5, 'sawtooth', .03); } if (n.shot && n.t > .2 + .8 / q) { n.shot = 0; n.did++; n.t = 0; SFX.boom(); shake = 9; } if (n.did >= 3) rest2(.8); }
  // 溶けた鉄（第2の姿から）：足もとから外へ、輪になって噴き上がる
  else if (n.st === 'kslag') { if (n.t > .35 && n.did < 4) { n.did++; n.t = .35 - .42 / q; const R = 60 + n.did * 62, N = 5 + n.did * 3, o = Math.random() * 6; const pts = []; for (let k = 0; k < N; k++) { const a = o + k / N * 6.283; pts.push([n.x + Math.cos(a) * R, n.y + Math.sin(a) * R * .7]); } eruptAt(pts, 27, .8, 2, '#ff8a3d'); SFX.stomp(); } if (n.did >= 4 && n.t > 1.1) rest2(.7); }
  // 十字の光（第3の姿）：四本の光がゆっくり回る。回る向きへ一緒に走る
  else if (n.st === 'kcross') { if (n.t > .9 && !n.did) { n.did = 1; const v = (Math.random() < .5 ? -1 : 1) * .55, a = Math.atan2(dy, dx) + .7; for (let k = 0; k < 4; k++) sweepBeam(n.x, n.y - 60, 620, a + k * 1.5708, v, 3.4, 2); noise(3, .05, 3000); } if (n.t < .9) for (let k = 0; k < 2; k++) sparks(n.x, n.y - 117, '#8ad8ff', 1); if (n.t > 4.5) rest2(.7); }
  // 新星（第3の姿）：広がる輪を重ね、すきまのある弾の輪を放つ
  else if (n.st === 'knova') { if (n.t > .55 && n.did < 4) { n.did++; n.t = 0; shockwave(n.x, n.y, 235, 200, 1); const N = 22, gap = Math.random() * N | 0; for (let k = 0; k < N; k++) { if ((k - gap + N) % N < 5) continue; const a = k / N * 6.283; fshot(n.x + Math.cos(a) * 40, n.y - 40, Math.cos(a) * 130, Math.sin(a) * 130, { col: '#8ad8ff', r: 5 }); } tone(1200, 200, .3, 'triangle', .04); } if (n.did >= 4 && n.t > 1) rest2(.9); }
  // 蒸気を吐いて止まる
  else if (n.st === 'vent') { if (Math.random() < .5) steam(n.x + (Math.random() - .5) * 80, n.y - 120); if (n.t > 2.3 / q) rest2(.5); }
  if (d < 34 && n.st === 'gidle') hurtGirl(1, n.x, n.y); clampKing20(n);
}
function debris20(N) { const pts = [[girl.x, girl.y]]; for (let k = 0; k < N; k++) { const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * .85; pts.push([CX20 + Math.cos(a) * RX20 * r, CY20 + Math.sin(a) * RY20 * r]); } eruptAt(pts, 36, 1.2, 2, '#9a94a0'); for (const [x, y] of pts) S20.rocks.push({ x, y, t: 0, s: 8 + Math.random() * 7, a: Math.random() * 6 }); }
// 姿の境目（体力の割合）。前半・後半とも、三分の一ずつで姿を変える
const FORM20 = [1, .66, .33, 0], form20 = n => n.hp > n.maxHp * .66 ? 1 : n.hp > n.maxHp * .33 ? 2 : 3, gform20 = form20;
const busy20 = n => ['transform', 'morph', 'kmorph'].includes(n.st);
const saw20 = (n, k) => { const a = (n.orb || 0) + k * 1.5708; return [n.x + Math.cos(a) * 92, n.y - 26 + Math.sin(a) * 52]; };
// 部屋の段階：1 作業台 → 2 回る床 → 3 王の体（外の床が落ちる）
const PH20 = n => n.giant || n.zero ? 3 : (n.form || 1) > 1 ? 2 : 1;
// 倒れてよいか：王の体の最後の姿だけ。それまでは次の姿（または王の体）へ
function hold20(n) { if (n.giant && (n.gform || 1) >= 3) return true; const F = n.giant ? n.gform || 1 : n.form || 1; if (!n.giant && F >= 3) { n.hp = 1; n.zero = 1; } else n.hp = Math.max(1, n.maxHp * FORM20[F] - 1); return false; }
function morph20(n) { SFX.boom(); shake = 13; hazards.length = 0; tone(90, n.form === 3 ? 500 : 300, 1.5, 'sawtooth', .07); for (let k = 0; k < 5; k++) tone(300 + k * 150, 200, .15, 'square', .03, .2 + k * .2); for (let k = 0; k < 30; k++) parts.push({ x: n.x, y: n.y - 50, vx: (Math.random() - .5) * 280, vy: -Math.random() * 200, life: 1, col: k % 2 ? '#c8a050' : '#8a8e9e', g: 320, s: 3 }); }
// 体力の帯：姿の境目の刻みと、残りの帯の数
function bars20(n) { for (const f of [.33, .66]) { g.fillStyle = 'rgba(255,226,154,.8)'; g.fillRect(VW / 2 - 100 + 200 * f, 11, 1, 6); } for (let k = 0; k < 2; k++) { const on = k === 0 || !n.giant; g.fillStyle = '#17121c'; g.fillRect(VW / 2 + 108 + k * 10, 9, 8, 10); g.fillStyle = on ? '#e8485a' : '#4a4450'; g.fillRect(VW / 2 + 109 + k * 10, 10, 6, 8); } }
// 第3段階への変わり目：椅子が砕け、天井の腕がカラクリ師をつかんで王の胸へ運ぶ → 王が降り立ち、外の床が落ちる
function transform20(n, dt) {
  const t = n.t, sx = n.tx0, sy = n.ty0, X = CX20, Y = CY20 - 40;
  if (t < 2.4) { const k = Math.max(0, Math.min(1, (t - .7) / 1.5)), e = k * k * (3 - 2 * k); n.x = sx + (X - sx) * e; n.y = sy + (6 * TS - sy) * e; n.lift = Math.sin(Math.min(1, k * 1.2) * Math.PI / 2) * 104; }
  else if (!n.landed) { if (!n.sit) { n.sit = 1; S20.king = 'on'; SFX.gate(); tone(50, 240, 1.4, 'sawtooth', .08); shake = 8; for (let k = 0; k < 30; k++) sparks(X, 6 * TS - 110, '#ffb25a', 1); }
    if (t > 3.6) { const k = Math.min(1, (t - 3.6) / .55); n.x = X; n.y = 6 * TS + (Y - 6 * TS) * k; n.jump = Math.sin(k * Math.PI) * 90; if (k >= 1) { n.landed = 1; n.jump = 0; S20.king = 'out'; fillM(MAP, 83, 3, 89, 5, '.'); dirty = true; SFX.slam(); SFX.boom(); shake = 22; shockwave(n.x, n.y, 420, 240, 1); S20.fallT = 0; debris20(4); if (Math.hypot(girl.x - n.x, girl.y - n.y) < 60) hurtGirl(2, n.x, n.y); } } }
  // 体力の帯がもう一度、満ちていく
  if (t > 3.7) n.hp = n.maxHp * Math.max(.01, Math.min(1, (t - 3.7) / 2.2)); if (t > 3.7 && t < 5.9 && (t * 8 | 0) !== ((t - dt) * 8 | 0)) tone(200 + t * 90, 260 + t * 90, .1, 'triangle', .04);
  if (t > 6.2) { n.hp = n.maxHp; n.gform = 1; n.giant = 1; n.st = 'gidle'; n.cd = .6; n.lift = 0; for (const p of S20.plugs) p.on = true; const D0 = S20.doll; if (D0 && D0.st === 'lock' && !D0.used) { D0.used = 1; later(5, () => { if (n.hp > 0) { D0.st = 'run'; D0.x = 69 * TS; D0.y = TC(19); tone(1200, 1700, .2, 'triangle', .05); } }); } }
}
// 外側の床が落ちる：縁が赤く光って3秒後、外から順に。乗っていたら落ちて即死
const keep20 = (x, y) => (Math.abs(x - 86) <= 2 && y < 19) || (Math.abs(y - 19) <= 1 && x < 86) || ell20(TC(x), TC(y)) < 1.06;
function fallUpdate20(dt) {
  if (S20.fallT < 0) return; const t0 = S20.fallT; S20.fallT += dt;
  if (t0 < 3.4 && (S20.fallT * 3 | 0) !== (t0 * 3 | 0)) { noise(.2, .05, 900); shake = Math.max(shake, 2); }
  for (let w = 0; w < 4; w++) { const T = 3.4 + w * .45; if (t0 < T && S20.fallT >= T) { const lim = [1.6, 1.4, 1.2, 1.0][w]; for (let y = 3; y <= 36; y++) for (let x = 68; x <= 104; x++) if (!keep20(x, y) && MAP[y][x] !== '9' && MAP[y][x] !== '#' && MAP[y][x] !== 'w' && MAP[y][x] !== 'T' && (ell20(TC(x), TC(y)) > lim || w === 3)) { MAP[y][x] = '9'; if (Math.random() < .3) parts.push({ x: TC(x), y: TC(y), vx: (Math.random() - .5) * 40, vy: 60, life: .9, col: '#4a4f5a', g: 500, s: 5 }); }
      dirty = true; SFX.boom(); shake = 9; if (typeof reachT !== 'undefined') reachT = -1;
      const on = e => at(e.x / TS | 0, (e.y - 4) / TS | 0) === '9';
      if (mode === 'play' && on(girl)) { tone(500, 60, .9, 'sine', .06); SFX.hurt(); girl.inv = 0; girl.hp = 0; mode = 'fall'; fade = 0; }
      for (const e of enemies) if (e.hp > 0 && !isBig(e) && on(e)) { e.hp = 0; _damage(e, e.maxHp * 99, e.x, e.y, 'heavy'); } for (const p of pickups) if (on(p)) { const a = Math.atan2(p.y - CY20, p.x - CX20); p.x = CX20 + Math.cos(a) * RX20 * .8; p.y = CY20 + Math.sin(a) * RY20 * .8; } } }
}

// 倒したあと：崩れた椅子に座りこみ、面を外す。手袋、落ちた絵、差し出した歯車
function drawFinale20(n) {
  const x = n.x, y = n.y, T = (n.ft = (n.ft || 0) + 1 / 60); { const k = Math.min(1, T / .7), wx = n.wx ?? n.x, wy = n.wy ?? n.y - 70; g.save(); g.translate(wx, wy); g.rotate(-.06 * k); g.beginPath(); g.rect(-160, -260, 320, 262); g.clip(); drawKing20(0, 46 * k, { pow: Math.max(0, .6 - T / 2), kneel: 1, eye: '#1a1a20' }); g.restore(); if (T < 4 && Math.random() < .3) steam(wx + (Math.random() - .5) * 120, wy - 50); } g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y, 34, 10, 0, 0, 7); g.fill();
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


// ================= 絵：部屋の飾り =================
const seen20 = (x, y, r = 120) => x > cam.x - r && x < cam.x + VW + r && y > cam.y - r && y < cam.y + VH + r;
function drawPress20(P, H) { // 壁の口をふさぐ鉄の塊。H 0..1
  const X = P.x0 * TS, W = (P.x1 - P.x0 + 1) * TS, y0 = P.y0 * TS, y1 = (P.y1 + 1) * TS, hh = y1 - y0, up = H * (hh - 10), warn = H >= 1 && pressT20(P) > 1.8, jx = warn ? (Math.random() - .5) * 3 : 0;
  g.fillStyle = `rgba(0,0,0,${.55 - .35 * H})`; g.fillRect(X + 3, y0 + 3, W - 6, hh - 4); if (warn) { g.fillStyle = `rgba(255,70,40,${.18 + .15 * Math.sin(time * 26)})`; g.fillRect(X, y0, W, hh); }
  g.save(); g.beginPath(); g.rect(X - 6, y0 - 80, W + 12, hh + 82); g.clip(); const by = y0 - up - 18 + jx; g.fillStyle = '#8a8e9c'; for (const s2 of [.25, .75]) { g.fillRect(X + W * s2 - 4, by - 90, 8, 92); g.fillStyle = '#c8ccd8'; g.fillRect(X + W * s2 - 4, by - 90, 2, 92); g.fillStyle = '#8a8e9c'; }
  g.fillStyle = '#2c2f3a'; g.fillRect(X + 1 + jx, by, W - 2, hh + 14); g.fillStyle = '#4a4f60'; g.fillRect(X + 1 + jx, by, W - 2, hh * .35); g.fillStyle = '#6e758c'; g.fillRect(X + 1 + jx, by, W - 2, 4); g.fillRect(X + 1 + jx, by, 3, hh + 14); g.fillStyle = '#8a744a'; for (let r = 0; r < 4; r++) for (const s2 of [8, W - 12]) g.fillRect(X + s2 + jx, by + 10 + r * 24, 4, 4);
  for (let k = 0; k < W / 12 + 1; k++) { g.fillStyle = k % 2 ? '#1a1a1e' : '#c8a020'; g.beginPath(); g.moveTo(X + k * 12 + jx, by + hh + 2); g.lineTo(X + k * 12 + 12 + jx, by + hh + 2); g.lineTo(X + k * 12 + 6 + jx, by + hh + 14); g.lineTo(X + k * 12 - 6 + jx, by + hh + 14); g.fill(); } g.restore();
  // 門の枠と灯
  g.fillStyle = '#3a3e4c'; g.fillRect(X - 7, y0 - 34, 8, hh + 36); g.fillRect(X + W - 1, y0 - 34, 8, hh + 36); g.fillStyle = '#666c82'; g.fillRect(X - 7, y0 - 34, 2, hh + 36); g.fillRect(X + W - 1, y0 - 34, 2, hh + 36); g.fillStyle = '#4a4f60'; g.fillRect(X - 9, y0 - 40, W + 18, 9); g.fillStyle = '#7a8098'; g.fillRect(X - 9, y0 - 40, W + 18, 2);
  g.fillStyle = warn ? '#ff4a2a' : H < .9 ? '#ff9a3d' : '#4ad06a'; g.beginPath(); g.arc(X + W / 2, y0 - 36, 4, 0, 7); g.fill();
}
function decor20(objs) {
  const A = (x, y, d, r) => { if (seen20(x, y, r || 120)) objs.push({ y, d }); };
  // 組み立て路と蜘蛛の間：壁の歯車・管・道具
  const wallY = [[25 * TS, [[8, 'gear'], [14, 'pipe'], [20, 'tools'], [27, 'gear'], [33, 'tools'], [38, 'pipe']]], [5 * TS, [[8, 'pipe'], [16, 'gear'], [25, 'tools'], [34, 'gear']]], [3 * TS, [[73, 'gear'], [75, 'pipe'], [80, 'tools'], [92, 'tools'], [97, 'pipe'], [99, 'gear']]]];
  for (const [y, L] of wallY) for (const [x, k] of L) A(TC(x), y + 1, () => { const X = TC(x), Y = y - 16;
    if (k === 'gear') for (const [ox, oy, r, v] of [[0, 0, 15, .5], [21, 8, 10, -.75]]) { g.save(); g.translate(X + ox, Y + oy); g.rotate(time * v); g.fillStyle = '#1c1812'; g.beginPath(); g.arc(1, 2, r + 2, 0, 7); g.fill(); g.fillStyle = '#7a5c2c'; for (let q = 0; q < 10; q++) { g.rotate(.6283); g.fillRect(-2.5, -r - 2, 5, 5); } g.beginPath(); g.arc(0, 0, r - 1, 0, 7); g.fill(); g.fillStyle = '#b08a44'; g.beginPath(); g.arc(0, 0, r - 4, 0, 7); g.fill(); g.fillStyle = '#2a2014'; g.beginPath(); g.arc(0, 0, r * .3, 0, 7); g.fill(); g.restore(); }
    else if (k === 'pipe') { g.fillStyle = '#5a3020'; g.fillRect(X - 26, Y - 6, 52, 8); g.fillRect(X + 12, Y - 6, 8, 24); g.fillStyle = '#a85a3a'; g.fillRect(X - 26, Y - 6, 52, 2); g.fillRect(X + 12, Y, 2, 18); g.fillStyle = '#7a4428'; for (const q of [-18, 2]) g.fillRect(X + q, Y - 8, 5, 12); g.fillStyle = '#e8e0c8'; g.beginPath(); g.arc(X - 6, Y - 12, 6, 0, 7); g.fill(); g.strokeStyle = '#c83a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(X - 6, Y - 12); g.lineTo(X - 6 + Math.cos(time * .8 + x) * 4, Y - 14 - Math.abs(Math.sin(time * .8 + x)) * 3); g.stroke(); if (Math.random() < .015) steam(X + 16, Y + 18); }
    else { g.fillStyle = '#3a2618'; g.fillRect(X - 22, Y - 14, 44, 26); g.fillStyle = '#5a3c24'; g.fillRect(X - 22, Y - 14, 44, 2); g.fillStyle = '#9aa0b0'; g.fillRect(X - 17, Y - 9, 3, 15); g.fillRect(X - 19, Y - 10, 7, 4); g.fillStyle = '#8a5a34'; g.fillRect(X - 5, Y - 3, 3, 11); g.fillStyle = '#6a7084'; g.fillRect(X - 9, Y - 9, 11, 6); g.strokeStyle = '#c8a050'; g.lineWidth = 2; g.beginPath(); g.arc(X + 13, Y - 2, 6, 0, 7); g.stroke(); } });
  // 図面（B の入口と、組み立て台の上）
  for (const x of [41, 6.4]) if (x > 10) A(TC(x), 25 * TS + 2, () => drawBlueprint20(TC(x), 25 * TS - 8)); A(TC(9), 25 * TS + 2, () => drawBlueprint20(TC(9), 25 * TS - 8));
  // 図面の間：三枚の絵。1 親方と二人の弟子 2 去っていく背中 3 王の体の設計図
  const F = (x, d) => A(TC(x), 7 * TS + 2, () => { const X = TC(x), Y = 6 * TS + 4; g.fillStyle = '#5a4020'; g.fillRect(X - 26, Y - 24, 52, 40); g.fillStyle = '#c8a050'; g.fillRect(X - 26, Y - 24, 52, 2); g.fillRect(X - 26, Y - 24, 2, 40); g.save(); g.beginPath(); g.rect(X - 22, Y - 20, 44, 32); g.clip(); d(X, Y); g.restore(); });
  const man = (x, y, h, c) => { g.fillStyle = c; g.fillRect(x - 4, y - h * .62, 8, h * .62); g.fillStyle = '#d8b898'; g.beginPath(); g.arc(x, y - h * .74, h * .15 + 1, 0, 7); g.fill(); };
  F(49, (X, Y) => { g.fillStyle = '#c8b078'; g.fillRect(X - 22, Y - 20, 44, 32); g.fillStyle = '#a88a54'; g.fillRect(X - 22, Y + 4, 44, 8); man(X, Y + 6, 26, '#5a4a3a'); g.fillStyle = '#efe6d2'; g.fillRect(X - 3, Y - 12, 6, 4); man(X - 12, Y + 6, 21, '#4a5a6a'); man(X + 11, Y + 6, 13, '#a8323a'); });
  F(52, (X, Y) => { g.fillStyle = '#6a7080'; g.fillRect(X - 22, Y - 20, 44, 32); g.fillStyle = '#4a4e5c'; g.fillRect(X - 22, Y + 2, 44, 10); g.fillStyle = '#e0c890'; g.fillRect(X - 19, Y - 12, 12, 16); man(X - 13, Y + 4, 13, '#a8323a'); man(X + 13, Y + 6, 21, '#2e3440'); g.fillStyle = '#2e3440'; g.beginPath(); g.arc(X + 13, Y - 10, 4.4, 0, 7); g.fill(); });
  F(55, (X, Y) => { g.fillStyle = '#1e3c66'; g.fillRect(X - 22, Y - 20, 44, 32); g.save(); g.translate(X, Y + 11); g.scale(.13, .13); drawKing20(0, 0, {}); g.restore(); g.strokeStyle = '#a8e0ff'; g.lineWidth = 1; g.beginPath(); g.moveTo(X + 12, Y - 18); g.lineTo(X + 20, Y - 8); g.moveTo(X - 20, Y + 2); g.lineTo(X - 12, Y + 8); g.stroke(); });
  A(TC(55), 15 * TS, () => { const X = TC(55), Y = 15 * TS; g.fillStyle = '#3a2618'; g.fillRect(X - 34, Y - 20, 68, 20); g.fillStyle = '#6a4a2c'; g.fillRect(X - 34, Y - 24, 68, 6); g.fillStyle = '#e8dcc0'; g.fillRect(X - 26, Y - 27, 20, 5); g.fillRect(X - 2, Y - 26, 15, 4); g.fillStyle = '#c8a050'; g.fillRect(X + 20, Y - 38, 4, 14); g.fillStyle = '#ffd98a'; g.fillRect(X + 16, Y - 44, 12, 8); });
}
const inR20 = (o, x0, y0, x1, y1) => o.x > x0 * TS && o.x < (x1 + 1) * TS && o.y > y0 * TS && o.y < (y1 + 1) * TS;
function reset20(full) { // 倒れて戻ったとき：大実験場を元へ
  if (S20.saved) { for (let y = 2; y <= 36; y++) for (let x = 67; x <= 104; x++) MAP[y][x] = S20.saved[y][x]; dirty = true; }
  S20.wb = WBENCH20.map(([x, y]) => ({ x, y, asm: 0, broken: false, hits: 0 })); S20.arm = { x: CX20, y: CY20, on: 0, st: 'idle', t: 0, cd: 2, sx: CX20, sy: CY20 }; S20.pic = null; S20.ph = 1; S20.rot = 0; S20.fallT = -1; S20.king = 'hang'; S20.rocks = []; S20.shut = 0; S20.sink = 0; S20.spk = 3;
  S20.plugs = PLUG20.map(([x, y]) => ({ x, y, on: true, off: 0 })); S20.plates = PLATE20.map(() => ({ cd: 0, t: 9, dn: 0 }));
  const d = S20.doll; if (d && !full && d.st !== 'born' && d.st !== 'go') { d.st = 'lock'; d.used = 0; d.x = TC(6); d.y = TC(23); d.h = 0; }
}

defineStage(20, {
  build: build20, start: [4, 49], cp: [4.5, 46.8], benches: [[3, 45, 4.5, 46.8], [46, 7, 47.5, 8.8]],
  loot: { '47,54': 'card', '14,39': 'goldgear', '39,19': 'card' },
  spawn(E) { E(makeProtodrone, [[30, 31], [18, 32]]); E(makeChimera, [[28, 38], [16, 26], [8, 28]]); E(makeSentry, [[33, 26], [21, 39]]); E(makeCannoncart, [[41, 38]]); },
  mid: { make: makeWeldspider, at: [21, 12] },
  boss: { make: makeTinkerer, at: [86, 13] }, arena: ARENA20, needMid: true, stairs: [86, 4],
  lantern: 165, ambient: .7, tint: 'rgba(200,150,90,.05)',
  solid: s20solid, sight: s20sight, tile: s20tile,
  under(ox, oy) {
    if (cam.x < 50 * TS) {
      // 運び帯
      for (const [x0, y0, x1, y1] of BELTS20) { const X = x0 * TS, Y = y0 * TS, W = (x1 - x0 + 1) * TS, H = (y1 - y0 + 1) * TS, o = (time * 26) % 16; g.save(); g.beginPath(); g.rect(X, Y, W, H); g.clip(); g.fillStyle = '#2a2a32'; g.fillRect(X, Y, W, H); for (let k = -1; k < W / 16 + 1; k++) { g.fillStyle = '#3a3a44'; g.fillRect(X + k * 16 + o, Y, 13, H); g.fillStyle = '#4c4c58'; g.fillRect(X + k * 16 + o, Y, 2, H); } g.fillStyle = 'rgba(255,214,120,.22)'; for (let k = -1; k < W / 64 + 1; k++) { const a = X + k * 64 + (time * 26) % 64; g.beginPath(); g.moveTo(a, Y + H / 2 - 9); g.lineTo(a + 11, Y + H / 2); g.lineTo(a, Y + H / 2 + 9); g.lineTo(a + 5, Y + H / 2); g.fill(); } g.fillStyle = '#6a6e7c'; g.fillRect(X, Y, W, 4); g.fillRect(X, Y + H - 4, W, 4); g.restore(); }
      // 見回りの灯
      for (const L of S20.lamps) { g.fillStyle = L.cd > 0 ? 'rgba(255,90,60,.20)' : 'rgba(255,236,170,.16)'; g.beginPath(); g.ellipse(L.x, L.y, 46, 28, 0, 0, 7); g.fill(); g.strokeStyle = L.cd > 0 ? 'rgba(255,90,60,.7)' : 'rgba(255,236,170,.5)'; g.lineWidth = 2; g.stroke(); }
      // 大プレスの台
      PLATE20.forEach(([x, y], i) => { const X = TC(x), Y = TC(y), P = S20.plates && S20.plates[i]; g.fillStyle = '#17181e'; g.beginPath(); g.ellipse(X, Y, 62, 40, 0, 0, 7); g.fill(); g.fillStyle = '#3e4250'; g.beginPath(); g.ellipse(X, Y - 3, 58, 36, 0, 0, 7); g.fill(); g.strokeStyle = P && P.cd > 0 ? '#6a4a2a' : '#c8a020'; g.lineWidth = 4; g.setLineDash([12, 9]); g.beginPath(); g.ellipse(X, Y - 3, 50, 30, 0, 0, 7); g.stroke(); g.setLineDash([]); });
      return; }
    // 大実験場：真鍮の円
    const p = S20.ph, X = CX20, Y = CY20;
    g.strokeStyle = p > 1 ? 'rgba(240,190,96,.8)' : 'rgba(200,160,80,.5)'; g.lineWidth = 4; g.beginPath(); g.ellipse(X, Y, RX20, RY20, 0, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.ellipse(X, Y, RX20 - 12, RY20 - 10, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(X, Y, RX20 * .5, RY20 * .5, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(X, Y, RX20 * .18, RY20 * .18, 0, 0, 7); g.stroke();
    for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283 + S20.rot; g.fillStyle = p > 1 ? 'rgba(240,190,96,.75)' : 'rgba(200,160,80,.45)'; g.save(); g.translate(X + Math.cos(a) * (RX20 - 6), Y + Math.sin(a) * (RY20 - 5)); g.rotate(a); g.fillRect(-5, -4, 10, 8); g.restore(); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + S20.rot; g.strokeStyle = 'rgba(200,160,80,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X + Math.cos(a) * RX20 * .2, Y + Math.sin(a) * RY20 * .2); g.quadraticCurveTo(X + Math.cos(a + .2) * RX20 * .35, Y + Math.sin(a + .2) * RY20 * .35, X + Math.cos(a) * RX20 * .5, Y + Math.sin(a) * RY20 * .5); g.moveTo(X + Math.cos(a) * RX20 * .5, Y + Math.sin(a) * RY20 * .5); g.lineTo(X + Math.cos(a) * RX20 * .94, Y + Math.sin(a) * RY20 * .94); g.stroke();
      if (p === 2) { const b = a + .39, x = X + Math.cos(b) * RX20 * .72, y = Y + Math.sin(b) * RY20 * .72, t = Math.atan2(Math.cos(b) * RY20, -Math.sin(b) * RX20); g.save(); g.translate(x, y); g.rotate(t); g.fillStyle = 'rgba(255,220,140,.4)'; g.beginPath(); g.moveTo(14, 0); g.lineTo(-6, -8); g.lineTo(-1, 0); g.lineTo(-6, 8); g.fill(); g.restore(); } }
    // 床が落ちる前：縁が赤く光る
    if (S20.fallT >= 0 && S20.fallT < 5) { const a = .25 + .2 * Math.sin(time * 16); g.fillStyle = `rgba(255,60,30,${a})`; for (let y = Math.max(3, oy / TS | 0); y <= Math.min(36, (oy + VH) / TS | 0); y++) for (let x = Math.max(68, ox / TS | 0); x <= Math.min(104, (ox + VW) / TS | 0); x++) if (!keep20(x, y) && !'#wT9'.includes(MAP[y][x])) g.fillRect(x * TS + 1, y * TS + 1, TS - 2, TS - 2); }
    // 落ちた穴の底で回る大きな歯車
    if (S20.fallT > 3.4) { g.save(); g.beginPath(); for (let y = Math.max(3, oy / TS | 0); y <= Math.min(36, (oy + VH) / TS + 1 | 0); y++) { let a0 = -1; const e = Math.min(104, (ox + VW) / TS + 1 | 0); for (let x = Math.max(68, ox / TS | 0); x <= e + 1; x++) { const v = x <= e && MAP[y][x] === '9' && at(x, y - 1) === '9'; if (v && a0 < 0) a0 = x; else if (!v && a0 >= 0) { g.rect(a0 * TS, y * TS, (x - a0) * TS, TS); a0 = -1; } } } g.clip(); // 横つづきは一つの四角に
      for (const [a, b, r, v] of [[71, 8, 90, .3], [102, 8, 100, -.25], [70, 31, 110, -.22], [103, 31, 95, .28], [86, 37, 90, .35]]) { g.save(); g.translate(TC(a), TC(b)); g.rotate(time * v); g.fillStyle = 'rgba(70,50,34,.55)'; for (let q = 0; q < 14; q++) { g.rotate(6.283 / 14); g.fillRect(-9, -r - 10, 18, 18); } g.beginPath(); g.arc(0, 0, r, 0, 7); g.arc(0, 0, r * .62, 0, 7, true); g.fill(); g.restore(); } g.fillStyle = `rgba(255,90,40,${.07 + .03 * Math.sin(time * 2)})`; g.fillRect(ox, oy, VW, VH); g.restore(); }
    // 破れた天井から差す月の光
    if (S20.fallT > 0) { const k = Math.min(1, S20.fallT / 3); for (const [a, b, r] of [[80, 14, 70], [93, 23, 86], [84, 28, 54]]) { g.fillStyle = `rgba(170,200,255,${.10 * k})`; g.beginPath(); g.ellipse(TC(a), TC(b), r * 1.5, r, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(TC(a), TC(b), r, r * .66, 0, 0, 7); g.fill(); } }
    // 動力の太い管：栓から王へ
    if (S20.king !== 'hang' && !SK.bossDead) { const n = enemies.find(e => e.kind === 'tinkerer'); if (n) for (const P of S20.plugs) if (P.on) { const mx = (P.x + n.x) / 2, my = (P.y + n.y) / 2 + 46; g.strokeStyle = '#15161c'; g.lineWidth = 9; g.beginPath(); g.moveTo(P.x, P.y); g.quadraticCurveTo(mx, my, n.x, n.y - 8); g.stroke(); g.strokeStyle = '#3e4456'; g.lineWidth = 5; g.stroke(); g.strokeStyle = 'rgba(120,210,255,.9)'; g.lineWidth = 2; g.setLineDash([6, 20]); g.lineDashOffset = -time * 90; g.stroke(); g.setLineDash([]); } }
  },
  onStart() {
    // 大実験場では少し上まで映す。王の体へ乗り込む間は、カメラが王を見上げる
    HOOK.camY = ty => { const b = Math.max(0, Math.min(MH * TS - VH, girl.y - 20 - VH / 2)); if (girl.x < 66 * TS) return b; const n = enemies.find(e => e.kind === 'tinkerer'); if (n && n.st === 'transform' && n.t > .4 && n.t < 3.9) return 0; if (!SK.bossOn && girl.y < 24 * TS) return Math.max(0, b - 90); return Math.max(0, b - (S20.king === 'out' ? 82 : 34)); };
    S20.time = 0; S20.pick = [-1, -1, -1]; S20.want = [0, 1, 2].map(() => Math.random() * 3 | 0); S20.doll = null; S20.cases = CASES20.map(([x, y, k]) => ({ x, y, k, open: 0 })); S20.lamps = [{ x: TC(16), y: TC(49), row: 49, v: 62, ph: 0, cd: 0 }, { x: TC(36), y: TC(50), row: 50, v: -54, ph: 2, cd: 0 }]; S20.saved = MAP.map(r => r.slice()); reset20(true); },
  onRespawn() { reset20(false); },
  interact(L) {
    SHELF20.forEach((S3, k) => S3.forEach(([x, y], v) => { if (!S20.doll && S20.pick[k] !== v && Math.hypot(girl.x - TC(x), girl.y - TC(y) - 24) < 34) L.push({ p: [TC(x), TC(y) + 26], act: () => { S20.pick[k] = v; SFX.pick(); } }); }));
    if (!S20.doll && S20.pick.some(v => v >= 0) && Math.hypot(girl.x - TC(TABLE20[0]) - 16, girl.y - TC(TABLE20[1])) < 60) L.push({ p: [TC(TABLE20[0]) + 16, TC(TABLE20[1]) + 28], act: assemble20 });
    LEVER20.forEach(([x, y], i) => { if (S20.plates[i].cd <= 0 && Math.hypot(girl.x - TC(x), girl.y - TC(y) - 20) < 48) L.push({ p: [TC(x), TC(y) + 24], act: () => pullPlate20(i) }); });
    if (SK.bossOn && S20.king === 'out') for (const P of S20.plugs) if (P.on && Math.hypot(girl.x - P.x, girl.y - P.y) < 44) L.push({ p: [P.x, P.y + 10], act: () => unplug20(P) });
  },
  update(dt) {
    S20.time += dt; lampUpdate20(dt); dollUpdate20(dt); fallUpdate20(dt); for (const P of S20.plates) { P.cd = Math.max(0, P.cd - dt); P.t += dt; }
    // プレス機
    for (const P of PRESS20) { const t = pressT20(P); if (t >= 2.42 && P.lt < 2.42) { const near2 = Math.hypot(girl.x - P.x0 * TS - 32, girl.y - TC(P.y0 + 1)) < 420; if (near2) { SFX.slam(); shake = Math.max(shake, 4); }
        const hitIn = o => o.x > P.x0 * TS - 5 && o.x < (P.x1 + 1) * TS + 5 && o.y > P.y0 * TS - 2 && o.y < (P.y1 + 1) * TS + 6;
        if (mode === 'play' && hitIn(girl)) { const w = girl.x < (P.x0 + P.x1 + 1) / 2 * TS; girl.x = w ? P.x0 * TS - 14 : (P.x1 + 1) * TS + 14; girl.inv = Math.min(girl.inv, 0); hurtGirl(3, P.x0 * TS + 32, girl.y); girl.kx = (w ? -1 : 1) * 160; girl.ky = 0; }
        for (const n of enemies) if (n.hp > 0 && !isBig(n) && hitIn(n)) _damage(n, n.maxHp * 3, n.x, n.y, 'heavy'); } P.lt = t; }
    if (mode === 'play') for (const [x0, y0, x1, y1] of BELTS20) { if (inR20(girl, x0, y0, x1, y1)) move(girl, 22 * dt, 0, 6); for (const n of enemies) if (n.hp > 0 && !isBig(n) && !n.h && inR20(n, x0, y0, x1, y1)) move(n, 34 * dt, 0, 8); }
    if (mode === 'play') LEVER20.forEach(([x, y], i) => { if (S20.plates[i].cd <= 0 && hitBy20(TC(x), TC(y), 40)) pullPlate20(i); });
    for (let i = S20.rocks.length - 1; i >= 0; i--) { S20.rocks[i].t += dt; if (S20.rocks[i].t > 1.9) S20.rocks.splice(i, 1); }
    const n = enemies.find(e => e.kind === 'tinkerer'), alive = n && n.hp > 0;
    // 戦いが始まると、西の口に鉄の扉が下りる
    if (SK.bossOn && !SK.bossDead && !S20.shut && girl.x > 69 * TS) { S20.shut = 1; for (let y = 18; y <= 20; y++) MAP[y][67] = '8'; dirty = true; SFX.gate(); shake = 6; }
    if (SK.bossDead && S20.shut) { S20.shut = 0; for (let y = 18; y <= 20; y++) MAP[y][67] = '.'; dirty = true; S20.arm.on = 0; }
    HOOK.ambA = girl.x > 60 * TS ? (S20.ph === 3 ? 92 : 112) : 137;
    if (!SK.bossOn || !alive) return; const p = PH20(n);
    if (p > S20.ph) { S20.ph = p; shake = 12; SFX.boom(); if (p === 2) { tone(60, 180, 1.6, 'sawtooth', .07); for (const w of S20.wb) { w.asm = 0; MAP[w.y][w.x] = '.'; } dirty = true; S20.arm.on = 1; S20.arm.st = 'idle'; S20.arm.cd = 2; } }
    if (S20.ph >= 2) S20.sink = Math.min(1, S20.sink + dt / 1.5);
    // 作業台の組み立て（第1段階）
    if (S20.ph === 1) for (const w of S20.wb) { if (!w.asm || w.broken) continue; w.asm += dt / 6; const X = TC(w.x), Y = TC(w.y); if (Math.random() < .3) parts.push({ x: X + (Math.random() - .5) * 200, y: Y + (Math.random() - .5) * 140, vx: 0, vy: 0, life: .5, col: '#c8a050', g: 0 });
      if (w.asm >= 1) { w.asm = 0; const m = window['make' + w.kind[0].toUpperCase() + w.kind.slice(1)](X, Y + 34); m.minion = true; m.st = m.kind === 'mimic' ? 'reveal' : m.kind === 'pikeman' ? 'march' : 'walk'; enemies.push(m); SFX.craft(); }
      w.hc = Math.max(0, (w.hc || 0) - dt); if (mode === 'play' && w.hc <= 0 && hitBy20(X, Y, 50)) { w.hc = .22; w.hits++; SFX.hit(); sparks(X, Y, '#c8a050', 8); if (w.hits >= 4) { w.broken = true; w.asm = 0; SFX.boom(); shake = 6; lootMats({ x: X, y: Y + 24 }, 6, 20); if (Math.hypot(n.x - X, n.y - Y) < 130) { n.st = 'dizzy'; n.t = 0; } } } }
    // 回る床（第2・第3段階）
    if (S20.ph >= 2 && mode === 'play') { const sp = n.st === 'kneel' || n.st === 'dizzy' ? 0 : S20.ph === 2 ? .30 : .16; S20.rot += dt * sp; const spin = (e, r) => { const q = ell20(e.x, e.y); if (q > .97 || q < .05) return; const a = Math.atan2((e.y - CY20) / RY20, (e.x - CX20) / RX20) + sp * dt; move(e, CX20 + Math.cos(a) * q * RX20 - e.x, CY20 + Math.sin(a) * q * RY20 - e.y, r); }; spin(girl, 6); for (const e of enemies) if (e.hp > 0 && !e.h && !isBig(e)) spin(e, 8);
      if (S20.ph === 2) { S20.spk -= dt; if (S20.spk <= 0) { S20.spk = 3.2; const b = Math.random() * 6.283, pts = []; for (let k = 1; k <= 5; k++) pts.push([CX20 + Math.cos(b) * RX20 * k * .19, CY20 + Math.sin(b) * RY20 * k * .19], [CX20 - Math.cos(b) * RX20 * k * .19, CY20 - Math.sin(b) * RY20 * k * .19]); eruptAt(pts, 27, 1.1, 1, '#fff06a'); tone(1800, 600, .3, 'square', .03); } } }
    // 動力栓：叩く・撃つと抜ける。12秒でつながり直す
    if (S20.king === 'out' && mode === 'play' && n.giant) for (const P of S20.plugs) { if (P.on) { if (hitBy20(P.x, P.y - 8, 42)) unplug20(P); } else if (n.st !== 'kneel') { P.off += dt; if (P.off > 12) { P.on = true; P.off = 0; sparks(P.x, P.y - 10, '#8ad8ff', 14); tone(200, 900, .3, 'square', .04); } } }
    armUpdate20(dt, n);
  },
  objs(objs) {
    decor20(objs);
    for (const C of S20.cases) if (seen20(TC(C.x), TC(C.y))) objs.push({ y: (C.y + 1) * TS, d: () => drawCase20(C) });
    for (const P of PRESS20) if (seen20(P.x0 * TS, TC(P.y0), 200)) objs.push({ y: pressH20(P) < .5 ? (P.y1 + 1) * TS + 2 : (P.y1 + 1) * TS + 60, d: () => drawPress20(P, pressH20(P)) });
    // 部品の棚
    SHELF20.forEach((S3, k) => S3.forEach(([x, y], v) => { if (!seen20(TC(x), TC(y))) return; objs.push({ y: (y + 1) * TS, d: () => { const X = TC(x), Y = (y + 1) * TS, sel = S20.pick[k] === v; g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(X, Y - 1, 16, 5, 0, 0, 7); g.fill(); g.fillStyle = '#3a3e4a'; g.fillRect(X - 13, Y - 16, 26, 15); g.fillStyle = '#5c6274'; g.fillRect(X - 15, Y - 20, 30, 5); g.fillStyle = sel ? '#ffd27a' : '#8a744a'; g.fillRect(X - 15, Y - 20, 30, 2); if (!sel || S20.doll) drawPart20(k, v, X, Y - 22 + (k === 2 ? 0 : 0) + Math.sin(time * 2 + x) * 1.2, 1.3); } }); }));
    // 組み立て台：三つの受け皿。合っている部品は緑、違えば赤の灯
    { const X = TC(TABLE20[0]) + 16, Y = (TABLE20[1] + 1) * TS; if (seen20(X, Y)) objs.push({ y: Y, d: () => { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X - 34, Y - 3, 68, 6); g.fillStyle = '#4a3020'; g.fillRect(X - 32, Y - 14, 6, 14); g.fillRect(X + 26, Y - 14, 6, 14); g.fillStyle = '#6a4a2c'; g.fillRect(X - 36, Y - 24, 72, 12); g.fillStyle = '#8a6a40'; g.fillRect(X - 36, Y - 24, 72, 3); for (let k = 0; k < 3; k++) { const a = X - 22 + k * 22, v = S20.pick[k]; g.fillStyle = '#2a2a32'; g.beginPath(); g.ellipse(a, Y - 24, 9, 3, 0, 0, 7); g.fill(); g.fillStyle = v < 0 ? '#3a3a40' : v === S20.want[k] ? '#4ad06a' : '#e04a3a'; g.fillRect(a - 3, Y - 18, 6, 4); if (v >= 0 && !S20.doll) drawPart20(k, v, a, Y - 25, 1.1); } } }); }
    // 持っている部品（少女の頭の上）
    if (!S20.doll && S20.pick.some(v => v >= 0) && girl.y < 42 * TS && girl.x < 49 * TS && mode === 'play') objs.push({ y: 9e4, d: () => { for (let k = 0; k < 3; k++) if (S20.pick[k] >= 0) drawPart20(k, S20.pick[k], girl.x - 16 + k * 16, girl.y - 52, .8); } });
    // ネジ坊の扉
    if (seen20(TC(6), TC(22))) { const lk = S20.doll && S20.doll.st === 'lock' || (S20.doll && ['run', 'bite', 'thrown', 'down', 'after'].includes(S20.doll.st)), k = lk ? Math.min(1, S20.doll.st === 'lock' && !S20.doll.used ? S20.doll.t / .8 : 1) : 0; objs.push({ y: 23 * TS, d: () => { const X = 5 * TS, Y = 23 * TS, W = 3 * TS, h = 58 * (1 - k * .92); g.fillStyle = '#2c2f3a'; g.fillRect(X, Y - 58, W, h); g.fillStyle = '#4a4f60'; g.fillRect(X, Y - 58, W, Math.min(h, 5)); if (k < .5) { for (const a of [8, W - 14]) for (let q = 0; q < 4; q++) { g.fillStyle = '#c8a050'; g.fillRect(X + a, Y - 50 + q * 13 - k * 58, 5, 5); } g.fillStyle = '#c8a050'; g.beginPath(); g.arc(X + W / 2, Y - 24 - k * 58, 19, 0, 7); g.fill(); g.fillStyle = '#0c0c12'; g.beginPath(); g.arc(X + W / 2, Y - 24 - k * 58, 15, 0, 7); g.fill(); if (S20.doll && S20.doll.st === 'turn') { g.save(); g.translate(X + W / 2, Y - 14); drawDoll20(0, 0, S20.doll.a, .8); g.restore(); } else { g.globalAlpha = .45 + .2 * Math.sin(time * 3); g.strokeStyle = '#8ab8e8'; g.lineWidth = 1; g.strokeRect(X + W / 2 - 4, Y - 32, 8, 7); g.beginPath(); g.arc(X + W / 2, Y - 21, 5, 0, 7); g.stroke(); g.strokeRect(X + W / 2 - 5, Y - 16, 10, 4); g.globalAlpha = 1; } } } }); }
    // ネジ坊
    const d = S20.doll; if (d && !(d.st === 'turn' || (d.st === 'lock' && d.t < .8))) objs.push({ y: d.y + 1, d: () => { const x = d.st === 'lock' ? TC(8) - 6 : d.x, y = (d.st === 'lock' ? TC(25) : d.y) - (d.h || 0), bob = d.walk || d.st === 'bite' ? Math.abs(Math.sin(time * 14)) * 3 : Math.sin(time * 3); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, d.st === 'lock' ? TC(25) : d.y, 9, 3, 0, 0, 7); g.fill(); if (d.st === 'down') { g.save(); g.translate(x, y - 5); g.rotate(1.4); drawDoll20(0, 6, d.a, 1.1); g.restore(); return; } drawDoll20(x, y - bob * .6, d.a, d.st === 'born' ? Math.min(1.1, d.t) : 1.1, Math.sin(time * 8) * .8); if (d.st === 'bite') sparks(x + 10, y - 10, '#ffd27a', 1); } });
    // 蜘蛛の間：レバーと大プレス
    PLATE20.forEach(([x, y], i) => { const P = S20.plates[i], X = TC(x), Y = TC(y), [lx, ly] = LEVER20[i]; if (!seen20(X, Y, 260)) return; objs.push({ y: (ly + 1) * TS, d: () => { const a = TC(lx), b = (ly + 1) * TS; g.fillStyle = '#2e323e'; g.fillRect(a - 11, b - 16, 22, 16); g.fillStyle = '#c8a020'; g.fillRect(a - 11, b - 16, 22, 3); g.save(); g.translate(a, b - 14); g.rotate(P.cd > 0 ? .8 : -.6); g.fillStyle = '#9aa0b0'; g.fillRect(-2, -20, 4, 20); g.fillStyle = P.cd > 0 ? '#6a3a34' : '#e04a3a'; g.beginPath(); g.arc(0, -21, 5, 0, 7); g.fill(); g.restore(); if (P.cd > 0) { g.fillStyle = '#1a1a20'; g.fillRect(a - 10, b + 2, 20, 3); g.fillStyle = '#ffb25a'; g.fillRect(a - 10, b + 2, 20 * (1 - P.cd / 7), 3); } } });
      const k = P.cd > 0 && P.t < 2.2 ? (P.t < .45 ? 0 : P.t < .6 ? (P.t - .45) / .15 : P.t < 1.2 ? 1 : 1 - (P.t - 1.2)) : 0, h = 230 * (1 - k); objs.push({ y: k > .8 ? Y + 34 : 8e4, d: () => { const by = Y - h; g.globalAlpha = k > 0 ? 1 : .0; if (!k) { g.globalAlpha = 1; return; } g.fillStyle = '#7a8096'; g.fillRect(X - 12, by - 330, 24, 300); g.fillStyle = '#b8bece'; g.fillRect(X - 12, by - 330, 5, 300); g.fillStyle = '#23262f'; g.fillRect(X - 56, by - 46, 112, 60); g.fillStyle = '#464b5c'; g.fillRect(X - 56, by - 46, 112, 26); g.fillStyle = '#767d96'; g.fillRect(X - 56, by - 46, 112, 4); for (let q = 0; q < 9; q++) { g.fillStyle = q % 2 ? '#1a1a1e' : '#c8a020'; g.fillRect(X - 56 + q * 12.4, by + 6, 12.4, 8); } } }); });
    if (cam.x + VW < 66 * TS) return;
    if (S20.shut) for (let y = 18; y <= 20; y++) objs.push({ y: (y + 1) * TS, d: () => { const X = 67 * TS, Y = y * TS; g.fillStyle = '#2c2f3a'; g.fillRect(X + 6, Y - 14, 20, TS + 14); g.fillStyle = '#5a6074'; g.fillRect(X + 6, Y - 14, 3, TS + 14); g.fillStyle = '#c8a050'; g.fillRect(X + 13, Y - 4, 6, 6); } });
    if (S20.king === 'hang') objs.push({ y: 6 * TS + 6, d: drawHung20 });
    // 作業台
    for (const w of S20.wb) { const s = S20.sink; if (s >= 1) continue; objs.push({ y: (w.y + 1) * TS, d: () => { const X = w.x * TS, Y = w.y * TS + s * 24; g.save(); g.beginPath(); g.rect(X - 30, Y - 90, TS + 60, 90 + TS - s * 24 + 2); g.clip(); if (w.broken) { g.fillStyle = '#3a2a1a'; g.fillRect(X - 10, Y + 14, TS + 20, 12); g.fillStyle = '#5a5a66'; g.fillRect(X + 4, Y + 10, 8, 6); g.fillStyle = '#c8a050'; g.fillRect(X + 18, Y + 12, 6, 5); if (Math.random() < .03) steam(X + 16, Y + 8); } else {
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(X - 14, Y + 26, TS + 28, 6); g.fillStyle = '#4a3020'; g.fillRect(X - 14, Y + 14, 6, 16); g.fillRect(X + TS + 8, Y + 14, 6, 16); g.fillStyle = '#6a4a2c'; g.fillRect(X - 18, Y + 2, TS + 36, 14); g.fillStyle = '#9a7848'; g.fillRect(X - 18, Y + 2, TS + 36, 3); g.strokeStyle = '#5a6074'; g.lineWidth = 4; g.beginPath(); g.moveTo(X - 12, Y + 2); g.lineTo(X - 14, Y - 26); g.lineTo(X + 8 + Math.sin(time * (w.asm ? 6 : .6)) * 8, Y - 30); g.stroke(); g.fillStyle = '#c86a3a'; g.fillRect(X + 5 + Math.sin(time * (w.asm ? 6 : .6)) * 8, Y - 30, 6, 10);
      if (w.asm) { const k = w.asm; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(X - 6, Y - 46, TS + 12, 6); g.fillStyle = '#ff9a4d'; g.fillRect(X - 5, Y - 45, (TS + 10) * k, 4); g.fillStyle = '#7a8096'; const hh = 26 * k; g.fillRect(X + 6, Y + 2 - hh, 20, hh); g.fillStyle = '#c8a050'; g.fillRect(X + 6, Y + 2 - hh, 20, 2); if (k > .6) { g.fillStyle = '#ff5a3a'; g.fillRect(X + 11, Y + 8 - hh, 3, 2); g.fillRect(X + 18, Y + 8 - hh, 3, 2); } for (let q = 0; q < w.hits; q++) { g.strokeStyle = '#1a1a20'; g.lineWidth = 2; g.beginPath(); g.moveTo(X - 8 + q * 14, Y + 3); g.lineTo(X + q * 14, Y + 15); g.stroke(); } } else { g.fillStyle = '#6a7084'; g.fillRect(X + 4, Y - 4, 12, 7); g.fillStyle = '#c8a050'; g.fillRect(X + 22, Y - 2, 7, 5); } } g.restore(); } }); }
    // 動力栓
    if (S20.king !== 'hang' && !SK.bossDead) for (const P of S20.plugs) objs.push({ y: P.y + 4, d: () => { g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(P.x, P.y + 4, 20, 7, 0, 0, 7); g.fill(); g.fillStyle = '#23262f'; g.fillRect(P.x - 15, P.y - 18, 30, 22); g.fillStyle = '#4a5064'; g.fillRect(P.x - 15, P.y - 18, 30, 5); g.fillStyle = '#c8a050'; g.fillRect(P.x - 15, P.y - 13, 30, 2); if (P.on) { g.fillStyle = '#8a92a8'; g.fillRect(P.x - 6, P.y - 32, 12, 16); g.fillStyle = '#c0c8dc'; g.fillRect(P.x - 6, P.y - 32, 3, 16); g.fillStyle = `rgba(120,215,255,${.7 + .3 * Math.sin(time * 9)})`; g.fillRect(P.x - 4, P.y - 21, 8, 4); g.beginPath(); g.arc(P.x, P.y - 35, 4, 0, 7); g.fill(); } else { g.fillStyle = '#0c0c12'; g.fillRect(P.x - 6, P.y - 20, 12, 5); g.fillStyle = '#ff9a4d'; g.fillRect(P.x - 12, P.y - 4, 24 * (1 - P.off / 12), 3); if (Math.random() < .2) sparks(P.x, P.y - 18, '#8ad8ff', 1); g.save(); g.translate(P.x + 18, P.y); g.rotate(1.2); g.fillStyle = '#8a92a8'; g.fillRect(-5, -14, 10, 14); g.restore(); } } });
    // 落ちてくる瓦礫
    for (const R of S20.rocks) objs.push({ y: R.y + 2, d: () => { const k = Math.min(1, R.t / 1.2), h = (1 - k * k) * 420; if (R.t > 1.2) { g.globalAlpha = Math.max(0, 1 - (R.t - 1.2) / .7); } g.save(); g.translate(R.x, R.y - h - R.s * .6); g.rotate(R.a + (R.t < 1.2 ? R.t * 3 : 3.6)); g.fillStyle = '#57525e'; g.beginPath(); g.moveTo(-R.s, -R.s * .5); g.lineTo(-R.s * .2, -R.s); g.lineTo(R.s, -R.s * .4); g.lineTo(R.s * .8, R.s * .7); g.lineTo(-R.s * .6, R.s * .8); g.fill(); g.fillStyle = '#7c7684'; g.beginPath(); g.moveTo(-R.s, -R.s * .5); g.lineTo(-R.s * .2, -R.s); g.lineTo(R.s * .3, -R.s * .2); g.fill(); g.restore(); g.globalAlpha = 1; } });
    armDraw20(objs);
    // 落ちた古い絵：親方と、若い兄弟子
    if (S20.pic) { const P = S20.pic; objs.push({ y: P.y + 40, d: () => { const X = P.x, Y = P.y + 40 - Math.max(0, P.z); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(P.x - 16, P.y + 38, 32, 4); g.fillStyle = '#8a6a3a'; g.fillRect(X - 17, Y - 24, 34, 26); g.fillStyle = '#d8c08a'; g.fillRect(X - 14, Y - 21, 28, 20); g.fillStyle = '#5a4a3a'; g.fillRect(X - 9, Y - 13, 7, 12); g.fillStyle = '#d8b898'; g.beginPath(); g.arc(X - 5.5, Y - 15, 3, 0, 7); g.fill(); g.fillStyle = '#efe6d2'; g.fillRect(X - 8, Y - 14, 5, 3); g.fillStyle = '#4a5a6a'; g.fillRect(X + 3, Y - 10, 6, 9); g.fillStyle = '#d8b898'; g.beginPath(); g.arc(X + 6, Y - 12, 2.6, 0, 7); g.fill(); } }); }
  },
  lights(L) {
    for (const C of S20.cases) if (!C.open) L.push({ x: TC(C.x), y: TC(C.y) - 14, r: 58 }); for (const l of S20.lamps) L.push({ x: l.x, y: l.y, r: 74 });
    for (const P of PRESS20) L.push({ x: (P.x0 + 1) * TS, y: P.y0 * TS - 20, r: 70 }); L.push({ x: TC(6), y: TC(31), r: 95 }, { x: TC(41), y: 25 * TS, r: 80 }, { x: TC(9), y: 25 * TS, r: 70 }, { x: TC(55) + 22, y: 14 * TS, r: 110 }); for (const [x, y] of PLATE20) L.push({ x: TC(x), y: TC(y), r: 92 });
    if (S20.king === 'hang') L.push({ x: CX20, y: 3.5 * TS, r: 210 }); for (const w of S20.wb) if (!S20.sink) L.push({ x: TC(w.x), y: TC(w.y), r: w.asm ? 110 : 70 });
    if (S20.king !== 'hang') for (const P of S20.plugs) L.push({ x: P.x, y: P.y - 14, r: P.on ? 84 : 40 }); if (S20.fallT > 0) for (const [a, b, r] of [[80, 14, 130], [93, 23, 150], [84, 28, 110]]) L.push({ x: TC(a), y: TC(b), r }); if (SK.bossDead) L.push({ x: CX20, y: 5 * TS, r: 120 });
  },
  glow(G) { for (const w of S20.wb) if (w.asm) G.push({ x: TC(w.x), y: TC(w.y) - 10, r: 34, c: 'rgba(255,154,77,.3)' }); if (S20.king === 'hang' && SK.bossOn) G.push({ x: CX20, y: 6 * TS - 118, r: 60, c: 'rgba(255,120,50,.3)' }); for (const C of S20.cases) if (!C.open) G.push({ x: TC(C.x), y: TC(C.y) - 20, r: 34, c: 'rgba(110,220,200,.14)' }); if (S20.ph === 3 && !SK.bossDead) G.push({ x: CX20, y: CY20, r: 520, c: `rgba(255,50,30,${.10 + .05 * Math.sin(time * 4)})` }); },
});
const hitBy20 = (X, Y, r) => (girl.atk > .03 && Math.hypot(girl.x - X, girl.y - 16 - Y) < r) || bolts.some(b => Math.hypot(b.x - X, b.y - Y) < 20) || (typeof beams !== 'undefined' && beams.some(b => segD(X, Y, b.x0, b.y0, b.x1, b.y1) < 16));
function unplug20(P) { if (!P.on) return; P.on = false; P.off = 0; SFX.zap ? SFX.zap() : noise(.2, .06, 3000); tone(900, 100, .5, 'sawtooth', .05); shake = Math.max(shake, 4); for (let k = 0; k < 18; k++) sparks(P.x, P.y - 24, k % 2 ? '#8ad8ff' : '#ffffff', 1); }
// 天井の腕（第2段階）。叩きつけがカラクリ師に当たると、カラクリ師が目を回す
function armUpdate20(dt, n) {
  const R = S20.arm; if (!R.on || mode !== 'play') return; if (S20.ph === 3) { R.sx = n.x; R.sy = n.y; if (n.st === 'transform' && n.t < 2.6) { R.x = n.x; R.y = n.y; R.st = 'carry'; } else { R.up = Math.min(1, (R.up || 0) + dt); if (R.up >= 1) R.on = 0; } return; } R.up = 0; R.t += dt;
  if (R.st === 'idle') { R.cd -= dt; R.x += (CX20 - R.x) * Math.min(1, dt * 2); R.y += (CY20 - R.y) * Math.min(1, dt * 2); if (R.cd <= 0) { R.st = Math.random() < .65 ? 'slam' : 'grab'; R.t = 0; R.did = 0; } }
  else if (R.st === 'slam') { if (R.t < 1.1) { R.x += (girl.x - R.x) * Math.min(1, dt * 5); R.y += (girl.y - R.y) * Math.min(1, dt * 5); }
    if (R.t > 1.3 && !R.did) { R.did = 1; SFX.slam(); shake = 12; rings.push({ x: R.x, y: R.y, r: 56, t: 0, dur: .3, wave: true }); if (Math.hypot(girl.x - R.x, girl.y - R.y) < 50) hurtGirl(2, R.x, R.y); shockwave(R.x, R.y, 220, 170, 1);
      for (const e of enemies) if (e.hp > 0 && Math.hypot(e.x - R.x, e.y - R.y) < 78) { if (e === n) { if (!busy20(n) && !n.zero && !(n.h > 0)) { n.st = 'dizzy'; n.t = 0; _damage(n, n.maxHp * .02, R.x, R.y, 'heavy'); } } else if (!isBig(e)) _damage(e, e.maxHp * 2, R.x, R.y, 'heavy'); } }
    if (R.t > 2.2) { R.st = 'idle'; R.cd = 2.2; R.did = 0; } }
  else if (R.st === 'grab') { if (R.t < 1.5) { R.x += (girl.x - R.x) * Math.min(1, dt * 2.2); R.y += (girl.y - R.y) * Math.min(1, dt * 2.2); } if (R.t > 1.7 && !R.did) { R.did = 1; SFX.clank(); if (Math.hypot(girl.x - R.x, girl.y - R.y) < 34 && !(girl.inv > 0)) { hurtGirl(2, R.x, R.y); const a = Math.random() * 6.28; girl.kx = Math.cos(a) * 700; girl.ky = Math.sin(a) * 500; } } if (R.t > 2.4) { R.st = 'idle'; R.cd = 2.2; R.did = 0; } }
}
function armDraw20(objs) {
  const R = S20.arm; if (!R || !R.on) return; const carry = R.st === 'carry', down = R.st === 'slam' ? (R.t > 1.1 ? Math.min(1, (R.t - 1.1) / .2) : 0) : R.st === 'grab' ? (R.t > 1.5 ? Math.min(1, (R.t - 1.5) / .2) : 0) : 0, back = (R.st === 'slam' && R.t > 1.6) || (R.st === 'grab' && R.t > 1.9) ? 1 : 0, n = enemies.find(e => e.kind === 'tinkerer');
  const h = carry ? 92 + ((n && n.lift) || 0) + (R.up || 0) * 300 : 190 * (1 - down) + (back ? 60 : 0), warn = (R.st === 'slam' || R.st === 'grab') && !down;
  objs.push({ y: -9e4, d: () => { g.fillStyle = `rgba(0,0,0,${.3 + (warn ? .25 * Math.sin(time * 14) ** 2 : 0)})`; g.beginPath(); g.ellipse(R.x, R.y, 48, 17, 0, 0, 7); g.fill(); if (warn) { g.strokeStyle = 'rgba(255,90,60,.8)'; g.lineWidth = 2; g.beginPath(); g.ellipse(R.x, R.y, 54, 20, 0, 0, 7); g.stroke(); } } });
  objs.push({ y: carry ? 9e4 : down ? R.y + 6 : 9e4, d: () => { const X = R.x, Y = R.y - h; g.strokeStyle = '#1e2028'; g.lineWidth = 20; g.beginPath(); g.moveTo(X, Y - 440); g.lineTo(X, Y - 44); g.stroke(); g.strokeStyle = '#4e5468'; g.lineWidth = 14; g.stroke(); g.strokeStyle = '#8a92a8'; g.lineWidth = 3; g.beginPath(); g.moveTo(X - 4, Y - 440); g.lineTo(X - 4, Y - 44); g.stroke(); g.fillStyle = '#c8a050'; for (let k = 0; k < 5; k++) g.fillRect(X - 10, Y - 90 - k * 62, 20, 5);
    g.fillStyle = '#23262f'; g.fillRect(X - 36, Y - 48, 72, 32); g.fillStyle = '#565c72'; g.fillRect(X - 36, Y - 48, 72, 11); g.fillStyle = '#868da4'; g.fillRect(X - 36, Y - 48, 72, 3); g.fillStyle = '#c8a050'; g.fillRect(X - 36, Y - 21, 72, 4); const open = R.st === 'grab' && !(R.t > 1.7) ? 1 : R.st === 'slam' ? .05 : .4; for (let k = 0; k < 4; k++) { g.save(); g.translate(X - 27 + k * 18, Y - 18); g.rotate((k - 1.5) * .3 * open); g.fillStyle = '#23262f'; g.fillRect(-7, 0, 14, 30); g.fillStyle = '#6a7188'; g.fillRect(-5, 0, 6, 28); g.fillStyle = '#c8a050'; g.fillRect(-7, 13, 14, 4); g.restore(); } } });
}

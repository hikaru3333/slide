// 夜明けの城 — 城の地図（断面図）
// 第1章（1〜10面）は城の地下、第2章（11〜20面）は城の中、第3章（21〜30面）は塔と空。
// 地下の順路：牢 → 地下水道 → 水道の水車で回る時計塔の機関 → そのすぐ上の地下工房 → 工房から下りる坑道 → 坑道の奥の氷室
//            → 古い地下墓所 → 酒蔵 → 大昇降機で上へ → 城の床下の劇場。劇場の上は城の一階（第2章）。
// 時計塔は地下の機関から地上の文字盤まで一本につながっている（23面は時計塔の上）。
'use strict';
const MAP_H = 1400, MAP_GROUND = 700;
const ROOMS = { 1: 'cell', 2: 'water', 3: 'clock', 4: 'shop', 5: 'mine', 6: 'ice', 7: 'crypt', 8: 'cellar', 9: 'lift', 10: 'theater', 11: 'kitchen', 12: 'laundry', 13: 'library', 14: 'greenhouse', 15: 'vault', 16: 'mirror', 17: 'ballroom', 18: 'barracks', 19: 'lab', 20: 'bigLab' };
// 部屋の入口（少女が立つ所）
const NODES = [null, ...[
  [230, 1040], [300, 1118], [508, 1094], [402, 908], [470, 1282], [232, 1314], [86, 1186], [98, 976], [215, 872], [336, 776],
  [400, 676], [210, 676], [300, 616], [416, 558], [186, 558], [300, 500], [416, 442], [186, 442], [300, 388], [300, 344],
  [92, 292], [150, 196], [515, 214], [410, 304], [452, 132], [236, 262], [320, 240], [320, 176], [320, 114], [320, 52],
].map(([x, y], i) => ({ x, y, room: ROOMS[i + 1], boss: (i + 1) % 10 === 0 }))];
// 部屋から次の部屋への道（途中の曲がり角）
const PATHS = {
  1: [[236, 1074], [262, 1106]], 2: [[400, 1118], [452, 1112], [476, 1100]], 3: [[512, 1030], [490, 980], [440, 946]],
  4: [[432, 950], [446, 1040], [452, 1150], [462, 1230]], 5: [[420, 1300], [340, 1318], [290, 1318]], 6: [[180, 1312], [130, 1280], [100, 1236]],
  7: [[64, 1140], [58, 1060], [74, 1010]], 8: [[140, 976], [180, 958], [212, 930]], 9: [[215, 810], [240, 786], [290, 778]],
  10: [[372, 760], [400, 726], [400, 700]], 11: [[300, 680]], 12: [[240, 650], [270, 620]], 13: [[360, 590]], 14: [[300, 562]], 15: [[230, 530]],
  16: [[360, 470]], 17: [[300, 446]], 18: [[230, 410]], 19: [], 20: [[240, 330], [150, 320], [110, 306]], 21: [[120, 250]],
  22: [[230, 200], [420, 200], [480, 212]], 23: [[480, 260], [440, 296]], 24: [[440, 230], [452, 170]], 25: [[380, 150], [300, 200], [256, 250]],
  26: [[280, 250]], 27: [], 28: [], 29: [],
};
// 部屋の広さ（暗闇を晴らす範囲）
const AREA = { 1: [166, 988, 132, 70], 2: [106, 1088, 390, 56], 3: [446, 984, 128, 124], 4: [344, 858, 118, 78], 5: [384, 1224, 202, 88], 6: [152, 1254, 166, 90], 7: [22, 1112, 130, 100], 8: [26, 900, 130, 90], 9: [188, 742, 54, 196], 10: [246, 720, 186, 74], 11: [300, 644, 150, 52], 12: [150, 644, 150, 52], 13: [230, 584, 140, 52] };
let mcam = 0, mapAt = 1, mapQ = [], MAPBG = null, fogC = null;

// ---------------- 背景（一度だけ描いておく） ----------------
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function buildMapBG() {
  const cv2 = document.createElement('canvas'); cv2.width = VW; cv2.height = MAP_H; const c = cv2.getContext('2d');
  let q = 7; const R = () => (q = (q * 9301 + 49297) % 233280) / 233280;
  // 空と月と星
  const sk = c.createLinearGradient(0, 0, 0, MAP_GROUND); sk.addColorStop(0, '#0e1230'); sk.addColorStop(.75, '#241e44'); sk.addColorStop(1, '#4a3050'); c.fillStyle = sk; c.fillRect(0, 0, VW, MAP_GROUND);
  for (let k = 0; k < 140; k++) { c.fillStyle = `rgba(230,230,255,${.3 + R() * .6})`; c.fillRect(R() * VW | 0, R() * 560 | 0, R() < .15 ? 2 : 1, R() < .15 ? 2 : 1); }
  c.fillStyle = '#f0e8c8'; c.beginPath(); c.arc(78, 70, 22, 0, 7); c.fill(); c.fillStyle = '#0e1230'; c.beginPath(); c.arc(90, 64, 20, 0, 7); c.fill();
  // 遠くの丘
  c.fillStyle = '#1c1830'; c.beginPath(); c.moveTo(0, 700); for (let x = 0; x <= VW; x += 40) c.lineTo(x, 640 + Math.sin(x * .02) * 18 + Math.sin(x * .05) * 8); c.lineTo(VW, 700); c.fill();
  // ---- 城（断面） ----
  const ST = '#3a3450', ST2 = '#4a4464', IN = '#1a1626';
  const block = (x, y, w, h) => { c.fillStyle = ST; c.fillRect(x, y, w, h); c.fillStyle = ST2; c.fillRect(x, y, w, 3); c.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = y + 10; yy < y + h; yy += 10) for (let xx = x + ((yy / 10) % 2 ? 0 : 8); xx < x + w; xx += 16) c.fillRect(xx, yy, 1, 9); for (let yy = y + 10; yy < y + h; yy += 10) c.fillRect(x, yy, w, 1); };
  const crenel = (x, y, w) => { c.fillStyle = ST; for (let k = 0; k < w; k += 12) c.fillRect(x + k, y - 7, 7, 7); };
  const roof = (x, y, w, h, col = '#5a2a3a') => { c.fillStyle = col; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + w / 2, y - h); c.lineTo(x + w + 4, y); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.moveTo(x + w / 2, y - h); c.lineTo(x + w + 4, y); c.lineTo(x + w / 2, y); c.closePath(); c.fill(); };
  // 外壁（城壁の上が21面）
  block(30, 300, 110, 400); crenel(30, 300, 110); block(460, 330, 150, 370); crenel(460, 330, 150);
  // 左の鐘楼（22面）
  block(110, 160, 80, 140); crenel(110, 160, 80); c.fillStyle = IN; rr(c, 128, 180, 44, 40, 18); c.fill(); c.fillStyle = '#c8a050'; c.beginPath(); c.moveTo(138, 214); c.quadraticCurveTo(150, 186, 162, 214); c.closePath(); c.fill(); roof(110, 153, 80, 40);
  // 右の鳥籠の塔（25面）
  block(430, 120, 44, 210); roof(430, 113, 44, 36, '#3a4a5a'); c.strokeStyle = '#c8a050'; c.lineWidth = 1; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(442 + k * 5, 124); c.lineTo(442 + k * 5, 146); c.stroke(); }
  // 時計塔：地上の文字盤から地下の機関までひと続き（23面・3面）
  block(480, 110, 70, 590); roof(480, 103, 70, 50, '#4a3a2a');
  c.fillStyle = '#efe6d2'; c.beginPath(); c.arc(515, 178, 26, 0, 7); c.fill(); c.strokeStyle = '#3a2a1a'; c.lineWidth = 2; c.beginPath(); c.arc(515, 178, 26, 0, 7); c.stroke(); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; c.fillStyle = '#3a2a1a'; c.fillRect(515 + Math.cos(a) * 21 - 1, 178 + Math.sin(a) * 21 - 1, 2, 2); }
  // 天守（第2章の部屋が並ぶ）
  block(140, 330, 320, 370); crenel(140, 330, 320);
  const floors = [[640, 700], [580, 640], [520, 580], [460, 520], [400, 460], [336, 400]];
  for (const [y0, y1] of floors) { c.fillStyle = IN; c.fillRect(150, y0 + 4, 300, y1 - y0 - 8); c.fillStyle = ST2; c.fillRect(146, y1 - 4, 308, 4); }
  const room = (x0, x1, y0, y1, draw) => { c.fillStyle = 'rgba(255,210,140,.05)'; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.fillStyle = ST; c.fillRect(x1 - 2, y0, 4, y1 - y0); if (draw) draw(x0, x1, y0, y1); };
  // 一階：洗濯場（12）・厨房（11）
  room(150, 300, 644, 696, (a, b, y0, y1) => { c.strokeStyle = '#8a8070'; c.lineWidth = 1; c.beginPath(); c.moveTo(a + 6, y0 + 12); c.lineTo(b - 6, y0 + 12); c.stroke(); for (let k = 0; k < 6; k++) { c.fillStyle = ['#c8d4e0', '#d8b8a0', '#b8c8a8'][k % 3]; c.fillRect(a + 14 + k * 22, y0 + 12, 12, 14); } c.fillStyle = '#5a4a3a'; c.fillRect(a + 20, y1 - 14, 30, 12); });
  room(300, 450, 644, 696, (a, b, y0, y1) => { c.fillStyle = '#3a2a22'; c.fillRect(a + 90, y1 - 30, 40, 28); c.fillStyle = '#ff8a3d'; c.fillRect(a + 98, y1 - 14, 24, 8); c.fillStyle = '#5a5a66'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(a + 20 + k * 22, y1 - 10, 8, Math.PI, 0); c.fill(); } c.fillStyle = '#8a7a6a'; for (let k = 0; k < 5; k++) c.fillRect(a + 10 + k * 14, y0 + 8, 2, 10); });
  // 二階：宝物庫（15）・書庫（13）・温室（14）
  room(150, 230, 584, 636, (a, b, y0, y1) => { c.fillStyle = '#c8962e'; for (let k = 0; k < 4; k++) c.fillRect(a + 10 + k * 14, y1 - 8 - (k % 2) * 4, 10, 6 + (k % 2) * 4); c.fillStyle = '#6a4428'; c.fillRect(a + 40, y1 - 18, 22, 16); c.fillStyle = '#ffd27a'; c.fillRect(a + 49, y1 - 14, 4, 4); });
  room(230, 370, 584, 636, (a, b, y0, y1) => { for (let k = 0; k < 6; k++) { c.fillStyle = '#4a3020'; c.fillRect(a + 8 + k * 22, y0 + 8, 18, 40); for (let r = 0; r < 4; r++) { c.fillStyle = ['#8a3a3a', '#3a5a8a', '#5a7a3a', '#8a7a3a'][(k + r) % 4]; c.fillRect(a + 9 + k * 22, y0 + 10 + r * 10, 16, 7); } } });
  room(370, 450, 584, 636, (a, b, y0, y1) => { c.strokeStyle = 'rgba(180,230,255,.5)'; c.lineWidth = 1; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(a + k * 16, y0); c.lineTo(a + k * 16, y1); c.stroke(); } c.fillStyle = '#3a7a3a'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(a + 8 + k * 13, y1 - 10, 7, 0, 7); c.fill(); } c.fillStyle = '#ff8aa8'; c.fillRect(a + 20, y1 - 18, 3, 3); c.fillRect(a + 50, y1 - 20, 3, 3); });
  // 三階：鏡の回廊（16）
  room(150, 450, 524, 576, (a, b, y0, y1) => { for (let k = 0; k < 8; k++) { c.fillStyle = '#8a7a50'; c.fillRect(a + 12 + k * 36, y0 + 6, 22, 38); c.fillStyle = 'rgba(200,220,255,.35)'; c.fillRect(a + 14 + k * 36, y0 + 8, 18, 34); } });
  // 四階：兵舎（18）・舞踏の間（17）
  room(150, 300, 464, 516, (a, b, y0, y1) => { c.strokeStyle = '#b8c0d0'; c.lineWidth = 1; for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(a + 10 + k * 16, y1 - 4); c.lineTo(a + 10 + k * 16, y0 + 8); c.stroke(); } c.fillStyle = '#5a3a3a'; c.fillRect(a + 10, y1 - 10, 120, 6); });
  room(300, 450, 464, 516, (a, b, y0, y1) => { c.fillStyle = '#c8a050'; c.fillRect(a + 72, y0 + 4, 2, 10); c.beginPath(); c.ellipse(a + 73, y0 + 16, 18, 5, 0, 0, 7); c.fill(); for (let k = -2; k <= 2; k++) { c.fillStyle = '#ffe29a'; c.fillRect(a + 73 + k * 8, y0 + 12, 2, 3); } c.fillStyle = '#6a2a3a'; c.fillRect(a + 10, y1 - 6, 130, 4); });
  // 五階：兄弟子の研究室（19）
  room(150, 450, 404, 456, (a, b, y0, y1) => { c.fillStyle = '#4a3a2a'; c.fillRect(a + 20, y1 - 16, 100, 12); for (let k = 0; k < 6; k++) { c.fillStyle = ['#7fe6ff', '#9fe08a', '#ff9a6a'][k % 3]; c.fillRect(a + 26 + k * 14, y1 - 24, 6, 8); } c.fillStyle = '#8a8a9a'; c.fillRect(a + 180, y0 + 8, 60, 36); c.fillStyle = '#3a5a8a'; c.fillRect(a + 184, y0 + 12, 52, 28); });
  // 最上階：大実験場（20）
  room(150, 450, 340, 396, (a, b, y0, y1) => { c.strokeStyle = '#8a8a9a'; c.lineWidth = 2; for (const x of [a + 90, a + 210]) { c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y0 + 20); c.lineTo(x + 20, y0 + 34); c.stroke(); } c.fillStyle = '#5a5a66'; c.fillRect(a + 130, y1 - 20, 40, 16); });
  // 尖塔（27〜30）と庭園（26）
  block(285, 30, 70, 300); roof(285, 24, 70, 50, '#6a2a3a');
  for (const y of [70, 130, 190, 250]) { c.fillStyle = IN; c.fillRect(292, y - 28, 56, 50); c.fillStyle = ST2; c.fillRect(288, y + 22, 64, 4); }
  c.fillStyle = '#c8a050'; c.fillRect(308, 54, 24, 14); c.fillStyle = '#9a2a3a'; c.fillRect(312, 44, 16, 12); // 玉座
  c.fillStyle = '#6a3a5a'; c.fillRect(300, 160, 40, 14); // 寝台
  c.strokeStyle = '#8a7a6a'; c.lineWidth = 1; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(296, 84 + k * 8); c.lineTo(344, 80 + k * 8); c.stroke(); } // 螺旋階段
  c.fillStyle = '#3a6a3a'; for (let k = 0; k < 7; k++) { c.beginPath(); c.arc(212 + k * 10, 268 - (k % 2) * 4, 8, 0, 7); c.fill(); } c.fillStyle = '#ff9ab8'; c.fillRect(220, 262, 3, 3); c.fillRect(250, 258, 3, 3);
  // 窓の明かり
  for (const [x, y] of [[60, 360], [96, 420], [70, 520], [520, 380], [560, 460], [530, 560], [124, 240], [160, 250]]) { c.fillStyle = '#ffd88a'; c.fillRect(x, y, 5, 8); }
  // ---- 地面と地下 ----
  const gr = c.createLinearGradient(0, MAP_GROUND, 0, MAP_H); gr.addColorStop(0, '#3a2a20'); gr.addColorStop(.4, '#2a1e18'); gr.addColorStop(1, '#1a1210'); c.fillStyle = gr; c.fillRect(0, MAP_GROUND, VW, MAP_H - MAP_GROUND);
  c.fillStyle = '#2e4a2a'; c.fillRect(0, MAP_GROUND - 3, VW, 5); for (let x = 0; x < VW; x += 6) c.fillRect(x, MAP_GROUND - 6 - (x * 7 % 4), 2, 4);
  for (let k = 0; k < 9; k++) { const y = MAP_GROUND + 40 + k * 76; c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= VW; x += 32) c.lineTo(x, y + Math.sin(x * .03 + k) * 6); c.lineTo(VW, y + 4); c.lineTo(0, y + 4); c.fill(); }
  for (let k = 0; k < 220; k++) { c.fillStyle = k % 3 ? 'rgba(90,70,56,.5)' : 'rgba(30,22,18,.6)'; const x = R() * VW, y = MAP_GROUND + 10 + R() * (MAP_H - MAP_GROUND - 20), w = 4 + R() * 10; rr(c, x, y, w, w * .6, 2); c.fill(); }
  c.strokeStyle = 'rgba(70,50,30,.6)'; c.lineWidth = 2; for (let k = 0; k < 14; k++) { const x = R() * VW; c.beginPath(); c.moveTo(x, MAP_GROUND); c.quadraticCurveTo(x + 10, MAP_GROUND + 20, x + R() * 30 - 15, MAP_GROUND + 30 + R() * 30); c.stroke(); }
  // 時計塔の軸：地下の機関まで
  c.fillStyle = '#2a2232'; c.fillRect(492, MAP_GROUND, 46, 300); c.fillStyle = '#5a5060'; c.fillRect(492, MAP_GROUND, 3, 300); c.fillRect(535, MAP_GROUND, 3, 300); c.fillStyle = '#8a7a5a'; c.fillRect(513, MAP_GROUND, 4, 300);
  // 地下の通路（部屋と部屋をつなぐ）
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (let n = 1; n <= 10; n++) { const a = NODES[n], b = NODES[n + 1], pts = [[a.x, a.y], ...(PATHS[n] || []), [b.x, b.y]]; c.strokeStyle = '#120c0a'; c.lineWidth = 24; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.strokeStyle = '#1e1612'; c.lineWidth = 16; c.stroke(); }
  // ---- 地下の部屋 ----
  const cave = (x, y, w, h, col = '#141010') => { c.fillStyle = '#0c0808'; rr(c, x - 3, y - 3, w + 6, h + 6, 14); c.fill(); c.fillStyle = col; rr(c, x, y, w, h, 12); c.fill(); };
  const stone = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(0,0,0,.25)'; for (let yy = y + 8; yy < y + h; yy += 8) { c.fillRect(x, yy, w, 1); for (let xx = x + ((yy / 8) % 2 ? 0 : 6); xx < x + w; xx += 12) c.fillRect(xx, yy - 8, 1, 8); } };
  // 1 牢：鉄格子の牢が3つ、藁と鎖
  { const [x, y, w, h] = AREA[1]; cave(x, y, w, h); stone(x + 6, y + 6, w - 12, h - 12, '#2a2632'); for (let k = 0; k < 3; k++) { const cx = x + 12 + k * 40; c.fillStyle = '#1a1620'; c.fillRect(cx, y + 18, 32, h - 26); c.fillStyle = '#c8a860'; c.fillRect(cx + 2, y + h - 14, 26, 4); c.fillStyle = '#8a94a8'; for (let b = 0; b < 5; b++) c.fillRect(cx + 2 + b * 7, y + 16, 2, h - 22); c.fillRect(cx, y + 16, 32, 2); } c.strokeStyle = '#6a6a76'; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 18, y + 26); c.quadraticCurveTo(x + 22, y + 40, x + 26, y + 30); c.stroke(); }
  // 2 地下水道：レンガの丸天井と、右へ流れる水路
  { const [x, y, w, h] = AREA[2]; cave(x, y, w, h, '#1a1414'); c.fillStyle = '#4a2e24'; for (let k = 0; k < w; k += 30) { c.beginPath(); c.arc(x + k + 15, y + 18, 15, Math.PI, 0); c.lineTo(x + k + 30, y + 22); c.lineTo(x + k, y + 22); c.fill(); c.fillStyle = '#1a1414'; c.beginPath(); c.arc(x + k + 15, y + 22, 11, Math.PI, 0); c.fill(); c.fillStyle = '#4a2e24'; } c.fillStyle = '#5a3a2a'; c.fillRect(x, y + h - 22, w, 4); c.fillStyle = '#2a4a6a'; c.fillRect(x, y + h - 18, w, 14); }
  // 3 時計塔の機関：水道の水で回る大きな水車と歯車
  { const [x, y, w, h] = AREA[3]; cave(x, y, w, h, '#16121a'); c.fillStyle = '#3a3040'; c.fillRect(x + 46, y, 30, 40); c.fillStyle = '#8a7a5a'; c.fillRect(x + 59, y, 4, 60); }
  // 4 地下工房：炉・金床・作業台・壁の設計図
  { const [x, y, w, h] = AREA[4]; cave(x, y, w, h, '#1c1612'); stone(x + 4, y + 4, w - 8, 26, '#3a2e26'); c.fillStyle = '#3a2420'; c.fillRect(x + 8, y + h - 34, 30, 30); c.fillStyle = '#1a0e0a'; c.fillRect(x + 14, y + h - 24, 18, 14); c.fillStyle = '#5a5a66'; c.fillRect(x + 50, y + h - 16, 22, 8); c.fillRect(x + 56, y + h - 10, 10, 8); c.fillStyle = '#6a4a2a'; c.fillRect(x + 80, y + h - 20, 32, 6); c.fillStyle = '#3a5a8a'; c.fillRect(x + 76, y + 8, 30, 20); c.strokeStyle = '#c8d4e0'; c.lineWidth = 1; c.strokeRect(x + 82.5, y + 12.5, 8, 10); c.beginPath(); c.arc(x + 98, y + 18, 3, 0, 7); c.stroke(); for (let k = 0; k < 4; k++) { c.fillStyle = '#8a8a9a'; c.fillRect(x + 44 + k * 7, y + 8, 2, 12); } }
  // 5 坑道：坑木・線路とトロッコ・光る鉱石
  { const [x, y, w, h] = AREA[5]; cave(x, y, w, h, '#18120e'); for (let k = 0; k < 5; k++) { const cx = x + 12 + k * 46; c.fillStyle = '#5a3a22'; c.fillRect(cx, y + 6, 6, h - 12); c.fillRect(cx - 4, y + 6, 22, 5); } c.fillStyle = '#4a3020'; for (let k = 0; k < w; k += 10) c.fillRect(x + k, y + h - 14, 6, 6); c.fillStyle = '#8a94a8'; c.fillRect(x, y + h - 14, w, 2); c.fillStyle = '#6a4a30'; c.fillRect(x + 120, y + h - 34, 34, 18); c.fillStyle = '#5a5a66'; c.beginPath(); c.arc(x + 130, y + h - 34, 6, Math.PI, 0); c.arc(x + 144, y + h - 34, 6, Math.PI, 0); c.fill(); }
  // 6 氷室：青い壁・つらら・氷の塊
  { const [x, y, w, h] = AREA[6]; cave(x, y, w, h, '#1a2634'); c.fillStyle = 'rgba(150,210,255,.25)'; c.fillRect(x + 4, y + 4, w - 8, h - 8); c.fillStyle = '#c8e8ff'; for (let k = 0; k < 12; k++) { const cx = x + 8 + k * 13; c.beginPath(); c.moveTo(cx - 4, y + 4); c.lineTo(cx, y + 14 + (k * 7) % 14); c.lineTo(cx + 4, y + 4); c.fill(); } c.fillStyle = 'rgba(140,200,240,.85)'; c.fillRect(x + 20, y + h - 30, 24, 24); c.fillRect(x + 110, y + h - 26, 30, 20); c.fillStyle = 'rgba(230,248,255,.7)'; c.fillRect(x + 23, y + h - 27, 4, 18); }
  // 7 地下墓所：アーチと棺と燭台
  { const [x, y, w, h] = AREA[7]; cave(x, y, w, h, '#16121c'); c.fillStyle = '#2a2436'; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x + 22 + k * 40, y + 40, 18, Math.PI, 0); c.lineTo(x + 40 + k * 40, y + h - 6); c.lineTo(x + 4 + k * 40, y + h - 6); c.fill(); } c.fillStyle = '#4a4458'; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x + 14 + k * 40, y + h - 10); c.lineTo(x + 18 + k * 40, y + h - 30); c.lineTo(x + 28 + k * 40, y + h - 30); c.lineTo(x + 32 + k * 40, y + h - 10); c.closePath(); c.fill(); } c.fillStyle = '#c8a050'; c.fillRect(x + 64, y + 12, 2, 12); }
  // 8 酒蔵：樽の棚
  { const [x, y, w, h] = AREA[8]; cave(x, y, w, h, '#1a120c'); c.fillStyle = '#4a3020'; c.fillRect(x + 6, y + h / 2 - 2, w - 12, 4); c.fillRect(x + 6, y + h - 8, w - 12, 4); for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) { const cx = x + 18 + k * 24, cy = y + 24 + r * 38; c.fillStyle = '#7a4a28'; c.beginPath(); c.arc(cx, cy, 11, 0, 7); c.fill(); c.strokeStyle = '#3a2a1a'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, 6, 0, 7); c.stroke(); c.fillStyle = '#c8a050'; c.fillRect(cx - 1, cy - 11, 2, 22); } }
  // 9 大昇降機：縦の穴と、太い綱と、籠
  { const [x, y, w, h] = AREA[9]; cave(x, y, w, h, '#14141a'); c.fillStyle = '#5a5a66'; c.fillRect(x + 4, y + 4, 3, h - 8); c.fillRect(x + w - 7, y + 4, 3, h - 8); for (let k = 0; k < h; k += 14) c.fillRect(x + 4, y + k, w - 8, 2); c.fillStyle = '#7a5a3a'; c.beginPath(); c.arc(x + w / 2, y + 12, 10, 0, 7); c.fill(); }
  // 10 劇場：赤い幕・舞台・客席（吊られた人形の影）
  { const [x, y, w, h] = AREA[10]; cave(x, y, w, h, '#1a0e14'); c.fillStyle = '#5a3a22'; c.fillRect(x + 30, y + h - 22, w - 60, 14); c.fillStyle = '#c8a050'; c.fillRect(x + 30, y + h - 22, w - 60, 2); for (const s2 of [0, 1]) { const cx = s2 ? x + w - 34 : x + 4; for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? '#7a1a2a' : '#9a2a3a'; c.fillRect(cx + k * 7.5, y + 4, 7.5, h - 8); } } c.fillStyle = '#7a1a2a'; c.fillRect(x + 4, y + 4, w - 8, 8); c.fillStyle = '#5a1a24'; for (let k = 0; k < 9; k++) c.fillRect(x + 40 + k * 12, y + h - 6, 9, 4);
    c.strokeStyle = 'rgba(220,220,240,.4)'; c.lineWidth = 1; for (const ox of [-8, 8]) { c.beginPath(); c.moveTo(x + w / 2 + ox, y + 12); c.lineTo(x + w / 2 + ox, y + 30); c.stroke(); } c.fillStyle = '#efe6d2'; c.beginPath(); c.arc(x + w / 2, y + 32, 6, 0, 7); c.fill(); c.fillStyle = '#9a2a3a'; c.fillRect(x + w / 2 - 6, y + 38, 12, 12); }
  return cv2;
}
// ---------------- 動くもの（水・水車・炉・鉱石・時計の針） ----------------
function mapAnim(rev) {
  const on = n => n <= rev + 1;
  if (on(2)) { const [x, y, w, h] = AREA[2]; g.fillStyle = 'rgba(160,210,255,.5)'; for (let k = 0; k < 14; k++) { const xx = x + ((time * 40 + k * 31) % w); g.fillRect(xx, y + h - 14 + (k % 3) * 3, 8, 1); } }
  if (on(3)) { const cx = 508, cy = 1046, a = time * .8; g.strokeStyle = '#7a5a3a'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 40, 0, 7); g.stroke(); for (let k = 0; k < 10; k++) { const b = a + k * Math.PI / 5; g.fillStyle = '#6a4a2a'; g.save(); g.translate(cx + Math.cos(b) * 40, cy + Math.sin(b) * 40); g.rotate(b); g.fillRect(-3, -7, 6, 14); g.restore(); g.strokeStyle = '#5a3a22'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(b) * 38, cy + Math.sin(b) * 38); g.stroke(); }
    g.fillStyle = '#8a7a5a'; g.beginPath(); g.arc(cx, cy, 6, 0, 7); g.fill();
    for (const [gx, gy, r, s] of [[470, 1010, 12, 1.6], [546, 1004, 10, -2], [512, 994, 8, 2.4]]) { g.fillStyle = '#a8803a'; g.beginPath(); for (let k = 0; k < 16; k++) { const b = time * s + k * Math.PI / 8, rr2 = k % 2 ? r : r + 3; g.lineTo(gx + Math.cos(b) * rr2, gy + Math.sin(b) * rr2); } g.closePath(); g.fill(); g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(gx, gy, 3, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(160,210,255,.6)'; for (let k = 0; k < 6; k++) g.fillRect(466 + k * 2, 1086 - ((time * 60 + k * 9) % 30), 2, 4); }
  if (on(4)) { const [x, y, w, h] = AREA[4]; const f = .6 + .4 * Math.sin(time * 9); g.fillStyle = `rgba(255,${120 + f * 60 | 0},40,${.7 + .3 * f})`; g.fillRect(x + 16, y + h - 22, 14, 10); }
  if (on(5)) { const [x, y, w, h] = AREA[5]; for (const [ox, oy] of [[30, 30], [90, 20], [160, 40], [60, 58], [178, 18]]) { const p = .6 + .4 * Math.sin(time * 2 + ox); g.fillStyle = `rgba(127,230,255,${p})`; g.beginPath(); g.moveTo(x + ox - 4, y + oy + 6); g.lineTo(x + ox, y + oy - 6); g.lineTo(x + ox + 4, y + oy + 6); g.fill(); } }
  if (on(7)) { const [x, y] = AREA[7]; g.fillStyle = (time * 8 | 0) % 2 ? '#ffd166' : '#ff9a4d'; g.fillRect(x + 64, y + 8, 2, 4); }
  if (on(9)) { const [x, y, w, h] = AREA[9], cy = y + 30 + (Math.sin(time * .5) * .5 + .5) * (h - 70); g.strokeStyle = '#8a8a9a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + w / 2, y + 12); g.lineTo(x + w / 2, cy); g.stroke(); g.fillStyle = '#5a5a66'; g.fillRect(x + 10, cy, w - 20, 26); g.fillStyle = '#ffd27a'; g.fillRect(x + w / 2 - 2, cy + 10, 4, 4); }
  if (on(10)) { const [x, y, w, h] = AREA[10]; g.fillStyle = `rgba(255,240,200,${.08 + .04 * Math.sin(time * 2)})`; g.beginPath(); g.moveTo(x + w / 2 - 6, y + 8); g.lineTo(x + w / 2 - 34, y + h - 10); g.lineTo(x + w / 2 + 34, y + h - 10); g.lineTo(x + w / 2 + 6, y + 8); g.fill(); }
  // 時計の針（いつも回っている）
  const hm = time * .05, hh = time * .004; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(515, 178); g.lineTo(515 + Math.sin(hm) * 20, 178 - Math.cos(hm) * 20); g.moveTo(515, 178); g.lineTo(515 + Math.sin(hh) * 13, 178 - Math.cos(hh) * 13); g.stroke();
}
// 道の点（曲がり角をなめらかにたどる）
function routePts(n) { const a = NODES[n], b = NODES[n + 1]; return [[a.x, a.y], ...(PATHS[n] || []), [b.x, b.y]]; }
function alongPts(pts, step) { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0); for (let d = 0; d < L; d += step) out.push([x0 + (x1 - x0) * d / L, y0 + (y1 - y0) * d / L]); } out.push(pts[pts.length - 1]); return out; }

function drawMapScene() {
  if (!MAPBG) MAPBG = buildMapBG();
  const reveal = maxOpen(), next = reveal + 1;
  const t = NODES[mapSel]; if (!mapPos) { mapPos = { x: t.x, y: t.y }; mapAt = mapSel; mapQ = []; mcam = null; }
  const want = Math.max(0, Math.min(MAP_H - VH, mapPos.y - VH * .58));
  mcam = mcam == null ? want : mcam + (want - mcam) * Math.min(1, .12);
  const cy = Math.round(mcam);
  g.drawImage(MAPBG, 0, cy, VW, VH, 0, 0, VW, VH);
  g.save(); g.translate(0, -cy); mapAnim(reveal); g.restore();
  // 暗闇：開いた部屋と、そこまでの道だけが見える。次の部屋はうっすら
  if (!fogC) { fogC = document.createElement('canvas'); fogC.width = VW; fogC.height = VH; }
  const f = fogC.getContext('2d'); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, VW, VH);
  f.fillStyle = 'rgba(6,5,12,.74)'; f.fillRect(0, 0, VW, VH); f.fillStyle = 'rgba(6,5,12,.35)'; f.fillRect(0, 0, VW, Math.max(0, MAP_GROUND - 300 - cy)); // 空は少し明るく
  f.globalCompositeOperation = 'destination-out';
  const hole = (x, y, rx, ry, a) => { f.save(); f.translate(x, y - cy); f.scale(1, ry / rx); const gr = f.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(.6, `rgba(0,0,0,${a * .85})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = gr; f.fillRect(-rx, -rx, rx * 2, rx * 2); f.restore(); };
  const roomHole = (n, a) => { const A = AREA[n]; if (A) hole(A[0] + A[2] / 2, A[1] + A[3] / 2, A[2] * .72 + 20, A[3] * .72 + 20, a); hole(NODES[n].x, NODES[n].y, 60, 50, a); };
  for (let n = 1; n <= reveal; n++) { roomHole(n, 1); if (n < reveal) for (const [x, y] of alongPts(routePts(n), 14)) hole(x, y, 30, 30, .9); }
  if (NODES[next]) { roomHole(next, .45); for (const [x, y] of alongPts(routePts(reveal), 16)) hole(x, y, 22, 22, .4); }
  g.drawImage(fogC, 0, 0);
  g.save(); g.translate(0, -cy);
  // 章のボスの部屋：暗闇の奥でかすかに赤く脈打つ
  const bossN = Math.ceil(Math.max(next, 1) / 10) * 10;
  if (NODES[bossN] && bossN > reveal) { const p = NODES[bossN], a = .12 + .07 * Math.sin(time * 1.8); const gr = g.createRadialGradient(p.x, p.y - 20, 0, p.x, p.y - 20, 70); gr.addColorStop(0, `rgba(200,30,40,${a})`); gr.addColorStop(1, 'rgba(200,30,40,0)'); g.fillStyle = gr; g.fillRect(p.x - 70, p.y - 90, 140, 140); }
  // 順路：行ける所は金の足あと、次へはかすかな点線
  for (let n = 1; n < Math.min(next, NODES.length - 1); n++) {
    const open = n + 1 <= reveal, pts = alongPts(routePts(n), open ? 9 : 12);
    pts.forEach(([x, y], i) => { if (i % 2) return; g.fillStyle = open ? `rgba(255,214,130,${.55 + .3 * Math.sin(time * 3 - i * .4)})` : 'rgba(180,170,210,.35)'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, open ? 3 : 2, open ? 3 : 2); });
  }
  // 部屋の札：番号と旗（行けない部屋は鍵）
  for (let n = 1; n <= Math.min(next, NODES.length - 1); n++) {
    const p = NODES[n], on = n <= reveal && n <= STAGES_NOW, sel = n === mapSel, R = p.boss ? 13 : 10;
    g.fillStyle = 'rgba(10,8,16,.85)'; g.beginPath(); g.arc(p.x, p.y, R, 0, 7); g.fill();
    g.strokeStyle = cleared(n) ? '#ffd27a' : p.boss ? '#e05060' : on ? '#d8d0e6' : '#5a5470'; g.lineWidth = sel ? 3 : 2; g.beginPath(); g.arc(p.x, p.y, R, 0, 7); g.stroke();
    if (sel) { const a = .35 + .25 * Math.sin(time * 4); g.strokeStyle = `rgba(255,226,154,${a})`; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, R + 5 + Math.sin(time * 4) * 1.5, 0, 7); g.stroke(); }
    if (on || n <= reveal) digitsC(n, p.x - (n >= 10 ? 4 : 2), p.y + 3, on ? '#ffe29a' : '#8a84a0'); else { g.fillStyle = '#8a84a0'; g.font = 'bold 11px serif'; g.textAlign = 'center'; g.fillText('?', p.x, p.y + 4); g.textAlign = 'start'; }
    if (cleared(n)) { g.fillStyle = '#ffd27a'; g.fillRect(p.x + R - 3, p.y - R - 9, 2, 12); g.fillStyle = '#c0392b'; g.fillRect(p.x + R - 1, p.y - R - 9, 7, 5); }
    else if (!on) { g.fillStyle = '#8a84a0'; g.fillRect(p.x + 7, p.y - 14, 8, 6); g.strokeStyle = '#8a84a0'; g.lineWidth = 1.5; g.beginPath(); g.arc(p.x + 11, p.y - 14, 2.5, Math.PI, 0); g.stroke(); }
  }
  // 少女：札の上に立ち、移るときは道をたどって歩く
  const tgt = mapQ[0], walking = !!tgt, vx = tgt ? tgt[0] - mapPos.x : 0, vy = tgt ? tgt[1] - mapPos.y : 0;
  const dir = !walking ? 'down' : Math.abs(vx) > Math.abs(vy) ? (vx > 0 ? 'right' : 'left') : (vy > 0 ? 'down' : 'up');
  spr(IMG.girl, walking ? [1, 0, 2, 0][(time * 8 | 0) % 4] : 0, ROW[dir], 32, 48, mapPos.x - 16, mapPos.y - 50 + (walking ? 0 : Math.sin(time * 3) * 1));
  if (bird.st !== 'broken' && SAVE && SAVE.bird) spr(IMG.bird, 0, 0, 16, 16, mapPos.x + 2, mapPos.y - 54);
  g.restore();
  mapHUD();
}
// 歩く：今いる部屋から隣の部屋へ、道の曲がり角をたどる。目的の部屋に着くまでくり返す
function mapWalk(dt) {
  if (!mapPos) return;
  if (!mapQ.length && mapAt !== mapSel) { const nx = mapAt + Math.sign(mapSel - mapAt); const pts = nx > mapAt ? routePts(mapAt).slice(1) : routePts(nx).reverse().slice(1); mapQ = pts.map((p, i) => [p[0], p[1], i === pts.length - 1 ? nx : 0]); }
  let sp = 300 * dt;
  while (sp > 0 && mapQ.length) { const [x, y, n] = mapQ[0], dx = x - mapPos.x, dy = y - mapPos.y, d = Math.hypot(dx, dy); if (d <= sp) { mapPos.x = x; mapPos.y = y; sp -= d; mapQ.shift(); if (n) mapAt = n; } else { mapPos.x += dx / d * sp; mapPos.y += dy / d * sp; sp = 0; } }
}

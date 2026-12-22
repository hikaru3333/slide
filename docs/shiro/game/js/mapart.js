// 夜明けの城 — 城の地図（断面図）
// 第1章（1〜10面）は城の地下、第2章（11〜20面）は城の中、第3章（21〜30面）は塔と空。
// 地下の順路：牢 → 地下水道 → 水道の水車で回る時計塔の機関 → そのすぐ上の地下工房 → 工房から下りる坑道 → 坑道の奥の氷室
//            → 古い地下墓所 → 酒蔵 → 大昇降機で上へ → 城の床下の劇場。劇場の上は城の一階（第2章）。
// 時計塔は地下の機関から地上の文字盤まで一本につながっている（23面は時計塔の上）。
'use strict';
const MAP_H = 1400, MAP_GROUND = 700, MAP_TOP = -280; // 上は塔と空のぶん、負の高さまである
const ROOMS = { 1: 'cell', 2: 'water', 3: 'clock', 4: 'shop', 5: 'mine', 6: 'ice', 7: 'crypt', 8: 'cellar', 9: 'lift', 10: 'theater', 11: 'kitchen', 12: 'laundry', 13: 'library', 14: 'greenhouse', 15: 'vault', 16: 'mirror', 17: 'ballroom', 18: 'barracks', 19: 'lab', 20: 'bigLab' };
// 部屋の入口（少女が立つ所）
const NODES = [null, ...[
  [230, 1040], [300, 1118], [508, 1094], [402, 908], [470, 1282], [232, 1314], [86, 1186], [98, 976], [215, 872], [336, 776],
  // 第2章：一階から上へ、右 → 左 → 左上 → 右 … と、つづら折りに登る
  [470, 684], [180, 684], [200, 596], [476, 596], [490, 504], [200, 504], [206, 412], [482, 412], [452, 320], [310, 218],
  // 第3章：城壁・鐘楼・時計塔 … 天守の尖塔のてっぺんまで（まだ行けない）
  [72, 238], [106, 130], [530, 60], [440, 66], [574, 170], [200, 62], [310, 40], [310, -40], [310, -120], [310, -200],
].map(([x, y], i) => ({ x, y, room: ROOMS[i + 1], boss: (i + 1) % 10 === 0 }))];
// 部屋から次の部屋への道（途中の曲がり角）
const PATHS = {
  1: [[236, 1074], [262, 1106]], 2: [[400, 1118], [452, 1112], [476, 1100]], 3: [[512, 1030], [490, 980], [440, 946]],
  4: [[432, 950], [446, 1040], [452, 1150], [462, 1230]], 5: [[420, 1300], [340, 1318], [290, 1318]], 6: [[180, 1312], [130, 1280], [100, 1236]],
  7: [[64, 1140], [58, 1060], [74, 1010]], 8: [[140, 976], [180, 958], [212, 930]], 9: [[215, 810], [240, 786], [290, 778]],
  10: [[372, 760], [400, 726], [400, 684]], 11: [[326, 684]], 12: [[64, 684], [64, 596]], 13: [[336, 596]], 14: [[586, 596], [586, 504]], 15: [[357, 504]],
  16: [[62, 504], [62, 412]], 17: [[367, 412]], 18: [[588, 412], [588, 320]], 19: [[346, 320], [346, 218]], 20: [[170, 218], [120, 238]], 21: [[106, 200]],
  22: [[300, 110], [480, 90]], 23: [], 24: [[560, 120]], 25: [[400, 130], [240, 90]], 26: [], 27: [], 28: [], 29: [],
};
// 部屋の広さ（暗闇を晴らす範囲）
const AREA = { 1: [166, 988, 132, 70], 2: [106, 1088, 390, 56], 3: [446, 984, 128, 124], 4: [344, 858, 118, 78], 5: [384, 1224, 202, 88], 6: [152, 1254, 166, 90], 7: [22, 1112, 130, 100], 8: [26, 900, 130, 90], 9: [188, 742, 54, 196], 10: [246, 720, 186, 74], 11: [330, 616, 272, 80], 12: [40, 616, 280, 80], 13: [40, 524, 290, 84], 14: [342, 524, 260, 84], 15: [362, 432, 240, 84], 16: [40, 432, 312, 84], 17: [40, 340, 322, 84], 18: [372, 340, 230, 84], 19: [322, 240, 280, 92], 20: [150, 98, 320, 134] };
let mcam = 0, mapAt = 1, mapQ = [], MAPBG = null, fogC = null;

// ---------------- 背景（一度だけ描いておく） ----------------
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function buildMapBG() {
  const cv2 = document.createElement('canvas'); cv2.width = VW; cv2.height = MAP_H - MAP_TOP; const c = cv2.getContext('2d'); c.translate(0, -MAP_TOP);
  let q = 7; const R = () => (q = (q * 9301 + 49297) % 233280) / 233280;
  // 空と月と星
  castleArt(c, R);
  // ---- 地面と地下 ----
  const gr = c.createLinearGradient(0, MAP_GROUND, 0, MAP_H); gr.addColorStop(0, '#5a4232'); gr.addColorStop(.35, '#46342c'); gr.addColorStop(1, '#2c2430'); c.fillStyle = gr; c.fillRect(0, MAP_GROUND, VW, MAP_H - MAP_GROUND);
  c.fillStyle = '#2e4a2a'; c.fillRect(0, MAP_GROUND - 3, VW, 5); for (let x = 0; x < VW; x += 6) c.fillRect(x, MAP_GROUND - 6 - (x * 7 % 4), 2, 4);
  for (let k = 0; k < 9; k++) { const y = MAP_GROUND + 40 + k * 76; c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= VW; x += 32) c.lineTo(x, y + Math.sin(x * .03 + k) * 6); c.lineTo(VW, y + 4); c.lineTo(0, y + 4); c.fill(); }
  for (let k = 0; k < 220; k++) { c.fillStyle = k % 3 ? 'rgba(90,70,56,.5)' : 'rgba(30,22,18,.6)'; const x = R() * VW, y = MAP_GROUND + 10 + R() * (MAP_H - MAP_GROUND - 20), w = 4 + R() * 10; rr(c, x, y, w, w * .6, 2); c.fill(); }
  c.strokeStyle = 'rgba(70,50,30,.6)'; c.lineWidth = 2; for (let k = 0; k < 14; k++) { const x = R() * VW; c.beginPath(); c.moveTo(x, MAP_GROUND); c.quadraticCurveTo(x + 10, MAP_GROUND + 20, x + R() * 30 - 15, MAP_GROUND + 30 + R() * 30); c.stroke(); }
  // 時計塔の軸：地下の機関まで
  c.fillStyle = '#2a2232'; c.fillRect(492, MAP_GROUND, 46, 300); c.fillStyle = '#5a5060'; c.fillRect(492, MAP_GROUND, 3, 300); c.fillRect(535, MAP_GROUND, 3, 300); c.fillStyle = '#8a7a5a'; c.fillRect(513, MAP_GROUND, 4, 300);
  // 地下の通路（部屋と部屋をつなぐ）
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.save(); c.beginPath(); c.rect(0, MAP_GROUND, VW, MAP_H); c.clip();
  for (let n = 1; n <= 10; n++) { const a = NODES[n], b = NODES[n + 1], pts = [[a.x, a.y], ...(PATHS[n] || []), [b.x, b.y]]; c.strokeStyle = '#120c0a'; c.lineWidth = 24; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.strokeStyle = '#3a2c24'; c.lineWidth = 17; c.stroke(); c.strokeStyle = '#4c3a2e'; c.lineWidth = 11; c.stroke(); }
  c.restore();
  undergroundArt(c);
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
  castleAnim(rev);
  // 時計の針（いつも回っている）
  const hm = time * .05, hh = time * .004; g.strokeStyle = '#3a2a1a'; g.lineWidth = 2; g.beginPath(); g.moveTo(530, 6); g.lineTo(530 + Math.sin(hm) * 21, 6 - Math.cos(hm) * 21); g.moveTo(530, 6); g.lineTo(530 + Math.sin(hh) * 13, 6 - Math.cos(hh) * 13); g.stroke();
}
// 道の点（曲がり角をなめらかにたどる）
function routePts(n) { const a = NODES[n], b = NODES[n + 1]; return [[a.x, a.y], ...(PATHS[n] || []), [b.x, b.y]]; }
function alongPts(pts, step) { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0); for (let d = 0; d < L; d += step) out.push([x0 + (x1 - x0) * d / L, y0 + (y1 - y0) * d / L]); } out.push(pts[pts.length - 1]); return out; }

function drawMapScene() {
  if (!MAPBG) MAPBG = buildMapBG();
  const reveal = maxOpen(), next = reveal + 1;
  const t = NODES[mapSel]; if (!mapPos) { mapPos = { x: t.x, y: t.y }; mapAt = mapSel; mapQ = []; mcam = null; }
  const want = Math.max(MAP_TOP, Math.min(MAP_H - VH, mapPos.y - VH * .58));
  mcam = mcam == null ? want : mcam + (want - mcam) * Math.min(1, .12);
  const cy = Math.round(mcam);
  g.drawImage(MAPBG, 0, cy - MAP_TOP, VW, VH, 0, 0, VW, VH);
  g.save(); g.translate(0, -cy); mapAnim(reveal); g.restore();
  // 暗闇：開いた部屋と、そこまでの道だけが見える。次の部屋はうっすら
  if (!fogC) { fogC = document.createElement('canvas'); fogC.width = VW; fogC.height = VH; }
  const f = fogC.getContext('2d'); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, VW, VH);
  { const gy = Math.max(0, Math.min(VH, MAP_GROUND - cy)); f.fillStyle = 'rgba(7,7,22,.34)'; f.fillRect(0, 0, VW, gy); f.fillStyle = 'rgba(6,5,12,.6)'; f.fillRect(0, gy, VW, VH - gy); // 地上は月明かり、地下は真っ暗
    // まだ行けない城の部屋は、窓のない影
    for (let n = Math.max(11, reveal + 1); n <= 20; n++) { const [x, y, w, h] = AREA[n]; f.fillStyle = `rgba(6,5,16,${n === next ? .5 : .82})`; f.fillRect(x, y - cy, w, h); } }
  f.globalCompositeOperation = 'destination-out';
  const hole = (x, y, rx, ry, a) => { f.save(); f.translate(x, y - cy); f.scale(1, ry / rx); const gr = f.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(.6, `rgba(0,0,0,${a * .85})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = gr; f.fillRect(-rx, -rx, rx * 2, rx * 2); f.restore(); };
  const roomHole = (n, a) => { const A = AREA[n]; if (n > 10 && n <= 20) { if (a < 1) return; f.fillStyle = '#000'; f.fillRect(A[0], A[1] - cy, A[2], A[3]); f.globalAlpha = .18; for (let q = 1; q <= 4; q++) f.fillRect(A[0] - q * 3, A[1] - q * 3 - cy, A[2] + q * 6, A[3] + q * 6); f.globalAlpha = 1; return; } if (A) hole(A[0] + A[2] / 2, A[1] + A[3] / 2, A[2] * .72 + 20, A[3] * .72 + 20, a); hole(NODES[n].x, NODES[n].y, 60, 50, a); };
  for (let n = 1; n <= reveal; n++) { roomHole(n, 1); if (n < reveal) for (const [x, y] of alongPts(routePts(n), 14)) if (n < 11 || y > 700) hole(x, y, 30, 30, .9); }
  if (NODES[next] && next <= 10) { roomHole(next, .45); for (const [x, y] of alongPts(routePts(reveal), 16)) hole(x, y, 22, 22, .4); }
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
    const p = NODES[n], on = n <= reveal && n <= STAGES_NOW, sel = n === mapSel, R = p.boss ? 14 : 12;
    g.fillStyle = 'rgba(10,8,16,.85)'; g.beginPath(); g.arc(p.x, p.y, R, 0, 7); g.fill();
    g.strokeStyle = cleared(n) ? '#ffd27a' : p.boss ? '#e05060' : on ? '#d8d0e6' : '#5a5470'; g.lineWidth = sel ? 3 : 2; g.beginPath(); g.arc(p.x, p.y, R, 0, 7); g.stroke();
    if (sel) { const a = .35 + .25 * Math.sin(time * 4); g.strokeStyle = `rgba(255,226,154,${a})`; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, R + 5 + Math.sin(time * 4) * 1.5, 0, 7); g.stroke(); }
    if (on || n <= reveal) { g.save(); g.translate(p.x, p.y); g.scale(2, 2); digitsC(n, -(n >= 10 ? 4 : 1.5), 2, on ? '#ffe29a' : '#8a84a0'); g.restore(); } else { g.fillStyle = '#8a84a0'; g.font = 'bold 11px serif'; g.textAlign = 'center'; g.fillText('?', p.x, p.y + 4); g.textAlign = 'start'; }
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

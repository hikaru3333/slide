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
  [230, 1040], [300, 1118], [508, 1094], [402, 908], [470, 1282], [232, 1314], [86, 1186], [98, 976], [215, 872], [318, 712],
  // 第2章：床の高さのちがう部屋を、壁の中の抜け道でたどって登る
  [122, 682], [300, 630], [118, 582], [470, 572], [300, 520], [126, 462], [318, 426], [118, 364], [306, 324], [294, 221],
  // 第3章：城壁・鐘楼・時計塔 … 天守の尖塔のてっぺんまで（まだ行けない）
  [52, 268], [95, 150], [530, 90], [440, 66], [606, 220], [200, 50], [298, 40], [298, -40], [298, -120], [298, -200],
].map(([x, y], i) => ({ x, y, room: ROOMS[i + 1], boss: (i + 1) % 10 === 0 }))];
Object.assign(NODES, { 7.5: { x: 552, y: 776 }, 8.5: { x: 548, y: 676 }, 17.5: { x: 486, y: 468 }, 18.5: { x: 494, y: 366 } });
// 部屋から次の部屋への道（途中の曲がり角）
const PATHS = {
  '1-2': [[236, 1074], [262, 1106]], '2-3': [[400, 1118], [452, 1112], [476, 1100]], '3-4': [[512, 1030], [490, 980], [440, 946]],
  '4-5': [[432, 950], [446, 1040], [452, 1150], [462, 1230]], '5-6': [[420, 1300], [340, 1318], [290, 1318]], '6-7': [[180, 1312], [130, 1280], [100, 1236]],
  '7-8': [[64, 1140], [58, 1060], [74, 1010]], '8-9': [[140, 976], [180, 958], [212, 930]], '9-10': [[215, 790], [215, 742], [250, 716]],
  '10-11': [[212, 712], [212, 682]], '11-12': [[212, 682], [212, 630]], '12-13': [[212, 630], [212, 582]], '13-14': [[212, 582], [212, 546], [386, 546], [386, 572]], '14-15': [[386, 572], [386, 520]], '15-16': [[218, 520], [218, 462]],
  '16-17': [[224, 462], [224, 426]], '17-18': [[218, 426], [218, 364]], '18-19': [[210, 364], [210, 324]], '19-20': [[208, 324], [208, 221]], '20-21': [[190, 221], [160, 236]], '21-22': [[96, 206]],
  '22-23': [[300, 110], [480, 90]], '24-25': [[560, 120]], '25-26': [[400, 130], [240, 90]],
  // 裏の道
  '4-7.5': [[470, 900], [520, 884], [566, 872], [604, 848], [596, 812], [566, 800]], '7.5-8.5': [[600, 772], [612, 740], [606, 706], [604, 676]], '8.5-10': [[474, 676], [438, 690], [420, 712]],
  '14-17.5': [[540, 572], [540, 468]], '17.5-18.5': [[424, 468], [424, 392], [440, 366]], '18.5-20': [[436, 366], [436, 250], [436, 221]],
};
// 部屋の広さ（暗闇を晴らす範囲）
const AREA = { 1: [166, 988, 132, 70], 2: [106, 1088, 390, 56], 3: [446, 984, 128, 124], 4: [344, 858, 118, 78], 5: [384, 1224, 202, 88], 6: [152, 1254, 166, 90], 7: [22, 1112, 130, 100], 8: [26, 900, 130, 90], 9: [188, 742, 54, 196], 10: [228, 656, 186, 74],
  11: [44, 614, 156, 80], 12: [226, 562, 150, 80], 13: [44, 492, 150, 102], 14: [398, 500, 150, 84], 15: [230, 452, 144, 80], 16: [44, 394, 162, 80], 17: [238, 354, 156, 84], 18: [44, 298, 156, 78], 19: [226, 254, 160, 82], 20: [176, 134, 236, 99],
  7.5: [478, 716, 146, 74], 8.5: [470, 612, 150, 76], 17.5: [408, 398, 156, 82], 18.5: [400, 308, 176, 78] };
// 第2章の部屋：元の絵（nw×nh）のどこを、どの大きさで切り抜くか。top は天井の形
const VIEW = { 11: { nw: 272, nh: 80, sx: 98, s: 1 }, 12: { nw: 280, nh: 80, sx: 130, s: 1 }, 13: { nw: 290, nh: 84, sx: 82, s: 1.215, top: 'arch' }, 14: { nw: 260, nh: 84, sx: 90, s: 1, top: 'gable' }, 15: { nw: 240, nh: 84, sx: 12, s: 1 }, 16: { nw: 312, nh: 84, sx: 100, s: .97 }, 17: { nw: 322, nh: 84, sx: 82, s: 1, top: 'arch' }, 18: { nw: 230, nh: 84, sx: 4, s: .94 }, 19: { nw: 280, nh: 92, sx: 34, s: .9 }, 20: { nw: 320, nh: 134, sx: 0, s: .738, top: 'gable' }, 17.5: { top: 'gable' } };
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
  for (let n = 1; n <= 9; n++) { const pts = routePts(n, n + 1); c.strokeStyle = '#120c0a'; c.lineWidth = 24; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.strokeStyle = '#3a2c24'; c.lineWidth = 17; c.stroke(); c.strokeStyle = '#4c3a2e'; c.lineWidth = 11; c.stroke(); }
  c.restore();
  undergroundArt(c);
  return cv2;
}
// ---------------- 動くもの（水・水車・炉・鉱石・時計の針） ----------------
function mapAnim(rev) {
  const on = n => unlocked(n) || (n > 1 && unlocked(n - 1));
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
function routePts(n, m) { const a = NODES[n], b = NODES[m], r = PATHS[m + '-' + n]; return [[a.x, a.y], ...(PATHS[n + '-' + m] || (r ? r.slice().reverse() : [])), [b.x, b.y]]; }
function alongPts(pts, step) { const out = []; for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0); for (let d = 0; d < L; d += step) out.push([x0 + (x1 - x0) * d / L, y0 + (y1 - y0) * d / L]); } out.push(pts[pts.length - 1]); return out; }

const BRART = {}; // 見つけた裏の部屋の絵（開いたものだけ作る）
function branchLayer(n) { if (BRART[n]) return BRART[n]; const x0 = 384, y0 = n > 10 ? 190 : 590, w = 256, h = n > 10 ? 400 : 340, v = document.createElement('canvas'); v.width = w; v.height = h; const c = v.getContext('2d'); c.translate(-x0, -y0);
  const own = EDGES.filter(e => e.includes(n) && e.every(k => unlocked(k)));
  if (n < 10) { c.lineCap = 'round'; c.lineJoin = 'round'; for (const [a, b] of own) { const pts = routePts(a, b); for (const [q, col] of [[20, '#120c0a'], [13, '#3a4a3c'], [8, '#4e6450']]) { c.strokeStyle = col; c.lineWidth = q; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } alongPts(pts, 17).forEach(([x, y], i) => { c.fillStyle = i % 3 ? '#5a9a4c' : '#8ad05a'; c.beginPath(); c.ellipse(x + (i % 2 ? 5 : -5), y + 5, 4, 2.4, 0, 0, 7); c.fill(); }); } } else { passageArt(c, own); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; for (const k of [14, 17.5, 20]) if (k !== n) { roomPath(c, k, 7); c.fill(); } c.globalCompositeOperation = 'source-over'; }
  branchArt(c, n); if (n < 10) undergroundRe(c, n); return (BRART[n] = { v, x: x0, y: y0 }); }
// 道の端が元の部屋（4面・10面）にかかった所は、部屋の絵を上に戻す
function undergroundRe(c) { for (const k of [4, 10]) { const [x, y, w, h] = AREA[k]; c.drawImage(MAPBG, x - 6, y - 6 - MAP_TOP, w + 12, h + 12, x - 6, y - 6, w + 12, h + 12); } }
const badge = n => BRANCH[n] ? '裏' + ([7.5, 8.5, 17.5, 18.5].indexOf(n) + 1) : n;
function drawMapScene() {
  if (!MAPBG) MAPBG = buildMapBG();
  const reveal = maxOpen(), OPEN = NODES.map((_, n) => n).filter(n => n > 0 && n <= STAGES_NOW && unlocked(n)), BR = [7.5, 8.5, 17.5, 18.5].filter(unlocked), LIVE = [...OPEN, ...BR];
  // 次の部屋：開いた部屋の隣の、まだ開いていない表の部屋。裏の部屋は見つけるまで何も見せない
  const NEXT = []; for (let n = 2; n < NODES.length; n++) if (!LIVE.includes(n) && EDGES.some(([a, b]) => b === n && a === n - 1 && LIVE.includes(a))) NEXT.push(n);
  const t = NODES[mapSel]; if (!mapPos) { mapPos = { x: t.x, y: t.y }; mapAt = mapSel; mapQ = []; mcam = null; }
  const want = Math.max(MAP_TOP, Math.min(MAP_H - VH, mapPos.y - VH * .58));
  mcam = mcam == null ? want : mcam + (want - mcam) * Math.min(1, .12);
  const cy = Math.round(mcam), vis = (y0, y1) => y1 > cy - 40 && y0 < cy + VH + 40;
  g.drawImage(MAPBG, 0, cy - MAP_TOP, VW, VH, 0, 0, VW, VH);
  g.save(); g.translate(0, -cy); mapAnim(reveal); for (const n of BR) { const L = branchLayer(n); if (vis(L.y, L.y + L.v.height)) g.drawImage(L.v, L.x, L.y); } branchAnim(BR); g.restore();
  // 暗闇：開いた部屋と、そこまでの道だけが見える。次の部屋はうっすら
  if (!fogC) { fogC = document.createElement('canvas'); fogC.width = VW; fogC.height = VH; }
  const f = fogC.getContext('2d'); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, VW, VH);
  { const gy = Math.max(0, Math.min(VH, MAP_GROUND - cy)); f.fillStyle = 'rgba(7,7,22,.3)'; f.fillRect(0, 0, VW, gy); f.fillStyle = 'rgba(6,5,12,.6)'; f.fillRect(0, gy, VW, VH - gy); // 地上は月明かり、地下は真っ暗
    // まだ行けない抜け道と部屋は、灯りの消えた影
    f.lineCap = 'square'; f.lineJoin = 'miter'; f.strokeStyle = 'rgba(12,10,26,.86)'; f.lineWidth = 16; for (let n = 10; n < 20; n++) if (!(LIVE.includes(n) && LIVE.includes(n + 1))) { f.beginPath(); routePts(n, n + 1).slice(n === 10 ? 1 : 0).forEach(([x, y], i) => i ? f.lineTo(x, y - 2 - cy) : f.moveTo(x, y - 2 - cy)); f.stroke(); }
    for (let n = 11; n <= 20; n++) if (!LIVE.includes(n) && vis(AREA[n][1], AREA[n][1] + AREA[n][3])) { f.save(); f.translate(0, -cy); roomPath(f, n, 2); f.globalCompositeOperation = 'destination-out'; f.fillStyle = '#000'; f.fill(); f.globalCompositeOperation = 'source-over'; f.fillStyle = NEXT.includes(n) ? 'rgba(6,5,16,.55)' : 'rgba(8,7,20,.9)'; f.fill(); f.restore(); } }
  f.globalCompositeOperation = 'destination-out';
  const hole = (x, y, rx, ry, a) => { if (!vis(y - ry, y + ry)) return; f.save(); f.translate(x, y - cy); f.scale(1, ry / rx); const gr = f.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(.6, `rgba(0,0,0,${a * .85})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = gr; f.fillRect(-rx, -rx, rx * 2, rx * 2); f.restore(); };
  const roomHole = (n, a) => { const A = AREA[n]; if (n > 10) { if (a < 1 || !vis(A[1], A[1] + A[3])) return; f.save(); f.translate(0, -cy); f.fillStyle = '#000'; if (VIEW[n]) { roomPath(f, n, 7); f.fill(); } else f.fillRect(A[0], A[1], A[2], A[3]); f.restore(); return; } if (A) hole(A[0] + A[2] / 2, A[1] + A[3] / 2, A[2] * .72 + 20, A[3] * .72 + 20, a); hole(NODES[n].x, NODES[n].y, 60, 50, a); };
  for (const n of LIVE) roomHole(n, 1);
  const EOPEN = EDGES.filter(([a, b]) => LIVE.includes(a) && LIVE.includes(b)); for (const [a, b] of EOPEN) for (const [x, y] of alongPts(routePts(a, b), 14)) if (a < 10 || y > 700) hole(x, y, 30, 30, .9);
  for (const n of NEXT) if (n <= 10) { roomHole(n, .45); for (const [x, y] of alongPts(routePts(n - 1, n), 16)) hole(x, y, 22, 22, .4); }
  g.drawImage(fogC, 0, 0);
  g.save(); g.translate(0, -cy);
  // 章のボスの部屋：暗闇の奥でかすかに赤く脈打つ
  const bossN = Math.ceil(Math.max(reveal + 1, 1) / 10) * 10;
  if (NODES[bossN] && !LIVE.includes(bossN)) { const p = NODES[bossN], a = .12 + .07 * Math.sin(time * 1.8); const gr = g.createRadialGradient(p.x, p.y - 20, 0, p.x, p.y - 20, 70); gr.addColorStop(0, `rgba(200,30,40,${a})`); gr.addColorStop(1, 'rgba(200,30,40,0)'); g.fillStyle = gr; g.fillRect(p.x - 70, p.y - 90, 140, 140); }
  // 裏の道の気配：面をクリアしたのにまだ見つけていないとき、部屋の外で小さな光がまたたく
  for (const [n, x, y, col] of [[7.5, 478, 898, '170,215,255'], [17.5, 556, 560, '170,235,120']]) if (cleared(BRANCH[n][0]) && !BR.includes(n)) { const a = Math.max(0, Math.sin(time * 1.3)); g.fillStyle = `rgba(${col},${a * .9})`; g.fillRect(x - 1 - 3 * a, y, 6 * a + 2, 1); g.fillRect(x, y - 3 * a, 1, 6 * a + 1); const gr = g.createRadialGradient(x, y, 0, x, y, 16); gr.addColorStop(0, `rgba(${col},${a * .35})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - 16, y - 16, 32, 32); }
  // 順路：行ける所は金の足あと（裏の道は青い足あと）、次へはかすかな点線
  for (const [a, b] of [...EOPEN, ...NEXT.map(n => [n - 1, n])]) { const open = LIVE.includes(b), br = a % 1 || b % 1, pts = alongPts(routePts(a, b), open ? 9 : 12);
    pts.forEach(([x, y], i) => { if (i % 2 || !vis(y, y)) return; g.fillStyle = open ? `rgba(${br ? '160,215,255' : '255,214,130'},${.55 + .3 * Math.sin(time * 3 - i * .4)})` : 'rgba(180,170,210,.35)'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, open ? 3 : 2, open ? 3 : 2); }); }
  // 部屋の札：番号と旗（行けない部屋は鍵）。裏の部屋はひし形の札
  for (const n of [...LIVE, ...NEXT]) {
    const p = NODES[n], on = LIVE.includes(n), sel = n === mapSel, br = !!BRANCH[n], R = p.boss ? 13 : 11; if (!vis(p.y - 30, p.y + 20)) continue; const shape = r => { g.beginPath(); if (br) { r += 3; g.moveTo(p.x, p.y - r); g.lineTo(p.x + r, p.y); g.lineTo(p.x, p.y + r); g.lineTo(p.x - r, p.y); g.closePath(); } else g.arc(p.x, p.y, r, 0, 7); };
    g.fillStyle = 'rgba(10,8,16,.85)'; shape(R); g.fill();
    g.strokeStyle = cleared(n) ? (br ? '#9fd8ff' : '#ffd27a') : p.boss ? '#e05060' : on ? (br ? '#7ab8e8' : '#d8d0e6') : '#5a5470'; g.lineWidth = sel ? 3 : 2; shape(R); g.stroke();
    if (sel) { const a = .35 + .25 * Math.sin(time * 4); g.strokeStyle = `rgba(255,226,154,${a})`; g.lineWidth = 2; shape(R + 5 + Math.sin(time * 4) * 1.5); g.stroke(); }
    if (br) { g.fillStyle = '#d8f0ff'; g.font = 'bold 11px sans-serif'; g.textAlign = 'center'; g.fillText(badge(n), p.x, p.y + 4); g.textAlign = 'start'; }
    else if (on) { g.save(); g.translate(p.x, p.y); g.scale(2, 2); digitsC(n, -(n >= 10 ? 4 : 1.5), 2, '#ffe29a'); g.restore(); } else { g.fillStyle = '#8a84a0'; g.font = 'bold 11px serif'; g.textAlign = 'center'; g.fillText('?', p.x, p.y + 4); g.textAlign = 'start'; }
    if (cleared(n)) { g.fillStyle = '#ffd27a'; g.fillRect(p.x + R - 3, p.y - R - 9, 2, 12); g.fillStyle = br ? '#4a8ad0' : '#c0392b'; g.fillRect(p.x + R - 1, p.y - R - 9, 7, 5); }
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
  if (!mapQ.length && mapAt !== mapSel) { // 開いている部屋だけを通る、いちばん近い道すじの一歩目
    const from = { [mapSel]: 0 }, q = [mapSel]; for (const k of q) for (const m of nextTo(k)) if (!(m in from) && unlocked(m)) { from[m] = k; q.push(m); }
    const nx = from[mapAt]; if (!nx) { mapAt = mapSel; mapPos.x = NODES[mapSel].x; mapPos.y = NODES[mapSel].y; return; }
    const pts = routePts(mapAt, nx).slice(1); mapQ = pts.map((p, i) => [p[0], p[1], i === pts.length - 1 ? nx : 0]); }
  let sp = 300 * dt;
  while (sp > 0 && mapQ.length) { const [x, y, n] = mapQ[0], dx = x - mapPos.x, dy = y - mapPos.y, d = Math.hypot(dx, dy); if (d <= sp) { mapPos.x = x; mapPos.y = y; sp -= d; mapQ.shift(); if (n) mapAt = n; } else { mapPos.x += dx / d * sp; mapPos.y += dy / d * sp; sp = 0; } }
}

// 裏の部屋の動くもの：月の光・飛ぶからす・えんとつの煙
function branchAnim(BR) {
  if (BR.includes(7.5)) { const [x, y, w, h] = AREA[7.5]; for (const [q, i] of [[34, 0], [84, 1], [122, 2]]) { const a = .1 + .1 * Math.sin(time * 1.4 + i * 2) + .05 * Math.sin(time * 5 + i); g.fillStyle = `rgba(200,228,255,${Math.max(0, a)})`; g.beginPath(); g.moveTo(x + q + 7, y); g.lineTo(x + q + 15, y); g.lineTo(x + q + 10, y + h - 14); g.lineTo(x + q - 14, y + h - 14); g.fill(); } }
  if (BR.includes(17.5)) { const [x, y, w, h] = AREA[17.5]; for (let k = 0; k < 5; k++) { const t = (time * .16 + k * .2) % 1; g.fillStyle = `rgba(150,210,90,${1 - t})`; g.fillRect(x + 20 + k * 27 + Math.sin(t * 9 + k) * 6, y + 10 + t * (h - 20), 3, 2); } }
  if (BR.includes(18.5)) for (let k = 0; k < 3; k++) { const a = time * (.5 + k * .1) + k * 2, X = 490 + Math.cos(a) * (60 + k * 8), Y = 332 + Math.sin(a * 1.6) * 14 - k * 8, f = Math.sin(time * 14 + k) * 4; g.fillStyle = '#1a1c30'; g.beginPath(); g.moveTo(X, Y); g.lineTo(X - 8, Y - 4 - f); g.lineTo(X - 2, Y - 2); g.lineTo(X + 8, Y - 4 - f); g.lineTo(X + 2, Y + 2); g.fill(); }
}

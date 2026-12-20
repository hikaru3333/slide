// 夜明けの城 — タイトル・城の地図（ステージ選択）・セーブ
// セーブはブラウザの localStorage に1つだけ。面に入るときと面から出るときは、ページを読み直して
// まっさらな状態から始める（前の面の仕掛けや敵が残らないように）。
'use strict';
const SAVE_KEY = 'yoake-no-shiro-save-v1';
const STAGES_NOW = 5; // 遊べる面の数（面を増やしたらここを上げる）
let SAVE = null;      // 読み込んだセーブ（無ければ null）

function readSave() { try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function writeSave(d) { SAVE = d; try { localStorage.setItem(SAVE_KEY, JSON.stringify(d)); } catch (e) { } }
function wipeSave() { SAVE = null; try { localStorage.removeItem(SAVE_KEY); } catch (e) { } }

// 今の持ち物・成長をセーブに書く（面の途中の仕掛けは書かない）
function snapshot() {
  const d = SAVE || { v: 1, cleared: {}, last: 1 };
  d.inv = JSON.parse(JSON.stringify(S.inv)); d.eq = { ...S.eq }; d.grow = { ...S.grow };
  d.mats = { ...S.mats }; d.gears = S.gears; d.playT = S.playT; d.seen = { ...S.seen }; d.known = { ...S.known }; d.famLv = { ...(S.famLv || {}) }; d.kills = { ...(S.kills || {}) };
  d.bird = d.bird || bird.st !== 'broken'; d.t = Date.now();
  return d;
}
function saveNow() { if (!SAVE || mode === 'title') return; writeSave(snapshot()); }
function applySave(d) {
  // 古い版のセーブでも読めるように：今の版に無い武器・カードは捨て、装備の番号を付け直す
  if (d.inv) {
    const old = d.inv.w || [], keep = old.filter(w => w && typeof WEAPONS !== 'undefined' && WEAPONS[w.id]);
    const remap = i => { const w = old[i]; const j = keep.indexOf(w); return j; };
    if (keep.length) S.inv.w = keep.map(w => ({ ...w, ench: (w.ench || [null, null]).map(c => c && typeof c === 'object' && CARD_T.includes(c.t) ? c : null) }));
    S.inv.cards = (d.inv.cards || []).filter(c => c && typeof c === 'object' && CARD_T.includes(c.t));
    S.inv.fams = (d.inv.fams || []).filter(f => typeof f === 'string');
    if (d.eq) { for (const k of ['melee', 'right', 'left']) if (typeof d.eq[k] === 'number' && d.eq[k] >= 0) d.eq[k] = remap(d.eq[k]); if (!(d.eq.melee >= 0)) d.eq.melee = 0; }
  }
  if (d.eq) Object.assign(S.eq, d.eq); if (d.grow) Object.assign(S.grow, d.grow); if (d.mats) Object.assign(S.mats, d.mats);
  S.famLv = { ...(d.famLv || {}) };
  // 倒した数の記録が無い古い記録では、クリア済みの面のボスと中ボスは倒したことにする
  S.kills = d.kills ? { ...d.kills } : {}; if (!d.kills) { const K = { 1: ['boss', 'hound'], 2: ['pboss', 'crab'], 3: ['tboss', 'knight'], 4: ['colossus', 'sawbot'], 5: ['driller', 'drillmole'] }; for (const st in (d.cleared || {})) for (const k of (K[st] || [])) S.kills[k] = 1; }
  S.gears = d.gears || 0; S.playT = d.playT || 0; Object.assign(S.seen, d.seen || {}); Object.assign(S.known, d.known || {});
  girl.maxHp = maxHp(); girl.hp = girl.maxHp;
  if (d.bird || (d.cleared && d.cleared[1])) { S.gearInDrain = false; girl.hasGear = false; bird.st = 'shoulder'; }
}
const cleared = n => !!(SAVE && SAVE.cleared && SAVE.cleared[n]);
const unlocked = n => n === 1 || cleared(n - 1);
const clearedCount = () => { let c = 0; for (let n = 1; n <= STAGES_NOW; n++) if (cleared(n)) c++; return c; };

// ページを読み直して、次の場面へ（#go=面 / #map=面 / #new）
function goto(hash) { try { location.hash = hash; } catch (e) { } location.reload(); }

// ================= 起動 =================
let mapSel = 1, mapPos = null, titleSel = 0, titleConfirm = 0, endSaved = false;
window.boot = function () {
  SAVE = readSave();
  let h = ''; try { h = location.hash.slice(1); if (h) history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
  const [k, v] = h.split('='), n = +v || 1;
  if (k === 'new') { writeSave({ v: 1, cleared: {}, last: 1 }); mode = 'intro'; fade = 1; return; }
  if (k === 'go' && SAVE) {
    applySave(SAVE); SAVE.last = n; writeSave(SAVE);
    if (n > 1 && window['startStage' + n]) window['startStage' + n](); else { mode = 'intro'; fade = 1; }
    girl.maxHp = maxHp(); girl.hp = girl.maxHp;
    return;
  }
  if (k === 'map' && SAVE) { applySave(SAVE); openMap(n); return; }
  mode = 'title'; fade = 1; titleSel = SAVE ? 1 : 0;
};
function openMap(n) { mode = 'map'; fade = 1; mapSel = Math.max(1, Math.min(n || (SAVE && SAVE.last) || 1, maxOpen())); mapPos = null; }
const maxOpen = () => { let m = 1; for (let n = 1; n <= STAGES_NOW; n++) if (unlocked(n)) m = n; return m; };

// 面をクリアした（game.js から呼ばれる）
window.stageClear = function () {
  if (!SAVE) { location.reload(); return; }
  const d = snapshot(); d.cleared[STAGE] = 1; d.last = Math.min(STAGES_NOW, STAGE + 1); writeSave(d);
  goto('map=' + d.last);
};
// 最後の面のエンディングを見終えた
window.afterEnd = function () { if (SAVE) { saveNow(); goto('map=' + STAGE); } else location.reload(); };
addEventListener('pagehide', saveNow);
addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
// 作業台で休んだら記録する
const _rest = rest;
rest = function (where) { _rest(where); saveNow(); };
// 地図から開いた装備画面を閉じたら、地図に戻る
const _closeEquip = closeEquip;
closeEquip = function () { const back = S.fromMap; _closeEquip(); if (back) { S.fromMap = false; mode = 'map'; saveNow(); } };

// ================= 城の地図 =================
// 下から上へ：地下牢 → 地下水路 → 時計の機関 → 親方の工房 → （まだ閉ざされた塔の部屋）
// 全30面ぶんの部屋の位置（下が第1章＝城の底、中が第2章＝城の中、上が第3章＝塔と空）。10・20・30は章のボス。
const MAP_H = 1206, MAP_GROUND = 770;
const ROOMS = { 1: 'cell', 2: 'water', 3: 'clock', 4: 'shop', 5: 'mine' };
const NODES = [null, ...[
  [200, 1120], [430, 1086], [250, 1050], [420, 1012], [180, 976], [330, 944], [480, 910], [260, 874], [420, 838], [320, 796],
  [200, 730], [430, 698], [240, 662], [410, 628], [190, 594], [340, 562], [460, 528], [250, 494], [400, 460], [320, 418],
  [262, 372], [378, 340], [252, 306], [388, 272], [268, 238], [378, 204], [262, 170], [372, 136], [292, 100], [320, 56],
].map(([x, y], i) => ({ x, y, room: ROOMS[i + 1], boss: (i + 1) % 10 === 0 }))];
const GROUND = 222; // タイトル画面の地面
let mcam = 0;
function mapStars(seed, n, h) { let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280; for (let k = 0; k < n; k++) { const x = r() * VW, y = r() * h, tw = .5 + .5 * Math.sin(time * (1 + r() * 2) + k); g.fillStyle = `rgba(230,230,255,${.25 + .5 * tw})`; g.fillRect(x | 0, y | 0, r() < .15 ? 2 : 1, r() < .15 ? 2 : 1); } }
function sky(dawn) {
  const s = g.createLinearGradient(0, 0, 0, GROUND);
  s.addColorStop(0, '#0a0c1c'); s.addColorStop(.6, '#1a1730'); s.addColorStop(1, `rgb(${40 + dawn * 120 | 0},${26 + dawn * 50 | 0},${46 + dawn * 20 | 0})`);
  g.fillStyle = s; g.fillRect(0, 0, VW, GROUND); mapStars(7, 70, GROUND - 40);
}
function castle(lit) {
  const C = '#14121e', E = '#221e30';
  const block = (x, y, w, h) => { g.fillStyle = C; g.fillRect(x, y, w, h); g.fillStyle = E; g.fillRect(x, y, w, 2); g.fillRect(x, y, 2, h); };
  const crenel = (x, y, w) => { g.fillStyle = C; for (let k = 0; k < w; k += 12) g.fillRect(x + k, y - 7, 7, 7); };
  block(176, 128, 288, GROUND - 128); crenel(176, 128, 288);
  block(198, 70, 52, GROUND - 70); crenel(198, 70, 52); block(390, 52, 50, GROUND - 52); crenel(390, 52, 50);
  block(298, 26, 44, 110); g.fillStyle = C; g.beginPath(); g.moveTo(292, 28); g.lineTo(320, -4); g.lineTo(348, 28); g.fill();
  const W = [[214, 96], [228, 160], [410, 84], [418, 150], [312, 60], [330, 92], [268, 176], [360, 178], [196, 190], [446, 188]];
  W.forEach(([x, y], k) => { const on = k < 2 + lit * 2; g.fillStyle = on ? `rgba(255,${200 + (k * 13) % 40},120,${.6 + .2 * Math.sin(time * 2 + k)})` : '#0c0b14'; g.fillRect(x, y, 5, 8); });
}
function earth() {
  g.fillStyle = '#17110f'; g.fillRect(0, GROUND, VW, VH - GROUND);
  g.fillStyle = '#211814'; for (let k = 0; k < 6; k++) g.fillRect(0, GROUND + 14 + k * 26, VW, 2);
  let s = 3; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let k = 0; k < 60; k++) { g.fillStyle = k % 3 ? '#2a1f1a' : '#1e1612'; g.fillRect(r() * VW | 0, GROUND + 6 + r() * (VH - GROUND - 10) | 0, 4 + r() * 6 | 0, 3); }
  g.fillStyle = '#2c2420'; g.fillRect(0, GROUND, VW, 3);
}
function roomIcon(room, x, y, on) {
  g.save(); g.globalAlpha = on ? 1 : .35;
  if (room === 'cell') { g.fillStyle = '#3a3440'; g.fillRect(x - 10, y - 9, 20, 18); g.fillStyle = '#9aa0b0'; for (let k = -1; k <= 1; k++) g.fillRect(x + k * 6 - 1, y - 10, 2, 20); g.fillRect(x - 10, y - 10, 20, 2); }
  else if (room === 'water') { g.strokeStyle = '#6ab0e0'; g.lineWidth = 2; for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i <= 20; i++) g.lineTo(x - 10 + i, y - 3 + k * 7 + Math.sin(i * .6 + time * 3) * 2); g.stroke(); } }
  else if (room === 'clock') { g.fillStyle = '#e8dcc0'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.strokeStyle = '#2a2230'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 7); g.moveTo(x, y); g.lineTo(x + 5, y + 2); g.stroke(); }
  else if (room === 'shop') { if (window.gearShape2) gearShape2(x - 2, y + 1, 7, '#c8962e', time); g.fillStyle = '#ff8a3d'; g.fillRect(x + 6, y - 6, 4, 8); g.fillStyle = '#ffd166'; g.fillRect(x + 7, y - 3, 2, 4); }
  else if (room === 'mine') { g.strokeStyle = '#8a5a32'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 8, y + 8); g.lineTo(x + 2, y - 4); g.stroke(); g.strokeStyle = '#b8c0d0'; g.beginPath(); g.arc(x + 2, y + 4, 9, -2.3, -.9); g.stroke(); g.fillStyle = '#7fe6ff'; g.beginPath(); g.moveTo(x + 6, y + 9); g.lineTo(x + 9, y + 1); g.lineTo(x + 12, y + 9); g.closePath(); g.fill(); }
  else { g.fillStyle = '#6a6480'; g.font = 'bold 16px serif'; g.textAlign = 'center'; g.fillText('?', x, y + 6); g.textAlign = 'start'; }
  g.restore();
}
// 地図の背景：縦に長いお城の断面（この上に暗闇をかぶせる）
function mapWorld() {
  const s = g.createLinearGradient(0, 0, 0, MAP_GROUND);
  s.addColorStop(0, '#141834'); s.addColorStop(.7, '#262248'); s.addColorStop(1, '#43304a');
  g.fillStyle = s; g.fillRect(0, 0, VW, MAP_GROUND);
  g.save(); g.translate(0, 0); mapStars(11, 160, MAP_GROUND - 80); g.restore();
  const C = '#2c2840', E = '#454062';
  const block = (x, y, w, h) => { g.fillStyle = C; g.fillRect(x, y, w, h); g.fillStyle = E; g.fillRect(x, y, w, 2); g.fillRect(x, y, 2, h); };
  const crenel = (x, y, w) => { g.fillStyle = C; for (let k = 0; k < w; k += 12) g.fillRect(x + k, y - 7, 7, 7); };
  block(130, 400, 380, MAP_GROUND - 400); crenel(130, 400, 380);           // 城の中（第2章）
  block(200, 150, 80, 250); crenel(200, 150, 80); block(360, 120, 80, 280); crenel(360, 120, 80); // 左右の塔
  block(272, 40, 96, 360); g.fillStyle = C; g.beginPath(); g.moveTo(264, 42); g.lineTo(320, -30); g.lineTo(376, 42); g.fill(); // 中央の尖塔（第3章）
  for (let y = 440; y < MAP_GROUND; y += 34) { g.fillStyle = '#363150'; g.fillRect(130, y, 380, 2); }   // 床の線
  g.fillStyle = '#2e2219'; g.fillRect(0, MAP_GROUND, VW, MAP_H - MAP_GROUND);                          // 地下（第1章）
  g.fillStyle = '#3e2e24'; for (let y = MAP_GROUND + 18; y < MAP_H; y += 30) g.fillRect(0, y, VW, 2);
  let q = 5; const r = () => (q = (q * 9301 + 49297) % 233280) / 233280;
  for (let k = 0; k < 160; k++) { g.fillStyle = k % 3 ? '#4a382c' : '#382a20'; g.fillRect(r() * VW | 0, MAP_GROUND + 6 + r() * (MAP_H - MAP_GROUND - 10) | 0, 4 + r() * 6 | 0, 3); }
  g.fillStyle = '#5a4636'; g.fillRect(0, MAP_GROUND, VW, 3);
}
// 2つの部屋をつなぐ道（横→縦のL字）の上の点
function pathPts(a, b, step) { const pts = []; const L1 = Math.abs(b.x - a.x), L2 = Math.abs(b.y - a.y); for (let d = 0; d <= L1 + L2; d += step) pts.push(d <= L1 ? [a.x + Math.sign(b.x - a.x) * d, a.y] : [b.x, a.y + Math.sign(b.y - a.y) * (d - L1)]); return pts; }
let fogC = null;
function drawMapScene() {
  const reveal = maxOpen(), next = reveal + 1, lit = clearedCount();
  const t = NODES[mapSel]; if (!mapPos) { mapPos = { x: t.x, y: t.y }; mcam = null; }
  const want = Math.max(0, Math.min(MAP_H - VH, mapPos.y - VH * .58));
  mcam = mcam == null ? want : mcam + (want - mcam) * Math.min(1, .12);
  const cy = Math.round(mcam);
  g.save(); g.translate(0, -cy); mapWorld(); g.restore();
  // 暗闇：解放した部屋と、そこまでの道だけが見える。次の部屋はうっすら
  if (!fogC) { fogC = document.createElement('canvas'); fogC.width = VW; fogC.height = VH; }
  const f = fogC.getContext('2d'); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, VW, VH); f.fillStyle = 'rgba(4,4,10,.66)'; f.fillRect(0, 0, VW, VH);
  f.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a) => { const gr = f.createRadialGradient(x, y - cy, 0, x, y - cy, r); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(.55, `rgba(0,0,0,${a * .75})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = gr; f.fillRect(x - r, y - cy - r, r * 2, r * 2); };
  for (let n = 1; n <= reveal; n++) { const p = NODES[n]; hole(p.x, p.y, p.boss ? 110 : 96, 1); if (n < reveal) for (const [x, y] of pathPts(p, NODES[n + 1], 14)) hole(x, y, 40, .85); }
  if (NODES[next]) { hole(NODES[next].x, NODES[next].y, 44, .5); for (const [x, y] of pathPts(NODES[reveal], NODES[next], 16)) hole(x, y, 18, .25); }
  g.drawImage(fogC, 0, 0);
  g.save(); g.translate(0, -cy);
  // 章のボスの部屋：暗闇の奥で、かすかに赤く脈打つ（まだ近づけないうちだけ）
  const bossN = Math.ceil(Math.max(next, 1) / 10) * 10;
  if (NODES[bossN] && bossN > reveal) { const p = NODES[bossN], a = .1 + .07 * Math.sin(time * 1.8); const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, 46); gr.addColorStop(0, `rgba(200,30,40,${a})`); gr.addColorStop(1, 'rgba(200,30,40,0)'); g.fillStyle = gr; g.fillRect(p.x - 46, p.y - 46, 92, 92); }
  // 道
  for (let n = 1; n < Math.min(next, NODES.length - 1) + 0; n++) {
    const a = NODES[n], b = NODES[n + 1], open = n + 1 <= reveal;
    g.strokeStyle = open ? 'rgba(255,210,122,.7)' : 'rgba(150,140,180,.3)'; g.lineWidth = open ? 3 : 2; g.setLineDash(open ? [] : [4, 5]);
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.setLineDash([]);
  }
  // 部屋
  for (let n = 1; n <= Math.min(next, NODES.length - 1); n++) {
    const p = NODES[n], on = n <= reveal, sel = n === mapSel, R = p.boss ? 22 : 17;
    g.globalAlpha = on ? 1 : .5;
    g.fillStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.arc(p.x, p.y, R, 0, 7); g.fill();
    g.strokeStyle = cleared(n) ? '#ffd27a' : p.boss ? '#c05060' : on ? '#d8d0e6' : '#4a4460'; g.lineWidth = sel ? 3 : 2; g.beginPath(); g.arc(p.x, p.y, R, 0, 7); g.stroke();
    if (p.boss) { g.lineWidth = 1; g.beginPath(); g.arc(p.x, p.y, R + 4, 0, 7); g.stroke(); }
    if (sel) { const a = .35 + .25 * Math.sin(time * 4); g.strokeStyle = `rgba(255,226,154,${a})`; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, R + 5 + Math.sin(time * 4) * 1.5, 0, 7); g.stroke(); }
    roomIcon(on && n <= STAGES_NOW ? p.room : '?', p.x, p.y, on);
    g.globalAlpha = 1;
    if (on) digitsC(n, p.x - 2, p.y + R + 8, '#ffe29a');
    if (cleared(n)) { g.fillStyle = '#ffd27a'; g.fillRect(p.x + R - 4, p.y - R - 5, 2, 12); g.fillStyle = '#c0392b'; g.fillRect(p.x + R - 2, p.y - R - 5, 7, 5); }
    else if (!on) { g.fillStyle = '#6a6480'; g.fillRect(p.x + 10, p.y - 18, 9, 7); g.strokeStyle = '#6a6480'; g.lineWidth = 1.5; g.beginPath(); g.arc(p.x + 14.5, p.y - 18, 3, Math.PI, 0); g.stroke(); }
  }
  // 少女：選んだ部屋の上に立つ（移るときは道を歩く）
  const dx = t.x - mapPos.x, dy = t.y - mapPos.y, d = Math.hypot(dx, dy), walking = d > 1;
  const dir = !walking ? 'down' : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  spr(IMG.girl, walking ? 1 + ((time * 8 | 0) % 4) : 0, ROW[dir], 32, 48, mapPos.x - 16, mapPos.y - 62 + (walking ? 0 : Math.sin(time * 3) * 1));
  if (bird.st !== 'broken' && SAVE && SAVE.bird) spr(IMG.bird, 0, 0, 16, 16, mapPos.x + 2, mapPos.y - 66);
  g.restore();
  mapHUD();
}
function mapHUD() {
  // 左上：体力と遊んだ時間
  let x = 8; for (let k = 0; k < maxHp(); k++) { icon('lamp_on', x, 8); x += 14; }
  const tt = S.playT | 0; digitsC(`${tt / 60 | 0}`, 10, 34, '#9a93b3'); g.fillStyle = '#9a93b3'; g.fillRect(10 + String(tt / 60 | 0).length * 5, 33, 1, 1); g.fillRect(10 + String(tt / 60 | 0).length * 5, 36, 1, 1); digitsC(String(tt % 60).padStart(2, '0'), 13 + String(tt / 60 | 0).length * 5, 34, '#9a93b3');
  if (typeof drawMenuButton === 'function') drawMenuButton();
  // 下：操作
  const y = VH - 24, T = window.TOUCH;
  g.fillStyle = 'rgba(8,8,14,.6)'; g.fillRect(0, y - 6, VW, 30); g.font = '11px sans-serif'; g.fillStyle = '#d8d0e6';
  if (T) { g.fillText('部屋をタップで選ぶ・もう一度タップで入る　　右上のかばんで装備', 14, y + 10); keycap(VW - 84, y, '⌂'); g.fillText('タイトル', VW - 64, y + 11); }
  else { keycap(14, y, '←'); keycap(32, y, '→'); g.fillText('えらぶ', 52, y + 11); keycap(104, y, 'E'); g.fillText('入る', 124, y + 11); keycap(164, y, 'I'); g.fillText('装備・強化', 184, y + 11); keycap(260, y, 'Q'); g.fillText('タイトル', 280, y + 11); }
}
function mapMove(k) {
  const prev = mapSel;
  if (k === 'arrowright' || k === 'd' || k === 'arrowup' || k === 'w') mapSel = Math.min(maxOpen(), mapSel + 1);
  if (k === 'arrowleft' || k === 'a' || k === 'arrowdown' || k === 's') mapSel = Math.max(1, mapSel - 1);
  if (mapSel !== prev) SFX.pick && SFX.pick(); else if (['arrowright', 'arrowup', 'd', 'w'].includes(k)) SFX.clank();
}
function enterStage(n) { if (!unlocked(n) || n > STAGES_NOW) { SFX.clank(); return; } saveNow(); SFX.door && SFX.door(); goto('go=' + n); }
function mapEquip() { S.fromMap = true; openEquip(true); }

// ================= タイトル =================
const TITLE_BTN = () => [{ x: VW / 2 - 100, y: 236, w: 200, h: 32 }, { x: VW / 2 - 100, y: 278, w: 200, h: 32 }];
function drawTitle() {
  const lit = SAVE ? clearedCount() : 0;
  sky(lit / 7 * .6); castle(lit); earth();
  // 少女と鳥：城を見上げる
  spr(IMG.girl, 0, ROW.up, 32, 48, 120, GROUND - 46); if (SAVE && SAVE.bird) spr(IMG.bird, 0, 0, 16, 16, 136, GROUND - 52);
  // 題字
  g.save(); g.textAlign = 'center'; g.font = 'bold 40px serif';
  g.shadowColor = 'rgba(255,200,120,.6)'; g.shadowBlur = 16; g.fillStyle = '#f4e6c4'; g.fillText('夜明けの城', VW / 2, 110); g.restore();
  const B = TITLE_BTN(), hasSave = !!SAVE;
  const labels = [titleConfirm > 0 ? 'もう一度で、記録を消してはじめる' : 'はじめから', 'つづきから'];
  B.forEach((b, i) => {
    const on = i === 0 || hasSave, sel = i === titleSel;
    g.fillStyle = sel ? (i === 0 && titleConfirm > 0 ? 'rgba(160,40,40,.85)' : 'rgba(255,210,122,.25)') : 'rgba(8,8,14,.65)'; g.fillRect(b.x, b.y, b.w, b.h);
    g.strokeStyle = sel ? '#ffd27a' : '#4a4460'; g.lineWidth = sel ? 2 : 1; g.strokeRect(b.x + .5, b.y + .5, b.w - 1, b.h - 1);
    g.fillStyle = on ? '#f4e6c4' : '#4a4460'; g.font = (i === 0 && titleConfirm > 0 ? '12px' : '15px') + ' sans-serif'; g.textAlign = 'center'; g.fillText(labels[i], b.x + b.w / 2, b.y + 21); g.textAlign = 'start';
    if (i === 1 && hasSave) for (let n = 1; n <= STAGES_NOW; n++) { g.fillStyle = cleared(n) ? '#ffd27a' : '#3a3450'; g.fillRect(b.x + b.w + 8 + (n - 1) * 9, b.y + 13, 6, 6); }
  });
  if (!window.TOUCH) { g.font = '11px sans-serif'; g.fillStyle = '#8a84a0'; keycap(VW / 2 - 70, 328, '↑'); keycap(VW / 2 - 52, 328, '↓'); g.fillText('えらぶ', VW / 2 - 32, 339); keycap(VW / 2 + 14, 328, 'E'); g.fillText('決める', VW / 2 + 34, 339); }
}
function titlePick(i) {
  if (i === 1) { if (!SAVE) { SFX.clank(); return; } applySave(SAVE); openMap(SAVE.last); SFX.pick && SFX.pick(); return; }
  if (SAVE && titleConfirm <= 0) { titleConfirm = 4; SFX.alert && SFX.alert(); return; }
  wipeSave(); goto('new');
}

// ================= 入力 =================
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (mode === 'title' || mode === 'map') e.stopImmediatePropagation();
  if (mode === 'title') {
    if (['arrowup', 'arrowdown', 'w', 's'].includes(k)) { e.preventDefault(); const n = k === 'arrowup' || k === 'w' ? 0 : 1; if (n !== titleSel) { titleSel = n; titleConfirm = 0; SFX.pick && SFX.pick(); } }
    if (['e', 'enter', ' ', 'z'].includes(k)) { e.preventDefault(); titlePick(titleSel); }
    return;
  }
  if (mode === 'map') {
    if (k.startsWith('arrow') || k === ' ' || k === 'tab') e.preventDefault();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'].includes(k)) mapMove(k);
    else if (['e', 'enter', ' ', 'z'].includes(k)) enterStage(mapSel);
    else if (k === 'i' || k === 'tab') setTimeout(mapEquip, 0);
    else if (k === 'q' || k === 'escape') { saveNow(); mode = 'title'; titleSel = 1; titleConfirm = 0; }
  }
}, true);
cv.addEventListener('pointerdown', e => {
  if (mode !== 'title' && mode !== 'map') return;
  const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * VW, py = (e.clientY - r.top) / r.height * VH;
  if (mode === 'title') { TITLE_BTN().forEach((b, i) => { if (px >= b.x && px < b.x + b.w && py >= b.y && py < b.y + b.h) { if (i !== titleSel) titleConfirm = 0; titleSel = i; titlePick(i); } }); return; }
  const mb = typeof MENU_BTN !== 'undefined' ? MENU_BTN : null;
  if (mb && px >= mb.x && px < mb.x + mb.w && py >= mb.y && py < mb.y + mb.h) { mapEquip(); return; }
  if (window.TOUCH && px > VW - 90 && py > VH - 30) { saveNow(); mode = 'title'; titleSel = 1; return; }
  for (let n = 1; n <= STAGES_NOW; n++) { const p = NODES[n]; if (Math.hypot(px - p.x, py + (mcam || 0) - p.y) < 26) { if (n === mapSel && mapPos && Math.hypot(mapPos.x - p.x, mapPos.y - p.y) < 2) enterStage(n); else if (unlocked(n)) { mapSel = n; SFX.pick && SFX.pick(); } else SFX.clank(); return; } }
});

// ================= 毎フレーム =================
const _update = update;
update = function (dt) {
  if (mode === 'title' || mode === 'map') {
    time += dt; fade = Math.max(0, fade - dt * 1.5); titleConfirm = Math.max(0, titleConfirm - dt);
    if (mode === 'map' && mapPos) { const t = NODES[mapSel], dx = t.x - mapPos.x, dy = t.y - mapPos.y, sp = 260 * dt;
      // 縦→横の順ではなく、道の形（横→縦）に沿って歩く
      if (Math.abs(dy) > .5 && Math.abs(dx) <= .5) mapPos.y += Math.sign(dy) * Math.min(sp, Math.abs(dy));
      else if (Math.abs(dx) > .5) { const goingUp = dy < 0; if (goingUp) mapPos.x += Math.sign(dx) * Math.min(sp, Math.abs(dx)); else if (Math.abs(dy) > .5) mapPos.y += Math.sign(dy) * Math.min(sp, Math.abs(dy)); else mapPos.x += Math.sign(dx) * Math.min(sp, Math.abs(dx)); }
      else { mapPos.x = t.x; mapPos.y = t.y; } }
    return;
  }
  if (mode === 'end' && !endSaved && SAVE) { endSaved = true; const d = snapshot(); d.cleared[STAGE] = 1; writeSave(d); }
  return _update(dt);
};
const _draw = draw;
draw = function () {
  if (mode === 'title' || mode === 'map' || (mode === 'craft' && S.fromMap)) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#05050a'; g.fillRect(0, 0, VW, VH);
    if (mode === 'title') drawTitle(); else drawMapScene();
    if (mode === 'craft') drawCraft();
    if (fade > 0) { g.fillStyle = `rgba(4,4,8,${fade})`; g.fillRect(0, 0, VW, VH); }
    ctx.drawImage(buf, 0, 0, cv.width, cv.height); return;
  }
  _draw();
};

// ================= 面の途中で地図へ戻る（装備画面の上の「地図」ボタン、2回押しで確定） =================
const MAPBTN = { x: VW - 134, y: 3, w: 76, h: 20 };
let leaveAsk = 0;
const canLeave = () => mode === 'craft' && !S.fromMap && !!SAVE;
function askLeave() {
  if (!canLeave()) return;
  if (leaveAsk > 0) { leaveAsk = 0; saveNow(); SFX.door && SFX.door(); mode = 'leaving'; fade = 1; goto('map=' + STAGE); return; }
  leaveAsk = 4; SFX.alert && SFX.alert();
}
const _drawCraft = drawCraft;
drawCraft = function () {
  _drawCraft();
  if (!canLeave()) { leaveAsk = 0; return; }
  const b = MAPBTN, ask = leaveAsk > 0;
  g.fillStyle = ask ? 'rgba(160,40,40,.9)' : '#2a2230'; g.fillRect(b.x, b.y, b.w, b.h);
  g.strokeStyle = ask ? '#ff9a8a' : '#a8752e'; g.lineWidth = 1; g.strokeRect(b.x + .5, b.y + .5, b.w - 1, b.h - 1);
  // 小さなお城の印
  g.fillStyle = '#efe6d2'; g.fillRect(b.x + 5, b.y + 9, 14, 7); g.fillRect(b.x + 5, b.y + 6, 3, 3); g.fillRect(b.x + 10, b.y + 4, 4, 5); g.fillRect(b.x + 16, b.y + 6, 3, 3); g.fillStyle = '#2a2230'; g.fillRect(b.x + 11, b.y + 12, 2, 4);
  g.fillStyle = '#efe6d2'; g.font = '11px sans-serif'; g.fillText('地図へ', b.x + 23, b.y + 14);
  if (!window.TOUCH) keycap(b.x + b.w - 18, b.y + 2, 'M');
  if (ask) {
    const w = 360, h = 52, x = (VW - w) / 2, y = VH / 2 - h / 2;
    g.fillStyle = 'rgba(10,6,10,.92)'; g.fillRect(x, y, w, h); g.strokeStyle = '#ff9a8a'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
    g.textAlign = 'center'; g.fillStyle = '#ffe2da'; g.font = '13px sans-serif';
    g.fillText(window.TOUCH ? 'もう一度「地図へ」を押すと、地図に戻ります' : 'もう一度 M（「地図へ」）で、地図に戻ります', VW / 2, y + 21);
    g.fillStyle = '#c8b8c0'; g.font = '11px sans-serif'; g.fillText('この面は最初からになります（持ち物と強化は残ります）', VW / 2, y + 40); g.textAlign = 'start';
  }
};
addEventListener('keydown', e => { if (mode !== 'craft') return; const k = e.key.toLowerCase(); if (k === 'm') askLeave(); else if (leaveAsk > 0 && !['shift', 'control', 'alt', 'meta'].includes(k)) leaveAsk = 0; });
cv.addEventListener('pointerdown', e => {
  if (!canLeave()) return;
  const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * VW, py = (e.clientY - r.top) / r.height * VH, b = MAPBTN;
  if (px >= b.x && px < b.x + b.w && py >= b.y && py < b.y + b.h) askLeave(); else leaveAsk = 0;
});
const _update2 = update;
update = function (dt) { if (leaveAsk > 0) leaveAsk = Math.max(0, leaveAsk - dt); if (mode === 'leaving') { fade = 1; return; } return _update2(dt); };

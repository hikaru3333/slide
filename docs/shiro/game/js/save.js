// 夜明けの城 — タイトル・城の地図（ステージ選択）・セーブ
// セーブはブラウザの localStorage に1つだけ。面に入るときと面から出るときは、ページを読み直して
// まっさらな状態から始める（前の面の仕掛けや敵が残らないように）。
'use strict';
const SAVE_KEY = 'yoake-no-shiro-save-v1';
const STAGES_NOW = 30; // 遊べる面の数（面を増やしたらここを上げる）
let SAVE = null;      // 読み込んだセーブ（無ければ null）

// セーブは3枠。1枠目は前の版と同じ場所（前の版の記録がそのまま1枠目になる）。いま遊んでいる枠の番号も覚えておく
const SLOTS_N = 3, SLOT_KEY = 'yoake-no-shiro-slot';
const slotKey = n => n === 1 ? SAVE_KEY : SAVE_KEY + '-' + n;
let SLOT = 1; try { SLOT = Math.min(SLOTS_N, Math.max(1, +localStorage.getItem(SLOT_KEY) || 1)); } catch (e) { }
function setSlot(n) { SLOT = n; try { localStorage.setItem(SLOT_KEY, String(n)); } catch (e) { } }
function readSlot(n) { try { const s = localStorage.getItem(slotKey(n)); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function readSave() { return readSlot(SLOT); }
function writeSave(d) { SAVE = d; try { localStorage.setItem(slotKey(SLOT), JSON.stringify(d)); } catch (e) { } }
function wipeSave() { SAVE = null; try { localStorage.removeItem(slotKey(SLOT)); } catch (e) { } }
function wipeSlot(n) { try { localStorage.removeItem(slotKey(n)); } catch (e) { } if (n === SLOT) SAVE = null; }
let SLOTSV = [];  // タイトルに並べる各枠の中身
const loadSlots = () => { SLOTSV = []; for (let n = 1; n <= SLOTS_N; n++) SLOTSV.push(readSlot(n)); };

// 今の持ち物・成長をセーブに書く（面の途中の仕掛けは書かない）
function snapshot() {
  const d = SAVE || { v: 1, cleared: {}, last: 1 };
  d.inv = JSON.parse(JSON.stringify(S.inv)); d.eq = { ...S.eq }; d.grow = { ...S.grow };
  d.mats = { ...S.mats }; d.gears = S.gears; d.playT = S.playT; d.seen = { ...S.seen }; d.known = { ...S.known }; delete d.famLv; d.kills = { ...(S.kills || {}) }; d.dex = { ...(S.dex || {}) };
  d.bird = d.bird || bird.st !== 'broken'; d.t = Date.now();
  return d;
}
function saveNow() { if (!SAVE || mode === 'title') return; writeSave(snapshot()); }
function applySave(d) {
  // 古い版のセーブでも読めるように：今の版に無い武器・カードは捨て、装備の番号を付け直す
  if (d.inv) {
    const old = d.inv.w || [], keep = old.filter(w => w && typeof WEAPONS !== 'undefined' && WEAPONS[w.id]);
    const remap = i => { const w = old[i]; const j = keep.indexOf(w); return j; };
    if (keep.length) S.inv.w = keep.map(w => ({ ...w, ench: (w.ench || [null, null]).map(c => c && typeof c === 'object' && CARD_T.includes(c.t) ? c : null), bonus: (w.bonus || []).filter(c => c && typeof c === 'object' && CARD_T.includes(c.t)) }));
    S.inv.cards = (d.inv.cards || []).filter(c => c && typeof c === 'object' && CARD_T.includes(c.t));
    const okC = c => c && typeof c === 'object' && CARD_T.includes(c.t);
    // 使い魔：前の版（種類の名前だけ）の記録は、強化の段をそのまま引き継いで一匹ずつの形に直す
    S.inv.fams = (d.inv.fams || []).map(f => typeof f === 'string' ? (FAMDEF[f] ? newFam(f, { lv: (d.famLv && d.famLv[f]) || 0 }) : null) : f && FAMDEF[f.t] ? { ...f, lv: f.lv || 0, ench: [0, 1].map(k => f.ench && okC(f.ench[k]) ? f.ench[k] : null), bonus: (f.bonus || []).filter(okC) } : null).filter(Boolean);
    S.inv.favC = { ...(d.inv.favC || {}) };
    if (d.eq) { for (const k of ['melee', 'right', 'left']) if (typeof d.eq[k] === 'number' && d.eq[k] >= 0) d.eq[k] = remap(d.eq[k]); if (!(d.eq.melee >= 0)) d.eq.melee = 0; }
  }
  if (d.eq) Object.assign(S.eq, d.eq); if (d.grow) Object.assign(S.grow, d.grow); if (d.mats) Object.assign(S.mats, d.mats);
  S.dex = { ...(d.dex || {}) };
  // 倒した数の記録が無い古い記録では、クリア済みの面のボスと中ボスは倒したことにする
  S.kills = d.kills ? { ...d.kills } : {}; if (!d.kills) { const K = { 1: ['boss', 'hound'], 2: ['pboss', 'crab'], 3: ['tboss', 'knight'], 4: ['colossus', 'sawbot'], 5: ['driller', 'drillmole'], 6: ['frostworks', 'yeti'], 7: ['priest', 'graveknight'], 8: ['brewer', 'barrelgolem'], 9: ['winch'], 10: ['marionette', 'pierrot'], 11: ['chef', 'cauldron'], 12: ['washer', 'tub'], 13: ['owl', 'tome'], 14: ['gardener', 'vineflower'], 15: ['vaultlord', 'mimic'], 16: ['mirrorwitch', 'mirrorling'], 17: ['ballerina', 'dancer'], 18: ['warmachine', 'pikeman'], 19: ['protoking', 'chimera'], 20: ['tinkerer', 'chimera'] }; for (const st in (d.cleared || {})) for (const k of (K[st] || [])) S.kills[k] = 1; }
  S.gears = d.gears || 0; S.playT = d.playT || 0; Object.assign(S.seen, d.seen || {}); Object.assign(S.known, d.known || {});
  girl.maxHp = maxHp(); girl.hp = girl.maxHp;
  if (d.bird || (d.cleared && d.cleared[1])) { S.gearInDrain = false; girl.hasGear = false; bird.st = 'shoulder'; }
}
window.moveKnown = () => !!(SAVE && SAVE.cleared && SAVE.cleared[1]);
const cleared = n => !!(SAVE && SAVE.cleared && SAVE.cleared[n]);
// 開いている部屋：1面と、クリアした面のすぐ次まで。先の面をクリアしていれば、途中の面（とばした面）も開いている
// 裏の面（7.5・8.5・17.5・18.5・26.5）は、隠し階段を見つけたとき（SAVE.open）か、手前の裏の面をクリアしたときに開く
const BRANCH = { 7.5: [4, 8.5], 8.5: [7.5, 10], 17.5: [14, 18.5], 18.5: [17.5, 20], 26.5: [23, 27] }; // 番号: [手前, 先]
const ALL_ST = Array.from({ length: STAGES_NOW }, (_, i) => i + 1).concat(Object.keys(BRANCH).map(Number));
const EDGES = Array.from({ length: 29 }, (_, i) => [i + 1, i + 2]).concat([[4, 7.5], [7.5, 8.5], [8.5, 10], [14, 17.5], [17.5, 18.5], [18.5, 20], [23, 26.5], [26.5, 27]]);
const nextTo = n => EDGES.filter(e => e.includes(n)).map(e => e[0] === n ? e[1] : e[0]);
const unlocked = n => { if (n === 1) return true; const B = BRANCH[n]; if (B) return !!(SAVE && SAVE.open && SAVE.open[n]) || cleared(n) || (B[0] % 1 > 0 && cleared(B[0])); if ((n === 10 && cleared(8.5)) || (n === 20 && cleared(18.5)) || (n === 27 && cleared(26.5))) return true; for (let k = n - 1; k <= STAGES_NOW; k++) if (cleared(k)) return true; return false; };
const clearedCount = () => { let c = 0; for (let n = 1; n <= STAGES_NOW; n++) if (cleared(n)) c++; return c; };

// ページを読み直して、次の場面へ（#go=面 / #map=面 / #new）
function goto(hash) { try { location.hash = hash; } catch (e) { } location.reload(); }

// ================= 起動 =================
let mapSel = 1, mapPos = null, titleSel = 0, titleConfirm = 0, titleDel = -1, endSaved = false;
window.boot = function () {
  SAVE = readSave();
  let h = ''; try { h = location.hash.slice(1); if (h) history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
  const [k, v] = h.split('='), n = +v || 1;
  if (k === 'new') { writeSave({ v: 1, cleared: {}, last: 1 }); mode = 'intro'; fade = 1; return; }
  if (k === 'go' && SAVE && !(ALL_ST.includes(n) && unlocked(n))) { applySave(SAVE); openMap(); return; } // まだ開いていない面へは入れない
  if (k === 'go' && SAVE) {
    applySave(SAVE); SAVE.last = n; writeSave(SAVE);
    if (n > 1 && window['startStage' + n]) window['startStage' + n](); else { mode = 'intro'; fade = 1; }
    girl.maxHp = maxHp(); girl.hp = girl.maxHp;
    return;
  }
  if (k === 'map' && SAVE) { applySave(SAVE); openMap(n); return; }
  toTitle(); fade = 1;
};
function toTitle() { mode = 'title'; loadSlots(); titleSel = SLOT - 1; titleConfirm = 0; titleDel = -1; }
function openMap(n) { mapLook = 0; mode = 'map'; fade = 1; mapSel = [n, SAVE && SAVE.last, maxOpen()].find(k => k && ALL_ST.includes(k) && unlocked(k)) || 1; mapPos = null; }
const maxOpen = () => { let m = 1; for (let n = 1; n <= STAGES_NOW; n++) if (unlocked(n)) m = n; return m; };

// 面をクリアした（game.js から呼ばれる）
window.stageClear = function () {
  if (!SAVE) { location.reload(); return; }
  const d = snapshot(); d.cleared[STAGE] = 1; d.last = Math.min(STAGES_NOW, STAGE + 1);
  if (S.exitTo) { d.open = d.open || {}; d.open[S.exitTo] = 1; d.last = S.exitTo; d.openNew = S.exitTo; } else if (BRANCH[STAGE]) d.last = BRANCH[STAGE][1];
  writeSave(d);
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
// 城の地図そのもの（絵・道・部屋の位置）は mapart.js
const GROUND = 222; // タイトル画面の地面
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
  else if (room === 'ice') { g.fillStyle = '#9fd8ec'; g.beginPath(); g.moveTo(x - 9, y - 6); g.lineTo(x - 4, y + 9); g.lineTo(x + 1, y - 6); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x + 1, y - 6); g.lineTo(x + 5, y + 6); g.lineTo(x + 9, y - 6); g.closePath(); g.fill(); g.fillStyle = '#e8fbff'; g.fillRect(x - 10, y - 8, 20, 3); }
  else if (room === 'crypt') { g.fillStyle = '#6a6080'; g.fillRect(x - 3, y - 2, 6, 10); g.fillRect(x - 9, y - 4, 18, 4); g.fillStyle = '#ffa44d'; g.beginPath(); g.moveTo(x - 4, y - 4); g.quadraticCurveTo(x, y - 14 - Math.sin(time * 8) * 2, x + 4, y - 4); g.fill(); }
  else if (room === 'cellar') { g.fillStyle = '#7a4a28'; g.beginPath(); g.ellipse(x, y, 9, 10, 0, 0, 7); g.fill(); g.fillStyle = '#3a2a1a'; g.fillRect(x - 9, y - 5, 18, 2); g.fillRect(x - 9, y + 3, 18, 2); g.fillStyle = 'rgba(170,210,90,.7)'; g.beginPath(); g.ellipse(x + 6, y - 8, 6, 4, 0, 0, 7); g.fill(); }
  else if (room === 'lift') { g.strokeStyle = '#8a8a9a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x, y - 4); g.stroke(); g.fillStyle = '#5a5a66'; g.fillRect(x - 9, y - 4, 18, 12); g.fillStyle = '#ffd27a'; g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x - 4, y + 3); g.lineTo(x + 4, y + 3); g.closePath(); g.fill(); }
  else if (room === 'theater') { g.fillStyle = '#9a2a3a'; g.fillRect(x - 10, y - 9, 6, 18); g.fillRect(x + 4, y - 9, 6, 18); g.fillStyle = '#efe6d2'; g.beginPath(); g.arc(x, y - 1, 4, 0, 7); g.fill(); g.strokeStyle = 'rgba(240,240,255,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(x, y - 12); g.stroke(); }
  else { g.fillStyle = '#6a6480'; g.font = 'bold 16px serif'; g.textAlign = 'center'; g.fillText('?', x, y + 6); g.textAlign = 'start'; }
  g.restore();
}
function mapHUD() {
  // 左上：体力と遊んだ時間
  drawLamps(maxHp(), maxHp(), 8, 8);
  const tt = S.playT | 0, ty = maxHp() > 12 && maxHp() <= 24 ? 11 : 0; digitsC(`${tt / 60 | 0}`, 10, 34 + ty, '#9a93b3'); g.fillStyle = '#9a93b3'; g.fillRect(10 + String(tt / 60 | 0).length * 5, 33 + ty, 1, 1); g.fillRect(10 + String(tt / 60 | 0).length * 5, 36 + ty, 1, 1); digitsC(String(tt % 60).padStart(2, '0'), 13 + String(tt / 60 | 0).length * 5, 34 + ty, '#9a93b3');
  if (typeof drawMenuButton === 'function') drawMenuButton();
  // 下：操作
  const y = VH - 24, T = window.TOUCH;
  g.fillStyle = 'rgba(8,8,14,.6)'; g.fillRect(0, y - 6, VW, 30); g.font = '11px sans-serif'; g.fillStyle = '#d8d0e6';
  const TXT = (t, x, y2) => { g.font = '11px sans-serif'; g.textAlign = 'start'; g.fillStyle = '#e4dcf0'; g.fillText(t, x, y2); };
  if (T) { TXT('指を滑らせた向きの部屋へ・タップで選ぶ・もう一度タップで入る', 14, y + 10); keycap(VW - 84, y, '⌂'); TXT('タイトル', VW - 64, y + 11); }
  else { keycap(14, y, '↕'); keycap(32, y, '↔'); TXT('えらぶ', 52, y + 11); keycap(104, y, 'E'); TXT('入る', 124, y + 11); keycap(164, y, 'I'); TXT('装備・強化', 184, y + 11); keycap(260, y, 'Q'); TXT('タイトル', 280, y + 11); }
}
// 押した向き（スマホは指を滑らせた向き）に道が伸びている、となりの部屋（一つ前か一つ先）へだけ進む
function mapDir(dx, dy) {
  // 隣の部屋ひとつずつに、上下左右を重ならないように割り当てる（部屋の向き＋道の出だしの向きの合計が一番よい組み合わせ）
  const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], cur = NODES[mapSel], N = nextTo(mapSel).filter(n => n <= STAGES_NOW && unlocked(n)), cosTo = (vx, vy, d) => (vx * d[0] + vy * d[1]) / (Math.hypot(vx, vy) || 1);
  const sc = N.map(n => { const p = routePts(mapSel, n); return D4.map(d => cosTo(NODES[n].x - cur.x, NODES[n].y - cur.y, d) + .5 * cosTo(p[1][0] - cur.x, p[1][1] - cur.y, d)); });
  { const K = window.MAPKEY && MAPKEY[mapSel]; if (K) N.forEach((n, i) => { if (K[n]) D4.forEach((d, k) => { sc[i][k] += d[0] === K[n][0] && d[1] === K[n][1] ? 3 : -3; }); }); }
  let bs = -99, asg = []; const go = (i, used, sum, L) => { if (i === N.length) { if (sum > bs) { bs = sum; asg = L; } return; } for (let k = 0; k < 4; k++) if (!used.includes(k)) go(i + 1, [...used, k], sum + sc[i][k], [...L, k]); }; go(0, [], 0, []);
  const w = D4.map(d => dx * d[0] + dy * d[1]), k = w.indexOf(Math.max(...w)); let best = N[asg.indexOf(k)] || 0;
  if (!best) { let q = .55; N.forEach((n, i) => { if (sc[i][k] > q) { q = sc[i][k]; best = n; } }); }
  // 上に道がなければ、先のほうを見上げる（下で戻る）
  const lk = mapLook; if (dy > Math.abs(dx) && mapLook > 0) { mapLook = Math.max(0, mapLook - 150); SFX.pick && SFX.pick(); return; }
  if (!best && dy < 0 && -dy > Math.abs(dx) && mapSel >= 20 && mcam > MAP_TOP + 4) { mapLook = Math.min(1100, lk + 150); SFX.pick && SFX.pick(); return; }
  if (best) { mapSel = best; mapLook = 0; SFX.pick && SFX.pick(); } else SFX.clank();
}
function mapMove(k) {
  const D = { arrowright: [1, 0], d: [1, 0], arrowleft: [-1, 0], a: [-1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] }[k];
  if (D) mapDir(D[0], D[1]);
}
function enterStage(n) { if (!unlocked(n) || !ALL_ST.includes(n)) { SFX.clank(); return; } saveNow(); SFX.door && SFX.door(); goto('go=' + n); }
function mapEquip() { S.fromMap = true; openEquip(true); }

// ================= タイトル =================
const TITLE_BTN = () => [0, 1, 2].map(i => ({ x: VW / 2 - 170, y: 196 + i * 46, w: 300, h: 40 }));
const TITLE_DEL = () => TITLE_BTN().map(b => ({ x: b.x + b.w + 6, y: b.y + 8, w: 34, h: 24 }));
const fmtT = s => { s = s | 0; const h = s / 3600 | 0, m = (s % 3600) / 60 | 0; return h ? h + '時間' + m + '分' : m + '分'; };
const clearedOf = d => { let c = 0; if (d && d.cleared) for (let n = 1; n <= STAGES_NOW; n++) if (d.cleared[n]) c++; return c; };
function drawTitle() {
  const D = SLOTSV[titleSel], lit = clearedOf(D);
  sky(lit / 7 * .6); castle(lit); earth();
  spr(IMG.girl, 0, ROW.up, 32, 48, 120, GROUND - 46); if (D && D.bird) spr(IMG.bird, 0, 0, 16, 16, 136, GROUND - 52);
  g.save(); g.textAlign = 'center'; g.font = 'bold 40px serif';
  g.shadowColor = 'rgba(255,200,120,.6)'; g.shadowBlur = 16; g.fillStyle = '#f4e6c4'; g.fillText('夜明けの城', VW / 2, 100); g.restore();
  const B = TITLE_BTN(), X = TITLE_DEL();
  B.forEach((b, i) => {
    const d = SLOTSV[i], sel = i === titleSel, del = titleDel === i && titleConfirm > 0;
    g.fillStyle = del ? 'rgba(160,40,40,.85)' : sel ? 'rgba(255,210,122,.25)' : 'rgba(8,8,14,.7)'; g.fillRect(b.x, b.y, b.w, b.h);
    g.strokeStyle = sel ? '#ffd27a' : '#4a4460'; g.lineWidth = sel ? 2 : 1; g.strokeRect(b.x + .5, b.y + .5, b.w - 1, b.h - 1);
    g.textAlign = 'start'; g.font = 'bold 13px sans-serif'; g.fillStyle = '#ffd27a'; g.fillText('記録' + (i + 1), b.x + 10, b.y + 17);
    g.font = '13px sans-serif'; g.fillStyle = '#f4e6c4';
    if (del) { g.fillText('もう一度で、この記録を消す', b.x + 64, b.y + 25); }
    else if (!d) { g.fillStyle = '#a49cb8'; g.fillText('空き ― はじめから', b.x + 64, b.y + 25); }
    else { g.fillText(clearedOf(d) + '面クリア　' + fmtT(d.playT || 0), b.x + 64, b.y + 17);
      for (let n = 1; n <= STAGES_NOW; n++) { g.fillStyle = d.cleared && d.cleared[n] ? '#ffd27a' : '#3a3450'; g.fillRect(b.x + 64 + (n - 1) * 6, b.y + 25, 5, 6); /* 30面ぶんが、裏の面の印と重ならない幅 */ }
      for (const [i, n] of Object.keys(BRANCH).map(Number).sort((a, b) => a - b).entries()) if (d.open && Object.keys(d.open).length || d.cleared && d.cleared[n]) { const X = b.x + 64 + 184 + i * 9, Y = b.y + 28; g.fillStyle = d.cleared && d.cleared[n] ? '#9fd8ff' : '#33425e'; g.beginPath(); g.moveTo(X, Y - 4); g.lineTo(X + 4, Y); g.lineTo(X, Y + 4); g.lineTo(X - 4, Y); g.fill(); }
      if (d.t) { const dt = new Date(d.t); g.font = '10px sans-serif'; g.fillStyle = '#8a84a0'; g.textAlign = 'end'; g.fillText((dt.getMonth() + 1) + '/' + dt.getDate() + ' ' + dt.getHours() + ':' + String(dt.getMinutes()).padStart(2, '0'), b.x + b.w - 8, b.y + 15); g.textAlign = 'start'; } }
    if (d) { const x = X[i]; g.fillStyle = del ? 'rgba(160,40,40,.85)' : 'rgba(8,8,14,.7)'; g.fillRect(x.x, x.y, x.w, x.h); g.strokeStyle = '#6a4a50'; g.lineWidth = 1; g.strokeRect(x.x + .5, x.y + .5, x.w - 1, x.h - 1); g.fillStyle = '#e0a0a0'; g.font = '11px sans-serif'; g.textAlign = 'center'; g.fillText('消す', x.x + x.w / 2, x.y + 16); g.textAlign = 'start'; }
  });
  if (!window.TOUCH) { g.font = '11px sans-serif'; g.fillStyle = '#8a84a0'; const y = 340; g.fillStyle = 'rgba(8,8,14,.55)'; g.fillRect(VW / 2 - 175, y - 4, 350, 24); g.fillStyle = '#c8c0dc'; keycap(VW / 2 - 165, y, '↑'); keycap(VW / 2 - 147, y, '↓'); g.fillStyle = '#c8c0dc'; g.font = '11px sans-serif'; g.fillText('えらぶ', VW / 2 - 127, y + 11); keycap(VW / 2 - 70, y, 'E'); g.fillStyle = '#c8c0dc'; g.font = '11px sans-serif'; g.fillText('はじめる・つづける', VW / 2 - 50, y + 11); keycap(VW / 2 + 85, y, 'X'); g.fillStyle = '#c8c0dc'; g.font = '11px sans-serif'; g.fillText('記録を消す', VW / 2 + 105, y + 11); }
}
function titlePick(i) {
  titleDel = -1; titleConfirm = 0; setSlot(i + 1); SAVE = readSlot(i + 1);
  if (SAVE) { applySave(SAVE); openMap(SAVE.last); SFX.pick && SFX.pick(); return; }
  goto('new');
}
function titleErase(i) {
  if (!SLOTSV[i]) { SFX.clank(); return; }
  if (titleDel !== i || titleConfirm <= 0) { titleDel = i; titleConfirm = 4; SFX.alert && SFX.alert(); return; }
  wipeSlot(i + 1); loadSlots(); titleDel = -1; titleConfirm = 0; SFX.clank();
}

// ================= 入力 =================
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (mode === 'title' || mode === 'map') e.stopImmediatePropagation();
  if (mode === 'title') {
    if (['arrowup', 'arrowdown', 'w', 's'].includes(k)) { e.preventDefault(); const n = (titleSel + (k === 'arrowup' || k === 'w' ? SLOTS_N - 1 : 1)) % SLOTS_N; titleSel = n; titleConfirm = 0; titleDel = -1; SFX.pick && SFX.pick(); }
    if (['e', 'enter', ' ', 'z'].includes(k)) { e.preventDefault(); titlePick(titleSel); }
    if (['x', 'delete', 'backspace'].includes(k)) { e.preventDefault(); titleErase(titleSel); }
    return;
  }
  if (mode === 'map') {
    if (k.startsWith('arrow') || k === ' ' || k === 'tab') e.preventDefault();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd'].includes(k)) mapMove(k);
    else if (['e', 'enter', ' ', 'z'].includes(k)) enterStage(mapSel);
    else if ((k === 'p' || k === 'h') && !e.repeat) openHint(mapSel, 'map'); // 攻略ヒント（hint.js）
    else if (k === 'i' || k === 'tab') setTimeout(mapEquip, 0);
    else if (k === 'q' || k === 'escape') { saveNow(); toTitle(); }
  }
}, true);
cv.addEventListener('pointerdown', e => {
  if (mode !== 'title' && mode !== 'map') return;
  const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * VW, py = (e.clientY - r.top) / r.height * VH;
  if (mode === 'title') { const inB = b => px >= b.x && px < b.x + b.w && py >= b.y && py < b.y + b.h; TITLE_DEL().forEach((b, i) => { if (SLOTSV[i] && inB(b)) { titleSel = i; titleErase(i); } }); TITLE_BTN().forEach((b, i) => { if (inB(b)) { titleSel = i; titlePick(i); } }); return; }
  const mb = typeof MENU_BTN !== 'undefined' ? MENU_BTN : null;
  if (mb && px >= mb.x && px < mb.x + mb.w && py >= mb.y && py < mb.y + mb.h) { mapEquip(); return; }
  if (window.TOUCH && px > VW - 90 && py > VH - 30) { saveNow(); toTitle(); return; }
  if (mode === 'map') { mapTouch = { px, py }; return; }
  for (const n of ALL_ST) { const p = NODES[n]; if (BRANCH[n] && !unlocked(n)) continue; if (Math.hypot(px - p.x, py + (mcam || 0) - p.y) < 26) { if (n === mapSel && mapPos && Math.hypot(mapPos.x - p.x, mapPos.y - p.y) < 2) enterStage(n); else if (unlocked(n)) { mapSel = n; SFX.pick && SFX.pick(); } else SFX.clank(); return; } }
});
// 地図：指を滑らせたらその向きの部屋へ。滑らせずに離したら、触れた部屋を選ぶ（選んでいる部屋なら入る）
let mapTouch = null;
cv.addEventListener('pointerup', e => {
  if (mode !== 'map' || !mapTouch) return; const t = mapTouch; mapTouch = null;
  const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * VW, py = (e.clientY - r.top) / r.height * VH, mx = px - t.px, my = py - t.py;
  if (Math.hypot(mx, my) > 24) { mapDir(mx, my); return; }
  for (const n of ALL_ST) { const p = NODES[n]; if (BRANCH[n] && !unlocked(n)) continue; if (Math.hypot(t.px - p.x, t.py + (mcam || 0) - p.y) < 26) { if (n === mapSel && mapPos && Math.hypot(mapPos.x - p.x, mapPos.y - p.y) < 2) enterStage(n); else if (unlocked(n)) { mapSel = n; SFX.pick && SFX.pick(); } else SFX.clank(); return; } }
});

// ================= 毎フレーム =================
const _update = update;
update = function (dt) {
  if (mode === 'title' || mode === 'map') {
    time += dt; fade = Math.max(0, fade - dt * 1.5); titleConfirm = Math.max(0, titleConfirm - dt);
    if (mode === 'map') mapWalk(dt);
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

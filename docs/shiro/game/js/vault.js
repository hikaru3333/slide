// 夜明けの城 — 落とし物の重なりをなくす／15面の隠し宝箱と隠し武器庫／まとめて捨てる
'use strict';
// ---- 一体の敵からは、同じ武器・カード・使い魔は二つ落ちない（重なったら引き直す） ----
let DROPSET = null; const MATLUCK = new Set(['gear', 'nail', 'wood', 'powder']);
{ const f0 = defeat; defeat = function (n) { const was = DROPSET; DROPSET = new Set(); try { return f0(n); } finally { DROPSET = was; } };
  const d0 = drop; drop = function (kind, x, y, n) {
    if (DROPSET && /^[wcf]:/.test(kind)) { let k = kind; for (let q = 0; q < 12 && DROPSET.has(k); q++) k = kind[0] === 'w' ? rollWeapon() : kind[0] === 'c' ? rollCard() : kind; if (DROPSET.has(k)) return; DROPSET.add(k); kind = k; }
    // 幸運：敵が必ず落とす小物は、数が倍率どおりに増える（床に置く粒は増やさず、一粒あたりの数で。端数は確率で）
    if (DROPSET && MATLUCK.has(kind)) { const m = luckMul(); if (m > 1) { const v = (n || 1) * m; n = Math.floor(v) + (Math.random() < v % 1 ? 1 : 0); } }
    return d0(kind, x, y, n); }; }

// ================= 15面「宝物庫」：隠し宝箱（二部屋）と隠し武器庫 =================
// まわりより、ほんの少し金色がかった壁。その前で壁に向いて三回たたく（弾でもよい）か、爆発で崩れる。
// 中身は、入るたびに必ず出る：宝箱は、ボスが落とす一番上の Lv のカード二枚ずつ。武器庫は、その面で一番上より一つ上の段階の武器が三つ
//   door：崩れる壁　dir：壁を向く向き　room：部屋（上の一段が壁）　way：部屋へつなぐ床
const HOARD15 = [
  { door: [8, 18], dir: 'up', room: [4, 10, 12, 15], way: [[8, 17], [8, 16]], box: [[8, 12]] },
  { door: [25, 38], dir: 'left', room: [14, 34, 22, 41], way: [[24, 38], [23, 38]], box: [[18, 37]], mimic: [[15, 40], [21, 40]] },
  { door: [62, 13], dir: 'right', room: [65, 7, 79, 17], way: [[63, 13], [64, 13]], arms: [[68, 11], [72, 11], [76, 11]] },
];
let VR = [];
const vaultReset = () => { VR = HOARD15.map(() => ({ open: false, hits: 0, hitT: 0, got: [], lid: [], arms: null })); };
vaultReset();
function vaultCarve(i) {
  const V = HOARD15[i], [x0, y0, x1, y1] = V.room; room(MAP, x0, y0, x1, y1); for (const x of [x0 + 1, x1 - 1]) MAP[y0][x] = 'T';
  for (const [x, y] of V.way) MAP[y][x] = '.'; MAP[V.door[1]][V.door[0]] = '.';
  if (V.arms) for (const [x, y] of [[66, 16], [78, 16], [66, 8], [78, 8]]) MAP[y][x] = '$';
  scanLights(); dirty = true; reachT = -1; }
function vaultOpen(i) {
  const V = HOARD15[i], R = VR[i]; if (R.open) return; R.open = true; vaultCarve(i);
  if (V.arms) { const hi = tierMax(STAGE) + 1, ids = Object.keys(WEAPONS).filter(id => id !== 'wrench' && WEAPONS[id].tier === hi && wAvail(id)), me = ids.filter(id => WEAPONS[id].t === 'melee'), gu = ids.filter(id => WEAPONS[id].t !== 'melee'), pick = L => L.length ? L.splice(Math.random() * L.length | 0, 1)[0] : ids[Math.random() * ids.length | 0]; R.arms = [pick(gu), pick(me), pick(gu)]; }
  for (const [x, y] of V.mimic || []) enemies.push(makeMimic(TC(x), TC(y)));
  const X = TC(V.door[0]), Y = TC(V.door[1]); SFX.boom(); SFX.gate(); shake = 8; for (let k = 0; k < 34; k++) parts.push({ x: X + (Math.random() - .5) * 28, y: Y + (Math.random() - .5) * 28, vx: (Math.random() - .5) * 220, vy: -Math.random() * 140, life: 1, col: k % 3 ? '#5a4632' : '#d0a850', g: 260, s: 3 });
  for (let k = 0; k < 5; k++) tone(392 * [1, 1.25, 1.5, 2, 2.5][k], 392, .5, 'triangle', .05, .3 + k * .13); }
function vaultHit(i) { const R = VR[i], V = HOARD15[i]; if (R.open || R.hitT > 0) return; R.hitT = .3; R.hits++; SFX.thunk(); shake = Math.max(shake, 3); for (let k = 0; k < 8; k++) sparks(TC(V.door[0]), TC(V.door[1]), k % 2 ? '#d0a850' : '#7a6248', 1); if (R.hits >= 3) vaultOpen(i); }
const in15 = () => STAGE === 15;
const topCard = no => { const L = CARD_T.filter(t => !RARE_CARDS.includes(t) && cardOk(t) && t !== no && t !== 'ghost'), t = L[Math.random() * L.length | 0]; return [t, Math.min(CARD_MAX[t], cardTopT(t, STAGE) + 1)]; };
function vaultTake(i, q) {
  const V = HOARD15[i], R = VR[i]; if (R.got[q]) return; R.got[q] = true; R.lid[q] = time; const [bx, by] = (V.arms || V.box)[q], x = TC(bx), y = TC(by);
  if (V.arms) drop('w:' + R.arms[q], x, y + 26, 1);
  else { const [a, la] = topCard(), [b, lb] = topCard(a); drop('c:' + a + ':' + la, x - 16, y + 24, 1); drop('c:' + b + ':' + lb, x + 16, y + 24, 1); drop('goldgear', x - 30, y + 18, 3); drop('core', x + 30, y + 18, 2); }
  SFX.craft(); burst(x, y - 16, '#ffd27a', 40); for (let k = 0; k < 5; k++) tone(523 * [1, 1.25, 1.5, 2, 2.5][k], 523, .5, 'triangle', .05, k * .1); }
startStage15 = (f => function () { vaultReset(); return f.apply(this, arguments); })(startStage15);
window.secretUpdate = (f => function (dt) { f(dt); if (!in15() || mode !== 'play') return;
  HOARD15.forEach((V, i) => { const R = VR[i]; if (R.open) { if (MAP[V.door[1]][V.door[0]] !== '.') vaultCarve(i); return; } R.hitT -= dt; const X = TC(V.door[0]), Y = TC(V.door[1]);
    const near = girl.atk > .03 && girl.dir === V.dir && Math.hypot(girl.x - X, girl.y - 6 - Y) < 50 && Math.abs(V.dir === 'up' ? girl.x - X : girl.y - 6 - Y) < 20;
    if (near || bolts.some(b => Math.hypot(b.x - X, b.y + 10 - Y) < 26) || (typeof beams !== 'undefined' && beams.some(b => Math.min(segD(X, Y, b.x0, b.y0, b.x1, b.y1), Math.hypot(b.x1 - X, b.y1 - Y)) < 16))) vaultHit(i); }); })(window.secretUpdate);
window.secretExplode = (f => function (x, y, R) { f(x, y, R); if (in15()) HOARD15.forEach((V, i) => { if (!VR[i].open && Math.hypot(TC(V.door[0]) - x, TC(V.door[1]) - y) < R + 22) vaultOpen(i); }); })(window.secretExplode);
window.secretInteract = (f => function (L) { f(L); if (in15()) HOARD15.forEach((V, i) => { if (VR[i].open) (V.arms || V.box).forEach(([x, y], q) => { if (!VR[i].got[q]) L.push({ p: [TC(x), TC(y) + 10], act: () => vaultTake(i, q) }); }); }); })(window.secretInteract);
window.secretLights = (f => function (L) { f(L); if (in15()) HOARD15.forEach((V, i) => { if (VR[i].open) for (const [q, [x, y]] of (V.arms || V.box).entries()) L.push({ x: TC(x), y: TC(y) - 8, r: VR[i].got[q] ? 60 : 84 + 5 * Math.sin(time * 4 + q) }); }); })(window.secretLights);
window.secretObjs = (f => function (objs) { f(objs); if (!in15()) return;
  HOARD15.forEach((V, i) => { const R = VR[i], X = V.door[0] * TS, Y = V.door[1] * TS, up = V.dir === 'up';
    if (!R.open) { objs.push({ y: Y + TS + 1, d: () => { // 色ちがいの壁：近くで見るとわかるくらい
      g.fillStyle = 'rgba(232,190,96,.13)'; g.fillRect(X, up ? Y - TS : Y, TS, up ? TS * 2 : TS);
      if (R.hits) { g.strokeStyle = 'rgba(14,8,6,.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X + 8, Y + 3); g.lineTo(X + 15, Y + 13); g.lineTo(X + 10, Y + 24); if (R.hits > 1) { g.moveTo(X + 15, Y + 13); g.lineTo(X + 26, Y + 9); g.moveTo(X + 13, Y + 18); g.lineTo(X + 23, Y + 27); } g.stroke(); } } }); return; }
    if (V.box) V.box.forEach(([bx, by], q) => { const x = TC(bx), y = TC(by); objs.push({ y: y + 4, d: () => { const got = R.got[q], o = got ? Math.min(1, (time - R.lid[q]) * 4) : 0; // 金の大きな宝箱
      g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y + 5, 21, 6, 0, 0, 7); g.fill(); g.fillStyle = '#6a1e2a'; g.fillRect(x - 18, y - 16, 36, 21); g.fillStyle = '#e0b850'; g.fillRect(x - 18, y - 16, 36, 3); g.fillRect(x - 18, y + 2, 36, 3); g.fillRect(x - 18, y - 16, 4, 21); g.fillRect(x + 14, y - 16, 4, 21); g.fillRect(x - 3, y - 16, 6, 21);
      if (got) { g.fillStyle = '#1a0a10'; g.fillRect(x - 15, y - 18, 30, 5); g.fillStyle = '#ffd27a'; for (let k = 0; k < 5; k++) g.fillRect(x - 11 + k * 5, y - 16 + k % 2, 3, 2); }
      g.fillStyle = '#8a2a38'; g.fillRect(x - 19, y - 28 - o * 8, 38, 12 - o * 6); g.fillStyle = '#e0b850'; g.fillRect(x - 19, y - 28 - o * 8, 38, 3); g.fillRect(x - 3, y - 28 - o * 8, 6, 12 - o * 6); if (!got) { g.fillStyle = '#5aa0ff'; g.fillRect(x - 2, y - 18, 4, 5); for (let k = 0; k < 3; k++) { const b = time * 2 + k * 2.1; g.fillStyle = 'rgba(255,236,170,.8)'; g.fillRect(x + Math.cos(b) * 23, y - 18 + Math.sin(b * 1.3) * 10, 2, 2); } } } }); });
    if (V.arms) V.arms.forEach(([bx, by], q) => { const x = TC(bx), y = TC(by); objs.push({ y: y + 4, d: () => { // 武器の台座
      g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(x, y + 6, 22, 6, 0, 0, 7); g.fill(); g.fillStyle = '#4a3a2a'; g.fillRect(x - 18, y - 8, 36, 14); g.fillStyle = '#7a2434'; g.fillRect(x - 16, y - 12, 32, 6); g.fillStyle = '#d0a850'; g.fillRect(x - 18, y - 8, 36, 2); g.fillRect(x - 18, y + 4, 36, 2);
      if (!R.got[q]) { const h = Math.sin(time * 2 + q) * 2; g.fillStyle = 'rgba(255,226,150,.16)'; g.beginPath(); g.arc(x, y - 30 + h, 20, 0, 7); g.fill(); glyph(g, R.arms[q], x - 16, y - 46 + h, 2); } } }); }); }); })(window.secretObjs);

// ================= まとめて捨てる（作業台の持ち物画面） =================
// 左下のボタンで「選ぶ」画面に入り、武器・カード・使い魔を押して印をつける。最後に一覧で確かめてから、まとめて素材にする。
// 装備中・連れている使い魔・お気に入りは選べない。カードは同じ札の束ごと
let BLK = null; // { set: 選んだ物, list: 確かめの一覧（出しているとき）, page }
const blkKey = it => it.c || it.w || it.f;
const blkOk = it => !(isFav(it) || (it.w && [S.eq.melee, S.eq.right, S.eq.left].includes(S.inv.w.indexOf(it.w))) || (it.w && it.w.id === 'wrench') || (it.f && (it.f === curFam() || it.f.t === 'bird')));
const blkRank = it => it.w ? WEAPONS[it.w.id].tier : it.c ? +it.c.split(':')[1] : Math.max(1, famRank(it.f.t));
const blkTab = () => (etab === 0 ? S.inv.w.map(w => ({ w })) : etab === 1 ? stackCards().map(s => ({ c: s.k })) : etab === 2 ? S.inv.fams.map(f => ({ f })) : []).filter(blkOk);
function blkList() { // 選んだ物の一覧。強い物から並べる
  const L = []; for (const w of S.inv.w) if (BLK.set.has(w) && blkOk({ w })) L.push({ w, n: 1, r: blkRank({ w }), nm: wName(w), ic: 'w:' + w.id, gain: salvageGain(w), o: 0 });
  for (const s of stackCards()) if (BLK.set.has(s.k) && blkOk({ c: s.k })) L.push({ c: s.k, n: s.n, r: s.lv, nm: cName(s.k), t: s.t, lv: s.lv, gain: cardGain(s), o: 1 });
  for (const f of S.inv.fams) if (BLK.set.has(f) && blkOk({ f })) L.push({ f, n: 1, r: blkRank({ f }), nm: (FAM_NAME[f.t] || '') + (f.lv ? ' +' + f.lv : ''), ic: 'f:' + f.t, gain: famGain(f), o: 2 });
  return L.sort((a, b) => a.o - b.o || b.r - a.r); }
const blkGain = L => { const G = {}; for (const e of L) for (const k in e.gain) G[k] = (G[k] || 0) + e.gain[k] * e.n; return G; };
function blkRun(L) {
  const G = blkGain(L), cs = new Set(L.filter(e => e.c).map(e => e.c)); S.inv.cards = S.inv.cards.filter(c => !cs.has(cardKey(c)));
  for (const e of L) { const o = e.w || e.f; if (!o) continue; for (const c of o.ench || []) if (c) S.inv.cards.push(c); // 挿してあったカードは手元に戻る
    if (e.w) { const i = S.inv.w.indexOf(o); S.inv.w.splice(i, 1); for (const k of ['melee', 'right', 'left']) if (S.eq[k] > i) S.eq[k]--; } else S.inv.fams.splice(S.inv.fams.indexOf(o), 1); }
  payOut(G); SFX.craft(); shake = 3; burst(girl.x, girl.y - 30, '#cfd6e6', 40); BLK = null; act1 = null; itPos = null; }
const blkBtn = (cells, bk, x, y, w, h, label, col, act, on = true, hot = '') => { const c = { x, y, w, h, now: 1, bk: 'blk' + bk, hot: on ? hot : '', act: () => on ? act() : SFX.clank(), _p: () => { const s = cells[craftSel] === c, kw = hot && !window.TOUCH ? 17 : 0; g.fillStyle = on ? col : 'rgba(255,255,255,.04)'; g.fillRect(x, y, w, h); g.strokeStyle = s ? '#ffd27a' : 'rgba(255,255,255,.2)'; g.lineWidth = s ? 2 : 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1); if (kw) keycap(x + 3, y + h / 2 - 8, hot, on ? 1 : .35); txt(label, x + kw + (w - kw) / 2, y + h / 2 + 4, on ? '#fff4dc' : '#6a6480', 11, 'center'); } }; cells.push(c); return c; };
{ const d0 = drawCraft; drawCraft = function () {
  if (BLK && (!S.atBench || mode !== 'craft')) BLK = null;
  const w0 = selWant || craftCells[craftSel], mine = w0 && w0.bk && String(w0.bk).startsWith('blk') ? w0.bk : null; for (const c of craftCells) if (c._b) c.now = 0; d0(); if (confirmD) return;
  const old = craftCells[craftSel], RED = 'rgba(200,80,70,.42)', DIM = 'rgba(255,255,255,.08)', RX = 222, ACY = 289; let cells = craftCells, F = [];
  if (!BLK) {
    // 足の速さ：－ と ＋ で、上限までのあいだに決める
    if (!held) { const v = spdNow(), M = spdMax(), x = 108, y = 281; F.push(blkBtn(cells, 'sl', x, y, 24, 22, '－', DIM, () => spdSet(-1), v > 100)); F.push(blkBtn(cells, 'sr', x + 70, y, 24, 22, '＋', DIM, () => spdSet(1), v < M));
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x + 25, y, 44, 22); g.fillStyle = 'rgba(159,224,138,.35)'; g.fillRect(x + 25, y + 18, 44 * v / M, 4); txt(Math.round(v) + '%', x + 47, y + 14, v < M ? '#9fe08a' : '#ffe29a', 11, 'center');
      txt(mine === 'blksl' || mine === 'blksr' ? '足の速さ（上限 ' + M + '%）' : '足の速さ', x + 94, y - 4, '#a8a0b8', 10, 'right'); }
    if (S.atBench && !held && etab < 3) F.push(blkBtn(cells, 'in', 16, 281, 88, 22, 'まとめて捨てる', RED, () => { BLK = { set: new Set(), list: null, page: 0 }; SFX.pick(); })); }
  else if (!BLK.list) {
    // 選ぶ：一覧の物は印をつけ外し、見出しと送りの矢印はそのまま、ほかは止める
    cells = cells.filter(c => (c.it && typeof c.grid === 'number' && c.grid < 3) || (!c.it && !c.info && !c.now && !c.ench && c.x >= RX - 6 && c.y < 280)); craftCells = cells; for (const c of cells) if (!c.it) { c.now = 1; c._b = 1; }
    for (const c of cells) if (c.it) { const it = c.it, k = blkKey(it), ok = blkOk(it); c.act = () => { if (!ok) return SFX.clank(); BLK.set.has(k) ? BLK.set.delete(k) : BLK.set.add(k); SFX.pick(); }; c.now = 1; c._b = 1; if (c.ghost) continue; // 一回押すだけで印がつく
      if (!ok) { g.fillStyle = 'rgba(10,8,16,.62)'; g.fillRect(c.x, c.y, c.w, c.h); }
      if (BLK.set.has(k) && ok) { g.fillStyle = 'rgba(224,80,60,.28)'; g.fillRect(c.x, c.y, c.w, c.h); g.strokeStyle = '#ff7a5a'; g.lineWidth = 2; g.strokeRect(c.x + 1, c.y + 1, c.w - 2, c.h - 2); g.fillStyle = '#d8402c'; g.fillRect(c.x + c.w - 12, c.y, 12, 11); g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(c.x + c.w - 10, c.y + 5); g.lineTo(c.x + c.w - 7, c.y + 8); g.lineTo(c.x + c.w - 2, c.y + 2); g.stroke(); } }
    const L = blkList(), n = L.reduce((a, e) => a + e.n, 0), T = blkTab(), rest = T.filter(it => !BLK.set.has(blkKey(it))), lo = rest.length ? Math.min(...rest.map(blkRank)) : 0;
    g.fillStyle = '#1a1520'; g.fillRect(RX - 4, ACY - 1, 408, 23); g.fillRect(RX + 278, 31, 116, 24); txt('捨てる物を選ぶ', RX + 336, 46, '#ff9a80', 12, 'center');
    F.push(blkBtn(cells, 'lo', RX - 2, ACY, 128, 20, rest.length ? (etab === 1 ? 'Lv' : etab === 0 ? '★' : '格') + lo + ' までを選ぶ' : '全部選んだ', 'rgba(255,200,90,.3)', () => { for (const it of rest) if (blkRank(it) <= lo) BLK.set.add(blkKey(it)); SFX.pick(); }, rest.length > 0, 'F'));
    F.push(blkBtn(cells, 'no', RX + 130, ACY, 78, 20, '選び直す', DIM, () => { BLK.set.clear(); SFX.pick(); }, BLK.set.size > 0, 'R'));
    F.push(blkBtn(cells, 'go', RX + 212, ACY, 122, 20, n ? n + '個を捨てる…' : 'まだ選んでいない', RED, () => { BLK.list = blkList(); BLK.page = 0; BLK.init = 1; SFX.clank(); }, n > 0, 'G'));
    F.push(blkBtn(cells, 'out', RX + 338, ACY, 62, 20, 'やめる', DIM, () => { BLK = null; SFX.pick(); }));
    g.fillStyle = 'rgba(12,9,18,.82)'; g.fillRect(14, 28, 200, 278); g.fillRect(14, 311, 612, 60);
    ['一覧の物を押すと、印がつきます。', '武器・カード・使い魔の見出しは、', '切り替えても印は残ります。', '', '装備中の物、連れている使い魔、', 'お気に入り（★）は選べません。', '', 'カードは、同じ札をまとめて選択。', '挿したカードは手元に戻ります。'].forEach((t, i) => txt(t, 24, 58 + i * 18, '#d8d0e6', 11)); txt('選んだ数  ' + n + '個', 24, 250, n ? '#ffb09a' : '#8a8098', 13);
  } else {
    // 確かめ：捨てる物の一覧と、手に入る素材
    const L = BLK.list, PER = 30, pages = Math.ceil(L.length / PER), G = blkGain(L), n = L.reduce((a, e) => a + e.n, 0); BLK.page = Math.max(0, Math.min(pages - 1, BLK.page));
    cells = craftCells = []; g.fillStyle = 'rgba(8,6,14,.8)'; g.fillRect(0, 0, VW, VH); const bx = 24, by = 14, bw = VW - 48, bh = VH - 28; g.fillStyle = '#1e1a2a'; g.fillRect(bx, by, bw, bh); g.strokeStyle = '#e07a6a'; g.lineWidth = 2; g.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
    txt('この ' + n + '個を捨てて、素材にしますか？（元には戻せません）', VW / 2, by + 20, '#ffffff', 13, 'center');
    L.slice(BLK.page * PER, BLK.page * PER + PER).forEach((e, i) => { const x = bx + 14 + (i / 10 | 0) * 190, y = by + 32 + (i % 10) * 23, hi = e.w ? e.r >= tierMax(Math.floor(STAGE)) : e.c ? e.r >= Math.max(3, cardTopT(e.t, STAGE)) || RARE_CARDS.includes(e.t) : e.r >= 8; g.fillStyle = hi ? 'rgba(255,200,80,.13)' : 'rgba(255,255,255,.04)'; g.fillRect(x, y, 184, 21);
      if (e.c) { g.save(); g.translate(x + 3, y + 2); cardMini(g, e.t, e.lv); g.restore(); } else glyph(g, e.ic, x + 2, y + 2, 1); const nm = e.nm + (e.n > 1 ? ' ×' + e.n : ''); txt(nm, x + 24, y + 14, hi ? '#ffd27a' : '#e4dcf0', 11);
      const o = e.w || e.f; if (o && o.bonus) o.bonus.forEach((b, q) => { g.fillStyle = CARD_COL[b.t] || '#d080ff'; g.fillRect(x + 172 - q * 8, y + 7, 6, 7); g.strokeStyle = '#d080ff'; g.lineWidth = 1; g.strokeRect(x + 171.5 - q * 8, y + 6.5, 7, 8); }); });
    txt('黄色は、いまの面でも強い物・めずらしい物', bx + 14, by + 278, '#c8a860', 10); if (pages > 1) { F.push(blkBtn(cells, 'pp', bx + bw - 150, by + 265, 26, 18, '▲', DIM, () => { BLK.page--; SFX.pick(); }, BLK.page > 0)); txt((BLK.page + 1) + ' / ' + pages, bx + bw - 88, by + 278, '#fff4dc', 11, 'center'); F.push(blkBtn(cells, 'pn', bx + bw - 54, by + 265, 26, 18, '▼', DIM, () => { BLK.page++; SFX.pick(); }, BLK.page < pages - 1)); }
    txt('手に入る素材', bx + 14, by + 302, '#9fe08a', 11); let xx = bx + 92; for (const [k, v] of Object.entries(G)) { icon(k, xx, by + 290); txt('+' + v, xx + 19, by + 302, '#9fe08a', 11); xx += 30 + String(v).length * 7 + 10; }
    F.push(blkBtn(cells, 'yes', bx + 130, by + 314, 150, 30, n + '個を捨てる', RED, () => blkRun(BLK.list))); const no = blkBtn(cells, 'back', bx + 312, by + 314, 150, 30, '選び直しに戻る', DIM, () => { BLK.list = null; SFX.pick(); }); F.push(no);
    if (BLK.init) { BLK.init = 0; craftSel = cells.indexOf(no); F.forEach(c => c._p()); return; } }
  // いま選んでいる所を、作り直した並びの中で探し直す
  let i = mine ? cells.findIndex(c => c.bk === mine) : -1; if (i < 0 && old) i = cells.indexOf(old); if (i < 0 && BLK) i = Math.max(0, cells.findIndex(c => BLK.list ? c.bk === 'blkback' : !c.ghost && c.it)); if (i >= 0) craftSel = i;
  if (BLK && !BLK.list) { const c = cells[craftSel]; if (c && c.it && !c.ghost) { g.strokeStyle = '#ffd27a'; g.lineWidth = 2; g.strokeRect(c.x - .5, c.y - .5, c.w + 1, c.h + 1); } }
  F.forEach(c => c._p()); }; }
{ const k0 = craftKey; craftKey = function (k) { if (BLK && ['escape', 'q', 'i', 'tab'].includes(k)) { if (BLK.list) BLK.list = null; else BLK = null; SFX.pick(); return; } return k0(k); }; }
{ const c0 = closeEquip; closeEquip = function () { BLK = null; return c0(); }; }
cv.addEventListener('wheel', e => { if (mode === 'craft' && BLK && BLK.list) BLK.page += Math.sign(e.deltaY); }, { passive: true });

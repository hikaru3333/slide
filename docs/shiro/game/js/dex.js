'use strict';
// ================= 敵ごとに出やすいもの ＋ アイテム図鑑 =================
// FAVOR：敵の種類ごとに、倒したときに出やすいもの（いつもの落とし物に加えて、この確率で落とす）
//   素材名 … その素材 / 'w:系統' … その系統の武器（その面で出る段階）/ 'c:種類' … その種類のカード / 'f:使い魔'
const FAVOR = {
  rat: [['wood', .15], ['nail', .15], ['c:knock', .02]],
  war: [['gear', .2], ['spring2', .08], ['w:sword', .03]],
  machine: [['goldgear', .15], ['w:crossbow', .05]],
  spider: [['c:para', .03], ['f:weaver', .02]],
  bat: [['f:bat', .09], ['c:homing', .02]],
  beetle: [['f:beetle', .09], ['tin', .06]],
  wyvern: [['f:wyvern', .08], ['c:fire', .03]],
  brute: [['ratchet', .06], ['w:hammer', .04], ['f:stag', .04]],
  pump: [['can', .1], ['c:ice', .02]],
  keeper: [['oldlamp', .08], ['c:fan', .03], ['f:firefly', .05]],
  golem: [['core', .05], ['w:mstar', .04], ['f:scarab', .04]],
  sentry: [['magnet', .06], ['w:laser', .04], ['f:thunderbird', .04]],
  mole: [['powder', .15], ['w:bomb', .04], ['f:pillbug', .05]],
  pickman: [['nail', .2], ['w:axe', .04]],
  snowman: [['c:ice', .04], ['f:frostmoth', .04]],
  wraith: [['c:ghost', .03], ['f:moth', .04]],
  armork: [['w:spear', .04], ['w:whip', .03]],
  snuffer: [['oldlamp', .05], ['c:blast', .03]],
  corker: [['powder', .1], ['w:bombgun', .04]],
  tapster: [['w:flamer', .04], ['c:fire', .03]],
  cagebot: [['c:shock', .04], ['w:beam', .03]],
  doll: [['w:dagger', .05], ['c:multi', .03]],
  // 中ボス
  hound: [['w:blunder', .25]], crab: [['c:shock', .25]], knight: [['w:twinbow', .25]], sawbot: [['w:whip', .25]],
  drillmole: [['w:bomb', .25]], yeti: [['f:icedrake', .35], ['w:spear', .2]], graveknight: [['c:vamp', .08]], barrelgolem: [['w:flamer', .25]],
};
// 図鑑に並べる素材
const DEX_MATS = ['gear', 'nail', 'wood', 'powder', 'goldgear', 'core', 'oldlamp', 'spring2', 'tin', 'ratchet', 'magnet', 'can'];
const DEX_FAMS = FAM_T.slice();
const DEX_CARDS = CARD_T.slice();
const WFAM = [...new Set(Object.values(WEAPONS).map(w => w.g))].filter(f => f !== 'wrench');
// 図鑑で一度手に入れたもの
S.dex = S.dex || {};
function dexMark(k) { if (!S.dex[k]) S.dex[k] = 1; }
const dexHas = k => {
  if (k.startsWith('m:')) return !!S.seen[k.slice(2)];
  if (k.startsWith('f:')) return !!S.dex[k] || S.inv.fams.includes(k.slice(2));
  if (k.startsWith('c:')) { const t = k.slice(2); return !!S.dex[k] || S.inv.cards.some(c => c.t === t) || S.inv.w.some(w => w.ench.some(c => c && c.t === t)); }
  if (k.startsWith('w:')) { const id = k.slice(2); return !!S.dex[k] || S.inv.w.some(w => w.id === id); }
  return false;
};
// 手に入れたら図鑑に載る
{ const aw = addWeapon, ac = addCard, af = addFam;
  addWeapon = function (id, quiet) { dexMark('w:' + id); return aw(id, quiet); };
  addCard = function (c, quiet) { dexMark('c:' + (typeof c === 'string' ? c : c.t)); return ac(c, quiet); };
  addFam = function (t, quiet) { dexMark('f:' + t); return af(t, quiet); }; }
// 使い魔のドロップは FAVOR にまとめた（前の決め打ちは止める）
famDrop = function () {};
// 出やすいものを落とす
function favorItem(k) {
  if (k.startsWith('w:')) { const fam = k.slice(2), hi = tierMax(STAGE); let ids = Object.keys(WEAPONS).filter(id => WEAPONS[id].g === fam && WEAPONS[id].tier <= hi && WEAPONS[id].tier >= hi - 1); if (!ids.length) ids = Object.keys(WEAPONS).filter(id => WEAPONS[id].g === fam && WEAPONS[id].tier <= hi); if (!ids.length) return null; return 'w:' + ids[Math.random() * ids.length | 0]; }
  if (k.startsWith('c:')) { const t = k.slice(2), top = Math.min(CARD_MAX[t], cardTop(STAGE)); return 'c:' + t + ':' + Math.max(1, top - (Math.random() < .6 ? 1 : 0)); }
  if (k.startsWith('f:')) { const t = k.slice(2); return S.inv.fams.includes(t) || pickups.some(q => q.kind === k) ? null : k; }
  return k;
}
{ const df = defeat;
  defeat = function (n) {
    const r = df(n);
    const L = FAVOR[n.kind]; if (L && !n.favored) { n.favored = 1; for (const [k, p] of L) if (Math.random() < p) { const it = favorItem(k); if (it) drop(it, n.x + (Math.random() - .5) * 20, n.y + 10, 1); } }
    return r; }; }
// どの敵から出やすいか（図鑑用に逆引き）
function dexSources(k) {
  const out = [];
  let key = k; if (k.startsWith('m:')) key = k.slice(2); if (k.startsWith('w:') && WEAPONS[k.slice(2)]) key = 'w:' + WEAPONS[k.slice(2)].g;
  for (const [kind, L] of Object.entries(FAVOR)) for (const [it] of L) if (it === key && !out.includes(kind)) out.push(kind);
  if (k.startsWith('w:')) for (const [kind, w] of Object.entries(BOSS_W)) if (w === k && !out.includes(kind)) out.push(kind);
  if (k === 'f:weaver' && !out.includes('marionette')) out.push('marionette');
  if (k === 'f:bird') out.push('*bird');
  return out;
}

// ---- 絵：シルエット（未開放）と灰色のカード ----
const DEXC = {};
function dexIcon(k, own) {
  const id = k + (own ? '' : '#'); if (DEXC[id]) return DEXC[id];
  const isCard = k.startsWith('c:'), c = document.createElement('canvas'); c.width = isCard ? 24 : 16; c.height = isCard ? 32 : 16; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  if (isCard) { drawCard(x, { t: k.slice(2), lv: 1 }, 0, 0, 1); if (!own) { x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, 24, 32); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(40,36,48,.55)'; x.fillRect(0, 0, 24, 32); } }
  else { glyph(x, k.startsWith('m:') ? k.slice(2) : k.startsWith('w:') ? k.slice(2) : k, 0, 0, 1); if (!own) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#3e3850'; x.fillRect(0, 0, 16, 16); } }
  return (DEXC[id] = c);
}
// 敵の小さな絵（その場で描く）
const PSCALE = { hound: .45, crab: .4, knight: .45, sawbot: .4, drillmole: .4, yeti: .35, graveknight: .4, barrelgolem: .35, marionette: .18, golem: .55, brute: .55, armork: .6, pickman: .7 };
function enemyPortrait(kind, x, y, s = 30) {
  g.save(); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, y, s, s); g.beginPath(); g.rect(x, y, s, s); g.clip();
  if (kind === '*bird') { glyph(g, 'f:bird', x + 7, y + 7, 1); g.restore(); return; }
  const n = { kind, x: 0, y: 0, hx: 0, hy: 0, hp: 10, maxHp: 10, st: 'idle', t: 1, face: 1, dir: 'down', flash: 0, stun: 0, vx: 0, vy: 0, cd: 1, h: 0, sc: 1, a: 0, cx: 0, cy: 0, dd: [0, 1], step: 0, owner: { hp: 0 }, wob: 0 };
  const sc = (PSCALE[kind] || .75) * s / 30;
  g.translate(x + s / 2, y + s - 3); g.scale(sc, sc);
  try {
    if (kind === 'pump' && IMG.pump) g.drawImage(IMG.pump, 0, 0, 32, 44, -16, -42, 32, 44);
    else if (kind === 'keeper' && typeof drawKeeper === 'function') drawKeeper(n);
    else drawEnemy(n);
  } catch (e) { g.setTransform(1, 0, 0, 1, 0, 0); g.restore(); g.save(); g.fillStyle = '#5a5470'; g.fillRect(x + s / 2 - 4, y + s / 2 - 4, 8, 8); }
  g.restore();
}

// ---- 図鑑の一覧（持ち物画面の4つ目の見出し）----
const DEX_PITCH = 22;
function dexRows() {
  const rows = [];
  rows.push({ head: 'm', items: DEX_MATS.map(m => 'm:' + m) });
  rows.push({ head: 'f', items: DEX_FAMS.map(t => 'f:' + t) });
  rows.push({ head: 'c', items: DEX_CARDS.map(t => 'c:' + t) });
  for (const f of WFAM) { const ids = Object.keys(WEAPONS).filter(id => WEAPONS[id].g === f).sort((a, b) => WEAPONS[a].tier - WEAPONS[b].tier); rows.push({ head: 'w', fam: f, items: ids.map(id => 'w:' + id) }); }
  return rows;
}
window.dexCount = () => { let n = 0, all = 0; for (const r of dexRows()) for (const k of r.items) { all++; if (dexHas(k)) n++; } return n; };
window.drawDex = function (cells, sel, box, RX, TY, GB, W, scroll) {
  const rows = dexRows(), vis = Math.max(1, Math.floor((GB - TY) / DEX_PITCH)), maxS = Math.max(0, rows.length - vis), sc = Math.max(0, Math.min(scroll, maxS));
  rows.forEach((r, ri) => {
    const vr = ri - sc, y = TY + vr * DEX_PITCH, hidden = vr < 0 || vr >= vis;
    if (!hidden) { // 行の頭：種類の印
      g.fillStyle = r.head === 'm' ? '#c8a070' : r.head === 'f' ? '#9fe08a' : r.head === 'c' ? '#c8a0ff' : '#ff9a4d'; g.fillRect(RX - 4, y + 2, 3, 16); }
    r.items.forEach((k, i) => {
      const x = RX + 2 + i * DEX_PITCH, ci = cells.length, own = dexHas(k);
      cells.push({ x, y, w: 20, h: 20, info: { dex: k }, grid: 3, row: ri, ghost: hidden, act: () => SFX.pick() });
      if (hidden) return;
      box(x, y, 20, 20, sel(ci), own ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.25)');
      const ic = dexIcon(k, own);
      if (k.startsWith('c:')) g.drawImage(ic, x + 4, y + 2, 12, 16); else g.drawImage(ic, x + 2, y + 2);
    });
  });
  return { tot: rows.length, vis, sc };
};
// 選んだものの説明：大きな絵と、出やすい敵の絵
window.drawDexInfo = function (k, x, y, w) {
  const own = dexHas(k), ic = dexIcon(k, own);
  if (k.startsWith('c:')) g.drawImage(ic, x + 6, y + 2, 24, 32); else g.drawImage(ic, x + 4, y + 2, 32, 32);
  if (own && k.startsWith('w:')) { const T = WEAPONS[k.slice(2)].tier; g.fillStyle = TIER_COL[T] || '#a07850'; g.fillRect(x + 4, y + 36, 32, 3); }
  // 出やすい敵
  const src = dexSources(k);
  g.fillStyle = '#ffd27a'; g.beginPath(); g.moveTo(x + 44, y + 12); g.lineTo(x + 52, y + 18); g.lineTo(x + 44, y + 24); g.closePath(); g.fill();
  if (!src.length) { // どこでも（箱や樽・敵の落とし物）
    g.fillStyle = '#7c5232'; g.fillRect(x + 60, y + 6, 26, 24); g.fillStyle = '#5a3a22'; g.fillRect(x + 60, y + 16, 26, 3); g.fillRect(x + 71, y + 6, 3, 24); return; }
  src.slice(0, Math.floor((w - 60) / 34)).forEach((kind, i) => enemyPortrait(kind, x + 60 + i * 34, y + 3, 32));
};

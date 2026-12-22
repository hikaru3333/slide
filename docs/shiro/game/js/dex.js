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
  // 第2章
  cook: [['w:flameaxe', .03], ['c:poison', .04], ['wood', .15]], potlid: [['w:axe', .04], ['c:knock', .04], ['tin', .08]], cauldron: [['c:poison', .3], ['c:fire', .25]],
  pincrab: [['w:thunderblade', .03], ['nail', .2], ['c:shock', .03]], bubble: [['can', .06], ['c:knock', .02]], eel: [['c:shock', .08], ['magnet', .1], ['f:thunderbird', .03]], tub: [['c:shock', .3], ['c:ice', .25]],
  bookworm: [['w:shadowdagger', .03], ['c:split', .04], ['wood', .15]], flybook: [['c:homing', .03], ['oldlamp', .05]], inkblob: [['c:poison', .04], ['powder', .1], ['f:moth', .02]], tome: [['c:split', .3], ['c:homing', .25]],
  vineflower: [['w:scatter', .03], ['c:fire', .05], ['wood', .15]], beebot: [['c:homing', .03], ['f:firefly', .03], ['nail', .1]], flytrap: [['c:poison', .3], ['c:knock', .25]],
  mimic: [['w:rocket', .04], ['c:giant', .05], ['goldgear', .08]], coinroll: [['c:giant', .03], ['gear', .2]], goldgolem: [['c:giant', .3], ['c:blast', .25]],
  mirrorling: [['c:reflect', .05], ['w:prism', .02]], lampbot: [['c:reflect', .03], ['oldlamp', .08]], prismknight: [['c:reflect', .3], ['c:fan', .25]],
  dancer: [['w:repeater', .03], ['c:multi', .04]], drummer: [['c:knock', .04], ['tin', .08]], conductor: [['c:multi', .3], ['c:para', .25]],
  pikeman: [['w:rifle', .03], ['c:gravity', .03], ['nail', .15]], cannoncart: [['c:gravity', .05], ['powder', .2]], captain: [['c:gravity', .3], ['c:blast', .25]],
  chimera: [['w:icespear', .03], ['w:blueflamer', .03], ['c:ice', .04]], protodrone: [['c:gravity', .03], ['spring2', .08]], homunculus: [['c:ice', .3], ['c:fire', .25]],
  // 中ボス
  // 第2章の使い魔：その面の強敵が必ず落とす（まだ仲間でないときだけ）
  hound: [['w:blunder', .25]], crab: [['c:shock', .25]], knight: [['w:twinbow', .25]], sawbot: [['w:whip', .25]],
  drillmole: [['w:bomb', .25]], yeti: [['f:icedrake', .35], ['w:spear', .2]], graveknight: [['c:vamp', .08]], barrelgolem: [['w:flamer', .25]],
};
for (const [k, t] of [['chef', 'salamander'], ['washer', 'jelly'], ['owl', 'owlet'], ['gardener', 'mandrake'], ['vaultlord', 'griffin'], ['mirrorwitch', 'mirrorfox'], ['ballerina', 'swan'], ['warmachine', 'hawk'], ['protoking', 'hydra'], ['weldspider', 'timemoth'], ['tinkerer', 'dawndragon']]) (FAVOR[k] = FAVOR[k] || []).push(['f:' + t, 1]);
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
  if (k.startsWith('w:')) { const fam = k.slice(2), hi = tierMax(STAGE); let ids = Object.keys(WEAPONS).filter(id => WEAPONS[id].g === fam && WEAPONS[id].tier <= hi && WEAPONS[id].tier >= hi - 1 && wAvail(id)); if (!ids.length) ids = Object.keys(WEAPONS).filter(id => WEAPONS[id].g === fam && WEAPONS[id].tier <= hi); if (!ids.length) return null; return 'w:' + ids[Math.random() * ids.length | 0]; }
  if (k.startsWith('c:')) { const t = k.slice(2), top = Math.min(CARD_MAX[t], cardTop(STAGE)); return 'c:' + t + ':' + Math.max(1, top - (Math.random() < .6 ? 1 : 0)); }
  if (k.startsWith('f:')) { const t = k.slice(2); return S.inv.fams.includes(t) || pickups.some(q => q.kind === k) ? null : k; }
  return k;
}
{ const df = defeat;
  defeat = function (n) {
    const r = df(n);
    const L = FAVOR[n.kind]; if (L && !n.favored) { n.favored = 1; for (const [k, p] of L) if (Math.random() < p) { const it = favorItem(k); if (it) drop(it, n.x + (Math.random() - .5) * 20, n.y + 10, 1); } }
    return r; }; }
// 敵が出てくる面（図鑑で、どの面で倒すとどの段階が出るかを正しく示すため）
const ENEMY_ST = {
  rat: [1, 2, 3, 11], war: [1, 2, 3], machine: [1], spider: [1, 2, 3, 4, 5, 6, 7, 11, 12, 13], bat: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13], brute: [1, 2, 3, 4, 5, 6, 8],
  beetle: [1, 2, 3, 4, 5], wyvern: [2, 3, 4, 5], pump: [2], keeper: [3], golem: [4, 5, 6, 8], sentry: [4, 5, 6, 8], mole: [5], pickman: [5, 6, 8, 9],
  snowman: [6], wraith: [7], armork: [7], snuffer: [7], corker: [8], tapster: [8], cagebot: [9], doll: [10], cook: [11], potlid: [11], cauldron: [11], chef: [11], pincrab: [12], bubble: [12], eel: [12], tub: [12], washer: [12], bookworm: [13], flybook: [13], inkblob: [13], tome: [13], owl: [13],
  hound: [1], crab: [2], knight: [3], sawbot: [4], drillmole: [5], yeti: [6], graveknight: [7], barrelgolem: [8],
  boss: [1], pboss: [2], tboss: [3], colossus: [4], driller: [5], frostworks: [6], priest: [7], brewer: [8], winch: [9], marionette: [10], pierrot: [10],
};
// 第2章後半（14〜20面）
Object.assign(ENEMY_ST, { vineflower: [14, 20], beebot: [14, 20], flytrap: [14], gardener: [14], mimic: [15, 20], coinroll: [15], goldgolem: [15], vaultlord: [15],
  mirrorling: [16], lampbot: [16], prismknight: [16], mirrorwitch: [16], dancer: [17, 20], drummer: [17], conductor: [17], ballerina: [17],
  pikeman: [18, 20], cannoncart: [18, 20], captain: [18], warmachine: [18], chimera: [19, 20], protodrone: [19, 20], homunculus: [19], protoking: [19], tinkerer: [20], weldspider: [20] });
for (const [k, st] of [['spider', [14, 15, 17, 19]], ['bat', [14, 15, 16, 17, 18, 19]], ['sentry', [15, 16, 18, 19]]]) ENEMY_ST[k] = [...new Set([...(ENEMY_ST[k] || []), ...st])];
// 中ボスが初めて倒れたときに必ず落とす武器
const MID_W = { flytrap: 'scatter_9', goldgolem: 'rocket_9', prismknight: 'prism_10', conductor: 'repeater_10', captain: 'rifle_11', homunculus: 'icespear_11', cauldron: 'flameaxe_7', tub: 'thunderblade_7', tome: 'shadowdagger_7', hound: 'sword', crab: 'spear', knight: 'laser', sawbot: 'beam2', drillmole: 'hammer3', yeti: 'axe4', graveknight: 'whip4', barrelgolem: 'twinbow_6' };
// 武器の段階 T が、面 s の敵の落とし物として出るか（その面の上から二段）／隠し部屋で出るか（その面の上と、さらに一つ上）
const wTierAt = (T, s) => T <= tierMax(s) && T >= tierMax(s) - 1;
// 上位の新しい種類は from の面から
const wFromOk = (id, s) => !WEAPONS[id].from || s >= WEAPONS[id].from;
const wTierSecret = (T, s) => T <= tierMax(s) + 1 && T >= tierMax(s);
// どこから出るか：[{ kind, st:[面…] }]。'*any' はどの敵でも（ふだんの落とし物・箱）、'*secret' は隠し部屋
function dexSources(k) {
  const out = [], add = (kind, sts) => { if (sts.length) out.push({ kind, st: sts }); };
  if (k.startsWith('w:')) {
    const id = k.slice(2), W = WEAPONS[id]; if (!W) return out; const fam = 'w:' + W.g, T = W.tier;
    for (const [kind, L] of Object.entries(FAVOR)) if (L.some(([it]) => it === fam)) add(kind, (ENEMY_ST[kind] || []).filter(s => wTierAt(T, s)));
    for (const [kind, w] of Object.entries(BOSS_W)) if (w === k) add(kind, ENEMY_ST[kind] || []);
    for (const [kind, w] of Object.entries(MID_W)) if (w === id) add(kind, ENEMY_ST[kind] || []);
    const all = []; for (let s = 1; s <= 10; s++) if (wTierAt(T, s)) all.push(s); add('*any', all);
    const sec = []; for (let s = 1; s <= 10; s++) if (wTierSecret(T, s)) sec.push(s); add('*secret', sec);
    return out;
  }
  const key = k.startsWith('m:') ? k.slice(2) : k;
  for (const [kind, L] of Object.entries(FAVOR)) if (L.some(([it]) => it === key)) add(kind, ENEMY_ST[kind] || []);
  if (k === 'f:weaver') add('marionette', [10]);
  if (k === 'f:bird') add('*bird', [1]);
  if (k.startsWith('c:')) { add('*any', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); add('*secret', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); }
  if (k.startsWith('m:') && ['gear', 'nail', 'wood', 'powder'].includes(key)) add('*any', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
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
  if (kind === '*any') { g.fillStyle = '#7c5232'; g.fillRect(x + 6, y + 8, 20, 18); g.fillStyle = '#5a3a22'; g.fillRect(x + 6, y + 16, 20, 2); g.fillRect(x + 15, y + 8, 2, 18); g.restore(); return; }
  if (kind === '*secret') { g.fillStyle = '#4a2a5a'; g.fillRect(x + 6, y + 12, 20, 14); g.fillStyle = '#5a3a6a'; g.fillRect(x + 5, y + 7, 22, 7); g.fillStyle = '#c8a050'; g.fillRect(x + 5, y + 7, 22, 2); g.fillRect(x + 15, y + 12, 2, 14); g.fillStyle = '#ffd27a'; g.fillRect(x + 14, y + 14, 4, 3); g.restore(); return; }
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
  // 出やすい敵（下の数字はその敵からこれが出る面）
  const src = dexSources(k);
  g.fillStyle = '#ffd27a'; g.beginPath(); g.moveTo(x + 44, y + 12); g.lineTo(x + 52, y + 18); g.lineTo(x + 44, y + 24); g.closePath(); g.fill();
  if (!src.length) { // まだどこからも出ない
    g.strokeStyle = '#8a8098'; g.lineWidth = 2; g.beginPath(); g.arc(x + 72, y + 13, 6, Math.PI, 0); g.stroke(); g.fillStyle = '#8a8098'; g.fillRect(x + 64, y + 13, 16, 12); g.fillStyle = '#2a2436'; g.fillRect(x + 71, y + 17, 2, 4); return; }
  const n = Math.floor((w - 60) / 38); src.slice(0, n).forEach((o, i) => { const px = x + 60 + i * 38; enemyPortrait(o.kind, px, y + 1, 30);
    const st = o.st, txt = st.length === 1 ? String(st[0]) : st[st.length - 1] - st[0] === st.length - 1 ? st[0] + '-' + st[st.length - 1] : st.join(',');
    dexDigits(txt, px + 15, y + 40); });
};

// 数字と「-」「,」を小さく（真ん中寄せ）
function dexDigits(txt, cx, y) {
  const wd = txt.length * 5; let xx = cx - wd / 2;
  for (const ch of txt) { if (ch === '-') { g.fillStyle = '#c8c0d8'; g.fillRect(xx, y - 1, 3, 1); } else if (ch === ',') { g.fillStyle = '#c8c0d8'; g.fillRect(xx + 1, y + 1, 1, 2); } else digitsC(+ch, xx, y, '#ffe29a'); xx += 5; }
}

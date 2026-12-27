// 夜明けの城 — 地下（試作 v2：探索・隠れる・直す・戦う）
// 移動 矢印/WASD ・ 調べる/使う E,Space ・ レンチ Z,J ・ ばね弓 X,K ・ 鳥 Q（光る仕掛け/敵をクリックでも）
'use strict';
const TS = 32, VWT = 20, VHT = 12, VW = VWT * TS, VH = VHT * TS;

// ================= 地図 =================
// # 天井 / w 壁 / M 苔 / n 小窓 / B 旗 / m 刻み線 / T 松明 / L レバー / G 重り / K 鍵掛け / R 武器棚 / E 出口の扉
// . 床 / s 藁 / S 藁のへり / p 水たまり / r 排水口 / | 鉄格子 / g 牢の格子扉 / x 大広間の格子扉 / d 横の扉
// o 樽 / c 木箱 / t 盆 / W 作業台 / Y 巻き上げ機 / H 鼠の量産機 / P 柱
const A = ['####################', '#mnMwGwLwTwBwwTwKwT#', '#sS..|.............#', '#S...|......c......#', '#....|.........o...#', '#....g.............d', '#....|..o..........#', '#..r.|.........c...#', '#....|......o......#', '#...t|.............#', '#....|.............#', '####################'];
const B = ['####################', '#wwwwwTwRwwwwTwwnww#', '#..W...............#', '#..................#', '#.....o.......c....#', '...................#', '#..................#', '#....c.........o...#', '#..................#', '#........t.........#', '#..................#', '#########..#########'];
const D = ['#wwTwwwwBwwwwTwwwww#', '#................c.#', '#..P.....P.....P...#', '#..................#', '#...................', '#...................', '#..P.....P.....P...#', '#..................#', '#.Y................#', '#................o.#', '#..................#', '#########xx#########'];
const C = ['#wwwTwwww..wwwTwwww#', '#..................#', '#.cc..o......oo....#', '#........H.........#', '...................#', '...................#', '#.o.....c.....cc...#', '#..................#', '#....t.........o...#', '#..................#', '#..cc.........o....#', '####################'];
const E = [];
{
  const top = ('#' + 'w'.repeat(38) + '#').split('');
  top[9] = top[10] = 'x'; top[30] = 'E'; [4, 15, 24, 35].forEach(x => top[x] = 'T'); top[20] = 'B';
  E.push(top.join(''));
  for (let y = 25; y <= 35; y++) { const r = ('#' + '.'.repeat(38) + '#').split(''); if (y === 28 || y === 33) { r[10] = r[29] = 'P'; } E.push(r.join('')); }
  E.push('#'.repeat(40));
}
const F = [ // 東棟：兵舎（上）と犬舎（下）。v9で追加
  '####################',
  'wwTwwwBwwwTwwwwBwTw#',
  '.......o......c....#',
  '...................#',
  '...c.........o.....#',
  '...................#',
  '.........t.........#',
  '...o..........c....#',
  '...................#',
  '..k........o.......#',
  '..........c........#',
  '##########..########',
  'wwTwwwwwww..wwwTwww#',
  '...................#',
  '..c......o.....k...#',
  '...................#',
  '...................#',
  '...................#',
  '..o.......c........#',
  '...................#',
  '....t.........o....#',
  '...................#',
  '..k.......c.....o..#',
  '####################'];
let MAP = [...A.map((r, i) => r + B[i] + F[i]), ...D.map((r, i) => r + C[i] + F[12 + i]), ...E.map(r => r + '#'.repeat(20))].map(r => r.split(''));
MAP[5][39] = 'q'; MAP[16][39] = '.'; MAP[17][39] = '.'; MAP[3][58] = 'J';
// v10：東棟の南に鋳造所（番犬がいる）。番犬を倒すまで、犬舎から兵舎への口は鉄格子で閉じている
for (let y = 24; y <= 36; y++) for (let x = 40; x <= 59; x++) MAP[y][x] = '#';
for (let x = 41; x <= 58; x++) MAP[24][x] = 'w'; for (let y = 25; y <= 35; y++) for (let x = 41; x <= 58; x++) MAP[y][x] = '.';
for (const x of [43, 48, 53, 57]) MAP[24][x] = 'T'; MAP[23][45] = MAP[23][46] = MAP[24][45] = MAP[24][46] = '.';
for (const [x, y] of [[44, 29], [55, 29], [44, 33], [55, 33]]) MAP[y][x] = 'P';
for (const [x, y] of [[42, 26], [57, 34], [50, 35]]) MAP[y][x] = 'k'; for (const [x, y] of [[57, 26], [42, 35], [52, 26]]) MAP[y][x] = 'c'; MAP[30][42] = 'o';
MAP[11][50] = MAP[11][51] = 'Z'; // 兵舎から工房への閂扉、倉庫から犬舎への口、巻き上げ機の取っ手
let MW = MAP[0].length, MH = MAP.length, STAGE = 1;
// ステージ2以降は stage2.js がこのフックに中身を入れる
const HOOK = {};
const FOES = {}; // foes.js が中身を入れる（どの面でも出る敵・中ボス）
const at = (x, y) => (MAP[y] && MAP[y][x]) || '#';

// ================= 読み込み =================
const IMG = {};
const NAMES = ['pump', 'girl', 'guard', 'warguard', 'bird', 'lantern', 'tiles', 'props', 'props2', 'icons', 'icons2', 'rat', 'ratmachine', 'boss', 'pillar', 'wrench', 'crossbow'];
// 1ファイル版では絵を window.EMBED に埋め込んである。フォルダ版では assets/ から読む
const load = n => new Promise(res => { const i = new Image(); i.onload = () => { IMG[n] = i; res(); }; i.onerror = () => res(); i.src = (window.EMBED && window.EMBED[n]) || `assets/${n}.png`; });
const atlasReady = typeof ATLAS !== 'undefined' ? Promise.resolve() : new Promise(r => { const sc = document.createElement('script'); sc.src = 'js/atlas.js'; sc.onload = r; document.head.appendChild(sc); });

const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const buf = document.createElement('canvas'); buf.width = VW; buf.height = VH; let g = buf.getContext('2d');
let SCALE = 2;
function resize() {
  const T = window.TOUCH && document.getElementById('tc'), s = Math.min((T && T.clientWidth || innerWidth) / VW, (T && T.clientHeight || innerHeight) / VH); // スマホは、拡大やアドレスバーで変わらない枠の大きさを使う
  if (window.TOUCH) { const d = Math.min(3, devicePixelRatio || 1); SCALE = s; cv.style.width = VW * s + 'px'; cv.style.height = VH * s + 'px'; const w = Math.round(VW * s * d), h = Math.round(VH * s * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
  else { SCALE = s >= 1 ? Math.floor(s) : s; cv.width = VW * SCALE; cv.height = VH * SCALE; }
  ctx.imageSmoothingEnabled = false;
}
addEventListener('resize', resize);

// ================= 音 =================
let AC = null; if (!window.AudioContext && window.webkitAudioContext) window.AudioContext = window.webkitAudioContext;
// 同じ音が同じ瞬間（0.04秒以内）に重なったら、一つだけ鳴らす。何百発も当たると毎秒数千個の音を作って重くなっていた
const SNDT = new Map(); let SNDN = 0; const SNDC = { on: true };
function sndDup(k) { if (!SNDC.on) return false; const t = performance.now(); if (t - (SNDT.get(k) || -1e9) < 40) return true; if (SNDT.size > 400) SNDT.clear(); SNDT.set(k, t); SNDN++; return false; }
function tone(f0, f1, dur, type = 'square', vol = .06, delay = 0) {
  if (sndDup((f0 / 12 | 0) + type + (dur * 50 | 0) + '_' + (delay * 40 | 0))) return;
  try { AC = AC || new AudioContext(); const t = AC.currentTime + delay, o = AC.createOscillator(), v = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0005, t + dur); o.connect(v); v.connect(AC.destination); o.start(t); o.stop(t + dur + .02); } catch (e) { }
}
const NBUF = new Map(); // 雑音の波形は、長さごとに一度だけ作って使い回す
function noise(dur, vol = .05, hp = 800, delay = 0) {
  if (sndDup('n' + (dur * 50 | 0) + '_' + hp + '_' + (delay * 40 | 0))) return;
  try { AC = AC || new AudioContext(); const n = AC.createBufferSource(), len = Math.max(1, AC.sampleRate * dur | 0); let b = NBUF.get(len); if (!b) { b = AC.createBuffer(1, len, AC.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len); if (NBUF.size > 60) NBUF.clear(); NBUF.set(len, b); } const f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; const v = AC.createGain(); v.gain.value = vol; n.buffer = b; n.connect(f); f.connect(v); v.connect(AC.destination); n.start(AC.currentTime + delay); } catch (e) { }
}
const SFX = {
  step: () => noise(.04, .02, 1800), pick: () => { tone(880, 1320, .12, 'triangle', .07); tone(1320, 1760, .15, 'triangle', .05, .08); },
  wind: () => { for (let k = 0; k < 6; k++) tone(1400, 1100, .03, 'square', .03, k * .07); }, flap: () => noise(.06, .03, 2500),
  lever: () => { tone(180, 90, .18, 'square', .07); noise(.15, .05, 400); }, gate: () => { for (let k = 0; k < 8; k++) tone(70 + k * 6, 60, .12, 'sawtooth', .04, k * .09); noise(.9, .04, 200); },
  alert: () => { tone(660, 660, .08, 'square', .06); tone(880, 880, .12, 'square', .06, .1); }, clank: () => { tone(220, 160, .1, 'square', .04); },
  door: () => { tone(120, 70, .6, 'sawtooth', .04); noise(.5, .03, 300); }, swing: () => noise(.1, .05, 3000),
  hit: () => { tone(520, 260, .08, 'square', .07); noise(.06, .05, 1500); }, armor: () => { tone(900, 700, .05, 'square', .05); tone(1300, 1000, .05, 'triangle', .04, .03); },
  bolt: () => { tone(300, 900, .06, 'triangle', .06); noise(.05, .03, 4000); }, thunk: () => tone(160, 90, .07, 'square', .05),
  squeak: () => tone(1800 + Math.random() * 400, 1200, .06, 'square', .03), hurt: () => { tone(330, 160, .25, 'sawtooth', .07); },
  heal: () => { tone(660, 990, .15, 'triangle', .06); tone(990, 1320, .2, 'triangle', .05, .1); },
  craft: () => { for (let k = 0; k < 10; k++) tone(900 + k * 40, 700, .03, 'square', .03, k * .06); tone(1320, 1760, .3, 'triangle', .06, .65); },
  hiss: () => noise(.5, .05, 2500), stomp: () => { tone(80, 40, .2, 'sine', .12); noise(.12, .05, 200); },
  slam: () => { tone(70, 30, .5, 'sine', .2); noise(.4, .1, 100); }, wound: () => { for (let k = 0; k < 8; k++) tone(500 - k * 40, 300 - k * 30, .06, 'square', .04, k * .08); },
  boom: () => { tone(60, 25, .8, 'sine', .2); noise(.8, .08, 80); },
};

// ================= 状態 =================
const S = { gearInDrain: true, lever: false, gate: false, keyOnHook: true, hasKey: false, sideDoor: false, rack: true, frame: false, springTaken: false, spring: false, crossbow: false,
  bolts: 0, bossGate: false, bossLock: false, bossDead: false, windKey: false, windKeyDrop: null, exit: false, trays: {}, cracks: {}, checkpoint: 'cell',
  gears: 0, mats: { oldlamp: 0, spring2: 0, tin: 0, ratchet: 0, wood: 0, nail: 0, goldgear: 0, core: 0, magnet: 0, powder: 0, can: 0 }, up: { hp: 0, dmg: 0, quiver: 0, wing: 0, rapid: 0, wrench: 0, power: 0, reach: 0, shock: 0, twin: 0, spread: 0, fire: 0, homing: 0, bigbomb: 0, steam: 0 },
  heart: 0, bombs: false, seen: {}, known: {}, notes: [], propHit: {}, playT: 0 };
const boltCap = () => S.up.quiver ? 20 : 10, boltDmg = () => S.up.dmg ? 4 : 3, maxHp = () => 3 + (S.grow ? S.grow.hp : 0) + (window.vitalAdd ? vitalAdd() : 0);
function addBolts(n) { S.bolts = Math.min(boltCap(), S.bolts + n); }
// ボルトが尽きたら、木片1＋釘1から自動で4本つくる
function autoBolts() { if (S.bolts > 0 || !S.mats.wood || !S.mats.nail) return false; S.mats.wood--; S.mats.nail--; addBolts(4); SFX.wind(); return true; }
const reserve = () => Math.min(S.mats.wood, S.mats.nail) * 4;
function solidAt(tx, ty) {
  const c = at(tx, ty);
  if (HOOK.solid) { const r = HOOK.solid(c, tx, ty); if (r !== undefined) return r; }
  if (c === 'g') return !S.gate;
  if (c === 'x') return !(S.bossGate && !S.bossLock);
  if (c === 'd') return !S.sideDoor;
  if (c === 'q') return !S.latch;
  if (c === 'Z') return !(S.mid && S.mid[STAGE]);
  if (c === 'J') return true;
  if (c === 'P') return (S.cracks[tx + ',' + ty] || 0) < 2;
  return '#wMnBmTLGKREDo|ctWYHk'.includes(c);
}
function blocksSight(tx, ty) { const c = at(tx, ty); if (HOOK.sight) { const r = HOOK.sight(c, tx, ty); if (r !== undefined) return r; } if (c === 'd') return !S.sideDoor; if (c === 'q') return !S.latch; if (c === 'P') return solidAt(tx, ty); return '#wMnBmTLGKREocHk'.includes(c); }

// ================= 登場するもの =================
const girl = { idleT: 0, bombCd: 0, x: 2.5 * TS, y: 5.6 * TS, dir: 'down', t: 0, moving: false, hasGear: false, stepT: 0, hp: 3, maxHp: 3, inv: 0, kx: 0, ky: 0, atk: 0, atkCd: 0, shootCd: 0, hitList: null };
const bird = { st: 'broken', x: 2.3 * TS, y: 3.0 * TS, tx: 0, ty: 0, t: 0, target: null, cd: 0 };
const guard = { x: 8 * TS, y: 5.0 * TS, dir: 'right', t: 0, path: [[7.5, 5.0], [17.5, 5.0], [17.5, 9.2], [10.5, 9.2], [10.5, 5.0]], wp: 1, sp: 30, alert: 0, carry: false, pause: 0 };
const sleeper = { x: 34.5 * TS, y: 3.2 * TS };
const enemies = [];
const bolts = [], pickups = [], parts = [], rings = [];
let mode = 'intro', fade = 1, time = 0, shake = 0, endT = 0, hitStop = 0, bossBar = 0;
const cam = { x: 0, y: 0 };

function makeRat(x, y, home) { return { kind: 'rat', x, y, hp: 3, st: 'idle', t: 0, vx: 0, vy: 0, cd: 0, stun: 0, dir: 1, flash: 0, home }; }
function makeWar(x, y, dir) { return { kind: 'war', x, y, px: x, py: y, pdir: dir, hp: 18, maxHp: 18, st: 'post', t: 0, dir, vx: 0, vy: 0, stun: 0, flash: 0, step: 0 }; }
function makeMachine(x, y) { return { kind: 'machine', x, y, hp: 24, maxHp: 24, t: 0, spawnT: 3, flash: 0, st: 'on' }; }
function makeBoss(x, y) { return { kind: 'boss', x, y, hx: x, hy: y, hp: 500, maxHp: 500, st: 'sleep', t: 0, vx: 0, vy: 0, stun: 0, flash: 0, vuln: 0, chargeT: 5, spinT: 9, ring: null, dashDir: [0, 0], step: 0 }; }
const S1_FIXED = [
  { id: 'm1', k: 'machine', x: 29.5, y: 15.9 }, { id: 'm2', k: 'machine', x: 53.5, y: 17.9 },
  { id: 'w1', k: 'war', x: 6.5, y: 15.6, d: 'down' }, { id: 'w2', k: 'war', x: 13.5, y: 19.6, d: 'left' },
  { id: 'w3', k: 'war', x: 46.5, y: 19.6, d: 'left' }, { id: 'w4', k: 'war', x: 44.5, y: 5.6, d: 'right' }, { id: 'w5', k: 'war', x: 54.5, y: 7.6, d: 'left' },
];
function s1make(sp) { const n = sp.k === 'machine' ? makeMachine(sp.x * TS, sp.y * TS) : makeWar(sp.x * TS, sp.y * TS, sp.d); n.sid = sp.id; return n; }
function spawnEnemies() {
  enemies.length = 0;
  enemies.push(makeRat(30 * TS, 8 * TS), makeRat(33 * TS, 9.5 * TS), makeRat(45 * TS, 15 * TS), makeRat(50 * TS, 20 * TS), makeRat(47 * TS, 4 * TS), makeRat(53 * TS, 9 * TS));
  for (const sp of S1_FIXED) enemies.push(s1make(sp));
  if (!S.bossDead) enemies.push(makeBoss(20 * TS, 30.5 * TS));
}

// ================= 入力 =================
const keys = {};
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); if (keys[k]) return; keys[k] = true;
  if (k === 'e' || k === 'z') dbgKey(k);
  if (mode === 'play' && HOOK.frozen && HOOK.frozen()) return;
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (mode === 'end') { if ((k === 'r' || k === 'enter' || k === 'e') && endT > 5) { if (window.afterEnd) afterEnd(); else location.reload(); } return; }
  if (k === 'tab') e.preventDefault();
  if (mode === 'craft') { craftKey(k); return; }
  if ((k === 'i' || k === 'tab') && mode === 'play' && window.openEquip) { openEquip(false); return; }
  if (k === 'e' || k === ' ' || k === 'enter') interact();
  if (k === 'z' || k === 'j') attack();
  if (k === 'x' || k === 'k') shoot();
  if (k === 'c' || k === 'l') throwBomb();
  if (k === 'q') sendBird(autoBirdTarget());
  if ((e.code === 'BracketLeft' || k === '[') && mode === 'play') spdSet(-1); if ((e.code === 'BracketRight' || k === ']') && mode === 'play') spdSet(1);
});
addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
// 離した信号が届かないとき（別の窓へ切り替えた・日本語入力や Shift で文字が変わった）に、押しっぱなしにならないようにする
{ const byCode = {}; addEventListener('keydown', e => { if (e.code) byCode[e.code] = e.key.toLowerCase(); }, true);
  addEventListener('keyup', e => { if (e.code && byCode[e.code]) { keys[byCode[e.code]] = false; delete byCode[e.code]; } }, true);
  const clr = () => { for (const k in keys) keys[k] = false; }; addEventListener('blur', clr); document.addEventListener('visibilitychange', () => { if (document.hidden) clr(); }); }
cv.addEventListener('pointerdown', e => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * VW + cam.x, y = (e.clientY - r.top) / r.height * VH + cam.y;
  if (mode === 'end') { if (endT > 5) { if (window.afterEnd) afterEnd(); else location.reload(); } return; }
  if (mode === 'play' && !window.TOUCH && typeof MENU_BTN !== 'undefined') { const px = (e.clientX - r.left) / r.width * VW, py = (e.clientY - r.top) / r.height * VH, b = MENU_BTN; if (px >= b.x && px < b.x + b.w && py >= b.y && py < b.y + b.h) { openEquip(false); return; } }
  if (mode === 'craft' && (e.clientX - r.left) / r.width * VW > VW - 54 && (e.clientY - r.top) / r.height * VH < 24) { craftKey('q'); return; }
  if (mode === 'craft') { const px = (e.clientX - r.left) / r.width * VW, py = (e.clientY - r.top) / r.height * VH, i = craftCells.findIndex(c => !c.ghost && px >= c.x && px < c.x + c.w && py >= c.y && py < c.y + c.h); if (i >= 0) { if (i === craftSel || craftCells[i].now) { craftSel = i; craftKey('e'); } else craftSel = i; } return; }
  if (mode !== 'play') return;
  const lev = leverTargets().find(t => Math.abs(t.x - x) < 18 && Math.abs(t.y - y) < 18);
  if (lev) return sendBird(lev);
  const en = enemies.filter(n => n.hp > 0 && n.kind !== 'machine').find(n => Math.hypot(n.x - x, n.y - 16 - y) < 28);
  if (en) sendBird({ enemy: en });
});

// ================= 調べる・作る =================
const near = (px, py, r = 34) => Math.hypot(girl.x - px, girl.y - py) < r;
function interactables() {
  const L = [], P = (x, y) => [x * TS, y * TS];
  if (STAGE === 1) stage1Interact(L, P); else if (HOOK.interact) HOOK.interact(L, P);
  if (window.secretInteract) secretInteract(L);
  for (const [k, xy] of Object.entries(TRAYS)) if (!S.trays[k] && girl.hp < girl.maxHp) L.push({ p: xy, act: () => { S.trays[k] = 1; girl.hp = Math.min(girl.maxHp, girl.hp + 1); SFX.heal(); burst(xy[0], xy[1] - 10, '#ffe29a'); } });
  for (const p of pickups) if (!AUTO.includes(p.kind)) L.push({ p: [p.x, p.y + 4], pick: true, act: () => { const k = pickups.indexOf(p); if (k >= 0) { pickups.splice(k, 1); collect(p); } } });
  return L;
}
function stage1Interact(L, P) {
  if (S.gearInDrain) L.push({ p: P(3.5, 7.6), act: () => { S.gearInDrain = false; girl.hasGear = true; SFX.pick(); burst(3.5 * TS, 7.5 * TS, '#ffd27a'); } });
  if (bird.st === 'broken') L.push({ p: [bird.x, bird.y + 6], act: girl.hasGear ? repairBird : () => { SFX.clank(); bird.poke = .5; } });
  L.push({ p: P(1.6, 2.8), act: () => rest('cell'), rest: true });
  if (S.keyOnHook) L.push({ p: P(16.5, 2.3), act: () => { S.keyOnHook = false; S.hasKey = true; SFX.pick(); dirty = true; } });
  if (!S.sideDoor && S.hasKey) L.push({ p: P(18.6, 5.6), act: () => { S.sideDoor = true; S.hasKey = false; SFX.door(); shake = 3; dirty = true; } });
  if (S.rack) L.push({ p: P(28.5, 2.2), act: () => { S.rack = false; S.frame = true; SFX.pick(); dirty = true; see('frame'); } });
  if (!S.springTaken) L.push({ p: [sleeper.x, sleeper.y + 4], act: () => { S.springTaken = true; S.spring = true; see('spring'); SFX.wind(); burst(sleeper.x, sleeper.y - 20, '#ffd27a'); } });
  L.push({ p: P(23.5, 3.2), act: workbench, bench: true });
  if (!S.bossGate) L.push({ p: P(2.5, 21.2), act: () => { if (!S.crank) { SFX.clank(); S.crankHint = 2.5; return; } S.bossGate = true; S.crank = false; SFX.gate(); shake = 4; dirty = true; } });
  if (!S.crankTaken) L.push({ p: P(58.5, 4.2), act: () => { S.crankTaken = true; S.crank = true; SFX.pick(); burst(58.5 * TS, 3.6 * TS, '#ffd27a', 20); dirty = true; } });
  if (!S.latch) L.push({ p: P(40.4, 5.7), act: () => { S.latch = true; SFX.door(); shake = 3; dirty = true; } });
  if (S.windKeyDrop) L.push({ p: S.windKeyDrop, act: () => { S.windKey = true; S.windKeyDrop = null; S.exit = true; S.bossLock = false; SFX.craft(); dirty = true; burst(girl.x, girl.y - 30, '#ffd27a', 30); } });
}
let TRAYS = {};
function scanTrays() { TRAYS = {}; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (at(x, y) === 't') TRAYS[x + ',' + y] = [x * TS + 16, y * TS + 30]; }
scanTrays();
function interact() {
  if (mode === 'intro') { mode = 'play'; return; }
  if (mode !== 'play') return;
  const t = interactables().filter(o => near(o.p[0], o.p[1])).sort((a, b) => Math.hypot(girl.x - a.p[0], girl.y - a.p[1]) - Math.hypot(girl.x - b.p[0], girl.y - b.p[1]))[0];
  if (t) return t.act();
  if (bird.st === 'shoulder') sendBird(autoBirdTarget());
}
function repairBird() { girl.hasGear = false; bird.st = 'wind'; bird.t = 0; SFX.wind(); setTimeout(() => { bird.st = 'hop'; bird.t = 0; SFX.flap(); }, 900); }
function workbench() { rest('bench'); mode = 'craft'; craftSel = 0; }
function rest(where) {
  S.checkpoint = where;
  // 休むと、止めた戦闘用番兵のゼンマイがまた巻き上がる（暴走核を稼げる）
  if (girl.hp < girl.maxHp || bird.cd > 0) SFX.heal();
  girl.maxHp = maxHp(); girl.hp = girl.maxHp; bird.cd = 0;
  burst(girl.x, girl.y - 24, '#ffe29a', 8);
}

// ================= 鳥 =================
function leverTargets() { if (STAGE !== 1) return HOOK.birdTargets ? HOOK.birdTargets() : []; return S.lever ? [] : [{ x: 7.5 * TS, y: 1.55 * TS, act: pullLever, lever: true }]; }
function autoBirdTarget() {
  const lv = leverTargets().find(t => Math.hypot(girl.x - t.x, girl.y - t.y) < 8 * TS); if (lv) return lv;
  const en = enemies.filter(n => n.hp > 0 && n.kind !== 'machine' && n.st !== 'sleep' && Math.hypot(n.x - girl.x, n.y - girl.y) < 7 * TS).sort((a, b) => Math.hypot(a.x - girl.x, a.y - girl.y) - Math.hypot(b.x - girl.x, b.y - girl.y))[0];
  return en ? { enemy: en } : null;
}
function sendBird(t) {
  if (!t || bird.st !== 'shoulder' || mode !== 'play' || bird.cd > 0) return;
  bird.st = 'fly'; bird.target = t; bird.t = 0; SFX.flap();
}
function pullLever() { S.lever = true; SFX.lever(); shake = 2; dirty = true; setTimeout(() => { S.gate = true; dirty = true; SFX.gate(); shake = 4; for (let k = 0; k < 14; k++) burst(5.5 * TS, 5.2 * TS, '#8a94a8', 1); }, 600); }

// ================= 戦う =================
const DV = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
const wrenchDmg = () => 2 + (S.up.power ? 1 : 0) + (S.up.wrench ? 2 : 0);
function meleeHit(n, h) {
  damage(n, wrenchDmg(), girl.x, girl.y, S.up.wrench ? 'twrench' : 'wrench');
  if (S.up.power) { for (let k = 0; k < 8; k++) sparks(h.x, h.y, '#ffb060', 1); shake = Math.max(shake, 2); }
  if (S.up.wrench) burst(h.x, h.y, '#ffd27a', 6);
  if (S.up.shock) { // 雷の歯車：当たった所から電撃が広がり、まわりの敵をしびれさせる
    shocks.push({ x: h.x, y: h.y, t: 0 }); SFX.zap ? SFX.zap() : noise(.12, .05, 3000);
    for (const m of enemies) { if (m === n || m.hp <= 0 || m.st === 'sleep') continue; const q = enemyHitbox(m); if (Math.hypot(q.x - h.x, q.y - h.y) < 52) { damage(m, 1, h.x, h.y, 'wrench'); if (!BIG.includes(m.kind)) m.stun = Math.max(m.stun || 0, .5); shocks.push({ x: q.x, y: q.y, t: 0, from: [h.x, h.y] }); } }
    if (!BIG.includes(n.kind)) n.stun = Math.max(n.stun || 0, .35);
  }
}
const shocks = [], BIG = ['boss', 'pboss', 'valve'];
// ---- デバッグ：1面の牢（はじまりの檻）の中にいるときだけ、E E Z Z E Z E Z を3秒以内に押すと、全部そろった状態になる。もう一度押すと次のステージへ ----
const inCell = () => STAGE === 1 && mode === 'play' && girl.x < 5 * TS && girl.y > TS && girl.y < 11 * TS;
let dbgBuf = [];
function dbgKey(k) {
  if (!inCell()) { dbgBuf = []; return; }
  const now = performance.now(); dbgBuf.push([k, now]); dbgBuf = dbgBuf.filter(a => now - a[1] < 3000).slice(-8);
  if (dbgBuf.map(a => a[0]).join('') === 'eezzezez') { dbgBuf = []; setTimeout(debugMode, 0); }
}
function applyDebug() {
  S.crossbow = true; S.bombs = true; for (const k in S.up) S.up[k] = 1; S.up.hp = 9; S.heart = 1;
  for (const m in S.mats) S.mats[m] = Math.max(S.mats[m], ['oldlamp', 'spring2', 'tin', 'ratchet', 'can'].includes(m) ? 1 : 20); S.gears = Math.max(S.gears, 50); S.bolts = boltCap();
  RECIPES.forEach(r => S.known[r.id] = 1); for (const m of ['gear', 'wood', 'nail', 'powder', 'goldgear', 'core', 'magnet', 'can', 'oldlamp', 'spring2', 'tin', 'ratchet']) S.seen[m] = 1;
  if (bird.st === 'broken' || bird.st === 'wind') { bird.st = 'shoulder'; bird.cd = 0; }
  girl.maxHp = maxHp(); girl.hp = girl.maxHp;
}
function debugMode() {
  if (S.debug && (mode === 'play' || mode === 'craft')) { const f = window['startStage' + (STAGE + 1)]; if (f) { f(); applyDebug(); return; } }
  S.debug = 1; applyDebug(); if (mode === 'craft') mode = 'play'; SFX.craft(); shake = 4; burst(girl.x, girl.y - 30, '#ff6a6a', 40);
}
function attack() {
  if (mode !== 'play' || girl.atkCd > 0) return;
  girl.atk = .22; girl.atkCd = .42; girl.hitList = new Set(); SFX.swing();
}
function shoot() {
  if (mode !== 'play' || !S.crossbow || girl.shootCd > 0) return;
  if (S.bolts <= 0 && !autoBolts()) { SFX.clank(); girl.shootCd = .3; return; }
  let [dx, dy] = DV[girl.dir];
  let best = null, bd = 1e9;
  for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const ex = n.x - girl.x, ey = n.y - 14 - (girl.y - 18), d = Math.hypot(ex, ey); if (d > 300) continue; if ((ex * dx + ey * dy) / d > .82 && d < bd) { bd = d; best = [ex / d, ey / d]; } }
  if (best) [dx, dy] = best;
  const ox = girl.x + dx * 10, oy = girl.y - 18 + dy * 6, px = -dy, py = dx;
  const lanes = S.up.twin ? [-5, 5] : [0], angs = S.up.spread ? [0, -.24, .24] : [0];
  for (const a of angs) { const c = Math.cos(a), s2 = Math.sin(a), vx = (dx * c - dy * s2) * 300, vy = (dx * s2 + dy * c) * 300;
    for (const l of a ? [0] : lanes) bolts.push({ x: ox + px * l, y: oy + py * l, vx, vy, life: 1.2, hits: new Set(), dmg: a || S.up.twin ? Math.max(2, boltDmg() - 1) : 0, side: !!a }); }
  for (let k = 0; k < 5; k++) sparks(ox + dx * 6, oy + dy * 6, S.up.fire ? '#ff9a4d' : '#ffe29a', 1);
  S.bolts--; girl.shootCd = S.up.rapid ? .38 : .55; SFX.bolt();
}
function enemyHitbox(n) {
  if (HOOK.hitbox && HOOK.hitbox[n.kind]) return HOOK.hitbox[n.kind](n);
  if (FOES[n.kind]) return FOES[n.kind].hit(n);
  if (n.kind === 'rat') return { x: n.x, y: n.y - 5, r: 9 };
  if (n.kind === 'war') return { x: n.x, y: n.y - 22, r: 13 };
  if (n.kind === 'machine') return { x: n.x, y: n.y - 14, r: 16 };
  return { x: n.x, y: n.y - 34, r: 26 };
}
// 武器ごとの弾き飛ばしの強さ。はじきの効果が付いていない遠距離武器は 0.25 倍（近接と使い魔は 1）
var KBK = 1; const gunKB = f => f && f.knock ? 1 : .25;
function damage(n, amt, fromX, fromY, kind) {
  if (n.hp <= 0 || n.st === 'sleep') return;
  // 属性の効き方（炎系に炎と氷、雪系に氷、電気系に雷は効かない）
  if (window.elemMul) { const em = elemMul(n, kind); if (em === 0) { if (!(n.immT > time)) { n.immT = time + .4; sparks(n.x, enemyHitbox(n).y, '#9a9aaa', 4); } return; } amt *= em; }
  let mul = 1, armored = false;
  if (n.kind === 'war') {
    const fv = DV[n.dir], ux = fromX - n.x, uy = fromY - n.y, d = Math.hypot(ux, uy) || 1;
    if ((ux * fv[0] + uy * fv[1]) / d < -.3) { mul = 3; n.stun = Math.max(n.stun, .7); burst(n.x - fv[0] * 8, n.y - 30, '#ffd27a', 10); } // 背中のゼンマイ鍵に当たった
  }
  if (FOES[n.kind] && FOES[n.kind].armor) { const a = FOES[n.kind].armor(n, kind, fromX, fromY); mul = a.mul; armored = a.armored; if (mul === 0) { SFX.armor(); sparks(n.x, enemyHitbox(n).y, '#cfd6e6', 5); return; } }
  else if (HOOK.armor && HOOK.armor[n.kind]) { const a = HOOK.armor[n.kind](n, kind); mul = a.mul; armored = a.armored; if (mul === 0) { SFX.armor(); sparks(n.x, enemyHitbox(n).y, '#cfd6e6', 5); return; } }
  else if (n.kind === 'boss') { if (n.vuln > 0) mul = 1.5; else { mul = kind === 'bomb' ? .7 : .45; armored = true; } }
  const quiet = kind === 'fire' || kind === 'poison'; // 燃える・毒の継続ダメージは、止まりも音もなし
  n.hp -= amt * mul; n.flash = .12; if (!quiet && kind !== 'shock' && kind !== 'light') hitStop = .05; /* 電撃の追加ダメージは、元の一撃がもう止めている。ここでも止めると、連射のとき5コマのうち4コマが止まる */
  const ux = n.x - fromX, uy = n.y - fromY, d = Math.hypot(ux, uy) || 1;
  const kb = (n.kind === 'rat' ? 220 : n.kind === 'war' ? 90 : FOES[n.kind] ? FOES[n.kind].kb || 0 : 0) * (kind === 'heavy' ? 2.2 : 1) * KBK; n.vx += ux / d * kb; n.vy += uy / d * kb;
  if (!quiet) armored ? SFX.armor() : SFX.hit();
  sparks(n.x, enemyHitbox(n).y, armored ? '#cfd6e6' : '#ffb060', armored ? 6 : 10);
  if (n.hp <= 0) defeat(n);
}
function defeat(n) {
  n.hp = 0; n.t = 0;
  if (FOES[n.kind]) return FOES[n.kind].defeat(n);
  if (HOOK.defeat && HOOK.defeat[n.kind]) return HOOK.defeat[n.kind](n);
  if (n.kind === 'rat') SFX.squeak();
  if (n.kind === 'war') { SFX.wound(); n.st = 'down'; drop('gear', n.x - 10, n.y + 6, 2); drop('nail', n.x + 10, n.y + 6, 2); if (LKR(.25)) drop('core', n.x, n.y - 4, 1); }
  if (n.kind === 'machine') { SFX.boom(); shake = 5; n.st = 'broken'; drop('nail', n.x - 14, n.y + 14, 3); drop('gear', n.x + 14, n.y + 14, 3); if (LKR(.3)) drop('goldgear', n.x, n.y + 30, 1); for (const r of enemies) if (r.kind === 'rat' && r.home) r.hp = Math.min(r.hp, 0); }
  if (n.kind === 'boss') { n.st = 'dying'; n.t = 0; SFX.boom(); shake = 8; S.bossDead = true; }
}
function hurtGirl(amt, fx, fy) {
  if (girl.inv > 0 || mode !== 'play') return;
  girl.hp -= amt; girl.inv = 1.1; shake = 5; hitStop = .08; SFX.hurt();
  const ux = girl.x - fx, uy = girl.y - fy, d = Math.hypot(ux, uy) || 1; girl.kx = ux / d * 220; girl.ky = uy / d * 220;
  burst(girl.x, girl.y - 20, '#ff6a5a', 10);
  if (girl.hp <= 0 && S.heart > 0) { S.heart--; girl.hp = 1; girl.inv = 2.2; SFX.craft(); for (let k = 0; k < 30; k++) sparks(girl.x, girl.y - 20, k % 2 ? '#ffd27a' : '#ff6a5a', 1); return; }
  if (girl.hp <= 0) { mode = 'fall'; fade = 0; }
}
// 復活した場所が壁や柱の中だったら、いちばん近い、広く歩ける所へ出す（どの面でも）
function freeGirl() {
  const tx = girl.x / TS | 0, ty = (girl.y - 4) / TS | 0; if (!solidAt(tx, ty)) return;
  const room = (x, y) => { const s = new Set(), q = [[x, y]]; while (q.length && s.size < 40) { const [a, b] = q.pop(), k = a + ',' + b; if (s.has(k) || solidAt(a, b)) continue; s.add(k); q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } return s.size >= 25; };
  for (let r = 1; r < 9; r++) { let best = null, bd = 1e9; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { if (Math.max(Math.abs(x), Math.abs(y)) !== r || solidAt(tx + x, ty + y) || !room(tx + x, ty + y)) continue; const d = x * x + y * y; if (d < bd) { bd = d; best = [tx + x, ty + y]; } } if (best) { girl.x = best[0] * TS + 16; girl.y = best[1] * TS + 20; return; } }
}
function respawn() {
  if (HOOK.respawn && STAGE !== 1) return HOOK.respawn();
  const cp = S.checkpoint === 'bench' ? [24.5, 4.2] : [2.5, 6.0];
  girl.slowT = 0; girl.x = cp[0] * TS; girl.y = cp[1] * TS; girl.maxHp = maxHp(); girl.hp = girl.maxHp; girl.inv = 1.5; girl.dir = 'down'; girl.kx = girl.ky = 0;
  if (bird.st !== 'broken') { bird.st = 'shoulder'; bird.cd = 0; }
  // 暴走した機械は元の場所に戻る（止めたものは止まったまま）
  for (let i = enemies.length - 1; i >= 0; i--) if (enemies[i].kind === 'boss') enemies.splice(i, 1);
  if (window.resetMids) resetMids();
  if (!S.bossDead) { enemies.push(makeBoss(20 * TS, 30.5 * TS)); S.bossLock = false; }
  bolts.length = 0; rings.length = 0; dirty = true;
  mode = 'intro'; fade = 1;
}


// ================= 探索・素材・改造 =================
const FIXED_LOOT = { '15,4': 'oldlamp', '22,14': 'oldlamp', '34,4': 'tin', '23,22': 'spring2', '17,13': 'magnet', '54,2': 'ratchet', '50,22': 'goldgear' }; // 決まった樽・木箱の中身
const COMMON = ['bolt', 'gear', 'wood', 'nail', 'bread', 'powder'];
// 自動で拾うもの：いつもの小物に加えて、強化素材（金の歯車・炉心・古ランプなど）もすべて
const AUTO = COMMON.concat(['oldlamp', 'spring2', 'tin', 'ratchet', 'goldgear', 'core', 'magnet', 'can', 'frame', 'spring']);
const haveSpring2 = () => S.mats.spring2 > 0 || S.up.dmg || pickups.some(p => p.kind === 'spring2');
// 床の素材が増えすぎたら、近くの同じ素材にまとめる（数は減らない）。樽がひいた敵の武器・カードは、新しい24個まで残す
function drop(kind, x, y, n = 1) {
  if (pickups.length > 60 && kind !== 'bread' && AUTO.includes(kind)) { const q = pickups.find(p => p.kind === kind && !p.mag && Math.abs(p.x - x) < 200 && Math.abs(p.y - y) < 200); if (q) { q.n += n; return; } }
  const p = { kind, x, y, n, t: 0 }; unstick(p); pickups.push(p);
  if (window.BARREL_KILL && !AUTO.includes(kind)) { p.brl = 1; const L = pickups.filter(q => q.brl); if (L.length > 24) pickups.splice(pickups.indexOf(L[0]), 1); }
}
// 落とし物が壁にめり込んだり、壁の向こうに落ちたりしたら、少女が歩いて行ける一番近い床へ移す
let REACH = null, reachT = -1;
function reachMap() {
  if (REACH && reachT === time) return REACH;
  const W = MW, H = MH, seen = new Uint8Array(W * H), q = [];
  const sx = Math.floor(girl.x / TS), sy = Math.floor((girl.y - 4) / TS);
  const push = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const k = y * W + x; if (seen[k] || solidAt(x, y)) return; seen[k] = 1; q.push(k); };
  push(sx, sy); if (!q.length) for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) push(sx + dx, sy + dy);
  for (let i = 0; i < q.length; i++) { const x = q[i] % W, y = q[i] / W | 0; push(x + 1, y); push(x - 1, y); push(x, y + 1); push(x, y - 1); }
  reachT = time; return (REACH = seen);
}
function unstick(p, onlyWall) {
  if (typeof MW === 'undefined' || !MAP) return;
  const tx = Math.floor(p.x / TS), ty = Math.floor((p.y - 4) / TS);
  if (onlyWall && !solidAt(tx, ty)) return;
  const R = reachMap();
  if (tx >= 0 && ty >= 0 && tx < MW && ty < MH && R[ty * MW + tx]) {
    // 床の上でも壁ぎわに寄りすぎていたら少し離す
    const fx = p.x - tx * TS, fy = p.y - 4 - ty * TS;
    if (fx < 10 && !R[ty * MW + tx - 1]) p.x = tx * TS + 10; if (fx > TS - 10 && !R[ty * MW + tx + 1]) p.x = tx * TS + TS - 10;
    if (fy < 12 && !R[(ty - 1) * MW + tx]) p.y = ty * TS + 16; if (fy > TS - 6 && !R[(ty + 1) * MW + tx]) p.y = ty * TS + TS - 2;
    return;
  }
  let best = null, bd = 1e9;
  for (let r = 1; r < 40 && !best; r++) for (let y = ty - r; y <= ty + r; y++) for (let x = tx - r; x <= tx + r; x++) {
    if (Math.max(Math.abs(x - tx), Math.abs(y - ty)) !== r || x < 0 || y < 0 || x >= MW || y >= MH || !R[y * MW + x]) continue;
    const d = Math.hypot(x * TS + 16 - p.x, y * TS + 20 - p.y); if (d < bd) { bd = d; best = [x, y]; }
  }
  if (!best) return;
  // 同じ床に重ならないよう少しずらす
  const same = pickups.filter(q => Math.floor(q.x / TS) === best[0] && Math.floor((q.y - 4) / TS) === best[1]).length;
  p.x = best[0] * TS + 16 + ((same % 3) - 1) * 9; p.y = best[1] * TS + 20 + ((same / 3 | 0) % 2) * 6; p.stuck = false;
}
function collect(p) {
  if (p.kind === 'bolt') { if (S.crossbow) addBolts(p.n); else S.bolts += p.n; SFX.pick(); return; }
  if (p.kind === 'bread') { girl.hp = Math.min(girl.maxHp, girl.hp + 1); SFX.heal(); return; }
  if (p.kind === 'gear') S.gears += p.n; else S.mats[p.kind] = (S.mats[p.kind] || 0) + p.n;
  const rare = ['goldgear', 'core'].includes(p.kind), special = !['gear', 'wood', 'nail'].includes(p.kind);
  if (special) { SFX.craft(); burst(p.x, p.y - 16, rare ? '#ff9a6a' : '#ffd27a', rare ? 30 : 18); } else SFX.pick();
  see(p.kind);
}
// 素材を初めて手に入れたとき、材料の種類がすべてそろったレシピが解放される
function see(kind) {
  if (S.seen[kind]) return; S.seen[kind] = 1;
  for (const r of RECIPES) if (!S.known[r.id] && Object.keys(r.need).every(k => S.seen[k])) { S.known[r.id] = 1; S.notes.push({ icon: r.result || r.icon, t: 0 }); }
}
function hitProp(tx, ty, by = 1) { // by：近接は2（一回で壊れる）、飛び道具は1（二回）
  const k = tx + ',' + ty; S.propHit[k] = (S.propHit[k] || 0) + by; SFX.thunk();
  for (let i = 0; i < 5; i++) sparks(tx * TS + 16, ty * TS + 16, '#8a5a34', 1);
  if (S.propHit[k] < 2) return;
  if (MAP[ty][tx] === 'k') { S.kegs = S.kegs || {}; S.kegs[k] = 1; }
  MAP[ty][tx] = '.'; dirty = true; SFX.hit(); for (let i = 0; i < 14; i++) sparks(tx * TS + 16, ty * TS + 16, i % 2 ? '#7c5232' : '#5a3a22', 1);
  const wasKeg = MAP[ty][tx] === '.' && S.kegs && S.kegs[k];
  const cx = tx * TS + 16, cy = ty * TS + 26, f = (STAGE !== 1 && HOOK.loot && HOOK.loot[k]) || (STAGE === 1 && FIXED_LOOT[k]);
  if (S.kegs && S.kegs[k]) { drop('powder', cx, cy, 2); if (Math.random() < .5) drop('nail', cx + 8, cy, 1); return; }
  if (f && /^w\d+$/.test(f)) { drop(rollRank(+f.slice(1)), cx, cy, 1); drop('card', cx + 22, cy + 4, 1); SFX.craft(); burst(cx, cy - 10, '#ffd27a', 40); rings.push({ x: cx, y: cy, r: 70, t: 0, dur: .6, wave: true }); return; } // 特別な宝箱
  if (f) return drop(f, cx, cy, 1);
  const r = Math.random();
  drop('wood', cx - 8, cy, 1 + (Math.random() < .5));
  if (r < .5) drop('nail', cx + 8, cy, 1 + (Math.random() < .5)); else drop('gear', cx + 8, cy, 1 + (Math.random() < .3));
  if (Math.random() < .25) drop('bread', cx, cy + 8, 1);
}
// 作業台の改造（文字なし：できあがりのアイコンと、材料のアイコン×数）
// 作業台：武器ごとのアップグレード（威力・属性）。素材の種類を一度手に入れると解放される
const GROUPS = [['wrench', 'Z'], ['crossbow', 'X'], ['bomb', 'C'], ['bird', 'Q'], ['body', '']];
const RECIPES = [
  { id: 'twrench', g: 'wrench', icon: 'twrench', rare: 1, need: { goldgear: 2, nail: 2 }, done: () => S.up.wrench, make: () => { S.up.wrench = 1; } },
  { id: 'power', g: 'wrench', icon: 'gear', need: { gear: 4, nail: 3 }, done: () => S.up.power, make: () => { S.up.power = 1; } },
  { id: 'reach', g: 'wrench', icon: 'wood', need: { wood: 3, nail: 2 }, done: () => S.up.reach, make: () => { S.up.reach = 1; } },
  { id: 'shock', g: 'wrench', icon: 'core', rare: 1, need: { core: 1, gear: 3 }, done: () => S.up.shock, make: () => { S.up.shock = 1; } },
  { id: 'crossbow', g: 'crossbow', icon: 'crossbow', build: 1, need: { frame: 1, spring: 1 }, done: () => S.crossbow, make: () => { S.crossbow = true; S.bolts = Math.min(boltCap(), S.bolts + 4); } },
  { id: 'dmg', g: 'crossbow', icon: 'pierce', need: { spring2: 1, gear: 3 }, done: () => S.up.dmg, req: () => S.crossbow, make: () => { S.up.dmg = 1; } },
  { id: 'homing', g: 'crossbow', icon: 'homing', need: { magnet: 1, nail: 2 }, done: () => S.up.homing, req: () => S.crossbow, make: () => { S.up.homing = 1; } },
  { id: 'fire', g: 'crossbow', icon: 'fire', rare: 1, need: { core: 1, gear: 2, nail: 1 }, done: () => S.up.fire, req: () => S.crossbow, make: () => { S.up.fire = 1; } },
  { id: 'rapid', g: 'crossbow', icon: 'ratchet', need: { ratchet: 1, gear: 2 }, done: () => S.up.rapid, req: () => S.crossbow, make: () => { S.up.rapid = 1; } },
  { id: 'twin', g: 'crossbow', icon: 'arrow', need: { gear: 3, wood: 2, nail: 3 }, done: () => S.up.twin, req: () => S.crossbow, make: () => { S.up.twin = 1; } },
  { id: 'spread', g: 'crossbow', icon: 'cbolt', rare: 1, need: { goldgear: 1, gear: 2, nail: 2 }, done: () => S.up.spread, req: () => S.crossbow, make: () => { S.up.spread = 1; } },
  { id: 'quiver', g: 'crossbow', icon: 'quiver', need: { wood: 3, gear: 2 }, done: () => S.up.quiver, make: () => { S.up.quiver = 1; } },
  { id: 'bombs', g: 'bomb', icon: 'bomb', build: 1, need: { can: 1, powder: 2 }, done: () => S.bombs, make: () => { S.bombs = true; } },
  { id: 'bigbomb', g: 'bomb', icon: 'bigbomb', need: { gear: 4, nail: 2 }, done: () => S.up.bigbomb, req: () => S.bombs, make: () => { S.up.bigbomb = 1; } },
  { id: 'steam', g: 'bomb', icon: 'steam', rare: 1, need: { goldgear: 1, powder: 2 }, done: () => S.up.steam, req: () => S.bombs, make: () => { S.up.steam = 1; } },
  { id: 'wing', g: 'bird', icon: 'tin', need: { tin: 1, gear: 2 }, done: () => S.up.wing, make: () => { S.up.wing = 1; }, result: 'bird' },
  { id: 'lamp', g: 'body', icon: 'lamp_on', need: { oldlamp: 1, gear: 2 }, done: () => S.up.hp >= 2, make: () => { S.up.hp++; girl.maxHp = maxHp(); girl.hp = girl.maxHp; } },
  { id: 'heart', g: 'body', icon: 'heart', rare: 1, need: { goldgear: 1, core: 1 }, done: () => S.heart >= 1, make: () => { S.heart = 1; } },
];
RECIPES.forEach(r => r.can = () => !r.done() && (!r.req || r.req()));
const have = k => k === 'gear' ? S.gears : k === 'frame' ? +S.frame : k === 'spring' ? +S.spring : (S.mats[k] || 0);
const seenFix = () => { if (S.frame) S.seen.frame = 1; if (S.spring) S.seen.spring = 1; if (S.gears) S.seen.gear = 1; };
const afford = r => Object.entries(r.need).every(([k, n]) => have(k) >= n);
let craftSel = 0;
const craftList = () => RECIPES.filter(r => S.known[r.id] && r.can());
let craftCells = [];
function craftKey(k) {
  const cur = craftCells[craftSel];
  const move = (dx, dy) => { if (!cur) return; let best = -1, bd = 1e9; craftCells.forEach((c, i) => { if (i === craftSel) return; const ex = c.col - cur.col, ey = c.row - cur.row; if (dx && Math.sign(ex) !== dx) return; if (dy && Math.sign(ey) !== dy) return; const d = (dx ? Math.abs(ex) + Math.abs(ey) * 3 : Math.abs(ey) + Math.abs(ex) * .3); if (d < bd) { bd = d; best = i; } }); if (best >= 0) craftSel = best; };
  if (k === 'arrowleft' || k === 'a') move(-1, 0); else if (k === 'arrowright' || k === 'd') move(1, 0);
  else if (k === 'arrowup' || k === 'w') move(0, -1); else if (k === 'arrowdown' || k === 's') move(0, 1);
  else if (k === 'e' || k === ' ' || k === 'enter') {
    const r = cur && cur.r; if (!r) { mode = 'play'; return; }
    if (!afford(r)) { SFX.clank(); return; }
    for (const [m, n] of Object.entries(r.need)) { if (m === 'gear') S.gears -= n; else if (m === 'frame') S.frame = false; else if (m === 'spring') S.spring = false; else S.mats[m] -= n; }
    r.make(); SFX.craft(); shake = 2; burst(girl.x, girl.y - 30, '#ffd27a', 24);
  } else if (['escape', 'q', 'z', 'x', 'c'].includes(k)) mode = 'play';
}
function icon(name, x, y, a = 1) {
  if (name === 'bird') { g.globalAlpha = a; g.drawImage(IMG.bird, 0, 0, 16, 16, x, y, 16, 16); g.globalAlpha = 1; return; }
  const i = ATLAS.icons2.indexOf(name); if (i < 0) return;
  g.globalAlpha = a; g.drawImage(IMG.icons2, (i % 8) * 16, (i / 8 | 0) * 16, 16, 16, Math.round(x), Math.round(y), 16, 16); g.globalAlpha = 1;
}
const MAT_ICON = { powder: 'powder', can: 'can', magnet: 'magnet', frame: 'frame', spring: 'spring', gear: 'gear', oldlamp: 'oldlamp', spring2: 'spring2', tin: 'tin', ratchet: 'ratchet', wood: 'wood', nail: 'nail', goldgear: 'goldgear', core: 'core' };
function drawCraft() {
  g.fillStyle = 'rgba(4,4,10,.66)'; g.fillRect(0, 0, VW, VH);
  const x0 = 14, y0 = 34, w = VW - 28, ch = 60, maxN = Math.max(...GROUPS.map(([gid]) => RECIPES.filter(r => r.g === gid && !(r.build && r.done())).length)), cw = Math.min(104, Math.floor((w - 58) / maxN) - 4), compact = cw < 100;
  const rows = GROUPS.filter(([gid]) => RECIPES.some(r => r.g === gid && (S.known[r.id] || r.done() || gid !== 'bomb' || S.seen.powder || S.seen.can)));
  const h = rows.length * (ch + 4) + 10;
  g.fillStyle = '#1a1520'; g.fillRect(x0, y0, w, h); g.strokeStyle = '#a8752e'; g.lineWidth = 2; g.strokeRect(x0 + 1, y0 + 1, w - 2, h - 2);
  let mx = x0 + 96; for (const m of ['gear', 'wood', 'nail', 'powder', 'goldgear', 'core']) { const v = have(m); if (!v && !S.seen[m]) continue; icon(MAT_ICON[m], mx, y0 - 22); digitsC(v, mx + 18, y0 - 13, '#ffe29a'); mx += 40; }
  craftCells = [];
  rows.forEach(([gid, key], ri) => {
    const ry = y0 + 6 + ri * (ch + 4);
    // 段の頭：武器とキー
    const wicon = gid === 'wrench' ? (S.up.wrench ? 'twrench' : 'wrench') : gid === 'crossbow' ? 'crossbow' : gid === 'bomb' ? (S.up.bigbomb ? 'bigbomb' : 'bomb') : gid === 'bird' ? 'bird' : 'lamp_on';
    const owned = gid === 'wrench' || gid === 'body' || (gid === 'crossbow' && S.crossbow) || (gid === 'bomb' && S.bombs) || (gid === 'bird' && bird.st !== 'broken');
    g.save(); g.translate(x0 + 8, ry + 8); g.scale(2, 2); icon(wicon, 0, 0, owned ? 1 : .3); g.restore();
    if (key) keycap(x0 + 30, ry + 36, key, owned ? 1 : .4);
    let col = 0;
    for (const r of RECIPES.filter(r => r.g === gid)) {
      if (r.build && r.done()) continue;
      const cx = x0 + 54 + col * (cw + 4), cy = ry; col++;
      const known = S.known[r.id], done = r.done(), sel = known && r.can();
      g.fillStyle = done ? 'rgba(120,200,110,.10)' : r.rare ? 'rgba(255,120,90,.10)' : 'rgba(255,255,255,.04)'; g.fillRect(cx, cy, cw, ch);
      if (!known && !done) { g.fillStyle = '#4a4258'; g.font = 'bold 16px monospace'; g.textAlign = 'center'; g.fillText('?', cx + cw / 2, cy + ch / 2 + 6); g.textAlign = 'start'; continue; }
      if (compact && !done) { g.fillStyle = 'rgba(255,210,122,.16)'; g.fillRect(cx + 1, cy + 2, 19, 20); g.strokeStyle = 'rgba(255,210,122,.4)'; g.lineWidth = 1; g.strokeRect(cx + 1.5, cy + 2.5, 18, 19); icon(r.result || r.icon, cx + 2, cy + 4, afford(r) ? 1 : .5); } else { g.save(); g.translate(cx + 4, cy + 4); g.scale(2, 2); icon(r.result || r.icon, 0, 0, done ? .55 : afford(r) ? 1 : .5); g.restore(); }
      if (r.rare) { g.fillStyle = '#ff9a6a'; for (const [a, b] of [[2, 2], [4, 2], [3, 1], [3, 3]]) g.fillRect(cx + a, cy + b, 1, 1); }
      if (done) { g.strokeStyle = '#9fe08a'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + 14, cy + 44); g.lineTo(cx + 20, cy + 50); g.lineTo(cx + 32, cy + 36); g.stroke(); }
      else Object.entries(r.need).forEach(([m, n], j) => { const yy = cy + 4 + j * 18, hv = have(m), bx = compact ? cx + 22 : cx + 42; icon(MAT_ICON[m], bx, yy); digitsC(hv, bx + 19, yy + 9, hv >= n ? '#9fe08a' : '#e07a6a'); g.fillStyle = '#9a93b3'; for (let q = 0; q < 5; q++) g.fillRect(bx + 33 - (q >> 1), yy + 5 + q, 1, 1); digitsC(n, bx + 37, yy + 9, '#ffe29a'); });
      if (sel) { const i = craftCells.length; craftCells.push({ r, row: ri, col: col - 1, x: cx, y: cy, w: cw, h: ch }); if (i === craftSel) { g.strokeStyle = '#ffd27a'; g.lineWidth = 2; g.strokeRect(cx + 1, cy + 1, cw - 2, ch - 2); keycap(cx + cw - 15, cy + ch - 15, 'E'); } }
    }
  });
  if (craftSel >= craftCells.length) craftSel = Math.max(0, craftCells.length - 1);
  keycap(VW - 44, y0 - 20, 'Esc', 1, true);
}
function digitsC(n, x, y, col) { g.fillStyle = col; String(n).split('').forEach((c, i) => { const d = DIG[+c]; for (let k = 0; k < 15; k++) if (d[k] === '1') g.fillRect(x + i * 5 + (k % 3), y + (k / 3 | 0) - 2, 1, 1); }); }

// ================= 動き =================
function move(ent, dx, dy, hw = 6) {
  const free = (x, y) => !solidAt((x - hw) / TS | 0, (y - 4) / TS | 0) && !solidAt((x + hw) / TS | 0, (y - 4) / TS | 0) && !solidAt((x - hw) / TS | 0, y / TS | 0) && !solidAt((x + hw) / TS | 0, y / TS | 0);
  let hit = false;
  if (free(ent.x + dx, ent.y)) ent.x += dx; else hit = true;
  if (free(ent.x, ent.y + dy)) ent.y += dy; else hit = true;
  return hit;
}
function los(x0, y0, x1, y1) { const d = Math.hypot(x1 - x0, y1 - y0); for (let s = 8; s < d; s += 8) { const x = x0 + (x1 - x0) * s / d, y = y0 + (y1 - y0) * s / d; if (blocksSight(x / TS | 0, y / TS | 0)) return false; } return true; }
const dirTo = (dx, dy) => Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');

function update(dt) {
  time += dt;
  if (hitStop > 0) { hitStop -= dt; return; }
  if (fade > 0 && ['play', 'craft', 'exit', 'hint'].includes(mode)) fade = Math.max(0, fade - dt * 3); // 面の始まりの暗転を E で飛ばしたときなどに、黒い幕が残らないように
  if (mode === 'intro') { freeGirl(); fade = Math.max(0, fade - dt * .6); if (fade === 0) mode = 'play'; }
  if (mode === 'fall') { fade = Math.min(1, fade + dt * .8); if (fade >= 1) respawn(); }
  if (mode === 'next') { fade = Math.min(1, fade + dt * .7); if (fade >= 1) { if (window.stageClear) { fade = 1; mode = 'leaving'; stageClear(); } else { const f = window['startStage' + (STAGE + 1)]; if (f) f(); } } return; }
  if (mode === 'craft') { for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g ?? 60) * dt; p.life -= dt; } for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1); return; }
  // 足の鈍り（胞子・雪玉・ガスなど）は、どの面でも必ずここで減らす（長くても3秒）
  if (girl.slowT) girl.slowT = girl.slowT > 0 ? Math.max(0, Math.min(3, girl.slowT) - dt) : 0;
  if (mode === 'play') S.playT += dt; if (S.crankHint > 0) S.crankHint -= dt;
  const FZ = (HOOK.frozen && HOOK.frozen()) || girl.tsT > 0; // 敵に時を止められている間は、少女も鳥も矢も動けない
  if (!FZ) { updateGirl(dt); updateBird(dt); } if (STAGE === 1) updateGuard(dt); if (HOOK.update) HOOK.update(dt); if (window.secretUpdate) secretUpdate(dt);
  if (!FZ) updateBombs(dt);
  for (const n of enemies) updateEnemy(n, dt);
  for (let i = enemies.length - 1; i >= 0; i--) { const n = enemies[i]; if ((n.kind === 'rat' || (FOES[n.kind] && FOES[n.kind].fade)) && n.hp <= 0 && n.t > 2) enemies.splice(i, 1); }
  if (!FZ) updateBolts(dt);
  if (window.arsenalUpdate) arsenalUpdate(dt, FZ);
  if (mode === 'play' && (time * 2 | 0) !== ((time - dt) * 2 | 0)) for (const p of pickups) unstick(p, true); // 半秒ごとに、壁の中に残った物を救い出す
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i]; if (mode !== 'play' || FZ || !AUTO.includes(p.kind)) continue;
    if (p.kind === 'bread' && girl.hp >= girl.maxHp) continue;
    if (p.kind === 'bolt' && S.crossbow && S.bolts >= boltCap()) continue;
    const dx = girl.x - p.x, dy = girl.y - 6 - p.y, d = Math.hypot(dx, dy);
    // 近くを通ると吸い寄せられる。一度吸いついたら、どれだけ速く走っても追いかけてくる
    if (d < 60 + 30 * (spdMul() - 1)) p.mag = 1;
    if (p.mag && d < 900) { p.mt = (p.mt || 0) + dt; const run = 62 * spdMul(), sp = Math.min(d, (Math.max(220, run * 1.7) + 420 * p.mt) * dt); p.x += dx / d * sp; p.y += dy / d * sp; p.stuck = false; } else p.mag = 0;
    if (d < 14) { collect(p); pickups.splice(i, 1); }
  }

  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.g ?? 60) * dt; p.life -= dt; }
  for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
  if (parts.length > 220) parts.splice(0, parts.length - 220); // 火の粉や煙が多すぎると重くなるので、古いものから消す
  for (const r of rings) r.t += dt; for (let i = rings.length - 1; i >= 0; i--) if (rings[i].t > rings[i].dur) rings.splice(i, 1);
  if (shake > 0) shake = Math.max(0, shake - dt * 12);
  if (mode === 'end') endT += dt;
  // カメラ
  const tx = Math.max(0, Math.min(MW * TS - VW, girl.x - VW / 2)); let ty = Math.max(0, Math.min(MH * TS - VH, girl.y - 20 - VH / 2)); if (HOOK.camY) ty = HOOK.camY(ty);
  if (HOOK.camY) ty = HOOK.camY(ty);
  cam.x += (tx - cam.x) * Math.min(1, dt * 6); cam.y += (ty - cam.y) * Math.min(1, dt * 6);
}
function updateGirl(dt) {
  girl.inv = Math.max(0, girl.inv - dt); girl.atk = Math.max(0, girl.atk - dt); girl.atkCd = Math.max(0, girl.atkCd - dt); girl.shootCd = Math.max(0, girl.shootCd - dt); girl.bombCd = Math.max(0, girl.bombCd - dt);
  if (girl.kx || girl.ky) { move(girl, girl.kx * dt, girl.ky * dt); girl.kx *= Math.pow(.002, dt); girl.ky *= Math.pow(.002, dt); if (Math.hypot(girl.kx, girl.ky) < 5) girl.kx = girl.ky = 0; }
  if (mode !== 'play') { girl.moving = false; return; }
  const mx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), my = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0);
  girl.moving = !!(mx || my); girl.idleT = girl.moving ? 0 : girl.idleT + dt;
  if (girl.moving) {
    const sp = (girl.atk > 0 ? 25 : 62) * spdMul() * (keys.shift ? .5 : 1) /* Shift：ゆっくり歩く */ * dt / Math.hypot(mx, my); move(girl, mx * sp, my * sp);
    if (girl.atk <= 0) girl.dir = mx > 0 ? 'right' : mx < 0 ? 'left' : my < 0 ? 'up' : 'down';
    girl.t += dt; girl.stepT += dt; if (girl.stepT > .28) { girl.stepT = 0; SFX.step(); }
  } else girl.t = 0;
  meleeTick(dt);
  if (STAGE === 1 && S.exit && girl.y < 25.3 * TS && girl.y > 24 * TS && Math.abs(girl.x - 30.5 * TS) < 14) askExit();
  /* 1面：ボス戦の最中に門の外へ出てしまったら、門を開け直してボスを眠らせる（閉じ込められ防止） */ if (STAGE === 1 && !S.bossDead && S.bossLock && mode === 'play' && (girl.y < 24.5 * TS || girl.x > 39 * TS)) { S.bossLock = false; dirty = true; const b = enemies.find(n => n.kind === 'boss'); if (b && b.st !== 'dying') { b.st = 'sleep'; b.t = 0; } }
  if (STAGE === 1 && !S.bossDead && !S.bossLock && girl.y > 26 * TS && girl.x < 39 * TS) { S.bossLock = true; dirty = true; SFX.gate(); shake = 4; const b = enemies.find(n => n.kind === 'boss'); if (b) { b.st = 'wake'; b.t = 0; } }
}
function updateBird(dt) {
  bird.t += dt; bird.cd = Math.max(0, bird.cd - dt); if (bird.poke) bird.poke = Math.max(0, bird.poke - dt);
  const sx = girl.x + (girl.dir === 'left' ? -7 : 7), sy = girl.y - 34;
  if (bird.st === 'hop') { bird.x += (sx - bird.x) * Math.min(1, dt * 5); bird.y += (sy - bird.y) * Math.min(1, dt * 5); if (Math.hypot(sx - bird.x, sy - bird.y) < 2) bird.st = 'shoulder'; }
  else if (bird.st === 'shoulder') { bird.x = sx; bird.y = sy + (girl.moving ? ((girl.t * 7 | 0) % 2) : 0); }
  else if (bird.st === 'fly' || bird.st === 'back') {
    let tx, ty;
    if (bird.st === 'back') { tx = sx; ty = sy; }
    else if (bird.target.enemy) { const n = bird.target.enemy; if (n.hp <= 0) { bird.st = 'back'; return; } const h = enemyHitbox(n); tx = n.x - (DV[n.dir] || [0, 0])[0] * 6; ty = h.y - h.r + 2; }
    else { tx = bird.target.x; ty = bird.target.y; }
    const dx = tx - bird.x, dy = ty - bird.y, dd = Math.hypot(dx, dy), sp = (window.famFlySpeed ? famFlySpeed() : 150) * dt;
    if (dd < sp + 2) { bird.x = tx; bird.y = ty; if (bird.st === 'fly') { bird.st = 'pull'; bird.t = 0; } else { bird.st = 'shoulder'; } }
    else { bird.x += dx / dd * sp; bird.y += dy / dd * sp; if (Math.random() < .06) SFX.flap(); }
  } else if (bird.st === 'pull') {
    const t = bird.target;
    if (t.enemy) { const n = t.enemy, h = enemyHitbox(n); bird.x = n.x; bird.y = h.y - h.r + 2;
      if (bird.t > .3 && !t.done) { t.done = true; famHit(n); } }
    else if (bird.t > .35 && !t.done) { t.done = true; t.act(); }
    if (bird.t > .8) { bird.st = 'back'; bird.t = 0; }
  }
}
function updateGuard(dt) { // 牢の番兵（穏やか）
  if (!(mode === 'play' || mode === 'caught')) return;
  guard.t += dt;
  if (guard.alert > 0) { guard.alert -= dt; if (guard.alert <= 0) { mode = 'caught'; guard.carry = true; } }
  else if (guard.carry) {
    const dx = girl.x - guard.x, dy = girl.y - guard.y, dd = Math.hypot(dx, dy);
    if (dd > 14) { guard.dir = dirTo(dx, dy); guard.x += dx / dd * 50 * dt; guard.y += dy / dd * 50 * dt; }
    else { fade = Math.min(1, fade + dt * 1.2); if (fade >= 1) { girl.x = 2.5 * TS; girl.y = 6 * TS; girl.dir = 'down'; guard.carry = false; guard.x = 8 * TS; guard.y = 5 * TS; guard.wp = 1; guard.pause = 1.2; if (bird.st !== 'broken') bird.st = 'shoulder'; mode = 'intro'; } }
  } else if (guard.pause > 0) guard.pause -= dt;
  else {
    const [wx, wy] = guard.path[guard.wp], tx = wx * TS, ty = wy * TS, dx = tx - guard.x, dy = ty - guard.y, dd = Math.hypot(dx, dy);
    if (dd < 1) { guard.wp = (guard.wp + 1) % guard.path.length; guard.pause = .8; }
    else { const sp = Math.min(dd, guard.sp * dt); guard.x += dx / dd * sp; guard.y += dy / dd * sp; guard.dir = dirTo(dx, dy); }
    if (mode === 'play' && guardSees(girl.x, girl.y - 16)) { guard.alert = .7; SFX.alert(); }
  }
}
function updateEnemy(n, dt) {
  if (HOOK.freeze && HOOK.freeze(n)) { n.flash = Math.max(0, n.flash - dt); return; }
  n.t += dt; n.flash = Math.max(0, n.flash - dt);
  if (n.vx || n.vy) { const hit = move(n, n.vx * dt, n.vy * dt, n.kind === 'boss' ? 18 : 6); n.vx *= Math.pow(.004, dt); n.vy *= Math.pow(.004, dt); if (Math.hypot(n.vx, n.vy) < 4) n.vx = n.vy = 0; if (hit && n.kind === 'boss' && n.st === 'dash') bossCrash(n); }
  if (n.hp <= 0 && n.kind !== 'boss') return;
  if (mode !== 'play' && mode !== 'caught') return;
  const dx = girl.x - n.x, dy = girl.y - n.y, dist = Math.hypot(dx, dy);
  if (n.stun > 0 && n.kind !== 'boss') { n.stun -= dt; if (n.stun <= 0 && n.st === 'stun') n.st = 'chase'; return; }
  if (n.kind === 'rat') {
    n.cd = Math.max(0, n.cd - dt);
    if (n.st === 'idle' && dist < 150) { n.st = 'chase'; SFX.squeak(); }
    if (n.st === 'chase') {
      const a = Math.atan2(dy, dx) + Math.sin(n.t * 9 + n.x) * .7, sp = 82 * dt;
      move(n, Math.cos(a) * sp, Math.sin(a) * sp); n.dir = dx > 0 ? 1 : -1;
      if (dist < 13 && n.cd <= 0) { hurtGirl(1, n.x, n.y); n.cd = .9; n.vx -= dx / dist * 120; n.vy -= dy / dist * 120; }
    }
  } else if (n.kind === 'machine') {
    if (n.st !== 'on') return;
    n.spawnT -= dt;
    const alive = enemies.filter(r => r.kind === 'rat' && r.home && r.hp > 0).length;
    if (n.spawnT <= 0 && dist < 9 * TS) { n.spawnT = 4.5; if (alive < 4) { const r = makeRat(n.x + (Math.random() - .5) * 20, n.y + 20, true); r.st = 'chase'; enemies.push(r); SFX.squeak(); for (let k = 0; k < 6; k++) steam(n.x, n.y - 30); } }
  } else if (FOES[n.kind]) FOES[n.kind].update(n, dt, dx, dy, dist);
  else if (HOOK.enemy && HOOK.enemy[n.kind]) HOOK.enemy[n.kind](n, dt, dx, dy, dist);
  else if (n.kind === 'war') updateWar(n, dt, dx, dy, dist);
  else if (n.kind === 'boss') updateBoss(n, dt, dx, dy, dist);
}
function updateWar(n, dt, dx, dy, dist) {
  const sees = dist < 180 && (dist < 60 || los(n.x, n.y - 30, girl.x, girl.y - 20));
  if (n.st === 'post') { if (sees) { n.st = 'chase'; SFX.alert(); } return; }
  if (n.st === 'stun') n.st = 'chase';
  if (n.st === 'chase') {
    n.step += dt;
    if (!sees && dist > 260) { n.st = 'return'; return; }
    n.dir = dirTo(dx, dy);
    if (dist > 34) move(n, dx / dist * 44 * dt, dy / dist * 44 * dt);
    else { n.st = 'windup'; n.t = 0; SFX.hiss(); }
  } else if (n.st === 'windup') { if (n.t > .4) { n.st = 'thrust'; n.t = 0; SFX.swing(); } }
  else if (n.st === 'thrust') {
    const [fx, fy] = DV[n.dir]; move(n, fx * 150 * dt, fy * 150 * dt);
    const hx = n.x + fx * 26, hy = n.y - 18 + fy * 18; if (Math.hypot(girl.x - hx, girl.y - 16 - hy) < 16) hurtGirl(1, n.x, n.y);
    if (n.t > .22) { n.st = 'recover'; n.t = 0; }
  } else if (n.st === 'recover') { if (n.t > .8) n.st = 'chase'; }
  else if (n.st === 'return') {
    const rx = n.px - n.x, ry = n.py - n.y, rd = Math.hypot(rx, ry); n.step += dt;
    if (sees) { n.st = 'chase'; return; }
    if (rd < 2) { n.st = 'post'; n.dir = n.pdir; n.hp = n.maxHp; } else { n.dir = dirTo(rx, ry); move(n, rx / rd * 30 * dt, ry / rd * 30 * dt); }
  }
}
function updateBoss(n, dt, dx, dy, dist) {
  n.vuln = Math.max(0, n.vuln - dt);
  if (n.st === 'sleep') return;
  if (n.st === 'dying') { if (n.t > .2 && Math.random() < .3) steam(n.x + (Math.random() - .5) * 40, n.y - 40); if (n.t > 2.5 && !S.windKeyDrop && !S.windKey) { S.windKeyDrop = [n.x, n.y + 18]; SFX.pick(); } return; }
  if (n.st === 'wake') { if (n.t < .1) SFX.hiss(); if (Math.random() < .4) steam(n.x, n.y - 60); if (n.t > 1.8) { n.st = 'walk'; n.t = 0; } return; }
  if (n.stun > 0) { n.stun -= dt; if (n.stun <= 0) { n.st = 'walk'; n.t = 0; } return; }
  const p2 = n.hp <= n.maxHp / 2;
  n.chargeT -= dt; if (p2) n.spinT -= dt;
  if (n.st === 'walk') {
    n.step += dt;
    move(n, dx / dist * (p2 ? 34 : 24) * dt, dy / dist * (p2 ? 34 : 24) * dt, 18);
    if ((n.step * 2.2 | 0) !== ((n.step - dt) * 2.2 | 0)) { SFX.stomp(); shake = Math.max(shake, 1.5); }
    if (dist < 24) hurtGirl(1, n.x, n.y);
    if (dist < 70) { n.st = 'windup'; n.t = 0; n.ring = { x: n.x + dx / dist * 26, y: n.y + dy / dist * 20, r: 52 }; rings.push({ x: n.ring.x, y: n.ring.y, r: 52, t: 0, dur: p2 ? .7 : .9, warn: true }); SFX.hiss(); }
    else if (p2 && n.spinT <= 0) { n.st = 'spin'; n.t = 0; n.spinT = 9; SFX.hiss(); }
    else if (n.chargeT <= 0 && dist > 100 && los(n.x, n.y - 20, girl.x, girl.y - 20)) { n.st = 'aim'; n.t = 0; n.dashDir = [dx / dist, dy / dist]; SFX.hiss(); }
  } else if (n.st === 'windup') {
    if (n.t > (p2 ? .7 : .9)) { n.st = 'slam'; n.t = 0; SFX.slam(); shake = 9; for (let k = 0; k < 24; k++) sparks(n.ring.x, n.ring.y, '#9aa4b8', 1);
      rings.push({ x: n.ring.x, y: n.ring.y, r: 52, t: 0, dur: .35, wave: true });
      if (Math.hypot(girl.x - n.ring.x, girl.y - n.ring.y) < 52) hurtGirl(1, n.ring.x, n.ring.y);
      if (p2) for (let k = 0; k < 2; k++) if (enemies.filter(r => r.kind === 'rat' && r.hp > 0).length < 4) { const r = makeRat(n.x + (k ? 16 : -16), n.y + 6); r.st = 'chase'; enemies.push(r); } }
  } else if (n.st === 'slam') { n.vuln = Math.max(n.vuln, .1); if (n.t > 1.6) { n.st = 'walk'; n.t = 0; } else n.vuln = 1.6 - n.t; }
  else if (n.st === 'aim') { if (Math.random() < .5) steam(n.x, n.y - 10); if (n.t > .8) { n.st = 'dash'; n.t = 0; SFX.boom(); } }
  else if (n.st === 'dash') {
    const sp = 210 * dt, hit = move(n, n.dashDir[0] * sp, n.dashDir[1] * sp, 18);
    if (Math.hypot(girl.x - n.x, girl.y - n.y) < 28) hurtGirl(1, n.x, n.y);
    if (hit || n.t > 2.4) bossCrash(n);
  } else if (n.st === 'spin') {
    if (n.t < 1.8) { move(n, dx / dist * 46 * dt, dy / dist * 46 * dt, 18); if (dist < 44) hurtGirl(1, n.x, n.y); if (Math.random() < .5) sparks(n.x + Math.cos(n.t * 20) * 30, n.y - 20, '#cfd6e6', 1); }
    else { n.st = 'dizzy'; n.t = 0; n.vuln = 1.4; }
  } else if (n.st === 'dizzy') { if (n.t > 1.4) { n.st = 'walk'; n.t = 0; } }
}
function bossCrash(n) {
  if (n.st !== 'dash') return;
  n.chargeT = 6.5; SFX.boom(); shake = 10;
  // 柱にぶつかったら、柱が割れて大番兵も大きく傷む
  const fx = n.x + n.dashDir[0] * 26, fy = n.y - 10 + n.dashDir[1] * 20, tx = fx / TS | 0, ty = fy / TS | 0;
  let pil = null; for (let oy = -1; oy <= 1 && !pil; oy++) for (let ox = -1; ox <= 1 && !pil; ox++) if (at(tx + ox, ty + oy) === 'P' && solidAt(tx + ox, ty + oy)) pil = [tx + ox, ty + oy];
  if (pil) { const k = pil + ''; S.cracks[k] = (S.cracks[k] || 0) + 1; n.hp -= 5; n.flash = .2; n.st = 'stunned'; n.stun = 2.6; n.vuln = 2.6; for (let i = 0; i < 30; i++) sparks(pil[0] * TS + 16, pil[1] * TS + 10, '#8a94a8', 1); if (n.hp <= 0) defeat(n); dirty = true; }
  else { n.st = 'stunned'; n.stun = 1.2; n.vuln = 1.2; }
  for (let k = 0; k < 10; k++) steam(n.x, n.y - 40);
}
function updateBolts(dt) {
  for (let i = bolts.length - 1; i >= 0; i--) {
    const b = bolts[i];
    if (S.up.homing) { // 磁石の鏃：前方の鉄の機械へ吸い寄せられる
      let tgt = null, bd = 170; const sp = Math.hypot(b.vx, b.vy);
      for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep' || b.hits.has(n)) continue; const h = enemyHitbox(n), ex = h.x - b.x, ey = h.y - b.y, d = Math.hypot(ex, ey); if (d < bd && (ex * b.vx + ey * b.vy) / (d * sp) > .2) { bd = d; tgt = [ex / d, ey / d]; } }
      if (tgt) { const k = Math.min(1, 7 * dt); b.vx += (tgt[0] * sp - b.vx) * k; b.vy += (tgt[1] * sp - b.vy) * k; const n2 = Math.hypot(b.vx, b.vy); b.vx *= sp / n2; b.vy *= sp / n2; }
    }
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    let gone = false, hitAt = null;
    for (const n of enemies) { const h = enemyHitbox(n); if (n.hp > 0 && n.st !== 'sleep' && !b.hits.has(n) && Math.hypot(h.x - b.x, h.y - b.y) < h.r + 3) {
      b.hits.add(n); damage(n, b.dmg || boltDmg(), b.x - b.vx * .05, b.y - b.vy * .05, 'bolt');
      if (S.up.fire) fireRing(b.x, b.y + 12);
      if (!S.up.dmg) { gone = true; hitAt = [b.x, b.y]; if (n.kind === 'boss' && n.vuln <= 0 && Math.random() < .5) drop('bolt', b.x - b.vx * .06, b.y + 20, 1); break; } // 貫通がなければ止まる
    } }
    if (!gone && (solidAt(b.x / TS | 0, (b.y + 14) / TS | 0) || b.life <= 0)) {
      gone = true; hitAt = [b.x, b.y]; SFX.thunk();
      { const tx = b.x / TS | 0, ty = (b.y + 14) / TS | 0; if ('ock'.includes(at(tx, ty))) hitProp(tx, ty); }
      if (S.up.fire && !b.hits.size) fireRing(b.x - b.vx * .03, b.y + 14 - b.vy * .03);
      if (Math.random() < .5) pickups.push({ kind: 'bolt', x: b.x - b.vx * .03, y: b.y + 14 - b.vy * .03, n: 1, stuck: true }); // 半分は折れる
    }
    if (gone) bolts.splice(i, 1);
  }
  // 炎の輪：着弾点から広がり、しばらく燃える
  for (let i = shocks.length - 1; i >= 0; i--) { shocks[i].t += dt; if (shocks[i].t > .25) shocks.splice(i, 1); }
  for (let i = fires.length - 1; i >= 0; i--) {
    const f = fires[i]; f.t += dt; f.r = Math.min(34, 10 + f.t * 60); f.tick -= dt;
    if (Math.random() < .7) { const a = Math.random() * 6.28; parts.push({ x: f.x + Math.cos(a) * f.r, y: f.y + Math.sin(a) * f.r * .6, vx: 0, vy: -20 - Math.random() * 20, life: .4, col: Math.random() < .5 ? '#ff8a3d' : '#ffd166', g: -20 }); }
    if (f.tick <= 0) { f.tick = .3; for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; if (Math.hypot(n.x - f.x, (n.y - f.y) / .6) < f.r + 8) damage(n, 1, f.x, f.y, 'fire'); } }
    if (f.t > 1.4) fires.splice(i, 1);
  }
}
const fires = [];
// ---- からくり爆弾（遠距離2）：放物線で投げ、少しして破裂。火薬を1つ使う ----
const bombs = [];
const bombRadius = () => S.up.bigbomb ? 58 : 40;
function throwBomb() {
  if (mode !== 'play' || !S.bombs || girl.bombCd > 0) return;
  if (!S.mats.powder) { SFX.clank(); girl.bombCd = .3; return; }
  S.mats.powder--;
  const [dx, dy] = DV[girl.dir]; let tx = girl.x + dx * 112, ty = girl.y + dy * 112, best = null, bd = 1e9;
  for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const ex = n.x - girl.x, ey = n.y - girl.y, d = Math.hypot(ex, ey); if (d < 180 && d > 20 && (ex * dx + ey * dy) / d > .5 && d < bd) { bd = d; best = n; } }
  if (best) { tx = best.x; ty = best.y; }
  const L = Math.hypot(tx - girl.x, ty - girl.y); let s = 0; for (; s < L; s += 6) if (solidAt((girl.x + (tx - girl.x) * s / L) / TS | 0, (girl.y + (ty - girl.y) * s / L) / TS | 0)) break;
  if (s < L) { tx = girl.x + (tx - girl.x) * Math.max(0, s - 10) / L; ty = girl.y + (ty - girl.y) * Math.max(0, s - 10) / L; }
  bombs.push({ sx: girl.x, sy: girl.y, tx, ty, x: girl.x, y: girl.y, h: 20, t: 0, landed: false });
  girl.bombCd = .7; SFX.swing();
}
function updateBombs(dt) {
  for (let i = bombs.length - 1; i >= 0; i--) {
    const b = bombs[i]; b.t += dt;
    if (!b.landed) { const k = Math.min(1, b.t / .55); b.x = b.sx + (b.tx - b.sx) * k; b.y = b.sy + (b.ty - b.sy) * k; b.h = 20 + Math.sin(k * Math.PI) * 46 - 20 * k; if (k >= 1) { b.landed = true; b.t = 0; b.h = 0; SFX.thunk(); } }
    else if (b.t > .45) { explode(b.x, b.y); bombs.splice(i, 1); }
  }
}
function explode(x, y) {
  const Rr = bombRadius(); SFX.boom(); shake = 7; hitStop = .04;
  rings.push({ x, y, r: Rr, t: 0, dur: .35, wave: true });
  for (let k = 0; k < 30; k++) sparks(x, y - 6, k % 3 ? '#ffb060' : '#fff0c0', 1);
  if (S.up.steam) for (let k = 0; k < 26; k++) { const a = Math.random() * 6.28, r = Math.random() * Rr; parts.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * .6, vx: (Math.random() - .5) * 20, vy: -10 - Math.random() * 20, life: 1.4, col: 'rgba(220,228,240,.7)', g: -8, s: 4 }); }
  for (const n of enemies) { if (n.hp <= 0 || n.st === 'sleep') continue; const h = enemyHitbox(n); if (Math.hypot(h.x - x, (h.y - y + 10) * .8) < Rr + h.r * .6) { damage(n, 6, x, y, 'bomb'); if (S.up.steam && n.hp > 0) { n.stun = Math.max(n.stun || 0, n.kind === 'boss' || n.kind === 'pboss' ? 1.2 : 2.6); if (n.kind === 'war') n.st = 'stun'; } } }
  for (let ty = (y - Rr) / TS | 0; ty <= (y + Rr) / TS; ty++) for (let tx = (x - Rr) / TS | 0; tx <= (x + Rr) / TS; tx++) if ('ock'.includes(at(tx, ty)) && Math.hypot(tx * TS + 16 - x, ty * TS + 16 - y) < Rr + 12) { hitProp(tx, ty); if ('ock'.includes(at(tx, ty))) hitProp(tx, ty); }
  if (HOOK.explode) HOOK.explode(x, y, Rr);
  if (window.secretExplode) secretExplode(x, y, Rr);
}
function fireRing(x, y) { if (fires.length > 6) fires.shift(); fires.push({ x, y, t: 0, r: 10, tick: .05 }); SFX.hiss(); }

// ---- 牢の番兵の視界（光線で遮られる）----
const CONE_R = 150, CONE_HALF = .5, RAYS = 33; let coneRays = [];
function guardEye() { const v = DV[guard.dir]; return { lx: guard.x + v[0] * 10, ly: guard.y - 20, a0: Math.atan2(v[1], v[0]), v }; }
function castCone() {
  const { lx, ly, a0 } = guardEye(); coneRays = [];
  for (let k = 0; k < RAYS; k++) { const a = a0 - CONE_HALF + 2 * CONE_HALF * k / (RAYS - 1), cx = Math.cos(a), cy = Math.sin(a); let d = 4; while (d < CONE_R) { if (blocksSight((lx + cx * d) / TS | 0, (ly + cy * d) / TS | 0)) break; d += 3; } coneRays.push({ d, x: lx + cx * d, y: ly + cy * d }); }
}
function rayLimit(dx, dy, a0) { let a = Math.atan2(dy, dx) - a0; a = Math.atan2(Math.sin(a), Math.cos(a)); const k = Math.round((a + CONE_HALF) / (2 * CONE_HALF) * (RAYS - 1)); return k < 0 || k >= RAYS ? 0 : coneRays[k].d; }
function guardSees(px, py) {
  if (px < 5.4 * TS || px > 19.5 * TS || py > 11 * TS) return false; // 牢の中なら「守れている」
  const { lx, ly, v } = guardEye(), dx = px - lx, dy = py - ly, dist = Math.hypot(dx, dy);
  if (dist > CONE_R - 6 || (dx * v[0] + dy * v[1]) / (dist || 1) < Math.cos(CONE_HALF)) return false;
  return los(lx, ly, px, py);
}

// ================= 描画 =================
let ground = null, dirty = true;
function tileIndex(x, y) {
  const c = at(x, y), n = (x * 7 + y * 13) % 6, T = ATLAS.tiles, fl = T['floor' + n];
  switch (c) {
    case '#': return y + 1 < MH && at(x, y + 1) !== '#' ? T.capEdge : T.cap;
    case 'w': return T['wall' + (x + y) % 4]; case 'M': return T.moss; case 'n': return T.window; case 'B': return T.banner; case 'm': return T.tally; case 'T': return T.sconce;
    case 'L': return S.lever ? T.lever_down : T.lever_up; case 'G': return S.gate ? T.weight_down : T.weight_up; case 'K': return S.keyOnHook ? T.hook_key : T.hook;
    case 'R': return S.rack ? T.rack : T.rack_empty; case 'E': return S.exit ? T.door_open : T.door; case 'D': return T.door;
    case 's': return T.straw; case 'S': return T.strawEdge; case 'p': return T.puddle; case 'r': return T.drain;
    case '|': return T.bars; case 'g': return S.gate ? T.gate_open : T.gate_closed; case 'x': return (S.bossGate && !S.bossLock) ? T.gate_open : T.gate_closed;
    case 'd': return S.sideDoor ? T.sidedoor_open : T.sidedoor;
    case 'Z': return S.mid && S.mid[STAGE] ? T.gate_open : T.gate_closed;
    case 'q': return S.latch ? T.sidedoor_open : T.sidedoor; case 'J': return T['wall' + (x + y) % 4];
    default: return fl;
  }
}
// 重さに合わせた手加減：0 すべて毎コマ ／ 1 縁取りと陰影の計算を数コマに一度 ／ 2 さらに間をあける ／ 3 縁取りをやめる。スマホは 1 から
const PERF = { lv: 0, n: 0, sum: 0, js: 0, note(real, js) { if (!this.on) { this.on = 1; if (window.TOUCH) this.lv = 1; } if (mode !== 'play' || real > 400) return; this.n++; this.sum += real; this.js += js; if (this.n < 90) return; const a = this.sum / this.n, j = this.js / this.n; this.n = this.sum = this.js = 0; if (this.lv < 2 && a > 24) this.lv++; else if (this.lv === 2 && (a > 45 || j > 20)) { this.lv = 3; window.NO_CRISP = true; } } };
window.PERF = PERF;
function buildGround() {
  if (!ground) { ground = document.createElement('canvas'); ground.width = MW * TS; ground.height = MH * TS; }
  const gg = ground.getContext('2d');
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { if (HOOK.tile && HOOK.tile(gg, x, y, at(x, y))) continue; const i = tileIndex(x, y); gg.drawImage(IMG.tiles, (i % 8) * TS, (i / 8 | 0) * TS, TS, TS, x * TS, y * TS, TS, TS); }
  if (HOOK.groundAfter) HOOK.groundAfter(gg);
  gg.fillStyle = 'rgba(8,10,16,.45)';
  for (let y = 1; y < MH; y++) for (let x = 0; x < MW; x++) if ('wMnBmTLGKRE'.includes(at(x, y - 1)) && !'#'.includes(at(x, y))) gg.fillRect(x * TS, y * TS, TS, 4);
  for (const [k, n] of Object.entries(S.cracks)) { const [x, y] = k.split(',').map(Number); if (n >= 2) { gg.fillStyle = '#4a5468'; for (let i = 0; i < 9; i++) gg.fillRect(x * TS + 4 + (i * 7) % 24, y * TS + 14 + (i * 5) % 14, 5, 4); } }
  dirty = false;
}
const ROW = { down: 0, up: 1, right: 2, left: 3 };
const spr = (img, c, r, w, h, x, y) => g.drawImage(img, c * w, r * h, w, h, Math.round(x), Math.round(y), w, h);
let FLT = -1, FLN = 0; // 同時に光る敵が5体目からは、重ね描きを二度から一度に（濃く一度で、ほぼ同じ白さ）
function flashDraw(fn, on) { fn(); if (on) { if (FLT !== time) { FLT = time; FLN = 0; } const one = ++FLN > 4; g.globalCompositeOperation = 'lighter'; g.globalAlpha = one ? 1 : .7; fn(); if (!one) fn(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }

function draw() {
  if (dirty) buildGround();
  g.save();
  const ox = Math.round(cam.x + (shake ? (Math.random() - .5) * shake : 0)), oy = Math.round(cam.y + (shake ? (Math.random() - .5) * shake : 0));
  g.fillStyle = '#05050a'; g.fillRect(0, 0, VW, VH);
  g.translate(-ox, -oy);
  if (HOOK.drawBack) HOOK.drawBack(ox, oy); // 地面の穴ごしに見える、いちばん奥
  drawGround(ox, oy);
  if (STAGE === 1 && S.gearInDrain) { g.fillStyle = (time * 3 | 0) % 4 ? '#c9a14e' : '#ffe9a8'; g.fillRect(3.5 * TS - 1, 7.55 * TS, 3, 2); }
  if (HOOK.drawUnder) HOOK.drawUnder(ox, oy);
  for (const r of rings) {
    if (r.warn) { const k = r.t / r.dur; g.strokeStyle = `rgba(255,80,60,${.35 + .5 * k})`; g.lineWidth = 2; g.beginPath(); g.ellipse(r.x, r.y, r.r, r.r * .6, 0, 0, 7); g.stroke(); g.fillStyle = `rgba(255,60,40,${.12 * k})`; g.fill(); }
    if (r.wave) { const k = r.t / r.dur; g.strokeStyle = `rgba(220,226,240,${1 - k})`; g.lineWidth = 3; g.beginPath(); g.ellipse(r.x, r.y, r.r * (.6 + k * .6), r.r * .6 * (.6 + k * .6), 0, 0, 7); g.stroke(); }
  }
  // 奥行き順
  const objs = [];
  const x0 = ox / TS | 0, y0 = oy / TS | 0;
  for (let y = Math.max(0, y0 - 1); y < Math.min(MH, y0 + VHT + 3); y++) for (let x = Math.max(0, x0 - 1); x < Math.min(MW, x0 + VWT + 2); x++) {
    const c = at(x, y), pi = { o: 0, c: 1, t: 2 }[c];
    if (pi !== undefined) objs.push({ y: y * TS + 30, d: () => { spr(IMG.props, pi, 0, TS, TS, x * TS, y * TS); if (c === 't' && S.trays[x + ',' + y]) { g.fillStyle = '#6d7894'; g.fillRect(x * TS + 8, y * TS + 17, 9, 5); } } });
    if (c === 'W') objs.push({ y: y * TS + 30, d: () => spr(IMG.props2, 0, 0, TS, TS, x * TS, y * TS) });
    if (c === 'k') objs.push({ y: y * TS + 30, d: () => spr(IMG.props2, 3, 0, TS, TS, x * TS, y * TS) });
    if (c === 'J') objs.push({ y: y * TS + 34, d: () => { g.fillStyle = '#3a2a1c'; g.fillRect(x * TS + 4, y * TS + 14, 24, 18); g.fillStyle = '#5a4030'; g.fillRect(x * TS + 4, y * TS + 14, 24, 3); if (!S.crankTaken) drawCrank(x * TS + 16, y * TS + 12, 1); } });
    if (c === 'Y') objs.push({ y: y * TS + 30, d: () => spr(IMG.props2, S.bossGate ? 2 : 1, 0, TS, TS, x * TS, y * TS) });
    if (c === 'P' && solidAt(x, y)) objs.push({ y: y * TS + 31, d: () => { g.drawImage(IMG.pillar, x * TS, y * TS - 32); if (S.cracks[x + ',' + y]) { g.strokeStyle = '#1a1e28'; g.lineWidth = 1; g.beginPath(); g.moveTo(x * TS + 10, y * TS - 20); g.lineTo(x * TS + 18, y * TS - 6); g.lineTo(x * TS + 12, y * TS + 8); g.lineTo(x * TS + 20, y * TS + 22); g.stroke(); } } });
  }
  objs.push({ y: girl.y, d: drawGirl });
  if (STAGE === 1) { objs.push({ y: guard.y, d: drawGuard }); objs.push({ y: sleeper.y, d: () => spr(IMG.guard, 3, 0, 32, 56, sleeper.x - 16, sleeper.y - 54) }); }
  { const n0 = objs.length; if (HOOK.objs) HOOK.objs(objs, ox, oy); if (window.crispProp) for (let i = n0; i < objs.length; i++) objs[i] = crispProp(objs[i], ox, oy); }
  if (window.secretObjs) secretObjs(objs);
  if (window.extraObjs) extraObjs(objs);
  for (const b of bombs) objs.push({ y: b.y, d: () => { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(b.x, b.y, 6, 3, 0, 0, 7); g.fill(); icon((b.R || 40) > 44 ? 'bigbomb' : 'bomb', b.x - 8, b.y - 14 - b.h); if (b.landed && (time * 16 | 0) % 2) { g.fillStyle = '#fff0a0'; g.fillRect(b.x + 1, b.y - 16, 2, 2); } } });
  for (const n of enemies) objs.push({ y: n.kind === 'gategiant' && (n.st === 'chase' || n.st === 'break') ? -8e4 : n.y, d: () => drawEnemy(n) });
  for (const p of pickups) if (p.x > ox - 50 && p.x < ox + VW + 50 && p.y > oy - 50 && p.y < oy + VH + 60) objs.push({ y: p.y - 2, d: () => { const bob = p.stuck ? 0 : Math.sin(time * 4 + p.x) * 1.5; const special = !COMMON.includes(p.kind); if (['goldgear', 'core'].includes(p.kind)) { g.fillStyle = `rgba(255,110,80,${.25 + .2 * Math.sin(time * 8)})`; g.fillRect(p.x - 12, p.y - 18 + bob, 24, 24); } const big = window.bigPickup && bigPickup(p.kind); if (big) { const gl = .3 + .2 * Math.sin(time * 6); g.fillStyle = big.col.replace('A', gl); g.beginPath(); g.ellipse(p.x, p.y - 12 + bob, 20, 18, 0, 0, 7); g.fill(); glyph(g, p.kind.startsWith('w:') ? p.kind.slice(2) : p.kind, p.x - 16, p.y - 28 + bob, 2); } else { if (special) { g.fillStyle = `rgba(255,226,154,${.25 + .2 * Math.sin(time * 6)})`; g.fillRect(p.x - 10, p.y - 16 + bob, 20, 20); } if (p.kind.startsWith('c:') && window.drawCard) { const [, t, lv] = p.kind.split(':'); drawCard(g, { t, lv: +lv || 1 }, p.x - 6, p.y - 16 + bob, .5); } else icon(p.kind, p.x - 8, p.y - 14 + bob); } if (p.n > 1) { g.fillStyle = '#ffe29a'; g.fillRect(p.x + 4, p.y - 16, 2, 2); g.fillRect(p.x + 7, p.y - 16, 2, 2); } } });
  if (S.windKeyDrop) objs.push({ y: S.windKeyDrop[1], d: () => { const [x, y] = S.windKeyDrop; icon('windkey', x - 8, y - 18 + Math.sin(time * 3) * 2); } });
  objs.push({ y: bird.st === 'broken' ? bird.y + 4 : (bird.st === 'shoulder' ? girl.y + 1 : bird.y + 40), d: drawBird });
  objs.sort((a, b) => a.y - b.y).forEach(o => o.d());
  for (const f of fires) { g.strokeStyle = `rgba(255,140,60,${.7 * (1 - f.t / 1.4)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(f.x, f.y, f.r, f.r * .6, 0, 0, 7); g.stroke(); }
  drawShots();
  TORCHES.forEach((t, i) => { if (t.x < ox - 40 || t.x > ox + VW + 40 || t.y < oy - 40 || t.y > oy + VH + 40) return; const f = (time * 10 + i * 3 | 0) % 3; g.fillStyle = '#ff8a3d'; g.fillRect(t.x - 3, t.y - 5 - f % 2, 6, 6); g.fillStyle = '#ffd166'; g.fillRect(t.x - 2, t.y - 7 - (f === 2), 4, 5); g.fillStyle = '#fff3c4'; g.fillRect(t.x - 1, t.y - 3, 2, 2); });
  for (const p of parts) { g.globalAlpha = Math.max(0, Math.min(1, p.life * (p.fade || 1))); g.fillStyle = p.col; g.fillRect(p.x, p.y, p.s || 2, p.s || 2); } g.globalAlpha = 1;
  // ---- 光 ----
  if (STAGE === 1) castCone(); shade(ox, oy);
  g.imageSmoothingEnabled = false; g.drawImage(light, ox, oy, VW, VH);
  g.globalCompositeOperation = 'lighter';
  for (const L of glowLights()) { if (L.x < ox - L.r || L.x > ox + VW + L.r || L.y < oy - L.r || L.y > oy + VH + L.r) continue; const r = g.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r); r.addColorStop(0, L.c); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(L.x - L.r, L.y - L.r, L.r * 2, L.r * 2); }
  for (const z of shocks) { const a = 1 - z.t / .25; g.strokeStyle = `rgba(190,232,255,${a})`; g.lineWidth = 2; g.beginPath(); g.arc(z.x, z.y, 6 + z.t * 90, 0, 7); g.stroke();
    if (z.from) { g.beginPath(); g.moveTo(z.from[0], z.from[1]); for (let q = 1; q < 5; q++) { const f = q / 5; g.lineTo(z.from[0] + (z.x - z.from[0]) * f + (Math.random() - .5) * 10, z.from[1] + (z.y - z.from[1]) * f + (Math.random() - .5) * 10); } g.lineTo(z.x, z.y); g.lineWidth = 2; g.stroke(); }
    const r = g.createRadialGradient(z.x, z.y, 0, z.x, z.y, 30); r.addColorStop(0, `rgba(150,210,255,${.45 * a})`); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(z.x - 30, z.y - 30, 60, 60); }
  for (const f of fires) { const a = 1 - f.t / 1.4; g.strokeStyle = `rgba(255,150,60,${.9 * a})`; g.lineWidth = 4; g.beginPath(); g.ellipse(f.x, f.y, f.r, f.r * .6, 0, 0, 7); g.stroke(); const r = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r + 20); r.addColorStop(0, `rgba(255,120,40,${.25 * a})`); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(f.x - f.r - 20, f.y - f.r - 20, (f.r + 20) * 2, (f.r + 20) * 2); }
  if (STAGE === 1) { if (guard.y < 11 * TS) { const { lx, ly } = guardEye(); g.fillStyle = guard.alert > 0 || guard.carry ? 'rgba(255,120,90,.16)' : 'rgba(255,210,120,.10)'; g.beginPath(); g.moveTo(lx, ly); coneRays.forEach(r => g.lineTo(r.x, r.y)); g.closePath(); g.fill(); }
  g.fillStyle = 'rgba(120,150,255,.10)'; g.beginPath(); g.moveTo(2 * TS + 10, TS + 6); g.lineTo(2 * TS + 22, TS + 6); g.lineTo(3 * TS + 10, 3.6 * TS); g.lineTo(1.6 * TS, 3.6 * TS); g.closePath(); g.fill(); }
  if (window.extraGlowDraw) extraGlowDraw();
  if (HOOK.drawGlow) HOOK.drawGlow(ox, oy);
  g.globalCompositeOperation = 'source-over'; if (window.lookPost) lookPost(ox, oy);
  // ---- ことばの代わりの合図 ----
  if (mode === 'play') {
    const IL = interactables(), nearest = IL.filter(o => near(o.p[0], o.p[1])).sort((a, b) => Math.hypot(girl.x - a.p[0], girl.y - a.p[1]) - Math.hypot(girl.x - b.p[0], girl.y - b.p[1]))[0];
    IL.forEach(o => { if (o !== nearest && near(o.p[0], o.p[1], 80) && !(o.rest && girl.hp >= girl.maxHp && bird.cd <= 0 && S.checkpoint === 'cell')) sparkle(o.p[0], o.p[1] - 20, false); });
    if (nearest) { const ex = nearest.p[0] - 8, ey = nearest.p[1] - 52 + Math.sin(time * 5) * 2; g.fillStyle = 'rgba(255,226,154,.25)'; g.fillRect(ex - 3, ey - 3, 22, 22); keycap(ex, ey, 'E'); }
    if (bird.st === 'shoulder' && bird.cd <= 0) leverTargets().forEach(t => { if (Math.hypot(girl.x - t.x, girl.y - t.y) < 8 * TS) { const a = .5 + .5 * Math.sin(time * 5); g.strokeStyle = `rgba(255,210,122,${.4 + a * .5})`; g.strokeRect(t.x - 13.5, t.y - 15.5, 27, 27); keycap(t.x - 8, t.y - 38 + Math.sin(time * 5) * 2, 'Q'); } });
    if (STAGE === 1 && S.crankHint > 0) { const bx = 2.5 * TS, by = 19.2 * TS - 8, a = Math.min(1, S.crankHint); g.globalAlpha = a; g.fillStyle = '#efe6d2'; g.beginPath(); g.ellipse(bx, by, 16, 13, 0, 0, 7); g.fill(); g.fillRect(bx - 2, by + 10, 4, 6); drawCrank(bx, by + 1, .8); g.strokeStyle = '#c0392b'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx - 10, by + 9); g.lineTo(bx + 10, by - 9); g.stroke(); g.globalAlpha = 1; }
    /* 移動キーの案内は、はじめての1面で、敵が近くにいないときだけ */ if (STAGE === 1 && !(window.moveKnown && moveKnown()) && girl.idleT > 1.2 && !nearest && !enemies.some(n => n.hp > 0 && Math.hypot(n.x - girl.x, n.y - girl.y) < 220) && !(HOOK.frozen && HOOK.frozen())) idleHint(Math.min(1, (girl.idleT - 1.2) * 2));
  }
  g.restore();
  drawHUD();
  if (mode === 'craft') drawCraft();
  if (fade > 0) { g.fillStyle = `rgba(4,4,8,${fade})`; g.fillRect(0, 0, VW, VH); }
  if (mode === 'end') drawEnd();
  ctx.drawImage(buf, 0, 0, cv.width, cv.height);
}
function drawGirl() {
  const step = girl.moving ? 1 + ((girl.t * 7 | 0) % 2) : 0;
  if (girl.inv > 0 && (girl.inv * 14 | 0) % 2) return;
  const [dx, dy] = DV[girl.dir];
  const tool = () => {
    if (girl.atk > 0) { drawSwing();
    } else if (girl.cdR > .2 && wOf('right')) g.drawImage(heldW(wOf('right').id), Math.round(girl.x - 8 + dx * 10), Math.round(girl.y - 26 + dy * 6), 16, 16); else if (girl.cdL > .2 && wOf('left')) g.drawImage(heldW(wOf('left').id), Math.round(girl.x - 8 + dx * 10), Math.round(girl.y - 26 + dy * 6), 16, 16);
  };
  if (girl.dir === 'up') tool();
  spr(IMG.girl, step, ROW[girl.dir], 32, 48, girl.x - 16, girl.y - 46);
  if (girl.dir !== 'up') tool();
}
function drawGuard() {
  const st = guard.pause > 0 || guard.alert > 0 ? 0 : 1 + ((guard.t * 4 | 0) % 2), v = DV[guard.dir];
  spr(IMG.guard, st, ROW[guard.dir], 32, 56, guard.x - 16, guard.y - 54);
  if (guard.dir !== 'up') g.drawImage(IMG.lantern, Math.round(guard.x - 5 + v[0] * 10 + (guard.dir === 'down' ? 7 : 0)), Math.round(guard.y - 26));
  if (guard.alert > 0 || guard.carry) { g.fillStyle = '#ffe29a'; g.fillRect(guard.x - 1, guard.y - 66, 3, 7); g.fillRect(guard.x - 1, guard.y - 57, 3, 2); }
}
function drawBird() {
  const f = bird.st === 'broken' ? 3 : ['fly', 'back', 'hop', 'pull'].includes(bird.st) ? 1 + ((bird.t * 12 | 0) % 2) : 0;
  const wob = bird.st === 'wind' ? Math.sin(bird.t * 40) * 1.5 : bird.poke ? Math.sin(bird.t * 50) : 0;
  g.save(); if (bird.cd > 0 && bird.st === 'shoulder') g.globalAlpha = .55;
  if ((girl.dir === 'left' && bird.st === 'shoulder') || ((bird.st === 'fly' || bird.st === 'back') && false)) { g.translate(Math.round(bird.x) * 2, 0); g.scale(-1, 1); }
  spr(IMG.bird, f, 0, 16, 16, bird.x - 8 + wob, bird.y - 12); g.restore();
}
function drawEnemy(n) {
  if (HOOK.drawEnemy && HOOK.drawEnemy[n.kind]) return HOOK.drawEnemy[n.kind](n);
  if (FOES[n.kind]) return FOES[n.kind].draw(n);
  const fl = n.flash > 0;
  if (n.kind === 'rat') {
    const f = n.hp <= 0 ? 2 : (n.t * 10 | 0) % 2;
    g.save(); if (n.dir < 0) { g.translate(Math.round(n.x) * 2, 0); g.scale(-1, 1); }
    if (n.hp <= 0) g.globalAlpha = Math.max(0, 1 - n.t / 2);
    flashDraw(() => spr(IMG.rat, f, 0, 20, 14, n.x - 10, n.y - 13), fl); g.restore();
    if (n.stun > 0 && n.hp > 0) stars(n.x, n.y - 16);
  } else if (n.kind === 'machine') {
    flashDraw(() => spr(IMG.ratmachine, n.st === 'broken' ? 2 : (n.t * 4 | 0) % 2, 0, 32, 40, n.x - 16, n.y - 38), fl);
    if (n.st === 'on' && Math.random() < .05) steam(n.x, n.y - 38);
  } else if (n.kind === 'war') {
    const down = n.hp <= 0, walk = ['chase', 'return'].includes(n.st) ? 1 + ((n.step * 4 | 0) % 2) : 0;
    const col = down ? 3 : walk, v = DV[n.dir];
    const spear = () => { if (down) return; let ext = 0; if (n.st === 'windup') ext = -6; if (n.st === 'thrust') ext = 12; const hx = n.x + v[0] * 9 + (n.dir === 'down' ? 7 : n.dir === 'up' ? -7 : 0), hy = n.y - 24 + v[1] * 4;
      g.strokeStyle = '#5a3a22'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx - v[0] * 10, hy - v[1] * 10); g.lineTo(hx + v[0] * (16 + ext), hy + v[1] * (16 + ext) - (v[1] ? 0 : 0)); g.stroke();
      g.fillStyle = n.st === 'windup' && (n.t * 12 | 0) % 2 ? '#ffffff' : '#c8d0e0'; g.fillRect(hx + v[0] * (16 + ext) - 2, hy + v[1] * (16 + ext) - 2, 4, 4); };
    if (n.dir === 'up') spear();
    flashDraw(() => spr(IMG.warguard, col, ROW[n.dir], 32, 56, n.x - 16, n.y - 54), fl || (n.st === 'windup' && (n.t * 12 | 0) % 2 === 0));
    if (n.dir !== 'up') spear();
    if (n.st === 'post' && !down) { g.fillStyle = 'rgba(255,70,50,.7)'; g.fillRect(n.x - 3, n.y - 41, 2, 1); g.fillRect(n.x + 2, n.y - 41, 2, 1); }
    if (n.stun > 0 && !down) stars(n.x, n.y - 60);
  } else if (n.kind === 'boss') {
    const pose = n.st === 'dying' || n.st === 'sleep' ? 5 : n.st === 'windup' ? 3 : n.st === 'slam' ? 4 : ['walk', 'spin', 'dash'].includes(n.st) ? 1 + ((n.step * 4 | 0) % 2) : 0;
    g.save();
    if (n.st === 'spin') { g.translate(n.x, n.y - 40); g.scale(Math.cos(n.t * 18) >= 0 ? 1 : -1, 1); g.translate(-n.x, -(n.y - 40)); }
    if (n.st === 'aim' && (n.t * 10 | 0) % 2) g.translate((Math.random() - .5) * 3, 0);
    flashDraw(() => spr(IMG.boss, pose, 0, 64, 84, n.x - 32, n.y - 82), fl);
    g.restore();
    if (n.vuln > 0 && n.st !== 'dying') { const a = .5 + .5 * Math.sin(time * 20); g.fillStyle = `rgba(255,220,120,${a})`; g.fillRect(n.x - 10, n.y - 82, 20, 3); g.fillRect(n.x - 2, n.y - 82, 4, 12); }
    if ((n.st === 'dizzy' || n.st === 'stunned' || n.stun > 0) && n.st !== 'dying') stars(n.x, n.y - 90);
  }
}
function stars(x, y) { for (let k = 0; k < 3; k++) { const a = time * 6 + k * 2.1; g.fillStyle = '#ffe29a'; g.fillRect(x + Math.cos(a) * 9, y + Math.sin(a) * 3, 2, 2); } }
function sparkle(x, y, strong) { const k = (time * 4 | 0) % 4, s = [1, 2, 3, 2][k]; g.fillStyle = `rgba(255,236,170,${strong ? 1 : .55})`; g.fillRect(x - s, y, s * 2 + 1, 1); g.fillRect(x, y - s, 1, s * 2 + 1); }
// キーの絵（小さなキーキャップ）
// 巻き上げ機の取っ手（クランク）
function drawCrank(x, y, k = 1) {
  g.save(); g.translate(x, y); g.scale(k, k); g.strokeStyle = '#2a2230'; g.lineWidth = 5; g.beginPath(); g.moveTo(-8, 6); g.lineTo(-8, -4); g.lineTo(8, -4); g.lineTo(8, -10); g.stroke();
  g.strokeStyle = '#a8752e'; g.lineWidth = 3; g.beginPath(); g.moveTo(-8, 6); g.lineTo(-8, -4); g.lineTo(8, -4); g.lineTo(8, -10); g.stroke(); g.fillStyle = '#7c5232'; g.fillRect(5, -15, 6, 7); g.fillStyle = '#c8962e'; g.fillRect(-10, 4, 5, 5); g.restore();
}
function keycap(x, y, label, a = 1, big) {
  if (window.TOUCH && label === 'Esc') { label = '×'; big = false; }
  const w = big ? 20 : 16, h = 16; g.globalAlpha = a;
  g.fillStyle = '#2a2230'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, w + 2, h + 3);
  g.fillStyle = '#efe6d2'; g.fillRect(Math.round(x), Math.round(y), w, h); g.fillStyle = '#c9bc9f'; g.fillRect(Math.round(x), Math.round(y) + h - 2, w, 2);
  g.fillStyle = '#2a2230'; g.font = 'bold 12px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, Math.round(x) + w / 2, Math.round(y) + 7.5);
  g.globalAlpha = 1; g.textAlign = 'start'; g.textBaseline = 'alphabetic';
}
function idleHint(a) { // 止まっていると、移動キーを方向に置いて見せる
  const x = girl.x, y = girl.y - 22;
  for (const [dx, dy, ar, k] of [[0, -46, '↑', 'W'], [0, 30, '↓', 'S'], [-40, -6, '←', 'A'], [40, -6, '→', 'D']]) { keycap(x + dx - 8, y + dy - 8, ar, a); if (!window.TOUCH) keycap(x + dx + (dx ? (dx > 0 ? 10 : -26) : 10), y + dy - 8, k, a * .9); }
}
function burst(x, y, col, n = 12) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = 20 + Math.random() * 40; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: .6 + Math.random() * .4, col }); } }
let SPKT = -1, SPKN = 0; // 火花は画面に220粒まで残る。一コマで220粒を超えて作っても、すぐ消えるだけなので作らない
function sparks(x, y, col, n = 8) { if (SPKT !== time) { SPKT = time; SPKN = 0; } if (SPKN >= 220) return; SPKN += n; for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 90; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: .25 + Math.random() * .25, col, g: 300, fade: 3 }); } }
function steam(x, y) { parts.push({ x: x + (Math.random() - .5) * 10, y, vx: (Math.random() - .5) * 14, vy: -20 - Math.random() * 20, life: .9, col: 'rgba(200,206,220,.5)', g: -5, s: 3 }); }

function drawHUD() {
  g.fillStyle = 'rgba(216,208,230,.35)'; g.font = '8px monospace'; g.textAlign = 'right'; g.fillText('v9.1', VW - 4, 10); g.textAlign = 'start';
  for (let k = 0; k < girl.maxHp; k++) icon(k < girl.hp ? 'lamp_on' : 'lamp_off', 8 + k * 18, 8);
  if (S.heart) icon('heart', 10 + girl.maxHp * 18, 8);
  // 攻撃手段：近接・遠距離1・遠距離2・鳥（キーつき）
  const birdOk = bird.st !== 'broken' && bird.st !== 'wind';
  const W = [
    { ic: S.up.wrench ? 'twrench' : 'wrench', key: 'Z', ok: true, sub: [['power', 'gear'], ['reach', 'wood'], ['shock', 'core'], ['wrench', 'twrench']].filter(a => S.up[a[0]]).map(a => a[1]) },
    { ic: 'crossbow', key: 'X', ok: S.crossbow, n: S.bolts, extra: reserve(), cap: boltCap(), sub: [['dmg', 'pierce'], ['homing', 'homing'], ['fire', 'fire'], ['rapid', 'ratchet'], ['twin', 'arrow'], ['spread', 'cbolt']].filter(a => S.up[a[0]]).map(a => a[1]) },
    { ic: S.up.bigbomb ? 'bigbomb' : 'bomb', key: 'C', ok: S.bombs, n: S.bombs ? S.mats.powder : undefined, sub: S.up.steam ? ['steam'] : [] },
    { ic: 'bird', key: 'Q', ok: birdOk, cd: birdOk ? bird.cd / (S.up.wing ? 2 : 4) : 0, sub: S.up.wing ? ['tin'] : [] },
  ];
  let hx = 6; const hy = VH - 36;
  for (const w of W) {
    const sw = w.n !== undefined ? 50 : 34;
    g.fillStyle = 'rgba(10,10,18,.9)'; g.fillRect(hx, hy, sw, 30); g.strokeStyle = w.ok ? 'rgba(255,210,122,.35)' : 'rgba(255,255,255,.08)'; g.lineWidth = 1; g.strokeRect(hx + .5, hy + .5, sw - 1, 29);
    icon(w.ic, hx + 9, hy + 10, w.ok ? (w.n === 0 && !w.extra ? .4 : 1) : .18);
    if (w.cd > 0) { g.fillStyle = 'rgba(10,10,18,.65)'; g.fillRect(hx + 1, hy + 1, sw - 2, 28 * Math.min(1, w.cd)); }
    keycap(hx - 3, hy - 10, w.key, w.ok ? 1 : .5);
    if (w.ok && w.n !== undefined) { digitsC(w.n, hx + 28, hy + 15, w.cap && w.n >= w.cap ? '#9fe08a' : '#ffe29a'); if (w.extra) { g.fillStyle = '#9a93b3'; g.fillRect(hx + 28, hy + 22, 3, 1); g.fillRect(hx + 29, hy + 21, 1, 3); digitsC(w.extra, hx + 33, hy + 23, '#9a93b3'); } }
    w.sub.forEach((sname, i) => { g.save(); g.translate(hx + sw - 9 - (i % 4) * 9, hy - 9 - (i >> 2) * 9); g.scale(.5, .5); icon(sname, 0, 0); g.restore(); });
    hx += sw + 8;
  }
  // 持っている素材（右下）
  let rx = VW - 6; const ry = VH - 22;
  const mat = (name, n) => { const sw = n !== undefined ? 34 : 20; rx -= sw + 2; g.fillStyle = 'rgba(10,10,18,.85)'; g.fillRect(rx, ry - 2, sw, 20); icon(name, rx + 2, ry); if (n !== undefined) digitsC(n, rx + 20, ry + 9, '#ffe29a'); };
  if (S.windKey) mat('windkey');
  if (S.crank) { rx -= 22; g.fillStyle = 'rgba(10,10,18,.85)'; g.fillRect(rx, ry - 2, 20, 20); drawCrank(rx + 10, ry + 9, .7); }
  for (const m of ['oldlamp', 'spring2', 'tin', 'ratchet', 'magnet', 'can']) { const c = S.mats[m] || 0; if (c > 2) mat(m, c); else for (let k = 0; k < c; k++) mat(m); }
  if (S.spring) mat('spring'); if (S.frame) mat('frame');
  if (S.hasKey) { rx -= 22; g.fillStyle = 'rgba(10,10,18,.85)'; g.fillRect(rx, ry - 2, 20, 20); g.drawImage(IMG.icons, 16, 0, 16, 16, rx + 2, ry, 16, 16); }
  if (girl.hasGear) { rx -= 22; g.fillStyle = 'rgba(10,10,18,.85)'; g.fillRect(rx, ry - 2, 20, 20); g.drawImage(IMG.icons, 0, 0, 16, 16, rx + 2, ry, 16, 16); }
  for (const m of ['core', 'goldgear']) if (S.mats[m]) mat(m, S.mats[m]);
  if (!S.bombs && S.mats.powder) mat('powder', S.mats.powder);
  for (const m of ['nail', 'wood']) if (S.mats[m]) mat(m, S.mats[m]);
  if (S.gears) mat('gear', S.gears);
  // レシピ解放の知らせ
  if (mode !== 'craft') S.notes.slice(0, 3).forEach((n, i) => { n.t += 1 / 60; const a = Math.min(1, n.t * 4, (4 - n.t) * 2); if (a <= 0) return; const x = VW - 72, y = 30 + i * 26; g.globalAlpha = a; g.fillStyle = 'rgba(26,21,32,.9)'; g.fillRect(x, y, 64, 22); g.strokeStyle = '#ffd27a'; g.strokeRect(x + .5, y + .5, 63, 21); g.drawImage(IMG.props2, 0, 0, 32, 32, x + 2, y - 4, 24, 24); icon('arrow', x + 24, y + 3); icon(n.icon, x + 44, y + 3); g.globalAlpha = 1; });
  S.notes = S.notes.filter(n => n.t < 4); if (S.notes.length > 3 && mode !== 'craft') S.notes.slice(3).forEach(n => n.t = Math.min(n.t, .01));
  if (HOOK.hud) HOOK.hud();
  const b = enemies.find(n => n.kind === 'boss');
  if (b && S.bossLock && b.st !== 'dying') { bossBar += (b.hp / b.maxHp - bossBar) * .2; g.fillStyle = 'rgba(10,10,18,.75)'; g.fillRect(VW / 2 - 102, 10, 204, 8); g.fillStyle = '#8e2233'; g.fillRect(VW / 2 - 100, 12, 200 * Math.max(0, bossBar), 4); g.fillStyle = '#e8b85a'; g.fillRect(VW / 2 - 104, 9, 3, 10); g.fillRect(VW / 2 + 101, 9, 3, 10); }
}
const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];
function digits(n, x, y) { g.fillStyle = '#ffe29a'; String(n).split('').forEach((c, i) => { const d = DIG[+c]; for (let k = 0; k < 15; k++) if (d[k] === '1') g.fillRect(x + i * 5 + (k % 3), y + (k / 3 | 0) - 2, 1, 1); }); }

// ---- 光（ピクセル単位、4段階＋ディザ）----
const LW = VW / 2, LH = VH / 2;
const light = document.createElement('canvas'); light.width = LW; light.height = LH; const lg = light.getContext('2d'); const LI = lg.createImageData(LW, LH);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16);
let TORCHES = [], WINDOWS = [];
function scanLights() { TORCHES = []; WINDOWS = []; for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { if (at(x, y) === 'T') TORCHES.push({ x: x * TS + 16, y: y * TS + 14 }); if (at(x, y) === 'n') WINDOWS.push({ x: x * TS + 16, y: (y + 2.2) * TS }); } }
scanLights();
function lightsNow() {
  const L = TORCHES.map((t, i) => ({ x: t.x, y: t.y + 10, r: 118 + Math.round(Math.sin(time * 8 + i * 2) * 3) }));
  WINDOWS.forEach(w => L.push({ x: w.x, y: w.y, r: 48 }));
  L.push({ x: girl.x, y: girl.y - 14, r: 46 });
  if (HOOK.lights) HOOK.lights(L);
  if (window.secretLights) secretLights(L);
  for (const b of bombs) if (b.landed) L.push({ x: b.x, y: b.y - 6, r: 22 });
  if (STAGE === 1 && guard.y < 11 * TS) { const { lx, ly, a0, v } = guardEye(); L.push({ x: lx, y: ly, r: 34 }, { x: lx, y: ly, r: CONE_R, cone: { dx: v[0], dy: v[1], cos: Math.cos(CONE_HALF), a0 } }); }
  if (bird.st !== 'broken') L.push({ x: bird.x, y: bird.y, r: 14 });
  for (const n of enemies) {
    if (n.kind === 'machine' && n.st === 'on') L.push({ x: n.x, y: n.y - 6, r: 70 });
    if (n.kind === 'boss') L.push({ x: n.x, y: n.y - 30, r: n.st === 'dying' ? 40 : 96 });
    if (n.kind === 'war' && n.hp > 0) L.push({ x: n.x, y: n.y - 30, r: 22 });
  }
  for (const b of bolts) L.push({ x: b.x, y: b.y, r: 12 });
  if (window.extraLights) extraLights(L);
  return L;
}
function glowLights() {
  const G = TORCHES.map(t => ({ x: t.x, y: t.y + 18, r: 120, c: 'rgba(255,170,90,.28)' }));
  for (const n of enemies) {
    if (n.kind === 'machine' && n.st === 'on') G.push({ x: n.x, y: n.y - 6, r: 60, c: 'rgba(255,100,40,.25)' });
    if (n.kind === 'boss' && n.st !== 'dying') G.push({ x: n.x, y: n.y - 34, r: 80, c: 'rgba(255,110,40,.30)' });
    if (n.kind === 'war' && n.hp > 0) G.push({ x: n.x, y: n.y - 41, r: 14, c: 'rgba(255,60,40,.35)' });
  }
  if (window.extraGlow) extraGlow(G);
  if (HOOK.glow) HOOK.glow(G);
  if (STAGE === 1 && guard.y < 11 * TS) { const { lx, ly } = guardEye(); G.push({ x: lx, y: ly, r: 28, c: 'rgba(255,210,122,.3)' }); }
  if (S.windKeyDrop) G.push({ x: S.windKeyDrop[0], y: S.windKeyDrop[1] - 10, r: 40, c: 'rgba(255,210,122,.4)' });
  return G;
}
let SHB = null;
function shade(ox, oy) {
  const Ls = lightsNow().filter(l => l.x + l.r > ox && l.x - l.r < ox + VW && l.y + l.r > oy && l.y - l.r < oy + VH), d = LI.data;
  // 明かりごとに、その輪の中の点だけを計算する（明かりが多い面でも軽い）
  if (!SHB || SHB.length !== LW * LH) SHB = new Float32Array(LW * LH); SHB.fill(0);
  for (const l of Ls) {
    const x0 = Math.max(0, Math.floor((l.x - l.r - ox - 1) / 2)), x1 = Math.min(LW - 1, Math.ceil((l.x + l.r - ox - 1) / 2)), y0 = Math.max(0, Math.floor((l.y - l.r - oy - 1) / 2)), y1 = Math.min(LH - 1, Math.ceil((l.y + l.r - oy - 1) / 2)), r2m = l.r * l.r;
    for (let y = y0; y <= y1; y++) { const dy = oy + y * 2 + 1 - l.y, dy2 = dy * dy; if (dy2 > r2m) continue; const row = y * LW;
      for (let x = x0; x <= x1; x++) { const dx = ox + x * 2 + 1 - l.x, r2 = dx * dx + dy2; if (r2 > r2m) continue; const dist = Math.sqrt(r2); let v = 1 - dist / l.r;
        if (l.cone) { if ((dx * l.cone.dx + dy * l.cone.dy) / (dist || 1) < l.cone.cos || dist > rayLimit(dx, dy, l.cone.a0)) continue; v *= .9; }
        if (v > SHB[row + x]) SHB[row + x] = v; } } }
  // 城の中（第2章）は、暗い所も地下より少しだけ明るい（むらのない一様な明るさ）
  const amb = HOOK.ambA || 255, D32 = LI.u32 || (LI.u32 = new Uint32Array(d.buffer)), C = [200, 140, 72, 0].map(v => ((Math.min(v, amb) << 24) | (16 << 16) | (6 << 8) | 5) >>> 0), C0 = C[0], C1 = C[1], C2 = C[2], C3 = C[3];
  for (let y = 0, i = 0; y < LH; y++) { const by = (y & 3) * 4; for (let x = 0; x < LW; x++, i++) { const v = SHB[i]; if (v === 0) { D32[i] = C0; continue; } const q = v * 3.2 + BAYER[by + (x & 3)]; D32[i] = q < 1 ? C0 : q < 2 ? C1 : q < 3 ? C2 : C3; } }
  lg.putImageData(LI, 0, 0);
}

// ---- 終わり：扉の向こう、階段の上に夜明け前の空 ----
function drawEnd() {
  const a = Math.min(1, endT / 1.5); g.fillStyle = `rgba(4,4,8,${a})`; g.fillRect(0, 0, VW, VH);
  if (endT > 1.5) {
    const b = Math.min(1, (endT - 1.5) / 2), sky = g.createLinearGradient(0, 40, 0, 260);
    sky.addColorStop(0, `rgba(36,44,96,${b})`); sky.addColorStop(.7, `rgba(120,70,110,${b})`); sky.addColorStop(1, `rgba(220,120,90,${b})`);
    g.fillStyle = sky; g.fillRect(220, 40, 200, 220);
    g.fillStyle = `rgba(6,6,10,${b})`; for (let k = 0; k < 8; k++) g.fillRect(220 + k * 25, 260 - k * 26, 200 - k * 25, 26);
    g.fillStyle = `rgba(240,240,255,${b})`; g.fillRect(380, 70, 2, 2); g.fillRect(260, 100, 1, 1); g.fillRect(330, 60, 1, 1);
    if (endT > 3) { g.globalAlpha = Math.min(1, (endT - 3)); spr(IMG.girl, 0, 1, 32, 48, 304, 280); spr(IMG.bird, 0, 0, 16, 16, 318, 254); icon('windkey', 330, 300); g.globalAlpha = 1; }
    if (endT > 4.5) { const t = S.playT | 0, mm = (t / 60 | 0), ss = t % 60; g.globalAlpha = Math.min(1, endT - 4.5); g.save(); g.translate(VW / 2 - 26, 340); g.scale(2, 2); digitsC(mm, 0, 4, '#ffe29a'); g.fillStyle = '#ffe29a'; g.fillRect(11, 3, 1, 1); g.fillRect(11, 6, 1, 1); digitsC(String(ss).padStart(2, '0'), 14, 4, '#ffe29a'); g.restore();
      let ux = VW / 2 + 40; for (let k = 0; k < maxHp(); k++) { icon('lamp_on', ux, 344); ux += 14; } for (const [k, nm] of [['quiver', 'quiver'], ['dmg', 'pierce'], ['homing', 'homing'], ['fire', 'fire'], ['wing', 'tin'], ['rapid', 'ratchet'], ['wrench', 'twrench']]) if (S.up[k]) { icon(nm, ux, 344); ux += 18; } g.globalAlpha = 1; }
  }
}

// ================= 起動 =================
let last = 0;
// 次のコマの予約を先にするので、途中で失敗しても画面は止まらない。スマホは1秒60コマまで（120コマの画面で倍の仕事をしない）
let failN = 0;
function frame(now) {
  requestAnimationFrame(frame); if (window.TOUCH && now - last < 13) return;
  const real = now - last, dt = Math.min(.05, real / 1000 || 0), t0 = performance.now(); last = now;
  try { update(dt); draw(); } catch (e) { for (let k = 0; k < 24; k++) g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.setLineDash([]); if (failN++ < 5) setTimeout(() => { throw e; }); }
  PERF.note(real, performance.now() - t0);
}
// 後から読み込むファイル（装備・敵・各面）がそろってから始める
Promise.all([atlasReady, ...NAMES.map(load)]).then(() => { const go = () => { resize(); spawnEnemies(); if (window.boot) boot(); requestAnimationFrame(frame); }; if (document.readyState === 'loading') addEventListener('DOMContentLoaded', go); else go(); });

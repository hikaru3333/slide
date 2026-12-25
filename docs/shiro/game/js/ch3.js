// 夜明けの城 — 第3章（21面〜）の見た目・隠し部屋・効果音・落とし物の登録
'use strict';
{ const K = LOOKKIT;
  const glaze = (c, r, n, col) => { c.fillStyle = col; for (let k = 0; k < n; k++) { c.beginPath(); c.ellipse(r() * 256, r() * 256, 10 + r() * 22, 4 + r() * 8, r() * 3, 0, 7); c.fill(); } };
  // 21 城壁の上：月に照らされた青い石畳
  LOOK[21] = { cap: '#1c2036', amb: 70, mote: 'dust', floor: (c, r) => { K.stones(c, r, { h: 32, w: 52, cols: ['#565d78', '#4d546e', '#606884'], grout: '#262b40', crack: .14 }); glaze(c, r, 10, 'rgba(170,190,255,.05)'); }, wall: (c, r) => { K.bricks(c, r, { h: 15, w: 34, cols: ['#626a86', '#58607a', '#6e7692'], grout: '#272c42' }); for (let x = 0; x < 256; x += 32) { c.fillStyle = '#7c84a2'; c.fillRect(x, 0, 20, 8); c.fillStyle = '#a4acca'; c.fillRect(x, 0, 20, 1); } K.skirt(c, '#262b40', '#828aa8'); }, deco: ['banner', 'shield', 'spears'] };
  // 22 鐘楼：古い樫の床と、くすんだ金の帯
  LOOK[22] = { cap: '#1c140e', amb: 100, mote: 'dust', floor: (c, r) => { K.planks(c, r, { h: 21, cols: ['#6e5136', '#64482f', '#7a5b3e'] }); for (let x = 0; x < 256; x += 128) { c.fillStyle = 'rgba(30,18,8,.35)'; c.fillRect(x, 0, 5, 256); } }, wall: (c, r) => { K.bricks(c, r, { h: 12, w: 28, cols: ['#7a6a5a', '#6e5e50', '#867566'], grout: '#362a20' }); for (let x = 0; x < 256; x += 64) { c.fillStyle = '#3c2818'; c.fillRect(x, 0, 12, 64); c.fillStyle = '#7c5836'; c.fillRect(x, 0, 3, 64); } c.fillStyle = '#6a4a1c'; c.fillRect(0, 22, 256, 5); c.fillStyle = '#d0a04a'; c.fillRect(0, 22, 256, 2); K.skirt(c, '#2c1d12', '#8a6238'); }, deco: ['beam', 'cobweb', 'banner'] };
  // 23 時計塔：青銅の板と、壁の歯車
  LOOK[23] = { cap: '#17131f', amb: 90, mote: 'spark', floor: (c, r) => { K.plates(c, r, { z: 64, cols: ['#544c5e', '#4c4456', '#5c5466'], grate: .12 }); for (let y = 0; y < 256; y += 128) for (let x = 0; x < 256; x += 128) { c.strokeStyle = 'rgba(200,160,80,.22)'; c.lineWidth = 3; c.beginPath(); c.arc(x + 64, y + 64, 44, 0, 7); c.stroke(); for (let k = 0; k < 12; k++) { const a = k * .5236; c.fillStyle = 'rgba(200,160,80,.25)'; c.fillRect(x + 64 + Math.cos(a) * 36 - 1, y + 64 + Math.sin(a) * 36 - 1, 3, 3); } } }, wall: (c, r) => { K.panel(c, r, { w: 64, base: '#4c4258', lo: '#241e2e', hi: '#75698a' }); for (let x = 32; x < 256; x += 64) { const R = 11 + r() * 5; c.save(); c.translate(x, 30); for (let k = 0; k < 10; k++) { c.rotate(.6283); c.fillStyle = '#6a4a1e'; c.fillRect(-2.5, -R - 4, 5, 6); } c.fillStyle = '#8a6428'; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.fillStyle = '#b8883a'; c.beginPath(); c.arc(-1, -1, R - 3, 0, 7); c.fill(); c.fillStyle = '#33283c'; c.beginPath(); c.arc(0, 0, R * .4, 0, 7); c.fill(); c.restore(); } K.skirt(c, '#221b2c', '#a87c34'); }, deco: [] };
}
Object.assign(SECRET, { 21: { room: [5, 24, 11, 29], door: [8, 29], kind: 'trio', at: [[4, 30], [8, 30], [12, 30]] }, 22: { room: [6, 35, 12, 40], door: [9, 40], kind: 'emblem', at: [[40, 36]] }, 23: { room: [50, 37, 55, 41], door: [52, 41], kind: 'lever', at: [[64, 31]] } });
// 効果音：重い低音は使わない
{ const S = window.AMB_SCN, C = window.AMB_KIT;
  if (S && C) {
    S[21] = { bed: () => C.bed(350, 2000, .014, .7, .1), ev: [[2, 5, C.leaves], [5, 11, C.chain], [9, 17, C.owl]] };                          // 城壁の上：強い風・はためく旗・鎖
    S[22] = { bed: () => C.bed(500, 1800, .005, .6, .08), ev: [[4, 9, () => C.chime(C.R(520, 900), .009)], [7, 14, () => C.creak(300)], [9, 18, C.squeak]] }; // 鐘楼：風にゆれる小さな鐘・梁のきしみ
    S[23] = { bed: () => C.bed(1000, 3000, .003), ev: [[1, 1, () => { C.tick(1900, .007); C.tick(1300, .005); }], [6, 12, C.clink], [9, 16, () => C.chime(C.R(1100, 1500), .006)]] }; // 時計塔：秒を刻む音・歯車
  } }
// 図鑑と落とし物
Object.assign(CRISP_BOX, { lookout: [280, 250, 60], bigvane: [220, 180, 50], grandbell: [240, 330, 60], dialmaster: [260, 190, 50], ringer: [240, 170, 40], secondknight: [230, 160, 90], tickman: [96, 84, 24], chorist: [72, 80, 14] });
Object.assign(ENEMY_ST, { cockerel: [21], archer: [21], bigvane: [21], lookout: [21], bellimp: [22], chorist: [22], ringer: [22], grandbell: [22], tickman: [23], cogling: [23], secondknight: [23], dialmaster: [23] });
for (const [k, st] of [['crow', [21]], ['stoneimp', [21, 22, 23]], ['pikeman', [21]], ['cannoncart', [21]], ['bat', [22, 23]], ['wraith', [22]], ['golem', [23]]]) ENEMY_ST[k] = [...new Set([...(ENEMY_ST[k] || []), ...st])].sort((a, b) => a - b);
Object.assign(FAVOR, { archer: [['w:rifle', .03], ['c:homing', .04]], cockerel: [['w:cog', .03], ['c:multi', .03]], bigvane: [['c:multi', .3], ['c:para', .25]], bellimp: [['c:reson', .05], ['c:shock', .03]], chorist: [['c:reson', .04], ['c:split', .04]], ringer: [['c:reson', .5], ['w:axe', .3]], grandbell: [['f:bellbat', .3]], tickman: [['w:sickle', .03], ['c:gravity', .03]], cogling: [['w:cog', .03], ['goldgear', .06]], secondknight: [['c:reson', .3], ['c:gravity', .25]] });
// 幸運のカード：いくつかの面のボスが、まれに落とす
for (const [k, p] of [['tboss', .1], ['driller', .1], ['brewer', .1], ['pierrot', .1], ['vaultlord', .2], ['warmachine', .1], ['tinkerer', .15], ['dialmaster', .1]]) (FAVOR[k] = FAVOR[k] || []).push(['c:luck', p]);
// 軽減・無効のカードを落としやすい敵：盾や殻、すばしこい敵
for (const [k, it, p] of [['potlid', 'c:ward', .05], ['hornbeetle', 'c:ward', .3], ['goldgolem', 'c:ward', .3], ['graveknight', 'c:ward', .3], ['captain', 'c:ward', .25], ['yeti', 'c:ward', .25], ['mirrorling', 'c:dodge', .05], ['prismknight', 'c:dodge', .3], ['shade16', 'c:dodge', .05], ['dancer', 'c:dodge', .04], ['moonserpent', 'c:dodge', .3], ['secondknight', 'c:dodge', .3]]) (FAVOR[k] = FAVOR[k] || []).push([it, p]);
// 追加の武器と使い魔（newkit.js・familiar.js）を落とす敵
for (const [k, L] of Object.entries({ mole: [['w:horn', .03]], golem: [['w:horn', .03]], cook: [['w:horn', .03]], sentry: [['w:turret', .05]], pickman: [['w:turret', .03]], pikeman: [['w:turret', .03]], cagebot: [['w:moon', .05]], doll: [['w:moon', .04]], flybook: [['w:moon', .03]], cockerel: [['w:moon', .03]],
  sawbot: [['w:horn', .35]], yeti: [['w:turret', .35]], winch: [['w:moon', .4], ['f:octopus', .35]], barrelgolem: [['f:puffer', .4]], brewer: [['f:puffer', .3]], tub: [['f:octopus', .35]], tome: [['f:turtle', .4]], owl: [['f:turtle', .25]] })) (FAVOR[k] = FAVOR[k] || []).push(...L);

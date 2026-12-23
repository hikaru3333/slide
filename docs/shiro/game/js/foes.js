// 夜明けの城 — どの面にも出る敵と中ボス、範囲攻撃の道具（v10）
// 飛ぶ敵（機械コウモリ・機械甲虫・小飛竜）は、まれに使い魔として落ちる。
'use strict';

// ---- 範囲攻撃の道具 ----
const fshots = [], hazards = [], pend = [];
function fshot(x, y, vx, vy, o = {}) { fshots.push(Object.assign({ x, y, vx, vy, life: 3, r: 4, col: '#ffd27a', dmg: 1 }, o)); }
// 予告の円をいくつか出し、少しして一斉に噴き上がる
function eruptAt(pts, r, delay, dmg = 1, col = '#9fd8ec') {
  for (const [x, y] of pts) { rings.push({ x, y, r, t: 0, dur: delay, warn: true }); pend.push({ t: delay, fn: () => { rings.push({ x, y, r, t: 0, dur: .35, wave: true }); for (let k = 0; k < 10; k++) sparks(x, y - 8, col, 1); if (Math.hypot(girl.x - x, (girl.y - y) / .6) < r) hurtGirl(dmg, x, y - 20); } }); }
  noise(.2, .03, 1500);
}
// 外へ広がる衝撃の輪：輪の線に触れると痛い（内側か外側にいればよい）
function shockwave(x, y, max, speed = 150, dmg = 1) { hazards.push({ k: 'wave', x, y, r: 6, max, speed, dmg, hit: false }); }
// 回る光の針
function sweepBeam(x, y, len, a0, va, dur, dmg = 1) { hazards.push({ k: 'beam', x, y, len, a: a0, va, t: 0, dur, dmg }); }
function later(t, fn) { pend.push({ t, fn }); }

function foesUpdate(dt) {
  for (let i = pend.length - 1; i >= 0; i--) { pend[i].t -= dt; if (pend[i].t <= 0) { const p = pend[i]; pend.splice(i, 1); if (mode === 'play' || mode === 'craft') p.fn(); } }
  for (let i = fshots.length - 1; i >= 0; i--) {
    const s = fshots[i]; if (window.TSTOP > 0) continue;
    // 追尾弾：少女の方へ少しずつ曲がる（曲がる強さ s.home、速さは変えない）。尾を引く
    if (s.home && mode === 'play') { const sp = Math.hypot(s.vx, s.vy) || 1, a = Math.atan2(s.vy, s.vx), ta = Math.atan2(girl.y - 16 - s.y, girl.x - s.x); let da = ta - a; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; const na = a + Math.max(-s.home * dt, Math.min(s.home * dt, da)); s.vx = Math.cos(na) * sp; s.vy = Math.sin(na) * sp; if (Math.random() < .5) parts.push({ x: s.x, y: s.y, vx: 0, vy: 0, life: .35, col: s.col, g: 0 }); }
    s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    let gone = s.life <= 0 || (s.over ? (at(s.x / TS | 0, (s.y + 14) / TS | 0) === '#' || at(s.x / TS | 0, (s.y + 14) / TS | 0) === 'w') : blocksSight(s.x / TS | 0, (s.y + 14) / TS | 0));
    if (!gone && mode === 'play' && Math.hypot(girl.x - s.x, girl.y - 16 - s.y) < s.r + 5) { hurtGirl(s.dmg, s.x - s.vx * .1, s.y - s.vy * .1); gone = true; }
    if (gone) { sparks(s.x, s.y, s.col, 3); fshots.splice(i, 1); }
  }
  for (let i = hazards.length - 1; i >= 0; i--) {
    const h = hazards[i];
    if (h.k === 'wave') { h.r += h.speed * dt; const d = Math.hypot(girl.x - h.x, (girl.y - h.y) / .6); if (!h.hit && mode === 'play' && Math.abs(d - h.r) < 9) { h.hit = true; hurtGirl(h.dmg, h.x, h.y); } if (h.r > h.max) hazards.splice(i, 1); }
    else if (h.k === 'line') { h.t += dt; if (h.t > 0 && !h.hit && mode === 'play' && segD(girl.x, girl.y - 14, h.x, h.y, h.x + Math.cos(h.a) * h.len, h.y + Math.sin(h.a) * h.len) < 8) { h.hit = true; hurtGirl(h.dmg, h.x, h.y); } if (h.t > h.dur) hazards.splice(i, 1); }
    else if (h.k === 'beam') { h.t += dt; h.a += h.va * dt; const x1 = h.x + Math.cos(h.a) * h.len, y1 = h.y + Math.sin(h.a) * h.len * .7; if (mode === 'play' && segD(girl.x, girl.y - 12, h.x, h.y, x1, y1) < 9) hurtGirl(h.dmg, h.x, h.y); if (h.t > h.dur) hazards.splice(i, 1); }
  }
}
function segD(px, py, x0, y0, x1, y1) { const vx = x1 - x0, vy = y1 - y0, t = Math.max(0, Math.min(1, ((px - x0) * vx + (py - y0) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(px - x0 - vx * t, py - y0 - vy * t); }
function foesObjs(objs) {
  // 包丁（第2章）：回りながら飛ぶ小さな刃
  for (const s of fshots) if (s.knife) objs.push({ y: s.y + 16, d: () => { g.save(); g.translate(s.x, s.y); g.rotate(Math.atan2(s.vy, s.vx) + Math.sin(time * 30 + s.x) * .2); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-7, 3, 14, 2); g.fillStyle = '#e8eef8'; g.beginPath(); g.moveTo(8, 0); g.lineTo(-2, -3); g.lineTo(-2, 2); g.closePath(); g.fill(); g.fillStyle = '#6a4428'; g.fillRect(-8, -1.5, 6, 3); g.fillStyle = '#ffffff'; g.fillRect(1, -1, 4, 1); g.restore(); } });
  // 紙きれ（ひらひら）と、呪文の文字（光るしるし）
  for (const s of fshots) if (s.paper || s.glyph) objs.push({ y: s.y + 16, d: () => { g.save(); g.translate(s.x, s.y);
    if (s.paper) { g.rotate(time * 7 + s.x * .1); g.scale(1, Math.abs(Math.sin(time * 9 + s.y * .1)) * .7 + .3); g.fillStyle = '#efe6d2'; g.fillRect(-5, -4, 10, 8); g.fillStyle = '#8a8070'; g.fillRect(-3, -2, 6, 1); g.fillRect(-3, 1, 5, 1); }
    else { const k = ((s.x * 7 + s.y * 3) | 0) % 4; g.strokeStyle = s.col; g.lineWidth = 2; g.beginPath(); if (k === 0) { g.moveTo(-4, -5); g.lineTo(-4, 5); g.moveTo(-4, -5); g.lineTo(4, 0); g.lineTo(-4, 0); } else if (k === 1) { g.moveTo(0, -5); g.lineTo(0, 5); g.moveTo(-4, -2); g.lineTo(4, 2); } else if (k === 2) { g.moveTo(-4, 5); g.lineTo(0, -5); g.lineTo(4, 5); g.moveTo(-2, 1); g.lineTo(2, 1); } else { g.arc(0, 0, 4, 0, 5); } g.stroke(); g.globalAlpha = .3; g.fillStyle = s.col; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); g.globalAlpha = 1; }
    g.restore(); } });
  for (const s of fshots) if (s.knife || s.paper || s.glyph) continue; else if (s.card || s.dove) objs.push({ y: s.y + 16, d: () => { g.save(); g.translate(s.x, s.y);
    if (s.card) { g.rotate(time * 9 + s.x * .05); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(-3, -4, 8, 11); g.fillStyle = s.col; g.fillRect(-4, -6, 8, 11); g.strokeStyle = '#8a8070'; g.lineWidth = 1; g.strokeRect(-3.5, -5.5, 7, 10); g.fillStyle = (s.x | 0) % 2 ? '#c0203a' : '#1a1a22'; g.fillRect(-1, -2, 2, 3); }
    else { const fl = Math.sin(time * 18 + s.x) * 5; g.scale(Math.sign(s.vx) || 1, 1); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(0, 0, 6, 4, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-2, -1); g.lineTo(-8, -6 - fl); g.lineTo(3, -2); g.closePath(); g.fill(); g.beginPath(); g.arc(6, -2, 3, 0, 7); g.fill(); g.fillStyle = '#e0a040'; g.fillRect(8, -2, 3, 1); g.fillStyle = '#1a1a22'; g.fillRect(6, -3, 1, 1); }
    g.restore(); } });
  else objs.push({ y: s.y + 16, d: () => { if (s.home) { g.strokeStyle = s.col; g.globalAlpha = .5; g.lineWidth = 1; g.beginPath(); g.arc(s.x, s.y, s.r + 3 + Math.sin(time * 20) * 1.5, 0, 7); g.stroke(); g.globalAlpha = 1; } g.fillStyle = s.col; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); g.fillStyle = '#fff8e0'; g.fillRect(s.x - 1, s.y - 1, 2, 2); } });
}
function foesLights(L) { for (const s of fshots) L.push({ x: s.x, y: s.y, r: 14 }); for (const h of hazards) if (h.k === 'beam') L.push({ x: h.x, y: h.y, r: h.len }); }
function foesGlowDraw() {
  for (const h of hazards) {
    if (h.k === 'wave') { g.strokeStyle = 'rgba(220,230,255,.8)'; g.lineWidth = 4; g.beginPath(); g.ellipse(h.x, h.y, h.r, h.r * .6, 0, 0, 7); g.stroke(); g.strokeStyle = 'rgba(255,120,80,.5)'; g.lineWidth = 10; g.stroke(); }
    if (h.k === 'line') { const x1 = h.x + Math.cos(h.a) * h.len, y1 = h.y + Math.sin(h.a) * h.len; if (h.t < 0) { g.strokeStyle = `rgba(255,80,60,${.3 + .4 * ((time * 12 | 0) % 2)})`; g.lineWidth = 2; } else { g.strokeStyle = 'rgba(255,200,160,.95)'; g.lineWidth = 6; } g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(x1, y1); g.stroke(); }
    if (h.k === 'beam') { const x1 = h.x + Math.cos(h.a) * h.len, y1 = h.y + Math.sin(h.a) * h.len * .7; g.strokeStyle = 'rgba(255,210,120,.35)'; g.lineWidth = 14; g.beginPath(); g.moveTo(h.x, h.y); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = 'rgba(255,245,210,.9)'; g.lineWidth = 3; g.stroke(); }
  }
}
// 飛ぶ敵：壁は越えないが、水や穴の上は飛べる
function flyMove(n, dx, dy) {
  const ok = (x, y) => !blocksSight(x / TS | 0, (y - 4) / TS | 0) && x > 8 && y > 8 && x < MW * TS - 8 && y < MH * TS - 8;
  let hit = false; if (ok(n.x + dx, n.y)) n.x += dx; else hit = true; if (ok(n.x, n.y + dy)) n.y += dy; else hit = true; return hit;
}
const seesGirl = (n, R) => Math.hypot(girl.x - n.x, girl.y - n.y) < R && los(n.x, n.y - 20, girl.x, girl.y - 18);
function famDrop(n, t, p) { if (Math.random() < p && !pickups.some(q => q.kind === 'f:' + t)) drop('f:' + t, n.x, n.y + 12, 1); }
// ふだんの敵の落とすカードは控えめに（半分）
function cardDrop(n, p) { if (STAGE % 1 && Math.random() < p * .45) drop(rollWeapon(), n.x - 10, n.y + 16, 1); if (Math.random() < p * (STAGE % 1 ? 1 : .5)) drop(rollCard(), n.x + 10, n.y + 14, 1); }

// ---- 描画のちょっとした道具 ----
function shadow(x, y, w) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y, w, w * .35, 0, 0, 7); g.fill(); }
const corpseFade = n => { if (n.hp <= 0) g.globalAlpha = Math.max(0, 1 - n.t / 2); };

// ================= 雑魚 =================
const mk = (kind, x, y, hp, o = {}) => Object.assign({ kind, x, y, hx: x, hy: y, hp, maxHp: hp, st: 'idle', t: 0, vx: 0, vy: 0, stun: 0, flash: 0, cd: 1 + Math.random(), face: 1 }, o);
window.makeBat = (x, y) => mk('bat', x, y, 7, { a: Math.random() * 6 });
window.makeBeetle = (x, y) => mk('beetle', x, y, 14);
window.makeWyvern = (x, y) => mk('wyvern', x, y, 18);
window.makeBrute = (x, y) => mk('brute', x, y, 40);
window.makeSpider = (x, y) => mk('spider', x, y, 6);

Object.assign(FOES, {
  bat: {
    fade: 1, kb: 160, hit: n => ({ x: n.x, y: n.y - 18, r: 9 }),
    update(n, dt, dx, dy, d) {
      if (n.st === 'idle') { if (seesGirl(n, 210)) { n.st = 'circle'; SFX.squeak(); } return; }
      n.face = dx >= 0 ? 1 : -1;
      if (n.st === 'circle') { n.a += dt * 1.6; const tx = girl.x + Math.cos(n.a) * 80, ty = girl.y + Math.sin(n.a) * 50, ex = tx - n.x, ey = ty - n.y, e = Math.hypot(ex, ey) || 1; flyMove(n, ex / e * 110 * dt, ey / e * 110 * dt); n.cd -= dt; if (n.cd <= 0) { n.st = 'prep'; n.t = 0; n.dd = [dx / d, dy / d]; tone(2600, 3000, .1, 'square', .02); } }
      else if (n.st === 'prep') { if (n.t > .45) { n.st = 'dive'; n.t = 0; n.dd = [(girl.x - n.x) / d, (girl.y - n.y) / d]; } }
      else if (n.st === 'dive') { flyMove(n, n.dd[0] * 250 * dt, n.dd[1] * 250 * dt); if (d < 14) hurtGirl(1, n.x, n.y); if (n.t > .55) { n.st = 'circle'; n.cd = 1.6 + Math.random() * 1.2; } }
    },
    draw(n) {
      g.save(); corpseFade(n); shadow(n.x, n.y, 7);
      const y = n.y - 18 + Math.sin(time * 6 + n.a) * 2, f = n.hp <= 0 ? 0 : Math.sin(time * 26 + n.x) * 5, pr = n.st === 'prep' && (n.t * 14 | 0) % 2;
      flashDraw(() => { g.fillStyle = pr ? '#ffffff' : '#3a3448'; g.beginPath(); g.moveTo(n.x, y); g.lineTo(n.x - 11, y - 4 - f); g.lineTo(n.x - 7, y + 3); g.lineTo(n.x - 3, y + 1); g.lineTo(n.x, y + 6); g.lineTo(n.x + 3, y + 1); g.lineTo(n.x + 7, y + 3); g.lineTo(n.x + 11, y - 4 - f); g.closePath(); g.fill(); g.fillStyle = '#5a5068'; g.fillRect(n.x - 3, y - 2, 6, 6); g.fillStyle = '#ff5a4a'; g.fillRect(n.x - 2, y, 1, 1); g.fillRect(n.x + 1, y, 1, 1); }, n.flash > 0);
      g.restore(); if (n.stun > 0 && n.hp > 0) stars(n.x, n.y - 30);
    },
    defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 3); cardDrop(n, .02); famDrop(n, 'bat', .09); },
  },
  beetle: {
    fade: 1, kb: 60, hit: n => ({ x: n.x, y: n.y - 16, r: 11 }),
    armor: (n, kind, fx, fy) => { const fv = n.dd || [0, 1], ux = fx - n.x, uy = fy - n.y, d = Math.hypot(ux, uy) || 1; return (ux * fv[0] + uy * fv[1]) / d > .3 && n.st !== 'stunned' ? { mul: .5, armored: true } : { mul: 1, armored: false }; },
    update(n, dt, dx, dy, d) {
      if (n.st === 'idle') { if (seesGirl(n, 220)) n.st = 'near'; return; }
      if (n.st === 'near') { n.dd = [dx / d, dy / d]; if (d > 110) flyMove(n, dx / d * 44 * dt, dy / d * 44 * dt); n.cd -= dt; if (n.cd <= 0) { n.st = 'prep'; n.t = 0; noise(.5, .03, 2400); } }
      else if (n.st === 'prep') { n.dd = [dx / d, dy / d]; if (n.t > .6) { n.st = 'rush'; n.t = 0; } }
      else if (n.st === 'rush') { const hit = flyMove(n, n.dd[0] * 210 * dt, n.dd[1] * 210 * dt); if (d < 18) hurtGirl(1, n.x, n.y); if (hit) { n.st = 'stunned'; n.t = 0; shake = Math.max(shake, 3); SFX.thunk(); } else if (n.t > .8) { n.st = 'near'; n.cd = 1.8; } }
      else if (n.st === 'stunned') { if (n.t > 1.2) { n.st = 'near'; n.cd = 1; } }
    },
    draw(n) {
      g.save(); corpseFade(n); shadow(n.x, n.y, 9);
      const y = n.y - 16 + Math.sin(time * 5 + n.x) * 1.5, pr = n.st === 'prep' && (n.t * 14 | 0) % 2, open = n.st === 'rush' || n.st === 'prep';
      flashDraw(() => {
        if (open && n.hp > 0) { g.fillStyle = 'rgba(200,230,255,.45)'; g.beginPath(); g.ellipse(n.x - 8, y - 4, 7, 3, -.5 + Math.sin(time * 60) * .3, 0, 7); g.ellipse(n.x + 8, y - 4, 7, 3, .5 - Math.sin(time * 60) * .3, 0, 7); g.fill(); }
        g.fillStyle = pr ? '#ffffff' : '#3e5a2e'; g.beginPath(); g.ellipse(n.x, y, 10, 8, 0, 0, 7); g.fill(); g.fillStyle = '#5a7a44'; g.beginPath(); g.ellipse(n.x - 3, y - 3, 4, 3, 0, 0, 7); g.fill();
        g.strokeStyle = '#1e2e16'; g.lineWidth = 1; g.beginPath(); g.moveTo(n.x, y - 8); g.lineTo(n.x, y + 8); g.stroke();
        const fv = n.dd || [0, 1]; g.fillStyle = '#a8752e'; g.fillRect(n.x + fv[0] * 10 - 2, y + fv[1] * 8 - 2, 4, 4);
      }, n.flash > 0);
      g.restore(); if (n.st === 'stunned' && n.hp > 0) stars(n.x, n.y - 30);
    },
    defeat(n) { SFX.wound(); n.st = 'dead'; lootMats(n, 4); cardDrop(n, .04); famDrop(n, 'beetle', .09); },
  },
  wyvern: {
    fade: 1, kb: 80, hit: n => ({ x: n.x, y: n.y - 22, r: 12 }),
    update(n, dt, dx, dy, d) {
      if (n.st === 'idle') { if (seesGirl(n, 240)) { n.st = 'keep'; tone(300, 180, .3, 'sawtooth', .04); } return; }
      n.face = dx >= 0 ? 1 : -1;
      if (n.st === 'keep') { const want = d > 150 ? 1 : d < 110 ? -1 : 0, s = Math.sin(time * 1.3 + n.x) * .8; flyMove(n, (dx / d * want - dy / d * s) * 60 * dt, (dy / d * want + dx / d * s) * 60 * dt); n.cd -= dt; if (n.cd <= 0 && los(n.x, n.y - 22, girl.x, girl.y - 18)) { n.st = 'prep'; n.t = 0; } }
      else if (n.st === 'prep') { if (n.t > .6) { const a = Math.atan2(girl.y - 16 - (n.y - 22), girl.x - n.x); for (const o of [-.22, 0, .22]) fshot(n.x + n.face * 8, n.y - 22, Math.cos(a + o) * 150, Math.sin(a + o) * 150, { col: '#ff8a3d', r: 5 }); noise(.3, .05, 900); n.st = 'keep'; n.cd = 2.6; } }
    },
    draw(n) {
      g.save(); corpseFade(n); shadow(n.x, n.y, 10);
      const y = n.y - 22 + Math.sin(time * 3 + n.x) * 3, f = n.hp <= 0 ? 0 : Math.sin(time * 10 + n.x) * 6, glow = n.st === 'prep';
      g.translate(n.x, 0); g.scale(n.face, 1);
      flashDraw(() => {
        g.fillStyle = '#7a2a20'; g.beginPath(); g.moveTo(-2, y - 2); g.lineTo(-16, y - 10 - f); g.lineTo(-10, y + 2); g.closePath(); g.fill(); g.beginPath(); g.moveTo(2, y - 2); g.lineTo(12, y - 12 - f); g.lineTo(8, y + 2); g.closePath(); g.fill();
        g.fillStyle = '#a83a2a'; g.beginPath(); g.ellipse(0, y, 7, 5, 0, 0, 7); g.fill(); g.fillRect(-14, y, 9, 2); g.fillStyle = '#c85a3a'; g.fillRect(4, y - 7, 6, 5); g.fillStyle = '#ffe29a'; g.fillRect(8, y - 6, 1, 1);
        if (glow) { g.fillStyle = (n.t * 14 | 0) % 2 ? '#fff0a0' : '#ff8a3d'; g.fillRect(10, y - 4, 3, 2); }
      }, n.flash > 0);
      g.restore();
    },
    defeat(n) { SFX.wound(); n.st = 'dead'; lootMats(n, 5); cardDrop(n, .05); famDrop(n, 'wyvern', .08); },
  },
  brute: {
    kb: 20, hit: n => ({ x: n.x, y: n.y - 26, r: 15 }),
    armor: (n, kind, fx, fy) => { if (n.st === 'recover' || n.stun > 0) return { mul: 1.4, armored: false }; const fv = n.dd || [0, 1], ux = fx - n.x, uy = fy - n.y, d = Math.hypot(ux, uy) || 1; return (ux * fv[0] + uy * fv[1]) / d > .2 && kind !== 'bomb' ? { mul: .45, armored: true } : { mul: 1.2, armored: false }; },
    update(n, dt, dx, dy, d) {
      if (n.hp <= 0) return;
      if (n.st === 'idle') { if (seesGirl(n, 200)) { n.st = 'walk'; SFX.alert(); } return; }
      if (n.st === 'walk') { n.dd = [dx / d, dy / d]; n.face = dx >= 0 ? 1 : -1; if (d > 40) move(n, dx / d * 28 * dt, dy / d * 28 * dt, 9); n.cd -= dt;
        if (d < 64 && n.cd <= 0) { n.st = 'slamprep'; n.t = 0; n.ring = [n.x + n.dd[0] * 20, n.y + n.dd[1] * 14]; rings.push({ x: n.ring[0], y: n.ring[1], r: 54, t: 0, dur: .7, warn: true }); SFX.hiss(); }
        else if (d > 110 && d < 220 && n.cd <= -1.5) { n.st = 'chargeprep'; n.t = 0; SFX.alert(); } }
      else if (n.st === 'slamprep') { if (n.t > .7) { SFX.slam(); shake = 7; rings.push({ x: n.ring[0], y: n.ring[1], r: 54, t: 0, dur: .3, wave: true }); if (Math.hypot(girl.x - n.ring[0], (girl.y - n.ring[1]) / .6) < 54) hurtGirl(2, n.ring[0], n.ring[1]); n.st = 'recover'; n.t = 0; } }
      else if (n.st === 'recover') { if (n.t > 1) { n.st = 'walk'; n.cd = 1.2; } }
      else if (n.st === 'chargeprep') { if (n.t > .7) { n.st = 'charge'; n.t = 0; } }
      else if (n.st === 'charge') { const hit = move(n, n.dd[0] * 220 * dt, n.dd[1] * 220 * dt, 9); if (d < 22) hurtGirl(2, n.x, n.y); if (hit || n.t > .8) { n.st = 'recover'; n.t = hit ? -.6 : 0; if (hit) { shake = 6; SFX.slam(); } } }
    },
    draw(n) {
      const dead = n.hp <= 0, x = n.x, y = n.y, pr = (n.st === 'slamprep' || n.st === 'chargeprep') && (n.t * 12 | 0) % 2;
      if (n.st === 'chargeprep') { g.strokeStyle = 'rgba(255,90,60,.5)'; g.lineWidth = 10; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + n.dd[0] * 180, y - 8 + n.dd[1] * 180); g.stroke(); }
      shadow(x, y, 16);
      flashDraw(() => {
        if (dead) { g.fillStyle = '#3a3e4a'; g.fillRect(x - 18, y - 10, 36, 12); g.fillStyle = '#5a6070'; g.fillRect(x - 14, y - 14, 16, 6); return; }
        const st = Math.sin(n.t * 6) * (n.st === 'walk' ? 2 : 0);
        g.fillStyle = '#2a2e38'; g.fillRect(x - 11 + st, y - 14, 8, 14); g.fillRect(x + 3 - st, y - 14, 8, 14);
        g.fillStyle = pr ? '#ffffff' : '#4a5060'; g.fillRect(x - 16, y - 44, 32, 32); g.fillStyle = '#6a7284'; g.fillRect(x - 16, y - 44, 32, 5); g.fillStyle = '#a8752e'; g.fillRect(x - 3, y - 36, 6, 14);
        g.fillStyle = '#3a3e4a'; g.fillRect(x - 9, y - 54, 18, 12); g.fillStyle = '#ff5a4a'; g.fillRect(x - 5 + n.face * 2, y - 49, 3, 2); g.fillRect(x + 2 + n.face * 2, y - 49, 3, 2);
        const arm = n.st === 'slamprep' ? -18 : n.st === 'recover' ? 6 : 0; g.fillStyle = '#5a6070'; g.fillRect(x - 24, y - 42 + arm, 9, 22); g.fillRect(x + 15, y - 42 + arm, 9, 22); g.fillStyle = '#2a2e38'; g.fillRect(x - 25, y - 22 + arm, 11, 8); g.fillRect(x + 14, y - 22 + arm, 11, 8);
      }, n.flash > 0);
      if (n.st === 'recover' && !dead) stars(x, y - 62);
    },
    defeat(n) { SFX.boom(); shake = 5; n.st = 'dead'; lootMats(n, 10, 24); cardDrop(n, .12); if (Math.random() < .025) drop(rollWeapon(), n.x - 12, n.y + 14, 1); },
  },
  spider: {
    fade: 1, kb: 200, hit: n => ({ x: n.x, y: n.y - 6, r: 8 }),
    update(n, dt, dx, dy, d) {
      if (n.st === 'idle') { if (seesGirl(n, 180)) n.st = 'skitter'; return; }
      n.face = dx >= 0 ? 1 : -1;
      if (n.st === 'skitter') { const a = Math.atan2(dy, dx) + Math.sin(n.t * 7 + n.x) * 1.1; move(n, Math.cos(a) * 60 * dt, Math.sin(a) * 60 * dt); n.cd -= dt; if (n.cd <= 0 && d < 150) { n.st = 'crouch'; n.t = 0; n.dd = [dx / d, dy / d]; } }
      else if (n.st === 'crouch') { if (n.t > .3) { n.st = 'leap'; n.t = 0; } }
      else if (n.st === 'leap') { move(n, n.dd[0] * 240 * dt, n.dd[1] * 240 * dt); if (d < 13) hurtGirl(1, n.x, n.y); if (n.t > .32) { n.st = 'skitter'; n.cd = 1.2 + Math.random(); } }
    },
    draw(n) {
      g.save(); corpseFade(n); shadow(n.x, n.y, 7);
      const h = n.st === 'leap' ? Math.sin(n.t / .32 * Math.PI) * 10 : n.st === 'crouch' ? -2 : 0, y = n.y - 6 - h;
      flashDraw(() => {
        g.strokeStyle = '#2a2230'; g.lineWidth = 1.5; for (let k = 0; k < 4; k++) { const ph = Math.sin(time * 20 + k) * 2; g.beginPath(); g.moveTo(n.x, y); g.lineTo(n.x - 9, y - 3 + k * 3 + ph); g.lineTo(n.x - 11, y + 4 + k * 2); g.moveTo(n.x, y); g.lineTo(n.x + 9, y - 3 + k * 3 - ph); g.lineTo(n.x + 11, y + 4 + k * 2); g.stroke(); }
        g.fillStyle = n.st === 'crouch' && (n.t * 16 | 0) % 2 ? '#ffffff' : '#4a3e5a'; g.beginPath(); g.ellipse(n.x, y, 6, 5, 0, 0, 7); g.fill(); g.fillStyle = '#ff5a4a'; g.fillRect(n.x - 2 + n.face * 2, y - 2, 1, 1); g.fillRect(n.x + 1 + n.face * 2, y - 2, 1, 1);
      }, n.flash > 0);
      g.restore();
    },
    defeat(n) { SFX.squeak(); n.st = 'dead'; lootMats(n, 3); cardDrop(n, .02); },
  },
});

// ================= 中ボス（倒すと先へ進める） =================
function midDefeat(n, weapon) {
  SFX.boom(); shake = 10; n.st = 'dead'; S.mid[STAGE] = true; dirty = true; SFX.gate();
  // 初めて倒したときはたくさん落とす。2回目からは少なめ（確率で）
  S.kills = S.kills || {}; const first = !S.kills[n.kind]; S.kills[n.kind] = (S.kills[n.kind] || 0) + 1;
  if (first) { lootMats(n, 12, 40); drop(rollCard(), n.x - 18, n.y + 20, 1); drop(rollCard(), n.x + 18, n.y + 20, 1); drop('goldgear', n.x, n.y + 30, 2); if (weapon && !owns(weapon)) drop('w:' + weapon, n.x, n.y + 6, 1); else drop(rollWeapon(), n.x, n.y + 6, 1); }
  else { lootMats(n, 5, 40); if (Math.random() < .25) drop(rollCard(), n.x - 18, n.y + 20, 1); if (Math.random() < .35) drop('goldgear', n.x, n.y + 30, 1); if (Math.random() < .1) drop(weapon && !owns(weapon) ? 'w:' + weapon : rollWeapon(), n.x, n.y + 6, 1); }
  for (let k = 0; k < 40; k++) sparks(n.x, n.y - 20, k % 2 ? '#ffd27a' : '#cfd6e6', 1);
}
const wakeMid = (n, R = 230) => { if (n.st === 'sleep' && Math.hypot(girl.x - n.x, girl.y - n.y) < R && los(n.x, n.y - 24, girl.x, girl.y - 18)) { n.st = 'roar'; n.t = 0; SFX.alert(); tone(160, 90, .8, 'sawtooth', .07); shake = 5; } };
window.makeHound = (x, y) => mk('hound', x, y, 340, { st: 'sleep', combo: 0 });
window.makeCrab = (x, y) => mk('crab', x, y, 440, { st: 'sleep' });
window.makeKnight = (x, y) => mk('knight', x, y, 560, { st: 'sleep', spin: 0 });

Object.assign(FOES, {
  // 犬舎の番犬：走り回り、噛みつきの連続突進・飛びかかり・遠吠え
  hound: {
    mid: 1, kb: 0, hit: n => ({ x: n.x, y: n.y - 18, r: 20 }),
    armor: n => ({ mul: n.st === 'land' || n.st === 'tired' ? 1.6 : 1, armored: false }),
    update(n, dt, dx, dy, d) {
      if (n.hp <= 0) return; wakeMid(n); if (n.st === 'sleep') return;
      const p2 = n.hp < n.maxHp / 2; n.face = dx >= 0 ? 1 : -1;
      if (d < 22 && n.st === 'bite') hurtGirl(1, n.x, n.y); // 体が触れて痛いのは、噛みつきの突進中だけ
      if (n.st === 'roar') { if (n.t > 1) { n.st = 'run'; n.t = 0; n.cd = 1; n.a = Math.atan2(n.y - girl.y, n.x - girl.x); n.howl = 6; } return; }
      if (n.st === 'run') {
        n.a += dt * (p2 ? 1.3 : 1); const tx = girl.x + Math.cos(n.a) * 120, ty = girl.y + Math.sin(n.a) * 80, ex = tx - n.x, ey = ty - n.y, e = Math.hypot(ex, ey) || 1;
        if (move(n, ex / e * (p2 ? 105 : 80) * dt, ey / e * (p2 ? 105 : 80) * dt, 12)) n.a += .6;
        n.cd -= dt; n.howl -= dt;
        if (n.cd <= 0) {
          if (n.howl <= 0) { n.st = 'howl'; n.t = 0; n.howl = 11; rings.push({ x: n.x, y: n.y, r: 80, t: 0, dur: .8, warn: true }); tone(200, 500, .8, 'sawtooth', .05); }
          else if (Math.random() < .55) { n.st = 'bprep'; n.t = 0; n.combo = p2 ? 3 : 2; n.dd = [dx / d, dy / d]; tone(140, 110, .5, 'sawtooth', .05); }
          else { n.st = 'pprep'; n.t = 0; n.tg = [girl.x, girl.y]; rings.push({ x: girl.x, y: girl.y, r: 44, t: 0, dur: 1.0, warn: true }); SFX.alert(); }
        }
      } else if (n.st === 'bprep') { if (n.t < .4) n.dd = [dx / d, dy / d]; if (n.t > (p2 ? .6 : .75)) { n.st = 'bite'; n.t = 0; SFX.stomp(); } }
      else if (n.st === 'bite') { move(n, n.dd[0] * 260 * dt, n.dd[1] * 260 * dt, 12); if (n.t > .3) { n.combo--; if (n.combo > 0) { n.st = 'bprep'; n.t = .1; } else { n.st = 'tired'; n.t = 0; } } }
      else if (n.st === 'tired') { if (n.t > .9) { n.st = 'run'; n.cd = 1.4; } }
      else if (n.st === 'pprep') { if (n.t > 1.0) { n.st = 'pounce'; n.t = 0; n.from = [n.x, n.y]; } }
      else if (n.st === 'pounce') { const k = Math.min(1, n.t / .45); n.x = n.from[0] + (n.tg[0] - n.from[0]) * k; n.y = n.from[1] + (n.tg[1] - n.from[1]) * k; n.h = Math.sin(k * Math.PI) * 40;
        if (k >= 1) { n.h = 0; SFX.slam(); shake = 8; rings.push({ x: n.x, y: n.y, r: 44, t: 0, dur: .3, wave: true }); if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < 44) hurtGirl(p2 ? 2 : 1, n.x, n.y); if (p2) shockwave(n.x, n.y, 150, 160); n.st = 'land'; n.t = 0; while (solidAt(n.x / TS | 0, n.y / TS | 0)) n.y += 4; } }
      else if (n.st === 'land') { if (n.t > .9) { n.st = 'run'; n.cd = 1; } }
      else if (n.st === 'howl') { if (n.t > .8 && !n.howled) { n.howled = 1; rings.push({ x: n.x, y: n.y, r: 80, t: 0, dur: .35, wave: true }); if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < 80) hurtGirl(1, n.x, n.y); for (const k of [-1, 1]) if (enemies.filter(e => e.kind === 'rat' && e.hp > 0).length < 5) { const r = makeRat(n.x + k * 24, n.y + 10); r.st = 'chase'; enemies.push(r); } }
        if (n.t > 1.3) { n.howled = 0; n.st = 'run'; n.cd = .8; } }
    },
    draw(n) {
      const crouch = n.st === 'bprep' || n.st === 'pprep', x = n.x + (crouch ? (Math.random() - .5) * 2 : 0), y = n.y - (n.h || 0) + (crouch ? 4 : 0), dead = n.hp <= 0, pr = crouch && n.t > .3 && (n.t * 12 | 0) % 2;
      if (n.st === 'bprep') { const k = Math.min(1, n.t / .6); g.strokeStyle = `rgba(255,90,60,${.25 + .5 * k})`; g.lineWidth = 6 + 10 * k; g.beginPath(); g.moveTo(x, n.y - 10); g.lineTo(x + n.dd[0] * 90, n.y - 10 + n.dd[1] * 90); g.stroke(); }
      shadow(n.x, n.y, 18);
      g.save(); g.translate(x, 0); g.scale(n.face, 1);
      flashDraw(() => {
        if (dead) { g.fillStyle = '#3a3240'; g.fillRect(-20, y - 12, 40, 12); g.fillStyle = '#5a4a3a'; g.fillRect(14, y - 16, 10, 8); return; }
        const run = ['run', 'bite', 'pounce'].includes(n.st) ? Math.sin(time * 22) * 3 : 0;
        g.fillStyle = '#2a2430'; g.fillRect(-16 + run, y - 10, 5, 10); g.fillRect(-8 - run, y - 10, 5, 10); g.fillRect(6 + run, y - 10, 5, 10); g.fillRect(12 - run, y - 10, 5, 10);
        g.fillStyle = pr ? '#ffffff' : '#5a4a3a'; g.fillRect(-20, y - 26, 36, 18); g.fillStyle = '#7a6448'; g.fillRect(-20, y - 26, 36, 4); g.fillStyle = '#a8752e'; for (let k = 0; k < 4; k++) g.fillRect(-16 + k * 8, y - 20, 4, 4);
        g.fillStyle = '#4a3a2e'; g.fillRect(12, y - 34, 16, 14); g.fillStyle = '#e8eef8'; g.fillRect(24, y - 22, 6, 2); g.fillStyle = '#ff5a4a'; g.fillRect(20, y - 30, 3, 3);
        g.fillStyle = '#3a2e24'; g.fillRect(12, y - 38, 4, 6); g.fillRect(-26, y - 26, 8, 3);
        if (n.st === 'howl') { g.fillStyle = '#1a1018'; g.fillRect(24, y - 26, 6, 5); }
      }, n.flash > 0);
      g.restore();
      if ((n.st === 'land' || n.st === 'tired') && !dead) stars(n.x, n.y - 46);
      if (n.st === 'sleep') { g.fillStyle = 'rgba(216,208,230,.5)'; g.fillRect(n.x + 18, n.y - 46 - (time * 6 % 6), 3, 3); }
    },
    defeat(n) { midDefeat(n, 'sword'); },
  },
  // 貯水池の大蟹：横歩き、鋏、泡の弾幕、間欠泉
  crab: {
    mid: 1, kb: 0, hit: n => ({ x: n.x, y: n.y - 20, r: 22 }),
    armor: (n, kind) => n.st === 'gape' ? { mul: 1.6, armored: false } : kind === 'bomb' ? { mul: 1, armored: false } : { mul: .5, armored: true },
    update(n, dt, dx, dy, d) {
      if (n.hp <= 0) return; wakeMid(n, 240); if (n.st === 'sleep') return;
      const p2 = n.hp < n.maxHp / 2;
      if (d < 26) hurtGirl(1, n.x, n.y);
      if (n.st === 'roar') { if (n.t > 1) { n.st = 'walk'; n.cd = 1.2; } return; }
      if (n.st === 'walk') {
        const sx = Math.sign(girl.x - n.x) * Math.min(1, Math.abs(girl.x - n.x) / 30), sy = d > 120 ? Math.sign(dy) : d < 70 ? -Math.sign(dy) * .5 : 0;
        move(n, sx * (p2 ? 56 : 42) * dt, sy * 24 * dt, 18); n.cd -= dt;
        if (n.cd <= 0) {
          if (d < 80) { n.st = 'snapprep'; n.t = 0; n.ring = [n.x + dx / d * 30, n.y + dy / d * 20]; rings.push({ x: n.ring[0], y: n.ring[1], r: 50, t: 0, dur: .55, warn: true }); SFX.hiss(); }
          else if (Math.random() < .5) { n.st = 'bubbles'; n.t = 0; n.waves = p2 ? 3 : 2; }
          else { n.st = 'geyser'; n.t = 0; const pts = [[girl.x, girl.y]]; for (let k = 0; k < (p2 ? 5 : 3); k++) { const a = Math.random() * 6.28, r = 40 + Math.random() * 50; pts.push([girl.x + Math.cos(a) * r, girl.y + Math.sin(a) * r * .7]); } eruptAt(pts, 30, .9, 1); }
        }
      } else if (n.st === 'snapprep') { if (n.t > .55) { SFX.slam(); shake = 6; rings.push({ x: n.ring[0], y: n.ring[1], r: 50, t: 0, dur: .3, wave: true }); if (Math.hypot(girl.x - n.ring[0], (girl.y - n.ring[1]) / .6) < 50) hurtGirl(2, n.ring[0], n.ring[1]); n.st = 'gape'; n.t = 0; } }
      else if (n.st === 'gape') { if (n.t > 1) { n.st = 'walk'; n.cd = 1; } }
      else if (n.st === 'bubbles') { if (n.t > .5) { n.t = 0; n.waves--; const a0 = Math.atan2(girl.y - 16 - (n.y - 20), girl.x - n.x), c = 9; for (let k = 0; k < c; k++) { const a = a0 + (k - (c - 1) / 2) * .16; fshot(n.x, n.y - 20, Math.cos(a) * 120, Math.sin(a) * 120, { col: '#9fd8ec', r: 5 }); } noise(.2, .03, 2000); if (n.waves <= 0) { n.st = 'walk'; n.cd = 1.4; } } }
      else if (n.st === 'geyser') { if (n.t > 1.2) { n.st = 'walk'; n.cd = 1.2; } }
    },
    draw(n) {
      const x = n.x, y = n.y, dead = n.hp <= 0, pr = n.st === 'snapprep' && (n.t * 12 | 0) % 2, open = n.st === 'gape';
      shadow(x, y, 24);
      flashDraw(() => {
        if (dead) { g.fillStyle = '#4a2a24'; g.beginPath(); g.ellipse(x, y - 8, 24, 9, 0, 0, 7); g.fill(); return; }
        const w = Math.sin(time * 10) * (n.st === 'walk' ? 2 : 0);
        g.strokeStyle = '#6a2a20'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x - 14, y - 14 + k * 3); g.lineTo(x - 30, y - 6 + k * 4 + w); g.moveTo(x + 14, y - 14 + k * 3); g.lineTo(x + 30, y - 6 + k * 4 - w); g.stroke(); }
        g.fillStyle = pr ? '#ffffff' : '#a83a2a'; g.beginPath(); g.ellipse(x, y - 22, 26, 15, 0, 0, 7); g.fill(); g.fillStyle = '#c85a3a'; g.beginPath(); g.ellipse(x - 6, y - 28, 12, 6, 0, 0, 7); g.fill();
        g.fillStyle = '#a8752e'; for (let k = -2; k <= 2; k++) g.fillRect(x + k * 8 - 1, y - 34, 2, 4);
        for (const s of [-1, 1]) { g.fillStyle = '#c85a3a'; g.beginPath(); g.ellipse(x + s * 30, y - 34, 10, 8, s * .4, 0, 7); g.fill(); g.fillStyle = '#1a1018'; g.beginPath(); g.moveTo(x + s * 30, y - 34); g.lineTo(x + s * 42, y - (open ? 46 : 38)); g.lineTo(x + s * 40, y - 30); g.closePath(); g.fill(); }
        g.fillStyle = '#1a1018'; g.fillRect(x - 7, y - 40, 4, 6); g.fillRect(x + 3, y - 40, 4, 6); g.fillStyle = '#ffe29a'; g.fillRect(x - 6, y - 40, 2, 2); g.fillRect(x + 4, y - 40, 2, 2);
        if (open) { g.fillStyle = '#ffd27a'; g.fillRect(x - 8, y - 20, 16, 5); }
      }, n.flash > 0);
      if (n.st === 'gape' && !dead) stars(x, y - 54);
    },
    defeat(n) { midDefeat(n, 'spear'); },
  },
  // 鎖鉄球の騎士：鉄球を振り回し、跳んで叩きつけ、斬撃を飛ばす
  knight: {
    mid: 1, kb: 0, hit: n => ({ x: n.x, y: n.y - 30, r: 16 }),
    armor: n => ({ mul: n.st === 'land' ? 1.6 : n.st === 'spin' ? .6 : 1, armored: n.st === 'spin' }),
    update(n, dt, dx, dy, d) {
      if (n.hp <= 0) return; wakeMid(n, 240); if (n.st === 'sleep') return;
      const p2 = n.hp < n.maxHp / 2; n.face = dx >= 0 ? 1 : -1;
      if (d < 22) hurtGirl(1, n.x, n.y);
      if (n.st === 'roar') { if (n.t > 1) { n.st = 'walk'; n.cd = 1; } return; }
      if (n.st === 'walk') {
        if (d > 50) move(n, dx / d * (p2 ? 46 : 36) * dt, dy / d * (p2 ? 46 : 36) * dt, 10); n.cd -= dt;
        if (n.cd <= 0) { const r = Math.random();
          if (r < .35) { n.st = 'spinprep'; n.t = 0; rings.push({ x: n.x, y: n.y, r: p2 ? 92 : 78, t: 0, dur: .6, warn: true }); SFX.hiss(); }
          else if (r < .7) { n.st = 'lprep'; n.t = 0; n.tg = [girl.x, girl.y]; rings.push({ x: girl.x, y: girl.y, r: 50, t: 0, dur: .8, warn: true }); SFX.alert(); }
          else { n.st = 'wprep'; n.t = 0; } }
      } else if (n.st === 'spinprep') { if (n.t > .6) { n.st = 'spin'; n.t = 0; } }
      else if (n.st === 'spin') {
        n.spin += dt * (p2 ? 9 : 7); const R = p2 ? 80 : 66, bx = n.x + Math.cos(n.spin) * R, by = n.y - 16 + Math.sin(n.spin) * R * .6;
        if (Math.hypot(girl.x - bx, girl.y - 16 - by) < 14) hurtGirl(2, bx, by); if (d > 30) move(n, dx / d * 30 * dt, dy / d * 30 * dt, 10);
        if ((n.t * 6 | 0) !== ((n.t - dt) * 6 | 0)) noise(.08, .03, 1200);
        if (n.t > 2.6) { n.st = 'dizzy'; n.t = 0; }
      } else if (n.st === 'dizzy') { if (n.t > .9) { n.st = 'walk'; n.cd = .8; } }
      else if (n.st === 'lprep') { if (n.t > .8) { n.st = 'leap'; n.t = 0; n.from = [n.x, n.y]; } }
      else if (n.st === 'leap') { const k = Math.min(1, n.t / .5); n.x = n.from[0] + (n.tg[0] - n.from[0]) * k; n.y = n.from[1] + (n.tg[1] - n.from[1]) * k; n.h = Math.sin(k * Math.PI) * 50;
        if (k >= 1) { n.h = 0; SFX.slam(); shake = 9; rings.push({ x: n.x, y: n.y, r: 50, t: 0, dur: .3, wave: true }); if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < 50) hurtGirl(2, n.x, n.y); shockwave(n.x, n.y, p2 ? 190 : 140, 150); n.st = 'land'; n.t = 0; while (solidAt(n.x / TS | 0, n.y / TS | 0)) n.y += 4; } }
      else if (n.st === 'land') { if (n.t > 1) { n.st = 'walk'; n.cd = .8; } }
      else if (n.st === 'wprep') { if (n.t > .5) { const a0 = Math.atan2(girl.y - 16 - (n.y - 30), girl.x - n.x), c = p2 ? 5 : 3; for (let k = 0; k < c; k++) { const a = a0 + (k - (c - 1) / 2) * .28; fshot(n.x, n.y - 30, Math.cos(a) * 170, Math.sin(a) * 170, { col: '#e8eef8', r: 6 }); } SFX.swing(); n.st = 'walk'; n.cd = 1.2; } }
    },
    draw(n) {
      const x = n.x, y = n.y - (n.h || 0), dead = n.hp <= 0, pr = (n.st === 'lprep' || n.st === 'spinprep' || n.st === 'wprep') && (n.t * 12 | 0) % 2;
      shadow(n.x, n.y, 16);
      if (n.st === 'spin') { const R = n.hp < n.maxHp / 2 ? 80 : 66, bx = n.x + Math.cos(n.spin) * R, by = n.y - 16 + Math.sin(n.spin) * R * .6; g.strokeStyle = '#6a7084'; g.lineWidth = 2; g.beginPath(); g.moveTo(n.x, n.y - 30); g.lineTo(bx, by); g.stroke(); g.fillStyle = '#3a3e4a'; g.beginPath(); g.arc(bx, by, 9, 0, 7); g.fill(); g.fillStyle = '#8a94a8'; for (let k = 0; k < 6; k++) { const a = k * 1.05 + time * 5; g.fillRect(bx + Math.cos(a) * 10 - 1, by + Math.sin(a) * 10 - 1, 3, 3); } }
      flashDraw(() => {
        if (dead) { g.fillStyle = '#3a3e4a'; g.fillRect(x - 18, n.y - 10, 36, 10); g.fillStyle = '#8a94a8'; g.fillRect(x - 6, n.y - 16, 12, 6); return; }
        g.fillStyle = '#2a2e38'; g.fillRect(x - 8, y - 16, 6, 16); g.fillRect(x + 2, y - 16, 6, 16);
        g.fillStyle = pr ? '#ffffff' : '#6a7284'; g.fillRect(x - 13, y - 44, 26, 30); g.fillStyle = '#8a94a8'; g.fillRect(x - 13, y - 44, 26, 4); g.fillStyle = '#a8752e'; g.beginPath(); g.arc(x, y - 30, 6, 0, 7); g.fill(); g.strokeStyle = '#2a2230'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x + Math.cos(time * 2) * 5, y - 30 + Math.sin(time * 2) * 5); g.stroke();
        g.fillStyle = '#4a5060'; g.fillRect(x - 9, y - 58, 18, 15); g.fillStyle = '#1a1018'; g.fillRect(x - 7, y - 52, 14, 3); g.fillStyle = '#ff5a4a'; g.fillRect(x - 4 + n.face * 2, y - 52, 3, 2); g.fillStyle = '#c0392b'; g.fillRect(x - 2, y - 64, 4, 7);
        g.fillStyle = '#5a6070'; g.fillRect(x - 19, y - 42, 7, 18); g.fillRect(x + 12, y - 42, 7, 18);
      }, n.flash > 0);
      if ((n.st === 'land' || n.st === 'dizzy') && !dead) stars(n.x, n.y - 70);
    },
    defeat(n) { midDefeat(n, 'laser'); },
  },
});

// ================= 1面のボスに技を足す：地割れ（予告の円）と衝撃の輪 =================
const _updateBoss = updateBoss;
updateBoss = function (n, dt, dx, dy, dist) {
  if (n.st === 'sleep' || n.st === 'dying' || n.st === 'wake' || n.stun > 0) return _updateBoss(n, dt, dx, dy, dist);
  n.qT = (n.qT ?? 6) - dt; const p2 = n.hp <= n.maxHp / 2;
  if (n.st === 'quake') { if (n.t > 1.4) { n.st = 'walk'; n.t = 0; } return; }
  if (n.st === 'roarwave') { if (n.t > .8 && !n.waved) { n.waved = 1; SFX.slam(); shake = 8; shockwave(n.x, n.y, 220, 170, 1); if (p2) later(.45, () => shockwave(n.x, n.y, 220, 170, 1)); } if (n.t > 1.3) { n.waved = 0; n.st = 'walk'; n.t = 0; n.vuln = .8; } return; }
  if (n.st === 'walk' && n.qT <= 0) {
    n.qT = p2 ? 6 : 8.5;
    if (Math.random() < .5) { n.st = 'quake'; n.t = 0; SFX.stomp(); const pts = [[girl.x, girl.y]]; for (let k = 0; k < (p2 ? 6 : 4); k++) { const a = Math.random() * 6.28, r = 40 + Math.random() * 70; pts.push([girl.x + Math.cos(a) * r, girl.y + Math.sin(a) * r * .7]); } eruptAt(pts, 34, 1, 1, '#9aa4b8'); }
    else { n.st = 'roarwave'; n.t = 0; rings.push({ x: n.x, y: n.y, r: 60, t: 0, dur: .8, warn: true }); SFX.hiss(); }
    return;
  }
  return _updateBoss(n, dt, dx, dy, dist);
};

// 倒れて戻ったとき、生きている中ボスは元の場所で眠り直し、体力も戻る
function resetMids() { if (!S.mid[STAGE]) for (const n of enemies) if (n.twin && n.hp <= 0 && n.twin.hp > 0) { n.hp = 1; n.st = 'sleep'; } for (const n of enemies) if (FOES[n.kind] && FOES[n.kind].mid && n.hp > 0) { n.hp = n.maxHp; n.st = 'sleep'; n.x = n.hx; n.y = n.hy; n.h = 0; n.t = 0; } fshots.length = 0; hazards.length = 0; pend.length = 0; }
// 1面に足す敵（鋳造所の番犬と、道中の新しい雑魚）
const _spawnEnemies = spawnEnemies;
spawnEnemies = function () {
  _spawnEnemies();
  enemies.push(makeJailer(12 * TS, 5.2 * TS));
  enemies.push(makeHound(50 * TS, 31 * TS));
  for (const [x, y] of [[46, 27], [53, 28], [48, 33], [56, 31], [47, 30]]) enemies.push(makeSpider(x * TS, y * TS));
  for (const [x, y] of [[50, 27], [43, 32]]) enemies.push(makeBat(x * TS, y * TS));
  enemies.push(makeBrute(54 * TS, 26.5 * TS));
  for (const [x, y] of [[10, 16], [16, 20], [26, 18]]) enemies.push(makeBat(x * TS, y * TS));
  for (const [x, y] of [[33, 19], [24, 21], [36, 14]]) enemies.push(makeSpider(x * TS, y * TS));
  enemies.push(makeBeetle(48 * TS, 8 * TS), makeBeetle(44 * TS, 16 * TS));
};

// 少し離れた所から、まっすぐの光線（予告の赤い点線のあとに撃つ）
function lineShot(x, y, a, len, delay = .8, dmg = 1) { hazards.push({ k: 'line', x, y, a, len, t: -delay, dur: .25, dmg, hit: false }); }

// ================= ボス・中ボス：体力で段階が変わる（速くなり、雑魚を呼ぶ） =================
const BOSSCFG = {
  boss: { on: n => S.bossLock && !['sleep', 'dying', 'wake'].includes(n.st), sum: [[9, ['rat', 'rat']], [7, ['rat', 'spider', 'spider']], [5, ['spider', 'spider', 'bat', 'bat']]] },
  pboss: { on: n => S2.bossOn, sum: [[10, ['spider', 'spider']], [7, ['spider', 'bat', 'bat']], [5, ['beetle', 'spider', 'spider', 'bat']]] },
  tboss: { on: n => S3.bossOn, sum: [[10, ['bat', 'bat']], [8, ['keeper', 'bat']], [6, ['keeper', 'bat', 'bat', 'spider']]] },
  hound: { on: n => n.st !== 'sleep', sum: [[0], [9, ['rat', 'rat']], [6, ['rat', 'rat', 'spider']]] },
  crab: { on: n => n.st !== 'sleep', sum: [[0], [9, ['spider', 'spider']], [6, ['spider', 'spider', 'bat']]] },
  knight: { on: n => n.st !== 'sleep', sum: [[0], [10, ['bat', 'bat']], [7, ['brute']]] },
};
const phaseOf = n => { const r = n.hp / n.maxHp; return r > .6 ? 1 : r > .3 ? 2 : 3; };
function summon(n, kind) {
  for (let k = 0; k < 8; k++) {
    const a = Math.random() * 6.28, r = 50 + Math.random() * 60, x = n.x + Math.cos(a) * r, y = n.y + Math.sin(a) * r * .7;
    if (solidAt(x / TS | 0, y / TS | 0)) continue;
    const m = kind === 'rat' ? makeRat(x, y) : kind === 'keeper' ? makeKeeper(x / TS, y / TS) : window['make' + kind[0].toUpperCase() + kind.slice(1)](x, y);
    m.minion = true; m.st = kind === 'rat' ? 'chase' : kind === 'keeper' ? 'walk' : m.st; if (['bat'].includes(kind)) m.st = 'circle'; if (['spider'].includes(kind)) m.st = 'skitter'; if (['beetle'].includes(kind)) m.st = 'near'; if (kind === 'brute') m.st = 'walk';
    enemies.push(m); for (let q = 0; q < 10; q++) sparks(x, y - 10, '#cfd6e6', 1); return;
  }
}
const _updateEnemyF = updateEnemy;
updateEnemy = function (n, dt) {
  const C = BOSSCFG[n.kind] || (FOES[n.kind] && FOES[n.kind].cfg);
  if (C && n.hp > 0 && C.on(n)) {
    const p = phaseOf(n);
    if (n.phase !== p) { if (n.phase) { SFX.alert(); tone(150, 80, .8, 'sawtooth', .07); shake = 8; shockwave(n.x, n.y, 160, 180, 1); rings.push({ x: n.x, y: n.y, r: 70, t: 0, dur: .4, wave: true }); } n.phase = p; n.sumT = 2; }
    const [every, list] = C.sum[p - 1];
    if (every) { n.sumT = (n.sumT ?? every) - dt; if (n.sumT <= 0) { n.sumT = every; if (enemies.filter(e => e.minion && e.hp > 0).length < 7) for (const k of list) summon(n, k); } }
    dt *= [1, 1.15, 1.35][p - 1];
  }
  return _updateEnemyF(n, dt);
};

// ================= 4面から出る雑魚 =================
window.makeGolem = (x, y) => mk('golem', x, y, 30);
window.makeSentry = (x, y) => mk('sentry', x, y, 24, { aim: 0 });
Object.assign(FOES, {
  // 歯車の人形：重い足取りで近づき、歯車を投げ、近いと叩きつける
  golem: {
    kb: 30, hit: n => ({ x: n.x, y: n.y - 26, r: 14 }),
    update(n, dt, dx, dy, d) {
      if (n.hp <= 0) return; if (n.st === 'idle') { if (seesGirl(n, 220)) n.st = 'walk'; return; }
      n.face = dx >= 0 ? 1 : -1;
      if (n.st === 'walk') { if (d > 70) move(n, dx / d * 30 * dt, dy / d * 30 * dt, 9); n.cd -= dt;
        if (n.cd <= 0) { if (d < 70) { n.st = 'slamprep'; n.t = 0; rings.push({ x: n.x, y: n.y, r: 56, t: 0, dur: .7, warn: true }); SFX.hiss(); } else { n.st = 'throw'; n.t = 0; } } }
      else if (n.st === 'throw') { if (n.t > .5) { const a = Math.atan2(girl.y - 16 - (n.y - 30), girl.x - n.x); for (const o of [-.15, .15]) fshot(n.x, n.y - 30, Math.cos(a + o) * 160, Math.sin(a + o) * 160, { col: '#c8962e', r: 6 }); SFX.swing(); n.st = 'walk'; n.cd = 2.2; } }
      else if (n.st === 'slamprep') { if (n.t > .7) { SFX.slam(); shake = 6; rings.push({ x: n.x, y: n.y, r: 56, t: 0, dur: .3, wave: true }); if (Math.hypot(girl.x - n.x, (girl.y - n.y) / .6) < 56) hurtGirl(1, n.x, n.y); n.st = 'rest'; n.t = 0; } }
      else if (n.st === 'rest') { if (n.t > .9) { n.st = 'walk'; n.cd = 1.4; } }
    },
    draw(n) {
      const x = n.x, y = n.y, dead = n.hp <= 0, pr = (n.st === 'slamprep' || n.st === 'throw') && (n.t * 12 | 0) % 2; shadow(x, y, 14);
      flashDraw(() => {
        if (dead) { g.fillStyle = '#5a4a32'; g.fillRect(x - 14, y - 8, 28, 8); gearShape2(x + 6, y - 10, 6, '#a8752e'); return; }
        const st = n.st === 'walk' ? Math.sin(n.t * 5) * 2 : 0;
        g.fillStyle = '#4a3a24'; g.fillRect(x - 9 + st, y - 14, 7, 14); g.fillRect(x + 2 - st, y - 14, 7, 14);
        g.fillStyle = pr ? '#ffffff' : '#7a6040'; g.fillRect(x - 13, y - 40, 26, 28); gearShape2(x, y - 27, 8, '#c8962e', time * 2); g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(x, y - 27, 3, 0, 7); g.fill();
        g.fillStyle = '#6a5034'; g.fillRect(x - 8, y - 52, 16, 13); g.fillStyle = '#ffb060'; g.fillRect(x - 4 + n.face * 2, y - 47, 3, 3);
        g.fillStyle = '#5a4430'; g.fillRect(x - 19, y - 38, 6, 20); g.fillRect(x + 13, y - 38, 6, 20);
      }, n.flash > 0);
      if (n.st === 'rest' && !dead) stars(x, y - 60);
    },
    defeat(n) { SFX.boom(); n.st = 'dead'; lootMats(n, 8, 20); cardDrop(n, .1); },
  },
  // 見張り砲台：動かない。赤い点線で狙い、少しして光線を撃つ
  sentry: {
    kb: 0, hit: n => ({ x: n.x, y: n.y - 16, r: 11 }),
    update(n, dt, dx, dy, d) {
      if (n.hp <= 0) return; n.cd -= dt;
      if (n.cd <= 0 && d < 300 && los(n.x, n.y - 16, girl.x, girl.y - 16)) { n.cd = 2.6; n.aim = Math.atan2(girl.y - 14 - (n.y - 16), girl.x - n.x); lineShot(n.x, n.y - 16, n.aim, 320, .8, 1); tone(800, 1600, .6, 'sine', .03); }
    },
    draw(n) {
      const x = n.x, y = n.y, dead = n.hp <= 0; shadow(x, y, 11);
      flashDraw(() => {
        g.fillStyle = '#3a3e4a'; g.fillRect(x - 10, y - 10, 20, 10); g.fillStyle = '#5a6070'; g.fillRect(x - 8, y - 24, 16, 14);
        if (!dead) { g.save(); g.translate(x, y - 18); g.rotate(n.aim); g.fillStyle = '#2a2e38'; g.fillRect(0, -2, 14, 4); g.restore(); g.fillStyle = n.cd > 1.8 ? '#ff5a4a' : '#ff9a7a'; g.beginPath(); g.arc(x, y - 18, 3, 0, 7); g.fill(); }
        else { g.fillStyle = '#2a2a2a'; g.fillRect(x - 6, y - 20, 12, 6); }
      }, n.flash > 0);
    },
    defeat(n) { SFX.boom(); n.st = 'dead'; lootMats(n, 6, 16); cardDrop(n, .08); },
  },
});
function gearShape2(cx, cy, R, col, a = 0) { g.fillStyle = col; g.beginPath(); for (let k = 0; k < 16; k++) { const t = a + k * Math.PI / 8, r = k % 2 ? R : R + 3; g.lineTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r); } g.closePath(); g.fill(); }


// ================= 1面のはじめ：牢番との戦い（戦い方を覚える） =================
// 牢を出ると、牢番（弱い番兵）が向かってくる。振りかぶる → 赤い輪の中が危ない → 振り下ろしたあと疲れて止まる、の繰り返し。
// 倒すと横の扉の鍵を落とす。以前の「見回りの番兵に見つからないように歩き、壁の鍵を取る」は無くした。
S.keyOnHook = false; MAP[1][16] = 'w';
updateGuard = function () { }; drawGuard = function () { }; guard.x = -99 * TS; guard.y = 99 * TS;
window.makeJailer = (x, y) => mk('jailer', x, y, 9, { st: 'post', dir: 'left', unique: true, hits: 0 });
FOES.jailer = {
  kb: 70, hit: n => ({ x: n.x, y: n.y - 26, r: 12 }),
  update(n, dt, dx, dy, d) {
    if (n.hp <= 0) return;
    if (n.st === 'post') { n.dir = 'left'; if (S.gate && girl.x > 6 * TS) { n.st = 'alert'; n.t = 0; SFX.alert(); } return; }
    n.dir = dirTo(dx, dy);
    if (n.st === 'alert') { if (n.t > .9) { n.st = 'walk'; n.cd = .6; } }
    else if (n.st === 'walk') { if (d > 30) move(n, dx / d * 38 * dt, dy / d * 38 * dt, 7); n.cd -= dt;
      if (d < 44 && n.cd <= 0) { n.st = 'wind'; n.t = 0; const v = DV[n.dir]; n.ax = n.x + v[0] * 18; n.ay = n.y + v[1] * 10; rings.push({ x: n.ax, y: n.ay, r: 34, t: 0, dur: .8, warn: true }); tone(500, 700, .3, 'triangle', .04); } }
    else if (n.st === 'wind') { if (n.t > .8) { SFX.swing(); shake = 3; for (let k = 0; k < 8; k++) sparks(n.ax, n.ay - 8, '#ffd27a', 1); if (Math.hypot(girl.x - n.ax, (girl.y - n.ay) * 1.2) < 36) hurtGirl(1, n.x, n.y); n.st = 'rest'; n.t = 0; } }
    else if (n.st === 'rest') { if (n.t > 1.4) { n.st = 'walk'; n.cd = .9; } } // 振り下ろしたあと、疲れて止まる（ここが叩きどき）
  },
  draw(n) {
    const x = n.x, y = n.y, dead = n.hp <= 0, v = DV[n.dir || 'left'];
    if (dead) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y - 2, 26, 6, 0, 0, 7); g.fill(); g.save(); g.translate(x, y - 4); g.rotate(-Math.PI / 2); spr(IMG.guard, 0, 0, 32, 56, -10, -30); g.restore(); g.drawImage(IMG.lantern, Math.round(x + 22), Math.round(y - 12)); return; }
    const fr = n.st === 'walk' ? 1 + ((n.t * 4 | 0) % 2) : 0;
    flashDraw(() => {
      spr(IMG.guard, fr, ROW[n.dir || 'left'], 32, 56, x - 16, y - 54);
      // 灯り：振りかぶると頭の上へ。点滅したら離れる合図
      const up = n.st === 'wind', lx = up ? x - 5 : x - 5 + v[0] * 10 + (n.dir === 'down' ? 7 : 0), ly = up ? y - 66 + Math.min(1, n.t / .4) * -4 : y - 26;
      if (n.dir !== 'up' || up) { if (up && (n.t * 10 | 0) % 2) { g.globalCompositeOperation = 'lighter'; g.drawImage(IMG.lantern, Math.round(lx), Math.round(ly)); g.globalCompositeOperation = 'source-over'; } g.drawImage(IMG.lantern, Math.round(lx), Math.round(ly)); }
    }, n.flash > 0);
    if (n.st === 'alert') { g.fillStyle = '#ffe29a'; g.fillRect(x - 1, y - 70, 3, 8); g.fillRect(x - 1, y - 60, 3, 2); }
    if (n.st === 'rest') stars(x, y - 60);
    // 戦い方の手ほどき：疲れて止まっている間は Z の札を少女の頭の上に出す（2回当てたら消える）
    if (n.st !== 'post' && n.hits < 2 && mode === 'play') { const a = n.st === 'rest' ? 1 : .45, pulse = n.st === 'rest' ? Math.sin(time * 10) * 1.5 : 0; keycap(Math.round(girl.x + 14), Math.round(girl.y - 62 + pulse), 'Z', a); }
  },
  armor(n) { if (n.st !== 'post') n.hits++; return { mul: 1, armored: false }; },
  defeat(n) { n.st = 'down'; SFX.wound(); shake = 4; drop('key', n.x, n.y + 10, 1); for (let k = 0; k < 16; k++) sparks(n.x, n.y - 26, '#ffd27a', 1); },
};
const _collectKey = collect;
collect = function (p) { if (p.kind === 'key') { S.hasKey = true; SFX.pick(); dirty = true; burst(p.x, p.y - 16, '#ffd27a', 18); return; } return _collectKey(p); };
// 倒れて牢に戻ったとき：牢番がまだ立っていれば、持ち場に戻して最初から
const _respawnJ = respawn;
respawn = function () { _respawnJ(); if (STAGE === 1) for (const n of enemies) if (n.kind === 'jailer' && n.hp > 0) { n.hp = n.maxHp; n.x = n.hx; n.y = n.hy; n.st = S.gate ? 'walk' : 'post'; n.hits = 0; n.vx = n.vy = 0; if (S.gate) n.st = 'post'; } };

// 夜明けの城 — 階段で「進むか」を確かめる。触れただけでは出ない
// まだ拾っていない物が残っていれば、その絵を並べて知らせ、はじめは「もどる」を選んでおく
'use strict';
{ let ask = null, stay = null; // stay：やめたあと、階段から離れるまでは聞かない
  const left = () => { const m = new Map(); for (const p of pickups) if (p.kind !== 'ckey' && p.kind !== 'key') { const k = p.kind === 'card' ? 'c:fire:1' : p.kind; m.set(k, (m.get(k) || 0) + 1); } const rank = k => k.startsWith('w:') ? 0 : k.startsWith('f:') ? 1 : k.startsWith('c:') ? 2 : AUTO.includes(k) ? 4 : 3; return [...m.entries()].sort((a, b) => rank(a[0]) - rank(b[0])); };
  window.askExit = () => { if (mode !== 'play' || ask) return; if (stay) return; const L = left(); ask = { L, sel: L.length ? 1 : 0, t: 0 }; mode = 'exit'; for (const k in keys) keys[k] = false; SFX.pick(); };
  const yes = () => { ask = null; stay = null; mode = 'next'; fade = 0; SFX.door && SFX.door(); }, no = () => { stay = { st: STAGE, x: girl.x, y: girl.y }; ask = null; mode = 'play'; SFX.pick(); };
  const BX = { w: 380, h: 158 }; const box0 = () => [(VW - BX.w) / 2, (VH - BX.h) / 2 - 10];
  const btns = () => { const [x, y] = box0(); return [{ x: x + 44, y: y + 112, w: 136, h: 32, t: '先へ進む', f: yes }, { x: x + 200, y: y + 112, w: 136, h: 32, t: 'もどる', f: no }]; };
  addEventListener('keydown', e => { if (mode !== 'exit' || !ask) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; const k = e.key.toLowerCase();
    if (['arrowleft', 'a'].includes(k)) { ask.sel = 0; SFX.pick(); } else if (['arrowright', 'd'].includes(k)) { ask.sel = 1; SFX.pick(); } else if (['q', 'x', 'escape'].includes(k)) no(); else if (['e', 'enter', ' '].includes(k) && ask.t > .35) (ask.sel ? no : yes)(); }, true);
  cv.addEventListener('pointerdown', e => { if (mode !== 'exit' || !ask) return; e.stopImmediatePropagation(); if (ask.t < .35) return; const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * VW, py = (e.clientY - r.top) / r.height * VH, b = btns().find(q => px >= q.x && px < q.x + q.w && py >= q.y && py < q.y + q.h); if (b) b.f(); }, true);
  const _u = update; update = function (dt) { if (stay && (stay.st !== STAGE || Math.hypot(girl.x - stay.x, girl.y - stay.y) > 40)) stay = null; if (mode !== 'exit') return _u(dt); if (!ask) { mode = 'play'; return; } time += dt; ask.t += dt; };
  const _d = draw; draw = function () { if (mode !== 'exit' || !ask) return _d(); mode = 'play'; try { _d(); } finally { mode = 'exit'; }
    const [x, y] = box0(), L = ask.L; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgba(6,5,12,.55)'; g.fillRect(0, 0, VW, VH); g.fillStyle = '#1e1a2a'; g.fillRect(x, y, BX.w, BX.h); g.strokeStyle = '#c8a050'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, BX.w - 2, BX.h - 2);
    txt('階段をのぼって、この面を出ますか？', VW / 2, y + 26, '#ffffff', 15, 'center');
    if (L.length) { txt('まだ拾っていない物があります', VW / 2, y + 46, '#ffb0a0', 12, 'center'); const S0 = L.slice(0, 9), pw = 36; let xx = VW / 2 - S0.length * pw / 2; for (const [k, n] of S0) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(xx + 2, y + 55, 32, 44); if (k.startsWith('c:')) { const [, t, lv] = k.split(':'); drawCard(g, { t, lv: +lv || 1 }, xx + 6, y + 57, 1); } else icon2(k, xx + 2, y + 56); if (n > 1) digitsC(n, xx + 31 - String(n).length * 5, y + 96, '#ffd27a'); xx += pw; } if (L.length > 9) txt('…', xx + 2, y + 82, '#ffffff', 14); }
    else txt('拾い残しはありません', VW / 2, y + 74, '#9fe08a', 12, 'center');
    btns().forEach((b, i) => { const on = ask.sel === i; g.fillStyle = on ? 'rgba(255,210,122,.26)' : 'rgba(255,255,255,.05)'; g.fillRect(b.x, b.y, b.w, b.h); g.strokeStyle = on ? '#ffd27a' : 'rgba(255,255,255,.18)'; g.lineWidth = on ? 2 : 1; g.strokeRect(b.x + .5, b.y + .5, b.w - 1, b.h - 1); txt(b.t, b.x + b.w / 2, b.y + 21, on ? '#ffffff' : '#b0a8c0', 14, 'center'); if (on && !window.TOUCH) keycap(b.x + b.w - 20, b.y + 8, 'E'); });
    ctx.drawImage(buf, 0, 0, cv.width, cv.height); };
  const icon2 = (k, x, y) => { if (/^[wf]:/.test(k)) glyph(g, k.startsWith('w:') ? k.slice(2) : k, x, y, 2); else { g.save(); g.translate(x, y); g.scale(2, 2); icon(k, 0, 0); g.restore(); } };
}

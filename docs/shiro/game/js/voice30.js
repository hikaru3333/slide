// 夜明けの城 — 30面「だるまさんがころんだ」の声
//   録音は使わず、声帯の波（鋸波）を口の形（共鳴の山 4つ）に通して、その場で作る。だ・る・ま・さ・ん・が・こ・ろ・ん・だ の10拍
//   拍は等間隔で、人形の「節」と同じ式なので、声が終わる瞬間にふり向く。拍ごとに切って鳴らすから、途中で止めてもずれない
'use strict';
const VO30 = { sr: 16000 };
const moraT30 = (k, len) => len * k / 10; // 拍はいつも等間隔。一回ごとに、全体の速さだけが変わる
// 口の形：[F1, F2, F3, F4]
const VOW30 = { a: [880, 1420, 2850, 4100], u: [390, 1350, 2700, 4000], o: [520, 930, 2800, 3900], n: [290, 1250, 2500, 3700] };
const LOC30 = { d: [330, 2000, 3100, 4100], r: [400, 1650, 2400, 3900], m: [280, 1050, 2400, 3800], s: [380, 1600, 2900, 4100], g: [300, 1950, 2500, 3900], k: [380, 1150, 2400, 3900] };
const MORA30 = [['d', 'a', 0], ['r', 'u', 0], ['m', 'a', 2], ['s', 'a', 0], ['', 'n', 0], ['g', 'a', -3], ['k', 'o', 0], ['r', 'o', 0], ['', 'n', 2], ['d', 'a', 0]];
function* voiceGen30(len, base = 262) { // 少しずつ作る（一度に作ると画面が引っかかる）
  const sr = VO30.sr, tail = .3, N = Math.ceil((len + tail) * sr), out = new Float32Array(N), T = []; for (let k = 0; k < 10; k++) T.push(moraT30(k, len)); T.push(len + tail * .6);
  const y1 = [0, 0, 0, 0], y2 = [0, 0, 0, 0], A = [0, 0, 0, 0], B = [0, 0, 0, 0], C = [0, 0, 0, 0], BW = [90, 110, 170, 260], F = VOW30.a.slice(); let ph = 0, lp = 0, nz = 0, nlp = 0, av = 0, seed = 7, k = 0, n1 = 0, n2 = 0;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 1073741823.5 - 1, mix = (a, b, q) => a + (b - a) * q, sm = q => q <= 0 ? 0 : q >= 1 ? 1 : q * q * (3 - 2 * q); let f0 = base, AV = 0, AF = 0, FF = 5000, BU = 0;
  for (let i = 0; i < N; i++) { const t = i / sr; if (i % 1200 === 1199) yield; if (i % 32 === 0) { while (k < 9 && t >= T[k + 1]) k++; const [c, v, st] = MORA30[k], u = t - T[k], D = T[k + 1] - T[k], V = VOW30[v], pv = k ? VOW30[MORA30[k - 1][1]] : V, L = LOC30[c], hold = { d: .035, r: .022, m: .065, s: .1, g: .04, k: .06 }[c] || 0, H = Math.min(hold, D * .42), nx = k < 9 ? LOC30[MORA30[k + 1][0]] : null, pn = MORA30[k][1] === 'n';
      let to; if (!c) to = V.map((q, j) => mix(pv[j], q, sm(u / .06))); else if (u < H) to = L; else to = V.map((q, j) => mix(L[j], q, sm((u - H) / (c === 'r' ? .035 : .055)))); if (nx && D - u < .04) to = to.map((q, j) => mix(q, nx[j], sm(1 - (D - u) / .04) * .6)); for (let j = 0; j < 4; j++) F[j] = to[j];
      let a = pn ? .55 : 1, fr = 0; BU = 0; if (c && u < H) { a = c === 'm' ? .42 : c === 'r' ? .3 : c === 'd' || c === 'g' ? .16 : 0; if (c === 's') { fr = .5 * Math.sin(Math.min(1, u / H) * 3.14); FF = 6400; } } else if (c && u < H + .022) { if (c === 'd') { BU = .3; FF = 3600; } else if (c === 'g') { BU = .28; FF = 2100; } else if (c === 'k') { BU = .6; FF = 1500; a = .25; } }
      if (D > .2 && u > D - .035 && k < 9) a *= mix(.55, 1, (D - u) / .035); if (k === 9) a *= Math.max(0, 1 - Math.max(0, u - .16) / Math.max(.05, D - .16)); if (k === 0 && u < .02) a *= u / .02; AV = a; AF = fr + BU;
      const f1 = base * Math.pow(2, (st + (k === 9 ? -2.5 * Math.min(1, u / .3) : 0)) / 12); f0 += (f1 * (1 + .008 * Math.sin(t * 34)) - f0) * .06; const nas = pn || c === 'm' && u < H; for (let j = 0; j < 4; j++) { const bw = BW[j] * (nas ? 1.9 : 1), r = Math.exp(-Math.PI * bw / sr); C[j] = -r * r; B[j] = 2 * r * Math.cos(2 * Math.PI * F[j] / sr); A[j] = 1 - B[j] - C[j]; } }
    av += (AV - av) * .008; ph += f0 / sr; if (ph >= 1) ph -= 1; const g0 = ph < .6 ? 3 * (ph / .6) * (ph / .6) - 2 * Math.pow(ph / .6, 3) : ph < .78 ? 1 - Math.pow((ph - .6) / .18, 2) : 0, src = g0 - lp; lp = g0; const wn = rnd(); let x = src * av * 5 + wn * av * .012;
    for (let j = 0; j < 4; j++) { const y = A[j] * x + B[j] * y1[j] + C[j] * y2[j]; y2[j] = y1[j]; y1[j] = y; x = y; }
    if (AF > 0 || Math.abs(n1) > 1e-4) { const r = Math.exp(-Math.PI * (FF > 5000 ? 2200 : 700) / sr), b = 2 * r * Math.cos(2 * Math.PI * FF / sr), y = wn * AF * (1 - r) + b * n1 - r * r * n2; n2 = n1; n1 = y; x += y * .55; }
    out[i] = x; }
  yield;
  // 少し遅れて重なる、もう一つの声（がらんとした部屋の響き）
  let m = 0; const w = out.slice(); for (const [d, q] of [[.031, .4], [.083, .26], [.147, .16]]) { const s = d * sr | 0; for (let i = s; i < N; i++) out[i] += w[i - s] * q; } for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(out[i])); for (let i = 0; i < N; i++) out[i] = Math.tanh(out[i] / m * 1.6) / .92; return out; }
// 節の長さは五とおり。だるまさんの間に近づいたら、毎コマ少しずつ作りためておく
const VLEN30 = [3.4, 2.8, 2.2, 1.8, 1.4], VBUF30 = {}; let VG30 = null;
function voicePrep30() { if (!VG30) { const L = VLEN30.find(l => !VBUF30[l]); if (!L) return; VG30 = { L, g: voiceGen30(L) }; } const r = VG30.g.next(); if (r.done) { VBUF30[VG30.L] = r.value; VG30 = null; } }
const vlen30 = l => VLEN30.reduce((a, b) => Math.abs(b - l) < Math.abs(a - l) ? b : a);
function voiceMora30(k, len) { const d = VBUF30[len]; if (!d) return false; try { if (!AC || AC.state !== 'running') return true; const b = d.ab || (d.ab = AC.createBuffer(1, d.length, VO30.sr), d.ab.getChannelData(0).set(d), d.ab); const t0 = moraT30(k, len), t1 = k < 9 ? moraT30(k + 1, len) : b.duration, D = t1 - t0, s = AC.createBufferSource(), v = AC.createGain(), t = AC.currentTime; s.buffer = b; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.34, t + .008); v.gain.setValueAtTime(.34, t + D); v.gain.linearRampToValueAtTime(0, t + D + .02); s.connect(v); v.connect(AC.destination); s.start(t, t0, D + .03); } catch (e) { } return true; }

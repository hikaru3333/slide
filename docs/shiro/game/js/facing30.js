// 夜明けの城 — 30面の決闘：鏡の少女の弾を、少女の盾・角笛・月の輪・獏が「敵の弾」として扱えるようにする
//   必ず最後に読み込む。先に読むと、あとから足された武器（王の盾の打ち返しなど）に、彼女の弾が見えなくなる
'use strict';
{ const a = updateBolts; updateBolts = dt => facing30(() => a(dt)); const b = emit; emit = (w, d, m) => facing30(() => b(w, d, m)); const c = updateBird; updateBird = dt => facing30(() => c(dt)); const e = famPassive; famPassive = dt => facing30(() => e(dt)); }

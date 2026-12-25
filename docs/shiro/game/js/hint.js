// 夜明けの城 — 攻略ヒント（地図では P、面の中では H。スマホは「？」）
// 4枚：しかけ／地図と宝／ボス／基本。地図の形と決まった宝の場所は hintmap.js（tools/make_hintmap.py が実際の面から作る）
// あわせて、面をクリアしたときの3つの印（旗・灯・鍵）もここで記録する
'use strict';
const HINT = {
  1: { n: '地下牢', g: ['牢番は、灯りを振りかぶると赤い輪を出す。輪の外へ離れ、振り下ろして疲れたところをたたく。倒すと鍵を落とす。', '大広間の門は、左の壁の巻き上げ機で開く。取っ手は東棟の兵舎の、右上の壁に掛かっている。', '東棟へ通じる小さな扉は、かんぬきを外すと近道になる。'], m: ['鋳造所の番犬', '飛びかかって着地した直後と、疲れて止まっている間が弱い（1.6倍）。'], b: ['地下牢の大型機械', '突進を誘って、柱か壁にぶつける。目を回している間は1.5倍、ふだんは0.45倍しか効かない。', 'ふだんは爆弾が効きやすい（0.7倍）。'], s: '壁に隠れたレバー。近づくと光るので E で引く。' },
  2: { n: '地下水路', g: ['水門の輪（E か使い魔）で、水路の水を流したり止めたりできる。水を止めると、底を歩いて渡れる。', '水路の水が水車を回すと、跳ね橋が下りる。橋が上がっていたら、水を流し直す。', '放水番兵は動かない。水鉄砲の向きの横から近づく。'], m: ['地下貯水槽の大蟹', '甲羅は硬い（0.5倍）。口を開けた間が弱い（1.6倍）。爆弾は甲羅にもそのまま効く。'], b: ['大ポンプ', '左右の赤い圧力弁を先に壊す。弁が残っている間、本体は傷つかない。', '弁を二つとも壊した直後は、しばらく1.5倍効く。'], s: 'ひびの入った壁。爆発で崩れる。' },
  3: { n: '時計の機関', g: ['時計番が懐中時計を構えたら、殴れば時間停止を止められる。止められたら、動き出す瞬間に短剣が飛んでくるので、すぐ避ける。', '揺れる刃と上下する門は、動きが決まっている。一往復見てから抜ける。', '穴の上の回る床は、つながった瞬間に渡る。'], m: ['機関の大広間の鉄球騎士', '鉄球を回している間は硬い（0.6倍）。跳んで着地した直後が弱い（1.6倍）。'], b: ['時計番の長', '構えている間は0.4倍。大技のあと、力を使い切って止まったら1.6倍。'], s: '壁に三つ並んだ紋章。8秒のうちに三つとも、たたくか撃って光らせる。' },
  4: { n: '親方の工房', g: ['ベルトの上では流される。広間のレバー（使い魔でもよい）で、全部のベルトの向きが逆になる。', 'プレス機は、赤く点滅したら落ちる。炉の口は、光ったあとに炎を噴く。', 'ボスを倒したら、胸の赤い歯車を E で抜く。すると出口が開く。'], m: ['丸鋸の試作機', '空回りして止まっている間が弱い（1.7倍）。'], b: ['大工作機', '胸が開いて赤く光っている間だけ1.8倍。ふだんは0.55倍。炎と氷は効かない。'], s: '壁に隠れたレバー。近づくと光る。', x: 'ボス前の作業台の部屋は、壁の色をよく見くらべてみよう。' },
  5: { n: '鉱石の坑道', g: ['大広間のレバーで線路を切り替えると、トロッコが北へ入って、ひびの入った岩の壁を崩す。', 'トロッコは敵もはねる。線路の上に誘い込むとよい。', '天井の岩は、影が濃くなったら落ちてくる。', '掘削モグラは、もぐっている間は無傷。飛び出したところをたたく。'], m: ['大モグラ掘削機', '地上に出て、刺さって動けない間が弱い（1.8倍）。'], b: ['大掘削車「岩喰い」', '正面のドリルは0.3倍。背中の赤い排気口は1.8倍。', '突進を壁にぶつけさせると止まり、どこからでも1.6倍。'], s: 'ひびの入った壁。爆発で崩れる。' },
  6: { n: '氷室', g: ['道をふさぐ氷は、炭火の台で E を押して炭を持ち、氷の前で E。炎の武器やカード、爆発でも溶ける。', '氷の床は、勢いが残って滑る。早めに向きを変える。', '吹き出し口の冷気は、止まっている間に抜ける。', '雪や氷の敵には、炎が1.5倍。氷は効かない。'], m: ['カラクリ白熊', '突進を壁にぶつけると目を回す（1.8倍）。'], b: ['冷凍機', '胸の扉が開いて青く光る間が1.8倍。ふだんは0.4倍。炎のカードが有利。', '吹雪のときは、床の暖かい輪の中に入る。'], s: 'ひびの入った壁。爆発で崩れる。' },
  7: { n: '地下墓所', g: ['部屋の火皿を全部灯す（たたく・撃つ・E）と、封じられた扉が開く。', '亡霊は、明かりの外ではほとんど傷つかない。灯した火皿のそばへおびき寄せる。', '火を消しに来る燭台持ちを、先に倒す。', '暗がりに長くいると、床から手が伸びてくる。'], m: ['墓守の大鎧（二体）', '正面の盾は硬い。突進を壁にぶつけると、よろけて1.8倍。体力は別々で、両方倒す。片方を倒すと残りが怒って速くなるので、同じくらいずつ減らすと楽。'], b: ['燭台の司祭', '四隅の燭台を灯すほど効く。0本で0.25倍、2本で0.95倍、4本で1.65倍。', '灯した火は20秒は消されない。まず4本とも灯してから攻める。'], s: '壁の紋章。たたくか撃つと光る。' },
  8: { n: '酒蔵', g: ['大樽が来たら、通路の壁のくぼみに逃げ込む。通りすぎたら、次のくぼみへ走る。', '黄緑のガスは、火が付くと爆発する。積み樽の壁は、炭を持ってガスの近くで E。投げたらすぐ離れる。', 'ガスの中では足が遅くなる。'], m: ['樽転がし', '転がっている間は0.3倍。壁に何度か当たって目を回したら1.8倍。'], b: ['大樽の親方', '自分で出したガスの爆発に巻き込むと止まる（1.9倍）。部屋の炭火の台を使う。', 'ふだんは0.45倍、転がっている間は0.25倍。'], s: '壁に隠れたレバー。近づくと光る。' },
  9: { n: '大昇降機', g: ['レバーを引くと床が上がり、敵が4回押し寄せる。', '波を一つ退けるたびに、赤く点滅した床が落ちる。乗ったままだと即死なので、すぐ隣の床へ移る。', '広い範囲に当たる武器を持っていくと楽。'], m: ['敵の波（4回）', '中ボスの代わり。最後は一枚の床で戦うので、遠くから来る敵を先に減らす。'], b: ['巻き上げ機の主', '左右の発電機を二つとも壊すまで、本体は無傷。片方だけなら壊れたまま待つので、あわてなくてよい。', '二つとも壊すと約16秒守りが消える。三度目に壊すと、もう動き直さない。', '鉤爪が床に刺さっている間が1.6倍。雷は効かない。'], s: '壁に三つ並んだ紋章。8秒のうちに全部光らせる。' },
  10: { n: '地下劇場', g: ['舞台の両脇の通路に、照明が4つある。点けるたびに、ボスへのダメージが25%増える（4つで2倍）。', '照明は、舞台に上がる前に点けておける。', '中ボスはいない。作業台で支度をしてから舞台へ。'], b: ['糸繰りの大人形 → 道化', '先に両手を壊す。手が残っている間、頭には0.05倍しか効かない。両手を壊したら、24秒以内に頭を壊す。', '道化は、大きな手品のあとのお辞儀が狙い目（1.6倍）。', '照明が3つ以上点いていると、道化は煙で消えられない。'], s: '壁の紋章。たたくか撃つと光る。' },
  11: { n: '厨房', g: ['かまどの炎は、口が光ってから出る。調理台の陰なら届かない。敵を誘い込めば焼ける。', '回る大串は、たたくか撃つと6秒止まる。', '配膳車のレールは、すぐ脇のブレーキをたたくと6秒止まる。', '鍋蓋兵は、横か後ろから。爆発と炎なら正面でも効く。'], m: ['大鍋の番人', '鍋を傾けて中身を注いでいる間が弱い（1.9倍）。炎と氷は効かない。'], b: ['料理長', '5回に一度の味見の間は2倍。ふだんは0.6倍。炎と氷は効かないので、雷や毒のカードで。'], s: '壁に隠れたレバー。近づくと光る。' },
  12: { n: '洗濯場', g: ['濡れた床では、雷が水たまり全体に広がる。敵をまとめて痺れさせられるが、自分が乗っていると感電する。', '絞り機は、止まっている2.5秒の間に抜ける。', '洗濯ばさみ蟹につかまったら、Z を連打する。', '乾燥室の茶色い火床は、乗ると焼ける。送風口は矢印の向きへ押される。'], m: ['大たらいの怪', '渦のあと、目を回している間が1.9倍。'], b: ['大洗濯機', '水びたしになったら、排水の栓（E かたたく）で乾いた場所を作って、そこに立つ。', '電気を流したあと、丸い扉が開いている間が2倍。雷は効かない。'], s: '壁の紋章。たたくか撃つと光る。' },
  13: { n: '書庫', g: ['本棚は6秒ごとに左右へ動く。揺れてほこりが落ちたら、1秒後に動く。', '閲覧室では、鍵の本3冊を1冊ずつ書見台へ運ぶ。運ぶ間は足が遅いので、先に敵を片づける。', '本の虫は、顔を出したときだけたたける。インクの怪は、倒すと二つに分かれる。'], m: ['辞書の巨人', '本を叩きつけたあと、表紙が開いた間が1.9倍。ふだんは0.6倍。'], b: ['司書の機械フクロウ', '本棚の上にとまったら、部屋の端のハンドルをたたいて棚ごと落とす。目を回して2.2倍。', '読書中に直接たたいても0.5倍。'], s: '壁に三つ並んだ紋章。8秒のうちに全部光らせる。' },
  14: { n: '温室', g: ['栄養液の栓を回すと、つるの橋が16秒だけ伸びる。沈むとき上にいると即死。', '芽吹きやつる花には、炎がよく効く。つる花は、開いている間にたたく。', '花粉の霧は、送風機をたたいて吹き飛ばす。', '耕運機は、一列ずつ往復しながら下りてくる。'], m: ['大食いの捕虫花', '噛みつきを横に避けると、頭が床に刺さって2倍。'], b: ['温室の庭師カラクリ', '四隅の植木鉢の近くへ誘って栓を回すと、つるがからめ取って2.3倍。'], s: '壁に隠れたレバー。近づくと光る。', x: 'ボス前の作業台の部屋は、壁の色をよく見くらべてみよう。' },
  15: { n: '宝物庫', g: ['ひびの入った金の床は、1秒ほどで抜ける。落ちると即死なので、止まらずに渡る。', '宝箱もどきは、近づくと口を開けて跳びかかる。跳んだあとにたたく。', '回転扉は、外の輪の切れ目から入り、輪の間を回って、東の切れ目から抜ける。上の灯が緑なら、切れ目がそろっている。', '敵も穴に落ちる。'], m: ['金のゴーレム', '腕を飛ばして片腕になっている間が2倍。'], b: ['宝物庫の番人', '盾の突進を、床の穴の上へ誘う。はまると2.4倍。突進中は0.4倍。'], s: 'ひびの入った壁。爆発で崩れる。', x: 'ほかに、色がほんの少しちがう壁が三か所。その前で壁を三回たたく。隠し宝箱が二部屋、隠し武器庫が一部屋。' },
  16: { n: '鏡の回廊', g: ['鏡をたたくと、向きが「／」「＼」「よける」と変わる。光の帯を曲げて受け石に当てると、北の扉が開く。', '鏡は弾も跳ね返す。自分の弾にも注意。', '映し身は、光の帯で消える。', '闇の間では、北の壁の鏡に映る姿で、影の兵の場所が分かる。'], m: ['水晶の騎士', '前の盾は弾を跳ね返す（0.15倍）。横と後ろは1.8倍。振り向くのが遅いので回り込む。'], b: ['鏡の魔女人形', '次に出る場所がきらめく。金色の影のとおりに鏡を向け、光を当てると落ちて2.3倍。', '消えている間は無傷。'], s: '壁の紋章。たたくか撃つと光る。' },
  17: { n: '舞踏の間', g: ['床は、3拍目にぼんやり光った所が、次の1拍目に強く光って痛い。ぼんやり光ったら、違う色のマスへ。', 'マネキン兵は、背を向けている間だけ動く。向き合ったまま下がるか、先に壊す。', '太鼓の兵隊の波は、1拍目に広がる。'], m: ['指揮者人形', '4小節ごとのお辞儀の間が2.1倍。'], b: ['オルゴールの踊り子', 'ぜんまいが切れて止まった間が2.3倍。回っている間は0.4倍。', '体力が減ると、曲が速くなる。'], s: '壁に三つ並んだ紋章。8秒のうちに全部光らせる。' },
  18: { n: '兵舎と武器庫', g: ['練兵場の大砲は、導火線が光ると1秒後に撃つ。たたけばすぐ撃てるので、敵が前を通るときに使う。', '槍兵の隊は、横か後ろから。向きを変えるのが遅い。', '跳ね橋は、左右のレバーをたたくと10秒下りる。上がるとき乗っていると即死。', '地雷は、踏んでも走り抜ければ当たらない。'], m: ['隊長人形', '号令をかけている間が2倍。'], b: ['攻城の将軍', '連射のあと、熱を吐いて止まる間が2.2倍。', '部屋の大砲を当てても、よろけて弱くなる。'], s: 'ひびの入った壁。爆発で崩れる。' },
  19: { n: '兄弟子の研究室', g: ['運び帯は、壁のレバーで逆向きになる。', '雷の塔は5秒ごとに、組の塔へ雷を飛ばす。間に敵を誘うと焼ける。', '水槽は、3回たたくと割れる。素材か試作品が出る。', '暴走実験室は、発電機3台を40秒のうちに全部回すと、奥の扉が開く。先に道の敵を片づける。'], m: ['写し取りの人形', '近接・銃・爆弾のうち、最後に使った種類をまねる。遠くから撃つと撃ち返し、近接なら寄ってくる。3回まねたあと、調整で止まる間が2.1倍。'], b: ['「王の体」の試作', '雷の塔の間へ誘って、塔をたたく。雷を浴びると4.5秒止まり、2.8倍。体力も6%減る。'], s: '壁に隠れたレバー。近づくと光る。' },
  20: { n: '大実験場', g: ['陳列廊は、動く見回りの灯に照らされないように進む。照らされると、近くの箱が割れて敵が出る。', '組み立て路は、壁の青い図面と同じ頭・胴・足を棚から選び、西の台で組む。灯が緑なら合っている。', 'プレス機は、灯が緑の間に通る。'], m: ['溶接蜘蛛', '黄色い縞の丸い台の上へ誘って、壁際のレバーをたたく。大プレスで殻が割れて2.6倍。時の蝶を落とす。'], b: ['狂えるカラクリ師 → 王の体', '一本目：組み立て中の作業台をそばで壊すか、天井の腕の下へ誘うと目を回す（2.6倍）。盾の正面は0.15倍。', '二本目：縁の床が赤く光ったら中へ逃げる（落ちると即死）。四隅の動力栓を抜くほど効き、4本とも抜くと膝をつく（1.4倍）。', '体力は満タンに戻る。回復手段を残しておく。'], s: '壁に三つ並んだ紋章。8秒のうちに全部光らせる。' },
  21: { n: '城壁の上', g: ['帆の橋は、決まった向きの風の間だけ伸びる。伸びた直後に渡り始める。風が変わるとき上にいると、落ちて即死。', '大風見鶏を倒したあとは、風が勝手に変わらない。どの屋根にもある風見の柱をたたくと、向きが逆になる。', '筏は、乗ると動き出す。E か帆柱をたたくと風が逆になり、左右へ流れる。早めに切りかえて、柵のすき間を抜ける。'], m: ['大風見鶏', '突進をふちにぶつけると目を回す。横一列の線は、線と線の間へ。竜巻は風に流される。'], b: ['見張りの気球', '空にいる間は0.5倍。地面のつなぎ綱を3本とも切ると落ちてきて、2倍効く。', 'しばらくすると綱を結び直して浮かぶので、また切る。', '竜巻は、風見の柱で風を変えて気球へ送り返すと、綱が一本切れる。急降下で低くなった間も1.3倍。'], s: 'はじめの広場の、上の壁にある三つの紋章。8秒のうちに全部光らせる。' },
  22: { n: '鐘楼', g: ['鐘をたたくと、音の輪で敵がしびれて止まる。自分もしびれるので、柱の陰に入るか、遠くから撃って鳴らす。', 'ガラスの壁は、近くの鐘を鳴らすと割れる。', '大鐘の廊下は、右から音の壁が来る。柱の左の、青い所に入ってやりすごす。', '三つの鐘は、壁の板に描かれた順に、大きさで見分けて鳴らす。', '拍の床は、白い枠の明るい色だけが安全。拍ごとに次の色へ移る。吊り鐘の足場は、近づいた時に乗り移る。'], m: ['鐘つき人形（赤と青）', '大槌が床に刺さって目を回した間が1.9倍。体力は別々で、両方倒す。片方を倒すと残りが怒って速くなるので、同じくらいずつ減らすと楽。'], b: ['大鐘', '大きく揺れだしたら、部屋の隅の小さな鐘を、鳴る前にたたくか撃つ。止まって2.2倍。', '間に合わないときは、柱の陰の青い所へ。', '床が光りだしたら、白い枠の色へ。落ちた子鐘は、少しあとに鳴るので離れる。'], s: '広間の上の壁の紋章をたたく。部屋は、はじめの広間の上に開く。' },
  23: { n: '時計塔', g: ['針は橋。乗ると、一秒ごとに針といっしょに回る。向こう岸に来たら降りる。落ちることはない。', '青い玉のレバーをたたくと、6秒だけ時が止まる。針を止めて一気に渡るのにも使える。', '壁の大きな時計をたたくと、針が一時間進む。右の小さな絵と同じ時刻で、格子が開く。', '6秒前の自分（写し身）がついてくる。砂時計の板を踏んで待ち、写し身が踏んでいる間に扉や次の板へ。三枚の部屋では、12秒前の自分も出る。'], m: ['秒針の騎士', '時止めは効かない。時を止めてきたら、赤い線のすき間へ。回転斬りのあとに目を回して2倍。赤い太い道は、時飛ばしで斬られる所。'], b: ['文字盤の主', '時止めは効かないが、左右のレバーを引くと胸の扉が開いて2.4倍。時を止めようとしている時（光の粒が集まる）に引くと、失敗して目を回す。', '止められたら、短剣の輪のすき間へ。緑の輪は時戻し（回復）。閉じる前に攻めて赤い輪をためるか、レバーで止める。'], s: '二つ目の作業台の部屋の、右上の壁のレバー。' },
  7.5: { n: '裏1 月影の苔洞窟', g: ['苔の橋は、月の光が当たる間だけ固まる。光がちらついたら消える合図。光がついた直後に渡り始める。落ちると即死。', '光るきのこをたたくと弾けて、まわりの敵が目を回す。'], m: ['大苔ガエル', '跳ぶ前に、着地する場所が赤い輪で出る。着地をかわして、目を回した間が1.7倍。'], b: ['月の大蛇', '弱いのは頭だけ。突進を壁や柱にぶつけると1.9倍。', 'もぐったら足を止めない。足元から飛び出してくる。'], s: 'ひびの入った壁。爆発で崩れる。' },
  8.5: { n: '裏2 城壁の迷路', g: ['レバーで、青と赤の格子が入れかわる。開いている色を覚えて、行き止まりなら一つ前のレバーへ戻る。', '矢狭間は、赤い線が出てから撃つ。線の外で待って、撃った直後に抜ける。'], m: ['大ガーゴイル', '石になっている間は0.2倍。急降下を壁にぶつけて、目を回した間が1.7倍。'], b: ['裏門の大鎧', '正面は0.45倍、横と後ろは1.25倍。爆弾は正面でもそのまま効く。', '突進を壁にぶつけると1.9倍。'], s: '壁の紋章。たたくか撃つと光る。' },
  17.5: { n: '裏3 根の天井裏', g: ['腐った床は、踏んで1秒で抜ける。落ちると即死なので、止まらずに渡る。4秒ほどで元に戻る。', 'いばらは、たたくか炎で切れる。', '光る実をたたくと、まわりの雑魚の体力を4割減らす。'], m: ['天井裏の大かぶと', '正面は0.5倍（爆弾は効く）。突進を壁にぶつけると2倍。'], b: ['三つ首の竜花', '首の噛みつきを避けると、首が床に刺さって、つぼみが開く。芯が見えている間が1.8倍。'], s: '壁に隠れたレバー。近づくと光る。' },
  18.5: { n: '裏4 蔦の屋根', g: ['葉が流れたら、1.4秒後に突風が来る。えんとつの風下に隠れるか、屋根のふちから離れる。', 'ゆるんだ瓦は1秒で落ちる。止まらずに渡る。'], m: ['屋根の大とかげ', '突進を壁やえんとつにぶつけると1.8倍。姿を消したら、出てくる向きの赤い線を見る。'], b: ['からすの王', '急降下をかわすと、くちばしが瓦に刺さって動けない。その間が1.9倍。', '群れは、すき間が一つだけある。そこを抜ける。'], s: '壁に三つ並んだ紋章。8秒のうちに全部光らせる。' },
};
const HINT_BASE = [
  ['炎と毒', '赤い輪の炎は踏まない。頭の上の緑のしずくは毒の数。パンか作業台で消える。'],
  ['歩く速さ', window.TOUCH ? 'スティックを浅く倒すと半分の速さ。ふだんの速さは持ち物画面の左下で決める。' : 'Shift で半分の速さ。ふだんの速さは [ ] キーか、持ち物画面の左下で決める。'],
  ['壊せる物', '木箱と樽から素材。ときどきパンも出る。近接なら一回、飛び道具なら二回。'],
  ['決まった宝', '「地図と宝」の金色の印。面に入り直すたびに、また取れる。'],
  ['隠し部屋', 'どの面にも一つある。武器かカードが必ず出て、ときどき一段上の物。'],
  ['菱形の敵', '青は速い（カード）。金は硬い（金の歯車と武器）。赤は倒すと爆ぜるので離れる（素材）。'],
  ['弱点', '頭の上に星が出ている間は、よく効く。灰色の火花は、硬い所か効かない属性。'],
  ['作業台', '体力が全部回復する。ボス戦の間は戻れないので、入る前に寄る。'],
  ['強くなるには', '同じカードは作業台で合成。連射・平行・扇は、違う種類どうしだと掛け算。'],
];

(function () {
  const TABS = ['しかけ', '地図と宝', 'ボス', '基本'], H = { on: false, st: 1, tab: 0, back: 'map', t: 0, note: null, noteT: 0 }; window.HINTS = H;
  const LX = 16, LY = 62, LW = VW - 32, LH = 19;
  const open = (st, back, tab) => { Object.assign(H, { on: true, st, back, t: 0, tab: tab === undefined ? H.tab : tab }); mode = 'hint'; H.noteT = 0; for (const k in keys) keys[k] = false; SFX.pick(); };
  const close = () => { H.on = false; mode = H.back; if (H.back === 'map') fade = 1; SFX.pick(); };
  window.openHint = open;
  const tabR = i => ({ x: 16 + i * 112, y: 32, w: 106, h: 22 }), xR = { x: VW - 46, y: 5, w: 34, h: 22 };
  const mapBtn = { x: VW - 146, y: 3, w: 84, h: 20 }, playBtn = () => { const b = MENU_BTN; return { x: b.x - 52, y: b.y, w: 46, h: b.h }; };
  const inn = (b, x, y) => x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h;
  addEventListener('keydown', e => { const k = e.key.toLowerCase();
    if (mode === 'play' && k === 'h') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) open(STAGE, 'play', H.noteT > 0 ? H.note[1] : undefined); return; }
    if (mode !== 'hint') return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return;
    if (['arrowleft', 'a'].includes(k)) { H.tab = (H.tab + 3) % 4; SFX.pick(); } else if (['arrowright', 'd', 'e', ' ', 'enter'].includes(k)) { H.tab = (H.tab + 1) % 4; SFX.pick(); } else if ('1234'.includes(k)) { H.tab = +k - 1; SFX.pick(); } else if (['escape', 'q', 'x', 'p', 'h', 'i'].includes(k)) close(); }, true);
  cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * VW, y = (e.clientY - r.top) / r.height * VH;
    if (mode === 'map' && inn(mapBtn, x, y)) { e.stopImmediatePropagation(); open(mapSel, 'map'); return; }
    if (mode === 'play' && !window.TOUCH && inn(playBtn(), x, y)) { e.stopImmediatePropagation(); e.preventDefault(); open(STAGE, 'play', H.noteT > 0 ? H.note[1] : undefined); return; }
    if (mode !== 'hint') return; e.stopImmediatePropagation(); e.preventDefault(); if (H.t < .2) return; if (inn(xR, x, y)) return close(); for (let i = 0; i < 4; i++) if (inn(tabR(i), x, y)) { H.tab = i; SFX.pick(); return; } }, true);
  if (window.TOUCH) { const tc = document.getElementById('tc'), el = document.createElement('div'); el.className = 'btn esc'; el.style.right = '68px'; el.innerHTML = '<div class="big">？</div>'; tc.appendChild(el); el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (mode === 'play') open(STAGE, 'play', H.noteT > 0 ? H.note[1] : undefined); }); setInterval(() => { el.style.display = mode === 'play' ? 'grid' : 'none'; }, 150); }

  // 折り返し：行の頭に「。、）」が来ないようにする
  const NG = '。、）」ー・っゃゅょ', memo = {};
  const wrap = (t, w, sz) => { const key = t + w + sz; if (memo[key]) return memo[key]; g.font = sz + 'px sans-serif'; const L = []; let s = ''; for (const c of t) { if (g.measureText(s + c).width > w && !NG.includes(c)) { L.push(s); s = ''; } s += c; } if (s) L.push(s); return memo[key] = L; };
  const para = (t, x, y, w, col = '#efe8f8', sz = 13) => { for (const l of wrap(t, w, sz)) { txt(l, x, y, col, sz); y += LH; } return y; };
  const bullet = (t, y) => { g.fillStyle = '#c8a050'; g.fillRect(LX + 2, y - 8, 5, 5); return para(t, LX + 16, y, LW - 18) + 5; };
  const head = (t, y, col = '#ffd27a', small) => { txt(t, LX, y, col, 14); if (small) { const w = g.measureText(t).width; txt(small, LX + w + 10, y, '#b0a8c4', 11); } return y + 21; };

  // ---- 小さな地図 ----
  const cache = {}, shape = st => { if (cache[st]) return cache[st]; const D = HMAP[st]; if (!D) return null; const c = document.createElement('canvas'); c.width = D.w; c.height = D.h; const q = c.getContext('2d'); let i = 0; D.r.split(' ').forEach(p => { const v = p[0], n = parseInt(p.slice(1), 36); q.fillStyle = ['', '#6d6486', '#3a3450', '#2f6a94', '#c07a3a'][v]; if (v !== '0') for (let k = 0; k < n; k++) q.fillRect((i + k) % D.w, (i + k) / D.w | 0, 1, 1); i += n; }); return cache[st] = c; };
  const dot = (k, x, y) => { const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x + a), Math.round(y + b), w, h); }, C = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    if (k === 'item') { R(-5, -5, 10, 10, '#1a1420'); R(-4, -4, 8, 8, '#ffcf4a'); R(-4, -1, 8, 1, '#8a5a1a'); }
    else if (k === 'got') { R(-4, -4, 8, 8, '#1a1420'); R(-3, -3, 6, 6, '#6a6478'); }
    else if (k === 'bench') { C(5.5, '#1a1420'); C(4.5, '#7fe08a'); }
    else if (k === 'sec') { C(6.5, '#1a1420'); C(5.5, '#8ab8ff'); txt('?', x, y + 4, '#10141e', 10, 'center'); }
    else if (k === 'mid') { C(6, '#1a1420'); C(5, '#ff9a4a'); }
    else if (k === 'boss') { C(8, '#1a1420'); C(7, '#ff4a4a'); R(-3, -2, 2, 2, '#1a1420'); R(1, -2, 2, 2, '#1a1420'); R(-2, 2, 4, 1, '#1a1420'); }
    else if (k === 'start') { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 4, y - 5); g.lineTo(x + 5, y); g.lineTo(x - 4, y + 5); g.fill(); }
    else if (k === 'me') { C(5 + Math.sin(time * 6), '#ffffff'); C(3.5, '#d0304a'); } };
  const itemName = k => k === 'card' ? 'カード' : k === 'goldgear' ? '金の歯車' : k === 'core' ? '炉心' : /^w\d/.test(k) ? 'ランク' + k.slice(1) + 'の武器（無作為）' : k.startsWith('w:') ? wName({ id: k.slice(2), lv: 0 }) : k;
  function drawMap2(D) { const st = H.st, im = shape(st); if (!im) return; const here = H.back === 'play' && STAGE === st, bx = 16, by = 62, bw = 410, bh = 290, s = Math.min(bw / D.w, bh / D.h, 9), ox = bx + (bw - D.w * s) / 2, oy = by + (bh - D.h * s) / 2, P = (x, y) => [ox + (x - D.x + .5) * s, oy + (y - D.y + .5) * s];
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(bx, by, bw, bh); g.imageSmoothingEnabled = false; g.drawImage(im, ox, oy, D.w * s, D.h * s);
    for (const [k, x, y] of D.m) dot(k, ...P(x, y)); if (!here) dot('start', ...P(D.s[0], D.s[1]));
    for (const [k, x, y, loose] of D.i) dot(here && (loose ? !pickups.some(p => p.kind === k) : !'oc'.includes(at(x, y))) ? 'got' : 'item', ...P(x, y));
    if (here) dot('me', ...P(girl.x / TS - .5, girl.y / TS - .5));
    // 右：印の意味と、宝の中身
    let y = 74; const X = 438, row = (k, t, c = '#e4dcf0') => { dot(k, X + 6, y - 4); txt(t, X + 20, y, c, 12); y += 17; };
    if (here) row('me', 'いまいる所'); else row('start', '入口'); row('bench', '作業台（全回復）'); if (D.m.some(q => q[0] === 'mid')) row('mid', '中ボス'); row('boss', 'ボス'); row('sec', '隠し部屋のしかけ'); row('item', '決まった宝が入った箱'); if (here) row('got', '取った箱'); y += 6; txt('宝の中身', X, y, '#ffd27a', 13); y += 18;
    const cnt = new Map(); D.i.forEach(([k]) => cnt.set(itemName(k), (cnt.get(itemName(k)) || 0) + 1)); for (const [t, n] of cnt) { txt('・' + t + (n > 1 ? ' ×' + n : ''), X, y, '#e4dcf0', 12); y += 16; } }

  const drawHint = () => { const D = HINT[H.st]; if (!D) return; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#14111d'; g.fillRect(0, 0, VW, VH); g.fillStyle = '#1d1929'; g.fillRect(8, 54, VW - 16, VH - 62); g.strokeStyle = '#a8752e'; g.lineWidth = 1; g.strokeRect(8.5, 54.5, VW - 17, VH - 63);
    txt((Number.isInteger(H.st) ? H.st + '　' : '') + D.n + 'の攻略ヒント', 16, 21, '#ffffff', 16);
    TABS.forEach((t, i) => { const b = tabR(i), on = H.tab === i; g.fillStyle = on ? '#1d1929' : '#0f0d17'; g.fillRect(b.x, b.y, b.w, b.h + (on ? 1 : 0)); g.strokeStyle = on ? '#a8752e' : '#3a3450'; g.strokeRect(b.x + .5, b.y + .5, b.w - 1, b.h); if (on) { g.fillStyle = '#1d1929'; g.fillRect(b.x + 1, b.y + b.h - 1, b.w - 2, 3); } txt(t, b.x + b.w / 2, b.y + 16, on ? '#ffd27a' : '#b0a8c4', 13, 'center'); });
    if (window.TOUCH) { g.fillStyle = '#3a2a38'; g.fillRect(xR.x, xR.y, xR.w, xR.h); txt('×', xR.x + xR.w / 2, xR.y + 17, '#ffffff', 17, 'center'); } else { keycap(VW - 182, 7, '←'); keycap(VW - 164, 7, '→'); txt('めくる', VW - 142, 19, '#d8d0e6', 12); keycap(VW - 88, 7, 'Q'); txt('とじる', VW - 66, 19, '#d8d0e6', 12); }
    let y = 80;
    if (H.tab === 0) { for (const t of D.g) y = bullet(t, y); y += 5; y = head('隠し部屋', y); y = bullet(D.s + '場所は「地図と宝」の青い印。', y); if (D.x) { y += 5; y = head('気になる所', y, '#9fe0a8'); bullet(D.x, y); } }
    else if (H.tab === 1) drawMap2(HMAP[H.st]);
    else if (H.tab === 2) { if (D.m) { y = head('中ボス　' + D.m[0], y, '#ffb070'); for (const t of D.m.slice(1)) y = bullet(t, y); y += 10; } y = head('ボス　' + D.b[0], y, '#ff8a80'); for (const t of D.b.slice(1)) y = bullet(t, y); txt('「倍」は、受けるダメージの倍率。1倍より大きいほどよく効く。', LX, VH - 20, '#a49cb8', 11); }
    else for (const [h, t] of HINT_BASE) { txt(h, LX, y, '#ffd27a', 13); y = para(t, LX + 98, y, LW - 104) + 9; }
    ctx.drawImage(buf, 0, 0, cv.width, cv.height); };

  const say2 = (t, tab, d = 6) => { H.note = [t, tab]; H.noteT = d; };
  let deaths = 0, last = '', inBoss = false, first = true; const _u = update; update = function (dt) {
    if (mode === 'hint') { time += dt; H.t += dt; return; } _u(dt); if (H.noteT > 0 && mode === 'play') H.noteT -= dt;
    if (mode === 'play') { inBoss = typeof LOCK !== 'undefined' && !!LOCK.on; if (first) { first = false; if (SAVE && !cleared(STAGE)) say2('攻略ヒント', 0, 5); } }
    if (mode === 'fall' && last !== 'fall') { deaths++; say2(inBoss ? 'ボスの弱点を見る' : '攻略ヒント', inBoss ? 2 : 0, 7); } last = mode; };
  const _d = draw; draw = function () { if (mode === 'hint') return drawHint(); _d();
    if (mode === 'play' && H.noteT > 0 && !S.debug) { const T = window.TOUCH, t = (T ? '右上の「？」で、' : 'で、') + H.note[0], a = Math.min(1, H.noteT * 2); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.globalCompositeOperation = 'source-over'; g.font = '12px sans-serif'; const w = g.measureText(t).width + (T ? 20 : 42), x = VW - w - 10, y = 46; g.fillStyle = 'rgba(8,8,14,.8)'; g.fillRect(x, y, w, 24); g.strokeStyle = '#a8752e'; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, 23); if (!T) keycap(x + 8, y + 4, 'H'); txt(t, x + (T ? 10 : 30), y + 16, '#ffe8c0', 12); g.globalAlpha = 1; ctx.drawImage(buf, x, y, w, 24, x * cv.width / VW, y * cv.height / VH, w * cv.width / VW, 24 * cv.height / VH); } };

  // 画面の右上（かばんの左）の「ヒント」
  const _mb = drawMenuButton; drawMenuButton = function () { _mb(); if (mode !== 'play' || window.TOUCH) return; const b = playBtn(); g.fillStyle = '#2a2230'; g.fillRect(b.x, b.y, b.w, b.h); g.strokeStyle = '#a8752e'; g.lineWidth = 1; g.strokeRect(b.x + .5, b.y + .5, b.w - 1, b.h - 1); txt('？', b.x + 6, b.y + b.h / 2 + 5, '#ffd27a', 13); keycap(b.x + b.w - 20, b.y + (b.h - 16) / 2, 'H'); };

  // ================= 面をクリアしたときの3つの印 =================
  const medal = (x, y, k, on) => { g.fillStyle = on ? '#3a2c14' : '#17151f'; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); g.strokeStyle = on ? '#e8c050' : '#3a3648'; g.lineWidth = 2; g.stroke(); const q = on ? '#ffe08a' : '#4a465a'; g.fillStyle = q;
    if (k === 0) { g.fillRect(x - 4, y - 7, 2, 14); g.beginPath(); g.moveTo(x - 2, y - 7); g.lineTo(x + 6, y - 4); g.lineTo(x - 2, y); g.fill(); } // 旗：クリア
    else if (k === 1) { g.fillRect(x - 4, y - 5, 8, 10); g.fillRect(x - 5, y - 7, 10, 2); g.fillRect(x - 5, y + 5, 10, 2); g.fillStyle = on ? '#fff8d8' : '#2a2638'; g.fillRect(x - 1, y - 2, 2, 4); } // 灯：一度も倒れなかった
    else { g.beginPath(); g.arc(x, y - 3, 3.4, 0, 7); g.fill(); g.fillRect(x - 1.5, y - 1, 3, 8); g.fillRect(x + 1, y + 3, 3, 2); } }; // 鍵：隠し部屋
  window.drawMedals = (x, y, m, gap = 28) => [0, 1, 2].forEach(k => medal(x + (k - 1) * gap, y, k, m && m[k]));
  const _clear = window.stageClear; window.stageClear = function () {
    if (!SAVE) { _clear(); return; } const n = STAGE, M = SAVE.medal = SAVE.medal || {}, old = M[n] || [1, 0, 0], got = [1, deaths === 0 ? 1 : 0, typeof SEC !== 'undefined' && SEC.st === n && SEC.got ? 1 : 0]; M[n] = got.map((v, i) => v || old[i] ? 1 : 0);
    try { sessionStorage.setItem('yoake-toast', JSON.stringify([n, M[n]])); } catch (e) { } _clear(); };
  let toast = null, toastT = 0; try { toast = JSON.parse(sessionStorage.getItem('yoake-toast')); sessionStorage.removeItem('yoake-toast'); } catch (e) { }
  const _hud = mapHUD; mapHUD = function () { _hud(); const b = mapBtn; g.fillStyle = '#2a2230'; g.fillRect(b.x, b.y, b.w, b.h); g.strokeStyle = '#a8752e'; g.lineWidth = 1; g.strokeRect(b.x + .5, b.y + .5, b.w - 1, b.h - 1); txt('？ ヒント', b.x + 7, b.y + 14, '#ffe8c0', 11); if (!window.TOUCH) keycap(b.x + b.w - 19, b.y + 2, 'P');
    if (toast && toastT < 3) { toastT += 1 / 60; const k = Math.min(1, toastT * 5, (3 - toastT) * 3); g.globalAlpha = k; g.fillStyle = 'rgba(8,8,14,.85)'; g.fillRect(VW / 2 - 56, 40, 112, 34); drawMedals(VW / 2, 57, toast[1], 32); g.globalAlpha = 1; }
    if (cleared(mapSel)) { drawMedals(window.TOUCH ? VW - 142 : VW - 50, VH - 15, (SAVE.medal || {})[mapSel] || [1, 0, 0]); } };
})();

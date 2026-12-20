# 戦闘まわりの絵：暴走番兵・からくり鼠・鼠の量産機・大番兵・武器とアイコン・新しいタイル
import math
from PIL import ImageDraw
import px
from px import Canvas, PAL
import characters

T = 32


def war_guard(direction, step=0, slump=False):
    """穏やかな番兵と同じ型。漆を赤黒く塗り替え、仮面は割れ、目が赤く光る（調速機が壊れて暴走）"""
    keep = {k: PAL[k] for k in 'iIjzpP'}
    PAL.update(i=(70, 26, 34), I=(116, 40, 48), j=(170, 84, 80), z=(255, 70, 50), p=(214, 206, 192), P=(160, 150, 136))
    try:
        im = characters.guard(direction, step, slump)
    finally:
        PAL.update(keep)
    d = ImageDraw.Draw(im); hd = 3 if slump else 0; crack = (60, 40, 40, 255)
    if direction == 'down':
        for x, y in ((13, 10), (14, 11), (14, 12), (15, 13), (14, 14), (13, 15), (13, 16)): d.point((x, y + hd), fill=crack)
        if slump:  # 止まると目の光が消える
            for x in range(12, 20): d.point((x, 13 + hd), fill=(40, 30, 30, 255))
    elif direction == 'right':
        for x, y in ((19, 9), (19, 10), (20, 11), (20, 12), (19, 17)): d.point((x, y + hd), fill=crack)
        if slump:
            for x in range(19, 22): d.point((x, 13 + hd), fill=(40, 30, 30, 255))
    return im


def rat(frame=0, broken=False):
    cv = Canvas(20, 14)
    body, dark, light = (120, 104, 96), (78, 66, 64), (164, 150, 140)
    if broken:
        cv.ell(3, 6, 14, 12, dark); cv.ell(12, 7, 17, 11, dark); cv.dot(16, 9, (40, 30, 30)); cv.line([(2, 10), (0, 12)], PAL['g'])
        return cv.outline().im
    cv.ell(3, 4, 14, 11, body); cv.ell(4, 4, 11, 7, light)
    cv.ell(12, 5, 18, 10, body); cv.dot(16, 6, (255, 70, 50)); cv.dot(18, 8, (210, 140, 140))
    cv.ell(11, 2, 13, 4, light)  # 耳
    cv.line([(3, 7), (0, 5 + frame)], PAL['g'])  # しっぽはゼンマイ鍵
    cv.dot(0, 4 + frame, PAL['g']); cv.dot(1, 4 + frame, PAL['g'])
    a = [0, 2][frame]
    cv.dot(5 + a, 12, dark); cv.dot(11 - a, 12, dark); cv.dot(6 + a, 12, dark); cv.dot(12 - a, 12, dark)
    for x in range(5, 12, 3): cv.dot(x, 8, dark)  # リベット
    return cv.outline().im


def rat_machine(frame=0, broken=False):
    """鼠の量産機。壊れた炉の上に据えられ、歯車が回って鼠を吐き出す"""
    cv = Canvas(T, 40)
    iron, irL, irD = (70, 76, 96), (110, 118, 140), (44, 48, 62)
    cv.rect(4, 14, 27, 37, iron); cv.rect(4, 14, 27, 16, irL); cv.rect(4, 34, 27, 37, irD)
    cv.poly([(9, 14), (22, 14), (19, 4), (12, 4)], irD); cv.rect(11, 2, 20, 4, irL)  # 投入口
    cv.rect(10, 26, 21, 33, (20, 16, 18))
    if not broken: cv.rect(11, 27, 20, 32, (255, 110, 50) if frame == 0 else (220, 70, 40))
    for k, (cx, cy) in enumerate(((8, 21), (23, 21))):
        cv.ell(cx - 4, cy - 4, cx + 4, cy + 4, PAL['g']); cv.ell(cx - 1, cy - 1, cx + 1, cy + 1, irD)
        a = frame * .8 + k
        for t in range(6):
            ang = a + t * math.pi / 3; cv.dot(int(cx + math.cos(ang) * 5), int(cy + math.sin(ang) * 5), PAL['g'])
    if broken:
        cv.line([(6, 18), (25, 33)], (30, 24, 24)); cv.line([(22, 15), (15, 25)], (30, 24, 24)); cv.rect(11, 2, 20, 4, irD)
    return cv.outline().im


def boss(pose='idle', step=0):
    """大番兵：王が師匠に作らせた戦争用のからくり。胸に炉、片腕は大槌、背中に主ゼンマイ"""
    cv = Canvas(64, 84)
    D, M, L = (48, 50, 64), (82, 88, 108), (128, 138, 162)
    red, redD = (128, 34, 44), (86, 22, 30)
    kneel = pose == 'kneel'; dy = 10 if kneel else 0
    lo = [0, -2, 2][step] if pose == 'walk' else 0
    # 背中の主ゼンマイ（肩の上に見える）
    cv.rect(29, 2 + dy, 34, 14 + dy, PAL['y']); cv.ell(22, 0 + dy, 41, 7 + dy, PAL['g']); cv.ell(27, 2 + dy, 36, 5 + dy, PAL['y'])
    # 脚
    if kneel:
        cv.rect(14, 66, 26, 74, M); cv.rect(38, 62, 50, 78, M); cv.rect(10, 74, 28, 80, D); cv.rect(36, 76, 54, 81, D)
    else:
        cv.rect(16, 60, 26, 76 + lo, M); cv.rect(38, 60, 48, 76 - lo, M); cv.rect(16, 60, 19, 76 + lo, L); cv.rect(38, 60, 41, 76 - lo, L)
        cv.rect(12, 76 + lo, 28, 81 + lo, D); cv.rect(36, 76 - lo, 52, 81 - lo, D)
    # 胴：樽形の鉄、赤い漆の帯、胸の炉
    cv.ell(10, 22 + dy, 54, 66 + dy, M); cv.ell(12, 22 + dy, 34, 50 + dy, L); cv.ell(26, 30 + dy, 54, 66 + dy, D)
    cv.rect(10, 54 + dy, 54, 58 + dy, red); cv.rect(10, 57 + dy, 54, 58 + dy, redD)
    glow = (90, 40, 30) if kneel else (255, 120, 40)
    cv.rect(22, 34 + dy, 41, 50 + dy, (26, 20, 22)); cv.rect(24, 36 + dy, 39, 48 + dy, glow)
    for x in range(25, 40, 3): cv.rect(x, 36 + dy, x, 48 + dy, (40, 30, 30))
    for x, y in ((14, 30), (50, 30), (12, 44), (52, 44), (20, 60), (44, 60)): cv.dot(x, y + dy, PAL['g'])
    # 頭：小さな兜に大きな割れた仮面
    hy = (6 if kneel else 0) + dy
    cv.ell(20, 6 + hy, 44, 30 + hy, M); cv.ell(22, 7 + hy, 34, 16 + hy, L)
    cv.ell(23, 13 + hy, 41, 30 + hy, (214, 206, 192)); cv.poly([(34, 14 + hy), (41, 18 + hy), (40, 28 + hy), (34, 29 + hy)], (160, 150, 136))
    eye = (60, 40, 40) if kneel else (255, 70, 50)
    cv.rect(26, 20 + hy, 29, 21 + hy, eye); cv.rect(35, 20 + hy, 38, 21 + hy, eye)
    for x, y in ((30, 14), (31, 16), (30, 18), (31, 20), (32, 23), (31, 26)): cv.dot(x, y + hy, (60, 40, 40))
    for x in (22, 32, 42): cv.poly([(x - 2, 8 + hy), (x, 2 + hy), (x + 2, 8 + hy)], PAL['g'])  # 王冠のような飾り
    # 右腕（画面左）：爪
    cv.ell(2, 26 + dy, 14, 38 + dy, M); cv.rect(4, 36 + dy, 11, 52 + dy, M); cv.poly([(2, 52 + dy), (13, 52 + dy), (12, 58 + dy), (8, 54 + dy), (4, 58 + dy)], L)
    # 左腕（画面右）：大槌。構えで位置が変わる
    cv.ell(50, 26 + dy, 62, 38 + dy, M)
    if pose == 'windup':
        cv.rect(54, 4, 60, 30, M); cv.rect(46, -2 + 4, 64, 8, D); cv.rect(48, 0 + 4, 62, 6, L)
    elif pose == 'slam':
        cv.rect(52, 36, 59, 60, M); cv.rect(44, 60, 63, 72, D); cv.rect(46, 62, 61, 70, L); cv.rect(44, 70, 63, 72, (30, 30, 40))
    else:
        cv.rect(52, 36 + dy, 59, 54 + dy, M); cv.rect(48, 54 + dy, 63, 64 + dy, D); cv.rect(50, 56 + dy, 61, 62 + dy, L)
    return cv.outline(.28).im


def wrench():
    cv = Canvas(14, 6)
    cv.rect(0, 2, 9, 3, (150, 160, 180)); cv.rect(9, 0, 13, 5, (150, 160, 180)); cv.rect(11, 2, 13, 3, (0, 0, 0, 0)[:3] if False else (40, 44, 56)); cv.rect(0, 2, 9, 2, (200, 206, 220))
    return cv.outline().im


def crossbow():
    cv = Canvas(14, 14)
    wood, iron = (124, 84, 50), (110, 118, 140)
    cv.rect(6, 1, 7, 13, wood); cv.line([(0, 4), (7, 2), (13, 4)], iron); cv.line([(0, 4), (7, 9), (13, 4)], (220, 214, 196))
    cv.ell(5, 9, 8, 12, PAL['g'])  # ばね
    return cv.outline().im


def icon(kind):
    cv = Canvas(16, 16)
    g, y = PAL['g'], PAL['y']
    if kind == 'wrench':
        cv.line([(3, 13), (10, 6)], (150, 160, 180), 2); cv.ell(8, 2, 14, 8, (150, 160, 180)); cv.ell(10, 3, 12, 5, (24, 24, 32))
    elif kind == 'crossbow':
        cv.line([(2, 6), (8, 3), (14, 6)], (110, 118, 140)); cv.line([(2, 6), (8, 10), (14, 6)], (220, 214, 196)); cv.rect(7, 2, 8, 15, (124, 84, 50)); cv.ell(6, 10, 9, 13, g)
    elif kind == 'frame':  # 壊れた弩（弦もばねもない）
        cv.line([(2, 6), (8, 3), (14, 6)], (90, 96, 116)); cv.rect(7, 2, 8, 15, (100, 70, 44)); cv.line([(10, 10), (13, 13)], (60, 40, 30))
    elif kind == 'spring':
        for k in range(5): cv.ell(4, 2 + k * 2, 11, 5 + k * 2, g)
        for k in range(5): cv.line([(5, 4 + k * 2), (10, 3 + k * 2)], y)
    elif kind == 'windkey':  # 師匠のゼンマイ鍵
        cv.ell(2, 1, 13, 7, g); cv.ell(5, 3, 10, 5, (40, 30, 20)); cv.rect(7, 7, 8, 14, g); cv.rect(9, 11, 11, 12, g); cv.ell(6, 2, 9, 3, (255, 230, 160))
    elif kind == 'bolt':
        cv.line([(2, 13), (12, 3)], (124, 84, 50)); cv.poly([(11, 1), (14, 1), (14, 4)], (170, 180, 200)); cv.line([(2, 13), (4, 13)], (200, 60, 60)); cv.line([(2, 11), (2, 13)], (200, 60, 60))
    elif kind in ('lamp_on', 'lamp_off'):
        on = kind == 'lamp_on'
        cv.rect(7, 0, 8, 1, (60, 66, 84)); cv.rect(4, 2, 11, 3, (60, 66, 84)); cv.rect(4, 13, 11, 14, (60, 66, 84))
        cv.rect(4, 4, 11, 12, (255, 226, 154) if on else (40, 44, 56)); cv.rect(6, 6, 9, 10, (255, 160, 70) if on else (30, 32, 42))
        cv.line([(4, 4), (4, 12)], (60, 66, 84)); cv.line([(11, 4), (11, 12)], (60, 66, 84))
    elif kind == 'gear':
        cv.ell(3, 3, 12, 12, g); cv.rect(7, 1, 8, 14, g); cv.rect(1, 7, 14, 8, g)
        for a_, b_ in ((3, 3), (11, 3), (3, 11), (11, 11)): cv.rect(a_, b_, a_ + 1, b_ + 1, g)
        cv.ell(6, 6, 9, 9, (40, 30, 20)); cv.dot(5, 4, (255, 230, 160))
    elif kind == 'oldlamp':  # 古いランタン（ひびの入ったガラス、火は消えている）
        cv.rect(7, 0, 8, 1, (90, 70, 50)); cv.rect(4, 2, 11, 3, (110, 80, 50)); cv.rect(4, 13, 11, 14, (110, 80, 50))
        cv.rect(4, 4, 11, 12, (70, 90, 96)); cv.line([(6, 5), (9, 10)], (160, 190, 196)); cv.line([(4, 4), (4, 12)], (110, 80, 50)); cv.line([(11, 4), (11, 12)], (110, 80, 50))
    elif kind == 'spring2':  # 強いばね（焼き入れした青い鋼）
        for k in range(5): cv.ell(3, 2 + k * 2, 12, 5 + k * 2, (90, 120, 190))
        for k in range(5): cv.line([(4, 4 + k * 2), (11, 3 + k * 2)], (170, 200, 240))
    elif kind == 'tin':  # ブリキ板
        cv.poly([(2, 4), (13, 2), (14, 12), (3, 14)], (176, 186, 204)); cv.line([(4, 6), (11, 4)], (226, 232, 244)); cv.dot(4, 12, (110, 120, 140)); cv.dot(12, 11, (110, 120, 140))
    elif kind == 'ratchet':  # 爪車（ラチェット）
        cv.ell(2, 3, 12, 13, (150, 160, 180)); cv.ell(5, 6, 9, 10, (60, 66, 84))
        for k in range(8):
            ang = k * math.pi / 4; cv.dot(int(7 + math.cos(ang) * 6), int(8 + math.sin(ang) * 6), (200, 208, 224))
        cv.line([(11, 2), (14, 5)], g, 2)
    elif kind == 'quiver':  # 矢筒
        cv.rect(4, 4, 10, 15, (124, 84, 50)); cv.rect(4, 4, 10, 5, (90, 58, 32)); cv.line([(6, 4), (5, 0)], (200, 60, 60)); cv.line([(8, 4), (9, 0)], (200, 60, 60)); cv.line([(7, 4), (7, 1)], (200, 60, 60))
    elif kind == 'bread':
        cv.ell(2, 5, 13, 13, (196, 140, 70)); cv.ell(3, 5, 11, 9, (226, 180, 100)); cv.line([(5, 7), (7, 9)], (150, 100, 50)); cv.line([(8, 6), (10, 8)], (150, 100, 50))
    elif kind == 'wood':  # 木片
        cv.poly([(2, 10), (11, 3), (14, 6), (5, 13)], (150, 104, 62)); cv.line([(4, 10), (11, 5)], (186, 140, 90)); cv.line([(6, 12), (13, 6)], (110, 74, 44))
    elif kind == 'nail':  # 釘
        for k, x in enumerate((4, 8, 12)):
            cv.rect(x - 1, 2 + k, x + 1, 3 + k, (170, 180, 200)); cv.line([(x, 4 + k), (x, 13)], (140, 150, 170)); cv.dot(x, 14, (100, 110, 130))
    elif kind == 'goldgear':  # 金の歯車（レア）
        cv.ell(3, 3, 12, 12, (255, 214, 90)); cv.rect(7, 1, 8, 14, (255, 214, 90)); cv.rect(1, 7, 14, 8, (255, 214, 90))
        for a_, b_ in ((3, 3), (11, 3), (3, 11), (11, 11)): cv.rect(a_, b_, a_ + 1, b_ + 1, (255, 214, 90))
        cv.ell(6, 6, 9, 9, (120, 70, 20)); cv.dot(4, 4, (255, 255, 220)); cv.dot(12, 5, (255, 255, 220)); cv.dot(13, 2, (255, 255, 255))
    elif kind == 'core':  # 暴走核（赤く脈打つ調速機の芯）
        cv.ell(3, 3, 12, 12, (90, 26, 34)); cv.ell(5, 5, 10, 10, (230, 60, 50)); cv.ell(6, 6, 8, 8, (255, 170, 120))
        cv.dot(2, 7, (160, 170, 190)); cv.dot(13, 7, (160, 170, 190)); cv.dot(7, 1, (160, 170, 190)); cv.dot(7, 14, (160, 170, 190))
    elif kind == 'hbolt':  # 重いボルト
        cv.line([(2, 13), (11, 4)], (100, 70, 44), 2); cv.poly([(10, 1), (15, 1), (15, 6)], (90, 100, 124)); cv.line([(2, 11), (2, 14)], (60, 60, 70)); cv.line([(1, 13), (4, 13)], (60, 60, 70))
    elif kind == 'cbolt':  # 炉心ボルト
        cv.line([(2, 13), (11, 4)], (124, 84, 50)); cv.ell(9, 1, 14, 6, (230, 60, 50)); cv.dot(11, 3, (255, 200, 140)); cv.line([(2, 13), (4, 13)], (255, 160, 70)); cv.line([(2, 11), (2, 13)], (255, 160, 70))
    elif kind == 'twrench':  # 調律レンチ
        cv.line([(3, 13), (10, 6)], (255, 214, 90), 2); cv.ell(8, 2, 14, 8, (255, 214, 90)); cv.ell(10, 3, 12, 5, (24, 24, 32)); cv.dot(5, 11, (255, 255, 220))
    elif kind == 'heart':  # 心臓ゼンマイ
        cv.poly([(8, 14), (2, 7), (3, 3), (6, 2), (8, 4), (10, 2), (13, 3), (14, 7)], (200, 50, 60)); cv.ell(6, 5, 10, 9, (255, 214, 90)); cv.dot(8, 7, (120, 70, 20)); cv.line([(8, 1), (8, 3)], (255, 214, 90))
    elif kind == 'magnet':  # 磁石（U字、先は銀）
        red = (200, 60, 60)
        cv.rect(2, 2, 5, 9, red); cv.rect(10, 2, 13, 9, red); cv.rect(2, 9, 13, 11, red); cv.rect(4, 11, 11, 13, red)
        cv.rect(2, 2, 5, 4, (220, 224, 236)); cv.rect(10, 2, 13, 4, (220, 224, 236)); cv.rect(3, 6, 3, 9, (240, 120, 110))
    elif kind == 'fire':  # 炎の輪
        cv.ell(1, 4, 14, 13, (255, 120, 40)); cv.ell(3, 6, 12, 11, (40, 20, 20)); cv.ell(4, 7, 11, 10, (90, 30, 30))
        for x, y in ((2, 4), (6, 2), (10, 2), (13, 5), (13, 10), (8, 13), (3, 11)): cv.rect(x, y, x + 1, y + 1, (255, 210, 90))
    elif kind == 'homing':  # 追尾（曲がるボルトと磁石の鏃）
        cv.line([(2, 13), (5, 8), (9, 5)], (124, 84, 50)); cv.poly([(9, 2), (14, 4), (10, 7)], (200, 60, 60)); cv.dot(13, 12, (255, 226, 154)); cv.dot(12, 10, (255, 226, 154)); cv.dot(13, 8, (255, 226, 154))
    elif kind == 'pierce':  # 貫通（板を突き抜けるボルト）
        cv.rect(6, 2, 8, 13, (150, 104, 62)); cv.line([(1, 8), (14, 8)], (90, 120, 190), 1); cv.poly([(12, 6), (15, 8), (12, 10)], (170, 200, 240)); cv.line([(1, 7), (1, 9)], (200, 60, 60))
    elif kind == 'powder':  # 火薬（袋）
        cv.poly([(4, 4), (11, 4), (13, 13), (2, 13)], (70, 62, 60)); cv.rect(5, 2, 10, 4, (140, 110, 70)); cv.line([(6, 8), (9, 8)], (30, 26, 26)); cv.dot(7, 10, (30, 26, 26)); cv.dot(3, 12, (40, 36, 34))
    elif kind == 'can':  # 空き缶（爆弾の殻になる）
        cv.rect(4, 3, 11, 13, (170, 180, 196)); cv.rect(4, 3, 11, 4, (220, 226, 236)); cv.rect(4, 7, 11, 9, (180, 60, 60)); cv.line([(5, 5), (5, 12)], (230, 236, 244))
    elif kind == 'bomb':  # からくり爆弾
        cv.ell(2, 4, 13, 15, (70, 76, 96)); cv.ell(4, 6, 8, 9, (130, 140, 164)); cv.rect(7, 2, 8, 4, PAL['g']); cv.dot(9, 1, (255, 200, 90)); cv.dot(10, 0, (255, 240, 180))
    elif kind == 'bigbomb':  # 大玉
        cv.ell(1, 2, 14, 15, (70, 76, 96)); cv.ell(3, 4, 7, 7, (130, 140, 164)); cv.rect(7, 0, 8, 2, PAL['g']); cv.rect(10, 9, 13, 10, (255, 226, 154)); cv.rect(11, 8, 12, 11, (255, 226, 154))
    elif kind == 'steam':  # 蒸気（属性）
        for x, y, r in ((4, 9, 3), (8, 6, 4), (11, 10, 3), (7, 11, 3)): cv.ell(x - r, y - r, x + r, y + r, (214, 222, 236))
        cv.ell(6, 4, 9, 7, (250, 252, 255))
    elif kind == 'arrow':
        cv.rect(2, 7, 10, 8, (255, 226, 154)); cv.poly([(10, 4), (14, 7), (10, 11)], (255, 226, 154))
    return cv.outline().im


def pump_turret(frame=0, broken=False):
    """放水番兵：据え付けの水鉄砲。タンクを背負い、筒先から水を撃つ"""
    cv = Canvas(32, 44)
    D, M, L = (44, 66, 78), (70, 104, 118), (120, 160, 172)
    cv.rect(8, 30, 23, 42, D); cv.rect(6, 38, 25, 42, (40, 44, 56))
    cv.ell(7, 10, 24, 32, M); cv.ell(9, 11, 17, 20, L)
    cv.rect(13, 2, 18, 12, D); cv.ell(11, 0, 20, 6, M)
    cv.rect(11, 20, 20, 26, (30, 30, 36)); cv.rect(12, 21, 19, 25, (90, 200, 230) if (frame == 1 and not broken) else (40, 90, 110))
    cv.rect(22, 18, 31, 22, D); cv.rect(28, 17, 31, 23, L)  # 筒先
    for x, y in ((9, 16), (22, 16), (9, 26), (22, 26)): cv.dot(x, y, PAL['g'])
    if broken:
        cv.line([(9, 12), (22, 30)], (24, 30, 36)); cv.rect(28, 17, 31, 23, D)
    return cv.outline().im


def keg():
    cv = Canvas(T, T)
    cv.ell(6, 4, 25, 12, (110, 40, 36)); cv.rect(6, 8, 25, 28, (140, 52, 44)); cv.ell(6, 24, 25, 31, (140, 52, 44))
    cv.ell(8, 5, 23, 11, (80, 28, 26)); cv.rect(6, 15, 25, 16, (70, 80, 104)); cv.rect(6, 24, 25, 25, (70, 80, 104))
    cv.ell(12, 17, 19, 22, (230, 220, 200)); cv.line([(13, 18), (18, 21)], (30, 26, 26)); cv.line([(18, 18), (13, 21)], (30, 26, 26))
    return cv.outline(.3).im


# ---- 新しいタイル・小道具 ----
def workbench():
    cv = Canvas(T, T)
    wood, woodL, woodD = PAL['u'], PAL['U'], PAL['V']
    cv.rect(2, 8, 29, 16, woodL); cv.rect(2, 16, 29, 18, wood); cv.rect(4, 18, 6, 30, woodD); cv.rect(25, 18, 27, 30, woodD)
    cv.ell(6, 9, 11, 13, PAL['g']); cv.rect(14, 10, 21, 11, (150, 160, 180)); cv.rect(22, 9, 26, 14, (90, 100, 124)); cv.dot(24, 11, PAL['g'])
    cv.rect(8, 20, 23, 21, (90, 100, 124))
    return cv.outline().im


def pillar():
    cv = Canvas(T, 64)
    s, sD, sL = (78, 88, 108), (52, 60, 76), (110, 122, 146)
    cv.rect(4, 4, 27, 58, s); cv.rect(4, 4, 9, 58, sL); cv.rect(22, 4, 27, 58, sD)
    for y in range(12, 58, 12): cv.rect(4, y, 27, y, sD)
    cv.rect(1, 0, 30, 5, sL); cv.rect(1, 55, 30, 63, s); cv.rect(1, 61, 30, 63, sD)
    return cv.outline(.3).im


def winch(on=False):
    cv = Canvas(T, T)
    cv.rect(4, 14, 27, 28, PAL['u']); cv.rect(4, 14, 27, 16, PAL['U'])
    cv.ell(9, 6, 22, 19, (90, 100, 124)); cv.ell(12, 9, 19, 16, PAL['g'])
    a = .9 if on else -.9
    cv.line([(15, 12), (int(15 + math.cos(a) * 12), int(12 - math.sin(a) * 12))], PAL['V'], 2)
    for k in range(4): cv.dot(15, 20 + k * 2, (150, 160, 180))
    return cv.outline().im


def rack(base, full=True):
    cv = Canvas(T, T); cv.im.alpha_composite(base)
    cv.rect(4, 6, 27, 7, PAL['V']); cv.rect(4, 22, 27, 23, PAL['V'])
    for x in (6, 25): cv.rect(x, 4, x + 1, 25, PAL['u'])
    if full:  # 壊れた弩が掛かっている
        cv.line([(9, 12), (16, 9), (23, 12)], (90, 96, 116)); cv.rect(15, 8, 16, 21, (110, 74, 46))
    cv.rect(10, 26, 13, 27, (150, 160, 180))
    return cv.im


def sidedoor(base, open_=False):
    cv = Canvas(T, T); cv.im.alpha_composite(base)
    if open_:
        cv.rect(0, 0, 3, 31, PAL['V']); cv.rect(28, 0, 31, 31, (30, 36, 48))
    else:
        cv.rect(8, 0, 23, 31, PAL['V'])
        for x in (9, 14, 19): cv.rect(x, 0, x + 3, 31, PAL['u']); cv.rect(x, 0, x, 31, PAL['U'])
        cv.rect(8, 6, 23, 8, (70, 80, 104)); cv.rect(8, 24, 23, 26, (70, 80, 104)); cv.rect(19, 14, 22, 17, PAL['g']); cv.dot(20, 15, (30, 20, 16))
    return cv.im

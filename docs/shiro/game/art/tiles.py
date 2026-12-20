# 地下牢のタイル（32×32）と小道具・アイコン
import random
from px import Canvas, PAL

T = 32
STONE = dict(fl=(52, 62, 74), flD=(38, 46, 56), flL=(66, 78, 92), mo=(24, 30, 38),
             wa=(68, 78, 98), waD=(46, 54, 70), waL=(90, 102, 124), cap=(20, 24, 32), capL=(34, 40, 52),
             moss=(52, 92, 64), mossL=(86, 132, 84), straw=(186, 146, 66), strawD=(126, 96, 42), strawL=(226, 190, 102),
             wat=(28, 52, 70), watL=(84, 130, 156))


def floor(seed):
    r = random.Random(seed); cv = Canvas(T, T)
    cv.rect(0, 0, 31, 31, STONE['fl'])
    off = 8 if seed % 2 else 0
    for y in (0, 16):  # 石畳 16×16 を段ずらし
        cv.rect(0, y, 31, y, STONE['mo'])
        for x in range((off + (8 if y else 0)) % 16, 32, 16): cv.rect(x, y, x, y + 15, STONE['mo'])
    for y in (1, 17):
        for x in range(32):
            if r.random() < .35: cv.dot(x, y, STONE['flL'])
    for _ in range(26): cv.dot(r.randrange(32), r.randrange(32), STONE['flD'] if r.random() < .6 else STONE['flL'])
    if seed % 5 == 2:  # ひび
        x, y = r.randrange(6, 24), r.randrange(4, 20)
        for k in range(7): cv.dot(x + k, y + (k // 2) % 3, STONE['mo'])
    return cv.im


def wall(seed):
    r = random.Random(seed); cv = Canvas(T, T)
    cv.rect(0, 0, 31, 31, STONE['wa'])
    for y in range(0, 32, 8):
        cv.rect(0, y, 31, y, STONE['waD'])
        o = 0 if (y // 8) % 2 else 8
        for x in range(o, 32, 16): cv.rect(x, y, x, y + 7, STONE['waD'])
        for x in range(32):
            if r.random() < .3: cv.dot(x, y + 1, STONE['waL'])
    for _ in range(18): cv.dot(r.randrange(32), r.randrange(32), STONE['waD'])
    cv.rect(0, 29, 31, 31, (30, 36, 48))
    return cv.im


def cap(seed, edge=False):
    r = random.Random(seed); cv = Canvas(T, T)
    cv.rect(0, 0, 31, 31, STONE['cap'])
    for _ in range(10): cv.dot(r.randrange(32), r.randrange(28), STONE['capL'])
    if edge: cv.rect(0, 27, 31, 28, STONE['capL']); cv.rect(0, 29, 31, 31, STONE['waL'])
    return cv.im


def deco(base, kind, seed=0):
    cv = Canvas(T, T); cv.im.alpha_composite(base)
    r = random.Random(seed)
    if kind == 'moss':
        for x in range(32):
            h = r.randrange(1, 9)
            cv.rect(x, 29 - h, x, 28, STONE['moss'])
            if h > 2 and r.random() < .4: cv.dot(x, 29 - h, STONE['mossL'])
    elif kind == 'window':  # 高い小窓、夜空と星
        cv.rect(9, 3, 22, 18, (16, 20, 28)); cv.rect(10, 4, 21, 17, (28, 44, 86)); cv.rect(10, 4, 21, 8, (44, 66, 118))
        cv.dot(18, 6, (240, 244, 255)); cv.dot(13, 11, (180, 200, 240)); cv.dot(20, 14, (150, 170, 220))
        for x in (13, 18): cv.rect(x, 3, x + 1, 18, (60, 66, 84))
        cv.rect(8, 19, 23, 20, STONE['waL'])
    elif kind == 'banner':  # 焦げて破れた旗、師匠の歯車
        cv.rect(6, 1, 25, 2, (104, 116, 146))
        cv.rect(8, 3, 23, 24, (142, 35, 51)); cv.rect(8, 3, 10, 24, (176, 48, 63))
        for x, y in ((8, 25), (10, 27), (13, 25), (16, 28), (19, 25), (22, 26)): cv.rect(x, 24, x + 1, y, (142, 35, 51))
        cv.ell(12, 8, 19, 15, PAL['g']); cv.rect(15, 6, 16, 17, PAL['g']); cv.rect(10, 11, 21, 12, PAL['g']); cv.ell(14, 10, 17, 13, (142, 35, 51))
        cv.rect(19, 18, 23, 24, (40, 22, 22)); cv.rect(18, 21, 20, 24, (70, 30, 28))  # 焦げ
    elif kind == 'tally':  # 刻み線（数日）
        for k, x in enumerate((9, 12, 15, 18)):
            cv.rect(x, 9 + (k % 2), x, 20, (196, 204, 220)); cv.rect(x + 1, 9 + (k % 2), x + 1, 20, (36, 42, 54))
        for k in range(12): cv.dot(8 + k, 19 - k // 2, (196, 204, 220))
        cv.rect(23, 12, 23, 20, (196, 204, 220)); cv.rect(24, 12, 24, 20, (36, 42, 54))
    elif kind == 'sconce':
        cv.rect(13, 18, 18, 20, (70, 80, 104)); cv.rect(14, 21, 17, 26, (70, 80, 104)); cv.rect(13, 17, 18, 17, (120, 130, 152)); cv.rect(14, 12, 17, 16, PAL['V'])
    elif kind.startswith('lever'):
        up = kind == 'lever_up'
        cv.rect(10, 12, 21, 22, (46, 52, 66)); cv.rect(11, 13, 20, 21, (70, 80, 104)); cv.ell(14, 15, 17, 18, PAL['g'])
        if up: cv.line([(15, 16), (21, 5)], PAL['V'], 2); cv.ell(19, 2, 24, 7, (176, 48, 63))
        else: cv.line([(15, 16), (21, 27)], PAL['V'], 2); cv.ell(19, 25, 24, 30, (176, 48, 63))
    elif kind.startswith('weight'):  # 鎖と重り（格子扉を上げる仕掛け）
        low = kind == 'weight_down'
        y = 20 if low else 6
        cv.rect(15, 0, 16, y, (120, 130, 152))
        for k in range(0, y, 3): cv.dot(15, k, (60, 66, 84))
        cv.rect(10, y, 21, y + 9, (60, 66, 84)); cv.rect(11, y + 1, 20, y + 8, (90, 100, 124)); cv.rect(11, y + 1, 20, y + 2, (140, 150, 172))
        cv.ell(4, 2, 12, 10, PAL['y']); cv.ell(6, 4, 10, 8, PAL['g'])  # 滑車
    elif kind.startswith('hook'):
        cv.rect(14, 6, 17, 8, (70, 80, 104)); cv.line([(16, 8), (16, 13), (14, 13)], (120, 130, 152))
        if kind == 'hook_key':
            cv.ell(12, 13, 19, 18, PAL['g']); cv.ell(14, 15, 17, 16, (68, 78, 98)); cv.rect(15, 18, 16, 27, PAL['g']); cv.rect(17, 23, 19, 24, PAL['g']); cv.rect(17, 26, 19, 27, PAL['g'])
    return cv.im


def straw(base, seed, full=True):
    r = random.Random(seed); cv = Canvas(T, T); cv.im.alpha_composite(base)
    for y in range(32):
        w = 32 if full else max(0, int(30 - abs(y - 16) * 1.7 - r.random() * 3))
        if w: cv.rect(0, y, w - 1, y, STONE['strawD'])
    for _ in range(140):
        x, y = r.randrange(30), r.randrange(31)
        if not full and x > 30 - abs(y - 16) * 1.7: continue
        c = STONE['straw'] if r.random() < .6 else STONE['strawL']; dd = 1 if r.random() < .5 else -1
        cv.dot(x, y, c); cv.dot(x + 1, y + dd, c); cv.dot(x + 2, y + 2 * dd, c)
    return cv.im


def puddle(base):
    cv = Canvas(T, T); cv.im.alpha_composite(base)
    cv.ell(5, 11, 27, 23, STONE['wat']); cv.rect(10, 14, 15, 14, STONE['watL']); cv.rect(18, 19, 21, 19, STONE['watL'])
    return cv.im


def drain(base):
    cv = Canvas(T, T); cv.im.alpha_composite(base)
    cv.rect(8, 8, 23, 23, (20, 24, 30))
    for x in range(9, 23, 3): cv.rect(x, 8, x, 23, (70, 80, 104))
    return cv.im


def bars(base, kind):
    # 鉄格子の列。gate_closed / gate_open / plain
    cv = Canvas(T, T); cv.im.alpha_composite(base)
    top = 0
    if kind == 'gate_open':
        top = 26  # 上がった格子は上端にだけ見える
        for x in range(3, 30, 5): cv.rect(x, 0, x + 1, 5, (70, 80, 104)); cv.rect(x, 0, x, 5, (120, 130, 152))
        cv.rect(2, 4, 29, 5, (60, 66, 84))
        return cv.im
    for x in range(3, 30, 5):
        cv.rect(x + 1, top, x + 2, 31, (16, 20, 26)); cv.rect(x, top, x + 1, 31, (70, 80, 104)); cv.rect(x, top, x, 31, (120, 130, 152))
    if kind == 'gate_closed':
        cv.rect(2, 2, 29, 3, (60, 66, 84)); cv.rect(2, 28, 29, 29, (60, 66, 84)); cv.rect(13, 14, 18, 19, (40, 44, 56)); cv.dot(15, 16, PAL['g'])
    return cv.im


def door(open_=False):
    cv = Canvas(T, T)
    cv.rect(0, 0, 31, 31, STONE['waD']); cv.rect(4, 2, 27, 31, (24, 16, 12) if open_ else PAL['V'])
    if not open_:
        for x in range(5, 27, 5): cv.rect(x, 3, x + 3, 31, PAL['u']); cv.rect(x, 3, x, 31, PAL['U'])
        cv.rect(4, 10, 27, 12, (70, 80, 104)); cv.rect(4, 23, 27, 25, (70, 80, 104))
        cv.rect(20, 16, 23, 19, PAL['g']); cv.dot(21, 17, (30, 20, 16)); cv.dot(21, 18, (30, 20, 16))  # 鍵穴
    else:
        cv.rect(5, 3, 26, 31, (14, 10, 10))
    cv.rect(2, 0, 3, 31, STONE['waL']); cv.rect(28, 0, 29, 31, STONE['waL'])
    return cv.im


def prop(kind):
    cv = Canvas(T, T)
    if kind == 'barrel':
        cv.ell(6, 4, 25, 12, PAL['U']); cv.rect(6, 8, 25, 28, PAL['u']); cv.ell(6, 24, 25, 31, PAL['u'])
        cv.ell(8, 5, 23, 11, PAL['V']); cv.rect(6, 15, 25, 16, (70, 80, 104)); cv.rect(6, 24, 25, 25, (70, 80, 104))
        for x in (11, 16, 21): cv.rect(x, 12, x, 28, PAL['V'])
        cv.rect(8, 8, 9, 27, PAL['U'])
    elif kind == 'crate':
        cv.rect(4, 8, 27, 29, PAL['u']); cv.rect(4, 8, 27, 11, PAL['U']); cv.line([(5, 12), (26, 28)], PAL['V'], 2); cv.rect(4, 8, 5, 29, PAL['V']); cv.rect(26, 8, 27, 29, PAL['V'])
    elif kind == 'tray':  # 差し入れの盆：パンと水差し
        cv.ell(4, 16, 27, 27, (104, 116, 146)); cv.ell(5, 16, 26, 24, (160, 172, 196))
        cv.ell(8, 17, 16, 22, (196, 140, 70)); cv.ell(9, 17, 14, 19, (226, 180, 100))
        cv.rect(19, 9, 23, 21, (120, 160, 180)); cv.rect(19, 9, 20, 19, (190, 220, 230)); cv.rect(18, 8, 24, 9, (90, 110, 130))
    elif kind == 'gear':  # 床に落ちた歯車
        for k in range(8):
            import math
            a = k * math.pi / 4; x, y = 16 + math.cos(a) * 7, 20 + math.sin(a) * 4
            cv.rect(int(x) - 1, int(y) - 1, int(x), int(y), PAL['g'])
        cv.ell(10, 16, 22, 24, PAL['g']); cv.ell(14, 18, 18, 22, (40, 30, 20)); cv.ell(11, 16, 17, 19, (240, 204, 120))
    return cv.outline(.3).im


def icon(kind):
    cv = Canvas(16, 16)
    if kind == 'gear':
        cv.ell(3, 3, 12, 12, PAL['g']); cv.rect(7, 1, 8, 14, PAL['g']); cv.rect(1, 7, 14, 8, PAL['g'])
        for a, b in ((3, 3), (11, 3), (3, 11), (11, 11)): cv.rect(a, b, a + 1, b + 1, PAL['g'])
        cv.ell(6, 6, 9, 9, (40, 30, 20))
    elif kind == 'key':
        cv.ell(2, 2, 8, 8, PAL['g']); cv.ell(4, 4, 6, 6, (40, 30, 20)); cv.line([(7, 7), (13, 13)], PAL['g'], 2); cv.rect(11, 9, 12, 10, PAL['g']); cv.rect(9, 11, 10, 12, PAL['g'])
    return cv.outline(.3).im

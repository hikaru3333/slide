# 見習いの少女・からくりの番兵・ブリキの鳥（Elona/Elin風）
from px import Canvas

GW, GH = 32, 48


def legs(cv, step, side=False):
    lo = [0, -1, 1][step]
    if side:  # 横向き：前後に開く
        a, b = [(0, 0), (-2, 2), (2, -2)][step]
        cv.rect(14 + a, 37, 16 + a, 43, 'k'); cv.rect(16 + b, 37, 18 + b, 43, 'k')
        cv.rect(14 + a, 43, 17 + a, 45, 'b'); cv.rect(16 + b, 43, 19 + b, 45, 'b')
        cv.rect(14 + a, 45, 17 + a, 45, 'B'); cv.rect(16 + b, 45, 19 + b, 45, 'B')
        return
    cv.rect(12, 37, 14, 43 + lo, 'k'); cv.rect(17, 37, 19, 43 - lo, 'k')
    cv.rect(11, 43 + lo, 14, 45 + lo, 'b'); cv.rect(17, 43 - lo, 20, 45 - lo, 'b')
    cv.rect(11, 45 + lo, 14, 45 + lo, 'B'); cv.rect(17, 45 - lo, 20, 45 - lo, 'B')


def girl(direction, step=0, bird=True):
    cv = Canvas(GW, GH)
    sway = [0, 1, -1][step]
    if direction == 'down':
        cv.poly([(10, 19), (22, 19), (25 + sway, 39), (23, 40), (20, 39), (16, 40), (12, 39), (9, 40), (7 + sway, 39)], 'c')
        cv.poly([(19, 19), (22, 19), (25 + sway, 39), (23, 40), (20, 39)], 'C')
        legs(cv, step)
        cv.poly([(12, 21), (20, 21), (23, 37), (9, 37)], 'a'); cv.poly([(19, 21), (20, 21), (23, 37), (21, 37)], 'A'); cv.rect(9, 37, 23, 37, 'A')
        cv.poly([(13, 24), (19, 24), (20, 35), (12, 35)], 'w'); cv.poly([(18, 24), (19, 24), (20, 35), (19, 35)], 'W')
        cv.rect(14, 28, 17, 30, 'W'); cv.dot(15, 27, 't'); cv.dot(15, 26, 'T')
        cv.line([(21, 20), (11, 30)], 'N'); cv.rect(6, 29, 10, 33, 'n'); cv.rect(6, 29, 10, 30, 'N'); cv.dot(8, 31, 'g')
        cv.poly([(10, 20), (12, 20), (11, 29), (9, 29)], 'v'); cv.rect(9, 28, 11, 28, 'W'); cv.rect(9, 29, 10, 30, 's')
        cv.poly([(20, 20), (22, 20), (23, 29), (21, 29)], 'v'); cv.rect(21, 28, 23, 28, 'W'); cv.rect(22, 29, 23, 30, 's')
        cv.poly([(8, 15), (24, 15), (26, 21), (21, 23), (16, 24), (11, 23), (6, 21)], 'c')
        cv.poly([(20, 15), (24, 15), (26, 21), (21, 23)], 'C'); cv.poly([(8, 16), (10, 16), (8, 21), (7, 21)], 'd')
        for n, yy in enumerate(range(15, 22)): cv.dot(21 + (yy > 18), yy, 'h' if n % 2 else 'H')
        cv.dot(22, 22, 'g')
        cv.ell(8, 2, 24, 18, 'c'); cv.poly([(19, 3), (24, 8), (24, 15), (21, 18)], 'C'); cv.poly([(10, 5), (12, 3), (11, 9), (9, 12)], 'd')
        cv.ell(11, 7, 21, 18, 'x'); cv.ell(12, 8, 20, 18, 'z'); cv.ell(12, 10, 20, 18, 's'); cv.rect(12, 8, 20, 12, 'z')
        for xx in range(12, 21):
            cv.dot(xx, 12, 'h')
            if xx in (12, 14, 15, 17, 19, 20): cv.dot(xx, 13, 'h')
        for xx in (13, 16, 18): cv.dot(xx, 12, 'H')
        cv.dot(12, 14, 'h'); cv.dot(20, 14, 'h'); cv.dot(12, 15, 'h'); cv.dot(20, 15, 'h')
        cv.dot(15, 16, 'm'); cv.dot(16, 16, 'm'); cv.dot(19, 15, 'S')
        cv.line([(10, 6), (22, 6)], 'y'); cv.ell(11, 3, 14, 6, 'g'); cv.ell(18, 3, 21, 6, 'g')
        for xx, yy in ((12, 4), (13, 4), (12, 5), (19, 4), (20, 4), (19, 5)): cv.dot(xx, yy, 'G')
        cv.dot(12, 4, 'w'); cv.dot(19, 4, 'w'); cv.rect(15, 5, 17, 5, 'y')
        for xx, yy in ((16, 18), (15, 19), (17, 19), (16, 20)): cv.dot(xx, yy, 'g')
        cv.dot(16, 19, 'x')
    elif direction == 'up':
        legs(cv, step)
        cv.poly([(12, 21), (20, 21), (23, 37), (9, 37)], 'A')
        cv.poly([(9, 16), (23, 16), (25 + sway, 38), (23, 39), (20, 38), (16, 39), (12, 38), (9, 39), (7 + sway, 38)], 'c')
        cv.poly([(19, 16), (23, 16), (25 + sway, 38), (23, 39), (20, 38)], 'C')
        cv.line([(13, 24), (12, 37)], 'C'); cv.line([(18, 24), (19, 37)], 'C')
        cv.rect(8, 22, 9, 28, 'v'); cv.rect(23, 22, 24, 28, 'v')
        cv.line([(11, 18), (22, 29)], 'N'); cv.rect(21, 28, 25, 32, 'n'); cv.rect(21, 28, 25, 29, 'N')
        cv.poly([(8, 15), (24, 15), (26, 21), (21, 23), (16, 24), (11, 23), (6, 21)], 'c')
        cv.poly([(20, 15), (24, 15), (26, 21), (21, 23)], 'C'); cv.poly([(8, 16), (10, 16), (8, 21), (7, 21)], 'd')
        cv.ell(8, 2, 24, 18, 'c'); cv.poly([(19, 3), (24, 8), (24, 15), (21, 18)], 'C'); cv.poly([(10, 5), (12, 3), (11, 9), (9, 12)], 'd')
        cv.line([(16, 3), (16, 17)], 'C')
        cv.line([(8, 7), (24, 7)], 'y'); cv.rect(15, 6, 17, 8, 'g'); cv.dot(16, 7, 'y')
        for n, yy in enumerate(range(15, 21)): cv.dot(10 - (yy > 18), yy, 'h' if n % 2 else 'H')
    else:  # right（左は反転）
        cv.poly([(9, 18), (18, 18), (20, 39), (16, 40), (12, 39), (8, 40), (5 + sway, 38)], 'c')
        cv.poly([(9, 18), (12, 18), (9, 39), (8, 40), (5 + sway, 38)], 'C')
        legs(cv, step, side=True)
        cv.poly([(12, 21), (19, 21), (21, 37), (11, 37)], 'a'); cv.poly([(12, 21), (14, 21), (12, 37), (11, 37)], 'A')
        cv.poly([(18, 24), (20, 24), (21, 35), (19, 35)], 'w')
        cv.rect(9, 29, 12, 33, 'n'); cv.rect(9, 29, 12, 30, 'N')
        arm = [(15, 20), (17, 20), (16 + sway, 29), (14 + sway, 29)]
        cv.poly(arm, 'v'); cv.rect(14 + sway, 29, 15 + sway, 30, 's')
        cv.poly([(9, 15), (21, 15), (23, 21), (16, 23), (10, 22), (7, 20)], 'c'); cv.poly([(9, 15), (12, 15), (10, 22), (7, 20)], 'C')
        cv.ell(8, 2, 23, 18, 'c'); cv.poly([(8, 6), (5, 11), (8, 15)], 'C'); cv.poly([(9, 5), (11, 3), (10, 10), (9, 12)], 'C')
        cv.poly([(15, 3), (20, 4), (17, 8)], 'd')
        cv.ell(16, 7, 24, 18, 'x'); cv.ell(17, 8, 24, 18, 'z'); cv.ell(18, 10, 24, 18, 's'); cv.rect(17, 8, 24, 12, 'z')
        for xx in range(17, 24):
            cv.dot(xx, 12, 'h')
            if xx in (17, 19, 20, 22): cv.dot(xx, 13, 'h')
        cv.dot(24, 14, 's'); cv.dot(23, 16, 'm'); cv.dot(17, 14, 'h'); cv.dot(17, 15, 'h')
        cv.line([(9, 6), (21, 6)], 'y'); cv.ell(18, 3, 21, 6, 'g'); cv.dot(19, 4, 'G'); cv.dot(20, 4, 'G'); cv.dot(19, 5, 'G'); cv.dot(19, 4, 'w')
        for n, yy in enumerate(range(15, 21)): cv.dot(19, yy, 'h' if n % 2 else 'H')
        cv.dot(19, 21, 'g')
    return cv.outline().im


# ---- からくりの番兵（32×56）：鉄の鎧、陶器の仮面、片頬の紅、胸に師匠の紋章、手にランタン ----
NW, NH = 32, 56


def guard(direction, step=0, slump=False):
    cv = Canvas(NW, NH)
    lo = [0, -1, 1][step]
    hd = 3 if slump else 0  # 止まると首が垂れる
    if direction in ('down', 'up'):
        cv.rect(11, 40, 14, 51 + lo, 'i'); cv.rect(17, 40, 20, 51 - lo, 'i')
        cv.rect(11, 40, 12, 51 + lo, 'I'); cv.rect(17, 40, 18, 51 - lo, 'I')
        cv.rect(10, 51 + lo, 14, 53 + lo, 'q'); cv.rect(17, 51 - lo, 21, 53 - lo, 'q')
        cv.poly([(9, 34), (22, 34), (23, 42), (8, 42)], 'i'); cv.rect(9, 34, 22, 35, 'y')
        for xx in range(10, 22, 3): cv.line([(xx, 36), (xx, 41)], 'q')
        cv.poly([(9, 20), (22, 20), (23, 34), (8, 34)], 'I'); cv.poly([(18, 20), (22, 20), (23, 34), (19, 34)], 'i')
        if direction == 'down':
            cv.ell(13, 24, 18, 29, 'g'); cv.rect(15, 23, 16, 30, 'g'); cv.rect(12, 26, 19, 27, 'g'); cv.ell(14, 25, 17, 28, 'y')
        else:
            cv.rect(14, 16, 17, 24, 'g'); cv.ell(12, 13, 19, 17, 'g'); cv.ell(14, 14, 17, 16, 'y')  # 背中のゼンマイ鍵
            cv.line([(15, 22), (15, 33)], 'i')
        cv.ell(5, 19, 11, 25, 'j'); cv.ell(20, 19, 26, 25, 'I')
        cv.rect(6, 24, 9, 34, 'I'); cv.rect(22, 24, 25, 34 + (2 if slump else 0), 'i')
        cv.rect(6, 34, 9, 36, 'P'); cv.rect(22, 34 + (2 if slump else 0), 25, 36 + (2 if slump else 0), 'P')
        cv.ell(9, 4 + hd, 22, 19 + hd, 'I'); cv.ell(10, 5 + hd, 17, 12 + hd, 'j')
        cv.rect(14, 1 + hd, 17, 5 + hd, 'g'); cv.rect(15, 0 + hd, 16, 1 + hd, 'y')
        if direction == 'down':
            cv.ell(11, 9 + hd, 20, 19 + hd, 'p'); cv.poly([(17, 10 + hd), (20, 12 + hd), (19, 18 + hd), (17, 18 + hd)], 'P')
            cv.rect(12, 13 + hd, 14, 13 + hd, 'z'); cv.rect(17, 13 + hd, 19, 13 + hd, 'z')
            cv.dot(18, 15 + hd, 'r'); cv.dot(18, 16 + hd, 'r'); cv.rect(15, 17 + hd, 16, 17 + hd, 'P')
        else:
            cv.line([(15, 6 + hd), (15, 18 + hd)], 'i')
    else:  # right
        a, b = [(0, 0), (-2, 2), (2, -2)][step]
        cv.rect(13 + a, 40, 16 + a, 51, 'i'); cv.rect(15 + b, 40, 18 + b, 51, 'I')
        cv.rect(13 + a, 51, 18 + a, 53, 'q'); cv.rect(15 + b, 51, 20 + b, 53, 'q')
        cv.poly([(10, 34), (21, 34), (22, 42), (10, 42)], 'i'); cv.rect(10, 34, 21, 35, 'y')
        cv.poly([(10, 20), (20, 20), (21, 34), (10, 34)], 'I'); cv.poly([(10, 20), (13, 20), (12, 34), (10, 34)], 'i')
        cv.rect(5, 22, 9, 26, 'g'); cv.rect(3, 20, 6, 28, 'g'); cv.dot(4, 24, 'y')  # 背中のゼンマイ鍵
        cv.ell(12, 19, 19, 25, 'j'); cv.rect(14, 24, 17, 31, 'I')
        cv.rect(17, 30, 22, 32 + (2 if slump else 0), 'I'); cv.rect(21, 30, 23, 33 + (2 if slump else 0), 'P')
        cv.ell(10, 4 + hd, 22, 19 + hd, 'I'); cv.ell(11, 5 + hd, 17, 11 + hd, 'j')
        cv.rect(13, 1 + hd, 16, 5 + hd, 'g'); cv.rect(14, 0 + hd, 15, 1 + hd, 'y')
        cv.poly([(17, 9 + hd), (22, 10 + hd), (22, 18 + hd), (17, 18 + hd)], 'p')
        cv.rect(19, 13 + hd, 21, 13 + hd, 'z'); cv.dot(20, 15 + hd, 'r'); cv.dot(20, 16 + hd, 'r')
    return cv.outline().im


def lantern(lit=True):
    cv = Canvas(10, 14)
    cv.rect(4, 0, 5, 1, 'q'); cv.rect(2, 2, 7, 3, 'q'); cv.rect(2, 11, 7, 12, 'q')
    cv.rect(2, 4, 7, 10, 'l' if lit else 'Q'); cv.rect(4, 5, 5, 9, 'L' if lit else 'q')
    cv.line([(2, 4), (2, 10)], 'q'); cv.line([(7, 4), (7, 10)], 'q')
    return cv.outline().im


# ---- ブリキの鳥（16×16）----
def bird(kind):
    cv = Canvas(16, 16)
    if kind == 'broken':  # 横倒し、ゼンマイが外れている
        cv.ell(3, 9, 11, 13, 'g'); cv.ell(10, 9, 13, 12, 'g'); cv.dot(14, 11, 'o'); cv.dot(11, 10, 'z')
        cv.poly([(2, 8), (6, 6), (7, 9)], 't'); cv.dot(4, 13, 'y'); cv.dot(7, 13, 'y')
        return cv.outline().im
    cv.ell(3, 7, 10, 12, 'g'); cv.ell(4, 7, 8, 9, (236, 200, 120))
    cv.ell(9, 4, 13, 8, 'g'); cv.dot(12, 5, 'z'); cv.dot(14, 6, 'o'); cv.dot(13, 6, 'o')
    cv.poly([(1, 10), (4, 9), (4, 11)], 'y')
    cv.rect(6, 4, 6, 6, 'y'); cv.rect(5, 3, 7, 3, 'y')  # 背中のゼンマイ
    if kind == 'up':
        cv.poly([(4, 8), (7, 8), (5, 2), (2, 3)], 't'); cv.line([(4, 7), (3, 4)], 'T')
    elif kind == 'down':
        cv.poly([(4, 9), (8, 9), (6, 14), (3, 13)], 't'); cv.line([(5, 10), (5, 12)], 'T')
    else:
        cv.poly([(4, 8), (8, 9), (6, 11), (3, 10)], 't')
        cv.dot(6, 13, 'y'); cv.dot(8, 13, 'y')
    return cv.outline().im

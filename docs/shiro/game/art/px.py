# ドット絵の共通道具：図形をアンチエイリアスなしで置き、色付きの輪郭をつける
from PIL import Image, ImageDraw

PAL = dict(
    # 少女
    c=(192, 57, 59), C=(140, 34, 50), d=(226, 92, 78), x=(94, 21, 36), z=(40, 20, 26),
    s=(240, 200, 164), S=(211, 156, 124), m=(176, 96, 90),
    h=(90, 56, 38), H=(122, 80, 52),
    g=(212, 162, 76), G=(124, 196, 207), y=(138, 100, 40), o=(226, 134, 60),
    w=(239, 230, 210), W=(201, 188, 159), v=(222, 214, 196),
    a=(61, 124, 134), A=(42, 89, 96),
    k=(58, 48, 64), b=(107, 64, 38), B=(74, 42, 24),
    n=(138, 90, 52), N=(94, 58, 32),
    t=(186, 194, 212), T=(120, 130, 152),
    # 番兵
    i=(70, 80, 104), I=(104, 116, 146), j=(160, 172, 196), p=(236, 231, 218), P=(184, 176, 160), r=(196, 64, 64),
    l=(255, 226, 154), L=(255, 160, 70),
    # 石・木
    q=(46, 54, 70), Q=(70, 80, 100), e=(96, 108, 130), f=(32, 38, 50),
    u=(92, 60, 36), U=(124, 84, 50), V=(64, 40, 24),
)


class Canvas:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def col(self, k):
        return (PAL[k] if isinstance(k, str) else k) + (255,)

    def poly(self, pts, k): self.d.polygon(pts, fill=self.col(k))
    def rect(self, x0, y0, x1, y1, k): self.d.rectangle([x0, y0, x1, y1], fill=self.col(k))
    def ell(self, x0, y0, x1, y1, k): self.d.ellipse([x0, y0, x1, y1], fill=self.col(k))
    def line(self, pts, k, w=1): self.d.line(pts, fill=self.col(k), width=w)
    def dot(self, x, y, k):
        if 0 <= x < self.w and 0 <= y < self.h: self.d.point((x, y), fill=self.col(k))

    def outline(self, dark=.3):
        src = self.im.copy(); sp = src.load(); op = self.im.load()
        for yy in range(self.h):
            for xx in range(self.w):
                if sp[xx, yy][3]: continue
                nb = [sp[xx + dx, yy + dy] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                      if 0 <= xx + dx < self.w and 0 <= yy + dy < self.h and sp[xx + dx, yy + dy][3]]
                if nb:
                    r, g, b, _ = nb[0]
                    op[xx, yy] = (int(r * dark + 14), int(g * (dark - .04) + 8), int(b * dark + 14), 255)
        return self

    def flip(self):
        self.im = self.im.transpose(Image.FLIP_LEFT_RIGHT); return self


def sheet(frames, cols):
    w, h = frames[0].size
    rows = (len(frames) + cols - 1) // cols
    out = Image.new('RGBA', (w * cols, h * rows), (0, 0, 0, 0))
    for n, f in enumerate(frames):
        out.alpha_composite(f, ((n % cols) * w, (n // cols) * h))
    return out

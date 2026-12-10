# Grafiken für die Kids-Meet-Sports-Mappe (Fußballcamp, verspielt, Logofarben)
import math
from PIL import Image, ImageDraw

RED, BLUE, ORANGE, GREEN = (0xCF, 0x38, 0x32), (0x66, 0x94, 0xCC), (0xE5, 0x81, 0x3F), (0x77, 0xB7, 0x59)
GREEN_L = (0x8A, 0xC4, 0x6E)
WHITE = (255, 255, 255)

# 1) Logo: auf Weiß, auf Inhalt beschnitten (+Rand), Proportionen unverändert
src = Image.open('src.png').convert('RGBA')
bg = Image.new('RGBA', src.size, (255, 255, 255, 255)); bg.alpha_composite(src)
rgb = bg.convert('RGB')
mask = Image.eval(rgb.convert('L'), lambda v: 255 if v < 245 else 0)
x0, y0, x1, y1 = mask.getbbox()
p = 4
rgb.crop((max(0, x0 - p), max(0, y0 - p), min(rgb.width, x1 + p), min(rgb.height, y1 + p))).save('logo.png')
print('logo', Image.open('logo.png').size)

# 2) Spielfeld 21 × 8,4 cm (randabfallend), Taktiktafel-Look
S = 2                                  # Supersampling
W, H = 2480 * S, 992 * S
im = Image.new('RGB', (W, H), GREEN)
d = ImageDraw.Draw(im)
n = 14
for i in range(n):
    if i % 2: d.rectangle([i * W // n, 0, (i + 1) * W // n, H], fill=GREEN_L)
lw = 7 * S
it, isd = 46 * S, 70 * S             # Innenabstand Linien
d.rectangle([isd, it, W - isd, H - it], outline=WHITE, width=lw)
cx, cy = W // 2, H // 2
d.line([cx, it, cx, H - it], fill=WHITE, width=lw)
r = 437 * S                            # Mittelkreis (Foto sitzt darin)
d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=WHITE, width=lw)
for side in (0, 1):
    sx = isd if side == 0 else W - isd
    dirn = 1 if side == 0 else -1
    pb_d, pb_h = 330 * S, 620 * S
    gb_d, gb_h = 115 * S, 290 * S
    d.rectangle(sorted([sx, sx + dirn * pb_d]) and [min(sx, sx + dirn * pb_d), cy - pb_h // 2, max(sx, sx + dirn * pb_d), cy + pb_h // 2], outline=WHITE, width=lw)
    d.rectangle([min(sx, sx + dirn * gb_d), cy - gb_h // 2, max(sx, sx + dirn * gb_d), cy + gb_h // 2], outline=WHITE, width=lw)
    spot = sx + dirn * 225 * S
    d.ellipse([spot - 9 * S, cy - 9 * S, spot + 9 * S, cy + 9 * S], fill=WHITE)
    # Strafraumbogen
    ar = 180 * S
    if side == 0:
        d.arc([spot - ar, cy - ar, spot + ar, cy + ar], -53, 53, fill=WHITE, width=lw)
    else:
        d.arc([spot - ar, cy - ar, spot + ar, cy + ar], 127, 233, fill=WHITE, width=lw)
    # Tor (Netz) am Rand
    gx0, gx1 = (sx - 50 * S, sx) if side == 0 else (sx, sx + 50 * S)
    d.rectangle([gx0, cy - 95 * S, gx1, cy + 95 * S], outline=WHITE, width=5 * S)
    for k in range(1, 9):
        y = cy - 95 * S + k * 190 * S // 9
        d.line([gx0, y, gx1, y], fill=(255, 255, 255), width=2 * S)
d.ellipse([cx - 9 * S, cy - 9 * S, cx + 9 * S, cy + 9 * S], fill=WHITE)

def ball(draw, x, y, rr, main=WHITE, patch=(40, 40, 40), outline=(40, 40, 40)):
    # klassischer Ball: Mittelfünfeck + 5 angeschnittene Randfünfecke, sauber im Kreis beschnitten
    img = draw._image
    size = int(rr * 2 + 4)
    lay = Image.new('RGBA', (size, size), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
    c = size / 2
    ld.ellipse([c - rr, c - rr, c + rr, c + rr], fill=main)
    def pent(px, py, pr, rot):
        return [(px + pr * math.cos(math.radians(rot + 72 * k)), py + pr * math.sin(math.radians(rot + 72 * k))) for k in range(5)]
    pr = rr * 0.36
    ld.polygon(pent(c, c, pr, -90), fill=patch)
    lw = max(2, int(rr / 16))
    for k in range(5):
        a = math.radians(-90 + 72 * k)
        vx, vy = c + pr * math.cos(a), c + pr * math.sin(a)
        ox, oy = c + rr * 1.02 * math.cos(a), c + rr * 1.02 * math.sin(a)
        ld.line([vx, vy, ox, oy], fill=patch, width=lw)
        a2 = -90 + 72 * k + 36
        ex, ey = c + rr * 1.08 * math.cos(math.radians(a2)), c + rr * 1.08 * math.sin(math.radians(a2))
        ld.polygon(pent(ex, ey, rr * 0.34, a2), fill=patch)
    m = Image.new('L', (size, size), 0); ImageDraw.Draw(m).ellipse([c - rr, c - rr, c + rr, c + rr], fill=255)
    lay.putalpha(Image.composite(lay.getchannel('A'), m, m).point(lambda v: v))
    lay.putalpha(Image.fromarray(__import__('numpy').minimum(__import__('numpy').array(lay.getchannel('A')), __import__('numpy').array(m))) if False else m)
    ld2 = ImageDraw.Draw(lay)
    ld2.ellipse([c - rr, c - rr, c + rr, c + rr], outline=outline, width=max(2, int(rr / 9)))
    if img.mode == 'RGBA':
        img.alpha_composite(lay, (int(x - c), int(y - c)))
    else:
        img.paste(lay, (int(x - c), int(y - c)), lay)

def dashed_curve(draw, pts, col, w, dash=34, gapl=22):
    # quadratische Bézierkurve, gestrichelt
    (x0, y0), (x1, y1), (x2, y2) = pts
    seg = []
    N = 600
    for i in range(N + 1):
        t = i / N
        seg.append(((1 - t) ** 2 * x0 + 2 * (1 - t) * t * x1 + t * t * x2, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * y1 + t * t * y2))
    acc, on, last = 0, True, seg[0]
    for pnt in seg[1:]:
        L = math.dist(last, pnt)
        if on: draw.line([last, pnt], fill=col, width=w)
        acc += L
        if acc > (dash if on else gapl):
            acc, on = 0, not on
        last = pnt
    return seg

def arrowhead(draw, a, b, col, size):
    ang = math.atan2(b[1] - a[1], b[0] - a[0])
    p1 = (b[0] - size * math.cos(ang - 0.45), b[1] - size * math.sin(ang - 0.45))
    p2 = (b[0] - size * math.cos(ang + 0.45), b[1] - size * math.sin(ang + 0.45))
    draw.polygon([b, p1, p2], fill=col)

# Taktik: Kreise (blau) und Kreuze (rot), Passwege orange
def o_mark(x, y, col=BLUE):
    rr = 30 * S
    d.ellipse([x - rr, y - rr, x + rr, y + rr], outline=col, width=11 * S)
def x_mark(x, y, col=RED):
    rr = 26 * S
    d.line([x - rr, y - rr, x + rr, y + rr], fill=col, width=12 * S)
    d.line([x - rr, y + rr, x + rr, y - rr], fill=col, width=12 * S)

# linke Hälfte
seg = dashed_curve(d, [(470 * S, 700 * S), (640 * S, 860 * S), (cx - r - 40 * S, 610 * S)], ORANGE, 10 * S)
arrowhead(d, seg[-12], seg[-1], ORANGE, 40 * S)
seg = dashed_curve(d, [(300 * S, 300 * S), (520 * S, 150 * S), (690 * S, 330 * S)], ORANGE, 10 * S)
arrowhead(d, seg[-12], seg[-1], ORANGE, 40 * S)
o_mark(300 * S, 300 * S); o_mark(690 * S, 360 * S); o_mark(470 * S, 700 * S)
x_mark(560 * S, 520 * S)
ball(d, 420 * S, 735 * S, 34 * S)
# rechte Hälfte: Slalom-Hütchen + Ball
for k, (hx, hy) in enumerate([(1640, 300), (1760, 420), (1880, 300), (2000, 420)]):
    hx, hy = hx * S, hy * S
    d.polygon([(hx, hy - 38 * S), (hx - 26 * S, hy + 20 * S), (hx + 26 * S, hy + 20 * S)], fill=ORANGE)
    d.rectangle([hx - 34 * S, hy + 16 * S, hx + 34 * S, hy + 26 * S], fill=ORANGE)
    d.rectangle([hx - 13 * S, hy - 8 * S, hx + 13 * S, hy + 2 * S], fill=WHITE)
seg = dashed_curve(d, [(2120 * S, 680 * S), (1900 * S, 820 * S), (cx + r + 50 * S, 640 * S)], ORANGE, 10 * S)
arrowhead(d, seg[-12], seg[-1], ORANGE, 40 * S)
x_mark(2120 * S, 640 * S); x_mark(1780 * S, 620 * S, BLUE)
o_mark(1980 * S, 760 * S, RED)
ball(d, 2200 * S, 735 * S, 34 * S)
im = im.resize((W // S, H // S), Image.LANCZOS)
im.save('pitch.png')

# 3) Bälle in Logofarben (Rubrik-Icons) und Mini-Ball (Fußzeile)
for name, col in [('red', RED), ('blue', BLUE), ('orange', ORANGE), ('green', GREEN)]:
    b = Image.new('RGBA', (240, 240), (0, 0, 0, 0)); bd = ImageDraw.Draw(b)
    ball(bd, 120, 120, 110, main=WHITE, patch=col, outline=col)
    b.resize((120, 120), Image.LANCZOS).save(f'ball_{name}.png')

# 4) Vierfarbiger Streifen (randabfallend, 21 × 0,35 cm)
st = Image.new('RGB', (2480, 41), WHITE); sd = ImageDraw.Draw(st)
cols = [RED, BLUE, ORANGE, GREEN]
for i in range(4):
    sd.rectangle([i * 620, 0, (i + 1) * 620, 41], fill=cols[i])
st.save('strip4.png')

# 5) Rasen-Kante für den unteren Rand des Deckblatts (21 × 1,2 cm): Grashalme
g = Image.new('RGBA', (2480 * 2, 142 * 2), (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
gd.rectangle([0, 160, 4960, 284], fill=GREEN)
import random
random.seed(7)
x = 0
while x < 4960:
    h = random.randint(50, 150); w = random.randint(14, 26)
    col = GREEN if random.random() < 0.6 else GREEN_L
    gd.polygon([(x, 170), (x + w // 2 + random.randint(-12, 12), 170 - h), (x + w, 170)], fill=col)
    x += random.randint(10, 20)
g = g.resize((2480, 142), Image.LANCZOS)
g.save('grass.png')
print('ok')

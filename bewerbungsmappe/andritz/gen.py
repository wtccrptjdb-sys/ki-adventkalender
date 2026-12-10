# Eigenes Titelbild im Stil der ANDRITZ-Website: Luftbild eines Walds mit geschwungener Straße
# (prozedural gezeichnet, kein Foto der Website), 21 × 12,5 cm bei 300 dpi
import math, random
from PIL import Image, ImageDraw, ImageFilter, ImageChops

random.seed(42)
W, H = 2480, 1476
# ---------- Wald ----------
base = Image.new('RGB', (W, H), (16, 34, 16))
shadow = Image.new('L', (W, H), 0)
crowns = Image.new('RGBA', (W, H), (0, 0, 0, 0))
greens = [(30, 62, 26), (38, 74, 30), (46, 86, 34), (58, 98, 38), (70, 110, 44), (84, 124, 52), (52, 92, 40), (96, 132, 58)]
sd = ImageDraw.Draw(shadow)

def crown_sprite(r, col):
    s = int(r * 2 + 4)
    im = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = s / 2
    # mehrere Blattbüschel je Krone
    for k in range(9):
        a = random.uniform(0, 2 * math.pi); dist = random.uniform(0, r * 0.45)
        rr = r * random.uniform(0.45, 0.7)
        x, y = c + dist * math.cos(a), c + dist * math.sin(a)
        f = random.uniform(0.85, 1.15)
        cc = tuple(max(0, min(255, int(v * f))) for v in col)
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=cc + (255,))
    # Licht von oben links
    hl = Image.new('RGBA', (s, s), (0, 0, 0, 0)); hd = ImageDraw.Draw(hl)
    hr = r * 0.55
    hd.ellipse([c - r * 0.35 - hr, c - r * 0.4 - hr, c - r * 0.35 + hr, c - r * 0.4 + hr], fill=(190, 220, 120, 70))
    hl = hl.filter(ImageFilter.GaussianBlur(r * 0.25))
    a_mask = im.getchannel('A')
    hl.putalpha(ImageChops.multiply(hl.getchannel('A'), a_mask))
    im.alpha_composite(hl)
    return im

positions = []
for i in range(5200):
    x, y = random.uniform(-40, W + 40), random.uniform(-40, H + 40)
    r = random.choice([random.uniform(14, 26), random.uniform(20, 40), random.uniform(30, 55)])
    positions.append((y, x, r))
positions.sort()
for y, x, r in positions:
    sd.ellipse([x - r + r * 0.35, y - r + r * 0.45, x + r + r * 0.35, y + r + r * 0.45], fill=200)
shadow = shadow.filter(ImageFilter.GaussianBlur(10))
base = Image.composite(Image.new('RGB', (W, H), (6, 14, 6)), base, shadow)
for y, x, r in positions:
    sp = crown_sprite(r, random.choice(greens))
    crowns.alpha_composite(sp, (int(x - sp.width / 2), int(y - sp.height / 2))) if 0 <= int(x - sp.width / 2) < W and 0 <= int(y - sp.height / 2) < H else None
    if not (0 <= int(x - sp.width / 2) < W and 0 <= int(y - sp.height / 2) < H):
        tmp = Image.new('RGBA', (W + 400, H + 400), (0, 0, 0, 0))
        tmp.alpha_composite(sp, (int(x - sp.width / 2) + 200, int(y - sp.height / 2) + 200))
        crowns.alpha_composite(tmp.crop((200, 200, 200 + W, 200 + H)))
img = base.convert('RGBA'); img.alpha_composite(crowns)
img = img.convert('RGB')

# ---------- Straße (Viadukt), S-Kurve von unten Mitte nach oben rechts ----------
def bez(p, t):
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = p
    u = 1 - t
    return (u**3 * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t**3 * x3,
            u**3 * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t**3 * y3)
P = [(900, H + 120), (1500, 1050), (1900, 900), (2250, -120)]
pts = [bez(P, i / 900) for i in range(901)]
def offset(pts, d):
    out = []
    for i in range(len(pts)):
        a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]
        dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy) or 1
        nx, ny = -dy / L, dx / L
        out.append((pts[i][0] + nx * d, pts[i][1] + ny * d))
    return out
# Schatten des Viadukts
sh = Image.new('L', (W, H), 0); shd = ImageDraw.Draw(sh)
_s = [(x + 60, y + 40) for x, y in pts]; shd.polygon(offset(_s, -60) + offset(_s, 60)[::-1], fill=170)
sh = sh.filter(ImageFilter.GaussianBlur(22))
img = Image.composite(Image.new('RGB', (W, H), (4, 10, 4)), img, sh)
road = ImageDraw.Draw(img)
road.polygon(offset(pts, -52) + offset(pts, 52)[::-1], fill=(150, 156, 158))   # Fahrbahnplatte
road.line(offset(pts, -50), fill=(214, 218, 220), width=6, joint='curve')              # Brüstung
road.line(offset(pts, 50), fill=(214, 218, 220), width=6, joint='curve')
road.line(offset(pts, 0), fill=(196, 200, 202), width=5, joint='curve')                # Mitteltrenner
for side in (-25, 25):                                                   # Leitlinien
    lane = offset(pts, side)
    for i in range(0, len(lane) - 6, 14):
        road.line([lane[i], lane[i + 6]], fill=(236, 238, 240), width=3)
# zwei Autos
for t, col in [(0.42, (200, 40, 40)), (0.63, (230, 230, 230))]:
    x, y = bez(P, t); road.ellipse([x - 7, y - 11, x + 7, y + 11], fill=col)

# ---------- Look: leicht weich, links dunkler (Lesbarkeit), Vignette ----------
img = img.filter(ImageFilter.GaussianBlur(0.8))
grad = Image.new('L', (W, H), 0); gd = ImageDraw.Draw(grad)
for x in range(W):
    gd.line([x, 0, x, H], fill=int(150 * max(0, 1 - x / (W * 0.62)) ** 1.3))
img = Image.composite(Image.new('RGB', (W, H), (8, 18, 20)), img, grad)
vg = Image.new('L', (W, H), 0); vd = ImageDraw.Draw(vg)
for y in range(H):
    vd.line([0, y, W, y], fill=int(110 * (max(0, (y - H * 0.65) / (H * 0.35))) ** 1.5))
img = Image.composite(Image.new('RGB', (W, H), (10, 20, 30)), img, vg)
img.save('hero.jpg', quality=88)

# Logo: auf Inhalt beschnitten (+Rand), auf Weiß
src = Image.open('logo_src.png').convert('RGBA')
bg = Image.new('RGBA', src.size, (255, 255, 255, 255)); bg.alpha_composite(src)
rgb = bg.convert('RGB'); m = Image.eval(rgb.convert('L'), lambda v: 255 if v < 240 else 0)
x0, y0, x1, y1 = m.getbbox()
rgb.crop((max(0, x0 - 3), max(0, y0 - 3), min(rgb.width, x1 + 3), min(rgb.height, y1 + 3))).save('logo.png')
print(Image.open('logo.png').size)

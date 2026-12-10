# Version 2: dezentes Wabenmuster (Ballnetz/Ballnähte) als ruhiges Hintergrundband hinter dem Foto
import math
from PIL import Image, ImageDraw
S = 2
W, H = 2480 * S, 898 * S            # 21 × 7,6 cm
BG, LN = (0xF2, 0xF5, 0xFA), (0xD9, 0xE3, 0xF1)
im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
R = 74 * S                           # Wabenradius
w = math.sqrt(3) * R
for row in range(-1, int(H / (1.5 * R)) + 2):
    for col in range(-1, int(W / w) + 2):
        cx = col * w + (w / 2 if row % 2 else 0); cy = row * 1.5 * R
        pts = [(cx + R * math.cos(math.radians(60 * k - 30)), cy + R * math.sin(math.radians(60 * k - 30))) for k in range(6)]
        d.polygon(pts, outline=LN, width=3 * S)
im = im.resize((W // S, H // S), Image.LANCZOS)
# zum Rand hin weich ausblenden (links/rechts)
bgimg = Image.new('RGB', im.size, BG)
mask = Image.new('L', im.size, 0); md = ImageDraw.Draw(mask)
for x in range(im.width):
    t = min(x, im.width - 1 - x) / 520
    md.line([x, 0, x, im.height], fill=int(255 * min(1, t)))
Image.composite(im, bgimg, mask).save('netz.png')
print('ok')

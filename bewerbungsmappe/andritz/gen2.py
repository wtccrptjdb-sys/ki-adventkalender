# Titelbild Version 2 – realistischer: Kronendach aus Höhenkarte mit Licht/Schatten und Blattstruktur,
# Straße als Viadukt mit Asphaltkorn, Betonleitwänden, Markierungen und weichem Schattenwurf.
import math, random
import numpy as np
from PIL import Image, ImageFilter

rng = np.random.default_rng(11)
random.seed(11)
W, H = 2480, 1476

def _box(a, r, axis):
    if r < 1: return a
    pad = [(0, 0)] * a.ndim; pad[axis] = (r + 1, r)
    c = np.cumsum(np.pad(a, pad, mode='edge'), axis=axis, dtype=np.float64)
    n = a.shape[axis]
    hi = np.take(c, np.arange(2 * r + 1, 2 * r + 1 + n), axis=axis)
    lo = np.take(c, np.arange(0, n), axis=axis)
    return ((hi - lo) / (2 * r + 1)).astype(np.float32)

def blur(a, s):
    # Gauß-Näherung durch drei Boxfilter je Achse
    a = a.astype(np.float32)
    r = max(1, int(round(math.sqrt(12 * s * s / 3 + 1) - 1) // 2)) if s >= 0.8 else 0
    if r == 0:
        k = np.array([0.25, 0.5, 0.25], np.float32)
        for ax in (0, 1):
            a = (np.roll(a, 1, ax) * k[0] + a * k[1] + np.roll(a, -1, ax) * k[2])
        return a
    for ax in (0, 1):
        for _ in range(3):
            a = _box(a, r, ax)
    return a

# ---------- 1) Höhenkarte des Kronendachs ----------
height = np.zeros((H, W), np.float32)
crown_id = np.full((H, W), -1, np.int32)
crowns = []
n = 3600
for i in range(n):
    r = float(rng.choice([rng.uniform(16, 26), rng.uniform(24, 40), rng.uniform(36, 62)], p=[0.35, 0.45, 0.2]))
    x, y = rng.uniform(-60, W + 60), rng.uniform(-60, H + 60)
    top = rng.uniform(0.75, 1.15) * r
    kind = 0 if rng.random() < 0.82 else 1            # 0 Laubbaum, 1 Nadelbaum (spitzer)
    crowns.append((x, y, r, top, kind))
for idx, (x, y, r, top, kind) in enumerate(crowns):
    R = int(r * 1.25) + 2
    x0, x1 = max(0, int(x) - R), min(W, int(x) + R)
    y0, y1 = max(0, int(y) - R), min(H, int(y) + R)
    if x0 >= x1 or y0 >= y1: continue
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    dx, dy = xx - x, yy - y
    ang = np.arctan2(dy, dx)
    # unregelmäßiger Kronenrand (Lappen)
    lob = 1 + 0.06 * np.sin(5 * ang + rng.uniform(0, 6.3)) + 0.06 * np.sin(7 * ang + rng.uniform(0, 6.3)) + 0.05 * np.sin(14 * ang + rng.uniform(0, 6.3))
    d = np.sqrt(dx * dx + dy * dy) / (r * lob)
    if kind == 0:
        h = top * np.sqrt(np.clip(1 - d * d, 0, None))       # gewölbt
    else:
        h = top * 1.15 * np.clip(1 - d, 0, None) ** 1.2       # kegelig
    sub = height[y0:y1, x0:x1]
    m = h > sub
    sub[m] = h[m]
    crown_id[y0:y1, x0:x1][m] = idx

# Blattstruktur: mehrskaliges Rauschen nur auf Kronen
leaf = blur(rng.normal(0, 1, (H, W)), 1.2) * 9 + blur(rng.normal(0, 1, (H, W)), 3.0) * 14 + blur(rng.normal(0, 1, (H, W)), 7) * 10
cover = (height > 0.5).astype(np.float32)
hmap = height + leaf * np.clip(height / 20, 0, 1)

# ---------- 2) Beleuchtung (Sonne von links oben) ----------
gy, gx = np.gradient(blur(hmap, 0.8))
L = np.array([-0.55, -0.62, 0.56]); L /= np.linalg.norm(L)
nz = np.ones_like(gx) * 1.6
norm = np.sqrt(gx * gx + gy * gy + nz * nz)
shade = np.clip((-gx * L[0] - gy * L[1] + nz * L[2]) / norm, 0, 1)
# Umgebungsverdeckung: Lücken und Kronenränder dunkler
ao = np.clip((hmap - blur(hmap, 14)) / 25 + 0.75, 0.25, 1.1)
# Schlagschatten der Kronen (nach rechts unten versetzt)
shadow = blur(np.roll(np.roll(height, 18, axis=0), 14, axis=1) - height, 6)
cast = np.clip(1 - np.clip(shadow, 0, None) / 30, 0.45, 1)

# ---------- 3) Farbe je Krone ----------
palette = np.array([
    [46, 78, 34], [56, 90, 38], [66, 98, 40], [78, 110, 46], [42, 70, 36],
    [88, 118, 52], [60, 86, 44], [100, 124, 58], [36, 62, 34], [72, 104, 60],
], np.float32)
cid_col = palette[rng.integers(0, len(palette), len(crowns))] * rng.uniform(0.85, 1.12, (len(crowns), 1)).astype(np.float32)
cid_col[[i for i, c in enumerate(crowns) if c[4] == 1]] *= np.array([0.7, 0.85, 0.85], np.float32)   # Nadelbäume dunkler, kühler
base = np.where(crown_id[..., None] >= 0, cid_col[np.clip(crown_id, 0, None)], np.array([18, 30, 16], np.float32))
light = (0.25 + 1.05 * shade) * ao * cast
img = base * light[..., None]
img += np.clip(shade - 0.78, 0, None)[..., None] * np.array([150, 160, 90], np.float32)  # Glanzlichter
gapmask = (height < 0.5)[..., None]
img = np.where(gapmask, np.array([10, 18, 10], np.float32), img)
img = np.clip(img, 0, 255)

# ---------- 4) Viadukt ----------
def bez(P, t):
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = P
    u = 1 - t
    return (u**3 * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t**3 * x3,
            u**3 * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t**3 * y3)
P = [(880, H + 140), (1500, 1060), (1900, 900), (2250, -140)]
N = 3000
pts = np.array([bez(P, i / N) for i in range(N + 1)], np.float32)
tang = np.gradient(pts, axis=0); tang /= np.linalg.norm(tang, axis=1, keepdims=True)
nrm = np.stack([-tang[:, 1], tang[:, 0]], 1)
arc = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))])

# für jedes Pixel in Straßennähe: Querabstand s und Bogenlänge a über nächsten Kurvenpunkt
ys, xs = np.mgrid[0:H, 0:W]
bbox = (xs > 700) & (xs < 2450)
sel = np.argwhere(bbox)
sx, sy = sel[:, 1].astype(np.float32), sel[:, 0].astype(np.float32)
best_d = np.full(len(sel), 1e9, np.float32); best_i = np.zeros(len(sel), np.int32)
for i in range(0, N + 1, 3):
    d = (sx - pts[i, 0]) ** 2 + (sy - pts[i, 1]) ** 2
    m = d < best_d; best_d[m] = d[m]; best_i[m] = i
# verfeinern
for off in (-2, -1, 1, 2):
    j = np.clip(best_i + off, 0, N)
    d = (sx - pts[j, 0]) ** 2 + (sy - pts[j, 1]) ** 2
    m = d < best_d; best_d[m] = d[m]; best_i[m] = j[m]
vx, vy = sx - pts[best_i, 0], sy - pts[best_i, 1]
s = vx * nrm[best_i, 0] + vy * nrm[best_i, 1]
a = arc[best_i]
S = np.full((H, W), 999, np.float32); A = np.zeros((H, W), np.float32)
S[sel[:, 0], sel[:, 1]] = s; A[sel[:, 0], sel[:, 1]] = a

HALF = 56.0                                    # halbe Deckbreite in px (≈ 0,95 cm)
# Schatten des Viadukts auf dem Wald (nach rechts unten versetzt, weich)
sh = (np.abs(np.roll(np.roll(S, 46, axis=0), 34, axis=1)) < HALF + 4).astype(np.float32)
sh = blur(sh, 14)
img *= (1 - 0.7 * sh)[..., None]
# dunkle Kante direkt neben dem Deck (Brückenrand)
edge = (np.abs(S) > HALF) & (np.abs(S) < HALF + 4)
img[edge] *= 0.45

deck = np.abs(S) <= HALF
asphalt = 84 + blur(rng.normal(0, 1, (H, W)), 0.7) * 8 + blur(rng.normal(0, 1, (H, W)), 6) * 6 + blur(rng.normal(0, 1, (H, W)), 20) * 10
# Fahrspuren: helle Abriebspuren in den Rollbahnen
for c in (-38, -18, 18, 38):
    asphalt += 6 * np.exp(-((S - c) ** 2) / 18)
col = np.stack([asphalt, asphalt * 1.01, asphalt * 1.03], -1)
# Betonleitwände außen und Mitteltrenner
for c, w in ((-HALF + 3, 3.2), (HALF - 3, 3.2), (0, 2.6)):
    m = np.abs(S - c) < w
    col[m] = np.array([188, 190, 186], np.float32) + rng.normal(0, 3, (m.sum(), 1))
# Schattenkante innen an den Leitwänden (Sonne links oben)
col *= (1 - 0.22 * np.exp(-((S - (HALF - 8)) ** 2) / 6))[..., None]
col *= (1 - 0.18 * np.exp(-((S - 4.5) ** 2) / 4))[..., None]
# Fahrbahnmarkierung: Leitlinien gestrichelt (Strich 3 : Lücke 6), Randlinien durchgehend
dash = ((A % 54) < 18)
for c in (-28, 28):
    m = (np.abs(S - c) < 1.1) & dash
    col[m] = col[m] * 0.35 + np.array([222, 222, 214], np.float32) * 0.65
for c in (-HALF + 9, HALF - 9, -8, 8):
    m = np.abs(S - c) < 0.9
    col[m] = col[m] * 0.35 + np.array([226, 226, 220], np.float32) * 0.65
img = np.where(deck[..., None], col, img)
# Fahrzeuge (klein, realistisch proportioniert: ~4,5 m ≈ 22 px)
def car(t, lane, color):
    x, y = bez(P, t); i = int(t * N)
    tx, ty = tang[i]; nx, ny = nrm[i]
    cx, cy = x + nx * lane, y + ny * lane
    yy, xx = np.mgrid[int(cy) - 20:int(cy) + 20, int(cx) - 20:int(cx) + 20]
    u = (xx - cx) * tx + (yy - cy) * ty; v = (xx - cx) * nx + (yy - cy) * ny
    m = (np.abs(u) < 11) & (np.abs(v) < 4.6)
    sub = img[int(cy) - 20:int(cy) + 20, int(cx) - 20:int(cx) + 20]
    sub[m] = np.array(color, np.float32)
    w = (np.abs(u - 2) < 3.5) & (np.abs(v) < 3.4)            # Windschutzscheibe
    sub[w] = np.array([40, 46, 54], np.float32)
car(0.40, 28, (168, 30, 30)); car(0.58, -28, (225, 225, 228)); car(0.71, 28, (60, 64, 72))

img = np.clip(img, 0, 255).astype(np.uint8)
out = Image.fromarray(img, 'RGB').filter(ImageFilter.GaussianBlur(0.6))

# ---------- 5) Fotolook: leichte Farbgebung, Korn, linke Seite dunkler für Text ----------
arr = np.asarray(out, np.float32)
arr = arr * np.array([0.96, 1.0, 1.02]) + rng.normal(0, 2.2, arr.shape)
xg = np.linspace(0, 1, W)[None, :, None]
dark = np.clip(1 - xg / 0.62, 0, 1) ** 1.3 * 0.55
arr = arr * (1 - dark) + np.array([8, 18, 20]) * dark
yg = np.linspace(0, 1, H)[:, None, None]
vb = np.clip((yg - 0.65) / 0.35, 0, 1) ** 1.5 * 0.4
arr = arr * (1 - vb) + np.array([10, 20, 30]) * vb
Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8)).save('hero.jpg', quality=90)
print('ok')

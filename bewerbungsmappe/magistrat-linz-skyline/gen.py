import math
from PIL import Image, ImageDraw
h2r=lambda h:tuple(int(h[i:i+2],16) for i in (0,2,4))
BLUE='384FAE'; INK='1F2440'; T1='5D70C0'; T2='8E9BD5'; T3='C3CBEA'
S=200
def canvas(wcm,hcm): W,H=int(wcm*S),int(hcm*S); im=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); return im,ImageDraw.Draw(im),W*2,H*2
def q(v): return v*S*2       # cm → px (2x)
def house(d,x,w,h,col,base,roof=.45):
  d.rectangle([q(x),base-q(h),q(x+w),base],fill=h2r(col))
  d.polygon([(q(x)-4,base-q(h)),(q(x+w/2),base-q(h+roof)),(q(x+w)+4,base-q(h))],fill=h2r(col))
def windows(d,x,w,h,base,col='FFFFFF',rows=2,cols=2):
  for r in range(rows):
    for c in range(cols):
      wx=x+w*(c+1)/(cols+1)-0.05; wy=h*(r+1)/(rows+1)
      d.rectangle([q(wx),base-q(wy)-q(.12),q(wx+.1),base-q(wy)],fill=h2r(col)+(170,))
# ---------- links: Pöstlingberg mit Kirche, Schloss, Mariendom ----------
im,d,W,H=canvas(6.2,5.6); base=H
# Pöstlingberg (Hügel) mit Wallfahrtskirche
hill=[(0,base)]+[(q(x/10), base-q(3.2*math.exp(-((x/10-1.2)**2)/1.6))) for x in range(0,63)]+[(W,base)]
d.polygon(hill,fill=h2r(T3))
cx=q(1.2); top=base-q(3.2)
d.rectangle([cx-q(.55),top-q(.55),cx+q(.55),top+q(.05)],fill=h2r(T2))
for tx in (-.5,.35):
  x0=cx+q(tx); d.rectangle([x0,top-q(1.05),x0+q(.17),top],fill=h2r(T2))
  d.ellipse([x0-q(.04),top-q(1.25),x0+q(.21),top-q(.98)],fill=h2r(T2)); d.line([(x0+q(.085),top-q(1.42)),(x0+q(.085),top-q(1.2))],fill=h2r(T2),width=6)
# Linzer Schloss (langer Bau auf kleiner Anhöhe)
d.polygon([(q(1.6),base),(q(2.2),base-q(1.15)),(q(4.0),base-q(1.15)),(q(4.5),base)],fill=h2r(T2))
d.rectangle([q(2.1),base-q(1.95),q(3.95),base-q(1.1)],fill=h2r(T1)); d.polygon([(q(2.0),base-q(1.95)),(q(3.0),base-q(2.3)),(q(4.05),base-q(1.95))],fill=h2r(T1))
for i in range(6): d.rectangle([q(2.3+i*.27),base-q(1.6),q(2.4+i*.27),base-q(1.4)],fill=(255,255,255,170))
# Häuserzeile
for x,w,h,c in [(0.1,.7,1.0,T1),(0.85,.55,1.35,BLUE),(1.45,.6,.9,T1),(4.15,.5,1.2,T1)]:
  house(d,x,w,h,c,base); windows(d,x,w,h,base)
# Mariendom: Langhaus + Turm mit hohem Spitzhelm
d.rectangle([q(4.55),base-q(1.9),q(5.75),base],fill=h2r(INK)); d.polygon([(q(4.5),base-q(1.9)),(q(5.15),base-q(2.5)),(q(5.8),base-q(1.9))],fill=h2r(INK))
tx=q(5.55); d.rectangle([tx,base-q(3.3),tx+q(.5),base],fill=h2r(INK))
d.polygon([(tx-q(.04),base-q(3.3)),(tx+q(.25),base-q(5.5)),(tx+q(.54),base-q(3.3))],fill=h2r(INK))
for px in (-.05,.47): d.polygon([(tx+q(px),base-q(3.3)),(tx+q(px+.06),base-q(3.75)),(tx+q(px+.12),base-q(3.3))],fill=h2r(INK))
d.line([(tx+q(.25),base-q(5.5)),(tx+q(.25),base-q(5.58))],fill=h2r(INK),width=5)
for k in range(3): d.polygon([(tx+q(.17),base-q(2.5+k*.3)),(tx+q(.25),base-q(2.65+k*.3)),(tx+q(.33),base-q(2.5+k*.3))],fill=(255,255,255,150))
for i in range(4): d.polygon([(q(4.7+i*.25),base-q(.4)),(q(4.76+i*.25),base-q(1.4)),(q(4.82+i*.25),base-q(.4))],fill=(255,255,255,140))
im.resize((W//2,H//2),Image.LANCZOS).save('sky_left.png')
# ---------- rechts: Ars Electronica Center, Lentos, Brucknerhaus ----------
im,d,W,H=canvas(6.2,5.6); base=H
# Hügel im Hintergrund (Urfahr)
d.polygon([(0,base)]+[(q(x/10), base-q(1.2+0.5*math.sin(x/10))) for x in range(0,63)]+[(W,base)],fill=h2r(T3))
# Ars Electronica Center: kantiger Glasbau mit schräger Front
d.polygon([(q(.15),base),(q(.15),base-q(2.6)),(q(1.6),base-q(3.1)),(q(2.0),base-q(2.4)),(q(2.0),base)],fill=h2r(BLUE))
for r in range(5):
  for c in range(4):
    d.rectangle([q(.3+c*.42),base-q(.5+r*.45),q(.6+c*.42),base-q(.25+r*.45)],fill=(255,255,255,90))
# Lentos: langer Glasquader
d.rectangle([q(2.2),base-q(1.5),q(4.6),base-q(.35)],fill=h2r(INK)); d.rectangle([q(2.2),base-q(.35),q(2.4),base],fill=h2r(INK)); d.rectangle([q(4.4),base-q(.35),q(4.6),base],fill=h2r(INK))
d.rectangle([q(2.3),base-q(1.38),q(4.5),base-q(1.2)],fill=h2r(T2))
for i in range(10): d.rectangle([q(2.32+i*.22),base-q(1.05),q(2.44+i*.22),base-q(.55)],fill=(255,255,255,110))
# Brucknerhaus: flacher, geschwungener Bau
d.chord([q(4.75),base-q(1.3),q(6.2),base+q(.6)],180,360,fill=h2r(T1)); d.rectangle([q(4.75),base-q(.35),q(6.2),base],fill=h2r(T1))
for i in range(5): d.rectangle([q(4.95+i*.25),base-q(.75),q(5.05+i*.25),base-q(.25)],fill=(255,255,255,140))
im.resize((W//2,H//2),Image.LANCZOS).save('sky_right.png')
# ---------- Donau: Wellenband 17 × 1,0 cm ----------
im,d,W,H=canvas(17,1.0)
d.rectangle([0,0,W,q(.18)],fill=h2r(INK))   # Uferlinie
for k,(col,amp,ph,y) in enumerate([(BLUE,.06,0,.42),(T1,.05,1.3,.62),(T2,.04,2.2,.8)]):
  pts=[(x,q(y)+q(amp)*math.sin(x/q(.55)+ph)) for x in range(0,W,4)]
  d.line(pts,fill=h2r(col),width=10)
im.resize((W//2,H//2),Image.LANCZOS).save('donau.png')
# ---------- Mini-Skyline für Kopfzeile 4,2 × 1,1 cm ----------
L=Image.open('sky_left.png'); R=Image.open('sky_right.png')
mini=Image.new('RGBA',(L.width+R.width+60,L.height),(0,0,0,0)); mini.alpha_composite(L,(0,0)); mini.alpha_composite(R,(L.width+60,0))
mini=mini.resize((int(4.2*S),int(4.2*S*mini.height/mini.width)),Image.LANCZOS)
out=Image.new('RGBA',(mini.width,mini.height+12),(0,0,0,0)); out.alpha_composite(mini,(0,0)); ImageDraw.Draw(out).rectangle([0,mini.height,mini.width,mini.height+12],fill=h2r(BLUE)); out.save('sky_head.png'); print('head',out.size)
# Linien
def bar(name,wcm,hcm,parts):
  W,H=int(wcm*S),max(4,int(hcm*S)); im=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(im); x=0
  for f,c in parts: d.rectangle([x,0,x+W*f,H],fill=h2r(c)); x+=W*f
  im.save(name)
bar('line_foot.png',16.5,.05,[(1,BLUE)]); bar('base_bar.png',21,.3,[(1,BLUE)])

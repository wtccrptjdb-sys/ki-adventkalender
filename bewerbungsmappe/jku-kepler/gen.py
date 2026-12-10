import math
from PIL import Image, ImageDraw, ImageFilter
h2r=lambda h:tuple(int(h[i:i+2],16) for i in (0,2,4))
INK='1A1A18'; GOLD='8A8A87'; GREY='9A9A96'
S=200; W,H=int(16*S),int(6.0*S); SS=2
img=Image.new('RGBA',(W*SS,H*SS),(0,0,0,0)); d=ImageDraw.Draw(img)
fx,fy=8.0*S*SS,3.0*S*SS   # Brennpunkt = Fotomitte
orbits=[(3.3,2.2,+1,INK,4),(4.9,2.55,-1,GREY,3),(6.5,2.8,+1,GOLD,5),(7.95,2.92,-1,INK,3)]
def pt(a,b,cx,t): return (cx+a*math.cos(t), fy+b*math.sin(t))
for i,(a,b,sg,col,w) in enumerate(orbits):
  A,B=a*S*SS,b*S*SS; c=math.sqrt(A*A-B*B); cx=fx+sg*c
  if i==2:  # 2. Keplersches Gesetz: überstrichene Fläche
    t0,t1=math.radians(200),math.radians(232)
    poly=[(fx,fy)]+[pt(A,B,cx,t0+(t1-t0)*k/40) for k in range(41)]
    d.polygon(poly,fill=h2r(GOLD)+(60,))
    t0,t1=math.radians(-12),math.radians(-2)
    poly=[(fx,fy)]+[pt(A,B,cx,t0+(t1-t0)*k/40) for k in range(41)]
    d.polygon(poly,fill=h2r(GOLD)+(60,))
  if col==GREY:  # gestrichelt
    for k in range(0,360,4):
      p1=pt(A,B,cx,math.radians(k)); p2=pt(A,B,cx,math.radians(k+2)); d.line([p1,p2],fill=h2r(col),width=w*SS)
  else:
    d.ellipse([cx-A,fy-B,cx+A,fy+B],outline=h2r(col),width=w*SS)
  # Planet
  t=math.radians([140,35,214,318][i]); x,y=pt(A,B,cx,t); r=[16,12,20,14][i]*SS
  d.ellipse([x-r,y-r,x+r,y+r],fill=h2r(GOLD if i%2==0 else INK))
# feine Achse durch die Brennpunkte
for x in range(0,W*SS,22): d.line([(x,fy),(x+10,fy)],fill=h2r(GREY),width=2*SS)
img=img.resize((W,H),Image.LANCZOS)
sw=int(5.75*S); img.crop((0,0,sw,H)).save('orbit_left.png'); img.crop((W-sw,0,W,H)).save('orbit_right.png')
img.save('orbit_full.png')
# kleines Bahn-Icon für Kopfzeile
s=int(1.4*S); ic=Image.new('RGBA',(s*4,int(.8*S)*4),(0,0,0,0)); d=ImageDraw.Draw(ic)
w4,h4=ic.size; d.ellipse([8,h4*.18,w4-8,h4*.82],outline=h2r(INK),width=10); d.ellipse([w4*.18,h4*.38,w4*.42,h4*.62],fill=h2r(GOLD))
d.ellipse([w4*.83,h4*.25,w4*.91,h4*.4],fill=h2r(INK))
ic.resize((s,int(.8*S)),Image.LANCZOS).save('orbit_icon.png')

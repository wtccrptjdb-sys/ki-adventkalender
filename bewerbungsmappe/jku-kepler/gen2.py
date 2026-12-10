import math
from PIL import Image, ImageDraw, ImageFilter
h2r=lambda h:tuple(int(h[i:i+2],16) for i in (0,2,4))
INK='1A1A18'; GOLD='1A1A18'; GREY='9A9A96'
S=200; SS=2; W,H=int(19*S),int(9*S)
img=Image.new('RGBA',(W*SS,H*SS),(0,0,0,0)); d=ImageDraw.Draw(img)
fx,fy=W*SS/2,H*SS/2
def ell(a,b,sg,rot,t):
  A,B=a*S*SS,b*S*SS; c=math.sqrt(A*A-B*B)
  x=sg*c+A*math.cos(t); y=B*math.sin(t); r=math.radians(rot)
  return (fx+x*math.cos(r)-y*math.sin(r), fy+x*math.sin(r)+y*math.cos(r))
orbits=[(3.1,2.75,+1,8,INK,6,'solid'),(4.2,3.3,-1,-12,GREY,5,'dash'),(5.5,4.1,+1,2,INK,11,'solid'),(5.7,4.3,-1,0,GREY,5,'solid')]
for i,(a,b,sg,rot,col,w,sty) in enumerate(orbits):
  pts=[ell(a,b,sg,rot,math.radians(k/2)) for k in range(721)]
  if i==2:   # 2. Keplersches Gesetz: gleiche Flächen in gleichen Zeiten
    for t0,t1 in ((150,176),(330,341)):
      poly=[(fx,fy)]+[ell(a,b,sg,rot,math.radians(t0+(t1-t0)*k/40)) for k in range(41)]
      d.polygon(poly,fill=h2r('1A1A18')+(28,))
  if sty=='dash':
    for k in range(0,720,8): d.line(pts[k:k+5],fill=h2r(col),width=w*SS)
  else: d.line(pts,fill=h2r(col),width=w*SS,joint='curve')
  t=math.radians([205,60,128,300][i]); x,y=ell(a,b,sg,rot,t); r=[18,14,24,15][i]*SS
  d.ellipse([x-r,y-r,x+r,y+r],fill=h2r(INK if i%2==0 else GREY))
# Apsidenlinie
for x in range(int(fx-8.6*S*SS),int(fx+8.6*S*SS),24): d.line([(x,fy),(x+10,fy)],fill=h2r(GREY),width=2*SS)
img.resize((W,H),Image.LANCZOS).save('orbits.png')

# Schattenriss eines Gelehrten um 1600 (Halskrause, Spitzbart) – sehr blass als Hintergrund
def cr(pts,n=14):
  out=[]; P=pts+pts[:3]
  for i in range(len(pts)):
    p0,p1,p2,p3=P[i],P[i+1],P[i+2],P[i+3]
    for k in range(n):
      t=k/n; t2,t3=t*t,t*t*t
      out.append(tuple(0.5*((2*p1[j])+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3) for j in (0,1)))
  return out
W2,H2=1000,1300; sil=Image.new('L',(W2,H2),0); d=ImageDraw.Draw(sil)
head=[(610,370),(520,385),(455,425),(425,485),(415,545),(420,568),(402,590),(372,628),(342,662),(352,676),(380,676),
      (372,694),(352,704),(368,716),(384,720),(374,736),(384,752),(390,790),(402,840),(426,900),(452,862),(500,828),(536,836),
      (540,900),(560,950),(690,950),(720,880),(770,820),(800,720),(805,610),(785,500),(735,415)]
d.polygon(cr(head),fill=255)
d.polygon([(440,860),(540,820),(560,960),(470,960)],fill=255)
sh=[(30,1300),(60,1170),(140,1075),(300,1010),(560,995),(820,1010),(920,1075),(970,1170),(985,1300)]
d.polygon(cr(sh,10),fill=255); d.rectangle([30,1200,985,1300],fill=255)
cx,cy,rx,ry=575,985,345,100
d.ellipse([cx-rx,cy-ry,cx+rx,cy+ry],fill=255)
for k in range(56):
  t=2*math.pi*k/56; x=cx+rx*math.cos(t); y=cy+ry*math.sin(t); d.ellipse([x-24,y-19,x+24,y+19],fill=255)
sil=sil.filter(ImageFilter.GaussianBlur(3))
out=Image.new('RGBA',(W2,H2),h2r(INK)+(0,)); out.putalpha(sil.point(lambda v:int(v*0.05))); out.save('kepler_shadow.png')

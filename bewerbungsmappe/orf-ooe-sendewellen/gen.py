import random, math
from PIL import Image, ImageDraw
h2r=lambda h:tuple(int(h[i:i+2],16) for i in (0,2,4))
RED='C2392F'; BLK='1E1E1E'
REDS=['C2392F','D46A62','E39C96','F0CDCA']
S=200
def waves(name,side):
  W,H=int(6.2*S),int(6.0*S); big=4
  img=Image.new('RGBA',(W*2,H*2),(0,0,0,0)); d=ImageDraw.Draw(img)
  cx=(W*2+int(.9*S*2)) if side=='L' else -int(.9*S*2); cy=H
  rads=[1.35,2.0,2.7,3.45,4.25,5.1,6.0]
  cols=['C2392F','C2392F','D46A62','1E1E1E','E39C96','D46A62','F0CDCA']
  wid=[22,14,10,6,12,8,6]
  random.seed(3 if side=='L' else 8)
  for r,c,w in zip(rads,cols,wid):
    R=r*S*2
    a0,a1=(150,210) if side=='L' else (-30,30)
    span=36 if r<3 else 30
    a0,a1=(180-span,180+span) if side=='L' else (-span,span)
    if c=='1E1E1E':   # gestrichelter Ring
      a=a0
      while a<a1:
        d.arc([cx-R,cy-R,cx+R,cy+R],a,min(a+4,a1),fill=h2r(c),width=w*2); a+=7
    else:
      d.arc([cx-R,cy-R,cx+R,cy+R],a0,a1,fill=h2r(c),width=w*2)
  # einige Signalpunkte
  for k in range(5):
    r=random.uniform(1.6,5.6)*S*2; ang=math.radians(random.uniform(-34,34)+(180 if side=='L' else 0))
    x=cx+r*math.cos(ang); y=cy+r*math.sin(ang); rr=random.uniform(.05,.1)*S*2
    d.ellipse([x-rr,y-rr,x+rr,y+rr],fill=h2r(random.choice(['C2392F','1E1E1E','E39C96'])))
  img.resize((W,H),Image.LANCZOS).save(name)
waves('waves_left.png','L'); waves('waves_right.png','R')
def meter(name,wcm,hcm,seed,bw=.12,gapc=.06,center=True):
  random.seed(seed); W,H=int(wcm*S),int(hcm*S); img=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(img)
  n=int(wcm/(bw+gapc)); x=(W-n*(bw+gapc)*S)/2
  for i in range(n):
    t=i/(n-1); env=0.25+0.75*math.sin(math.pi*t)**0.6
    h=max(.12,env*random.uniform(.35,1.0))*H
    c=RED if h>0.55*H else ('1E1E1E' if random.random()<.35 else 'D46A62')
    if center: y0=(H-h)/2
    else: y0=H-h
    d.rounded_rectangle([x,y0,x+bw*S,y0+h],radius=int(bw*S/2),fill=h2r(c)); x+=(bw+gapc)*S
  img.save(name)
meter('meter_cover.png',17.0,0.9,5)
meter('meter_head.png',4.2,1.0,9,bw=.1,gapc=.05,center=False)
meter('meter_mini.png',2.4,0.45,2,bw=.08,gapc=.05)
# Play-Icons für Rubriken (0,5 × 0,5 cm)
for k,c in enumerate(['C2392F','1E1E1E','C2392F','1E1E1E','C2392F']):
  s=int(.5*S); img=Image.new('RGBA',(s*4,s*4),(0,0,0,0)); d=ImageDraw.Draw(img)
  d.rounded_rectangle([0,0,s*4-1,s*4-1],radius=s//2,fill=h2r(c))
  d.polygon([(s*1.45,s*1.05),(s*1.45,s*2.95),(s*3.05,s*2)],fill=(255,255,255))
  img.resize((s,s),Image.LANCZOS).save(f'play_{k}.png')
# Linien
def bar(name,wcm,hcm,parts):
  W,H=int(wcm*S),max(4,int(hcm*S)); img=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(img); x=0
  for f,c in parts: d.rectangle([x,0,x+W*f,H],fill=h2r(c)); x+=W*f
  img.save(name)
bar('line_foot.png',16.5,.05,[(.82,'1E1E1E'),(.18,RED)])
bar('line_cv.png',4.0,.1,[(.7,RED),(.3,'1E1E1E')])
bar('base_bar.png',21.0,.3,[(1,RED)])
# rote vertikale Linie für den Titelblock
W,H=int(.13*S)*4,int(2.6*S)*4; img=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(img).rounded_rectangle([0,0,W-1,H-1],radius=W//2,fill=h2r(RED)); img.resize((W//4,H//4),Image.LANCZOS).save('line_v.png')

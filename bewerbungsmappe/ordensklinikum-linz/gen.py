import random, math
from PIL import Image, ImageDraw
random.seed(7)
SRC='/root/.claude/uploads/00c61899-9b1a-5305-8c62-83ec7c52686d/04f30056-image.png'
im=Image.open(SRC).convert('RGB')
bb=(210,188,2624,1441); pad=40
c=Image.new('RGB',(bb[2]-bb[0]+2*pad,bb[3]-bb[1]+2*pad),'white'); c.paste(im.crop(bb),(pad,pad)); c.save('logo.png'); print('logo',c.size)
STOPS=['F9BA01','CCB315','A0AD29','6EAB54','37AD93','00AFD3','579CC8','9480B7','B162A5','C54B98','D8338B']
h2r=lambda h:tuple(int(h[i:i+2],16) for i in (0,2,4))
def grad(t):
  t=min(max(t,0),1)*(len(STOPS)-1); i=min(int(t),len(STOPS)-2); f=t-i
  a,b=h2r(STOPS[i]),h2r(STOPS[i+1]); return tuple(round(a[k]+(b[k]-a[k])*f) for k in range(3))
def gradline(w,h,horiz,name):
  S=4; big=Image.new('RGBA',(w*S,h*S),(0,0,0,0)); d=ImageDraw.Draw(big)
  L=(w if horiz else h)*S; th=(h if horiz else w)*S
  for i in range(L):
    col=grad(i/(L-1))+(255,)
    if horiz: d.line([(i,0),(i,th)],fill=col)
    else: d.line([(0,i),(th,i)],fill=col)
  m=Image.new('L',big.size,0); ImageDraw.Draw(m).rounded_rectangle([0,0,big.size[0]-1,big.size[1]-1],radius=th//2,fill=255)
  big.putalpha(m); big.resize((w,h),Image.LANCZOS).save(name)
gradline(24,1400,False,'grad_v.png'); gradline(2400,16,True,'grad_h.png')
P={'yellow':'FBBA00','cyan':'00AFD3','purple':'A86DAB','green':'8AAA33','red':'E84250','magenta':'D9328A','teal':'006C63','grey':'4A4A49'}
def ring(d,cx,cy,r,col,w):
  for k in range(5):
    ox,oy=random.uniform(-r*.06,r*.06),random.uniform(-r*.06,r*.06); rr=r*random.uniform(.93,1.05)
    d.ellipse([cx+ox-rr,cy+oy-rr*random.uniform(.95,1.05),cx+ox+rr,cy+oy+rr],outline=col,width=w)
def blob(d,cx,cy,r,col):
  pts=[(cx+r*random.uniform(.9,1.08)*math.cos(a),cy+r*random.uniform(.9,1.08)*math.sin(a)) for a in [i*math.pi/12 for i in range(24)]]
  d.polygon(pts,fill=col)
def network(name,W,H,side,seed):
  random.seed(seed); S=2
  img=Image.new('RGBA',(W*S,H*S),(255,255,255,0)); d=ImageDraw.Draw(img)
  ox=W*S if side=='left' else 0; oy=H*S/2   # origin at photo edge
  sgn=-1 if side=='left' else 1
  cols=list(P.items()); random.shuffle(cols)
  angles=[-62,-38,-16,8,30,52,72] if side=='left' else [-70,-48,-24,-2,20,42,64]
  cols=[c for c in cols if c[0]!='grey']
  for n,a in enumerate(angles):
    a=math.radians(a); length=random.uniform(.42,.66)*W*S
    name_c,hexc=cols[n%len(cols)]; col=h2r(hexc)
    isring=(n%2==0); r=(random.uniform(55,72) if isring else random.uniform(24,32))*S
    x=ox+sgn*math.cos(a)*length; y=oy+math.sin(a)*length
    m=r+12*S; x=min(max(x,m),W*S-m); y=min(max(y,m),H*S-m)
    dx,dy=x-ox,y-oy; L=math.hypot(dx,dy); ux,uy=dx/L,dy/L
    sx,sy=ox+ux*W*S*.05,oy+uy*W*S*.05; ex,ey=x-ux*r*1.02,y-uy*r*1.02
    lc=h2r(P['cyan']) if n%2==0 else col
    d.line([(sx,sy),(ex,ey)],fill=lc,width=11*S)
    if isring: ring(d,x,y,r,col,7*S)
    else: blob(d,x,y,r,col)
  for k in range(9):
    x=random.uniform(.08,.92)*W*S; y=random.uniform(.05,.95)*H*S
    if abs(y-oy)<H*S*.35 and ((side=='left' and x>W*S*.55) or (side=='right' and x<W*S*.45)): continue
    blob(d,x,y,random.uniform(12,20)*S,h2r(random.choice([v for k,v in P.items() if k!='grey'])))
  img.resize((W,H),Image.LANCZOS).save(name)
network('net_left.png',1000,1200,'left',3); network('net_right.png',1000,1200,'right',11)
# dot row
random.seed(5); S=2; W,H=900,80
img=Image.new('RGBA',(W*S,H*S),(255,255,255,0)); d=ImageDraw.Draw(img)
seq=['yellow','green','cyan','purple','magenta','red','teal']
for i,k in enumerate(seq):
  x=(60+i*130)*S; blob(d,x,H*S/2,(16 if i%2 else 22)*S,h2r(P[k]))
img.resize((W,H),Image.LANCZOS).save('dots.png')
# single dots for CV rubrics
for k in ['yellow','green','cyan','purple','magenta','red','teal']:
  random.seed(len(k)); img=Image.new('RGBA',(120,120),(255,255,255,0)); d=ImageDraw.Draw(img); blob(d,60,60,44,h2r(P[k])); img.resize((60,60),Image.LANCZOS).save(f'dot_{k}.png')
# small corner network ring for letter header
random.seed(21); W,H=600,160; img=Image.new('RGBA',(W*2,H*2),(255,255,255,0)); d=ImageDraw.Draw(img)
for i,k in enumerate(seq):
  x=(50+i*80)*2; y=H
  if i%3==1: ring(d,x,y,30*2,h2r(P[k]),5*2)
  else: blob(d,x,y,(12+4*(i%2))*2,h2r(P[k]))
img.resize((W,H),Image.LANCZOS).save('dots_head.png')
# full-bleed bar (square ends) 21 cm x 0.25 cm
w,h=2480,30; bar=Image.new('RGB',(w,h))
d=ImageDraw.Draw(bar)
for i in range(w): d.line([(i,0),(i,h)],fill=grad(i/(w-1)))
bar.save('grad_bar.png')

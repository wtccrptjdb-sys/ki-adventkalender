import random, math
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageFilter
h2r=lambda h:tuple(int(h[i:i+2],16) for i in (0,2,4))
RED,TEAL,DARK,GREY='BA2F2F','8AACAE','6F211E','3A3938'
def mix(a,b,t): a,b=h2r(a),h2r(b); return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
def grad(t): return mix(RED,'8E5A66',t/0.5) if t<0.5 else mix('6E9498',TEAL,(t-.5)/.5)   # Rot → Petrol wie im Website-Bild
def tint(c,f): return tuple(int(v+(255-v)*f) for v in c)
def shade(c,f): return tuple(int(v*(1-f)) for v in c)
FONTS=['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf','/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf','/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf']
S=200
# --- Logo: Rand beschneiden, fast-weißen Hintergrund auf Weiß setzen ---
im=Image.open('/tmp/claude-0/-home-user-ki-adventkalender/00c61899-9b1a-5305-8c62-83ec7c52686d/images/1.png').convert('RGB')
bb=(38-16,36-16,338+16,102+16); lg=im.crop(bb); p=lg.load()
for y in range(lg.height):
  for x in range(lg.width):
    if min(p[x,y])>=238: p[x,y]=(255,255,255)
lg.save('logo.png'); print('logo',lg.size)
# --- eine Holzletter: Block (Schrifthöhe) mit Buchstabe, optional spiegelverkehrt ---
def letter(ch,size,col,font,mirror,dk=.1):
  f=ImageFont.truetype(font,size)
  bb=f.getbbox(ch); w=bb[2]-bb[0]; h=bb[3]-bb[1]
  pad=int(size*.16); W,H=w+2*pad,int(size*1.05)+2*pad
  blk=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(blk)
  d.rounded_rectangle([0,0,W-1,H-1],radius=int(size*.05),fill=tint(col,.72)+(255,))
  d.rounded_rectangle([0,H-int(pad*.6),W-1,H-1],radius=int(size*.05),fill=tint(col,.45)+(255,))   # Kante
  d.text((pad-bb[0],(H-h)/2-bb[1]),ch,font=f,fill=shade(col,dk)+(255,))
  # Holzmaserung / Abnutzung
  rnd=random.Random(hash(ch)+size)
  for k in range(int(W*H/900)):
    x=rnd.randrange(W); y=rnd.randrange(H); d.point((x,y),fill=(255,255,255,rnd.randrange(40,110)))
  if mirror: blk=ImageOps.mirror(blk)
  return blk
def scatter(name,wcm,hcm,side,seed,chars):
  rnd=random.Random(seed); W,H=int(wcm*S),int(hcm*S); img=Image.new('RGBA',(W,H),(0,0,0,0))
  placed=[]
  for ch in chars:
    for attempt in range(80):
      size=rnd.randint(int(.75*S),int(1.45*S)); font=rnd.choice(FONTS)
      t=rnd.uniform(0,.38) if side=='L' else rnd.uniform(.62,1)
      blk=letter(ch,size,grad(t),font,rnd.random()<.4,dk=.05+.3*t).rotate(rnd.uniform(-28,28),expand=True,resample=Image.BICUBIC)
      if blk.width>W*.6 or blk.height>H*.45: continue
      x=rnd.randint(0,W-blk.width); y=rnd.randint(0,H-blk.height)
      box=(x,y,x+blk.width,y+blk.height)
      if all(box[2]<b[0]+15 or box[0]>b[2]-15 or box[3]<b[1]+15 or box[1]>b[3]-15 for b in placed):
        # leichter Schatten
        sh=Image.new('RGBA',blk.size,(0,0,0,0)); sh.putalpha(blk.getchannel('A').point(lambda v:int(v*.18))); sh=sh.filter(ImageFilter.GaussianBlur(6))
        img.alpha_composite(sh,(min(x+8,W-blk.width),min(y+10,H-blk.height))); img.alpha_composite(blk,(x,y)); placed.append(box); break
  img.save(name)
scatter('type_left.png',6.2,6.0,'L',11,'GBEK8AWM')
scatter('type_right.png',6.2,6.0,'R',29,'URNT4SÖD')
# --- Rubrik-Lettern für den Lebenslauf (0,55 cm), Farben im Verlauf ---
for i,ch in enumerate('PSPKE'):
  blk=letter(ch,int(.6*S),grad(i/4),FONTS[0],False,dk=.05+.3*i/4)
  blk.save(f'rub_{i}.png'); print(ch,blk.size)
# --- Kopfzeile: drei kleine Lettern ---
row=[letter(c,int(.55*S),grad(t),f,False,dk=.05+.3*t) for c,t,f in (('G',0,FONTS[1]),('U',.5,FONTS[0]),('T',1,FONTS[2]))]
Wt=sum(b.width for b in row)+2*20; Ht=max(b.height for b in row); hd=Image.new('RGBA',(Wt,Ht),(0,0,0,0)); x=0
for b in row: hd.alpha_composite(b,(x,Ht-b.height)); x+=b.width+20
hd.save('type_head.png'); print('head',hd.size)
# --- Verlaufsbalken / Linien ---
def smooth(t): return mix(RED,'86707C',t/0.5) if t<0.5 else mix('86707C',TEAL,(t-.5)/.5)   # fließender Verlauf für Balken/Linien
def gbar(name,wcm,hcm):
  W,H=int(wcm*S),max(3,int(hcm*S)); b=Image.new('RGB',(W,H)); d=ImageDraw.Draw(b)
  for x in range(W): d.line([(x,0),(x,H)],fill=smooth(x/(W-1)))
  b.save(name)
gbar('grad_bar.png',21,.35); gbar('grad_line.png',16.5,.05); gbar('grad_cv.png',4,.1)

import random, math
from PIL import Image, ImageDraw
h2r=lambda h:tuple(int(h[i:i+2],16) for i in (0,2,4))
BLUE,GREEN='0201A1','01A14B'
# Buchfarben: nur Abstufungen von Leit- und Zweitfarbe
PAL=['0201A1','2A29B8','5655C9','8E8DDB','01016E','01A14B','2DB86A','6FCF98','017A39','C7C6EE']
def tint(c,f):  # f>0 heller
  return tuple(int(v+(255-v)*f) if f>0 else int(v*(1+f)) for v in c)
S=200  # px pro cm
def book(d,x,y0,w,h,col,seed):
  random.seed(seed); c=h2r(col)
  d.rounded_rectangle([x,y0-h,x+w,y0],radius=int(S*0.04),fill=c)
  lt=tint(c,0.45) if sum(c)<600 else tuple(int(v*.55+b*.45) for v,b in zip(c,h2r('0201A1')))
  # Zierbänder oben/unten
  for yy in (y0-h+S*0.28, y0-S*0.42):
    d.rectangle([x+S*0.06,yy,x+w-S*0.06,yy+S*0.05],fill=lt)
  # Titelschild oder Titelstriche
  if random.random()<0.5:
    lh=h*random.uniform(.25,.4); ly=y0-h*random.uniform(.55,.7)
    d.rounded_rectangle([x+w*0.22,ly,x+w*0.78,ly+lh],radius=int(S*0.03),fill=lt)
  else:
    for k in range(random.randint(2,4)):
      yy=y0-h*0.62+k*S*0.22; d.rectangle([x+w*0.3,yy,x+w*0.7,yy+S*0.06],fill=lt)
def leaning(img,xbase,y0,w,h,col,ang,seed,side):
  # gekipptes Buch: eigene Ebene zeichnen und drehen
  lay=Image.new('RGBA',(int(w)+4,int(h)+4),(0,0,0,0)); book(ImageDraw.Draw(lay),2,int(h)+2,w,h,col,seed)
  r=lay.rotate(ang,expand=True,resample=Image.BICUBIC)
  px=int(xbase-r.width) if side=='L' else int(xbase)
  img.alpha_composite(r,(px,int(y0-r.height)))
  return r.width
def stack(d,x,y0,n,seed):
  random.seed(seed)
  for i in range(n):
    w=random.uniform(1.25,1.45)*S; h=random.uniform(.36,.48)*S; off=random.uniform(-.15,.15)*S
    c=h2r(random.choice(PAL)); d.rounded_rectangle([x+off,y0-h,x+off+w,y0],radius=int(S*.04),fill=c)
    d.rectangle([x+off+S*.25,y0-h*0.62,x+off+S*.31,y0-h*0.38],fill=tint(c,.45) if sum(c)<600 else tint(c,-.35))
    y0-=h
def shelf(name,side,seed):
  W,H=int(6.2*S),int(5.8*S); img=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(img)
  random.seed(seed); cols=PAL[:]; random.shuffle(cols)
  x=W-int(.12*S) if side=='L' else int(.12*S); i=0; y0=H
  # aufrechte Bücher zum Foto hin
  span=2.4*S; used=0
  while used<span:
    w=random.uniform(.5,.95)*S; h=random.uniform(3.9,5.5)*S
    bx=x-w if side=='L' else x
    book(d,bx,y0,w,h,cols[i%len(cols)],seed+i); i+=1
    x=x-w-S*.03 if side=='L' else x+w+S*.03; used+=w+S*.03
  # gekipptes Buch
  w=.7*S; h=4.3*S
  if side=='L': rw=leaning(img,x,y0,w,h,cols[i%len(cols)],-16,seed+50,'L'); x-=rw+S*.15
  else: rw=leaning(img,x,y0,w,h,cols[i%len(cols)],16,seed+50,'R'); x+=rw+S*.15
  i+=1
  # liegender Stapel ganz außen
  stack(d,max(x-1.65*S,.2*S) if side=='L' else min(x+.15*S,W-1.65*S),y0,3,seed+99)
  img.save(name)
shelf('books_left.png','L',4); shelf('books_right.png','R',17)
# kleine Bücherreihe für Kopfzeile (4,2 × 1,1 cm)
W,H=int(4.2*S),int(1.1*S); img=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(img)
random.seed(3); x=W; i=0
seq=['0201A1','01A14B','5655C9','2DB86A','01016E','8E8DDB','017A39','2A29B8','6FCF98','0201A1']
while x>S*0.9:
  w=random.uniform(.16,.26)*S; h=random.uniform(.7,1.0)*S
  d.rounded_rectangle([x-w,H-S*.08-h,x,H-S*.08],radius=6,fill=h2r(seq[i%len(seq)])); x-=w+S*.025; i+=1
d.rectangle([x,H-S*.08,W,H],fill=h2r(BLUE)); img.save('books_head.png')
# Trennlinie Name: Buchreihe liegend klein (6 × 0,5 cm)
W,H=int(6*S),int(.5*S); img=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(img)
xs=0; random.seed(9)
for i,c in enumerate(seq[:9]):
  w=random.uniform(.18,.26)*S; h=random.uniform(.32,.48)*S
xx=W/2-9*.25*S/2
for i,c in enumerate(seq[:9]):
  w=.2*S; h=(.3+.15*((i*7)%3)/2)*S
  d.rounded_rectangle([xx,H-h,xx+w,H],radius=5,fill=h2r(c)); xx+=.25*S
img=img.crop(img.getbbox()); img.save('books_mini.png'); print('mini',img.size)
# Regalbrett-Linie (blau mit grünem Abschnitt) für Fußzeile / Lebenslauf
def boardline(name,wcm,hcm):
  W,H=int(wcm*S),max(4,int(hcm*S)); img=Image.new('RGB',(W,H),h2r(BLUE)); d=ImageDraw.Draw(img)
  d.rectangle([W-int(min(2.5,wcm*.25)*S),0,W,H],fill=h2r(GREEN)); img.save(name)
boardline('line_foot.png',16.5,.05); boardline('line_cv.png',4.0,.08)
# randloser Fuß des Deckblatts: grüner Streifen über blauem Balken (Regalbrett)
W,H=2480,46; img=Image.new('RGB',(W,H),h2r(BLUE)); ImageDraw.Draw(img).rectangle([0,0,W,9],fill=h2r(GREEN)); img.save('base_bar.png')
# Lesezeichen (1,3 × 4,2 cm) grün mit Kerbe
W,H=int(1.3*S),int(4.2*S); img=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(img)
d.polygon([(0,0),(W,0),(W,H),(W/2,H-S*.55),(0,H)],fill=h2r(GREEN))
d.polygon([(S*.12,0),(S*.18,0),(S*.18,H-S*.2),(S*.12,H-S*.15)],fill=tint(h2r(GREEN),.3))
img.save('ribbon.png')
# Rubrik-Icons: einzelner Buchrücken (0,32 × 0,5 cm)
for k,c in enumerate(['0201A1','01A14B','5655C9','2DB86A','01016E']):
  W,H=int(.32*S),int(.5*S); img=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(img)
  d.rounded_rectangle([0,0,W-1,H-1],radius=5,fill=h2r(c)); lt=tint(h2r(c),.45)
  d.rectangle([W*.2,H*.15,W*.8,H*.22],fill=lt); d.rectangle([W*.2,H*.75,W*.8,H*.82],fill=lt); img.save(f'icon_{k}.png')

# Fotos -> texturas repetibles con desgaste propio -> img/tex/metro/*.jpg, que lee js/mundo/metro-fotos.js
# Uso: desde tools/texturas, con las fotos en tools/texturas/fotos/ (w04, w06: Gmagno 2 y 4; w07: Linea 5; w12 y w19: Barrios 2 y 9; ver img/tex/metro/CREDITOS.md).
import sys;sys.path.insert(0,'.')
from lib import *
R=np.random.default_rng(117)
arr=lambda im:np.asarray(im,np.float32)/255
img=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
def blur(a,s): # borroso con vuelta, por FFT
    h,w=a.shape[:2];fy=np.fft.fftfreq(h)[:,None];fx=np.fft.fftfreq(w)[None];k=np.exp(-2*(np.pi*s)**2*(fx*fx+fy*fy))
    if a.ndim==2:return np.fft.ifft2(np.fft.fft2(a)*k).real.astype(np.float32)
    return np.stack([blur(a[...,c],s) for c in range(a.shape[2])],-1)
def plano(a,s): # quita la luz de la foto y deja el detalle
    m=a.mean((0,1));p=np.pad(a,((s*2,)*2,(s*2,)*2,(0,0)),'reflect');b=blur(p,s)[s*2:-s*2,s*2:-s*2];return np.clip(a/np.maximum(b,.02)*m,0,1.5)
def ruido(h,w,s,e=1):
    n=blur(R.standard_normal((h,w)).astype(np.float32),s);n=(n-n.mean())/n.std();return n*e
def tejer(a,H,W,p,gira=False): # parches al azar con borde difuso y vuelta
    r=np.linspace(0,1,p,dtype=np.float32);v=np.minimum(1,np.minimum(r,1-r)*4);v=v*v*(3-2*v)+1e-3;v=np.outer(v,v)[...,None]
    m=a.mean((0,1));o=np.zeros((H,W,3),np.float32);g=np.zeros((H,W,1),np.float32);c=np.zeros((H,W,1),np.float32);q=p//2
    for y in range(0,H,q):
        for x in range(0,W,q):
            i=R.integers(0,a.shape[0]-p+1);j=R.integers(0,a.shape[1]-p+1);b=a[i:i+p,j:j+p]
            if R.random()<.5:b=b[:,::-1]
            if gira:b=np.rot90(b,R.integers(0,4))
            Y=(np.arange(p)+y)%H;X=(np.arange(p)+x)%W;ix=np.ix_(Y,X)
            o[ix]+=(b-m)*v;g[ix]+=v*v;c[ix]+=v
    return o/np.sqrt(g)+m
def media(a,hexa,sat=1): # promedio = el del juego, para no mover la luz; sat = cuanto color de la foto queda
    t=np.array([int(hexa[i:i+2],16)/255 for i in(0,2,4)]);l=a.mean(2,keepdims=True);a=l+(a-l)*sat
    return np.clip(a*(t/a.mean((0,1))*(1-.5*sat)+t.mean()/a.mean()*.5*sat),0,1)
def mugre(a,f=.18,s=40):
    h,w=a.shape[:2];n=np.clip(ruido(h,w,s)*.6+ruido(h,w,s/4)*.4,0,3);return a*(1-np.clip(n*f,0,.6))[...,None]
def chorreo(h,w,n,f):
    o=np.zeros((h,w),np.float32)
    for _ in range(n):
        x=R.integers(0,w);b=R.integers(2,9);l=int(R.uniform(.2,.9)*h);y=R.integers(0,h);k=np.linspace(1,0,l)*R.uniform(.3,1)*f
        for d in range(b):o[(y+np.arange(l))%h,(x+d)%w]=np.maximum(o[(y+np.arange(l))%h,(x+d)%w],k*np.sin((d+.5)/b*3.14))
    return blur(o,1.2)
T={}
S=1024
# piso de granito/baldosa de la estacion (w04: descanso del acceso, 2019)
d=plano(arr(recta('w04',[(1240,3690),(2700,3690),(2976,3968),(1200,3968)],760,340)),60)[:,395:]
d=.5*d+.5*arr(img(d).resize((365,170),3).resize((365,340),3)) # menos veta por el estirado
def piso(n,junta):
    a=mugre(tejer(d,S,S,150,True),.12,50)
    if n:
        t=S//n
        for i in range(n):
            for j in range(n):a[i*t:i*t+t,j*t:j*t+t]*=R.uniform(.93,1.06)
            a[i*t:i*t+3]*=junta;a[:,i*t:i*t+3]*=junta
    return a
T['granito']=media(piso(4,.55),'a99c84',.8)
T['PZ_PAR']=media(piso(4,.55),'bebebe',.5)
T['PZ_AGR']=media(piso(0,1),'a8a8a8',.35)
# hormigon de las vigas del tunel (w12), con juntas y agujeros de moldaje
c=plano(arr(foto('w12').crop((1058,962,1215,1112)).resize((628,600),3)),120);c=c+(tejer(d,600,628,160)-d.mean((0,1))).mean(2,keepdims=True)*.45
def horm():
    a=mugre(tejer(c,S,S,260),.14,70)*(1-chorreo(S,S,26,.3))[...,None]
    for y in(0,512):a[y:y+3]*=.72;a[(y-3)%S:(y-3)%S+2]*=1.06
    a[:,0:3]*=.74
    yy,xx=np.mgrid[0:S,0:S]
    for y in(90,420,602,932):
        for x in(180,844):
            q=np.hypot(yy-y,xx-x);a*=(1-.72*np.clip(7-q,0,1)-.12*np.exp(-(q/16)**2))[...,None]
    return a
h=horm();T['hormigon']=media(h,'8a8f92',.5);T['PZ_HOR']=media(h,'b6b6b6',.3)
# lamas plateadas (w19): 14 lamas cada 2 m, enderezadas una por una
b=arr(recta('w19',[(2520,0),(2950,0),(2760,360),(2470,360)],900,600));g=b.mean(2)
filas=[];N=14;per=S//N
pos=[]
pf=np.array([np.interp(np.arange(900),np.arange(900),blur(np.tile(g[y:y+12].mean(0),(8,1)),5)[0]) for y in range(0,588,12)])
picos=[i for i in range(20,880) if pf[25][i]==pf[25][max(0,i-18):i+19].max()]
tr=[]
for p in picos: # sigue cada cresta arriba y abajo
    L=np.zeros(49);L[25]=p
    for r in(range(26,49),range(24,-1,-1)):
        q=p
        for y in r:
            lo=max(0,int(q)-9);hi=min(900,int(q)+10);q=lo+int(pf[y][lo:hi].argmax());L[y]=q
    tr.append(np.interp(np.arange(600),np.arange(49)*12+6,L))
tr=[t for t in tr if 30<t.min() and t.max()<870];print('lamas',len(tr))
st=[]
for i in range(len(tr)-1):
    u=np.linspace(0,1,74)[None];X=tr[i][:,None]*(1-u)+tr[i+1][:,None]*u;Y=np.arange(600)[:,None]
    x0=np.clip(X.astype(int),0,898);f=(X-x0)[...,None];s=b[Y,x0]*(1-f)+b[Y,x0+1]*f;st.append(s/s.mean())
W=74*14;a=np.zeros((512,W,3),np.float32)
for k in range(14):
    s=st[(k*5)%len(st)];s=np.roll(s,-18,1)if 0 else s;o=R.integers(0,88);z=s[o:o+512].copy()
    m=np.linspace(0,1,64)[:,None,None];z[-64:]=z[-64:]*(1-m)+z[0:1]*m;a[:,k*74:k*74+74]=z*R.uniform(.9,1.08)
a=arr(img(np.clip(a/2,0,1)).resize((S,512),3))*2;a=(a-a.mean())*.8+a.mean()
a=mugre(a,.14,60)*(1-np.clip(ruido(512,S,3)-2.4,0,1)*.25)[...,None];T['lamas']=media(a,'a2aab0',.35)
# revestimiento azul del anden (w19): placas recortadas de la foto, puestas como en la estacion
m=arr(recta('w19',[(195,1180),(760,1263),(760,1599),(195,1651)],1130,820));K=lambda x0,y0,x1,y1:m[int(y0*1.292):int(y1*1.292),int(x0*1.181):int(x1*1.181)]
P=dict(o=K(60,14,420,62),g=K(470,14,800,62),w=K(245,96,600,140),s=K(435,168,780,220),b=K(35,168,395,220),c=K(215,248,570,298),n=K(20,328,370,376),N=K(210,402,560,450),m=K(400,328,760,374),d=K(45,482,380,530),D=K(45,558,470,608))
FI=['gwog','wbws','sbcw','bcmb','ncbN','bNmd','dDcN','DdND','NDdD','DdDN']
H=896;a=np.zeros((H,S,3),np.float32);a[:]=(.10,.11,.12)
a[0:20]=(.16,.17,.18);a[20:62]=(.20,.46,.24);a[65:128]=(.80,.80,.36);rh=(H-128)/10
for r,fl in enumerate(FI):
    y0=int(128+r*rh)+2;y1=int(128+(r+1)*rh)-1
    for k,q in enumerate(fl):
        z=img(P[q]).resize((254,y1-y0),3);z=arr(z);z=z*R.uniform(.9,1.06)
        if R.random()<.5:z=z[:,::-1]
        x0=k*256+[0,128,64,192][r%4]
        if R.random()<.06:z=arr(img(np.clip(tejer(c,y1-y0,254,60),0,1)))*.55 # placa caida: se ve el hormigon
        a[y0:y1,(np.arange(254)+x0)%S]=z
    a[y0-2]=(.55,.6,.64)
a*=(1-chorreo(H,S,34,.5))[...,None];a=mugre(a,.16,45);a*=(1-.35*np.linspace(0,1,H)[:,None,None]**5);a+=np.maximum(ruido(H,S,1.1)-2.6,0)[...,None]*.12
T['mosaico']=np.clip(a*1.3,0,1)
# trozos grises/negros de los portales (forma y colores de w07)
w=arr(foto('w07').crop((1500,110,1650,360)));Q=w.reshape(-1,3);l=Q.mean(1);pal=[Q[(l>=lo)&(l<hi)].mean(0) for lo,hi in((0,.07),(.1,.16),(.24,.5))];pal=[p*.55+p.mean()*.45 for p in pal];print('tonos',pal)
n=26;G=512;pts=np.array([((i+R.uniform(.12,.88))/n*G,(j+R.uniform(.12,.88))/n*G) for i in range(n) for j in range(n)])
yy,xx=np.mgrid[0:G,0:G];d1=np.full((G,G),1e9);d2=d1.copy();id=np.zeros((G,G),int)
for k,(py,px) in enumerate(pts):
    dy=np.abs(yy-py);dy=np.minimum(dy,G-dy);dx=np.abs(xx-px);dx=np.minimum(dx,G-dx);q=np.hypot(dx,dy);c1=q<d1;d2=np.where(c1,d1,np.minimum(d2,q));id=np.where(c1,k,id);d1=np.where(c1,q,d1)
co=np.array([pal[R.choice(3,p=[.2,.42,.38])]*R.uniform(.85,1.15) for _ in pts],np.float32)
a=co[id];a=a*np.clip((d2-d1)/1.6,0.35,1)[...,None];a=arr(img(a*2).resize((S,S),3));a=mugre(a,.12,50);T['moteado']=np.clip(a*1.3,0,1)
# granito negro (w04)
k=plano(arr(foto('w04').crop((1330,1928,2180,2048))),60);a=tejer(k,S,S,116)
a=(a-a.mean())*1.6+a.mean()
for i in range(4):a[i*256:i*256+3]*=2.2
for i in range(2):a[:,i*512:i*512+3]*=1.9
T['negro']=media(a*(1+np.clip(ruido(S,S,60),0,3)*.3)[...,None],'26272a',.4)
# plancha pintada del techo del acceso (w06)
e=plano(arr(foto('w06').crop((160,320,560,430)).resize((1000,275),3)),60);a=mugre(tejer(e,S,S,240),.11,45);a*=(1-chorreo(S,S,30,.25))[...,None]
T['metal']=media(a,'a2a9ad',.4);T['PZ_MET']=media(a,'e4e4e4',.2)
# baldosa estriada de la vereda (w06)
D=lambda a,b:(1600+a*.554,3400+b*.554)
v=arr(recta('w06',[D(150,314),D(860,193),D(1210,444),D(441,587)],900,900))[8:746,8:]
v=plano(arr(img(v).resize((S,S),3)),130)
for ax in(0,1): # costura: mezcla del borde con el otro lado
    z=np.moveaxis(v,ax,0);q=70;f=(np.linspace(0,.5,q)[:,None,None]);ini=z[:q].copy();fin=z[-q:].copy();z=z.copy();z[-q:]=fin*(1-f)+ini[::-1]*f;z[:q]=ini*(.5+f)+fin[::-1]*(.5-f);v=np.moveaxis(z,0,ax)
T['PZ_BAL']=media(mugre(v,.1,80),'acacac',.45)
for k,a in T.items():
    im=img(a);im.save(f'../../img/tex/metro/{k.lower()}.jpg',quality=88);print(k,im.size)

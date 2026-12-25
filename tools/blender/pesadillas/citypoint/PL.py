# El Pliegue: la que se pegó al muro para que no la vieran. Un cuerpo prensado que se levanta del piso doblez por doblez. 20 u = 1 m, frente +Y
from chico import *; import chico; _T=chico._T
limpia(); rn=np.random.RandomState(14); T0=time.time(); AS=[]; H=float(os.environ.get('H',.17)); VE=os.environ.get('VE',''); BM=base_manos()
MA_=[('caucasian-female-young',.5),('asian-female-young',.4),('universal-female-young-averagemuscle-minweight',1)]
PLA='PL_PLANA' in os.environ; NM='pz' if PLA else 'pl'   # PL_PLANA=1: estirada en el piso, como pasa bajo las puertas
if not PLA: C=Escultura((-20,-9,-1),(20,20,50),H)
# recorrido del cuerpo visto de lado: abajo todavía es un montón doblado, arriba ya está de pie
PV=np.array([(-5.2,.7),(4.0,1.9),(-4.6,4.3),(3.9,8.2),(-3.6,13.6),(3.2,19.8),(-2.2,26.2),(1.6,32.6),(1.2,38.6)]); sg=np.linalg.norm(np.diff(PV,axis=0),axis=1)
if PLA: PV=np.stack([np.r_[0,np.cumsum(sg)]*.995-sg.sum()/2-4,np.array([.45,.95,.5,1.0,.5,.95,.5,.8,.7])],1); sg=np.linalg.norm(np.diff(PV,axis=0),axis=1); C=Escultura((-20,PV[0,0]-3,-1),(20,PV[-1,0]+16,7),H)
UV=np.r_[0,np.cumsum(sg)]; LT=UV[-1]
ug=np.linspace(0,LT,900); yz=np.stack([np.interp(ug,UV,PV[:,k]) for k in(0,1)],1); s_=.55/(ug[1]); yz=gaussian_filter(yz,(s_,0),mode='nearest'); tg=np.gradient(yz,axis=0); tg/=np.linalg.norm(tg,axis=1)[:,None]
def cam(u): u=np.clip(u,0,LT); return np.stack([np.interp(u,ug,yz[:,k]) for k in(0,1)],-1),np.stack([np.interp(u,ug,tg[:,k]) for k in(0,1)],-1)
def pon(x,u,d=0):
    """x a lo ancho, u a lo largo de la hoja, d: cuánto sobresale hacia adelante"""
    if PLA: x,d=-np.asarray(x),-np.asarray(d)   # de espaldas al piso, la cara hacia el techo
    p,t=cam(u); return np.stack([np.broadcast_to(x,np.shape(u)).astype('f8'),p[...,0]+t[...,1]*d,p[...,1]-t[...,0]*d],-1)
E0=3.0; c=Cuerpo(MA_,donde=(0,0,0),largo=dict(neck01=1.3,neck02=1.3),esc=E0); zp=c.P[:,2].min(); zc=c.J['neck02'][2]; KU=(LT-1.0)/(zc-zp)
SS=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1)); FD=lambda z:SS((z-c.J0z[0])/(c.J0z[1]-c.J0z[0]))*(1-SS((z-c.J0z[2])/(c.J0z[3]-c.J0z[2])))
c.J0z=(c.J['spine04'][2]-1.0,c.J['spine03'][2]+1.5,c.J['neck01'][2]-1.6,c.J['neck02'][2]-.3)
def dob(P): P=np.array(P,'f8'); return pon(P[:,0]*1.02,(P[:,2]-zp)*KU,(P[:,1]-.3)*.20*np.maximum(FD(P[:,2]),.12)+.42*FD(P[:,2])-.04*(1-FD(P[:,2])))
ll=c.lleva; c.lleva=lambda P,W:dob(ll(P,W)); c.P=dob(c.P); J0={k:np.array(v) for k,v in c.J.items()}; c.J={k:dob(v[None])[0] for k,v in J0.items()}; print('largo desdoblada',LT/20,'m; estira',KU)
def tronco(C):
    c.nube(C,quita=('head','jaw','wrist','lowerarm','upperarm','neck03','neck02','upperleg','lowerleg','foot','pelvis','root'),k=1.1); c.costillas(C,10,5.1,2.0,r=.085,k=.09,fin=20,sale=.05,abre=lambda m,i,sd:m[~np.isnan(m).any(1)])
    for s in(-1,1):   # clavículas, cadera y huesos largos, marcados como flor prensada
        C.linea(suave([pon(np.array(s*a),np.array(LT*b),.45) for a,b in((.5,.915),(2.4,.925),(5.0,.915),(7.4,.90))],5),np.interp(np.linspace(0,1,16),[0,.5,1],[.42,.30,.40]),.35)
        C.linea(suave([pon(np.array(s*a),np.array(LT*b),.35) for a,b in((.8,.565),(2.6,.585),(4.6,.560),(4.9,.525))],5),.38,.6)
        C.linea(suave([pon(np.array(s*a),np.array(LT*b),.30) for a,b in((4.3,.52),(3.9,.42),(3.4,.31),(3.5,.29))],6),np.interp(np.linspace(0,1,19),[0,.15,.8,1],[.75,.45,.5,.8]),1.1)
        C.linea(suave([pon(np.array(s*a),np.array(LT*b),.25) for a,b in((3.5,.275),(3.7,.18),(3.2,.07))],6),np.interp(np.linspace(0,1,13),[0,.15,.8,1],[.75,.42,.36,.5]),1.0); C.eli(pon(np.array(s*3.5),np.array(LT*.285),.5),(.9,.7,.9),k=.8)
    C.linea(pon(np.zeros(40),np.linspace(LT*.60,LT*.90,40),.38),.20+.07*np.sin(np.arange(40)*1.6),.5)
tronco(C)
# la hoja: piel tirante entre las piernas y a los lados, festoneada en cada doblez
BD=lambda u:np.interp(u/LT,[0,.10,.22,.36,.50,.62,.72,.82,.90,.935,1],[11.5,11.8,10.2,8.6,7.6,6.6,6.4,7.8,8.8,4.2,1.5])
fes=lambda u:np.abs(((np.interp(u,UV,np.arange(len(UV))))%1)-.5)*2     # 1 en el doblez, 0 al medio
def hoja(C):
    US=np.arange(.2,LT,.55)
    for i,u in enumerate(US):
        b=BD(u)*(1-.13*(1-fes(u))**1.0)*(1+.035*math.sin(u*2.7)); x=np.linspace(-b,b*(.97+.03*math.sin(u)),64); C.linea(pon(x,np.full(64,u)+.18*np.sin(x*.9+u*.3),.10*np.sin(x*2.1+u*.8)),.36,.45)
    for u in UV[1:-1]:   # cada doblez lleva un hueso que asoma por los costados
        b=BD(u)*1.0; x=np.linspace(-b-1.0,b+1.1,30); p=pon(x,np.full(30,u)); C.linea(p,np.interp(np.linspace(0,1,30),[0,.06,.2,.5,.8,.94,1],[.07,.34,.36,.26,.36,.34,.07]),.35); [AS.append((p[a],r)) for a,r in((slice(0,5),np.linspace(.07,.36,5)),(slice(-5,None),np.linspace(.36,.07,5)))]
        for x_ in(-b*.94,b*.94): C.eli(pon(np.array(x_),np.array(u)),(.62,.50,.50),k=.35)
    for s in(-1,1): e=pon(s*np.array([BD(u)*(1-.13*(1-fes(u))) for u in US]),US); C.linea(e,.34+.09*np.sin(np.arange(len(e))*1.1),.4)
hoja(C)
# brazos plegados como resorte: tiras planas con el hueso al medio
FS=BM['suelta'](.86,(1.35,1.3,1.2)); PZ=[]; AB=[]; CU=C   # cada brazo aparte y cerrado: se estira sin rajar la hoja
for s in(-1,1):
    if not PLA: C=Escultura((min(0,s*19),-5,6),(max(0,s*19),19,42),H*.9); PZ.append(C); C.eli(c.J['upperarm01.R' if s>0 else 'upperarm01.L'],(1.0,.8,1.1),k=.6)
    S=c.J['upperarm01.R' if (s>0)!=PLA else 'upperarm01.L']; q=np.array([S*[.9,1,1],(s*13.0,S[1]+2.2,S[2]-3.6),(s*8.6,S[1]+5.4,S[2]-8.0),(s*14.2,S[1]+8.0,S[2]-11.6),(s*10.2,S[1]+11.2,S[2]-14.6)]) if s>0 else np.array([S*[.9,1,1],(s*12.6,S[1]+1.6,S[2]-4.6),(s*8.8,S[1]+4.2,S[2]-9.6),(s*13.4,S[1]+6.0,S[2]-14.4),(s*10.4,S[1]+8.4,S[2]-19.0)])
    if PLA: q=np.array([S*[.9,1,1],(s*12.4,S[1]+2.6,.9),(s*8.0,S[1]+7.4,.8),(s*11.6,S[1]+12.6,.9),(s*8.6,S[1]+17.6,.9)]) if s>0 else np.array([S*[.9,1,1],(s*11.8,S[1]+1.2,.9),(s*8.8,S[1]+5.4,.8),(s*12.6,S[1]+9.0,.9),(s*10.2,S[1]+13.4,.9)])
    n=90; k_=np.linspace(0,1,n); P_=np.stack([np.interp(k_,np.linspace(0,1,5),q[:,i]) for i in range(3)],1); P_=gaussian_filter(P_,(1.6,0),mode='nearest'); w=np.interp(k_,[0,.2,.8,1],[2.3,1.9,1.5,1.0])*np.interp(k_,[0,.17],[.22,1]); up=np.array((0,1.,0)) if PLA else np.array((0,.62,.78)); pe=np.abs((k_*4)%1-.5)*2
    for j in range(n): a=w[j]*(.86+.14*pe[j]); f=np.linspace(-1,1,14)[:,None]; C.linea(P_[j]+up*f*a,.30,.4)
    C.linea(P_,.44+.10*np.cos(k_*4*2*np.pi),.4)
    for j in(1,2,3): m=P_[int(j/4*(n-1))]; C.linea([m-up*2.0,m-up*1.2,m+up*1.2,m+up*2.1],[.07,.36,.36,.07],.3); AB.append(([m-up*2.0,m-up*1.3],[.07,.34])); AB.append(([m+up*1.3,m+up*2.1],[.34,.07]))
    mu=P_[-1]; ad=V3(s*.15,.98,-.05) if PLA else V3(s*.25,.62,-.55); dm=(0,0,1) if PLA else (0,.62,.72); JJ=mano_en(C,mu,ad,V3(*dm),s,3.3,BM['piso'](.9,.8) if PLA else FS,.5); nudos(C,JJ,mu,.20,dm); garra(C,JJ,.6,.13,.1,AB,dm)
C=CU
if PLA: AS+=AB
# rostro prensado, inclinado hacia quien mira
hj=pon(np.array(0.),np.array(LT))+(V3(0,3.7,.45) if PLA else V3(0,.5,1.6)); F1=[('caucasian-female-young',.5),('asian-female-young',.45),('universal-female-young-minmuscle-minweight',1),('head-oval',.7),('l-cheek-volume-decr',.7),('r-cheek-volume-decr',.7),('l-cheek-bones-incr',.7),('r-cheek-bones-incr',.7),('x-cau-eye-left-closure',1),('x-cau-eye-right-closure',1),('x-cau-eyebrows-left-inner-up',1),('x-cau-eyebrows-right-inner-up',1),('mouth-angles-down',.4)]
AP=.42 if PLA else .66; ES=2.7; Rh=np.array(Euler([R(86),R(9),R(180)] if PLA else [R(-20),R(6),R(-9)]).to_matrix()); p1,n1_,d_,OJ=cabeza(F1,2); p1=(p1*[1.04,AP,1.04])@Rh.T*ES+hj; n1_=n1_/[1.04,AP,1.04]; n1_/=np.linalg.norm(n1_,axis=1)[:,None]; n1_=n1_@Rh.T; G=lambda x,y,z:Rh@np.array((x*1.04,y*AP,z*1.04))*ES+hj
nk=suave([pon(np.array(0.),np.array(LT-7)),pon(np.array(0.),np.array(LT-3)),G(0,-.15,-.6),G(0,-.1,0)],8).astype('f8')
def cue(C): [C.linea(nk+[dx,0,0],np.linspace(.75,.62,len(nk)),.7) for dx in(-.85,-.3,.3,.85)]; [C.linea(suave([pon(np.array(s*.5),np.array(LT-5.5),.55),(pon(np.array(s*.7),np.array(LT-2.5),.75)+G(s*.42,-.1,-.7))/2,G(s*.50,-.15,-.45)],6),.26,.45) for s in(-1,1)]
def pone(C): cue(C); C.nube(p1,n1_,.35,(G(0,-.05,-.95),Rh@np.array((0,.3,.95))),borde=1.); C.eli(G(0,-.05,-.1),(1.2,.95,1.5),k=.5)
pone(C)
zc_=c.J['spine02']; ch=pon(np.array(0.),np.array(LT*.835),.5); print('pecho',ch); uc=LT*.835; [C.linea(np.array([pon(np.array(f*1.15*math.cos(a)),np.array(uc+f*1.75*math.sin(a)),1.05) for a in np.linspace(0,6.29,24)]),.62,.15,resta=True) for f in(.15,.45,.75,1.0)]; C.linea(np.array([pon(np.array(1.85*math.cos(a)),np.array(uc+2.45*math.sin(a)),.62) for a in np.linspace(0,6.3,24)]),.30+.06*np.sin(np.arange(24)*2.),.35); LUZ=[(ch,1.4)]
if VE and PLA: ver(C,NM,[(20,40,95,0,2,0),(90,8,95,0,2,0),(0,80,95,0,2,0)],760,620); sys.exit()
if VE and VE!='1': C=PZ[int(VE)-2]
if VE: ver(C,'pl',[(0,8,115,0,21,0),(35,12,115,0,21,0),(90,6,115,0,21,0),(180,10,115,0,21,0),(18,6,42,0,36,-4),(65,30,115,0,21,0)],620,760); print(round(time.time()-T0)); sys.exit()
import fin,comun,pickle
if PLA: _de=chico.dentro; chico.dentro=lambda P,q,n,r=6.8:_de(P,q,n,r)&(np.abs(P[:,0])<5.6)   # las manos quedan más allá de la cabeza
def coser(Q): tronco(Q); [C_ for C_ in ()]; hoja(Q)
to=lambda **k:tono2((.43,.385,.325),(.185,.140,.118),(.024,.014,.013),**k); cu=asta(AS,1.3); crz=lambda P:np.clip(1.7-np.linalg.norm((P-ch)/[1.0,1.0,1.35],axis=1)/1.7,0,1)
nq,nn=G(0,-.02,-.86).astype('f8'),(Rh@np.array((0,-.18,1.))).astype('f8'); nn/=np.linalg.norm(nn); to0=to
def to(**k):   # cerca del corte los dos lados llevan el mismo tono: no se ve la unión
    b=to0(**k)
    def f(P,*a): c=b(P,*a); d=np.abs((P-nq)@nn); w=(np.clip(1.15-d/1.5,0,1)*.85)[:,None]; return c*(1-w)+np.array((.25,.205,.172))*w
    f.hueso,f.crudo=b.hueso,b.crudo; return f
[saca2(B,to(),'pl_m%d'%i,cuerno=asta(AB,1.3)) for i,B in enumerate(PZ)]; saca2(C,to(crudo=crz),NM+'_c',cuerno=cu,corta=lambda P:fuera(P,nq,nn,60)|((np.abs(P[:,0])>5.6) if PLA else False)); del C
cara_fina(NM+'_h',G,OJ,Rh,ES,pone,to(),nq,nn,coser,lado=8.0,r=60,ojera=.8,color_o=(.075,.030,.034),labio=(.15,.050,.045))
v,f,k=comun.saco(ch,1.35,4,5,(.95,.20,1.45)); v=np.array(v,'f8'); v=pon(v[:,0]-ch[0],uc+v[:,2]-ch[2],.42+v[:,1]-ch[1]).astype('f4'); L=[]
for i in range(74):   # pelo mojado que baja pegado a la espalda y se dobla con ella
    a=rn.uniform(-1.9,1.9); b=G(math.sin(a)*.70,-.14-.62*math.cos(a)*.9,.42+.32*math.cos(a)); x0=a*2.0+rn.normal(0,.5); uu=np.linspace(LT-1.5,LT*rn.uniform(.50,.74),16); w=pon(x0*np.interp(uu,[LT*.5,LT],[1.5,.72])+.35*np.sin(uu*.35+i),uu,-.62-rn.uniform(0,.35)); q=suave(np.vstack([[b],[G(math.sin(a)*.80,-1.05,-.15)],w]),4).astype('f8')
    if PLA: h=G(0,0,.3); ra=np.linspace(0,1,14)[:,None]; l=rn.uniform(5,9.5); a=a*1.25; dr=np.array([[-math.sin(a),math.cos(a)*.75,0]]); q=suave(np.vstack([[b],h*[1,1,0]+dr*(2.3+ra*l)+np.array([[0,-1.,0]])*ra**2*l*.6+np.array([[0,0,1]])*(.45-.15*ra+.5*np.exp(-ra*6))]),3).astype('f8')
    comun.mechas(q,np.linspace(0,1,len(q)),lambda k:(np.zeros((len(k),4)),np.zeros((len(k),4))),rn,3,.30,.30,L,onda=.05)
P_=comun.junta(L); pickle.dump([('luz',(v,f,k)),('pelo',(P_[0],P_[1],P_[2],comun.peina(L,P_[3]),comun.tex_mechas((512,1024),3)))],open(NM+'_x.pkl','wb')); print('esculpida',round(time.time()-T0))

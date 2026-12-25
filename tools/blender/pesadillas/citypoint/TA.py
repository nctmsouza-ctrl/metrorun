# El Tabique: el que sujetó la puerta con el cuerpo. Se fue haciendo muro: revoque de piel y, donde se cayó, carne puesta como ladrillo. 20 u = 1 m, frente +Y
from chico import *; import chico; _T=chico._T
limpia(); rn=np.random.RandomState(5); T0=time.time(); AS=[]; H=float(os.environ.get('H',.2)); VE=os.environ.get('VE',''); BM=base_manos()
C=Escultura((-23,-12,-1),(23,17,48),H)
MX=lambda z:np.interp(z,[0,6,16,28,36,44],[18.6,19.2,19.4,20.2,20.6,19.0]); YC=lambda z:np.interp(z,[0,14,30,44],[-1.6,-.6,.6,1.6]); YA=lambda z:np.interp(z,[0,8,20,32,44],[5.6,5.9,5.2,4.9,3.9]); ZT=lambda x:44.4-6.5*(np.abs(x)/20)**2.6
fr=lambda x,z:YC(z)+YA(z)*np.sqrt(np.clip(1-(np.abs(x)/MX(z))**5,.02,1)); at=lambda x,z:YC(z)-YA(z)*np.sqrt(np.clip(1-(np.abs(x)/MX(z))**5,.02,1))
AB=[]
def muro(C,B=None):   # B: escultura aparte para los antebrazos, así se mueven sin arrastrar el muro
    global parche,HZ,AZ,OZ,PA_,ES,Rh,hj,OJ,G,nk
    # el bloque
    for z in np.arange(4.2,42,1.5):
        for x in np.arange(-19,19.1,1.9):
            if abs(x)<MX(z)-1.2 and z<ZT(x)-1.6: a,b=at(x,z)+1.8,fr(x,z)-1.8; C.linea([(x,a,z),(x,b,z)],1.8,.9)
    for y_ in(-2.2,0,2.2,4.0): xs=np.linspace(-18.4,18.4,40); C.linea(np.c_[xs,np.full(40,y_*.9+.6),ZT(xs)-2.0+.25*np.sin(xs*.9)],2.0,1.4)
    for s in(-1,1): C.linea([(s*18.4,1.0,38),(s*18.6,.8,30),(s*18.4,.2,18),(s*17.8,-.4,7)],[2.6,3.2,2.8,2.4],1.6)
    # parches donde se cayó la piel: ladrillos de músculo en hiladas trabadas
    PA_=[('f',-3.6,14.5,8.2,7.0),('f',12.0,9.0,6.6,5.0),('f',5.4,21.0,5.4,4.0),('a',-8.0,20.5,9.4,8.0),('a',9.4,20.5,8.4,9.0)]
    def parche(x,z,l):
        x,z=np.asarray(x,'f8'),np.asarray(z,'f8'); m=np.full(np.broadcast(x,z).shape,-9.); r=ruido3(np.c_[np.ravel(x)*.16,np.ravel(z)*.16,np.full(np.size(x),3. if l=='f' else 8.)]).reshape(m.shape)
        for q,a,b,u,v in PA_:
            if q==l: m=np.maximum(m,1-np.sqrt(((x-a)/u)**2+((z-b)/v)**2)+r*.55)
        return m
    HZ,AZ,OZ=2.05,4.7,[]; rn=np.random.RandomState(5)
    for l,sup,sg in(('f',fr,1),('a',at,-1)):
        for j in range(20):
            z=4.4+j*HZ
            for i in range(-6,7):
                x0=i*AZ+(AZ/2 if j%2 else 0); xs=np.linspace(x0-AZ/2+.62,x0+AZ/2-.62,6); 
                if (parche(xs,np.full(6,z),l)<.10).sum()>2 or np.abs(xs).max()>MX(z)-.6: continue
                C.linea(np.c_[xs,sup(xs,np.full(6,z))+sg*.35,np.full(6,z)],1.22,.25,resta=True)
    for l,sup,sg in(('f',fr,1),('a',at,-1)):
        for j in range(20):
            z=4.4+j*HZ
            for i in range(-6,7):
                x0=i*AZ+(AZ/2 if j%2 else 0); xs=np.linspace(x0-AZ/2+.72,x0+AZ/2-.72,9); 
                if (parche(xs,np.full(9,z),l)<.10).sum()>3 or np.abs(xs).max()>MX(z)-.6: continue
                h=rn.uniform(-.35,.18); e=np.linspace(-1,1,9); 
                for dz in(-.34,.0,.34): p=np.c_[xs,sup(xs,np.full(9,z))+sg*(-.75+h),np.full(9,z+dz)+.07*np.sin(xs*1.7+j)]; C.linea(p,(.70 if dz==0 else .52)*(1-.18*e**4),.16)
                OZ.append((x0,float(sup(np.array(x0),np.array(z))),z))
    # la piel cuelga en pliegues parejos, como hiladas
    for l,sup,sg in(('f',fr,1),('a',at,-1)):
        for j,z in enumerate(np.arange(6,41,3.4)):
            xs=np.linspace(-17.5,17.5,60); zz=z-.9*np.cos(xs/17.5*1.4)+.6*ruido3(np.c_[xs*.13,np.full(60,j*1.7),np.zeros(60)]); w=np.clip(.05-parche(xs,zz,l),0,1)*3; r=.75*np.clip(w,0,1)*(.6+.5*np.sin(xs*.21+j*2.1)**2)+.02; C.linea(np.c_[xs,sup(xs,zz)-sg*.35,zz],r,.9)
    # ruedo de piel sobre los pies
    for ix_,x in enumerate(np.arange(-17.8,17.9,.72)):
        for sg,sup in((1,fr),(-1,at)): l=2.5+1.3*math.sin(x*.55+sg)+.7*math.sin(x*1.7+2*sg)+rn.uniform(-.45,.45); y=float(sup(np.array(x),np.array(6.))); C.linea([(x,y-sg*.9,6.5),(x+rn.normal(0,.2),y-sg*.4,4.4),(x+rn.normal(0,.4),y-sg*.5,max(.9,4.2-l))],[1.0,.66,.30],.75)
    FA=mano_real([(6,8,8),(3,8,8),(2,8,8),(3,10,10),(6,14,14)],(34,15,3,-8,-22),(1.25,1.15,1.05),1.02,(0,0,0),(1.25,1.0,1.0),corte=-.05); PI=BM['piso'](4.6,3.4,gr=1.2,al=(.9,.85,.8))
    for s in(-1,1):
        # antebrazos parados contra una puerta que ya no está
        zc,zm=(15.5,29.0) if s>0 else (13.0,25.0); xc,xm=s*14.6,s*(11.8 if s>0 else 13.2); co=V3(xc,fr(xc,zc)+1.0,zc); mu=V3(xm,fr(xm,zm)+2.6,zm); ho=V3(s*17.6,2.6,35.5)
        C.linea(suave([ho+V3(-s*3,-1,2),ho,(ho+co)/2+V3(s*1.6,1.6,0),co],6),np.interp(np.linspace(0,1,19),[0,.3,.7,1],[3.0,3.6,3.0,2.2]),2.0); C.musc(ho+V3(0,2,-2),co,2.7,.4,(s*.25,.25,0),.8,1,7,3+s);
        if B is not None: B.musc(co+V3(0,-.3,-.6),mu,3.0,.55,(s*.1,.25,0),.7,1,8,8+s); B.linea([(co+mu)/2,mu,mu+V3(0,.1,1.2)],[1.6,1.45,1.3],1.0); B.eli(co+V3(0,-.2,-.5),(2.0,1.9,2.1),k=1.0); B.linea([co+V3(0,-.2,-.5),co+(mu-co)*.35],[1.9,1.7],1.0); JJ=mano_en(B,mu,V3(-s*.06,.10,.99),V3(0,-1,.1),s,4.4,FA,.7); nudos(B,JJ,mu,.30,(0,-1,.1)); garra(B,JJ,.35,.20,.05,AB,(0,-1,.1))
        an=V3(s*9.6,2.0 if s>0 else -1.8,2.9); C.linea([an+V3(0,-1,5),an],[3.6,2.7],1.6); JJ=mano_en(C,an,V3(s*.16,.94,-.3),(0,0,1),s,4.6,PI,.8); nudos(C,JJ,an,.30); garra(C,JJ,.35,.24,.1,AS)
    # cabeza en medio del muro, la frente contra la puerta
    hj=V3(.4,8.0,31.6); F1=[('african-male-young',.3),('caucasian-male-old',.6),('universal-male-young-maxmuscle-averageweight',1),('head-square',.7),('l-cheek-volume-decr',.4),('r-cheek-volume-decr',.4),('x-cau-eyebrows-left-inner-up',.6),('x-cau-eyebrows-right-inner-up',.6),('x-cau-eye-left-closure',.75),('x-cau-eye-right-closure',.75),('mouth-angles-down',.7),('nose-scale-horiz-incr',.5)]; F1=[q for q in F1 if q[0] in _T]
    ES=3.8; Rh=np.array(Euler([R(-24),R(5),R(-8)]).to_matrix()); p1,n1_,d_,OJ=cabeza(F1,0); p1=p1@Rh.T*ES+hj; n1_=n1_@Rh.T; G=lambda x,y,z:Rh@np.array((x,y,z))*ES+hj; nk=suave([V3(.3,1.4,31.6),V3(.4,4.6,32.0),hj],10).astype('f8')
    def cue(C):
        C.linea(nk,np.linspace(3.6,2.5,len(nk)),2.0); C.eli((.4,float(fr(np.array(.4),np.array(31.6)))-.4,31.4),(5.8,2.5,5.6),k=2.4)
        for a in np.radians([-82,-64,63,88,112,-106,146,-138,171]): b=G(.70*math.sin(a),-.30,.05+.85*math.cos(a)); b=b+V3(-math.sin(a)*.5,-.5,-math.cos(a)*.5); e=V3(b[0]+math.sin(a)*6.4,0,b[2]+math.cos(a)*5.8); e[1]=fr(e[0],min(e[2],41))-.05; m=(b*.55+e*.45); m[1]=e[1]+1.15; C.linea(suave([b,m,e],7),np.linspace(.55,.16,15),1.3)
    def pone(C): C.nube(p1,n1_,.5,(G(0,-.05,-.98),Rh@np.array((0,.3,.95))),borde=1.); C.eli(G(0,-.05,-.1),(1.3,1.6,1.5),k=.5)
    cue(C); pone(C)
    # espinazo y omóplatos detrás del revoque
    for z in np.arange(8,41,1.7):
        y=float(at(np.array(.0),np.array(z))); C.eli((-.4,y-.1,z),(1.0,.95,.75),k=.7); C.linea([(-1.9,y+.3,z),(1.1,y+.3,z)],[.35,.35],.5)
    for s in(-1,1):
        C.eli((s*7.6-.4,float(at(np.array(s*7.6),np.array(34.6)))+.55,34.6),(4.2,1.5,3.6),k=1.6); q=[(s*x-.4,float(at(np.array(s*x),np.array(z)))-.15,z) for x,z in((3.6,37.5),(3.2,33.5),(5.4,28.6),(9.4,33.0),(13.2,37.6))]; C.linea(suave(q,6),.62,1.1); C.linea(suave([q[0],((q[0][0]+q[4][0])/2,q[0][1]-.4,38.4),q[4]],6),.55,1.0)
B=Escultura((-23,0,6),(23,17,46),H*.85); muro(C,B)
bk=V3(-6.6,at(-6.6,19.),19.); [C.eli(bk+V3(dx,.4,dz),(2.7,2.4,1.25),k=.3,resta=True) for dx,dz in((-1.0,1.1),(1.1,-1.0),(-.6,-.9),(1.0,1.0))]; LUZ=[(bk+V3(0,1.9,0),1.9)]
if VE=='b': C=B
if VE: ver(C,'ta',[(0,8,125,0,21,0),(35,16,125,0,21,0),(90,10,125,0,21,0),(180,12,125,0,21,0),(14,8,52,0,30,-5),(215,24,125,0,21,0)],760,640); print(round(time.time()-T0)); sys.exit()
import fin,comun,pickle
def ladr(P):
    o=np.zeros(len(P)); x,y,z=P.T
    for l,sup,sg in(('f',fr,1),('a',at,-1)): h=(y-sup(x,z))*sg; o=np.maximum(o,np.clip((parche(x,z,l)-.02)*7,0,1)*np.clip((.55-h)/.3,0,1)*np.clip((h+2.6)/.4,0,1)*(np.abs(x)<MX(z)-.8))
    return np.maximum(o,np.clip(1.5-np.linalg.norm(P-bk,axis=1)/3.0,0,1))
to=lambda **k:tono2((.40,.365,.31),(.185,.155,.135),(.030,.020,.018),**k); cu=asta(AS,1.2)
nq,nn=V3(.4,6.6,31.8).astype('f8'),V3(0,1,0).astype('f8'); saca2(B,to(),'ta_m0',cuerno=asta(AB,1.2)); del B; saca2(C,to(crudo=ladr),'ta_c',cuerno=cu,corta=lambda P:fuera(P,nq,nn,6.6)); del C
cara_fina('ta_h',G,OJ,Rh,ES,lambda Q:None,to(),nq,nn,muro,lado=9.0,h=.055,r=6.9,ojera=.6,color_o=(.075,.045,.040))
pickle.dump([('luz',comun.saco(bk+V3(0,1.9,0),1.9,2,5,(1.35,.9,.9)))]+[('ojo',o) for o in ojos(G,OJ,ES,(0,9,-3))],open('ta_x.pkl','wb')); print('esculpida',round(time.time()-T0))

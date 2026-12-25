# El Ovillo: el que se hizo bolita bajo una mesa esperando que pasara. OV_CIERRA=1 lo esculpe cerrado. 20 u = 1 m, frente +Y
from chico import *
limpia(); rn=np.random.RandomState(9); T0=time.time(); AS=[]; H=float(os.environ.get('H',.17)); VE=os.environ.get('VE',''); CI='OV_CIERRA' in os.environ; NM='oc' if CI else 'ow'
MA_=[('asian-male-young',.5),('caucasian-male-young',.4),('universal-male-young-maxmuscle-averageweight',1)]; no=('jaw','shoulder','upperarm','lowerarm','wrist','upperleg','lowerleg','foot'); BM=base_manos()
if CI:
    C=Escultura((-12,-12,-1),(12,12,19.5),H); ce=V3(0,0,8.7); RR=8.1
    # lomo: el círculo entero menos una rendija adelante. a = ángulo desde la nuca (adelante arriba) hacia atrás y abajo
    A=np.radians(np.linspace(18,322,13)); LO=[(ce+RR*V3(0,math.cos(a),math.sin(a)),V3(0,math.cos(a),math.sin(a)),V3(0,-math.sin(a),math.cos(a))) for a in A]; AN=np.interp(np.linspace(0,1,13),[0,.12,.5,.88,1],[5.2,6.9,7.7,6.9,5.0])
else:
    C=Escultura((-20,-22,-1),(20,24,29),H); q=suave([(0,6.2,19.6),(0,2.6,22.4),(0,-2.8,23.2),(0,-8.4,20.8),(0,-12.4,15.6),(0,-13.6,9.4),(0,-12.0,4.2)],8); n=len(q); ix=np.linspace(2,n-1,12).astype(int); T=np.gradient(q,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; LO=[(q[i].astype('f8'),np.cross([1,0,0],T[i])*np.sign(np.cross([1,0,0],T[i])@(q[i]-V3(0,-2,11))),T[i].astype('f8')) for i in ix]; AN=np.interp(np.linspace(0,1,12),[0,.2,.5,.85,1],[5.6,8.0,9.0,8.4,6.4])
# placas: costillas soldadas que se montan una sobre otra, como un chanchito de tierra
def placa(C,p,nn,t,an,i,N):
    nn=nn/np.linalg.norm(nn); ar=np.radians(np.linspace(-84,84,19)); cu_=(.92 if CI else .80); pr=[]
    for k in range(6):
        u=k/5; sube=((.95 if CI else 1.5)*u**1.4-.6); L_=2.75 if CI else 3.5; p0=p+t*(u-.35)*L_
        lin=np.array([p0+V3(1,0,0)*math.sin(a)*an*(1-.05*(1-u))+nn*((math.cos(a)-1)*an*cu_+sube*(.45+.55*math.cos(a)))+t*(-.9*math.sin(a)**2*u+.12*math.sin(a*9+i+k)) for a in ar]); r=(.62,.50,.46,.44,.46,.50)[k]*(1+.10*np.sin(ar*7+i*1.3+k)); C.linea(lin,r*np.interp(np.abs(ar),[0,1.2,1.47],[1,.95,.55]),.42 if CI else .24); pr.append(lin)
    # quilla y puntas del borde
    m=pr[5][9]; C.linea([p-t*.8+nn*.15,p+nn*.55+t*.4,m+nn*.55,m+nn*(1.0 if not CI else .45)+t*.75],[.45,.62,.50,.10],.35); AS.append(([m+nn*.4,m+nn*(1.0 if not CI else .45)+t*.75],[.42,.09]))
    for j in(2,4,6,12,14,16):
        e=pr[5][j]; C.linea([e-t*.3,e+t*.45+nn*.10,e+t*1.0+nn*.12],[.36,.27,.05],.2); AS.append(([e+t*.1,e+t*1.0+nn*.12],[.30,.05]))
    for s_ in(0,18): e=pr[3][s_]; w=pr[3][s_]-pr[3][s_+(1 if s_==0 else -1)]; w/=np.linalg.norm(w); C.linea([e-w*.4,e+w*.7,e+w*1.7-nn*.35],[.50,.36,.06],.25); AS.append(([e+w*.3,e+w*1.7-nn*.35],[.38,.06]))
N=len(LO)
for i,((p,nn,t),an) in enumerate(zip(LO,AN)): placa(C,p,nn,t,an,i,N)
if CI:
    C.eli(ce,(6.6,7.0,7.0),k=1.0); FG=BM['agarra'](.70,(1.7,1.7,1.5))
    C.eli(ce+V3(0,7.6,-1.0),(5.6,2.6,2.6),k=.6,resta=True)
    # antebrazos cruzados y manos que se agarran la nuca y los pies por la rendija
    for s,a0,a1,z in((1,V3(6.2,4.2,-4.6),V3(1.6,7.7,-1.9),0),(-1,V3(-6.0,4.4,-3.2),V3(-1.0,8.1,-.2),1),(1,V3(5.6,3.6,2.8),V3(2.6,7.9,.7),2),(-1,V3(-5.4,3.8,1.6),V3(-3.4,7.6,-2.6),3)):
        b,c_=ce+a0,ce+a1; d=c_-b; d/=np.linalg.norm(d); C.musc(b-d*1.2,c_,1.25,.35,(0,.2,0),.4,1,6,z); JJ=mano_en(C,c_,V3(-s*.75,.12,.65 if z%2==0 else -.6),V3(0,1,.1),s,2.6,FG,.25); nudos(C,JJ,c_,.19,(0,1,0)); garra(C,JJ,.55,.13,.1,AS,(0,1,0))
    LUZ=[(ce+V3(0,4.9,-1.0),2.0)]
    if VE: ver(C,NM,[(18,14,62,0,8.5,0),(95,22,62,0,8.5,0),(200,22,62,0,8.5,0)],700,620); print(round(time.time()-T0)); sys.exit()
else:
    c=Cuerpo(MA_,donde=(0,-7.6,8.6),raiz=(-16,0,0),largo=dict(spine05=1.35,spine04=1.4,spine03=1.4,spine02=1.25,spine01=1.1,neck01=1.8,neck02=1.8,neck03=1.7),grueso=dict(neck01=.8,neck02=.75,neck03=.8),
        pose=dict(spine05=(-6,0,0),spine04=(-12,0,0),spine03=(-22,0,0),spine02=(-24,0,0),spine01=(-18,0,0),neck01=(4,0,0),neck02=(14,0,3),neck03=(30,2,3),head=(32,6,-7)),esc=2.2)
    c.nube(C,quita=no+('head','pelvis','root'),k=.4); c.costillas(C,10,5.1,2.0,r=.09,k=.10,fin=18); c.clavi(C,.085)
    for (p,nn,t),a_ in list(zip(LO,AN))[1:-1]:
        for g_ in np.radians([-56,-28,0,28,56]): C.eli(p+V3(1,0,0)*math.sin(g_)*a_*.80+nn*((math.cos(g_)-1)*a_*.72-1.5),(2.3,2.3,2.1),k=1.4)
    # une el cuerpo con la coraza
    for (p,nn,t),b in zip(LO[1:-1],('neck01','spine01','spine01','spine02','spine02','spine03','spine04','spine05','root')): C.linea([p-nn*.6,c.J[b]*.6+p*.4,c.J[b]],[2.2,1.5,1.6],1.0)
    sh=(c.J['upperarm01.R']+c.J['upperarm01.L'])/2; hi=c.J['root']; FP=BM['piso'](3.6,3.1,gr=1.15,al=(1.15,1.05,1.0)); FP2=BM['piso'](3.0,2.7,gr=1.05,al=(1.1,1.05,1.0)); FS=BM['suelta'](.72); D=[]; PZ=[]; AB=[]   # cada miembro se esculpe aparte y cerrado: se dobla sin arrastrar la coraza
    print('hombro',sh.round(1),'cadera',hi.round(1),'cabeza',c.J['head'].round(1))
    def escama(C,AS,a,b,r0,sale,n,largo,sem):
        """placas del antebrazo y del muslo: cerrado completan la bola"""
        a,b=np.array(a,'f8'),np.array(b,'f8'); t=(b-a)/np.linalg.norm(b-a); nn=np.array(sale,'f8'); nn=nn-t*(nn@t); nn/=np.linalg.norm(nn); l=np.cross(t,nn)
        for i in range(n):
            f=i/(n-1); p=a+(b-a)*f; r=r0*(1-.22*f); an=np.radians(np.linspace(-66,66,11))
            for k in range(9):
                u=k/8; lin=np.array([p+t*((u-.2)*largo-.9*math.sin(g)**2*u)+l*math.sin(g)*r*1.10+nn*(math.cos(g)*r*1.02+.75*u) for g in an]); C.linea(lin,(.62-.02*k)*np.interp(np.abs(an),[0,.8,1.15],[1,.9,.55]),.34)
            e=p+t*.8*largo+nn*(r+.55); C.linea([e-t*.5,e+t*.9+nn*.35],[.42,.06],.2); AS.append(([e,e+t*.9+nn*.35],[.34,.05]))
    for s in(-1,1):
        # antebrazos de carga: anda apoyado en los puños, el resto del cuerpo lo arrastra adentro de la coraza
        co,mu=(sh+V3(s*8.0,2.4,-5.2),V3(s*8.6,sh[1]+9.6,3.1)) if s>0 else (sh+V3(s*8.2,-.6,-5.6),V3(s*9.6,sh[1]+4.6,3.1))
        B=Escultura((min(s*2,s*20),-8,-1),(max(s*2,s*20),24,30),H*.9); PZ.append(B)
        r=c.miembro(B,'D',s,co,mu,(s*.3,.9,.3),(3.6,3.5,3.7),sem=3+s,hueso=.75,re=.20,k=1.1,corta=[((float(os.environ.get('CX','1.35')),0,0),(1,0,0)),((0,0,float(os.environ.get('CZ','4.2'))),(0,0,1))]); pv=V3(s*4.92,1.36,13.68); C.linea([sh+V3(s*3.4,-3.5,5.5),pv],[2.6,2.6],1.6); B.linea([pv,pv*.4+(sh+V3(s*7.4,-.6,1.2))*.6,co+V3(-s*.6,-.8,2.6)],[2.7,2.7,1.9],1.6); JJ=mano_en(B,mu,V3(s*.10,.93,-.3),(0,0,1),s,3.7,FP,.4); nudos(B,JJ,mu,.30); garra(B,JJ,.8,.21,.12,AB); D.append(r); escama(B,AB,co+(mu-co)*.06,mu-(mu-co)*.16,2.35,(s*.75,-.35,.6),3,3.3,s)
        # piernas dobladas, arrodillado: no se ven como patas, sostienen la bola por dentro
        B=Escultura((min(s*0,s*17),-20,-1),(max(s*0,s*17),12,18),H*.9); PZ.append(B)
        ho=hi+V3(s*2.6,.3,.2); ko,an=V3(s*7.4,hi[1]+7.4,3.6),V3(s*6.4,hi[1]-3.6,2.0); r=c.miembro(B,'T',s,ko,an,(s*.5,.7,.6),(2.7,2.9,2.7),sem=8+s,hueso=.7,ho=ho,corta=[((1.0,0,0),(1,0,0))]); JJ=mano_en(B,an,V3(s*.2,-.9,-.35),(0,0,1),s,2.7,FP2,.4); D.append(r); B.eli(ho,(2.5,2.5,2.5),k=1.6); B.linea([ho,(ho+ko)/2],[2.4,2.3],1.4); C.eli(ho,(2.7,2.7,2.7),k=1.6); escama(B,AB,ho+(ko-ho)*.25,ko-(ko-ho)*.10,3.0,(s*.8,.1,.6),2,3.9,s+3)
        # brazos chicos que todavía se abrazan
        if 1: continue   # se quitaron: quedaban cortados bajo el mentón
        ho=c.J['spine02>']+V3(s*2.4,1.5,-1.2); co=ho+V3(s*3.4,2.2,-4.6); mu=V3(s*1.5,ho[1]+4.4,ho[2]-4.0-.8*s); r=c.miembro(C,'D',s,co,mu,(0,.9,.3),(1.5,1.35,1.3),sem=30+s,hueso=.7,ho=ho,corta=[((1.45,0,0),(1,0,0))]); JJ=mano_en(C,mu,V3(-s*.9,.1,.35),V3(0,1,.1),s,2.1,FS,.2); nudos(C,JJ,mu,.13,(0,1,0)); garra(C,JJ,.45,.09,.1,AS,(0,1,0))
    ch=c.J['spine02']+V3(0,1.0,-2.0); C.eli(ch+V3(0,.6,-.6),(2.0,2.4,2.4),k=.5,resta=True); LUZ=[(ch+V3(0,.3,.1),1.5)]
    hj=c.J['head']; nk=suave([c.J['spine01>'],c.J['neck02'],c.J['neck03'],hj],8); rnk=np.interp(np.linspace(0,1,len(nk)),[0,.3,1],[2.2,1.5,1.25]); C.linea(nk,rnk,.6)
    F1=[('asian-male-young',.55),('caucasian-male-young',.4),('universal-male-young-minmuscle-minweight',1),('head-round',.6),('l-cheek-volume-decr',.8),('r-cheek-volume-decr',.8),('l-eye-scale-incr',1),('r-eye-scale-incr',1),('x-cau-eye-left-opened-up',1),('x-cau-eye-right-opened-up',1),('x-cau-eyebrows-left-inner-up',1),('x-cau-eyebrows-right-inner-up',1),('forehead-scale-vert-incr',.5),('mouth-scale-horiz-decr',.5)]
    ES=2.45; Rh=c.R['head']; p1,n1_,d_,OJ=cabeza(F1,8); p1=p1@Rh.T*ES+hj; n1_=n1_@Rh.T; G=lambda x,y,z:Rh@np.array((x,y,z))*ES+hj
    def pone(C):
        C.nube(p1,n1_,.3,(G(0,-.05,-.85),Rh@np.array((0,.3,.95))),borde=1.); C.eli(G(0,-.05,-.1),(1.2,1.6,1.5),k=.5)
        for s in(-1,1): C.eli(G(s*abs(OJ['l-eye'][0]),OJ['l-eye'][1]-.05,OJ['l-eye'][2]),(.15*ES,)*3,k=.05)
    if VE and VE!='1': C=PZ[int(VE)-2]; pone=lambda C:None
    if VE: pone(C); ver(C,NM,[(28,24,78,0,11,0),(95,20,78,0,11,0),(205,30,78,0,11,0),(5,14,78,0,11,0),(60,24,44,0,14,-8),(5,hj[2]+1,20,*G(0,0,0)[[0,2]],-G(0,0,0)[1])],760,640); print(round(time.time()-T0)); sys.exit()

import fin, comun, pickle
cu=asta(AS,1.35); LC=np.array([a for a,_ in LUZ]); crz=lambda P:np.clip(1.9-cKDTree(LC).query(P)[0]/(LUZ[0][1]*1.25),0,1)
# coraza: más hueso que piel, quemada en los bordes
KP=cKDTree(np.vstack([p for p,_,_ in LO])); 
def cor(P): d,i=KP.query(P); nn=np.array([x[1] for x in LO])[i]; h=((P-np.array([x[0] for x in LO])[i])*nn).sum(1); return np.clip((h+ (6.0 if CI else 5.0))/1.5,0,1)*np.clip(1.0-(np.abs(P[:,0])-7.6)/.6,0,1)*.0
to=lambda **k:tono2((.34,.30,.265),(.135,.112,.10),(.016,.011,.011),**k)
if CI:
    saca2(C,to(crudo=lambda P:np.clip(1.6-np.linalg.norm(P-(ce+V3(0,2.5,-1)),axis=1)/3.6,0,1)),'od_c',cuerno=cu); pickle.dump([('luz',comun.saco(ce+V3(0,3.6,-1.0),1.9,2,5))],open('od_x.pkl','wb'))
else:
    nq,nn=corte(nk,-12); [saca2(B,to(),'ow_m%d'%i,cuerno=asta(AB,1.35)) for i,B in enumerate(PZ)]; saca2(C,to(crudo=crz),'ow_c',cuerno=cu,corta=lambda P:fuera(P,nq,nn,5.2)); del C
    def previo(Q): c.nube(Q,quita=no+('head','pelvis','root'),k=.4); Q.linea(nk,rnk,.6); [placa(Q,p,a,t,an,i,N) for i,((p,a,t),an) in enumerate(zip(LO[:3],AN[:3]))]
    cara_fina('ow_h',G,OJ,Rh,ES,pone,to(),nq,nn,previo,lado=8.5,r=8.4); X=[('luz',comun.saco(LUZ[0][0],1.5,2,5,(1,1,1.1)))]+[('ojo',o) for o in ojos(G,OJ,ES,(0,9,.4))]; X.append(melena(G,rn,34,2.5,5.5,2.2,rad=.25)); pickle.dump(X,open('ow_x.pkl','wb'))
print('esculpida',round(time.time()-T0))

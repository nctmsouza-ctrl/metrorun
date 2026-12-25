# El Ovillo, segunda versión: cuerpo. 1 unidad = 2,5 cm, frente = +Y, x>0 = su derecha. Se hizo bolita esperando que pasara y el lomo se le cerró encima.
# Persona de verdad (MakeHuman, CC0), larga de espalda, encorvada sobre sí misma, con una cola de vértebras. Las placas van aparte (OE.py): aquí está lo que protegen
import os; from chico import *
limpia(); rn=np.random.RandomState(9); T0=time.time(); H=float(os.environ.get('H',.15)); VE=os.environ.get('VE',''); AS=[]
C=Escultura((-25,-36,-.8),(25,46,70),H)
MA_=[('asian-male-young',.5),('caucasian-male-young',.4),('universal-male-young-maxmuscle-minweight',1)]; no=('jaw','shoulder','upperarm','lowerarm','wrist','upperleg','lowerleg','foot')
c=Cuerpo(MA_,donde=(0,-9.5,36.5),raiz=(-6,0,0),largo=dict(spine05=1.35,spine04=1.4,spine03=1.4,spine02=1.3,spine01=1.2,neck01=1.35,neck02=1.35,neck03=1.35),grueso=dict(neck01=.92,neck02=.9,neck03=.9,spine05=1.08,spine04=1.05,spine03=1.08,spine02=1.05),
  pose=dict(spine05=(-6,0,0),spine04=(-10,0,0),spine03=(-13,0,0),spine02=(-15,0,0),spine01=(-15,0,0),neck01=(-14,0,0),neck02=(-10,0,0),neck03=(-6,0,0),head=(58,0,0)),esc=4.9)
for k in('root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head','clavicle.R','shoulder01.R','upperarm01.R','upperleg01.R'): print(k,c.J[k].round(1))
c.nube(C,quita=no+('head','pelvis','root'),k=.6); c.costillas(C,10,5.1,2.0,r=.085,k=.10,fin=16); c.clavi(C,.075)
nk=suave([c.J['neck01'],c.J['neck02'],c.J['neck03'],c.J['head']],6); C.linea(nk,np.linspace(5.2,3.9,len(nk)),1.6)
hi=c.J['root']; C.eli(hi+V3(0,.6,1.5),(8.6,6.6,7.4),(-8,0,0),3.4)
# faldón: del sacro le cuelga una tira de piel y vértebras, como la cola de un abrigo. De ella nacen las placas que cierran la rueda por delante
co_=suave([(0,-13.0,40.),(0,-17.2,33),(0,-18.8,25),(0,-19.4,16.8),(0,-19.6,8.6),(0,-22.0,3.8),(0,-27.5,2.2)],7); nq=len(co_); t_=np.linspace(0,1,nq); an_=np.interp(t_,[0,.15,.5,.8,1],[7.0,8.8,8.6,7.0,3.4])
T=np.gradient(co_,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; U=np.cross([1.,0,0],T); U*=np.where(np.abs(U[:,1])>.55,np.sign(-U[:,1]),np.sign(U[:,2]))[:,None]
for x_ in np.linspace(-1,1,13): C.linea(co_+V3(1,0,0)*x_*an_[:,None]-U*(1.56*abs(x_)**2.2+.42*math.sin(x_*9)),(.95-.35*abs(x_))*np.interp(t_,[0,.7,1],[1.35,1.0,.6]),.9)
for i in range(1,nq-1,2): p=co_[i]+U[i]*.8; C.linea([p-T[i]*.6,p+U[i]*1.3+T[i]*.3],[1.15,.45],.7); [C.linea([p-U[i]*.4,p-U[i]*.6+V3(s*an_[i]*.62,0,0)],[.85,.35],.6) for s in(-1,1)]
for i in range(2,nq-1):
    x=np.linspace(-.92,.92,9); q=co_[i]+V3(1,0,0)*(x*an_[i])[:,None]-U[i]*(1.9+1.3*np.abs(x)**2.2)[:,None]; C.linea(q,.42+.12*np.cos(x*2),.4)
# espinazo del lomo
JS=np.array([c.J[k] for k in('root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head')]); esp=suave(JS,6)
c.espina(C,alto=.30,r=.12,n=19,k=.13)
# hombros y caderas con carne
sR=c.J['upperarm01.R']; PAT={}; NU={}; BM=base_manos()
FD=BM['suelta'](1.12,(1.55,1.55,1.4)); FT=planta([(0,8,6)]+[(0,26,8)]*4,(28,14,4,-7,-19),(1.25,1.2,1.15),1.05,(0,0,0),6.4,(0,.90,-.43),4.7,piso=.75)
LA={'D':(V3(16.4,sR[1]+6.0,sR[2]-18.0),V3(13.0,sR[1]+21.5,sR[2]-28.0)),'T':(V3(9.6,.8,20.8),V3(8.6,-9.8,4.7))}; MA={}
for s in(-1,1):
    n='R' if s>0 else 'L'; e=V3(s,1,1)
    C.eli(c.J['upperarm01.'+n]+V3(-s*1.2,.4,.4),(4.7,4.9,4.7),k=2.4); C.eli(c.J['upperleg01.'+n]+V3(0,-.6,1.0),(5.4,5.8,6.2),k=3.0)
    r=c.miembro(C,'D',s,LA['D'][0]*e,LA['D'][1]*e,(0,.6,.8),(5.6,5.0,5.4),k=1.0,sem=14,fina=.28); PAT[n+'D']=r[:3]; NU[n+'D']=c.ult; ho,co,mu,x=r
    C.eli(co,(2.7,2.6,3.0),k=1.6); C.linea([co+x*1.0,co+x*2.6],[1.3,.55],.9)
    r=c.miembro(C,'T',s,LA['T'][0]*e,LA['T'][1]*e,(0,1,.35),(5.8,6.6,6.0),k=1.0,sem=11,fina=.2); PAT[n+'T']=r[:3]; NU[n+'T']=c.ult
    d=mu-co; d/=np.linalg.norm(d); JJ=MA[n+'D']=mano_en(C,mu,V3(-s*.05,d[1],d[2]*.55),(0,.25,1),s,8.2,FD,1.0); C.linea([mu-d*7,mu+d*.6],[2.5,2.35],1.0); nudos(C,JJ,mu,.72,(0,.2,1),.5); garra(C,JJ,.75,.52,.12,AS,(0,.2,1),.15)
    ho,co,mu=PAT[n+'T']; JJ=MA[n+'T']=mano_en(C,mu,(s*.10,.90,-.43),(0,0,1),s,6.4,FT,1.0); nudos(C,JJ,mu,.70,(0,0,1),.5); garra(C,JJ,.70,.50,.12,AS,(0,0,1),.15); C.eli(mu+V3(0,-2.0,-2.0),(1.9,2.3,1.9),k=1.4); C.linea([mu+V3(0,-2.6,-.8),mu+(co-mu)*.35+V3(0,-2.4,0)],[1.0,.8],.9)
# nalgas y hombros en fibras, no en bolas
for s in(-1,1):
    hR=c.J['upperleg01.'+('R' if s>0 else 'L')]
    for k in range(5): t=k/4; C.linea(suave([hi+V3(s*(3.8+t*1.6),-5.2+t*4.5,3.2-t*.8),hi+V3(s*(6.6+t*1.0),-5.8+t*6.4,.2+t*.8),hR+V3(s*(3.4+t*.5),-3.8+t*5.8,-7.0-t*1.2)],6),np.r_[np.linspace(.4,1.2,7),np.linspace(1.15,.4,6)],.8)
    sR_=c.J['upperarm01.'+('R' if s>0 else 'L')]; eR=PAT[('R' if s>0 else 'L')+'D'][1]; ej=eR-sR_; fin=sR_+ej*.50+V3(s*2.0,0,.6)
    for k in range(7): g=-1.15+2.3*k/6; C.linea(suave([sR_+V3(-s*(3.6-1.0*math.cos(g)),3.5*math.sin(g),3.0-.6*abs(g)),sR_+V3(s*1.6,4.1*math.sin(g),3.1-1.0*abs(g)),sR_+V3(s*(4.3-.6*abs(g)),3.7*math.sin(g),-2.8),fin+V3(0,.8*math.sin(g),0)],6),np.r_[np.linspace(.3,1.0,8),np.linspace(1.0,.85,5),np.linspace(.8,.15,6)],.8)
# vientre en acordeón: pliegues de lado a lado, del esternón a la ingle
P0=c.den[0]; fren=[]
for z in np.linspace(3.9,.55,12):
    q=[]
    for a in np.linspace(-62,62,13):
        try: p,nn=c.radio(max(z,2.0),a); p=p.copy(); p[2]=z
        except Exception: continue
        if np.isnan(p).any(): continue
        q.append(p+nn*.02)
    m=c.mapa(np.array(q)); fren.append(m[len(m)//2]); C.linea(suave(m,3),np.interp(np.linspace(0,1,len(suave(m,3))),[0,.5,1],[.45,1.05,.45])*(.85+.3*math.sin(z*3)),.7)
# el pecho se le abrió por el medio: las costillas se separan y adentro está la luz
LU=c.mapa([(0,.80,4.55),(0,.86,3.95),(0,.84,3.35)]); nor=np.cross([1,0,0],LU[2]-LU[0]); nor/=np.linalg.norm(nor); nor*=np.sign(nor[1]); print('pecho',LU.round(1),nor.round(2))
for i,p in enumerate(LU): C.eli(p-nor*1.0,(2.7,3.0,3.0),k=1.0,resta=True)
for i in range(6):
    p=LU[0]+(LU[2]-LU[0])*(i/5*1.25-.12)
    for s in(-1,1): q=suave([p+V3(s*6.4,0,0)-nor*1.0,p+V3(s*4.4,0,0)+nor*.7,p+V3(s*(2.3+.4*math.sin(i*2.2)),0,0)+nor*(1.9+.4*math.sin(i*1.7+s))],5); r=np.linspace(.95,.14,len(q)); C.linea(q,r,.45); AS.append((q[5:],r[5:]))
for k in range(9): a=rn.uniform(-.1,1.1); p=LU[0]+(LU[2]-LU[0])*a; s=rn.choice([-1,1]); C.linea(suave([p+V3(s*2.8,0,0)-nor*.6,p-nor*1.5+V3(0,0,rn.uniform(-.5,.5)),p+V3(-s*2.6,0,0)-nor*(1.0+rn.rand())]),np.linspace(.36,.10,11),.3)
print('lados',{k:[x.round(1).tolist() for x in v] for k,v in PAT.items() if k[0]=='R'})
if VE:
    from vista import vista; ver(C,'ob',[(-90,18,120,0,32,6),(-140,18,120,0,32,6),(180,18,105,0,34,-10),(-60,14,120,0,32,6),(-90,60,130,0,32,6),(0,20,120,0,32,8)] if VE=='1' else json.loads(VE),760,640); print(round(time.time()-T0)); sys.exit()
LZ=LU-nor*1.6; crz=lambda P:np.clip(1.7-np.min([np.linalg.norm(P-l,axis=1) for l in LZ],0)/3.6,0,1)
lom=lambda P:np.clip(1-np.abs(P[:,0])/9,0,1)*.0
pun=lambda P:np.clip((12-P[:,2])/10,0,1)*.7
saca(C,tono_piel(puntas=pun,crudo=crz),'ob_c',.12,.33,asta(AS))
np.save('obue.npy',np.array([dict(J=c.J,nubes=NU,patas=PAT,manos=MA,cola=co_,luz=LU,nor=nor,esp=esp,fren=np.array(fren))],object),allow_pickle=True); print('cuerpo',round(time.time()-T0))

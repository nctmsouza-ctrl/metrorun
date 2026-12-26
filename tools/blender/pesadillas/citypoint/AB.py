# El Abrazo (prueba de forma). 1 unidad = 2,5 cm, frente = +Y, x>0 = su derecha. Quedó con un abrazo a medias: rodea con los brazos a alguien que ya no está, y en ese hueco quedó la luz
import os; from chico import *
limpia(); T0=time.time(); H=float(os.environ.get('H',.16)); VE=os.environ.get('VE',''); AS=[]; rn=np.random.RandomState(5)
C=Escultura((-47,-28,-.8),(47,50,98),H)
MA_=[('caucasian-male-old',.5),('african-male-young',.3),('universal-male-young-maxmuscle-averageweight',1)]; no=('jaw','shoulder','upperarm','lowerarm','wrist','upperleg','lowerleg','foot','head')
c=Cuerpo(MA_,donde=(0,-6,44),raiz=(2,0,0),largo=dict(spine05=1.1,spine04=1.1,spine03=1.1,neck01=1.1,neck02=1.1,neck03=1.1),grueso=dict(spine05=1.05,spine04=1.1,spine03=1.2,spine02=1.3,spine01=1.3,neck01=1.35,neck02=1.25,neck03=1.1),
  pose=dict(spine05=(-3,0,0),spine04=(-5,0,0),spine03=(-7,0,0),spine02=(-9,0,0),spine01=(-9,0,0),neck01=(-16,0,0),neck02=(-14,0,0),neck03=(-10,0,0),head=(10,0,0)),esc=6.0)
for k in('root','spine03','spine01','neck01','head','upperarm01.R','upperleg01.R','lowerleg01.R','foot.R'):
    if k in c.J: print(k,c.J[k].round(1))
q=c.grupo('lowerleg','foot','toe'); print(PRIN)
c.nube(C,quita=no,k=.7); c.costillas(C,9,5.1,2.3,r=.09,k=.12,fin=60); c.clavi(C,.10); c.espina(C,alto=.62,r=.16,n=15,k=.18,AS=AS,perfil=lambda t:.5+.9*math.sin(t*3.1))
une3=lambda v: v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
PAT={}; NU={}; MA={}; BM=base_manos()
LT=(V3(14.5,4.0,24.5),V3(13.0,-7.0,5.6)); SH={}
for s in(-1,1):
    n='R' if s>0 else 'L'; e=V3(s,1,1); sh=SH[n]=c.J['upperarm01.'+n]+V3(s*4.5,0,1.5); hR=c.J['upperleg01.'+n]
    C.eli(sh,(8.6,8.6,8.4),k=4); C.eli(sh+V3(-s*5.5,-1,3.0),(8.5,7.5,6.5),k=4); C.eli(c.J['spine02']+V3(s*8.5,1.5,1),(7.0,8.5,11),(0,0,0),4.5)
    d=s>0
    # los brazos se esculpen abiertos y lejos del cuerpo; el juego los cruza y le lleva las manos a la espalda
    co=V3(s*30.5,8.0,58.5); mu=V3(s*31.5,34.5,23.5); fo=(co-mu)/np.linalg.norm(co-mu)
    ho,co,mu,x=c.miembro(C,'D',s,co,mu,(0,1,.35),(6.6,9.6,8.8),k=1.2,sem=14,hueso=0,fina=.16,corta=[((.9,0,0),(1,0,0)),((0,0,1.7 if d else 2.6),(0,0,1))],ho=sh); PAT[n+'D']=(ho,co,mu); NU[n+'D']=c.ult; C.eli(co+x*1.1,(1.7,)*3,k=2.2); C.linea([co-x*1.0+fo*1.6,co+x*1.5,co+x*2.9-fo*1.0],[3.0,2.3,1.1],1.6)
    FM=mano_real([(4,14,16),(24,30,16),(26,30,16),(26,32,18),(28,32,20)],(30,13,3,-8,-19),(2.0,1.9,1.6),.98,(0,0,0),(1.15,1.05,.95),corte=-.05); hd=une3((mu-co)[None])[0]; hd=hd+V3(-s*.10,0,0); hd/=np.linalg.norm(hd); dor=V3(s*.80,.50,.34); dor=dor-hd*(dor@hd); dor/=np.linalg.norm(dor); la=np.cross(hd,dor)
    JJ=mano_en(C,mu,tuple(hd),tuple(dor),s,13.0,FM,1.6); MA[n+'D']=JJ; nudos(C,JJ,mu,1.15,tuple(dor),.7); garra(C,JJ,1.4,.80,.10,AS,tuple(dor),.2); C.linea(suave([mu+fo*12,mu+fo*4+dor*.3,mu+hd*2,mu+hd*7],6),np.interp(np.linspace(0,1,19),[0,.35,.7,1],[1.5,2.3,2.4,3.0]),2.2)
    vu=lambda f,a,r:mu+fo*f+(dor*math.cos(a)+la*math.sin(a))*r
    for q_ in range(9): # tendones que bajan del antebrazo a la mano, por todo el contorno
        a_=q_*2*math.pi/9+.2; rn_=np.random.RandomState(q_*7+(3 if d else 0)); u_=a_+rn_.uniform(-.25,.25); g_=(q_%4-1.5)
        up=math.cos(a_)>-.2; fin=[mu+hd*2.2+(dor*math.cos(a_)+la*math.sin(a_))*2.75,mu+hd*8+dor*2.9+la*math.sin(a_)*2.9] if up else [mu+hd*1.5+(dor*math.cos(a_)+la*math.sin(a_))*2.4]
        C.linea(suave([vu(18,u_,2.6),vu(12,u_,2.7),vu(7,a_,2.75),vu(3,a_,2.6)]+fin,6),np.interp(np.linspace(0,1,(3+len(fin))*6+1),[0,.3,.7,1],[.35,.75,.66,.35]),.45)
    for k in range(9): g=-1.5+3.0*k/8; ej=co-sh; C.linea(suave([sh+V3(-s*6.5,6.5*math.sin(g),6.8-abs(g)),sh+V3(s*3.6,8.0*math.sin(g),6.4-1.4*abs(g)),sh+ej*.34+V3(s*4.2,6.4*math.sin(g),1.0),sh+ej*.66+V3(s*2.0,1.6*math.sin(g),0)],6),np.r_[np.linspace(.4,1.7,8),np.linspace(1.7,1.3,5),np.linspace(1.1,.25,6)],1.1)
    for k in range(7): # pectoral, tirado hacia el brazo que aprieta
        t=k/6; a=c.mapa([(s*.12,.85,5.1-1.9*t)])[0]; C.linea(suave([a,a*.5+sh*.5+V3(0,4.2,-1.5-2.5*t),sh+(co-sh)*.30+V3(-s*1.5,3.6-1.2*t,-1.0)],7),np.r_[np.linspace(.5,1.7,8),np.linspace(1.7,.4,7)],1.0)
    for k in range(9): # espalda ancha
        t=k/8; a=c.mapa([(s*.18,-.85,5.4-3.6*t)])[0]; C.linea(suave([a,a*.5+sh*.5+V3(s*(1+2*t),-4.6,-1-5*t),sh+(co-sh)*.26+V3(0,-4.4+1.0*t,-2.4*t)],7),np.r_[np.linspace(.5,1.7,8),np.linspace(1.7,.4,7)],1.0)
    ho,co,mu,x=c.miembro(C,'T',s,LT[0]*e,LT[1]*e,(.30,1,.1),(6.4,8.6,8.6),k=1.8,sem=11,fina=.10); PAT[n+'T']=(ho,co,mu); NU[n+'T']=c.ult
# pies de verdad
qf=c.W[:,[PRIN.index('foot.R')]].sum(1); CF=CARAS[(qf[CARAS]>.02).any(1)&((c.V[:,0]>0)[CARAS].all(1))]; aj=c.V[np.unique(mh.Q4[mh.G=='joint-r-ankle'])].mean(0); Pf,Tf,_=densa_m(c.V,CF,3); Pf=(Pf-aj)*8.4
for s in(-1,1):
    mu=PAT['R' if s>0 else 'L'][-1] if 0 else PAT[('R' if s>0 else 'L')+'T'][2]; P_=Pf@Rax((0,0,1),R(-14)).T; N_=normales(P_,Tf); A_=areas(P_,Tf); r=(P_,N_,A_) if s>0 else (P_*[-1,1,1],N_*[-1,1,1],A_*[-1,1,1]); dz_=mu+V3(0,0,-(Pf[:,2].min()+mu[2]))*[0,0,1]; nube_p(C,r[0]+dz_,r[1],r[2],np.ones((len(Pf),1)),1.2,[(mu+V3(0,0,1.5),(0,0,-1.))])
# el pecho abierto, con la luz que quedó en el hueco
nk=suave([c.J['neck01'],c.J['neck02'],c.J['neck03'],c.J['head']],6); C.linea(nk,np.linspace(6.4,4.2,len(nk)),2.4)
C.eli(c.J['spine05']+V3(0,1,0),(9.5,7.5,8),k=4)
PC=c.J['spine01']+V3(0,7.5,-2); C.eli(PC,(6.2,6.5,8.5),(-12,0,0),1.4,True)
for i in range(7):
    t=i/6; z=8-16*t
    for s in(-1,1): l=.8+.5*math.sin(t*3.1); q=suave([PC+V3(s*8.0,-1,z),PC+V3(s*7.2,3.4,z-.4),PC+V3(s*(4.8),6.6*l,z-1.0),PC+V3(s*(1.4+.5*math.sin(i*2.1)),7.6*l,z-1.8)],6); C.linea(q,np.linspace(1.05,.22,len(q)),.5); AS.append((q[6:],np.linspace(1.05,.22,len(q))[6:]))
print({k:[a.round(1).tolist() for a in v] for k,v in PAT.items()})
for k_ in('head','jaw','neck03'): print(k_,c.J[k_].round(1))
if VE!='0': ver(C,'ab',[(0,60,175,0,46,0),(-55,60,175,0,46,0),(20,30,95,-30,30,-20),(180,60,175,0,46,0),(-60,30,95,30,30,-20),(150,30,110,0,34,-20)],620,700); print(round(time.time()-T0))
pun=lambda P:np.clip((9-P[:,2])/9,0,1)*.6
cru=lambda P:np.exp(-(((P-PC)/[7,7,9])**2).sum(1)*1.3)*1.2
np.save('abcue.npy',np.array([dict(J=c.J,PC=PC,patas=PAT,manos=MA,sh=SH,nubes=NU)],object),allow_pickle=True)
if not VE or VE=='0': saca(C,tono_piel(claro=(.50,.44,.385),medio=(.255,.195,.175),puntas=pun,crudo=cru),'ab_c',.12,.36,asta(AS))

# La Cortina (prueba de forma). 1 unidad = 2,5 cm, frente = +Y. Se quedó esperando que la atendieran detrás de una cortina: ahora la cortina es su propia piel, y la abre ella
import os; from chico import *
limpia(); T0=time.time(); H=float(os.environ.get('H',.14)); VE=os.environ.get('VE',''); AS=[]
C=Escultura((-36,-24,-2.4),(36,28,122),H)
MA_=[('asian-male-young',.5),('caucasian-male-young',.5),('universal-male-young-minmuscle-minweight',1)]; no=('jaw','shoulder','upperarm','lowerarm','wrist','foot','head','upperleg','lowerleg','pelvis','root')
c=Cuerpo(MA_,donde=(0,-2,56),raiz=(3,0,0),largo={**dict(spine05=1.15,spine04=1.25,spine03=1.25,spine02=1.1,neck01=1.5,neck02=1.5,neck03=1.4),**{k+s:1.18 for k in('upperleg01','upperleg02','lowerleg01','lowerleg02') for s in('.R','.L')}},grueso=dict(spine05=.95,spine04=.84,spine03=.9),
  pose=dict(spine05=(2,0,0),spine04=(3,0,0),spine03=(-1,0,0),spine02=(-5,0,0),spine01=(-6,0,0),neck01=(-8,0,0),neck02=(-8,0,0),neck03=(-4,0,0)),esc=4.7)
for k in('root','spine05','spine01','neck01','head','upperarm01.R','foot.R'): print(k,c.J[k].round(1))
c.nube(C,quita=no,k=.6); c.costillas(C,10,5.1,1.9,r=.085,k=.13,fin=30,desde=2); c.espina(C,alto=.24,r=.11,n=17,k=.14);
# de la cintura para abajo no hay piernas: la piel le cae en hebras largas hasta el piso, como cera
wa=c.J['spine05']+V3(0,.5,2.0); rs=np.random.RandomState(3); [C.linea(suave([wa+V3(q*2.6,1.0,11),wa+V3(q*4.2,.4,6),wa+V3(q*4.7,.2,0),wa+V3(q*4.9,.2,-7)],6),2.0,2.0) for q in(-1,1)]; C.linea(suave([wa+V3(0,0,5),wa,wa*[1,1,0]+V3(0,0,34),wa*[1,1,0]+V3(0,0,3)],6),np.interp(np.linspace(0,1,19),[0,.3,.7,1],[4.4,5.0,5.4,8.0]),2.5)
for i in range(30):
    a=i/30*6.283+rs.uniform(-.08,.08); r0=rs.uniform(.85,1.0); e=V3(math.sin(a),math.cos(a)*.85,0); f=rs.uniform(-.25,.25); e2=V3(math.sin(a+f),math.cos(a+f)*.9,0)
    q=suave([wa+e*4.3+V3(0,0,rs.uniform(5,10)),wa+e*5.2+V3(0,0,-3),wa*[1,1,0]+e2*rs.uniform(5.4,6.6)+V3(0,0,32),wa*[1,1,0]+e2*rs.uniform(8.5,11)+V3(0,0,8),wa*[1,1,0]+e2*rs.uniform(12,17)+V3(0,0,.6)],6); C.linea(q,np.interp(np.linspace(0,1,len(q)),[0,.2,.6,.85,1],[.3,.85,1.0,1.25,.4])*rs.uniform(.75,1.2),.8)

nk=suave([c.J['neck01'],c.J['neck02'],c.J['neck03'],c.J['head']],6); C.linea(nk,np.linspace(2.9,2.6,len(nk)),1.2)
for s in(-1,1): C.linea(suave([c.J['neck01']+V3(s*.8,3.0,-1.5),c.J['neck02']+V3(s*1.8,2.2,0),c.J['head']+V3(s*2.6,.4,.4)],6),[.55]*13,.5)
PAT={}; NU={}; MA={}
for s in(-1,1):
    n='R' if s>0 else 'L'; sh=c.J['upperarm01.'+n]+V3(s*.6,0,1.2); co=V3(s*21,3.0,sh[2]+6); mu=V3(s*25,11.5,sh[2]+27)
    C.eli(sh,(3.3,3.1,3.4),k=2.6); C.linea(suave([sh+V3(-s*1.2,-.6,-2.5),(s*6.3,-1.2,sh[2]-9),(s*5.2,-.8,sh[2]-17),(s*4.4,-.4,sh[2]-22)],6),np.interp(np.linspace(0,1,19),[0,.4,1],[3.0,2.8,1.6]),2.4)
    ho,co,mu,x=c.miembro(C,'D',s,co,mu,(0,.9,.5),(5.4,5.2,4.9),k=1.1,sem=14,fina=.2,corta=[((.95,0,0),(1,0,0)),((0,0,3.9),(0,0,1))],ho=sh,hueso=.8); PAT[n+'D']=(ho,co,mu)
    for z_,q_ in zip(np.linspace(5.15,3.1,10),np.linspace(1.6,-3.4,10)):   # pecho en abanico: del borde de la grieta al hombro
        a_,b_=[c.mapa([c.radio(z_,s*g_)[0]])[0] for g_ in(24,52)]; C.linea(suave([a_,b_+V3(0,.5,.3),sh+V3(-s*1.2,2.0,q_),sh+V3(s*2.6,.9,q_*.45)],6),np.interp(np.linspace(0,1,19),[0,.4,.8,1],[.35,.85,1.0,.4]),.75)
    C.linea(suave([(s*.9,c.J['neck01'][1]+3.6,sh[2]+.4),(s*4,c.J['neck01'][1]+3.4,sh[2]+1.6),sh+V3(s*.4,.9,2.4)],6),.52,.7)   # clavícula
    C.linea(suave([(s*2.4,-4.6,sh[2]+1.2),(s*5.4,-4.9,sh[2]+.3),sh+V3(s*.3,-1.8,1.8)],6),.55,.9); C.linea(suave([(s*2.6,-4.7,sh[2]+.8),(s*3.0,-5.3,sh[2]-5),(s*4.6,-4.9,sh[2]-10)],6),.5,1.0)
    PAT[n+'D']=(ho,co,mu); NU[n+'D']=c.ult
    FM=mano_real([(16,30,34),(46,62,40),(48,66,42),(52,68,42),(56,70,44)],(30,10,2,-6,-15),(1.75,1.7,1.5),.84,(0,0,0),(1.2,.9,.85),corte=-.05)
    JJ=MA[n+'D']=mano_en(C,mu,(s*.10,.62,.78),(s*.35,-.75,.6),s,6.8,FM,.8); nudos(C,JJ,mu,.50,(0,-.7,.6),.4); garra(C,JJ,.6,.36,.10,AS,(0,-.6,.6),.12)
    if s>0: print('mano',JJ[3,4].round(1),JJ[3,2].round(1),JJ[1,4].round(1) if (1,4) in JJ else '',JJ[2,1].round(1),'hombro',sh.round(1))
PC=c.J['spine01']+V3(0,2.6,-3); C.eli(PC+V3(0,3.4,0),(1.7,4.6,6.6),(0,0,0),.8,True)      # el pecho partido por el medio, una sola línea de luz
np.save('lcue.npy',np.array([dict(J=c.J,PC=PC,patas=PAT,nubes=NU,manos=MA,wa=wa)],object),allow_pickle=True)
if VE!='0': ver(C,'lc',[(0,80,215,0,58,0),(-55,80,215,0,58,0),(-90,80,215,0,58,0),(180,80,215,0,58,0),(-20,95,95,0,88,0),(-150,95,130,0,85,0)],620,760)
print(round(time.time()-T0))
cru=lambda P:np.exp(-(((P-PC)/[3.2,6,7.5])**2).sum(1)*1.3)*1.3
if not VE or VE=='0': saca(C,tono_piel(claro=(.55,.50,.44),medio=(.235,.18,.16),crudo=cru),'lc_c',.08,.42,asta(AS))

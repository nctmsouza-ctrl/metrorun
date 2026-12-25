# Los Recados, segunda versión: cuerpo. 1 unidad = 2,5 cm, frente = +Y, x>0 = su derecha. Se quedaron con un recado sin entregar.
# Persona de verdad (MakeHuman, CC0) doblada hacia atrás hasta cerrar el anillo: anda sobre las manos, y las piernas le pasan por encima de la espalda para hacerle bocina en la boca
import os; from chico import *
limpia(); T0=time.time(); H=float(os.environ.get('H',.13)); VE=os.environ.get('VE',''); AS=[]
C=Escultura((-17,-27,-.8),(17,27,53),H)
MA_=[('asian-male-young',.5),('caucasian-male-young',.5),('universal-male-young-averagemuscle-minweight',1)]; no=('jaw','shoulder','upperarm','lowerarm','wrist','upperleg','lowerleg','foot')
c=Cuerpo(MA_,donde=(0,-3.0,35.5),raiz=(128,0,0),largo=dict(spine05=1.45,spine04=1.5,spine03=1.45,spine02=1.25,spine01=1.1,neck01=1.2,neck02=1.2,neck03=1.2),grueso=dict(spine05=.98,spine04=.92,spine03=.96),
  pose=dict(spine05=(27,0,0),spine04=(32,0,0),spine03=(32,0,0),spine02=(27,0,0),spine01=(20,0,0),neck01=(16,0,0),neck02=(16,0,0),neck03=(14,0,0),head=(44,0,0)),esc=3.5)
for k in('root','spine05','spine04','spine03','spine02','spine01','neck01','head','clavicle.R','shoulder01.R','upperarm01.R','upperleg01.R'): print(k,c.J[k].round(1))
c.nube(C,quita=no+('head','pelvis','root','spine05'),k=.5); c.costillas(C,10,5.1,1.9,r=.075,k=.09,fin=16); c.clavi(C,.07); c.espina(C,alto=.22,r=.10,n=19,k=.12)
nk=suave([c.J['neck01'],c.J['neck02'],c.J['neck03'],c.J['head']],6); C.linea(nk,np.linspace(3.5,2.9,len(nk)),1.2)
hi=c.J['root']; C.linea(suave([c.J['spine03'],c.J['spine04'],c.J['spine05'],(0,-4.6,38.4)]),np.interp(np.linspace(0,1,16),[0,.3,.7,1],[2.7,3.0,3.6,3.8]),1.5); [C.linea(suave([c.J['spine03']+V3(s*3.0,-1.2,1.0),c.J['spine04']+V3(s*2.7,-1.6,.8),c.J['spine05']+V3(s*2.9,-1.4,-1.6),(s*3.0,-4.0,38.2)]),np.interp(np.linspace(0,1,16),[0,.3,.7,1],[.9,1.5,1.9,1.9]),1.2) for s in(-1,1)]; C.eli((0,-6.0,37.6),(4.9,4.5,5.4),k=2.4); C.eli((0,-3.2,40.2),(5.0,4.2,3.2),k=1.6); C.eli(hi+V3(0,.6,.2),(6.0,4.9,4.6),(20,0,0),2.4)
PAT={}; NU={}; MA={}; BM=base_manos(); FT=BM['piso'](6.4,2.2,(0,1,-.36),.95,(1.35,1.3,1.2)); FB=mano_real([(0,6,5),(0,8,7),(-3,7,7),(-2,9,8),(2,12,10)],(40,17,5,-9,-24),(1.75,1.7,1.5),.86,(0,0,0),(1.15,.95,.85),corte=-.05)
sR=c.J['upperarm01.R']; LA=dict(D=(V3(12.6,sR[1]-4.2,sR[2]-8.6),V3(9.4,sR[1]+1.0,3.2)),T=(V3(11.4,13.6,41.0),V3(9.6,15.4,20.6)))   # esculpidas afuera de la bocina para que no se peguen entre ellas ni al cuello: el juego las cierra (BOCA en pesadillas-recado-vista.js)
if os.environ.get('LA'): LA={k:tuple(V3(*q) for q in v) for k,v in json.loads(os.environ['LA']).items()}
for s in(-1,1):
    n='R' if s>0 else 'L'; e=V3(s,1,1); sR_=c.J['upperarm01.'+n]; hR=c.J['upperleg01.'+n]
    C.eli(sR_,(3.4,3.5,3.4),k=1.7); C.eli(sR_+V3(-s*1.5,-3.6,-.2),(3.1,4.4,4.7),(8,0,-s*8),k=2.0); C.eli(hR+V3(0,.4,0),(4.0,4.1,4.2),k=2.2)
    ho,co,mu,x=c.miembro(C,'D',s,LA['D'][0]*e,LA['D'][1]*e,(0,1,.2),(5.6,5.1,5.4),k=1.1,sem=14,fina=.22,corta=[((1.32,0,0),(1,0,0)),((0,0,3.9),(0,0,1))]); P_=sR_; [C.linea(suave([c.mapa([(s*(.55+.12*q),-.70+.10*q,4.9-.45*q)])[0],P_+V3(s*.2,-2.0+.9*q,1.6-.9*q),P_+(co-P_)*.34+V3(s*.5,-1.3+.7*q,0)],6),np.r_[np.linspace(.3,1.05,7),np.linspace(1.0,.25,6)],.9) for q in range(4)]; [C.linea(suave([c.mapa([(s*(.25+.1*q),.62+.05*q,5.0-.5*q)])[0],P_+V3(-s*1.4,1.0,-1.8-.5*q),P_+(co-P_)*.36+V3(-s*.3,1.0-.4*q,0)],6),np.r_[np.linspace(.3,1.0,7),np.linspace(.95,.25,6)],.9) for q in range(4)]; PAT[n+'D']=(ho,co,mu); NU[n+'D']=c.ult; C.linea([co+x*.7,co+x*1.9],[1.0,.4],.7)
    ho,co,mu,x=c.miembro(C,'T',s,LA['T'][0]*e,LA['T'][1]*e,(0,.6,.8),(5.0,5.2,4.9),k=.9,sem=11,fina=.16,corta=[((0,0,1.6),(0,0,-1)),((.40,0,0),(1,0,0))]); PAT[n+'T']=(ho,co,mu); NU[n+'T']=c.ult
    JJ=MA[n+'D']=mano_en(C,PAT[n+'D'][2],(s*.16,.93,-.36),(0,0,1),s,6.4,FT,.8); nudos(C,JJ,PAT[n+'D'][2],.52,(0,0,1),.4); garra(C,JJ,.55,.38,.12,AS,(0,0,1),.12)
    JJ=MA[n+'T']=mano_en(C,mu,V3(-s*.10,.97,-.08),(s,.16,-.35),s,5.6,FB,.8); C.linea([mu+(co-mu)*.2,mu+V3(0,.7,-.3)],[1.7,1.6],.8); nudos(C,JJ,mu,.48,(s,0,.2),.4); garra(C,JJ,.5,.36,.10,AS,(s,0,.2),.12)
    # nalga y hombro en fibras
    for k in range(5): t=k/4; C.linea(suave([hi+V3(s*(2.6+t*1.2),-2.6+t*3.0,2.4),hi+V3(s*(4.8+t*.7),-1.6+t*4.0,3.0+t*.4),hR+V3(s*(2.2+t*.4),2.0+t*2.8,2.2)],6),np.r_[np.linspace(.3,.85,7),np.linspace(.8,.3,6)],.6)
    ej=PAT[n+'D'][1]-sR_
    for k in range(6): g=-1.1+2.2*k/5; C.linea(suave([sR_+V3(-s*1.8,2.5*math.sin(g),2.3-.4*abs(g)),sR_+V3(s*1.3,2.9*math.sin(g),2.1-.6*abs(g)),sR_+V3(s*2.9,2.5*math.sin(g),-1.6),sR_+ej*.52+V3(s*1.3,.5*math.sin(g),0)],6),np.r_[np.linspace(.2,.72,8),np.linspace(.7,.6,5),np.linspace(.55,.12,6)],.6)
print({k:[x.round(1).tolist() for x in v] for k,v in PAT.items() if k[0]=='R'})
if VE:
    ver(C,'rb',[(-90,14,96,0,24,0),(-140,18,96,0,24,0),(180,16,90,0,24,0),(-55,14,96,0,24,0),(-90,60,100,0,24,0),(0,16,90,0,24,0)] if VE=='1' else json.loads(VE),700,640); print(round(time.time()-T0)); sys.exit()
pun=lambda P:np.clip((9-P[:,2])/8,0,1)*.7
saca(C,tono_piel(puntas=pun),'rb_c',.09,.40,asta(AS))
np.save('rbue.npy',np.array([dict(J=c.J,nubes=NU,patas=PAT,manos=MA)],object),allow_pickle=True); print('cuerpo',round(time.time()-T0))

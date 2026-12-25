# El Portón: huesos, pesos, crin, luces y archivo
import sys; from comun import *
D=np.load('phue.npy',allow_pickle=True)[0]; K=np.load('pcab.npy',allow_pickle=True)[0]; c0,fw,up,CZ,ES=[K[k] for k in('c0','fw','up','CZ','ES')]; lx=np.array((1.,0,0)); G=lambda x,y,z:c0+lx*x+fw*y+up*z
Rg=Rig(); esp,cu=D['esp'],D['cu']; h,c=Rg.h,Rg.c
h('raiz',None,(0,0,0)); h('cadera','raiz',(0,-28,37)); h('lomo','cadera',(0,-16,51)); h('pecho','lomo',(0,-3,58))
c('cadera',(0,-39,25),(0,-26,38),8); c('lomo',(0,-22,44),(0,-10,54),9); c('pecho',(0,-3,56),(0,14,57),14); c('pecho',(0,10,44),(0,5,60),10)
nc=len(cu); ic=[1,6,11]
for i in range(3):
    h(f'cuello{i}','pecho' if i==0 else f'cuello{i-1}',cu[ic[i]])
    for a in range(ic[i],ic[i+1] if i<2 else nc-1): c(f'cuello{i}',cu[a],cu[a+1],np.interp(a/nc,[0,.5,1],[6.6,5.2,4.4]))
h('cabeza','cuello2',c0-fw*1.5); h('hojaR','cabeza',G(4.6,-.5,0)); h('hojaL','cabeza',G(-4.6,-.5,0)); h('rostro','cabeza',CZ)
PA,MA=D['patas'],D['manos']
for k in('RD','LD','RT','LT'):
    s=1 if k[0]=='R' else -1; dl=k[1]=='D'
    if dl: h('omo'+k[0],'pecho',(s*6,3.5,62)); c('omo'+k[0],(s*9,5,61),(s*13,7.5,60.5),8.5)
    Rg.pata(k,'omo'+k[0] if dl else 'cadera',*PA[k],MA[k],r=(7.4,5.4,4.0) if dl else (5.6,3.9,2.8),rd=1.5 if dl else 1.0)
for k in('RC','LC'): Rg.pata(k,'pecho',*PA[k],MA[k],r=(1.9,1.4,1.1),rd=.36)
# crin: cae por los flancos, detrás de los brazos, y por el cuello
P0=alta('pc'); arb=cKDTree(P0['P']); rn=np.random.RandomState(9); CH={}
def fuera(p,sep):
    d,i=arb.query(p); return P0['P'][i]+P0['N'][i]*sep if ((p-P0['P'][i])*P0['N'][i]).sum()<sep else np.asarray(p)
# manto: hasta dónde sale el costado en cada (y,z); el pelo cuelga por fuera de lo más salido que tenga encima
from scipy.ndimage import maximum_filter,gaussian_filter
YM,ZM=np.arange(-34,10.01,.5),np.arange(8,72.01,.5); MA_={}
for s,l in((1,'R'),(-1,'L')):
    p=P0['P']; lej=np.minimum.reduce([seg(p,PA[k][a],PA[k][a+1])-(9.5 if a==0 else 7) for k in(l+'D',l+'T') for a in(0,1)])>0; q=p[lej&(p[:,0]*s>1.5)&(np.abs(p[:,0])<19)]; E=np.zeros((len(YM),len(ZM))); np.maximum.at(E,(np.clip(((q[:,1]-YM[0])/.5).round().astype(int),0,len(YM)-1),np.clip(((q[:,2]-ZM[0])/.5).round().astype(int),0,len(ZM)-1)),q[:,0]*s)
    E=maximum_filter(E,(3,3)); 
    for a in range(len(ZM)-2,-1,-1): E[:,a]=np.maximum(E[:,a],E[:,a+1]-.10) # cae casi a plomo y se va pegando de a poco
    MA_[s]=gaussian_filter(E,(1.6,1.0))
def manto(p,s): return MA_[s][np.clip(((p[...,1]-YM[0])/.5).round().astype(int),0,len(YM)-1),np.clip(((p[...,2]-ZM[0])/.5).round().astype(int),0,len(ZM)-1)]
for s,l in((1,'R'),(-1,'L')):
    for i in range(7):
        y=-20.5+i*3.5; e=esp[np.abs(esp[:,1]-y).argmin()]; hu='cadera' if y<-24 else 'lomo' if y<-9 else 'pecho'; an=np.interp(y,[-32,-18,-4,2],[8.6,8.8,12.2,13.6]); z0=e[2]-np.interp(y,[-32,-18,-4,2],[1,2,3,3]); L=np.interp(y,[-32,-18,0],[19,27,30]); q=[fuera(np.array((s*an,y,z0)),.7)]
        for k in range(1,6): q.append(q[0]+np.array((s*(.9+.25*k),-.3*k,-L*k/5)))
        q=np.array(q); q[:,0]=s*np.maximum(np.abs(q[:,0]),manto(q,s)+.55)
        CH['velo',l,i]=q,hu,e
        for k in range(5): h(f'velo{l}{i}_{k}',hu if k==0 else f'velo{l}{i}_{k-1}',q[k])
    for i in range(3):
        b=[2,6,11][i]; p=cu[b]+np.array((s*[5.0,4.6,4.1][i],0,.2)); q=[p+np.array((s*.25*k,.1*k,-4.4*k)) for k in range(5)]; CH['crin',l,i]=np.array(q),f'cuello{i}',cu[b]
        for k in range(4): h(f'crin{l}{i}_{k}',f'cuello{i}' if k==0 else f'crin{l}{i}_{k-1}',q[k])
medios(Rg,PA)
N={x[0]:i for i,x in enumerate(Rg.H)}; print('huesos',len(N))
g=GLB(); g.esqueleto(Rg.H); sal={}
def mapas(n,q=90):
    z=np.load(f'mapa_{n}.npz'); return [g.tex(z[k],q) for k in 'cno']
def mpiel(nom,t): return g.mat(name=nom,pbrMetallicRoughness=dict(baseColorTexture=dict(index=t[0]),metallicRoughnessTexture=dict(index=t[2]),metallicFactor=0,roughnessFactor=1),normalTexture=dict(index=t[1]),occlusionTexture=dict(index=t[2]))
def zona(P,Z):
    o=np.zeros((len(P),len(Z)),'f4')
    for i,z in enumerate(Z):
        if z=='c': continue
        o[:,i]=(P[:,0]*(1 if z[0]=='R' else -1)<0)|((P[:,1]<-14) if z[1]=='D' else (P[:,1]>-10) if z[1]=='T' else (P[:,1]<14.5)|(np.abs(P[:,0])>16.5)|(P[:,2]<36))
    return o
z=np.load('baja_pc.npz'); v,f=z['v'],z['f']; W,ra=Rg.duro(v,zona); W=pesos(v,f,W,ra); W=anatomia(v,f,W,D['nubes'],Rg); j,w=cuatro(W); m=z['m']; g.malla('cuerpo',v[m],z['N'][m],z['uv'],z['i'],j[m],w[m],mpiel('piel',mapas('pc')))
for n,b in(('pr','hojaR'),('pl','hojaL'),('pg','cabeza')):
    z=np.load(f'baja_{n}.npz'); v=z['v']; m=z['m']; j=np.tile([N[b],N['rostro'],0,0],(len(v),1)); a=np.clip(1.7-np.linalg.norm((v-CZ-fw*1.2)/[1,1,1.3],axis=1)/2.4,0,1) if n=='pg' else np.zeros(len(v)); w=np.c_[1-a,a,a*0,a*0]
    if n!='pg': # el arranque de la hoja sigue a la cabeza: la piel se estira en la bisagra
        t=np.clip(1-((v-c0)@fw+1.6)/4.6,0,1)*(((v-c0)@up)<5.5); j[:,1]=N['cabeza']; w=np.c_[1-t,t,t*0,t*0]
    g.malla(dict(pr='hoja_der',pl='hoja_izq',pg='rostro')[n],v[m],z['N'][m],z['uv'],z['i'],j[m],w[m],mpiel(n,mapas(n,90)))
L=[]
def mechon(tipo,l,u,nn,cab,lg,des,an,n=26):
    """cab: puntos pegados al cuerpo antes de colgar"""
    M_=[k for k in CH if k[0]==tipo and k[1]==l]; i=int(np.clip(math.floor(u),0,len(M_)-2)); fu=u-i; (q0,h0,_),(q1,h1,_)=CH[tipo,l,i],CH[tipo,l,i+1]; ca=q0*(1-fu)+q1*fu; NS=len(ca)-1; sep_=rn.uniform(.45,.95); fin=ca+des*np.linspace(.5,1.6,len(ca))[:,None]; me=np.vstack([cab,fin]); s_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(me,axis=0),axis=1))]; s0=s_[len(cab)]; x=np.linspace(0,s0+(s_[-1]-s0)*lg,n); p=np.stack([np.interp(x,s_,me[:,k]) for k in range(3)],1); k=(x-s0)/((s_[-1]-s0)/NS); J_=np.zeros((n,4),int); w_=np.zeros((n,4))
    for b in range(n):
        if k[b]<0: J_[b,:2]=[N[h0],N[h1]]; w_[b,:2]=[1-fu,fu]
        else: e=min(NS-1,int(k[b])); f_=max(0,k[b]-e-.5) if e<NS-1 else 0; e2=min(NS-1,e+1); J_[b]=[N[f'{tipo}{l}{i}_{e}'],N[f'{tipo}{l}{i+1}_{e}'],N[f'{tipo}{l}{i}_{e2}'],N[f'{tipo}{l}{i+1}_{e2}']]; w_[b]=[(1-fu)*(1-f_),fu*(1-f_),(1-fu)*f_,fu*f_]
    for _ in range(3): # el mechón va por encima del músculo, nunca a través
        d_,ii=arb.query(p); nn_=P0['N'][ii]; g_=((p-P0['P'][ii])*nn_).sum(1); mal=(d_<6)&(g_<sep_); p[mal]+=nn_[mal]*(sep_-g_[mal])[:,None]*[1,1,.3]; p[1:-1]=p[1:-1]*(1 if _==2 else .5)+(p[:-2]+p[2:])*(0 if _==2 else .25)
    if tipo=='velo': s=1 if l=='R' else -1; x_=manto(p,s)+sep_*.9-.2; p[:,0]=s*np.where(p[:,2]<e_z-1.5,np.maximum(np.abs(p[:,0]),x_),np.abs(p[:,0])); p[1:-1]=p[1:-1]*.4+(p[:-2]+p[2:])*.3
    T=np.array((0,1,0))+rn.uniform(-.6,.6)*np.array((1,0,0)); T/=np.linalg.norm(T); u0=rn.uniform(0,.25); L.append(cinta(p,np.tile(T,(n,1)),an*np.interp(np.linspace(0,1,n),[0,.2,1],[.7,1,.85]),u0,u0+.75,J_,w_))
for l,s in(('R',1),('L',-1)):
    for q in range(330):
        u=rn.uniform(0,5.999); i=int(u); fu=u-i; e=CH['velo',l,i][2]*(1-fu)+CH['velo',l,i+1][2]*fu; r=CH['velo',l,i][0][0]*(1-fu)+CH['velo',l,i+1][0][0]*fu; a=rn.uniform(.42,.86) if rn.rand()<.85 else rn.uniform(.15,.42); ini=e+np.array((s*1.5,rn.uniform(-1,1),4.6)); cab=[fuera(ini*(1-t)+r*t,.12+.5*t) for t in np.linspace(a,.92,4)]; cab[0]=cab[0]-une3(cab[0]-e)*.35; e_z=e[2]
        mechon('velo',l,u,0,np.array(cab),rn.uniform(.4,1)*np.interp(u,[0,1.3,5,6],[.35,1,1,.6]),np.array((s*rn.uniform(-.3,1.1),rn.uniform(-.9,.9),0)),rn.uniform(.5,1.0))
    for q in range(90):
        u=rn.uniform(0,1.999); i=int(u); fu=u-i; e=CH['crin',l,i][2]*(1-fu)+CH['crin',l,i+1][2]*fu; r=CH['crin',l,i][0][0]*(1-fu)+CH['crin',l,i+1][0][0]*fu; ini=e+np.array((s*.4,-.5,5.0)); a=rn.uniform(0,.6); cab=[fuera(ini*(1-t)+r*t+np.array((s*1.4,0,1.2))*math.sin(t*3.1),.2+.4*t) for t in np.linspace(a,.9,4)]; mechon('crin',l,u,0,np.array(cab),rn.uniform(.45,1),np.array((s*rn.uniform(-.2,.8),rn.uniform(-.8,.8),0)),rn.uniform(.6,1.0),18)
P,U,F,Nn,J_,w_=junta(L); w_/=w_.sum(1,keepdims=True); Nn=une3(np.c_[np.sign(P[:,0])*.8,P[:,0]*0+.1,P[:,0]*0+.45]+rn.normal(0,.05,(len(P),3))); Nn=peina(L,Nn); tp=g.tex(tex_pelo(sem=5),88,modo='RGBA'); mp=g.mat(name='pelo',doubleSided=True,alphaMode='MASK',alphaCutoff=.4,pbrMetallicRoughness=dict(baseColorTexture=dict(index=tp),metallicFactor=0,roughnessFactor=.45)); g.malla('pelo',P,Nn,U,F,J_,w_,mp)
ml=g.mat(name='luz',pbrMetallicRoughness=dict(baseColorFactor=[.12,.02,.01,1],metallicFactor=0,roughnessFactor=.32))
def luz(nom,L,hu,sub=4,**k):
    S=[saco(p,r,i,sub,**k) for i,(p,r) in enumerate(L)]; o=np.cumsum([0]+[len(x[0]) for x in S]); v=np.concatenate([x[0] for x in S]); f=np.concatenate([x[1]+o[i] for i,x in enumerate(S)]); c=np.concatenate([x[2] for x in S]); n=len(v); hu=hu if isinstance(hu,list) else [(hu,1)]; j=np.zeros((n,4),int); w=np.zeros((n,4))
    for q,(a,b) in enumerate(hu): j[:,q]=N[a]; w[:,q]=b
    g.malla('luz_'+nom,v,normales(v,f),np.zeros((n,2)),f,j,w,ml,c); sal[nom]=dict(p=aY(np.mean([p for p,_ in L],0)).tolist(),r=max(r for _,r in L),hueso=hu[0][0])
luz('vientre',[((0,9.0,55.2),2.9),((-1.7,7.6,47.5),2.2),((1.8,5.0,41.0),1.9)],'pecho',4)
for k in('RD','LD'): luz('codo'+k,[(PA[k][1]+np.array((0,2.9,1.6)),2.3)],[(k+'0',.5),(k+'1',.5)],forma=(.95,.75,1.2))
luz('lomo',[(esp[i]+np.array((0,1.3,z)),r) for i,z,r in((10,6.0,1.6),(15,6.9,1.9),(20,7.4,1.6))],'lomo'); luz('rostro',[(G(0,4.6,-3.9),1.0),(G(-2.4,4.4,2.2),.7),(G(2.5,4.4,2.0),.75)],'cabeza',rojo=True)
g.guarda('porton.glb'); json.dump(dict(luz=sal,pecho=[0,54,-3,17],H=[(a,b,aY(c).tolist()) for a,b,c in Rg.H]),open('porton.json','w'))

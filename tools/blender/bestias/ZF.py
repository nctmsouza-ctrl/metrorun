# La Zancuda: huesos, pesos, pelo, mortaja, luces y archivo
import sys; from comun import *
D=np.load('zhue.npy',allow_pickle=True)[0]; K=np.load('zcab.npy',allow_pickle=True)[0]; CZ,ES,M=K['CZ'],K['ES'],K['M']; G=lambda x,y,z:np.array((x,y,z))@M.T*ES+CZ
Rg=Rig(); esp,cu=D['esp'],D['cu']; h,c=Rg.h,Rg.c
h('raiz',None,(0,0,0)); h('cadera','raiz',(0,-15.5,57.6)); h('lomo','cadera',(0,-7.5,60.2)); h('pecho','lomo',(0,1.0,61.6))
c('cadera',(0,-21,54),(0,-12,58.5),4.6); c('lomo',(0,-11,59),(0,-3,60.8),3.9); c('pecho',(0,0,58),(0,11,58),9.5); c('pecho',(0,-2,62),(0,12,62.5),4)
ic=[0,5,10,15,20,25]; 
for i in range(5):
    h(f'cuello{i}','pecho' if i==0 else f'cuello{i-1}',cu[ic[i]+(1 if i==0 else 0)]); 
    for a in range(ic[i],ic[i+1] if i<4 else len(cu)-2): c(f'cuello{i}',cu[a],cu[a+1],np.interp(a/len(cu),[0,.2,.5,1],[4.2,3.1,2.3,2.1]))
h('cabeza','cuello4',cu[-3]); h('quijada','cabeza',G(0,.30,-.22))
PA=D['patas']
for k in('RD','LD','RT','LT'):
    s=1 if k[0]=='R' else -1
    if k[1]=='D': h('omo'+k[0],'pecho',(s*3.6,5.0,63.0)); c('omo'+k[0],(s*4.6,6,62.8),(s*5.9,9.6,59.6),3.4)
    Rg.pata(k,'omo'+k[0] if k[1]=='D' else 'cadera',*PA[k],D['manos'][k])
# --- pelo: cadenas alrededor de la cabeza que caen casi al suelo
rn=np.random.RandomState(7); NC=14; NS=7; AN=np.linspace(math.radians(52),math.radians(308),NC); cen=CZ+np.array((0,-.6,0)); lar=np.array([36+4*math.sin(i*1.9) for i in range(NC)]); PC={}
for i,a in enumerate(AN):
    d=np.array((math.sin(a),math.cos(a),0)); q=[cen+d*[3.9,4.9,0]+[0,0,3.6]]; 
    for k in range(1,NS+1): q.append(cen+d*[4.5+.25*k,5.4+.25*k,0]+[0,0,3.2-lar[i]*k/NS])
    PC[i]=np.array(q); 
    for k in range(NS): h(f'pelo{i:02d}_{k}','cabeza' if k==0 else f'pelo{i:02d}_{k-1}',q[k])
# crin del cuello y mortaja del lomo
CR={}
for i in range(5):
    p=cu[4+i*4]+np.array((0,-.6,-1.6)); q=[p+np.array((0,-.25*k,-2.9*k)) for k in range(5)]; CR[i]=np.array(q); hu=f'cuello{min(4,(4+i*4)//5)}'
    for k in range(4): h(f'crin{i}_{k}',hu if k==0 else f'crin{i}_{k-1}',q[k])
VE={}
for s,l in((1,'R'),(-1,'L')):
    for i in range(6):
        y=-13+i*4.0; hu=('cadera','lomo','lomo','pecho','pecho','pecho')[i]; z0=62.2-abs(i-3.4)*.45; b=(5.4,4.4,5.4,8.0,8.9,8.2)[i]
        q=[(s*b*.98,y,57.6-(2 if i<3 else 0)),(s*(b+.9),y-.3,51.5),(s*(b+1.3),y-.7,45),(s*(b+1.4),y-1.1,38.5),(s*(b+1.4),y-1.4,32),(s*(b+1.3),y-1.6,25.5)]; VE[l,i]=np.array(q,'f4'),np.array((s*.9,y,z0+1.0)),hu
        for k in range(5): h(f'velo{l}{i}_{k}',hu if k==0 else f'velo{l}{i}_{k-1}',q[k])
medios(Rg,PA)
N={x[0]:i for i,x in enumerate(Rg.H)}; print('huesos',len(N))
g=GLB(); g.esqueleto(Rg.H); sal={}
def mapas(n,q=90):
    z=np.load(f'mapa_{n}.npz'); return [g.tex(z[k],q) for k in 'cno']
def mpiel(nom,t): return g.mat(name=nom,pbrMetallicRoughness=dict(baseColorTexture=dict(index=t[0]),metallicRoughnessTexture=dict(index=t[2]),metallicFactor=0,roughnessFactor=1),normalTexture=dict(index=t[1]),occlusionTexture=dict(index=t[2]))
def zona(P,Z):
    o=np.zeros((len(P),len(Z)),'f4')
    for i,z in enumerate(Z):
        if z!='c': o[:,i]=(P[:,0]*(1 if z[0]=='R' else -1)<0)|((P[:,1]>-3)!=(z[1]=='D'))
    return o
z=np.load('baja_zc.npz'); v,f=z['v'],z['f']; W,ra=Rg.duro(v,zona); W=pesos(v,f,W,ra); W=anatomia(v,f,W,D['nubes'],Rg); j,w=cuatro(W); m=z['m']; g.malla('cuerpo',v[m],z['N'][m],z['uv'],z['i'],j[m],w[m],mpiel('piel',mapas('zc')))
z=np.load('baja_zh.npz'); v=z['v']; q=np.load('zmand.npz'); d,i=cKDTree(q['P']).query(v,k=6); a=1/(d+.05)**2; wm=(q['W'][i]*a).sum(1)/a.sum(1); wm[v[:,2]>CZ[2]-.5]=0
j=np.tile(np.array([N['cabeza'],N['quijada'],0,0]),(len(v),1)); w=np.c_[1-wm,wm,wm*0,wm*0]; m=z['m']; g.malla('cabeza',v[m],z['N'][m],z['uv'],z['i'],j[m],w[m],mpiel('cabeza',mapas('zh',92)))
# mechones
Hc=alta('zh'); sel=(Hc['P'][:,2]>CZ[2]+1.6)&(np.linalg.norm((Hc['P']-CZ-np.array((0,0,1)))/[1.05,1.1,1],axis=1)<6.6)&(Hc['N'][:,2]>-.2); sp_,sn=Hc['P'][sel],Hc['N'][sel]; ang=np.arctan2(sp_[:,0]-cen[0],sp_[:,1]-cen[1]+1.0)%(2*math.pi); L=[]
arc=cKDTree(Hc['P'])
def fuera(p,sep):
    d,i=arc.query(p); n=Hc['N'][i]; q=((p-Hc['P'][i])*n).sum(1); return p+n*np.maximum(0,sep-q)[:,None] if len(p) else p
def busca(a,alto):
    d=np.abs((ang-a+math.pi)%(2*math.pi)-math.pi)*4+np.abs(sp_[:,2]-(CZ[2]+alto)); return d.argmin()
for q in range(420):
    a=rn.uniform(AN[0]-.10,AN[-1]+.10); u=(a-AN[0])/(AN[1]-AN[0]); i0=int(np.clip(math.floor(u),0,NC-2)); fu=np.clip(u-i0,0,1); alt=rn.uniform(2.4,6.2); r=busca(a,alt); A=sp_[r]+sn[r]*.05; ca=PC[i0]*(1-fu)+PC[i0+1]*fu; lg=rn.uniform(.5,1.0); capa=rn.uniform(-.75,.9); dr=np.array((math.sin(a),math.cos(a),0)); T=np.array((math.cos(a),-math.sin(a),0))
    des=rn.uniform(-.7,.7); fin=ca[1:]+dr*capa+T*des*np.linspace(.4,1.5,NS)[:,None]; pr=A+sn[r]*.35+dr*.5; me=np.vstack([A,(A+ca[0]+dr*(.35+capa*.4))/2+sn[r]*.9,ca[0]+dr*(.4+capa*.6),fin]); s_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(me,axis=0),axis=1))]; n=22; x=s_[-1]*lg*np.linspace(0,1,n)**1.35; p=np.stack([np.interp(x,s_,me[:,k]) for k in range(3)],1); p[1:-1]=(p[:-2]+2*p[1:-1]+p[2:])/4; cb=p[:,2]>CZ[2]-1.5; p[cb]=fuera(p[cb],.10+.30*rn.rand())
    # pesos: arriba la cabeza, abajo las dos cadenas vecinas
    k=np.clip((ca[0][2]-p[:,2])/(lar[i0]/NS)+.0,-1,NS-1); J_=np.zeros((n,4),int); w_=np.zeros((n,4))
    for b in range(n):
        if k[b]<0: J_[b]=[N['cabeza'],0,0,0]; w_[b]=[1,0,0,0]
        else:
            e=int(k[b]); f_=k[b]-e; f_=max(0,(f_-.5))
            if e==NS-1: f_=0
            J_[b]=[N[f'pelo{i0:02d}_{e}'],N[f'pelo{i0+1:02d}_{e}'],N[f'pelo{i0:02d}_{min(e+1,NS-1)}'],N[f'pelo{i0+1:02d}_{min(e+1,NS-1)}']]; w_[b]=[(1-fu)*(1-f_),fu*(1-f_),(1-fu)*f_,fu*f_]
    ld=une3(T+dr*rn.uniform(-.55,.55)); an=rn.uniform(.65,1.15)*np.interp(np.linspace(0,1,n),[0,.15,.6,1],[.8,1,1.0,.8]); u0=rn.uniform(0,.25); L.append(cinta(p,np.tile(ld,(n,1)),an,u0,u0+.75,J_,w_))
for q in range(110):
    i=rn.randint(0,5); c0=CR[i]; b=rn.randint(3,24); p0=cu[b]+np.array((rn.uniform(-1.2,1.2),0,-1.0)); i=int(np.clip((b-4)/4,0,4)); c0=CR[i]; n=9; lg=rn.uniform(.5,1); des=p0-c0[0]; p=np.array([np.array([np.interp(t*lg*4,range(5),c0[:,k]) for k in range(3)])+des for t in np.linspace(0,1,n)]); J_=np.zeros((n,4),int); w_=np.zeros((n,4)); 
    for e,t in enumerate(np.linspace(0,1,n)*lg*4): a=min(3,int(t)); fr=max(0,t-a-.5) if a<3 else 0; J_[e,:2]=[N[f'crin{i}_{a}'],N[f'crin{i}_{min(3,a+1)}']]; w_[e,:2]=[1-fr,fr]
    an=rn.uniform(.35,.7); u0=rn.uniform(0,.4); th=rn.uniform(0,3.14); L.append(cinta(p,np.tile((math.cos(th),math.sin(th),0),(n,1)),np.full(n,an),u0,u0+.5,J_,w_))
P,U,F,Nn,J_,w_=junta(L); w_/=w_.sum(1,keepdims=True); Nn=une3(Nn*.4+une3(P-(cen-[0,0,8]))*.9*[1,1,.3]); Nn=peina(L,Nn); tp=g.tex(tex_pelo(),88,modo='RGBA'); mp=g.mat(name='pelo',doubleSided=True,alphaMode='MASK',alphaCutoff=.4,pbrMetallicRoughness=dict(baseColorTexture=dict(index=tp),metallicFactor=0,roughnessFactor=.42)); g.malla('pelo',P,Nn,U,F,J_,w_,mp)
# mortaja: paño que nace del espinazo y termina en jirones
def tela(S=(1024,1024),sem=4):
    y,x=np.mgrid[0:S[1],0:S[0]].astype('f4'); u,v_=x/S[0],y/S[1]; q=lambda a,b,o:rfr(np.stack([u*a+o,v_*b+o,0*u+o],-1).reshape(-1,3)).reshape(u.shape)
    tir=q(14,.7,3); lar=.50+.34*q(9,0,8)+.12*q(30,0,2); al=(v_<lar+.16)*(1-(tir>.35)*(v_>.30)*(tir*.9+v_*.5>.55))*(1-(q(6,7,5)-.55+.35*v_*0>.18)*(v_>.12)); hil=.5+.5*np.sin(x*2.1)*np.sin(y*2.1); b=.5+.5*q(5,4,1); ma=np.clip(q(4,1.2,21)*1.8+.1,0,1); hu=np.clip((v_-lar+.10)/.30+q(18,2,7)*.4,0,1); c=np.stack([.40+.20*b,.35+.18*b,.28+.15*b],-1)*(1-.55*hu[...,None]); c=c*(1-ma[...,None]*np.array([.38,.52,.62]))*(1-.25*v_[...,None])*(.8+.2*hil[...,None])*(.75+.5*q(26,3,6)[...,None]*.6+.2)
    return np.dstack([np.clip(c*255*1.25,0,255),al*255]).astype('u1')
L=[]
for l in 'RL':
    sg=1 if l=='R' else -1; nu,nv=31,26; V_=[];U=[];J_=[];w_=[]
    for a in range(nv):
        t=a/(nv-1)
        for b in range(nu):
            x=b/(nu-1)*5; i=min(4,int(x)); fx=x-i; q0,s0,h0=VE[l,i]; q1,s1,h1=VE[l,i+1]; q=q0*(1-fx)+q1*fx; o=s0*(1-fx)+s1*fx; ca=np.vstack([o,(o+q[0])/2+[sg*1.6,0,2.0],q]); y=t*7; k=min(6,int(y)); fy=y-k; p=ca[k]*(1-fy)+ca[k+1]*fy; p=p+np.array((sg,0,0))*(.35*math.sin(x*7.3)+.2*math.sin(x*17))*min(1,t*2.2); V_.append(p); U.append((x/5,t)); e=y-2
            if e<0: J_.append([N[h0],N[h1],0,0]); w_.append([1-fx,fx,0,0])
            else: e_=min(4,int(e)); fr=max(0,e-e_-.5) if e_<4 else 0; e2=min(4,e_+1); J_.append([N[f'velo{l}{i}_{e_}'],N[f'velo{l}{i+1}_{e_}'],N[f'velo{l}{i}_{e2}'],N[f'velo{l}{i+1}_{e2}']]); w_.append([(1-fx)*(1-fr),fx*(1-fr),(1-fx)*fr,fx*fr])
    V_=np.array(V_,'f4'); F=[(a*nu+b,a*nu+b+1,(a+1)*nu+b,a*nu+b+1,(a+1)*nu+b+1,(a+1)*nu+b) for a in range(nv-1) for b in range(nu-1)]; F=np.array(F).reshape(-1,3); Nv=normales(V_,F); Nv*=np.sign((Nv[:,0]*sg).mean()); L.append((V_,np.array(U,'f4'),F,Nv,np.array(J_),np.array(w_)))
P,U,F,Nn,J_,w_=junta(L); tv=g.tex(tela(),85,modo='RGBA'); mv=g.mat(name='velo',doubleSided=True,alphaMode='MASK',alphaCutoff=.5,pbrMetallicRoughness=dict(baseColorTexture=dict(index=tv),metallicFactor=0,roughnessFactor=.92)); g.malla('velo',P,Nn,U,F,J_,w_,mv)
ml=g.mat(name='luz',pbrMetallicRoughness=dict(baseColorFactor=[.12,.02,.01,1],metallicFactor=0,roughnessFactor=.32))
def luz(nom,L,hu,sub=4,**k):
    S=[saco(p,r,i,sub,**k) for i,(p,r) in enumerate(L)]; o=np.cumsum([0]+[len(x[0]) for x in S]); v=np.concatenate([x[0] for x in S]); f=np.concatenate([x[1]+o[i] for i,x in enumerate(S)]); c=np.concatenate([x[2] for x in S]); n=len(v); hu=hu if isinstance(hu,list) else [(hu,1)]; j=np.zeros((n,4),int); w=np.zeros((n,4))
    for q,(a,b) in enumerate(hu): j[:,q]=N[a]; w[:,q]=b
    g.malla('luz_'+nom,v,normales(v,f),np.zeros((n,2)),f,j,w,ml,c); sal[nom]=dict(p=aY(np.mean([p for p,_ in L],0)).tolist(),r=max(r for _,r in L),hueso=hu[0][0])
luz('corazon',[((0,8.6,56.2),2.5),((-2.5,5.2,51.4),1.55),((2.4,11.0,51.0),1.5),((.6,2.8,54.5),1.2)],'pecho',4)
for k in PA: 
    q=1 if k[1]=='D' else -1; luz('codo'+k,[(PA[k][1]+np.array((0,q*1.15,.3)),1.25)],[(k+'0',.5),(k+'1',.5)],forma=(.8,.8,1.25))
luz('nuca',[((0,-8.6,63.0),1.5),((0,-11.4,61.9),1.1),((0,-5.9,63.6),1.0)],'lomo'); luz('boca',[(G(0,.42,-.62),1.15)],'cabeza',rojo=True)
g.guarda('zancuda.glb'); json.dump(dict(luz=sal,H=[(a,b,aY(c).tolist()) for a,b,c in Rg.H]),open('zancuda.json','w'))

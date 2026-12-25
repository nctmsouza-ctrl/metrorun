# El Ovillo, segunda versión: de las tres esculturas (OB cuerpo, OE placas, OH cabeza) al modelo de juego. Esqueleto igual al de las bestias (lo mueve bestia-marcha.js), en m; 1 unidad de escultura = 1/40 m
# El espinazo se cierra en rueda con las cuentas de ov.py, las mismas que repite el juego. Huesos con x adelante: detalle que sigue a su padre cuando muere. uso: python3 rig/hace_o.py
import sys,os,json,struct,io; sys.path.insert(0,'/root/w'); os.chdir('/root/w'); from comun import *; from PIL import Image; import ov
U_=40.; W_,H_=5632,2048; V=lambda *a:np.array(a,'f8')
D=np.load('obue.npy',allow_pickle=True)[0]; K=np.load('ocab.npy',allow_pickle=True)[0]; CZ,ES,M=K['CZ'],K['ES'],K['M']; G=lambda x,y,z:np.array((x,y,z))@M.T*ES+CZ
Rg=Rig(); h,c=Rg.h,Rg.c; PU={}; PT={k:np.r_[0,ov.PT[i]] for i,k in enumerate(ov.NO)}; FI={k:np.r_[0,ov.PT[i+1]] for i,k in enumerate(ov.NO)}
h('raiz',None,(0,0,0)); h('cadera','raiz',D['J']['root']+V(0,-1.2,1.5)); h('lomo','cadera',PT['lomo']); h('pecho','lomo',PT['pecho'])
c('cadera',(0,-12,35),(0,-8,41),7.8); c('lomo',(0,-5.5,44),(0,-1.5,49.5),8.4); c('pecho',(0,1.5,51.5),(0,10,55.5),10.5)
for i in range(3): h(f'cuello{i}','pecho' if i==0 else f'cuello{i-1}',PT[f'cuello{i}']); c(f'cuello{i}',PT[f'cuello{i}']-[0,0,1.5],FI[f'cuello{i}']-[0,0,1.2],5.0)
h('ca','cuello2',CZ-V(0,.4,.2)); PU['ca']=G(0,.7,1.3)
for i in range(5): k=f'cola{i}'; h(k,'cadera' if i==0 else f'cola{i-1}',FI[k]); c(k,FI[k],PT[k],6.5 if i<4 else 5.0,'k')
PA,MA=D['patas'],D['manos']
for k in('RD','LD','RT','LT'):
    s=1 if k[0]=='R' else -1; dl=k[1]=='D'
    if dl: h('omo'+k[0],'pecho',(s*3.5,8.5,56)); c('omo'+k[0],(s*5.5,9.5,56),(s*8.0,10,55.5),5.0)
    Rg.pata(k,'omo'+k[0] if dl else 'cadera',*PA[k],MA[k],r=(5.2,4.4,3.0) if dl else (6.2,4.8,3.2),rd=1.05 if dl else .95); PU[k+'m']=(MA[k][3,4]+MA[k][4,4])/2
medios(Rg,PA)
# placas: cada fila son tres huesos (centro y costados) para poder erizarse
FIL={}
for q,p in enumerate(ov.PL):
    f,l=p['n'][1:-1].rstrip('RL'),('C' if p['n'][-1]=='c' else p['n'][-2]); FIL.setdefault((int(f),l),[]).append(q)
for (f,l),L in FIL.items():
    p=ov.PL[L[0]]; k=f'xe{f}{l}'; b=p['c']-p['M'][:,1]*p['L']*.40-p['M'][:,2]*1.2; h(k,p['h'],b); PU[k]=b+p['M'][:,1]*10; PU['n'+k]=b+p['M'][:,2]*10
# pelo: nace de las sienes, bajo la primera placa, y cae a los lados de la cara
rn=np.random.RandomState(11); NC=6; NS=4; AN=np.concatenate([np.radians([62,88,116]),np.radians([244,272,298])]); cen=G(0,.22,.30); lar=np.array([15+3*math.sin(i*2.3+.6) for i in range(NC)]); PC={}
for i,a in enumerate(AN):
    d=V(math.sin(a),math.cos(a),0); q=[cen+d*[3.9,4.8,0]+[0,0,3.0]]
    for k in range(1,NS+1): q.append(cen+d*[4.5+.25*k,5.5+.3*k,0]+[0,0,2.6-lar[i]*k/NS])
    PC[i]=np.array(q); PU[f'p{i}_{NS-1}']=q[NS]
    for k in range(NS): h(f'p{i}_{k}','ca' if k==0 else f'p{i}_{k-1}',q[k])
nm=lambda n:('x'+n) if (n[:2] in PA and n[2] in 'dhc') else n
H=[(nm(a),nm(b) if b else None,p) for a,b,p in Rg.H]; Rg.H=[(a,b,p) for a,b,p in Rg.H]; N={x[0]:i for i,x in enumerate(Rg.H)}; NN=len(N); print('huesos',NN,[(a,[round(float(x),1) for x in p]) for a,b,p in Rg.H if a in('ca','pecho','cadera')])
col=np.zeros((H_,W_,3),'u1'); nor=np.full((H_,W_,3),(128,128,255),'u1'); mat=np.full((H_,W_,3),(0,180,0),'u1'); TX=lambda uv,r:(uv*r[2]+[r[0],r[1]])/[W_,H_]
def pega(n,r):
    z=np.load(f'mapa_{n}.npz'); x,y,s=r; o=z['o']; ao=o[...,0:1].astype('f4')/255; col[y:y+s,x:x+s]=np.clip(z['c']*(.62+.38*ao),0,255); nor[y:y+s,x:x+s]=z['n']; mat[y:y+s,x:x+s]=np.stack([(ao[...,0]*61).astype('u1'),o[...,1],o[...,2]],-1)   # rojo: hasta 61, sombra propia; más arriba, luz
RC,RE,RH=(0,0,2048),(2048,0,2048),(4096,0,1536); pega('ob_c',RC); pega('oe_c',RE); pega('oh_h',RH)
q_=col[:2048,2048:4096].astype('f4'); g_=q_.mean(2,keepdims=True); col[:2048,2048:4096]=np.clip((g_+(q_-g_)*.72)*.74,0,255);   # hueso opaco: con la linterna encima se quemaba
P=[];Nr=[];UV=[];F=[];J=[];Q=[];o=0
def suma(v,n,uv,f,j,w):
    global o; f=np.asarray(f).astype('i8').copy(); gn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); al=(gn*n[f].sum(1)).sum(1)<0; f[al]=f[al][:,::-1]; P.append(v/U_); Nr.append(n); UV.append(uv); F.append(f+o); J.append(np.asarray(j)); Q.append(np.asarray(w,'f8')); o+=len(v)
def zona(X,Z):
    r=np.zeros((len(X),len(Z)),'f4'); de=(X[:,1]<np.interp(X[:,2],[0,10,30,36,40],[-14.5,-14.5,-13.2,-13,-30]))
    for i,z in enumerate(Z):
        if z=='k': r[:,i]=~(de|((X[:,1]<-11)&(np.abs(X[:,0])<9.5)&(X[:,2]<37)))
        elif z!='c': r[:,i]=(X[:,0]*(1 if z[0]=='R' else -1)<0)|de|((X[:,1]<4) if z[1]=='D' else (X[:,1]>8)|(X[:,2]>42))
        else: r[:,i]=de&(X[:,2]<33)
    return r
z=np.load('baja_ob_c.npz'); v,f=z['v'],z['f']; Wt,ra=Rg.duro(v,zona); Wt=pesos(v,f,Wt,ra); Wt=anatomia(v,f,Wt,D['nubes'],Rg); j,w=cuatro(Wt); m=z['m']; suma(v[m],z['N'][m],TX(z['uv'],RC),z['i'],j[m],w[m]); print('cuerpo',len(f))
O=np.load('oplacas.npy'); z=np.load('baja_oe_c.npz'); v,f,m=z['v'].astype('f8'),z['f'],z['m']; q=np.clip((v[:,1]//22.5).astype(int)*8+(v[:,0]//20.5).astype(int),0,len(O)-1); du={x:k for k,L in FIL.items() for x in L}; v2,N2=v.copy(),z['N'].astype('f8').copy(); jb=np.zeros(len(v),int)
for i,p in enumerate(ov.PL): s_=q==i; v2[s_]=(v[s_]-O[i])@p['M'].T+p['c']; N2[s_]=N2[s_]@p['M'].T; f_,l_=du[i]; jb[s_]=N[f'xe{f_}{l_}']
suma(v2[m],N2[m],TX(z['uv'],RE),z['i'],np.c_[jb,jb*0,jb*0,jb*0][m],np.tile([1.,0,0,0],(len(m),1))); print('placas',len(f))
z=np.load('baja_oh_h.npz'); v=z['v']; cu_=np.clip((-.25-((v-CZ)@M)[:,2]/ES)/.55,0,1)*.9; cu_=cu_*cu_*(3-2*cu_); m=z['m']; suma(v[m],z['N'][m],TX(z['uv'],RH),z['i'],np.tile([N['ca'],N['cuello2'],0,0],(len(v),1))[m],np.c_[1-cu_,cu_,cu_*0,cu_*0][m]); print('cabeza',len(z['f']))
# luz: entre las costillas abiertas, y otra bajo cada fila de placas, que solo se ve cuando se eriza;, con su parche de color
def parche(k,fn):
    s=250; x,y=4099+(k%6)*256,1539+(k//6)*256; g=(np.arange(s)+.5)/s*2-1; a,b=np.meshgrid(g,g); C,e,r=fn(a,b); col[y-3:y+s+3,x-3:x+s+3]=np.pad(np.clip(np.where(C<.0031308,C*12.92,1.055*np.maximum(C,1e-5)**(1/2.4)-.055)*255,0,255),((3,3),(3,3),(0,0)),'edge'); mat[y-3:y+s+3,x-3:x+s+3]=(int(e*255) if e else 52,int(r*255),64); return x,y,s
sac=[(D['luz'][i]-D['nor']*(1.5-.2*i)+V((-.3,.35,-.2)[i],0,0),(2.0,2.3,1.8)[i],'pecho',D['nor']) for i in range(3)]
for i,(p,r,hu_,e) in enumerate(sac):
    v,f,cc=saco(p,r,i,3); kd=cKDTree(une3(v-V(*p))); sx=V(1,0,0); sy=np.cross(sx,e)
    def fn(a,b): r_=np.hypot(a,b)/.93; q=np.minimum(1,.999/np.maximum(r_,1e-6)); x,y=a/.93*q,-b/.93*q; return cc[kd.query(x[...,None]*sx+y[...,None]*sy+np.sqrt(np.maximum(0,1-x*x-y*y))[...,None]*e)[1]],1.,.4
    x,y,s=parche(i,fn); q=une3(v-V(*p)); a,b=(q@sx)*.93,(q@sy)*.93; suma(v.astype('f8'),normales(v,f),np.stack([x+(a+1)/2*s,y+(1-b)/2*s],1)/[W_,H_],f,np.tile([N[hu_],0,0,0],(len(v),1)),np.tile([1,0,0,0],(len(v),1)))
# bajo cada fila, tendones encendidos que atan las placas al cuerpo: se estiran a la vista cuando se eriza
rl=np.random.RandomState(4)
for f_ in range(1,ov.NF-1):
    p=ov.PL[FIL[f_,'C'][0]]; sx,sy,n_=p['M'].T; an=7.6 if f_>1 else 3.2
    for x_ in np.linspace(-an,an,19 if f_>1 else 9):
        x_+=rl.uniform(-.35,.35); t=np.linspace(-1,1,9); r_=rl.uniform(.13,.36)*(.55+.75*np.abs(t)**1.6)*(1+.25*np.sin(t*7+x_)); la=rl.uniform(-.9,.9); on=rl.uniform(-.35,.35)
        c=p['c']-n_*(2.7+.05*x_*x_+rl.uniform(-.5,.5))-sy*1.0+(x_+la*t+on*np.sin(t*4+x_))[:,None]*sx+(t*3.0)[:,None]*sy+(.5*t*t)[:,None]*n_
        g=np.arange(6)/6*2*math.pi; w=(c[:,None]+r_[:,None,None]*(np.cos(g)[:,None]*sx+np.sin(g)[:,None]*n_)).reshape(-1,3); f=np.array([q for a in range(8) for b in range(6) for q in((a*6+b,a*6+(b+1)%6,a*6+6+b),(a*6+(b+1)%6,a*6+6+(b+1)%6,a*6+6+b))])
        if np.dot(np.cross(w[f[0,1]]-w[f[0,0]],w[f[0,2]]-w[f[0,0]]),w[f[0,0]]-c[0])<0: f=f[:,::-1]
        i=f_%3; x,y=4099+i*256,1539; a=np.clip(x_/an*.55+np.tile(np.cos(g),9)*.08,-.8,.8); b=np.repeat(t,6)*.72
        suma(w.astype('f8'),normales(w,f),np.stack([x+(a+1)/2*250,y+(1-b)/2*250],1)/[W_,H_],f,np.tile([N[p['h']],0,0,0],(len(w),1)),np.tile([1,0,0,0],(len(w),1)))
# pelo. lejos de las luces: de lejos la hebra promedia mucho dibujo y se prendía
x0,y0,s0=4900,1541,500; g_=np.arange(s0)/s0*2-1; b_,a_=np.meshgrid(g_,g_,indexing='ij'); C_=np.array((.017,.0148,.0138))*(1+.45*np.sin(a_*90)+.25*np.sin(a_*217))[...,None]; col[y0:y0+s0,x0:x0+s0]=np.clip(C_*12.92*255,0,255); mat[y0:y0+s0,x0:x0+s0]=(52,102,64); Hc=alta('oh_h'); Lh=(Hc['P']-CZ)@M/ES; sel=(Lh[:,2]>.30)&(np.abs(Lh[:,0])>.33)&(Lh[:,1]<.62); sp_,sn=Hc['P'][sel],Hc['N'][sel]; ang=np.arctan2(sp_[:,0]-cen[0],sp_[:,1]-cen[1])%(2*math.pi); arc=cKDTree(Hc['P']); L=[]
def fuera(p,sep):
    d,i=arc.query(p); n=Hc['N'][i]; q=((p-Hc['P'][i])*n).sum(1); return p+n*np.maximum(0,sep-q)[:,None]
for q in range(130):
    a=rn.uniform(AN[0]-.12,AN[2]+.2) if rn.rand()<.5 else rn.uniform(AN[3]-.2,AN[5]+.12); i0=int(np.clip(np.searchsorted(AN,a)-1,0,NC-2)); fu=np.clip((a-AN[i0])/(AN[i0+1]-AN[i0]),0,1); alt=rn.uniform(-.5,4.5); r=(np.abs((ang-a+math.pi)%(2*math.pi)-math.pi)*4+np.abs(sp_[:,2]-(cen[2]+alt))).argmin(); A=sp_[r]+sn[r]*.05; ca=PC[i0]*(1-fu)+PC[i0+1]*fu; lg=rn.uniform(.35,1.0); capa=rn.uniform(-.7,.9); dr=V(math.sin(a),math.cos(a),0); T=V(math.cos(a),-math.sin(a),0)
    des=rn.uniform(-.8,.8); fin=ca[1:]+dr*capa+T*des*np.linspace(.4,1.6,NS)[:,None]; me=np.vstack([A,(A+ca[0]+dr*(.35+capa*.4))/2+sn[r]*.8,ca[0]+dr*(.4+capa*.6),fin]); s_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(me,axis=0),axis=1))]; n=20; x=s_[-1]*lg*np.linspace(0,1,n)**1.3; p=np.stack([np.interp(x,s_,me[:,k]) for k in range(3)],1); p[1:-1]=(p[:-2]+2*p[1:-1]+p[2:])/4; cb=p[:,2]>cen[2]-4.5; p[cb]=fuera(p[cb],.10+.30*rn.rand()); k=(ca[0][2]-p[:,2])/(lar[i0]/NS)
    def peso(k,i0=i0,fu=fu):
        a,b,x,y=tramo(k,NS); c=np.clip(1+k*.8,0,1); J_=np.array([[N[f'p{i0}_{e}'],N[f'p{i0+1}_{e}'],N[f'p{i0}_{g}'],N[f'p{i0+1}_{g}']] for e,g in zip(a,b)]); w_=np.stack([(1-fu)*x,fu*x,(1-fu)*y,fu*y],1); q=k<.5; J_[q,2:]=[N['ca'],0]; w_[q]=np.stack([(1-fu)*c[q],fu*c[q],1-c[q],0*c[q]],1); return J_,w_
    def pega(c): q=c[:,2]>cen[2]-5; c[q]=fuera(c[q],.10+.25*rn.rand()); return c
    mechas(p,k,peso,rn,5,rn.uniform(.4,.95),rn.uniform(.14,.22),L,T,pega,onda=rn.uniform(.25,.7),lam=(5,10))
v,u,f,n,j,w,cp=junta(L); n=une3(une3(n)*.35+une3(v-(cen-[0,0,6]))*[1,1,.3]); n=peina(L,n); suma(v.astype('f8'),n,np.stack([x0+s0/2+((u[:,0]%.25)*4-.5)*60,y0+s0/2+(u[:,1]-.5)*200],1)/[W_,H_],f,j,w); print('pelo',len(f))
P=np.concatenate(P); Nr=une3(np.concatenate(Nr)); UV=np.concatenate(UV); F=np.concatenate(F); J=np.concatenate(J); Q=np.concatenate(Q); Q=np.clip(Q,0,None); Q/=Q.sum(1,keepdims=True); q8=np.round(Q*255).astype('i8'); q8[np.arange(len(q8)),q8.argmax(1)]+=255-q8.sum(1); J=np.where(q8==0,0,J); print('total',len(F),'tri',len(P),'vért')
np.savez('/root/w/rig/ovillo2.npz',P=P*U_,F=F,J=J,Q=Q,H=np.array([(x[0],x[1],tuple(x[2])) for x in Rg.H],object))
# ---------- .glb, como lo pide tools/empaquetar-trajes.js
jj=lambda p:[round(float(p[0])/U_,4),round(float(p[2])/U_,4),round(float(-p[1])/U_,4)]; b=bytearray(); BV=[]; AC=[]
def vis(d):
    while len(b)%4: b.append(0)
    BV.append(dict(buffer=0,byteOffset=len(b),byteLength=len(d))); b.extend(d); return len(BV)-1
CT={'u1':5121,'i1':5120,'u2':5123,'u4':5125,'f4':5126}
def acc(A,t,norm=False,**k): A=np.ascontiguousarray(A); AC.append(dict(bufferView=vis(A.tobytes()),componentType=CT[A.dtype.str[1:]],count=len(A),type=t,**({'normalized':True} if norm else {}),**k)); return len(AC)-1
g=aY(P); mi,ma=g.min(0),g.max(0); cv=col[np.clip((UV[:,1]*H_).astype(int),0,H_-1),np.clip((UV[:,0]*W_).astype(int),0,W_-1)].astype('f4')/255; cv=np.where(cv<.04045,cv/12.92,((cv+.055)/1.055)**2.4)
at=dict(POSITION=acc(np.round((g-mi)/(ma-mi)*65535).astype('u2'),'VEC3',True,min=[float(x) for x in mi],max=[float(x) for x in ma]),NORMAL=acc(np.round(aY(Nr)*127).astype('i1'),'VEC3',True),TEXCOORD_0=acc(np.clip(np.round(UV*65535),0,65535).astype('u2'),'VEC2',True),COLOR_0=acc(np.c_[np.round(cv*255),np.full(len(cv),255)].astype('u1'),'VEC4',True),JOINTS_0=acc(J.astype('u1'),'VEC4'),WEIGHTS_0=acc(q8.astype('u1'),'VEC4',True)); ix=acc(F.astype('u4').ravel(),'SCALAR'); im=[]
for I,ca in((col,92),(nor,93),(mat,92)): s=io.BytesIO(); Image.fromarray(I).save(s,'WEBP',quality=ca,method=4); im.append(dict(bufferView=vis(s.getvalue()),mimeType='image/webp'))
no=[x[0] for x in H]; hp=np.array([aY(np.array(x[2],'f8'))/U_ for x in H]); nd=[dict(name='personaje',mesh=0,skin=0)]
for i,(k,pa,_) in enumerate(H):
    q=dict(name=k,translation=[float(x) for x in hp[i]-(hp[no.index(pa)] if pa else 0)]); hi=[e+1 for e,x in enumerate(H) if x[1]==k]; nd.append(dict(q,children=hi) if hi else q)
IB=np.tile(np.eye(4,dtype='f4'),(NN,1,1)); IB[:,3,:3]=-hp; ex=dict(ax=.2,cuelgan=[],hu={k:[pa,*jj(p)] for k,pa,p in H},pu={k:jj(p) for k,p in PU.items()})
GL=dict(asset=dict(version='2.0',generator='Metrorunners, El Ovillo'),scene=0,scenes=[dict(nodes=[0,1])],nodes=nd,skins=[dict(joints=list(range(1,NN+1)),inverseBindMatrices=acc(IB.reshape(-1,16),'MAT4'),skeleton=1)],meshes=[dict(name='personaje',extras=ex,primitives=[dict(attributes=at,indices=ix,material=0)])],accessors=AC,bufferViews=BV,images=im,textures=[dict(source=k) for k in range(3)],materials=[dict(name='horneado',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=2)),normalTexture=dict(index=1))])
while len(b)%4: b.append(0)
GL['buffers']=[dict(byteLength=len(b))]; d=json.dumps(GL,separators=(',',':')).encode(); d+=b' '*(-len(d)%4); r='/root/w/rig/t_p_ovillo.glb'; open(r,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(d)+len(b))+struct.pack('<I4s',len(d),b'JSON')+d+struct.pack('<I4s',len(b),b'BIN\0')+b); print(r,round(os.path.getsize(r)/1e6,2),'MB')

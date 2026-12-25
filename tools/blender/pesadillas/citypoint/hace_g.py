# El Pliegue, segunda versión: de las tres esculturas (PG, GH, GA) al modelo de juego. Esqueleto igual al de las bestias (lo mueve bestia-marcha.js), en m; 1 unidad de escultura = 1/40 m
# huesos con x adelante: detalle que sigue a su padre cuando la criatura muere (pesadillas-vista.js). uso: python3 rig/hace_g.py
import sys,os,json,struct,io; sys.path.insert(0,'/root/w'); os.chdir('/root/w'); from comun import *; from fan import *; from PIL import Image
U_=40.; W_,H_=3584,3072; V=lambda *a:np.array(a,'f8')
D=np.load('gbue.npy',allow_pickle=True)[0]; K=np.load('gcab.npy',allow_pickle=True)[0]; CZ,ES,M=K['CZ'],K['ES'],K['M']; G=lambda x,y,z:np.array((x,y,z))@M.T*ES+CZ
Rg=Rig(); esp,cu=D['esp'],D['cu']; h,c=Rg.h,Rg.c; PU={}
h('raiz',None,(0,0,0)); h('cadera','raiz',(0,-26,34.5)); h('lomo','cadera',(0,-15,45)); h('pecho','lomo',(0,-3,50.5))
c('cadera',(0,-36,24),(0,-24,35),6.6); c('lomo',(0,-20,41),(0,-9,48.5),7.4); c('pecho',(0,-3,49),(0,13,49.5),11.6); c('pecho',(0,9,38),(0,4,52),8.4)
nc=len(cu); ic=[1,6,11]
for i in range(3):
    h(f'cuello{i}','pecho' if i==0 else f'cuello{i-1}',cu[ic[i]])
    for a in range(ic[i],ic[i+1] if i<2 else nc-1): c(f'cuello{i}',cu[a],cu[a+1],np.interp(a/nc,[0,.5,1],[5.3,4.2,3.5]))
h('ca','cuello2',CZ-V(0,1.6,.2)); h('xq','ca',G(0,.30,-.22)); PU['ca']=G(0,.7,1.3)
PA,MA=D['patas'],D['manos']
for k in('RD','LD','RT','LT'):
    s=1 if k[0]=='R' else -1; dl=k[1]=='D'
    if dl: h('omo'+k[0],'pecho',(s*5,3.5,54)); c('omo'+k[0],(s*7.4,5,53),(s*10.6,7.5,52.6),7)
    Rg.pata(k,'omo'+k[0] if dl else 'cadera',*PA[k],MA[k],r=(6.1,4.5,3.4) if dl else (5.0,3.5,2.6),rd=1.25 if dl else .92); PU[k+'m']=(MA[k][3,4]+MA[k][4,4])/2
medios(Rg,PA)
for s,l in((1,'R'),(-1,'L')):
    for i in range(NB):
        a,b,e=mundo([[*PIV[i],0],eje(i,101)[int(MED*100)],eje(i)[-1]],s); h(f'f{l}{i}','pecho' if i<3 else 'lomo',a); h(f'g{l}{i}',f'f{l}{i}',b); PU[f'g{l}{i}']=e
# pelo: diez cadenas alrededor de la cabeza, por los lados y por atrás; la cara queda a la vista
rn=np.random.RandomState(7); NC=10; NS=6; AN=np.concatenate([np.radians(np.linspace(62,172,5)),np.radians(np.linspace(188,298,5))]); cen=CZ+V(0,-.8,0); lar=np.array([25+3*math.sin(i*1.9) for i in range(NC)]); PC={}
for i,a in enumerate(AN):
    d=V(math.sin(a),math.cos(a),0); q=[cen+d*[3.7,4.6,0]+[0,0,4.0]]
    for k in range(1,NS+1): q.append(cen+d*[4.4+.3*k,5.4+.3*k,0]+[0,0,3.6-lar[i]*k/NS])
    PC[i]=np.array(q); PU[f'p{i}_{NS-1}']=q[NS]
    for k in range(NS): h(f'p{i}_{k}','ca' if k==0 else f'p{i}_{k-1}',q[k])
nm=lambda n:('x'+n) if (n[:2] in PA and n[2] in 'dhc') else n
H=[(nm(a),nm(b) if b else None,p) for a,b,p in Rg.H]; Rg.H=[(a,b,p) for a,b,p in Rg.H]; N={x[0]:i for i,x in enumerate(Rg.H)}; NN=len(N); print('huesos',NN)
col=np.zeros((H_,W_,3),'u1'); nor=np.full((H_,W_,3),(128,128,255),'u1'); mat=np.full((H_,W_,3),(0,180,0),'u1'); TX=lambda uv,r:(uv*r[2]+[r[0],r[1]])/[W_,H_]
def pega(n,r):
    z=np.load(f'mapa_{n}.npz'); x,y,s=r; o=z['o']; ao=o[...,0:1].astype('f4')/255; col[y:y+s,x:x+s]=np.clip(z['c']*(.62+.38*ao),0,255); nor[y:y+s,x:x+s]=z['n']; mat[y:y+s,x:x+s]=np.stack([(ao[...,0]*61).astype('u1'),o[...,1],o[...,2]],-1)   # rojo: hasta 61, sombra propia; más arriba, luz
RC,RA,RH=(0,0,2048),(2048,0,1536),(2048,1536,1536); pega('pg_c',RC); pega('pg_a',RA); pega('pg_h',RH)
P=[];Nr=[];UV=[];F=[];J=[];Q=[];o=0
def suma(v,n,uv,f,j,w):
    global o; f=np.asarray(f).astype('i8').copy(); gn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); al=(gn*n[f].sum(1)).sum(1)<0; f[al]=f[al][:,::-1]; P.append(v/U_); Nr.append(n); UV.append(uv); F.append(f+o); J.append(np.asarray(j)); Q.append(np.asarray(w,'f8')); o+=len(v)
def zona(X,Z):
    r=np.zeros((len(X),len(Z)),'f4')
    for i,z in enumerate(Z):
        if z!='c': r[:,i]=(X[:,0]*(1 if z[0]=='R' else -1)<0)|((X[:,1]<-12) if z[1]=='D' else (X[:,1]>-8))
    return r
z=np.load('baja_pg_c.npz'); v,f=z['v'],z['f']; Wt,ra=Rg.duro(v,zona); Wt=pesos(v,f,Wt,ra); Wt=anatomia(v,f,Wt,D['nubes'],Rg); j,w=cuatro(Wt); m=z['m']; suma(v[m],z['N'][m],TX(z['uv'],RC),z['i'],j[m],w[m]); print('cuerpo',len(f))
z=np.load('baja_pg_h.npz'); v=z['v']; q=np.load('gmand.npz'); d,i=cKDTree(q['P']).query(v,k=6); a=1/(d+.05)**2; wm=(q['W'][i]*a).sum(1)/a.sum(1); wm[v[:,2]>CZ[2]-.4]=0; cu_=np.clip((CZ[1]-1.6-v[:,1])/2.6,0,1)*np.clip((CZ[2]+3-v[:,2])/3,0,1)*(1-wm)*.8
j=np.tile([N['ca'],N['xq'],N['cuello2'],0],(len(v),1)); w=np.c_[1-wm-cu_,wm,cu_,wm*0]; m=z['m']; suma(v[m],z['N'][m],TX(z['uv'],RH),z['i'],j[m],w[m]); print('cabeza',len(z['f']))
# abanico: cada punto sigue a sus dos varillas y a los dos tramos de cada una
z=np.load('baja_pg_a.npz'); v=z['v']; m=z['m']; L_=np.c_[v[:,0],v[:,2]-45,v[:,1]]; k,t,s_,_=campo(L_[:,0],L_[:,1]); t=t*t*(3-2*t); r=np.clip((s_-MED+.09)/.18,0,1); r=r*r*(3-2*r); w=np.c_[(1-t)*(1-r),t*(1-r),(1-t)*r,t*r]; Na=np.c_[z['N'][:,0],z['N'][:,2],z['N'][:,1]]
for s,l in((1,'R'),(-1,'L')):
    j=np.array([[N[f'{b}{l}{i+e}'] for b in 'fg' for e in(0,1)] for i in range(NB-1)])[k]; X=mundo(L_,s); n=mundo(Na,s)-O_; suma(X[m],une3(n)[m],TX(z['uv'],RA),z['i'],j[m],w[m])
print('abanico',2*len(z['f']))
# luz del pecho, con su parche de color
def parche(k,fn):
    s=250; x,y=k*256+3,2051; g=(np.arange(s)+.5)/s*2-1; a,b=np.meshgrid(g,g); C,e,r=fn(a,b); col[y-3:y+s+3,x-3:x+s+3]=np.pad(np.clip(np.where(C<.0031308,C*12.92,1.055*np.maximum(C,1e-5)**(1/2.4)-.055)*255,0,255),((3,3),(3,3),(0,0)),'edge'); mat[y-3:y+s+3,x-3:x+s+3]=(int(e*255) if e else 52,int(r*255),64); return x,y,s
for i,(p,r) in enumerate((((0,8.2,45.4),2.5),((-1.5,6.8,39.4),1.95),((1.5,4.6,34.4),1.65),((.4,3.2,50.),1.3))):
    v,f,cc=saco(p,r,i,3); kd=cKDTree(une3(v-V(*p))); e=une3(V(0,.86,-.5)); sx=V(1,0,0); sy=np.cross(sx,e)
    def fn(a,b): r_=np.hypot(a,b)/.93; q=np.minimum(1,.999/np.maximum(r_,1e-6)); x,y=a/.93*q,-b/.93*q; return cc[kd.query(x[...,None]*sx+y[...,None]*sy+np.sqrt(np.maximum(0,1-x*x-y*y))[...,None]*e)[1]],1.,.4
    x,y,s=parche(i,fn); q=une3(v-V(*p)); a,b=(q@sx)*.93,(q@sy)*.93; suma(v.astype('f8'),normales(v,f),np.stack([x+(a+1)/2*s,y+(1-b)/2*s],1)/[W_,H_],f,np.tile([N['pecho'],0,0,0],(len(v),1)),np.tile([1,0,0,0],(len(v),1)))
# pelo. lejos de las luces: de lejos la hebra promedia mucho dibujo y se prendía
x0,y0,s0=parche(4,lambda a,b:(V(.017,.0145,.0135)*(1+.6*np.sin(a*40)+.25*np.sin(a*97))[...,None],0.,.40)); x0,y0,s0=1400,2051,640; g_=np.arange(s0)/s0*2-1; b_,a_=np.meshgrid(g_,g_,indexing='ij'); C_=np.array((.017,.0148,.0138))*(1+.45*np.sin(a_*90)+.25*np.sin(a_*217))[...,None]; col[y0:y0+s0,x0:x0+s0]=np.clip(C_*12.92*255,0,255); mat[y0:y0+s0,x0:x0+s0]=(52,102,64); Hc=alta('pg_h'); sel=(Hc['P'][:,2]>CZ[2]+1.2)&(Hc['N'][:,2]>-.3); sp_,sn=Hc['P'][sel],Hc['N'][sel]; ang=np.arctan2(sp_[:,0]-cen[0],sp_[:,1]-cen[1])%(2*math.pi); arc=cKDTree(Hc['P']); L=[]
def fuera(p,sep):
    d,i=arc.query(p); n=Hc['N'][i]; q=((p-Hc['P'][i])*n).sum(1); return p+n*np.maximum(0,sep-q)[:,None]
for q in range(330):
    a=rn.uniform(AN[0]-.10,AN[-1]+.10); i0=int(np.clip(np.searchsorted(AN,a)-1,0,NC-2)); fu=np.clip((a-AN[i0])/(AN[i0+1]-AN[i0]),0,1); alt=rn.uniform(2.2,6.4) if rn.rand()<.8 else rn.uniform(5.4,7.6); r=(np.abs((ang-a+math.pi)%(2*math.pi)-math.pi)*4+np.abs(sp_[:,2]-(CZ[2]+alt))).argmin(); A=sp_[r]+sn[r]*.05; ca=PC[i0]*(1-fu)+PC[i0+1]*fu; lg=rn.uniform(.42,1.0); capa=rn.uniform(-.7,.9); dr=V(math.sin(a),math.cos(a),0); T=V(math.cos(a),-math.sin(a),0)
    des=rn.uniform(-.8,.8); fin=ca[1:]+dr*capa+T*des*np.linspace(.4,1.6,NS)[:,None]; me=np.vstack([A,(A+ca[0]+dr*(.35+capa*.4))/2+sn[r]*.8,ca[0]+dr*(.4+capa*.6),fin]); s_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(me,axis=0),axis=1))]; n=20; x=s_[-1]*lg*np.linspace(0,1,n)**1.3; p=np.stack([np.interp(x,s_,me[:,k]) for k in range(3)],1); p[1:-1]=(p[:-2]+2*p[1:-1]+p[2:])/4; cb=p[:,2]>CZ[2]-1.5; p[cb]=fuera(p[cb],.10+.30*rn.rand()); k=(ca[0][2]-p[:,2])/(lar[i0]/NS)
    def peso(k,i0=i0,fu=fu):
        a,b,x,y=tramo(k,NS); c=np.clip(1+k*.8,0,1); J_=np.array([[N[f'p{i0}_{e}'],N[f'p{i0+1}_{e}'],N[f'p{i0}_{g}'],N[f'p{i0+1}_{g}']] for e,g in zip(a,b)]); w_=np.stack([(1-fu)*x,fu*x,(1-fu)*y,fu*y],1); q=k<.5; J_[q,2:]=[N['ca'],0]; w_[q]=np.stack([(1-fu)*c[q],fu*c[q],1-c[q],0*c[q]],1); return J_,w_
    def pega(c): q=c[:,2]>CZ[2]-2; c[q]=fuera(c[q],.10+.25*rn.rand()); return c
    mechas(p,k,peso,rn,5,rn.uniform(.4,.95),rn.uniform(.14,.22),L,T,pega,onda=rn.uniform(.25,.7),lam=(5,10))
v,u,f,n,j,w,cp=junta(L); n=une3(une3(n)*.35+une3(v-(cen-[0,0,6]))*[1,1,.3]); n=peina(L,n); suma(v.astype('f8'),n,np.stack([x0+s0/2+((u[:,0]%.25)*4-.5)*60,y0+s0/2+(u[:,1]-.5)*200],1)/[W_,H_],f,j,w); print('pelo',len(f))
P=np.concatenate(P); Nr=une3(np.concatenate(Nr)); UV=np.concatenate(UV); F=np.concatenate(F); J=np.concatenate(J); Q=np.concatenate(Q); Q=np.clip(Q,0,None); Q/=Q.sum(1,keepdims=True); q8=np.round(Q*255).astype('i8'); q8[np.arange(len(q8)),q8.argmax(1)]+=255-q8.sum(1); J=np.where(q8==0,0,J); print('total',len(F),'tri',len(P),'vért')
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
GL=dict(asset=dict(version='2.0',generator='Metrorunners, El Pliegue'),scene=0,scenes=[dict(nodes=[0,1])],nodes=nd,skins=[dict(joints=list(range(1,NN+1)),inverseBindMatrices=acc(IB.reshape(-1,16),'MAT4'),skeleton=1)],meshes=[dict(name='personaje',extras=ex,primitives=[dict(attributes=at,indices=ix,material=0)])],accessors=AC,bufferViews=BV,images=im,textures=[dict(source=k) for k in range(3)],materials=[dict(name='horneado',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=2)),normalTexture=dict(index=1))])
while len(b)%4: b.append(0)
GL['buffers']=[dict(byteLength=len(b))]; d=json.dumps(GL,separators=(',',':')).encode(); d+=b' '*(-len(d)%4); r='/root/w/rig/t_p_pliegue.glb'; open(r,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(d)+len(b))+struct.pack('<I4s',len(d),b'JSON')+d+struct.pack('<I4s',len(b),b'BIN\0')+b); print(r,round(os.path.getsize(r)/1e6,2),'MB')

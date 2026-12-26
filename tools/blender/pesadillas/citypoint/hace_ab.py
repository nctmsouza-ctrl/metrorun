# El Abrazo: del cuerpo (AB) y la cabeza (EH) al modelo de juego. Esqueleto de bestia (lo mueve bestia-marcha.js), en m; 1 unidad de escultura = 1/40 m.
# Los brazos vienen esculpidos sueltos: el juego los cruza y le pone las manos en la espalda (pesadillas-abrazo-vista.js). uso: python3 rig/hace_ab.py
import math,sys,os,json,struct,io; sys.path.insert(0,'/root/w'); os.chdir('/root/w'); from comun import *; from PIL import Image
U_=40.; W_,H_=3072,2048; V=lambda *a:np.array(a,'f8')
D=np.load('abcue.npy',allow_pickle=True)[0]; K=np.load('eacab.npy',allow_pickle=True)[0]; CZ,ES,M=K['CZ'],K['ES'],K['M']; G=lambda x,y,z:np.array((x,y,z))@M.T*ES+CZ
Rg=Rig(); h,c=Rg.h,Rg.c; PU={}; j_=D['J']; PA,MA=D['patas'],D['manos']; PC=np.array(D['PC']); PC[0]=0
h('raiz',None,(0,0,0)); h('cadera','raiz',V(0,-2.6,45)); h('lomo','cadera',V(0,-3.4,54)); h('pecho','lomo',V(0,-2.4,63))
c('cadera',(0,-1,38),(0,-2,49),11); c('lomo',(0,-2,51),(0,-1,58),12.5); c('pecho',(0,0,62),(0,1,74),15)
nk=[j_['neck01']+V(0,-1.5,-1.5),j_['neck02'],j_['neck03'],j_['head']]
for i in range(3): h(f'cuello{i}','pecho' if i==0 else f'cuello{i-1}',nk[i]); c(f'cuello{i}',nk[i],nk[i+1],[5.6,5.0,4.4][i])
h('ca','cuello2',j_['head']); PU['ca']=G(0,.7,1.3); h('luz','pecho',PC+V(0,1.2,0))
for k in('RD','LD','RT','LT'):
    s=1 if k[0]=='R' else -1; dl=k[1]=='D'; e_=V(s,1,1)
    if dl: h('omo'+k[0],'pecho',V(s*5,4.5,72)); c('omo'+k[0],V(s*10,4,72),V(s*15.5,5,72),7.5); MK=MA[k]
    else:   # pie: los dedos van tiesos, basta con dónde quedan
        t_=PA[k][2]; r=math.radians(14); MK={}
        for d in range(1,6):
            a=V(1.5-1.25*(d-1)*1.0,7.2-.45*(d-1),0); a=np.array([-a[0]*1.0,a[1],0]); a=np.array([a[0]*math.cos(r)+a[1]*math.sin(r),-a[0]*math.sin(r)+a[1]*math.cos(r),0])*e_
            for f in range(1,5): MK[d,f]=t_*V(1,1,0)+a*(1+.12*(f-1))+V(0,0,1.0-.1*f)
        MK[0,0]=t_
    Rg.pata(k,'omo'+k[0] if dl else 'cadera',*PA[k],MK,r=(6.6,5.0,3.6) if dl else (8.0,6.0,4.4),rd=1.35 if dl else .8); PU[k+'m']=(MK[3,4]+MK[4,4])/2
medios(Rg,PA)
for k in('RD','LD'): h(k+'t',k+'1',PA[k][1]*.45+PA[k][2]*.55)   # gira la mitad de lo que gira la mano: el antebrazo se tuerce repartido
nm=lambda n:('x'+n) if (n[:2] in PA and n[2] in 'dhc') else n
H=[(nm(a),nm(b) if b else None,p) for a,b,p in Rg.H]; N={x[0]:i for i,x in enumerate(Rg.H)}; NN=len(N); print('huesos',NN)
col=np.zeros((H_,W_,3),'u1'); nor=np.full((H_,W_,3),(128,128,255),'u1'); mat=np.full((H_,W_,3),(0,180,0),'u1'); TX=lambda uv,r:(uv*r[2]+[r[0],r[1]])/[W_,H_]; sR=lambda C:np.clip(np.where(C<.0031308,C*12.92,1.055*np.maximum(C,1e-5)**(1/2.4)-.055)*255,0,255)
def pega(n,r,cl=1.):
    z=np.load(f'mapa_{n}.npz'); x,y,s=r; o=z['o']; ao=o[...,0:1].astype('f4')/255; col[y:y+s,x:x+s]=np.clip(z['c']*(.62+.38*ao)*cl,0,255); nor[y:y+s,x:x+s]=z['n']; mat[y:y+s,x:x+s]=np.stack([(ao[...,0]*61).astype('u1'),o[...,1],o[...,2]],-1)   # rojo: hasta 61, sombra propia; más arriba, luz
RC,RH=(0,0,2048),(2048,0,1024); pega('ab_c',RC); pega('ea_h',RH)
P=[];Nr=[];UV=[];F=[];J=[];Q=[];o=0
def suma(v,n,uv,f,j,w):
    global o; f=np.asarray(f).astype('i8').copy(); gn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); al=(gn*n[f].sum(1)).sum(1)<0; f[al]=f[al][:,::-1]; P.append(v/U_); Nr.append(n); UV.append(uv); F.append(f+o); J.append(np.asarray(j)); Q.append(np.asarray(w,'f8')); o+=len(v)
def zona(X,Z):
    r=np.zeros((len(X),len(Z)),'f4'); x,y,z_=X.T
    ma=(y>17)&(z_<50)   # manos y antebrazos: solo de su brazo, aunque los dedos entren hacia el medio
    for i,z in enumerate(Z):
        if z=='c': r[:,i]=(np.abs(x)>20)|(z_<40)&(np.abs(x)>9)|ma
        else: s_=1 if z[0]=='R' else -1; r[:,i]=(np.where(ma,x*s_<0,x*s_<11.5) if z[1]=='D' else (x*s_<0)|(z_>46)|ma)
    return r
z=np.load('baja_ab_c.npz'); v,f=z['v'],z['f']; Wt,ra=Rg.duro(v,zona); Wt=pesos(v,f,Wt,ra); Wt=anatomia(v,f,Wt,D['nubes'],Rg); 
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
for k in('RD','LD'):
    co,mu=PA[k][1],PA[k][2]; l=np.linalg.norm(mu-co); t=(v-co)@(mu-co)/l/l; i1,it,im=N[k+'1'],N[k+'t'],N[k+'m']; de=(t>0)&(t<1.05)&(Wt[:,[i1,im]].sum(1)>.02); f_=Wt[:,i1]+Wt[:,im]; a,b=ss(.08,.5,t),ss(.86,1.04,t)
    for i,q in((i1,1-a),(it,a*(1-b)),(im,b)): Wt[de,i]=(f_*q)[de]
j,w=cuatro(Wt); m=z['m']; suma(v[m],z['N'][m],TX(z['uv'],RC),z['i'],j[m],w[m]); print('cuerpo',len(f))
z=np.load('baja_ea_h.npz'); v=z['v']; l=(v-CZ)@M/ES; cu_=np.clip((-.10-l[:,1])/.55,0,1)*np.clip((.42-l[:,2])/.4,0,1); cu_=np.maximum(cu_,np.clip((-.35-l[:,2])/.35,0,1)*np.clip((.35-l[:,1])/.3,0,1)); cu_=cu_*cu_*(3-2*cu_)*.95; m=z['m']; suma(v[m],z['N'][m],TX(z['uv'],RH),z['i'],np.tile([N['ca'],N['cuello2'],0,0],(len(v),1))[m],np.c_[1-cu_,cu_,cu_*0,cu_*0][m]); print('cabeza',len(z['f']))
# luz del pecho
def parche(k,fn):
    s=250; x,y=2051+(k%4)*256,1027+(k//4)*256; g=(np.arange(s)+.5)/s*2-1; a,b=np.meshgrid(g,g); C,e,r=fn(a,b); col[y-3:y+s+3,x-3:x+s+3]=np.pad(sR(C),((3,3),(3,3),(0,0)),'edge'); mat[y-3:y+s+3,x-3:x+s+3]=(int(e*255),int(r*255),64); return x,y,s
p=PC+V(0,-.4,0); e=V(0,1,0); v,f,cc=saco(p,4.6,3,4,(.62,.62,1.35)); kd=cKDTree(une3(v-p)); sx=V(1,0,0); sy=np.cross(sx,e)
def fn(a,b): r_=np.hypot(a,b)/.93; q=np.minimum(1,.999/np.maximum(r_,1e-6)); x,y=a/.93*q,-b/.93*q; return cc[kd.query(x[...,None]*sx+y[...,None]*sy+np.sqrt(np.maximum(0,1-x*x-y*y))[...,None]*e)[1]],1.,.4
x,y,s_=parche(0,fn); q=une3(v-p); a,b=(q@sx)*.93,(q@sy)*.93; suma(v.astype('f8'),normales(v,f),np.stack([x+(a+1)/2*s_,y+(1-b)/2*s_],1)/[W_,H_],f,np.tile([N['luz'],0,0,0],(len(v),1)),np.tile([1,0,0,0],(len(v),1)))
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
GL=dict(asset=dict(version='2.0',generator='Metrorunners, El Abrazo'),scene=0,scenes=[dict(nodes=[0,1])],nodes=nd,skins=[dict(joints=list(range(1,NN+1)),inverseBindMatrices=acc(IB.reshape(-1,16),'MAT4'),skeleton=1)],meshes=[dict(name='personaje',extras=ex,primitives=[dict(attributes=at,indices=ix,material=0)])],accessors=AC,bufferViews=BV,images=im,textures=[dict(source=k) for k in range(3)],materials=[dict(name='horneado',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=2)),normalTexture=dict(index=1))])
while len(b)%4: b.append(0)
GL['buffers']=[dict(byteLength=len(b))]; d=json.dumps(GL,separators=(',',':')).encode(); d+=b' '*(-len(d)%4); r='/root/w/rig/t_p_abrazo.glb'; open(r,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(d)+len(b))+struct.pack('<I4s',len(d),b'JSON')+d+struct.pack('<I4s',len(b),b'BIN\0')+b); print(r,round(os.path.getsize(r)/1e6,2),'MB')

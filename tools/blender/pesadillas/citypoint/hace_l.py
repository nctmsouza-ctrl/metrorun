# La Cortina: del cuerpo (LC), la cabeza (EH con QH=lc) y el velo al modelo de juego, en m; 1 unidad de escultura = 1/46 m.
# No camina: de la cintura para abajo son hebras de piel (b0..b7, tres huesos cada una). El velo es una sábana de 15 x 6 huesos (v<columna>_<fila>): el juego la simula como tela y cada hueso lleva su pedazo
# con sus pliegues. La columna 0 va en su mano derecha y la 14 en la izquierda. uso: python3 rig/hace_l.py
import sys,os,json,struct,io; sys.path.insert(0,'/root/w'); os.chdir('/root/w'); from comun import *; from PIL import Image; from panio_ import suave,ruido3
U_=46.; W_,H_=4096,2048; V=lambda *a:np.array(a,'f8')
D=np.load('lcue.npy',allow_pickle=True)[0]; K=np.load('lccab.npy',allow_pickle=True)[0]; CZ,ES,M=K['CZ'],K['ES'],K['M']; G=lambda x,y,z:np.array((x,y,z))@M.T*ES+CZ
Rg=Rig(); h,c=Rg.h,Rg.c; PU={}; j_=D['J']; PA={k:v for k,v in D['patas'].items() if len(k)==2}; MA=D['manos']; PC=np.array(D['PC']); wa=np.array(D['wa'])
h('raiz',None,(0,0,0)); h('cadera','raiz',V(0,-.4,56)); h('lomo','cadera',V(0,-.8,64.5)); h('pecho','lomo',V(0,-1.4,72))
c('cadera',(0,0,50),(0,-.2,60),7); c('lomo',(0,-.4,62),(0,-.8,68),6.5); c('pecho',(0,-.6,72),(0,-.4,79),8)
h('cuello0','pecho',j_['neck01']+V(0,-.4,-.6)); h('cuello1','cuello0',j_['neck03']); c('cuello0',j_['neck01'],j_['neck03'],3.2); c('cuello1',j_['neck03'],j_['head'],3.2)
h('ca','cuello1',j_['head']+V(0,-.6,0)); PU['ca']=G(0,.7,1.3); h('luz','pecho',PC+V(0,1.2,0))
for k in('RD','LD'):
    s=1 if k[0]=='R' else -1; h('omo'+k[0],'pecho',V(s*2.6,.4,PA[k][0][2]+.6)); c('omo'+k[0],(s*4,.2,PA[k][0][2]),(s*8,0,PA[k][0][2]),4.6)
    Rg.pata(k,'omo'+k[0],*PA[k],MA[k],r=(4.0,3.0,2.4),rd=.8); PU[k+'m']=(MA[k][3,4]+MA[k][4,4])/2; h(k+'h','omo'+k[0],PA[k][0]); h(k+'c',k+'0',PA[k][1])
NB_,FB=8,[50,32,15,0]   # hebras de abajo
for i in range(NB_):
    a=i/NB_*6.28318; r=[4.6,5.6,8.2,13.5]
    for q in range(3): h(f'b{i}_{q}','cadera' if q==0 else f'b{i}_{q-1}',V(math.sin(a)*r[q],math.cos(a)*r[q]*.9,FB[q]))
    PU[f'b{i}_2']=V(math.sin(a)*r[3],math.cos(a)*r[3]*.9,1)
# ---------- velo: cuatro líneas de arriba a abajo, de la mano derecha a la izquierda por detrás
NC,NR=15,6; esp=lambda q:[(-x,y,z) for x,y,z in q[::-1][1:]]
L_=[[(22.0,19.2,109.6),(22.8,18.7,110.2),(24.2,17.0,109.8),(29.5,8,105),(25,-7,100.5),(12,-13,97.5),(0,-14.5,96.5)],[(19,20.5,86),(24,22,85),(29,18,85),(32,7,85),(27,-9,84),(13,-15,83),(0,-16,82.5)],[(14.5,19,46),(21.5,22,45),(29,18,45),(33,6,45),(28,-11,44),(14,-18,44),(0,-19,44)],[(10.5,20,.6),(19,24,.6),(29,21,.6),(35,7,.6),(30,-13,.6),(15,-22,.6),(0,-23,.6)]]
F_=[q+esp(q) for q in L_]; FI,FT=26,12; S0=np.array([suave(f,FI) for f in F_]).astype('f8'); S0=np.array([suave(S0[:,j],FT) for j in range(S0.shape[1])]).transpose(1,0,2).astype('f8'); na,nb,_=S0.shape
t=np.linspace(0,1,na)[:,None]; s=np.linspace(0,1,nb)[None]; nm3=lambda X:X/(np.linalg.norm(X,axis=2)[...,None]+1e-9); nS=nm3(np.cross(np.gradient(S0,axis=0),np.gradient(S0,axis=1)))
def en(cx,rx): # punto liso de la sábana en columna y fila de huesos
    x=cx/(NC-1)*(nb-1); y=rx/(NR-1)*(na-1); a,b=int(y),int(x); a1,b1=min(a+1,na-1),min(b+1,nb-1); f,g=y-a,x-b; return (S0[a,b]*(1-g)+S0[a,b1]*g)*(1-f)+(S0[a1,b]*(1-g)+S0[a1,b1]*g)*f
for i in range(NC):
    for q in range(NR): h(f'v{i}_{q}','raiz' if q==0 else f'v{i}_{q-1}',en(i,q))
nm=lambda n:('x'+n) if (n[:2] in PA and n[2] in 'dhc') else n
H=[(nm(a),nm(b) if b else None,p) for a,b,p in Rg.H]; N={x[0]:i for i,x in enumerate(Rg.H)}; NN=len(N); print('huesos',NN)
col=np.zeros((H_,W_,3),'u1'); nor=np.full((H_,W_,3),(128,128,255),'u1'); mat=np.full((H_,W_,3),(0,180,0),'u1'); TX=lambda uv,r:(uv*r[2]+[r[0],r[1]])/[W_,H_]; sR=lambda C:np.clip(np.where(C<.0031308,C*12.92,1.055*np.maximum(C,1e-5)**(1/2.4)-.055)*255,0,255)
def pega(n,r,cl=1.):
    z=np.load(f'mapa_{n}.npz'); x,y,s=r; o=z['o']; ao=o[...,0:1].astype('f4')/255; col[y:y+s,x:x+s]=np.clip(z['c']*(.62+.38*ao)*cl,0,255); nor[y:y+s,x:x+s]=z['n']; mat[y:y+s,x:x+s]=np.stack([(ao[...,0]*61).astype('u1'),o[...,1],o[...,2]],-1)   # rojo: hasta 61, sombra propia; más arriba, luz
RC,RH=(0,0,2048),(2048,0,1024); pega('lc_c',RC); pega('lc_h',RH)
P=[];Nr=[];UV=[];F=[];J=[];Q=[];o=0
def suma(v,n,uv,f,j,w):
    global o; f=np.asarray(f).astype('i8').copy(); gn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); al=(gn*n[f].sum(1)).sum(1)<0; f[al]=f[al][:,::-1]; P.append(v/U_); Nr.append(n); UV.append(uv); F.append(f+o); J.append(np.asarray(j)); Q.append(np.asarray(w,'f8')); o+=len(v)
def zona(X,Z):
    r=np.zeros((len(X),len(Z)),'f4'); x,y,z_=X.T
    for i,z in enumerate(Z): r[:,i]=(np.abs(x)>11)|(z_>96) if z=='c' else (x*(1 if z[0]=='R' else -1)<5)
    return r
z=np.load('baja_lc_c.npz'); v,f=z['v'],z['f']; Wt,ra=Rg.duro(v,zona); Wt=pesos(v,f,Wt,ra); Wt=anatomia(v,f,Wt,D['nubes'],Rg)
# hebras: cada punto sigue a las dos columnas vecinas y a los dos tramos de su altura
k_=np.clip((55-v[:,2])/7,0,1); k_=k_*k_*(3-2*k_); an=(np.arctan2(v[:,0],v[:,1]/.9)%6.28318)/6.28318*NB_; a0=np.floor(an).astype(int)%NB_; fa=an-np.floor(an); fa=fa*fa*(3-2*fa); al=np.interp(v[:,2],[7,23,41],[2,1,0]); q0=np.minimum(al.astype(int),1); fq=al-q0; Wb=np.zeros_like(Wt); I=np.arange(len(v))
for e,wa_ in((a0,1-fa),((a0+1)%NB_,fa)):
    for g,wq in((q0,1-fq),(q0+1,fq)): np.add.at(Wb,(I,np.array([N[f'b{a}_{b}'] for a,b in zip(e,g)])),wa_*wq)
Wt=Wt*(1-k_)[:,None]+Wb*k_[:,None]; j,w=cuatro(Wt); m=z['m']; suma(v[m],z['N'][m],TX(z['uv'],RC),z['i'],j[m],w[m]); print('cuerpo',len(f))
z=np.load('baja_lc_h.npz'); v=z['v']; l=(v-CZ)@M/ES; cu_=np.clip((-.10-l[:,1])/.55,0,1)*np.clip((.42-l[:,2])/.4,0,1); cu_=np.maximum(cu_,np.clip((-.35-l[:,2])/.35,0,1)*np.clip((.35-l[:,1])/.3,0,1)); cu_=cu_*cu_*(3-2*cu_)*.95; m=z['m']; suma(v[m],z['N'][m],TX(z['uv'],RH),z['i'],np.tile([N['ca'],N['cuello1'],0,0],(len(v),1))[m],np.c_[1-cu_,cu_,cu_*0,cu_*0][m]); print('cabeza',len(z['f']))
# luz del pecho
def parche(k,fn):
    s=250; x,y=3075+(k%4)*256,3+(k//4)*256; g=(np.arange(s)+.5)/s*2-1; a,b=np.meshgrid(g,g); C,e,r=fn(a,b); col[y-3:y+s+3,x-3:x+s+3]=np.pad(sR(C),((3,3),(3,3),(0,0)),'edge'); mat[y-3:y+s+3,x-3:x+s+3]=(int(e*255),int(r*255),64); return x,y,s
p=PC+V(0,1.2,0); e=V(0,1,0); v,f,cc=saco(p,2.7,3,4,(.50,.55,2.0)); kd=cKDTree(une3(v-p)); sx=V(1,0,0); sy=np.cross(sx,e)
def fn(a,b): r_=np.hypot(a,b)/.93; q=np.minimum(1,.999/np.maximum(r_,1e-6)); x,y=a/.93*q,-b/.93*q; return cc[kd.query(x[...,None]*sx+y[...,None]*sy+np.sqrt(np.maximum(0,1-x*x-y*y))[...,None]*e)[1]],1.,.4
x,y,s_=parche(0,fn); q=une3(v-p); a,b=(q@sx)*.93,(q@sy)*.93; suma(v.astype('f8'),normales(v,f),np.stack([x+(a+1)/2*s_,y+(1-b)/2*s_],1)/[W_,H_],f,np.tile([N['luz'],0,0,0],(len(v),1)),np.tile([1,0,0,0],(len(v),1)))
# ---------- el velo: piel fina, con venas y el ruedo deshecho
RV=(2048,1024,2048,1024); yy,xx=np.mgrid[0:1024,0:2048]; q=np.c_[xx.ravel()/2048*4.6,yy.ravel()/1024*2.6,np.zeros(xx.size)]
def vena(e,an,sem,al=1.): r=ruido3(q*[e,e*.45,1]+[sem,sem*1.7,sem]+.25*ruido3(q*[1.6,1.6,1]+sem)[:,None]*[1,1,0]); return np.clip(1-np.abs(r)/an,0,1)*al
ve=np.clip(vena(.75,.030,3.3)+vena(1.9,.040,7.1,.55)+vena(4.2,.05,1.9,.25),0,1)*np.clip(ruido3(q*[.8,.8,1]+9.)*1.4+.75,.15,1); fr=.5+.5*np.sin(q[:,0]*95+ruido3(q*[2,.6,1]+4)*9); mo=ruido3(q*[1.2,.7,1]+21); ba=np.clip((yy.ravel()/1024-.80)/.2+mo*.35,0,1)
C=np.array((.50,.405,.335))*(1+.16*mo+.05*fr)[:,None]; C=C*(1-ve[:,None]*np.array((.52,.80,.78))); C=C*(1-np.clip(ruido3(q*[2.4,.5,1]+33)*1.3-.45,0,1)[:,None]*np.array((.25,.42,.45))); C=C*(1-ba[:,None]*np.array((.55,.66,.72)))
C=sR(C).reshape(1024,2048,3); col[1024:,2048:]=C; al=(ve*1.0+.10*fr).reshape(1024,2048).astype('f4'); gx,gy=np.gradient(al,axis=1),np.gradient(al,axis=0); n=np.dstack([-gx*3.2,gy*3.2,np.ones_like(al)]); n/=np.linalg.norm(n,axis=2)[...,None]; nor[1024:,2048:]=np.clip(n*127.5+127.5,0,255); mat[1024:,2048:]=np.dstack([np.full_like(al,58),np.clip(150-46*ve.reshape(1024,2048)+20*mo.reshape(1024,2048),90,220),np.zeros_like(al)])
rn=np.random.RandomState(11); x=np.arange(nb); jag=.045*np.abs(ruido3(np.c_[x*.055,x*0,x*0+3]))+.05*np.clip(ruido3(np.c_[x*.21,x*0,x*0+8])*1.6,0,1)+.02*rn.rand(nb); jag[[0,-1]]=.03; te=t*(1-jag[None])           # hasta dónde baja cada columna
plie,npl,sem=1.15,15,2; ph=ruido3(np.c_[np.linspace(0,1,nb)*4,np.full(nb,sem*1.7),np.zeros(nb)])*2.2; w=np.sin(s*npl*6.283+ph[None]+t*.9)+.45*np.sin(s*npl*2.3*6.283+ph[None]*2+1); w=w+.7*ruido3(np.stack([np.broadcast_to(s*6,(na,nb)),np.broadcast_to(t*5,(na,nb)),np.full((na,nb),sem*3.)],-1).reshape(-1,3)).reshape(na,nb)
X=S0+nS*(w*plie*(.10+.90*np.clip(t*1.6,0,1)**.8))[...,None]; yi=te*(na-1); a=np.minimum(yi.astype(int),na-2); g=(yi-a)[...,None]; I=np.arange(nb)[None]; X=X[a,I]*(1-g)+X[a+1,I]*g; nX=nm3(np.cross(np.gradient(X,axis=0),np.gradient(X,axis=1)))
cx=np.broadcast_to(s*(NC-1),(na,nb)); rx=te*(NR-1); c0=np.minimum(cx.astype(int),NC-2); r0=np.minimum(rx.astype(int),NR-2); sm=lambda x:x*x*(3-2*x)*.5+x*.5; fc,frr=sm(cx-c0),sm(rx-r0); b0=np.array([[N[f'v{i}_{q}'] for q in range(NR)] for i in range(NC)])
j=np.stack([b0[c0,r0],b0[c0+1,r0],b0[c0,r0+1],b0[c0+1,r0+1]],-1).reshape(-1,4); w=np.stack([(1-fc)*(1-frr),fc*(1-frr),(1-fc)*frr,fc*frr],-1).reshape(-1,4)
I=np.arange(na*nb).reshape(na,nb); f=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4); f=np.vstack([f[:,[0,1,2]],f[:,[0,2,3]]]); uv=np.stack([2048+4+np.broadcast_to(s,(na,nb))*2040,1024+4+te*1016],-1).reshape(-1,2)/[W_,H_]; suma(X.reshape(-1,3),nX.reshape(-1,3),uv,f,j,w); print('velo',len(f))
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
GL=dict(asset=dict(version='2.0',generator='Metrorunners, La Cortina'),scene=0,scenes=[dict(nodes=[0,1])],nodes=nd,skins=[dict(joints=list(range(1,NN+1)),inverseBindMatrices=acc(IB.reshape(-1,16),'MAT4'),skeleton=1)],meshes=[dict(name='personaje',extras=ex,primitives=[dict(attributes=at,indices=ix,material=0)])],accessors=AC,bufferViews=BV,images=im,textures=[dict(source=k) for k in range(3)],materials=[dict(name='horneado',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=2)),normalTexture=dict(index=1))])
while len(b)%4: b.append(0)
GL['buffers']=[dict(byteLength=len(b))]; d=json.dumps(GL,separators=(',',':')).encode(); d+=b' '*(-len(d)%4); r='/root/w/rig/t_p_cortina.glb'; open(r,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(d)+len(b))+struct.pack('<I4s',len(d),b'JSON')+d+struct.pack('<I4s',len(b),b'BIN\0')+b); print(r,round(os.path.getsize(r)/1e6,2),'MB')

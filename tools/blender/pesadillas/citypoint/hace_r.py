# Los Recados, segunda versión: del cuerpo (RB) y las tres cabezas (RH) al modelo de juego. Esqueleto igual al de las bestias (lo mueve bestia-marcha.js), en m; 1 unidad de escultura = 1/40 m
# Los brazos (RD, LD) son los que caminan; las piernas (RT, LT) pasan por encima de la espalda y hacen bocina. Las tres cabezas van en el mismo modelo: cada una cuelga de su hueso (ca0..2 y cn0..2) y el juego encoge las que sobran
# Huesos con x adelante: detalle que sigue a su padre cuando muere. uso: python3 rig/hace_r.py
import sys,os,json,struct,io; sys.path.insert(0,'/root/w'); os.chdir('/root/w'); from comun import *; from PIL import Image
U_=40.; W_,H_=4096,2048; V=lambda *a:np.array(a,'f8')
D=np.load('rbue.npy',allow_pickle=True)[0]; KS=[np.load(f'rcab{v}.npy',allow_pickle=True)[0] for v in range(3)]; K=KS[0]; CZ,ES,M=K['CZ'],K['ES'],K['M']; G=lambda x,y,z:np.array((x,y,z))@M.T*ES+CZ
Rg=Rig(); h,c=Rg.h,Rg.c; PU={}; j_=D['J']
h('raiz',None,(0,0,0)); h('cadera','raiz',V(0,-3.6,37.2)); h('lomo','cadera',V(0,-5.1,31.8)); h('pecho','lomo',V(0,-2.9,26.6))
c('cadera',(0,-3.4,40),(0,-4.6,35.5),6.4); c('lomo',(0,-5.0,32.6),(0,-4.8,28.6),5.0); c('pecho',(0,-1.6,26.4),(0,7.5,24.2),7.0)
h('cuello0','pecho',j_['neck01']); h('cuello1','cuello0',j_['neck03']); c('cuello0',(0,10.2,22.4),(0,12.4,22.8),3.4); c('cuello1',(0,13.2,23.0),(0,15,23.4),3.4)
h('ca','cuello1',j_['head']+V(0,-.4,.3)); PU['ca']=G(0,.7,1.3); PU['boca']=np.mean([k['boca'] for k in KS],0)
for v in range(3): h(f'ca{v}','ca',j_['head']+V(0,-.4,.3)); h(f'cn{v}','cuello1',j_['neck03'])
LUZ=np.mean([k['fondo'] for k in KS],0)+V(0,.25,0); h('luz','ca',LUZ)
PA,MA=D['patas'],D['manos']
for k in('RD','LD','RT','LT'):
    s=1 if k[0]=='R' else -1; dl=k[1]=='D'
    if dl: h('omo'+k[0],'pecho',(s*3.4,6.6,23.6)); c('omo'+k[0],(s*4.2,6.6,23.4),(s*6.2,6.5,22.8),4.2)
    Rg.pata(k,'omo'+k[0] if dl else 'cadera',*PA[k],MA[k],r=(4.0,3.0,2.3) if dl else (4.4,3.2,2.2),rd=.8 if dl else .75); PU[k+'m']=(MA[k][3,4]+MA[k][4,4])/2
medios(Rg,PA)
# pelo: la primera (largo y negro) y la tercera (ralo y blanco). Cae por detrás de las muñecas, a los dos lados del cuello
rn=np.random.RandomState(7); NS=3; PC={}; TIP={0:(17,15.5),2:(12.5,10.5)}; AN=np.radians([98,146,214,262]); cen=G(0,.02,.55)
for q,v in enumerate((0,2)):
    for i in range(4):
        s=1 if i<2 else -1; b=i in(1,2); L_=TIP[v][b]+(1.2 if s>0 else 0); x0,y0=(3.7,13.2) if not b else (3.9,10.9); q_=[V(s*x0,y0,26.2)]
        for k in range(1,NS+1): q_.append(V(s*(x0+.35*k),y0-.45*k,26.2-L_*k/NS))
        n_=q*4+i; PC[n_]=np.array(q_); PU[f'p{n_}_{NS-1}']=q_[NS]
        for k in range(NS): h(f'p{n_}_{k}',f'ca{v}' if k==0 else f'p{n_}_{k-1}',q_[k])
nm=lambda n:('x'+n) if (n[:2] in PA and n[2] in 'dhc') else n
H=[(nm(a),nm(b) if b else None,p) for a,b,p in Rg.H]; Rg.H=[(a,b,p) for a,b,p in Rg.H]; N={x[0]:i for i,x in enumerate(Rg.H)}; NN=len(N); print('huesos',NN,[(a,[round(float(x),1) for x in p]) for a,b,p in Rg.H if a in('ca','pecho','cadera')])
col=np.zeros((H_,W_,3),'u1'); nor=np.full((H_,W_,3),(128,128,255),'u1'); mat=np.full((H_,W_,3),(0,180,0),'u1'); TX=lambda uv,r:(uv*r[2]+[r[0],r[1]])/[W_,H_]
def pega(n,r,cl=1.):
    z=np.load(f'mapa_{n}.npz'); x,y,s=r; o=z['o']; ao=o[...,0:1].astype('f4')/255; col[y:y+s,x:x+s]=np.clip(z['c']*(.62+.38*ao)*cl,0,255); nor[y:y+s,x:x+s]=z['n']; mat[y:y+s,x:x+s]=np.stack([(ao[...,0]*61).astype('u1'),o[...,1],o[...,2]],-1)   # rojo: hasta 61, sombra propia; más arriba, luz
RC=(0,0,2048); RH=[(2048,0,1024),(2048,1024,1024),(3072,0,1024)]; pega('rb_c',RC)
for v in range(3): pega(f'rh{v}_h',RH[v])
P=[];Nr=[];UV=[];F=[];J=[];Q=[];o=0
def suma(v,n,uv,f,j,w):
    global o; f=np.asarray(f).astype('i8').copy(); gn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); al=(gn*n[f].sum(1)).sum(1)<0; f[al]=f[al][:,::-1]; P.append(v/U_); Nr.append(n); UV.append(uv); F.append(f+o); J.append(np.asarray(j)); Q.append(np.asarray(w,'f8')); o+=len(v)
def zona(X,Z):
    r=np.zeros((len(X),len(Z)),'f4'); x,y,z_=X.T
    al=(z_>31.5)|((y>9.8)&(np.abs(x)>4.2)&(z_>11.5))|((z_>11.5)&(y>17.5))   # lo que es de las piernas
    ba=(z_<30)&~((y>10.5)&(z_>11.5)&(np.abs(x)<9))|(z_<11)
    for i,z in enumerate(Z):
        if z=='c': r[:,i]=(z_<14)|(np.abs(x)>9.5)|(z_>44)|((y>10.2)&(np.abs(x)>4.6))|(y>17)
        else: r[:,i]=(x*(1 if z[0]=='R' else -1)<0)|~(ba if z[1]=='D' else al)
    return r
z=np.load('baja_rb_c.npz'); v,f=z['v'],z['f']; Wt,ra=Rg.duro(v,zona); Wt=pesos(v,f,Wt,ra); Wt=anatomia(v,f,Wt,D['nubes'],Rg); j,w=cuatro(Wt); m=z['m']; suma(v[m],z['N'][m],TX(z['uv'],RC),z['i'],j[m],w[m]); print('cuerpo',len(f))
for q in range(3):
    z=np.load(f'baja_rh{q}_h.npz'); v=z['v']; l=(v-CZ)@M/ES; cu_=np.clip((-.10-l[:,1])/.55,0,1)*np.clip((.42-l[:,2])/.4,0,1); cu_=cu_*cu_*(3-2*cu_)*.95; m=z['m']; suma(v[m],z['N'][m],TX(z['uv'],RH[q]),z['i'],np.tile([N[f'ca{q}'],N[f'cn{q}'],0,0],(len(v),1))[m],np.c_[1-cu_,cu_,cu_*0,cu_*0][m]); print('cabeza',q,len(z['f']))
# la luz que se pasan: llena la garganta. El juego la achica en las que no la llevan
def parche(k,fn):
    s=250; x,y=3075+(k%4)*256,1027+(k//4)*256; g=(np.arange(s)+.5)/s*2-1; a,b=np.meshgrid(g,g); C,e,r=fn(a,b); col[y-3:y+s+3,x-3:x+s+3]=np.pad(np.clip(np.where(C<.0031308,C*12.92,1.055*np.maximum(C,1e-5)**(1/2.4)-.055)*255,0,255),((3,3),(3,3),(0,0)),'edge'); mat[y-3:y+s+3,x-3:x+s+3]=(int(e*255) if e else 52,int(r*255),64); return x,y,s
for i,(p,r) in enumerate([(LUZ,1.15)]):
    e=V(0,1,0); v,f,cc=saco(p,r,i,4); kd=cKDTree(une3(v-V(*p))); sx=V(1,0,0); sy=np.cross(sx,e)
    def fn(a,b): r_=np.hypot(a,b)/.93; q=np.minimum(1,.999/np.maximum(r_,1e-6)); x,y=a/.93*q,-b/.93*q; return cc[kd.query(x[...,None]*sx+y[...,None]*sy+np.sqrt(np.maximum(0,1-x*x-y*y))[...,None]*e)[1]],1.,.4
    x,y,s=parche(i,fn); q=une3(v-V(*p)); a,b=(q@sx)*.93,(q@sy)*.93; suma(v.astype('f8'),normales(v,f),np.stack([x+(a+1)/2*s,y+(1-b)/2*s],1)/[W_,H_],f,np.tile([N['luz'],0,0,0],(len(v),1)),np.tile([1,0,0,0],(len(v),1)))
# pelo. lejos de la luz: de lejos la hebra promedia mucho dibujo y se prendía
for vq,(vv,cu0,cuan,x0) in enumerate([(0,(.017,.0148,.0138),150,3090),(2,(.36,.33,.29),70,3590)]):
    y0,s0=1540,440; g_=np.arange(s0)/s0*2-1; b_,a_=np.meshgrid(g_,g_,indexing='ij'); C_=np.array(cu0)*(1+.45*np.sin(a_*90)+.25*np.sin(a_*217))[...,None]; col[y0:y0+s0,x0:x0+s0]=np.clip(np.where(C_<.0031308,C_*12.92,1.055*np.maximum(C_,1e-5)**(1/2.4)-.055)*255 if vv else C_*12.92*255,0,255); mat[y0:y0+s0,x0:x0+s0]=(52,102 if vv==0 else 150,64)
    Hc=alta(f'rh{vv}_h'); Lh=(Hc['P']-CZ)@M/ES; sel=(Lh[:,2]>.42+.55*np.clip(Lh[:,1]+.1,0,1))&(Lh[:,1]<.62); sp_,sn=Hc['P'][sel],Hc['N'][sel]; arc=cKDTree(Hc['P']); L=[]
    def fuera(p,sep):
        d,i=arc.query(p); n=Hc['N'][i]; q=((p-Hc['P'][i])*n).sum(1); return p+n*np.maximum(0,sep-q)[:,None]
    for q in range(cuan):
        s=1 if q%2 else -1; fu=rn.rand(); a_i,b_i=(vq*4,vq*4+1) if s>0 else (vq*4+3,vq*4+2); ca=PC[a_i]*(1-fu)+PC[b_i]*fu
        # nace al lado de la raya, resbala por el cráneo hacia su costado y desde la oreja cae suelto
        yb=(1-fu)*rn.uniform(.05,.55)+fu*rn.uniform(-.75,.05); xb=s*(abs(rn.normal(0,.16))+.03 if rn.rand()<.6 else rn.uniform(.1,.6)); t_=Lh[sel]; r=(np.hypot(t_[:,0]-xb,t_[:,1]-yb)-t_[:,2]*.25).argmin(); A=sp_[r]+sn[r]*.04
        lg=rn.uniform(.45,1.0); dr=une3((ca[1]-V(0,12.4,ca[1][2]))[None])[0]; T=V(-dr[1],dr[0],0); capa=rn.uniform(-.35,.75); des=rn.uniform(-.8,.8); fin=ca[1:]+dr*capa+T*des*np.linspace(.4,1.5,NS)[:,None]
        me=np.vstack([A,A*.62+ca[0]*.38+V(0,0,1.3)+dr*.9,ca[0]+dr*(.2+capa*.5),fin]); s_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(me,axis=0),axis=1))]; n=22; x=s_[-1]*lg*np.linspace(0,1,n)**1.15; p=np.stack([np.interp(x,s_,me[:,k]) for k in range(3)],1)
        for _ in range(2): p[1:-1]=(p[:-2]+2*p[1:-1]+p[2:])/4
        cb=p[:,2]>cen[2]-4.2; p[cb]=fuera(p[cb],.08+.24*rn.rand()); k=(ca[0][2]-p[:,2])/((ca[0][2]-ca[-1][2])/NS)
        def peso(k,a_i=a_i,b_i=b_i,fu=fu):
            a,b,x,y=tramo(k,NS); c=np.clip(1+k*.8,0,1); J_=np.array([[N[f'p{a_i}_{e}'],N[f'p{b_i}_{e}'],N[f'p{a_i}_{g}'],N[f'p{b_i}_{g}']] for e,g in zip(a,b)]); w_=np.stack([(1-fu)*x,fu*x,(1-fu)*y,fu*y],1); q=k<.5; J_[q,2:]=[N[f'ca{vv}'],0]; w_[q]=np.stack([(1-fu)*c[q],fu*c[q],1-c[q],0*c[q]],1); return J_,w_
        def pg(c): q=c[:,2]>cen[2]-4.4; c[q]=fuera(c[q],.08+.2*rn.rand()); return c
        mechas(p,k,peso,rn,5 if vv==0 else 4,rn.uniform(.35,.8),rn.uniform(.12,.2) if vv==0 else rn.uniform(.07,.13),L,T,pg,onda=rn.uniform(.2,.6),lam=(5,10))
    v,u,f,n,j,w,cp=junta(L); n=une3(une3(n)*.35+une3(v-(cen-[0,0,5]))*[1,1,.3]); n=peina(L,n); suma(v.astype('f8'),n,np.stack([x0+s0/2+((u[:,0]%.25)*4-.5)*60,y0+s0/2+(u[:,1]-.5)*200],1)/[W_,H_],f,j,w); print('pelo',vv,len(f))
P=np.concatenate(P); Nr=une3(np.concatenate(Nr)); UV=np.concatenate(UV); F=np.concatenate(F); J=np.concatenate(J); Q=np.concatenate(Q); Q=np.clip(Q,0,None); Q/=Q.sum(1,keepdims=True); q8=np.round(Q*255).astype('i8'); q8[np.arange(len(q8)),q8.argmax(1)]+=255-q8.sum(1); J=np.where(q8==0,0,J); print('total',len(F),'tri',len(P),'vért')
np.savez('/root/w/rig/recado2.npz',P=P*U_,F=F,J=J,Q=Q,H=np.array([(x[0],x[1],tuple(x[2])) for x in Rg.H],object))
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
GL=dict(asset=dict(version='2.0',generator='Metrorunners, Los Recados'),scene=0,scenes=[dict(nodes=[0,1])],nodes=nd,skins=[dict(joints=list(range(1,NN+1)),inverseBindMatrices=acc(IB.reshape(-1,16),'MAT4'),skeleton=1)],meshes=[dict(name='personaje',extras=ex,primitives=[dict(attributes=at,indices=ix,material=0)])],accessors=AC,bufferViews=BV,images=im,textures=[dict(source=k) for k in range(3)],materials=[dict(name='horneado',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=2)),normalTexture=dict(index=1))])
while len(b)%4: b.append(0)
GL['buffers']=[dict(byteLength=len(b))]; d=json.dumps(GL,separators=(',',':')).encode(); d+=b' '*(-len(d)%4); r='/root/w/rig/t_p_recado.glb'; open(r,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(d)+len(b))+struct.pack('<I4s',len(d),b'JSON')+d+struct.pack('<I4s',len(b),b'BIN\0')+b); print(r,round(os.path.getsize(r)/1e6,2),'MB')

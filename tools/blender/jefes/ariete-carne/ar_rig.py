# El Ariete: escultura (AR.py) -> modelo de juego, con sus huesos de siempre, pesos y atlas. Patas, cuernos, hojas y sacos del lado izquierdo son el espejo del derecho; los brazos son distintos
# uso: python3 rig/ar.py [m: solo malla y pesos] · guarda lo horneado en rig/: si cambia una escultura, borrar sus ar_*.npz y b_ar_* de ahí
import sys,os,json,struct,io,pickle,time; sys.path.insert(0,'/root/w'); solo='m' in sys.argv[1:]; sys.argv=['x','ow','-']
from fin import *; import math; from PIL import Image
sal='/root/w/rig'; M20=40.; W_=H_=4096; V=lambda *a:np.array(a,'f8'); PK=lambda k:pickle.load(open(f'/root/w/ar_{k}.pkl','rb'))
def seg(P,a,b): a,b=np.asarray(a,'f8'),np.asarray(b,'f8'); t=np.clip(((P-a)@(b-a))/max((b-a)@(b-a),1e-9),0,1); return np.linalg.norm(P-a-t[:,None]*(b-a),axis=1)
# ---------- huesos: los mismos de tools/blender/jefes/ariete.py, en unidades de la escultura
SH_,LG_=.3545,.16375; Q_=lambda *p:tuple(40*x for x in p)
H=dict(hips=(None,Q_(0,0,.7875)),spine=('hips',Q_(0,0,.855)),chest=('spine',Q_(0,0,1.0125)),neck=('chest',Q_(0,0,1.26)))
for s,n in((-1,'L'),(1,'R')):
    H['sh'+n]=('chest',Q_(s*SH_,0,1.204)); H['el'+n]=('sh'+n,Q_(s*SH_,0,.956)); H['wr'+n]=('el'+n,Q_(s*SH_,0,.709)); H['th'+n]=('hips',Q_(s*LG_,0,.7875)); H['kn'+n]=('th'+n,Q_(s*LG_,0,.4275)); H['an'+n]=('kn'+n,Q_(s*LG_,0,.09))
CARA=(0,.10,1.365); APARTE=[('neck',['x_c0','x_m0'],[CARA,CARA]),('neck',['ptaL'],[(-.175,.2,1.4)]),('neck',['ptaR'],[(.175,.2,1.4)]),('chest',['tqL'],[(-.14,-.25,1.13)]),('chest',['tqR'],[(.14,-.25,1.13)]),('elR',['tope'],[(SH_,0,.55)]),('elR',['vast'],[(SH_,0,.67)]),('neck',['mel0','mel1'],[(0,.12,1.24),(0,.17,1.09)])]
APARTE+=[('hips',[f'lona{n}{i}' for i in range(3)],[(0,s*.17,.8),(0,s*.2,.66),(0,s*.2,.52)]) for s,n in((1,'L'),(-1,'R'))]   # L adelante, R atrás
for pa,hs,pts in APARTE:
    for h,p in zip(hs,pts): H[h]=(pa,Q_(*p)); pa=h
CUE=[]; N=list(H); ix={n:i for i,n in enumerate(N)}; HP=np.array([H[k][1] for k in N]); hb=lambda k:np.array(H[k][1]); jp=None
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,'f8')-a)/(b-a),0,1))
def pano(P,l):   # el abrigo: tres huesos hacia abajo; a los lados acompaña un poco al muslo para que no lo atraviese
    W=np.zeros((len(P),len(N))); z=P[:,2]; t=np.clip((30.5-z)/5.6,0,2); i=np.minimum(t.astype(int),1); u=ss(0,1,t-i); R=np.arange(len(P)); a=[ix[f'lona{l}{k}'] for k in range(3)]; a=np.array(a); W[R,a[i]]+=1-u; W[R,a[i+1]]+=u
    k=ss(35.5,31,z)[:,None]; W*=k; W[:,ix['hips']]+=1-k[:,0]
    for s,n in((1,'R'),(-1,'L')): q=((.95 if l=='L' else .72)*ss(.6,4.5,P[:,0]*s)*ss(35.5,29,z))[:,None]; W*=1-q; W[:,ix['th'+n]]+=q[:,0]
    return W
if __name__=='__main__':
    def duro_c(P):
        x,y,z=P.T; L=np.where(z>41.5,ix['chest'],np.where(z>34.6,ix['spine'],ix['hips'])); R=np.full(len(P),4.2)
        for s,l in((1,'R'),(-1,'L')): g=(x*s>12.4)&(z>43); L=np.where(g,ix['sh'+l],L); R=np.where(g,2.6,R); g=(z<29.5)&(x*s>2.5); L=np.where(g,ix['th'+l],L); R=np.where(g,2.4,R)
        g=(np.hypot(x/9.2,(z-56.5)/10.5)<1)&(y>-1.5+.35*np.maximum(0,60-z))|((np.hypot(np.abs(x)-5,y-1.6)<5.2)&(z>61.5)); return np.where(g,ix['neck'],L),np.where(g,2.6,R)
    def duro_m(P): x,y,z=P.T; L=np.where(z>38.2,ix['shR'],ix['elR']); return np.where((x<9.8)&(z>43),ix['chest'],L),np.where(np.abs(z-38.2)<5,2.2,3.0)
    def duro_i(P): L,r=duro_m(P); return np.where((P[:,2]<28.0)&(P[:,0]<18),ix['wrR'],L),np.where(P[:,2]<30,1.2,r)
    def duro_l(P): z=P[:,2]; L=np.where(z>31.2,ix['hips'],np.where(z>17.1,ix['thR'],np.where(z>5.0,ix['knR'],ix['anR']))); return L,np.where(z<8,1.3,2.8)
    fijo=lambda b:(lambda P:(np.full(len(P),ix[b]),np.full(len(P),1.)))
    B=dict(satura=.80,frio=(.82,.82,.86),calido=(1.0,.93,.86),surco=(.26,.15,.15),npolvo=.12,polvo=(.10,.09,.065),nchorro=.6,chorro=(.24,.15,.11),vena=(.42,.20,.26),tinte=(1.0,.975,.93),luz=1.75,mojado=.28,zbarro=9,nbarro=.6,hueso=(.50,.42,.29),oxido=(.09,.040,.02),carne=(.07,.022,.028),sangre=.40,nvena=1.0,f=1.25)
    O=dict(B,satura=.95,surco=(.15,.095,.06),npolvo=.18,nchorro=.7,chorro=(.30,.20,.11),nvena=0,luz=1.55,mojado=.18,zbarro=0,nbarro=0,f=1.6,tinte=(1.0,.985,.93)); T=dict(B,satura=1.0,surco=(.03,.018,.02),npolvo=.35,polvo=(.12,.10,.07),nchorro=.5,chorro=(.05,.03,.03),nvena=0,luz=1.25,mojado=.05,zbarro=14,nbarro=.8,f=2.2,tinte=(1.,1.,1.))
    PZ=[('ar_c',27000,(0,0,2048),B,.022,duro_c),('ar_l',9000,(2048,0,1024),B,.022,duro_l),('ar_m',8500,(3072,0,1024),B,.022,duro_m),('ar_i',8500,(2048,1024,1024),B,.022,duro_i),('ar_k',4600,(3072,1024,1024),O,.020,fijo('neck')),('ar_p',4200,(0,2048,1024),O,.012,fijo('ptaR')),('ar_f',4600,(1024,2048,1024),T,.024,'L'),('ar_g',4600,(2048,2048,1024),T,.024,'R'),('ar_t',4600,(3072,2048,1024),O,.014,fijo('tope')),('ar_h',6500,(0,3072,1024),dict(B,f=2.0,npolvo=0,nchorro=.4,nbarro=0),.010,fijo('x_c0')),('ar_s',1900,(1024,3072,512),dict(B,satura=1.15,surco=(.30,.07,.02),nvena=0,npolvo=0,nchorro=0,nbarro=0,mojado=.8,luz=1.5,sangre=0,tinte=(1.,.95,.85)),.012,fijo('tqR'))]
    col=np.zeros((H_,W_,3),'u1'); nor=np.full((H_,W_,3),(128,128,255),'u1'); mat=np.full((H_,W_,3),(0,180,0),'u1'); L=[]
    for nom,tri,rect,pal,rel,duro in PZ:
        ca=f'{sal}/{nom}_{tri}_{rect[2]}.npz'
        if os.path.exists(ca): z=np.load(ca); v,f,m,i,uv=[z[k] for k in('v','f','m','i','uv')]
        else: v,f=baja(alta(nom),tri); m,i,uv=abre(v,f,rect[2]); np.savez(ca,v=v,f=f,m=m,i=i,uv=uv)
        if isinstance(duro,str): W=pano(v.astype('f8'),duro)
        else: b,r=duro(v.astype('f8')); D=np.zeros((len(v),len(N))); D[np.arange(len(v)),b]=1; us=np.unique(b); W=np.zeros_like(D); W[:,us]=pesos(v,f,D[:,us],r)
        W/=np.maximum(W.sum(1,keepdims=True),1e-9); Nn=normales(v,f); L.append([nom,v,f,m,i,uv,Nn,W,rect]); print(nom,len(f),'tri',len(m),'vért',flush=True)
        if solo: continue
        bk=f'{sal}/b_{nom}_{tri}.npz'; S=rect[2]
        if os.path.exists(bk): z=np.load(bk); a,b_,o=z['a'],z['b'],z['o']
        else: a,b_,o=hornea(alta(nom),v[m],i,uv,Nn[m],S,rel,1,hacepiel(pal),tajo=2); np.savez(bk,a=a,b=b_,o=o)
        x,y,s=rect; ao=o[...,0:1].astype('f4')/255; hu=o[...,2]; col[y:y+s,x:x+s]=np.clip(a*(.70+.30*ao),0,255).astype('u1'); nor[y:y+s,x:x+s]=b_; mat[y:y+s,x:x+s]=np.stack([0*o[...,1],o[...,1],np.where(hu>150,57,31 if nom=='ar_s' else 0).astype('u1')],-1)   # 31: plástico, deja pasar la luz
    P=[];Nr=[];U=[];F=[];WT=[];o=0; TX=lambda uv,r:(uv*r[2]+[r[0],r[1]])/[W_,H_]
    def suma(v,n,uv,f,w):
        global o; gn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); al=(gn*n[f].sum(1)).sum(1)<0; f=np.asarray(f).copy(); f[al]=f[al][:,::-1]; P.append(v/M20); Nr.append(n); U.append(uv); F.append(f+o); WT.append(w); o+=len(v)
    for nom,v,f,m,i,uv,Nn,W,rect in L:
        if nom!='ar_i': suma(v[m],Nn[m],TX(uv,rect),i.astype('i8'),W[m])
        if nom in('ar_i','ar_l','ar_k','ar_p','ar_s'):   # el otro lado
            q=V(-1,1,1); W2=np.zeros_like(W)
            for n in N:
                if W[:,ix[n]].any(): W2[:,ix[n[:-1]+'L' if n[-1]=='R' else n]]=W[:,ix[n]]
            suma(v[m]*q,Nn[m]*q,TX(uv,rect),i.astype('i8'),W2[m])
    P=np.concatenate(P); Nr=une3(np.concatenate(Nr)); U=np.concatenate(U); F=np.concatenate(F); WT=np.concatenate(WT); Jn=np.argsort(-WT,1)[:,:4]; Q=np.take_along_axis(WT,Jn,1); Q[Q<.02]=0; Q/=Q.sum(1,keepdims=True); q8=np.round(Q*255).astype('i8'); q8[np.arange(len(q8)),0]+=255-q8.sum(1); Jn[q8==0]=0; print('total',len(F),'tri',len(P),'vért',len(N),'huesos')
    jg=lambda p:[round(float(p[0])/M20,4),round(float(p[2])/M20,4),round(float(-p[1])/M20,4)]
    
    json.dump(dict(hu={k:[H[k][0],*jg(H[k][1])] for k in N}),open(f'{sal}/ar_huesos.json','w'))
    if solo: sys.exit()
    b=bytearray(); BV=[]; AC=[]; CT={'u1':5121,'i1':5120,'u2':5123,'u4':5125,'f4':5126}
    def vis(d):
        while len(b)%4: b.append(0)
        BV.append(dict(buffer=0,byteOffset=len(b),byteLength=len(d))); b.extend(d); return len(BV)-1
    def acc(A,t,norm=False,**k): A=np.ascontiguousarray(A); AC.append(dict(bufferView=vis(A.tobytes()),componentType=CT[A.dtype.str[1:]],count=len(A),type=t,**({'normalized':True} if norm else {}),**k)); return len(AC)-1
    g=aY(P); mi,ma=g.min(0),g.max(0); cv=col[np.clip((U[:,1]*H_).astype(int),0,H_-1),np.clip((U[:,0]*W_).astype(int),0,W_-1)].astype('f4')/255; cv=np.where(cv<.04045,cv/12.92,((cv+.055)/1.055)**2.4)
    at=dict(POSITION=acc(np.round((g-mi)/(ma-mi)*65535).astype('u2'),'VEC3',True,min=[float(x) for x in mi],max=[float(x) for x in ma]),NORMAL=acc(np.round(aY(Nr)*127).astype('i1'),'VEC3',True),TEXCOORD_0=acc(np.clip(np.round(U*65535),0,65535).astype('u2'),'VEC2',True),COLOR_0=acc(np.c_[np.round(cv*255),np.full(len(cv),255)].astype('u1'),'VEC4',True),JOINTS_0=acc(Jn.astype('u1'),'VEC4'),WEIGHTS_0=acc(q8.astype('u1'),'VEC4',True)); idx=acc(F.astype('u4').ravel(),'SCALAR'); im=[]
    for I in(Image.fromarray(col),Image.fromarray(nor),Image.fromarray(mat).resize((W_//2,H_//2),Image.LANCZOS)): s=io.BytesIO(); I.save(s,'WEBP',quality=92,method=4); im.append(dict(bufferView=vis(s.getvalue()),mimeType='image/webp'))
    nd=[dict(name='personaje',mesh=0,skin=0)]
    for k in N: pa=H[k][0]; ch=[N.index(q)+1 for q in N if H[q][0]==k]; nd.append(dict(name=k,translation=[float(x)/M20 for x in aY(V(*H[k][1]))-(aY(V(*H[pa][1])) if pa else 0)],**({'children':ch} if ch else {})))
    IB=np.tile(np.eye(4,dtype='f4'),(len(N),1,1)); IB[:,3,:3]=-aY(HP)/M20; pu={}
    G=dict(asset=dict(version='2.0',generator='Metrorunners, El Ariete'),scene=0,scenes=[dict(nodes=[0,1])],nodes=nd,skins=[dict(joints=list(range(1,len(N)+1)),inverseBindMatrices=acc(IB.reshape(-1,16),'MAT4'),skeleton=1)],meshes=[dict(name='personaje',extras=dict(cuelgan=CUE,jefe='ariete',hu={k:[H[k][0],*jg(H[k][1])] for k in N},pu=pu),primitives=[dict(attributes=at,indices=idx,material=0)])],accessors=AC,bufferViews=BV,images=im,textures=[dict(source=k) for k in range(3)],materials=[dict(name='horneado',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=2)),normalTexture=dict(index=1))])
    while len(b)%4: b.append(0)
    G['buffers']=[dict(byteLength=len(b))]; d=json.dumps(G,separators=(',',':')).encode(); d+=b' '*(-len(d)%4); r=f'{sal}/t_ariete_carne.glb'; open(r,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(d)+len(b))+struct.pack('<I4s',len(d),b'JSON')+d+struct.pack('<I4s',len(b),b'BIN\0')+b); print(r,round(os.path.getsize(r)/1e6,2),'MB'); Image.fromarray(col).resize((1400,1400)).save('/tmp/at_ar.jpg')

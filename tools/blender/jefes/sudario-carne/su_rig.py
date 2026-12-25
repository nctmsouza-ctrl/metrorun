# El Sudario: escultura (SU.py) -> modelo de juego, con esqueleto, pesos, cadenas de tela y atlas. Lo del lado izquierdo es el espejo del derecho
# uso: python3 rig/su.py [m: solo malla y pesos] · guarda lo horneado en rig/: si cambia una escultura, borrar sus su_*.npz y b_su_* de ahí
import sys,os,json,struct,io,pickle,time; sys.path.insert(0,'/root/w'); solo='m' in sys.argv[1:]; sys.argv=['x','ow','-']
from fin import *; import math; from PIL import Image
sal='/root/w/rig'; M20=40.; W_=H_=4096; V=lambda *a:np.array(a,'f8'); PK=lambda k:pickle.load(open(f'/root/w/su_{k}.pkl','rb'))
def seg(P,a,b): a,b=np.asarray(a,'f8'),np.asarray(b,'f8'); t=np.clip(((P-a)@(b-a))/max((b-a)@(b-a),1e-9),0,1); return np.linalg.norm(P-a-t[:,None]*(b-a),axis=1)
# ---------- huesos: los mismos de SUD_HUESOS (jefe-sudario-vista.js), en unidades de la escultura
H=dict(hips=(None,(0,-.8,39.2)),spine=('hips',(0,0,47.2)),chest=('spine',(0,2.8,58.4)),neck=('chest',(0,8,68)),head=('neck',(0,12,72)))
for s,l in((1,'R'),(-1,'L')):
    for k,p,x,y,z in(('th','hips',.13,-.02,.95),('kn','th',.17,.14,.52),('an','kn',.16,-.06,.12),('to','an',.16,.06,.03),('sh','chest',.25,.06,1.6),('el','sh',.43,.12,1.14),('wr','el',.5,.22,.62),('bs','chest',.11,.17,1.4),('be','bs',.2,.25,1.24),('bw','be',.24,.2,1.1)): H[k+l]=(p if p in('hips','chest') else p+l,(s*x*40,y*40,z*40))
    H['f'+l]=('chest',(s*4.4,6.4,54.8))
CUE=[]; GV,GF=PK('v'),PK('f'); jp=lambda p:[round(float(p[0])/M20,4),round(float(p[2])/M20,4),round(float(-p[1])/M20,4)]
def cadena(nom,pa,G,cols,filas):
    for k,c in enumerate(cols):
        p=pa; h=[]
        for i,f in enumerate(filas[:-1]): n=f'{nom}{"abcdefgh"[k]}{i}'; H[n]=(p,tuple(G[f,c])); h.append(n); p=n
        CUE.append(dict(p=pa,h=h,x=[jp(G[f,c]) for f in filas],r=.25,a=.9,g=1,t=1.2,f=None,c=1,v=0))
CV,FV=[int(round(x)) for x in np.linspace(2,54,8)],[20,24,28,32,36,40]; CF,FF=[1,4,7],[0,1,2,3,4,5]
cadena('sudario','chest',GV,CV,FV); cadena('lonai','hips',GF,CF,FF)
N=list(H); ix={n:i for i,n in enumerate(N)}; HP=np.array([H[k][1] for k in N]); hb=lambda k:np.array(H[k][1])
def lamina(P,G,cols,filas,nom,arriba):
    """pesos de una lámina: en qué fila y columna de su molde cae cada punto; entre cadenas y entre tramos se reparte"""
    r,c=G.shape[:2]; T=cKDTree(G.reshape(-1,3)); d,i=T.query(P,k=6); w=1/(d+.05)**2; w/=w.sum(1,keepdims=True); f=((i//c)*w).sum(1); u=((i%c)*w).sum(1); W=np.zeros((len(P),len(N))); n=len(filas)-1; ss=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
    s=np.clip(np.interp(f,filas,np.arange(n+1))-.5,0,n-1); a=np.minimum(s.astype(int),n-2); q=ss(s-a); cc=np.interp(u,cols,np.arange(len(cols))); b=np.minimum(cc.astype(int),len(cols)-2); t=ss(cc-b); R=np.arange(len(P))
    for db,wb in((0,1-t),(1,t)):
        for da,wa in((0,1-q),(1,q)): W[R,[ix[f'{nom}{"abcdefgh"[y]}{x}'] for x,y in zip(a+da,b+db)]]+=wa*wb
    k=ss((f-(filas[0]-2.))/3.) if filas[0] else ss(f/.55); A=arriba(P,f,u); return W*k[:,None]+A*(1-k)[:,None]
def arr_v(P,f,u):   # capucha con la cabeza, el cuello la reparte, los hombros con el pecho
    A=np.zeros((len(P),len(N))); h=np.clip((14.-f)/5.,0,1); h=h*h*(3-2*h); c=np.clip((f-11)/6.,0,1); c=c*c*(3-2*c); A[:,ix['head']]=h; A[:,ix['neck']]=(1-h)*(1-c); A[:,ix['chest']]=(1-h)*c; return A
def arr_f(P,f,u): A=np.zeros((len(P),len(N))); A[:,ix['hips']]=.6; A[:,ix['spine']]=.4; return A
if __name__=='__main__':
    def duro_m(P):
        S,E,W=hb('shR'),hb('elR'),hb('wrR'); v=une3(W-E); ds,de=seg(P,S,E),seg(P,E,W); L=np.where(ds<=de,ix['shR'],ix['elR']); L=np.where((P-W)@v>-.6,ix['wrR'],L); u=une3(E-S); L=np.where(((P-S)@u<.2)&(P[:,0]<9.6),ix['chest'],L); return L,np.where((P-W)@v>-3,1.5,np.where(np.linalg.norm(P-E,axis=1)<6,2.4,3.2))
    def duro_c(P):
        x,y,z=P.T; L=np.where(z>53.5,ix['chest'],np.where(z>43.5,ix['spine'],ix['hips'])); R=np.full(len(P),4.6)
        for s,l in((1,'R'),(-1,'L')): d=np.linalg.norm(P-hb('sh'+l),axis=1); g=(d<4.8)&(x*s>7.6); L=np.where(g,ix['sh'+l],L); R=np.where(g,3.0,R); g=(z<36)&(x*s>3.0); L=np.where(g,ix['th'+l],L); R=np.where(g,3.0,R)
        g=((P-hb('neck'))@une3(hb('head')-hb('neck'))>-.8)&(np.abs(x)<3.8)&(z>65.5); return np.where(g,ix['neck'],L),np.where(g,2.2,R)
    def duro_l(P):
        x,y,z=P.T; h,k,a,t=[hb(q+'R') for q in('th','kn','an','to')]; L=np.where(seg(P,h,k)<=seg(P,k,a),ix['thR'],ix['knR']); L=np.where(z<5.4,ix['anR'],L); L=np.where((y>2.2)&(z<3.6),ix['toR'],L); L=np.where((z>37.2),ix['hips'],L); return L,np.where(z<8,1.3,2.8)
    def duro_b(P): a,b,c=hb('bsR'),hb('beR'),hb('bwR'); L=np.where(seg(P,a,b)<=seg(P,b,c),ix['bsR'],ix['beR']); L=np.where((P-c)@une3(c-b)>-.2,ix['bwR'],L); return np.where((P-a)@une3(b-a)<-.2,ix['chest'],L),np.full(len(P),.9)
    def duro_h(P): q=(P-hb('head'))@une3(hb('head')-hb('neck')); return np.where(q<-1.2,ix['neck'],ix['head']),np.full(len(P),1.6)
    def duro_d(P): return np.full(len(P),ix['fR']),np.full(len(P),1.)
    B=dict(satura=.70,frio=(.80,.82,.86),calido=(.97,.94,.86),surco=(.26,.19,.21),npolvo=.10,polvo=(.10,.095,.07),nchorro=.7,chorro=(.24,.18,.13),vena=(.40,.24,.34),tinte=(1.0,.985,.94),luz=1.80,mojado=.28,zbarro=5,nbarro=.5,hueso=(.50,.42,.29),oxido=(.09,.040,.02),carne=(.05,.030,.045),sangre=.30,nvena=1.0,f=1.25)
    T=dict(B,satura=.95,surco=(.20,.21,.18),npolvo=.30,polvo=(.13,.115,.075),nchorro=.95,chorro=(.36,.31,.17),nvena=0,luz=1.70,mojado=.50,zbarro=13,nbarro=.85,barro=(.055,.045,.028),f=.9,tinte=(.98,1.0,.97))
    PZ=[('su_v',27000,(0,0,2048),T,.030,None),('su_c',16000,(2048,0,1536),B,.022,duro_c),('su_m',8000,(1536,2048,1536),B,.022,duro_m),('su_l',8000,(0,2048,1536),dict(T,nchorro=.4,nbarro=.6,surco=(.42,.42,.38)),.022,duro_l),('su_h',9500,(3072,1536,1024),dict(B,f=2.0,npolvo=0,nchorro=.45,nbarro=0),.010,duro_h),('su_f',4200,(3584,0,512),T,.024,None),('su_d',2200,(3584,512,512),dict(B,f=1.6),.012,duro_d),('su_b',3000,(3584,1024,512),dict(B,f=1.8,npolvo=0),.012,duro_b)]
    col=np.zeros((H_,W_,3),'u1'); nor=np.full((H_,W_,3),(128,128,255),'u1'); mat=np.full((H_,W_,3),(0,180,0),'u1'); L=[]
    for nom,tri,rect,pal,rel,duro in PZ:
        ca=f'{sal}/{nom}_{tri}_{rect[2]}.npz'
        if os.path.exists(ca): z=np.load(ca); v,f,m,i,uv=[z[k] for k in('v','f','m','i','uv')]
        else: v,f=baja(alta(nom),tri); m,i,uv=abre(v,f,rect[2]); np.savez(ca,v=v,f=f,m=m,i=i,uv=uv)
        if duro is None: W=lamina(v.astype('f8'),*((GV,CV,FV,'sudario',arr_v) if nom=='su_v' else (GF,CF,FF,'lonai',arr_f)))
        else: b,r=duro(v.astype('f8')); D=np.zeros((len(v),len(N))); D[np.arange(len(v)),b]=1; us=np.unique(b); W=np.zeros_like(D); W[:,us]=pesos(v,f,D[:,us],r)
        W/=np.maximum(W.sum(1,keepdims=True),1e-9); Nn=normales(v,f); L.append([nom,v,f,m,i,uv,Nn,W,rect]); print(nom,len(f),'tri',len(m),'vért',flush=True)
        if solo: continue
        bk=f'{sal}/b_{nom}_{tri}.npz'; S=rect[2]
        if os.path.exists(bk): z=np.load(bk); a,b_,o=z['a'],z['b'],z['o']
        else: a,b_,o=hornea(alta(nom),v[m],i,uv,Nn[m],S,rel,1,hacepiel(pal),tajo=2); np.savez(bk,a=a,b=b_,o=o)
        x,y,s=rect; ao=o[...,0:1].astype('f4')/255; hu=o[...,2]; col[y:y+s,x:x+s]=np.clip(a*(.70+.30*ao),0,255).astype('u1'); nor[y:y+s,x:x+s]=b_; mat[y:y+s,x:x+s]=np.stack([0*o[...,1],o[...,1],np.where(hu>150,57,31 if nom in('su_v','su_f') else 0).astype('u1')],-1)   # 31: plástico, deja pasar la luz
    # costura del cuello
    a,b=L[1],L[4]; ka,kb=cKDTree(a[1]),cKDTree(b[1]); Wa,Wb=a[7].copy(),b[7].copy()
    for X,K,Wo,Wm in((a,kb,Wb,Wa),(b,ka,Wa,Wb)): d,j=K.query(X[1],k=6); w=1/(d+.05); w/=w.sum(1,keepdims=True); t=np.clip(1.4-d[:,0]/.5,0,1)[:,None]*.5; X[7]=Wm*(1-t)+(Wo[j]*w[...,None]).sum(1)*t
    P=[];Nr=[];U=[];F=[];WT=[];o=0; TX=lambda uv,r:(uv*r[2]+[r[0],r[1]])/[W_,H_]
    def suma(v,n,uv,f,w):
        global o; gn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); al=(gn*n[f].sum(1)).sum(1)<0; f=np.asarray(f).copy(); f[al]=f[al][:,::-1]; P.append(v/M20); Nr.append(n); U.append(uv); F.append(f+o); WT.append(w); o+=len(v)
    for nom,v,f,m,i,uv,Nn,W,rect in L:
        suma(v[m],Nn[m],TX(uv,rect),i.astype('i8'),W[m])
        if nom in('su_m','su_l','su_b','su_d'):   # el otro lado
            q=V(-1,1,1); W2=np.zeros_like(W)
            for n in N:
                if W[:,ix[n]].any(): W2[:,ix[n[:-1]+'L' if n[-1]=='R' else n]]=W[:,ix[n]]
            suma(v[m]*q-(V(0,.15,.9) if nom=='su_d' else 0),Nn[m]*q,TX(uv,rect),i.astype('i8'),W2[m])
    P=np.concatenate(P); Nr=une3(np.concatenate(Nr)); U=np.concatenate(U); F=np.concatenate(F); WT=np.concatenate(WT); Jn=np.argsort(-WT,1)[:,:4]; Q=np.take_along_axis(WT,Jn,1); Q[Q<.02]=0; Q/=Q.sum(1,keepdims=True); q8=np.round(Q*255).astype('i8'); q8[np.arange(len(q8)),0]+=255-q8.sum(1); Jn[q8==0]=0; print('total',len(F),'tri',len(P),'vért',len(N),'huesos')
    jg=lambda p:[round(float(p[0])/M20,4),round(float(p[2])/M20,4),round(float(-p[1])/M20,4)]
    
    json.dump(dict(hu={k:[H[k][0],*jg(H[k][1])] for k in N}),open(f'{sal}/su_huesos.json','w'))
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
    G=dict(asset=dict(version='2.0',generator='Metrorunners, El Sudario'),scene=0,scenes=[dict(nodes=[0,1])],nodes=nd,skins=[dict(joints=list(range(1,len(N)+1)),inverseBindMatrices=acc(IB.reshape(-1,16),'MAT4'),skeleton=1)],meshes=[dict(name='personaje',extras=dict(cuelgan=CUE,jefe='sudario',hu={k:[H[k][0],*jg(H[k][1])] for k in N},pu=pu),primitives=[dict(attributes=at,indices=idx,material=0)])],accessors=AC,bufferViews=BV,images=im,textures=[dict(source=k) for k in range(3)],materials=[dict(name='horneado',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=2)),normalTexture=dict(index=1))])
    while len(b)%4: b.append(0)
    G['buffers']=[dict(byteLength=len(b))]; d=json.dumps(G,separators=(',',':')).encode(); d+=b' '*(-len(d)%4); r=f'{sal}/t_sudario_carne.glb'; open(r,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(d)+len(b))+struct.pack('<I4s',len(d),b'JSON')+d+struct.pack('<I4s',len(b),b'BIN\0')+b); print(r,round(os.path.getsize(r)/1e6,2),'MB'); Image.fromarray(col).resize((1400,1400)).save('/tmp/at_su.jpg')

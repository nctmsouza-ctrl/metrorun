# El Ahogado: escultura (AH.py) -> modelo de juego, con esqueleto, pesos, atlas y pelo. El brazo izquierdo es el espejo del derecho
# uso: python3 rig/te.py [m: solo malla y pesos] · guarda lo horneado en rig/: si cambia una escultura, borrar sus ah_*.npz de ahí
import sys,os,json,struct,io,pickle,time; sys.path.insert(0,'/root/w'); solo='m' in sys.argv[1:]; sys.argv=['x','ow','-']
from fin import *; from comun import rfr; import math; from PIL import Image; from scipy.ndimage import gaussian_filter
sal='/root/w/rig'; M20=20.; W_=H_=4096; V=lambda *a:np.array(a,'f8')
X=pickle.load(open('/root/w/ah_x.pkl','rb')); J=X['J']; nk=X['nk']; hj=np.array(X['hj']); Sh,El,Wr=X['S'],X['E'],X['W']; Rh,ESC=X['Rh'],X['ESC']; Gc=lambda *q:Rh@V(*q)*ESC+hj
def seg(P,a,b): a,b=np.asarray(a,'f8'),np.asarray(b,'f8'); t=np.clip(((P-a)@(b-a))/max((b-a)@(b-a),1e-9),0,1); return np.linalg.norm(P-a-t[:,None]*(b-a),axis=1)
# ---------- huesos {nombre:(padre,(x,y,z) en unidades de la escultura)}
H=dict(hips=(None,(0,-13,8.5)),spine=('hips',(0,-9.5,14.5)),chest=('spine',(0,-6,24.)),cuello1=('chest',tuple(J['neck01'])),cuello2=('cuello1',tuple(J['neck03'])),head=('cuello2',tuple(hj))); BIS=Gc(0,1.66,.02)+Rh@V(0,0,6.2); H['tapa']=('head',tuple(BIS)); H['x_m0']=('head',tuple(Gc(0,.18,-.28)))
for s,l in((1,'R'),(-1,'L')):
    m=V(s,1,1); H['sh'+l]=('chest',tuple(Sh*m)); H['el'+l]=('sh'+l,tuple(El*m)); H['wr'+l]=('el'+l,tuple(Wr*m)); H['ala'+l+'0']=('chest',(s*15.,-9.,20.)); H['ala'+l+'1']=('ala'+l+'0',(s*15.5,-13.,11.))
    p='head'
    for i,z in enumerate((hj[2]+1.5,hj[2]-6,hj[2]-13.5,hj[2]-21,hj[2]-28)): H[f'mel{l}{i}']=(p,(s*(3.0+.35*i),hj[1]+2.6+.3*i,z)); p=f'mel{l}{i}'
p='head'
for i,z in enumerate((hj[2]+.5,hj[2]-6.5,hj[2]-14,hj[2]-21)): H[f'pel{i}']=(p,(0,hj[1]-2.4-.3*i,z)); p=f'pel{i}'
p='hips'
for i in range(5): H[f'cola{i}']=(p,(0,-20-9*i,6.5-.9*i)); p=f'cola{i}'
N=list(H); ix={n:i for i,n in enumerate(N)}; HP=np.array([H[k][1] for k in N])
def baja_mas(A,tri,cen,rad,veces):
    """aliviana dejando más triángulos cerca de cen (manos, crucificado): se agranda esa zona, se reduce y se devuelve a su tamaño"""
    cen=V(*cen); r=np.linspace(0,120,2400); s=1+(veces-1)*np.clip((rad*1.35-r)/(rad*.6),0,1); R2=np.r_[0,np.cumsum((s[1:]+s[:-1])/2*np.diff(r))]; m=lambda P,a,b:(lambda d:cen+(P-cen)*(np.interp(d,a,b)/np.maximum(d,1e-6))[:,None])(np.linalg.norm(P-cen,axis=1))
    v,f=baja(dict(P=m(A['P'].astype('f8'),r,R2).astype('f4'),F=A['F']),tri); return m(v.astype('f8'),R2,r).astype('f4'),f
FINO={}
if __name__=='__main__':
    def duro_a(P):
        u=une3(El-Sh); v=une3(Wr-El); a=(P-Sh)@u; ds=seg(P,Sh,El); de=seg(P,El,Wr); d=np.minimum(ds,de); L=np.where(ds<=de,ix['shR'],ix['elR']); L=np.where((P-Wr)@v>-.6,ix['wrR'],L); R=np.where((P-Wr)@v>-3,1.6,np.where(np.linalg.norm(P-El,axis=1)<6,2.6,3.4))
        L=np.where((d<4.6)&(a<.4)&(ds<=de),ix['chest'],L); q=d>3.3; z=np.minimum(Sh[2],P[:,2]*0+27.)-P[:,2]; T=np.where(z<13.5,ix['alaR0'],ix['alaR1']); co=P[:,0]<9.6; T=np.where(co,np.where(P[:,2]>19,ix['chest'],np.where(P[:,2]>9.5,ix['spine'],ix['hips'])),T); T=np.where((d<6.0)&~co&(P[:,2]>14),np.where(ds<=de,ix['shR'],ix['elR']),T); return np.where(q,T,L),np.where(q,3.4,R)
    def duro_c(P):
        x,y,z=P.T; L=np.where(z>19.5,ix['chest'],np.where(z>11.5,ix['spine'],ix['hips'])); R=np.full(len(P),4.8)
        for s,l in((1,'R'),(-1,'L')): h=Sh*V(s,1,1); d=np.linalg.norm(P-h,axis=1); g=(d<5.2)&(x*s>7.4); L=np.where(g,ix['sh'+l],L); R=np.where(g,3.2,R)
        n0=np.array(J['neck01']); t=une3(np.array(J['neck03'])-n0); g=((P-n0)@t>.5)&(np.abs(x)<3.6)&(y>5); L=np.where(g,ix['cuello1'],L); R=np.where(g,2.4,R); n1=np.array(J['neck03']); g2=g&((P-n1)@une3(hj-n0)>-.5); return np.where(g2,ix['cuello2'],L),R
    def duro_l(P): y=P[:,1]; k=np.clip(np.floor((-15.5-y)/9.),-1,4).astype(int); return np.array([ix['hips']]+[ix[f'cola{i}'] for i in range(5)])[k+1],np.full(len(P),4.6)
    def duro_b(P): return np.where(P[:,2]>19.5,ix['chest'],ix['spine']),np.full(len(P),4.8)
    def duro_h(P):
        q=(P-hj)@une3(nk[-1]-nk[-6]); L=np.where(q<-1.0,ix['cuello2'],ix['head']); lo=(P-hj)@Rh/ESC; g=(q>=-1.0)&(lo[:,1]>.12+.0*lo[:,2])&(lo[:,2]<-.40-.10*np.clip(1-lo[:,1],0,1)); return np.where(g,ix['x_m0'],L),np.where(np.abs(lo[:,2]+.45)<.5,np.where(lo[:,1]>.7,.22,.9),1.4)
    B=dict(satura=.60,frio=(.56,.64,.74),calido=(.90,.93,.88),surco=(.20,.22,.27),npolvo=.12,polvo=(.075,.095,.085),nchorro=.85,chorro=(.13,.19,.16),vena=(.24,.30,.40),tinte=(.95,1.0,.99),luz=1.85,mojado=.42,zbarro=3,nbarro=.35,hueso=(.46,.39,.28),oxido=(.06,.035,.02),carne=(.05,.030,.045),sangre=.25,nvena=1.1,f=1.25)
    PZ=[('ah_c',22000,(0,0,2048),B,.022,duro_c),('ah_m0',13500,(2048,0,2048),B,.022,duro_a),('ah_l',17000,(0,2048,2048),dict(B,f=1.0,npolvo=.25),.022,duro_l),('ah_h',7500,(2048,2048,1024),dict(B,f=2.3,npolvo=.0,nchorro=.35,nbarro=0,mojado=.30),.010,duro_h),('ah_b',3600,(3072,2560,512),dict(B,f=1.6,npolvo=0,nbarro=0,nchorro=.2,mojado=.95,satura=1.1,surco=(.05,.12,.12),luz=1.3),.012,duro_b)]
    col=np.zeros((H_,W_,3),'u1'); nor=np.full((H_,W_,3),(128,128,255),'u1'); mat=np.full((H_,W_,3),(0,180,0),'u1'); L=[]
    for nom,tri,rect,pal,rel,duro in PZ:
        ca=f'{sal}/{nom}_{tri}_{rect[2]}.npz'
        if os.path.exists(ca): z=np.load(ca); v,f,m,i,uv=[z[k] for k in('v','f','m','i','uv')]
        else: v,f=baja_mas(alta(nom),tri,*FINO[nom]) if nom in FINO else baja(alta(nom),tri); m,i,uv=abre(v,f,rect[2]); np.savez(ca,v=v,f=f,m=m,i=i,uv=uv)
        b,r=duro(v.astype('f8')); D=np.zeros((len(v),len(N))); D[np.arange(len(v)),b]=1; us=np.unique(b); W=np.zeros_like(D); W[:,us]=pesos(v,f,D[:,us],r); W/=np.maximum(W.sum(1,keepdims=True),1e-9); Nn=normales(v,f); L.append([nom,v,f,m,i,uv,Nn,W,rect]); print(nom,len(f),'tri',len(m),'vért',{N[u]:int((b==u).sum()) for u in us},flush=True)
        if solo: continue
        bk=f'{sal}/b_{nom}_{tri}.npz'; S=rect[2]
        if os.path.exists(bk): z=np.load(bk); a,b_,o=z['a'],z['b'],z['o']
        else:
            a,b_,o=hornea(alta(nom),v[m],i,uv,Nn[m],S,rel,1,hacepiel(pal),tajo=2)
            np.savez(bk,a=a,b=b_,o=o)
        x,y,s=rect; ao=o[...,0:1].astype('f4')/255; hu=o[...,2]; col[y:y+s,x:x+s]=np.clip(a*(.70+.30*ao),0,255).astype('u1'); nor[y:y+s,x:x+s]=b_; mat[y:y+s,x:x+s]=np.stack([0*o[...,1],o[...,1] if nom!='ah_b' else np.minimum(o[...,1],40),np.where(hu>150,57,0).astype('u1')],-1)
    # costura del cuello
    a,b=L[0],L[3]; ka,kb=cKDTree(a[1]),cKDTree(b[1]); Wa,Wb=a[7].copy(),b[7].copy()
    for X,K,Wo,Wm in((a,kb,Wb,Wa),(b,ka,Wa,Wb)): d,j=K.query(X[1],k=6); w=1/(d+.05); w/=w.sum(1,keepdims=True); t=np.clip(1.4-d[:,0]/.5,0,1)[:,None]*.5; X[7]=Wm*(1-t)+(Wo[j]*w[...,None]).sum(1)*t
    P=[];Nr=[];U=[];F=[];WT=[];o=0; TX=lambda uv,r:(uv*r[2]+[r[0],r[1]])/[W_,H_]
    def suma(v,n,uv,f,w):
        global o; gn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); al=(gn*n[f].sum(1)).sum(1)<0; f=np.asarray(f).copy(); f[al]=f[al][:,::-1]; P.append(v/M20); Nr.append(n); U.append(uv); F.append(f+o); WT.append(w); o+=len(v)
    for nom,v,f,m,i,uv,Nn,W,rect in L:
        suma(v[m],Nn[m],TX(uv,rect),i.astype('i8'),W[m])
        if nom=='ah_m0':   # el izquierdo
            q=V(-1,1,1); W2=np.zeros_like(W)
            for n in N:
                if W[:,ix[n]].any(): W2[:,ix[n.replace('R','L')]]=W[:,ix[n]]
            suma(v[m]*q,Nn[m]*q,TX(uv,rect),i.astype('i8'),W2[m])
    # el pelo: mojado, pesado, partido al medio; cuelga derecho de la cabeza inclinada hasta casi el suelo
    ES=ESC; hp_=L[3][1].astype('f8'); hn=L[3][6].astype('f8'); lo=(hp_-hj)@Rh/ES; ok=np.nonzero((lo[:,2]>.42+1.0*np.clip(lo[:,1]+.05,0,1))&(np.abs(lo[:,0])>.03))[0]; ok2=np.nonzero((lo[:,2]>-.25)&(lo[:,1]<-.1)&(np.abs(lo[:,0])>.05))[0]; rn=np.random.RandomState(6); X0,Y0=3600,2060
    col[Y0-8:Y0+392,X0-8:X0+392]=0; st=(np.random.RandomState(2).rand(384)*.8+.6); col[Y0:Y0+384,X0:X0+384]=(np.array((17,19,21))*st[None,:,None]).astype('u1'); mat[Y0-8:Y0+392,X0-8:X0+392]=(0,70,0); nor[Y0-8:Y0+392,X0-8:X0+392]=(128,128,255)
    zpiel=cKDTree(hp_); NM=470
    for t in range(NM):
        fr=t<NM*.74; k=rn.choice(ok if fr else ok2); p0=hp_[k]; l0=lo[k]; s=1 if l0[0]>0 else -1; mata=rn.randint(0,7); rm=np.random.RandomState(100+mata+(50 if fr else 0)+(20 if s>0 else 0)); la=(rn.uniform(.30,1)**.6)*(35 if fr else 27); n=11; Q=[p0-hn[k]*.1,p0+hn[k]*.55+V(s*.15,.1 if fr else -.2,.1)]
        bx,by=(3.0+1.7*rm.rand(),hj[1]+.2+4.6*rm.rand()) if fr else (1.6+2.6*rm.rand(),hj[1]-2.6-1.6*rm.rand()); ab=V(s*(bx+rn.normal(0,.55)),by+rn.normal(0,.55),0); fa=rn.uniform(0,6); am=rn.uniform(.05,.30)
        for j in range(2,n):
            u=(j-1)/(n-2); z=p0[2]+.2-la*u**1.12; w=min(1,u*4.2); w=w*w*(3-2*w); junta=.35*u; x=p0[0]*(1-w)+(ab[0]*(1-junta)+s*bx*junta)*w+s*u*1.3+am*math.sin(u*7+fa); y=p0[1]*(1-w)+(ab[1]*(1-junta)+by*junta)*w+am*math.cos(u*6+fa); q=V(x,y,max(z,.5)); d,i=zpiel.query(q); h=(q-zpiel.data[i])@hn[i]
            if h<.35 and d<3: q=q+hn[i]*(.40-h)
            Q.append(q)
        Q=np.array(Q); Q[2:]=gaussian_filter(Q,(1,0),mode='nearest')[2:]; k=len(Q); T=une3(np.gradient(Q,axis=0)); a1=une3(np.cross(T,V(0,1,.2))); a2=np.cross(T,a1); r=rn.choice((.07,.10,.15,.23),p=(.30,.32,.24,.14))*np.interp(np.linspace(0,1,k),[0,.1,.7,1],[.8,1,.8,.08])[:,None]; A=[a1*math.cos(a)+a2*math.sin(a) for a in(0,2.094,4.189)]; vv=np.concatenate([Q+a*r for a in A]); ff=[]
        for a_ in range(k-1):
            for c1,c2 in((0,1),(1,2),(2,0)): ff+=[(c1*k+a_,c2*k+a_,c2*k+a_+1),(c1*k+a_,c2*k+a_+1,c1*k+a_+1)]
        zz=np.tile(Q[:,2],3); ca_=[ix['head']]+[ix[(f"mel{'R' if s>0 else 'L'}{j}" if fr else f'pel{j}')] for j in range(5 if fr else 4)]; zs=[p0[2]]+[HP[c][2]-2.2 for c in ca_[1:]]; zs[1]=min(zs[1],p0[2]-.6); W=np.zeros((len(zz),len(N)))
        for j,c in enumerate(ca_): W[:,c]=np.interp(-zz,-np.array(zs),np.eye(len(zs))[j])
        x0=X0+8+rn.uniform(0,360); suma(vv,np.concatenate(A),np.stack([np.full(len(vv),x0),Y0+8+np.tile(np.linspace(0,1,k),3)*360],1)/[W_,H_],np.array(ff),W)
    P=np.concatenate(P); Nr=une3(np.concatenate(Nr)); U=np.concatenate(U); F=np.concatenate(F); WT=np.concatenate(WT); Jn=np.argsort(-WT,1)[:,:4]; Q=np.take_along_axis(WT,Jn,1); Q[Q<.02]=0; Q/=Q.sum(1,keepdims=True); q8=np.round(Q*255).astype('i8'); q8[np.arange(len(q8)),0]+=255-q8.sum(1); Jn[q8==0]=0; print('total',len(F),'tri',len(P),'vért',len(N),'huesos')
    jg=lambda p:[round(float(p[0])/M20,4),round(float(p[2])/M20,4),round(float(-p[1])/M20,4)]
    X=pickle.load(open('/root/w/ah_x.pkl','rb')); jd=lambda d:[round(float(d[0]),3),round(float(d[2]),3),round(float(-d[1]),3)]
    json.dump(dict(hu={k:[H[k][0],*jg(H[k][1])] for k in N},cara=dict(c=jg(hj),r=[jd(Rh@V(*e)) for e in np.eye(3)],esc=round(ESC/M20,4)),bomba=[jg(X['BO'][0]),jd(X['BO'][1])],canos=[[jg(p),jd(d),round(e/M20,4)] for p,d,e in X['TUB']]),open(f'{sal}/ah_huesos.json','w'))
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
    G=dict(asset=dict(version='2.0',generator='Metrorunners, El Ahogado'),scene=0,scenes=[dict(nodes=[0,1])],nodes=nd,skins=[dict(joints=list(range(1,len(N)+1)),inverseBindMatrices=acc(IB.reshape(-1,16),'MAT4'),skeleton=1)],meshes=[dict(name='personaje',extras=dict(ax=.2,cuelgan=[],jefe='ahogado',hu={k:[H[k][0],*jg(H[k][1])] for k in N},pu=pu),primitives=[dict(attributes=at,indices=idx,material=0)])],accessors=AC,bufferViews=BV,images=im,textures=[dict(source=k) for k in range(3)],materials=[dict(name='horneado',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=2)),normalTexture=dict(index=1))])
    while len(b)%4: b.append(0)
    G['buffers']=[dict(byteLength=len(b))]; d=json.dumps(G,separators=(',',':')).encode(); d+=b' '*(-len(d)%4); r=f'{sal}/t_ahogado_carne.glb'; open(r,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(d)+len(b))+struct.pack('<I4s',len(d),b'JSON')+d+struct.pack('<I4s',len(b),b'BIN\0')+b); print(r,round(os.path.getsize(r)/1e6,2),'MB'); Image.fromarray(col).resize((1400,1400)).save('/tmp/at_ah.jpg')

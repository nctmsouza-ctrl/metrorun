# La Hora Punta: escultura (HP.py) + lo duro (hp_duro.glb, de tools/blender/pesadillas/horapunta.py) -> t_p_horapunta.glb, con sus huesos de siempre, pesos y un solo atlas. El lado izquierdo del pelo y del brazo es el espejo del derecho
# uso: python3 rig/hp.py [m: solo malla y pesos] · guarda lo horneado en rig/: si cambia una escultura, borrar sus hp_*.npz y b_hp_* de ahí
import sys,os,json,struct,io,pickle,time; sys.path.insert(0,'/root/w'); solo='m' in sys.argv[1:]; sys.argv=['x','ow','-']
from fin import *; import math; from PIL import Image
sal='/root/w/rig'; M20=6.; W_=H_=4096; V=lambda *a:np.array(a,'f8'); PK=lambda k:pickle.load(open(f'/root/w/hp_{k}.pkl','rb'))
def seg(P,a,b): a,b=np.asarray(a,'f8'),np.asarray(b,'f8'); t=np.clip(((P-a)@(b-a))/max((b-a)@(b-a),1e-9),0,1); return np.linalg.norm(P-a-t[:,None]*(b-a),axis=1)
# ---------- huesos: los que trae lo duro, en unidades de la escultura
B0=open(f'{sal}/hp_duro.glb','rb').read(); n0=struct.unpack('<I',B0[12:16])[0]; G0=json.loads(B0[20:20+n0]); BI=B0[28+n0:]; EX=G0['meshes'][0]['extras']
H={k:(v[0],(v[1]*6,-v[3]*6,v[2]*6)) for k,v in EX['hu'].items()}; N=list(H); ix={n:i for i,n in enumerate(N)}; HP=np.array([H[k][1] for k in N]); jp=None
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,'f8')-a)/(b-a),0,1))
def lee(i):
    a=G0['accessors'][i]; v=G0['bufferViews'][a['bufferView']]; t={5121:'u1',5120:'i1',5123:'u2',5125:'u4',5126:'f4'}[a['componentType']]; c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride') or c*np.dtype(t).itemsize; q=np.lib.stride_tricks.as_strided(np.frombuffer(BI,t,offset=o),(a['count'],c),(st,np.dtype(t).itemsize)).copy(); q0=q
    if a.get('normalized'): q=q.astype('f8')/np.iinfo(t).max
    if t=='u2' and a.get('normalized') and 'min' in a and c==3: q=np.array(a['min'])+q*(np.array(a['max'])-np.array(a['min']))
    return q
def duro():
    p=G0['meshes'][0]['primitives'][0]; A=p['attributes']; z=lambda v:np.c_[v[:,0],-v[:,2],v[:,1]].astype('f8'); P=z(lee(A['POSITION']))*6; Nn=une3(z(lee(A['NORMAL']))); J=lee(A['JOINTS_0']).astype(int); W=lee(A['WEIGHTS_0']).astype('f8'); jn=[G0['nodes'][q]['name'] for q in G0['skins'][0]['joints']]; w=np.zeros((len(P),len(N)))
    for k in range(4): np.add.at(w,(np.arange(len(P)),np.array([ix[q] for q in jn])[J[:,k]]),W[:,k])
    im=[]
    for i in G0['images']: v=G0['bufferViews'][i['bufferView']]; im.append(np.asarray(Image.open(io.BytesIO(BI[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB')))
    return P,Nn,lee(A['TEXCOORD_0']),lee(p['indices']).ravel().reshape(-1,3).astype('i8'),w/w.sum(1,keepdims=True),im
def capas(W,z,L):   # reparte por altura: L = [(hueso, z donde termina de mandar, ancho del cambio)] de abajo hacia arriba
    q=np.ones(len(z))
    for h,t,a in L:
        k=ss(t+a,t-a,z) if t is not None else 1.; W[:,ix[h]]+=q*k; q=q*(1-k)
def p_cuerpo(P):
    x,y,z=P.T; W=np.zeros((len(P),len(N))); capas(W,z,[('base',13,4.5),('tr0',26,5),('tr1',39,5),('tr2',49.5,3.5),('tr3',55.5,2.5),('cr1',61,2.5),('cr2',None,0)])
    k=ss(11.5,8.6,np.abs(x))*ss(25,29.5,z)*ss(54,51.5,z)*ss(-6.5,-3.5,y); W*=1-k[:,None]; W[:,ix['cab']]+=k   # el marco de las puertas va con las puertas
    a=np.degrees(np.arctan2(x,y+4.8))%360; f=.92*ss(12,2,z); t=(a-30)/60; i=np.floor(t).astype(int); u=ss(0,1,t-i); W*=1-f[:,None]; r=np.arange(len(P)); fa=np.array([ix[f'fa{q}'] for q in range(6)]); W[r,fa[i%6]]+=f*(1-u); W[r,fa[(i+1)%6]]+=f*u
    for q in range(10): h,pu=HP[ix[f'g{q}']],np.array(EX['pu'][f'g{q}']); c=h+(np.array([pu[0],-pu[2],pu[1]])*6-h)*.55; w=.62*np.exp(-(((P-c)/[6.5,6.5,8.5])**2).sum(1))*(1-k); W*=1-w[:,None]; W[:,ix[f'g{q}']]+=w
    return W
def p_cara(P):
    (a,b,c),(d,e,f)=np.cos(np.radians((-15,5,4))),np.sin(np.radians((-15,5,4))); Rh=np.array([[c,-f,0],[f,c,0],[0,0,1.]])@np.array([[b,0,e],[0,1,0],[-e,0,b]])@np.array([[1,0,0],[0,a,-d],[0,d,a]]);  CB=np.array([0,.75,10.35])*6+[0,-1.2,.6]; q=(P-CB)@Rh/6.4; x,y,z=q.T; W=np.zeros((len(P),len(N))); capas(W,P[:,2],[('cr1',61,2.5),('cr2',None,0)])
    s=.012+.30*ss(.90,.35,y)+.22*ss(.12,.42,np.abs(x)); m=ss(s,-s,z+.335-.02*0)*ss(.22,.62,y)*ss(-1.05,-.80,z); W*=1-m[:,None]; W[:,ix['man']]+=m; return W
def p_pelo(P):
    x,y,z=P.T; A,B=np.zeros((len(P),len(N))),np.zeros((len(P),len(N))); capas(A,z,[('piR',39.5,5),('paR',52,5),('peR',66,4),('cr2',None,0)]); capas(B,z,[('tr2',47,4),('tr3',53,3.5),('cr1',59.5,3.5),('cr2',None,0)]); k=ss(-.5,-4.5,y)[:,None]; return A*(1-k)+B*k
def p_brazo(P):
    W=np.zeros((len(P),len(N))); a,b,c,d=[HP[ix[q]] for q in('shR','elR','wrR','deR')]; u,v,w=une3(b-a),une3(c-b),une3(d-c); n1,n2=une3(u+v),une3(v+w)
    e=ss(-2.8,2.8,(P-b)@n1); m=ss(-1.7,1.7,(P-c)@n2); g=ss(-1.3,1.8,(P-d)@w)*m; s=ss(-3.0,2.2,(P-a)@u); W[:,ix['tr2']]=1-s; W[:,ix['shR']]=s*(1-e); W[:,ix['elR']]=s*e*(1-m); W[:,ix['wrR']]=s*e*(m-g); W[:,ix['deR']]=s*e*g; return W
if __name__=='__main__':
    B=dict(satura=.80,frio=(.84,.82,.88),calido=(1.0,.94,.88),surco=(.28,.16,.17),npolvo=.16,polvo=(.12,.105,.085),nchorro=.55,chorro=(.20,.13,.12),vena=(.42,.24,.36),tinte=(1.0,.975,.94),luz=1.75,mojado=.22,zbarro=9,nbarro=.5,hueso=(.50,.42,.29),oxido=(.09,.040,.02),carne=(.07,.022,.028),sangre=.22,nvena=.45,f=1.0)
    C=dict(B,f=1.7,npolvo=0,nchorro=.25,nbarro=0,sangre=0,nvena=.10,satura=.70,frio=(.95,.93,.98),mojado=.30); E=dict(B,satura=1.,surco=(.01,.008,.01),npolvo=0,nchorro=0,nbarro=0,nvena=0,sangre=0,luz=1.0,mojado=.75,f=2.4,tinte=(1.,1.,1.),frio=(1,1,1.05),calido=(1,1,1),lomo=(1.5,1.45,1.5))
    PZ=[('hp_c',52000,(0,0,3072),B,.10,p_cuerpo),('hp_h',9000,(3072,0,1024),C,.03,p_cara),('hp_m',11000,(3072,1024,1024),B,.06,p_brazo),('hp_p',17000,(0,3072,1024),E,.10,p_pelo)]
    col=np.zeros((H_,W_,3),'u1'); nor=np.full((H_,W_,3),(128,128,255),'u1'); mat=np.full((H_,W_,3),(0,180,0),'u1'); L=[]
    for nom,tri,rect,pal,rel,duro_ in PZ:
        ca=f'{sal}/{nom}_{tri}_{rect[2]}.npz'
        if os.path.exists(ca): z=np.load(ca); v,f,m,i,uv=[z[k] for k in('v','f','m','i','uv')]
        else: v,f=baja(alta(nom),tri); m,i,uv=abre(v,f,rect[2]); np.savez(ca,v=v,f=f,m=m,i=i,uv=uv)
        W=duro_(v.astype('f8'))
        W/=np.maximum(W.sum(1,keepdims=True),1e-9); Nn=normales(v,f); L.append([nom,v,f,m,i,uv,Nn,W,rect]); print(nom,len(f),'tri',len(m),'vért',flush=True)
        if solo: continue
        bk=f'{sal}/b_{nom}_{tri}.npz'; S=rect[2]
        if os.path.exists(bk): z=np.load(bk); a,b_,o=z['a'],z['b'],z['o']
        else: a,b_,o=hornea(alta(nom),v[m],i,uv,Nn[m],S,rel,1,hacepiel(pal),tajo=2); np.savez(bk,a=a,b=b_,o=o)
        x,y,s=rect; ao=o[...,0:1].astype('f4')/255; hu=o[...,2]; col[y:y+s,x:x+s]=np.clip(a*(.70+.30*ao),0,255).astype('u1'); nor[y:y+s,x:x+s]=b_; mat[y:y+s,x:x+s]=np.stack([0*o[...,1],o[...,1],np.where(hu>150,57,0).astype('u1')],-1)   # 31: plástico, deja pasar la luz
    P=[];Nr=[];U=[];F=[];WT=[];o=0; TX=lambda uv,r:(uv*r[2]+[r[0],r[1]])/[W_,H_]
    def suma(v,n,uv,f,w):
        global o; gn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); al=(gn*n[f].sum(1)).sum(1)<0; f=np.asarray(f).copy(); f[al]=f[al][:,::-1]; P.append(v/M20); Nr.append(n); U.append(uv); F.append(f+o); WT.append(w); o+=len(v)
    for nom,v,f,m,i,uv,Nn,W,rect in L:
        suma(v[m],Nn[m],TX(uv,rect),i.astype('i8'),W[m])
        if nom in('hp_m','hp_p'):   # el otro lado
            q=V(-1,1,1); W2=np.zeros_like(W)
            for n in N:
                if W[:,ix[n]].any(): W2[:,ix[n[:-1]+'L' if n[-1]=='R' else n]]=W[:,ix[n]]
            suma(v[m]*q,Nn[m]*q,TX(uv,rect),i.astype('i8'),W2[m])
    p0,n0_,u0,f0,w0,im0=duro(); rd=(3072,2048,1024); sg=lambda a:np.asarray(Image.fromarray(a).resize((1024,1024),Image.LANCZOS)); col[2048:3072,3072:4096],nor[2048:3072,3072:4096],mat[2048:3072,3072:4096]=[sg(q) for q in im0]; suma(p0,n0_,TX(u0,rd),f0,w0)
    P=np.concatenate(P); Nr=une3(np.concatenate(Nr)); U=np.concatenate(U); F=np.concatenate(F); WT=np.concatenate(WT); Jn=np.argsort(-WT,1)[:,:4]; Q=np.take_along_axis(WT,Jn,1); Q[Q<.02]=0; Q/=Q.sum(1,keepdims=True); q8=np.round(Q*255).astype('i8'); q8[np.arange(len(q8)),0]+=255-q8.sum(1); Jn[q8==0]=0; print('total',len(F),'tri',len(P),'vért',len(N),'huesos')
    jg=lambda p:[round(float(p[0])/M20,4),round(float(p[2])/M20,4),round(float(-p[1])/M20,4)]
    
    json.dump(dict(hu={k:[H[k][0],*jg(H[k][1])] for k in N}),open(f'{sal}/hp_huesos.json','w'))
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
    IB=np.tile(np.eye(4,dtype='f4'),(len(N),1,1)); IB[:,3,:3]=-aY(HP)/M20
    G=dict(asset=dict(version='2.0',generator='Metrorunners, La Hora Punta'),scene=0,scenes=[dict(nodes=[0,1])],nodes=nd,skins=[dict(joints=list(range(1,len(N)+1)),inverseBindMatrices=acc(IB.reshape(-1,16),'MAT4'),skeleton=1)],meshes=[dict(name='personaje',extras=EX,primitives=[dict(attributes=at,indices=idx,material=0)])],accessors=AC,bufferViews=BV,images=im,textures=[dict(source=k) for k in range(3)],materials=[dict(name='horneado',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=2)),normalTexture=dict(index=1))])
    while len(b)%4: b.append(0)
    G['buffers']=[dict(byteLength=len(b))]; d=json.dumps(G,separators=(',',':')).encode(); d+=b' '*(-len(d)%4); r=f'{sal}/t_p_horapunta.glb'; open(r,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(d)+len(b))+struct.pack('<I4s',len(d),b'JSON')+d+struct.pack('<I4s',len(b),b'BIN\0')+b); print(r,round(os.path.getsize(r)/1e6,2),'MB'); Image.fromarray(col).resize((1400,1400)).save('/tmp/at_hp.jpg')

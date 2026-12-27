# El gorro de Nacho traía pintado de negro el borde (pelo de la cabeza vieja): lo repinta con la lana de al lado. Uso, una vez: python tools/cabezas/gorro_nacho.py si; después: npm run trajes p_nacho. Necesita numpy, scipy y pillow
import json,struct,sys,io,numpy as np
from PIL import Image
from scipy import ndimage as nd
import os
F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','modelos/trajes/p_nacho.glb')
d=open(F,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);B=20+n+8;b=bytearray(d[B:])
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5123:np.uint16,5120:np.int8,5121:np.uint8,5125:np.uint32,5126:np.float32,5122:np.int16}[a['componentType']];k={'VEC2':2,'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']]
    o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride') or v['byteLength']//a['count'] if k>1 else np.dtype(t).itemsize
    q=np.stack([np.frombuffer(b,t,k,o+s*c) for c in range(a['count'])]) if k>1 else np.frombuffer(b,t,a['count'],o)
    if a.get('normalized'):q=q/float(np.iinfo(t).max)
    return q,a
p=j['meshes'][0]['primitives'][0];P,a=acc(p['attributes']['POSITION']);print(a.get('min'),P.min(0),P.max(0))
print([nn for nn in j['nodes'] if 'mesh' in nn][:2]); 
nn=[q for q in j['nodes'] if 'mesh' in q][0]
if P.max()<=1.01: P=P*np.array(nn.get('scale',[1,1,1]))+np.array(nn.get('translation',[0,0,0]))
U,_=acc(p['attributes']['TEXCOORD_0']);I,_=acc(p['indices']);I=I.reshape(-1,3).astype(int);print(P.min(0),P.max(0),U.min(0),U.max(0),len(I))
key={};r=np.zeros(len(P),int)
for i,q in enumerate(np.round(P*2e4).astype(int)):r[i]=key.setdefault(tuple(q),i)
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
T=r[I];e=np.concatenate([T[:,:2],T[:,1:]]);_,c=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(P),len(P))),directed=False)
top=c[r[np.argmax(P[:,1])]];hat=c[T[:,0]]==top;print('gorro tri',hat.sum(),'y',P[I[hat]].reshape(-1,3).min(0),P[I[hat]].reshape(-1,3).max(0))
v=j['bufferViews'][j['images'][0]['bufferView']];im=Image.open(io.BytesIO(bytes(b[v['byteOffset']:v['byteOffset']+v['byteLength']])));print(im.size,im.mode);A=np.asarray(im.convert('RGB')).astype(float);H,W=A.shape[:2]
M=np.zeros((H,W),bool);Y=np.zeros((H,W))
for t in I[hat]:
    q=U[t]*[W,H];x0,y0=np.floor(q.min(0)).astype(int);x1,y1=np.ceil(q.max(0)).astype(int);gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));det=(q[1,0]-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(q[1,1]-q[0,1])
    if abs(det)<1e-9:continue
    w1=((gx+.5-q[0,0])*(q[2,1]-q[0,1])-(q[2,0]-q[0,0])*(gy+.5-q[0,1]))/det;w2=((q[1,0]-q[0,0])*(gy+.5-q[0,1])-(gx+.5-q[0,0])*(q[1,1]-q[0,1]))/det;m=(w1>=-.02)&(w2>=-.02)&(w1+w2<=1.02)&(gx>=0)&(gy>=0)&(gx<W)&(gy<H)
    M[gy[m],gx[m]]=True;Y[gy[m],gx[m]]=(P[t[0],1]*(1-w1-w2)+P[t[1],1]*w1+P[t[2],1]*w2)[m]
print('texeles',M.sum());sat=A[...,0]-A[...,2];ok=M&(sat>40);ys=Y[M];
for lo in np.arange(ys.min(),ys.max(),.02):
    z=M&(Y>=lo)&(Y<lo+.02)
    if z.any():print(round(lo,3),z.sum(),'amarillo',round(ok[z].mean(),2),A[z].mean(0).round())
if len(sys.argv)>1:
    ok=M&(sat>45);ok=nd.binary_erosion(ok,iterations=3);bad=M&~ok;lum=A.mean(2)
    out=A.copy();det=A-np.stack([nd.gaussian_filter(A[...,k],3) for k in range(3)],2)
    fill=np.zeros_like(A);have=np.zeros((H,W))
    for s in (6,16,48,160):
        w=nd.gaussian_filter(ok.astype(float),s);f=np.stack([nd.gaussian_filter(A[...,k]*ok,s) for k in range(3)],2)/np.maximum(w,1e-6)[...,None];g=np.clip(w*20,0,1)*(1-have);fill+=f*g[...,None];have+=g
    rest=have<.999;fill+=(1-have)[...,None]*A[ok].mean(0)
    k=nd.gaussian_filter(nd.binary_dilation(bad,iterations=2).astype(float),2.0)
    out=A*(1-k[...,None])+(fill+np.clip(det,-10,10)*.5)*k[...,None]
    G=nd.binary_dilation(M,iterations=6);out=np.where(G[...,None],out,A)
    o=io.BytesIO();Image.fromarray(np.clip(out,0,255).astype(np.uint8)).save(o,'WEBP',quality=94,method=6);o=o.getvalue();print('webp',v['byteLength'],len(o))
    # se agrega al final del búfer: nada más cambia de lugar
    while len(b)%4:b.append(0)
    v['byteOffset']=len(b);v['byteLength']=len(o);b+=o
    while len(b)%4:b.append(0)
    j['buffers'][0]['byteLength']=len(b);J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4)
    open(F,'wb').write(struct.pack('<4sII',b'glTF',2,20+len(J)+8+len(b))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(b),b'BIN\0')+bytes(b))

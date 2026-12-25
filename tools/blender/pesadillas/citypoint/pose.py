# mira una postura sin abrir el juego: huesos en ejes del juego (frente -z, y arriba), giros XYZ como three.js
import numpy as np,sys
from PIL import Image
def R(x,y,z):
    a,b,c,d,e,f=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    return np.array([[c*e,-c*f,d],[a*f+b*e*d,a*e-b*f*d,-b*c],[b*f-a*e*d,b*e+a*f*d,a*c]])
aY=lambda p:np.stack([p[...,0],p[...,2],-p[...,1]],-1)
class M:
    def __init__(s,n):
        z=np.load(f'/root/w/rig/{n}.npz'); s.P=aY(z['P']); s.N=aY(z['N']); s.U=z['U']; s.F=z['F']; s.J=z['J']; s.Q=z['Q']; s.h=list(z['h']); s.pa=z['pa']; s.hp=aY(z['hp']); s.C=z['C'].astype('f4')
        im=__import__('os').path.exists(f'/tmp/at_{n}.jpg'); s.col=None
        if im: I=np.asarray(Image.open(f'/tmp/at_{n}.jpg')).astype('f4'); H,W=I.shape[:2]; s.col=I[np.clip((s.U[:,1]*H).astype(int),0,H-1),np.clip((s.U[:,0]*W).astype(int),0,W-1)]
        # muestras por triángulo
        r=np.random.RandomState(1); a=np.linalg.norm(np.cross(s.P[s.F[:,1]]-s.P[s.F[:,0]],s.P[s.F[:,2]]-s.P[s.F[:,0]]),axis=1); k=r.choice(len(a),520000,p=a/a.sum()); u=r.rand(len(k),2); m=u.sum(1)>1; u[m]=1-u[m]; s.b=np.c_[1-u.sum(1),u]; s.t=s.F[k]
    def pose(s,g={},o=(0,0,0),esc={}):
        W=[]
        for i,n in enumerate(s.h):
            L=np.eye(4); L[:3,:3]=R(*g.get(n,(0,0,0)))*esc.get(n,1); L[:3,3]=s.hp[i]-(s.hp[s.pa[i]] if s.pa[i]>=0 else 0)+(np.array(o) if s.pa[i]<0 else 0); W.append(W[s.pa[i]]@L if s.pa[i]>=0 else L)
        s.W=np.array(W); T=s.W.copy(); T[:,:3,3]-=np.einsum('nij,nj->ni',T[:,:3,:3],s.hp); X=np.einsum('vk,vkij->vij',s.Q,T[s.J]); return np.einsum('vij,vj->vi',X[:,:3,:3],s.P)+X[:,:3,3],np.einsum('vij,vj->vi',X[:,:3,:3],s.N)
    def foto(s,vv,az,el=.15,esc=230,W=520,H=560,cy=None,piso=True):
        P,N=vv; p=np.einsum('nk,nkj->nj',s.b,P[s.t]); n=np.einsum('nk,nkj->nj',s.b,N[s.t]); c=np.einsum('nk,nkj->nj',s.b,s.col[s.t]) if s.col is not None else np.full(p.shape,190.)
        f=np.array([np.sin(az)*np.cos(el),np.sin(el),-np.cos(az)*np.cos(el)]); r=np.array([-np.cos(az),0,-np.sin(az)]); r=-np.cross([0,1,0],f)*-1; r/=np.linalg.norm(r); u=np.cross(f,r); cc=np.array([0,1.0 if cy is None else cy,0])
        # f: hacia la cámara; derecha de la imagen = -r
        q=p-cc; x=(q@r*esc+W/2).astype(int); y=(H/2-q@u*esc).astype(int); d=q@f; n=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6); l=une(f+.8*u-.5*r); s_=np.clip(.28+.85*np.abs(n@l)*np.where(n@f>-.05,1,.35),0,1.3); I=np.full((H,W,3),(38,42,46),'u1'); Z=np.argsort(d)
        if piso:
            yy=int(H/2+cc[1]*np.cos(el)*esc); I[max(0,yy):]=(58,60,60)
        cl=np.clip(c*s_[:,None]*1.25,0,255).astype('u1')
        for dx in(0,1):
            for dy in(0,1): I[np.clip(y[Z]+dy,0,H-1),np.clip(x[Z]+dx,0,W-1)]=cl[Z]
        return I
une=lambda v:v/np.linalg.norm(v)
def tira(m,L,sale,az=(.6,1.57,3.5),**k):
    F=[]
    for q in L: vv=m.pose(*q); F.append(np.hstack([m.foto(vv,a,**k) for a in az]))
    I=np.vstack(F); Image.fromarray(I).save(sale,quality=86)

import numpy as np, math
from scipy.ndimage import map_coordinates,gaussian_filter
_g=np.random.RandomState(5).uniform(-1,1,(32,32,32)).astype('f4')
def ruido3(P,o=4):
    s=0;a=1
    for i in range(o): s=s+a*map_coordinates(_g,(np.asarray(P)*2**i+i*7.3).T,order=1,mode='grid-wrap'); a*=.55
    return s*.75
def suave(p,n=5):
    p=np.array(p,'f4'); q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]); o=[]
    for i in range(1,len(q)-2):
        for t in np.linspace(0,1,n,endpoint=False): a,b,c,d=q[i-1:i+3]; o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o+[p[-1]],'f4')
def panio(filas,u=(0,1),v=(0,1),fino=10,plie=.35,nplie=9,sem=0,crece=1.):
    """tela con pliegues que se abren hacia abajo; filas: líneas de puntos de arriba a abajo. Devuelve v,uv,f,N"""
    G=np.array([suave(f,fino) for f in filas]); G=np.array([suave(G[:,j],12) for j in range(G.shape[1])]).transpose(1,0,2).astype('f8'); a,b,_=G.shape; t=np.linspace(0,1,a)[:,None]; s=np.linspace(0,1,b)[None]; n=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1)); n/=np.linalg.norm(n,axis=2)[...,None]+1e-9
    ph=ruido3(np.c_[np.linspace(0,1,b)*4,np.full(b,sem*1.7),np.zeros(b)])*2.2; w=np.sin(s*nplie*6.283+ph[None]+t*.9)+.45*np.sin(s*nplie*2.3*6.283+ph[None]*2+1); w=w+.7*ruido3(np.stack([np.broadcast_to(s*6,(a,b)),np.broadcast_to(t*5,(a,b)),np.full((a,b),sem*3.)],-1).reshape(-1,3)).reshape(a,b)
    G=G+n*(w*plie*(.10+.90*np.clip(t*crece,0,1)**.8))[...,None]; n=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1)); n/=np.linalg.norm(n,axis=2)[...,None]+1e-9
    U=np.stack([np.broadcast_to(u[0]+(u[1]-u[0])*s,(a,b)),np.broadcast_to(v[0]+(v[1]-v[0])*t,(a,b))],-1); I=np.arange(a*b).reshape(a,b); q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4); return G.reshape(-1,3).astype('f4'),U.reshape(-1,2).astype('f4'),np.vstack([q[:,[0,1,2]],q[:,[0,2,3]]]),n.reshape(-1,3).astype('f4')

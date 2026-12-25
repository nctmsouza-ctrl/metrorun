# piezas que comparten las dos bestias: huesos de manos, reparto de pesos, pelo, mortaja y sacos de luz
from horno import *
import math
def seg(P,a,b):
    a=np.asarray(a,'f4'); b=np.asarray(b,'f4'); v=b-a; t=np.clip(((P-a)@v)/max(v@v,1e-9),0,1); return np.linalg.norm(P-a-t[:,None]*v,axis=1)
class Rig:
    def __init__(s): s.H=[]; s.S=[]
    def h(s,n,p,x): s.H.append((n,p,np.array(x,'f8')))
    def c(s,n,a,b,r,g='c'): s.S.append((n,np.array(a),np.array(b),r,g))     # segmento que atrae piel: radio y zona
    def pata(s,k,padre,ho,co,mu,MA,r=(2.6,1.7,1.5),rd=.62,omo=None):
        s.h(k+'0',padre,ho); s.h(k+'1',k+'0',co); s.h(k+'m',k+'1',mu); s.c(k+'0',ho+(co-ho)*.10,co,r[0],k); s.c(k+'1',co,mu,r[1],k); s.c(k+'m',mu,(MA[2,1]+MA[4,1])/2,r[2],k)
        for d in range(2,6): s.c(k+'m',mu,MA[d,1]*.94+mu*.06,r[2]*.7,k)
        for d in range(1,6):
            p=k+'m'
            for f in(1,2,3): n=f'{k}d{d}{f}'; s.h(n,p,MA[d,f]); s.c(n,MA[d,f],MA[d,f+1] if f<3 else MA[d,4]+(MA[d,4]-MA[d,3])*.8,rd,k); p=n
    def duro(s,P,zona=None):
        """hueso más cercano según el grosor de cada uno; zona(P)->nombres permitidos por punto"""
        D=np.stack([seg(P,a,b)/r for _,a,b,r,_ in s.S],1); 
        if zona is not None: D=D+zona(P,[x[4] for x in s.S])*1e3
        i=D.argmin(1); N={h[0]:q for q,h in enumerate(s.H)}; o=np.zeros((len(P),len(s.H)),'f4'); o[np.arange(len(P)),[N[s.S[a][0]] for a in i]]=1; return o,np.array([x[3] for x in s.S])[i]
def tex_pelo(S=(512,2048),n=230,sem=1):
    """mechón pintado hebra por hebra, con puntas que se deshacen"""
    from PIL import ImageDraw; rn=np.random.RandomState(sem); I=Image.new('L',S,0); C=Image.new('RGB',S,(5,4,5)); d=ImageDraw.Draw(I); e=ImageDraw.Draw(C)
    for i in range(n):
        x=S[0]*(.5+np.clip(rn.normal(0,.2),-.47,.47)); L=S[1]*rn.uniform(.45,1.0); t=np.linspace(0,1,40); xs=x+(rn.normal(0,26))*t+np.sin(t*rn.uniform(3,9)+rn.uniform(0,6))*rn.uniform(1,9); xs=S[0]/2+(xs-S[0]/2)*(1-.35*t**2); w=rn.choice([2,3,3,4,5]); g=int(rn.uniform(8,34)); c=(int(g*1.05),int(g*.92),int(g*.9)); P=[(a,b) for a,b in zip(xs,t*L)]
        for k in range(39): q=max(1,round(w*(1-.7*t[k]))); d.line([P[k],P[k+1]],fill=255,width=q); e.line([P[k],P[k+1]],fill=c,width=q+3)
    return np.dstack([np.array(C),np.array(I)])
def cinta(p,lado,an,u0,u1,j,w):
    """tira de pelo: p centro (n,3), lado dirección (n,3), an ancho (n)"""
    n=len(p); v=np.empty((2*n,3),'f4'); v[0::2]=p-lado*an[:,None]; v[1::2]=p+lado*an[:,None]; t=np.linspace(0,1,n); uv=np.empty((2*n,2),'f4'); uv[0::2]=np.c_[np.full(n,u0),t]; uv[1::2]=np.c_[np.full(n,u1),t]
    f=[]; 
    for i in range(n-1): a=2*i; f+=[(a,a+1,a+2),(a+1,a+3,a+2)]
    N=une3(np.cross(np.gradient(p,axis=0),lado)); N=np.repeat(N,2,0); return v,uv,np.array(f),N,np.repeat(j,2,0),np.repeat(w,2,0)
def peina(L,N):
    """normales de salida, perpendiculares a cada tira: brillo parejo a lo largo del pelo"""
    T=[]
    for x in L: c=(x[0][0::2]+x[0][1::2])/2; T.append(np.repeat(une3(np.gradient(c.astype('f8'),axis=0)),2,0))
    T=np.concatenate(T); return une3(N-T*(N*T).sum(1,keepdims=True)*.97)
def junta(L):
    o=0; F=[]
    for x in L: F.append(x[2]+o); o+=len(x[0])
    return [np.concatenate([x[k] for x in L]) for k in(0,1)]+[np.concatenate(F)]+[np.concatenate([x[k] for x in L]) for k in(3,4,5)]
def saco(p,r,sem=0,sub=4):
    """bulto de luz: carne tirante con venas; devuelve malla y color de luz por vértice"""
    import trimesh_ico
def ico(n):
    t=(1+5**.5)/2; v=np.array([(-1,t,0),(1,t,0),(-1,-t,0),(1,-t,0),(0,-1,t),(0,1,t),(0,-1,-t),(0,1,-t),(t,0,-1),(t,0,1),(-t,0,-1),(-t,0,1)],'f8'); f=np.array([(0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)]); v=une3(v)
    for _ in range(n):
        e=np.sort(np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1); u,i=np.unique(e,axis=0,return_inverse=True); i=i.ravel(); m=une3(v[u[:,0]]+v[u[:,1]]); k=len(f); a,b,c=i[:k]+len(v),i[k:2*k]+len(v),i[2*k:]+len(v); v=np.vstack([v,m]); f=np.vstack([np.c_[f[:,0],a,c],np.c_[f[:,1],b,a],np.c_[f[:,2],c,b],np.c_[a,b,c]])
    return v,f
def rfr(P,o=4):
    s=0;a=1
    for i in range(o): s=s+a*rui(np.asarray(P)*2**i+i*7.3); a*=.55
    return s*.75
def saco(p,r,sem=0,sub=5,forma=(1,1,1.15),rojo=False):
    v,f=ico(sub); s=np.asarray(p)*3.1+sem; a=rfr(v*1.1+s); ve=1-np.clip(np.abs(rfr(v*1.8+s+9))*6,0,1); P=np.asarray(p)+v*(1+a*.24+ve*.055)[:,None]*np.asarray(forma)*r
    t=np.clip(.6+a*.7,0,1)[:,None]; c=np.array((.55,.035,.008))*(1-t)+(np.array((1,.10,.04)) if rojo else np.array((1,.30,.05)))*t; c=c*(1-.9*ve[:,None]); return P.astype('f4'),f.astype('u4'),c.astype('f4')

def medios(Rg,PA):
    """huesos que giran la mitad: uno en el hombro o cadera y otro en el codo o rodilla. La carne se estira y no se hunde"""
    N={x[0]:x for x in Rg.H}
    for k in('RD','LD','RT','LT'): Rg.h(k+'h',N[k+'0'][1],PA[k][0]); Rg.h(k+'c',k+'0',PA[k][1])
def anatomia(v,f,W,NU,Rg):
    """cambia los pesos de las patas por los del cuerpo humano de donde salieron"""
    from scipy.spatial import cKDTree
    I={x[0]:i for i,x in enumerate(Rg.H)}; n=len(v); W=W/np.maximum(W.sum(1,keepdims=True),1e-9); Ls=[i for h,i in I.items() if len(h)>2 and h[:2] in NU and (h[2] in 'm01hc' or h[2]=='d')]; tr=W.copy(); tr[:,Ls]=0; s=tr.sum(1); 
    for k,(p,w) in NU.items():
        d,i=cKDTree(p).query(v,k=6,workers=4); q=1/(d+.08)**2; q/=q.sum(1)[:,None]; H=(w[i]*q[:,:,None]).sum(1); a=np.clip((1.25-d[:,0])/.7,0,1); a=a*a*(3-2*a)
        # la mano sigue como estaba: desde la muñeca manda el reparto por calor
        ma=[I[h] for h in I if h[:2]==k and h[2] in 'md']; a=a*(1-np.clip(W[:,ma].sum(1)*1.6-.1,0,1)*np.clip(H[:,3]*3+.4,0,1))
        pa=I[Rg.H[I[k+'0']][1]]; o=np.zeros_like(W); t=tr/np.maximum(s,1e-9)[:,None]; fal=s<.05; t[fal]=0; t[fal,pa]=1; o+=t*H[:,[0]]; h=np.minimum(H[:,0],H[:,1])*.75; c=np.minimum(H[:,1],H[:,2]+H[:,3])*.75; o-=t*h[:,None]; o[:,I[k+'0']]+=H[:,1]-h-c; o[:,I[k+'h']]+=2*h; o[:,I[k+'1']]+=H[:,2]+H[:,3]*.0-c*(H[:,2]/np.maximum(H[:,2]+H[:,3],1e-6)); o[:,I[k+'m']]+=H[:,3]-c*(H[:,3]/np.maximum(H[:,2]+H[:,3],1e-6)); o[:,I[k+'c']]+=2*c
        W=W*(1-a)[:,None]+np.clip(o,0,None)*a[:,None]
    # una pasada de suavizado para que no queden bordes entre un reparto y otro
    e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); e=np.vstack([e,e[:,::-1]]); import scipy.sparse as sp; M=sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(n,n)).tocsr(); M=sp.diags(1/np.maximum(np.asarray(M.sum(1)).ravel(),1))@M
    for _ in range(10): W=.5*W+.5*(M@W)
    return W/W.sum(1,keepdims=True)

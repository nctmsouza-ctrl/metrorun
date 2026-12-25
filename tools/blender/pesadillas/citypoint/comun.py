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
def cinta(p,lado,an,u0,u1,j,w):
    """tira de pelo: p centro (n,3), lado dirección (n,3), an ancho (n)"""
    n=len(p); v=np.empty((2*n,3),'f4'); v[0::2]=p-lado*an[:,None]; v[1::2]=p+lado*an[:,None]; t=np.linspace(0,1,n); uv=np.empty((2*n,2),'f4'); uv[0::2]=np.c_[np.full(n,u0),t]; uv[1::2]=np.c_[np.full(n,u1),t]
    f=[]; 
    for i in range(n-1): a=2*i; f+=[(a,a+1,a+2),(a+1,a+3,a+2)]
    N=une3(np.cross(np.gradient(p,axis=0),lado)); N=np.repeat(N,2,0); return v,uv,np.array(f),N,np.repeat(j,2,0),np.repeat(w,2,0)
def tramo(k,NS):
    """a qué huesos de la cadena sigue un punto que va en k (0 arriba, NS en la punta): mitad y mitad justo en cada articulación, entero al medio. Sin saltos: el mechón se dobla y no se quiebra"""
    x=np.clip(np.asarray(k,'f8')-.5,0,NS-1); a=np.minimum(x.astype(int),NS-2); f=x-a; return a,a+1,1-f,f
def tex_mechas(S=(1024,2048),sem=1,col=4,n=46):
    """cuatro mechones finos, hebra por hebra: llenos arriba, se juntan y se deshacen en la punta. Dibujado al doble y reducido, para que el borde quede suave"""
    from PIL import ImageDraw; rn=np.random.RandomState(sem); W,H=S[0]*2,S[1]; I=Image.new('L',(W,H),0); C=Image.new('RGB',(W,H),(20,17,16)); d=ImageDraw.Draw(I); e=ImageDraw.Draw(C); an=W/col
    for c in range(col):
        x0=(c+.5)*an; lista=[]
        for i in range(n+10*(c%2)):
            o=np.clip(rn.normal(0,.26),-.46,.46); L=rn.uniform(.55,1.0)**.7; t=np.linspace(0,1,48); f1,f2=rn.uniform(0,6.28,2); junta=1-.62*t**1.3; xs=x0+an*(o*junta+(.030*np.sin(t*rn.uniform(5,10)+f1)+.012*np.sin(t*rn.uniform(16,30)+f2))*np.minimum(1,t*3)); lista.append((xs,t*L,rn.choice([4,5,6,7,9])*(1.25 if i<8 else 1),rn.uniform(14,58)))
        lista.sort(key=lambda q:q[3])
        for xs,ys,w,g in lista:
            k=(int(g*1.06),int(g*.93),int(g*.86)); P=[(a,b*(H-1)) for a,b in zip(xs,ys)]
            for q in range(47): z=max(1,round(w*(1-.85*(q/46)**1.5))); d.line([P[q],P[q+1]],fill=255,width=z); e.line([P[q],P[q+1]],fill=k,width=z+6 if z>2 else z+3)
    return np.dstack([np.array(C.resize(S,Image.LANCZOS)),np.array(I.resize(S,Image.LANCZOS))])
def mechas(p,k,peso,rn,m,radio,ancho,L,la=(1,0,0),pega=None,lam=(7,13),onda=.5):
    """un mechón hecho de m mechas finas: p (n,3) por dónde cae y k (n) en qué parte de la cadena va; peso(k) da huesos y pesos. Cada mecha ondea por su cuenta y todas se juntan hacia la punta. Color de vértice: fase, tono y cuánto la mece el viento"""
    n=len(p); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; lt=s[-1]; T=une3(np.gradient(p,axis=0)); A=une3(np.cross(T,une3(np.asarray(la,'f8')+[1e-3,2e-3,0]))); B=np.cross(T,A); f=rn.uniform(0,6.28,4); l1,l2=rn.uniform(*lam,2); t=s/lt; ab=np.clip(s/5,0,1)**1.3
    p=p+(A*np.sin(s*6.28/l1+f[0])[:,None]+B*np.sin(s*6.28/l2+f[1])[:,None])*(onda*ab*(.6+.7*t))[:,None]
    for q in range(m):
        lg=rn.uniform(.62,1.0) if q else 1; tt=np.linspace(0,1,n)*lg; x=tt*lt; c=np.stack([np.interp(x,s,p[:,i]) for i in range(3)],1); a_=np.stack([np.interp(x,s,A[:,i]) for i in range(3)],1); b_=np.stack([np.interp(x,s,B[:,i]) for i in range(3)],1); an=rn.uniform(0,6.28); r=radio*rn.uniform(.25,1)**.7; ab_=np.clip(x/3.5,.12,1); R=r*ab_*(1-.72*tt**1.6); g=rn.uniform(0,6.28,4); h1,h2=rn.uniform(3.2,7.5,2)
        o=np.cos(an+tt*rn.uniform(-2.2,2.2))*R+.24*ab_*onda*np.sin(x*6.28/h1+g[0]); u=np.sin(an+tt*rn.uniform(-2.2,2.2))*R+.24*ab_*onda*np.sin(x*6.28/h2+g[1]); c=c+a_*o[:,None]+b_*u[:,None]
        if pega: c=pega(c)
        gi=rn.uniform(0,3.14)+tt*rn.uniform(-1.6,1.6); ld=une3(a_*np.cos(gi)[:,None]+b_*np.sin(gi)[:,None]); w=ancho*rn.uniform(.55,1.15)*np.interp(np.linspace(0,1,n),[0,.10,.65,1],[.7,1,.9,.35]); u0=rn.randint(4)*.25; v,uv,F,N,j,wj=cinta(c,ld,w,u0+.004,u0+.246,*peso(np.interp(x,s,k))); col=np.repeat(np.c_[np.full(n,rn.rand()),np.full(n,rn.rand()),np.clip((x-2.5)/28,0,1)],2,0); L.append((v,uv,F,N,j,wj,col))
def peina(L,N):
    """normales de salida, perpendiculares a cada tira: brillo parejo a lo largo del pelo"""
    T=[]
    for x in L: c=(x[0][0::2]+x[0][1::2])/2; T.append(np.repeat(une3(np.gradient(c.astype('f8'),axis=0)),2,0))
    T=np.concatenate(T); return une3(N-T*(N*T).sum(1,keepdims=True)*.97)
def junta(L):
    o=0; F=[]
    for x in L: F.append(x[2]+o); o+=len(x[0])
    return [np.concatenate([x[k] for x in L]) for k in(0,1)]+[np.concatenate(F)]+[np.concatenate([x[k] for x in L]) for k in range(3,len(L[0]))]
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

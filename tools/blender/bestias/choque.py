"""¿Se atraviesan las hojas del cráneo? Mide, para cada apertura x, cuánto entra una hoja en la otra y en la garganta."""
import sys,numpy as np; from scipy.spatial import cKDTree
K=np.load('pcab.npy',allow_pickle=True)[0]; c0,fw,up=K['c0'],K['fw'],K['up']; lx=np.array((1.,0,0))
def alta(n,k=4): z=np.load(f'alta_{n}.npz'); return z['P'][::k].astype('f8'),z['N'][::k].astype('f8')
def gira(P,N,s,x):  # hoja s (+1 derecha) abierta x
    a=-(s)*(x-.17)*.98; e=up; p=c0+lx*s*4.6-fw*.5; c,sn=np.cos(a),np.sin(a)
    f=lambda V:V*c+np.cross(e,V)*sn+np.outer(V@e,e)*(1-c)
    return f(P-p)+p,f(N)
def entra(A,NA,B,NB,lejos=1.5):
    d,i=cKDTree(B).query(A,distance_upper_bound=lejos*2); ok=np.isfinite(d); i=np.where(ok,i,0); g=((A-B[i])*NB[i]).sum(1); m=ok&(g<-.05)&(d<lejos)&(-g>d*.6); return m,-g
if __name__=='__main__':
    R,NR=alta('pr'); L,NL=alta('pl'); G,NG=alta('pg')
    for x in [float(a) for a in sys.argv[1:]] or (0,.05,.1,.17,.2,.25,.3,.35,.45):
        r,nr=gira(R,NR,1,x); l,nl=gira(L,NL,-1,x); m,g=entra(r,nr,l,nl); o,h=entra(r,nr,G,NG); w=(r-c0)@fw>3.5
        cr=(r[:,0]<0); print(f'x {x:.2f} hoja-hoja {m.sum():6d} pts, hasta {g[m].max() if m.any() else 0:.2f} m (en fw {np.round(((r[m]-c0)@fw).min(),1) if m.any() else "-"}..) · cruza el medio {-r[cr,0].min() if cr.any() else 0:.2f} m · hoja-garganta {(o&w).sum()} hasta {h[o&w].max() if (o&w).any() else 0:.2f}')

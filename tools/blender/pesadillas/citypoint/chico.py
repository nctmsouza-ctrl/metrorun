# criaturas de interior: cuerpo humano real (MakeHuman, CC0) que se dobla y se estira, y el esqueleto se le marca encima.
# Unidad del taller: 5 cm (20 = 1 m). Frente = +Y, x>0 = su derecha.
import os
from anat import *
import glob, bes, anat
_T={}
for f in glob.glob('/home/user/makehumancommunity/makehuman/makehuman/data/targets/**/*.target',recursive=True):
    n=os.path.basename(f)[:-7]; _T.setdefault(n if 'expression' not in f else 'x-'+f.split('/')[-2][:3]+'-'+n,f)
def blanco(*L):
    V=mh.V.copy()
    for f,k in L:
        for l in open(_T[f]):
            if l[0]!='#' and l.strip(): a=l.split(); V[int(a[0])]+=np.array([float(x) for x in a[1:4]])*k
    return V
MS=json.load(open('/root/mh/default.mhskel')); HB,HJ=MS['bones'],MS['joints']
PRIN=['root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','neck03','head','jaw']+[k+s for s in('.R','.L') for k in('pelvis','clavicle','shoulder01','upperarm01','upperarm02','lowerarm01','lowerarm02','wrist','upperleg01','upperleg02','lowerleg01','lowerleg02','foot')]
def _pri(k):
    while k not in PRIN: k=HB[k]['parent']
    return k
class Cuerpo:
    """persona entera: pose {hueso:(rx,ry,rz)} en grados, ejes del mundo; largo/grueso {hueso:factor}. esc: unidades por decímetro (2 = tamaño natural)"""
    def __init__(s,blancos,pose={},largo={},grueso={},esc=2.,donde=(0,0,0),raiz=(0,0,0),abre=0):
        s.V=aBl(blanco(*blancos)) if not isinstance(blancos,np.ndarray) else blancos; s.esc=esc; V=s.V; n=len(V); s.W=np.zeros((n,len(PRIN)),'f4'); ix={k:i for i,k in enumerate(PRIN)}
        for k in WJ:
            i=ix[_pri(k)]
            for a,w in WJ[k]: s.W[a,i]+=w
        s.W/=np.maximum(s.W.sum(1,keepdims=True),1e-6); hb=lambda k,q:V[HJ[HB[k][q]]].mean(0)
        s.A={}; s.J={}; s.R={}; R0=np.array(Euler([R(a) for a in raiz]).to_matrix(),'f8')
        for k in PRIN:
            h,t=hb(k,'head'),hb(k,'tail'); u=(t-h)/np.linalg.norm(t-h); p=HB[k]['parent']; p=_pri(p) if p else None; e=pose.get(k,(0,0,0)); Rl=np.array(Euler([R(a) for a in e]).to_matrix(),'f8')
            Rg=(s.R[p] if p else R0)@Rl; H=(s.A[p][0]@h+s.A[p][1]) if p else np.array(donde,'f8'); g=grueso.get(k,1.); g=np.diag(np.broadcast_to(np.asarray(g,'f8'),3)); l=largo.get(k,1.); E=g+(l-u@g@u)*np.outer(u,u); M=Rg@E*esc; s.R[k]=Rg; s.A[k]=(M,H-M@h); s.J[k]=H; s.J[k+'>']=M@t+s.A[k][1]
        s.P=s.lleva(V,s.W)
    def lleva(s,P,W):
        o=np.zeros_like(P)
        for i,k in enumerate(PRIN): o+=W[:,[i]]*(P@s.A[k][0].T+s.A[k][1])
        return o
    def mapa(s,q):
        """un punto del cuerpo en reposo (dm) llevado a la pose"""
        q=np.atleast_2d(np.asarray(q,'f8')); 
        if not hasattr(s,'kd'): z=np.unique(CARAS); s.kd=cKDTree(s.V[z]); s.kz=z
        d,i=s.kd.query(q,k=12); w=1/(d+.05)**2; w/=w.sum(1,keepdims=True); W=(s.W[s.kz[i]]*w[:,:,None]).sum(1); return s.lleva(q,W)
    def grupo(s,*pre): return s.W[:,[i for i,k in enumerate(PRIN) if k.startswith(pre)]].sum(1)
    def nube(s,C,quita=(),k=.4,niv=3,corta=[],infla=0,umb=.5):
        """une el cuerpo al campo; quita: prefijos de huesos que no van"""
        q=s.grupo(*quita) if quita else np.zeros(len(s.V)); F=CARAS[(q[CARAS]<umb).all(1)]; P,T,_=densa_m(s.P,F,niv); N=normales(P,T); P=P+N*infla; nube_p(C,P,N,areas(P,T),np.ones((len(P),1)),k,[*corta,((0,0,-9e3),(0,0,1))]); s.den=(P,N); return P,N,T
    def radio(s,z,a,exc=('clavicle','shoulder','upperarm','lowerarm','wrist','upperleg','head','jaw','neck')):
        """superficie del tronco en reposo a la altura z y ángulo a (0 = adelante, 90 = derecha)"""
        if not hasattr(s,'to'): 
            q=s.grupo(*exc); F=CARAS[(q[CARAS]<.75).all(1)]; s.to=densa_m(s.V,F,2)[0]; s.to=s.to[np.abs(s.to[:,0])<2.3]
        P=s.to; m=np.abs(P[:,2]-z)<.22; c=np.array((0,(P[m,1].max()+P[m,1].min())/2)); d=P[m][:,:2]-c; g=np.degrees(np.arctan2(d[:,0],d[:,1])); w=np.abs((g-a+180)%360-180)<9; r=np.percentile(np.hypot(*d[w].T),70) if w.any() else np.nan; return np.array([c[0]+r*math.sin(R(a)),c[1]+r*math.cos(R(a)),z]),np.array([math.sin(R(a)),math.cos(R(a)),0])
    # --- lo que la piel deja ver: costillas, espinazo, clavículas, cadera
    def costillas(s,C,n=10,z0=5.1,z1=1.9,cae=1.25,r=.10,k=.12,sale=.0,fin=16,lados=(-1,1),abre=None,desde=0):
        out=[]
        for i in range(desde,n):
            t=i/(n-1); zb=z0+(z1-z0)*t; f=fin+max(0,t-.62)*150
            for sd in lados:
                q=[]
                for a in np.linspace(172,f,11):
                    u=(172-a)/(172-16); z=zb-cae*(.55+.45*math.sin(t*2.4))*u**1.25+ .22*max(0,u-.72)*4*(t>.3); p,nn=s.radio(z,a*sd); q.append(p+nn*(sale-r*.35))
                q=np.array(q); 
                for c in range(3): q[:,c]=np.where(np.isnan(q[:,c]),np.interp(np.arange(11),np.arange(11)[~np.isnan(q[:,c])],q[~np.isnan(q[:,c]),c]),q[:,c])
                q=gaussian_filter(q,(1.0,0),mode='nearest'); m=s.mapa(q)
                if abre is not None: m=abre(m,i,sd)
                m=suave(m,3); rr=r*s.esc*np.interp(np.linspace(0,1,len(m)),[0,.15,.8,1],[.7,1,.85,.55]); C.linea(m,rr,k*s.esc); out.append((i,sd,m))
        return out
    def espina(s,C,alto=.35,r=.13,n=17,k=.12,dir=None,z0=1.0,z1=6.6,AS=None,perfil=None):
        o=[]
        for i in range(n):
            t=i/(n-1); z=z0+(z1-z0)*t; p,nn=s.radio(min(z,5.4),180); p[2]=z; 
            if z>5.4: p[1]+= (z-5.4)*.42
            a,b=s.mapa([p,p+nn*.5]); d=(b-a)/np.linalg.norm(b-a); h=alto*s.esc*(perfil(t) if perfil else 1); C.linea([a-d*.1*s.esc,a+d*h*.5,a+d*h],[r*s.esc*1.25,r*s.esc,r*s.esc*.45 if h<.5*s.esc else r*s.esc*.12],k*s.esc); o.append((a,d,h)); 
            if AS is not None: AS.append(([a+d*h*.45,a+d*h],[r*s.esc*.9,.06]))
        return o
    def clavi(s,C,r=.10):
        for sd in(-1,1):
            q=s.mapa([(sd*.12,.78+.0,5.28),(sd*.55,.72,5.42),(sd*1.05,.50,5.52),(sd*1.55,.22,5.52)]); C.linea(suave(q,4),r*s.esc,.10*s.esc)
            q=s.mapa([(sd*.35,-.78,5.1),(sd*.95,-.92,5.0),(sd*1.45,-.55,5.35)]); C.linea(suave(q,4),r*s.esc,.12*s.esc)          # espina del omóplato
            q=s.mapa([(sd*.40,-.86,5.0),(sd*.46,-.98,4.3),(sd*.70,-1.0,3.75)]); C.linea(suave(q,4),r*s.esc*.9,.14*s.esc)
    def cadera(s,C,r=.13):
        for sd in(-1,1): q=s.mapa([(sd*.25,-.75,1.75),(sd*.85,-.55,1.95),(sd*1.25,.05,1.75),(sd*1.18,.62,1.35)]); C.linea(suave(q,4),r*s.esc,.2*s.esc)
    def miembro(s,C,t,lado,co,mu,frente,g=(2,1.8,1.7),k=.35,V=None,re=.17,su=.11,he=.014,sem=0,fina=.10,corta=None,ho=None,hueso=1.):
        """brazo 'D' o pierna 'T' con músculos de lámina, nacido del cuerpo. lado +1 derecha; co, mu: codo/rodilla y muñeca/tobillo en el mundo"""
        V=s.V if V is None else V; e=np.array([lado,1,1.]); m=np.diag(e); j=V[np.unique(mh.Q4[mh.G=='joint-'+GR_[t]['j'][0]])].mean(0); b='spine01' if t=='D' else 'root'
        ho=(s.lleva(j[None],s.W[[cKDTree(s.V).query(j)[1]]]*0+np.eye(len(PRIN))[[PRIN.index('clavicle.R' if t=='D' else 'pelvis.R')]])[0] if lado>0 else s.lleva((j*e)[None],np.eye(len(PRIN))[[PRIN.index('clavicle.L' if t=='D' else 'pelvis.L')]])[0]) if ho is None else np.asarray(ho,'f8')
        co,mu=np.asarray(co,'f8'),np.asarray(mu,'f8'); rz=(m@s.R[b]@m).T; corta=corta if corta is not None else ([((.75,0,0),(1,0,0)),((0,0,3.6),(0,0,1))] if t=='D' else [((0,0,1.6),(0,0,-1)),((.06,0,0),(1,0,0))])
        r=miembro_real(V,t,ho*e,co*e,mu*e,np.asarray(frente)*e,rz,g,re=re,su=su,he=he,sem=sem,fina=fina,corta=corta); r=r if lado>0 else espejo(*r); p,n,A,W,pl=r; s.ult=(p[::3].astype('f4'),W[::3].astype('f4')); nube_p(C,p,n,A,W,k,pl)
        u=(co-ho)/np.linalg.norm(co-ho); d=(mu-co)/np.linalg.norm(mu-co); x=u-d; x/=np.linalg.norm(x)+1e-9; q=g[1]*.42*hueso
        if hueso: C.eli(co+x*q*.5,(q*.75,)*3,k=q); C.linea([mu-d*g[2]*1.2,mu],[g[2]*.42,g[2]*.40],g[2]*.4); C.eli(mu,(g[2]*.42,)*3,k=.4)
        return ho,co,mu,x
def garra(C,JJ,L=.8,r=.16,cae=.15,AS=None,arriba=(0,0,1),k=.08,dedos=range(1,6)):
    """uñas: siguen la última falange"""
    up=np.array(arriba,'f8')
    for d in dedos:
        a,b=JJ[d,3],JJ[d,4]; v=(b-a)/np.linalg.norm(b-a); q=[b-v*r*1.6+up*r*.5,b+v*L*.45+up*r*.4,b+v*L-up*L*cae]; C.linea(q,[r,r*.8,.03],k)
        if AS is not None: AS.append((q,[r,r*.8,.03]))
def nudos(C,JJ,mu,r=.22,arriba=(0,0,1),k=.2):
    up=np.array(arriba,'f8')
    for d in range(1,6):
        for f in(1,2,3): C.eli(JJ[d,f]+up*r*.35,(r,)*3 if f<3 else (r*.85,)*3,k=k)
        a=JJ[d,1]; C.linea([a+up*r*.7,a*.6+mu*.4+up*r*1.2,mu+up*r*1.5],[r*.28,r*.36,r*.4],k*.7)
def gotas(C,P,L,r=.16,sem=0,k=.25,dirz=(0,0,-1)):
    """chorreos que cuelgan: cera, agua, piel"""
    rn=np.random.RandomState(sem); dz=np.array(dirz,'f8')
    for p in P: l=L*rn.uniform(.35,1.1); q=np.array([p-dz*.3,p+dz*l*.35+rn.normal(0,.05,3),p+dz*l*.8+rn.normal(0,.07,3),p+dz*l]); C.linea(q,np.array([1.5,.75,.55,.75])*r*rn.uniform(.7,1.2),k)
def ver(C,nom,ang,W=760,H=700):
    """greda desde varios lados: ang = [(giro, alto de cámara, distancia, x, y, z)]; ejes del visor: y arriba, -z frente"""
    from vista import vista; vista(C,nom,ang,W,H)
    from PIL import Image; I=[Image.open(f'/tmp/v_{nom}_{i}.jpg') for i in range(len(ang))]; w,h=I[0].size; c=min(3,len(I)); S=Image.new('RGB',(w*c,h*((len(I)+c-1)//c)))
    for i,m in enumerate(I): S.paste(m,(i%c*w,i//c*h))
    S.save(f'/tmp/v_{nom}.jpg',quality=88)
def saca2(C,tono,nom,ruido=.05,fr=.9,cuerno=None,corta=None):
    """como saca(), con recorte: corta(P)->True donde se queda. Sirve para unir una cabeza fina con un cuerpo más grueso por el mismo plano"""
    D=C.D; t=time.time(); bo=[('x-',D[0]),('x+',D[-1]),('y-',D[:,0]),('y+',D[:,-1]),('z-',D[:,:,0]),('z+',D[:,:,-1])]; [print('CORTADO en el borde',nom,q) for q,A in bo if A.min()<0 and corta is None]
    v,f,_,_=marching_cubes(D,0.0); f=f[:,::-1]; P=(v*C.h+C.mn).astype('f4')
    if corta is not None:
        k=corta(P); f=f[k[f].all(1)]; u,i=np.unique(f,return_inverse=True); f=i.reshape(-1,3); v=v[u]; P=P[u]
    # solo queda el cuerpo grande: fuera las motas sueltas
    import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc
    n=len(P); l=cc(sp.coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(n,n)),directed=False)[1]; b=np.bincount(l); k=b[l]>max(400,b.max()*.002); f=f[k[f].all(1)]; u,i=np.unique(f,return_inverse=True); f=i.reshape(-1,3); v=v[u]; P=P[u]; print(nom,'trozos',len(b),'quedan',len(np.unique(l[k])))
    B1,B2=gaussian_filter(D,.55/C.h,truncate=2.5),gaussian_filter(D,1.4/C.h,truncate=2.5); m=lambda A:map_coordinates(A,v.T,order=1,mode='nearest'); c1,c2=m(B1),m(B2); del B1,B2; g=[]
    for i in range(3): e=np.zeros(3); e[i]=.8; g.append(map_coordinates(D,(v+e).T,order=1,mode='nearest')-map_coordinates(D,(v-e).T,order=1,mode='nearest'))
    N=np.stack(g,1); N/=np.linalg.norm(N,axis=1)[:,None]+1e-9; P0_=P; ma=lambda k:np.clip(getattr(tono,k)(P0_)+0*P0_[:,0],0,1) if getattr(tono,k,None) else np.zeros(len(P0_)); n1=ruido3(P*fr); n2=ruido3(P*.16+40); P=P+N*(n1*ruido)[:,None]; col=np.clip(tono(P,N,c1,c2,n1,n2),0,1).astype('f4')
    oc=np.zeros(len(P),'f4'); wt=0
    for d in(.3,.7,1.5,3.2): q=((P+N*d-C.mn)/C.h).T; oc+=np.clip(1-map_coordinates(D,q,order=1,mode='nearest')/d,0,1.3)*(w:=1/d**.35); wt+=w
    ao=np.clip(1-oc/wt*.95,.04,1); np.savez(f'/root/w/alta_{nom}.npz',ao=ao.astype('f4'),Mb=np.maximum(ma('hueso'),cuerno(P0_) if cuerno else 0).astype('f4'),Mr=ma('crudo').astype('f4'),P=P.astype('f4'),N=N.astype('f4'),C=col,F=f[:,::-1].astype('i4')); print(nom,len(f),'alta',round(time.time()-t),'s',flush=True)
def tono2(claro,medio,hueco,hueso=None,crudo=None):
    """pálido en lo que sobresale, hondo en los pliegues; por curvatura propia, no por orden, así cabeza y cuerpo calzan"""
    def f(P,N,c1,c2,n1,n2):
        t=np.clip(.52+c1*2.2+c2*.55+n1*.10,0,1); c=mezcla(hueco,medio,t*2.4); c=c+(np.array(claro)-c)*np.clip(t*1.8-.62,0,1)[:,None]; ro=np.clip(-n2*1.6-.2,0,1)[:,None]*.45; c=c*(1-ro)+c*np.array([1.05,.55,.48])*ro; return c
    f.hueso,f.crudo=hueso,crudo; return f
PESOS=None
gvd_=lambda g:np.unique(mh.Q4[mh.G==g])
def cabeza(L,abre=0,deforma=None,linea=None):
    """cabeza propia de cada criatura: L = mezcla de blancos (rasgos y gesto). Devuelve puntos y normales en dm desde la base del cráneo, y la base J para ubicar ojos"""
    V=aBl(blanco(*L)); j=lambda k:V[np.unique(mh.Q4[mh.G=='joint-'+k])].mean(0); global PESOS
    if PESOS is None: cabeza_real(0,None,niv=1,linea=-.349); PESOS=bes.CABW.copy()   # los pesos de la mandíbula se calculan una vez, sobre la cara de la que salió La Zancuda
    P=V-j('head'); h0=bes.CB; bes.CB=P; p,n,d=cabeza_real(abre,deforma,linea=-.349,pesos=PESOS); bes.CB=h0; lb=P[gvd_('helper-upper-teeth')]; yf=lb[:,1].max(); q=p-np.array((0,yf-.42,lb[:,2].min()-.06)); k=((q*n).sum(1)<0)&((q/np.array((.70,.75,.62)))**2).sum(1).__lt__(1)&(p[:,1]<yf+.02); print('cavidad fuera',int(k.sum()),'de',len(p)); p,n=p[~k],n[~k]
    for e in('l-eye','r-eye'):   # tampoco el fondo de la cuenca del ojo
        c_=j(e)-j('head'); c_=(deforma(c_[None]) if deforma else c_[None])[0]; q=p-c_; k=((q*n).sum(1)<0)&(np.linalg.norm(q/np.array((.30,.24,.24)),axis=1)<1)&(q[:,1]<.07-.6*np.abs(q[:,2])); p,n=p[~k],n[~k]
    ld=np.array([(0,yf,lb[:,2].min()-.01)]); ld=(deforma(ld) if deforma else ld)[0]; return p,n,d,{**{k:j(k)-j('head') for k in('l-eye','r-eye','jaw')},'boca':(ld[1],ld[2],math.sin(R(abre))*.95)}
def abreboca(C,G,O,E,an=.165):
    """hueco de la boca: detrás de los labios, sin comerse el mentón"""
    y,z,g=O['boca']; C.eli(G(0,y-.36,z-g*.52),(an*E,.40*E,(g*.42+.035)*E),k=.10,resta=True)
def malla_np(o):
    me=o.data; me.calc_loop_triangles(); v=np.empty(len(me.vertices)*3,'f4'); me.vertices.foreach_get('co',v); t=np.empty(len(me.loop_triangles)*3,'i4'); me.loop_triangles.foreach_get('vertices',t); n=np.empty(len(me.vertices)*3,'f4'); me.vertices.foreach_get('normal',n); return v.reshape(-1,3),t.reshape(-1,3),n.reshape(-1,3)
def tela_np(o):
    v,f,n=malla_np(o); ca=o.data.color_attributes['Col']; c=np.empty(len(v)*4,'f4'); ca.data.foreach_get('color',c); c=c.reshape(-1,4)[:,:3]; m=np.abs(n).argmax(1); uv=np.where((m==0)[:,None],v[:,[1,2]],np.where((m==1)[:,None],v[:,[0,2]],v[:,[0,1]]))/7; bpy.data.objects.remove(o); return v,f,uv,c,n
def gasa_tex(S=(1024,2048),sem=1,col=(.34,.30,.24),manchas=(.16,.055,.035),roto=.5,hilos=170,flecos=.16):
    """gasa tejida, hilo por hilo: hoyos, manchas y un ruedo que se deshilacha. RGBA"""
    from PIL import ImageDraw,ImageFilter,Image; W,H=S; rn=np.random.RandomState(sem); y,x=np.mgrid[0:H,0:W].astype('f4'); u,v=x/W,y/H; n=lambda a,b,s,o=4:ruido3(np.stack([u*a,v*b,np.full_like(u,s)],-1).reshape(-1,3),o).reshape(H,W)
    w1=n(3,5,sem+.3)*.008; w2=n(4,3,sem+7.7)*.004; a=np.abs(((u+w1)*hilos)%1-.5)*2; b=np.abs(((v+w2)*hilos*H/W*.9)%1-.5)*2; suelto=np.clip(n(5,9,sem+3.1)*1.5+.15,0,1); A=np.maximum((a>.42+.38*suelto),(b>.45+.45*suelto)).astype('f4')
    hoyo=n(4,6,sem+11)+.55*n(13,20,sem+12); lim=.62-roto*.55*v; A*=(hoyo<lim+.10*(a>.6)); 
    I=Image.new('L',(W,H),0); d=ImageDraw.Draw(I); borde=1-flecos*(.7+.9*np.clip(ruido3(np.c_[np.linspace(0,1,W)*9,np.zeros(W)+sem,np.zeros(W)])+.5,0,1.2)); A*=(v<borde[None])
    for i in range(int(hilos*1.6)):
        k=rn.randint(W); y0=borde[k]*H; l=rn.uniform(.02,flecos*.95)*H; t=np.linspace(0,1,14); f=rn.uniform(0,6,2); p=[(k+math.sin(q*4+f[0])*9*q+math.sin(q*11+f[1])*3*q,y0-22+q*l) for q in t]; d.line(p,fill=255,width=rn.choice([2,3,3,4]))
    A=np.maximum(A,np.asarray(I,'f4')/255*(v<.995)); som=.62+.38*np.maximum(a,b)*(1-.25*(a>b)); ma=np.clip(n(2.5,3.2,sem+20)*2.2-.35,0,1)*.85; su=np.clip(n(6,8,sem+30)*.8+.35+.45*(v-.4),0,1); c=np.array(col)[None,None]*(som*(1.05-.55*su))[...,None]; c=c*(1-ma[...,None])+np.array(manchas)*som[...,None]*ma[...,None]; c=np.where(c<.0031308,c*12.92,1.055*np.maximum(c,1e-5)**(1/2.4)-.055)
    return np.dstack([np.clip(c,0,1)*255,A*255]).astype('u1')
def panio(filas,u=(0,1),v=(0,1),fino=10,plie=.35,nplie=9,sem=0,crece=1.):
    """tela con pliegues que se abren hacia abajo; filas: líneas de puntos de arriba a abajo. Devuelve v,uv,f,N"""
    G=np.array([suave(f,fino) for f in filas]); G=np.array([suave(G[:,j],12) for j in range(G.shape[1])]).transpose(1,0,2).astype('f8'); a,b,_=G.shape; t=np.linspace(0,1,a)[:,None]; s=np.linspace(0,1,b)[None]; n=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1)); n/=np.linalg.norm(n,axis=2)[...,None]+1e-9
    ph=ruido3(np.c_[np.linspace(0,1,b)*4,np.full(b,sem*1.7),np.zeros(b)])*2.2; w=np.sin(s*nplie*6.283+ph[None]+t*.9)+.45*np.sin(s*nplie*2.3*6.283+ph[None]*2+1); w=w+.7*ruido3(np.stack([np.broadcast_to(s*6,(a,b)),np.broadcast_to(t*5,(a,b)),np.full((a,b),sem*3.)],-1).reshape(-1,3)).reshape(a,b)
    G=G+n*(w*plie*(.10+.90*np.clip(t*crece,0,1)**.8))[...,None]; n=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1)); n/=np.linalg.norm(n,axis=2)[...,None]+1e-9
    U=np.stack([np.broadcast_to(u[0]+(u[1]-u[0])*s,(a,b)),np.broadcast_to(v[0]+(v[1]-v[0])*t,(a,b))],-1); I=np.arange(a*b).reshape(a,b); q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4); return G.reshape(-1,3).astype('f4'),U.reshape(-1,2).astype('f4'),np.vstack([q[:,[0,1,2]],q[:,[0,2,3]]]),n.reshape(-1,3).astype('f4')
def junta4(L):
    o=0;F=[]
    for x in L: F.append(x[2]+o); o+=len(x[0])
    return np.concatenate([x[0] for x in L]),np.concatenate([x[1] for x in L]),np.concatenate(F),np.concatenate([x[3] for x in L])
def venda(centros,ejes,rad,ancho,vueltas,u=(0,1),sem=0,seg=60):
    """venda que da vueltas: centros (n,3) a lo largo, ejes (2 vectores), radio (n)"""
    rn=np.random.RandomState(sem); L=[]
    n=int(seg*vueltas); t=np.linspace(0,1,n); a=t*vueltas*6.283; c=np.stack([np.interp(t,np.linspace(0,1,len(centros)),np.array(centros)[:,k]) for k in range(3)],1); r=np.interp(t,np.linspace(0,1,len(rad)),rad)*(1+.03*np.sin(a*3.1+sem)); X,Y=[np.array(e,'f8') for e in ejes]; Z=np.cross(X,Y); p=c+X*(np.cos(a)*r)[:,None]+Y*(np.sin(a)*r)[:,None]+Z*(np.sin(a*.5+sem)*.25)[:,None]; o=(X*np.cos(a)[:,None]+Y*np.sin(a)[:,None]); w=ancho*(1+.2*np.sin(a*1.7)); v=np.empty((3*n,3)); 
    for k,q in enumerate((-1,0,1)): v[k::3]=p+Z*(w*q*.5)[:,None]+o*(.05*(1-abs(q)))
    uv=np.empty((3*n,2)); 
    for k,q in enumerate((.02,.10,.18)): uv[k::3]=np.c_[np.full(n,u[0]+q*(u[1]-u[0])*2),(t*vueltas*.35)%.8 if 0 else .02+.7*np.abs(((t*vueltas*.3)%2)-1)]
    f=[]; 
    for i in range(n-1):
        for k in(0,1): j=3*i+k; f+=[(j,j+3,j+1),(j+1,j+3,j+4)]
    return v.astype('f4'),uv.astype('f4'),np.array(f),np.repeat(o,3,0).astype('f4')

def base_manos():
    return dict(piso=lambda esc,wz=2.6,ad=(0,.95,-.3),gr=.74,al=(1.6,1.55,1.4),ab=(34,16,5,-7,-20):planta([(0,12,8)]+[(0,26,6)]*4,ab,al,gr,(0,0,0),esc,ad,wz,piso=.3),
      agarra=lambda gr=.72,al=(1.6,1.6,1.4):mano_real([(6,18,16),(22,38,26),(20,40,28),(22,40,28),(26,42,30)],(30,10,3,-4,-12),al,gr,(0,0,0),(1.1,.82,.8),corte=-.05),
      suelta=lambda gr=.70,al=(1.7,1.7,1.5):mano_real([(6,12,10),(10,24,18),(6,20,16),(10,26,18),(16,30,22)],(28,13,4,-6,-18),al,gr,(0,0,0),(1.1,.82,.78),corte=-.05))
def cuello(C,nk,r,T0=None,cuerdas=((30,150),(65,115),(100,60)),vert=.75,k=.25,AS=None):
    """cuello macizo con vértebras atrás y cuerdas a los lados. Devuelve dirección hacia la nuca"""
    T=np.gradient(nk,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; n=len(nk); r=np.interp(np.linspace(0,1,n),np.linspace(0,1,len(r)),r); return T,r
def pt(P): return np.asarray(P,'f8')
def cuerdas(C,nk,r0,r1,ej,AS=None,k=.6,cr=((25,140),(70,100),(110,60)),vert=True):
    """cuello o cola: macizo, con cuerdas a los lados y vértebras atrás"""
    n=len(nk); t=np.linspace(0,1,n); T=np.gradient(nk,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; L=np.broadcast_to(np.asarray(ej,'f8'),T.shape); L=L-T*(L*T).sum(1)[:,None]; L/=np.linalg.norm(L,axis=1)[:,None]; U=np.cross(L,T); r=np.interp(t,[0,.3,1],[r0,(r0+r1)/2*.92,r1]); C.linea(nk,r,k)
    for s in(-1,1):
        for a0,b0 in cr: g=np.radians(a0+(b0-a0)*t); C.linea(nk+U*(np.cos(g)*r)[:,None]*1.02+L*s*(np.sin(g)*r)[:,None]*1.02,.12+.16*np.sin(np.pi*np.clip(t*.92+.05,0,1)),.22)
    if vert:
        for i in range(1,n-1,2):
            p=nk[i]+U[i]*r[i]*.9; C.linea([p,p+U[i]*.85-T[i]*.3],[.42,.10],.3)
            if AS is not None: AS.append(([p+U[i]*.45,p+U[i]*.85-T[i]*.3],[.28,.07]))
    return U
def corte(nk,i=-10):
    q=nk[i]; n=nk[i+1]-nk[i-1]; return q,n/np.linalg.norm(n)
def fuera(P,q,n,r=6.4): return ((P-q)@n<.22)|(np.linalg.norm(P-q,axis=1)>r)
def dentro(P,q,n,r=6.8): return ((P-q)@n>-.22)&(np.linalg.norm(P-q,axis=1)<r)
def cara_fina(nm,G,O,Rq,E,pone,base,q,n,previo=None,boca=False,h=.045,lado=7.0,crudo=None,ojera=.88,color_o=(.050,.026,.028),labio=(.13,.045,.042),mas=None,hueso=None,r=6.8):
    """segunda pasada, fina, solo para la cabeza: mismas formas que en el cuerpo y un corte compartido en el cuello"""
    Q=Escultura(G(0,0,.2)-lado,G(0,0,.2)+lado,h); previo and previo(Q); pone(Q)
    def t(P,N,c1,c2,n1,n2):
        c_=base(P,N,c1,c2,n1,n2); o=np.zeros(len(P))
        for s in(-1,1): d=(P-G(s*abs(O['l-eye'][0]),.95,O['l-eye'][2]))@Rq/E; o=np.maximum(o,np.exp(-((d/[.24,.4,.17])**2).sum(1))*ojera)
        d=(P-G(0,1.05,-.42))@Rq/E; w=np.exp(-((d/[.24,.35,.15])**2).sum(1))[:,None]*.6; c_=c_*(1-w)+np.array(labio)*w; o=o[:,None]; c_=c_*(1-o)+np.array(color_o)*o; return mas(P,c_) if mas else c_
    t.crudo=(lambda P:np.exp(-((((P-G(0,.72,-.62))@Rq/E)/[.24,.36,.24])**2).sum(1)*1.4)*1.5-.35) if boca else crudo; t.hueso=hueso; saca2(Q,t,nm,ruido=.015,fr=1.6,corta=lambda P:dentro(P,q,n,r))
def ojos(G,O,E,mira=(0,9,-.6),r=.138,dy=-.055): return [(G(s*abs(O['l-eye'][0]),O['l-eye'][1]+dy,O['l-eye'][2]),r*E,G(s*abs(O['l-eye'][0])+mira[0],mira[1],O['l-eye'][2]+mira[2])) for s in(-1,1)]
def cae_atras(G,y=2.2,ab=1.25,z0=-.15,z1=-1.7):
    """el pelo largo se va de a poco hacia la espalda, sin escalón"""
    a,b=G(0,0,z0)[2],G(0,0,z1)[2]
    def f(q): t=np.clip((a-q[:,2])/(a-b),0,1); t=t*t*(3-2*t); return np.c_[q[:,0]*(1+(ab-1)*t),q[:,1]-y*t,q[:,2]]
    return f
def melena(G,rn,n,l0,l1,abre=2.0,tex=None,cae=(0,0,-1),rad=.35,m=4,frente=.55,ancho=.30,onda=.12,y0=-.18,pega=None):
    import comun; L=[]; g=np.array(cae,'f8')
    for i in range(n):
        a=rn.uniform(-abre,abre); b=G(math.sin(a)*.72,y0-.5*math.cos(a),frente+.25*math.cos(a*1.3)); d=b-G(0,0,.1); d/=np.linalg.norm(d); l=rn.uniform(l0,l1); o=rn.normal(0,.6,3); q=suave([b,b+d*.6+g*.3,b+d*1.0+g*l*.3,b+d*1.1+g*l*.65+o*.5,b+d*.9+g*l+o],7).astype('f8'); 
        if pega: q=pega(q)
        comun.mechas(q,np.linspace(0,1,len(q)),lambda k:(np.zeros((len(k),4)),np.zeros((len(k),4))),rn,m,rad,ancho,L,onda=onda)
    P_=comun.junta(L); return ('pelo',(P_[0],P_[1],P_[2],comun.peina(L,P_[3]),comun.tex_mechas((512,1024),3) if tex is None else tex))
def membrana(rayos,borde=.22,sub=6,nt=16,onda=.15,sem=0,t0=.0):
    """piel tensa entre varillas de hueso, con el borde hundido entre una y otra. Devuelve v,uv,f,N"""
    rn=np.random.RandomState(sem); Q=np.array([np.stack([np.interp(np.linspace(0,1,40),np.linspace(0,1,len(r)),np.asarray(r)[:,k]) for k in range(3)],1) for r in rayos]); n=len(Q); m=(n-1)*sub+1; A=np.stack([suave(Q[:,j],sub)[:m] for j in range(40)],1).astype('f8'); m=len(A); x=np.linspace(0,n-1,m); fr=x-np.floor(x); h=np.sin(np.pi*fr); G=np.empty((nt,m,3))
    for i in range(m):
        t=np.linspace(t0,.985-borde*h[i]*(1+.35*math.sin(x[i]*5.1+sem)),nt); G[:,i]=np.stack([np.interp(t,np.linspace(0,1,40),A[i][:,k]) for k in range(3)],1)
    N=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1)); N/=np.linalg.norm(N,axis=2)[...,None]+1e-9; w=onda*h[None]*np.linspace(0,1,nt)[:,None]*np.sin(np.linspace(0,1,nt)[:,None]*7+x[None]*2.3+sem); G=G+N*w[...,None]; N=np.cross(np.gradient(G,axis=0),np.gradient(G,axis=1)); N/=np.linalg.norm(N,axis=2)[...,None]+1e-9
    U=np.stack([np.broadcast_to(x[None]/max(1,n-1),(nt,m)),np.broadcast_to(np.linspace(0,1,nt)[:,None],(nt,m))],-1); I=np.arange(nt*m).reshape(nt,m); q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4); return G.reshape(-1,3).astype('f4'),U.reshape(-1,2).astype('f4'),np.vstack([q[:,[0,1,2]],q[:,[0,2,3]]]),N.reshape(-1,3).astype('f4')
def piel_fina(S=(1024,512),sem=1,adentro=(.42,.16,.10),afuera=(.30,.22,.17),vena=(.13,.02,.02),rayas=6,roto=.35):
    """piel delgada a contraluz: venas que se ramifican hacia el borde, rasgada en la orilla. RGBA"""
    W,H=S; y,x=np.mgrid[0:H,0:W].astype('f4'); u,v=x/W*rayas,y/H; n=lambda a,b,s,o=4:ruido3(np.stack([u*a,v*b,np.full_like(u,s)],-1).reshape(-1,3),o).reshape(H,W)
    d=n(1.2,2.2,sem+1.)*.35; f=(u+d)%1; tr=np.abs(f-.5)*2; ve=np.clip(1-np.abs(n(1.6,3.0,sem+4.))*13,0,1)*.9; ve=np.maximum(ve,np.clip(1-np.abs(n(4.5,7,sem+9.))*9,0,1)*.55*np.clip(v*1.4,0,1)); ve2=np.clip(1-tr*9,0,1)*np.clip(1-v*1.1,0,1)
    k=np.clip(v*1.15+n(2,2,sem+2.)*.35,0,1)[...,None]; c=np.array(adentro)*(1-k)+np.array(afuera)*k; c=c*(1+.35*n(3,5,sem+6.))[...,None]; ve=np.maximum(ve,ve2*.8)[...,None]; c=c*(1-ve*.8)+np.array(vena)*ve*.8; ho=n(2.2,3.6,sem+20.)+.4*n(7,11,sem+21.); A=(ho<.62-roto*.62*np.clip(v*1.35-.3,0,1)); bo=1-.10*(1+n(9,.01,sem+30.)*1.8); A&=(v<bo); c=c*(1-.5*np.clip((ho-.40+roto*.3*v)*5,0,1))[...,None]; c=np.clip(c,1e-4,1); c=np.where(c<.0031308,c*12.92,1.055*c**(1/2.4)-.055); return np.dstack([np.clip(c,0,1)*255,A*255.]).astype('u1')

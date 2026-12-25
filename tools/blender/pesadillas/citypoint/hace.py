# escultura del escuadrón de City Point -> modelo de juego: malla liviana, un solo atlas, esqueleto, pesos y .glb como los pide tools/empaquetar-trajes.js
# uso: python3 rig/hace.py <ovillo|pliegue|tabique|recado> [m: solo malla y pesos, sin hornear]
import sys,os,json,struct,io,pickle,time; sys.path.insert(0,'/root/w'); sys.argv_=sys.argv; n_=sys.argv[1]; solo='m' in sys.argv[2:]; sys.argv=['x','ow','-']
from fin import *; import re; from PIL import Image,ImageDraw,ImageFilter
src=open('/root/w/CPf.py').read(); ns={}; exec(src[src.index('B=dict'):src.index('n=sys.argv')],ns); PAL=ns['Q']
V=lambda *a:np.array(a,'f8'); M20=20.
def seg(P,a,b): a,b=np.asarray(a,'f8'),np.asarray(b,'f8'); t=np.clip(((P-a)@(b-a))/max((b-a)@(b-a),1e-9),0,1); return np.linalg.norm(P-a-t[:,None]*(b-a),axis=1)
# ---------- criaturas: H {hueso:(padre,(x,y,z) en m, frente +y)}, PU puntas, partes [(escultura,tris,rect(x,y,lado) en px,paleta,duro(P en m)->(índice de hueso,radio m))]
W_,H_=3072,2048
CR={}
PERM=None   # familia de huesos permitida para la pieza que se está pesando
def solo_(D,L,c):
    if PERM is not None:
        for d,l in zip(D,L):
            if c['fam'](list(c['H'])[l])!=PERM: d+=99
    return np.array(D)
def nuevo(): return dict(H={},PU={},partes=[],ex=[])
def ovillo():
    c=nuevo(); H=c['H']; H.update(raiz=(None,(0,-.24,.62)),cuerpo=('raiz',(0,-.24,.62)),cad=('cuerpo',(0,-.38,.45)),pe=('cuerpo',(0,.02,.74)),cu=('pe',(0,.24,.66)),cu2=('cu',(0,.345,.64)),ca=('cu2',(0,.42,.655)))
    A={'R':((.246,.068,.684),(.40,.241,.412),(.43,.601,.155)),'L':((-.246,.068,.684),(-.41,.091,.392),(-.48,.351,.155))}; G={'R':((.13,-.365,.44),(.37,-.01,.18),(.32,-.56,.10)),'L':((-.13,-.365,.44),(-.37,-.01,.18),(-.32,-.56,.10))}
    for s in 'RL':
        a,b,d=A[s]; H['sh'+s]=('pe',a); H['el'+s]=('sh'+s,b); H['wr'+s]=('el'+s,d); m=(d[0]+(.01 if s=='R' else -.01),d[1]+.17,.075); H['xd'+s]=('wr'+s,m); c['PU']['wr'+s]=(d[0],d[1]+.3,.0)
        a,b,e=G[s]; H['th'+s]=('cad',a); H['kn'+s]=('th'+s,b); H['an'+s]=('kn'+s,e); c['PU']['an'+s]=(e[0],e[1]-.2,.0)
    H['bola']=('raiz',(0,0,.435)); H['xt0']=('ca',(.0,.36,.78)); H['xt0b']=('xt0',(0,.40,.62)); c['PU'].update(ca=(0,.58,.60),bola=(0,.3,.435)); N=list(H)
    def d1(P):
        r=[]; L=[]
        def ad(h,d): r.append(d); L.append(N.index(h))
        x,y,z=P.T; ad('pe',np.where(y>-.10,1.,9.)); ad('cuerpo',np.where((y<=-.10)&(y>-.36),1.,9.)); ad('cad',np.where(y<=-.36,1.,9.)); ad('cu',np.where((np.hypot(x,z-.64)<.13)&(y>.22),.9,9.))
        for s,q in(('R',1),('L',-1)):
            a,b,d=[np.array(H[k+s][1]) for k in('sh','el','wr')]; f=x*q>.16
            ad('sh'+s,np.where(f&(z<.66),seg(P,a+(b-a)*.35,b)/.17,9)); ad('el'+s,np.where(f&(y>a[1]-.05),seg(P,b,d)/.20,9)); g=(P-d)@une3(V(0,.95,-.3)); ad('wr'+s,np.where(f&(g>0),seg(P,d,d+V(0,.10,-.05))/.17,9)); ad('xd'+s,np.where(f&(g>.13),seg(P,d+V(0,.16,-.08),d+V(0,.36,-.12))/.26,9))
            a,b,e=[np.array(H[k+s][1]) for k in('th','kn','an')]; ad('th'+s,np.where((x*q>.13)&(z<.50)&(y<.12),seg(P,a+(b-a)*.35,b)/.15,9)); ad('kn'+s,np.where((x*q>.12)&(z<.27)&(y<.12),seg(P,b,e)/.14,9)); ad('an'+s,np.where((x*q>.12)&(y<e[1]-.02)&(z<.2),seg(P,e,e+V(0,-.2,-.06))/.14,9))
        r=solo_(r,L,c); k=r.argmin(0); return np.array(L)[k],np.where(np.isin(k,[0,1,2]),.16,.10)
    def d2(P): y=P[:,1]; return np.where(y<.33,N.index('cu'),np.where(y<.385,N.index('cu2'),N.index('ca'))),np.full(len(P),.05)
    c['partes']=[('ow_c',42000,(0,0,2048),'ow',d1),('ow_h',10000,(2048,0,1024),'ow_h',d2),('oc_c',13000,(2048,1024,960),'ow',lambda P:(np.full(len(P),N.index('bola')),np.full(len(P),.05)))]; c['mueve']={'oc_c':V(0,0,0)}
    c['piezas']={'ow_c':[('ow_m0',5200,'L'),('ow_m1',4600,'l'),('ow_m2',5200,'R'),('ow_m3',4600,'r')]}
    c['ex']=[('ow',{'luz':'pe','ojo':'ca','pelo':('xt0','xt0b')}),('oc',{'luz':'bola'})]; fam=lambda k:k[-1] if k[:2] in('sh','el','wr','xd') else k[-1].lower() if k[:2] in('th','kn','an') else ''
    c['fam']=fam; return c
def pliegue():
    c=nuevo(); H=c['H']; PV=np.array([(-5.2,.7),(4.0,1.9),(-4.6,4.3),(3.9,8.2),(-3.6,13.6),(3.2,19.8),(-2.2,26.2),(1.6,32.6),(1.2,38.6)])/20
    for i in range(8): H['d%d'%i]=('d%d'%(i-1) if i else None,(0,PV[i][0],PV[i][1]))
    H['ca']=('d7',(0,.06,1.915)); S=V(4.6,2.0,31.5)
    for s,q,L in(('R',1,[(13,4.2,27.9),(8.6,7.4,23.5),(14.2,10,19.9),(10.2,13.2,16.9)]),('L',-1,[(12.6,3.6,26.9),(8.8,6.2,21.9),(13.4,8,17.1),(10.4,10.4,12.5)])):
        P=[S]+[V(*l) for l in L]; P=[V(q*p[0],p[1],p[2])/20 for p in P]
        for i,p in enumerate(P): H['b%s%d'%(s,i)]=('d6' if i==0 else 'b%s%d'%(s,i-1),tuple(p))
        m=P[-1]; H['xd'+s]=('b%s4'%s,(m[0]+q*.015,m[1]+.08,m[2]-.075)); c['PU']['b%s4'%s]=(m[0]+q*.04,m[1]+.16,m[2]-.28)
    H['xha']=('ca',(0,.02,2.0)); H['xhb']=('xha',(0,-.05,1.55)); c['PU']['ca']=(0,.14,2.18); N=list(H)
    def d1(P):
        x=np.abs(P[:,0]); q=P.copy(); q[:,0]=0; D=[seg(q,(0,*PV[i]),(0,*PV[i+1]))/.10 for i in range(8)]; L=[N.index('d%d'%i) for i in range(8)]; dt=np.array(D); med=np.where(x<.215,0,1)
        for s,g in(('R',1),('L',-1)):
            pt=[np.array(H['b%s%d'%(s,i)][1]) for i in range(5)]; f=P[:,0]*g>.20; an=P[:,1]>.10+.25*np.clip(1.5-P[:,2],0,1)
            for i in range(4): D.append(np.where(f&an&(P[:,2]<1.60),seg(P,pt[i]+(pt[i+1]-pt[i])*(.35 if i==0 else 0),pt[i+1])/.13,9)); L.append(N.index('b%s%d'%(s,i)))
            u=une3(V(g*.25,.62,-.55)); h=(P-pt[4])@u; D.append(np.where(f&(h>-.01),seg(P,pt[4],pt[4]+u*.09)/.13,9)); L.append(N.index('b%s4'%s)); D.append(np.where(f&(h>.10),seg(P,pt[4]+u*.12,pt[4]+V(g*.06,.12,-.30))/.22,9)); L.append(N.index('xd'+s))
        k=solo_(D,L,c).argmin(0); return np.array(L)[k],np.where(k<8,.045,.05)
    def d2(P): return np.where(P[:,2]<1.90,N.index('d7'),N.index('ca')),np.full(len(P),.05)
    c['partes']=[('pl_c',40000,(0,0,2048),'pl',d1),('pl_h',11000,(2048,0,1024),'pl_h',d2)]; c['piezas']={'pl_c':[('pl_m0',5000,'L'),('pl_m1',5000,'R')]}; c['ex']=[('pl',{'luz':'d6','pelo':('xha','xhb')})]; fam=lambda k:k[1] if k[0]=='b' else k[-1] if k[:2]=='xd' else ''; c['fam']=fam; return c
def tabique():
    c=nuevo(); H=c['H']; H.update(ba=(None,(0,0,.05)),me=('ba',(0,.02,.85)),al=('me',(0,.03,1.45)),ca=('al',(.02,.37,1.56)),xtA=('ba',(-.55,.0,.32)),xtB=('ba',(.55,.0,.32)))
    A={'R':((.73,.29,.775),(.59,.44,1.45)),'L':((-.73,.29,.65),(-.66,.44,1.25))}; N0=lambda: list(H)
    for s,g in(('R',1),('L',-1)): a,b=A[s]; H['el'+s]=('me',a); H['wr'+s]=('el'+s,b); H['xd'+s]=('wr'+s,(b[0],b[1]+.01,b[2]+.18)); H['pi'+s]=('ba',(g*.48,.10 if g>0 else -.09,.17)); c['PU']['wr'+s]=(b[0],b[1],b[2]+.4); c['PU']['pi'+s]=(g*.5,.45,0)
    c['PU'].update(ca=(.03,.62,1.4),al=(0,.05,2.2)); N=list(H)
    def d1(P):
        x,y,z=P.T; D=[np.where(z<.5,1,9.),np.where((z>=.5)&(z<1.3),1,9.),np.where(z>=1.3,1,9.),np.where((np.hypot(x-.02,z-1.56)<.20)&(y>.33),.8,9)]; L=[N.index(k) for k in('ba','me','al','ca')]
        for s,g in(('R',1),('L',-1)):
            a,b=map(np.array,A[s]); sh=np.array((g*.88,.13,1.775)); f=(x*g>.38)&(y>.27); u_=np.where(x*g>.38,seg(P,sh+(a-sh)*.05,a-(a-sh)*.08)/.175,9); D.append(np.where(z>=1.3,u_,9)); L.append(N.index('al')); D.append(np.where(z<1.3,u_,9)); L.append(N.index('me')); D.append(np.where(f&(z>a[2]-.13),seg(P,a+(b-a)*.12,b)/np.interp(z,[a[2],b[2]],[.17,.12]),9)); L.append(N.index('el'+s)); D.append(np.where(f&(z>b[2]-.02),seg(P,b,b+V(0,0,.12))/.16,9)); L.append(N.index('wr'+s)); D.append(np.where(f&(z>b[2]+.17),seg(P,b+V(0,0,.18),b+V(0,0,.4))/.25,9)); L.append(N.index('xd'+s))
            q=np.array(H['pi'+s][1]); D.append(np.where((x*g>.15)&(z<.16)&(y>.18),.7,9)); L.append(N.index('pi'+s))
        k=solo_(D,L,c).argmin(0); return np.array(L)[k],np.where(k<3,.35,np.where(k==3,.10,np.where(np.isin(np.array(L)[k],[1,2]),.12,.07)))
    def d2(P): x,y,z=P.T; return np.where(y>.36+.0*z,N.index('ca'),np.where(z>1.3,N.index('al'),N.index('me'))),np.where(y>.45,.05,.12)
    c['partes']=[('ta_c',44000,(0,0,2048),'ta',d1),('ta_h',12000,(2048,0,1024),'ta_h',d2)]; c['piezas']={'ta_c':[('ta_m0',9000,'*')]}; c['ex']=[('ta',{'luz':'me','ojo':'ca'})]; fam=lambda k:k[-1] if k[:2] in('el','wr','xd') else ''; c['fam']=fam; return c
def recado():
    c=nuevo(); H=c['H']; H['raiz']=(None,(0,0,.0)); c['PU']['raiz']=(0,.2,0)
    for i in range(4): p='%d'%i; H['b'+p]=('raiz',(0,-.02,.02)); H['c'+p]=('b'+p,(0,-.02,.075)); H['f'+p]=('b'+p,(0,.10,.03)); H['l'+p]=('b'+p,(-.09,.02,.03)); H['r'+p]=('b'+p,(.09,.02,.03)); H['t'+p]=('b'+p,(0,-.14,.03)); H['u'+p]=('t'+p,(0,-.27,.02))
    N=list(H)
    def mk(i):
        ex=pickle.load(open(f'/root/w/re{i}_x.pkl','rb')); oj=[np.array(d[0])/20 for t,d in ex if t=='ojo']; o=(oj[0]+oj[1])/2; p='%d'%i
        def d(P):
            x,y,z=P.T; r=np.hypot(x,y); an=np.arctan2(x,y+.02); k=np.where(z>.062+0*x,0,np.where(y<-.22,2,np.where(y<-.10,1,np.where(r<.09,3,np.where(np.abs(an)<.8,4,np.where(x>0,5,6)))))); return np.array([N.index(q+p) for q in('c','t','u','b','f','r','l')])[k],np.full(len(P),.05)
        return d
    # cuatro en un atlas de 2048
    global W_; W_=2048; c['partes']=[(f're{i}_c',7600,((i%2)*1024,(i//2)*1024,960),'re',mk(i)) for i in range(4)]; c['ex']=[(f're{i}',{'luz':'c%d'%i,'ojo':'c%d'%i,'pelo':('c%d'%i,'t%d'%i)}) for i in range(4)]; return c
c=globals()[n_](); H=c['H']; N=list(H); sal='/root/w/rig'
# ---------- malla y pesos
def pesa(P,F,duro,b0=None):
    b,r=duro(P/M20); b=b if b0 is None else b0; D=np.zeros((len(P),len(N))); D[np.arange(len(P)),b]=1; us=np.unique(b); W=np.zeros_like(D); W[:,us]=pesos(P,F,D[:,us],r*M20); return W/np.maximum(W.sum(1,keepdims=True),1e-9)
col=np.zeros((H_,W_,3),'u1'); nor=np.full((H_,W_,3),(128,128,255),'u1'); mat=np.full((H_,W_,3),(0,180,0),'u1'); L=[]; TX=lambda uv,r:(uv*r[2]+[r[0],r[1]])/[W_,H_]
for nom,tri,rect,pal,duro in c['partes']:
    pz=[(nom,tri-sum(q[1] for q in c['piezas'].get(nom,[])) if 'piezas' in c else tri,'')]+(c['piezas'].get(nom,[]) if 'piezas' in c else []); cache=f'{sal}/{nom}_{tri}_{rect[2]}.npz'
    if os.path.exists(cache): z=np.load(cache); v,f,m,i,uv=[z[k] for k in('v','f','m','i','uv')]; lab=z['lab'] if 'lab' in z.files else duro(v/M20)[0]; cf=z['cf'] if 'cf' in z.files else np.zeros(len(f),int)
    else: # cada pieza es una malla cerrada propia; comparten atlas
        V_=[];G=[];B_=[];CF=[];o=0
        for q,t,fa in pz:
            a=alta(q); v,f=baja(a,t)
            for lado in((-1,1) if fa=='*' else (0,)):
                if lado: k=v[f].mean(1)[:,0]*lado>0; us,g=np.unique(f[k],return_inverse=True); v1,f1=v[us],g.reshape(-1,3); PERM='R' if lado>0 else 'L'
                else: v1,f1=v,f; PERM=fa if len(pz)>1 else None
                lb,_=duro(v1/M20); V_.append(v1); G.append(f1+o); B_.append(lb); CF.append(np.full(len(f1),pz.index((q,t,fa)))); o+=len(v1)
        PERM=None; v,f,lab,cf=np.concatenate(V_).astype('f4'),np.concatenate(G).astype('u4'),np.concatenate(B_),np.concatenate(CF); m,i,uv=abre(v,f,rect[2]); np.savez(cache,v=v,f=f,m=m,i=i,uv=uv,lab=lab,cf=cf)
    print(nom,len(f),'tri',len(m),'vért',flush=True); W=pesa(v,f,duro,lab); Nn=normales(v,f); L.append([nom,v,f,m,i,uv,Nn,W,rect])
    if not solo:
        q=PAL[pal[:2]]; pp=q[0]; pp=(pp if n_=='tabique' else dict(pp,f=1.5) if n_=='pliegue' else dict(pp,f=2.2,npolvo=.2,nchorro=.6)) if pal.endswith('_h') else pp; bk=f'{sal}/b_{nom}_{tri}_{rect[2]}.npz'
        if os.path.exists(bk): z=np.load(bk); a,b,o=z['a'],z['b'],z['o']
        else:
            a=b=o=None; S=rect[2]
            for n,(q_,_,_) in enumerate(pz): # se hornea cada pieza contra su propia escultura
                ii=i[cf==n]; r=hornea(alta(q_),v[m],ii,uv,Nn[m],S,.010 if pal.endswith('_h') else q[3],1,hacepiel(pp),tajo=2)
                if a is None: a,b,o=r
                else:
                    im=Image.new('L',(S,S)); dr=ImageDraw.Draw(im); [dr.polygon([tuple(x) for x in t],fill=255,outline=255) for t in (uv[ii]*S).tolist()]; k=np.asarray(im.filter(ImageFilter.MaxFilter(5)))>0
                    for A_,B_ in zip((a,b,o),r): A_[k]=B_[k]
            np.savez(bk,a=a,b=b,o=o)
        x,y,s=rect; ao=o[...,0:1].astype('f4')/255; col[y:y+s,x:x+s]=np.clip(a*(.72+.28*ao),0,255).astype('u1'); nor[y:y+s,x:x+s]=b; hu=o[...,2]; mat[y:y+s,x:x+s]=np.stack([np.zeros_like(hu),o[...,1],np.where(hu>150,57,0).astype('u1')],-1)
# costura del cuello: los pesos del borde de una parte se igualan a los de la otra
if n_!='recado':
    a,b=L[0],L[1]; ka,kb=cKDTree(a[1]),cKDTree(b[1]); Wa,Wb=a[7].copy(),b[7].copy()
    for X,K,Wo,Wm in((a,kb,Wb,Wa),(b,ka,Wa,Wb)): d,j=K.query(X[1],k=6); w=1/(d+.05); w/=w.sum(1,keepdims=True); t=np.clip(1.4-d[:,0]/.9,0,1)[:,None]*.5; X[7]=Wm*(1-t)+(Wo[j]*w[...,None]).sum(1)*t
    if n_=='pliegue' : pass
P=[];Nr=[];U=[];F=[];WT=[];o=0
def suma(v,n,uv,f,w,gira=True):
    global o; gn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); al=((gn*n[f].sum(1)).sum(1)<0)&gira; f=np.asarray(f).copy(); f[al]=f[al][:,::-1]; P.append(v/M20); Nr.append(n); U.append(uv); F.append(f+o); WT.append(w); o+=len(v)
for nom,v,f,m,i,uv,Nn,W,rect in L: suma(v[m],Nn[m],TX(uv,rect),i.astype('i8'),W[m])
# ---------- extras: luz, ojos y pelo, con su parche de color
px=[W_-64 if W_>2048 else 960,H_-60 if W_>2048 else 0]; hueco=[(W_-62,H_-1022+k*64) for k in range(15)] if W_>2048 else [(1024+960+2,k*64) for k in range(15)]+[(962,k*64) for k in range(15)]
def parche(fn):
    x,y=hueco.pop(0); s=60; g=(np.arange(s)+.5)/s*2-1; a,b=np.meshgrid(g,g); C,e,r=fn(a,b); col[y:y+s,x:x+s]=np.clip(np.where(C<.0031308,C*12.92,1.055*np.maximum(C,1e-5)**(1/2.4)-.055)*255,0,255); mat[y:y+s,x:x+s]=np.stack([np.broadcast_to(e*255,a.shape),np.broadcast_to(r*255,a.shape),0*a],-1); return x,y,s
def disco(v,c,e):   # proyección plana mirando desde e
    q=une3(v-c); e=une3(np.asarray(e,'f8')); s=une3(np.cross(e,[0,0,1.])+1e-6); t=np.cross(s,e); return np.stack([q@s,q@t],1),s,t,e
hb=lambda h,n:np.eye(len(N))[np.full(n,N.index(h))]
for pk,uso in c['ex']:
    for t,d in pickle.load(open(f'/root/w/{pk}_x.pkl','rb')):
        if t=='luz':
            v,f,cc=[np.asarray(x) for x in d]; ce=v.mean(0); mir=(0,-1,.1) if pk=='ta' else (0,1,.05) if pk!='pl' else (0,1,.0); uv,s,tt,e=disco(v,ce,mir); kd=cKDTree(une3(v-ce)); fr=une3(v-ce)@e>-.2; r0=.93
            def fn(a,b): r=np.minimum(np.hypot(a,b),.999)/r0; k=np.minimum(1,.999/np.maximum(r,1e-6)); x,y=a/r0*k,-b/r0*k; z=np.sqrt(np.maximum(0,1-x*x-y*y)); D=x[...,None]*s+y[...,None]*tt+z[...,None]*e; return cc[kd.query(D)[1]],1.,.4
            x,y,s_=parche(fn); v2,f2=(fs.simplify(v.astype('f4'),f.astype('i4'),target_count=700 if pk[:2]!='re' else 160)); uv2=disco(v2,ce,mir)[0]*r0; suma(v2,normales(v2,f2),np.stack([x+(uv2[:,0]+1)/2*s_,y+(1-uv2[:,1])/2*s_],1)/[W_,H_],f2.astype('i8'),hb(uso['luz'],len(v2)))
        if t=='ojo':
            p,r,m_=d; p=np.asarray(p,'f8'); e=une3(np.asarray(m_)-p); v,f=comun.ico(2 if pk[:2]!='re' else 1); uv=disco(v,V(0,0,0),e)[0]*.93
            def fn(a,b): c2=np.sqrt(np.maximum(0,1-np.minimum(1,(a*a+b*b)/.93**2)))[...,None]; ma=np.sin(a*37)*np.sin(b*29)*.06; return np.where(c2>.975,(.012,.01,.01),np.where(c2>.90,(.15,.16,.15)+ma[...,None],np.array((.60,.52,.45))*(.55+.45*c2))),0.,.16
            x,y,s_=parche(fn); suma(v*r+p,v,np.stack([x+(uv[:,0]+1)/2*s_,y+(1-uv[:,1])/2*s_],1)/[W_,H_],f.astype('i8'),hb(uso['ojo'],len(v)))
        if t=='pelo':
            v,uv,f,nn,_=[np.asarray(x) for x in d]; x,y,s_=parche(lambda a,b:(np.array((.018,.0155,.0145))*(1+.5*np.sin(a*24))[...,None],0.,.42)); h1,h2=uso['pelo']; rn=np.random.RandomState(3)
            # cada cinta de tarjetas se vuelve varias mechas finas y opacas que terminan en punta
            br=np.r_[0,np.where(np.diff(uv[0::2,1])<-.3)[0]+1,len(v)//2]; cu=[(v[0::2][a:b],v[1::2][a:b]) for a,b in zip(br[:-1],br[1:])]; cada=dict(ow=2,pl=3,re=1)[pk[:2]] if pk[:2]!='re' else 1; paso=max(1,len(cu)//(110 if pk[:2]!='re' else 36)); nm=3 if pk[:2]!='re' else 2; print('pelo',pk,len(cu),'cintas, paso',paso)
            for A_,B_ in cu[::paso]:
                n=len(A_); 
                if n<4: continue
                j=np.unique(np.linspace(0,n-1,9 if pk[:2]!='re' else 8).astype(int)); A2,B2=A_[j].astype('f8'),B_[j].astype('f8'); k=len(j); an=np.linalg.norm(B2-A2,axis=1).max()
                for q in range(nm):
                    f0=rn.uniform(.05,.95); f1=np.clip(f0+rn.uniform(-.25,.25),0,1); g=np.linspace(f0,f1,k)[:,None]; ce=A2*(1-g)+B2*g; T=une3(np.gradient(ce,axis=0)); s=une3(B2-A2+1e-6); nn_=une3(np.cross(T,s)); w=an*rn.uniform(.10,.17)*np.interp(np.linspace(0,1,k),[0,.15,.7,1],[.8,1,.7,.04])[:,None]
                    vv=np.concatenate([ce-s*w,ce+s*w,ce+nn_*w*.7]); NN=une3(np.concatenate([-s-nn_*.3,s-nn_*.3,nn_])); ff=[]
                    for a_ in range(k-1):
                        for r1,r2 in((0,1),(1,2),(2,0)): ff+=[(r1*k+a_,r2*k+a_,r2*k+a_+1),(r1*k+a_,r2*k+a_+1,r1*k+a_+1)]
                    t_=np.tile(np.linspace(0,1,k),3)
                    if pk=='pl': # cae pegado al cuerpo: sigue a la hoja que tiene detrás
                        zz=vv[:,2]/M20; w_=np.clip((t_-.15)*1.3,0,1); WW=hb(h1,len(vv))*(1-w_)[:,None]+hb(h2,len(vv))*w_[:,None]
                    else: w_=np.clip((t_-.2)*1.25,0,1); WW=hb(h1,len(vv))*(1-w_)[:,None]+hb(h2,len(vv))*w_[:,None]
                    suma(vv,NN,np.stack([np.full(len(vv),x+20+rn.uniform(0,20)),y+8+t_*44],1)/[W_,H_],np.array(ff),WW)
P=np.concatenate(P); Nr=une3(np.concatenate(Nr)); U=np.concatenate(U); F=np.concatenate(F); WT=np.concatenate(WT); J=np.argsort(-WT,1)[:,:4]; Q=np.take_along_axis(WT,J,1); Q[Q<.02]=0; Q/=Q.sum(1,keepdims=True); q8=np.round(Q*255).astype('i8'); q8[np.arange(len(q8)),0]+=255-q8.sum(1); J[q8==0]=0
print(n_,'total',len(F),'tri',len(P),'vért',len(N),'huesos'); np.savez(f'{sal}/{n_}.npz',P=P,N=Nr,U=U,F=F,J=J,Q=q8/255.,h=np.array(N),pa=np.array([N.index(H[k][0]) if H[k][0] else -1 for k in N]),hp=np.array([H[k][1] for k in N]),C=col[::4,::4])
if solo: sys.exit()
# ---------- .glb
j=lambda p:[round(float(p[0]),4),round(float(p[2]),4),round(float(-p[1]),4)]
b=bytearray(); BV=[]; AC=[]
def vis(d):
    while len(b)%4: b.append(0)
    BV.append(dict(buffer=0,byteOffset=len(b),byteLength=len(d))); b.extend(d); return len(BV)-1
CT={'u1':5121,'i1':5120,'u2':5123,'u4':5125,'f4':5126}
def acc(A,t,norm=False,**k): A=np.ascontiguousarray(A); AC.append(dict(bufferView=vis(A.tobytes()),componentType=CT[A.dtype.str[1:]],count=len(A),type=t,**({'normalized':True} if norm else {}),**k)); return len(AC)-1
g=aY(P); mi,ma=g.min(0),g.max(0); y8=np.clip(np.round(U*65535),0,65535).astype('u2'); cv=col[np.clip((U[:,1]*H_).astype(int),0,H_-1),np.clip((U[:,0]*W_).astype(int),0,W_-1)].astype('f4')/255; cv=np.where(cv<.04045,cv/12.92,((cv+.055)/1.055)**2.4)
at=dict(POSITION=acc(np.round((g-mi)/(ma-mi)*65535).astype('u2'),'VEC3',True,min=[float(x) for x in mi],max=[float(x) for x in ma]),NORMAL=acc(np.round(aY(Nr)*127).astype('i1'),'VEC3',True),TEXCOORD_0=acc(y8,'VEC2',True),COLOR_0=acc(np.c_[np.round(cv*255),np.full(len(cv),255)].astype('u1'),'VEC4',True),JOINTS_0=acc(J.astype('u1'),'VEC4'),WEIGHTS_0=acc(q8.astype('u1'),'VEC4',True))
ix=acc(F.astype('u4').ravel(),'SCALAR'); im=[]
for I,fm,ca in((col,'webp',93),(nor,'png',0),(mat,'png',0)):
    s=io.BytesIO(); Image.fromarray(I).save(s,'WEBP' if fm=='webp' else 'WEBP',quality=ca or 95,method=4); im.append(dict(bufferView=vis(s.getvalue()),mimeType='image/webp'))
nd=[dict(name='personaje',mesh=0,skin=0)]; hp=[aY(np.array(H[k][1])) for k in N]
for k in N: pa=H[k][0]; nd.append(dict(name=k,translation=[float(x) for x in aY(np.array(H[k][1]))-(aY(np.array(H[pa][1])) if pa else 0)],children=[N.index(q)+1 for q in N if H[q][0]==k])); 
for q in nd: 
    if q.get('children')==[]: q.pop('children')
IB=np.tile(np.eye(4,dtype='f4'),(len(N),1,1)); IB[:,3,:3]=-np.array(hp)
ex=dict(ax=.2,cuelgan=[],hu={k:[H[k][0],*j(H[k][1])] for k in N},pu={k:j(p) for k,p in c['PU'].items()})
G=dict(asset=dict(version='2.0',generator='Metrorunners, escuadrón de City Point'),scene=0,scenes=[dict(nodes=[0,1])],nodes=nd,skins=[dict(joints=list(range(1,len(N)+1)),inverseBindMatrices=acc(IB.reshape(-1,16),'MAT4'),skeleton=1)],meshes=[dict(name='personaje',extras=ex,primitives=[dict(attributes=at,indices=ix,material=0)])],accessors=AC,bufferViews=BV,images=im,textures=[dict(source=k) for k in range(3)],materials=[dict(name='horneado',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=2)),normalTexture=dict(index=1))])
while len(b)%4: b.append(0)
G['buffers']=[dict(byteLength=len(b))]; d=json.dumps(G,separators=(',',':')).encode(); d+=b' '*(-len(d)%4); r=f'{sal}/t_p_{n_}.glb'; open(r,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(d)+len(b))+struct.pack('<I4s',len(d),b'JSON')+d+struct.pack('<I4s',len(b),b'BIN\0')+b); print(r,round(os.path.getsize(r)/1e6,2),'MB'); Image.fromarray(col).resize((W_//3,H_//3)).save(f'/tmp/at_{n_}.jpg')

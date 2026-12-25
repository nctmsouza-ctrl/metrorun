# piernas y brazos con anatomía humana (MakeHuman, CC0) y músculos separados como en una lámina: se estiran a lo largo y engordan por separado, y guardan sus pesos para animar
from bes import *
FU=aBl(blanco(('caucasian-male-old',.6),('universal-male-young-maxmuscle-averageweight',1)))   # forzudo
SE=aBl(blanco(('caucasian-male-old',.75),('universal-male-old-maxmuscle-minweight',1)))        # seco
GR_={'T':dict(raiz=('pelvis.R','pelvis.L','root','spine05','spine04','spine03'),uno=('upperleg01.R','upperleg02.R'),dos=('lowerleg01.R','lowerleg02.R'),fin=('foot.R',),j=('r-upper-leg','r-knee','r-ankle')),
     'D':dict(raiz=('clavicle.R','spine02','spine01','breast.R','neck01','spine03'),uno=('shoulder01.R','upperarm01.R','upperarm02.R'),dos=('lowerarm01.R','lowerarm02.R'),fin=('wrist.R',),j=('r-shoulder','r-elbow','r-hand'))}
# músculos: camino en (parte del largo, grados alrededor: 0 adelante, 90 afuera, 180 atrás, -90 adentro) y medio ancho en grados; al final, cuánto sobresale
MUS={'T1':[([(-.10,6,8),(.10,5,17),(.38,5,25),(.72,2,17),(.94,0,7)],1),([(.0,74,14),(.18,66,26),(.45,54,31),(.78,40,22),(.95,22,8)],1),([(.28,-34,8),(.55,-36,20),(.78,-38,27),(.95,-28,12)],1.1),
  ([(-.12,48,7),(.08,24,9),(.30,-22,9),(.55,-62,9),(.80,-88,8),(1.08,-92,6)],.8),([(-.04,-52,20),(.22,-66,26),(.50,-80,18),(.70,-90,8)],.8),([(.02,-105,22),(.3,-118,22),(.62,-128,12)],.75),
  ([(.0,166,14),(.25,156,22),(.55,142,25),(.82,126,12),(1.06,116,6)],1.05),([(.0,196,14),(.25,202,22),(.55,212,23),(.82,232,9),(1.08,246,5)],1.05),([(-.12,98,12),(.25,100,11),(.6,98,9),(1.0,84,8)],.45),
  ([(-.46,200,30),(-.30,186,48),(-.12,164,48),(.06,132,28),(.20,112,12)],1.35),([(-.50,112,34),(-.32,104,40),(-.12,96,22),(-.02,94,8)],1.0),([(-.36,60,18),(-.18,66,20),(.0,80,10)],.8)],
 'T2':[([(.02,30,12),(.18,28,21),(.42,20,19),(.72,2,9),(1.0,-22,6)],1),([(.02,-2,8),(.3,-6,9),(.7,-14,9),(.98,-24,9)],.5),([(.04,74,12),(.25,76,17),(.55,84,14),(.85,108,8),(1.0,124,6)],.85),([(.05,52,7),(.35,48,10),(.7,34,7),(1.0,14,5)],.7),
  ([(-.10,140,10),(.08,142,24),(.26,146,30),(.42,154,20),(.50,164,8)],1.35),([(-.10,222,10),(.08,220,26),(.28,216,33),(.46,206,22),(.55,192,8)],1.4),([(.22,112,10),(.45,122,19),(.66,146,15),(.8,170,8)],.8),([(.30,-116,10),(.52,-126,19),(.7,-150,13),(.82,-174,8)],.8),([(.48,180,11),(.66,180,9),(.85,180,8),(1.02,180,9)],1.0)],
 'D1':[([(-.28,18,16),(-.08,30,26),(.18,48,22),(.40,66,8)],1.2),([(-.30,84,18),(-.06,84,30),(.22,82,24),(.48,80,7)],1.3),([(-.28,150,18),(-.08,136,28),(.18,114,22),(.42,92,8)],1.2),
  ([(.06,16,10),(.32,16,22),(.60,12,24),(.82,6,12),(1.0,2,6)],1.25),([(.06,-24,10),(.32,-20,20),(.60,-16,20),(.82,-8,10),(1.0,-4,5)],1.2),([(.44,58,8),(.66,46,16),(.86,32,12),(1.0,22,6)],.9),([(.40,-60,8),(.66,-52,14),(.90,-34,9)],.8),
  ([(.10,130,10),(.34,130,24),(.58,142,23),(.78,166,9)],1.25),([(.0,214,14),(.30,214,28),(.58,206,24),(.80,190,9)],1.25),([(.55,180,8),(.72,180,13),(.90,180,12),(1.02,180,10)],.6),([(.5,-112,10),(.72,-120,16),(.9,-140,8)],.9),
  ([(-.35,-46,26),(-.12,-34,20),(.12,-14,9),(.22,4,6)],1.1),([(-.35,-128,26),(-.1,-112,20),(.12,-74,9)],1.0)],
 'D2':[([(-.16,58,9),(.04,56,17),(.24,48,18),(.50,40,9),(.95,34,5)],1.15),([(-.03,96,10),(.14,92,17),(.36,86,14),(.62,82,7),(.98,80,6)],1.1),([(-.02,126,9),(.18,122,17),(.40,122,15),(.68,126,8),(1.0,132,7)],1.1),([(-.02,154,8),(.2,152,13),(.45,154,11),(.98,164,6)],.95),([(-.03,180,9),(.3,178,7),(.7,176,7),(1.0,180,9)],.45),
  ([(-.03,-26,9),(.18,-22,16),(.40,-16,14),(.66,-10,6),(1.0,-6,5)],1.1),([(-.03,-54,9),(.2,-50,17),(.44,-42,14),(.70,-34,6),(1.0,-28,5)],1.1),([(-.03,-86,10),(.2,-86,19),(.46,-80,15),(.74,-70,8),(1.0,-62,6)],1.1),([(.0,-126,12),(.22,-126,20),(.5,-122,15),(.8,-112,8)],1.0),([(.25,14,8),(.5,14,11),(.8,12,7)],.7)]}
def pesos_h(t,n):
    g=GR_[t]; W=np.zeros((n,4))
    for c,k in enumerate(('raiz','uno','dos','fin')):
        for h in g[k]:
            for i,w in WJ.get(h,[]): W[i,c]+=w
    if t=='D':
        for i,w in WJ['shoulder01.R']: W[i,1]-=w*.55; W[i,0]+=w*.55
    return W
def ejes(u,f):
    u=u/np.linalg.norm(u); f=f-u*(f@u); f/=np.linalg.norm(f); return np.stack([u,f,np.cross(f,u)])     # largo, adelante, afuera (lado derecho)
def densa_m(P,F,niv):
    """malla fina con sus caras"""
    u,i=np.unique(F,return_inverse=True); F=i.reshape(-1,4); me=bpy.data.meshes.new('t'); me.from_pydata(P[u].tolist(),[],[list(dict.fromkeys(f)) for f in F.tolist()]); o=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(o)
    m=o.modifiers.new('s','SUBSURF'); m.levels=niv; m.render_levels=niv; bpy.context.view_layer.update(); q=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); q.calc_loop_triangles()
    n=len(q.vertices); A=np.empty(n*3,'f4'); q.vertices.foreach_get('co',A); T=np.empty(len(q.loop_triangles)*3,'i4'); q.loop_triangles.foreach_get('vertices',T); bpy.data.objects.remove(o); bpy.data.meshes.remove(q); bpy.data.meshes.remove(me); return A.reshape(-1,3).astype('f8'),T.reshape(-1,3),u
def normales(P,T):
    n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); N=np.stack([sum(np.bincount(T[:,k],n[:,c],len(P)) for k in range(3)) for c in range(3)],1); return N/(np.linalg.norm(N,axis=1)[:,None]+1e-12)
def musculos(L,t,th,l,r,sem,fino=1.):
    """relieve de una tira de músculos sobre la superficie: (alto 0..1, surco 0..1, hebra -1..1). l: largo del hueso, r: grosor"""
    h1=np.zeros(len(t)); h2=np.zeros(len(t)); fb=np.zeros(len(t)); rn=np.random.RandomState(abs(int(sem)))
    for L_,am in L:
        q=suave([(a*l,b,c) for a,b,c in L_],5).astype('f8'); m=np.full(len(t),9.); s_=np.zeros(len(t)); al=np.zeros(len(t)); s0=np.r_[0,np.cumsum(np.hypot(np.diff(q[:,0]),np.diff(q[:,1])*r*math.pi/180))]
        for a,b,sa,sb in zip(q[:-1],q[1:],s0[:-1],s0[1:]):
            dy=(th-a[1]+180)%360-180; X=t*l-a[0]; Y=dy*math.pi/180*r; vx,vy=b[0]-a[0],(b[1]-a[1])*math.pi/180*r; e=vx*vx+vy*vy+1e-9; f=np.clip((X*vx+Y*vy)/e,0,1); dx_,dy_=X-f*vx,Y-f*vy; w=(a[2]+(b[2]-a[2])*f)*math.pi/180*r; d=np.hypot(dx_,dy_)/w; z=d<m; m[z]=d[z]; s_[z]=(np.sign(dx_*vy-dy_*vx)*np.hypot(dx_,dy_))[z]; al[z]=(sa+(sb-sa)*f)[z]
        h=am*np.clip(1-m*m,0,1)**.62; z=h>h1; h2=np.where(z,h1,np.maximum(h2,h)); ph=rn.uniform(0,6); fb=np.where(z,np.sin(s_*46*fino+np.sin(al*2.3+ph)*1.1+ph)+.6*np.sin(s_*83*fino+al*1.1+ph*2),fb); h1=np.maximum(h1,h)
    return h1,np.clip(1-(h1-h2)/.30,0,1)*(h1<1.2),fb
def miembro_real(V,t,ho,co,mu,frente,raiz,g,re=.17,su=.10,he=.012,niv=3,corta=None,punta=1.,sem=0,fina=.25):
    """V: cuerpo humano · t: 'T' pierna, 'D' brazo · frente: hacia dónde mira la rodilla / el bíceps · raiz: 3x3 (filas: derecha, frente, arriba) del tronco en la bestia · g: (tronco,muslo,pantorrilla) m por unidad humana a lo grueso
       re, su, he: cuánto sobresale cada músculo, cuán hondo el surco y la hebra. corta: [(punto humano, normal)] que se conserva. Devuelve puntos, normales, pesos (n,4) y planos, lado derecho"""
    g0,g1,g2=g; h,k_,a=[V[np.unique(mh.Q4[mh.G=='joint-'+k])].mean(0) for k in GR_[t]['j']]; W=pesos_h(t,len(V)); s=W.sum(1); ok=s>.55; W=W/np.maximum(s,1e-6)[:,None]
    ho,co,mu=[np.asarray(x,'f8') for x in(ho,co,mu)]; fr=np.asarray(frente,'f8'); u1,u2=k_-h,a-k_; l1,l2=np.linalg.norm(u1),np.linalg.norm(u2)
    fh=np.array((0,1.,0)) if t=='T' else np.array((-.25,.85,.45)); A1,A2=ejes(u1,fh),ejes(u2,fh)
    c=np.ones(len(V),bool)
    for p,n in corta or []: c&=(((V-np.asarray(p))@np.asarray(n))>0)|(W[:,0]<.35)
    q=((V-k_)@A2[0])/l2; c&=~((q>punta+.08)&(W[:,1:].sum(1)>.5)); F=CARAS[(ok&c)[CARAS].all(1)]; P,T,u=densa_m(V,F,niv); D,i=cKDTree(V[u]).query(P,k=5,workers=4); w=1/(D+2e-3)**2; w/=w.sum(1)[:,None]; Wd=(W[u][i]*w[:,:,None]).sum(1); N=normales(P,T)
    # relieve en el cuerpo humano, antes de estirar
    H=np.zeros(len(P)); x2=np.clip((((P-k_)@A2[0])/l2+.10)/.16,0,1); x2=x2*x2*(3-2*x2)
    for sg,o,A,l,p in(('1',h,A1,l1,1-x2),('2',k_,A2,l2,x2)):
        R_=P-o; tt=(R_@A[0])/l; yy,xx=R_@A[1],R_@A[2]; r=np.median(np.hypot(yy,xx)[(tt>.2)&(tt<.7)]); h1,sr,fb=musculos(MUS[t+sg],tt,np.degrees(np.arctan2(xx,yy)),l,r,sem,.55/r); H+=p*r*(re*h1-su*sr+he*fb*np.clip(h1*2,0,1))*2
    # el relieve se alisa sobre la malla: sin dientes de sierra en los surcos
    e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); e=np.vstack([e,e[:,::-1]]); gr=np.bincount(e[:,0],minlength=len(P))+1e-9
    for _ in range(3*4**(niv-3)): H=.5*H+.5*np.bincount(e[:,0],H[e[:,1]],len(P))/gr
    m=np.clip((((P-h)@A1[0])/l1+.62)/.25,0,1) if t=='T' else np.clip((((P-h)@A1[0])/l1+.55)/.3,0,1); P=P+N*(H*m)[:,None]
    B1=ejes(co-ho,fr); d=mu-co; hh=B1[2]; f2=np.cross(d/np.linalg.norm(d),hh); f2=-f2 if (f2@fr)*(1 if t=='D' else 1)<0 and abs(f2@fr)>.2*np.linalg.norm(f2) else f2; f2=B1[1]-(d/np.linalg.norm(d))*(B1[1]@d/np.linalg.norm(d)) if np.linalg.norm(np.cross(B1[1],d))>.35*np.linalg.norm(d) else f2; B2=ejes(d,f2); L1,L2=np.linalg.norm(co-ho)/l1,np.linalg.norm(d)/l2
    g1=np.broadcast_to(g1,2); g2=np.broadcast_to(g2,2); P1=ho+((P-h)@A1.T*[L1,*g1])@B1; q2=(P-k_)@A2.T; af=1-fina*np.clip((q2[:,0]/l2-.72)/.26,0,1)**1.5; P2=co+(q2*np.c_[np.full(len(P),L2),g2[0]*af,g2[1]*af])@B2; P0=ho+((P-h)*np.asarray(g0))@np.asarray(raiz,'f8')
    # la mitad del giro en cada coyuntura: no se hunde al doblar
    P=P0*Wd[:,[0]]+P1*Wd[:,[1]]+P2*(Wd[:,[2]]+Wd[:,[3]]); N=normales(P,T);
    pl=[(ho+((np.asarray(p_)-h)*np.asarray(g0))@np.asarray(raiz),(np.asarray(n_)/np.asarray(g0))@np.asarray(raiz)) for p_,n_ in(corta or [])]; pl=[(x,y/np.linalg.norm(y)) for x,y in pl]; pl.append((mu-B2[0]*np.linalg.norm(d)*(1-punta),-B2[0])); return P,N,areas(P,T),Wd,pl
def areas(P,T):
    n=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])/6; return np.stack([sum(np.bincount(T[:,k],n[:,c],len(P)) for k in range(3)) for c in range(3)],1)
def espejo(p,n,A,W,pl): e=np.array([-1,1,1]); return p*e,n*e,A*e,W,[(np.asarray(a)*e,np.asarray(b)*e) for a,b in pl]
def giros(P,A,G,vox):
    """número de vueltas (adentro = 1) sumando dipolos: no se confunde con cortes abiertos ni con pliegues"""
    i=np.floor(P/vox).astype(int); _,k=np.unique(i,axis=0,return_inverse=True); k=k.ravel(); m=k.max()+1; a=np.linalg.norm(A,axis=1)+1e-12; s=np.bincount(k,a,m); c=np.stack([np.bincount(k,P[:,j]*a,m)/s for j in range(3)],1).astype('f4'); q=np.stack([np.bincount(k,A[:,j],m) for j in range(3)],1).astype('f4'); o=np.empty(len(G),'f4')
    def f(b): d=c[None]-G[b:b+2048,None]; r=np.sqrt((d*d).sum(2))+vox*.35; o[b:b+2048]=((d*q[None]).sum(2)/r**3).sum(1)
    with ThreadPool(4) as p: p.map(f,range(0,len(G),2048))
    return o/(4*math.pi)
def nube_p(C,p,n,A,W,k,pl):
    """une una malla (puntos, normales y áreas) cortada por varios planos"""
    t=cKDTree(p); sl,X=C.bloque(p.min(0)-2,p.max(0)+2); ax=[X[i].ravel().astype('f8') for i in range(3)]; sh=[len(a) for a in ax]; e=5; gx=[np.r_[a[0]:a[-1]+e*C.h:e*C.h] for a in ax]; Gg=np.stack(np.meshgrid(*gx,indexing='ij'),-1).reshape(-1,3).astype('f4')
    d,i=t.query(Gg,workers=4); W0=map_coordinates(W[i,0].reshape([len(g) for g in gx]).astype('f4'),np.meshgrid(*[(a-a[0])/(e*C.h) for a in ax],indexing='ij'),order=1,mode='nearest',output='f4'); w=giros(p,A,Gg,.5); D=np.where(w>.5,-d,d).reshape([len(g) for g in gx]).astype('f4'); D=map_coordinates(D,np.meshgrid(*[(a-a[0])/(e*C.h) for a in ax],indexing='ij'),order=1,mode='nearest',output='f4')
    z=np.nonzero(np.abs(D)<C.h*e*1.1); G=np.stack([ax[i][z[i]] for i in range(3)],1); d,i=t.query(G,k=4,workers=4); q=((G[:,None]-p[i])*n[i]).sum(2); w=1/(d+1e-3)**2; m=(q*w).sum(1)/w.sum(1); c=D[z]; g=np.clip(1.6-d[:,0]/(C.h*2),0,1); s=np.where(np.abs(c)<C.h*e*.55,np.sign(m),np.sign(c)); D[z]=m*g+s*d[:,0]*(1-g)
    for q,(a,b) in enumerate(pl): # los cortes del tronco solo cortan tronco; el último es el de la muñeca
        u=sum((a[j]-X[j])*b[j] for j in range(3)); D=np.maximum(D,u if q==len(pl)-1 else u-90*np.clip(.45-W0,0,1))
    C.une(sl,D.astype('f4'),k)

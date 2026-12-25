# El Tendido: escultura (TE.py) -> modelo de juego. Brazo y pierna se hornean una vez y el lado izquierdo es su espejo, con la misma textura
# uso: python3 rig/te_rig.py [m: solo malla y pesos] · guarda lo horneado en rig/: si cambia una escultura, borrar sus te_*.npz de ahí
import sys,os,json,struct,io,pickle,time; sys.path.insert(0,'/root/w'); solo='m' in sys.argv[1:]; sys.argv=['x','ow','-']
from fin import *; from comun import rfr; import math; from PIL import Image; from scipy.ndimage import gaussian_filter
sal='/root/w/rig'; M20=20.; W_=H_=4096; V=lambda *a:np.array(a,'f8')
ex=pickle.load(open('/root/w/te_x.pkl','rb')); cab=dict(ex)['cab']; J=cab['J']; nk=cab['nk']; MA={k:np.load(f'/root/w/te_mano_{k}.npy',allow_pickle=True)[0] for k in 'ap'}
def seg(P,a,b): a,b=np.asarray(a,'f8'),np.asarray(b,'f8'); t=np.clip(((P-a)@(b-a))/max((b-a)@(b-a),1e-9),0,1); return np.linalg.norm(P-a-t[:,None]*(b-a),axis=1)
# ---------- huesos {nombre:(padre,(x,y,z) en unidades de la escultura)}
H=dict(cuerpo=(None,(0,-4.,37.)),tra=('cuerpo',(0,-10.5,38.)),del_=('cuerpo',(0,1.5,38.5))); H['de']=H.pop('del_')
H['co0']=('tra',(0,-21.8,37.6)); H['co1']=('co0',(0,-24.,32.5))
H['cintura']=('de',(0,3.4,42.6)); H['pecho']=('cintura',(0,3.5,46.3)); H['cuello']=('pecho',tuple(J['neck01'])); H['cabeza']=('cuello',tuple(cab['hj']))
for s,l in((1,'R'),(-1,'L')):
    for a,b,p in(('sh','upperarm01','pecho'),('el','lowerarm01','sh'),('wr','wrist','el')): H[a+l]=(p if p=='pecho' else p+l,tuple(J[b+'.'+l]))
hj=np.array(cab['hj'])
for s,l in((1,'R'),(-1,'L')):   # pelo por delante, y mantas en la cruceta
    q=[(s*1.9,hj[1]+2.3,hj[2]+2.6),(s*2.2,hj[1]+4.3,hj[2]-3.2),(s*2.5,hj[1]+4.9,hj[2]-9.5),(s*2.8,hj[1]+5.2,hj[2]-16)]; p='cabeza'
    for i,x in enumerate(q): H[f'mel{l}{i}']=(p,x); p=f'mel{l}{i}'
    q=[(s*12.6,2.6,50.2),(s*12.9,1.8,46.2),(s*13.3,.8,42.2)]; p='pecho'
    for i,x in enumerate(q): H[f'vel{l}{i}']=(p,x); p=f'vel{l}{i}'
p='cabeza'
for i,x in enumerate([(0,hj[1]-2.6,hj[2]+1.0),(0,hj[1]-4.4,hj[2]-6),(0,hj[1]-5.6,hj[2]-13)]): H[f'pel{i}']=(p,x); p=f'pel{i}'
for i,x in enumerate([(3.0,-9.5,27.5),(-3.3,-11.5,27.0),(.2,-15.5,29.5)]): H['cap%d'%i]=('cuerpo',x)
LIM=[('p',1),('a',1),('p',-1),('a',-1)]   # 0 atrás derecha, 1 adelante derecha, 2 atrás izquierda, 3 adelante izquierda
for k,(q,s) in enumerate(LIM):
    m=MA[q]; e=V(s,1,1); H[f'e{k}']=('de' if q=='a' else 'tra',tuple(V(4.3,3.6,40.) *e if q=='a' else V(2.8,-16.6,37.4)*e)); H[f'f{k}']=(f'e{k}',tuple(m['ho']*e)); H[f't{k}']=(f'f{k}',tuple(m['co']*e)); H[f'm{k}']=(f't{k}',tuple(m['mu']*e))
    for d in range(1,6): H[f'd{k}{d}a']=(f'm{k}',tuple(m['JJ'][d,1]*e)); H[f'd{k}{d}b']=(f'd{k}{d}a',tuple(m['JJ'][d,2]*e))
N=list(H); ix={n:i for i,n in enumerate(N)}; HP=np.array([H[k][1] for k in N])
PIE=[tuple(np.mean([MA[q]['JJ'][d,3] for d in(2,3,4)],0)*V(s,1,0)) for q,s in LIM]
def baja_mas(A,tri,cen,rad,veces):
    """aliviana dejando más triángulos cerca de cen (manos, crucificado): se agranda esa zona, se reduce y se devuelve a su tamaño"""
    cen=V(*cen); r=np.linspace(0,120,2400); s=1+(veces-1)*np.clip((rad*1.35-r)/(rad*.6),0,1); R2=np.r_[0,np.cumsum((s[1:]+s[:-1])/2*np.diff(r))]; m=lambda P,a,b:(lambda d:cen+(P-cen)*(np.interp(d,a,b)/np.maximum(d,1e-6))[:,None])(np.linalg.norm(P-cen,axis=1))
    v,f=baja(dict(P=m(A['P'].astype('f8'),r,R2).astype('f4'),F=A['F']),tri); return m(v.astype('f8'),R2,r).astype('f4'),f
FINO={'te_c':((0,5,49),20,1.7),'te_m0':(MA['a']['mu']*.4+MA['a']['JJ'][3,2]*.6,6.5,2.1),'te_m1':(MA['p']['mu']*.4+MA['p']['JJ'][3,2]*.6,5.5,2.1)}
if __name__=='__main__':
    def duro_l(q,k):
        m=MA[q]; ho,co,mu,JJ=m['ho'],m['co'],m['mu'],m['JJ']; v=une3(co-ho); w=une3(mu-co)
        def f(P):
            a=(P-ho)@v; D=[]; L=[]; 
            def ad(n,d): D.append(d); L.append(ix[n])
            ad(f'e{k}',np.where(a<2.2,.55+.0*a,9.)); ad(f'f{k}',seg(P,ho+v*3,co-v*1.5)/5.2); ad(f't{k}',np.minimum(seg(P,co,mu-w*1.),np.linalg.norm(P-co+w*1.,axis=1))/4.6); 
            r=6.6 if q=='a' else 5.4; g=(P-mu)@w; ad(f'm{k}',np.where((g>-1.0)|(P[:,2]<mu[2]),np.minimum.reduce([seg(P,mu,JJ[d,1]*.95+mu*.05) for d in range(1,6)])/3.2,9.))
            for d in range(1,6): n=np.linalg.norm(P-mu,axis=1)>np.linalg.norm(JJ[d,1]-mu)*.97; ad(f'd{k}{d}a',np.where(n,seg(P,JJ[d,1]+(JJ[d,2]-JJ[d,1])*.1,JJ[d,2])/3.0,9.)); ad(f'd{k}{d}b',np.where(n,seg(P,JJ[d,2]+(JJ[d,3]-JJ[d,2])*.1,JJ[d,4]+(JJ[d,4]-JJ[d,3])*.6)/3.0,9.))
            j=np.array(D).argmin(0); return np.array(L)[j],np.where(j<=1,4.6,np.where(j==2,3.4,np.where(j==3,2.0,.95)))
        return f
    def duro_c(P):
        x,y,z=P.T; L=np.where(y>-.5,ix['de'],np.where(y>-13,ix['cuerpo'],ix['tra'])); R=np.full(len(P),6.5)
        L=np.where((y<1.2)&(y>-15)&(z>40.6),ix['cuerpo'],L); t=(y<-19.5)&(np.abs(x)<3.2); L=np.where(t,np.where(z<33.5,ix['co1'],ix['co0']),L); R=np.where(t,2.2,R)
        for k,(q,s) in enumerate(LIM): h=MA[q]['ho']*V(s,1,1); d=np.linalg.norm(P-h,axis=1); g=(d<(5.2 if q=='a' else 5.0))&(x*s>4.2)&(z<41); L=np.where(g,ix[f'e{k}'],L)
        cr=(z>42.6)&(y>.6)&((np.abs(x)<5.4)|(z>45.5)); L=np.where(cr,np.where(z<HP[ix['pecho']][2],ix['cintura'],ix['pecho']),L); R=np.where(cr,3.0,R); L=np.where(cr&(np.abs(x)<2.2)&(z>HP[ix['cuello']][2]-.3),ix['cuello'],L)
        for s,l in((1,'R'),(-1,'L')):
            a,b,c=[abs(HP[ix[k+l]][0]) for k in('sh','el','wr')]; g=cr&(x*s>a+.4)&(z>45); L=np.where(g,np.where(x*s<b,ix['sh'+l],np.where(x*s<c-.1,ix['el'+l],ix['wr'+l])),L); R=np.where(g,1.5,R)
        return L,R
    def duro_h(P): q=(P-hj)@une3(nk[-1]-nk[-6]); return np.where(q<-1.0,ix['cuello'],ix['cabeza']),np.full(len(P),1.4)
    B=dict(satura=.80,frio=(.62,.62,.70),calido=(1.0,.80,.62),surco=(.34,.20,.17),npolvo=.18,polvo=(.13,.115,.105),nchorro=.70,chorro=(.26,.20,.17),vena=(.40,.42,.30),tinte=(1.0,.975,.95),luz=1.62,mojado=.16,zbarro=3,nbarro=.45,hueso=(.46,.39,.28),oxido=(.06,.035,.02),carne=(.080,.027,.023),sangre=.5,nvena=1.1,f=1.25)
    PZ=[('te_c',26000,(0,0,2048),B,.022,duro_c,'c'),('te_m0',12000,(2048,0,2048),B,.022,duro_l('a',1),'a'),('te_m1',10500,(0,2048,2048),B,.022,duro_l('p',0),'p'),('te_h',7000,(2048,2048,1024),dict(B,f=2.3,npolvo=.08,nchorro=.4,nbarro=0,mojado=.05),.010,duro_h,'c')]
    col=np.zeros((H_,W_,3),'u1'); nor=np.full((H_,W_,3),(128,128,255),'u1'); mat=np.full((H_,W_,3),(0,180,0),'u1'); L=[]
    for nom,tri,rect,pal,rel,duro,fe in PZ:
        ca=f'{sal}/{nom}_{tri}_{rect[2]}.npz'
        if os.path.exists(ca): z=np.load(ca); v,f,m,i,uv=[z[k] for k in('v','f','m','i','uv')]
        else: v,f=baja_mas(alta(nom),tri,*FINO[nom]) if nom in FINO else baja(alta(nom),tri); m,i,uv=abre(v,f,rect[2]); np.savez(ca,v=v,f=f,m=m,i=i,uv=uv)
        b,r=duro(v.astype('f8')); D=np.zeros((len(v),len(N))); D[np.arange(len(v)),b]=1; us=np.unique(b); W=np.zeros_like(D); W[:,us]=pesos(v,f,D[:,us],r); W/=np.maximum(W.sum(1,keepdims=True),1e-9); Nn=normales(v,f); L.append([nom,v,f,m,i,uv,Nn,W,rect]); print(nom,len(f),'tri',len(m),'vért',{N[u]:int((b==u).sum()) for u in us},flush=True)
        if solo: continue
        bk=f'{sal}/b_{nom}_{tri}.npz'; S=rect[2]
        if os.path.exists(bk): z=np.load(bk); a,b_,o=z['a'],z['b'],z['o']
        else:
            a,b_,o=hornea(alta(nom),v[m],i,uv,Nn[m],S,rel,1,hacepiel(pal),tajo=2)
            # el rayo bajo la piel: se quema alrededor y brilla en el centro (canal rojo: luz propia)
            fp=lambda q,t:q.ctypes.data_as(ctypes.POINTER(t)); id_=np.empty((S,S),'i4'); bc=np.empty((S,S,2),'f4'); u2=np.ascontiguousarray(uv,'f4'); i2=np.ascontiguousarray(i,'i4'); Rs.raster(len(i2),fp(u2,ctypes.c_float),fp(i2,ctypes.c_int),S,fp(id_,ctypes.c_int),fp(bc,ctypes.c_float)); k=id_>=0; t=id_[k]; q=bc[k]; q=np.c_[1-q.sum(1),q]; P=(v[m][i2[t]]*q[:,:,None]).sum(1)
            Q=[];R_=[]
            for l,g in pickle.load(open(f'/root/w/te_fe_{fe}.pkl','rb')): n=max(2,int(len(l)*6)); u=np.linspace(0,len(l)-1,n); Q.append(np.stack([np.interp(u,np.arange(len(l)),l[:,c]) for c in range(3)],1)); R_.append(g*np.linspace(1,.35,n))
            d,j=cKDTree(np.vstack(Q)).query(P,distance_upper_bound=1.4,workers=4); g=np.concatenate(R_+[[.1]])[np.minimum(j,sum(map(len,R_)))]; d=np.where(np.isfinite(d),d,9); luz=np.clip(1.25-d/g,0,1); hal=np.exp(-(d/(g*3.2))**2); e=np.zeros((S,S),'f4'); h=np.zeros((S,S),'f4'); e[k]=luz; h[k]=hal; w=distance_transform_edt(~k,return_distances=False,return_indices=True); e=e[tuple(w)]; h=h[tuple(w)]
            c=a.astype('f4'); c=c*(1-.62*h[...,None]*(1-e[...,None]))+0; c=c*np.array((1.0,.82,.80))**h[...,None]; c=c*(1-e[...,None]*.34)+np.array((214,176,170))*e[...,None]*.34; a=np.clip(c,0,255).astype('u1'); o=np.dstack([o,(e*255).astype('u1')]); np.savez(bk,a=a,b=b_,o=o)
        x,y,s=rect; ao=o[...,0:1].astype('f4')/255; hu=o[...,2]; col[y:y+s,x:x+s]=np.clip(a*(.70+.30*ao),0,255).astype('u1'); nor[y:y+s,x:x+s]=b_; mat[y:y+s,x:x+s]=np.stack([o[...,3],o[...,1],np.where(hu>150,57,0).astype('u1')],-1)
    # costura del cuello
    a,b=L[0],L[3]; ka,kb=cKDTree(a[1]),cKDTree(b[1]); Wa,Wb=a[7].copy(),b[7].copy()
    for X,K,Wo,Wm in((a,kb,Wb,Wa),(b,ka,Wa,Wb)): d,j=K.query(X[1],k=6); w=1/(d+.05); w/=w.sum(1,keepdims=True); t=np.clip(1.4-d[:,0]/.5,0,1)[:,None]*.5; X[7]=Wm*(1-t)+(Wo[j]*w[...,None]).sum(1)*t
    P=[];Nr=[];U=[];F=[];WT=[];o=0; TX=lambda uv,r:(uv*r[2]+[r[0],r[1]])/[W_,H_]
    def suma(v,n,uv,f,w):
        global o; gn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); al=(gn*n[f].sum(1)).sum(1)<0; f=np.asarray(f).copy(); f[al]=f[al][:,::-1]; P.append(v/M20); Nr.append(n); U.append(uv); F.append(f+o); WT.append(w); o+=len(v)
    for nom,v,f,m,i,uv,Nn,W,rect in L:
        suma(v[m],Nn[m],TX(uv,rect),i.astype('i8'),W[m])
        if nom in('te_m0','te_m1'):   # el izquierdo
            q=V(-1,1,1); de,a=(1,3) if nom=='te_m0' else (0,2); W2=np.zeros_like(W)
            for n in N:
                if W[:,ix[n]].any(): W2[:,ix[n[0]+str(a)+n[2:]] if n[0] in 'eftmd' and n[1:2]==str(de) else ix[n]]=W[:,ix[n]]
            suma(v[m]*q,Nn[m]*q,TX(uv,rect),i.astype('i8'),W2[m])
    # la descarga dentro de la panza
    for t,d in ex:
        if t!='luz': continue
        v,f,cc=[np.asarray(x) for x in d]; ce=v.mean(0); q=une3(v-ce); v2,f2=fs.simplify(v.astype('f4'),f.astype('i4'),target_count=900); X0,Y0=3072,2048; s=512; g=(np.arange(s)+.5)/s*2-1; a_,b2=np.meshgrid(g,g); r=np.minimum(np.hypot(a_,b2),.999)/.93; k=np.minimum(1,.999/np.maximum(r,1e-6)); x,y=a_/.93*k,-b2/.93*k; D=np.stack([x,y,-np.sqrt(np.maximum(0,1-x*x-y*y))],-1)   # se mira desde abajo
        ru_=rfr(D*1.5+3)*.5+rfr(D*3.7+9)*.3; hil=np.clip(1-np.abs(rfr(D*2.6+11)+.35*rfr(D*7+2))*9,0,1)**1.6; lu=np.clip(.80+ru_*.42+hil*.30,.25,1.15); az=np.array((.50,.74,1.))*(lu**2.2)[...,None]+np.array((.45,.24,.04))*(np.clip(lu-.6,0,1)*1.6)[...,None]; ma=np.clip(np.where(az<.0031308,az*12.92,1.055*np.maximum(az,1e-5)**(1/2.4)-.055)*255,0,255); col[Y0:Y0+s,X0:X0+s]=ma; mat[Y0:Y0+s,X0:X0+s]=np.stack([np.clip(lu*255,90,255),np.full_like(lu,90),0*lu],-1); d2=une3(v2-ce); uv2=np.stack([d2[:,0],-d2[:,1]],1)*.93; suma(v2.astype('f8'),normales(v2,f2),np.stack([X0+(uv2[:,0]+1)/2*s,Y0+(uv2[:,1]+1)/2*s],1)/[W_,H_],f2.astype('i8'),np.eye(len(N))[np.full(len(v2),ix['cuerpo'])])
    # el pelo: cables negros y finos que nacen del casco, partidos al medio; adelante caen hasta el pecho, atrás por la espalda
    Rh,ES=cab['Rh'],cab['ESC']; hp_=L[3][1].astype('f8'); hn=L[3][6].astype('f8'); lo=(hp_-hj)@Rh/ES; ok=np.nonzero((lo[:,2]>.42+.75*np.clip(lo[:,1],0,1))&(np.abs(lo[:,0])>.03))[0]; rn=np.random.RandomState(6); X0,Y0=3600,2060
    col[Y0-8:Y0+392,X0-8:X0+392]=0; g=np.linspace(0,1,384); st=(np.random.RandomState(2).rand(384)*.6+.7); col[Y0:Y0+384,X0:X0+384]=(np.array((21,19,22))*st[None,:,None]).astype('u1'); mat[Y0-8:Y0+392,X0-8:X0+392]=(0,96,0); nor[Y0-8:Y0+392,X0-8:X0+392]=(128,128,255)
    zpiel=cKDTree(np.vstack([L[0][1][L[0][1][:,2]>40],hp_])); np_=np.vstack([L[0][6][L[0][1][:,2]>40],hn])
    for t in range(230):
        k=rn.choice(ok); p0=hp_[k]; l0=lo[k]; s=1 if l0[0]>0 else -1; fr=l0[1]>-.15; la=(rn.uniform(.35,1)**.7)*(22 if fr else 20); n=11; Q=[p0-hn[k]*.1,p0+hn[k]*.55+V(s*.15,.1 if fr else -.2,.1)]; 
        ab=V(s*(1.75+rn.uniform(-.35,.9)+(.9-l0[1])*.5),hj[1]+2.9+rn.uniform(-1,1.3)-abs(l0[0])*1.2,0) if fr else V(l0[0]*2.6+rn.normal(0,.5),hj[1]-3.3+rn.uniform(-.8,.5),0); fa=rn.uniform(0,6); am=rn.uniform(.1,.45)
        for j in range(2,n):
            u=(j-1)/(n-2); z=p0[2]+.2-la*u**1.15; w=min(1,u*3.2); x=p0[0]*(1-w)+ab[0]*w+s*u*1.0+am*math.sin(u*7+fa); y=p0[1]*(1-w)+ab[1]*w+am*math.cos(u*6+fa)+(u*1.2 if fr else -u*1.0); q=V(x,y,z); d,i=zpiel.query(q); h=(q-zpiel.data[i])@np_[i]
            if h<.35 and d<3: q=q+np_[i]*(.40-h)
            Q.append(q)
        Q=np.array(Q); Q[2:]=gaussian_filter(Q,(1,0),mode='nearest')[2:]; k=len(Q); T=une3(np.gradient(Q,axis=0)); a1=une3(np.cross(T,V(0,1,.2))); a2=np.cross(T,a1); r=rn.choice((.055,.075,.10,.15),p=(.35,.35,.2,.1))*np.interp(np.linspace(0,1,k),[0,.1,.75,1],[.8,1,.8,.12])[:,None]; A=[a1*math.cos(a)+a2*math.sin(a) for a in(0,2.094,4.189)]; vv=np.concatenate([Q+a*r for a in A]); ff=[]
        for a_ in range(k-1):
            for c1,c2 in((0,1),(1,2),(2,0)): ff+=[(c1*k+a_,c2*k+a_,c2*k+a_+1),(c1*k+a_,c2*k+a_+1,c1*k+a_+1)]
        zz=np.tile(Q[:,2],3); ca_=[ix['cabeza']]+[ix[(f"mel{'R' if s>0 else 'L'}{j}" if fr else f'pel{j}')] for j in range(4 if fr else 3)]; zs=[p0[2]]+[HP[c][2]-1.5 for c in ca_[1:]]; zs[1]=min(zs[1],p0[2]-.6); W=np.zeros((len(zz),len(N)))
        for j,c in enumerate(ca_): W[:,c]=np.interp(-zz,-np.array(zs),np.eye(len(zs))[j])
        x0=X0+8+rn.uniform(0,360); suma(vv,np.concatenate(A),np.stack([np.full(len(vv),x0),Y0+8+np.tile(np.linspace(0,1,k),3)*360],1)/[W_,H_],np.array(ff),W)
    P=np.concatenate(P); Nr=une3(np.concatenate(Nr)); U=np.concatenate(U); F=np.concatenate(F); WT=np.concatenate(WT); Jn=np.argsort(-WT,1)[:,:4]; Q=np.take_along_axis(WT,Jn,1); Q[Q<.02]=0; Q/=Q.sum(1,keepdims=True); q8=np.round(Q*255).astype('i8'); q8[np.arange(len(q8)),0]+=255-q8.sum(1); Jn[q8==0]=0; print('total',len(F),'tri',len(P),'vért',len(N),'huesos')
    jg=lambda p:[round(float(p[0])/M20,4),round(float(p[2])/M20,4),round(float(-p[1])/M20,4)]
    json.dump(dict(hu={k:[H[k][0],*jg(H[k][1])] for k in N},pie=[jg(p) for p in PIE]),open(f'{sal}/te_huesos.json','w'))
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
    IB=np.tile(np.eye(4,dtype='f4'),(len(N),1,1)); IB[:,3,:3]=-aY(HP)/M20; pu={f'd{k}{d}b':jg(MA[q]['JJ'][d,4]*V(s,1,1)) for k,(q,s) in enumerate(LIM) for d in range(1,6)}
    G=dict(asset=dict(version='2.0',generator='Metrorunners, El Tendido'),scene=0,scenes=[dict(nodes=[0,1])],nodes=nd,skins=[dict(joints=list(range(1,len(N)+1)),inverseBindMatrices=acc(IB.reshape(-1,16),'MAT4'),skeleton=1)],meshes=[dict(name='personaje',extras=dict(ax=.2,cuelgan=[],jefe='tendido',hu={k:[H[k][0],*jg(H[k][1])] for k in N},pu=pu),primitives=[dict(attributes=at,indices=idx,material=0)])],accessors=AC,bufferViews=BV,images=im,textures=[dict(source=k) for k in range(3)],materials=[dict(name='horneado',pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicRoughnessTexture=dict(index=2)),normalTexture=dict(index=1))])
    while len(b)%4: b.append(0)
    G['buffers']=[dict(byteLength=len(b))]; d=json.dumps(G,separators=(',',':')).encode(); d+=b' '*(-len(d)%4); r=f'{sal}/t_tendido_carne.glb'; open(r,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(d)+len(b))+struct.pack('<I4s',len(d),b'JSON')+d+struct.pack('<I4s',len(b),b'BIN\0')+b); print(r,round(os.path.getsize(r)/1e6,2),'MB'); Image.fromarray(col).resize((1400,1400)).save('/tmp/at_te.jpg')

# de la escultura al .glb: recorte, tono, atlas, horneado y armado. Comparte horno.py con las bestias
from horno import *
import horno, comun, sys, os
BASE=dict(tinte=(1,1,1),satura=.92,luz=1.95,frio=(.74,.60,.80),calido=(1.06,.90,.66),surco=(.44,.23,.19),lomo=(1.42,1.36,1.24),vena=(.55,.50,.26),nvena=1.,chorro=(.42,.34,.27),nchorro=.75,polvo=(.30,.245,.18),npolvo=.30,barro=(.105,.080,.058),zbarro=0,nbarro=.5,hueso=(.47,.385,.255),oxido=(.115,.060,.030),carne=(.30,.032,.020),mojado=0.,f=1.35,sangre=.85,extra=None)
def hacepiel(pal):
    p_=dict(BASE); p_.update(pal); g=lambda k:np.array(p_[k]); f=p_['f']
    def mez(a,b,t): return a+(np.asarray(b)-a)*np.clip(t,0,1)[:,None]
    def piel(P0,c,ao,N,cr,hu,ca,k1,k2):
        P=P0*f; lum=c.mean(1); su=np.clip(-k1*.9,0,1); fi=np.clip(k1*.8-.12,0,1); b=rui(P*.10+50); m=rui(P*.33+60)+.5*rui(P*.8+61); cho=rui(P*[.75,.75,.07]+30)+.5*rui(P*[2.1,2.1,.2]+31); hon=np.clip(1-ao,0,1)
        p=c*(.80+.34*cr)[:,None]*(.50+.50*ao)[:,None]; q=p.mean(1,keepdims=True); p=(q+(p-q)*p_['satura'])*p_['luz']*g('tinte')
        v=np.clip(lum*7-.3,0,1); ve=grieta(P*[1,1,.8],.26,17,11)*np.clip(rui(P*.12+50)*2+.5,0,1)*v*p_['nvena']; vf=grieta(P,.8,27,8)*np.clip(rui(P*.17+3)*2.4+.1,0,1)*v*p_['nvena']
        p=p*(1-ve[:,None]*g('vena'))*(1-vf[:,None]*np.array((.10,.42,.36)))
        p=p*mez(np.ones_like(p),g('frio'),b*2.2)*mez(np.ones_like(p),g('calido'),-b*2.2)*mez(np.ones_like(p),(.70,.62,.55),m*1.3-.25)
        p=mez(p,p*g('lomo')+.012,fi*.75); p=mez(p,p*g('surco'),su*.8+np.clip(-cr*.5,0,.4)); p=mez(p,p*g('chorro'),(cho*1.6-.55)*p_['nchorro'])
        po=np.clip(N[:,2]*1.5-.55,0,1)*np.clip(.55+m*.9,0,1); p=mez(p,g('polvo'),po*p_['npolvo']*(ao>.3))
        zb=p_['zbarro']; ba=np.clip(1-P0[:,2]/max(zb,1e-3)+m*.35,0,1)*(P0[:,2]<zb*1.5) if zb else 0*b; p=mez(p,g('barro'),ba*p_['nbarro'])
        ru=.68-.10*cr+.12*np.clip(m,0,1)+.16*po*p_['npolvo']*3-.14*ve-.10*fi-p_['mojado']*(.30+.12*np.clip(m,0,1))
        t=np.clip(lum/.20,0,1.3); gr=fisura(P); ve2=rui(P*[2.6,2.6,.5]+5)
        h=g('hueso')*(.42+.62*t+.10*ve2)[:,None]; h=mez(h,h*(.80,.62,.42),.5+b*1.2+m*.5-.35); h=mez(h,(.060,.036,.020),gr*.85+su*.9+hon**2*.55); h=mez(h,g('oxido'),(cho*1.5-.25)*.6); h=mez(h,(.62,.55,.42),fi*.55); h=h*(1+.16*cr)[:,None]; rh=.60+.16*gr-.20*fi+.10*np.clip(m,0,1)-p_['mojado']*.25
        fb=rui(P*[.5,2.4,2.4]+13)+.5*rui(P*[1.1,5.5,5.5]+14); x=g('carne')*(.55+.9*np.clip(lum*4,0,1.2))[:,None]; x=mez(x,(.46,.17,.105),fb*.9-.05); x=mez(x,(.50,.36,.18),(rui(P*.55+80)*2.4-.95)*.5); x=mez(x,(.045,.006,.007),su*.9+(-m*1.2-.35)*.8+hon*.55); x=mez(x,x*(1.5,1.15,1.05),fi*.5); x=mez(x,x*(.45,.3,.4),grieta(P,.5,90,9)*.7); rc=.30+.14*np.clip(fb,-1,1)+.10*np.clip(m,0,1)
        y=p*(1-ca)[:,None]+x*ca[:,None]; y=y*(1-hu)[:,None]+h*hu[:,None]; r=(ru*(1-ca)+rc*ca)*(1-hu)+rh*hu
        bo=np.clip(4*hu*(1-hu)+4*ca*(1-ca)*(1-hu),0,1); y=mez(y,(.085,.013,.010),bo*np.clip(.65+m,0,1)*p_['sangre']); r=r-.22*bo
        if p_['extra']: y,r=p_['extra'](P0,y,r,N,ao,m,b)
        return y,np.clip(r,.14,.95),hu+(1-hu)*ca*.5
    return piel
def cose(noms,sale):
    """junta esculturas (cuerpo y cabeza) en una sola malla alta"""
    A=[alta(n) for n in noms]; o=0; R={k:[] for k in A[0]}
    for a in A:
        for k in a: R[k].append(a[k]+o if k=='F' else a[k])
        o+=len(a['P'])
    np.savez(f'/root/w/alta_{sale}.npz',**{k:np.concatenate(v) for k,v in R.items()})
def hornea_todo(n,tri,S,rel,pal):
    t=time.time(); A=alta(n); v,f=baja(A,tri); m,i,uv=abre(v,f,S); N=normales(v,f); print(n,len(f),'atlas',round(time.time()-t),'s',flush=True)
    c,nr,o=hornea(A,v[m],i,uv,N[m],S,rel,1,hacepiel(pal),tajo=2); np.savez(f'/root/w/fin_{n}.npz',v=v[m],f=i,uv=uv,N=N[m],c=c,n=nr,o=o); print(n,'listo',round(time.time()-t),'s',flush=True)
E3=1/20.
def arma(nom,mallas,extras=[],cal=88):
    """mallas: nombres horneados. extras: (tipo,datos): 'pelo' (v,uv,f,N,tex), 'luz' (v,f,col), 'tela' (v,f,uv,col,N)"""
    g=GLB(); g.j['scenes'][0]['nodes']=[]
    def pon(nm,v,N,uv,f,mat,col=None):
        f=np.asarray(f).reshape(-1,3).copy(); gn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); al=(gn*N[f].sum(1)).sum(1)<0; print(nm,'caras al revés',round(float(al.mean()),3)); f[al]=f[al][:,::-1]
        at=dict(POSITION=g.acc((aY(v)*E3).astype('f4'),'VEC3',34962,True),NORMAL=g.acc(une3(aY(N)).astype('f4'),'VEC3',34962))
        if uv is not None: at['TEXCOORD_0']=g.acc(uv.astype('f4'),'VEC2',34962)
        if col is not None: at['COLOR_0']=g.acc(np.c_[col,np.ones(len(col))].astype('f4') if col.shape[1]==3 else col.astype('f4'),'VEC4',34962)
        g.j['meshes'].append(dict(name=nm,primitives=[dict(attributes=at,indices=g.acc(np.asarray(f).astype('u4').ravel(),'SCALAR',34963),material=mat)])); g.j['nodes'].append(dict(name=nm,mesh=len(g.j['meshes'])-1)); g.j['scenes'][0]['nodes'].append(len(g.j['nodes'])-1); print('malla',nm,len(f),flush=True)
    for q in mallas:
        z=np.load(f'/root/w/fin_{q}.npz'); tc,tn,to=g.tex(z['c'],cal),g.tex(z['n'],cal+4),g.tex(z['o'],cal-6)
        pon(q,z['v'],z['N'],z['uv'],z['f'],g.mat(name=q,pbrMetallicRoughness=dict(baseColorTexture=dict(index=tc),metallicRoughnessTexture=dict(index=to),metallicFactor=0,roughnessFactor=1),normalTexture=dict(index=tn),occlusionTexture=dict(index=to)))
    for i,(t,d) in enumerate(extras):
        if t=='piel': tx=g.tex(d[4],90,modo='RGBA'); pon(f'piel{i}',d[0],d[3],d[1],d[2],g.mat(name='piel',alphaMode='MASK',alphaCutoff=.4,doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=tx),metallicFactor=0,roughnessFactor=.38)))
        if t=='gasa': tx=g.tex(d[4],90,modo='RGBA'); pon(f'gasa{i}',d[0],d[3],d[1],d[2],g.mat(name='gasa',alphaMode='MASK',alphaCutoff=.4,doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=tx),metallicFactor=0,roughnessFactor=.9)))
        if t=='ojo':
            v,f=comun.ico(3); p,r,m=d; e=une3(np.asarray(m)-p); c=v@e; col=np.where(c[:,None]>.975,(.01,.008,.008),np.where(c[:,None]>.90,(.10,.11,.10),np.array((.50,.43,.36))*(1-.35*np.clip(1-c,0,1))[:,None]+0)); v2,f2=comun.ico(4); c=v2@e; col=np.where(c[:,None]>.972,(.008,.006,.006),np.where(c[:,None]>.89,(.16,.17,.15),np.array((.55,.47,.40))*(1-.45*np.clip(1.2-c,0,1))[:,None])); 
            pon(f'ojo{i}',(v2*r+p).astype('f4'),v2.astype('f4'),None,f2,g.mat(name='ojo',pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.12)),col.astype('f4'))
        if t=='pelo': tx=g.tex(d[4],90,modo='RGBA'); pon(f'pelo{i}',d[0],d[3],d[1],d[2],g.mat(name='pelo',alphaMode='MASK',alphaCutoff=.35,doubleSided=True,pbrMetallicRoughness=dict(baseColorTexture=dict(index=tx),metallicFactor=0,roughnessFactor=.5)))
        if t=='luz': v,f,c=d; pon(f'luz{i}',v,normales(v,f),None,f,g.mat(name='luz',pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],metallicFactor=0,roughnessFactor=.4),emissiveFactor=[1,.32,.06]),c)
        if t=='tela': v,f,uv,c,N=d; pon(f'tela{i}',v,N,uv,f,g.mat(name='tela',doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.85)),c)
    if 'KHR_mesh_quantization' in g.j.get('extensionsUsed',[]): g.j['extensionsUsed']=['EXT_texture_webp']; g.j.pop('extensionsRequired',None)
    del g.j['skins']; g.guarda(f'/root/w/{nom}.glb')

# cómo se guardan brazos y piernas dentro de la rueda: busca los giros por cinemática inversa y los deja para el juego (ejes del juego: y arriba, -z adelante)
import numpy as np,json,ov; from pose_o import *
from scipy.spatial.transform import Rotation as Ro
Hd={n:(pa,np.array(x,'f8')) for n,pa,x in H}
def gira(a,b,p0,p1):
    """rotación que lleva la dirección a en b y el plano (a,p0) al plano (b,p1)"""
    f=lambda u,p:(lambda x:(lambda y:np.stack([x,y,np.cross(x,y)],1))((p-x*(p@x))/np.linalg.norm(p-x*(p@x))))(u/np.linalg.norm(u)); return f(b,p1)@f(a,p0).T
def guarda(meta):
    o,A=posa({'c':1}); cen=np.array((0,0,0.)); R5,t5=A['cadera']; cen=R5@np.r_[0,ov.PT[ov.i5]]+t5-np.r_[0,ov.PB[ov.i5]]; po={}
    for k,(w,pol,mano) in meta.items():
        pa=Hd[k+'0'][0]; Rp,tp=A[pa]; if_=None
        r0,r1,rm=[Hd[k+q][1] for q in('0','1','m')]; h=Rp@r0+tp-cen; w=np.array(w,'f8'); a,b=np.linalg.norm(r1-r0),np.linalg.norm(rm-r1); ax=w-h; d=np.linalg.norm(ax); d2=np.clip(d,abs(a-b)+.3,(a+b)*.999); ax/=d; w=h+ax*d2; x=(a*a-b*b+d2*d2)/2/d2; y=np.sqrt(max(0,a*a-x*x)); p=np.array(pol,'f8')-h; p-=ax*(p@ax); p/=np.linalg.norm(p); e=h+ax*x+p*y
        q0=r1-r0; q1=rm-r1; pr=np.cross(np.cross(q0,q1),q0); pw=np.cross(np.cross(e-h,w-e),e-h); W0=gira(q0,e-h,pr,pw); W1=gira(q1,w-e,np.cross(np.cross(q0,q1),q1),np.cross(np.cross(e-h,w-e),w-e)); Wm=gira(np.array((0,1.,-.4)),np.array(mano[0],'f8'),np.array((0,0,1.)),np.array(mano[1],'f8'))
        l0,l1,lm=Rp.T@W0,W0.T@W1,W1.T@Wm; po[k+'0']=l0; po[k+'1']=l1; po[k+'m']=lm; med=lambda M:Ro.from_rotvec(Ro.from_matrix(M).as_rotvec()/2).as_matrix(); po[k+'h']=med(l0); po[k+'c']=med(l1); print(k,'cadera/hombro',h.round(1),'codo',e.round(1),'mano',w.round(1),'falta',round(d-d2,2))
    return po
M_={'RT':((8.5,2.5,-13.5),(8,14,6),((0,.95,-.2),(0,.2,.95))),'RD':((6.6,8,-6.5),(14,-12,4),((-.05,.8,-.6),(-.8,-.4,-.4)))}
if __name__=='__main__':
    esp=lambda v:np.array(v)*[-1,1,1]; M2=dict(M_); 
    for k,(w,p,m) in M_.items(): M2['L'+k[1]]=(esp(w),esp(p),(esp(m[0]),esp(m[1])))
    po=guarda(M2); de={}
    dd=(40,45,30)
    for k in('RD','LD','RT','LT'):
        for d in range(2,6):
            for f in(1,2,3): v=Hd[f'{k}d{d}{min(f+1,3)}'][1]-Hd[f'{k}d{d}{max(1,min(f,2))}'][1]; e=np.cross(v,(0,0,-1.)); e/=np.linalg.norm(e); de[f'{k}d{d}{f}']=Ro.from_rotvec(e*np.radians(dd[f-1]*(1 if k[1]=='D' else .5))).as_matrix()
    for k in('RD','LD'):   # el pulgar se junta con el índice: afuera quedaba como una espina
        p=lambda d,f:Hd[f'{k}d{d}{f}'][1]; a=p(1,3)-p(1,1); b=p(2,3)-p(2,1); a/=np.linalg.norm(a); b/=np.linalg.norm(b); e=np.cross(a,b); g=np.arctan2(np.linalg.norm(e),a@b); de[f'{k}d11']=de[f'{k}d21']@Ro.from_rotvec(e/np.linalg.norm(e)*g*.95).as_matrix(); de[f'{k}d12']=de[f'{k}d22']; de[f'{k}d13']=de[f'{k}d23']
    po.update(de); J_=dict(c=1); import pose_o
    pose_o.Rm=lambda e:np.asarray(e); J_.update(po); J_['es']={f'p{i}_0':.02 for i in range(6)}
    o,A=posa(J_); m=(o.min(0)+o.max(0))/2; print('caja',o.min(0).round(1),o.max(0).round(1)); ver(o,'pl',[(a,m[2]+al,115,0,m[2],-m[1]) for a,al in((-90,0),(-55,15),(0,5),(-135,20),(180,20),(-90,-45))])
    out={}
    for k in po:
        if k[0]!='R': continue
        q=Ro.from_matrix(po[k]).as_quat(); out[k]=[round(float(x),4) for x in(q[0],q[2],-q[1],q[3])]
    json.dump(out,open('rig/pliega.json','w')); print(len(json.dumps(out)),{k:v for k,v in out.items() if len(k)==3})

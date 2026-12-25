# mira el modelo armado en una pose: python3 pose_o.py '{"c":1,"RD0":[x,y,z],...}' nombre  (c: 0 reposo … 1 rueda; giros locales en grados, ejes de la escultura)
import sys,json,subprocess,numpy as np,ov; from bes import Euler
def Rm(e): return np.array(Euler([np.radians(a) for a in e]).to_matrix(),'f8')
z=np.load('rig/ovillo2.npz',allow_pickle=True); P,F,J,Q,H=z['P'].astype('f8'),z['F'],z['J'],z['Q'],z['H']
def posa(po):
    c=po.get('c',0); A={}; 
    for i,(n,pa,x) in enumerate(H):
        x=np.array(x,'f8'); R=np.eye(3)
        if n in ov.REL: R=ov.Rx(ov.REL[n]*c)
        if n in po: R=Rm(po[n])@R
        s=po.get('es',{}).get(n,1)
        if pa is None: A[n]=(R,np.zeros(3)+0*x)
        else: Rp,tp=A[pa]; G=Rp@R*s; A[n]=(G,Rp@x+tp-G@x)
    o=np.zeros_like(P)
    for k in range(4):
        R=np.array([A[h[0]][0] for h in H])[J[:,k]]; t=np.array([A[h[0]][1] for h in H])[J[:,k]]; o+=Q[:,[k]]*(np.einsum('nij,nj->ni',R,P)+t)
    return o,A
def ver(o,n,ang,w=700,h=600):
    from PIL import Image; np.c_[o[:,0],o[:,2],-o[:,1]].astype('f4').tofile(f'/tmp/v_{n}.p'); F.astype('u4').tofile(f'/tmp/v_{n}.f'); json.dump(dict(ang=ang,w=w,h=h),open(f'/tmp/v_{n}.json','w')); subprocess.run(['node','/root/w/vista.cjs',n],capture_output=True); I=[Image.open(f'/tmp/v_{n}_{i}.jpg') for i in range(len(ang))]; c=min(3,len(I)); S=Image.new('RGB',(w*c,h*((len(I)+c-1)//c))); [S.paste(m,(i%c*w,i//c*h)) for i,m in enumerate(I)]; S.save(f'/tmp/v_{n}.jpg',quality=88)
if __name__=='__main__':
    po=json.loads(sys.argv[1]); o,A=posa(po); m=(o.min(0)+o.max(0))/2; print('caja',o.min(0).round(1),o.max(0).round(1)); d=float(sys.argv[3]) if len(sys.argv)>3 else 125
    ver(o,sys.argv[2],[(a,m[2]+al,d,0,m[2],-m[1]) for a,al in((-90,0),(-45,15),(0,5),(-135,20),(180,20),(-90,-45))])

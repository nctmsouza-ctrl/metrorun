import numpy as np,base64,sys
n,cy,y0,a=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]); NT,NY=64,32
z=np.load(f'/root/w/baja_{n}.npz'); v,f=z['v'],z['f']; v=np.c_[v[:,0],v[:,2],-v[:,1]]; T=v[f]; k=12; b=[(i/k,j/k) for i in range(k+1) for j in range(k+1-i)]; q=np.concatenate([T[:,0]*(1-i-j)+T[:,1]*i+T[:,2]*j for i,j in b])
q=q[(q[:,1]>y0)&(q[:,1]<y0+a)]; dx,dz=q[:,0],q[:,2]-cy; r=np.hypot(dx,dz); q_=(np.arctan2(dx,dz)/(2*np.pi)%1)*NT; w=(q[:,1]-y0)/a*(NY-1); R=np.zeros((NY,NT))
for da in(0,1):
    for dv in(0,1): np.maximum.at(R,(np.minimum(w.astype(int)+dv,NY-1),(q_.astype(int)+da)%NT),r)
m=float(sys.argv[5]); print('/*r',R.max().round(2),v.min(0).round(1),v.max(0).round(1),'*/',file=sys.stderr); s=base64.b64encode(np.ceil(np.clip(R/m,0,1)*255).astype('u1').tobytes()).decode()
print('{h:"cabeza",x:0,z:%g,y:%g,a:%g,max:%g,m:%s}'%(cy,y0,a,m,'+\n'.join('"%s"'%s[i:i+1400] for i in range(0,len(s),1400))))

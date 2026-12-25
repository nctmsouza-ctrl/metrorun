import sys; from horno import *
n,tri,S,rel=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]); t=time.time(); A=alta(n); v,f=baja(A,tri); m,i,uv=abre(v,f,S); N=normales(v,f); print(n,len(f),round(time.time()-t),'s'); np.savez(f'baja_{n}.npz',v=v,f=f,m=m,i=i,uv=uv,N=N)

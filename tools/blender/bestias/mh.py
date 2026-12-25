# base humana CC0 (MakeHuman): manos y cabeza para esculpir encima
import numpy as np, json
V=[];Q=[];G=[];g=None;J={}
for l in open('/root/mh/base.obj'):
    if l[:2]=='v ': V.append([float(a) for a in l.split()[1:4]])
    elif l[:2]=='g ': g=l.split()[1]
    elif l[:2]=='f ': Q.append([int(a.split('/')[0])-1 for a in l.split()[1:]]); G.append(g)
V=np.array(V); G=np.array(G); Q4=np.array([q if len(q)==4 else q+[q[-1]] for q in Q])
for k in set(G):
    if k.startswith('joint-'): J[k[6:]]=V[np.unique(Q4[G==k])].mean(0)

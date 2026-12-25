import sys; sys.path.insert(0,'.'); from lib import *
import numpy as np
from collections import Counter
for n in sys.argv[1:]:
    limpia(); m,r=carga(n); me=m.data; N=len(me.vertices)
    P=np.empty(N*3); me.vertices.foreach_get('co',P); P=P.reshape(-1,3)@np.array(m.matrix_world.to_3x3()).T
    # soldar por posición para hallar piezas
    k={}; q=[k.setdefault(tuple(x),len(k)) for x in np.round(P,3)]; p=list(range(len(k)))
    def f(a):
        while p[a]!=a: p[a]=p[p[a]]; a=p[a]
        return a
    for e in me.edges: p[f(q[e.vertices[0]])]=f(q[e.vertices[1]])
    R=np.array([f(a) for a in q]); G=[g.name for g in m.vertex_groups]
    dom=[G[max(v.groups,key=lambda g:g.weight).group] if v.groups else '-' for v in me.vertices]
    print('##',n,N,'piezas',len(set(R)))
    for rid,c in Counter(R).most_common(26):
        i=np.where(R==rid)[0]; print(c,'min',P[i].min(0).round(2),'max',P[i].max(0).round(2),Counter(dom[j] for j in i).most_common(3))
    if n in('t_p_gente',):
        vs=[Vector(x) for x in P]; c=Vector((P.min(0)+P.max(0))/2); H=max(P[:,2].ptp() if hasattr(P,'ptp') else np.ptp(P[:,2]),np.ptp(P[:,0])*1.4); luz(H,c,.3); foto('/root/w/gente.jpg',180,c,H,w=900)

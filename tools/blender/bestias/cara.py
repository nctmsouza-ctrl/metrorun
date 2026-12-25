from pz import *
limpia(); a=pieza(HP,(0,0,0),1,ancla=(0,0,0),deja=['cr2']); b=pieza(HP,(3,0,0),1,deja=['man'])
import bmesh
for o in(a,b):
    bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0005); vis=set(); I=[]
    for v in bm.verts:
        if v in vis: continue
        st=[v]; vis.add(v); G=[]
        while st:
            q=st.pop(); G.append(q.co.copy())
            for e in q.link_edges:
                w=e.other_vert(q)
                if w not in vis: vis.add(w); st.append(w)
        if len(G)>60: I.append((len(G),[round(min(g[i] for g in G),2) for i in range(3)],[round(max(g[i] for g in G),2) for i in range(3)]))
    print('#',sorted(I,reverse=True)[:8])
luz(6,(0,1,10),.2)
for o in list(bpy.data.objects):
    if o.type=='LIGHT': o.location.y=2-o.location.y; o.rotation_euler=(Vector((0,1,10))-o.location).to_track_quat('-Z','Y').to_euler()
for i,g in enumerate((180,130)): foto(f'/root/w/cara{i}.jpg',g,(1.2,.8,10.3),4.2,700,600,24,elev=0)

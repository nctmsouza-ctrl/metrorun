# zancuda.glb y porton.glb -> js/juego/bestias-cara.js: el volumen de la cabeza que el pelo no puede cruzar. Uso: python3 choque_pelo.py <ruta del .js>
# Por pieza: cuánto sobresale la piel alrededor de un eje vertical (x, z), en NT rumbos y NY alturas. Un byte por celda, 255 = `max` metros
import sys,base64,re,numpy as np
f=sys.argv[1]; sys.argv=['x','','']; exec(open(__file__.replace('choque_pelo.py','empaca.py'),encoding='utf8').read().replace('main(sys.argv[1],sys.argv[2])',''))
NT,NY=64,32
PZ={'zancuda':[dict(m='cabeza',h='cabeza',c=(0,-39.6),y=(49,66),max=8,ancho=(59.5,4.3)),dict(m='cabeza',h='quijada',c=(0,-39.6),y=(47.4,55.6),max=5)],
    'porton':[dict(m='hoja_der',h=None,c=(6.2,-40),y=(44,68),max=18),dict(m='hoja_izq',h=None,c=(-6.2,-40),y=(44,68),max=18)]}
def pieza(k,z):
    J,B=lee(k+'.glb'); hu=[J['nodes'][i]['name'] for i in J['skins'][0]['joints']]
    p=next(J['meshes'][n['mesh']]['primitives'][0] for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name']==z['m']); A=p['attributes']; g=lambda n:acc(J,B,A[n])[0]
    P=g('POSITION').astype(float); I=acc(J,B,p['indices'])[0].ravel().reshape(-1,3); j,w=g('JOINTS_0'),g('WEIGHTS_0').astype(float); du=j[np.arange(len(j)),w.argmax(1)]
    h=z['h'] or hu[np.bincount(du).argmax()]; T=P[I[(du[I]==hu.index(h)).any(1)]]; n=24; b=[(a/n,c/n) for a in range(n+1) for c in range(n+1-a)]; q=np.concatenate([T[:,0]*(1-a-c)+T[:,1]*a+T[:,2]*c for a,c in b])
    if 'ancho' in z: q=q[(q[:,1]<z['ancho'][0])|(np.abs(q[:,0])<z['ancho'][1])]      # sin orejas ni astas
    y0,y1=z['y']; q=q[(q[:,1]>y0)&(q[:,1]<y1)]; dx,dz=q[:,0]-z['c'][0],q[:,2]-z['c'][1]; r=np.hypot(dx,dz); a=(np.arctan2(dx,dz)/(2*np.pi)%1)*NT; v=(q[:,1]-y0)/(y1-y0)*(NY-1); R=np.zeros((NY,NT))
    for da in(0,1):
        for dv in(0,1): np.maximum.at(R,(np.minimum(v.astype(int)+dv,NY-1),(a.astype(int)+da)%NT),r)
    print(k,h,'radio',R.max().round(2)); s=base64.b64encode(np.ceil(np.clip(R/z['max'],0,1)*255).astype('u1').tobytes()).decode()
    return '{h:"%s",x:%g,z:%g,y:%g,a:%g,max:%g,m:%s}'%(h,*z['c'],y0,y1-y0,z['max'],'+\n'.join('"%s"'%s[i:i+1400] for i in range(0,len(s),1400)))
s=open(f,encoding='utf8').read(); a=s.index('/*datos*/')+9; b=s.index('/*fin*/')
open(f,'w',encoding='utf8').write(s[:a]+',\n'.join(k+':[\n'+',\n'.join(pieza(k,z) for z in L)+']' for k,L in PZ.items())+s[b:])

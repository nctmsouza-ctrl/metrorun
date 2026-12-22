# Texturas de Poly Haven (CC0) -> color, relieve y aspereza con desgaste propio -> img/tex/edificios/, que lee js/mundo/edificios-fotos.js
# El desgaste ancho (mugre, chorreos, oxido) no va aqui: lo pinta edificios-fotos.js por posicion, para que no se repita.
# Uso: desde tools/texturas: edificios.py [nombre...] (sin nombres, todas). Baja lo que falte a tools/texturas/fotos/ph (fuera de git).
from lib import *
import os,sys,urllib.request
D='fotos/ph';O='../../img/tex/edificios';os.makedirs(D,exist_ok=True);os.makedirs(O,exist_ok=True)
def baja(n,m):
    f=f'{D}/{n}_{m}.jpg'
    if not os.path.exists(f):
        q=urllib.request.Request(f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{n}/{n}_{m}_1k.jpg',headers={'User-Agent':'texture-fetch'})
        open(f,'wb').write(urllib.request.urlopen(q,timeout=30).read())
    return Image.open(f).convert('RGB')
# nombre: foto, color promedio y aspereza media de la textura que reemplaza (asi no se mueve la luz), color de la foto que queda,
#         contraste, mugre, chorreos, oxido
L=dict(estuco=('plastered_wall_03','cdc9c2',.91,.35,1.1,.03,0,0),hormigon=('concrete_wall_008','8c8a86',.92,.4,1.5,.03,0,0),
  zinc=('corrugated_iron_03','7c7a7a',.58,.3,1.2,.02,0,0),membrana=('tarred_gravel','3a3938',.95,.5,1.1,.07,0,0),
  ladrillo=('red_brick','99563e',.88,.8,1.35,0,0,0),pintura=('painted_plaster_wall','e4e2dd',.9,.3,.7,.04,0,0),cortina=('painted_metal_shutter','d0d0d0',.5,.3,1.1,.05,.12,0),
  fierro=('green_metal_rust','d0d2d4',.55,.25,1.2,.02,0,0),teja=('clay_roof_tiles_03','773923',.78,.8,1.15,.05,0,0),
  metal=('blue_metal_plate','cfd1d4',.45,.04,1.1,.02,0,0),madera=('oak_wood_planks','cdc3b7',.55,.35,1.1,.02,0,0),parquet=('oak_wood_planks','8b5d37',.43,.8,1.2,.05,0,0),
  ceramica=('floor_tiles_06','c4bbae',.35,.3,1,.03,0,0))
GRIS=dict(teja='a8a8a8',ladrillo='a1a1a1',parquet='aeaeae') # copia sin color, para lo que se pinta con el color de cada pieza (Templo y techos): nombre-gris
def ceramica(a,q,r): # piso de 40 cm: 4 x 4 piezas, cada una otro recorte de las baldosas claras u oscuras de la foto, emparejadas, con su junta
    n=4;t=S//n;y,x=np.mgrid[0:t,0:t]+.5;e=np.minimum(np.minimum(x,t-x),np.minimum(y,t-y))+ruido(t,t,4,.5);h=np.clip((e-2.5)/3,0,1)
    A=np.zeros_like(a);N=np.zeros_like(a);Q=np.zeros_like(a);H=np.zeros((S,S),np.float32)
    for i in range(n):
        for j in range(n):
            u=int((R.integers(0,4)*.25+.03)*S);v=int((R.integers(0,3)*.25+.21)*S);w=int(S*.19);z=lambda m:arr(img(m[v:v+w,u:u+w]).resize((t,t),Image.LANCZOS));c=z(a);k=c.mean((0,1));s=np.s_[j*t:(j+1)*t,i*t:(i+1)*t]
            A[s]=((c-k)*.8+.74+R.uniform(-.035,.035))*(.62+.38*h)[...,None];N[s]=z(q)*2-1;Q[s]=np.maximum(z(r),(1-h)[...,None]);H[s]=h
    N[...,0]-=(np.roll(H,-1,1)-np.roll(H,1,1))*.9;N[...,1]+=(np.roll(H,-1,0)-np.roll(H,1,0))*.9;N/=np.linalg.norm(N,axis=2,keepdims=True);return A,N*.5+.5,Q
for k,(n,hx,ro,sat,con,mu,ch,ox) in L.items():
    if sys.argv[1:] and k not in sys.argv[1:]:continue
    a=arr(baja(n,'diff'));S=a.shape[0];q=arr(baja(n,'nor_gl'));r=arr(baja(n,'rough'))
    if k=='parquet':a,q,r=np.rot90(a),np.rot90(q)[...,[1,0,2]]*[-1,1,1]+[1,0,0],np.rot90(r) # tablas a lo largo
    if k=='ceramica':a,q,r=ceramica(a,q,r)
    g=a.mean((0,1));a=np.clip((a-g)*con+g,0,1)
    if k in('ladrillo','teja','metal','madera','parquet'):a=plano(a,120) # sin manchas anchas: se notaban repetidas
    if mu:a=mugre(a,mu,60)
    if ch:a*=(1-chorreo(S,S,22,ch))[...,None]
    if ox: # manchones de oxido
        m=np.clip((ruido(S,S,45)*.7+ruido(S,S,6)*.3-.95)*1.5,0,.7)[...,None];l=a.mean(2,keepdims=True);ox_=l/l.mean()*np.array([.36,.23,.16])
    a=media(a,hx,sat)
    if ox:a=a*(1-m)+ox_*m;a=np.clip(a*(sum(int(hx[i:i+2],16) for i in(0,2,4))/765/a.mean()),0,1)
    img(a).save(f'{O}/{k}.jpg',quality=86)
    if k in GRIS:img(media(a,GRIS[k],0)).save(f'{O}/{k}-gris.jpg',quality=86)
    img(q).resize((512,512),Image.LANCZOS).save(f'{O}/{k}-relieve.jpg',quality=90)
    r=arr(img(r).resize((512,512),Image.LANCZOS)).mean(2);r=np.clip((r-r.mean())*.8+ro,.12,1)
    Image.fromarray((r*255).astype(np.uint8)).save(f'{O}/{k}-rugosidad.jpg',quality=85)
    print(k,(a.mean((0,1))*255).round(),'desv',round(float(a.std()*255)))

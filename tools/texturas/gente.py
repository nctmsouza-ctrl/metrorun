# Trama de las telas y el cuero de la gente del lore, con fotos de Poly Haven (CC0) -> modelos/trajes/trama.js, que lee js/juego/gente-trama.js
# Uso: desde tools/texturas. Baja lo que falte a tools/texturas/fotos/ph (fuera de git). Cuatro cuadros (tela, mezclilla, punto y cuero) de 512 px, uno sobre otro, que se repiten sin corte:
# rojo y verde = relieve, azul = claros y oscuros del tejido (128 = parejo). Van dentro de un .js para que sirvan abriendo index.html con doble clic.
from lib import *
import os,io,base64,urllib.request
from PIL import ImageFilter
D='fotos/ph';os.makedirs(D,exist_ok=True);L=512;B=96
def baja(n,m):
    f=f'{D}/{n}_{m}.jpg'
    if not os.path.exists(f):
        q=urllib.request.Request(f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{n}/{n}_{m}_1k.jpg',headers={'User-Agent':'texture-fetch'})
        open(f,'wb').write(urllib.request.urlopen(q,timeout=30).read())
    return np.asarray(Image.open(f).convert('RGB'),np.float32)/255
def ancho(a,r): return np.asarray(Image.fromarray(np.uint8(np.clip(a,0,1)*255)).filter(ImageFilter.GaussianBlur(r)),np.float32)/255
def une(a):   # recorte de L+B que se repite: la franja que sobra se funde con el borde contrario (coseno: no pierde contraste en el cruce)
    t=np.linspace(0,np.pi/2,B)[:,None,None]
    for _ in range(2): b=a[:L].copy();b[:B]=a[:B]*np.sin(t)+a[L:L+B]*np.cos(t);a=b.transpose(1,0,2)
    return a
R=[]
for n,x,y,radio,rel,luz in (('rough_linen',0,0,14,.2,.13),('denim_fabric_04',0,0,14,.2,.15),('knitted_fleece',0,0,14,.24,.14),('fabric_leather_02',416,300,40,.2,.13)):
    x=min(x,1024-L-B);y=min(y,1024-L-B)
    s=np.s_[y:y+L+B,x:x+L+B];c=baja(n,'diff')[s].mean(2);h=baja(n,'nor_gl')[s][...,:2]
    c=c-ancho(c,radio);h=np.stack([h[...,i]-ancho(h[...,i],radio) for i in (0,1)],2)   # solo el detalle: sin manchones ni pliegues de la muestra
    a=une(np.dstack([h/h.std()*rel,c/c.std()*luz]));print(n,a.std((0,1)).round(3));R.append(np.clip(a*.5+.5,0,1))
im=Image.fromarray(np.uint8(np.concatenate(R)*255));b=io.BytesIO();im.save(b,'JPEG',quality=84,subsampling=0)
open('../../modelos/trajes/trama.js','w').write('/* Metrorunners · modelos/trajes/trama.js — hecho por tools/texturas/gente.py; no editar. Fotos CC0 de Poly Haven: ver docs/personajes.md. */\n"use strict";\nconst GENTE_TRAMA="data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()+'";\n')
print(len(b.getvalue())//1024,'KB')

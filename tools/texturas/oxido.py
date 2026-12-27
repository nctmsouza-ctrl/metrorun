# Óxido de foto para todo metal de la ciudad (Poly Haven, CC0) -> img/tex/edificios/oxido.jpg, que lee js/mundo/edificios-fotos.js (OXI)
# rojo: dónde el óxido se comió la pintura · verde: picaduras sueltas · azul: grano del óxido. Uso: desde tools/texturas
from lib import *
import os,urllib.request
from scipy import ndimage as nd
D='fotos/ph';os.makedirs(D,exist_ok=True)
def baja(n):
    f=f'{D}/{n}_diff.jpg'
    if not os.path.exists(f):
        q=urllib.request.Request(f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{n}/{n}_diff_1k.jpg',headers={'User-Agent':'texture-fetch'})
        open(f,'wb').write(urllib.request.urlopen(q,timeout=30).read())
    return np.asarray(Image.open(f).convert('RGB').resize((1024,1024)),np.float32)/255
def pareja(a): # cada valor sale igual de seguido: el umbral dice qué parte queda oxidada
    o=a.ravel().argsort(kind='stable');r=np.empty(a.size,np.float32);r[o]=np.linspace(0,1,a.size);return r.reshape(a.shape)
suave=lambda a,s:nd.gaussian_filter(a,s,mode='wrap')
a=baja('rusty_metal_04');r=1-a.mean(2);r=pareja(r-suave(r,120)*.6+suave(r,5)*.8) # sin la mancha ancha de la foto, y con los trozos juntos
b=baja('rusty_metal_02');g=b[...,0]-b[...,2];g=pareja(g-suave(g,60)*.7)
c=baja('rust_coarse_01').mean(2);c=pareja(c-suave(c,40)*.8+.5*(a.mean(2)-suave(a.mean(2),12)))
Image.fromarray((np.dstack([r,g,c])*255).astype(np.uint8)).save('../../img/tex/edificios/oxido.jpg',quality=88,subsampling=0)

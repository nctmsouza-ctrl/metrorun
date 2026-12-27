# Nubes de foto para el cielo (Poly Haven, «Overcast Soil (Pure Sky)», CC0) -> img/tex/nubes.jpg, que lee js/mundo/cielo.js
# La cúpula vista desde abajo: centro, el cenit; borde del círculo, el horizonte (uv = xz/(1+y)/2 + 1/2), sin costura.
# Solo claros y oscuros, sin el sol ni el degradado de la foto: los colores y la hora los pone el juego. Uso: desde tools/texturas
from lib import *
import os,urllib.request
from scipy import ndimage as nd
N=2048;D='fotos/ph';os.makedirs(D,exist_ok=True);F=f'{D}/overcast_soil_puresky_4k.hdr'
if not os.path.exists(F):
    q=urllib.request.Request('https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/overcast_soil_puresky_4k.hdr',headers={'User-Agent':'texture-fetch'})
    open(F,'wb').write(urllib.request.urlopen(q,timeout=90).read())
def cielo(f): # mitad de arriba de un .hdr (RGBE comprimido por filas)
    d=open(f,'rb').read();i=d.index(b'\n\n')+2;j=d.index(b'\n',i);t=d[i:j].split();h,w=int(t[1])//2+8,int(t[3]);p=j+1;o=np.zeros((h,4,w),np.uint8)
    for y in range(h):
        p+=4
        for c in range(4):
            x=0
            while x<w:
                n=d[p]
                if n>128:n-=128;o[y,c,x:x+n]=d[p+1];p+=2
                else:o[y,c,x:x+n]=np.frombuffer(d,np.uint8,n,p+1);p+=n+1
                x+=n
    return (o[:,:3].mean(1)*np.exp2(o[:,3].astype(np.float32)-136)).astype(np.float32),w
a,w=cielo(F)
y,x=np.mgrid[0:N,0:N].astype(np.float32);x=(x+.5)/N*2-1;y=(y+.5)/N*2-1;r=np.minimum(np.hypot(x,y),1.02)
alto=np.pi/2-2*np.arctan(r);az=np.arctan2(y,x)
g=np.log(np.maximum(nd.map_coordinates(a,[(.5-alto/np.pi)*w/2-.5,(az/(2*np.pi)+.5)*w-.5],order=1,mode='grid-wrap'),1e-4))
b=np.minimum((r*160).astype(int),163);n=np.bincount(b.ravel(),minlength=164);p=np.bincount(b.ravel(),g.ravel(),164)/np.maximum(n,1);g=g-np.interp(r*160-.5,np.arange(164),nd.gaussian_filter1d(p,2)).astype(np.float32) # sin la franja oscura del horizonte de la foto
def ancho(b,s):k=8;return nd.zoom(nd.gaussian_filter(b.reshape(N//k,k,N//k,k).mean((1,3)),s/k,mode='nearest'),k,order=1)
m=ancho(g,190);g=g-m;s=np.sqrt(ancho(g*g,260));g=g/np.maximum(s,.05) # misma fuerza de nube en todo el cielo
c=r<1;q=np.sort(g[c]);g=np.interp(g,q[::499],np.linspace(0,1,len(q[::499]))) # reparto parejo de claros y oscuros
Image.fromarray((np.clip(g*.94+.03,0,1)*255).astype(np.uint8)).save('../../img/tex/nubes.jpg',quality=88)

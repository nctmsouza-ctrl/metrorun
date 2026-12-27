# Estuco que se cae a pedazos (Poly Haven, CC0) -> img/tex/edificios/cascaron.jpg, que lee js/mundo/edificios-fotos.js (CASC)
# rojo: dónde ya se cayó (emparejado: el umbral dice qué parte falta) · verde: trizaduras de la pintura · azul: grano de lo que queda a la vista. Uso: desde tools/texturas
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
def pareja(a):
    o=a.ravel().argsort(kind='stable');r=np.empty(a.size,np.float32);r[o]=np.linspace(0,1,a.size);return r.reshape(a.shape)
suave=lambda a,s:nd.gaussian_filter(a,s,mode='wrap')
a=baja('damaged_plaster');l=a.mean(2);t=(a[...,0]-a[...,2])/np.maximum(l,.08);z=lambda q:(q-q.mean())/q.std()
t=z(suave(t,1))-.9*z(suave(l,1)) # el ladrillo a la vista es lo más rojo y oscuro
y,x=np.mgrid[-7:8,-7:8];t=nd.grey_opening(nd.grey_closing(t,footprint=x*x+y*y<50,mode='wrap'),footprint=x*x+y*y<17,mode='wrap') # las juntas quedan dentro del hueco y las motas se van
r=pareja(suave(t,1.5)+.5*suave(t,14)-.35*z(l-suave(l,4))*.35)
b=baja('peeling_painted_wall');m=b.mean(2);g=np.clip((suave(m,14)-suave(m,.8)-.025)*7,0,1)
c=np.clip(.5+(l-suave(l,40))*1.7,0,1)
Image.fromarray((np.dstack([r,g,c])*255).astype(np.uint8)).save('../../img/tex/edificios/cascaron.jpg',quality=88,subsampling=0)

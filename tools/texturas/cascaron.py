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
a=baja('damaged_plaster');l=a.mean(2);z=lambda q:(q-q.mean())/q.std()
# el estuco se cae por placas: cada trizadura separa un pedazo, y se sueltan juntos los vecinos. Sacado directo de la foto salía con la forma de los ladrillos, en bloques
R=np.random.default_rng(58);N=1024;y,x=np.mgrid[0:N,0:N].astype(np.float32)
def nube(s,o=1):return z(sum(z(suave(R.standard_normal((N,N)),s/2**k))*.55**k for k in range(o)))
def placas(n,torcido): # Voronoi que calza en los bordes, con las celdas torcidas: valor de la placa y distancia a su canto
    from scipy.spatial import cKDTree
    P=R.random((n,2))*N;Q=np.vstack([P+[i*N,j*N] for i in(-1,0,1) for j in(-1,0,1)]);v=R.standard_normal(n)
    d,i=cKDTree(Q).query(np.dstack([x+torcido*nube(30,4)+torcido*.3*nube(5,2),y+torcido*nube(30,4)+torcido*.3*nube(5,2)]),k=2,workers=-1);return v[i[...,0]%n],d[...,1]-d[...,0]
g1,c1=placas(150,13);g2,c2=placas(1300,6)
r=pareja(suave(1.25*nube(75,3)+.75*g1+.36*g2,1.1)+.16*nube(9,3)+.035*z(l-suave(l,4)))
b=baja('peeling_painted_wall');m=b.mean(2);g=np.clip((suave(m,14)-suave(m,.8)-.025)*7,0,1)
c=np.clip(.5+(l-suave(l,40))*1.7,0,1)
Image.fromarray((np.dstack([r,g,c])*255).astype(np.uint8)).save('../../img/tex/edificios/cascaron.jpg',quality=95,subsampling=0)

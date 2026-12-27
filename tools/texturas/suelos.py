# Calzada y pastelones de vereda con fotos de Poly Haven (CC0) -> img/tex/suelos/, que lee js/mundo/suelos-fotos.js
# Uso: desde tools/texturas. Baja lo que falte a tools/texturas/fotos/ph (fuera de git). El desgaste ancho lo pinta veredas-acabado.js por posición.
from lib import *
import os,urllib.request
D='fotos/ph';O='../../img/tex/suelos';os.makedirs(D,exist_ok=True);os.makedirs(O,exist_ok=True)
def baja(n,m):
    f=f'{D}/{n}_{m}.jpg'
    if not os.path.exists(f):
        q=urllib.request.Request(f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{n}/{n}_{m}_1k.jpg',headers={'User-Agent':'texture-fetch'})
        open(f,'wb').write(urllib.request.urlopen(q,timeout=30).read())
    return arr(Image.open(f).convert('RGB'))
def guarda(k,a,n):
    img(a).save(f'{O}/{k}.jpg',quality=86);img(n*.5+.5).save(f'{O}/{k}-relieve.jpg',quality=90);print(k,(a.mean((0,1))*255).round(),'desv',round(float(a.std()*255)))
# pasto, tierra y maicillo: también en gris, con el promedio de la textura que reemplazan; el color lo da cada pieza y los manchones, veredas-acabado.js
for k,n,c,m in (('pasto','sparse_grass',1.5,'7d7d7d'),('tierra','brown_mud_dry',.7,'989898'),('maicillo','gravel_floor_02',.8,'b8b8b8')):
    a=plano(baja(n,'diff'),70);g=a.mean((0,1));guarda(k,media(np.clip((a-g)*c+g,0,1),m,.22 if k!='maicillo' else 0),baja(n,'nor_gl')*2-1)
# calzada: gris medio (el tono oscuro lo da el material, así la misma imagen sirve para los parches claros)
a=plano(baja('worn_asphalt','diff'),90);g=a.mean((0,1));guarda('calzada',media(np.clip((a-g)*1.3+g,0,1),'959595',.2),baja('worn_asphalt','nor_gl')*2-1)
# pastelones: 4 x 4 de 50 cm en la misma grilla que pinta veredas-acabado.js; cada uno es otro recorte de hormigón
S=1024;n=4;t=S//n;F=[]
for k,con in (('granular_concrete',1.5),('dirty_concrete',.8)):
    d=baja(k,'diff');m=d.mean((0,1));l=(d-m)*con;F.append((l*.45+l.mean(2,keepdims=True)*.55,baja(k,'nor_gl')*2-1))
y,x=np.mgrid[0:t,0:t]+.5
C=np.zeros((S,S,3),np.float32);N=np.zeros((S,S,3),np.float32);H=np.zeros((S,S),np.float32)
for i in range(n):
    for j in range(n):
        f,q=F[0 if R.random()<.5 else 1];u,v=R.integers(0,1024-t,2);c,b=f[v:v+t,u:u+t],q[v:v+t,u:u+t].copy()
        if R.random()<.5:c,b=c[:,::-1],b[:,::-1]*[-1,1,1]
        if R.random()<.5:c,b=c[::-1],b[::-1]*[1,-1,1]
        e=np.minimum(np.minimum(x,t-x),np.minimum(y,t-y));e=e+ruido(t,t,3,1.1)+ruido(t,t,9,1.2) # borde mordido
        for _ in range(R.integers(0,3)): # canto saltado
            w=R.uniform(0,t);z=[(w,0),(w,t),(0,w),(t,w)][R.integers(4)];e=np.minimum(e,np.hypot(x-z[0],y-z[1])-R.uniform(5,16)+ruido(t,t,3,2))
        h=np.clip((e-4)/6,0,1);h=h*h*(3-2*h);s=np.s_[j*t:(j+1)*t,i*t:(i+1)*t]
        C[s]=(c+.74+R.uniform(-.045,.045))*(.34+.66*h)[...,None]*(1-.16*np.exp(-np.maximum(e-8,0)/9))[...,None];N[s]=b;H[s]=h
gx=(np.roll(H,-1,1)-np.roll(H,1,1))*2.2;gy=(np.roll(H,-1,0)-np.roll(H,1,0))*2.2
N[...,0]-=gx;N[...,1]+=gy;N/=np.linalg.norm(N,axis=2,keepdims=True)
guarda('pastelon',media(C,'bbbbbb',.5),N)
# trizaduras.jpg, solo lo hundido de cada foto: rojo, hormigón partido en trozos; verde, grietas largas de asfalto. La lee el sombreado de la calzada
def hundido(n,anch,lo,hi):
    g=baja(n,'diff').mean(2);from scipy import ndimage as nd;return np.clip((nd.gaussian_filter(g,anch,mode='wrap')-g-lo)/(hi-lo),0,1)
r=hundido('cracked_concrete',26,.05,.2);v=hundido('asphalt_02',30,.1,.24);Image.fromarray((np.dstack([r,v,r*0])*255).astype(np.uint8)).save(f'{O}/trizaduras.jpg',quality=88)

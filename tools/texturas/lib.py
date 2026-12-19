import numpy as np
from PIL import Image,ImageOps,ImageFilter
def foto(x):return ImageOps.exif_transpose(Image.open(f'fotos/{x}.jpg')).convert('RGB')
def recta(x,q,W,H): # q: ai, ad, bd, bi en px de la foto -> rectangulo
    A=[];B=[]
    for (u,v),(X,Y) in zip([(0,0),(W,0),(W,H),(0,H)],q):
        A+= [[u,v,1,0,0,0,-X*u,-X*v],[0,0,0,u,v,1,-Y*u,-Y*v]];B+=[X,Y]
    return foto(x).transform((W,H),Image.PERSPECTIVE,np.linalg.solve(np.array(A,float),np.array(B,float)),Image.BICUBIC)
R=np.random.default_rng(117)
arr=lambda im:np.asarray(im,np.float32)/255
img=lambda a:Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
def blur(a,s): # borroso con vuelta, por FFT
    h,w=a.shape[:2];fy=np.fft.fftfreq(h)[:,None];fx=np.fft.fftfreq(w)[None];k=np.exp(-2*(np.pi*s)**2*(fx*fx+fy*fy))
    if a.ndim==2:return np.fft.ifft2(np.fft.fft2(a)*k).real.astype(np.float32)
    return np.stack([blur(a[...,c],s) for c in range(a.shape[2])],-1)
def plano(a,s): # quita la luz de la foto y deja el detalle
    m=a.mean((0,1));p=np.pad(a,((s*2,)*2,(s*2,)*2,(0,0)),'reflect');b=blur(p,s)[s*2:-s*2,s*2:-s*2];return np.clip(a/np.maximum(b,.02)*m,0,1.5)
def ruido(h,w,s,e=1):
    n=blur(R.standard_normal((h,w)).astype(np.float32),s);n=(n-n.mean())/n.std();return n*e
def media(a,hexa,sat=1): # promedio = el del juego, para no mover la luz; sat = cuanto color de la foto queda
    t=np.array([int(hexa[i:i+2],16)/255 for i in(0,2,4)]);l=a.mean(2,keepdims=True);a=l+(a-l)*sat
    return np.clip(a*(t/a.mean((0,1))*(1-.5*sat)+t.mean()/a.mean()*.5*sat),0,1)
def mugre(a,f=.18,s=40):
    h,w=a.shape[:2];n=np.clip(ruido(h,w,s)*.6+ruido(h,w,s/4)*.4,0,3);return a*(1-np.clip(n*f,0,.6))[...,None]
def chorreo(h,w,n,f):
    o=np.zeros((h,w),np.float32)
    for _ in range(n):
        x=R.integers(0,w);b=R.integers(2,9);l=int(R.uniform(.2,.9)*h);y=R.integers(0,h);k=np.linspace(1,0,l)*R.uniform(.3,1)*f
        for d in range(b):o[(y+np.arange(l))%h,(x+d)%w]=np.maximum(o[(y+np.arange(l))%h,(x+d)%w],k*np.sin((d+.5)/b*3.14))
    return blur(o,1.2)

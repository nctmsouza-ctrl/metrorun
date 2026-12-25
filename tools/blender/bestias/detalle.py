"""Cuatro baldosas de detalle (piel, carne, hueso, tela): r,g = inclinación · b = hondura y mancha. Escaneos CC0 de Poly Haven + pliegues y poros propios."""
import numpy as np; from PIL import Image; from scipy.ndimage import gaussian_filter; from scipy.spatial import cKDTree
S=1024; D='/root/tx/d/'; W='wrap'; rn=np.random.RandomState(3)
im=lambda n,m:np.asarray(Image.open(f'{D}{n}_{m}.jpg').convert(m if m=='L' else 'RGB').resize((S,S),Image.LANCZOS),'f4')/255
def esc(n,vuelta=False):
    c=np.asarray(Image.open(f'{D}{n}_diff.jpg').convert('L').resize((S,S),Image.LANCZOS),'f4')/255; k=np.asarray(Image.open(f'{D}{n}_nor_gl.jpg').convert('RGB').resize((S,S),Image.LANCZOS),'f4')/255*2-1
    h=c-gaussian_filter(c,60,mode=W); h/=h.std()+1e-6; return np.clip(h,-3,3),k[...,0],k[...,1]
def onda(f,sem,o=4):   # ruido que calza en los bordes
    r=np.random.RandomState(sem); q=np.fft.rfft2(r.normal(size=(S,S))); u=np.fft.fftfreq(S)[:,None]*S; v=np.fft.rfftfreq(S)[None]*S; d=np.hypot(u,v); a=np.fft.irfft2(q*np.exp(-(d/f)**2)); return a/a.std()
def celdas(n,def_,sem,ax=(1,1)):   # pliegues de cuero: borde entre celdas
    r=np.random.RandomState(sem); p=r.rand(n,2); P=np.vstack([p+[i,j] for i in(-1,0,1) for j in(-1,0,1)]); y,x=np.mgrid[0:S,0:S]/S; x=x+onda(9,sem+1)*def_; y=y+onda(9,sem+2)*def_
    d,_=cKDTree(P*ax).query(np.stack([x.ravel()*ax[0],y.ravel()*ax[1]],1),k=2,workers=4); return ((d[:,1]-d[:,0])*np.sqrt(n)).reshape(S,S)
def sal(n,h,nx,ny,k,cav):
    gy,gx=np.gradient(np.pad(h,8,mode='wrap')); gx,gy=gx[8:-8,8:-8],gy[8:-8,8:-8]; nx=nx-gx*k; ny=ny+gy*k; l=np.sqrt(1+nx*nx+ny*ny); cav=cav-gaussian_filter(cav,90,mode=W); cav=np.clip(.5+.17*cav/cav.std(),.03,.97)
    Image.fromarray(np.round(np.dstack([nx/l*.5+.5,ny/l*.5+.5,cav]).clip(0,1)*255).astype('u1')).save(f'pag3/det{n}.jpg',quality=91,subsampling=0); return cav
# 0 piel: cuero grueso, dos órdenes de pliegue, poros
a=np.clip(celdas(130,.012,1,(1,.72))/.30,0,1)**.6; b=np.clip(celdas(1500,.006,2)/.34,0,1)**.7; h,nx,ny=esc('trident_maple_bark'); po=np.clip(onda(150,5)-1.7,0,2); H=a*1.0+b*.42*(.35+.65*a)+h*.05-po*.25+onda(26,6)*.05; c0=sal(0,H,nx*.5,ny*.5,7,a*.9+b*.5+h*.22-po*.4)
# 1 carne: fibras largas, tendones pálidos, coágulos
h,nx,ny=esc('japanese_camphor_bark'); h2,x2,y2=esc('eucalyptus_bark'); f=np.fft.irfft2(np.fft.rfft2(np.random.RandomState(8).normal(size=(S,S)))*np.exp(-((np.fft.fftfreq(S)[:,None]*S/7)**2))*np.exp(-(np.fft.rfftfreq(S)[None]*S/130)**2)); f/=f.std(); y,x=np.mgrid[0:S,0:S]; from scipy.ndimage import map_coordinates as mc; dx=onda(5,31)*26+onda(14,32)*7; T=lambda A:mc(A,[y,x+dx],order=1,mode='grid-wrap'); f,h,h2=T(f),T(h),T(h2); H=(.30*f+h*.10)*(.6+.4*np.clip(onda(6,33)+.6,0,1.4)); c1=sal(1,H,T(nx)*.4+T(x2)*.4,T(ny)*.3+T(y2)*.3,5,f*.7+h*.35+h2*.3)
# 2 hueso: grietas, poros y vetas
h,nx,ny=esc('rock_boulder_cracked'); h2,x2,y2=esc('sandstone_cracks'); g=1-np.clip(celdas(38,.02,11,(1,.5))/.045,0,1); g*=np.clip(onda(7,12)*.8+.5,0,1); po=np.clip(onda(110,13)-1.45,0,2)*np.clip(onda(6,14)+.6,0,1); f=np.fft.irfft2(np.fft.rfft2(np.random.RandomState(9).normal(size=(S,S)))*np.exp(-((np.fft.fftfreq(S)[:,None]*S/5)**2))*np.exp(-(np.fft.rfftfreq(S)[None]*S/90)**2)); f/=f.std(); H=-g*1.1-po*.5+f*.07+h2*.05; c2=sal(2,H,nx*.55+x2*.35,ny*.55+y2*.35,6,h*.55+h2*.35-g*3-po*1.5+f*.25)
# 3 tela: arpillera gastada
h,nx,ny=esc('rough_linen'); h2,x2,y2=esc('hessian_230'); c3=sal(3,h*.05+onda(12,15)*.3,nx*.9,ny*.9,4,h*.8+onda(10,16)*.22)
Image.fromarray(np.hstack([np.asarray(Image.open(f'pag3/det{i}.jpg').resize((480,480))) for i in range(4)])).save('m.jpg')

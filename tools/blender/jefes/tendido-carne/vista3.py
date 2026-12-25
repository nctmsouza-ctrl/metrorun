# vista en colores de varias esculturas juntas (carne, cable, loza, madera, luz): vista3.cjs las pinta en Chrome
import numpy as np,json,subprocess
from scipy.spatial import cKDTree as KD; from scipy.ndimage import map_coordinates; from skimage.measure import marching_cubes; from PIL import Image
from chico import *
def malla(E,nom,col,AS=None):
    if E.D.min()>=0: return False
    v,f,_,_=marching_cubes(E.D,0.0); X=v*E.h+E.mn; n=normales(X,f); g=map_coordinates(E.D,(v+n).T,order=1,mode='nearest').mean(); n=n if g>0 else -n; c=np.tile(np.array(col,'f4'),(len(v),1))
    if AS is not None:
        o=np.clip(sum(np.clip(map_coordinates(E.D,(v+n*k/E.h).T,order=1,mode='constant',cval=4)/k,0,1) for k in(.8,1.8,3.6))/3,0,1); r=ruido3(X*.12+3)+.5*ruido3(X*.5+9); w=np.clip((o-.45)/.5,0,1)[:,None]; c=np.array((.085,.032,.028))*(1-w)+np.array((.44,.385,.33))*w; c*=(1+.22*r)[:,None]; z=np.clip((13-X[:,2])/12+r*.25,0,.9)[:,None]; c=c*(1-z)+c*np.array((.16,.13,.13))*z
        q=np.concatenate([suave(a,3) if len(a)<5 else np.asarray(a) for a,_ in AS]); d=KD(q).query(X)[0]; h=np.clip(1.1-d,0,1)[:,None]*.8; c=c*(1-h)+np.array((.50,.44,.33))*h
    for k,a in(('p',np.c_[X[:,0],X[:,2],-X[:,1]]),('n',np.c_[n[:,0],n[:,2],-n[:,1]]),('c',np.clip(c,0,1))): a.astype('f4').tofile(f'/tmp/v_{nom}.{k}')
    f.astype('u4').tofile(f'/tmp/v_{nom}.f'); return True
def colores(nom,C,otras,AS,ANG,LUZ,PER,W=900,H=760):
    pa=[]
    for E,col,q,a in[(C,(.4,.35,.3),dict(r=.52,b=.25),AS)]+[(*x,None) for x in otras]:
        if malla(E,f'{nom}{len(pa)}',col,a): pa.append(q)
    json.dump(dict(partes=pa,ang=ANG,w=W,h=H,persona=PER,luz=[[*map(float,b),160.] for b,_ in LUZ]),open(f'/tmp/v_{nom}.json','w')); r=subprocess.run(['node','/root/w/vista3.cjs',nom],capture_output=True,text=True); print(r.stdout,r.stderr[:400])
    I=[Image.open(f'/tmp/v_{nom}_{i}.jpg') for i in range(len(ANG))]; w,h=I[0].size; k=2 if len(I)<5 else 3; Z=Image.new('RGB',(w*k,h*((len(I)+k-1)//k))); [Z.paste(m,(i%k*w,i//k*h)) for i,m in enumerate(I)]; Z.save(f'/tmp/v_{nom}.jpg',quality=88)

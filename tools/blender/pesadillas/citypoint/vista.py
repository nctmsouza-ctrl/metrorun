# vista previa: guarda la malla gruesa de un Campo y la pinta de greda desde varios lados (three en Chrome)
import numpy as np,subprocess,json,os
from skimage.measure import marching_cubes
def vista(C,nom,ang,W=700,H=620,zona=None):
    v,f,n,_=marching_cubes(C.D,0.0); P=(v*C.h+C.mn).astype('f4'); P=np.c_[P[:,0],P[:,2],-P[:,1]].astype('f4'); P.tofile(f'/tmp/v_{nom}.p'); f.astype('u4').tofile(f'/tmp/v_{nom}.f'); json.dump(dict(ang=ang,w=W,h=H),open(f'/tmp/v_{nom}.json','w')); print(subprocess.run(['node','/root/w/vista.cjs',nom],capture_output=True,text=True).stdout)

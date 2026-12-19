import numpy as np
from PIL import Image,ImageOps,ImageFilter
def foto(x):return ImageOps.exif_transpose(Image.open(f'fotos/{x}.jpg')).convert('RGB')
def recta(x,q,W,H): # q: ai, ad, bd, bi en px de la foto -> rectangulo
    A=[];B=[]
    for (u,v),(X,Y) in zip([(0,0),(W,0),(W,H),(0,H)],q):
        A+= [[u,v,1,0,0,0,-X*u,-X*v],[0,0,0,u,v,1,-Y*u,-Y*v]];B+=[X,Y]
    return foto(x).transform((W,H),Image.PERSPECTIVE,np.linalg.solve(np.array(A,float),np.array(B,float)),Image.BICUBIC)

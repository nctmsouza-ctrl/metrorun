# GLB de las bestias -> modelos/bestias/<n>.bin: cabecera JSON + geometría apretada (deflate) + texturas webp tal cual
import json,struct,sys,zlib,numpy as np,os
def lee(f):
    d=open(f,'rb').read();n=struct.unpack('<I',d[12:16])[0];J=json.loads(d[20:20+n]);B=d[28+n:];return J,B
T={5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32,5120:np.int8};K={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(J,B,i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t=T[a['componentType']];k=K[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride',0) or np.dtype(t).itemsize*k
    r=np.frombuffer(B,np.uint8,(a['count']-1)*s+np.dtype(t).itemsize*k,o)
    r=np.lib.stride_tricks.as_strided(r,(a['count'],np.dtype(t).itemsize*k),(s,1)).copy().view(t).reshape(-1,k);return r,a
def oct(n):
    n=n.copy();n[np.abs(n).sum(1)==0]=(0,1,0);n=n/np.abs(n).sum(1,keepdims=True);x,y,z=n.T;s=lambda a:np.where(a<0,-1,1);X=np.where(z<0,(1-abs(y))*s(x),x);Y=np.where(z<0,(1-abs(x))*s(y),y);return np.stack([X,Y],1)
def capa(a): # diferencias por columna, bytes altos y bajos aparte
    a=a.astype(np.int64);d=np.diff(a,axis=0,prepend=0);z=((d<<1)^(d>>63))&0xffff if False else (d&0xffff)
    z=z.astype(np.uint16);out=b''
    for c in range(z.shape[1]):out+=(z[:,c]&255).astype(np.uint8).tobytes()+(z[:,c]>>8).astype(np.uint8).tobytes()
    return out
def main(src,dst):
    J,B=lee(src);sk=J['skins'][0];huesos=[J['nodes'][i]['name'] for i in sk['joints']];M=[];geo=b'';
    for nd in J['nodes']:
        if 'mesh' not in nd:continue
        m=J['meshes'][nd['mesh']]
        for p in m['primitives']:
            A=p['attributes'];P,_=acc(J,B,A['POSITION']);N,_=acc(J,B,A['NORMAL']);U,_=acc(J,B,A['TEXCOORD_0']);S,_=acc(J,B,A['JOINTS_0']);W,_=acc(J,B,A['WEIGHTS_0']);I,_=acc(J,B,p['indices']);I=I.ravel().astype(np.int64)
            # orden de uso: vértices vecinos quedan juntos y las diferencias son chicas
            _,f=np.unique(I,return_index=True);us=I[np.sort(f)];nu=np.full(len(P),-1);nu[us]=np.arange(len(us));I=nu[I];P,N,U,S,W=P[us],N[us],U[us],S[us],W[us]
            mi,ma=P.min(0),P.max(0);q=np.round((P-mi)/np.maximum(ma-mi,1e-9)*65535);o=np.round(oct(N.astype(float))*2047)
            w=W.astype(float);w/=w.sum(1,keepdims=True);w=np.round(w*1023);w[np.arange(len(w)),w.argmax(1)]+=1023-w.sum(1)
            C=None
            if 'COLOR_0' in A:c0=acc(J,B,A['COLOR_0'])[0][:,:3];print('color',c0.min(),c0.max());C=np.round(np.clip(c0,0,1)*65535)
            top=np.maximum.accumulate(np.concatenate([[-1],I[:-1]]));z=(top+1-I) # índice como "cuánto atrás del último nuevo"
            assert z.min()>=0
            zz=np.stack([z&0xffff,z>>16],1);ip=b''
            for c in range(2):ip+=(zz[:,c]&255).astype(np.uint8).tobytes()+(zz[:,c]>>8).astype(np.uint8).tobytes()
            geo+=capa(q)+capa(o)+capa(U)+capa(S)+capa(w)+(capa(C) if C is not None else b'')+ip
            M.append({'n':m['name'],'mat':p['material'],'v':len(P),'i':len(I),'min':[round(float(x),5) for x in mi],'max':[round(float(x),5) for x in ma],'c':C is not None})
    c=zlib.compressobj(9,zlib.DEFLATED,-15,9);z=c.compress(geo)+c.flush();img=[]
    im=b''
    for i in J['images']:v=J['bufferViews'][i['bufferView']];o=v.get('byteOffset',0);b=B[o:o+v['byteLength']];im+=b;img.append(len(b))
    tx=[t.get('source',t.get('extensions',{}).get('EXT_texture_webp',{}).get('source')) for t in J['textures']];mt=[]
    for m in J['materials']:
        r=m['pbrMetallicRoughness'];g=lambda x:tx[x['index']] if x else -1
        mt.append({'n':m['name'],'col':g(r.get('baseColorTexture')),'rel':g(m.get('normalTexture')),'mat':g(r.get('metallicRoughnessTexture')),'corte':m.get('alphaCutoff',0),'asp':r.get('roughnessFactor',1),'base':r.get('baseColorFactor')})
    H=json.dumps({'huesos':huesos,'mallas':M,'mats':mt,'geo':len(z),'geoN':len(geo),'img':img},separators=(',',':')).encode()
    open(dst,'wb').write(struct.pack('<4sI',b'MRB1',len(H))+H+z+im);print(dst,'geo',len(geo),'->',len(z),'img',sum(img),'total',os.path.getsize(dst))
main(sys.argv[1],sys.argv[2])

/* Metrorunners · js/mundo/modelos-lector.js — abre los modelos comprimidos de modelos/modelos.js (window.MODELOS_GLB).
   Los hace tools/empaquetar-modelos.js desde los .glb de Blender: la malla va con un compresor propio (aritmético adaptativo, sin bibliotecas) y
   las texturas en AVIF. Lo que entra con el mundo se lee aquí mismo; lo que se pide después (trajes, criaturas, jefes) lo abre antes otro hilo (preparar.js).
   Cualquier cambio en el orden o la predicción de aquí va igual en tools/modelos-codec.js (el empaquetador comprueba ida y vuelta). */
function hasModel(name){return typeof window!=="undefined"&&!!(window.MODELOS_GLB&&window.MODELOS_GLB[name]);}

/* ---- predicciones: las usan el lector y el empaquetador ---- */
const CVM={
  F:32,V:14, // aristas y vértices recientes que se pueden nombrar con un número corto
  // normal ↔ octaedro de 2 enteros (0..m)
  oct(x,y,z,m,o){const s=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=s;y/=s;if(z<0){const t=x;x=(1-Math.abs(y))*(t<0?-1:1);y=(1-Math.abs(t))*(y<0?-1:1);}
    o[0]=Math.round((x*0.5+0.5)*m);o[1]=Math.round((y*0.5+0.5)*m);},
  deoct(a,b,m,o){let x=a/m*2-1,y=b/m*2-1;const z=1-Math.abs(x)-Math.abs(y);if(z<0){const t=x;x=(1-Math.abs(y))*(t<0?-1:1);y=(1-Math.abs(t))*(y<0?-1:1);}
    const l=Math.sqrt(x*x+y*y+z*z)||1;o[0]=x/l;o[1]=y/l;o[2]=z/l;},
  // textura del vértice c sabiendo la de a y b: el triángulo se desarma en el plano sin deformarse
  uv(P,q,a,b,c,U,wa,wb,sg,o){
    let ee=0,ed=0,dd=0;for(let k=0;k<3;k++){const e=(P[b*3+k]-P[a*3+k])*q[k],d=(P[c*3+k]-P[a*3+k])*q[k];ee+=e*e;ed+=e*d;dd+=d*d;}
    const u=U[wa*2],v=U[wa*2+1],x=U[wb*2]-u,y=U[wb*2+1]-v;if(ee<1e-14){o[0]=u;o[1]=v;return;}
    const s=ed/ee,h=sg*Math.sqrt(Math.max(0,dd/ee-s*s));o[0]=Math.round(u+s*x-h*y);o[1]=Math.round(v+s*y+h*x);},
  cara(P,q,a,b,c,m,o){const X=(i,j,k)=>(P[i*3+k]-P[j*3+k])*q[k],ax=X(b,a,0),ay=X(b,a,1),az=X(b,a,2),bx=X(c,a,0),by=X(c,a,1),bz=X(c,a,2);
    CVM.oct(ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx,m,o);}
};
/* ---- lector aritmético: un bit por vez, cada uno con su probabilidad que aprende ----
   El paso del bit está escrito tres veces a propósito: con el estado en variables locales abre los modelos en la mitad del tiempo que llamando a una función por bit */
function cvmLector(u8,p){
  const E=new Uint32Array(2);let c0=0;p++;for(let i=0;i<4;i++)c0=(c0<<8|u8[p++])>>>0;E[0]=0xFFFFFFFF;E[1]=c0; // rango, código
  const bit=(C,i)=>{let r=E[0],c=E[1],b=0;const q=C[i],l=(r>>>12)*q;
    if(c<l){r=l;C[i]=q+((4096-q)>>4);}else{r-=l;c-=l;C[i]=q-(q>>4);b=1;}
    while(r<16777216){r=(r<<8)>>>0;c=(c<<8|u8[p++])>>>0;}E[0]=r;E[1]=c;return b;};
  const sim=(C,n)=>{let r=E[0],c=E[1],m=1;
    for(let i=0;i<n;i++){const q=C[m],l=(r>>>12)*q;
      if(c<l){r=l;C[m]=q+((4096-q)>>4);m=m<<1;}else{r-=l;c-=l;C[m]=q-(q>>4);m=m<<1|1;}
      while(r<16777216){r=(r<<8)>>>0;c=(c<<8|u8[p++])>>>0;}}
    E[0]=r;E[1]=c;return m-(1<<n);};
  // entero con signo: primero cuántos bits ocupa, luego esos bits (los dos de arriba con probabilidad propia)
  const ent=C=>{const k=sim(C,5);if(!k)return 0;let r=E[0],c=E[1],v=1;
    for(let i=k-2;i>=0;i--){const j=32+k*8+(i===k-2?1:i===k-3?2+(v&1):i>2?7:4+i),q=C[j],l=(r>>>12)*q;
      if(c<l){r=l;C[j]=q+((4096-q)>>4);v=v<<1;}else{r-=l;c-=l;C[j]=q-(q>>4);v=v<<1|1;}
      while(r<16777216){r=(r<<8)>>>0;c=(c<<8|u8[p++])>>>0;}}
    E[0]=r;E[1]=c;return v&1?-(v+1>>1):v>>1;};
  return {bit,sim,ent};
}
const cvmCtx=n=>new Uint16Array(n||320).fill(2048);
/* triángulos: cada uno sale de una arista reciente (casi siempre) más un vértice; y cada esquina dice qué copia del vértice usa (costuras de textura y bordes duros) */
function cvmTriangulos(S,L,nt,nuevo){
  const {F,V}=CVM,C=S.C,eA=new Int32Array(F),eB=new Int32Array(F),eD=new Int32Array(F),eWa=new Int32Array(F),eWb=new Int32Array(F),cv=new Int32Array(V).fill(-1);
  let ne=0,nv=0,ult=0;const out=new Uint32Array(nt*3),T=[0,0,0],W=[0,0,0];
  const vert=(a,b,d)=>{const s=L.sim(C.v,4);let p;
    if(s===0&&nuevo)p=nuevo.pos(a,b,d,ult);else if(s<=V)p=cv[(nv-s+V*64)%V];else p=ult+L.ent(C.ve);
    if(s===0||s>V){cv[nv%V]=p;nv++;}return ult=p;};
  const esq=(i,prev)=>{const p=T[i],l=S.cop[p];let s=L.sim(prev>=0?C.w0:C.w1,4);
    if(s===0)return prev>=0?prev:l[l.length-1];if(s===1)return nuevo.copia(p,T,W,i);if(s===15)s=15+L.ent(C.we);return l[s-2];};
  const arista=(a,b,d,wa,wb)=>{const k=ne%F;eA[k]=a;eB[k]=b;eD[k]=d;eWa[k]=wa;eWb[k]=wb;ne++;};
  for(let t=0;t<nt;t++){
    const h=L.sim(C.e,6);
    if(h<F){const k=((ne-1-h)%F+F)%F,a=eB[k],b=eA[k],wa=eWb[k],wb=eWa[k];
      T[0]=a;T[1]=b;T[2]=vert(a,b,eD[k]);W[0]=esq(0,wa);W[1]=esq(1,wb);W[2]=esq(2,-1);}
    else{T[0]=vert(-1,-1,-1);T[1]=vert(T[0],-1,-1);T[2]=vert(T[1],-1,-1);W[0]=esq(0,-1);W[1]=esq(1,-1);W[2]=esq(2,-1);arista(T[0],T[1],T[2],W[0],W[1]);}
    arista(T[2],T[0],T[1],W[2],W[0]);arista(T[1],T[2],T[0],W[1],W[2]);
    out[t*3]=W[0];out[t*3+1]=W[1];out[t*3+2]=W[2];
  }
  return out;
}
function cvmAbre(u8){
  const dv=new DataView(u8.buffer,u8.byteOffset),nj=dv.getUint32(0,true),ng=dv.getUint32(4,true),J=JSON.parse(new TextDecoder().decode(u8.subarray(8,8+nj)));
  const L=cvmLector(u8,8+nj),np=J.p,nw=J.w,P=new Int32Array(np*3),U=new Int32Array(nw*2),N=new Int32Array(nw*2),K=new Uint8Array(nw*4),Si=J.huesos?new Uint8Array(nw*4):null,Sw=J.huesos?new Uint8Array(nw*4):null,wp=new Uint32Array(nw);
  const C={};for(const k of ["v","w0","w1","we","e","ve"])C[k]=cvmCtx();
  const nB=J.huesos?J.huesos.length:0,nH=nB>128?8:nB>64?7:6; // bits del número de hueso
  const cx=n=>Array.from({length:n},()=>cvmCtx()),cp=cx(6),cu=cx(4),cn=cx(4),cc=cx(4),cs=cvmCtx(),cj=cx(4),cwg=cx(8);
  const S={C,cop:Array.from({length:np},()=>[])},q=J.paso,mN=(1<<J.bn)-1,o=[0,0],v3=[0,0,0];let ip=0,iw=0;
  const nuevo={
    pos(a,b,d,u){const i=ip++,t=d>=0?0:3;for(let k=0;k<3;k++)P[i*3+k]=L.ent(cp[t+k])+(d>=0?P[a*3+k]+P[b*3+k]-P[d*3+k]:a>=0?P[a*3+k]:i?P[u*3+k]:0);return i;},
    copia(p,T,W,i){const w=iw++,l=S.cop[p],h=l.length?l[l.length-1]:-1,r=i?W[0]:w?w-1:-1;wp[w]=p;
      if(i===2)CVM.uv(P,q,T[0],T[1],T[2],U,W[0],W[1],J.sg,o);else{o[0]=r>=0?U[r*2]:0;o[1]=r>=0?U[r*2+1]:0;}
      const t=i===2?0:2;U[w*2]=o[0]+L.ent(cu[t]);U[w*2+1]=o[1]+L.ent(cu[t+1]);
      if(J.cara||r<0)CVM.cara(P,q,T[0],T[1],T[2],mN,o);else{o[0]=N[r*2];o[1]=N[r*2+1];}
      N[w*2]=o[0]+L.ent(cn[0]);N[w*2+1]=o[1]+L.ent(cn[1]);
      const c=h>=0?h:r;for(let k=0;k<4;k++)K[w*4+k]=(c>=0?K[c*4+k]:0)+L.ent(cc[k]);
      if(Si){if(c>=0&&!L.bit(cs,h>=0?1:2)){for(let k=0;k<4;k++){Si[w*4+k]=Si[c*4+k];Sw[w*4+k]=Sw[c*4+k];}}
        else {let f=255;for(let k=0;k<4;k++){const j=Si[w*4+k]=L.sim(cj[k],nH),ig=c>=0&&Si[c*4+k]===j;f-=Sw[w*4+k]=k===3?f:(ig?Sw[c*4+k]:0)+L.ent(cwg[k+(ig?0:4)]);}}}
      l.push(w);return w;}};
  const I=cvmTriangulos(S,L,J.t,nuevo),lods=(J.lods||[]).map(l=>({t:l.t,cristal:l.cristal,ix:cvmTriangulos(S,L,l.t,null)}));
  const mU=(1<<J.bu)-1,esc=J.bk<8?255/((1<<J.bk)-1):1,pos=new Float32Array(nw*3),nor=new Float32Array(nw*3),uv=new Uint16Array(nw*2),col=new Uint8Array(nw*4);
  for(let w=0;w<nw;w++){const p=wp[w];for(let k=0;k<3;k++)pos[w*3+k]=J.min[k]+P[p*3+k]*q[k];
    CVM.deoct(N[w*2],N[w*2+1],mN,v3);nor.set(v3,w*3);uv[w*2]=Math.round(U[w*2]*65535/mU);uv[w*2+1]=Math.round(U[w*2+1]*65535/mU);for(let k=0;k<4;k++)col[w*4+k]=Math.round(K[w*4+k]*esc);}
  let b=8+nj+ng;const img=(J.img||[]).map(([mime,n])=>{const s=b;b+=n;return {mime,bytes:u8.slice(s,b)};});
  return {J,pos,nor,uv,col,si:Si,sw:Sw,ix:I,lods,img};
}
function cvmBytes(t){const bin=atob(t),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);return u8;}
/* modelo → BufferGeometry de Three.js, con huesos, medidas (extras), texturas (img) y versiones livianas (lods) en userData */
function glbGeometry(name){
  const ya=typeof GLB_LISTO!=="undefined"&&GLB_LISTO[name];if(ya)delete GLB_LISTO[name]; // lo abrió otro hilo (preparar.js)
  const M=ya||cvmAbre(cvmBytes(window.MODELOS_GLB[name])),J=M.J,g=new THREE.BufferGeometry(),A=(a,n,z)=>new THREE.BufferAttribute(a,n,z),IX=a=>A(M.pos.length/3>65535?a:new Uint16Array(a),1);
  g.setAttribute("position",A(M.pos,3));g.setAttribute("normal",A(M.nor,3));g.setAttribute("uv",A(M.uv,2,true));g.setAttribute("color",A(M.col,4,true));
  // el número de hueso va con decimales en todas las mallas: con enteros, Direct3D armaba otra vez el programa en el primer dibujo (40 a 80 ms cada uno)
  if(J.huesos){g.setAttribute("skinIndex",A(new Float32Array(M.si),4));g.setAttribute("skinWeight",A(M.sw,4,true));g.userData.huesos=J.huesos;g.userData.extras=J.extras||{};}
  g.setIndex(IX(M.ix));if(M.img.length)g.userData.img=M.img; // textura horneada: [color, relieve, material] como bytes de imagen
  g.computeBoundingSphere();
  if(M.lods.length)g.userData.lods=M.lods.map(l=>({ix:IX(l.ix),cristal:l.cristal}));
  return g;}
// mueble de Blender que se repite por el mundo: [geometría, material] de una sola vez. Antes cada estante o bitácora abría su copia, con sus tres imágenes aparte en la tarjeta
const MUEBLES={};
function muebleGLB(n){const g=MUEBLES[n]||(MUEBLES[n]=glbGeometry(n));return [g,matPiel(g,false,1.5)];}
// casi todos se usan al abrir el juego: los otros hilos los van abriendo mientras se arma la ciudad
if(!SIN_DIBUJO&&!PRUEBA)for(const n in window.MODELOS_GLB)if(n.startsWith("prop_"))glbAdelanta(n);
/* versiones livianas: la malla cambia de lista de triángulos según cuánto ocupa en la pantalla (así la mira con aumento también cuenta). Comparten vértices,
   textura y material con la completa. Se decide al dibujarla y vale desde el cuadro siguiente; lo que no se ve no cuesta nada. */
function conLOD(m){
  const g=m.geometry,u=g.userData;if(!u.lods)return m;
  const G=u.lodG||(u.lodG=[g,...u.lods.map(l=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(l.ix);q.userData=u;
    q.boundingSphere=g.boundingSphere;if(l.cristal!=null&&g.groups.length){q.addGroup(0,l.cristal,0);q.addGroup(l.cristal,l.ix.count-l.cristal,1);}return q;})]);
  const p=new THREE.Vector3(),c=new THREE.Vector3(),M=new THREE.Matrix4();
  if(u.espera?.(escenas.current==="superficie"?scene:escenas.metroScene)&&G[1])m.geometry=G[1]; // espera(escena): a la completa le falta algo por armar ahí (la cara nueva). Mientras, la liviana
  m.onBeforeRender=(r,s,cam)=>{
    const n=G.indexOf(m.geometry);if(n<0){m.onBeforeRender=()=>{};return;} // le cambiaron la malla (brazos de la primera persona)
    c.setFromMatrixPosition(cam.matrixWorld);let d=1e9;
    if(m.isInstancedMesh)for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);d=Math.min(d,p.setFromMatrixPosition(M).applyMatrix4(m.matrixWorld).distanceTo(c));}
    else d=p.setFromMatrixPosition(m.matrixWorld).distanceTo(c)/m.matrixWorld.getMaxScaleOnAxis();
    const t=g.boundingSphere.radius*cam.projectionMatrix.elements[5]/Math.max(d,0.01),L=CONFIG.mundo.lodPantalla;
    let k=0;while(k<G.length-1&&t<L[k]*(u.lodVeces||1)*(n>k?1.12:1))k++; // 12 % de holgura para volver a la completa: no parpadea en el límite
    if(!k&&G[1]&&u.espera?.(s))k=1;if(k!==n)m.geometry=G[k];};
  return m;}

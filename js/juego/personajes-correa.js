/* Metrorunners · js/juego/personajes-correa.js — la correa del arma larga: cruza el pecho del hombro derecho a la cadera izquierda y sostiene el arma en la espalda.
   Con el arma colgada va tensa hasta la culata y el guardamano; con el arma en la mano queda cruzada en el cuerpo, así nunca aparece ni desaparece.
   El recorrido se mide en la ropa de cada quien (un corte del tronco en el plano del arma, rodeado por fuera) y se dobla con los mismos huesos que la ropa.
   La llama accCuelga (personajes-acciones.js). Solo dibujo; en primera persona no se ve. Números en CONFIG.acciones.correa.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa (va después de personajes-acciones.js). */
"use strict";
const COR_=CONFIG.acciones.correa,COR_N=84,_COR={},COR_H=["hips","spine","chest"];
// contorno de afuera de unos puntos [a, b, ...], en orden
function correaRodea(P){
  const L=[...P].sort((p,q)=>p[0]-q[0]||p[1]-q[1]),g=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),m=Q=>{const h=[];for(const p of Q){while(h.length>1&&g(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p);}h.pop();return h;};
  return [...m(L),...m(L.reverse())];
}
// n puntos parejos a lo largo de un contorno, desde el vértice i hasta el j
function correaTramo(H,i,j,n,fin){
  const Q=[H[i]];for(let k=i;k!==j;){k=(k+1)%H.length;Q.push(H[k]);}
  const D=[0];for(let k=1;k<Q.length;k++)D.push(D[k-1]+Math.hypot(Q[k][0]-Q[k-1][0],Q[k][1]-Q[k-1][1]));
  const o=[];let k=1;for(let q=0;q<n;q++){const t=D[D.length-1]*q/(fin?n-1:n);while(k<Q.length-1&&D[k]<t)k++;const u=clamp((t-D[k-1])/Math.max(1e-6,D[k]-D[k-1]),0,1);o.push([lerp(Q[k-1][0],Q[k][0],u),lerp(Q[k-1][1],Q[k][1],u)]);}
  return o;
}
/* geometría de la correa del arma id en este cuerpo. l: a lo largo del arma (hacia la culata) · z: hacia atrás. Dos recorridos con los mismos vértices: suelta y con el arma colgada */
function correaGeo(K,id){
  const c=K.clave+"/"+id;if(c in _COR)return _COR[c];
  const u=accLugar(K,id);if(!u||u.o||u.h!=="chest")return _COR[c]=null;
  const O=PR.ORI.chest,b=new THREE.Box3().setFromObject(ARMAS3D.malla(id)),e=new THREE.Vector3(0,0,1).applyQuaternion(u.q),h=Math.hypot(e.x,e.y),s=e.x/h,k=e.y/h;
  const en=z=>{const p=new THREE.Vector3(0,0,z).applyQuaternion(u.q).add(u.p);return [p.x+O[0],p.y+O[1],p.z+O[2]];},de=p=>[(p[0]-O[0])*s+(p[1]-O[1])*k,p[2]],ele=z=>de(en(z))[0],hasta=(z,l,v)=>{for(let i=0;i<40&&(ele(z)-l)*v>0;i++)z*=0.95;return z;}, // sin pasar de la altura del hombro ni colgar bajo la cadera
    A3=en(hasta(b.max.z*COR_.culata,COR_.sube,1)),B3=en(hasta(b.min.z*COR_.guarda,COR_.baja,-1)),d=(A3[0]-O[0])*k-(A3[1]-O[1])*s,
    HO=COR_.hombro,corre=Math.max(0,d+(HO.alto*s-HO.x)/k),D=l=>corre*suave(clamp((l-HO.desde)/(HO.alto-HO.desde),0,1)); // hacia arriba la cinta se acerca al cuello y pasa sobre el hombro; derecha, en el plano del arma, se metía en el brazo
  // el corte: ropa del tronco que queda bajo la correa, con sus pesos
  const no=/^(sh|el|wr|d)[LR]|^dRi|^arco|^head|^hair|^neck/,C=[];
  for(const m of K.piel){const g=m.geometry,H=g.userData.huesos;if(!m.isSkinnedMesh||!H||!g.index)continue;
    const P=g.attributes.position,S=g.attributes.skinIndex,W=g.attributes.skinWeight,t=H.map(q=>no.test(q)?-1:Math.max(0,COR_H.indexOf(q))),ya=new Uint8Array(P.count);
    for(const i of g.index.array){if(ya[i])continue;ya[i]=1;const x=P.getX(i)-O[0],y=P.getY(i)-O[1];const l=x*s+y*k;if(l<COR_.baja||l>HO.sube||Math.abs(x*k-y*s-d+D(l))>COR_.ancho*0.6)continue;
      const w=[0,0,0];let f=0;for(let q=0;q<4;q++){const a=t[S.getComponent(i,q)],v=W.getComponent(i,q);if(a<0)f+=v;else w[a]+=v;}
      if(f<0.3){const n=w[0]+w[1]+w[2];C.push([l,P.getZ(i),w.map(v=>v/n)]);}}}
  if(C.length<12)return _COR[c]=null;
  const A=de(A3),B=de(B3),cerca=(H,p)=>{let r=0,n=1e9;H.forEach((q,i)=>{const v=Math.hypot(q[0]-p[0],q[1]-p[1]);if(v<n){n=v;r=i;}});return r;},N1=Math.round(COR_N*0.68),N2=COR_N-N1;
  const vuelta=H=>{ // de la culata, por el pecho, al guardamano; y por la espalda de vuelta
    let a=cerca(H,A),z=cerca(H,B);const t=correaTramo(H,a,z,N1),r=correaTramo(H,z,a,N2);
    return t.reduce((n,p)=>n+p[1],0)/N1<r.reduce((n,p)=>n+p[1],0)/N2?[...t,...r]:[...correaTramo([...H].reverse(),H.length-1-a,H.length-1-z,N1),...correaTramo([...H].reverse(),H.length-1-z,H.length-1-a,N2)];};
  const suelta=vuelta(correaRodea(C)),puesta=vuelta(correaRodea([...C,A,B]));
  // de la culata al hombro va tirante: rodeando la mochila subía, bajaba y quedaba un arco duro en el aire. toca: dónde llega al hombro
  let toca=1;while(toca<N1/2&&!(puesta[toca][1]<HO.atras&&C.some(q=>Math.hypot(q[0]-puesta[toca][0],q[1]-puesta[toca][1])<0.03)))toca++;
  for(let i=0;i<toca;i++){const t=i/toca,a=puesta[0],b=puesta[toca];puesta[i]=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];}
  { // donde va en el aire, entre la ropa y el arma, se comba con su peso: derecha parecía una varilla
    const aire=puesta.map((p,i)=>i<N1&&!C.some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<0.03));for(let i=0;i<N1;i++){if(!aire[i])continue;let j=i;while(j<N1&&aire[j])j++;const a=puesta[Math.max(0,i-1)],b=puesta[Math.min(N1-1,j)],L=Math.hypot(a[0]-b[0],a[1]-b[1])*COR_.cae*4;for(let k=i;k<j;k++){const t=(k-i+1)/(j-i+1);puesta[k][0]-=L*t*(1-t);}i=j;}}
  // cinta: a lo ancho, tres hileras; la del medio algo más afuera
  const n=COR_N,pos=(L,an,co,tope=0)=>{const o=new Float32Array((n+1)*9);for(let i=0;i<=n;i++){const p=L[i%n],q=L[(i+1)%n],r=L[(i+n-1)%n];let tx=q[0]-r[0],tz=q[1]-r[1];const v=Math.hypot(tx,tz)||1;tx/=v;tz/=v;let nl=tz,nz=-tx;if(nl*(p[0]-0)+nz*(p[1]-O[2])<0){nl=-nl;nz=-nz;}
      for(let j=0;j<3;j++){const f=(j-1)*COR_.ancho*0.5*an(i%n),e2=COR_.alto+(j===1?0.0015:0),l=p[0]+nl*e2,dd=d+f-D(Math.max(p[0],i%n<tope?L[tope][0]:-9))*co(i%n);o.set([O[0]+l*s+dd*k,O[1]+l*k-dd*s,p[1]+nz*e2],(i*3+j)*3);}}return o;};
  const P0=pos(suelta,()=>1,()=>1),P1=pos(puesta,i=>i<N1?1:i===N1||i===n-1?0.6:0.02,i=>i<N1?Math.min(1,i/toca):0,toca);
  // pesos: los de la ropa que tiene debajo, alisados
  let W=suelta.map(p=>{let r=null,v=1e9;for(const q of C){const f=(q[0]-p[0])**2+(q[1]-p[1])**2;if(f<v){v=f;r=q[2];}}return r;});
  for(let v=0;v<4;v++)W=W.map((w,i)=>w.map((x,j)=>(W[(i+n-1)%n][j]+2*x+W[(i+1)%n][j])/4));
  const pe=puesta.map((p,i)=>i>=N1?1:Math.max(0,1-i/toca,1-(N1-1-i)/12)); // las puntas van con el arma: el hueso K.fusilH, que cuelga del pecho y mueve fusilCuelga
  const SI=[],SW=[],UV=[],IX=[];for(let i=0;i<=n;i++){const w=W[i%n],e2=Math.min(1,pe[i%n]*1.3);for(let j=0;j<3;j++){SI.push(0,1,2,3);SW.push(w[0]*(1-e2),w[1]*(1-e2),w[2]*(1-e2),e2);UV.push(j/2,i/3);}}
  for(let i=0;i<n;i++)for(let j=0;j<2;j++){const a=i*3+j,q=a+3;IX.push(a,a+1,q,q,a+1,q+1);}
  return _COR[c]={P0,P1,SI,SW,UV,IX};
}
let _corMat=null;
function correaMat(){ // cinta de lona, con las dos costuras
  if(_corMat)return _corMat;
  const cv=document.createElement("canvas");cv.width=64;cv.height=32;const x=cv.getContext("2d");x.fillStyle=COR_.color;x.fillRect(0,0,64,32);
  for(let i=0;i<32;i+=2){x.fillStyle=i%4?"rgba(0,0,0,.16)":"rgba(255,255,255,.05)";x.fillRect(0,i,64,1);}
  x.fillStyle="rgba(0,0,0,.35)";x.fillRect(0,0,5,32);x.fillRect(59,0,5,32);x.fillStyle="rgba(210,200,170,.4)";for(let i=2;i<32;i+=8){x.fillRect(9,i,2,5);x.fillRect(53,i,2,5);}
  const t=new THREE.CanvasTexture(cv);t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return _corMat=new THREE.MeshStandardMaterial({map:t,roughness:0.92,side:THREE.DoubleSide});
}
// cada cuadro. id: el arma larga que lleva (o nada) · cuelga: está en la espalda · ve: se dibuja
function correaPone(K,id,cuelga,ve){
  let R=K.correa;const de=K.clave+"/"+id;
  if(R&&R.de!==de){R.m.removeFromParent();R.m.geometry.dispose();R.m.skeleton.dispose();R=K.correa=null;}
  if(!id||!K.clave)return;
  if(!R){
    const G=correaGeo(K,id);if(!G)return;
    const g=new THREE.BufferGeometry(),v=cuelga?1:0;g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(v?G.P1:G.P0),3));g.setAttribute("uv",new THREE.Float32BufferAttribute(G.UV,2));g.setAttribute("skinIndex",new THREE.Float32BufferAttribute(G.SI,4));g.setAttribute("skinWeight",new THREE.Float32BufferAttribute(G.SW,4));g.setIndex(G.IX);g.computeVertexNormals();
    const m=new THREE.SkinnedMesh(g,correaMat()),gr=PR.grupos(K);const H=K.fusilH||(K.fusilH=new THREE.Object3D());K.chest.add(H);
    m.bind(new THREE.Skeleton([...COR_H.map(h=>gr[h]),H],[...COR_H,"chest"].map(h=>new THREE.Matrix4().makeTranslation(-PR.ORI[h][0],-PR.ORI[h][1],-PR.ORI[h][2]))),new THREE.Matrix4());
    m.frustumCulled=false;m.castShadow=m.receiveShadow=true;K.player.add(m);R=K.correa={de,m,G,v,va:v};
  }
  R.m.visible=ve;const meta=cuelga?1:0;
  if(R.v===meta||!ve)return;
  R.v=meta>R.v?Math.min(1,R.v+COR_.tensa):Math.max(0,R.v-COR_.tensa);
  const P=R.m.geometry.attributes.position,a=P.array,q=suave(R.v);for(let i=0;i<a.length;i++)a[i]=lerp(R.G.P0[i],R.G.P1[i],q);P.needsUpdate=true;R.m.geometry.computeVertexNormals();
}

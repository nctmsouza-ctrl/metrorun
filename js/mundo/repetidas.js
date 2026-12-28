/* Metrorunners · js/mundo/repetidas.js — una forma que se repite cientos de veces (árboles, equipos de aire, bajadas de agua) se pide a la tarjeta una sola vez, con la lista de dónde va.
   Antes iban en una BatchedMesh, y en Windows cada pieza de esas se paga como un dibujo aparte: hasta 800 por cuadro en la calle. Aquí hay una malla por forma.
   En cada lista van primero las que caben en la imagen y después el resto de lo cercano: la cámara dibuja solo las primeras y la sombra, todas. Se ve igual.
   La lista se rehace cuando la cámara gira o avanza lo que cubre el margen, no en cada cuadro. Solo dibujo. Script clásico. */
"use strict";
const RPT={L:[],q:null,p:null,fov:0,asp:0,GIRO:0.07,ANDA:1.2}; // cuánto puede girar (radianes) y avanzar (m) la cámara antes de rehacer las listas
/* G: formas (geometrías) · cabe[k]: cuántas piezas pueden llegar a usar la forma k · N: piezas. Después, por pieza: rptPone (lugar y color) y T.g[i], la forma con que se ve ahora (-1: no se ve) */
function repetidas(nombre,mat,G,cabe,N,sombra){
  const T={ms:[],M:new Float32Array(N*16),C:new Float32Array(N*3).fill(1),g:new Int16Array(N).fill(-1),ord:[],n:[],E:G.map(g=>{g.computeBoundingSphere();return g.boundingSphere;}),e:new Float32Array(N),sucio:true,N};
  // las formas van en el orden en que llegan: primero lo de cerca, que tapa a lo demás
  G.forEach((g,k)=>{if(!cabe[k]){T.ms.push(null);T.ord.push(null);T.n.push(0);return;}
    const m=new THREE.InstancedMesh(g,mat,cabe[k]);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cabe[k]*3).fill(1),3);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.instanceColor.setUsage(THREE.DynamicDrawUsage);
    m.count=0;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false;m.name=nombre;m.userData.ve=m.userData.todas=0;
    m.onBeforeRender=(r,s,c)=>{m.count=c===camera?m.userData.ve:m.userData.todas;};m.onBeforeShadow=()=>{m.count=m.userData.todas;};
    if(sombra)m.customDepthMaterial=sombra;T.ms.push(m);T.ord.push(new Int32Array(cabe[k]).fill(-1));T.n.push(0);});
  RPT.L.push(T);return T;
}
function rptPone(T,i,M,c){T.nuevo=true;M.toArray(T.M,i*16);const e=T.M,o=i*16;T.e[i]=Math.max(Math.hypot(e[o],e[o+1],e[o+2]),Math.hypot(e[o+4],e[o+5],e[o+6]),Math.hypot(e[o+8],e[o+9],e[o+10]));if(c)c.toArray(T.C,i*3);}
// a la escena, cuando ya están todas en su lugar. La esfera es la de la ciudad entera: updArq no las esconde y la sombra guardada las cuenta
function rptEntra(T,todo){
  let s=todo;if(!s){const p=new THREE.Vector3(),b=new THREE.Box3();for(let i=0;i<T.N;i++)b.expandByPoint(p.fromArray(T.M,i*16+12));s=b.getBoundingSphere(new THREE.Sphere());s.radius+=20;}
  for(const m of T.ms)if(m){m.geometry.boundingSphere=m.boundingSphere=s.clone();scene.add(m);BATM.push(m);}
}
const rptOrdena=(T,F,m0)=>{
  const K=T.ms.length,A=T.A||(T.A=T.ms.map(()=>[])),B=T.B||(T.B=T.ms.map(()=>[])),P=F.planes,M=T.M;for(let k=0;k<K;k++)A[k].length=B[k].length=0;
  if(T.nuevo){T.nuevo=false;for(const O of T.ord)if(O)O.fill(-1);} // un lugar pasó a otra pieza: lo que estaba copiado ya no vale
  for(let i=0;i<T.N;i++){const k=T.g[i];if(k<0)continue;const o=i*16,s=T.E[k],c=s.center,x=M[o]*c.x+M[o+4]*c.y+M[o+8]*c.z+M[o+12],y=M[o+1]*c.x+M[o+5]*c.y+M[o+9]*c.z+M[o+13],z=M[o+2]*c.x+M[o+6]*c.y+M[o+10]*c.z+M[o+14],r=s.radius*T.e[i]+m0;
    let ve=true;for(let j=0;j<6;j++){const q=P[j],n=q.normal;if(n.x*x+n.y*y+n.z*z+q.constant<-r){ve=false;break;}}(ve?A:B)[k].push(i);}
  for(let k=0;k<K;k++){const m=T.ms[k];if(!m)continue;const a=A[k],b=B[k],na=a.length,n=na+b.length,O=T.ord[k];let cambia=n>T.n[k];
    m.userData.ve=na;m.userData.todas=n;m.count=n;
    // la cámara se salta la malla que no tiene nada a la vista; la sombra (CAPA_SOMBRA) la ve igual
    m.layers.mask=na?1:n?1<<CAPA_SOMBRA:0;
    for(let j=0;j<n;j++){const i=j<na?a[j]:b[j-na];if(O[j]!==i){O[j]=i;cambia=true;m.instanceMatrix.array.set(M.subarray(i*16,i*16+16),j*16);m.instanceColor.array.set(T.C.subarray(i*3,i*3+3),j*3);}}
    T.n[k]=n;if(cambia)for(const [q,t] of [[m.instanceMatrix,16],[m.instanceColor,3]]){q.clearUpdateRanges();q.addUpdateRange(0,n*t);q.needsUpdate=true;}}
  T.sucio=false;
};
// justo antes de dibujar, con la cámara ya en su lugar
function rptPaso(cam){
  if(cam!==camera||!RPT.L.length)return;const e=cam.matrixWorld.elements;
  if(!RPT.q){RPT.q=new THREE.Quaternion(9,9,9,9);RPT.p=new THREE.Vector3();RPT.a=new THREE.Quaternion();RPT.F=new THREE.Frustum();RPT.C=new THREE.PerspectiveCamera();RPT.V=new THREE.Matrix4();}
  const q=RPT.a.setFromRotationMatrix(cam.matrixWorld),todo=RPT.q.w===9||2*Math.acos(Math.min(1,Math.abs(q.dot(RPT.q))))>RPT.GIRO||Math.hypot(e[12]-RPT.p.x,e[13]-RPT.p.y,e[14]-RPT.p.z)>RPT.ANDA||cam.fov>RPT.fov+0.5||cam.fov<RPT.fov-12||cam.aspect!==RPT.asp||cam.far!==RPT.C.far;
  if(!todo&&!RPT.L.some(T=>T.sucio))return;
  if(todo){RPT.q.copy(q);RPT.p.set(e[12],e[13],e[14]);RPT.fov=cam.fov;RPT.asp=cam.aspect;
    // la misma cámara, abierta para cubrir el giro que falta hasta rehacer la lista (con el balanceo, la esquina es la que más se corre)
    const C=RPT.C,g=RPT.GIRO*1.6,v=Math.tan(cam.fov*Math.PI/360),alto=Math.tan(Math.atan(v)+g),ancho=Math.tan(Math.atan(v*cam.aspect)+g);
    C.fov=Math.atan(alto)*360/Math.PI;C.aspect=ancho/alto;C.near=0.01;C.far=cam.far;C.updateProjectionMatrix();RPT.F.setFromProjectionMatrix(RPT.V.multiplyMatrices(C.projectionMatrix,RPT.V.copy(cam.matrixWorld).invert()));}
  for(const T of RPT.L)if(todo||T.sucio)rptOrdena(T,RPT.F,RPT.ANDA+0.8);
}
if(!SIN_DIBUJO)scene.onBeforeRender=(r,s,cam)=>rptPaso(cam);

/* Metrorunners · js/mundo/escombros.js — escombros, sacos de arena y suciedad procedurales.
   Trozos de hormigón quebrados (prismas irregulares), losas partidas con fierros, gravilla,
   ladrillos sueltos y calcomanías de mugre (manchas, grietas, aceite, barro) sobre el piso.
   Todo va a los lotes de ciudad.js (0 draw calls extra por pieza).
   Usa una semilla propia por posición (_prng) para no alterar la secuencia global rng():
   así el resto del mapa queda idéntico.
   Script clásico: comparte el ámbito global; se carga después de ciudad-torres.js y antes de maipu.js. */
"use strict";
function _prng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);
  t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function _seed(x,z,k){return (Math.imul(Math.round(x*10),73856093)^Math.imul(Math.round(z*10),19349663)^Math.imul(k|0,83492791))>>>0;}
function _cellKey(t,x,z){return t+"@"+Math.floor((x+1200)/500)+"."+Math.floor((z+800)/500);}
function _rgb(c,f){return [((c>>16)&255)/255*f,((c>>8)&255)/255*f,(c&255)/255*f];}

/* triángulo con normal plana, color por vértice y UV planar según el eje dominante (escala sc metros) */
function triV(B,a,b,c,ca,cb,cc,sc){
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  const ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz),n=B.n;
  for(let i=0;i<3;i++){const p=i===0?a:i===1?b:c,col=i===0?ca:i===1?cb:cc;
    B.pos.p3(p[0],p[1],p[2]);B.nor.p3(nx,ny,nz);B.col.p3(col[0],col[1],col[2]);
    if(ay>=ax&&ay>=az)B.uv.p2(p[0]/sc,p[2]/sc);else if(ax>=az)B.uv.p2(p[2]/sc,p[1]/sc);else B.uv.p2(p[0]/sc,p[1]/sc);}
  B.idx.p3(n,n+1,n+2);B.n+=3;}

/* sombreado barato: más oscuro abajo (oclusión) y caras de arriba algo más claras (quiebre fresco) */
function _shade(col,y,yb,h){const k=0.5+0.5*Math.min(1,Math.max(0,(y-yb)/Math.max(0.05,h)));return [col[0]*k,col[1]*k,col[2]*k];}

/* anillos de puntos -> paredes laterales + tapa superior. rings: [[ [x,y,z],... ], ...] de abajo arriba */
function _loft(B,rings,col,yb,h,cap,sc){
  const k=rings[0].length;
  for(let r=0;r<rings.length-1;r++){const A=rings[r],C=rings[r+1];
    for(let j=0;j<k;j++){const j1=(j+1)%k,b0=A[j],b1=A[j1],t0=C[j],t1=C[j1];
      const c0=_shade(col,b0[1],yb,h),c1=_shade(col,b1[1],yb,h),d0=_shade(col,t0[1],yb,h),d1=_shade(col,t1[1],yb,h);
      triV(B,b0,t1,b1,c0,d1,c1,sc);triV(B,b0,t0,t1,c0,d0,d1,sc);}}
  if(cap){const T=rings[rings.length-1],ct=[col[0]*1.08,col[1]*1.08,col[2]*1.08];
    for(let j=1;j<k-1;j++)triV(B,T[0],T[j+1],T[j],ct,ct,ct,sc);}}

/* trozo de hormigón quebrado: prisma irregular de k lados con tapa inclinada */
function debrisChunk(R,cx,y0,cz,rx,rz,h,col,opt){opt=opt||{};
  const k=opt.k||(5+(R()*3|0)),rot=opt.rot!=null?opt.rot:R()*6.283,ts=opt.top||rn2(R,0.55,0.9),B=bat(_cellKey("R",cx,cz));
  const ox=(R()-0.5)*0.35*rx,oz=(R()-0.5)*0.35*rz,tx=(R()-0.5)*0.6,tz=(R()-0.5)*0.6;
  const bot=[],top=[],cr=Math.cos(rot),sr=Math.sin(rot),yb=y0-0.06;
  for(let j=0;j<k;j++){const a=(j+(R()-0.5)*0.55)/k*6.283,rad=0.72+R()*0.42,lx=Math.cos(a)*rx*rad,lz=Math.sin(a)*rz*rad;
    const wx=cx+lx*cr-lz*sr,wz=cz+lx*sr+lz*cr;bot.push([wx,yb,wz]);
    const tlx=lx*ts*rn2(R,0.85,1.12)+ox,tlz=lz*ts*rn2(R,0.85,1.12)+oz;
    const twx=cx+tlx*cr-tlz*sr,twz=cz+tlx*sr+tlz*cr;
    top.push([twx,y0+h*rn2(R,0.78,1.12)+(tlx*tx+tlz*tz),twz]);}
  _loft(B,[bot,top],_rgb(col,1),yb,h,true,3);
  return top.reduce((m,p)=>Math.max(m,p[1]),y0);}
function rn2(R,a,b){return a+R()*(b-a);}

/* barra delgada (fierro) entre p y q: prisma de 4 lados, sin tapas */
function rebarRod(B,p,q,w,col){const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],L=Math.hypot(dx,dy,dz)||1;
  let ax=-dz,az=dx,al=Math.hypot(ax,az);if(al<1e-4){ax=1;az=0;al=1;}ax=ax/al*w;az=az/al*w;
  const ux=(dy*az)/L,uy=(dz*ax-dx*az)/L,uz=(-dy*ax)/L;// segundo eje perpendicular
  const off=[[ax,0,az],[ux,uy,uz],[-ax,0,-az],[-ux,-uy,-uz]],c=_rgb(col,1),c2=_rgb(col,0.7);
  for(let i=0;i<4;i++){const o0=off[i],o1=off[(i+1)%4];
    const a=[p[0]+o0[0],p[1]+o0[1],p[2]+o0[2]],b=[p[0]+o1[0],p[1]+o1[1],p[2]+o1[2]];
    const e=[q[0]+o0[0],q[1]+o0[1],q[2]+o0[2]],f=[q[0]+o1[0],q[1]+o1[1],q[2]+o1[2]];
    triV(B,a,b,f,c2,c2,c,1);triV(B,a,f,e,c2,c,c,1);}}

/* losa de hormigón partida, apoyada en el suelo y levantada por un extremo, con fierros asomando del quiebre */
function brokenSlab(R,cx,y0,cz,L,W,T,rot,tilt,col){
  const B=bat(_cellKey("R",cx,cz)),pts=[];
  pts.push([0,0],[L*0.5,rn2(R,-0.05,0.05)*W]);
  const nj=4;for(let j=0;j<=nj;j++)pts.push([L+(R()-0.5)*0.7*W,(j/nj)*W]);// borde quebrado
  pts.push([L*0.45,W+rn2(R,-0.05,0.05)*W],[0,W]);
  const ct=Math.cos(tilt),st=Math.sin(tilt),cr=Math.cos(rot),sr=Math.sin(rot),lift=L/2*st+0.02;
  const P=(u,y,v)=>{const uu=u-L/2,vv=v-W/2,yy=y*ct+uu*st,ux=uu*ct-y*st;
    return [cx+ux*cr-vv*sr,y0+yy+lift,cz+ux*sr+vv*cr];};
  const bot=pts.map(p=>P(p[0],0,p[1])),top=pts.map(p=>P(p[0],T,p[1])),c=_rgb(col,1),yb=y0,h=L*st+T;
  _loft(B,[bot,top],c,yb,h,true,3);
  const cb=_rgb(col,0.45);for(let j=1;j<bot.length-1;j++)triV(B,bot[0],bot[j],bot[j+1],cb,cb,cb,3);// cara inferior
  const RB=0x6a3a22,nr=3+(R()*3|0);// fierros oxidados saliendo del quiebre
  for(let i=0;i<nr;i++){const v=W*(0.15+0.7*(i+R()*0.5)/nr),u0=L-0.1,len=rn2(R,0.35,1.1);
    const p0=P(u0,T*0.5,v),p1=P(u0+len,T*0.5+rn2(R,-0.15,0.2),v+rn2(R,-0.2,0.2));
    rebarRod(B,p0,p1,0.022,RB);
    if(R()<0.6){const p2=[p1[0]+rn2(R,-0.3,0.3),p1[1]-rn2(R,0.15,0.5),p1[2]+rn2(R,-0.3,0.3)];rebarRod(B,p1,p2,0.022,RB);}}}

/* ---- calcomanías de mugre sobre el piso (atlas 2x2: mancha, grietas, aceite, barro) ---- */
const TX_GRIME=(function(){const S=512,H=256,c=mkCanvas(S,S),x=c.getContext("2d"),R=_prng(9137);
  x.fillStyle="#000";x.fillRect(0,0,S,S);
  const blob=(cx,cy,r,a)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,"rgba(255,255,255,"+a+")");
    g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r);};
  // 0: mancha difusa de humedad / hollín
  for(let i=0;i<46;i++){const a=R()*6.283,d=R()*70;blob(128+Math.cos(a)*d,128+Math.sin(a)*d,rn2(R,18,60),rn2(R,0.2,0.42));}
  // 1: grietas ramificadas
  x.strokeStyle="#fff";x.lineCap="round";
  const br=(px,py,a,len,w,dep)=>{x.lineWidth=w;x.beginPath();x.moveTo(px,py);
    for(let i=0;i<len;i++){a+=(R()-0.5)*0.9;px+=Math.cos(a)*7;py+=Math.sin(a)*7;x.lineTo(px,py);
      if(dep<3&&R()<0.12){x.stroke();br(px,py,a+(R()<0.5?1:-1)*rn2(R,0.5,1.2),len*0.5|0,w*0.65,dep+1);x.beginPath();x.moveTo(px,py);}}
    x.stroke();};
  for(let i=0;i<4;i++)br(H+128,128,i*1.57+R()*0.8,14,rn2(R,1.6,2.8),0);
  // 2: mancha de aceite con borde más marcado
  for(let i=0;i<10;i++)blob(128+rn2(R,-25,25),H+128+rn2(R,-25,25),rn2(R,30,70),0.28);
  x.globalCompositeOperation="destination-out";blob(128,H+128,30,0.35);x.globalCompositeOperation="source-over";
  // 3: barro salpicado
  for(let i=0;i<14;i++)blob(H+128+rn2(R,-30,30),H+128+rn2(R,-30,30),rn2(R,20,50),0.4);
  for(let i=0;i<60;i++){const a=R()*6.283,d=rn2(R,50,110);blob(H+128+Math.cos(a)*d,H+128+Math.sin(a)*d,rn2(R,3,9),0.7);}
  // máscara radial por celda: sin bordes cuadrados
  x.globalCompositeOperation="destination-in";
  for(const [ox,oy] of [[0,0],[H,0],[0,H],[H,H]]){const g=x.createRadialGradient(ox+128,oy+128,60,ox+128,oy+128,127);
    g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(1,"rgba(0,0,0,0)");x.save();x.beginPath();x.rect(ox,oy,H,H);x.clip();
    x.fillStyle=g;x.fillRect(ox,oy,H,H);x.restore();}
  x.globalCompositeOperation="source-over";
  const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=ANISO;return t;})();
/* v: 0 mancha · 1 grietas · 2 aceite · 3 barro */
function grime(x,y,z,size,rot,v,col){const B=bat(_cellKey("D",x,z)),h=size/2,c=Math.cos(rot),s=Math.sin(rot),n=B.n,cc=_rgb(col,1);
  const u0=(v&1)*0.5,v0=(v&2)?0:0.5;// canvas: fila de arriba = v alto en UV
  const P=[[-h,-h],[h,-h],[h,h],[-h,h]],UV=[[u0,v0],[u0+0.5,v0],[u0+0.5,v0+0.5],[u0,v0+0.5]];
  for(let i=0;i<4;i++){const p=P[i];B.pos.p3(x+p[0]*c-p[1]*s,y,z+p[0]*s+p[1]*c);B.nor.p3(0,1,0);B.col.p3(cc[0],cc[1],cc[2]);B.uv.p2(UV[i][0],UV[i][1]);}
  B.idx.p3(n,n+2,n+1);B.idx.p3(n,n+3,n+2);B.n+=4;}
/* esparce mugre al azar dentro de un rectángulo */
function grimeField(x0,x1,z0,z1,count,y,seed){const R=_prng(seed||_seed(x0,z0,7));
  for(let i=0;i<count;i++){const x=rn2(R,x0,x1),z=rn2(R,z0,z1),r=R();
    if(r<0.45)grime(x,y,z,rn2(R,3,9),R()*6.283,0,_pick(R,[0x262420,0x1e1c1a,0x2e2a24]));
    else if(r<0.72)grime(x,y,z,rn2(R,2,5.5),R()*6.283,1,0x141416);
    else if(r<0.86)grime(x,y,z,rn2(R,1.4,3.2),R()*6.283,2,0x0e0c0a);
    else grime(x,y,z,rn2(R,2,5),R()*6.283,3,0x3a2c20);}}
function _pick(R,a){return a[(R()*a.length)|0];}

/* consumo de rng() idéntico al rubble() original (7 por pieza + 1, +9 si había fierros): no mueve el resto del mapa */
function rubbleBurn(n){for(let i=0;i<n;i++)for(let k=0;k<7;k++)rng();if(rng()<0.5)for(let k=0;k<9;k++)rng();}

/* ---- modelos .glb hechos con Blender (tools/blender/) ----
   Se empaquetan en modelos/modelos.js (window.MODELOS_GLB) para funcionar también con file://.
   Se leen con glbGeometry (sin GLTFLoader). Cada modelo se dibuja con UN InstancedMesh (1 draw call para todas sus copias), con la textura
   de hormigón del juego encima del color por vértice (que trae la oclusión calculada en Blender). */
const MODEL_INST={};// nombre -> {pl:[[x,y,z,escala,giro]], mesh}
function hasModel(name){return typeof window!=="undefined"&&!!(window.MODELOS_GLB&&window.MODELOS_GLB[name]);}
/* lector mínimo y SÍNCRONO de .glb (una malla, atributos POSITION/NORMAL/TEXCOORD_0/COLOR_0 + índices).
   Síncrono a propósito: el modelo entra al mundo junto con todo lo demás, sin tirones al empezar a jugar. */
function glbGeometry(name){
  const bin=atob(window.MODELOS_GLB[name]),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  const dv=new DataView(u8.buffer);let off=12,json=null,body=null;
  while(off<u8.length){const len=dv.getUint32(off,true),type=dv.getUint32(off+4,true);
    if(type===0x4E4F534A)json=JSON.parse(new TextDecoder().decode(u8.subarray(off+8,off+8+len)));
    else if(type===0x004E4942)body=off+8;off+=8+len;}
  const CT={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
  const acc=k=>{const a=json.accessors[k],bv=json.bufferViews[a.bufferView],T=CT[a.componentType],n=NC[a.type];
    const start=body+(bv.byteOffset||0)+(a.byteOffset||0);
    const arr=new T(u8.buffer.slice(start,start+a.count*n*T.BYTES_PER_ELEMENT));
    return new THREE.BufferAttribute(arr,n,!!a.normalized);};
  const prim=json.meshes[0].primitives[0],A=prim.attributes,g=new THREE.BufferGeometry();
  let pos=acc(A.POSITION); // las posiciones vienen en 2 bytes por eje, repartidas entre el mínimo y el máximo del modelo (la mitad de peso): aquí vuelven a metros
  if(!(pos.array instanceof Float32Array)){const q=json.accessors[A.POSITION],f=new Float32Array(pos.array.length);
    for(let i=0;i<f.length;i++){const k=i%3;f[i]=q.min[k]+pos.array[i]/65535*(q.max[k]-q.min[k]);}pos=new THREE.BufferAttribute(f,3);}
  g.setAttribute("position",pos);
  if(A.NORMAL!=null){let n=acc(A.NORMAL); // los personajes traen las normales en 1 byte por eje (menos peso de carga): aquí vuelven a decimales
    if(!(n.array instanceof Float32Array)){const f=new Float32Array(n.array.length);for(let i=0;i<f.length;i++)f[i]=n.array[i]/127;n=new THREE.BufferAttribute(f,3);}
    g.setAttribute("normal",n);}
  if(A.TEXCOORD_0!=null)g.setAttribute("uv",acc(A.TEXCOORD_0));if(A.COLOR_0!=null)g.setAttribute("color",acc(A.COLOR_0));
  // personajes (tools/blender/personajes.py): pesos por vértice y nombres de sus huesos
  if(A.JOINTS_0!=null){g.setAttribute("skinIndex",acc(A.JOINTS_0));g.setAttribute("skinWeight",acc(A.WEIGHTS_0));
    g.userData.huesos=json.skins[0].joints.map(i=>json.nodes[i].name);g.userData.extras=json.meshes[0].extras||{};}
  if(prim.indices!=null)g.setIndex(acc(prim.indices));
  // textura horneada dentro del .glb (personajes): [color, relieve, material] como bytes de imagen
  if(json.images)g.userData.img=json.images.map(im=>{const bv=json.bufferViews[im.bufferView],s0=body+(bv.byteOffset||0);return {mime:im.mimeType,bytes:u8.slice(s0,s0+bv.byteLength)};});
  const nd=(json.nodes||[]).find(n=>n.mesh===0);
  if(nd){const m=new THREE.Matrix4();if(nd.matrix)m.fromArray(nd.matrix);
    else m.compose(new THREE.Vector3().fromArray(nd.translation||[0,0,0]),new THREE.Quaternion().fromArray(nd.rotation||[0,0,0,1]),new THREE.Vector3().fromArray(nd.scale||[1,1,1]));
    g.applyMatrix4(m);}
  g.computeBoundingSphere();return g;}
/* registra una copia; al final de la construcción (flushModels, desde flushBatches) se crea UN InstancedMesh por modelo */
function placeModel(name,x,y,z,s,rot){(MODEL_INST[name]||(MODEL_INST[name]={pl:[],mesh:null})).pl.push([x,y,z,s,rot]);}
function flushModels(){
  for(const name in MODEL_INST){const M=MODEL_INST[name];if(M.mesh||!M.pl.length)continue;
    const geo=glbGeometry(name);
    const mat=new THREE.MeshStandardMaterial({vertexColors:true,map:TX_CONC,normalMap:PBR_CONC.normalMap,
      normalScale:new THREE.Vector2(0.85,0.85),roughnessMap:PBR_CONC.roughnessMap,roughness:1,metalness:0.04,envMapIntensity:0.85});
    const im=new THREE.InstancedMesh(geo,mat,M.pl.length),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0);
    M.pl.forEach((p,i)=>{q.setFromAxisAngle(up,p[4]);m4.compose(new THREE.Vector3(p[0],p[1],p[2]),q,new THREE.Vector3(p[3],p[3],p[3]));im.setMatrixAt(i,m4);});
    im.castShadow=im.receiveShadow=true;im.frustumCulled=false;scene.add(im);M.mesh=im;}}
/* montón de escombros del piloto Blender (≈7,8 m de ancho a escala 1); misma colisión aproximada que el núcleo procedural */
function modelPile(x,z,r,n){rubbleBurn(n);const s=r/3.6,rot=_prng(_seed(x,z,11))()*6.283;
  placeModel("escombro_piloto",x,0,z,s,rot);addBox(x,0,z,2.6*s,1.1*s,2.6*s,"b");}

/* ---- montón de escombros procedural ----
   Consume de rng() lo mismo que la versión original (rubbleBurn); el detalle sale de una semilla local. */
function rubblePile(x,z,r,n,y0){y0=y0||0;
  rubbleBurn(n);
  const R=_prng(_seed(x,z,r*100+n)),moundH=Math.min(1.7,0.34*r+0.2);
  const hgt=d=>moundH*Math.max(0,1-(d/r)*(d/r));
  const PAL=[0x5a5a62,0x4a4642,0x6a6058,0x3e3a38,0x7a7268,0x58524a];
  const at=dmax=>{const a=R()*6.283,d=Math.sqrt(R())*dmax;return [x+Math.cos(a)*d,z+Math.sin(a)*d,d];};
  // polvo y mugre bajo el montón
  grime(x,y0+0.06,z,r*2.7,R()*6.283,0,0x4a4640);
  grime(x+rn2(R,-r,r)*0.4,y0+0.065,z+rn2(R,-r,r)*0.4,r*1.8,R()*6.283,3,0x3e3830);
  // núcleo: trozos grandes apilados
  const nc=Math.max(2,Math.round(n*0.35));
  for(let i=0;i<nc;i++){const [px,pz,d]=at(r*0.45),s=rn2(R,0.7,1.5)*Math.min(1.3,0.45+r*0.13);
    const yb=y0+hgt(d)*0.45,top=debrisChunk(R,px,yb,pz,s*rn2(R,0.8,1.3),s*rn2(R,0.7,1.1),s*rn2(R,0.45,0.9),_pick(R,PAL));
    if(s>1.05)addBox(px,y0,pz,s*1.3,top-y0,s*1.3,"b");}
  // trozos medianos repartidos
  for(let i=0;i<n;i++){const [px,pz,d]=at(r),s=rn2(R,0.25,0.75)*Math.min(1.2,0.5+r*0.1);
    debrisChunk(R,px,y0+hgt(d)*0.7,pz,s*rn2(R,0.8,1.4),s*rn2(R,0.7,1.1),s*rn2(R,0.4,0.85),_pick(R,PAL));}
  // losas partidas con fierros, inclinadas hacia el centro
  const ns=r>=3.2?1+(r>6?1:0)+(R()<0.4?1:0):(R()<0.35?1:0);
  for(let i=0;i<ns;i++){const a=R()*6.283,d=r*rn2(R,0.35,0.7),sx=x+Math.cos(a)*d,sz=z+Math.sin(a)*d;
    const L=rn2(R,1.6,2.8)*Math.min(1.4,0.5+r*0.12);
    brokenSlab(R,sx,y0,sz,L,rn2(R,1.0,1.8),rn2(R,0.16,0.26),a+Math.PI+rn2(R,-0.4,0.4),rn2(R,0.22,0.55),_pick(R,PAL));}
  // ladrillos sueltos
  if(R()<0.55)for(let i=0,nb=4+(R()*6|0);i<nb;i++){const [px,pz,d]=at(r*1.1);
    debrisChunk(R,px,y0+hgt(d)*0.8,pz,0.13,0.07,0.08,_pick(R,[0x6e3e2c,0x7e4a34,0x5e3626]),{k:4,top:0.95});}
  // gravilla
  for(let i=0,ng=Math.round(r*5);i<ng;i++){const [px,pz,d]=at(r*1.3),s=rn2(R,0.05,0.2);
    debrisChunk(R,px,y0+hgt(d)*0.85,pz,s,s*rn2(R,0.6,1),s*rn2(R,0.5,0.9),_pick(R,PAL),{k:4+(R()*2|0)});}}

/* ---- sacos de arena con forma de saco (abultados, chatos arriba, color y giro variados) ----
   Misma firma y colisión que antes; no usa rng() global. */
function sandbagRow(x0,z0,x1,z1,rows){rows=rows||2;
  const L=Math.hypot(x1-x0,z1-z0),ax=Math.abs(x1-x0)>=Math.abs(z1-z0),n=Math.max(1,Math.round(L/1.1));
  const R=_prng(_seed(x0+x1,z0+z1,rows)),PAL=[0x6a5a3e,0x7a6a48,0x5e5238,0x726448,0x665a44];
  const hl=0.52,hw=0.32,c=0.17,OUT=[[hl,0],[hl-c,hw],[-hl+c,hw],[-hl,0],[-hl+c,-hw],[hl-c,-hw]];
  for(let r=0;r<rows;r++)for(let i=0;i<n;i++){
    const t=(i+0.5+(r%2)*0.5)/n;if(t>1)continue;
    const x=x0+(x1-x0)*t+rn2(R,-0.04,0.04),z=z0+(z1-z0)*t+rn2(R,-0.04,0.04),y=r*0.36;
    const rot=(ax?0:Math.PI/2)+rn2(R,-0.08,0.08),cr=Math.cos(rot),sr=Math.sin(rot),hh=rn2(R,0.33,0.38);
    const ring=(sc,yy,j)=>OUT.map(p=>{const lx=p[0]*sc*(j?rn2(R,0.96,1.04):1),lz=p[1]*sc;return [x+lx*cr-lz*sr,yy,z+lx*sr+lz*cr];});
    const B=bat(_cellKey("R",x,z));
    _loft(B,[ring(0.92,y,0),ring(1.04,y+hh*0.45,1),ring(0.8,y+hh,1)],_rgb(_pick(R,PAL),1),y,hh,true,1.2);}
  const cx=(x0+x1)/2,cz=(z0+z1)/2;addBox(cx,0,cz,ax?L:0.8,rows*0.38,ax?0.8:L,"b");}

/* montículo de tierra removida (al borde de trincheras) */
function spoilHeap(x,z,len,wid,h,rot,seed){const R=_prng(seed||_seed(x,z,3));
  debrisChunk(R,x,0,z,len/2,wid/2,h,_pick(R,[0x3a2a1e,0x32251a,0x42301f]),{k:7,top:0.55,rot:rot||0});}

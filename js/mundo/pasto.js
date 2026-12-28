/* Metrorunners · js/mundo/pasto.js — pasto con altura en todo prado, bandejón y franja verde del mapa. No hay que anotar nada: al terminar el armado, pastoPrepara() junta los
   triángulos de suelo pintados de pasto (materiales G y VR_PAS; en la tierra, VR_TIE, ralo y seco) por cuadros, y pastoPaso() planta matas solo alrededor de la cámara: un cuadro nuevo por vuelta, y los
   lejanos se reciclan. Donde hay encima un sendero, un muro o una losa no crece. Las matas usan la lámina de follaje.js y se hunden en el suelo al alejarse.
   Solo se ve: no choca, no existe en el servidor. Perillas en CONFIG.mundo.pasto. Script clásico. */
"use strict";
const PASTO={T:new Map(),P:new Map(),libres:[],v:new Map(),lej:{value:26},n:0}; // T: triángulos de pasto por cuadro · P: otros suelos, por cuadro · v: cuadros plantados
const pastoK=(i,j)=>i*8192+j;
function pastoPrepara(){
  if(SIN_DIBUJO||!CONFIG.mundo.pasto.cada)return;const L=CONFIG.mundo.pasto.cuadro,mete=(M,i,j,t)=>{const k=pastoK(i,j),l=M.get(k);if(l)l.push(t);else M.set(k,[t]);};
  for(const verde of [true,false])for(const m of verde?BATM:[...BATM,...ALODM]){
    const ti=m.name==="VR_TIE",es=ti||m.name==="G"||m.name==="VR_PAS";if(es!==verde||m.isInstancedMesh||m.isBatchedMesh||!m.geometry?.index||!verde&&(m.material.transparent||m.material.alphaTest>0))continue; // lo demás: todo lo que tenga una cara hacia arriba, también pisos y senderos de casas
    const p=m.geometry.attributes.position.array,c=m.geometry.attributes.color?.array,I=m.geometry.index.array;
    for(let q=0;q<I.length;q+=3){const a=I[q]*3,b=I[q+1]*3,d=I[q+2]*3,ux=p[b]-p[a],uy=p[b+1]-p[a+1],uz=p[b+2]-p[a+2],vx=p[d]-p[a],vy=p[d+1]-p[a+1],vz=p[d+2]-p[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
      if(ny<=0||ny<0.8*Math.hypot(nx,ny,nz)||ny<1e-4)continue;
      const x0=Math.floor(Math.min(p[a],p[b],p[d])/L),x1=Math.floor(Math.max(p[a],p[b],p[d])/L),z0=Math.floor(Math.min(p[a+2],p[b+2],p[d+2])/L),z1=Math.floor(Math.max(p[a+2],p[b+2],p[d+2])/L);
      if(verde){if(!c||!ti&&c[a+1]<c[a]*0.93)continue;const t=[p,a,b,d,c,ti];for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++)mete(PASTO.T,i,j,t);} // café: tierra
      else for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++)if(PASTO.T.has(pastoK(i,j)))mete(PASTO.P,i,j,[p,a,b,d]);}}
}
// alto del triángulo t en (x,z), o null si cae fuera; o: si viene, recibe el color del suelo ahí
function pastoEn(t,x,z,o){const [p,a,b,d,c]=t,x0=p[a],z0=p[a+2],e=p[b]-x0,f=p[b+2]-z0,g=p[d]-x0,h=p[d+2]-z0,D=e*h-g*f;if(!D)return null;const u=((x-x0)*h-g*(z-z0))/D,v=(e*(z-z0)-(x-x0)*f)/D;if(u<0||v<0||u+v>1)return null;
  if(o)for(let k=0;k<3;k++)o[k]=c[a+k]+(c[b+k]-c[a+k])*u+(c[d+k]-c[a+k])*v;return p[a+1]+(p[b+1]-p[a+1])*u+(p[d+1]-p[a+1])*v;}
/* una mata: tres láminas cruzadas de distinto alto; aCel corre la lámina a pasto verde o seco */
function pastoGeo(){if(PASTO.g)return PASTO.g;const pos=[],uv=[],nor=[],idx=[];
  for(const [g,w,h,v,s] of [[0.2,0.4,0.2,0.94,1],[1.3,0.34,0.27,0.94,-1],[2.35,0.4,0.16,0.94,1]]){const X=Math.cos(g)*w,Z=Math.sin(g)*w,b=pos.length/3;for(const [a,y] of [[-1,0],[1,0],[1,1],[-1,1]]){pos.push(X*a,y*h-0.015,Z*a);uv.push((a*s*0.47+0.5)/4,(y*v+0.015)/4);nor.push(X*a*0.5,1,Z*a*0.5);}idx.push(b,b+1,b+2,b,b+2,b+3);}
  const G=PASTO.g=new THREE.BufferGeometry();G.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));G.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));G.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));G.setIndex(idx);return G;}
function pastoMaterial(){if(PASTO.m)return PASTO.m;
  const m=PASTO.m=new THREE.MeshLambertMaterial({map:follajeImagen("ramas.webp"),alphaTest:0.38,side:THREE.DoubleSide});m.alphaToCoverage=true;m.userData.liso=true;
  m.onBeforeCompile=s=>{vientoPone(s);s.uniforms.uLej=PASTO.lej;
    s.vertexShader="uniform float uLej;attribute vec2 aCel;varying float vPie;\n"+s.vertexShader.replace("#include <uv_vertex>","#include <uv_vertex>\nvMapUv+=aCel;")
      .replace("#include <begin_vertex>",`#include <begin_vertex>
{vec3 o=instanceMatrix[3].xyz;float k=1.-smoothstep(uLej*.68,uLej,distance(o.xz,cameraPosition.xz)),e=max(position.y+.015,0.),fG=vientoEn(o.xz),fP=dot(o.xz,vec2(1.9,1.3));vPie=clamp(e*5.5,0.,1.);transformed.y=transformed.y*k-(1.-k)*.05;
transformed.xz+=(vec2(1.,.5)*fG*.16+vec2(sin(uVT*2.3+fP),cos(uVT*1.9+fP*1.4))*(.02+.09*fG))*e*k;}`);
    s.fragmentShader="varying float vPie;\n"+FOL_CORTE+s.fragmentShader.replace("#include <map_fragment>","{vec4 q=texture2D(map,vMapUv);q.a=folA(q.a,dFdx(vMapUv),dFdy(vMapUv));diffuseColor*=q;diffuseColor.rgb*=mix(.5,1.1,vPie);}")
      .replace("#include <normal_fragment_begin>",THREE.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0","1.0"));};
  m.customProgramCacheKey=()=>"pasto";return m;}
const PASTO_MAX=900;
function pastoMalla(){const g0=pastoGeo(),g=new THREE.BufferGeometry();for(const n in g0.attributes)g.setAttribute(n,g0.attributes[n]);g.setIndex(g0.index);g.setAttribute("aCel",new THREE.InstancedBufferAttribute(new Float32Array(PASTO_MAX*2),2));
  const o=new THREE.InstancedMesh(g,pastoMaterial(),PASTO_MAX);o.setColorAt(0,new THREE.Color(1,1,1));o.receiveShadow=true;o.castShadow=false;o.name="pasto";o.matrixAutoUpdate=false;o.boundingSphere=new THREE.Sphere();scene.add(o);return o;}
const _pq=[0,0,0];
function pastoPlanta(i,j,o){const C=CONFIG.mundo.pasto,L=C.cuadro,k=pastoK(i,j),T=PASTO.T.get(k),S=PASTO.P.get(k)||[],R=aRand(Math.abs(i*7919+j*104729)%2147483647),n=Math.min(PASTO_MAX,Math.round(L*L/C.cada)),M=o.instanceMatrix.array,K=o.instanceColor.array,A=o.geometry.attributes.aCel.array,X=CAIDO_SOBRE.filter(c=>Math.abs(c[0]-(i+0.5)*L)<L&&Math.abs(c[1]-(j+0.5)*L)<L);let q=0,y0=1e9,y1=-1e9;
  for(let a=0;a<n;a++){const x=(i+R())*L,z=(j+R())*L,g=R()*6.283,e=R(),f=R(),r=R();let y=null,ti=false;for(const t of T)if((y=pastoEn(t,x,z,_pq))!==null){ti=t[5];break;}if(y===null||X.length&&caidoTapa(x,z,X))continue;
    // ralo a manchones, como el color del suelo
    const v=0.5+0.5*Math.sin(x*0.31+Math.sin(z*0.23)*2.1)*Math.cos(z*0.27+Math.sin(x*0.19)*1.7);if(f>(ti?0.75*(v-0.42):0.72+0.4*v))continue; // en patios y sitios de tierra, solo manchones secos
    if(ti){const l=(_pq[0]+_pq[1]+_pq[2])/3;_pq[0]=l*1.1;_pq[1]=l;_pq[2]=l*0.75;}
    if(S.some(t=>{const w=pastoEn(t,x,z);return w!==null&&w>y-0.03&&w<y+0.4;})||!pastoAire(x,z,y))continue;
    const h=(0.7+e*0.75+(v>0.7?0.35*e:0))*(ti?1:lerp(0.4,1,clamp(v*1.6,0,1))),w=0.8+e*0.5,c=Math.cos(g)*w,s=Math.sin(g)*w,b=q*16;M[b]=c;M[b+1]=0;M[b+2]=-s;M[b+3]=0;M[b+4]=0;M[b+5]=h;M[b+6]=0;M[b+7]=0;M[b+8]=s;M[b+9]=0;M[b+10]=c;M[b+11]=0;M[b+12]=x;M[b+13]=y;M[b+14]=z;M[b+15]=1;
    const seco=_pq[0]>_pq[1]*0.96||r<0.22+0.3*(1-v),mx=Math.max(_pq[0],_pq[1],_pq[2],0.01),l=C.claro*(0.8+0.4*r);for(let u=0;u<3;u++)K[q*3+u]=lerp(1,_pq[u]/mx,0.4)*l;A[q*2]=seco?0.75:0.5;A[q*2+1]=0.25;q++;y0=Math.min(y0,y);y1=Math.max(y1,y);}
  o.count=q;o.visible=q>0;if(!q)return;o.boundingSphere.center.set((i+0.5)*L,(y0+y1)/2,(j+0.5)*L);o.boundingSphere.radius=L*0.75+(y1-y0)/2+0.5;
  for(const b of [o.instanceMatrix,o.instanceColor,o.geometry.attributes.aCel]){b.clearUpdateRanges();b.addUpdateRange(0,q*b.itemSize);b.needsUpdate=true;}}
// nada sólido encima, ni techo (adentro no crece): comLibre cuenta también lo que está cerca, y junto a una solera dejaba una franja pelada
function pastoAire(x,z,y){for(const b of qBoxes(x,x,z,z))if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.y1>y+0.25&&b.y0<y+9)return false;return true;}
function pastoPaso(){
  if(!PASTO.T.size)return;const C=CONFIG.mundo.pasto,L=C.cuadro,c=camera.position,r=C.lejos+L*0.71,ci=Math.floor(c.x/L),cj=Math.floor(c.z/L),n=Math.ceil(r/L);PASTO.lej.value=C.lejos;
  const lejos=(i,j)=>Math.hypot((i+0.5)*L-c.x,(j+0.5)*L-c.z);
  for(const [k,e] of PASTO.v)if(lejos(e.i,e.j)>r+L){PASTO.v.delete(k);if(e.o){e.o.visible=false;PASTO.libres.push(e.o);}}
  let m=null,d=r;for(let i=ci-n;i<=ci+n;i++)for(let j=cj-n;j<=cj+n;j++){const k=pastoK(i,j);if(!PASTO.T.has(k)||PASTO.v.has(k))continue;const q=lejos(i,j);if(q<d){d=q;m=[i,j,k];}}
  if(!m)return;const o=PASTO.libres.pop()||pastoMalla();PASTO.v.set(m[2],{i:m[0],j:m[1],o});pastoPlanta(m[0],m[1],o);
}

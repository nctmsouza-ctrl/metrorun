/* Metrorunners · js/mundo/viento.js — el viento de la calle: ráfagas que recorren el mapa, iguales para cables, papeles y ceniza, y los cables que se mecen con ellas.
   La misma cuenta está en JS (vientoEn) y en el sombreado (VIENTO_GL). Solo dibujo, sin azar del mapa. Perillas en CONFIG.ambiente.
   Script clásico: va después de ciudad.js. */
"use strict";
const VIENTO={dir:CONFIG.ambiente.viento.dir,f:{value:1}}; // f: fuerza general (sube en la tormenta del Templo)
// fuerza de la ráfaga en un punto, de 0 a 1: en promedio 0,4
function vientoEn(x,z,t=WIND_U.uTime.value){const a=x*0.031+z*0.011-t*0.33;return clamp(0.42+0.36*(Math.sin(a)+0.6*Math.sin(x*0.0713+z*0.0453-t*0.71+1.7)),0,1);}
const VIENTO_GL=`uniform float uVT,uVF;uniform vec2 uVD;
float vientoEn(vec2 p){return clamp(.42+.36*(sin(p.x*.031+p.y*.011-uVT*.33)+.6*sin(p.x*.0713+p.y*.0453-uVT*.71+1.7)),0.,1.)*uVF;}
`;
function vientoPone(s){s.uniforms.uVT=WIND_U.uTime;s.uniforms.uVF=VIENTO.f;s.uniforms.uVD=VIENTO.d2||(VIENTO.d2={value:new THREE.Vector2(...VIENTO.dir)});s.vertexShader=VIENTO_GL+s.vertexShader;}
/* ---- cables ----
   Cada cable es un péndulo que cuelga de sus dos puntas: la ráfaga lo inclina y se balancea a su ritmo propio, más lento mientras más cuelga.
   uv.x: comba en cm + peso del punto (0 en las puntas) · uv.y: rumbo del cable (64 pasos) + fase */
function cableMaterial(){
  if(MATB.PZ_CAB)return;const m=MATB.PZ_CAB=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.72,metalness:0.05,envMapIntensity:0.6});
  m.onBeforeCompile=s=>{acabadoSombrea(s,false);vientoPone(s);s.uniforms.uCable={value:CONFIG.ambiente.cables};
    s.vertexShader="uniform float uCable;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
{float cS=floor(uv.x)*.01,cD=cS*fract(uv.x),cA=floor(uv.y)*.0490874,cF=fract(uv.y)*6.283,cW=sqrt(12./max(cS,.15)),cG=vientoEn(position.xz);vec2 cP=vec2(-sin(cA),cos(cA));
float cT=(dot(uVD,cP)*cG*.34+(.025+.15*cG)*(.7*sin(cW*uVT+cF)+.3*sin(cW*1.83*uVT+cF*2.)))*uCable;transformed.xz+=cP*(cD*sin(cT));transformed.y+=cD*(1.-cos(cT));}`);};
}
// cable de a a b (metros del mapa) que cuelga "comba" al medio; r: radio. piso: bajo este alto se apoya en el suelo y ya no se mece
function cableVivo(a,b,comba,r=0.012,col=0x0e0f10,piso=0.05){
  if(SIN_DIBUJO)return;cableMaterial();
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],H=Math.hypot(dx,dz),L=Math.hypot(H,dy);if(L<0.05)return;
  const n=clamp(Math.ceil(L/2.8),6,16),A=((Math.atan2(dz,dx)%Math.PI)+Math.PI)%Math.PI,q=Math.abs(Math.sin(a[0]*12.99+a[2]*78.23+a[1]*37.7)*43758.5),F=Math.min(63,Math.floor(A/Math.PI*64))+(q%1)*0.98,S=Math.min(990,Math.round(comba*100));
  // base fija para todo el cable: los tramos calzan sin cortes
  const u=H>1e-3?[-dz/H,0,dx/H]:[1,0,0],e=[dx/L,dy/L,dz/L],v=[e[1]*u[2]-e[2]*u[1],e[2]*u[0]-e[0]*u[2],e[0]*u[1]-e[1]*u[0]],K=r>0.025?5:3;
  const P=[];for(let i=0;i<=n;i++){const t=i/n,y=lerp(a[1],b[1],t)-comba*4*t*(1-t),w=4*t*(1-t)*clamp((y-piso)/1.5,0,1);P.push([lerp(a[0],b[0],t),Math.max(piso,y),lerp(a[2],b[2],t),S+w*0.98]);}
  const f=(p,k)=>{const g=k/K*6.2832,c=Math.cos(g)*r,s=Math.sin(g)*r;return [p[0]+u[0]*c+v[0]*s,p[1]+u[1]*c+v[1]*s,p[2]+u[2]*c+v[2]*s];};
  for(let i=0;i<n;i++)for(let k=0;k<K;k++)pzQ("PZ_CAB",f(P[i],k),f(P[i],k+1),f(P[i+1],k+1),f(P[i+1],k),col,[[P[i][3],F],[P[i][3],F],[P[i+1][3],F],[P[i+1][3],F]]);
}

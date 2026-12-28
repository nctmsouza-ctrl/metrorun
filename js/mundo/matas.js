/* Metrorunners · js/mundo/matas.js — la forma de cada mata de pasto o maleza (la pide pzMata, maipu-plaza-metro-base.js): láminas de follaje.js que nacen juntas y se abren hacia afuera, dobladas,
   en vez de tres planos parados en cruz. La maleza de hoja ancha crece aplastada, en roseta. Solo dibujo. Script clásico. */
"use strict";
// lo que tapa el suelo donde podría salir pasto: [x, z, coseno, seno, medio largo, medio ancho] de cada paño de muro caído (calle-caidos.js). MATAS_YA: las que ya estaban cuando cayó
const CAIDO_SOBRE=[],MATAS_YA=[];
const caidoTapa=(x,z,L=CAIDO_SOBRE,m=0)=>L.some(q=>{const a=x-q[0],b=z-q[1];return Math.abs(a*q[2]+b*q[3])<q[4]+m&&Math.abs(b*q[2]-a*q[3])<q[5]+m;});
// k: celda de follaje; w: ancho; H: alto; a: giro; q: azar 0 a 1 de esta mata; t: color
function mataForma(k,x,y,z,w,H,a,q,t){
  if(caidoTapa(x,z,CAIDO_SOBRE,0.12))return;MATAS_YA.push([x,z]);
  const R=aRand((q*1e6|0)+3),r=(e,f)=>e+(f-e)*R(),ancha=k===FOL_C.maleza[0],n=ancha?6:4,U=FOL_UV(k),B=bat("PZ_HOJ@f"+Math.floor((x+1200)/125)+"."+Math.floor((z+800)/125)),c=pzCol(t);
  for(let i=-1;i<n;i++){
    // -1: la del centro, casi derecha
    const g=a+i*6.283/n+r(-0.35,0.35),ox=Math.cos(g),oz=Math.sin(g),W=(ancha?i<0?0.42:r(0.36,0.5):r(0.5,0.72))*w,L=(ancha?Math.max(H*0.9,w*r(0.5,0.72)):H*r(0.85,1.25)),i0=i<0?(ancha?0.3:r(-0.1,0.1)):ancha?r(0.55,0.85):r(0.2,0.6),i1=i<0?i0*2:ancha?i0+r(0.35,0.75):i0+r(0.25,0.55),s=R()<0.5?1:-1,v=r(0.82,1.08),b0=B.n;
    let o=i<0?0:w*(ancha?0.02:0.07),h=-0.03;
    for(let j=0;j<3;j++){if(j){const e=j<2?i0:i1;o+=Math.sin(e)*L/2;h+=Math.cos(e)*L/2;}const f=[0.42,0.85,1.05][j]*v,m=W*(ancha?[0.75,1,0.95][j]:[0.9,1,1.12][j]);
      for(const e of [-1,1]){const p=[x+ox*o-oz*m*e,y+h,z+oz*o+ox*m*e],l=Math.hypot(0.45,1,0.25);pzV(B,p,[(ox*0.45-oz*e*0.25)/l,1/l,(oz*0.45+ox*e*0.25)/l],e*s<0?U[0]:U[2],U[1]+(U[3]-U[1])*j/2,c.map(d=>d*f));}}
    B.idx.p3(b0,b0+1,b0+3);B.idx.p3(b0,b0+3,b0+2);B.idx.p3(b0+2,b0+3,b0+5);B.idx.p3(b0+2,b0+5,b0+4);B.n+=6;}
}

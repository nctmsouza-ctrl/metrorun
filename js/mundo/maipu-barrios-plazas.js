/* Metrorunners · js/mundo/maipu-barrios-plazas.js — plazas chicas de los barrios del Maipú real: sendero, bancas, farol, juegos, matas y basura sobre cada paño verde del mapa.
   El lugar y la forma son reales (áreas verdes del mapa abierto); lo que hay encima es estimado. Corre dentro de maipuLejos(), antes de los árboles. Script clásico. */
"use strict";
// centro aproximado de cada área; quedan fuera la plaza, la ex Medialuna, el Templo y los bandejones
const LB_PLAZAS=[[-544,-81],[-559,274],[775,202],[873,130],[579,339],[633,-174],[-308,368],[501,-101],[-902,-334],[-831,-141],[825,-42],[500,-57],[456,-92]];
function barriosPlazas(){const topa=lbObstaculos();let n=0;
  for(const [k,Q] of MAIPU_LEJOS.areas){if(k!==2)continue;const P=[];let cx=0,cz=0;for(let i=0;i<Q.length;i+=2){P.push([Q[i]/10,Q[i+1]/10]);cx+=Q[i]/5/Q.length;cz+=Q[i+1]/5/Q.length;}
    if(!LB_PLAZAS.some(([x,z])=>Math.abs(x-cx)<2&&Math.abs(z-cz)<2))continue;n++;const id=n;
    // centro de verdad: el punto de adentro más lejos del borde
    const borde=(x,z)=>Math.min(...P.map((a,i)=>segDist(x,z,a[0],a[1],P[(i+1)%P.length][0],P[(i+1)%P.length][1])));let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,m=[-1];for(const p of P){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1]);}
    for(let x=x0+1;x<x1;x+=1.5)for(let z=z0+1;z<z1;z+=1.5)if(ljPol(x,z,P)&&!topa(lbEsq(x,z,2,2,0,0))){const b=borde(x,z);if(b>m[0])m=[b,x,z];}if(m[0]<2.5)continue;
    const [r,X,Z]=m,libre=(x,z,q)=>ljPol(x,z,P)&&borde(x,z)>q&&ljD(x,z)>q&&!topa(lbEsq(x,z,q*2,q*2,0,0)),pon=(x,z,q)=>ljAnota(lbEsq(x,z,q*2,q*2,0,0));
    // ramales del sendero: hacia las tres direcciones en que la plaza llega más lejos
    const D=[];for(let a=0;a<12;a++){const u=Math.cos(a*Math.PI/6),v=Math.sin(a*Math.PI/6);let l=0;while(l<60&&ljPol(X+u*(l+1),Z+v*(l+1),P)&&!topa(lbEsq(X+u*(l+1),Z+v*(l+1),1.6,1.6,0,0)))l++;D.push([l,u,v,a]);}D.sort((a,b)=>b[0]-a[0]);const E=[];for(const d of D)if(E.length<3&&d[0]>4&&!E.some(e=>Math.min(Math.abs(e[3]-d[3]),12-Math.abs(e[3]-d[3]))<3))E.push(d);
    for(const [l,u,v] of E)for(let t=0;t<l;t+=2)pon(X+u*t,Z+v*t,0.8);
    estEn("@plz"+id,0,0,0,()=>{const R=aRand(6000+id),Y=0.15;if(!SIN_DIBUJO)for(const [l,u,v] of E)rzSenda([[X,Z],[X+u*l,Z+v*l]],1.5,0xa8a294,aRand(6100+id),()=>Y+0.015);
      rzFarol(X+1.3,Z-1.3,R,Y);let j=0;for(const [l,u,v] of E){const t=Math.min(l-1.5,3.5+j*1.5),x=X+u*t-v*1.7,z=Z+v*t+u*1.7;if(l>5&&libre(x,z,1.1)){rzBanca(x,z,Math.atan2(v,u),R()<0.3,R,Y);pon(x,z,1.1);}j++;}
      // juegos donde quepan 3 m libres fuera del sendero
      if(r>5)for(let i=0;i<40;i++){const a=R()*6.283,q=4.6+R()*(r-2),x=X+Math.cos(a)*q,z=Z+Math.sin(a)*q;if(!libre(x,z,2.4)||E.some(([l,u,v])=>segDist(x,z,X,Z,X+u*l,Z+v*l)<3.2))continue;pon(x,z,2.4);lbJuegos(x,z,R()*3,R);break;}
      for(let i=0,c=Math.min(40,(x1-x0)*(z1-z0)/22);i<c;i++){const x=lerp(x0,x1,R()),z=lerp(z0,z1,R()),h=0.6+R()*0.5,g=0.3+R()*0.5;if(libre(x,z,0.5)&&!E.some(([l,u,v])=>segDist(x,z,X,Z,X+u*l,Z+v*l)<1.2))pzMata(x,Y,z,h,g,i%3?0x7a8448:0x9a8c58);}
      orPapeles(X-r*0.7,Z-r*0.7,X+r*0.7,Z+r*0.7,Y+0.03,14,R);});}}
// columpio de dos puestos y resbalín sobre un óvalo de tierra
function lbJuegos(x,z,g,R){const Y=0.15,K=C3([0xa84a34,0x3a6a94,0xb0983a][Math.floor(R()*3)]),A=C3([0x3a6a94,0x5a7a4a][Math.floor(R()*2)]);if(!SIN_DIBUJO)pzMalla("G",Array.from({length:12},(_,i)=>[x+Math.cos(i/12*6.2832)*2.8,z+Math.sin(i/12*6.2832)*2.8]),Y+0.03,0x8c7c62,2.5,0x92825f);
  orEn(x,z,g,0,()=>{for(const b of [-1.6,1.6]){for(const u of [-0.7,0.7])aseg("met",[-1.2+u,Y,b],[-1.2,2.3,b],0.06,K);orCol(-1.9,b-0.06,-0.5,b+0.06,Y,2.2);}aseg("met",[-1.2,2.3,-1.6],[-1.2,2.3,1.6],0.07,K);for(const b of [-0.9,-0.4,0.4,0.9])aseg("met",[-1.2,2.28,b],[-1.2,b>0&&R()<0.5?1.1:0.6,b],0.016,BC.metal);orB("plas",-1.34,-0.95,-1.06,-0.35,0.56,0.6,BC.negro);
    for(const b of [-0.3,0.3])aseg("met",[1.9,Y,b],[1.9,1.5,b],0.05,A);for(let i=0;i<5;i++)aseg("met",[1.9,0.4+i*0.25,-0.3],[1.9,0.4+i*0.25,0.3],0.03,A);lq("lac",[1.85,1.42,0.3],[0.1,0.3,0.3],[0.1,0.3,-0.3],[1.85,1.42,-0.3],A);lq("lac",[1.85,1.39,-0.3],[0.1,0.27,-0.3],[0.1,0.27,0.3],[1.85,1.39,0.3],A);orCol(0.8,-0.3,1.95,0.3,Y,1);});}

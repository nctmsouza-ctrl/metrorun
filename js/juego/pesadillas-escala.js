/* Metrorunners · js/juego/pesadillas-escala.js — cómo suben y bajan las Pesadillas por la escala del núcleo de la torre médica. La ruta (pesadillas-ruta.js) busca en un solo piso; entre pisos
   se sigue esta línea, hecha a mano: vestíbulo, tramo que sube al poniente, descanso, tramo que sube al oriente. Corre igual solo y en el servidor. Script clásico: va después de pesadillas-ruta.js. */
"use strict";
const PES_ESC={x0:PT.hueco[0]+25,x1:PT.hueco[2]+25,z0:12-PT.hueco[3],z1:12-PT.hueco[1],borde:1.4,ancho:0.62,alto:3.1, // vacío de la escala en metros del juego · borde: del vestíbulo que ya cuenta como escala · ancho y alto: hasta qué cuerpo cabe
  Y:[PJ_F[1],(PJ_F[1]+PJ_PAR)/2,...Array.from({length:PT.NF+1},(_,i)=>ptY(i+1))],P:[],sale:null};
{const E=PES_ESC,x=E.x1+0.7,d=E.x0+0.65,a=E.z1-0.7,b=E.z0+0.7;E.sale=[x,E.z1+1.25];
  E.Y.forEach((y,i)=>{E.P.push([x,a,y]);const s=E.Y[i+1];if(s!==undefined){const m=(y+s)/2;E.P.push([d,a,m],[d,b,m],[x,b,s]);}});} // cuatro puntos por nivel
const escDentro=(x,z)=>x>PES_ESC.x0&&x<PES_ESC.x1+PES_ESC.borde&&z>PES_ESC.z0&&z<PES_ESC.z1;
// en qué nivel de la torre está quien anda a la altura y (-1: en ninguno)
function escNivel(x,z,y){
  const E=PES_ESC;if(x<PJ_W+25||x>PJ_E+25||z<12-PJ_N||z>12-PJ_S)return -1;
  for(let i=0;i<E.Y.length;i++)if(i!==1&&y>E.Y[i]-0.6&&y<E.Y[i]+2.6)return i;return -1; // el nivel 1 es solo un descanso, sin salida
}
// lugar en la línea: 4 por nivel, con la parte del tramo que lleva
function escLugar(x,z,y){
  const P=PES_ESC.P;let m=1e9,r=0;
  for(let i=0;i+1<P.length;i++){const p=P[i],q=P[i+1],a=q[0]-p[0],b=q[1]-p[1],c=q[2]-p[2],k=clamp(((x-p[0])*a+(z-p[1])*b+(y-p[2])*c)/(a*a+b*b+c*c||1),0,1),d=Math.hypot(p[0]+a*k-x,p[1]+b*k-z,(p[2]+c*k-y)*2);if(d<m-1e-6){m=d;r=i+k;}}
  return r;
}
// alto de la escala bajo quien anda a la altura y (null: fuera del vacío). Sin esto, el piso de la torre la tapaba y las criaturas caminaban en el aire
function escSuelo(x,z,y){
  const E=PES_ESC;if(x<=E.x0||x>=E.x1||z<=E.z0||z>=E.z1)return null;
  const k=clamp((E.x1-x)/(E.x1-E.x0-1.3),0,1),sur=z<(E.z0+E.z1)/2;let r=E.Y[0];
  for(let i=0;i+1<E.Y.length;i++){const h=(E.Y[i+1]-E.Y[i])/2,s=E.Y[i]+(sur?h*(2-k):h*k);if(s<=y+0.4)r=s;}
  return r;
}
// a qué punto ir para llegar a (x,z,y) cuando hay que cambiar de piso: [x, z, si va derecho]. null: están en el mismo piso, o no hay escala que sirva
function escPaso(e,x,z,y){
  if(!MAIPU_REAL_ON||y===undefined||e.r>PES_ESC.ancho||e.h>PES_ESC.alto||e.air)return null;
  const E=PES_ESC,yo=escDentro(e.x,e.z)&&e.y>E.Y[0]-0.6,el=escDentro(x,z)&&y>E.Y[0]-0.6,n=escNivel(e.x,e.z,e.y),m=escNivel(x,z,y);
  if(!yo){
    if(n<0||!el&&(m<0||m===n))return null;
    const d=Math.hypot(E.sale[0]-e.x,E.sale[1]-e.z);
    return d<0.55||e.x>E.x1&&e.x<E.x1+E.borde&&e.z<E.sale[1]&&e.z>E.z1-0.1?[E.P[0][0],E.P[0][1],true]:[...E.sale,false]; // por la puerta y el pasillo la lleva la ruta de siempre
  }
  if(!el&&m<0)return null;
  const s=escLugar(e.x,e.z,e.y),t=el?escLugar(x,z,y):m*4;
  if(!el&&Math.abs(s-t)<0.3)return[...E.sale,true];
  const u=Math.min(Math.floor(s),E.P.length-2),p=E.P[u],w=E.P[u+1],k=s-u,px=p[0]+(w[0]-p[0])*k,pz=p[1]+(w[1]-p[1])*k;if(Math.hypot(px-e.x,pz-e.z)>0.45)return[px,pz,true]; // primero al medio del tramo, para no engancharse en la esquina
  const sube=t>s;let v=sube?Math.floor(s+1e-3)+1:Math.ceil(s-1e-3)-1;const lejos=i=>Math.hypot(E.P[i][0]-e.x,E.P[i][1]-e.z);
  while(E.P[v]&&(sube?v<t:v>t)&&lejos(v)<0.4)v+=sube?1:-1;
  if(!E.P[v]||(sube?v>=t:v<=t)){if(el)return[x,z,true];v=t;}
  return[E.P[v][0],E.P[v][1],true];
}
// camina por la escala hacia (x,z,y); null si no hace falta
function escCamina(e,x,z,y,vel,dt){
  const q=escPaso(e,x,z,y);if(!q)return null;
  if(e.casaY===undefined&&!escDentro(e.x,e.z))e.casaY=e.y; // de qué piso salió, para volver
  if(!q[2])return pesCamina(e,q[0],q[1],vel,dt);
  const g=e.guia;e.guia=true;const v=pesCamina(e,q[0],q[1],vel,dt);e.guia=g;return v;
}

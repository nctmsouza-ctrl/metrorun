/* Metrorunners · js/mundo/maipu-rejas.js — rejas hacia la calle de la Municipalidad y del Mercado (Maipú real), con sus portones, jardineras de
   ladrillo y casetas. Referencia: Street View de mayo y julio de 2025, mirado desde 5 de Abril y Primera Transversal. Script clásico. */
"use strict";
const RJC={blanco:C3(0xb9bbb4),ladrillo:C3(0x7c4636),azul:C3(0x274a8c)};
// reja de barrotes planos con postes; h: alto. A veces falta un barrote o hay un paño botado
function rejaCalle(x0,z0,x1,z1,h,R,pil){const Y=0.15,l=Math.hypot(x1-x0,z1-z0),u=(x1-x0)/l,v=(z1-z0)/l,n=Math.max(1,Math.round(l/2.6)),p=l/n,K=RJC.blanco,P=(t,y)=>[x0+u*t,y,z0+v*t];
  for(let i=0;i<n;i++){const a=i*p,b=a+p,cae=!pil&&R()<0.05;if(i||!pil)aseg("fierro",P(a,Y),P(a,Y+h+0.05),0.07,K);if(cae){const w=0.5;for(let t=a+0.15;t<b;t+=0.24){const A=P(t,Y+0.04);aseg("fierro",A,[A[0]+v*h*0.9,Y+0.08+w*0.1,A[2]-u*h*0.9],0.03,K);}continue;}
    for(const y of [0.22,h-0.22])aseg("fierro",P(a,Y+y),P(b,Y+y),0.045,K);for(let t=a+0.16;t<b-0.04;t+=0.2)if(R()>0.04){const s=0.022,A=P(t-s,Y+0.06),B=P(t+s,Y+0.06),C=P(t+s,Y+h),D=P(t-s,Y+h);lq("fierro",A,B,C,D,K);lq("fierro",B,A,D,C,K);}
    const A=P(a,0),B=P(b,0);orCol(Math.min(A[0],B[0])-0.04,Math.min(A[2],B[2])-0.04,Math.max(A[0],B[0])+0.04,Math.max(A[2],B[2])+0.04,Y,Y+h);}
  if(!pil)aseg("fierro",P(l,Y),P(l,Y+h+0.05),0.07,K);}
// hoja de portón con aspa, girada g desde su gozne
function hojaAspa(x,z,g,w,h,col){orEn(x,z,g,0,()=>{const K=col||RJC.blanco,Y=0.22;for(const [a,b] of [[[0,Y,0],[0,Y+h,0]],[[w,Y,0],[w,Y+h,0]],[[0,Y,0],[w,Y,0]],[[0,Y+h,0],[w,Y+h,0]],[[0,Y,0],[w,Y+h,0]],[[0,Y+h,0],[w,Y,0]]])aseg("fierro",a,b,0.06,K);for(let t=0.22;t<w;t+=0.22)aseg("fierro",[t,Y,0],[t,Y+h,0],0.02,K);orCol(0,-0.04,w,0.04,0.15,Y+h);});}
// hoja de barrotes verticales, en el marco local (desde el gozne, a lo largo de a)
function hojaRecta(w,h,K){const Y=0.22;for(let t=0;t<=w+0.01;t+=w/Math.round(w/0.14))aseg("fierro",[t,Y,0],[t,Y+h,0],t<0.01||t>w-0.02?0.05:0.022,K);for(const y of [0,h*0.5,h])aseg("fierro",[0,Y+y,0],[w,Y+y,0],0.04,K);orCol(0,-0.04,w,0.04,0.15,Y+h);}
// jardinera redonda de ladrillo
function jardinera(x,z,r){acylL("brick",x,0.15,z,r,0.6,14,RJC.ladrillo,false);acylL("conc",x,0.75,z,r+0.04,0.06,14,BC.gris,true);orPlano("conc",x-r*0.6,z-r*0.6,x+r*0.6,z+r*0.6,0.82,true,C3(0x3c3022));orCol(x-r*0.85,z-r*0.85,x+r*0.85,z+r*0.85,0.15,0.8);for(let i=0;i<4;i++)pzMata(x+Math.cos(i*1.6)*r*0.4,0.8,z+Math.sin(i*1.6)*r*0.4,0.7,0.5,0x7c8f5c);}
function rejasConstruir(){orFr(0,0,0);AS=ASTAT;ACM=[1,1,1];AIN=null;AGR=0;ACELL=-1;const R=aRand(350),Z=-25.2,X=391.4,Y=0.15;
  // 5 de Abril: reja blanca con dos portones de aspa; el del pabellón de teja quedó abierto
  ACH="@or9.5";for(const [a,b] of [[246.4,253.2],[259.2,277.4],[281,291.4],[295.6,X]])rejaCalle(a,Z,b,Z,2,R);hojaAspa(253.3,Z,-1.9,2.9,1.8);hojaAspa(259.1,Z,Math.PI-0.25,2.9,1.8);hojaAspa(277.5,Z,-1.2,1.7,1.8);hojaAspa(291.5,Z,-1.4,2,1.8);
  jardinera(252.4,-28.6,0.95);jardinera(260.2,-28.4,0.95);
  // Primera Transversal: la reja dobla en la esquina y sigue hasta la barrera de los autos
  ACH="@or10.4";rejaCalle(X,Z,X,-70,2,R);rejaCalle(X,-73,X,-121,2,R);
  // juzgados: la misma reja blanca, con el portón de dos hojas abierto
  const XJ=392.6;rejaCalle(XJ,-121,XJ,-184,2,R);rejaCalle(XJ,-189.4,XJ,-200,2,R);hojaAspa(XJ,-184.1,2.6,2.6,1.9);hojaAspa(XJ,-189.3,-2.2,2.6,1.9);
  // patio entre la biblioteca y la oficina de pagos: reja baja con el paso abierto al sur
  ACH="@or9.4";rejaCalle(181.2,-162,181.2,-152.6,1.7,R);hojaAspa(181.2,-152.5,-0.5,2.1,1.7);
  ACH="@or10.4";
  // caseta blanca junto al portón y contenedor azul del guardia
  orBC("lac",286,-28.6,289.4,-26.4,Y,Y+2.5,C3(0xb8bab4));orB("glass",286.4,-26.4,288.2,-26.38,Y+1.1,Y+1.9,BC.vidrio);orB("zinc",285.9,-28.7,289.5,-26.3,Y+2.5,Y+2.58,C3(0x9a9c98));
  orBC("lac",382.2,-105.4,388,-103,Y,Y+2.5,RJC.azul);for(let a=382.4;a<388;a+=0.3)orB("lac",a,-103,a+0.14,-102.97,Y+0.1,Y+2.4,cmul(RJC.azul,0.8));orB("dark",386.2,-102.97,387.2,-102.95,Y+1.2,Y+1.9,BC.negro);
  // Mercado, por Primera Transversal: pilares de ladrillo y reja clara, con la entrada al medio sin portón
  ACH="@or10.3";const M=b=>[MER.X+90*Math.cos(MER.ang)-b*Math.sin(MER.ang),MER.Z+90*Math.sin(MER.ang)+b*Math.cos(MER.ang)],PI_=[0.5,8.9,17.3,25.7,35.7,44.1,52.5,60.9];
  PI_.forEach((b,i)=>{const [x,z]=M(b);orBC("brick",x-0.28,z-0.28,x+0.28,z+0.28,Y,Y+2.05,RJC.ladrillo);orB("conc",x-0.33,z-0.33,x+0.33,z+0.33,Y+2.05,Y+2.15,BC.gris);if(i===3||i===7)return;const q=M(PI_[i+1]);rejaCalle(x,z+0.3,q[0],q[1]-0.3,1.75,R,true);});
  ACELL=-1;AS=null;ACH="";pyFr();}

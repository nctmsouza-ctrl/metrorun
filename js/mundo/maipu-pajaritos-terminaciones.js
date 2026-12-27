/* Metrorunners · js/mundo/maipu-pajaritos-terminaciones.js — terminaciones del mall grande de Pajaritos (silueta 116), con el mismo nivel del mall
   chico: cenefas de granito, muros blancos, faldones del atrio con jardineras, cielos de listones y exhibidores hacia 5 de Abril.
   También dice cuánta luz de día llega a cada parte (pjLuzDia). Usa las texturas y piezas de maipu-pumay.js.
   Script clásico: el orden de carga de index.html importa. */
"use strict";
const PJ_FONDO=-18.95; // muro de fondo de las tiendas que dan a 5 de Abril: entre él y el vidrio va el exhibidor
const PJ_VN=[[-103.5,-97.7,"farmacia",0x2a5aa8],[-96.3,-90.2,"farmacia",0x2a5aa8],[-88.8,-82.7,"farmacia",0x2f9a5a],[-81.3,-75.2,"farmacia",0x2f9a5a],[-73.8,-67.7,"conveniencia",0xc8452a],[-66.3,-58.9,"cafe",0x3a5a3a]];
const pjGranito=()=>C3(0xb8b5b0),pjMuroBlanco=()=>C3(0xe6e3dd);
// luz de día que llega a un punto (0 a 1): entra por la lucarna, los ventanales de la esquina y la terraza; la lee ciclo-dia.js
function pjLuzDia(x,y,z){const e=x-25,n=12-z,[v0,w0,v1,w1]=PJ_VACIO;if(n<PJ_M)return 0.5;if(y>PJ_F[2]-0.5)return 0.95;
  const atrio=Math.hypot(Math.max(v0-e,0,e-v1),Math.max(w0-n,0,n-w1)),hall=Math.max(0,Math.hypot(e+46,n+25)-5);return clamp(0.98-0.02*Math.min(atrio,hall),0.6,0.95);}
// marco de granito alrededor de un hueco
function pjCenefa([e0,n0,e1,n1],y,w){const c=pjGranito();pyPlano("pygra",e0-w,n0-w,e1+w,n0,y,true,c);pyPlano("pygra",e0-w,n1,e1+w,n1+w,y,true,c);pyPlano("pygra",e0-w,n0,e0,n1,y,true,c);pyPlano("pygra",e1,n0,e1+w,n1,y,true,c);}
// jardinera de madera colgada del borde del atrio, con verde hacia arriba y colgando
function pjJardinera(e0,n0,e1,n1,y,R){pyB("wood",e0,n0,e1,n1,y-0.34,y-0.02,C3(0x9a7448));pyB("dark",e0+0.02,n0+0.02,e1-0.02,n1-0.02,y-0.03,y-0.015,C3(0x2a2018));
  const L=Math.max(e1-e0,n1-n0),hz=e1-e0>n1-n0,p=t=>hz?[e0+t,(n0+n1)/2]:[(e0+e1)/2,n0+t];
  for(let t=0.2;t<L;t+=0.36){const [e,n]=p(t);pyVerde(e,n,y-0.06,0.42,0.3+R()*0.2,R,false);}for(let t=0.3;t<L;t+=0.55){const [e,n]=p(t),h=0.5+R()*0.5;pyVerde(e,n,y-0.2-h,0.32,h,R,true);}}
// muro ciego de pasillo: pilastras con zócalo de granito y, entre ellas, cortinas cerradas, afiches en marco y paños con madera
function pjMuroVestido(s,c,a0,a1,y,R){const C=PJC,o=s==="n"||s==="e"?1:-1,N=Math.max(1,Math.round((a1-a0)/3.4)),p=(a1-a0)/N,al=C3(0xa8acb0),pal=[0xd8a83a,0x7a4a3a,0x3a6a8a,0x5a7a4a,0xa83a34];
  const B=(k,b0,b1,h0,h1,d0,d1,col)=>{const q0=c+o*d0,q1=c+o*d1,lo=Math.min(q0,q1),hi=Math.max(q0,q1);if(s==="n"||s==="s")pyB(k,b0,lo,b1,hi,y+h0,y+h1,col);else pyB(k,lo,b0,hi,b1,y+h0,y+h1,col);};
  B("lac",a0,a1,2.9,2.99,0,0.14,C.blanco);B("pygra",a0,a1,0,0.14,0,0.03,pjGranito());
  for(let i=0;i<=N;i++){const a=Math.max(a0,Math.min(a1-0.36,a0+p*i-0.18));B("pygra",a,a+0.36,0,1.1,0,0.13,pjGranito());B("lac",a,a+0.36,1.1,2.9,0,0.1,C.oscuro);}
  for(let i=0;i<N;i++){const b0=a0+p*i+(i?0.18:0.36),b1=a0+p*(i+1)-(i<N-1?0.18:0.36),m=(b0+b1)/2,t=i%3;
    if(t===0){B("pycor",b0,b1,0.07,2.35,0.01,0.04,C.cortina);B("met",b0,b1,0.02,0.09,0.01,0.08,al);B("lac",b0,b1,2.35,2.9,0.01,0.09,C3(pal[Math.floor(R()*5)]));B("met",b0,b1,2.31,2.36,0.01,0.1,al);}
    else if(t===1){B("met",m-0.8,m+0.8,0.75,2.65,0,0.05,al);B("lac",m-0.74,m+0.74,0.81,2.59,0.05,0.055,C3(0xd8d4ca));B("lac",m-0.62,m+0.62,1.5,2.46,0.055,0.06,C3(pal[Math.floor(R()*5)]));B("lac",m-0.62,m+0.1+R()*0.4,1.2,1.3,0.055,0.06,C.oscuro);B("lac",m-0.62,m-0.1,1.0,1.08,0.055,0.06,C.oscuro);}
    else for(let h=0.3;h<2.7;h+=0.2)if(R()>0.06)B("wood",b0+0.08,b1-0.08,h,h+0.14,0,0.035,cmul(C.madera,0.9+R()*0.35));}}
function pjTerminaciones(){const C=PJC,[F1,F2,F3]=PJ_F,[v0,w0,v1,w1]=PJ_VACIO,R=aRand(1180),bl=pjMuroBlanco();
  pjCenefa(PJ_VACIO,F1+0.011,0.45);pjCenefa(PJ_VACIO,F2+0.011,0.45);pjCenefa(PJ_VACIO,F3+0.011,0.45);pjCenefa(PJ_ESCALA,F2+0.011,0.3);pjCenefa(PJ_ESCALA,F3+0.011,0.3);
  // muros exteriores blancos por dentro, con zócalo
  for(let p=0;p<3;p++){const y=PJ_F[p],t=PJ_YT[p],M=[["e",-99.585,-66.7,-37.5],["n",-66.685,-99.6,p<2?-40.1:-66.8]];if(p<2)M.push(["e",-104.285,-37.2,-17.6]);if(p===1)M.push(["s",-17.615,-104.3,-58.2],["w",-40.115,-66.7,-53.1],["w",-40.115,-45.7,-38.7]);
    for(const [s,c,a,b] of M){pyCara("pint",s,c,a,b,y,t,bl);const o=s==="n"||s==="e"?0.008:-0.008;pyCara("pygra",s,c+o,a,b,y,y+0.14,pjGranito());}}
  // faldón blanco en el canto de las losas del atrio, con su filete de acero
  for(const y of [F2,F3]){const a=y-0.55,b=y-0.02;for(const [e0,n0,e1,n1] of [[v0,w0,v0+0.06,w1],[v1-0.06,w0,v1,w1],[v0,w0,v1,w0+0.06],[v0,w1-0.06,v1,w1]]){pyB("lac",e0,n0,e1,n1,a,b,C.blanco);pyB("cromo",e0-0.012,n0-0.012,e1+0.012,n1+0.012,a+0.06,a+0.09,C.zinc);}}
  // jardineras: donde no pasan las mecánicas
  for(let n=w0+0.5;n+1.9<w1;n+=2.3){pjJardinera(v1-0.34,n,v1-0.08,n+1.9,F2,R);pjJardinera(v0+0.08,n,v0+0.38,n+1.9,F3,R);}
  for(const e of [-79.4,-76.9])pjJardinera(e,w0+0.08,e+2.1,w0+0.38,F2,R);
  // moldura blanca alrededor de la lucarna y cara interior del domo
  {const c=[-75,-48],r=6.5,V=[[c[0],c[1]+r],[c[0]+r,c[1]],[c[0],c[1]-r],[c[0]-r,c[1]]],T=PJ_T-0.3;for(let i=0;i<4;i++){pjCaja("lac",V[i],V[(i+1)%4],-0.5,r*1.4142+0.5,T-0.1,T,0,0.9,C.blanco);pjCaja("lac",V[i],V[(i+1)%4],-0.3,r*1.4142+0.3,T-0.22,T-0.1,0,0.3,C.blanco);}
    const [a,b,d,e]=PJ_DOMO;for(const q of [[a-0.1,b-0.1,a,e+0.1],[d,b-0.1,d+0.1,e+0.1],[a,b-0.1,d,b],[a,e,d,e+0.1]])pyB("lac",...q,T-0.08,PJ_T+0.78,C.blanco);}
  // cielo de listones del hall de la esquina: faltan algunos y otros cuelgan de una punta
  for(const [y,n1] of [[PJ_YT[0]-0.2,-20.6],[PJ_YT[1]-0.2,-20.6]])for(let n=-30.2;n<n1;n+=0.3){const r=R(),m=cmul(C.madera,0.85+R()*0.35);if(r<0.1)continue;if(r>0.95)aseg("wood",pyP3(-49.6,y,n),pyP3(-43.2,y-0.8,n+0.1),0.09,m);else pyB("wood",-49.8,n,-42.9,n+0.1,y,y+0.09,m);}
  // rejillas de aire y tapas de registro en los cielos de los pasillos; alguna tapa falta
  for(const p of [0,1]){const t=PJ_YT[p];for(const [e,n] of [[-96,-29.6],[-88,-27.2],[-78,-29.6],[-70,-27.2],[-62,-29.6],[-54,-27.2],[-81.9+(p?-0.9:0),-62],[-81.9+(p?-0.9:0),-49],[-67,-61],[-67,-48],[-67,-37]]){pyB("met",e,n,e+0.66,n+0.66,t-0.03,t,C.alum);
    if(R()<0.35)pyB("dark",e+0.04,n+0.04,e+0.62,n+0.62,t-0.034,t-0.03,C.negro);else for(let i=0;i<5;i++)pyB("dark",e+0.05,n+0.07+i*0.11,e+0.61,n+0.13+i*0.11,t-0.034,t-0.03,C.negro);}}
  for(const [sd,c,a,b,y] of [["n",-30.925,-99.4,-82.2,F1],["n",-31.225,-65.9,-40.4,F1],["n",-30.925,-99.4,-84.2,F2],["e",-50.525,-25.9,-19.6,F1],["e",-50.525,-25.9,-19.6,F2]])pjMuroVestido(sd,c,a,b,y,R);
  // gabinetes de la red contra incendios en los pilares
  for(const y of [F1,F2])for(const [e,n] of [[-80.88,-54],[-80.88,-34],[-69.26,-42]]){pyB("lac",e,n-0.3,e+0.14,n+0.3,y+0.95,y+1.75,C3(0xc0241e));pyB("glass",e+(e<-75?0.14:-0.01),n-0.22,e+(e<-75?0.15:0),n+0.22,y+1.1,y+1.65,C.vidrio);}
}
/* ---- exhibidores hacia 5 de Abril: tarima, fondo de color y mercadería de cara a la calle ---- */
function pjExhibidores(){PJ_VN.forEach(([a,b,ru,color],i)=>pjExhibidor(a,b,ru,C3(color),aRand(1190+i)));}
function pjExhibidor(a,b,ru,c,R){const C=PJC,y=PJ_F[0],n0=PJ_FONDO+0.08,n1=-17.5,f=n0+0.06,cl=C3(0xb4b0a6),m=(a+b)/2,pal=[0xeceae4,0xd8d2c4,0x2a6ab0,0xd86a3a,0x3a9a6a,0xe0b840,0xc84a6a].map(h=>C3(h)),color=()=>R()<0.25?c:pal[Math.floor(R()*pal.length)];
  pyB("wood",a-0.25,n0,b+0.25,n1,y,y+0.3,C3(0xb89468));pyB("lac",a-0.25,n1-0.03,b+0.25,n1,y,y+0.3,C3(0x6a6355));pyB("pint",a-0.25,n0,b+0.25,n1,3.72,3.95,cl);for(const e of [a-0.25,b+0.15])pyB("pint",e,n0,e+0.1,n1,y+0.3,3.72,cl);
  pyB("lac",a-0.15,n0,b+0.15,f,y+0.3,3.72,cl);pyB("lac",a-0.15,f,b+0.15,f+0.015,2.95,3.55,c);
  // de a tandas del mismo envase, saqueadas: faltan varios, otros quedaron corridos o tumbados
  const fila=(x0,x1,h,d,alto)=>{let x=x0+0.06;while(x<x1-0.16){const n=2+(R()*4|0),w=0.09+R()*0.09,al=Math.min(alto*0.92,w*(1.25+R()*0.5)),k=(ru==="farmacia"?0:8)+(R()*8|0);
    for(let i=0;i<n&&x+w<x1-0.05;i++){const q=R(),t=0.75+R()*0.25,o=q>0.93&&x+al<x1-0.05,W=o?al:w,H=o?w:al,z=d+R()*0.09+0.13;if(q<0.42){x+=w+0.015;continue;}
      pyB("lac",x,z-0.13,x+W,z,h,h+H,envColor(k));envCara(pyP3(x+W,h,z+0.003),pyP3(x,h,z+0.003),pyP3(x,h+H,z+0.003),pyP3(x+W,h+H,z+0.003),k,t,o);x+=W+0.008+R()*0.02;}
    x+=R()*0.3;}};
  const repisa=(x0,x1)=>{pyB("lac",x0,f,x1,f+0.02,y+0.75,2.85,c.map((v,i)=>v*0.34+[0.2,0.19,0.17][i]));for(const e of [x0,x1-0.04])pyB("met",e,f,e+0.04,f+0.36,y+0.3,2.85,C.alum);for(const h of [0.95,1.4,1.85,2.3]){pyB("lac",x0,f,x1,f+0.36,h,h+0.03,cl);fila(x0,x1,h+0.03,f+0.12,0.34);}};
  const pedestal=(e,h)=>{pyB("lac",e-0.28,n1-0.75,e+0.28,n1-0.2,y+0.3,y+0.3+h,C3(0x857d6c));const k=(ru==="farmacia"?0:8)+(R()*8|0),h0=y+0.3+h,z=n1-0.337;pyB("lac",e-0.15,n1-0.6,e+0.15,n1-0.34,h0,h0+0.39,envColor(k));envCara(pyP3(e+0.15,h0,z),pyP3(e-0.15,h0,z),pyP3(e-0.15,h0+0.39,z),pyP3(e+0.15,h0+0.39,z),k,0.9);};
  if(ru==="farmacia"){repisa(a+0.1,m-0.85);repisa(m+0.85,b-0.1);pyB("lac",m-0.6,f,m+0.6,f+0.04,1.35,2.55,c);pyB("lac",m-0.42,f+0.04,m+0.42,f+0.06,1.82,2.08,cl);pyB("lac",m-0.13,f+0.04,m+0.13,f+0.06,1.53,2.37,cl);
    for(const [d,h] of [[-1.9,0.35],[-0.4,0.55],[0.4,0.3],[1.9,0.45]])pedestal(m+d,h);}
  else if(ru==="conveniencia"){repisa(a+0.1,a+2.2);repisa(b-2.2,b-0.1);for(let k=0;k<3;k++)for(let i=0;i<3-k;i++){const e=m-0.72+i*0.48+k*0.24,h=y+0.3+k*0.34;pyB("plas",e,n1-0.8,e+0.46,n1-0.4,h,h+0.32,k%2?c:C3(0x2a5aa0));for(let j=0;j<3;j++)CY("porc",pyX(e+0.09+j*0.14),h+0.32,pyZ(n1-0.6),0.04,0.2,color(),8);}
    for(const d of [-2.1,2.1])pedestal(m+d,0.3);}
  else{ // café: repisa de frascos, barra con tazas y lámparas de mimbre
    repisa(a+0.2,m-0.5);pyB("lac",m+0.3,f,b-0.3,f+0.03,1.2,2.7,C3(0x2a2624));for(let i=0;i<4;i++)pyB("lac",m+0.5,f+0.03,m+1.4+R()*1.2,f+0.04,1.5+i*0.28,1.54+i*0.28,cl);
    pyB("wood",a+0.3,n1-0.5,b-0.3,n1-0.12,y+0.95,y+1.0,C.madera);for(const e of [a+0.5,m,b-0.56])pyB("met",e,n1-0.34,e+0.06,n1-0.28,y+0.3,y+0.95,C.oscuro);
    for(let e=a+0.6;e<b-0.5;e+=0.5)if(R()<0.75)CY("porc",pyX(e),y+1.0,pyZ(n1-0.3),0.045,0.09,R()<0.6?cl:c,10);for(const d of [-2.2,0,2.2])pyLampara(m+d,n1-0.45,2.6,3.72,R);for(const e of [a+0.15,b-0.15])pyVerde(e,n1-0.3,y+0.3,0.5,0.8,R,false);}}

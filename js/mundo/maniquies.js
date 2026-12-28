/* Metrorunners · js/mundo/maniquies.js — maniquíes de tienda de superficie continua: torso, cabeza, brazos, piernas y la ropa que llevan puesta.
   Los usan rubros-reales.js, maipu-locales.js y maipu-sur-galeria.js. Cada pieza es una malla de anillos horizontales (gasMalla): sin choques y sin gastar azar del mapa.
   T(a,alto,b) lleva el punto del maniquí al mueble en curso; +b es el frente. Script clásico: el orden de carga de index.html importa. */
"use strict";
// S: anillos [alto, centro a, centro b, medio ancho, medio fondo], unidos en curva; o: {n lados, m filas por tramo, ond(t,v) lo que se aparta del anillo, tono(t,v)}. t=0 es el frente
function mnTubo(k,S,T,c,o={}){
  if(SIN_DIBUJO)return;const N=S.length-1,n=o.n||16,s=i=>S[clamp(i,0,N)];
  const en=v=>{const q=v*N,i=Math.min(N-1,Math.floor(q)),f=q-i,A=s(i-1),B=s(i),C=s(i+1),D=s(i+2);return B.map((b,j)=>b+0.5*f*(C[j]-A[j]+f*(2*A[j]-5*b+4*C[j]-D[j]+f*(3*(b-C[j])+D[j]-A[j]))));};
  gasMalla(k,n,N*(o.m||2),0.6,Math.abs(S[N][0]-S[0][0])+0.1,(u,v)=>{const t=(u-0.5)*6.2832,r=en(v),w=1+(o.ond?o.ond(t,v):0);return T(r[1]+Math.sin(t)*Math.max(0.001,r[3])*w,r[0],r[2]+Math.cos(t)*Math.max(0.001,r[4])*w);},
    (u,v)=>cmul(c,o.tono?o.tono((u-0.5)*6.2832,v):1));
}
const MN_CUERPO=[[0.76,0,0,0.002,0.002],[0.77,0,0,0.12,0.085],[0.86,0,-0.005,0.168,0.115],[0.96,0,-0.005,0.158,0.108],[1.1,0,0.005,0.118,0.088],[1.2,0,0.015,0.138,0.105],[1.29,0,0.02,0.152,0.118],[1.37,0,0.002,0.165,0.095],[1.425,0,-0.005,0.15,0.072],[1.455,0,-0.008,0.1,0.058],[1.48,0,-0.005,0.054,0.052],[1.545,0,0.01,0.046,0.048]],
  MN_CABEZA=[[1.525,0,0.02,0.03,0.035],[1.565,0,0.035,0.05,0.062],[1.62,0,0.03,0.066,0.083],[1.69,0,0.018,0.076,0.098],[1.755,0,0.01,0.07,0.092],[1.8,0,0.005,0.042,0.056],[1.815,0,0.005,0.002,0.002]],
  MN_BRAZO=[[1.42,0.15,0,0.002,0.002],[1.41,0.165,-0.003,0.042,0.045],[1.36,0.185,-0.004,0.047,0.05],[1.22,0.205,0,0.041,0.044],[1.1,0.215,0.005,0.034,0.038],[0.97,0.212,0.04,0.032,0.033],[0.86,0.2,0.075,0.021,0.024],[0.82,0.196,0.087,0.02,0.032],[0.77,0.19,0.1,0.016,0.036],[0.71,0.186,0.108,0.011,0.022],[0.69,0.185,0.11,0.002,0.002]],
  MN_PIERNA=[[0.93,0.07,0,0.07,0.09],[0.8,0.08,0,0.078,0.088],[0.62,0.082,0.005,0.062,0.068],[0.48,0.08,0.01,0.048,0.052],[0.34,0.08,-0.008,0.046,0.056],[0.14,0.08,-0.005,0.027,0.032],[0.07,0.08,0.01,0.03,0.045],[0.035,0.082,0.045,0.036,0.09],[0.02,0.082,0.05,0.034,0.088]],
  // ropa: el vestido, la polera (desde la cadera), la falda, la pierna del pantalón y la manga corta
  MN_VESTIDO=[[0.44,0,0,0.25,0.22],[0.62,0,0,0.215,0.185],[0.84,0,-0.003,0.186,0.136],[0.97,0,-0.003,0.17,0.122],[1.1,0,0.005,0.134,0.103],[1.2,0,0.014,0.151,0.118],[1.29,0,0.019,0.166,0.131],[1.37,0,0.002,0.178,0.108],[1.42,0,-0.004,0.158,0.086],[1.45,0,-0.006,0.108,0.068]],
  MN_POLERA=[[0.8,0,0,0.19,0.142],[0.88,0,-0.003,0.186,0.136],[1.0,0,0,0.168,0.124],[1.1,0,0.005,0.158,0.118],[1.2,0,0.014,0.162,0.124]].concat(MN_VESTIDO.slice(6)),
  MN_FALDA=[[0.55,0,0,0.2,0.18],[0.75,0,0,0.188,0.15],[0.88,0,-0.003,0.178,0.128],[0.98,0,0,0.164,0.115]],
  MN_CADERA=[[0.78,0,0,0.15,0.1],[0.86,0,0,0.176,0.122],[0.95,0,0,0.168,0.118],[1.03,0,0,0.148,0.106]],
  MN_PANTALON=[[0.94,0.075,0,0.088,0.108],[0.8,0.084,0,0.092,0.1],[0.52,0.087,0.004,0.076,0.082],[0.26,0.087,0,0.07,0.078],[0.055,0.087,0.006,0.074,0.088]],
  MN_MANGA=[[1.428,0.135,0,0.015,0.02],[1.415,0.165,-0.003,0.055,0.058],[1.35,0.191,-0.004,0.06,0.063],[1.27,0.206,0,0.061,0.063],[1.21,0.211,0.002,0.059,0.062]];
const mnLado=(S,s)=>S.map(r=>[r[0],r[1]*s,r[2],r[3],r[4]]),
  mnTela=q=>(t,v)=>0.88+0.09*Math.sin(t*4+v*7+q)+0.05*Math.sin(t*9-v*13+q*2), // sucia y arrugada, sin dibujo repetido entre maniquíes
  mnPlas=q=>(t,v)=>0.9+0.08*Math.sin(t*1.7+v*4+q)-0.1*Math.max(0,Math.sin(v*11+t*2+q)-0.55);
// el busto con cabeza; brazos: [izquierdo, derecho]
function mnCuerpo(k,T,c,q,brazos,cabeza=true){
  mnTubo(k,MN_CUERPO,T,c,{n:18,tono:mnPlas(q)});
  if(cabeza)mnTubo(k,MN_CABEZA,T,c,{n:20,tono:mnPlas(q+2),ond:(t,v)=>0.13*Math.exp(-Math.pow(t/0.24,2)-Math.pow((v-0.4)/0.1,2))-0.05*Math.exp(-Math.pow((Math.abs(t)-0.5)/0.25,2)-Math.pow((v-0.5)/0.09,2))}); // nariz y cuencas apenas insinuadas
  [-1,1].forEach((s,i)=>{if(brazos[i])mnTubo(k,mnLado(MN_BRAZO,s),T,c,{n:10,tono:mnPlas(q+s)});});
}
const mnPiernas=(k,T,c,q)=>{for(const s of [-1,1])mnTubo(k,mnLado(MN_PIERNA,s),T,c,{n:12,tono:mnPlas(q+s)});};
// prenda: "vestido", "polera", "falda" o "pantalon"
function mnRopa(que,T,c,q){
  const tono=mnTela(q);
  if(que==="pantalon"){mnTubo("lino",MN_CADERA,T,c,{n:18,tono});for(const s of [-1,1])mnTubo("lino",mnLado(MN_PANTALON,s),T,c,{n:14,m:3,tono,ond:(t,v)=>0.05*Math.sin(v*26+t*2+q+s)*v*v+0.05*Math.sin(t*3+q)*v});return;}
  const S={vestido:MN_VESTIDO,polera:MN_POLERA,falda:MN_FALDA}[que],vuelo=que==="polera"?0.045:0.11,k=que==="polera"?5:7;
  mnTubo("lino",S,T,c,{n:que==="polera"?22:34,tono:(t,v)=>tono(t,v)*(1+0.16*Math.sin(t*k+q)*Math.max(0,1-v*2.6)),ond:(t,v)=>vuelo*Math.sin(t*k+q)*Math.max(0,1-v*2.6)+0.018*Math.sin(v*17+t*3+q)});
  if(que!=="falda")for(const s of [-1,1])mnTubo("lino",mnLado(MN_MANGA,s),T,c,{n:12,tono,ond:(t,v)=>0.06*v*Math.sin(t*3+q+s)});
}
// prenda botada en el suelo, en el marco local: mangas abiertas, tela amontonada en lomos y la orilla pegada al piso. L: largo; H: alto de los pliegues
function mnBotada(y,L,H,c,q){
  const an=v=>v<0.32?0.92-0.35*v:0.56+0.1*Math.sin(v*6+q),lomo=(u,v)=>Math.abs(Math.sin(u*7+v*4+q)*Math.cos(v*6-u*3+q*2)),bor=(u,v)=>Math.min(1,5*Math.min(u,1-u))*Math.min(1,5*Math.min(v,1-v));
  gasMalla("lino",16,12,0.6,L,(u,v)=>{const w=an(v),s=u-0.5;return [s*w*0.72+0.07*Math.sin(v*5+q)+0.03*Math.sin(u*9+q),y+0.012+H*bor(u,v)*(0.25+0.75*lomo(u,v)),(v-0.5)*L*1.2+0.06*Math.sin(u*6+q)+(v<0.1?0.1*Math.abs(s):0)];},(u,v)=>cmul(c,0.62+0.36*lomo(u,v)));
}

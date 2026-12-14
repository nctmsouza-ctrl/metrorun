/* Metrorunners · js/mundo/maipu-tesoreria.js — la oficina de pagos de Alberto Llona (silueta 1 de la Plaza de Maipú real), hecha a mano.
   Fuentes (dic. 2026): fotos públicas de la fachada poniente y del patio (Wikimedia Commons), y satélite.
   Galpón blanco de un piso a dos aguas: frontón de tablas, tres arcos tapados de azul al poniente y arcos con ventana de fierro al patio.
   Del interior no hay fotos: es una oficina de pagos común, con las cerchas a la vista; el archivo del fondo quedó bajo el techo caído.
   Marco: a = al oriente (0 a 33,8), b = al sur (0 a 13,9), desde la esquina norponiente. Interior: maipu-tesoreria-interior.js; patio: maipu-patio.js. */
"use strict";
const TS={X:181.34,Z:-146.53,W:33.8,L:13.87,Y:0.15,techo:{L:13.87,ye:4.6,yc:6.9,vuelo:0.45},
  // arcos: [centro, ancho, abajo, arriba]
  PON:[[2.9,2.6,1.05,3.95],[6.95,2.6,1.05,3.95],[11,2.6,1.05,3.95]],NOR:[6.6,10.9,15.2,19.5,23.8].map(a=>[a,1.7,1.05,3.3]),PUERTA:[28.6,1.9,0.15,3.15],
  HUECOS:[[2.2,8.2,8.6,13.2],[18.4,1.6,21.8,4.4]],ARCHIVO:9.1};
const TSC={blanco:C3(0xdedbd2),sucio:C3(0xc4c0b4),tabla:C3(0xd2d0c8),negro:C3(0x17181a),fierro:C3(0x23262a),vidrio:C3(0x9db4b0),madera:C3(0xb07a3c),maderaO:C3(0x6e4a28),panel:C3(0x1c4fae),petroleo:C3(0x1f6a68),
  gris:C3(0x9a9c9c),grisO:C3(0x5c6062),metal:C3(0xb9bab6),zinc:C3(0xcfd0cc),zincO:C3(0x8e908c),bajo:C3(0x7a7468)};
function tesoreriaConstruir(){
  orEdificio({id:1,x:TS.X,z:TS.Z,W:TS.W,L:TS.L,alto:TS.techo.yc,kind:"ofi",fuera:tsFuera,lejos:tsLejos,dentro:tsDentro,dia:x=>x>198&&x<204?0.8:0.5,
    botin:[{id:"ts-boveda",rotulo:"BÓVEDA",a:32.4,b:12.5,y:TS.Y,tabla:"civic"},{id:"ts-of",rotulo:"OFICINA",a:1.3,b:1.3,y:TS.Y,tabla:"civic"}]});
}
// frontón de tablas bajo las dos aguas
function tsFronton(s,c,R,T){T=T||TS.techo;const n=66,q=T.L/n,e=s==="w"?-1:1;
  for(let i=0;i<n;i++){const b=q*i,f=0.9+R()*0.14,k=cmul(TSC.tabla,f),y=orAguaY(T,b),z=orAguaY(T,b+q),falta=s==="w"&&(i===20||i===21||i===47);if(!falta)lq("pint",[c,T.ye,b],[c,T.ye,b+q-0.012],[c,z,b+q-0.012],[c,y,b],k);
    lq("dark",[c-e*0.03,T.ye,b],[c-e*0.03,T.ye,b+q],[c-e*0.03,z,b+q],[c-e*0.03,y,b],falta?TSC.negro:cmul(k,0.55));}
  orB("wood",Math.min(c,c+e*0.06),0,Math.max(c,c+e*0.06),T.L,T.ye-0.1,T.ye+0.06,TSC.tabla);
  for(const [p,q0] of [[0,T.L/2],[T.L/2,T.L]])aseg("wood",[c+e*0.12,orAguaY(T,p)-0.06,p],[c+e*0.12,orAguaY(T,q0)-0.06,q0],0.13,TSC.sucio);
  for(const [p,q0] of [[0,0.25],[0.25,0.5],[0.5,0.75],[0.75,1]])orCol(c-0.15,T.L*p,c+0.15,T.L*q0,T.ye,(orAguaY(T,T.L*p)+orAguaY(T,T.L*q0))/2);}
/* ---- lo que siempre se ve ---- */
function tsFuera(){const C=TSC,{W,L,techo:T}=TS,R=aRand(101),g=0.35;
  // poniente: tres arcos tapados con paneles azules; el del medio, roto
  orArcos("stuc","w",0,0,L,0,T.ye,TS.PON,[],C.blanco,g);orCara("stuc","w",-0.004,0,L,0.15,0.5,C.sucio);
  TS.PON.forEach((v,i)=>{if(i===1){for(const [p,q,y] of [[0,0.22,v[2]],[0.22,0.34,v[2]+0.7],[0.34,0.5,v[2]+1.7],[0.5,0.62,v[2]+1.1],[0.8,1,v[2]]])orRelleno("fab","w",0.2,v,C.panel,p,q,y);}
    else orRelleno("fab","w",0.2,v,C.panel);
    orB("conc",-0.05,v[0]-v[1]/2-0.04,0.1,v[0]+v[1]/2+0.04,v[2]-0.07,v[2],C.sucio);orCol(0.14,v[0]-v[1]/2,0.26,v[0]+v[1]/2,v[2],v[3]);
    for(let j=0;j<4;j++){const b=v[0]-1.1+R()*1.9,y=v[2]+0.25+R()*0.5;for(let k=0;k<4;k++)if(i!==1)aseg("pint",[0.185,y+R()*0.3,b+k*0.09],[0.185,y+R()*0.35,b+0.05+k*0.1],0.018,C3(0xa8aaa6));}});
  // rayados en el muro, focos del letrero y el letrero en blanco
  for(const b of [4.6,8.9,12.7])for(let k=0;k<9;k++){const y=0.7+R()*1.1,q=b+R()*0.8-0.3;aseg("pint",[-0.004,y,q],[-0.004,y+(R()-0.4)*0.5,q+(R()-0.5)*0.4],0.016,C3(0x3a3d42));}
  orB("met",-0.16,4.7,-0.07,9.2,4.85,5.75,C.grisO);orB("lac",-0.17,4.75,-0.16,5.7,4.9,5.7,C.sucio,2^63);orB("lac",-0.17,5.7,-0.16,8.2,4.9,5.7,C.petroleo,2^63);orB("lac",-0.17,8.2,-0.16,9.15,4.9,5.7,C.sucio,2^63);
  for(const b of [3,6.9,11]){aseg("met",[0,4.42,b],[-0.4,4.5,b],0.03,C.fierro);orB("met",-0.5,b-0.1,-0.36,b+0.1,4.42,4.55,C.fierro);}
  // contrafuerte inclinado de la esquina sur
  {const P=(a,y,b)=>[a,y,b],h=3.9;lq("stuc",P(0,0,L),P(0,0,L+0.55),P(0,h,L+0.02),P(0,h,L),C.blanco);lq("stuc",P(0.5,0,L+0.55),P(0.5,0,L),P(0.5,h,L),P(0.5,h,L+0.02),C.blanco);lq("stuc",P(0,0,L+0.55),P(0.5,0,L+0.55),P(0.5,h,L+0.02),P(0,h,L+0.02),C.blanco);orCol(0,L,0.5,L+0.35,0,1.8);}
  // norte, al patio: arco ciego con ventana recta, cinco ventanas de fierro y la puerta de tablas
  orArcos("stuc","n",0,g,W-g,0,T.ye,[...TS.NOR,TS.PUERTA],[[1.4,3,1.15,2.45]],C.blanco,g);orCara("stuc","n",-0.004,0,27.6,0.15,0.4,C.sucio);
  for(let i=0;i<12;i++){const A=Math.PI*i/12,B=Math.PI*(i+1)/12;aseg("stuc",[2.2+1.15*Math.cos(A),2.25+1.15*Math.sin(A),-0.01],[2.2+1.15*Math.cos(B),2.25+1.15*Math.sin(B),-0.01],0.06,C.blanco);}
  for(const a of [1.05,3.35])orB("stuc",a-0.03,-0.04,a+0.03,0,0.15,2.25,C.blanco);
  orCara("glass","n",0.15,1.4,2.2,1.15,2.45,C.vidrio);for(const a of [1.4,2.18,2.96])orB("met",a,0.11,a+0.04,0.18,1.15,2.45,C.metal);for(const y of [1.15,2.41])orB("met",1.4,0.11,3,0.18,y,y+0.04,C.metal);orCol(1.4,0.1,3,0.2,1.15,2.45);
  TS.NOR.forEach((v,i)=>{orVentana("n",0.16,v,4,C.vidrio,C.fierro,[0.1,0.45,0.15,0.6,0.1][i],R);orB("conc",v[0]-0.95,-0.07,v[0]+0.95,0.1,v[2]-0.08,v[2],C.sucio);});
  // la puerta: una hoja abierta hacia adentro, la otra botada (interior)
  const D=TS.PUERTA;orEn(D[0]-D[1]/2+0.03,0.32,1.35,0,()=>{orB("wood",0,0,0.92,0.05,0.17,2.2,C.madera);for(const y of [0.35,1.15,1.95])orB("wood",0.04,-0.02,0.88,0.07,y,y+0.12,C.maderaO);orCol(0,0,0.92,0.05,0.15,2.2);});
  orB("wood",D[0]-D[1]/2,0.1,D[0]+D[1]/2,0.25,2.2,2.28,C.maderaO);orRelleno("wood","n",0.17,D,C.madera,0,1,2.28);orCol(D[0]-D[1]/2,0.1,D[0]+D[1]/2,0.25,2.2,3.1);
  // oriente y sur: muros ciegos con celosías altas
  orMuro("stuc","e",W,0,L,0,T.ye,[[5.8,8,3,3.8]],C.blanco,g);for(let y=3.05;y<3.75;y+=0.11)orB("met",W-0.25,5.8,W-0.12,8,y,y+0.03,C.grisO);orCara("dark","e",W-0.27,5.8,8,3,3.8,C.negro);orCol(W-0.3,5.8,W-0.1,8,3,3.8);
  const alto=[5,16.5,22.5,30].map(a=>[a,a+1.6,3.3,4]);orMuro("stuc","s",L,g,W-g,0,T.ye,alto,C.blanco,g);
  for(const v of alto){orCara("glass","s",L-0.15,v[0],v[1],v[2],v[3],C.vidrio);orB("met",v[0]+0.78,L-0.18,v[0]+0.82,L-0.12,v[2],v[3],C.fierro);orCol(v[0],L-0.2,v[1],L-0.1,v[2],v[3]);}
  tsFronton("w",0,R);tsFronton("e",W,R);
  // techo de zinc: el agua norte clara, la sur gris; dos hoyos con planchas colgando, y los cuatro extractores
  orTecho(T,-0.4,W+0.4,TS.HUECOS,C.zinc,C.zincO,C.bajo);
  for(const [a0,b0,a1,b1] of TS.HUECOS)for(let i=0;i<7;i++){const a=a0+(a1-a0)*R(),b=i%2?b0:b1,y=orAguaY(T,b),l=0.5+R()*0.9,e=i%2?1:-1;lq("zinc",[a,y,b],[a+0.7,y,b],[a+0.65+R()*0.1,y-l*0.7,b+e*l*0.6],[a+0.1,y-l*0.8,b+e*l*0.5],cmul(C.zincO,0.8+R()*0.3));}
  for(const [a,b] of [[13.2,4],[27,4],[13.2,10.4],[27,10.4]]){const y=orAguaY(T,b);acylL("zinc",a,y,b,0.22,0.75,12,C.metal,false);LT("zinc",a,y+0.75,b,[[0.22,0],[0.4,0.08],[0.4,0.2],[0,0.42]],C.metal,{seg:12});}
  for(const b of [-0.42,L+0.36])orB("zinc",-0.4,b,W+0.4,b+0.1,4.36,4.5,C.metal);for(const [a,b] of [[0.2,-0.12],[16,-0.12],[33.5,-0.12]])acylL("zinc",a,0.15,b,0.05,4.25,8,C.metal,false);
  // fila de bolardos por la solera
  for(let i=0;i<7;i++){const b=0.4+i*2.15;acylL("conc",-1.7,0.15,b,0.13,0.72,12,C.sucio,true);orCol(-1.83,b-0.13,-1.57,b+0.13,0.15,0.87);}
}
function tsLejos(){let sd=7100;for(const v of TS.NOR)orFalso("n",0.2,v[0]-v[1]/2,v[0]+v[1]/2,v[2],v[3]-v[1]/2,5,sd++);orFalso("n",0.3,TS.PUERTA[0]-0.95,TS.PUERTA[0]+0.95,0.2,2.2,6,sd++);orFalso("n",0.2,1.44,2.96,1.2,2.4,4,sd++);orFalso("w",0.25,5.7,8.2,1.1,2.6,5,sd++);}

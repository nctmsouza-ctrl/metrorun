/* Metrorunners · js/mundo/maipu-tesoreria-interior.js — por dentro la oficina de pagos de Alberto Llona (maipu-tesoreria.js): sala de público con
   ventanillas, bóveda forzada, oficina con cajones dados vuelta y el archivo aplastado por el techo. Muebles propios de este edificio. Script clásico. */
"use strict";
function tsBanca(a,b,g,n,y,caida){orEn(a,b,g,y,()=>{const C=TSC,w=n*0.6;
  if(caida){orB("met",0,0.1,w,0.16,y+0.2,y+0.26,C.grisO);for(let i=0;i<n;i++){RB("plas",i*0.6+0.04,0.02,0.16,i*0.6+0.56,0.46,0.21,0.02,C.petroleo);RB("plas",i*0.6+0.04,0.0,0.2,i*0.6+0.56,0.05,0.62,0.02,C.petroleo);}for(const x of [0.1,w-0.1])aseg("met",[x,y+0.23,0.1],[x,y+0.4,-0.3],0.04,C.grisO);orCol(0,-0.2,w,0.62,y,y+0.45);return;}
  orB("met",0,0.2,w,0.26,y+0.34,y+0.4,C.grisO);for(const x of [0.15,w-0.2]){orB("met",x,0.2,x+0.05,0.26,y,y+0.34,C.grisO);orB("met",x-0.01,0.02,x+0.06,0.46,y,y+0.03,C.grisO);}
  for(let i=0;i<n;i++){RB("plas",i*0.6+0.04,0.4,0,i*0.6+0.56,0.44,0.44,0.018,C.petroleo);RB("plas",i*0.6+0.04,0.5,-0.06,i*0.6+0.56,0.88,-0.02,0.018,C.petroleo,{rx:-0.1});}
  for(let i=0;i<=n;i++)orB("met",i*0.6-0.02,0.02,i*0.6+0.02,0.4,y+0.6,y+0.63,C.negro);orCol(0,-0.1,w,0.46,y,y+0.85);});}
function tsSilla(a,b,g,y,caida){orEn(a,b,g,y,()=>{const C=TSC,c=C3(0x2c3034);
  if(caida){RB("fab",-0.25,0.02,0,0.25,0.5,0.07,0.03,c);RB("fab",-0.23,0.05,-0.5,0.23,0.13,-0.08,0.03,c);aseg("met",[0,y+0.25,0.07],[0,y+0.25,0.42],0.05,C.grisO);for(let i=0;i<5;i++){const q=i*1.257;aseg("plas",[0,y+0.28,0.42],[Math.cos(q)*0.27,y+0.31+Math.sin(q)*0.27,0.46],0.035,c);}orCol(-0.28,-0.45,0.28,0.45,y,y+0.45);return;}
  for(let i=0;i<5;i++){const q=i*1.257;aseg("plas",[0,y+0.1,0],[Math.cos(q)*0.29,y+0.05,Math.sin(q)*0.29],0.04,c);}acylL("met",0,y+0.1,0,0.025,0.32,8,C.grisO,false);RB("fab",-0.25,0.42,-0.25,0.25,0.5,0.25,0.035,c);RB("fab",-0.22,0.58,-0.3,0.22,1,-0.23,0.035,c);aseg("met",[0,y+0.44,-0.2],[0,y+0.7,-0.29],0.04,C.grisO);orCol(-0.26,-0.3,0.26,0.26,y,y+0.95);});}
// escritorio de madera con cajonera de fierro: cajones abiertos a distinta medida
function tsMesa(a,b,g,y,R){orEn(a,b,g,y,()=>{const C=TSC;orB("wood",0,0,1.6,0.78,y+0.71,y+0.75,C.madera);orB("wood",0.06,0.04,1.1,0.06,y+0.25,y+0.71,C.maderaO);for(const z of [0.06,0.68])orB("met",0.03,z,0.07,z+0.04,y,y+0.71,C.grisO);orB("met",1.12,0.04,1.56,0.7,y,y+0.71,C.gris,16);
  for(let i=0;i<3;i++){const s=R()<0.6?0.08+R()*0.3:0,h=y+0.04+i*0.22;orB("met",1.13,0.7+s,1.55,0.72+s,h,h+0.2,C.metal);if(s)orB("met",1.15,0.68,1.53,0.7+s,h+0.01,h+0.15,C.grisO,4);orB("cromo",1.28,0.72+s,1.4,0.735+s,h+0.12,h+0.14,C.metal);}
  orCol(0,0,1.6,0.78,y,y+0.75);});}
// kárdex alto de cuatro gavetas
function tsKardex(a,b,g,y,R){orEn(a,b,g,y,()=>{const c=C3([0x5f6f5c,0x6c7276,0x74705f][Math.floor(R()*3)%3]);orB("met",0,0,0.47,0.6,y,y+1.34,c,16);for(let i=0;i<4;i++){const s=R()<0.5?0.1+R()*0.4:0,h=y+0.03+i*0.325;if(s)orB("met",0.03,0.58,0.44,0.6+s,h+0.01,h+0.2,cmul(c,0.8),4);orB("met",0.015,0.6+s,0.455,0.62+s,h,h+0.31,cmul(c,1.1));orB("cromo",0.17,0.62+s,0.3,0.64+s,h+0.2,h+0.22,TSC.metal);}orCol(0,0,0.47,0.64,y,y+1.34);});}
function tsTubo(a,b,y,vivo){orB("met",a-0.6,b-0.07,a+0.6,b+0.07,y,y+0.05,TSC.blanco);orB(vivo?"lamp":"lac",a-0.56,b-0.03,a+0.56,b+0.03,y-0.04,y,vivo?C3(0xd8e6ea):C3(0x8c9090));for(const q of [-0.5,0.5])aseg("met",[a+q,y+0.05,b],[a+q,4.45,b],0.012,TSC.grisO);if(vivo)alit(0xcfe0e4,a,y-0.3,b,0.5);}
// cercha de fierro de muro a muro
function tsCercha(a,T){const C=C3(0xa8a69e),y=4.42,m=T.L/2,P=b=>orAguaY(T,b)-0.1,s=(p,q,g)=>aseg("met",[a,p[0],p[1]],[a,q[0],q[1]],g,C);s([y,0.35],[y,T.L-0.35],0.08);s([P(0.35),0.35],[P(m),m],0.08);s([P(m),m],[P(T.L-0.35),T.L-0.35],0.08);
  s([y,m],[P(m),m],0.05);for(const e of [-1,1])for(const [p,q] of [[2.2,2.2],[4.4,4.4],[0,2.2],[2.2,4.4]])s([y,m+e*p],[P(m+e*q),m+e*q],0.045);}
/* ---- el interior ---- */
const TS_CIFRA={0:[[[.25,0],[0,.25],[0,.75],[.25,1],[.75,1],[1,.75],[1,.25],[.75,0],[.25,0]]],1:[[[.2,.78],[.55,1],[.55,0]]],2:[[[0,.78],[.25,1],[.75,1],[1,.78],[1,.58],[0,0],[1,0]]],3:[[[0,.85],[.25,1],[.75,1],[1,.8],[1,.65],[.75,.52],[.4,.52]],[[.75,.52],[1,.38],[1,.2],[.75,0],[.25,0],[0,.15]]],
  4:[[[.75,0],[.75,1],[0,.3],[1,.3]]],5:[[[.95,1],[.1,1],[.05,.55],[.7,.6],[1,.42],[1,.2],[.75,0],[.25,0],[0,.14]]],6:[[[.85,1],[.3,.85],[0,.45],[0,.2],[.25,0],[.75,0],[1,.2],[1,.38],[.75,.55],[.25,.55],[0,.38]]],7:[[[0,1],[1,1],[.35,0]]],8:[[[.25,.53],[0,.7],[0,.83],[.25,1],[.75,1],[1,.83],[1,.7],[.75,.53],[.25,.53],[0,.36],[0,.17],[.25,0],[.75,0],[1,.17],[1,.36],[.75,.53]]],9:[[[.15,0],[.7,.15],[1,.55],[1,.8],[.75,1],[.25,1],[0,.8],[0,.62],[.25,.45],[.75,.45],[1,.62]]]};
// la gaveta de lata de un cofre, vacía y a medio sacar: fondo, cuatro lados y el tirador
function tsGaveta(a,h,b,sale){
  const M=C3(0x8d9296),D=C3(0x5b6064),b1=b+0.34+sale;orB("met",a,b+sale,a+0.42,b1,h,h+0.008,D);orB("met",a,b+sale,a+0.008,b1,h,h+0.15,M);orB("met",a+0.412,b+sale,a+0.42,b1,h,h+0.15,M);orB("met",a,b+sale,a+0.42,b+sale+0.008,h,h+0.15,D);orB("met",a,b1-0.008,a+0.42,b1,h,h+0.15,M);
  orB("cromo",a+0.15,b1,a+0.27,b1+0.018,h+0.07,h+0.084,C3(0x9a9484));
}
// lo que lleva la puerta de un cofre: marco hundido, bisagras, su chapa con el número, y las dos cerraduras (la del banco y la del cliente). La que forzaron, con la cerradura de abajo arrancada
function tsCofre(a,h,b,num,rota){
  const O=C3(0x2c3033),K=C3(0x9a9484),P=C3(0xb8ab84),T=C3(0x1b1a17);
  for(const [x0,x1,y0,y1] of [[0.03,0.49,0.045,0.053],[0.03,0.49,0.427,0.435],[0.03,0.038,0.045,0.435],[0.482,0.49,0.045,0.435]])orB("met",a+x0,b,a+x1,b+0.008,h+y0,h+y1,O);
  for(const y of [0.09,0.35])orB("cromo",a-0.008,b-0.004,a+0.014,b+0.012,h+y,h+y+0.05,K);
  orB("cromo",a+0.17,b,a+0.35,b+0.007,h+0.29,h+0.38,P);for(const x of [0.18,0.34])acylL("cromo",a+x,h+0.335,b+0.006,0.004,0.005,6,O,true);
  const H=0.062,G=0.011;[...String(num)].forEach((c,i)=>{const L=TS_CIFRA[c],X=a+0.2+i*0.043; // cada cifra, estampada en trazos que se topan en punta
    for(const l of L)for(let j=0;j+1<l.length;j+=1){const [x0,y0]=l[j],[x1,y1]=l[j+1],p=[X+x0*0.034,h+0.304+y0*H],q=[X+x1*0.034,h+0.304+y1*H],d=Math.hypot(q[0]-p[0],q[1]-p[1]),u=(q[0]-p[0])/d*G/2,v=(q[1]-p[1])/d*G/2;
      lq("lac",[p[0]-u+v,p[1]-v-u,b+0.0085],[q[0]+u+v,q[1]+v-u,b+0.0085],[q[0]+u-v,q[1]+v+u,b+0.0085],[p[0]-u-v,p[1]-v+u,b+0.0085],T);}});
  for(const [y,k] of [[0.2,0],[0.12,1]]){if(k&&rota){acylL("lac",a+0.42,h+y,b+0.001,0.026,0.002,9,T,true);orB("cromo",a+0.396,b,a+0.405,b+0.02,h+y-0.03,h+y+0.012,K);continue;}acylL("cromo",a+0.42,h+y,b+0.007,0.028,0.014,16,K,true);orB("lac",a+0.4165,b+0.013,a+0.4235,b+0.0155,h+y-0.015,h+y+0.013,T);}
}
function* tsDentro(){const C=TSC,{W,L,Y:y,techo:T,ARCHIVO:AR}=TS,R=aRand(111),g=0.35,H=3.2;
  orCol(0,0,W,L,0,y);orPlano("cer",g,g,W-g,L-g,y+0.004,true,C3(0xa39a88));orPlano("pygra",13.2,4.4,W-g,4.65,y+0.007,true,C3(0x5a5c58));
  for(const a of [3.2,7.6,12,16.4,25.2,29.6])tsCercha(a,T);
  // zócalo pintado de los muros
  for(const [s,c,t0,t1] of [["n",L-g-0.004,g,W-g],["w",W-g-0.004,g,L-g],["e",g+0.004,g,AR]])orCara("pint",s,c,t0,t1,y,s==="e"?1.04:1.1,C.petroleo);
  yield;
  // tabiques: oficina al poniente, archivo detrás, ventanillas y bóveda
  const tab=(s,c,t0,t1,v)=>{orMuro("pint",s,c,t0,t1,y,H,v,C.blanco,0.12);if(s==="n")orB("wood",t0,c-0.01,t1,c+0.13,H,H+0.04,C.maderaO);else orB("wood",c-0.13,t0,c+0.01,t1,H,H+0.04,C.maderaO);};
  tab("e",13.1,g,L-g,[[4.4,5.5,y,2.25],[1.2,3.4,1.1,2.4]]);tab("n",AR,g,12.98,[[2,4.6,1.1,2.4],[9.6,10.7,y,2.25]]);
  for(const [q,z] of [[1.2,3.4]]){orB("wood",12.95,q,13.13,z,1.1,1.14,C.maderaO);for(const b of [q,(q+z)/2,z-0.04])orB("wood",13.02,b,13.06,b+0.04,1.1,2.4,C.maderaO);orCara("glass","e",13.04,q,(q+z)/2,1.1,2.4,C.vidrio);orCol(13,q,13.08,z,1.1,2.4);}
  orCara("glass","n",AR+0.06,2,3.3,1.1,2.4,C.vidrio);for(const a of [2,3.28,4.56])orB("wood",a,AR+0.04,a+0.04,AR+0.08,1.1,2.4,C.maderaO);orCol(2,AR+0.03,4.6,AR+0.09,1.1,2.4);
  for(const [a0,b0,a1,b1] of [[12.96,4.4,13.12,4.45],[12.96,5.45,13.12,5.5],[9.6,AR-0.02,9.65,AR+0.14],[10.65,AR-0.02,10.7,AR+0.14]])orB("wood",a0,b0,a1,b1,y,2.3,C.maderaO);
  orEn(13.14,5.46,-0.5,0,()=>{orB("wood",0,0,1.06,0.04,y+0.01,2.24,C.madera);orCol(0,0,1.06,0.04,y,2.24);});
  yield;
  // archivo: las cerchas y el techo cayeron encima; no se puede entrar
  orEscombro(6.2,11.3,4.6,2,y,2.2,90,R,[0xa09a8c,0x8a8478,0xb4ac9c]);orCol(9.5,AR+0.13,10.8,L-g,y,2.4);orEscombro(10.4,10.6,1.4,1.2,y,1.9,44,R);
  for(let i=0;i<9;i++){const a=1.6+R()*7,b=9.6+R()*2.6,l=1.4+R()*1.2;orEn(a,b,R()*3,0,()=>lq("zinc",[0,0.7+R()*0.8,0],[0.8,0.8+R()*0.8,0],[0.8,1.5+R()*1.1,l],[0,1.4+R(),l],cmul(C.zincO,0.7+R()*0.4)));}
  for(const [a,b,d] of [[2.6,9.6,12.9],[7.4,12.6,9.7]])aseg("met",[a,0.6,b],[a+0.8,3.4,d],0.08,C.grisO);for(let i=0;i<5;i++){const a=1+i*1.5;orB("met",a,L-g-0.5,a+1.2,L-g-0.04,y,y+0.9+R()*0.8,C.gris);}
  yield;
  // oficina: cuatro mesas, kárdex abiertos contra el tabique, papeles por todos lados
  tsMesa(3.2,2.6,0.06,y,R);tsSilla(4,4.2,0.4,y,true);tsMesa(7.8,2.3,-0.1,y,R);tsSilla(8.4,1.6,0.2,y);tsMesa(3.4,6,0,y,R);tsMesa(8.2,6.1,0.15,y,R);tsSilla(7.2,5.4,2,y,true);
  for(let i=0;i<5;i++)tsKardex(5.2+i*0.52,AR-0.04,Math.PI,y,R);orEn(11.6,7.2,0.5,y,()=>{orB("met",0,0,0.47,1.34,y,y+0.6,C3(0x6c7276));for(let i=0;i<4;i++)orB("met",0.02,0.03+i*0.325,0.45,0.33+i*0.325,y+0.6,y+0.62,C3(0x7c8286));orCol(0,0,0.47,1.34,y,y+0.62);});
  orB("wood",5.3,g,6.4,g+0.02,3.4,4.1,C.maderaO);orPapeles(1,1,12.5,8.8,y,70,R);tsTubo(5,3.2,3.6);tsTubo(9.4,3.2,3.6,true);tsTubo(5,6.6,3.6);
  yield;
  // mesón de ventanillas: seis puestos, vidrio roto en la mitad, bandejas y la puerta del personal abierta
  const b0=8.7,n=6,q=2,a0=14.6,a1=a0+n*q;orBC("wood",13.1,b0,a0,b0+0.12,y,H,C.madera);orBC("wood",a0,b0,a1,b0+0.14,y,1.12,C.petroleo);RB("wood",a0,1.12,b0-0.22,a1,1.17,b0+0.5,0.015,C.madera);orCol(a0,b0-0.2,a1,b0+0.48,1.1,1.18);
  orB("wood",a0,b0,a1,b0+0.12,2.5,H,C.madera);orCol(a0,b0,a1,b0+0.12,1.17,H);
  for(let i=0;i<=n;i++)orB("wood",Math.min(a1-0.06,a0+i*q-(i?0.03:0)),b0+0.02,Math.min(a1,a0+i*q+(i?0.03:0.06)),b0+0.1,1.17,2.5,C.maderaO);
  for(let i=0;i<n;i++){const a=a0+i*q;if(i%2)orCara("glass","n",b0+0.06,a+0.05,a+q-0.05,1.35,2.5,C.vidrio);else for(let j=0;j<4;j++){const t=a+0.08+R()*1.5,s=0.15+R()*0.4;lq("glass",[t,2.5,b0+0.06],[t+0.3,2.5,b0+0.06],[t+0.2,2.5-s,b0+0.06],[t+0.12,2.5-s*0.9,b0+0.06],C.vidrio);}
    orB("cromo",a+0.8,b0-0.14,a+1.2,b0+0.16,1.172,1.18,C.metal);orB("lac",a+0.7,b0-0.012,a+1.3,b0,2.62,2.95,C.negro);
    if(i!==2&&i!==4){RB("plas",a+0.25,1.18,b0+0.2,a+0.6,1.28,b0+0.46,0.02,C3(0x3a3d3f));orB("plas",a+1.35,b0+0.2,a+1.75,b0+0.24,1.22,1.5,C.negro);orB("plas",a+1.5,b0+0.18,a+1.6,b0+0.3,1.17,1.22,C.negro);}}
  orMuro("wood","n",b0,a1,29.3,y,H,[[27.2,28.3,y,2.25]],C.madera,0.12);orEn(28.28,b0+0.14,1.9,0,()=>{orB("wood",0,0,1.04,0.04,y+0.01,2.22,C.madera);orCol(0,0,1.04,0.04,y,2.22);});
  for(const [a,g2,c] of [[15.5,3.3,0],[17.6,2.7,1],[21.4,3.2,0],[25.4,1,1]])tsSilla(a,b0+1.35,g2,y,c);for(let i=0;i<4;i++)tsKardex(18.2+i*0.52+(i>1?1.1:0),L-g-0.02,Math.PI,y,R);tsMesa(22.8,12.2,0.04,y,R);orPapeles(14,9.3,28,13,y,46,R);
  yield;
  // bóveda: muro grueso, puerta de fierro abierta a la fuerza, cofres vacíos
  const D=29.3;orMuro("conc","w",D,b0,L-g,y,H,[[10.3,11.4,y,2.2]],C.gris,0.3);orMuro("conc","n",b0,D+0.3,W-g,y,H,[],C.gris,0.3);orLosa("conc",D,b0,W-g,L-g,H,H+0.2,[],C.gris);
  orEn(D-0.16,10.28,-2.5,0,()=>{RB("met",0,y+0.02,0,1.12,2.2,0.16,0.02,C.grisO);acylL("cromo",0.75,1.1,0.2,0.04,0.12,8,C.metal,true);for(let i=0;i<3;i++){const t=i*2.09;aseg("cromo",[0.75,1.16,0.22],[0.75+Math.cos(t)*0.2,1.16+Math.sin(t)*0.2,0.22],0.03,C.metal);}for(const h of [0.5,1.1,1.7])orB("cromo",1.12,0.05,1.2,0.11,h,h+0.06,C.metal);orCol(0,0,1.12,0.16,y,2.2);});
  for(let f=0;f<5;f++)for(let c=0;c<6;c++){const a=D+0.5+c*0.58,h=y+0.1+f*0.5,ab=R()<0.55,z=b0+0.3;orB("met",a,z,a+0.56,z+0.42,h,h+0.48,C.grisO,ab?16:0);if(ab)orEn(a+0.02,z+0.45,0.8+R()*0.65,0,()=>{orB("met",0,0,0.52,0.02,h+0.02,h+0.46,C.metal);tsCofre(0,h,0.02,101+f*6+c,true);});if(ab&&(f*5+c*3)%4<2)tsGaveta(a+0.07,h+0.022,z+0.06,(f+c)%3*0.09);else if(!ab){orB("met",a+0.02,z+0.42,a+0.54,z+0.435,h+0.02,h+0.46,C.metal);tsCofre(a+0.02,h,z+0.435,101+f*6+c);}}
  orCol(D+0.45,b0+0.3,W-g,b0+0.74,y,2.8);orEn(D+1.5,b0+1.25,0.7,0,()=>tsGaveta(0,y+0.004,0,0));orEn(D+2.9,b0+1.1,-0.35,0,()=>tsGaveta(0,y+0.004,0,0)); // dos que tiraron al suelo
  orPapeles(D+0.6,b0+1,W-0.6,L-0.6,y,14,R);
  yield;
  // sala de público: bancas, postes, turnos, el mueble de formularios; debajo del hoyo del techo, agua, planchas y hojas
  tsBanca(14.6,5.4,0,4,y);tsBanca(17.6,5.5,0.1,4,y);tsBanca(21.6,5.3,-0.35,4,y,true);tsBanca(14.8,6.9,0.04,4,y);tsBanca(24.4,6.7,0.02,4,y);
  orEn(31.2,1,0,y,()=>{orB("lac",0,0,1.9,0.5,y+0.95,y+1,C.blanco);for(const a of [0,1.86])orB("lac",a,0,a+0.04,0.5,y,y+0.95,C.blanco);for(let i=0;i<5;i++)orB("lac",0.04+i*0.37,0.02,0.06+i*0.37,0.46,y+0.5,y+0.95,C.gris);orB("lac",0.04,0.02,1.86,0.48,y+0.48,y+0.5,C.gris);orCol(0,0,1.9,0.5,y,y+1);});
  orEn(26.2,3.6,0.9,y,()=>{RB("plas",0,0.02,0,1.25,0.4,0.42,0.03,C.petroleo);orB("glass",0.85,0.06,1.15,0.36,y+0.4,y+0.41,C.negro);orCol(0,0,1.25,0.42,y,y+0.42);});
  const [h0,k0,h1,k1]=TS.HUECOS[1];for(let i=0;i<6;i++){const a=h0+R()*(h1-h0-0.8),b=k0+R()*(k1-k0-0.6);orEn(a,b,R()*3,0,()=>lq("zinc",[0,y+0.03+R()*0.12,0],[0.8,y+0.04,0],[0.8,y+0.05+R()*0.2,0.9],[0,y+0.02,0.9],cmul(C.zincO,0.75+R()*0.3)));}
  orEscombro(20.2,2.9,0.9,0.7,y,0.45,16,R);aseg("met",[18.8,y+0.05,1.4],[21.4,y+0.2,3.9],0.07,C.grisO);
  orEn(TS.PUERTA[0]+0.2,0.9,0.3,0,()=>{orB("wood",0,0,0.92,2.04,y+0.02,y+0.07,C.madera);for(const b of [0.2,1,1.75])orB("wood",0.04,b,0.88,b+0.12,y+0.07,y+0.09,C.maderaO);}); // la hoja botada
  orPapeles(13.8,0.8,33,8.2,y,60,R);tsTubo(16.2,4.6,3.7);tsTubo(16.2,7.4,3.7,true);tsTubo(24.6,4.6,3.7);tsTubo(28.8,4.6,3.7,true);tsTubo(22,11,3.7);
  for(const [a,w] of [[16,1.2],[23,1.6]])orEn(a,g+0.01,0,0,()=>{orB("lac",0.9,0,0.9+w,0.02,3.5,4.1,C.gris);orB("lac",0.95,0.02,0.85+w,0.026,3.55,4.05,C.petroleo);});
}

/* Metrorunners · js/mundo/maipu-smapa-interior.js — por dentro de la oficina del agua (maipu-smapa.js): hall de atención según la foto real
   (cielo de planchas grises con luces en línea, muro azul al fondo, módulos con mampara al oriente, sillas negras junto al ventanal),
   escala blanca, archivo, cocina y baños, y la oficina del segundo piso. Todo saqueado. Los muebles son propios de este edificio.
   Script clásico: el orden de carga de index.html importa. */
"use strict";
/* ---- muebles: cada uno en su marco, con el frente hacia +z ---- */
// tándem de sillas negras sobre una viga metálica
function smSillas(a,b,g,n,y,caida){orEn(a,b,g,y,()=>{const C=SMC,w=n*0.56;
  if(caida){for(let i=0;i<n;i++){PY=0;orB("plas",i*0.56+0.03,0,i*0.56+0.53,0.05,y+0.04,y+0.48,C.negro);orB("plas",i*0.56+0.03,0.05,i*0.56+0.53,0.5,y+0.02,y+0.06,C.negro);}orB("met",0,0.24,w,0.3,y+0.1,y+0.15,C.metal);orCol(0,0,w,0.5,y,y+0.48);return;}
  orB("met",0.05,0.2,w-0.05,0.26,y+0.34,y+0.39,C.metal);for(const x of [0.3,w-0.36]){orB("met",x,0.2,x+0.05,0.26,y+0.03,y+0.34,C.metal);orB("met",x,0,x+0.05,0.5,y,y+0.03,C.metal);}
  for(let i=0;i<n;i++){RB("plas",i*0.56+0.04,0.39,0.03,i*0.56+0.52,0.43,0.48,0.018,C.negro);RB("plas",i*0.56+0.06,0.5,-0.02,i*0.56+0.5,0.86,0.02,0.018,C.negro);}orCol(0,-0.02,w,0.48,y,y+0.44);});}
// silla de oficina azul con patas cromadas
function smSilla(a,b,g,y,caida){orEn(a,b,g,y,()=>{const az=C3(0x27456e),m=SMC.metal;
  if(caida){orB("fab",0,0,0.46,0.06,y+0.03,y+0.48,az);orB("fab",0,0.06,0.06,0.46,y+0.03,y+0.46,az);for(const x of [0.02,0.42])aseg("cromo",[x,y+0.05,0.1],[x,y+0.07,0.62],0.025,m);orCol(0,0,0.46,0.5,y,y+0.45);return;}
  RB("fab",0,0.42,0,0.46,0.48,0.46,0.025,az);RB("fab",0.02,0.58,-0.03,0.44,0.9,0.02,0.025,az);for(const x of [0.02,0.44])for(const z of [0.02,0.44])aseg("cromo",[x,y,z],[x,y+(z<0.1?0.9:0.44),z<0.1?0:z],0.025,m);orCol(0,0,0.46,0.46,y,y+0.48);});}
// pantalla y teclado antiguos, dentro del marco de otro mueble; caída = de bruces
function smPantalla(x,z,y,caida){const n=SMC.negro;if(caida){orB("plas",x,z,x+0.5,z+0.32,y,y+0.05,n);return;}
  orB("plas",x+0.15,z+0.04,x+0.35,z+0.22,y,y+0.02,n);orB("plas",x+0.23,z+0.1,x+0.27,z+0.11,y+0.02,y+0.18,n);orB("plas",x,z+0.11,x+0.5,z+0.15,y+0.12,y+0.43,n);orCara("glass","s",z+0.153,x+0.02,x+0.48,y+0.15,y+0.41,C3(0x1a2226));orB("plas",x+0.04,z+0.3,x+0.46,z+0.43,y,y+0.02,SMC.oscuro);}
// escritorio de atención: cubierta blanca, frente azul y cajonera forzada
function smEscritorio(a,b,g,y,R,vidrio){orEn(a,b,g,y,()=>{const C=SMC;orB("lac",0,0,1.5,0.75,y+0.72,y+0.75,C.blanco);orB("lac",0.05,0.68,1.48,0.71,y+0.1,y+0.72,C.azul);orB("lac",0.02,0.03,0.05,0.71,y,y+0.72,C.gris);
  orB("lac",1.06,0.05,1.46,0.62,y,y+0.68,C.gris);
  for(let i=0;i<3;i++){const s=R()<0.6?0.1+R()*0.24:0,h=y+0.04+i*0.21;orB("lac",1.08,0.03-s,1.44,0.05-s,h,h+0.19,C.claro);orB("cromo",1.2,0.015-s,1.32,0.03-s,h+0.09,h+0.105,C.metal);
    if(s){orB("lac",1.1,0.05-s,1.42,0.05,h+0.02,h+0.04,C.claro);for(const x of [1.1,1.405])orB("lac",x,0.05-s,x+0.015,0.05,h+0.04,h+0.14,C.claro);}}
  if(R()<0.7)smPantalla(0.2+R()*0.3,0.15,y+0.75,R()<0.45);
  if(vidrio){orB("glass",0.08,0.715,1.42,0.725,y+0.75,y+1.35,C.vidrio);for(const x of [0.05,1.42])orB("cromo",x,0.7,x+0.03,0.74,y+0.75,y+1.37,C.metal);}orCol(0,0,1.5,0.75,y,y+0.75);});}
// archivador de cuatro cajones, con alguno abierto y papeles
function smArchivador(a,b,g,y,R){orEn(a,b,g,y,()=>{const c=C3([0x8b9092,0x7b8078,0xa09a8c][Math.floor(R()*3)]);orB("met",0,0,0.46,0.6,y,y+1.32,c);
  for(let i=0;i<4;i++){const s=R()<0.45?0.1+R()*0.4:0,h=y+0.03+i*0.32;if(s)orB("met",0.03,0.6,0.43,0.6+s,h+0.01,h+0.2,cmul(c,0.9),4);orB("met",0.015,0.6+s,0.445,0.618+s,h,h+0.3,cmul(c,1.08));orB("cromo",0.17,0.618+s,0.29,0.638+s,h+0.2,h+0.22,SMC.metal);
    if(s>0.2)for(let j=0;j<4;j++)orB("papel",0.05,0.63+j*s/5,0.41,0.64+j*s/5,h+0.02,h+0.25,C3(0xd8cba8));}orCol(0,0,0.46,0.62,y,y+1.32);});}
// repisa metálica de archivo: cajas de cartón, casi todas afuera
function smRepisa(a,b,g,y,w,R,lleno){orEn(a,b,g,y,()=>{const m=C3(0x70767a);for(const x of [0,w-0.04])for(const z of [0,0.41])orB("met",x,z,x+0.04,z+0.04,y,y+2.2,m);
  for(let i=0;i<5;i++){const h=y+0.12+i*0.5;orB("met",0.04,0.01,w-0.04,0.44,h,h+0.03,m);
    for(let x=0.07;x+0.36<w;x+=0.39)if(R()<lleno){const s=R()*0.08;orB("caj",x,0.04+s,x+0.33,0.4+s,h+0.03,h+0.29+R()*0.06,C3([0xa07c50,0xb08c60,0x8e6c44][Math.floor(R()*3)]));orB("papel",x+0.1,0.4+s,x+0.23,0.404+s,h+0.1,h+0.18,C3(0xe0dccf));}}orCol(0,0,w,0.45,y,y+2.2);});}
function smCaja(a,b,g,y,R,abierta){orEn(a,b,g,y,()=>{const c=C3(0xa27e52);orB("caj",0,0,0.42,0.34,y,y+0.28,c,abierta?4:0);
  if(abierta){orPlano("caj",0.01,0.01,0.41,0.33,y+0.06,true,cmul(c,0.5));for(const z of [0,0.34])lq("caj",[0,y+0.28,z],[0.42,y+0.28,z],[0.42,y+0.34,z+(z?0.15:-0.15)],[0,y+0.34,z+(z?0.15:-0.15)],c);}orCol(0,0,0.42,0.34,y,y+0.28);});}
// poste separador con base; caído queda en el suelo
function smPoste(a,b,y,caido,g){const c=SMC.metal;if(caido){orEn(a,b,g||0,y,()=>{aseg("cromo",[0.03,y+0.05,0],[0.95,y+0.05,0],0.05,c);orB("cromo",0,-0.15,0.03,0.15,y,y+0.3,c);});return;}
  acylL("cromo",a,y,b,0.16,0.03,16,c,true);acylL("cromo",a,y+0.03,b,0.03,0.89,10,c,false);acylL("dark",a,y+0.92,b,0.035,0.06,10,SMC.negro,true);orCol(a-0.08,b-0.08,a+0.08,b+0.08,y,y+0.95);}
// luminaria lineal empotrada; k = todavía prende
function smLuz(a,b0,b1,y,k){orB("lac",a-0.09,b0,a+0.09,b1,y-0.015,y+0.01,SMC.blanco);orPlano(k?"lamp":"lac",a-0.065,b0+0.03,a+0.065,b1-0.03,y-0.018,false,k?C3(0xdfeaf0):C3(0x9aa0a2));if(k)alit(0xcfe2ee,a,y-0.3,(b0+b1)/2,0.5);}
function smCasete(a,b,y){orB("lac",a-0.5,b-0.5,a+0.5,b+0.5,y-0.03,y+0.01,SMC.blanco);for(const [x0,z0,x1,z1] of [[-0.36,-0.42,0.36,-0.34],[-0.36,0.34,0.36,0.42],[-0.42,-0.36,-0.34,0.36],[0.34,-0.36,0.42,0.36]])orPlano("dark",a+x0,b+z0,a+x1,b+z1,y-0.033,false,SMC.negro);orPlano("reja",a-0.3,b-0.3,a+0.3,b+0.3,y-0.034,false,SMC.gris);}
/* ---- el interior, por partes (se carga de a poco al acercarse) ---- */
function* smDentro(){const C=SMC,{W,L,F,HUECO,VACIO}=SM,R=aRand(5710),[y1,y2,y3]=F,A0=0.3,A1=W-0.3,B0=0.3,yc=3.5,ye=7.74;
  // pisos y losas
  orCol(0,0,W,L,0,y1);orPlano("pybal",A0,B0,A1,L-0.3,y1+0.004,true,C3(0xa9adb0));for(const b of [10,14.5,19,23.5,28,32.5,37])orPlano("pygra",4.8,b,11.9,b+0.22,y1+0.008,true,C3(0x55595d));
  orLosa("conc",0.5,0.3,A1,L-0.3,4.25,y2,[HUECO,VACIO],C.claro);orLosa("conc",1.12,0.57,W-1.12,L-1.12,7.75,y3,[],C.claro);
  for(const r of rectMinus(1.12,W-1.12,14,L-1.12,[HUECO,VACIO].map(h=>({a0:h[0],a1:h[2],y0:h[1],y1:h[3]}))))orPlano("alfombra",r[0],r[2],r[1],r[3],y2+0.004,true,C3(0x5a636b));
  yield;
  // cielo del hall: planchas grises, tres corridas de luces y equipos de aire; faltan planchas
  const falta=[[7.1,15.4,8.6,17.2],[4.6,23.6,6.3,24.8],[9.8,29,11,30.6]];
  for(const r of rectMinus(0.5,16.8,8,34,[...falta,[1,28.4,4.6,34]].map(h=>({a0:h[0],a1:h[2],y0:h[1],y1:h[3]}))))orPlano("pytab",r[0],r[2],r[1],r[3],yc,false,C.gris);
  orPlano("pytab",0.5,0.3,3.2,8,yc,false,C.gris);
  for(const a of [6.4,8.5,10.6])for(let b=9,i=0;b<32;b+=2.6,i++)if(!falta.some(h=>a>h[0]-0.2&&a<h[2]+0.2&&b+1.4>h[1]&&b<h[3]))smLuz(a,b,b+1.4,yc,a===8.5&&(i===2||i===7));
  for(const b of [11.4,20.6,27.2])for(const a of [7.45,9.55])smCasete(a,b,yc);
  for(const [a0,b0,a1,b1] of falta)for(let i=0;i<3;i++){const a=a0+R()*(a1-a0),q=b0+R()*(b1-b0);aseg("goma",[a,4.2,q],[a+R()*0.3,2.6+R()*0.6,q+R()*0.3],0.02,C.negro);orEn(a,q,R()*3,y1,()=>lq("pytab",[0,y1+0.02,0.6],[1.3,y1+0.05,0.6],[1.3,y1+0.12,0],[0,y1+0.03,0],C.gris));}
  yield;
  // frente del segundo piso sobre la entrada: banda blanca con el panel celeste (sin texto)
  orBC("pint",4.6,34,A1,35.05,3.5,4.25,C.blanco);orBC("pint",7.2,35.05,16.2,35.2,3.5,5.75,C.blanco);orB("lac",8.7,35.2,12.9,35.23,3.72,5.5,C.celeste);orB("lac",8.95,35.23,9.75,35.24,4.3,5.0,C.blanco);
  for(const [a0,a1,y,c] of [[9.9,12.4,4.72,0xe8eef0],[9.9,11.6,4.36,0xc8b860],[10.4,12.5,5.1,0x3aa6a0]])orB("lac",a0,35.23,a1,35.236,y,y+0.12,C3(c));
  orBC("pint",7.05,35.2,7.2,39.48,4.25,5.75,C.blanco);orPlano("pint",4.6,35.2,7.05,L-0.3,4.24,false,C.blanco);orPlano("pint",1.12,14,W-1.12,L-1.12,ye,false,C.blanco);orPlano("pint",0.5,36.3,4.6,L-0.3,4.24,false,C.blanco);
  // pilares
  for(const b of [12.4,18.7,25,31.3]){orBC("pint",5.1,b,5.6,b+0.5,y1,yc,C.blanco);orBC("pint",16.2,b,16.7,b+0.5,y1,yc,C.blanco);}orCara("pint","w",W-0.31,8,34,y1,2.95,C.blanco);
  yield;
  // fondo: muro blanco al poniente con puerta y gabinete rojo, y el muro azul con su puerta vidriada
  orMuro("pint","w",3.2,B0,7.88,y1,yc,[[3,3.95,y1,2.3]],C.blanco,0.12);orEn(3.34,3.05,-0.35,0,()=>{orB("lac",0,-0.02,0.92,0.02,y1+0.01,y1+2.12,C.blanco);orB("cromo",0.8,0.02,0.86,0.07,y1+1,y1+1.03,C.metal);orCol(0,-0.02,0.92,0.02,y1,y1+2.12);});
  orB("met",3.02,5.05,3.2,5.95,1.15,2.05,C3(0xa01c1c));orB("met",3.0,5.12,3.02,5.88,1.22,1.98,C3(0xb82222));
  orMuro("pint","s",8,3.2,A1,y1,yc,[[8.2,9.3,y1,2.9]],C.azul,0.12);orCara("glass","s",7.95,8.2,9.3,2.36,2.9,C.vidrio);for(const a of [8.2,9.25])orB("met",a,7.87,a+0.05,8.02,y1,2.9,C.metal);orB("met",8.25,7.87,9.25,8.02,2.3,2.36,C.metal);
  orEn(9.2,7.8,-1.85,0,()=>{orB("met",0,-0.02,0.95,0.02,y1+0.01,y1+2.13,C.metal);orCol(0,-0.02,0.95,0.02,y1,y1+2.13);});
  orMuro("pint","e",10,B0,7.88,y1,yc,[[1.4,2.3,y1,2.25],[5.2,6.1,y1,2.25]],C.blanco,0.12);orMuro("pint","n",4.2,10,A1,y1,yc,[],C.blanco,0.12);orPlano("pint",3.2,0.3,A1,7.9,yc-0.005,false,C.claro);
  yield;
  // archivo: repisas a medio vaciar, archivadores y cajas en el suelo
  for(const a of [5.2,6.75,8.3])smRepisa(a,0.36,0,y1,1.4,R,a===6.75?0.5:0.22);
  for(let i=0;i<4;i++)smArchivador(3.36,7.6-i*0.5,-Math.PI/2,y1,R);for(const [a,b,g,o] of [[6.2,2.2,0.3,1],[7.1,3.4,1.1,0],[5.4,4.6,0.7,1]])smCaja(a,b,g,y1,R,!!o);orPapeles(4.4,1.2,9.4,7.2,y1,44,R);
  // cocina: mueble bajo, lavaplatos, refrigerador abierto, mesa volcada
  const mu=C3(0xcfcabd),re=C3(0xdcdcd8);orBC("lac",12.6,4.33,A1-0.01,4.9,y1,y1+0.86,mu);orB("pygra",12.55,4.33,A1-0.01,4.94,y1+0.86,y1+0.9,C3(0x6a6c6e));for(let i=0;i<6;i++)orB("lac",12.63+i*0.69,4.9,13.28+i*0.69,4.92,y1+0.08,y1+0.82,i===2?C.negro:cmul(mu,0.94));
  orB("cromo",14.2,4.42,14.9,4.82,y1+0.9,y1+0.915,C.metal);aseg("cromo",[14.55,y1+0.9,4.4],[14.55,y1+1.2,4.4],0.03,C.metal);aseg("cromo",[14.55,y1+1.2,4.4],[14.55,y1+1.18,4.6],0.03,C.metal);
  orB("lac",12.6,4.33,15.4,4.65,y1+1.45,y1+2.1,mu);orB("dark",12.7,4.65,13.3,4.66,y1+1.5,y1+2.05,C.negro);
  orEn(11.6,4.36,0,y1,()=>{orB("lac",0,0,0.62,0.04,y1,y1+1.7,re);for(const x of [0,0.58])orB("lac",x,0.04,x+0.04,0.6,y1,y1+1.7,re);for(const h of [0,0.55,0.95,1.3,1.66])orB("lac",0.04,0.04,0.58,0.58,y1+h,y1+h+0.03,re);orCol(0,0,0.62,0.6,y1,y1+1.7);});orEn(12.2,5.0,0.5,0,()=>orB("lac",0,0,0.05,0.6,y1+0.02,y1+1.68,re));
  orEn(13.2,6.5,0.4,y1,()=>{orB("wood",0,0,1.2,0.04,y1,y1+0.8,C3(0x8a6a48));for(const [x,h] of [[0.08,0.08],[1.1,0.08],[0.08,0.7],[1.1,0.7]])aseg("met",[x,y1+h,0.04],[x,y1+h,0.72],0.03,C.oscuro);orCol(0,0,1.2,0.5,y1,y1+0.8);});smSilla(11.5,6.9,0.9,y1);
  yield;
  // baños: dos casetas, lavamanos y espejo trizado
  const ac=C3(0xd0d8d8),ce=C3(0x5a7a8a),lo=C3(0xe4e4e0);orPlano("pybal",10,0.3,A1,4.08,y1+0.008,true,C3(0xc4ccd0));orCara("cer","s",0.305,10,A1,y1,2.2,ac);orCara("cer","w",A1-0.005,0.3,4.08,y1,2.2,ac);
  for(let i=0;i<3;i++){const a=12.9+i*1.28;orBC("lac",a,0.31,a+0.04,1.85,y1+0.12,2.1,ce);LT("porc",a+0.68,y1,0.82,[[0,0],[0.14,0],[0.12,0.2],[0.2,0.38],[0.17,0.4],[0.12,0.3],[0,0.28]],lo,{seg:16});orB("porc",a+0.48,0.32,a+0.88,0.54,y1+0.4,y1+0.78,lo);orCol(a+0.48,0.32,a+0.88,1.02,y1,y1+0.45);}
  orEn(14.2,1.87,0.9,0,()=>orB("lac",0,0,0.7,0.03,y1+0.12,y1+1.95,ce));orEn(15.6,2.0,0.2,0,()=>orB("lac",0,0,0.7,1.6,y1+0.012,y1+0.04,ce));
  orBC("lac",10.6,3.6,12.6,4.07,y1+0.78,y1+0.86,C3(0xd8d8d4));for(const a of [11.1,12.1]){LT("porc",a,y1+0.86,3.82,[[0,0.01],[0.16,0.02],[0.19,0.09],[0.17,0.09],[0.14,0.03],[0,0.03]],lo,{seg:18});aseg("cromo",[a,y1+0.86,4.0],[a,y1+1.05,3.95],0.03,C.metal);}orCara("glass","n",4.07,10.6,11.9,y1+1.1,y1+1.9,C3(0x8a9a9e));
  yield;
  // módulos de atención: mesón blanco con frente azul, mampara de aluminio y cenefa azul arriba
  const Mo=6,m0=9.2,mp=3,me=C3(0xd4d2cc);for(let i=0;i<Mo;i++){const b=m0+i*mp,ro=i===1||i===4;orBC("lac",12.35,b,13.0,b+mp,y1,y1+1.08,C.blanco);orB("lac",12.33,b+0.35,12.35,b+mp-0.35,y1+0.12,y1+0.98,i%2?C.azul:C3(0x2c5a94));orB("marmol",12.2,b,13.05,b+mp,y1+1.08,y1+1.12,me);
    for(const q of [0,mp/2])orB("met",12.6,b+q-0.025,12.66,b+q+0.025,y1+1.12,2.75,C.metal);
    for(const q of [0,1]){const t0=b+q*mp/2+0.03,t1=t0+mp/2-0.06;for(const y of [2.0,2.7])orB("met",12.6,t0,12.66,t1,y,y+0.05,C.metal);if(!(ro&&q===0))orCara("glass","w",12.63,t0,t1,y1+1.32,2.0,C.vidrio);if(!(ro&&q===1))orCara("glass","w",12.63,t0,t1,2.05,2.7,C.vidrio);}
    orCol(12.58,b,12.68,b+mp,y1+1.12,2.75);orEn(12.7,b+0.9,-Math.PI/2,0,()=>smPantalla(0,-0.0,y1+1.12,R()<0.4));smSilla(14+R()*0.3,b+0.8+R()*0.6,1.4+R()*0.5,y1,R()<0.4);}
  orB("met",12.6,27.175,12.66,27.225,y1+1.12,2.75,C.metal);orBC("pint",12.55,8,12.7,m0-0.03,y1,yc,C.azul);orBC("pint",12.55,m0-0.03,12.7,31.4,2.75,yc,C.azul);orBC("pint",12.55,31.4,12.7,34,2.75,yc,C.blanco);
  for(let i=0;i<Mo;i++)orB("lac",12.5,m0+i*mp+0.9,12.55,m0+i*mp+2.1,2.9,3.3,i===3?C.oscuro:C.celeste);
  // mesón de informaciones, sin mampara; detrás se pasa al sector de los funcionarios
  orBC("lac",12.0,28.2,12.8,31.4,y1,y1+1.05,C.blanco);orB("lac",11.98,28.9,12.0,30.1,y1+0.15,y1+0.95,C.azul);orB("marmol",11.94,28.15,12.86,31.45,y1+1.05,y1+1.09,C3(0xe0deda));smPantalla(12.25,30.4,y1+1.09,true);orCara("cer","s",8.02,12.7,A1,y1,yc,C3(0xc2a878));
  yield;
  // espacio de funcionarios
  for(const b of [10.2,14,21.5,25.5])smEscritorio(16.15,b,Math.PI/2,y1,R);for(const b of [12.95,23.6])smArchivador(16.75,b,Math.PI/2,y1,R);orPapeles(13.2,9,15.2,31,y1,46,R);smCaja(14.2,30,0.5,y1,R,true);smCaja(15.2,28.7,1.2,y1,R,false);
  // espera: sillas negras de espaldas al ventanal; unas quedaron contra un paño roto
  for(const [a,b,g,n,c] of [[2.1,12.2,-1.571,4,0],[2.1,14.75,-1.5,4,0],[2.3,19.4,-1.9,3,1],[2.1,21.6,-1.571,4,0],[3.9,12,-1.6,4,0],[4.1,16.6,-0.7,3,1],[3.9,20.6,-1.571,4,0],[0.75,17.8,-1.5,3,1]])smSillas(a,b,g,n,y1,!!c);
  // escritorios de consulta junto al ventanal
  for(const b of [23,25.4])smEscritorio(3.1,b,Math.PI/2,y1,R,true);smSilla(4.4,23.6,1.4,y1);smSilla(4.4,26.6,2.4,y1,true);smSilla(1.5,24,-1.4,y1);
  // filas: postes cromados, unos en pie y otros en el suelo
  for(const b of [12.5,14.5,16.5,20.5,22.5]){smPoste(10.2,b,y1);if(b!==16.5)smPoste(11.2,b,y1);}aseg("fab",[10.2,y1+0.9,12.5],[10.2,y1+0.9,14.5],0.035,C.azul);aseg("fab",[11.2,y1+0.9,20.5],[11.2,y1+0.9,22.5],0.035,C.azul);smPoste(9.3,18.6,y1,true,0.8);smPoste(7.2,21.8,y1,true,2.2);smPoste(8.1,12.2,y1,true,4);
  yield;
  // tótem de números caído, pantallas, macetero, basurero y la baranda doble de la entrada
  orEn(7.4,32.6,0.5,y1,()=>{orB("plas",0,0,1.25,0.4,y1,y1+0.28,C.celeste);orB("plas",0.75,0.06,1.15,0.34,y1+0.28,y1+0.29,C.negro);orB("met",-0.06,-0.04,0,0.44,y1,y1+0.4,C.oscuro);orCol(-0.06,-0.04,1.25,0.44,y1,y1+0.3);});
  for(const b of [18.6,24.9]){orB("met",5.6,b+0.3,5.85,b+0.36,2.85,2.9,C.oscuro);orB("plas",5.85,b-0.05,5.91,b+0.75,2.45,2.95,C.negro);}for(const b of [12.5,31.4])orB("lac",5.6,b,5.615,b+0.3,1.2,2.1,C.celeste);
  LT("lac",4.9,y1,30.6,[[0,0],[0.2,0],[0.28,0.45],[0.25,0.45],[0.24,0.4],[0,0.4]],C3(0x6a6258),{seg:16});for(let i=0;i<3;i++)aseg("wood",[4.85+i*0.06,y1+0.4,30.55+i*0.05],[4.8+i*0.12,y1+1.9+i*0.25,30.5+i*0.08],0.05,C3(0x9a8458));orCol(4.65,30.35,5.15,30.85,y1,y1+0.45);
  acylL("met",6.3,y1,34.4,0.17,0.6,14,C.metal,true);orCol(6.15,34.25,6.45,34.55,y1,y1+0.6);
  for(const a of [8.05,9.35]){for(const b of [38.3,36.9])aseg("cromo",[a,y1,b],[a,y1+0.95,b],0.06,C.metal);for(const h of [0.95,0.5])aseg("cromo",[a,y1+h,38.3],[a,y1+h,36.9],h>0.6?0.06:0.04,C.metal);orCol(a-0.04,36.88,a+0.04,38.32,y1,y1+0.98);}
  orPapeles(5.8,9,11.6,38,y1,70,R);orPapeles(0.5,9,5,28,y1,30,R);
  for(const b of [5.2,12,21.5])for(let i=0;i<9;i++){const a=0.4+R(),q=b+R()*2.4,r=R()*0.14;orEn(a,q,R()*3,0,()=>lq("glass",[0,y1+0.014,0.12+r],[0.1+r,y1+0.014,0.08],[0.12,y1+0.014,0],[0.02,y1+0.014,0],C.vidrio));}
  yield;
  // escala blanca en dos tramos, ascensor detenido al lado
  const [h0,k0,h1,k1]=HUECO,yd=2.4,bl=C3(0xd4d2cc);orTramo(2.85,32.66,4.35,k1,"n",y1,yd,13,bl,[2.9,4.3]);orBC("conc",h0,k0,4.35,32.66,yd-0.22,yd,bl);orTramo(h0,32.66,2.65,k1,"s",yd,y2,13,bl,[2.6]);orBaranda(h0,k0+0.04,4.3,k0+0.04,yd);orBaranda(4.3,k0+0.08,4.3,32.6,yd);
  orBaranda(h1,k0,h1,k1,y2);orBaranda(h0,k0-0.04,h1,k0-0.04,y2);
  for(const [y,t] of [[y1,4.25],[y2,7.75]]){orBC("stuc",1.12,28.5,3.4,30.95,y,t,C.blanco);for(const [b0,b1] of [[29.05,29.72],[29.76,30.4]])orB("cromo",3.4,b0,3.43,b1,y+0.02,y+2.1,C3(0xa8acae));orB("met",3.4,28.98,3.44,30.47,y+2.1,y+2.2,C.metalO);orB("dark",3.4,30.6,3.42,30.7,y+1,y+1.2,C.negro);}
  // tercer piso: la escala sigue, pero el descanso se vino abajo
  orTramo(2.85,33.5,4.35,k1,"n",y2,6.4,10,bl,[4.3]);orB("conc",h0,k0,4.35,33.5,6.2,6.4,bl);orEscombro(3.2,33.2,1.2,1.1,6.4,1.2,30,R);orCol(h0,k0,4.35,34.2,6.2,7.75);for(let i=0;i<4;i++)aseg("conc",[1.5+i*0.7,7.7,31.5+R()*0.6],[1.7+i*0.6,6.5+R()*0.4,33+R()*0.8],0.16,C.hormO);
  yield;
  // segundo piso, mitad sur: oficina común (no hay fotos) con un pasillo y tres salas vidriadas al oriente
  const E1=W-1.12;orMuro("glass","w",10.4,14.6,34.6,y2,ye-0.4,[[18.6,19.6,y2,y2+2.2],[24.4,25.4,y2,y2+2.2],[29.6,30.6,y2,y2+2.2]],C.vidrio,0.05);orB("pint",10.36,14.6,10.5,34.6,ye-0.4,ye,C.blanco);
  for(const b of [14.6,16.6,18.54,19.6,22,24.34,25.4,27.5,29.54,30.6,32.6,34.54])orB("met",10.36,b,10.5,b+0.06,y2,ye-0.4,C.metal);for(const b of [21,27.4])orBC("pint",10.5,b,E1,b+0.1,y2,ye,C.blanco);orMuro("pint","s",34.7,10.4,E1,y2,ye,[],C.blanco,0.1);
  for(const [a,b,g] of [[3.4,16.6,0],[5.4,16.7,0.06],[3.4,20.2,0],[5.6,20.4,-0.2],[3.3,24,0],[5.3,24,0.04],[7.6,24.2,0.5]])smEscritorio(a,b,g,y2,R);for(const [a,b,g,c] of [[4,15.7,0.4,0],[6.2,15.8,0.6,0],[4.2,19.1,-0.3,0],[7.9,18.6,3,1],[4,23,0.2,0],[8,27,2,1]])smSilla(a,b,g,y2,!!c);
  smEscritorio(13.4,17.6,Math.PI/2,y2,R);smSilla(14.2,18,1.4,y2);smEscritorio(12.4,24.2,0.1,y2,R);smSilla(13,23.2,0.3,y2);for(let i=0;i<3;i++){smArchivador(15.95,15.4+i*0.5,Math.PI/2,y2,R);if(i<2)smArchivador(15.95,25.6+i*0.5,Math.PI/2,y2,R);}
  // sala de reuniones: mesa larga corrida, pizarra
  orEn(12,30.9,0.18,y2,()=>{orB("wood",0,0,2.9,1.1,y2+0.71,y2+0.75,C3(0x7a5a3c));for(const x of [0.3,2.4])orB("met",x,0.35,x+0.2,0.75,y2,y2+0.71,C.oscuro);orCol(0,0,2.9,1.1,y2,y2+0.75);});smSilla(12.6,29.9,0.1,y2);smSilla(13.6,33.6,3,y2,true);orB("lac",12,34.56,14.2,34.6,y2+0.95,y2+2.05,C3(0xe8e8e4));
  for(const a of [2.6,5.2,7.8,11.6,14])for(let b=16;b<34;b+=3.4){if(a<5&&b>27||Math.abs(b-21)<0.4||Math.abs(b-27.4)<0.4)continue;orB("lac",a,b,a+1.2,b+0.3,ye-0.02,ye+0.005,C3(0xb8bcbc));}smLuz(9.6,29,30.4,ye,true);orPapeles(2,15.5,10,30,y2,60,R);orPapeles(10.8,16,15.6,33.5,y2,36,R);
  yield;
  // mitad norte del segundo piso: el tercero cayó encima; el paso queda cerrado
  orBC("conc",1.12,10.5,E1,10.8,y2,7.75,C.hormO);orCol(1.12,10.8,E1,12.6,y2,7.75);
  for(const [a,ra] of [[3.2,1.9],[7.6,2.6],[12.2,2.6],[14.9,0.95]])orEscombro(a,12.5,ra,1.5,y2,2.6,34,R);
  for(let i=0;i<5;i++){const a=1.4+i*2.7+R()*0.6,u=y2+0.3+R()*0.8,v=y2+0.5+R()*0.8;lq("conc",[a,7.72,11],[a+2.4,7.72,11.2],[a+2.1,v,14],[a+0.1,u,13.8],C3(0xa8a298));lq("conc",[a,7.6,10.95],[a+2.4,7.6,11.15],[a+2.1,v-0.16,13.9],[a+0.1,u-0.16,13.7],C3(0x7e7a72));}
  for(let i=0;i<12;i++)aseg("met",[1.6+i*1.15,7.7,12.2+R()],[1.5+i*1.15+R()*0.5,6+R(),13+R()*0.8],0.024,C3(0x6a4632));
}

/* Metrorunners · js/mundo/maipu-biblioteca-interior.js — por dentro la biblioteca de Alberto Llona (maipu-biblioteca.js): la sala de lectura calcada
   de las fotos (alfombra morada, cielo de planchas, estantes grises, mesones blancos, mesa amarilla, sofá curvo), la sala infantil con su mural y el
   auditorio derrumbado. Saqueada: estantes casi vacíos y libros por el suelo. Muebles propios de este edificio. Script clásico. */
"use strict";
// un libro parado o acostado
function bbLibro(x,y,z,w,h,d,R){orB("papel",x+0.002,z+0.004,x+w-0.002,z+d-0.004,y,y+h-0.004,C3(0xd9d3c0),24);const c=BBC.libros[Math.floor(R()*10)%10];h>0.1?lq("lomo",[x,y,z+d],[x+w,y,z+d],[x+w,y+h,z+d],[x,y+h,z+d],c,null,[(w*9973|0)%8/8+0.004,0,(w*9973|0)%8/8+0.121,1]):orB("lac",x,z+d-0.004,x+w,z+d,y,y+h,c,8);orB("lac",x,z,x+0.003,z+d,y,y+h,c,9);orB("lac",x+w-0.003,z,x+w,z+d,y,y+h,c,10);}
// estante gris de n cuerpos de 0,9 m y cinco repisas, contra la pared (frente hacia +z); lleno = parte de los libros que queda
function bbEstante(a,b,g,n,y,R,lleno){orEn(a,b,g,y,()=>{const c=BBC.estante,o=BBC.estanteO,H=1.95;orB("lac",0,0,n*0.9,0.015,y,y+H,o);
  for(let i=0;i<=n;i++)orB("lac",Math.max(0,i*0.9-0.0125),0.015,Math.min(n*0.9,i*0.9+0.0125),0.3,y,y+H,c);
  for(let i=0;i<n;i++){for(const h of [0.08,0.45,0.83,1.2,1.57,H-0.025])orB("lac",i*0.9+0.0125,0.015,i*0.9+0.8875,0.3,y+h,y+h+0.025,c);
    for(const h of [0.105,0.475,0.855,1.225,1.595])if(R()<lleno){let x=i*0.9+0.03+R()*0.3;const e=Math.min(i*0.9+0.86,x+0.12+R()*0.5);while(x<e){const w=0.022+R()*0.035;bbLibro(x,y+h,0.05+R()*0.03,w,0.2+R()*0.09,0.2,R);x+=w+0.002;}}
    if(R()<0.25)orEn(i*0.9+0.3,0.1,-0.2+R()*0.3,0,()=>bbLibro(0,y+H,0,0.2,0.03,0.15,R));}
  orCol(0,0,n*0.9,0.3,y,y+H);});}
// cuerpo botado de cara al suelo, con los libros alrededor
function bbEstanteCaido(a,b,g,n,y,R){orEn(a,b,g,y,()=>{const c=BBC.estante,o=BBC.estanteO,H=1.95;orB("lac",0,0,n*0.9,H,y+0.285,y+0.3,o);for(let i=0;i<=n;i++)orB("lac",Math.max(0,i*0.9-0.0125),0,Math.min(n*0.9,i*0.9+0.0125),H,y+0.01,y+0.285,c);for(const z of [0,H-0.025])orB("lac",0.0125,z,n*0.9-0.0125,z+0.025,y+0.01,y+0.285,c);orCol(0,0,n*0.9,H,y,y+0.3);});}
function bbTirados(a0,b0,a1,b1,y,n,R){for(let i=0;i<n;i++)orEn(a0+R()*(a1-a0),b0+R()*(b1-b0),R()*6.28,0,()=>{const w=0.15+R()*0.06,d=0.21+R()*0.07,t=0.015+R()*0.03;if(R()<0.3){for(const s of [-1,1])lq("papel",[0,y+0.012,d],[s*w,y+0.035,d],[s*w,y+0.035,0],[0,y+0.012,0],C3(0xd9d3c0));}
  else{orB("papel",0.003,0.003,w-0.003,d-0.003,y+0.004,y+0.004+t,C3(0xd0cab6),12);orB("lac",0,0,w,d,y+0.004+t,y+0.008+t,BBC.libros[Math.floor(R()*10)%10],8);}});}
function bbSilla(a,b,g,y,caida){orEn(a,b,g,y,()=>{const c=BBC.silla,m=TSC.metal;
  if(caida){RB("plas",-0.22,0.02,0.02,0.22,0.44,0.07,0.02,c);RB("plas",-0.21,0.03,-0.42,0.21,0.08,0.03,0.02,c);for(const [x,h] of [[-0.18,0.06],[0.18,0.06],[-0.2,0.42],[0.2,0.42]])aseg("cromo",[x,y+h,0.06],[x*1.15,y+h,0.5],0.022,m);orCol(-0.22,-0.4,0.22,0.5,y,y+0.44);return;}
  RB("plas",-0.22,0.43,-0.2,0.22,0.46,0.22,0.015,c);RB("plas",-0.21,0.5,-0.27,0.21,0.84,-0.235,0.015,c,{rx:-0.12});for(const x of [-1,1]){aseg("cromo",[x*0.17,y+0.43,0.12],[x*0.22,y,0.24],0.022,m);aseg("cromo",[x*0.17,y+0.43,-0.12],[x*0.22,y,-0.27],0.022,m);aseg("cromo",[x*0.15,y+0.43,-0.18],[x*0.15,y+0.55,-0.25],0.02,m);}orCol(-0.22,-0.28,0.22,0.24,y,y+0.84);});}
// mesa ovalada de cubierta de color
function bbMesa(a,b,g,y,ra,rb,h,col){orEn(a,b,g,y,()=>{LT("lac",0,h-0.035,0,[[0,0],[1,0],[1,0],[1,0.035],[1,0.035],[0,0.035]],col,{seg:32,s:[ra,1,rb]});for(const x of [-1,1])for(const z of [-1,1])aseg("met",[x*ra*0.62,y,z*rb*0.62],[x*ra*0.55,y+h-0.035,z*rb*0.55],0.045,TSC.grisO);orCol(-ra*0.8,-rb*0.8,ra*0.8,rb*0.8,y,y+h);});}
// cuerpo curvo entre dos radios (sofá)
function bbCurvo(k,r0,r1,t0,t1,y0,y1,col,N){const P=(r,t,y)=>[Math.cos(t)*r,y,Math.sin(t)*r];for(let i=0;i<N;i++){const t=t0+(t1-t0)*i/N,u=t0+(t1-t0)*(i+1)/N;lq(k,P(r0,t,y1),P(r0,u,y1),P(r1,u,y1),P(r1,t,y1),col);lq(k,P(r1,t,y0),P(r1,u,y0),P(r1,u,y1),P(r1,t,y1),col);lq(k,P(r0,u,y0),P(r0,t,y0),P(r0,t,y1),P(r0,u,y1),col);}
  for(const t of [t0,t1])lq(k,P(r0,t,y0),P(r1,t,y0),P(r1,t,y1),P(r0,t,y1),col);}
function bbSofa(a,b,g,y){orEn(a,b,g,y,()=>{const t0=0.5,t1=1.9;bbCurvo("cuero",2,2.62,t0,t1,y+0.05,y+0.42,BBC.azul,12);bbCurvo("cuero",2.45,2.66,t0,t1,y+0.43,y+0.78,BBC.lima,12);for(let i=0;i<6;i++){const t=t0+(t1-t0)*(i+0.5)/6,x=Math.cos(t)*2.33,z=Math.sin(t)*2.33;orCol(x-0.3,z-0.3,x+0.3,z+0.3,y,y+0.45);}});}
function bbEspejo(a,y,b){LT("cromo",a,y,b,[[0.02,0.19],[0.12,0.15],[0.19,0.05],[0.2,0],[0.19,-0.05],[0.12,-0.15],[0.02,-0.19]],C3(0xd0d4d6),{seg:14});aseg("met",[a,y+0.18,b],[a,y+0.42,b],0.02,TSC.grisO);}
/* ---- el interior ---- */
function* bbDentro(){const C=TSC,{W,L,Y:y,techo:T,LECT:A1,HALL:A2}=BB,R=aRand(11),g=0.35,yc=2.95;
  orCol(0,0,W,L,0,y);orPlano("alfombra",g,g,A1,L-g,y+0.003,true,BBC.alfombra);orPlano("cer",A1,g,A2,L-g,y+0.003,true,C3(0xa59c88));orPlano("conc",A2,g,W-g,L-g,y+0.003,true,C.gris);
  // tabiques: puerta de fierro y vidrio entre las dos salas; el del auditorio está reventado
  const P=[10.6,12.4];orMuro("pint","e",A1+0.06,g,L-g,y,4.3,[[...P,y,2.35]],C.blanco,0.12);
  orMuro("pint","e",A2+0.06,g,L-g,y,4.3,[[4.6,7.6,y,2.9],[4,5.2,2.9,3.6],[7,8.1,y,1.6]],C.blanco,0.12);orCol(A2-0.06,4.4,A2+0.06,8.1,y,3);
  for(const b of [P[0],P[1]-0.05])orB("met",A1-0.07,b,A1+0.07,b+0.05,y,2.35,C3(0x5a4e3a));orB("met",A1-0.07,P[0]+0.05,A1+0.07,P[1]-0.05,2.28,2.35,C3(0x5a4e3a));
  for(const [b,q] of [[P[0]+0.06,-0.25],[P[1]-0.06,0.2]])orEn(A1+0.1,b,q,0,()=>{const c=C3(0x5a4e3a);orB("glass",0.06,0.015,0.78,0.02,y+0.3,2.2,C.vidrio);for(const x of [0,0.78])orB("met",x,0,x+0.06,0.035,y+0.01,2.26,c);for(const h of [y+0.01,2.2])orB("met",0.06,0,0.78,0.035,h,h+(h>1?0.06:0.28),c);orCol(0,0,0.84,0.035,y,2.26);});
  yield;
  // cielo de planchas de 1,2 x 0,6 con perfiles; faltan varias, y seis equipos de luz (uno vivo)
  const nx=13,nz=11,px=(A1-0.06-g)/nx,pz=(L-2*g)/nz,luz=[[2,2],[2,8],[6,2],[6,8],[10,2],[10,8]],cae=[];
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=g+i*px,b=g+j*pz,l=luz.findIndex(q=>q[0]===i&&q[1]===j);if(l>=0){orPlano(l===3?"lamp":"lac",a+0.06,b+0.06,a+px-0.06,b+pz-0.06,yc-0.005,false,l===3?C3(0xe2ecee):C3(0x9aa0a0));if(l===3)alit(0xd6e4ea,a+px/2,yc-0.3,b+pz/2,0.6);continue;}
    const d=Math.hypot(i-9,j-4);if(d<1.6||R()<0.06){cae.push([a,b]);continue;}orPlano("pint",a,b,a+px,b+pz,yc,false,cmul(C3(0x8d8a88),0.9+R()*0.14));}
  for(let i=0;i<=nx;i++)orB("met",g+i*px-0.012,g,g+i*px+0.012,L-g,yc-0.012,yc+0.02,C.grisO);for(let j=0;j<=nz;j++)orB("met",g,g+j*pz-0.012,A1-0.06,g+j*pz+0.012,yc-0.012,yc+0.02,C.grisO);
  orCol(g,g,A1-0.06,L-g,yc,yc+0.1);for(const [a,b] of cae){if(R()<0.6)aseg("goma",[a+0.5,4.1,b+0.3],[a+0.4+R()*0.4,2.2+R()*0.5,b+0.3],0.018,C.negro);orEn(a+R(),b+R()*0.5,R()*3,0,()=>lq("pint",[0,y+0.015,0.6],[0.9,y+0.02,0.6],[0.9,y+0.06+R()*0.1,0],[0,y+0.02,0],C3(0x8d8a88)));}
  yield;
  // sala de lectura: estantes contra el norte, el tabique y entre las ventanas
  bbEstante(0.95,g+0.01,0,3,y,R,0.3);bbEstante(3.75,g+0.01,0,4,y,R,0.22);bbEstante(11.3,g+0.01,0,4,y,R,0.35);
  bbEstante(A1-0.08,1,Math.PI/2,5,y,R,0.25);bbEstante(A1-0.08,6,Math.PI/2,4,y,R,0.4);
  bbEstante(g+0.01,9.3,-Math.PI/2,5,y,R,0.3);bbEstante(7.1+0.9*2,L-g-0.01,Math.PI,2,y,R,0.2);
  yield;
  bbEstanteCaido(11.4,8.2,0.35,3,y,R);bbTirados(10.6,7.4,14.6,10.4,y,40,R);bbTirados(1,1,15,12.8,y,90,R);orPapeles(1,1,15.4,13,y,34,R);
  // mesones blancos con el exhibidor, el mueble bajo y el espejo
  for(const a of [5.2,8.2])orEn(a,3.4,0,y,()=>{orB("lac",0,0,1.9,0.6,y+1.06,y+1.1,BBC.estante);orB("lac",0,0.5,1.9,0.53,y,y+1.06,C.blanco);for(const x of [0,1.86])orB("lac",x,0,x+0.04,0.5,y,y+1.06,BBC.estante);orB("lac",0.04,0.02,1.86,0.5,y+0.5,y+0.53,BBC.estante);orB("met",0.15,0.53,1.75,0.56,y+0.5,y+0.52,C.grisO);
    for(let i=0;i<5;i++)if(R()<0.5){const x=0.2+i*0.32;lq("lac",[x,y+0.52,0.56],[x+0.24,y+0.52,0.56],[x+0.24,y+0.86,0.535],[x,y+0.86,0.535],BBC.libros[Math.floor(R()*10)%10]);}orCol(0,0,1.9,0.6,y,y+1.1);});
  orEn(7.2,3.5,0.1,y,()=>{orB("lac",0,0,0.85,0.5,y+0.05,y+0.78,C.blanco,16);orB("lac",0.02,0.02,0.83,0.48,y+0.4,y+0.42,BBC.estante);orEn(0.02,0.5,1.3,0,()=>orB("lac",0,0,0.8,0.02,y+0.07,y+0.76,C.blanco));orCol(0,0,0.85,0.5,y,y+0.78);});
  bbEspejo(15.3,2.5,10.1);bbEspejo(1,2.5,8.9);
  // mesas, sillas, puf y el sofá curvo azul y verde
  bbMesa(5.6,7.2,0.2,y,0.95,0.7,0.72,BBC.amarillo);bbMesa(11.9,5.4,-0.1,y,1.05,0.62,0.72,C.blanco);bbMesa(4.2,11.9,0.1,y,0.8,0.55,0.72,C.blanco);
  for(const [a,b,q,c] of [[4.3,6.5,1.4,0],[6.5,8.7,2.8,0],[7.3,6.3,4,1],[11.4,4.3,0.2,0],[12.6,6.6,3.3,0],[13.7,4.7,1,1],[5.6,11.6,-1.6,0],[2.6,12.3,0.6,1]])bbSilla(a,b,q,y,c);
  LT("cuero",8.6,y,5.4,[[0.2,0],[0.36,0.08],[0.42,0.22],[0.37,0.38],[0.2,0.46],[0,0.47]],C3(0x3a3d40),{seg:18});orCol(8.25,5.05,8.95,5.75,y,y+0.45);
  bbSofa(2.3,2.7,0.1,y);
  yield;
  // sala infantil: mural sin letras, mesas bajas de colores, cojines, cajones de cuentos, diario mural
  const M=A2-0.066,U=(b0,b1,y0,y1,c)=>orCara("pint","w",M,b0,b1,y0,y1,C3(c));U(0.4,4.4,1,2.7,0x3f7f95);U(0.4,4.4,0.6,1,0x3d7a4a);U(8.3,L-g,1,2.7,0x3f7f95);U(8.3,L-g,0.6,1,0x3d7a4a);
  const disco=(b,yy,r,c,s)=>{for(let i=0;i<10;i++){const p=i/10*6.283,q=(i+0.5)/10*6.283,e=(i+1)/10*6.283,D=t=>[M-(s||0.004),yy+Math.sin(t)*r,b+Math.cos(t)*r];lq("pint",[M-(s||0.004),yy,b],D(p),D(q),D(e),C3(c));}};
  disco(1.4,2.2,0.32,0xd9a72a);disco(3.2,1.9,0.42,0x4d8f4f);disco(3.6,1.7,0.34,0x5fa05a,0.006);orCara("pint","w",M-0.003,3.15,3.3,0.9,1.6,C3(0x6a4a30));disco(9.4,2,0.4,0xb9503a);disco(11,1.75,0.46,0x4d8f4f);orCara("pint","w",M-0.003,10.93,11.07,0.9,1.4,C3(0x6a4a30));disco(12.6,2.3,0.22,0xdedbd2);disco(12.9,2.25,0.26,0xdedbd2,0.006);
  for(const [a,b,c] of [[20,5.4,0xb9503a],[23.4,4.2,0x3d7a86],[22.6,9,0xc79a34]]){bbMesa(a,b,0,y,0.6,0.6,0.5,C3(c));for(let i=0;i<3;i++){const t=i*2.1+a,q=a+Math.cos(t)*0.95,z=b+Math.sin(t)*0.95;if(i===1)orEn(q,z,t,0,()=>{RB("plas",-0.16,y+0.02,0,0.16,y+0.32,0.3,0.03,C3(c));});else{acylL("plas",q,y,z,0.16,0.3,12,cmul(C3(c),0.85),true);orCol(q-0.14,z-0.14,q+0.14,z+0.14,y,y+0.3);}}}
  for(const [a,b,q,c] of [[25.2,3.4,0.3,0x8a4a6a],[24.4,10.8,1,0x3d7a4a],[25.6,11.4,0.2,0xb9503a]])orEn(a,b,q,y,()=>RB("fab",0,0.01,0,0.6,0.16,0.6,0.07,C3(c)));
  for(const a of [17,18.3])orEn(a,g+0.02,0,y,()=>{for(const x of [0,1.16])orB("wood",x,0,x+0.04,0.45,y,y+0.8,C.madera);orB("wood",0.04,0,1.16,0.02,y,y+0.8,C.maderaO);for(const h of [0.05,0.42])orB("wood",0.04,0.02,1.16,0.43,y+h,y+h+0.025,C.madera);for(let i=0;i<3;i++)if(R()<0.6)bbLibro(0.15+i*0.3,y+0.445,0.1,0.03+R()*0.03,0.26,0.22,R);orCol(0,0,1.2,0.45,y,y+0.8);});
  orB("wood",20.4,g,23.2,g+0.03,1.3,2.5,C.maderaO);orB("fab",20.46,g+0.03,23.14,g+0.034,1.36,2.44,C3(0x4a6a4a));for(let i=0;i<9;i++){const a=20.6+R()*2.2,h=1.45+R()*0.7;orCara("papel","s",g+0.037+i*0.001,a,a+0.21,h,h+0.28,C3([0xe6e3da,0xd9c27a,0xa9c4cc][i%3]));}
  orEn(20.8,L-1.2,0.05,y,()=>{orB("lac",0,0,1.7,0.6,y+0.72,y+0.75,BBC.estante);orB("lac",0.02,0.02,1.68,0.04,y+0.1,y+0.72,C.blanco);for(const x of [0,1.67])orB("lac",x,0,x+0.03,0.6,y,y+0.72,BBC.estante);orCol(0,0,1.7,0.6,y,y+0.75);});bbSilla(24,L-1,2.4,y,true);
  bbTirados(16.8,1.4,26.6,12.6,y,46,R);orPapeles(16.8,1.4,26.6,12.8,y,30,R);for(const a of [19.6,24.4])tsCercha(a,T);tsTubo(21,6.4,3.6,true);tsTubo(23.4,9.4,3.6);tsTubo(18.4,9.4,3.6);
  yield;
  // auditorio: el techo y las cerchas en el suelo, la primera fila de butacas asomando; sin paso
  orEscombro(33.6,7.6,5,4.6,y,3,130,R,[0xa09a8c,0x8a8478,0xb4ac9c]);orEscombro(28.6,6.2,1.1,1.8,y,1.7,44,R);orCol(A2+0.06,g,28.4,L-g,y,2.6);tsCercha(28.6,T);
  for(let i=0;i<14;i++)orEn(28.6+R()*9,2.6+R()*8.6,R()*3,0,()=>lq("zinc",[0,0.9+R(),0],[0.8,1+R(),0],[0.8,1.8+R()*1.2,1.5],[0,1.7+R(),1.5],cmul(i%2?C3(0x9a4438):C.zincO,0.65+R()*0.4)));
  for(const [p,q] of [[[30,0.5,3],[33,3.6,9]],[[35,3.4,4],[36.6,0.6,11]],[[31,2.8,11],[37,1.4,9.6]]])aseg("met",p,q,0.09,C.grisO);
  for(let i=0;i<4;i++)orEn(27.75,9.4+i*0.62,-Math.PI/2,y,()=>{RB("fab",-0.25,0.4,0,0.25,0.5,0.45,0.04,C3(0x6a2a2c));RB("fab",-0.25,0.5,-0.1,0.25,1,0.02,0.04,C3(0x6a2a2c));orB("met",-0.28,0,-0.25,0.4,y,y+0.62,C.negro);});
}

/* Metrorunners · js/mundo/maipu-biblioteca.js — la biblioteca de Alberto Llona (silueta 0 de la Plaza de Maipú real), hecha a mano.
   Fuentes (dic. 2026): fotos públicas de la sala de lectura y del patio (Wikimedia Commons), y satélite.
   Galpón blanco gemelo al de la oficina de pagos: al patio, arcos con ventana de fierro y puertas de tabla; techo de zinc con un paño rojo al oriente.
   De la sala de lectura hay fotos; la sala infantil sale de lo que se ve por su puerta; del resto no hay nada y quedó derrumbado.
   Marco propio, girado 4,6°: a = al oriente (0 a 40,6), b = al sur (0 a 14,2). Interior: maipu-biblioteca-interior.js. Script clásico. */
"use strict";
const BB={X:184.92,Z:-176.99,ANG:0.08,W:40.6,L:14.2,Y:0.2,techo:{L:14.2,ye:4.4,yc:6.8,vuelo:0.45},
  VENT:[3.6,12.4,22.8].map(a=>[a,1.8,1.1,3.35]),OSC:[36,1.8,1.1,3.35],PUERTAS:[8,18.4,31.6].map(a=>[a,1.9,0.2,3.2]),PON:[[3,2,1.1,3.4],[6.6,2.3,0.25,3.6],[10.9,3,1.05,3.75]],
  HUECO:[29.5,3,37.5,12.2],LECT:16,HALL:27.2};
const BBC={estante:C3(0xb4b2ac),estanteO:C3(0x84827c),alfombra:C3(0x585060),lima:C3(0x9aa528),azul:C3(0x1d3a5e),silla:C3(0x1e2a44),amarillo:C3(0xd8a416),libros:[0x4c1f1a,0x1c2a3a,0xa39a82,0x22332a,0x62472a,0x2c2632,0x19191b,0x92876a,0x451a1e,0x39404a].map(C3)};
function bibliotecaConstruir(){
  orEdificio({id:0,x:BB.X,z:BB.Z,ang:BB.ANG,W:BB.W,L:BB.L,alto:BB.techo.yc,kind:"ofi",fuera:bbFuera,lejos:bbLejos,dentro:bbDentro,dia:x=>x>213?0.8:0.5,
    botin:[{id:"bb-meson",rotulo:"MESÓN",a:9.6,b:1.5,y:BB.Y,tabla:"civic"},{id:"bb-ninos",rotulo:"SALA INFANTIL",a:26.1,b:1.3,y:BB.Y,tabla:"civilian"}]});
}
function bbFuera(){const C=TSC,{W,L,Y,techo:T}=BB,R=aRand(1),g=0.35;
  // al patio: ventanas de fierro, tres puertas de tabla (la del medio, abierta) y un arco tapiado
  orArcos("stuc","s",L,0,W,0,T.ye,[...BB.VENT,BB.OSC,...BB.PUERTAS],[],C.blanco,g);orCara("stuc","s",L+0.004,9,17.4,0.17,0.45,C.sucio);orCara("stuc","s",L+0.004,19.4,30.6,0.17,0.45,C.sucio);
  BB.VENT.forEach((v,i)=>{orVentana("s",L-0.16,v,4,C.vidrio,C.fierro,[0.15,0.5,0.25][i],R);orB("conc",v[0]-1,L-0.1,v[0]+1,L+0.07,v[2]-0.08,v[2],C.sucio);});
  orRelleno("dark","s",L-0.25,BB.OSC,C.negro);orCol(35.1,L-0.3,36.9,L-0.1,1.1,3.35);for(let i=0;i<5;i++){const y=1.25+i*0.42;aseg("wood",[34.95,y+R()*0.1,L+0.04],[37.05,y+R()*0.14,L+0.04],0.15,C.maderaO);}
  BB.PUERTAS.forEach((v,i)=>{orB("wood",v[0]-0.95,L-0.25,v[0]+0.95,L-0.1,2.25,2.33,C.maderaO);orRelleno("wood","s",L-0.17,v,C.madera,0,1,2.33);orCol(v[0]-0.95,L-0.25,v[0]+0.95,L-0.1,2.25,3.15);
    const hoja=()=>{orB("wood",0,0,0.93,0.05,0.22,2.24,C.madera);for(const y of [0.4,0.95,1.5])for(const x of [0.1,0.5])orB("wood",x,-0.015,x+0.33,0.065,y,y+0.45,cmul(C.madera,0.86));orCol(0,0,0.93,0.05,Y,2.24);};
    if(i!==1){orEn(v[0]-0.94,L-0.2,0,0,hoja);orEn(v[0]+0.01,L-0.2,0,0,hoja);}else{orEn(v[0]-0.92,L-0.36,-1.35,0,hoja);orEn(v[0]+0.88,L-0.36,-1.95,0,hoja);}});
  orBC("conc",17.3,L-0.36,19.5,L+0.5,0.1,Y,C.sucio);
  for(const a of [5.8,15.2,25,34])acylL("zinc",a,0.15,L+0.1,0.05,4.1,8,C.metal,false);
  // a la calle: frontón de tablas, tres arcos tapados con paneles azules (Street View, 2025)
  orArcos("stuc","w",0,g,L-g,0,T.ye,BB.PON,[],C.blanco,g);orCara("stuc","w",-0.004,0,5.4,0.15,0.5,C.sucio);orCara("stuc","w",-0.004,7.8,L,0.15,0.5,C.sucio);
  for(const v of BB.PON){orRelleno("fab","w",0.14,v,C.panel);orRelleno("dark","w",0.2,v,C.negro);orCol(0.08,v[0]-v[1]/2,0.22,v[0]+v[1]/2,v[2],v[3]);orB("conc",-0.05,v[0]-v[1]/2-0.04,0.1,v[0]+v[1]/2+0.04,v[2]-0.07,v[2],C.sucio);}
  // norte y oriente: muros ciegos con ventanas altas
  const alto=[3,11.5,20,24].map(a=>[a,a+1.6,3,3.8]);orMuro("stuc","n",0,0,W,0,T.ye,alto,C.sucio,g);for(const v of alto)bbVentanaRecta("n",0.14,...v,R);
  orMuro("stuc","e",W,g,L-g,0,T.ye,[],C.sucio,g);
  tsFronton("w",0,R,T);tsFronton("e",W,R,T);
  // techo: zinc claro al norte, gris al sur y el paño rojo del oriente
  orTecho(T,-0.4,30,[[29.5,3,30,12.2]],C.zinc,C.zincO,C.bajo);orTecho(T,30,W+0.4,[[30,3,37.5,12.2]],C3(0x9a4438),C.zincO,C.bajo);
  const [h0,k0,h1,k1]=BB.HUECO;for(let i=0;i<12;i++){const a=h0+(h1-h0-0.8)*R(),b=i%2?k0:k1,y=orAguaY(T,b),l=0.6+R()*1.1,e=i%2?1:-1;lq("zinc",[a,y,b],[a+0.75,y,b],[a+0.7,y-l*0.7,b+e*l*0.6],[a+0.1,y-l*0.8,b+e*l*0.5],cmul(i%2?C3(0x9a4438):C.zincO,0.75+R()*0.3));}
  for(const b of [-0.42,L+0.36])orB("zinc",-0.4,b,W+0.4,b+0.1,4.14,4.28,C.metal);
}
// ventana recta de fierro con palillos, de 3 por 4 vidrios
function bbVentanaRecta(s,c,t0,t1,y0,y1,R){const n=3,m=y1-y0>1.2?4:2,C=TSC,hz=s==="n"||s==="s",P=(t,y,u,z,g)=>aseg("met",orPt(s,c,t,y),orPt(s,c,u,z),g,C.fierro);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(R()>0.22)orCara("glass",s,c,t0+(t1-t0)*i/n,t0+(t1-t0)*(i+1)/n,y0+(y1-y0)*j/m,y0+(y1-y0)*(j+1)/m,C.vidrio);else vidrioCaido((t,h,d)=>orPt(s,c+d,t,h),t0+(t1-t0)*i/n,t0+(t1-t0)*(i+1)/n,y0+(y1-y0)*j/m,y0+(y1-y0)*(j+1)/m,0,{solo:true});
  for(let i=0;i<=n;i++){const t=t0+0.02+(t1-t0-0.04)*i/n;P(t,y0,t,y1,i%n?0.03:0.05);}for(let j=0;j<=m;j++){const y=y0+0.02+(y1-y0-0.04)*j/m;P(t0,y,t1,y,j%m?0.03:0.05);}
  if(hz)orCol(t0,c-0.05,t1,c+0.05,y0,y1);else orCol(c-0.05,t0,c+0.05,t1,y0,y1);}
function bbLejos(){let sd=7300;const L=BB.L;for(const v of BB.VENT)orFalso("s",L-0.2,v[0]-0.9,v[0]+0.9,v[2],v[3]-0.9,5,sd++);const p=BB.PUERTAS[1];orFalso("s",L-0.3,p[0]-0.95,p[0]+0.95,0.22,2.25,6,sd++);}

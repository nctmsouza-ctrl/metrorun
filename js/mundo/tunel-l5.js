/* Metrorunners · js/mundo/tunel-l5.js — el túnel poniente de la Línea 5, para «Último turno»: 236 m de vía con un tren varado y, al fondo, la subestación
   donde acampan Los Topos. Está lejos del mapa y a ras de suelo (CONFIG.conductor), como la arena del duelo: así los enemigos, los tiros y la física de la
   calle sirven igual. Se entra por el andén de PM-01. Lo arma igual el servidor, solo con sus choques. Los derrumbes que se despejan son cajas aparte
   (TUNEL.cajas) que cada sala pone como las tiene. Script clásico: el orden de carga de index.html importa. */
"use strict";
const CN_=CONFIG.conductor,TUNEL={on:false,ci:-1,cajas:[]};
const conX=l=>CN_.x+l,conZ=d=>CN_.z0-d,conD=s=>CN_.z0-s.z; // de (lado, d) a metros del juego y vuelta
const enTunel=(x,z)=>x>CN_.x-CN_.camara.medio-1&&x<CN_.x+CN_.camara.medio+1&&z<CN_.z0+1&&z>CN_.z0-CN_.largo-CN_.camara.largo-1;
const conDentro=s=>!s.pm&&enTunel(s.x,s.z);
function tunelArma(){
  const T=CN_,C=T.camara,k=roofKey,M=T.medio,L=T.largo,fin=L+C.largo,MURO=k(0x55585a),SUCIO=k(0x45474a),PISO=k(0x2c2d2e),RIEL=k(0x6a645c),DUR=k(0x4a4742),FIERRO=k(0x5a3a28),GRIS=k(0x6a6e72);
  const caja=(l,y,d,w,h,f,key,techo)=>stack(conX(l),y,conZ(d),w,h,f,key,techo||key); // se ve y choca
  const ve=(l,y,d,w,h,f,key)=>flat(conX(l),y,conZ(d),w,h,f,key);                       // solo se ve
  TUNEL.on=true;
  addBox(T.x,-1,conZ(fin/2),2*C.medio+4,1,fin+4,"f");
  topq(T.x,0,conZ(L/2),2*M,L,PISO);topq(T.x,0,conZ(L+C.largo/2),2*C.medio,C.largo,PISO);
  // muros, techo y cierres
  for(const s of [-1,1]){
    caja(s*(M+0.3),0,L/2,0.6,T.alto,L,MURO);caja(s*(C.medio+0.3),0,L+C.largo/2,0.6,C.alto,C.largo,MURO);
    caja(s*(M+C.medio)/2,0,L+0.3,C.medio-M,C.alto,0.6,SUCIO);
    ve(s*(M-0.12),0,L/2,0.24,0.9,L,SUCIO);for(const y of [2.6,2.85,3.1])ve(s*(M-0.1),y,L/2,0.08,0.07,L,k(0x1c1d1e)); // zócalo y cables
  }
  caja(0,T.alto,L/2,2*M+1.2,0.6,L,SUCIO);caja(0,C.alto,L+C.largo/2,2*C.medio+1.2,0.6,C.largo,SUCIO);
  ve(0,T.alto,L+0.3,2*M,C.alto-T.alto,0.6,SUCIO);
  caja(0,0,-0.3,2*M+1.2,T.alto,0.6,SUCIO);caja(0,0,fin+0.3,2*C.medio+1.2,C.alto,0.6,SUCIO);
  ve(3.4,0,0.06,1.8,2.5,0.12,k(0x6a5a2c));ve(3.4,2.55,0.1,2.1,0.12,0.16,"e|"+hx(0x9dffc9));lightAt(0x9fe0c0,conX(3.4),2.4,conZ(2),0.7); // la puerta de vuelta al andén
  for(let d=6;d<L;d+=12){for(const s of [-1,1])ve(s*(M-0.2),0,d,0.4,T.alto,0.7,SUCIO);ve(0,T.alto-0.4,d,2*M,0.4,0.7,SUCIO);} // costillas
  // dos vías
  for(const v of [-2.9,2.9]){for(const r of [-0.72,0.72])ve(v+r,0,L/2+4,0.08,0.16,L-8,RIEL);for(let d=1;d<L;d+=1.5)ve(v,0,d,2.3,0.07,0.28,DUR);}
  // luces de emergencia: una de cada tres está muerta
  for(let d=14,i=0;d<L;d+=16,i++){const s=i%2?1:-1,viva=i%3!==2,rojo=d>130&&d<185,c=rojo?0xff5a38:0xe8b878;ve(s*(M-0.15),3.5,d,0.14,0.16,0.9,viva?"e|"+hx(c):GRIS);if(viva)lightAt(c,conX(s*(M-0.9)),3.3,conZ(d),0.75);}
  // el tren varado, en la vía poniente. Las luces que se prenden al final las pone conductor-vista.js
  const R=T.tren,AZUL=k(0x2d5b88),BLANCO=k(0xb4b6b0),NEGRO=k(0x14171a);
  for(let i=0;i<R.coches;i++){
    const d=R.d+R.coche/2+i*(R.coche+0.7);caja(R.lado,0,d,R.ancho,R.alto,R.coche,BLANCO,GRIS);
    for(const s of [-1,1]){const l=R.lado+s*(R.ancho/2+0.015);ve(l,0.5,d,0.03,0.7,R.coche-0.1,AZUL);for(let n=0;n<4;n++){const q=d-R.coche/2+2.4+n*4.1;ve(l,0.35,q,0.05,2.4,1.5,GRIS);ve(l,1.5,q+2.05,0.04,0.95,1.7,NEGRO);}}
    if(i)caja(R.lado,0.4,R.d+i*(R.coche+0.7)-0.35,1.4,2.4,0.7,NEGRO);
  }
  ve(R.lado,1.5,R.d-0.02,R.ancho-0.4,1.2,0.04,NEGRO);ve(R.lado,0.6,R.d-0.02,R.ancho,0.5,0.04,AZUL);
  // con qué cubrirse: carros de vía, tambores de cable y cajones. El lado por donde camina el conductor (3,4) queda libre
  for(const [l,d,w,h,f] of [[-3.4,22,2,1.1,3],[-1,60,1.4,1.2,1.4],[-4.6,64,1.6,1.4,1.8],[0.2,97,1.6,1.1,1.6],[-3.8,101,1.8,1.3,2.4],[0.4,128,1.8,1.15,1],[-3.6,131,2.2,1.2,1.2],[5.3,118,1,1.3,1.6],[5.2,188,1.3,1.2,1.6],[1.6,196,1.8,1.2,1.4],[-3,206,2.2,1.3,3],[4.4,214,1.6,1.2,1.6],[-1.6,224,1.8,1.1,1.2]])caja(l,0,d,w,h,f,(d|0)%2?FIERRO:k(0x54402c));
  // subestación: transformadores, tableros y el campamento
  for(const [l,d] of [[-9.5,248],[10,247],[-3,257]]){caja(l,0,d,2.6,2.3,2,k(0x4c5a50));for(const a of [-0.8,0,0.8])ve(l+a,2.3,d,0.18,0.5,0.18,GRIS);}
  for(let l=-11;l<=11;l+=2.2)ve(l,0,fin-0.35,1.9,2.4,0.6,k(Math.abs(l)>6?0x5d6a5c:0x525c52));
  caja(CN_.zapata.lado+1.2,0,CN_.zapata.d+1.2,2.4,0.85,0.9,k(0x54402c));
  for(const [l,d] of [[-11,256],[11.2,257]])caja(l,0,d,1.6,0.5,2.2,k(0x3c4438)); // camastros
  fire(conX(-6),0,conZ(263),0.6,false);fire(conX(5.2),0,conZ(170),0.45,false);
  for(const [l,d,c] of [[-6,262,0xff9a50],[7,252,0xe8b878],[-8,243,0xff5a38],[9,262,0xe8b878]])lightAt(c,conX(l),3.4,conZ(d),0.95);
  // derrumbes: solo el choque; el cascote lo dibuja conductor-vista.js
  const D=T.derrumbe;
  TUNEL.cajas=T.derrumbes.map(d=>Object.assign(addBox(conX((D.lado[0]+D.lado[1])/2),0,conZ(d),D.lado[1]-D.lado[0],D.alto,D.fondo,"b"),{movil:true})); // movil: no cuenta en redHuella
  // adentro no llueve ni entra el día
  for(const [m,d0,d1,y] of [[M,-0.5,L,T.alto],[C.medio,L,fin+0.5,C.alto]]){const r={x0:T.x-m,x1:T.x+m,z0:conZ(d1),z1:conZ(d0),y0:-1,y1:y-0.1,kind:"tunel",name:"TÚNEL PONIENTE"};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(r);else INTR.push(r);}
  mmAdd(T.x,conZ(L/2),2*M,L);mmAdd(T.x,conZ(L+C.largo/2),2*C.medio,C.largo);
  // Los Topos: una comunidad más (humanos.js), que solo aparece cuando la misión la llama. mision: sin rondas, refuerzos ni eventos de la noche
  const pone=P=>P.map(([l,d,saco])=>{if(saco)sandbagRow(conX(l)-1.1,conZ(d)+1.2,conX(l)+1.1,conZ(d)+1.2,3);return{x:conX(l),z:conZ(d),f:Math.PI/2,saco:!!saco};});
  TUNEL.sitio=pone(T.sitio);TUNEL.campo=pone(T.campo.puestos);
  TUNEL.ci=COMUNIDADES.length;
  COMUNIDADES.push({cfg:{id:"topos",mision:true,x:T.x,z:conZ(fin/2),lvl:T.topos.nivel[0],guardias:0,patrullas:[],ronda:[10,20],...T.topos},puestos:TUNEL.campo});
  flushBatches();
}
if(!PRUEBA||PRUEBA.includes("real")||PRUEBA.includes("tunel"))tunelArma();

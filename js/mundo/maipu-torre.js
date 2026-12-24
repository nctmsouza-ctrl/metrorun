/* Metrorunners · mundo/maipu-torre.js — continuación de maipu.js. Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
/* ---- TORRE MAIPÚ: muros que chocan, ascensor, y luces. El plano, la fachada y los muebles están en torre-plano.js ---- */
const TW={x:-81.5,z:-229,W:44,D:26,FH:5.6,NF:8};
const DOOR={x:TW.x,z:TW.z+16};
// pisos de la torre donde se juega la misión: alturas, piso de una altura y a dónde deja el ascensor [x, y, z, giro].
// Con ?prueba=real los cambia maipu-pajaritos-mision.js por los de la torre médica
const MT={NF:TW.NF,y:k=>k===0?0.17:k*TW.FH+0.5,piso:y=>y<2?0:Math.max(1,Math.min(TW.NF,Math.round((y-0.5)/TW.FH))),
  llega:k=>k===0?[TW.x,MT.y(0),TW.z-9.6,Math.PI]:k===TW.NF?[TW.x-14.4,MT.y(k),TW.z,-Math.PI/2]:[TW.x,MT.y(k),TW.z+0.6,-Math.PI/2]};
function floorY(k){return MT.y(k);}
let torreTrancada=()=>false; // el ascensor quedó trancado con lo que traía adentro (torre médica): se trepa por el hueco aunque haya corriente
let torreSinLuz=()=>false; // la cambia js/juego/avanzadas.js: sin corriente no hay ascensor
let torreLuz=()=>""; // a dónde se mandó la luz al ganarla: "torre", "avenida" o "" (avanzadas.js). La cambian avanzadas-vista.js y red-misiones.js
let torreHueco=null; // y en su lugar se trepa por el hueco
let torreBaja=()=>false; // el ascensor viene bajando solo: nadie se mete al hueco
function goFloor(k){if(torreBaja())return;if(torreSinLuz()||torreTrancada())torreHueco(k);else irPiso(k);}
function irPiso(k){tpTo(...MT.llega(k));}
const TORRE_CIELO=[5,3.6]; // alto del cielo en el vestíbulo y en los pisos
function buildTorre(){
  const TX=TW.x,TZ=TW.z,FH=TW.FH,NF=TW.NF,E=21.7,Zc=12.7,th=0.5,A=NF*FH+0.5,cDark=roofKey(0x1d222a),cRib=roofKey(0x4a505a),TUBO="e|"+hx(0xc9d2d2),AMP="e|"+hx(0xd8b27a);
  // muro exterior: solo choca; lo dibuja torre-plano.js
  function wall(ax,fix,a0,a1,y0,y1,ops){
    const P=(a,b,ya,yb)=>{if(b-a<0.02||yb-ya<0.02)return;const c=(a+b)/2;if(ax==="x")addBox(TX+c,ya,TZ+fix,b-a,yb-ya,th,"b");else addBox(TX+fix,ya,TZ+c,th,yb-ya,b-a,"b");};
    let cur=a0;for(const o of ops||[]){P(cur,o[0],y0,y1);P(o[0],o[1],y0,o[2]);P(o[0],o[1],o[3],y1);cur=o[1];}P(cur,a1,y0,y1);}
  // losas, con el cielo falso de cada piso incluido
  for(let k=0;k<NF;k++){const c=floorY(k)+(k?TORRE_CIELO[1]:TORRE_CIELO[0]);addBox(TX,c,TZ,TW.W,(k+1)*FH+0.5-c,TW.D,"b");}
  mmAdd(TX,TZ,TW.W,TW.D);{const rec={id:"torre-maipu",landmarkId:"torre-maipu",name:"TORRE MAIPÚ",kind:"tower",lootTable:"lab",danger:4,x0:TX-22,x1:TX+22,z0:TZ-13,z1:TZ+13,y0:-1,y1:NF*FH};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(rec);else INTR.push(rec);}
  // ---- planta baja ----
  wall("x",-Zc,-21.95,21.95,0,FH);
  wall("x",Zc,-21.95,21.95,0,FH,[[-4.5,4.5,0,4.6]]);
  for(const s of [-1,1])wall("z",s*E,-12.45,12.45,0,FH,[[-2,2,0,3.4]]); // accesos laterales del vestíbulo
  for(const [x,z] of [[-12,-4],[12,-4],[-12,5],[12,5]])addBox(TX+x,0,TZ+z,1.24,FH,1.24,"b");
  for(const px of [-8.8,-5.2,5.2,8.8])addBox(TX+px,0,TZ+17.9,0.76,4.9,0.76,"b"); // pilares del pórtico
  for(const lx of [-6.8,0,6.8]){
    flat(TX+lx,4.82,TZ+15.8,0.9,0.04,0.9,AMP);
    coneAt(0xd4b274,TX+lx,4.78,TZ+15.8,0.34,2.3,0.06);poolAt(0xd4b274,TX+lx,0.19,TZ+15.8,4.2,3.8,0.12);
  }
  for(const px of [-6,4])puddleAt(TX+px,0.185,TZ+19.8,2.6,1.4,0.3,0x1a222c);
  addBox(TX,0,TZ+3,9.1,1.25,1.2,"b"); // mesón
  lightAt(0xc4d4d8,TX,3,TZ-9,0.34);
  lightAt(0xd8b478,TX,4.2,TZ+2,0.4);
  lightAt(0xc89a64,TX-14,3,TZ+4,0.22);
  lightAt(0x9cb4be,TX+14,3,TZ+4,0.22);
  for(const x of [-8,8])for(const z of [-10.8,-6.2,-1.8,2.8,7.2])flat(TX+x,4.98,TZ+z,0.24,0.05,3,TUBO);
  USE.push({x:TX,z:TZ-10.6,y:0.17,r:2.8,txt:"ASCENSOR · E SUBIR · PLANTA BAJA",fn:()=>goFloor(1)});
  // ---- pisos 1..7 ----
  for(let k=1;k<NF;k++){const F=floorY(k),Yt=(k+1)*FH,c=F+TORRE_CIELO[1];
    wall("x",-Zc,-21.95,21.95,F,Yt);wall("x",Zc,-21.95,21.95,F,Yt);
    for(const s of [-1,1])wall("z",s*E,-12.45,12.45,F,Yt);
    for(const x of [-16,-8,0,8,16])flat(TX+x,c-0.07,TZ,0.22,0.05,1.5,TUBO);
    lightAt(0xc4d4dc,TX-12,F+3.2,TZ,0.28);lightAt(0xc4d4dc,TX+12,F+3.2,TZ,0.28);
    USE.push({x:TX,z:TZ-0.2,y:F,r:2.6,txt:"ASCENSOR · E SUBIR · Q BAJAR · PISO "+k,fn:()=>goFloor(k+1),alt:()=>goFloor(k-1)});
    for(const [x,z] of [[-12.8,-9.9],[12.8,-9.9],[-11.7,9.9],[11.7,9.9]]){ // luz del living de cada departamento
      if(k!==3||x>0||z>0){rng();rng();} // el plano anterior gastaba aquí dos números por departamento: así no se mueve el resto del mapa
      lightAt(0xe0bc8c,TX+x,F+2.7,TZ+z,0.3);flat(TX+x,c-0.5,TZ+z,0.16,0.1,0.16,AMP);
    }
  }
  // ---- azotea ----
  for(const s of [-1,1]){addBox(TX,A,TZ+s*12.8,44,1.32,0.4,"b");addBox(TX+s*21.8,A,TZ,0.4,1.32,26,"b");}
  addBox(TX-18,A,TZ,4.4,3.8,5.2,"b"); // sala de máquinas
  { // torre de radio sobre la sala de máquinas, con su baliza
    const mx=TX-18.0,mz=TZ,my=A+4.1,mh=16.5,P=(dx,dz,t)=>[mx+dx*(1-0.82*t),my+mh*t,mz+dz*(1-0.82*t)],C4=[[-1.2,-1.2],[1.2,-1.2],[1.2,1.2],[-1.2,1.2]];
    for(const [dx,dz] of C4)woodSeg(...P(dx,dz,0),...P(dx,dz,1),0.1,0.05,4,cDark);
    for(let i=0;i<7;i++)for(let q=0;q<4;q++){const a=C4[q],b=C4[(q+1)%4],p=P(a[0],a[1],i/7),r=P(b[0],b[1],(i+1)/7),h=P(b[0],b[1],i/7);woodSeg(...p,...r,0.03,0.03,4,cRib);woodSeg(...p,...h,0.035,0.035,4,cDark);}
    woodSeg(mx-2.2,my+mh*0.72,mz,mx+2.2,my+mh*0.72,mz,0.07,0.07,4,cRib);woodSeg(mx,my+mh*0.85,mz-1.8,mx,my+mh*0.85,mz+1.8,0.07,0.07,4,cRib);
    blinker(mx,my+mh+0.5,mz,0xd43828,1.4);
  }
  USE.push({
    x:TX-14.6,z:TZ,y:A,r:2.6,txt:"ASCENSOR · Q BAJAR · AZOTEA",fn:()=>toast("YA ESTÁS EN LA AZOTEA",
    "#c8b48a"),alt:()=>goFloor(NF-1)
  });
  lightAt(0xb8c8cc,TX-14.5,A+3,TZ,0.38);lightAt(0xd4a462,TX+18,A+3,TZ-8,0.34);
  for(const [x,z,k] of [[18.5,-9,0],[18.5,9,1],[-18.5,-9,1],[-18.5,9,0],[18.5,0,0]])tree(TX+x,TZ+z,k?"lush":"dead",A);
  for(const [x,z] of [[-4,-10.2],[4,-10.2],[-8,10.2]])addBox(TX+x,A,TZ+z,3.4,1.6,1.8,"b"); // equipos de aire
  for(const [x,y,z] of TORRE_MALETAS)addBox(TX+x,y,TZ+z,0.8,0.7,1.3,"b");
  addBox(TX-11.5,A,TZ-9.4,2.8,3.9,2.8,"b"); // estanque
}

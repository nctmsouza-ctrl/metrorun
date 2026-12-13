/* Metrorunners · mundo/maipu-torre.js — continuación de maipu.js. Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
/* ---- TORRE MAIPÚ: edificio completo, 7 pisos de departamentos (28), vestíbulo y azotea ---- */
const TW={x:-81.5,z:-229,W:44,D:26,FH:5.6,NF:8};
const APTI=["bowl","lantern","fish","dragon","coin","star","cup","bolt","sun","mount","flame",
"heart","palm","wave","glass","eye","gear","pepper","guitar","skull"];
const APTC=[0x789aa6,0xb87664,0xc89a56,0x669878,0xa86452,0x8a7ea0,0xc4a462,0x7a94a0];
const DOOR={x:TW.x,z:TW.z+16};
function floorY(k){return k===0?0.17:k*TW.FH+0.5;}
let torreSinLuz=()=>false; // la cambia js/juego/avanzadas.js: sin corriente no hay ascensor
let torreHueco=null; // y en su lugar se trepa por el hueco
function goFloor(k){if(torreSinLuz())torreHueco(k);else irPiso(k);}
function irPiso(k){
  const NF=TW.NF,F=floorY(k);
  if(k===0)tpTo(TW.x,F,TW.z-9.6,Math.PI);
  else if(k===NF)tpTo(TW.x-14.4,F,TW.z,-Math.PI/2);
  else tpTo(TW.x,F,TW.z+0.6,-Math.PI/2);}
function buildTorre(){
  const TX=TW.x,TZ=TW.z,FH=TW.FH,NF=TW.NF,E=21.7,Zc=12.7,th=0.5,T=NF*FH+0.5,tl=0x688c96;
  const wc=roofKey(0x2c323a),sl=roofKey(0x1b2028),cl=roofKey(0x262b33);
  const cRib=roofKey(0x4a505a),cDark=roofKey(0x1d222a),cStn=roofKey(0x5a5854),cBrz=roofKey(0x3a342c);
  function wall(ax,fix,a0,a1,y0,y1,thk,ops,key){key=key||wc;ops=(ops||[]).slice().sort((p,q)=>p[0]-q[0]);
    const P=(a,b,ya,yb)=>{if(b-a<0.02||yb-ya<0.02)return;const c=(a+b)/2;
      if(ax==="x"){box(TX+c,ya,TZ+fix,b-a,yb-ya,thk,key,key,false);addBox(TX+c,ya,TZ+fix,b-a,yb-ya,thk,"b");}
      else{box(TX+fix,ya,TZ+c,thk,yb-ya,b-a,key,key,false);addBox(TX+fix,ya,TZ+c,thk,yb-ya,b-a,"b");}};
    let cur=a0;for(const o of ops){P(cur,o[0],y0,y1);P(o[0],o[1],y0,o[2]);P(o[0],o[1],o[3],y1);cur=o[1];}P(cur,a1,y0,y1);}
  const ec=cDark;
  function glass(ax,fix,a,b,ya,yb){const c=(a+b)/2,span=b-a,divs=Math.max(2,Math.round(span/2.8));
    if(ax==="x"){
      addBox(TX+c,ya,TZ+fix,span,yb-ya,0.2,"b");
      for(const e of [a,b])box(TX+e,ya,TZ+fix,0.16,yb-ya,0.24,cDark,cDark,false);
      // montantes verticales de muro cortina (aluminio anodizado oscuro)
      for(let i=1;i<divs;i++)box(TX+a+span*i/divs,ya,TZ+fix,0.1,yb-ya,0.18,cDark,cDark,false);
      box(TX+c,yb-0.08,TZ+fix,span,0.14,0.24,cDark,cDark,false);
      box(TX+c,ya,TZ+fix,span,0.14,0.24,cDark,cDark,false);
    }
    else{
      addBox(TX+fix,ya,TZ+c,0.2,yb-ya,span,"b");
      for(const e of [a,b])box(TX+fix,ya,TZ+e,0.24,yb-ya,0.16,cDark,cDark,false);
      for(let i=1;i<divs;i++)box(TX+fix,ya,TZ+a+span*i/divs,0.18,yb-ya,0.1,cDark,cDark,false);
      box(TX+fix,yb-0.08,TZ+c,0.24,0.14,span,cDark,cDark,false);
      box(TX+fix,ya,TZ+c,0.24,0.14,span,cDark,cDark,false);
    }
  }
  // losas (con botq desplazado -0.015 para evitar z-fighting con cara inferior de box())
  for(let k=1;k<=NF;k++){
    const y=k*FH;
    box(TX,y,TZ,TW.W,0.5,TW.D,sl,k===NF?roofKey(0x1e242c):sl,false);
    addBox(TX,y,TZ,TW.W,0.5,TW.D,"b");
    botq(TX,y-0.015,TZ,TW.W,TW.D,cl);
  }
  box(TX,0,TZ,TW.W-0.8,0.17,TW.D-0.8,roofKey(0x141a24),roofKey(0x141a24),false);
  mmAdd(TX,TZ,TW.W,TW.D);{const rec={id:"torre-maipu",landmarkId:"torre-maipu",name:"TORRE MAIPÚ",kind:"tower",lootTable:"lab",danger:4,x0:TX-22,x1:TX+22,z0:TZ-13,z1:TZ+13,y0:-1,y1:NF*FH};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(rec);else INTR.push(rec);}
  // ---- planta baja: vestíbulo y podio arquitectónico ----
  wall("x",-Zc,-21.95,21.95,0,FH,th,[]);
  wall("x",Zc,-21.95,21.95,0,FH,th,[[-4.5,4.5,0,4.6]]);
  wall("z",-E,-12.45,12.45,0,FH,th,[[-2,2,0,3.4]]); // accesos laterales del vestíbulo
  wall("z",E,-12.45,12.45,0,FH,th,[[-2,2,0,3.4]]);
  for(const [x,z] of [[-12,-4],[12,-4],[-12,5],[12,5]]){
    box(TX+x,0,TZ+z,1.2,FH,1.2,wc,wc,false);
    addBox(TX+x,0,TZ+z,1.2,FH,1.2,"b");
    flat(TX+x,0.3,TZ+z+0.62,0.22,FH-0.6,0.05,"e|"+hx(dimc(tl,0.48)));
  }
  // basamento de piedra/granito en planta baja y pórtico volado monumental sobre acceso sur (z = TZ+13..TZ+18.4)
  for(const sx of [-18.5,-13.5,-8.5,8.5,13.5,18.5]){
    box(TX+sx,0.15,TZ+13.25,1.15,FH,0.65,cStn,cDark,false);
    box(TX+sx,0.15,TZ-13.25,1.15,FH,0.65,cStn,cDark,false);
  }
  // marquesina volada de acceso con vigas artesonadas (sólida vista desde abajo) y 4 pilares de granito
  box(TX,4.9,TZ+15.7,19.6,0.68,5.4,cRib,cDark,false);
  box(TX,5.58,TZ+15.7,20.2,0.22,5.8,cBrz,cDark,false);
  for(const px of [-8.8,-5.2,5.2,8.8]){
    box(TX+px,0.15,TZ+17.9,0.72,4.75,0.72,cStn,cDark,true);
    box(TX+px,4.68,TZ+15.7,0.45,0.22,5.0,cDark,cDark,false);
  }
  for(const lx of [-6.8,0,6.8]){
    strip(TX+lx,4.82,TZ+15.8,1.1,0.08,1.1,0xd8be88);
    if(typeof coneAt==="function")coneAt(0xd4b274,TX+lx,4.78,TZ+15.8,0.34,2.3,0.10);
    if(typeof poolAt==="function")poolAt(0xd4b274,TX+lx,0.19,TZ+15.8,4.2,3.8,0.15);
  }
  if(typeof puddleAt==="function")for(const px of [-6,4])puddleAt(TX+px,0.185,TZ+19.8,2.6,1.4,0.3,0x1a222c);
  // marco de vestíbulo en bronce oscuro y señalética sobria
  box(TX-4.75,0.15,TZ+13.15,0.55,4.75,0.45,cBrz,cDark,false);
  box(TX+4.75,0.15,TZ+13.15,0.55,4.75,0.45,cBrz,cDark,false);
  box(TX,4.65,TZ+13.15,10.0,0.45,0.45,cBrz,cDark,false);
  tsign("TORRE MAIPÚ","#d0be98",TX,5.25,TZ+18.5,"n",11.5,1.25,"matte");
  {const k1=roofKey(0x1c2832);
  box(TX,0,TZ+3,9,1.1,1.2,k1,k1,false);
  addBox(TX,0,TZ+3,9,1.1,1.2,"b");
  flat(TX,1.1,TZ+3,9.1,0.08,1.3,"e|"+hx(0x889ca4));
   for(const x of [-16,16]){const k2=roofKey(0x222a36);box(TX+x,0,TZ+7,4,0.5,1.4,k2,k2,false);addBox(TX+x,0,TZ+7,4,0.5,1.4,"b");}
   flat(TX,0.2,TZ-12.35,3.2,3.2,0.08,"e|"+hx(dimc(tl,0.62)));
   flat(TX-1.8,0.2,TZ-12.3,0.2,3.4,0.1,"e|"+hx(0xc8d0d6));
   flat(TX+1.8,0.2,TZ-12.3,0.2,3.4,0.1,"e|"+hx(0xc8d0d6));
   glowAt(tl,TX,1.8,TZ-11.8,4,3.5,0.16);
   lightAt(0xc4d4d8,TX,3,TZ-9,0.34);
   lightAt(0xd8b478,TX,4.2,TZ+2,0.4);
   lightAt(0xc89a64,TX-14,3,TZ+4,0.22);
   lightAt(0x9cb4be,TX+14,3,TZ+4,0.22);
   for(const x of [-8,8])flat(TX+x,FH-0.12,TZ,0.3,0.06,18,"e|"+hx(0xc8d0d4));
   for(const x of [-17,17])palmIn(TX+x,TZ-9,3.0);}
  USE.push({x:TX,z:TZ-10.6,y:0.17,r:2.8,txt:"ASCENSOR · E SUBIR · PLANTA BAJA",fn:()=>goFloor(1)});
  sign("key","#8ab0b8",TX,7.8,TZ+13.25,"n",3.6,3.6);
  // ---- pisos 1..7: corredor + 4 departamentos ----
  const units=[{x0:-21.45,x1:-2.55,dw:-1.9,sg:-1,dx:-12.0},{x0:2.55,x1:21.45,dw:-1.9,sg:-1,
  dx:12.0},{x0:-21.45,x1:-0.15,dw:1.9,sg:1,dx:-10.8},{x0:0.15,x1:21.45,dw:1.9,sg:1,dx:10.8}];
  for(let k=1;k<NF;k++){const F=floorY(k),Yt=(k+1)*FH,ya=F+0.9,yb=F+4.0;
    wall("x",-Zc,-21.95,21.95,F,Yt,th,[[-17.5,-6.5,ya,yb],[6.5,17.5,ya,yb]]);
    glass("x",-Zc,-17.5,-6.5,ya,yb);
    glass("x",-Zc,6.5,17.5,ya,yb);
    wall("x",Zc,-21.95,21.95,F,Yt,th,[[-16.3,-5.3,ya,yb],[5.3,16.3,ya,yb]]);
    glass("x",Zc,-16.3,-5.3,ya,yb);
    glass("x",Zc,5.3,16.3,ya,yb);
    for(const sx of [-1,1]){
      const fx=sx*E;
      wall("z",fx,-12.45,12.45,F,Yt,th,[[-10,-3.5,ya,yb],[-1.2,1.2,ya,yb],[3.5,10,ya,yb]]);
      glass("z",fx,-10,-3.5,ya,yb);
      glass("z",fx,-1.2,1.2,ya,yb);
      glass("z",fx,3.5,10,ya,yb);
    }
    wall("x",-1.75,-21.45,21.45,F,Yt,0.3,[[-13.2,-10.8,F,F+3.0],[10.8,13.2,F,F+3.0]]);
    wall("x",1.75,-21.45,21.45,F,Yt,0.3,[[-12,-9.6,F,F+3.0],[9.6,12,F,F+3.0]]);
    wall("z",-2.4,-12.45,-1.9,F,Yt,0.3);wall("z",2.4,-12.45,-1.9,F,Yt,0.3);wall("z",0,1.9,12.45,F,Yt,0.3);
    // ascensor y luces del corredor
    flat(TX,F,TZ-1.55,3.2,3.1,0.06,"e|"+hx(dimc(tl,0.52)));
    flat(TX-1.7,F,TZ-1.55,0.18,3.3,0.08,"e|"+hx(0xc8d0d6));
    flat(TX+1.7,F,TZ-1.55,0.18,3.3,0.08,"e|"+hx(0xc8d0d6));
    for(const x of [-16,-8,0,8,16])flat(TX+x,Yt-0.08,TZ,0.4,0.06,2.4,"e|"+hx(0xd8e4ea));
    lightAt(0xc4d4dc,TX-12,F+3.9,TZ,0.28);lightAt(0xc4d4dc,TX+12,F+3.9,TZ,0.28);glowAt(tl,TX,F+1.6,TZ-1.2,4.5,3.6,0.2);
    USE.push({x:TX,z:TZ-0.2,y:F,r:2.6,txt:"ASCENSOR · E SUBIR · Q BAJAR · PISO "+k,fn:()=>goFloor(k+1),alt:()=>goFloor(k-1)});
    units.forEach((u,idx)=>{const own=(k===3&&idx===0),acc=own?tl:APTC[(k*3+idx*5+((rng()*8)|0))%APTC.length],
    wf=u.sg<0?-1.6:1.6,sz=wf-u.sg*0.05,face=u.sg<0?"n":"s";
      const mir=idx%2?-1:1;
      flat(TX+u.dx-1.3,F,TZ+sz,0.14,3.1,0.1,"e|"+hx(acc));
      flat(TX+u.dx+1.3,F,TZ+sz,0.14,3.1,0.1,"e|"+hx(acc));
      flat(TX+u.dx,F+3.0,TZ+sz,2.74,0.14,0.1,"e|"+hx(acc));
      sign(own?"key":APTI[(k*4+idx*3+((rng()*20)|0))%APTI.length],"#"+acc.toString(16).padStart(6,
      "0"),TX+u.dx,F+3.7,TZ+sz,face,0.9,0.9,false);
      furnish(u,F,Yt,acc,mir,TX,TZ);});
    // balcones volados alternados con losa sólida desde abajo, baranda metálica y celosía lateral
    const bSide=k%2===0?-10.8:10.8;
    for(const sz of [-1,1]){
      const bz=TZ+sz*13.85;
      box(TX+bSide,k*FH+0.05,bz,9.6,0.28,1.75,cRib,cDark,false);
      box(TX+bSide,k*FH+1.25,TZ+sz*14.65,9.6,0.12,0.12,cDark,cDark,false);
      for(let rx=-4.4;rx<=4.4;rx+=2.2)box(TX+bSide+rx,k*FH+0.33,TZ+sz*14.65,0.1,0.95,0.1,cDark,cDark,false);
      // pantalla lateral quiebrasol del balcón
      box(TX+bSide+(bSide>0?4.75:-4.75),k*FH+0.33,bz,0.16,2.8,1.6,cBrz,cDark,false);
    }
  }
  // ---- exoesqueleto arquitectónico exterior: machones de esquina, pilastras, quiebrasoles horizontales y hollín ----
  const A=T;
  for(const sx of [-1,1])for(const sz of [-1,1]){
    box(TX+sx*22.25,0.15,TZ+sz*13.25,1.55,A+1.2,1.55,cRib,cDark,false);
  }
  for(const px of [-18.5,-4.4,4.4,18.5]){
    for(const sz of [-1,1])box(TX+px,FH,TZ+sz*13.18,0.85,A-FH,0.58,cRib,cDark,false);
  }
  for(const pz of [-11.2,-2.2,2.2,11.2]){
    for(const sx of [-1,1])box(TX+sx*22.18,FH,TZ+pz,0.58,A-FH,0.85,cRib,cDark,false);
  }
  // losas quiebrasol perimetrales proyectadas en cada nivel (con cara inferior sólida)
  for(let k=1;k<=NF;k++){
    const y=k*FH;
    for(const sz of [-1,1])box(TX,y,TZ+sz*13.28,45.2,0.34,0.68,cRib,cDark,false);
    for(const sx of [-1,1])box(TX+sx*22.28,y,TZ,0.68,0.34,27.2,cRib,cDark,false);
  }
  // huella de incendio en fachada sur piso 5 (detalle post-colapso)
  flat(TX+10.8,5*FH+4.1,TZ+13.06,6.4,1.3,0.08,"r|"+hx(0x151414));

  // ---- azotea arquitectónica: corona estructural, sala de máquinas, helipuerto, HVAC, estanque y antena ----
  for(const sz of [-1,1]){
    const b=roofKey(0x242a34);
    box(TX,A,TZ+sz*12.8,44,1.2,0.32,b,cRib,false);
    addBox(TX,A,TZ+sz*12.8,44,1.2,0.32,"b");
    box(TX,A+1.2,TZ+sz*12.8,44.4,0.16,0.48,cBrz,cDark,false);
  }
  for(const sx of [-1,1]){
    const b=roofKey(0x242a34);
    box(TX+sx*21.8,A,TZ,0.32,1.2,26,b,cRib,false);
    addBox(TX+sx*21.8,A,TZ,0.32,1.2,26,"b");
    box(TX+sx*21.8,A+1.2,TZ,0.48,0.16,26.4,cBrz,cDark,false);
  }
  // corona estructural volada sobre bordes norte y sur (pérgola arquitectónica de remate)
  for(const sz of [-1,1]){
    box(TX,A+4.2,TZ+sz*11.6,45.6,0.65,2.6,cRib,cDark,false);
    for(const px of [-21.6,-10.8,0,10.8,21.6])box(TX+px,A+1.2,TZ+sz*12.4,0.7,3.0,0.7,cRib,cDark,false);
  }
  // caseta / sala de máquinas del ascensor con celosías de ventilación y alero
  {
    const kk=roofKey(0x242c36);
    box(TX-18.0,A,TZ,4.4,3.8,5.2,kk,cDark,false);
    addBox(TX-18.0,A,TZ,4.4,3.8,5.2,"b");
    box(TX-18.0,A+3.8,TZ,5.0,0.32,5.8,cRib,cDark,false);
    flat(TX-15.75,A+0.1,TZ,0.1,3.0,2.2,"e|"+hx(0x6e8c96));
    glowAt(tl,TX-15.4,A+1.6,TZ,3.6,3.6,0.28);
  }
  // helipuerto desgastado en terraza oriente ("H" + balizas ámbar)
  topq(TX+6.5,A+0.03,TZ,13.5,13.5,roofKey(0x242830));
  topq(TX+6.5,A+0.045,TZ,11.6,0.35,"e|"+hx(0x9a8440));
  topq(TX+6.5,A+0.045,TZ-5.6,11.6,0.28,"e|"+hx(0x7c786e));
  topq(TX+6.5,A+0.045,TZ+5.6,11.6,0.28,"e|"+hx(0x7c786e));
  topq(TX+3.8,A+0.048,TZ,0.65,5.8,"e|"+hx(0xb09848));
  topq(TX+9.2,A+0.048,TZ,0.65,5.8,"e|"+hx(0xb09848));
  topq(TX+6.5,A+0.048,TZ,5.4,0.65,"e|"+hx(0xb09848));
  for(const [dx,dz] of [[0.5,-6],[12.5,-6],[0.5,6],[12.5,6]])strip(TX+dx,A+0.06,TZ+dz,0.35,0.22,0.35,0xc89844);
  // torre reticulada de comunicaciones/radio sobre la sala de máquinas + baliza aérea
  if(typeof woodSeg==="function"){
    const mx=TX-18.0,mz=TZ,my=A+4.1,mh=16.5;
    for(const [dx,dz] of [[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2],[1.2,1.2]]){
      woodSeg(mx+dx,my,mz+dz,mx+dx*0.18,my+mh,mz+dz*0.18,0.12,0.06,4,cDark);
    }
    woodSeg(mx-2.2,my+mh*0.72,mz,mx+2.2,my+mh*0.72,mz,0.07,0.07,4,cRib);
    woodSeg(mx,my+mh*0.85,mz-1.8,mx,my+mh*0.85,mz+1.8,0.07,0.07,4,cRib);
    blinker(mx,my+mh+0.5,mz,0xd43828,1.4);
  }else beacon(TX-18.0,A+10,TZ,0xc84828);
  USE.push({
    x:TX-14.6,z:TZ,y:A,r:2.6,txt:"ASCENSOR · Q BAJAR · AZOTEA",fn:()=>toast("YA ESTÁS EN LA AZOTEA",
    "#c8b48a"),alt:()=>goFloor(NF-1)
  });
  lightAt(tl,TX-17,A+4,TZ,0.38);lightAt(0xd4a462,TX+18,A+3,TZ-8,0.34);
  for(const [x,z,k] of [[18.5,-9,0],[18.5,9,1],[-18.5,-9,1],[-18.5,9,0],[18.5,0,0]])tree(TX+x,TZ+z,k?"lush":"dead",A);
  // equipos HVAC con ductos y estanque de agua en azotea
  for(const [x,z] of [[-4,-10.2],[4,-10.2],[-8,10.2]]){
    const c=roofKey(0x363e48);
    box(TX+x,A,TZ+z,3.4,1.5,1.8,c,cDark,false);
    box(TX+x,A+1.5,TZ+z,2.4,0.35,1.2,cDark,cDark,false);
    addBox(TX+x,A,TZ+z,3.4,1.5,1.8,"b");
  }
  if(typeof woodSeg==="function"){
    const wx=TX-11.5,wz=TZ-9.4;
    for(const [dx,dz] of [[-0.9,-0.9],[0.9,-0.9],[-0.9,0.9],[0.9,0.9]])woodSeg(wx+dx,A,wz+dz,wx+dx,A+1.6,wz+dz,0.09,0.08,4,cDark);
    woodSeg(wx,A+1.6,wz,wx,A+3.9,wz,1.45,1.45,8,cRib);
    addBox(wx,A,wz,3.0,3.9,3.0,"b");
  }
}
// mobiliario del departamento
function furnish(u,F,Yt,acc,mir,TX,TZ){const hw=(u.x1-u.x0)/2,ucx=TX+(u.x0+u.x1)/2,dz=TZ+u.dw,sg=u.sg;
  const W=(uu,v)=>[ucx+uu,dz+sg*v];
  const FB=(uu,v,a,b,y,h,col,coll)=>{
    const [x,z]=W(uu,v),k=roofKey(col);
    box(x,F+y,z,a,h,b,k,k,false);
    if(coll!==false)addBox(x,F+y,z,a,h,b,"b");
  };
  const FE=(uu,v,a,b,y,h,col)=>{const [x,z]=W(uu,v);flat(x,F+y,z,a,h,b,"e|"+hx(col));};
  const dk=dimc(acc,0.5),tint=dimc(acc,0.25);
  FB(-mir*(hw-2.0),2.4,3.6,4.2,0,3.2,0x20283a);FE(-mir*(hw-2.0),4.55,3.0,0.06,2.4,0.1,acc);
  FB(mir*(hw-0.75),4.8,1.3,5.2,0,1.05,0x2a3a50);FE(mir*(hw-0.75),4.8,1.35,5.3,1.05,0.06,acc);
  FB(-mir*2.2,5.3,5.2,1.5,0,0.5,0x24385a);
  FB(-mir*2.2,4.4,5.2,0.4,0.5,0.7,0x1c2c48);
  FB(-mir*2.2,7.4,2.2,1.2,0,0.45,0x1a1a2a);
  FE(-mir*2.2,7.4,2.0,1.0,0.45,0.05,acc);
  {const [x,z]=W(-mir*2.2,6.9);topq(x,F+0.02,z,7,5,roofKey(tint));}
  FB(mir*(hw-2.6),9.0,4.2,3.6,0,0.55,0x1a1a2a);
  FB(mir*(hw-2.6),10.3,4.2,0.3,0.55,1.4,0x2a2030);
  FB(mir*(hw-2.6),8.8,3.8,3.0,0.55,0.25,dk);
  FE(mir*(hw-5.1),10.2,0.4,0.4,0.6,0.5,acc);
  FE(-mir*(hw-0.05),6.2,0.08,4.2,1.0,1.8,acc);
  {const [x,z]=W(-mir*(hw-1.3),9.4);box(x,F,z,0.9,0.5,0.9,roofKey(0x2a2030),roofKey(0x2a2030),false);palmIn(x,z,2.4,F+0.5);}
  const [lx,lz]=W(0,5.2);
  lightAt(acc,lx,F+3.9,lz,0.28);
  glowAt(acc,lx,F+2.6,lz,6,4,0.16);
  flat(lx,Yt-0.08,lz,6,0.06,0.3,"e|"+hx(0xe8f4ff));
  }
function palmIn(x,z,h,y0){
  y0=y0||0.17;
  if(typeof woodSeg==="function")woodSeg(x,y0,z,x,y0+h*0.82,z,0.11,0.06,4,"B|0");
  else strip(x,y0,z,0.18,h,0.18,0x4a3a2a);
  for(let i=0;i<5;i++){
    const a=i*1.26;
    if(typeof leafCard3D==="function")leafCard3D(x+Math.cos(a)*0.55,y0+h*0.86,z+Math.sin(a)*0.55,1.25,0.95,a,0.72,0,0x648066,0xb0c8a8);
    else box(x+Math.cos(a)*0.7,y0+h-0.2,z+Math.sin(a)*0.7,1.4,0.1,0.35,"g|"+hx(0x284830),"g|"+hx(0x365c3e),false);
  }
}

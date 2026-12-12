/* Metrorunners · js/mundo/calles.js — iluminación y mobiliario de las calles de Maipú (faroles con brazo, charcos de luz,
   paraderos dañados, kioscos cerrados con cortina metálica, basureros, bancas, grifos, tambores con fuego,
   postes con cables aéreos cruzando la calzada, semáforos, alcantarillas con vapor animado y escombros).
   Todo lo estático va a los lotes de ciudad.js (box/strip/glowAt/quad): no agrega luces dinámicas nuevas,
   solo fuentes en LS (que updLights reparte en 6 PointLight) y emisores ligeros en STEAM (1 solo Points).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";

// emisores de vapor animado en alcantarillas (renderizados en un solo THREE.Points en camara.js)
const STEAM=[];

// charco de luz: cuadro horizontal aditivo con el degradado radial de glowTex
function poolAt(col,x,y,z,rx,rz,op){
  const k="x|"+col+"|"+(Math.round(op*10)/10);
  rz=rz||rx;
  quad(k,[x-rx,y,z+rz],[x+rx,y,z+rz],[x+rx,y,z-rz],[x-rx,y,z-rz],0,1,0,1,1);
}
// haz de neblina suave: 3 planos radiales (60°) con degradado volumétrico TX_CONE sin bordes duros
function coneAt(col,x,y,z,r0,r1,op){const k="c|"+col+"|"+(Math.round(op*100)/100),y0=0.14;
  for(let i=0;i<3;i++){const a=i*Math.PI/3,ca=Math.cos(a),sa=Math.sin(a),nx=-sa,nz=ca;
    quad(k,[x-ca*r1,y0,z-sa*r1],[x+ca*r1,y0,z+sa*r1],[x+ca*r0,y,z+sa*r0],[x-ca*r0,y,z-sa*r0],nx,0,nz,1,1);}}
// charco localizado con reflejo especular orgánico (brilla con faroles, neones y mapa de entorno)
function puddleAt(x,y,z,rx,rz,ang,col){
  const k="u|"+hx(col||0x162230),ca=Math.cos(ang||0),sa=Math.sin(ang||0);
  const pt=(u,v)=>[x+u*ca-v*sa,y,z+u*sa+v*ca];
  quad(k,pt(-rx,rz),pt(rx,rz),pt(rx,-rz),pt(-rx,-rz),0,1,0,1,1);
}
// cable aéreo con flecha parabólica en doble plano cruzado (visible desde cualquier ángulo, 0 draw calls extra)
function catCable(ax,ay,az,bx,by,bz,sag,thick,col){
  const k=col||"e|0x0b0d14",n=7,w=thick||0.032;
  const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz)||1,px=-dz/len*w,pz=dx/len*w;
  for(let i=0;i<n;i++){
    const u0=i/n,u1=(i+1)/n,s0=4*u0*(1-u0)*sag,s1=4*u1*(1-u1)*sag;
    const x0=ax+dx*u0,y0=ay+(by-ay)*u0-s0,z0=az+dz*u0;
    const x1=ax+dx*u1,y1=ay+(by-ay)*u1-s1,z1=az+dz*u1;
    // cinta vertical (doble cara)
    quad(k,[x0,y0-w,z0],[x1,y1-w,z1],[x1,y1+w,z1],[x0,y0+w,z0],px/w,0,pz/w,1,1);
    quad(k,[x1,y1-w,z1],[x0,y0-w,z0],[x0,y0+w,z0],[x1,y1+w,z1],-px/w,0,-pz/w,1,1);
    // cinta horizontal (se lee bien mirando desde abajo contra el cielo)
    quad(k,[x0-px,y0,z0-pz],[x1-px,y1,z1-pz],[x1+px,y1,z1+pz],[x0+px,y0,z0+pz],0,-1,0,1,1);
    quad(k,[x1-px,y1,z1-pz],[x0-px,y0,z0-pz],[x0+px,y0,z0+pz],[x1+px,y1,z1+pz],0,1,0,1,1);
  }
}
// farol de calle: poste galvanizado, brazo sobre la calzada, lente de sodio, haz suave y charco húmedo
function streetLamp(px,pz,col,hz,dir){const h=6.6,arm=2.3,ax=hz?0:dir*arm,az=hz?dir*arm:0,lx=px+ax,lz=pz+az;
  strip(px,0,pz,0.22,h,0.22,0x282c32);strip(px,0,pz,0.42,0.5,0.42,0x1a1e24);
  strip(px+ax/2,h,pz+az/2,hz?0.13:arm,0.13,hz?arm:0.13,0x282c32);
  strip(lx,h-0.24,lz,hz?0.95:0.5,0.24,hz?0.5:0.95,0x181c22);strip(lx,h-0.28,lz,hz?0.75:0.34,0.05,hz?0.34:0.75,col);
  glowAt(col,lx,h-0.3,lz,2.6,1.8,0.28);
  coneAt(col,lx,h-0.32,lz,0.28,2.4,0.14);
  coneAt(col,lx,h-0.32,lz,0.55,3.8,0.06);
  poolAt(col,lx,0.06,lz,5.8,5.8,0.22);poolAt(col,lx,0.065,lz,2.2,2.2,0.18);
  poolAt(col,lx+(hz?0:dir*2.5),0.07,lz+(hz?dir*2.5:0),hz?0.85:4.4,hz?4.4:0.85,0.13); // reflejo alargado en el agua
  puddleAt(lx+(hz?0:dir*0.9),0.032,lz+(hz?dir*0.9:0),hz?2.6:1.7,hz?1.6:2.6,hz?0.15:1.4,0x18222c);
  lightAt(col,lx,h-0.7,lz,0.58);addBox(px,0,pz,0.42,h,0.42,"l");}

// alcantarilla con rejilla metálica, borde húmedo y vapor opcional animado
function steamGrate(x,z,y,withSteam){
  const yy=y!=null?y:0.036;
  topq(x,yy,z,1.18,1.18,"r|"+hx(0x121418));
  topq(x,yy+0.005,z,0.92,0.92,"r|"+hx(0x20242c));
  // barrotes de la rejilla de fierro fundido
  for(let i=-3;i<=3;i++){
    topq(x+i*0.11,yy+0.01,z,0.04,0.82,"r|"+hx(0x0c0e12));
  }
  topq(x,yy+0.01,z,0.86,0.05,"r|"+hx(0x0c0e12));
  puddleAt(x,yy-0.004,z,1.35,1.25,rng()*3,0x121e2a);
  if(withSteam){
    STEAM.push({x,y:yy+0.08,z,s:rn(0.85,1.35),ph:rng()*10});
    glowAt(0x889aa8,x,yy+0.65,z,1.5,1.4,0.05);
  }
}

// kiosco de diarios cerrado estilo Santiago (caseta metálica pintada, cortina acanalada, revisteros y toldo desgastado)
function buildKiosk(cx,cz,hz,dir,Y,ACC){
  const W=(la,ac)=>hz?[cx+la,cz-dir*ac]:[cx-dir*ac,cz+la];
  const BK=(la,ac,y,w,h,d,key,coll)=>{const [x,z]=W(la,ac);box(x,y,z,hz?w:d,h,hz?d:w,key,key,!!coll);};
  const SK=(la,ac,y,w,h,d,col)=>{const [x,z]=W(la,ac);strip(x,y,z,hz?w:d,h,hz?d:w,col);};
  const bodyCol=pk([0x243e32,0x283644,0x482a2a,0x263c40,0x38343c]);
  const accent=pk(ACC),halfOpen=rng()<0.42;
  // base de hormigón + cuerpo metálico principal + techo voladizo
  BK(0,0,Y,2.7,0.2,2.05,"r|"+hx(0x20242c));
  BK(0,0,Y+0.2,2.55,2.35,1.9,"r|"+hx(bodyCol),true);
  BK(0,-0.1,Y+2.55,2.95,0.16,2.35,"r|"+hx(0x181c22));
  BK(0,-0.1,Y+2.71,2.65,0.1,2.05,"r|"+hx(0x282c34));
  // cajón superior y cortina metálica frontal (cerrada o a medio bajar)
  BK(0,-0.98,Y+2.18,2.1,0.24,0.18,"r|"+hx(0x1a1e24));
  const slats=halfOpen?4:7;
  for(let l=0;l<slats;l++){
    SK(0,-0.96,Y+2.02-l*0.18,1.98,0.15,0.05,l%2?0x4c525c:0x3a4048);
  }
  const barY=Y+2.02-(slats-1)*0.18-0.06;
  SK(0,-0.98,barY,2.02,0.06,0.08,0x1e2228); // barra de cierre
  SK(0,-1.02,barY-0.05,0.1,0.09,0.06,0xa88a38); // candado
  if(halfOpen){
    // rendija con pilas de diarios viejos visibles bajo la cortina a medio bajar
    SK(0,-0.88,Y+0.96,1.88,0.34,0.06,0x12151c);
    SK(0,-0.86,Y+1.22,1.65,0.05,0.04,0xb89258);
    for(const dx of [-0.55,0.05,0.58]){
      BK(dx,-0.92,Y+0.98,0.36,rn(0.14,0.26),0.26,"r|"+hx(pk([0xc8c2b4,0xb8b0a0,0x486278,0x824440])));
    }
  }
  // repisa mostrador + toldo inclinado frontal
  BK(0,-1.08,Y+0.9,2.15,0.08,0.34,"r|"+hx(0x5e4832));
  BK(0,-1.18,Y+2.28,2.65,0.14,0.68,"r|"+hx(dimc(accent,0.42)));
  SK(0,-1.52,Y+2.22,2.65,0.06,0.05,dimc(accent,0.75));
  // revisteros laterales metálicos con portadas desteñidas genéricas (sin marcas)
  for(const sd of [-1,1]){
    BK(sd*1.3,0,Y+0.65,0.08,1.25,1.35,"r|"+hx(0x282c34));
    for(let row=0;row<3;row++){
      for(let col=0;col<3;col++){
        SK(sd*1.35,-0.42+col*0.42,Y+0.78+row*0.36,0.04,0.26,0.3,pk([0x9e4c46,0x446e8e,0xb49644,0x487e5c,0x8c5e74,0xbab6aa]));
      }
    }
  }
  // letrero pintado desgastado sobre el techo frontal, mirando hacia la calle (sin invertirse ni chocar con el techo)
  SK(0,-1.28,Y+2.58,2.55,0.1,0.04,dimc(accent,0.48));
  if(typeof tsign==="function"&&rng()<0.72){
    BK(-0.85,-1.16,Y+2.66,0.08,0.08,0.12,"r|"+hx(0x282c34));
    BK(0.85,-1.16,Y+2.66,0.08,0.08,0.12,"r|"+hx(0x282c34));
    BK(0,-1.16,Y+2.72,2.3,0.6,0.08,"r|"+hx(0x1a1e24));
    const [qx,qz]=W(0,-1.23);
    const face=hz?(dir>0?"n":"s"):(dir>0?"e":"w");
    tsign(pk(["KIOSCO","DIARIOS","REVISTAS"]),"#"+accent.toString(16).padStart(6,"0"),qx,Y+3.02,qz,face,2.2,0.54,"matte");
  }
}

// puesto de control / triaje abandonado post-colapso (carpa abierta, foco caído, generador, barreras y cartel)
function buildCheckpoint(cx,cz,yaw,med,title,guideTxt,Y){
  const yy=Y!=null?Y:0.15,ca=Math.cos(yaw),sa=Math.sin(yaw);
  const P=(lx,lz)=>[cx+lx*ca+lz*sa,cz-lx*sa+lz*ca];
  const RB=(lx,y,lz,w,h,d,a,col,coll)=>{
    const [x,z]=P(lx,lz);
    rbox(x,yy+y,z,w,h,d,yaw+(a||0),"r|"+hx(col),"r|"+hx(dimc(col,1.12)),!!coll);
  };
  const canopyCol=med?0x8e989a:0x4a5240;
  // 1. Carpa abierta de control/triaje (4 postes metálicos + techo inclinado con esquina rasgada)
  for(const [px,pz,ph] of [[-2.0,-1.5,2.55],[2.0,-1.5,2.55],[-2.0,1.5,2.45],[2.0,1.5,2.05]]){
    RB(px,0,pz,0.1,ph,0.1,0,0x2a2e34,false);
  }
  RB(-0.35,2.48,0,3.6,0.14,3.25,0.03,canopyCol,false);
  RB(1.55,2.22,0.15,1.25,0.12,2.9,-0.22,dimc(canopyCol,0.86),false); // lona vencida/rasgada en esquina
  // faldón lateral con Cruz Verde (#38ff80) si es puesto sanitario, o franja de peligro si es control civil
  const [bx,bz]=P(0,-1.52);
  rbox(bx,yy+2.28,bz,4.0,0.22,0.06,yaw,"e|"+hx(med?0x38d878:0xb89028),"e|"+hx(med?0x38d878:0xb89028),false);
  if(med){
    const [mx,mz]=P(-0.2,1.52);
    rbox(mx,yy+2.18,mz,0.9,0.22,0.08,yaw,"e|"+hx(0x38ff80),null,false);
    rbox(mx,yy+1.9,mz,0.22,0.78,0.08,yaw,"e|"+hx(0x38ff80),null,false);
  }
  // 2. Mesa de registro / camilla volcada + cajas de raciones + bidones de agua + papeles esparcidos
  RB(-0.7,0,0.15,1.55,0.78,0.72,0.06,med?0x7e868a:0x584836,true);
  RB(-0.95,0.78,0.1,0.42,0.28,0.34,0.2,med?0x8ea09a:0x4e5642,false); // botiquín/caja sobre mesa
  RB(0.85,0,0.45,1.65,0.28,0.68,0.65,med?0x6e787e:0x4a3e30,false); // camilla/banca tumbada
  for(const [dx,dz,col] of [[-1.65,0.85,0x3a647c],[-1.25,1.05,0x3a647c],[-1.45,0.52,0x5a4c38],[1.55,-0.85,0x48523e]]){
    RB(dx,0,dz,0.36,0.48,0.36,0.3,col,false); // bidones y cajas de suministros
  }
  for(let i=0;i<7;i++){
    const [fx,fz]=P(-1.8+i*0.62,(i%2?0.95:-0.75)+((i*17)%10)*0.08);
    topq(fx,yy+0.025,fz,0.28,0.2,"r|"+hx(i%3?0xc8c2b2:0xd8b848)); // folletos y fichas médicas caídas
  }
  // 3. Generador portátil oxidado + trípode con foco halógeno ladeado iluminando el suelo mojado
  RB(-2.65,0,-1.05,0.82,0.62,0.52,-0.18,0x783828,true);
  RB(-2.65,0.62,-1.05,0.78,0.08,0.48,-0.18,0x22262c,false);
  const [gx,gz]=P(-2.65,-1.05),[lx,lz]=P(2.45,1.65);
  catCable(gx,yy+0.25,gz,lx,yy+0.12,lz,-0.04,0.025,"e|0x121418"); // cable tirado por el suelo
  RB(2.45,0,1.65,0.65,0.1,0.65,0.4,0x262a30,false); // base de trípode caída
  RB(2.45,0.1,1.65,0.1,1.35,0.1,0.25,0x32363e,false); // mástil doblado
  const [fx_,fz_]=P(2.55,1.82);
  rbox(fx_,yy+1.32,fz_,0.46,0.32,0.22,yaw+0.3,"r|"+hx(0x282c32),null,false);
  rbox(fx_,yy+1.36,fz_,0.36,0.22,0.06,yaw+0.3,"e|"+hx(med?0xd0e6dc:0xe4c078),null,false);
  coneAt(med?0xb8dcd0:0xdcb46c,fx_,yy+1.45,fz_,0.18,2.1,0.13);
  poolAt(med?0x9ec8b8:0xd8b068,fx_,yy+0.04,fz_,3.4,3.4,0.18);
  lightAt(med?0xc0e2d6:0xe0ba74,fx_,yy+1.8,fz_,0.52);
  // 4. Barreras tipo caballete / jersey con cinta amarilla de cuarentena (un tramo cortado)
  RB(-1.85,0,2.55,2.1,0.88,0.5,0.14,0x6e7278,true);
  RB(1.35,0,2.65,1.95,0.88,0.5,-0.22,0x6e7278,true);
  const [t1x,t1z]=P(-2.8,2.55),[t2x,t2z]=P(0.2,2.6),[t3x,t3z]=P(2.3,2.5);
  catCable(t1x,yy+0.84,t1z,t2x,yy+0.84,t2z,0.22,0.04,"e|0xc8a020"); // cinta amarilla de cuarentena
  catCable(t2x,yy+0.84,t2z,t3x,yy+0.22,t3z,0.14,0.04,"e|0xc8a020"); // tramo cortado cayendo al piso
  // 5. Cartel metálico de advertencia + tablero opcional de sobrevivientes (poste detrás del respaldo, sin atravesar el letrero)
  if(typeof rtsign==="function"){
    const [sx,sz]=P(-2.4,2.85),a1=yaw+0.12,nx1=Math.sin(a1),nz1=Math.cos(a1);
    RB(-2.4,0,2.85,0.1,1.88,0.1,0.12,0x242830,false);
    rbox(sx+nx1*0.085,yy+1.47,sz+nz1*0.085,2.52,0.76,0.06,a1,"r|"+hx(0x20242a),"r|"+hx(0x181c22),false);
    rtsign(title||"ZONA EN CUARENTENA","#c9a236",sx+nx1*0.145,yy+1.85,sz+nz1*0.145,a1,2.45,0.72,"hazard",0);
    if(guideTxt){
      const [vx,vz]=P(1.55,2.92),a2=yaw-0.18,nx2=Math.sin(a2),nz2=Math.cos(a2);
      RB(1.55,0,2.92,0.1,1.34,0.1,-0.18,0x3a2e22,false);
      rbox(vx+nx2*0.085,yy+0.99,vz+nz2*0.085,2.26,0.66,0.06,a2,"r|"+hx(0x4a3e30),"r|"+hx(0x3a3024),false);
      rtsign(guideTxt,"#e6e0cc",vx+nx2*0.145,yy+1.32,vz+nz2*0.145,a2,2.2,0.62,"spray",0);
    }
  }
}

// flecha pintada con spray en el pavimento guiando hacia el Refugio PM-01
function groundArrow(x,z,yaw,col,y){
  const yy=y!=null?y:0.042,k="e|"+hx(col||0xc8be9e),ca=Math.cos(yaw),sa=Math.sin(yaw);
  const Q=(lx,lz,w,d)=>{
    const hw=w/2,hd=d/2,pt=(u,v)=>[x+(lx+u)*ca+(lz+v)*sa,yy,z-(lx+u)*sa+(lz+v)*ca];
    quad(k,pt(-hw,hd),pt(hw,hd),pt(hw,-hd),pt(-hw,-hd),0,1,0,1,1);
  };
  Q(0,0,1.7,0.22); // cuerpo de la flecha
  const hpt=(u,v)=>[x+u*ca+v*sa,yy,z-u*sa+v*ca];
  quad(k,hpt(0.65,0.52),hpt(1.25,0),hpt(0.65,-0.52),hpt(0.75,0),0,1,0,1,1); // punta
}

// señal de sobrevivientes en tablero/barrera + rastro de evacuación (maleta, cono volcado, volantes)
function buildSurvivorSign(x,z,yaw,txt,col,withTrace,Y){
  const yy=Y!=null?Y:0.15,nx=Math.sin(yaw),nz=Math.cos(yaw);
  rbox(x,yy,z,0.12,1.5,0.12,yaw,"r|"+hx(0x3a3228),"r|"+hx(0x28221a),false);
  rbox(x+nx*0.095,yy+1.15,z+nz*0.095,2.18,0.68,0.06,yaw,"r|"+hx(0x4a3e30),"r|"+hx(0x3a3024),false);
  if(typeof rtsign==="function"){
    rtsign(txt,col||"#e4dfd0",x+nx*0.155,yy+1.49,z+nz*0.155,yaw,2.1,0.62,"spray",0);
  }
  if(withTrace){
    rbox(x+0.75,yy,z+0.35,0.58,0.34,0.26,yaw+0.7,"r|"+hx(pk([0x4c342c,0x2e3c48,0x444234])),null,false); // maleta abandonada
    rbox(x-0.65,yy+0.1,z-0.25,0.45,0.2,0.2,yaw+1.3,"r|"+hx(0xc8581c),null,false); // cono vial volcado
    topq(x+0.25,yy+0.025,z-0.4,0.3,0.22,"r|"+hx(0xcac4b4));
    topq(x-0.2,yy+0.025,z+0.55,0.26,0.2,"r|"+hx(0xd2b450));
  }
}

/* ---- objetos colocados a mano: [x,z,...]. Van aquí arriba (y no dentro de streetDress) porque la vegetación,
   que se arma antes, les deja el sitio libre (reservado() en veredas.js) ---- */
// puestos de control / triaje abandonados en esquinas clave de Maipú: [x,z,giro,sanitario,título,guía]
const PUESTOS_CTRL=[
  [58,-24.5,0.22,false,"ZONA EN CUARENTENA","← LA BOCA CAYÓ"],
  [-30,26.5,Math.PI-0.18,true,"CONTROL SANITARIO","METRO PAJARITOS →"],
  [-30,-25.5,-0.24,false,"EVACUACIÓN · SECTOR 5","CRUCE PAJARITOS →"],
  [158,-246.4,0.08,false,"TOQUE DE QUEDA","↙ ESQUINA PAJARITOS"], // sobre la explanada del Consistorial (antes tapaba el paso entre los dos edificios)
  [422,-25.5,-0.32,true,"FILTRO OBLIGATORIO","← METRO PAJARITOS"]
];
// marcas pintadas por sobrevivientes con pistas hacia el refugio detrás del Metro: [x,z,giro,texto,color,rastro]
const MARCAS_SOBREV=[
  [32,-24,0.24,"LA BOCA CAYÓ · RODEA POR ATRÁS ↑","#e4dfd0",false],
  [108,-21.8,-0.06,"← METRO EN ESQUINA PAJARITOS","#e4dfd0",true],
  [224,-21.8,-0.05,"← SIGUE 5 DE ABRIL AL REFUGIO","#e4dfd0",true],
  [54,21.8,Math.PI+0.14,"↑ DETRÁS DEL DERRUMBE · SIGUE EL CABLE","#d8e2c8",true],
  [-82,-22.2,0.08,"REFUGIO EN PAJARITOS × 5 DE ABRIL →","#e4dfd0",true],
  [-82,22.2,Math.PI-0.06,"BUSCA EL HUMO EN LA ESQUINA →","#d8e2c8",true],
  [94,-243.8,0.06,"↙ PAJARITOS · DETRÁS DEL METRO","#e4dfd0",false], // en la vereda del Consistorial (antes pisaba la calzada)
  [21.5,32,-Math.PI/2+0.1,"↑ CRUZA 5 DE ABRIL · SIGUE EL CABLE","#e4dfd0",true]
];
// kioscos cerrados cerca de Plaza de Maipú: [x,z,alongX,dir]
const KIOSCOS_CURADOS=[[62,-22.2,true,1],[188,-22.2,true,1],[356,-22.2,true,1],[-44,-22.4,true,1],[22.4,54,false,-1]];
// carteles de avenida, cada uno en la vereda de su esquina: [x,z,texto,cara]
// (Monumento estaba dentro de su propia calzada y Chacabuco, a 240 m de su calle)
const CARTELES_AV=[[18,22,"AV. PAJARITOS","s"],[-22,-22,"AV. 5 DE ABRIL","n"],[-137.6,22.8,"MONUMENTO","e"],[429.4,-27.4,"CHACABUCO","w"]];

function streetDress(){
  /* ---- grilla local de ocupación (cajas altas ya puestas + lo que pongamos acá) ---- */
  const G=new Map(),C=12,K=(i,j)=>i*100003+j;
  const mark=b=>{
    for(let i=Math.floor(b.x0/C);i<=Math.floor(b.x1/C);i++)for(let j=Math.floor(b.z0/C);j<=Math.floor(b.z1/C);j++){
      const k=K(i,j);
      let a=G.get(k);
      if(!a)G.set(k,a=[]);
      a.push(b);
    }
  };
  for(const b of boxes)if(b.y1>0.35&&b.tag!=="f")mark(b);
  const free=(x0,x1,z0,z1)=>{
    for(let i=Math.floor(x0/C);i<=Math.floor(x1/C);i++)for(let j=Math.floor(z0/C);j<=Math.floor(z1/C);j++){
      const a=G.get(K(i,j));
      if(a)for(const b of a)if(b.x1>x0&&b.x0<x1&&b.z1>z0&&b.z0<z1)return false;
    }
    return true;
  };
  const take=(x0,x1,z0,z1)=>mark({x0,x1,z0,z1});
  const nearCross=(x,z,r)=>onMR(x,z,r)||onDG(x,z,4)||(r.ax==="x"?onMR(x-7,z,r)||onMR(x+7,z,r):onMR(x,z-7,r)||onMR(x,z+7,r));
  const NEON=[0xc89a4a,0x7e9ea8,0xb86442,0x5e9674,0xc2b48a];
  const ROUTES=["P-504","L-109","M-01","I-18","P-212","C-04"];
  const WARN=["EVACUACIÓN → METRO","FILTRO OBLIGATORIO","AGUA NO POTABLE","TOQUE DE QUEDA","SECTOR CLAUSURADO"];
  const fireAt=(x,y,z)=>{glowAt(0xd8621c,x,y+0.55,z,1.0,1.3,0.35);
  glowAt(0xe4a23a,x,y+0.3,z,0.5,0.65,0.4);
  poolAt(0xd87a2c,x,0.18,z,4.2,4.2,0.2);
    lightAt(0xe08a38,x,y+2,z,0.38);LS[LS.length-1].fire=true;};

  /* ---- puestos de control / triaje abandonados en esquinas clave de Maipú ---- */
  // (la altura sale del suelo real: 0,15 en vereda, 0,03 en el pasto de la plaza; así nada queda flotando)
  for(const [cx,cz,yaw,med,title,guide] of PUESTOS_CTRL){
    if(free(cx-3.1,cx+3.1,cz-3.1,cz+3.1)){
      take(cx-3.1,cx+3.1,cz-3.1,cz+3.1);
      buildCheckpoint(cx,cz,yaw,med,title,guide,losaEn(cx,cz)||0.15);
    }
  }

  /* ---- marcas pintadas por sobrevivientes con pistas hacia el refugio detrás del Metro ---- */
  for(const [sx,sz,yaw,txt,col,tr] of MARCAS_SOBREV){
    if(free(sx-1.35,sx+1.35,sz-1.35,sz+1.35)){
      take(sx-1.35,sx+1.35,sz-1.35,sz+1.35);
      buildSurvivorSign(sx,sz,yaw,txt,col,tr,losaEn(sx,sz)||0.15);
    }
  }

  /* ---- kioscos cerrados curados cerca de Plaza de Maipú ---- */
  for(const [kx,kz,hz,dir] of KIOSCOS_CURADOS){
    if(free(kx-1.8,kx+1.8,kz-1.8,kz+1.8)){
      take(kx-1.8,kx+1.8,kz-1.8,kz+1.8);
      buildKiosk(kx,kz,hz,dir,losaEn(kx,kz)||0.15,NEON);
    }
  }

  for(const r of MR){const hz=r.ax==="x",major=r.w>=18;
    const polesBySide=[[],[]];
    for(const side of [0,1]){const dir=side?-1:1,curb=side?r.a1:r.a0;
      // (t, off): t a lo largo de la calle; off = metros desde la solera hacia la vereda
      const W=(t,off)=>hz?[t,curb-dir*off]:[curb-dir*off,t];
      const R=(t,off,la,ac)=>{const [x,z]=W(t,off);return hz?[x-la/2,x+la/2,z-ac/2,z+ac/2]:[x-ac/2,x+ac/2,z-la/2,z+la/2];};
      const B=(t,off,y,la,h,ac,key,coll)=>{const [x,z]=W(t,off);box(x,y,z,hz?la:ac,h,hz?ac:la,key,key,!!coll);};
      const S=(t,off,y,la,h,ac,col)=>{const [x,z]=W(t,off);strip(x,y,z,hz?la:ac,h,hz?ac:la,col);};
      const ok=(t,off,la,ac)=>{
        const f=R(t,off,la+0.3,ac+0.3);
        if(!enVereda(f[0],f[1],f[2],f[3])||!free(f[0],f[1],f[2],f[3]))return false; // nada en la calzada ni en bocacalles
        take(f[0],f[1],f[2],f[3]);
        return true;
      };
      let Y=0.15; // altura de la vereda (lotSlab); en el pasto de la plaza baja a 0,03 (se ajusta por objeto)

      /* ---- postes de luz/telecom en ambos lados + maraña de cables longitudinales ---- */
      let prev=null;
      const stepMin=side===0?28:46,stepMax=side===0?36:60;
      // si el sitio cae en una bocacalle o está ocupado, el poste se corre unos metros en vez de saltarse (el tendido sigue)
      for(let t0=r.s0+(side===0?12:24);t0<r.s1-12;t0+=rn(stepMin,stepMax)){
        let t=null;
        for(const dt of [0,4,-4,8,-8,12,-12]){
          const [qx,qz]=W(t0+dt,0.48);
          if(t0+dt>r.s0+2&&t0+dt<r.s1-2&&!nearCross(qx,qz,r)&&Math.hypot(qx,qz)>=36&&ok(t0+dt,0.48,0.42,0.42)){t=t0+dt;break;}
        }
        if(t==null){prev=null;continue;}
        const [x,z]=W(t,0.48);
        const ph=side===0?8.8:8.2;
        S(t,0.48,0,0.3,ph,0.3,0x2a221c);
        S(t,0.48,ph-0.9,0.16,0.12,1.95,0x26201a); // cruceta superior
        S(t,0.48,ph-2.1,0.14,0.1,1.35,0x222026);  // cruceta inferior de telecom
        // transformador cilíndrico / caja eléctrica en algunos postes
        if(rng()<0.28){
          S(t,0.9,ph-2.85,0.62,0.95,0.62,0x3a4048);
          S(t,0.9,ph-2.9,0.66,0.06,0.66,0x1a1c20);
        }
        // cable cortado colgando desde la cruceta inferior (sobre 2,7 m para no estorbar)
        if(rng()<0.22){
          const [cx1,cz1]=W(t+rn(-0.4,0.4),0.85);
          catCable(x,ph-2.1,z,cx1,rn(2.7,3.8),cz1,0.35,0.028,"e|0x0d1018");
        }
        addBox(x,0,z,0.35,ph,0.35,"l");
        polesBySide[side].push({t,x,z,ph});
        if(prev){
          // 3 cables de alta tensión arriba
          for(const w of [-0.82,0,0.82]){
            const [ax_,az_]=W(prev.t,0.48+w),[bx_,bz_]=W(t,0.48+w);
            catCable(ax_,prev.ph-0.85,az_,bx_,ph-0.85,bz_,0.85,0.032,"e|0x090b10");
          }
          // maraña de cables de telecomunicaciones más abajo con flechas distintas
          for(const [w,sag,dy] of [[-0.45,1.25,-2.08],[0.45,1.55,-2.15],[0,1.05,-1.95]]){
            const [ax_,az_]=W(prev.t,0.48+w),[bx_,bz_]=W(t,0.48+w);
            catCable(ax_,prev.ph+dy,az_,bx_,ph+dy,bz_,sag,0.026,"e|0x0d1018");
          }
        }
        prev={t,ph};
      }

      /* ---- mobiliario urbano, paraderos dañados, kioscos cerrados y basura ---- */
      let nextStop=r.s0+rn(38,95);
      for(let t=r.s0+9;t<r.s1-9;t+=rn(8,14)){const [x,z]=W(t,1);if(nearCross(x,z,r)||Math.hypot(x,z)<34)continue;
        {const [yx,yz]=W(t,1.3);Y=losaEn(yx,yz)||0.15;}
        if(t>nextStop){ // paradero de micro (mayoría dañados/post-colapso estilo Santiago)
          if(ok(t,1.45,4.4,2.0)){
            const ad=pk(NEON),dmg=rng()<0.75,lit=rng()<0.48,m="r|"+hx(0x2c3038);
            const [px_,pz_]=W(t,1.3);
            // pilares metálicos
            S(t-1.85,1.95,Y,0.12,2.5,0.12,0x242830);
            S(t+1.85,1.95,Y,0.12,dmg?2.28:2.5,0.12,0x242830);
            S(t-0.35,1.95,Y,0.09,2.5,0.09,0x242830);
            // techo: intacto o chueco/roto con chapa caída
            if(dmg){
              const [rx1,rz1]=W(t-0.85,1.3),[rx2,rz2]=W(t+1.05,1.35);
              box(rx1,Y+2.5,rz1,hz?2.45:1.8,0.12,hz?1.8:2.45,m,m,false);
              rbox(rx2,Y+2.36,rz2,hz?1.95:1.65,0.11,hz?1.65:1.95,rn(-0.18,0.18),"r|"+hx(0x363b44),"r|"+hx(0x1c2026),false);
              // chapa del techo caída junto al paradero
              const [dx_,dz_]=W(t+2.15,0.65);
              rbox(dx_,Y+0.02,dz_,1.1,0.05,0.75,rng()*3,"r|"+hx(0x30343c),null,false);
            }else{
              B(t,1.3,Y+2.5,4.3,0.12,1.8,m);
              B(t,1.3,Y+2.62,4.1,0.06,1.6,"r|"+hx(0x1a1e24));
            }
            // cenefa del paradero (apagada o luz pálida desgastada)
            S(t-(dmg?0.9:0),0.42,Y+2.46,dmg?2.1:4.25,0.08,0.06,lit?ad:0x22262c);
            if(dmg)S(t+1.1,0.42,Y+2.34,1.65,0.07,0.05,0x181c22);
            S(t,2.08,Y+2.46,4.25,0.06,0.06,lit?0x7e9ca4:0x1c2228);
            // panel trasero: vidrio sano o quebrado con restos de cristal en la vereda
            if(dmg){
              B(t-1.15,2.02,Y+0.25,1.35,2.1,0.06,"r|"+hx(0x182028),true);
              B(t+0.25,2.02,Y+0.25,1.0,0.65,0.06,"r|"+hx(0x1e2832),true); // vidrio roto a media altura
              for(let sh=0;sh<4;sh++){
                const [sx_,sz_]=W(t+rn(-0.2,1.1),rn(1.2,2.0));
                topq(sx_,Y+0.025,sz_,rn(0.18,0.42),rn(0.14,0.32),"e|"+hx(0x384a56));
              }
            }else{
              B(t-0.45,2.02,Y+0.25,2.75,2.15,0.06,"r|"+hx(0x182028),true);
            }
            // mapa de recorrido y caja lateral / tótem de paradero estilo Santiago
            S(t-0.95,1.97,Y+1.35,1.1,0.52,0.04,0x141c24);
            S(t-0.95,1.95,Y+1.35,0.85,0.07,0.04,0x7e9ca4);
            B(t+1.35,2.02,Y+0.15,1.15,2.2,0.18,"r|"+hx(0x1c2026),true);
            S(t+1.35,1.91,Y+0.38,0.95,1.72,0.05,lit?dimc(ad,0.55):0x181c22);
            // tótem vertical de parada en la esquina de la solera (cartel mirando hacia la calle, poste detrás)
            S(t-2.15,0.56,Y,0.16,2.52,0.16,0x1c2028);
            if(typeof tsign==="function"&&rng()<0.65){
              const face=hz?(dir>0?"n":"s"):(dir>0?"e":"w");
              const isWarn=rng()<0.38,sw=isWarn?1.5:0.95;
              B(t-2.15,0.45,Y+2.08,sw+0.08,0.54,0.06,"r|"+hx(0x1c2028));
              const [tx_,tz_]=W(t-2.15,0.39);
              tsign(isWarn?pk(WARN):pk(ROUTES),isWarn?"#c9a236":"#"+ad.toString(16).padStart(6,"0"),tx_,Y+2.35,tz_,face,sw,0.48,isWarn?"hazard":"matte");
            }else{
              S(t-2.15,0.56,Y+2.05,0.28,0.55,0.2,lit?ad:0x2e343e);
            }
            const [gx,gz]=W(t+1.35,1.55);
            if(lit){
              glowAt(ad,gx,Y+1.3,gz,1.8,2.0,0.16);
              poolAt(ad,gx,0.18,gz,2.6,2.6,0.10);
              lightAt(ad,gx,Y+1.9,gz,0.32);
            }
            // banca de listones (con un listón faltante si está dañado)
            for(let bi=0;bi<3;bi++){
              if(dmg&&bi===1)continue;
              B(t-0.45,1.45+bi*0.17,Y+0.44,2.2,0.05,0.12,"r|"+hx(0x6a4e36));
            }
            for(const s of [-1.35,-0.45,0.45])B(t+s,1.62,Y,0.08,0.44,0.42,"r|"+hx(0x1c1e26));
            // basurero / bolsas junto al paradero
            if(dmg){
              const [bx_,bz_]=W(t+2.1,1.6);
              rbox(bx_,Y,bz_,0.48,0.34,0.44,rng()*3,"r|"+hx(0x161a20),null,false);
            }
          }
          nextStop=t+rn(major?74:95,major?122:160);continue;}
        const k=rng();
        if(k<0.17){if(!ok(t,0.9,1.4,0.9))continue; // contenedor municipal con ruedas, tapa, asa y franja reflectante
          const col=pk([0x1d4232,0x22344a,0x3a3022]);
          B(t-0.25,0.65,Y,0.12,0.1,0.12,"r|"+hx(0x101014));B(t+0.25,0.65,Y,0.12,0.1,0.12,"r|"+hx(0x101014));
          B(t,0.85,Y+0.08,0.82,0.85,0.68,"r|"+hx(col),true);S(t,0.5,Y+0.68,0.78,0.07,0.03,0xe8c020);
          B(t,0.85,Y+0.93,0.88,0.08,0.74,"r|"+hx(0x16181e));B(t,0.85,Y+1.0,0.28,0.05,0.1,"r|"+hx(0x3a3e48));
          for(let i=rng()*3|0;i>=0;i--){
            const [bx,bz]=W(t+rn(-0.95,0.95),rn(0.35,1.25));
            rbox(bx,Y,bz,rn(0.38,0.55),rn(0.28,0.42),rn(0.38,0.52),rng()*3,"r|"+hx(pk([0x121418,
            0x181c22,0x1c2c20])),null,false);
          }
        }
        else if(k<0.29){if(!ok(t,1.15,2.0,0.7))continue; // banca urbana de listones con apoyabrazos metálicos
          for(const o of [0.95,1.1,1.25])B(t,o,Y+0.44,1.85,0.05,0.11,"r|"+hx(0x6e4e34),true);
          for(const h of [0.64,0.82])B(t,1.35,Y+h,1.85,0.12,0.05,"r|"+hx(0x6e4e34));
          for(const s of [-0.78,0.78]){
            B(t+s,1.12,Y,0.08,0.44,0.48,"r|"+hx(0x1c1e26));
            B(t+s,1.12,Y+0.46,0.06,0.18,0.44,"r|"+hx(0x282c36));
            B(t+s,1.12,Y+0.62,0.08,0.04,0.5,"r|"+hx(0x282c36));
          }
        }
        else if(k<0.37){if(!ok(t,0.55,0.5,0.5))continue; // grifo completo: base, cuerpo, aros, bocas y tuerca
          B(t,0.55,Y,0.36,0.12,0.36,"r|"+hx(0x701614));B(t,0.55,Y+0.12,0.26,0.52,0.26,"r|"+hx(0xa61e1a),true);
          B(t,0.55,Y+0.64,0.3,0.1,0.3,"r|"+hx(0xc8a428));B(t,0.55,Y+0.74,0.14,0.1,0.14,"r|"+hx(0xb0b8c0));
          B(t,0.55,Y+0.44,0.48,0.12,0.14,"r|"+hx(0xa61e1a));B(t,0.55,Y+0.44,0.52,0.08,0.1,"r|"+hx(0xb0b8c0));}
        else if(k<0.44){if(!ok(t,1.2,0.9,0.9))continue; // tambor metálico con aros de refuerzo, brasas y fuego
          const [fx,fz]=W(t,1.2);B(t,1.2,Y,0.62,0.92,0.62,"r|"+hx(0x4a2c1c),true);
          B(t,1.2,Y+0.3,0.65,0.05,0.65,"r|"+hx(0x221a16));B(t,1.2,Y+0.62,0.65,0.05,0.65,"r|"+hx(0x221a16));
          S(t,1.2,Y+0.91,0.54,0.05,0.54,0xff4a10);S(t,1.2,Y+0.96,0.26,0.12,0.26,0xffb830);fireAt(fx,Y+0.94,fz);}
        else if(k<0.58){if(!ok(t,1.4,2.5,1.7))continue; // carga callejera: palets apilados, cajas con marco, neumáticos y cono vial
          for(let i=0;i<2;i++){
            const [px,pz]=W(t+rn(-0.8,0.8),rn(0.8,1.8)),a=rng()*3;
            rbox(px,Y+i*0.14,pz,1.1,0.11,0.9,a,"r|"+hx(0x6a5032),null,false);
          }
          for(let i=1+rng()*3|0;i>0;i--){
            const [bx,bz]=W(t+rn(-1.0,1.0),rn(0.7,2.0)),s=rn(0.38,0.65);
            rbox(bx,Y,bz,s,s*0.85,s,rng()*3,"r|"+hx(pk([0x7a5c38,0x5e462a])),null,false);
          }
          if(rng()<0.55){
            const [nx,nz]=W(t+rn(-0.8,0.8),rn(0.7,1.6));
            rbox(nx,Y,nz,0.72,0.24,0.72,rng()*3,"r|"+hx(0x141518),null,false);
            rbox(nx,Y+0.24,nz,0.44,0.08,0.44,rng()*3,"r|"+hx(0x282b30),null,false);
          }
          if(rng()<0.45){
            const [cx,cz]=W(t+rn(-0.9,0.9),0.45);
            box(cx,Y,cz,0.34,0.05,0.34,"r|"+hx(0xe85a10),null,false);
            box(cx,Y+0.05,cz,0.22,0.48,0.22,"r|"+hx(0xff6a18),null,false);
            strip(cx,Y+0.3,cz,0.24,0.1,0.24,0xf0f4f8);
          }
        }
        else if(k<(major?0.70:0.65)){ // kiosco cerrado estilo Santiago (más frecuente en avenidas anchas)
          if(!ok(t,1.35,2.95,2.3))continue;
          const [kx,kz]=W(t,1.35);
          buildKiosk(kx,kz,hz,dir,Y,NEON);
        }else if(k<0.82&&typeof weedClump==="function"){ // maleza saliendo entre grietas de solera/vereda
          const [wx_,wz_]=W(t,rn(0.32,0.75));
          weedClump(wx_,wz_,Y,rn(0.65,1.05));
        }
      }

      /* ---- alcantarillas con vapor animado y charcos en la calzada ---- */
      for(let t=r.s0+20;t<r.s1-20;t+=rn(26,48)){const o=rn(1.6,r.w/2-1.6),[x,z]=W(t,-o);if(onMR(x,z,r)||onDG(x,z,3))continue;
        steamGrate(x,z,0.036,rng()<0.46);}
      for(let t=r.s0+10;t<r.s1-10;t+=rn(12,24)){const o=rn(0.8,r.w/2-0.8),[x,z]=W(t,-o);if(onMR(x,z,r)||onDG(x,z,3))continue;
        puddleAt(x,0.03,z,rn(1.2,2.8),rn(0.7,1.7),rng()*3,pk([0x142232,0x182638,0x1c2834]));}
    }

    /* ---- cables aéreos cruzando SOBRE la calzada entre postes de veredas opuestas ---- */
    const pA=polesBySide[0],pB=polesBySide[1];
    for(const b of pB){
      let best=null,bd=24;
      for(const a of pA){const d=Math.abs(a.t-b.t);if(d<bd){bd=d;best=a;}}
      if(!best)continue;
      // 2 cables eléctricos + 1 hilo de telecomunicaciones cruzando la avenida en altura segura (> 6.5 m)
      catCable(best.x,best.ph-0.9,best.z,b.x,b.ph-0.9,b.z,major?1.35:0.85,0.03,"e|0x090b10");
      catCable(best.x,best.ph-1.35,best.z,b.x,b.ph-1.35,b.z,major?1.6:1.0,0.026,"e|0x0d1018");
      if(rng()<0.45){
        // caja de empalme colgando en medio del cruce aéreo
        const mx=(best.x+b.x)/2,mz=(best.z+b.z)/2,my=Math.min(best.ph,b.ph)-1.35-(major?1.6:1.0);
        strip(mx,my-0.12,mz,0.34,0.22,0.2,0x1c222c);
      }
    }
  }

  /* ---- alcantarillas con vapor y flechas pintadas hacia el Metro en Pajaritos × 5 de Abril (44, -40) ---- */
  for(const [vx,vz] of [
    [28,-14],[62,-16],[140,-14],[292,-16],[-58,-15],[-78,15],[16,-62],[-16,74],[94,-240],[238,-240]
  ]){
    steamGrate(vx,vz,0.036,true);
  }
  for(const [ax,az,ang] of [
    [-64,17,0],[-18,-17,0],[26,2,Math.PI/2],[36,-24,Math.PI/2],[35,-38,Math.PI/2],
    [76,-17,Math.PI],[140,-17,Math.PI],[220,-17,Math.PI],[312,-18,Math.PI],[44,-120,-Math.PI/2]
  ]){
    groundArrow(ax,az,ang,0xc8bea0,0.044);
  }

  /* ---- semáforos con brazo voladizo + bolardos en las esquinas de cada cruce ---- */
  const SEM=[0xd83428,0xd49628,0x34b864];
  for(const h of MR.filter(r=>r.ax==="x"))for(const v of MR.filter(r=>r.ax==="z")){if(v.c<h.s0||v.c>h.s1||h.c<v.s0||h.c>v.s1)continue;
    const major=h.w>=24||v.w>=24||(h.w>=14&&v.w>=14),ph=major?6.2:5.2,arm=major?4.2:2.7;
    for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const x=sx<0?v.a0-1.3:v.a1+1.3,z=sz<0?h.a0-1.3:h.a1+1.3;
      if(onDG(x,z,1)||!enVereda(x-0.35,x+0.35,z-0.35,z+0.35)||!free(x-0.35,x+0.35,z-0.35,z+0.35))continue;take(x-0.35,x+0.35,z-0.35,z+0.35);
      strip(x,0,z,0.38,0.38,0.38,0x181c22);strip(x,0,z,0.2,ph,0.2,0x242830);addBox(x,0,z,0.34,ph,0.34,"l");
      const bx=x-sx*(arm/2+0.05);strip(bx,ph-0.15,z,arm,0.14,0.14,0x242830);
      const on=rng()<0.38?-1:(rng()<0.55?1:(rng()*3|0)); // muchos apagados o en amarillo intermitente
      const heads=major?[x-sx*(arm-0.35),x-sx*2.1]:[x-sx*(arm-0.35)];
      for(const hx_ of heads){strip(hx_,ph-0.75,z,0.44,1.25,0.4,0x14181c);
        for(let i=0;i<3;i++){
          const yy=ph-0.35-i*0.38;
          strip(hx_,yy,z,0.48,0.22,0.44,i===on?SEM[i]:0x1a1c20);
          if(i===on){
            glowAt(SEM[i],hx_,yy+0.1,z,1.4,1.4,0.28);
            poolAt(SEM[i],hx_,0.18,z,2.1,2.1,0.11);
          }
        }
      }
      if(major){strip(x,3.1,z-sz*0.18,0.34,0.85,0.28,0x14181c);strip(x,3.4,z-sz*0.18,0.36,0.2,0.32,on===2?0x34b864:(on<0?0x1a1c20:0xd83428));}
      // bolardo reflectante en esquina
      const kx=x-sx*0.65,kz=z-sz*0.65;strip(kx,0.15,kz,0.14,0.75,0.14,0x2c3038);strip(kx,0.78,kz,0.16,0.12,0.16,0xc8a434);}}
  /* ---- carteles de avenidas principales (señalética municipal mate, poste detrás del respaldo) ---- */
  if(typeof tsign==="function"){
    for(const [x,z,txt,f] of CARTELES_AV){
      const ox=f==="e"?1:f==="w"?-1:0,oz=f==="n"?1:f==="s"?-1:0;
      strip(x,0,z,0.14,3.65,0.14,0x242830);
      box(x+ox*0.1,3.16,z+oz*0.1,oz?4.3:0.06,0.92,ox?4.3:0.06,"r|"+hx(0x1a2026),"r|"+hx(0x1a2026),false);
      tsign(txt,"#dde4e0",x+ox*0.16,3.62,z+oz*0.16,f,4.2,0.85,"matte");}}
}

function busCorridor(){
  const STOPS=[-490,-320,-140,-68,78,224,370];
  for(const sz of STOPS){
    if(onMR(0,sz,MR[0])||onDG(0,sz,6)||Math.abs(sz)<45)continue;
    const Y=0.42,col=pk([0x7c9ca4,0x629678,0xc89a4c]),dmg=rng()<0.7,lit=rng()<0.52;
    slab(-1.7,1.7,sz-5.2,sz+5.2,0x242830,Y,"f");
    for(const sx of [-1.62,1.62])strip(sx,Y,sz,0.12,0.05,10.2,0xb89630);
    // rampas peatonales escalonadas en ambos extremos (tag "f" para subir sin trabarse)
    for(const dir of [-1,1])for(let k=0;k<4;k++){
      const zA=dir<0?sz-7.0+k*0.45:sz+5.2+(3-k)*0.45,zB=zA+0.45,rh=(k+1)*0.105;
      slab(-1.6,1.6,zA,zB,0x1e2228,Math.min(Y,rh),"f");
    }
    // refugio central sobre el andén (algunos paneles rotos o torcidos)
    for(const zp of [-4.2,0,4.2])strip(0,Y,sz+zp,0.14,2.45,0.14,0x242830);
    if(dmg){
      box(0,Y+2.45,sz-2.1,2.6,0.12,4.8,"r|"+hx(0x2c3038),"r|"+hx(0x1a1e24),false);
      rbox(0.08,Y+2.34,sz+2.2,2.45,0.11,4.2,0.12,"r|"+hx(0x363c44),"r|"+hx(0x1c2026),false);
      strip(-1.26,Y+2.42,sz-2.1,0.06,0.08,4.6,lit?col:0x22262c);strip(1.26,Y+2.42,sz-2.1,0.06,0.08,4.6,lit?col:0x22262c);
      rbox(0.85,Y+0.02,sz+3.4,0.85,0.05,1.25,0.6,"r|"+hx(0x2e343c),null,false);
    }else{
      box(0,Y+2.45,sz,2.6,0.12,9.2,"r|"+hx(0x2c3038),"r|"+hx(0x1a1e24),false);
      strip(-1.26,Y+2.42,sz,0.06,0.08,9.0,lit?col:0x22262c);strip(1.26,Y+2.42,sz,0.06,0.08,9.0,lit?col:0x22262c);
    }
    box(0,Y+0.25,sz-1.8,0.08,dmg?1.15:2.0,3.2,"r|"+hx(0x182028),"r|"+hx(0x182028),true);
    strip(0,Y+1.4,sz-1.8,0.12,0.5,2.4,0x141c24);
    box(0,Y,sz+2.2,0.45,0.44,2.4,"r|"+hx(0x644c36),"r|"+hx(0x644c36),true);
    // tótem de corredor (tenue o apagado)
    box(0,Y,sz+4.8,0.45,2.55,0.45,"r|"+hx(0x1c2026),"r|"+hx(0x1c2026),true);
    strip(0,Y+1.95,sz+4.8,0.5,0.55,0.5,lit?col:0x282e36);
    if(lit){
      glowAt(col,0,Y+2.1,sz+4.8,2.0,2.2,0.18);poolAt(col,0,Y+0.04,sz+2,2.8,3.4,0.10);lightAt(col,0,Y+2.2,sz,0.38);
    }
  }
  for(let t=-560;t<440;t+=12){
    if(Math.abs(t)<26||onMR(0,t,MR[0])||onDG(0,t,5))continue;
    if(STOPS.some(sz=>Math.abs(t-sz)<10.5))continue;
    slab(-1.5,1.5,t-4.5,t+4.5,0x1a2c1e,0.3,"f");
    for(const sx of [-1.42,1.42])strip(sx,0.3,t,0.1,0.04,8.8,0x7e848c);
    if(rng()<0.55)tree(0,t,rng()<0.3?"dead":"lush",0.3);
  }
}

/* Metrorunners · mundo/maipu-lugares.js — continuación de maipu.js. Script clásico: ámbito global compartido; el orden de carga de index.html importa. */
"use strict";
/* ---- Templo Votivo de Maipú: santuario brutalista monumental con columnata alada, campanario-mirador y fortificación ---- */
const CROSS={mats:[]};
function buildTemplo(){
  const C=[-845,20],tx=-890,tz=15;
  const cL=roofKey(0x787d86),cM=roofKey(0x5c606a),cD=roofKey(0x3a3e48),cS=roofKey(0x686c74),cB=roofKey(0x3a332a);
  lotSlab(-985,-705,-95,135,4,0x24282e);

  // ---- explanada ceremonial y escalinata monumental de acceso oriente ----
  topq(tx+92,0.16,tz,64,76,"p|"+hx(0x9ca0a8));
  for(let s=0;s<4;s++){
    const sx=tx+66+s*2.6,sw=4.0,sd=56-s*2.4,sy=0.15,sh=1.35-s*0.32;
    box(sx,sy,tz,sw,sh,sd,cS,cS,false);
  }
  for(const sg of [-1,1]){
    // muretes laterales de la escalinata con pedestales de piedra
    box(tx+71,0.15,tz+sg*29.5,14,2.2,2.4,cM,cL,true);
    box(tx+79,0.15,tz+sg*29.5,2.6,3.4,2.8,cL,cL,true);
    strip(tx+79,3.55,tz+sg*29.5,1.4,0.35,1.4,0xd4b67c);
    if(typeof coneAt==="function")coneAt(0xd4b274,tx+79,3.45,tz+sg*29.5,0.4,2.6,0.09);
    if(typeof poolAt==="function")poolAt(0xd4b274,tx+79,0.19,tz+sg*29.5,5.5,5.5,0.14);
  }

  // ---- columnata alada abrazando la explanada (homenaje a la Columnata de los Héroes) ----
  for(const sg of [-1,1]){
    for(let i=0;i<7;i++){
      const u=i/6,px=tx+56+i*6.8,pz=tz+sg*(31.5+Math.sin(u*1.35)*14.5);
      const dmgWing=sg===1&&i===4;
      const ph=dmgWing?4.6:11.6;
      // pilar acanalado con basa y capitel brutalista
      box(px,0.15,pz,2.2,1.1,2.2,cD,cM,false);
      box(px,1.25,pz,1.55,ph-1.1,1.55,cL,cL,true);
      if(!dmgWing)box(px,ph,pz,2.1,0.7,2.1,cM,cL,false);
      if(i>0){
        const u0=(i-1)/6,px0=tx+56+(i-1)*6.8,pz0=tz+sg*(31.5+Math.sin(u0*1.35)*14.5);
        const mx=(px0+px)*0.5,mz=(pz0+pz)*0.5,L=Math.hypot(px-px0,pz-pz0)+0.9,ang=Math.atan2(-(pz-pz0),px-px0);
        if(sg===1&&(i===4||i===5)){
          // tramo derrumbado de la columnata sur con losa caída y fierros doblados
          rbox(mx,0.2,mz,L*0.82,1.4,2.6,ang+0.18,cM,cD,true);
          rubble(mx,mz,5.5,12);
          if(typeof woodSeg==="function"){
            for(let r=0;r<4;r++)woodSeg(px,4.5,pz,px+(r-1.5)*1.1,6.2+r*0.3,pz+sg*0.8,0.06,0.04,4,roofKey(0x2c2826));
          }
        }else{
          // viga arquitrabe superior continua (sólida vista desde abajo) + cornisa
          rbox(mx,12.2,mz,L,2.1,2.7,ang,cL,cD,false);
          rbox(mx,14.3,mz,L+0.2,0.55,3.2,ang,cM,cD,false);
          if(i%2===1&&typeof poolAt==="function")poolAt(0xb8c2cc,mx,0.19,mz,4.6,4.6,0.09);
        }
      }
    }
  }

  // ---- nave principal de hormigón brutalista con contrafuertes y brecha colapsada ----
  for(const [dx,h] of [[-45,32],[-15,30],[15,14],[45,33]]){
    stack(tx+dx,0.15,tz,30,h,56,cM,cD);
  }
  // bóveda superior y linterna clerestorio escalonada
  stack(tx-15,30.15,tz,64,7.5,40,cM,cD);
  stack(tx-20,37.65,tz,42,6.5,24,cL,cD);
  stack(tx-20,44.15,tz,34,2.8,14,cD,cD);
  stack(tx+45,33.15,tz,24,6.2,38,cL,cD);
  // contrafuertes rítmicos monumentales en ambos costados de la nave + ventanales estrechos
  for(let bx2=tx-56;bx2<=tx+56;bx2+=9.3){
    const inBreach=Math.abs(bx2-(tx+15))<13;
    const rh=inBreach?rn(13,18):33.5;
    for(const sg of [-1,1]){
      box(bx2,0.15,tz+sg*29.4,2.1,rh,3.4,cL,cM,true);
      if(!inBreach){
        box(bx2,rh-1.0,tz+sg*28.2,1.6,7.5,2.4,cM,cD,false);
        // ventanal estrecho de nave entre contrafuertes
        flat(bx2+4.6,7.5,tz+sg*28.12,2.4,20,0.16,"e|"+hx(0x1b242c));
        flat(bx2+4.6,28.5,tz+sg*28.12,2.4,2.8,0.16,"e|"+hx((bx2|0)%2?0x685a40:0x2b3a44));
      }
    }
  }
  // brecha explosiva en nave media: fierros expuestos de hormigón armado, losas rotas y fuego
  if(typeof woodSeg==="function"){
    for(let i=0;i<10;i++){
      const rx=tx+15+rn(-12,12),rz=tz+rn(-22,22);
      woodSeg(rx,14.2,rz,rx+rn(-2.5,2.5),17.5+rn(0,4.5),rz+rn(-2.5,2.5),0.08,0.04,4,roofKey(0x2e2a26));
    }
  }
  rbox(tx+14,14.0,tz-6,12,1.4,9,0.32,cM,cD,false);
  rbox(tx+18,14.0,tz+10,10,1.2,8,-0.45,cL,cD,false);
  rubble(tx+15,tz,14,40,14);rubble(tx+15,tz+34,9,22);fire(tx+15,14,tz,2,true);

  // ---- fachada monumental oriente: pórtico de 5 vanos, gran celosía cruciforme y portón de bronce ----
  // gran alero volado superior (sólido desde abajo) y 6 pilares monumentales del atrio
  box(tx+62.8,31.2,tz,6.4,3.4,54,cL,cD,false);
  box(tx+63.4,34.6,tz,7.2,1.6,56,cM,cD,false);
  for(const pz of [-22,-13.2,-4.4,4.4,13.2,22]){
    box(tx+63.6,0.15,tz+pz,2.6,31.2,2.4,cL,cM,true);
    box(tx+64.8,0.15,tz+pz,0.9,29.5,1.1,cM,cD,false);
  }
  // portal central de bronce patinado y acceso al anexo recorrible
  box(tx+60.6,1.3,tz,1.4,10.8,9.6,cB,cB,false);
  flat(tx+61.35,1.3,tz,0.16,9.4,7.6,"e|"+hx(0x0c0e12));
  for(const dz of [-2.4,0,2.4])box(tx+61.4,1.3,tz+dz,0.22,9.6,0.26,cB,cB,false);
  box(tx+61.4,10.6,tz,0.35,0.55,8.2,cB,cB,false);
  // celosía monumental cruciforme retroiluminada en fachada (16×16 m)
  box(tx+60.3,13.5,tz,1.1,16.4,16.4,cD,cD,false);
  flat(tx+60.9,14.0,tz,0.12,15.2,15.2,"e|"+hx(0x1f2b34));
  // cruz de luz contenida dentro de la celosía de hormigón
  flat(tx+61.0,15.0,tz,0.16,13.2,1.8,"e|"+hx(0x889ca8));
  flat(tx+61.0,22.2,tz,0.16,1.8,10.6,"e|"+hx(0x889ca8));
  for(let zz=-6;zz<=6;zz+=3)box(tx+61.15,13.8,tz+zz,0.55,15.8,0.42,cL,cM,false);
  for(let yy=15.5;yy<=28.5;yy+=3.2)box(tx+61.15,yy,tz,0.55,0.42,15.8,cL,cM,false);
  glowAt(0xb8c8d4,tx+64,6.5,tz,10,10,0.14);
  lightAt(0xc4d0d8,tx+67,9,tz,0.52);
  annex(tx+45,tz,30,58,2,1,0);

  // ---- campanario y mirador monumental de 96 m (silueta escalonada + mirador volado + cruz) ----
  const bx=-935,bz=-28;
  // basamento y fuste acanalado en 3 cuerpos decrecientes con 8 aletas estructurales
  stack(bx,0.15,bz,24,14,24,cM,cD);
  stack(bx,14.15,bz,20,30,20,cM,cD);
  stack(bx,44.15,bz,17.2,22,17.2,cL,cD);
  // aletas verticales brutalistas en las 4 caras del campanario
  for(const sg of [-1,1]){
    for(const off of [-6.5,6.5]){
      box(bx+off,0.15,bz+sg*10.4,1.8,66,2.2,cL,cM,false);
      box(bx+sg*10.4,0.15,bz+off,2.2,66,1.8,cL,cM,false);
    }
    // celosías verticales del campanario
    for(let y=18;y<62;y+=6){
      flat(bx+sg*10.12,y,bz,0.14,4.2,2.4,"e|"+hx(0x1c242b));
      flat(bx,y,bz+sg*10.12,2.4,4.2,0.14,"e|"+hx(0x1c242b));
    }
  }
  // mirador panorámico volado (y = 66..73 m, losa volada sólida desde abajo + ventanas radiales)
  box(bx,65.5,bz,22.4,1.4,22.4,cL,cD,false);
  box(bx,66.9,bz,18.8,4.6,18.8,cD,cD,false);
  for(const sg of [-1,1]){
    flat(bx+sg*9.46,67.5,bz,0.12,3.4,15.6,"e|"+hx(0x2a3c48));
    flat(bx,67.5,bz+sg*9.46,15.6,3.4,0.12,"e|"+hx(0x2a3c48));
    for(let o=-7;o<=7;o+=3.5){
      box(bx+sg*10.5,66.9,bz+o,1.1,4.8,0.8,cL,cM,false);
      box(bx+o,66.9,bz+sg*10.5,0.8,4.8,1.1,cL,cM,false);
    }
  }
  box(bx,71.5,bz,23.2,1.6,23.2,cL,cD,false);
  // linterna superior ahusada hasta la cruz (y = 73..96 m)
  stack(bx,73.1,bz,14.5,14,14.5,cM,cD);
  stack(bx,87.1,bz,11.2,9.2,11.2,cL,cD);
  for(const sg of [-1,1]){
    box(bx+sg*6.2,73.1,bz,1.8,22,2.4,cL,cM,false);
    box(bx,73.1,bz+sg*6.2,2.4,22,1.8,cL,cM,false);
  }
  rubble(bx+14,bz+10,6,14);
  {const g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color:0xd8e0e4,transparent:true,opacity:0.92,fog:false});
   const v=new THREE.Mesh(new THREE.BoxGeometry(2.2,30,2.2),mat);
   v.position.y=15;
   const h=new THREE.Mesh(new THREE.BoxGeometry(18,2.4,2.2),mat);
   h.position.y=21;
   g.add(v,h);
   const gl=glow(0xc8d4dc,32,38,0.28);
   gl.position.y=17;
   g.add(gl);
   g.position.set(bx,96.3,bz);
   scene.add(g);
   CROSS.mats.push(mat,gl.material);
   CROSS.gl=gl;
   if(typeof woodSeg==="function"){
     for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
       woodSeg(bx+sx*4.8,96.2,bz+sz*4.8,bx+sx*0.9,103.5,bz+sz*0.9,0.22,0.14,4,cD);
     }
   }
   lightAt(0xc8d4dc,bx+14,90,bz,0.7);}

  // ---- anillo de fortificación perimetral con dos portones y garitas ----
  const R=118,N=44;for(let i=0;i<N;i++){const t0=i/N*6.283,t1=(i+1)/N*6.283,tm=(t0+t1)/2;if(i===0||i===N-1||i===22)continue;
    const x0=C[0]+R*Math.cos(t0),z0=C[1]+R*Math.sin(t0),x1=C[0]+R*Math.cos(t1),z1=C[1]+R*Math.sin(t1),
    L=Math.hypot(x1-x0,z1-z0)+0.8,ang=Math.atan2(-(z1-z0),x1-x0);
    const br=i%9===4;
    rbox((x0+x1)/2,0,(z0+z1)/2,L,br?2.2:6.5,2.6,ang,roofKey(0x4a4a50),roofKey(0x5a5a60),true);
    if(!br)rbox((x0+x1)/2,6.5,(z0+z1)/2,L+0.1,0.45,3.1,ang,cL,cD,false);
    if(br)rubble((x0+x1)/2,(z0+z1)/2,4,8);
    if(i%7===3)watchtower(C[0]+(R-6)*Math.cos(tm),C[1]+(R-6)*Math.sin(tm),8,i%14===3?-tm+Math.PI/2:null);}
  // pórtico fortificado en acceso oriente
  const gx=C[0]+R,gz=C[1];
  for(const sg of [-1,1])box(gx,0.15,gz+sg*13.5,3.2,8.2,3.2,cM,cD,true);
  box(gx,7.8,gz,3.6,1.6,29.5,cM,cD,false);
  jersey(gx+6,gz-12,gx+6,gz-3);
  jersey(gx+12,gz+3,gx+12,gz+12);
  sandbags(gx-8,gz-12,gx-8,gz-4,3);
  sandbags(gx-8,gz+4,gx-8,gz+12,3);
  wire(gx+18,gz-30,gx+18,gz-14);
  wire(gx+18,gz+14,gx+18,gz+30);
  beam(gx+2,8.8,gz-13.5,1.4,0.95,0.9,0.2);beam(gx+2,8.8,gz+13.5,1.9,0.95,0.9,0.17);
  for(let i=0;i<16;i++){
    const a=rng()*6.283,r=rn(70,105);
    const x=C[0]+Math.cos(a)*r,z=C[1]+Math.sin(a)*r;
    if(Math.hypot(x-tx,z-tz)<62)continue;
    tent(x,z,rn(3.5,5),rn(4,6),pk([0x3a4a5a,0x5a4a3a,0x4a4a4a]),rng()<0.5?"x":"z");
  }
  for(const [x,z] of [[-800,80],[-790,-40],[-760,40]])fire(x,0,z,0.7,false);
  for(let i=0;i<12;i++)crate(C[0]+rn(-100,100),C[1]+rn(-60,90),rn(1.2,2.4),0x3a3040);
  tsign("TEMPLO VOTIVO","#cbd4d8",tx+65.1,33.4,tz,"e",24,3.4,"matte");}

/* ---- patio ferroviario y maestranza (sur-poniente): tren de cercanías, locomotora descarrilada, grúa pórtico, catenarias y cabina ---- */
function buildRail(){
  const x0=-1040,x1=-625;
  MAPLOTS.push([x0,x1,152,288,3]);
  topq((x0+x1)/2,0.03,220,x1-x0,136,roofKey(0x1c1713));
  const RK="r|"+hx(0x6c7078),BAL=roofKey(0x2a2420),STL=roofKey(0x3a4048),STLD=roofKey(0x262a30),CRN=roofKey(0x9a782e);

  // ---- balasto, durmientes, rieles dobles y topes de vía ----
  for(const tz of [177,213,253]){
    topq((x0+x1)/2,0.04,tz,x1-x0,14.5,BAL);
    for(const dz of [-3.5,3.5])box((x0+x1)/2,0.05,tz+dz,x1-x0,0.14,0.2,RK,RK,false);
    for(let x=x0+4;x<x1;x+=2.6)topq(x,0.046,tz,0.45,9.5,roofKey(0x2d2118));
    // tope de vía en ambos extremos del patio
    for(const [tx_,dir] of [[x0+6,1],[x1-6,-1]]){
      box(tx_,0.15,tz,1.6,1.3,4.2,STL,STLD,true);
      box(tx_+dir*0.9,0.75,tz,0.35,0.45,3.6,"e|"+hx(0xb08a2a),"e|"+hx(0xb08a2a),false);
      if(typeof woodSeg==="function"){
        for(const s of [-1.4,1.4])woodSeg(tx_-dir*2.2,0.15,tz+s,tx_,1.25,tz+s,0.12,0.12,4,STLD);
      }
    }
  }

  // ---- pórticos de catenaria con cruces metálicos y cables aéreos colgantes ----
  const gantX=[-1010,-940,-870,-800,-730,-660];
  for(let gi=0;gi<gantX.length;gi++){
    const gx=gantX[gi];
    for(const gz of [162,195,233,268])box(gx,0.15,gz,0.55,9.6,0.55,STL,STLD,true);
    // viga reticular superior continua (sólida desde abajo)
    box(gx,9.1,215,0.55,0.55,107,STL,STLD,false);
    box(gx,9.85,215,0.55,0.35,107,STL,STLD,false);
    for(let gz=166;gz<=264;gz+=6.5)box(gx,9.35,gz,0.24,0.55,0.24,STLD,STLD,false);
    // aisladores colgando sobre cada vía
    for(const tz of [177,213,253])box(gx,8.25,tz,0.28,0.85,0.28,roofKey(0x525c64),STLD,false);
    if(gi>0&&typeof catCable==="function"){
      for(const tz of [177,213,253]){
        catCable(gantX[gi-1],8.35,tz,gx,8.35,tz,0.55,0.032,"e|"+hx(0x1d2126));
        catCable(gantX[gi-1],9.25,tz,gx,9.25,tz,0.95,0.025,"e|"+hx(0x262a30));
      }
    }
  }

  // ---- helper: coche de tren de cercanías con bogies, ventanas embutidas, A/C y pantógrafo ----
  function railCar(cx,cz,a,isCab,cabDir,colBody,colBand){
    const bK=roofKey(colBody),sK=roofKey(colBand),dK=STLD,rK=roofKey(0x464c54);
    const c=Math.cos(a),s=Math.sin(a),P=(lx,lz)=>[cx+c*lx+s*lz,cz-s*lx+c*lz];
    // bogies delanteros y traseros apoyados en los rieles + tanques bajo bastidor
    for(const bx of [-6.4,6.4]){
      const [wx,wz]=P(bx,0);
      rbox(wx,0.16,wz,3.4,0.72,2.6,a,dK,dK,false);
      if(typeof woodSeg==="function"){
        for(const ax of [-1.05,1.05]){
          const [xA,zA]=P(bx+ax,-1.45),[xB,zB]=P(bx+ax,1.45);
          woodSeg(xA,0.52,zA,xB,0.52,zB,0.42,0.42,8,dK);
        }
      }
    }
    rbox(cx,0.35,cz,7.2,0.55,2.3,a,dK,dK,false);
    // carrocería principal: faldón inferior + franja + cuerpo superior + techo biselado
    rbox(cx,0.92,cz,19.4,1.15,3.35,a,bK,rK,true);
    rbox(cx,2.07,cz,19.42,0.38,3.38,a,sK,sK,false);
    rbox(cx,2.45,cz,19.4,1.35,3.35,a,bK,rK,false);
    rbox(cx,3.8,cz,18.8,0.28,2.9,a,rK,dK,false);
    // ventanas oscuras y puertas dobles a ambos costados
    for(const sg of [-1,1]){
      for(let wx=-7.2;wx<=7.2;wx+=2.4){
        const isDoor=Math.abs(wx)===4.8;
        const [px,pz]=P(wx,sg*1.71);
        rbox(px,isDoor?1.15:2.25,pz,isDoor?1.45:1.75,isDoor?2.35:1.15,0.08,a,"e|"+hx(isDoor?0x222830:0x11161c),dK,false);
      }
    }
    // equipos de techo: A/C y pantógrafo plegado
    for(const rx of [-4.2,4.2]){
      const [px,pz]=P(rx,0);
      rbox(px,4.08,pz,3.2,0.48,2.1,a,STL,dK,false);
    }
    if(isCab){
      // cabina frontal con parabrisas, quitapiedras y focos apagados
      const [nx,nz]=P(cabDir*10.05,0);
      rbox(nx,0.95,nz,1.15,2.75,3.1,a,sK,rK,false);
      const [gx2,gz2]=P(cabDir*10.64,0);
      rbox(gx2,2.2,gz2,0.14,1.15,2.5,a,"e|"+hx(0x101820),dK,false);
      rbox(gx2,0.35,gz2,0.55,0.55,2.8,a,dK,dK,false);
      for(const lz of [-0.95,0.95]){
        const [hx_,hz_]=P(cabDir*10.66,lz);
        rbox(hx_,1.45,hz_,0.12,0.28,0.32,a,"e|"+hx(0x888474),dK,false);
      }
    }
  }

  // ---- vía 1 (z=177): convoy suburbano de 6 coches articulados con fuelles ----
  for(let i=0;i<6;i++){
    const x=-998+i*21.0;
    railCar(x,177,0,i===0||i===5,i===0?-1:1,0x586068,0x7c3e32);
    if(i<5)box(x+10.5,1.15,177,1.4,2.45,2.6,STLD,STLD,false);
  }

  // ---- vía 2 (z=213): locomotora diésel pesada + 3 carros estanque + 2 carros plataforma descarrilados ----
  {
    const lx=-918,lz=213;
    // chasis y bogies de 3 ejes de locomotora diésel
    box(lx,0.2,lz,20.4,0.85,3.4,STLD,STLD,true);
    box(lx,1.05,lz,20.8,0.32,3.6,roofKey(0x886a2a),STLD,false);
    // trompa baja delantera + cabina panorámica alta + capó largo de motores y radiadores
    box(lx+7.8,1.37,lz,4.2,1.65,2.9,roofKey(0x7c4a26),STLD,false);
    box(lx+4.0,1.37,lz,3.6,2.95,3.3,roofKey(0x3a444e),STLD,false);
    flat(lx+5.85,2.9,lz,0.12,1.1,2.7,"e|"+hx(0x151e26));
    box(lx-3.4,1.37,lz,11.2,2.55,2.5,roofKey(0x7c4a26),STLD,false);
    box(lx-3.4,3.92,lz,9.6,0.45,2.1,STLD,STLD,false);
    for(const ex of [-0.5,-5.5])box(lx+ex,4.37,lz,0.65,0.65,0.65,STLD,STLD,false);
    if(typeof woodSeg==="function"){
      for(const sg of [-1,1])woodSeg(lx-9.8,2.25,lz+sg*1.72,lx+9.8,2.25,lz+sg*1.72,0.045,0.045,4,CRN);
    }
  }
  // 3 carros estanque presurizados (cilindro horizontal de 10 caras sobre cunas y bogies)
  for(let i=0;i<3;i++){
    const tx_=-892+i*21.0,tz_=213;
    box(tx_,0.2,tz_,18.2,0.75,2.9,STLD,STLD,true);
    for(const sx of [-5.8,5.8])box(tx_+sx,0.95,tz_,1.2,0.9,2.6,STL,STLD,false);
    if(typeof woodSeg==="function"){
      woodSeg(tx_-8.2,2.35,tz_,tx_+8.2,2.35,tz_,1.42,1.42,10,roofKey(i===1?0x585c62:0x30353c));
    }else box(tx_,1.1,tz_,16.4,2.5,2.8,STL,STLD,false);
    box(tx_,3.65,tz_,1.4,0.55,1.4,STLD,STLD,false);
    box(tx_,2.3,tz_+1.46,12.5,0.32,0.1,"e|"+hx(0x9a782c),STLD,false);
  }
  // 2 carros plataforma descarrilados con cañerías volcadas e incendio
  for(let i=0;i<2;i++){
    const fx=-824+i*22.5,fz=215.5+i*3.4,fa=0.18+i*0.16;
    rbox(fx,0.2,fz,18.4,0.95,3.3,fa,STLD,roofKey(0x46382c),true);
    if(typeof woodSeg==="function"){
      const c=Math.cos(fa),s=Math.sin(fa);
      for(let p=-1;p<=1;p++){
        woodSeg(fx-c*7+s*(p*0.75),1.45,fz+s*7+c*(p*0.75),fx+c*7+s*(p*0.75),1.45,fz-s*7+c*(p*0.75),0.32,0.32,6,roofKey(0x5a3e30));
      }
    }
    if(i===1)fire(fx+2,1.6,fz+1,1.6,true);
  }

  // ---- vía 3 (z=253): contenedores intermodales corrugados apilados + grúa pórtico monumental ----
  const cPal=[0x6b3a28,0x2f4354,0x46523a,0x7a5c32,0x4c3a3a,0x34464a];
  for(let i=0;i<9;i++){
    const cx_=-1012+i*18.5,ck=roofKey(cPal[i%cPal.length]),dk=roofKey(dimc(cPal[i%cPal.length],0.7));
    stack(cx_,0.15,253,15.6,3.1,3.1,ck,dk);
    // costillas estructurales y barras de cierre en los contenedores
    for(let rx=-7.2;rx<=7.2;rx+=2.4)box(cx_+rx,0.2,253,0.18,3.0,3.22,dk,dk,false);
    if(i===2||i===5||i===7){
      const ck2=roofKey(cPal[(i+3)%cPal.length]),dk2=roofKey(dimc(cPal[(i+3)%cPal.length],0.7));
      stack(cx_+rn(-1.2,1.2),3.25,253,12.4,3.0,3.0,ck2,dk2);
    }
  }
  // GRÚA PÓRTICO FERROVIARIA monumental cruzando vías 2 y 3 (x = -825, z = 203..263, altura 16.5 m)
  {
    const cx=-825,zN=203,zS=263,H=16.2;
    for(const gz of [zN,zS]){
      box(cx,0.15,gz,9.2,1.3,1.8,STLD,STLD,true);
      if(typeof woodSeg==="function"){
        woodSeg(cx-3.8,1.3,gz,cx-1.2,H-1.2,gz,0.42,0.32,6,CRN);
        woodSeg(cx+3.8,1.3,gz,cx+1.2,H-1.2,gz,0.42,0.32,6,CRN);
        woodSeg(cx-2.6,H*0.52,gz,cx+2.6,H*0.52,gz,0.22,0.22,4,CRN);
      }else{
        box(cx-2.5,1.3,gz,0.8,H-2.5,0.8,CRN,STLD,true);
        box(cx+2.5,1.3,gz,0.8,H-2.5,0.8,CRN,STLD,true);
      }
    }
    // doble viga puente superior (sólida vista desde abajo) + carro rodante + cabina operador + gancho/spreader
    box(cx-1.25,H-1.4,233,0.95,1.85,64,CRN,STLD,false);
    box(cx+1.25,H-1.4,233,0.95,1.85,64,CRN,STLD,false);
    for(let zz=206;zz<=260;zz+=6)box(cx,H-0.1,zz,3.2,0.35,0.45,STLD,STLD,false);
    // carro y cabina suspendida sobre vía 3
    box(cx,H-2.1,246,3.8,0.8,4.6,STLD,STLD,false);
    box(cx+2.2,H-4.2,246,2.1,2.2,2.8,CRN,STLD,false);
    flat(cx+2.2,H-3.9,247.45,1.6,1.2,0.1,"e|"+hx(0x887654));
    // cables de izaje y marco spreader bajando sobre contenedor
    if(typeof woodSeg==="function"){
      for(const [dx,dz] of [[-1.1,-2.2],[1.1,-2.2],[-1.1,2.2],[1.1,2.2]]){
        woodSeg(cx+dx*0.5,H-2.1,246+dz*0.5,cx+dx,8.8,246+dz,0.045,0.045,4,STLD);
      }
    }
    box(cx,8.2,246,2.8,0.65,6.2,CRN,STLD,false);
    blinker(cx,H+1.2,zN,0xc84828,1.5);blinker(cx,H+1.2,zS,0xc84828,1.5);
  }

  // ---- galpones de ladrillo de la Maestranza (z=282) con pórticos de acero y linternas de techo ----
  for(const x of [-990,-930,-870]){
    edificio(x,282,40,10,1,"n",{fh:6.85,kind:"hall",roof:"none",mat:"brick"});
    gable(x,7,282,41,11,2.8,roofKey(0x6e3224),true);
    // linterna de ventilación sobre la cumbrera + pilastras de refuerzo + pórtico metálico de acceso
    box(x,9.5,282,28,1.25,2.6,STLD,roofKey(0x52281e),false);
    for(let px=x-18;px<=x+18;px+=9)box(px,0.15,276.8,0.75,7.0,0.65,roofKey(0x4a2a22),STLD,false);
    box(x,5.6,276.6,12.5,0.85,0.9,STL,STLD,false);
    box(x+14,9.2,282,0.9,3.8,0.9,STLD,STLD,false);
  }
  tsign("MAESTRANZA · PATIO FERROVIARIO","#c8a45c",-930,6.2,276.1,"s",20,2.2,"matte");

  // ---- estanque ferroviario de agua elevado (x=-1024, z=268) ----
  {
    const wx=-1024,wz=268;
    if(typeof woodSeg==="function"){
      for(const [dx,dz] of [[-2.1,-2.1],[2.1,-2.1],[-2.1,2.1],[2.1,2.1]]){
        woodSeg(wx+dx,0.15,wz+dz,wx+dx*0.75,9.2,wz+dz*0.75,0.22,0.18,5,STLD);
      }
      woodSeg(wx,9.4,wz,wx,14.2,wz,3.1,3.1,10,STL);
      woodSeg(wx,14.2,wz,wx,16.2,wz,3.35,0.2,10,roofKey(0x542c22));
    }else{
      stack(wx,0.15,wz,5,14,5,STL,STLD);
    }
    box(wx,9.0,wz,6.8,0.45,6.8,STLD,STLD,false);
    addBox(wx,0.15,wz,5.2,9.2,5.2,"b");
  }

  // ---- cabina de señales ferroviaria en altura (x=-674, z=162) + semáforo de vía ----
  {
    const sx=-674,sz=162;
    stack(sx,0.15,sz,9.2,4.4,6.4,roofKey(0x5a342a),STLD);
    box(sx,4.55,sz,10.2,3.4,7.4,roofKey(0x3a3630),STLD,false);
    for(const sg of [-1,1]){
      flat(sx,5.4,sz+sg*3.76,8.8,1.8,0.12,"e|"+hx(0x302e26));
      flat(sx+sg*5.16,5.4,sz,0.12,1.8,5.8,"e|"+hx(0x302e26));
    }
    gable(sx,7.95,sz,11.0,8.2,1.8,roofKey(0x4c2b22),true);
    tsign("CABINA DE SEÑALES","#c9a236",sx,4.15,sz+3.35,"n",7.8,1.1,"hazard");
    lightAt(0xd4a864,sx,6.2,sz+4.4,0.34);
    // mástil semafórico ferroviario con reflector
    box(sx-6.5,0.15,sz+4.5,0.45,10.5,0.45,STLD,STLD,true);
    box(sx-6.5,9.2,sz+4.5,1.2,2.2,0.5,STLD,STLD,false);
    blinker(sx-6.5,9.8,sz+4.8,0xd43828,1.6);
    beam(sx-6.5,10.4,sz+4.5,2.6,0.95,0.9,0.18);
  }

  for(const [x,z] of [[-700,230],[-760,190],[-830,265]])rubble(x,z,6,14);
  if(typeof weedClump==="function"){
    for(const [x,z] of [[-720,168],[-840,188],[-960,242],[-780,264],[-660,246]])weedClump(x,z,0.06,1.25);
  }
  fire(-700,0,232,1.4,true);
}
/* ---- manzanas de Monumento con 5 de Abril: centro comercial, urgencias y la torre ---- */
function buildCentro(){
  /* ---- CENTRO COMERCIAL: arquitectura post-apocalíptica orgánica (cajones luminosos rotos, locales saqueados, Cruz Verde física) ---- */
  lotSlab(-139,-24,-146,-28,0);edificio(-81.5,-90,100,90,5,"n",{fh:4.0,kind:"shop",mat:"conc"});
  const kMStl=roofKey(0x242a32),kMStlD=roofKey(0x161a20),kMRust=roofKey(0x4a3428),kMPan=roofKey(0x3a4048);
  // cornisas metálicas desgastadas
  flat(-81.5,19.7,-44.85,100.4,0.42,0.24,"e|"+hx(0x46525c));
  flat(-81.5,14.2,-44.85,100.4,0.22,0.22,"e|"+hx(0x6e4c36));
  flat(-81.5,0.2,-44.85,100.4,0.28,0.22,"e|"+hx(0x2a2e34));
  // celosías verticales y paneles de revestimiento parcialmente desprendidos en pisos superiores
  for(let x=-128;x<=-35;x+=3.2){
    if(Math.abs(x+81.5)<13)continue;
    box(x,5.2,-44.65,0.24,13.8,0.52,kMStl,kMStlD,false);
  }
  for(const [px,py,pw,ph] of [[-116,14.8,11,4.2],[-102,14.8,9,4.2],[-59,14.8,10,4.2],[-45,14.8,11,4.2]]){
    box(px,py,-44.68,pw,ph,0.28,kMPan,kMStlD,false);
  }
  // portal central acristalado en penumbra + estructura superior de cajas luminosas dañadas (sin letrero gigante falso)
  for(const sx of [-94,-69])box(sx,0.15,-44.3,0.75,19.2,0.9,kMStlD,kMStlD,true);
  flat(-81.5,11.6,-44.65,24.2,9.2,0.16,"e|"+hx(0x18222a));
  for(let y=6.8;y<=16.4;y+=3.2)strip(-81.5,y,-44.52,24.4,0.16,0.24,y===10?0x8c7044:0x323a42);
  // bastidor de acero del coronamiento central con 5 casetes luminosos (3 apagados/rotos, 1 colgando chueco, 1 con luz agonizante)
  box(-81.5,15.35,-44.32,25.6,3.4,0.48,kMStlD,kMStl,false);
  for(let ci=0;ci<5;ci++){
    const cx=-91.5+ci*5.0,alive=ci===3,broken=ci===1;
    if(broken){
      // panel roto y descolgado en diagonal
      woodSeg(cx-1.9,18.2,-44.0,cx+1.6,15.9,-43.78,0.24,0.24,4,kMRust);
      box(cx,16.1,-44.18,4.1,2.45,0.18,kMStlD,kMStlD,false);
    }else{
      box(cx,15.68,-44.04,4.25,2.75,0.28,kMStl,kMStlD,false);
      flat(cx,15.86,-43.88,3.75,2.35,0.08,"e|"+hx(alive?0x7a6440:0x161a20));
      if(alive)glowAt(0xc49c60,cx,17.0,-43.4,4.8,3.0,0.10);
    }
  }
  // marquesina volada de acceso comercial sobre la vereda (z = -44.8 a -40.0) con bajadas de agua y pendón rasgado
  box(-81.5,4.3,-42.4,96,0.46,4.8,kMStl,kMStlD,false);
  strip(-81.5,4.28,-40.02,96.2,0.16,0.18,0x6a4032);
  strip(-81.5,4.72,-40.02,96.2,0.12,0.16,0x424e58);
  for(const px of [-126,-110,-94,-69,-53,-37]){
    const lit=px===-94||px===-69||px===-37;
    box(px,0.15,-40.5,0.44,4.15,0.44,kMStl,kMStlD,true);
    strip(px,4.12,-42.3,0.9,0.08,0.9,lit?0xcfb27c:0x24262a);
    if(lit&&typeof coneAt==="function")coneAt(0xd4ae6c,px,4.08,-42.3,0.32,2.1,0.09);
    if(lit&&typeof poolAt==="function")poolAt(0xd4ae6c,px,0.19,-42.3,3.8,3.2,0.13);
    if(typeof puddleAt==="function")puddleAt(px+1.5,0.18,-38.8,2.2,1.3,0.2,0x18222c);
  }
  // pendón promocional viejo y rasgado colgando chueco desde un pilar de la marquesina
  woodSeg(-93.7,4.2,-40.1,-93.2,1.7,-39.95,0.42,0.28,4,roofKey(0x5a2e2c));
  woodSeg(-93.9,4.2,-40.15,-92.9,4.2,-40.15,0.06,0.06,4,kMRust);
  // bolardos metálicos frente al ingreso central (uno doblado por impacto)
  for(const bx of [-88,-84.8,-78.2,-75])box(bx,0.16,-38.2,0.22,0.88,0.22,kMStl,kMRust,true);
  woodSeg(-81.5,0.16,-38.2,-80.7,0.68,-37.9,0.12,0.12,6,kMRust);
  // 4 locales flanqueando el acceso + acceso central acristalado saqueado (sin carteles con texto falso)
  storeBay(-120.0,-44.92,"n",14.2,{noAwning:true,fascia:false,awning:0x2b3640,shut:0.46,boarded:true,boardX:-2.4});
  storeBay(-100.8,-44.92,"n",14.2,{noAwning:true,fascia:false,awning:0x4a2a2e,shut:0.68,kind:"blade"});
  // acceso principal al atrio central (-81.6): puertas correderas rotas, tótem de directorio caído y vitrina abierta
  box(-81.6,0.18,-44.6,15.2,3.85,0.3,kMStlD,kMStl,false);
  flat(-81.6,0.22,-44.44,13.6,3.45,0.08,"e|"+hx(0x0f141a));
  for(const dx of [-86.2,-77.0])box(dx,0.18,-44.45,0.18,3.6,0.24,kMStl,kMStlD,false);
  box(-83.4,0.18,-42.2,1.65,0.46,0.85,kMStl,kMRust,true); // directorio metálico volcado
  storeBay(-62.4,-44.92,"n",14.2,{noAwning:true,fascia:false,awning:0x22382c,shut:0.56,boarded:true,boardX:2.0});
  bladeCross(-62.4,4.55,-39.96,"n",false); // Cruz Verde física en la marquesina de la farmacia del mall
  storeBay(-43.2,-44.92,"n",14.2,{noAwning:true,fascia:false,awning:0x583a28,shut:0.34,lit:true,kind:"cafe"});
  // cenefa superior de marquesina con bastidores metálicos vacíos y uno roto
  for(const fx of [-120,-100.8,-62.4,-43.2]){
    box(fx,4.78,-40.12,8.4,0.92,0.26,kMStlD,kMStl,false);
    box(fx,4.88,-39.98,7.8,0.68,0.08,roofKey(fx===-62.4?0x1f3228:0x22262c),kMStlD,false);
  }
  rubble(-128,-50,7,18);
  fire(-128,14,-60,1.6,true);
  jersey(-139,-30,-100,-30);
  beam(-40,14.6,-60,2.4,1.0,1.0,0.15);

  /* ---- URGENCIAS: marquesina de ambulancias y triaje, celosías clínicas y Cruz Verde (#38ff80) ---- */
  lotSlab(-139,-24,28,130,0);edificio(-81.5,90,96,54,6,"s",{fh:3.8,kind:"hosp",mat:"stuc",col:0xd6dada});
  for(let x=-126;x<=-37;x+=3.4){
    if(Math.abs(x+81.5)<14)continue;
    box(x,5.4,62.55,0.22,16.2,0.5,"r|"+hx(0xaab4b8),"r|"+hx(0x8e989c),false);
  }
  // banda clínica discreta en verde salud y acero (sin franja cian neón)
  flat(-81.5,22.4,62.45,96.4,0.26,0.24,"e|"+hx(0x3a9a64));
  flat(-81.5,5.15,62.45,96.4,0.18,0.22,"e|"+hx(0x3e4c50));
  // marquesina proyectada de ingreso de ambulancias y triaje (z = 62.4 hacia 55.6)
  box(-81.5,4.45,59.0,46,0.5,6.8,"r|"+hx(0xc8d0d2),"r|"+hx(0xacb6ba),false);
  strip(-81.5,4.52,55.58,46.2,0.2,0.16,0x38c870);
  strip(-81.5,4.88,55.58,46.2,0.1,0.14,0x445056);
  for(const px of [-103,-90,-73,-60]){
    box(px,0.15,56.2,0.48,4.3,0.48,"r|"+hx(0x283236),"r|"+hx(0x1c2428),true);
    strip(px,0.65,56.2,0.52,0.14,0.52,0x3ca868);
    strip(px,4.35,58.8,1.2,0.08,1.2,0xcce0dc);
    if(typeof coneAt==="function")coneAt(0xb0d8cc,px,4.3,58.8,0.34,2.2,0.10);
    if(typeof poolAt==="function")poolAt(0x98cbb8,px,0.19,58.8,4.0,3.6,0.14);
  }
  // vitrinas de recepción en luz de emergencia tenue
  for(const vx of [-114,-96,-67,-49]){
    flat(vx,0.45,62.5,11.4,3.1,0.1,"e|"+hx(0x1b2c2a));
    strip(vx,3.6,62.42,11.6,0.1,0.14,0x489a6c);
  }
  if(typeof puddleAt==="function")for(const px of [-96,-81,-66])puddleAt(px,0.18,53.2,2.5,1.4,0.3,0x182624);
  box(-81.5,18.9,62.45,20.4,3.4,0.22,"r|"+hx(0x1e2828),"r|"+hx(0x141c1c),false);
  tsign("URGENCIAS","#58c484",-81.5,20.6,62.3,"s",20,3.1,"matte");
  sign("cross","#38ff80",-40,20.5,62.3,"s",5.2,5.2);
  sign("cross","#38ff80",-123,20.5,62.3,"s",5.2,5.2);
  for(const x of [-125,-108,-55,-38]){tent(x,42,7,8,0xc4c8cc);strip(x,2.75,42,1.6,0.2,0.4,0x38d878);}
  sandbags(-139,32,-110,32,2);sandbags(-53,32,-24,32,2);
  lotSlab(-139,-24,-296,-162,0);LOTE="|torre";buildTorre();LOTE="";
  for(const s of [-1,1])sign("cross","#38ff80",TW.x+s*22.1,30,TW.z,s<0?"w":"e",6,6);
  for(const [x,z] of [[-130,-290],[-34,-290],[-130,-170]])tree(x,z,"lush");}
/* ---- bordes del mundo: muros y horizonte ---- */
function buildRim(){arqRim();}

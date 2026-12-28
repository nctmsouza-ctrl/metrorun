/* Metrorunners · js/juego/personajes-muro.js — contra una pared en el aire: las suelas y una palma en el muro, el arma abrazada, y al saltar empuja con las piernas mientras se da vuelta.
   K.mur · t: s tocando la pared · w: cuánto manda la mano · nx, nz: hacia dónde mira la pared · sale: saltó desde ella y todavía gira.
   Solo dibujo. Los números, en CONFIG.muro. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const MUR_=CONFIG.muro,muroNuevo=K=>K.mur||(K.mur={t:0,w:0,fuera:0,sale:false,lado:1});
const muroToca=s=>!!s.wallTouch&&!s.onGround&&s.trepa==null&&!s.inmovil;
// el pie en la pared: a "alto" m de la cadera y pegado al muro. La rodilla sale sola
function muroPie(K,TJ,l,alto,incl){
  const s=l==="R"?1:-1,V0=MUR_.radio+MUR_.aparta-0.1,dy=alto+4*V,dz=-V0,d=clamp(Math.hypot(dy,dz),0.16,30*V),r=piernaIK(0,dy,dz,d,1);
  TJ["th"+l+"X"]=r.X-incl;TJ["kn"+l]=r.kn;TJ["an"+l]=clamp(r.kn-r.X+1.05,-0.6,0.75);TJ["th"+l+"Z"]=s*MUR_.separa;TJ["to"+l]=0.3; // la planta mira al muro hasta donde da el tobillo
}
function muroPose(s,K,TJ){
  const M=muroNuevo(K),C=MUR_,g=C.choca*Math.exp(-M.t/C.dura)*Math.min(1,M.t/0.05),baja=clamp(-s.vy/3.5,0,1),f=M.t*C.ritmo,pa=x=>Math.max(0,Math.sin(x))*C.sube*baja; // resbalando, los pies se acomodan uno a la vez
  muroPie(K,TJ,"L",C.pies[0]+g+pa(f),0);muroPie(K,TJ,"R",C.pies[1]+g+pa(f+Math.PI),0);
  TJ.spRX=C.tronco[0]-g*0.8;TJ.chRX=C.tronco[1]-g*0.8;TJ.hdRX=C.tronco[2];TJ.hdRY=-0.35*baja;TJ.chRY=-0.14;TJ.hipsRY=0.08*Math.sin(f)*baja;TJ.hipsRZ=0.05*Math.cos(f)*baja;
  TJ.shLX=2.1;TJ.elL=0.9;TJ.shLZ=-0.35;TJ.shRX=0.45;TJ.elR=1.5;TJ.shRZ=0.3;TJ.hair=0.5*baja-0.1;
}
// s.face da la vuelta en un cuadro al saltar: el cuerpo gira desde donde estaba. null: la pared no tiene nada que decir
function muroGira(s,dt,K,q){
  const M=muroNuevo(K),fp=K===CUERPO&&FPC.on,si=!fp&&muroToca(s);
  M.ap=(M.ap||0)+((si?1:0)-(M.ap||0))*(1-Math.exp(-(si?20:9)*dt));if(M.ap<0.01)M.ap=0;else{K.player.position.x+=M.nx*MUR_.aparta*M.ap;K.player.position.z+=M.nz*MUR_.aparta*M.ap;} // el dibujo se aparta del muro: con la cadera pegada no caben los muslos
  if(fp){M.t=0;M.sale=false;return null;}
  if(si){M.t+=dt;M.fuera=0;M.sale=false;M.nx=s.wallNx;M.nz=s.wallNz;M.vis=s.face;q.off=0;return 0;}
  if(M.t>0){ // el salto sale hasta 0,14 s después de soltar la pared (s.wallT): se espera a ver si s.face da la vuelta
    const d=giroCorto(s.face-M.vis);M.sale=!s.onGround&&!s.inmovil&&s.trepa==null&&Math.abs(d)>0.6;M.fuera+=dt;
    if(M.sale){M.t=0;M.lado=Math.abs(d)>2.8?(s.lead>0?1:-1):Math.sign(d);}else{M.vis=s.face;if(M.fuera>0.2||s.onGround)M.t=0;}
  }
  if(!M.sale)return null;
  let d=giroCorto(s.face-M.vis);if(d*M.lado<-2)d+=M.lado*Math.PI*2;const m=MUR_.gira*dt;M.vis+=clamp(d,-m,m);
  if(Math.abs(d)<=m||s.sliding||s.inmovil||s.flipT>0||s.trepa!=null){M.sale=false;q.off=0;return null;}
  q.off=giroCorto(M.vis-s.face);s.turnV=s.bank=s.acc=0;return q.off;
}
// recién salido: las piernas siguen estiradas contra la pared, que va quedando atrás a medida que gira
function muroSale(s,K,TJ){
  const M=K.mur;if(!M||!M.sale)return;const o=K.qb.off,w=suave(clamp((Math.abs(o)-0.3)/1.4,0,1)),c=-Math.cos(o),e=-Math.sin(o),E=MUR_.empuja; // o: lo que falta por girar; la pared queda a esa misma vuelta, por detrás de s.face
  for(const [l,k] of [["L",0],["R",1]]){TJ["th"+l+"X"]=lerp(TJ["th"+l+"X"],E[k]*c,w);TJ["th"+l+"Z"]=lerp(TJ["th"+l+"Z"],E[k]*e*0.8,w);TJ["kn"+l]=lerp(TJ["kn"+l],MUR_.dobla,w);TJ["an"+l]=lerp(TJ["an"+l],-0.5,w);}
  TJ.spRX=lerp(TJ.spRX,MUR_.echa*c,w);TJ.chRX=lerp(TJ.chRX,MUR_.echa*c,w);TJ.chRY+=M.lado*0.35*w;TJ.hdRY+=M.lado*0.5*w;
}
// la palma izquierda en la pared, arrastrándose con el cuerpo
const _muW=new THREE.Vector3(),_muA=new THREE.Vector3(),_muB=new THREE.Vector3(),_muQ=new THREE.Quaternion();
function muroMano(s,K,dt){
  const M=K.mur;if(!M||K.bulto||K===CUERPO&&FPC.on)return;const si=muroToca(s);M.w+=((si?1:0)-M.w)*(1-Math.exp(-(si?22:16)*dt));if(M.w<0.02){M.w=0;return;}if(!si&&!M.sale)return;
  const e=K.alto||1,p=MUR_.palma,D=MUR_.radio+MUR_.aparta*M.ap-p[2],P=K.player.position,nx=M.nx,nz=M.nz;K.player.updateMatrixWorld(true);K.armL.sh.getWorldPosition(_muW);
  _muA.set(P.x-nx*D,_muW.y+p[1]*e,P.z-nz*D);const lx=-nz,lz=nx; // lx, lz: hacia la izquierda de quien mira la pared
  _muA.x+=lx*p[0]*e;_muA.z+=lz*p[0]*e;ragMarco(_muQ,_muB.set(-lx*0.25,-1,-lz*0.25).normalize(),_muW.set(-nx,0,-nz));
  tirAlcanza(K,-1,_muA,_muQ,[0.75,-0.55,0.35],M.w,null,1,null,0.95);MANOS.pide(K,-1,"palma",M.w);
}

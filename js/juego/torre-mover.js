/* Metrorunners · js/juego/torre-mover.js — las dos formas de subir la Torre sin corriente: por la escala de la fachada y por el hueco del ascensor.
   Mientras duran reemplazan a la física. Todo el estado son números dentro del estado del jugador (trF… y hu…): así viaja por la red, el servidor
   corre lo mismo y la predicción acierta. Sin pantalla: lo que se ve está en avanzadas-vista.js. Script clásico: el orden de carga de index.html importa. */
"use strict";
// trF: 0 no trepa · 1 se acomoda al pie de la escala · 2 en la escala, manda el jugador · 3 pasa el borde a la azotea · 4 de la azotea a la escala
const TREPA_FASE=[null,"entra","escala","sale","baja"];
const TREPA_SUBE=90001,TREPA_BAJA=90002; // comandos "usar" de la red. Cada escala usa dos: + 2 por su número
const TREPAS=[{get q(){return CONFIG.avanzadas.torre.trepa;},get techo(){return CONFIG.avanzadas.torre.techo;}}]; // las escalas del mapa: {q, techo}. s.trN dice cuál se está usando
if(LIN_ON)TREPAS.push({q:LIN_.escala,techo:LIN_.escala.techo}); // la del mall chico, para «La línea»
const TREPA_TOPE=0.3; // m sobre el techo donde suelta la escala y pasa el borde
const trepaComando=n=>n>=TREPA_SUBE&&n<TREPA_SUBE+2*TREPAS.length;
const torreGiro=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)); // por el lado corto
const trepaSuave=u=>u*u*(3-2*u);
const torreOcupado=s=>s.trF>0||s.huT>0||s.tiZ>0||s.gaF>0;
function torreSuelta(s){s.trF=s.trU=s.huT=s.tiZ=s.gaF=0;s.trepa=null;}
// a dónde deja el ascensor (o el hueco) en el piso k: [x, y, z, giro]
function torrePiso(k){const antes=tpCaptura;tpCaptura=[];try{irPiso(k);return tpCaptura[0];}finally{tpCaptura=antes;}}
// escala de la fachada: hacia dónde mira el que trepa (g; sin "giro", al sur) y dónde llega arriba
const trepaDe=q=>{const g=q.giro??Math.PI;return {g,fx:-Math.sin(g),fz:-Math.cos(g),xT:q.xTecho??q.x};};
// d: 1 desde la calle, -1 desde la azotea · n: cuál escala. Devuelve false si no está donde parte
function trepaEmpezar(s,d,n=0){
  const C=TREPAS[n],q=C.q,y=d>0?0:C.techo;
  if(torreOcupado(s)||Math.hypot(s.x-(d>0?q.x:trepaDe(q).xT),s.z-(d>0?q.z:q.zTecho))>3.4||Math.abs(s.y-y)>2.5)return false;
  Object.assign(s,{trF:d>0?1:4,trU:0,trH:d>0?0.17:C.techo+TREPA_TOPE,trX:s.x,trY:s.y,trZ:s.z,trG:s.face,trA:0,trN:n,trepa:0});
  s.sliding=s.sigilo=s.camina=false;s.dashT=s.slideT=s.flipT=0;sfx("clava");
  return true;
}
// carga: lleva una batería en las manos, y se demora más
function huecoEmpezar(s,k,carga){
  if(torreOcupado(s)||k<0||k>MT.NF)return false;
  const h=CONFIG.avanzadas.hueco,aca=MT.piso(s.y);
  s.huK=k;s.huT=1e-4;s.huD=(k>aca?h.sube:h.baja)*(carga?h.conCarga:1);sfx("clava");
  return true;
}
// un paso; devuelve true si se hizo cargo del movimiento
function torreMover(s,dt,inp,voc){
  habTiempos(s,dt); // aquí y no en la física: por esta función se pasa en todos los pasos, con y sin red
  if(s.tiZ>0)return cuerdaPaso(s,dt,inp); // colgado de una tirolesa (habilidades.js)
  if(s.gaF>0)return ganchoPaso(s,dt,inp); // volando con el gancho (gancho.js)
  if(s.huT>0)return huecoPaso(s,dt);
  if(!(s.trF>0))return false;
  if(s.hp<=0||s.inmovil){torreSuelta(s);return false;} // lo botaron: cae
  const C=TREPAS[s.trN]||TREPAS[0],q=C.q,t=CONFIG.avanzadas.trepar,alto=(C.techo+TREPA_TOPE)/(TREPAS[0].techo+TREPA_TOPE),tope=C.techo+TREPA_TOPE,azotea=C.techo+0.02,antes=s.trH,{g:mira,fx,fz,xT}=trepaDe(q),x=q.x+fx*0.22,z=q.z+fz*0.22; // x, z: pegado a la escala, para que las manos lleguen
  s.vx=s.vy=s.vz=0;s.onGround=false;s.wallTouch=false;s.sprinting=false;
  if(s.trF===2){
    if(inp.jumpPressed){torreSuelta(s);s.vx=-2.5*fx;s.vz=-2.5*fz;s.vy=1.5;sfx("cut");return true;} // se suelta, despegándose de la fachada
    const dir=inp.iz>0.3?1:inp.iz<-0.3?-1:0;
    s.trH=clamp(s.trH+dir*dt*(dir>0?tope/(t[voc]||t.otros):tope/t.bajar)/alto,0.17,tope);
    s.x=x;s.y=s.trH;s.z=z;s.face=mira;
    s.trA+=Math.sign(s.trH-antes)*Math.min(Math.abs(s.trH-antes)/1.6,2.5*dt)*Math.PI*2; // una brazada por lado cada 1,6 m
    if(Math.floor(antes/0.8)!==Math.floor(s.trH/0.8))sfx("cut");
    if(dir>0&&s.trH>=tope){s.trF=3;s.trU=0;}
    else if(dir<0&&s.trH<=0.17){torreSuelta(s);ponerEn(s,x,0.17,z,null);sfx("land");return true;}
    s.trepa=s.trA;
    return true;
  }
  s.trU=Math.min(1,s.trU+dt/(s.trF===1?t.entra:t.borde));
  const a=Math.min(1,s.trU*2);
  if(s.trF===3){const v=trepaSuave(clamp((s.trU-0.3)/0.7,0,1));s.x=lerp(x,xT,v);s.z=lerp(z,q.zTecho,v);s.y=lerp(tope,azotea,s.trU)+0.4*Math.sin(Math.PI*Math.min(1,s.trU/0.8));s.face=mira;} // primero se empuja hacia arriba y recién ahí pasa
  else{
    const baja=s.trF===4,g=baja?a:s.trU,v=baja?trepaSuave(s.trU):s.trU; // desde la azotea: se da vuelta, pasa por sobre el borde y baja a los peldaños
    s.x=lerp(s.trX,x,v);s.y=lerp(s.trY,s.trH,v)+(baja?0.14*Math.sin(Math.PI*s.trU):0);s.z=lerp(s.trZ,z,v);s.face=s.trG+torreGiro(s.trG,mira)*g;
  }
  s.trA+=dt*5;s.trepa=s.trA;
  if(s.trU>=1){
    if(s.trF===3){torreSuelta(s);ponerEn(s,xT,azotea,q.zTecho,null);s.onGround=true;sfx("land");}
    else s.trF=2;
  }
  return true;
}
function huecoPaso(s,dt){
  const antes=s.huT;s.huT+=dt;
  s.vx=s.vy=s.vz=0;
  if(Math.floor(antes/0.5)!==Math.floor(s.huT/0.5))sfx("step",{v:0.6});
  if(antes<s.huD*0.75&&s.huT>=s.huD*0.75){ponerEn(s,...torrePiso(s.huK));sfx("land");}
  if(s.huT>=s.huD||s.hp<=0||s.inmovil)s.huT=0;
  return true;
}

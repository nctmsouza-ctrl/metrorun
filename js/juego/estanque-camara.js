/* Metrorunners · js/juego/estanque-camara.js — la Cámara de Bombeo desde que parte la bomba: el agua de la pelea y el desagüe que hay que cerrar. Reglas; lo que se ve, en estanque-camara-vista.js.
   La pelea (fase 2)   la bomba sube el agua mientras El Ahogado tapa el desagüe. Suelto, el agua se va: arriba nada y casi no se le ve; seca, queda tirado en el fondo y se arrastra a tapar de nuevo.
                       Sosteniendo el volante de la sala baja más rápido. Con poca vida, la corriente se lo lleva por el desagüe; la tapa de su cara es más ancha que la boca, se le suelta y cae en la sala.
   El desagüe (fase 4) se cierra con esa tapa y la grúa. No se pierde: e.paso
     0 baja sola el gancho hasta la tapa
     1 alguien la engancha
     2 la botonera la cuelga frente al desagüe
     3 y la baja: a medio camino la corriente se la quita y la estrella contra el muro
     4 hay que sostenerla ahí, silbando, hasta que la misma presión la pega
     Con el volante sostenido por un compañero, la grúa puede ir más rápido.
   Corre igual jugando solo y en el servidor. Números en CONFIG.estanque (camara, tapon, grua). Script clásico: va después de estanque.js. */
"use strict";
const CEQ_=EQ_.camara,TAP_=EQ_.tapon,GRU_=EQ_.grua,CAM_USOS=["botonera","gancho","valvula"];
const camNueva=e=>Object.assign(e,{paso:0,gr:[GRU_.u,GRU_.v,GRU_.y],k:0,azoto:false,llena:false,dijo:false,secaya:false,arranco:false,solto:false,fue:false,dioTapa:false});
const camFoto=e=>({h:red2(e.h),paso:e.paso,gr:e.gr.map(red2),k:Math.floor(e.k*50)/50,azoto:e.azoto,llena:e.llena,dioTapa:e.dioTapa,at:[...e.at]});
const camHace=(e,que)=>[...e.at.values()].filter(k=>k.startsWith(que)).length;
const camSeca=e=>e.h<=CEQ_.seca+0.6;
const CAM_BOCA=EQ_.fondo+EQ_.desague.alto; // alto del centro del desagüe
const camGancho=()=>EQ_.pasillo+0.42;  // alto del gancho sobre la tapa
// ¿se puede hacer ahora?
const camSirve=(e,que)=>que==="valvula"?e.fase===2||e.fase===4&&e.paso>1&&e.paso<4:e.fase===4&&(que==="gancho"?e.paso===1:e.paso>1);
function camParte(e){Object.assign(camNueva(e),{fase:2,rota:true,solo:0,h:Math.max(estanqueAgua(e,0),estanqueAgua(e,1)),llena:true});e.at.clear();}
function camUsar(e,j,que){
  if(!camSirve(e,que)||e.at.get(j.id)===que)return[];
  if(pzLleva(j))return"manos";
  e.at.set(j.id,que);return[{t:"toma",j,que}];
}
// se lo llevó la corriente (jefe-ahogado-camara.js)
function camAbre(e,ev){Object.assign(camNueva(e),{fase:4,dioTapa:true,h:Math.max(e.h,TAP_.empieza)});e.at.clear();ev.push({t:"abierto"});}
function camPaso(e,dt,js,ev){
  for(const [id,que] of [...e.at]){const j=js.find(k=>k.id===id),p=EV_P[que];if(!j||!eqVivo(j)||!camSirve(e,que)||Math.hypot(j.st.x-p.x,j.st.z-p.z)>1.7||Math.abs(j.st.y-p.y)>1.2)e.at.delete(id);}
  const V=js.filter(j=>eqVivo(j)&&!j.st.pm&&enPozo(j.st.x,j.st.z,14));
  if(e.fase===2){
    if(V.length)e.solo=0;else if((e.solo+=dt)>CEQ_.abandona){Object.assign(e,{fase:1,nivel:2,rota:false});e.at.clear();ev.push({t:"apagada"});return;} // la bomba se corta y él vuelve a su lugar
    if(e.solto&&!e.dioTapa){e.dioTapa=true;ev.push({t:"solto"});}
    if(e.fue){camAbre(e,ev);return;}
    const z=ahogadoVivo(),tapa=!!z&&z.aho.acc==="grieta";
    if(tapa&&e.arranco&&!e.llena&&z.aho.t>0.5){e.llena=true;ev.push({t:"sube"});}
    if(e.llena){e.h=Math.min(CEQ_.alta,e.h+CEQ_.sube*dt);if(e.h>=CEQ_.alta){e.llena=false;e.secaya=false;if(tapa&&e.arranco)ahoCamara.arranca(z);}}
    else if(!(z&&z.aho.acc==="jala")){e.h=Math.max(CEQ_.seca,e.h-(e.h>CEQ_.honda?CEQ_.drena:CEQ_.rapido)*(camHace(e,"valvula")?CEQ_.valvula:1)*dt);if(!e.secaya&&camSeca(e)){e.secaya=true;ev.push({t:"seca"});}}
    return;
  }
  camTapon(e,dt,V,ev);
}
// mueve el gancho hacia un punto. Devuelve true si llegó
function camGrua(e,dt,meta){let ya=true;for(let i=0;i<3;i++){const d=meta[i]-e.gr[i];if(Math.abs(d)>0.02){e.gr[i]+=Math.sign(d)*Math.min(Math.abs(d),GRU_.vel[i]*dt);if(Math.abs(meta[i]-e.gr[i])>0.02)ya=false;}}return ya;}
function camTapon(e,dt,V,ev){
  const T=TAP_,G=GRU_,manda=camHace(e,"botonera")>0,F=e.paso,r=camHace(e,"valvula")?T.calma:1; // r: con la corriente calmada todo va más rápido
  // el agua que queda no baja de piso: la boca sigue tapada y tirando
  e.h=F<4?Math.max(T.piso,Math.min(e.h,T.empieza)-T.va*dt):Math.min(T.empieza,e.h+0.25*dt);
  if(F===0){if(camGrua(e,dt,[...G.tapa,Math.hypot(e.gr[0]-G.tapa[0],e.gr[1]-G.tapa[1])>0.05?G.alza:camGancho()])&&Math.abs(e.gr[2]-camGancho())<0.05){e.paso=1;e.k=0;ev.push({t:"llego"});}}
  else if(F===1){const n=camHace(e,"gancho");e.k=n?e.k+dt/T.engancha*(1+0.4*(n-1)):0;if(e.k>=1){e.paso=2;e.k=0;e.at.clear();ev.push({t:"engancha"});}}
  else if(F===2){if(manda){const sube=e.gr[2]<G.alza-0.05&&Math.hypot(e.gr[0]-G.sobre[0],e.gr[1]-G.sobre[1])>0.05;if(camGrua(e,dt*r,sube?[e.gr[0],e.gr[1],G.alza]:[...G.sobre,G.alza])&&!sube){e.paso=3;e.k=0;ev.push({t:"sobre"});}}}
  else if(F===3){
    if(manda)e.k+=dt*r/T.baja;
    if(!e.azoto&&e.k>=T.azota.en){e.azoto=true;e.k-=T.azota.pierde;ev.push({t:"azota"});const x=esqX(EQ_.desague.u),z=esqZ(22.5);for(const j of V)if(Math.hypot(j.st.x-x,j.st.z-z)<T.azota.r&&j.st.y<EQ_.pasillo)ev.push({t:"ahogo",j,dano:T.azota.dano,hoyo:2});}
    e.gr[2]=lerp(G.alza,CAM_BOCA+1.15,clamp(e.k,0,1));
    if(e.k>=1){e.paso=4;e.k=0;ev.push({t:"calza"});}
  }else if(F===4){
    e.k=manda?e.k+dt/T.asienta:Math.max(0,e.k-dt/(T.asienta*1.5));
    if(!e.dijo&&e.k>T.frase){e.dijo=true;ev.push({t:"frase"});}
    if(e.k>=1){Object.assign(e,{fase:3,paso:4,k:1,destino:"grieta",rota:false,nivel:EQ_.nivelFinal});e.at.clear();ev.push({t:"andando"});}
  }
}

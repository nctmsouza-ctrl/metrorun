/* Metrorunners · js/juego/estanque-camara.js — la Cámara de Bombeo desde que parte la bomba: el agua de la pelea y el desagüe que hay que cerrar. Reglas; lo que se ve, en estanque-camara-vista.js.
   La pelea (fase 2)   la bomba sube el agua mientras El Ahogado tapa el desagüe. Suelto, el agua se va: arriba nada y casi no se le ve; seca, queda tirado en el fondo y se arrastra a tapar de nuevo.
                       Sosteniendo un volante baja más rápido. Con poca vida, la corriente se lo lleva por el desagüe; la tapa de su cara es más ancha que la boca, se le suelta y queda sobre el pilar.
   El desagüe (fase 4) el agua que queda es el tiempo. e.paso:
     0 traer    desde la botonera se lleva la grúa hasta la tapa
     1 gancho   alguien, sobre el pilar, engancha la tapa
     2 llevar   la botonera la cuelga frente al desagüe
     3 bajar    la corriente la estrella contra el muro si no se calma antes con un volante, que se vuelve a abrir solo
     4 asentar  hay que sostenerla ahí, silbando, hasta que la misma presión la pega
   Si la cámara se vacía, la bomba ceba de nuevo: se pierde tiempo, y la tapa si ya estaba abajo.
   Corre igual jugando solo y en el servidor. Números en CONFIG.estanque (camara, tapon, grua). Script clásico: va después de estanque.js. */
"use strict";
const CEQ_=EQ_.camara,TAP_=EQ_.tapon,GRU_=EQ_.grua,CAM_USOS=["botonera","gancho","valvulaA","valvulaB"];
const camNueva=e=>Object.assign(e,{paso:0,gr:[GRU_.u,GRU_.v,GRU_.y],k:0,cal:0,llena:false,azT:0,dijo:false,secaya:false,arranco:false,solto:false,fue:false,dioTapa:false});
const camFoto=e=>({h:red2(e.h),paso:e.paso,gr:e.gr.map(red2),k:Math.floor(e.k*50)/50,cal:Math.floor(e.cal*50)/50,llena:e.llena,dioTapa:e.dioTapa,at:[...e.at]});
const camHace=(e,que)=>[...e.at.values()].filter(k=>k.startsWith(que)).length;
const camSeca=e=>e.h<=CEQ_.seca+0.6;
const CAM_BOCA=EQ_.fondo+EQ_.desague.alto; // alto del centro del desagüe
const camGancho=()=>EQ_.pasillo+0.55+0.35;  // alto del gancho sobre la tapa
// ¿se puede hacer ahora?
const camSirve=(e,que)=>que.startsWith("valvula")?estanqueCorre(e):e.fase===4&&(que==="gancho"?e.paso===1:e.paso!==1);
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
    if(V.length)e.solo=0;else if((e.solo+=dt)>CEQ_.abandona){Object.assign(e,{fase:1,nivel:0,rota:false});e.at.clear();ev.push({t:"apagada"});return;} // la bomba se corta y él vuelve a su lugar
    if(e.solto&&!e.dioTapa){e.dioTapa=true;ev.push({t:"solto"});}
    if(e.fue){camAbre(e,ev);return;}
    const z=ahogadoVivo(),tapa=!!z&&z.aho.acc==="grieta";
    if(tapa&&e.arranco&&!e.llena&&z.aho.t>0.5){e.llena=true;ev.push({t:"sube"});}
    if(e.llena){e.h=Math.min(CEQ_.alta,e.h+CEQ_.sube*dt);if(e.h>=CEQ_.alta){e.llena=false;e.secaya=false;if(tapa&&e.arranco)ahoCamara.arranca(z);}}
    else if(!(z&&z.aho.acc==="jala")){e.h=Math.max(CEQ_.seca,e.h-(e.h>CEQ_.honda?CEQ_.drena:CEQ_.rapido)*(camHace(e,"valvula")?CEQ_.valvula:1)*(e.bomba?1:EQ_.oye.floja)*dt);if(!e.secaya&&camSeca(e)){e.secaya=true;ev.push({t:"seca"});}}
    return;
  }
  camTapon(e,dt,V,ev);
}
// mueve el gancho hacia un punto. Devuelve true si llegó
function camGrua(e,dt,meta){let ya=true;for(let i=0;i<3;i++){const d=meta[i]-e.gr[i];if(Math.abs(d)>0.02){e.gr[i]+=Math.sign(d)*Math.min(Math.abs(d),GRU_.vel[i]*dt);if(Math.abs(meta[i]-e.gr[i])>0.02)ya=false;}}return ya;}
function camTapon(e,dt,V,ev){
  const T=TAP_,G=GRU_,manda=camHace(e,"botonera")>0,F=e.paso;
  // el agua
  if(e.llena){e.h+=T.vuelve*dt;if(e.h>=T.empieza){e.h=T.empieza;e.llena=false;}}
  else if(F<4)e.h-=T.va*(1-T.calma*e.cal)*dt;
  else e.h=Math.min(T.empieza,e.h+0.2*dt);
  if(e.h<=CEQ_.seca){e.llena=true;if(F>=3){e.paso=3;e.k=0;}ev.push({t:"ceba"});}
  const v=camHace(e,"valvula");e.cal=clamp(e.cal+(v?dt/T.cierra:-dt/T.abre),0,1);
  if(F===0){if(manda){if(e.gr[2]<G.alza-0.05&&Math.hypot(e.gr[0]-G.tapa[0],e.gr[1]-G.tapa[1])>0.05)camGrua(e,dt,[e.gr[0],e.gr[1],G.alza]);else if(camGrua(e,dt,[...G.tapa,Math.hypot(e.gr[0]-G.tapa[0],e.gr[1]-G.tapa[1])>0.05?G.alza:camGancho()])&&Math.abs(e.gr[2]-camGancho())<0.05){e.paso=1;e.k=0;e.at.clear();ev.push({t:"llego"});}}}
  else if(F===1){e.k=camHace(e,"gancho")?e.k+dt/T.engancha*(1+0.4*(camHace(e,"gancho")-1)):0;if(e.k>=1){e.paso=2;e.k=0;e.at.clear();ev.push({t:"engancha"});}}
  else if(F===2){if(manda){const sube=e.gr[2]<G.alza-0.05&&Math.hypot(e.gr[0]-G.sobre[0],e.gr[1]-G.sobre[1])>0.05;if(camGrua(e,dt,sube?[e.gr[0],e.gr[1],G.alza]:[...G.sobre,G.alza])&&!sube){e.paso=3;e.k=0;ev.push({t:"sobre"});}}}
  else if(F===3){
    if(manda&&e.cal>=T.pide){e.azT=T.azota.cada*0.5;e.k+=dt/T.baja;}
    else if((manda||e.k>0.5)&&e.cal<T.pide&&(e.azT-=dt)<=0){ // abajo y con la corriente entera, la estrella contra el muro
      e.azT=T.azota.cada;if(e.k>0.12){e.k=Math.max(0,e.k-T.azota.pierde);const x=esqX(EQ_.desague.u),z=esqZ(22.5);
        ev.push({t:"azota"});for(const j of V)if(Math.hypot(j.st.x-x,j.st.z-z)<T.azota.r&&Math.abs(j.st.y-CAM_BOCA)<3)ev.push({t:"ahogo",j,dano:T.azota.dano,hoyo:1});}
      else ev.push({t:"fuerte"});
    }
    e.gr[2]=lerp(G.alza,CAM_BOCA+1.15,clamp(e.k,0,1));
    if(e.k>=1){e.paso=4;e.k=0;ev.push({t:"calza"});}
  }else if(F===4){
    e.k=manda?e.k+dt/T.asienta:Math.max(0,e.k-dt/(T.asienta*1.5));
    if(!e.dijo&&e.k>T.frase){e.dijo=true;ev.push({t:"frase"});}
    if(e.k>=1){Object.assign(e,{fase:3,paso:4,k:1,destino:"grieta",rota:false,nivel:EQ_.nivelInicial});e.at.clear();ev.push({t:"andando"});}
  }
}

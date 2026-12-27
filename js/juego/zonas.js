/* Metrorunners · js/juego/zonas.js — reglas de los niveles de las zonas de PM-01 y de las misiones que los abren (datos en js/config-zonas.js).
     acepta   se le habla en PM-01 a la persona a cargo. Hay una misión a la vez en la sala: pedir otra deja la anterior
     pasos    junta (recoger), aguanta (prender y defender) y trae (una pieza con nombre: piezas.js)
     entrega  de vuelta con ella: queda cumplida, se guarda con el alijo (A.abre) y desde ahí la mejora se puede pagar. Las que traen piezas (sube) suben la zona solas, al instalar la última
   Lo que se lleva a medias no se guarda. Aquí no hay pantalla ni sonido: corre igual jugando solo y en el servidor (red-misiones.js).
   Lo que se ve, en zonas-vista.js. Script clásico: el orden de carga de index.html importa. */
"use strict";
const ZON_=CONFIG.zonas;
const nuevaZona=()=>({m:"",paso:0,h:{},on:false,t:0,ola:0,solo:0,L:[],oye:null,z:null,q:null,manos:new Set()}); // q y manos: lo que se hace mientras se defiende (zonas-modos.js) · z: la pieza que se trae (piezas.js) · m: "zona:índice" de la que está en curso
const zonaMis=m=>{const [z,i]=String(m).split(":");return Object.hasOwn(ZON_.misiones,z)&&ZON_.misiones[z][i]||null;};
const zonaNivel=(A,z)=>A[SALAS[z][0]]||0; // desde 0
// cuántas misiones de la zona valen por cumplidas: las de un nivel que ya se tenía (partidas de antes) también
const zonaCumple=(A,z)=>Math.max(A.abre?.[z]||0,zonaNivel(A,z));
// la misión que falta para subir la zona desde el nivel n; null si se puede pagar altiro
const zonaFalta=(A,z,n)=>Object.hasOwn(ZON_.misiones,z)&&zonaCumple(A,z)<=n&&ZON_.misiones[z][n]||null;
// las que pide ahora esa persona, una por zona: ["zona:índice"]. Catalina pide las de la enfermería y las de las habitaciones
function zonasPide(A,o){
  if(!A.gente?.includes(o))return[];
  return Object.keys(ZON_.misiones).filter(z=>zonaFalta(A,z,zonaNivel(A,z))?.de===o).map(z=>z+":"+zonaNivel(A,z));
}
const zonaPasoDe=p=>zonaMis(p.m)?.pasos[p.paso]||null;
const zonaVuelve=p=>{const q=zonaMis(p.m);return q&&p.paso>=q.pasos.length?q:null;};
// dónde hay que estar para cada acción; null si ahora no se puede
function zonaLugar(p,A,que,id){
  const s=zonaPasoDe(p);if(s&&s.t==="trae"){const q=pzLugar(p,que,id);if(q)return q;}
  if(s&&s.modo){const q=zmLugar(p,s,que);if(q)return q;}
  if(que==="manda")return trenPuede(A)?{...OFI_.maquinista,r:oficioR("maquinista"),pm:true}:null;
  if(que==="acepta"){const o=zonaMis(id)?.de;return o&&id!==p.m&&zonasPide(A,o).includes(id)?{...OFI_[o],r:oficioR(o),pm:true}:null;}
  if(que==="entrega"){const q=zonaVuelve(p);return q&&{...OFI_[q.de],r:oficioR(q.de),pm:true};}
  if(que==="toma"){const q=s&&s.t==="junta"&&s.que.find(k=>k.id===id);return q&&!p.h[id]?{x:q.x,y:q.y,z:q.z,r:2}:null;}
  if(que==="prende")return s&&s.t==="aguanta"&&!p.on?{x:s.x,y:s.y,z:s.z,r:2}:null;
  return null;
}
const zonaCerca=(j,q)=>enMetro(j)===!!q.pm&&Math.hypot(q.x-j.st.x,q.z-j.st.z)<=q.r+1.5&&Math.abs(q.y-j.st.y)<2.6;
// n Pesadillas que ya saben dónde está (x,z)
// q: el lugar · n: cuántas · tipos: cuáles, en orden
function zonaOla(p,q,n,tipos=q.tipos||ZON_.tipos){
  const lvl=Math.max(...players.map(k=>k.prog.lvl)),L=llegaOla(llegaTipos(tipos,n+ZON_.porJugador*(players.length-1)),q.sale,{lvl,leash:ZON_.correa});
  for(const e of L){e.prov=e.alert=12;e.lastX=q.x;e.lastZ=q.z;}p.L.push(...L);
}
function zonaSigue(p){p.paso++;p.h={};p.z=p.q=null;p.manos.clear();p.on=false;p.t=p.ola=p.solo=0;}
// las que salieron saben dónde está quien metió el ruido hasta que lo ven. Van a la persona y no al aparato: pegado a un muro, el camino más corto terminaba en la pieza de al lado, y a los 12 s se olvidaban
function zonaLlama(p,dt){
  if(p.oye&&(p.oye.t-=dt)<=0)p.oye=null;
  if(p.oye)for(const e of p.L){e.prov=Math.max(e.prov,4);e.alert=Math.max(e.alert,4);if(e.state!=="chase"){e.lastX=p.oye.x;e.lastZ=p.oye.z;}}
}
// j pide algo. Devuelve lo que pasó, o null
function zonaUsar(p,A,j,que,id){
  if(que==="deja")return pzUsar(p,A,j,que);
  if(que==="suelta"){p.manos.delete(misId(j));return null;}
  const q=zonaLugar(p,A,que,id);if(!q||j.st.hp<=0||j.st.inmovil||!zonaCerca(j,q))return null;
  if(que==="acepta"){Object.assign(p,nuevaZona(),{m:id});A.sigue="z:"+p.m.split(":")[0];return{t:"acepta",j,m:p.m};}
  if(que==="manda")return trenManda(A,j);
  const m=p.m,s=zonaPasoDe(p);
  if(s&&s.t==="trae")return pzUsar(p,A,j,que,id);
  if(que==="toma"){
    const c=s.que.find(k=>k.id===id);p.h[id]=1;const n=Object.keys(p.h).length,todo=n>=s.que.length;
    if(c.ola){zonaOla(p,c,c.ola);p.oye={x:j.st.x,z:j.st.z,t:ZON_.oyen};}
    if(todo)zonaSigue(p);
    return{t:"toma",j,m,id,n,de:s.que.length,todo};
  }
  if(que==="prende"){p.on=true;p.t=0;p.solo=0;p.ola=2;p.va=0;zmParte(p,s);return{t:"prende",j,m};}
  if(que==="mano"||que==="mueve")return zmUsar(p,s,j);
  return zonaCumplida(p,A,j);
}
// terminó la misión en curso: se guarda, paga y, si es de piezas, sube la zona
function zonaCumplida(p,A,j){
  const m=p.m,M=zonaMis(m),[z,i]=m.split(":");(A.abre||(A.abre={}))[z]=+i+1;if(M.sube){const k=SALAS[z][0];A[k]=Math.max(A[k]||0,+i+1);}
  for(const k in M.da){A.stock[k]=(A.stock[k]||0)+M.da[k];A.sacado+=alijoXP(k,M.da[k]);} // va directo al alijo; sacarlo y guardarlo no paga de nuevo
  Object.assign(p,nuevaZona());
  return{t:"cumple",j,m};
}
// un paso; devuelve lo que pasó: apaga, listo, suelta
function zonaPaso(p,dt,js,A){
  if(A.empieza){p.m=A.empieza;delete A.empieza;} // los atajos que parten en plena defensa (zonas-modos.js)
  const ev=pzAnda(p,dt,js,A),s=zonaPasoDe(p);if(p.L.length)p.L=p.L.filter(e=>e.hp>0&&enemies.includes(e));zonaLlama(p,dt);
  if(!s||s.t!=="aguanta"||!p.on)return ev;
  let g=null,m=s.r;for(const j of js){const d=Math.hypot(j.st.x-s.x,j.st.z-s.z);if(!enMetro(j)&&j.st.hp>0&&!j.st.inmovil&&d<m){m=d;g=j.st;}}
  if(g)p.oye=g.camT>0?null:{x:g.x,z:g.z,t:1}; // camuflado, el lugar sigue contando pero nadie sabe dónde está
  else{
    if((p.solo+=dt)>ZON_.solo){p.on=false;p.t=0;p.q=null;p.manos.clear();ev.push({t:"apaga",m:p.m});}
    return ev;
  }
  const k=s.modo?zmPaso(p,s,dt,js,ev):1;
  p.solo=0;p.t=Math.max(0,p.t+dt*k);
  if((s.calla&&k<=0?p.ola:p.ola-=dt)<=0&&p.t<s.dura-6){p.ola=ZON_.cadaOla;const O=s.olas&&s.olas[Math.min(p.va++,s.olas.length-1)];zonaOla(p,s,O?O.length:s.n,O);}
  if(p.t>=s.dura){const m=p.m;zonaSigue(p);p.oye=null;ev.push({t:"listo",m});}
  return ev;
}
const zonaFoto=p=>({m:p.m,paso:p.paso,h:p.h,on:p.on,t:Math.floor(p.t),z:pzFoto(p.z),q:zmFoto(p.q)});
// lo guardado con el alijo: {zona: misiones cumplidas}
function zonasGuardadas(g){const r={};for(const z in ZON_.misiones)if(Number.isInteger(g?.[z])&&g[z]>0)r[z]=Math.min(g[z],ZON_.misiones[z].length);return r;}

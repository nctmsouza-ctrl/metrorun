/* Metrorunners · js/juego/pendientes.js — reglas de «Lo pendiente» y de la racha de salidas (números, lugares y frases en js/config-volver.js).
     pendiente  quien murió con algo a medias se levanta a seguirlo. Se recoge lo que dejó (f 0) y se lleva donde iba (f 1); allá sale quien murió, con otras.
                No hay que matarlas: al dejar lo suyo en su lugar, todas las que salieron por eso descansan. Hay uno a la vez, desde que Catalina está en PM-01
     racha      salidas seguidas volviendo con vida: paga más XP y los muebles traen más. Va con el personaje (prog.sal), y al morir queda en la mochila perdida
   Los cerrados son de la sala y van con el alijo (A.pend); lo que se lleva a medias no se guarda. Sin pantalla ni sonido: corre igual jugando solo y en el servidor.
   Lo que se ve, en pendientes-vista.js y salida.js. Script clásico: el orden de carga de index.html importa. */
"use strict";
const VOL_=CONFIG.volver,PEN_=VOL_.pendiente;
const nuevoPend=()=>({id:"",f:0,L:[],oye:null,sale:false}); // sale: ya apareció quien murió
const pendGuardado=L=>PEN_.lista.filter(q=>Array.isArray(L)&&L.includes(q.id)).map(q=>q.id);
// el que toca ahora; null si faltan condiciones o ya no queda ninguno
const pendCual=A=>hayOficio(A,"medica")&&PEN_.lista.find(q=>!A.pend?.includes(q.id))||null;
const pendDe=id=>PEN_.lista.find(q=>q.id===id);
// dónde hay que estar para "toma" y "cierra"; null si ahora no se puede
function pendLugar(p,A,que){
  const q=pendCual(A),f=q&&p.id===q.id?p.f:0,s=q&&(que==="toma"&&!f?q.deja:que==="cierra"&&f?q.iba:null);
  return s?{x:s.x,y:s.y,z:s.z,r:2}:null;
}
const pendNivel=(n,js)=>n+PEN_.porJugador*(js.length-1);
function pendSaca(p,tipos,n,s,donde){
  const L=calSaca(tipos,n,s.x,s.z,donde,12,{lvl:Math.max(...players.map(k=>k.prog.lvl))});
  for(const e of L){e.leash=PEN_.correa;e.prov=e.alert=6;e.lastX=s.x;e.lastZ=s.z;}
  p.L.push(...L);
}
// j pide algo. Devuelve lo que pasó, o null
function pendUsar(p,A,j,que){
  const s=pendLugar(p,A,que);if(!s||j.st.hp<=0||j.st.inmovil||!zonaCerca(j,s))return null;
  const q=pendCual(A);
  if(que==="toma"){
    Object.assign(p,{id:q.id,f:1,sale:false,oye:{x:j.st.x,z:j.st.z,t:PEN_.oyen}});
    pendSaca(p,PEN_.tipos,pendNivel(PEN_.toma,players),s,[10,22]);
    return{t:"toma",j,id:q.id};
  }
  const van=p.L.filter(e=>e.hp>0&&enemies.includes(e)),polvo=van.map(e=>[e.x,e.y,e.z].map(red2));
  van.forEach(removeEnemy);
  A.pend=pendGuardado([...(A.pend||[]),q.id]);
  const n=A.pend.length,h=n%VOL_.racha.tramo?null:PEN_.hito[n/VOL_.racha.tramo-1]||null;
  for(const da of [q.da,h])for(const k in da){
    A.stock[k]=(A.stock[k]||0)+da[k];A.sacado+=alijoXP(k,da[k]); // va directo al alijo; sacarlo y guardarlo no paga de nuevo
    if(k==="cartucho")for(let i=0;i<da[k];i++)A.cart.push(redMundo?AIRE_.cartuchos.basico:nuevoCartucho());
  }
  Object.assign(p,nuevoPend());
  return{t:"cierra",j,id:q.id,n,polvo,...(h?{hito:h}:{})};
}
// un paso
function pendPaso(p,A,dt,js){
  if(p.L.length)p.L=p.L.filter(e=>e.hp>0&&enemies.includes(e));
  const q=pendCual(A);if(!q||p.id!==q.id||!p.f)return;
  zonaLlama(p,dt);
  const s=q.iba;let m=1e9;for(const j of js)if(!enMetro(j)&&j.st.hp>0&&!j.st.inmovil)m=Math.min(m,Math.hypot(j.st.x-s.x,j.st.z-s.z));
  if(!p.sale&&m<PEN_.llega){
    p.sale=true;p.oye={x:s.x,z:s.z,t:1e9}; // van donde tenían que llegar, hasta que ven a alguien
    pendSaca(p,[PEN_.persona,...PEN_.tipos],1+pendNivel(PEN_.cuida,js),s,[8,20]);
  }else if(p.sale&&m>PEN_.correa+20){p.sale=false;p.oye=null;p.L.splice(0).forEach(removeEnemy);} // se fueron: al volver, sale otra vez
}
const pendFoto=p=>({id:p.id,f:p.f});

/* ---- racha ---- */
const rachaTope=A=>Math.min(VOL_.racha.topeMax,VOL_.racha.tope+Math.floor((A.pend?.length||0)/VOL_.racha.tramo));
const rachaCuenta=(seg,xp,kg)=>seg>=VOL_.racha.minSeg&&(xp>=VOL_.racha.xp||kg>=VOL_.racha.kg);
const rachaMia=()=>prog.sal?.r||0;

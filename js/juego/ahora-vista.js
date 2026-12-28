/* Metrorunners · js/juego/ahora-vista.js — qué toca hacer ahora, dicho en la calle: la misma línea «Ahora» del tablero de la base (tablero.js, ahora()).
   No queda fija en pantalla. Sale sola al subir a la calle, al cambiar el paso y cuando pasa mucho rato sin avanzar; espera a que calle la radio y cede ante cualquier panel de misión.
   En el mapa grande queda escrita siempre. Números en CONFIG.ahora. Solo navegador. Script clásico: va después de tablero-vista.js. */
"use strict";
const AHV={el:document.createElement("div"),dijo:"",id:"",t:0,calma:0,falta:false,quieto:0,otros:null};
AHV.el.id="ahoraVa";AHV.el.className="votoSala";AHV.el.hidden=true;AHV.el.innerHTML="<h3></h3><small></small>";stage.append(AHV.el);
const [ahTit,ahDice]=AHV.el.children;
// una misión grande que está aquí mismo manda sobre la que se sigue, si esa queda en otra parte. Una a medias (Hernán en el suelo, la batería en la calle) solo cede ante otra a medias
const ahoraLejos=q=>q?.donde?Math.hypot(q.donde.x-st.x,q.donde.z-st.z):1e9;
function ahoraAqui(L,sigue){
  if(AHORA_ATAJO&&!enRed){const q=AHORA_ATAJO(ciclo.alijo,tabMis());if(tabSePuede(q))return q;}
  if(ahoraLejos(sigue)<CONFIG.ahora.aqui)return sigue;
  const P=tabPm();return L.filter(q=>(q.estado==="va"||q.estado==="hay"&&sigue?.estado!=="va")&&!/^(z:|e:|pend)/.test(q.id)&&q.donde&&Math.hypot(q.donde.x-P.x,q.donde.z-P.z)>5&&ahoraLejos(q)<CONFIG.ahora.aqui).sort((a,b)=>ahoraLejos(a)-ahoraLejos(b))[0]||sigue;
}
// lo que toca, o null: abajo en la base lo dice el tablero
function ahoraCual(){const q=TABV.aqui||TABV.sigue;return started&&ciclo.on&&!red.duelo&&!introActiva(INT.p)&&q&&q.estado!=="falta"?q:null;}
const ahoraDice=q=>q.aca?.(st)||q.ahora();
// ¿hay otro panel en ese lugar de la pantalla?
const ahoraTapa=()=>(AHV.otros||(AHV.otros=[...stage.querySelectorAll(".votoSala,#avanzada,#estanque,#salida,#triunfo")].filter(e=>e!==AHV.el))).some(e=>!e.hidden);
const ahoraCaza=()=>enemies.some(e=>e.hp>0&&e.prov>0&&Math.hypot(e.x-st.x,e.z-st.z)<CONFIG.ahora.pelea);
// con ?mision=… se dice esa misma: el atajo no trae cumplidas las de antes y el tablero no la muestra todavía
const AHORA_ATAJO=({conductor:tabConductor,turno:tabConductor,bombeo:tabEstanque,elisa:(A,m)=>tabFiltro(m),linea:tabLinea,senal:(A,m)=>tabSenal(m),catalina:(A,m)=>tabRescate(A,m,"medica"),nacho:(A,m)=>tabRescate(A,m,"mecanico")})[(new URLSearchParams(location.search).get("mision")||"").split("-")[0]];
function ahoraGuarda(){AHV.t=0;AHV.el.hidden=true;}
function updAhora(dt){
  if(PUERTA.entra)return; // todavía en negro: el aviso se gastaba sin que nadie lo leyera
  const C=CONFIG.ahora,q=ahoraCual();
  if(!q||st.pm||st.hp<=0||st.inmovil){ahoraGuarda();AHV.falta=true;AHV.calma=0;return;}
  if(paused)return;
  const dice=ahoraDice(q);
  if(dice!==AHV.dijo||q.id!==AHV.id){AHV.dijo=dice;AHV.id=q.id;AHV.falta=!!dice;AHV.quieto=0;ahoraGuarda();}
  else if((AHV.quieto+=dt)>C.repite){AHV.quieto=0;AHV.falta=!!dice;}
  if(AHV.t>0){if((AHV.t-=dt)<=0||ahoraTapa())ahoraGuarda();return;}
  if(!AHV.falta)return;
  AHV.calma=RADIO.va||RADIO.cola.length||ahoraTapa()||ahoraCaza()?0:AHV.calma+dt;
  if(AHV.calma<C.espera)return;
  AHV.falta=false;AHV.calma=0;AHV.t=C.dura+dice.length/C.lee;ahTit.textContent=q.nombre;ahDice.textContent=dice;AHV.el.hidden=false;
}
// en el mapa grande, bajo la leyenda (lo llama drawBigMap)
function ahoraMapa(c,x,y,k,letra){
  const q=ahoraCual(),dice=q&&ahoraDice(q);if(!dice)return;
  const W=400*k;c.textAlign="left";c.font=letra(17,500);const L=tabRenglones(c,dice,W),alto=(L.length*22+44)*k;
  c.fillStyle="rgba(12,13,12,.95)";c.fillRect(x-14*k,y,W+34*k,alto);c.fillStyle=MAPA.ocre;c.fillRect(x-14*k,y,3*k,alto);
  c.font=letra(19,700);c.fillStyle=MAPA.ocre;c.fillText(q.nombre.toUpperCase(),x,y+26*k);c.font=letra(17,500);c.fillStyle=MAPA.papel;L.forEach((r,i)=>c.fillText(r,x,y+(50+i*22)*k));
}

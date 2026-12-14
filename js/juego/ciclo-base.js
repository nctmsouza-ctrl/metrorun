/* Metrorunners · js/juego/ciclo-base.js — alijo compartido de PM-01: descargar la mochila y sacar cosas (Fase C.3a).
   Los datos viven en ciclo.alijo (ciclo-aire.js) y se guardan con la partida.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const alijoMax=()=>CONFIG.base.alijo[0];
const pesoDe=id=>backpack.items[id]?.w||0;
const alijoPeso=()=>Object.entries(ciclo.alijo.stock).reduce((n,[id,q])=>n+pesoDe(id)*q,0);
// pasa materiales y suministros al alijo, menos la munición de las armas que llevas en las ranuras; lo que no cabe se queda en la mochila. Devuelve los kilos guardados
function alijoDescargar(){
  const A=ciclo.alijo,queda=[];
  const mia=RANURAS.map(r=>ARMAS[backpack.ranura(r)]?.mun);
  const va=[]; // en red, lo que se le pide guardar al servidor
  let kg=0,sobra=false,libre=alijoMax()-alijoPeso();
  for(const [id,q] of backpack.exportState().stock){
    const it=backpack.items[id],guarda=!mia.includes(id)&&(it.kind==="material"||it.kind==="supply");
    const n=guarda?Math.min(q,it.w?Math.floor((libre+1e-6)/it.w):q):0;
    if(n){
      const cart=id==="cartucho"?ciclo.aire.repuestos.splice(0,n):[];
      kg+=n*it.w;libre-=n*it.w;
      if(enRed)va.push([id,n,cart.map(c=>c.seg)]);
      else{A.stock[id]=(A.stock[id]||0)+n;A.cart.push(...cart);}
    }
    if(n<q){queda.push([id,q-n]);sobra=sobra||guarda;}
  }
  if(!kg){toast(sobra?"EL ALIJO ESTÁ LLENO":"NO TRAES NADA QUE GUARDAR","#ffb347",true);return 0;}
  mochilaPoner(queda);
  if(enRed){for(const [id,n,cart] of va)alijoPide("pon",id,n,cart);toast("ALIJO +"+kilos(kg)+(sobra?" · NO CUPO TODO":""),"#83ffd7");return kg;}
  const nuevos=Math.max(0,kg-A.sacado),xp=Math.round(nuevos*CONFIG.base.xpPorKilo);
  A.sacado=Math.max(0,A.sacado-kg);
  if(xp)addXP(xp);
  toast("ALIJO +"+kilos(kg)+(xp?" · +"+xp+" XP":"")+(sobra?" · NO CUPO TODO":""),"#83ffd7");
  cicloGuardar();
  return kg;
}
function alijoSacar(id,n){
  if(enRed){alijoPide("saca",id,Math.min(n,ciclo.alijo.stock[id]||0));return 0;}
  const A=ciclo.alijo,hay=A.stock[id]||0,k=backpack.add(id,Math.min(n,hay));
  if(!k){toast("NO TE CABE MÁS","#ffb347",true);return 0;}
  if(id==="cartucho")ciclo.aire.repuestos.push(...A.cart.splice(0,k));
  if(k<hay)A.stock[id]=hay-k;else delete A.stock[id];
  A.sacado+=k*pesoDe(id);
  cicloGuardar();
  return k;
}

/* ---- ventana para sacar cosas ---- */
const alijoEl=document.createElement("div");
alijoEl.id="alijo";alijoEl.hidden=true;
alijoEl.setAttribute("role","dialog");alijoEl.setAttribute("aria-modal","true");alijoEl.setAttribute("aria-label","Alijo");
alijoEl.innerHTML='<section class="lona"><header><h2 class="cinta"></h2><button type="button">Cerrar</button></header><ul></ul></section>';
stage.append(alijoEl);
const alijoCerrarEl=alijoEl.querySelector("button");
function alijoDibujar(){
  alijoEl.querySelector("h2").textContent="Alijo · "+alijoPeso().toFixed(1)+"/"+alijoMax()+" kg · mochila "+backpack.weight().toFixed(1)+"/"+backpack.maxWeight().toFixed(0)+" kg";
  const ul=alijoEl.querySelector("ul"),ids=Object.keys(ciclo.alijo.stock).filter(id=>backpack.items[id]);
  ul.replaceChildren(...ids.map(id=>{
    const li=document.createElement("li"),tx=document.createElement("span"),q=ciclo.alijo.stock[id];
    tx.textContent=backpack.items[id].name+" · "+q;
    li.append(tx);
    for(const [texto,n] of [["Sacar 1",1],["Sacar todo",q]]){
      const b=document.createElement("button");
      b.type="button";b.textContent=texto;
      b.addEventListener("click",()=>{alijoSacar(id,n);alijoDibujar();alijoCerrarEl.focus();});
      li.append(b);
    }
    return li;
  }));
  if(!ids.length){const li=document.createElement("li");li.textContent="Está vacío. Con E guardas lo que traes en la mochila.";ul.append(li);}
}
function alijoAbrir(){
  if(!started||paused)return;
  paused=true;mouseL=false;
  for(const k in keys)keys[k]=false;
  if(locked())document.exitPointerLock();
  alijoDibujar();alijoEl.hidden=false;alijoCerrarEl.focus();
}
function alijoCerrar(){
  if(alijoEl.hidden)return;
  alijoEl.hidden=true;paused=false;lockPtr();
}
alijoCerrarEl.addEventListener("click",alijoCerrar);
// con la ventana abierta, ninguna otra tecla del juego responde
addEventListener("keydown",e=>{
  if(alijoEl.hidden)return;
  e.stopImmediatePropagation();
  if((e.code==="KeyQ"||e.code==="Escape")&&!e.repeat){e.preventDefault();alijoCerrar();}
},true);

/* ---- el lugar en la base: junto a las cajas de la esclusa, al lado de la escotilla (lo llama bucle.js al crear las escenas) ---- */
function alijoInstalar(){
  const M=escenas.metroBase,o=M.origin,y=M.levels.base-(M.real?0.28:0),ax=o.x+(M.real?3.2:20.8),az=o.z+(M.real?2.5:11); // en la estación real, entre la escotilla y los torniquetes, lejos del atrio
  escenas.get("metro-pm01").interactables.push({
    x:ax,y:y+0.3,z:az,r:2.8,height:2.5,propia:true,txt:"ALIJO · GUARDAR TODO   ·   Q · SACAR COSAS",fn:alijoDescargar,alt:alijoAbrir
  });
  // marca gastada en el piso (un rectángulo pintado) donde se guarda y se saca
  const pintura=new THREE.MeshStandardMaterial({color:0x8a7446,roughness:0.95});
  for(const [w,d,dx,dz] of [[1.4,0.06,0,-0.5],[1.4,0.06,0,0.5],[0.06,1,-0.7,0],[0.06,1,0.7,0]]){
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,0.01,d),pintura);
    m.position.set(ax+dx,y+0.29,az+dz);escenas.metroScene.add(m);
  }
}

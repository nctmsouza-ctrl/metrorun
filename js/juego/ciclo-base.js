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
  let kg=0,sobra=false,libre=alijoMax()-alijoPeso();
  for(const [id,q] of backpack.exportState().stock){
    const it=backpack.items[id],guarda=!mia.includes(id)&&(it.kind==="material"||it.kind==="supply");
    const n=guarda?Math.min(q,it.w?Math.floor((libre+1e-6)/it.w):q):0;
    if(n){
      A.stock[id]=(A.stock[id]||0)+n;kg+=n*it.w;libre-=n*it.w;
      if(id==="cartucho")A.cart.push(...ciclo.aire.repuestos.splice(0,n));
    }
    if(n<q){queda.push([id,q-n]);sobra=sobra||guarda;}
  }
  if(!kg){toast(sobra?"EL ALIJO ESTÁ LLENO":"NO TRAES NADA QUE GUARDAR","#ffb347",true);return 0;}
  mochilaPoner(queda);
  const nuevos=Math.max(0,kg-A.sacado),xp=Math.round(nuevos*CONFIG.base.xpPorKilo);
  A.sacado=Math.max(0,A.sacado-kg);
  if(xp)addXP(xp);
  toast("ALIJO +"+kilos(kg)+(xp?" · +"+xp+" XP":"")+(sobra?" · NO CUPO TODO":""),"#83ffd7");
  cicloGuardar();
  return kg;
}
function alijoSacar(id,n){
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
alijoEl.innerHTML='<section><header><h2></h2><button type="button">Cerrar (Q)</button></header><ul></ul></section>';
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
  const M=escenas.metroBase,o=M.origin,y=M.levels.base;
  escenas.get("metro-pm01").interactables.push({
    x:o.x+20.8,y:y+0.3,z:o.z+11,r:2.8,height:2.5,txt:"ALIJO · GUARDAR TODO   ·   Q · SACAR COSAS",fn:alijoDescargar,alt:alijoAbrir
  });
  const cv=document.createElement("canvas"),g=cv.getContext("2d");
  cv.width=256;cv.height=72;
  g.fillStyle="#22262a";g.fillRect(0,0,256,72);
  g.strokeStyle="#e0c894";g.lineWidth=4;g.strokeRect(5,5,246,62);
  g.fillStyle="#e0c894";g.font="bold 42px ui-monospace,Consolas,monospace";g.textAlign="center";g.textBaseline="middle";g.fillText("ALIJO",128,38);
  const placa=new THREE.Mesh(new THREE.PlaneGeometry(1.9,0.53),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));
  placa.position.set(o.x+20.8,y+2.3,o.z+13.4);placa.rotation.y=Math.PI;
  escenas.metroScene.add(placa);
}

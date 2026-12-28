/* Metrorunners · js/juego/ciclo-base.js — alijo compartido de PM-01: guardar, sacar y mejorar (Fase C.3a). Se ve al lado de la mochila (inventario-vista.js).
   Los datos viven en ciclo.alijo (ciclo-aire.js) y se guardan con la partida; las reglas (kilos, XP, mejoras) son las de red-ciclo.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const alijoMax=()=>alijoTope(ciclo.alijo),alijoPeso=()=>alijoKilos(ciclo.alijo);
// guarda n de una cosa: la saca de la mochila y la pone en el alijo. Devuelve cuántas
function alijoMeter(id,n){
  const A=ciclo.alijo,w=backpack.items[id].w||0;
  if(backpack.fija(id))return 0;
  n=Math.min(n,backpack.quantity(id),w?Math.max(0,Math.floor((alijoMax()-alijoPeso()+1e-6)/w)):n);
  if(!n||!backpack.soltar(id,n))return 0;
  const cart=id==="cartucho"?ciclo.aire.repuestos.splice(0,n):[];
  if(enRed)alijoPide("pon",id,n,cart.map(c=>c.seg)); // el servidor contesta con la XP, o devuelve lo que no cupo
  A.stock[id]=(A.stock[id]||0)+n;
  if(enRed)return n;
  A.cart.push(...cart);armGuarda(A,ARMI,id);
  const xp=Math.round(alijoPaga(A,alijoXP(id,n)));if(xp)addXP(xp);
  return n;
}
// Q: todo lo que no son armas, chalecos ni la munición de las armas que llevas en las ranuras, y sin tocar el bolsillo. Devuelve los kilos guardados
function alijoDescargar(){
  const mia=RANURAS.map(r=>ARMAS[backpack.ranura(r)]?.mun),bol=new Map(backpack.bolsillo().cosas),kg0=backpack.weight();
  let sobra=false;
  for(const [id,q] of backpack.exportState().stock){
    if(mia.includes(id)||!["material","supply","valor"].includes(backpack.items[id].kind))continue;
    const n=q-(bol.get(id)||0);
    if(n>0&&alijoMeter(id,n)<n)sobra=true;
  }
  const kg=kg0-backpack.weight();
  if(kg<=0)toast(sobra?"EL ALIJO ESTÁ LLENO":"NO TRAES NADA QUE GUARDAR","#ffb347",true);
  else{toast("ALIJO +"+kilos(kg)+(sobra?" · NO CUPO TODO":""),"#83ffd7",sobra);cicloGuardar();}
  return kg;
}
function alijoSacar(id,n){
  const A=ciclo.alijo,hay=A.stock[id]||0;n=Math.min(n,hay,backpack.room(id));
  if(n<=0)return 0;
  if(enRed){alijoPide("saca",id,n);return 0;}
  const k=backpack.add(id,n);
  if(!k)return 0;
  if(id==="cartucho")ciclo.aire.repuestos.push(...A.cart.splice(0,k));
  if(k<hay)A.stock[id]=hay-k;else delete A.stock[id];
  A.sacado+=alijoXP(id,k);armSaca(A,ARMI,id);
  cicloGuardar();
  return k;
}
/* ---- mejoras: el alijo más grande (de toda la sala) y tu mochila, pagadas con lo guardado. Las zonas suben con piezas (piezas.js) ---- */
function alijoMejoras(){
  const A=ciclo.alijo,M=CONFIG.inventario.mochilas;
  return [["almacen",A.nivel||0,n=>"Alijo de "+CONFIG.base.alijo[n]+" kg"],["mochila",backpack.nivel,n=>"Mochila de "+CONFIG.inventario.ancho+"×"+M[n].alto+" y "+M[n].kg+" kg"]].map(([que,n,nombre])=>{
    const cost=mejoraCuesta(que,n);
    return cost&&{que,nombre:nombre(n+1),cost,nota:"",hay:id=>A.stock[id]||0,puede:Object.entries(cost).every(([id,q])=>(A.stock[id]||0)>=q),
      hacer(){if(enRed)misionPide("alijo","mejora",que+":"+n);else if(alijoMejora(A,que,n))alijoMejorado(que,n+1);}};
  }).filter(Boolean);
}
function alijoMejorado(que,n){
  if(que==="mochila")backpack.mejorar(n);
  sfx("recoge");inventario.refrescar();cicloGuardar();
}
const alijoCuad=crearCuadricula(CONFIG.inventario.bandeja,150,id=>CONFIG.inventario.piezas[id]);
const alijoBandeja={
  alijo:true,cuad:alijoCuad,verbo:"Guardar",
  get titulo(){return"Alijo · "+alijoPeso().toFixed(1).replace(".",",")+" / "+alijoMax()+" kg";},
  get lleno(){return alijoPeso()/alijoMax();},
  ajusta(){alijoCuad.ajustar(new Map(Object.entries(ciclo.alijo.stock).filter(([id])=>CONFIG.inventario.piezas[id])));},
  sacar(p,n){alijoCuad.saca(p);return alijoSacar(p.id,n);},meter(id,n){const k=alijoMeter(id,n);if(k)cicloGuardar();return k;},mejoras:alijoMejoras
};
// cada uno ve el alijo acomodado a su manera, y así lo encuentra al volver: queda en este navegador. La primera vez parte ordenado
let alijoPuesto=false;
alijoCuad.recuerda=true;
function alijoAcomoda(){
  if(!alijoPuesto)try{alijoCuad.cargar(JSON.parse(localStorage.getItem("cv_alijo")));}catch(e){}
  const nuevo=!alijoCuad.piezas.length;alijoPuesto=true;
  alijoBandeja.ajusta();if(nuevo)alijoCuad.ordenar();
}
function alijoRecuerda(){if(alijoPuesto&&alijoCuad.piezas.length)try{localStorage.setItem("cv_alijo",JSON.stringify(alijoCuad.exportar()));}catch(e){}}
function alijoAbrir(){alijoAcomoda();openBackpack(false,alijoBandeja);}

/* ---- el lugar en la base: los casilleros y repisas de la entrada (metro-zonas.js). Lo llama bucle.js al crear las escenas ---- */
function alijoInstalar(){
  const [x,z,r]=CONFIG.volver.reservas.usa,y=escenas.metroBase.levels.base+0.02;
  escenas.get("metro-pm01").interactables.push({
    x,y,z,r,height:2.5,propia:true,txt:"ALIJO   ·   Q · GUARDAR TODO",si:()=>st.z<z+0.8,fn:alijoAbrir,alt:alijoDescargar // no desde la enfermería, por detrás de la cortina
  });
}

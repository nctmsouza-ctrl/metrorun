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
/* ---- mejoras: el alijo más grande (de toda la sala) y tu mochila, el taller y la enfermería, pagadas con lo guardado ---- */
function alijoMejoras(){
  const A=ciclo.alijo,M=CONFIG.inventario.mochilas;
  return [["almacen",A.nivel||0,n=>"Alijo de "+CONFIG.base.alijo[n]+" kg"],["mochila",backpack.nivel,n=>"Mochila de "+CONFIG.inventario.ancho+"×"+M[n].alto+" y "+M[n].kg+" kg"],["taller",A.taller||0,n=>"Taller de nivel "+(n+1)],["enfermeria",A.enf||0,n=>"Enfermería de nivel "+(n+1)+" · el filtro se gasta "+Math.round((1-ENF_.filtro[n])*100)+" % menos"],...Object.entries(ZONV.nombres).filter(([z])=>!ZON_.misiones[z]||hayOficio(A,ZON_.misiones[z][0].de)).map(([z,t])=>[z,A[z]||0,n=>t+" de nivel "+(n+1)])].map(([que,n,nombre])=>{
    const cost=mejoraCuesta(que,n);
    const M=zonaFalta(A,que,n);
    return cost&&{que,nombre:nombre(n+1),cost,nota:M?"Primero, la misión de "+OFI_[M.de].nombre+": "+M.nombre:"",hay:id=>A.stock[id]||0,puede:!M&&Object.entries(cost).every(([id,q])=>(A.stock[id]||0)>=q),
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
  ajusta(){alijoCuad.ajustar(new Map(Object.entries(ciclo.alijo.stock).filter(([id])=>CONFIG.inventario.piezas[id])));},
  sacar:(p,n)=>alijoSacar(p.id,n),meter(id,n){const k=alijoMeter(id,n);if(k)cicloGuardar();return k;},mejoras:alijoMejoras
};
function alijoAbrir(){alijoBandeja.ajusta();alijoCuad.ordenar();openBackpack(false,alijoBandeja);}

/* ---- el lugar en la base: junto a las cajas de la esclusa (lo llama bucle.js al crear las escenas) ---- */
function alijoInstalar(){
  const M=escenas.metroBase,o=M.origin,y=M.levels.base-(M.real?0.28:0),ax=o.x+(M.real?3.2:20.8),az=o.z+(M.real?2.5:11); // en la estación real, entre el mando y el taller, lejos del atrio
  escenas.get("metro-pm01").interactables.push({
    x:ax,y:y+0.3,z:az,r:2.8,height:2.5,propia:true,txt:"ALIJO   ·   Q · GUARDAR TODO",fn:alijoAbrir,alt:alijoDescargar
  });
  // marca gastada en el piso (un rectángulo pintado) donde se guarda y se saca
  const pintura=new THREE.MeshStandardMaterial({color:0x8a7446,roughness:0.95});
  for(const [w,d,dx,dz] of [[1.4,0.06,0,-0.5],[1.4,0.06,0,0.5],[0.06,1,-0.7,0],[0.06,1,0.7,0]]){
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,0.01,d),pintura);
    m.position.set(ax+dx,y+0.29,az+dz);escenas.metroScene.add(m);
  }
}

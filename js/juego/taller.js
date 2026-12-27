/* Metrorunners · js/juego/taller.js — reglas del taller de PM-01, del desgaste y las modificaciones de las armas, y del trueque con los sobrevivientes.
   En red las aplica el servidor; jugando sin servidor, las mismas funciones corren aquí. El nivel es de la sala y va con el alijo (A.taller, desde 0).
   Un arma se repara desarmando otra del alijo: una igual la deja como nueva y un arma rota, a medias (reparaCon).
   Nivel 1: repara, chalecos, herramientas y cuerpo a cuerpo · 2: munición con chatarra y pólvora · 3: mira, cargador ampliado y silenciador.
   Con piezas de jefe (caceria.js), desde el 2: una mejora de arma y una del traje por cada uno. Las del traje quedan en M.t, un bit por mejora (TAL_.trajes).
   Desgaste y modificaciones son de cada jugador por tipo de arma: M = {g:{arma: tiros dados}, m:{arma: [modificaciones]}}; al guardar el arma en el
   alijo van con ella (A.armas). Números en CONFIG.taller y CONFIG.oficios. Lo que se ve está en taller-vista.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const TAL_=CONFIG.taller,OFI_=CONFIG.oficios;TAL_.tela=TAL_.trajes.tela;
const tallerNivel=A=>(A.taller||0)+1;
// m a los que se le puede pedir algo a alguien: 2 desde su puesto, más lo que se aleja en su ronda. Sin eso, al hablarle lejos del puesto no pasaba nada
const oficioR=o=>2+Math.max(0,...(OFI_[o].ronda||[]).map(q=>Math.hypot(q[0]-OFI_[o].x,q[1]-OFI_[o].z)));
const puntoCerca=(s,p)=>!!s.pm&&Math.hypot(s.x-p.x,s.z-p.z)<(p.r||2)+1.5&&Math.abs(s.y-p.y)<3;

/* ---- estado de las armas ---- */
const _armSello=new WeakMap(); // M -> {arma: si este tiro no la gasta}
const armNueva=()=>({g:{},m:{}});
const ARMI=armNueva(); // las mías, en el navegador (en red, lo que manda el servidor)
const armGasto=(M,id)=>TAL_.dura[id]?Math.min(1,(M.g[id]||0)/TAL_.dura[id]):0; // 0 nueva, 1 rota
const TRAJES_=Object.values(TAL_.trajes).reduce((n,D)=>n|D.bit,0),armTraje=(M,q)=>!!(M&&M.t&TAL_.trajes[q].bit); // mejoras del traje
const trajeCon=(j,q)=>armTraje(redMundo?j.arm:j===players[0]?ARMI:null,q); // ¿la trae puesta j? En el servidor, la de cada uno
const trajeFrena=j=>trajeCon(j,"hombreras")?TAL_.trajes.hombreras.empuje:1; // cuánto lo bota la embestida de un jefe
const armRota=(M,id)=>armGasto(M,id)>=1;
// un tiro o golpe más; false si es de fuego y está rota: no dispara
function armUsa(M,id){
  if(!TAL_.dura[id])return true;
  if(armRota(M,id))return !CONFIG.armas[id].mun;
  if(M.m[id]?.includes("sellos")){let S=_armSello.get(M);if(!S)_armSello.set(M,S={});if(S[id]=!S[id])return true;} // tiro por medio
  M.g[id]=(M.g[id]||0)+1;return true;
}
// los datos del arma con sus modificaciones: lo que no cambian sale del arma original
const _armCon=new Map();
function armaCon(id,M){
  const a=CONFIG.armas[id],m=M.m[id];if(!m||!m.length)return a;
  const k=id+":"+m;let c=_armCon.get(k);
  if(!c){
    _armCon.set(k,c=Object.create(a));
    for(const q of m){const D=TAL_.mods[q];for(const d in D.cambia){const v=c[d]*D.cambia[d];c[d]=d==="cap"||d==="ruido"?Math.round(v):v;}if(D.sordo)c.sordo=D.sordo;if(D.patea)c.patea=D.patea;}
    if(c.pasos&&c.recarga!==a.recarga)c.pasos=a.pasos.map(t=>t*c.recarga/a.recarga); // los sonidos y las manos, al mismo compás
  }
  return c;
}
const armaMia=id=>armaCon(id,ARMI);
// al alijo y de vuelta: el desgaste y las modificaciones van con el arma
function armGuarda(A,M,id){
  if(!TAL_.dura[id])return;
  if(M.g[id]||M.m[id])(A.armas[id]||(A.armas[id]=[])).push([M.g[id]||0,M.m[id]||[]]);
  delete M.g[id];delete M.m[id];
}
function armSaca(A,M,id){
  if(!TAL_.dura[id])return;
  const L=A.armas[id],q=L&&L.shift();
  delete M.g[id];delete M.m[id];
  if(q){if(q[0])M.g[id]=q[0];if(q[1].length)M.m[id]=q[1];if(!L.length)delete A.armas[id];}
}
const _armMods=(id,L)=>Array.isArray(L)?Object.keys(TAL_.mods).filter(m=>L.includes(m)&&TAL_.mods[m].en.includes(id)):[];
const _armTiros=(id,n)=>Number.isInteger(n)?clamp(n,0,TAL_.dura[id]):0;
// lo guardado en el navegador, sin nada que no valga
function armGuardado(g){
  const M=armNueva();
  for(const id in TAL_.dura){const n=_armTiros(id,g?.g?.[id]),m=_armMods(id,g?.m?.[id]);if(n)M.g[id]=n;if(m.length)M.m[id]=m;}
  if(Number.isInteger(g?.t)&&g.t>0&&g.t&TRAJES_)M.t=g.t&TRAJES_;
  return M;
}
// lo del taller que va con el alijo: se completa desde el guardado g (o de cero)
function tallerGuardado(A,g){
  const {taller,armas,gente,enc,abre,sigue,com}=g||{}; // primero se lee: A y g pueden ser el mismo
  A.taller=Number.isInteger(taller)?clamp(taller,0,TAL_.cuesta.length-1):0;
  A.com=comGuardado(com);A.armas={};A.enc={};A.abre=zonasGuardadas(abre);A.pend=pendGuardado(g?.pend);{const d=datoGuardado(g?.dat);if(d)A.dat=d;else delete A.dat;}zonasUsoGuardado(A,g);pzGuardado(A,g);
  if(tableroVale(sigue))A.sigue=sigue;else delete A.sigue; // la misión elegida en el tablero
  for(const id in TAL_.dura){const L=armas?.[id];if(Array.isArray(L)&&L.length&&A.stock[id])A.armas[id]=L.slice(0,A.stock[id]).map(q=>[_armTiros(id,q?.[0]),_armMods(id,q?.[1])]);}
  const C=Array.isArray(g?.caidos)?Object.keys(CAZ_JEFE).filter(q=>g.caidos.includes(q)):[];if(C.length)A.caidos=C;else delete A.caidos; // los jefes que cayeron en su cacería (caceria.js)
  A.gente=Object.keys(OFI_).filter(o=>Array.isArray(gente)&&gente.includes(o));
  for(const o of A.gente)if(Number.isInteger(enc?.[o])&&enc[o]>0)A.enc[o]=Math.min(enc[o],OFI_[o].encargos.length); // cuántos lleva cumplidos
  return A;
}
// lo que cambió de mis armas desde el último envío; null si nada
function armVer(j){const k=JSON.stringify(j.arm);if(k===j.armVisto)return null;j.armVisto=k;return j.arm;}
// en red: tiro aceptado de j. Suma el desgaste (no en un duelo) y lo que se oye, que lo decide el arma y no su PC
function armTiro(w,j,id){
  if(w.duelo)return true;
  if(!armUsa(j.arm,id))return false;
  j.ruido=Math.max(j.ruido,armaCon(id,j.arm).ruido);return true;
}
// con un arma rota en la mano no se acepta el daño de una buena (1,5 s de gracia: lo que ya iba volando)
function armTope(j,dt){
  j.rotaT=j.arma&&j.arm&&armRota(j.arm,j.arma)?(j.rotaT||0)+dt:0;
  return j.rotaT>1.5?TAL_.rotaTope:1;
}

/* ---- el banco y los sobrevivientes. A: alijo · js: los de la sala · avisa(e): lo que pasó ---- */
const hayOficio=(A,o)=>!!A.gente&&A.gente.includes(o);
const reparaRinde=A=>Math.min(1,TAL_.repara.rota*(hayOficio(A,"mecanico")?OFI_.mecanico.repara:1)*(A.lleva==="herramientas"?TAL_.reparaTren:1)/(A.linea?LIN_.fuerte:1)); // cuánto arregla un arma rota: Nacho, las herramientas del tren (senalDon) y la línea con El Tendido encima (lineaDon) se multiplican
// con qué se puede reparar id: [{con: qué se desarma, queda: gasto con que queda}], la mejor primero
const reparaCon=(M,id,A)=>{const g=armGasto(M,id);return !g?[]:[[id,TAL_.repara.igual],["rota",reparaRinde(A)]].filter(([c])=>A.stock[c]>0).map(([con,k])=>({con,queda:Math.max(0,Math.round((g-k)*100)/100)}));};
const reparaApuro=(M,id,A)=>armGasto(M,id)>=TAL_.avisa&&!!CONFIG.armas[id].mun&&!reparaCon(M,id,A).length; // el juego avisó y no hay otra que desarmar: arreglo a la rápida (TAL_.apuro)
// saca una del alijo para desarmarla: de las iguales, la más gastada
function reparaDesarma(A,c){
  alijoGasta(A,{[c]:1});const L=A.armas[c];if(!L)return;
  if(L.length>(A.stock[c]||0))L.splice(L.reduce((m,q,i)=>q[0]>L[m][0]?i:m,0),1);if(!L.length)delete A.armas[c];
}
const encargoDe=(A,o)=>OFI_[o].encargos[A.enc[o]||0]; // el que pide ahora; undefined si ya no le falta nada
const tallerHaceYa=(A,r)=>!!r&&tallerNivel(A)>=r.nivel;
const modSirve=(A,M,id,m)=>Object.hasOwn(TAL_.mods,m)&&tallerNivel(A)>=TAL_.mods[m].nivel&&TAL_.mods[m].en.includes(id)&&!(M.m[id]||[]).includes(m);
const telaSirve=(A,M,q="tela")=>Object.hasOwn(TAL_.trajes,q)&&!armTraje(M,q)&&tallerNivel(A)>=TAL_.trajes[q].nivel;
// el cartucho del alijo con menos aire, si trae menos de "tope" s; -1 si no hay. En el servidor A.cart son segundos; en el navegador, cartuchos
const cartSeg=c=>c.seg??c;
function cartGastado(A,tope){let m=-1;A.cart.forEach((c,i)=>{if(cartSeg(c)<(m<0?tope:cartSeg(A.cart[m])))m=i;});return m;}
// con agua en PM-01 (Cámara de Bombeo) el cartucho limpio vuelve con más aire
const limpiaDa=(A,o)=>A.agua?EQ_.destino.grieta.limpia:o.limpia.da;
function tallerUsar(A,j,accion,dato,js,avisa){
  const s=j.st,[p,q]=String(dato).split(":"),M=j.arm,banco=puntoCerca(s,TAL_),o=Object.hasOwn(OFI_,p)&&A.gente.includes(p)&&puntoCerca(s,{...OFI_[p],r:oficioR(p)})?OFI_[p]:null;
  if(s.inmovil)return;
  // sacado: si lo guarda en el alijo no se le paga de nuevo. Lo que no le quepa vuelve al alijo. Un arma entregada viene nueva
  const entrega=c=>{for(const [id,n] of Object.entries(c)){A.sacado+=alijoXP(id,n);delete M.g[id];delete M.m[id];avisa({t:"saca",j:j.id,id,n,cart:[]});}};
  if(accion==="repara"){
    if(banco&&Object.hasOwn(TAL_.dura,p)){ // dato: "arma:qué se desarma"; sin eso, lo mejor que haya
      const L=reparaCon(M,p,A),r=q?L.find(k=>k.con===q):L[0];
      if(r){reparaDesarma(A,r.con);M.g[p]=Math.round(TAL_.dura[p]*r.queda);if(!M.g[p])delete M.g[p];avisa({t:"repara",j:j.id});}
      else if(reparaApuro(M,p,A)){M.g[p]=Math.round(TAL_.dura[p]*TAL_.apuro);avisa({t:"repara",j:j.id});}
    }
  }else if(accion==="mod"){
    if(banco&&Object.hasOwn(TAL_.dura,p)&&modSirve(A,M,p,q)&&alijoGasta(A,TAL_.mods[q].cuesta)){M.m[p]=[...(M.m[p]||[]),q];avisa({t:"repara",j:j.id});}
  }else if(accion==="traje"){
    if(banco&&telaSirve(A,M,p)&&alijoGasta(A,TAL_.trajes[p].cuesta)){M.t=(M.t||0)|TAL_.trajes[p].bit;avisa({t:"repara",j:j.id});}
  }else if(accion==="hace"){
    const r=TAL_.hace[p];if(banco&&tallerHaceYa(A,r)&&alijoGasta(A,r.cuesta))entrega({[r.id]:r.n});
  }else if(accion==="cambia"){
    const c=o&&o.cambia[q];if(c&&alijoGasta(A,c.por))entrega(c.da);
  }else if(accion==="limpia"&&o&&o.limpia){ // el cartucho más gastado del alijo, por uno a medias
    const da=limpiaDa(A,o),i=cartGastado(A,da);
    if(i>=0&&alijoGasta(A,o.limpia.por)){
      A.cart.splice(i,1);alijoGasta(A,{cartucho:1});A.sacado+=alijoXP("cartucho",1);
      avisa({t:"saca",j:j.id,id:"cartucho",n:1,cart:[da]});
    }
  }else if(accion==="encargo"&&o&&encargoDe(A,p)&&alijoGasta(A,encargoDe(A,p).pide)){
    const q=encargoDe(A,p),n=A.enc[p]||0;A.enc[p]=n+1;entrega(q.da);
    for(const k of js)k.xpAlijo=(k.xpAlijo||0)+q.xp;
    avisa({t:"encargo",j:j.id,o:p,n});
  }
}
// lo llaman las misiones de rescate: desde ahí vive en PM-01 y abre su tienda. false si no existe o ya estaba
function sobrevivienteRescata(w,o){
  if(!Object.hasOwn(OFI_,o)||w.alijo.gente.includes(o))return false;
  w.alijo.gente.push(o);w.mis.ev.push(["ciclo",{t:"rescate",o}]);return true;
}

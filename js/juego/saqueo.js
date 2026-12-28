/* Metrorunners · js/juego/saqueo.js — de dónde salen chatarra, circuitos, cartuchos de aire y energía: enemigos, armarios y
   puntos de saqueo (botin-suelo.js). Cantidades y lugares en CONFIG.botin; las tablas, en botin.js. En red, lo que deja un
   enemigo le llega igual a todos los que están cerca. Se carga también en el servidor. Script clásico: el orden de carga de index.html importa. */
"use strict";
const BOT=CONFIG.botin,CAJAS=[];
const esSuministro=i=>i.kind==="material"||i.kind==="supply";
// suma {id:cantidad} a la mochila b; devuelve los nombres de lo que cupo
function darBotin(b,cosas){
  const L=[];
  for(const id in cosas){const n=b.add(id,cosas[id]);if(n)L.push(b.items[id].name+(n>1?" ×"+n:""));}
  return L;
}
const esDeCaja=i=>i.kind!=="weapon"; // los muebles de saqueo dan además chalecos y lanzables
// cuántas balas quedan de las que habría en un mueble, un armario o una criatura (CONFIG.botin.halla)
const hallaBalas=n=>Math.max(1,Math.round(n*BOT.halla));
// n tiradas de la tabla, solo materiales y suministros (las armas salen de los armarios)
function tirarBotin(tabla,n,rand,filtro=esSuministro){
  const c={};
  for(let i=0;i<n;i++){const x=rollLoot(tabla,rand,filtro);c[x.id]=(c[x.id]||0)+(MUNI[x.id]?hallaBalas(x.qty):x.qty);}
  return c;
}
// balas para un arma que lleves, la que tenga menos en proporción a lo que cabe, y a veces un filtro de aire y un botiquín
function botinViaje(b,veces,filtro,botiquin=0){
  const c={},L=munFalta(b);
  if(L.length&&veces)c[L[0]]=hallaBalas(MUNI[L[0]].suelta*veces);
  if(simRnd()<filtro)c.cartucho=1;
  if(simRnd()<botiquin)c.medkit=1;
  return c;
}
// azar fijo por enemigo: en red todos los navegadores sacan lo mismo del mismo enemigo
function azarDe(id){
  let n=0;
  return()=>{let t=Math.imul(id*31+(++n),0x85ebca6b);t^=t>>>13;t=Math.imul(t,0xc2b2ae35);return((t^(t>>>16))>>>0)/4294967296;};
}
function sueltaBotin(e){
  const b=enMano();if(!b)return;
  const azar=e.id?azarDe(e.id):simRnd;
  if(!e.isBoss&&azar()>BOT.enemigoProb)return;
  const L=darBotin(b,tirarBotin(MAIPU_MAP.lootTableAt(e.x,e.z),e.isBoss?BOT.jefeTiradas:1,azar));
  if(!L.length)return;
  recogido(L);sfx("recoge");
}
// lo que trae un mueble: lo fijo de ese punto, lo de su clase de lugar, unas tiradas de la tabla y lo que solo sirve en PM-01
function contenidoCaja(c,b,r=rachaMia()){
  const q=BOT.lugares[c.lugar||lugarDe(c)],todo=botinViaje(b,q.balas,q.filtro,q.botiquin);
  for(const L of [c.da||{},(nocheZona(c.x,c.y||0,c.z)?nocheTira:tirarBotin)(q.tabla,c.tiradas||q.tiradas,simRnd,esDeCaja)])for(const id in L)todo[id]=(todo[id]||0)+L[id];
  for(const id in q.valor)if(simRnd()<q.valor[id])todo[id]=(todo[id]||0)+1;
  const V=Object.keys(q.valor).filter(id=>id!=="antidoto");
  if(r&&V.length&&simRnd()<VOL_.racha.suerte*r){const id=V[simRnd()*V.length|0];todo[id]=(todo[id]||0)+1;} // la racha de salidas (pendientes.js)
  return todo;
}
// s hasta que algo revisado vuelve a tener cosas: cada día del juego que pasa puede ser
function reponeEn(){const R=BOT.reponer;let d=1;while(d<R.maxDias&&simRnd()>=R.prob)d++;return d*CONFIG.cielo.diaMinutos*60;}
// los puntos de saqueo: qué hay, quién lo toma y cómo se ve están en botin-suelo.js y botin-vista.js. abre: hasta cuándo está vacío (0: queda algo)
for(const q of BOT.cajas)if(!BOT.suelo.sin.includes(q.id))CAJAS.push({...q,abre:0,lugar:lugarDe(q)});

/* Metrorunners · js/juego/botin-suelo.js — reglas del botín que se ve: cada punto de saqueo tiene cosas de verdad sobre su mueble y se toman de a una.
   Es de todos: en red lo lleva el servidor (w.suelo) y lo que toma uno desaparece para los demás; jugando solo, las mismas reglas corren aquí (SUE_SOLO).
   Del navegador: ["botin","toma","punto:vez:objeto:cuántas"]; de vuelta, el suceso sueloDa solo para quien lo tomó. A cada uno le llegan los puntos cercanos que cambiaron (sueloVer).
   Dibujo y teclas: botin-vista.js. Números: CONFIG.botin.suelo. Sin dibujo: se carga también en el servidor, antes de saqueo.js. Script clásico. */
"use strict";
const SUE=CONFIG.botin.suelo;
const sueloNuevo=()=>({P:{},n:0,t:0}); // P: por punto (su número en CAJAS) {g: vez que se llenó, v: su último cambio, L: [[cosa, había, quedan]…], t: s para reponerse} · n: cambia cuando cambia algo
const SUE_SOLO=sueloNuevo(),sueloVacio=p=>p.L.every(q=>!q[2]);
const sueloLejos=(c,j)=>Math.abs(j.st.y-(c.y||0))>SUE.piso?1e9:Math.hypot(j.st.x-c.x,j.st.z-c.z);

/* ---- qué hay ---- */
// una mochila de mentira que solo sabe qué armas lleva ese jugador: en red el servidor no conoce la de verdad, así que van las de su vocación
const sueloMochila=j=>{const L=armasMias({voc:j.vocacion||prog.voc,base:j.prog?.base});return{ranura:r=>L.find(id=>ARMAS[id].ranura===r)||null,quantity:()=>0};};
// {cosa: cantidad} → objetos que se ven: de a una, o en montones como dice "monton"; la munición va entera en su caja
function sueloParte(todo){
  const L=[];
  for(const id in todo){
    let n=todo[id];const m=MUNI[id]?n:SUE.monton[id]||1;
    for(;n>0;n-=m)L.push([id,Math.min(n,m)]);
  }
  while(L.length>SUE.tope){ // demasiadas: se juntan las del que más se repite
    const v={};for(const [id] of L)v[id]=(v[id]||0)+1;
    const id=Object.keys(v).sort((a,b)=>v[b]-v[a])[0];if(v[id]<2)break;
    const k=L.findIndex(q=>q[0]===id),q=L.splice(k,1)[0];L.filter(q=>q[0]===id).sort((a,b)=>a[1]-b[1])[0][1]+=q[1];
  }
  return L.map(([id,n])=>[id,n,n]);
}
// lo de siempre de ese punto, y además: balas para el arma de cada uno y más cosas cuantos más sean
function sueloTira(c,js){
  if(js.length===1&&!redMundo)return sueloParte(contenidoCaja(c,enMano()||sueloMochila(js[0])));
  const todo={},suma=L=>{for(const id in L)todo[id]=(todo[id]||0)+L[id];},q=BOT.lugares[c.lugar],K=CONFIG.base.botinPorJugadores,k=K[Math.min(js.length,K.length)-1];
  suma(contenidoCaja({...c,tiradas:Math.round((c.tiradas||q.tiradas)*k)},sueloMochila(js[0]),Math.max(...js.map(j=>j.prog?.sal?.r||0))));
  for(const j of js.slice(1))if(q.balas){const b=munFalta(sueloMochila(j))[0];if(b)suma({[b]:hallaBalas(MUNI[b].suelta*q.balas)});}
  return sueloParte(todo);
}

/* ---- el paso y tomar ---- */
// js: todos los de la sala. Un punto se llena cuando alguien se acerca y queda igual hasta que toman algo; después se repone solo si no hay nadie cerca
function sueloPaso(S,dt,js){
  if((S.t-=dt)>0)return;
  const pasa=0.5-S.t;S.t=0.5;
  const afuera=js.filter(j=>!enMetro(j)&&j.st.hp>0);
  for(let i=0;i<CAJAS.length;i++){
    const c=CAJAS[i],p=S.P[i];
    if(p&&p.t===undefined||!p&&!afuera.length)continue;
    const d=Math.min(1e9,...afuera.map(j=>sueloLejos(c,j)));
    if(!p){if(d<SUE.llega){S.P[i]={g:++S.n,v:S.n,L:sueloTira(c,js)};}}
    else if((p.t-=pasa)<=0&&d>SUE.repone){delete S.P[i];S.n++;}
  }
}
// toma n del objeto k del punto i. Devuelve {id, n}, o null si ya no está, está lejos o el pedido no vale
function sueloToma(S,j,dato){
  const s=j.st;
  const [i,g,k,n]=String(dato).split(":").map(Number),p=Number.isInteger(i)&&Object.hasOwn(S.P,i)?S.P[i]:null,q=p&&p.g===g?p.L[k]:null;
  if(!q||!Array.isArray(q)||!(Number.isInteger(n)&&n>0)||s.pm||s.inmovil||s.hp<=0)return null;
  const c=CAJAS[i];if(Math.hypot(s.x-c.x,s.z-c.z)>SUE.alcance||Math.abs(s.y-(c.y||0))>2.5)return null;
  const da=Math.min(n,q[2]);if(!da)return null; // otro llegó primero
  q[2]-=da;p.v=++S.n;if(p.d&&k<p.d&&S.dat)S.dat.hallo=misId(j)||-1; // era el dato de Rubén (dato.js)
  if(p.t===undefined)p.t=reponeEn();
  return{id:q[0],n:da};
}
function sueloUsar(w,j,accion,dato){
  if(accion!=="toma"||w.duelo||!w.suelo)return;
  const e=sueloToma(w.suelo,j,dato);if(e)w.mis.ev.push(["ciclo",{t:"sueloDa",...e,j:j.id}]);
}
/* lo que el jugador j todavía no sabe: [de cero, [punto, vez, objetos]…]; un punto sin objetos se repuso y se olvida. null si nada.
   Con el mapa entero lleno serían decenas de KB por cada cosa que alguien toma: por eso va solo lo cercano y solo lo que cambió */
function sueloVer(S,j){
  if(!S)return null;
  const nuevo=!j.sueloVisto,V=j.sueloVisto||(j.sueloVisto=new Map()),r=[nuevo?1:0];
  for(const i of V.keys())if(!S.P[i]){V.delete(i);r.push([i]);}
  for(const i in S.P){const p=S.P[i];if(V.get(+i)!==p.v&&Math.hypot(CAJAS[i].x-j.st.x,CAJAS[i].z-j.st.z)<SUE.avisa){V.set(+i,p.v);r.push([+i,p.g,p.L]);}}
  return nuevo||r.length>1?r:null;
}

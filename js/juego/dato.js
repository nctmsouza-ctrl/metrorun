/* Metrorunners · js/juego/dato.js — reglas de «El dato de Rubén»: un mueble de saqueo de verdad que trae algo bueno. Uno a la vez para toda la sala; al tomarlo sale otro, en otro lugar y de otra clase.
     A.dat = {n: cuántos van, s: semilla de la partida, q: lo que le falta a la gente de PM-01, si algo (datoPide)}: va con el alijo, así viaja y se guarda solo, y todos calculan el mismo lugar (datoCual)
     S.dat = {n, i, puesto: ¿ya se puso en el mueble?, sale: ¿ya salieron las que lo cuidan?}: del botín (botin-suelo.js), no se guarda
   Parte desde que Catalina está en PM-01. Números y frases en CONFIG.volver.dato; lo que se ve, en dato-vista.js. Corre igual jugando solo y en el servidor.
   Script clásico: va después de pendientes.js. */
"use strict";
const DAT_=CONFIG.volver.dato;
const datoGuardado=g=>g&&Number.isInteger(g.n)&&Number.isInteger(g.s)?{n:clamp(g.n,0,999),s:clamp(g.s,1,1e9),...(Object.hasOwn(DAT_.gente,g.q||"")&&{q:g.q})}:null;
const datoDe=A=>DAT_.lista[(A.dat?.n||0)%DAT_.lista.length];
const _dat={}; // los lugares que valen de cada clase, y el último que se calculó
function datoLugares(k){
  if(_dat[k])return _dat[k];
  const e=MAIPU_MAP.metroEntrance(),L=[];
  CAJAS.forEach((c,i)=>{const y=c.y||0;if(c.lugar===k&&y>-0.5&&y<2.5&&!inSafe(c.x,c.z)&&!COMUNIDADES.some(q=>Math.hypot(q.cfg.x-c.x,q.cfg.z-c.z)<q.cfg.r+DAT_.comunidad))L.push([i,Math.hypot(c.x-e.x,c.z-e.z)]);});
  return _dat[k]=L;
}
// el número en CAJAS del n-ésimo; prev: el anterior, para que no quede al lado
function datoElige(n,s,prev){
  const D=DAT_.lista[n%DAT_.lista.length],T=datoLugares(D.lugar),b=Math.min(DAT_.tope,DAT_.lejos[1]+n*DAT_.suma),a=Math.min(DAT_.lejos[0]+n*DAT_.suma/2,b/2);
  const lejos=q=>!prev||Math.hypot(CAJAS[q[0]].x-prev.x,CAJAS[q[0]].z-prev.z)>DAT_.junto;
  let L=T.filter(q=>q[1]>=a&&q[1]<=b&&lejos(q));if(!L.length)L=T.filter(lejos);if(!L.length)L=T;
  const r=azarDe(s+n*7919);r();return L[Math.floor(r()*L.length)][0];
}
function datoCual(A){
  if(!A.dat||!hayOficio(A,"medica"))return-1;
  const {n,s}=A.dat;if(_dat.n===n&&_dat.s===s)return _dat.i;
  let p=null,i=-1;for(let k=0;k<=n;k++){i=datoElige(k,s,p);p=CAJAS[i];} // cada uno depende del anterior; se calcula una vez por dato
  Object.assign(_dat,{n,s,i});return i;
}
// lo que más le falta a la gente (v: vecinos.js) y no está en el alijo: "conservas", "scrap" para el ventilador, "reserva" si hay para hoy pero no para la semana, o ""
const datoPide=(v,A)=>{const n=v?vecVivos(v).length:0,hay=n&&(v.comida+(A.stock.conservas||0)*VEC_.caja)/n;return!n?"":hay<VOL_.gente.pocos?"conservas":v.fan<VEC_.gastada&&!vecCorrea(v,A)?"scrap":hay<VOL_.gente.reserva?"reserva":"";};
// lo que trae: primero lo que pide la gente, después lo propio de ese dato
const datoDa=(A,r)=>{const D=datoDe(A),q=A.dat?.q,da=q?{[DAT_.gente[q].cosa||q]:DAT_.gente[q].n}:{};for(const id in D.da)da[id]=(da[id]||0)+D.da[id];if(r>=DAT_.desde)for(const id in D.mas)da[id]=(da[id]||0)+D.mas[id];return da;};
// v: los vecinos. un paso, después de sueloPaso. Devuelve lo que pasó: dato (lo encontraron)
function datoPaso(S,A,js,v){
  if(!hayOficio(A,"medica"))return[];
  if(!A.dat)A.dat={n:0,s:1+Math.floor(simRnd()*1e6)};
  if(S.dat?.hallo){
    const p=S.P[S.dat.i];if(p)delete p.d;
    const j=S.dat.hallo,id=datoDe(A).id;A.dat={...A.dat,n:(A.dat.n+1)%1000};S.dat=null;return[{t:"dato",id,j}];
  }
  const i=datoCual(A),c=CAJAS[i];
  if(!S.dat||S.dat.n!==A.dat.n||S.dat.i!==i)S.dat={n:A.dat.n,i,puesto:false,sale:false,hallo:null};
  const T=S.dat,D=datoDe(A),fuera=js.filter(j=>!enMetro(j)&&j.st.hp>0),d=Math.min(1e9,...fuera.map(j=>sueloLejos(c,j)));
  const pide=datoPide(v,A);
  if(pide!==(A.dat.q||"")&&d>SUE.repone){ // cambió lo que falta: si no hay nadie cerca, el mueble se arma de nuevo
    const {q,...o}=A.dat;A.dat=pide?{...o,q:pide}:o;if(T.puesto){delete S.P[i];S.n++;T.puesto=false;}
  }
  const p=S.P[i];
  if(!T.puesto&&p&&d<SUE.llega){ // arriba de lo que ya había; lo que no cabe a la vista, no va
    const L=sueloParte(datoDa(A,Math.max(...js.map(j=>j.prog?.sal?.r||0))));
    S.P[i]={g:++S.n,v:S.n,d:L.length,L:[...L,...p.L.filter(q=>q[2]>0)].slice(0,SUE.tope)};T.puesto=true;
  }else if(T.puesto&&!p)T.puesto=false;
  if(D.cuida&&!T.sale&&d<DAT_.sale){
    T.sale=true;
    for(const e of calSaca(D.tipos,D.cuida+js.length-1,c.x,c.z,[8,20],10,{lvl:Math.max(...js.map(j=>j.prog.lvl))})){e.leash=PEN_.correa;e.prov=e.alert=6;e.lastX=c.x;e.lastZ=c.z;}
  }
  return[];
}

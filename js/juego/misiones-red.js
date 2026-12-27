/* Metrorunners · js/juego/misiones-red.js — las misiones en la partida en red, lado del navegador: pide al servidor cada acción, copia el estado que
   manda y cuenta lo que pasó con los mismos avisos de jugar solo (avanzadas-vista.js, estanque-vista.js).
   El servidor está en js/core/red-misiones.js. Los premios y el botiquín son de cada uno: nadie le quita el suyo a otro.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
function misionPide(m,que,dato){ZR.usos.push(dato===undefined?[m,que]:[m,que,dato]);}
const misMio=id=>id===red.id?0:id; // en las reglas, el jugador de este PC es el 0
const misNombre=id=>(red.jugadores.find(j=>j.id===id)?.nombre||"JUGADOR "+id).toUpperCase(),misCon=(id,a,b)=>(red.jugadores.find(j=>j.id===id)?.nombre?b:a)+misNombre(id),
  misEl=id=>misCon(id,"EL ",""),misAl=id=>misCon(id,"AL ","A "); // con nombre propio va sin artículo
function redMisiones(mi,me){
  const a=AVZ.a,e=EV.e;
  if(mi.alijo)alijoRed(mi.alijo);
  if(mi.bultos)bultosRed(mi.bultos);
  if(mi.suelo)sueloRed(mi.suelo);
  if(mi.com)COM_RED.ira=mi.com;
  if(mi.torre){
    const {cargas,vidas,votos,pta,...t}=mi.torre;
    Object.assign(a,t);
    a.cargas=new Map(cargas.map(([id,b])=>[misMio(id),b]));
    a.votos=new Map(votos.map(([id,k])=>[misMio(id),k]));
    a.accesos.forEach((c,i)=>{c.vida=vidas[i];c.avisado=c.vida<AVZ.C.accesoVida*0.4;avzCaja(a,c);});
    Object.assign(a.pta,pta,{at:new Map(pta.at.map(([id,k])=>[misMio(id),k]))});
    avanzadaSegura(a);avzAscCaja(a);ptaCajas(a);
  }
  if(mi.estanque){
    const {lleva,balsa,at,...t}=mi.estanque;
    Object.assign(e,t);
    e.lleva=new Set(lleva.map(misMio));e.at=new Map(at.map(([id,k])=>[misMio(id),k]));viaPoner(e);
    balsa.forEach((y,i)=>{if(Math.abs(e.balsa[i]-y)>0.12)e.balsa[i]=y;}); // se mueven solas al mismo ritmo: solo se corrige si se separan
  }
  if(mi.resc)rescRed(mi.resc);
  if(mi.zona){if(mi.zona.z?.e===1)mi.zona.z.j=misMio(mi.zona.z.j);Object.assign(ZONV.p,mi.zona);}
  if(mi.pend){const q=mi.pend;q.j=misMio(q.j);if(q.k&&q.k.j!==undefined)q.k.j=misMio(q.k.j);Object.assign(PENV.p,q);}
  if(mi.enca)encRed(mi.enca);
  if(mi.conductor)conRed(mi.conductor);
  if(mi.intro)introRed(mi.intro);
  if(mi.filtro)filRed(mi.filtro);
  if(mi.linea)linRed(mi.linea);
  if(mi.senal)senRed(mi.senal);
  if(mi.caceria){Object.assign(CAZ.p,mi.caceria);cfvRed(CAZ.p);}
  if(mi.calle!==undefined)calRed(mi.calle);
  for(const [m,q] of me)misionSuceso(m,q);
}
function misionSuceso(m,e){
  if(m==="ciclo"){cicloSuceso(e);return;}
  if(m==="hab"){habSuceso(e);return;}
  if(m==="calle"){calSuceso({...e,mio:e.j===red.id,xp:e.xp&&e.xp[red.id]});return;}
  if(m==="resc"){rescSuceso({...e,mio:e.j===red.id,xp:e.xp&&e.xp[red.id]});return;}
  if(m==="zona"){zonaSuceso({...e,mio:e.j===red.id});return;}
  if(m==="pend"){pendSuceso({...e,mio:e.j===red.id});return;}
  if(m==="enca"){encSuceso({...e,mio:e.j===red.id});return;}
  if(m==="conductor"){conSuceso({...e,mio:e.j===red.id,xp:e.xp&&e.xp[red.id]});return;}
  if(m==="senal"){senSuceso({...e,mio:e.j===red.id,xp:e.xp&&e.xp[red.id]});return;}
  if(m==="linea"){linSuceso({...e,mio:e.j===red.id,xp:e.xp&&e.xp[red.id]});return;}
  if(m==="caceria"){cazSuceso({...e,mio:e.j===red.id});return;}
  if(m==="filtro"){filSuceso({...e,mio:e.j===red.id,xp:e.xp&&e.xp[red.id]});return;}
  const mio=e.j===red.id,q=e.q&&AVZ.C.accesos.find(c=>c.id===e.q);
  if(e.t==="juego"){if(mio)misionJuego(m,e);return;}
  if(e.t==="no"){if(mio)m==="torre"?avzNo(e.por):toast(EV_NO[e.por],"#ffb347");return;}
  if(e.t==="corta"&&mio&&MJ.g&&MJ.dueno===m)minijuegoCerrar();
  if(!mio&&["carga","falla","vano","corta","ahogo","deja"].includes(e.t))return; // esto solo le importa a quien le pasó
  if(e.t==="deja"){toast((AVZ.a.fase===2?"TRANCA":"BATERÍA")+" EN EL SUELO","#e8dcc0",true);sfx("clava");return;}
  (m==="torre"?avzContar:evContar)([{...e,q}]);
}
// el servidor aceptó: el minijuego corre en este PC y se le avisa cómo terminó
function misionJuego(m,e){
  const g=nuevoJuego(e.juego,prog.voc,e.que==="palanca"&&m==="torre"?AVZ.C.palanca:0);
  minijuegoAbrir(g,m==="torre"?avzTitulo(e.que,e.id):evTitulo(e.que),k=>mjTecla(g,k),()=>misionPide(m,"suelta"),m,gano=>misionPide(m,"fin",gano?1:0));
}
// lo que llevan los demás en las manos
function updMisionesRed(){
  if(!enRed)return;
  for(const o of otros.values()){
    const b=AVZ.a.cargas.has(o.id),r=EV.e.lleva.has(o.id);
    const tr=b&&AVZ.a.cargas.get(o.id)==="tranca";if(tr&&!o.tranca)o.tranca=ptaMano();
    if(b&&!o.bateria)o.bateria=AVZ.mano();
    if(r&&!o.rodete)o.rodete=EV.mano();
    cargarBulto(o.K,tr?o.tranca:b?o.bateria:r?o.rodete:pzBulto(o));
  }
}

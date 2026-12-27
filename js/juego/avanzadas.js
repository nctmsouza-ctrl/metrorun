/* Metrorunners · js/juego/avanzadas.js — reglas de las avanzadas: zonas de la ciudad que se levantan entre varios (hoy, la torre médica).
   Tres puestos abiertos a la vez: arriba (fusibles), adentro (baterías y palanca) y afuera (accesos que la horda rompe).
   Aquí no hay pantalla, sonido ni partida guardada: cada regla recibe la zona y el jugador que actúa, y corre igual en Node.
   Lo que se ve está en avanzadas-vista.js; los números, en CONFIG.avanzadas. Script clásico: el orden de carga de index.html importa. */
"use strict";
const AVZ_=CONFIG.avanzadas,AVZ_FASE={dormida:0,despierta:1,encendida:2};
// pisos de la torre: MT viene de js/mundo/maipu-pajaritos-mision.js
const avzPiso=y=>MT.piso(y);
function avzEsconde(C){ // cada batería, en uno de los lugares donde servía de algo
  const E={};
  for(const q of C.baterias){const l=q.lugares[Math.floor(simRnd()*q.lugares.length)];E[q.id]={piso:l.piso,x:C.x+l.x,y:MT.y(l.piso),z:C.z+l.z,pista:l.pista};}
  return E;
}
// vencido: el Ariete se fue herido (cae en su cacería, caceria.js), el jefe que llega al quedar cerrados los tres accesos (o, a más tardar, con la corriente; jefe-ariete.js). La Torre está ganada con él vencido y la corriente dada · jefe: mientras pelea
// hechos: fusibles puestos y baterías instaladas ({f1:"atleta", b1:"medica"}: guarda quién) · trabajos y cargas: por id de jugador
function nuevaAvanzada(id,g){
  const C=AVZ_[id],a={id,fase:0,hechos:{},autores:{},premio:false,botiquin:false,leida:false,luz:"",enf:false,cabina:false,asc:g?.fase===2?"abre":"",...g,vencido:!!(g?.vencido??(g?.fase===2&&g.premio)),radio:!!(g?.radio||g?.pta===4),jefe:null,herido:g?.fase===2&&!(g.vencido??g.premio)?1:0,escondites:g?.escondites&&C.baterias.every(q=>g.escondites[q.id]?.pista)?g.escondites:avzEsconde(C),
    votos:new Map(),votoT:0,ascPiso:null,sacadas:new Set(),trabajos:new Map(),cargas:new Map(),va:{},sueltas:{},arranque:0,ola:C.olaPrimera,nOla:0,solo:0,acum:0};
  a.accesos=C.accesos.map(q=>({q,vida:0,baja:0,cajas:null,avisado:false}));
  return a;
}
const avanzadaGuardada=a=>({fase:a.fase===2?2:0,hechos:a.hechos,autores:a.autores,premio:a.premio,botiquin:a.botiquin,leida:a.leida,escondites:a.escondites,vencido:a.vencido,luz:a.luz,enf:a.enf,asc:a.fase===2?a.asc:"",cabina:a.cabina,radio:a.radio});
const avzHechos=(a,L)=>L.filter(q=>a.hechos[q.id]).length;
const avzLista=a=>{const C=AVZ_[a.id];return avzHechos(a,C.fusibles)===C.fusibles.length&&avzHechos(a,C.baterias)===C.baterias.length;};
const avzRotos=a=>a.accesos.filter(c=>c.vida<=0).length;
// ¿alguien ya lo está haciendo? Al que se le cortó la conexión se le guarda por si vuelve, salvo que otro lo quiera hacer
function trabajoTomado(T,js,cual){for(const [id,w] of [...T])if(cual(w)){if(!js.find(k=>k.id===id)?.ausente)return true;T.delete(id);}return false;}
// lo que alguien estaba haciendo dejó de servir: se le avisa, para que no siga con el minijuego en la pantalla. También en la Cámara de Bombeo
function trabajosCorta(T,js,ev,cual=()=>true){for(const [id,w] of [...T])if(cual(w)){T.delete(id);const j=ev&&js.find(k=>k.id===id);if(j)ev.push({t:"corta",j});}}
const avzVivo=j=>j.st.hp>0&&!j.st.inmovil;
// dónde está una batería: suelta en el suelo, o null si alguien la lleva o ya se instaló
function avzBateria(a,q){
  if(a.hechos[q.id])return null;
  for(const b of a.cargas.values())if(b===q.id)return null;
  return a.sueltas[q.id]||a.escondites[q.id];
}
// los choques de la cortina se guardan bajo tierra mientras el acceso está abierto
function avzCaja(c){if(!c.cajas){if(!(c.vida>0))return;c.cajas=ctnCajas(c.q.id);}ctnCajasPon(c.cajas,c.vida>0);}
function avzDespertar(a,ev){if(a.fase)return;a.fase=1;a.ola=AVZ_[a.id].olaPrimera;a.nOla=0;ev.push({t:"despierta"});}

/* ---- empezar un trabajo: {tipo, id}. Devuelve null si empezó (cada trabajo es un minijuego), la lista de lo que pasó, o el motivo por el que no se puede ---- */
function avanzadaUsar(a,j,tipo,id,js=players){
  const C=AVZ_[a.id],carga=a.cargas.get(j.id);
  if(tipo==="voto")return avzVoto(a,j,id,js);
  if(tipo==="radio"){if(!avzGanada(a)||a.radio)return"ya";a.radio=true;return[{t:"radio",j}];} // lo que dejó El Ariete en el suelo de la esquina
  if(a.fase===2){const L=[];if(tipo==="tablero"&&!a.vencido&&!a.jefe)avzLlama(a,L);return L.length?L:"ya";} // se había retirado: la palanca lo llama otra vez
  if(a.trabajos.has(j.id))return"ocupado";
  let juego=null;
  if(tipo==="fusible"){if(a.hechos[id])return"ya";juego="cables";}
  else if(tipo==="bateria"){
    const q=C.baterias.find(b=>b.id===id);
    if(carga||pzLleva(j))return"manos";
    if(!avzBateria(a,q))return"ya";
    const L=[{t:"carga",j,id}];if(!a.sueltas[id]&&!a.sacadas.has(id))avzDesenchufa(a,id,L);
    a.cargas.set(j.id,id);a.va[j.id]=avzBateriaEn(j.st);delete a.sueltas[id];
    return L; // buscarla es la parte tranquila: la Torre despierta con el primer arreglo
  }else if(tipo==="tablero"){
    if(carga)juego="diales";
    else if(a.arranque>0)return"andando";
    else if(!avzLista(a))return"falta";
    else{tipo="palanca";juego="letras";}
  }else if(tipo==="ascensor"){
    if(!(avzAscPiso(a)>0))return"ya";
    if(carga)return"manos";
    juego="letras";
  }else if(tipo==="acceso"){
    const c=a.accesos.find(k=>k.q.id===id);
    if(carga)return"manos";
    if(c.vida>=C.accesoVida)return"ya";
    if(c.vida<=0&&ctnOcupado(id,js))return"vano";
    juego="letras";
  }else if(tipo==="levanta"){
    const c=a.accesos.find(k=>k.q.id===id);
    if(carga)return"manos";
    if(!c||c.vida<=0)return"ya";
  }
  if(tipo==="acceso"||tipo==="levanta"){
    if([...a.trabajos.values()].some(w=>w.cor===id))return"alguien";
    a.trabajos.set(j.id,{tipo,id,cor:id,juego:juego&&nuevoJuego(juego,j.prog.voc,0),y:j.st.y,...ctnLugar(id,j.st)});ctnFrente(a.trabajos.get(j.id),a.accesos.find(k=>k.q.id===id).baja);
    return juego?null:[{t:"levanta",j}];
  }
  if(tipo!=="tablero"&&trabajoTomado(a.trabajos,js,w=>w.tipo===tipo&&w.id===id))return"alguien"; // el mismo fusible o la palanca: con uno basta, y el error del segundo no puede dar un chispazo después
  a.trabajos.set(j.id,{tipo,id,juego:nuevoJuego(juego,j.prog.voc,tipo==="palanca"?C.palanca:0),x:j.st.x,y:j.st.y,z:j.st.z});
  return null;
}
// una tecla del minijuego (0 a 7). Lo que resulte lo cuenta el paso siguiente
const avanzadaTecla=(a,j,k)=>{const w=a.trabajos.get(j.id);return w&&w.juego?mjTecla(w.juego,k):null;};
const avzEnTorre=(C,p)=>Math.abs(p.x-C.x)<C.ancho/2&&Math.abs(p.z-C.z)<C.fondo/2;
// cómo se le dice al lugar de una batería: "el piso 5", "la planta baja", "la azotea" o "la calle"
const avzLugar=(C,p)=>!avzEnTorre(C,p)?"la calle":!p.piso?"la planta baja":p.piso>=MT.NF?"la azotea":"el piso "+p.piso;
const avzBateriaEn=s=>({x:s.x,y:s.y,z:s.z});
// deja en el suelo la batería que lleva, en el último suelo firme de la calle que pisó (a.va; el pozo de la Cámara de Bombeo no cuenta: se llena de agua): si la suelta en PM-01 o se va de la partida, queda en la entrada o donde iba
function avanzadaSuelta(a,j){
  const id=a.cargas.get(j.id),s=a.va[j.id];if(!id)return false;
  a.cargas.delete(j.id);delete a.va[j.id];if(!s)return true;
  const C=AVZ_[a.id],piso=avzPiso(s.y),adentro=avzEnTorre(C,s);
  if(adentro||!piso)a.sueltas[id]={piso,x:s.x,y:s.y,z:s.z}; // en otro techo no queda: vuelve a su escondite
  return true;
}
function avzTermina(a,j,w,js,ev){
  const C=AVZ_[a.id],quien=j.prog.voc||"";
  if(w.tipo==="acceso"){
    const c=a.accesos.find(k=>k.q.id===w.id);
    if(c.vida<=0&&ctnOcupado(w.id,js)){ev.push({t:"vano",j});return;}
    c.vida=C.accesoVida;c.avisado=false;avzCaja(c);a.autores.afuera=quien;
    ev.push({t:"cerrado",j,q:c.q});
  }else if(w.tipo==="ascensor"){
    if(avzAscPiso(a)>0){a.asc="tranca";a.ascPiso=null;ev.push({t:"tranca",j});}
    return;
  }else if(w.tipo==="palanca"){
    if(a.arranque>0)return;
    a.arranque=0.001;a.ola=Math.min(a.ola,3);ev.push({t:"arranca",j});return;
  }else if(w.tipo==="fusible"){
    a.hechos[w.id]=quien;a.autores.arriba=quien;ev.push({t:"fusible",j,n:avzHechos(a,C.fusibles)});
  }else{
    const id=a.cargas.get(j.id);if(!id)return;
    a.cargas.delete(j.id);a.hechos[id]=quien;a.autores.adentro=quien;ev.push({t:"bateria",j,n:avzHechos(a,C.baterias)});
  }
  avzDespertar(a,ev);
  if(w.tipo!=="acceso"&&avzLista(a))ev.push({t:"lista"});
  if(w.tipo==="acceso"&&!avzRotos(a)&&!a.vencido&&!a.jefe)avzLlama(a,ev);
}

/* ---- lo que estaba enchufado ---- al sacar una batería de donde servía, se levantan las de ese piso. Una vez por batería */
function avzDesenchufa(a,id,ev){
  const C=AVZ_[a.id],D=AVZ_.despierta,p=a.escondites[id];if(!C.ascensor)return; // solo en la torre médica
  let n=D.n[Math.min(a.sacadas.size,D.n.length-1)],salen=0;a.sacadas.add(id);
  const L=C.baterias.flatMap(q=>q.lugares).filter(l=>l.piso===p.piso).map(l=>[C.x+l.x,C.z+l.z]).filter(([x,z])=>Math.hypot(x-p.x,z-p.z)>D.lejos).sort((u,v)=>Math.hypot(u[0]-p.x,u[1]-p.z)-Math.hypot(v[0]-p.x,v[1]-p.z));
  for(const [x,z] of L){if(!n)break;const e=spawnZombieAt(D.tipo,x,z,{lvl:C.olaNivel,y:p.y});if(!e)continue;e.leash=40;e.prov=e.alert=6;e.lastX=p.x;e.lastZ=p.z;n--;salen++;}
  const S=D.sube,m=S.n[Math.min(a.sacadas.size-1,S.n.length-1)];
  if(m&&p.piso>1)for(let i=m+S.porJugador*(players.length-1);i>0;i--){const e=spawnZombieAt(S.tipo,S.x+simRR(-0.6,0.6),S.z+simRR(-0.4,0.4),{lvl:C.olaNivel,y:p.y-PT.H,forzar:true});if(e){e.leash=60;e.prov=e.alert=14;e.lastX=p.x;e.lastZ=p.z;e.lastY=p.y;}} // suben por la escala (pesadillas-escala.js): quien baja cargado se las topa ahí
  if(salen)ev.push({t:"desenchufa",id,n:salen});
}
/* ---- el ascensor que baja solo ---- con la corriente volviendo, parte del último piso y cuenta hasta abajo. O lo trancan antes de que llegue, o se abre
   a.asc: "" todavía no · "abre" llegó y quedó sirviendo · "tranca" quedó cerrado con lo que traía: desde ahí se trepa por el hueco. Si la corriente se detiene, él también */
const avzAscPiso=a=>{const E=AVZ_.ascensor;return !AVZ_[a.id].ascensor||a.asc||a.fase!==1||a.arranque<E.parte?null:Math.max(0,MT.NF-1-Math.floor((a.arranque-E.parte)/E.cada));};
const avzAscVano=()=>{const q=AVZ_.torre.ascensor;return[q.x,q.z-0.06,q.w,q.alto+0.3];}; // x, z, ancho y alto de la puerta
function avzAscCaja(a){
  if(!AVZ_[a.id].ascensor)return;const [x,z,w,h]=avzAscVano(),c=a.ascCaja||(a.ascCaja=addBox(x,0,z,w,h,0.12,"b")),va=a.asc==="abre";
  c.y0=va?-60:0;c.y1=va?-59:h;
}
function avzAscPaso(a,js,ev){
  const k=avzAscPiso(a);if(k===a.ascPiso)return;a.ascPiso=k;if(k===null)return;
  if(k>0){ev.push({t:"piso",n:k});return;}
  const C=AVZ_[a.id],q=C.ascensor,E=AVZ_.ascensor,n=E.trae+E.porJugador*(js.length-1),acc={q:{x:q.x,z:q.z-0.2,ruta:q.ruta},vida:0};
  a.asc="abre";a.ascPiso=null;avzAscCaja(a);a.ola=Math.max(a.ola,E.calma);
  trabajosCorta(a.trabajos,js,ev,w=>w.tipo==="ascensor");
  for(let i=0;i<n;i++)for(let k=0;k<8;k++){ // salen de la cabina, de a dos por fila
    const e=spawnZombieAt(E.tipos[i%E.tipos.length],q.x+(i%2?0.45:-0.45)+simRR(-0.1,0.1),(i<2?q.dentro:q.z+0.6+0.9*(i>>1))+simRR(-0.1,0.1),{lvl:C.olaNivel,y:0.17,forzar:true});
    if(!e)continue;Object.assign(e,{ola:a.id,acceso:acc,home:{x:q.x,z:q.z},leash:70});break;
  }
  ev.push({t:"abre"});
}

/* ---- la horda ---- */
const avzOleada=a=>enemies.filter(e=>e.ola===a.id&&e.hp>0);
function avzOla(a){
  const C=AVZ_[a.id],n=Math.min(C.olaBase+C.olaSuma*a.nOla,C.olaMax,C.olaVivos-avzOleada(a).length);
  const primero=Math.floor(simRnd()*3),lados=a.nOla?2:1; // la primera llega por un solo lado
  let salen=0;
  for(let i=0;i<n;i++){
    const c=a.accesos[(primero+i%lados)%a.accesos.length],s=c.q.sale;
    for(let k=0;k<6;k++){
      const e=spawnZombieAt(C.olaTipos[Math.floor(simRnd()*C.olaTipos.length)],s.x+simRR(-6,6),s.z+simRR(-6,6),{lvl:C.olaNivel});
      if(!e)continue;
      e.ola=a.id;e.acceso=c;e.home={x:c.q.x,z:c.q.z};e.leash=70;salen++;break;
    }
  }
  a.nOla++;a.ola=a.arranque>0?C.arranqueOla:C.olaCada;
  return salen;
}
// siguiente punto del camino de un acceso hasta el tablero (null: ya llegó, o ese acceso no tiene camino). Parte por el más cercano
function avzRuta(e,q){
  const L=q.ruta;if(!L)return null;
  if(e.avzR===undefined){let m=1e9;L.forEach((p,i)=>{const d=Math.hypot(p[0]-e.x,p[1]-e.z);if(d<m){m=d;e.avzR=i;}});}
  while(e.avzR<L.length&&Math.hypot(L[e.avzR][0]-e.x,L[e.avzR][1]-e.z)<0.9)e.avzR++;
  const p=L[e.avzR];if(!p)return null;
  const dx=p[0]-e.x,dz=p[1]-e.z,d=Math.max(0.1,Math.hypot(dx,dz)),A=e.avzA||(e.avzA={x:e.x,z:e.z,n:0,suelta:false});
  // pegada 2 s a una esquina (persiguió a alguien y volvió por otro lado): desde ahí la lleva el buscador de rutas hasta el tablero, no la línea hecha a mano
  if(A.suelta)return null;if(Math.hypot(A.x-e.x,A.z-e.z)>1.2){A.x=e.x;A.z=e.z;A.n=0;}else if(++A.n>8&&!pesRecta(e,e.x,e.z,p[0],p[1])){A.suelta=true;return null;}
  return [p[0]+dx/d*1.8,p[1]+dz/d*1.8]; // apunta un poco más allá: el zombi se detiene a un paso de lo que busca
}
// los de la oleada van a su acceso; si está abierto, siguen hasta el vestíbulo
function avzGuiar(a){
  const C=AVZ_[a.id];
  for(const e of enemies){
    if(e.ola!==a.id||e.hp<=0)continue;
    e.r=Math.min(e.r,0.45); // en la horda se aprietan para caber por las puertas
    e.prov=Math.max(e.prov,2);e.alert=Math.max(e.alert,2);
    if(e.state==="chase"){e.avzR=e.avzA=undefined;e.guia=false;continue;}
    const q=e.acceso.q,dentro=e.avzA?.suelta||e.acceso.vida<=0&&Math.hypot(e.x-q.x,e.z-q.z)<3||Math.abs(e.x-C.x)<C.ancho/2-1&&Math.abs(e.z-C.z)<C.fondo/2-1;
    const p=dentro&&avzRuta(e,q);e.guia=!!p; // guia: camino hecho a mano, pasa por vanos justos donde no hace falta buscar ruta (pesCamina)
    // por dentro del mall hay pasillos que seguir
    e.lastX=p?p[0]:dentro?C.tablero.x:q.x;e.lastZ=p?p[1]:dentro?C.tablero.z+0.8:q.z;
  }
}

/* ---- un paso. Cambia la zona y devuelve lo que pasó, para que la vista lo cuente ---- */
function avanzadaPaso(a,dt,js=players){
  const C=AVZ_[a.id],ev=[];ctnSuelta(a,dt);
  if(a.fase===2){avzJefe(a,ev);if(!a.vencido&&(a.acum+=dt)>0.25){a.acum=0;if(js.some(j=>avzVivo(j)&&!j.st.pm&&Math.hypot(j.st.x-C.x,j.st.z-C.z)<C.radio))avzGuiar(a);}avzVotoPaso(a,dt,js,ev);avzCasa(a,js,ev);return ev;}
  for(const [id,w] of a.trabajos){
    const j=js.find(k=>k.id===id);
    if(!j||!avzVivo(j)||Math.abs(j.st.y-w.y)>1.5||Math.hypot(j.st.x-w.x,j.st.z-w.z)>(w.cor?4.5:1.6)){a.trabajos.delete(id);if(j)ev.push({t:"corta",j});continue;}
    let fin;
    if(w.cor){
      const c=a.accesos.find(k=>k.q.id===w.id);fin=ctnTrabaja(c,j,w,dt);
      if(!w.juego&&c.vida>0&&c.baja<0.4){c.vida=0;c.avisado=false;avzCaja(c);} // ya se cabe por debajo
      if(fin==="abre"){a.trabajos.delete(id);continue;}
    }else{mjPaso(w.juego,dt);fin=w.juego.fin;}
    if(!fin)continue;
    a.trabajos.delete(id);
    if(fin==="gana")avzTermina(a,j,w,js,ev);
    else{ev.push({t:"falla",j,tipo:w.tipo});avzDespertar(a,ev);a.ola-=C.fallaOla;} // el chispazo se oye: vienen antes
  }
  for(const id of [...a.cargas.keys()]){const j=js.find(k=>k.id===id);if(!j||j.ausente||!avzVivo(j))avanzadaSuelta(a,{id});else if(!j.st.pm&&j.st.onGround&&j.st.trepa==null&&!(j.st.y<-1&&enPozo(j.st.x,j.st.z)))a.va[id]=avzBateriaEn(j.st);}
  if(a.fase!==1)return ev;
  avzJefe(a,ev);
  const vivos=js.filter(j=>avzVivo(j)&&!j.st.pm);
  if(!vivos.length&&js.some(j=>j.st.pm&&avzVivo(j)))return ev; // bajaron todos a PM-01: la torre los espera como la dejaron
  if(vivos.some(j=>Math.hypot(j.st.x-C.x,j.st.z-C.z)<C.radio))a.solo=0;
  else if((a.solo+=dt)>=C.olvido){avanzadaCalmar(a,js,ev);ev.push({t:"calma"});return ev;}
  else return ev;
  // accesos. Jugando solo, los que nadie puede atender (está arriba o lejos) no pierden vida
  for(const c of a.accesos){
    if(c.vida<=0)continue;
    if(js.length<2&&!vivos.some(j=>j.st.y<5&&Math.hypot(j.st.x-c.q.x,j.st.z-c.q.z)<55))continue;
    let n=0;
    for(const e of enemies)if(e.hp>0&&(e.prov>0||e.alert>0)&&e.y<2&&Math.abs(e.x-c.q.x)<c.q.w/2+e.r+0.7&&Math.abs(e.z-c.q.z)<c.q.d/2+e.r+0.7)n++;
    if(!n)continue;
    c.vida=Math.max(0,c.vida-Math.min(n,C.golpeTope)*C.golpeZombi*(a.arranque>0?C.arranqueGolpe:1)*dt);
    if(c.vida<=0){avzCaja(c);ev.push({t:"cae",q:c.q});}
    else if(c.vida<C.accesoVida*0.4&&!c.avisado){c.avisado=true;ev.push({t:"cede",q:c.q});}
  }
  // jugando solo, mientras registra los pisos no siguen llegando
  if((js.length>1||vivos.some(j=>j.st.y<5))&&(a.ola-=dt)<=0){const n=avzOla(a);if(n)ev.push({t:"ola",n});}
  if((a.acum+=dt)>0.25){a.acum=0;avzGuiar(a);}
  avzAscPaso(a,js,ev);
  if(a.arranque>0&&avzRotos(a)<=C.rotosMax&&(a.arranque+=dt)>=C.arranque){avanzadaEncender(a,js,ev);ev.push({t:"encendida"});if(a.vencido)ev.push({t:"vencido"});else if(!a.jefe)avzLlama(a,ev);}
  return ev;
}
/* ---- ganada: la corriente alcanza para un solo lado y la sala vota una vez, en el tablero de la torre ----
   a.luz: "" (por votar), "torre" (con luz y aire limpio) o "avenida" (Pajaritos iluminada de noche y con menos Pesadillas) · a.votos: id -> opción · a.votoT: s que quedan desde el primer voto
   Una partida que ganó la torre antes de que esto existiera también puede votar. js[0] es el anfitrión: el que lleva más tiempo en la sala */
const LUZ_=AVZ_.luz,LUZ_LADOS=["torre","avenida"];
const avzGanada=a=>a.fase===2&&a.vencido;
const avzVota=a=>avzGanada(a)&&!a.luz;
function avzVoto(a,j,id,js){
  if(!avzVota(a)||!LUZ_LADOS.includes(id))return"ya";
  const primero=!a.votos.size,ev=[];if(primero)a.votoT=LUZ_.seg;
  if(a.votos.get(j.id)!==id){a.votos.set(j.id,id);ev.push({t:"voto",j,id,primero});}
  avzCuenta(a,js,false,ev);return ev;
}
// lo que decide la sala entre dos lados, o "" si todavía falta (también lo usa el trato con Los Topos, topos.js)
function votoGana(votos,js,fin,lados){
  const V=[...votos.values()],[t,v]=lados.map(k=>V.filter(q=>q===k).length),mas=t>v?lados[0]:v>t?lados[1]:"",dueno=votos.get(js[0]?.id);
  if(!V.length)return"";
  return Math.max(t,v)>js.length/2?mas:fin?dueno||mas||V[0]:V.length>=js.length?mas||dueno||V[0]:"";
}
// más de la mitad decide al tiro (jugando solo, el primero). Con todos los votos, la mayoría. En empate, o si se acaba el tiempo, lo que votó el anfitrión
function avzCuenta(a,js,fin,ev){
  for(const id of [...a.votos.keys()])if(!js.some(j=>j.id===id))a.votos.delete(id);
  const g=votoGana(a.votos,js,fin,LUZ_LADOS);
  if(g){a.luz=g;a.votos.clear();a.votoT=0;ev.push({t:"luz",id:g});}
}
function avzVotoPaso(a,dt,js,ev){if(avzVota(a)&&a.votos.size)avzCuenta(a,js,(a.votoT-=dt)<=0,ev);}
// la primera vez que alguien vuelve a PM-01 con la torre ganada, la enfermería se enciende y queda así
function avzCasa(a,js,ev){
  const E=CONFIG.enfermeria;if(a.enf||!avzGanada(a))return;
  if(js.some(j=>avzVivo(j)&&enMetro(j)&&Math.hypot(j.st.x-E.x,j.st.z-E.z)<LUZ_.vuelve)){a.enf=true;ev.push({t:"enfermeria"});}
}
// lo que cambia: adentro de la torre con luz el aire es limpio; cerca de la avenida iluminada, de noche, hay menos Pesadillas
const torreAire=(x,y,z)=>{const C=AVZ_.torre;return torreLuz()==="torre"&&y<C.techo-0.5&&Math.abs(x-C.x)<C.ancho/2&&Math.abs(z-C.z)<C.fondo/2;};
const avenidaClara=(x,z,r)=>torreLuz()==="avenida"&&Math.hypot(x-LUZ_.avenida.x,z-LUZ_.avenida.z)<r;
// lo que se oyó de cada cosa que pasó (atrae zombis)
function avzRuido(L){
  const C=AVZ_.torre;
  for(const e of L){
    if(e.t==="despierta")emitNoise(C.x,C.z,45,"world");
    else if(e.t==="cerrado")emitNoise(e.q.x,e.q.z,22,"world");
    else if(e.t==="falla")emitNoise(e.j.st.x,e.j.st.z,C.fallaRuido,"world");
    else if(e.t==="arranca")emitNoise(C.x,C.z,80,"world");
    else if(e.t==="abre")emitNoise(C.ascensor.x,C.ascensor.z,30,"world");
  }
}
/* ---- el jefe ---- */
// a.herido: la parte de vida con que se fue. Vuelve con esa misma y en la fase que le toca, sin llamar otra vez a su horda: si no, cada caída dejaba la pelea peor. Y al volver suelta municiones: quien murió llega sin balas de reserva. 0: no se ha ido nunca, llega entero
function avzLlama(a,ev,vuelve){a.jefe=arieteLlega();const C=AVZ_[a.id],q=a.jefe;a.jefeFase=vuelve?0:1;if(q&&q.max&&players.length<2){q.hp=q.max=Math.round(q.max*C.jefeSolo);if(q.ari){q.ari.tqMax*=C.jefeSolo;q.ari.tq=[q.ari.tqMax,q.ari.tqMax];}}if(a.herido>0&&a.herido<1&&a.jefe&&a.jefe.max){q.hp=Math.max(1,q.max*a.herido);if(q.ari)q.ari.fase=1+ARI.fases.filter(f=>a.herido<=f).length;}a.herido=0;ev.push({t:vuelve?"vuelve":"jefe"});}
function avzJefe(a,ev){
  const e=a.jefe;
  if(!e&&a.herido&&!a.vencido&&players.some(j=>avzVivo(j)&&!j.st.pm&&Math.hypot(j.st.x-ARI.aparece.x,j.st.z-ARI.aparece.z)<ARI.vuelve)){avzLlama(a,ev,true);return;} // se había ido y alguien se acerca: sale solo, sin tirar la palanca
  if(e&&e.hp>0&&e.ari&&e.ari.acc!=="entra"&&e.ari.fase>(a.jefeFase??1)){a.jefeFase=e.ari.fase;ev.push({t:"balas"});} // se le caen los cargadores que traía clavados
  if(!e||e===true||e.hp>0&&enemies.includes(e))return;
  a.jefe=null;
  if(e.hp<=0||e.ari&&e.ari.herido){a.vencido=true;if(a.fase===2)avzDispersa(a);avanzadaSegura(a);ev.push({t:a.fase===2?"vencido":"derrota"});}else{a.herido=e.hp/e.max;for(const o of enemies.slice())if(o.owner===e){if(distJugadores(o.x,o.z)>30)removeEnemy(o);else o.owner=null;}ev.push({t:"retira"});}
}
// se fueron: la horda se dispersa y se levantan las cortinas, pero lo instalado queda, y las baterías sueltas o en las manos también. Sin ev (se deja la partida), se borra todo
function avanzadaCalmar(a,js,ev){
  const C=AVZ_[a.id];
  for(const e of avzOleada(a))removeEnemy(e);
  if(a.jefe){if(a.jefe!==true){a.herido=a.jefe.hp/a.jefe.max;removeEnemy(a.jefe);}a.jefe=null;} // true: partida en red, el jefe es del servidor
  for(const c of a.accesos){c.vida=0;avzCaja(c);}
  Object.assign(a,{fase:0,arranque:0,ola:C.olaPrimera,nOla:0,solo:0,ascPiso:null});
  if(!ev){a.sueltas={};a.cargas.clear();}
  trabajosCorta(a.trabajos,js,ev);
}
// con corriente para siempre: los accesos quedan abiertos. Vencido el jefe, los zombis ya no persiguen adentro (inSafe)
const avzDispersa=a=>{for(const e of avzOleada(a)){e.ola=null;e.guia=false;e.prov=e.alert=0;}};
function avanzadaEncender(a,js,ev){
  const C=AVZ_[a.id];
  if(a.vencido)avzDispersa(a); // con el jefe vivo la horda sigue entrando
  for(const c of a.accesos){c.vida=0;avzCaja(c);} // con corriente, sus motores las levantan
  a.fase=2;a.arranque=0;a.cargas.clear();trabajosCorta(a.trabajos,js,ev);
  avanzadaSegura(a);
}
function avanzadaSegura(a){
  const C=AVZ_[a.id],i=SEGURAS.findIndex(s=>s.id===a.id);
  if(i>=0)SEGURAS.splice(i,1);
  if(avzGanada(a))SEGURAS.push({id:a.id,x0:C.x-C.ancho/2,x1:C.x+C.ancho/2,z0:C.z-C.fondo/2,z1:C.z+C.fondo/2});
}

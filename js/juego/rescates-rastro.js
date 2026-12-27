/* Metrorunners · js/juego/rescates-rastro.js — el rastro del sobreviviente que ya no está donde dice Rubén (hoy, Catalina). Reglas; lo que se ve, en rescates-rastro-vista.js.
     pistas    lo que fue dejando: cada una basta para llegar a la siguiente. Se pueden saltar; quien llega directo también la encuentra
     vista     recién cuando alguien la ve queda marcada en el mapa. Antes, solo una zona amplia
     atasco    si nadie avanza en un buen rato, Rubén repite la última pista con otras palabras
     guardia   las Pesadillas que viven en el camino, más juntas mientras más cerca de ella. Las que caen no vuelven por un buen rato
   Es de toda la sala y se guarda con la partida. Corre igual solo y en el servidor. Textos, lugares y números, en CONFIG.rescates. Script clásico: va después de caceria.js. */
"use strict";
// g: lo guardado de ese rescate. Solo se toma lo que existe
// las del camino: las que viven ahí (guardia) y después las que esperan en la vuelta (vuelta)
const rescCamino=C=>[...C.guardia,...(C.vuelta||[])];
function nuevoRastro(o,g){
  const P=RSC_.quienes[o].pistas,L=g&&Array.isArray(g.pistas)?g.pistas:[];
  return{pistas:P.map(q=>q.id).filter(id=>L.includes(id)),vista:!!(g&&g.vista),trato:RESC_GUARDA.includes(g?.trato)?g.trato:"",t:0,n:0,tic:0,reloj:0,guardia:rescCamino(RSC_.quienes[o]).map(()=>({e:null,cae:-1e9,lejos:0}))};
}
const nuevosRastros=g=>Object.fromEntries(Object.keys(RSC_.quienes).filter(o=>RSC_.quienes[o].pistas).map(o=>[o,nuevoRastro(o,g&&typeof g==="object"&&Object.hasOwn(g,o)?g[o]:null)]));
// va: 1, la oleada ya cayó y falta decidir; 2, ya está libre y falta llevarlo a casa. Al continuar espera en su lugar: se repite la caminata, no la pelea ni la despedida
const rescGuardado=p=>Object.fromEntries(Object.entries(p.q).map(([o,q])=>{const r=p.r[o],va=q.f===RESC_FASE.adios?q.trato?2:1:q.f===RESC_FASE.sigue?2:0;return[o,{...(r?{pistas:r.pistas,vista:r.vista,...(r.trato?{trato:r.trato}:{})}:{}),...(va?{va}:{})}];}).filter(([,g])=>Object.keys(g).length));
function rescRetoma(p,g){
  for(const o in p.q){
    const q=p.q[o],r=p.r[o],va=g&&typeof g==="object"&&Object.hasOwn(g,o)&&g[o]?g[o].va:0,A=RSC_.quienes[o].adios;
    if(va!==1&&va!==2||va===1&&!A)continue;
    if(q.h){q.h.antes=HER_.grita;q.h.espera=true;}
    if(va===2&&(!A||r?.trato)){q.f=RESC_FASE.sigue;if(A)q.trato=r.trato;if(r?.trato==="tarde")q.h.e=HER_E.muerto;}else{q.f=RESC_FASE.adios;if(r)r.trato="";}
  }
  return p;
}
// hasta dónde llega lo que saben: 0, solo lo que dijo Rubén; después, la pista más avanzada
const rescEtapa=(p,o)=>RSC_.quienes[o].pistas.reduce((m,q,i)=>p.r[o].pistas.includes(q.id)?i+1:m,0);
function rescPista(p,id){
  if(p.on)for(const o in p.r){const q=RSC_.quienes[o].pistas.find(q=>q.id===id);if(q&&p.q[o].f!==RESC_FASE.casa)return[o,q];}
  return null;
}
function rescLee(p,j,id){
  const [o]=rescPista(p,id),r=p.r[o],nueva=!r.pistas.includes(id);
  if(nueva){r.pistas.push(id);r.t=r.n=0;}
  return{t:"pista",j,o,id,nueva};
}
function rescVe(q,j){
  const s=j.st,d=Math.hypot(s.x-q.x,s.z-q.z);
  return d<RSC_.ve&&Math.abs(s.y-q.y)<2&&(d<2||!tapado(s.x,s.y+1.6,s.z,q.x,q.y+1,q.z));
}
// cada medio segundo; js: los de la sala
function rescRastro(p,o,dt,js,ev){
  const r=p.r[o],q=p.q[o],C=RSC_.quienes[o],F=RESC_FASE,V=js.filter(rescVale);
  r.reloj+=dt;if((r.tic-=dt)>0)return;r.tic+=0.5;
  if(q.f!==F.espera)r.vista=true;
  else if(!r.vista){
    const j=V.find(j=>rescVe(q,j)),[x,z,m]=C.zona;
    if(j){r.vista=true;ev.push({t:"vista",o,j});}
    else if(V.some(j=>Math.hypot(j.st.x-x,j.st.z-z)<m+20)&&(r.t+=0.5)>=RSC_.atasco){r.t=0;ev.push({t:"atasco",o,n:r.n++});}
  }
  rescCamino(C).forEach(([tipo,x,y,z,min=1],i)=>{
    const v=r.guardia[i],vuelve=i>=C.guardia.length,cerca=V.some(j=>Math.abs(j.st.y-y)<RSC_.guardia.alto&&Math.hypot(j.st.x-x,j.st.z-z)<RSC_.guardia.sale);
    if(v.e){
      if(v.e.hp<=0||!enemies.includes(v.e)){v.cae=r.reloj;v.e=null;}
      else if((v.lejos=cerca?0:v.lejos+0.5)>RSC_.guardia.lejos){removeEnemy(v.e);v.e=null;}
      return;
    }
    if(!cerca||js.length<min||(vuelve?q.f!==F.sigue||rescSola(q)||v.cae>0:q.f!==F.espera&&q.f!==F.ola||r.reloj-v.cae<RSC_.guardia.vuelven))return;
    if(V.some(j=>Math.hypot(j.st.x-x,j.st.z-z)<26&&Math.abs(j.st.y-y)<3&&!tapado(j.st.x,j.st.y+1.6,j.st.z,x,y+1.2,z)))return; // que nadie la vea aparecer
    const e=spawnZombieAt(tipo,x,z,{lvl:Math.max(1,...js.map(j=>j.prog.lvl)),y});if(!e)return;
    e.leash=RSC_.oyen;v.e=e;v.lejos=0;for(const h of enemies)if(h.owner===e)h.leash=RSC_.oyen;
  });
}

/* ---- para probarlo sin jugar lo anterior ---- ?mision=catalina (en la calle, recién salidos) · catalina-torre (en el patio de City Point, con todas las pistas) · catalina-piso (en su mismo piso) y catalina-adios (con la oleada ya botada, para decidir) · catalina-carga (decidido, para levantar a Hernán) · catalina-camilla (él ya en la enfermería) · nacho (en la rampa del Mercado, con Catalina ya en casa) y nacho-sala (a su lado). El octavo dato es lo que ya saben */
{
  const T=RSC_.quienes.medica.pistas.map(q=>q.id);
  Object.assign(CON_PRUEBA,{
    catalina:[{},()=>[RESC_PM.x-9,groundYAt(RESC_PM.x-9,RESC_PM.z)+0.05,RESC_PM.z,Math.PI/2],,,,,,{}],
    "catalina-torre":[{},[-21,0.2,-110,Math.PI/2],,,,,,{pistas:T}],
    "catalina-piso":[{},[-62,19.95,-119.5,-Math.PI/2],,,,,,{pistas:T}],"catalina-adios":[{},[-41.6,19.95,-123,-Math.PI/2],,,,,,{pistas:T,adios:1}],
    "catalina-carga":[{},[-41.6,19.95,-123,-Math.PI/2],,,,,,{pistas:T,carga:1}],"catalina-camilla":[{},[53.2,-6.8,-65.6,0],,,,,,{vista:true,trato:"carga",casa:1}],
    nacho:[{},()=>{const [x,z]=msMundo(MSU.R[0],-7,2.7);return[x,groundYAt(x,z,1)+0.05,z,-2];},,,,,,{nacho:1}],"nacho-sala":[{},()=>{const [x,z]=msMer(69.8,46.5);return[x,MSU.F+0.05,z,Math.PI];},,,,,,{nacho:1}]});
  CON_PRUEBAS.splice(0,CON_PRUEBAS.length,...Object.keys(CON_PRUEBA));
}
// cómo parte en los atajos; null en los que no la tocan. A: el alijo, donde ella todavía no puede estar
function conPruebaResc(que,A){
  const g=CON_PRUEBA[que]?.[7];if(!g)return null;
  if(g.nacho){if(A)A.gente=[...A.gente.filter(o=>o!=="mecanico"&&o!=="medica"),"medica"];return nuevoRescate(null);}
  if(A)A.gente=[...A.gente.filter(o=>o!=="medica"),...(g.casa?["medica"]:[])];
  const p=nuevoRescate({medica:g});const q=p.q.medica;if(g.adios||g.carga){q.f=RESC_FASE.adios;q.h.antes=HER_.grita;}if(g.carga){q.f=RESC_FASE.sigue;q.trato=p.r.medica.trato="carga";}return p;
}

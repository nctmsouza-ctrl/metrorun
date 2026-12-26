/* Metrorunners · js/juego/caceria.js — reglas de las cacerías de jefe, iguales para todos: del tablero de PM-01 a la mejora en el taller.
     rastro    se elige en el tablero (repetible, una a la vez y de toda la sala) y se examinan tres huellas. Cada una achica la zona del mapa
     pelea     con la tercera sale el jefe, con su pelea de siempre. No baja de "huye" de su vida: ahí escapa
     huye      deja un rastro en el suelo hasta su guarida, que cambia de una cacería a otra
     guarida   sale con la vida que le quedaba, en su última fase. La última bala no lo mata:
     final     se queda sin fuerzas y va a terminar lo que dejó a medias, distinto en cada uno (caceria-final.js). Ahí cae, y las piezas quedan en el suelo una sola vez, para todos
   Cada jefe cae una sola vez por partida: queda anotado en A.caidos y no vuelve a salir. En su misión, o si anda suelto, se va herido antes de caer (cazTope) y da lo mismo que si cayera.
   Si nadie queda cerca de él, o todos vuelven a PM-01, se recupera y la cacería vuelve al tablero. La cacería a medias no se guarda: al cargar una partida está otra vez en el tablero.
   Lo de cada jefe son datos: lugares y piezas en CONFIG.caceria.jefes, y su cuerpo (cómo sale, escapa y espera en la guarida) en CAZ_JEFE. Aquí está El Ahogado; los demás, en caceria-jefes.js.
   Corre igual jugando solo y en el servidor (dentro de redEnMundo). Cada jefe-*.js llama a cazTope, cazCorre y cazMuere; lo que se ve, en caceria-vista.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
CONFIG.caceria={
  luto:14,                      // s desde que cae hasta que Rubén dice para qué sirve lo que suelta: antes se despide
  cerca:2.2,                    // m a los que se examina una huella
  zona:[80,50,28],guarida:32,   // radio del círculo del mapa: por huella, y el de la guarida
  separa:34,                    // m como mínimo entre una huella y la que sigue
  huye:0.33,                    // con esta fracción de vida se escapa
  hiere:0.06,                   // fuera de su cacería nadie lo termina: con esta se va, herido
  olvida:240,                   // s con todos en PM-01 antes de que se recupere, mientras está en la guarida
  participa:120,                // m del jefe para contar como cazador
  lado:48,                      // m desde el centro de la guarida hasta donde persigue
  despierta:20,                 // m a los que sale en la guarida
  espera:240,                   // s sin que el jefe vuelva a salir por su cuenta
  jefes:{ahogado:{ // alrededor de la oficina del agua (maipu-smapa.js)
  nombre:"Cacería del Ahogado",restos:"Restos del Ahogado",id:"caceria",
  pide:"El Ahogado se mudó a las alcantarillas de la oficina del agua, al oriente de la Plaza. Esa goma negra que trae encima no deja pasar ni el agua ni el aire. A Nacho le sirve.",
  donde:"cerca de la oficina del agua",rompe:"la bomba de la espalda",sigue:"Sigan el agua hasta donde duerme.",
  final:"Cuando le silbe a su perro, imítenle el silbido desde el plato. Se va a engañar.",
  suelta:{comun:["goma",6],rara:["valvula",3]}, // por cazador: cae una sola vez, así que alcanza para el arma y el traje
  // dónde puede salir cada huella; se elige una por fila, y nunca la misma dos veces seguidas
  huellas:[[[130,-12],[290,8],[246,88],[208,100],[162,66],[300,22],[112,6],[165,120]],[[140,18],[275,-12],[244,62],[208,70],[165,-14],[262,24]],[[188,8],[232,26],[206,-12],[214,4],[236,-6],[180,-14]]],
  // camino: por dónde va goteando desde la avenida · tapas: por dónde sale y se hunde allá
  guaridas:[
    {x:190,z:150,camino:[[244,42],[238,52],[238,64],[232,74],[220,74],[211,79],[209,91],[205,102],[205,114],[205,126],[205,138],[197,147]],tapas:[[203,152],[188,162],[184,144],[167,142],[211,133]]},
    {x:250,z:165,camino:[[244,42],[253,51],[256,62],[256,74],[256,86],[249,98],[256,110],[253,122],[250,133],[250,145],[250,157]],tapas:[[261,165],[246,175],[242,157],[257,147],[259,186]]},
    {x:142,z:126,camino:[[172,18],[162,25],[160,37],[159,49],[159,61],[158,73],[158,85],[158,97],[158,109],[157,121],[147,126]],tapas:[[153,126],[131,126],[167,136],[152,151],[161,107]]}
  ]}}
};
if(CONFIG.estanque.hoyo!==CONFIG.estanque.real.hoyo){ // en el mapa de prueba, alrededor de sus propias alcantarillas
  const T=AHO.tapas,m=i=>[T[i][0]+4,T[i][1]];
  CONFIG.caceria.chico={huellas:[[m(1),m(3)],[m(2),m(5)],[m(0),m(6)]],guaridas:[{x:T[4][0],z:T[4][1],camino:[T[2]],tapas:[T[4],T[2],T[7]]}]};
  Object.assign(CONFIG.caceria.jefes.ahogado,CONFIG.caceria.chico);
}
const CAZ_=CONFIG.caceria,CAZ_F={no:0,rastro:1,pelea:2,huye:3,guarida:4,final:5};
// quien: qué jefe · ch: las tres huellas [x, z, tipo] · n: cuántas van · zonas: los círculos del mapa · g: qué guarida · e: él · vida: con cuánta quedó, de 0 a 1 · trae: cómo le quedó el cuerpo al escapar
// rota: le rompieron su parte · van: quiénes cuentan como cazadores · cola: lo que pasó mientras él pensaba · ult: la anterior, para no repetir lugares
function nuevaCaceria(g){return{fase:0,quien:"ahogado",ch:[],n:0,zonas:[],g:0,sale:null,e:null,vida:CAZ_.huye,max:0,trae:null,rota:false,van:new Set(),sin:0,cayo:false,echa:false,fin:false,hechas:0,cola:[],ult:null,si:null,ci:null,caidos:[],...g};}
const CAZ_JEFE={}; // quien -> {abre(m), antes, noche, cuerpo(e), vivo(), echa(e), sale(p,pie), guarda(e), guarida(p,G,pie), corre(e,dt), espera(s)}
const cazDatos=p=>CAZ_.jefes[p.quien],cazCasa=p=>cazDatos(p).guaridas[p.g];
const cazQuien=e=>e.aho?"ahogado":e.ari?"ariete":e.ten?"tendido":e.sud?"sudario":e.jx==="horapunta"?"horapunta":"",cazCuerpo=e=>e.aho||e.ari||e.ten||e.sud||e.pes;
const cazViva=p=>!!p&&p.fase>0;
const cazDe=()=>redMundo&&redMundo.prueba?null:MISR.caceria;
// ya cayó en su cacería · el jefe q no sale por su cuenta: ya cayó, lo están cazando, o anda afuera otro al que cazan
const cazCayo=(p,q)=>!!p&&p.caidos.includes(q);
const cazTiene=q=>{const p=cazDe();return cazCayo(p,q)||cazViva(p)&&(p.quien===q||!!p.e&&p.quien!=="ahogado");};
// en la noche salen El Tendido y El Sudario: su cacería se empieza de noche, y si amanece a medio camino no se van
const cazHora=()=>redMundo?sudarioHora(redMundo)[0]:CICLO.ahora();
const cazNoche=q=>{const n=CAZ_JEFE[q].noche;return!n||CICLO.en(cazHora()).noche>=n;};
// se puede empezar: "" o lo que falta. Mientras no aparezca el jefe se puede cambiar por otra
function cazFalta(m,q){
  const p=m.caceria,J=CAZ_JEFE[q];if(cazCayo(p,q))return"Ya cayó. Descansa.";if(!J.abre(m))return J.antes;
  if(p.fase>CAZ_F.rastro)return"Primero terminen la que tienen: "+cazDatos(p).nombre+".";
  return cazNoche(q)?"":"Sale de noche. Esperen a que oscurezca.";
}
const cazFoto=p=>({fase:p.fase,quien:p.quien,ch:p.ch,n:p.n,zonas:p.zonas,g:p.g,sale:p.sale,hechas:p.hechas,caidos:p.caidos,si:p.si,ci:p.ci&&{k:p.ci.k,n:p.ci.n,av:Math.round(p.ci.av*20)/20,ab:p.ci.ab,at:[...p.ci.at.keys()]}});
// un círculo que cubre (x,z) sin tenerlo justo al centro
function cazCirculo(x,z,r){const a=Math.random()*6.283,d=r*(0.25+0.4*Math.random());return[Math.round(x+Math.cos(a)*d),Math.round(z+Math.sin(a)*d),r];}
function cazEmpieza(p,i,quien=p.quien){ // i: siempre los mismos lugares (atajos y pruebas)
  const D=CAZ_.jefes[quien],L=[],elige=(L,no)=>L[Math.floor(Math.random()*L.length)%L.length]||no;
  D.huellas.forEach((F,k)=>{
    const a=L[k-1],lejos=F.filter(q=>!a||Math.hypot(q[0]-a[0],q[1]-a[1])>=CAZ_.separa),nuevas=(lejos.length?lejos:F).filter(q=>q.join()!==p.ult?.[k]);
    L.push(i!==undefined?F[i]:elige(nuevas,F[0]));
  });
  const G=D.guaridas,g=i!==undefined?i%G.length:G.length<2?0:elige(G.map((_,k)=>k).filter(k=>k!==p.g||!p.ult),0),tipo=Math.floor(Math.random()*3);
  Object.assign(p,nuevaCaceria({quien,hechas:p.hechas,caidos:p.caidos}),{fase:CAZ_F.rastro,ch:L.map(([x,z],k)=>[x,z,(tipo+k)%3]),g,echa:true,ult:L.map(q=>q.join())});
  p.zonas=[...p.ch.map(([x,z],k)=>cazCirculo(x,z,CAZ_.zona[k])),cazCirculo(G[g].x,G[g].z,CAZ_.guarida)];
  return p;
}
// el círculo del mapa ahora; null mientras se pelea
const cazZona=p=>p.fase===CAZ_F.rastro?p.zonas[p.n]:p.fase===CAZ_F.huye?p.zonas[3]:null;
// lo que olfatea el perro (habilidades-vista.js): la huella que sigue, o la guarida
function cazMeta(p){
  if(p?.fase===CAZ_F.rastro)return p.ch[p.n].slice(0,2);
  if(p?.fase===CAZ_F.huye){const G=cazCasa(p);return[G.x,G.z];}
  return null;
}
const cazLibre=()=>!senViva()&&!senCorre(); // en la antena y en la carrera de «Señal», la ciudad es de esa misión
function cazUsar(p,j,que,dato){
  if(que!=="mira")return cfinUsar(p,j,que,dato);
  if(p.fase!==CAZ_F.rastro||dato!==p.n||j.st.pm||!cazLibre())return null;
  const q=p.ch[p.n];if(Math.hypot(q[0]-j.st.x,q[1]-j.st.z)>CAZ_.cerca+MIS_.cerca||Math.abs(j.st.y-groundYAt(q[0],q[1]))>MIS_.alto)return null;
  if(++p.n>=p.ch.length)p.fase=CAZ_F.pelea;
  return{t:"huella",j,n:p.n};
}
function cazCierra(p){Object.assign(p,{fase:CAZ_F.no,e:null,fin:true});CAZ_JEFE[p.quien].espera(CAZ_.espera);}

function cazVuelve(p){cazCierra(p);p.si=p.ci=null;p.cola.push({t:"vuelve"});}

/* ---- lo que avisa su cuerpo (jefe-*.js) ---- */
// en la campaña y sin una misión que decida por él. En las pruebas de jefes, en la intro y en «Señal» caen como cualquiera
const cazSuelto=(e,a)=>!!cazDe()&&!e.intro&&!e.sen&&!e.prueba&&!a.linea&&!a.filtro&&!a.turno&&!(typeof AVZ!=="undefined"&&AVZ.prueba)&&!PES_PR.k;
// cuánto del golpe le entra en la primera pelea: nunca más que hasta "huye"
function cazTope(e,dmg){
  const a=cazCuerpo(e);if(a.huye)return a.fin?cfinGolpe(e):0;
  if(!a.caza){const q=e.hp-e.max*CAZ_.hiere;if(dmg<q||!cazSuelto(e,a))return dmg;a.huye=a.herido=true;return Math.max(0,q);}
  if(a.caza!=="pelea"){if(dmg<e.hp-1)return dmg;cfinEmpieza(e);return a.fin?Math.max(0,e.hp-1):dmg;} // en la guarida: su final
  const q=e.hp-e.max*CAZ_.huye;if(dmg<q)return dmg;
  a.huye=true;return Math.max(0,q);
}
// le rompieron su parte
function cazRompe(e){const p=cazDe();if(p&&p.e===e&&!p.rota){p.rota=true;p.cola.push({t:"rompe"});}}
// escapando. Devuelve a qué velocidad va
const cazCorre=(e,dt)=>cazCuerpo(e).fin?cfinCorre(e,dt):CAZ_JEFE[cazQuien(e)].corre(e,dt);
// dónde queda a ras de calle: el Tendido puede estar arriba de un techo
const cazPie=e=>{const J=CAZ_JEFE[cazQuien(e)];return J.pie?J.pie(e):[e.x,e.z];};
// ya no está a la vista: sale del mundo hasta que lo encuentren
function cazHuyo(e){
  const p=cazDe();if(cazCuerpo(e).herido){const q=cazQuien(e);seVaEnemigo(e);CAZ_JEFE[q].espera(CAZ_.espera);return;}
  removeEnemy(e);if(!p||p.e!==e)return;
  Object.assign(p,{fase:CAZ_F.huye,e:null,vida:e.hp/e.max,max:e.max,trae:CAZ_JEFE[p.quien].guarda(e),sale:cazPie(e).map(red2),sin:0,cayo:false});p.cola.push({t:"huye"});
}
function cazMuere(e){
  const p=cazDe();if(!p||p.e!==e)return;
  const n=Math.max(1,p.van.size),{suelta:{comun,rara},restos}=cazDatos(p),Q={[comun[0]]:comun[1]*n,[rara[0]]:rara[1]*n};
  cazSuelta(...cazPie(e),Q,restos);p.hechas++;if(!cazCayo(p,p.quien))p.caidos=[...p.caidos,p.quien];p.cola.push({t:"muere",quien:p.quien});cazCierra(p);
}
// un solo bulto para todos: en red es de la sala (red-bultos.js) y sale cada cosa una sola vez
function cazSuelta(x,z,Q,restos){
  const y=groundYAt(x,z);
  if(redMundo){const w=redMundo,L=w.bultos||(w.bultos=[]);w.nBulto=(w.nBulto||0)+1;if(L.length>=BUL.maximo)L.shift();L.push({n:w.nBulto,x:red2(x),y:red2(y),z:red2(z),Q,cart:[],armas:{}});}
  else if(!SIN_DIBUJO)bultoNuevo(x,y,z,0,crearBandeja(restos,Q,{filas:BUL.filas}));
}

/* ---- un paso ---- js: los de la sala · A: el alijo. Devuelve lo que pasó */
function cazPaso(p,dt,js,A){
  const F=CAZ_F;
  if(p.fase>=F.huye&&(!p.si||p.si.g!==p.g))p.si=cfinSitio(p.quien,p.g);
  if(p.fase){
    const J=CAZ_JEFE[p.quien],fuera=js.filter(j=>!j.st.pm),pie=fuera.filter(ahoSirve),G=cazCasa(p);
    if(p.echa){p.echa=false;const e=enemies.find(e=>cazQuien(e)===p.quien&&e.hp>0&&!e.intro);if(e)J.echa(e);} // el que andaba suelto se va
    if(p.e)for(const j of fuera)if(Math.hypot(j.st.x-p.e.x,j.st.z-p.e.z)<CAZ_.participa)p.van.add(j.id);
    for(const id of p.van)if(!js.some(j=>j.id===id))p.van.delete(id);
    if(p.fase===F.pelea&&!p.e){
      const e=fuera.length&&cazLibre()&&J.sale(p,pie);
      if(e){p.e=e;cazCuerpo(e).caza="pelea";if(p.quien!=="ahogado")cazDespeja(p.quien);p.cola.push({t:"sale"});}
    }else if(p.fase===F.huye){
      if(cazLibre()&&pie.some(j=>Math.hypot(j.st.x-G.x,j.st.z-G.z)<CAZ_.despierta)){
        const e=p.e=J.nace(G),a=cazCuerpo(e);if(p.max)e.max=p.max;e.hp=Math.max(1,e.max*p.vida);
        Object.assign(a,{caza:"guarida",lugar:{centro:G,tapas:G.tapas,zona:{x0:G.x-CAZ_.lado,x1:G.x+CAZ_.lado,z0:G.z-CAZ_.lado,z1:G.z+CAZ_.lado}},fase:3,furia:true},p.trae);
        e.prov=1e9;p.fase=F.guarida;J.guarida(e,pie);if(p.quien!=="ahogado")cazDespeja(p.quien);p.cola.push({t:"guarida"});
      }else{
        if(pie.length){p.sin=0;p.cayo=false;}else{if(fuera.length)p.cayo=true;p.sin+=dt;}
        if(!fuera.length&&(p.cayo||p.sin>CAZ_.olvida)){cazVuelve(p);}
      }
    }else if(p.e&&J.deja&&enemies.includes(p.e)&&!cazCuerpo(p.e).huye){ // no se van solos: sin nadie de pie cerca, se le pasa
      p.sin=pie.some(j=>Math.hypot(j.st.x-p.e.x,j.st.z-p.e.z)<CAZ_.participa)?0:p.sin+dt;if(p.sin>J.deja)J.echa(p.e);
    }else if(p.e&&!enemies.includes(p.e)){cazVuelve(p);} // nadie quedó cerca: volvió abajo y se recupera
  }
  if(p.fin){p.fin=false;if(A.sigue===cazDatos(p).id)delete A.sigue;}
  // los que cayeron se guardan con la partida
  if(p.caidos.length>(A.caidos||[]).length)A.caidos=p.caidos;else if(A.caidos&&p.caidos!==A.caidos)p.caidos=A.caidos;
  return p.cola.splice(0);
}

CAZ_JEFE.ahogado={
  abre:m=>m.estanque.fase===3,antes:"Primero, «Agua».",
  echa(e){if(!ahoQuieto(e)){if(ahoOculto(e))removeEnemy(e);else ahoSuelta(e,"seva");}},
  sale:()=>ahogadoLlega(),nace:G=>ahogadoNace(G),
  guarda:e=>({bv:e.aho.bv,bomba:e.aho.bomba}),
  guarida(e,pie){ahoAsoma(e,ahoTapaPara(e,pie));},
  espera(s){(redMundo?redMundo.aho||(redMundo.aho={}):AHO_SOLO).espera=s;},
  corre(e,dt){ // a la alcantarilla más cercana, y se hunde
    const a=e.aho;
    if(!a.va){a.va=true;ahoSuelta(e,"anda");const i=ahoTapaCerca(e);a.meta=i>=0?ahoTapa(i,e):null;a.tm=0;}
    const t=a.meta;a.tm+=dt;
    if(t&&a.tm<8&&Math.hypot(t.x-e.x,t.z-e.z)>=1.5)return ariCamina(e,t.x,t.z,AHO.vel.galope*AHO.vel.furia*1.2,dt);
    if(t&&a.tm<8){e.x=t.x;e.z=t.z;}
    a.meta=null;ahoPoner(e,"hunde");return 0;
  }
};

/* ---- para probarla sin jugar lo anterior ---- ?mision=caceria… (CON_PRUEBA, conductor.js). El séptimo dato es cómo parte */
{
  const con={fase:7,trato:"cambio"},seca={fase:3,destino:"grieta"},en=(q,dx=0)=>()=>[q[0]+dx,groundYAt(q[0]+dx,q[1])+0.05,q[1],Math.PI/2],{huellas:H,guaridas:[{camino:C}]}=CAZ_.jefes.ahogado;
  Object.assign(CON_PRUEBA,{
    caceria:[con,en(H[0][0],-4),seca,,,,{}],"caceria-pelea":[con,en(H[2][0]),seca,,,,{fase:CAZ_F.pelea,n:3}],"caceria-guarida":[con,en(C[Math.max(0,C.length-4)]),seca,,,,{fase:CAZ_F.huye,n:3,sale:C[0]}],
    "caceria-final":[con,en(C[Math.max(0,C.length-3)]),seca,,,,{fase:CAZ_F.huye,n:3,sale:C[0],vida:0.02}],
    "caceria-taller":[con,()=>[TAL_.x-0.3,TAL_.y-0.35,TAL_.z,-Math.PI/2],seca,,,,{taller:true}]});
  CON_PRUEBAS.splice(0,CON_PRUEBAS.length,...Object.keys(CON_PRUEBA));
}
// cómo parte en los atajos; null en los que no la tocan. A: el alijo, que en los del taller trae las piezas
function conPruebaCaceria(que,A){
  const g=CON_PRUEBA[que]?.[6];if(!g)return null;
  if(g.taller){if(A){for(const [id,n] of [["scrap",20],...Object.values(CAZ_.jefes).flatMap(({suelta:{comun,rara}})=>[[comun[0],12],[rara[0],4]])])A.stock[id]=(A.stock[id]||0)+n;A.taller=Math.max(A.taller||0,1);}return nuevaCaceria();}
  const p=Object.assign(cazEmpieza(nuevaCaceria(),0,g.quien),g);if(A)A.sigue=cazDatos(p).id;if(CAZ_JEFE[p.quien].noche)p.hora=0; // los nocturnos se prueban de noche
  return p;
}

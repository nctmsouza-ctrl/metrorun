/* Metrorunners · js/juego/caceria.js — reglas de la cacería del Ahogado, la primera cacería de jefe: del tablero de PM-01 a la mejora en el taller.
     rastro    se elige en el tablero (repetible, una a la vez y de toda la sala) y se examinan tres huellas alrededor de la oficina del agua (maipu-smapa.js). Cada una achica la zona del mapa
     pelea     con la tercera sale El Ahogado, con su pelea de siempre. No baja de "huye" de su vida: ahí corre a una alcantarilla y se hunde
     huye      deja agua en el suelo hasta su guarida, que cambia de una cacería a otra
     guarida   sale con la vida que le quedaba, en su última fase, y ahí muere. Las piezas caen al suelo una sola vez, para todos
   Si nadie queda cerca de él, o todos vuelven a PM-01, se recupera y la cacería vuelve al tablero. No se guarda: al cargar una partida está otra vez en el tablero.
   Corre igual jugando solo y en el servidor (dentro de redEnMundo). Los ganchos en su cuerpo están en jefe-ahogado.js; lo que se ve, en caceria-vista.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
CONFIG.caceria={
  cerca:2.2,                    // m a los que se examina una huella
  zona:[80,50,28],guarida:32,   // radio del círculo del mapa: por huella, y el de la guarida
  separa:34,                    // m como mínimo entre una huella y la que sigue
  // dónde puede salir cada huella; se elige una por fila, y nunca la misma dos veces seguidas
  huellas:[[[130,-12],[290,8],[246,88],[208,100],[162,66],[300,22],[112,6],[165,120]],[[140,18],[275,-12],[244,62],[208,70],[165,-14],[262,24]],[[188,8],[232,26],[206,-12],[214,4],[236,-6],[180,-14]]],
  // camino: por dónde va goteando desde la avenida · tapas: por dónde sale y se hunde allá
  guaridas:[
    {x:190,z:150,camino:[[244,42],[238,52],[238,64],[232,74],[220,74],[211,79],[209,91],[205,102],[205,114],[205,126],[205,138],[197,147]],tapas:[[203,152],[188,162],[184,144],[167,142],[211,133]]},
    {x:250,z:165,camino:[[244,42],[253,51],[256,62],[256,74],[256,86],[249,98],[256,110],[253,122],[250,133],[250,145],[250,157]],tapas:[[261,165],[246,175],[242,157],[257,147],[259,186]]},
    {x:142,z:126,camino:[[172,18],[162,25],[160,37],[159,49],[159,61],[158,73],[158,85],[158,97],[158,109],[157,121],[147,126]],tapas:[[153,126],[131,126],[167,136],[152,151],[161,107]]}
  ],
  lado:48,                      // m desde el centro de la guarida hasta donde persigue
  despierta:20,                 // m a los que sale en la guarida
  huye:0.33,                    // con esta fracción de vida se escapa
  olvida:240,                   // s con todos en PM-01 antes de que se recupere, mientras está en la guarida
  participa:120,                // m del jefe para contar como cazador
  suelta:{comun:["goma",2],rara:["valvula",1]}, // por cazador; la rara, solo si le rompieron la bomba
  espera:240                    // s sin que El Ahogado vuelva a salir por su cuenta
};
if(CONFIG.estanque.hoyo!==CONFIG.estanque.real.hoyo){ // en el mapa de prueba, alrededor de sus propias alcantarillas
  const T=AHO.tapas,m=i=>[T[i][0]+4,T[i][1]];
  Object.assign(CONFIG.caceria,{huellas:[[m(1),m(3)],[m(2),m(5)],[m(0),m(6)]],guaridas:[{x:T[4][0],z:T[4][1],camino:[T[2]],tapas:[T[4],T[2],T[7]]}]});
}
const CAZ_=CONFIG.caceria,CAZ_F={no:0,rastro:1,pelea:2,huye:3,guarida:4};
// ch: las tres huellas [x, z, tipo] · n: cuántas van · zonas: los círculos del mapa · g: qué guarida · e: él · vida: con cuánta quedó, de 0 a 1
// rota: le rompieron la bomba · van: quiénes cuentan como cazadores · cola: lo que pasó mientras él pensaba · ult: la anterior, para no repetir lugares
function nuevaCaceria(g){return{fase:0,ch:[],n:0,zonas:[],g:0,sale:null,e:null,vida:CAZ_.huye,max:0,bv:-1,bomba:true,rota:false,van:new Set(),sin:0,cayo:false,echa:false,fin:false,hechas:0,cola:[],ult:null,...g};}
const cazAbierta=m=>m.estanque.fase===3; // al terminar la Cámara de Bombeo
const cazViva=p=>!!p&&p.fase>0;
const cazDe=()=>redMundo&&redMundo.prueba?null:MISR.caceria;
const cazFoto=p=>({fase:p.fase,ch:p.ch,n:p.n,zonas:p.zonas,g:p.g,sale:p.sale,hechas:p.hechas});
// un círculo que cubre (x,z) sin tenerlo justo al centro
function cazCirculo(x,z,r){const a=Math.random()*6.283,d=r*(0.25+0.4*Math.random());return[Math.round(x+Math.cos(a)*d),Math.round(z+Math.sin(a)*d),r];}
function cazEmpieza(p,i){ // i: siempre los mismos lugares (atajos y pruebas)
  const L=[],elige=(L,no)=>L[Math.floor(Math.random()*L.length)%L.length]||no;
  CAZ_.huellas.forEach((F,k)=>{
    const a=L[k-1],lejos=F.filter(q=>!a||Math.hypot(q[0]-a[0],q[1]-a[1])>=CAZ_.separa),nuevas=(lejos.length?lejos:F).filter(q=>q.join()!==p.ult?.[k]);
    L.push(i!==undefined?F[i]:elige(nuevas,F[0]));
  });
  const G=CAZ_.guaridas,g=i!==undefined?i%G.length:G.length<2?0:elige(G.map((_,k)=>k).filter(k=>k!==p.g||!p.ult),0),tipo=Math.floor(Math.random()*3);
  Object.assign(p,nuevaCaceria({hechas:p.hechas}),{fase:CAZ_F.rastro,ch:L.map(([x,z],k)=>[x,z,(tipo+k)%3]),g,echa:true,ult:L.map(q=>q.join())});
  p.zonas=[...p.ch.map(([x,z],k)=>cazCirculo(x,z,CAZ_.zona[k])),cazCirculo(G[g].x,G[g].z,CAZ_.guarida)];
  return p;
}
// el círculo del mapa ahora; null mientras se pelea
const cazZona=p=>p.fase===CAZ_F.rastro?p.zonas[p.n]:p.fase===CAZ_F.huye?p.zonas[3]:null;
// lo que olfatea el perro (habilidades-vista.js): la huella que sigue, o la guarida
function cazMeta(p){
  if(p?.fase===CAZ_F.rastro)return p.ch[p.n].slice(0,2);
  if(p?.fase===CAZ_F.huye){const G=CAZ_.guaridas[p.g];return[G.x,G.z];}
  return null;
}
const cazLibre=()=>!senViva()&&!senCorre(); // en la antena y en la carrera de «Señal», la ciudad es de esa misión
function cazUsar(p,j,que,dato){
  if(que!=="mira"||p.fase!==CAZ_F.rastro||dato!==p.n||j.st.pm||!cazLibre())return null;
  const q=p.ch[p.n];if(Math.hypot(q[0]-j.st.x,q[1]-j.st.z)>CAZ_.cerca+MIS_.cerca||Math.abs(j.st.y-groundYAt(q[0],q[1]))>MIS_.alto)return null;
  if(++p.n>=p.ch.length)p.fase=CAZ_F.pelea;
  return{t:"huella",j,n:p.n};
}
const cazEspera=s=>{(redMundo?redMundo.aho||(redMundo.aho={}):AHO_SOLO).espera=s;};
function cazCierra(p){Object.assign(p,{fase:CAZ_F.no,e:null,fin:true});cazEspera(CAZ_.espera);}

/* ---- lo que avisa su cuerpo (jefe-ahogado.js) ---- */
// cuánto del golpe le entra en la primera pelea: nunca más que hasta "huye"
function cazTope(e,dmg){
  const a=e.aho;if(a.caza!=="pelea")return dmg;if(a.huye)return 0;
  const q=e.hp-e.max*CAZ_.huye;if(dmg<q)return dmg;
  a.huye=true;return Math.max(0,q);
}
function cazBomba(e){const p=cazDe();if(p&&p.e===e){p.rota=true;p.cola.push({t:"bomba"});}}
// corre a la alcantarilla más cercana y se hunde. Devuelve a qué velocidad va
function cazCorre(e,dt){
  const a=e.aho;
  if(!a.va){a.va=true;ahoSuelta(e,"anda");const i=ahoTapaCerca(e);a.meta=i>=0?ahoTapa(i,e):null;a.tm=0;}
  const t=a.meta;a.tm+=dt;
  if(t&&a.tm<8&&Math.hypot(t.x-e.x,t.z-e.z)>=1.5)return ariCamina(e,t.x,t.z,AHO.vel.galope*AHO.vel.furia*1.2,dt);
  if(t&&a.tm<8){e.x=t.x;e.z=t.z;}
  a.meta=null;ahoPoner(e,"hunde");return 0;
}
// ya está abajo: sale del mundo hasta que lo encuentren
function cazHuyo(e){
  const p=cazDe();removeEnemy(e);if(!p||p.e!==e)return;
  Object.assign(p,{fase:CAZ_F.huye,e:null,vida:e.hp/e.max,max:e.max,bv:e.aho.bv,bomba:e.aho.bomba,sale:[red2(e.x),red2(e.z)],sin:0,cayo:false});p.cola.push({t:"huye"});
}
function cazMuere(e){
  const p=cazDe();if(!p||p.e!==e)return;
  const n=Math.max(1,p.van.size),{comun,rara}=CAZ_.suelta,Q={[comun[0]]:comun[1]*n};if(p.rota)Q[rara[0]]=rara[1]*n;
  cazSuelta(e.x,e.z,Q);p.hechas++;p.cola.push({t:"muere",rara:p.rota});cazCierra(p);
}
// un solo bulto para todos: en red es de la sala (red-bultos.js) y sale cada cosa una sola vez
function cazSuelta(x,z,Q){
  const y=groundYAt(x,z);
  if(redMundo){const w=redMundo,L=w.bultos||(w.bultos=[]);w.nBulto=(w.nBulto||0)+1;if(L.length>=BUL.maximo)L.shift();L.push({n:w.nBulto,x:red2(x),y:red2(y),z:red2(z),Q,cart:[],armas:{}});}
  else if(!SIN_DIBUJO)bultoNuevo(x,y,z,0,crearBandeja("Restos del Ahogado",Q,{filas:BUL.filas}));
}

/* ---- un paso ---- js: los de la sala · A: el alijo. Devuelve lo que pasó */
function cazPaso(p,dt,js,A){
  const F=CAZ_F;
  if(p.fase){
    if(p.echa){p.echa=false;const e=enemies.find(e=>e.aho&&e.hp>0&&!e.intro);if(e&&!ahoQuieto(e)){if(ahoOculto(e))removeEnemy(e);else ahoSuelta(e,"seva");}} // el que andaba suelto se va
    const fuera=js.filter(j=>!j.st.pm),pie=fuera.filter(ahoSirve),G=CAZ_.guaridas[p.g];
    if(p.e)for(const j of fuera)if(Math.hypot(j.st.x-p.e.x,j.st.z-p.e.z)<CAZ_.participa)p.van.add(j.id);
    for(const id of p.van)if(!js.some(j=>j.id===id))p.van.delete(id);
    if(p.fase===F.pelea&&!p.e){
      if(fuera.length&&cazLibre()){p.e=ahogadoLlega();p.e.aho.caza="pelea";p.cola.push({t:"sale"});}
    }else if(p.fase===F.huye){
      if(cazLibre()&&pie.some(j=>Math.hypot(j.st.x-G.x,j.st.z-G.z)<CAZ_.despierta)){
        const e=p.e=ahogadoNace(G),a=e.aho;if(p.max)e.max=p.max;e.hp=Math.max(1,e.max*p.vida);
        Object.assign(a,{caza:"guarida",lugar:{centro:G,tapas:G.tapas,zona:{x0:G.x-CAZ_.lado,x1:G.x+CAZ_.lado,z0:G.z-CAZ_.lado,z1:G.z+CAZ_.lado}},bomba:p.bomba,fase:3,furia:true});if(p.bv>=0)a.bv=p.bv;
        e.prov=1e9;p.fase=F.guarida;ahoAsoma(e,ahoTapaPara(e,pie));p.cola.push({t:"guarida"});
      }else{
        if(pie.length){p.sin=0;p.cayo=false;}else{if(fuera.length)p.cayo=true;p.sin+=dt;}
        if(!fuera.length&&(p.cayo||p.sin>CAZ_.olvida)){cazCierra(p);p.cola.push({t:"vuelve"});}
      }
    }else if(p.e&&!enemies.includes(p.e)){cazCierra(p);p.cola.push({t:"vuelve"});} // nadie quedó cerca: volvió abajo y se recupera
  }
  if(p.fin){p.fin=false;if(A.sigue==="caceria")delete A.sigue;}
  return p.cola.splice(0);
}

/* ---- para probarla sin jugar lo anterior ---- ?mision=caceria… (CON_PRUEBA, conductor.js). El séptimo dato es cómo parte */
{
  const con={fase:7,trato:"cambio"},seca={fase:3,destino:"refugio"},en=(q,dx=0)=>()=>[q[0]+dx,groundYAt(q[0]+dx,q[1])+0.05,q[1],Math.PI/2],H=CAZ_.huellas,C=CAZ_.guaridas[0].camino;
  Object.assign(CON_PRUEBA,{
    caceria:[con,en(H[0][0],-4),seca,,,,{}],"caceria-pelea":[con,en(H[2][0]),seca,,,,{fase:CAZ_F.pelea,n:3}],"caceria-guarida":[con,en(C[Math.max(0,C.length-4)]),seca,,,,{fase:CAZ_F.huye,n:3,sale:C[0]}],
    "caceria-taller":[con,()=>[TAL_.x-0.3,TAL_.y-0.35,TAL_.z,-Math.PI/2],seca,,,,{taller:true}]});
  CON_PRUEBAS.splice(0,CON_PRUEBAS.length,...Object.keys(CON_PRUEBA));
}
// cómo parte en los atajos; null en los que no la tocan. A: el alijo, que en los del taller trae las piezas
function conPruebaCaceria(que,A){
  const g=CON_PRUEBA[que]?.[6];if(!g)return null;
  if(g.taller){if(A){for(const [id,n] of [["goma",12],["valvula",4],["scrap",20]])A.stock[id]=(A.stock[id]||0)+n;A.taller=Math.max(A.taller||0,1);}return nuevaCaceria();}
  if(A)A.sigue="caceria";
  return Object.assign(cazEmpieza(nuevaCaceria(),0),g);
}

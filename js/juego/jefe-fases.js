/* Metrorunners · js/juego/jefe-fases.js — lo que comparten los cinco jefes para pelear en serio: fases, ritmo, encadenar ataques y dos ataques que se leen igual en todos.
     fases     a 66 % y a 33 % de vida: descansan menos, encadenan más y suman ataques. Los avisos no se acortan con la fase (solo el Ariete apura un poco)
     cadena    al terminar un ataque pueden empezar otro sin descansar (y en equipo, contra otro jugador); después de la cadena quedan expuestos más rato
     racimo    un círculo bajo cada jugador, todos a la vez: el que quede parado en varios círculos recibe más. Se sale del círculo, y en equipo cada uno para su lado
     suelo     el piso alrededor del jefe se vuelve peligroso unos segundos: hay que salir corriendo o subirse a algo
   Corre igual jugando solo y en el servidor; racimo y suelo son funciones de ZA, que en red repite cada navegador (ZA_RED, red-enemigos.js).
   Rubén avisa los patrones por radio, escritos: rubenJefes (ruben-radio.js). Script clásico: va después de zataques.js y antes de los jefes. */
"use strict";
CONFIG.jefes={
  fases:[0.66,0.33],
  ritmo:[1,1.25,1.5],       // por fase: cuánto más corto es el descanso entre ataques
  porJugador:0.06,          // y cuánto más por cada jugador de más que tenga cerca (hasta 6)
  cerca:60,
  cadena:[0.2,0.5,0.7],     // por fase: probabilidad de seguir con otro ataque sin descansar
  seguidos:[1,1,2],         // por fase: cuántos encadena como máximo
  entre:0.25,               // s entre un ataque y el que encadena
  enojo:0.7,                // en equipo: cuánto más le importa el que más daño le viene haciendo (0: va siempre al más cercano)
  memoria:0.06,             // parte de su vida en daño que tarda en olvidar quién le pegó
  turno:8, fija:0.45, harta:1.9, // s que se queda con el mismo, cuánto pesa mientras tanto (menos: más se empecina) y cuánto pesa después: se da vuelta hacia otro si lo tiene a mano
  escapa:[24,2],            // a más de esos m, el turno corre tantas veces más rápido: no se pasea entre dos que lo hacen caminar
  margen:12,                // m que se suman a la distancia de todos: mientras más, menos importa quién está más cerca
  corta:["combo","suelta","sostiene","aturdido","tambalea","duele","traga","arrastra","ahoga","revienta","iza","muerde","chispazo","derribado"], // después de esto siempre descansa: es la ventana del jugador
  expuesto:1.5,             // después de encadenar, el descanso dura esto
  racimo:{radio:3.4,aviso:1.05,dano:20,junta:0.5,tope:2.5,cada:0.8,alcance:34}, // junta: daño de más por cada círculo de más que lo cubre
  suelo:{radio:10,aviso:1.7,dura:2.6,cada:0.65,dano:11,alto:0.9,espera:14}, // espera: s entre uno y otro
  /* pelear de cerca. parte: cuánto entra con un fierro donde el fierro alcanza (con balas ahí entra menos: la gracia de las balas es llegar al punto débil). El Ariete no: su dificultad está aprobada
     vence: parte de su vida en golpes de fierro que lo hace trastabillar · crece: cuánto más cuesta cada vez · olvida: parte de su vida por segundo que se le pasa si no le pegan, después de «aguanta» s */
  fierro:{parte:{tendido:{carcasa:1.15,pata:1.15},ahogado:{cuerpo:1.3,tapa:0.9},sudario:{plastico:1.25,cuerpo:1.35}},vence:0.055,crece:1.3,olvida:0.01,aguanta:3}
};
const JEF=CONFIG.jefes;
const jefFi={si:false}; // el golpe que se está contando es de un fierro (tubazo en cuerpo-cuerpo.js; en red, red-enemigos.js)
// cuánto entra en esa parte: con un fierro, lo de JEF.fierro.parte
const jefEntra=(e,quien,parte,dano)=>jefFi.si?Math.max(dano,JEF.fierro.parte[quien]?.[parte]??0):dano;
// golpes de fierro seguidos: lo dejan por caer (a.fiP). a: su estado. No le corta un ataque ya avisado: cae apenas lo termina. Se le pasa si lo dejan tranquilo
function jefVence(e,a,dmg){
  if(!jefFi.si||a.huye||a.fin||a.fiP||!(dmg>0))return;const F=JEF.fierro;
  a.fi=(a.fi||0)+dmg;a.fiT=F.aguanta;
  if(a.fi<e.max*F.vence*Math.pow(F.crece,a.fiN||0))return;
  a.fi=0;a.fiN=(a.fiN||0)+1;a.fiP=true;
}
// ¿está trastabillando por los fierrazos? (solo cae así desde estas dos). Lo usan las poses
const jefFlaquea=a=>a.antes==="anda"||a.antes==="recupera";
// al pensar: true si le toca trastabillar ahora
function jefCae(e,a,dt){if(a.fi>0&&(a.fiT=(a.fiT||0)-dt)<=0)a.fi=Math.max(0,a.fi-e.max*JEF.fierro.olvida*dt);if(!a.fiP||a.acc!=="anda"&&a.acc!=="recupera")return false;a.fiP=false;return!a.huye&&!a.fin;}
// en qué fase va según su vida: 1, 2 o 3
const jefFase=e=>{const k=e.hp/e.max;return k<=JEF.fases[1]?3:k<=JEF.fases[0]?2:1;};
const jefSirve=j=>j.st.hp>0&&!j.st.inmovil&&!j.st.pm;
const jefCerca=(e,r=JEF.cerca)=>players.filter(j=>jefSirve(j)&&Math.hypot(j.st.x-e.x,j.st.z-e.z)<r);
const jefRitmo=(e,fase)=>JEF.ritmo[fase-1]*(1+JEF.porJugador*Math.max(0,jefCerca(e).length-1));
// cuánta gente pelea: los que están en el refugio no cuentan
const jefGente=()=>Math.max(1,players.filter(j=>!j.st.pm).length);
// ¿sigue con otro ataque? a: su estado (ari, sud, aho, ten o pes); lleva la cuenta en a.seg
function jefSigue(a,fase){
  if((a.seg||0)>=JEF.seguidos[fase-1]||simRnd()>=JEF.cadena[fase-1])return false;
  a.seg=(a.seg||0)+1;return true;
}
// lo que descansa tras un ataque: más si venía encadenando
const jefDescanso=a=>a.seg?JEF.expuesto:1;
// mientras se recupera: si toca, empieza otro ataque. elige(e,j,d) dice cuál (o null) y empieza(e,k,j) lo lanza. (x,z): desde dónde se mide
function jefCadena(e,a,fase,j,elige,empieza,x=e.x,z=e.z){
  if(a.visto!==a.n){a.visto=a.n;a.enc=!!j&&!JEF.corta.includes(a.antes)&&jefSigue(a,fase);}
  if(!a.enc||a.t<JEF.entre)return false;
  a.enc=false;
  for(const q of new Set([jefOtro(e,j),j])){if(!q)continue;const k=elige(e,q,Math.hypot(q.st.x-x,q.st.z-z));if(k){empieza(e,k,q);return true;}}
  a.seg--;return false;
}
// a quién persigue: antes, siempre al más cercano, y el que disparaba de lejos peleaba gratis. El menor valor manda. d: a cuántos m está
function jefPeso(e,j,d){
  const O=e.odio;let s=0,t=0;if(O)for(const q of players){const v=O.get(q)||0;t+=v;if(q===j)s=v;}
  return(d+JEF.margen)*(t?1-JEF.enojo*s/t:1)*(j===e.obj?(e.mismo||0)<JEF.turno?JEF.fija:JEF.harta:1);
}
// le pegaron: se acuerda de quién (hitEnemy)
function jefOdia(e,dmg,j){if(!j||j.npc)return;const O=e.odio||(e.odio=new Map()),k=Math.max(0,1-dmg/(e.max*JEF.memoria));for(const [q,v] of O)if(players.includes(q))O.set(q,v*k);else O.delete(q);O.set(j,(O.get(j)||0)+dmg);}
// a La Hora Punta le disparan por la espalda: sabe de dónde, aunque no lo tenga de frente (los otros cuatro ven para todos lados)
const jefSabe=(e,j)=>e.jx==="horapunta"&&!!e.odio&&e.odio.get(j)>e.max*0.002&&!tapado(e.x,e.y+6,e.z,j.st.x,j.st.y+1.2,j.st.z);
// cuánto lleva con el mismo; se llama una vez por paso
function jefTurno(e,dt){if(e.obj===e.mismoJ){const st=e.obj&&e.obj.st;e.mismo+=st&&Math.hypot(st.x-e.x,st.z-e.z)>JEF.escapa[0]?dt*JEF.escapa[1]:dt;}else{e.mismoJ=e.obj;e.mismo=0;}}
// en equipo, la cadena sigue contra otro: el más cercano que no sea j
function jefOtro(e,j,r=JEF.cerca){
  const L=jefCerca(e,r).filter(q=>q!==j);if(!L.length)return j;
  return L.sort((p,q)=>Math.hypot(p.st.x-e.x,p.st.z-e.z)-Math.hypot(q.st.x-e.x,q.st.z-e.z))[0];
}
// piso bajo el jugador, aunque vaya saltando
function jefPiso(st){if(st.onGround!==false)return st.y;const d=rayHit(qBoxes(st.x-0.3,st.x+0.3,st.z-0.3,st.z+0.3),st.x,st.y+0.3,st.z,0,-1,0,0,60);return d<59?st.y+0.3-d:groundYAt(st.x,st.z);}
// dmg: daño ya ajustado al nivel del jefe
function jefRacimo(e,dmg,son,wind=JEF.racimo.aviso){
  const C=JEF.racimo,donde=jefCerca(e,C.alcance).map(j=>({x:red2(j.st.x+j.st.vx*0.3),y:red2(jefPiso(j.st)),z:red2(j.st.z+j.st.vz*0.3)}));
  if(donde.length)ZA.racimo(e,{donde,r:C.radio,wind,dmg,junta:C.junta,tope:C.tope,son});
}
function jefSuelo(e,dmg,son,wind=JEF.suelo.aviso,y=groundYAt(e.x,e.z)){const C=JEF.suelo;ZA.suelo(e,{x:red2(e.x),y,z:red2(e.z),r:C.radio,wind,dura:C.dura,cada:C.cada,alto:C.alto,dmg,son});}

{
  const {add,hit,pd}=ZA._;
  const suena=(k,x,z,v)=>{if(!SIN_DIBUJO&&k)arieteOye(k,x,z,v);};
  ZA.racimo=(e,o)=>{
    const L=o.donde.map(p=>({...p,S:avpCirculo({x:p.x,z:p.z,y:p.y,r:o.r,...avpDe(e)})})); // el piso reacciona según quién pega (avisos-piso-pieles.js)
    return add({step(){
      if(!enemies.includes(e))return false;
      const k=Math.min(1,this.t/o.wind);for(const p of L)p.S.paso(k);
      if(k<1)return true;
      for(const p of L){p.S.pega();puff(p.x,p.y+0.4,p.z,22,avpDe(e).piel?0xc8d6cc:0x8d867a,5,5);suena(o.son,p.x,p.z,0.8);}
      for(const j of players){
        const C=L.filter(p=>pd(j,p.x,p.z)<o.r&&Math.abs(j.st.y-p.y)<2.4);if(!C.length)continue;
        hit(Math.round(o.dmg*Math.min(o.tope,1+o.junta*(C.length-1))),j,C[0].x,C[0].z,C[0].y);
      }
      return false;
    },end(){for(const p of L)p.S.fin();}});
  };
  ZA.suelo=(e,o)=>{
    const pi=avpDeSuelo(e),S=avpCirculo({x:o.x,z:o.z,y:o.y,r:o.r,...pi}),cae=new Map();let ya=false;
    return add({suelo:e,step(){ // suelo: quién lo hace, para que en red su cuerpo también sepa qué anuncia
      if(!enemies.includes(e))return false;
      const u=this.t-o.wind;S.paso(Math.min(1,this.t/o.wind));
      if(u<0)return true;
      if(!ya){ya=true;suena(o.son,o.x,o.z,1.4);}
      if(!SIN_DIBUJO)for(let i=0;i<3;i++){const b=Math.random()*6.283,d=Math.sqrt(Math.random())*o.r;puff(o.x+Math.cos(b)*d,o.y+0.2,o.z+Math.sin(b)*d,1,pi.piel?AVP_PIEL[pi.piel].puff:0xffe0b0,pi.piel?1.5:3,3);}
      if(u<o.dura)for(const j of players){ // saltar perdona un golpe; para quedarse hay que estar arriba de algo
        const st=j.st;if(pd(j,o.x,o.z)>o.r||st.y>o.y+o.alto||st.y<o.y-2||this.t<(cae.get(j)||0)||st.agT>0)continue;
        if(hit(trajeCon(j,"suela")?Math.max(1,Math.round(o.dmg*TAL_.trajes.suela.piso)):o.dmg,j))cae.set(j,this.t+o.cada);
      }
      return u<o.dura;
    },end(){S.fin();}});
  };
}

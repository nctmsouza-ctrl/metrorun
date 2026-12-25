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
  corta:["combo","suelta","sostiene","aturdido","tambalea","duele","traga","arrastra","ahoga","revienta","iza","muerde","chispazo","derribado"], // después de esto siempre descansa: es la ventana del jugador
  expuesto:1.5,             // después de encadenar, el descanso dura esto
  racimo:{radio:3.4,aviso:1.05,dano:20,junta:0.5,tope:2.5,cada:0.8,alcance:34}, // junta: daño de más por cada círculo de más que lo cubre
  suelo:{radio:10,aviso:1.7,dura:2.6,cada:0.65,dano:11,alto:0.9,espera:14} // espera: s entre uno y otro
};
const JEF=CONFIG.jefes;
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
// en equipo, la cadena sigue contra otro: el más cercano que no sea j
function jefOtro(e,j,r=JEF.cerca){
  const L=jefCerca(e,r).filter(q=>q!==j);if(!L.length)return j;
  return L.sort((p,q)=>Math.hypot(p.st.x-e.x,p.st.z-e.z)-Math.hypot(q.st.x-e.x,q.st.z-e.z))[0];
}
// piso bajo el jugador, aunque vaya saltando
function jefPiso(st){if(st.onGround!==false)return st.y;const d=rayHit(qBoxes(st.x-0.3,st.x+0.3,st.z-0.3,st.z+0.3),st.x,st.y+0.3,st.z,0,-1,0,0,60);return d<59?st.y+0.3-d:groundYAt(st.x,st.z);}
// dmg: daño ya ajustado al nivel del jefe
function jefRacimo(e,dmg,col,son,wind=JEF.racimo.aviso){
  const C=JEF.racimo,donde=jefCerca(e,C.alcance).map(j=>({x:red2(j.st.x+j.st.vx*0.3),y:red2(jefPiso(j.st)),z:red2(j.st.z+j.st.vz*0.3)}));
  if(donde.length)ZA.racimo(e,{donde,r:C.radio,wind,dmg,junta:C.junta,tope:C.tope,col,son});
}
function jefSuelo(e,dmg,col,son,wind=JEF.suelo.aviso,y=groundYAt(e.x,e.z)){const C=JEF.suelo;ZA.suelo(e,{x:red2(e.x),y,z:red2(e.z),r:C.radio,wind,dura:C.dura,cada:C.cada,alto:C.alto,dmg,col,son});}

{
  const {add,mesh,marker,kill,hit,pd,G,Y}=ZA._;
  const suena=(k,x,z,v)=>{if(!SIN_DIBUJO&&k)arieteOye(k,x,z,v);};
  ZA.racimo=(e,o)=>{
    const roto=!!e.ari,L=o.donde.map(p=>{if(roto)return{...p,M:[],S:avpCirculo({x:p.x,z:p.z,y:p.y,r:o.r})};const M=marker(p.x,p.z,o.r,o.col);for(const m of M)m.position.y=p.y+Y;return{...p,M};}); // el Ariete no pinta el piso: lo rompe (avisos-piso.js)
    return add({step(){
      if(!enemies.includes(e))return false;
      const k=Math.min(1,this.t/o.wind);for(const p of L)if(roto)p.S.paso(k);else{p.M[0].material.opacity=0.08+0.34*k*k;p.M[1].material.opacity=0.4+0.6*k;p.M[1].scale.setScalar(o.r*(1.35-0.35*k));}
      if(k<1)return true;
      for(const p of L){if(roto)p.S.pega();puff(p.x,p.y+0.4,p.z,22,roto?0x8d867a:o.col,5,5);suena(o.son,p.x,p.z,0.8);}
      for(const j of players){
        const C=L.filter(p=>pd(j,p.x,p.z)<o.r&&Math.abs(j.st.y-p.y)<2.4);if(!C.length)continue;
        hit(Math.round(o.dmg*Math.min(o.tope,1+o.junta*(C.length-1))),j,C[0].x,C[0].z,C[0].y);
      }
      return false;
    },end(){for(const p of L){p.M.forEach(kill);p.S?.fin();}}});
  };
  ZA.suelo=(e,o)=>{
    const M=marker(o.x,o.z,o.r,o.col),B=mesh(G.wall,o.col,0.1,true),cae=new Map();for(const m of M)m.position.y=o.y+Y;
    B.position.set(o.x,o.y+Y,o.z);B.scale.set(o.r,0.5,o.r);let ya=false;const S=e.ari&&avpCirculo({x:o.x,z:o.z,y:o.y,r:o.r,chispa:1,luz:AVPQ.fria});for(const m of [...M,B])m.visible=!S;
    return add({step(){
      if(!enemies.includes(e))return false;
      const u=this.t-o.wind;if(S)S.paso(Math.min(1,this.t/o.wind));
      if(u<0){const k=this.t/o.wind;M[0].material.opacity=0.06+0.2*k+0.07*k*Math.sin(this.t*22);M[1].material.opacity=0.5+0.5*k;B.material.opacity=0.05+0.15*k;return true;}
      if(!ya){ya=true;suena(o.son,o.x,o.z,1.4);}
      const f=clamp((o.dura-u)/0.4,0,1);M[0].material.opacity=(0.42+0.1*Math.sin(this.t*30))*f;M[1].material.opacity=f;B.material.opacity=0.4*f;
      if(!SIN_DIBUJO&&f>0)for(let i=0;i<3;i++){const b=Math.random()*6.283,d=Math.sqrt(Math.random())*o.r;puff(o.x+Math.cos(b)*d,o.y+0.2,o.z+Math.sin(b)*d,1,S?0xffe0b0:o.col,S?3:1.5,3);}
      if(u<o.dura)for(const j of players){ // saltar perdona un golpe; para quedarse hay que estar arriba de algo
        const st=j.st;if(pd(j,o.x,o.z)>o.r||st.y>o.y+o.alto||st.y<o.y-2||this.t<(cae.get(j)||0)||st.agT>0)continue;
        if(hit(trajeCon(j,"suela")?Math.max(1,Math.round(o.dmg*TAL_.trajes.suela.piso)):o.dmg,j))cae.set(j,this.t+o.cada);
      }
      return u<o.dura;
    },end(){M.forEach(kill);kill(B);if(S)S.fin();}});
  };
}

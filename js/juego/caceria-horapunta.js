/* Metrorunners · js/juego/caceria-horapunta.js — la cacería de La Hora Punta, la última de las cinco, y su final. Se abre después de enfrentarla en «Último turno».
     rastro    lo que se les cae a los que carga: zapatos, boletos, mochilas en fila. Escapa hundiéndose en el pavimento, y a su guarida la sigue esa misma fila
     guarida   sale en su última fase, con las luces que le quedaban
     final     se hunde y vuelve a salir en la entrada del metro, donde está su guitarra. Las balas ya no la paran. Pelea, y cada tanto canta: la canción atrae a todos hacia ella para cargarlos.
               El que toca la guitarra (mantener E) no se deja arrastrar, y si alcanza a tocarle encima, la corta y se le cae la gente. Sin ritmo que llevar. A la tercera no le queda nadie, y ahí va el último golpe
   Reglas comunes en caceria.js y caceria-final.js; lo que se ve, en caceria-horapunta-vista.js. Corre igual jugando solo y en el servidor. Script clásico: va después de caceria-final.js. */
"use strict";
CAZ_.jefes.horapunta={
  nombre:"Cacería de La Hora Punta",restos:"Lo que cargaba La Hora Punta",id:"caceria-horapunta",ella:true,
  pide:"La que sujetaba la entrada del metro sigue dando vueltas por la avenida, herida, con toda esa gente encima. Donde pasa quedan zapatos y boletos.",
  donde:"por la avenida, alrededor de la plaza",rompe:"las tres luces del pecho, cuando lo abre",sigue:"Sigan la fila de zapatos hasta donde se esconde.",final:"Su canción arrastra a la gente. Tóquenle la guitarra encima, en la entrada del metro, para cortársela.",
  suelta:{comun:["pieza",2],rara:["radiomil",1]},
  huellas:[[[-70,-4],[-20,6],[12,-90],[130,2],[60,20],[110,20],[-55,-6],[12,-108]],[[-10,-5],[60,1],[75,20],[-5,-35],[-24,-2],[14,-72]],[[28,-12],[36,2],[22,4],[40,-14],[34,-10],[24,-9]]],
  sale:[[24,-10],[36,-12],[34,0],[-10,-4],[50,3]],
  sitio:{x:39,z:-26.4,a:-1.571}, // la entrada del metro: ella queda de espaldas a la boca
  guaridas:[
    {x:-42,z:-1,camino:[[30,-11],[18,-11],[6,-11],[-6,-11],[-18,-11],[-30,-11]]},
    {x:94,z:2,camino:[[30,-11],[42,-11],[53,-6],[65,-4],[77,-2]]},
    {x:12,z:-58,camino:[[30,-11],[21,-19],[17,-30],[20,-42],[19,-54]]}
  ]
};
if(CAZ_.chico)Object.assign(CAZ_.jefes.horapunta,CAZ_.chico,{sale:CAZ_.chico.huellas.flat(),sitio:undefined});
// pelea: s entre una canción y otra · canta: s que dura · toca: s de guitarra para cortarla, uno solo · tira: m a los que arrastra y m/s · boca: m a los que carga con uno al terminar · suelta: m que se aleja de la entrada
// frases y notas, para que suene (caceria-horapunta-vista.js): cuándo va cada nota, en s, y Hz de la canción de la Vivi
CFN.horapunta={frente:3.4,r:2.6,pelea:7,canta:8,toca:3,veces:3,tira:[26,5.2],boca:5,dano:26,mira:1.8,quieto:14,suelta:20,
  frases:[[0,0.42,0.84,1.26],[0,0.42,0.84,1.68],[0,0.84,1.26,1.68]],
  notas:[[392,440,494,587],[494,440,392,330],[392,494,587,659]]};
CFN_PONE.horapunta=pesPoner;PES_ACC.push("canta","sola"); // al final: en red viajan por su número
// en su final pelea en la entrada del metro, dentro de la plaza: mientras dure, ahí nadie está a salvo
const cfhAhi=()=>{const p=cazDe();return!!p&&p.fase===CAZ_F.final&&p.quien==="horapunta"&&!!p.ci;};
// la canción: arrastra a todos hacia ella, menos al que está con la guitarra. Si la termina, al que quede al lado se lo carga
const cfhToca=j=>{const c=cazDe()?.ci,L=c&&c.at;return!!L&&L.has(enRed?0:j.id);};
ZA.canto=(e,o)=>ZA._.add({owner:e,step(dt){
  if(!enemies.includes(e)||this.t>0.5&&e.pes.acc!=="canta")return false;
  for(const j of players){const s=j.st,d=Math.hypot(s.x-e.x,s.z-e.z);if(d>o.r||d<2.6||s.dashT>0||s.agT>0||!ahoSirve(j)||cfhToca(j))continue;const v=o.v*Math.min(1,this.t/1.2)*dt,x=s.x+(e.x-s.x)/d*v,z=s.z+(e.z-s.z)/d*v;if(!pointInBox(x,s.y+0.9,z,0.35)){s.x=x;s.z=z;}}
  if(this.t<o.dura)return true;
  for(const j of players){const s=j.st,d=Math.hypot(s.x-e.x,s.z-e.z)||1;if(d<o.boca&&ahoSirve(j)&&ZA._.hit(o.dmg,j,e.x,e.z)&&s.hp>0){s.vx+=(s.x-e.x)/d*13;s.vz+=(s.z-e.z)/d*13;s.vy=Math.max(s.vy,7);}}
  return false;
}});

const cazHorSuelta=(e,todos)=>{for(const j of [...e.pes.sube?.keys()||[]])horSuelta(e,e.pes,j,7);if(todos)for(const o of enemies.slice())if(o.owner===e)removeEnemy(o);};
CAZ_JEFE.horapunta={
  abre:m=>cazTorre(m)&&(!TUNEL.on||m.conductor.bo===CON_B.pasa),get antes(){return TUNEL.on?"Primero, enfrentarla en «Último turno».":CAZ_TORRE;},deja:25,
  echa(e){if(e.pes.acc!=="hunde"){cazHorSuelta(e);pesPoner(e,"hunde");}},
  sale(){const C=PES_T.horapunta,q=cazSitioSale(CAZ_.jefes.horapunta.sale,{r:C.r,h:C.h,pisa:0.5},14);return q&&this.nace({x:q[0],z:q[1]});},
  nace(G){const e=spawnZombieAt("horapunta",G.x,G.z,{lvl:Math.max(5,...players.map(j=>j.prog.lvl)),forzar:true});if(e){e.home={x:G.x,z:G.z};e.leash=CAZ_.lado;e.prov=1e9;}return e;},
  guarda:e=>({x:[0,e.pes.x[1]&39]}), // las luces que le quedan, y la furia
  guarida(e,pie){const j=pie[0];if(j)e.g.rotation.y=-Math.atan2(j.st.z-e.z,j.st.x-e.x)-Math.PI/2;},
  espera(){(redMundo?redMundo.hor||(redMundo.hor={}):HOR_SOLO).ya=true;},
  corre(e){const a=e.pes;if(!a.va){a.va=true;cazHorSuelta(e,true);pesPoner(e,"hunde");}pesQuieta(e,0);if(a.t>=PES_T.horapunta.hunde)cazHuyo(e);return 0;}
};

// dónde vuelve a salir: a unos 13 m del que esté más cerca, donde quepa y lo vea
function cazHorCerca(e){
  const j=players.filter(ahoSirve).sort((p,q)=>Math.hypot(p.st.x-e.x,p.st.z-e.z)-Math.hypot(q.st.x-e.x,q.st.z-e.z))[0];if(!j)return null;
  const s=j.st,y=groundYAt(s.x,s.z);
  for(const r of [13,16,10])for(let i=0;i<12;i++){const g=(e.id||0)+i*2.4,x=s.x+Math.cos(g)*r,z=s.z+Math.sin(g)*r;if(!ariTopa({r:PES_T.horapunta.r+0.8,h:8,pisa:0.5},x,z)&&Math.abs(groundYAt(x,z)-y)<0.4&&!tapado(s.x,s.y+1,s.z,x,y+3,z))return[x,z];}
  return null;
}

/* ---- su cuerpo, en la cacería ---- */
{const piensa=JEFX.horapunta.piensa,S=PES_ES.horapunta,golpe=S.golpe,muere=S.muere,noche=JEFX.horapunta.noche;
  JEFX.horapunta.piensa=(e,dt)=>{
    const a=e.pes;
    if(a.caza&&!a.huye){ // si algo la traba y no alcanza a nadie, se hunde y sale más cerca
      if(!a.muda){
        const x=e.x,z=e.z;piensa(e,dt);if(!enemies.includes(e)||a.huye)return;
        a.quT=a.acc==="anda"&&!a.sube.size&&Math.hypot(e.x-x,e.z-z)<0.02&&distJugadores(e.x,e.z)>9&&distJugadores(e.x,e.z)<CAZ_.participa?(a.quT||0)+dt:0;
        if(a.quT>2.5){a.quT=0;a.muda=true;cazHorSuelta(e);pesPoner(e,"hunde");}
        return;
      }
      a.t+=dt;e.flash-=dt;pesQuieta(e,dt);if(a.t>=PES_T.horapunta.hunde-0.1){a.muda=false;const q=cazHorCerca(e);if(q){e.x=q[0];e.z=q[1];e.y=groundYAt(...q);}pesPoner(e,"sale");}
      e.g.position.set(e.x,e.y+(e.air||0),e.z);zAnimate(e,dt,0);if(!SIN_DIBUJO)dibujarEnemigo(e);return;
    }
    if(!a.huye)return piensa(e,dt);
    const mv=cazCorre(e,dt);if(!enemies.includes(e))return;if(mv===false)return piensa(e,dt);
    a.t+=dt;e.flash-=dt;e.prov=10;e.stun=0;e.kx=e.kz=0;
    e.g.position.set(e.x,e.y+(e.air||0),e.z);zAnimate(e,dt,mv);if(!SIN_DIBUJO)dibujarEnemigo(e);
  };
  S.golpe=(e,a,dmg,z,j,C)=>{if(a.huye)return a.fin?cfinGolpe(e):0;const l=horLuces(a),q=golpe(e,a,dmg,z,j,C);if(a.turno||q<=0)return q;if(l&&!horLuces(a))cazRompe(e);return cazTope(e,q);};
  S.muere=(e,a,j)=>{muere(e,a,j);cazMuere(e);};
  JEFX.horapunta.noche=dt=>{if(!cazTiene("horapunta"))noche(dt);}; // la que cazan no se va por la hora, y ya caída no vuelve
}

/* ---- su final ---- */
CFIN.horapunta={ // k: 0 se hunde y sale en la entrada del metro · 1 pelea · 2 canta · 3 se la cortaron · 4 sola
  punto:si=>[si.x,si.z],fin:4,
  paso(e,ci,p,dt,C){
    const a=e.pes,H=PES_T.horapunta,pone=(k,acc)=>{cfinPasa(ci,k);ci.at.clear();ci.av=0;pesPoner(e,acc);};
    if(ci.k===0){
      if(!a.baja0){a.baja0=true;cazHorSuelta(e,true);pesPoner(e,"hunde");}
      else if(a.acc==="hunde"&&a.t>=H.hunde){[e.x,e.z]=cfinPunto(p.si,C.frente);e.y=groundYAt(e.x,e.z);e.home={x:e.x,z:e.z};e.leash=C.suelta;e.ret=false;e.g.rotation.y=-(p.si.a+Math.PI)-Math.PI/2;a.x=[0,32];pesPoner(e,"sale");cfinDice(p,"boca");}
      else if(a.acc==="sale"&&a.t>=H.sale)pone(1,"anda");
      return pesQuieta(e,dt);
    }
    if(ci.k===1){
      ci.at.clear();const j=players.filter(ahoSirve).sort((p,q)=>Math.hypot(p.st.x-e.x,p.st.z-e.z)-Math.hypot(q.st.x-e.x,q.st.z-e.z))[0];
      if(j){e.prov=1e9;e.lastX=j.st.x;e.lastZ=j.st.z;} // aunque no lo vea, sabe que está
      if(!ci.solo&&(ci.t<C.pelea||a.acc!=="anda"))return false;if(ci.solo)return pesQuieta(e,dt);
      cazHorSuelta(e);pone(2,"canta");ZA.canto(e,{r:C.tira[0],v:C.tira[1],dura:C.canta,boca:C.boca,dmg:Math.round(ariDano(e,C.dano))});cfinDice(p,"canta",{n:ci.n});return pesQuieta(e,dt);
    }
    if(ci.k===2){
      if(ci.at.size)ci.av=Math.min(1,ci.av+dt*ci.at.size**0.6/C.toca);
      if(ci.av>=1){const n=++ci.n,fin=n>=C.veces;pone(fin?4:3,fin?"sola":"resaca");if(fin)cazHorSuelta(e,true);else horBaja(e,H);cfinDice(p,"corta",{n});}
      else if(ci.t>=C.canta+0.2){cfinDice(p,"termina");pone(1,"anda");}
    }else if(ci.k===3){if(ci.t>=horResaca(e))pone(1,"anda");}
    else if(cfinQuieto(ci,p,dt,C)){ci.n=C.veces-1;cfinDice(p,"otra");pone(1,"anda");}
    return pesQuieta(e,dt);
  },
  usa:(ci,p,j,que)=>ci.k===2&&que==="toma"?cfinToma(ci,j):null
};
cazAtajos("horapunta");

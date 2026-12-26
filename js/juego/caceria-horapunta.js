/* Metrorunners · js/juego/caceria-horapunta.js — la cacería de La Hora Punta, la última de las cinco, y su final. Se abre después de enfrentarla en «Último turno».
     rastro    lo que se les cae a los que carga: zapatos, boletos, mochilas en fila. Escapa hundiéndose en el pavimento, y a su guarida la sigue esa misma fila
     guarida   sale en su última fase, con las luces que le quedaban
     final     sin fuerzas, se hunde y vuelve a salir en la entrada del metro, donde está su guitarra. Tararea una frase; hay que tocársela de vuelta con el mismo ritmo.
               Son cuatro frases, las de su canción. Con cada una se baja gente y se le prende una luz. Al final suena entera, y ahí cae
   El ritmo se mide con el reloj del que toca (dato: s desde su primera nota), así la red no lo desafina. Si nadie le achunta, la vara se ablanda.
   Reglas comunes en caceria.js y caceria-final.js; lo que se ve, en caceria-horapunta-vista.js. Corre igual jugando solo y en el servidor. Script clásico: va después de caceria-final.js. */
"use strict";
CAZ_.jefes.horapunta={
  nombre:"Cacería de La Hora Punta",restos:"Lo que cargaba La Hora Punta",id:"caceria-horapunta",ella:true,
  pide:"La que sujetaba la entrada del metro sigue dando vueltas por la avenida, herida, con toda esa gente encima. Donde pasa quedan zapatos y boletos.",
  donde:"por la avenida, alrededor de la plaza",rompe:"las tres luces del pecho, cuando lo abre",sigue:"Sigan la fila de zapatos hasta donde se esconde.",final:"Tóquenle de vuelta cada frase en la guitarra, con el mismo ritmo.",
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
// frases: cuándo va cada nota, en s desde la primera · nota: Hz, la canción de la Vivi · silba: s antes de cantar · oye: s que espera la respuesta · cerca: cuánto se puede errar, y después de tres fallas
CFN.horapunta={vel:3,frente:3.4,r:2.6,antes:1,oye:7,cerca:0.26,facil:0.5,suena:12,
  frases:[[0,0.42,0.84,1.26],[0,0.42,0.84,1.68],[0,0.84,1.26,1.68],[0,0.42,0.84,1.26,2.1]],
  notas:[[392,440,494,587],[494,440,392,330],[392,494,587,659],[587,494,440,392,392]]};
CFN_PONE.horapunta=pesPoner;PES_ACC.push("canta","suena"); // al final: en red viajan por su número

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
    a.t+=dt;e.flash-=dt;e.prov=10;e.stun=0;e.kx=e.kz=0;const mv=cazCorre(e,dt);if(!enemies.includes(e))return;
    e.g.position.set(e.x,e.y+(e.air||0),e.z);zAnimate(e,dt,mv);if(!SIN_DIBUJO)dibujarEnemigo(e);
  };
  S.golpe=(e,a,dmg,z,j,C)=>{if(a.huye)return 0;const l=horLuces(a),q=golpe(e,a,dmg,z,j,C);if(a.turno||q<=0)return q;if(l&&!horLuces(a))cazRompe(e);return cazTope(e,q);};
  S.muere=(e,a,j)=>{muere(e,a,j);cazMuere(e);};
  JEFX.horapunta.noche=dt=>{if(!cazTiene("horapunta"))noche(dt);}; // la que cazan no se va por la hora, y ya caída no vuelve
}

/* ---- su final ---- */
const cfhFrase=(ci,C)=>{const f=C.frases[Math.min(ci.n,C.frases.length-1)],canta=C.antes+f.at(-1)+0.5,cada=canta+C.oye;return{f,canta,cada,u:ci.t%cada};}; // u: por dónde va; desde canta, espera la respuesta
CFIN.horapunta={
  punto:si=>[si.x,si.z],
  paso(e,ci,p,dt,C){
    const a=e.pes,H=PES_T.horapunta;
    if(ci.k===0){ // se hunde ahí y sale en la entrada del metro
      if(!a.baja0){a.baja0=true;cazHorSuelta(e,true);pesPoner(e,"hunde");}
      else if(a.acc==="hunde"&&a.t>=H.hunde){[e.x,e.z]=cfinPunto(p.si,C.frente);e.y=groundYAt(e.x,e.z);e.home={x:e.x,z:e.z};e.g.rotation.y=-(p.si.a+Math.PI)-Math.PI/2;a.x=[0,0];pesPoner(e,"sale");cfinDice(p,"boca");}
      else if(a.acc==="sale"&&a.t>=H.sale){cfinPasa(ci,1);pesPoner(e,"canta");}
      return pesQuieta(e,dt);
    }
    cfinMira(e,p.si,dt);
    if(ci.k===1){const {canta,cada,u}=cfhFrase(ci,C),v=u-dt;if(u>=C.antes&&v<C.antes)cfinDice(p,"canta",{n:ci.n});if(u>=canta&&v<canta)cfinDice(p,"oye",{n:ci.n});if(ci.t>=cada)ci.t-=cada;}
    else if(ci.t>=C.suena)cfinCae(e,p);
    return pesQuieta(e,dt);
  },
  usa(ci,p,j,que,C,dato){
    if(ci.k!==1||que!=="toca")return null;
    const {f,canta,u}=cfhFrase(ci,C);if(u<canta-0.35)return{t:"fin",que:"calla",j};
    const T=ci.to||(ci.to=new Map());let L=T.get(j.id);
    if(!L||!(dato>0))T.set(j.id,L=[]);
    const i=L.length,t=i?dato:0;if(i&&(!(t<9)||Math.abs(t-f[i])>(ci.mal>=3?C.facil:C.cerca))){T.delete(j.id);ci.mal=(ci.mal||0)+1;return{t:"fin",que:"desafina",j,n:ci.n};}
    L.push(t);ci.at.set(j.id,1);if(ci.t%cfhFrase(ci,C).cada>canta+C.oye-3)ci.t-=2; // no se corta a la mitad
    if(L.length<f.length)return{t:"fin",que:"nota",j,n:ci.n,i};
    ci.n++;ci.t=0;T.clear();const e=p.e;if(e)e.pes.x=[0,(1<<Math.min(3,ci.n))-1];
    if(ci.n>=C.frases.length){cfinPasa(ci,2);if(e)pesPoner(e,"suena");}
    return{t:"fin",que:ci.k===2?"cancion":"frase",j,n:ci.n,i};
  }
};
cazAtajos("horapunta");

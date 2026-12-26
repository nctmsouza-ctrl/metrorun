/* Metrorunners · js/juego/pesadillas-abrazo.js — reglas de El Abrazo. Se fueron sin despedirse y se quedó con el abrazo puesto: anda abrazado a sí mismo, con las manos trabadas en su propia espalda.
   Con los brazos cruzados casi no le entra nada, ni por delante ni por detrás. Para pegar tiene que abrirlos, y ahí queda la luz del pecho a la vista. Nada va pintado en el piso (pesadillas-abrazo-vista.js):
     abre      abre los brazos y se echa encima (agarra). Al que pilla lo aprieta: se suelta forcejeando (saltar o deslizarse), o si alguien más le pega. Si no pilla a nadie queda con los brazos colgando (expuesto)
     aplaude   lleva las manos a los muros y las junta adelante. Pega donde se encuentran: hay que salir de ahí, para atrás o metiéndose contra su pecho. Repite, y si te metiste, abraza
     ocupa     abre los brazos de muro a muro y avanza. No se le puede sacar el cuerpo: se pasa por debajo, deslizándose, o se lo corta disparándole a la luz
     dolida    si le castigan mucho los brazos cruzados, o la luz mientras avanza, se le caen y queda abierto
   x[0]: a quién tiene apretado (número de jugador + 1) · x[1]: cuántas palmadas lleva. Corre igual jugando solo y en el servidor. Script clásico: va después de pesadillas-cortina.js. */
"use strict";
PES_T.abrazo={grande:true,vida:10.5,vel:2.9,anda:0.75,giro:2.5,r:0.7,h:2.35,blanco:0.85,xp:6,kb:0.03,debil:2.5,ver:24,pausa:[0.35,0.95],
  caja:[0.76,0.5,0,2.3,0],
  guarda:0.2,cara:0.75,aguanta:0.1,quiebra:0.055, // cuánto entra con los brazos cruzados · y en la cara · parte de su vida que aguantan los brazos · y la luz mientras avanza
  abre:1.15,agarra:0.36,salta:7.4,llega:1.75,ancho:1.25,choca:1,         // s de aviso · s y m/s con que se echa encima · m que alcanza
  aprieta:3.4,muerde:1,pica:0.6,forcejeo:5,ayuda:0.035,               // s que lo tiene · daño de cada apretón, y cada cuántos s · tirones para soltarse · parte de su vida que hay que pegarle para que lo suelte
  aplaude:1.1,otra:0.78,cerca:0.95,lejos:3,palma:1.75,bota:10,cadena:3, // pega entre "cerca" y "lejos" (m)
  ocupa:0.95,avanza:3.3,rapido:4.1,
  expuesto:1.9,recupera:0.55,dolida:2.8,espera:1.7,acoge:5.5,descansa:14};
PES_PLAN.abrazo=[["abre",0,2.3,3.2],["aplaude",1,3.3,3.2],["ocupa",2.8,10,3.6,pesLibreA]];
PES.corta.push("aplaude","ocupa","abre");
PES_ACC.push("agarra","aprieta","aplaude","ocupa","avanza","acoge"); // al final: en red viajan por su número
for(const k of["aprieta","agarra","acoge"])PES_CALMA.add(k);
const ABR_ABIERTO=new Set(["agarra","avanza","expuesto","dolida","acoge"]),ABR_SE_ABRE=new Set(["abre","aplaude","ocupa"]);
// ¿tiene los brazos abiertos, con la luz a la vista?
const abrAbierto=a=>ABR_ABIERTO.has(a.acc)||ABR_SE_ABRE.has(a.acc)&&a.t>(a.dura||PES_T.abrazo[a.acc])*0.4;
function abrMide(e,C){e.h=e.pes.acc==="dolida"&&e.pes.t>0.3?1.95:C.h;}
// alguien quieto, de espaldas a ella y sin disparar
function abrLeDaLaEspalda(e,j){
  const s=j.st;if(j.npc||Math.hypot(s.vx||0,s.vz||0)>0.4)return false;const dx=e.x-s.x,dz=e.z-s.z,d=Math.hypot(dx,dz)||1;if(d>7||Math.abs(s.y-e.y)>1.5||(-Math.sin(s.face||0)*dx-Math.cos(s.face||0)*dz)/d>-0.8)return false;
  return!NOISES.some(n=>n.type==="shot"&&Math.hypot(n.x-s.x,n.z-s.z)<4)&&!tapado(s.x,s.y+1.4,s.z,e.x,e.y+1.5,e.z);
}
function abrSuelta(e,a,acc){const q=a.preso;a.preso=null;a.x=[0,a.x[1]];a.forc=a.dol=0;if(q&&!q.npc){q.st.agT=0;q.st.zafa=false;q.st.invuln=Math.max(q.st.invuln||0,0.7);}pesPoner(e,acc);return q;}
PES_ES.abrazo={
  nace(e,a){a.x=[0,0];a.dol=a.forc=a.des=a.vT=0;a.ve=new Map();a.preso=null;},
  paso(e,C,a,dt){
    abrMide(e,C);a.dol=Math.max(0,a.dol-e.max*0.012*dt);a.des-=dt;
    if((a.vT-=dt)<=0){a.vT=0.2;let q=null;for(const j of players){const v=pesSirve(j)&&abrLeDaLaEspalda(e,j)?(a.ve.get(j)||0)+0.2:0;a.ve.set(j,v);if(v>=C.espera)q=j;}
      if(q&&a.des<=0&&(a.acc==="anda"||a.acc==="recupera")&&!(e.stun>0)){a.des=C.descansa;a.de=q;pesPoner(e,"acoge");}}
    if(a.acc!=="agarra"&&a.acc!=="aprieta"&&a.acc!=="avanza")pesEstorba(e,{caja:C.caja,h:e.h});
  },
  ataca(e,a,j,d,C){const r=pesEscoge(e,a,j,d,C);if(r)a.x=[0,1];return r;},
  golpe(e,a,dmg,z,j,C){
    if(a.acc==="aprieta"){if(j!==a.preso&&(a.dol+=dmg)>e.max*C.ayuda)abrSuelta(e,a,"dolida");return z===1?dmg*C.debil:dmg;}
    if(abrAbierto(a)){if(z!==1)return dmg;dmg*=C.debil;if((a.acc==="avanza"||a.acc==="ocupa")&&(a.dol+=dmg)>e.max*C.quiebra){a.dol=0;pesPoner(e,"dolida");}return dmg;}
    if((a.dol+=dmg)>e.max*C.aguanta){a.dol=0;pesPoner(e,"dolida");}
    return dmg*(z===2?C.cara:C.guarda);
  },
  muere(e,a){if(a.preso)abrSuelta(e,a,"recupera");},zona:true
};
// el primero que queda entre los brazos; el que va deslizándose pasa por debajo
const abrPilla=(e,g,C)=>pesAlFrente(e,g,C.llega,C.ancho).filter(j=>!tabBajo(j.st)&&(j.npc||!habLibre(j)&&j.st.y-e.y<1.5)).sort((p,q)=>pesD(p.st,e)-pesD(q.st,e))[0];
PES_HACE.abrazo={
  abre(e,a,dt,C){
    const T=a.dura||C.abre,j=e.obj,g=CP_FRENTE(e);if(j&&a.t<T*0.85)a.dir=pesHacia(e,j.st);ariEncara(e,a.dir??g,2.8,dt);
    const v=j&&a.t<T*0.8&&pesD(j.st,e)>1.5?1.1:0;pesMueve(e,Math.cos(g)*v,Math.sin(g)*v,dt);if(a.t>=T){a.dir=CP_FRENTE(e);a.dura=null;pesPoner(e,"agarra");}return v;
  },
  agarra(e,a,dt,C){
    const V=a.t<C.agarra*0.7?C.salta:0,k=V&&!pesAlFrente(e,a.dir,C.choca,0.6).length?pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt):pesQuieta(e,dt);
    if(a.t<C.agarra*0.55)return V*k;
    const q=!a.ya&&abrPilla(e,a.dir,C);
    if(q&&pesPega(e,q,C.muerde)){if(q.npc){pesPega(e,q,C.palma,5,2);pesPoner(e,"recupera");}else{a.preso=q;a.forc=a.dol=0;a.pica=C.pica;q.st.zafa=false;a.x=[(q.id??0)+1,a.x[1]];pesPoner(e,"aprieta");}return 0;}
    if(a.t>=C.agarra)pesPoner(e,"expuesto");return V*k;
  },
  aprieta(e,a,dt,C){
    const q=a.preso;pesQuieta(e,dt);if(!q||!players.includes(q)||!pesSirve(q)||habLibre(q)){abrSuelta(e,a,"recupera");return 0;}
    const s=q.st,g=CP_FRENTE(e),x=e.x+Math.cos(g)*C.choca*0.62,z=e.z+Math.sin(g)*C.choca*0.62,k=1-Math.exp(-dt*14);if(!pointInBox(x,s.y+0.9,z,0.25)){s.x+=(x-s.x)*k;s.z+=(z-s.z)*k;}s.y+=(e.y+0.12-s.y)*k;s.vx=s.vy=s.vz=0;s.agT=0.12;
    if(s.zafa){s.zafa=false;a.forc+=(q.vocacion||q.prog?.voc)==="atleta"?3:1;}
    if((a.pica-=dt)<=0){a.pica=C.pica;pesAbre(s);muerde(pesDano(e,C.muerde),q,"golpe");s.shake=Math.max(s.shake||0,0.45);if(a.preso!==q)return 0;}
    if(a.forc>=C.forcejeo)abrSuelta(e,a,"expuesto");
    else if(a.t>=C.aprieta){abrSuelta(e,a,"recupera");s.invuln=0;s.vx=Math.cos(g)*8;s.vz=Math.sin(g)*8;s.vy=3;s.invuln=0.7;}
    return 0;
  },
  aplaude(e,a,dt,C){
    const T=a.dura||C.aplaude,j=e.obj,g=CP_FRENTE(e);if(j&&a.t<T*0.7)a.dir=pesHacia(e,j.st);
    if(a.t<T){ariEncara(e,a.dir??g,2.6,dt);const v=j&&a.t>T*0.3&&pesD(j.st,e)>2?1.7:0;pesMueve(e,Math.cos(g)*v,Math.sin(g)*v,dt);return v;}
    pesQuieta(e,dt);
    if(!a.ya){a.ya=1;for(const q of pesAlFrente(e,g,C.lejos,1.15))if(pesRel(e,q.st.x,q.st.z)[0]>C.cerca&&!tabBajo(q.st))pesPega(e,q,C.palma,C.bota,3);}
    if(a.t<T+0.3)return 0;
    const d=j&&pesSirve(j)?pesD(j.st,e):99;
    if(a.x[1]<C.cadena&&d<C.lejos+1.1){const n=d<1.35?"abre":"aplaude";a.x=[0,a.x[1]+1];a.dura=n==="abre"?0.8:C.otra+simRR(0,0.2);pesPoner(e,n);}else pesPoner(e,a.x[1]>1?"expuesto":"recupera");
    return 0;
  },
  ocupa(e,a,dt,C){
    const T=a.dura||C.ocupa,j=e.obj;if(j&&a.t<T*0.9)a.dir=tabRecto(pesHacia(e,j.st));pesQuieta(e,dt,a.dir,3);if(a.t>=T){a.dir=CP_FRENTE(e);a.dura=null;pesPoner(e,"avanza");}return 0;
  },
  avanza(e,a,dt,C){
    const j=e.obj;if(j&&pesSirve(j)&&pesRel(e,j.st.x,j.st.z)[0]>0.8)a.dir+=clamp(giroCorto(tabRecto(pesHacia(e,j.st))-a.dir),-0.7*dt,0.7*dt);
    const V=Math.min(C.rapido,0.8+a.t*4.2),k=pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt);ariEncara(e,a.dir,3,dt);
    if(abrPilla(e,a.dir,{llega:1.2,ancho:C.ancho})){pesPoner(e,"agarra");return V*k;}
    const f=j?pesRel(e,j.st.x,j.st.z)[0]:0;if(a.t>=C.avanza||a.t>0.3&&k<0.3||j&&f<-0.8)pesPoner(e,"recupera");return V*k;
  },
  expuesto(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.expuesto)pesPoner(e,"recupera");return 0;},
  dolida(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.dolida)pesPoner(e,"recupera");return 0;},
  recupera(e,a,dt,C){pesQuieta(e,dt,e.obj?pesHacia(e,e.obj.st):null,2);if(a.t>=C.recupera)pesListo(e);return 0;},
  acoge(e,a,dt,C){const j=a.de;pesQuieta(e,dt,j&&pesHacia(e,j.st),1.5);if(a.t>=C.acoge||a.t>1.2&&!(a.ve.get(j)>0))pesPoner(e,"recupera");return 0;}
};
pesEnchufa("abrazo");

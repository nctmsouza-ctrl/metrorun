/* Metrorunners · js/juego/pesadillas-citypoint.js — el escuadrón de City Point: cuatro Pesadillas hechas para pasillos de 2,4 m y puertas de una hoja (cuerpo y sonido, en pesadillas-citypoint-vista.js).
     ovillo    se encierra en su caparazón y rueda por el pasillo; rebota en los muros. Cerrado casi no le entran las balas; al terminar se abre mareado, con la cara y el pecho a la vista
     pliegue   una persona doblada como papel: se arrastra plegada, se despliega al llegar y golpea con brazos de regla, o se estira hasta el cielo raso y cae como una página
     tabique   tapa el pasillo entero. De frente casi no le duele; cuando se deja caer queda botado, con la luz de la espalda a la vista: por encima se pasa
     recado    caras que se deslizan por el piso. Solas no matan: a quien tocan lo delatan, y las demás van para allá
   Corre igual jugando solo y en el servidor. Script clásico: va después de pesadillas-grandes.js (usa su caja girada). */
"use strict";
// caja: [medio ancho, medio largo, abajo, arriba, cuánto va adelante del centro] (m)
Object.assign(PES_T,{
  ovillo:{vida:5,vel:2.5,anda:0.9,giro:3,r:0.6,h:1.25,blanco:0.6,xp:4,kb:0.12,debil:2.5,ver:26,pausa:[1.2,2.2],
    enrolla:1.05,rueda:3,ruedaVel:9.5,rebotes:3,dano:1.9,duro:0.15,aturdido:2.3,manazo:0.9,llega:2.1,golpea:1.5},
  pliegue:{vida:2.3,vel:4.4,anda:1.3,giro:5,r:0.4,h:0.62,blanco:0.45,xp:2.6,kb:0.5,debil:2.2,ver:26,pausa:[1.1,2],ronda:4.6,
    asoma:1.15,regla:0.42,reglas:2,alcanza:2.3,golpea:1.2,expuesto:1.1,pliega:0.55,duro:0.4,estira:1.3,pagina:0.3,hoja:3.5,aplasta:2,plano:1.2},
  tabique:{grande:true,vida:13,vel:1.5,anda:0.5,giro:1.15,r:1,h:2.25,blanco:1.1,caja:[1.06,0.34,0,2.2,0],xp:6,kb:0.02,debil:2.6,ver:24,pausa:[1.1,1.9],frente:0.25,
    empellon:0.95,llega:1.9,golpea:1.2,embiste:1.1,arrasa:2.1,arrasaVel:4.4,arrolla:1,tumba:1.5,caida:2.5,aplasta:2.6,tumbado:2.7,levanta:1.2},
  recado:{vida:0.32,vel:6,anda:1.6,giro:9,r:0.24,h:0.24,blanco:0.3,xp:0.35,kb:1.2,debil:1,ver:20,pausa:[0.8,2],manada:[3,4],
    susurra:1,roza:0.5,rozaVel:8.5,dano:0.3,lento:1.3,delata:34,huye:1.5}
});
Object.assign(PES.tope,{ovillo:1,pliegue:2,tabique:1,recado:1});Object.assign(PES.prueba,{ovillo:1,pliegue:2,tabique:1,recado:1});
PES.angosto.cuales.push("ovillo","pliegue");PES.corta.push("enrolla","manazo","asoma","estira","empellon","embiste","susurra");
PES_ACC.push("manazo","enrolla","rueda","asoma","regla","expuesto","pliega","estira","pagina","empellon","embiste","arrasa","tumba","tumbado","levanta","susurra","roza");
for(const k of ["expuesto","pliega","tumbado","levanta"])PES_CALMA.add(k);

const CP_FRENTE=e=>-e.g.rotation.y-Math.PI/2; // hacia dónde mira
const CP_DE_PIE=new Set(["regla","expuesto"]);
// el Pliegue, ¿está desplegado?
const pliArriba=a=>CP_DE_PIE.has(a.acc)||a.acc==="asoma"&&a.t>0.5||a.acc==="estira"&&a.t>0.45;
// alto y ancho que reciben los tiros según cómo está; lo calculan el servidor y cada pantalla, cada uno por su cuenta
function cpMide(e){
  const a=e.pes,C=PES_T[a.k];
  if(a.k==="ovillo"){const c=a.x[0];e.h=c?0.92:C.h;e.blanco=c?0.47:C.blanco;}
  else if(a.k==="pliegue"){
    const s=pliArriba(a),p=a.acc==="pagina"&&a.t>C.pagina;e.h=s?(a.acc==="estira"?2.9:2.1):C.h;
    if(p){const l=(a.x[1]||20)/20;e.caja=e.cajaP||(e.cajaP=[0.4,1,0,0.45,1]);e.caja[1]=l;e.caja[4]=l-0.2;}else e.caja=null;
  }else if(a.k==="tabique"){
    const b=a.acc==="tumbado"||a.acc==="tumba"&&a.t>C.tumba||a.acc==="levanta"&&a.t<C.levanta*0.4;e.h=b?0.85:C.h;e.caja=b?CP_BOTADO:C.caja;
  }
}
const CP_BOTADO=[1.06,1.15,0,0.82,1.05];
// largo libre hacia ang, hasta max m
function cpLibre(e,ang,max){let l=0.6;for(let d=0.6;d<=max;d+=0.2){if([0.55,1.3].some(y=>pointInBox(e.x+Math.cos(ang)*d,e.y+y,e.z+Math.sin(ang)*d,0.12)))break;l=d;}return Math.max(0.8,l-0.15);}

/* ================= El Ovillo ================= */
Object.assign(PES_PLAN,{
  ovillo:[["manazo",0,2,3],["enrolla",2.6,18,3,pesLibreA]],
  pliegue:[["asoma",0,2.9,3],["estira",1.4,3.6,2.2]],
  tabique:[["empellon",0,2.1,2.4],["tumba",0.8,2.9,2.6],["embiste",3,9,3,pesLibreA]],
  recado:[["susurra",0,3.6,3,pesLibreA]]
});
PES_ES.ovillo={
  nace(e,a){a.x=[0,0];},ataca:pesEscoge,
  paso(e,C,a){const c=a.ancho||a.acc==="rueda"?1:0;if(a.x[0]!==c)a.x=[c,a.x[1]];cpMide(e);}, // por una puerta angosta solo pasa cerrado
  golpe:(e,a,dmg,z,j,C)=>a.x[0]?dmg*C.duro:z?dmg*C.debil:dmg,zona:true
};
PES_HACE.ovillo={
  manazo(e,a,dt,C){
    if(e.obj&&a.t<C.manazo*0.75)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.dir,3.4);
    if(a.t>=pesDura(a,C,"manazo")&&!a.ya){a.ya=1;for(const j of pesAlFrente(e,CP_FRENTE(e),C.llega,1.05))pesPega(e,j,C.golpea,7,3);}
    if(a.t>=pesDura(a,C,"manazo")+0.6)pesListo(e);return 0;
  },
  enrolla(e,a,dt,C){
    if(e.obj&&a.t<C.enrolla*0.8)a.dir=ariAdelanta(e,e.obj.st,0.2);pesQuieta(e,dt,a.dir,5);
    if(a.t>=pesDura(a,C,"enrolla")){pesPoner(e,"rueda");a.ya=new Set();a.reb=0;}return 0;
  },
  rueda(e,a,dt,C){
    const V=Math.min(C.ruedaVel,3+a.t*16),c=Math.cos(a.dir),s=Math.sin(a.dir),x=e.x,z=e.z;pesMueve(e,c*V,s*V,dt);ariEncara(e,a.dir,14,dt);
    for(const j of pesBlancos(e.x,e.z,1.05))if(!a.ya.has(j)&&Math.abs(j.st.y-e.y)<1&&pesPega(e,j,C.dano,11,5))a.ya.add(j);
    const tx=Math.abs(c)>0.15&&Math.abs(e.x-x)<Math.abs(c)*V*dt*0.3,tz=Math.abs(s)>0.15&&Math.abs(e.z-z)<Math.abs(s)*V*dt*0.3; // qué lado chocó
    if(a.t>0.12&&(tx||tz)){
      let g=Math.atan2(tz?-s:s,tx?-c:c);a.x=[1,a.x[1]+1&255];
      if(++a.reb>C.rebotes){pesPoner(e,"aturdido");return 0;}
      const st=e.obj&&e.obj.st;if(st){const h=pesHacia(e,st);if(Math.abs(ariGiro(g,h))<1.3&&pesRecta(e,e.x,e.z,e.x+Math.cos(h)*1.4,e.z+Math.sin(h)*1.4))g=h;} // al rebotar busca de nuevo a su presa
      a.dir=g;a.ya.clear();
    }
    if(a.t>=C.rueda)pesPoner(e,"aturdido");return V;
  },
  aturdido(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.aturdido)pesListo(e);return 0;}
};

/* ================= El Pliegue ================= */
PES_ES.pliegue={
  nace(e,a){a.x=[0,0];a.reloj=0;},ataca:pesEscoge,paso(e){cpMide(e);},
  busca(e,a,j,d,C,dt){a.reloj+=dt;return a.pausa>0.25?pesRonda(e,a,j,d,C,dt):null;}, // plegado, te rodea
  golpe:(e,a,dmg,z,j,C)=>!pliArriba(a)&&a.acc!=="pagina"&&a.acc!=="pliega"?dmg*C.duro:z?dmg*C.debil:dmg,zona:true
};
PES_HACE.pliegue={
  asoma(e,a,dt,C){if(e.obj)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.dir,3.2);if(a.t>=pesDura(a,C,"asoma")){a.reg=0;pesPoner(e,"regla");}return 0;},
  regla(e,a,dt,C){ // un brazo y después el otro; x[0]: cuál
    if(e.obj&&a.t<C.regla*0.7)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.t<C.regla*0.7?a.dir:null,3.6);
    if(a.t>=C.regla&&!a.ya){a.ya=1;for(const j of pesAlFrente(e,CP_FRENTE(e),C.alcanza,0.62))pesPega(e,j,C.golpea,5,2);}
    if(a.t>=C.regla+0.4){const j=e.obj;if(++a.reg<C.reglas&&j&&pesSirve(j)&&pesD(j.st,e)<C.alcanza+0.8){a.x=[1-a.x[0],a.x[1]];pesPoner(e,"regla");}else pesPoner(e,"expuesto");}return 0;
  },
  expuesto(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.expuesto)pesPoner(e,"pliega");return 0;},
  estira(e,a,dt,C){
    if(e.obj&&a.t<C.estira*0.8)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.t<C.estira*0.8?a.dir:null,3);
    if(a.t>=pesDura(a,C,"estira")){a.x=[a.x[0],Math.round(cpLibre(e,CP_FRENTE(e),C.hoja)*10)];pesPoner(e,"pagina");}return 0; // la hoja llega solo hasta el muro
  },
  pagina(e,a,dt,C){
    pesQuieta(e,dt);
    if(a.t>=C.pagina&&!a.ya){a.ya=1;for(const j of pesAlFrente(e,CP_FRENTE(e),a.x[1]/10,0.62))if(Math.abs(j.st.y-e.y)<0.7&&pesPega(e,j,C.aplasta,2,0))pesBota(j,0.55);}
    if(a.t>=C.pagina+C.plano){a.rec=Math.max(0,a.x[1]/10-0.9);a.dir=CP_FRENTE(e);pesPoner(e,"pliega");a.sig=1;}return 0;
  },
  pliega(e,a,dt,C){ // después de caer se recoge hacia la punta: sale por detrás de su presa
    const v=a.sig?a.rec/C.pliega:0;if(v)pesMueve(e,Math.cos(a.dir)*v,Math.sin(a.dir)*v,dt);else pesQuieta(e,dt);
    if(a.t>=C.pliega){a.sig=0;pesListo(e);}return v;
  }
};

/* ================= El Tabique ================= */
const tabDeFrente=(e,j)=>!j||pesRel(e,j.st.x,j.st.z)[0]>-0.1;
PES_ES.tabique={
  nace(e,a){a.x=[0,0];},ataca:pesEscoge,
  paso(e,C,a){cpMide(e);if(a.acc!=="tumba"||a.t<C.tumba*0.8)pesEstorba(e,{caja:e.caja,h:e.h});},
  golpe:(e,a,dmg,z,j,C)=>z===1?dmg*C.debil:z?dmg:a.acc!=="tumbado"&&tabDeFrente(e,j)?dmg*C.frente:dmg,zona:true
};
PES_HACE.tabique={
  empellon(e,a,dt,C){
    const T=pesDura(a,C,"empellon");if(e.obj&&a.t<T*0.8)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.t<T*0.8?a.dir:null,1.8);
    if(a.t>=T&&!a.ya){a.ya=1;for(const j of pesAlFrente(e,CP_FRENTE(e),C.llega,1.15))pesPega(e,j,C.golpea,13,3);}
    if(a.t>=T+0.6)pesListo(e);return 0;
  },
  embiste(e,a,dt,C){if(e.obj)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.dir,2.4);if(a.t>=pesDura(a,C,"embiste")){a.dir=CP_FRENTE(e);pesPoner(e,"arrasa");a.ya=new Set();}return 0;},
  arrasa(e,a,dt,C){ // avanza con el pasillo entero por delante
    const V=C.arrasaVel*Math.min(1,a.t*3),k=pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt);if(e.obj&&a.t<1.2){const h=pesHacia(e,e.obj.st);if(Math.abs(ariGiro(a.dir,h))<0.6)a.dir+=clamp(ariGiro(a.dir,h),-0.5*dt,0.5*dt);}ariEncara(e,a.dir,1.6,dt);
    for(const j of pesAlFrente(e,CP_FRENTE(e),1,1.12))if(!a.ya.has(j)&&pesPega(e,j,C.arrolla,10,3))a.ya.add(j);
    if(a.t>0.3&&k<0.3||a.t>=C.arrasa)pesPoner(e,"recupera");return V*k;
  },
  recupera(e,a,dt){pesQuieta(e,dt);if(a.t>=0.9)pesListo(e);return 0;},
  tumba(e,a,dt,C){ // cruje, se inclina y se deja caer
    if(e.obj&&a.t<C.tumba*0.55)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.t<C.tumba*0.55?a.dir:null,1.6);
    if(a.t>=C.tumba+0.12&&!a.ya){a.ya=1;for(const j of pesAlFrente(e,CP_FRENTE(e),C.caida,1.15))if(j.st.y-e.y<1&&pesPega(e,j,C.aplasta,4,0))pesBota(j,0.8);pesPoner(e,"tumbado");}return 0;
  },
  tumbado(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.tumbado)pesPoner(e,"levanta");return 0;},
  levanta(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.levanta)pesListo(e);return 0;}
};

/* ================= Los Recados ================= */
PES_ES.recado={
  nace(e,a,C){ // la primera trae a las demás; x[0]: qué cara
    a.lug=simRnd()*6.283;if(e.owner)return;a.x=[simRnd()*4|0,0];const n=C.manada[0]+(simRnd()*(C.manada[1]-C.manada[0]+1)|0);
    for(let i=1;i<n;i++)for(let k=0;k<5;k++){const g=i/n*6.283+simRR(-0.4,0.4),o=spawnZombieAt("recado",e.x+Math.cos(g)*simRR(0.6,1.4),e.z+Math.sin(g)*simRR(0.6,1.4),{lvl:e.lvl,owner:e,y:e.y});
      if(o){o.leash=e.leash;o.pes.x=[(a.x[0]+i)%4,0];o.slotM=i;break;}}
  },
  ataca:pesEscoge,
  busca(e,a,j,d,C,dt){a.reloj=(a.reloj||a.lug)+dt;const g=pesHacia(e,j.st),w=Math.sin(a.reloj*3.1)*Math.min(1.6,d*0.35);
    if(a.pausa>0.2&&d<4)return[j.st.x+Math.cos(a.lug+a.reloj*0.5)*4.2,j.st.z+Math.sin(a.lug+a.reloj*0.5)*4.2,0.8];return[j.st.x-Math.sin(g)*w,j.st.z+Math.cos(g)*w,1];}
};
PES_HACE.recado={
  susurra(e,a,dt,C){if(e.obj)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.dir,8);if(a.t>=pesDura(a,C,"susurra"))pesPoner(e,"roza");return 0;},
  roza(e,a,dt,C){
    const k=pesMueve(e,Math.cos(a.dir)*C.rozaVel,Math.sin(a.dir)*C.rozaVel,dt);ariEncara(e,a.dir,9,dt);
    if(!a.ya)for(const j of pesBlancos(e.x,e.z,0.62))if(Math.abs(j.st.y-e.y)<0.45&&pesPega(e,j,C.dano)){ // saltando a tiempo no te toca
      a.ya=1;if(!j.npc)j.st.marT=Math.max(j.st.marT||0,C.lento);pesLlama(j.st.x,j.st.z,C.delata);
      for(const o of enemies)if(o.pes&&o.jx==="ovillo"&&o.pes.acc==="anda"&&pesD(o,j.st)<C.delata)o.pes.pausa=Math.min(o.pes.pausa,0.2); // el Ovillo parte rodando
      break;}
    if(a.t>=C.roza||k<0.2&&a.t>0.1){a.dir+=Math.PI+simRR(-0.7,0.7);pesPoner(e,"huye");}return C.rozaVel*k;
  },
  huye(e,a,dt,C){const v=pesCamina(e,e.x+Math.cos(a.dir)*3,e.z+Math.sin(a.dir)*3,C.vel,dt);if(a.t>=C.huye)pesListo(e);return v;}
};

/* ---- al motor ---- */
for(const k of ["ovillo","pliegue","tabique","recado"])pesEnchufa(k);

/* Metrorunners · js/juego/pesadillas-cortina.js — reglas de La Cortina. Quedó esperando detrás de la cortina del box a que la atendieran, y sigue ahí: alta, sin piernas, envuelta en un velo de su propia piel.
   Flota despacio y envuelta: así casi no le entra nada. Para pegar tiene que abrirse, y ahí se le ve la luz del pecho. Nada va pintado en el piso (pesadillas-cortina-vista.js):
     barre     se agacha, junta el velo atrás y gira: el velo pasa una vuelta entera a ras de piso. Se salta, o se retrocede
     aspa      lo mismo con los brazos en alto: pasa a la altura del pecho. Hay que agacharse o deslizarse. Por cómo se arma se sabe cuál viene; después encadena una con otra, cada vez más seguido
     tiende    abre los brazos de muro a muro con la luz a la vista y se viene encima (vuela) para envolver al que pille (cierra). Se corta disparándole a la luz, o sacándole el cuerpo:
               si no pilla a nadie se enreda en su propio velo (enreda) y queda abierta
     expuesto  al final de una cadena queda abierta, recuperando el aire
   x[0]: hacia dónde gira (1: hacia su izquierda) · x[1]: cuántas lleva de la cadena. Corre igual jugando solo y en el servidor. Script clásico: va después de pesadillas-ovillo.js. */
"use strict";
PES_T.cortina={vida:7.5,vel:3.1,anda:0.8,giro:3.4,r:0.42,h:2.2,blanco:0.55,xp:5,kb:0.08,debil:2.5,ver:26,pausa:[0.35,0.9],caja:[0.4,0.36,0.05,2.2,0],arranque:6,ronda:3,
  cubre:0.22,cabeza:1.5,            // cuánto le entra envuelta · y en la cabeza, siempre a la vista
  barre:1.05,aspa:1.05,otra:0.62,vuelta:0.78,gira:8.03,abre:1.75,atrasa:1.5, // s de aviso · s de aviso de la que sigue · s que demora en pasar el velo · rad que gira en total, cuánto se tuerce antes y cuánto se queda atrás el velo
  largo:2.55,salto:0.3,dano:1.7,bota:9,cadena:[2,4],                          // m que alcanza el velo · m que hay que despegarse del piso
  tiende:1.2,vuela:1,vuelaVel:9.8,sigue:0.55,brazo:0.8,envuelve:2.5,cierra:1.15, // sigue: rad/s que corrige en el aire · brazo: m a cada lado que alcanza a abrazar
  quiebra:0.055,dolida:2.4,enreda:2.6,expuesto:1.7,recupera:0.55,retira:2.6,  // quiebra: parte de su vida que hay que sacarle por la luz para que no salga
  espera:2.1,atiende:5.5,descansa:14};
PES_PLAN.cortina=[["barre",0,2.6,3],["aspa",0,2.6,3],["tiende",2.4,9.5,4,(e,j)=>pesLibreA(e,j)]];
PES.corta.push("tiende","aspa");
PES_ACC.push("aspa","tiende","vuela","enreda","atiende"); // al final: en red viajan por su número
for(const k of["cierra","enreda","atiende","vuela"])PES_CALMA.add(k);
const COR_GIRO=new Set(["barre","aspa"]),COR_ABIERTA=new Set(["tiende","vuela","enreda","expuesto","dolida","atiende"]);
// cuánto va girada en el aire (rad, hacia el lado l) a los u segundos de soltar el velo
const corVuelta=u=>{const C=PES_T.cortina,q=clamp(u/C.vuelta,0,1);return-C.abre+C.gira*(q<0.2?q*q/0.3:q<0.7?(q-0.1)/0.75:1-(1-q)*(1-q)/0.45);};
// hacia dónde está el velo, desde su frente
const corVelo=(u,l)=>l*(corVuelta(u)-Math.PI/2-PES_T.cortina.atrasa);
const corAbierta=a=>COR_ABIERTA.has(a.acc)||COR_GIRO.has(a.acc)&&a.t>(a.dura||PES_T.cortina[a.acc])*0.45;
function corMide(e,C){e.h=e.pes.acc==="barre"?1.75:C.h;}
const corBajo=st=>!!(st.sigilo||st.sliding||st.slideT>0);
// alguien quieto, que la alumbra de frente y no dispara
function corLaMira(e,j){const s=j.st;if(j.npc||!pesLuz(j)||Math.hypot(s.vx||0,s.vz||0)>0.4)return false;const dx=e.x-s.x,dz=e.z-s.z,d=Math.hypot(dx,dz)||1;if(d>10||Math.abs(s.y-e.y)>1.5||(-Math.sin(s.face||0)*dx-Math.cos(s.face||0)*dz)/d<0.94)return false;
  return!NOISES.some(n=>n.type==="shot"&&Math.hypot(n.x-s.x,n.z-s.z)<4)&&!tapado(s.x,s.y+1.4,s.z,e.x,e.y+1.5,e.z);}
PES_ES.cortina={
  nace(e,a){a.x=[0,0];a.dol=0;a.reloj=0;a.des=0;a.ve=new Map();a.vT=0;},
  paso(e,C,a,dt){
    corMide(e,C);a.dol=Math.max(0,a.dol-e.max*C.quiebra*0.3*dt);a.des-=dt;
    if((a.vT-=dt)<=0){a.vT=0.2;let q=null;for(const j of players){const v=pesSirve(j)&&corLaMira(e,j)?(a.ve.get(j)||0)+0.2:0;a.ve.set(j,v);if(v>=C.espera)q=j;}
      a.mira=q;if(q&&a.des<=0&&(a.acc==="anda"||a.acc==="recupera")&&!(e.stun>0)){a.des=C.descansa;a.de=q;pesPoner(e,"atiende");}}
    if(a.acc!=="vuela"&&a.acc!=="cierra")pesEstorba(e,{caja:e.caja,h:e.h});
  },
  busca(e,a,j,d,C,dt){a.reloj+=dt;return a.pausa>0.25&&d<5?pesRonda(e,a,j,d,C,dt):null;},
  ataca(e,a,j,d,C){const r=pesEscoge(e,a,j,d,C);if(r){a.x=[simRnd()<0.5?1:0,1];a.hasta=simRnd()<0.45||e.hp<e.max*0.5?C.cadena[1]:C.cadena[0];}return r;},
  golpe(e,a,dmg,z,j,C){
    if(z===2)return dmg*C.cabeza;if(!corAbierta(a))return dmg*C.cubre;
    if(z===1){dmg*=C.debil;if((a.acc==="tiende"||a.acc==="vuela")&&(a.dol+=dmg)>e.max*C.quiebra){a.dol=0;pesPoner(e,"dolida");}}return dmg;
  },zona:true
};
// barre y aspa: el velo pasa una vez por cada uno; si en ese momento saltó (o se agachó), se salva
function corGira(e,a,dt,C){
  const T=a.dura||C[a.acc],l=a.x[0]?1:-1,j=e.obj;if(j&&a.t<T*0.7)a.dir=pesHacia(e,j.st);const g=CP_FRENTE(e);
  if(a.t<T){const v=j&&a.t>T*0.35&&pesD(j.st,e)>1.5?1.9:0;ariEncara(e,a.dir??g,3,dt);pesMueve(e,Math.cos(g)*v,Math.sin(g)*v,dt);return v;}
  pesQuieta(e,dt);const u=a.t-T;if(!a.ya){a.ya=new Set();a.va=corVelo(0,l);}
  const s0=a.va,s1=corVelo(u,l);a.va=s1;
  for(const q of pesBlancos(e.x,e.z,C.largo)){if(a.ya.has(q)||q.st.y-e.y>1.9||q.st.y-e.y<-1)continue;const[f,w]=pesRel(e,q.st.x,q.st.z),b=Math.atan2(-w,f),k=l>0?Math.ceil((s0-b)/6.28318):Math.floor((s0-b)/6.28318),x=b+k*6.28318;
    if(l>0?x>s1:x<s1)continue;a.ya.add(q);if(a.acc==="barre"?q.st.y-e.y>C.salto:corBajo(q.st))continue;pesPega(e,q,C.dano,C.bota,a.acc==="barre"?3.5:2);}
  if(u<C.vuelta)return 0;
  if(a.x[1]<a.hasta&&j&&pesSirve(j)&&pesD(j.st,e)<C.largo+1.2){const n=simRnd()<0.62?(a.acc==="barre"?"aspa":"barre"):a.acc;a.x=[a.x[0]?0:1,a.x[1]+1];a.dura=C.otra+Math.max(0,0.16-0.05*a.x[1])+simRR(0,0.18);pesPoner(e,n);}
  else pesPoner(e,a.x[1]>1?"expuesto":"recupera");
  return 0;
}
PES_HACE.cortina={
  barre:corGira,aspa:corGira,
  tiende(e,a,dt,C){
    const T=a.dura||C.tiende,j=e.obj;if(j&&a.t<T*0.85)a.dir=pesHacia(e,j.st);pesQuieta(e,dt,a.dir,3.4);
    if(a.t>=T){a.dir=CP_FRENTE(e);pesPoner(e,"vuela");}return 0;
  },
  vuela(e,a,dt,C){
    const j=e.obj;if(j&&pesSirve(j)&&pesRel(e,j.st.x,j.st.z)[0]>0.6)a.dir+=clamp(giroCorto(pesHacia(e,j.st)-a.dir),-C.sigue*dt,C.sigue*dt);
    const V=Math.min(C.vuelaVel,2+a.t*46),k=pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt);ariEncara(e,a.dir,5,dt);
    for(const q of pesAlFrente(e,a.dir,0.95,C.brazo))if(pesPega(e,q,C.envuelve,3,0)){pesBota(q,0.9);pesPoner(e,"cierra");return V;}
    if(a.t>0.14&&k<0.3||a.t>=C.vuela)pesPoner(e,"enreda");return V*k;
  },
  cierra(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.cierra)pesPoner(e,"recupera");return 0;},
  enreda(e,a,dt,C){const V=Math.max(0,3.4*(1-a.t/0.3));pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt);if(a.t>=C.enreda)pesPoner(e,"recupera");return V;},
  expuesto(e,a,dt,C){pesQuieta(e,dt,e.obj?pesHacia(e,e.obj.st):null,1);if(a.t>=C.expuesto)pesPoner(e,"recupera");return 0;},
  dolida(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.dolida)pesPoner(e,"recupera");return 0;},
  recupera(e,a,dt,C){ // se envuelve y se aleja mirándolo
    const j=e.obj,g=j?pesHacia(e,j.st):CP_FRENTE(e),V=C.retira*Math.sin(Math.PI*Math.min(1,a.t/C.recupera));if(j)ariEncara(e,g,4,dt);pesMueve(e,-Math.cos(g)*V,-Math.sin(g)*V,dt);if(a.t>=C.recupera)pesListo(e);return V;
  },
  atiende(e,a,dt,C){
    const j=a.de;pesQuieta(e,dt,j&&pesHacia(e,j.st),1.6);if(a.t>=C.atiende||a.t>1.2&&!(a.ve.get(j)>0))pesPoner(e,"recupera");return 0;
  }
};
pesEnchufa("cortina");

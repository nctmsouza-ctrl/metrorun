/* Metrorunners · js/juego/pesadillas-tabique.js — reglas de El Tabique, la mole que tapa los pasillos de City Point. Se quedó sujetando el muro para que los demás pasaran, y sigue sujetándolo.
   En un pasillo camina colgado de las dos paredes, con el pecho tapiado de frente; en lo abierto anda en cuatro manos. De frente casi no le duele: la luz la lleva en el lomo.
   Cada ataque se contesta distinto, y ninguno pinta el piso (pesadillas-tabique-vista.js):
     manotea   suelta un muro y aplasta esa mitad del pasillo, hasta tres veces, buscando el lado en que estás. Hay que cambiarse de lado, no retroceder. Mientras, cuelga de una sola mano:
               si se la revientan a tiros, se cae (dolida) con la luz a la vista
     embiste   se echa atrás tirando de los muros y sale disparado con los pies en el aire (arrasa). No hay lados: se pasa por debajo, deslizándose. Al otro lado queda su espalda (recupera).
               Malherido, se da vuelta y sale otra vez. En lo abierto corre por el piso, y ahí se esquiva de costado
     empellon  empuja a dos manos; a veces lo sigue dejándose caer
     tumba     suelta los dos muros y cae a lo largo: queda botado un rato (tumbado) y se le pasa por encima
   Corre igual jugando solo y en el servidor. Script clásico: va después de pesadillas-pliegue.js. */
"use strict";
// caja, suelta, botado: [medio ancho, medio largo, abajo, arriba, cuánto va adelante del centro] (m)
PES_T.tabique={grande:true,vida:11,vel:2.6,anda:0.7,giro:2.3,r:0.95,h:2.3,blanco:1,xp:6,kb:0.02,debil:2.6,ver:24,pausa:[0.5,1.2],
  caja:[1.06,0.42,0,2.3,0],suelta:[0.8,0.8,0,1.75,0],botado:[0.95,1.05,0,0.85,0.1],
  angosto:[3.1,3.5],              // m de muro a muro: con menos se cuelga, con más se baja
  frente:0.28,mano:0.6,aguanta:0.035, // cuánto entra por delante y en la mano que lo sujeta · parte de su vida que esa mano aguanta
  empellon:0.95,llega:2,golpea:1.35,sigue:0.4,        // s · m · daño · probabilidad de dejarse caer después
  manotea:1.05,otra:0.8,palma:2.4,aplana:1.35,engana:0.22,jala:1.7, // s el primero · s los que siguen · m · daño · probabilidad de repetir el lado · m/s con que se acerca
  embiste:1.25,arrasa:1.35,arrasaVel:10.5,abiertoVel:7.6,arrolla:2,vuelve:0.5,recupera:1.35, // vuelve: con menos de esta vida sale otra vez
  tumba:1.4,cae:4,caida:1.6,aplasta:2.5,tumbado:2.3,levanta:0.95,dolida:2.8};
PES.corta.push("empellon","embiste","tumba");
const tabMuro=e=>e.pes.x[1]&1,TAB_BOTADO=new Set(["tumbado","dolida"]);
// ¿está en el suelo, con el lomo a la vista?
const tabBotado=a=>TAB_BOTADO.has(a.acc)&&(a.acc!=="dolida"||a.t>0.3)||a.acc==="levanta"&&a.t<PES_T.tabique.levanta*0.45;
function tabMide(e,C){const a=e.pes,b=tabBotado(a),m=tabMuro(e);e.caja=b?C.botado:!m?C.suelta:a.acc==="arrasa"?C.vuela||(C.vuela=[1.06,0.55,0.8,2.3,0]):C.caja;e.h=b?0.85:m||a.acc==="empellon"||a.acc==="tumba"?C.h:1.75;}
PES_PLAN.tabique=[["empellon",0,2.2,2],["manotea",0.5,3,3.4,tabMuro],["tumba",0.8,2.9,2],["embiste",3,12,3.6,pesLibreA]];
const tabBajo=st=>!!(st.sliding||st.slideT>0); // va deslizándose: le pasa por encima
const tabLado=(e,j)=>pesRel(e,j.st.x,j.st.z)[1]>0?1:0;
PES_ES.tabique={
  nace(e,a){a.x=[0,0];a.dol=0;a.mT=0;},
  paso(e,C,a,dt){
    if((a.mT-=dt)<=0&&(a.acc==="anda"||a.acc==="recupera"||a.acc==="levanta")){a.mT=0.12;const q=pliLibre(e,1)+pliLibre(e,-1),m=a.x[1]&1,n=q<C.angosto[m?1:0]?1:0;if(n!==m)a.x=[a.x[0],n];}
    a.dol=Math.max(0,a.dol-e.max*C.aguanta*0.12*dt);tabMide(e,C);
    if(a.acc!=="arrasa"&&!(a.acc==="tumba"&&a.t>C.tumba*0.7))pesEstorba(e,{caja:e.caja,h:e.h});
  },
  ataca(e,a,j,d,C){const r=pesEscoge(e,a,j,d,C);if(r)a.x=[tabLado(e,j),a.x[1]&1];return r;},
  golpe(e,a,dmg,z,j,C){
    if(z===1)return dmg*C.debil;if(z===2)return dmg;
    if(z===3&&tabMuro(e)&&!tabBotado(a)){if((a.dol+=dmg)>e.max*C.aguanta){a.dol=0;pesPoner(e,"dolida");}return dmg*C.mano;}
    return!tabBotado(a)&&(!j||pesRel(e,j.st.x,j.st.z)[0]>-0.1)?dmg*C.frente:dmg;
  },zona:true
};
// los pasillos van derechos: si apunta casi a lo largo, va justo a lo largo
const tabRecto=g=>{const q=Math.round(g/(Math.PI/2))*Math.PI/2;return Math.abs(g-q)<0.45?q:g;};
PES_HACE.tabique={
  empellon(e,a,dt,C){
    const T=pesDura(a,C,"empellon");if(e.obj&&a.t<T*0.8)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.t<T*0.8?a.dir:null,2.4);
    if(a.t>=T&&!a.ya){a.ya=1;for(const j of pesAlFrente(e,CP_FRENTE(e),C.llega,1.15))pesPega(e,j,C.golpea,13,3);}
    if(a.t>=T+0.45){const j=e.obj;if(j&&pesSirve(j)&&pesD(j.st,e)<3.2&&simRnd()<C.sigue){a.dura=null;pesPoner(e,"tumba");}else pesListo(e);}return 0;
  },
  manotea(e,a,dt,C){ // x[0]: 1 su derecha, 0 su izquierda · x[1]: colgado (1) y si es de los que siguen (2)
    if(a.n!==a.mn){a.mn=a.n;if(a.antes!=="manotea")a.van=0;}
    const l=a.x[0]?1:-1,T=a.x[1]&2?C.otra:pesDura(a,C,"manotea"),j=e.obj;if(j&&a.t<T*0.5)a.dir=tabRecto(pesHacia(e,j.st));if(a.dir!=null)ariEncara(e,a.dir,1.8,dt);
    const v=a.t>T-0.2&&a.t<T+0.2&&!pesAlFrente(e,CP_FRENTE(e),1.1,0.6).length?C.jala:0,g=CP_FRENTE(e);pesMueve(e,Math.cos(g)*v,Math.sin(g)*v,dt); // se tira hacia adelante con esa mano
    if(a.t>=T&&!a.ya){a.ya=1;for(const q of pesAlFrente(e,g,C.palma,1.25))if(pesRel(e,q.st.x,q.st.z)[1]*l>-0.14)pesPega(e,q,C.aplana,6,2);}
    if(a.t>=T+0.22){if(++a.van<3&&j&&pesSirve(j)&&pesD(j.st,e)<C.palma+1.4&&tabMuro(e)){a.x=[simRnd()<C.engana?a.x[0]:tabLado(e,j),3];pesPoner(e,"manotea");}else{a.x=[a.x[0],a.x[1]&1];pesListo(e);}}
    return v;
  },
  embiste(e,a,dt,C){
    const T=pesDura(a,C,"embiste");if(e.obj&&a.t<T*0.75){const g=pesHacia(e,e.obj.st);a.dir=tabMuro(e)?tabRecto(g):g;}pesQuieta(e,dt,a.dir,a.otra?6.5:2.8);
    if(a.t>=T){a.dir=CP_FRENTE(e);if(tabMuro(e))a.dir=tabRecto(a.dir);pesPoner(e,"arrasa");a.ya=new Set();}return 0;
  },
  arrasa(e,a,dt,C){
    const m=tabMuro(e),V=Math.min(m?C.arrasaVel:C.abiertoVel,3+a.t*38),k=pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt);ariEncara(e,a.dir,4,dt);
    for(const j of pesBlancos(e.x,e.z,1.8)){if(a.ya.has(j)||Math.abs(j.st.y-e.y)>1.6)continue;const[f,w]=pesRel(e,j.st.x,j.st.z);if(f<-0.4||f>1.2||Math.abs(w)>(m?1.2:0.95))continue;if(m&&tabBajo(j.st)){a.ya.add(j);continue;}if(pesPega(e,j,C.arrolla,11,4))a.ya.add(j);}
    if(a.t>0.2&&k<0.3){pesPoner(e,a.t>0.45?"dolida":"recupera");return 0;} // se estrelló de frente
    if(a.t>=C.arrasa||a.t>0.4&&e.obj&&pesRel(e,e.obj.st.x,e.obj.st.z)[0]<-1.6)pesPoner(e,"recupera");return V*k;
  },
  recupera(e,a,dt,C){
    const V=Math.max(0,4.5*(1-a.t/0.35));pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt);
    if(a.t>=C.recupera){const j=e.obj;if(!a.otra&&a.antes==="arrasa"&&e.hp<e.max*C.vuelve&&j&&pesSirve(j)&&pesD(j.st,e)<14&&pesLibreA(e,j)){a.otra=1;a.dura=1;pesPoner(e,"embiste");}else{a.otra=0;pesListo(e);}}return V;
  },
  tumba(e,a,dt,C){ // suelta los muros, se echa atrás y se deja caer
    const T=pesDura(a,C,"tumba"),g=CP_FRENTE(e);if(e.obj&&a.t<T*0.6)a.dir=pesHacia(e,e.obj.st);if(a.t<T*0.6)ariEncara(e,a.dir,2,dt);
    const v=a.t>T-0.26?C.cae:0;pesMueve(e,Math.cos(g)*v,Math.sin(g)*v,dt);
    if(a.t>=T&&!a.ya){a.ya=1;for(const j of pesAlFrente(e,g,C.caida,1.15))if(j.st.y-e.y<1&&pesPega(e,j,C.aplasta,4,0))pesBota(j,0.8);pesPoner(e,"tumbado");}return v;
  },
  tumbado(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.tumbado)pesPoner(e,"levanta");return 0;},
  dolida(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.dolida)pesPoner(e,"levanta");return 0;},
  levanta(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.levanta)pesListo(e);return 0;}
};
pesEnchufa("tabique");

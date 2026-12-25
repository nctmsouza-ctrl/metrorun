/* Metrorunners · js/juego/pesadillas-pliegue.js — reglas de El Pliegue, la bestia de los pasillos de City Point. Anda en cuatro manos y lleva en el lomo un abanico de piel plegada.
   Cerrada, el abanico es su coraza. Cada ataque se contesta distinto, y ninguno pinta el piso: se lee en su cuerpo y en el polvo que salta donde va a pegar (pesadillas-pliegue-vista.js).
     zarpa    tres manotazos seguidos, cada uno con un paso adelante; el último a veces se demora: hay que salirse del lugar, no retroceder derecho
     abre     se para, abre el abanico de muro a muro y avanza; después lo cierra de golpe hacia adelante (cierra). O se retrocede más de lo que alcanza, o se le dispara a la luz del
              pecho hasta que se quiebre (dolida)
     raspa    abre un solo lado y raspa el muro; después corre el pasillo entero (corre). El paso queda por el lado cerrado. Malherida, se da vuelta y vuelve con el otro lado
   Corre igual jugando solo y en el servidor. Script clásico: va después de pesadillas-citypoint.js. */
"use strict";
PES_T.pliegue={vida:4.2,vel:4,anda:1.1,giro:4.2,r:0.46,h:1.6,blanco:0.55,xp:4,kb:0.12,debil:2.4,ver:26,pausa:[0.7,1.5],ronda:4.4,
  duro:0.45,cara:1.1,             // cuánto entra por la coraza cerrada, y en la cara
  zarpa:0.8,ritmo:[1,1.75,1.35],llega:2.15,golpea:1.15,tras:0.34,paso:2.4, // s hasta que cae · veces que demora: seguido, la finta y el primero · m · daño · s antes del siguiente · m/s del paso
  abre:1.75,fija:0.8,avanza:0.75,abanico:3.3,ancho:1.5,aplasta:2.1,cierra:0.55,pega:0.2,salto:7,junta:1.95,expuesto:1.5, // s · s hasta que ya no gira: pega donde el piso avisa · m/s · m hacia adelante (el salto y lo que alcanza) · m a cada lado
  quiebra:0.13,dolida:2.3,        // parte de su vida que hay que quitarle por el pecho mientras abre
  raspa:1.15,corre:2.4,correVel:9,arrolla:1.7,hueco:0.6,ala:1.4,arrima:0.32,vuelve:0.5,derrapa:0.7}; // hueco: m del centro al borde del lado cerrado · ala: m del lado abierto · vuelve: con menos de esta vida, repite por el otro lado
PES.angosto.cuales.push("pliegue");PES.corta.push("abre","raspa");
PES_PLAN.pliegue=[["zarpa",0,2.7,3],["abre",0.8,4.4,2.6],["raspa",3.2,14,3.4,pesLibreA]];
const PLI_ABIERTA=new Set(["cierra","expuesto","dolida"]);
// ¿está parada, con el pecho a la vista?
const pliArriba=a=>PLI_ABIERTA.has(a.acc)||a.acc==="abre"&&a.t>PES_T.pliegue.abre*0.36;
function pliMide(e,C){const s=pliArriba(e.pes);e.h=s?2.35:C.h;e.blanco=s?0.7:C.blanco;}
// a los lados de e, hasta max m: cuánto hay libre hacia su derecha (l=1) o su izquierda (l=-1)
function pliLibre(e,l,max=2){const c=Math.cos(e.g.rotation.y)*l,s=-Math.sin(e.g.rotation.y)*l;for(let d=0.4;d<max;d+=0.1)if(pointInBox(e.x+c*d,e.y+1.1,e.z+s*d,0.04))return d;return max;}
PES_ES.pliegue={
  nace(e,a){a.x=[0,0];a.reloj=0;},paso(e,C){pliMide(e,C);},
  ataca(e,a,j,d,C){const r=pesEscoge(e,a,j,d,C);if(r)a.x=[simRnd()<0.5?1:0,a.acc==="zarpa"?2:0];return r;}, // con qué mano parte, o qué lado abre
  busca(e,a,j,d,C,dt){a.reloj+=dt;return a.pausa>0.25?pesRonda(e,a,j,d,C,dt):null;},
  golpe(e,a,dmg,z,j,C){
    if(!pliArriba(a))return dmg*(z?C.cara:C.duro);
    if(z===1){dmg*=C.debil;if(a.acc==="abre"&&(a.dolor=(a.dolor||0)+dmg)>e.max*C.quiebra){a.dolor=0;pesPoner(e,"dolida");}}
    return dmg;
  },zona:true
};
// puesto que la mano no espera a nadie: hasta aquí sigue a su presa
const pliSigue=(e,a,dt,hasta,giro)=>{if(e.obj&&a.t<hasta)a.dir=pesHacia(e,e.obj.st);ariEncara(e,a.dir,giro,dt);};
PES_HACE.pliegue={
  zarpa(e,a,dt,C){ // x[0]: qué mano · x[1]: cuál de los ritmos
    if(a.n!==a.zn){a.zn=a.n;if(a.antes!=="zarpa")a.van=0;}
    const T=C.zarpa*C.ritmo[a.x[1]];pliSigue(e,a,dt,T*0.72,3.6);
    const j=e.obj,v=a.t>T-0.42&&a.t<T&&j&&pesD(j.st,e)>1.25?C.paso:0;pesMueve(e,Math.cos(CP_FRENTE(e))*v,Math.sin(CP_FRENTE(e))*v,dt);
    if(a.t>=T&&!a.ya){a.ya=1;for(const q of pesAlFrente(e,CP_FRENTE(e),C.llega,0.62))pesPega(e,q,C.golpea,6,2);}
    if(a.t>=T+C.tras){if(++a.van<3&&j&&pesSirve(j)&&pesD(j.st,e)<C.llega+1.6){a.x=[1-a.x[0],a.van===2&&simRnd()<0.6?1:0];pesPoner(e,"zarpa");}else pesListo(e);}
    return v;
  },
  abre(e,a,dt,C){
    const T=pesDura(a,C,"abre"),v=a.t>C.abre*0.5&&a.t<T-0.25?C.avanza:0;if(a.t<dt*1.5)a.dolor=0;if(a.t<C.fija)pliSigue(e,a,dt,C.fija,2.6);pesMueve(e,Math.cos(CP_FRENTE(e))*v,Math.sin(CP_FRENTE(e))*v,dt);
    if(a.t>=T)pesPoner(e,"cierra");return v;
  },
  cierra(e,a,dt,C){
    const g=CP_FRENTE(e),v=a.t<C.pega&&!pesAlFrente(e,g,0.85,0.7).length?C.salto:0;pesMueve(e,Math.cos(g)*v,Math.sin(g)*v,dt); // se deja caer encima mientras se cierra
    if(a.t>=C.pega&&!a.ya){a.ya=1;for(const j of pesAlFrente(e,g,C.junta,C.ancho))pesPega(e,j,C.aplasta,9,3);}
    if(a.t>=C.cierra)pesPoner(e,"expuesto");return v;
  },
  expuesto(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.expuesto)pesListo(e);return 0;},
  dolida(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.dolida)pesListo(e);return 0;},
  raspa(e,a,dt,C){ // x[0]: 1 abre su izquierda, 0 su derecha. Se arrima a ese muro: del otro lado queda el hueco
    if(a.n!==a.rn){a.rn=a.n;if(a.antes!=="derrapa")a.vta=0;const l=a.x[0]?-1:1,q=pliLibre(e,l);a.arr=q<2?clamp(q-0.62,-C.arrima,C.arrima):0;a.arrL=l;}
    const T=pesDura(a,C,"raspa");pliSigue(e,a,dt,T-0.5,4);
    const v=a.t<0.6?a.arr*a.arrL/0.6:0;pesMueve(e,Math.cos(e.g.rotation.y)*v,-Math.sin(e.g.rotation.y)*v,dt);
    if(a.t>=T){a.dir=CP_FRENTE(e);pesPoner(e,"corre");a.ya=new Set();a.q0=9;}return Math.abs(v);
  },
  corre(e,a,dt,C){
    // va pegada al muro que raspa: así corre a lo largo del pasillo y no hacia donde estaba su presa
    const w0=a.x[0]?-1:1,q=pliLibre(e,w0,1.8);if(q<1.7){if(a.q0<1.7)a.dir+=w0*(4*clamp(q-0.72,-0.4,0.4)+1.1*clamp((q-a.q0)/dt,-4,4))*dt;}a.q0=q;
    const V=Math.min(C.correVel,2.5+a.t*17),k=pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt),l=a.x[0]?-1:1;ariEncara(e,a.dir,8,dt);
    for(const j of pesBlancos(e.x,e.z,C.ala+0.6)){if(a.ya.has(j)||Math.abs(j.st.y-e.y)>1.5)continue;const[f,w]=pesRel(e,j.st.x,j.st.z);if(f>-0.5&&f<1.05&&w*l>-C.hueco&&w*l<C.ala&&pesPega(e,j,C.arrolla,10,3))a.ya.add(j);}
    if(a.t>0.25&&k<0.3){pesPoner(e,"dolida");return 0;} // se estrelló: queda abierta
    if(a.t>=C.corre||a.t>0.5&&e.obj&&pesRel(e,e.obj.st.x,e.obj.st.z)[0]<-3)pesPoner(e,"derrapa");return V*k;
  },
  derrapa(e,a,dt,C){
    const V=C.correVel*0.7*Math.max(0,1-a.t/(C.derrapa*0.6));pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt);
    if(a.t>=C.derrapa){const j=e.obj;if(!a.vta&&e.hp<e.max*C.vuelve&&j&&pesSirve(j)&&pesD(j.st,e)<14&&pesLibreA(e,j)){a.vta=1;a.dura=C.raspa*1.15;a.x=[1-a.x[0],0];pesPoner(e,"raspa");}else pesListo(e);}return V;
  }
};
pesEnchufa("pliegue");

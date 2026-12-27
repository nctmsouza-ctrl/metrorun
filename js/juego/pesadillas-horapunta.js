/* Metrorunners · js/juego/pesadillas-horapunta.js — reglas de La Hora Punta, la Pesadilla coloso: una mujer de 13 m que creció con todos los que no alcanzaron a bajarse.
   Sale de la boca del metro a las horas punta (7 a 9 y 18 a 20) y se vuelve a hundir cuando terminan. Una sola por hora punta.
     trueno → ola   ruido de tren y viento hacia ella; después una ola de gente barre la calle: hay que subirse a algo o ponerse detrás de un muro.
                    Remates: una sola · otra más, con aviso corto (trueno2) · pasillo: la gente se abre al medio y lo seguro es pararse frente a ella
     alza → manotazo  aplasta un punto: a los que tiene cerca y a los que están arriba, hasta un segundo piso.
                    Remates: nada más · barre (la misma mano vuelve a ras de suelo: se salta) · palmas (las dos manos y un anillo que se salta)
     despierta      a media vida grita con las puertas abiertas; desde ahí descansa menos y encadena más (furia)
     vomita         suelta Apretados; desde la fase 2, a veces bota gente encima de cada jugador (racimo): separarse
     cadena         al terminar una mano puede seguir con la ola, y al revés, contra otro jugador (jefe-fases.js). A 33 % grita de nuevo
     resaca         después de la ola queda rendida, con el hueco abierto
     sacude         se quita de encima a los que se le treparon
   Punto débil: las tres luces de cabina que tiene por corazón. Se les puede dar cuando abre las puertas del pecho (trueno, resaca) o trepándole: se salta contra los fierros de la
   espalda y uno queda colgado al lado de las luces; saltar de nuevo suelta. Cada luz rota le duele mucho y la deja rendida.
   a.x[0]: brazo y lugar del manotazo (horPunto) · a.x[1]: luces enteras (1, 2 y 4), remate que viene (8 y 16) y furia (32). Corre igual jugando solo y en el servidor.
   Script clásico: va después de pesadillas-grandes.js; cuerpo y sonido, en pesadillas-horapunta-vista.js. */
"use strict";
Object.assign(PES_T,{
  horapunta:{grande:true,jefe:"La Hora Punta",vida:212,porJugador:0.75,vel:2.9,anda:1.3,giro:0.75,arranque:2.5,r:1.7,h:3.6,blanco:2.7,caja:[2.6,2.9,0,11.4],xp:20,kb:0,debil:2,ver:60,pausa:[1.1,2],seVe:300,
    sale:4,hunde:4,trueno:1.6,olaVel:16.5,olaLargo:40,olaAncho:[4,7.6],olaAlto:2.1,ola:3.2,resaca:[4,3.6,3.2],
    alza:1.12,manotazo:0.6,pega:0.18,palma:3,llega:8.5,aplasta:3.3,alto:9,vomita:1.5,bajan:2,bajanMax:6,cadaBaja:20,
    trueno2:0.95,pasillo:1.7,barre:0.55,barreLargo:9,barreAlto:1.2,barreDano:1.7,palmas:1,anillo:11,anilloLargo:16,anilloAlto:0.7,anilloDano:2.1,lado:[7,5,3.5],adelanta:[0.15,0.35,0.55],despierta:2.8,furia:0.66,caen:1.5,cadaCaen:13,
    coraza:0.5,luz:0.045,rompe:0.13,sube:1.7,cuelga:6.5,sacude:1.2,cae:1.4,
    boca:[20,-8],cerca:140,leash:85,horas:[[7,9],[18,20]]}
});
Object.assign(PES.tope,{horapunta:1});Object.assign(PES.prueba,{horapunta:1});
PES_ACC.push("sale","hunde","trueno","ola","resaca","alza","manotazo","vomita","sacude","estrena","disputa","trueno2","barre","palmas","despierta");

/* ---- lugar del manotazo, en medios metros desde su cuerpo: [brazo, adelante, a su derecha, alto] en un solo número para la red ---- */
const horPunto=(lado,p,q,h)=>lado+2*(clamp(Math.round((p+16)*2),0,63)+64*(clamp(Math.round((q+16)*2),0,63)+64*clamp(Math.round(h*2),0,31)));
const horLugar=n=>{const v=n>>1;return[n&1,(v&63)/2-16,(v>>6&63)/2-16,(v>>12)/2];};
const horMundo=(e,p,q)=>{const g=-e.g.rotation.y-Math.PI/2,c=Math.cos(g),s=Math.sin(g);return[e.x+c*p-s*q,e.z+s*p+c*q];};
const horResaca=e=>PES_T.horapunta.resaca[jefFase(e)-1]; // s rendida tras la ola. Por su vida y no por a.fase, que en red no viaja
const horLuces=a=>a.x[1]&7,horVar=a=>a.x[1]>>3&3,horFuria=a=>!!(a.x[1]&32);
const horRemata=(a,k,n)=>{a.rep=0;a.x=[a.x[0],a.x[1]&~24|ariVariante(a,k,n)<<3];}; // elige el remate: nunca el mismo dos veces seguidas
const HOR_ABRE=["trueno","trueno2","ola","resaca","vomita","despierta"]; // con el hueco abierto, a las luces se les puede dar desde el suelo
// cuánto avanzó la ola (m) a los t segundos, y su medio ancho ahí
const horOla=(C,t)=>{const d=2.5+C.olaVel*t;return[d,lerp(C.olaAncho[0],C.olaAncho[1],Math.min(1,d/C.olaLargo))];};

/* ---- treparse ---- puntos del recorrido, vistos desde el cuerpo: [adelante, a su derecha, alto] */
const HOR_SUBE=[[-3.75,0,1.4],[-3.5,0,5.4],[-2.4,1.9,8.2],[0.2,2.9,7.9],[2,1.75,6.4]];
function horDonde(C,t){const n=HOR_SUBE.length-1,u=Math.min(0.9999,t/C.sube)*n,i=u|0,f=u-i,a=HOR_SUBE[i],b=HOR_SUBE[i+1];return[0,1,2].map(k=>lerp(a[k],b[k],f));}
function horSuelta(e,a,j,fuerza){
  a.sube.delete(j);a.noSube.set(j,1.6);pesAlarga(j);const s=j.st,g=-e.g.rotation.y-Math.PI/2,[,q]=pesRel(e,s.x,s.z),l=q<0?-1:1;
  s.vx=-Math.sin(g)*l*fuerza;s.vz=Math.cos(g)*l*fuerza;s.vy=fuerza>8?6:7;s.onGround=false;
}
function horTrepa(e,C,a,dt){
  for(const [j,t] of a.noSube)if(t<=dt)a.noSube.delete(j);else a.noSube.set(j,t-dt);
  const abajo=a.acc==="sale"||a.acc==="hunde";
  if(!abajo)for(const j of players){
    const s=j.st;if(a.sube.has(j)||a.noSube.has(j)||s.agT>0||s.onGround||habLibre(j)||!pesSirve(j))continue;
    const [p,q]=pesRel(e,s.x,s.z),y=s.y-e.y;if(p>-5&&p<-2&&Math.abs(q)<1.7&&y>0.35&&y<8.5){s.zafa=false;a.sube.set(j,{t:C.sube*clamp((y-1.4)/9,0,0.45)});}
  }
  for(const [j,S] of a.sube){
    if(!players.includes(j)||habLibre(j)||!pesSirve(j)){a.sube.delete(j);if(players.includes(j))pesAlarga(j);continue;}
    if(abajo){horSuelta(e,a,j,6);continue;}
    const s=j.st;if(s.zafa&&S.t>0.35){horSuelta(e,a,j,7);continue;}s.zafa=false;S.t+=dt;
    const [p,q,y]=horDonde(C,S.t),[x,z]=horMundo(e,p,q);
    Object.assign(s,{x,z,y:Math.max(e.y+y,groundYAt(x,z)),vx:0,vy:0,vz:0,agT:0.12,onGround:false});
    if(S.t>C.sube+C.cuelga&&(a.acc==="anda"||a.acc==="resaca"))pesPoner(e,"sacude");
  }
}

PES_ES.horapunta={
  nace(e,a,C){e.hp=e.max=Math.round(CC_.vidaBaseZombi*C.vida*(1+C.porJugador*(jefGente()-1))*(1+CJ_.danoPorNivel*(e.lvl-1)));Object.assign(a,{fase:1,seg:0,caen:false,caenT:4,ladoT:0,grito:false});a.x=[0,7];a.vars={};a.luz=[0,0,0].map(()=>e.max*C.luz);a.sube=new Map();a.noSube=new Map();a.baja=8;a.vete=false;e.leash=C.leash;a.pausa=1;pesPoner(e,"sale");},
  paso(e,C,a,dt){
    a.fase=Math.max(a.fase,jefFase(e));jefTurno(e,dt);a.baja-=dt;a.caenT-=dt;a.ladoT-=dt;a.pausa-=dt*(jefRitmo(e,a.fase)-1); // pesPiensa ya descontó dt
    if(a.fase>2&&!a.grito&&horFuria(a)&&(a.acc==="anda"||a.acc==="resaca")){a.grito=true;pesPoner(e,"despierta");}
    else if(!horFuria(a)&&e.hp<e.max*C.furia&&(a.acc==="anda"||a.acc==="resaca")){a.x=[a.x[0],a.x[1]|32];pesPoner(e,"despierta");}
    horTrepa(e,C,a,dt);if(a.acc!=="sale"&&a.acc!=="hunde")pesEstorba(e,C);},
  golpe(e,a,dmg,z,j,C){
    if(j&&j.st&&!j.npc){e.lastX=j.st.x;e.lastZ=j.st.z;}
    if(a.acc==="sale"||a.acc==="hunde")return dmg*0.25;
    const i=z-1;if(!z||!(a.x[1]&1<<i)||!(HOR_ABRE.includes(a.acc)||a.sube.has(j)))return dmg*(horLuces(a)?C.coraza:1);
    if((a.luz[i]-=dmg)>0)return dmg*C.debil;
    a.x=[a.x[0],a.x[1]&~(1<<i)];pesPoner(e,"resaca");return dmg*C.debil+e.max*C.rompe; // una luz menos: se rinde un rato
  },zona:true,
  muere(e,a){for(const j of [...a.sube.keys()])horSuelta(e,a,j,6);}
};
const horPega=(e,j,m,emp,sube)=>{ // desde arriba: la mano cae, no la tapa el muro donde uno está parado
  const s=j.st;if(!j.npc&&(s.dashT>0||s.invuln>0))return false;muerde(pesDano(e,m),j,"golpe");
  if(!j.npc&&s.hp>0){const d=pesD(s,e)||1;s.vx+=(s.x-e.x)/d*emp;s.vz+=(s.z-e.z)/d*emp;s.vy=Math.max(s.vy,sube);}return true;
};
// termina un ataque: a veces sigue con otro, de preferencia contra otro jugador; si venía encadenando, descansa más
function horTermina(e,a,C){
  const j=e.obj&&players.includes(e.obj)?e.obj:null;
  if(j&&jefSigue(a,a.fase)){
    for(const q of new Set([jefOtro(e,j,C.olaLargo),j]))if(pesSirve(q)&&!a.sube.has(q)&&horElige(e,a,C,q))return;
    a.seg--;
  }
  const k=jefDescanso(a);a.seg=0;pesListo(e);a.pausa*=k;
}
// la mano si lo tiene cerca; si no, la ola. true si empezó
function horElige(e,a,C,j){
  const st=j.st,d=pesD(st,e),f=Math.abs(ariGiro(-e.g.rotation.y-Math.PI/2,pesHacia(e,st))),y=st.y-groundYAt(st.x,st.z,e.y+0.5)>1?st.y-e.y:0;
  if(d<C.llega&&f<1.9&&y<C.alto&&a.antes!=="alza"){horRemata(a,"mano",3);return pesEmpieza(e,"alza",j);}
  if(y<C.olaAlto&&d<C.olaLargo-4&&f<0.9){horRemata(a,"ola",3);return pesEmpieza(e,"trueno",j);}
  return false;
}
function horBaja(e,C){ // suelta Apretados al frente
  const n=Math.min(C.bajan,C.bajanMax-enemies.filter(o=>o.owner===e).length);
  for(let i=0;i<n;i++)for(const s of [4.6,5.6,6.8]){const [x,z]=horMundo(e,s,(i-(n-1)/2)*3.2),o=spawnZombieAt("apretados",x,z,{lvl:Math.max(1,e.lvl-1),owner:e});if(o){o.g.rotation.y=e.g.rotation.y;break;}}
}
// a dónde apunta: por delante del que va corriendo, más mientras más herida está. Se la engaña cambiando de rumbo
const horMira=(a,C,st)=>{const k=C.adelanta[a.fase-1];return{x:st.x+st.vx*k,z:st.z+st.vz*k};};
// antes de cada ola: lo sigue con la mirada y después se planta
function horAvisa(e,a,dt,dura){const st=e.obj&&e.obj.st,mira=st&&a.t<dura*0.75;if(mira)a.dir=pesHacia(e,horMira(a,PES_T.horapunta,st));pesQuieta(e,dt,mira?a.dir:null,1.3);if(a.t>=dura){pesPoner(e,"ola");a.ya=new Set();}return 0;}
// el anillo nace delante de ella: a quien está lejos por la espalda no le llega
const horAlcanza=(e,C,st)=>{const [x,z]=horMundo(e,HOR_PALMA,0);return Math.hypot(st.x-x,st.z-z)<C.anilloLargo-1;};
const HOR_PALMA=4.5,horAnillo=(C,t,i)=>(t-C.palmas-i*0.7)*C.anillo; // dónde caen las palmas (m adelante) y el radio del anillo i
PES_HACE.horapunta={
  sale(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.sale){pesPoner(e,"anda");a.pausa=1.2;}return 0;},
  hunde(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.hunde)removeEnemy(e);return 0;},
  anda(e,a,dt,C){
    const caza=pesSabe(e),O=OBJ,st=O.j&&O.j.st,hd=Math.hypot(e.home.x-e.x,e.home.z-e.z);e.prov=caza?e.prov:e.prov-dt;
    if(a.vete&&!(caza&&O.seen)){e.state="return";if(hd<3){pesPoner(e,"hunde");return 0;}return pesCamina(e,e.home.x,e.home.z,C.vel,dt);}
    if(hd>e.leash)e.ret=true;else if(e.ret&&hd<12)e.ret=false;
    if(e.ret){e.state="return";return pesCamina(e,e.home.x,e.home.z,C.vel,dt);}
    if(a.sube.size&&a.sube.size>=players.filter(pesSirve).length){e.state="chase";return pesQuieta(e,dt,-e.g.rotation.y-Math.PI/2+Math.sin(a.t*1.3)*0.5);} // todos colgados: se retuerce
    if(caza&&O.seen&&st){
      e.state="chase";const d=O.d,g=pesHacia(e,st),f=Math.abs(ariGiro(-e.g.rotation.y-Math.PI/2,g)),y=st.y-groundYAt(st.x,st.z,e.y+0.5)>1?st.y-e.y:0;
      if(a.pausa<=0){
        if(a.fase>1&&a.caenT<=0&&d<JEF.racimo.alcance){a.caenT=C.cadaCaen;a.caen=true;a.dos=0;pesEmpieza(e,"vomita",O.j);return 0;}
        if(a.baja<=0&&enemies.filter(o=>o.owner===e).length<=C.bajanMax-C.bajan){a.caen=false;pesEmpieza(e,"vomita",O.j);return 0;}
        if(d<C.llega&&f<1.9&&y<C.alto){horRemata(a,"mano",3);pesEmpieza(e,"alza",O.j);return 0;}
        if(y<C.olaAlto&&d<C.olaLargo-4&&f<0.9){horRemata(a,"ola",3);pesEmpieza(e,"trueno",O.j);return 0;}
        if(a.ladoT<=0&&f>=0.9&&y<C.anilloAlto&&horAlcanza(e,C,st)){a.ladoT=C.palmas+C.anilloLargo/C.anillo+C.lado[a.fase-1];horRemata(a,"palma",1);pesEmpieza(e,"palmas",O.j);return 0;} // le dan vueltas por el lado: golpea el suelo con las dos manos y el anillo sale para todos lados
      }
      return d<(y>C.olaAlto?5.5:6.5)?pesQuieta(e,dt,g):pesCamina(e,st.x,st.z,C.vel,dt);
    }
    if(caza)return pesCamina(e,e.lastX,e.lastZ,C.vel*0.8,dt);
    e.state="wander";wander(e,1);if(!_wm[0]&&!_wm[1])return pesQuieta(e,dt);return pesCamina(e,e.x+_wm[0]*4,e.z+_wm[1]*4,C.anda,dt);
  },
  trueno(e,a,dt,C){return horAvisa(e,a,dt,C.trueno*(horFuria(a)?0.85:1));},
  trueno2(e,a,dt,C){return horAvisa(e,a,dt,C.trueno2);},
  ola(e,a,dt,C){
    pesQuieta(e,dt);const [f,w]=horOla(C,a.t),v=horVar(a),paso=v===2?C.pasillo:0;
    if(f<C.olaLargo+2)for(const j of pesBlancos(e.x,e.z,f+3)){const [p,q]=pesRel(e,j.st.x,j.st.z);
      if(!a.ya.has(j)&&p>f-3&&p<f+0.5&&Math.abs(q)<w&&Math.abs(q)>=paso&&j.st.y<groundYAt(e.x,e.z)+C.olaAlto&&pesPega(e,j,C.ola,13,6)){a.ya.add(j);pesBota(j,0.8);}}
    if(f>=C.olaLargo+2){const otra=!a.rep&&(v===1||v===2&&horFuria(a));a.rep=1;pesPoner(e,otra?"trueno2":"resaca");}return 0;
  },
  resaca(e,a,dt,C){pesQuieta(e,dt);if(a.t>=horResaca(e))pesListo(e);return 0;},
  alza(e,a,dt,C){
    const st=e.obj&&e.obj.st;if(st&&a.t<C.alza*0.7){const m=horMira(a,C,st);a.dir=pesHacia(e,m);const [p,q]=pesRel(e,m.x,m.z),d=Math.hypot(p,q)||1,k=Math.min(1,C.llega/d);a.x=[horPunto(q<0?0:1,p*k,q*k,Math.max(0,st.y-e.y)),a.x[1]];}
    pesQuieta(e,dt,a.t<C.alza*0.7?a.dir:null,1.1);if(a.t>=C.alza){pesPoner(e,"manotazo");}return 0;
  },
  manotazo(e,a,dt,C){
    pesQuieta(e,dt);if(a.t>=C.pega&&!a.ya){a.ya=1;const [,p,q,h]=horLugar(a.x[0]),[x,z]=horMundo(e,p,q);
      for(const j of pesBlancos(x,z,C.palma))if(Math.abs(j.st.y-e.y-h)<2&&!a.sube.has(j)&&horPega(e,j,C.aplasta,9,4))pesBota(j,0.6);}
    if(a.t>=C.manotazo+0.5){const v=horVar(a);if(v)pesPoner(e,v===1?"barre":"palmas");else horTermina(e,a,C);}return 0;
  },
  barre(e,a,dt,C){ // la misma mano vuelve a ras de suelo, por todo el frente
    pesQuieta(e,dt);if(a.t>=C.barre&&a.t<C.barre+0.3){a.ya=a.ya||new Set();
      for(const j of pesBlancos(e.x,e.z,C.barreLargo)){const s=j.st,[p]=pesRel(e,s.x,s.z);if(p>0&&!a.ya.has(j)&&!a.sube.has(j)&&s.y-groundYAt(s.x,s.z,s.y)<C.barreAlto&&s.y-e.y<2&&pesPega(e,j,C.barreDano,10,4)){a.ya.add(j);pesBota(j,0.6);}}}
    if(a.t>=C.barre+0.9)horTermina(e,a,C);return 0;
  },
  palmas(e,a,dt,C){ // las dos manos: anillo por el suelo; en la furia, dos
    pesQuieta(e,dt);const n=horFuria(a)?2:1,[x,z]=horMundo(e,HOR_PALMA,0);a.ya=a.ya||[new Set(),new Set()];
    for(let i=0;i<n;i++){const r=horAnillo(C,a.t,i);if(r<0||r>C.anilloLargo)continue;
      for(const j of pesBlancos(x,z,r+1)){const s=j.st,d=Math.hypot(s.x-x,s.z-z);if(Math.abs(d-r)<0.8&&!a.ya[i].has(j)&&!a.sube.has(j)&&s.y-groundYAt(s.x,s.z,s.y)<C.anilloAlto&&s.y-e.y<2.5&&pesPega(e,j,C.anilloDano,8,5)){a.ya[i].add(j);pesBota(j,0.5);}}}
    if(a.t>=C.palmas+(n-1)*0.7+C.anilloLargo/C.anillo)horTermina(e,a,C);return 0;
  },
  despierta(e,a,dt,C){ // el grito: aparta a los que tiene encima y llama a los suyos
    pesQuieta(e,dt);if(a.t>=C.despierta*0.5&&!a.ya){a.ya=1;for(const j of [...a.sube.keys()])horSuelta(e,a,j,11);for(const j of pesBlancos(e.x,e.z,9))if(!j.npc){const s=j.st,d=pesD(s,e)||1;s.vx+=(s.x-e.x)/d*12;s.vz+=(s.z-e.z)/d*12;s.vy=Math.max(s.vy,4);}horBaja(e,C);}
    if(a.t>=C.despierta){pesListo(e);a.pausa=0.8;}return 0;
  },
  vomita(e,a,dt,C){
    pesQuieta(e,dt);
    if(a.caen){if(a.dos<a.fase&&a.t>=C.vomita*0.4+a.dos*JEF.racimo.cada){a.dos++;jefRacimo(e,pesDano(e,C.caen),"escombro");}if(a.t>=C.vomita*0.4+a.fase*JEF.racimo.cada)horTermina(e,a,C);return 0;}
    if(a.t>=C.vomita*0.7&&!a.ya){a.ya=1;a.baja=C.cadaBaja;horBaja(e,C);}
    if(a.t>=C.vomita)pesListo(e);return 0;
  },
  sacude(e,a,dt,C){
    pesQuieta(e,dt);if(a.t>=C.sacude&&!a.ya){a.ya=1;for(const j of [...a.sube.keys()]){pesAbre(j.st);hurt(pesDano(e,C.cae),j);horSuelta(e,a,j,11);}}
    if(a.t>=C.sacude+0.6)pesListo(e);return 0;
  }
};

/* ---- las horas punta ---- sale una vez en cada una, si hay alguien cerca de la boca del metro */
const HOR_SOLO={};const horPunta=()=>{const h=((pesHora()%24)+24)%24;return PES_T.horapunta.horas.findIndex(([a,b])=>h>=a&&h<b);};
function horaPuntaPaso(dt){
  const S=redMundo?(redMundo.hor||(redMundo.hor={})):HOR_SOLO,C=PES_T.horapunta;if(PES_PR.k||(redMundo?redMundo.prueba:typeof AVZ!=="undefined"&&AVZ.prueba))return;
  const e=enemies.find(o=>o.jx==="horapunta"&&o.hp>0),n=horPunta(),[x,z]=C.boca,hay=players.some(j=>!j.st.pm&&Math.hypot(j.st.x-x,j.st.z-z)<C.cerca);
  if(S.ya===undefined)S.ya=n>=0; // si la partida parte en plena hora punta, esa se la salta: nadie alcanza a estar listo
  if(n<0){S.ya=false;if(e)e.pes.vete=true;return;}
  if(torreEnVela()){S.ya=true;if(e)e.pes.vete=true;}
  if(e){S.solo=hay?0:(S.solo||0)+dt;if(S.solo>40&&!(e.prov>0)){removeEnemy(e);S.ya=false;S.solo=0;}return;}
  if(S.ya||!hay||jefesEsperan()||(S.espera=(S.espera??6)-dt)>0)return;S.espera=6;
  const o=spawnZombieAt("horapunta",x,z,{lvl:Math.max(5,...players.map(j=>j.prog.lvl)),forzar:true});if(o){S.ya=true;o.g.rotation.y=-Math.PI/2;}
}
pesEnchufa("horapunta");JEFX.horapunta.noche=horaPuntaPaso;

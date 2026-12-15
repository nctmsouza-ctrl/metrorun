/* Metrorunners · js/juego/pesadillas-horapunta.js — reglas de La Hora Punta, la Pesadilla coloso: una ola de 12 m hecha de cientos de pasajeros fundidos.
   Sale de la boca del metro a las horas punta (7 a 9 y 18 a 20) y se vuelve a hundir cuando terminan. Una sola por hora punta.
     trueno → ola   ruido de tren y viento hacia ella; después una ola de gente barre la calle: hay que subirse a algo o ponerse detrás de un muro
     alza → manotazo  aplasta un punto: a los que tiene cerca y a los que están arriba, hasta un segundo piso
     vomita         suelta Apretados
     resaca         después de la ola queda rendida, con el hueco abierto
     sacude         se quita de encima a los que se le treparon
   Punto débil: las tres luces de cabina, adentro. Se les puede dar cuando abre el hueco (trueno, resaca) o trepándole: se salta contra los fierros de la
   espalda y uno queda colgado al lado de las luces; saltar de nuevo suelta. Cada luz rota le duele mucho y la deja rendida.
   a.x[0]: brazo y lugar del manotazo (horPunto) · a.x[1]: luces enteras (1, 2 y 4). Corre igual jugando solo y en el servidor.
   Script clásico: va después de pesadillas-grandes.js; cuerpo y sonido, en pesadillas-horapunta-vista.js. */
"use strict";
Object.assign(PES_T,{
  horapunta:{grande:true,jefe:"La Hora Punta",vida:150,vel:2.6,anda:1.3,giro:0.75,arranque:2.5,r:1.7,h:3.6,blanco:2.7,caja:[2.6,2.9,0,11.4],xp:20,kb:0,debil:1.5,ver:60,pausa:[1.6,2.8],seVe:300,
    sale:4,hunde:4,trueno:1.8,olaVel:15,olaLargo:40,olaAncho:[3.6,6.8],olaAlto:2.1,ola:2.6,resaca:4.6,
    alza:1.3,manotazo:0.6,pega:0.18,palma:2.7,llega:8.5,aplasta:2.8,alto:9,vomita:1.5,bajan:2,bajanMax:6,cadaBaja:20,
    coraza:0.6,luz:0.045,rompe:0.13,sube:1.7,cuelga:6.5,sacude:1.2,cae:1.4,
    boca:[20,-8],cerca:140,leash:85,horas:[[7,9],[18,20]]}
});
Object.assign(PES.tope,{horapunta:1});Object.assign(PES.prueba,{horapunta:1});
PES_ACC.push("sale","hunde","trueno","ola","resaca","alza","manotazo","vomita","sacude","estrena","disputa");

/* ---- lugar del manotazo, en medios metros desde su cuerpo: [brazo, adelante, a su derecha, alto] en un solo número para la red ---- */
const horPunto=(lado,p,q,h)=>lado+2*(clamp(Math.round((p+16)*2),0,63)+64*(clamp(Math.round((q+16)*2),0,63)+64*clamp(Math.round(h*2),0,31)));
const horLugar=n=>{const v=n>>1;return[n&1,(v&63)/2-16,(v>>6&63)/2-16,(v>>12)/2];};
const horMundo=(e,p,q)=>{const g=-e.g.rotation.y-Math.PI/2,c=Math.cos(g),s=Math.sin(g);return[e.x+c*p-s*q,e.z+s*p+c*q];};
const HOR_ABRE=["trueno","ola","resaca","vomita"]; // con el hueco abierto, a las luces se les puede dar desde el suelo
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
    const s=j.st;if(a.sube.has(j)||a.noSube.has(j)||s.agT>0||s.onGround||!pesSirve(j))continue;
    const [p,q]=pesRel(e,s.x,s.z),y=s.y-e.y;if(p>-5&&p<-2&&Math.abs(q)<1.7&&y>0.35&&y<8.5){s.zafa=false;a.sube.set(j,{t:C.sube*clamp((y-1.4)/9,0,0.45)});}
  }
  for(const [j,S] of a.sube){
    if(!players.includes(j)||!pesSirve(j)){a.sube.delete(j);if(players.includes(j))pesAlarga(j);continue;}
    if(abajo){horSuelta(e,a,j,6);continue;}
    const s=j.st;if(s.zafa&&S.t>0.35){horSuelta(e,a,j,7);continue;}s.zafa=false;S.t+=dt;
    const [p,q,y]=horDonde(C,S.t),[x,z]=horMundo(e,p,q);
    Object.assign(s,{x,z,y:Math.max(e.y+y,groundYAt(x,z)),vx:0,vy:0,vz:0,agT:0.12,onGround:false});
    if(S.t>C.sube+C.cuelga&&(a.acc==="anda"||a.acc==="resaca"))pesPoner(e,"sacude");
  }
}

PES_ES.horapunta={
  nace(e,a,C){a.x=[0,7];a.luz=[0,0,0].map(()=>e.max*C.luz);a.sube=new Map();a.noSube=new Map();a.baja=8;a.vete=false;e.leash=C.leash;a.pausa=1;pesPoner(e,"sale");},
  paso(e,C,a,dt){a.baja-=dt;horTrepa(e,C,a,dt);if(a.acc!=="sale"&&a.acc!=="hunde")pesEstorba(e,C);},
  golpe(e,a,dmg,z,j,C){
    if(j&&j.st&&!j.npc){e.lastX=j.st.x;e.lastZ=j.st.z;}
    if(a.acc==="sale"||a.acc==="hunde")return dmg*0.25;
    const i=z-1;if(!z||!(a.x[1]&1<<i)||!(HOR_ABRE.includes(a.acc)||a.sube.has(j)))return dmg*(a.x[1]?C.coraza:1);
    if((a.luz[i]-=dmg)>0)return dmg*C.debil;
    a.x=[a.x[0],a.x[1]&~(1<<i)];pesPoner(e,"resaca");return dmg*C.debil+e.max*C.rompe; // una luz menos: se rinde un rato
  },zona:true,
  muere(e,a){for(const j of [...a.sube.keys()])horSuelta(e,a,j,6);}
};
const horPega=(e,j,m,emp,sube)=>{ // desde arriba: la mano cae, no la tapa el muro donde uno está parado
  const s=j.st;if(!j.npc&&(s.dashT>0||s.invuln>0))return false;hurt(pesDano(e,m),j);
  if(!j.npc&&s.hp>0){const d=pesD(s,e)||1;s.vx+=(s.x-e.x)/d*emp;s.vz+=(s.z-e.z)/d*emp;s.vy=Math.max(s.vy,sube);}return true;
};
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
        if(a.baja<=0&&enemies.filter(o=>o.owner===e).length<=C.bajanMax-C.bajan)return pesEmpieza(e,"vomita",O.j)?0:0;
        if(d<C.llega&&f<1.9&&y<C.alto)return pesEmpieza(e,"alza",O.j)?0:0;
        if(y<C.olaAlto&&d<C.olaLargo-4&&f<0.9)return pesEmpieza(e,"trueno",O.j)?0:0;
      }
      return d<(y>C.olaAlto?5.5:6.5)?pesQuieta(e,dt,g):pesCamina(e,st.x,st.z,C.vel,dt);
    }
    if(caza)return pesCamina(e,e.lastX,e.lastZ,C.vel*0.8,dt);
    e.state="wander";wander(e,1);if(!_wm[0]&&!_wm[1])return pesQuieta(e,dt);return pesCamina(e,e.x+_wm[0]*4,e.z+_wm[1]*4,C.anda,dt);
  },
  trueno(e,a,dt,C){const st=e.obj&&e.obj.st;if(st&&a.t<C.trueno*0.75)a.dir=pesHacia(e,st);pesQuieta(e,dt,a.t<C.trueno*0.75?a.dir:null,1.3);if(a.t>=C.trueno){pesPoner(e,"ola");a.ya=new Set();}return 0;},
  ola(e,a,dt,C){
    pesQuieta(e,dt);const [f,w]=horOla(C,a.t);
    if(f<C.olaLargo+2)for(const j of pesBlancos(e.x,e.z,f+3)){const [p,q]=pesRel(e,j.st.x,j.st.z);
      if(!a.ya.has(j)&&p>f-3&&p<f+0.5&&Math.abs(q)<w&&j.st.y<groundYAt(e.x,e.z)+C.olaAlto&&pesPega(e,j,C.ola,13,6)){a.ya.add(j);pesBota(j,0.8);}}
    if(f>=C.olaLargo+2)pesPoner(e,"resaca");return 0;
  },
  resaca(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.resaca)pesListo(e);return 0;},
  alza(e,a,dt,C){
    const st=e.obj&&e.obj.st;if(st&&a.t<C.alza*0.7){a.dir=pesHacia(e,st);const [p,q]=pesRel(e,st.x,st.z),d=Math.hypot(p,q)||1,k=Math.min(1,C.llega/d);a.x=[horPunto(q<0?0:1,p*k,q*k,Math.max(0,st.y-e.y)),a.x[1]];}
    pesQuieta(e,dt,a.t<C.alza*0.7?a.dir:null,1.1);if(a.t>=C.alza){pesPoner(e,"manotazo");}return 0;
  },
  manotazo(e,a,dt,C){
    pesQuieta(e,dt);if(a.t>=C.pega&&!a.ya){a.ya=1;const [,p,q,h]=horLugar(a.x[0]),[x,z]=horMundo(e,p,q);
      for(const j of pesBlancos(x,z,C.palma))if(Math.abs(j.st.y-e.y-h)<2&&!a.sube.has(j)&&horPega(e,j,C.aplasta,9,4))pesBota(j,0.6);}
    if(a.t>=C.manotazo+0.5)pesListo(e);return 0;
  },
  vomita(e,a,dt,C){
    pesQuieta(e,dt);if(a.t>=C.vomita*0.7&&!a.ya){a.ya=1;a.baja=C.cadaBaja;
      for(let i=0;i<C.bajan;i++)for(const s of [4.6,5.6,6.8]){const [x,z]=horMundo(e,s,(i-(C.bajan-1)/2)*3.2),o=spawnZombieAt("apretados",x,z,{lvl:Math.max(1,e.lvl-1),owner:e});if(o){o.g.rotation.y=e.g.rotation.y;break;}}}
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
  if(e){S.solo=hay?0:(S.solo||0)+dt;if(S.solo>40&&!(e.prov>0)){removeEnemy(e);S.ya=false;S.solo=0;}return;}
  if(S.ya||!hay||(S.espera=(S.espera??6)-dt)>0)return;S.espera=6;
  const o=spawnZombieAt("horapunta",x,z,{lvl:Math.max(5,...players.map(j=>j.prog.lvl)),forzar:true});if(o){S.ya=true;o.g.rotation.y=-Math.PI/2;}
}
pesEnchufa("horapunta");JEFX.horapunta.noche=horaPuntaPaso;

/* Metrorunners · js/juego/pesadillas-grandes.js — reglas de las Pesadillas grandes (lo común está en pesadillas.js; cuerpo y sonido, en pesadillas-grandes-vista.js).
   recorrido  la micro que no para: anda siempre la misma ruta por Pajaritos y 5 de Abril, se detiene en los paraderos y suelta Apretados. Si te ve: chirrido de
              frenos y surcos en el asfalto → embestida en línea; coletazo al que está atrás; puertas que atrapan al que está al lado. Al frenar abre las tapas y
              deja a la vista el corazón-motor (×2,5): fuera de ese rato el motor no es punto débil
   camilla    tres pacientes fundidos en una sola camilla. No alcanzaban las camas: comparten esa y se la pelean. Cada pocos segundos gana otro, y con eso cambia todo: el de las piernas nuevas (se las cortaron
              por la diabetes) está feliz de volver a andar: si nadie lo molesta se para a mirárselas, zapatea y salta; si te ve, persigue
              bailando y gira a patadas; el viejo frena, recula y se defiende con las sondas; el que tiene miedo chilla y huye en zigzag chocando con todo.
              Las sondas enganchan, tiran y pinchan: lento y borroso un rato. Puntos débiles: las tres cabezas y las dos bolsas de suero
   Corre igual jugando solo y en el servidor. Script clásico: va después de pesadillas-mentes.js. */
"use strict";
// caja: medio ancho, medio largo, abajo y arriba (m): los tiros y el cuerpo usan esta caja girada, no un cilindro · grande: casi no la mueven los golpes y no se duerme
Object.assign(PES_T,{
  recorrido:{grande:true,vida:58,vel:5.6,anda:4.2,giro:1.5,arranque:5,r:1.5,h:3.6,blanco:2.2,caja:[1.5,4.7,0.8,4.4],xp:9,kb:0.02,debil:2.5,ver:38,pausa:[0.9,1.8],
    parada:4,baja:1.2,bajan:2,bajanMax:4,enojo:12,lejos:75,
    chirrido:1.45,embiste:34,embisteVel:18,dano:3,frenado:3.2,aturde:4.6,cola:1.1,barre:0.5,colaDano:2,colaLlega:6.6,abre:1.1,abreLlega:4.4,traga:2.8,muerde:0.7,mordida:0.7,forcejeo:5,suelta:0.03,
    cerca:130,nace:[65,110],vuelve:420},
  camilla:{grande:true,vida:26,vel:4.5,anda:1.5,giro:2.8,r:0.95,h:2.7,blanco:1.3,caja:[1.05,2.6,0.3,3.1],xp:6,kb:0.05,debil:2,ver:28,pausa:[1.3,2.3],
    turno:[6,9.5],desmaya:0.09,suero:0.05,
    tensa:1.2,alcance:10,cono:0.75,lanza:0.3,jala:0.9,pincha:0.6,enganche:0.6,dano:1.5,mareo:4.5,
    disputa:1.7,estrena:5.6,estrenaOye:9,brinca:1,gira:1,giraVel:6.5,giraLlega:3.1,patada:1.8,chilla:1,espanto:3.4,espantoVel:7.8,atropella:1.8,choca:1.5}
});
Object.assign(PES.tope,{camilla:1,recorrido:1});Object.assign(PES.prueba,{camilla:1,recorrido:1});PES.corta.push("brinca","tensa");
PES_ACC.push("parada","chirrido","embiste","frenado","cola","barre","abre","traga","tensa","lanza","jala","pincha","brinca","gira","chilla","espanto","choca");

/* ---- cuerpo grande ---- dónde está (x,z) visto desde e: [adelante, a su derecha] */
const pesRel=(e,x,z)=>{const g=-e.g.rotation.y-Math.PI/2,c=Math.cos(g),s=Math.sin(g),dx=x-e.x,dz=z-e.z;return[dx*c+dz*s,dz*c-dx*s];};
// nadie queda metido dentro: lo corre hacia el costado más cercano
function pesEstorba(e,C){
  const [a,l]=C.caja;for(const j of players){const s=j.st;if(s.agT>0||!pesSirve(j)||s.y>e.y+C.h||s.y<e.y-2)continue;
    const [p,q]=pesRel(e,s.x,s.z);if(Math.abs(p)>l+0.3||Math.abs(q)>a+0.3)continue;const g=-e.g.rotation.y-Math.PI/2,c=Math.cos(g),w=Math.sin(g);
    const lado=a+0.32-Math.abs(q)<l+0.32-Math.abs(p),m=Math.min(0.16,lado?a+0.32-Math.abs(q):l+0.32-Math.abs(p))*Math.sign((lado?q:p)||1),x=s.x+(lado?-w:c)*m,z=s.z+(lado?c:w)*m;
    if(!pointInBox(x,s.y+0.9,z,0.3)){s.x=x;s.z=z;}}
}
// rayo contra la caja girada de e; distancia o -1
function rayoCaja(e,ox,oy,oz,dx,dy,dz,m){
  const [a,l,y0,y1]=e.caja,g=-e.g.rotation.y-Math.PI/2,c=Math.cos(g),s=Math.sin(g),X=ox-e.x,Z=oz-e.z,Y=e.y+(e.air||0);let t0=0,t1=1e9;
  for(const [o,d,n,x] of [[X*c+Z*s,dx*c+dz*s,-l-m,l+m],[Z*c-X*s,dz*c-dx*s,-a-m,a+m],[oy-Y,dy,y0-m,y1+m]]){
    if(Math.abs(d)<1e-9){if(o<n||o>x)return-1;continue;}const p=(n-o)/d,q=(x-o)/d;t0=Math.max(t0,Math.min(p,q));t1=Math.min(t1,Math.max(p,q));if(t0>t1)return-1;}
  return t0;
}
const pesAlarga=j=>{j.st.agT=0;j.st.zafa=false;};

/* ================= El Recorrido ================= */
// la ruta, de punta a punta y de vuelta; los paraderos van en la misma ruta. Calculada con 2,6 m libres a cada lado
const PES_REC=typeof MAIPU_REAL_ON!=="undefined"&&MAIPU_REAL_ON?
  {ruta:[[-224,20],[26,20],[-4,14],[-4,-154],[28,-158],[-4,-156],[-4,-22],[20,-18],[24,-6],[26,20],[224,20],[26,20],[8,20],[8,124],[14,170],[28,224],[14,170],[8,124],[8,20]],paradas:[[-120,20],[-60,20],[86,20],[160,20],[8,64],[8,101],[-4,-60]]}:
  {ruta:[[-250,10],[-2,10],[-4,-46],[-4,-202],[-4,-28],[0,10],[228,10],[0,10],[4,48],[4,248],[4,48],[0,10]],paradas:[[-120,10],[-60,10],[86,10],[160,10],[4,70],[4,160],[-4,-90]]};
const REC_SOLO={};const recEstado=()=>redMundo?(redMundo.rec||(redMundo.rec={})):REC_SOLO;
const recorridoVivo=()=>enemies.find(e=>e.jx==="recorrido"&&e.hp>0)||null;
function recMasCerca(x,z){let m=1e9,r=null;PES_REC.ruta.forEach((p,i)=>{const q=PES_REC.ruta[(i+1)%PES_REC.ruta.length],L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,t=clamp(((x-p[0])*(q[0]-p[0])+(z-p[1])*(q[1]-p[1]))/L/L,0,1),X=p[0]+(q[0]-p[0])*t,Z=p[1]+(q[1]-p[1])*t,d=Math.hypot(x-X,z-Z);if(d<m){m=d;r={x:X,z:Z,i:(i+1)%PES_REC.ruta.length,d};}});return r;}
// hay uno solo en el mapa: llega por la avenida cuando alguien anda cerca de la ruta
function recorridoPaso(dt){
  const S=recEstado(),C=PES_T.recorrido,e=recorridoVivo();if(PES_PR.k||(redMundo?redMundo.prueba:typeof AVZ!=="undefined"&&AVZ.prueba))return;
  const L=players.filter(j=>!j.st.pm&&pesSirve(j));
  if(e){S.solo=L.some(j=>pesD(j.st,e)<C.cerca*1.35)?0:(S.solo||0)+dt;if(S.solo>25){S.solo=0;S.espera=30;removeEnemy(e);}return;}
  if((S.espera=(S.espera??40)-dt)>0)return;S.espera=3;
  for(const j of L){if(recMasCerca(j.st.x,j.st.z).d>60)continue;
    const R=PES_REC.ruta,n=R.length,k0=simRnd()*n|0;for(let q=0;q<n;q++){const i=(k0+q)%n,p=R[i],o=R[(i+1)%n];for(let t=0.05;t<1;t+=0.1){const x=p[0]+(o[0]-p[0])*t,z=p[1]+(o[1]-p[1])*t,d=Math.min(...L.map(v=>Math.hypot(v.st.x-x,v.st.z-z)));
      if(d<C.nace[0]||d>C.nace[1])continue;const E=spawnZombieAt("recorrido",x,z,{lvl:Math.max(3,...L.map(v=>v.prog.lvl)),forzar:true});E.pes.i=(i+1)%n;E.g.rotation.y=-Math.atan2(o[1]-z,o[0]-x)-Math.PI/2;return;}}}
}
PES_ES.recorrido={
  nace(e,a){a.x=[0,0];a.i=recMasCerca(e.x,e.z).i;a.enojo=0;a.ult=-1;e.leash=1e9;},
  paso:pesEstorba,
  golpe(e,a,dmg,z,j,C){
    a.enojo=C.enojo;if(j&&j.st){e.lastX=j.st.x;e.lastZ=j.st.z;}
    if(a.preso&&j!==a.preso&&(a.suelta=(a.suelta||0)+dmg)>e.max*C.suelta)recEscupe(e,a);
    return z&&(a.acc==="frenado"||a.acc==="aturdido")&&a.t>0.35?dmg*C.debil:dmg;
  },zona:true,
  muere(e,a){if(a.preso)pesAlarga(a.preso);recEstado().espera=PES_T.recorrido.vuelve;}
};
function recEscupe(e,a){const q=a.preso;a.preso=null;a.forc=a.suelta=0;if(q){pesAlarga(q);const g=-e.g.rotation.y-Math.PI/2,l=a.x[1]===2?1:-1;q.st.vx=-Math.sin(g)*l*9;q.st.vz=Math.cos(g)*l*9;q.st.vy=5;q.st.invuln=Math.max(q.st.invuln,0.8);}pesPoner(e,"recupera");}
const recGira=(e,a,dt,C)=>{const st=e.obj&&e.obj.st;if(st)a.dir=ariAdelanta(e,st,0.3);pesQuieta(e,dt,a.dir,1.9);};
PES_HACE.recorrido={
  anda(e,a,dt,C){
    const caza=pesSabe(e),O=OBJ,st=O.j&&O.j.st;a.enojo-=dt;if(O.seen&&!O.fuera&&pesSirve(O.j)&&!inSafe(st.x,st.z))a.enojo=Math.max(a.enojo,C.enojo*0.6);
    const r=recMasCerca(e.x,e.z);if(a.enojo>0&&r.d>C.lejos)a.enojo=0;
    if(a.enojo>0&&(O.seen||st&&!O.fuera&&O.d<13&&pesSirve(O.j)&&!tapado(e.x,e.y+3,e.z,st.x,st.y+1.2,st.z))){ // enojado siente también al que tiene pegado atrás
      e.state="chase";const d=O.d,[p,q]=pesRel(e,st.x,st.z),f=Math.abs(Math.atan2(q,p)),bajo=st.y-e.y<3.4;
      if(a.pausa<=0&&bajo){
        if(p<-1.5&&p>-C.colaLlega-3&&Math.abs(q)<4.5)return pesEmpieza(e,"cola",O.j)?0:0;
        if(Math.abs(p)<2.8&&Math.abs(q)<C.abreLlega){a.x[1]=q>0?2:1;return pesEmpieza(e,"abre",O.j)?0:0;}
        if(f<0.6&&d<C.embiste-2)return pesEmpieza(e,"chirrido",O.j)?0:0;
      }
      if(d<9&&f>1)return pesCamina(e,e.x+Math.cos(-e.g.rotation.y-Math.PI/2)*8,e.z+Math.sin(-e.g.rotation.y-Math.PI/2)*8,C.vel*0.45,dt,pesHacia(e,st)); // toma distancia mientras gira
      return d<6?pesQuieta(e,dt,pesHacia(e,st)):pesCamina(e,st.x,st.z,C.vel,dt);
    }
    if(a.enojo>0&&caza)return pesCamina(e,e.lastX,e.lastZ,C.vel*0.8,dt);
    // su ruta
    e.state="wander";let n=PES_REC.ruta[a.i];if(r.d>12&&!(a.vuelve>0)){a.i=r.i;n=[r.x,r.z];if(Math.hypot(n[0]-e.x,n[1]-e.z)<14)a.vuelve=8;}a.vuelve=(a.vuelve||0)-dt;
    if(Math.hypot(n[0]-e.x,n[1]-e.z)<3.2)a.i=(a.i+1)%PES_REC.ruta.length;
    const k=PES_REC.paradas.findIndex(v=>Math.hypot(v[0]-e.x,v[1]-e.z)<3.4);if(k<0){if(a.ult>=0&&Math.hypot(PES_REC.paradas[a.ult][0]-e.x,PES_REC.paradas[a.ult][1]-e.z)>9)a.ult=-1;}else if(k!==a.ult){a.ult=k;pesPoner(e,"parada");return 0;}
    return pesCamina(e,n[0],n[1],C.anda,dt);
  },
  parada(e,a,dt,C){ // abre las puertas y bajan Apretados
    pesQuieta(e,dt);if(a.t>=C.baja&&!a.ya){a.ya=1;
      if(distJugadores(e.x,e.z)<60)for(let i=0;i<C.bajan&&enemies.filter(o=>o.owner===e).length<C.bajanMax;i++){const l=i%2?1:-1,g=-e.g.rotation.y-Math.PI/2;
        for(const s of [2.9,3.6,4.4]){const o=spawnZombieAt("apretados",e.x-Math.sin(g)*l*s+Math.cos(g)*0.8,e.z+Math.cos(g)*l*s+Math.sin(g)*0.8,{lvl:e.lvl,owner:e});if(o){o.g.rotation.y=-Math.atan2(Math.cos(g)*l,-Math.sin(g)*l)-Math.PI/2;break;}}}}
    if(a.t>=C.parada)pesPoner(e,"anda");return 0;
  },
  chirrido(e,a,dt,C){if(a.t<C.chirrido*0.75)recGira(e,a,dt,C);else pesQuieta(e,dt);if(a.t>=C.chirrido){a.dir=-e.g.rotation.y-Math.PI/2;a.rec=0;pesPoner(e,"embiste");a.ya=new Set();}return 0;},
  embiste(e,a,dt,C){
    const c=Math.cos(a.dir),s=Math.sin(a.dir),V=C.embisteVel*Math.min(1,0.35+a.t*1.9),k=pesMueve(e,c*V,s*V,dt);a.rec+=V*k*dt;
    for(const j of pesAlFrente(e,a.dir,5.2,1.9))if(!a.ya.has(j)&&pesPega(e,j,C.dano,13,6)){a.ya.add(j);pesBota(j,0.6);}
    if(k<0.4&&a.t>0.15){pesPoner(e,"aturdido");return 0;} // contra un edificio: queda más rato con el motor a la vista
    const st=e.obj&&e.obj.st;if(a.rec>=C.embiste||st&&(st.x-e.x)*c+(st.z-e.z)*s<-3){a.v0=V;pesPoner(e,"frenado");}return V;
  },
  frenado(e,a,dt,C){const V=(a.v0||0)*Math.max(0,1-a.t/0.8)**1.4;if(V>0.3)pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt);else pesQuieta(e,dt);if(a.t>=C.frenado)pesListo(e);return V;},
  aturdido(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.aturde)pesListo(e);return 0;},
  cola(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.cola){pesPoner(e,"barre");a.ya=new Set();}return 0;},
  barre(e,a,dt,C){pesQuieta(e,dt);if(a.t>0.12)for(const j of pesBlancos(e.x,e.z,C.colaLlega+3)){const [p,q]=pesRel(e,j.st.x,j.st.z);if(p<-1.6&&p>-C.colaLlega-1.8&&Math.abs(q)<4.8&&j.st.y<e.y+1.1&&!a.ya.has(j)&&pesPega(e,j,C.colaDano,11,5)){a.ya.add(j);pesBota(j,0.5);}}if(a.t>=C.barre)pesListo(e);return 0;},
  abre(e,a,dt,C){
    pesQuieta(e,dt);if(a.t<C.abre)return 0;const l=a.x[1]===2?1:-1,q=pesBlancos(e.x,e.z,7).find(j=>{const [p,w]=pesRel(e,j.st.x,j.st.z);return Math.abs(p)<3&&w*l>0&&w*l<C.abreLlega&&Math.abs(j.st.y-e.y)<2.4;});
    if(q&&pesPega(e,q,C.mordida)&&!q.npc){a.preso=q;a.forc=a.suelta=0;a.pica=C.muerde;q.st.zafa=false;pesPoner(e,"traga");}else pesPoner(e,"recupera");return 0;
  },
  traga(e,a,dt,C){ // entre las hojas de la puerta
    const q=a.preso;if(!q||!players.includes(q)||!pesSirve(q)){if(q)pesAlarga(q);a.preso=null;pesPoner(e,"recupera");return 0;}
    const g=-e.g.rotation.y-Math.PI/2,c=Math.cos(g),s=Math.sin(g),l=a.x[1]===2?1:-1,v=pesMueve(e,c*1.6,s*1.6,dt)*1.6;Object.assign(q.st,{x:e.x+c*0.9-s*l*1.35,z:e.z+s*0.9+c*l*1.35,y:e.y+1.1,vx:0,vy:0,vz:0,agT:0.12});
    if(q.st.zafa){q.st.zafa=false;a.forc+=(q.vocacion||q.prog.voc)==="atleta"?3:1;}
    if((a.pica-=dt)<=0){a.pica=C.muerde;pesAbre(q.st);muerde(pesDano(e,C.mordida),q,"mordida");}
    if(a.forc>=C.forcejeo||a.t>=C.traga)recEscupe(e,a);return v;
  },
  recupera(e,a,dt){pesQuieta(e,dt);if(a.t>=0.9)pesListo(e);return 0;}
};

/* ================= La Camilla ================= */
const CAM_FELIZ=0,CAM_VIEJO=1,CAM_MIEDO=2; // quién manda: a.x[0] · a.x[1]: bolsas enteras (1 y 2) + 4 × (número del enganchado + 1)
const camBolsas=a=>a.x[1]&3;
function camTurno(e,a,C,k){a.x=[k??(a.x[0]+1+(simRnd()*2|0))%3,a.x[1]];a.turT=simRR(...C.turno);a.caeT=0;a.estT=simRR(1.2,2.6);a.pausa=Math.min(a.pausa,1.1);}
function camSuelta(e,a){const q=a.preso;a.preso=null;a.x=[a.x[0],camBolsas(a)];if(q&&!q.npc)pesAlarga(q);}
PES_ES.camilla={
  nace(e,a,C){a.x=[simRnd()*3|0,3];a.bol=[e.max*C.suero,e.max*C.suero];a.turT=simRR(...C.turno);a.caeT=0;a.estT=simRR(1,3);a.fase=simRnd()*6;},
  paso(e,C,a,dt){pesEstorba(e,C);a.fase+=dt;if((a.turT-=dt)<=0&&a.acc==="anda"){a.sig=(a.x[0]+1+(simRnd()*2|0))%3;a.turT=simRR(...C.turno);pesPoner(e,"disputa");}
    if(a.acc==="anda"&&a.x[0]===CAM_FELIZ&&!(e.prov>0)&&!(e.stun>0)&&(a.estT-=dt)<=0){a.estT=99;pesPoner(e,"estrena");}},
  ataca(e,a,j,d,C){
    if(a.x[0]===CAM_FELIZ)return d<5&&pesEmpieza(e,"brinca",j);
    if(a.x[0]===CAM_VIEJO)return d<C.alcance-1&&pesEmpieza(e,"tensa",j);
    return d<20&&pesEmpieza(e,"chilla",j);
  },
  lejos:(e,a,j,d,C)=>a.x[0]===CAM_FELIZ&&d>5&&d<C.alcance-1&&simRnd()<0.02&&pesEmpieza(e,"tensa",j),
  busca(e,a,j,d,C){
    const g=pesHacia(e,j.st);
    if(a.x[0]===CAM_FELIZ){const l=Math.sin(a.fase*2.1)*Math.min(3,d*0.4);return d<2.6?null:[j.st.x-Math.sin(g)*l,j.st.z+Math.cos(g)*l,1];} // baila de lado a lado
    if(a.x[0]===CAM_VIEJO)return d<6?[e.x-Math.cos(g)*4,e.z-Math.sin(g)*4,0.45,g]:d>8?null:[e.x,e.z,0.1,g]; // recula sin dar la espalda
    return[e.x-Math.sin(g)*4,e.z+Math.cos(g)*4,0.5,g];
  },
  golpe(e,a,dmg,z,j,C){
    if(!z)return dmg;
    if(z>3){const i=z-4;if(!(a.x[1]&1<<i))return dmg;if((a.bol[i]-=dmg)<=0){a.x=[a.x[0],a.x[1]&~(1<<i)];return dmg*C.debil+e.max*C.suero;}return dmg*C.debil;}
    if(z-1===a.x[0]&&(a.caeT+=dmg)>e.max*C.desmaya){const k=a.x[0];camSuelta(e,a);camTurno(e,a,C,(k+1+(simRnd()*2|0))%3);pesPoner(e,"choca");} // se desmaya el que mandaba
    return dmg*C.debil;
  },zona:true,
  muere(e,a){if(a.preso)camSuelta(e,a);}
};
PES_HACE.camilla={
  tensa(e,a,dt,C){const st=e.obj&&e.obj.st;if(st&&a.t<C.tensa*0.8)a.dir=pesHacia(e,st);const v=a.x[0]===CAM_VIEJO&&a.t<0.6?1:0;if(v){pesMueve(e,-Math.cos(a.dir),-Math.sin(a.dir),dt);ariEncara(e,a.dir,C.giro,dt);}else pesQuieta(e,dt,a.dir,3.4);if(a.t>=C.tensa)pesPoner(e,"lanza");return v;},
  lanza(e,a,dt,C){
    pesQuieta(e,dt);if(a.t>=C.lanza*0.6&&!a.ya){a.ya=1;const g=-e.g.rotation.y-Math.PI/2,L=pesBlancos(e.x,e.z,C.alcance).filter(j=>Math.abs(ariGiro(g,pesHacia(e,j.st)))<C.cono*0.5&&Math.abs(j.st.y-e.y)<3.5).sort((p,q)=>pesD(p.st,e)-pesD(q.st,e));
      const q=L.find(j=>pesPega(e,j,C.enganche));if(q&&!q.npc){a.preso=q;q.st.zafa=false;a.x=[a.x[0],camBolsas(a)+4*((q.id??0)+1)];pesPoner(e,"jala");return 0;}}
    if(a.t>=C.lanza+0.45)pesListo(e);return 0;
  },
  jala(e,a,dt,C){
    const q=a.preso;pesQuieta(e,dt);if(!q||!players.includes(q)||!pesSirve(q)){camSuelta(e,a);pesPoner(e,"recupera");return 0;}
    const s=q.st,g=-e.g.rotation.y-Math.PI/2,X=e.x+Math.cos(g)*3.3,Z=e.z+Math.sin(g)*3.3,d=Math.hypot(X-s.x,Z-s.z),m=Math.min(d,15*dt),x=s.x+(X-s.x)/(d||1)*m,z=s.z+(Z-s.z)/(d||1)*m;
    s.agT=0.12;s.vx=s.vy=s.vz=0;if(!pointInBox(x,s.y+0.9,z,0.3)){s.x=x;s.z=z;s.y=Math.max(s.y,groundYAt(x,z,s.y));}if(d<0.4||a.t>=C.jala)pesPoner(e,"pincha");return 0;
  },
  pincha(e,a,dt,C){
    const q=a.preso;pesQuieta(e,dt);if(q&&players.includes(q)&&pesSirve(q)){if(!a.ya){q.st.agT=0.12;q.st.vx=q.st.vy=q.st.vz=0;}
      if(a.t>=C.pincha*0.55&&!a.ya){a.ya=1;pesAbre(q.st);muerde(pesDano(e,C.dano),q,"mordida");if(camBolsas(a))q.st.marT=C.mareo;camSuelta(e,a);pesPega(e,q,0,6,3);const g=pesHacia(e,q.st);q.st.vx+=Math.cos(g)*6;q.st.vz+=Math.sin(g)*6;}}
    else if(q)camSuelta(e,a);
    if(a.t>=C.pincha){pesListo(e);if(!camBolsas(a))a.pausa+=1;}return 0;
  },
  disputa(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.disputa*0.65&&!a.ya){a.ya=1;camTurno(e,a,C,a.sig);}if(a.t>=C.disputa){pesPoner(e,"anda");a.pausa=Math.min(a.pausa,0.5);}return 0;}, // los tres tironean la camilla: parada y con las tres cabezas arriba
  estrena(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.estrena||e.prov>0||pesBlancos(e.x,e.z,C.estrenaOye).length)pesPoner(e,"anda");return 0;}, // tranquilo: se mira las piernas y zapatea
  brinca(e,a,dt,C){if(e.obj)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.dir,3);if(a.t>=C.brinca){pesPoner(e,"gira");a.ya=new Set();}return 0;},
  gira(e,a,dt,C){ // trompo de patadas, de pura alegría
    const st=e.obj&&e.obj.st;if(st)a.dir=pesHacia(e,st);pesMueve(e,Math.cos(a.dir)*C.giraVel*0.6,Math.sin(a.dir)*C.giraVel*0.6,dt);e.g.rotation.y+=Math.PI*4/C.gira*dt;
    for(const j of pesBlancos(e.x,e.z,C.giraLlega))if(!a.ya.has(j)&&Math.abs(j.st.y-e.y)<2&&pesPega(e,j,C.patada,9,5))a.ya.add(j);
    if(a.t>=C.gira)pesPoner(e,"recupera");return 3;
  },
  chilla(e,a,dt,C){if(e.obj)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.dir,3);if(a.t>=C.chilla){a.lado=simRnd()<0.5?1:-1;a.dir+=a.lado*(0.9+simRnd()*0.8);a.zig=0.7;pesPoner(e,"espanto");a.ya=new Set();}return 0;},
  espanto(e,a,dt,C){ // huye en zigzag, a ciegas
    if((a.zig-=dt)<=0){a.zig=simRR(0.45,0.8);a.lado=-a.lado;a.dir+=a.lado*simRR(1.1,1.9);}const c=Math.cos(a.dir),s=Math.sin(a.dir);ariEncara(e,a.dir,6,dt);
    const g=-e.g.rotation.y-Math.PI/2,k=pesMueve(e,Math.cos(g)*C.espantoVel,Math.sin(g)*C.espantoVel,dt);
    for(const j of pesAlFrente(e,g,3,1.4))if(!a.ya.has(j)&&pesPega(e,j,C.atropella,9,5))a.ya.add(j);
    if(k<0.4&&a.t>0.25){pesPoner(e,"choca");return 0;}if(a.t>=C.espanto){pesListo(e);camTurno(e,a,C);}return C.espantoVel*k;
  },
  choca(e,a,dt,C){pesQuieta(e,dt);if(a.t>=C.choca){const r=simRR(0.5,1);if(a.x[0]===CAM_MIEDO&&a.antes==="espanto")camTurno(e,a,C);pesListo(e);a.pausa=r;}return 0;},
  recupera(e,a,dt){pesQuieta(e,dt);if(a.t>=0.8)pesListo(e);return 0;}
};

/* ---- al motor: igual que las demás, por la tabla JEFX ---- */
for(const k of ["recorrido","camilla"])pesEnchufa(k);
JEFX.recorrido.noche=recorridoPaso;

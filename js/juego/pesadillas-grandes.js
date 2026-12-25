/* Metrorunners · js/juego/pesadillas-grandes.js — reglas de La Camilla y lo que comparten las Pesadillas grandes (lo común está en pesadillas.js; cuerpo y sonido, en pesadillas-grandes-vista.js).
   camilla    tres pacientes fundidos en una sola camilla. No alcanzaban las camas: comparten esa y se la pelean. Cada pocos segundos gana otro, y con eso cambia todo: el de las piernas nuevas (se las cortaron
              por la diabetes) está feliz de volver a andar: si nadie lo molesta se para a mirárselas, zapatea y salta; si te ve, persigue
              bailando y gira a patadas; el viejo frena, recula y se defiende con las sondas; el que tiene miedo chilla y huye en zigzag chocando con todo.
              Las sondas enganchan, tiran y pinchan: lento y borroso un rato. Puntos débiles: las tres cabezas y las dos bolsas de suero
   Corre igual jugando solo y en el servidor. Script clásico: va después de pesadillas-mentes.js. */
"use strict";
// caja: medio ancho, medio largo, abajo, arriba y cuánto va adelante del centro (m): los tiros y el cuerpo usan esta caja girada, no un cilindro · grande: casi no la mueven los golpes y no se duerme
Object.assign(PES_T,{
  camilla:{grande:true,vida:26,vel:4.5,anda:1.5,giro:2.8,r:0.95,h:2.7,blanco:1.3,caja:[1.05,2.6,0.3,3.1],xp:6,kb:0.05,debil:2,ver:28,pausa:[1.3,2.3],
    turno:[6,9.5],desmaya:0.09,suero:0.05,
    tensa:1.2,alcance:10,cono:0.75,lanza:0.3,jala:0.9,pincha:0.6,enganche:0.6,dano:1.5,mareo:4.5,
    disputa:1.7,estrena:5.6,estrenaOye:9,brinca:1,gira:1,giraVel:6.5,giraLlega:3.1,patada:1.8,chilla:1,espanto:3.4,espantoVel:7.8,atropella:1.8,choca:1.5}
});
Object.assign(PES.tope,{camilla:1});Object.assign(PES.prueba,{camilla:1});PES.corta.push("brinca","tensa");
PES_ACC.push("tensa","lanza","jala","pincha","brinca","gira","chilla","espanto","choca");

/* ---- cuerpo grande ---- dónde está (x,z) visto desde e: [adelante, a su derecha] */
const pesRel=(e,x,z)=>{const g=-e.g.rotation.y-Math.PI/2,c=Math.cos(g),s=Math.sin(g),dx=x-e.x,dz=z-e.z;return[dx*c+dz*s,dz*c-dx*s];};
// nadie queda metido dentro: lo corre hacia el costado más cercano
function pesEstorba(e,C){
  const [a,l,,,f=0]=C.caja;for(const j of players){const s=j.st;if(s.agT>0||!pesSirve(j)||s.y>e.y+C.h||s.y<e.y-2)continue;
    const [p0,q]=pesRel(e,s.x,s.z),p=p0-f;if(Math.abs(p)>l+0.3||Math.abs(q)>a+0.3)continue;const g=-e.g.rotation.y-Math.PI/2,c=Math.cos(g),w=Math.sin(g);
    const L=l+0.32-Math.abs(p),A=a+0.32-Math.abs(q),va=lado=>{const m=Math.min(0.16,lado?A:L)*Math.sign((lado?q:p)||1),x=s.x+(lado?-w:c)*m,z=s.z+(lado?c:w)*m;if(pointInBox(x,s.y+0.9,z,0.3))return false;s.x=x;s.z=z;return true;};
    va(A<L)||va(A>=L);} // si por el lado más corto hay un muro, por el otro
}
// rayo contra la caja girada de e; distancia o -1
function rayoCaja(e,ox,oy,oz,dx,dy,dz,m){
  const [a,l,y0,y1,f=0]=e.caja,g=-e.g.rotation.y-Math.PI/2,c=Math.cos(g),s=Math.sin(g),X=ox-e.x-c*f,Z=oz-e.z-s*f,Y=e.y+(e.air||0);let t0=0,t1=1e9;
  for(const [o,d,n,x] of [[X*c+Z*s,dx*c+dz*s,-l-m,l+m],[Z*c-X*s,dz*c-dx*s,-a-m,a+m],[oy-Y,dy,y0-m,y1+m]]){
    if(Math.abs(d)<1e-9){if(o<n||o>x)return-1;continue;}const p=(n-o)/d,q=(x-o)/d;t0=Math.max(t0,Math.min(p,q));t1=Math.min(t1,Math.max(p,q));if(t0>t1)return-1;}
  return t0;
}
const pesAlarga=j=>{j.st.agT=0;j.st.zafa=false;};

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
      const q=L.find(j=>pesPega(e,j,C.enganche));if(q&&!q.npc&&!habLibre(q)){a.preso=q;q.st.zafa=false;a.x=[a.x[0],camBolsas(a)+4*((q.id??0)+1)];pesPoner(e,"jala");return 0;}}
    if(a.t>=C.lanza+0.45)pesListo(e);return 0;
  },
  jala(e,a,dt,C){
    const q=a.preso;pesQuieta(e,dt);if(!q||!players.includes(q)||!pesSirve(q)||habLibre(q)){camSuelta(e,a);pesPoner(e,"recupera");return 0;}
    const s=q.st,g=-e.g.rotation.y-Math.PI/2,X=e.x+Math.cos(g)*3.3,Z=e.z+Math.sin(g)*3.3,d=Math.hypot(X-s.x,Z-s.z),m=Math.min(d,15*dt),x=s.x+(X-s.x)/(d||1)*m,z=s.z+(Z-s.z)/(d||1)*m;
    s.agT=0.12;s.vx=s.vy=s.vz=0;if(!pointInBox(x,s.y+0.9,z,0.3)){s.x=x;s.z=z;s.y=Math.max(s.y,groundYAt(x,z,s.y));}if(d<0.4||a.t>=C.jala)pesPoner(e,"pincha");return 0;
  },
  pincha(e,a,dt,C){
    const q=a.preso;pesQuieta(e,dt);if(q&&players.includes(q)&&pesSirve(q)&&!habLibre(q)){if(!a.ya){q.st.agT=0.12;q.st.vx=q.st.vy=q.st.vz=0;}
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
pesEnchufa("camilla");

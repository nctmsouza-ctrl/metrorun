/* Metrorunners · js/juego/jefe-ahogado-camara.js — El Ahogado en la Cámara de Bombeo («Agua»). El agua y el desagüe están en estanque-camara.js; lo demás de él, en jefe-ahogado.js.
   grieta   dormido de espaldas en el desagüe: es el tapón. Da vuelta la cabeza hacia lo que suena
   manotea  oyó algo demasiado cerca: barre con un brazo lo que tiene delante y se vuelve a dormir
   suelta   la presión lo arranca y sale disparado al agua
   nada     con el agua alta va por abajo, buscando a quien esté más cerca: se ve la sombra y no se le puede dar
   borde    asoma al lado del pasillo o la balsa y barre con el brazo; después queda colgado del borde con la tapa abierta
   salta    pasa de una piscina a la otra por encima de la sala central
   oleaje   golpea el agua desde abajo y sale una ola redonda que se salta
   varado   se acabó el agua: queda tirado, con la cara abierta
   repta    se arrastra a tapar el desagüe. raspa: si alguien se le acerca en el fondo, manotea · tapona: se mete de espaldas
   jala     no da más: el agua se lo lleva. Se agarra del pilar, se le suelta la tapa y se va por el desagüe. No muere
   Corre igual jugando solo y en el servidor. Números en CONFIG.jefeAhogado.camara. Script clásico: va después de jefe-ahogado-agua.js. */
"use strict";
CONFIG.jefeAhogado.camara={
  bajo:4.8,                  // m bajo el agua a los que va, tendido: se ve la sombra
  vel:6.2,pausa:[2,3.2],     // m/s nadando · s entre ataques
  piscina:[[3.9,16.1],[27.9,40.1]],v:[6,20.6], // u de cada piscina y v por donde nada
  borde:{llega:6.2,aviso:1,alcance:6.8,abre:2,dano:19,empuje:8,cuelga:2.8}, // m a los que alcanza el brazo · s que avisa · s que queda colgado
  salta:{aviso:1.05,dura:1.05,alto:1.8,ancho:2.9,dano:24},
  oleaje:{aviso:1.15,vel:8,max:26,alto:0.75,dano:14},
  manotea:{aviso:0.95,dura:2.5,alcance:7.4,abre:2,dano:20,empuje:11},
  varado:3.6,repta:1.05,raspa:{cerca:5.2,aviso:0.62,alcance:6,dano:20,cada:2.4},
  entra:1.5,                 // aquí le entra más que en su cacería: es la segunda misión y se llega con armas de partida
  aguanta:0.21,huye:3.6,     // la parte de la vida que pierde por vez: después cierra la tapa y se va a tapar a huye m/s
  duele:0.045,frena:1.1,     // cada vez que pierde esta parte de la vida en la cara, se detiene (s)
  tapona:1.8,
  jala:{pilar:1.1,suelta:4.6,dura:6.2} // s: llega al pilar · se le suelta la tapa · se va
};
const AHC=CONFIG.jefeAhogado.camara,AHC_ALTO=2.7; // AHC_ALTO: cuánto queda bajo el agua cuando asoma en un borde
const ahcU=e=>e.x-EQ_.hoyo.x0,ahcV=e=>e.z-EQ_.hoyo.z0,ahcLado=u=>u<22?0:1;
const ahcExpuesto=a=>!a.cubre&&(a.acc==="borde"&&a.t>AHC.borde.aviso||a.acc==="varado"||a.acc==="repta"||a.acc==="raspa"||a.acc==="tapona");
const ahcOculto=a=>a.acc==="nada"||a.acc==="oleaje"||a.acc==="borde"&&a.t<AHC.borde.aviso*0.6||a.acc==="salta"&&a.t<AHC.salta.aviso||a.acc==="jala";
// la barra de la pelea: llena al partir y vacía cuando se lo lleva el agua. dura: ahora no le entra nada, y el nombre dice por qué
function ahcBarra(e){
  const a=e.aho,P=EV.on?EV.e:null;if(!P||P.fase!==2||!ahoQuieto(e)||!enPozo(st.x,st.z,14))return null;
  const jala=a.acc==="jala",oculto=!jala&&ahcOculto(a);
  return{k:jala?0:clamp((e.hp/e.max-CEQ_.rinde)/(1-CEQ_.rinde),0,1),dura:oculto||!!a.cubre,n:e.name+(jala?"":a.cubre?" · SE TAPÓ":oculto?" · BAJO EL AGUA":ahcExpuesto(a)?" · DALE EN LA CARA":"")};
}
const ahoCamara={
  arranca(e){ahoPoner(e,"suelta");},
  // un golpe. La cara abierta es lo que duele (jefe-ahogado.js pone cuánto)
  golpe(e,P,dmg,p){
    const a=e.aho;
    if(P.fase<2){if(a.acc==="grieta"&&!P.tira){P.susto=1;P.toca=true;}return 0;} // da el manotazo y se vuelve a dormir
    if(P.fase!==2||ahcOculto(a))return 0;
    const da=dmg*AHO.dano[p]*AHC.entra,min=e.max*CEQ_.rinde;
    if(a.cubre)return 0;
    const tope=Math.max(min,(a.tope??e.hp)-e.max*AHC.aguanta);
    if(min<tope&&e.hp-da<=tope){a.cubre=true;a.freno=0;if(a.acc==="borde")a.t=Math.max(a.t,AHC.borde.aviso+AHC.borde.cuelga);else if(a.acc!=="tapona")ahoPoner(e,"repta");return Math.max(0,e.hp-tope);}
    if(e.hp-da<=min){ahoPoner(e,"jala");a.de=[e.x,e.y,e.z];return Math.max(0,e.hp-min);}
    if((p==="boca"||p==="tapa")&&(a.duele=(a.duele||0)+da)>e.max*AHC.duele&&(a.acc==="repta"||a.acc==="tapona")){a.duele=0;a.freno=AHC.frena;if(a.acc==="tapona")ahoPoner(e,"repta");}
    return da;
  }
};
// a quién va: el más cercano de los que están en la cámara
function ahcPresa(e){let j=null,bd=1e9;for(const q of players){const d=Math.hypot(q.st.x-e.x,q.st.z-e.z);if(ahoSirve(q)&&enPozo(q.st.x,q.st.z)&&q.st.y<-0.5&&d<bd){bd=d;j=q;}}return j;}
function ahcDano(e,j,n,dx,dz,f){const s=j.st;if(s.invuln>0||s.dashT>0)return;hurt(ariDano(e,n),j);const d=Math.hypot(dx,dz)||1;s.vx+=dx/d*f;s.vz+=dz/d*f;if(s.hp>0)s.vy=Math.max(s.vy,5);}
// avanza en el agua hacia (u, v) sin salirse de su piscina ni atravesar los pilares
function ahcVa(e,u,v,vel,dt){
  const L=ahcLado(ahcU(e)),[u0,u1]=AHC.piscina[L],[v0,v1]=AHC.v,P=L?[34,38]:[6,10];
  let du=clamp(u,u0,u1)-ahcU(e),dv=clamp(v,v0,v1)-ahcV(e);const d=Math.hypot(du,dv);if(d<0.15)return 0;
  const k=Math.min(1,vel*dt/d);let nu=ahcU(e)+du*k,nv=ahcV(e)+dv*k;const m=1.7;
  if(nu>P[0]-m&&nu<P[1]+m&&nv>11-m&&nv<15+m){ // rodea el pilar
    const uc=(P[0]+P[1])/2,ad=nu<uc?P[0]-m:P[1]+m,bd=nv<13?11-m:15+m;
    if(Math.abs(nu-ad)<Math.abs(nv-bd)){nu=ad;nv+=(dv>=0?1:-1)*vel*dt*0.9;}else{nv=bd;nu+=(du>=0?1:-1)*vel*dt*0.9;}
  }
  du=nu-ahcU(e);dv=nv-ahcV(e);e.x=esqX(nu);e.z=esqZ(nv);if(Math.hypot(du,dv)>1e-4)ahcGira(e,Math.atan2(dv,du),6*dt);return vel;
}
function ahcGira(e,w,k){const m=-w-Math.PI/2;let d=m-e.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));e.g.rotation.y+=d*Math.min(1,k);}
const ahcMira=(e,s,k)=>ahcGira(e,Math.atan2(s.z-e.z,s.x-e.x),k);
/* ---- un paso ---- */
function ahoTapando(e,dt){
  const a=e.aho,P=ahoPozo(),G=EQ_.desague;let mv=0;e.prov=0;
  if(!P||P.fase===3||P.fase===4&&a.acc!=="jala"||P.fase<2&&a.acc!=="grieta"&&a.acc!=="manotea"){removeEnemy(e);return;}
  if(P.fase<2&&!ahoCerca(players,AHO_POZO.suelta,AHO_POZO.centro).length){removeEnemy(e);return;}
  if(P.fase<2&&P.herido<1&&!a.volvio){a.volvio=true;e.hp=e.max*P.herido;}else if(P.fase===2)P.herido=e.hp/e.max; // si los botan de la cámara, sigue tan herido como quedó
  a.freno=Math.max(0,(a.freno||0)-dt);
  const h=P.h,hondo=Math.max(EQ_.fondo,h-AHC.bajo),va=AHC_HACE[a.acc];
  if(a.acc==="grieta"){a.cubre=false;a.tope=e.hp;if(P.fase===2&&!P.arranco){P.arranco=true;ahoPoner(e,"suelta");}else if(P.fase<2&&P.susto>=1&&!P.tira){P.susto=0;ahoPoner(e,"manotea");}e.x=esqX(G.u);e.z=esqZ(G.v);e.y=EQ_.fondo;e.g.rotation.y=0;}
  else if(va)mv=va(e,dt,P,h,hondo,ahcPresa(e))||0;
  e.g.position.set(e.x,e.y,e.z);zAnimate(e,dt,mv);if(!SIN_DIBUJO)dibujarEnemigo(e);
}
const AHC_HACE={
  manotea(e,dt,P){
    const a=e.aho,C=AHC.manotea;if(P.fase===2){P.arranco=true;ahoPoner(e,"suelta");return 0;}P.susto=Math.min(P.susto,0.9);
    if(a.t>=C.aviso&&a.pego!==a.n){a.pego=a.n;for(const q of players){const s=q.st,dx=s.x-e.x,dz=s.z-e.z,g=Math.atan2(dz,dx)+Math.PI/2;if(ahoSirve(q)&&Math.hypot(dx,dz)<C.alcance&&Math.abs(Math.atan2(Math.sin(g),Math.cos(g)))<C.abre&&s.y<e.y+3.4)ahcDano(e,q,C.dano,dx,dz,C.empuje);}}
    if(a.t>=C.dura)ahoPoner(e,"grieta");return 0;
  },
  suelta(e,dt,P,h,hondo){
    const a=e.aho,k=Math.min(1,a.t/EQ_.desague.suelta),v0=EQ_.desague.v;e.z=esqZ(lerp(v0,17.6,1-(1-k)*(1-k)));e.y=lerp(EQ_.fondo,hondo,k);
    if(k>=1){a.pausa=2.4;a.ronda=(a.ronda||0)+1;a.tope=a.tope??e.hp;ahoPoner(e,"nada");}return AHC.vel;
  },
  nada(e,dt,P,h,hondo,j){
    const a=e.aho;e.y+=(hondo-e.y)*Math.min(1,3*dt);
    const baja=h<CEQ_.honda+1.2; // se va quedando sin agua: a la piscina del desagüe
    if(baja&&!ahcLado(ahcU(e))){ahcSalta(e,14);return 0;}
    if(h<=CEQ_.seca+1.1){ahoPoner(e,"varado");return 0;}
    if(!j){ahcVa(e,35,8,AHC.vel*0.5,dt);return AHC.vel*0.5;}
    const u=j.st.x-EQ_.hoyo.x0,v=j.st.z-EQ_.hoyo.z0,L=ahcLado(ahcU(e)),[u0,u1]=AHC.piscina[L],cerca=Math.hypot(clamp(u,u0,u1)-u,clamp(v,...AHC.v)-v);
    const d=Math.hypot(j.st.x-e.x,j.st.z-e.z),p=(L?u-36:u-8),w=a.t*0.9; // dando vueltas hasta que le toca
    a.pausa-=dt;
    if(a.pausa>0||h<CEQ_.honda-0.6){if(d<4.2)ahcVa(e,ahcU(e)+Math.cos(w)*5,ahcV(e)+Math.sin(w)*5,AHC.vel*0.7,dt);else ahcVa(e,u,v,AHC.vel,dt);return AHC.vel;}
    const puede=u>18&&u<26&&!baja&&a.ult!=="salta",encima=puede&&(simRnd()<0.35||(a.sinSalto=(a.sinSalto||0)+1)>2); // a la tercera, seguro · por sobre las cabezas de los que están en la sala central
    if(encima){a.ult="salta";a.sinSalto=0;ahcSalta(e,v);return 0;}
    const otra=u<22!==!L&&cerca>AHC.borde.llega-0.6;
    if(otra&&!baja){ahcSalta(e,v);return 0;}
    if(a.ult!=="oleaje"&&h>CEQ_.honda+1.4&&simRnd()<0.3){a.ult="oleaje";ahoPoner(e,"oleaje");return 0;}
    if(cerca<AHC.borde.llega){ // se acerca hasta poder barrer
      if(d<AHC.borde.llega+0.4||a.pausa<-2.5){a.ult="borde";a.dir=Math.atan2(j.st.z-e.z,j.st.x-e.x);ahoPoner(e,"borde");return 0;}
      ahcVa(e,u,v,AHC.vel*1.15,dt);return AHC.vel;
    }
    a.ult="oleaje";ahoPoner(e,"oleaje");return 0;
  },
  borde(e,dt,P,h,hondo,j){
    const a=e.aho,C=AHC.borde,sube=Math.min(1,a.t/C.aviso),arriba=Math.max(EQ_.fondo,h-AHC_ALTO),baja=clamp((a.t-C.aviso-C.cuelga)/0.7,0,1);
    e.y=lerp(lerp(hondo,arriba,sube*sube),hondo,baja);
    if(a.t<C.aviso){if(j&&a.t<C.aviso*0.6)a.dir=Math.atan2(j.st.z-e.z,j.st.x-e.x);ahcGira(e,a.dir,6*dt);}
    else if(!a.pego||a.pego!==a.n){a.pego=a.n;for(const q of players){const s=q.st,dx=s.x-e.x,dz=s.z-e.z,d=Math.hypot(dx,dz),g=Math.atan2(dz,dx)-a.dir;if(ahoSirve(q)&&d<C.alcance&&Math.abs(Math.atan2(Math.sin(g),Math.cos(g)))<C.abre/2+0.15&&s.y<h+2.6&&s.y>h-3)ahcDano(e,q,C.dano,dx,dz,C.empuje);}}
    if(baja>=1){a.pausa=ahcPausa(a);ahoPoner(e,"nada");}
    return 0;
  },
  salta(e,dt,P,h,hondo){
    const a=e.aho,C=AHC.salta,k=clamp((a.t-C.aviso)/C.dura,0,1);ahcGira(e,Math.atan2(a.a[1]-a.de[1],a.a[0]-a.de[0]),8*dt);
    if(k<=0){e.y=hondo;return 0;}
    e.x=lerp(a.de[0],a.a[0],k);e.z=lerp(a.de[1],a.a[1],k);e.y=hondo+Math.sin(Math.PI*k)*(h+C.alto-hondo);
    a.ya=a.ya||new Set();
    if(e.y>h-3)for(const q of players){const s=q.st,dx=s.x-e.x,dz=s.z-e.z;if(!a.ya.has(q.id)&&ahoSirve(q)&&Math.hypot(dx,dz)<C.ancho&&s.y>e.y-3.4&&s.y<e.y+3){a.ya.add(q.id);ahcDano(e,q,C.dano,dx,dz,9);}}
    if(k>=1){a.pausa=ahcPausa(a);ahoPoner(e,"nada");}
    return AHC.vel*2;
  },
  oleaje(e,dt,P,h,hondo){
    const a=e.aho,C=AHC.oleaje,r=(a.t-C.aviso)*C.vel;e.y=hondo;
    if(r<=0)return 0;
    a.ya=a.nO===a.n?a.ya:new Set();a.nO=a.n;
    for(const q of players){const s=q.st,dx=s.x-e.x,dz=s.z-e.z,d=Math.hypot(dx,dz),piso=Math.max(h,EQ_.pasillo)+0.25;if(!a.ya.has(q.id)&&ahoSirve(q)&&enPozo(s.x,s.z)&&Math.abs(d-r)<C.vel*dt+0.5&&s.y<piso+C.alto&&s.y>h-2){a.ya.add(q.id);ahcDano(e,q,C.dano,dx,dz,7);}}
    if(r>C.max){a.pausa=ahcPausa(a);ahoPoner(e,"nada");}
    return 0;
  },
  varado(e,dt){const a=e.aho;if(a.seco!==a.n){a.seco=a.n;a.cubre=false;a.tope=e.hp;} // sin agua queda abierto otra vez, aunque se haya tapado arriba
    e.y=Math.max(EQ_.fondo,e.y-6*dt);if(a.t>=AHC.varado){a.rasp=1;ahoPoner(e,"repta");}return 0;},
  repta(e,dt,P,h,hondo,j){
    const a=e.aho,G=EQ_.desague;e.y=EQ_.fondo;
    if(h>CEQ_.seca+2.6){ahoPoner(e,"nada");a.pausa=1.5;return 0;}
    if(a.freno>0)return 0;
    if(!ahcLado(ahcU(e))){ahcSalta(e,14);return 0;} // quedó en la otra piscina
    a.rasp=(a.rasp||0)-dt;
    if(j&&!a.cubre&&a.rasp<=0&&j.st.y<EQ_.fondo+3&&Math.hypot(j.st.x-e.x,j.st.z-e.z)<AHC.raspa.cerca){a.rasp=AHC.raspa.cada;a.dir=Math.atan2(j.st.z-e.z,j.st.x-e.x);ahoPoner(e,"raspa");return 0;}
    if(Math.hypot(ahcU(e)-G.u,ahcV(e)-20.4)<0.5){ahoPoner(e,"tapona");return 0;}
    return ahcVa(e,G.u,20.4,a.cubre?AHC.huye:AHC.repta,dt);
  },
  raspa(e,dt){
    const a=e.aho,C=AHC.raspa;ahcGira(e,a.dir,5*dt);
    if(a.t>=C.aviso&&a.pego!==a.n){a.pego=a.n;for(const q of players){const s=q.st,dx=s.x-e.x,dz=s.z-e.z,g=Math.atan2(dz,dx)-a.dir;if(ahoSirve(q)&&Math.hypot(dx,dz)<C.alcance&&Math.abs(Math.atan2(Math.sin(g),Math.cos(g)))<1.1&&s.y<e.y+2.4)ahcDano(e,q,C.dano,dx,dz,9);}}
    if(a.t>=C.aviso+0.55)ahoPoner(e,"repta");return 0;
  },
  tapona(e,dt){ // se da vuelta y se mete de espaldas
    const a=e.aho,G=EQ_.desague,k=clamp(a.t/AHC.tapona,0,1);e.x+=(esqX(G.u)-e.x)*Math.min(1,3*dt);e.z=esqZ(lerp(20.4,G.v,ariSuave(k)));ahcGira(e,-Math.PI/2,5*dt);
    if(k>=1)ahoPoner(e,"grieta");return 0;
  },
  jala(e,dt,P){
    const a=e.aho,C=AHC.jala,G=EQ_.desague,p=[esqX(36),esqZ(17.1)],t=a.t;
    if(P.fase===2){P.llena=false;P.h=Math.min(TAP_.empieza,P.h+1.1*dt);} // la bomba le echa encima toda el agua que queda
    const y=Math.max(EQ_.fondo,P.h-4.6);
    if(t<C.pilar){const k=ariSuave(t/C.pilar);e.x=lerp(a.de[0],p[0],k);e.z=lerp(a.de[2],p[1],k);e.y=lerp(a.de[1],y,k);ahcGira(e,-Math.PI/2,7*dt);}
    else if(t<C.suelta){e.x=p[0];e.z=p[1]+0.5*ariSuave((t-C.pilar)/(C.suelta-C.pilar));e.y=y;e.g.rotation.y=0;}
    else{ // cara al pilar, se va de espaldas
      if(!a.sinTapa){a.sinTapa=true;if(P.fase===2)P.solto=true;}
      const k=clamp((t-C.suelta)/(C.dura-C.suelta),0,1),q=k*k;e.x=lerp(p[0],esqX(G.u),Math.min(1,q*1.6));e.z=lerp(p[1]+0.5,esqZ(27.5),q);e.y=lerp(y,EQ_.fondo-0.6,Math.min(1,k*1.3));e.g.rotation.y=0;
      if(k>=1){P.fue=true;(redMundo?redMundo.aho||(redMundo.aho={}):AHO_SOLO).espera=EQ_.destino.grieta.vuelve;removeEnemy(e);}
    }
    return 0;
  }
};
// de una piscina a la otra, por encima de la sala central. v: a qué altura del pozo cae
const ahcPausa=a=>simRR(...AHC.pausa)*Math.max(0.45,1.15-0.2*(a.ronda||1)); // cada vuelta espera menos
function ahcSalta(e,v){
  const a=e.aho,va=v<13?8:18.4,u=ahcLado(ahcU(e))?14.6:29.4;ahcDe(e,a,u,va);ahoPoner(e,"salta");a.ya=null;
}
function ahcDe(e,a,u,v){a.de=[e.x,e.z];a.a=[esqX(u),esqZ(v)];}
// el Ahogado de la cámara nace atascado; si la pelea ya empezó (alguien se fue y volvió), sale del agua
function ahogadoTapa(){
  const G=EQ_.desague,P=ahoPozo(),f=P?.fase,e=ahogadoNace({x:esqX(G.u),z:esqZ(G.v)});
  if(AHO_POZO!==AHO)e.aho.lugar=AHO_POZO;e.y=EQ_.fondo;e.prov=0;e.g.rotation.y=0;if(f===2)P.arranco=true;ahoPoner(e,f===2?"suelta":"grieta");return e;
}

/* Metrorunners · js/juego/pendientes-modos.js — cómo se juega cada uno de «Lo pendiente»: el modo sale de lo que esa persona dejó a medias. Ninguno repite el de otro.
     ronda     marcar los puntos en orden y volver a uno                     suena    el teléfono las llama; quedarse quieto lo corta
     cuenta    ella cuenta de espaldas: se avanza mientras no mira           silencio están velando: agachados y sin tiros no despiertan
     carga     un cajón a dos manos (pzLleva, piezas.js)                      limpio   tantos golpes al que lo lleva y hay que empezar de nuevo
     cual      tres espejos y una marca                                      oido     la puerta se encuentra por los golpes
     junta     lo que se cayó                                                arma     mantener E; solo vienen con el ruido
     escucha   la cinta las calma mientras nadie dispare                     carrera  contra el reloj
   Cada modo: parte (al recoger) · lugar (dónde se hace cada cosa) · usa · sale (qué aparece en el destino) · paso · lista (¿ya se puede cerrar?) · seFueron (nadie quedó cerca).
   p.k = estado del modo; va entero en la foto salvo lo que empieza con "_". Las quietas (e.mansa) no cazan: pesPiensa las deja donde están (pendMansa) hasta que algo las despierta.
   Corre igual jugando solo y en el servidor. Lo que se ve, en pendientes-modos-vista.js. Script clásico: va después de pendientes.js. */
"use strict";
const PMO_=PEN_.modos,PEN_M={};
const pendModo=q=>PEN_M[q.modo];
const pendPie=js=>js.filter(j=>!enMetro(j)&&j.st.hp>0&&!j.st.inmovil);
const pendDist=(j,s)=>Math.hypot(j.st.x-s.x,j.st.z-s.z);
const pendVa=j=>Math.hypot(j.st.vx,j.st.vz);
const pendLleva_=(p,js)=>js.find(j=>misId(j)===p.j)||js[0]; // lo lleva quien lo recogió; si se fue de la partida, cualquiera

/* ---- las que están en lo suyo ---- */
// una quieta mirando hacia g (rad, como e.g.rotation.y se calcula desde el rumbo). Un golpe la saca de eso
const pendCalma=(e,ang)=>{e.mansa={ang,hp:e.hp};e.prov=e.alert=0;return e;};
function pendMansa(e,dt){
  const a=e.pes,m=e.mansa;if(e.hp<m.hp){e.mansa=null;e.prov=e.alert=6;return;}
  a.t+=dt;if(a.acc!=="anda")pesPoner(e,"anda");e.flash-=dt;e.cool-=dt;e.prov=e.alert=0;e.state="wander";pesQuieta(e,dt,m.ang,3.5);
  e.g.position.set(e.x,e.y+(e.air||0),e.z);zAnimate(e,dt,0);if(!SIN_DIBUJO)dibujarEnemigo(e);
}
const pendGolpeada=L=>L.some(e=>e.mansa===null);
// se acabó la calma: todas saben dónde está x,z
function pendDespierta(p,x,z){for(const e of p.L){e.mansa=undefined;e.prov=e.alert=8;e.lastX=x;e.lastZ=z;}p.oye={x,z,t:PEN_.oyen};}
const pendTiro=(s,r)=>NOISES.some(n=>n.type==="shot"&&Math.hypot(n.x-s.x,n.z-s.z)<Math.min(n.r,r));
// lugares libres a la vista de s, en su mismo piso y entre r0 y r1 m, bien repartidos
function pendSitios(s,n,r0,r1,junto=1.3){
  const L=[],g=s.giro||0,ox=s.x+Math.sin(g)*0.5,oz=s.z+Math.cos(g)*0.5;
  for(let r=r0;r<=r1&&L.length<n;r+=0.5)for(let k=0;k<14&&L.length<n;k++){
    const a=k*2.4+r,x=s.x+Math.cos(a)*r,z=s.z+Math.sin(a)*r,y=groundYAt(x,z,s.y+0.4);
    if(Math.abs(y-s.y)<0.3&&!eOverlap({r:0.5,h:1.8,y},x,z)&&!tapado(ox,s.y+1.3,oz,x,y+1.3,z)&&!tapado(ox,s.y+0.6,oz,x,y+0.6,z)&&L.every(q=>Math.hypot(q[0]-x,q[1]-z)>junto))L.push([x,z,y]);
  }
  return L;
}
function pendQuietas(p,tipos,sitios,mira){
  const lvl=Math.max(...players.map(k=>k.prog.lvl)),R=[];
  sitios.forEach(([x,z,y],i)=>{const e=spawnZombieAt(tipos[i%tipos.length],x,z,{lvl,y:y+0.4,forzar:true});if(!e)return;e.leash=PEN_.correa;pendCalma(e,mira(x,z));p.L.push(e);R.push(e);});
  return R;
}
const pendHacia=s=>(x,z)=>Math.atan2(s.z-z,s.x-x);

/* ---- de camino ---- cuánto se avanzó, de 0 a 1, y las que salen en esas partes */
function pendCamino(p,q,js,partes,n,ev){
  const k=p.k,s=q.iba,m=Math.min(...js.map(j=>pendDist(j,s)));k._largo=k._largo||Math.max(1,m);
  if(k.o<partes.length&&1-m/k._largo>=partes[k.o]){
    k.o++;const j=js.reduce((a,b)=>pendDist(b,s)<pendDist(a,s)?b:a);p.oye={x:j.st.x,z:j.st.z,t:PEN_.oyen};pendSaca(p,PEN_.tipos,pendNivel(n,players),{x:j.st.x,z:j.st.z},[16,30]);ev.push({t:"llegan"});
  }
}

Object.assign(PEN_M,{
  ronda:{
    parte:()=>({n:0}),
    cual:(k,q)=>k.n<q.puntos.length?k.n:q.vuelve,
    lugar(p,q,que){const i=this.cual(p.k,q);return que==="marca"&&!this.lista(p,q)?q.puntos[i]:null;},
    usa(p,A,j,q){const i=this.cual(p.k,q);p.k.n++;return{t:"marca",j,id:q.id,i,n:p.k.n};},
    lista:(p,q)=>p.k.n>q.puntos.length
  },
  suena:{
    parte:()=>({r:0,u:0,_t:9,_s:0}), // r: s sonando (0: callado) · u: cuánto falta para cortarlo, de 0 a 1
    paso(p,q,dt,js,ev){
      const C=PMO_.suena,k=p.k,j=pendLleva_(p,js),s=j.st;
      if(!k.r){if(!enMetro(j)&&s.hp>0&&(k._t-=dt)<=0){k.r=0.01;k.u=0;k._s=C.gracia;ev.push({t:"suena",j});}return;}
      k.r+=dt;k.u=clamp(k.u+(pendVa(j)<C.vel?dt/C.quieto:-dt/C.quieto),0,1);
      const calla=()=>{k.r=0;k.u=0;k._t=simRR(...C.cada);};
      if(k.u>=1||s.hp<=0||enMetro(j)){calla();ev.push({t:"corta",j});return;}
      if((k._s-=dt)<=0){k._s=C.cadaRuido;emitNoise(s.x,s.z,C.ruido,"world");}
      if(k.r>=C.dura){calla();p.oye={x:s.x,z:s.z,t:PEN_.oyen};pendSaca(p,PEN_.tipos,pendNivel(C.n,players),{x:s.x,z:s.z},[14,28]);ev.push({t:"sonoEntero",j});}
    }
  },
  cuenta:{
    parte:()=>({v:0,n:0,_t:0}), // v: 0 nadie cerca · 1 cuenta de espaldas · 2 mira · 3 ya se dio cuenta
    sale(p,q){const s=q.iba,g=s.giro||0;p.k.v=0;p.k._e=pendQuietas(p,[PEN_.persona],pendSitios(s,1,1.1,3),()=>Math.atan2(-Math.cos(g),-Math.sin(g)))[0]||null;if(p.k._e)p.k._pared=p.k._e.mansa.ang;},
    seFueron(p){Object.assign(p.k,this.parte());},
    paso(p,q,dt,js,ev){
      const C=PMO_.cuenta,k=p.k,e=k._e;if(!p.sale||k.v===3)return;
      const J=pendPie(js),despierta=j=>{k.v=3;const a=j||J[0]||js[0];pendDespierta(p,a.st.x,a.st.z);pendSaca(p,PEN_.tipos,pendNivel(PEN_.cuida-1,players),q.iba,[8,20]);ev.push({t:"teVio",j});};
      if(!e||e.hp<=0||e.mansa===null||pendTiro(e,40)){despierta();return;}
      const V=J.filter(j=>Math.hypot(j.st.x-e.x,j.st.z-e.z)<C.ve&&Math.abs(j.st.y-e.y)<2.5);
      if(!V.length||!k.v&&!V.some(j=>Math.hypot(j.st.x-e.x,j.st.z-e.z)<C.oye)){k.v=0;e.mansa.ang=k._pared;return;}
      if(!k.v){k.v=1;k.n=0;k._t=simRR(...C.cuenta);k._largo=k._t;ev.push({t:"cuenta"});return;}
      k._t-=dt;
      if(k.v===1){
        const n=1+Math.floor((k._largo-k._t)/0.75);if(n!==k.n)k.n=n;
        if(k._t<=0){k.v=2;k._t=C.mira;const j=V.reduce((a,b)=>Math.hypot(b.st.x-e.x,b.st.z-e.z)<Math.hypot(a.st.x-e.x,a.st.z-e.z)?b:a);e.mansa.ang=Math.atan2(j.st.z-e.z,j.st.x-e.x);ev.push({t:"mira"});}
      }else{
        if(k._t<C.mira-C.gracia){const j=V.find(j=>pendVa(j)>C.vel&&!tapado(e.x,e.y+1.5,e.z,j.st.x,j.st.y+1.1,j.st.z));if(j){despierta(j);return;}}
        if(k._t<=0){k.v=1;k.n=0;k._t=k._largo=simRR(...C.cuenta);e.mansa.ang=k._pared;ev.push({t:"cuenta"});}
      }
    }
  },
  silencio:{
    parte:()=>({r:0,v:0}), // r: ruido que ya oyeron, de 0 a 1 · v: 1 velan · 2 despiertas
    sale(p,q){p.k.r=0;p.k.v=1;pendQuietas(p,[PEN_.persona,"apretados"],pendSitios(q.iba,pendNivel(PMO_.silencio.cuantas,players),1.6,6),pendHacia(q.iba));},
    seFueron(p){p.k=this.parte();},
    paso(p,q,dt,js,ev){
      const C=PMO_.silencio,k=p.k,s=q.iba;if(!p.sale||k.v!==1)return;
      const V=pendPie(js).filter(j=>Math.abs(j.st.y-s.y)<3&&p.L.some(e=>Math.hypot(e.x-j.st.x,e.z-j.st.z)<C.oye)),mete=V.find(j=>!j.st.sigilo&&pendVa(j)>C.vel);
      k.r=clamp(k.r+(mete?dt/C.llena:-dt*C.baja),0,1);
      if(k.r>=1||pendGolpeada(p.L)||pendTiro(s,C.tiro)){const j=mete||V[0]||js[0];k.v=2;k.r=0;pendDespierta(p,j.st.x,j.st.z);ev.push({t:"despiertan",j:mete});}
    }
  },
  carga:{
    parte:(p,q,j)=>({e:1,j:misId(j),x:j.st.x,y:j.st.y,z:j.st.z,o:0}), // e: 1 en las manos · 2 en el suelo
    lugar:(p,q,que)=>que==="levanta"&&p.k.e===2?{x:p.k.x,y:p.k.y,z:p.k.z}:que==="deja"&&p.k.e===1?{x:p.k.x,y:p.k.y,z:p.k.z,r:9}:null,
    usa(p,A,j,q,que){
      const k=p.k,yo=misId(j);
      if(que==="deja"){if(k.j!==yo)return null;k.e=2;k.j=null;Object.assign(k,pzDelante(j,Math.PI));return{t:"deja",j,id:q.id};}
      if(misionCarga(j)||pzOcupado(j))return null;
      k.e=1;k.j=yo;return{t:"levanta",j,id:q.id};
    },
    lista:(p,q,j)=>p.k.e===1&&(!j||p.k.j===misId(j)),
    paso(p,q,dt,js,ev){
      const k=p.k;if(k.e!==1)return;
      const j=js.find(a=>misId(a)===k.j),s=j&&j.st;
      if(!j||j.ausente||s.hp<=0||s.inmovil||enMetro(j)){k.e=2;k.j=null;ev.push({t:"deja",j,id:q.id});return;}
      if(s.onGround&&s.trepa==null&&!enPozo(s.x,s.z,2))Object.assign(k,{x:s.x,y:s.y,z:s.z});
      pendCamino(p,q,[j],PMO_.carga.ola,PMO_.carga.n,ev);
    }
  },
  limpio:{
    parte:()=>({m:0,o:0,_hp:null,_t:0}),
    paso(p,q,dt,js,ev){
      const C=PMO_.limpio,k=p.k,j=pendLleva_(p,js),s=j.st;k._t-=dt;
      if(k._hp!==null&&s.hp<k._hp-C.dano&&k._t<=0&&enemies.some(e=>e.hp>0&&Math.hypot(e.x-s.x,e.z-s.z)<C.cerca)){
        k._t=C.entre;k.m++;ev.push({t:"mancha",j,n:k.m});
        if(k.m>=C.manchas){Object.assign(p,nuevoPend(),{L:p.L});ev.push({t:"arruina",j,id:q.id});return;}
      }
      k._hp=s.hp;const J=pendPie([j]);if(J.length)pendCamino(p,q,J,C.ola,C.n,ev);
    }
  },
  cual:{
    parte:(p,q)=>({b:Math.floor(simRnd()*q.espejos.length),no:[]}), // b: el suyo · no: los que ya se descartaron
    lugar:(p,q,que,id)=>que==="cuelga"&&q.espejos[+id]&&!p.k.no.includes(+id)?q.espejos[+id]:null,
    usa(p,A,j,q,que,id){
      if(+id===p.k.b)return pendCierra(p,A,j);
      p.k.no.push(+id);const s=q.espejos[+id];emitNoise(s.x,s.z,PMO_.cual.ruido,"world");p.oye={x:j.st.x,z:j.st.z,t:PEN_.oyen};pendSaca(p,PEN_.tipos,pendNivel(PMO_.cual.n,players),s,[10,24]);
      return{t:"noEra",j,id:q.id,i:+id};
    },
    lista:()=>false,sale(){}
  },
  oido:{
    llega:PMO_.oido.llega,
    parte:()=>({v:0,_t:1}), // v: 1 golpea la puerta · 2 lo interrumpieron
    sale(p,q){
      const C=PMO_.oido,s=q.iba,g=s.giro||0,e=pendQuietas(p,[PEN_.persona],pendSitios(s,1,0.9,2.6),()=>Math.atan2(-Math.cos(g),-Math.sin(g)))[0];p.k.v=1;p.k._e=e||null;
      pendSaca(p,PEN_.tipos,pendNivel(C.cuida,players),s,[16,30]);for(const o of p.L)if(o!==e)o.prov=o.alert=0;
    },
    seFueron(p){p.k=this.parte();},
    paso(p,q,dt,js,ev){
      const k=p.k,e=k._e;if(!p.sale||k.v!==1)return;p.oye=null; // no saben que viene nadie
      if(!e||e.hp<=0||e.mansa===null){k.v=2;const j=pendPie(js)[0]||js[0];if(e)e.mansa=undefined;p.oye={x:j.st.x,z:j.st.z,t:PEN_.oyen};ev.push({t:"interrumpe"});return;}
      if((k._t-=dt)<=0){k._t=PMO_.oido.cada;ev.push({t:"golpea",x:red2(q.iba.x),y:red2(q.iba.y+1.3),z:red2(q.iba.z)});}
    }
  },
  junta:{
    parte:()=>({h:{}}),
    lugar:(p,q,que,id)=>que==="fajo"&&!p.k.h[id]&&q.puntos.find(s=>s.id===id)||null,
    usa(p,A,j,q,que,id){p.k.h[id]=1;const n=Object.keys(p.k.h).length;if(n%2){p.oye={x:j.st.x,z:j.st.z,t:PEN_.oyen};pendSaca(p,PEN_.tipos,pendNivel(PMO_.junta.n,players),{x:j.st.x,z:j.st.z},[9,20]);}return{t:"fajo",j,id:q.id,n,de:q.puntos.length};},
    lista:(p,q)=>Object.keys(p.k.h).length>=q.puntos.length
  },
  arma:{
    parte:()=>({v:0,u:false,_o:3,_m:new Set()}), // v: cuánto va armado, de 0 a 1 · u: ¿alguien trabaja?
    lugar:(p,q,que)=>que==="mano"?q.iba:null,
    usa(p,A,j){p.k._m.add(misId(j));return null;},
    suelta(p,j){p.k._m.delete(misId(j));},
    lista:()=>false,sale(){},
    paso(p,q,dt,js,ev,A){
      const C=PMO_.arma,k=p.k,s={...q.iba,r:2};let quien=null;
      for(const id of [...k._m]){const j=js.find(a=>misId(a)===id);if(j&&j.st.hp>0&&!j.st.inmovil&&zonaCerca(j,s))quien=j;else k._m.delete(id);}
      k.u=!!quien;if(!quien){p.oye=null;return;}
      p.oye={x:quien.st.x,z:quien.st.z,t:1};k.v=Math.min(1,k.v+dt/C.dura);
      if((k._o-=dt)<=0&&k.v<0.85){k._o=C.ola;pendSaca(p,[...PEN_.tipos,PEN_.persona],pendNivel(C.n,players),q.iba,[12,26]);}
      if(k.v>=1)ev.push(pendCierra(p,A,quien));
    }
  },
  escucha:{
    parte:()=>({on:false,t:0,r:0,c:0,_n:0}), // t: s de cinta que ya sonaron · r: s que falta para que vuelvan a escuchar, tras un tiro · c: cuántas escuchan
    lugar:(p,q,que)=>que==="pone"&&!p.k.on?q.iba:null,
    usa(p,A,j,q){p.k.on=true;return{t:"pone",j,id:q.id};},
    lista:()=>false,sale(){},
    paso(p,q,dt,js,ev,A){
      const C=PMO_.escucha,k=p.k,s=q.iba;if(!k.on)return;
      const J=pendPie(js).filter(j=>pendDist(j,s)<C.r&&Math.abs(j.st.y-s.y)<3);
      p.oye={x:s.x,z:s.z,t:1};
      if(!(k.r>0)&&(pendTiro(s,C.tiro)||pendGolpeada(p.L))){k.r=C.rompe;ev.push({t:"rompe"});}
      const rota=k.r>0;if(rota)k.r=Math.max(0,k.r-dt);k.c=0;
      for(const e of p.L){
        if(rota){if(e.mansa!==undefined){e.mansa=undefined;e.prov=e.alert=6;}continue;}
        if(!e.mansa&&e.pes&&Math.hypot(e.x-s.x,e.z-s.z)<C.oyen&&Math.abs(e.y-s.y)<2)pendCalma(e,Math.atan2(s.z-e.z,s.x-e.x));
        if(e.mansa)k.c++;
      }
      if(!J.length)return; // sin nadie al lado la cinta se queda sola y no corre
      k.t+=dt;
      if(k._n<C.olas.length&&k.t>=C.olas[k._n]){pendSaca(p,[...PEN_.tipos,PEN_.persona],pendNivel(C.n,players),s,[14,28]);k._n++;}
      if(k.t>=C.dura)ev.push(pendCierra(p,A,J[0]));
    }
  },
  carrera:{
    parte:()=>({t:PMO_.carrera.seg}),
    sale(p,q){if(p.k.t<=0)pendComun(p,q);}, // a tiempo no hay nadie esperando
    paso(p,q,dt,js,ev){const k=p.k;if(k.t<=0)return;k.t=Math.max(0,k.t-dt);if(!k.t){p.sale=false;ev.push({t:"tarde"});}},
    cierra:(p,q)=>p.k.t>0?{da:q.extra,aTiempo:true}:{tarde:true}
  }
});

/* ---- lo que usa el resto ---- */
// lo que lleva j con las dos manos por un pendiente, con la misma forma que una pieza (pzLleva), o null
const pendCarga=j=>{const p=MISR.pend,k=p&&p.f&&p.k;return k&&k.e===1&&k.j===misId(j)?pendDe(p.id)?.peso||null:null;};
// lo que viaja del modo: sin lo que empieza con "_", y con los números redondeados
const pendFotoK=k=>k&&Object.fromEntries(Object.entries(k).filter(([n])=>n[0]!=="_").map(([n,v])=>[n,typeof v==="number"?n==="t"?Math.ceil(v):Math.round(v*20)/20:v]));
// lo que falta ahora, para el mapa y el tablero: puntos {x,z,nombre}; con r, la zona donde buscar (el centro no es la puerta)
function pendMetas(p,q){
  if(p.id!==q.id||!p.f)return[q.deja];
  const k=p.k||{};
  if(q.modo==="ronda"&&k.n<=q.puntos.length)return[{...q.puntos[PEN_M.ronda.cual(k,q)],nombre:"PUNTO "+(PEN_M.ronda.cual(k,q)+1)+(k.n===q.puntos.length?", OTRA VEZ":"")}];
  if(q.modo==="carga"&&k.e===2)return[{x:k.x,y:k.y,z:k.z,nombre:q.deja.nombre}];
  if(q.modo==="junta"){const L=q.puntos.filter(s=>!k.h?.[s.id]);if(L.length)return L.map(s=>({...s,nombre:"FAJO"}));}
  if(q.modo==="oido"&&k.v!==2)return[{x:q.iba.x+14,y:q.iba.y,z:q.iba.z-11,r:PMO_.oido.zona,nombre:"SE OYEN GOLPES POR AQUÍ"}];
  return[q.iba];
}
// para probarlos sin jugar lo anterior: ?mision=pendiente-luis, pendiente-ivan… parte frente a lo que dejó, con los de antes ya cerrados. No guardan
PEN_.lista.forEach((q,i)=>PZ_PRUEBA["pendiente-"+q.id]=[()=>_zmFrente(q.deja),A=>{A.gente=["medica"];A.pend=PEN_.lista.slice(0,i).map(o=>o.id);A.sigue="pend";}]);

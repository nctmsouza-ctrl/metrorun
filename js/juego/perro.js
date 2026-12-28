/* Metrorunners · js/juego/perro.js — el perro del veterinario: dónde anda y qué está haciendo. Lo lleva quien manda (este PC sin servidor, o el servidor en una
   partida), así todos lo ven en el mismo lugar. Lo que se ve y se oye está en perro-vista.js; los números, en CONFIG.perro y CONFIG.habilidades.veterinario.
     sigue      va al lado de su dueño si ahí cabe; si no, pisa las huellas que él va dejando, así pasa por puertas y escaleras y nunca cruza un muro
     ordenes    morder a la marcada, levantar a un caído o llevarse a una criatura. Va derecho si está libre; si no, busca camino (pesTraza)
     guardia    por su cuenta, frena a la que entra por la espalda de su dueño
   El perro de j es j.can: posición, giro f, qué hace (que) y a quién (a). A él no lo hieren. Corre también en Node. Script clásico: el orden de carga importa. */
"use strict";
const PER_=CONFIG.perro,PQ={sigue:0,muerde:1,levanta:2,lame:3,distrae:4,vuelve:5,guardia:6};
function perroNuevo(j){
  const s=j.st,c={id:-1,x:s.x,y:s.y,z:s.z,f:s.face,que:0,a:null,t:0,sin:0,hu:[],L:null,recto:false,tL:0,tS:0,lado:null,guarda:0,guiaT:0,pm:!!s.pm,
    r:0.27,h:0.75,jx:"perro",pes:{k:"perro"},prov:0,hp:1,cc:{...CUE.clases.chica,n:"chica",baja_:false},paso:CUE.clases.chica.paso}; // esto último lo piden las funciones de camino de las Pesadillas
  c.px={id:0,esPerro:true,st:{...nuevoEstado(),hp:1,invuln:1e9,onGround:true}}; // como presa: lo que persigue la que se quedó con él
  return c;
}
function perroSuelta(c){if(c.que===PQ.distrae&&c.a){c.a.perT=0;c.a.obj=null;}c.que=PQ.sigue;c.sigue=false;c.busca=0;c.a=null;c.t=c.sin=0;c.L=null;c.tL=0;}
function perroVuelve(c){perroSuelta(c);c.que=PQ.vuelve;}
// aparece junto a su dueño: no había cómo llegar, o cambió de lugar por un ascensor o la compuerta
function perroAparece(c,s){
  const x=s.x+Math.sin(s.face)*1.1,z=s.z+Math.cos(s.face)*1.1,cabe=!s.pm&&pesRecta({...c,x:s.x,y:s.y,z:s.z},s.x,s.z,x,z);
  perroSuelta(c);Object.assign(c,{x:cabe?x:s.x,y:s.y,z:cabe?z:s.z,f:s.face,pm:!!s.pm,lado:null});c.hu.length=0;
}
function perroMira(c,x,z,dt,k=11){const dx=x-c.x,dz=z-c.z;if(Math.hypot(dx,dz)>0.02)c.f+=giroCorto(Math.atan2(-dx,-dz)-c.f)*Math.min(1,k*dt);}
// lo que le estorba en (x,z), medido con el lomo: lo que roza el hombro no lo frena. En el refugio pisa solo donde pisó su dueño
function perroTopa(c,x,z){if(c.pm)return null;const r=c.r;c.r=0.13;const b=eOverlap(c,x,z);c.r=r;return b;}
// un paso hacia (x,z). y: por las huellas, a qué altura pisó su dueño. Devuelve cuánto falta
function perroPisa(c,x,z,vel,dt,y){
  const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz),m=Math.min(d,vel*dt);
  if(m>1e-4){
    perroMira(c,x,z,dt);const nx=c.x+dx/d*m,nz=c.z+dz/d*m,b=perroTopa(c,(c.x+nx)/2,(c.z+nz)/2)||perroTopa(c,nx,nz);
    if(!b){c.x=nx;c.z=nz;}
    else if(y!==undefined&&c.y<y+2&&b.y1-Math.min(c.y,y)<1.9){c.y+=7.5*dt;return d;} // su dueño saltó esto: él también
    else if(!perroTopa(c,nx,c.z))c.x=nx;
    else if(!perroTopa(c,c.x,nz))c.z=nz;
    else{c.sin+=dt;return d;}
  }
  if(c.pm){c.y+=(y-c.y)*(d>0.05?Math.min(1,m/d):Math.min(1,10*dt));return d-m;}
  const q=cuerpoSuelo(c.x,c.z,c.y,cuerpoPie(c),c.paso),y0=c.y;c.y+=clamp(q-c.y,-7*dt,6*dt);
  if(c.y!==y0&&perroTopa(c,c.x,c.z))c.y=y0; // no baja encima de una baranda ni sube con una sobre el lomo
  return d-m;
}
// corre hacia (x,y,z) sin cruzar muros; true si ya está a menos de "cerca" m
function perroVa(c,x,y,z,cerca,vel,dt){
  const d=Math.hypot(x-c.x,z-c.z),alto=Math.abs(y-c.y)<1.4;
  if(d<cerca&&alto){c.sin=0;return true;}
  if((c.tL-=dt)<=0||c.recto&&!pesRecta(c,c.x,c.z,x,z)){ // lo que persigue se mueve: apenas deja de estar libre, busca camino
    c.tL=0.35;c.recto=alto&&pesRecta(c,c.x,c.z,x,z);
    if(c.recto)c.L=null;else{const v=pesTraza(c,x,z,PER_.ruta);c.L=v&&v.llega?v.L:null;c.tL=0.9;}
  }
  if(c.recto){c.sin=0;perroPisa(c,x,z,vel,dt);return false;}
  while(c.L&&c.L.length&&Math.hypot(c.L[0][0]-c.x,c.L[0][1]-c.z)<0.12)c.L.shift();
  if(!c.L||!c.L.length){c.sin+=dt;return false;}
  c.sin=0;perroPisa(c,c.L[0][0],c.L[0][1],vel,dt);
  return false;
}
/* ---- órdenes ---- */
const perroHay=j=>j.can||(j.can=perroNuevo(j));
function perroManda(j,que,a){const c=perroHay(j);perroSuelta(c);c.que=que;c.a=a;return c;}
const perroPuede=e=>!!e&&e.hp>0&&!comEnPaz(e);
function perroMuerde(j,id){const e=enemies.find(e=>(e.id||0)===id);if(!perroPuede(e)||Math.hypot(e.x-j.st.x,e.z-j.st.z)>HAB.veterinario.tactica.alcance+6)return;e.pint=HAB.veterinario.tactica.marca;e.pintCol=0x3fa5b1;perroManda(j,PQ.muerde,e);}
// tipo 1: levantar al jugador id · 2: llevarse a la criatura id
function perroOrden(j,tipo,id){
  const H=HAB.veterinario.extra,lejos=o=>Math.hypot(o.x-j.st.x,o.z-j.st.z)>H.alcance+6;
  if(tipo===1){const q=players.find(q=>q.id===id);if(q&&perroCaido(q)&&!lejos(q.st))perroManda(j,PQ.levanta,q);}
  else if(tipo===2){const e=enemies.find(e=>(e.id||0)===id);if(perroPuede(e)&&e.pes&&!e.isBoss&&!lejos(e))perroManda(j,PQ.distrae,e);}
}
const perroCaido=q=>q.caida?q.caida.k!=="muerto":!redMundo&&q.local&&(ciclo.aire.caido>0||ciclo.aire.desmayo>0);
// el jugador cuyo perro está levantando a q
const perroLevanta=q=>players.find(j=>j.can&&j.can.que===PQ.lame&&j.can.a===q);
function perroGuiaA(c,x,y,z){c.guia=[x,y,z];c.guiaT=0.9;}

/* ---- cada paso ---- */
function perrosPaso(dt){
  for(const j of players){
    if((j.vocacion||j.prog.voc)!=="veterinario"||redMundo?.duelo&&j.st.hp<=0){if(j.can){perroSuelta(j.can);j.can=null;}continue;}
    perroPaso(j,perroHay(j),dt);
  }
}
const PERRO_HACE={
  [PQ.muerde](j,c,dt){
    const e=c.a,H=HAB.veterinario.tactica;if(!perroPuede(e)||!enemies.includes(e)||c.t>6)return perroVuelve(c);
    if(!perroVa(c,e.x,e.y,e.z,e.r+0.75,PER_.vel,dt))return;
    hitEnemy(e,habDano(j,H.dano),e.x-c.x,e.z-c.z,10,1.3,j);perroVuelve(c);
  },
  [PQ.guardia](j,c,dt){
    const e=c.a,G=PER_.guardia;if(!perroPuede(e)||!enemies.includes(e)||c.t>1.5)return perroVuelve(c);
    if(!perroVa(c,e.x,e.y,e.z,e.r+0.75,PER_.vel,dt))return;
    hitEnemy(e,habDano(j,G.dano),e.x-c.x,e.z-c.z,4,G.aturde,j);perroVuelve(c);
  },
  [PQ.levanta](j,c,dt){
    const q=c.a;if(!players.includes(q)||!perroCaido(q)||c.t>10)return perroVuelve(c);
    const s=q.st,a=Math.sin(s.face),b=Math.cos(s.face);let L=null,m=1e9; // al lado de la cabeza, por donde quede más cerca
    for(const l of [0.95,-0.95]){const x=s.x-a*1.4+b*l,z=s.z-b*1.4-a*l,d=Math.hypot(x-c.x,z-c.z);if(d<m&&pesRecta({...c,x:s.x,y:s.y,z:s.z,r:0.15},s.x,s.z,x,z)&&!eOverlap({...c,y:s.y},x,z)){m=d;L=[x,z];}}
    if(perroVa(c,L?L[0]:s.x,s.y,L?L[1]:s.z,L?0.12:0.9,PER_.vel,dt)){c.que=PQ.lame;c.t=0;}
  },
  [PQ.lame](j,c,dt){
    const q=c.a,s=q.st;if(!players.includes(q)||!perroCaido(q))return perroVuelve(c);
    if(Math.hypot(s.x-c.x,s.z-c.z)>2.6||Math.abs(s.y-c.y)>1.5){c.que=PQ.levanta;c.t=0;return;}
    perroMira(c,s.x-Math.sin(s.face)*1.5,s.z-Math.cos(s.face)*1.5,dt,8);
    if(redMundo||c.t<HAB.veterinario.extra.levanta)return; // en red lo cuenta redPasoCiclo
    s.inmovil=s.arrastra=false;s.hp=hpMax(q.prog)*CAIDA_.vidaAlRevivir;s.invuln=2;habSuceso({t:"alza",j:0,q:[0]});perroVuelve(c);
  },
  [PQ.distrae](j,c,dt){
    const e=c.a,H=HAB.veterinario.extra;if(!perroPuede(e)||!enemies.includes(e)||c.t>H.distrae+4||c.hasta<=c.t&&e.perT>0)return perroVuelve(c);
    if(!(e.perT>0)){ // va por ella; al llegar le ladra y se queda con ella
      c.hasta=1e9;if(!perroVa(c,e.x,e.y,e.z,e.r+3.4,PER_.vel,dt))return;
      e.perT=1;e.perro=c.px;c.hasta=c.t+H.distrae;if(e.pes.tac)tacSuelta(e);e.ret=false;
    }
    e.prov=Math.max(e.prov,2);e.alert=Math.max(e.alert,2);e.stun=Math.min(e.stun||0,0.6);
    // delante de ella, del lado contrario a los jugadores, yendo y viniendo
    let q=j,m=1e9;for(const o of players){const d=Math.hypot(o.st.x-e.x,o.st.z-e.z);if(o.st.hp>0&&d<m){m=d;q=o;}}
    const g=Math.atan2(e.z-q.st.z,e.x-q.st.x);let ya=false;
    for(const k of [0.45*Math.sin(c.t*2.2),0.9,-0.9,1.7,-1.7]){
      const r=e.r+3.2,x=e.x+Math.cos(g+k)*r,z=e.z+Math.sin(g+k)*r;
      if(pesRecta(c,c.x,c.z,x,z)){ya=true;const d=Math.hypot(x-c.x,z-c.z);if(d>0.35)perroPisa(c,x,z,Math.min(12,2+d*4),dt);else perroMira(c,e.x,e.z,dt);break;}
    }
    if(!ya)perroMira(c,e.x,e.z,dt);
  },
  [PQ.vuelve](j,c,dt){
    const s=j.st;if(perroVa(c,s.x,s.y,s.z,2.4,PER_.vel,dt))perroSuelta(c);
    else if(c.t>7||c.sin>1.2&&s.onGround)perroAparece(c,s);
  },
  [PQ.sigue](j,c,dt){perroSigue(j,c,dt);}
};
function perroPaso(j,c,dt){
  const s=j.st;c.t+=dt;c.guarda-=dt;c.guiaT-=dt;
  // las huellas de su dueño, solo donde pisa
  if(s.onGround){const u=c.hu[c.hu.length-1];if(!u||Math.hypot(u[0]-s.x,u[1]-s.y,u[2]-s.z)>0.55){c.hu.push([s.x,s.y,s.z]);if(c.hu.length>90)c.hu.shift();}}
  const d=Math.hypot(s.x-c.x,s.z-c.z);
  // su dueño cambió de lugar de golpe (la compuerta de PM-01, un ascensor): apenas pisa, el perro ya está con él y no se queda subiendo donde estaba
  if(c.dx!==undefined&&Math.hypot(s.x-c.dx,s.y-c.dy,s.z-c.dz)>PER_.salto)c.salto=true;
  c.dx=s.x;c.dy=s.y;c.dz=s.z;
  const suelto=c.que===PQ.sigue||c.que===PQ.vuelve;
  if(!!s.pm!==c.pm||d>PER_.lejos&&suelto||c.salto&&suelto&&s.onGround)perroAparece(c,s);
  if(s.onGround)c.salto=false;
  PERRO_HACE[c.que](j,c,dt);
  Object.assign(c.px.st,{x:c.x,y:c.y,z:c.z,face:c.f});
}
// el lugar a su lado: adelante a la derecha, a la derecha o atrás. null si no cabe en ninguno
function perroLado(c,s){
  if(s.pm||!s.onGround||Math.abs(s.y-c.y)>0.9)return null;
  const a=Math.sin(s.face),b=Math.cos(s.face),[ad,la]=PER_.lado,e={...c,x:s.x,y:s.y,z:s.z};
  for(const [p,q] of [[ad,la],[0.2,la],[ad,-la],[-1.2,0.4]]){
    const x=s.x-a*p+b*q,z=s.z-b*p-a*q;
    if(pesRecta(e,s.x,s.z,x,z)&&pesRecta(c,c.x,c.z,x,z)&&Math.abs(cuerpoSuelo(x,z,s.y,cuerpoPie(c),c.paso)-s.y)<0.6)return [p,q];
  }
  return null;
}
function perroSigue(j,c,dt){
  const s=j.st,hv=Math.hypot(s.vx,s.vz);
  if(c.guiaT>0&&!s.pm){c.lado=null;if(perroVa(c,...c.guia,0.8,Math.max(PER_.trote,hv*1.2),dt)){perroMira(c,s.x,s.z,dt,4);}c.sigue=false;return;}
  if(c.guarda<=0&&!s.pm&&s.hp>0){const e=perroVigila(j);if(e){c.guarda=PER_.guardia.cada;const q=perroManda(j,PQ.guardia,e);q.guarda=PER_.guardia.cada;return;}}
  if((c.tS-=dt)<=0){c.tS=0.15;c.lado=perroLado(c,s);}
  if(c.lado){
    // donde va a estar su dueño cuando esto se vea en pantalla
    const a=Math.sin(s.face),b=Math.cos(s.face),[p,q]=c.lado,x=s.x-a*p+b*q+s.vx*0.15,z=s.z-b*p-a*q+s.vz*0.15,d=Math.hypot(x-c.x,z-c.z);
    c.sin=0;c.sigue=false;if(c.hu.length>12)c.hu.shift(); // se guardan las últimas: si deja de caber a su lado, sigue por ahí
    if(hv>0.8||d>0.9)c.quieto=false;else if(d<0.25)c.quieto=true;
    if(c.quieto){perroMira(c,s.x,s.z,dt,3);return;}
    if(pesRecta(c,c.x,c.z,x,z))perroPisa(c,x,z,Math.min(Math.max(PER_.trote,hv*1.3+4),1+d*5),dt);
    return;
  }
  // por las huellas, hasta quedar cerca
  const H=c.hu,d=Math.hypot(s.x-c.x,s.z-c.z);
  if(!c.sigue&&s.pm)c.sigue=true;
  if(!c.sigue){ // la huella más nueva a la que llega derecho; si a ninguna, busca camino
    if(!(c.busca>0)){c.busca=0.2;for(let i=H.length;i--;)if(Math.abs(H[i][1]-c.y)<0.5&&pesRecta(c,c.x,c.z,H[i][0],H[i][2])){H.splice(0,i);c.sigue=true;break;}}
    c.busca-=dt;
    if(!c.sigue){if(d>1.7||Math.abs(s.y-c.y)>0.6)perroVa(c,s.x,s.y,s.z,1.6,Math.max(PER_.trote,hv*1.3+3),dt);else c.sin=0;if(c.sin>1.5&&s.onGround)perroAparece(c,s);return;}
  }
  if(d<1.7&&Math.abs(s.y-c.y)<0.6){c.sin=0;if(hv<0.8)perroMira(c,s.x,s.z,dt,3);return;}
  let falta=Math.min(1,Math.max(PER_.trote,hv*1.3+3)*dt/9)*9;
  while(H.length&&falta>1e-3){
    const [x,y,z]=H[0],l=Math.hypot(x-c.x,z-c.z);
    if(l>5||Math.abs(y-c.y)>2.2){H.length=0;c.sigue=false;break;} // un ascensor o un salto largo: por ahí no puede
    const m=perroPisa(c,x,z,falta/dt,dt,y);falta-=l-m;if(m>0.01)break;H.shift();c.sin=0;
  }
  if(!H.length){if(!c.pm)perroPisa(c,c.x,c.z,0,dt);c.sin+=dt;if(c.sin>1.2&&s.onGround)perroAparece(c,s);} // sin huellas que seguir: que no se quede en el aire donde iba saltando
}
// la que está por pegarle a su dueño desde atrás
function perroVigila(j){
  const s=j.st,G=PER_.guardia,a=-Math.sin(j.cam.yaw),b=-Math.cos(j.cam.yaw);
  for(const e of enemies){
    if(!e.pes||e.isBoss||e.grande||e.hp<=0||e.obj!==j||!(e.prov>0)||e.stun>0||e.perT>0||e.air>0.5)continue;
    const x=e.x-s.x,z=e.z-s.z,d=Math.hypot(x,z);
    if(d<G.cerca+e.r&&Math.abs(e.y-s.y)<1.2&&(x*a+z*b)/(d||1)<-0.25&&!tapado(s.x,s.y+1,s.z,e.x,pechoDe(e),e.z))return e;
  }
  return null;
}
/* ---- red: [de quién, x, y, z, giro, qué hace, ...] de los que j tiene cerca ---- */
function perrosVer(js,j){
  const L=[];
  for(const q of js){const c=q.can;if(c&&!!q.st.pm===!!j.st.pm&&(q===j||Math.hypot(c.x-j.st.x,c.z-j.st.z)<110))L.push(q.id,red2(c.x),red2(c.y),red2(c.z),red2(c.f),c.que);}
  return L.length?L:null;
}

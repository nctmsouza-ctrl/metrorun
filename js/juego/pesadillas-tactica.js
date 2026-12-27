/* Metrorunners · js/juego/pesadillas-tactica.js — las Pesadillas se reparten la pelea, para que quedarse quieto disparando no sirva:
     flanco   una deja de ir de frente, da la vuelta por donde no la miran (la ruta evita pasar cerca) y entra por detrás
     saca     a quien lleva rato en el mismo sitio le tiran algo que cae encima, por sobre la cobertura: hay que correrse. A quien se mueve no le tiran
     avisa    una se aparta y llama a las que andan cerca sin saber; si se le pega harto mientras tanto, se calla
     junta    contra alguien parapetado no entran de a una: esperan tapadas hasta que la de atrás está lista, y entran todas a la vez
     apura    con alguien parapetado, ataca una más a la vez y descansan menos
   Cada jugador lleva su cuenta en j.tac: x, z (dónde se quedó), quieto (s ahí con alguna cazándolo) y las esperas. El papel de cada criatura está en e.pes.tac.
   Todo avisa antes con postura y sonido, igual que los demás ataques. Números: CONFIG.tactica (js/config-tactica.js).
   Corre igual solo y en el servidor (dentro de redEnMundo). Script clásico: va después de pesadillas-horapunta.js. */
"use strict";
const TAC_=CONFIG.tactica;
PES_ACC.push("arroja","avisa"); // al final: en red viajan por su número
PES.corta.push("arroja","avisa");
const TAC={
  nuevo(j){return j.tac={x:j.st.x,y:j.st.y,z:j.st.z,quieto:0,t:0,flT:2,saT:0,llT:5,juT:0,fase:0};},
  get caen(){return ZA.lista.filter(a=>a.cae).map(a=>a.cae);}, // lo que viene por el aire: {x,z,r}
  quieto:j=>j&&j.tac?j.tac.quieto:0,
  // cuántas más pueden atacarlo a la vez
  turnos:j=>{const T=j&&j.tac;return !T?0:T.fase===2?TAC_.junta.turnos:T.quieto>TAC_.apura.desde?TAC_.apura.turnos:0;}
};
// las que lo están cazando, de la más cercana a la más lejana. Las que vienen a romper una puerta de la torre tienen su propia tarea
const tacCaza=j=>enemies.filter(e=>e.pes&&!e.grande&&!e.isBoss&&e.hp>0&&e.obj===j&&e.prov>0&&!e.ret&&!e.acceso&&!tacDistrae(e,j.st)&&pesD(e,j.st)<TAC_.quieto.oye).sort((p,q)=>pesD(p,j.st)-pesD(q,j.st));
const tacDistrae=(e,s)=>ZONAS.length>0&&zonaCiega(e,s,pesD(e,s)); // un parlante o una bengala se la llevan: ni rodea, ni espera, ni tira
const tacLibre=e=>e.pes.acc==="anda"&&!e.pes.tac&&e.stun<=0&&!e.air&&e.enSuelo!==false&&!e.esc;
function tacPaso(dt){
  for(const j of players){
    const s=j.st,T=j.tac||TAC.nuevo(j);
    if(jugadorOculto(j)||s.inmovil){T.quieto=0;T.x=s.x;T.y=s.y;T.z=s.z;continue;}
    if(Math.hypot(s.x-T.x,s.z-T.z)>TAC_.quieto.radio||Math.abs(s.y-T.y)>2){T.x=s.x;T.y=s.y;T.z=s.z;T.quieto=Math.max(0,T.quieto-TAC_.quieto.baja);if(T.fase===1&&!T.quieto)tacEntra(j,T);}
    T.flT-=dt;T.juT-=dt;T.saT-=dt;T.llT-=dt;if(T.caza)T.quieto+=dt;
    if((T.t-=dt)>0)continue;T.t=TAC_.cada;
    const L=tacCaza(j);T.caza=L.length>0;if(!L.length){T.quieto=0;T.fase=0;continue;}
    tacJunta(j,T,L);
    if(T.saT<=0&&T.quieto>TAC_.saca.desde&&tacSaca(j,T,L))continue;
    if(T.flT<=0)tacFlanco(j,T,L);
    if(T.llT<=0)tacLlama(j,T,L);
  }
}

/* ================= Por detrás ================= */
// lugar libre a la espalda, mirando desde donde está el grueso; g: de dónde vienen las demás
function tacDetras(e,s,g){
  const F=TAC_.flanco,l=simRnd()<0.5?1:-1,C=cuerpoClase(e);
  for(const r of F.r)for(const a of [0,0.5,-0.5,1,-1,1.45,-1.45]){
    const q=g+Math.PI+a*l,x=s.x+Math.cos(q)*r,z=s.z+Math.sin(q)*r;
    if(!eOverlap(e,x,z)&&Math.abs(cuerpoSuelo(x,z,s.y,cuerpoPie(e),C.paso)-s.y)<1&&!tapado(s.x,s.y+0.9,s.z,x,s.y+0.9,z))return[x,z];
  }
  return null;
}
function tacManda(e,j,g){
  const P=tacDetras(e,j.st,g);if(!P)return false;
  e.pes.tac={j,t:0,x:P[0],z:P[1],sx:j.st.x,sz:j.st.z,g};e.evita={x:j.st.x,z:j.st.z,r:Math.min(TAC_.flanco.evita,pesD(e,j.st)-0.6)};tacRuta(e);
  return true;
}
function tacFlanco(j,T,L){
  const F=TAC_.flanco,s=j.st,ya=L.filter(e=>e.pes.tac&&e.pes.tac.g!==undefined).length,n=L.length>=F.doble||T.quieto>F.dobleQuieto&&L.length>=F.desde?2:L.length>=F.desde?1:0;if(ya>=n)return;
  let x=0,z=0;for(const e of L)if(!e.pes.tac||e.pes.tac.espera){const d=pesD(e,s)||1;x+=(e.x-s.x)/d;z+=(e.z-s.z)/d;}
  const g=Math.atan2(z,x),Q=L.filter(e=>F.quienes.includes(e.jx)&&tacLibre(e)&&Math.abs(e.y-s.y)<2.5&&pesD(e,s)>F.lejos[0]&&pesD(e,s)<F.lejos[1]);
  Q.sort((p,q)=>F.quienes.indexOf(p.jx)-F.quienes.indexOf(q.jx)); // las ágiles primero
  T.flT=Q.some(e=>tacManda(e,j,g))?simRR(...F.descanso)*(T.quieto>F.dobleQuieto?0.5:1):1.5;
}
const tacRuta=e=>{const R=e.pes.R;if(R){R.L=null;R.t=0;R.tope=false;}}; // que la busque de nuevo
const tacSuelta=e=>{e.pes.tac=null;e.evita=null;tacRuta(e);};
// la que se abrió: camina a su lugar sin atacar. null: ya no tiene papel y piensa como siempre
function tacAnda(e,a,j,dt,C){
  const Q=a.tac,s=Q.j.st,F=TAC_.flanco;Q.t+=dt;if(tacDistrae(e,s)){tacSuelta(e);return null;}if(Q.espera)return tacAguanta(e,a,j,dt,C);if(Q.tira)return tacVaPuesto(e,a,j,dt,C);if(Q.entra!==undefined)return tacAvanza(e,a,j,dt,C);
  if(Q.t>F.dura||Q.j!==j||jugadorOculto(Q.j)||a.R&&a.R.tope){tacSuelta(e);return null;}
  if(Math.hypot(s.x-Q.sx,s.z-Q.sz)>2.5){const P=tacDetras(e,s,Q.g);if(!P){tacSuelta(e);return null;}Object.assign(Q,{x:P[0],z:P[1],sx:s.x,sz:s.z});}
  e.evita.x=s.x;e.evita.z=s.z;e.evita.r=Math.min(e.evita.r+dt*2,F.evita);const d=Math.hypot(Q.x-e.x,Q.z-e.z);Q.vista=OBJ.seen&&pesD(e,s)<14; // la descubrieron: que entren ya las demás
  if(d<1.3&&Q.j.tac&&Q.j.tac.fase===1&&pesD(e,s)>2.6){Q.lista=true;e.prov=Math.max(e.prov,2);return pesQuieta(e,dt,pesHacia(e,s));} // detrás y callada, hasta que entren todas
  if(d<1.3||pesD(e,s)<2.6){tacSuelta(e);a.pausa=0;e.lastX=s.x;e.lastZ=s.z;return null;} // llegó: ataca al tiro
  e.prov=Math.max(e.prov,2);return pesCamina(e,Q.x,Q.z,C.vel*F.vel*e.prisa,dt);
}
// ¿ese tramo pasa cerca de quien se quiere rodear? (pesadillas-ruta.js)
function tacCruza(e,x0,z0,x1,z1){
  const v=e.evita;if(!v)return false;const dx=x1-x0,dz=z1-z0,t=clamp(((v.x-x0)*dx+(v.z-z0)*dz)/(dx*dx+dz*dz||1),0,1);
  return Math.hypot(x0+dx*t-v.x,z0+dz*t-v.z)<v.r*0.8&&Math.hypot(x0-v.x,z0-v.z)>v.r*0.5;
}

/* ================= Juntarse y entrar a la vez ================= */
// fase: 0 cada una por su cuenta · 1 juntándose · 2 entrando
function tacJunta(j,T,L){
  const Q=TAC_.junta;
  if(T.fase===2){if(T.juT<=0){T.fase=0;T.juT=simRR(...Q.cada);}return;}
  if(!T.fase){
    if(T.juT>0||T.quieto<Q.desde||L.length<Q.minimo)return;
    T.fase=1;T.juT=simRR(...Q.espera);T.flT=0;
  }
  const at=L.filter(e=>e.pes.tac&&e.pes.tac.g!==undefined);
  if(T.juT<=0||L.length<2||at.some(e=>e.pes.tac.vista)&&L.filter(e=>e.pes.tac&&e.pes.tac.tapada).length>1||at.length&&at.every(e=>e.pes.tac.lista)&&L.every(e=>!e.pes.tac||!e.pes.tac.espera||e.pes.tac.tapada)){tacEntra(j,T);return;}
  if(T.flT<=0)tacFlanco(j,T,L);
  for(const e of L)if(tacLibre(e)&&pesD(e,j.st)>5&&e.jx!=="sirena"){const P=tacEsquina(e,j.st,L.filter(o=>o.pes.tac&&o.pes.tac.espera).length);if(P)e.pes.tac={j,t:0,espera:true,x:P[0],z:P[1],tapada:false},tacRuta(e);}
}
function tacEntra(j,T){
  const Q=TAC_.junta,L=enemies.filter(e=>e.pes&&e.pes.tac&&e.pes.tac.j===j&&(e.pes.tac.espera||e.pes.tac.lista)),tarda=e=>Math.max(0,pesD(e,j.st)-4)/(PES_T[e.jx].vel*Q.entra),max=L.reduce((m,e)=>Math.max(m,tarda(e)),0);
  T.fase=2;T.juT=Q.asalto;let n=T.quieto>TAC_.saca.desde?TAC_.saca.andanada:0; // primero le cae de todo, y encima entran
  for(const e of L){if(n>0&&e.pes.tac.tapada&&tacTira(e,j)){n--;e.prov=Math.max(e.prov,Q.asalto);continue;}const s=Math.min(Q.parte,max-tarda(e));tacSuelta(e);e.pes.tac={j,t:0,entra:s};e.prov=Math.max(e.prov,Q.asalto);e.alert=Math.max(e.alert,Q.asalto);e.lastX=j.st.x;e.lastZ=j.st.z;e.lastY=j.st.y;}
}
// viene por una ruta: espera en la última esquina antes de quedar a la vista. null: todavía no sabe por dónde ir
function tacEsquina(e,s,n){
  const Q=TAC_.junta,R=e.pes.R,ve=(x,z)=>!tapado(s.x,s.y+1.5,s.z,x,e.y+Math.min(e.h,1.6)*0.8,z);if(ve(e.x,e.z))return tacTapa(e,s);if(!R||!R.L||!R.L.length||R.tope)return null;
  let ax=e.x,az=e.z;const P=[[ax,az]];for(const q of R.L){const l=Math.hypot(q[0]-ax,q[1]-az),k=Math.ceil(l);for(let i=1;i<=k;i++)P.push([ax+(q[0]-ax)*i/k,az+(q[1]-az)*i/k]);ax=q[0];az=q[1];}
  let i=P.findIndex(q=>ve(q[0],q[1])||Math.hypot(q[0]-s.x,q[1]-s.z)<Q.esquina);if(i<0)i=P.length;return P[Math.max(0,i-1-Math.round(n*Q.fila))];
}
// dónde esperar sin que la vean: lo más cerca posible. Si no hay con qué taparse, a distancia
function tacTapa(e,s){
  const Q=TAC_.junta,g0=pesHacia({x:s.x,z:s.z},e),C=cuerpoClase(e);let b=null,m=1e9;
  for(let r=0;r<=Q.busca;r+=1.5)for(let i=0;i<(r?10:1);i++){
    const g=g0+i*0.628,x=e.x+Math.cos(g)*r,z=e.z+Math.sin(g)*r,d=Math.hypot(x-s.x,z-s.z);if(d<Q.lejos[0]||d>Q.lejos[1]||r>=m)continue;
    if(eOverlap(e,x,z)||!tapado(s.x,s.y+1.5,s.z,x,e.y+Math.min(e.h,1.6)*0.8,z)||Math.abs(cuerpoSuelo(x,z,e.y,cuerpoPie(e),C.paso)-e.y)>1||!pesRecta(e,e.x,e.z,x,z))continue;b=[x,z];m=r;
  }
  if(b)return b;const d=Math.max(pesD(e,s),Q.abierto),x=s.x+Math.cos(g0)*d,z=s.z+Math.sin(g0)*d;return pesRecta(e,e.x,e.z,x,z)?[x,z]:[e.x,e.z];
}
function tacAguanta(e,a,j,dt,C){
  const Q=a.tac,T=Q.j.tac,s=Q.j.st;if(Q.j!==j||!T||T.fase!==1||pesD(e,s)<4){tacSuelta(e);return null;}
  e.prov=Math.max(e.prov,3);const d=Math.hypot(Q.x-e.x,Q.z-e.z);if(d<0.7||Q.t>7){Q.tapada=true;return pesQuieta(e,dt,pesHacia(e,s));}
  return pesCamina(e,Q.x,Q.z,C.vel*TAC_.junta.vel*e.prisa,dt);
}
// entran corriendo, cada una por donde estaba; al llegar, pelea como siempre
function tacAvanza(e,a,j,dt,C){
  const Q=a.tac,s=Q.j.st,d=pesD(e,s);if(Q.t<Q.entra){e.prov=Math.max(e.prov,3);return pesQuieta(e,dt,pesHacia(e,s));}
  if(Q.j!==j||Q.t>Q.entra+TAC_.junta.asalto||a.R&&a.R.tope||d<(e.jx==="atrasado"?9:4.2)&&OBJ.seen||d<2.5){tacSuelta(e);a.pausa=0;return null;}
  e.prov=Math.max(e.prov,3);return pesCamina(e,s.x,s.z,C.vel*TAC_.junta.entra*e.prisa,dt);
}

/* ================= Sacarlo de ahí ================= */
// ¿por dónde llega? Devuelve cuánto demora el tiro que no choca con nada antes de caer; 0 si no hay
function tacArco(x,y,z,tx,ty,tz){
  const S=TAC_.saca;
  for(const T of S.vuela){if(Math.hypot(tx-x,tz-z)/T>S.rapido)continue;
    const vy=(ty-y)/T+S.g*T/2;let ax=x,ay=y,az=z,ok=true;
    for(let i=1;i<=9&&ok;i++){const t=T*i/10,bx=x+(tx-x)*i/10,by=y+vy*t-S.g*t*t/2,bz=z+(tz-z)*i/10,l=Math.hypot(bx-ax,by-ay,bz-az)||1;if(rayoMuro(ax,ay,az,(bx-ax)/l,(by-ay)/l,(bz-az)/l,l)<l-0.01)ok=false;ax=bx;ay=by;az=bz;}
    if(ok)return T;
  }
  return 0;
}
const tacBoca=e=>e.y+e.h+0.1;
// dónde tiene que caer si tira desde (x,z): encima de la persona o, si es de los que ruedan, donde pegue el piso y siga rodando hasta ella
function tacBlanco(e,x,z,s){
  const T=tacArco(x,tacBoca(e),z,s.x,s.y+0.3,s.z);if(T)return{x:s.x,z:s.z,T};const m=TAC_.saca[e.jx].rueda;if(!m)return null;
  for(let r=2;r<=m;r+=1.6)for(let i=0;i<16;i++){
    const c=Math.cos(i*0.3927),n=Math.sin(i*0.3927),X=s.x+c*r,Z=s.z+n*r;if(rayoMuro(s.x,s.y+0.35,s.z,c,0,n,r+0.3)<r+0.2||tapado(x,tacBoca(e),z,X,s.y+0.5,Z))continue;
    const T=tacArco(x,tacBoca(e),z,X,s.y+0.3,Z);if(T)return{x:X,z:Z,T};
  }
  return null;
}
const tacYa=e=>!(e.pes.tiro>RUT.reloj)||e.pes.R&&e.pes.R.tope; // recién tiró: primero avanza, salvo que no tenga por dónde llegar
// ¿puede tirarle desde donde está? Si puede, parte
function tacTira(e,j){
  const S=TAC_.saca,s=j.st,d=pesD(e,s),Q=e.pes.tac;if(!S[e.jx]||!tacYa(e)||!tacLibre(e)&&!(Q&&(Q.tapada||Q.tira)&&e.pes.acc==="anda"&&e.stun<=0)||d<S.lejos[0]||d>S.lejos[1]||e.jx==="apretados"&&e.pes.x[0])return false; // partido en dos no le quedan brazos
  if(!tacBlanco(e,e.x,e.z,s))return false;tacSuelta(e);e.pes.tiro=RUT.reloj+S.otra[tacCaza(j).length<TAC_.junta.minimo?0:1];return pesEmpieza(e,"arroja",j);
}
function tacSaca(j,T,L){
  const S=TAC_.saca,s=j.st;
  for(const e of L)if((T.fase!==2||e.jx==="balon"||e.pes.R&&e.pes.R.tope)&&tacTira(e,j)){T.saT=simRR(...S.cada)*(T.quieto>S.insiste?0.5:1);return true;}
  T.saT=0.6;const e=!L.some(e=>e.pes.tac&&e.pes.tac.tira)&&L.find(e=>S[e.jx]&&tacYa(e)&&tacLibre(e)&&!(e.jx==="apretados"&&e.pes.x[0])),P=e&&tacPuesto(e,s);if(P)e.pes.tac={j,t:0,tira:true,x:P[0],z:P[1]},tacRuta(e);else if(e)T.saT=2;return false;
}
// el lugar más cercano a ella desde donde el tiro sí llega
function tacPuesto(e,s){
  const S=TAC_.saca,C=cuerpoClase(e),L=[];for(const r of S.puesto)for(let i=0;i<12;i++){const x=s.x+Math.cos(i*0.5236)*r,z=s.z+Math.sin(i*0.5236)*r;L.push([x,z,Math.hypot(x-e.x,z-e.z)]);}
  const no=e.pes.noLlego||[];return L.sort((p,q)=>p[2]-q[2]).find(([x,z])=>!no.some(q=>Math.hypot(q[0]-x,q[1]-z)<1.5)&&!eOverlap(e,x,z)&&Math.abs(cuerpoSuelo(x,z,e.y,cuerpoPie(e),C.paso)-e.y)<1&&tacBlanco(e,x,z,s));
}
function tacVaPuesto(e,a,j,dt,C){
  const Q=a.tac;if(a.R&&a.R.tope||Q.t>TAC_.saca.busca)(a.noLlego||(a.noLlego=[])).push([Q.x,Q.z])>8&&a.noLlego.shift(); // a ese puesto no se llega: la próxima, otro
  if(Q.j!==j||Q.t>TAC_.saca.busca||!TAC.quieto(j)||a.R&&a.R.tope||pesD(e,j.st)<4&&OBJ.seen){tacSuelta(e);return null;}
  e.prov=Math.max(e.prov,2);return Math.hypot(Q.x-e.x,Q.z-e.z)<0.6?pesQuieta(e,dt,pesHacia(e,j.st)):pesCamina(e,Q.x,Q.z,C.vel*TAC_.junta.vel*e.prisa,dt);
}
for(const k of ["apretados","balon"])PES_HACE[k].arroja=(e,a,dt,C)=>{
  const S=TAC_.saca,Q=S[k],j=e.obj,s=j&&j.st;if(!s){pesListo(e);return 0;}
  if(a.t<Q.avisa)a.dir=pesHacia(e,s);pesQuieta(e,dt,a.dir,5);
  if(a.t>=Q.avisa&&!a.ya){a.ya=1;const y=tacBoca(e),B=tacBlanco(e,e.x,e.z,s);if(B)ZA.arroja({k,x:red2(e.x),y:red2(y),z:red2(e.z),tx:red2(B.x),ty:red2(s.y),tz:red2(B.z),rx:red2(s.x),rz:red2(s.z),T:B.T,r:Q.r,dmg:pesDano(e,Q.dano)});}
  if(a.t>=Q.avisa+0.45)pesPoner(e,"recupera");return 0;
};
// lo que vuela. Cae donde estaba la persona cuando lo soltó: con correrse basta
let TAC_GEO=null;
function tacCosa(k){
  TAC_GEO||(TAC_GEO={roca:rocaGeo(1,1,1),tubo:new THREE.CylinderGeometry(0.17,0.17,0.62,14),cuello:new THREE.CylinderGeometry(0.05,0.08,0.13,8)});let m;
  if(k==="balon"){const c=new THREE.MeshStandardMaterial({color:0x474d38,roughness:0.7,metalness:0.35}),q=new THREE.Mesh(TAC_GEO.cuello,c);m=new THREE.Group();q.position.y=0.37;m.add(new THREE.Mesh(TAC_GEO.tubo,c),q);}
  else{m=new THREE.Mesh(TAC_GEO.roca,new THREE.MeshStandardMaterial({color:0x6f6a62,roughness:0.95}));m.scale.set(0.62,0.4,0.52);}
  m.traverse(q=>{q.castShadow=true;});return m;
}
ZA.arroja=o=>{
  const S=TAC_.saca,Q=S[o.k],vy=(o.ty-o.y)/o.T+S.g*o.T/2,gas=o.k==="balon";let m=null,cayo=false,son=0;const A=avpCirculo(gas?{x:o.rx,z:o.rz,y:o.ty,r:o.r,piel:"niebla"}:{x:o.tx,z:o.tz,y:o.ty,r:o.r,cae:1}); // la piedra bota gravilla donde va a caer; el gas se junta hasta donde va a reventar
  if(!SIN_DIBUJO)scene.add(m=tacCosa(o.k));
  const suena=(k,v)=>{if(!SIN_DIBUJO)sfx(k,{v:v*clamp(1.2-Math.hypot(st.x-o.tx,st.z-o.tz)/45,0,1),en:{x:o.tx,y:o.ty,z:o.tz}});};
  return ZA._.add({cae:{x:o.rx,z:o.rz,r:o.r},step(dt){
    const t=Math.min(this.t,o.T),k=t/o.T;
    if(m){const y=o.y+vy*t-S.g*t*t/2;m.position.set(o.x+(o.tx-o.x)*k,Math.max(o.ty+0.18,y),o.z+(o.tz-o.z)*k);if(k<1)m.rotation.set(this.t*6,this.t*2.3,this.t*1.4);else{const v=clamp((this.t-o.T)/(Q.mecha||1),0,1),q=1-(1-v)*(1-v);m.position.x+=(o.rx-o.tx)*q;m.position.z+=(o.rz-o.tz)*q;m.rotation.set(q*Math.hypot(o.rx-o.tx,o.rz-o.tz)/0.17,Math.PI/2-Math.atan2(o.rz-o.tz,o.rx-o.tx),Math.PI/2,"YXZ");}}
    A.paso(gas?this.t/(o.T+Q.mecha):k);if(k<1)return true;
    if(!cayo){cayo=true;
      if(gas){suena("clang",0.9);suena("valvula",1.3);}
      else{A.pega();puff(o.tx,o.ty+0.25,o.tz,24,0x8d867a,5,3);puff(o.tx,o.ty+0.2,o.tz,10,0x6f6a62,4,3.5,12,0.8);suena("martillazo",0.9);suena("escombro",0.9);
        for(const j of pesBlancos(o.tx,o.tz,o.r)){const s=j.st;if(Math.abs(s.y-o.ty)>1.9||!j.npc&&s.dashT>0||golpeTapado(o.tx,o.ty+1.2,o.tz,s)||enRed)continue;
          if(!j.npc)pesAbre(s);if(!j.npc&&s.invuln>0)continue;danoDe({x:o.tx,y:o.ty,z:o.tz});hurt(o.dmg,j);
          if(!j.npc&&s.hp>0){let g=Math.atan2(s.z-o.tz,s.x-o.tx);if(pesD({x:o.tx,z:o.tz},s)<0.3)g=Math.atan2(o.tz-o.z,o.tx-o.x);s.vx+=Math.cos(g)*Q.bota;s.vz+=Math.sin(g)*Q.bota;s.shake=Math.max(s.shake||0,0.5);}}
        return false;}
    }
    if(!SIN_DIBUJO&&(son-=dt)<=0){son=0.06;puff(o.tx,o.ty+0.25,o.tz,1,0xc9cfc8,1.8,0.8,-1,0.6);}
    if(this.t<o.T+Q.mecha)return true;
    if(!enRed)ZA.estalla({x:o.rx,y:o.ty+0.5,z:o.rz,r:o.r,dmg:o.dmg});return false; // en red, la explosión la avisa el servidor
  },end(){A.fin();if(m){scene.remove(m);m.traverse(q=>{if(q.material)q.material.dispose();});}}});
};

/* ================= Llamar al resto ================= */
function tacSueltas(e,j){const Q=TAC_.llama;return enemies.filter(o=>o!==e&&o.pes&&!o.grande&&!o.isBoss&&o.hp>0&&o.prov<=0&&o.alert<=0&&!o.ret&&o.pes.acc==="anda"&&Math.abs(o.y-j.st.y)<4&&pesD(o,e)<Q.r).sort((p,q)=>pesD(p,e)-pesD(q,e)).slice(0,Q.max);}
function tacLlama(j,T,L){
  const Q=TAC_.llama,s=j.st;T.llT=1.5;if(L.some(e=>e.jx==="sirena"))return; // para eso está ella
  const e=L.filter(e=>Q.quienes.includes(e.jx)&&tacLibre(e)&&e.state==="chase"&&pesD(e,s)>Q.lejos[0]&&pesD(e,s)<Q.lejos[1]).pop(); // la más lejana: hay que ir por ella o darle de lejos
  if(e&&tacSueltas(e,j).length){T.llT=simRR(...Q.cada);e.pes.dolor=0;pesEmpieza(e,"avisa",j);}
}
for(const k of TAC_.llama.quienes)PES_HACE[k].avisa=(e,a,dt)=>{
  const Q=TAC_.llama,j=e.obj,s=j&&j.st;if(!s){pesListo(e);return 0;}
  pesQuieta(e,dt,pesHacia(e,s));if(a.t<Q.avisa)return 0;
  const L=tacSueltas(e,j);L.forEach((o,i)=>{Object.assign(o,{prov:14,alert:14,lastX:s.x,lastZ:s.z,lastY:s.y,obj:j});if(i<Q.flanco&&TAC_.flanco.quienes.includes(o.jx)&&Math.abs(o.y-s.y)<2.5)tacManda(o,j,pesHacia({x:s.x,z:s.z},e));});
  pesListo(e);return 0;
};
// le pegaron: si estaba llamando y fue harto, se calla. La que se abría y la descubren, ataca
function tacGolpe(e,dmg){const a=e.pes;if(a.acc!=="avisa")return;if((a.dolor=(a.dolor||0)+dmg)>e.max*TAC_.llama.corta){pesListo(e);e.stun=Math.max(e.stun,TAC_.llama.aturde);}}

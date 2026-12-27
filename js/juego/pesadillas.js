/* Metrorunners · js/juego/pesadillas.js — las Pesadillas: lo que reemplazó a los zombis. Cada una nace de un miedo cotidiano de Santiago.
   Aquí va lo común: números, percepción (vista, ruidos, campamento, correa), caminar, pegar, puntos débiles y red. Lo que hace cada una está en
   pesadillas-mentes.js; cuerpo, animación y sonido, en pesadillas-vista.js y pesadillas-poses.js. Se enchufan al motor por la tabla JEFX (comun: true).
   Todo ataque avisa antes con una postura y un sonido (1 a 1,5 s); no hay marcas en el suelo. Punto débil = cuenta como tiro a la cabeza.
   Corre igual jugando solo y en el servidor (allá dentro de redEnMundo). Script clásico: el orden de carga de index.html importa. */
"use strict";
CONFIG.pesadillas={
  // vida: por la vida base de CONFIG.campamentos · vel: m/s cazando · anda: m/s tranquila · giro: rad/s · dano: por el daño base · debil: cuánto multiplica el punto débil
  tipos:{
    apretados:{vida:3.4,vel:2.7,anda:1,giro:3.2,r:0.75,h:2.1,blanco:0.95,xp:2.4,kb:0.35,debil:2,ver:24,pausa:[1.4,2.4],
      frenada:1.15,empuja:0.65,empujaVel:7.5,llega:3.6,dano:1.5,aplasta:1.8,recupera:0.9,cabeza:0.3,mitadVida:0.32,fila:1.6},
    atrasado:{vida:1.7,vel:5.4,anda:1.5,giro:5,r:0.45,h:1.6,blanco:0.65,xp:1.6,kb:0.6,debil:2,ver:30,pausa:[1.2,2.4],
      patea:1.1,carga:13,largo:24,desde:5,aturde:2.6,aturdidoMul:2,derrapa:0.75,maletin:0.85,llega:2.5,dano:2,recupera:0.6},
    balon:{vida:4,vel:2.1,anda:0.9,giro:2,r:1,h:2.1,blanco:1.05,xp:2.4,kb:0.15,debil:1.5,ver:22,pausa:[1.6,2.6],
      silba:1.5,llega:2.6,abraza:1.6,dano:1.1,valvula:0.12,desde:4,revienta:0.8,vuela:1.5,radio:6,explota:5.5},
    sirena:{vida:2,vel:2.6,anda:0.9,giro:2.4,r:0.45,h:2.6,blanco:0.6,xp:2.6,kb:0.5,debil:3,ver:46,pausa:[7,10],
      alza:1.2,grita:1.7,llama:80,bota:8,alcance:40,dano:1.2,techo:0.65},
    dearriba:{vida:2,vel:3.8,anda:1.4,giro:4,r:0.6,h:0.8,blanco:0.75,xp:2.2,kb:0.5,debil:2,ver:20,pausa:[1,1.8],
      polvo:1.3,cae:0.34,agarra:1.8,lleva:2.4,muerde:0.8,dano:0.8,dura:6,forcejeo:6,suelta:0.14,aterriza:1.1,zarpa:1,llega:1.9,pisoMax:9},
    jauria:{vida:0.75,vel:6.6,anda:2,giro:7,r:0.35,h:0.72,blanco:0.5,xp:0.6,kb:1,debil:1.6,ver:30,pausa:[1.8,3],
      manada:[4,6],cerco:5,agacha:1,salta:0.45,saltaVel:11,dano:0.8,bota:0.8,recupera:0.6,huye:10},
    polillas:{vida:2.2,vel:4.6,anda:1.6,giro:6,r:0.9,h:2.3,blanco:1.1,xp:1.8,kb:0,debil:1,ver:34,pausa:[2,3.4],
      forma:1.2,envuelve:4.5,cerca:1.4,dano:0.45,cada:0.5,bala:0.3,dispersa:42,suelta:3,olvida:1.4,apaga:7,noche:0.4},
    manoteo:{vida:1,vel:4.2,anda:1.6,giro:7,r:0.4,h:0.95,blanco:0.6,xp:2,kb:0.8,debil:2,ver:26,pausa:[1,1.6],
      tintinea:1.1,manotea:0.42,lanza:8.5,llega:1.6,dano:0.6,huye:7.6,sube:6,altoMax:16,dura:16,lejos:60}
  },
  tope:{apretados:3,atrasado:3,sirena:1,jauria:1,polillas:2,balon:2,dearriba:3,manoteo:2}, // máximo por campamento (la jauría cuenta por manada)
  relleno:["atrasado","manoteo","dearriba","apretados","balon"], // si todas las del campamento llegaron a su máximo, sale la que menos haya de estas (antes eran siempre Apretados)
  nocturnas:["jauria","polillas"],deDia:["atrasado","manoteo","dearriba"], // las nocturnas, de día, se cambian por una de estas (según el lugar)
  corta:["frenada","patea","maletin","silba","alza","zarpa","agacha","forma","tintinea"], // avisos que se cortan al aturdirla
  empujaMax:14,
  angosto:{r:0.3,dura:2.5,desde:40,cuales:["apretados","atrasado","sirena","dearriba","polillas","manoteo"]}, // las que caben de lado por una puerta de una hoja (m de medio cuerpo, s que sigue así, m a la presa). El Balón y las grandes no: de esas sí protege una pieza
  lejos:125, // m: más allá no se dibujan
  prueba:{apretados:5,atrasado:3,balon:2,sirena:1,dearriba:2,jauria:1,polillas:2,manoteo:2} // cuántas salen con ?pesadilla=<nombre>
};
const PES=CONFIG.pesadillas,PES_T=PES.tipos,PES_HACE={},PES_ES={}; // PES_HACE[tipo][acción](e,a,dt) · PES_ES[tipo]: nace, busca, ataca, golpe
const PES_ACC=["anda","recupera","frenada","empujon","patea","carga","derrapa","aturdido","maletin","silba","abraza","revienta","cohete","vigila","alza","grita","techo","polvo","cae","aterriza","arrastra","trepa","zarpa",
  "agacha","salta","huye","forma","envuelve","dispersa","tintinea","manotea","sube"];
const pesDano=(e,m)=>Math.max(1,Math.round(((CC_.danoBaseZombi||5)+(CC_.danoEscalaNivel||0.95)*e.lvl)*m));
const pesD=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const pesHora=()=>redMundo?sudarioHora(redMundo)[0]:CICLO.ahora();
const pesNoche=()=>CICLO.en(pesHora()).noche;
// qué sale de verdad a esta hora
const pesTurno=(v,s=0)=>PES.nocturnas.includes(v)&&pesNoche()<0.45?PES.deDia[s%PES.deDia.length]:v;
function pesPoner(e,acc){const a=e.pes;a.antes=a.acc;a.acc=acc;a.t=0;a.n++;a.ya=null;if(!SIN_DIBUJO)pesSuena(e);}
function pesListo(e){const C=PES_T[e.pes.k];e.pes.pausa=simRR(...C.pausa)*(TAC.quieto(e.obj)>TAC_.apura.desde?TAC_.apura.pausa:1);pesPoner(e,"anda");}

/* ---- a quién ---- jugadores que se pueden golpear y gente de las comunidades */
const pesSirve=j=>j.npc?j.humano.hp>0:!jugadorOculto(j)&&!j.st.inmovil;
function pesBlancos(x,z,r){
  const L=players.filter(j=>pesSirve(j)&&Math.hypot(j.st.x-x,j.st.z-z)<r);
  for(const j of aliados())if(Math.hypot(j.st.x-x,j.st.z-z)<r)L.push(j);
  for(const h of enemies)if(h.hu&&h.px&&h.hp>0&&Math.hypot(h.x-x,h.z-z)<r)L.push(h.px);
  return L;
}
// pega a j con m veces el daño base; emp: lo bota hacia afuera (m/s), sube: hacia arriba. false si lo esquivó o hay un muro
function pesPega(e,j,m,emp=0,sube=0){
  const st=j.st;if(!j.npc&&(st.dashT>0||st.invuln>0)||golpeTapado(e.x,pechoDe(e),e.z,st))return false;
  danoDe(e);muerde(pesDano(e,m),j,"golpe");
  if(!j.npc&&emp&&st.hp>0){const d=pesD(st,e)||1;st.vx+=(st.x-e.x)/d*emp;st.vz+=(st.z-e.z)/d*emp;if(sube)st.vy=Math.max(st.vy,sube);}
  return true;
}
// golpe seguido de otro: no lo frena la pausa corta entre golpes (0,55 s), pero sí la protección al revivir o reaparecer
const pesAbre=st=>{if(st.invuln<=0.56)st.invuln=0;};
// al frente de e: a lo más "largo" m adelante y "ancho" m a cada lado
function pesAlFrente(e,ang,largo,ancho){
  const c=Math.cos(ang),s=Math.sin(ang),y=e.y+(e.air||0);
  return pesBlancos(e.x,e.z,largo+1).filter(j=>{const dx=j.st.x-e.x,dz=j.st.z-e.z,d=dx*c+dz*s;return d>-0.4&&d<largo&&Math.abs(dz*c-dx*s)<ancho&&Math.abs(j.st.y-y)<e.h+0.4;});
}

/* ---- moverse ---- */
// avanza con esa velocidad, chocando y empujado por los golpes; devuelve qué fracción de lo pedido se movió
function pesMueve(e,vx,vz,dt){
  const x=e.x,z=e.z;e.vx=vx+e.kx;e.vz=vz+e.kz;const k=Math.max(0,1-7*dt);e.kx*=k;e.kz*=k;moveEnemy(e,dt);
  const q=Math.hypot(vx,vz)*dt;return q>1e-5?Math.hypot(e.x-x,e.z-z)/q:1;
}
// camina hacia (x,z): agarra velocidad de a poco, gira de a poco y rodea lo que tenga al frente si se traba
function pesCamina(e,x,z,vel,dt,mira){
  const a=e.pes,C=PES_T[a.k],dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz);
  if(e.frena>0){e.frena-=dt;vel*=HAB.grafitera.tactica.frena;}
  let rx=x,rz=z,justo=0;if(d>0.6&&!e.guia)[rx,rz,justo]=pesRumbo(e,x,z,dt);
  const dr=Math.hypot(rx-e.x,rz-e.z);if(dr<0.25&&!justo)vel=0;
  let ang=dr>0.01?Math.atan2(rz-e.z,rx-e.x):a.ang;
  if(a.rodea>0){a.rodea-=dt;ang+=a.lado*1.25;}else if(vel>0&&!e.guia)ang+=cuerpoEsquiva(e,ang,x,z);
  const f=d>0.25||mira!=null?ariEncara(e,mira??ang,C.giro,dt):0;
  a.v+=clamp(vel*(mira!=null?1:Math.max(0.15,Math.cos(Math.min(f,1.4))))-a.v,-14*dt,(C.arranque||9)*dt);if(justo)a.v=Math.min(a.v,dr/dt);
  const k=pesMueve(e,Math.cos(ang)*a.v,Math.sin(ang)*a.v,dt);
  if(a.v>0.8&&k<0.35&&!e.puerta){if((a.traba+=dt)>0.3){a.traba=0;if(eOverlap(e,e.x,e.z))pesLibra(e);if(a.R){a.R.L=null;a.R.t=0;}a.rodea=simRR(0.3,0.6);a.lado=pesRecta(e,e.x,e.z,e.x+Math.cos(ang+1.25),e.z+Math.sin(ang+1.25))?1:-1;}}else a.traba=Math.max(0,a.traba-dt);
  a.ang=ang;return a.v*Math.min(1,k);
}
// quedó metida en un muro (nació muy justa o la empujaron): al lugar libre más cercano de su mismo piso (sin eso, desde la torre salía a la calle)
function pesLibra(e,max=4){for(let r=0.4;r<max;r+=0.4)for(let g=0;g<6.28;g+=0.52){const x=e.x+Math.cos(g)*r,z=e.z+Math.sin(g)*r;if(!eOverlap(e,x,z)&&Math.abs(cuerpoSuelo(x,z,e.y,cuerpoPie(e),cuerpoClase(e).paso)-e.y)<1){if(r<0.5){e.x=x;e.z=z;}else e.sale=[x,z,0.8];return;}}} // lejos: se desliza hasta ahí (moveEnemy), no aparece de golpe
function pesQuieta(e,dt,ang,giro){if(ang!=null)ariEncara(e,ang,giro??PES_T[e.pes.k].giro,dt);e.pes.v=0;pesMueve(e,0,0,dt);return 0;}
// cielo raso sobre (x,z) para quien está a la altura y; 0 si no hay
function pesCielo(x,z,y){let m=1e9;for(const b of qBoxes(x-0.05,x+0.05,z-0.05,z+0.05))if(x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1&&b.y0>y+2.1&&b.y0<y+PES_T.dearriba.pisoMax)m=Math.min(m,b.y0);return m<1e8?m:0;}
// lo más alto que hay bajo (x,z) sin pasar por debajo de un alero: lo que hay que subir para estar ahí
function pesAlto(x,z,y){let m=groundYAt(x,z);for(const b of qBoxes(x-0.3,x+0.3,z-0.3,z+0.3))if(b.tag!=="f"&&b.x0<x+0.3&&b.x1>x-0.3&&b.z0<z+0.3&&b.z1>z-0.3&&b.y0<Math.max(y,m)+1.5)m=Math.max(m,b.y1);return m;}

/* ---- pensar ---- */
function pesPiensa(e,dt){
  if(e.mansa){pendMansa(e,dt);return;} // está en lo suyo (pendientes-modos.js)
  const a=e.pes,C=PES_T[a.k];if(a.ancho)rutEnsancha(e,dt);e.vision=C.ver*nocheMul(NOC.vision)*(e.corta||1);a.t+=dt;a.pausa-=dt;e.cool-=dt;e.flash-=dt;e.prov-=dt;e.wt-=dt;e.alert-=dt;if(e.ciega>0)e.ciega-=dt;if(e.stun>0)e.stun-=dt;if(e.tamS>0)e.tamS-=dt;if(e.tamA>0)e.tamA-=dt*CONFIG.golpes.tropieza.baja;
  if(e.stun>0.9&&PES.corta.includes(a.acc))pesPoner(e,"anda"); // dormida o aturdida en pleno aviso: no alcanza a atacar
  const S=PES_ES[a.k];if(S.paso)S.paso(e,C,a,dt);
  const f=a.acc==="sube"?cuerpoSube:PES_HACE[a.k][a.acc],mv=(f?f(e,a,dt,C):pesAnda(e,a,dt,C))||0;
  if(!enemies.includes(e))return;
  e.g.position.set(e.x,e.y+(e.air||0),e.z);
  zAnimate(e,dt,mv);if(!SIN_DIBUJO)dibujarEnemigo(e);
}
// lo que sabe: ve a alguien, oyó algo o le avisó su grupo. Deja en OBJ el objetivo y devuelve si está cazando
function pesSabe(e){
  const O=elegirObjetivo(e),st=O.j.st;
  if(O.seen){e.lastX=st.x;e.lastZ=st.z;e.lastY=st.y;e.alert=Math.max(e.alert,2.8);e.prov=Math.max(e.prov,2.8);campAlert(e.camp,st.x,st.z);}
  else for(const n of NOISES)if(Math.hypot(n.x-e.x,n.z-e.z)<=n.r*(n.type==="shot"?nocheMul(NOC.oido):1)){const t=n.type==="shot"?3.8:2.4;e.lastX=n.x;e.lastZ=n.z;e.alert=Math.max(e.alert,t);e.prov=Math.max(e.prov,2.4);campAlert(e.camp,n.x,n.z,t);break;}
  return !e.ret&&!O.fuera&&(e.prov>0||e.alert>0);
}
// ¿el puesto q está en el mismo lugar que la presa? Detrás de un muro o metido en uno, va derecho hacia ella: si no, en un pasillo se queda dudando en la puerta
const pesCabe=(e,st,q)=>!eOverlap(e,q[0],q[1])&&!tapado(st.x,st.y+0.9,st.z,q[0],st.y+0.9,q[1]);
function pesAnda(e,a,dt,C){
  const caza=pesSabe(e),seen=OBJ.seen,d=OBJ.d,j=OBJ.j,st=j.st,S=PES_ES[a.k],hd=Math.hypot(e.home.x-e.x,e.home.z-e.z);
  if(e.owner&&!enemies.includes(e.owner)&&d>48){removeEnemy(e);return 0;}
  if(hd>e.leash&&!e.owner)e.ret=true;else if(e.ret&&hd<6){e.ret=false;e.hp=Math.min(e.max,e.hp+e.max*0.35);}
  e.state=seen?"chase":caza?"investigate":e.ret?"return":"wander";
  if(e.stun>0)return pesQuieta(e,dt);
  if(caza){
    if(a.tac){const v=tacAnda(e,a,j,dt,C);if(v!==null)return v;}else if(e.evita)e.evita=null; // da la vuelta para entrar por detrás (pesadillas-tactica.js)
    if(seen&&a.pausa<=0&&Math.abs(st.y-e.y-(e.air||0))<e.h+1.2&&S.ataca&&S.ataca(e,a,j,d,C))return 0;
    if(seen&&S.lejos&&a.pausa<=0&&S.lejos(e,a,j,d,C))return 0;
    const up=cuerpoArriba(e,seen?st.x:e.lastX,seen?st.z:e.lastZ,seen?st.y:e.lastY,seen&&st.onGround===false,C.vel*e.prisa,dt);if(up!==null)return up;
    const ez=escCamina(e,seen?st.x:e.lastX,seen?st.z:e.lastZ,seen?st.y:e.lastY,C.vel*(seen?1:0.75)*e.prisa,dt);if(ez!==null)return ez; // está en otro piso de la torre: por la escala
    const q=seen&&S.busca?S.busca(e,a,j,d,C,dt):null;
    if(q&&!pesCabe(e,st,q))a.lado*=-1;else if(q)return pesCamina(e,q[0],q[1],C.vel*(q[2]??1)*e.prisa,dt,q[3]);
    const x=seen?st.x:e.lastX,z=seen?st.z:e.lastZ;
    if(seen?d<C.r+0.75:Math.hypot(x-e.x,z-e.z)<1.2){if(!seen)e.alert=Math.min(e.alert,0.6);return pesQuieta(e,dt,Math.atan2(z-e.z,x-e.x));}
    return pesCamina(e,x,z,C.vel*(seen?1:0.75)*e.prisa,dt);
  }
  if(e.casaY!==undefined){const v=escCamina(e,e.home.x,e.home.z,e.casaY,C.anda,dt);if(v!==null)return v;}
  if(e.ret)return pesCamina(e,e.home.x,e.home.z,C.vel,dt);
  patrolEnemy(e,1);if(!_wm[0]&&!_wm[1])return pesQuieta(e,dt);
  if(a.R&&a.R.tope&&a.R.vence<=0){a.R.tope=false;a.R.L=null;e.wt=0;if(e.slot===0&&e.camp&&e.camp.patrol&&e.camp.patrol.length)e.camp.patrolIndex=(e.camp.patrolIndex+1)%e.camp.patrol.length;} // a ese punto no se llega: camina hasta donde se puede y sigue con el siguiente
  return pesCamina(e,e.tx,e.tz,C.anda,dt);
}

/* ---- aparecer ---- */
// cuál sale en el lugar "slot" de un campamento: de noche o de día, sin pasarse del máximo de cada una y prefiriendo la que menos hay, para que no se repitan
function pesElige(c,slot){
  const P=c.pool,hay=k=>c.slots.reduce((n,s)=>n+(s&&s.jx===k&&!s.owner),0),L=[];
  if(!slot&&PES_T[P[0]].grande&&!hay(P[0]))return P[0]; // el foco de una grande siempre la tiene
  for(let i=0;i<P.length;i++){const k=pesTurno(P[i],slot+i);if(!L.includes(k))L.push(k);}
  const menos=(L,tope)=>{let b=null,bn=1e9;for(let i=0,d=simRnd()*L.length|0;i<L.length;i++){const k=L[(d+i)%L.length],n=hay(k);if((!tope||n<(PES.tope[k]||99))&&n<bn){b=k;bn=n;}}return b;};
  return menos(L,true)||menos(PES.relleno,false);
}
function pesPrepara(e){
  const k=e.zm.jx,C=PES_T[k];Object.assign(e,{jx:k,r:C.r,h:C.h,blanco:C.blanco,kbRes:C.kb,xpMul:C.xp,vision:C.ver,announced:true,prisa:simRR(0.93,1.07),alert:0,caja:C.caja,grande:C.grande});if(C.jefe){e.isBoss=true;e.name=C.jefe;} // con barra de vida
  e.hp=e.max=Math.round(e.max*C.vida);
  e.pes={k,acc:"anda",antes:"anda",t:0,n:1,pausa:simRR(0.4,1.6),v:0,ang:0,dir:0,lado:1,rodea:0,traba:0,parte:"cuerpo",x:[0,0],ya:null};
  if(!enRed&&PES_ES[k].nace)PES_ES[k].nace(e,e.pes,C); // en red, lo que sigue lo decide el servidor
}

/* ---- dónde le duele ---- zona 0: cuerpo · 1 a 3: puntos débiles (los lugares, en PESV.tipos: pesadillas-poses.js) ---- */
function pesGolpe(e,dmg,kb,zona,j){
  const a=e.pes,C=PES_T[a.k],S=PES_ES[a.k];a.parte=zona?"debil":"cuerpo";
  if(S.golpe&&(dmg=S.golpe(e,a,dmg,zona,j,C,kb))<=0)return 0;
  dmg=zona&&!S.zona?dmg*C.debil:dmg;tacGolpe(e,dmg);return dmg;
}
function pesBota(j,s){if(j.npc)return;const st=j.st;st.agT=Math.max(st.agT,s);st.shake=Math.max(st.shake||0,0.5);} // lo deja en el suelo s segundos
// llama a las demás: todas las que estén a menos de r m van hacia (x,z)
function pesLlama(x,z,r,t=12){for(const o of enemies)if(o.pes&&Math.hypot(o.x-x,o.z-z)<r){o.prov=Math.max(o.prov,t);o.alert=Math.max(o.alert,t);o.lastX=x;o.lastZ=z;o.ret=false;}}

/* ---- red: por tipo, [id, n, acción, de qué viene, dos números propios de cada una] solo cuando cambia ---- */
function pesVer(k,L,j){
  const V=j.pesV||(j.pesV={}),M=V[k]||(V[k]=new Map()),o=[],ya=new Set();
  for(const e of L){if(e.jx!==k)continue;const a=e.pes,q=[e.id,a.n,PES_ACC.indexOf(a.acc),PES_ACC.indexOf(a.antes),a.x[0],a.x[1]],s=q.join();ya.add(e.id);if(M.get(e.id)!==s){M.set(e.id,s);o.push(q);}}
  for(const id of M.keys())if(!ya.has(id))M.delete(id);
  return o.length?o:undefined;
}
function pesRecibe(L){
  for(const [id,n,acc,antes,x0,x1] of L){
    const e=ZR.porId.get(id),a=e&&e.pes;if(!a)continue;
    a.x=[x0,x1];if(a.n!==n){Object.assign(a,{antes:PES_ACC[antes],acc:PES_ACC[acc],t:0,n});pesSuena(e);}
  }
}
function pesModelo(k){const g=new THREE.Group();g.rotation.order="YXZ";const zm={g,v:k,jx:k,atk:0,J:{},legs:[],arms:[]};if(!SIN_DIBUJO)pesViste(zm,k);return zm;}
const pesEnchufa=k=>JEFX[k]={comun:true,prepara:pesPrepara,piensa:pesPiensa,golpe:pesGolpe,apunta:()=>0,parte:e=>e.pes.parte,ver:(L,j)=>pesVer(k,L,j),recibe:pesRecibe,modelo:()=>pesModelo(k),oculto:()=>false,
  pruebaEn:null,muere:(e,j)=>PES_ES[k].muere&&PES_ES[k].muere(e,e.pes,j),anima(){},impacto:()=>"hit",cae(){},caidos(){},borra(){},probar(){}};
for(const k in PES_T)pesEnchufa(k); // las grandes, en pesadillas-grandes.js

/* ---- probarlas: ?pesadilla=<nombre>. Salen frente al jugador y vuelven a salir a los 5 s de morir todas ---- */
const pesPide=()=>{const k=new URLSearchParams(location.search).get("pesadilla");return PES_T[k]?k:null;};
const PES_PR={k:null,t:0,x:0,z:0};
function pesPrueba(dt){
  const k=PES_PR.k;if(!k)return;
  if(enemies.some(e=>e.prueba)||(PES_PR.t-=dt)>0)return;PES_PR.t=5; // cuenta solo las suyas: el mapa siempre tiene otras
  const st=players[0].st,yaw=st.face||0,n=PES.prueba[k],lvl=players[0].prog.lvl;
  for(let i=0;i<n;i++)for(let q=0;q<12;q++){
    const g=yaw+(i-(n-1)/2)*0.22+simRR(-0.1,0.1)*q,r=simRR(13,17)+q*0.4,e=spawnZombieAt(k,st.x-Math.sin(g)*r,st.z-Math.cos(g)*r,{lvl});
    if(!e)continue;e.prueba=true;e.leash=300;e.prov=e.alert=6;e.lastX=st.x;e.lastZ=st.z;break;
  }
}
JEFX.apretados.noche=dt=>pesPrueba(dt); // una sola vez por paso

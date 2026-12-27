/* Metrorunners · js/core/red-duelo.js — duelo 1v1: daño entre jugadores. La sala se crea con Duelo, en el menú (o ?duelo=1); en las demás nada de esto corre.
   Manda el servidor: cada tiro llega con su dirección (redTiro) y aquí se revisa con las mismas reglas de armas.js: muros, zombis de por
   medio, alcance, abanico, caída y cadencia. El rival se busca donde estaba cuando el que dispara lo vio (ida y vuelta + lo atrasado que
   se dibuja a los demás), hasta CONFIG.duelo.atrasoMax. Se carga también en Node. Script clásico: el orden de carga de index.html importa. */
"use strict";
const DU=CONFIG.duelo,DU_PASO=1/60;
const RIVALES=[]; // blancos que rayoEnemigos revisa además de los enemigos: {rival, hp, r, x, y, z, h}. Vacía fuera del duelo
const dueloPide=()=>/[?&]duelo=1\b/.test(location.search);
const dueloAlto=s=>alturaTiro(s)+DU.sobreTiro; // deslizándose o agachado es un blanco más bajo
const dueloNuevo=()=>({antes:[],tiros:[],libre:0,prot:0});

/* ================= Servidor ================= */
// s: [arma, x, y, z, fuerza, distancia, abanico?]. Espera a que se aplique el último comando que llegó con él: así sale de donde estaba el jugador
function dueloRecibe(j,L,paso){for(const s of L)if(j.du.tiros.length<24)j.du.tiros.push({s,ack:j.recibido,paso});}
function dueloAnota(j){
  const s=j.st,A=j.du.antes;
  j.du.prot=Math.max(0,j.du.prot-DU_PASO);
  if(j.caida||s.hp<=0||s.pm){A.length=0;return;}
  A.push([s.x,s.y,s.z,dueloAlto(s)]);
  if(A.length>Math.ceil(DU.atrasoMax*60)+1)A.shift();
}
// los rivales de j, donde él los veía
function dueloBlancos(j,js){
  const n=Math.round(Math.min(DU.atrasoMax,(j.ws?.ida||0)/1000+CR_.retraso)*60);
  RIVALES.length=0;
  for(const q of js){
    const A=q.du.antes;
    if(q===j||!A.length||q.du.prot>0)continue;
    const [x,y,z,h]=A[Math.max(0,A.length-1-n)];
    RIVALES.push({rival:q,hp:1,r:DU.radio,x,y,z,h});
  }
}
const dueloDano=a=>a.danoDuelo||a.dano;
function dueloDana(j,q,dmg){
  if(q.caida||q.st.hp<=0)return;
  q.st.hp-=dmg*DU.dano;
  redMundo.mis.ev.push(["ciclo",{t:"pega",j:j.id}]);
  if(q.st.hp<=0){q.st.hp=0;redCae(q,"caido",j);}
}
// cuerpo a cuerpo: rivales al alcance de s mirando hacia (fx, fz). La usan el servidor, para el daño, y quien pega, para que el golpe se vea
function dueloToca(s,a,fx,fz){
  const oy=s.y+1.1;
  return RIVALES.filter(e=>{
    const dx=e.x-s.x,dz=e.z-s.z,l=Math.hypot(dx,dz)||0.001;
    return l<=a.alcance+e.r&&((dx*fx+dz*fz)/l>=0.35||l<=e.r+0.4)&&s.y<=e.y+e.h&&s.y+1.7>=e.y&&!tapado(s.x,oy,s.z,e.x,Math.min(oy,e.y+e.h*0.7),e.z);
  });
}
function dueloGolpe(j,a,d){
  const H=Math.hypot(d[0],d[2])||1;
  for(const e of dueloToca(j.st,a,d[0]/H,d[2]/H))dueloDana(j,e.rival,dueloDano(a));
}
function dueloTiro(w,j,[id,x,y,z,fu,dist,ab],t){
  const a=ARMAS[id],s=j.st,l=Math.hypot(x,y,z);
  if(a.lanza||id===DARDO&&!afinDe(j,a)||j.caida||s.inmovil||s.pm||s.hp<=0||!(l>0.5))return;
  // cadencia: los mensajes llegan disparejos y se perdona un adelanto, pero no se acumula. Las de un solo tiro también tienen que recargar
  if(t<j.du.libre-DU.adelanto)return;
  j.du.libre=Math.max(j.du.libre,t)+(a.cad*(a.cadAfin&&afinDe(j,a)?a.cadAfin:1)+(a.cap===1?a.recarga*0.45:0))*0.9;
  const d0=[x/l,y/l,z/l],k=clamp(ab||0,a.apunta||0,0.5),ox=s.x,oy=s.y+alturaTiro(s),oz=s.z;
  if(a.ranura==="cuerpo"){dueloGolpe(j,a,d0);return;}
  if(a.vel){ // vuela: mismas cuentas que lanzar
    const f=clamp(fu,0,1),v=a.vel*(0.45+0.55*f),d=desviar(d0,k),g=a.caida||0;
    w.balas.push({j,a,g,p:[ox,oy,oz],v:[d[0]*v,d[1]*v+0.5*g*clamp(dist||a.alcance,0,a.alcance)/v,d[2]*v],vida:a.alcance/v*1.6,dmg:dueloDano(a)*(0.35+0.65*f)});
    return;
  }
  const suma=new Map();
  for(let i=0;i<(a.perdigones||1);i++){
    const d=desviar(d0,k),suelo=d[1]<0?-oy/d[1]:Infinity,h=rayoEnemigos(ox,oy,oz,d[0],d[1],d[2],Math.min(a.alcance,suelo,rayoMuro(ox,oy,oz,d[0],d[1],d[2],a.alcance)));
    if(h.e&&h.e.rival)suma.set(h.e,(suma.get(h.e)||0)+(h.cabeza?DU.cabeza:1));
  }
  for(const [e,n] of suma)dueloDana(j,e.rival,dueloDano(a)*n*(a.perdigones?clamp(1.25-Math.hypot(e.x-ox,e.z-oz)/a.alcance,0.35,1):1));
}
// un paso de un virote, clavo o dardo. true si terminó
function dueloVuela(b){
  b.vida-=DU_PASO;b.v[1]-=b.g*DU_PASO;
  const p=b.p,L=Math.hypot(...b.v)*DU_PASO||1e-6,d=b.v.map(c=>c*DU_PASO/L),suelo=d[1]<0?Math.max(0,(0.02-p[1])/d[1]):Infinity;
  const tope=Math.min(L,suelo,rayoMuro(p[0],p[1],p[2],d[0],d[1],d[2],L+0.02)),h=rayoEnemigos(p[0],p[1],p[2],d[0],d[1],d[2],tope,0.1);
  if(h.e){if(h.e.rival)dueloDana(b.j,h.e.rival,b.dmg*(h.cabeza?DU.cabeza:1));return true;}
  for(let i=0;i<3;i++)p[i]+=d[i]*L;
  return tope<L||b.vida<=0;
}
// un paso de 1/60 s, después de mover a los jugadores. paso: el de la sala
function redPasoDuelo(w,js,paso){
  for(const j of js)dueloAnota(j);
  w.balas=w.balas.filter(b=>js.includes(b.j)); // quien se fue ya no pega
  if(!w.balas.length&&!js.some(j=>j.du.tiros.length))return;
  redEnMundo(w,js,()=>{
    try{
      for(const j of js){
        const T=j.du.tiros;
        while(T.length&&(j.ack>=T[0].ack||paso-T[0].paso>30)){dueloBlancos(j,js);dueloTiro(w,j,T.shift().s,paso*DU_PASO);}
      }
      w.balas=w.balas.filter(b=>{dueloBlancos(b.j,js);return !dueloVuela(b);});
    }finally{RIVALES.length=0;}
  });
}
// la sala es de duelo: solo los zombis y los cables de la arena
function dueloMundo(w){
  w.duelo=true;w.camps=ARENA.focos.map(([x,z])=>{addCamp(7,ARENA.x+x,ARENA.z+z,DU.zombis);return CAMPS.pop();});
  w.zonas=ARENA.cables.map(([a,b,c,d,e,f])=>zonaNueva("cuerda",ARENA.x+a,b,ARENA.z+c,null,{p2:[ARENA.x+d,e,ARENA.z+f]}));
  // f: espera (falta gente) · pelea · pausa (murió uno) · final (alguien ganó). p: rondas ganadas por jugador · hay: armas que siguen en su lugar
  w.ronda={f:"espera",t:0,n:0,p:{},lado:0,tic:0,hay:ARENA.armas.map(()=>true)};
}
// lo deja en el punto de partida n (0 o 1), mirando al centro
function dueloPone(j,n){
  const [x,y,z]=ARENA.partida[n%2],s=j.st;
  ponerEn(s,ARENA.x+x,y+0.02,ARENA.z+z,Math.atan2(x,z));
  torreSuelta(s);Object.assign(s,{pm:false,onGround:true,agT:0,sta:100,exh:false});
  Object.assign(j.du,{antes:[],tiros:[],prot:DU.proteccion});
}
// murió y está solo en la sala: vuelve sin esperar ronda (la llama redPasoCiclo)
const dueloVuelve=j=>dueloPone(j,j.lugar||0);
// altura del aire contaminado a los t s de la ronda; igual en los dos lados
const dueloAire=t=>(t-DU.aire.desde)/(DU.aire.hasta-DU.aire.desde)*DU.aire.alto;
function rondaNueva(w,js){
  const r=w.ronda,ev=w.mis.ev;
  r.f="pelea";r.t=r.tic=0;r.n++;r.lado^=1;r.hay.fill(true);w.balas=[];
  enemies.length=NOISES.length=0;ZA.lista.length=0;
  for(const c of CAMPS){c.active=false;c.slots=[];c.alertT=0;}
  for(let i=ZONAS.length-1;i>=0;i--)if(ZONAS[i].jid)ZONAS.splice(i,1); // quedan los cables
  js.forEach((j,i)=>{
    j.caida=null;j.golpes.length=j.zonas.length=0;
    dueloPone(j,i+r.lado);
    Object.assign(j.st,{inmovil:false,arrastra:false,hp:hpMax(j.prog),invuln:1});
  });
  ev.push(["ciclo",{t:"ronda",n:r.n,l:js.map(j=>[j.id,j.st.x,j.st.y,j.st.z,j.st.face])}]);
}
// un paso de dt s de las rondas. w.ronda=null: sin rondas (tests/red-duelo.js)
function redPasoRonda(w,js,dt){
  const r=w.ronda;if(!r)return;
  if(js.length<2){if(r.f!=="espera")Object.assign(r,{f:"espera",n:0,p:{}});r.t=0;return;}
  r.t+=dt;
  redEnMundo(w,js,()=>{
    const ev=w.mis.ev;
    if(r.f==="espera"){if(r.t>=DU.espera)rondaNueva(w,js);return;}
    if(r.f==="pausa"){if(r.t>=DU.reaparecer)rondaNueva(w,js);return;}
    if(r.f==="final"){if(r.t>=DU.descanso){r.p={};r.n=0;rondaNueva(w,js);}return;}
    const vivos=()=>js.filter(j=>!j.caida&&j.st.hp>0),aire=dueloAire(r.t);
    for(const j of vivos())ARENA.armas.forEach((a,i)=>{ // se toman al pasar: son del primero que llega
      if(!r.hay[i]||Math.hypot(ARENA.x+a.x-j.st.x,ARENA.z+a.z-j.st.z)>1.1||Math.abs(a.y-j.st.y)>1.2)return;
      r.hay[i]=false;ev.push(["ciclo",{t:"toma",j:j.id,i}]);
    });
    if(aire>0&&(r.tic-=dt)<=0){
      r.tic=DU.aire.cada;
      for(const j of vivos())if(j.st.y+1<aire&&(j.st.hp-=DU.aire.dano)<=0){j.st.hp=0;redCae(j);}
    }
    const V=vivos();
    if(V.length===js.length)return;
    r.f="pausa";r.t=0;
    if(V.length!==1)return; // cayeron los dos a la vez: se repite sin punto
    const q=V[0];r.p[q.id]=(r.p[q.id]||0)+1;
    const fin=r.p[q.id]>=DU.gana;
    if(fin){r.f="final";for(const j of js)if(j.caida)j.caida.t=DU.descanso;}
    ev.push(["ciclo",{t:fin?"final":"punto",q:q.id}]);
  });
}
const dueloVer=w=>({f:w.ronda.f,t:red2(w.ronda.t),p:w.ronda.p,h:w.ronda.hay.map(v=>v?1:0)});

/* ================= Navegador ================= */
// cada cuadro: los rivales como se ven en pantalla, para que la mira y los proyectiles se detengan en ellos. El daño lo decide el servidor
function dueloMira(){
  RIVALES.length=0;
  if(!red.duelo)return;
  for(const o of otros.values())if(o.K.player.visible&&!o.s.inmovil&&!o.s.pm)RIVALES.push({rival:o,hp:1,r:DU.radio,x:o.pos.x,y:o.pos.y,z:o.pos.z,h:dueloAlto(o.s)});
}
const DUS_=["pega","duelo","ronda","punto","final","toma"];
function dueloSuceso(e){
  const yo=e.q===red.id;
  if(e.t==="pega"){if(e.j===red.id)sfx("hit");}
  else if(e.t==="ronda")dueloRonda(e);
  else if(e.t==="toma"){if(e.j===red.id)dueloToma(ARENA.armas[e.i]);}
  else if(e.t==="punto"){if(yo)toast("GANASTE LA RONDA","#83ffd7",true);}
  else if(e.t==="final")toast(yo?"GANASTE EL DUELO":"GANÓ "+misEl(e.q),yo?"#83ffd7":"#ff5060",true);
  else if(e.j===red.id)toast(e.q?"TE MATÓ "+misEl(e.q):"MORISTE","#ff5060",true);
  else if(e.q===red.id)toast("MATASTE "+misAl(e.j),"#83ffd7",true);
}

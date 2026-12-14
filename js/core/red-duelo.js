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
function dueloDana(j,q,dmg){
  if(q.caida||q.st.hp<=0)return;
  q.st.hp-=dmg*DU.dano;
  redMundo.mis.ev.push(["ciclo",{t:"pega",j:j.id}]);
  if(q.st.hp<=0){q.st.hp=0;redCae(q,"caido",j);}
}
// cuerpo a cuerpo: las mismas medidas que tubazo
function dueloGolpe(j,a,d){
  const s=j.st,H=Math.hypot(d[0],d[2])||1,fx=d[0]/H,fz=d[2]/H,oy=s.y+1.1;
  for(const e of RIVALES){
    const dx=e.x-s.x,dz=e.z-s.z,l=Math.hypot(dx,dz)||0.001;
    if(a.area?Math.hypot(dx-fx*1.3,dz-fz*1.3)>a.area+e.r:l>a.alcance+e.r||(dx*fx+dz*fz)/l<0.35&&l>e.r+0.4)continue;
    if(s.y>e.y+e.h||s.y+1.7<e.y||tapado(s.x,oy,s.z,e.x,Math.min(oy,e.y+e.h*0.7),e.z))continue;
    dueloDana(j,e.rival,a.dano);
  }
}
function dueloTiro(w,j,[id,x,y,z,fu,dist,ab],t){
  const a=ARMAS[id],s=j.st,l=Math.hypot(x,y,z);
  if(a.lanza||j.caida||s.inmovil||s.pm||s.hp<=0||!(l>0.5))return;
  // cadencia: los mensajes llegan disparejos y se perdona un adelanto, pero no se acumula. Las de un solo tiro también tienen que recargar
  if(t<j.du.libre-DU.adelanto)return;
  j.du.libre=Math.max(j.du.libre,t)+(a.cad*(a.cadAfin&&afinDe(j,a)?a.cadAfin:1)+(a.cap===1?a.recarga*0.45:0))*0.9;
  const d0=[x/l,y/l,z/l],k=clamp(ab||0,a.apunta||0,0.5),ox=s.x,oy=s.y+alturaTiro(s),oz=s.z;
  if(!a.mun){dueloGolpe(j,a,d0);return;}
  if(a.vel){ // vuela: mismas cuentas que lanzar
    const f=clamp(fu,0,1),v=a.vel*(0.45+0.55*f),d=desviar(d0,k),g=a.caida||0;
    w.balas.push({j,a,g,p:[ox,oy,oz],v:[d[0]*v,d[1]*v+0.5*g*clamp(dist||a.alcance,0,a.alcance)/v,d[2]*v],vida:a.alcance/v*1.6,dmg:a.dano*(0.35+0.65*f)});
    return;
  }
  const suma=new Map();
  for(let i=0;i<(a.perdigones||1);i++){
    const d=desviar(d0,k),suelo=d[1]<0?-oy/d[1]:Infinity,h=rayoEnemigos(ox,oy,oz,d[0],d[1],d[2],Math.min(a.alcance,suelo,rayoMuro(ox,oy,oz,d[0],d[1],d[2],a.alcance)));
    if(h.e&&h.e.rival)suma.set(h.e,(suma.get(h.e)||0)+(h.cabeza?DU.cabeza:1));
  }
  for(const [e,n] of suma)dueloDana(j,e.rival,a.dano*n*(a.perdigones?clamp(1.25-Math.hypot(e.x-ox,e.z-oz)/a.alcance,0.35,1):1));
}
// un paso de una flecha, clavo, dardo o bola de pintura. true si terminó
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
// vuelve al punto de inicio con la vida llena (la llama redPasoCiclo)
function dueloVuelve(j){
  const p=redAparicion(j.lugar||0);
  ponerEn(j.st,p.x,p.y,p.z,null);j.st.pm=false;
  Object.assign(j.du,{antes:[],tiros:[],prot:DU.proteccion});
}

/* ================= Navegador ================= */
// cada cuadro: los rivales como se ven en pantalla, para que la mira y los proyectiles se detengan en ellos. El daño lo decide el servidor
function dueloMira(){
  RIVALES.length=0;
  if(!red.duelo)return;
  for(const o of otros.values())if(o.K.player.visible&&!o.s.inmovil&&!o.s.pm)RIVALES.push({rival:o,hp:1,r:DU.radio,x:o.pos.x,y:o.pos.y,z:o.pos.z,h:dueloAlto(o.s)});
}
function dueloSuceso(e){
  if(e.t==="pega"){if(e.j===red.id)sfx("hit");}
  else if(e.j===red.id)toast(e.q?"TE MATÓ EL "+misNombre(e.q):"MORISTE","#ff5060",true);
  else if(e.q===red.id)toast("MATASTE AL "+misNombre(e.j),"#83ffd7",true);
}

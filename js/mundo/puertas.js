/* Metrorunners · js/mundo/puertas.js — las puertas de los edificios: cuáles hay, cómo está cada una, su choque, sus cerraduras y cómo se rompen.
   No dibuja nada (eso es js/juego/puertas-vista.js): también corre en el servidor, donde cada sala tiene sus propias puertas (puertasSala).
   Cada puerta tiene un número fijo según el orden en que se arma el mapa, igual en todos los PC. Los números de juego: CONFIG.puertas.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const PU=CONFIG.puertas;
// estado de una puerta, en un solo número que viaja por la red
const PB={abierta:1,libre:2,rota:4,llave:8,buzon:16}; // libre: ya no la traba nada · llave: el equipo encontró la llave · buzon: ya lo revisaron
const PC_={nada:0,llave:1,tablones:2,persiana:3};     // qué la traba de fábrica
const PU_BASE=100000;                                 // comando "usar" de la red: PU_BASE + número*4 + acción
const PA_={cerrar:0,abrir:1,buzon:2};
const PUE={
  n:0,def:null,traba:null,repuesto:null, // por número: estado inicial, traba y si el buzón tiene la llave de repuesto
  act:new Map(),                         // las de los edificios que están armados ahora (cerca de alguien)
  sala:null,
  alCambiar:null,alGolpear:null,alNegar:null // avisos para el dibujo y el sonido; en el servidor quedan vacíos
};
function puertasNuevas(){return {est:new Map(),vida:new Map(),rev:0,jugadores:null,enemigos:null};}
PUE.sala=puertasNuevas();
// desde aquí se usan las puertas de esta sala (servidor)
function puertasSala(s,jugadores,enemigos){s.jugadores=jugadores;s.enemigos=enemigos;PUE.sala=s;}

/* ---- número y estado inicial de todas las puertas del mapa ---- */
const esPuerta=o=>o.t==="d"||o.t==="d2";
function puertasNumerar(){
  const def=[],traba=[],rep=[];
  const suma=(tipo,o)=>{
    const R=aRand(def.length*7919+131),a=R(),b=R(),I=PU.inicio;let e=0,t=0;
    if(tipo==="casa"){
      if(o.open!=null)e=a<I.danadaRota?PB.rota:PB.abierta;                // casa dañada
      else if(o.s==="f"&&o.l===0&&a<I.llave+I.tablones)t=a<I.llave?PC_.llave:PC_.tablones;
      else e=b<I.casaAbierta?PB.abierta:0;
    }else if(tipo==="local"){if(o.open==null&&a<I.persiana)t=PC_.persiana;else e=b<I.localAbierto?PB.abierta:0;}
    else if(tipo==="publico")e=PB.abierta;                                // edificios de las misiones: se entra sin estorbos
    else if(tipo==="depto")e=b<I.deptoAbierto?PB.abierta:0;
    else e=b<I.interiorAbierta?PB.abierta:0;
    def.push(e);traba.push(t);rep.push(R()<PU.repuesto);
  };
  for(const u of DUS)for(const b of u.blds){
    b.pu0=def.length;
    const tipo=!b.kind||b.kind==="casa"?"casa":b.kind==="res"||b.kind==="shop"?"local":"publico";
    for(const o of b.op)if(esPuerta(o))suma(o.t==="d"?"casa":tipo==="casa"?"local":tipo,o);
    b.puLv=[];
    for(const l of b.lv||[]){b.puLv.push(def.length);for(const p of l.parts||[])for(const d of p.doors||[])if(!d.arch)suma(d.ent?"depto":"interior",d);}
  }
  PUE.n=def.length;PUE.def=Uint8Array.from(def);PUE.traba=Uint8Array.from(traba);PUE.repuesto=rep;
}
const puertaCod=id=>{const e=PUE.sala.est.get(id);return e?e[0]:PUE.def[id];};
const puertaPasa=r=>!!(puertaCod(r.id)&(PB.abierta|PB.rota));
const puertaTraba=id=>puertaCod(id)&(PB.libre|PB.rota|PB.abierta)?0:PUE.traba[id];
function puertaPoner(id,cod){
  const S=PUE.sala,antes=puertaCod(id);
  if(antes===cod)return;
  S.est.set(id,[cod,++S.rev]);
  if(PUE.alCambiar)PUE.alCambiar(PUE.act.get(id),antes,cod);
}

/* ---- registro: lo llaman doorAsm y partitions al armar el detalle de un edificio ---- */
let PUACUM=null; // puertas del edificio que se está armando
const puGiro=(a,b)=>Math.atan2(-(b[2]-a[2]),b[0]-a[0]); // giro (eje vertical) que lleva +x a la dirección a→b
const puVuelta=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
// P(a,d): punto del mundo a lo largo del vano (a) y hacia adentro (d), a la altura del piso · H: hojas [bisagra, sentido, ángulo abierta]
function puertaReg(id,tipo,P,a0,a1,h,prof,H,anchoHoja,col,fw){
  const c=P((a0+a1)/2,prof),A=P(a0,prof),B=P(a1,prof),N=P((a0+a1)/2,prof+1),w=a1-a0;
  const r={id,tipo,x:c[0],y:c[1],z:c[2],ax:(B[0]-A[0])/w,az:(B[2]-A[2])/w,nx:N[0]-c[0],nz:N[2]-c[2],w,h,col,hojas:[],buzon:null,k:0,v:0,sac:0};
  for(const [hg,sg,ang] of H){
    const p=P(hg,prof),q=P(hg+sg,prof),o=P(hg+sg*Math.cos(ang),prof+Math.sin(ang)),g=puGiro(p,q);
    r.hojas.push({x:p[0],y:p[1]+0.012,z:p[2],g0:g,dg:puVuelta(puGiro(p,o)-g),w:anchoHoja,h:h-(fw||0.02)-0.02});
  }
  const p=P(a0,prof-0.05),q=P(a1,prof+0.05);
  r.caja=acolW(Math.min(p[0],q[0]),c[1],Math.min(p[2],q[2]),Math.max(p[0],q[0]),c[1]+h,Math.max(p[2],q[2]));
  r.caja.pu=r;
  if(PUACUM)PUACUM.push(r);
  return r;
}
function puertaExterior(b,o,fw,lw,ang){
  if(!PUE.def)puertasNumerar();
  const s=o.s,P=(a,d)=>{const q=asp(b,s,a,0,d);return WP(q[0],o.Y0,q[2]);};
  const id=b.pu0+b.op.filter(esPuerta).indexOf(o);
  const H=ang.map((g,i)=>[i?o.a1-fw:o.a0+fw,i?-1:1,g]);
  const r=puertaReg(id,o.t==="d2"?"doble":"casa",P,o.a0,o.a1,o.Y1-o.Y0,0.11,H,lw,C3(o.dc||0x6a4630),fw);
  if(PUE.traba[id]===PC_.llave)for(const a of [o.a1+0.42,o.a0-0.42]){ // buzón al lado, donde no tape una ventana
    if(a<0.3||a>sideL(b,s)-0.3||opsOf(b,s).some(q=>q!==o&&q.l===o.l&&q.a0<a+0.3&&q.a1>a-0.3))continue;
    const p=P(a,0);r.buzon={x:p[0],y:p[1]+1.2,z:p[2],g:puGiro(P(0,0),P(0,-1))-Math.PI/2};break;
  }
  return r;
}
// p: tabique · d: su vano · k: cuántas puertas van en este piso
function puertaInterior(b,li,k,PP,y0,d,ang,dc){
  if(!PUE.def)puertasNumerar();
  const P=(a,v)=>{const q=PP(a,y0,v);return WP(q[0],q[1],q[2]);};
  return puertaReg(b.puLv[li]+k,d.ent?"depto":"interior",P,d.c-d.w/2,d.c+d.w/2,d.h||2.25,0.028,[[d.c-d.w/2+0.03,1,ang]],d.w-0.06,dc);
}
function puertasArmar(u){
  for(const r of u.puertas){r.k=puertaPasa(r)?1:0;r.v=0;PUE.act.set(r.id,r);}
}
function puertasSoltar(u){for(const r of u.puertas||[])if(PUE.act.get(r.id)===r)PUE.act.delete(r.id);u.puertas=null;}

/* ---- usar ---- */
const puertaAdentro=(r,s)=>(s.x-r.x)*r.nx+(s.z-r.z)*r.nz>0;
// ¿hay alguien parado en el umbral? Con alguien ahí la puerta no se cierra: nadie queda atrapado dentro de una hoja
function puertaOcupada(r,s){
  const b=r.caja,m=PU.holgura,S=PUE.sala;
  const toca=(x,y,z,rad)=>x>b.x0-rad-m&&x<b.x1+rad+m&&z>b.z0-rad-m&&z<b.z1+rad+m&&y<b.y1&&y+1.7>b.y0;
  if(toca(s.x,s.y,s.z,0.3))return true;
  for(const j of S.jugadores||players)if(j.st!==s&&toca(j.st.x,j.st.y,j.st.z,0.3))return true;
  if(!S.jugadores&&enRed)for(const o of otros.values())if(toca(o.pos.x,o.pos.y,o.pos.z,0.3))return true;
  for(const e of S.enemigos||enemies)if(toca(e.x,e.y,e.z,e.r))return true;
  return false;
}
const puertaNo=(r,motivo)=>{if(PUE.alNegar)PUE.alNegar(r,motivo);return false;};
// s: estado de quien la usa. Deja la puerta como se pidió (no "al revés de como estaba"): así repetir el comando en red no la mueve dos veces
function puertaUsar(s,id,acc){
  const r=PUE.act.get(id);
  if(!r||Math.hypot(r.x-s.x,r.z-s.z)>PU.alcance+1.2||Math.abs(r.y-s.y)>1.6)return false;
  const c=puertaCod(id),t=puertaTraba(id);
  if(c&PB.rota)return false;
  if(acc===PA_.buzon){
    if(!r.buzon||c&PB.buzon)return false;
    puertaPoner(id,c|PB.buzon|(PUE.repuesto[id]?PB.llave:0));
    return true;
  }
  if(acc===PA_.abrir){
    if(c&PB.abierta)return true;
    if(t===PC_.tablones)return puertaNo(r,"tablones");
    if(t&&!(c&PB.llave)&&!puertaAdentro(r,s))return puertaNo(r,t===PC_.llave?"llave":"persiana"); // desde adentro siempre se puede salir
    puertaPoner(id,c|PB.abierta|PB.libre);
    return true;
  }
  if(!(c&PB.abierta))return true;
  if(puertaOcupada(r,s))return puertaNo(r,"ocupada");
  puertaPoner(id,c&~PB.abierta);
  return true;
}
const puertaComandoValido=n=>n>=PU_BASE&&n<PU_BASE+4*(PUE.n||1e6);
const puertaComando=(s,n)=>puertaUsar(s,(n-PU_BASE)>>2,(n-PU_BASE)&3);

/* ---- romper ---- */
// tanto: de 100 que aguanta. La barra hace saltar la cerradura o levanta la persiana; lo demás rompe lo que esté trabando y después la hoja
function puertaDanar(r,tanto,arma){
  const S=PUE.sala,c=puertaCod(r.id),t=puertaTraba(r.id);
  if(c&(PB.rota|PB.abierta))return false;
  const v=(S.vida.get(r.id)??100)-tanto;
  if(v>0.01){S.vida.set(r.id,v);return true;}
  S.vida.delete(r.id);
  if(t===PC_.tablones)puertaPoner(r.id,c|PB.libre);
  else if(t===PC_.persiana||arma==="barra"&&t===PC_.llave)puertaPoner(r.id,c|PB.libre|PB.abierta);
  else puertaPoner(r.id,c|PB.rota|PB.libre);
  return true;
}
// la puerta cerrada que alcanza un golpe dado desde s hacia (fx,fz)
function puertaAlFrente(s,alcance,fx,fz){
  let best=null,bd=alcance;
  for(const r of PUE.act.values()){
    const dx=r.x-s.x,dz=r.z-s.z;
    if(Math.abs(dx)>4||Math.abs(dz)>4||Math.abs(r.y-s.y)>1.6||puertaPasa(r))continue;
    const a=clamp(-(dx*r.ax+dz*r.az),-r.w/2,r.w/2),px=dx+r.ax*a,pz=dz+r.az*a,d=Math.hypot(px,pz);
    if(d<bd&&(d<0.5||(px*fx+pz*fz)/d>0.55)){bd=d;best=r;}
  }
  return best;
}
// golpe cuerpo a cuerpo. En red el navegador solo lo muestra: el daño lo lleva el servidor (puertaTiro)
function puertaGolpe(s,id,a,fx,fz){
  const r=puertaAlFrente(s,a.alcance+0.15,fx,fz);
  if(!r)return false;
  const t=puertaTraba(r.id),D=PU.dano[t===PC_.tablones?"tablones":t===PC_.persiana?"persiana":"hoja"];
  if(PUE.alGolpear)PUE.alGolpear(r,t);
  if(!enRed)puertaDanar(r,D[id]??D.otros,id);
  return true;
}
// servidor: un golpe que avisó el jugador j. "paso" limita la cadencia
function puertaTiro(j,id,fx,fz,paso){
  const a=ARMAS[id];
  if(a.ranura!=="cuerpo"||a.lanza||a.mun||j.st.hp<=0||paso-(j.puPaso??-1e9)<a.cad*0.7*60)return;
  j.puPaso=paso;
  const L=Math.hypot(fx,fz)||1;
  puertaGolpe(j.st,id,a,fx/L,fz/L);
}
// un enemigo enojado empuja la puerta que lo frena
function puertaEmpujar(r,dt){
  r.emp=(r.emp||0)+dt;
  if(r.emp<PU.zombiCada)return;
  r.emp=0;
  if(PUE.alGolpear)PUE.alGolpear(r,puertaTraba(r.id));
  puertaDanar(r,PU.dano[puertaTraba(r.id)===PC_.persiana?"persiana":"hoja"].zombi,"zombi");
}
// el vecino que murió cerca de su casa a veces llevaba la llave principal
function puertaLlave(e){
  let best=null,bd=PU.llaveRadio;
  for(const r of PUE.act.values()){
    if(PUE.traba[r.id]!==PC_.llave||puertaCod(r.id)&(PB.llave|PB.libre|PB.rota))continue;
    const d=Math.hypot(r.x-e.x,r.z-e.z);
    if(d<bd){bd=d;best=r;}
  }
  if(best&&simRnd()<PU.llaveProb)puertaPoner(best.id,puertaCod(best.id)|PB.llave);
}

/* ---- red ---- */
// servidor: lo que el jugador j todavía no sabe, [número, estado, ...]
function puertasVer(S,j){
  const L=[];
  if(S.rev>(j.puRev||0)){for(const [id,[c,rev]] of S.est)if(rev>(j.puRev||0))L.push(id,c);j.puRev=S.rev;}
  if(j.puMal){const id=j.puMal-1;if(!L.some((v,i)=>i%2===0&&v===id))L.push(id,puertaCod(id));j.puMal=0;}
  return L;
}

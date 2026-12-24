/* Metrorunners · js/juego/pesadillas-ataques.js — variedad al pelear: cada Pesadilla tiene varios ataques y elige según la distancia, dónde estás y qué hizo
   antes (repetir pesa menos). Entre ataque y ataque no se queda pegada: ronda a su distancia, cambia de lado, amaga y las ágiles se corren al recibir un tiro.
   A lo más PES.turnos atacan a la vez a una misma persona; las demás rondan. Todo golpe avisa antes; lo que encadena se lee en el cuerpo.
   Números: aquí mismo, sobre PES_T. Corre igual solo y en el servidor. Script clásico: va después de pesadillas-mentes.js. */
"use strict";
PES.turnos=3;
// ronda: m a los que espera su turno · agil: probabilidad de correrse a un lado al recibir un golpe
const PES_MAS={
  apretados:{jala:1.15,jalaLlega:6,jalaVel:10,azota:1.1,azotaR:2.7,insiste:0.4},
  atrasado:{ronda:8,agil:0.35,amaga:1.1,insiste:0.45},
  balon:{panza:1,panzaLlega:2.9,rebota:1.15,bote:0.85,alto:3.2,salta:9,aplasta:1.2,radioA:3},
  sirena:{toma:1.25,llora:1.5,lloraLargo:26,lloraGiro:0.6,cadaL:0.35},
  dearriba:{ronda:4.6,agil:0.25,encoge:1,brinca:0.45,salta:7.5,reves:0.75,insiste:0.6},
  jauria:{agil:0.2,modos:[0.4,0.25,0.2,0.15],ola:0.38}, // juntos, de a uno, primero los de atrás, puro amago
  polillas:{junta:1.1,flecha:0.95,flechaVel:13,insiste:0.5},
  manoteo:{ronda:5.5,agil:0.4,encoge:1,brinca:0.55,insiste:0.4}
};
for(const k in PES_MAS)Object.assign(PES_T[k],PES_MAS[k]);
PES_ACC.push("jalon","azote","amaga","panza","rebota","bote","aplasta","toma","llora","encoge","brinca","reves","junta","flecha"); // al final: en red viajan por su número
PES.corta.push("jalon","azote","amaga","panza","rebota","toma","encoge","junta","reves");

// [acción, desde, hasta (m), peso, condición]
const pesDeEspalda=(e,j)=>Math.abs(ariGiro(e.g.rotation.y,-pesHacia(e,j.st)-Math.PI/2))>1.2;
const pesLibreA=(e,j)=>pesRecta(e,e.x,e.z,j.st.x-(j.st.x-e.x)*0.15,j.st.z-(j.st.z-e.z)*0.15);
const PES_PLAN={
  apretados:[["frenada",0,3.6,3],["azote",0,2.9,(e,a,j)=>pesDeEspalda(e,j)?9:1],["jalon",3,5.8,2.2]],
  atrasado:[["maletin",0,2.5,3],["amaga",2.2,9,2],["patea",5,21,3,pesLibreA]],
  balon:[["silba",0,3.2,3],["panza",0,2.6,1.8],["rebota",4,9.5,2.2,pesLibreA]],
  sirena:[["alza",0,9,6],["alza",9,40,2],["toma",6,25,2.6]],
  dearriba:[["zarpa",0,1.9,3],["encoge",2.4,7,2.2,pesLibreA]],
  manoteo:[["tintinea",0,6,3],["encoge",2.2,5.5,1.8,pesLibreA]]
};
const PES_CALMA=new Set(["anda","recupera","techo","vigila","huye","aturdido","trepa","dispersa","aterriza","aplasta"]);
const pesTurnos=(e,j)=>enemies.reduce((n,o)=>n+(o!==e&&o.pes&&o.obj===j&&o.jx!=="jauria"&&!PES_CALMA.has(o.pes.acc)),0);
function pesEscoge(e,a,j,d,C){
  let L=[],s=0;for(const [acc,x,y,p,si] of PES_PLAN[a.k]){if(d<x||d>y||si&&!si(e,j))continue;const w=(typeof p==="function"?p(e,a,j):p)*(acc===a.ult?0.3:1);L.push([acc,w]);s+=w;}
  if(!s)return false;
  if(pesTurnos(e,j)>=PES.turnos+TAC.turnos(j)){a.pausa=simRR(0.3,0.7);return false;}
  let q=simRnd()*s,acc=L[L.length-1][0];for(const [k,w] of L)if((q-=w)<=0){acc=k;break;}
  a.ult=acc;a.rep=0;a.dura=C[acc]*simRR(1,1.3);return pesEmpieza(e,acc,j); // dura: no siempre pega al mismo tiempo
}
// se mueve de lado a su distancia mientras espera; si recibió un tiro, se corre rápido
function pesRonda(e,a,j,d,C,dt){
  const st=j.st,g=Math.atan2(e.z-st.z,e.x-st.x),m=g+Math.PI;
  if((a.rT=(a.rT||0)-dt)<=0){a.rT=simRR(0.8,2.1);if(simRnd()<0.5)a.lado*=-1;a.rR=C.ronda*simRR(0.7,1.25);}
  if(a.traba>0.12){a.lado*=-1;a.traba=0;a.rT=simRR(0.8,1.6);}
  if(a.brio>0){a.brio-=dt;return[e.x-Math.sin(g)*a.lado*3,e.z+Math.cos(g)*a.lado*3,1.35,m];}
  if(d>C.ronda*1.7){const w=Math.sin(a.reloj*1.7+e.id)*Math.min(3,d*0.2);return[st.x-Math.sin(g)*w,st.z+Math.cos(g)*w,1];} // se acerca serpenteando
  if(a.pausa<0.25)return null;
  const q=g+a.lado*0.55;return[st.x+Math.cos(q)*a.rR,st.z+Math.sin(q)*a.rR,0.7,m];
}
for(const k in PES_PLAN){
  const S=PES_ES[k],C=PES_T[k],lejos=S.lejos,busca=S.busca,golpe=S.golpe;
  S.ataca=pesEscoge; // elige de lejos y de cerca
  S.lejos=k==="dearriba"?lejos:null;
  if(C.ronda)S.busca=(e,a,j,d,C,dt)=>{a.reloj=(a.reloj||0)+dt;const q=busca&&busca(e,a,j,d,C,dt);return q||pesRonda(e,a,j,d,C,dt);};
  if(C.agil)S.golpe=(e,a,dmg,z,j,C,kb)=>{if(a.acc==="anda"&&!(a.brio>0)&&simRnd()<C.agil){a.brio=0.45;a.lado*=-1;}return golpe?golpe(e,a,dmg,z,j,C,kb):dmg;};
}
// los Apretados mantienen la fila, pero entre empujones retroceden un poco en vez de quedarse encima
{const f=PES_ES.apretados.busca;PES_ES.apretados.busca=(e,a,j,d,C,dt)=>{const q=f(e,a,j,d,C,dt);if(a.pausa<0.5||d>5)return q;
  const g=pesHacia(e,j.st);a.rT=(a.rT||0)-dt;if(a.rT<=0){a.rT=simRR(1,2.4);a.lado=simRnd()<0.5?1:-1;}const r=d<3.4?-2:0.3;return[e.x+Math.cos(g)*r-Math.sin(g)*a.lado*2,e.z+Math.sin(g)*r+Math.cos(g)*a.lado*2,0.5,g];};}
const pesDura=(a,C,acc)=>a.dura||C[acc];
// ¿le queda a tiro para insistir?
const pesInsiste=(e,a,C,x,y)=>{const j=e.obj;if(a.rep||!j||!pesSirve(j)||simRnd()>C.insiste)return false;const d=pesD(j.st,e);if(d<x||d>y||!pesLibreA(e,j))return false;a.rep=1;a.dura=null;return true;};

/* ================= Los Apretados: jalan al que se queda a media distancia y barren al que se les pone atrás ================= */
{const H=PES_HACE.apretados,fr=H.frenada,em=H.empujon;
H.frenada=(e,a,dt,C)=>fr(e,a,dt,a.dura?{...C,frenada:a.dura}:C);
H.empujon=(e,a,dt,C)=>{const ya=a.ya,v=em(e,a,dt,C);if(a.acc==="recupera"&&ya&&!ya.size&&pesInsiste(e,a,C,0,5))pesPoner(e,"frenada");return v;}; // falló: insiste una vez
H.jalon=(e,a,dt,C)=>{
  if(a.t<C.jala*0.75&&e.obj)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.dir,3);
  if(a.t>=C.jala&&a.ya===null){a.ya=0;for(const j of pesAlFrente(e,a.dir,C.jalaLlega,0.8)){if(!pesPega(e,j,C.dano*0.4))continue;a.ya=1;if(!j.npc){const V=Math.min(C.jalaVel,pesD(j.st,e)*2.6);j.st.vx=-Math.cos(a.dir)*V;j.st.vz=-Math.sin(a.dir)*V;j.st.vy=Math.max(j.st.vy,2);}}}
  if(a.t>=C.jala+0.45){if(a.ya){a.dura=null;pesPoner(e,"azote");}else pesPoner(e,"recupera");}return 0;
};
H.azote=(e,a,dt,C)=>{const T=pesDura(a,C,"azota");pesQuieta(e,dt);if(a.t>=C.azota*0.85)e.g.rotation.y+=dt*(a.t<T+0.35?9:0);
  if(a.t>=T&&!a.ya){a.ya=1;for(const j of pesBlancos(e.x,e.z,C.azotaR))if(Math.abs(j.st.y-e.y)<1.4)pesPega(e,j,C.dano*0.9,10,3);}
  if(a.t>=T+0.5)pesPoner(e,"recupera");return 0;};
}

/* ================= El Atrasado: amaga a un lado y al otro antes de entrar; si falla la carrera, a veces da la vuelta y va de nuevo ================= */
{const H=PES_HACE.atrasado,de=H.derrapa,ca=H.carga;
H.carga=(e,a,dt,C)=>{const ya=a.ya,v=ca(e,a,dt,C);a.dio=!!(ya&&ya.size);return v;};
H.amaga=(e,a,dt,C)=>{const st=e.obj&&e.obj.st;if(!st){pesListo(e);return 0;}
  const g=pesHacia(e,st),l=(a.t<C.amaga*0.45?1:-1)*a.lado,q=g+l*(a.t<C.amaga*0.8?1.05:0.2),V=C.vel*1.25,k=pesMueve(e,Math.cos(q)*V,Math.sin(q)*V,dt);ariEncara(e,g,8,dt);
  if(a.t>=C.amaga||pesD(st,e)<1.5){a.lado*=-1;if(pesD(st,e)<3.4){a.dura=null;pesPoner(e,"maletin");}else{a.pausa=0.15;pesPoner(e,"anda");}}return V*k;};
H.derrapa=(e,a,dt,C)=>{const dio=a.dio||a.ya&&a.ya.size,v=de(e,a,dt,C);if(a.acc==="recupera"&&!dio&&pesInsiste(e,a,C,4,18))pesPoner(e,"patea");return v;};}

/* ================= El Balón: panzazo de cerca y, de más lejos, rebota y cae encima ================= */
{const H=PES_HACE.balon;
H.panza=(e,a,dt,C)=>{const T=pesDura(a,C,"panza");if(a.t<T*0.8&&e.obj)a.dir=pesHacia(e,e.obj.st);
  const s=a.t>=T&&a.t<T+0.2?6:0;if(s)pesMueve(e,Math.cos(a.dir)*s,Math.sin(a.dir)*s,dt);else pesQuieta(e,dt,a.t<T?a.dir:null,3);
  if(a.t>=T&&!a.ya){a.ya=1;for(const j of pesAlFrente(e,a.dir,C.panzaLlega,1.3))pesPega(e,j,C.dano*1.1,14,4);}if(a.t>=T+0.5)pesPoner(e,"recupera");return s;};
H.rebota=(e,a,dt,C)=>{const T=pesDura(a,C,"rebota"),st=e.obj&&e.obj.st;if(st)a.dir=pesHacia(e,st);pesQuieta(e,dt,a.dir,4);if(a.t>=T){a.rec=st?Math.min(C.salta,pesD(st,e)):4;pesPoner(e,"bote");}return 0;};
H.bote=(e,a,dt,C)=>{const V=a.rec/C.bote;pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt);e.air=Math.max(0.01,Math.sin(Math.min(1,a.t/C.bote)*Math.PI)*C.alto);
  if(a.t>=C.bote){e.air=0;pesPoner(e,"aplasta");for(const j of pesBlancos(e.x,e.z,C.radioA))if(Math.abs(j.st.y-e.y)<1.1)pesPega(e,j,C.dano*1.5,9,5);}return V;}; // saltando a tiempo no te bota
H.aplasta=(e,a,dt,C)=>{pesQuieta(e,dt);if(a.t>=C.aplasta)pesListo(e);return 0;};}

/* ================= La Sirena: además del grito, un llanto en línea que te sigue despacio: un muro lo tapa ================= */
{const H=PES_HACE.sirena,go=PES_ES.sirena.golpe;PES_ES.sirena.golpe=(e,a,dmg,z,j,C,kb)=>z&&(a.acc==="toma"||a.acc==="llora")?dmg*C.debil:go(e,a,dmg,z,j,C,kb);
H.toma=(e,a,dt,C)=>{if(e.obj&&a.t<C.toma*0.7)a.dir=pesHacia(e,e.obj.st);pesQuieta(e,dt,a.dir,4);if(a.t>=C.toma){a.pica=0;pesPoner(e,"llora");}return 0;};
H.llora=(e,a,dt,C)=>{pesQuieta(e,dt,e.obj?pesHacia(e,e.obj.st):null,C.lloraGiro);a.pica-=dt;
  if(a.pica<=0){a.pica=C.cadaL;const g=-e.g.rotation.y-Math.PI/2;for(const j of pesAlFrente(e,g,C.lloraLargo,1.1)){if(!j.npc)pesAbre(j.st);pesPega(e,j,C.dano*0.4,3);}}
  if(a.t>=C.llora){a.pausa=simRR(3,5);pesPoner(e,"anda");}return 0;};}

/* ================= El de Arriba: se encoge y salta; el zarpazo a veces viene doble ================= */
{const H=PES_HACE.dearriba,za=H.zarpa;
const enc=(e,a,dt,C)=>{if(e.obj&&a.t<C.encoge*0.85)a.dir=ariAdelanta(e,e.obj.st,0.25);pesQuieta(e,dt,a.dir,6);if(a.t>=pesDura(a,C,"encoge")){a.rec=e.obj?Math.min(C.salta||7,pesD(e.obj.st,e)):4;pesPoner(e,"brinca");}return 0;};
H.encoge=enc;
H.brinca=(e,a,dt,C)=>{const V=a.rec/C.brinca;pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt);e.air=Math.max(0.01,Math.sin(Math.min(1,a.t/C.brinca)*Math.PI)*1.2);
  if(a.t>0.12&&!a.ya)for(const j of pesBlancos(e.x,e.z,1.4))if(Math.abs(j.st.y-e.y-e.air)<1.6&&pesPega(e,j,C.dano*1.7,5,2)){a.ya=1;break;}
  if(a.t>=C.brinca){e.air=0;pesPoner(e,"aterriza");}return V;};
H.zarpa=(e,a,dt,C)=>{const v=za(e,a,dt,C);if(a.acc==="anda"&&pesInsiste(e,a,C,0,3.2))pesPoner(e,"reves");return v;};
H.reves=(e,a,dt,C)=>{if(a.t<C.reves*0.6&&e.obj)a.dir=pesHacia(e,e.obj.st);const s=a.t>C.reves*0.7&&a.t<C.reves?4:0;if(s)pesMueve(e,Math.cos(a.dir)*s,Math.sin(a.dir)*s,dt);else pesQuieta(e,dt,a.dir,6);
  if(a.t>=C.reves&&!a.ya){a.ya=1;for(const j of pesAlFrente(e,a.dir,C.llega+0.5,1.6))pesPega(e,j,C.dano*1.6,7);}if(a.t>=C.reves+0.5)pesListo(e);return s;};

/* ================= El Manoteo: te salta por encima y roba por la espalda ================= */
const M=PES_HACE.manoteo,ma=M.manotea;
M.encoge=(e,a,dt,C)=>{const j=e.obj;if(!j){pesListo(e);return 0;}a.dir=pesHacia(e,j.st);pesQuieta(e,dt,a.dir,8);if(a.t>=pesDura(a,C,"encoge")){a.rec=Math.min(8,pesD(j.st,e)+2.2);pesPoner(e,"brinca");}return 0;};
M.brinca=(e,a,dt,C)=>{const V=a.rec/C.brinca;pesMueve(e,Math.cos(a.dir)*V,Math.sin(a.dir)*V,dt);e.air=Math.max(0.01,Math.sin(Math.min(1,a.t/C.brinca)*Math.PI)*2.6);ariEncara(e,a.dir+Math.PI*Math.min(1,a.t/C.brinca),14,dt);
  if(a.t>=C.brinca){e.air=0;if(e.obj&&pesD(e.obj.st,e)<4.5)pesPoner(e,"manotea");else pesListo(e);}return V;};
M.manotea=(e,a,dt,C)=>{const v=ma(e,a,dt,C);if(a.acc==="anda"&&pesInsiste(e,a,C,0,5))pesPoner(e,"tintinea");return v;};}

/* ================= La Jauría: la manada no siempre ataca igual ================= */
{const S=PES_ES.jauria,H=PES_HACE.jauria,ag=H.agacha,go=S.golpe;
S.golpe=(e,a,dmg)=>{if(a.acc==="anda"&&!(a.brio>0)&&simRnd()<PES_T.jauria.agil)a.brio=0.45;return dmg;};
const bu=S.busca;S.busca=(e,a,j,d,C,dt)=>{if(a.brio>0){a.brio-=dt;const g=pesHacia(e,j.st),l=e.id%2?1:-1;return[e.x-Math.sin(g)*l*3,e.z+Math.cos(g)*l*3,1.2,g];}
  if(!e.owner){if((a.rT=(a.rT||0)-dt)<=0){a.rT=simRR(1.5,3.5);a.lado*=-1;}a.lug=(a.lug+a.lado*0.5*dt)%6.283;} // el cerco gira, y cambia de sentido
  return bu(e,a,j,d,C,dt);};
S.lejos=(e,a,j,d,C)=>{
  if(e.owner&&enemies.includes(e.owner)||d>C.cerco*1.9)return false;
  let q=simRnd(),modo=0;while(modo<3&&(q-=C.modos[modo])>0)modo++;
  const L=pesManada(e).filter(o=>o.hp>0&&(o.pes.acc==="anda"||o.pes.acc==="recupera")&&pesD(j.st,o)<C.cerco*2),fx=-Math.sin(j.st.face||0),fz=-Math.cos(j.st.face||0);
  if(modo===1)L.sort((p,q)=>(p.id*7)%11-(q.id*7)%11);
  L.forEach((o,i)=>{pesEmpieza(o,"agacha",j);const atras=(o.x-j.st.x)*fx+(o.z-j.st.z)*fz<0;o.pes.esp=modo===1?i*C.ola:modo===2&&!atras?0.55:0;o.pes.finta=modo===3;});return true;
};
H.agacha=(e,a,dt,C)=>{const T=C.agacha+(a.esp||0);if(a.finta&&a.t>=T){a.finta=false;a.pausa=simRR(0.4,0.9);pesPoner(e,"anda");return 0;}return ag(e,a,dt,a.esp?{...C,agacha:T}:C);};}

/* ================= Las Polillas: a veces se juntan en una flecha y te cruzan ================= */
{const H=PES_HACE.polillas;
H.junta=(e,a,dt,C)=>{if(e.obj&&a.t<C.junta*0.85)a.dir=pesHacia(e,e.obj.st);ariEncara(e,a.dir,7,dt);if(a.t>=C.junta){a.dir=-e.g.rotation.y-Math.PI/2;pesPoner(e,"flecha");}return 0;};
H.flecha=(e,a,dt,C)=>{const V=C.flechaVel,x=e.x+Math.cos(a.dir)*V*dt,z=e.z+Math.sin(a.dir)*V*dt;let tope=false;if(pointInBox(x,e.y+1.6,z,0.3))tope=true;else{e.x=x;e.z=z;e.y=groundYAt(x,z,e.y);}
  if(!a.ya)for(const j of pesBlancos(e.x,e.z,1.3))if(Math.abs(j.st.y-e.y)<2&&pesPega(e,j,C.dano*2.2,5)){a.ya=1;break;}
  if(tope||a.t>=C.flecha){if(!tope&&!a.ya&&pesInsiste(e,a,C,2,14))pesPoner(e,"junta");else{a.rep=0;pesListo(e);}}return V;};}

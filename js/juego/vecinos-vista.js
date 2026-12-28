/* Metrorunners · js/juego/vecinos-vista.js — la gente de PM-01 en pantalla: pone los diez cuerpos, los lleva caminando a donde decidieron ir (vecinos.js), los sienta o acuesta y elige a quién miran.
   En red manda el servidor, que solo dice a qué lugar va cada uno; el camino y la postura los calcula cada PC. Solo navegador. Script clásico: va después de vecinos-poses.js. */
"use strict";
const VECV={v:null,o:{},luc:{id:null,t:0},carga:0,visto:-1e9,n:0}; // v: su vida (la del servidor o la de jugar solo) · o: id -> su cuerpo · luc: a quién le toca saltar
function vecRed(d){VECV.v=vecGuardado(d);}
const vecParaGuardar=()=>VECV.v?vecFoto(VECV.v):GS.load()?.ciclo?.vec;
// en todo momento, estés donde estés
function updVecinos(dt){
  const v=VECV.v;if(!started||!ciclo.on||!v||red.duelo)return;
  updCharlas(dt);
  if(!enRed&&!paused)for(const e of vecDia(v,dt,CICLO.ahora(),ciclo.alijo,pmLuz()))vecinosAviso(e);
  if((VECV.carga+=dt)>1.5&&VECV.n<10){VECV.carga=0;trajeCarga(Object.keys(VEC_.gente)[VECV.n++],1).catch(()=>{});} // su ropa y su cara se bajan de a uno, antes de que llegues
}
function vecCuerpo(id){
  const K=iniciarPose(crearCuerpo(id)),s=nuevoEstado(),Q=VEC_.gente[id],al=vecAlto(id),sem=Object.keys(VEC_.gente).indexOf(id)*1.73;
  Object.assign(s,{onGround:true});K.animT=sem*5;const o={id,K,s,al,edad:Q.edad,sem,en:"",k:0,q:null,A:null,u:0,a:0,m:0,t:0,fase:"nada",P:[],vel:0,mira:null,vx:0,vy:0,vw:0,tm:0,luc:null,ac:0};
  K.player.visible=false;Promise.resolve(trajePone(K,1)).then(()=>{const c=VEV_.cuello[id];if(c)K.neck.position.y-=c*V;if(id==="sonia")vobElastico(K);o.listo=true;K.player.visible=true;const g=TRAJE.geo[trajeClave(id,1)];if(g)g.userData.lodVeces=VEV_.detalle;});
  escenas.metroScene.add(K.player);return o;
}
const vecQuiere=(o,p)=>o.en===p.en&&o.k===p.k;
function vecSitioDe(o,p){o.en=p.en;o.k=p.k;o.q=VEC_.sitios[p.en][p.k];o.A=vecAsiento(o.q,o.al);o.entra=vcamEntrada(VCAM.g,o.A.px,o.A.pz,o.A.x,o.A.z)||[o.A.px,o.A.pz];}
// lo que tenía en las manos vuelve a su lugar: si no, al entrar a la base queda flotando donde lo sostenía
function vecDeja(o){
  if(!o.usa)return;const q=o.q?.[3];o.usa=false;
  if(q==="come"){vobSuelta(VOB.tazon[o.k]);vobCucharaEn(o.k);}else if(q==="revuelve")vobPalo();else if(q==="cuenta")vobSuelta(VOB.lata);
}
// ya estaba ahí: al entrar a la base, o si el cuadro anterior fue hace rato
function vecPlanta(o,p){vecDeja(o);vecSitioDe(o,p);Object.assign(o,{fase:"hace",u:o.A.sienta?1:0,a:o.q[3]==="cama"?1:0,m:1,t:o.sem*3,luc:null,salta:null,ocupa:false,sale:false,vel:0,x:o.A.px,z:o.A.pz,face:o.A.giro});}
function vecRumbo(o){const P=vcamBusca(VCAM.g,[o.x,o.z],o.entra);o.P=P?P:[o.entra];o.P.push([o.A.px,o.A.pz]);o.fase="anda";o.traba=0;}
// quién estorba el paso: los jugadores, los oficios y los demás vecinos que están de pie
function vecEstorbos(){
  const L=[];for(const j of players)if(enMetro(j)&&Math.abs(j.st.y-VEV_.piso)<1.5)L.push([j.st.x,j.st.z,null]);
  for(const o in OFIV.pos)if(OFIV[o]?.K?.player.visible)L.push([OFIV.pos[o].x,OFIV.pos[o].z,null]);
  for(const id in VECV.o){const o=VECV.o[id];if(o.u<=0)L.push([o.x,o.z,id]);}
  return L;
}
function vecAnda(o,dt,E){
  const G=VCAM.g;let p=o.P[0],dx=p[0]-o.x,dz=p[1]-o.z,d=Math.hypot(dx,dz);const ult=o.P.length===1;
  if(!ult&&(d<0.12||d<0.45&&o.P.length>2&&vcamVe(G,[o.x,o.z],o.P[1]))){o.P.shift();return vecAnda(o,dt,E);}
  if(ult&&d<0.03){o.vel=0;return true;} // ya está: que no siga girando hacia el punto, o nunca termina de darse vuelta y se queda pegado (el luche)
  const falta=d+vcamLargo(p,o.P.slice(1)),tope=VEV_.anda[o.edad]*(VEF_.lento[Math.round(o.e||0)]||1)*(o.en==="luche"?1.15:1);let rx=dx/(d||1),rz=dz/(d||1),frena=1;
  if(!ult)for(const [x,z,id] of E){if(id===o.id)continue;const ex=x-o.x,ez=z-o.z,e=Math.hypot(ex,ez),av=(ex*rx+ez*rz)/(e||1);if(e>VEV_.cede+0.35||av<0.35)continue;
    const l=ex*-rz+ez*rx>0?-1:1,g=l*clamp((VEV_.cede+0.35-e)*2.2,0,1.25);let ok=false; // se abre hacia el otro lado; si ahí no se puede, por este
    for(const h of[g,-g]){const c=Math.cos(h),s=Math.sin(h),X=rx*c-rz*s,Z=rx*s+rz*c;if(vcamLibre(G,o.x+X*0.3,o.z+Z*0.3)){rx=X;rz=Z;ok=true;break;}}
    if(!ok||e<0.42)frena=Math.min(frena,e<0.42&&av>0.75?0:0.4);}
  o.traba=frena<0.1?o.traba+dt:0;if(o.traba>1.6){const c=E.filter(q=>q[2]!==o.id).sort((a,b)=>Math.hypot(a[0]-o.x,a[1]-o.z)-Math.hypot(b[0]-o.x,b[1]-o.z))[0],P=c&&vcamBusca(G,[o.x,o.z],o.entra,[c[0],c[1],0.6]);o.traba=0;if(P)o.P=[...P,[o.A.px,o.A.pz]];}
  const giro=giroCorto(Math.atan2(-rx,-rz)-o.face);o.face+=clamp(giro,-VEV_.gira*dt,VEV_.gira*dt);
  const meta=tope*frena*clamp(Math.cos(giro),0,1)**1.5*clamp(falta/0.45,0.28,1);o.vel+=clamp(meta-o.vel,-3.2*dt,1.8*dt);
  const paso=Math.min(d,o.vel*dt),X=o.x+rx*paso,Z=o.z+rz*paso;
  if(ult||vcamLibre(G,X,Z)||!vcamLibre(G,o.x,o.z)){o.x=X;o.z=Z;}else{o.x+=dx/(d||1)*paso;o.z+=dz/(d||1)*paso;}
  if(ult&&d<0.03){o.vel=0;return true;}
  return false;
}
// el luche: salta uno a la vez, en orden, y los demás miran
function vecTurno(dt){
  const L=VECV.luc,C=VEV_.luche,V=Object.values(VECV.o).filter(o=>o.en==="luche"&&o.fase==="hace"),o=VECV.o[L.id];
  if(o&&o.salta){
    if(o.salta==="va"){if(vecAnda(o,dt,[])&&vecGira(o,Math.PI/2,dt)){o.salta="salta";o.luc=0;}}
    else if(o.salta==="salta"){o.luc+=dt/C.salto;if(o.luc>=VPO_LUCHE.length-1){o.luc=null;o.x=C.inicio[0];o.z=C.inicio[1];o.face=Math.PI/2;o.salta="vuelve";o.P=[...(vcamBusca(VCAM.g,[o.x,o.z],o.entra)||[]),[o.A.px,o.A.pz]];}}
    else if(vecAnda(o,dt,[])&&vecGira(o,o.A.giro,dt)){o.salta=null;L.t=0;}
    return;
  }
  if((L.t+=dt)<C.pausa||!V.length)return;const S=V.filter(q=>!q.sale&&!q.cha).sort((a,b)=>a.k-b.k);if(!S.length)return;
  const n=S.find(q=>q.k>(L.k??-1))||S[0];L.id=n.id;L.k=n.k;n.salta="va";n.P=[...(vcamBusca(VCAM.g,[n.x,n.z],C.inicio)||[]),C.inicio];
}
function vecGira(o,g,dt){const d=giroCorto(g-o.face);o.face+=clamp(d,-VEV_.gira*dt,VEV_.gira*dt);return Math.abs(d)<0.03;}
// a quién o qué mira: a ti si estás cerca; si no, a quien salta, a su compañía o a ninguna parte
function vecOjos(o,dt){
  const ju=Math.abs(st.y-VEV_.piso)<1.5&&Math.hypot(st.x-o.x,st.z-o.z)<(introLlegando()?VEV_.miraTodos:VEV_.mira)&&(o.cha||!["come","cose"].includes(o.q?.[3])&&(o.q?.[3]!=="vela"||introLlegando()))&&!(CHA.e&&o.con),M=o.ojos||(o.ojos=new THREE.Vector3());
  if(o.id==="sonia"&&o.cha&&o.lib>0.3&&CHA.d&&!CHA.d.texto){o.mira=M.copy(LIB.g.position);return;} // escribiendo, mira la hoja
  if(recibeMiraCajon(o,M)){o.mira=M;o.tm=0.4;return;} // lo que trajiste (recibe-animo.js)
  if(ju||comidaMira(o)){o.mira=M.set(st.x,st.y+1.5,st.z);o.tm=0.6;return;}
  const l=VECV.luc.id&&VECV.o[VECV.luc.id];if(o.en==="luche"&&l&&l!==o&&l.salta==="salta"){o.mira=M.set(l.s.x,VEV_.piso+0.8,l.s.z);o.tm=0.2;return;}
  if((o.tm-=dt)>0){const c=o.con&&VECV.o[o.con];if(c&&o.mira)c.K.head.getWorldPosition(M);return;}
  o.tm=2.5+Math.random()*4.5;o.con=null;o.mira=null;
  if(o.fase==="anda"||o.a>0||o.q?.[3]==="vela"||["come","cose","cuenta","revuelve"].includes(o.q?.[3])&&Math.random()<0.65)return;
  const C=Object.values(VECV.o).filter(c=>c!==o&&c.a<=0&&Math.hypot(c.x-o.x,c.z-o.z)<2.6);if(C.length&&Math.random()<0.7){o.con=C[Math.floor(Math.random()*C.length)].id;o.mira=M;VECV.o[o.con].K.head.getWorldPosition(M);}
}
// conversando no se lleva la cuchara a la boca ni baja una carta: termina la vuelta y espera
const vecQuieta=o=>{if(o.fase!=="hace")return false;const q=o.q[3],c=q==="come"?(o.t+o.sem)%5.4:q==="naipes"?(o.t+o.sem*2.3)%11:-1;return q==="come"?c<0.7||c>2.6:q==="naipes"&&(c<1||c>8.7);};
const vecParado=o=>["mira","vigila","recibe"].includes(o.q[3]);
// alguien le habla (charlas-vista.js): se detiene y se vuelve hacia ti. Sonia suelta lo que tenga en las manos, para escribir
function vecOye(o,dt,T){
  if(o.fase!=="hace"||vecParado(o)){o.vel=Math.max(0,o.vel-3.5*dt);if(o.fase==="anda"&&o.vel>0){const X=o.x-Math.sin(o.face)*o.vel*dt,Z=o.z-Math.cos(o.face)*o.vel*dt;if(vcamLibre(VCAM.g,X,Z)){o.x=X;o.z=Z;}}vecGira(o,Math.atan2(o.x-st.x,o.z-st.z),dt*0.8);return;}
  if(o.id==="sonia"&&!o.ocupa&&o.m>0)o.m=Math.max(0,o.m-dt/1.5);else if(o.A.sienta&&o.u<1)o.u=Math.min(1,o.u+dt/T);else if(o.id!=="sonia"&&o.m<1&&o.u%1===0)o.m=Math.min(1,o.m+dt/1.7);
}
function vecPaso1(o,p,dt,E){ // un cuadro de una persona: en qué va
  const T=VEV_.sienta[o.edad],cama=o.q[3]==="cama";if(!(o.cha||o.brinda>0)||!vecQuieta(o))o.t+=dt*(o.q[3]==="come"?1-0.35*(o.ham||0):1);
  if(o.cha){vecOye(o,dt,T);return;}
  if(o.fase==="hace"){
    if(vecParado(o)&&!vecGira(o,o.A.giro,dt))return; // vuelve a lo que miraba
    if(!vecQuiere(o,p)&&!o.sale)o.sale=true;
    if(o.sale){
      if(o.salta||o.ocupa)return; // termina lo que estaba haciendo
      if(o.m>0){o.m=Math.max(0,o.m-dt/1.5);return;}
      if(o.a>0){o.a=Math.max(0,o.a-dt/VEV_.acuesta);return;}
      if(o.u>0){o.u=Math.max(0,o.u-dt/T);return;}
      o.sale=false;o.x=o.A.px;o.z=o.A.pz;vecSitioDe(o,p);vecRumbo(o);
    }else if(o.A.sienta&&o.u<1)o.u=Math.min(1,o.u+dt/T);
    else if(cama&&o.a<1)o.a=Math.min(1,o.a+dt/VEV_.acuesta);
    else if(o.m<1)o.m=Math.min(1,o.m+dt/1.7);
  }else if(o.fase==="anda"){
    if(!vecQuiere(o,p)&&o.P.length>1){vecSitioDe(o,p);vecRumbo(o);}
    if(vecAnda(o,dt,E))o.fase="gira";
  }else if(vecGira(o,o.A.giro,dt)){o.face=o.A.giro;o.fase="hace";o.t=0;o.sale=false;}
}
// un cuadro, solo con alguien en la base (metro-real.js)
function vecinosMueve(dt){
  const v=VECV.v;if(!v||red.duelo)return;
  const ahora=performance.now()/1000;if(!VCAM.g)vcamArma(PMR.cajas);vecObjetos();
  const entra=ahora-VECV.visto>4;if(entra)for(const id in VECV.o)VECV.o[id].fase="nada";
  VECV.visto=ahora;const E=vecEstorbos();let fuerza=Math.max(pmLuz()?0.8:0,recFuerza()),nuevo=false;
  for(const id in VEC_.gente){
    const p=v.g[id];let o=VECV.o[id];if(p.muere||!p.en){if(o&&!vedQuieto(v,id))o.K.player.visible=false;continue;}
    if(!o){if(nuevo)continue;nuevo=true;o=VECV.o[id]=vecCuerpo(id);} // uno por cuadro: armar un cuerpo cuesta
    const va=RCA.vec?.id===id?RCA.vec:RCA.mesa?.L[id]||p; // salió a esperarte a la compuerta, o va a comer lo que trajiste (recibe-animo.js)
    if(o.fase==="nada")vecPlanta(o,va);o.K.player.visible=!!o.listo;
    vecPaso1(o,va,dt,E);vefSiente(o,p,dt);
  }
  vedMueve(v,ahora,entra);vecTurno(dt);
  for(const id in VECV.o){
    const o=VECV.o[id],s=o.s,K=o.K;if(!o.listo||!K.player.visible||v.g[id].muere)continue;
    vecOjos(o,dt);
    // lejos o fuera de cuadro se mueve a saltos más largos: no se nota y cuesta menos
    o.ac+=dt;const d=Math.hypot(camera.position.x-o.x,camera.position.z-o.z);_vecV.set(o.x,VEV_.piso+0.8,o.z).project(camera);const ve=_vecV.z<1&&Math.abs(_vecV.x)<1.25&&Math.abs(_vecV.y)<1.6||d<2.5;
    o.cu=(o.cu||0)+1;if(o.cu%(o.vez?!ve?6:d>VEV_.lejos?3:1:1))continue;const h=Math.min(o.ac,0.1);o.ac=0;o.vez=true;
    vecDibuja(o,h);if(o.fuerza)fuerza=Math.max(fuerza,o.fuerza);
  }
  for(const id in VECV.o)if(VECV.o[id].fuerza&&VECV.o[id].en!=="manivela")VECV.o[id].fuerza=0;
  vefVentilador(dt,v,fuerza);vefCosas(v);vefDice(v,dt);vobLejos();
}
const _vecV=new THREE.Vector3();
function vecDibuja(o,h){
  const s=o.s,K=o.K,anda=o.vel>0.02&&(o.fase==="anda"||o.salta);
  K.player.rotation.set(0,o.face,0);K.duerme=o.a>0.85;
  Object.assign(s,{x:o.x,y:VEV_.piso,z:o.z,face:o.face,vx:anda?-Math.sin(o.face)*o.vel:0,vz:anda?-Math.cos(o.face)*o.vel:0,camina:anda});
  const q=o.fase==="hace"&&!o.salta||o.luc!=null;vpoGesto(q?o:{...o,q:null});animarCuerpo(s,K,h,{ix:0,iz:0},s,false);vefTronco(o);
  if(q)vpoDespues(o,h);else vpoMira(o,h);
  if(o.id==="sonia"&&(o.lib>0||o.cha))chaSonia(o,h);
  recibeLata(o);vefCara(o);
  K.player.updateMatrixWorld(true);
}

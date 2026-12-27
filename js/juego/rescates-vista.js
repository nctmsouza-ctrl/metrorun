/* Metrorunners · js/juego/rescates-vista.js — los rescates en pantalla: el sobreviviente en la calle, lo que dice (escrito, sin voz), su marca en el mapa
   y Rubén, que en cada salida cuenta del que falta. Las reglas están en rescates.js: en red las aplica el servidor; sin servidor, aquí mismo.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const RESCV={p:nuevoRescate(),c:{},calle:0,dicho:false}; // c: oficio -> {K, s} · calle: s que llevo en esta salida · dicho: Rubén ya habló en esta salida
const rescDice=(o,frase)=>radio(frase,frase,"#d8cfae",OFI_[o].nombre.toUpperCase());
function rescInstalar(){ // una vez, al crear las escenas. El punto de uso se mueve con él
  rastroInstalar();rescEscenaInstalar();maqInstalar();
  for(const o in RSC_.quienes){
    const q=()=>RESCV.p.q[o],N=OFI_[o].nombre.toUpperCase();
    USE.push({get x(){return q().x;},get y(){return q().y;},get z(){return q().z;},r:2.4,height:2.5,propia:true,
      get txt(){return q().f===RESC_FASE.espera?"HABLAR CON "+N:(rescMio(q())?"PEDIRLE QUE ESPERE · ":"PEDIRLE QUE TE SIGA · ")+N;},
      si:()=>ciclo.on&&!red.duelo&&!st.pm&&!(o==="medica"&&RESE.calla>0)&&!!rescLugar(RESCV.p,"habla",o),fn:()=>rescHabla(o)});
  }
}
const rescMio=q=>q.de!==null&&q.de===(enRed?red.id:players[0].id);
function rescHabla(o){
  if(enRed){misionPide("resc","habla",o);return;}
  const r=rescUsar(RESCV.p,players[0],"habla",o);if(r)rescSuceso({...r,mio:true});
}
// llegó del servidor, unas 6 veces por segundo: se guarda con su hora y se dibuja con RSC_.atraso s de retraso, a velocidad pareja entre un aviso y el siguiente.
// Alcanzarla de a poco hacía correr a Catalina a tirones: aceleraba con cada aviso y frenaba hasta el otro
function rescAnota(q,x,y,z,t=performance.now()/1000){
  const v=q.va||(q.va=[]),u=v[v.length-1];
  if(Math.hypot(x-q.x,y-q.y,z-q.z)>12){Object.assign(q,{x,y,z});v.length=0;}
  else if(!u)v.push([t-0.17,q.x,q.y,q.z]);
  else if(t-u[0]>0.35)v.push([t-0.17,u[1],u[2],u[3]]); // estaba quieta: parte recién ahora
  v.push([t,x,y,z]);if(v.length>8)v.shift();
}
function rescAlcanza(q,t=performance.now()/1000-RSC_.atraso){
  const v=q.va;while(v.length>1&&v[1][0]<=t)v.shift();
  const a=v[0],b=v[1]||a,k=b===a?1:clamp((t-a[0])/(b[0]-a[0]||1),0,1);q.x=lerp(a[1],b[1],k);q.y=lerp(a[2],b[2],k);q.z=lerp(a[3],b[3],k);
}
function rescRed(r){
  RESCV.p.on=Object.keys(r).length>0;
  for(const o in r){const q=RESCV.p.q[o],[f,x,y,z,g,de,agacha,pistas,vista,trato,votos,votoT,her]=r[o];
    if(pistas&&RESCV.p.r[o]){Object.assign(RESCV.p.r[o],{pistas,vista:!!vista});if(trato)RESCV.p.r[o].trato=trato;Object.assign(q,{trato,votoT,votos:new Map(votos.map(([id,k])=>[misMio(id),k]))});if(her)herLee(q.h,her);}
    Object.assign(q,{f,g,de:de||null,agacha:!!agacha});if(q.maq){const m=r[o].at(-1);if(Array.isArray(m)){maqLee(q.maq,m);maqCaja(RESCV.p);}}rescAnota(q,x,y,z);}
}
function rescSuceso(e){
  if(e.t==="pista"||e.t==="vista"||e.t==="atasco"){rastroSuceso(e);return;}
  if(rescEscena(e)||maqSuceso(e))return;
  const C=RSC_.quienes[e.o],N=OFI_[e.o].nombre.toUpperCase(),cerca=Math.hypot(RESCV.p.q[e.o].x-st.x,RESCV.p.q[e.o].z-st.z)<(C.oyen||RSC_.oyen);
  if(e.t==="encuentra"){if(cerca)rescDice(e.o,C.ve);}
  else if(e.t==="otra"){if(cerca&&C.olas[e.n].dice)rescDice(e.o,C.olas[e.n].dice);}
  else if(e.t==="libre"){const her=herVa(RESCV.p.q[e.o]);RESE.calla=e.o==="medica"&&!her?5:0;if(cerca&&!her)e.o==="medica"?reseDice(C.va):rescDice(e.o,C.va);toast(her?"LEVANTA A HERNÁN Y LLÉVALO A PM-01":!cerca&&enRed&&e.j!==undefined&&!e.mio?N+" VIENE CON "+misNombre(e.j):"LLEVA A "+N+" A PM-01","#83ffd7",true);}
  else if(e.t==="sigue"){if(e.mio)toast(N+" TE SIGUE","#83ffd7");}
  else if(e.t==="queda")toast(e.pide?N+" ESPERA AQUÍ":N+" SE QUEDÓ ATRÁS"+(e.mio?" · DEVUÉLVETE":""),"#ffb347",!e.pide);
  else if(e.t==="vuelve")toast(N+" SE ESCONDIÓ DE NUEVO","#ffb347",true);
  else if(e.t==="llega"){ // en red, la llegada a PM-01 la avisa el servidor aparte (suceso "rescate")
    if(!enRed){ciclo.alijo.gente.push(e.o);tallerSuceso({t:"rescate",o:e.o},true);e.da=rescTrae(RESCV.p,ciclo.alijo,e.o);}
    const A=C.adios?.[RESCV.p.r[e.o]?.trato];if(A){oficioDice(e.o,A.casa);if(e.da)toast("SUS INSUMOS QUEDARON EN EL ALIJO","#9dffc9",true);}
    if(C.casa){oficioDice(e.o,C.casa);if(e.da)toast("LAS PIEZAS DE NACHO QUEDARON EN EL ALIJO","#9dffc9",true);}
    if(enRed?e.xp:true)addXP(e.xp||RSC_.xp);sfx("recoge");cicloGuardar();
    if(e.o==="medica"&&!rubenTorreGanada())rubenAsigna(); // ya hay doctora: ahora, la luz
  }
}
// Rubén cuenta del primero que falta, una vez por salida; en plena huida del Templo no
function rescAvisa(dt){
  if(escenas.current!=="superficie"||introActiva(INT.p)){RESCV.calle=0;RESCV.dicho=false;return;}
  if(RESCV.dicho||(RESCV.calle+=dt)<RSC_.aviso||!rubenCampana()&&!rescPrueba())return;
  RESCV.dicho=true;
  if(rescArriba(RESCV.p)){rescRepite("medica");return;} // la dejaron arriba: primero ella
  const o=Object.keys(RESCV.p.q).find(o=>RESCV.p.q[o].f===RESC_FASE.espera);
  if(o&&!Object.values(RESCV.p.q).some(q=>q.f===RESC_FASE.sigue||q.f===RESC_FASE.adios)){if(o==="medica"){if(RESCV.p.r[o].vista||rescEtapa(RESCV.p,o))rescRepite(o);else rubenDice("asigna_catalina");return;}if(TABV.sigue&&TABV.sigue.id!=="r:"+o)return; /* el tablero dice otra cosa: mandaba a buscar a Nacho en cada salida mientras tocaba la torre */const t=RSC_.quienes[o].pide;radio(t,t,"#ffcf8a","RUBÉN");}
}
// un cuadro (lo llama el bucle)
function updRescates(dt){
  const p=RESCV.p;if(!started||!ciclo.on||!p.on)return;
  if(!enRed&&!paused)for(const e of rescPaso(p,dt,players,ciclo.alijo.gente))rescSuceso({...e,mio:true});
  if(!paused||enRed)rescAvisa(dt);
  const calle=escenas.current==="superficie",M=RSC_.quienes.medica;
  if(calle&&Math.hypot(M.x-st.x,M.z-st.z)<60&&Math.abs(M.y-st.y)<8&&!RESCV.paciente)RESCV.paciente=rescPaciente(HER_,M);
  rastroPaso();if(RESCV.paciente)RESCV.paciente.visible=calle&&Math.abs(M.y-st.y)<8&&Math.hypot(M.x-st.x,M.z-st.z)<70;
  reseCuadro(dt);updMaquinas(dt);
  for(const o in p.q){
    const q=p.q[o],v=RESCV.c[o],d=Math.hypot(q.x-st.x,q.z-st.z),ve=calle&&q.f!==RESC_FASE.casa&&d<(v&&v.K.player.visible?110:95);
    if(q.va)rescAlcanza(q);
    if(v)v.K.player.visible=ve;
    if(!ve)continue;
    if(!v){
      const K=iniciarPose(crearCuerpo(OFI_[o].cuerpo)),s=nuevoEstado();
      Object.assign(s,{onGround:true,x:q.x,y:q.y,z:q.z,face:q.g,pface:q.g});trajePone(K,OFI_[o].traje);scene.add(K.player);RESCV.c[o]={K,s};continue;
    }
    if(dt<=0)continue;
    const s=v.s,k=Math.min(1,dt*10),salto=Math.hypot(q.x-s.x,q.z-s.z)>3,vx=salto?0:(q.x-s.x)/dt,vz=salto?0:(q.z-s.z)/dt;
    s.vx+=(vx-s.vx)*k;s.vz+=(vz-s.vz)*k;s.x=q.x;s.y=q.y;s.z=q.z;
    let g=q.g-s.face;while(g>Math.PI)g-=6.2832;while(g<-Math.PI)g+=6.2832;s.face+=g*k;
    s.sigilo=q.f===RESC_FASE.ola||q.agacha; // asustado: agachado
    if(o==="medica"){s.sigilo=q.agacha&&q.f===RESC_FASE.sigue;resePose(q,s,v.K);}
    animarCuerpo(s,v.K,Math.min(dt,0.1),{ix:0,iz:Math.hypot(s.vx,s.vz)>0.5?1:0},s,false);
  }
}
// marca en el minimapa y en el mapa grande (ahí, con su nombre)
function rescMapa(c,X,Z,grande){
  zonaMapa(c,X,Z,grande);pendMapa(c,X,Z,grande);encMapa(c,X,Z,grande);datoMapa(c,X,Z,grande);perdidaMapa(c,X,Z,grande);if(grande)metaMapa(c,X,Z);
  if(!RESCV.p.on||red.duelo)return;
  for(const o in RESCV.p.q){
    const q=RESCV.p.q[o];if(q.f===RESC_FASE.casa)continue;
    if(RESCV.p.r[o]&&!RESCV.p.r[o].vista){if((TABV.aqui||TABV.sigue)?.id!=="r:"+o)rastroMapa(c,X,Z,grande,o);continue;}
    const x=X(q.x),z=Z(q.z),r=grande?6:3.5;
    c.fillStyle="#000";c.beginPath();c.arc(x,z,r+1.5,0,6.283);c.fill();
    c.fillStyle=MAPA.papel;c.beginPath();c.arc(x,z,r,0,6.283);c.fill();
    if(grande){const t=OFI_[o].nombre.toUpperCase()+", "+OFI_[o].oficio.toUpperCase();c.strokeText(t,x,z-12);c.fillText(t,x,z-12);}
  }
}

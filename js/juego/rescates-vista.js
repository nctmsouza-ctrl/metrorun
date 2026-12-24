/* Metrorunners · js/juego/rescates-vista.js — los rescates en pantalla: el sobreviviente en la calle, lo que dice (escrito, sin voz), su marca en el mapa
   y Rubén, que en cada salida cuenta del que falta. Las reglas están en rescates.js: en red las aplica el servidor; sin servidor, aquí mismo.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const RESCV={p:nuevoRescate(),c:{},calle:0,dicho:false}; // c: oficio -> {K, s} · calle: s que llevo en esta salida · dicho: Rubén ya habló en esta salida
const rescDice=(o,frase)=>radio(frase,frase,"#d8cfae",OFI_[o].nombre.toUpperCase());
function rescInstalar(){ // una vez, al crear las escenas. El punto de uso se mueve con él
  rastroInstalar();
  for(const o in RSC_.quienes){
    const q=()=>RESCV.p.q[o],N=OFI_[o].nombre.toUpperCase();
    USE.push({get x(){return q().x;},get y(){return q().y;},get z(){return q().z;},r:2.4,height:2.5,propia:true,
      get txt(){return q().f===RESC_FASE.espera?"HABLAR CON "+N:(rescMio(q())?"PEDIRLE QUE ESPERE · ":"PEDIRLE QUE TE SIGA · ")+N;},
      si:()=>ciclo.on&&!red.duelo&&!st.pm&&!!rescLugar(RESCV.p,"habla",o),fn:()=>rescHabla(o)});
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
  for(const o in r){const q=RESCV.p.q[o],[f,x,y,z,g,de,agacha,pistas,vista]=r[o];if(pistas&&RESCV.p.r[o])Object.assign(RESCV.p.r[o],{pistas,vista:!!vista});Object.assign(q,{f,g,de:de||null,agacha:!!agacha});rescAnota(q,x,y,z);}
}
function rescSuceso(e){
  if(e.t==="pista"||e.t==="vista"||e.t==="atasco"){rastroSuceso(e);return;}
  const C=RSC_.quienes[e.o],N=OFI_[e.o].nombre.toUpperCase(),cerca=Math.hypot(RESCV.p.q[e.o].x-st.x,RESCV.p.q[e.o].z-st.z)<RSC_.oyen;
  if(e.t==="encuentra"){if(cerca)rescDice(e.o,C.ve);}
  else if(e.t==="libre"){if(cerca)rescDice(e.o,C.va);toast("LLEVA A "+N+" A PM-01","#83ffd7",true);}
  else if(e.t==="sigue"){if(e.mio)toast(N+" TE SIGUE","#83ffd7");}
  else if(e.t==="queda")toast(e.pide?N+" ESPERA AQUÍ":N+" SE QUEDÓ ATRÁS · VUELVE A BUSCARLE","#ffb347",!e.pide);
  else if(e.t==="vuelve")toast(N+" SE ESCONDIÓ DE NUEVO","#ffb347",true);
  else if(e.t==="llega"){ // en red, la llegada a PM-01 la avisa el servidor aparte (suceso "rescate")
    if(!enRed){ciclo.alijo.gente.push(e.o);tallerSuceso({t:"rescate",o:e.o},true);}
    if(enRed?e.xp:true)addXP(e.xp||RSC_.xp);sfx("recoge");cicloGuardar();
    if(e.o==="medica"&&!rubenTorreGanada())rubenAsigna(); // ya hay doctora: ahora, la luz
  }
}
// Rubén cuenta del primero que falta, una vez por salida
function rescAvisa(dt){
  if(escenas.current!=="superficie"){RESCV.calle=0;RESCV.dicho=false;return;}
  if(RESCV.dicho||(RESCV.calle+=dt)<RSC_.aviso||!rubenCampana()&&!rescPrueba())return;
  RESCV.dicho=true;
  const o=Object.keys(RESCV.p.q).find(o=>RESCV.p.q[o].f===RESC_FASE.espera);
  if(o&&!Object.values(RESCV.p.q).some(q=>q.f===RESC_FASE.sigue)){if(o==="medica"){if(RESCV.p.r[o].vista||rescEtapa(RESCV.p,o))rescRepite(o);else rubenDice("asigna_catalina");return;}const t=RSC_.quienes[o].pide;radio(t,t,"#ffcf8a","RUBÉN");}
}
// el que Catalina atendía: tendido en el suelo, bajo una sábana, con una vía que ya no corre
function rescPaciente(C,q){
  const g=new THREE.Group(),m=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:0.95,...o}),n=[18,40],G=new THREE.PlaneGeometry(0.98,2.02,...n),p=G.attributes.position;G.rotateX(-Math.PI/2);
  // la forma del cuerpo de la cabeza (v=0) a los pies: [v, medio ancho, alto]
  const F=[[0,0.1,0.02],[0.04,0.1,0.19],[0.1,0.1,0.21],[0.15,0.09,0.12],[0.2,0.24,0.2],[0.36,0.23,0.21],[0.5,0.2,0.17],[0.7,0.17,0.13],[0.87,0.13,0.1],[0.92,0.13,0.23],[0.97,0.12,0.2],[1,0.12,0.02]];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),v=p.getZ(i)/2.02+0.5;let k=1;while(k<F.length-1&&v>F[k][0])k++;
    const a=F[k-1],b=F[k],t=suave(clamp((v-a[0])/(b[0]-a[0]),0,1)),w=lerp(a[1],b[1],t),h=lerp(a[2],b[2],t),d=Math.max(0,Math.abs(x)-w);
    p.setY(i,0.075+h*Math.exp(-d*d*90)*(1-0.25*Math.min(1,Math.abs(x)/w)**2)+0.006*Math.sin(x*31+v*17)+0.005*Math.sin(v*61-x*13));
  }
  G.computeVertexNormals();const s=new THREE.Mesh(G,m(0xa9a596,{side:THREE.DoubleSide})),c=new THREE.Mesh(new THREE.BoxGeometry(0.78,0.07,1.96),m(0x3d4a40));c.position.y=0.035;
  s.castShadow=s.receiveShadow=c.receiveShadow=true;g.add(s,c);
  if(hasModel("prop_suero")){const G=glbGeometry("prop_suero"),o=new THREE.Mesh(G,matPiel(G,false,1.5));o.position.set(0.72,0,-0.7);o.castShadow=true;g.add(o);}
  g.position.set(C.x,q.y,C.z);scene.add(g);return g;
}
// un cuadro (lo llama el bucle)
function updRescates(dt){
  const p=RESCV.p;if(!started||!ciclo.on||!p.on)return;
  if(!enRed&&!paused)for(const e of rescPaso(p,dt,players,ciclo.alijo.gente))rescSuceso({...e,mio:true});
  if(!paused||enRed)rescAvisa(dt);
  const calle=escenas.current==="superficie",M=RSC_.quienes.medica;
  if(calle&&Math.hypot(M.x-st.x,M.z-st.z)<60&&Math.abs(M.y-st.y)<8&&!RESCV.paciente)RESCV.paciente=rescPaciente(M.paciente,M);
  rastroPaso();if(RESCV.paciente)RESCV.paciente.visible=calle&&Math.abs(M.y-st.y)<8;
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
    s.sigilo=q.f===RESC_FASE.ola||q.agacha||o==="medica"&&q.f===RESC_FASE.espera; // asustado: agachado. Catalina, atendiendo a su paciente
    v.K.faena=o==="medica"&&q.f===RESC_FASE.espera; // las manos en su paciente
    animarCuerpo(s,v.K,Math.min(dt,0.1),{ix:0,iz:Math.hypot(s.vx,s.vz)>0.5?1:0},s,false);
  }
}
// marca en el minimapa y en el mapa grande (ahí, con su nombre)
function rescMapa(c,X,Z,grande){
  zonaMapa(c,X,Z,grande);
  if(!RESCV.p.on||red.duelo)return;
  for(const o in RESCV.p.q){
    const q=RESCV.p.q[o];if(q.f===RESC_FASE.casa)continue;
    if(RESCV.p.r[o]&&!RESCV.p.r[o].vista){rastroMapa(c,X,Z,grande,o);continue;}
    const x=X(q.x),z=Z(q.z),r=grande?6:3.5;
    c.fillStyle="#000";c.beginPath();c.arc(x,z,r+1.5,0,6.283);c.fill();
    c.fillStyle=MAPA.papel;c.beginPath();c.arc(x,z,r,0,6.283);c.fill();
    if(grande){const t=OFI_[o].nombre.toUpperCase()+", "+OFI_[o].oficio.toUpperCase();c.strokeText(t,x,z-12);c.fillText(t,x,z-12);}
  }
}

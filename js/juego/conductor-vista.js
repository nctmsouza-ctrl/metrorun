/* Metrorunners · js/juego/conductor-vista.js — «Último turno» en pantalla: don Washington, los derrumbes, la zapata colectora, la cuadrilla del refugio,
   la prueba del tren y lo que dicen Rubén y el conductor por radio (reglas en conductor.js, túnel en tunel-l5.js).
   Con ?mision=conductor se parte en la boca del túnel, y con ?mision=conductor-refugio, con él ya a salvo en PM-01: no guarda nada.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const CON={p:nuevoConductor(),g:null,mano:null,quedan:0,tr:0,golpe:4,puso:0};
const conPide=()=>{const q=new URLSearchParams(location.search).get("mision");return TUNEL.on&&CON_PRUEBAS.includes(q)?q:null;};
const donDice=(frase,urge)=>radio(frase,frase,urge?"#ff5060":"#ffe2a8","DON WASHINGTON");
const conMio=id=>id==null?null:misMio(id);

function conMat(c,e=0){return new THREE.MeshStandardMaterial({color:c,roughness:0.7,metalness:0.35,emissive:e,emissiveIntensity:1});}

/* ---- empezar y guardar ---- */
function conductorEmpezar(){ // la llama startGame
  conLimpia(CON.p);
  const q=conPide();
  CON.p=q?conPrueba(q):nuevoConductor(!redAjena()&&!jefePide()?GS.load()?.conductor:null);
  Object.assign(CON,{mano:null,quedan:0,tr:0});
  MISR.conductor=CON.p;conCajas(CON.p);
  if(q&&!enRed)conViaja(q==="conductor");
}
function conductorGuardar(){if(started&&!redAjena()&&!conPide()&&!jefePide())GS.save({...(GS.load()||{}),conductor:conGuardado(CON.p)});}
// jugando solo, el paso entre el andén y el túnel (en red lo hace redPaso)
function conViaja(entra){
  if(entra){escenas.go("superficie",{instant:true,spawn:{x:CON_ENTRA[0],y:CON_ENTRA[1],z:CON_ENTRA[2],yaw:CON_ENTRA[3]}});return;}
  const A=CN_.anden;escenas.go("metro-pm01",{zone:"base",instant:true});respawnAt(A.x,A.y+0.05,A.z+2,Math.PI);
}

/* ---- lo que hay en cada lugar ---- */
function conductorInstalar(){ // una vez, al crear las escenas
  if(!TUNEL.on||!escenas.metroBase.real)return;
  const M=escenas.metroScene,A=escenas.get("metro-pm01").interactables,G=CON.g={derr:[]},D=CN_.derrumbe,p=()=>CON.p,yo=()=>players[0];
  const caja=(g,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};
  // los pasos: del andén a la boca y de vuelta. pm: número del paso en PMR.pasos (red-ciclo.js)
  A.push({x:CN_.anden.x,y:CN_.anden.y+0.3,z:CN_.anden.z,r:CN_.anden.r,height:2.2,pm:2,txt:"ENTRAR AL TÚNEL PONIENTE",si:conAbierta,fn:()=>conViaja(true)});
  USE.push({x:conX(3.4),y:0.3,z:conZ(1.5),r:2.6,height:2.2,pm:3,txt:"VOLVER AL ANDÉN DE PM-01",fn:()=>conViaja(false)});
  // lo que se usa una vez (fn) o se hace manteniendo la tecla (mano)
  const uso=(L,que,id,txt,mano)=>{const u={x:0,y:0,z:0,r:2,height:2.2,propia:true,txt,si:()=>{const q=conLugar(p(),yo(),que,id);if(!q)return false;u.x=q.x;u.y=q.y+0.3;u.z=q.z;u.r=q.r;if(mano)u.txt=mano();return true;},
    fn:()=>{conHace(que,id);if(mano)CON.mano={u,id};}};L.push(u);};
  uso(USE,"cabina",undefined,"ABRIR LA CABINA");
  uso(USE,"toma","don","",()=>"MANTENER · LEVANTAR A DON WASHINGTON · "+Math.round((enRed?CON.lev||0:p().don.lev/CN_.don.levanta)*100)+" %");
  CN_.derrumbes.forEach((_,i)=>uso(USE,"toma","d"+i,"",()=>"MANTENER · PALANQUEAR EL DERRUMBE · "+Math.round(p().derr[i]*100)+" %"));
  uso(USE,"zapata",undefined,"LLEVAR LA ZAPATA COLECTORA");
  uso(A,"entrega",undefined,"ENTREGARLE LA ZAPATA A DON WASHINGTON");
  uso(A,"prueba",undefined,"PROBAR EL TREN CON DON WASHINGTON");
  // cascote: se va achicando a medida que se despeja
  const geo=new THREE.DodecahedronGeometry(0.62,0),mat=new THREE.MeshStandardMaterial({color:0x6c6963,roughness:0.95}),m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e4=new THREE.Euler(),v4=new THREE.Vector3(),s4=new THREE.Vector3();
  for(const d of CN_.derrumbes){
    const R=aRand(900+d),n=110,o=new THREE.InstancedMesh(geo,mat,n),w=D.lado[1]-D.lado[0];
    for(let i=0;i<n;i++){const y=(1-i/n)*D.alto,k=1-0.45*y/D.alto;o.setMatrixAt(i,m4.compose(v4.set(conX(D.lado[0]+w*R()*(0.75+0.25*k)),D.alto-y,conZ(d)+(R()-0.5)*D.fondo*(1-0.5*(D.alto-y)/D.alto)),q4.setFromEuler(e4.set(R()*6,R()*6,R()*6)),s4.set(0.7+R()*0.8,0.5+R()*0.6,0.7+R()*0.8)));}
    o.computeBoundingSphere();o.castShadow=o.receiveShadow=true;scene.add(o);G.derr.push(o);
  }
  // zapata colectora: un patín de fierro con su brazo aislado. Una para el suelo o la espalda, en la calle y otra en el metro
  const fierro=conMat(0x8a5a34),aisla=conMat(0xc8a030,0x3a2a04);
  G.zap=[scene,M].map(S=>{const g=new THREE.Group();caja(g,0.85,0.1,0.2,fierro,0,0,0);caja(g,0.3,0.22,0.14,aisla,0,0.14,0);caja(g,0.1,0.34,0.1,fierro,0.1,0.28,0);g.visible=false;S.add(g);return g;});
  // faros y ventanas del tren varado: apagados hasta que se prueba
  G.luz=conMat(0x20221f,0xffe0a8);G.luz.emissiveIntensity=0;
  const T=CN_.tren;for(const s of [-0.8,0.8])caja(scene,0.3,0.2,0.05,G.luz,conX(T.lado+s),0.85,conZ(T.d-0.06));
  for(const s of [-1,1])for(let i=0;i<T.coches;i++)caja(scene,0.02,0.18,T.coche-1,G.luz,conX(T.lado+s*(T.ancho/2+0.05)),2.75,conZ(T.d+T.coche/2+i*(T.coche+0.7)));
  // el mismo tren, para cuando llega al andén
  const g=G.tren=new THREE.Group(),blanco=conMat(0xb4b6b0),azul=conMat(0x2d5b88),negro=conMat(0x14171a);
  G.luzTren=conMat(0x20221f,0xffe0a8);
  for(let i=0;i<T.coches;i++){const z=-i*(T.coche+0.7);caja(g,T.ancho,T.alto-0.4,T.coche,blanco,0,T.alto/2+0.2,z);for(const s of [-1,1]){const x=s*(T.ancho/2+0.02);caja(g,0.04,0.6,T.coche-0.1,azul,x,0.9,z);caja(g,0.05,0.8,T.coche-1,G.luzTren,x,2.2,z);}}
  caja(g,T.ancho-0.3,1.2,0.05,negro,0,2.3,T.coche/2+0.03);for(const s of [-0.8,0.8])caja(g,0.35,0.22,0.06,G.luzTren,s,0.95,T.coche/2+0.04);
  g.visible=false;M.add(g);
}
function conHace(que,id){
  if(enRed){misionPide("conductor",que,id);return;}
  const r=conUsar(CON.p,players[0],que,id);if(r)conSuceso({...r,mio:true});
}
// llegó del servidor
function conRed(r){
  const p=CON.p,{don,quedan,...q}=r;
  Object.assign(p,q);p.lleva=conMio(q.lleva);CON.quedan=quedan;conCajas(p);
  if(don){const s=p.don.st;s.x=don[0];s.z=don[1];s.face=don[2];p.don.anda=!!don[3];p.don.cae=don[4];CON.lev=don[5];}
}

/* ---- lo que pasó ---- */
function conSuceso(e){
  switch(e.t){
    case"entra":rubenDice("co_entra");break;
    case"sitio":rubenDice("co_sitio",true);break;
    case"ola":sfx("clamor",{v:0.9});rubenDice("co_ola",true);break;
    case"limpio":rubenDice("co_limpio",true);donDice("¿Se fueron? Golpeen dos veces si son gente.");break;
    case"abre":sfx("clang");donDice("Washington Cáceres, conductor de la Línea 5. Estoy de turno desde que empezó esto, así que disculpen la facha.");rubenDice("co_escolta",true);break;
    case"cae":sfx("plaf");toast("DON WASHINGTON CAYÓ · LEVÁNTALO","#ff8a6a",true);donDice("¡Me dieron! ¡No me dejen aquí!",true);break;
    case"dePie":sfx("recoge");donDice("Ya, ya. He tenido peores lunes.");break;
    case"muere":rubenDice("co_muere",true);break;
    case"llega":sfx("recoge");donDice("Luz, gente y olor a sopa. Ya se me había olvidado.");rubenDice("co_pide",true);break;
    case"campo":rubenDice("co_campo",true);break;
    case"toma":sfx("recoge");if(e.mio)rubenDice("co_zapata",true);else toast(misNombre(e.j)+" LLEVA LA ZAPATA · CÚBRELO","#ffcf8a");break;
    case"suelta":toast("LA ZAPATA QUEDÓ BOTADA","#ff8a5a",true);break;
    case"entrega":sfx("clang");donDice("Esta es. Con esto vuelve a tomar corriente.");if(e.listo)rubenDice("co_listo",true);break;
    case"libre":sfx("rompe",{v:1.2});if(e.listo)rubenDice("co_listo",true);else toast("VÍA DESPEJADA · "+e.n+" DE 3","#83ffd7");break;
    case"prueba":CON.tr=0.01;sfx("radio");donDice("Atención, pasajeros: este tren va a partir. No se apoyen en las puertas.");break;
    case"lista":if(enRed?e.xp:true)conPaga(e.xp||CN_.xp);break;
  }
}
function conPaga(xp){
  rubenDice("co_vence",true);donDice("Este es mi último turno. Pero todavía no termina.");
  const b=enMano();if(b)recogido([...darBotin(b,CN_.da),...darBotin(b,tirarBotin(CN_.tabla,CN_.tiradas,simRnd))]);
  addXP(xp);sfx("recoge");conductorGuardar();
}

/* ---- gente ---- */
function conCuerpo(k,voc,traje){ // se arma la primera vez que hace falta
  const G=CON.g;if(!G[k]){const K=iniciarPose(crearCuerpo(voc)),s=Object.assign(nuevoEstado(),{onGround:true});K.animT=k.length*3;trajePone(K,traje);G[k]={K,s};}
  return G[k];
}
function conPon(v,S,x,y,z,face,dt,vel=0){
  const {K,s}=v;if(K.player.parent!==S)S.add(K.player);K.player.visible=true;
  let d=face-s.face;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;s.face+=d*Math.min(1,8*dt);s.pface=s.face;
  s.x=x;s.y=y;s.z=z;s.vx=-Math.sin(face)*vel;s.vz=-Math.cos(face)*vel;s.camina=vel>0;
  animarCuerpo(s,K,Math.min(dt,0.1),{ix:0,iz:0},s,false);
}
function conGente(p,dt,metro){
  const G=CON.g,F=CON_FASE,C=CN_.don,casa=p.fase>=F.refugio;
  const don=p.fase>=F.escolta&&(casa?metro:!metro);
  if(don){
    const v=conCuerpo("don",CONFIG.oficios.maquinista.cuerpo,1);
    if(casa){v.s.inmovil=false;const r=OFIV.pos.maquinista;conPon(v,escenas.metroScene,r?r.x:C.casa.x,C.casa.y,r?r.z:C.casa.z,r?r.face:C.casa.giro,dt,r?r.vel:0);} // anda por su andén (oficioRonda, taller-vista.js)
    else{ // entre dos mensajes se desliza hacia donde va
      const q=p.don.st,k=enRed&&Math.hypot(q.x-v.s.x,q.z-v.s.z)<4?Math.min(1,7*dt):1;v.s.inmovil=p.don.cae>0;
      conPon(v,scene,lerp(v.s.x,q.x,k),0,lerp(v.s.z,q.z,k),q.face,dt,p.don.anda?C.vel:0);
    }
  }else if(G.don)G.don.K.player.visible=false;
  // jugando solo, dos del refugio ayudan en el derrumbe que tengo cerca
  const solo=enRed?red.jugadores.length<2:true,i=solo&&!metro&&p.fase===F.refugio?CN_.derrumbes.findIndex((d,n)=>p.derr[n]<1&&Math.hypot(st.x-conX(0),st.z-conZ(d))<26):-1;
  [["ayuda1","medica",-0.6],["ayuda2","veterinario",-3.6]].forEach(([k,voc,l])=>{
    if(i<0){if(G[k])G[k].K.player.visible=false;return;}
    conPon(conCuerpo(k,voc,1),scene,conX(l),0,conZ(CN_.derrumbes[i]-CN_.derrumbe.fondo/2-0.7),0,dt);
  });
}

/* ---- un cuadro (lo llama el bucle) ---- */
function updConductor(dt){
  const G=CON.g;if(!started||!G)return;
  const p=CON.p,F=CON_FASE,metro=enMetro(players[0]),aca=conDentro(st),t=performance.now()/1000;
  if(!enRed&&!paused){if(rubenCampana())conAbre(p,AVZ.a);for(const e of conPaso(p,dt,players))conSuceso(e);}
  if(!enRed)conCajas(p);
  // mantener la tecla: al soltarla, o al alejarse, se avisa
  const M=CON.mano;if(M&&(paused||useCur!==M.u||!(keys.KeyE||gpPrev[12]))){CON.mano=null;conHace("suelta");}
  if(M&&(CON.puso-=dt)<=0){CON.puso=0.7;if(M.id!=="don")sfx("clava",{v:0.6});}
  G.derr.forEach((o,i)=>{o.count=Math.ceil(110*(1-p.derr[i]));o.visible=aca&&o.count>0;});
  conGente(p,dt,metro);
  // la zapata: en el mesón o botada; si la llevan, a la espalda
  const hay=p.fase===F.refugio&&!p.puesta,mia=p.lleva===players[0].id,o=hay&&p.lleva!==null&&!mia?otros.get(p.lleva):null,q=conPieza(p);
  G.zap.forEach((z,i)=>{
    const s=o?o.s:st,w=o?o.pos:IP,lado=o?!!o.s.pm===!!i:metro===!!i;
    if(!hay||(p.lleva===null?!!i:!lado||!o&&!mia)||mia&&players[0].fp){z.visible=false;return;}
    z.visible=true;
    if(p.lleva===null){z.position.set(p.pieza?q.x:q.x+1.2,p.pieza?0.08:0.92,p.pieza?q.z:q.z-1.2);z.rotation.set(0,0.4,0);}
    else{z.position.set(w.x+Math.sin(s.face)*0.27,w.y+(s.sliding?0.6:1.12),w.z+Math.cos(s.face)*0.27);z.rotation.set(0,s.face,0.5);}
  });
  // mientras está encerrado, golpea los rieles
  if(aca&&(p.fase===F.tunel||p.fase===F.sitio)&&(CON.golpe-=dt)<0){CON.golpe=7;const v=clamp(1.1-Math.abs(conD(st)-CN_.tren.d)/170,0.1,1);[0,180,360,900,1080].forEach(ms=>setTimeout(()=>tone(880,610,0.12,"triangle",0.05*v),ms));}
  G.luz.emissiveIntensity=p.fase===F.hecha?1.4:p.fase===F.prueba?(Math.sin(t*37)>-0.3?1.2:0.1):0;
  conTren(dt,metro);
}
// la prueba: llega al andén, espera y se devuelve al túnel
function conTren(dt,metro){
  const g=CON.g.tren;if(!(CON.tr>0)){g.visible=false;return;}
  const a=CON.tr,b=CON.tr+=dt,z0=-185,z1=-84,pasa=k=>a<k&&b>=k;
  if(metro){if(pasa(3))sfx("tren",{v:1.2});if(pasa(11.5))sfx("clang");if(pasa(19))sfx("tren",{v:0.9});}
  g.visible=b>3&&b<27;g.position.set(8.5,-22.4,b<11?lerp(z0,z1,suave(clamp((b-3)/8,0,1))):lerp(z1,z0,suave(clamp((b-19)/8,0,1))));
  CON.g.luzTren.emissiveIntensity=b<6&&Math.sin(b*41)<-0.2?0.15:1.3;
  if(metro&&(b>3&&b<11||b>19&&b<24))st.shake=Math.max(st.shake||0,0.08);
  if(b>27)CON.tr=0;
}

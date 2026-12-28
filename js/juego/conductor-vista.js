/* Metrorunners · js/juego/conductor-vista.js — «Último turno» en pantalla: don Washington, los derrumbes, la zapata colectora, la cuadrilla del refugio,
   la prueba del tren y lo que dicen Rubén y el conductor por radio (reglas en conductor.js, túnel en tunel-l5.js).
   Los Topos y su zapata, en topos-vista.js. Atajos: CON_PRUEBA (conductor.js); con ellos no se guarda nada.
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
  CON.p=q?conPrueba(q,ciclo.alijo):nuevoConductor(!redAjena()&&!jefePide()?GS.load()?.conductor:null);
  Object.assign(CON,{mano:null,quedan:0,tr:0});
  MISR.conductor=CON.p;conCajas(CON.p);
  bocaEmpezar();lineaEmpezar();filtroEmpezar();senalEmpezar();caceriaEmpezar();rescatesEmpezar();
  if(q&&!enRed){const a=conPruebaEn(q);rescPisoListo(a);conViaja(a[1]>-6||enPozo(a[0],a[2]),a);} // más abajo solo está el refugio
}
function conductorGuardar(){if(started&&!redAjena()&&!conPide()&&!jefePide())GS.save({...(GS.load()||{}),conductor:conGuardado(CON.p),filtro:filGuardado(FIL.p),linea:linGuardado(LIN.p),senal:senGuardado(SEN.p),resc:rescGuardado(RESCV.p)});} // y lo de Elisa, que va después
// jugando solo, el paso entre el andén y el túnel (en red lo hace redPaso)
function conViaja(entra,a){
  a=a||(entra?CON_ENTRA:[CN_.anden.x,CN_.anden.y+0.05,CN_.anden.z+2,Math.PI]);
  if(entra){escenas.go("superficie",{instant:true,spawn:{x:a[0],y:a[1],z:a[2],yaw:a[3]}});return;}
  escenas.go("metro-pm01",{zone:"base",instant:true});respawnAt(...a);
}

/* ---- lo que hay en cada lugar ---- */
function conductorInstalar(){ // una vez, al crear las escenas
  if(!TUNEL.on)return;
  const M=escenas.metroScene,A=escenas.get("metro-pm01").interactables,G=CON.g={},p=()=>CON.p,yo=()=>players[0];
  const caja=(g,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(cajaBisel(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};
  // los pasos: del andén a la boca y de vuelta. pm: número del paso en PMR.pasos (red-ciclo.js)
  A.push({x:CN_.anden.x,y:CN_.anden.y+0.3,z:CN_.anden.z,r:CN_.anden.r,height:2.2,pm:2,txt:"ENTRAR AL TÚNEL PONIENTE",si:conAbierta,fn:()=>conViaja(true)});
  USE.push({x:conX(3.4),y:0.3,z:conZ(1.5),r:2.6,height:2.2,pm:3,txt:"VOLVER AL ANDÉN DE PM-01",fn:()=>conViaja(false)});
  // lo que se usa una vez (fn) o se hace manteniendo la tecla (mano)
  const uso=(L,que,id,txt,mano)=>{const u={x:0,y:0,z:0,r:2,height:2.2,propia:true,txt,si:()=>{const q=conLugar(p(),yo(),que,id);if(!q)return false;u.x=q.x;u.y=q.y+0.3;u.z=q.z;u.r=q.r;if(!txt)u.txt=mano();return true;},
    fn:()=>{conHace(que,id);if(mano)CON.mano={u,id};}};L.push(u);return u;};
  toposInstalar(uso);andenInstalar(uso);
  uso(USE,"cabina",undefined,"ABRIR LA CABINA");
  uso(USE,"toma","don","",()=>"MANTENER · LEVANTAR A DON WASHINGTON · "+Math.round((enRed?CON.lev||0:p().don.lev/CN_.don.levanta)*100)+" %");
  CN_.derrumbes.forEach((_,i)=>uso(USE,"toma","d"+i,"",()=>"MANTENER · PALANQUEAR EL DERRUMBE · "+Math.round(p().derr[i]*100)+" %"));
  // la zapata: en el campamento, o donde la hayan dejado, aquí o en PM-01
  for(const [L,pm] of [[USE,false],[A,true]]){const u=uso(L,"zapata",undefined,"LEVANTAR LA ZAPATA"),si=u.si;u.si=()=>{if(!si()||!!conPieza(p()).pm!==pm)return false;u.txt="LEVANTAR LA ZAPATA · "+ZAP_.kg+" KG"+(p().trato==="cambio"||p().pieza?"":" · SE QUEDAN SIN LUZ");return true;};u.fn=()=>pzOcupado(yo())?toast("TIENES LAS MANOS OCUPADAS","#ffb347",true):conHace("zapata");}
  uso(A,"entrega",undefined,"ENTREGARLE LA ZAPATA A DON WASHINGTON");
  uso(A,"prueba",undefined,"PROBAR EL TREN CON DON WASHINGTON");
  derInstalar();
  zapataInstalar();
  // el tren varado, con batería para una baliza y la luz de la cabina; y el mismo tren, para cuando llega al andén
  const T=CN_.tren,V=G.varado=conTrenArma(true);V.g.position.set(conX(T.lado),0,conZ(T.d+T.coche/2));scene.add(V.g);
  G.anden=conTrenArma();const g=G.tren=G.anden.g;
  g.visible=false;M.add(g);
}
function conHace(que,id){
  if(enRed){misionPide("conductor",que,id);return;}
  const r=conUsar(CON.p,players[0],que,id,ciclo.alijo);if(r)conSuceso({...r,mio:true});
}
// llegó del servidor
function conRed(r){
  const p=CON.p,{don,quedan,votos,manos,...q}=r;
  Object.assign(p,q);p.votos=new Map(votos.map(([id,k])=>[misMio(id),k]));p.manos=new Map(manos.map(([id,k])=>[misMio(id),k]));p.lleva=conMio(q.lleva);CON.quedan=quedan;conCajas(p);
  if(don){const s=p.don.st;s.x=don[0];s.z=don[1];s.face=don[2];p.don.anda=!!don[3];p.don.cae=don[4];CON.lev=don[5];}
}

/* ---- lo que pasó ---- */
const conVaron=()=>({x:conX(CN_.tren.lado),y:1.2,z:conZ(CN_.tren.d)});
// la horda del túnel: rugen las que vienen, cada una desde donde está (en red, las que ya se ven)
function conRugen(){
  const L=()=>enemies.filter(e=>e.hp>0&&e.pes&&conDentro(e)).sort((a,b)=>Math.hypot(a.x-st.x,a.z-st.z)-Math.hypot(b.x-st.x,b.z-st.z));
  for(let i=0;i<3;i++)audLuego(()=>{const e=L()[i];if(e&&!paused)sfxEn("grunido",e,90,1.6);},250+i*430);
}
function conSuceso(e){
  if(andenSuceso(e)||topoSuceso(e)||btvSuceso(e))return;const p=CON.p;
  switch(e.t){
    case"entra":rubenDice("co_entra");break;
    case"sitio":rubenDice("co_sitio",true);break;
    case"ola":conRugen();rubenDice("co_ola",true);break;
    case"limpio":rubenDice("co_limpio",true);donDice("¿Se fueron? Golpeen dos veces si son gente.");break;
    case"abre":CON.baja=0;sfxEn("clang",conVaron(),60);donDice("Washington Cáceres, conductor de la Línea 5. Me tienen aquí para que les mueva el tren. Disculpen la facha.");donDice("Uno de ustedes, Giuliano, me oyó golpear y dijo que volvía con más gente. ¿Viene atrás?");rubenDice("co_escolta",true);break;
    case"cae":sfxEn("plaf",CON.p.don.st,60);toast("DON WASHINGTON CAYÓ · LEVÁNTALO","#ff8a6a",true);donDice("¡Me dieron! ¡No me dejen aquí!",true);break;
    case"dePie":sfx("recoge");donDice("Ya, ya. He tenido peores lunes.");break;
    case"muere":rubenDice("co_muere",true);break;
    case"llega":sfx("recoge");donDice("Luz, gente y olor a sopa. Ya se me había olvidado.");rubenDice("co_pide",true);break;
    case"campo":rubenDice("co_campo",true);break;
    case"toma":if(!pzpSuena(e))sfx("recoge");if(e.mio)pzpDice("LLEVAS LA ZAPATA · E PARA SOLTARLA","#83ffd7");if(e.apaga){avzEn("chispa",e.j,0.9);rubenDice("co_quita",true);conductorGuardar();}else if(e.mio)rubenDice("co_zapata",true);if(!e.mio)toast(misNombre(e.j)+" LLEVA LA ZAPATA · CÚBRELO","#ffcf8a");break;
    case"deja":if(!pzpSuena(e))sfx("clava");if(e.mio)pzpDice("DEJASTE LA ZAPATA EN EL SUELO","#e8dcc0");else toast("LA ZAPATA QUEDÓ EN EL SUELO","#ffb347",true);break;
    case"suelta":toast("LA ZAPATA QUEDÓ BOTADA","#ff8a5a",true);break;
    case"entrega":sfxEn("clang",conVaron(),60);donDice(p.trato==="cambio"?"¿Se la cambiaron? Mire usted. A mí me llevaron sin preguntar.":"Esta es. Está tibia todavía. ¿Y ellos con qué se quedaron? No, no me digan.");if(e.listo)rubenDice("co_listo",true);break;
    case"libre":sfxEn("rompe",{x:conX(0),y:1,z:conZ(CN_.derrumbes[0])},90,0.9);toast("CEDIÓ EL DERRUMBE","#83ffd7",true);if(e.listo)rubenDice("co_listo",true);break;
    case"prueba":CON.tr=0.01;sfx("radio");donDice("Atención, pasajeros: este tren va a partir. No se apoyen en las puertas.");break;
    case"lista":if(enRed?e.xp:true)conPaga(e.xp||CN_.xp);break;
  }
}
// con la vía seca y el tren andando, lo que sigue es la reja
const viaPasable=()=>donDice("La vía está pasable. Más allá hay una reja con candado. La llave la andaba trayendo la Elisa.");
function conPaga(xp){
  rubenDice("co_vence",true);donDice(CON.p.trato==="cambio"?"Pasé frente al campamento y me hicieron señas con una ampolleta. Este es mi último turno, pero todavía no termina.":CON.p.trato==="quita"?"Pasé frente al campamento. Todo negro. Bajé las luces, por respeto. Este es mi último turno, pero todavía no termina.":"Este es mi último turno. Pero todavía no termina.");
  donDice("Para que este tren salga hacen falta tres cosas: corriente, la vía seca y la llave de la reja. Y ustedes ya las tienen todas. ¿Nadie se los dijo?");rubenAsigna();
  const b=enMano();if(b)recogido([...darBotin(b,CN_.da),...darBotin(b,tirarBotin(CN_.tabla,CN_.tiradas,simRnd))]);
  addXP(xp);sfx("recoge");conductorGuardar();
}

/* ---- gente ---- */
// a don Washington lo levanta el jugador id con las manos, como a un compañero (reanimaA, ciclo-red.js)
function conLevanta(id){
  const p=CON.p,v=CON.g?.don;if(!v||p.fase!==CON_FASE.escolta||!(p.don.cae>0)||(id===red.id?CON.mano?.id!=="don":p.manos.get(id)!=="don"))return null;
  return yaceEn(v.K,v.s,v.s.face);
}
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
      const w=conBaja(dt);if(w){v.s.inmovil=false;conPon(v,scene,w.x,w.y,w.z,w.face,dt,w.vel);}else{
      const q=p.don.st,k=enRed&&Math.hypot(q.x-v.s.x,q.z-v.s.z)<4?Math.min(1,7*dt):1;v.s.inmovil=p.don.cae>0;
      conPon(v,scene,lerp(v.s.x,q.x,k),0,lerp(v.s.z,q.z,k),q.face,dt,p.don.anda?C.vel:0);v.K.ayuda=p.don.cae>0&&(CON.mano?.id==="don"||[...p.manos.values()].includes("don"));}
    }
  }else if(G.don)G.don.K.player.visible=false;
}

// caminando por la vía hacia el poniente se entra al túnel sin tecla. Si la misión no está abierta, o es la otra boca, se avisa en vez de dejarlos frente al derrumbe
function conBoca(p,dt,metro){
  CON.avisa=(CON.avisa||0)-dt;const B=CN_.boca;
  if(!metro||paused||st.inmovil||st.hp<=0||st.y>B.y+3||st.y<B.y-1||st.x<B.x0||st.x>B.x1||p.fase===CON_FASE.prueba)return;
  const di=t=>{if(CON.avisa<=0){CON.avisa=12;toast(t,"#ffcf8a",true);}};
  if(st.z<B.desde){
    if(!conAbierta())di("TÚNEL PONIENTE · AHÍ NO SE OYE NADA");
    else if(!enRed)conViaja(true);
    else if(pmDestino(st,4))red.usar=PM_USO+4;
  }else if(st.z>B.sur&&conAbierta()&&p.fase!==CON_FASE.hecha)di("POR AQUÍ NO SE PASA · EL TREN ESTÁ POR LA OTRA BOCA");
}

/* ---- un cuadro (lo llama el bucle) ---- */
function updConductor(dt){
  const G=CON.g;if(!started||!G)return;
  const p=CON.p,F=CON_FASE,metro=enMetro(players[0]),aca=conDentro(st),t=performance.now()/1000;
  if(!enRed&&!paused){if(rubenCampana())conAbre(p,FIL.p);for(const e of conPaso(p,dt,players))conSuceso(e);}
  if(!enRed)conCajas(p);trenCajas(p,ciclo.alijo,enRed?CON.tr:p.t);
  conBoca(p,dt,metro);
  // mantener la tecla: al soltarla, o al alejarse, se avisa
  const M=CON.mano;if(M&&(paused||useCur!==M.u||!(keys.KeyE||gpPrev[12]))){CON.mano=null;conHace("suelta");}
  if(M&&(CON.puso-=dt)<=0){CON.puso=0.7;if(M.id==="cambio")sfx("clava",{v:0.8});}
  conPuertaAnda(p,dt,aca);conGente(p,dt,metro);updDerrumbe(p,dt,aca,metro);
  updZapata(aca,metro);
  // mientras está encerrado, golpea los rieles: dos y dos
  if(aca&&(p.fase===F.tunel||p.fase===F.sitio)&&(CON.golpe-=dt)<0){CON.golpe=7;const v=clamp(1.1-Math.abs(conD(st)-CN_.tren.d)/170,0.1,1);audDesde(conVaron(),()=>btvGolpes(v));}
  // varado: baliza que parpadea y la última batería en ventanas y focos. Desde la prueba ya no está en el túnel, sino en el andén
  const poca=Math.sin(t*23)*Math.sin(t*3.1)<-0.55?0.1:0.32;
  G.varado.g.visible=aca&&p.fase<F.prueba;if(G.varado.g.visible)conTrenLuz(G.varado,poca,poca*1.6,t%1.3<0.35?3:0.15);
  updTopos(p,aca);updAnden(p,aca,dt);conTren(dt,metro);updBoca(dt);
}
// la prueba: llega al andén prendido y ahí se queda, con las luces del andén encima. Solo falta mientras don Washington anda afuera (A.viaje)
function conTren(dt,metro){
  const g=CON.g.tren,p=CON.p,z1=TREN_AN.z1,queda=p.fase===CON_FASE.hecha&&!(ciclo.alijo.viaje>0);
  if(CON.tr>0){
    const a=CON.tr,b=CON.tr+=dt,pasa=k=>a<k&&b>=k;
    if(metro){const q={x:TREN_AN.x,y:TREN_AN.y+1,z:trenZ(b)};if([3,4.8,6.5,8].some(pasa))sfxEn("tren",q,110);if(pasa(9.2))sfxEn("fierros",q,70,1.6);if(pasa(11.5))sfxEn("clang",q,50);if(b>3&&b<11)st.shake=Math.max(st.shake||0,0.08);}
    g.visible=b>3;g.position.set(TREN_AN.x,TREN_AN.y,trenZ(b));
    const n=b<6&&Math.sin(b*41)<-0.2?0.15:1.3;conTrenLuz(CON.g.anden,n,n,0);
    if(b>12&&p.fase!==CON_FASE.prueba)CON.tr=0;return;
  }
  if(g.visible=queda&&metro){g.position.set(TREN_AN.x,TREN_AN.y,z1);const listo=SEN.p.fase>=SEN_F.cuelga;conTrenLuz(CON.g.anden,listo?1.4:1.1,listo?1.6:0.8,listo&&performance.now()%1600<500?2.6:0);}
}

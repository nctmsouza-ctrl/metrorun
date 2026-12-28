/* Metrorunners · js/juego/intro-vista.js — «El filtro» en pantalla: la huida con el dron y la voz de Rubén, la llegada a PM-01 y lo que se arma una vez
   (reglas en intro.js). Sale sola en una partida nueva del mapa real. ?intro la muestra siempre, aunque se continúe, y no guarda nada; ?intro=no la quita.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const INT={p:nuevaIntro(),fase:0,t:0,T:0,lento:0,tiro:0,late:0,tecla:0,voto:"",pide:0,corrio:false,dichas:new Set(),corte:0,aire:0,caidas:0,lleg:-1,g:null,sordo:null,mano:{}};
// "nueva": en el mapa real, sin otra prueba pedida en la dirección · "prueba": con ?intro · "": no va
function introPide(){
  const q=new URLSearchParams(location.search).get("intro");
  if(!TUNEL.on||!escenas?.metroBase||q==="no"||pesPide()||ariPide()||jefePide()||conPide()||luzPide()||calPide())return"";
  return q===null?"nueva":"prueba";
}
const introVa=continuar=>{const q=introPide();return q==="prueba"||q==="nueva"&&!continuar;};
const introCine=()=>started&&(INT.p.fase===INT_F.espera||INT.p.fase===INT_F.cine);
const introNoGuarda=()=>introActiva(INT.p)||!enRed&&INT.prueba; // a medias no se guarda: si se cierra la página, la partida nueva parte de nuevo

/* ---- pantalla ---- */
const introEl=document.createElement("div");introEl.id="intro";introEl.hidden=true;
introEl.innerHTML='<i class="parpado"></i><i class="parpado abajo"></i><i class="mascara"></i><p class="dice"></p><p class="salta"></p>';
$("stage").append(introEl);
const [intArriba,intAbajo,intMascara,intDice,intSalta]=introEl.children;
// todo sordo, como bajo el agua: un filtro entre el juego y los parlantes. k: 1 sordo, 0 normal
function introSordo(k){
  if(!AC||!AUD_SALE)return;
  try{
    if(k>0&&!INT.sordo){const f=INT.sordo=AC.createBiquadFilter();f.type="lowpass";AUD_MASTER.disconnect();AUD_MASTER.connect(f);f.connect(AUD_SALE);}
    if(!INT.sordo)return;
    if(k>0){
      INT.sordo.frequency.value=260+9000*Math.pow(1-k,3);
      // las voces se tapan menos que las balas: hay que entender lo que dicen
      const o=CONFIG.habla.cine.oye,V=INT.sordoV||(INT.sordoV=AC.createBiquadFilter());if(!V.sale){V.type="lowpass";V.connect(V.sale=AC.createGain());V.sale.connect(AUD_SALE);}V.frequency.value=o[0]+(o[1]-o[0])*Math.pow(1-k,2);V.sale.gain.value=AUD_MASTER.gain.value;
    }
    else{AUD_MASTER.disconnect();INT.sordo.disconnect();AUD_MASTER.connect(AUD_SALE);INT.sordo=null;}
  }catch(e){}
}

/* ---- empezar, red y fin ---- */
function introEmpezar(resume){ // la llama startGame
  introFuera3D();introSordo(0);
  const va=enRed?red.intro:introVa(resume);
  INT.p=nuevaIntro(redAjena()||!resume?null:GS.load()?.intro);
  Object.assign(INT,{fase:0,t:0,T:0,lento:0,seg:-1,corre:0,tecla:0,voto:"",pide:0,corrio:false,corte:0,caidas:0,lleg:-1,listo:null,prueba:va&&introPide()==="prueba"});INT.dichas.clear();
  MISR.intro=INT.p;RCB.lleg=-1;
  if(!va)return;
  introAbre(INT.p);RUBEN_RADIO.inicio=0; // Rubén espera a que termine
  if(!enRed){const q=introLugar(0);respawnAt(q.x,q.y,q.z,q.giro);cam.fx=q.x;cam.fy=q.y+1.3;cam.fz=q.z;}
}
function introRed(r){
  const p=INT.p;p.fase=r.fase;p.unico=r.unico;INT.pidieron=r.votos;p.caidas=new Map(r.caidas);for(const k of["lleg","cred","gira","quien","habla","salto","votan"])p[k]=r[k];
  if(r.fase!==INT_F.cine)INT.seg=-1;
  else if(r.t!==INT.seg){INT.seg=r.t;INT.corre=r.t-CONFIG.red.retraso-(INT.fase===INT_F.cine?INT.T:0);} // recién cambió de segundo: a esa hora van los jefes que se ven aquí
  if(introActiva(p))RUBEN_RADIO.inicio=0;
}
function introCierra(){ // terminó: se guarda y la campaña sigue como siempre
  introFuera3D();introPantalla(false);introSordo(0);
  RUBEN_RADIO.inicio=3; // cuando salga, la misión
  if(!enRed&&escenas.current==="superficie")escenas.go("metro-pm01",{zone:"base",instant:true});
  if(!introNoGuarda()&&!redAjena()){cicloGuardar();GS.save({...(GS.load()||{}),intro:{unico:true,...introLlegaFoto(INT.p)}});}
}

/* ---- teclas: en la cinemática no se juega ---- E: salta la escena · mantenida: salta todo ---- */
function introEntrada(inp,dt){
  if(!introCine()){introAyuda(dt);return;}
  const E=!!keys.KeyE||!!gpPrev[12];
  for(const k in inp)if(k!=="panelPressed")inp[k]=typeof inp[k]==="number"?0:false;
  if(paused||INT.p.fase!==INT_F.cine||INT.voto){INT.tecla=0;return;}
  if(E){INT.tecla+=dt;if(INT.tecla>1.1)introSalta("todo");}
  else{if(INT.tecla>0)introSalta("escena");INT.tecla=0;}
}
// en la huida, desde la tercera caída: mantener E la salta
function introAyuda(dt){
  if(INT.p.fase!==INT_F.huida||INT.caidas<INT_.ayuda||INT.voto||paused||enMetro(players[0])||!(keys.KeyE||gpPrev[12])){INT.tecla=0;return;}
  if((INT.tecla+=dt)>1.4){introSalta("todo");if(enRed&&red.jugadores.length>1)toast("SE SALTA CUANDO TODOS LO PIDAN","#ffe2a8",true);}
}
function introSalta(que){INT.voto=que;INT.tecla=0;if(enRed)misionPide("intro","salta",que);else introUsar(INT.p,players[0],"salta",que,players);}

/* ---- lo que se arma la primera vez ---- */
function introInstalar(){ // una vez, al crear las escenas
  if(!TUNEL.on)return;
  const A=escenas.get("metro-pm01").interactables;
  const q=INT_.tablero;A.push({x:q.x,y:q.y+0.3,z:q.z,r:1.9,height:2.5,propia:true,txt:"VER LAS CREDENCIALES",si:()=>INT.p.unico&&!introActiva(INT.p)&&!recAhi(),fn:introCredencial});
  recInstala();
}
function introArma(){
  if(INT.g)return INT.g;
  const G=INT.g={filtro:new THREE.Group(),jeringa:introJeringa()},m=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.7,metalness:0.2});
  // el de Elisa, y el mío, muerto: lo saca antes de ponerme el suyo
  const filtro=(g,a,b,c)=>{const cil=(r,h,c,y)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,22),m(c));o.rotation.x=Math.PI/2;o.position.z=y;g.add(o);};cil(0.062,0.05,a,0);cil(0.054,0.02,b,0.032);cil(0.04,0.03,c,-0.036);for(let i=0;i<8;i++){const o=new THREE.Mesh(new THREE.BoxGeometry(0.012,0.012,0.05),m(a));o.position.set(Math.cos(i*0.785)*0.063,Math.sin(i*0.785)*0.063,0);o.rotation.z=i*0.785;g.add(o);}};
  filtro(G.filtro,0x2a2d2c,0xc9a24a,0x15181a);filtro(G.viejo=new THREE.Group(),0x3b2b22,0x6b2a20,0x120d0b);G.viejo.visible=false;scene.add(G.viejo);
  G.filtro.visible=false;scene.add(G.filtro,G.jeringa);dronArma();lanzaPrepara();
  return G;
}
function introFuera3D(){dronFuera();CINE_FX.on=CINE_FX.rayo=CINE_FX.gris=0;introCosasFuera();CUERPO.gesto=null;for(const o of otros.values())o.K.gesto=null;INT_LUZ.on=false;const G=INT.g;if(G&&G.ceniza)G.ceniza.visible=false;if(G&&G.bengala)G.bengala.visible=false;if(!G)return;G.filtro.visible=G.jeringa.visible=false;G.viejo.visible=false;introCuaReset();if(G.el)G.el.K.player.visible=false;CUERPO.tiende=false;for(const o of otros.values())o.K.tiende=false;}
// se guarda todo lo de la escena, y mi cuerpo vuelve a ser el de siempre
function introCosasFuera(){
  INT_LUCES.length=0;introLente(camera.fov,INT_CERCA);CUERPO.head.scale.setScalar(1);if(CUERPO.gunM)CUERPO.gunM.scale.setScalar(1);introSuelta(CUERPO);const G=INT.g;if(!G)return;
  introFarosFuera();for(const k of ["balas","contra","halo"])if(G[k])G[k].visible=false;introTit.style.opacity=0;
  for(const b of G.suelo||[])b.visible=false;if(G.radio){G.radio.visible=false;G.radio.userData.cred.visible=false;}
}
// lo que me dio Elisa queda puesto: el filtro en la máscara y la radio en la correa, corriendo y hasta que se elige vocación. Cuelgan del cuerpo, así que van con él en todo
function introFiltro(K,v){
  let o=K.filtroE;if(!v){if(o)o.visible=K.radioE.visible=false;return;}
  if(!o){o=K.filtroE=introArma().filtro.clone();o.position.set(...INT_FRENTE);o.rotation.set(0,Math.PI,0);o.scale.setScalar(1/K.player.scale.x);K.head.add(o);
    const r=K.radioE=introAparato();r.position.set(-0.115,0.13,-0.165);r.rotation.set(Math.PI/2,0,0);r.rotateZ(Math.PI);r.scale.setScalar(1/K.player.scale.x);r.userData.luz.visible=false;K.chest.add(r);}
  o.visible=true;K.radioE.visible=!introCine();
}
function introFiltros(cine){
  const f=INT.p.fase,va=f===INT_F.huida,de=voc=>va||esSobreviviente(voc);
  introFiltro(CUERPO,!cine&&de(CUERPO.voc));for(const o of otros.values())introFiltro(o.K,cine?f===INT_F.cine&&INT.t>19.5:de(o.K.voc));
}
function introCuerpo(k,voc,traje){
  voc=INT_CUERPO[voc]||voc;const G=introArma();if(G[k]&&G[k].K.voc!==voc){G[k].K.player.removeFromParent();G[k]=null;} // otra partida, con otras vocaciones
  if(!G[k]){const K=iniciarPose(crearCuerpo(voc)),s=Object.assign(nuevoEstado(),{onGround:true});K.animT=k.length*2.7;trajePone(K,traje);G[k]={K,s};}
  return G[k];
}

/* ---- pantalla de la escena (las tomas, en intro-cine.js) ---- */
function introPantalla(v){introEl.hidden=!v;$("stage").classList.toggle("cine",v);if(!v){canvas.style.filter="";vozGritoFin();if(VOZ.va?.c?.cine)vozCorta();}}
// los párpados. a: 0 cerrados, 1 abiertos
function introOjos(a){const h=(1-a)*52+"%";intArriba.style.height=intAbajo.style.height=h;}
/* ---- la huida ---- [parte de la ruta, evento, qué dice Rubén por la radio de Elisa]. Enseña a correr, deslizarse y saltar con las teclas de cada uno */
const INT_RADIO=[
  [0,"corre",()=>"Ese dron es mío: por ahí te veo. "+teclaVe("ShiftLeft")+" y no aflojí. Sigue la luz hasta mi puerta."],
  [0.06,"salta",()=>"Cuando golpee el suelo viene una onda. Sáltala, "+teclaVe("Space")+". Y no te demorí: ese filtro da justo para llegar."],
  [0.17,"desliza",()=>"Si la escuchái gritar, viene un rayo alto. "+teclaVe("KeyC")+" y pasái por debajo. ¡No te quedí parado!"],
  [0.45,"marcas",()=>"Mira el suelo: donde se pone rojo, pegan. Cambia de lado."],
  [0.66,"elisa",()=>"Por aquí volvía siempre Elisa. ... Hoy te toca a ti. ¿Veí la luz celeste? Ese es mi portón."],
  [0.85,"ruben",()=>"Ese es el portón y se corre solo. Baja la escalera y golpea la compuerta con "+teclaVe("KeyE")+"."]];
// entre medio, si uno se desvía o se queda parado, él lo corrige. Los segundos van en CONFIG.intro.guia
function introGuia(dt,u){
  if(cierreDentro(st.x,st.z))return; // ya pasó el portón: la escalera dobla sola
  const C=INT_.guia,G=INT.guia||(INT.guia={mal:0,quieto:0,calla:C.calla,x:st.x,z:st.z}),v=Math.hypot(st.x-G.x,st.z-G.z)/Math.max(dt,1e-3);G.x=st.x;G.z=st.z;
  let d=introYaw(introEn(Math.min(INT_TOTAL,u+C.mira)).a)-cam.yaw;d-=Math.round(d/6.2832)*6.2832; // + es a la izquierda
  G.mal=Math.abs(d)>C.giro?G.mal+dt:0;G.quieto=v<1.2?G.quieto+dt:0;
  if((G.calla-=dt)>0||RADIO.va||RADIO.cola.length)return;
  const x=introCorrige(d,G.mal>C.tarda,G.quieto>C.quieto)||dronVe(u,st);if(x){G.calla=C.calla;G.mal=G.quieto=0;introRadio(x,"#ffcf8a","RUBÉN");}
}
const introCorrige=(d,mal,quieto)=>mal?Math.abs(d)>2.3?"¡Para el otro lado! ¡Date la vuelta!":d>0?"Por ahí no. ¡A tu izquierda!":"Por ahí no. ¡A tu derecha!":quieto?"¿Por qué parái? Los tení encima. ¡Muévete!":"";
const introAvance=(x,z)=>introVa_m(x,z)/INT_TOTAL;
function introRadio(txt,col,quien){RADIO.cola.length=0;RADIO.va=null;radio(txt,txt,col,quien);} // corta lo que se esté diciendo: aquí no hay tiempo
function introCorre(){
  introPantalla(false);CUERPO.gesto=null;for(const o of otros.values())o.K.gesto=null;CINE_FX.on=CINE_FX.rayo=CINE_FX.gris=0;introCosasFuera();INT_LUZ.on=false;if(INT.g&&INT.g.ceniza)INT.g.ceniza.visible=false;introSordo(0);CUERPO.tiende=false;
  INT.corrio=true;INT.guia=null;const G=introArma();if(!DRON.on)dronEntra(st,24,9);G.viejo.visible=G.filtro.visible=G.jeringa.visible=false;
  cam.yaw=INT_.despierta.giro;cam.pitch=introPitch();
  Object.assign(INT,{aire:INT_.aire.de,caidas:0,ahoga:0,x:st.x,z:st.z});ciclo.aire.cartucho.seg=INT.aire;if(ciclo.salida)ciclo.salida.ref=INT_.aire.de;
}
// el filtro roto gasta un segundo por segundo, esté donde esté, y alcanza para llegar. En cero se aguantan unos segundos y se cae
function introAire(dt){
  const A=INT_.aire,n=INT.p.caidas.get(enRed?red.id:players[0].id)||0,u=introVa_m(st.x,st.z);
  if(n>INT.caidas){ // caí y volví al último tramo
    INT.caidas=n;INT.aire=Math.max(INT.aire,A.vuelta*(1-u/INT_TOTAL)+15);INT.ahoga=0;ciclo.aire.ahogo=0;cam.yaw=introYaw(introEn(u).a);flashK=1;
    toast(n>=INT_.ayuda?"OTRA VEZ, SIGUE AL DRON · MANTÉN "+teclaVe("KeyE")+" PARA SALTAR LA HUIDA":"OTRA VEZ, SIGUE AL DRON","#ffb347",true);
    const x=dronVe(u,st,true);if(x)introRadio(x,"#ffcf8a","RUBÉN");
  }
  INT.aire=Math.max(0,INT.aire-dt);
  ciclo.aire.cartucho.seg=INT.aire;if(ciclo.aire.ahogo>0)ciclo.aire.ahogo=Math.max(5,ciclo.aire.ahogo); // aquí nadie se desmaya: vuelve al último tramo
  if(INT.aire>0)INT.ahoga=0;
  else if((INT.ahoga+=dt)>A.gracia){INT.ahoga=-1;if(enRed)misionPide("intro","aire");else introCae(players[0]);}
}
function introHuye(dt){
  const G=introArma(),E=introCuerpo("el",introElenco().lider,2),C=INT_.despierta,av=introAvance(st.x,st.z),D=INT.dichas;
  for(const [k,ev,f] of INT_RADIO)if(av>=k&&!D.has(ev)){
    if(ev!=="corre"&&INT.t<2.5||vozFalta()>0&&vozFalta()<2)break; // si le queda poco, termina lo que está diciendo: también el «Yo te traigo» de la cinemática
    for(const q of INT_RADIO)if(q[0]<=k)D.add(q[1]);
introRadio(f(),"#ffcf8a","RUBÉN");
  }
  introGuia(dt,introVa_m(st.x,st.z));
  // él queda donde lo alcanzaron, debajo de ellas
  if(Math.hypot(C.x-st.x,C.z-st.z)<70){const q=introElias(INT_.cine);E.K.rea=null;E.K.tiende=true;E.K.gesto=null;introSuelta(E.K);conPon(E,scene,q.x,groundYAt(q.x,q.z,0.5),q.z,E.s.face,dt);}else E.K.player.visible=false;
  introCuadrilla(INT_.cine,dt); // los otros cuatro, tirados donde cayeron
  dronVuela(dt,introVa_m(st.x,st.z),st);
  introAire(dt);
  if((INT.late-=dt)<=0){INT.late=lerp(0.9,0.5,av);tone(58,38,0.14,"sine",0.13);}
}

/* ---- la llegada ---- [segundo, qué dice Rubén]. Ya sabe lo que pasó, porque los oyó por la radio de Elisa y los vio con el dron: no pregunta por nadie (Matías, 2026-12-25) */
const INT_LLEGA=[[1.2,()=>"Llegaste. ... No tení que contarme nada. Los escuché por la radio y los vi por el dron."],[8.8,()=>{const n=introElenco().cuatro.map(v=>{const q=INT_RUNNER[v][0];return q[0]+q.slice(1).toLowerCase();});return"Elisa te puso su filtro. Y "+n.slice(0,3).join(", ")+" y "+n[3]+" aguantaron para que alcanzarai a correr.";}],[17.4,()=>"..."],[18.8,()=>"Cierren la compuerta."]],INT_LLEGA_FIN=47;
// y lo que le dice cuando ya tiene el traje puesto (recibe-pm01.js)
const INT_DESPIDE=[()=>"Eran los últimos que me quedaban. "+(recVarios()?"Ahora están ustedes, y Catalina, que anda afuera.":"Ahora estái tú, y Catalina, que anda afuera."),()=>recVarios()?"Yo les dije que era una vuelta corta... Después hablamos de eso. Ahora hay que traerla.":"Yo te dije que era una vuelta corta... Después hablamos de eso. Ahora hay que traerla."];
// lo de los demás, y los golpes, en la misma cuenta. Rubén parte a los INT_LLEGA_RUB s
const INT_LLEGA_RUB=5.2,INT_LLEGA_MAS=[[0.7,()=>recDice("eladio",REC_CUENTA[enRed?Math.min(6,red.jugadores.length):1]+".")],[3.1,()=>recDice("eladio","...¿Y los otros?")],
  [26.6,()=>recPortazo(0.8)],[27.5,()=>recPortazo(1)],[29.1,()=>recPortazo(1.25)],[30.4,()=>recDice("eladio","Nadie hable.")],[34.2,()=>recDice("eladio","... Se fue. No les gusta el fierro.")],
  [37.6,()=>recDice("norma","Al salir dejan la credencial en esa repisa. El que vuelve, la saca. El que no vuelve... la cuelga otro.")],[43.4,()=>{recDice("norma",recVarios()?"Les toca a ustedes. Fueron los que los vieron.":"Le toca a usted, que fue quien los vio.");toast("CUELGA SUS CREDENCIALES EN EL TABLERO","#e8d9b0",true);}]];
function introLlegada(dt){
  const t=INT.lleg;
  if(INT.p.lleg===INT_LL.cuelga&&t<0){INT.lleg=INT.p.cred?INT_LLEGA_FIN:0;RADIO.cola.length=0;RADIO.va=null;radioAbrir(null);} // si siguió una partida a medias, ya lo oyó
  if(INT.lleg>=0&&INT.lleg<INT_LLEGA_FIN&&!paused){
    const a=INT.lleg,b=INT.lleg+=dt;for(const [s,f] of INT_LLEGA)if(a<s+INT_LLEGA_RUB&&b>=s+INT_LLEGA_RUB)introRadio(f(),"#ffcf8a","RUBÉN");for(const [s,f] of INT_LLEGA_MAS)if(a<s&&b>=s)f();
  }
  const G=INT.g;if(INT.p.unico||INT.corrio||SEN.p.fase>=SEN_F.cuelga)introTablero().visible=true;else if(G&&G.tablero)G.tablero.visible=false;
  updRecibe(dt);
}

/* ---- un cuadro (lo llama el bucle, después de la cámara) ---- */
function updIntro(dt){
  if(!started||!TUNEL.on)return;
  const p=INT.p,F=INT_F,metro=enMetro(players[0])||escenas.current!=="superficie";
  if(!enRed&&!paused&&introActiva(p))introPaso(p,dt,players);
  if(p.fase!==INT.fase){
    const antes=INT.fase;INT.fase=p.fase;INT.T=0;INT.t=p.fase===F.cine?introHora(0):0;INT.late=0;INT.lento=0;
    if(p.fase===F.huida&&!metro)introCorre();
    else if(p.fase===F.hecha&&antes)introCierra();
  }
  // el que llegó a la sala con la intro andando está en el refugio: no ve la escena
  const cine=introCine()&&!metro,tiende=cine&&INT.t<INT_PARA;CUERPO.tiende=tiende;for(const o of otros.values())o.K.tiende=tiende&&!o.s.pm;
  if(cine){
    if(introEl.hidden)introPantalla(true);
    ciclo.aire.cartucho.seg=INT_.aire.de;
    if(p.fase===F.espera){
      introOjos(0);intDice.textContent="";const ya=introListos();intSalta.textContent=!ya?"CARGANDO":enRed&&$("invita").hidden&&red.id!==introPrimero()?"ESPERANDO A QUE PARTA LA PARTIDA":"";
      if(!enRed){if(ya&&!paused)INT.p.fase=INT_F.cine;}
      else if(ya&&!paused&&red.id===introPrimero()&&(INT.pide-=dt)<=0){INT.pide=1;misionPide("intro","parte");}
    }else{
      const antes=INT.t;if(!red.pausa&&!(paused&&!enRed))INT.T+=dt;
      if(enRed&&INT.corre){const c=Math.abs(INT.corre)>0.6?INT.corre:clamp(INT.corre,-0.3*dt,0.3*dt);INT.T=Math.max(0,INT.T+c);INT.corre-=c;} // el mismo reloj del servidor: el golpe del jefe y la caída, juntos
      INT.t=introHora(INT.T);INT.lento=introRitmo(INT.T);introMira(Math.max(0,INT.t-antes),Math.min(antes,INT.t),dt);
    }
  }else if(p.fase===F.huida&&!metro&&INT.corrio){if(!paused||enRed&&!red.pausa){INT.t+=dt;introHuye(dt);}}
  else if(!introEl.hidden)introPantalla(false);
  if(DRON.on&&(metro||!cine&&p.fase!==F.huida))dronFuera();else if(DRON.on&&paused)dronCalla();
  introFiltros(cine);
  if(!enRed&&!paused&&!red.duelo&&p.lleg)introLlegaPaso(p,dt,players,VECV.v);
  if(metro)introLlegada(dt);else{if(INT.lleg>=0&&INT.lleg<INT_LLEGA_FIN)INT.lleg=INT_LLEGA_FIN;recFuera();} // salió antes de que terminaran de hablar
}
const introPrimero=()=>red.jugadores.reduce((m,j)=>Math.min(m,j.id),Infinity);

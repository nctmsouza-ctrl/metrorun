/* Metrorunners · js/juego/intro-vista.js — «El filtro» en pantalla: la cinemática, el desconocido, sus bengalas y su radio, la llegada y su familia en PM-01
   (reglas en intro.js). Sale sola en una partida nueva del mapa real. ?intro la muestra siempre, aunque se continúe, y no guarda nada; ?intro=no la quita.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const INT={p:nuevaIntro(),fase:0,t:0,tiro:0,late:0,tecla:0,voto:"",pide:0,corrio:false,dichas:new Set(),corte:0,aire:0,beng:0,caidas:0,lleg:-1,g:null,sordo:null,charla:{}};
const INT_NOMBRE="ELÍAS CÁRCAMO";
// "nueva": en el mapa real, sin otra prueba pedida en la dirección · "prueba": con ?intro · "": no va
function introPide(){
  const q=new URLSearchParams(location.search).get("intro");
  if(!TUNEL.on||!escenas?.metroBase?.real||q==="no"||pesPide()||ariPide()||jefePide()||conPide())return"";
  return q===null?"nueva":"prueba";
}
const introVa=continuar=>{const q=introPide();return q==="prueba"||q==="nueva"&&!continuar;};
const introCine=()=>started&&(INT.p.fase===INT_F.espera||INT.p.fase===INT_F.cine);
const introNoGuarda=()=>introActiva(INT.p)||!enRed&&INT.prueba; // a medias no se guarda: si se cierra la página, la partida nueva parte de nuevo

/* ---- pantalla ---- */
const introEl=document.createElement("div");introEl.id="intro";introEl.hidden=true;
introEl.innerHTML='<i class="parpado"></i><i class="parpado abajo"></i><i class="mascara"></i><p class="dice"></p><p class="salta"></p>';
const introCred=document.createElement("div");introCred.id="introCred";introCred.hidden=true;
introCred.innerHTML='<b>METRO · RUNNER</b><svg viewBox="0 0 60 44" aria-hidden="true"><rect width="60" height="44" fill="#b9a888"/><rect y="31" width="60" height="13" fill="#7d7460"/><g fill="#3b332a"><circle cx="18" cy="14" r="5.4"/><path d="M8 44V28q0-7 10-7t10 7v16z"/><circle cx="43" cy="16" r="5"/><path d="M34 44V30q0-7 9-7t9 7v14z"/></g><g fill="#5a4632"><circle cx="31" cy="26" r="4"/><path d="M24 44v-7q0-6 7-6t7 6v7z"/></g><path d="M0 9L60 5" stroke="#fff5" stroke-width=".8"/></svg><span>'+INT_NOMBRE+'</span><small>PM-01 · foto al reverso: «Vuelve temprano»</small>';
$("stage").append(introEl,introCred);
const [intArriba,intAbajo,intMascara,intDice,intSalta]=introEl.children;
// todo sordo, como bajo el agua: un filtro entre el juego y los parlantes. k: 1 sordo, 0 normal
function introSordo(k){
  if(!AC||!AUD_SALE)return;
  try{
    if(k>0&&!INT.sordo){const f=INT.sordo=AC.createBiquadFilter();f.type="lowpass";AUD_MASTER.disconnect();AUD_MASTER.connect(f);f.connect(AUD_SALE);}
    if(!INT.sordo)return;
    if(k>0)INT.sordo.frequency.value=260+9000*Math.pow(1-k,3);
    else{AUD_MASTER.disconnect();INT.sordo.disconnect();AUD_MASTER.connect(AUD_SALE);INT.sordo=null;}
  }catch(e){}
}

/* ---- empezar, red y fin ---- */
function introEmpezar(resume){ // la llama startGame
  introFuera3D();introSordo(0);
  const va=enRed?red.intro:introVa(resume);
  INT.p=nuevaIntro(redAjena()||!resume?null:GS.load()?.intro);
  Object.assign(INT,{fase:0,t:0,tecla:0,voto:"",pide:0,corrio:false,corte:0,caidas:0,lleg:-1,prueba:va&&introPide()==="prueba"});INT.dichas.clear();
  MISR.intro=INT.p;
  if(!va)return;
  introAbre(INT.p);RUBEN_RADIO.inicio=0; // Rubén espera a que termine
  if(!enRed){INT.p.fase=INT_F.cine;const q=introLugar(0);respawnAt(q.x,q.y,q.z,q.giro);cam.fx=q.x;cam.fy=q.y+1.3;cam.fz=q.z;}
}
function introRed(r){
  const p=INT.p;p.fase=r.fase;p.familia=r.familia;INT.pidieron=r.votos;p.caidas=new Map(r.caidas);
  if(r.fase===INT_F.cine&&Math.abs(r.t-INT.t)>1.6)INT.t=r.t;
  if(introActiva(p))RUBEN_RADIO.inicio=0;
}
function introCierra(){ // terminó: se guarda y la campaña sigue como siempre
  introFuera3D();introPantalla(false);introSordo(0);
  RUBEN_RADIO.inicio=3;
  if(!enRed&&escenas.current==="superficie")escenas.go("metro-pm01",{zone:"base",instant:true});
  if(!introNoGuarda()&&!redAjena()){cicloGuardar();GS.save({...(GS.load()||{}),intro:{familia:true}});}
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
  if(INT.p.fase!==INT_F.huida||INT.caidas<INT_.ayuda||INT.voto||paused||trenAbajo(players[0])||!(keys.KeyE||gpPrev[12])){INT.tecla=0;return;}
  if((INT.tecla+=dt)>1.4){introSalta("todo");if(enRed&&red.jugadores.length>1)toast("SE SALTA CUANDO TODOS LO PIDAN","#ffe2a8");}
}
function introSalta(que){INT.voto=que;INT.tecla=0;if(enRed)misionPide("intro","salta",que);else introUsar(INT.p,players[0],"salta",que,players);}

/* ---- lo que se arma la primera vez ---- */
function introInstalar(){ // una vez, al crear las escenas
  if(!TUNEL.on||!escenas.metroBase.real)return;
  const A=escenas.get("metro-pm01").interactables;
  for(const k in INT_.familia){const q=INT_.familia[k];A.push({x:q.x,y:q.y+0.3,z:q.z,r:1.7,height:2.5,propia:true,txt:"HABLAR CON "+k.toUpperCase(),si:()=>INT.p.familia&&INT.lleg<0&&!introActiva(INT.p)||INT.lleg>=INT_LLEGA_FIN,fn:()=>introCharla(k)});}
}
function introArma(){
  if(INT.g)return INT.g;
  const G=INT.g={bengalas:new THREE.Group(),filtro:new THREE.Group()},m=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.7,metalness:0.2});
  const vara=new THREE.CylinderGeometry(0.025,0.025,0.3,8),rojo=m(0x9c2f22);
  INT_BENG.forEach(u=>{const {x,z}=introEn(u);
    const g=new THREE.Group(),v=new THREE.Mesh(vara,rojo),l=glow(0xff6a3a,1.8,1.8,0.95);v.rotation.z=1.2;v.position.y=0.06;l.position.set(0.12,0.16,0);
    g.add(v,l,columnaLuz(0xff6a3a,0.16,9,0.4));g.position.set(x,groundYAt(x,z,0.5),z);G.bengalas.add(g);
  });
  const cil=(r,h,c,y)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,22),m(c));o.rotation.x=Math.PI/2;o.position.z=y;G.filtro.add(o);};
  cil(0.062,0.05,0x2a2d2c,0);cil(0.054,0.02,0xc9a24a,0.032);cil(0.04,0.03,0x15181a,-0.036);
  const cara=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.02,0.006),m(0xd86a8a));cara.position.set(0,0.0,0.046);G.filtro.add(cara); // la calcomanía de su hija
  G.filtro.visible=G.bengalas.visible=false;scene.add(G.bengalas,G.filtro);
  return G;
}
function introFuera3D(){const G=INT.g;if(!G)return;G.bengalas.visible=G.filtro.visible=false;if(G.el)G.el.K.player.visible=false;CUERPO.tiende=false;for(const o of otros.values())o.K.tiende=false;}
function introCuerpo(k,voc,traje){
  const G=introArma();if(!G[k]){const K=iniciarPose(crearCuerpo(voc)),s=Object.assign(nuevoEstado(),{onGround:true});K.animT=k.length*2.7;trajePone(K,traje);G[k]={K,s};}
  return G[k];
}

/* ---- la cinemática ---- [segundo, qué dice el desconocido] */
const INT_CINE=[[3.4,"Eh. Eh, mírame. Respira."],[7,"Tu filtro está muerto. Quédate quieto."],[12.2,"Toma el mío. A mí me queda aire para un rato."],[16.6,"Cuando te suelte, corres. No mires para atrás."],[21,"Y llévate esto a PM-01. Ahí van a saber de quién es."],[25.4,""]];
const _ic=new THREE.Vector3(),_im=new THREE.Vector3();
function introPantalla(v){introEl.hidden=!v;$("stage").classList.toggle("cine",v);if(!v){canvas.style.filter="";introCred.hidden=true;}}
// los párpados. a: 0 cerrados, 1 abiertos
function introOjos(a){const h=(1-a)*52+"%";intArriba.style.height=intAbajo.style.height=h;}
function introMira(dt){
  const t=INT.t,fx=-Math.sin(st.face),fz=-Math.cos(st.face),lx=Math.cos(st.face),lz=-Math.sin(st.face),G=introArma();
  const en=(v,f,l,y)=>v.set(IP.x+fx*f+lx*l,IP.y+y,IP.z+fz*f+lz*l),respira=Math.sin(t*1.7)*0.02;
  const suyo=t<9||t>=15&&t<20,E=introCuerpo("el","atleta",2),parado=t>=20,at=Math.atan2(fz,fx)+Math.PI;
  // él: arrodillado al costado, y al final de pie, de espaldas, mirando lo que viene
  E.K.rea=parado?null:{p:{x:st.x,z:st.z},face:st.face};
  const ex=parado?-2.6:1.05,el=parado?1.1:0.65,pf=parado?introYaw(at):Math.atan2(lx,lz);
  if(parado!==INT.parado){INT.parado=parado;E.s.face=pf;}
  conPon(E,scene,st.x+fx*ex+lx*el,groundYAt(st.x+fx*ex+lx*el,st.z+fz*ex+lz*el,st.y+0.5),st.z+fz*ex+lz*el,pf,dt);
  if(suyo){ // desde mis ojos, tendido
    en(_ic,1.62,-0.08,0.32+respira);en(_im,1.05,0.62,1.02+respira);player.visible=false;
  }else if(!parado){ // de lejos: los dos en el suelo y lo que se acerca atrás
    const k=suave((t-9)/6);en(_ic,4.1-k*0.5,-2.3-k*0.5,0.8+k*0.35);en(_im,-0.6,0.5,1.15+k*0.35);player.visible=true;
  }else{const k=suave((t-20)/6);en(_ic,1.5,-0.3,0.5+k*0.75);en(_im,-6,0.2,2.6+k*0.6);player.visible=false;} // me siento: él de pie entre ellos y yo, y detrás los cinco
  camera.position.copy(_ic);camera.lookAt(_im);if(suyo)camera.rotateZ(0.16+Math.sin(t*0.8)*0.03);
  if(fpArma.g)fpArma.g.visible=false;
  // el filtro: de su mano a mi cara
  const F=G.filtro,k=clamp((t-15.4)/2.6,0,1);F.visible=k>0&&t<18.2;
  if(F.visible){F.position.copy(_ic).addScaledVector(_im.clone().sub(_ic).normalize(),lerp(0.75,0.17,suave(k)));F.position.y-=lerp(0.16,0.07,k);F.quaternion.copy(camera.quaternion);F.rotateZ(1.2*(1-k));}
  intMascara.style.opacity=clamp((t-17.8)/0.5,0,1);
  // abrir los ojos: negro, dos parpadeos y la vista que se aclara
  const ojos=t<1.6?0:t<2.3?0.35*suave((t-1.6)/0.7):t<3?0.35*(1-suave((t-2.3)/0.7)):t<4.2?suave((t-3)/1.2):t>=5.6&&t<6?1-Math.sin((t-5.6)/0.4*Math.PI):t>25.4?1-suave((t-25.4)/0.6):1;
  introOjos(ojos);
  const b=t<14?9*Math.pow(1-clamp((t-1.6)/10,0,1),1.4):0;canvas.style.filter=b>0.3?"blur("+b.toFixed(1)+"px)":"";
  introSordo(t<18?1-0.25*clamp(t/18,0,1):Math.max(0.01,0.75*(1-(t-18)/3)));
  let f="";for(const [s,q] of INT_CINE)if(t>=s)f=q;if(intDice.textContent!==f)intDice.textContent=f;
  introCred.hidden=!(t>21.6&&t<25.4);
  if((INT.late-=dt)<=0){INT.late=t<15?1.05:0.75;tone(58,38,0.16,"sine",0.3);setTimeout(()=>tone(52,34,0.14,"sine",0.2),210);}
  if(t>9&&INT.t-dt<=9)sfx("grunido",{v:0.8});if(t>18&&INT.t-dt<=18){sfx("clava",{v:0.7});_noiseBurst(1.1,900,"bandpass",0.8,0.1,400);}if(t>20.4&&INT.t-dt<=20.4)sfx("ruge",{v:0.6});
  const n=red.jugadores.length,v=INT.pidieron||0;
  const s=INT.voto?enRed&&n>1?"SALTANDO · "+v+" DE "+n:"":t>1?teclaVe("KeyE")+" · SALTAR LA ESCENA    MANTENER "+teclaVe("KeyE")+" · SALTAR TODO":"";if(intSalta.textContent!==s)intSalta.textContent=s;
}

/* ---- la huida ---- [parte de la ruta, evento, qué dice]. Enseña a correr, deslizarse y saltar con las teclas de cada uno */
const INT_RADIO=[
  [0,"corre",()=>"¡Corre! Mantén "+teclaVe("ShiftLeft")+" y no aflojes. Sigue mis bengalas."],
  [0.06,"salta",()=>"¡Las ondas se saltan, "+teclaVe("Space")+"! Y pasa por mis bengalas: te dejé aire en cada una."],
  [0.17,"desliza",()=>"Si grita y viene un rayo alto, "+teclaVe("KeyC")+" y te deslizas por debajo. ¡No te pares!"],
  [0.45,"marcas",()=>"Mira el suelo: donde se pone rojo, pegan. Cambia de lado."],
  [0.66,"corte",()=>"Ya casi. ¿Ves la luz celeste? Ahí abajo hay gente. Diles que yo..."],
  [0.85,"ruben",()=>"Acá Rubén, de PM-01. Alguien viene corriendo. La escotilla está abierta: "+teclaVe("KeyE")+" y adentro."]];
const introAvance=(x,z)=>introVa_m(x,z)/INT_TOTAL;
function introRadio(txt,col,quien){RADIO.cola.length=0;RADIO.va=null;radio(txt,txt,col,quien);} // corta lo que se esté diciendo: aquí no hay tiempo
function introCorre(){
  introPantalla(false);introSordo(0);CUERPO.tiende=false;
  INT.corrio=true;const G=introArma();G.bengalas.visible=true;G.filtro.visible=false;
  cam.yaw=INT_.despierta.giro;cam.pitch=0.22;
  Object.assign(INT,{aire:INT_.aire.de,beng:0,caidas:0,ahoga:0,x:st.x,z:st.z});ciclo.aire.cartucho.seg=INT.aire;if(ciclo.salida)ciclo.salida.ref=INT_.aire.tope;
}
// el filtro roto gasta un segundo por segundo, esté donde esté; cada bengala nueva da un poco más. En cero se aguantan unos segundos y se cae
function introAire(dt){
  const A=INT_.aire,n=INT.p.caidas.get(enRed?red.id:players[0].id)||0,u=introVa_m(st.x,st.z);
  if(n>INT.caidas){ // caí y volví a la última bengala
    INT.caidas=n;INT.aire=A.vuelta;INT.ahoga=0;ciclo.aire.ahogo=0;cam.yaw=introYaw(introEn(u).a);flashK=1;
    toast(n>=INT_.ayuda?"OTRA VEZ DESDE LA BENGALA · MANTÉN "+teclaVe("KeyE")+" PARA SALTAR LA HUIDA":"OTRA VEZ DESDE LA ÚLTIMA BENGALA","#ffb347",true);
  }
  INT.aire=Math.max(0,INT.aire-dt);
  while(INT.beng<INT_BENG.length&&u>INT_BENG[INT.beng]-3){INT.beng++;INT.aire=Math.min(A.tope,INT.aire+A.da);sfx("interact");popup("+ AIRE",st.x,st.y+2,st.z,"#7ae8ff");}
  ciclo.aire.cartucho.seg=INT.aire;if(ciclo.aire.ahogo>0)ciclo.aire.ahogo=Math.max(5,ciclo.aire.ahogo); // aquí nadie se desmaya: vuelve a la bengala
  if(INT.aire>0)INT.ahoga=0;
  else if((INT.ahoga+=dt)>A.gracia){INT.ahoga=-1;if(enRed)misionPide("intro","aire");else introCae(players[0]);}
}
function introHuye(dt){
  const G=introArma(),E=introCuerpo("el","atleta",2),C=INT_.despierta,av=introAvance(st.x,st.z),D=INT.dichas;
  for(const [k,ev,f] of INT_RADIO)if(av>=k&&!D.has(ev)){
    if(ev!=="corre"&&INT.t<2.5)break;
    for(const q of INT_RADIO)if(q[0]<=k)D.add(q[1]);
    introRadio(f(),ev==="ruben"?"#ffcf8a":ev==="corre"?"#ff5060":"#ffe2a8",ev==="ruben"?"RUBÉN":"DESCONOCIDO");if(ev==="corte")INT.corte=3.4;
  }
  if(INT.corte>0&&(INT.corte-=dt)<=0){introRadio("· · ·","#8a8f88","SIN SEÑAL");_noiseBurst(1.3,2600,"bandpass",0.5,0.12,700);} // se corta, y no se sabe más
  const sigue=!D.has("corte")||INT.corte>0,d=Math.hypot(C.x-st.x,C.z-st.z);
  // él se queda disparando. Después del corte ya no está donde mirar
  if(sigue||d<45){
    const m=enemies.reduce((a,e)=>!a||Math.hypot(e.x-C.x,e.z-C.z)<Math.hypot(a.x-C.x,a.z-C.z)?e:a,null),a=m?Math.atan2(-(m.x-C.x),-(m.z-C.z)):C.giro+Math.PI;E.K.rea=null;
    const x=C.x+Math.sin(C.giro)*2.5,z=C.z+Math.cos(C.giro)*2.5;E.s.aimT=0.2;conPon(E,scene,x,groundYAt(x,z,0.5),z,a,dt);
  }else E.K.player.visible=false;
  if(sigue&&(INT.tiro-=dt)<=0){INT.tiro=0.35+Math.random()*(av>0.45?1.6:0.8);sfxArma("pistol","tiro",1,0.75*Math.max(0.12,1-d/190));}
  G.bengalas.children.forEach((g,i)=>{const l=g.children[1],k=0.85+0.15*Math.sin(performance.now()/60+i*9);l.scale.set(1.8*k,1.8*k,1);});
  introAire(dt);
  if((INT.late-=dt)<=0){INT.late=lerp(0.9,0.5,av);tone(58,38,0.14,"sine",0.13);}
}

/* ---- la llegada ---- [segundo, quién, qué dice]. Nadie explica nada: ellas preguntan y él no está */
const INT_LLEGA=[[1.2,"MARTA","¡Elías! ... Perdona. Escuché la escotilla y pensé que era él."],[7.2,"EMILIA","Ese filtro es de mi papá. Tiene mi calcomanía."],[12.6,"MARTA","Esa credencial... ¿Dónde te la pasó? ¿Viene más atrás?"],[20.4,"EMILIA","Siempre llega un poco después. Le guardo su plato."],[26.4,"MARTA","Gracias por traerla. Siéntate. Aquí hay aire."]],INT_LLEGA_FIN=32;
const INT_CHARLA={marta:["Si sales, fíjate en los runners que veas. El suyo es un chaleco remendado en el hombro; lo cosí yo.","Rubén dice que deje la radio prendida. La dejo.","No me debes nada. Come algo antes de salir."],emilia:["Dejé prendida la luz de la escotilla. Por si llega de noche.","¿Corre rápido mi papá? Yo corro más rápido.","Le puse otra calcomanía al filtro. Esa es para ti."]};
const introFamDice=(quien,frase)=>radio(frase,frase,quien==="MARTA"?"#ffe2a8":"#ffc0d4",quien);
function introCharla(k){const L=INT_CHARLA[k],n=INT.charla[k]=((INT.charla[k]??-1)+1)%L.length;introFamDice(k.toUpperCase(),L[n]);}
function introFamilia(dt){
  const t=INT.lleg,F=INT_.familia;
  if(INT.corrio&&t<0){INT.lleg=0;RADIO.cola.length=0;RADIO.va=null;radioAbrir(null);}
  if(INT.lleg>=0&&INT.lleg<INT_LLEGA_FIN&&!paused){
    const a=INT.lleg,b=INT.lleg+=dt;for(const [s,q,f] of INT_LLEGA)if(a<s&&b>=s)introFamDice(q,f);
    introCred.hidden=!(b>11&&b<19.4);
  }
  if(!INT.p.familia&&!INT.corrio)return;
  [["marta","medica",1],["emilia","grafitera",1]].forEach(([k,voc,tr])=>{
    const q=F[k],v=introCuerpo(k,voc,tr),cerca=Math.hypot(st.x-q.x,st.z-q.z)<7&&Math.abs(st.y-q.y)<2;
    conPon(v,escenas.metroScene,q.x,q.y,q.z,cerca?Math.atan2(-(st.x-q.x),-(st.z-q.z)):q.giro,dt);if(q.alto)v.K.player.scale.setScalar(q.alto);
  });
}

/* ---- un cuadro (lo llama el bucle, después de la cámara) ---- */
function updIntro(dt){
  if(!started||!TUNEL.on)return;
  const p=INT.p,F=INT_F,metro=trenAbajo(players[0])||escenas.current!=="superficie";
  if(!enRed&&!paused&&introActiva(p))introPaso(p,dt,players);
  if(p.fase!==INT.fase){
    const antes=INT.fase;INT.fase=p.fase;INT.t=0;INT.late=0;
    if(p.fase===F.huida&&!metro)introCorre();
    else if(p.fase===F.hecha&&antes)introCierra();
  }
  // el que llegó a la sala con la intro andando está en el refugio: no ve la escena
  const cine=introCine()&&!metro;CUERPO.tiende=cine;for(const o of otros.values())o.K.tiende=cine&&!o.s.pm;
  if(cine){
    if(introEl.hidden)introPantalla(true);
    ciclo.aire.cartucho.seg=INT_.aire.de;
    if(p.fase===F.espera){
      introOjos(0);intDice.textContent="";intSalta.textContent=$("invita").hidden&&red.id!==introPrimero()?"ESPERANDO A QUE PARTA LA PARTIDA":"";
      if(!paused&&red.id===introPrimero()&&(INT.pide-=dt)<=0){INT.pide=1;misionPide("intro","parte");}
    }else{if(!red.pausa&&!(paused&&!enRed))INT.t+=dt;introMira(dt);}
  }else if(p.fase===F.huida&&!metro&&INT.corrio){if(!paused||enRed&&!red.pausa){INT.t+=dt;introHuye(dt);}}
  else if(!introEl.hidden)introPantalla(false);
  if(metro)introFamilia(dt);else if(INT.lleg>=0&&INT.lleg<INT_LLEGA_FIN){INT.lleg=INT_LLEGA_FIN;introCred.hidden=true;} // salió antes de que terminaran de hablar
}
const introPrimero=()=>red.jugadores.reduce((m,j)=>Math.min(m,j.id),Infinity);

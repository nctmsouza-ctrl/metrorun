/* Metrorunners · js/juego/inicio-escena.js — lo que se ve detrás del menú: el andén de PM-01, el de verdad, dibujado con el mismo motor de la partida
   (rebote de luz, bruma, sombra de contacto). Llega el último tren de la Línea 5 y sus focos dejan a contraluz a la cuadrilla: las seis vocaciones y el perro.
   Al elegir personaje la cámara se acerca y queda solo el elegido, que da un paso al frente y gira (se puede arrastrar sobre #vista).
   No entra a la estación ni toca la partida: en cada cuadro pide prestadas la cámara, la linterna y las luces del jugador, dibuja y las devuelve (presta).
   Números en CONFIG.pantalla.inicio. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const vistaPrevia={
  viva:false,cubre:false,monta:false,lista:false,compila:false,fase:"portada",elegida:null,arrastre:null,quieto:0,t:0,salto:0,grupo:null,K:null,s:null,
  luego:null,cuerpos:{},mouse:{x:0,y:0},lado:0,acerca:0,
  // lugar de cada vocación en el andén: x, z y cuánto se gira (0 = de frente a la cámara, que mira hacia -z)
  LUGAR:{ingeniero:[2.2,-60,0.26],medica:[2.95,-58.3,0.18],grafitera:[3.7,-61.4,0.1],atleta:[4.3,-59.8,0],cantante:[5.3,-60.7,-0.14],veterinario:[5.6,-57.8,-0.2]},
  APARTE:{vecina:[4.6,-58.6,0],trabajador:[4.6,-58.6,0]}, // quien eres antes de la vocación: no está en la cuadrilla, solo aparece al elegirlo
  PASO:1.15, // metros que avanza la vocación elegida

  abrir(){
    if(this.viva)return;
    const c=$("vista");if(PRUEBA||SIN_DIBUJO){c.hidden=true;return;} // en la escena de prueba el menú va sin su escena 3D
    this.viva=this.cubre=true;this.monta=true; // la estación existe recién al terminar la carga (bucle.js): se monta en el primer cuadro
  },
  montar(){
    this.monta=this.lista=false;this.t=0;if(!this.grupo)this.armar();
    escenas.metroScene.add(this.grupo);if(this.elegida)this.elegir(this.elegida);
    this.faltan=[];const T=[...Object.keys(this.LUGAR),...Object.keys(this.APARTE)];let n=T.length; // cada cuerpo se crea cuando otro hilo ya abrió su malla, y de a uno por cuadro
    for(const id of T)(PGLB.geo[id]?Promise.resolve():glbAdelanta("p_"+id)).then(()=>{this.faltan.push(id);n--;});
    this.vienen=()=>n>0;
    (async()=>{while(n>0)await espera_(200);for(const id in ARMAS)if(hasModel("a_"+id)&&!ARMAS3D.lista(id)){await glbAdelanta("a_"+id);await espera_(120);if(!started)ARMAS3D.abre(id);}})().catch(e=>console.warn("armas: "+e.message)); // las armas de todos, también de a una: abrirlas cuando alguien las sacaba en plena calle eran 0,2 s. Si ya se está jugando, solo la parte que va en otro hilo
  },
  // la estación se compila sin congelar la página, ya con todos los cuerpos adentro: mientras, el menú responde sobre negro
  compilar(){
    this.compila=true;const S=escenas.metroScene,enRts=f=>{let r;this.presta(()=>{const rt=renderer.getRenderTarget();renderer.setRenderTarget(rtS);r=f();renderer.setRenderTarget(rt);});return r;};
    Promise.all([compilaTramos(S,enRts),...enRts(postProgramas)]).catch(e=>console.warn("escena de inicio: "+e.message)).then(()=>{this.lista=true;});
  },
  // el mundo de atrás ya se dibujó 8 veces y terminó de armar lo cercano: hasta empezar a jugar no hace falta tocarlo
  mundoDescansa(){return this.cubre&&this.salto>=64&&!PUERTA.falta&&!AQQ.length&&!AQCUR;},
  cerrar(){this.modo("portada");},
  apagar(){
    this.viva=this.cubre=false;$("vista").classList.remove("lista");
    if(this.grupo){this.grupo.removeFromParent();REBO.esc=null;duermeMenu(Object.keys(this.cuerpos));} // la luz que rebota vuelve a leer el lugar donde se juegue
  },
  // f corre cuando el elegido ya se ve vestido: lo pesado que viene después (los jefes de la intro, 28 MB) no le quita internet a su personaje. Al que entra antes se lo pide introListos
  alVer(f){if(this.viva)this.luego=f;else f();},
  modo(f){this.fase=f;$("start").dataset.fase=f;},
  // cuerpo de una vocación (o rama): se crea la primera vez que se pide
  cuerpo(id){
    if(id==="artista")id="grafitera";
    if(!this.LUGAR[id]&&!this.APARTE[id])id="veterinario";
    let C=this.cuerpos[id];
    if(C||!this.grupo)return C||null;
    const L=this.LUGAR[id]||this.APARTE[id],K=iniciarPose(crearCuerpo(id)),s=nuevoEstado();
    Object.assign(s,{onGround:true,x:L[0],y:INI_Y,z:L[1],face:Math.PI+L[2],pface:Math.PI+L[2]});
    if(this.APARTE[id]){K.libre=true;trajePone(K,1);} // quien todavía no elige vocación no lleva arma; su ropa se baja al tiro, para que no aparezca tarde
    K.animT=L[0]*3.7+5; // cada uno respira a su tiempo
    const sombra=new THREE.Mesh(this.sombraG,this.sombraM);sombra.renderOrder=2;
    this.grupo.add(K.player,sombra);
    return this.cuerpos[id]={K,s,L,id,sombra};
  },
  elegir(id){
    const C=this.cuerpo(id);
    if(!C)this.elegida=id; // todavía no hay andén: lo toma montar()
    if(C){this.K=C.K;this.s=C.s;this.elegida=C.id;trajePone(C.K,trajeMio());}
    return C;
  },

  armar(){
    const G=this.grupo=new THREE.Group();G.name="inicio";
    this.tren=conTrenArma();G.add(this.tren.g);
    // sombra larga que cada uno tira hacia la cámara, con los focos del tren detrás
    const c=document.createElement("canvas"),x=c.getContext("2d");c.width=64;c.height=256;x.filter="blur(5px)";
    const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,"rgba(0,0,0,.95)");g.addColorStop(0.45,"rgba(0,0,0,.6)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;
    x.fillRect(17,8,11,110);x.fillRect(36,8,11,110);x.fillRect(14,100,36,100);x.beginPath();x.arc(32,216,12,0,7);x.fill();
    this.sombraG=new THREE.PlaneGeometry(0.95,1).rotateX(-Math.PI/2).translate(0,0,0.5); // nace en los pies y se aleja hacia +z
    this.sombraM=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    // el perro del veterinario, sentado a su lado
    const dog=this.perro=new THREE.Group(),dB=new THREE.Group(),h=new THREE.Group(),q=new THREE.Group(),dL=[];
    dog.add(dB);h.position.set(0,6.4*V2,-7.2*V2);q.position.set(0,9*V2,5*V2);q.rotation.x=-0.7;dB.add(h,q);
    for(const [lx,lz] of [[-2,-3.3],[2,-3.3],[-2,3.3],[2,3.3]]){const up=new THREE.Group();up.position.set(lx*V2,6*V2,lz*V2);dB.add(up);const lo=new THREE.Group();lo.position.y=-3*V2;up.add(lo);dL.push({up,lo});}
    dog.position.set(this.LUGAR.veterinario[0]-0.72,INI_Y,this.LUGAR.veterinario[1]+0.4);dog.rotation.y=Math.PI-0.1;G.add(dog);dog.updateMatrixWorld(true);
    PR.vestirPerro(dB,h,q,dL);
    dL.forEach((l,i)=>{if(i<2)l.up.rotation.x=-0.3;else{l.up.rotation.x=1.15;l.lo.rotation.x=-1.8;}});
    dB.position.y=-0.07;dB.rotation.x=0.38;h.rotation.x=-0.23;
    this.perroP={dB,h,c:q};
    addEventListener("pointermove",ev=>{this.mouse.x=ev.clientX/innerWidth*2-1;this.mouse.y=ev.clientY/innerHeight*2-1;});
  },

  // cámara, linterna, luces del jugador y foco de cine son de la partida: se usan para este dibujo y quedan como estaban
  presta(f){
    const C=camera,L=LINT.luz,pos=C.position.clone(),giro=C.quaternion.clone(),fov=C.fov,fx={...CINE_FX},padre=pluces.parent,en=pluces.position.clone(),rot=pluces.rotation.clone();
    const luz=[L,pglow,pfill].map(l=>[l,l.position.clone(),l.color.clone(),l.intensity,l.distance,l.angle]),dir=LINT.dir.clone();
    escenas.metroScene.add(pluces);pluces.position.set(0,0,0);pluces.rotation.set(0,0,0);REBO.forzar=true;
    try{escenas.mirar("metro-pm01",f);}
    finally{
      REBO.forzar=false;if(padre)padre.add(pluces);pluces.position.copy(en);pluces.rotation.copy(rot);LINT.dir.copy(dir);
      for(const [l,p,c,i,d,a] of luz){l.position.copy(p);l.color.copy(c);l.intensity=i;l.distance=d;if(a)l.angle=a;}
      Object.assign(CINE_FX,fx);C.clearViewOffset();C.position.copy(pos);C.quaternion.copy(giro);C.fov=fov;C.updateProjectionMatrix();C.updateMatrixWorld();
    }
  },

  cuadro(dt){
    if(!this.viva)return;
    if(this.monta)this.montar();
    const I=CONFIG.pantalla.inicio,calmo=matchMedia("(prefers-reduced-motion:reduce)").matches,elige=this.fase==="elige",k=x=>1-Math.exp(-x*dt),t=this.t+=this.lista?dt:0;
    if(this.faltan.length)this.cuerpo(this.faltan.shift());else if(!this.compila&&!this.vienen())this.compilar();
    if(!this.cuerpos.ingeniero)return; // todavía no hay a quién mirar
    // personajes: el elegido avanza un paso y gira; los demás vuelven a su lugar y, ya de cerca, ni se ven ni gastan
    const E=elige&&this.cuerpos[this.elegida]||null;
    this.acerca+=((E?1:0)-this.acerca)*k(E?3.2:2.6);
    const cerca=!!E&&this.acerca>0.5,tz=calmo?I.tren.z:lerp(I.tren.desde,I.tren.z,1-(1-clamp((t-0.6)/I.tren.dura,0,1))**3),frente=tz+CN_.tren.coche/2;
    for(const id in this.cuerpos){
      const C=this.cuerpos[id],s=C.s,L=C.L,sel=C===E,meta=L[1]+(sel?this.PASO:0),dz=meta-s.z,v=1.9,pz=s.z;
      s.z=Math.abs(dz)<v*dt?meta:s.z+Math.sign(dz)*v*dt;s.vx=0;s.vz=(s.z-pz)/Math.max(dt,0.001);
      if(sel){if(s.z===meta&&this.arrastre===null&&!calmo&&(this.quieto-=dt)<=0)s.face+=dt*0.5;}
      else{let d=Math.PI+L[2]-s.face;d-=Math.round(d/6.2832)*6.2832;s.face+=d*k(5);}
      C.sombra.visible=C.K.player.visible=sel||!cerca&&!this.APARTE[id];
      if(!C.K.player.visible)continue;
      animarCuerpo(s,C.K,dt,{ix:0,iz:0},s,false);
      const dx=s.x-INI_X,dl=Math.max(1,s.z-frente);C.sombra.position.set(s.x,INI_Y+0.015,s.z-0.08);C.sombra.rotation.y=Math.atan2(dx,dl);C.sombra.scale.set(1,1,Math.min(4.2,1.6+dl*0.22));
    }
    // perro: sentado, mueve la cola y mira; acompaña al veterinario cuando lo eligen
    if(this.perro.visible=!elige||this.elegida==="veterinario"){const P=this.perroP,V=this.cuerpos.veterinario,L=this.LUGAR.veterinario;
      this.perro.position.z+=(L[1]+0.4+(V?V.s.z-L[1]:0)-this.perro.position.z)*k(3);
      P.c.rotation.y=Math.sin(t*7)*0.5;P.h.rotation.y=0.35*Math.sin(t*0.6);P.dB.position.y=-0.07+Math.sin(t*2.2)*0.004;}
    // el tren: entra frenando, con una falla en las luces de vez en cuando
    const falla=!calmo&&Math.sin(t*37)*Math.sin(t*0.83)>0.93?0.35:1;
    this.tren.g.position.set(INI_X,TREN_AN.y,tz);conTrenLuz(this.tren,1.25*falla,2.4*falla,0);
    // cámara: la portada mira a todos desde el borde del andén; al elegir va a la altura del pecho del elegido
    const a=this.acerca,mx=calmo?0:this.mouse.x,my=calmo?0:this.mouse.y,P=I.portada,Q=I.elige,d=calmo?0:Math.sin(t*0.11)*0.22,o=(E||this.cuerpos[this.elegida]||this.cuerpos.ingeniero).s;
    _viA.set(P.desde[0]+d+mx*0.22,P.desde[1]-my*0.07,P.desde[2]).lerp(_viC.set(o.x+Q.desde[0]+mx*0.12,INI_Y+Q.desde[1]-my*0.05,o.z+Q.desde[2]),a);
    _viB.set(P.mira[0]+d*0.4,P.mira[1],P.mira[2]).lerp(_viC.set(o.x,INI_Y+Q.mira,o.z),a);
    if(!this.lista)return;
    this.presta(()=>{
      const C=camera,w=1600,h=w/C.aspect,L=LINT.luz;
      C.position.copy(_viA);C.fov=lerp(P.fov,Q.fov,a);C.setViewOffset(w,h,-lerp(P.lado,Q.lado,a)*w,0,w,h);C.lookAt(_viB);C.updateMatrixWorld();
      // la linterna hace de foco del tren (solo se ve en la bruma) y las dos luces del jugador, de contraluz y de relleno frío desde la cámara
      L.position.set(INI_X-0.4,TREN_AN.y+1.25,frente+0.5);LINT.dir.set(-0.1,0.05,1).normalize();L.color.setHex(I.luz.tren);L.intensity=I.luz.haz*falla;L.distance=40;L.angle=0.5;
      L.target.position.copy(L.position).addScaledVector(LINT.dir,10);L.target.updateMatrixWorld();
      const pon=(l,R,x,y,z,f)=>{l.color.setHex(R.color);l.intensity=lerp(R.portada,R.elige,a)*f;l.distance=R.largo;l.position.set(x,y,z);};
      pon(pfill,I.luz.contra,lerp(INI_X-0.9,o.x+1.7,a),INI_Y+lerp(1.5,2,a),lerp(Math.min(frente+1.6,-62.6),o.z-1.7,a),falla);
      pon(pglow,I.luz.frente,lerp(P.desde[0]+0.6,o.x-1.2,a),INI_Y+lerp(1.9,1.6,a),lerp(P.desde[2]+4,o.z+2.4,a),1); // a la altura de las caras: roza el piso en vez de quemarlo
      CINE_FX.on=I.cine;CINE_FX.abre=lerp(P.abre,Q.abre,a);CINE_FX.foco=_viA.distanceTo(_viC.set(o.x,INI_Y+1.2,a>0.02?o.z:-59));
      renderPost(dt);
    });
    $("vista").classList.add("lista");
    if(this.luego&&this.K&&this.K.traje===this.K.trajeQ){const f=this.luego;this.luego=null;f();}
  }
};
const INI_X=TREN_AN.x,INI_Y=CN_.anden.y; // eje de la vía por donde llega el tren y piso del andén
const _viA=new THREE.Vector3(),_viB=new THREE.Vector3(),_viC=new THREE.Vector3();

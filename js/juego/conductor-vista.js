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

/* ---- el tren ---- */
// dos coches de la Línea 5 con el frente hacia +z y el origen en el centro del primero. Cada material es una sola malla de cajas.
// luz: ventanas y letrero · faro: focos · baliza: la ámbar del techo
function conTrenArma(){
  const T=CN_.tren,A=T.ancho/2,L=T.coche,g=new THREE.Group(),m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e4=new THREE.Euler(),P=new Map();
  const pon=(m,x,y,z,w,h,d,rx=0)=>{if(!P.has(m))P.set(m,[]);P.get(m).push([x,y,z,w,h,d,rx]);};
  const mate=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:0.75,metalness:0.05,...o}),luz=c=>mate(0x20221f,{emissive:c,emissiveIntensity:0});
  // mugre: chorreras que bajan del techo y hollín abajo
  const C=document.createElement("canvas"),k=C.getContext("2d"),R=aRand(515);C.width=C.height=256;k.fillStyle="#fff";k.fillRect(0,0,256,256);
  for(let i=0;i<90;i++){const x=R()*256,h=30+R()*200,q=k.createLinearGradient(0,0,0,h);q.addColorStop(0,"rgba(70,52,36,"+(0.1+R()*0.25)+")");q.addColorStop(1,"rgba(70,52,36,0)");k.fillStyle=q;k.fillRect(x,0,1+R()*5,h);}
  const q=k.createLinearGradient(0,150,0,256);q.addColorStop(0,"rgba(40,36,32,0)");q.addColorStop(1,"rgba(40,36,32,.6)");k.fillStyle=q;k.fillRect(0,150,256,106);
  const mugre=new THREE.CanvasTexture(C);
  const blanco=mate(0xd6d8d2,{map:mugre}),azul=mate(0x1f5fa8,{map:mugre}),gris=mate(0x8d9396,{map:mugre,metalness:0.3,roughness:0.5}),negro=mate(0x16181b),rojo=mate(0x7a1512),vidrio=mate(0x0c1216,{roughness:0.15,metalness:0.4}),F={luz:luz(0xffdca0),faro:luz(0xfff0c8),baliza:luz(0xff9a20)};
  F.baliza.fog=false;
  for(let i=0;i<T.coches;i++){
    const z=-i*(L+0.7);
    pon(negro,0,0.68,z,T.ancho-0.2,0.35,L-0.1);pon(blanco,0,1.25,z,T.ancho,0.8,L);pon(vidrio,0,2.2,z,T.ancho-0.08,1.1,L-0.06);pon(blanco,0,2.95,z,T.ancho,0.4,L);pon(gris,0,3.27,z,T.ancho-0.25,0.26,L-0.1);
    for(const b of [-5.6,5.6]){pon(negro,0,0.42,z+b,2,0.36,2.9);for(const s of [-0.78,0.78])for(const r of [-0.95,0.95])pon(gris,s,0.4,z+b+r,0.14,0.5,0.5);pon(gris,0,3.48,z+b*0.6,1.5,0.18,2.6);} // bogies, ruedas y equipos del techo
    for(const s of [-1,1]){
      const x=s*A;pon(azul,x,1.42,z,0.05,0.34,L-0.04);
      for(let n=0;n<4;n++){ // puertas dobles, y entre ellas ventanas con su marco
        const c=z-L/2+2.4+n*4.07;
        for(const h of [-0.39,0.39]){pon(gris,x,1.82,c+h,0.09,1.95,0.75);pon(vidrio,x+s*0.03,2.15,c+h,0.06,0.95,0.48);}
        pon(negro,x+s*0.03,1.82,c,0.05,1.95,0.03);pon(F.luz,x,2.88,c,0.07,0.07,0.5);
        for(const h of [-0.86,0.86])pon(blanco,x,2.2,c+h,0.03,1.12,0.16);
        if(n<3)pon(F.luz,x-s*0.01,2.2,c+2.035,0.04,0.86,1.9);
      }
    }
    if(i)pon(negro,0,1.75,z+L/2+0.35,1.5,2.1,0.72);
  }
  // el frente: parabrisas inclinado, letrero, focos, luces rojas, enganche
  const f=L/2;
  pon(blanco,0,1.18,f+0.12,T.ancho-0.1,0.9,0.3);pon(azul,0,1.52,f+0.2,T.ancho-0.12,0.26,0.2);pon(vidrio,0,2.2,f+0.1,T.ancho-0.4,1.05,0.12,-0.12);pon(blanco,0,2.98,f+0.04,T.ancho-0.06,0.5,0.16);
  for(const s of [-1,1]){pon(blanco,s*(A-0.1),2.2,f+0.08,0.2,1.15,0.2);pon(negro,s*0.86,1.12,f+0.27,0.56,0.32,0.06);pon(F.faro,s*0.95,1.12,f+0.31,0.26,0.2,0.05);pon(rojo,s*0.68,1.12,f+0.31,0.14,0.14,0.04);pon(negro,s*0.4,1.95,f+0.2,0.03,0.6,0.03);}
  pon(negro,0,2.2,f+0.17,0.06,1.05,0.06,-0.12);pon(negro,0,0.62,f+0.4,0.3,0.24,0.7);pon(negro,0,0.38,f+0.16,2.1,0.4,0.1);
  pon(negro,A-0.25,3.5,f-0.3,0.26,0.12,0.26);pon(F.baliza,A-0.25,3.66,f-0.3,0.2,0.2,0.2);
  const geo=new THREE.BoxGeometry(1,1,1);
  for(const [m,L_] of P){const o=new THREE.InstancedMesh(geo,m,L_.length);L_.forEach(([x,y,z,w,h,d,rx],i)=>o.setMatrixAt(i,m4.compose(new THREE.Vector3(x,y,z),q4.setFromEuler(e4.set(rx,0,0)),new THREE.Vector3(w,h,d))));o.computeBoundingSphere();o.castShadow=o.receiveShadow=true;g.add(o);}
  // letrero de destino
  const D=document.createElement("canvas"),t=D.getContext("2d");D.width=512;D.height=64;t.fillStyle="#0c0d0e";t.fillRect(0,0,512,64);t.fillStyle="#ffb040";t.font="bold 44px monospace";t.textAlign="center";t.textBaseline="middle";t.fillText("PLAZA DE MAIPÚ",256,34);
  const tx=new THREE.CanvasTexture(D),l=new THREE.Mesh(new THREE.PlaneGeometry(1.7,0.21),new THREE.MeshBasicMaterial({map:tx}));l.position.set(0,2.98,f+0.13);g.add(l);
  return{g,...F,letrero:l.material};
}
// n: cuánta corriente tiene, de 0 a 1 · b: baliza
function conTrenLuz(v,n,faro,b){v.luz.emissiveIntensity=n;v.faro.emissiveIntensity=faro;v.baliza.emissiveIntensity=b;v.letrero.color.setScalar(clamp(faro,0.12,1));}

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
  const M=escenas.metroScene,A=escenas.get("metro-pm01").interactables,G=CON.g={derr:[]},D=CN_.derrumbe,p=()=>CON.p,yo=()=>players[0];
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
  uso(USE,"zapata",undefined,"",()=>"LLEVAR LA ZAPATA"+(p().trato==="cambio"||p().pieza?" COLECTORA":" · SE QUEDAN SIN LUZ"));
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
  // el tren varado, con batería para una baliza y la luz de la cabina; y el mismo tren, para cuando llega al andén
  const T=CN_.tren,V=G.varado=conTrenArma();V.g.position.set(conX(T.lado),0,conZ(T.d+T.coche/2));scene.add(V.g);
  G.anden=conTrenArma();const g=G.tren=G.anden.g;
  g.visible=false;M.add(g);
}
function conHace(que,id){
  if(enRed){misionPide("conductor",que,id);return;}
  const r=conUsar(CON.p,players[0],que,id,ciclo.alijo);if(r)conSuceso({...r,mio:true});
}
// llegó del servidor
function conRed(r){
  const p=CON.p,{don,quedan,votos,...q}=r;
  Object.assign(p,q);p.votos=new Map(votos.map(([id,k])=>[misMio(id),k]));p.lleva=conMio(q.lleva);CON.quedan=quedan;conCajas(p);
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
    case"abre":sfxEn("clang",conVaron(),60);donDice("Washington Cáceres, conductor de la Línea 5. Me tienen aquí para que les mueva el tren. Disculpen la facha.");donDice("Uno de ustedes, Giuliano, me oyó golpear y dijo que volvía con más gente. ¿Viene atrás?");rubenDice("co_escolta",true);break;
    case"cae":sfxEn("plaf",CON.p.don.st,60);toast("DON WASHINGTON CAYÓ · LEVÁNTALO","#ff8a6a",true);donDice("¡Me dieron! ¡No me dejen aquí!",true);break;
    case"dePie":sfx("recoge");donDice("Ya, ya. He tenido peores lunes.");break;
    case"muere":rubenDice("co_muere",true);break;
    case"llega":sfx("recoge");donDice("Luz, gente y olor a sopa. Ya se me había olvidado.");rubenDice("co_pide",true);break;
    case"campo":rubenDice("co_campo",true);break;
    case"toma":sfx("recoge");if(e.apaga){avzEn("chispa",e.j,0.9);rubenDice("co_quita",true);conductorGuardar();}else if(e.mio)rubenDice("co_zapata",true);if(!e.mio)toast(misNombre(e.j)+" LLEVA LA ZAPATA · CÚBRELO","#ffcf8a");break;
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
  if(M&&(CON.puso-=dt)<=0){CON.puso=0.7;if(M.id!=="don")sfx("clava",{v:0.8});}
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

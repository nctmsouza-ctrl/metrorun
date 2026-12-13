/* Metrorunners · js/juego/avanzadas-vista.js — las avanzadas en pantalla: puntos de uso, piezas del mundo, subida por la fachada, luces que
   vuelven, panel de los tres puestos, radio y guardado. Las reglas están en avanzadas.js.
   Solo corre jugando solo: en red la Torre queda encendida, como siempre (etapa D del plan).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const AVZ={enManos:null,on:false,a:nuevaAvanzada("torre"),C:AVZ_.torre,usos:[],g:null,trepa:null,hueco:null,luz:0,oido:0,zumba:0};
const LUCES_TORRE=LS.filter(l=>Math.abs(l.x-AVZ.C.x)<AVZ.C.ancho/2+1&&Math.abs(l.z-AVZ.C.z)<AVZ.C.fondo/2+6);
torreSinLuz=()=>AVZ.on&&AVZ.a.fase!==2;
// las de los pasillos y dos del vestíbulo tienen batería propia: sin corriente quedan bajas
for(const l of LUCES_TORRE){l.k0=l.k;l.emer=l.y<AVZ.C.techo&&Math.abs(l.z-AVZ.C.z)<0.1||l.y<4.5&&Math.abs(l.x-AVZ.C.x)<1;}
// luz hasta esa altura (m). 9999: toda la torre
function avzLuzHasta(alto){TORRE_U.alto.value=alto;for(const l of LUCES_TORRE){const sin=l.y>alto;l.off=sin&&!l.emer;l.k=sin?1.1:l.k0;}}
// luz propia de lo que hay que encontrar (usan el mismo grupo de luces cercanas que el resto del mapa)
const avzLuz=(col,k)=>{const l={x:0,y:-99,z:0,col,k,in:true,off:true};LS.push(l);return l;};
const AVZ_LUZ={f:Object.fromEntries(AVZ.C.fusibles.map(q=>[q.id,avzLuz(0xff8a6a,0.9)])),b:Object.fromEntries(AVZ.C.baterias.map(q=>[q.id,avzLuz(0xffb050,1.1)])),t:avzLuz(0xffc880,1)};
// sin corriente, los puntos del ascensor dicen otra cosa
for(const u of USE)if(u.txt.startsWith("ASCENSOR")){const t=u.txt,o=t.replace("ASCENSOR","HUECO DEL ASCENSOR").replace("SUBIR","TREPAR");Object.defineProperty(u,"txt",{get:()=>torreSinLuz()?o:t});}

// la llama startGame. Lo levantado se conserva aunque se parta de nuevo, igual que el alijo
// (con ?reiniciaTorre en la dirección, parte apagada otra vez: para volver a jugarla)
function avanzadasEmpezar(){
  avanzadaCalmar(AVZ.a);
  AVZ.on=!enRed;AVZ.prueba=false;AVZ.hueco=null;avzBajarse();avzNegro.hidden=true;minijuegoCerrar();
  const cajas=AVZ.a.accesos.map(c=>c.caja);
  AVZ.a=nuevaAvanzada("torre",AVZ.on&&!/[?&]reiniciaTorre/.test(location.search)?GS.load()?.avanzadas?.torre:null);
  AVZ.a.accesos.forEach((c,i)=>c.caja=cajas[i]);
  avanzadaSegura(AVZ.a);
  if(AVZ.on&&AVZ.a.fase===2&&!AVZ.a.vencido)arieteTrae();
  AVZ.luz=torreSinLuz()?-1:9999;avzLuzHasta(AVZ.luz);
  for(const u of AVZ.usos){const i=USE.indexOf(u);if(i>=0)USE.splice(i,1);}
  if(AVZ.on)USE.push(...AVZ.usos);
  avzMalla().visible=AVZ.on;avzEl.hidden=true;
}
function avanzadasGuardar(){if(AVZ.on&&!AVZ.prueba){saveSession();GS.save({...(GS.load()||{}),avanzadas:{torre:avanzadaGuardada(AVZ.a)}});}}

/* ---- usar ---- */
const AVZ_NO={ya:"YA ESTÁ LISTO",ocupado:"TERMINA LO QUE ESTÁS HACIENDO",manos:"TIENES LAS MANOS OCUPADAS · E LEJOS DE AQUÍ PARA SOLTAR",andando:"LA CORRIENTE YA VIENE · CUIDA LOS ACCESOS",
  vano:"HAY ALGUIEN EN LA ENTRADA"};
function avzUsar(tipo,id){
  const a=AVZ.a,j=players[0],r=avanzadaUsar(a,j,tipo,id);
  if(r===null){
    const w=a.trabajos.get(j.id),q=w.tipo==="acceso"&&AVZ.C.accesos.find(c=>c.id===id);
    minijuegoAbrir(w.juego,{fusible:"EMPALMAR EL FUSIBLE",tablero:"CONECTAR LA BATERÍA",palanca:"ARRANCAR LA TORRE"}[w.tipo]||"ASEGURAR EL ACCESO "+q.nombre,k=>avanzadaTecla(a,j,k),()=>a.trabajos.delete(j.id));
    return;
  }
  if(r==="falta"){const C=AVZ.C,f=C.fusibles.length-avzHechos(a,C.fusibles),b=C.baterias.length-avzHechos(a,C.baterias);
    toast("FALTAN "+[f&&f+(f>1?" FUSIBLES EN LA AZOTEA":" FUSIBLE EN LA AZOTEA"),b&&b+(b>1?" BATERÍAS":" BATERÍA")].filter(Boolean).join(" Y "),"#ffb347",true);}
  else if(typeof r==="string")toast(AVZ_NO[r],"#ffb347",true);
  else if(r)avzContar(r);
}
// E sin nada cerca: suelta la batería (la llama doUse)
function avanzadaSoltar(){
  if(!AVZ.on||!avanzadaSuelta(AVZ.a,players[0]))return false;
  toast("BATERÍA EN EL SUELO","#e8dcc0",true);sfx("clava");return true;
}
const avanzadaKilos=()=>AVZ.on&&AVZ.a.cargas.has(0)?AVZ.C.bateriaPeso:0;
function avzPisosFaltan(){return AVZ.C.baterias.filter(q=>!AVZ.a.hechos[q.id]).map(q=>AVZ.a.escondites[q.id].piso);}
function avzBitacora(){
  const p=avzPisosFaltan();AVZ.a.leida=true;
  radio("BITÁCORA · BATERÍAS EN "+p.map(k=>"PISO "+k).join(" Y "),"Los residentes se fueron en helicóptero y nos dejaron abajo. Las baterías: "+AVZ.C.baterias.filter(q=>!AVZ.a.hechos[q.id]).map(q=>{const e=AVZ.a.escondites[q.id];return "la del piso "+e.piso+" "+e.pista;}).join("; ")+".","#ffe2a0");avanzadasGuardar();
}
function avzBotiquin(){
  const b=enMano(),L=b?darBotin(b,AVZ.C.botiquin.da):[];
  if(!L.length){toast("NO TE CABE · DEJA ALGO EN LA MOCHILA (I)","#ffb347",true);return;}
  AVZ.a.botiquin=true;toast(L.join(" · ").toUpperCase(),"#9dffc9",true);sfx("recoge");avanzadasGuardar();
}
function avzPremio(){
  const P=AVZ.C.premio,b=enMano();if(!b)return;
  const id=darUna(b,P.armas),L=[...darBotin(b,P.da),...darBotin(b,tirarBotin(P.tabla,P.tiradas,simRnd))];
  if(id&&id!=="lleno")L.unshift(ARMAS[id].nombre);
  if(!L.length){toast("NO TE CABE NADA · DEJA ALGO Y VUELVE","#ffb347",true);return;}
  AVZ.a.premio=true;toast(L.join(" · ").toUpperCase(),"#9dffc9",true);sfx("recoge");avanzadasGuardar();
}
{
  const C=AVZ.C,a=()=>AVZ.a,T=C.techo,viva=()=>a().fase<2;
  const uso=(o,fn,si,txt)=>{const u={y:0.17,r:2.4,sinRed:true,propia:true,fn,si,...o};if(typeof txt==="function")Object.defineProperty(u,"txt",{get:txt});else u.txt=txt;AVZ.usos.push(u);return u;};
  const lleva=()=>a().cargas.has(0);
  for(const q of C.fusibles)uso({x:q.x,y:T,z:q.z},()=>avzUsar("fusible",q.id),()=>viva()&&!a().hechos[q.id],"REPONER FUSIBLE");
  for(const q of C.baterias){
    const u=uso({x:0,z:0},()=>avzUsar("bateria",q.id),()=>{const p=viva()&&!lleva()&&avzBateria(a(),q);if(p){u.x=p.x;u.y=p.y;u.z=p.z;}return!!p;},"LEVANTAR BATERÍA · CON LAS DOS MANOS");
  }
  uso(C.tablero,()=>avzUsar("tablero"),()=>viva()||!a().vencido&&!a().jefe,()=>!viva()?"PALANCA · HACER RUIDO Y LLAMARLO":lleva()?"INSTALAR BATERÍA":avzLista(a())?a().arranque>0?"LA CORRIENTE YA VIENE":"PALANCA · DAR LA CORRIENTE":"TABLERO DE LA TORRE");
  uso(C.bitacora,avzBitacora,()=>viva()&&avzPisosFaltan().length>0,"LEER LA BITÁCORA");
  uso(C.botiquin,avzBotiquin,()=>!a().botiquin,"EMERGENCIA · CARTUCHO Y BOTIQUÍN");
  for(const q of C.accesos){
    const c=()=>a().accesos.find(k=>k.q.id===q.id);
    uso({x:q.x,z:q.z,r:q.r},()=>avzUsar("acceso",q.id),()=>viva()&&!lleva()&&c().vida<C.accesoVida*0.95,()=>(c().vida>0?"REFORZAR ACCESO ":"CERRAR ACCESO ")+q.nombre);
  }
  uso({x:C.premio.x,y:T,z:C.premio.z},avzPremio,()=>a().vencido&&!a().premio,"ABRIR · CAJA DE LA AZOTEA");
  uso({x:C.trepa.x,z:C.trepa.z,r:2.2},()=>avzTrepa(1),()=>!lleva()&&!AVZ.trepa,"SUBIR POR LA FACHADA");
  uso({x:C.trepa.x,y:T,z:C.trepa.zTecho,r:2.2},()=>avzTrepa(-1),()=>!AVZ.trepa,"BAJAR POR LA FACHADA");
}

/* ---- sin corriente: de un piso a otro por el hueco del ascensor, con la pantalla a oscuras mientras trepa ---- */
const avzNegro=document.createElement("div");avzNegro.id="hueco";avzNegro.hidden=true;stage.prepend(avzNegro);
torreHueco=k=>{
  if(AVZ.hueco||AVZ.trepa||AVZ.a.trabajos.has(0))return;
  const h=AVZ_.hueco,aca=avzPiso(st.y);
  AVZ.hueco={k,t:0,dur:(k>aca?h.sube:h.baja)*(AVZ.a.cargas.has(0)?h.conCarga:1),listo:false};
  avzNegro.textContent=(k>aca?"TREPAS":"BAJAS")+" POR EL HUECO · "+(k===0?"PLANTA BAJA":k===TW.NF?"AZOTEA":"PISO "+k);avzNegro.hidden=false;sfx("clava");
};
function avzHueco(dt){
  const H=AVZ.hueco,antes=H.t;H.t+=dt;
  st.vx=st.vy=st.vz=0;
  if(Math.floor(antes/0.5)!==Math.floor(H.t/0.5))sfx("step",{v:0.6});
  if(!H.listo&&H.t>=H.dur*0.75){H.listo=true;irPiso(H.k);sfx("land");}
  wS(avzNegro,"opacity",Math.min(1,H.t*5,(H.dur-H.t)*5));
  if(H.t>=H.dur||!avzVivo(players[0])){AVZ.hueco=null;avzNegro.hidden=true;}
  return true;
}

/* ---- subir por fuera: reemplaza a la física mientras dura. W sube, S baja, salto suelta ----
   fase "entra": se acomoda al pie de la escala · "baja": de la azotea a la escala · "escala": manda el jugador · "sale": pasa el borde a la azotea
   h: altura en la escala · st.trepa: fase de la animación (null si no está trepando); siempre de cara a la fachada (+z) */
function avzTrepa(d){
  if(AVZ.trepa||AVZ.hueco||AVZ.a.trabajos.has(0))return;
  AVZ.trepa={fase:d>0?"entra":"baja",u:0,h:d>0?0.17:AVZ.C.techo+1.5,de:{x:st.x,y:st.y,z:st.z,face:st.face}};
  st.trepa=0;st.sliding=st.sigilo=st.camina=false;st.dashT=st.slideT=st.flipT=0;sfx("clava");
}
function avzBajarse(){AVZ.trepa=null;st.trepa=null;}
const avzGiro=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)); // por el lado corto
function avanzadaTrepar(dt,inp){
  if(AVZ.hueco)return avzHueco(dt);
  const T=AVZ.trepa;if(!T)return false;
  if(!avzVivo(players[0])){avzBajarse();return false;} // lo botaron: cae
  const C=AVZ.C,q=C.trepa,t=AVZ_.trepar,tope=C.techo+1.5,azotea=C.techo+0.02,antes=T.h,z=q.z+0.22; // z: pegado a la escala, para que las manos lleguen
  st.vx=st.vy=st.vz=0;st.onGround=false;st.wallTouch=false;st.sprinting=false;
  if(T.fase==="escala"){
    if(inp.jumpPressed){avzBajarse();st.vz=-2.5;st.vy=1.5;sfx("cut");return true;} // se suelta, despegándose de la fachada
    const dir=inp.iz>0.3?1:inp.iz<-0.3?-1:0;
    T.h=clamp(T.h+dir*dt*(dir>0?tope/(t[prog.voc]||t.otros):tope/t.bajar),0.17,tope);
    st.x=q.x;st.y=T.h;st.z=z;st.face=Math.PI;
    st.trepa+=Math.sign(T.h-antes)*Math.min(Math.abs(T.h-antes)/1.6,2.5*dt)*Math.PI*2; // una brazada por lado cada 1,6 m
    if(Math.floor(antes/0.8)!==Math.floor(T.h/0.8))sfx("cut");
    if(dir>0&&T.h>=tope){T.fase="sale";T.u=0;}
    else if(dir<0&&T.h<=0.17){avzBajarse();ponerEn(st,q.x,0.17,z,null);sfx("land");}
    return true;
  }
  T.u=Math.min(1,T.u+dt/(T.fase==="entra"?t.entra:t.borde));
  const a=Math.min(1,T.u*2),b=clamp(T.u*2-1,0,1),de=T.de; // a: primera mitad · b: segunda
  if(T.fase==="sale"){st.x=q.x;st.z=lerp(z,q.zTecho,a);st.y=lerp(tope,azotea,b);st.face=Math.PI;}
  else{
    const baja=T.fase==="baja",g=baja?a:T.u; // desde la azotea: primero sube al borde y recién ahí pasa hacia afuera
    st.x=lerp(de.x,q.x,g);st.y=lerp(de.y,T.h,g);st.z=lerp(de.z,z,baja?b:T.u);st.face=de.face+avzGiro(de.face,Math.PI)*g;
    cam.yaw+=avzGiro(cam.yaw,Math.PI)*Math.min(1,8*dt); // la cámara queda a la espalda
  }
  st.trepa+=dt*5;
  if(T.u>=1){
    if(T.fase==="sale"){avzBajarse();ponerEn(st,q.x,azotea,q.zTecho,null);sfx("land");}
    else T.fase="escala";
  }
  return true;
}

/* ---- piezas del mundo ---- */
function avzMalla(){
  if(AVZ.g)return AVZ.g;
  const C=AVZ.C,T=C.techo,g=AVZ.g=new THREE.Group(),mat=(c,r=0.7,m=0.35)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const fierro=mat(0x4a5054);
  const pieza=(p,w,h,d,m,x,y,z)=>{const r=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);r.position.set(x,y,z);r.castShadow=r.receiveShadow=true;p.add(r);return r;};
  const grupo=(x,y,z)=>{const q=new THREE.Group();q.position.set(x,y,z);g.add(q);return q;};
  const foco=(p,col,y,t=1)=>{const l=glow(col,t,t,0.6);l.position.y=y;p.add(l);return l;};
  // piezas de tools/blender/torre.py; si falta el modelo queda una caja del mismo porte
  const GEO={};
  const modelo=(p,id,caja)=>{
    if(!hasModel("prop_"+id))return pieza(p,...caja,fierro,0,caja[1]/2,0);
    const G=GEO[id]||(GEO[id]=glbGeometry("prop_"+id)),r=new THREE.Mesh(G,matPiel(G,false));r.castShadow=r.receiveShadow=true;p.add(conLOD(r));return r;
  };
  AVZ.p={f:{},b:{},c:{}};
  for(const q of C.fusibles){ // caja de fusibles: luz roja mientras falta
    const p=grupo(q.x,T,q.z);modelo(p,"fusibles",[0.86,1.5,0.26]);
    p.lookAt(C.x,T,C.z);AVZ.p.f[q.id]={no:foco(p,0xff5a3a,1),si:foco(p,0x8fe0a0,1)};
    for(const k of ["no","si"])AVZ.p.f[q.id][k].position.set(0.36,1.62,0.1);
  }
  for(const q of C.baterias){const p=grupo(0,0,0);modelo(p,"bateria",[0.58,0.42,0.32]);const l=foco(p,0xffb050,0.45,1.5);AVZ.p.b[q.id]={p,l};}
  {const mano=()=>{const m=new THREE.Group();modelo(m,"bateria",[0.58,0.42,0.32]).castShadow=false;return{malla:m,asa:[0.35,0.29,0]};};AVZ.enManos={tp:mano(),fp:mano()};}
  {const p=AVZ.p.mesa=grupo(C.tablero.x,0.17,C.tablero.z-1.32);modelo(p,"tablero",[2,2.05,0.4]);
   const l=new THREE.Group();l.position.set(0.5,1.5,0.26);p.add(l);modelo(l,"palanca",[0.2,0.34,0.05]);AVZ.p.palanca=l;AVZ.p.tab=foco(p,0xffb050,2.3);}
  {const p=grupo(C.botiquin.x,1.2,C.botiquin.z-1.42);modelo(p,"botiquin",[0.8,0.62,0.2]);AVZ.p.bot=foco(p,0x8fe0a0,0.85,0.8);}
  {const p=grupo(C.bitacora.x,1.27,C.bitacora.z+1.5);p.rotation.y=Math.PI;modelo(p,"bitacora",[0.42,0.05,0.3]);AVZ.p.bit=foco(p,0xffe2a0,0.2,0.8);} // sobre el mesón
  {// luces de emergencia: unas cajitas ámbar por pasillo, que se apagan al volver la corriente
   const n=7*4,M=AVZ.p.emer=new THREE.InstancedMesh(new THREE.BoxGeometry(0.34,0.12,0.07),new THREE.MeshBasicMaterial({color:0xc98a3c}),n),m4=new THREE.Matrix4();
   for(let i=0;i<n;i++)M.setMatrixAt(i,m4.makeTranslation(C.x+[-16,-6,6,16][i%4],floorY(1+(i>>2))+2.7,C.z-1.55));
   M.frustumCulled=false;g.add(M);}
  for(const q of C.accesos){ // barricada: módulos de puertas, tablas y sacos hacia afuera, del alto que choca
    const p=grupo(q.x,0,q.z),largo=Math.max(q.w,q.d),n=Math.round(largo/1.5),A=C.accesoAlto;
    if(q.d>q.w)p.rotation.y=Math.sign(q.x-C.x)*Math.PI/2;
    for(let i=0;i<n;i++){const m=modelo(p,"barricada",[1.5,A,0.4]);m.position.x=-largo/2+(i+0.5)*largo/n;m.scale.set(largo/n/1.5*(i%2?-1:1),A/1.15,1);}
    p.visible=false;AVZ.p.c[q.id]=p;
  }
  {const p=grupo(C.premio.x,T,C.premio.z);modelo(p,"cajon",[1.3,0.6,0.75]);foco(p,0x8fe0a0,1,1.6);AVZ.p.premio=p;}
  {// escala de mantenimiento por la fachada de atrás
    const z=C.trepa.z+0.45,alto=T+1.3,n=Math.floor(alto/0.4),M=new THREE.InstancedMesh(new THREE.BoxGeometry(0.62,0.05,0.05),fierro,n),m4=new THREE.Matrix4();
    for(const s of [-1,1])pieza(g,0.06,alto,0.08,fierro,C.trepa.x+s*0.33,alto/2,z);
    for(let i=0;i<n;i++)M.setMatrixAt(i,m4.makeTranslation(C.trepa.x,0.3+i*0.4,z));
    M.frustumCulled=false;g.add(M);
    const p=grupo(C.trepa.x,0,z-0.2);foco(p,0xffb050,2.6,1.1);
  }
  scene.add(g);return g;
}
function avzPintar(){
  cargarBulto(CUERPO,AVZ.on&&AVZ.a.cargas.has(0)&&!st.inmovil?AVZ.enManos.tp:null); // la batería va en las manos, no flotando al lado
  const a=AVZ.a,P=AVZ.p,C=AVZ.C,d=Math.hypot(st.x-C.x,st.z-C.z);
  AVZ.g.visible=AVZ.on&&escenas.current==="superficie"&&d<220;
  if(!AVZ.g.visible)return;
  for(const id in P.f){P.f[id].no.visible=!a.hechos[id]&&a.fase<2;P.f[id].si.visible=!P.f[id].no.visible;
    const q=C.fusibles.find(k=>k.id===id),l=AVZ_LUZ.f[id];l.x=q.x;l.y=C.techo+1.7;l.z=q.z+(q.z<C.z?0.7:-0.7);l.off=!P.f[id].no.visible;}
  for(const q of C.baterias){
    const {p,l}=P.b[q.id],s=avzBateria(a,q),puesta=!!a.hechos[q.id],luz=AVZ_LUZ.b[q.id];
    p.visible=puesta||a.fase<2&&!!s;
    l.visible=!!s;if(s)l.material.opacity=0.45+0.25*Math.sin(performance.now()/260);
    luz.off=a.fase===2||!s;if(s){luz.x=s.x;luz.y=s.y+1;luz.z=s.z;}
    if(s)p.position.set(s.x,s.y,s.z);else if(puesta)p.position.set(C.tablero.x+(q.id===C.baterias[0].id?-0.5:0.5),0.45,C.tablero.z-0.98);
  }
  for(const c of a.accesos){const p=P.c[c.q.id];p.visible=c.vida>0;if(p.visible){const k=1-c.vida/C.accesoVida;p.rotation.z=k*0.05*Math.sin(performance.now()/90);p.position.y=-k*0.18;}}
  P.palanca.rotation.x=a.arranque>0||a.fase===2?2.5:0.35;
  P.bit.visible=!a.leida&&a.fase<2;P.emer.visible=a.fase<2;
  Object.assign(AVZ_LUZ.t,{x:C.tablero.x,y:2.4,z:C.tablero.z,off:a.fase===2});
  P.tab.visible=a.fase<2;P.bot.visible=!a.botiquin;P.premio.visible=a.vencido&&!a.premio;
}

/* ---- panel de los tres puestos ---- */
const avzEl=document.createElement("div");avzEl.id="avanzada";avzEl.hidden=true;
avzEl.innerHTML='<h3></h3><p data-k="arriba"><b>ARRIBA</b><span></span></p><p data-k="adentro"><b>ADENTRO</b><span></span></p><p data-k="afuera"><b>AFUERA</b><span></span></p><div><i></i></div><small></small>';
stage.append(avzEl);
const avzTit=avzEl.querySelector("h3"),avzBar=avzEl.querySelector("i"),avzNota=avzEl.querySelector("small"),
  avzFila=Object.fromEntries(["arriba","adentro","afuera"].map(k=>[k,avzEl.querySelector(`[data-k=${k}] span`)]));
// zumbido de la batería más cercana del mismo piso: 0 (nada) a 1 (al lado)
function avzZumbido(){
  if(!AVZ.on||AVZ.a.fase===2||AVZ.a.cargas.has(0))return 0;
  let m=0;
  for(const q of AVZ.C.baterias){const p=avzBateria(AVZ.a,q);if(p&&Math.abs(p.y-st.y)<3)m=Math.max(m,1-Math.hypot(p.x-st.x,p.z-st.z)/AVZ.C.zumbido);}
  return m;
}
function avzPanel(){
  const a=AVZ.a,C=AVZ.C,ver=AVZ.on&&a.fase<2&&escenas.current==="superficie"&&Math.hypot(st.x-C.x,st.z-C.z)<(a.fase?C.radio:48);
  if(avzEl.hidden===ver)avzEl.hidden=!ver;
  if(!ver)return;
  const f=avzHechos(a,C.fusibles),b=avzHechos(a,C.baterias),z=AVZ.oido,quieta=a.arranque>0&&avzRotos(a)>C.rotosMax;
  wT(avzTit,C.nombre+(a.arranque>0?" · VUELVE LA CORRIENTE":a.fase?" · DESPIERTA":" · SIN CORRIENTE"));
  wT(avzFila.arriba,f===C.fusibles.length?"LISTO":f+" / "+C.fusibles.length+" FUSIBLES");
  wT(avzFila.adentro,b===C.baterias.length?avzLista(a)?a.arranque>0?"LISTO":"TIRA LA PALANCA":"LISTO":b+" / "+C.baterias.length+(a.leida?" BATERÍAS · PISO "+avzPisosFaltan().join(" Y "):" BATERÍAS · LEE LA BITÁCORA"));
  wT(avzFila.afuera,a.accesos.map(c=>c.q.nombre+" "+(c.vida>0?Math.ceil(c.vida)+"%":"ABIERTO")).join(" · "));
  wS(avzBar,"width",pct(a.arranque/C.arranque*100));
  wT(avzNota,quieta?"SE DETUVO · CIERRA UN ACCESO":a.arranque>0?"AGUANTA "+Math.ceil(C.arranque-a.arranque)+" S":a.cargas.has(0)?"LLEVAS UNA BATERÍA AL TABLERO · E PARA SOLTARLA":z>0.72?"ZUMBIDO MUY FUERTE · ESTÁ AQUÍ":z>0.4?"ZUMBIDO FUERTE":z>0?"ZUMBIDO LEJANO EN ESTE PISO":"");
}
function avanzadasMinimapa(c,X,Z){
  if(!AVZ.on||AVZ.a.fase===2)return;
  const a=AVZ.a,C=AVZ.C,punto=(q,col)=>{c.fillStyle=col;c.fillRect(X(q.x)-2.5,Z(q.z)-2.5,5,5);};
  if(Math.hypot(st.x-C.x,st.z-C.z)>90)return;
  for(const q of C.fusibles)if(!a.hechos[q.id])punto(q,"#ff8a5a");
  for(const id in a.sueltas)if(avzBateria(a,{id}))punto(a.sueltas[id],"#ffb050"); // solo las que ya encontró
  for(const k of a.accesos)punto(k.q,k.vida<=0?"#ff5060":k.avisado?"#ffcf5a":"#8fe0a0");
  punto(C.tablero,"#e8dcc0");punto(C.trepa,"#e8dcc0");
}

/* ---- contar lo que pasó ---- */
function avzContar(L){
  const C=AVZ.C;let guarda=false;
  for(const e of L){
    if(e.t==="despierta"){radio("LA TORRE DESPERTÓ · VIENEN","Los despertaste. Cierra los accesos.","#ffb347");emitNoise(C.x,C.z,45,"world");}
    else if(e.t==="carga"){toast("BATERÍA AL TABLERO DEL VESTÍBULO","#e8dcc0",true);sfx("recoge");}
    else if(e.t==="fusible"){toast("FUSIBLE "+e.n+" DE "+C.fusibles.length,"#9dffc9",true);sfx("interact");guarda=true;}
    else if(e.t==="bateria"){toast("BATERÍA "+e.n+" DE "+C.baterias.length,"#9dffc9",true);sfx("interact");guarda=true;}
    else if(e.t==="lista")radio("TODO CONECTADO · TIRA LA PALANCA DEL VESTÍBULO","Todo conectado. Baja y tira la palanca.","#83ffd7");
    else if(e.t==="cerrado"){toast("ACCESO "+e.q.nombre+" CERRADO","#9dffc9",true);sfx("clava");emitNoise(e.q.x,e.q.z,22,"world");}
    else if(e.t==="falla"){const Q=e.tipo==="fusible"||e.tipo==="tablero";toast(Q?"CHISPAZO · SE OYÓ EN TODA LA TORRE":"FALLÓ · TE OYERON","#ff8a5a",true);sfx(Q?"plaf":"clava");emitNoise(st.x,st.z,C.fallaRuido,"world");}
    else if(e.t==="vano")toast(AVZ_NO.vano,"#ffb347",true);
    else if(e.t==="cede")radio("CEDE EL ACCESO "+e.q.nombre,"Cede el acceso "+e.q.nombre.toLowerCase()+".","#ffb347");
    else if(e.t==="cae"){radio("ENTRARON POR EL "+e.q.nombre,"Entraron por el "+e.q.nombre.toLowerCase()+".","#ff5060");sfx("boom");}
    else if(e.t==="ola"&&AVZ.a.nOla>1)toast("VIENEN MÁS","#ffb347",true);
    else if(e.t==="arranca"){radio("VUELVE LA CORRIENTE · AGUANTA "+C.arranque+" SEGUNDOS","La corriente está volviendo. Aguanta.","#ffb347");arieteTrae();sfx("boom");emitNoise(C.x,C.z,80,"world");}
    else if(e.t==="calma")toast("LA TORRE SE CALMÓ · LO INSTALADO SIGUE AHÍ","#e8dcc0",true);
    else if(e.t==="encendida"){sfx("boom");AVZ.luz=0;guarda=true;}
    else if(e.t==="jefe")radio("ALGO ENORME VIENE POR EL SUR","Volvió la luz. Y algo enorme viene por el sur. No le disparen al escudo.","#ff5060");
    else if(e.t==="retira")toast("SE FUE · LA PALANCA LO LLAMA DE NUEVO","#e8dcc0",true);
    else if(e.t==="vencido"){
      const q=AVZ.a.autores,n=k=>(q[k]&&vocInfo(q[k])?.nombre||"—").toUpperCase();
      radio("TORRE MAIPÚ GANADA · ARRIBA: "+n("arriba")+" · ADENTRO: "+n("adentro")+" · AFUERA: "+n("afuera"),"Cayó. La Torre es de ustedes. Arriba hay una caja.","#83ffd7");
      toastT=6;addXP(C.xp);guarda=true;
    }
  }
  if(guarda)avanzadasGuardar();
}

/* ---- un cuadro (lo llama el bucle) ---- */
function updAvanzadas(dt){
  if(!AVZ.on||!started)return;
  if(!paused&&escenas.current==="superficie"){
    const L=avanzadaPaso(AVZ.a,dt);if(L.length)avzContar(L);
    if(MJ.g&&MJ.dueno==="torre"&&!AVZ.a.trabajos.has(0))minijuegoCerrar();
    AVZ.oido=avzZumbido();
    if(AVZ.oido>0&&(AVZ.zumba-=dt)<=0){AVZ.zumba=0.9;const v=0.012+0.07*AVZ.oido*AVZ.oido;tone(98,94,0.8,"sawtooth",v);tone(196,200,0.6,"triangle",v*0.8);}
  }else if(escenas.current!=="superficie"&&AVZ.a.fase===1)avzContar(avanzadaPaso(AVZ.a,dt,[])); // bajó al refugio
  if(AVZ.a.fase===2&&AVZ.luz<9999){AVZ.luz+=dt*9;if(AVZ.luz>60)AVZ.luz=9999;avzLuzHasta(AVZ.luz);} // las luces suben piso por piso
  avzPintar();avzPanel();
}

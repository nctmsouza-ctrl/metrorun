/* Metrorunners · js/juego/avanzadas-vista.js — las avanzadas en pantalla: puntos de uso, piezas del mundo, subida por la fachada, luces que
   vuelven, panel de los tres puestos, radio y guardado. Las reglas están en avanzadas.js.
   Jugando en red las reglas las corre el servidor (js/core/red-misiones.js) y aquí solo se muestra lo que manda (misiones-red.js).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const AVZ={enManos:null,on:false,a:nuevaAvanzada("torre"),C:AVZ_.torre,usos:[],g:null,llego:false,luz:0,oido:0,zumba:0,
  get trepa(){return st.trF>0?{fase:TREPA_FASE[st.trF],h:st.trH}:null;},get hueco(){return st.huT>0?{k:st.huK}:null;}};
const LUCES_TORRE=LS.filter(l=>l.torre);
torreSinLuz=()=>AVZ.on&&AVZ.a.fase!==2;torreTrancada=()=>AVZ.on&&AVZ.a.asc==="tranca";torreBaja=()=>AVZ.on&&avzAscPiso(AVZ.a)>0;
// las de los pasillos y dos del vestíbulo tienen batería propia: sin corriente quedan bajas
for(const l of LUCES_TORRE){l.k0=l.k;}
// luz hasta esa altura (m). 9999: toda la torre
function avzLuzHasta(alto){TORRE_U.alto.value=alto;for(const l of LUCES_TORRE){const sin=l.y>alto;l.off=sin&&!l.emer;l.k=sin?1.1:l.k0;}}
// luz propia de lo que hay que encontrar (usan el mismo grupo de luces cercanas que el resto del mapa)
const avzLuz=(col,k)=>{const l={x:0,y:-99,z:0,col,k,in:true,off:true};LS.push(l);return l;};
const AVZ_LUZ={f:Object.fromEntries(AVZ.C.fusibles.map(q=>[q.id,avzLuz(0xff8a6a,0.9)])),b:Object.fromEntries(AVZ.C.baterias.map(q=>[q.id,avzLuz(0xffb050,1.1)])),t:avzLuz(0xffc880,1),g:avzLuz(0xe6efe6,1)};
// sin corriente, los puntos del ascensor dicen otra cosa
for(const u of USE)if(u.txt.startsWith("ASCENSOR")){const t=u.txt,o=t.replace("ASCENSOR","HUECO DEL ASCENSOR").replace("SUBIR","TREPAR");Object.defineProperty(u,"txt",{get:()=>torreSinLuz()||torreTrancada()?o:t});}

// la llama startGame. Lo levantado se conserva aunque se parta de nuevo, igual que el alijo
// (con ?reiniciaTorre en la dirección, parte apagada otra vez: para volver a jugarla)
function avanzadasEmpezar(){
  avanzadaCalmar(AVZ.a);
  AVZ.on=true;AVZ.prueba=false;torreSuelta(st);avzNegro.hidden=true;minijuegoCerrar();
  const cajas=AVZ.a.accesos.map(c=>c.cajas),puerta=AVZ.a.ascCaja;
  AVZ.a=nuevaAvanzada("torre",!redAjena()&&!jefePide()&&!/[?&]reiniciaTorre/.test(location.search)?GS.load()?.avanzadas?.[AVZ.C.guarda||"torre"]:null);
  AVZ.a.accesos.forEach((c,i)=>c.cajas=cajas[i]);
  AVZ.a.ascCaja=puerta;avzAscCaja(AVZ.a);avanzadaSegura(AVZ.a);
  if(AVZ.on&&AVZ.a.fase===2&&!AVZ.a.vencido)arieteTrae();
  AVZ.luz=torreSinLuz()?-1:9999;avzLuzHasta(AVZ.luz);LUZV.osc=false;LUZV.prende=0;
  for(const u of AVZ.usos){const i=USE.indexOf(u);if(i>=0)USE.splice(i,1);}
  if(AVZ.on)USE.push(...AVZ.usos);
  avzMalla().visible=AVZ.on;avzEl.hidden=true;
}
function avanzadasGuardar(){if(AVZ.on&&!AVZ.prueba&&!redAjena()){saveSession();const g=GS.load()||{};GS.save({...g,avanzadas:{...g.avanzadas,[AVZ.C.guarda||"torre"]:avanzadaGuardada(AVZ.a)}});}}

/* ---- usar ---- */
const AVZ_NO={ya:"YA ESTÁ LISTO",ocupado:"TERMINA LO QUE ESTÁS HACIENDO",manos:"TIENES LAS MANOS OCUPADAS · E LEJOS DE AQUÍ PARA SOLTAR",andando:"LA CORRIENTE YA VIENE · CUIDA LOS ACCESOS",
  vano:"HAY ALGUIEN DEBAJO DE LA CORTINA",alguien:"UN COMPAÑERO YA ESTÁ EN ESO"};
const avzTitulo=(tipo,id)=>({fusible:"EMPALMAR EL FUSIBLE",tablero:"CONECTAR LA BATERÍA",palanca:"ARRANCAR LA TORRE",ascensor:"TRANCAR EL ASCENSOR"})[tipo]||"BAJAR LA CORTINA · "+AVZ.C.accesos.find(c=>c.id===id).nombre;
function avzUsar(tipo,id){
  if(enRed){misionPide("torre",tipo,id);return;}
  const a=AVZ.a,j=players[0],r=avanzadaUsar(a,j,tipo,id);
  if(r===null){
    const w=a.trabajos.get(j.id);
    minijuegoAbrir(w.juego,avzTitulo(w.tipo,id),k=>avanzadaTecla(a,j,k),()=>a.trabajos.delete(j.id));
  }else if(typeof r==="string")avzNo(r);
  else if(r)avzContar(r);
}
function avzNo(r){
  const a=AVZ.a;
  if(r==="falta"){const C=AVZ.C,f=C.fusibles.length-avzHechos(a,C.fusibles),b=C.baterias.length-avzHechos(a,C.baterias);
    toast("FALTAN "+[f&&f+(f>1?" FUSIBLES EN LA AZOTEA":" FUSIBLE EN LA AZOTEA"),b&&b+(b>1?" BATERÍAS":" BATERÍA")].filter(Boolean).join(" Y "),"#ffb347",true);}
  else toast(AVZ_NO[r],"#ffb347",true);
}
const avzDejo=()=>{toast(st.pm?"LA BATERÍA QUEDÓ ARRIBA, EN LA ENTRADA":"BATERÍA EN EL SUELO","#e8dcc0",true);sfx("clava");};
// E sin nada cerca: suelta la batería (la llama doUse)
function avanzadaSoltar(){
  if(!AVZ.on)return false;
  if(enRed){if(!AVZ.a.cargas.has(0))return false;misionPide("torre","deja");return true;}
  if(!avanzadaSuelta(AVZ.a,players[0]))return false;
  avzDejo();return true;
}
const avanzadaKilos=()=>AVZ.on&&AVZ.a.cargas.has(0)?AVZ.C.bateriaPeso:0;
// dónde están las que faltan, donde estén ahora; la que alguien lleva no se busca
function avzFaltan(){return AVZ.C.baterias.map(q=>avzBateria(AVZ.a,q)).filter(Boolean);}
const avzPisosVe=L=>L.map(p=>avzLugar(AVZ.C,p).replace(/^el |^la /,"").toUpperCase()).join(" Y ").replace(/^(PISO \d) Y PISO /,"$1 Y ");
function avzBitacora(){
  const p=avzFaltan();AVZ.a.leida=true;if(enRed)misionPide("torre","bitacora");
  radio("BITÁCORA · BATERÍAS EN "+avzPisosVe(p),(AVZ.C.bitacoraTexto||"Los residentes se fueron en helicóptero y nos dejaron abajo. Las baterías: ")+p.map(e=>e.pista?"la del piso "+e.piso+" "+e.pista:"la que ya sacaron, en "+avzLugar(AVZ.C,e)).join("; ")+".","#ffe2a0","BITÁCORA");avanzadasGuardar();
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
  const uso=(o,fn,si,txt)=>{const u={y:0.17,r:2.4,propia:true,fn,si,...o};if(typeof txt==="function")Object.defineProperty(u,"txt",{get:txt});else u.txt=txt;AVZ.usos.push(u);return u;};
  const lleva=()=>a().cargas.has(0);
  for(const q of C.fusibles)uso({x:q.x,y:T,z:q.z},()=>avzUsar("fusible",q.id),()=>viva()&&!a().hechos[q.id],"REPONER FUSIBLE");
  for(const q of C.baterias){
    const u=uso({x:0,z:0},()=>avzUsar("bateria",q.id),()=>{const p=viva()&&!lleva()&&avzBateria(a(),q);if(p){u.x=p.x;u.y=p.y;u.z=p.z;}return!!p;},"LEVANTAR BATERÍA · CON LAS DOS MANOS");
  }
  uso(C.tablero,()=>avzUsar("tablero"),()=>viva()||!a().vencido&&!a().jefe,()=>!viva()?"PALANCA · HACER RUIDO Y LLAMARLO":lleva()?"INSTALAR BATERÍA":avzLista(a())?a().arranque>0?"LA CORRIENTE YA VIENE":"PALANCA · DAR LA CORRIENTE":"TABLERO DE LA TORRE");
  uso(C.bitacora,avzBitacora,()=>viva()&&avzFaltan().length>0,"LEER LA BITÁCORA");
  uso(C.botiquin,avzBotiquin,()=>!a().botiquin,"EMERGENCIA · CARTUCHO Y BOTIQUÍN");
  for(const q of C.accesos){
    const c=()=>a().accesos.find(k=>k.q.id===q.id);
    const mal=()=>c().vida<C.accesoVida*0.95,levanta=()=>avzUsar("levanta",q.id); // recién cerrada no se ofrece levantarla: la última letra puede ser la misma tecla
    const u=uso({x:q.x,z:q.z,r:q.r},()=>mal()?avzUsar("acceso",q.id):levanta(),()=>viva()&&!lleva()&&!ctnOcupa()&&(mal()||CTN.t-(CTN.cerro[q.id]??-9)>1.5),()=>(c().vida<=0?"BAJAR LA CORTINA · ":mal()?"TRABARLA DE NUEVO · Q LEVANTARLA · ":"LEVANTAR LA CORTINA · ")+q.nombre);
    Object.defineProperty(u,"alt",{get:()=>c().vida>0&&mal()?levanta:undefined}); // abierta, la Q sigue siendo la habilidad
  }
  uso({x:C.premio.x,y:T,z:C.premio.z},avzPremio,()=>!viva()&&a().vencido&&!a().premio,"ABRIR · CAJA DE LA AZOTEA");
  uso({x:C.trepa.x,z:C.trepa.z,r:2.2},()=>avzTrepa(1),()=>!lleva()&&!st.trF,"SUBIR POR LA FACHADA");
  uso({x:C.trepa.xTecho??C.trepa.x,y:T,z:C.trepa.zTecho,r:1.4},()=>avzTrepa(-1),()=>!st.trF,"BAJAR POR LA FACHADA");
}

/* ---- sin corriente: de un piso a otro por el hueco del ascensor, con la pantalla a oscuras mientras trepa ---- */
const avzNegro=document.createElement("div");avzNegro.id="hueco";avzNegro.hidden=true;stage.prepend(avzNegro);
torreHueco=k=>{
  if(tpCaptura){tpCaptura.hueco=k;return;} // en red lo aplica redPaso
  if(!AVZ.a.trabajos.has(0))huecoEmpezar(st,k,AVZ.a.cargas.has(0));
};
// la pantalla a oscuras mientras trepa y la cámara al llegar (el movimiento: torre-mover.js)
function avzHueco(){
  const va=st.huT>0;
  if(avzNegro.hidden===va){
    avzNegro.hidden=!va;AVZ.llego=false;
    if(va){const k=st.huK;avzNegro.textContent=(k>avzPiso(st.y)?"TREPAS":"BAJAS")+" POR EL HUECO · "+(k===0?"PLANTA BAJA":k===MT.NF?"AZOTEA":"PISO "+k);}
  }
  if(!va)return;
  if(!AVZ.llego&&st.huT>=st.huD*0.75){AVZ.llego=true;tpVista(...torrePiso(st.huK));}
  wS(avzNegro,"opacity",Math.min(1,st.huT*5,(st.huD-st.huT)*5));
}
/* ---- subir por fuera: W sube, S baja, salto suelta ---- */
function avzTrepa(d,n=0){ // n: cuál escala (TREPAS, torre-mover.js)
  if(MJ.g)return;
  if(enRed)red.usar=(d>0?TREPA_SUBE:TREPA_BAJA)+2*n;else trepaEmpezar(st,d,n);
}

/* ---- piezas del mundo ---- */
function avzMalla(){
  if(AVZ.g)return AVZ.g;
  const C=AVZ.C,T=C.techo,g=AVZ.g=new THREE.Group(),mat=(c,r=0.7,m=0.35)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const fierro=mat(0x4a5054);
  const pieza=(p,w,h,d,m,x,y,z)=>{const r=new THREE.Mesh(cajaBisel(w,h,d),m);r.position.set(x,y,z);r.castShadow=r.receiveShadow=true;p.add(r);return r;};
  const grupo=(x,y,z)=>{const q=new THREE.Group();q.position.set(x,y,z);g.add(q);return q;};
  const foco=(p,col,y,t=1)=>{const l=glow(col,t,t,0.6);l.position.y=y;p.add(l);return l;};
  // piezas de tools/blender/torre.py; si falta el modelo queda una caja del mismo porte
  const GEO={};
  const modelo=(p,id,caja)=>{
    if(!hasModel("prop_"+id))return pieza(p,...caja,fierro,0,caja[1]/2,0);
    const G=GEO[id]||(GEO[id]=glbGeometry("prop_"+id)),r=new THREE.Mesh(G,matPiel(G,false));r.castShadow=r.receiveShadow=true;p.add(conLOD(r));return r;
  };
  AVZ.p={f:{},b:{}};
  for(const q of C.fusibles){ // caja de fusibles: luz roja mientras falta
    const p=grupo(q.x,T,q.z);modelo(p,"fusibles",[0.86,1.5,0.26]);
    p.lookAt(C.x,T,C.z);AVZ.p.f[q.id]={no:foco(p,0xff5a3a,1),si:foco(p,0x8fe0a0,1)};
    for(const k of ["no","si"])AVZ.p.f[q.id][k].position.set(0.36,1.62,0.1);
  }
  for(const q of C.baterias){const p=grupo(0,0,0);modelo(p,"bateria",[0.58,0.42,0.32]);const l=foco(p,0xffb050,0.45,1.5);AVZ.p.b[q.id]={p,l};}
  {const mano=()=>{const m=new THREE.Group();const o=modelo(m,"bateria",[0.58,0.42,0.32]);o.castShadow=false;o.position.y-=0.15;return{malla:m,asa:[0.35,0.14,0]};};AVZ.mano=mano;AVZ.enManos={tp:mano(),fp:mano()};}
  {const p=AVZ.p.mesa=grupo(C.tablero.x,0.17,C.tablero.z-1.32);modelo(p,"tablero",[2,2.05,0.4]);
   const l=new THREE.Group();l.position.set(0.5,1.5,0.26);p.add(l);modelo(l,"palanca",[0.2,0.34,0.05]);AVZ.p.palanca=l;AVZ.p.tab=foco(p,0xffb050,2.3);}
  {const p=grupo(C.botiquin.x,1.2,C.botiquin.z-1.42);modelo(p,"botiquin",[0.8,0.62,0.2]);AVZ.p.bot=foco(p,0x8fe0a0,0.85,0.8);}
  {const q=C.bitacora.pieza||{x:C.bitacora.x,z:C.bitacora.z+1.5,giro:Math.PI},p=grupo(q.x,1.27,q.z);p.rotation.y=q.giro;modelo(p,"bitacora",[0.42,0.05,0.3]);AVZ.p.bit=foco(p,0xffe2a0,0.2,0.8);} // sobre el mesón
  {// luces de emergencia: unas cajitas ámbar por pasillo, que se apagan al volver la corriente
   const E=C.emergencia||Array.from({length:7*4},(_,i)=>[C.x+[-16,-6,6,16][i%4],MT.y(1+(i>>2))+2.7,C.z-1.55]),n=E.length,M=AVZ.p.emer=new THREE.InstancedMesh(new THREE.BoxGeometry(0.34,0.12,0.07),new THREE.MeshBasicMaterial({color:0xc98a3c}),n),m4=new THREE.Matrix4();
   for(let i=0;i<n;i++)M.setMatrixAt(i,m4.makeTranslation(...E[i]));
   M.frustumCulled=false;g.add(M);}
  if(C.tubos){ // tubos del cielo: se encienden piso por piso, de abajo hacia arriba (vienen ordenados por altura)
   const M=AVZ.p.tubos=new THREE.InstancedMesh(new THREE.BoxGeometry(0.22,0.04,1.3),new THREE.MeshBasicMaterial({color:0xdde6e6}),C.tubos.length),m4=new THREE.Matrix4();
   C.tubos.forEach((p,i)=>M.setMatrixAt(i,m4.makeTranslation(...p)));M.count=0;M.frustumCulled=false;g.add(M);}
  {const p=grupo(C.premio.x,T,C.premio.z);modelo(p,"cajon",[1.3,0.6,0.75]);foco(p,0x8fe0a0,1,1.6);AVZ.p.premio=p;}
  {// escala de mantenimiento por la fachada de atrás
    const e=grupo(C.trepa.x,0,C.trepa.z),z=0.45,alto=T+1.3,n=Math.floor((T+0.1)/0.4),M=new THREE.InstancedMesh(new THREE.BoxGeometry(0.62,0.05,0.05),fierro,n),m4=new THREE.Matrix4();
    e.rotation.y=(C.trepa.giro??Math.PI)-Math.PI;for(const s of [-1,1])pieza(e,0.06,alto,0.08,fierro,s*0.33,alto/2,z);
    for(let i=0;i<n;i++)M.setMatrixAt(i,m4.makeTranslation(0,0.3+i*0.4,z));
    M.frustumCulled=false;e.add(M);
    foco(e,0xffb050,2.6,1.1).position.z=z-0.2;
  }
  g.add(pjMarcas()); // manos y hombros, por dentro de los accesos
  scene.add(g);return g;
}
function avzPintar(){
  cargarBulto(CUERPO,AVZ.on&&AVZ.a.cargas.has(0)&&!st.inmovil?AVZ.enManos.tp:null); // la batería va en las manos, no flotando al lado
  const a=AVZ.a,P=AVZ.p,C=AVZ.C,T=C.techo,d=Math.hypot(st.x-C.x,st.z-C.z);
  AVZ.g.visible=AVZ.on&&escenas.current==="superficie"&&(d<220||Object.values(AVZ.a.sueltas).some(q=>!avzEnTorre(AVZ.C,q))); // una batería botada en la calle se ve esté donde esté
  if(!AVZ.g.visible)return;
  for(const id in P.f){P.f[id].no.visible=!a.hechos[id]&&a.fase<2;P.f[id].si.visible=!P.f[id].no.visible;
    P.f[id].no.parent.visible=st.y>T-6; // desde la calle o los pisos no se ven: no se dibujan
    const q=C.fusibles.find(k=>k.id===id),l=AVZ_LUZ.f[id];l.x=q.x;l.y=C.techo+1.7;l.z=q.z+(q.z<C.z?0.7:-0.7);l.off=!P.f[id].no.visible;}
  for(const q of C.baterias){
    const {p,l}=P.b[q.id],s=avzBateria(a,q),puesta=!!a.hechos[q.id],luz=AVZ_LUZ.b[q.id];
    p.visible=puesta||a.fase<2&&!!s&&Math.abs(s.y-st.y)<6;
    l.visible=!!s;if(s)l.material.opacity=0.45+0.25*Math.sin(performance.now()/260);
    luz.off=a.fase===2||!s;if(s){luz.x=s.x;luz.y=s.y+1;luz.z=s.z;}
    if(s)p.position.set(s.x,s.y,s.z);else if(puesta)p.position.set(C.tablero.x+(q.id===C.baterias[0].id?-0.5:0.5),0.45,C.tablero.z-0.98);
  }
  P.palanca.rotation.x=a.arranque>0||a.fase===2?2.5:0.35;
  if(P.tubos)P.tubos.count=torreSinLuz()||a.luz==="avenida"?0:AVZ.luz>60||a.fase!==2?C.tubos.length:C.tubos.filter(p=>p[1]<AVZ.luz).length;
  P.bit.visible=!a.leida&&a.fase<2;P.emer.visible=a.fase<2||a.luz==="avenida";
  const gana=a.fase===2&&a.luz!=="avenida"; // con corriente la sala del generador queda bien iluminada: es el premio y se tiene que ver
  Object.assign(AVZ_LUZ.t,{x:C.tablero.x,y:2.4,z:C.tablero.z,off:gana});
  Object.assign(AVZ_LUZ.g,{x:C.tablero.x,y:3.9,z:C.tablero.z+2.2,k:C.luzGana,off:!gana});
  P.tab.visible=a.fase<2;P.bot.visible=!a.botiquin;P.premio.visible=a.fase===2&&a.vencido&&!a.premio;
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
  for(const q of AVZ.C.baterias){const p=avzBateria(AVZ.a,q);if(p&&Math.abs(p.y-st.y)<3){const k=1-Math.hypot(p.x-st.x,p.z-st.z)/AVZ.C.zumbido;if(k>m){m=k;AVZ.oidoQ=p;}}}
  return m;
}
function avzPanel(){
  const a=AVZ.a,C=AVZ.C,ver=AVZ.on&&a.fase<2&&escenas.current==="superficie"&&Math.hypot(st.x-C.x,st.z-C.z)<(a.fase?C.radio:48);
  if(avzEl.hidden===ver)avzEl.hidden=!ver;
  if(!ver)return;
  const f=avzHechos(a,C.fusibles),b=avzHechos(a,C.baterias),z=AVZ.oido,quieta=a.arranque>0&&avzRotos(a)>C.rotosMax;
  wT(avzTit,C.nombre+(a.arranque>0?" · VUELVE LA CORRIENTE":a.fase?" · DESPIERTA":" · SIN CORRIENTE"));
  wT(avzFila.arriba,f===C.fusibles.length?"LISTO":f+" / "+C.fusibles.length+" FUSIBLES");
  wT(avzFila.adentro,b===C.baterias.length?avzLista(a)?a.arranque>0?"LISTO":"TIRA LA PALANCA":"LISTO":b+" / "+C.baterias.length+(!avzFaltan().length?" BATERÍAS · YA LA LLEVAN":a.leida?" BATERÍAS · "+avzPisosVe(avzFaltan()):Object.keys(a.sueltas).length?" BATERÍAS · EN EL SUELO: "+avzPisosVe(Object.values(a.sueltas)):" BATERÍAS · LEE LA BITÁCORA"));
  wT(avzFila.afuera,a.accesos.map(c=>c.q.nombre+" "+(c.vida>0?Math.ceil(c.vida)+"%":"ABIERTO")).join(" · "));
  wS(avzBar,"width",pct(a.arranque/C.arranque*100));
  wT(avzNota,quieta?"SE DETUVO · CIERRA UN ACCESO":a.arranque>0?"AGUANTA "+Math.ceil(C.arranque-a.arranque)+" S":a.cargas.has(0)?"LLEVAS UNA BATERÍA AL TABLERO · E PARA SOLTARLA":z>0.72?"ZUMBIDO MUY FUERTE · ESTÁ AQUÍ":z>0.4?"ZUMBIDO FUERTE":z>0?"ZUMBIDO LEJANO EN ESTE PISO":"");
}
function avanzadasMinimapa(c,X,Z){
  if(!AVZ.on||AVZ.a.fase===2)return;
  const a=AVZ.a,C=AVZ.C,punto=(q,col)=>{c.fillStyle=col;c.fillRect(X(q.x)-2.5,Z(q.z)-2.5,5,5);};
  if(Math.hypot(st.x-C.x,st.z-C.z)>90)return;
  for(const q of C.fusibles)if(!a.hechos[q.id])punto(q,MAPA.ocre);
  for(const id in a.sueltas)if(avzBateria(a,{id}))punto(a.sueltas[id],MAPA.ocre); // solo las que ya encontró
  for(const k of a.accesos)punto(k.q,k.vida<=0?MAPA.oxido:k.avisado?MAPA.ocre:MAPA.polvo);
  punto(C.tablero,MAPA.papel);punto(C.trepa,MAPA.papel);
}

/* ---- contar lo que pasó ---- */
const avzBajo=(k,q,r,v)=>sfxEn(k,{x:q.x,y:1.4,z:q.z},r,v); // tablero y accesos: a ras de calle, aunque uno esté pisos arriba
// la entrada más cercana a donde aparece el Ariete
const avzPorDonde=C=>{const J=ARI.aparece,d=q=>Math.hypot(q.x-J.x,q.z-J.z);return C.accesos.reduce((a,b)=>d(b)<d(a)?b:a);};
// el Ariete en la entrada: cada golpe se ve, con polvo que salta del marco
function avzGolpe(q){sfxEn("martillazo",{x:q.x,y:1.4,z:q.z},130);if(!paused)puff(q.x,1.8,q.z,26,0x8d867a,5,3);const d=Math.hypot(st.x-q.x,st.z-q.z);if(d<40)st.shake=Math.max(st.shake||0,0.35*(1-d/40));}
// lo que hace un jugador suena donde está ese jugador
const avzEn=(k,j,v=1)=>sfxEn(k,j===undefined?st:typeof j==="object"?j.st:misMio(j)===0?st:otros.get(j)?.pos||st,45,v);
function avzContar(L){
  const C=AVZ.C;let guarda=false;
  for(const e of L){
    if(ascSuceso(e)){guarda=guarda||e.t==="tranca";continue;}
    if(ctnSuceso(e)){guarda=guarda||e.t==="radio";continue;}
    if(e.t==="despierta"){radio("LA TORRE DESPERTÓ · VIENEN","Los despertaste. Cierra los accesos.","#ffb347");}
    else if(e.t==="carga"){toast("BATERÍA AL TABLERO "+(C.donde||"DEL VESTÍBULO"),"#e8dcc0",true);sfx("recoge");}
    else if(e.t==="fusible"){toast("FUSIBLE "+e.n+" DE "+C.fusibles.length,"#9dffc9",true);avzEn("interact",e.j);guarda=true;}
    else if(e.t==="bateria"){toast("BATERÍA "+e.n+" DE "+C.baterias.length,"#9dffc9",true);avzBajo("tapa",C.tablero,30,0.6);guarda=true;}
    else if(e.t==="lista")radio("TODO CONECTADO · TIRA LA PALANCA "+(C.donde||"DEL VESTÍBULO"),"Todo conectado. Baja y tira la palanca.","#83ffd7");
    else if(e.t==="cerrado"){toast("ACCESO "+e.q.nombre+" CERRADO","#9dffc9",true);ctnGolpe(e.q.id);if(!AVZ.a.vencido)arieteTrae();}
    else if(e.t==="falla"){const Q=e.tipo==="fusible"||e.tipo==="tablero";toast(Q?"CHISPAZO · SE OYÓ EN TODA LA TORRE":"FALLÓ · TE OYERON","#ff8a5a",true);avzEn(Q?"chispa":"clava",e.j,1.2);}
    else if(e.t==="corta"&&AVZ.a.fase===2)toast("YA HAY CORRIENTE · NO HACE FALTA","#e8dcc0",true);
    else if(e.t==="vano")toast(AVZ_NO.vano,"#ffb347",true);
    else if(e.t==="cede")radio("CEDE LA CORTINA · "+e.q.nombre,"Cede la cortina del acceso "+e.q.nombre.toLowerCase()+".","#ffb347");
    else if(e.t==="cae"){radio("ENTRARON POR EL "+e.q.nombre,"Entraron por el "+e.q.nombre.toLowerCase()+".","#ff5060");avzBajo("escombro",e.q,110,1.4);avzBajo("boom",e.q,110);}
    else if(e.t==="ola"&&AVZ.a.nOla>1)toast("VIENEN MÁS","#ffb347",true);
    else if(e.t==="arranca"){radio("VUELVE LA CORRIENTE · AGUANTA "+C.arranque+" SEGUNDOS","La corriente está volviendo. Aguanta.","#ffb347");arieteTrae();avzBajo("clang",C.tablero,90);avzBajo("zumbido",C.tablero,90,1.6);}
    else if(e.t==="calma")toast("LA TORRE SE CALMÓ · LO INSTALADO SIGUE AHÍ","#e8dcc0",true);
    else if(e.t==="encendida"){avzBajo("zumbido",C.tablero,90,2);avzBajo("clang",C.tablero,90);AVZ.luz=0;guarda=true;}
    else if(e.t==="jefe"){[0,520,1040].forEach(q=>audLuego(()=>avzGolpe(avzPorDonde(C)),q)); /* golpea tres veces antes de entrar (lo cuenta Rubén) */radio("ALGO ENORME VIENE "+(C.jefeViene||"POR EL SUR"),(AVZ.a.fase===2?"Volvió la luz. Y":"Todo ese ruido lo despertó:")+" algo enorme viene "+(C.jefeViene||"por el sur").toLowerCase()+". No le disparen al escudo.","#ff5060");}
    else if(e.t==="voto"||e.t==="luz"||e.t==="enfermeria"){if(luzSuceso(e))guarda=true;}
    else if(e.t==="retira")toast("SE FUE · VA A VOLVER IGUAL DE HERIDO","#e8dcc0",true);
    else if(e.t==="vuelve")radio("VOLVIÓ EL ARIETE","Volvió. Viene igual de herido que cuando lo dejaron.","#ff5060");
    else if(e.t==="balas"){const b=enMano(),[id,q]=b?jefeSuelta(b,C):[];if(id&&!st.inmovil&&Math.hypot(st.x-C.x,st.z-C.z)<C.radio){const n=b.add(id,q);if(n){recogido([MUNI[id].nombre+" ×"+n]);sfx("recoge");radio("LE CAYÓ MUNICIÓN","Se le cayeron los cargadores de los que ya lo enfrentaron. Son tuyos.","#83ffd7");}}}
    else if(e.t==="derrota"){radio("SE FUE EL ARIETE, HERIDO","Se fue. Ahora denle corriente a la Torre y es de ustedes.","#83ffd7");guarda=true;}
    else if(e.t==="vencido"){
      radio(C.nombre+" GANADA",avzTextoGanada(AVZ.a),"#83ffd7");
      addXP(enRed?e.xp[red.id]||0:C.xp);guarda=true;rubenTorreLista();
    }
  }
  if(guarda)avanzadasGuardar();
}

// el mensaje de la victoria: jugando solo no se repite tu vocación tres veces, y un puesto sin autor no se nombra
function avzTextoGanada(a){
  if(players.length<2)return"La Torre es tuya. Arriba hay una caja.";
  const q=["arriba","adentro","afuera"].filter(k=>vocInfo(a.autores[k])).map(k=>k+": "+vocInfo(a.autores[k]).nombre);
  return"La Torre es de ustedes. Arriba hay una caja."+(q.length?" La ganaron, "+q.join("; ")+".":"");
}

/* ---- un cuadro (lo llama el bucle) ---- */
function updAvanzadas(dt){
  if(!AVZ.on||!started)return;
  avzHueco();
  if(st.trF===1||st.trF===4)cam.yaw+=torreGiro(cam.yaw,trepaDe((TREPAS[st.trN]||TREPAS[0]).q).g)*Math.min(1,8*dt); // la cámara queda a la espalda
  if(!paused&&escenas.current==="superficie"){
    rubenPaso(dt);
    if(!enRed){const L=avanzadaPaso(AVZ.a,dt);avzRuido(L);avzContar(L);
      if(MJ.g&&MJ.dueno==="torre"&&(!AVZ.a.trabajos.has(0)||AVZ.a.trabajos.get(0).juego?.fin))minijuegoCerrar();}
    AVZ.oido=avzZumbido();
    if(AVZ.oido>0&&(AVZ.zumba-=dt)<=0){AVZ.zumba=0.9;const v=0.012+0.07*AVZ.oido*AVZ.oido;audDesde(AVZ.oidoQ,()=>{tone(98,94,0.8,"sawtooth",v);tone(196,200,0.6,"triangle",v*0.8);});}
  }else if(!enRed&&escenas.current!=="superficie"&&AVZ.a.fase===1)avzContar(avanzadaPaso(AVZ.a,dt,[])); // bajó al refugio
  else if(!enRed&&!paused&&escenas.current==="metro-pm01"){const L=[];avzCasa(AVZ.a,players,L);avzContar(L);} // con la torre ganada: se enciende la enfermería
  if(AVZ.a.fase===2&&AVZ.luz<9999){AVZ.luz+=dt*9;if(AVZ.luz>60)AVZ.luz=9999;avzLuzHasta(AVZ.luz);} // las luces suben piso por piso
  updLuz(dt);updAscensor(dt);updCortina(dt);avzPintar();avzPanel();
}

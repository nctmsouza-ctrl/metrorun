/* Metrorunners · js/juego/avanzadas-vista.js — las avanzadas en pantalla: puntos de uso, piezas del mundo, subida por la fachada, luces que
   vuelven, panel de los tres puestos, radio y guardado. Las reglas están en avanzadas.js.
   Solo corre jugando solo: en red la Torre queda encendida, como siempre (etapa D del plan).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const AVZ={on:false,a:nuevaAvanzada("torre"),C:AVZ_.torre,usos:[],g:null,trepa:null,luz:0,seguro:0};
const LUCES_TORRE=LS.filter(l=>Math.abs(l.x-AVZ.C.x)<AVZ.C.ancho/2+1&&Math.abs(l.z-AVZ.C.z)<AVZ.C.fondo/2+6);
torreSinLuz=()=>AVZ.on&&AVZ.a.fase!==2;
// luz hasta esa altura (m). 9999: toda la torre
function avzLuzHasta(alto){TORRE_U.alto.value=alto;for(const l of LUCES_TORRE)l.off=l.y>alto;}

// la llama startGame. Lo levantado se conserva aunque se parta de nuevo, igual que el alijo
// (con ?reiniciaTorre en la dirección, parte apagada otra vez: para volver a jugarla)
function avanzadasEmpezar(){
  avanzadaCalmar(AVZ.a);
  AVZ.on=!enRed;AVZ.trepa=null;
  const cajas=AVZ.a.accesos.map(c=>c.caja);
  AVZ.a=nuevaAvanzada("torre",AVZ.on&&!/[?&]reiniciaTorre/.test(location.search)?GS.load()?.avanzadas?.torre:null);
  AVZ.a.accesos.forEach((c,i)=>c.caja=cajas[i]);
  avanzadaSegura(AVZ.a);
  AVZ.luz=torreSinLuz()?-1:9999;avzLuzHasta(AVZ.luz);
  for(const u of AVZ.usos){const i=USE.indexOf(u);if(i>=0)USE.splice(i,1);}
  if(AVZ.on)USE.push(...AVZ.usos);
  avzMalla().visible=AVZ.on;avzEl.hidden=true;
}
function avanzadasGuardar(){if(AVZ.on){saveSession();GS.save({...(GS.load()||{}),avanzadas:{torre:avanzadaGuardada(AVZ.a)}});}}

/* ---- usar ---- */
const AVZ_NO={ya:"YA ESTÁ LISTO",ocupado:"TERMINA LO QUE ESTÁS HACIENDO",manos:"TIENES LAS MANOS OCUPADAS · E LEJOS DE AQUÍ PARA SOLTAR",andando:"LA CORRIENTE YA VIENE · CUIDA LOS ACCESOS",
  vano:"HAY ALGUIEN EN LA ENTRADA"};
function avzUsar(tipo,id){
  const a=AVZ.a,r=avanzadaUsar(a,players[0],tipo,id);
  if(r==="falta"){const C=AVZ.C,f=C.fusibles.length-avzHechos(a,C.fusibles),b=C.baterias.length-avzHechos(a,C.baterias);
    toast("FALTAN "+[f&&f+(f>1?" FUSIBLES EN LA AZOTEA":" FUSIBLE EN LA AZOTEA"),b&&b+(b>1?" BATERÍAS":" BATERÍA")].filter(Boolean).join(" Y "),"#ffb347");}
  else if(typeof r==="string")toast(AVZ_NO[r],"#ffb347");
  else if(r)avzContar(r);
}
// E sin nada cerca: suelta la batería (la llama doUse)
function avanzadaSoltar(){
  if(!AVZ.on||!avanzadaSuelta(AVZ.a,players[0]))return false;
  toast("BATERÍA EN EL SUELO","#e8dcc0");sfx("clava");return true;
}
const avanzadaKilos=()=>AVZ.on&&AVZ.a.cargas.has(0)?AVZ.C.bateriaPeso:0;
function avzBotiquin(){
  const b=enMano(),L=b?darBotin(b,AVZ.C.botiquin.da):[];
  if(!L.length){toast("NO TE CABE · DEJA ALGO EN LA MOCHILA (I)","#ffb347");return;}
  AVZ.a.botiquin=true;toast(L.join(" · ").toUpperCase(),"#9dffc9");sfx("recoge");avanzadasGuardar();
}
function avzPremio(){
  const P=AVZ.C.premio,b=enMano();if(!b)return;
  const id=darUna(b,P.armas),L=[...darBotin(b,P.da),...darBotin(b,tirarBotin(P.tabla,P.tiradas,simRnd))];
  if(id&&id!=="lleno")L.unshift(ARMAS[id].nombre);
  if(!L.length){toast("NO TE CABE NADA · DEJA ALGO Y VUELVE","#ffb347");return;}
  AVZ.a.premio=true;toast(L.join(" · ").toUpperCase(),"#9dffc9");sfx("recoge");avanzadasGuardar();
}
{
  const C=AVZ.C,a=()=>AVZ.a,T=C.techo,viva=()=>a().fase<2;
  const uso=(o,fn,si,txt)=>{const u={y:0.17,r:2.4,sinRed:true,propia:true,fn,si,...o};if(typeof txt==="function")Object.defineProperty(u,"txt",{get:txt});else u.txt=txt;AVZ.usos.push(u);return u;};
  const lleva=()=>a().cargas.has(0);
  for(const q of C.fusibles)uso({x:q.x,y:T,z:q.z},()=>avzUsar("fusible",q.id),()=>viva()&&!a().hechos[q.id],"REPONER FUSIBLE");
  for(const q of C.baterias){
    const u=uso({x:q.x,z:q.z},()=>avzUsar("bateria",q.id),()=>{const p=viva()&&!lleva()&&avzBateria(a(),q);if(p){u.x=p.x;u.z=p.z;}return!!p;},"LEVANTAR BATERÍA · SIN ARMA PRINCIPAL");
  }
  uso(C.tablero,()=>avzUsar("tablero"),viva,()=>lleva()?"INSTALAR BATERÍA":avzLista(a())?a().arranque>0?"LA CORRIENTE YA VIENE":"PALANCA · DAR LA CORRIENTE":"TABLERO DE LA TORRE");
  uso(C.botiquin,avzBotiquin,()=>!a().botiquin,"EMERGENCIA · CARTUCHO Y BOTIQUÍN");
  for(const q of C.accesos){
    const c=()=>a().accesos.find(k=>k.q.id===q.id);
    uso({x:q.x,z:q.z,r:q.r},()=>avzUsar("acceso",q.id),()=>viva()&&!lleva()&&c().vida<C.accesoVida*0.95,()=>(c().vida>0?"REFORZAR ACCESO ":"CERRAR ACCESO ")+q.nombre);
  }
  uso({x:C.premio.x,y:T,z:C.premio.z},avzPremio,()=>a().fase===2&&!a().premio,"ABRIR · CAJA DE LA AZOTEA");
  uso({x:C.trepa.x,z:C.trepa.z,r:2.2},()=>avzTrepa(1),()=>!lleva(),"SUBIR POR LA FACHADA");
  uso({x:C.trepa.x,y:T,z:C.trepa.zTecho,r:2.2},()=>avzTrepa(-1),()=>true,"BAJAR POR LA FACHADA");
}

/* ---- subir por fuera: reemplaza a la física mientras dura ---- */
function avzTrepa(d){
  const t=AVZ_.trepar;
  if(AVZ.trepa||AVZ.a.trabajos.has(0))return;
  AVZ.trepa={d,t:0,dur:d<0?t.bajar:t[prog.voc]||t.otros};sfx("clava");
}
function avanzadaTrepar(dt){
  const T=AVZ.trepa;if(!T)return false;
  if(!avzVivo(players[0])){AVZ.trepa=null;return false;} // lo botaron: cae
  const C=AVZ.C,q=C.trepa,tope=C.techo+1.5,antes=T.t;
  T.t+=dt;
  const k=Math.min(1,T.t/T.dur),s=T.d>0?k:1-k; // s: 0 en la calle, 1 en la azotea
  const sube=Math.min(1,s/0.94),pasa=Math.max(0,(s-0.94)/0.06);
  st.x=q.x;st.y=sube*tope-pasa*1.45;st.z=q.z+(q.zTecho-q.z)*pasa;
  st.vx=st.vz=0;st.vy=T.d*2;st.face=0;st.onGround=false;st.wallTouch=true;st.sprinting=false;
  if(Math.floor(antes/0.8)!==Math.floor(T.t/0.8))sfx("cut");
  if(k>=1){AVZ.trepa=null;ponerEn(st,q.x,T.d>0?C.techo+0.02:0.17,T.d>0?q.zTecho:q.z,null);st.wallTouch=false;sfx("land");}
  return true;
}

/* ---- piezas del mundo ---- */
function avzMalla(){
  if(AVZ.g)return AVZ.g;
  const C=AVZ.C,T=C.techo,g=AVZ.g=new THREE.Group(),mat=(c,r=0.7,m=0.35)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const fierro=mat(0x4a5054),oscuro=mat(0x24292c),ambar=mat(0xb98a35,0.6),madera=mat(0x6b5138,0.95,0);
  const pieza=(p,w,h,d,m,x,y,z)=>{const r=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);r.position.set(x,y,z);r.castShadow=r.receiveShadow=true;p.add(r);return r;};
  const grupo=(x,y,z)=>{const q=new THREE.Group();q.position.set(x,y,z);g.add(q);return q;};
  const foco=(p,col,y,t=1)=>{const l=glow(col,t,t,0.6);l.position.y=y;p.add(l);return l;};
  AVZ.p={f:{},b:{},c:{}};
  for(const q of C.fusibles){ // tablero de fusibles: rojo mientras falta
    const p=grupo(q.x,T,q.z);pieza(p,0.7,1.15,0.28,fierro,0,0.75,0);pieza(p,0.56,0.8,0.04,oscuro,0,0.82,0.15);pieza(p,0.12,0.2,0.12,oscuro,0,0.1,0);
    p.lookAt(C.x,T,C.z);AVZ.p.f[q.id]={no:foco(p,0xff5a3a,1.5),si:foco(p,0x8fe0a0,1.5)};
  }
  for(const q of C.baterias){const p=grupo(q.x,0,q.z);pieza(p,0.62,0.36,0.36,oscuro,0,0.18,0);pieza(p,0.64,0.08,0.38,ambar,0,0.3,0);pieza(p,0.3,0.04,0.05,fierro,0,0.46,0);foco(p,0xffb050,0.7);AVZ.p.b[q.id]=p;}
  {const p=grupo(C.tablero.x,0.17,C.tablero.z-0.9);pieza(p,1.7,1.9,0.35,fierro,0,0.95,0);pieza(p,0.55,0.4,0.2,oscuro,-0.45,0.55,0.2);pieza(p,0.55,0.4,0.2,oscuro,0.25,0.55,0.2);
   const l=new THREE.Group();l.position.set(0.65,1.25,0.2);p.add(l);pieza(l,0.07,0.5,0.07,ambar,0,0.25,0.05);AVZ.p.palanca=l;AVZ.p.tab=foco(p,0xffb050,2.15);}
  {const p=grupo(C.botiquin.x,0.17,C.botiquin.z-0.9);pieza(p,0.8,0.6,0.28,mat(0xd8d4c8,0.8,0.05),0,1.3,0);pieza(p,0.34,0.1,0.03,mat(0x4fae80),0,1.3,0.15);pieza(p,0.1,0.34,0.03,mat(0x4fae80),0,1.3,0.15);AVZ.p.bot=foco(p,0x8fe0a0,1.85,0.8);}
  for(const q of C.accesos){ // barricada: parapeto de tablas y fierros, del alto que choca
    const p=grupo(q.x,0,q.z),largo=Math.max(q.w,q.d),n=Math.round(largo/1.5),A=C.accesoAlto;
    if(q.d>q.w)p.rotation.y=Math.PI/2;
    for(let i=0;i<=n;i++)pieza(p,0.12,A,0.5,fierro,-largo/2+0.1+i*(largo-0.2)/n,A/2,0);
    for(let k=0;k<4;k++)pieza(p,largo,0.24,0.07,k%2?madera:oscuro,0,0.2+k*0.32,k%2?0.2:-0.2).rotation.z=(k%2?1:-1)*0.012;
    p.visible=false;AVZ.p.c[q.id]=p;
  }
  {const p=grupo(C.premio.x,T,C.premio.z);pieza(p,1.3,0.6,0.75,mat(0x3f4a36,0.75,0.3),0,0.3,0);pieza(p,1.34,0.1,0.8,mat(0x8a9a6a),0,0.62,0);foco(p,0x8fe0a0,1,1.6);AVZ.p.premio=p;}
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
  const a=AVZ.a,P=AVZ.p,C=AVZ.C,d=Math.hypot(st.x-C.x,st.z-C.z);
  AVZ.g.visible=AVZ.on&&escenas.current==="superficie"&&d<220;
  if(!AVZ.g.visible)return;
  for(const id in P.f){P.f[id].no.visible=!a.hechos[id]&&a.fase<2;P.f[id].si.visible=!P.f[id].no.visible;}
  for(const q of C.baterias){
    const p=P.b[q.id],s=avzBateria(a,q),mia=a.cargas.get(0)===q.id;
    p.visible=a.fase<2&&(!!s||mia&&!FP);
    if(s)p.position.set(s.x,s.y,s.z);else if(mia)p.position.set(IP.x+Math.sin(st.face)*0.5,IP.y+0.75,IP.z+Math.cos(st.face)*0.5);
  }
  for(const c of a.accesos){const p=P.c[c.q.id];p.visible=c.vida>0;if(p.visible){const k=1-c.vida/C.accesoVida;p.rotation.z=k*0.05*Math.sin(performance.now()/90);p.position.y=-k*0.18;}}
  P.palanca.rotation.x=a.arranque>0||a.fase===2?2.4:0.3;
  P.tab.visible=a.fase<2;P.bot.visible=!a.botiquin;P.premio.visible=a.fase===2&&!a.premio;
}

/* ---- panel de los tres puestos ---- */
const avzEl=document.createElement("div");avzEl.id="avanzada";avzEl.hidden=true;
avzEl.innerHTML='<h3></h3><p data-k="arriba"><b>ARRIBA</b><span></span></p><p data-k="adentro"><b>ADENTRO</b><span></span></p><p data-k="afuera"><b>AFUERA</b><span></span></p><div><i></i></div><small></small>';
stage.append(avzEl);
const avzTit=avzEl.querySelector("h3"),avzBar=avzEl.querySelector("i"),avzNota=avzEl.querySelector("small"),
  avzFila=Object.fromEntries(["arriba","adentro","afuera"].map(k=>[k,avzEl.querySelector(`[data-k=${k}] span`)]));
const AVZ_HACE={fusible:"REPONIENDO FUSIBLE",tablero:"INSTALANDO BATERÍA",acceso:"CERRANDO EL ACCESO"};
function avzPanel(){
  const a=AVZ.a,C=AVZ.C,ver=AVZ.on&&a.fase<2&&escenas.current==="superficie"&&Math.hypot(st.x-C.x,st.z-C.z)<(a.fase?C.radio:48);
  if(avzEl.hidden===ver)avzEl.hidden=!ver;
  if(!ver)return;
  const f=avzHechos(a,C.fusibles),b=avzHechos(a,C.baterias),w=a.trabajos.get(0),quieta=a.arranque>0&&avzRotos(a)>C.rotosMax;
  wT(avzTit,C.nombre+(a.arranque>0?" · VUELVE LA CORRIENTE":a.fase?" · DESPIERTA":" · SIN CORRIENTE"));
  wT(avzFila.arriba,f===C.fusibles.length?"LISTO":f+" / "+C.fusibles.length+" FUSIBLES");
  wT(avzFila.adentro,b===C.baterias.length?avzLista(a)?a.arranque>0?"LISTO":"TIRA LA PALANCA":"LISTO":b+" / "+C.baterias.length+" BATERÍAS");
  wT(avzFila.afuera,a.accesos.map(c=>c.q.nombre+" "+(c.vida>0?Math.ceil(c.vida)+"%":"ABIERTO")).join(" · "));
  wS(avzBar,"width",pct(w?w.t/w.seg*100:a.arranque/C.arranque*100));
  wT(avzNota,w?AVZ_HACE[w.tipo]+" · NO TE ALEJES":quieta?"SE DETUVO · CIERRA UN ACCESO":a.arranque>0?"AGUANTA "+Math.ceil(C.arranque-a.arranque)+" S":a.cargas.has(0)?"LLEVAS UNA BATERÍA AL TABLERO · E PARA SOLTARLA":"");
}
function avanzadasMinimapa(c,X,Z){
  if(!AVZ.on||AVZ.a.fase===2)return;
  const a=AVZ.a,C=AVZ.C,punto=(q,col)=>{c.fillStyle=col;c.fillRect(X(q.x)-2.5,Z(q.z)-2.5,5,5);};
  if(Math.hypot(st.x-C.x,st.z-C.z)>90)return;
  for(const q of C.fusibles)if(!a.hechos[q.id])punto(q,"#ff8a5a");
  for(const q of C.baterias){const p=avzBateria(a,q);if(p)punto(p,"#ffb050");}
  for(const k of a.accesos)punto(k.q,k.vida<=0?"#ff5060":k.avisado?"#ffcf5a":"#8fe0a0");
  punto(C.tablero,"#e8dcc0");punto(C.trepa,"#e8dcc0");
}

/* ---- contar lo que pasó ---- */
function avzContar(L){
  const C=AVZ.C;let guarda=false;
  for(const e of L){
    if(e.t==="despierta"){radio("LA TORRE DESPERTÓ · VIENEN","Los despertaste. Cierra los accesos.","#ffb347");emitNoise(C.x,C.z,45,"world");}
    else if(e.t==="carga"){toast("BATERÍA AL TABLERO DEL VESTÍBULO","#e8dcc0");sfx("recoge");}
    else if(e.t==="fusible"){toast("FUSIBLE "+e.n+" DE "+C.fusibles.length,"#9dffc9");sfx("interact");guarda=true;}
    else if(e.t==="bateria"){toast("BATERÍA "+e.n+" DE "+C.baterias.length,"#9dffc9");sfx("interact");guarda=true;}
    else if(e.t==="lista")radio("TODO CONECTADO · TIRA LA PALANCA DEL VESTÍBULO","Todo conectado. Baja y tira la palanca.","#83ffd7");
    else if(e.t==="cerrado"){toast("ACCESO "+e.q.nombre+" CERRADO","#9dffc9");sfx("clava");emitNoise(e.q.x,e.q.z,22,"world");}
    else if(e.t==="vano")toast(AVZ_NO.vano,"#ffb347");
    else if(e.t==="cede")radio("CEDE EL ACCESO "+e.q.nombre,"Cede el acceso "+e.q.nombre.toLowerCase()+".","#ffb347");
    else if(e.t==="cae"){radio("ENTRARON POR EL "+e.q.nombre,"Entraron por el "+e.q.nombre.toLowerCase()+".","#ff5060");sfx("boom");}
    else if(e.t==="ola"&&AVZ.a.nOla>1)toast("VIENEN MÁS","#ffb347");
    else if(e.t==="arranca"){radio("VUELVE LA CORRIENTE · AGUANTA "+C.arranque+" SEGUNDOS","La corriente está volviendo. Aguanta.","#ffb347");sfx("boom");emitNoise(C.x,C.z,80,"world");}
    else if(e.t==="calma")toast("LA TORRE SE CALMÓ · LO INSTALADO SIGUE AHÍ","#e8dcc0");
    else if(e.t==="encendida"){
      const q=AVZ.a.autores,n=k=>(q[k]&&vocInfo(q[k])?.nombre||"—").toUpperCase();
      radio("TORRE MAIPÚ ENCENDIDA · ARRIBA: "+n("arriba")+" · ADENTRO: "+n("adentro")+" · AFUERA: "+n("afuera"),"Torre Maipú tiene corriente. Bien hecho. Arriba hay una caja.","#83ffd7");
      toastT=6;addXP(C.xp);sfx("boom");AVZ.luz=0;guarda=true;
    }
  }
  if(guarda)avanzadasGuardar();
}

/* ---- un cuadro (lo llama el bucle) ---- */
function updAvanzadas(dt){
  if(!AVZ.on||!started)return;
  if(!paused&&escenas.current==="superficie"){
    const L=avanzadaPaso(AVZ.a,dt);if(L.length)avzContar(L);
    if(AVZ.a.cargas.has(0)&&armaInfo().ranura==="principal"){const b=enMano();empunar(b&&b.ranura("secundaria")||"tubo",true);}
  }else if(escenas.current!=="superficie"&&AVZ.a.fase===1)avzContar(avanzadaPaso(AVZ.a,dt,[])); // bajó al refugio
  if(AVZ.a.fase===2&&AVZ.luz<9999){AVZ.luz+=dt*9;if(AVZ.luz>60)AVZ.luz=9999;avzLuzHasta(AVZ.luz);} // las luces suben piso por piso
  avzPintar();avzPanel();
}

/* Metrorunners · js/juego/hud.js — HUD, panel de ajustes y profesión. Los mapas van en mapa.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= HUD ================= */
// cambia de vocación: guarda la elección y viste el cuerpo. El nivel y la XP no cambian.
function elegirVocacion(id){
  prog.voc=id;if(SOBREV.has(id))prog.sexo=SOBREV.get(id).sexo; // quien empieza como mujer u hombre lo sigue siendo con cualquier traje
  saveProg();
  vestirCuerpo(CUERPO,id);trajePone(CUERPO,trajeMio());
  if(!started&&typeof backpack!=="undefined")backpack.begin(); // sus armas (al continuar una partida, la mochila guardada las reemplaza)
}
trajePone(CUERPO,trajeMio()); // con la partida ya leída (estado.js): el traje se va cargando desde el principio
/* HUD que no estorba: una línea de ayuda los primeros segundos, y la hoja completa con F1 */
let helpEnd=0,helpOn=false;const stageEl=$("stage");
addEventListener("keydown",e=>{
  if(e.code==="F1"){
    e.preventDefault();
    if(!e.repeat){
      helpOn=!helpOn;
      helpEnd=0;
    }
  }
});
// la vida y el aire son la línea: siempre a la vista. El arma y el lugar aparecen cuando importan y se van solos (CONFIG.pantalla.aparece)
const VE={arma:0,llave:""};
function hudVe(el,si){si=!!si;if(el._ve!==si){el._ve=si;el.classList.toggle("ve",si);}}
function hudAparece(dt){
  const A=CONFIG.pantalla.aparece,s=st,a=armaInfo(),baja=s.hp<hpMax()*A.vidaBaja;
  const llave=AR.id+armaB.textContent+armaR.textContent+armaL.textContent;
  if(llave!==VE.llave||AR.rec||AR.mira||AR.apunta)VE.arma=A.arma;
  VE.llave=llave;
  hudVe(armaEl,VE.arma>0);
  if(ufEl._baja!==baja){ufEl._baja=baja;ufEl.classList.toggle("baja",baja);}
  VE.arma-=dt;
}
// el letrero del lugar, arriba al centro: sale al llegar y se va solo (hudLabel de cada escena, en escenas.js)
const lugEl=$("mmLugar");let lugT=0;
function hudLugar(dt){
  const l=(started&&!introCine()&&escenas?.active?.hudLabel?.())||"";
  if(lugEl._l!==l){lugEl._l=l;if(l){wT(lugEl.firstChild,l);lugT=CONFIG.pantalla.aparece.lugar;}else lugT=0;}
  hudVe(lugEl,lugT>0);lugT-=dt;
}
// con el juego detenido por una ventana no se ve la mira
function hudVentana(){const v=paused&&started;if(stageEl._ven!==v){stageEl._ven=v;stageEl.classList.toggle("ventana",v);}}
// HUD: los elementos se buscan una sola vez y solo se escribe lo que cambió (antes: ~20 escrituras al DOM por cuadro)
const hpEl=$("hp"),hptEl=$("hpt"),staEl=$("sta"),lvlEl=$("lvl"),xpiEl=$("xpi"),lvbEl=$("lvb"),nivEl=$("nivelN"),ufEl=$("uf");
const bbEl=$("bossbar"),bbiEl=$("bbi"),bbnEl=$("bbn");
function wT(el,v){v=String(v);if(el._t!==v){el._t=v;el.textContent=v;}}
function wS(el,p,v){v=String(v);const k="_s"+p;if(el[k]!==v){el[k]=v;el.style[p]=v;}}
const pct=x=>clamp(x,0,100).toFixed(1)+"%";
// arma en la mano: nombre, cargador / reserva, y la mira (se abre con el abanico; la del rifle tapa los bordes)
const armaEl=document.createElement("div"),visorEl=document.createElement("div"),cruzEl=$("cross");
armaEl.id="arma";armaEl.hidden=true;armaEl.innerHTML='<span class="an"></span><span class="ab"></span><span class="ar"></span><div class="cg"><span><i></i><u></u></span></div>';
visorEl.id="visor";visorEl.hidden=true;
stageEl.insertBefore(armaEl,$("toast"));stageEl.insertBefore(visorEl,stageEl.querySelector(".t"));
const armaN=armaEl.children[0],armaB=armaEl.children[1],armaR=armaEl.children[2],armaC=armaEl.children[3],armaF=armaC.querySelector("i"),armaT=armaC.querySelector("u"); // armaC: el cargador, un tramo por bala; armaT: lo que va de la recarga o de tensar
const armaL=document.createElement("span");armaL.className="al";armaEl.append(armaL); // lanzables a mano
const armaI=document.createElement("b");armaI.className="ai";armaEl.insertBefore(armaI,armaN); // dibujo del arma en la mano (img/objetos)
{const M=CONFIG.mira,p=(k,v)=>cruzEl.style.setProperty(k,v);
  p("--mc",M.color);p("--mb",M.borde);p("--mw",M.grosor+"px");p("--ml",M.largo+"px");p("--g",M.hueco+"px");
  cruzEl.lastElementChild.hidden=!M.punto;}
function hudArma(){
  const a=armaInfo(),c=armaCargada(),r=armaReserva(),fuera=!started;
  if(armaEl.hidden!==fuera)armaEl.hidden=fuera;
  wT(armaN,a.nombre);
  if(armaEl._id!==AR.id){armaEl._id=AR.id;armaI.style.backgroundImage="url(img/objetos/"+AR.id+".webp)";}
  wT(armaB,a.mun||a.lanza?c:"—");wT(armaR,a.mun?"/ "+r:"");
  const b=enMano(),lz=b?["lanzable","lanzable2"].map(k=>b.ranura(k)).filter(k=>k&&k!==AR.id).map(k=>ARMAS[k].corto+" ×"+b.quantity(k)).join("\n"):"";
  const tz=lz?teclaVe("KeyG"):"";
  if(armaL._z!==tz+lz){armaL._z=tz+lz;armaL.replaceChildren();if(lz){const k=document.createElement("kbd"),t=document.createElement("span");k.className="est";k.textContent=tz;t.textContent=lz;armaL.append(k,t);}}
  const n=a.mun&&!a.lanza?a.cap:0;
  if(armaC._n!==n){armaC._n=n;armaC.classList.toggle("balas",n>1&&n<=40);armaC.style.setProperty("--n",n||1);armaC.style.setProperty("--h",n>20?".12em":".26em");} // más de 40: un trazo entero
  armaC.hidden=!n;wS(armaF,"width",n?pct(c/n*100):"0%");
  const vacia=!!a.mun&&c<=0;
  {const p=st.puT>0&&!!a.mun;if(armaEl._p!==p){armaEl._p=p;armaEl.classList.toggle("punto",p);}const q=st.baT>0&&!!a.mun;if(armaEl._q!==q){armaEl._q=q;armaEl.classList.toggle("pinta",q);}} // arma a punto: el cargador en ocre mientras dura
  if(armaEl._v!==vacia){armaEl._v=vacia;armaEl.classList.toggle("vacia",vacia);}
  wS(armaT,"width",AR.rec?pct(AR.rec.t/AR.rec.dur*100):"0%");
  if(visorEl.hidden===!!AR.mira)visorEl.hidden=!AR.mira;
  wS(cruzEl,"visibility",AR.mira?"hidden":"visible");
  const g=CONFIG.mira.hueco+(a.mun?Math.round(Math.min(AR.disp*CONFIG.mira.apertura,CONFIG.mira.aperturaMax)):0); // se abre en píxeles enteros
  if(cruzEl._g!==g){cruzEl._g=g;cruzEl.style.setProperty("--g",g+"px");}
}
function hud(dt){const s=st;
  wS(hpEl,"width",pct(s.hp/hpMax()*100));wT(hptEl,Math.max(0,Math.ceil(s.hp)));
  {const l=s.hp>=hpMax()-0.1;if(hpEl._ll!==l){hpEl._ll=l;hpEl.parentNode.classList.toggle("llena",l);}}
  wS(staEl,"width",pct(s.sta));
  if(staEl._exh!==s.exh){
    staEl._exh=s.exh;
    staEl.parentNode.classList.toggle("exh",s.exh);
  }
  hudArma();
  wT(lvlEl,(prog.nombre?prog.nombre+" · ":"")+vocNombre(prog.voc,trajeOtro(trajeMio())));wT(lvbEl,nivelTraje());wT(nivEl,prog.lvl);
  {const x=Math.round(prog.xp/need(prog.lvl)*100);if(nivEl._x!==x){nivEl._x=x;$("nivel").style.setProperty("--xp",x);}}
  {const q=prog.trajes?.[prog.voc]||prog;wS(xpiEl,"width",pct(q.xp/need(q.lvl)*100));} // en la mochila, lo que lleva el traje puesto
  hudHab();
  if(started&&helpEnd===0&&!helpOn&&!stageEl._ayInit){stageEl._ayInit=1;
  helpEnd=performance.now()+14000;
  }const ay=helpOn||performance.now()<helpEnd;
  if(stageEl._ay!==ay){stageEl._ay=ay;
  stageEl.classList.toggle("ayuda",ay);
  }
  const llena=s.sta>=99.5&&!s.exh;if(staEl._llena!==llena){staEl._llena=llena;staEl.parentNode.classList.toggle("llena",llena);}
  hudAparece(dt);
  if(stageEl._con!==helpOn){stageEl._con=helpOn;stageEl.classList.toggle("controles",helpOn);$("help").classList.toggle("mando",gpId!==null);}
  hudLugar(dt);hudVentana();
  if(bbEl){
    const combatOn=typeof escenas==="undefined"||!escenas?.active?true:!!escenas.active.combat;
    let boss=null,barra=null,bestScore=1e9;
    if(combatOn&&CONFIG.pantalla.barraJefe){
      for(const e of enemies){
        const B=e.isBoss&&e.jx&&JEFX[e.jx].barra?.(e);if(B){boss=e;barra=B;break;} // pelea con barra propia (El Ahogado en la cámara)
        if(!e.isBoss||e.hp<=0||introActiva(INT.p)||senCorre()||!(e.prov>0||e.hp<e.max)||e.sud?.acc==="oculto"||e.jx&&(JEFX[e.jx].oculto(e)||JEFX[e.jx].quieto?.(e)))continue; // solo mientras pelea
        const dist=Math.hypot(e.x-st.x,e.z-st.z);
        if(dist>(e.ver?190:70))continue;
        const sc=dist-(e.prov>0?25:0);
        if(sc<bestScore){bestScore=sc;boss=e;}
      }
    }
    if(boss){
      if(bbEl.hidden)bbEl.hidden=false;
      wS(bbiEl,"width",pct((barra?barra.k:boss.hp/boss.max)*100));
      wT(bbnEl,barra?barra.n:boss.name);bbEl.classList.toggle("dura",!!barra&&barra.dura);
    }else if(!bbEl.hidden){
      bbEl.hidden=true;
    }
  }
  updRadio(dt);
  if(toastT>0){toastT-=dt;if(toastT<0.5)toastEl.style.opacity=Math.max(0,toastT*2);}
  mmT-=dt;if(mmT<=0){mmT=0.07;drawMM();}
  if(BM.on){BM.t-=dt;if(BM.dirty||BM.t<=0){BM.dirty=false;BM.t=0.25;drawBigMap();}}}
/* ---- panel, profesión ---- */
const panel=$("panel");
function togglePanel(){
  if(!$("backpack").hidden||BM.on||!$("invita").hidden||LIBRO.abierto||OFICIO.abierto||TABLERO.abierto)return;
  const on=panel.classList.toggle("on");
  $("start").inert=on&&!started; // en la pantalla de inicio, el menú de atrás no recibe el foco
  if(on){
    panelTramos();$("unstuck").hidden=!started;panel.querySelector("nav .cur").focus();
    paused=true;
    mouseL=false;mouseDrag=false;
    for(const k in keys)keys[k]=false;
    for(const k in pressedK)delete pressedK[k];
    if(document.pointerLockElement)document.exitPointerLock();
  }else{
    paused=false;
    if(started)lockPtr();else $("irAjustes").focus();
  }
}
/* secciones de Ajustes: una a la vez; "Restablecer" vuelve a fábrica solo la que se ve */
let secAjustes="imagen";
// el tramo recorrido de cada barra: --p, de 0 a 1 (css/game.css)
function panelTramos(){for(const r of panel.querySelectorAll("[type=range]"))r.style.setProperty("--p",(r.value-r.min)/(r.max-r.min));}
panel.addEventListener("input",panelTramos);panel.addEventListener("click",()=>setTimeout(panelTramos));
function ajustesVer(s){
  secAjustes=s;
  for(const b of panel.querySelectorAll("[data-sec]")){const c=b.dataset.sec===s;b.classList.toggle("cur",c);b.setAttribute("aria-pressed",c);$("sec-"+b.dataset.sec).hidden=!c;}
  panelTramos();$("reset").textContent="Restablecer "+{imagen:"imagen",sonido:"sonido",camara:"cámara",movimiento:"movimiento"}[s];
}
for(const b of panel.querySelectorAll("[data-sec]"))b.addEventListener("click",()=>ajustesVer(b.dataset.sec));
ajustesVer("imagen");
$("panelCerrar").addEventListener("click",()=>togglePanel());
const volEl=$("vol"),volvEl=$("volv"),muteEl=$("muteBtn");
function syncAudioUI(){
  const pctVol=Math.round((typeof getAudioVol==="function"?getAudioVol():0.75)*100);
  const muted=typeof isAudioMuted==="function"&&isAudioMuted();
  if(volEl)volEl.value=String(pctVol);
  if(volvEl)volvEl.textContent=muted?"MUTE":pctVol+"%";
  if(muteEl)muteEl.textContent=muted?"Activar sonido":"Silenciar";
  const mus=Math.round(getMusicaVol()*100);$("volMus").value=String(mus);$("volMusV").textContent=mus+"%";
}
syncAudioUI();
if(volEl){
  volEl.addEventListener("input",()=>{initAudio();setAudioVol(parseInt(volEl.value,10)/100);syncAudioUI();});
}
$("volMus").addEventListener("input",e=>{initAudio();setMusicaVol(e.target.value/100);syncAudioUI();});
if(muteEl){
  muteEl.addEventListener("click",()=>{initAudio();toggleMute();syncAudioUI();});
}
const unstuckEl=$("unstuck");
if(unstuckEl){
  unstuckEl.addEventListener("click",()=>{
    if(enRed)red.reinicio=true;
    else if(typeof escenas!=="undefined"&&escenas&&escenas.respawn)escenas.respawn();
    else respawn();
    if(panel.classList.contains("on"))togglePanel();
    if(typeof sfx==="function")sfx("interact");
    toast("POSICIÓN RESTABLECIDA","#83ffd7");
    unstuckEl.blur();
  });
}
const slWrap=$("sliders"),inputs={};
for(const [k,label,mn,mx,sp] of SLIDERS){const row=document.createElement("div");
row.className="row";
const lb=document.createElement("label");
const sn=document.createElement("span");
sn.textContent=label;
const sv=document.createElement("span");
lb.append(sn,sv);
  const inp=document.createElement("input");inp.type="range";inp.min=mn;inp.max=mx;inp.step=sp;inp.value=P[k];sv.textContent=P[k];
  inp.addEventListener("input",()=>{
    P[k]=parseFloat(inp.value);
    sv.textContent=P[k];
    saveP();
  });
  row.append(lb,inp);
  (k==="camDist"||k==="sens"?$("slCamara"):slWrap).append(row); // lo de movimiento solo se toca sin servidor: en una partida lo fija él
  inputs[k]=[inp,sv];
  }
$("res").value=RES;$("res").addEventListener("change",e=>{elegirRes(e.target.value);});
$("qual").value=QUAL;$("qual").addEventListener("change",e=>{elegirCalidad(e.target.value);});
// distancia de dibujo: hasta dónde se ven los interiores y sus detalles. Los edificios se ven siempre enteros. Solo cambia lo que dibuja este PC
// (updArq lo lee en cada pasada), y "larga" no pasa de radioArmar, que es hasta donde hay interior armado
const DIST={corta:0.6,normal:1,larga:1.2},DIST_M=["radioInteriorVer","radioInterior","radioFinoMall","radioOtroPiso"].map(k=>[k,CONFIG.mundo[k]]);
function ponerDist(v){for(const [k,m] of DIST_M)CONFIG.mundo[k]=m*DIST[v];$("distSel").value=v;}
function elegirDist(v){ponerDist(v);try{localStorage.setItem("cv_dist",v);}catch(e){}}
{let v=null;try{v=localStorage.getItem("cv_dist");}catch(e){}ponerDist(Object.hasOwn(DIST,v)?v:"normal");}
$("distSel").addEventListener("change",e=>elegirDist(e.target.value));
// imagen: tono de película, grano y brillo de luces (0–100; la oclusión va en su propio selector)
$("aoSel").value=POSTFX.ao;$("aoSel").addEventListener("change",e=>{setPostFX("ao",e.target.value);});
const POST_INP={};
for(const [k,label] of [["pelicula","Tono de película (color gastado)"],["grano","Grano"],["brillo","Brillo de las luces"],["aire","Aire con volumen (haces de luz)"]]){
  const row=document.createElement("div");row.className="row";
  const lb=document.createElement("label"),sn=document.createElement("span"),sv=document.createElement("span");
  sn.textContent=label;sv.textContent=POSTFX[k]+"%";lb.append(sn,sv);
  const inp=document.createElement("input");inp.type="range";inp.min=0;inp.max=100;inp.step=5;inp.value=POSTFX[k];
  inp.addEventListener("input",()=>{setPostFX(k,+inp.value);sv.textContent=inp.value+"%";});
  row.append(lb,inp);$("postSliders").append(row);POST_INP[k]=[inp,sv];
}
function ajusteFabrica(L){ // perillas de P (cámara y movimiento)
  for(const k of L){
    P[k]=P_DEF[k];
    if(!inputs[k])continue; // dashSpeed no tiene perilla en el panel
    inputs[k][0].value=P[k];
    inputs[k][1].textContent=P[k];
  }
  saveP();
}
const AJUSTE_FABRICA={
  imagen(){
    elegirRes(String(CONFIG.mundo.resolucion||"nativa"));elegirCalidad(CONFIG.mundo.calidad||"medio");elegirDist("normal");
    try{for(const k of ["cv_res","cv_calidad","cv_dist"])localStorage.removeItem(k);}catch(e){} // el valor de fábrica no se guarda
    for(const k in POST_FABRICA)setPostFX(k,POST_FABRICA[k]);
    $("res").value=RES;$("qual").value=QUAL;$("aoSel").value=POSTFX.ao;
    for(const k in POST_INP){POST_INP[k][0].value=POSTFX[k];POST_INP[k][1].textContent=POSTFX[k]+"%";}
  },
  sonido(){setAudioVol(0.75);setMusicaVol(0.35);if(isAudioMuted())toggleMute();syncAudioUI();},
  camara(){ajusteFabrica(RED_LIBRES);},
  movimiento(){if(!enRed)ajusteFabrica(Object.keys(P_DEF).filter(k=>!RED_LIBRES.includes(k)));} // en red, la física la fija el servidor
};
$("reset").addEventListener("click",()=>AJUSTE_FABRICA[secAjustes]());
$("copy").addEventListener("click",()=>{
  const txt=JSON.stringify(P);
  const ta=$("json");
  ta.value=txt;
  ta.style.display="block";
  try{
    navigator.clipboard.writeText(txt).then(()=>{},()=>{ta.select();
    });
  }catch(e){ta.select();
  }
});
// los botones de prueba solo se ven abriendo el juego con ?pruebas en la dirección
if(new URLSearchParams(location.search).has("pruebas"))$("pruebas").hidden=$("copy").hidden=false;
$("pruebaJefe").onclick=()=>arieteProbar();
$("lvlup").addEventListener("click",()=>{addXP(need(prog.lvl)-prog.xp);$("lvlup").blur();});
$("wipe").addEventListener("click",()=>{
  prog.lvl=1;
  prog.xp=0;
  prog.kills=0;
  st.hp=hpMax();
  st.en=enMax();
  saveProg();
  toast("PROGRESO BORRADO","#ff8a1f");
});
// pide: se pidió el mouse y el navegador todavía no contesta
const LOCK={pide:false};
function lockPtr(){const ya=()=>{LOCK.pide=false;};try{const r=canvas.requestPointerLock();if(r&&r.then){LOCK.pide=true;r.then(ya,ya);}}catch(e){}}
function startGame(resume=false){
  initAudio();
  vistaPrevia.apagar();
  $("start").style.display="none";started=true;lockPtr();
  setTimeout(prepararRefugio,4000);
  cicloEmpezar(resume);
  avanzadasEmpezar();conductorEmpezar();ZONV.p=MISR.zona=nuevaZona();PENV.p=MISR.pend=nuevoPend();ENCV.p=MISR.enca=nuevosEncargos();salidaNueva();ZONV.d=nuevoDescanso();rubenRadioNueva();
  if(typeof backpack!=="undefined"&&backpack){
    const sv=resume&&typeof GS!=="undefined"?GS.load():null;
    const bolsa=PJ.en?PJ.en.bag:sv?.bag; // la mochila es del personaje: entra con ella a cualquier partida
    backpack.begin();
    if(bolsa)try{backpack.importState(bolsa);if(!resume&&!redAjena())backpack.equipoInicial();}catch(e){backpack.begin();}
    PJ.listo=!!PJ.en;
    if(sv){
      if(!enRed&&sv.scene&&sv.scene!=="superficie"&&typeof escenas!=="undefined"&&escenas){
        escenas.go(sv.scene,{zone:sv.metroZone||"base",instant:true});
      }
      toast("PARTIDA CARGADA","#83ffd7");
    }
  }
  introEmpezar(resume);
  if(luzPide())luzProbar();else if(pesPide())pesProbar();else if(ariPide())arieteProbar();else if(jefePide()==="sudario")sudarioProbar();else if(jefePide())JEFX[jefePide()].probar();
}
// qué dice "Continuar": con quién y dónde (también lo rehace menu.js al cambiar de personaje)
function continuaTexto(){
  const sv=GS.load()||{},lugar=escenas?.get?.(sv.scene)?.label||(/^metro/.test(sv.scene)?"REFUGIO PM-01":"PLAZA DE MAIPÚ");
  return (prog.nombre?prog.nombre+" · ":"")+lugar+" · nivel "+prog.lvl;
}
if(GS.load()){$("continueBtn").hidden=false;$("continueDonde").textContent=continuaTexto();}
canvas.addEventListener("click",()=>{initAudio();if(started&&!paused&&!panel.classList.contains("on")&&!locked())lockPtr();});


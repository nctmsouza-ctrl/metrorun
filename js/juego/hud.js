/* Metrorunners · js/juego/hud.js — HUD, minimapa, mapa grande (M), panel de ajustes y profesión.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= HUD ================= */
const ROL_RETRATO={atleta:"athlete",ingeniero:"engineer",medica:"medic",veterinario:"vet",grafitera:"artist",cantante:"singer",vecina:"vecina",trabajador:"trabajador"};
// cambia de vocación: guarda la elección, viste el cuerpo y pone su retrato. El nivel y la XP no cambian.
function elegirVocacion(id){
  prog.voc=id;
  saveProg();
  vestirCuerpo(CUERPO,id);trajePone(CUERPO,trajeMio());
  if(!started&&typeof backpack!=="undefined")backpack.begin(); // sus armas (al continuar una partida, la mochila guardada las reemplaza)
  $("pwrap").dataset.role=ROL_RETRATO[id];
}
$("pwrap").dataset.role=ROL_RETRATO[prog.voc];
trajePone(CUERPO,trajeMio()); // con la partida ya leída (estado.js): el traje se va cargando desde el principio
// colores de los dos mapas: los mismos de css/estilo.css
const MAPA={fondo:"#141615",calle:"#3b3e39",casa:"#262a28",borde:"#5a5c53",plaza:"#2c3627",papel:"#ece6d6",polvo:"#b3af9f",ocre:"#d6a83c",oxido:"#e07a62"};
const mmc=$("mm").getContext("2d");let mmT=0;
// índice espacial de mmShapes (celdas de 32 m); se rehace solo si se agregaron formas
const MMG=new Map(),MMQ=[];let mmN=0,mmStamp=0;
function mmNear(x0,x1,z0,z1){if(mmN!==mmShapes.length){
  MMG.clear();
  mmShapes.forEach((b,i)=>{
    b._i=i;
    for(let ix=Math.floor(b.x0/32);ix<=Math.floor(b.x1/32);ix++)for(let iz=Math.floor(b.z0/32);iz<=Math.floor(b.z1/32);iz++){
      const k=ix*65536+iz;
      let a=MMG.get(k);
      if(!a)MMG.set(k,a=[]);
      a.push(b);
    }
  });
  mmN=mmShapes.length;
}
  mmStamp++;
  MMQ.length=0;
  for(let ix=Math.floor(x0/32);ix<=Math.floor(x1/32);ix++)for(let iz=Math.floor(z0/32);iz<=Math.floor(z1/32);iz++){
    const a=MMG.get(ix*65536+iz);
    if(a)for(const b of a)if(b._m!==mmStamp&&!(b.x1<x0||b.x0>x1||b.z1<z0||b.z0>z1)){b._m=mmStamp;
    MMQ.push(b);
    }
  }
  return MMQ.sort((a,b)=>a._i-b._i);}
function drawMM(){const c=mmc,cx=70,cz=70;
if(typeof escenas!=="undefined"&&escenas?.active?.minimap?.(c,cx,cz,st))return;
const S=0.85;
c.fillStyle=MAPA.fondo;
c.fillRect(0,0,140,140);
  const X=x=>cx+(x-st.x)*S,Z=z=>cz+(z-st.z)*S;
  c.fillStyle=MAPA.plaza;
  c.globalAlpha=0.7;
  c.fillRect(X(PLZ.x0),Z(PLZ.z0),(PLZ.x1-PLZ.x0)*S,(PLZ.z1-PLZ.z0)*S);
  c.globalAlpha=1;
  c.fillStyle=MAPA.calle;
  for(const r of MR){
    if(r.ax==="x")c.fillRect(X(r.s0),Z(r.a0),(r.s1-r.s0)*S,r.w*S);
    else c.fillRect(X(r.a0),Z(r.s0),r.w*S,(r.s1-r.s0)*S);
  }
  c.fillStyle=MAPA.casa;c.strokeStyle=MAPA.borde;c.lineWidth=1;
  for(const b of mmNear(st.x-85,st.x+85,st.z-85,st.z+85)){
    c.fillRect(X(b.x0),Z(b.z0),(b.x1-b.x0)*S,(b.z1-b.z0)*S);
    c.strokeRect(X(b.x0),Z(b.z0),(b.x1-b.x0)*S,(b.z1-b.z0)*S);
  }
  for(const k of CAMPS){
    if(Math.abs(k.x-st.x)>75||Math.abs(k.z-st.z)>75)continue;
    c.strokeStyle=k.temple?MAPA.oxido:lvColor(k.lvl);
    c.lineWidth=k.temple?1.5:1;
    c.beginPath();
    c.arc(X(k.x),Z(k.z),k.radius*S,0,6.283);
    c.stroke();
  }
  c.lineWidth=1;
  c.fillStyle=MAPA.papel;c.fillRect(X(DOOR.x)-3,Z(DOOR.z)-3,6,6);
  const me=typeof MAIPU_MAP!=="undefined"?MAIPU_MAP.metroEntrance():{x:44,z:-52.4};
  c.fillStyle=MAPA.ocre;c.fillRect(X(me.x)-3.5,Z(me.z)-3.5,7,7);
  c.fillStyle=MAPA.polvo;
  for(const a of ANX){
    if(Math.abs(a.dx-st.x)>56||Math.abs(a.dz-st.z)>56)continue;
    c.fillRect(X(a.dx)-2,Z(a.dz)-2,4,4);
  }
  for(const e of enemies){
    if(Math.abs(e.x-st.x)>64||Math.abs(e.z-st.z)>64)continue;
    if(e.isBoss){
      c.fillStyle=MAPA.papel;c.fillRect(X(e.x)-3,Z(e.z)-3,6,6);
      c.fillStyle=MAPA.oxido;c.fillRect(X(e.x)-1.8,Z(e.z)-1.8,3.6,3.6);
    }else{
      c.fillStyle=comEnPaz(e)?MAPA.polvo:MAPA.oxido;c.fillRect(X(e.x)-1.5,Z(e.z)-1.5,3,3);
    }
  }
  avanzadasMinimapa(c,X,Z);rescMapa(c,X,Z);calMapa(c,X,Z);tableroMapa(c,X,Z);
  if(enRed)for(const o of otros.values()){ // compañeros: punto blanco, pegado al borde si están lejos
    c.fillStyle=MAPA.papel;
    c.fillRect(clamp(X(o.pos.x),8,132)-2.5,clamp(Z(o.pos.z),8,132)-2.5,5,5);
  }
  c.save();
  c.translate(cx,cz);
  c.rotate(-st.face+Math.PI);
  c.fillStyle=MAPA.ocre;
  c.beginPath();
  c.moveTo(0,5);
  c.lineTo(-3.5,-3);
  c.lineTo(3.5,-3);
  c.closePath();
  c.fill();
  c.restore();
  }

/* ---- mapa grande (M) ---- */
const REFIMG="img/mapa-referencia.jpg";
const BM={on:false,zoom:1,ox:0,oz:0,ref:false,img:null,drag:false};
const bmEl=$("bigmap"),bmCv=$("bm"),bmx=bmCv.getContext("2d");
const MAPLBL=[["PLAZA DE MAIPÚ",200,-150],["METRO",44,-64],["BASE (GLORIETA)",405,-132],["TORRE MAIPÚ",
TW.x,TW.z-20],["CENTRO COMERCIAL",-81,-100],["URGENCIAS",-81,100],["MUNICIPALIDAD",94,-300],
["TEATRO",238,-300],["BOMBEROS",372,-320],["MERCADO MUNICIPAL",160,-375],["PISCINA",164,-440],
["ESTADIO",571,-472],["UNIVERSIDAD",640,-120],["UNIVERSIDAD",560,90],["INSTITUTO",700,280],
["TEMPLO VOTIVO",-890,-40],["PATIO FERROVIARIO",-830,220],["AV. 5 DE ABRIL",-300,-6],["AV. ESQUINA BLANCA",
300,-6],["AV. LOS PAJARITOS",8,-480],["MONUMENTO",-140,-560],["HNOS. CARRENZ",-462,-560],["GRAL. ORDÓÑEZ",
-700,-394],["HNOS. CARRERA",-700,-226],["EL CARMEN",-400,131],["ALBERTO LLONA",208,420],["CHACABUCO",
446,-200],["CAMINO A RINCONADA",-880,-130]];
function bmScale(){return Math.min(bmCv.width/(WW+60),bmCv.height/(WD+60))*BM.zoom;}
function bmX(x){return bmCv.width/2+(x-BM.ox)*bmScale();}function bmZ(z){return bmCv.height/2+(z-BM.oz)*bmScale();}
function drawBigMap(){if(!BM.on)return;
const dpr=window.devicePixelRatio||1,w=bmEl.clientWidth*dpr,h=bmEl.clientHeight*dpr;
if(bmCv.width!==w||bmCv.height!==h){bmCv.width=w;
bmCv.height=h;
}
  const c=bmx,S=bmScale();
  c.setTransform(1,0,0,1,0,0);
  c.fillStyle=MAPA.fondo;
  c.fillRect(0,0,w,h);
  c.fillStyle=MAPA.casa;
  c.fillRect(bmX(WX0),bmZ(WZ0),WW*S,WD*S);
  if(BM.ref&&BM.img&&BM.img.complete){
    c.globalAlpha=0.7;
    c.drawImage(BM.img,bmX(-737*1.4),bmZ(-432*1.4),1376*1.4*S,768*1.4*S);
    c.globalAlpha=1;
  }
  const va=BM.ref?0.45:1;c.globalAlpha=va;
  for(const l of MAPLOTS){
    c.fillStyle="#"+DIS[l[4]].tint.toString(16).padStart(6,"0");
    c.fillRect(bmX(l[0]),bmZ(l[2]),(l[1]-l[0])*S,(l[3]-l[2])*S);
  }
  c.fillStyle=MAPA.calle;
  for(const r of MR){
    if(r.ax==="x")c.fillRect(bmX(r.s0),bmZ(r.a0),(r.s1-r.s0)*S,r.w*S);
    else c.fillRect(bmX(r.a0),bmZ(r.s0),r.w*S,(r.s1-r.s0)*S);
  }
  c.strokeStyle=MAPA.calle;
  for(const d of DG){
    c.lineWidth=d.w*S;
    c.beginPath();
    d.pts.forEach((p,i)=>i?c.lineTo(bmX(p[0]),bmZ(p[1])):c.moveTo(bmX(p[0]),bmZ(p[1])));
    c.stroke();
  }
  c.strokeStyle=MAPA.borde;
  for(const p of PATHS){
    c.lineWidth=Math.max(1,p[4]*S);
    c.beginPath();
    c.moveTo(bmX(p[0]),bmZ(p[1]));
    c.lineTo(bmX(p[2]),bmZ(p[3]));
    c.stroke();
  }
  c.lineWidth=1;
  c.fillStyle=MAPA.borde;
  for(const b of mmShapes){
    if(b.x1-b.x0>300)continue;
    c.fillRect(bmX(b.x0),bmZ(b.z0),Math.max(1,(b.x1-b.x0)*S),Math.max(1,(b.z1-b.z0)*S));
  }
  c.globalAlpha=1;
  for(const k of CAMPS){
    c.strokeStyle=k.temple?MAPA.oxido:lvColor(k.lvl);
    c.lineWidth=k.temple?2.5:2;
    c.beginPath();
    c.arc(bmX(k.x),bmZ(k.z),Math.max(5,k.radius*S),0,6.283);
    c.stroke();
  }
  c.lineWidth=1;
  c.fillStyle=MAPA.polvo;for(const a of ANX)c.fillRect(bmX(a.dx)-2,bmZ(a.dz)-2,4,4);
  c.fillStyle=MAPA.oxido;for(const f of FIRES)c.fillRect(bmX(f.x)-1.5,bmZ(f.z)-1.5,3,3);
  if(typeof MAIPU_MAP!=="undefined"){
    for(const poi of MAIPU_MAP.pois){
      c.fillStyle=MAPA.ocre;
      c.beginPath();c.arc(bmX(poi.center.x),bmZ(poi.center.z),poi.id==="metro-pm01"||poi.id==="torre-maipu"?6:4,0,6.283);c.fill();
    }
  }else{
    c.fillStyle=MAPA.ocre;c.beginPath();c.arc(bmX(44),bmZ(-52.4),6,0,6.283);c.fill();
    c.fillStyle=MAPA.papel;c.beginPath();c.arc(bmX(TW.x),bmZ(TW.z),6,0,6.283);c.fill();
  }
  c.font="600 condensed "+Math.round(13*dpr)+"px Bahnschrift,'Arial Narrow',sans-serif";c.textAlign="center";c.fillStyle=MAPA.papel;c.strokeStyle="#000";c.lineWidth=3;
  for(const [t,x,z] of MAPLBL){c.strokeText(t,bmX(x),bmZ(z));c.fillText(t,bmX(x),bmZ(z));}rescMapa(c,bmX,bmZ,true);calMapa(c,bmX,bmZ,true);tableroMapa(c,bmX,bmZ,true);comMapa(c,bmX,bmZ);c.lineWidth=1;
  c.save();
  c.translate(bmX(st.x),bmZ(st.z));
  c.rotate(-st.face+Math.PI);
  c.fillStyle=MAPA.ocre;
  c.strokeStyle="#000";
  c.beginPath();
  c.moveTo(0,10);
  c.lineTo(-7,-7);
  c.lineTo(7,-7);
  c.closePath();
  c.fill();
  c.stroke();
  c.restore();
  }
function toggleBigMap(){
  if(!$("backpack").hidden||panel.classList.contains("on")||OFICIO.abierto||TABLERO.abierto)return;
  BM.on=!BM.on;
  document.body.classList.toggle("bmo",BM.on);
  bmEl.style.display=BM.on?"block":"none";
  if(BM.on){
    paused=true;
    mouseL=false;mouseDrag=false;
    for(const k in keys)keys[k]=false;
    for(const k in pressedK)delete pressedK[k];
    if(document.pointerLockElement)document.exitPointerLock();
    BM.zoom=1;
    BM.ox=WCX;
    BM.oz=WCZ;
    BM.dirty=true;
  }else{paused=false;if(started)lockPtr();}
}
bmCv.addEventListener("wheel",e=>{
  e.preventDefault();
  const z0=BM.zoom;
  BM.zoom=Math.max(0.6,Math.min(8,BM.zoom*(e.deltaY<0?1.2:1/1.2)));
  BM.dirty=true;
},{passive:false});
bmCv.addEventListener("mousedown",e=>{BM.drag=true;BM.lx=e.clientX;BM.ly=e.clientY;});addEventListener("mouseup",()=>{BM.drag=false;});
addEventListener("mousemove",e=>{
  if(BM.on&&BM.drag){
    const S=bmScale()/(window.devicePixelRatio||1);
    BM.ox-=(e.clientX-BM.lx)/S;
    BM.oz-=(e.clientY-BM.ly)/S;
    BM.lx=e.clientX;
    BM.ly=e.clientY;
    BM.dirty=true;
  }
});
addEventListener("keydown",e=>{
  if(!started||e.repeat)return;
  if(e.code==="KeyM"){toggleBigMap();
  }else if(BM.on&&e.code==="KeyR"){
    BM.ref=!BM.ref;
    if(BM.ref&&!BM.img){
      BM.img=new Image();
      BM.img.src=REFIMG;
      BM.img.onload=()=>{BM.dirty=true;
      };
    }
    BM.dirty=true;
  }else if(BM.on&&e.code==="KeyC"){BM.ox=st.x;
  BM.oz=st.z;
  BM.dirty=true;
  }else if(BM.on&&e.code==="Escape"){toggleBigMap();
  }
});
let bmT=0;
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
// cada pieza aparece cuando importa y se va sola (CONFIG.pantalla.aparece)
const VE={vida:0,arma:0,hp:st.hp,llave:""};
function hudVe(el,si){si=!!si;if(el._ve!==si){el._ve=si;el.classList.toggle("ve",si);}}
function hudAparece(dt){
  const A=CONFIG.pantalla.aparece,s=st,a=armaInfo(),baja=s.hp<hpMax()*A.vidaBaja;
  if(s.hp<VE.hp-0.1)VE.vida=A.vida;
  const llave=AR.id+armaB.textContent+armaR.textContent+armaL.textContent;
  if(llave!==VE.llave||AR.rec||AR.mira||AR.tens>0||AR.apunta)VE.arma=A.arma;
  VE.hp=s.hp;VE.llave=llave;
  hudVe(ufEl,VE.vida>0||baja||!staEl._llena);
  hudVe(armaEl,VE.arma>0);
  if(ufEl._baja!==baja){ufEl._baja=baja;ufEl.classList.toggle("baja",baja);}
  VE.vida-=dt;VE.arma-=dt;
}
// el lugar bajo el minimapa: sale al llegar y se va solo (hudLabel de cada escena, en escenas.js)
const lugEl=$("mmLugar");let lugT=0;
function hudLugar(dt){
  const l=(started&&!introCine()&&escenas?.active?.hudLabel?.())||"";
  if(lugEl._l!==l){lugEl._l=l;if(l){wT(lugEl,l);lugT=CONFIG.pantalla.aparece.lugar;}else lugT=0;}
  hudVe(lugEl,lugT>0);lugT-=dt;
}
// con el juego detenido por una ventana no se ve la mira
function hudVentana(){const v=paused&&started;if(stageEl._ven!==v){stageEl._ven=v;stageEl.classList.toggle("ventana",v);}}
// HUD: los elementos se buscan una sola vez y solo se escribe lo que cambió (antes: ~20 escrituras al DOM por cuadro)
const hpEl=$("hp"),hptEl=$("hpt"),staEl=$("sta"),lvlEl=$("lvl"),xpiEl=$("xpi"),lvbEl=$("lvb"),ufEl=$("uf");
const bbEl=$("bossbar"),bbiEl=$("bbi"),bbnEl=$("bbn");
function wT(el,v){v=String(v);if(el._t!==v){el._t=v;el.textContent=v;}}
function wS(el,p,v){v=String(v);const k="_s"+p;if(el[k]!==v){el[k]=v;el.style[p]=v;}}
const pct=x=>clamp(x,0,100).toFixed(1)+"%";
// arma en la mano: nombre, cargador / reserva, y la mira (se abre con el abanico; la del rifle tapa los bordes)
const armaEl=document.createElement("div"),visorEl=document.createElement("div"),cruzEl=$("cross");
armaEl.id="arma";armaEl.className="t";armaEl.hidden=true;armaEl.innerHTML='<span class="an"></span><span class="ab"></span><span class="ar"></span><i></i>';
visorEl.id="visor";visorEl.hidden=true;
stageEl.insertBefore(armaEl,$("toast"));stageEl.insertBefore(visorEl,stageEl.querySelector(".t"));
const armaN=armaEl.children[0],armaB=armaEl.children[1],armaR=armaEl.children[2],armaT=armaEl.children[3];
const armaL=document.createElement("span");armaL.className="al";armaEl.append(armaL); // lanzables a mano
const armaI=document.createElement("b");armaI.className="ai";armaEl.insertBefore(armaI,armaN); // dibujo del arma en la mano (img/objetos)
{const M=CONFIG.mira,p=(k,v)=>cruzEl.style.setProperty(k,v);
  p("--mc",M.color);p("--mb",M.borde);p("--mw",M.grosor+"px");p("--ml",M.largo+"px");p("--g",M.hueco+"px");
  cruzEl.lastElementChild.hidden=!M.punto;}
function hudArma(){
  const a=armaInfo(),c=armaCargada(),r=armaReserva(),fuera=!started;
  if(armaEl.hidden!==fuera)armaEl.hidden=fuera;
  wT(armaN,a.nombre);
  if(armaEl._id!==AR.id){armaEl._id=AR.id;armaI.style.backgroundImage="url(img/objetos/"+AR.id+".png)";}
  wT(armaB,a.mun||a.lanza?c:"—");wT(armaR,a.mun?"/ "+r:"");
  const b=enMano(),lz=b?["lanzable","lanzable2"].map(k=>b.ranura(k)).filter(k=>k&&k!==AR.id).map(k=>ARMAS[k].corto+" ×"+b.quantity(k)).join(" · "):"";
  wT(armaL,lz?teclaVe("KeyG")+"  "+lz:"");
  const vacia=!!a.mun&&c<=0;
  if(armaEl._v!==vacia){armaEl._v=vacia;armaEl.classList.toggle("vacia",vacia);}
  wS(armaT,"width",AR.rec?pct(AR.rec.t/AR.rec.dur*100):a.tensar?pct(AR.tens*100):"0%");
  if(visorEl.hidden===!!AR.mira)visorEl.hidden=!AR.mira;
  wS(cruzEl,"visibility",AR.mira?"hidden":"visible");
  const g=CONFIG.mira.hueco+(a.mun?Math.round(Math.min(AR.disp*CONFIG.mira.apertura,CONFIG.mira.aperturaMax)):0); // se abre en píxeles enteros
  if(cruzEl._g!==g){cruzEl._g=g;cruzEl.style.setProperty("--g",g+"px");}
}
function hud(dt){const s=st;
  wS(hpEl,"width",pct(s.hp/hpMax()*100));wT(hptEl,Math.ceil(s.hp));
  wS(staEl,"width",pct(s.sta));
  if(staEl._exh!==s.exh){
    staEl._exh=s.exh;
    staEl.parentNode.classList.toggle("exh",s.exh);
  }
  hudArma();
  wT(lvlEl,(prog.nombre?prog.nombre+" · ":"")+vocInfo(prog.voc).nombre);wT(lvbEl,String(prog.lvl));
  wS(xpiEl,"width",pct(prog.xp/need(prog.lvl)*100));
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
    let boss=null,bestScore=1e9;
    if(combatOn&&CONFIG.pantalla.barraJefe){
      for(const e of enemies){
        if(!e.isBoss||e.hp<=0||introActiva(INT.p)||senViva()||!(e.prov>0||e.hp<e.max)||e.sud?.acc==="oculto"||e.jx&&(JEFX[e.jx].oculto(e)||JEFX[e.jx].quieto?.(e)))continue; // solo mientras pelea
        const dist=Math.hypot(e.x-st.x,e.z-st.z);
        if(dist>70)continue;
        const sc=dist-(e.prov>0?25:0);
        if(sc<bestScore){bestScore=sc;boss=e;}
      }
    }
    if(boss){
      if(bbEl.hidden)bbEl.hidden=false;
      wS(bbiEl,"width",pct(boss.hp/boss.max*100));
      wT(bbnEl,boss.name);
    }else if(!bbEl.hidden){
      bbEl.hidden=true;
    }
  }
  updRadio(dt);
  if(toastT>0){toastT-=dt;if(toastT<0.5)toastEl.style.opacity=Math.max(0,toastT*2);}
  mmT-=dt;if(mmT<=0){mmT=0.07;drawMM();}
  if(BM.on){bmT-=dt;if(BM.dirty||bmT<=0){BM.dirty=false;bmT=0.25;drawBigMap();}}}
/* ---- panel, profesión ---- */
const panel=$("panel");let paused=false,started=false;
function togglePanel(){
  if(!$("backpack").hidden||BM.on||!$("invita").hidden||LIBRO.abierto||OFICIO.abierto||TABLERO.abierto)return;
  const on=panel.classList.toggle("on");
  $("start").inert=on&&!started; // en la pantalla de inicio, el menú de atrás no recibe el foco
  if(on){
    $("unstuck").hidden=!started;panel.querySelector("nav .cur").focus();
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
function ajustesVer(s){
  secAjustes=s;
  for(const b of panel.querySelectorAll("[data-sec]")){const c=b.dataset.sec===s;b.classList.toggle("cur",c);b.setAttribute("aria-pressed",c);$("sec-"+b.dataset.sec).hidden=!c;}
  $("reset").textContent="Restablecer "+{imagen:"imagen",sonido:"sonido",camara:"cámara",movimiento:"movimiento"}[s];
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
function lockPtr(){try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch(e){}}
function startGame(resume=false){
  initAudio();
  vistaPrevia.apagar();
  $("start").style.display="none";started=true;lockPtr();
  setTimeout(prepararRefugio,4000);
  cicloEmpezar(resume);
  avanzadasEmpezar();conductorEmpezar();ZONV.p=nuevaZona();PENV.p=nuevoPend();salidaNueva();ZONV.d=nuevoDescanso();rubenRadioNueva();
  if(typeof backpack!=="undefined"&&backpack){
    const sv=resume&&typeof GS!=="undefined"?GS.load():null;
    const bolsa=PJ.en?PJ.en.bag:sv?.bag; // la mochila es del personaje: entra con ella a cualquier partida
    backpack.begin();
    if(bolsa)try{backpack.importState(bolsa);}catch(e){backpack.begin();}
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


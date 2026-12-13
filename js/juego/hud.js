/* Metrorunners · js/juego/hud.js — HUD, minimapa, mapa grande (M), panel de ajustes y profesión.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= HUD ================= */
const skEl=SK.map((S,i)=>{
  const d=document.createElement("div");
  d.className="sk i"+i+(i===3?" s4":"");
  d.innerHTML='<div class="ic"></div><div class="n">'+S.n+'</div><div class="k">'+S.k+'</div><div class="cd"></div><div class="lk"></div>';
  $("skills").appendChild(d);
  return {d,cd:d.querySelector(".cd"),lk:d.querySelector(".lk")};
});
// retrato pixelado
(function(){const c=$("portrait"),x=c.getContext("2d");
x.imageSmoothingEnabled=false;
const f=(col,a,b,w,h)=>{x.fillStyle=col;
x.fillRect(a*4,b*4,w*4,h*4);
};
  f("#1c1236",0,0,16,16);f("#2a8c8a",1,12,14,4);f("#1f6f6c",1,12,14,1);f("#dfe8f0",6,13,3,2);
  f("#3b1f6b",3,1,10,5);f("#3b1f6b",2,3,2,8);f("#3b1f6b",12,3,2,8);f("#5a2f9a",4,1,4,1);
  f("#c58c6a",4,5,8,7);f("#b07a5a",4,10,8,2);
  f("#ff8a1f",3,5,10,2);f("#ffd28a",4,5,2,1);f("#ffd28a",10,5,2,1);f("#1a1030",5,6,2,1);f("#1a1030",9,6,2,1);
  f("#7a3a30",7,10,3,1);f("#9a6a4a",7,8,2,1);
})();
const ROL_RETRATO={atleta:"athlete",ingeniero:"engineer",medica:"medic",veterinario:"vet",grafitera:"artist",cantante:"singer"};
// cambia de vocación: guarda la elección, viste el cuerpo y pone su retrato. El nivel y la XP no cambian.
function elegirVocacion(id){
  prog.voc=id;
  prog.prof=id==="veterinario"?"vet":null;
  saveProg();
  vestirCuerpo(CUERPO,id);trajePone(CUERPO,trajeMio());
  if(!started&&typeof backpack!=="undefined")backpack.begin(); // sus armas (al continuar una partida, la mochila guardada las reemplaza)
  $("pwrap").dataset.role=ROL_RETRATO[id];
}
$("pwrap").dataset.role=ROL_RETRATO[prog.voc];
trajePone(CUERPO,trajeMio()); // con la partida ya leída (estado.js): el traje se va cargando desde el principio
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
c.fillStyle="#06040f";
c.fillRect(0,0,140,140);
  const X=x=>cx+(x-st.x)*S,Z=z=>cz+(z-st.z)*S;
  c.fillStyle="#0c2e1a";
  c.globalAlpha=0.7;
  c.fillRect(X(PLZ.x0),Z(PLZ.z0),(PLZ.x1-PLZ.x0)*S,(PLZ.z1-PLZ.z0)*S);
  c.globalAlpha=1;
  c.fillStyle="#1e2436";
  for(const r of MR){
    if(r.ax==="x")c.fillRect(X(r.s0),Z(r.a0),(r.s1-r.s0)*S,r.w*S);
    else c.fillRect(X(r.a0),Z(r.s0),r.w*S,(r.s1-r.s0)*S);
  }
  c.fillStyle="#241a4a";c.strokeStyle="#22e8ff";c.lineWidth=1;
  for(const b of mmNear(st.x-85,st.x+85,st.z-85,st.z+85)){
    c.fillRect(X(b.x0),Z(b.z0),(b.x1-b.x0)*S,(b.z1-b.z0)*S);
    c.strokeRect(X(b.x0),Z(b.z0),(b.x1-b.x0)*S,(b.z1-b.z0)*S);
  }
  for(const k of CAMPS){
    if(Math.abs(k.x-st.x)>75||Math.abs(k.z-st.z)>75)continue;
    c.strokeStyle=k.temple?"#ff3a2a":lvColor(k.lvl);
    c.lineWidth=k.temple?1.5:1;
    c.beginPath();
    c.arc(X(k.x),Z(k.z),k.radius*S,0,6.283);
    c.stroke();
  }
  c.lineWidth=1;
  c.fillStyle="#20ffd0";c.fillRect(X(DOOR.x)-3,Z(DOOR.z)-3,6,6);
  const me=typeof MAIPU_MAP!=="undefined"?MAIPU_MAP.metroEntrance():{x:44,z:-52.4};
  c.fillStyle="#22e8ff";c.fillRect(X(me.x)-3.5,Z(me.z)-3.5,7,7);
  c.fillStyle="#ffd23f";
  for(const a of ANX){
    if(Math.abs(a.dx-st.x)>56||Math.abs(a.dz-st.z)>56)continue;
    c.fillRect(X(a.dx)-2,Z(a.dz)-2,4,4);
  }
  for(const e of enemies){
    if(Math.abs(e.x-st.x)>64||Math.abs(e.z-st.z)>64)continue;
    if(e.isBoss){
      c.fillStyle="#ffaa30";c.fillRect(X(e.x)-3,Z(e.z)-3,6,6);
      c.fillStyle="#ff2a3a";c.fillRect(X(e.x)-1.8,Z(e.z)-1.8,3.6,3.6);
    }else{
      c.fillStyle="#ff3050";c.fillRect(X(e.x)-1.5,Z(e.z)-1.5,3,3);
    }
  }
  avanzadasMinimapa(c,X,Z);
  if(enRed)for(const o of otros.values()){ // compañeros: punto blanco, pegado al borde si están lejos
    c.fillStyle="#ffffff";
    c.fillRect(clamp(X(o.pos.x),8,132)-2.5,clamp(Z(o.pos.z),8,132)-2.5,5,5);
  }
  c.save();
  c.translate(cx,cz);
  c.rotate(-st.face+Math.PI);
  c.fillStyle="#5dff6a";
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
  c.fillStyle="#07050f";
  c.fillRect(0,0,w,h);
  c.fillStyle="#1a1d28";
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
  c.fillStyle="#2a2f40";
  for(const r of MR){
    if(r.ax==="x")c.fillRect(bmX(r.s0),bmZ(r.a0),(r.s1-r.s0)*S,r.w*S);
    else c.fillRect(bmX(r.a0),bmZ(r.s0),r.w*S,(r.s1-r.s0)*S);
  }
  c.strokeStyle="#2a2f40";
  for(const d of DG){
    c.lineWidth=d.w*S;
    c.beginPath();
    d.pts.forEach((p,i)=>i?c.lineTo(bmX(p[0]),bmZ(p[1])):c.moveTo(bmX(p[0]),bmZ(p[1])));
    c.stroke();
  }
  c.strokeStyle="#6a7088";
  for(const p of PATHS){
    c.lineWidth=Math.max(1,p[4]*S);
    c.beginPath();
    c.moveTo(bmX(p[0]),bmZ(p[1]));
    c.lineTo(bmX(p[2]),bmZ(p[3]));
    c.stroke();
  }
  c.lineWidth=1;
  c.fillStyle="#3a4260";
  for(const b of mmShapes){
    if(b.x1-b.x0>300)continue;
    c.fillRect(bmX(b.x0),bmZ(b.z0),Math.max(1,(b.x1-b.x0)*S),Math.max(1,(b.z1-b.z0)*S));
  }
  c.globalAlpha=1;
  for(const k of CAMPS){
    c.strokeStyle=k.temple?"#ff3a2a":lvColor(k.lvl);
    c.lineWidth=k.temple?2.5:2;
    c.beginPath();
    c.arc(bmX(k.x),bmZ(k.z),Math.max(5,k.radius*S),0,6.283);
    c.stroke();
    if(k.boss){
      c.fillStyle=k.boss==="boss"?"#ff2a3a":"#ffaa30";
      c.beginPath();c.arc(bmX(k.x),bmZ(k.z),k.boss==="boss"?5.5:3.5,0,6.283);c.fill();
    }
  }
  c.lineWidth=1;
  c.fillStyle="#ffd23f";for(const a of ANX)c.fillRect(bmX(a.dx)-2,bmZ(a.dz)-2,4,4);
  c.fillStyle="#ff6a20";for(const f of FIRES)c.fillRect(bmX(f.x)-1.5,bmZ(f.z)-1.5,3,3);
  if(typeof MAIPU_MAP!=="undefined"){
    for(const poi of MAIPU_MAP.pois){
      c.fillStyle=poi.col||"#22e8ff";
      c.beginPath();c.arc(bmX(poi.center.x),bmZ(poi.center.z),poi.id==="metro-pm01"||poi.id==="torre-maipu"?6:4,0,6.283);c.fill();
    }
  }else{
    c.fillStyle="#22e8ff";c.beginPath();c.arc(bmX(44),bmZ(-52.4),6,0,6.283);c.fill();
    c.fillStyle="#20ffd0";c.beginPath();c.arc(bmX(TW.x),bmZ(TW.z),6,0,6.283);c.fill();
  }
  c.font="bold "+Math.round(11*dpr)+"px monospace";c.textAlign="center";c.fillStyle="#fff";c.strokeStyle="#000";c.lineWidth=3;
  for(const [t,x,z] of MAPLBL){c.strokeText(t,bmX(x),bmZ(z));c.fillText(t,bmX(x),bmZ(z));}c.lineWidth=1;
  c.save();
  c.translate(bmX(st.x),bmZ(st.z));
  c.rotate(-st.face+Math.PI);
  c.fillStyle="#5dff6a";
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
  if(!$("backpack").hidden||panel.classList.contains("on"))return;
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
/* HUD que no estorba: ayuda de controles los primeros segundos (y con F1), modo calma cuando no hay pelea */
let helpEnd=0,helpOn=false,calmT=0;const stageEl=$("stage");
addEventListener("keydown",e=>{
  if(e.code==="F1"){
    e.preventDefault();
    if(!e.repeat){
      helpOn=!(helpOn||performance.now()<helpEnd);
      helpEnd=0;
    }
  }
});
function enemyNear(r){
  for(const e of enemies){
    const x=e.x??e.g?.position.x,z=e.z??e.g?.position.z;
    if(x!=null&&Math.hypot(x-st.x,z-st.z)<r)return true;
  }
  return false;
}
// HUD: los elementos se buscan una sola vez y solo se escribe lo que cambió (antes: ~20 escrituras al DOM por cuadro)
const hpEl=$("hp"),hptEl=$("hpt"),staEl=$("sta"),enEl=$("en"),entEl=$("ent"),lvlEl=$("lvl"),xpiEl=$("xpi"),lvbEl=$("lvb");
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
skEl[0].d.classList.add("disparo");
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
  wT(armaL,lz?"G  "+lz:"");
  const vacia=!!a.mun&&c<=0;
  if(armaEl._v!==vacia){armaEl._v=vacia;armaEl.classList.toggle("vacia",vacia);}
  wS(armaT,"width",AR.rec?pct(AR.rec.t/AR.rec.dur*100):a.tensar?pct(AR.tens*100):"0%");
  if(visorEl.hidden===!!AR.mira)visorEl.hidden=!AR.mira;
  wS(cruzEl,"visibility",AR.mira?"hidden":"visible");
  const g=CONFIG.mira.hueco+(a.mun?Math.round(Math.min(AR.disp*CONFIG.mira.apertura,CONFIG.mira.aperturaMax)):0); // se abre en píxeles enteros
  if(cruzEl._g!==g){cruzEl._g=g;cruzEl.style.setProperty("--g",g+"px");}
}
function hud(dt){const s=st;
  wS(hpEl,"width",pct(s.hp/hpMax()*100));wT(hptEl,Math.ceil(s.hp)+" / "+hpMax());
  wS(staEl,"width",pct(s.sta));
  if(staEl._exh!==s.exh){
    staEl._exh=s.exh;
    staEl.parentNode.classList.toggle("exh",s.exh);
  }
  wS(enEl,"width",pct(s.en/enMax()*100));
  wT(entEl,Math.floor(s.en));
  hudArma();
  wT(lvlEl,vocInfo(prog.voc).nombre.toUpperCase());wT(lvbEl,String(prog.lvl));
  wS(xpiEl,"width",pct(prog.xp/need(prog.lvl)*100));
  for(let i=0;i<4;i++){
    const u=skUnlocked(i),E=skEl[i];
    if(E.lock!==!u){E.lock=!u;
    E.d.classList.toggle("lock",!u);
    }wS(E.lk,"display",u?"none":"flex");
    wT(E.lk,SK[i].prof&&SK[i].prof!==prog.prof?"VET.":"NIV "+SK[i].lvl);
    wS(E.cd,"height",(u?clamp(i?s.cd[i]/SK[i].cd:AR.rec?1-AR.rec.t/AR.rec.dur:0,0,1)*100:0).toFixed(1)+"%");
    wS(E.d,"opacity",!u?0.35:s.en<SK[i].cost?0.6:1);
  }
  if(started&&helpEnd===0&&!helpOn&&!stageEl._ayInit){stageEl._ayInit=1;
  helpEnd=performance.now()+14000;
  }const ay=helpOn||performance.now()<helpEnd;
  if(stageEl._ay!==ay){stageEl._ay=ay;
  stageEl.classList.toggle("ayuda",ay);
  }
  const llena=s.sta>=99.5&&!s.exh;if(staEl._llena!==llena){staEl._llena=llena;staEl.parentNode.classList.toggle("llena",llena);}
  calmT-=dt;
  if(calmT<=0){
    calmT=0.25;
    const calma=s.hp>=hpMax()-0.5&&!s.cd.some(c=>c>0)&&!enemyNear(30);
    if(stageEl._calma!==calma){
      stageEl._calma=calma;
      stageEl.classList.toggle("calma",calma);
    }
  }
  if(bbEl){
    const combatOn=typeof escenas==="undefined"||!escenas?.active?true:!!escenas.active.combat;
    let boss=null,bestScore=1e9;
    if(combatOn&&CONFIG.pantalla.barraJefe){
      for(const e of enemies){
        if(!e.isBoss||e.hp<=0)continue;
        const dist=Math.hypot(e.x-st.x,e.z-st.z);
        if(dist>54&&e.prov<=0)continue;
        const sc=dist-(e.prov>0?25:0)-(e.bossKey==="boss"?15:0);
        if(sc<bestScore){bestScore=sc;boss=e;}
      }
    }
    if(boss){
      if(bbEl.hidden)bbEl.hidden=false;
      const bk=boss.bossKey||"boss";
      if(bbEl.dataset.boss!==bk)bbEl.dataset.boss=bk;
      wS(bbiEl,"width",pct(boss.hp/boss.max*100));
      wT(bbnEl,boss.name+" · Nv "+boss.lvl);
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
  if(!$("backpack").hidden||BM.on||!$("invita").hidden)return;
  const on=panel.classList.toggle("on");
  if(on){
    paused=true;
    mouseL=false;mouseDrag=false;
    for(const k in keys)keys[k]=false;
    for(const k in pressedK)delete pressedK[k];
    if(document.pointerLockElement)document.exitPointerLock();
  }else{
    paused=false;
    if(started)lockPtr();
  }
}
$("btn").addEventListener("click",togglePanel);
const volEl=$("vol"),volvEl=$("volv"),muteEl=$("muteBtn");
function syncAudioUI(){
  const pctVol=Math.round((typeof getAudioVol==="function"?getAudioVol():0.75)*100);
  const muted=typeof isAudioMuted==="function"&&isAudioMuted();
  if(volEl)volEl.value=String(pctVol);
  if(volvEl)volvEl.textContent=muted?"MUTE":pctVol+"%";
  if(muteEl)muteEl.textContent=muted?"Activar sonido":"Silenciar";
}
syncAudioUI();
if(volEl){
  volEl.addEventListener("input",()=>{initAudio();setAudioVol(parseInt(volEl.value,10)/100);syncAudioUI();});
  volEl.addEventListener("pointerup",()=>volEl.blur());
}
if(muteEl){
  muteEl.addEventListener("click",()=>{initAudio();toggleMute();syncAudioUI();muteEl.blur();});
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
  inp.addEventListener("pointerup",()=>inp.blur());
  row.append(lb,inp);
  slWrap.append(row);
  inputs[k]=[inp,sv];
  }
$("res").value=RES;$("res").addEventListener("change",e=>{elegirRes(e.target.value);e.target.blur();});
$("qual").value=QUAL;$("qual").addEventListener("change",e=>{elegirCalidad(e.target.value);e.target.blur();});
$("reset").addEventListener("click",()=>{
  for(const k in P_DEF){
    if(enRed&&!RED_LIBRES.includes(k))continue; // en red, la física la fija el servidor
    P[k]=P_DEF[k];
    if(!inputs[k])continue; // dashSpeed no tiene perilla en el panel
    inputs[k][0].value=P[k];
    inputs[k][1].textContent=P[k];
  }
  saveP();
});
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
  avanzadasEmpezar();
  if(typeof backpack!=="undefined"&&backpack){
    const sv=resume&&typeof GS!=="undefined"?GS.load():null;
    if(sv&&sv.bag){
      backpack.begin();
      backpack.importState(sv.bag);
      if(!enRed&&sv.scene&&sv.scene!=="superficie"&&typeof escenas!=="undefined"&&escenas){
        escenas.go(sv.scene,{zone:sv.metroZone||"base",instant:true});
      }
      toast("PARTIDA CARGADA","#83ffd7");
    }else{
      backpack.begin();
    }
  }
  if(ariPide())arieteProbar();else if(jefePide())sudarioProbar();
}
{const sv=typeof GS!=="undefined"&&GS.load(),btn=$("continueBtn");
  if(sv&&btn){
    const scLabel=(typeof escenas!=="undefined"&&escenas?.get?.(sv.scene)?.label)||((sv.scene==="metro"||sv.scene==="metro-pm01")?"REFUGIO PM-01":"PLAZA DE MAIPÚ");
    btn.hidden=false;
    $("continueDonde").textContent=scLabel+" · nivel "+prog.lvl;
  }
}
canvas.addEventListener("click",()=>{initAudio();if(started&&!paused&&!panel.classList.contains("on")&&!locked())lockPtr();});


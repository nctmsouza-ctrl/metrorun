/* Metrorunners · js/juego/tablero-vista.js — el tablero de misiones de PM-01: el que está parado en el mando, la ventana para elegir y la marca en el mapa.
   Las reglas están en tablero.js: en red las aplica el servidor (red-ciclo.js); sin servidor, aquí mismo. En pantalla no agrega nada fijo: lo que se sigue se ve en el tablero, en el mapa y, un rato, en la calle (ahora-vista.js).
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const TABV={cv:null,tex:null,pinto:"",t:0,llama:0,sigue:null,aqui:null}; // sigue: la que toca, revisada cada medio segundo · aqui: la que se dice en la calle (ahora-vista.js)
const tabMis=()=>({torre:AVZ.a,conductor:CON.p,resc:RESCV.p,zona:ZONV.p,pend:PENV.p,enca:ENCV.p,estanque:EV.e,filtro:FIL.p,linea:LIN.p,senal:SEN.p,caceria:CAZ.p});
const tabTodas=()=>tableroLista(ciclo.alijo,tabMis()),tabVer=()=>tableroMuestra(ciclo.alijo,tabTodas());
const TAB_DICE={hay:"Disponible",va:"En curso",falta:"Todavía no",hecha:"Cumplida"};
// cuáles se ven lo decide tableroMuestra (tablero.js); aquí, en qué orden y el renglón que cuenta las demás
const tabOrden=(L,s)=>[...L.filter(q=>q===s),...["va","hay","falta","hecha"].flatMap(e=>L.filter(q=>q!==s&&q.estado===e))];
const tabLuego=L=>{const n=tabTodas().length-L.length;return n>0?"Más adelante: "+(n>1?n+" misiones más":"una misión más"):"";};
const tabDonde=q=>q.estado==="falta"?q.antes:q.estado==="hecha"?"Cumplida.":q.ahora();
const TABLERO=(()=>{
  const el=document.createElement("form");el.id="tablero";el.className="hoja";el.hidden=true;el.setAttribute("aria-labelledby","tableroTitulo");
  el.innerHTML='<canvas aria-hidden="true"></canvas><section><header><h2 id="tableroTitulo">Misiones</h2><button type="button" class="luego"><kbd class="est" data-k="Esc" data-m="B"></kbd>Cerrar</button></header><fieldset aria-label="Misiones"></fieldset><div class="ficha" aria-live="polite"><p class="de"></p><h3></h3><p class="pide"></p><h4>Ahora</h4><p class="ahora"></p><h4 class="pagaT">Recompensa</h4><p class="paga"></p><button type="submit"><kbd class="est" data-k="E" data-m="A"></kbd><span></span></button><p class="sala">La sigue toda la sala</p></div></section>';
  stage.append(el);
  const lista=el.querySelector("fieldset"),q=s=>el.querySelector(s),nodo=(t,txt)=>{const n=document.createElement(t);if(txt)n.textContent=txt;return n;};
  let id="",visto="";
  function ficha(L,sigue){
    const V=tabOrden(L,sigue),m=V.find(m=>m.id===id)||V[0]||L[0],va=m===sigue,p=tabSePuede(m),b=q("[type=submit]");id=m.id;
    const r=lista.querySelector('[value="'+CSS.escape(id)+'"]');if(r)r.checked=true;
    q(".de").textContent="La pide "+m.de;q("h3").textContent=m.nombre;q(".pide").textContent=m.pide?"«"+m.pide+"»":"";q(".ahora").textContent=tabDonde(m);
    q(".paga").textContent=m.estado==="hecha"?"":m.paga();q(".pagaT").hidden=!q(".paga").textContent;
    const otra=m.acepta&&ZONV.p.m?zonaMis(ZONV.p.m):null; // hay una sola misión de zona a la vez
    b.disabled=!p||va&&!m.acepta&&ciclo.alijo.sigue===id;b.hidden=!p;q(".sala").hidden=!p;b.lastChild.textContent=!p?TAB_DICE[m.estado]:b.disabled?"Ya la siguen":m.acepta?otra?"Aceptar y dejar «"+otra.nombre+"»":"Aceptar misión":m.libre&&m.estado==="hay"?"Salir a cazar":"Seguir esta misión";
    tabPlano(el.querySelector("canvas"),m);
  }
  function dibuja(fuerza){
    const L=tabVer(),sigue=tableroSigue(ciclo.alijo,L),k=JSON.stringify(L.map(m=>[m.id,m.nombre,m.estado,tabDonde(m)]))+sigue?.id+ciclo.alijo.sigue+ZONV.p.m;
    if(!fuerza&&k===visto)return;visto=k;
    const foco=el.contains(document.activeElement)&&document.activeElement.name==="mision";
    const mas=nodo("p",tabLuego(L));mas.className="mas";
    lista.replaceChildren(...tabOrden(L,sigue).map(m=>{
      const l=nodo("label"),r=nodo("input"),s=nodo("span");s.append(nodo("b",m.nombre));r.type="radio";r.name="mision";r.value=m.id;l.dataset.estado=m.estado;
      s.append(nodo("small",m===sigue?ciclo.alijo.sigue===m.id?"La siguen":"Sigan esta":TAB_DICE[m.estado]));if(m===sigue)l.dataset.sigue="";const e=nodo("i",m.estado==="hecha"?"✓":"");e.className="est";l.append(r,e,s);return l;}),mas);
    ficha(L,sigue);if(foco)lista.querySelector("input:checked")?.focus();
  }
  function abrir(){
    if(!started||paused||MJ.g||red.duelo)return;
    paused=true;mouseL=false;for(const k in keys)keys[k]=false;for(const k in pressedK)delete pressedK[k];
    if(locked())document.exitPointerLock();
    id=tableroSigue(ciclo.alijo,tabVer())?.id||"torre";el.hidden=false;dibuja(true);sfx("interact");lista.querySelector("input:checked")?.focus();
  }
  function cerrar(){if(el.hidden)return;el.hidden=true;paused=false;lockPtr();}
  el.addEventListener("change",e=>{if(e.target.name==="mision"){id=e.target.value;const L=tabVer();ficha(L,tableroSigue(ciclo.alijo,L));}});
  el.addEventListener("submit",e=>{e.preventDefault();if(q("[type=submit]").disabled)return;const m=id;cerrar();tableroElige(m);});
  q(".luego").addEventListener("click",cerrar);
  addEventListener("keydown",e=>{ // con la ventana abierta, ninguna otra tecla del juego responde
    if(el.hidden)return;
    e.stopImmediatePropagation();
    if(e.repeat&&!/^Arrow/.test(e.code))return;
    if(e.code==="Escape"){e.preventDefault();cerrar();}
    else if(e.code==="KeyE"||e.code==="Enter"&&e.target.type==="radio"){e.preventDefault();el.requestSubmit();}
  },true);
  return{abrir,cerrar,dibuja,get abierto(){return!el.hidden;}};
})();
/* ---- el plano de la ficha: el Maipú real con la línea desde PM-01 hasta donde toca, a 45° como en un plano de metro. Va al fondo, detrás de todo ---- */
function tabPlano(cv,m){
  const w=cv.clientWidth*devicePixelRatio|0,h=cv.clientHeight*devicePixelRatio|0;if(!w)return;
  const u=w/100,P=tabPm(),zona=m.caza&&m.estado==="va"?cazZona(CAZ.p):null,L=m.id.startsWith("z:")&&m.estado==="va"?zonaFaltan():[];
  const D=tabSePuede(m)?m.donde||(zona?{x:zona[0],z:zona[1]}:L[0]):null,todos=[P,...(D?[D]:[]),...L];
  const k=JSON.stringify([w,h,m.id,todos.map(q=>[q.x|0,q.z|0]),zona]);if(cv._k===k)return;cv._k=k;cv.width=w;cv.height=h;
  const x0=Math.min(...todos.map(q=>q.x)),x1=Math.max(...todos.map(q=>q.x)),z0=Math.min(...todos.map(q=>q.z)),z1=Math.max(...todos.map(q=>q.z));
  const cx=72*u,cy=h*0.5,S=Math.min(1.5*u/19.2*2,30*u/Math.max(x1-x0,1),h*0.6/Math.max(z1-z0,1)),X=x=>cx+(x-(x0+x1)/2)*S,Z=z=>cy+(z-(z0+z1)/2)*S,c=cv.getContext("2d");
  mapaPlanta(c,S,X(0),Z(0));
  const mi=getComputedStyle(stage).getPropertyValue("--mi")||MAPA.ocre,lejos=D&&Math.hypot(D.x-P.x,D.z-P.z)>25;
  const letra=(t,x,y,n,col)=>{c.font="700 "+n*u+"px 'Barlow Condensed',Bahnschrift,sans-serif";c.textAlign="center";c.lineJoin="round";c.lineWidth=0.5*u;c.strokeStyle=MAPA.fondo;c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y);};
  const est=(q,r,borde,fondo)=>{for(const [R,k] of [[r+0.2*u,MAPA.fondo],[r,borde],[r*0.6,fondo]]){c.fillStyle=k;c.beginPath();c.arc(X(q.x),Z(q.z),R,0,6.283);c.fill();}};
  if(zona){c.fillStyle=MAPA.ocre;c.globalAlpha=0.16;c.beginPath();c.arc(X(zona[0]),Z(zona[1]),zona[2]*S,0,6.283);c.fill();c.globalAlpha=1;}
  if(lejos){
    const ax=X(P.x),az=Z(P.z),bx=X(D.x),bz=Z(D.z),d=Math.min(Math.abs(bx-ax),Math.abs(bz-az)),sx=Math.sign(bx-ax),sz=Math.sign(bz-az);
    for(const [g,k] of [[1.15*u,MAPA.fondo],[0.6*u,mi]]){c.strokeStyle=k;c.lineWidth=g;c.lineJoin=c.lineCap="round";c.beginPath();c.moveTo(ax,az);c.lineTo(bx-sx*d,bz-sz*d);c.lineTo(bx,bz);c.stroke();}
  }
  for(const q of L)est(q,0.7*u,MAPA.ocre,MAPA.fondo);
  est(P,0.95*u,MAPA.papel,D&&!lejos?MAPA.ocre:MAPA.fondo);
  const arriba=lejos&&D.z<P.z;letra("PM-01",X(P.x),Z(P.z)+(arriba?2.6:-1.7)*u,1.5,MAPA.papel);
  if(lejos){est(D,1.15*u,MAPA.papel,MAPA.ocre);letra(Math.round(Math.hypot(D.x-P.x,D.z-P.z)/10)*10+" m",X(D.x),Z(D.z)+(arriba?-2:3.2)*u,2,MAPA.ocre);}
}
function tableroElige(id){
  if(enRed){misionPide("tablero","sigue",id);return;}
  const r=tableroUsar(ciclo.alijo,tabMis(),players[0],id);if(r){tableroSuceso(r);cicloGuardar();}
}
function tableroSuceso(e){
  if(e.zona){zonaSuceso({t:"acepta",m:e.zona});return;}
  const q=tabTodas().find(q=>q.id===e.id);if(!q)return;
  TABV.sigue=q;sfx("recoge");toast("AHORA · "+q.nombre.toUpperCase()+(q.donde?" · MARCADA EN EL MAPA":""),"#83ffd7",true);
}
/* ---- el tablero parado en el mando ---- */
function tableroInstalar(){ // una vez, al crear las escenas
  const T=TAB_.pie,cv=TABV.cv=document.createElement("canvas"),tex=TABV.tex=new THREE.CanvasTexture(cv),g=new THREE.Group();cv.width=1024;cv.height=600;tex.anisotropy=8;tex.colorSpace=THREE.SRGBColorSpace;
  const m=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.85}),caja=(w,h,d,x,y,z,M)=>{const o=new THREE.Mesh(cajaBisel(w,h,d),M);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);},fi=m(0x4b4a45);
  for(const x of [-0.85,0.85]){caja(0.05,1.95,0.05,x,0.975,0,fi);caja(0.05,0.04,0.55,x,0.02,0,fi);}
  caja(1.76,1.06,0.035,0,1.36,0,m(0x2a251e));
  const f=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1),new THREE.MeshStandardMaterial({map:tex,roughness:0.9,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:0.18}));f.position.set(0,1.36,0.021);g.add(f);
  juntarGrupo(g,[],true);g.position.set(T.x,TAB_.y,T.z);g.rotation.y=T.giro;escenas.metroScene.add(g);
  escenas.get("metro-pm01").interactables.push({x:TAB_.x,y:TAB_.y+0.3,z:TAB_.z,r:TAB_.r,height:2.5,propia:true,txt:"MIRAR EL TABLERO DE MISIONES",si:()=>ciclo.on&&!red.duelo&&!introActiva(INT.p),fn:()=>TABLERO.abrir()});
}
// parte un texto en renglones de hasta w px
function tabRenglones(C,t,w){const L=[""];for(const p of t.split(" ")){const n=L.at(-1)?L.at(-1)+" "+p:p;if(L.at(-1)&&C.measureText(n).width>w)L.push(p);else L[L.length-1]=n;}return L;}
function tableroPinta(){
  const L=tabVer(),s=tableroSigue(ciclo.alijo,L),k=JSON.stringify([s&&[s.nombre,s.ahora()],L.map(q=>q.nombre+q.estado)]);if(k===TABV.pinto)return;TABV.pinto=k;
  const C=TABV.cv.getContext("2d"),letra=(n,w=700)=>C.font=w+" "+n+"px Bahnschrift,'Arial Narrow',Arial,sans-serif";
  C.fillStyle="#3a342b";C.fillRect(0,0,1024,600);C.strokeStyle="#1d1a16";C.lineWidth=18;C.strokeRect(9,9,1006,582);C.textAlign="left";
  C.save();C.translate(48,56);C.rotate(-0.012);C.fillStyle="#e4dcc6";C.fillRect(0,0,560,470);C.fillStyle="#d6a83c";C.fillRect(0,0,560,64);C.fillStyle="#1b1814";letra(38);C.fillText("AHORA",24,46);
  if(s){let y=122;letra(50);for(const r of tabRenglones(C,s.nombre.toUpperCase(),512)){C.fillText(r,24,y);y+=52;}
    letra(24,600);C.fillStyle="#8a2b22";C.fillText("Pide: "+s.de,24,y);y+=46;letra(30,600);C.fillStyle="#1b1814";for(const r of tabRenglones(C,s.ahora(),512).slice(0,6)){C.fillText(r,24,y);y+=37;}}
  C.restore();
  letra(28);C.fillStyle="#d9c9a0";C.fillText("LO DEMÁS",656,84);letra(23,600);let y=126;const V=tabOrden(L,s).filter(q=>q!==s),alto=Math.min(40,448/Math.max(1,V.length)); // que quepan todas
  for(const q of V){const no=q.estado==="hecha";C.fillStyle=no?"#7f7560":q.estado==="falta"?"#9a8f76":"#e4dcc6";C.fillText(q.nombre,656,y,320);if(no)C.fillRect(656,y-9,Math.min(320,C.measureText(q.nombre).width),3);y+=alto;}
  C.fillStyle="#9a8f76";letra(20,600);C.fillText(tabLuego(L),656,y,320);
  TABV.tex.needsUpdate=true;
}
/* ---- el mapa: el signo de lo que toca (mapaMeta, mapa.js) en la que se sigue. Las de zona con un paso en curso ya traen sus puntos ---- */
// lo que queda fuera del minimapa: una punta en el borde, hacia allá, y a cuántos metros (m; 0: no se dice)
function tabPunta(c,x,z,m){
  const a=Math.atan2(z-70,x-70);[x,z]=mmBorde(x,z);
  c.save();c.translate(x,z);c.rotate(a);c.beginPath();c.moveTo(7,0);c.lineTo(-6,-6.5);c.lineTo(-3,0);c.lineTo(-6,6.5);c.closePath();c.strokeStyle="#000";c.lineWidth=3;c.stroke();c.fillStyle=MAPA.ocre;c.fill();c.restore();
  if(!m)return;const t=Math.round(m/10)*10+" m",tx=70+Math.cos(a)*43,tz=70+Math.sin(a)*46+5;
  c.save();c.font="700 15px Barlow Condensed,sans-serif";c.textAlign="center";c.lineJoin="round";c.lineWidth=3.5;c.strokeStyle="#000";c.fillStyle=MAPA.ocre;c.strokeText(t,tx,tz);c.fillText(t,tx,tz);c.restore();
}
function tableroMapa(c,X,Z,grande){
  if(!ciclo.on||red.duelo||introActiva(INT.p))return;
  cazMapa(c,X,Z,grande);
  const q=TABV.aqui||TABV.sigue,zona=!grande&&q&&!q.donde&&/^z:/.test(q.id),lejos=a=>Math.hypot(a.x-st.x,a.z-st.z),L=zona?zonaFaltan().sort((a,b)=>lejos(a)-lejos(b)):q?.donde?[q.donde]:[],D=L[0];if(!D)return;
  const w=c.lineWidth,x=X(D.x),z=Z(D.z);
  if(!grande){
    if(conDentro(st))return; // en los túneles las distancias no son las de la calle
    const F=L.filter(a=>{const d=Math.hypot(X(a.x)-70,Z(a.z)-70);return d>62&&d<1500;});F.forEach((a,i)=>tabPunta(c,X(a.x),Z(a.z),i||F.length<L.length?0:lejos(a)));
    if(zona||F.length)return; // de cerca, los de zona ya se ven
  }
  if(!D.r)mapaMeta(c,x,z,grande?1.7:1); // de una zona donde buscar, el centro no es el lugar
  c.strokeStyle="#000";c.lineWidth=w;
  if(grande){const t="AHORA · "+q.nombre.toUpperCase();c.lineWidth=3;c.fillStyle=MAPA.ocre;c.strokeText(t,x,z+30);c.fillText(t,x,z+30);c.fillStyle=MAPA.papel;}
}
// un cuadro (lo llama el bucle)
function updTablero(dt){
  if(!started||!TABV.cv||!ciclo.on)return;
  const calle=escenas.current==="superficie";
  if((TABV.t-=dt)<0){TABV.t=0.5;const V=tramoPaso(tabMis(),{estanque:TAB_EV,senal:SEN_.portal},st,!calle);if(V&&TRIUNFO.hidden)toast(tramoHecho(V).join(" · ").toUpperCase(),"#83ffd7",true);const L=tabVer();TABV.sigue=tableroSigue(ciclo.alijo,L);TABV.aqui=calle?ahoraAqui(L,TABV.sigue):TABV.sigue;if(!calle){tableroPinta();introNotas();pendPinta();}if(TABLERO.abierto)TABLERO.dibuja();}
  if(calle)return;
  // ya con su vocación y sin haber elegido nunca, Rubén lo muestra
  if(paused||red.duelo||ciclo.alijo.sigue||esSobreviviente(prog.voc)||introActiva(INT.p)||introLlegando()||RADIO.va||RUBEN_RADIO.dichas.has("tablero")||!rubenCampana()){TABV.llama=0;return;}
  if((TABV.llama+=dt)>4){rubenDice("tablero");rubenAsigna();} // y de una vez, la primera
}

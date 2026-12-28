/* Metrorunners · js/juego/minijuegos-vista.js — los minijuegos en pantalla, con teclado o mando, y la linterna (L).
   Mientras hay un minijuego el personaje no se mueve, pero el mundo sigue: clic derecho (o B en el mando) lo suelta. Reglas en minijuegos.js.
   Script clásico: comparte el ámbito global y el orden de carga de index.html importa. */
"use strict";
const MJ={g:null,alTocar:null,alSoltar:null,titulo:"",fin:0,conMando:false,prev:[],marca:""};
const MJ_TECLAS={letras:["KeyW","KeyA","KeyS","KeyD","KeyQ","KeyE","KeyR","KeyF"],cables:["Digit1","Digit2","Digit3","Digit4"],diales:["Space"]},
  MJ_MANDO={letras:[12,14,13,15,4,5,2,3],cables:[0,2,3,5],diales:[0]}, // botones del mando, en el mismo orden
  MJ_LETRA=["W","A","S","D","Q","E","R","F"],MJ_BOTON=["↑","←","↓","→","LB","RB","X","Y"],
  MJ_CABLE=[["●","#c8604e"],["▲","#d8a848"],["■","#6b9cc0"],["◆","#86ad74"]]; // color y figura: se distinguen también sin ver el color
const mjEl=document.createElement("div");mjEl.id="minijuego";mjEl.hidden=true;
mjEl.innerHTML='<h3></h3><div class="cancha"></div><div class="tiempo"><i></i></div><small></small>';
stage.append(mjEl);
const mjTit=mjEl.querySelector("h3"),mjCancha=mjEl.querySelector(".cancha"),mjTiempo=mjEl.querySelector("i"),mjNota=mjEl.querySelector("small");
// titulo: lo que se arregla · alTocar(k): aplica la tecla y devuelve lo que dijo mjTecla · alSoltar(): lo deja a medias · dueno: la misión que lo abrió (solo ella lo cierra) · red(ganó): avisa al servidor
function minijuegoAbrir(g,titulo,alTocar,alSoltar,dueno="torre",red=null){
  Object.assign(MJ,{g,titulo,alTocar,alSoltar,dueno,red,fin:0,marca:"",conMando:gpId!==null&&MJ.conMando});
  for(const k in keys)keys[k]=false;for(const k in pressedK)delete pressedK[k];
  mouseL=mouseR=false;mjEl.className=g.tipo;mjEl.hidden=false;mjDibuja();
}
function minijuegoCerrar(){if(!MJ.g)return;MJ.g=null;MJ.fin=0.25;mjEl.hidden=true;}
function mjToca(k){
  if(!MJ.g||MJ.g.fin||paused)return;
  const r=MJ.alTocar(k);
  if(r==="bien")tone(520+MJ.g.n*70,600+MJ.g.n*70,0.09,"triangle",0.07);
  else if(r==="gana"){tone(620,930,0.22,"triangle",0.09);sfx("interact");}
  else if(r==="roce"||r==="falla")_noiseBurst(0.16,1800,"bandpass",2,0.12,300);
  if(r)MJ.marca=r;
  if(MJ.g)mjDibuja();
}
addEventListener("keydown",e=>{
  if(!MJ.g&&MJ.fin<=0||paused||!started)return;
  if(["Escape","KeyL","KeyV","F1"].includes(e.code))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!MJ.g||e.repeat)return;
  MJ.conMando=false;
  const k=MJ_TECLAS[MJ.g.tipo].indexOf(e.code);
  if(k>=0)mjToca(k);
},true);
const minijuegoQuieto=inp=>{inp.ix=inp.iz=0;for(const k of ["jumpPressed","jumpHeld","slidePressed","slideHeld","sprintHeld","s1","s2","s3","s4","s5","usePressed","backpackPressed","mapPressed","ap","recarga","cambia","lanzable"])inp[k]=false;};
// lo llama el bucle apenas lee la entrada: con un minijuego abierto, nada de eso llega al personaje
function minijuegoEntrada(inp){
  if(!MJ.g){if(ctnOcupa())minijuegoQuieto(inp);return;} // sigue tirando de la cortina
  let suelta=inp.ap&&!MJ.conMando;
  try{
    const gp=gpId!==null&&[...navigator.getGamepads()].find(p=>p&&p.index===gpId);
    if(gp){
      const b=gp.buttons.map(x=>x.pressed),nuevo=i=>b[i]&&!MJ.prev[i];
      if(MJ.prev.length){
        MJ_MANDO[MJ.g.tipo].forEach((i,k)=>{if(nuevo(i)){MJ.conMando=true;mjToca(k);}});
        if(nuevo(1))suelta=true;
      }
      MJ.prev=b;
    }
  }catch(e){}
  minijuegoQuieto(inp);
  if(suelta){mouseR=false;MJ.alSoltar();minijuegoCerrar();}
}
function mjDibuja(){
  const g=MJ.g,M=MJ.conMando;let h="";
  if(g.tipo==="letras")h=g.sec.map((k,i)=>`<b class="${i<g.n?"ya":i===g.n?"va":""}">${(M?MJ_BOTON:MJ_LETRA)[k]}</b>`).join("");
  else if(g.tipo==="cables"){
    const c=(k,i,cl,n)=>`<b class="${cl}" style="--c:${MJ_CABLE[k][1]}">${n?`<u>${n}</u>`:""}${MJ_CABLE[k][0]}</b>`;
    h=`<span>${[...Array(g.total).keys()].map(k=>c(k,k,k<g.n?"ya":k===g.n?"va":"")).join("")}</span><em>CABLE · BORNE</em><span>${g.bornes.map((k,i)=>c(k,i,k<g.n?"ya":"",M?["A","X","Y","RB"][i]:i+1)).join("")}</span>`;
  }else h=`<div class="dial" style="--a:${(g.ini*360).toFixed(1)}deg;--w:${(g.ancho*360).toFixed(1)}deg"><i></i></div><span>${[...Array(g.total).keys()].map(k=>`<b class="${k<g.n?"ya":k===g.n?"va":""}"></b>`).join("")}</span>`;
  mjCancha.innerHTML=h;mjCancha.dataset.marca=MJ.marca;
  wT(mjTit,MJ.titulo);
  wT(mjNota,({letras:"APRIETA LA SECUENCIA",cables:"MARCA EL BORNE DE LA MISMA FIGURA",diales:(M?"A":"ESPACIO")+" CUANDO LA AGUJA PASE POR LA MARCA"})[g.tipo]+
    (g.perdona>0?" · PUEDES FALLAR "+g.perdona:" · SIN ERRORES")+" · "+(M?"B":"CLIC DERECHO")+" SUELTA");
}
function updMinijuego(dt){
  if(MJ.fin>0)MJ.fin-=dt;
  const g=MJ.g;if(!g)return;
  if(red.pausa)return;
  if(MJ.red){mjPaso(g,dt);if(g.fin){MJ.red(g.fin==="gana");minijuegoCerrar();return;}} // en red el juego corre aquí y el servidor solo recibe el resultado
  wS(mjTiempo,"width",pct((1-g.t/g.seg)*100));
  if(g.tipo==="diales"){const a=mjCancha.querySelector(".dial i");if(a)a.style.transform=`rotate(${(g.ang*360).toFixed(1)}deg)`;}
}

/* ---- linterna: la llevan todos. Una sola luz que siempre está en la escena (apagada = intensidad 0), para no recompilar materiales al prenderla ---- */
const LINT={on:true,luz:new THREE.SpotLight(0xffeed2,0,CONFIG.linterna.alcance,CONFIG.linterna.abertura,CONFIG.linterna.orilla,1.1),dir:new THREE.Vector3()};
try{LINT.on=localStorage.getItem("cv_linterna")!=="0";}catch(e){}
LINT.luz.cvCanal=1; // su caída moderada de cerca está en rebote.js
scene.add(LINT.luz,LINT.luz.target);
function linternaCambia(){LINT.on=!LINT.on;sfx("interact");toast(LINT.on?"LINTERNA ENCENDIDA":"LINTERNA APAGADA","#e8dcc0");try{localStorage.setItem("cv_linterna",LINT.on?"1":"0");}catch(e){}}
addEventListener("keydown",e=>{if(e.code==="KeyL"&&!e.repeat&&started&&!paused&&!st.inmovil&&$("invita").hidden&&$("backpack").hidden&&!["TEXTAREA","INPUT"].includes(e.target?.tagName))linternaCambia();});
function updLinterna(){
  const l=LINT.luz;
  l.intensity=LINT.on&&started&&st.hp>0&&!introCine()?CONFIG.linterna.fuerza*(1-SUDV.k*(1-SUD.niebla.linterna)):0; // la niebla del Sudario casi la apaga
  if(!l.intensity)return;
  const d=camera.getWorldDirection(LINT.dir);
  if(FP)l.position.copy(camera.position);
  else l.position.set(IP.x+d.x*0.5,IP.y+1.35,IP.z+d.z*0.5); // desde el pecho, hacia donde mira la cámara
  l.target.position.copy(l.position).addScaledVector(d,10);l.target.updateMatrixWorld();
}

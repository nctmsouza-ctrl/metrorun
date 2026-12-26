/* Metrorunners · js/juego/vocacion-ruben.js — la ventana de los trajes. Con Rubén, quien todavía no tiene vocación (sobrevivientes.js) elige la primera; en el vestidor de PM-01
   (vestidor.js) cualquiera se cambia al traje que haga falta, para mujer o para hombre. Cada traje sube de nivel aparte (trajes-progreso.js).
   En red lo decide el servidor (sim/partidas.js) y el cambio llega con la lista de jugadores.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const OFICIO=(()=>{
  const el=document.createElement("form"),velo=document.createElement("div");
  el.id="oficio";el.className="hoja";el.hidden=true;el.setAttribute("aria-labelledby","oficioTitulo");velo.id="oficioVelo";
  el.innerHTML='<section><header><div><h2 id="oficioTitulo"></h2><p></p></div><button type="button" class="luego"><kbd class="est" data-k="Esc" data-m="B"></kbd><span></span></button></header><fieldset class="lista" aria-label="Vocación"></fieldset><div class="cuerpo"></div><div class="ficha"><h3></h3><p class="nivel"></p><p class="desc"></p><div class="opciones"><div class="figura" role="radiogroup" aria-label="Cuerpo"></div><div class="tono" id="oficioTono" role="radiogroup" aria-label="Color del traje"></div></div><p class="armas"></p><ul></ul><p class="aviso" role="status"></p><button type="submit"><kbd class="est" data-k="Enter" data-m="A"></kbd><span></span></button></div></section>';
  stage.append(el,velo);
  const lista=el.querySelector(".lista"),q=s=>el.querySelector(s),nodo=(t,txt)=>{const n=document.createElement(t);if(txt)n.textContent=txt;return n;};
  const nombra=a=>ARMAS[a].nombre[0].toLowerCase()+ARMAS[a].nombre.slice(1),primera=()=>esSobreviviente(prog.voc);
  let tono=0,sexo=null;const pintaTono=tonoTira(q(".tono"),t=>{tono=t;viste();});
  let voc="",casa=null,pedida=0; // casa: lugar del lienzo de la mochila (inventario-cuerpo.js), que se presta mientras se elige
  for(const v of VOCACIONES.flatMap(v=>v.ramas||[v])){
    const l=nodo("label"),r=nodo("input"),im=nodo("img"),s=nodo("span");
    r.type="radio";r.name="oficio";r.value=v.id;im.src=v.icono;im.alt="";s.append(nodo("b"),nodo("small"));l.style.setProperty("--voc",v.color);l.append(r,im,s);lista.append(l);
  }
  for(const [id,txt] of [["f","Mujer"],["m","Hombre"]]){const l=nodo("label"),r=nodo("input");r.type="radio";r.name="oficioCuerpo";r.value=id;l.append(r,txt);q(".figura").append(l);}
  // qué ropa de ese traje se ganó y cuál tiene elegida
  function ropa(id){const p=prog.trajes[id],m=trajeDeNivel(p?.lvl||1),n=id===prog.voc?prog.traje:p?.traje;return n?clamp(n,1,m):m;}
  const codigo=()=>trajeCodigo(ropa(voc),tono,figuraOtro(voc,sexo));
  function viste(){if(invCuerpo.K)trajePone(invCuerpo.K,codigo());}
  function nombres(){for(const i of lista.querySelectorAll("input")){const v=vocInfo(i.value),s=i.parentNode.querySelector("span"),p=prog.trajes[v.id];
    s.children[0].textContent=vocNombre(v.id,figuraOtro(v.id,sexo));s.children[1].textContent=primera()?v.rol:(v.id===prog.voc?"Lo llevas · nivel ":"Nivel ")+(p?.lvl||1);}}
  function muestra(id){
    voc=id;const v=vocInfo(id),p=prog.trajes[id],lvl=p?.lvl||1,n=ropa(id),otro=figuraOtro(id,sexo),mio=id===prog.voc,sig=CONFIG.trajes.niveles.find(k=>k>lvl),prox=habProxima(id,lvl);
    lista.querySelector('[value="'+id+'"]').checked=true;el.style.setProperty("--voc",v.color);nombres();
    q("h3").textContent=vocNombre(id,otro);q(".desc").textContent=v.desc;q(".aviso").textContent="";
    q(".nivel").textContent=primera()?"":"Traje nivel "+lvl+(lvl<CJ_.nivelMax?" · faltan "+Math.max(1,need(lvl)-(p?.xp||0))+" XP":"")+(prox?" · "+HAB[id][prox].nombre.toLowerCase()+" en el "+HAB.nivel[prox]:sig?" · ropa nueva en el "+sig:"");
    const grandes=armasMias({voc:id,base:prog.base||(primera()?id:prog.voc)}).filter(a=>a!==armaTraje(id));
    q(".armas").textContent="Trae: "+nombra(armaTraje(id))+"."+(grandes.length?" "+(primera()?"Y para ti, para siempre: ":"Siguen contigo: ")+grandes.map(nombra).join(", ")+".":"");
    q("ul").replaceChildren(...HORDEN.filter(k=>HAB[id][k]).map(k=>{const li=nodo("li"),im=nodo("img"),d=nodo("div");im.src=habIcono(id,k);im.alt="";const b=nodo("b",HAB[id][k].nombre);if(HAB.nivel[k]>lvl){li.className="porganar";b.append(nodo("small","nivel "+HAB.nivel[k]));}d.append(b,nodo("span",HLIBRO[id][k]));li.append(im,d);return li;}));
    q("[type=submit]").lastChild.textContent=mio?"Dejármelo así":"Ponerme el traje";
    tono=tonoDe(id,n,(mio?prog.tonos:p?.tonos)||[]);pintaTono(id,n,tono);
    invCuerpo.abrir(id,codigo(),armaTraje(id));invCuerpo.arma=armaTraje(id);viste();
  }
  function abrir(id){
    if(!started||paused||MJ.g||red.duelo||esDePM(prog.voc))return;
    paused=true;mouseL=false;for(const k in keys)keys[k]=false;for(const k in pressedK)delete pressedK[k];
    if(locked())document.exitPointerLock();
    const c=$("invCuerpo"),una=primera();casa={p:c.parentNode,s:c.nextSibling};q(".cuerpo").append(c);
    q("h2").textContent=una?"Elige tu vocación":"Vestidor";q("header p").textContent=una?"Rubén: «Los trajes son de los que no volvieron. Escoge el que vas a honrar».":"Cada traje trae su arma y sube de nivel aparte. Al subirlo se ganan sus habilidades.";
    q(".luego").lastChild.textContent=una?"Todavía no":"Dejar todo como está";
    sexo=prog.sexo||CONFIG.figura[prog.voc]?.hace||"f";for(const i of el.querySelectorAll("[name=oficioCuerpo]"))i.checked=i.value===sexo;
    el.hidden=false;muestra(id||(una?voc||"atleta":prog.voc));lista.querySelector("input:checked").focus();
  }
  function cerrar(){
    if(el.hidden)return;
    invCuerpo.cerrar();casa.p.insertBefore($("invCuerpo"),casa.s);el.hidden=true;paused=false;lockPtr();
  }
  // el arma del traje que se cuelga y la del que se pone. La pistola 9 mm la llevan todos: nunca se va
  const sale=()=>{const a=armaTraje(prog.voc);return a&&a!=="pistol"&&!prog.trajes[prog.voc]?.tenia?a:null;};
  const cambioArma=(id,o)=>{const a=sale(),b=armaTraje(id);return a===b?true:backpack.armaTraje(a,b,prog.trajes[id]?.bala??null,o);};
  // color y cuerpo elegidos, sobre el traje ya puesto
  function acaba(id){if(id!==voc)return;prog.sexo=sexo||prog.sexo;prog.tonos=tonosLimpio(prog.tonos);prog.tonos[ropa(id)-1]=tono;}
  // se apaga la luz un momento, y sales con el traje puesto
  function pone(id){
    if(!trajeHay(id)||id===prog.voc)return;
    velo.classList.add("on");sfx("interact");
    setTimeout(()=>{
      if(id===prog.voc)return; // llegó dos veces la misma lista
      const una=primera(),bolsa=backpack.exportState(),de=prog.trajes[prog.voc],a=sale(),b=armaTraje(id),tenia=b!=="pistol"&&a!==b&&backpack.quantity(b)>0;
      if(!una){if(a&&de)de.bala=backpack.cargador(a);const bala=a===b?de?.bala:null;cambioArma(id,{fuerza:true});trajeCambia(prog,id);
        const q=prog.trajes[id];if(tenia){q.tenia=true;q.bala=q.bala??0;}else delete q.tenia;if(bala!=null)q.bala=bala;}
      else trajeCambia(prog,id);
      acaba(id);elegirVocacion(id);if(una)backpack.importState(bolsa); // la primera vez, conserva lo que traía y suma sus armas
      habLimpia(players[0]);st.en=enMax();ZR.traje=0;cicloGuardar();
      const v=vocInfo(id),listo=()=>{velo.classList.remove("on");toast((prog.nombre?prog.nombre.toUpperCase()+" · ":"")+vocNombre(id,trajeOtro(trajeMio())).toUpperCase()+(una?"":" · NIVEL "+nivelTraje()),v.color,true);if(una)rubenDice("oficio_listo",true);VESTIDOR.pinta();};
      Promise.race([trajePone(CUERPO,trajeMio()),new Promise(r=>setTimeout(r,4000))]).then(listo,listo);
    },450);
  }
  el.addEventListener("change",e=>{if(e.target.name==="oficio")muestra(e.target.value);else if(e.target.name==="oficioCuerpo"){sexo=e.target.value;const t=tono;muestra(voc);tono=t;pintaTono(voc,ropa(voc),t);viste();}});
  el.addEventListener("submit",e=>{
    e.preventDefault();const id=voc;
    if(id===prog.voc){acaba(id);saveProg();trajePone(CUERPO,trajeMio());cicloGuardar();VESTIDOR.pinta();cerrar();return;}
    if(!primera()&&!cambioArma(id,{probar:true})){q(".aviso").textContent="No te cabe "+nombra(armaTraje(id))+": deja algo en el alijo y vuelve.";return;}
    cerrar();
    if(!enRed)pone(id);else if(red.ws?.readyState===1&&performance.now()-pedida>1500){pedida=performance.now();red.ws.send(JSON.stringify({t:"c",c:[],o:id}));}
  });
  q(".luego").addEventListener("click",cerrar);
  addEventListener("keydown",e=>{ // con la ventana abierta, ninguna otra tecla del juego responde
    if(el.hidden)return;
    e.stopImmediatePropagation();
    if(e.code==="Escape"&&!e.repeat){e.preventDefault();cerrar();}
    else if(e.code==="Enter"&&e.target.type==="radio"){e.preventDefault();el.requestSubmit();}
  },true);
  return {abrir,cerrar,pone,muestra,get abierto(){return!el.hidden;}};
})();
// junto a Rubén, y solo mientras no tengas vocación
function oficioInstalar(L){
  const q=CONFIG.ruben;L.push({x:q.x,y:q.y+0.3,z:q.z,r:q.r,height:2.2,propia:true,txt:"HABLAR CON RUBÉN · ELEGIR VOCACIÓN",si:()=>esSobreviviente(prog.voc)&&!introActiva(INT.p)&&!(BTV.verT>=0),fn:()=>OFICIO.abrir()});
}
// recién llegado al refugio, y cuando terminó de preguntar por la cuadrilla, Rubén te llama
let oficioT=0;
function updOficio(dt){
  if(!started||paused||!esSobreviviente(prog.voc)||escenas.current==="superficie"||introActiva(INT.p)||INT.lleg>=0&&INT.lleg<INT_LLEGA_FIN){oficioT=0;return;}
  if((oficioT+=dt)>2&&!["oficio_ven","oficio_aqui"].some(k=>RUBEN_RADIO.dichas.has(k)))rubenDice(rubenAqui()===1?"oficio_aqui":"oficio_ven"); // si ya estás con él, no te llama
}

/* Metrorunners · js/juego/vocacion-ruben.js — la ventana de los trajes. Se abre en el vestidor de PM-01 (vestidor.js): quien todavía no tiene vocación (sobrevivientes.js)
   elige ahí la primera, y después cualquiera se cambia al traje que haga falta, para mujer o para hombre. Cada traje sube de nivel aparte (trajes-progreso.js).
   En red lo decide el servidor (sim/partidas.js) y el cambio llega con la lista de jugadores.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const OFICIO=(()=>{
  const el=document.createElement("form"),velo=document.createElement("div");
  el.id="oficio";el.className="hoja";el.hidden=true;el.setAttribute("aria-labelledby","oficioTitulo");velo.id="oficioVelo";
  el.innerHTML='<section><header><div><h2 id="oficioTitulo"></h2><p></p></div><button type="button" class="luego"><kbd class="est" data-k="Esc" data-m="B"></kbd><span></span></button></header><fieldset class="lista" aria-label="Vocación"></fieldset><div class="cuerpo"></div><div class="ficha"><h3></h3><p class="nivel"></p><p class="de"></p><p class="desc"></p><div class="opciones"><div class="figura" role="radiogroup" aria-label="Cuerpo"></div><div class="tono" id="oficioTono" role="radiogroup" aria-label="Color del traje"></div></div><p class="armas"></p><ul></ul><p class="aviso" role="status"></p><button type="submit"><kbd class="est" data-k="Enter" data-m="A"></kbd><span></span></button></div></section>';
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
    q("h3").textContent=vocNombre(id,otro);q(".desc").textContent=v.desc;q(".de").textContent=REC_TRAJE[id]||"Nadie alcanzó a estrenarlo.";q(".aviso").textContent="";
    q(".nivel").textContent=primera()?"":"Traje nivel "+lvl+(lvl<CJ_.nivelMax?" · faltan "+Math.max(1,need(lvl)-(p?.xp||0))+" XP":"")+(prox?" · "+HAB[id][prox].nombre.toLowerCase()+" en el "+HAB.nivel[prox]:sig?" · ropa nueva en el "+sig:"");
    const baja=armaTraje(id),grandes=armasMias({voc:id,base:prog.base||(primera()?id:prog.voc)}).filter(a=>a!==baja&&(primera()||lleva(a)));
    const falta=!primera()&&!lleva(baja)&&(mio||baja==="pistol"||p?.sin&&guardada(baja)); // no viene con el traje: la dejó
    q(".armas").textContent=(falta?"Sin su arma: "+nombra(baja)+(guardada(baja)?", en el alijo.":"."):"Trae: "+nombra(baja)+".")+(grandes.length?" "+(primera()?"Y para ti, para siempre: ":"Siguen contigo: ")+grandes.map(nombra).join(", ")+".":"");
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
    q("h2").textContent=una?"Busca tu traje":"Vestidor";q("header p").textContent=una?"Los trajes son de los que no volvieron. Puedes cambiarte cuando quieras.":"Cada traje trae su arma y sube de nivel aparte. Al subirlo se ganan sus habilidades.";
    q(".luego").lastChild.textContent=una?"Todavía no":"Dejar todo como está";
    sexo=prog.sexo||CONFIG.figura[prog.voc]?.hace||"f";for(const i of el.querySelectorAll("[name=oficioCuerpo]"))i.checked=i.value===sexo;
    el.hidden=false;muestra(id||(una?voc||"atleta":prog.voc));lista.querySelector("input:checked").focus();
  }
  function cerrar(){
    if(el.hidden)return;
    invCuerpo.cerrar();casa.p.insertBefore($("invCuerpo"),casa.s);el.hidden=true;paused=false;lockPtr();
  }
  // el arma del traje que se cuelga y la del que se pone: si la dejó en el alijo, allá sigue (trajes-progreso.js)
  const lleva=a=>backpack.quantity(a)>0,guardada=a=>(ciclo.alijo.stock[a]||0)>0;
  const cambioArma=(id,o,C=trajeArmas(prog,id,lleva,guardada))=>C.igual||backpack.armaTraje(C.sale,C.entra,prog.trajes[id]?.bala??null,o);
  const anota=(q,d)=>{for(const k in d)if(d[k])q[k]=true;else delete q[k];};
  // color y cuerpo elegidos, sobre el traje ya puesto
  function acaba(id){if(id!==voc)return;prog.sexo=sexo||prog.sexo;prog.tonos=tonosLimpio(prog.tonos);prog.tonos[ropa(id)-1]=tono;}
  // se apaga la luz un momento, y sales con el traje puesto
  function pone(id){
    if(!trajeHay(id)||id===prog.voc)return;
    velo.classList.add("on");sfx("interact");
    setTimeout(()=>{
      if(id===prog.voc)return; // llegó dos veces la misma lista
      const una=primera(),bolsa=backpack.exportState(),de=prog.trajes[prog.voc];
      if(!una){const C=trajeArmas(prog,id,lleva,guardada),bala=C.igual?backpack.cargador(C.entra):null;
        if(de){if(C.sale)de.bala=backpack.cargador(C.sale);else if(C.igual&&!de.tenia)de.bala=bala;anota(de,C.de);if(de.sin)delete de.bala;}
        cambioArma(id,{fuerza:true},C);trajeCambia(prog,id);const q=prog.trajes[id];anota(q,C.a);
        if(q.tenia)q.bala=q.bala??0;else if(bala!=null)q.bala=bala;}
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
// quien entra al refugio sin oficio y sin pasar por la llegada (la sala de un amigo, o se la saltó): Rubén le muestra los trajes
let oficioT=0;
function updOficio(dt){
  if(!started||paused||!esSobreviviente(prog.voc)||escenas.current==="superficie"||introActiva(INT.p)||introLlegando()){oficioT=0;return;}
  if((oficioT+=dt)>2&&!RUBEN_RADIO.dichas.has("oficio_aqui")){rubenDice("oficio_aqui");toast("LOS TRAJES ESTÁN EN EL VESTIDOR, DETRÁS DEL VENTILADOR","#e8d9b0",true);}
}

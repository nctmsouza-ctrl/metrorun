/* Metrorunners · js/juego/vocacion-ruben.js — en PM-01, Rubén te ofrece las vocaciones: eliges una, te pones su traje y recibes sus armas y habilidades.
   Solo para quien todavía no tiene (sobrevivientes.js). En red lo decide el servidor (sim/partidas.js) y el cambio llega con la lista de jugadores.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const OFICIO=(()=>{
  const el=document.createElement("form"),velo=document.createElement("div");
  el.id="oficio";el.hidden=true;el.setAttribute("aria-labelledby","oficioTitulo");velo.id="oficioVelo";
  el.innerHTML='<section class="lona"><header><h2 id="oficioTitulo" class="cinta">Elige tu vocación</h2><p>Rubén: «Los trajes son de los que no volvieron. Escoge el que vas a honrar».</p></header><fieldset aria-label="Vocación"></fieldset><div class="cuerpo"></div><div class="ficha"><h3></h3><p class="desc"></p><div class="tono" id="oficioTono" role="radiogroup" aria-label="Color del traje"></div><p class="armas"></p><ul></ul><button type="submit">Ponerme el traje</button><button type="button" class="luego">Todavía no</button></div></section>';
  stage.append(el,velo);
  const lista=el.querySelector("fieldset"),q=s=>el.querySelector(s),nodo=(t,txt)=>{const n=document.createElement(t);if(txt)n.textContent=txt;return n;};
  let tono=0;const pintaTono=tonoTira(q(".tono"),t=>{tono=t;if(invCuerpo.K)trajePone(invCuerpo.K,trajeCodigo(1,t));}); // el color de su primer traje
  let voc="",casa=null,pedida=0; // casa: lugar del lienzo de la mochila (inventario-cuerpo.js), que se presta mientras se elige
  for(const v of VOCACIONES.flatMap(v=>v.ramas||[v])){
    const l=nodo("label"),r=nodo("input"),im=nodo("img"),s=nodo("span",v.nombre);
    r.type="radio";r.name="oficio";r.value=v.id;im.src=v.icono;im.alt="";s.append(nodo("small",v.rol));l.style.setProperty("--voc",v.color);l.append(r,im,s);lista.append(l);
  }
  function muestra(id){
    voc=id;const v=vocInfo(id),armas=armasDe(id);
    lista.querySelector('[value="'+id+'"]').checked=true;el.style.setProperty("--voc",v.color);
    q("h3").textContent=v.nombre;q(".desc").textContent=v.desc;
    q(".armas").textContent="Armas: "+armas.map(a=>ARMAS[a].nombre[0].toLowerCase()+ARMAS[a].nombre.slice(1)).join(" y ")+".";
    q("ul").replaceChildren(...HRAN.slice(1).map(k=>{const li=nodo("li"),im=nodo("img"),d=nodo("div");im.src=habIcono(id,k);im.alt="";d.append(nodo("b",HAB[id][k].nombre),nodo("span",HLIBRO[id][k]));li.append(im,d);return li;}));
    if(tono&&!tonoVale(id,tono))tono=0;pintaTono(id,1,tono);invCuerpo.abrir(id,trajeCodigo(1,tono),armas[0]);if(invCuerpo.K)trajePone(invCuerpo.K,trajeCodigo(1,tono));
  }
  function abrir(){
    if(!started||paused||!esSobreviviente(prog.voc)||MJ.g||red.duelo)return;
    paused=true;mouseL=false;for(const k in keys)keys[k]=false;for(const k in pressedK)delete pressedK[k];
    if(locked())document.exitPointerLock();
    const c=$("invCuerpo");casa={p:c.parentNode,s:c.nextSibling};q(".cuerpo").append(c);
    el.hidden=false;muestra(voc||"atleta");lista.querySelector("input:checked").focus();
  }
  function cerrar(){
    if(el.hidden)return;
    invCuerpo.cerrar();casa.p.insertBefore($("invCuerpo"),casa.s);el.hidden=true;paused=false;lockPtr();
  }
  // se apaga la luz un momento, y sales con el traje puesto
  function pone(id){
    if(!esSobreviviente(prog.voc)||!vocInfo(id)||esSobreviviente(id))return;
    velo.classList.add("on");sfx("interact");
    setTimeout(()=>{
      prog.tonos=[tono,0,0,0];const bolsa=backpack.exportState();elegirVocacion(id);backpack.importState(bolsa); // conserva lo que traía y suma las armas de la vocación
      st.en=enMax();HB.ult=0;cicloGuardar();
      const v=vocInfo(id),listo=()=>{velo.classList.remove("on");toast((prog.nombre?prog.nombre.toUpperCase()+" · ":"")+v.nombre.toUpperCase(),v.color,true);rubenDice("oficio_listo",true);};
      Promise.race([trajePone(CUERPO,trajeMio()),new Promise(r=>setTimeout(r,4000))]).then(listo,listo);
    },450);
  }
  el.addEventListener("change",e=>{if(e.target.name==="oficio")muestra(e.target.value);});
  el.addEventListener("submit",e=>{
    e.preventDefault();const id=voc;cerrar();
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
  const q=CONFIG.ruben;L.push({x:q.x,y:q.y+0.3,z:q.z,r:q.r,height:2.2,propia:true,txt:"HABLAR CON RUBÉN · ELEGIR VOCACIÓN",si:()=>esSobreviviente(prog.voc)&&!introActiva(INT.p),fn:()=>OFICIO.abrir()});
}
// recién llegado al refugio, y cuando terminó de preguntar por la cuadrilla, Rubén te llama
let oficioT=0;
function updOficio(dt){
  if(!started||paused||!esSobreviviente(prog.voc)||escenas.current==="superficie"||introActiva(INT.p)||INT.lleg>=0&&INT.lleg<INT_LLEGA_FIN){oficioT=0;return;}
  if((oficioT+=dt)>2&&!["oficio_ven","oficio_aqui"].some(k=>RUBEN_RADIO.dichas.has(k)))rubenDice(rubenAqui()===1?"oficio_aqui":"oficio_ven"); // si ya estás con él, no te llama
}

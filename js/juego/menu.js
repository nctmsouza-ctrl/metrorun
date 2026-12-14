/* Metrorunners · js/juego/menu.js — pantalla de inicio: Jugar solo / Crear partida / Unirse y elección de vocación sobre la escena 3D de la cuadrilla (inicio-escena.js).
   La vocación elegida es una sola para todos los modos: queda en prog.voc (js/juego/estado.js) y viste el cuerpo del jugador.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* la escena 3D de fondo y la vista de la vocación elegida están en js/juego/inicio-escena.js (vistaPrevia) */
{
  const lista=$("eligeLista"),form=$("elige"),menu=$("menuInicio"),ip=$("redIp"),cod=$("redCod"),vista=$("vista");
  const TITULO={solo:"JUGAR SOLO",crear:"NUEVA PARTIDA",duelo:"DUELO",unirse:"UNIRSE A UN AMIGO"};
  const BOTON={solo:"EMPEZAR",crear:"EMPEZAR",duelo:"CREAR DUELO",unirse:"ENTRAR"};
  let modo="solo",previo={};
  try{previo=JSON.parse(localStorage.getItem("cv_red")||"null")||{};}catch(e){}

  // opciones: una por vocación; la Artista además elige rama
  const opcion=(v,grupo,padre)=>{
    const l=document.createElement("label"),r=document.createElement("input"),i=document.createElement("img"),s=document.createElement("span");
    r.type="radio";r.name=grupo;r.value=v.id;i.src=v.icono;i.alt="";s.textContent=v.nombre;
    l.className=v.id;l.append(r,i,s);padre.append(l);
    return r;
  };
  for(const v of VOCACIONES)opcion(v,"vocacion",lista);
  function mostrar(id){ // id: vocación o rama
    const v=vocInfo(id),base=v.padre||v;
    elegirVocacion(v.id);
    lista.querySelector(`input[value="${base.id}"]`).checked=true;
    form.style.setProperty("--voc",v.color);
    $("eligeNombre").textContent=base.nombre;
    $("eligeDesc").textContent=v.desc;
    $("eligeHab").textContent="Armas propias: "+armasDe(v.id).map(a=>ARMAS[a].nombre[0].toLowerCase()+ARMAS[a].nombre.slice(1)).join(" y ")+". "+habTexto(v.id);
    const R=$("eligeRamas");
    R.replaceChildren();R.hidden=!base.ramas;
    if(base.ramas)for(const r of base.ramas)opcion(r,"rama",R).checked=r.id===v.id;
    vistaPrevia.elegir(v.id);
    // trajes ganados: se elige cuál llevar; el último ganado se pone solo
    const G=$("eligeTraje"),hay=trajeDeNivel(prog.lvl);G.hidden=hay<2;G.replaceChildren();
    for(let n=1;hay>1&&n<=hay;n++){const l=document.createElement("label"),r=document.createElement("input"),s=document.createElement("span");
      r.type="radio";r.name="traje";r.value=n;r.checked=n===trajeMio();s.textContent=trajeNombre(v.id,n);l.append(r,s);G.append(l);}
  }
  form.addEventListener("change",e=>{
    if(e.target.name==="traje"){const n=+e.target.value;prog.traje=n===trajeDeNivel(prog.lvl)?null:n;saveProg();trajePone(CUERPO,n);trajePone(vistaPrevia.K,n);return;}
    if(e.target.name==="rama")mostrar(e.target.value);
    else if(e.target.name==="vocacion")mostrar(e.target.value==="artista"?previo.rama||"grafitera":e.target.value);
    else return;
    if(vocInfo(prog.voc).padre){previo.rama=prog.voc;recordar();}
    // al rearmar las ramas el foco se pierde: se devuelve a la elegida
    if(e.target.name==="rama")$("eligeRamas").querySelector("input:checked")?.focus();
  });
  const recordar=()=>{try{localStorage.setItem("cv_red",JSON.stringify(previo));}catch(e){}};

  // quien abrió el juego desde la dirección del anfitrión ya la tiene puesta
  const local=location.protocol==="file:"||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  ip.value=local?previo.ip||"":location.origin;
  function abrir(m){
    modo=m;
    $("eligeTitulo").textContent=TITULO[m];$("eligeEntrar").textContent=BOTON[m];
    $("redDatos").hidden=m!=="unirse";
    menu.hidden=true;form.hidden=false;redMensaje("");
    progNuevo();mostrar(prog.voc);vistaPrevia.modo("elige");
    if(m==="unirse"&&!ip.value)ip.focus();else lista.querySelector("input:checked").focus();
  }
  $("irSolo").addEventListener("click",()=>abrir("solo"));
  $("redCrear").addEventListener("click",()=>abrir("crear"));
  $("redDuelo").addEventListener("click",()=>abrir("duelo"));
  $("redUnirse").addEventListener("click",()=>abrir("unirse"));
  // un solo modo: todo se juega en una partida a la que pueden entrar amigos. Sin servidor (archivo abierto directo, o ?solo en las pruebas) queda el juego local
  const sinServidor=location.protocol==="file:"||new URLSearchParams(location.search).has("solo");
  $("irSolo").hidden=!sinServidor;$("redDuelo").hidden=sinServidor;
  $("continueBtn").addEventListener("click",()=>{if(sinServidor)startGame(true);else redConectar("crear",redDireccion(location.origin),"",prog.voc,true);});
  $("eligeVolver").addEventListener("click",()=>{
    if(red.ws){red.ws.onclose=null;red.ws.close();red.ws=null;}
    progVolver();trajePone(CUERPO,trajeMio());form.hidden=true;menu.hidden=false;vistaPrevia.cerrar();
  });
  form.addEventListener("submit",e=>{
    e.preventDefault();
    if(modo==="solo"){partidaNueva();startGame(false);return;}
    // si pegó el enlace de invitación completo, el código viene adentro
    const enlace=ip.value.match(/[?&]unirse=(\w{4})/i);
    if(modo==="unirse"&&enlace)cod.value=enlace[1].toUpperCase();
    const dir=redDireccion(modo==="unirse"?ip.value:location.protocol==="file:"?"127.0.0.1":location.origin);
    if(!dir){redMensaje("Escribe la dirección que te pasó tu amigo, por ejemplo 25.10.20.30");ip.focus();return;}
    if(modo==="unirse"){previo.ip=ip.value.trim();recordar();}
    redConectar(modo==="unirse"?modo:"crear",dir,modo==="unirse"?cod.value.trim():"",prog.voc,false,modo==="duelo"||modo==="crear"&&dueloPide());
  });

  // arrastrar para girar al personaje
  vista.addEventListener("pointerdown",e=>{if(vistaPrevia.fase!=="elige")return;vistaPrevia.arrastre=e.clientX;vista.setPointerCapture(e.pointerId);});
  vista.addEventListener("pointermove",e=>{if(vistaPrevia.arrastre!==null&&vistaPrevia.s){vistaPrevia.s.face+=(e.clientX-vistaPrevia.arrastre)*0.012;vistaPrevia.arrastre=e.clientX;}});
  for(const ev of ["pointerup","pointercancel"])vista.addEventListener(ev,()=>{vistaPrevia.arrastre=null;vistaPrevia.quieto=2.5;}); // tras soltar, espera antes de volver a girar sola

  /* ---- invitar: direcciones del anfitrión, con botón para copiar ---- */
  async function copiar(texto){
    try{await navigator.clipboard.writeText(texto);return true;}catch(e){}
    const t=document.createElement("textarea"); // en http:// con IP el navegador no da acceso directo al portapapeles
    t.value=texto;$("invita").append(t);t.select();
    let ok=false;try{ok=document.execCommand("copy");}catch(e){}
    t.remove();return ok;
  }
  window.listarInvita=()=>{
    const L=$("invitaLista");
    L.replaceChildren();
    for(const {ip:d,url:base,tipo,nota} of red.ips){
      const li=document.createElement("li"),div=document.createElement("div"),b=document.createElement("b"),s=document.createElement("small"),a=document.createElement("code"),c=document.createElement("button");
      const url=(base||"http://"+d+":"+red.puerto)+"/?unirse="+red.codigo;
      b.textContent=tipo;s.textContent=nota;a.textContent=url;c.type="button";c.textContent="Copiar";
      c.addEventListener("click",async()=>{c.textContent=await copiar(url)?"Copiado":"Cópialo a mano";setTimeout(()=>{c.textContent="Copiar";},1800);});
      div.append(b,s,a);li.append(div,c);L.append(li);
    }
    if(!red.ips.length)L.textContent="Este PC no está conectado a ninguna red.";
  };
  window.abrirInvita=()=>{
    listarInvita();
    $("invitaCodigo").textContent=red.codigo;
    for(const k in keys)keys[k]=false;
    paused=true;$("invita").hidden=false;
    if(document.pointerLockElement)document.exitPointerLock();
    $("invitaCerrar").focus();
  };
  const cerrarInvita=()=>{$("invita").hidden=true;paused=false;lockPtr();};
  $("invitaCerrar").addEventListener("click",cerrarInvita);
  addEventListener("keydown",e=>{if(e.code==="Escape"&&!$("invita").hidden){e.stopImmediatePropagation();cerrarInvita();}},true);
  $("invitar").addEventListener("click",()=>{panel.classList.remove("on");abrirInvita();});
  document.addEventListener("pointerlockchange",()=>{if(!$("invita").hidden&&document.pointerLockElement)document.exitPointerLock();});
  $("redRecargar").addEventListener("click",()=>{location.href=location.pathname;});

  vistaPrevia.modo("portada");vistaPrevia.abrir();

  // enlace de invitación: /?unirse=CÓDIGO abre directo la pantalla de unirse, ya llena
  const invitado=new URLSearchParams(location.search).get("unirse");
  if(invitado!==null&&!local){cod.value=invitado.slice(0,4).toUpperCase();abrir("unirse");}
}

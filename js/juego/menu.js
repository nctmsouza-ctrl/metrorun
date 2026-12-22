/* Metrorunners · js/juego/menu.js — pantalla de inicio (Continuar, Nueva partida, Unirse, Duelo, Ajustes), elección de vocación sobre la escena 3D
   de la cuadrilla (inicio-escena.js) e invitación a la sala. Con mando y flechas se mueve en menu-mando.js. Esc siempre vuelve atrás.
   Lo elegido queda en prog.voc y prog.nombre (js/juego/estado.js) y viste el cuerpo del jugador; para la próxima vez se recuerda en cv_red.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* la escena 3D de fondo y la vista de la vocación elegida están en js/juego/inicio-escena.js (vistaPrevia) */
{
  const lista=$("eligeLista"),form=$("elige"),menu=$("menuInicio"),ip=$("redIp"),vista=$("vista");
  const TITULO={solo:"Nueva partida",crear:"Nueva partida",duelo:"Duelo",unirse:"Unirse"};
  const BOTON={solo:"Empezar",crear:"Empezar",duelo:"Crear duelo",unirse:"Entrar"};
  let modo="solo",previo={};
  const recordar=()=>{try{localStorage.setItem("cv_red",JSON.stringify(previo));}catch(e){}};
  try{previo=JSON.parse(localStorage.getItem("cv_red")||"null")||{};}catch(e){}

  // opciones: una por vocación; la Artista además elige rama
  const opcion=(v,grupo,padre)=>{
    const l=document.createElement("label"),r=document.createElement("input"),i=document.createElement("img"),s=document.createElement("span");
    r.type="radio";r.name=grupo;r.value=v.id;i.src=v.icono;i.alt="";s.textContent=v.nombre;
    if(grupo==="vocacion"){const q=document.createElement("small");q.textContent=v.rol;s.append(q);}
    l.className=v.id;l.append(r,i,s);padre.append(l);
    return r;
  };
  // normal: mujer u hombre, y el nombre; la vocación se elige después, con Rubén en PM-01. En el duelo (y con ?vocacion o ?solo, para probar) se va directo a la vocación
  const q0=new URLSearchParams(location.search),directo=q0.has("vocacion")||q0.has("solo"),como=$("eligeTuNombre");let oficio=null;
  function listar(o){
    if(oficio===o)return;oficio=o;
    lista.querySelectorAll("label").forEach(l=>l.remove());lista.querySelector("legend").textContent=o?"Vocación":"Quién eres";
    for(const v of o?VOCACIONES:CONFIG.sobrevivientes)opcion(o?v:{...v,nombre:v.opcion},"vocacion",lista);
    $("eligeComo").hidden=o;$("eligeTraje").hidden=!o;
  }
  const mia=()=>oficio?previo.voc||(esSobreviviente(prog.voc)?"veterinario":prog.voc):SOBREV.has(previo.quien)?previo.quien:"vecina";
  function mostrar(id){ // id: vocación o rama
    const v=vocInfo(id),base=v.padre||v;
    elegirVocacion(v.id);
    lista.querySelector(`input[value="${base.id}"]`).checked=true;
    form.style.setProperty("--voc",v.color);
    $("eligeNombre").textContent=base.nombre;
    $("eligeDesc").textContent=v.desc;
    $("eligeHab").textContent="Armas propias: "+armasDe(v.id).map(a=>ARMAS[a].nombre[0].toLowerCase()+ARMAS[a].nombre.slice(1)).join(" y ")+". "+habTexto(v.id);
    if(!oficio){$("eligeNombre").textContent=v.opcion;$("eligeHab").textContent="Llevas el filtro y la credencial de Elisa. Tu vocación, el traje y las armas los eliges con Rubén, en el metro.";$("eligeRamas").hidden=true;vistaPrevia.elegir(v.id);previo.quien=v.id;recordar();return;}
    previo.voc=v.id;recordar();
    const R=$("eligeRamas");
    R.replaceChildren();R.hidden=!base.ramas;
    if(base.ramas)for(const r of base.ramas)opcion(r,"rama",R).checked=r.id===v.id;
    vistaPrevia.elegir(v.id);
    // los cuatro trajes: se elige entre los ganados; los demás dicen en qué nivel se abren
    const G=$("eligeTraje"),hay=trajeDeNivel(prog.lvl);G.replaceChildren();
    CONFIG.trajes.niveles.forEach((nivel,i)=>{const n=i+1,l=document.createElement("label"),r=document.createElement("input"),s=document.createElement("span");
      r.type="radio";r.name="traje";r.value=n;r.checked=n===trajeMio();r.disabled=n>hay;s.textContent=trajeNombre(v.id,n);l.append(r,s);
      if(n>hay){const q=document.createElement("small");q.textContent="nivel "+nivel;l.append(q);}
      G.append(l);});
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

  const archivo=location.protocol==="file:",local=archivo||/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const aqui=archivo?"127.0.0.1":location.origin;
  // sala: código que venía en el enlace de invitación. Ya se sabe a dónde entrar, así que el campo no se muestra
  function abrir(m,sala=""){
    modo=form.dataset.modo=m;
    $("eligeTitulo").textContent=sala?"Sala "+sala:TITULO[m];$("eligeEntrar").textContent=BOTON[m];
    $("redDatos").hidden=m!=="unirse"||!!sala;ip.value=sala;
    menu.hidden=true;form.hidden=false;redMensaje("");
    progNuevo();listar(m==="duelo"||directo||dueloPide());como.value=prog.nombre=nombreLimpio(DIVIDIDA==="mando"?"":previo.nombre||"");mostrar(mia());vistaPrevia.modo("elige");
    if(!oficio)como.focus();else if(m==="unirse"&&!sala)ip.focus();else lista.querySelector("input:checked").focus();
  }
  const primero=()=>[...menu.querySelectorAll("nav button")].find(b=>!b.hidden).focus({preventScroll:true});
  function volver(){
    if(red.ws){red.ws.onclose=null;red.ws.close();red.ws=null;}
    progVolver();elegirVocacion(prog.voc);form.hidden=true;menu.hidden=false;vistaPrevia.cerrar();primero();
  }
  $("irSolo").addEventListener("click",()=>abrir("solo"));
  $("redCrear").addEventListener("click",()=>abrir("crear"));
  $("redDuelo").addEventListener("click",()=>abrir("duelo"));
  $("redUnirse").addEventListener("click",()=>abrir("unirse"));
  $("irAjustes").addEventListener("click",()=>togglePanel());
  // un solo modo: todo se juega en una sala a la que pueden entrar amigos. Sin servidor (archivo abierto directo, o ?solo en las pruebas) queda el juego local
  const sinServidor=archivo||new URLSearchParams(location.search).has("solo");
  $("irSolo").hidden=!sinServidor;$("redCrear").hidden=$("redDuelo").hidden=sinServidor;
  $("irDividida").hidden=sinServidor||window.parent!==window;$("irDividida").addEventListener("click",()=>{location.href="/dividida";}); // dividida.html: dos jugadores de la sala, uno por mitad
  panel.querySelector('[data-sec="movimiento"]').hidden=!sinServidor;
  $("continueBtn").addEventListener("click",()=>{if(sinServidor)startGame(true);else redConectar("crear",redDireccion(location.origin),"",prog.voc,true);});
  $("eligeVolver").addEventListener("click",volver);
  addEventListener("keydown",e=>{
    if(started||e.code!=="Escape"||e.repeat)return;
    if(panel.classList.contains("on"))togglePanel();else if(!form.hidden)volver();
  });
  form.addEventListener("submit",e=>{
    e.preventDefault();
    prog.nombre=nombreLimpio(como.value);if(prog.nombre){previo.nombre=prog.nombre;recordar();}
    else if(!oficio)prog.nombre=DIVIDIDA==="mando"?"Invitado":"Sobreviviente"; // el que juega con mando no tiene cómo escribir
    if(modo==="solo"){if(introPide()!=="prueba"&&!luzPide()&&!conPide())partidaNueva();startGame(false);return;}
    if(modo!=="unirse"){redConectar("crear",redDireccion(aqui),"",prog.voc,false,modo==="duelo"||dueloPide());return;}
    // un código solo se busca en el servidor de esta página; en la copia propia del juego, en el último al que se entró
    const base=local&&previo.ip||aqui,texto=ip.value.trim(),inv=texto||local?redInvitacion(texto,base):{dir:redDireccion(base),codigo:""};
    if(!inv){redMensaje("Pega la invitación o escribe el código de 4 letras.",true);ip.focus();return;}
    redConectar("unirse",inv.dir,inv.codigo,prog.voc);
  });

  window.menuOficio=()=>{listar(true);mostrar(mia());lista.querySelector("input:checked").focus();}; // la sala era un duelo: ahí sí hay que llegar con vocación
  window.redEntro=dir=>{previo.ip=dir.replace(/^ws/,"http").replace(/\/red$/,"");recordar();}; // solo se recuerda el servidor al que se logró entrar

  // arrastrar para girar al personaje
  vista.addEventListener("pointerdown",e=>{if(vistaPrevia.fase!=="elige")return;vistaPrevia.arrastre=e.clientX;vista.setPointerCapture(e.pointerId);});
  vista.addEventListener("pointermove",e=>{if(vistaPrevia.arrastre!==null&&vistaPrevia.s){vistaPrevia.s.face+=(e.clientX-vistaPrevia.arrastre)*0.012;vistaPrevia.arrastre=e.clientX;}});
  for(const ev of ["pointerup","pointercancel"])vista.addEventListener(ev,()=>{vistaPrevia.arrastre=null;vistaPrevia.quieto=2.5;}); // tras soltar, espera antes de volver a girar sola

  /* ---- invitar: el código a la vista y una invitación lista para pegar en el chat ---- */
  async function copiar(texto){
    try{await navigator.clipboard.writeText(texto);return true;}catch(e){}
    const t=document.createElement("textarea"),foco=document.activeElement; // en http:// con IP el navegador no da acceso directo al portapapeles
    t.value=texto;$("invita").append(t);t.select();
    let ok=false;try{ok=document.execCommand("copy");}catch(e){}
    t.remove();foco?.focus();return ok;
  }
  const enlace=r=>(r.url||"http://"+r.ip+":"+red.puerto)+"/?sala="+red.codigo;
  const invitacion=r=>"Metrorunners · sala "+red.codigo+" · "+enlace(r); // la entiende redInvitacion (red.js)
  async function copiaEn(b,r){
    const antes=b.dataset.dice||(b.dataset.dice=b.textContent),ok=await copiar(invitacion(r));
    b.textContent=ok?"Copiada":"Cópiala a mano";setTimeout(()=>{b.textContent=b.dataset.dice=antes;},1800);
    return ok;
  }
  window.listarInvita=()=>{
    const L=$("invitaLista"),b=$("invitaCopiar"),[r]=red.ips; // la primera es la que sirve desde más lejos: túnel, Hamachi… (direcciones, sim/partidas.js)
    b.hidden=!r;b.textContent=b.dataset.dice="Copiar invitación"+(r?" · "+r.tipo:"");
    L.replaceChildren();
    for(const q of red.ips){
      const li=document.createElement("li"),div=document.createElement("div"),n=document.createElement("b"),s=document.createElement("small"),a=document.createElement("code");
      n.textContent=q.tipo;s.textContent=q.nota;a.textContent=enlace(q);div.append(n,s,a);li.append(div);
      if(q!==r){const c=document.createElement("button");c.type="button";c.textContent="Copiar";c.addEventListener("click",()=>copiaEn(c,q));li.append(c);}
      L.append(li);
    }
    if(!r)L.textContent="Este PC no está conectado a ninguna red.";
  };
  window.abrirInvita=()=>{
    listarInvita();
    $("invitaCodigo").textContent=red.codigo;$("invitaNota").hidden=!local;
    for(const k in keys)keys[k]=false;
    paused=true;$("invita").hidden=false;
    if(document.pointerLockElement)document.exitPointerLock();
    $(red.ips.length?"invitaCopiar":"invitaCerrar").focus();
  };
  const cerrarInvita=()=>{$("invita").hidden=true;paused=false;lockPtr();};
  $("invitaCopiar").addEventListener("click",async()=>{if(await copiaEn($("invitaCopiar"),red.ips[0]))$("invitaCerrar").focus();}); // copiada, Enter ya es "Jugar"
  $("invitaCerrar").addEventListener("click",cerrarInvita);
  addEventListener("keydown",e=>{if(e.code==="Escape"&&!$("invita").hidden){e.stopImmediatePropagation();cerrarInvita();}},true);
  $("invitar").addEventListener("click",()=>{panel.classList.remove("on");abrirInvita();});
  document.addEventListener("pointerlockchange",()=>{if(!$("invita").hidden&&document.pointerLockElement)document.exitPointerLock();});
  $("redRecargar").addEventListener("click",()=>{location.href=location.pathname+(DIVIDIDA?"?dividida="+DIVIDIDA:"");});

  vistaPrevia.modo("portada");vistaPrevia.abrir();

  // enlace de invitación: /?sala=CÓDIGO (o ?unirse=, el de antes) va directo a elegir vocación; con Entrar ya se está en la sala
  const q=new URLSearchParams(location.search),sala=(q.get("sala")||q.get("unirse")||"").slice(0,4).toUpperCase();
  if(sala&&!sinServidor)abrir("unirse",sala);else primero();
}

/* Metrorunners · js/juego/menu-mando.js — menús con mando y con flechas: cruceta o palanca izquierda mueven el foco hacia ese lado, A aprieta y B es Esc.
   Sirve en la pantalla de inicio, Ajustes, el libro, Invitar y la conexión perdida; la mochila y el mapa tienen lo suyo.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const MENU_NAV=(()=>{
  // la ventana que está encima de todo; null: se está jugando
  function capa(){
    if(!$("redCaida").hidden)return $("redCaida");
    if(LIBRO.abierto)return $("libro");
    if(OFICIO.abierto)return $("oficio");
    if(TABLERO.abierto)return $("tablero");
    if(!$("invita").hidden)return $("invita");
    if(panel.classList.contains("on"))return panel;
    return started?null:$("elige").hidden?$("menuInicio"):$("elige");
  }
  const caja=e=>(e.type==="radio"?e.closest("label"):e).getBoundingClientRect(); // los radios van escondidos dentro de su etiqueta
  const separa=(a0,a1,b0,b1)=>Math.max(0,b0-a1,a0-b1);
  function mueve(dx,dy){
    const c=capa();if(!c)return;
    const a=document.activeElement,L=[...c.querySelectorAll("button,input,select")].filter(e=>!e.disabled&&e.getClientRects().length);
    if(!c.contains(a)||a===c){L[0]?.focus();return;}
    if(dx&&a.type==="range"){dx>0?a.stepUp():a.stepDown();a.dispatchEvent(new Event("input",{bubbles:true}));return;}
    if(dx&&a.tagName==="SELECT"){const i=clamp(a.selectedIndex+dx,0,a.options.length-1);if(i!==a.selectedIndex){a.selectedIndex=i;a.dispatchEvent(new Event("change",{bubbles:true}));}return;}
    const A=caja(a);let mejor=null,menos=Infinity;
    for(const e of L){
      if(e===a)continue;
      const B=caja(e),va=((B.left+B.right)-(A.left+A.right))/2*dx+((B.top+B.bottom)-(A.top+A.bottom))/2*dy; // cuánto avanza hacia ese lado
      if(va<4)continue;
      const p=va+3*(dx?separa(A.top,A.bottom,B.top,B.bottom):separa(A.left,A.right,B.left,B.right));
      if(p<menos){menos=p;mejor=e;}
    }
    if(!mejor)return;
    mejor.focus();if(mejor.type==="radio")mejor.click(); // como las flechas del teclado: al llegar, se elige
  }
  addEventListener("keydown",e=>{
    const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.code],t=e.target;
    if(!d||/^(text|radio|range)$/.test(t.type)||t.tagName==="SELECT"||!capa())return;
    e.preventDefault();mueve(...d);
  });
  for(const ev of ["keydown","mousemove"])addEventListener(ev,e=>{if(e.isTrusted)document.body.classList.remove("conMando");},true);
  let antes=[],lado="",prox=0;
  function mando(t){
    requestAnimationFrame(mando);
    const g=navigator.getGamepads?[...navigator.getGamepads()].find(p=>p):null;
    if(!g){antes=[];return;}
    const b=g.buttons.map(x=>x.pressed),toca=i=>b[i]&&!antes[i],x=g.axes[0]||0,y=g.axes[1]||0,previo=antes;antes=b;
    if(!capa()||!previo.length){lado="";return;} // recién conectado: lo que ya venía apretado no cuenta
    const d=b[12]||y<-0.6?[0,-1]:b[13]||y>0.6?[0,1]:b[14]||x<-0.6?[-1,0]:b[15]||x>0.6?[1,0]:null,cual=d?d.join():"";
    if(d&&(cual!==lado||t>=prox)){prox=t+(cual!==lado?360:120);mueve(...d);} // sostenida, repite
    lado=cual;
    if(d||b.some(Boolean))document.body.classList.add("conMando"); // las hojas muestran A y B en vez de las teclas
    if(b[0]&&!previo[0]){const a=document.activeElement;if(capa().contains(a)&&a.tagName!=="SELECT"&&a.type!=="text")a.type==="radio"?a.form?.requestSubmit():a.click();else if(a.type==="text")a.form?.requestSubmit();}
    else if(b[1]&&!previo[1])document.body.dispatchEvent(new KeyboardEvent("keydown",{code:"Escape",key:"Escape",bubbles:true,cancelable:true}));
  }
  requestAnimationFrame(mando);
  return {mueve,capa};
})();

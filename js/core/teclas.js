/* Metrorunners · js/core/teclas.js — teclas a elección. El juego pregunta siempre por la tecla de fábrica ("KeyR" es recargar); aquí, antes que nadie,
   la que se aprieta de verdad se cambia por esa. Así ningún otro archivo sabe de cambios. También sirven los botones 3, 4 y 5 del mouse.
   Con una ventana abierta solo se traducen las que abren y cierran ventanas. Se eligen en el libro (habilidades-libro.js) y quedan en este PC ("cv_teclas").
   Se carga antes que los demás que escuchan el teclado. Script clásico: el orden de carga de index.html importa. */
"use strict";
const TECLAS_GRUPOS={ // grupo del libro: [tecla de fábrica, qué hace]
  Moverse:[["KeyW","Avanzar"],["KeyS","Retroceder"],["KeyA","Ir a la izquierda"],["KeyD","Ir a la derecha"],["Space","Saltar"],["ShiftLeft","Correr a fondo"],["KeyC","Deslizarse"],[CONFIG.sigilo.tecla,"Caminar y agacharse"],["KeyV","Primera o tercera persona"]],
  Combate:[["Digit1","Disparar, además del clic"],["KeyR","Recargar"],["KeyX","Cambiar de arma"],["KeyG","Sacar un lanzable"]],
  Habilidades:[[CONFIG.habilidades.teclas.tactica,"Habilidad táctica"],[CONFIG.habilidades.teclas.comodidad,"Habilidad de comodidad"],[CONFIG.habilidades.teclas.definitiva,"Habilidad definitiva"],[CONFIG.habilidades.teclas.extra,"Habilidad nueva, a prueba"]],
  Sobrevivir:[["KeyE","Usar lo que está cerca"],["KeyH","Botiquín"],[CONFIG.aire.teclaCartucho,"Cambiar el filtro"],["KeyL","Linterna"],["KeyY","Pasar munición al compañero de al lado"]],
  Ventanas:[["KeyI","Mochila"],["KeyM","Mapa"],["KeyT","Ajustes"],["KeyK","Habilidades y teclas"]]
};
const TECLAS=Object.values(TECLAS_GRUPOS).flat();
const T_VENTANA=["KeyI","KeyM","KeyT","KeyK"],T_NO=/^(Escape|Tab|Enter|NumpadEnter|F\d+|Meta.*|Control.*|Alt.*|Arrow.*|ContextMenu|PrintScreen|CapsLock|)$/; // T_NO: del navegador o de las ventanas
const T_NOMBRE={Space:"ESPACIO",ShiftLeft:"SHIFT",ShiftRight:"SHIFT DER.",Backspace:"BORRAR",Delete:"SUPR",Insert:"INS",Home:"INICIO",End:"FIN",PageUp:"RE PÁG",PageDown:"AV PÁG",Mouse3:"MOUSE 3",Mouse4:"MOUSE 4",Mouse5:"MOUSE 5"};
let T_MIAS={},tEspera=null; // T_MIAS: tecla de fábrica -> [tecla elegida, cómo se llama]; "" es sin tecla · tEspera: la próxima tecla es para el libro
try{const g=JSON.parse(localStorage.getItem("cv_teclas")||"{}");for(const [l] of TECLAS)if(Array.isArray(g[l])&&g[l].every(q=>typeof q==="string"))T_MIAS[l]=g[l].slice(0,2);}catch(e){}
const teclaDe=l=>T_MIAS[l]?T_MIAS[l][0]:l;
const teclaNombre=(c,k)=>T_NOMBRE[c]||(k&&k.length===1&&k.trim()?k.toUpperCase():c.replace(/^(Key|Digit)/,"").replace("Numpad","NUM "));
const teclaVe=l=>T_MIAS[l]?T_MIAS[l][1]||"—":teclaNombre(l); // lo que se muestra en pantalla
const teclaDuena=c=>TECLAS.find(([l])=>c&&teclaDe(l)===c)?.[0]||null; // a qué acción responde la tecla c
// le pone la tecla c a la acción l. Si era de otra, esa se queda con la que l deja
function teclaPone(l,c,nombre){
  const otra=teclaDuena(c),antes=[teclaDe(l),teclaVe(l)];
  if(otra&&otra!==l)T_MIAS[otra]=antes;
  T_MIAS[l]=[c,nombre];
  for(const q in T_MIAS)if(T_MIAS[q][0]===q)delete T_MIAS[q];
  teclasGuarda();
}
function teclasGuarda(){try{localStorage.setItem("cv_teclas",JSON.stringify(T_MIAS));}catch(e){}teclasRotula();}
function teclasRestaura(){T_MIAS={};teclasGuarda();}
// las teclas nombradas en la página (data-t) y en los avisos: "E · ABRIR", "MANTÉN E", "(I)"
function teclasRotula(){for(const el of document.querySelectorAll("[data-t]"))el.textContent=teclaVe(el.dataset.t);HIC.voc=null;} // HIC: la ayuda de las habilidades se escribe otra vez
const conTeclas=t=>t.replace(/(^|MANTÉN |· +)([EQ])(?= ·)/g,(_,a,k)=>a+teclaVe("Key"+k)).replace("(I)",()=>"("+teclaVe("KeyI")+")");
const tAbajo={}; // las apretadas, con lo que significaban: al soltarlas, lo mismo
function teclaTraduce(c){
  const l=teclaDuena(c),pasa=l||(TECLAS.some(q=>q[0]===c)?"":c);
  const ventana=paused||MJ.g||MJ.fin>0;
  return !ventana||T_VENTANA.includes(l)||T_VENTANA.includes(c)?pasa:c;
}
addEventListener("keydown",e=>{
  if(tEspera){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)tEspera(e.code,teclaNombre(e.code,e.key));return;}
  if(!started||e.target?.tagName==="TEXTAREA"||e.target?.type==="text")return;
  const c=e.code,l=e.repeat&&c in tAbajo?tAbajo[c]:teclaTraduce(c);
  tAbajo[c]=l;
  if(l!==c)Object.defineProperty(e,"code",{value:l});
},true);
addEventListener("keyup",e=>{const c=e.code;if(c in tAbajo){if(tAbajo[c]!==c)Object.defineProperty(e,"code",{value:tAbajo[c]});delete tAbajo[c];}},true);
// botones del medio y de los lados del mouse: como si fueran teclas
const tMouse=(e,tipo)=>{
  if(e.button!==1&&e.button<3)return;
  const c="Mouse"+(e.button===1?3:e.button+1);
  if(!tEspera&&!(started&&teclaDuena(c)))return;
  e.preventDefault();document.body.dispatchEvent(new KeyboardEvent(tipo,{code:c,key:c,bubbles:true,cancelable:true}));
};
addEventListener("mousedown",e=>tMouse(e,"keydown"),true);addEventListener("mouseup",e=>tMouse(e,"keyup"),true);

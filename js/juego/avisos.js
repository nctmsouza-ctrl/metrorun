/* Metrorunners · js/juego/avisos.js — avisos (toast) y números de daño.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Interfaz: avisos, números de daño ================= */
const stage=$("stage"),toastEl=$("toast");let toastT=0;
// los avisos piden cualquier color, pero en pantalla hay cuatro tonos (css/estilo.css): rojo peligro, naranjo ojo, verde bien, y papel
function tonoAviso(col){
  const c=parseInt((col||"#ece6d6").slice(1,7),16),r=c>>16&255,g=c>>8&255,b=c&255;
  return r>g?g<128?"peligro":r-b>80?"ojo":"":g>b?"bien":"";
}
// imprescindible: se muestra aunque CONFIG.pantalla.todosLosAvisos esté apagado
function toast(t,col,imprescindible){
  if(!imprescindible&&!CONFIG.pantalla.todosLosAvisos)return;
  toastEl.textContent=conTeclas(t);
  toastEl.dataset.tono=tonoAviso(col);
  toastEl.style.opacity=1;
  toastT=Math.max(2.2,t.length*CONFIG.pantalla.avisoLetra); // los largos alcanzan a leerse
}
// lo que se recoge: líneas chicas a la derecha, sobre el arma, que se van solas. L: nombres como los da darBotin ("Balas 9 mm ×36").
// Si el mismo objeto todavía está a la vista, suma en su línea en vez de agregar otra
const botinEl=$("recogido");
function recogido(L){
  mueBotin(L);
  for(const t of L){
    const [,nom,n]=/^(.*?)(?: ×(\d+))?$/.exec(t);
    let d=[...botinEl.children].find(q=>q.dataset.nom===nom);
    const total=(d?+d.dataset.n:0)+(+n||1);
    if(d)d.remove(); // al volver a ponerla, su tiempo parte de nuevo
    d=document.createElement("div");
    d.dataset.nom=nom;d.dataset.n=total;d.textContent="+"+total+" "+nom;const m=metaDice(nom);if(m){const s=document.createElement("small");s.textContent=m;d.append(s);}
    d.style.animationDuration=CONFIG.pantalla.botinDura+"s";
    d.addEventListener("animationend",()=>d.remove());
    botinEl.appendChild(d);
    while(botinEl.children.length>6)botinEl.firstChild.remove();
  }
}
const dnPool=[];
for(let i=0;i<16;i++){
  const d=document.createElement("div");
  d.className="dn";
  d.style.display="none";
  stage.appendChild(d);
  dnPool.push({el:d,x:0,y:0,z:0,life:0});
}
let dnIdx=0;
function popup(txt,x,y,z,col){
  if(!CONFIG.pantalla.textosFlotantes)return;
  const p=dnPool[dnIdx++%dnPool.length];
  p.el.textContent=txt;
  p.el.style.color=col||"#fff";
  p.el.style.display="block";
  p.x=x;
  p.y=y;
  p.z=z;
  p.life=0.8;
}
const _pv=new THREE.Vector3();
// tamaño del escenario cacheado (leer clientWidth cada cuadro fuerza a recalcular la página) y movimiento con transform
let stW=stage.clientWidth,stH=stage.clientHeight;
if(window.ResizeObserver)new ResizeObserver(()=>{stW=stage.clientWidth;
stH=stage.clientHeight;
}).observe(stage);
else addEventListener("resize",()=>{stW=stage.clientWidth;
stH=stage.clientHeight;
});
function updPopups(dt){for(const p of dnPool){if(p.life<=0)continue;
p.life-=dt;
p.y+=1.4*dt;
if(p.life<=0){p.el.style.display="none";
continue;
}
  _pv.set(p.x,p.y,p.z).project(camera);if(_pv.z>1){p.el.style.display="none";continue;}p.el.style.display="block";
  p.el.style.transform="translate("+((_pv.x+1)/2*stW).toFixed(1)+"px,"+((1-_pv.y)/2*stH).toFixed(1)+"px) translate(-50%,-50%)";
  p.el.style.opacity=Math.min(1,p.life*3);
  }}


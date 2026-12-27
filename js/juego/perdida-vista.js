/* Metrorunners · js/juego/perdida-vista.js — la mochila perdida como razón para salir de nuevo: qué quedó arriba, a cuántos metros y con qué racha adentro. Se dice al morir (debajo de la cuenta),
   al volver a PM-01 (el panel del cierre y quien te recibe), en el cartón de la compuerta (recibe-vista.js) y en el mapa. Las reglas de la bolsa, en ciclo-aire.js; números en CONFIG.volver.perdida.
   Solo navegador. Script clásico: va después de recibe-vista.js. */
"use strict";
const MOP_=CONFIG.volver.perdida,MOPV={el:null,clave:null};
const perdidaHay=()=>ciclo.on&&!red.duelo?ciclo.bolsa:null;
// las armas primero, después lo más valioso; las balas, al final
const perdidaCosas=b=>{const k=([id])=>ARMAS[id]?0:CONFIG.municion[id]?2:1;return b.stock.filter(([id])=>backpack.items[id]).sort((p,q)=>k(p)-k(q)||salOrden(p,q)).slice(0,MOP_.cosas);};
// el rótulo del mueble con nombre más cercano a donde se cayó; "" si no hay ninguno a mano
function perdidaLugar(b){
  let m=MOP_.cerca,r="";for(const q of CAJAS){const d=Math.hypot(q.x-b.x,q.z-b.z);if(q.rotulo&&q.rotulo!=="LOCAL"&&d<m){m=d;r=q.rotulo;}}
  return r&&r[0]+r.slice(1).toLowerCase();
}
const perdidaDonde=b=>{const l=perdidaLugar(b);return (l?l+", a ":"A ")+datoMetros(b)+" m de la compuerta";};
const perdidaRacha=b=>b.racha>1?"Y tu racha de "+b.racha+" salidas":b.racha?"Y tu racha":"";
// al morir: debajo de la cuenta, lo que quedó donde caíste
function perdidaCae(muerto){
  const b=muerto&&perdidaHay(),k=b?b.x+":"+b.stock.length:"";if(MOPV.clave===k)return;MOPV.clave=k;caidoEl.classList.toggle("muerto",!!muerto&&!red.duelo);
  if(!MOPV.el){MOPV.el=salEl("div","","queda");caidoEl.append(MOPV.el);}
  MOPV.el.replaceChildren(...(b?[salEl("small","Quedó donde caíste"),salCosas(perdidaCosas(b)),...(b.racha?[salEl("strong",perdidaRacha(b))]:[]),salEl("span","Nadie la toca. Si mueres de nuevo antes de recogerla, se pierde.")]:[]));
}
// de vuelta en PM-01: te recibe alguien y el panel dice qué ir a buscar
function perdidaVuelve(){
  const b=perdidaHay();recibeLlega({r:0,trae:[],lvl:prog.lvl,cae:b?"cae":"caeSin"});if(!b){toast("DE VUELTA EN PM-01","#ffb347");return;}
  const g=salEl("article"),p=salEl("p","","palotes"),q=salEl("span",b.racha>1?"Tu racha de "+b.racha+" va adentro":"Tu racha va adentro");
  g.append(salEl("h4","Tu mochila quedó arriba"),salCosas(perdidaCosas(b),"grande"),salEl("span",perdidaDonde(b)),salEl("small","Si mueres antes de recogerla, se pierde"));
  for(let i=0;i<b.racha;i++)p.append(salEl("s","","si"));p.append(q);
  SALIDA.replaceChildren(g,...(b.racha?[p]:[]));SALIDA.hidden=false;TRIUNFO.hidden=true;SAL.t=VOL_.cierre.dura;
}
// una mochila roja, pegada al borde si está lejos; en el mapa grande, con su nombre
function perdidaMapa(c,X,Z,grande){
  const b=perdidaHay();if(!b)return;const [x,z]=grande?[X(b.x),Z(b.z)]:mmBorde(X(b.x),Z(b.z)),u=grande?1.5:0.9,caja=(a,d,w,h)=>c.fillRect(x+a*u,z+d*u,w*u,h*u);
  c.fillStyle="#000";c.beginPath();c.arc(x,z,9.5*u,0,6.2832);c.fill();c.fillStyle=MOP_.color;caja(-4.5,-3,9,8.5);caja(-3,-5.5,6,3.5);c.fillStyle="#000";caja(-1.6,-4.2,3.2,1.2);caja(-3,1,6,1.1);
  if(!grande&&!st.pm){const t=Math.round(Math.hypot(b.x-st.x,b.z-st.z))+" m",y=z>70?z-14:z+25,m=clamp(x,34,106);c.save();c.font="700 18px Barlow Condensed,sans-serif";c.textAlign="center";c.lineWidth=4;c.strokeStyle="#000";c.fillStyle=MAPA.papel;c.strokeText(t,m,y);c.fillText(t,m,y);c.restore();} // en la calle, cuánto falta
  if(grande){c.fillStyle=MAPA.papel;const t="TU MOCHILA";c.strokeText(t,x,z-19);c.fillText(t,x,z-19);}
}

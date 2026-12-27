/* Metrorunners · js/juego/dato-vista.js — «El dato de Rubén» en pantalla: lo dice por radio una vez ya afuera, se marca en el mapa y se avisa al encontrarlo. Reglas en dato.js.
   Solo navegador. Script clásico: va después de salida.js. */
"use strict";
const DATV={dicho:""};
const datoHay=()=>ciclo.on&&!red.duelo&&!introActiva(INT.p)?datoCual(ciclo.alijo):-1;
function datoSuceso(e){
  sfx("recoge");tone(330,494,0.5,"sine",0.05);toast((e.mio||!enRed?"ERA EL DATO DE RUBÉN":"ENCONTRARON EL DATO DE RUBÉN")+" · +"+DAT_.xp+" XP","#83ffd7",true);addXP(DAT_.xp);
  if(!enRed)cicloGuardar();
}
// una etiqueta de cartón con agujero; en el mapa grande, con el nombre
function datoMapa(c,X,Z,grande){
  const i=datoHay();if(i<0)return;
  const q=CAJAS[i],x=X(q.x),z=Z(q.z),r=grande?7:4;
  for(const [k,d] of [["#000",r+2],[MAPA.ocre,r]]){c.fillStyle=k;c.beginPath();c.arc(x,z,d,0,6.2832);c.fill();}
  c.fillStyle="#000";c.beginPath();c.arc(x,z,r*0.35,0,6.2832);c.fill();
  if(grande){c.fillStyle=MAPA.papel;const t="EL DATO DE RUBÉN · "+q.rotulo;c.strokeText(t,x,z-13);c.fillText(t,x,z-13);}
}
// un cuadro (lo llama updPend)
function updDato(){
  if(!enRed&&!paused)for(const e of datoPaso(SUE_SOLO,ciclo.alijo,players))datoSuceso({...e,mio:true});
  const i=datoHay();if(i<0)return;
  const k=ciclo.alijo.dat.s+":"+ciclo.alijo.dat.n;
  if(DATV.dicho!==k&&ciclo.fuera&&!paused&&!RADIO.va&&(ciclo.salida?.t||0)>DAT_.avisa&&calTranquila(players[0])){DATV.dicho=k;const t=datoDe(ciclo.alijo).dice;radio(t,t,"#ffcf8a","RUBÉN");}
}

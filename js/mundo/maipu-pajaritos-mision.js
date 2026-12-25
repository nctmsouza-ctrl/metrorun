/* Metrorunners · js/mundo/maipu-pajaritos-mision.js — la misión del generador y el Ariete, en el mall grande y su torre médica.
   Las reglas están en js/juego/avanzadas.js y jefe-ariete.js: aquí van los lugares y nombres, que se suman a CONFIG.avanzadas.torre y
   CONFIG.jefeAriete antes de que esos archivos los lean, y el ascensor. Corre igual en el navegador y en el servidor.
   Ejes reales: e = este, n = norte (m); en CONFIG van en metros del juego (x = e+25, z = 12-n).
   Script clásico: va después de maipu-real.js y antes de maipu-ensamblado.js. */
"use strict";
function misionTorreMedica(){
  const X=e=>+(e+25).toFixed(2),Z=n=>+(12-n).toFixed(2),T=PJ_TT,e0=-99.9,n0=-79.7,e1=-39.8,n1=-17.3,cx=X((e0+e1)/2),cz=Z((n0+n1)/2),asc=(PT.shaft[0]+PT.shaft[2])/2;
  const lugar=(piso,id,pista)=>{const p=ptPunto(id);return {piso,x:+(p[0]-cx).toFixed(2),z:+(p[1]-cz).toFixed(2),pista};};
  // por dentro: del hall al pasillo norte, por el costado del atrio y por la puerta de peatones al estacionamiento
  const pasillo=[[-49.5,-27.6],[-60,-28.2],[-67.7,-30.4],[-67.7,-55],[-69,-64],[-69,-68.6]].map(p=>[X(p[0]),Z(p[1])]);
  const tubos=[];for(const k of [2,5]){const y=ptY(k)+PT.CIELO-0.05;for(let n=-64;n<-30;n+=5)tubos.push([X(-59.8),y,Z(n+0.75)]);for(const q of PT_CUARTOS)if(PT_ABRE[k].includes(q[0]))tubos.push([X((q[1]+q[3])/2),y,Z((q[2]+q[4])/2)]);for(const n of [-28,-23])tubos.push([X(-61.8),y,Z(n)]);tubos.push([X(-49.5),y,Z(-50.9)]);}
  for(let e=-79;e<=-55;e+=8)tubos.unshift([X(e),4.95,Z(-71)]);
  const emer=[[X(-60),4.6,Z(-67.1)],[X(-46),4.3,Z(-46.4)]];for(const k of [2,5])for(const n of [-56,-50.9,-40])emer.push([X(-60.55),ptY(k)+2.75,Z(n)]);
  return {
    torre:{
      guarda:"torreMedica",nombre:"TORRE MÉDICA",x:cx,z:cz,ancho:e1-e0,fondo:n1-n0,techo:T,
      donde:"DEL ESTACIONAMIENTO",jefeViene:"POR LA AVENIDA",
      fusibles:[{id:"f1",x:X(-49.5),z:Z(-61.5)},{id:"f2",x:X(-48.2),z:Z(-33.5)},{id:"f3",x:X(-60.5),z:Z(-22.2)}],
      baterias:[
        {id:"b1",lugares:[lugar(2,"W1","mantenía respirando a los de las camas"),lugar(2,"SC","hacía girar el anillo que los miraba por dentro"),lugar(2,"NA","mantenía frías las muestras del laboratorio"),lugar(2,"W4","la pidió el médico para atender")]},
        {id:"b2",lugares:[lugar(5,"W2","alimentaba los computadores de las fichas"),lugar(5,"W5","quedó con las de reserva, la única que no se sulfató"),lugar(5,"NA","movía el torno del dentista"),lugar(5,"NC","el personal la escondió donde dormía")]}],
      bitacora:{x:X(-46),z:Z(-48.5),pieza:{x:X(-46),z:Z(-47.25),giro:0}}, // sobre el mesón de la entrada médica
      bitacoraTexto:"Los médicos se fueron por la azotea y nos dejaron aquí. El generador quedó en el estacionamiento, sin baterías: ",
      tablero:{x:X(-59.4),z:Z(-68.55)},            // junto al generador (ptGenerador), contra el muro del estacionamiento
      botiquin:{x:X(-57.3),z:Z(-68.55),da:{cartucho:1,medkit:1}},
      trepa:{x:X(-39.62),z:Z(-48.2),xTecho:X(-41.2),zTecho:Z(-48.6),giro:Math.PI/2},
      accesos:[
        {id:"sur",nombre:"ESQUINA",x:X(-42.8),z:Z(-17.98),w:1.5,d:1.5,r:3,giro:2.44,largo:1.7,sale:{x:X(-30),z:Z(-4)},ruta:[[X(-45.4),Z(-21.6)],...pasillo]},
        {id:"oeste",nombre:"PAJARITOS",x:X(-41.3),z:Z(-29.55),w:1.35,d:1.35,r:3,giro:2.27,largo:1.4,sale:{x:X(-24),z:Z(-39.5)},ruta:[[X(-39.8),Z(-28.3)],[X(-42.8),Z(-30.8)],[X(-47.4),Z(-30)],...pasillo]},
        {id:"este",nombre:"ESTACIONAMIENTO",x:X(-40),z:Z(-56.95),w:0.6,d:6.7,r:4,sale:{x:X(-22),z:Z(-62)},ruta:[[-47,-59.2],[-52.7,-60.5],[-52.7,-69]].map(p=>[X(p[0]),Z(p[1])])}],
      // la puerta de la cabina en la planta baja: centro, ancho del vano y el camino de lo que sale hasta el tablero. dentro: el centro de la cabina
      ascensor:{x:X(asc),z:Z(PT.shaft[1]),w:PT_CAB.w,alto:PT_CAB.h,dentro:Z((PT.shaft[1]+PT.shaft[3])/2),ruta:[[X(asc),Z(PT.shaft[1]-1.4)],...pasillo]},
      premio:{...CONFIG.avanzadas.torre.premio,x:X(-55.5),z:Z(-61.5)},
      tubos:tubos.sort((a,b)=>a[1]-b[1]),emergencia:emer},
    // La arena es la avenida Pajaritos, al frente de las entradas: mide 5,75 m y no cabe en el estacionamiento (5 m) ni en el patio de comidas
    jefe:{aparece:{x:X(-20),z:Z(-45)},pruebaEn:{x:X(-31),y:0.17,z:Z(-25.5)}}};
}
{const m=misionTorreMedica();Object.assign(CONFIG.avanzadas.torre,m.torre);Object.assign(CONFIG.jefeAriete,m.jefe);}
// pisos de la torre: NF, el de la azotea; altura de cada uno, piso de una altura y a dónde deja el ascensor [x, y, z, giro]
const MT={NF:PT.NF+1,y:k=>k===0?0.17:ptY(k),piso:y=>y<10?0:Math.max(1,Math.min(PT.NF+1,Math.round((y-PJ_PAR)/PT.H)+1)),
  llega:k=>[+((PT.shaft[0]+PT.shaft[2])/2+25).toFixed(2),MT.y(k),+(12-PT.shaft[1]+1.1).toFixed(2),Math.PI]};
// estado del ascensor y de la luz: lo dicen avanzadas-vista.js y luz-vista.js en el navegador, y red-misiones.js en el servidor
let torreTrancada=()=>false; // quedó trancado con lo que traía adentro: se trepa por el hueco aunque haya corriente
let torreSinLuz=()=>false;   // sin corriente no hay ascensor
let torreLuz=()=>"";         // a dónde se mandó la luz al ganarla: "torre", "avenida" o ""
let torreHueco=null;         // y en su lugar se trepa por el hueco
let torreBaja=()=>false;     // viene bajando solo: nadie se mete al hueco
function irPiso(k){tpTo(...MT.llega(k));}
function goFloor(k){if(torreBaja())return;if(torreSinLuz()||torreTrancada())torreHueco(k);else irPiso(k);}
if(MAIPU_REAL_ON){
  // ascensor: en la entrada médica, en cada piso y en la azotea
  for(let k=0;k<=MT.NF;k++){const [x,y]=MT.llega(k),z=+(12-PT.shaft[1]+0.6).toFixed(2);
    USE.push(k===0?{x,y,z,r:1.9,txt:"ASCENSOR · E SUBIR · PLANTA BAJA",fn:()=>goFloor(1)}:k===MT.NF?{x,y,z,r:1.9,txt:"ASCENSOR · Q BAJAR · AZOTEA",fn:()=>toast("YA ESTÁS EN LA AZOTEA","#c8b48a"),alt:()=>goFloor(k-1)}
      :{x,y,z,r:1.9,txt:"ASCENSOR · E SUBIR · Q BAJAR · PISO "+k,fn:()=>goFloor(k+1),alt:()=>goFloor(k-1)});}
  // luces que vuelven con la corriente (torre: las maneja avanzadas-vista.js); las de los pasillos quedan bajas sin ella
  const luz=(e,y,n,k,emer)=>LS.push({x:e+25,y,z:12-n,col:0xd4dcdc,k,in:1,torre:1,emer});
  luz(-46,3.8,-49,0.4,true);luz(-60,4.3,-71,0.5,true);luz(-80,4.3,-72,0.4,false);
  for(let k=1;k<=PT.NF;k++){const y=ptY(k)+2.6;if(!PT_ABRE[k]){luz(-49.5,y,-50.9,0.3,true);continue;}luz(-59.8,y,-58,0.34,true);luz(-59.8,y,-41,0.34,true);luz(-62,y,-25.5,0.34,false);luz(-49.5,y,-50.9,0.3,true);luz(-50,y,-59,0.3,false);luz(-52,y,-32,0.3,false);}
  luz(-49,PJ_TT+2.3,-50.9,0.34,false);}

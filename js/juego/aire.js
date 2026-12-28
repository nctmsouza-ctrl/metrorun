/* Metrorunners · js/juego/aire.js — reglas del filtro de aire, del peso de la mochila y de caer sin aire (Fase C.2 y C.4).
   Aquí solo hay datos puros y cuentas: nada de pantalla, sonido, mochila ni partida guardada. Se carga también en Node
   (sim/cargar-mundo.js) para que el servidor de la partida use exactamente las mismas reglas. Lo que se ve está en ciclo-aire.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const AIRE_=CONFIG.aire,PESO_=CONFIG.peso,CAIDA_=CONFIG.caida;
const nuevoCartucho=(tipo="basico",seg=AIRE_.cartuchos[tipo])=>({tipo,seg});
// aire de un jugador. ahogo, desmayo, caido y muerto son segundos que faltan (0 = no está así)
const filtroLleno=()=>AIRE_.filtro.minutos[AIRE_.filtro.nivel-1]*60; // s con que se sale de PM-01
const nuevoAire=()=>({
  cartucho:nuevoCartucho("base",filtroLleno()),repuestos:[],
  ahogo:0,desmayo:0,caido:0,muerto:0,
  tos:0,cambio:0,levantar:0,aliento:false, // aliento: ya gastó el segundo aliento de esta salida
  gasto:1,medio:0,                         // gasto de este instante y promedio reciente (para el costo de volver)
  dash:false,saltos:1                      // para contar los impulsos y dobles saltos una sola vez
});
const aireTotal=a=>a.cartucho.seg+a.repuestos.reduce((n,c)=>n+c.seg,0);
/* compresores de la calle. usados: los que ese jugador ya gastó en esta salida (en red lo lleva el servidor) */
function compresorToma(usados,id,s){
  const c=AIRE_.compresores.puntos.find(q=>q.id===id);
  if(!c||usados.has(id)||Math.hypot(s.x-c.x,s.z-c.z)>AIRE_.compresores.r+1||Math.abs(s.y-c.y)>3)return false;
  usados.add(id);return true;
}
function compresorCarga(a){
  const L=filtroLleno(),c=a.cartucho;
  c.seg=Math.max(c.seg,Math.min(L,c.seg+L*AIRE_.compresores.da));a.ahogo=0;
}
const aireTirado=a=>a.desmayo>0||a.caido>0||a.muerto>0;

/* ---- peso: carga = kilos ÷ capacidad (0 a 1). La física lo lee de st.peso ---- */
function efectoPeso(carga){
  const k=clamp(((carga||0)-PESO_.libre)/(1-PESO_.libre),0,1);
  return {vel:1-(1-PESO_.velocidadMin)*k,sta:1+(PESO_.estaminaMax-1)*k,aire:1+PESO_.aireMax*k,doble:!(carga>=PESO_.sinDobleSalto)};
}

/* ---- gasto ---- */
// lo que el lugar le hace al filtro. base: dentro de PM-01 (otra escena: quien llama lo sabe)
function aireEntorno(x,y,z,base=false){
  const e=MAIPU_MAP.metroEntrance(),r=base?null:MAIPU_MAP.interiorAt(x,y,z);
  return {
    base,limpio:!base&&(habLimpio(x,y,z)||pzLimpio(x,y,z)||torreAire(x,y,z)||comAire(x,z)),llena:!base&&torreAire(x,y,z), // llena: la torre médica con luz rellena el filtro como PM-01
    zona:MAIPU_MAP.filterDrainAt(x,z)*(base?1:arieteAire(x,y,z)*sudarioAire(x,y,z)*jefxAire(x,y,z)),dist:enTunel(x,z)?Math.max(0,conZ(0)-z):Math.hypot(x-e.x,z-e.z),y, // en el túnel se vuelve por el andén
    interior:!!r,tunel:enTunel(x,z),templo:!!r&&(r.landmarkId==="templo-votivo"||r.kind==="temple")
  };
}
// segundos de filtro que se van por segundo real
function aireGasto(s,e){
  if(e.base||e.limpio)return 0;
  const E=AIRE_.esfuerzo,H=AIRE_.altura,hv=Math.hypot(s.vx,s.vz);
  const lejos=Math.min(AIRE_.distanciaTope,1+AIRE_.distanciaPor100m*Math.max(0,e.dist-AIRE_.radioLimpio)/100);
  const esfuerzo=s.sprinting?E.sprint:hv<0.5?E.quieto:E.trote;
  const altura=e.y>H.techoDesde?H.techo:e.y<H.calle?H.bajoCalle:1;
  const refugio=e.templo?AIRE_.templo:e.tunel?AIRE_.tunel:e.interior?AIRE_.interior:1;
  return e.zona*lejos*esfuerzo*altura*refugio*efectoPeso(s.peso).aire*(s.inf>1?CONFIG.infeccion.aire:1)*(s.descanso||1)*(s.filtro||1); // descanso: durmió en PM-01 (zonas-uso.js) · filtro: nivel de la enfermería
}
// aire que cuesta volver caminando al portón desde donde está
const aireVolver=(a,dist)=>dist*AIRE_.factorRuta/AIRE_.velocidadRetorno*a.medio*AIRE_.margenRetorno;
// 0 normal · 1 ámbar · 2 rojo
const aireNivel=(total,costo)=>total<costo?2:total<costo*AIRE_.ambar?1:0;

/* ---- un paso ----
   a: aire · s: estado del jugador · e: aireEntorno · o: {mantiene: tiene apretada la tecla, puedeLevantarse: lleva cartucho o botiquín, vuelve: no quiere esperar más tirado}
   Cambia "a" y devuelve lo que pasó: "ahogo", "tos", "desmayo", "muerte", "cambio", "aliento", "reaparece". */
function airePaso(a,s,e,dt,o){
  const ev=[];
  if(a.muerto>0){
    a.muerto=o.vuelve?0:Math.max(0,a.muerto-dt);
    if(!a.muerto)ev.push("reaparece");
    return ev;
  }
  if(aireTirado(a)){
    const k=a.desmayo>0?"desmayo":"caido";
    a[k]=o.vuelve?0:Math.max(0,a[k]-dt);
    a.levantar=!o.vuelve&&o.mantiene&&o.puedeLevantarse&&!a.aliento?a.levantar+dt:0;
    if(a.levantar>=CAIDA_.segundoAliento){a.desmayo=a.caido=a.levantar=0;a.aliento=true;ev.push("aliento");}
    else if(!a[k]){a.levantar=0;a.muerto=CAIDA_.reaparecer;ev.push("muerte");}
    return ev;
  }
  a.gasto=aireGasto(s,e);
  a.medio=a.medio?a.medio+(a.gasto-a.medio)*Math.min(1,dt/AIRE_.promedio):a.gasto;
  let fijo=0;
  const dash=s.dashT>0;
  if(dash&&!a.dash)fijo+=AIRE_.esfuerzo.dash;
  if(!s.onGround&&s.airJumps<a.saltos)fijo+=AIRE_.esfuerzo.dobleSalto;
  a.dash=dash;a.saltos=s.airJumps;
  const c=a.cartucho,L=filtroLleno();
  if((e.base||e.llena)&&c.seg<L)c.seg=Math.min(L,c.seg+L/AIRE_.filtro.recarga*dt); // PM-01 rellena el filtro puesto, aunque haya repuestos
  if(a.gasto>0)c.seg=Math.max(0,c.seg-a.gasto*dt-fijo);
  // cambiar de cartucho: quieto y con uno más lleno a mano. El que se saca vuelve a la mochila, también vacío: Catalina lo limpia (taller.js)
  const i=a.repuestos.reduce((m,r,n)=>m<0||r.seg>a.repuestos[m].seg?n:m,-1),quieto=s.onGround&&Math.hypot(s.vx,s.vz)<0.5;
  a.cambio=o.mantiene&&quieto&&i>=0&&a.repuestos[i].seg>c.seg?a.cambio+dt:0;
  if(a.cambio>=AIRE_.tiempoCambio){
    a.cambio=0;
    a.cartucho=a.repuestos.splice(i,1)[0];
    a.repuestos.push(c);
    ev.push("cambio");
  }
  // se acabó y queda otro en la mochila: entra solo. Nadie se ahoga con aire encima
  if(a.cartucho.seg<=0&&i>=0&&a.repuestos[i]?.seg>0){a.cambio=0;a.cartucho=a.repuestos.splice(i,1)[0];a.repuestos.push(c);ev.push("cambio");}
  if(a.cartucho.seg>0||e.base||e.limpio){a.ahogo=0;return ev;}
  if(!a.ahogo){a.ahogo=AIRE_.ahogo.duracion;a.tos=0;ev.push("ahogo");}
  a.tos-=dt;
  if(a.tos<=0){a.tos=AIRE_.ahogo.cadaTos;ev.push("tos");}
  a.ahogo=Math.max(0,a.ahogo-dt);
  if(!a.ahogo){a.desmayo=CAIDA_.desmayo;a.cambio=0;ev.push("desmayo");}
  return ev;
}

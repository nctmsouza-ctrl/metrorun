/* Metrorunners · js/juego/ruben-atento.js — Rubén mira el radar: avisa del jefe que se acerca, reta al que sigue afuera sin filtro, dice dónde cayó un
   compañero y, muy de vez en cuando, comenta el lugar, la noche o la tormenta. Solo escrito y sin holograma: sale en la ventanita de radio (radio.js).
   Tono (Matías, 2026-12-21): entre serio y humor negro chileno. La pista útil va siempre; el chiste, después.
   Solo navegador: en red cada PC lo nota con lo que ya le manda el servidor. Los tiempos están en CONFIG.radio.atento. Script clásico: va después de ruben-radio.js. */
"use strict";
const RUBEN_DICE={
  // {donde}: "al norte, a 90 metros". El Ariete no va aquí: su llegada ya la cuenta la misión de la torre (avzContar)
  sudario:["Viene el Sudario, {donde}. Cuando tome aire se le abre el pecho: ahí. Las sábanas las pone él.","Se me llenó de niebla el radar, {donde}. Es el Sudario. Sepárense, que los funerales grupales no salen más baratos."],
  tendido:["Zumban los cables {donde}. El Tendido: miren los techos. Qué plancha morirse por la cuenta de la luz.","El Tendido, {donde}. Cuando se le pare el pelo, a la cara. Si se les para a ustedes, corran."],
  ahogado:["Se mueven las tapas {donde}. Es el Ahogado. Lejos de las alcantarillas, que él invita y nadie vuelve.","El Ahogado, {donde}. Esperen a que abra la tapa y denle en la cara. Hace años que no sale a tomar aire."],
  horapunta:["Se paró algo de trece metros {donde}. La Hora Punta. Si suena el tren, súbanse a algo que no sea ella.","La Hora Punta, {donde}. Sepárense: le encanta la gente apretada."],
  // el filtro: el aviso del 25 % y después los retos, en orden, si sigue sin volver
  aire:["Te queda un cuarto del aire. Vuelve al refugio, que aquí no hacemos velorios.","Un cuarto de filtro. Devuélvete ahora, mientras todavía es idea tuya."],
  reto:["¿Todavía andái afuera? Con ese filtro no alcanzái ni a arrepentirte. Vuelve.","Te lo digo en serio. Ya perdí a varios que venían «al tiro».","Ya. Dime qué escribo en la cruz. Cortito, que queda poca pintura."],
  // {quien} y {donde}
  caido:["{quien} cayó {donde}. Todavía reclama, así que hay tiempo.","{quien} está en el suelo, {donde}. Y no es siesta.","Cayó {quien} {donde}. Hay que llegar antes que las velas."],
  desmayo:["{quien} se quedó sin aire {donde}. Le queda un minuto. No lo gasten conversando."],
  // ambiente: cada una sale una sola vez por partida
  noche:["Se hizo de noche. Ahora ven menos ustedes y mejor ellas. Yo no reclamaría: no hay dónde.","Qué silencio. Cuando Maipú se calla, es que alguien está comiendo.","A esta hora mi mamá me mataba por andar en la calle. Ahora hay fila para eso."],
  tormenta:["Entraron a la tormenta y se me borró el radar. Si se mueren, avisen.","Esa arena se come el filtro. El Templo recibe a todos; el problema es la salida."]
};
// lugares del Maipú real, en metros. en: cómo se dice que algo pasó ahí
const RUBEN_LUGARES=[
  {id:"municipalidad",x:310,z:-94,r:42,en:"en la Municipalidad",txt:["La Municipalidad. Si alguien les pide sacar número, corran."]},
  {id:"mercado",x:350,z:-252,r:50,en:"en el Mercado",txt:["El Mercado. Si algo se mueve en los mesones, no está fresco: está despierto."]},
  {id:"piscina",x:178,z:-269,r:42,en:"en la Piscina",txt:["La Piscina. No se bañen después de comer. Ni mientras los comen."]},
  {id:"biblioteca",x:205,z:-170,r:28,en:"en la Biblioteca",txt:["La Biblioteca. Guarden silencio. Esta vez va en serio."]},
  {id:"teatro",x:58,z:-199,r:34,en:"en el Teatro",txt:["El Teatro. La última función fue a tablero vuelto, y todavía no sale nadie."]},
  {id:"citypoint",x:-46,z:-111,r:30,en:"en City Point",txt:["La urgencia de City Point. La espera era de seis horas. Algunos siguen esperando."]},
  {id:"mallChico",x:-60,z:-55,r:40,en:"en el mall chico",txt:["En ese mall chico pagaba yo las cuentas. La última nunca me la cobraron. Algo bueno tenía que traer esto."]},
  {id:"mallGrande",x:-45,z:60,r:42,en:"en el mall grande",txt:["El mall grande. Liquidación total: se liquidaron todos.","Si ven una fila en el patio de comidas, no se pongan. No es por las papas."]},
  {id:"plaza",x:92,z:-84,r:60,en:"en la Plaza",txt:["La Plaza de Maipú. Antes costaba encontrar banca. Ahora cuesta encontrar gente.","En Maipú se dieron el abrazo, dice la historia. Ustedes, de lejitos nomás."]},
  {id:"agua",x:190,z:-24,r:34,en:"en la oficina del agua",txt:["La oficina del agua. Años reclamando por la cuenta, y ahora el que atiende sale por las tapas."]},
  {id:"bomberos",x:-314,z:59,r:45,en:"en los Bomberos",txt:["El cuartel de Bomberos. Los de antes salvaban gratis. Los de ahora disparan, y también gratis."]},
  {id:"instituto",x:462,z:77,r:60,en:"en el Instituto",txt:["El Instituto. Siguen pasando lista, pero con fusil. Digan presente desde lejos."]},
  {id:"estadio",x:775,z:-352,r:100,en:"en el Estadio",txt:["El Estadio. Hay barra, está armada y no hay árbitro. Crucen callados."]},
  {id:"colonia",x:58,z:202,r:50,en:"en la explanada de La Colonia",txt:["La explanada de La Colonia. Bonita para traer a los niños. No pisen las tapas."]},
  {id:"templo",x:-845,z:20,r:140,en:"en el Templo",txt:[]} // ahí habla la tormenta
];
const RUBEN_AT=CONFIG.radio.atento,RUBAT={t:0,dichas:new Set(),vino:{},cayo:{},aire:null,poco:false,amb:0,calla:0,lugar:"",ahi:0};
function rubenAtentoNuevo(){Object.assign(RUBAT,{t:0,vino:{},cayo:{},aire:null,poco:false,amb:RUBEN_AT.primero,calla:0,lugar:"",ahi:0,calle:""});RUBAT.dichas.clear();}
// el aviso de un jefe que ronda la calle ya no sirve a quien entró a PM-01 o bajó al túnel: lo mira updRadio (radio.js)
const rubenYaNo=t=>!!RUBAT.calle&&t===RUBAT.calle&&escenas.current!=="superficie";
// una de esas frases, sin repetir hasta que salgan todas
function rubenElige(L){
  const D=RUBAT.dichas;let q=L.filter(t=>!D.has(t));
  if(!q.length){for(const t of L)D.delete(t);q=L;}
  const t=q[Math.floor(Math.random()*q.length)];D.add(t);return t; // Math.random: no toca las reglas
}
function rubenComenta(txt,urge,va={}){const t=txt.replace(/\{(\w+)\}/g,(m,k)=>va[k]??"");radio(t,t,urge?"#ff5060":"#ffcf8a","RUBÉN");return t;}

/* ---- dónde ---- */
const RUBEN_RUMBOS=["al oriente","al suroriente","al sur","al surponiente","al poniente","al norponiente","al norte","al nororiente"]; // el norte es -z
function rubenDonde(x,z,vaga){ // vaga: solo hacia dónde
  const dx=x-st.x,dz=z-st.z,d=Math.hypot(dx,dz);
  return d<RUBEN_AT.alLado?"al lado tuyo":RUBEN_RUMBOS[(Math.round(Math.atan2(dz,dx)/(Math.PI/4))+8)%8]+(vaga?d<RUBEN_AT.cerca?", cerca":", no sé a cuánto":", a "+Math.round(d/10)*10+" metros");
}
const rubenReal=()=>AVZ.on&&AVZ.C.guarda==="torreMedica"; // los lugares son los del Maipú real
const rubenLugar=(x,z,mas=0)=>rubenReal()&&RUBEN_LUGARES.filter(q=>Math.hypot(q.x-x,q.z-z)<q.r+mas).sort((a,b)=>a.r-b.r)[0]||null;

/* ---- peligro: el jefe que todavía no se ve. De cerca y en cada fase habla rubenJefes ---- */
const rubenVino=k=>RUBAT.t-(RUBAT.vino[k]??-1e9); // s desde que avisó de ese jefe
function rubenViene(){
  for(const e of enemies){
    const k=e.isBoss&&e.hp>0&&!e.avisada&&!(e.ten&&LIN.p.noche)?rubenJefe(e):"";if( /* en «La línea» ya habló de él */!RUBEN_DICE[k]||rubenVino(k)<RUBEN_AT.vieneCada)continue;
    const d=Math.hypot(e.x-st.x,e.z-st.z);if(d<=JEF.cerca||d>RUBEN_AT.viene||e.sud?.acc==="oculto"||e.jx&&(JEFX[e.jx].oculto?.(e)||JEFX[e.jx].quieto?.(e)))continue;
    RUBAT.vino[k]=RUBAT.t;RUBAT.calle=rubenComenta(rubenElige(RUBEN_DICE[k]),true,{donde:rubenDonde(e.x,e.z,nocheCiega())});
  }
}

/* ---- aire: la llama radioAire (ciclo-aire.js). dijo: en este cuadro ya salió un aviso de aire. poco: queda un cuarto o apenas alcanza para volver ---- */
function rubenReta(dt,poco,dist,dijo){
  RUBAT.poco=poco;if(!poco)return;
  const A=RUBAT.aire||(RUBAT.aire={n:0,t:RUBEN_AT.aireCada,dist});
  if(dijo){A.t=RUBEN_AT.aireCada;A.dist=dist;return;}
  if((A.t-=dt)>0||RADIO.va)return;
  const vuelve=dist<RUBEN_AT.aireCasa||dist<A.dist-RUBEN_AT.aireAvance;A.t=RUBEN_AT.aireCada;A.dist=dist;
  if(!vuelve&&A.n<RUBEN_DICE.reto.length)rubenComenta(RUBEN_DICE.reto[A.n++]);
}

/* ---- compañeros: la llama cicloSuceso (ciclo-red.js). false: no habló y basta con el aviso corto ---- */
function rubenCaido(id,k){
  const o=otros.get(id),L=RUBEN_DICE[k];
  if(!o||!L||red.duelo||st.inmovil||introActiva(INT.p)||performance.now()/1000<(RUBAT.cayo[id]||0))return false;
  RUBAT.cayo[id]=performance.now()/1000+RUBEN_AT.caidoCada;
  const {x,z}=o.pos,tunel=enTunel(x,z),q=tunel?null:rubenLugar(x,z,15),mide=!st.pm&&!o.s.pm&&tunel===enTunel(st.x,st.z);
  const donde=[tunel?"en el túnel":q&&q.en,mide&&rubenDonde(x,z)].filter(Boolean).join(", ")||"allá arriba";
  rubenComenta(rubenElige(L),true,{donde,quien:red.jugadores.find(j=>j.id===id)?.nombre||"Alguien"});return true;
}

/* ---- ambiente: solo en calma, tras un rato de radio callada y con mucho tiempo entre uno y otro ---- */
const rubenCalma=()=>!st.inmovil&&st.hp>hpMax()*0.5&&!ciclo.nivel&&!RUBAT.poco&&!ciclo.aire.ahogo&&AVZ.a.fase!==1&&!MJ.g&&
  !enemies.some(e=>{const d=e.hp>0?Math.hypot(e.x-st.x,e.z-st.z):1e9;return d<RUBEN_AT.susto||e.prov>0&&d<RUBEN_AT.pelea||e.isBoss&&d<RUBEN_AT.viene;});
function rubenAmbiente(dt){
  const R=RUBAT,A=RUBEN_AT,q=rubenLugar(st.x,st.z),id=q?q.id:"";
  R.amb-=dt;R.calla=RADIO.va?A.calla:R.calla-dt;
  if(id===R.lugar)R.ahi+=dt;else{R.lugar=id;R.ahi=0;}
  if(R.amb>0||R.calla>0||!rubenCampana()||!rubenCalma())return;
  const libre=L=>L.filter(t=>!R.dichas.has(t)),arena=TORMENTA.cuanto(st.x,st.z)>0.5;
  const L=[arena?RUBEN_DICE.tormenta:[],q&&R.ahi>=A.quieto?q.txt:[],NOC.k>=0.5?RUBEN_DICE.noche:[]].map(libre).find(L=>L.length);
  if(!L)return;
  R.amb=A.ambiente;rubenComenta(rubenElige(L));
}
function rubenAtento(dt){ // en cada cuadro en la superficie, desde rubenPaso
  RUBAT.t+=dt;if(introActiva(INT.p)||red.duelo)return;
  rubenViene();rubenAmbiente(dt);
}

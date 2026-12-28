/* Metrorunners · js/juego/jefe-tendido.js — reglas del TENDIDO, abominación de 9 m que ronda de noche por las azoteas.
   Los linieros que subieron a devolver la luz, fundidos en uno: un hombre enorme cuelga de sus propios cables entre dos postes, que son sus
   antebrazos, con la descarga entre las costillas abiertas. Vive arriba: salta de techo en techo, baja y sube por las fachadas (y ataca colgado de ellas), y pisa la calle para cazar.
   Corre igual jugando solo y en el servidor (allá dentro de redEnMundo). Cada ataque avisa con su pose y su sonido, y no siempre termina igual (ariVariante):
   latigazo  lanza un cable (el piso avisa por dónde cae): iza al que toca y lo muerde, o el cable queda vivo en el suelo. Al izado lo suelta un compañero pegándole en la cara, o la atleta zafándose
   desplome  le hace sombra a alguien y se deja caer encima: solo, con una onda, o rebotando otra vez. Después caza un rato abajo, con la panza a la vista (×2,5)
   tormenta, postes, estaca y descarga: en jefe-tendido-rayos.js
   piso      desde la fase 2 electrifica lo que pisa: salir o subirse a algo. Sus rayos castigan a los que están juntos (jefe-fases.js)
   Cara      tapada por el pelo aguanta; cuando se carga la estática se lo levanta y ahí recibe ×3. Si le pegan harto mientras carga, pierde el ataque
   Bornes    los tres aisladores del espinazo se rompen a balazos (se ven desde arriba o cuando trepa): cada uno lo aturde y al tercero se viene abajo
   Números en CONFIG.jefeTendido, aquí abajo y en jefe-tendido-rayos.js; cuerpo y sonido en jefe-tendido-vista.js; cómo pisa y trepa, en jefe-tendido-marcha.js.
   JEFX: los jefes con modelo propio nuevos se enchufan al motor por esta tabla (zombis-motor, combate, armas, red) en vez de un if cada uno.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const JEFX={}; // nombre del jefe → sus funciones: prepara, piensa, golpe, apunta, parte, ver, recibe, noche, aire, pruebaEn; y en el navegador modelo, anima, impacto, cae, caidos, borra, probar
const jefxDe=e=>e&&e.jx?JEFX[e.jx]:null;
function jefxAire(x,y,z){let k=1;for(const n in JEFX)if(JEFX[n].aire)k*=JEFX[n].aire(x,y,z);return k;}
function jefxNoche(dt){if(PROBADOR.on)return;for(const n in JEFX)if(JEFX[n].noche)JEFX[n].noche(dt);}
function jefxVer(L,j){const o={};let hay=false;for(const n in JEFX){const v=JEFX[n].ver&&JEFX[n].ver(L,j);if(v){o[n]=v;hay=true;}}return hay?o:undefined;}
const jefxOlvida=j=>{for(const k of ["ariV","sudV","ahoV","besV","pesV","tenV"])j[k]=null;}; // volvió de un corte: se le cuentan los jefes de nuevo
function jefxRecibe(o){for(const n in o)if(JEFX[n])JEFX[n].recibe(o[n]);}
const jefxPrueba=w=>w.prueba&&JEFX[w.prueba]?JEFX[w.prueba].pruebaEn:null;

/* ---- El Tendido. Segundos, metros y radianes; los daños son a nivel 1 ---- */
CONFIG.jefeTendido={ nombre: "EL TENDIDO", noche: 0.5, zona: { x0: -520, x1: -320, z0: -435, z1: -175 }, lejos: 45, aggro: 62, // noche: de 0 (día) a 1
    vida: 6500, vidaPorJugador: 0.75, nivelMin: 4, xpMul: 3, esc: 3.6, radio: 1.6, blanco: 3.2, // radio: en la calle pasa las patas por encima de lo chico
    vel: { techo: 5.2, piso: 6.4, muro: 4.2, furia: 1.25 }, giro: 2.4, arranque: 7, gira: { toma: 7, frena: 5, para: 8 }, // con cuánto peso gira y se detiene: rad/s² al partir y al frenar el giro, m/s² al parar
    salto: { max: 30, sube: 14, agacha: 0.55, vuela: [0.85, 1.6], aterriza: 0.5, cada: [3, 7] }, // max: metros de borde a borde · sube: lo más alto que salta hacia arriba
    trepa: 0.75, corona: 0.9, desciende: 0.85, pie: 0.7,
    dano: { carcasa: 0.4, pata: 0.6, cabeza: 1.3, cara: 3.5, vientre: 3, borne: 1, fuego: 1 }, borneVida: 0.035, sueltaVida: 0.014, cortaVida: 0.022, // cortaVida: daño a la cara, mientras carga, que le hace perder el ataque
    ciego: 2.5, // s sin ver a nadie antes de cambiarse de techo
     derribadoMul: 1.6,
    acecha: [1.1, 2.2], pausa: [0.7, 1.5], recupera: 0.9, chispazo: 1.7, derribado: 6.5, seva: 2.2, furia: 0.66,
    latigazo: { llega: 30, ancho: 1.4, aviso: 0.86, iza: 0.9, dano: 12, muerde: 2.6, danoMuerde: 7, lanza: 12, sube: 7 },
    desplome: { alcance: 30, aviso: 1.2, vuela: 0.9, radio: 6.5, dano: 30, empuje: 12 },
    arco: { alcance: 34, aviso: 1.12, radio: 3.2, dano: 22, entre: 0.5 },
    descarga: { radio: 18, aviso: 0.8, dano: 20, vel: 13 },
    calle: [8, 13], // cuánto caza abajo antes de volver a subir
    pruebaEn: { x: -430, y: 0.05, z: -170 }, pruebaSale: null }; // ?jefe=tendido
// el poniente es de casas bajas sin azotea: ronda los edificios al norte de la plaza y de la torre médica
CONFIG.jefeTendido.zonaReal={ x0: -180, x1: 10, z0: -260, z1: -40 };
if(typeof MAIPU_REAL_ON!=="undefined"&&MAIPU_REAL_ON)Object.assign(CONFIG.jefeTendido,{zona:CONFIG.jefeTendido.zonaReal,pruebaEn:{x:-40,y:0.05,z:-180}});
const TEN=CONFIG.jefeTendido;
const TEN_ACC=["anda","nace","agacha","vuela","aterriza","desciende","baja","pie","trepa","sube","corona","acecha","latigo","iza","muerde","salta","cae","golpe","carga","arco","pisa","descarga","chispazo","derriba","derribado","recupera","seva","vivo","rebota","rueda","postes","estaca","duda","sostiene","tendido"]; // las tres últimas, solo en «La línea» (linea.js)
const TEN_SOLO={}; // lo que en red guarda cada sala (w.ten)
const tendidoVivo=()=>enemies.find(e=>e.ten&&e.hp>0)||null;
// cuerpo en reposo (1 = 3,6 m): alto del cuerpo, de la panza y bornes de arriba; los usan las reglas para saber qué se ve
const TEN_CUERPO=1.75,TEN_BORNES=[[0,2.121,0.068,"de"],[0,1.972,0.235,"cuerpo"],[0,1.797,0.403,"cuerpo"]]; // y el hueso que los lleva
const TEN_PEGADO=0.75; // en la pared baja el cuerpo: queda a 1 de la fachada

/* ---- azoteas ---- techos libres de la zona (losas sin nada encima), con los saltos posibles entre ellos ---- */
let TEN_T=null;
function tenTechos(){
  if(TEN_T)return TEN_T;
  const Z=TEN.zona,L=[];
  for(const b of boxes){
    if(!(b.y0>4&&b.y1>=8&&b.y1<=36&&b.y1-b.y0<3&&b.x1-b.x0>=7&&b.z1-b.z0>=7))continue;
    const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;if(cx<Z.x0||cx>Z.x1||cz<Z.z0||cz>Z.z1||L.some(t=>t.b===b))continue;
    if(qBoxes(b.x0+1,b.x1-1,b.z0+1,b.z1-1).some(o=>o!==b&&o.y0>=b.y1-0.1&&o.y0<b.y1+6&&(o.x1-o.x0)*(o.z1-o.z0)>4&&o.x0<b.x1-1&&o.x1>b.x0+1&&o.z0<b.z1-1&&o.z1>b.z0+1))continue;
    L.push({b,x0:b.x0,x1:b.x1,z0:b.z0,z1:b.z1,y:b.y1,v:[]});
  }
  L.sort((p,q)=>p.x0-q.x0||p.z0-q.z0); // mismo orden en el servidor y en cada navegador
  L.forEach((a,i)=>{a.i=i;L.forEach((c,k)=>{if(a===c)return;const d=Math.hypot(Math.max(0,a.x0-c.x1,c.x0-a.x1),Math.max(0,a.z0-c.z1,c.z0-a.z1));if(d<=TEN.salto.max&&c.y-a.y<=TEN.salto.sube)a.v.push(k);});});
  return TEN_T=L;
}
// sobre cuál techo está parado (o saltando) el jugador; -1 si en ninguno
const tenTechoDe=s=>tenTechos().findIndex(t=>s.x>t.x0&&s.x<t.x1&&s.z>t.z0&&s.z<t.z1&&s.y>t.y-0.5&&s.y<t.y+4);
// punto de ese techo más cercano a (x,z), m metros hacia adentro del borde
const tenDentro=(t,x,z,m=2)=>({x:clamp(x,t.x0+m,t.x1-m),z:clamp(z,t.z0+m,t.z1-m)});
// fachadas: 0 da a +x, 1 a -x, 2 a +z, 3 a -z
const TEN_N=[[1,0],[-1,0],[0,1],[0,-1]];
const tenMuro=(t,l)=>l===0?t.x1:l===1?t.x0:l===2?t.z1:t.z0;
// lado del edificio que da hacia (x,z)
function tenLado(t,x,z){const d=[x-t.x1,t.x0-x,z-t.z1,t.z0-z];let m=0;for(let i=1;i<4;i++)if(d[i]>d[m])m=i;return m;}
// fachada por la que bajar hacia (x,z): la que da hacia allá, si abajo hay calle libre; si no, otra
function tenLadoLibre(e,t,x,z){
  const p=tenLado(t,x,z),L=[p,...[0,1,2,3].filter(l=>l!==p)];
  for(const l of L){const m=tenEnMuro(t,l,x,z,0),n=TEN_N[l],bx=m.x+n[0]*(TEN.radio+1.2),bz=m.z+n[1]*(TEN.radio+1.2);if(!ariTopa(e,bx,bz)&&groundYAt(bx,bz)<1)return l;}
  return p;
}
// punto de la fachada l de t a la altura y, en la vertical más cercana a (x,z)
function tenEnMuro(t,l,x,z,y){const n=TEN_N[l],w=tenMuro(t,l);return n[0]?{x:w+n[0]*0.05,y,z:clamp(z,t.z0+3,t.z1-3)}:{x:clamp(x,t.x0+3,t.x1-3),y,z:w+n[1]*0.05};}

/* ---- dónde está ---- a.sup 0 calle · 1 techo · 2 fachada · 3 en el aire. a.B: punto de apoyo bajo el cuerpo ---- */
const tenSup=a=>a.sup;
// pone e.x, e.z, e.air y e.h a partir del apoyo: así le llegan los tiros y la red lo manda como a cualquiera
function tenCuerpo(e){
  const a=e.ten,B=a.B,s=TEN.esc;
  if(a.sup===2){const n=TEN_N[a.lado];e.x=B.x+n[0]*TEN_PEGADO*s;e.z=B.z+n[1]*TEN_PEGADO*s;e.air=Math.max(0.01,B.y-1.3*s);e.h=2.6*s;}
  else{e.x=B.x;e.z=B.z;e.air=Math.max(a.sup===0?0:0.01,B.y);e.h=2.45*s;}
  e.y=0;e.g.position.set(e.x,e.air,e.z);
}
// el apoyo a partir de lo que manda la red (x, z, air y la fachada)
function tenBase(e){
  const a=e.ten,s=TEN.esc;
  if(a.sup===2){const n=TEN_N[a.lado];return{x:e.x-n[0]*TEN_PEGADO*s,y:(e.air||0)+1.3*s,z:e.z-n[1]*TEN_PEGADO*s};}
  return{x:e.x,y:e.air||0,z:e.z};
}

/* ---- la noche ---- */
const tenHora=w=>w.prueba==="tendido"?[0,1]:w.hora!=null?[w.hora,1]:[CICLO.horaEn((performance.now()-w.t0)/1000),0];
function tendidoNoche(dt){
  const S=redMundo?(redMundo.ten||(redMundo.ten={})):TEN_SOLO,h=redMundo?tenHora(redMundo)[0]:CICLO.ahora(),prueba=redMundo?redMundo.prueba==="tendido":typeof AVZ!=="undefined"&&AVZ.prueba==="tendido",e=tendidoVivo();
  if(!prueba&&cazTiene("tendido"))return; // lo están cazando, o cazan a otro (caceria.js)
  const espera=!prueba&&linEspera(),lin=e&&e.ten.linea;if(lin)return; // en «La línea» lo lleva la misión. Antes de terminarla se lo ve solo de lejos
  if(e&&espera&&e.ten.acc!=="seva"&&(linDe().fase||distJugadores(e.x,e.z)<LIN_LEJOS[1])){S.ya=true;tenPoner(e,"seva");return;}
  if(!prueba&&espera&&linDe().fase)return;
  if(!prueba&&CICLO.en(h).noche<TEN.noche){S.ya=false;if(e&&e.ten.acc!=="seva")tenPoner(e,"seva");return;}
  if(!prueba&&torreEnVela())S.ya=true;
  if(e){S.t=0;if(!prueba&&torreEnVela()&&e.ten.acc!=="seva")tenPoner(e,"seva");return;}
  if(prueba&&(S.t=(S.t||0)+dt)>(S.ya?15:2))S.ya=false;else if(prueba)return;
  if(S.ya||!prueba&&jefesEsperan()||!players.some(j=>!j.st.pm))return;
  if(tendidoLlega(prueba,espera?LIN_LEJOS[0]:TEN.lejos))S.ya=true;
}
function tendidoLlega(prueba,lejos=TEN.lejos){
  const T=tenTechos();if(!T.length)return null;
  const Z=TEN.zona,dentro=players.some(j=>j.st.x>Z.x0-80&&j.st.x<Z.x1+80&&j.st.z>Z.z0-80&&j.st.z<Z.z1+80);
  if(!prueba&&!dentro)return null; // nace donde lo puedan ver: si no hay nadie cerca espera
  let L=T.filter(t=>t.v.length&&distJugadores((t.x0+t.x1)/2,(t.z0+t.z1)/2)>(prueba?25:lejos));
  if(prueba)L.sort((p,q)=>distJugadores((p.x0+p.x1)/2,(p.z0+p.z1)/2)-distJugadores((q.x0+q.x1)/2,(q.z0+q.z1)/2));
  const t=prueba?L[0]:L[(simRnd()*L.length)|0];if(!t)return null;
  const c=tenDentro(t,(t.x0+t.x1)/2,(t.z0+t.z1)/2,3),e=tendidoNace(c.x,c.z);
  // asoma por la fachada que da hacia el jugador más cercano y se encarama
  const j=players.reduce((m,q)=>!m||Math.hypot(q.st.x-c.x,q.st.z-c.z)<Math.hypot(m.st.x-c.x,m.st.z-c.z)?q:m,null),l=j?tenLado(t,j.st.x,j.st.z):0,n2=TEN_N[l];
  const a=e.ten;a.k=t.i;a.lado=l;a.sup=2;a.arriba=1;a.B=tenEnMuro(t,l,c.x,c.z,t.y-2);e.g.rotation.y=Math.atan2(n2[0],n2[1]);
  tenTramo(e,"corona",{a:{...tenDentro(t,a.B.x,a.B.z,2.6),y:t.y},T:TEN.corona*1.6,sup:1});tenPoner(e,"nace");tenCuerpo(e);
  return e;
}
// con la vida que toca según cuántos son. También en su cacería (caceria-jefes.js)
function tendidoNace(x,z){
  const lvl=Math.max(TEN.nivelMin,...players.map(j=>j.prog.lvl)),e=spawnZombieAt("tendido",x,z,{lvl,forzar:true,bossName:TEN.nombre});
  e.hp=e.max=Math.round(TEN.vida*(1+TEN.vidaPorJugador*(jefGente()-1))*(1+CJ_.danoPorNivel*(lvl-1)));
  e.ten.bv.fill(e.max*TEN.borneVida);e.prov=1e9;return e;
}
function tendidoModelo(){const g=new THREE.Group();g.rotation.order="YXZ";const zm={g,v:"tendido",jx:"tendido",atk:0,J:{},legs:[],arms:[]};if(!SIN_DIBUJO)tendidoViste(zm);return zm;}
function tendidoPrepara(e){
  Object.assign(e,{r:TEN.radio,blanco:TEN.blanco,h:2.45*TEN.esc,pisa:1.2,giro:TEN.giro,arranque:TEN.arranque,kbRes:1e-6,xpMul:TEN.xpMul,announced:true,jx:"tendido"});
  e.ten={acc:"anda",antes:"",t:0,n:1,sup:1,k:0,lado:0,arriba:1,B:{x:e.x,y:0,z:e.z},tr:null,T:1,ruta:[],meta:null,pausa:1.5,salto:simRR(...TEN.salto.cada),ult:"",v:0,lado2:0,
    bornes:7,bv:[1,1,1],cara:0,ciego:0,vars:{},vr:0,dos:0,largo:0,sobre:null,preso:null,presoId:0,cabeza:0,calle:0,furia:false,obj:null,dir:0,parte:"carcasa",tiros:0,fase:1,sueloT:5,piso:false};
}
function tenPoner(e,acc){const a=e.ten;a.antes=a.acc;a.acc=acc;a.t=a.v=a.cara=0;a.n++;if(acc!=="iza"&&acc!=="muerde")a.preso=null;a.presoId=a.preso?a.preso.id??1:0;if(!SIN_DIBUJO)tendidoSuena(e);}
// tramo de movimiento con hora: de dónde, a dónde, cuánto dura y en qué superficie queda. La vista lo usa para girar el cuerpo (tenInclina)
function tenTramo(e,tipo,o){const a=e.ten;a.tr={tipo,de:{...a.B},a:o.a,T:o.T,sup:o.sup,alto:o.alto||0,lado:o.lado??a.lado,k:o.k??a.k};a.T=o.T;if(o.sup===3||tipo==="vuela"||tipo==="cae"||tipo==="derriba")a.sup=3;}
function tenAvanzaTramo(e){
  const a=e.ten,q=a.tr;if(!q)return true;
  const u=clamp(a.t/q.T,0,1),k=q.tipo==="vuela"||q.tipo==="cae"||q.tipo==="derriba"?u:ariSuave(u);
  // al doblar el borde del techo primero sale y después baja (y al subir, al revés): en diagonal, el cuerpo cortaba la esquina por dentro del edificio
  const b=q.tipo==="desciende"||q.tipo==="corona",ex=u=>ariSuave(clamp(u/0.6,0,1)),kh=!b?k:q.tipo==="corona"?1-ex(1-u):ex(u),kv=!b?k:q.tipo==="corona"?ariSuave(clamp(u/0.6,0,1)):1-ariSuave(clamp((1-u)/0.6,0,1));
  a.B.x=lerp(q.de.x,q.a.x,kh);a.B.z=lerp(q.de.z,q.a.z,kh);a.B.y=lerp(q.de.y,q.a.y,kv)+q.alto*4*u*(1-u);
  if(u>=1){a.sup=q.sup;a.lado=q.lado;a.k=q.k;a.tr=null;return true;}
  return false;
}
// inclinación del cuerpo: 0 parado, π/2 cabeza arriba en la fachada, -π/2 cabeza abajo. La vista y las reglas la sacan de lo mismo
function tenInclina(a){
  const ar=a.arriba>0?Math.PI/2:-Math.PI/2,u=clamp(a.t/(a.T||1),0,1),k=ariSuave(u);
  switch(a.acc){
    case"trepa":return ar*k;case"corona":case"nace":return ar*(1-k);case"desciende":return ar*k;case"pie":return ar*(1-k);
    case"derriba":return a.antes==="sube"||a.antes==="baja"||a.sup===2?ar*(1-k):0;
  }
  return a.sup===2?ar:0;
}

/* ---- dónde le duele ---- zona: 0 carcasa · 1 cara · 2 panza · 3 patas · 10 a 12 bornes ---- */
const TEN_PUNTOS=[[1,"cabeza",0,2.155,-0.94,0.18,0.22],[2,"cuerpo",0,1.27,-0.03,0.32,0.26],...TEN_BORNES.map((p,i)=>[10+i,p[3],p[0],p[1],p[2],0.05,0.06])];
const _tenP=new THREE.Vector3();
// arriba del cuerpo, en el mundo
function tenArriba(a){const p=tenInclina(a),n=a.sup===2?TEN_N[a.lado]:a.tr&&a.tr.sup===2?TEN_N[a.tr.lado]:[0,0];return Math.abs(p)<0.01?[0,1,0]:[n[0]*Math.sin(Math.abs(p)),Math.cos(p),n[1]*Math.sin(Math.abs(p))];}
function tendidoApunta(e,ox,oy,oz,dx,dy,dz){
  const a=e.ten,H=e.zm.K&&e.zm.K.h;if(!H)return 0;
  let zona=0,md=1;
  for(const [n,h,x,y,z,an,al] of TEN_PUNTOS){
    if(n>9&&!(a.bornes&1<<n-10))continue;
    const o=TEN_ORI[h];H[h].localToWorld(_tenP.set(x-o[0],y-o[1],z-o[2]));const q=e.sc;
    const px=_tenP.x-ox,py=_tenP.y-oy,pz=_tenP.z-oz,t=px*dx+py*dy+pz*dz;if(t<=0)continue;
    const k=Math.hypot(px-dx*t,py-dy*t,pz-dz*t)/(Math.max(an,al)*q);
    if(k<md){md=k;zona=n;}
  }
  if(zona)return zona;
  // lo demás: si el tiro pasa bajo la panza son las patas
  const u=tenArriba(a),B=tenBase(e),t=(B.x-ox)*dx+(B.y-oy)*dy+(B.z-oz)*dz,cx=ox+dx*t-B.x,cy=oy+dy*t-B.y,cz=oz+dz*t-B.z;
  return cx*u[0]+cy*u[1]+cz*u[2]<1.2*e.sc?3:0;
}
// qué parte recibe el golpe de j. El servidor no le cree la panza a quien no está debajo, ni los bornes a quien no los ve
function tendidoParte(e,kb,zona,j){
  if((kb||0)<=0.02)return"fuego";
  const a=e.ten,st=j.st,u=tenArriba(a),B=tenBase(e),s=TEN.esc,cx=e.x,cy=a.sup===2?B.y:B.y+TEN_CUERPO*s,cz=e.z;
  const lado=(st.x-cx)*u[0]+(st.y+1.4-cy)*u[1]+(st.z-cz)*u[2]; // por arriba (+) o por debajo (-) del cuerpo
  if(zona>9&&zona<13&&a.bornes&1<<zona-10&&lado>-1.5)return"borne";
  if(zona===1)return"cabeza";
  if(zona===2&&lado<0.5)return"vientre";
  return zona===3?"pata":"carcasa";
}
function tendidoGolpe(e,dmg,kb,zona,j){
  const a=e.ten,p=a.parte=tendidoParte(e,kb,zona,j);if(a.fin)return cfinGolpe(e);
  if(a.acc==="nace"&&a.t<0.6||a.huye||!a.linea&&!a.caza&&linEspera())return 0;
  if(a.linea&&(a.linea.fase!==LIN_F.pelea||a.linea.vencido))return 0;
  if(p==="borne"&&(a.bv[zona-10]-=dmg)<=0){
    a.bornes&=~(1<<zona-10);if(!SIN_DIBUJO)tendidoRevienta(e,zona-10);
    if(!a.bornes){if(a.caza){a.mocho=true;cazRompe(e);}tenDerriba(e);}else if(!["derriba","derribado","vuela","cae"].includes(a.acc)){tenSuelta(e,"chispazo");}
  }
  if(p==="cabeza"&&["carga","rueda","postes","pisa"].includes(a.acc)&&(a.cara+=dmg)>=e.max*TEN.cortaVida){const k=TEN.dano.cara;tenPoner(e,"chispazo");return cazTope(e,dmg*k);}
  if(p==="cabeza"&&a.preso&&a.preso!==j&&(a.cabeza+=dmg)>=e.max*TEN.sueltaVida)tenSuelta(e,"chispazo");
  const da=cazTope(e,dmg*(p==="cabeza"?lerp(TEN.dano.cabeza,TEN.dano.cara,a.linea&&a.linea.cortada?1:tenCarga(a)):jefEntra(e,"tendido",p,TEN.dano[p]))*(a.acc==="derribado"?TEN.derribadoMul:1));
  if(!a.linea)jefVence(e,a,da);
  return a.linea?linGolpe(e,da):da;
}
// recupera los aisladores; en su cacería, si ya le reventaron los tres, no
function tenRecarga(e){const a=e.ten;if(a.mocho)return;a.bornes=7;a.bv.fill(e.max*TEN.borneVida);}
// sin bornes se viene abajo: cae a la calle junto al edificio y queda temblando
function tenDerriba(e){
  const a=e.ten;tenSuelta(e,null);
  let q={x:a.B.x,z:a.B.z};
  if(a.linea&&a.sup!==0){const t=tenTechos()[a.k],c=tenDentro(t,a.B.x,a.B.z,3);tenTramo(e,"derriba",{a:{...c,y:t.y},T:0.5,sup:1,alto:0.6});tenPoner(e,"derriba");return;} // en «La línea» cae en el mismo techo
  if(a.sup!==0){const t=tenTechos()[a.k];if(t){const l=a.sup===2?a.lado:tenLado(t,a.B.x+Math.sin(-e.g.rotation.y)*5,a.B.z-Math.cos(e.g.rotation.y)*5),n=TEN_N[l],m=tenEnMuro(t,l,a.B.x,a.B.z,0);q={x:m.x+n[0]*(TEN.radio+2),z:m.z+n[1]*(TEN.radio+2)};a.lado=l;}}
  if(ariTopa(e,q.x,q.z))for(let r=2;r<14&&ariTopa(e,q.x,q.z);r+=2)for(let b=0;b<6.28;b+=0.8)if(!ariTopa(e,q.x+Math.cos(b)*r,q.z+Math.sin(b)*r)){q={x:q.x+Math.cos(b)*r,z:q.z+Math.sin(b)*r};break;}
  tenTramo(e,"derriba",{a:{x:q.x,y:0,z:q.z},T:a.sup===0?0.35:0.5+Math.sqrt(a.B.y/9.8),sup:0,alto:a.sup===0?0.5:1});tenPoner(e,"derriba");
}

/* ---- avisos y golpes (ZA) ---- */
{
  const {add,hit,pd}=ZA._;
  ZA.cable=(e,o)=>{const S=avpBanda({x:o.x,z:o.z,y:o.y||0,a:o.a,len:o.len,w:o.w,chispa:1,luz:AVPQ.fria});return add({cable:e,o,step(){if(!enemies.includes(e))return false;S.paso(this.t/o.wind);if(this.t>=o.wind)S.pega();return this.t<o.wind+0.1;},end(){S.fin();}});};
  // el piso donde va a caer: crece su sombra y llueve gravilla. El que siga ahí al final recibe el golpe y sale volando
  ZA.desplome=(e,o)=>{const S=avpCirculo({x:o.x,z:o.z,y:o.y||0,r:o.r,cae:1,grieta:0,luz:0});
    return add({step(){if(!enemies.includes(e))return false;S.paso(this.t/o.wind);
      if(this.t<o.wind)return true;
      S.pega();
      for(const j of players){const st=j.st;if(pd(j,o.x,o.z)>o.r||Math.abs(st.y-(o.y||0))>3||!hit(o.dmg,j,o.x,o.z,o.y||0))continue;const d=pd(j,o.x,o.z)||1;st.vx+=(st.x-o.x)/d*o.push;st.vz+=(st.z-o.z)/d*o.push;if(st.hp>0)st.vy=Math.max(st.vy,6);}
      return false;},end(){S.fin();}});};
  // rayos: el piso se carga en cada punto, uno un poco después del anterior; si le cortan la carga, los que faltan no caen
  ZA.arcos=(e,o)=>{ // cada punto puede traer su radio (r) y cuándo empieza (t0)
    const L=o.donde.map((p,i)=>({r:o.r,t0:i*o.entre,...p}));
    return add({step(){
      let vivo=false;
      for(const p of L){if(p.ya)continue;vivo=true;const t=this.t-p.t0;if(t<0)continue;
        (p.S=p.S||avpCirculo({x:p.x,z:p.z,y:p.y,r:p.r,chispa:1,luz:AVPQ.fria})).paso(t/o.wind);
        if(t<o.wind)continue;
        p.ya=true;p.S.pega();if(!SIN_DIBUJO)tendidoRayo(e,p);
        for(const j of players)if(pd(j,p.x,p.z)<p.r&&Math.abs(j.st.y-p.y)<2.5){const n=o.junta?L.filter(q=>pd(j,q.x,q.z)<q.r&&Math.abs(j.st.y-q.y)<2.5).length:1;hit(Math.round(o.dmg*Math.min(JEF.racimo.tope,1+(o.junta||0)*(n-1))),j);}
      }
      return vivo&&!tenCorta(e);
    },end(){for(const p of L)if(p.S)p.S.fin();}});};
}

/* ---- rutas ---- pasos: {ir:x,z} caminar en lo que pisa · {salta:k} · {baja} por la fachada a la calle · {sube:k} por la fachada al techo k ---- */
function tenCamino(T,de,a){ // saltos de techo en techo (lista de índices) o null
  if(de===a)return[de];const pre=new Map([[de,-1]]),c=[de];
  for(let i=0;i<c.length;i++)for(const k of T[c[i]].v)if(!pre.has(k)){pre.set(k,c[i]);if(k===a){const r=[a];let x=a;while((x=pre.get(x))>=0)r.unshift(x);return r;}c.push(k);}
  return null;
}
// a dónde despega y dónde cae para pasar de t a u
function tenSaltoEntre(t,u){const c={x:(u.x0+u.x1)/2,z:(u.z0+u.z1)/2},p=tenDentro(t,c.x,c.z,1.6),q=tenDentro(u,p.x,p.z,2.2);return[p,q];}
function tenRutaA(e,k,x,z){ // al techo k (y si dice x,z, a ese punto de él)
  const a=e.ten,T=tenTechos(),R=[];
  if(a.sup===1){
    const c=tenCamino(T,a.k,k);
    if(c){for(let i=1;i<c.length;i++){const [p]=tenSaltoEntre(T[c[i-1]],T[c[i]]);R.push({ir:p},{salta:c[i]});}}
    else{const u=T[k],l=tenLadoLibre(e,T[a.k],(u.x0+u.x1)/2,(u.z0+u.z1)/2),m=tenEnMuro(T[a.k],l,(u.x0+u.x1)/2,(u.z0+u.z1)/2,0);R.push({ir:tenDentro(T[a.k],m.x,m.z,2.6)},{baja:l},{sube:k});}
  }else R.push({sube:k});
  if(x!==undefined)R.push({ir:tenDentro(T[k],x,z,1.8)});
  a.ruta=R;
}
// el techo más cercano al que se puede subir desde la calle en línea recta
function tenTechoCerca(e,x,z){
  let m=null,md=1e9;
  for(const t of tenTechos()){const l=tenLado(t,e.x,e.z),w=tenEnMuro(t,l,e.x,e.z,0),n=TEN_N[l],bx=w.x+n[0]*(TEN.radio+0.6),bz=w.z+n[1]*(TEN.radio+0.6),d=Math.hypot(bx-e.x,bz-e.z)+Math.hypot(bx-x,bz-z)*0.3;
    if(d<md&&!ariTopa(e,bx,bz)&&!tapado(e.x,1.5,e.z,bx,1.5,bz)){md=d;m=t;}}
  return m;
}
// desde la calle: el techo más cercano al que alcanza de un salto (hacia x,z si puede)
function tenTechoSalto(e,x,z){
  const B=e.ten.B;let m=null,md=1e9;
  for(const t of tenTechos()){const d=Math.hypot(Math.max(0,t.x0-B.x,B.x-t.x1),Math.max(0,t.z0-B.z,B.z-t.z1));if(d>TEN.salto.max||t.y>TEN.salto.sube+8)continue;const s=d+Math.hypot((t.x0+t.x1)/2-x,(t.z0+t.z1)/2-z)*0.2;if(s<md){md=s;m=t;}}
  return m;
}
// gira con peso: toma vuelo, y afloja antes de quedar de frente. Devuelve cuánto le falta
function tenGira(e,ang,vel,dt){
  const a=e.ten,G=TEN.gira,f=ariGiro(e.g.rotation.y,-ang-Math.PI/2),q=Math.abs(f),meta=Math.sign(f)*Math.min(vel,Math.sqrt(2*G.frena*q)),w=a.gv||0;
  a.gv=w+clamp(meta-w,-G.toma*dt,G.toma*dt);a.giro=true;
  if(q<0.02&&Math.abs(a.gv)<0.3){a.gv=0;e.g.rotation.y+=f;return 0;}
  e.g.rotation.y+=Math.sign(a.gv)===Math.sign(f)?clamp(a.gv*dt,-q,q):a.gv*dt;return Math.abs(ariGiro(e.g.rotation.y,-ang-Math.PI/2));
}
// al dejar de caminar no se clava: el cuerpo sigue un poco y se detiene
function tenInercia(e,x,z,dt){
  const a=e.ten,B=a.B,q=a.lleva||(a.lleva={x:0,z:0}),vx=(B.x-x)/dt,vz=(B.z-z)/dt,v=Math.hypot(vx,vz);
  if(v>0.3){q.x=vx;q.z=vz;return;}
  const w=Math.hypot(q.x,q.z),n=Math.max(0,w-TEN.gira.para*dt);if(a.sup>1||w<0.05){q.x=q.z=0;return;}
  q.x*=n/w;q.z*=n/w;let nx=B.x+q.x*dt,nz=B.z+q.z*dt;
  if(a.sup===1){const p=tenDentro(tenTechos()[a.k],nx,nz,1.2);nx=p.x;nz=p.z;}else if(ariTopa(e,nx+q.x*0.2,nz+q.z*0.2)){q.x=q.z=0;return;}
  B.x=nx;B.z=nz;a.v=n;
}
// ejecuta el paso que toca; true si terminó la ruta
function tenSigue(e,dt){
  const a=e.ten,T=tenTechos(),p=a.ruta[0];if(!p)return true;
  const vel=(a.sup===0?TEN.vel.piso:a.sup===2?TEN.vel.muro:TEN.vel.techo)*(a.furia?TEN.vel.furia:1);
  if(p.ir){
    const d=Math.hypot(p.ir.x-a.B.x,p.ir.z-a.B.z);
    if(d<0.8){a.ruta.shift();return!a.ruta.length;}
    if(a.sup===0){e.x=a.B.x;e.z=a.B.z;const mv=ariCamina(e,p.ir.x,p.ir.z,vel,dt);a.B.x=e.x;a.B.z=e.z;a.v=mv;a.atasco=mv<vel*0.25?(a.atasco||0)+dt:0;
      if(a.atasco>1.2){a.atasco=0;const u=a.lugar?null:tenTechoSalto(e,p.ir.x,p.ir.z);a.ruta=u?[{salta:u.i}]:[];return!u;}} // atascado entre edificios: salta derecho a un techo
    else{const t=T[a.k],ang=Math.atan2(p.ir.z-a.B.z,p.ir.x-a.B.x),f=tenGira(e,ang,TEN.giro*1.4,dt),k=Math.max(0,Math.cos(Math.min(f,Math.PI/2)));a.v=Math.min(vel,a.v+TEN.arranque*dt,a.ruta[1]&&a.ruta[1].ir?vel:Math.max(1.2,Math.sqrt(2*TEN.gira.para*d)));const s=Math.min(d,a.v*k*dt);
      const q=tenDentro(t,a.B.x+Math.cos(ang)*s,a.B.z+Math.sin(ang)*s,1.2);a.B.x=q.x;a.B.z=q.z;}
    return false;
  }
  if(p.salta!==undefined){
    const u=T[p.salta],t=T[a.k],q=a.sup===0?tenDentro(u,a.B.x,a.B.z,2.2):tenSaltoEntre(t,u)[1],ang=Math.atan2(q.z-a.B.z,q.x-a.B.x);
    if(tenGira(e,ang,TEN.giro*1.6,dt)>0.12)return false;
    a.ruta.shift();a.dir=ang;a.sig={x:q.x,y:u.y,z:q.z,k:u.i};tenPoner(e,"agacha");return false;
  }
  if(p.baja!==undefined){ // se asoma al borde y se descuelga cabeza abajo
    const t=T[a.k],l=p.baja,n=TEN_N[l],ang=Math.atan2(n[1],n[0]);
    if(tenGira(e,ang,TEN.giro*1.6,dt)>0.1)return false;
    a.ruta.shift();a.arriba=-1;const m=tenEnMuro(t,l,a.B.x,a.B.z,t.y-2.2);tenTramo(e,"desciende",{a:m,T:TEN.desciende,sup:2,lado:l});tenPoner(e,"desciende");return false;
  }
  if(p.sube!==undefined){
    const t=T[p.sube];if(!t){a.ruta.shift();return false;}
    if(a.sup===2&&a.k===t.i){a.ruta.shift();a.arriba=1;tenPoner(e,"sube");return false;}
    const l=tenLado(t,a.B.x,a.B.z),w=tenEnMuro(t,l,a.B.x,a.B.z,0),n=TEN_N[l],bx=w.x+n[0]*(TEN.radio+0.6),bz=w.z+n[1]*(TEN.radio+0.6);
    if(a.sup!==0){a.ruta.shift();return false;}
    if(Math.hypot(bx-a.B.x,bz-a.B.z)>1.2){
      if(ariTopa(e,bx,bz)||tapado(a.B.x,1.5,a.B.z,bx,1.5,bz)||Math.hypot(bx-a.B.x,bz-a.B.z)>40){const u=tenTechoSalto(e,bx,bz);a.ruta[0]=u?{salta:u.i}:{ir:{x:bx,z:bz}};return false;} // no llega caminando: salta
      a.ruta.unshift({ir:{x:bx,z:bz}});return false;}
    if(tenGira(e,Math.atan2(-n[1],-n[0]),TEN.giro*1.6,dt)>0.1)return false;
    a.ruta.shift();a.arriba=1;a.k=t.i;tenTramo(e,"trepa",{a:{...w,y:2.2},T:TEN.trepa,sup:2,lado:l,k:t.i});tenPoner(e,"trepa");return false;
  }
  a.ruta.shift();return!a.ruta.length;
}

/* ---- pensar ---- */
const tenSirve=j=>j.st.hp>0&&!j.st.inmovil&&!j.st.pm;
const tenOjo=e=>{const a=e.ten,B=a.B,s=TEN.esc;return a.sup===2?{x:e.x,y:B.y,z:e.z}:{x:B.x,y:B.y+TEN_CUERPO*s,z:B.z};};
function tenVe(e,st){const o=tenOjo(e);return!tapado(o.x,o.y,o.z,st.x,st.y+1.2,st.z);}
function tenElige(e,j,d){
  const a=e.ten,st=j.st,ve=tenVe(e,st),L=[],mete=(k,n)=>{if(n>0)L.push([k,k===a.ult?n*0.15:n]);},o=tenOjo(e),dv=Math.hypot(d,st.y-o.y);
  const abajo=st.y<a.B.y-4;
  const C=TEN,junto=Math.abs(st.y-a.B.y)<2.2; // junto: los dos en la calle o en el mismo techo
  mete("latigo",ve&&dv<C.latigazo.llega-1&&dv>6&&!st.agT?2.5:0);
  const sin=a.linea&&a.linea.cortada; // sin corriente no hay rayos
  mete("desplome",(a.sup!==0&&abajo||(a.lugar||a.linea&&tenTechoDe(st)>=0)&&d>7)&&d<C.desplome.alcance&&st.onGround!==false&&ariCielo(st)?(a.sup===2||a.lugar?1.5:3):0);
  mete("arco",!sin&&dv<C.arco.alcance&&(ve||d<16)&&ariCielo(st)?2:0);
  mete("postes",!sin&&d<C.postes.alcance&&(ve||d<16)&&st.y<1.6&&ariCielo(st)&&!ZA.lista.some(q=>q.postes===e)?2:0);
  mete("estaca",a.sup!==2&&junto&&d<C.estaca.alcance?4:0);
  mete("descarga",!sin&&a.sup!==2&&junto&&d<C.descarga.radio-2?(d<8?2.5:1.5):0);
  mete("piso",!sin&&a.fase>1&&a.sup!==2&&junto&&a.sueloT<=0&&d<C.descarga.radio-6?3:0);
  if(!L.length)return null;
  let n=simRnd()*L.reduce((s,q)=>s+q[1],0);for(const [k,w] of L)if((n-=w)<=0)return k;
  return L[0][0];
}
function tenEmpieza(e,k,j){
  const a=e.ten,st=j.st,o=tenOjo(e);a.ult=k;e.obj=j;a.pausa=simRR(...TEN.pausa);a.piso=false;
  if(k==="latigo"){const C=TEN.latigazo,ang=ariAdelanta(e,st,C.aviso*0.6);a.dir=ang;ariVariante(a,"latigo",2);ZA.cable(e,{x:o.x,z:o.z,a:ang,len:a.largo=Math.min(C.llega,Math.hypot(st.x-o.x,st.z-o.z)+3),w:C.ancho,wind:C.aviso,y:tenPiso(st)});tenPoner(e,"latigo");}
  else if(k==="desplome"){ariVariante(a,"desplome",3);tenSobre(e,st,TEN.desplome,"salta");}
  else if(TEN_EMPIEZA[k])TEN_EMPIEZA[k](e,j);
  else{tenPoner(e,"pisa");}
}
function tenAgarra(e){
  const a=e.ten,C=TEN.latigazo,o=tenOjo(e),c=Math.cos(a.dir),s=Math.sin(a.dir);
  return players.filter(p=>{const st=p.st,dx=st.x-o.x,dz=st.z-o.z,d=dx*c+dz*s;
    return tenSirve(p)&&!habLibre(p)&&!(st.trF>0)&&st.dashT<=0&&st.invuln<=0&&d>0&&d<C.llega&&Math.abs(dz*c-dx*s)<C.ancho+0.25&&!tapado(o.x,o.y,o.z,st.x,st.y+1,st.z);
  }).sort((p,q)=>Math.hypot(p.st.x-o.x,p.st.z-o.z)-Math.hypot(q.st.x-o.x,q.st.z-o.z))[0]||null;
}
// la presa va de donde la tomó hasta la cara
function tenBoca(e){const a=e.ten,s=TEN.esc,ry=e.g.rotation.y,fx=-Math.sin(ry),fz=-Math.cos(ry),B=a.B;
  if(a.sup===2){const n=TEN_N[a.lado];return{x:B.x+n[0]*1.6*s,y:B.y+(a.arriba>0?0.8:-1)*s,z:B.z+n[1]*1.6*s};}
  return{x:B.x+fx*1.15*s,y:B.y+1.75*s,z:B.z+fz*1.15*s};}
function tenLleva(e,u){
  const a=e.ten,st=a.preso.st,k=ariSuave(u),b=tenBoca(e);
  st.x=lerp(a.ax,b.x,k);st.z=lerp(a.az,b.z,k);st.y=lerp(a.ay,b.y,k)+Math.sin(Math.PI*k)*2;st.vx=st.vy=st.vz=0;st.agT=0.12;st.onGround=false;
}
function tenSuelta(e,acc){
  const a=e.ten,q=a.preso,C=TEN.latigazo;
  if(q&&players.includes(q)&&q.st.hp>0&&!q.st.inmovil){const st=q.st,ry=e.g.rotation.y,pared=a.sup===2&&TEN_N[a.lado],fx=pared?pared[0]:-Math.sin(ry),fz=pared?pared[1]:-Math.cos(ry);Object.assign(st,{agT:0,vx:fx*C.lanza,vz:fz*C.lanza,vy:C.sube,rising:false,zafa:false});st.invuln=Math.max(st.invuln,0.6);}
  a.preso=null;a.presoId=0;if(acc)tenPoner(e,acc);
}
// con quién se queda (jefPeso)
function tenBlanco(e,L){const o=tenOjo(e);let j=null,bd=1e9;for(const q of L){const d=jefPeso(e,q,Math.hypot(q.st.x-o.x,q.st.z-o.z,(q.st.y-o.y)*0.5));if(d<bd){bd=d;j=q;}}return j;}
// ¿desde ese techo, asomado al borde, se lo ve?
function tenVeDesde(t,st){const p=tenDentro(t,st.x,st.z,2.4);return!tapado(p.x,t.y+TEN_CUERPO*TEN.esc,p.z,st.x,st.y+1.2,st.z);}
// colgado de la fachada también ataca, si está bien agarrado (lejos del borde y del suelo)
function tenDePared(e,dt,j,d){
  const a=e.ten,t=tenTechos()[a.k];if(!j||a.huye||d>TEN.latigazo.llega||(a.pausa-=dt*jefRitmo(e,a.fase))>0||a.t<0.4||a.B.y<5||a.B.y>t.y-3)return false;
  const k=tenElige(e,j,d);if(!k)return false;tenEmpieza(e,k,j);return true;
}
function tendidoPiensa(e,dt){
  const a=e.ten,G=a.lugar,Z=G?G.zona:TEN.zona,m=G?12:40,T=tenTechos();a.t+=dt;e.flash-=dt;e.prov=10;e.stun=0;e.kx=e.kz=0;a.v*=a.acc==="anda"?1:0;const bx0=a.B.x,bz0=a.B.z;
  a.fase=Math.max(a.fase,jefFase(e));a.sueloT-=dt;if(jefCae(e,a,dt)&&a.sup<2&&!a.tr){a.ruta.length=0;tenPoner(e,"chispazo");} // a fierrazos en las patas pierde el pie
  if(!a.furia&&e.hp<e.max*TEN.furia){a.furia=true;tenRecarga(e);} // en la segunda fase se recarga entero
  if(a.huye&&cazCorre(e,dt)||a.linea&&linLleva(e,dt)){if(enemies.includes(e)){tenCuerpo(e);zAnimate(e,dt,a.v);if(!SIN_DIBUJO)dibujarEnemigo(e);}return;} // en su cacería, escapa (caceria.js)
  const L=players.filter(j=>tenSirve(j)&&j.st.x>Z.x0-m&&j.st.x<Z.x1+m&&j.st.z>Z.z0-m&&j.st.z<Z.z1+m);
  jefTurno(e,dt);const j=tenBlanco(e,L),st=j&&j.st,d=j?Math.hypot(st.x-a.B.x,st.z-a.B.z):0,cerca=j&&d<TEN.aggro;
  if(TEN_SIGUE[a.acc])TEN_SIGUE[a.acc](e,dt,j);
  else switch(a.acc){
    case"nace":tenAvanzaTramo(e);if(a.t>=a.T){a.arriba=1;tenPoner(e,"anda");}break;
    case"anda":{
      if(a.sup===0){a.calle-=dt;}
      if(cerca){
        e.obj=j;a.pausa-=dt*jefRitmo(e,a.fase);
        const k=a.pausa<=0&&tenElige(e,j,d);if(k){tenEmpieza(e,k,j);break;}
        if(a.sup===1)a.ciego=tenVe(e,st)?0:a.ciego+dt;if(a.ciego>TEN.ciego&&a.salto>0.1&&!a.ruta.length)a.salto=0; // no lo ve: se cambia de techo ya
        // abajo un rato y vuelve a las alturas
        if(!G&&a.sup===0&&a.calle<=0&&!a.ruta.length){const t=tenTechoCerca(e,st.x,st.z);if(t)a.ruta=[{sube:t.i}];a.calle=4;}
        if(a.sup===0&&!a.ruta.length){if(d>9){a.ruta=[{ir:{x:st.x,z:st.z}}];}else tenGira(e,Math.atan2(st.z-a.B.z,st.x-a.B.x),TEN.giro,dt);}
        // arriba: se cambia al techo desde donde mejor lo ve, saltando
        if(a.sup===1&&!a.ruta.length&&(a.salto-=dt)<=0){
          a.salto=simRR(...TEN.salto.cada);const t=T[a.k];
          const c=t.v.map(i=>T[i]).filter(u=>{const cx=(u.x0+u.x1)/2,cz=(u.z0+u.z1)/2;return Math.hypot(cx-st.x,cz-st.z)<TEN.aggro*0.7;}).sort((p,q)=>Math.abs(Math.hypot((p.x0+p.x1)/2-st.x,(p.z0+p.z1)/2-st.z)-18)-Math.abs(Math.hypot((q.x0+q.x1)/2-st.x,(q.z0+q.z1)/2-st.z)-18));
          const ven=c.filter(u=>tenVeDesde(u,st)),ciego=a.ciego>TEN.ciego;a.ciego=0; // primero los techos desde donde se lo ve
          if(ciego&&!ven.length&&st.y<3){const l=tenLadoLibre(e,t,st.x,st.z),w=tenEnMuro(t,l,st.x,st.z,0);a.ruta=[{ir:tenDentro(t,w.x,w.z,2.6)},{baja:l}];} // desde ningún techo: baja por la fachada a buscarlo
          else if(c.length&&(ciego||simRnd()<0.75)){const q=ven.length?ven:c;tenRutaA(e,q[(simRnd()*Math.min(2,q.length))|0].i,st.x,st.z);}
          else{const p=tenDentro(t,st.x,st.z,1.8);a.ruta=[{ir:p}];} // al borde que da hacia él
        }
        if(a.sup===1&&!a.ruta.length)tenGira(e,Math.atan2(st.z-a.B.z,st.x-a.B.x),TEN.giro,dt);
      }else if(G){if(!a.ruta.length&&Math.hypot(G.centro.x-a.B.x,G.centro.z-a.B.z)>4)a.ruta=[{ir:{x:G.centro.x,z:G.centro.z}}];} // en su guarida no hay techos: vuelve al medio
      else if(a.sup===0&&!a.ruta.length){const t=tenTechoCerca(e,a.B.x,a.B.z)||tenTechoSalto(e,a.B.x,a.B.z);if(t)a.ruta=[{sube:t.i}];}
      else if(!a.ruta.length&&a.sup===1&&(a.salto-=dt)<=0){ // ronda: de techo en techo, a veces por la fachada
        a.salto=simRR(...TEN.salto.cada);const t=T[a.k];
        if(t.v.length&&simRnd()<0.8)tenRutaA(e,t.v[(simRnd()*t.v.length)|0]);
        else{const u=T[(simRnd()*T.length)|0];if(u!==t){const l=tenLadoLibre(e,t,(u.x0+u.x1)/2,(u.z0+u.z1)/2),w=tenEnMuro(t,l,(u.x0+u.x1)/2,(u.z0+u.z1)/2,0);a.ruta=[{ir:tenDentro(t,w.x,w.z,2.6)},{baja:l},{sube:u.i}];}}
      }
      if(a.ruta.length)tenSigue(e,dt);
      break;
    }
    case"agacha":if(a.t>=TEN.salto.agacha){const q=a.sig,dd=Math.hypot(q.x-a.B.x,q.z-a.B.z),Tv=clamp(0.75+dd/34,...TEN.salto.vuela);tenTramo(e,"vuela",{a:{x:q.x,y:q.y,z:q.z},T:Tv,sup:1,alto:3+dd*0.18+Math.max(0,q.y-a.B.y)*0.5,k:q.k});tenPoner(e,"vuela");}break;
    case"vuela":if(tenAvanzaTramo(e)){tenPoner(e,"aterriza");}else ariEncara(e,a.dir,4,dt);break;
    case"aterriza":if(a.t>=TEN.salto.aterriza)tenPoner(e,"anda");break;
    case"desciende":if(tenAvanzaTramo(e))tenPoner(e,"baja");break;
    case"baja":{if(tenDePared(e,dt,j,d))break;a.B.y-=TEN.vel.muro*(a.furia?TEN.vel.furia:1)*dt;if(a.B.y<=2.2){a.B.y=2.2;const n=TEN_N[a.lado];tenTramo(e,"pie",{a:{x:a.B.x+n[0]*(TEN.radio+1.2),y:0,z:a.B.z+n[1]*(TEN.radio+1.2)},T:TEN.pie,sup:0});tenPoner(e,"pie");a.calle=simRR(...TEN.calle);}break;}
    case"pie":if(tenAvanzaTramo(e)){a.arriba=1;tenPoner(e,"anda");}break;
    case"trepa":if(tenAvanzaTramo(e))tenPoner(e,"sube");break;
    case"sube":{if(tenDePared(e,dt,j,d))break;const t=T[a.k];a.B.y+=TEN.vel.muro*(a.furia?TEN.vel.furia:1)*dt;if(a.B.y>=t.y-2.2){a.B.y=t.y-2.2;tenTramo(e,"corona",{a:{...tenDentro(t,a.B.x,a.B.z,2.6),y:t.y},T:TEN.corona,sup:1});tenPoner(e,"corona");}break;}
    case"corona":if(tenAvanzaTramo(e)){a.arriba=1;a.salto=Math.min(a.salto,1.5);tenPoner(e,"anda");}break;
    case"latigo":if(a.sup!==2)ariEncara(e,a.dir,3,dt);if(a.t>=TEN.latigazo.aviso){const q=a.vr===1?null:tenAgarra(e);if(!q){if(a.vr===1)tenVivo(e,st);else tenPoner(e,"recupera");break;}
      a.preso=q;a.cabeza=0;a.ax=q.st.x;a.ay=q.st.y;a.az=q.st.z;a.pica=0;q.st.zafa=false;tenPoner(e,"iza");hurt(ariDano(e,TEN.latigazo.dano),q);if(q.st.hp>0&&!q.st.inmovil)tenLleva(e,0);}break;
    case"iza":case"muerde":{
      const q=a.preso,s=q&&q.st,C=TEN.latigazo;
      if(!s||!players.includes(q)||!tenSirve(q)||habLibre(q)){if(s)s.agT=0;a.preso=null;tenPoner(e,"recupera");break;}
      if(s.zafa){s.zafa=false;if((q.vocacion||q.prog.voc)==="atleta"){tenSuelta(e,"chispazo");break;}}
      if(a.acc==="iza"){tenLleva(e,a.t/C.iza);if(a.t>=C.iza)tenPoner(e,"muerde");break;}
      tenLleva(e,1);if((a.pica+=dt)>=0.5){a.pica=0;muerde(ariDano(e,C.danoMuerde/2),q,"jefe");if(!tenSirve(q))break;}
      if(a.t>=C.muerde)tenSuelta(e,"recupera");
      break;
    }
    case"arco":if(a.t>=0.6)tenPoner(e,"recupera");break;
    case"duda":{const Q=LIN_.interruptor;ariEncara(e,Math.atan2(Q.z-a.B.z,Q.x-a.B.x),5,dt);if(a.t>=2.6)tenPoner(e,"anda");break;} // mira el interruptor
    case"derriba":if(tenAvanzaTramo(e)){a.arriba=1;a.calle=TEN.derribado+4;tenPoner(e,"derribado");}break;
    case"derribado":if(a.t>=TEN.derribado){tenRecarga(e);tenPoner(e,"recupera");}break;
    case"seva":if(a.t>=TEN.seva){removeEnemy(e);return;}break;
    default:if(a.acc==="recupera"&&a.sup<2&&jefCadena(e,a,a.fase,j,tenElige,tenEmpieza,a.B.x,a.B.z))break;if(a.t>=(a.acc==="chispazo"?TEN.chispazo:TEN.recupera*jefDescanso(a))){if(a.acc==="recupera")a.seg=0;tenPoner(e,a.sup===2?(a.arriba>0?"sube":"baja"):"anda");} // recupera, chispazo: en la fachada sigue por donde iba
  }
  if(a.acc!=="anda"&&a.ruta.length&&!["agacha","vuela","aterriza","desciende","baja","pie","trepa","sube","corona"].includes(a.acc))a.ruta.length=0; // un ataque corta la ruta
  if(!a.giro)a.gv=0;a.giro=false;
  if(a.acc==="anda"&&dt>0&&!a.tr&&!(a.sup===1&&!T[a.k]))tenInercia(e,bx0,bz0,dt);else if(a.lleva)a.lleva.x=a.lleva.z=0;
  tenCuerpo(e);
  zAnimate(e,dt,a.v);if(!SIN_DIBUJO)dibujarEnemigo(e);
}

/* ---- red: [id, n, acción, de qué viene, superficie, techo, fachada, arriba, duración del tramo ×10, bornes, a quién tiene] ---- */
function tendidoVer(L,j){
  const V=j.tenV||(j.tenV=new Map()),o=[],ya=new Set();
  for(const e of L){
    if(!e.ten)continue;
    const a=e.ten,q=[e.id,a.n,TEN_ACC.indexOf(a.acc),TEN_ACC.indexOf(a.antes),a.sup,a.k,a.lado,a.arriba,Math.round((a.T||1)*10),a.bornes,a.presoId],k=q.join();
    ya.add(e.id);if(V.get(e.id)!==k){V.set(e.id,k);o.push(q);}
  }
  for(const id of V.keys())if(!ya.has(id))V.delete(id);
  return o.length?o:undefined;
}
function tendidoRecibe(L){
  for(const [id,n,acc,antes,sup,k,lado,arriba,T,bornes,preso] of L){
    const e=ZR.porId.get(id),a=e&&e.ten;if(!a)continue;
    if(!a.llego){a.llego=true;a.bornes=bornes;} // llegó así: en su guarida ya no los trae
    for(let i=0;i<3;i++)if(a.bornes&1<<i&&!(bornes&1<<i))tendidoRevienta(e,i);
    if(a.n!==n){Object.assign(a,{antes:TEN_ACC[antes],acc:TEN_ACC[acc],t:0,n});tendidoSuena(e);}
    Object.assign(a,{sup,k,lado,arriba,T:T/10,bornes,presoId:preso,preso:preso?otros.get(preso)||players[0]:null});
  }
}
Object.assign(JEFX.tendido={},{prepara:tendidoPrepara,piensa:tendidoPiensa,golpe:tendidoGolpe,apunta:tendidoApunta,parte:tendidoParte,ver:tendidoVer,recibe:tendidoRecibe,noche:tendidoNoche,muere:e=>cazMuere(e),modelo:tendidoModelo,pruebaEn:TEN.pruebaEn,
  oculto:()=>false});

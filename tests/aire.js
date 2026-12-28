// Aire de una salida: cuánto dura el filtro de la base caminando, la recarga de PM-01 y los compresores de la calle, con las reglas del servidor (sin navegador).
// Uso: node tests/aire.js   (parte de npm run test:rapido). Con el mapa real, que es donde están puestos los compresores.
process.env.MAPA_PRUEBA = 'real';
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} aire.${n} ${JSON.stringify(d)}`); };
evaluar(`redServidor();var anda={vx:6.5,vz:0,onGround:true,dashT:0,airJumps:1,sprinting:false,peso:0};
  var dura=(x,z)=>{const a=nuevoAire(),e=aireEntorno(x,0.2,z);let t=0;while(a.cartucho.seg>0&&t<3600){airePaso(a,anda,e,0.1,{});t+=0.1;}return +(t/60).toFixed(1);};`);

// (a) caminando por el centro, unos 10 min; y el nivel manda: 10, 15 y 20
const A = evaluar(`(()=>{const F=AIRE_.filtro,niveles=F.minutos.map((m,i)=>{const n=F.nivel;F.nivel=i+1;const s=filtroLleno()/60;F.nivel=n;return s;});
  return{nivel:F.nivel,niveles,centro:dura(-30,-90),templo:dura(-800,20)};})()`);
prueba('dura', A.nivel === 1 && A.niveles.join() === '10,15,20' && A.centro >= 9 && A.centro <= 11 && A.templo < A.centro, A);

// (a2) una misión en un edificio apura: adentro de la torre, trotando, el filtro da entre 13 y 15 min (daba casi 17); en el túnel se gasta como antes
const M = evaluar(`(()=>{const T=AVZ_.torre,e=aireEntorno(T.x,0.2,T.z-3),t=aireEntorno(conX(4.6),0.2,conZ(100)),g=aireGasto(anda,e);return{adentro:e.interior,min:+(filtroLleno()/60/g).toFixed(1),tunel:+(aireGasto(anda,t)/t.zona).toFixed(2)};})()`);
prueba('misionApura', M.adentro && M.min > 13 && M.min < 15 && M.tunel === evaluar('AIRE_.tunel'), M);

// (b) PM-01 lo llena de a poco y adentro no gasta
const B = evaluar(`(()=>{const a=nuevoAire(),e=aireEntorno(44,-12,-52,true),L=filtroLleno(),pasa=s=>{for(let i=0;i<s*20;i++)airePaso(a,anda,e,0.05,{});return +(a.cartucho.seg/L).toFixed(2);};
  a.cartucho.seg=0;return{mitad:pasa(AIRE_.filtro.recarga/2),lleno:pasa(AIRE_.filtro.recarga/2+0.1),sigue:pasa(60)};})()`);
prueba('refugio', Math.abs(B.mitad - 0.5) < 0.03 && B.lleno === 1 && B.sigue === 1, B);

// (c) cada compresor da +40 % una vez por jugador y por salida; lo decide el servidor
const C = evaluar(`(()=>{const w=redMundoNuevo(),js=[1,2].map(id=>Object.assign(crearJugador(id),{usos:[],golpes:[],zonas:[],vistos:new Map(),vocacion:"medica",ruido:0,ciclo:[0,0,0,0],caida:null,caidas:0}));
  const q=AIRE_.compresores.puntos[0],pide=(j,id=q.id)=>{j.usos.push(["aire","compresor",id]);redPasoCiclo(w,js,0.05);return w.mis.ev.splice(0).filter(e=>e[1].t==="compresor"&&e[1].j===j.id).length;};
  for(const j of js)Object.assign(j.st,{x:q.x,y:q.y,z:q.z,pm:false});
  const [a,b]=js,r={primera:pide(a),segunda:pide(a),otro:pide(b),lejos:pide(a,AIRE_.compresores.puntos[1].id),raro:pide(a,"__proto__")};
  a.st.pm=true;r.adentro=pide(a);a.st.pm=false;r.otraSalida=pide(a);
  const f=nuevoAire(),L=filtroLleno();f.cartucho.seg=L*0.2;compresorCarga(f);r.de20=+(f.cartucho.seg/L).toFixed(2);f.cartucho.seg=L*0.9;compresorCarga(f);r.de90=+(f.cartucho.seg/L).toFixed(2);return r;})()`);
prueba('compresor', [C.primera, C.segunda, C.otro, C.lejos, C.raro, C.adentro, C.otraSalida].join() === '1,0,1,0,0,0,1' && C.de20 === 0.6 && C.de90 === 1, C);

// (d) el cartucho que se acaba sale solo y queda vacío en la mochila; con puros vacíos no hay cambio: se ahoga
const V = evaluar(`(()=>{const a=nuevoAire(),e=aireEntorno(44,0.2,-40),ev=[];a.cartucho.seg=0.05;a.repuestos.push(nuevoCartucho('basico',1));for(let i=0;i<60;i++)ev.push(...airePaso(a,anda,e,0.1,{mantiene:true}).filter(k=>k!=='tos'));return{ev:ev.join(),vacios:a.repuestos.map(c=>c.seg).join(),puesto:a.cartucho.seg};})()`);
prueba('vacios', V.ev === 'cambio,ahogo' && V.vacios === '0' && V.puesto === 0, V);

// los compresores están en la calle, sobre el suelo y con sitio delante para usarlos (qBoxes trae el cuadro entero: hay que mirar los bordes)
const P = evaluar(`AIRE_.compresores.puntos.map(q=>{const x=q.x+Math.sin(q.giro)*1.2,z=q.z+Math.cos(q.giro)*1.2;
  return{id:q.id,suelo:Math.abs(groundYAt(q.x,q.z,0.5)-q.y)<0.06,afuera:!MAIPU_MAP.interiorAt(q.x,0.5,q.z),libre:!qBoxes(x-0.35,x+0.35,z-0.35,z+0.35).some(b=>b.y1>q.y+0.5&&b.y0<q.y+1.7&&b.x0<x+0.35&&b.x1>x-0.35&&b.z0<z+0.35&&b.z1>z-0.35)};})`);
prueba('puestos', P.length === 4 && P.every(q => q.suelo && q.afuera && q.libre), P);
console.log(fallas ? fallas + ' fallaron' : 'aire OK'); process.exit(fallas ? 1 : 0);

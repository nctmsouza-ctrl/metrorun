// Cuentas de la munición, sin navegador: cuánta se consigue en una salida de 10 min, cuánta cabe y cuánta pide cada jefe. Revisa además el paso de munición entre compañeros (reglas del servidor).
// Uso: node tests/municion.js [--tabla]   (parte de npm run test:rapido). Con --tabla solo muestra los números, sin exigir nada.
// La salida típica y la puntería son supuestos (SALIDA): sirven para comparar antes y después de mover CONFIG, no miden partidas de verdad.
require('./puertos').escenaChica();
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
const tabla = process.argv.includes('--tabla'); let fallas = 0;
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} municion.${n} ${JSON.stringify(d)}`); };
const SALIDA = {
  muebles: { casa: 2, viveres: 1, ropa: 1, oficina: 1, taller: 1, salud: 1, militar: 1 }, armarios: 1, enemigos: 18, nivel: 2,
  tipos: { apretados: 5, atrasado: 5, balon: 2, jauria: 4, manoteo: 2 }, punteria: 0.65, debil: 0.3, // parte de los tiros que pega, y de esos, en el punto débil
  jefeDebil: 0.4 // peleando con un jefe: parte de los tiros que pega donde más le duele
};
const T = evaluar(`(S=>{
  const C=CONFIG,M=C.municion,r={armas:{},jefes:{}},red=n=>Math.round(n*10)/10;
  const J={Ariete:[C.jefeAriete.vida,C.jefeAriete.dano.cuerpo,C.jefeAriete.dano.tanque],Ahogado:[AHO.vida,AHO.dano.cuerpo,AHO.dano.boca],Tendido:[TEN.vida,TEN.dano.pata,TEN.dano.cara],Sudario:[SUD.vida,SUD.dano.cuerpo,SUD.dano.fauces]};
  for(const [id,par] of [["fusil","pistol"],["subfusil","pistol"],["bombeo","pistol"],["cerrojo","pistol"]]){
    const a=C.armas[id],m=M[a.mun],L=[...new Set([a.mun,C.armas[par].mun])],tiro=a.dano*(a.perdigones||1)*(a.perdigones?0.75:1); // de los perdigones llega parte
    // muebles y armarios: lo de botinViaje (al calibre que menos tenga: se supone el del arma que más se usa) y lo de la tabla
    const deTabla=(t,n)=>{const F=LOOT_TABLES[t].filter(esDeCaja),w=F.reduce((s,q)=>s+q.w,0);return n*F.reduce((s,q)=>s+(q.id===a.mun?q.qty*q.w/w:0),0);};
    let muebles=0;for(const k in S.muebles){const q=C.botin.lugares[k];muebles+=S.muebles[k]*(hallaBalas(m.suelta*q.balas)+deTabla(q.tabla,q.tiradas)*C.botin.halla);}
    const nM=Object.values(S.muebles).reduce((s,n)=>s+n,0),arm=S.armarios*hallaBalas(m.suelta*C.botin.armarioMunicion);
    const porEnemigo=C.combate.sueltaProb*hallaBalas(m.suelta)*(typeof munFalta==="function"?1:1/L.length);
    let gasto=0;for(const t in S.tipos){const q=PES_T[t];gasto+=S.tipos[t]*C.campamentos.vidaBaseZombi*q.vida*(1+C.campamentos.vidaEscalaNivel*(S.nivel-1))/(tiro*(1+C.jugador.danoPorNivel*(S.nivel-1))*(1+S.debil*(q.debil-1))*S.punteria);}
    const o={inicio:m.inicio,porMueble:red(muebles/nM),porEnemigo:red(porEnemigo),salida:Math.round(muebles+arm+porEnemigo*S.enemigos),gastaEnEnemigos:Math.round(gasto),cabe:m.limite,kg:red(m.limite*m.peso),casillas:Math.ceil(m.limite/C.inventario.piezas[a.mun][2]),cargadores:red(m.limite/a.cap)};
    const h=C.taller.hace.find(q=>q.id===a.mun);o.fabrica=h.n+" por "+Object.entries(h.cuesta).map(q=>q[1]+" "+q[0]).join("+");
    o.jefe={};for(const n in J){const [v,c,d]=J[n];o.jefe[n]=Math.round(v/(tiro*(c*(1-S.jefeDebil)+d*S.jefeDebil)*S.punteria));}
    r.armas[id]=o;
  }
  return r.armas;})(${JSON.stringify(SALIDA)})`);
for (const id in T) console.log(id, JSON.stringify(T[id]));
if (tabla) process.exit(0);
const L = Object.values(T), corto = Object.entries(T).flatMap(([id, o]) => Object.entries(o.jefe).filter(([, n]) => o.cabe < n).map(([j]) => id + ':' + j));
// con la mochila llena alcanza para cualquier jefe, salvo el subfusil (pega poco: pide puntería o compañía), y una salida rinde más de lo que gasta sin llenar la mochila tres veces
prueba('jefes', corto.every(c => c.startsWith('subfusil')) && !corto.includes('subfusil:Ariete') && !corto.includes('subfusil:Ahogado'), { corto });
prueba('salida', L.every(o => o.salida > o.gastaEnEnemigos * 2 && o.salida < o.cabe * 3 && o.inicio < o.cabe / 2 && o.casillas <= 5 && o.kg <= 4), L.map(o => [o.salida, o.gastaEnEnemigos, o.cabe]));

// un arma aguanta unas tres salidas gastando todo lo que se encuentra, y desde que avisa que está gastada queda para más de media: no se rompe a mitad de misión sin haber avisado en la anterior
const D = evaluar('CONFIG.taller'), G = Object.entries(T).map(([id, o]) => [id, +(D.dura[id] / o.salida).toFixed(1), +(D.dura[id] * (1 - D.avisa) / o.salida).toFixed(2)]);
prueba('desgaste', G.every(([, n, q]) => n >= 3 && q > 0.5), G);

// pasar munición: cerca sí; lejos, caído, a sí mismo, en un duelo o con datos raros no (y lo descontado vuelve); lo que no cabe vuelve a quien lo dio, una sola vez
const P = evaluar(`(()=>{redServidor();const w=redMundoNuevo(),js=[1,2].map(i=>Object.assign(crearJugador(i),{usos:[],golpes:[],zonas:[],tiros:[],vistos:new Map(),vocacion:"medica",ruido:0,ciclo:[0,0,0,0,0],arm:armGuardado(),caida:null,caidas:0})),[a,b]=js,r={};
  const cerca=d=>{Object.assign(a.st,{x:0,y:0,z:0,pm:false});Object.assign(b.st,{x:d,y:0,z:0,pm:false});},
    usa=(j,id,dato)=>{j.usos.push(["pasa",id,dato]);redPasoCiclo(w,js,0.01);return w.mis.ev.splice(0).map(e=>e[1]).filter(e=>/^pasa/.test(e.t)).map(e=>[e.t,e.j,e.q||0,e.id,e.n].join()).join("|");};
  cerca(2);r.si=usa(a,"b9","2:30");r.sobra=usa(b,"sobra","1:b9:10");r.demas=usa(b,"sobra","1:b9:25");r.yo=usa(a,"b9","1:30");
  r.raro=[["b9","2:-5"],["b9","2:1.5"],["b9","2:99999"],["__proto__","2:5"],["scrap","2:5"],["sobra","9:b9:1"],["sobra",""],["b9",""]].map(q=>usa(a,...q)).join("");
  cerca(6);r.lejos=usa(a,"b9","2:30");cerca(2);b.st.pm=true;r.piso=usa(a,"b9","2:30");b.st.pm=false;b.st.inmovil=true;r.caido=usa(a,"b9","2:30");b.st.inmovil=false;
  w.duelo=true;r.duelo=usa(a,"b9","2:30");return r;})()`);
const no = 'pasaNo,1,0,b9,30';
prueba('pasar', P.si === 'pasa,1,2,b9,30' && P.sobra === 'pasaNo,1,0,b9,10' && P.demas === '' && P.raro === '' && [P.yo, P.lejos, P.piso, P.caido, P.duelo].every(q => q === no), P);
process.exit(fallas ? 1 : 0);

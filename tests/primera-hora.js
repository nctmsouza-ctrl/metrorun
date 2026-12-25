// La primera hora: orden de Rubén, el voto de la luz al ganar la torre médica, lo que da cada lado y la enfermería que se enciende. Mapa real, con las reglas del servidor.
// Uso: node tests/primera-hora.js   (parte de npm run test:rapido)
process.env.MAPA_PRUEBA = 'real';
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const prueba = (n, f) => { let r; try { r = evaluar(`(()=>{${f}})()`); } catch (e) { r = { ok: false, error: e.message, en: (e.stack || '').split('\n').slice(1, 3).join(' ') }; } if (!r.ok) fallas++; console.log(`${r.ok ? '✔' : '✗'} luz.${n} ${JSON.stringify(r)}`); };
evaluar(`redServidor();
  var w,js,A,C=AVZ_.torre,gana=()=>{A.fase=2;A.vencido=true;},
  sala=(n=1,g)=>{w=redMundoNuevo(g);A=w.mis.torre;js=Array.from({length:n},(_,i)=>Object.assign(crearJugador(i+1),{usos:[],golpes:[],zonas:[],tiros:[],vistos:new Map(),vocacion:"medica",ruido:0,ciclo:[0,0,0,0,0],arm:armGuardado(),caida:null,caidas:0}));for(const j of js)en(j,C.tablero.x,0.17,C.tablero.z);},
  en=(j,x,y,z,pm=false)=>Object.assign(j.st,{x,y,z,vx:0,vy:0,vz:0,pm,onGround:true,hp:100,inmovil:false}),
  paso=(s=0.05)=>{const L=[];for(let t=0;t<s-1e-6;t+=0.05){redPasoMisiones(w,js,0.05);L.push(...w.mis.ev.splice(0).map(e=>e[1].t+(e[1].id?":"+e[1].id:"")));}return L;},
  vota=(i,id)=>{js[i].usos.push(["torre","voto",id]);return paso();};`);
prueba('soloEligeDirecto', `sala();const antes=vota(0,"torre").filter(t=>/voto|luz/.test(t)).length;gana();const L=vota(0,"avenida"),otra=vota(0,"torre").filter(t=>/voto|luz:/.test(t)).length;return{ok:!antes&&L.includes("luz:avenida")&&A.luz==="avenida"&&!otra&&torreLuz!==undefined,antes,L,otra};`);
prueba('mayoriaEmpateYTiempo', `const R={};sala(3);gana();vota(0,"torre");R.uno=A.luz;vota(1,"avenida");R.dos=A.luz;vota(2,"avenida");R.mayoria=A.luz;
  sala(2);gana();vota(1,"avenida");R.falta=A.luz;vota(0,"torre");R.empate=A.luz;
  sala(4);gana();vota(3,"avenida");vota(2,"avenida");vota(0,"torre");R.antes=A.luz;paso(LUZ_.seg+1);R.tiempo=A.luz;
  sala(4);gana();vota(3,"avenida");paso(LUZ_.seg+1);R.sinAnfitrion=A.luz;
  sala(3);gana();vota(2,"avenida");vota(0,"torre");js.pop();paso(0.1);R.seFue=[...A.votos.values()].join();vota(0,"avenida");R.cambia=[...A.votos.values()].join()+A.luz;
  const e={uno:"",dos:"",mayoria:"avenida",falta:"",empate:"torre",antes:"",tiempo:"torre",sinAnfitrion:"avenida",seFue:"torre",cambia:"avenida"};return{ok:JSON.stringify(R)===JSON.stringify(e),R};`);
prueba('noDeLejosNiCualquierCosa', `sala();gana();vota(0,"constructor");vota(0,7);const a=A.luz;js[0].st.x+=12;vota(0,"torre");return{ok:a===""&&A.luz===""&&!A.votos.size,a,l:A.luz};`);
prueba('seGuarda', `sala();gana();vota(0,"avenida");A.enf=true;const g=JSON.parse(JSON.stringify(avanzadaGuardada(A))),f=(o)=>{const r=misionesGuardadas({torre:o}).torre;return[r.luz||"",!!r.enf,r.fase];};
  const v={...g};delete v.luz;delete v.enf;const R=[f(g),f(v),f({...g,luz:"x",enf:1}),f({...g,fase:0,vencido:false})];return{ok:JSON.stringify(R.slice(0,3))===JSON.stringify([["avenida",true,2],["",false,2],["",false,2]])&&R[3][0]===""&&!R[3][1],R};`);
prueba('loQueDaCadaLado', `sala();gana();Object.assign(MISR,w.mis);const den=()=>torreAire(C.tablero.x,0.17,C.tablero.z),fuera=()=>torreAire(C.tablero.x,0.17,C.z+C.fondo),c=[...Object.values(NOC.focos||{})];const R=[den()];A.luz="torre";R.push(den(),fuera(),avenidaClara(LUZ_.avenida.x,LUZ_.avenida.z,40));
  const e=aireEntorno(C.tablero.x,0.17,C.tablero.z,false);A.luz="avenida";R.push(den(),avenidaClara(LUZ_.avenida.x,LUZ_.avenida.z,40),avenidaClara(-774,20,100));return{ok:R.join()==="false,true,false,false,false,true,false"&&e.limpio&&e.llena,R,e};`);
prueba('laEnfermeriaSePrende', `const E=CONFIG.enfermeria;sala(2);en(js[1],E.x,E.y??-6.8,E.z,true);const a=paso(1).includes("enfermeria");gana();en(js[1],0,0,0);const b=paso(1).includes("enfermeria");en(js[1],E.x,E.y??-6.8,E.z,true);const L=paso(2).filter(t=>t==="enfermeria").length;return{ok:!a&&!b&&L===1&&A.enf,a,b,L};`);
prueba('ordenDelTablero', `sala();const L=()=>tableroLista(w.alijo,w.mis).slice(0,3).map(q=>q.id).join(),a=L();gana();return{ok:a==="r:medica,torre,r:mecanico"&&L()==="torre,estanque,r:medica",a,b:L()};`);
prueba('elPacienteCabe', `const P=RSC_.quienes.medica,q=P.paciente;for(const u of DUS)if(duDist(u,q.x,q.z)<45&&u.st!==2){u.st=1;while(!stepDU(u,performance.now(),1e9));}const b=qBoxes(q.x-0.45,q.x+0.45,q.z-1,q.z+1).filter(b=>b.x1>q.x-0.45&&b.x0<q.x+0.45&&b.z1>q.z-1&&b.z0<q.z+1&&b.y1>P.y+0.1&&b.y0<P.y+0.6);return{ok:!b.length,b:b.map(b=>[b.x0,b.y0,b.z0,b.x1,b.y1,b.z1].map(v=>+v.toFixed(2)))};`);
// nadie muere en su primera salida por un jefe que pasaba: esperan a que Catalina esté en casa, o a que alguien del grupo ya sea nivel 25
prueba('losJefesEsperanACatalina', `const T=CONFIG.jefeTendido.zona,S=CONFIG.jefeSudario.plaza,R=[],sale=(casa,lvl)=>{const q=[];for(const [f,Z] of [[tendidoNoche,T],[sudarioNoche,S]]){sala(2);w.hora=23.5;js[1].prog.lvl=lvl;if(casa)w.mis.resc.q.medica.f=RESC_FASE.casa;for(const j of js)en(j,(Z.x0+Z.x1)/2,0,(Z.z0+Z.z1)/2);
    for(let i=0;i<60;i++)redEnMundo(w,js,()=>f(0.1));q.push(w.enemigos.filter(e=>e.ten||e.sud).length);}return q.join();};
  R.push(sale(false,12),sale(true,2),sale(false,RSC_.jefesDesde));return{ok:R.join(" ")==="0,0 1,1 1,1",R};`);
// subir de nivel cuesta cada vez más: en la primera salida (unas 30 criaturas y el rescate) no se pasa del 7, y el 80 sigue estando al alcance
prueba('nivelesConPeso', `const mata=(pg,n)=>{for(let i=0;i<n;i++)sumarXP(pg,xpEnemigo({lvl:pg.lvl},pg));return pg.lvl;},pg={lvl:1,xp:0},R={};mata(pg,30);sumarXP(pg,RSC_.xp);R.salida=pg.lvl;const q={lvl:1,xp:0};let n=0;for(const l of [10,30,80]){while(q.lvl<l){mata(q,1);n++;}R[l]=n;}
  return{ok:R.salida>=5&&R.salida<=7&&R[10]>45&&R[10]<90&&R[30]>200&&R[30]<400&&R[80]<2000,R};`);
console.log(fallas ? `${fallas} prueba(s) de la luz fallaron` : 'luz OK');
process.exit(fallas ? 1 : 0);

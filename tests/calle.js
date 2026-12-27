// Los eventos al azar de la calle (calle.js): cuándo salen, que no se repitan y cada uno de principio a fin, ganado y perdido.
// Uso: node tests/calle.js   (parte de npm run test:rapido). Corre en Node como lo hace el servidor, con el mapa real. Los lugares los revisa tools/calle-lugares.js.
process.env.MAPA_PRUEBA = 'real';
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const solo = process.argv[2];
const prueba = (n, f, ok) => { if (solo && solo !== n) return; let r, bien = false; try { r = evaluar(`(()=>{${f}})()`); bien = !!ok(r); } catch (e) { r = e.stack.split('\n').slice(0, 5).join(' '); } if (!bien) fallas++; console.log(`${bien ? '✔' : '✗'} calle.${n} ${JSON.stringify(r)}`); };
evaluar(`redServidor();
  var w,J,dichos;
  // una sala de día con js jugadores juntos en (x,z), sin comunidades ni focos encima; n: semilla
  var sala=(js=1,x=60,z=-20,n=7)=>{simSemilla(n);w=redMundoNuevo();w.hora=12;dichos=[];J=[];
    for(let i=0;i<js;i++)J.push(Object.assign(crearJugador(i+1),{usos:[],golpes:[],zonas:[],zonasVistas:new Set(),vistos:new Map(),vocacion:"medica",ruido:0,ciclo:[0,0,0,0,0],caida:null,caidas:0}));w.js=J;
    J.forEach((j,i)=>va(j,x+i*2,z));return w;};
  var va=(j,x,z)=>Object.assign(j.st,{x,z,y:groundYAt(x,z),vx:0,vz:0,hp:1000,pm:false,inmovil:false,invuln:0,onGround:true});
  var C=()=>w.mis.calle,mias=()=>[...(C().ev?C().ev.L:[]),...C().sobra],inmortal=true;
  // s segundos; cada(t) false: corta. Solo quedan las Pesadillas del evento
  var pasa=(s,cada)=>{for(let t=0;t<s;t+=0.05){if(cada&&cada(t)===false)return t;if(inmortal)for(const j of J){j.st.hp=1000;j.st.inmovil=false;}
    for(const e of w.enemigos.slice()){const q=mias();if(!q.includes(e)&&!q.includes(e.owner))redEnMundo(w,J,()=>removeEnemy(e));}
    redPasoEnemigos(w,J,0.05);redPasoCiclo(w,J,0.05);for(const e of w.mis.ev.splice(0))if(e[0]==="calle")dichos.push(e[1]);}return s;};
  var pone=tipo=>{C().va=tipo;C().prox=null;pasa(40,()=>!C().ev);return C().ev;};
  var usa=(j,a,id=C().ev?.id)=>{j.usos.push(["calle",a,id]);pasa(0.1);};
  var mata=()=>redEnMundo(w,J,()=>{for(let k=0;k<4;k++)for(const e of enemies.slice())if(mias().includes(e)||mias().includes(e.owner))hitEnemy(e,1e6,0,1,0,0,J[0]);});
  var dijo=k=>dichos.filter(e=>e.q==="dice"&&e.k===k).length,ev=q=>dichos.filter(e=>e.q===q),fama=ci=>w.alijo.com[COMUNIDADES[ci].cfg.id][0];
  var foto=()=>{const f=JSON.stringify(redEnMundo(w,J,()=>calFoto(C())));return JSON.parse(f);};`);

prueba('datos', `const mal=[],I=CONFIG.inventario.piezas,T=[...CAL.auxilio.tipos,...CAL.trampa.grupos.flat(),...CAL.cerco.tipos,...CAL.grabacion.tipos,...CAL.manada.tipos,CAL.sinaire.criatura];
  for(const t of T)if(!PES_T[t])mal.push(t);
  for(const k of CAL_TIPOS)if(CAL_EV[k].llama&&!CAL.dice[k]||!CAL_EV[k].paso)mal.push(k);
  for(const k in CAL.caja){const q=CAL.caja[k];if(!LOOT_TABLES[q.tabla])mal.push(q.tabla);for(const id in q.da)if(!I[id])mal.push(id);}
  for(const k in CAL.dice)for(const t of CAL.dice[k])if(!t||t.length>170)mal.push(k+": "+t.length);
  return [mal,CALLE_LUGARES.length];`, r => !r[0].length && r[1] > 300);

// una salida larga sin hacer nada: no sale antes de tiempo, uno a la vez, todos distintos antes de repetir y la trampa después del auxilio. En PM-01 no corre
prueba('ritmo', `sala();const S=[];let id=0,mal=0,p;
  J[0].st.pm=true;pasa(60);const enPm=C().f;J[0].st.pm=false;
  pasa(3600,t=>{const e=C().ev;if(e&&e.id!==id){id=e.id;S.push([e.tipo,Math.round(C().f)]);}
    if(e&&e.id===id&&S.length>=8)return false;if(e&&t%5<0.05){mata();if(e.t>8)redEnMundo(w,J,()=>calCierra(C()));}});
  return {enPm,S};`, r => r.enPm === 0 && r.S.length >= 8 && r.S[0][1] >= 70 && r.S[0][1] <= 150 && new Set(r.S.slice(0, 6).map(s => s[0])).size === 6 && r.S.findIndex(s => s[0] === 'auxilio') < r.S.findIndex(s => s[0] === 'trampa') && r.S.every((s, i) => !i || s[1] - r.S[i - 1][1] >= 170));

prueba('calla', `const f=q=>{sala();q();C().va="auxilio";pasa(25);return !!C().ev;};
  return {nada:f(()=>{}),plaza:f(()=>va(J[0],100,-80)),jefe:f(()=>{const e=redEnMundo(w,J,()=>spawnZombieAt("ariete",J[0].st.x+60,J[0].st.z,{lvl:3,forzar:true}));C().sobra.push(e);e.hp=e.max=1e9;}),apagado:f(()=>{C().off=true;})};`, r => r.nada && r.plaza && !r.jefe && !r.apagado);

prueba('auxilio', `sala(2);const e=pone("auxilio"),d=Math.hypot(e.x-J[0].st.x,e.z-J[0].st.z),llama=foto(),lejos=e.L.length;va(J[0],e.x+20,e.z);va(J[1],e.x+22,e.z);pasa(1);
  const n=e.L.length,vistas=e.L.filter(q=>Math.hypot(q.x-e.x,q.z-e.z)<7).length;va(J[0],e.x+45,e.z);va(J[1],e.x+45,e.z+2);const cae=pasa(80,()=>e.f!==CAL_F.cae),f2=foto();
  mata();va(J[0],e.x+1.2,e.z);usa(J[0],"levanta");const arriba=e.f,hp=e.yo.humano.hp;pasa(8,()=>e.f===CAL_F.pelea);const libre=e.f,fm=fama(e.ci),xp=ev("xp").length;
  usa(J[0],"sigue");const guia=e.q.de;
  // al metro, caminando por donde se pueda: el rastro es lo que él pisa
  const P=RESC_PM,x0=J[0].st.x,z0=J[0].st.z,l=Math.hypot(P.x-x0,P.z-z0);let k=0;const t=pasa(200,()=>{if(C().ev!==e)return false;k=Math.min(l-3,k+0.05*4);if(rescLejos([e.q.x,0,e.q.z],[J[0].st.x,0,J[0].st.z])>9)k-=0.2;const y=J[0].st;y.x=x0+(P.x-x0)*k/l;y.z=z0+(P.z-z0)*k/l;y.y=0;y.onGround=true;});
  return {d:Math.round(d),llama,lejos,n,vistas,cae:Math.round(cae),pose:f2.p[4],arriba,hp:Math.round(hp),libre,fm,xp,guia,t:Math.round(t),llega:dijo("llega"),fm2:fama(e.ci),da:ev("da").map(q=>q.j)};`,
  r => r.d >= 75 && r.d <= 170 && r.llama.p[4] === 1 && r.lejos === 0 && r.n >= 5 && r.vistas === 0 && r.cae > 6 && r.cae < 80 && r.pose === 2 && r.arriba === 1 && r.hp > 50 && r.libre === 2 && r.fm === 8 && r.xp === 1 && r.guia === 1 && r.llega === 1 && r.fm2 === 18 && r.da.length >= 1);

prueba('auxilioPerdido', `sala();let e=pone("auxilio");pasa(300,()=>C().ev===e);const calla=[dijo("f_calla"),C().ev,Math.round(e.t)];
  sala();e=pone("auxilio");va(J[0],e.x+45,e.z);const cae=pasa(80,()=>e.f!==CAL_F.cae);mata();pasa(50,()=>e.f!==CAL_F.fin);const murio=[dijo("f_muere"),foto().p[4],fama(e.ci)];va(J[0],e.x+100,e.z);pasa(1);return {calla,cae:Math.round(cae),murio,ev:C().ev};`,
  r => r.calla[0] === 1 && !r.calla[1] && r.calla[2] >= 230 && r.murio[0] === 1 && r.murio[1] === 2 && r.murio[2] === 0 && !r.ev);

prueba('sinaire', `sala(2);let e=pone("sinaire");usa(J[0],"aire");const lejos=ev("no").length;va(J[0],e.x+1.5,e.z);usa(J[0],"aire");const da=ev("da").map(q=>[q.j,q.L]),fm=fama(e.ci),f=foto();usa(J[1],"aire");usa(J[0],"aire",99);const no=ev("no").length;
  sala();e=pone("sinaire");va(J[0],e.x+6,e.z);const t=pasa(120,()=>e.f!==CAL_F.fin);pasa(0.3);const L=mias().map(q=>q.variant);return {lejos,da,fm,p:f.p[4],f:f.f,no,t:Math.round(t),L,foto:foto(),ahogo:dijo("ahogo"),cambia:dijo("f_cambia")};`,
  r => r.lejos === 1 && r.da.length === 1 && r.da[0][0] === 1 && r.fm === 15 && r.p === 0 && r.f === 6 && r.no === 3 && r.t >= 75 && r.t < 85 && r.L.join() === 'atrasado' && !r.foto.p && r.ahogo === 1 && r.cambia === 1);

// al que se ayuda no se queda parado: da las gracias, se va corriendo por donde se puede y desaparece sin que nadie lo vea. Con criaturas encima o si nadie lo acompaña, igual
const VA = `const seVa=(e,s)=>{let choca=0,salto=0,fin=0,px=e.q.x,pz=e.q.z,vio=0,corre=0;const x0=px,z0=pz;const t=pasa(s,()=>{if(C().ev!==e){fin=1;return false;}const q=e.q,d=Math.hypot(q.x-px,q.z-pz);salto=Math.max(salto,d);if(d>0.01)corre++;px=q.x;pz=q.z;
    if(e.f===CAL_F.va&&redEnMundo(w,J,()=>eOverlap({r:0.3,h:1.7,y:q.y,paso:0.35},q.x,q.z)))choca++;if(e.f===CAL_F.cae)vio++;return true;});return {fin,t:Math.round(t),d:Math.round(Math.hypot(px-x0,pz-z0)),j:Math.round(Math.min(...J.map(o=>Math.hypot(px-o.st.x,pz-o.st.z)))),choca,salto:+salto.toFixed(2),cayo:vio>0};};`;
prueba('seVa', VA+`const R=[],P=[[60,-20],[-120,60],[310,-60],[430,60],[-45,120],[178,-230]];
  for(const [x,z] of P){sala(1,x,z,x+3);const e=pone("sinaire");if(!e){R.push(null);continue;}const y=e.q.y,muro=[0.6,0.9].some(d=>Array.from({length:16},(_,k)=>k*0.3927).some(a=>redEnMundo(w,J,()=>eOverlap({r:0.3,h:1.7,y,paso:0.3},e.q.x+Math.cos(a)*d,e.q.z+Math.sin(a)*d))));
    va(J[0],e.x+1.5,e.z);usa(J[0],"aire");R.push([muro,seVa(e,90)]);}
  return R;`, r => r.every(Boolean) && r.filter(q => q[0]).length >= 4 && r.every(q => q[1].fin && q[1].d >= 25 && q[1].j >= 30 && !q[1].choca && q[1].salto < 0.5));
prueba('seVaPerseguido', VA+`const R=[];for(let s=1;s<=4;s++){sala(1,60,-20,s);const e=pone("sinaire");va(J[0],e.x+1.5,e.z);pasa(0.4);const L=redEnMundo(w,J,()=>[0,1,2].map(k=>spawnZombieAt("atrasado",e.x+Math.cos(k*2)*9,e.z+Math.sin(k*2)*9,{lvl:1}))).filter(Boolean);C().sobra.push(...L);
    usa(J[0],"aire");pasa(1.5);const lo=L.filter(q=>q.obj===e.yo).length,v=seVa(e,3);R.push([L.length,lo,v.d,v.choca]);
    if(s===4){e.yo.humano.hp=0;pasa(0.5);const c=e.f,p=foto().p[4];va(J[0],e.x+1,e.z);usa(J[0],"levanta");R.push([c,p,e.f,Math.round(e.yo.humano.hp)]);}}
  return R;`, r => r.slice(0, 4).every(q => q[0] >= 2 && q[2] >= 6 && !q[3]) && r.slice(0, 4).some(q => q[1] > 0) && r[4][0] === 4 && r[4][1] === 2 && r[4][2] === 6 && r[4][3] > 0);
// las criaturas se gastan todas las rutas de cada paso: igual parte
prueba('seVaLleno', VA+`sala();const e=pone("sinaire"),g=pesRutaPaso;va(J[0],e.x+1.5,e.z);usa(J[0],"aire");pesRutaPaso=dt=>{g(dt);RUT.fichas=0;RUT.gasto=1e9;};const v=seVa(e,90);pesRutaPaso=g;return v;`, r => r.fin && r.d >= 25 && !r.choca);
prueba('seVaSolo', VA+`sala();const e=pone("auxilio");va(J[0],e.x+20,e.z);pasa(1);mata();pasa(8,()=>e.f===CAL_F.pelea);const libre=e.f;va(J[0],e.x+6,e.z);const t=pasa(60,()=>e.f===CAL_F.libre),f=e.f,dice=dijo("solo");return {libre,t:Math.round(t),f,dice,v:seVa(e,90)};`,
  r => r.libre === 2 && r.t <= 32 && r.f === 6 && r.dice === 1 && r.v.fin && r.v.d >= 25 && !r.v.choca);
prueba('lideres', `sala();const S=new Set();redEnMundo(w,J,()=>{for(let i=0;i<120;i++)S.add(calQuien(C(),60,-20).cu);});return {n:S.size,mal:["osvaldo","marcela","ximena"].filter(q=>S.has(q))};`, r => r.n >= 10 && !r.mal.length);

prueba('trampa', `const R=[];for(let s=1;s<=8;s++){sala(1,60,-20,s);const e=pone("trampa");if(!e){R.push(null);continue;}const antes=e.L.length;va(J[0],e.x+8,e.z);pasa(0.4);const L=e.L.slice(),d=Math.min(...L.map(q=>Math.hypot(q.x-J[0].st.x,q.z-J[0].st.z)));
    const ven=redEnMundo(w,J,()=>L.filter(q=>q.prov>0).length);mata();pasa(4);R.push([antes,L.length,Math.round(d),ven===L.length,dijo("salta"),dijo("f_trampa"),ev("xp").length,!!foto().caja]);}
  sala();const e=pone("trampa");va(J[0],e.x+40,e.z);pasa(0.3);const quieta=e.f;redEnMundo(w,J,()=>emitNoise(e.x+3,e.z,40,"shot"));pasa(0.3);return {R,tiro:[quieta,e.f,e.L.length]};`,
  r => r.R.every(q => q && q[0] === 0 && q[1] >= 4 && q[2] >= 10 && q[3] && q[4] === 1 && q[5] === 1 && q[6] === 1 && q[7]) && r.tiro[0] === 0 && r.tiro[1] === 1 && r.tiro[2] >= 4);

prueba('cerco', `sala(1,120,-20);J[0].st.vx=5;const e=pone("cerco"),a=e.a;pasa(0.3);const antes=e.L.length,avisa=ev("cerco").length,foto0=foto();pasa(CAL.cerco.aviso+0.3);const s=J[0].st,L=e.L,lado=L.map(q=>Math.cos(Math.atan2(q.z-s.z,q.x-s.x)-a)>0?1:-1),d=L.map(q=>Math.round(Math.hypot(q.x-s.x,q.z-s.z)));mata();pasa(1);const fin=C().ev,DJ=dijo("f_cerco"),XP=ev("xp").length;
  const R=[];for(let s=1;s<=4;s++){sala(1,120,-20,s);J[0].st.vx=5;const c=pone("cerco");if(!c)continue;const x=J[0].st.x+Math.cos(c.a)*60,z=J[0].st.z+Math.sin(c.a)*60;va(J[0],x,z);pasa(1);pasa(CAL.cerco.aviso,()=>c.f===0);pasa(0.05);const j=J[0].st,q=c.L.map(e=>(e.x-j.x)*Math.cos(c.a)+(e.z-j.z)*Math.sin(c.a)>0);R.push([q.includes(true),q.includes(false),c.f,q.length,Math.round(j.x)]);}
  sala(1,120,-20);J[0].st.vx=5;const k=pone("cerco"),nk=k.L.length;J[0].st.pm=true;pasa(0.6);const refugio=[nk,w.enemigos.length];
  return {R,refugio,avisa,foto0,antes,lado,d,fin,dijo:DJ,xp:XP};`, r => r.R.length >= 2 && r.R.every(q => q[0] && q[1]) && r.refugio[1] === 0 && r.avisa === 1 && r.foto0 === null && r.antes >= 4 && r.lado.includes(1) && r.lado.includes(-1) && r.lado.length >= 4 && Math.min(...r.d) >= 24 && !r.fin && r.dijo === 1 && r.xp === 1);

prueba('grabacion', `sala();const e=pone("grabacion"),f=foto(),fuera=Math.hypot(f.zona[0]-e.x,f.zona[1]-e.z)<f.zona[2]-8,L=e.L.length;va(J[0],e.x+1,e.z);usa(J[0],"abre");pasa(0.3);const g=foto();va(J[0],e.x+90,e.z);pasa(0.5);return {f,fuera,L,abierta:[g.f,g.zona,!!g.caja],fin:C().ev};`,
  r => r.f.zona && r.f.caja && r.fuera && r.L >= 1 && r.abierta[0] === 5 && !r.abierta[1] && r.abierta[2] && !r.fin);

// quieto y agachado en un lado, pasan; si les disparan, es una pelea
prueba('manada', `const R=[];for(let s=1;s<=5;s++){sala(1,60,-20,s);const e=pone("manada");if(!e){R.push(null);continue;}const n=e.L.length,x0=e.x,z0=e.z;let min=1e9;J[0].st.x+=500;pasa(1);J[0].st.x-=500;
    const lejos=players.length;const t=pasa(200,()=>{J[0].st.sigilo=true;return C().ev===e;});R.push([n,Math.round(t),Math.round(Math.hypot(e.x-x0,e.z-z0)),dijo("f_manada")]);}
  sala();const e=pone("manada");redEnMundo(w,J,()=>hitEnemy(e.L[0],1,0,1,0,0,J[0]));pasa(1);return {R,pelea:[C().ev,dijo("f_manada")]};`,
  r => r.R.every(q => q && q[0] >= 5) && r.R.some(q => q[3] === 1 && q[2] > 40) && !r.pelea[0] && r.pelea[1] === 0);

// la Sirena se sube sola a un techo
// muchos puntos de la ciudad: en casi todos hay dónde poner cada uno, nada nace dentro de un muro ni a la vista de cerca
prueba('lugares', `const R={},P=[[60,-20],[-120,60],[-250,60],[310,-60],[350,-200],[430,60],[178,-230],[-45,120],[60,200],[700,-300],[-500,40],[200,-20]];let cerca=0;const muro=[];
  for(const [x,z] of P)for(const t of CAL_TIPOS){sala(1,x,z,x+3);const ok=redEnMundo(w,J,()=>calEmpieza(C(),J[0],t));R[t]=(R[t]||0)+(ok?1:0);
    if(ok)redEnMundo(w,J,()=>{for(const e of C().ev.L){if(e.variant!=="sirena"&&eOverlap(e,e.x,e.z))muro.push([t,e.variant,e.r,e.h,e.x,e.y,e.z,eOverlap(e,e.x,e.z)]);if(Math.hypot(e.x-x,e.z-z)<24)cerca++;}});}
  return {R,de:P.length,cerca,muro};`, r => ['auxilio', 'sinaire', 'trampa', 'grabacion'].every(t => r.R[t] >= r.de - 1) && r.R.cerco >= r.de - 3 && r.R.manada >= r.de / 2 && !r.cerca && !r.muro.length);

process.exit(fallas ? 1 : 0);

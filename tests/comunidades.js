// Las comunidades se acuerdan (comunidades.js): paz de día y tiros de noche, avisos, fama, trueque, ayuda, búsqueda, levantar caídos y lo guardado.
// Uso: node tests/comunidades.js   (parte de npm run test:rapido). Corre en Node como lo hace el servidor, con el mapa real, que es donde están.
process.env.MAPA_PRUEBA = 'real';
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const prueba = (n, f, ok) => { let r, bien = false; try { r = evaluar(`(()=>{${f}})()`); bien = !!ok(r); } catch (e) { r = e.stack.split('\n').slice(0, 4).join(' '); } if (!bien) fallas++; console.log(`${bien ? '✔' : '✗'} comunidades.${n} ${JSON.stringify(r)}`); };
evaluar(`redServidor();
  var w,J,dichos;
  for(let ci=0;ci<COMUNIDADES.length;ci++){const n=navDe(ci);if(!COMUNIDADES[ci].cfg.mision)while(!n.listo)navConstruir(n,1e9);}
  // una sala con la fama que se pida, a la hora h; js jugadores lejos de todos, dentro del radio en que despiertan
  var sala=(h,fama=0,js=1,ci=0)=>{simSemilla(7);w=redMundoNuevo();w.hora=h;dichos=[];J=[];const C=COMUNIDADES[ci].cfg;w.alijo.com[C.id][0]=fama;
    for(let i=0;i<js;i++)J.push(Object.assign(crearJugador(i+1),{usos:[],golpes:[],zonas:[],zonasVistas:new Set(),vistos:new Map(),vocacion:"medica",ruido:0,ciclo:[0,0,0,0,0],caida:null,caidas:0}));w.js=J;
    for(const j of J)va(j,C.x+150,C.z+150);limpia=true;pasa(1);return w;};
  var limpia=true; // sin Pesadillas de los focos: solo las que ponga la prueba
  var va=(j,x,z)=>Object.assign(j.st,{x,z,y:groundYAt(x,z),vx:0,vz:0,hp:1000,pm:false,inmovil:false,invuln:0});
  var pasa=(s,cada)=>{let min=1e9;for(let t=0;t<s;t+=0.05){if(cada&&cada(t)===false)break;for(const j of J)j.st.invuln=0;
    if(limpia)for(const e of w.enemigos.slice())if(!e.hu&&!e.mia)redEnMundo(w,J,()=>removeEnemy(e));
    redPasoEnemigos(w,J,0.05);redPasoCiclo(w,J,0.05);for(const j of J)min=Math.min(min,j.st.hp);for(const e of w.mis.ev.splice(0))if(e[0]==="ciclo")dichos.push(e[1]);}return min;};
  var en=f=>redEnMundo(w,J,()=>{nocheMide();return f();});
  var com=(ci=0)=>w.hum.c[ci],gente=(ci=0)=>com(ci).sl.filter(s=>s.e&&!com(ci).gr[s.g].unica).map(s=>s.e),guardia=(ci=0)=>com(ci).sl.find(s=>s.e&&s.puesto).e,fama=(ci=0)=>w.alijo.com[COMUNIDADES[ci].cfg.id][0];
  // delante de e, a d m, por donde mira
  var frente=(j,e,d)=>{const r=e.g.rotation.y;va(j,e.x-Math.sin(r)*d,e.z-Math.cos(r)*d);};
  var pone=(k,x,z)=>en(()=>{const e=spawnZombieAt(k,x,z,{lvl:3});e.mia=true;return e;});
  var dijo=k=>dichos.filter(e=>e.t==="com"&&e.k===k).length,ev=q=>dichos.filter(e=>e.t==="com"&&e.q===q);
  var usa=(j,a,d)=>{j.usos.push(["com",a,d]);dichos.length=0;pasa(0.1);return dichos.filter(e=>e.t==="com").map(e=>e.q+(e.k?":"+e.k:""));};
  var pega=(e,d,j=J[0])=>en(()=>hitEnemy(e,d,0,1,0,0,j));`);

prueba('datos', `const mal=[],I=CONFIG.inventario.piezas;for(const id in FAMA.gente){const G=FAMA.gente[id];if(!COMUNIDADES.some(c=>c.cfg.id===id))mal.push(id);
    for(const L of [...G.pide,...G.regalo,...G.cambia.flatMap(q=>[q.da,q.por])])for(const k in L)if(!I[k]||!(L[k]>0)||cicloKilos(k)<0)mal.push(id+":"+k);
    if(new Set(G.cambia.map(q=>Object.keys(q.da)+"")).size<3)mal.push(id);}return mal;`, r => !r.length);

// de día no disparan al que llega caminando; de noche, sí. Y con la fama arriba, tampoco de noche
prueba('paz', `const f=(h,fm,ci)=>{sala(h,fm,1,ci);const e=guardia(ci);frente(J[0],e,9);const min=pasa(12);return {min:Math.round(min),alto:dijo("alto"),est:e.hu.g.est};};
  return {dia:[0,1,2].map(ci=>f(12,0,ci)),noche:f(23.5,0,0),amigoDeNoche:f(23.5,30,0),enemigo:f(12,-40,0)};`,
  r => r.dia.every(q => q.min === 1000 && q.alto === 1 && q.est === 'calma') && r.noche.min < 1000 && r.amigoDeNoche.min === 1000 && r.amigoDeNoche.alto === 0 && r.enemigo.min < 1000);

// correr hacia ellos: avisan y después disparan; caminando se llega a hablar. Quedarse adentro también tiene su límite
prueba('avisos', `sala(12);let e=guardia();frente(J[0],e,11);J[0].st.vx=(e.x-J[0].st.x)/11*8;J[0].st.vz=(e.z-J[0].st.z)/11*8;pasa(1.2);const aviso=dijo("corre"),aun=comIraDe();pasa(1.6);const tira=dijo("ataca"),f1=fama(),min=pasa(8);
  sala(12);e=guardia();for(let d=11;d>2;d-=0.12){frente(J[0],e,d);J[0].st.vx=(e.x-J[0].st.x)/d*2.4;J[0].st.vz=(e.z-J[0].st.z)/d*2.4;pasa(0.05);}pasa(3);const camina=[dijo("corre"),comIraDe(),Math.round(J[0].st.hp)];
  function comIraDe(){return com().ira>w.hum.t;}return {aviso,aun,tira,f1,min:Math.round(min),camina};`,
  r => r.aviso === 1 && !r.aun && r.tira === 1 && r.f1 === 0 && r.min < 1000 && r.camina.join() === '0,false,1000');

// disparar primero: pelean todos, baja la fama, y matar la baja más; después de un rato sin pelear cuenta la fama de nuevo
prueba('atacar', `sala(12);const e=guardia();frente(J[0],e,12);pasa(1);pega(e,5);pasa(0.3);const f1=fama(),dice=dijo("agrede"),min=pasa(6);en(()=>hitEnemy(e,1e6,0,1,0,0,J[0]));const f2=fama();pega(gente()[1],1e6);const f3=fama(),n=en(()=>comNivel(0));
  const vista=en(()=>comFoto(w.hum));va(J[0],COMUNIDADES[0].cfg.x+200,COMUNIDADES[0].cfg.z+200);pasa(90);return {f1,dice,min:Math.round(min),f2,f3,n,vista,despues:en(()=>comFoto(w.hum))};`,
  r => r.f1 === -12 && r.dice === 1 && r.min < 1000 && r.f2 === -27 && r.f3 === -42 && r.n === -1 && r.vista.join() === '0' && !r.despues.length);

// un roce de alguien que conocen se perdona; insistir o matar es traición
prueba('descuido', `sala(12,40);let e=guardia();frente(J[0],e,12);pasa(0.5);pega(e,e.max*0.2);const min=pasa(5),a=[fama(),dijo("cuidado"),Math.round(min)];pega(e,e.max*0.3);pasa(0.2);const b=[fama(),dijo("traicion")];
  sala(12,40);e=guardia();pega(e,1e6);return {a,b,mata:fama()};`, r => r.a.join() === '38,1,1000' && r.b.join() === '1,1' && r.mata === -14);

// matar Pesadillas que pelean contra ellos suma, con tope por día; lejos o sin pelea, nada
prueba('ayudar', `sala(12);const e=guardia(),g=e.hu.g,mata=(k,x,z)=>{const p=pone(k,x,z);g.est="combate";g.obj=p;g.ultT=w.hum.t;pega(p,1e7);return fama();};
  const una=mata("apretados",e.x+4,e.z+4),lejos=mata("apretados",e.x+90,e.z+90);for(let i=0;i<15;i++)mata("apretados",e.x+4,e.z+4);const tope=fama();g.est="calma";g.obj=null;const p=pone("apretados",e.x+4,e.z+4);w.alijo.com.bomberos[1]={};pega(p,1e7);return {una,lejos,tope,calma:fama()};`,
  r => r.una === 2 && r.lejos === 2 && r.tope === 20 && r.calma === 20);

// hablarles: lo que les falta, trueque y regalo; lo que no se puede vuelve entero
prueba('trueque', `sala(12);const e=guardia(),j=J[0],r={};frente(j,e,2);pasa(0.3);const [i,q]=en(()=>comPedido(0));
  r.sin=usa(j,"cambia","0:0");r.malo=usa(j,"ofrece","0:"+(i+1)%3);r.pide=usa(j,"ofrece","0:"+i);r.f=fama();r.otra=usa(j,"ofrece","0:"+i);
  w.alijo.com.bomberos[0]=30;j.arm.g.hacha=9;r.si=usa(j,"cambia","0:3");r.da=ev("da")[0]?.L;r.gasto=j.arm.g.hacha??0;r.amigos=usa(j,"cambia","0:4");r.vuelve=ev("no")[0]?.L;r.f2=fama();
  w.alijo.com.bomberos[0]=70;r.regalo=usa(j,"regalo","0");r.regalo2=usa(j,"regalo","0");va(j,e.x+60,e.z);r.lejos=usa(j,"cambia","0:0");
  r.basura=["x","0","0:99","9:0","-1:0","3:0","0:0:0",null,{},[1]].flatMap(d=>["cambia","ofrece","regalo","cura","roba","otra"].flatMap(a=>usa(j,a,d).filter(q=>q==="da")));return r;`,
  r => r.sin.join() === 'no' && r.malo.join() === 'no' && r.pide.join() === 'dice:gracias' && r.f === 12 && r.otra.join() === 'no' && r.si.join() === 'da' && r.da.hacha === 1 && !r.gasto && r.amigos.join() === 'no' && r.vuelve.bencina === 1 && r.f2 === 32 && r.regalo.join() === 'dice:toma,da' && !r.regalo2.length && r.lejos.join() === 'no' && !r.basura.length);

// los heridos de la noche no disparan; vendarlos suma y robarles los enoja
prueba('heridos', `const pone=()=>{sala(23.5);va(J[0],COMUNIDADES[0].cfg.x+60,COMUNIDADES[0].cfg.z);pasa(1);en(()=>nocheEvento(nocW(),"herido"));pasa(1);const v=w.noc.ev,c=v.gente[0],L=c.sl.filter(s=>s.g===v.gente[1]&&s.e).map(s=>s.e);
    for(const e of gente(c.ci))en(()=>removeEnemy(e));for(const s of c.sl)if(!s.e)s.t=Infinity;va(J[0],L[0].x+1.5,L[0].z);return {v,c,L,f:()=>w.alijo.com[COMUNIDADES[c.ci].cfg.id][0]};};
  let {v,L,f}=pone();const min=pasa(6),a=usa(J[0],"cura",L[0].id),hp=L[0].hp===L[0].max,dos=usa(J[0],"cura",L[0].id);for(const e of L.slice(1)){va(J[0],e.x+1,e.z);usa(J[0],"cura",e.id);}const todos=dijo("curados"),f1=f();va(J[0],v.x,v.z);const libre=usa(J[0],"roba",v.id),f2=f();
  ({v,L,f}=pone());va(J[0],v.x,v.z);const roba=usa(J[0],"roba",v.id),f3=f(),min2=pasa(6);return {min:Math.round(min),a,hp,dos,todos,n:L.length,f1,libre,f2,roba,f3,min2:Math.round(min2)};`,
  r => r.min === 1000 && r.a.join() === 'dice:cura' && r.hp && r.dos.join() === 'no' && r.todos === 1 && r.f1 === r.n * 10 && !r.libre.length && r.f2 === r.f1 && r.roba.includes('dice:roba') && r.f3 === -15 && r.min2 < 1000);

// si caes: los que te conocen te levantan, los demás no
prueba('levantan', `const f=(fm,d)=>{sala(12,fm);const e=guardia();frente(J[0],e,d);pasa(0.2);en(()=>redCae(J[0]));let t=0;pasa(50,()=>{t+=0.05;return !!J[0].caida;});const a=dichos.find(e=>e.t==="arriba");return {t:Math.round(t),de:a&&a.de,q:a&&a.q,pie:!J[0].st.inmovil};};return {nadie:f(0,3),conocido:f(30,8),lejos:f(30,40),amigo:f(70,30)};`,
  r => !r.nadie.de && r.conocido.de && r.conocido.q === 0 && r.conocido.pie && r.conocido.t < 15 && !r.lejos.de && r.amigo.de && r.amigo.t < 30);

// con un saco entre los dos, busca otro lado del caído (antes se quedaba empujando el saco)
prueba('levantaConSacos', `const mal=[];for(const [k,x,z] of [[3,-291.7,69],[2,-291.7,68.9],[3,-291.5,68.7],[2,-291.9,69.2]]){sala(12,38);const e=guardia();va(J[0],x,z);J[0].st.face=k*0.7854;pasa(0.2);en(()=>redCae(J[0]));let t=0;pasa(30,()=>{t+=0.05;return !!J[0].caida;});if(J[0].caida)mal.push([k,x,z,e.x,e.z]);}return mal;`, r => !r.length);
// un compañero sigue levantando como siempre, y solo en la sala se levanta uno mismo
prueba('companero', `const f=n=>{sala(12,0,n);en(()=>redCae(J[0]));const q=J[n-1];if(n>1)va(q,J[0].st.x+1,J[0].st.z);q.vocacion="atleta";q.ciclo[2]=1;let t=0;pasa(20,()=>{t+=0.05;return !!J[0].caida;});return [Math.round(t),dichos.find(e=>e.t==="arriba")?.q];};return [f(2),f(1)];`,
  r => r[0].join() === '4,2' && r[1].join() === '8,1');

// amigos: una patrulla va a tu pelea. Enemigos: una patrulla sale a buscarte. Los demás siguen su ronda
prueba('rutaAUnLugarCerrado', `const N=60,L=N*N,n={ox:0,oz:0,N,b:new Uint8Array(L),fila:N,listo:true,k:0,g:new Float32Array(L),f:new Int32Array(L),s:new Uint32Array(L)};for(let i=20;i<=40;i++)for(let j=20;j<=40;j++)if(i===20||i===40||j===20||j===40)n.b[j*N+i]=1;navComp(n);
  const fin=R=>R&&R[R.length-1],a=fin(navRuta(n,2.5,30.5,30.5,38.5)),b=fin(navRuta(n,2.5,30.5,55.5,30.5));return {a,b};`, r => !!r.a && r.a.z === 41.5 && Math.abs(r.a.x - 30.5) < 3 && !!r.b && r.b.x === 55.5 && r.b.z === 30.5);
prueba('patrullas', `const f=(fm,mob)=>{sala(12,fm);const P=com().gr.find(g=>g.tipo==="patrulla"&&!g.noche),l=P.vivos[0],n=navDe(0);let b=null;for(let a=0;a<6.28&&!b;a+=0.3){const x=l.x+Math.cos(a)*45,z=l.z+Math.sin(a)*45;if(navLibre(n,x,z)&&navRuta(n,l.x,l.z,x,z)&&!inSafe(x,z))b=[x,z];}
    va(J[0],...b);let p=null;if(mob){p=pone("apretados",b[0]+6,b[1]);p.hp=p.max=1e6;}let fue=0;pasa(9,()=>{J[0].st.hp=1000;if(p){p.obj=J[0];p.prov=5;}if(com().gr.some(g=>g.tipo==="patrulla"&&g.corre))fue=1;});return {fue,apoyo:dijo("apoyo")};};
  return {amigo:f(70,true),sinPelea:f(70,false),neutral:f(0,true),enemigo:f(-50,false)};`,
  r => r.amigo.fue === 1 && r.amigo.apoyo === 1 && !r.sinPelea.fue && !r.neutral.fue && r.enemigo.fue === 1);

// las habilidades que buscan solas no les pegan; dos jugadores comparten la fama
// el que recibió un tiro responde: con cinco suertes distintas, al menos tres veces acierta antes de 8 s (una sola dependía del azar de lo que naciera en la calle)
prueba('sinQuerer', `const cerca=e=>en(()=>habCerca(e.x,e.y,e.z,3).includes(e));let a=false,b=true,n=0;for(let q=1;q<=5;q++){sala(12,0,2);simSemilla(q);const e=guardia();frente(J[0],e,4);pasa(0.3);a=a||cerca(e);pega(e,5,J[1]);b=b&&cerca(e);va(J[0],e.x+3,e.z);frente(J[0],e,9);if(pasa(8)<1000)n++;}return {a,b,n};`, r => !r.a && r.b && r.n >= 3);

// el día: vuelven los topes y lo malo se olvida; lo guardado vuelve igual y lo que no vale se descarta
prueba('memoria', `sala(12,-20);w.alijo.com.bomberos[1]={pesadilla:20,pedido:12};w.alijo.com.estadio[0]=50;const W=en(()=>humW()),d0=w.alijo.com.d;en(()=>{for(let t=0;t<COM_DIA+60;t+=1)comReloj(W,1);});const c=JSON.parse(JSON.stringify(w.alijo.com));
  const v=alijoNuevo(JSON.parse(JSON.stringify(w.alijo))).com,A=ciclo2();function ciclo2(){const g={stock:{},com:c};return tallerGuardado(g,g).com;}
  const raro=[null,5,{bomberos:"x",t:"z"},{bomberos:[1e9,{cura:1e9,nada:3}],d:-4},{bomberos:[NaN]}].map(g=>comGuardado(g).bomberos);return {d:c.d-d0,b:c.bomberos,e:c.estadio[0],igual:JSON.stringify(v)===JSON.stringify(w.alijo.com)&&JSON.stringify(A)===JSON.stringify(c),raro};`,
  r => r.d === 1 && r.b[0] === -14 && !Object.keys(r.b[1]).length && r.e === 50 && r.igual && JSON.stringify(r.raro) === '[[0,{}],[0,{}],[0,{}],[100,{"cura":100}],[0,{}]]');
console.log(fallas ? fallas + ' fallaron' : 'comunidades OK'); process.exit(fallas ? 1 : 0);

// Taller de PM-01, desgaste y modificaciones de las armas, y trueque con los sobrevivientes: las reglas del servidor en la escena chica (sin navegador).
// Uso: node tests/taller.js   (parte de npm run test:rapido). Lo que se ve en pantalla: node tests/red-taller.js
require('./puertos').escenaChica();
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} taller.${n} ${JSON.stringify(d)}`); };
evaluar(`redServidor();var w,js,sala=(n=1)=>{w=redMundoNuevo();js=Array.from({length:n},(_,i)=>Object.assign(crearJugador(i+1),{usos:[],golpes:[],zonas:[],tiros:[],vistos:new Map(),vocacion:"medica",ruido:0,ciclo:[0,0,0,0,0],arm:armGuardado(),caida:null,caidas:0}));
    for(const j of js)en(j,TAL_);return js;},
  en=(j,p)=>Object.assign(j.st,{x:p.x,y:p.y,z:p.z,pm:true}),
  usa=(j,que,dato,cosa="taller")=>{j.usos.push([cosa,que,dato]);redPasoCiclo(w,js,0.05);return w.mis.ev.splice(0).map(e=>e[1]);},
  da=L=>L.filter(e=>e.t==="saca").map(e=>e.id+e.n).join();`);

// (a) tablas sanas: todo lo que se pide o se entrega existe, cabe en la cuadrícula, y ningún trueque ni receta entrega lo mismo que pide
const A = evaluar(`(()=>{const mal=[],I=CONFIG.inventario.piezas,hay=(d,c)=>{for(const [id,n] of Object.entries(c))if(cicloKilos(id)<0||!I[id]||!(n>0))mal.push(d+":"+id);};
  TAL_.cuesta.forEach((c,i)=>c&&hay("nivel"+i,c));for(const m in TAL_.mods){hay(m,TAL_.mods[m].cuesta);for(const id of TAL_.mods[m].en)if(!ARMAS[id]||!!ARMAS[id].mun===!!TAL_.mods[m].cambia?.empuje||!TAL_.dura[id])mal.push(m+":"+id);}
  for(const r of TAL_.hace){hay("hace",{[r.id]:r.n});hay("hace "+r.id,r.cuesta);if(r.cuesta[r.id])mal.push(r.id);}for(const id in TAL_.dura)if(!ARMAS[id])mal.push(id);
  const n={};for(const o in OFI_){const q=OFI_[o];n[o]=q.cambia.length;for(const c of q.cambia){hay(o,c.da);hay(o,c.por);}for(const e of q.encargos){hay(o,e.pide);hay(o,e.da);}}
  for(const t of ["scrap","polvora","rota"])if(!Object.values(LOOT_TABLES).some(L=>L.some(x=>x.id===t)))mal.push("sin botín "+t);return{mal,n};})()`);
prueba('tablas', !A.mal.length && Object.keys(A.n).length >= 2 && Object.values(A.n).every(n => n >= 2 && n <= 10), A);

// (a2) el bono de volver lo suma el servidor, una vez y sin pasarse: si no, el nivel del jugador se separa del de la sala
const BO = evaluar(`(()=>{sala();const j=js[0];w.mis.ev.length=0;j.st.pm=false;redPasoCiclo(w,js,0.05);sumarXP(j.prog,400);redPasoCiclo(w,js,0.05);const fuera=j.xpSale;j.st.pm=false;sumarXP(j.prog,0);
  j.xpSale=fuera-0;const x0=xpTotal(j.prog);j.st.pm=true;j.xpSale=x0-400;const a=usa(j,"bono",60,"ciclo"),x1=xpTotal(j.prog),b=usa(j,"bono",60,"ciclo"),x2=xpTotal(j.prog);
  j.xpSale=x2-400;const c=usa(j,"bono",1e9,"ciclo"),x3=xpTotal(j.prog);return{r:[x1-x0,x2-x1,x3-x2],av:a.filter(e=>e.t==="guarda").map(e=>e.xp),malo:usa(j,"bono","x","ciclo").length};})()`);
prueba('bonoDeVolver', BO.r[0] === 60 && BO.r[1] === 0 && BO.r[2] > 200 && BO.r[2] < 400 && BO.av.join() === '60' && !BO.malo, BO);

// (b) desgaste: cada tiro cuenta, al acabarse la de fuego no dispara y la de golpe sigue; el tubo no se gasta; se repara desarmando otra igual o un arma rota (la de fuego, sin ninguna, queda a medias gratis); en un duelo no
const B = evaluar(`(()=>{const [j]=sala(),n=TAL_.dura.pistol,r={};let ok=0;for(let i=0;i<n+5;i++)if(armTiro(w,j,"pistol"))ok++;r.tiros=ok===n;r.rota=armRota(j.arm,"pistol");
  j.arm.g.machete=TAL_.dura.machete;r.golpe=armTiro(w,j,"machete");for(let i=0;i<3000;i++)armTiro(w,j,"tubo");r.tubo=j.arm.g.tubo;
  j.arma="pistol";armTope(j,1);r.tope=armTope(j,1);j.arma="tubo";r.suelta=armTope(j,1);
  const A=w.alijo,g=()=>+armGasto(j.arm,"pistol").toFixed(2),rep=(st,k,con)=>{A.stock=st;j.arm.g.pistol=n*k;usa(j,"repara",con?"pistol:"+con:"pistol");return g();};
  A.stock={};usa(j,"repara","machete");r.golpeSin=armRota(j.arm,"machete");A.stock={rota:1};usa(j,"repara","machete:rota");r.golpeCon=+armGasto(j.arm,"machete").toFixed(2);r.gasta=Object.keys(A.stock).length;
  r.apuro=[rep({},1),rep({scrap:99},TAL_.avisa),rep({scrap:99},0.7)];r.igual=[rep({pistol:1,rota:1},1),A.stock.pistol,A.stock.rota].join();r.elige=[rep({pistol:1,rota:1},1,"rota"),A.stock.pistol,A.stock.rota].join();r.raro=[rep({fusil:1},0.5,"fusil"),A.stock.fusil].join();
  A.armas={pistol:[[10,[]],[300,["mira"]]]};rep({pistol:2},1);r.laPeor=JSON.stringify(A.armas);A.armas={};j.st.x+=30;r.lejos=rep({rota:1},1);en(j,TAL_);A.gente.push("mecanico");r.nacho=rep({rota:1},1);
  A.stock={};j.arm.g.pistol=n/4;w.duelo=true;armTiro(w,j,"pistol");r.duelo=j.arm.g.pistol===n/4;return r;})()`);
prueba('desgaste', B.tiros && B.rota && B.golpe && B.tubo === undefined && B.tope === evaluar('TAL_.rotaTope') && B.suelta === 1 && B.golpeSin && B.golpeCon === 0.5 && B.gasta === 0 && B.apuro.join() === '0.5,0.5,0.7' && B.igual === '0,,1' && B.elige === '0.5,1,' && B.raro === '0.5,1' && B.laPeor === '{"pistol":[[10,[]]]}' && B.lejos === 1 && B.nacho === 0.25 && B.duelo, B);

// (c) niveles: suben al traer las piezas (tests/zonas.js) y no se pueden pagar; munición desde el 2 y modificaciones desde el 3, cada una una vez y solo en armas que la aceptan
const C = evaluar(`(()=>{const [j]=sala(),A=w.alijo,i=TAL_.hace.findIndex(r=>r.id==="b9"),r={},paga=c=>{A.stock={...c};},sube=()=>{A.taller=Math.min(2,A.taller+1);return tallerNivel(A);};
  A.abre={taller:2};A.stock={scrap:99,pieza:9,herram:9,rota:9,circuit:99};r.gratis=(usa(j,"mejora","taller","alijo"),tallerNivel(A));paga(TAL_.hace[i].cuesta);r.n1=da(usa(j,"hace",String(i)));const v=TAL_.hace.findIndex(q=>q.id==="vest");paga(TAL_.hace[v].cuesta);r.vest=da(usa(j,"hace",String(v)));
  r.dos=sube();paga(TAL_.hace[i].cuesta);r.b9=da(usa(j,"hace",String(i)));r.gasto=Object.keys(A.stock).length;const M=TAL_.mods;
  paga(M.silenciador.cuesta);usa(j,"mod","pistol:silenciador");r.antes=j.arm.m.pistol;r.tres=sube();r.tope=sube();
  const pon=(id,m)=>{paga(M[m].cuesta);usa(j,"mod",id+":"+m);};pon("pistol","silenciador");pon("pistol","silenciador");r.unaVez=Object.keys(A.stock).length>0;pon("pistol","cargador");pon("pistol","mira");pon("ballesta","silenciador");
  const a=armaCon("pistol",j.arm),o=ARMAS.pistol;r.mods=j.arm.m.pistol;r.ballesta=j.arm.m.ballesta;r.arma=[a.cap,a.ruido,a.apunta<o.apunta,a.dano===o.dano,o.cap,o.ruido];j.ruido=0;armTiro(w,j,"pistol");r.ruido=j.ruido;
  paga({scrap:99});r.raro=["__proto__","constructor","length","-1","99"].map(d=>usa(j,"hace",d).length+usa(j,"cambia","mecanico:"+d).length+usa(j,"cambia",d).length+usa(j,"mod","pistol:"+d).length+usa(j,"repara",d).length).join("");return r;})()`);
prueba('niveles', C.gratis === 1 && C.n1 === '' && C.vest === 'vest1' && C.dos === 2 && C.b9 === 'b950' && C.gasto === 0 && C.antes === undefined && C.tres === 3 && C.tope === 3 && C.unaVez && C.mods.length === 3 && C.ballesta === undefined
  && C.arma.join() === `${Math.round(C.arma[4] * 1.5)},${Math.round(C.arma[5] * 0.35)},true,true,${C.arma[4]},${C.arma[5]}` && C.ruido === C.arma[1] && C.raro === '00000', C);

// (d) el silenciador cambia quién oye el tiro, y de noche se oye de más lejos
const D = evaluar(`(()=>{sala();const k=NOC.k,oye=(r,d,noche)=>{NOC.k=noche;NOISES.length=0;NOISES.push({x:500+d,z:500,r,life:1,type:"shot"});const e={x:500,z:500,y:0,h:1.7,alert:0,prov:0,vision:0,g:{rotation:{y:0}},home:{x:500,z:500},zm:{}};
    const v=enemyCanSee,L=players.splice(0);players.push({id:9,local:false,st:Object.assign(nuevoEstado(),{x:900,y:0,z:900,hp:100}),prog:{lvl:1}});try{pesSabe(e);}finally{players.splice(0,players.length,...L);}return e.alert>0;};
  const R=ARMAS.pistol.ruido,S=armaCon("pistol",{g:{},m:{pistol:["silenciador"]}}).ruido,r={dia:[oye(R,R-5,0),oye(S,R-5,0),oye(S,S-2,0),oye(R,R*1.2,0)],noche:[oye(R,R*1.2,1),oye(S,R*0.8,1)]};NOC.k=k;NOISES.length=0;return r;})()`);
prueba('ruido', D.dia.join() === 'true,false,true,false' && D.noche.join() === 'true,false', D);

// (e) trueque: solo con quien está en el refugio y al lado; el encargo, una vez y con XP para todos; el rescate abre la tienda
const E = evaluar(`(()=>{const [a,b]=sala(2),A=w.alijo,r={gente:A.gente.join()},ar=OFI_.mecanico,xp=j=>j.prog.lvl*1e6+j.prog.xp;A.gente.push("mecanico");A.stock={...ar.cambia[0].por};r.lejos=0;a.st.x=20;r.lejos=da(usa(a,"cambia","mecanico:0"));
  en(a,ar);r.trato=da(usa(a,"cambia","mecanico:0"));r.pago=Object.keys(A.stock).length;r.sin=da(usa(a,"cambia","mecanico:0"));
  const x=[xp(a),xp(b)];A.stock={...ar.encargos[0].pide};r.encargo=da(usa(a,"encargo","mecanico"));usa(a,"nada","");r.xp=[xp(a)>x[0],xp(b)>x[1]];A.stock={...ar.encargos[0].pide};r.otra=da(usa(a,"encargo","mecanico"));
  const m=OFI_.medica;en(a,m);A.stock={...m.cambia[0].por};r.noEsta=da(usa(a,"cambia","medica:0"));r.rescata=[sobrevivienteRescata(w,"medica"),sobrevivienteRescata(w,"medica"),sobrevivienteRescata(w,"__proto__")];w.mis.ev.length=0;r.esta=da(usa(a,"cambia","medica:0"));return r;})()`);
const daDe = q => Object.entries(evaluar(q)).map(([i, n]) => i + n).join();
prueba('trueque', E.gente === '' && E.lejos === '' && E.trato === daDe('OFI_.mecanico.cambia[0].da') && E.pago === 0 && E.sin === '' && E.encargo === daDe('OFI_.mecanico.encargos[0].da') && E.xp.join() === 'true,true' && E.otra === '' && E.noEsta === '' && E.rescata.join() === 'true,false,false' && E.esta === daDe('OFI_.medica.cambia[0].da'), E);

// (e2) Catalina limpia el cartucho más gastado del alijo por una venda; uno con más aire no, y sin venda tampoco
const H = evaluar(`(()=>{const [a]=sala(),A=w.alijo,m=OFI_.medica,r={},va=()=>usa(a,"limpia","medica").filter(e=>e.t==="saca").map(e=>[e.id,e.n,e.cart].join()).join("|");en(a,m);A.stock={cartucho:3,venda:2};A.cart=[200,0,90];r.sinElla=va();A.gente.push("medica");
  r.uno=va();r.queda=A.cart.join();r.dos=va();r.lleno=(A.stock.venda=1,va());A.cart=[0];r.sinVenda=(delete A.stock.venda,va());r.stock=JSON.stringify(A.stock);r.navegador=cartGastado({cart:[{seg:240},{seg:30},{seg:0}]},120);return r;})()`);
prueba('limpiaCartucho', H.sinElla === '' && H.uno === 'cartucho,1,120' && H.queda === '200,90' && H.dos === 'cartucho,1,120' && H.lleno === '' && H.sinVenda === '' && H.stock === '{"cartucho":1}' && H.navegador === 2, H);

// (f) el arma lleva su desgaste al alijo y a quien la saca; lo guardado vuelve igual (también sobre sí mismo) y la basura no entra
const F = evaluar(`(()=>{const [a,b]=sala(2),A=w.alijo,r={};a.arm={g:{fusil:50},m:{fusil:["mira"]}};usa(a,"pon","fusil:1","alijo");r.queda=JSON.stringify(a.arm);r.va=JSON.stringify(A.armas);
  A.taller=2;A.gente.push("medica","mecanico");A.enc.mecanico=1;const g=JSON.parse(JSON.stringify(A)),n=alijoNuevo(g);r.igual=["taller","armas","gente","enc"].every(k=>JSON.stringify(n[k])===JSON.stringify(A[k]));tallerGuardado(n,n);r.mismo=JSON.stringify(n.armas)===JSON.stringify(A.armas)&&n.taller===2&&n.enc.mecanico===1;
  usa(b,"saca","fusil:1","alijo");r.llega=JSON.stringify(b.arm);r.limpio=Object.keys(A.armas).length;
  const m=alijoNuevo({stock:{},taller:99,armas:{fusil:[[1,[]]],x:3},gente:["nadie",4],enc:{nadie:1}});r.malo=[m.taller,Object.keys(m.armas).length,m.gente.join(),Object.keys(m.enc).length];
  r.arm=JSON.stringify(armGuardado({g:{fusil:1e9,pistol:-3,nada:4,arco:"x"},m:{pistol:["mira","mira","bomba"],arco:["silenciador"],fusil:7}}));r.vacio=[null,7,[],"x"].every(q=>JSON.stringify(armGuardado(q))==='{"g":{},"m":{}}');return r;})()`);
prueba('guardado', F.queda === '{"g":{},"m":{}}' && F.va === '{"fusil":[[50,["mira"]]]}' && F.igual && F.mismo && F.llega === '{"g":{"fusil":50},"m":{"fusil":["mira"]}}' && F.limpio === 0 && F.malo.join('|') === '2|0||0' && F.arm === `{"g":{"fusil":${evaluar('TAL_.dura.fusil')}},"m":{"pistol":["mira"]}}` && F.vacio, F);

// (g) el chaleco protege también en red; y hay lugar para pararse frente al banco y a cada sobreviviente
const G = evaluar(`(()=>{const [j]=sala(),r={mal:[[0,0,0,0],[0,0,0,0,99],[0,0,0,0,-1]].some(cicloValido),bien:cicloValido([0,0,0,0,8])};j.ciclo=[0,0,0,0,8];redPasoCiclo(w,js,0.05);r.arm=armaduraDe(j);
  const libre=(x,z)=>!PMR.cajas.some(b=>b.x1>x-0.35&&b.x0<x+0.35&&b.z1>z-0.35&&b.z0<z+0.35&&b.y1>-6.35&&b.y0<-5.2);r.sitio=Object.entries(OFI_).filter(([,q])=>!libre(q.x-Math.sin(q.giro),q.z-Math.cos(q.giro))).map(q=>q[0]);r.banco=libre(TAL_.x-0.3,TAL_.z);return r;})()`);
prueba('chalecoYSitio', !G.mal && G.bien && G.arm === 8 && !G.sitio.length && G.banco, G);
console.log(fallas ? fallas + ' fallaron' : 'taller OK'); process.exit(fallas ? 1 : 0);

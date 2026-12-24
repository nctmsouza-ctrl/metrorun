// Conversaciones con respuestas y alianzas con los líderes (dialogos.js): el camino entero de Osvaldo, lo que corta una charla, el voto, la guerra, la tijera y la ayuda al caer.
// Uso: node tests/dialogos.js   (parte de npm run test:rapido). Corre en Node como lo hace el servidor, con el mapa real.
process.env.MAPA_PRUEBA = 'real';
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const prueba = (n, f, ok) => { let r, bien = false; try { r = evaluar(`(()=>{${f}})()`); bien = !!ok(r); } catch (e) { r = e.stack.split('\n').slice(0, 4).join(' '); } if (!bien) fallas++; console.log(`${bien ? '✔' : '✗'} dialogos.${n} ${JSON.stringify(r)}`); };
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
  var osv=(ci=0)=>gente(ci).find(e=>comEsLider(e.hu)),L=(ci=0)=>w.alijo.com.lid[COMUNIDADES[ci].cfg.id];
  var cerca=(j,e,d=2)=>{for(let a=0;a<6.28;a+=0.3){const x=e.x+Math.cos(a)*d,z=e.z+Math.sin(a)*d;if(comLibre(x,z,groundYAt(x,z))){va(j,x,z);return;}}va(j,e.x+1,e.z);};
  // conversa: abre y contesta con lo que se dice; devuelve los nodos por los que pasó
  var charla=(j,e,...R)=>{cerca(j,e);const V=[];const mira=()=>{for(const q of dichos)if(q.q==="dlg"&&q.j===j.id)V.push(q.n||"-");};usa(j,"abre",e.id);mira();
    for(const t of R){const d=j.dlg;if(!d){V.push("CORTADA");break;}const N=DLG.gente[e.hu.cuerpo].nodos[d.n],i=d.op.find(i=>N.op[i].t.startsWith(t));if(i===undefined){V.push("SIN "+t);break;}usa(j,"di",e.hu.cuerpo+":"+d.n+":"+i);mira();}return V.join(">");};
  var pega=(e,d,j=J[0])=>en(()=>hitEnemy(e,d,0,1,0,0,j));`);


// los textos: cada nodo existe, cada efecto y condición también, siempre hay cómo salir, y lo que se pide y se da existe
prueba('datos', `const mal=[],I=CONFIG.inventario.piezas;for(const de in DLG.gente){const G=DLG.gente[de],S=new Set(G.entra.map(q=>q[2]));const si=(s,k)=>{for(const q of (s||"").split("&"))if(q&&!DLG_SI[q.replace("!","")])mal.push(k+" si "+q);};
    for(const [s,,n] of G.entra){si(s,de);if(!G.nodos[n])mal.push(de+" entra "+n);}
    for(const n in G.nodos){const N=G.nodos[n],k=de+"."+n;for(const q of Array.isArray(N.dice)?N.dice:[["",N.dice]]){si(q[0],k);if(!q[1])mal.push(k+" sin texto");}if(Array.isArray(N.dice)&&N.dice.at(-1)[0])mal.push(k+" puede quedar mudo");
      for(const o of N.op||[]){si(o.si,k);if(!o.t||!o.r&&!o.haz?.includes("trueque"))mal.push(k+" "+o.t);for(const h of o.haz||[])if(!DLG_HAZ[h])mal.push(k+" haz "+h);for(const v of [o.va,o.no])if(v){S.add(v);if(!G.nodos[v])mal.push(k+" va "+v);}
        if(o.voto&&(!DLG_VOTA[o.voto]||!o.va||!o.no))mal.push(k+" voto");for(const id in o.pide||{})if(!I[id])mal.push(k+" pide "+id);}
      if(N.op){for(let m=0;m<1024;m++){const K=["curo","medica","sabe","explico","amigo","noche","sabeOsvaldo"],v=o=>!o.si||o.si.split("&").every(q=>q[0]==="!"?!(m>>K.indexOf(q.slice(1))&1):m>>K.indexOf(q)&1);const c=N.op.filter(v).length;if(c<2||c>3){mal.push(k+" muestra "+c);break;}}}}
    for(const n in G.nodos)if(!S.has(n))mal.push(de+"."+n+" suelto");}
  for(const id in DLG.tijera.paga)if(!I[id])mal.push(id);return mal;`, r => !r.length);

// el camino entero: pedir, saber por qué, Ximena, volver, y la alianza cuando ya son de confianza
prueba('camino', `const r={};sala(12,40);L().cura="soledad";let e=osv(),j=J[0];r.a=charla(j,e,"Sé de","¿Por qué no","Se la voy");r.f=fama();r.l={...L()};
  const C=w.alijo.com;sala(12,40,1,2);w.alijo.com=C;C.estadio[0]=40;j=J[0];r.b=charla(j,osv(2),"Supe lo","Aquí está");r.tij=C.tij;
  sala(12,40);w.alijo.com=C;j=J[0];e=osv();C.bomberos[0]=30;r.c=charla(j,e,"Es de ustedes","¿Qué les hace");r.f2=fama();C.bomberos[0]=62;r.d=charla(j,e,"¿Qué significa","Voy.");r.ali=[L().ali,fama(),en(()=>comNivel(0))];r.e=charla(j,e,"¿Cambiamos");r.fin=ev("dlgfin").map(q=>q.k);
  r.aire=en(()=>[comAire(COMUNIDADES[0].cfg.x,COMUNIDADES[0].cfg.z),comAire(COMUNIDADES[2].cfg.x,COMUNIDADES[2].cfg.z)]);return r;`,
  r => r.a === 'hola>pide>pide>-' && r.f === 43 && r.l.pedido && r.l.sabe && r.b === 'tijera>arreglo>-' && r.tij === 1 && r.c === 'vuelve>pacto>-' && r.f2 === 50 && r.d === 'pacto>pacto>aliados' && r.ali.join() === '1,75,2' && r.e === 'casa' && r.fin.join() === 'trueque' && r.aire.join() === 'true,false');

// lo que no corresponde no pasa: desconocidos, respuestas de otro nodo, sin conversación, basura; y lo entregado vuelve
prueba('reglas', `const r={};sala(12,0);let j=J[0],e=osv();r.nadie=charla(j,e);w.alijo.com.bomberos[0]=40;r.otro=charla(j,gente().find(q=>q!==e));
  charla(j,e);r.salta=usa(j,"di","osvaldo:pacto:0").length;r.ali=L().ali||0;r.oculta=usa(j,"di","osvaldo:hola:1").length;usa(j,"di","osvaldo:hola:3");r.sigue=j.dlg&&j.dlg.n;
  r.devuelve=(usa(j,"di","ximena:precio:0"),ev("no")[0]?.L);r.basura=["","a:b:c","osvaldo:toString:0","osvaldo:hola:99","toString:hola:0",null,{},[1],7].flatMap(d=>["di","abre","vota","tijera"].flatMap(a=>usa(j,a,d))).filter(q=>q!=="dlg").length;r.tij=w.alijo.com.tij;return r;`,
  r => r.nadie === '' && r.otro === '' && !r.salta && !r.ali && !r.oculta && r.sigue === 'pide' && r.devuelve.bencina === 2 && !r.basura && r.tij === 0);

// se corta al alejarse, si te pegan, si apuntas, y no se puede hablar de a dos con la misma persona
prueba('cortes', `const f=g=>{sala(12,40,2);const e=osv();charla(J[0],e);pasa(1.5);const antes=!!J[0].dlg;dichos.length=0;g(J[0],e);pasa(0.3);return [antes,!!J[0].dlg,ev("dlgfin").map(q=>q.k).join()].join();};
  const r={quieto:f(()=>0),lejos:f((j,e)=>va(j,e.x+15,e.z)),golpe:f(j=>{j.st.hp-=50;}),apunta:f(j=>{j.st.aimT=0.5;})};r.dijo=dijo("bajala");sala(12,40,2);const e=osv();charla(J[0],e);charla(J[1],e);r.ocupado=ev("dlgfin").map(q=>q.k+q.j).join();return r;`,
  r => r.quieto === 'true,true,' && r.lejos === 'true,false,lejos' && r.golpe === 'true,false,golpe' && r.apunta === 'true,false,apunta' && r.dijo === 1 && r.ocupado === 'ocupado2');

// el voto: gana la mayoría, en empate no cambia nada, y si no votan se acaba el plazo
prueba('voto', `const f=(n,V,s=0)=>{sala(12,70,n);Object.assign(L(),{pedido:1});w.alijo.com.tij=2;const a=charla(J[0],osv(),"Voy.");V.forEach((v,i)=>usa(J[i+1],"vota",v));if(s)for(let t=0;t<s;t+=5){J[0].st.hp=1000;pasa(5);}return [L().ali||0,!!w.hum.voto].join();};
  return {solo:f(1,[]),dosSi:f(2,[1]),empate:f(2,[0]),tres:f(3,[1]),tresNo:f(3,[0,0]),falta:f(3,[]),plazo:f(3,[],26),empatePlazo:f(3,[0],26)};`,
  r => r.solo === '1,false' && r.dosSi === '1,false' && r.empate === '0,false' && r.tres === '1,false' && r.tresNo === '0,false' && r.falta === '0,true' && r.plazo === '1,false' && r.empatePlazo === '0,false');

// romper: enemigos al tiro, las otras se enteran, se perdona una vez y nunca más
prueba('guerra', `const r={};sala(12,80);Object.assign(L(),{pedido:1,ali:1});w.alijo.com.tij=2;w.alijo.com.estadio[0]=30;const e=osv(),j=J[0];r.a=charla(j,e,"Se acabó");r.f=[fama(),fama(2),L().ali||0,L().debe,L().roto];r.min=pasa(6)<1000;
  sala(12,0);Object.assign(L(),{debe:1,roto:1,pedido:1});w.alijo.com.tij=2;r.b=charla(J[0],osv(),"Traje");r.g=[fama(),L().debe||0];
  sala(12,30);Object.assign(L(),{debe:1,roto:2});r.c=charla(J[0],osv());return r;`,
  r => r.a === 'casa>guerra' && r.f.join() === '-60,20,0,1,1' && r.min && r.b === 'deuda>-' && r.g.join() === '25,0' && r.c === 'nunca');

// disparar a un aliado rompe la alianza; matar al líder la cierra para siempre y su puesto lo toma otro
prueba('traicion', `const r={};sala(12,80);L().ali=1;let q=gente().find(e=>!comEsLider(e.hu));frente(J[0],q,6);pega(q,q.max*0.5);r.tiro=[L().ali||0,fama()<=-60];
  sala(12,80);L().ali=1;pega(osv(),1e7);r.lider=[L().ali||0,L().muerto,L().roto];r.cuerpo=en(()=>[humCuerpo("bomberos",0,0),humCuerpo("bomberos",0,1)]);sala(12,80);L().muerto=1;r.nadie=!osv()||en(()=>dlgInicio(J[0],osv().hu))===null;
  r.unico=en(()=>{const V=[];for(let g=1;g<5;g++)for(let i=0;i<8;i++)V.push(humCuerpo("estadio",g,i));return V.includes("ximena");});return r;`,
  r => r.tiro.join() === '0,true' && r.lider.join() === '0,1,1' && r.cuerpo.join() === 'kevin,yasna' && r.nadie && !r.unico);

// la tijera: solo si la pidieron. De día los pillan; de noche y sin que nadie mire, no
prueba('tijera', `const f=(h,ped,fm)=>{sala(h,fm,1,2);if(ped)L().pedido=1;va(J[0],DLG.tijera.x+1,DLG.tijera.z);if(h>20)for(const e of gente(2))if(Math.hypot(e.x-DLG.tijera.x,e.z-DLG.tijera.z)<26)en(()=>removeEnemy(e));usa(J[0],"tijera");return [w.alijo.com.tij,w.alijo.com.robo,fama(2),dijo("roba")].join();};
  return {sin:f(12,0,40),dia:f(12,1,40),noche:f(23.5,1,40),sitio:en(()=>comLibre(DLG.tijera.x+1,DLG.tijera.z,0.15))};`, r => r.sin === '0,0,40,0' && r.dia === '1,0,15,1' && r.noche === '1,1,40,0' && r.sitio);

// aliado y en el suelo, en la calle: llegan, lo levantan, una sola vez por salida, y después se van. Sin alianza, nadie
prueba('socorro', `const cae=(x,z,ali)=>{sala(12,80);if(ali)L().ali=1;va(J[0],x,z);pasa(0.5);en(()=>redCae(J[0]));let t=0;pasa(55,()=>{t+=0.05;return !!J[0].caida&&J[0].caida.k!=="muerto";});return [Math.round(t),dichos.some(e=>e.t==="arriba")].join();};
  const P=[[0,-40],[60,60],[300,-20],[-120,100],[500,-100],[-500,0]].map(([a,b])=>CALLE_LUGARES.slice().sort((p,q)=>Math.hypot(p[0]-a,p[1]-b)-Math.hypot(q[0]-a,q[1]-b))[0]),r={sin:cae(...P[0],0),con:P.map(p=>cae(...p,1))};
  const s=J[0].st;pasa(30);va(J[0],s.x+150,s.z);pasa(3);r.quedan=w.hum.soc.length;va(J[0],...P[0]);pasa(0.5);en(()=>redCae(J[0]));pasa(25);r.otra=!!J[0].caida&&!w.hum.soc.length;return r;`,
  r => r.sin.endsWith('false') && r.con.every(q => q.endsWith('true') && parseInt(q) < 40) && r.otra && !r.quedan);

// ellos trazan su camino mientras una criatura tiene el suyo a medias: no se pisan las tablas (antes el servidor quedaba dando vueltas para siempre)
prueba('rutasNoSePisan', `sala(12);const P=CALLE_LUGARES.slice().sort((p,q)=>Math.hypot(p[0]-60,p[1]-60)-Math.hypot(q[0]-60,q[1]-60));const [x,z]=P[0],e=pone("apretados",x,z);return en(()=>{
    let k=0;for(const [a,b] of P.slice(1)){const sola=JSON.stringify(pesTraza(e,a,b));RUT.fin=0;const it=rutTraza(e,a,b);if(it.next().done)continue;k++;
      const antes=[RUT.k,RUT.f.join(),RUT.s.join()];pesTraza(e,x+20,z-15);if(RUT.k!==antes[0]||RUT.f.join()!==antes[1]||RUT.s.join()!==antes[2])return "se pisan";
      RUT.fin=Infinity;if(JSON.stringify(it.next().value)!==sola)return "sale otro camino";if(k>3)break;}return k;});`, r => r > 0);

// lo guardado vuelve igual y lo que no vale se descarta; los atajos parten donde dicen
prueba('guardado', `sala(12,80);Object.assign(L(),{pedido:1,ali:1,roto:1,cura:"yasna"});w.alijo.com.tij=2;const g=JSON.parse(JSON.stringify(w.alijo)),v=alijoNuevo(g).com,igual=JSON.stringify(v)===JSON.stringify(g.com),raro=comGuardado({lid:{bomberos:{ali:5,roto:9,cura:"toString",x:1},otro:{ali:1}},tij:-3,robo:"a"});
  const at=["osvaldo","osvaldo-tijera","osvaldo-ximena","osvaldo-aliado","osvaldo-deuda"].map(q=>{const A=alijoNuevo();conPrueba(q,A);const a=conPruebaEn(q),ci=q.endsWith("ximena")?2:0;sala(12,0,1,ci);w.alijo=A;va(J[0],a[0],a[2]);pasa(1);const e=osv(ci);dichos.length=0;usa(J[0],"abre",e.id);return [comLibre(a[0],a[2],a[1]),ev("dlg")[0]?.n].join();});
  return {igual,v:igual?0:[v,g.com],raro:[raro.lid.bomberos,raro.tij,raro.robo,!!raro.lid.otro],at};`,
  r => r.igual && JSON.stringify(r.raro) === '[{"ali":1,"roto":2},0,0,false]' && r.at.join('|') === 'true,hola|true,vuelve|true,tijera|true,casa|true,deuda');
console.log(fallas ? fallas + ' fallaron' : 'dialogos OK'); process.exit(fallas ? 1 : 0);

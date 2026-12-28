/* Metrorunners · js/juego/intro-cuadrilla.js — los runners que salen a buscar al jugador en «El filtro»: Elisa (atleta) y otros cuatro, cada uno de una vocación.
   Sostienen la línea a tiros mientras él lo reanima, y cada jefe mata a uno: quién, dónde y cuándo está en CONFIG.intro.caen (introCaeEn, intro.js), igual para
   todos los PC; el jefe llega hasta ahí en introJefe. Cómo muere cada uno está en intro-muertes.js.
   También va aquí el tablero con sus credenciales en PM-01. Solo navegador. Script clásico. */
"use strict";
const INT_JEFE_DE=["ariete","tendido","ahogado","sudario"]; // al primero lo mata el Ariete, y así. A Elisa, La Hora Punta
const INT_ES={ariete:e=>e.ari,tendido:e=>e.ten,ahogado:e=>e.aho,sudario:e=>e.sud};
const INT_LIDER="ELISA CATALÁN";
// cómo se le dice, nombre completo, lo que se cuenta y la nota que dejó con lo que le faltó (las que no tienen misión todavía quedan pendientes).
// A Marín, por el apellido: Rubén es el de la radio
const INT_RUNNER={
  ingeniero:["MANUEL","MANUEL MOLINA","Dejó andando el compresor antes de salir. Sigue andando.","Generador de la torre médica: fusibles y baterías"],
  medica:["MARÍN","RUBÉN MARÍN","Siempre salía al final, por si alguien se quedaba atrás.","La bomba de la Cámara 3, a medio armar"],
  grafitera:["ARIEL","ARIEL VILLANUEVA","La flecha del portón la pintó él. Decía que alguien la iba a necesitar.","Subir a la antena del Templo"],
  cantante:["GIULIANO","GIULIANO DONOSO","Cantaba por la radio cuando venía de vuelta. Así sabíamos que venía.","Golpes en el túnel poniente. Volver a mirar"]};
const INT_NOTA_LIDER="La llave del fondo la ando trayendo yo";
const INT_LISTA={ingeniero:()=>rubenTorreGanada(),medica:()=>EV.e.fase===3,cantante:()=>CON.p.fase===CON_FASE.hecha,atleta:()=>FIL.p.fase===FIL_F.hecha,grafitera:()=>SEN.p.fase===SEN_F.hecha}; // cuándo se cumple lo de cada uno
// quiénes vienen: siempre los mismos cinco, porque el jugador todavía no tiene vocación. Así el tablero de PM-01 no cambia cuando elige una
// cada uno tiene su cuerpo (CONFIG.gente.runners); la vocación dice su oficio, su arma y el color de su credencial
const INT_CUERPO={atleta:"elisa",ingeniero:"manuel",medica:"marin",grafitera:"ariel",cantante:"giuliano"};
const INT_ELENCO={lider:"atleta",cuatro:["ingeniero","medica","grafitera","cantante"]},introElenco=()=>INT_ELENCO; // siempre el mismo: con uno nuevo cada vez, el tablero de PM-01 se rehacía en cada cuadro

// la postura de siempre solo mueve un eje del codo y la muñeca: hay que devolver los otros a cero antes de cada cuadro
const introSuelta=K=>{for(const A of [K.armL,K.armR]){A.el.rotation.set(0,0,0);A.wr.rotation.set(0,0,0);}};

/* ---- los cuatro ---- */
const INT_FLAIL=(t,k)=>({shLX:1.6+0.9*Math.sin(t*17),shRX:1.4-0.9*Math.sin(t*15+1),shLZ:-0.9,shRZ:0.9,elL:0.5,elR:0.6,thLX:0.7*Math.sin(t*14),thRX:-0.6*Math.sin(t*13),knL:0.8,knR:1,spRX:0.35*k,chRX:0.3*k,hdRX:0.4*k});
// qué hace cada uno hasta que lo alcanzan: [s de la escena, m hacia los jefes, m al costado, cómo]. Entre un punto y el que sigue va corriendo o caminando, según lo que alcance.
// tira: de pie · baja: rodilla al suelo, disparando · recarga: cambia el cargador, agachado · corre: sin disparar. Los últimos segundos son respecto del golpe ("g")
const INT_HACE=[
  [[0,1.6,-0.6,"tira"],[4,1.6,-0.6,"baja"],[7,1.6,-0.6,"tira"],[8.4,2.6,0.9,"tira"],[11,2.6,0.9,"recarga"],[13,1.2,0.4,"tira"],[17,1.2,-1,"baja"],[20.5,1.2,-1,"tira"],[22.2,2.8,0.6,"tira"],[24,1.9,-0.4,"recarga"],[26.4,1.9,0.8,"tira"],["g",-1.7,1.9,-0.4,"tira"],["g",-0.25,0,0,"tira"]],
  [[0,0.4,0.8,"baja"],[5,0.4,0.8,"tira"],[8.2,2.2,-0.7,"tira"],[10,2.2,-0.7,"baja"],[13,0.6,-1.2,"recarga"],[15.5,1.8,0.6,"tira"],[19,1.8,0.6,"baja"],[22.5,0.8,1.3,"tira"],[25,2.4,1.3,"baja"],[28.5,1.2,0.2,"tira"],["g",-1.6,3.4,-1.2,"tira"],["g",-0.02,0,0,"corre"]],
  [[0,1.4,0.5,"tira"],[3.4,1.4,0.5,"recarga"],[5.4,2.4,-0.5,"tira"],[9,0.7,0.9,"baja"],[12,2.1,0.9,"tira"],[16,2.1,-0.7,"baja"],[19.5,0.6,-0.7,"tira"],[22.4,1.6,0.8,"baja"],[24.6,2.6,-0.4,"tira"],[28,1.1,0.8,"baja"],["g",-3,2.6,-0.4,"recarga"],["g",-1.6,1.2,1.4,"tira"],["g",-0.3,0,0,"tira"]],
  [[0,0.8,-1,"tira"],[4.6,2.2,0.3,"tira"],[7.6,2.2,0.3,"baja"],[10.4,0.9,-1.1,"tira"],[14,0.9,-1.1,"recarga"],[16.4,2.4,0.7,"tira"],[21,1.2,0.7,"baja"],[23.4,2.6,-0.6,"tira"],[27,0.9,0.6,"baja"],[29.5,1.8,-0.9,"tira"],["g",-4,2.6,-1.6,"baja"],["g",-2,2.6,-1.6,"corre"],["g",-0.6,0,0,"tira"]]
].map((L,i)=>L.map(q=>q[0]==="g"?[INT_.caen[INT_JEFE_DE[i]].t+q[1],q[2],q[3],q[4]]:q));
const INT_PASO_T=1.25; // s que se toma, como mucho, en llegar al punto que sigue
// dónde está el número i a los t segundos, respecto de su puesto: {f: m hacia los jefes, l: al costado, como}
function introCuaVa(i,t){
  const L=INT_HACE[i];let n=0;while(n<L.length-1&&t>=L[n+1][0])n++;
  const p=L[n],q=L[n+1],d=q?Math.min(INT_PASO_T,q[0]-p[0]):1,k=q?suave((t-q[0]+d)/d):0,va=q&&k>0;
  return{f:va?lerp(p[1],q[1],k):p[1],l:va?lerp(p[2],q[2],k):p[2],como:va&&k<0.9&&(p[3]!=="tira"&&p[3]!=="corre")?"tira":p[3],desde:t-p[0]};
}
// las manos al cambiar el cargador: baja el arma, la izquierda va al chaleco y vuelve
const introCuaCarga=u=>{const k=clamp(u/0.25,0,1)*(1-clamp((u-1.75)/0.25,0,1)),m=Math.sin(clamp((u-0.3)/1.2,0,1)*Math.PI);return{w:0.9*k,P:{shRX:0.75,elR:1.35,shRZ:0.12,shLX:0.95-0.75*m,elL:1.25+0.35*m,shLZ:-0.1-0.2*m,hdRX:0.38,chRX:0.14}};};
function introCuaUno(i){
  const voc=introElenco().cuatro[i],c=introCuerpo("cua"+i,voc,2);
  if(!c.listo){const a=armasDe(voc);c.arma=a.find(k=>CONFIG.armas[k].ranura==="principal")||a[0]||"pistol";vestirArma(c.K,c.arma);c.K.llevaT=1;c.listo=true;}
  return c;
}
// los cinco runners (primero: eran lo último en llegar y el negro los esperaba), los jefes, la gente de la ola, el dron y las Pesadillas del cerco y la huida. Se piden desde el menú (menu.js) o, si no, en la espera: antes llegaban en plena escena y la trababan
function introPrecarga(){
  if(INT.pre||SIN_DIBUJO)return;const P=INT.pre={ok:false},{cerco,grupos}=INT_;
  Promise.all([...Object.values(INT_CUERPO).map(v=>()=>trajeCarga(v,1)),arieteTrae,tendidoTrae,ahogadoTrae,sudarioTrae,()=>pesTrae("horapunta"),genteTrae,dronModelo,...[...new Set([...cerco.quienes,...grupos.quienes,...grupos.techo])].map(k=>()=>pesTrae(k))]
    .map(f=>Promise.resolve().then(f).catch(e=>console.warn("intro: "+e.message)))).then(()=>{P.ok=true;});
}
// antes de partir, en negro: arma los cuerpos de a uno, espera a los jefes y a que el juego deje de trabarse. true: ya se puede empezar (pasado esperaTope, igual)
function introListos(){
  introPrecarga();const L=INT.listo||(INT.listo={i:0,ok:0,de:performance.now(),a:0}),t=performance.now(),d=t-L.a;L.a=t;
  if(L.i<5){if(L.i)introCuaUno(L.i-1);else introCuerpo("el",introElenco().lider,2);L.i++;return false;}
  const G=INT.g,van=[G.el,G.cua0,G.cua1,G.cua2,G.cua3].every(c=>c&&c.K.traje===c.K.trajeQ&&!c.K.piel[0]?.geometry.userData.espera?.(scene));if(van&&INT.pre.ok&&!L.prog){L.prog=1;Promise.race([compilaTramos(scene,f=>conJugador(scene,f)),espera_(15000)]).then(()=>Promise.all([G.el,G.cua0,G.cua1,G.cua2,G.cua3].map(c=>programas(c.K.player)))).then(()=>{L.prog=2;});} // ya están todos: sus armas y los haces, antes del primer cuadro
  L.ok=L.ensayado&&!PUERTA.falta&&puertaVacia()&&d<120?L.ok+1:0;
  const pasa=t-L.de-INT_.esperaTope*1000;L.libre=PREP.mundo===2&&puertaVacia()&&!PUERTA.falta?(L.libre||0)+1:0;return L.ok>8||pasa>0&&PREP.mundo===2&&(L.libre>8||pasa>INT_.esperaMas*1000); // la calle a medio preparar saldría incompleta; esa espera también tiene tope (mundoListo)
}
// en la espera, todavía en negro, dibuja también lo que la cámara no mira: el Templo y las calles que muestra la intro, los jefes y la cuadrilla. Si no, todo eso subía a la tarjeta en el primer cuadro y la trababa
function introEnsaya(dibuja){
  const L=INT.listo;if(!L||L.prog!==2||L.ensayado){dibuja();return;}
  if(!L.ensayo){L.ensayo=[];const D=INT_.despierta,p=new THREE.Vector3();
    scene.traverse(o=>{if(!o.geometry||!o.material)return;
      if(!o.isSkinnedMesh&&!o.isInstancedMesh&&!o.isBatchedMesh&&!o.geometry.isInstancedBufferGeometry){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();
        p.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);if(Math.hypot(p.x-D.x,p.z-D.z)-g.boundingSphere.radius>INT_.ensayo)return;}
      L.ensayo.push(o);});}
  L.ensayo=L.ensayo.filter(o=>!PUERTA.visto[0].has(o)||o.castShadow&&!PUERTA.visto[1].has(o));
  const V=[];for(const o of L.ensayo){V.push([o,o.frustumCulled]);o.frustumCulled=false;}
  const E=[];for(const o of L.ensayo)for(let q=o;q&&q!==scene;q=q.parent)if(!q.visible){E.push(q);q.visible=true;}
  for(const q of [...E])q.traverse(l=>{if(l.isLight&&l.visible){E.push(l);l.visible=false;}}); // otra cantidad de luces pediría otros programas
  // las repetidas que todavía no tienen ninguna puesta no se dibujarían: una, un momento
  const U=[];for(const o of L.ensayo)for(const [q,k] of [[o,"count"],[o.geometry,"instanceCount"]])if(q[k]===0){U.push([q,k]);q[k]=1;}
  SOMBRAS.clave=LEJOS.clave="";
  try{dibuja();}finally{for(const [q,k] of U)q[k]=0;for(const [o,v] of V)o.frustumCulled=v;for(const q of E)q.visible=!!q.isLight;SOMBRAS.clave=LEJOS.clave="";}
  L.ensayado=!PUERTA.falta&&puertaVacia();
}
function introCuaPon(c,x,y,z,face,dt,vx=0,vz=0,vy=0){
  const {K,s}=c;if(K.player.parent!==scene)scene.add(K.player);K.player.visible=true;
  let d=face-s.face;while(d>Math.PI)d-=6.283;while(d<-Math.PI)d+=6.283;s.face+=d*Math.min(1,9*dt);s.pface=s.face;
  Object.assign(s,{x,y,z,vx,vz,vy,onGround:!vy,camina:!vy&&Math.hypot(vx,vz)>0&&Math.hypot(vx,vz)<2.6});animarCuerpo(s,K,Math.min(dt,0.1),{ix:0,iz:0},s,false);
}
const introCuaReset=()=>{const G=INT.g;if(G)for(let i=0;i<4;i++){const c=G["cua"+i];if(c){c.K.player.visible=false;c.s.inmovil=false;c.K.gesto=null;c.cara=c.oyo=c.rastro=undefined;c.m0=c.peso=null;c.K.player.rotation.x=c.K.player.rotation.z=0;c.K.libre=false;}}introMuertesFuera();};
// dónde está el cuerpo del número i: para la cámara
function introCuaDonde(i,v){const c=INT.g&&INT.g["cua"+i];if(!c)return v;(c.s.inmovil?c.K.spine:c.K.chest).getWorldPosition(v);return v;}
function introCuadrilla(t,dt){
  for(let i=0;i<4;i++){
    const k=INT_JEFE_DE[i],c=introCuaUno(i),Q=introCaeEn(k),y0=groundYAt(Q.x,Q.z,0.5),u=t-Q.t,ax=-Math.cos(Q.a),az=-Math.sin(Q.a),e=enemies.find(INT_ES[k]);
    const mx=e?e.x:Q.x-ax*8,mz=e?e.z:Q.z-az*8,cara=Math.atan2(-(mx-Q.x),-(mz-Q.z)),K=c.K;
    if(u<0){ // sostiene la línea sin quedarse quieto (INT_HACE)
      const a=introCuaVa(i,t),b=introCuaVa(i,t+0.05),w=m=>({x:Q.x-ax*m.f-az*m.l,z:Q.z-az*m.f+ax*m.l}),viene=t<INT_EN_PUESTO,A=viene?introLlega(i,t,w(a).x,w(a).z):w(a),B=viene?introLlega(i,t+0.05,w(a).x,w(a).z):w(b),vx=(B.x-A.x)/0.05,vz=(B.z-A.z)/0.05,hv=Math.hypot(vx,vz),corre=(viene||a.como==="corre")&&hv>1.5,carga=a.como==="recarga"&&a.desde<2;
      const duele=INT_JEFE_DE.findIndex((q,n)=>n!==i&&t>INT_.caen[q].t+0.12&&t<INT_.caen[q].t+0.75),D=duele>=0&&introCaeEn(INT_JEFE_DE[duele]); // cae un compañero: lo mira un instante
      const atras=i===2&&u>-1.15||i===3&&u>-1.05||i===1&&u>-1.3; // Marín corre hacia Manuel; Ariel se queda mirando a Marín; Giuliano baja el arma y mira a Elisa
      const yA=groundYAt(A.x,A.z,y0+0.5),mira=atras?Math.atan2(-(INT.O.x-A.x)-(i===3?0.6:0),-(INT.O.z-A.z)):corre?Math.atan2(-vx,-vz):D?Math.atan2(-(D.x-A.x),-(D.z-A.z)):Math.atan2(-(mx-A.x),-(mz-A.z));
      c.s.inmovil=K.libre=false;K.gesto=carga?introCuaCarga(a.desde):null;c.s.sigilo=(a.como==="baja"||a.como==="recarga")&&hv<3;
      introCuaPon(c,A.x,yA+(A.y||0),A.z,mira,dt,vx,vz,A.vy||0);c.s.aimT=corre||carga||atras?0:0.3;K.alza=0.12;K.patada=(K.patada||0)*Math.exp(-14*dt);
      if(!corre&&!carga&&!D&&!atras&&t>1.4&&(c.tiro=(c.tiro??0.3*i)-dt)<=0){ // ráfagas cortas, a lo que tenga más cerca
        c.n=(c.n||0)+1;c.tiro=c.n%4?0.17+0.05*i:0.7+Math.random()*0.6;
        const o=u<-4?enemies.reduce((m,q)=>q.isBoss||Math.abs(Math.atan2(Math.sin(Math.atan2(q.z-Q.z,q.x-Q.x)-Q.a),Math.cos(Math.atan2(q.z-Q.z,q.x-Q.x)-Q.a)))>0.7?m:!m||Math.hypot(q.x-Q.x,q.z-Q.z)<Math.hypot(m.x-Q.x,m.z-Q.z)?q:m,null)||e:e;
        if(o)HUV.disparo({x:c.s.x,y:yA,agacha:c.s.sigilo,z:c.s.z,g:{visible:true,rotation:{y:c.s.face}},zm:{K}},o.x+(Math.random()-0.5),(o.y||0)+(o.air||0)+(o.isBoss?2.6:1.1),o.z+(Math.random()-0.5),c.arma,false);K.patada=1;
      }
      continue;
    }
    introMuerte(i,c,k,Q,e,u,t,dt,y0);
  }
}

/* ---- en PM-01: el tablero con las credenciales de los que no volvieron ---- */
const INT_OFICIO={medica:"MÉDICO",grafitera:"GRAFITERO"}; // los otros cuatro eran hombres; Elisa es la atleta
const introCaidos=()=>{const E=introElenco();return[[E.lider,INT_LIDER,"Salía a buscar gente aunque no le tocara. Con ustedes fueron once.",INT_NOTA_LIDER],...E.cuatro.map(v=>INT_RUNNER[v].slice(1)).map((q,i)=>[E.cuatro[i],...q])];};
const introNotaLista=voc=>!!INT_LISTA[voc]?.();
const introTabClave=()=>introCaidos().map(q=>+introNotaLista(q[0])).join()+SEN.p.cred.join("|");
// las notas se tachan solas al cumplir (lo revisa updTablero, cada medio segundo)
function introNotas(){const G=INT.g;if(!G?.tabPinta)return;const k=introTabClave();if(k!==G.tabNotas)G.tabPinta();}
// una credencial, con su cordón: 0,0 es el centro del borde de arriba y cuelga de (0,-26). La pinta el tablero y la repisa (recibe-pm01.js)
function introCredPinta(C,voc){
  const G=INT.g,nom=introCaidos().find(q=>q[0]===voc)[1];C.save();C.textAlign="center";C.strokeStyle="#8a2b22";C.lineWidth=7;C.beginPath();C.moveTo(-16,0);C.lineTo(0,-26);C.lineTo(16,0);C.stroke();
  C.fillStyle="#e4dcc6";C.fillRect(-70,0,140,300);C.fillStyle=vocInfo(voc).color;C.fillRect(-70,0,140,34);C.fillStyle="#1b1814";C.font="700 19px sans-serif";C.fillText(INT_OFICIO[voc]||vocInfo(voc).nombre.toUpperCase(),0,24);
  const im=G["ret_"+voc];if(im&&im.complete&&im.naturalWidth){const q=Math.min(im.naturalWidth,im.naturalHeight);C.filter="grayscale(.7)";C.drawImage(im,(im.naturalWidth-q)/2,0,q,q,-60,46,120,120);C.filter="none";}else{C.fillStyle="#9a917c";C.fillRect(-60,46,120,120);}
  C.fillStyle="#1b1814";C.font="700 24px sans-serif";nom.split(" ").forEach((p,n)=>C.fillText(p,0,206+n*28,130));C.font="600 17px sans-serif";C.fillStyle="#8a2b22";C.fillText(voc===introElenco().lider&&filVolvio()?"DE VUELTA":"NO VOLVIÓ",0,272);C.restore();
}
function introTablero(){
  const G=introArma(),T=INT_.tablero,cu=introElenco();if(G.tablero&&G.tableroDe===cu)return G.tablero;
  if(G.tablero){G.tablero.removeFromParent();G.tabTex.dispose();}
  const g=G.tablero=new THREE.Group(),cv=document.createElement("canvas"),C=cv.getContext("2d"),tex=G.tabTex=new THREE.CanvasTexture(cv);G.tableroDe=cu;cv.width=1024;cv.height=600;tex.anisotropy=8;
  const pinta=()=>{
    C.fillStyle="#3a342b";C.fillRect(0,0,1024,600);C.strokeStyle="#1d1a16";C.lineWidth=18;C.strokeRect(9,9,1006,582);
    C.fillStyle="#d9c9a0";C.font="700 54px sans-serif";C.textAlign="center";C.fillText("RUNNERS · PM-01",512,70);G.tabNotas=introTabClave();
    introCaidos().forEach(([voc,,,nota],i)=>{
      const x=40+i*159,y=112+(i%2)*14;C.save();C.translate(x+72,y);C.rotate((i%3-1)*0.035);
      if(recColgada(voc))introCredPinta(C,voc);else{C.fillStyle="#1d1a16";C.beginPath();C.arc(0,-26,6,0,6.3);C.fill();C.fillStyle="rgba(0,0,0,.16)";C.fillRect(-70,0,140,300);} // el gancho vacío, y la marca que dejó en la madera
      introNotaPinta(C,nota,introNotaLista(voc),i);C.restore();
    });
    C.strokeStyle="#8a7f68";C.setLineDash([10,8]);C.lineWidth=4;C.strokeRect(846,112,140,SEN.p.cred.length>4?436:300);C.setLineDash([]);C.fillStyle="#d9c9a0";C.font="700 40px sans-serif";if(!SEN.p.cred.length)C.fillText("TÚ",916,274);introTabMias(C);C.font="600 22px sans-serif";C.fillStyle="#b9aa86";C.fillText("Se buscan runners. Los trajes están en el vestidor.",512,562);tex.needsUpdate=true;};
  G.tabPinta=pinta;
  for(const [voc] of introCaidos())if(!G["ret_"+voc]){const im=G["ret_"+voc]=new Image();im.onload=pinta;im.src="img/retratos/runner-"+INT_CUERPO[voc]+".jpg";}
  pinta();
  const m=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.85}),caja=(w,h,d,x,y,z,M)=>{const o=new THREE.Mesh(cajaBisel(w,h,d),M);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o;},fi=m(0x4b4a45);
  for(const x of [-0.82,0.82]){caja(0.05,1.95,0.05,x,0.975,0,fi);caja(0.05,0.04,0.55,x,0.02,0,fi);}
  caja(1.72,1.02,0.035,0,1.36,0,m(0x2a251e));const f=new THREE.Mesh(new THREE.PlaneGeometry(1.66,0.97),new THREE.MeshStandardMaterial({map:tex,roughness:0.9,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:0.18}));f.position.set(0,1.36,0.02);g.add(f);
  juntarGrupo(g,[],true);g.position.set(T.x,T.y,T.z);g.rotation.y=T.giro;escenas.metroScene.add(g);return g;
}
// las de esta sala, en el gancho que estaba vacío (senal.js): una entera; de dos a seis, más chicas, y la tercera fila alarga el gancho
function introTabMias(C){
  const L=SEN.p.cred,n=L.length;if(!n)return;const k=n<2?1:n<3?0.72:0.6;
  L.forEach(([nom,voc],i)=>{
    C.save();C.translate(n<2?916:n<3?882+i*68:882+(i%2)*68,n<3?(n<2?118:150+i*40):118+(i/2|0)*(n<5?152:143));C.scale(k*(n<2?1:0.8),k);C.rotate((i%2?1:-1)*0.035);C.strokeStyle="#8a2b22";C.lineWidth=7;C.beginPath();C.moveTo(-16,0);C.lineTo(0,-26);C.lineTo(16,0);C.stroke();
    C.fillStyle="#efe8d4";C.fillRect(-64,0,128,230);const v=vocInfo(voc);C.fillStyle=v.color;C.fillRect(-64,0,128,34);C.fillStyle="#1b1814";C.textAlign="center";C.font="700 19px sans-serif";C.fillText(v.nombre.toUpperCase(),0,24,120);
    const G=INT.g,im=G["mia_"+voc]||(G["mia_"+voc]=Object.assign(new Image(),{onload:()=>G.tabPinta(),src:v.icono}));if(im.complete&&im.naturalWidth){const q=Math.min(im.naturalWidth,im.naturalHeight);C.drawImage(im,(im.naturalWidth-q)/2,0,q,q,-54,44,108,108);}else{C.fillStyle="#9a917c";C.fillRect(-54,44,108,108);}
    C.fillStyle="#1b1814";C.font="700 24px sans-serif";C.fillText(nom.toUpperCase(),0,192,118);C.restore();
  });
  C.textAlign="center";
}
// papelito a mano, pinchado al pie de la credencial (0,0: el gancho). Cumplido: tachado y con timbre
function introNotaPinta(C,txt,lista,i){
  C.save();C.translate(2,284);C.rotate((i%2?-1:1)*0.045);C.fillStyle="rgba(0,0,0,.35)";C.fillRect(-62,4,130,104);C.fillStyle=lista?"#b9ae8c":"#ddd0a0";C.fillRect(-66,0,130,104);
  C.fillStyle="#8a2b22";C.beginPath();C.arc(0,7,5,0,6.3);C.fill();C.fillStyle=C.strokeStyle="#23304a";C.font="600 18px 'Segoe Print','Bradley Hand','Comic Sans MS',cursive";C.textAlign="left";
  tabRenglones(C,txt,118).slice(0,4).forEach((r,n)=>{const y=31+n*21;C.fillText(r,-60,y,120);if(lista){C.lineWidth=2.5;C.beginPath();C.moveTo(-61,y-5);C.lineTo(-58+Math.min(120,C.measureText(r).width),y-8);C.stroke();}});
  if(lista){C.translate(16,70);C.rotate(-0.22);C.globalAlpha=0.85;C.strokeStyle=C.fillStyle="#8a2b22";C.lineWidth=4;C.strokeRect(-42,-17,84,32);C.font="700 23px sans-serif";C.textAlign="center";C.fillText("LISTO",0,8);}
  C.restore();
}
// cada E lee la de uno: quién era y lo que dejó a medias
function introCredencial(){
  const L=introCaidos(),n=INT.cred=((INT.cred??-1)+1)%L.length,[voc,nom,cuenta,nota]=L[n],t=cuenta+" Dejó una nota: «"+nota+"»."+(introNotaLista(voc)?" Está tachada.":"");
  radio(t,t,"#d9c9a0",nom);if(rubenCampana())rubenDice("notas");
}

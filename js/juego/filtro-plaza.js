/* Metrorunners · js/juego/filtro-plaza.js — la primera mitad de «El filtro prestado» (misión 4), antes de bajar donde Elisa (filtro.js):
     porton   tres bengalas prendidas frente al portón de PM-01 llaman criaturas. Se apagan pisándolas
     rastro   de ahí salen más, hacia el norte, y cruzan la plaza
     pelea    la plaza es de El Sudario. Junto a una bengala encendida no hay niebla, no alcanza a nadie con la mano y se le ve el cuerpo: ahí le duele. Él las va apagando
              y cualquiera las vuelve a prender
     lista    no muere: casi vencido se queda quieto, leyendo un papel que no suelta hasta que alguien se lo recibe
     pasa     se hunde en su niebla. Queda el camino al Mercado y se abre su cacería
   Lleva p.pl dentro del estado de «El filtro prestado». Mientras dura es de noche. Sin pantalla ni guardado (filtro-plaza-vista.js): corre igual en el servidor.
   Script clásico: va después de filtro.js. */
"use strict";
CONFIG.filtroPlaza={
  hora:22.6,
  porton:{beng:[[45,-58],[54,-70],[49,-82]],pisa:1.7,cerca:34,         // m para pisarla · m del portón a los que empieza
    sale:[[36,-100],[70,-108],[28,-92],[28,-106],[40,-112]],n:4,cada:17,tope:3,lejos:15}, // por dónde llegan, cuántas, cada cuántos s y cuántas veces mientras queden prendidas
  zona:{x0:-40,x1:345,z0:-340,z1:-30},abandona:25,                     // fuera de aquí la misión espera
  arena:{x0:80,x1:226,z0:-222,z1:-148},                                // por dónde anda él
  despierta:{x:128,z:-172,r:30},sale:{x:158,z:-196},                   // al llegar ahí, sale de la niebla
  beng:{r:5.5,apaga:2.6,llega:6.5,prende:2},                           // m que protege una bengala · s que él demora en apagarla · m a los que la alcanza · m para prenderla
  dano:{luz:1.35,oscuro:0.55,rinde:0.08},                              // por cuánto se multiplica lo que recibe con una encendida cerca, y sin ninguna · vida con que se rinde
  lee:{x:154,z:-160,r:4.2,espera:5}                                    // dónde se queda leyendo · m para recibirle la lista · s hasta que se puede
};
const FPZ=CONFIG.filtroPlaza,FIL_P={porton:0,rastro:1,pelea:2,lista:3,pasa:4};
// las del rastro que quedan dentro de su plaza
const FPZ_BENG=FIL_RASTRO.filter(([x,z])=>x>FPZ.arena.x0&&x<FPZ.arena.x1&&z>FPZ.arena.z0&&z<FPZ.arena.z1);
const fpzNueva=g=>{ // g: lo guardado. La pelea vuelve a empezar desde el rastro. Partidas de antes: la que ya había bajado donde Elisa no vuelve atrás
  const q=Number.isInteger(g.pl)&&g.pl>=0&&g.pl<5?g.pl:g.vista===true?1:0;
  return{ensayo:g.ensayo===true,pl:g.fase>=2?4:q===2?1:q,pis:q>0?7:0,apag:0,noche:false,sud:null,olaT:2,olas:0,gente:[],lejos:0,leT:0,apagT:FPZ_BENG.map(()=>0)};
};
// la que se está jugando en este mundo; null en las pruebas de jefes
const fpzDe=()=>{const p=redMundo?redMundo.prueba?null:redMundo.mis&&redMundo.mis.filtro:typeof AVZ!=="undefined"&&AVZ.prueba?null:MISR.filtro;return p&&TUNEL.on?p:null;};
// hasta que la misión lo enfrenta, El Sudario se ve solo de lejos
const fpzEspera=()=>{const p=fpzDe();return!!p&&p.pl<FIL_P.pasa;},FPZ_LEJOS=[95,58]; // m a los que aparece y a los que se va
const fpzZona=s=>{const Z=FPZ.zona;return!s.pm&&s.x>Z.x0&&s.x<Z.x1&&s.z>Z.z0&&s.z<Z.z1;};
const fpzPeleando=()=>{const p=fpzDe();return p&&p.pl===FIL_P.pelea?p:null;};
// hay una bengala encendida a menos de r
function fpzLuz(x,z,r=FPZ.beng.r){const p=fpzPeleando();return!!p&&FPZ_BENG.some((q,i)=>!(p.apag&1<<i)&&Math.hypot(q[0]-x,q[1]-z)<r);}

function fpzUsar(p,j,que,dato){
  if(!p.abierta||!filVivo(j)||j.st.pm)return null;
  const s=j.st,m=MIS_.cerca,n=Number(dato);
  if(que==="pisa"){
    const q=FPZ.porton.beng[n];if(p.pl!==FIL_P.porton||!q||p.pis&1<<n||Math.hypot(s.x-q[0],s.z-q[1])>FPZ.porton.pisa+m)return null;
    p.pis|=1<<n;if(p.pis===7)p.pl=FIL_P.rastro;return{t:"pisa",j,n,ya:p.pis===7};
  }
  if(que==="prende"){
    const q=FPZ_BENG[n];if(p.pl!==FIL_P.pelea||!q||!(p.apag&1<<n)||Math.hypot(s.x-q[0],s.z-q[1])>FPZ.beng.prende+m)return null;
    p.apag&=~(1<<n);p.apagT[n]=0;return{t:"prende",j,n};
  }
  if(que==="lista"){
    const e=p.sud;if(p.pl!==FIL_P.lista||!e||e.sud.acc!=="lee"||p.leT<FPZ.lee.espera||Math.hypot(s.x-e.x,s.z-e.z)>FPZ.lee.r+m)return null;
    p.pl=FIL_P.pasa;sudPoner(e,"seva");p.sud=null;(redMundo?redMundo.sud:SUD_SOLO).ya=true;return{t:"lista",j};
  }
  return null;
}

/* ---- lo que llega al portón ---- */
function fpzLlegan(p,js){
  const P=FPZ.porton,V=P.sale.filter(q=>distJugadores(q[0],q[1])>P.lejos),lvl=conNivel(js),n=P.n+(js.length>1?js.length-1:0),B=P.beng.find((q,i)=>!(p.pis&1<<i))||P.beng[0],T=["atrasado","apretados","atrasado","manoteo"];
  for(let i=0;i<n&&V.length;i++){const q=V[(i+p.olas)%V.length],e=spawnZombieAt(T[i%T.length],q[0]+(i/V.length|0)*1.4,q[1],{lvl,forzar:true});if(!e)continue;e.prov=e.alert=24;e.leash=90;e.lastX=B[0];e.lastZ=B[1];p.gente.push(e);}
  p.olas++;
}

/* ---- El Sudario, en la misión ---- */
function fpzTrae(p){
  for(const e of enemies.slice())if(e.sud)removeEnemy(e);
  const e=p.sud=sudarioNace(FPZ.sale);e.sud.filtro=p;return e;
}
function fpzSuelta(p){if(p.sud&&enemies.includes(p.sud))removeEnemy(p.sud);p.sud=null;for(const e of p.gente)if(enemies.includes(e))removeEnemy(e);p.gente=[];p.leT=0;}
// cuánto le duele (sudarioGolpe). Con una bengala cerca se le ve el cuerpo; sin luz, casi puro plástico
function fpzGolpe(e,da){
  const p=e.sud.filtro,D=FPZ.dano;if(p.pl!==FIL_P.pelea)return 0;
  da*=fpzLuz(e.x,e.z,FPZ.beng.r+3)?D.luz:D.oscuro;const min=e.max*D.rinde;if(e.hp-da>min)return da;
  const da2=Math.max(0,e.hp-min);p.pl=FIL_P.lista;p.leT=0;p.ev=(p.ev||[]).concat({t:"rinde"});sudSuelta(e,"disuelve");return da2;
}
// ya rendido: se hunde, sale en medio de la plaza y se queda leyendo. true: ya se movió (sudarioPiensa)
function fpzLleva(e,dt){
  const a=e.sud,p=a.filtro,Q=FPZ.lee;if(p.pl!==FIL_P.lista)return false;
  if(a.acc==="disuelve"){if(a.t>=SUD.salta.disuelve){e.x=Q.x;e.z=Q.z;sudPoner(e,"oculto");}return true;}
  if(a.acc==="oculto"){if(a.t>=SUD.salta.oculto)sudPoner(e,"lee");return true;}
  if(a.acc!=="lee"){sudPoner(e,"disuelve");return true;}
  let j=null,m=30;for(const q of players)if(filVivo(q)&&!q.st.pm){const d=Math.hypot(q.st.x-e.x,q.st.z-e.z);if(d<m){m=d;j=q;}}if(j)ariEncara(e,Math.atan2(j.st.z-e.z,j.st.x-e.x),0.5,dt); // se vuelve de a poco hacia quien llega
  return true;
}
function fpzBengalas(p,dt,ev){
  const e=p.sud,a=e.sud,B=FPZ.beng;if(sudHundido(a)||a.acc==="nace")return;
  FPZ_BENG.forEach((q,i)=>{
    if(p.apag&1<<i)return;const d=Math.hypot(q[0]-e.x,q[1]-e.z);
    p.apagT[i]=d<B.llega?p.apagT[i]+dt:Math.max(0,p.apagT[i]-dt);if(p.apagT[i]>=B.apaga){p.apag|=1<<i;p.apagT[i]=0;ev.push({t:"apaga",n:i});}
  });
}

/* ---- un paso ---- lo llama filPaso */
function fpzPaso(p,dt,js,ev){
  const S=FIL_P,Z=js.filter(j=>fpzZona(j.st)),V=Z.filter(filVivo),P=FPZ.porton,sigue=p.fase<FIL_F.vuelve;
  if(p.ev){ev.push(...p.ev);p.ev=null;}
  p.lejos=Z.length?0:p.lejos+dt;p.gente=conVivos(p.gente);
  if(!sigue||p.lejos>FPZ.abandona){if(p.sud||p.gente.length)fpzSuelta(p);if(p.pl===S.pelea)p.pl=S.rastro;p.noche=false;return;}
  if(Z.length)p.noche=true;
  if(p.noche)(redMundo?redMundo.ten||(redMundo.ten={}):TEN_SOLO).ya=true; // esta noche no sale nadie más a los techos
  if(p.sud&&!enemies.includes(p.sud))p.sud=null;
  if(p.pl===S.porton){
    if(!V.some(j=>P.beng.some(q=>Math.hypot(j.st.x-q[0],j.st.z-q[1])<P.cerca)))return;
    if((p.olaT-=dt)<=0&&p.olas<P.tope&&p.gente.length<5){p.olaT=P.cada;if(!p.olas)ev.push({t:"porton"});fpzLlegan(p,js);}
  }else if(p.pl===S.rastro){
    const D=FPZ.despierta;if(V.some(j=>Math.hypot(j.st.x-D.x,j.st.z-D.z)<D.r)){p.pl=S.pelea;p.apag=0;p.apagT.fill(0);fpzTrae(p);ev.push({t:"sudario"});}
  }else if(p.pl===S.pelea){if(!p.sud){if(V.length)fpzTrae(p);}else fpzBengalas(p,dt,ev);}
  else if(p.pl===S.lista){
    if(!p.sud){if(!V.length)return;const e=fpzTrae(p);e.hp=e.max*FPZ.dano.rinde;e.x=FPZ.lee.x;e.z=FPZ.lee.z;e.sud.masc=0;sudPoner(e,"lee");}
    if(p.sud.sud.acc==="lee"){const a=p.leT;p.leT+=dt;if(a<FPZ.lee.espera&&p.leT>=FPZ.lee.espera)ev.push({t:"lee"});}
  }
}
// en el servidor: la misión pone la noche y al terminar el reloj sigue desde ahí. La comparten «La línea» y esta
function misHora(w){
  const f=w.mis.filtro,h=w.mis.linea.noche?LIN_.hora:f.noche?FPZ.hora:w.mis.conductor.hor?BTU.hora:null;
  if(h!==null&&(w.misH!==undefined||w.hora==null)){w.hora=h;w.misH=h;}
  else if(h===null&&w.misH!==undefined){const C=CONFIG.cielo,q=w.misH;delete w.misH;delete w.hora;w.t0=performance.now()-(q-C.horaInicio)*C.diaMinutos*60/24*1000;}
}

/* ---- para probarla sin jugar lo anterior ---- ?mision=elisa-porton… (CON_PRUEBA, conductor.js) */
{
  const base={fase:7,trato:"cambio"},seca={fase:3,destino:"refugio"},L=FPZ.lee;
  Object.assign(CON_PRUEBA,{"elisa-porton":[base,()=>[50,0.2,-50,0],seca,{ensayo:true}],"elisa-plaza":[base,()=>[86,0.2,-152,-Math.PI/2],seca,{pl:1}],"elisa-lista":[base,()=>[L.x-7,groundYAt(L.x-7,L.z,0.6)+0.05,L.z,-Math.PI/2],seca,{pl:3}]});
  CON_PRUEBAS.splice(0,CON_PRUEBAS.length,...Object.keys(CON_PRUEBA));
}

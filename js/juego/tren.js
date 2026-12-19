/* Metrorunners · js/juego/tren.js — reglas de «Deje bajar antes de subir», la misión de La Hora Punta. La pide Rubén en PM-01:
     tableros  abajo, en los andenes, se prenden tres tableros. Cada tanto la multitud pasa corriendo por las vías: el que está en el foso o en el borde, cobra
     barrida   con los tres prendidos se corta la luz y pasa entera, por los andenes también: hay que estar en una escalera o más arriba
     parlantes arriba, en la avenida, tres parlantes para que salga; cada uno llama a unos Apretados
     boca      la decisión: despertarla entera (mejor botín) o cortarle una luz (llega herida, botín normal)
     jefa      la pelea (pesadillas-horapunta.js). Si todos se van, vuelve a hundirse y se repite desde la boca
   Aquí no hay pantalla ni sonido: corre igual jugando solo y en el servidor (red-misiones.js). Lo que se ve, en tren-vista.js; números, en CONFIG.tren.
   Script clásico: el orden de carga de index.html importa. */
"use strict";
const TR_=CONFIG.tren,TREN_FASE={lista:0,tableros:1,barrida:2,parlantes:3,boca:4,jefa:5,espera:6};
// pasa: s que faltan para la próxima pasada (negativo: va pasando) · n: cuántas van, y con eso el sentido · como: "entera" o "corta"
const nuevoTren=()=>({fase:0,tab:{},par:{},pasa:0,n:0,como:"",espera:0,solo:0,ya:new Set(),jefa:null});
const trenZ=p=>{const u=-p.pasa*TR_.vel;return p.n%2?TR_.z1-u:TR_.z0+u;}; // por dónde va la multitud
const trenDura=()=>(TR_.z1-TR_.z0)/TR_.vel;
const trenListos=(L,o)=>L.every(q=>o[q.id]);
// en el metro: en red lo dice st.pm; jugando solo, la escena
const trenAbajo=j=>!!j.st.pm||!redMundo&&!enRed&&typeof escenas!=="undefined"&&escenas.current==="metro-pm01";
// qué lugar corresponde a cada acción; null si ahora no se puede
function trenLugar(p,que,id){
  const busca=L=>L.find(q=>q.id===id),F=TREN_FASE;
  if(que==="pide")return p.fase===F.lista?TR_.ruben:null;
  if(que==="tablero")return p.fase===F.tableros&&!p.tab[id]&&busca(TR_.tableros)||null;
  if(que==="parlante")return p.fase===F.parlantes&&!p.par[id]&&busca(TR_.parlantes)||null;
  if(que==="boca")return p.fase===F.boca&&busca(TR_.bocas)||null;
  return null;
}
// j ya está al lado (lo revisa quien llama). Devuelve lo que pasó, o null
function trenUsar(p,j,que,id){
  const F=TREN_FASE,q=trenLugar(p,que,id);if(!q)return null;
  if(que==="pide"){Object.assign(p,nuevoTren(),{fase:F.tableros,pasa:TR_.primera});return{t:"pide",j};}
  if(que==="tablero"){
    p.tab[id]=true;const n=Object.keys(p.tab).length;
    if(trenListos(TR_.tableros,p.tab)){p.fase=F.barrida;p.pasa=TR_.barrida;p.ya.clear();}
    return{t:"tablero",j,n};
  }
  if(que==="parlante"){
    p.par[id]=true;const n=Object.keys(p.par).length,lvl=Math.max(...players.map(k=>k.prog.lvl));
    if(redMundo||!enRed){if(!redMundo)emitNoise(q.x,q.z,TR_.ruido,"world");else NOISES.push({x:q.x,z:q.z,r:TR_.ruido,life:1.1,type:"world"});
      for(let i=0;i<TR_.vienen;i++){const g=simRR(0,6.28),o=spawnZombieAt(TR_.quienes[(n+i)%TR_.quienes.length],q.x+Math.cos(g)*15,q.z+Math.sin(g)*15,{lvl});if(o){o.prov=o.alert=10;o.lastX=q.x;o.lastZ=q.z;}}}
    if(trenListos(TR_.parlantes,p.par))p.fase=F.boca;
    return{t:"parlante",j,n};
  }
  p.como=id;p.solo=0;const [x,z]=PES_T.horapunta.boca,C=PES_T.horapunta;
  let e=enemies.find(o=>o.jx==="horapunta"&&o.hp>0); // si justo es la hora punta y ya andaba suelta, es ella
  if(!e){e=spawnZombieAt("horapunta",x,z,{lvl:Math.max(5,...players.map(k=>k.prog.lvl)),forzar:true});if(!e)return null;e.g.rotation.y=-Math.PI/2;}
  if(id==="corta"){e.pes.x=[e.pes.x[0],e.pes.x[1]&~1];e.hp=Math.min(e.hp,Math.round(e.max*TR_.corta));}
  e.mision=true;e.pes.vete=false;e.prov=e.alert=12;e.lastX=j.st.x;e.lastZ=j.st.z;
  p.jefa=e;p.fase=F.jefa;return{t:"boca",j,como:id};
}
// a quién se lleva por delante la multitud que pasa: en las pasadas, el foso y el borde; en la barrida, los andenes completos
function trenPega(p,js){
  const toda=p.fase===TREN_FASE.barrida,z=trenZ(p),A=TR_.anden;
  for(const j of js){
    const s=j.st;if(!trenAbajo(j)||s.inmovil||s.hp<=0||p.ya.has(j.id)||Math.abs(s.z-z)>TR_.grosor)continue;
    if(toda?s.y>A+TR_.altoToda||s.x<TR_.lados[0]||s.x>TR_.lados[1]:s.y>A+TR_.alto||s.x<TR_.foso[0]-TR_.borde||s.x>TR_.foso[1]+TR_.borde)continue;
    p.ya.add(j.id);s.invuln=0;hurt(hpMax(j.prog)*(toda?TR_.danoToda:TR_.dano)+armaduraDe(j),j);
    s.vz+=(p.n%2?-1:1)*13;s.vx+=(s.x<(TR_.foso[0]+TR_.foso[1])/2?-1:1)*9;s.vy=Math.max(s.vy,7);s.onGround=false;
  }
}
// un paso; devuelve lo que pasó: aviso, pasa, sale, vence, vuelve, lista
function trenPaso(p,dt,js){
  const F=TREN_FASE,ev=[];
  if(p.fase===F.tableros||p.fase===F.barrida){
    const antes=p.pasa;p.pasa-=dt;
    if(antes>TR_.aviso&&p.pasa<=TR_.aviso)ev.push({t:"aviso"});
    if(antes>0&&p.pasa<=0){p.ya.clear();ev.push({t:"pasa",toda:p.fase===F.barrida});}
    if(p.pasa<=0){
      trenPega(p,js);
      if(-p.pasa>trenDura()){p.n++;p.pasa=TR_.cada;if(p.fase===F.barrida){p.fase=F.parlantes;ev.push({t:"sale"});}}
    }
  }else if(p.fase===F.jefa){
    const e=p.jefa,[x,z]=PES_T.horapunta.boca;
    if(!e||!enemies.includes(e)){
      if(e&&e.hp<=0){p.fase=F.espera;p.espera=TR_.espera;ev.push({t:"vence",como:p.como});}
      else{p.fase=F.boca;ev.push({t:"vuelve"});}
      p.jefa=null;
    }else{
      p.solo=js.some(j=>!trenAbajo(j)&&Math.hypot(j.st.x-x,j.st.z-z)<PES_T.horapunta.cerca)?0:p.solo+dt;
      if(p.solo>TR_.abandona)removeEnemy(e);
    }
  }else if(p.fase===F.espera&&(p.espera-=dt)<=0){Object.assign(p,nuevoTren());ev.push({t:"lista"});}
  return ev;
}

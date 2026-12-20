/* Metrorunners · js/juego/intro.js — reglas de «El filtro», la intro de una partida nueva:
     espera   la sala está abierta y quien la creó todavía no aprieta Jugar: todos en el suelo
     cine     un desconocido los reanima y les da su filtro, con las Pesadillas cerrando el cerco
     huida    a correr hasta la escotilla de PM-01. Una los persigue y se queda siempre a unos metros; el desconocido no viene
     hecha    todos adentro, o se la saltaron: la ciudad despierta y su familia se queda viviendo en el refugio
   Mientras dura nadie pierde vida y no sale nada más a la calle. Corre igual jugando solo y en el servidor (red-misiones.js); lo que se ve, en
   intro-vista.js; números, en CONFIG.intro. Solo se guarda p.familia. Script clásico: el orden de carga de index.html importa. */
"use strict";
const INT_=CONFIG.intro,INT_F={no:0,espera:1,cine:2,huida:3,hecha:4},INT_HP=1e6; // INT_HP: a estas no se las mata, se les escapa
// g: lo guardado
const nuevaIntro=g=>({fase:0,fue:false,t:0,familia:!!(g&&typeof g==="object"&&g.familia),votos:new Map(),malos:[],tras:null,huella:new Map()});
const introActiva=p=>!!p&&p.fase>0&&p.fase<INT_F.hecha;
function introAbre(p){if(!TUNEL.on)return;p.fase=INT_F.espera;p.fue=true;p.t=0;} // TUNEL.on: es el mapa real
// dónde despierta el número n: uno al lado del otro
function introLugar(n){const C=INT_.despierta,l=(n%2?1:-1)*Math.ceil(n/2)*C.paso;return{x:C.x+Math.cos(C.giro)*l,y:C.y,z:C.z-Math.sin(C.giro)*l,giro:C.giro};}
const introFoto=p=>({fase:p.fase,t:p.fase===INT_F.cine?Math.floor(p.t):0,familia:p.familia,votos:p.votos.size});
// "parte": quien creó la sala apretó Jugar · "salta": "escena" o "todo". Se salta cuando lo piden todos
function introUsar(p,j,que,dato,js){
  if(que==="parte"){if(p.fase===INT_F.espera&&j===js[0]){p.fase=INT_F.cine;p.t=0;}}
  else if(que==="salta"&&p.fase===INT_F.cine&&(dato==="escena"||dato==="todo"))p.votos.set(j.id,dato);
}
function introLimpia(p){for(const e of p.malos)if(enemies.includes(e))removeEnemy(e);p.malos=[];p.huella.clear();p.tras=null;}
function introTermina(p){introLimpia(p);p.votos.clear();p.fase=INT_F.hecha;p.familia=true;p.t=0;}
// las que cierran el cerco. La última es la que después sale a perseguir
function introCerco(p){
  const C=INT_.despierta,Q=INT_.cerco.quienes;p.r=INT_.cerco.de;
  Q.forEach((k,i)=>{for(let n=0;n<10;n++){
    const a=(i+0.5+n*0.06)/Q.length*6.283,r=p.r+(i%3)*3-n*1.5,e=spawnZombieAt(k,C.x+Math.cos(a)*r,C.z+Math.sin(a)*r,{lvl:1});
    if(!e)continue;
    Object.assign(e,{intro:"cerco",ang:a,lejos:(i%3)*1.2,hp:INT_HP,max:INT_HP});p.malos.push(e);break;
  }});
}
const introFuera=js=>js.filter(j=>!trenAbajo(j));
const introFalta=s=>{const L=INT_.ruta,f=L[L.length-1];return Math.hypot(f[0]-s.x,f[1]-s.z);};
// un paso. Devuelve "todo" si se la saltaron entera: hay que llevarlos al refugio
function introPaso(p,dt,js){
  if(p.fase===INT_F.espera)return"";
  p.t+=dt;
  for(const e of p.malos)e.hp=e.max;
  if(p.fase===INT_F.cine){
    if(!p.malos.length)introCerco(p);
    p.r=lerp(INT_.cerco.de,INT_.cerco.a,clamp(p.t/INT_.cine,0,1));
    for(const k of p.votos.keys())if(!js.some(j=>j.id===k))p.votos.delete(k);
    const pide=p.votos.size>0&&p.votos.size>=js.length;
    if(pide&&[...p.votos.values()].every(v=>v==="todo")){introTermina(p);return"todo";}
    if(pide||p.t>=INT_.cine){p.fase=INT_F.huida;p.t=0;p.votos.clear();const e=p.malos[p.malos.length-1];if(e){e.intro="tras";e.i=0;}}
    return"";
  }
  p.r=Math.max(INT_.cerco.fin,INT_.cerco.a-p.t*0.2);
  // por dónde pasó cada uno: la que persigue corre sobre esas huellas, así salta y baja por donde ellos
  const F=introFuera(js);
  for(const j of F){const s=j.st,H=p.huella.get(j.id)||p.huella.set(j.id,[]).get(j.id),u=H[H.length-1];if(!u||Math.hypot(s.x-u[0],s.y-u[1],s.z-u[2])>0.8)H.push([s.x,s.y,s.z]);}
  p.tras=F.reduce((a,j)=>!a||introFalta(j.st)>introFalta(a.st)?j:a,null); // va por el último
  if(!F.length||p.t>INT_.tope)introTermina(p);
  return"";
}
/* ---- lo que hacen las Pesadillas de la intro (las llama pensarEnemigos en vez de su cabeza de siempre) ---- */
function introPiensa(e,dt){
  const p=MISR.intro;e.pes.t+=dt;e.prov=e.alert=5;let v=0;
  if(p&&e.intro==="tras"&&p.tras)v=introSigue(e,p,dt);
  else if(p){const C=INT_.despierta,r=p.r+e.lejos;v=pesCamina(e,C.x+Math.cos(e.ang)*r,C.z+Math.sin(e.ang)*r,INT_.cerco.vel,dt,Math.atan2(C.z-e.z,C.x-e.x))||0;}
  e.g.position.set(e.x,e.y+(e.air||0),e.z);zAnimate(e,dt,v);if(!SIN_DIBUJO)dibujarEnemigo(e);
}
// sobre las huellas de p.tras: más rápida mientras más lejos, quieta a INT_.tras.cerca m, y retrocede si se le van encima
function introSigue(e,p,dt){
  const T=INT_.tras,j=p.tras,s=j.st,H=p.huella.get(j.id);if(!H||!H.length)return 0;
  if(e.de!==j.id){e.de=j.id;e.i=H.reduce((m,q,i)=>Math.hypot(q[0]-e.x,q[2]-e.z)<Math.hypot(H[m][0]-e.x,H[m][2]-e.z)?i:m,0);}
  const d=Math.hypot(s.x-e.x,s.z-e.z),atras=d<T.cerca*0.8,largo=(H.length-1-e.i)*0.8+Math.hypot(H[e.i][0]-e.x,H[e.i][2]-e.z);
  const v=atras?5:clamp((Math.max(d,largo*0.8)-T.cerca)*1.1,0,T.max);let q=v*dt;
  while(q>0){
    const i=atras?Math.max(0,e.i-1):e.i,c=H[i],dx=c[0]-e.x,dz=c[2]-e.z,n=Math.hypot(dx,dz);
    if(n>q){e.x+=dx/n*q;e.z+=dz/n*q;e.alto=lerp(e.alto??c[1],c[1],q/n);break;}
    e.x=c[0];e.z=c[2];e.alto=c[1];q-=n;e.i=atras?i:i+1;
    if(atras&&!i||e.i>=H.length){e.i=Math.min(e.i,H.length-1);break;}
  }
  e.y=groundYAt(e.x,e.z,e.alto??e.y);e.air=Math.max(0,(e.alto??e.y)-e.y);if(e.air<0.25)e.air=0;
  e.vx=e.vz=0;ariEncara(e,Math.atan2(s.z-e.z,s.x-e.x),9,dt);
  return v;
}

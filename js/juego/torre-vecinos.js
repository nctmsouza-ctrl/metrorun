/* Metrorunners · js/juego/torre-vecinos.js — quiénes viven en los pisos de la torre médica (?prueba=real). Cada piso tiene los suyos y mientras más arriba, más
   duros: buscar las baterías ya no es un paseo. Salen cuando alguien anda por el piso vecino, así al llegar ya están; los que caen no vuelven por CONFIG.avanzadas.torre.vuelven s.
   Con la torre ganada no sale nadie. Corre igual solo y en el servidor. Script clásico: va después de pesadillas-ataques.js y avanzadas.js. */
"use strict";
// [piso, criatura, e, n, 1 si sale solo de noche] en ejes reales (e = este, n = norte). El piso 1 queda en calma, para respirar al subir
const PT_VECINOS=[[2,"dearriba",-59.8,-57],[2,"atrasado",-62,-25],[3,"atrasado",-62,-40],[3,"dearriba",-52,-58],[4,"sirena",-54,-38],[4,"jauria",-61,-58],[5,"apretados",-59.8,-43],[5,"dearriba",-62,-24],[6,"polillas",-61,-30],[6,"polillas",-52,-60],[5,"atrasado",-50,-44,1],[6,"dearriba",-60,-52,1],[6,"apretados",-53,-37,1]];
CONFIG.avanzadas.torre.vuelven=600;
const TVE={solo:{}},tveEstado=()=>redMundo?(redMundo.vecinos||(redMundo.vecinos={})):TVE.solo;
// piso (1 a 6) de quien está dentro de la torre; 0 si no está
const tvePiso=s=>s.y>9&&ptSuelo(s.x,s.z,s.y)!==null?avzPiso(s.y):0;
function torreVecinosPaso(dt){
  if(!MAIPU_REAL_ON)return;const S=tveEstado();if((S.t=(S.t||0)-dt)>0)return;S.t=0.5;S.reloj=(S.reloj||0)+0.5;
  const P=[];for(const j of players){const p=j.st.pm||jugadorFuera(j)&&j.st.hp>0?0:tvePiso(j.st);if(p)P.push(p);}
  const V=S.v||(S.v=PT_VECINOS.map(()=>({e:null,cae:-1e9}))),ganada=inSafe(CONFIG.avanzadas.torre.tablero.x,CONFIG.avanzadas.torre.tablero.z);
  PT_VECINOS.forEach(([k,tipo,e,n,nocturno],i)=>{const v=V[i],cerca=P.some(p=>Math.abs(p-k)<=1);
    if(v.e){if(v.e.hp<=0){v.cae=S.reloj;v.e=null;}else if(!enemies.includes(v.e))v.e=null;else{v.lejos=cerca?0:(v.lejos||0)+0.5;if(v.lejos>30){removeEnemy(v.e);v.e=null;}}return;}
    if(!cerca||ganada||nocturno&&NOC.k<0.5||S.reloj-v.cae<CONFIG.avanzadas.torre.vuelven)return;
    const q=spawnZombieAt(tipo,e+25,12-n,{lvl:Math.max(1,Math.min(k,Math.max(...players.map(j=>j.prog.lvl))+1)),y:ptY(k)});if(!q)return;
    q.leash=60;v.e=q;v.lejos=0;q.vecino=k;for(const o of enemies)if(o.owner===q)o.leash=60;});
}
JEFX.dearriba.noche=torreVecinosPaso; // una vez por paso

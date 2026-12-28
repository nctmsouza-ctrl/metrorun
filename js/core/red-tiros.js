/* Metrorunners · js/core/red-tiros.js — en la partida en red, lado del servidor: qué tiros valen y qué golpes salen de ellos.
     munición  cada PC avisa cuánta lleva cuando cambia sin haber disparado (m.n). El servidor descuenta un tiro a la vez, lleva el cargador y la cadencia, y sin balas
               no hay tiro. La mochila vive en el PC de cada uno, así que lo que recoge lo sigue diciendo él: aquí solo se limita cuánta puede aparecer y a qué ritmo
     golpes    cada golpe trae el punto donde pegó y el arma. Vale si hubo un tiro aceptado de esa arma, si el enemigo pasó por ahí hace poco (se lo ve atrasado)
               y si entre quien disparó y ese punto no hay muro. Los de una habilidad no traen tiro: van con su propio tope, alcance y cantidad
   El reloj de cada jugador (T) cuenta sus comandos, que son 60 por segundo: así un corte de red que junta mensajes no parece una ráfaga.
   En un duelo no corre: ahí el tiro completo lo repite red-duelo.js. Script clásico: el orden de carga de index.html importa. */
"use strict";
const TIR={
  gracia:0.7,          // s que un tiro espera a su golpe, además de lo que demora en llegar un proyectil
  recarga:0.75,        // parte del tiempo de recarga que se exige: los mensajes llegan de a varios comandos
  historia:26,         // pasos de enemigos (de 1/20 s) en que se busca dónde lo vio quien disparó
  cerca:1.2, cercaJefe:3, // m de holgura entre el punto del golpe y el cuerpo
  hab:{cupo:14,porSegundo:5},
  minuto:60            // s en que puede aparecer munición por todo lo que cabe, además de lo que ya cabe de una vez
};
const TIR_HAB={cantante:{h:HAB.cantante.tactica,r:HAB.cantante.tactica.radio+3},atleta:{h:HAB.atleta.tactica,r:6}};
// de qué se descuenta: la munición o, en los lanzables, ellos mismos. tope: cuánta puede haber entre la mochila y los cargadores
const tiroMun=id=>ARMAS[id].mun||(ARMAS[id].lanza?id:"");
const TIR_TOPE={};
for(const id in ARMAS){const a=ARMAS[id],k=tiroMun(id);if(k)TIR_TOPE[k]=a.lanza?a.lleva:(TIR_TOPE[k]||CONFIG.municion[k].limite)+Math.ceil(a.cap*1.5)+1;} // 1,5: cargador ampliado
const tirosNuevo=()=>({T:null,real:0,hay:{},cubo:{},debe:{},arma:{},salvas:[],cola:[],sitios:[],lanza:{},hab:TIR.hab.cupo});
const tirosDe=j=>j.tir||(j.tir=tirosNuevo());

/* ================= Lo que llega de un PC ================= */
// n: comandos nuevos que trajo el mensaje
function tirosReloj(j,n,real=performance.now()/1000){
  const q=tirosDe(j);
  q.T=q.T===null?real:clamp(q.T+n/60,Math.max(q.T,real-1.5),Math.max(q.T,real+0.3));
  const dt=Math.min(TIR.minuto,q.real?real-q.real:0);q.real=real;
  q.hab=Math.min(TIR.hab.cupo,q.hab+TIR.hab.porSegundo*dt);
  for(const k in q.cubo){q.cubo[k]=Math.min(TIR_TOPE[k]*1.3,q.cubo[k]+TIR_TOPE[k]/TIR.minuto*dt);if(q.debe[k]>0)tirosSuma(q,k,q.debe[k]);}
}
function tirosSuma(q,k,n){const da=Math.min(n,Math.floor(q.cubo[k]));q.cubo[k]-=da;q.hay[k]+=da;q.debe[k]=n-da;}
const municionValida=n=>!!n&&typeof n==="object"&&!Array.isArray(n)&&Object.keys(n).length<=32&&Object.entries(n).every(([k,v])=>Object.hasOwn(TIR_TOPE,k)&&Number.isInteger(v)&&v>=0&&v<=TIR_TOPE[k]);
// n: {munición: cuánta le queda, contando sus cargadores}. L: los tiros del mismo mensaje, que ya vienen descontados
function municionAvisa(j,n,L){
  const q=tirosDe(j);
  for(const k in n){
    const v=n[k]+L.filter(s=>tiroMun(s[0])===k).length;
    if(q.hay[k]===undefined){q.hay[k]=0;q.cubo[k]=TIR_TOPE[k]*1.3;}
    if(v<=q.hay[k]){q.cubo[k]=Math.min(TIR_TOPE[k]*1.3,q.cubo[k]+q.hay[k]-v);q.hay[k]=v;q.debe[k]=0;}
    else tirosSuma(q,k,v-q.hay[k]);
  }
}
// tiro s de j: ¿tenía con qué? Si vale, queda esperando sus golpes
function tiroVale(w,j,s,paso){
  if(w.duelo)return true;
  const q=tirosDe(j),id=s[0],a=armaCon(id,j.arm),T=q.T??0,lleno=a.mun?a.cap+(a.mas1?1:0):0,k=tiroMun(id),punto=a.mun&&a.modo!=="solo"&&j.st.puT>0; // punto: el ingeniero le dejó el arma a punto, el cargador se llena solo
  if(id===DARDO&&!afinDe(j,a))return false; // el dardo curativo es solo de la Médica
  const A=q.arma[id]||(q.arma[id]={t:T-60,c:0,n:lleno}),paso1=a.cad*Math.min(1,a.cadAfin||1)*0.9,va=T-A.t;
  const c=Math.min(Math.max(2,0.3/paso1),A.c+va/paso1);
  let n=A.n;
  if(a.mun){ // lo que alcanzó a recargar desde el último tiro
    const r=a.recarga*TIR.recarga/(w.zonas.some(z=>z.tipo==="cancion"&&Math.hypot(z.x-j.st.x,z.z-j.st.z)<z.c.radio+4)?HABZ.cancion.recargaArma:1)/(a.modo==="solo"&&j.st.puT>0?HAB.ingeniero.comodidad.solo:1);
    if(a.modo==="uno")n=Math.min(lleno,n+va/r*2);else if(va>=r-0.05)n=lleno; // de a uno: la Ingeniera mete dos por vez
    if(punto)n=lleno;
    if(n<1)return false;
  }
  if(c<1||k&&!(q.hay[k]>=1))return false;
  j.st.camT=0; // atacar corta el camuflaje
  A.t=T;A.c=c-1;A.n=punto?n:n-1;if(k)q.hay[k]--;
  if(a.zona)q.lanza[id]=Math.min(4,(q.lanza[id]||0)+1);
  const vuela=a.vel?a.alcance/(a.vel*(0.45+0.55*clamp(s[4],0,1)))*1.6:0;
  q.salvas.push({id,a,ack:j.recibido,paso,fin:paso+Math.ceil((vuela+TIR.gracia)*60),de:null,ya:new Set(),max:a.vel?1:12,tope:tiroTope(j,a.dano*(a.perdigones||(a.ranura==="cuerpo"?Math.max(1,CONFIG.pelea.carga.dano[1]/1.6):1))*(a.duerme?1:CONFIG.combate.cabeza))});
  if(q.salvas.length>60)q.salvas.shift();
  return true;
}
const tiroTope=(j,n)=>n*CONFIG.combate.pinturaDano*(1+CJ_.danoPorNivel*(j.prog.lvl-1))*1.6; // 1,6: margen para la mejora del taller
// dónde cayó un lanzable: uno por cada uno que tiró
function tiroZona(j,z){const q=tirosDe(j);if(!(q.lanza[z[0]]>0))return false;q.lanza[z[0]]--;return true;}
function golpesLlegan(j,L,paso){const q=tirosDe(j);for(const g of L)if(q.cola.length<256)q.cola.push({g,ack:j.recibido,paso});}

/* ================= En cada paso, después de mover a los jugadores ================= */
// alto: del que salió el tiro. [x, y del arma, z, y del cuerpo a cuerpo]
function redPasoTiros(w,js,paso,recuerda){
  if(w.duelo)return;
  if(recuerda)for(const e of w.enemigos){const H=e.hist||(e.hist=[]);H.push(e.x,e.y+(e.air||0),e.z);if(H.length>TIR.historia*3)H.splice(0,3);}
  for(const j of js){
    const q=tirosDe(j),s=j.st;
    q.sitios.push([s.x,s.y+alturaTiro(s),s.z,s.y+1.1]);if(q.sitios.length>8)q.sitios.shift();
    const llego=v=>j.ack>=v.ack||paso-v.paso>30; // ya se aplicó el comando que venía con él
    for(const v of q.salvas)if(!v.de&&llego(v))v.de=[7,5,2,0].map(i=>q.sitios[Math.min(i,q.sitios.length-1)]);
    while(q.cola.length&&llego(q.cola[0])){const g=q.cola.shift().g;if(golpeVale(w,j,g)){const a=ARMAS[g[10]];j.golpes.push([...g.slice(0,7),!!a&&a.ranura!=="cuerpo"&&!a.duerme,!!a&&a.ranura==="cuerpo"]);}}
    if(q.salvas.length&&paso>q.salvas[0].fin)q.salvas=q.salvas.filter(v=>paso<=v.fin);
  }
}
// ¿estuvo el enemigo en ese punto hace poco?
function golpeToca(e,x,y,z){
  const r=(e.caja?Math.max(e.caja[0],e.caja[1]):Math.max(e.r,e.blanco||0))+(e.isBoss||e.grande?TIR.cercaJefe:TIR.cerca),h=Math.max(e.h,e.caja?e.caja[3]:0)+TIR.cerca,H=e.hist||[];
  const en=(X,Y,Z)=>Math.hypot(X-x,Z-z)<r&&y>Y-TIR.cerca&&y<Y+h;
  if(en(e.x,e.y+(e.air||0),e.z))return true;
  for(let i=0;i<H.length;i+=3)if(en(H[i],H[i+1],H[i+2]))return true;
  return false;
}
// de o al punto sin muro de por medio. sube: m que se levanta a medio camino lo que vuela con caída
function tiroLibre(ox,oy,oz,x,y,z,sube){
  if(!tapado(ox,oy,oz,x,y,z))return true;
  if(!(sube>0.05))return false;
  const mx=(ox+x)/2,my=(oy+y)/2+sube,mz=(oz+z)/2;return !tapado(ox,oy,oz,mx,my,mz)&&!tapado(mx,my,mz,x,y,z);
}
function golpeVale(w,j,g){
  const [id,,,,,,,x,y,z,arma]=g,q=j.tir,e=w.enemigos.find(e=>e.id===id);
  if(!e||e.hp<=0||!golpeToca(e,x,y,z))return false;
  if(!arma){
    const C=TIR_HAB[j.vocacion],s=j.st;if(!C||q.hab<1||Math.hypot(x-s.x,z-s.z)>C.r+(e.r||0)||tapado(s.x,s.y+1,s.z,x,y,z))return false;
    q.hab--;g[1]=Math.min(g[1],tiroTope(j,C.h.dano));return true;
  }
  for(let i=q.salvas.length-1;i>=0;i--){ // del más nuevo al más viejo: el primero que pudo llegar
    const v=q.salvas[i],a=v.a;if(v.id!==arma||!v.de||v.ya.size>=v.max||v.ya.has(id))continue;
    const golpe=a.ranura==="cuerpo",ok=v.de.some(o=>{
      const d=Math.hypot(x-o[0],z-o[2]);if(d>a.alcance*(a.vel?1.6:1)+(golpe?(e.r||0)+1.5:2))return false;
      const t=a.vel?d/a.vel:0;return tiroLibre(o[0],golpe?o[3]:o[1],o[2],x,y,z,(a.caida||0)*t*t/8);
    });
    if(ok){v.ya.add(id);g[1]=Math.min(g[1],v.tope);if(golpe){g[4]=Math.min(g[4],a.empuje*1.5);g[5]=Math.min(g[5],Math.max(a.aturde||0.12,CONFIG.combate.derribo||0));}return true;} // el empuje, el de su arma
  }
  return false;
}

/* ================= Navegador ================= */
let _tirPor=null; // munición -> armas que la llevan en el cargador
// lo que cambió de mi munición sin contar mis tiros, que el servidor ya descuenta; null si nada
function municionAdjunta(){
  const b=enMano();if(!b||red.duelo)return null;
  if(!_tirPor){_tirPor={};for(const k in TIR_TOPE)_tirPor[k]=Object.keys(ARMAS).filter(id=>ARMAS[id].mun===k);}
  const M=ZR.mun||(ZR.mun={}),n={};let hay=false;
  for(const k in TIR_TOPE){
    let v=b.quantity(k);for(const id of _tirPor[k])v+=b.cargador(id);
    v=Math.min(v,TIR_TOPE[k]);if((M[k]||0)!==v){n[k]=M[k]=v;hay=true;}
  }
  return hay?n:null;
}
function municionTiro(id){const k=tiroMun(id);if(k&&ZR.mun)ZR.mun[k]=Math.max(0,(ZR.mun[k]||0)-1);}

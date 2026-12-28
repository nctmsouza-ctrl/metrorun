/* Metrorunners · js/juego/vecinos.js — la vida de la gente de PM-01 (reglas). Dos capas:
     vida         cada persona tiene necesidades que crecen solas; los lugares ofrecen calmarlas y ella elige (vecElige). Nadie la maneja: es lo que se ve al entrar
     condiciones  comida, agua y aire de todos. Lo que falta hace daño de a poco, en etapas que se ven, y al final mata. Lo que hacen los jugadores lo cambia (vecTrae, y los hechos de vecPaso)
   A.vec = {dia, comida, agua, aire, fan, ult: día de la última muerte, abrio: día en que Norma abrió la última caja del alijo, g: {id: {d: [hambre, sed, aire], n: {necesidades}, en: lugar, k: casilla (CONFIG.vecinos.sitios), sale: día en que termina, pena, muere: {dia, causa}}}}
   Corre igual jugando solo y en el servidor. Su azar es aparte (Math.random): con simRnd movería también la suerte de los enemigos. Script clásico: va después de zonas-uso.js. */
"use strict";
const VEC_=CONFIG.vecinos,VEC_NEC=Object.keys(VEC_.sube),VEC_CAUSA=["hambre","sed","aire"];
function vecNuevo(){
  const g={};for(const id in VEC_.gente)g[id]={d:[0,0,VEC_.gente[id].enfermo||0],n:Object.fromEntries(VEC_NEC.map((k,i)=>[k,0.2+0.1*((i+id.length)%4)])),en:"",k:0,sale:0,min:0,pena:0,muere:null};
  return{mm:1,dia:0,...VEC_.empieza,fan:1,ult:-9,g};
}
const vecVivos=v=>Object.keys(v.g).filter(id=>!v.g[id].muere);
const vecDano=p=>Math.max(...p.d);
const vecEtapa=p=>p.muere?4:VEC_.etapas.filter(e=>vecDano(p)>=e).length; // 0 bien · 1 decaído · 2 enfermo · 3 grave · 4 murió
const vecCausa=p=>VEC_CAUSA[p.d.indexOf(vecDano(p))];

/* ---- los que ya no están ---- */
const vecMuertos=v=>Object.keys(v.g).filter(id=>v.g[id].muere).sort((a,b)=>v.g[a].muere.dia-v.g[b].muere.dia);
const vecVela=(v,id)=>!!v.g[id].muere&&v.dia-v.g[id].muere.dia<VEC_.vela; // sigue en su cama, tapado, y lo acompañan
const vecDueloNino=v=>vecMuertos(v).some(id=>VEC_.gente[id].edad==="nino"&&v.dia-v.g[id].muere.dia<VEC_.duelo);
const vecSillas=v=>vecMuertos(v).slice(0,VEC_.sillas).map((id,n)=>VEC_.sitios.mesa.length-1-n); // la silla de cada uno: nadie más se sienta ahí
// los puestos libres junto a la cama de un muerto; primero, junto a quien quería
function vecJunto(v,id){
  const de=VEC_.gente[id].de,L=vecMuertos(v).filter(o=>vecVela(v,o)).sort((a,b)=>de.includes(b)-de.includes(a));
  return L.flatMap(o=>[0,1].map(n=>VEC_.gente[o].cama*2+n)).filter(k=>!vecVivos(v).some(o=>o!==id&&v.g[o].en==="velar"&&v.g[o].k===k));
}

/* ---- vida: qué hace ahora ---- */
const vecAbierto=(q,h)=>!q.hora||h>=q.hora[0]&&h<q.hora[1];
const vecNoche=h=>h>=22||h<6.5;
function vecElige(v,id,h,luz){
  const p=v.g[id],Q=VEC_.gente[id],e=vecEtapa(p),L=[],sin=vecDueloNino(v),sillas=vecSillas(v).length;
  if(e>=3)return"cama";
  if(p.pena>0&&e<2&&vecJunto(v,id).length&&!(vecNoche(h)&&p.n.sueno>0.6))L.push(["velar",Q.de.some(o=>vecVela(v,o))?VEC_.acompana[1]:VEC_.acompana[0]]);
  for(const k in VEC_.lugares){
    if(k==="velar"||k==="luche"&&sin)continue; // si murió un niño, nadie juega
    const q=VEC_.lugares[k];if(!vecAbierto(q,h)||q.quien&&!q.quien.includes(Q.edad)||k==="manivela"&&luz||(k==="mesa"||k==="cocina")&&v.comida<=0)continue;
    if(e<2&&(k==="cama"&&!vecNoche(h)&&p.n.sueno<0.7||k==="mesa"&&p.n.hambre<0.35))continue; // ni siesta sin sueño ni mesa sin hambre
    if(e>=2&&!["cama","mesa","cartas","rincon"].includes(k))continue; // enfermo: descansa, come y conversa
    if(e>=1&&k==="luche")continue; // con hambre o sin aire, los niños no juegan
    const ahi=vecVivos(v).filter(o=>o!==id&&v.g[o].en===k);if(ahi.length>=q.cupo-(k==="mesa"?sillas:0))continue;
    let s=0;for(const n in q.da)s+=(p.n[n]**2+(n==="sueno"&&vecNoche(h)?0.15:0))*q.da[n]*(n==="hambre"?2.2:n==="sueno"?(vecNoche(h)?16:0.35):1);
    if(k==="manivela"&&!v.g[Object.keys(v.g).find(o=>v.g[o].en===k)]?.en)s+=0.55; // si nadie la gira, alguien va
    if(e>=1&&(k==="rincon"||k==="cama"))s=(s+0.12*e)*1.5; // decaído, se sienta o se acuesta más
    s*=(Q.gusta[k]||1)*(1+0.35*ahi.filter(o=>Q.de.includes(o)).length)*(p.pena>0&&k==="luche"?0.2:1);
    L.push([k,s]);
  }
  L.sort((a,b)=>b[1]-a[1]);const T=L.slice(0,VEC_.elige).filter(q=>q[1]>L[0][1]*0.45),t=T.reduce((a,q)=>a+q[1]**2,0);
  let x=Math.random()*t;for(const [k,s] of T)if((x-=s*s)<=0)return k;
  return T[0]?T[0][0]:"rincon";
}
// en qué casilla se pone: la cama es la suya; en lo demás, una libre al azar
function vecSitio(v,id,en){
  if(en==="cama")return VEC_.gente[id].cama;
  if(en==="velar")return vecJunto(v,id)[0]??0;
  const fuera=en==="mesa"?vecSillas(v):[],L=VEC_.sitios[en].map((q,k)=>k).filter(k=>!fuera.includes(k)&&!vecVivos(v).some(o=>o!==id&&v.g[o].en===en&&v.g[o].k===k));
  return L.length?L[Math.floor(Math.random()*L.length)]:0;
}
// devuelve true si alguien cambió de lugar
function vecVive(v,dias,h,luz){
  const hs=dias*24;let cambia=false;
  for(const id of vecVivos(v)){
    const p=v.g[id],q=VEC_.lugares[p.en];
    for(const n of VEC_NEC)p.n[n]=clamp(p.n[n]+hs*((n==="sueno"&&p.en==="cama"?0:VEC_.sube[n])-(q?.da[n]||0)),0,1);
    p.pena=Math.max(0,p.pena-dias);
    const lleno=q&&p.en==="cama"&&!vecNoche(h)&&p.n.sueno<0.2&&vecEtapa(p)<2||q&&Object.keys(q.da).every(n=>p.n[n]<0.04)&&!(p.en==="cama"&&vecNoche(h)); // no se queda haciendo algo que ya no le hace falta
    if(!q||v.dia>=p.sale||lleno&&v.dia>=p.min||p.en==="manivela"&&luz){
      const de=p.en;p.en=vecElige(v,id,h,luz);if(p.en!==de){p.k=vecSitio(v,id,p.en);cambia=true;}const [a,b]=VEC_.lugares[p.en].dura;p.sale=v.dia+(a+(b-a)*Math.random())/24;p.min=v.dia+a*0.7/24; // aunque ya no lo necesite, no se para apenas se sentó
    }
  }
  return cambia;
}
// lo que ya consiguieron los jugadores, según el alijo A y si la torre le dio corriente a la base
const vecHechos=(A,luz)=>({medica:!!A.gente?.includes("medica"),agua:!!A.agua,luz:!!luz});
// lo que corre en el juego, por medio segundo: Norma abre lo que haya en el alijo A y pasa el tiempo para todos. Devuelve lo que hay que avisar: {t:"vecino", que: "grave"|"muere", id, causa}
function vecDia(v,dt,h,A,luz){
  if((v.junta=(v.junta||0)+dt)<0.5&&v.foto)return[];const t=v.junta;v.junta=0;
  if(v.comida<VEC_.abre&&A.stock.conservas>0&&alijoGasta(A,{conservas:1})){vecTrae(v,"conservas");v.abrio=_vecR(v.dia);}
  const ev=vecPaso(v,t,h,vecHechos(A,luz));
  const c=vecCambio(v);if(c!==v.visto||!v.foto){v.visto=c;v.foto=JSON.stringify(vecFoto(v));}
  return ev.filter(e=>e.t==="muere"||e.e===3&&e.antes<3).map(e=>({t:"vecino",que:e.t==="muere"?"muere":"grave",id:e.id,causa:e.causa}));
}
const vecCorrea=(v,A)=>v.fan<VEC_.gastada&&Object.entries(VEC_.correa).every(([id,q])=>(A.stock[id]||0)>=q);
function vecArregla(v,A){if(!vecCorrea(v,A)||!alijoGasta(A,VEC_.correa))return false;vecTrae(v,"correa");v.foto=null;return true;}
// lo que se nota desde afuera, a saltos: solo cuando esto cambia, o alguien se mueve, se manda de nuevo
const vecCambio=v=>[Math.ceil(v.comida/2),Math.ceil(v.agua/4),Math.round(v.aire*8),Math.round(v.fan*8),v.abrio,...Object.values(v.g).map(vecEtapa)].join();
// lo que viaja y se guarda. En el servidor, v.foto es ese texto
const vecFoto=v=>({mm:1,dia:_vecR(v.dia),comida:_vecR(v.comida),agua:_vecR(v.agua),aire:_vecR(v.aire),fan:_vecR(v.fan),ult:_vecR(v.ult),abrio:v.abrio,g:Object.fromEntries(Object.keys(v.g).map(id=>{const p=v.g[id];
  return[id,p.muere?{muere:p.muere}:{en:p.en,k:p.k,sale:_vecR(p.sale),n:Object.fromEntries(VEC_NEC.map(n=>[n,_vecR(p.n[n])])),d:p.d.map(_vecR),...(p.pena>0&&{pena:_vecR(p.pena)}),...(p.sano&&{sano:true})}];}))});
const _vecR=x=>Math.round(x*100)/100;

/* ---- condiciones ---- */
// parte de lo que cada uno necesita que alcanza a recibir; primero los niños y los enfermos: así reparte Norma. Sin ella se pierde un quinto
function vecReparte(v,hay,dias){
  const V=vecVivos(v).sort((a,b)=>(VEC_.gente[b].edad==="nino")-(VEC_.gente[a].edad==="nino")||vecDano(v.g[b])-vecDano(v.g[a])),r={},pide=dias*(v.g.norma?.muere?1.25:1);
  for(const id of V){const n=Math.min(hay,pide);r[id]=pide?n/pide:1;hay-=n;}
  return[r,Math.max(0,hay)];
}
// un paso. h: la hora · hechos: {medica, agua, luz}, lo que ya consiguieron los jugadores. Devuelve lo que pasó: {t:"etapa"|"muere", id, e, causa}
function vecPaso(v,dt,h,hechos){
  const dias=dt/(CONFIG.cielo.diaMinutos*60),ev=[],F=VEC_.ventilador;v.dia+=dias;
  if(vecVive(v,dias,h,hechos.luz)&&v.foto)v.foto=null; // alguien se movió: hay que mandarlo
  v.agua=Math.min(VEC_.agua,v.agua+dias*(hechos.agua?30:VEC_.goteo));
  let come,bebe;[come,v.comida]=vecReparte(v,v.comida,dias);[bebe,v.agua]=vecReparte(v,v.agua,dias);
  v.fan=Math.max(0,v.fan-dias*F.gasta);
  const gira=hechos.luz||vecVivos(v).some(id=>v.g[id].en==="manivela"); // el aire sube si alguien gira y baja si nadie lo hace; una correa gastada rinde menos
  v.aire=clamp(v.aire+dias*(gira?(0.2+v.fan)*(1-F.gira)*4:-F.gira*3),0,hechos.luz?Math.max(0.7,v.fan):Math.min(1,0.25+v.fan));
  for(const id of vecVivos(v)){
    const p=v.g[id],Q=VEC_.gente[id],antes=vecEtapa(p),falta=[1-come[id],1-bebe[id],clamp((0.6-v.aire)/0.6,0,1)],K=[VEC_.mal.hambre,VEC_.mal.sed,VEC_.mal.aire];
    for(let i=0;i<3;i++){
      const solo=i===2&&Q.enfermo&&!hechos.medica&&!p.sano;
      p.d[i]=clamp(p.d[i]+dias*(falta[i]>0.05?falta[i]*K[i]*Q.fragil[i]:solo?VEC_.sola:-VEC_.sana*(hechos.medica?VEC_.medica:1)),0,1);
    }
    if(Q.enfermo&&hechos.medica&&p.d[2]<0.1)p.sano=true;
    if(vecDano(p)>=1){
      if(!VEC_.mueren||v.dia-v.ult<VEC_.entre){for(let i=0;i<3;i++)p.d[i]=Math.min(p.d[i],0.995);continue;}
      p.muere={dia:v.dia,causa:vecCausa(p)};p.en="";p.k=0;v.ult=v.dia;
      for(const o of vecVivos(v))v.g[o].pena=Math.max(v.g[o].pena,VEC_.duelo*(VEC_.gente[o].de.includes(id)?2:1));
      ev.push({t:"muere",id,causa:p.muere.causa});
    }else{const e=vecEtapa(p);if(e>=3&&p.en!=="cama")p.sale=v.dia;if(e!==antes)ev.push({t:"etapa",id,e,antes,causa:vecCausa(p)});}
  }
  return ev;
}
// lo que traen los jugadores
function vecTrae(v,que,n=1){
  if(que==="conservas")v.comida+=VEC_.caja*n;
  else if(que==="correa")v.fan=Math.min(1,v.fan+VEC_.ventilador.arregla*n);
}
// lo guardado, completo aunque falte algo o venga roto; una partida de antes parte con todos vivos, y una guardada cuando todavía no morían (sin mm), a lo más enfermos
function vecGuardado(g){
  const v=vecNuevo(),num=(x,a,b,d)=>Number.isFinite(x)?clamp(x,a,b):d;if(!g||typeof g!=="object")return v;
  v.dia=num(g.dia,0,1e5,0);v.comida=num(g.comida,0,1e4,v.comida);v.agua=num(g.agua,0,VEC_.agua,v.agua);v.aire=num(g.aire,0,1,1);v.fan=num(g.fan,0,1,1);v.ult=num(g.ult,-9,1e5,-9);if(Number.isFinite(g.abrio))v.abrio=g.abrio;
  for(const id in v.g){
    const p=v.g[id],o=g.g?.[id];if(!o)continue;
    p.d=p.d.map((x,i)=>num(o.d?.[i],0,1,x));if(!g.mm)p.d=p.d.map(x=>Math.min(x,VEC_.etapas[1]));for(const n of VEC_NEC)p.n[n]=num(o.n?.[n],0,1,p.n[n]);
    p.pena=num(o.pena,0,99,0);p.sale=num(o.sale,0,1e5,0);p.min=num(o.min,0,1e5,0);if(o.sano)p.sano=true;if(Object.hasOwn(VEC_.lugares,o.en||"")){p.en=o.en;p.k=Number.isInteger(o.k)?clamp(o.k,0,VEC_.sitios[o.en].length-1):0;}
    if(o.muere)p.muere={dia:num(o.muere.dia,0,1e5,0),causa:VEC_CAUSA.includes(o.muere.causa)?o.muere.causa:"aire"},p.en="";
  }
  return v;
}

/* Metrorunners · js/juego/charlas.js — qué dice cada persona de PM-01 y cuándo (los textos, en config-charlas*.js). Tres reglas:
     tema     lo primero de cada salida es un pedazo nuevo de su historia, en orden: [clave, si, frases, respuestas]
     suelto   después, algo que calce con el momento. Lo ya dicho no vuelve mientras quede otra cosa que decir; cuando se acaba, vuelve lo más antiguo
     entre    si pasas cerca de dos que están juntos, conversan entre ellos
   Lo dicho va con el personaje (prog.cha, estado.js). Aquí no se dibuja nada: eso es charlas-vista.js. Solo navegador. Script clásico: va después de vecinos-vista.js. */
"use strict";
const CHA_=CONFIG.charlas,CHA={d:null,n:null,llego:-1e9,oido:{}}; // d: la conversación abierta (charlas-vista.js) · n: salidas que llevaba al mirar · llego: cuándo volvió (s) · oido: cuándo oyó cada conversación entre ellos
const chaMia=()=>prog.cha||(prog.cha=chaLimpia());
const chaClave=(q,t)=>q+":"+vozClaveN(t).toString(36);
const chaAhora=()=>performance.now()/1000;
// lo que está pasando, para las condiciones. id: la persona que habla, o "" si es entre varios
function chaPasa(id){
  const v=VECV.v,h=CICLO.ahora(),en=id?v.g[id].en:"",S=prog.sal,rec=chaAhora()-CHA.llego<CHA_.reciente,A=ciclo.alijo;
  return{
    medica:oficioEsta("medica"),luz:pmLuz(),agua:!!A.agua,filtro:FIL.p.fase>=FIL_F.hecha,turno:CON.p.fase>=CON_FASE.refugio,
    manana:h>=6&&h<12,tarde:h>=12&&h<20,noche:h>=21||h<6,
    cartas:en==="cartas",cocina:en==="cocina",costura:en==="costura",mesa:en==="mesa",luche:en==="luche",tablero:en==="tablero",manivela:en==="manivela",
    ninos:!!v&&vecVivos(v).some(o=>o!==id&&v.g[o].en==="luche"),
    herido:st.hp<hpMax()*0.5,vuelve:rec&&S.r>0,cayo:rec&&S.r<1,grupo:enRed&&red.jugadores.length>1,
    trajo:!!RCA.mesa,poca:RCM.hambre, // comen lo que trajiste · queda para menos de dos días (recibe-comida.js)
    hambre:v.comida<VEC_.abre,nada:v.comida<=0,abrio:v.abrio!=null&&v.dia-v.abrio<0.35,sed:v.agua<VEF_.seca&&!A.agua,aire:v.aire<0.5,correa:v.fan<VEC_.gastada*0.75,
    murio:Object.values(v.g).some(p=>p.muere),enfermo:!!id&&vecEtapa(v.g[id])>0,sano:!!v.g.moises.sano&&!v.g.moises.muere
  };
}
function chaVale(si,P){
  return si.split("&").every(q=>{
    if(!q)return true;const no=q[0]==="!",k=no?q.slice(1):q,[a,b]=k.split(":");
    return no!==(a==="marca"?chaMia().m.includes(b):a==="murio"&&b?!!VECV.v.g[b].muere:a==="enfermo"&&b?!VECV.v.g[b].muere&&vecEtapa(VECV.v.g[b])>0:!!P[a]);
  });
}
// quien murió no se nombra como si estuviera: ¿habla t de alguien que ya no está? id: quién lo dice. Lo escrito para después de una muerte lleva "murio" en su condición
const CHA_NOM=Object.fromEntries(Object.keys(CHA_.gente).map(id=>[id,{eladio:"Eladio",norma:"Norma",sonia:"Sonia",moises:"Moisés",isidora:"Isidora",amaro:"Amaro",renata:"Renata",julieta:"Julieta",herminia:"Herminia",cristian:"Cristián"}[id]]));
function chaVivo(si,L,id){
  if(si.includes("murio"))return true;const M=Object.keys(VECV.v.g).filter(o=>VECV.v.g[o].muere);
  return !M.some(o=>{const r=new RegExp("(^|[^\\p{L}])("+CHA_NOM[o]+(CHA_.llama[id]?.[o]?"|"+CHA_.llama[id][o]:"")+")(?!\\p{L})","u");return L.some(t=>r.test(t));});
}
const chaTexto=t=>t.replace(/\{[oa]\}/g,chaEl()?"o":"a"); // o/a según el cuerpo de quien juega
const chaEl=()=>(prog.sexo||CONFIG.figura[prog.voc]?.hace||SOBREV.get(prog.voc)?.sexo)==="m";
// de L, lo que nunca ha dicho; si ya dijo todo, lo más antiguo. clave(q): con qué nombre se recuerda · peso(q): cuánto sale
function chaElige(L,clave,peso){
  const s=chaMia().s,N=L.filter(q=>!s.includes(clave(q)));
  if(!N.length)return L.reduce((a,q)=>!a||s.indexOf(clave(q))<s.indexOf(clave(a))?q:a,null);
  let x=Math.random()*N.reduce((a,q)=>a+peso(q),0);for(const q of N)if((x-=peso(q))<=0)return q;
  return N[N.length-1];
}
function chaAnota(k){const c=chaMia(),i=c.s.indexOf(k);if(i>=0)c.s.splice(i,1);c.s.push(k);}
// qué toca al hablarle: {tema} o {frases}
function chaToca(id){
  const G=CHA_.gente[id],P=chaPasa(id),c=chaMia(),t=c.t[id],dichos=k=>c.s.includes(id+"."+k);
  const pena=G.temas.find(q=>q[1].startsWith("murio:")&&!dichos(q[0])&&chaVale(q[1],P));if(pena)return{tema:pena,frases:pena[2],op:pena[3]}; // lo de quien se le murió no espera a la otra salida
  if(!t||t[1]!==prog.sal.n||!prog.sal.n&&!t[0]){
    const H=G.temas.filter(q=>!q[1].startsWith("murio:")&&chaVivo(q[1],[...q[2],...(q[3]||[]).flat()],id)),T=H.find(q=>!dichos(q[0])&&chaVale(q[1],P));
    // el siguiente espera a que haya pasado lo suyo: no se salta un pedazo de la historia
    if(T&&(!H.slice(0,H.indexOf(T)).some(q=>!dichos(q[0])&&!q[1].includes("marca"))))return{tema:T,frases:T[2],op:T[3]};
  }
  const L=G.suelto.filter(q=>chaVale(q[0],P)&&chaVivo(q[0],[q[1]],id)),q=chaElige(L,q=>chaClave(id,q[1]),q=>q[0]?CHA_.peso:1);
  return q&&{frases:[q[1]],op:[],k:chaClave(id,q[1])};
}
function chaTemaDicho(id,clave,marca){const c=chaMia(),t=c.t[id]||[0,0];chaAnota(id+"."+clave);c.t[id]=[t[0]+1,prog.sal.n];if(marca&&!c.m.includes(marca))c.m.push(marca);saveProg();}
const chaClaveEntre=e=>chaClave("",e[2][0][1]+e[2].length);
// qué pueden conversar los que están ahí. gente: los que se ven y no duermen, {id, x, z, en}
function chaEntre(gente){
  const P=chaPasa(""),por=Object.fromEntries(gente.map(o=>[o.id,o]));
  const L=CHA_.entre.filter(e=>{const Q=[...new Set(e[2].map(l=>l[0]))],a=por[Q[0]];return Q.every(q=>por[q]&&(!e[1]||por[q].en===e[1])&&Math.hypot(por[q].x-a.x,por[q].z-a.z)<CHA_.junto)&&chaVale(e[0],P)&&e[2].every(l=>chaVivo(e[0],[l[1]],l[0]));});
  const s=chaMia().s,H=L.filter(e=>/(^|&)(trajo|poca)(&|$)/.test(e[0])&&!s.includes(chaClaveEntre(e))),Q=H.length?H:L; // la comida que trajiste, o la que falta, va antes que lo de siempre
  const e=Q.length?chaElige(Q,chaClaveEntre,e=>e[0]||e[1]?CHA_.peso:1):null,t=e&&CHA.oido[chaClaveEntre(e)];
  return t&&chaAhora()-t<CHA_.repite?null:e; // ya las oyó todas hace poco: mejor callados
}

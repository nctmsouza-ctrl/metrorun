// árboles: cada forma sale completa, sin puntos rotos ni bajo tierra, más liviana de lejos y siempre igual; cada especie que piden los lugares existe;
// y el azar del mapa que gasta tree() no cambió (si cambia, se corre todo lo que se pone después, y hay choques distintos en el servidor y en el juego)
const fs=require("fs"),L=f=>fs.readFileSync(__dirname+"/../js/mundo/"+f+".js","utf8"),fallas=[];
const base=`const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),aRand=s=>{let a=s|0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};};`;
const F=L("follaje"),uv=F.slice(F.indexOf("const FOL_C="),F.indexOf("const FOL={"));
const {ARB_CAT}=new Function(base+uv+L("arbol-formas")+";return {ARB_CAT};")();
const TOPE=[8500,2200,500]; // triángulos por árbol: de cerca, a media distancia y de lejos
let max=[0,0,0];
for(const e in ARB_CAT){const c=ARB_CAT[e];for(const h of c.H){const G=c.f(h,900+h*31|0),T=G.map(g=>g.i.length/3);
  T.forEach((t,i)=>{max[i]=Math.max(max[i],t);if(t>TOPE[i]||t<40)fallas.push(`${e} ${h} m, detalle ${i}: ${t} triángulos`);});if(!(T[0]>T[1]&&T[1]>T[2]))fallas.push(`${e} ${h} m no se aliviana de lejos: ${T}`);
  G.forEach((g,i)=>{if([...g.p,...g.n,...g.u,...g.c,...g.f].some(v=>!Number.isFinite(v))||g.i.some(k=>k>=g.k)||g.p.length!==g.k*3||g.u.length!==g.k*2||g.f.length!==g.k*3)fallas.push(`${e} ${h} m, detalle ${i}: malla rota`);
    let a=1e9,b=-1e9;for(let k=1;k<g.p.length;k+=3){a=Math.min(a,g.p[k]);b=Math.max(b,g.p[k]);}if(a<-0.8||b<h*0.85||b>h*1.35+3)fallas.push(`${e} ${h} m, detalle ${i}: va de ${a.toFixed(1)} a ${b.toFixed(1)} m`);});
  if(JSON.stringify(c.f(h,900+h*31|0)[2].p)!==JSON.stringify(G[2].p))fallas.push(e+" no sale igual dos veces");}}
// especies pedidas por el mapa
const pedidas=new Set();for(const f of fs.readdirSync(__dirname+"/../js/mundo"))for(const l of fs.readFileSync(__dirname+"/../js/mundo/"+f,"utf8").matchAll(/arbolPone\(([^;]*);/g))for(const q of l[1].matchAll(/"(\w+)"/g))pedidas.add(q[1]);
for(const e of pedidas)if(!ARB_CAT[e])fallas.push("especie sin forma: "+e);if(pedidas.size<8)fallas.push("solo se piden "+[...pedidas]);
// azar que gasta tree(): cuántas veces, por semilla, medido antes de cambiar el dibujo (2026-12-27)
const M=L("maipu"),tr=M.slice(M.indexOf("function tree("),M.indexOf("function segDist"));
const gasto=(tipo,s)=>{let n=0;new Function("rng","addBox","topq","hx","arbolPone","x","tipo","const rn=(a,b)=>a+(b-a)*rng();"+tr+";tree(3,4,tipo,0);")((r=>()=>(n++,r()))(new Function(base+"return aRand("+s+");")()),()=>{},()=>{},()=>"",()=>{},0,tipo);return n;};
const cuenta=["lush","dead"].map(t=>[1,2,3,4,5,6].map(s=>gasto(t,s)).join(" ")).join(" | "),SABIDA="105 109 109 109 109 105 | 38 40 35 43 46 46";
if(cuenta!==SABIDA)fallas.push("tree() gasta otro azar: "+cuenta);
console.log(JSON.stringify({especies:Object.keys(ARB_CAT).length,triangulos:max,fallas}));process.exit(fallas.length?1:0);

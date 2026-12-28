/* Metrorunners · tools/voces/guion.js — todo lo que se graba con voz: quién lo dice, el texto que sale en pantalla y lo que se le pide a la voz.
   Lee las frases del propio juego (config y las listas de cada archivo), así que si una cambia, su grabación queda pendiente y `node tools/voces/guion.js` lo dice.
   Uso: node tools/voces/guion.js [--json]   → cuenta de letras y créditos por persona; con --json, la lista entera. */
"use strict";
const fs=require("fs"),path=require("path"),vm=require("vm"),R=path.join(__dirname,"..","..");
const lee=f=>fs.readFileSync(path.join(R,f),"utf8");
const C=vm.createContext({window:{},console});
for(const f of ["js/config.js","js/config-zonas.js"])vm.runInContext(lee(f),C,{filename:f});
const CONFIG=vm.runInContext("CONFIG",C);
// una constante de un archivo del juego, desde "const X=" hasta el cierre
function saca(f,n,cierra){
  const s=lee(f),a=s.indexOf("const "+n+"=")+7+n.length;let b=a,p=0,q="";
  for(;b<s.length;b++){const c=s[b];if(q){if(c==="\\")b++;else if(c===q)q="";continue;}if(c==='"'||c==="'"||c==="`"){q=c;continue;}if(c==="/"&&s[b+1]==="/"){b=s.indexOf("\n",b);continue;}if("[{(".includes(c))p++;if("]})".includes(c)&&--p===0){b++;break;}}
  return vm.runInContext("("+s.slice(a,b)+")",vm.createContext({CONFIG,...cierra}));
}
const L=[],vistos=new Set(),pon=(id,quien,txt,dice,tono)=>{if(!txt||txt==="..."||vistos.has(quien+txt))return;vistos.add(quien+txt);L.push({id,quien,txt,dice:dice||txt,...(tono?{tono}:{})});};
const TEC={ShiftLeft:"SHIFT",Space:"ESPACIO",KeyC:"C",KeyE:"E"},r="ruben",c="catalina",n="nacho",Q=CONFIG.rescates.quienes,O=CONFIG.oficios;

/* Rubén */
const SINT={corre:"Ese dron es mío: por ahí te veo. Corre, y no aflojí. Sigue la luz hasta mi puerta.",salta:"Cuando golpee el suelo viene una onda. ¡Sáltala! Y no te demorí: ese filtro da justo para llegar.",
  desliza:"Si la escuchái gritar, viene un rayo alto. Tírate al suelo y pasa por debajo. ¡No te quedí parado!",ruben:"Ese es el portón y se corre solo. Baja la escalera y golpea la compuerta."};
for(const [,ev,f] of saca("js/juego/intro-vista.js","INT_RADIO",{teclaVe:k=>TEC[k]}))pon("r_huida_"+ev,r,f(),SINT[ev],"urge");
["¡Para el otro lado! ¡Date la vuelta!","Por ahí no. ¡A tu izquierda!","Por ahí no. ¡A tu derecha!","¿Por qué parái? Los tení encima. ¡Muévete!"].forEach((t,i)=>pon("r_corrige_"+i,r,t,"","urge"));
{const V=saca("js/juego/intro-dron.js","INT_VE");for(const k in V)pon("r_ve_"+k,r,V[k],"","urge");}
// la cinemática: Rubén por la radio y los cinco runners (sin nombre es Elisa)
{const n={},N=saca("js/juego/intro-cuadrilla.js","INT_RUNNER"),V=Object.keys(N).map(k=>N[k][0]);for(const [,x] of saca("js/juego/intro-cine.js","INT_CINE",{introNom:i=>V[i][0]+V[i].slice(1).toLowerCase()})){const f=typeof x==="function"?x():x;if(!f)continue;
  const m=/^([A-ZÁÉÍÓÚÑ]+): «(.+)»$/.exec(f),q=(m?m[1]:"ELISA").toLowerCase().normalize("NFD").replace(/[^a-z]/g,""),i=n[q]=(n[q]??-1)+1;pon((q===r?"r":q)+"_cine_"+i,q,m?m[2]:f,"",q===r?"":"urge");}
  for(const [,q,i] of saca("js/juego/intro-cine.js","INT_GRITOS")){const k=q.toLowerCase();pon(k.normalize("NFD").replace(/[^a-z]/g,"")+"_grito_"+i,k.normalize("NFD").replace(/[^a-z]/g,""),k+" grito"+i,"","urge");}}
["Llegaste. ... No tení que contarme nada. Los escuché por la radio y los vi por el dron.","Elisa te puso su filtro. Y Manuel, Marín, Ariel y Giuliano aguantaron para que alcanzarai a correr.","Cierren la compuerta.",
  "Eran los últimos que me quedaban. Ahora estái tú, y Catalina, que anda afuera.","Eran los últimos que me quedaban. Ahora están ustedes, y Catalina, que anda afuera.","Yo te dije que era una vuelta corta... Después hablamos de eso. Ahora hay que traerla.","Yo les dije que era una vuelta corta... Después hablamos de eso. Ahora hay que traerla."].forEach((t,i)=>pon("r_llega_"+i,r,t));
const G=saca("js/juego/ruben-radio.js","RUBEN_GUION"); // sin grabar: oficio_afuera, que ahora manda al vestidor (la grabación vieja decía «habla conmigo»)
for(const k of ["oficio_aqui","oficio_listo","tablero","notas","asigna_catalina","asigna_torre","entra_torre","piso6","torre_lista","voto_luz","luz_vuelve","luz_vuelta","asigna_conductor",
  ...["ariete","sudario","tendido"].flatMap(j=>[1,2,3].map(i=>"jefe_"+j+i))])pon("r_"+k,r,G[k].txt,"",G[k].urge?"urge":"");
Q.medica.pistas.forEach(p=>pon("r_pista_"+p.id,r,p.ruben));Q.medica.otra.flat().forEach((t,i)=>pon("r_otra_"+i,r,t));pon("r_yavista",r,Q.medica.yaVista[0]);pon("r_nacho",r,Q.mecanico.pide);
saca("js/juego/conductor-boca-vista.js","BTV_VERDAD").forEach((t,i)=>pon("r_ver_"+i,r,t));
const AS=CONFIG.avanzadas;for(const k of ["baja","abre","tranca"])pon("r_asc_"+k,r,AS.ascensor[k],"","urge");pon("r_despierta",r,AS.despierta.dice);
pon("r_infeccion",r,"Esa herida se infectó. Un antídoto la frena; curarla, solo en la enfermería.");
const D=saca("js/juego/ruben-atento.js","RUBEN_DICE");for(const k of ["aire","reto","noche"])D[k].forEach((t,i)=>pon("r_"+k+"_"+i,r,t));
for(const q of saca("js/juego/ruben-atento.js","RUBEN_LUGARES"))if(["teatro","citypoint","mallChico","mallGrande","plaza"].includes(q.id))q.txt.forEach((t,i)=>pon("r_"+q.id+"_"+i,r,t));

/* Catalina y Nacho: el rescate, la base y sus misiones */
const A=Q.medica.adios;
Q.medica.pistas.forEach(p=>pon("c_pista_"+p.id,c,p.dice,"","carta"));
pon("c_ve",c,Q.medica.ve);pon("c_va",c,Q.medica.va);pon("c_cuenta",c,Q.medica.cuenta);pon("c_tabla",c,Q.medica.tabla,"","urge");pon("c_adios",c,A.dice);
{const H=Q.medica.hernan;pon("h_grito","hernan",H.grito,"","urge");pon("c_alza",c,H.alza);H.suelo.forEach((t,i)=>pon("c_suelo_"+i,c,t));pon("c_aguja_0",c,H.aguja[0]);pon("c_aguja_1",c,H.aguja[1],"","urge");pon("c_muere",c,H.muere);pon("c_cama",c,H.cama_dice);H.dichos.forEach((t,i)=>pon("h_dichos_"+i,"hernan",t));
  for(const k of ["carga","deja"])for(const [n,t] of [["",A[k].dice],["_casa",A[k].casa],["_elisa",A[k].elisa]])pon("c_"+k+n,c,t);
  pon("c_tarde_casa",c,A.tarde.casa);pon("c_tarde_elisa",c,A.tarde.elisa);}
pon("n_ve",n,Q.mecanico.ve,"","urge");pon("n_va",n,Q.mecanico.va);Q.mecanico.olas.forEach((o,i)=>pon("n_ola_"+i,n,o.dice,"","urge"));
for(const [o,k,p] of [["medica",c,"c"],["mecanico",n,"n"]]){
  const q=O[o];for(const e of ["saluda","conLuz","herido","infectado","sinAire","gastada","agua"])pon(p+"_"+e,k,q[e]);
  for(const e of ["sinLuz","dichos","pasa"])(q[e]||[]).forEach((t,i)=>pon(p+"_"+e+"_"+i,k,t));
}
const Z=[];(function busca(o){if(!o||typeof o!=="object")return;if(o.de&&o.pide&&o.pasos)Z.push(o);for(const k in o)busca(o[k]);})(CONFIG.zonas);
const cuantas={};for(const M of Z){const k={medica:c,mecanico:n}[M.de];if(!k)continue;const i=cuantas[k]=(cuantas[k]||0)+1,p=k[0]+"_mision"+i;pon(p+"_pide",k,M.pide);M.pasos.forEach((s,j)=>{pon(p+"_paso"+j,k,s.dice);pon(p+"_listo"+j,k,s.listo);});pon(p+"_fin",k,M.fin);}
module.exports={L};
if(require.main===module){
  if(process.argv.includes("--json"))console.log(JSON.stringify(L,null,1));
  else{const S={};for(const q of L){const s=S[q.quien]=S[q.quien]||{frases:0,letras:0};s.frases++;s.letras+=q.dice.length;}
    for(const k in S)console.log(k,S[k].frases,"frases ·",S[k].letras,"letras ·",Math.ceil(S[k].letras/2),"créditos");}
}

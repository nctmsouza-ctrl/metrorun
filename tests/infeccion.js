// Infección por mordida y enfermería de PM-01, con las reglas del servidor en la escena chica (sin navegador).
// Uso: node tests/infeccion.js   (parte de npm run test:rapido). Lo que se ve en pantalla: node tests/red-infeccion.js
require('./puertos').escenaChica();
const { evaluar } = require('../sim/cargar-mundo').cargarMundo();
let fallas = 0;
const prueba = (n, ok, d) => { if (!ok) fallas++; console.log(`${ok ? '✔' : '✗'} infeccion.${n} ${JSON.stringify(d)}`); };
evaluar(`redServidor();var w,js,sala=(n=1)=>{w=redMundoNuevo();js=Array.from({length:n},(_,i)=>Object.assign(crearJugador(i+1),{usos:[],golpes:[],zonas:[],vistos:new Map(),vocacion:"medica",ruido:0,ciclo:[0,0,0,0],caida:null,caidas:0}));
    for(const j of js)Object.assign(j.st,{x:0,y:0,z:0,pm:false});return js;},
  pasa=(s,dt=0.05)=>{for(let i=0;i<Math.round(s/dt);i++)redPasoCiclo(w,js,dt);},
  usa=(j,que,dato)=>{j.usos.push(["enfermeria",que,dato]);redPasoCiclo(w,js,0.05);return w.mis.ev.splice(0).map(e=>e[1]);},
  abajo=j=>Object.assign(j.st,{x:ENF_.x,y:ENF_.y,z:ENF_.z,pm:true});`);

// (a) solo infecta un golpe que entró, con su probabilidad, y nunca en un duelo ni fuera del servidor
const A = evaluar(`(()=>{const P={...INF_.prob},r={},pega=(inv,duelo)=>{const [j]=sala();w.duelo=duelo;j.st.invuln=inv;redEnMundo(w,js,()=>muerde(3,j,"golpe"));return !!j.inf;};
  INF_.prob.golpe=1;r.entra=pega(0,false);r.esquivado=pega(1,false);r.duelo=pega(0,true);INF_.prob.golpe=0;r.cero=pega(0,false);Object.assign(INF_.prob,P);
  let n=0;for(let i=0;i<3000;i++){const [j]=i?js:sala();j.inf=null;redEnMundo(w,js,()=>infecta(j,"mordida"));if(j.inf)n++;}r.mordida=+(n/3000).toFixed(3);
  const [j]=sala();r.sinServidor=infecta(j,"jefe");return r;})()`);
prueba('contagio', A.entra && !A.esquivado && !A.duelo && !A.cero && !A.sinServidor && Math.abs(A.mordida - evaluar('INF_.prob.mordida')) < 0.03, A);

// (b) tres etapas: la 1 no hace daño, la 2 gasta más aire, la 3 quita vida hasta dejarte caído. En el refugio no avanza
const B = evaluar(`(()=>{const [j]=sala(),s=j.st,[e2,e3]=INF_.etapas,aire=()=>aireGasto(s,{zona:1,dist:0,y:0}),r={limpio:aire()};
  j.inf={t:0,fr:0,pulso:0};pasa(1);r.uno=[s.inf,aire()/r.limpio,s.hp===hpMax(j.prog)];
  j.inf.t=e2-0.5;pasa(1);r.dos=[s.inf,+(aire()/r.limpio).toFixed(2),s.hp===hpMax(j.prog)];
  j.inf.t=e3;const v=s.hp;pasa(INF_.cada*3+0.2);r.tres=[s.inf,Math.round(v-s.hp)];
  s.pm=true;const t=j.inf.t,h=s.hp;pasa(30);r.refugio=j.inf.t===t&&s.hp===h;s.pm=false;
  s.hp=1;pasa(INF_.cada+0.2);r.cae=!!j.caida&&j.caida.k==="caido";j.caida={k:"muerto",t:0.1,lev:0};pasa(0.3);r.vuelve=[j.caida===null,s.pm,s.inf,j.inf&&j.inf.t];return r;})()`);
prueba('etapas', B.uno.join() === '1,1,true' && B.dos.join() === `2,${evaluar('INF_.aire')},true` && B.tres.join() === `3,${evaluar('INF_.quita*3')}` && B.refugio && B.cae && B.vuelve.join() === 'true,true,1,0', B);

// (c) el antídoto detiene el avance y no cura; sin infección no hace nada
const C = evaluar(`(()=>{const [j]=sala();usa(j,"antidoto");const sano=j.inf;j.inf={t:100,fr:0,pulso:0};usa(j,"antidoto");pasa(INF_.frena-1);const fr=j.inf.t;pasa(11);return{sano,fr,sigue:Math.round(j.inf.t),ver:infeccionVer(j)};})()`);
prueba('antidoto', C.sano == null && Math.abs(C.fr - 100) < 0.1 && Math.abs(C.sigue - 110) <= 1 && C.ver[0] === 1, C);

// (d) enfermería: mejora pagada con el alijo; nivel 1 cura una parte; 2 fabrica; 3 cura la infección y trae al caído, con espera
const D = evaluar(`(()=>{const [a,b]=sala(2),A=w.alijo,r={parte:A.enf,abre:Object.keys(A.abre={enfermeria:2}).length},mejora=()=>{a.usos.push(["alijo","mejora","enfermeria:"+A.enf]);redPasoCiclo(w,js,0.05);w.mis.ev.length=0;return A.enf;},paga=()=>{for(const [id,n] of Object.entries(ENF_.cuesta[A.enf+1]||{}))A.stock[id]=n;};
  const max=hpMax(a.prog);a.inf={t:200,fr:0,pulso:0};
  a.st.hp=10;usa(a,"atiende");r.lejos=a.st.hp;abajo(a);r.falta=mejora();usa(a,"atiende");r.n1=[a.st.hp/max,!!a.inf];A.stock={scrap:50,circuit:50};r.sinNivel=usa(a,"fabrica").length;
  paga();r.sube=mejora();A.stock={...ENF_.fabrica.cuesta};a.st.hp=10;usa(a,"atiende");r.n2=[a.st.hp/max,!!a.inf];
  r.fabrica=usa(a,"fabrica").map(e=>e.id+e.n).join();r.gasto=Object.keys(A.stock).length;r.sinMaterial=usa(a,"fabrica").length;
  b.caida={k:"caido",t:50,lev:0};b.st.inmovil=true;b.st.hp=0;usa(a,"atiende");r.n2trae=!b.caida;
  paga();mejora();r.tope=mejora();const e=usa(a,"atiende");r.n3=[a.inf===null,a.st.inf,b.caida===null,b.st.pm,b.st.inmovil,+(b.st.hp/max).toFixed(2)];
  b.caida={k:"caido",t:50,lev:0};const f=usa(a,"atiende").find(q=>q.t==="atiende");r.espera=[!!b.caida,f.espera>0];return r;})()`);
prueba('enfermeria', D.parte === 0 && D.lejos === 10 && D.falta === 0 && D.n1.join() === '0.7,true' && D.sinNivel === 0 && D.sube === 1 && D.n2.join() === '1,true' && D.fabrica === 'medkit1,venda2' && D.gasto === 0 && D.sinMaterial === 0 && !D.n2trae && D.tope === 2 && D.n3.join() === 'true,0,true,true,false,0.2' && D.espera.join() === 'true,true', D);

// (e) lo guardado vuelve igual y la basura no entra; la camilla tiene sitio libre para usarla
const E = evaluar(`(()=>{const g=alijoNuevo({stock:{},enf:2}),m=alijoNuevo({stock:{},enf:99}),x=ENF_.x,z=ENF_.z;return{inf:infeccionGuardada([200,50]),malas:[null,[1],["a",2],[-5,0],[NaN,0],{}].map(infeccionGuardada).every(v=>v===null),enf:g.enf,tope:m.enf,
  libre:!PMR.cajas.some(b=>b.x1>x-0.4&&b.x0<x+0.4&&b.z1>z-0.4&&b.z0<z+0.4&&b.y1>ENF_.y+0.5&&b.y0<ENF_.y+1.7),camilla:PMR.cajas.some(b=>b.x1>x&&b.x0<x&&b.z1>z-1.1&&b.z0<z-1.1&&b.y1<ENF_.y+1&&b.y1>ENF_.y+0.5)};})()`);
prueba('guardado', E.inf.t === 200 && E.inf.fr === 50 && E.malas && E.enf === 2 && E.tope === 2 && E.libre && E.camilla, E);
console.log(fallas ? fallas + ' fallaron' : 'infección OK'); process.exit(fallas ? 1 : 0);

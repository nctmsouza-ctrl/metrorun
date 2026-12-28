/* Metrorunners · js/juego/trajes.js — los trajes por nivel (CONFIG.trajes): el mismo personaje, más robusto, con otro color y piezas encima.
   Un traje son dos archivos que se piden solo cuando alguien lo lleva puesto (modelos/trajes/, los hace tools/empaquetar-trajes.js):
   - t_<vocación>_<nivel>: piezas (malla con huesos y texturas propias) y, en extras, cuánto se ensancha el cuerpo y qué cosas cuelgan.
   - c_<vocación>_<nivel>: imagen de color del cuerpo y qué partes de él tapa siempre el traje (_trajeTapado). Malla, relieve y material del cuerpo son los del modelo base: no se repiten.
   Mientras cargan, el personaje sigue con el traje que llevaba; si aún no lleva ninguno, no se dibuja. Lo que cuelga se mueve en trajes-fisica.js.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const TRAJE={onda:{value:new THREE.Vector2()},pedido:{},geo:{},piezas:{},pliega:{value:0}};
// ropa que corresponde a un nivel del traje (trajes-progreso.js): 1 (el inicial) a 4. El cuerpo sin traje (0) ya no se ve en el juego: solo es la base sobre la que se arma
const trajeDeNivel=lvl=>CONFIG.trajes.niveles.filter(n=>lvl>=n).length;
// el que lleva el jugador de este PC: el que eligió, si ya lo ganó; si no ha elegido, el último ganado
// devuelve el código con su color (trajes-color.js)
const trajeMio=()=>{const m=trajeDeNivel(nivelTraje()),n=Number.isInteger(prog.traje)?clamp(prog.traje,1,m):m;return trajeCodigo(n,tonoDe(prog.voc,n),figuraOtro(prog.voc,prog.sexo));};
const trajeClave=(voc,n)=>n?voc+"@"+n:voc;

/* ---- carga a pedido ---- */
function _trajeArchivo(n){ // como <script>: sirve igual abriendo index.html con doble clic
  return TRAJE.pedido[n]||(TRAJE.pedido[n]=(hasModel(n)?Promise.resolve():new Promise((ok,mal)=>{const s=document.createElement("script");
    s.src="modelos/trajes/"+n+".js";s.onload=()=>{s.remove();hasModel(n)?ok():mal(new Error("vacío"));};s.onerror=()=>{s.remove();delete TRAJE.pedido[n];mal(new Error("no se pudo cargar "+n));};document.head.appendChild(s);})).then(()=>glbAdelanta(n)));
}
// en el menú se le ve en el andén y después en la calle: queda listo para los dos
// L: mallas con su material propio, o [malla, material]
const trajeEscenas=()=>started?[escenas.current==="superficie"?scene:escenas.metroScene]:[escenas.metroScene,scene],
  _trajeArma=(L,S,aparte)=>Promise.all(L.map(g=>prepara(Array.isArray(g)?prepMalla(...g):prepMalla(g,matPiel(g)),S,true,aparte?2e9:CONFIG.mundo.programas.genteMs,aparte))), // la gente, antes que las paredes. genteMs: con el tope de siempre se vestía sin terminar, y la puerta dejaba en la imagen su sombra sola
  trajePrepara=(...L)=>Promise.all(trajeEscenas().map(S=>_trajeArma(L,S)));
// la cara nueva tarda en armarse (40 s en su PC la primera vez): mientras, se ve con la de antes (conLOD pregunta espera). Cada escena tiene otras luces y pide su propio programa.
// Sin tope de espera: mostrarla a medio armar detuvo el juego 23 s en su PC
function trajeCara(U,L,voc){
  const pide=new Map(),arma=S=>{if(!pide.has(S)){pide.set(S,false);U.cara=_trajeArma(L,S,true).catch(e=>console.warn("cara "+voc+": "+e.message)).then(()=>pide.set(S,true));}return !pide.get(S);};
  // started: al entrar antes de que el menú termine, la puerta ya deja fuera lo que falta, y el cuerpo salía vestido y sin cabeza
  U.espera=S=>!PRUEBA&&(PREP.mundo===2||started)&&(S===scene||S===escenas.metroScene)&&(arma(S)||puertaFalta(U));
  trajeEscenas().forEach(arma);
}
const trajeListo=(voc,n)=>!n||!!TRAJE.geo[trajeClave(voc,n)]?.userData.ok;
// el cuerpo entero trae su ropa: solo se ensancha igual que con los trajes, y se le ponen cabeza y pelo. Todo junto detenía el juego casi un segundo por persona:
// va paso a paso, dejando pasar cuadros, y mientras (arma) la puerta no lo dibuja a medio hacer
async function cuerpoArma(g,voc){
  const u=g.userData;u.arma=true;
  try{for(const f of [()=>cabezaPone(g,voc),()=>{const M=u.extras.cuerpo,P=_trajeEnsancha(g,M),C=CONFIG.contextura[voc];if(C)u.cuerpo=contexturaPone(g,P,M,C);else{g.setAttribute("position",new THREE.BufferAttribute(P,3));u.cuerpo=M;}},
    caraPone,cabezaCierra,cabezaFosas,cabezaAros,cabezaPanuelo,peloPone,gorroFino,cejasNacen,nacimientoPelos,melenaBorde,patillaPelos,flequilloPelos,nucaPelos,sienesPelos,pestanasNacen,orejasFinas,linternaRedonda,()=>g.computeBoundingSphere(),cabezaParte,()=>matPiel(g)]){await turno_();const r=f(g,voc);if(r?.next)while(!r.next().done)await turno_();}}
  finally{u.arma=false;u.lodG=null; // quien nació mientras tanto dejó guardadas las versiones de lejos y las partes de vidrio a medio hacer
    if(g.groups.length){const c=u.extras.cristal??Infinity,n=g.index.count;g.clearGroups();g.addGroup(0,Math.min(c,n),0);if(c<n)g.addGroup(c,n-c,1);}}
  return g;
}
// pide el traje y avisa cuando está entero, con sus texturas ya abiertas (así el cambio no muestra un personaje a medio pintar)
function trajeCarga(voc,n){
  duermeLlama(voc);const c=trajeClave(voc,n);
  if(cuerpoEntero(voc))return TRAJE.pedido[c]||(TRAJE.pedido[c]=Promise.all([_trajeArchivo("p_"+voc),CONFIG.caras.nueva&&CONFIG.caras.de[voc]&&Promise.all([cabezaPide(voc),cortePide(voc)]).catch(e=>console.warn("cabeza "+voc+": "+e.message))]).then(()=>cuerpoArma(TRAJE.geo[c]=geoPiel(voc),voc)).then(g=>{
    return Promise.all([g.userData.lista,tramaPone(g,undefined,!esGente(voc),voc),MANOS.lista(voc)]).then(q=>{const {cabeza,corte,pelo,lods}=g.userData,U=g.userData,cara=[...cabeza?.partes||[],...[corte&&[corte.g,corteMat(corte.n)],pelo&&[pelo,peloMat()]].filter(Boolean)],cuerpo=[g,q[2]].filter(Boolean);
      if(!cara.length||!lods?.length)return trajePrepara(...cuerpo,...cara);
      return trajePrepara(...cuerpo).then(()=>trajeCara(U,cara,voc));}).then(()=>{g.userData.ok=true;});
  }).catch(e=>{delete TRAJE.pedido[c];console.warn("cuerpo entero "+voc+": "+e.message);throw e;}));
  if(trajeOtro(n))return TRAJE.pedido[c]||(TRAJE.pedido[c]=trajeCarga(voc,trajeNivel(n)).then(()=>figuraArma(voc,trajeNivel(n))).catch(e=>{delete TRAJE.pedido[c];throw e;}));
  return TRAJE.pedido[c]||(TRAJE.pedido[c]=_trajeArchivo("t_"+voc+"_"+n).then(()=>{
    const p=TRAJE.piezas[c]=trajeAlto(_trajeReparte(trajeOnda(glbGeometry("t_"+voc+"_"+n))));return _trajeArchivo(p.userData.extras.color).then(()=>{
      const g=TRAJE.geo[c]=_trajeCuerpo(voc,p),pelos=jugablePelos(g,voc),telas=[tramaPone(g,matPiel(g),true),tramaPone(p,matPiel(p,undefined,undefined,undefined,true))];
      return Promise.all([g.userData.lista,p.userData.lista,...telas]).then(()=>pelos).then(pelo=>trajePrepara(g,p,...(pelo?[[pelo,peloMat()]]:[]))).then(()=>{g.userData.ok=true;});});
  }).catch(e=>{delete TRAJE.pedido[c];console.warn("traje "+c+": "+e.message);throw e;}));
}

/* ---- cuerpo robusto: la misma cuenta que tools/blender/trajes/cuerpo.py (mueve). Coordenadas del juego: y arriba, -z adelante ---- */
function _trajeEnsancha(g,M){
  const H=g.userData.huesos,si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array,P=g.attributes.position.array,o=new Float32Array(P.length),SX=8.2*V,LX=PR.LX;
  const F=H.map(h=>{const d=/^d([LR])/.exec(h),n=d?"wr"+d[1]:h,k=n.slice(0,2);if(M.t[n])return {t:M.t[n]};if(!M.m[k]||!/[LR]$/.test(n))return null;
    const s=n.endsWith("L")?-1:1,br=k==="sh"||k==="el"||k==="wr";return {e:M.m[k],b:s*(br?SX:LX),d:s*(br?M.sh:M.lg),mano:k==="el"||k==="wr",pie:k==="an"||k==="to"};});
  const [y0,yl]=g.userData.extras&&g.userData.extras.puno?[0.742,0.035]:[0.655,0.06],ss=x=>{const t=clamp((x-y0)/yl,0,1);return t*t*(3-2*t);}; // el puño tejido ciñe el guante, que no crece con el traje
  for(let i=0;i<P.length/3;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];let X=0,Y=0,Z=0,T=0;
    for(let k=0;k<4;k++){const w=sw[i*4+k];if(!w)continue;const f=F[si[i*4+k]];T+=w;
      if(!f){X+=x*w;Y+=y*w;Z+=z*w;}else if(f.t){X+=x*f.t[0]*w;Y+=y*w;Z+=z*f.t[1]*w;}
      else{const e=f.mano?1+(f.e-1)*ss(y):f.e;X+=(f.b+(x-f.b)*e+f.d)*w;Y+=y*(f.pie?1+M.pie:1)*w;Z+=z*e*w;}}
    T=T||1;o[i*3]=X/T;o[i*3+1]=Y/T;o[i*3+2]=Z/T;}
  return o;
}
// vértices de las piezas sueltas del modelo base que el traje reemplaza (coordenadas de Blender). B = una caja [lo,hi] o {cajas:[[lo,hi],...],salva:[[lo,hi],...]}:
// se va la pieza suelta que cabe entera en alguna caja y no cabe entera en ninguna de "salva". La misma cuenta está en tools/blender/trajes/cuerpo.py (sobra).
// piezas sueltas de una malla: R(i) da la misma raíz a todos los vértices de una pieza (unidos por triángulos o por estar en el mismo punto)
// Corre unas veinte veces por persona: los puntos iguales se buscan en una tabla de enteros (con textos eran 100 ms por persona)
let _tpTabla=new Int32Array(1<<17),_tpXyz=new Int32Array(0);
function _trajePartes(g){
  const P=g.attributes.position.array,n=P.length/3,r=new Int32Array(n),R=i=>{while(r[i]!==i)i=r[i]=r[r[i]];return i;},I=g.index.array;
  while(_tpTabla.length<n*2)_tpTabla=new Int32Array(_tpTabla.length*2);if(_tpXyz.length<n*3)_tpXyz=new Int32Array(n*3);
  const T=_tpTabla.fill(-1),q=_tpXyz,m=T.length-1;
  for(let i=0,j=0;i<n;i++,j+=3){const x=q[j]=Math.round(P[j]*1e5),y=q[j+1]=Math.round(P[j+1]*1e5),z=q[j+2]=Math.round(P[j+2]*1e5);
    let h=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(z,83492791);h=(h^h>>>15)&m;
    for(;;h=h+1&m){const k=T[h];if(k<0){T[h]=i;r[i]=i;break;}if(q[k*3]===x&&q[k*3+1]===y&&q[k*3+2]===z){r[i]=k;break;}}}
  for(let i=0;i<I.length;i+=3){const a=R(I[i]);r[R(I[i+1])]=a;r[R(I[i+2])]=R(a);}
  return R;
}
function _trajeSobra(g,B){
  if(Array.isArray(B))B={cajas:[B],salva:[]};
  const P=g.attributes.position.array,R=_trajePartes(g),I=g.index.array;
  const usa=new Set(),caja=new Map();for(const v of I)usa.add(v);
  for(const i of usa){const x=P[i*3],y=-P[i*3+2],z=P[i*3+1],k=R(i);let m=caja.get(k);if(!m)caja.set(k,m=[x,y,z,x,y,z]);
    else{if(x<m[0])m[0]=x;if(y<m[1])m[1]=y;if(z<m[2])m[2]=z;if(x>m[3])m[3]=x;if(y>m[4])m[4]=y;if(z>m[5])m[5]=z;}}
  const cabe=(m,[lo,hi])=>m[0]>lo[0]&&m[1]>lo[1]&&m[2]>lo[2]&&m[3]<hi[0]&&m[4]<hi[1]&&m[5]<hi[2],va=new Set();
  for(const [k,m] of caja)if(B.cajas.some(c=>cabe(m,c))&&!(B.salva||[]).some(c=>cabe(m,c)))va.add(k);
  return i=>va.has(R(i));
}
/* hombreras y mantos del traje que pesaban en el pecho: al subir el brazo, el brazo los atravesaba (coordenadas del juego: y arriba, x<0 lado L).
   Las piezas enteras a un lado (y no atrás, donde se abrochan las capas) pasan al hombro; las que cruzan el pecho se reparten con él hacia afuera.
   Las cadenas que cuelgan (capas, cintas…) y lo que va en la mochila no se tocan. Lo del cinto se queda en la cadera: pasado al muslo se despegaba al correr. */
const TRAJE_REPARTE={torso:["chest","spine","neck"],hombro:[0.17,0.25,1.1,0.13],
  faldon:{tela:"abrigo",max:1,z:[0.05,-0.05],y:[0.87,0.77]}}; // el paño delantero de un abrigo, desde justo bajo el cinto, va con el muslo: si no, la pierna lo atravesaba al caminar
function _trajePeso(I,W,i,T,f,tot){ // lleva la fracción f del peso del vértice i al hueso T
  let k0=-1;for(let k=0;k<4;k++){W[i*4+k]*=1-f;if(I[i*4+k]===T)k0=k;}
  if(k0<0){k0=0;for(let k=1;k<4;k++)if(W[i*4+k]<W[i*4+k0])k0=k;I[i*4+k0]=T;W[i*4+k0]=0;}
  W[i*4+k0]+=f*tot;let s=0;for(let k=0;k<4;k++)s+=W[i*4+k];if(s>0){let r=tot;for(let k=0;k<4;k++)if(k!==k0){W[i*4+k]=tot===1?W[i*4+k]/s:Math.round(W[i*4+k]*tot/s);r-=W[i*4+k];}W[i*4+k0]=r;}
}
function _trajeReparte(g){
  const H=g.userData.huesos,P=g.attributes.position.array,I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array,tot=W instanceof Uint8Array?255:W instanceof Uint16Array?65535:1;
  const C=TRAJE_REPARTE,hu=n=>{let i=H.indexOf(n);if(i<0){i=H.length;H.push(n);}return i;},torso=new Set(C.torso.map(n=>H.indexOf(n)).filter(i=>i>=0));
  const domina=i=>{let m=0;for(let k=1;k<4;k++)if(W[i*4+k]>W[i*4+m])m=k;return I[i*4+m];},R=_trajePartes(g),pz=new Map();
  for(const i of new Set(g.index.array)){const k=R(i);let q=pz.get(k);if(!q)pz.set(k,q={v:[],rig:true,cx:0,cy:0,cz:0,x0:9});
    const d=domina(i),x=P[i*3];q.v.push(i);q.cx+=x;q.cy+=P[i*3+1];q.cz+=P[i*3+2];q.x0=Math.min(q.x0,Math.abs(x));q.rig=q.rig&&torso.has(d);}
  const ss=(a,b,t)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u);},[h0,h1,hy,hz]=C.hombro;
  for(const q of pz.values()){if(!q.rig)continue;const n=q.v.length,cx=q.cx/n,cy=q.cy/n,cz=q.cz/n,lado=cx<0?"L":"R";
    if(cy>hy&&q.x0>h0&&Math.abs(cz)<hz){const T=hu("sh"+lado);for(const i of q.v)if(torso.has(domina(i)))_trajePeso(I,W,i,T,1,tot);continue;}   // entera a un lado: va con el hombro
    for(const i of q.v){const x=P[i*3];if(P[i*3+1]>hy&&Math.abs(P[i*3+2])<hz+0.02){const f=ss(h0,h1,Math.abs(x));if(f>0)_trajePeso(I,W,i,hu(x<0?"shL":"shR"),f,tot);}}}
  const F=C.faldon;   // abrigo abierto (grafitera): la mitad de adelante del ruedo sigue al muslo de su lado; la de atrás sigue con el viento
  for(const i of new Set(g.index.array)){const x=P[i*3];if(Math.abs(x)<0.02||!H[domina(i)].startsWith(F.tela))continue;
    const f=F.max*ss(F.z[0],F.z[1],P[i*3+2])*ss(F.y[0],F.y[1],P[i*3+1]);if(f>0)_trajePeso(I,W,i,hu(x<0?"thL":"thR"),f,tot);}
  g.attributes.skinIndex.needsUpdate=g.attributes.skinWeight.needsUpdate=true;return g;
}
// vértices del cuerpo que pesan en alguno de esos huesos: el traje quita los triángulos que los tienen en sus tres puntas
// (extras.sinHueso; p. ej. el faldón del abrigo de la grafitera, hueso "coat", que el traje reemplaza por uno que se mueve con el viento)
function _trajeConHueso(g,nombres){
  const H=g.userData.huesos,ids=new Set(nombres.map(n=>H.indexOf(n)).filter(i=>i>=0)),si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight.array;
  return i=>{for(let k=0;k<4;k++)if(sw[i*4+k]>0&&ids.has(si[i*4+k]))return true;return false;};
}
// lo que el traje tapa siempre (lo mide tools/trajes-tapado.py en 21 posturas): 4 bits por vértice. El más alto: tapado, y el triángulo con sus tres puntas así no se dibuja.
// Los otros tres: cuánto se hunde (por 4 mm) lo que asomaba por una orilla. Así el cuerpo no atraviesa la ropa al moverse. Devuelve i => tapado
function _trajeTapado(b,g,tapa){
  const T=Uint8Array.from(atob(tapa),c=>c.charCodeAt(0)),B=b.attributes.position.array,n=B.length/3,P=g.attributes.position.array,N=b.attributes.normal,f=i=>T[i>>1]>>(i&1)*4&15,S=new Map();
  if(T.length!==n+1>>1)return null; // medido con otro cuerpo base: mejor nada que hundir lo que no es
  const id=i=>B[i*3].toFixed(4)+","+B[i*3+1].toFixed(4)+","+B[i*3+2].toFixed(4);
  for(let i=0;i<n;i++)if(f(i)&7){const k=id(i),q=S.get(k)||[0,0,0,0];q[0]+=N.getX(i);q[1]+=N.getY(i);q[2]+=N.getZ(i);q[3]=Math.max(q[3],(f(i)&7)*0.004);S.set(k,q);}
  if(S.size)for(let i=0;i<n;i++){const q=S.get(id(i));if(!q)continue;const l=q[3]/(Math.hypot(q[0],q[1],q[2])||1);for(let k=0;k<3;k++)P[i*3+k]-=q[k]*l;}
  return i=>f(i)>7;
}
function _trajeCuerpo(voc,pz){
  const b=geoPiel(voc),u=b.userData,x=pz.userData.extras,g=new THREE.BufferGeometry();matPiel(b);
  for(const k in b.attributes)g.setAttribute(k,b.attributes[k]);
  g.setAttribute("position",new THREE.BufferAttribute(_trajeEnsancha(b,x.cuerpo),3));
  const [mime,datos,tapa]=window.MODELOS_GLB[x.color].split(","),tap=tapa&&!TRAJE.crudo?_trajeTapado(b,g,tapa):null;
  const e=Object.assign({},u.extras),caja=x.borra?_trajeSobra(b,x.borra):null,con=x.sinHueso?_trajeConHueso(b,x.sinHueso):null;let lods=u.lods;
  const sobra=caja||con||tap?(p,q,r)=>(caja&&caja(p))||(con&&con(p)&&con(q)&&con(r))||(tap&&tap(p)&&tap(q)&&tap(r)):null;
  const saca=(ix,c)=>{const I=ix.array,o=[];let q=c;for(let i=0;i<I.length;i+=3){if(sobra(I[i],I[i+1],I[i+2])){if(c!=null&&i<c)q-=3;continue;}o.push(I[i],I[i+1],I[i+2]);}return {ix:new THREE.BufferAttribute(new I.constructor(o),1),cristal:q};};
  const tapados=[];if(tap){const I=b.index.array;for(let i=0;i<I.length;i+=3){const p=I[i],q=I[i+1],r=I[i+2];if(tap(p)&&tap(q)&&tap(r)&&!(caja&&caja(p))&&!(con&&con(p)&&con(q)&&con(r)))tapados.push(p,q,r);}} // la primera persona no dibuja la pieza que los tapa (la manga de una túnica): ahí hacen falta
  if(sobra){const q=saca(b.index,e.cristal);g.setIndex(q.ix);if(e.cristal!=null)e.cristal=q.cristal;if(lods)lods=lods.map(l=>saca(l.ix,l.cristal));}else g.setIndex(b.index);
  const bin=atob(datos),bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));
  g.userData={huesos:u.huesos,dedos:u.dedos,extras:e,lods,tapados,cuerpo:x.cuerpo,img:u.img&&u.img.length>2?[{mime,bytes},u.tx[1],u.tx[2]]:u.img,antes:u.lista};
  g.computeBoundingSphere();return g;
}

/* ---- vestir ---- */
// origen de cada hueso en reposo con ese cuerpo: brazos y piernas van algo más afuera
function trajeOri(M,dedos){return h=>{
  const q=dedos&&dedos[h]||PR.ORI[h];if(!q||!M)return q;
  const s=/^(sh|el|wr|th|kn|an|to)([LR])2?$|^d([LR])/.exec(h);if(!s)return q;
  const lado=(s[2]||s[3])==="L"?-1:1,d=s[1]&&"thknanto".includes(s[1])?M.lg:M.sh;return [q[0]+lado*d,q[1],q[2]];};}
// corre los huesos (grupos) del cuerpo K a los de ese traje; M null: los de siempre
function trajeHuesos(K,M){
  const a=8.2*V+(M?M.sh:0),l=PR.LX+(M?M.lg:0);K.lx=l;K.alto=M&&M.alto||1;K.player.scale.setScalar(K.alto);
  for(const [A,P,s] of [[K.armL,K.legL,-1],[K.armR,K.legR,1]]){A.sh0=new THREE.Vector3(s*a,8.5*V,0);A.sh.position.copy(A.sh0);P.th.position.x=s*l;}
}
// malla de las piezas, con los huesos de las cosas que cuelgan
function trajePiezas(K,voc,n){
  const c=trajeClave(voc,n),g=deltoidesViste(K,voc,TRAJE.piezas[c]),u=g.userData,x=u.extras,gr=PR.grupos(K),ori=trajeOri(x.cuerpo),O={},cad=[];
  const o=h=>O[h]||ori(h);
  if(u.huesos.includes("escL")){const e=new THREE.Group();gr.elL.add(e);gr.escL=e;O.escL=ori("elL");K.sueltos.push(e);}
  for(const q of x.cuelgan){let pa=q.p;const G=[];
    q.h.forEach((h,i)=>{const e=new THREE.Group(),a=o(pa);O[h]=q.x[i];e.position.set(q.x[i][0]-a[0],q.x[i][1]-a[1],q.x[i][2]-a[2]);gr[pa].add(e);gr[h]=e;G.push(e);if(!i)K.sueltos.push(e);pa=h;});
    cad.push({q,G,p:gr[q.p],po:o(q.p),f:q.f?gr[q.f]:null,fo:q.f?o(q.f):null});}
  const m=new THREE.SkinnedMesh(g,matPiel(g));
  m.bind(new THREE.Skeleton(u.huesos.map(h=>gr[h]),u.huesos.map(h=>new THREE.Matrix4().makeTranslation(-o(h)[0],-o(h)[1],-o(h)[2]))),new THREE.Matrix4());
  m.frustumCulled=false;m.castShadow=m.receiveShadow=true;K.player.add(conLOD(m));K.piel.push(m);
  K.cuelga=cad.length?trajeCadenas(cad,ori,voc,x.cuerpo):null;
  if(trajeOtro(n)&&CONFIG.figura[voc].pelo==="cola"){const q=figuraCola(),h=new THREE.Mesh(q.g,q.m),a=ori("head");h.position.set(-a[0],-a[1],-a[2]);h.castShadow=true;K.head.add(h);K.sueltos.push(h);}
  if(x.espalda){const E=x.espalda,w=ARMAS3D.malla(E.arma),a=ori(E.h);w.position.set(E.p[0]-a[0],E.p[1]-a[1],E.p[2]-a[2]);w.quaternion.set(...E.q);gr[E.h].add(w);K.sueltos.push(w);K.espalda={id:E.arma,g:w};trajeEspalda(K);}
}
function trajeEspalda(K){if(K.espalda)K.espalda.g.visible=K.arma!==K.espalda.id;} // el arma larga está en la espalda o en la mano, nunca en las dos
// pone el traje (código: 1 a 4, más 10 por el número de su color) al cuerpo K, de inmediato si ya está cargado. Devuelve una promesa para quien quiera esperarlo
function trajePone(K,cod){
  if(SIN_DIBUJO||!K)return Promise.resolve();
  const voc=K.voc,sob=cuerpoEntero(voc);cod|=0;const n=sob?1:clamp(trajeNivel(cod),1,4)+(trajeOtro(cod)&&CONFIG.figura[voc]?TRAJE_OTRO:0),t=!sob&&tonoVale(voc,trajeTono(cod))?trajeTono(cod):0;if(sob&&/[?&]procedural/.test(location.search))return Promise.resolve();const q=K.trajeQ=trajeCodigo(n,t);
  if(trajeListo(voc,n)){_trajeViste(K,q);return Promise.resolve();}
  if(!sob&&!PGLB.geo[voc]||PGLB.falla[voc])return Promise.resolve(); // sin el modelo base (?procedural) no hay traje
  const ve=v=>{for(const o of K.player.children)if(!o.isSprite)o.visible=v;};if(!K.traje)ve(false); // nadie a medias: ni el arma ni las manos flotando mientras llega el cuerpo. El letrero sí, para saber que ahí viene
  return trajeCarga(voc,n).then(()=>{if(K.trajeQ===q&&K.voc===voc)_trajeViste(K,q);},()=>{if(K.trajeQ===q&&K.voc===voc){K.trajeQ=trajeCodigo(K.traje||0,K.tono);ve(true);}}).catch(e=>{console.error("vestir "+voc+": "+e.message);ve(true);}); // si el archivo falta, queda el cuerpo base: mejor que nadie
}
function _trajeViste(K,cod){
  const voc=K.voc,arma=K.arma,t=trajeTono(cod),n=cod-10*t;
  if((K.traje||0)!==n){K.voc=null;vestirCuerpo(K,voc,n);K.tono=null;if(arma)vestirArma(K,arma);}
  if((K.tono??-1)!==t&&!cuerpoEntero(voc))trajePinta(K,t);
  K.trajeQ=cod;K.flipG.visible=true;
}

/* Metrorunners · js/mundo/escenas-calle.js — lo que la gente alcanzó a sacar a la calle y dejó: mudanzas a medias, la fila del agua, quien esperó sentado con sus maletas,
   una barrera de vecinos, el living en la vereda. Muebles de modelos/prop_*.glb repetidos, siempre con el respaldo contra una solera o un muro y dejando paso por delante.
   Chocan igual en el servidor (el azar que decide es R; lo que solo se ve usa RD). Va después de colapsoConstruir y antes de la basura. CONFIG.mundo.escenas. Script clásico. */
"use strict";
const ECALLE={puestas:[],L:new Map()};
// medio largo, alto y medio fondo de lo que choca de cada mueble (del modelo, sin adornos)
const ECA_M={archivador:[.45,1.5,.3],banca:[1,.46,.21],barricada:[.75,1.1,.38],baul:[.42,.52,.27],bidones:[.36,.47,.34],cajon:[.75,.6,.4],camilla:[1.2,.8,.45],carrete:[.52,.6,.52],carretilla:[.36,.7,.9],carro:[.4,.93,.28],
  casillero:[.44,1.9,.25],comoda:[.49,1.2,.25],estante:[1.19,2.4,.29],estufapar:[.3,.55,.15],hielera:[.31,.4,.18],lockers:[1.55,2.2,.35],maletas:[.8,.8,.42],mesa:[1.1,.82,.62],pallets:[.62,.8,.43],sacos:[1,.6,.36],silla:[.21,.85,.24],
  sillon:[1.2,.9,.45],tambor:[.26,.59,.23],camaperro:[.9,.25,.5],litera:[1,1.7,.48],vitrina:[.65,2.1,.25],suero:[.2,2,.2],bolso:[.6,.4,.25]};
/* escena: medio largo, fondo y piezas [mueble, a lo largo, desde el respaldo, giro, acostado]. "-nombre": montón de menudencias.js, que no choca */
const ECA_T={
  // el camión no volvió: lo mejor de la casa, amontonado para subirlo
  mudanza:[2.9,1.5,[["comoda",-2.1,.35,.06],["sillon",-.2,.6,-.05],["baul",1.6,.4,.2],["cajon",2.2,1.1,-.5],["silla",1.15,1.25,2.4],["-cartones",-1.6,1.15,.2],["-suelto1",.6,1.1,1]]],
  // se sentaron a esperar que los vinieran a buscar
  espera:[2.4,1.3,[["banca",-.7,.35,0],["maletas",1.15,.55,.25],["bolso",-1.9,.95,.8],["silla",.1,1.0,2.9],["-suelto3",-.4,.9,.4]]],
  // la fila del agua: bidones en orden y nadie detrás
  agua:[3,1.1,[["bidones",-2.5,.45,.1],["bidones",-1.4,.5,-.4],["bidones",-.5,.42,.9],["tambor",.55,.4,0],["bidones",1.5,.5,2.2],["silla",2.4,.55,.5],["-suelto2",.4,.85,2]]],
  // los vecinos cerraron la cuadra
  barrera:[3.1,1.3,[["barricada",-2.2,.5,.12],["sacos",-.45,.45,-.06],["pallets",1.1,.5,.3],["tambor",2.0,.35,0],["barricada",2.45,.95,-.5],["-suelto4",.2,1.05,.3]]],
  // el living en la vereda, para la noche del corte de luz
  living:[2.3,1.9,[["sillon",-.5,.5,.03],["carrete",-.45,1.45,.3],["silla",1.2,1.35,-2.2],["estufapar",1.35,.35,.1],["-casa1",-.45,1.0,0],["-suelto2",.9,.8,.7]]],
  // cocina entre varios: mesa, ollas al fuego y cajones de feria
  olla:[2.4,1.8,[["mesa",-.7,.75,.04],["tambor",1.1,.6,0],["hielera",1.9,.35,.2],["silla",-1.0,1.6,3.3],["silla",.55,1.45,2.5],["-bolsas",-.2,.3,0]]],
  // una camilla que no llegó a la posta
  camilla:[2.2,1.4,[["camilla",-.4,.6,.08],["suero",1.1,.4,0],["silla",1.7,.95,2],["-suelto3",.3,1.05,1.4]]],
  // saqueo: sacaron el mueble y ahí quedó
  saqueo:[2.6,1.2,[["casillero",-2.0,.35,.04],["vitrina",-.9,.35,-.05],["archivador",.6,.55,.25],["carro",1.9,.75,.9],["-suelto2",-.8,.9,.3],["-suelto1",.9,1,2.1]]],
  // carga para quedarse: pallets, sacos y carretilla
  acopio:[2.6,1.5,[["pallets",-1.9,.5,.02],["pallets",-.55,.52,-.08],["sacos",1.2,.4,.04],["carretilla",2.2,1.0,.5],["-cartones",-.9,1.15,.1]]],
  // durmieron afuera hasta que hizo frío
  dormir:[2.3,1.3,[["litera",-1.0,.5,.02],["camaperro",1.2,.55,.1],["bolso",.6,1.05,-.6],["-suelto3",-.5,1.1,.9]]]
};
const ECA_ORDEN=["mudanza","agua","espera","barrera","living","saqueo","acopio","olla","dormir","camilla"];
// todo lugar del mapa que nombra un objeto de ajustes: {x,z} y los puntos sueltos [x,z]. Tercer dato: 1 si es una guarida, donde pelea un jefe grande
function ecaLibres(o,L=[],d=0){
  if(!o||typeof o!=="object"||d>12)return L;if(typeof o.x==="number"&&typeof o.z==="number")L.push([o.x,o.z,o.camino||o.tapas?1:0]);
  if(Array.isArray(o)&&o.length>1&&o.length<5&&o.every(v=>typeof v==="number")&&Math.abs(o[0])+Math.abs(o[1])>25)L.push([o[0],o[1],0]);
  for(const k in o)ecaLibres(o[k],L,d+1);return L;}
function escenasCalle(){
  const C=CONFIG.mundo.escenas,R=aRand(7301),RD=aRand(7302),r=(a,b)=>a+(b-a)*R(),B=C.lejosDe.slice();
  // nada estorba: ni los lugares con nombre de CONFIG (piezas, puertas, compresores), ni los puntos sueltos [x,z] (bengalas, por donde salen las Pesadillas), ni las huellas y guaridas de las cacerías, que se cargan después (ECA_LIBRES), ni la ruta de la huida o de las bengalas
  for(const [x,z,g] of ecaLibres(CONFIG))B.push([x,z,g?C.guarida:C.libre]);for(let i=0;i<ECA_LIBRES.length;i+=3)B.push([ECA_LIBRES[i],ECA_LIBRES[i+1],ECA_LIBRES[i+2]?C.guarida:C.libre]);for(const [,x,z] of ZCAMPS)B.push([x,z,C.libre+1.5]);for(const [x,z] of CALLE_LUGARES)B.push([x,z,C.libre+.5]); // y donde aparece la gente de los eventos de la calle
  for(const [P,d] of [[CONFIG.intro.ruta,C.paso],[CONFIG.filtro.calle,3]])for(let i=0;i+1<P.length;i++){const [a,b]=P[i],[c,e]=P[i+1],n=Math.ceil(Math.hypot(c-a,e-b)/3)||1;for(let k=0;k<=n;k++)B.push([a+(c-a)*k/n,b+(e-b)*k/n,d]);}
  const G=new Map(),kc=(x,z)=>Math.floor(x/16)*4096+Math.floor(z/16),mete=(x,z,d)=>{for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){const k=kc(x+i*16,z+j*16);let l=G.get(k);if(!l)G.set(k,l=[]);l.push([x,z,d]);}};
  for(const [x,z,d] of B)mete(x,z,d);const lejos=(x,z,d)=>{const l=G.get(kc(x,z));return !l||!l.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+d);};
  const techado=(x,z,y)=>{for(const b of qBoxes(x-.1,x+.1,z-.1,z+.1))if(b.y0>y+1.5&&b.x0<x&&b.x1>x&&b.z0<z&&b.z1>z)return true;return false;};
  // y del suelo si la escena cabe parada en plano, con c·paso libre por delante; el respaldo tiene que ser una solera, un muro o algo que no se camina;
  // sola: en medio de una calzada ancha, con paso por los dos lados
  const cabe=(x,z,u,v,L,F,sola)=>{const en=(a,b)=>[x+u*a-v*b,z+v*a+u*b],y=comSuelo(x,z);
    for(let a=-L;a<=L+.01;a+=L/3)for(const b of [.15,F*.5,F]){const [X,Z]=en(a,b);if(Math.abs(comSuelo(X,Z)-y)>.04||!comLibre(X,Z,y)||techado(X,Z,y))return null;}
    for(const a of [-L,0,L])for(const b of [F+1,F+2.2]){const [X,Z]=en(a,b);if(!comLibre(X,Z,y)||Math.abs(comSuelo(X,Z)-y)>.35)return null;}
    let q=0;for(const a of [-L*.7,0,L*.7]){const [X,Z]=en(a,-.55);if(Math.abs(comSuelo(X,Z)-y)>.06||!comLibre(X,Z,y))q++;}if(!sola)return q>=2?y:null;
    for(const a of [-L,0,L])for(const b of [-1.2,-2.4]){const [X,Z]=en(a,b);if(!comLibre(X,Z,y))return null;}return q?null:y;};
  const malo=(x,z)=>enHoyo(CONFIG.cityPoint.hoyo,x,z)||enHoyo(PZM.hoyo,x,z)||enHoyo(CONFIG.piscinaReal.hoyo,x,z)||!ljEn(MAIPU_LEJOS.R,x,z);
  let n=R()*ECA_ORDEN.length|0;
  // (x,z) en el respaldo; (u,v) a lo largo; hacia -v,u queda el frente
  const pon=(x,z,u,v,y,otro)=>{const k=otro||ECA_ORDEN[n++%ECA_ORDEN.length],[L,F,Q]=ECA_T[k]||CAIDO_T[k],sin=C.quita.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]);if(!sin)ECALLE.puestas.push({x,z,y,k,u,v});mete(x,z,C.separa);const yaw=Math.atan2(-v,u),es=R()<.5?-1:1;if(otro){if(!sin)Q(caidoMarco(x,y,z,u,v,es),aRand(Math.round(Math.abs(x*53+z*29))+3));return L;}
    for(const [p,a0,b0,g] of Q){const falta=R()<.12,a=a0*es+r(-.12,.12),b=b0+r(-.04,.08),X=x+u*a-v*b,Z=z+v*a+u*b,gi=yaw+g*es+r(-.09,.09);if(falta||sin)continue;
      if(p[0]==="-"){if(!SIN_DIBUJO)escMete(p,X,y+.004,Z,gi,1);continue;}
      const [w,h,d]=ECA_M[p],c=Math.cos(gi),s=Math.sin(gi),recto=Math.min(Math.abs(c),Math.abs(s))<.2;
      if(recto||w<.45)pzChoca(X,y,Z,2*(Math.abs(c)*w+Math.abs(s)*d)*(recto?.96:.85),h,2*(Math.abs(s)*w+Math.abs(c)*d)*(recto?.96:.85));
      else{const m=Math.ceil(w/d);for(let i=0;i<m;i++){const t=((i+.5)/m*2-1)*(w-d*.2);pzChoca(X+c*t,y,Z-s*t,d*1.7,h,d*1.7);}}
      if(!SIN_DIBUJO){escMete(p,X,y,Z,gi,.97+RD()*.06);
        // apoyo: lo negro pegado a la base y, más ancha, la mugre que se juntó alrededor
        pzMancha(1,X,y+.004,Z,w*2.5+.12,d*2.5+.12,gi,0x080807);pzMancha(1,X+(RD()-.5)*.3,y+.002,Z+(RD()-.5)*.3,w*3.6+.6,d*3.9+.6,gi+(RD()-.5)*.5,0x2a241b);}}
    return L;};
  const prueba=(x,z,u,v,sola,otro)=>{const [L,F]=otro?CAIDO_T[otro]:ECA_T[ECA_ORDEN[n%ECA_ORDEN.length]];if(malo(x,z)||!lejos(x,z,L))return false;const y=cabe(x,z,u,v,L,F,sola);if(y===null)return false;pon(x,z,u,v,y,otro);return true;};
  // calles del mapa: cada tanto, a un lado de la calzada o contra el muro de la vereda
  for(const [w,,P] of MAIPU_LEJOS.calles){const m=w/20;let t=r(4,C.cada);
    for(let i=0;i+3<P.length;i+=2){const ax=P[i]/10,az=P[i+1]/10,l=Math.hypot(P[i+2]/10-ax,P[i+3]/10-az);if(l<.5)continue;const u=(P[i+2]/10-ax)/l,v=(P[i+3]/10-az)/l;
      for(;t<l;t+=C.cada*r(.6,1.4))for(let k=0;k<C.intentos;k++){const s=R()<.5?1:-1,o=s*(m+(k%4===3&&m>4?-m*r(.3,1):k%4===2?r(1.5,4.5):r(-.45,.35))),q=t+r(-6,6);if(avFuera(ax+u*q-v*o,az+v*q+u*o))continue;
        if(prueba(ax+u*q-v*o,az+v*q+u*o,s>0?-u:u,s>0?-v:v,k%4===3&&m>4))break;}
      t-=l;}}
  // avenidas y plaza, que no están en esa lista: se tantea por cuadros
  for(const q of C.zonas)for(let x=q[0];x<q[1];x+=C.cuadro)for(let z=q[2];z<q[3];z+=C.cuadro)for(let k=0;k<C.tantea;k++){const g=R()*4|0;if(prueba(x+R()*C.cuadro,z+R()*C.cuadro,[1,0,-1,0][g],[0,1,0,-1][g],k>C.tantea*.7))break;}
  // después, en lo que quedó vacío, lo que se vino abajo: muros, postes y ramas (calle-caidos.js)
  if(C.caidos)caidosReparte(C.caidos,R,prueba);
}
function escMete(p,x,y,z,g,s){let l=ECALLE.L.get(p);if(!l)ECALLE.L.set(p,l=[]);l.push([x,y,z,g,s]);}
// una malla por mueble, porque cada uno trae sus texturas, y una para todos los montones (repetidosArma, fachadas.js). Lo llama bucle.js, cuando ya existe el material de los muebles. Color: años a la intemperie
function escDibuja(){
  mndMaterial();const C=CONFIG.mundo.escenas,B=[];
  for(const [n,L] of ECALLE.L){if(n[0]==="-"){B.push([mndGeo(n.slice(1)),L]);continue;}if(!hasModel("prop_"+n))continue;
    const [G,M]=muebleGLB("prop_"+n);for(const l of L)l.push(new THREE.Color(.7,.67,.61).multiplyScalar(.85+Math.abs(Math.sin(l[0]*3+l[2]))*.25));
    repetidosArma("escena",loteMaterial(M,G),[[G,L]],C.ve,true);}
  if(B.length)repetidosArma("escena",loteMaterial(MATB.PZ_BAS),B,CONFIG.mundo.calle.ve);
  ECALLE.L.clear();
}

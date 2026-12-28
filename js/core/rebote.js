/* Metrorunners · js/core/rebote.js — luz que rebota: adentro, cada rincón se alumbra con lo que de verdad le llega. La ampolleta y el sol que entra por la ventana
   rebotan con el color del muro, lo que no ve la ventana queda oscuro y ninguna ampolleta atraviesa paredes.
   Se calcula en vivo en un hilo aparte (rebote-obrero.js) sobre los 64 × 12 × 64 m que rodean a quien juega, así que responde a puertas, enfermería, apagones y hora.
   Aquí: se le mandan los triángulos del lugar (de a poco), las luces y las puertas, y lo que devuelve llega a todos los materiales con luz por los trozos de sombreado de Three
   (uniformes CV_REBOTE, tools/empaquetar-three.js). Al aire libre la luz pareja es la de siempre. Números en CONFIG.mundo.rebote. Solo dibujo.
   Script clásico: comparte el ámbito global con los demás js/; va después de render.js; los materiales toman el sombreado al compilarse. */
"use strict";
const REB=CONFIG.mundo.rebote,rebTex=(w,h,d,f)=>{const t=new THREE.Data3DTexture(new Uint8Array(w*h*d*(f===THREE.RedFormat?1:4)),w,h,d);t.format=f;t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t;};
const rebV3=n=>Array.from({length:n},()=>new THREE.Vector3());
const RBU=globalThis.CV_REBOTE=SIN_DIBUJO?null:{rbT:{value:rebTex(1,1,1,THREE.RGBAFormat)},rbV:{value:rebTex(1,1,1,THREE.RGBAFormat)},rbF:{value:rebTex(1,1,1,THREE.RedFormat)},
  rbOT:{value:new THREE.Vector3()},rbOV:{value:new THREE.Vector3()},rbOF:{value:new THREE.Vector3()},
  rbA:{value:rebV3(9)},             // luz pareja, ya en lineal: afuera (de todos lados, del cielo, del suelo), adentro, y lo que queda adentro en el rincón más hondo
  rbP:{value:new THREE.Vector4()},  // prendido · cuánto manda la ventana calculada · lo mismo para lo que ven las ampolletas · ¿bajo tierra?
  rbG:{value:new THREE.Vector4()},  // curva del cielo · piso de luz · fuerza del rebote · cuánto se apaga el rebote al aire libre
  rbL:{value:rebV3(3)},             // donde pega la linterna: punto, cara y luz que devuelve
  rbC:{value:CONFIG.linterna.cerca}}; // m: más cerca que esto la linterna se modera, como la pupila ante un muro alumbrado
if(RBU){const C=THREE.ShaderChunk,pon=(k,a,b)=>{if(!C[k].includes(a))console.warn("rebote: cambió el shader "+k);C[k]=C[k].replace(a,b);};
  C.lights_pars_begin+=`
uniform highp sampler3D rbT,rbV,rbF;uniform vec3 rbOT,rbOV,rbOF,rbA[9],rbL[3];uniform vec4 rbP,rbG;
vec3 rbW,rbN;float rbR,rbKV;
float rbOrilla(vec3 q){vec3 b=min(q,vec3(128.,24.,128.)-q);return smoothstep(0.,1.,clamp(min(min(b.x,b.z)/9.,b.y/3.),0.,1.));} // se funde con la luz de siempre al llegar al borde
void rbPrepara(vec3 v,vec3 n){rbR=1.;rbKV=0.;rbW=cameraPosition+v*mat3(viewMatrix);rbN=n*mat3(viewMatrix);if(rbP.x>.5&&rbP.z>0.)rbKV=rbP.z*rbOrilla((rbW+rbN*.5-rbOV)*2.);}
vec4 rbLee(highp sampler3D t,vec3 q,float capa,float n){return textureLod(t,vec3(q.xz/128.,(clamp(q.y,.5,23.5)+capa*24.)/(24.*n)),0.);}
float rbVe(float caida){float c=floor(caida*.1)-1.;if(c<0.||rbKV<=0.)return 1.;vec4 v=rbLee(rbV,(rbW+rbN*.5-rbOV)*2.,floor(c*.25),6.);float k=mod(c,4.);return mix(1.,smoothstep(.04,.96,k<.5?v.x:k<1.5?v.y:k<2.5?v.z:v.w),rbKV);}
vec3 rbLuz(vec3 antes,vec3 nv){if(rbP.x<.5)return antes;vec3 N=normalize(nv*mat3(viewMatrix));float h=.5*N.y+.5;vec3 fu=rbA[0]+mix(rbA[2],rbA[1],h),ad=rbA[3]+mix(rbA[5],rbA[4],h);
  vec3 f=(rbW+rbN-rbOF)/vec3(256.,32.,256.);vec2 o=abs(f.xz-.5);float F=rbP.w>.5?1.:max(o.x,o.y)<.5?textureLod(rbF,f.xzy,0.).r:0.;vec3 E=mix(fu,ad,F);
  vec3 q=(rbW+rbN*.5-rbOT)*2.;float K=rbP.y>0.?rbP.y*rbOrilla(q):0.;
  if(K>0.){vec4 a=rbLee(rbT,q,0.,4.),x=rbLee(rbT,q,1.,4.)-.5,y=rbLee(rbT,q,2.,4.)-.5,z=rbLee(rbT,q,3.,4.)-.5;a.rgb*=a.rgb*4.;
    vec4 e=a*max(1.+4.*(x*N.x+y*N.y+z*N.z),.06);float g=pow(clamp(e.a*1.15,0.,1.),rbG.x);
    E=mix(E,fu*g+(rbA[6]+mix(rbA[8],rbA[7],h))*rbG.y*(1.-g)+e.rgb*rbG.z*(1.-rbG.w*clamp(a.a*1.15,0.,1.)),K);}
  if(rbL[2].x+rbL[2].y+rbL[2].z>0.){vec3 d=rbL[0]-rbW;float r2=dot(d,d);d/=sqrt(r2)+.001;E+=rbL[2]*max(dot(N,d)*.7+.3,0.)*max(dot(rbL[1],-d),0.)/(r2+.9)*(1.-smoothstep(36.,144.,r2));}
  vec3 l=vec3(.3,.59,.11);rbR=clamp(dot(E,l)/max(dot(rbP.w>.5?ad:fu,l),1e-4),.12,1.);return E*PI;}
`;
  pon("lights_pars_begin","pointLight.distance, pointLight.decay )","pointLight.distance, mod( pointLight.decay, 10. ) )");
  C.lights_pars_begin="uniform float rbC;\n"+C.lights_pars_begin;
  // la linterna es el foco con cvCanal 1 (minijuegos-vista.js): a 2 m de un muro no lo quema y a 20 m alumbra casi igual que antes
  pon("lights_pars_begin","getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay )","getDistanceAttenuation( lightDistance, spotLight.distance, mod( spotLight.decay, 10. ) ) * ( spotLight.decay < 10. ? 1. : lightDistance / ( lightDistance + rbC ) )");
  pon("lights_fragment_begin","IncidentLight directLight;","IncidentLight directLight;\nrbPrepara( - vViewPosition, nonPerturbedNormal );");
  pon("lights_fragment_begin","getPointLightInfo( pointLight, geometryPosition, directLight );","getPointLightInfo( pointLight, geometryPosition, directLight );\nif ( directLight.visible ) directLight.color *= rbVe( pointLight.decay );");
  C.lights_fragment_maps="#if defined( RE_IndirectDiffuse )\nirradiance = rbLuz( irradiance, geometryNormal );\n#endif\n"+C.lights_fragment_maps+"\n#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )\nradiance *= rbR;iblIrradiance *= rbR;\n#ifdef USE_CLEARCOAT\nclearcoatRadiance *= rbR;\n#endif\n#endif\n";
}
const REBO={n:0,ob:null,falla:false,esc:null,o:null,tengo:new Map(),faltan:null,gen:null,du:new Map(),fijas:null,t:0,tL:0,luz:false,ver:false,ids:[],ran:[],firma:"",hojas:"",suave:new Map(),nid:0,idDe:new WeakMap(),pega:null,vuelta:-1,forzar:false};
const reboteQuiere=()=>!!RBU&&!REBO.falla&&!!qCfg().rebote&&typeof Worker!=="undefined"&&location.protocol.startsWith("http")&&(!PRUEBA||REBO.forzar);
const reboteAndando=()=>REBO.luz&&REBO.ver;

/* ---- de qué color es cada material: la foto achicada a 16 × 16 ---- */
const rebFoto=new WeakMap();let rebLienzo=null;
function reboteFoto(t){const i=t&&t.image;if(!i||!(i.width||i.naturalWidth))return null;let f=rebFoto.get(i);if(f!==undefined)return f;f=null;
  try{if(i.data){const n=i.data.length/(i.width*i.height);f=new Uint8Array(1024);for(let k=0;k<256;k++){const s=(((k>>4)+0.5)/16*i.height|0)*i.width+(((k&15)+0.5)/16*i.width|0);for(let c=0;c<4;c++)f[k*4+c]=i.data[s*n+Math.min(c,n-1)];}}
    else{if(!rebLienzo){const c=mkCanvas(16,16);rebLienzo=c.getContext("2d",{willReadFrequently:true});}rebLienzo.clearRect(0,0,16,16);rebLienzo.imageSmoothingQuality="high";rebLienzo.drawImage(i,0,0,16,16);f=new Uint8Array(rebLienzo.getImageData(0,0,16,16).data);}}catch(e){f=null;}
  return reboteGuarda(i,f);}
function reboteGuarda(i,f){
  if(f){f.media=[0,1,2].map(c=>{let s=0;for(let k=c;k<1024;k+=4)s+=f[k];return s/256;});}rebFoto.set(i,f);return f;}
// abrir una imagen de 2048 para achicarla detenía el juego de 20 a 60 ms, y al entrar al metro van muchas seguidas: se achica en otro hilo y la lectura del lugar la espera. ¿Falta alguna de m?
const rebPide=new WeakMap();
function reboteFalta(m){if(!m||m.transparent||m.alphaTest>0||m.visible===false)return false;let n=0;for(const t of [m?.map,m?.emissiveMap]){const i=t&&t.image;if(!(i instanceof HTMLImageElement)||!i.naturalWidth||rebFoto.has(i)||typeof createImageBitmap==="undefined")continue;
    if(!rebPide.has(i)){rebPide.set(i,true);Promise.race([fotoChica(i.src,16),espera_(8000)]).then(f=>{if(f)reboteGuarda(i,f);rebPide.set(i,false);});}
    if(rebPide.get(i))n++;} // si no se pudo, reboteFoto la abre aquí mismo, como siempre
  return n>0;}
function reboteMat(m){ // null: no tapa la luz (vidrio, hojas, rejas, calcos)
  if(!m||m.transparent||m.alphaTest>0||m.isShaderMaterial||m.isPointsMaterial||m.visible===false)return null;
  const c=m.color||{r:1,g:1,b:1},e=m.emissive,q={f:reboteFoto(m.map),c:[c.r,c.g,c.b],br:1,liso:m===AQM.liso||m===AQM.lisof};
  if(m.isMeshBasicMaterial)q.br=128;else if(e&&(m.emissiveIntensity||0)*(e.r+e.g+e.b)>0.6){const k=m.emissiveMap;q.f=k?reboteFoto(k):q.f;const s=m.emissiveIntensity;q.c=[e.r,e.g,e.b].map(v=>Math.min(1,v));q.br=1+Math.round(127*Math.min(1,s**2.2));}
  return q;}

/* ---- los triángulos del lugar, de a poco ---- */
function reboteFijas(){const L=[],no=new Set([player,dog,pluces,LINT.luz,typeof rain!=="undefined"?rain:null]);
  const ve=o=>{if(no.has(o))return;if(o.isMesh&&o.name!=="marca"&&!o.isInstancedMesh&&!o.isBatchedMesh&&!o.isSkinnedMesh&&o.geometry.attributes.position&&(o.matrixAutoUpdate===false||o===floor||o.receiveShadow))L.push(o);for(const h of o.children)ve(h);};
  for(const o of scene.children)ve(o);return L;}
function reboteMallas(metro){if(metro){const L=[];(function ve(o){if(!o.visible||o===player||o===dog||o===pluces||o===vistaPrevia.grupo)return;if(o.isMesh&&o.name!=="marca"&&!o.isInstancedMesh&&!o.isBatchedMesh&&!o.isSkinnedMesh)L.push(o);for(const h of o.children)ve(h);})(escenas.metroScene);return L;}
  const L=(REBO.fijas||(REBO.fijas=reboteFijas())).slice();for(const u of REBO.du.keys())if(u.meshes)L.push(...u.meshes);return L;}
const REB_LOTE=11*3000;
function* reboteLee(Z,metro){const M=reboteMallas(metro),v=new THREE.Vector3(),S=new THREE.Sphere(),hid=new Set();if(!metro)for(const u of DUS)if(u.st===2)hid.add(u.id);
  let A=new Float32Array(REB_LOTE),n=0;const manda=()=>{if(n)REBO.ob.postMessage({t:"tri",a:A,n},[A.buffer]);A=new Float32Array(REB_LOTE);n=0;};
  REBO.ob.postMessage({t:"zona",...Z});pisoZona(Z);
  let vistas=0;for(const m of M){if((++vistas&63)===0)yield;const g=m.geometry,P=g.attributes.position;if(!P)continue;if(!g.boundingSphere)g.computeBoundingSphere();const E=m.matrixWorld.elements,igual=E[0]===1&&E[5]===1&&E[10]===1&&!E[12]&&!E[13]&&!E[14];
    S.copy(g.boundingSphere);if(!igual)S.applyMatrix4(m.matrixWorld);const c=S.center,r=S.radius;if(c.x+r<Z.x0||c.x-r>Z.x1||c.y+r<Z.y0||c.y-r>Z.y1||c.z+r<Z.z0||c.z-r>Z.z1)continue;
    const mat=Array.isArray(m.material)?m.material[0]:m.material;while(reboteFalta(mat))yield "espera";const q=reboteMat(mat);if(!q)continue;yield;const piso=pisoClase(mat);
    const p=P.array,I=g.index&&g.index.array,C=q.liso||(m.material.vertexColors)?g.attributes.color:null,U=g.attributes.uv,H=g.attributes.aCell,ini=g.drawRange.start,N=Math.min(I?I.length:P.count,ini+g.drawRange.count),simple=!P.isInterleavedBufferAttribute&&p instanceof Float32Array&&igual,T=new Float32Array(9);
    for(let i=ini;i<N;i+=3){if((i-ini)%1536===0&&i>ini)yield; // los lotes juntos (juntarBufer) comparten índice: a cada uno le toca solo su tramo
      const a=I?I[i]:i,b=I?I[i+1]:i+1,d=I?I[i+2]:i+2;
      if(simple){const x=p[a*3],y=p[a*3+1],z=p[a*3+2];T[0]=x;T[1]=y;T[2]=z;T[3]=p[b*3];T[4]=p[b*3+1];T[5]=p[b*3+2];T[6]=p[d*3];T[7]=p[d*3+1];T[8]=p[d*3+2];}
      else for(let k=0;k<3;k++){v.fromBufferAttribute(P,k===0?a:k===1?b:d);if(!igual)v.applyMatrix4(m.matrixWorld);T[k*3]=v.x;T[k*3+1]=v.y;T[k*3+2]=v.z;}
      if(T[0]<Z.x0&&T[3]<Z.x0&&T[6]<Z.x0||T[0]>Z.x1&&T[3]>Z.x1&&T[6]>Z.x1||T[2]<Z.z0&&T[5]<Z.z0&&T[8]<Z.z0||T[2]>Z.z1&&T[5]>Z.z1&&T[8]>Z.z1||T[1]<Z.y0&&T[4]<Z.y0&&T[7]<Z.y0||T[1]>Z.y1&&T[4]>Z.y1&&T[7]>Z.y1)continue;
      if(H&&hid.has(H.getX(a)))continue; // fachada simple de un edificio que ya está armado por dentro
      if(piso)pisoPon(T,piso); // audio-pasos.js
      let R=q.c[0],G=q.c[1],B=q.c[2],br=q.br;if(C){R*=(C.getX(a)+C.getX(b)+C.getX(d))/3;G*=(C.getY(a)+C.getY(b)+C.getY(d))/3;B*=(C.getZ(a)+C.getZ(b)+C.getZ(d))/3;}
      if(q.liso&&U&&U.getY(a)<-1)br=128; // ampolleta
      if(q.f){let F=q.f.media,k=0;if(U&&!q.liso){const u0=U.getX(a),v0=U.getY(a),u1=U.getX(b),v1=U.getY(b),u2=U.getX(d),v2=U.getY(d);
          if(Math.max(u0,u1,u2)-Math.min(u0,u1,u2)<0.4&&Math.max(v0,v1,v2)-Math.min(v0,v1,v2)<0.4){const u=(u0+u1+u2)/3,w=(v0+v1+v2)/3;k=(Math.min(15,(1-(w-Math.floor(w)))*16|0)*16+Math.min(15,(u-Math.floor(u))*16|0))*4;F=q.f;}}
        R*=F[k]/255;G*=F[k+1]/255;B*=F[k+2]/255;}
      A.set(T,n);A[n+9]=(Math.min(255,R*255)<<16)|(Math.min(255,G*255)<<8)|Math.min(255,B*255);A[n+10]=br;n+=11;if(n>=REB_LOTE)manda();}}
  manda();REBO.ob.postMessage({t:"finZona"});pisoListo();}

/* ---- el obrero ---- */
function reboteNace(){let w;try{w=new Worker("js/core/rebote-obrero.js");}catch(e){REBO.falla=true;return;}
  w.onerror=e=>{console.error("rebote: "+(e.message||"no cargó")+" "+(e.lineno||""));REBO.falla=true;REBO.luz=REBO.ver=false;w.terminate();REBO.ob=null;};
  w.onmessage=({data:m})=>{
    if(m.t==="rayo"){REBO.pega=m.r;return;}
    if(m.n!==REBO.n)return;
    if(m.t==="lejos"){rebotePone(RBU.rbF,m.a,128,128,16,THREE.RedFormat);RBU.rbOF.value.set(...m.o);return;}
    if(m.t==="luz"){rebotePone(RBU.rbT,m.g,128,128,96,THREE.RGBAFormat);RBU.rbOT.value.set(...m.o);REBO.luz=true;REBO.vuelta=m.vuelta;}
    else if(m.t==="ver"){rebotePone(RBU.rbV,m.g,128,128,144,THREE.RGBAFormat);RBU.rbOV.value.set(...m.o);REBO.ids=m.ids;REBO.ver=true;}};
  REBO.ob=w;const B=new Float32Array(boxes.length*6);let i=0;for(const b of boxes){B[i++]=b.x0;B[i++]=b.y0;B[i++]=b.z0;B[i++]=b.x1;B[i++]=b.y1;B[i++]=b.z1;}
  w.postMessage({t:"mapa",cajas:B,cuartos:INTR.map(r=>[r.x0,r.y0,r.z0,r.x1,r.y1,r.z1]),k:{tinte:REB.tinte,abre:REB.abre}},[B.buffer]);}
function rebotePone(u,a,w,h,d,f){let t=u.value;if(t.image.width!==w||t.image.depth!==d){t.dispose();u.value=t=rebTex(w,h,d,f);}t.image.data=a;t.needsUpdate=true;}

/* ---- las luces ---- */
const rebLin=v=>v<=0.04045?Math.max(0,v)/12.92:((v+0.055)/1.055)**2.4,rebId=o=>{let i=REBO.idDe.get(o);if(!i)REBO.idDe.set(o,i=++REBO.nid);return i;};
const rebHex=new THREE.Color();
// B: la luz pareja del lugar (colores de pantalla): el mismo ajuste que hace tools/three/luz.js para que la luz valga lo que se ve
const rebFuerza=(B,c,k,q)=>[(rebLin(B[0]+c.r*k)-rebLin(B[0]))*q,(rebLin(B[1]+c.g*k)-rebLin(B[1]))*q,(rebLin(B[2]+c.b*k)-rebLin(B[2]))*q];
function reboteLuces(metro,B,Bf,E){const C=[],X=REBO.o[0]+32,Y=REBO.o[1]+5,Z=REBO.o[2]+32,L=THREE.LUZ||{punto:1,sol:1};
  if(metro){for(const p of airePuntos(escenas.metroScene)){if(p.parent===pluces||!p.visible||p.intensity<=0.001)continue;const w=p.getWorldPosition(new THREE.Vector3());let k=REBO.suave.get(p);k=k==null||Math.abs(k-p.intensity)>k*0.45?p.intensity:k+(p.intensity-k)*0.06;REBO.suave.set(p,k);
      C.push({id:rebId(p),x:w.x,y:w.y,z:w.z,r:p.distance||40,d:p.decay,c:rebFuerza(B,p.color,k,CONFIG.mundo.luzLineal.puntoMetro),q:Math.hypot(w.x-X,(w.y-Y)*2,w.z-Z)-(p.distance||40)*0.5});}}
  else for(const s of LS){if(s.off)continue;const r=s.in?8.5:36,q=Math.hypot(s.x-X,(s.y-Y)*(s.in?2:0.5),s.z-Z);if(q>32+r)continue;
      const k=(s.in?0.52:1.5*(1-0.65*E.dia)*lerp(1,CONFIG.cielo.luz.farolNoche,E.noche)*(s.fire?0.7:1))*s.k;C.push({id:rebId(s),x:s.x,y:s.y,z:s.z,r,d:s.in?2:1.2,c:rebFuerza(B,rebHex.setHex(s.col),k,L.punto),q});}
  C.sort((a,b)=>a.q-b.q);C.length=Math.min(C.length,24);
  // cada luz conserva su puesto mientras siga cerca: su mapa no se vuelve a calcular
  const R=REBO.ran,de=new Map(C.map(c=>[c.id,c]));for(let i=0;i<24;i++){const a=R[i]&&de.get(R[i]);if(a){a.puesto=i;de.delete(R[i]);}else R[i]=0;}for(const [id,c] of de){const i=R.indexOf(0);R[i]=id;c.puesto=i;}
  const l=new Array(24).fill(null);for(const c of C)l[c.puesto]={id:c.id,x:c.x,y:c.y,z:c.z,r:c.r,d:c.d,c:c.c};
  let sol=null,cielo=[0,0,0];if(!metro){const D=LUZ_DIR.clone().normalize();sol={d:[D.x,D.y,D.z],c:rebFuerza(Bf,sunL.color,CICLO.solAfuera()*(typeof TORMENTA!=="undefined"&&TORMENTA.k?1-0.55*TORMENTA.k:1),L.sol)};cielo=[0,1,2].map(i=>RBU.rbA.value[0].getComponent(i)+RBU.rbA.value[1].getComponent(i)*0.5);}
  // solo se avisa si algo cambió de verdad: el parpadeo de una llama no rehace nada
  const f=[...l.flatMap(q=>q?[q.id,q.x,q.y,q.z,...q.c.map(v=>Math.round(Math.log2(v+0.004)*4))]:[0]),...(sol?[...sol.d.map(v=>Math.round(v*60)),...sol.c.map(v=>Math.round(Math.log2(v+0.004)*5)),...cielo.map(v=>Math.round(Math.log2(v+0.004)*5))]:[])].join();
  if(f!==REBO.firma){REBO.firma=f;REBO.ob.postMessage({t:"luces",l,sol,cielo});}}
// a cada ampolleta que se dibuja, la capa donde está lo que ella ve (0: todavía no se sabe, alumbra como siempre)
function reboteCanales(metro){const pon=(l,o,x,y,z)=>{const i=o?REBO.ids.indexOf(REBO.idDe.get(o)):-1;l.cvCanal=i>=0&&Math.abs(l.position.x-x)+Math.abs(l.position.y-y)+Math.abs(l.position.z-z)<0.05?i+1:0;};
  if(metro){for(const p of airePuntos(escenas.metroScene))if(p.parent!==pluces)pon(p,p,p.position.x,p.position.y,p.position.z);}else for(const p of LP)pon(p.l,p.src,p.src?p.src.x:0,p.src?p.src.y:0,p.src?p.src.z:0);}

/* ---- en cada cuadro, justo antes de dibujar ---- */
const rebA=new THREE.Vector3();
function reboteLugar(metro){ // qué trozos hacen falta y desde dónde
  const c=camera.getWorldPosition(rebA),quiero=[Math.floor((c.x-30)/4)*4,Math.floor((c.y-4.5)/2)*2,Math.floor((c.z-30)/4)*4],esc=metro?"metro":"calle",otra=REBO.esc!==esc;
  if(otra){REBO.esc=esc;REBO.o=null;REBO.gen=null;REBO.tengo.clear();PISO.G.clear();REBO.du.clear();REBO.luz=REBO.ver=false;REBO.ran=[];REBO.ids=[];REBO.firma=REBO.hojas="";RBU.rbP.value.y=RBU.rbP.value.z=0;REBO.ob.postMessage({t:"todo",n:++REBO.n});REBO.otra=true;}
  if(!metro)for(const u of DUS){const cerca=u.x1>quiero[0]-8&&u.x0<quiero[0]+72&&u.z1>quiero[2]-8&&u.z0<quiero[2]+72;if(!cerca){REBO.du.delete(u);continue;}
    const a=REBO.du.get(u),b=u.st===2?u.meshes:null;if(a!==b||!REBO.du.has(u)){if(REBO.du.has(u))for(const [k,t] of REBO.tengo)if(t[0]*8<u.x1+1&&t[0]*8+8>u.x0-1&&t[2]*8<u.z1+1&&t[2]*8+8>u.z0-1)REBO.tengo.delete(k);REBO.du.set(u,b);}} // se armó o se guardó un interior: se vuelve a leer
  if(REBO.gen)return;const o=REBO.o,lejos=!o||Math.abs(o[0]-quiero[0])>=8||Math.abs(o[2]-quiero[2])>=8||Math.abs(o[1]-quiero[1])>=4,O=lejos?quiero:o,k=[],Z={x0:1e9,y0:1e9,z0:1e9,x1:-1e9,y1:-1e9,z1:-1e9};
  for(let y=Math.floor(O[1]/8);y<(O[1]+12)/8;y++)for(let z=Math.floor(O[2]/8);z<(O[2]+64)/8;z++)for(let x=Math.floor(O[0]/8);x<(O[0]+64)/8;x++){const q=x+","+y+","+z;if(REBO.tengo.has(q))continue;REBO.tengo.set(q,[x,y,z]);k.push(q);
    Z.x0=Math.min(Z.x0,x*8);Z.y0=Math.min(Z.y0,y*8);Z.z0=Math.min(Z.z0,z*8);Z.x1=Math.max(Z.x1,x*8+8);Z.y1=Math.max(Z.y1,y*8+8);Z.z1=Math.max(Z.z1,z*8+8);}
  const mueve=()=>{REBO.o=O;REBO.ob.postMessage({t:"ventana",o:O,metro,otra:!!REBO.otra,sucio:k.length>0&&!lejos});REBO.otra=false;REBO.tL=0;
    const v=[];for(const [q,t] of REBO.tengo)if(Math.abs(t[0]*8+4-O[0]-32)>68||Math.abs(t[2]*8+4-O[2]-32)>68||Math.abs(t[1]*8+4-O[1]-6)>28){REBO.tengo.delete(q);v.push(q);}if(v.length){pisoSuelta(v);REBO.ob.postMessage({t:"suelta",k:v});}};
  if(k.length){REBO.gen=(function*(){yield* reboteLee({...Z,k},metro);mueve();})();}else if(lejos)mueve();}
function rebotePuertas(){const l=[],O=REBO.o;for(const r of PUE.act.values()){const b=r.caja;if(!b||puertaPasa(r)||b.x1<O[0]||b.x0>O[0]+64||b.z1<O[2]||b.z0>O[2]+64||b.y1<O[1]||b.y0>O[1]+12)continue;l.push([b.x0,b.y0,b.z0,b.x1,b.y1,b.z1]);}
  const f=l.map(b=>b[0].toFixed(1)+b[1].toFixed(1)+b[2].toFixed(1)).sort().join();if(f!==REBO.hojas){REBO.hojas=f;REBO.ob.postMessage({t:"hojas",l});}}
function rebotePareja(metro){const A=RBU.rbA.value,q=(THREE.LUZ||{}).relleno||1,pon=(i,B,S,G)=>{for(let c=0;c<3;c++){const b=rebLin(B[c]);A[i].setComponent(c,b*q);A[i+1].setComponent(c,(rebLin(B[c]+S[c])-b)*q);A[i+2].setComponent(c,(rebLin(B[c]+G[c])-b)*q);}return B.map((v,c)=>v+(S[c]+G[c])/2);};
  const de=(l,c)=>[c.r*l.intensity,c.g*l.intensity,c.b*l.intensity];
  if(metro){const M=REBO.metroL||(REBO.metroL=escenas.metroScene.children.filter(o=>o.isAmbientLight||o.isHemisphereLight)),a=M.find(o=>o.isAmbientLight),h=M.find(o=>o.isHemisphereLight),B=pon(3,de(a,a.color),de(h,h.color),de(h,h.groundColor));for(let i=0;i<3;i++){A[i+6].copy(A[i+3]);A[i].copy(A[i+3]).multiplyScalar(REB.metro.pareja);}return [B,B];}
  // la tormenta y las escenas tiñen la luz pareja después de la hora: lo mismo para adentro y afuera
  const P=CICLO.pareja(luzInt),t=[de(ambL,ambL.color),de(hemiL,hemiL.color),de(hemiL,hemiL.groundColor)].map((v,i)=>v.map((x,c)=>x/Math.max(1e-4,P[i][c]))),con=(ci,c)=>CICLO.pareja(ci,c).map((v,i)=>v.map((x,c)=>x*t[i][c]));
  const f=pon(0,...con(0)),d=pon(3,...con(1));pon(6,...con(1,CICLO.claro()*REB.claridad));return [d,f];}
function rebotePrepara(dt,metro){if(!RBU)return;const P=RBU.rbP.value,va=reboteQuiere()&&(started||REBO.forzar);
  if(!va){P.set(0,0,0,0);RBU.rbL.value[2].set(0,0,0);if(REBO.ob&&!REBO.falla&&!qCfg().rebote){REBO.ob.terminate();REBO.ob=null;REBO.esc=null;REBO.luz=REBO.ver=false;}for(const p of LP)p.l.cvCanal=0;return;}
  if(!REBO.ob){reboteNace();if(!REBO.ob)return;}
  const E=CICLO.estado;REBO.t-=dt;if(REBO.t<=0){REBO.t=0.2;reboteLugar(metro);if(REBO.o&&!metro)rebotePuertas();}
  if(REBO.gen){const t0=performance.now(),tope=REBO.luz?REB.ms:REB.msInicio;while(performance.now()-t0<tope){const v=REBO.gen.next();if(v.done)REBO.gen=null;if(v.done||v.value==="espera")break;}}
  const [B,Bf]=rebotePareja(metro);REBO.tL-=dt;if(REBO.tL<=0&&REBO.o){REBO.tL=0.15;reboteLuces(metro,B,Bf,E);}reboteCanales(metro);
  const G=metro?REB.metro:REB.calle;RBU.rbG.value.set(G.curva,G.piso,G.fuerza,G.abierto);
  const k=Math.min(1,2.5*dt);P.x=1;P.w=metro?1:0;P.y=REBO.luz?P.y+(1-P.y)*k:0;P.z=REBO.ver?P.z+(1-P.z)*k:0;if(P.y>0.995)P.y=1;if(P.z>0.995)P.z=1;
  // linterna: el pedazo de muro alumbrado alumbra a su alrededor
  const l=LINT.luz,Q=RBU.rbL.value,p=REBO.pega,ok=l.intensity>0&&p,w=1-Math.exp(-14*dt);
  if(l.intensity>0&&REBO.o&&(REBO.tP=(REBO.tP||0)-dt)<=0){REBO.tP=0.08;const o=l.position,d=LINT.dir;REBO.ob.postMessage({t:"rayo",p:[o.x,o.y,o.z],d:[d.x,d.y,d.z],l:Math.min(l.distance||30,30)});}
  if(ok){const t=Math.hypot(p.p[0]-l.position.x,p.p[1]-l.position.y,p.p[2]-l.position.z),c=rebFuerza(B,l.color,l.intensity*Math.pow(Math.max(0,1-t/(l.distance||30)),l.decay*1.9),(THREE.LUZ||{}).foco||1),r=Math.min(3,t*Math.tan(l.angle)*0.6),n=REB.linterna*r*r;
    const v=[p.p[0]+p.n[0]*0.15,p.p[1]+p.n[1]*0.15,p.p[2]+p.n[2]*0.15],salta=Math.hypot(Q[0].x-v[0],Q[0].y-v[1],Q[0].z-v[2])>6;for(let i=0;i<3;i++){Q[0].setComponent(i,salta?v[i]:lerp(Q[0].getComponent(i),v[i],w));Q[1].setComponent(i,lerp(Q[1].getComponent(i),p.n[i],w));Q[2].setComponent(i,salta?0:lerp(Q[2].getComponent(i),c[i]*p.c[i]*n,w));}}
  else{Q[2].multiplyScalar(1-w);if(Q[2].x+Q[2].y+Q[2].z<1e-4)Q[2].set(0,0,0);}}
// las demás escenas (menú, probador, mochila) usan los mismos materiales con su propia luz
function reboteFin(){if(RBU)RBU.rbP.value.x=0;}

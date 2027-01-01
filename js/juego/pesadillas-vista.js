/* Metrorunners · js/juego/pesadillas-vista.js — las Pesadillas en pantalla: modelos, dibujo en lote, puntos débiles, sonido, golpes y caída sin fuerzas.
   Cada tipo se dibuja con una sola malla repetida por nivel de detalle: los huesos de todas van en una textura (una fila por criatura) y la tarjeta
   mueve la piel. Así 40 cuestan casi las mismas llamadas que una. El esqueleto viene dentro del modelo (tools/blender/pesadillas): extras.hu y extras.pu.
   Las posturas y el paso están en pesadillas-poses.js; las polillas, en pesadillas-polillas.js; las reglas, en pesadillas.js. Solo navegador. Script clásico. */
"use strict";
const PESV={L:{},caidos:[],pegados:[],max:72,dir:new THREE.Vector3()};

/* ---- modelo de cada tipo: se pide la primera vez que aparece uno ---- */
const PESV_GLSL=`attribute vec4 skinIndex;attribute vec4 skinWeight;attribute float pesFila;varying float pesTono,golF;varying vec4 pesTinte;varying vec3 golP;uniform highp sampler2D pesTex;
mat4 pesHueso(float i){int x=int(i+.5)*4,y=int(pesFila);return mat4(texelFetch(pesTex,ivec2(x,y),0),texelFetch(pesTex,ivec2(x+1,y),0),texelFetch(pesTex,ivec2(x+2,y),0),texelFetch(pesTex,ivec2(x+3,y),0));}
`;
function pesPiel(sh,tex){
  sh.uniforms.pesTex={value:tex};
  sh.vertexShader=PESV_GLSL+sh.vertexShader
    .replace("#include <skinbase_vertex>","pesTono=fract(pesFila);golF=pesFila;golP=position;mat4 pesM=skinWeight.x*pesHueso(skinIndex.x)+skinWeight.y*pesHueso(skinIndex.y)+skinWeight.z*pesHueso(skinIndex.z)+skinWeight.w*pesHueso(skinIndex.w);pesTinte=vec4(pesM[0].w,pesM[1].w,pesM[2].w,pesM[3].w);")
    .replace("#include <skinnormal_vertex>","objectNormal=mat3(pesM)*objectNormal;")
    .replace("#include <skinning_vertex>","transformed=(pesM*vec4(transformed,1.)).xyz;");
}
// balazos: las heridas de cada una van al final de su fila (golpes-vista.js)
function pesHeridas(sh){
  sh.fragmentShader="uniform highp sampler2D pesTex;varying float golF;varying vec3 golP;\n"+GOLPE_GLSL+sh.fragmentShader
    .replace("#include <roughnessmap_fragment>",`vec4 golH=vec4(0.);{int f=int(golF),n=textureSize(pesTex,0).x-${GOLPE_N};if(texelFetch(pesTex,ivec2(n,f),0).w>0.)for(int i=0;i<${GOLPE_N};i++)golH=golJunta(golH,golUna(golP,texelFetch(pesTex,ivec2(n+i,f),0)));}
#include <roughnessmap_fragment>`)
    .replace("#include <lights_physical_fragment>","golH*=vec4(1.-.7*smoothstep(.5,.8,metalnessFactor),vec3(1.-smoothstep(.4,.7,metalnessFactor)));diffuseColor.rgb=golCarne(diffuseColor.rgb,golP,golH,90.);\nroughnessFactor=mix(mix(roughnessFactor,.3,golH.x),.8,golH.y);metalnessFactor*=1.-golH.x;\n#include <lights_physical_fragment>")
    .replace("vec3 totalDiffuse =",golOscuro("golH")+"\nvec3 totalDiffuse =")
    .replace("#include <clearcoat_normal_fragment_begin>","normal=golRelieve(normal,golH.w,vViewPosition);\n#include <clearcoat_normal_fragment_begin>");
}
const PES_SANA=new Float32Array(GOLPE_N*4);
// de noche la linterna las dejaba blancas, como lámparas: se les modera la luz que reciben. Lejos quedan de silueta y al acercarse van saliendo a la luz. Lo que brilla solo (ojos, contorno) no cambia
const PES_NOCHE={value:0};
function pesNocheLuz(sh){sh.uniforms.pesNoc=PES_NOCHE;sh.uniforms.pesLlu=AGUA.lluvia;const L=CONFIG.noche.luzPes,F="getSpotLightInfo( spotLight, geometryPosition, directLight );";
  sh.fragmentShader="uniform float pesNoc,pesLlu;\n"+sh.fragmentShader
    // la distancia modera solo a la linterna (el único foco): los fuegos, los faroles y los fogonazos les siguen tiñendo la piel
    .replace("#include <lights_fragment_begin>",THREE.ShaderChunk.lights_fragment_begin.replace(F,F+`\ndirectLight.color*=mix(1.,mix(${L.cerca.toFixed(3)},${L.lejos.toFixed(3)},smoothstep(${L.de.toFixed(1)},${L.a.toFixed(1)},length(vViewPosition))),pesNoc);`))
    // con lluvia la piel se oscurece y brilla de mojada
    .replace("#include <lights_physical_fragment>",`roughnessFactor=mix(roughnessFactor,max(.16,roughnessFactor*${L.mojada.toFixed(3)}),pesLlu);diffuseColor.rgb*=1.-.18*pesLlu;\n#include <lights_physical_fragment>`)
    .replace("vec3 totalDiffuse =",`{float l=dot(reflectedLight.directDiffuse+reflectedLight.directSpecular,vec3(.3,.59,.11)),q=mix(1.,1./(1.+l*${L.modera.toFixed(3)}),pesNoc);reflectedLight.directDiffuse*=q;reflectedLight.directSpecular*=q;reflectedLight.indirectDiffuse*=mix(1.,${L.pareja.toFixed(3)},pesNoc);
 totalEmissiveRadiance+=vec3(.42,.58,.8)*pow(1.-saturate(dot(normal,normalize(vViewPosition))),1.6)*pesNoc*${L.contorno.toFixed(3)}*smoothstep(7.,16.,length(vViewPosition));} // contorno frío: a 20 m todavía se distingue que hay alguien
vec3 totalDiffuse =`);}
function pesTrae(k){
  const V=PESV.L[k]||(PESV.L[k]={k,listo:false});
  return V.pide||(V.pide=_trajeArchivo("t_p_"+k).then(()=>{
    const g=glbGeometry("t_p_"+k),u=g.userData,mt=matPiel(g,true,undefined,false),antes=mt.onBeforeCompile,HU=u.extras.hu,PU=u.extras.pu,n=u.huesos.length,MAX=(PESP[k]||{}).max||PESV.max,PI=PESP[k]?.piel,PIC=PI?.comun,ojos=ojosPes(g,k,!PI); // piel de jefe; comun: con las heridas de cada una
    duermeCuida(g);return Promise.all([u.lista,PI?.espera?.()]).then(()=>{
      const tex=new THREE.DataTexture(new Float32Array(MAX*(n*16+GOLPE_N*4)),n*4+GOLPE_N,MAX,THREE.RGBAFormat,THREE.FloatType);
      mt.onBeforeCompile=sh=>{antes(sh);pesPiel(sh,tex);
        // la parte decimal de la fila es el tono propio de cada una: más clara u oscura, más fría o cálida
        sh.fragmentShader="varying float pesTono;varying vec4 pesTinte;\n"+sh.fragmentShader.replace("totalEmissiveRadiance+=diffuseColor.rgb*texture2D(roughnessMap,vUv).r","totalEmissiveRadiance+=diffuseColor.rgb*max(0.,texture2D(roughnessMap,vUv).r-.25)*1.33").replace("#include <map_fragment>","#include <map_fragment>\ndiffuseColor.rgb*=mix(vec3(.62,.7,.84),vec3(1.22,1.08,.9),fract(pesTono*3.7))*(.82+.36*fract(pesTono*9.1))*"+(PIC?".98":".74")+";\n#ifdef USE_ROUGHNESSMAP\nfloat pesPiel_=texture2D(roughnessMap,vUv).r;pesPiel_=smoothstep(.05,.1,pesPiel_)*(1.-smoothstep(.2,.3,pesPiel_));diffuseColor.rgb*=mix(pesTinte.rgb,mix(vec3(.56,.44,.36),vec3(1.),pesTinte.a),pesPiel_);\ndiffuseColor.rgb=mix(mix(vec3(dot(diffuseColor.rgb,vec3(.3,.59,.11))),diffuseColor.rgb,pesTinte.a<1.5&&pesTinte.r+pesTinte.g+pesTinte.b!=3.?.6:1.),diffuseColor.rgb,pesPiel_);\n#endif");if(!PI||PIC)pesHeridas(sh);pesNocheLuz(sh);};mt.customProgramCacheKey=()=>"pes";if(PI?.viste)PI.viste(mt);else if(PIC)jefePiel(mt,PI);else if(PI)V.piel=jefePiel(mt,PI);
      if(ojos){const a=mt.onBeforeCompile,c=mt.customProgramCacheKey();mt.onBeforeCompile=sh=>{a(sh);ojos(sh);};mt.customProgramCacheKey=()=>c+"ojos"+k;}
      const so=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});so.onBeforeCompile=sh=>pesPiel(sh,tex);so.customProgramCacheKey=()=>"pes";
      const ori={};for(const h in HU)ori[h]=HU[h].slice(1);
      Object.assign(V,{geo:g,mt,tex,n,HU,ori,nom:u.huesos,idx:Object.fromEntries(u.huesos.map((h,i)=>[h,i])),PU,radio:(PESP[k]||{}).radio||g.boundingSphere.radius,alto:g.boundingSphere.center.y,cae:pesUniones(HU,PU,ori,u.huesos),gr:null});V.gr=pesGrosor(V,(PESP[k]||{}).grosor);
      V.mallas=[g.index,...(u.lods||[]).map(l=>l.ix)].map((ix,i)=>{
        const q=new THREE.InstancedBufferGeometry();for(const a in g.attributes)q.setAttribute(a,g.attributes[a]);q.setIndex(ix);
        const f=new THREE.InstancedBufferAttribute(new Float32Array(MAX),1);f.setUsage(THREE.DynamicDrawUsage);q.setAttribute("pesFila",f);q.instanceCount=0;
        const m=new THREE.Mesh(q,mt);m.frustumCulled=false;m.castShadow=i<2;m.receiveShadow=true;m.customDepthMaterial=so;m.visible=false;scene.add(m);m.userData.fila=f;m.userData.som=0;if(k!=="gente")pesSolo(m);return m;}); // la gente de la ola lleva su propia cuenta (genteUna)
      return prepara(V.mallas[0]).then(()=>{V.listo=true;});}); // no aparece hasta que dibujarla no trabe el cuadro
  }).catch(e=>{V.pide=null;console.warn("pesadilla "+k+": "+e.message);}));
}
function pesViste(zm,k){eleCriatura(k);if(k!=="polillas")pesTrae(k);if(k==="horapunta")genteTrae();}
// al pelear conviene tenerlas todas listas: se piden de a una mientras se juega. En la intro no: las suyas ya vienen (introPrecarga) y el resto le quitaría cuadros a la huida
function pesPrecarga(){if(PESV.pre||!started||introActiva(INT.p))return;PESV.pre=1;let p=Promise.resolve();for(const k in PES_T)if(k!=="polillas")p=p.then(()=>pesTrae(k));p.then(genteTrae);}
function pesMonta(zm){
  const V=PESV.L[zm.v];if(!V||!V.listo)return false;
  const {raiz,h}=jefxEsqueleto(V.HU,V.ori);zm.g.add(raiz);zm.K={raiz,h,V,B:V.nom.map(n=>h[n])};return true;
}

/* ---- dibujo: antes de cada cuadro, la fila de huesos de cada una que se ve ---- */
const pesTonoDe=id=>0.05+(id*0.618034%1)*0.9;
// el color propio de cada hueso (pesadillas-pinta.js) va en la cuarta fila de su matriz, que no se usa
function pesTinte(D,o,n,T){for(let i=0;i<n;i++)for(let j=0;j<4;j++)D[o+i*16+j*4+3]=T?T[i*4+j]:1;}
// som: su sombra alcanza el cuadro que se dibuja (sombraNoLlega). Esas van primero en la lista, y al hacer la sombra se dibujan solo ellas (pesSolo)
function pesFila(V,d,tono,escribe,her,som=true){
  if(V.usa>=PESV.max)return;const L=CONFIG.mundo.lodPantalla,t=V.radio*camera.projectionMatrix.elements[5]/Math.max(d,0.01);let k=0;while(k<V.mallas.length-1&&t<L[k])k++;
  const D=V.tex.image.data,o=V.usa*(V.n*16+GOLPE_N*4);escribe(D,o);D.set(her||PES_SANA,o+V.n*16);if(V.k==="horapunta")genteEnOla(V,D,o);const m=V.mallas[k],u=m.userData,F=u.fila.array,i=m.geometry.instanceCount++,v=V.usa++ +tono;
  if(som){F[i]=F[u.som];F[u.som++]=v;}else F[i]=v;
}
function pesSolo(m){
  let n=0;m.onBeforeShadow=()=>{const g=m.geometry;n=g.instanceCount;if(m.visible&&m.userData.som<n&&m.userData.va)g.instanceCount=m.userData.som;};m.onAfterShadow=()=>{m.geometry.instanceCount=n;};
}
// matriz del hueso en el mundo, quitándole su lugar de reposo
function pesHuesoEn(D,o,M,p){for(let c=0;c<12;c++)if((c&3)<3)D[o+c]=M[c];for(let r=0;r<3;r++)D[o+12+r]=M[12+r]-M[r]*p[0]-M[4+r]*p[1]-M[8+r]*p[2];}
const pesSeVe=(x,z,r,L=PES.lejos)=>{const dx=x-camera.position.x,dz=z-camera.position.z,d=Math.hypot(dx,dz);return d<L&&(d<r||dx*PESV.dir.x+dz*PESV.dir.z>d*0.3)?d:-1;};
// cosas sueltas en la escena que siguen a un hueso {e, g, b}: van con él, sin su escala, y se van con su dueña
const _pgM=new THREE.Matrix4();
function pesPegados(){
  const L=PESV.pegados;if(!L.length)return;let n=0;
  for(const q of L){if(!enemies.includes(q.e)){scene.remove(q.g);q.g.traverse(o=>{if(o.isSprite)o.material.dispose();});continue;}L[n++]=q;
    const v=q.g.visible=q.e.g.visible&&pesSeVe(q.e.x,q.e.z,18,PES_T[q.e.pes.k].seVe)>=0;if(!v)continue;
    q.g.matrix.multiplyMatrices(q.b.parent.matrixWorld,_pgM.makeRotationFromEuler(q.b.rotation).setPosition(q.b.position));q.g.matrixWorldNeedsUpdate=true;}
  L.length=n;
}
function pesDibuja(){
  PES_NOCHE.value=NOC.k;
  camera.getWorldDirection(PESV.dir);const l=Math.hypot(PESV.dir.x,PESV.dir.z)||1;PESV.dir.x/=l;PESV.dir.z/=l;pesPrecarga();
  for(const k in PESV.L){const V=PESV.L[k];if(V.listo){V.usa=0;for(const m of V.mallas)m.geometry.instanceCount=m.userData.som=0;}}
  for(const e of enemies){
    const K=e.pes&&e.zm.K;if(!K||!K.V)continue;duermeVe(K.V.mt); // con una viva, aunque sea lejos, sus imágenes no duermen
    if(!e.g.visible)continue;const d=pesSeVe(e.x,e.z,18,PES_T[e.pes.k].seVe);if(d<0)continue;
    e.g.updateMatrixWorld(true);pesFila(K.V,d,K.tinte?0.1648:pesTonoDe(e.id||0),(D,o)=>{pesTinte(D,o,K.B.length,K.tinte);for(let i=0;i<K.B.length;i++)pesHuesoEn(D,o+i*16,K.B[i].matrixWorld.elements,K.V.ori[K.V.nom[i]]);if(K.sin)GOLPE.mocho(D,o,K);},e.zm.her,!sombraNoLlega(e));
  }
  for(const c of PESV.caidos){const d=pesSeVe(c.x,c.z,12);if(d>=0)pesFila(c.V,d,c.tono,(D,o)=>D.set(c.D,o),c.her);}
  for(const c of GOLPE.trozos){const d=pesSeVe(c.A.x,c.A.z,5);if(d>=0)pesFila(c.V,d,c.tono,(D,o)=>D.set(c.D,o),c.her);}
  if(PESV.extra)PESV.extra();pesPegados();METAL.upd();
  for(const k in PESV.L){const V=PESV.L[k];if(!V.listo)continue;if(V.usa)V.tex.needsUpdate=true;
    for(const m of V.mallas)if(m.userData.va=m.visible=m.geometry.instanceCount>0){m.userData.fila.needsUpdate=true;}} // va: con criaturas de verdad; en el ensayo de la intro se dibuja una de muestra, con su sombra
  pesSombras();
}

// sombra de contacto, para que no parezcan flotar (la del sol sola no alcanza a pegar los pies): una mancha chica bajo cada pie o mano, que se cierra al apoyar, y una tenue bajo el tronco, donde esté.
// Era un solo disco negro fijo en el centro: al irse el cuerpo con un golpe, los pies quedaban fuera de él y parecían en el aire
const _psM=new THREE.Matrix4();
// dónde toca el suelo cada pie en su lugar de reposo: y, cuánto queda en el aire la punta más baja · z, cuánto se corre del tobillo. Con un largo fijo, la sombra de La Sirena, que anda en puntillas, caía delante del pie y parecía flotar
function pesSuela(V,h){
  const S=V.suelas||(V.suelas={});if(S[h])return S[h];const g=V.geo,I=g.attributes.skinIndex,W=g.attributes.skinWeight,P=g.attributes.position,o=V.ori[h],de=i=>{for(let n=V.nom[i];n;n=V.HU[n]&&V.HU[n][0])if(n===h)return true;return false;},D=V.nom.map((n,i)=>de(i));let y=9,z=0,n=0;
  for(let v=0;v<P.count;v++){let m=0;for(let k=1;k<4;k++)if(W.getComponent(v,k)>W.getComponent(v,m))m=k;if(!D[I.getComponent(v,m)])continue;const q=P.getY(v);y=Math.min(y,q);if(q<o[1]*0.4){z+=P.getZ(v);n++;}}
  return S[h]={y:y<9?y:0,z:n?z/n-o[2]:0};
}
function pesSombras(){
  let S=PESV.som;
  if(!S){const c=mkCanvas(64,64),x=c.getContext("2d"),d=x.createRadialGradient(32,32,2,32,32,31);for(const [q,a] of [[0,1],[0.3,0.78],[0.55,0.42],[0.8,0.12]])d.addColorStop(q,`rgba(0,0,0,${CONFIG.golpes.sombra.tronco*a})`);d.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=d;x.fillRect(0,0,64,64);
    const g=new THREE.PlaneGeometry(2,2);g.rotateX(-Math.PI/2);S=PESV.som=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),PESV.max);S.frustumCulled=false;S.renderOrder=1;scene.add(S);}
  let i=0;const W=CONFIG.golpes.sombra,pies=[],pon=(x,y,z,r,g,k)=>{if(i<PESV.max)S.setMatrixAt(i++,_psM.makeRotationY(g).scale(_pvA.set(r*0.8,1,r*k)).setPosition(x,y+0.03,z));};
  for(const e of enemies)if(e.pes&&e.g.visible&&e.zm.K&&!(e.air>2)&&e.pes.acc!=="sube"&&pesSeVe(e.x,e.z,6)>=0&&pesSeVe(e.x,e.z,6)<45){
    const P=PESP[e.pes.k],h=e.zm.K.h,a=h[P.raiz],b=h[P.pecho],r=P.mancha||0.8,T=e.grande?2.2:1,sc=Math.hypot(...[4,5,6].map(i=>e.zm.K.raiz.matrixWorld.elements[i]));let x=e.x,z=e.z;
    for(const L of P.L){const q=h[L[2]];if(!q)continue;const o=q.matrixWorld.elements,n=e.zm.K.V.ori[L[2]][1],pata=L[3]!==null,y=o[13]-e.y-(pata?n*sc:W.mano*T),S_=pata?pesSuela(e.zm.K.V,L[2]):null,ad=S_?-S_.z*sc:0;if(y<W.alto*T)pies.push([o[12]-Math.sin(e.g.rotation.y)*ad,e.y,o[14]-Math.cos(e.g.rotation.y)*ad,W.pie*T*(1-0.75*clamp(y/(W.alto*T),0,1))]);}
    const B=e.zm.cue,mo=!P.L.length&&B&&B.pat&&!(B.ru>0.5); // las de City Point no tienen patas en la tabla: las pone el motor de las bestias, en unidades de 1/PLI_.PLI.E m
    if(mo){const E=PLI_.PLI.E;for(const q of B.pat){const y=Math.max(q.pos.y,q.hm.P.y-q.piv*1.3)/E-e.y;if(y<W.alto)pies.push([q.pos.x/E,e.y,q.pos.z/E,W.pie*1.15*(1-0.75*clamp(y/W.alto,0,1))]);}}
    if((P.L.length||mo)&&a&&b){const A=a.matrixWorld.elements,B=b.matrixWorld.elements;x=(A[12]+B[12])/2;z=(A[14]+B[14])/2;pon(x,e.y,z,r*W.ancho,e.g.rotation.y,P.largoM||1.1);}
    else pon(x,e.y,z,r,e.g.rotation.y,P.largoM||1.1);}
  S.count=i;S.visible=i>0;if(i)S.instanceMatrix.needsUpdate=true;
  // el muerto la lleva hueso por hueso, así tiene la forma del cuerpo: un disco bajo el pecho y otro en la cadera eran un hoyo negro
  let M=PESV.somM,n=0;const Z=CONFIG.golpes.muerto.sombra;
  if(!M){const c=mkCanvas(64,64),x=c.getContext("2d"),d=x.createRadialGradient(32,32,2,32,32,31);d.addColorStop(0,`rgba(0,0,0,${Z.fuerza})`);d.addColorStop(0.5,`rgba(0,0,0,${Z.fuerza*0.6})`);d.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=d;x.fillRect(0,0,64,64);
    const m=S.material.clone();m.map=new THREE.CanvasTexture(c);M=PESV.somM=new THREE.InstancedMesh(S.geometry,m,Z.max);M.frustumCulled=false;M.renderOrder=1;scene.add(M);}
  for(const c of PESV.caidos){const d=pesSeVe(c.x,c.z,6),C=c.V.cae;if(!(d>=0&&d<45)||c.hunde||!c.piso)continue;
    for(const i of C.ord){const a=C.eje[i][0];if(a<0||n>=Z.max||c.sin&&c.sin.has(i)||c.V.gr[i]<0.03)continue;const P=c.P,y=(P[i*3+1]+P[a*3+1])/2-c.piso[i]-c.V.gr[i];if(y>0.9)continue;
      const dx=P[a*3]-P[i*3],dz=P[a*3+2]-P[i*3+2],l=Math.hypot(dx,dz),r=(c.V.gr[i]*Z.ancho+Z.borde)*(1-0.6*clamp(y,0,0.9));M.setMatrixAt(n++,_psM.makeRotationY(Math.atan2(dx,dz)).scale(_pvA.set(r,1,r+l/2)).setPosition((P[i*3]+P[a*3])/2,c.piso[i]+0.03,(P[i*3+2]+P[a*3+2])/2));}}
  for(const [x,y,z,r] of pies)if(n<Z.max)M.setMatrixAt(n++,_psM.makeScale(r,1,r).setPosition(x,y+0.03,z));
  M.count=n;M.visible=n>0;if(n)M.instanceMatrix.needsUpdate=true;
}

/* ---- puntos débiles: esfera en un hueso [zona, hueso, corrimiento, radio] (PESP.<tipo>.debil) ---- */
const [_pvA,_pvB,_pvC,_pvD]=Array.from({length:4},()=>new THREE.Vector3());
function pesApunta(e,ox,oy,oz,dx,dy,dz){
  const K=e.zm.K,P=PESP[e.pes.k];if(!K||!P)return 0;let mejor=1e9,z=0;e.g.updateMatrixWorld(true);
  for(const [n,b,c,r] of P.debil){
    if(e.pes.k==="apretados"&&!(e.pes.x[1]&1<<n-1))continue;
    _pvA.fromArray(c).applyMatrix4(K.h[b].matrixWorld);const x=_pvA.x-ox,y=_pvA.y-oy,w=_pvA.z-oz,t=x*dx+y*dy+w*dz;
    if(t>0&&t<mejor&&x*x+y*y+w*w-t*t<r*r){mejor=t;z=n;}
  }
  return z;
}

/* ---- sonido ---- */
function pesOye(e,k,v=1,o){const q=v*clamp(1.15-Math.hypot(st.x-e.x,st.z-e.z,st.y-e.y-(e.air||0))/60,0,1);if(q<=0.03)return;
  if((k==="grunido"||k==="ruge"||k==="ataca")&&(pesVoz(e,"ataca",CONFIG.oido.voz.ataca*Math.min(o?.aviso?2.2:1.2,q))||k==="grunido"&&pesVoz(e,"caza",CONFIG.oido.voz.caza*Math.min(o?.aviso?2.2:1.2,q))))return;if(k!=="ataca")sfx(k,{v:q,en:e,...o});}
// cada una con su propia garganta (audio-eleven.js): "voz" cuando ronda, "caza" cuando te ve, "ataca", "dolor" y "muere". false: esa criatura no tiene.
// Dos del mismo tipo no hablan igual: cada una tiene su tono. Lo urgente le corta la palabra a lo que venía diciendo
function pesVoz(e,que,vol){
  const k=que+"_"+(e.pes?e.pes.k:"");if(SIN_DIBUJO||!AC||AUD_MUTED||efectosMudos)return false;if(!MUE.B[k]){if(e.pes)eleCriatura(e.pes.k);return false;}
  const t=AC.currentTime,m=e.zm,C=CONFIG.oido.voz,urge=que!=="voz"&&que!=="caza";if(t<(m.vozT||0)&&!(que==="muere"||urge&&!m.vozU))return true;
  if(m.son){m.son.g.gain.setTargetAtTime(0,t,0.04);try{m.son.s.stop(t+0.3);}catch(_){}m.son=null;}
  m.tono??=1+(Math.random()*2-1)*C.tono;MUE.son=null;audDesde(e,()=>mueToca(k,vol,0.05,undefined,m.tono));m.son=MUE.son;m.vozU=urge;m.vozT=t+(m.son?Math.min(urge?0.7:1.8,m.son.s.buffer.duration):0.45);return true;
}
let pesVozT=0; // la llama mueCuerpo (audio-muestras.js)
function pesVoces(dt){
  const O=CONFIG.oido.voz;pesVozT-=dt;
  for(const e of enemies){if(!e.pes||e.hp<=0||!e.zm)continue;const m=e.zm,caza=e.prov>0,d=Math.hypot(e.x-st.x,e.z-st.z,e.y-st.y);
    m.ronT=(m.ronT??2+Math.random()*O.cada[0])-dt;m.vioT=(m.vioT||0)-dt;const vio=caza&&!m.cazaba;m.cazaba=caza;if(d>O.lejos)continue;
    const cerca=clamp(1.15-d/O.lejos,0,1);
    if(vio&&m.vioT<=0&&pesVozT<=0.5){m.vioT=O.otraVez;pesVozT=O.entre;if(!pesVoz(e,"caza",O.caza*cerca))pesOye(e,"grunido",0.8);}
    else if(m.ronT<=0&&pesVozT<=0){m.ronT=O.cada[0]+Math.random()*(O.cada[1]-O.cada[0]);pesVozT=O.entre;if(!pesVoz(e,caza?"caza":"voz",(caza?O.caza*0.7:O.ronda)*cerca))pesOye(e,"grunido",0.55);}}
}
const PES_SON={
  apretados:{jalon:[["ruge",0.5],["plastico",0.8]],azote:[["ruge",0.8]],frenada:[["frenazo",1]],empujon:[["pisada",1.4],["ruge",0.4]]},
  atrasado:{amaga:[["skid",0.5],["grunido",0.5]],patea:[["grunido",0.7]],carga:[["grunido",1.2]],derrapa:[["skid",1],["escombro",0.4]],aturdido:[["martillazo",0.8],["grunido",0.5]],maletin:[["cruje",0.8]]},
  balon:{panza:[["grunido",1.1]],rebota:[["valvula",0.7],["plastico",1.2]],bote:[["gas",0.8]],aplasta:[["martillazo",1.2],["pisada",1.6]],silba:[["valvula",1]],abraza:[["grunido",0.7]],revienta:[["valvula",1.6]],cohete:[["valvula",2],["gas",1]]},
  sirena:{toma:[["inhalan",0.7]],llora:[["inhalan",0.6]],alza:[["inhalan",1]],grita:[["ruge",1.6],["grunido",1.2]]}, // sin el grito agudo (Matías, 2026-12-22): un bramido grave
  dearriba:{encoge:[["cruje",1]],brinca:[["grunido",1]],reves:[["cruje",1.1]],polvo:[["yeso",1.6]],cae:[["cruje",1]],arrastra:[["grunido",1],["plastico",0.8]],aterriza:[["pisada",1]],zarpa:[["ataca",0.8],["cruje",0.8]],trepa:[["cruje",0.5]]},
  jauria:{salta:[["grunido",1]],huye:[["grunido",0.4]]},
  polillas:{junta:[["aleteo",2]],flecha:[["ataca",1],["aleteo",1.6],["viento",0.8]],forma:[["aleteo",1.6]],envuelve:[["aleteo",1.6]],dispersa:[["aleteo",1]]},
  manoteo:{encoge:[["ataca",1.6],["monedas",0.7],["cruje",0.4]],brinca:[["ataca",1],["cut",0.6]],tintinea:[["monedas",1.4]],manotea:[["ataca",0.9],["cut",1]],huye:[["monedas",0.8]]}
};
function pesSuena(e){if(e.pes.acc==="sube")pesOye(e,"trepaMuro",1.1);const S=PES_SON[e.pes.k][e.pes.acc];if(!S)return;const av=PES.corta.includes(e.pes.acc)||e.pes.acc==="jalon"||e.pes.acc==="patea"||e.pes.acc==="carga",O=CONFIG.oido;
  if(av&&Math.hypot(st.x-e.x,st.z-e.z)<O.avisoCerca)audBaja(O.avisoBaja,0.7); // el aviso de ataque pasa por encima de la lluvia
  for(const [k,v] of S)av?pesOye(e,k,v*(muestraHay(k)?O.aviso:O.avisoCodigo[k]||O.aviso),{aviso:1}):pesOye(e,k,v);}

// El Atrasado se oye antes de verlo: el reloj que lleva en la muñeca. cada: segundos entre un golpe y otro
function pesTic(e,m,cada){const t=performance.now()/1000;if(t<(m.ticT||0))return;m.ticT=t+cada;m.tic=!m.tic;pesOye(e,"tictac",0.8,{tac:m.tic});}

/* ---- golpes y efectos ---- */
// el gas sale a presión por los dos lados del vástago, mientras dura, y sigue a la válvula
function pesGas(m,h,dt){
  m.gas-=dt;if(!h.val||efectosMudos||SIN_DIBUJO)return;m.gasN=(m.gasN||0)+dt*120;
  for(;m.gasN>=1;m.gasN--)for(const l of [-1,1]){_paV.set(l*0.09,0,-0.12).applyMatrix4(h.val.matrixWorld);puff(_paV.x,_paV.y,_paV.z,1,0xc9d39a,0.12,0.1,-0.5,0.2,POLVO);
    const p=parts[(pIdx-1)%PARTN];_paV.set(l,0.28+0.2*Math.random(),-0.1).transformDirection(h.val.matrixWorld).multiplyScalar(2.6+3.4*Math.random());p.vx+=_paV.x;p.vy+=_paV.y;p.vz+=_paV.z;p.tam=0.05+0.035*Math.random();}
}
function pesImpacto(e,zona){
  e.zm.gp=Math.min(1.4,(e.zm.gp||0)+(zona?0.5:0.2));e.zm.gl=Math.random()*2-1;
  if(e.pes.k==="polillas"){puff(e.x+Math.random()-0.5,e.y+1.2+Math.random(),e.z+Math.random()-0.5,5,0x8a8478,2,1,-0.4,0.9);return"plaf";}
  if(e.pes.k==="balon"&&zona){pesOye(e,"valvula",0.5);e.zm.gas=CONFIG.golpes.panzon.balon.gas;e.zm.gasN=4;if(e.zm.K&&e.zm.K.h)pesGas(e.zm,e.zm.K.h,0);return"clang";} // fierro contra fierro: se le escapa el gas (pesGas)
  return"hit";
}
function pesEstalla(o){
  puff(o.x,o.y,o.z,60,0xffb060,13,8,8,0.6);puff(o.x,o.y,o.z,44,0x5a5046,8,6,2,1.8);puff(o.x,o.y,o.z,26,SANGRE._?CONFIG.sangre.oscura:0x200808,9,8,14,1.2);
  arieteOye("boom",o.x,o.z,2);arieteOye("martillazo",o.x,o.z,1.2);const d=Math.hypot(st.x-o.x,st.z-o.z);st.shake=Math.max(st.shake||0,0.9*clamp(1.2-d/30,0,1));
  for(let i=0;i<8;i++){const g=i*0.785;SANGRE.salpica(o.x,o.y,o.z,Math.cos(g),0.2,Math.sin(g),1.2,CONFIG.sangre.oscura);}
}

/* ---- sin fuerzas: al morir, cada hueso es un punto que cae, unido a sus vecinos por distancias fijas ---- */
const PES_EXT=/^(th|kn|an|sh|el|wr|sb|eb|wb|[tfm]\d)/; // brazos y piernas: se doblan enteros. El tronco no: con la espalda de trapo el muerto quedaba hecho un ovillo
function pesUniones(HU,PU,ori,nom){
  const ix=Object.fromEntries(nom.map((n,i)=>[n,i])),pts=nom.map(n=>ori[n]),hijos=nom.map(()=>[]),tip=nom.map(()=>-1),L=[],x=nom.map(n=>n[0]==="x"); // x...: detalle que sigue a su padre
  nom.forEach((n,i)=>{const p=HU[n][0];if(p&&!x[i]){hijos[ix[p]].push(i);L.push([ix[p],i,1]);const a=HU[p][0];if(a&&!PES_EXT.test(n))L.push([ix[a],i,0.7,0.93]);}});
  for(const n in PU)if(n in ix){tip[ix[n]]=pts.length;L.push([ix[n],pts.length,1]);const p=HU[n][0];if(p)L.push([ix[p],pts.length,0.3]);pts.push(PU[n]);}
  const d=(a,b)=>Math.hypot(pts[a][0]-pts[b][0],pts[a][1]-pts[b][1],pts[a][2]-pts[b][2]);
  for(const H of hijos)for(let i=0;i<H.length;i++)for(let j=i+1;j<H.length;j++)L.push([H[i],H[j],1]);
  // hacia dónde apunta cada hueso (su hijo más lejano o su punta) y, si tiene varios hijos, un segundo punto para saber cómo gira
  const eje=nom.map((n,i)=>{const H=hijos[i].slice().sort((a,b)=>d(i,b)-d(i,a)),a=H.length?H[0]:tip[i];let b=-1,m=0.02;if(a>=0)for(const q of H)if(q!==a){const e=[0,1,2].map(k=>pts[a][k]-pts[i][k]),le=Math.hypot(...e)||1,v=[0,1,2].map(k=>pts[q][k]-pts[a][k]),p=(v[0]*e[0]+v[1]*e[1]+v[2]*e[2])/le,l=Math.sqrt(Math.max(0,v[0]**2+v[1]**2+v[2]**2-p*p)); /* lo que se aparta del eje */ if(l>m){m=l;b=q;}}return[a,b];});
  const pad=nom.map(n=>{let p=HU[n][0];while(p&&x[ix[p]])p=HU[p][0];return p?ix[p]:-1;}),hondo=i=>pad[i]<0?0:1+hondo(pad[i]),ord=nom.map((n,i)=>i).filter(i=>!x[i]).sort((a,b)=>hondo(a)-hondo(b)); // ord: el padre antes que el hijo
  return{pts,L:L.filter(l=>d(l[0],l[1])>0.01),R:pesTopes(nom,pad,x,d),eje,x,pad,ord};
}
// hasta dónde se dobla el cuerpo suelto: [a,b,mínimo,máximo] en metros, medidos parado y derecho. Desde la postura en que murió, el que cayó agachado quedaba tieso, y sin tope de cadera la rodilla se le iba al hombro
function pesTopes(nom,pad,x,d){
  const T=CONFIG.golpes.muerto,R=[],ext=i=>PES_EXT.test(nom[i]),raiz=i=>i>=0&&!x[i]&&ext(i)&&pad[i]>=0&&!ext(pad[i]),hijo=(i,q)=>nom.findIndex((n,j)=>pad[j]===i&&!x[j]&&q(j));
  nom.forEach((n,i)=>{const p=pad[i],a=p<0?-1:pad[p];if(x[i]||!ext(i)||a<0)return;const S=d(a,p)+d(p,i),b=d(a,i);R.push([a,i,Math.min(T.pliega*S,b),Math.max(T.estira*S,b)]);});
  const P=nom.map((n,i)=>i).filter(i=>raiz(i)&&nom[i].startsWith("th"));
  for(const m of P){const k=hijo(m,ext);if(k<0)continue;let t=pad[m],h;while((h=hijo(t,j=>!ext(j)&&/^(sp|ab|pe|pan)/.test(nom[j])))>=0)t=h;const l=d(m,k);
    if(t!==pad[m]){const S=d(t,m)+l,b=d(t,k);R.push([t,k,Math.min(T.cadera*S,0.9*b),9]);nom.forEach((n,s)=>{if(raiz(s)&&pad[s]===t){const c=d(m,s);R.push([m,s,c*T.tuerce[0],c*T.tuerce[1]]);}});}
    for(const o of P)if(o!==m&&pad[o]===pad[m]){R.push([k,o,Math.min(T.cruza*l,d(k,o)),9]);const q=hijo(o,ext);if(q>k)R.push([k,q,Math.min(T.junta,d(k,q)),9]);}}
  return R;
}
// a cuántos metros de su eje está la piel de cada hueso: con un mismo grosor para todos, el tronco se hundía en el suelo y los brazos quedaban en el aire
function pesGrosor(V,G){
  const g=V.geo,P=g.attributes.position.array,I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array,C=V.cae,D=V.nom.map(()=>[]);
  for(let v=0;v<P.length/3;v+=3){
    let m=v*4,s=0;for(let j=0;j<4;j++){s+=W[v*4+j];if(W[v*4+j]>W[m])m=v*4+j;}const i=I[m];if(C.x[i]||W[m]<s*0.5)continue;
    const o=C.pts[i],b=C.pts[C.eje[i][0]],q=[0,1,2].map(k=>P[v*3+k]-o[k]);if(b){const e=[0,1,2].map(k=>b[k]-o[k]),t=clamp((q[0]*e[0]+q[1]*e[1]+q[2]*e[2])/((e[0]**2+e[1]**2+e[2]**2)||1),0,1);for(let k=0;k<3;k++)q[k]-=e[k]*t;}
    D[i].push(Math.hypot(...q));}
  V.pelo={};for(const h of (PESP[V.k]||{}).cuelga||[]){const j=V.idx[h],a=[0,0,0];let n=0;for(let v=0;v<P.length/3;v++)for(let k=0;k<4;k++)if(I[v*4+k]===j&&W[v*4+k]>0){const w=W[v*4+k];n+=w;for(let q=0;q<3;q++)a[q]+=P[v*3+q]*w;}V.pelo[h]=a.map(q=>q/(n||1));} // el centro de lo que cuelga: hacia dónde cae
  return V.nom.map((h,i)=>{const p=G&&(G[h]??G[h[0]]);if(p)return p;const L=D[i].sort((a,b)=>a-b);return Math.max(/^ca/.test(h)?0.1:0.025,L.length>8?L[L.length>>1]*0.95:0.07);});
}
const [_pcQ,_pcR,_pcS]=Array.from({length:3},()=>new THREE.Quaternion()),_pcM=new THREE.Matrix4(),_pcN=new THREE.Matrix4(),_pcG=new THREE.Matrix4();
function pesBase(q,P,i,a,b){ // giro del hueso i según hacia dónde quedaron sus puntos
  _pvA.set(P[a*3]-P[i*3],P[a*3+1]-P[i*3+1],P[a*3+2]-P[i*3+2]).normalize();
  _pvB.set(P[b*3]-P[a*3],P[b*3+1]-P[a*3+1],P[b*3+2]-P[a*3+2]);_pvB.addScaledVector(_pvA,-_pvB.dot(_pvA)).normalize();
  return q.setFromRotationMatrix(_pcM.makeBasis(_pvB,_pvA,_pvC.crossVectors(_pvB,_pvA)));
}
// solo: el nombre del hueso de la única parte que cae (pesSeParte); la criatura sigue viva con lo demás
function pesCae(e,fuerza=1,solo){
  if(e.pes.k==="polillas")return polCae(e);
  const K=e.zm.K;if(!K||e.g.visible===false)return;const V=K.V,C=V.cae,n=V.n,N=C.pts.length;
  if(!solo&&e.jx!=="horapunta"&&e.zm.gol&&performance.now()-(e.tiroT||-1e9)<400)pesAnima(e,1/30); // el tiro que mata también lo dobla en el mismo cuadro, como a los vivos: caía desde la pose de antes del golpe y parecía que no le había dolido
  e.g.updateMatrixWorld(true);
  const c={V,sig:[],tono:K.tinte?0.1648:pesTonoDe(e.id||0),t:0,x:e.x,z:e.z,e:e.y,P:new Float64Array(N*3),Q:new Float64Array(N*3),D:new Float32Array(n*16),q0:[],s0:[],b0:[],d0:[],dq:V.nom.map(()=>new THREE.Quaternion()),quieto:0,acum:0,hunde:0};
  let hx=e.kx||0,hz=e.kz||0;if(Math.hypot(hx,hz)<0.5){const d=Math.hypot(e.x-st.x,e.z-st.z)||1;hx=(e.x-st.x)/d*3;hz=(e.z-st.z)/d*3;}
  const tiro=performance.now()-(e.tiroT||-1e9)<400?Math.min(10,e.tiroK*CONFIG.golpes.vuela):0;if(tiro){hx=e.tiroX;hz=e.tiroZ;}
  const l=Math.hypot(hx,hz)||1,f=Math.max(tiro,Math.min(l,7))/l*fuerza,ox=hx,oz=hz;hx*=f;hz*=f;const m=e.zm,wx=m.vx||0,wz=m.vz||0,alza=u0=>u0<0?0.7:G.sube,G=CONFIG.golpes.cae,u=tiro&&m.ult&&!solo?m.ult.i:-1;
  for(let i=0;i<n;i++){const M=K.B[i].matrixWorld,q=new THREE.Quaternion(),s=new THREE.Vector3();M.decompose(_pvA,q,s);c.P.set([_pvA.x,_pvA.y,_pvA.z],i*3);c.q0.push(q);c.s0.push(s);}
  pesTinte(c.D,0,n,K.tinte);
  for(let i=0;i<n;i++)if(C.x[i]){let p=K.B[i].parent;while(K.B.indexOf(p)<0||C.x[K.B.indexOf(p)])p=p.parent;c.sig.push([i,K.B.indexOf(p),new THREE.Matrix4().copy(p.matrixWorld).invert().multiply(K.B[i].matrixWorld)]);} // cabeza, dedos y telas: van pegados a su hueso
  for(const h in V.PU){const i=V.idx[h];if(i===undefined)continue;const t=C.eje[i][0]>=n?C.eje[i][0]:C.L.find(L=>L[0]===i&&L[1]>=n)?.[1];if(t===undefined)continue;
    const o=V.ori[h],p=V.PU[h];_pvA.set(p[0]-o[0],p[1]-o[1],p[2]-o[2]).applyMatrix4(K.B[i].matrixWorld);c.P.set([_pvA.x,_pvA.y,_pvA.z],t*3);}
  // el golpe entra en un punto y el resto lo sigue tirado por las uniones: se dobla ahí. Una velocidad pareja según la altura es justo el giro de una tabla
  const hy=u>=0?clamp((c.P[u*3+1]-e.y-(e.air||0))/e.h,0.3,1):0,empuja=a=>u<0?0.4+a:(G.mole[e.pes.k]||G.todo)+G.punto*Math.exp(-(((a-hy)/G.ancho)**2));
  const cede=!tiro?0:G.gatea[e.pes.k]||(e.grande?0:G.cede*clamp((G.bota-tiro)/2,0,1)); // con un tiro flojo se desploma; el que lo bota (la escopeta de cerca) se lo lleva por el aire
  c.pe=V.idx[PESP[e.pes.k].pecho];c.ra=V.idx[PESP[e.pes.k].raiz];c.grande=e.grande;
  for(let i=0;i<N;i++){const y=c.P[i*3+1]-e.y-(e.air||0),a=clamp(y/e.h,0,1.2),pu=solo?0.35+G.solo*(a-0.6):empuja(a),r=()=>(Math.random()-0.5)*1.4,ro=i<n&&V.nom[i].startsWith("kn")?-2.6/l*(0.6+0.8*Math.random()):0; // ro: las rodillas ceden hacia quien pegó; sin eso caía tieso como una tabla
    c.Q[i*3]=c.P[i*3]-(wx+hx*pu+ox*ro+r())/60;c.Q[i*3+1]=c.P[i*3+1]-(solo?-G.suelta:(a*a*alza(u)-cede*clamp(a*3,0,1))*fuerza+r()*0.6)/60;c.Q[i*3+2]=c.P[i*3+2]-(wz+hz*pu+oz*ro+r())/60;}
  c.L=C.L.map(([a,b])=>Math.hypot(c.P[a*3]-c.P[b*3],c.P[a*3+1]-c.P[b*3+1],c.P[a*3+2]-c.P[b*3+2]));
  let re=0,mu=0;C.L.forEach((q,j)=>{if(q[2]===1){const A=C.pts[q[0]],B=C.pts[q[1]];re+=c.L[j];mu+=Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2]);}});c.esc=mu?re/mu:1;
  c.R=C.R.map(([a,b])=>Math.hypot(c.P[a*3]-c.P[b*3],c.P[a*3+1]-c.P[b*3+1],c.P[a*3+2]-c.P[b*3+2])); // de dónde parte cada tope: entra de a poco, para que no salte
  for(let i=0;i<n;i++){const [a,b]=C.eje[i];c.b0.push(a>=0&&b>=0?pesBase(new THREE.Quaternion(),c.P,i,a,b).invert():null);c.d0.push(a>=0&&b<0?new THREE.Vector3(c.P[a*3]-c.P[i*3],c.P[a*3+1]-c.P[i*3+1],c.P[a*3+2]-c.P[i*3+2]).normalize():null);}
  PESV.caidos.push(c);if(PESV.caidos.length>26)PESV.caidos.shift();
  if(solo){const de=new Set();K.h[solo].traverse(o=>de.add(o));const r=V.idx[PESP[e.pes.k].raiz];c.her=m.her&&m.her.slice();c.sin=new Map();for(let i=0;i<n;i++)if(!de.has(K.B[i])&&i!==r)c.sin.set(i,r);GOLPE.arranca(c,K,solo);pesHuesosCaidos(c);}
  else{GOLPE.muere(e,c);pesHuesosCaidos(c);pegaMuere(e,c);CLAVO.muere(e,c);}
  const zancudo=G.zancudos.includes(e.pes.k);c.roza=zancudo?G.resbala:0.35;c.dobla=G.pliega[e.pes.k]||1; // cuánto lo frena el suelo: con las manos agarradas, los brazos largos sostenían el tronco como puntales
  if(tiro&&zancudo){const a=c.pe*3,b=c.ra*3,fx=c.P[a]-c.P[b],fz=c.P[a+2]-c.P[b+2],L=Math.hypot(fx,fz)||1; // en cuatro patas: los codos y las rodillas se le abren hacia afuera, que si no quedaba parado como mesa
    for(let i=0;i<n;i++)if(/^(el|kn|eb)/.test(V.nom[i])){const o=i*3,s=Math.sign((c.P[o]-c.P[b])*fz-(c.P[o+2]-c.P[b+2])*fx)||1,v=G.abre/60;c.Q[o]-=fz/L*s*v;c.Q[o+2]+=fx/L*s*v;c.Q[o+1]+=v*0.5;}}
  {const A=m.golAn,i=A?K.B.indexOf(A.b):-1;if(i>=0){const q=GOLPE.caido(c,c.sin&&c.sin.has(i)?solo?V.idx[solo]:c.pe:i);A.r.applyMatrix4(A.b.matrixWorld).applyMatrix4(_pcM.copy(q.b.matrixWorld).invert());A.b=q.b;}} // el chorro del balazo que lo mató cae con él: seguía atado al esqueleto escondido, y quedaba en el aire. Si el tiro le arrancó esa parte, va con el pecho
  {const i=solo?V.idx[solo]:c.pe,o=i*3;SANGRE.salpica(c.P[o],c.P[o+1],c.P[o+2],hx,0.4,hz,1.3,CONFIG.sangre.oscura,1,GOLPE.caido(c,i));} // sale del pecho del que cae y se va con él
}
// los Apretados se parten: el del medio cae muerto donde estaba (las mitades ya se corrieron a los lados). Lo llama pesAnima antes de esconderlo
function pesSeParte(e,m){
  const p=e.g.position,x=p.x,z=p.z;p.x=m.ax;p.z=m.az;pesCae(e,1,"toC");p.x=x;p.z=z;e.g.updateMatrixWorld(true);pesOye(e,"cruje",1.6);
}
// el velo de La Cortina choca con el cuerpo que tapa (V.tela, pesadillas-cortina-vista.js): p, los puntos de la tela · s, [hueso, hueso, radio]
function pesTela(c){
  const P=c.P,Q=c.Q,en=clamp((c.t-0.2)/0.6,0,1);if(!en)return; // de a poco, cuando ya va cayendo: de golpe, la tela lo sostenía
  for(const [a,b,r0] of c.V.tela.s){const r=r0*en,x=P[a*3],y=P[a*3+1],z=P[a*3+2],dx=P[b*3]-x,dy=P[b*3+1]-y,dz=P[b*3+2]-z,l=dx*dx+dy*dy+dz*dz||1;
    for(const i of c.V.tela.p){const o=i*3,px=P[o]-x,py=P[o+1]-y,pz=P[o+2]-z,u=clamp((px*dx+py*dy+pz*dz)/l,0,1),ex=px-dx*u,ey=py-dy*u,ez=pz-dz*u,d2=ex*ex+ey*ey+ez*ez;if(d2>=r*r)continue;
      const d=Math.sqrt(d2)||1e-4,f=(r-d)/d;P[o]+=ex*f;P[o+1]+=ey*f;P[o+2]+=ez*f;for(let q=0;q<3;q++)Q[o+q]+=(P[o+q]-Q[o+q])*0.3;}} // sobre el cuerpo la tela casi no resbala
}
function pesPasoCaido(c){
  const {P,Q}=c,C=c.V.cae,N=P.length/3,dt=1/60;let mov=0;
  for(let i=0;i<N;i++){
    if(C.x[i])continue;const o=i*3,x=P[o],y=P[o+1],z=P[o+2],vx=(x-Q[o])*0.985,vy=(y-Q[o+1])*0.985-9.8*dt*dt,vz=(z-Q[o+2])*0.985;
    Q[o]=x;Q[o+1]=y;Q[o+2]=z;P[o]=x+vx;P[o+1]=y+vy;P[o+2]=z+vz;
    if(!pointInBox(x,y+0.08,z,0)&&pointInBox(P[o],y+0.08,P[o+2],0.03)){P[o]=Q[o]=x;P[o+2]=Q[o+2]=z;}
  }
  if(c.V.k==="camilla"&&c.t<2.4&&Math.random()<0.5)for(let i=0;i<c.V.n;i++)if(/^[tm]\d/.test(c.V.nom[i])&&Math.random()<0.3){const f=(1-c.t/2.4)*0.05;P[i*3]+=(Math.random()-0.5)*f;P[i*3+1]+=Math.random()*f;P[i*3+2]+=(Math.random()-0.5)*f;} // las patas siguen pataleando un momento
  const T=CONFIG.golpes.muerto,en=clamp(c.t/T.entra,0,1);
  if(c.t>0.5)for(let i=0;i<c.V.n;i++){ // una rodilla o un codo parados en punta se vienen abajo hacia donde se inclinan; si no, quedaban de pie para siempre
    const a=C.pad[i],b=C.eje[i][0];if(C.x[i]||a<0||b<0||!PES_EXT.test(c.V.nom[i])||!PES_EXT.test(c.V.nom[a]))continue;const y=P[i*3+1]-c.piso[i]-(c.V.gr[i]||0.07);if(y<0.06||P[a*3+1]-c.piso[a]>0.35)continue;
    const dx=P[b*3]-P[a*3],dz=P[b*3+2]-P[a*3+2],l=Math.hypot(dx,dz)||1,x=-dz/l,z=dx/l,s=((P[i*3]-P[a*3])*x+(P[i*3+2]-P[a*3+2])*z)||(i&1?1:-1),f=Math.sign(s)*T.vuelca/3600;P[i*3]+=x*f;P[i*3+2]+=z*f;}
  for(let k=0;k<5;k++){
    for(let i=0;i<C.R.length;i++){const [a,b,m0,mx]=C.R[i],mn=m0*(mx<9?c.dobla:1),p=a*3,q=b*3,dx=P[q]-P[p],dy=P[q+1]-P[p+1],dz=P[q+2]-P[p+2],d=Math.hypot(dx,dy,dz)||1e-6,d0=c.R[i],lo=Math.min(mn*c.esc,lerp(d0,mn*c.esc,en)),hi=Math.max(mx*c.esc,lerp(d0,mx*c.esc,en));
      if(d>=lo&&d<=hi)continue;const f=(d-(d<lo?lo:hi))/d*0.3;P[p]+=dx*f;P[p+1]+=dy*f;P[p+2]+=dz*f;P[q]-=dx*f;P[q+1]-=dy*f;P[q+2]-=dz*f;}
    for(let i=0;i<C.L.length;i++){const [a,b,w,mn=0.75]=C.L[i],p=a*3,q=b*3,dx=P[q]-P[p],dy=P[q+1]-P[p+1],dz=P[q+2]-P[p+2],d=Math.hypot(dx,dy,dz)||1e-6,L=c.L[i];if(w<1&&d>L*mn&&d<L*1.05)continue;const f=(d-L)/d*0.5*w;P[p]+=dx*f;P[p+1]+=dy*f;P[p+2]+=dz*f;P[q]-=dx*f;P[q+1]-=dy*f;P[q+2]-=dz*f;}
    if(c.V.tela&&k%2===0)pesTela(c);
    for(let i=0;i<N;i++){if(C.x[i])continue;const o=i*3,s=c.piso[i]+(c.V.gr[i]||0.07);if(P[o+1]<s){P[o+1]=s;Q[o+1]=s;Q[o]+=(P[o]-Q[o])*c.roza;Q[o+2]+=(P[o+2]-Q[o+2])*c.roza;}}
  }
  for(let i=0;i<N*3;i++)if(!C.x[i/3|0])mov=Math.max(mov,Math.abs(P[i]-Q[i])); // los pegados a otro hueso no se mueven solos: contaban como movimiento y el muerto nunca se daba por quieto
  return mov;
}
const pesSueloDe=(x,y,z)=>{let m=groundYAt(x,z,y);for(const b of qBoxes(x-0.02,x+0.02,z-0.02,z+0.02))if(x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1&&b.y1<=y+0.25&&b.y1>m)m=b.y1;return m;};
function pesHuesosCaidos(c){
  const {V,P}=c;
  for(const i of V.cae.ord){
    const [a,b]=V.cae.eje[i],p=V.cae.pad[i],D=c.dq[i]; // D: cuánto giró desde que murió. Parte de lo que giró su padre (menos el manto, "v": cada tira caía por su lado): por su cuenta, el muslo no seguía a la cadera y la cintura quedaba torcida como un paño
    if(c.b0[i])pesBase(D,P,i,a,b).multiply(c.b0[i]);
    else{if(p>=0&&V.nom[i][0]!=="v")D.copy(c.dq[p]);else D.identity();if(c.d0[i])D.premultiply(_pcR.setFromUnitVectors(_pvB.copy(c.d0[i]).applyQuaternion(D),_pvA.set(P[a*3]-P[i*3],P[a*3+1]-P[i*3+1],P[a*3+2]-P[i*3+2]).normalize()));}
    _pcQ.copy(D).multiply(c.q0[i]);
    _pcM.compose(_pvA.set(P[i*3],P[i*3+1]-c.hunde,P[i*3+2]),_pcQ,c.s0[i]);pesHuesoEn(c.D,i*16,_pcM.elements,V.ori[V.nom[i]]);
    const Q=(PESP[V.k]||{}).cuelga;let giro=null;
    for(const s of c.sig)if(s[1]===i){_pcN.multiplyMatrices(_pcM,s[2]);
      if(Q&&Q.includes(V.nom[s[0]])){ // el pelo cae al suelo; pegado tal cual a la cabeza quedaba parado como un plumero. La punta sigue a la raíz
        if(!giro){const e=_pcN.elements,o=V.ori[V.nom[s[0]]],t=V.pelo[V.nom[s[0]]];_pvC.setFromMatrixPosition(_pcN);_pvA.set(t[0]-o[0],t[1]-o[1],t[2]-o[2]).transformDirection(_pcN);
          const L=Math.hypot(t[0]-o[0],t[1]-o[1],t[2]-o[2])*Math.hypot(e[0],e[1],e[2]),y=-clamp((e[13]+c.hunde-(c.piso?c.piso[i]:c.e)-0.03)/L,0,0.97),h=Math.sqrt(1-y*y);
          let x=_pvA.x,z=_pvA.z,l=Math.hypot(x,z);if(l<0.35&&p>=0){x+=(P[i*3]-P[p*3])*4;z+=(P[i*3+2]-P[p*3+2])*4;l=Math.hypot(x,z)||1;}
          _pcR.setFromUnitVectors(_pvA,_pvB.set(x/l*h,y,z/l*h).normalize());giro=(c.giro||(c.giro=new THREE.Matrix4())).makeTranslation(_pvC.x,_pvC.y,_pvC.z).multiply(_pcG.makeRotationFromQuaternion(_pcS.identity().slerp(_pcR,clamp(c.t/0.5,0,1)))).multiply(_pcG.makeTranslation(-_pvC.x,-_pvC.y,-_pvC.z));}
        _pcN.premultiply(giro);}
      pesHuesoEn(c.D,s[0]*16,_pcN.elements,V.ori[V.nom[s[0]]]);}
  }
  if(c.sin)GOLPE.mochoCaido(c);c.x=P[0];c.z=P[2];
}
function pesCaidos(dt){
  for(let i=PESV.caidos.length-1;i>=0;i--){
    const c=PESV.caidos[i],N=c.P.length/3;if(c.frena>0){c.frena-=dt;continue;}c.t+=dt; // frena: pegada-vista.js
    if(!c.quieto){
      c.piso=c.piso||new Float64Array(N);if((c.pisoT=(c.pisoT||0)-dt)<=0){c.pisoT=0.08;for(let q=0;q<N;q++)c.piso[q]=pesSueloDe(c.P[q*3],c.P[q*3+1],c.P[q*3+2]);}
      c.acum=Math.min(c.acum+dt,3/60);let m=1;while(c.acum>=1/60){c.acum-=1/60;m=pesPasoCaido(c);}
      pesHuesosCaidos(c);pegaCae(c);if(!c.ch&&c.t>0.7&&m<0.02){c.ch=1;SANGRE.charco(c.P[c.pe*3],c.P[c.pe*3+1],c.P[c.pe*3+2],c.grande?1.6:1);}if(c.t>4.5||c.t>1.2&&m<0.0022)c.quieto=1;
    }else if(c.t>9){c.hunde=(c.t-9)*0.35;pesHuesosCaidos(c);if(c.t>12)PESV.caidos.splice(i,1);}
  }
}
// sale frente a donde estés: ?pesadilla=<nombre>, jugando solo
function pesProbar(){
  const k=pesPide();if(!k||enRed)return;PES_PR.k=k;PES_PR.t=1.5;
  if(PES.nocturnas.includes(k)&&!/[?&]hora=/.test(location.search))toast("De noche se ven mejor: agrega &hora=23 a la dirección","#e8dcc0");
}
for(const k in PES_T)Object.assign(JEFX[k],{anima:pesAnima,impacto:pesImpacto,apunta:pesApunta,cae:pesCae,caidos:k==="apretados"?pesCaidos:()=>{},probar:pesProbar});

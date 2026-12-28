/* Metrorunners · js/juego/bestias-vista.js — La Prometida y El Portón en pantalla: bajan sus modelos, se arman, se mueven y se mueren.
   La que se ve no decide nada: repite a la que manda (bestias.js) con dónde va, qué patas levanta y qué ataque hizo. Jugando solo recibe lo mismo que por la red.
     modelos/bestias/<cual>.bin   lo escribe tools/blender/bestias/empaca.py: cabecera, geometría apretada y texturas webp. Baja al acercarse al Templo, de a pedazos para no trabar el juego
     detalle de cerca             cuatro baldosas (piel, carne, hueso, tela) pegadas al cuerpo en reposo por sus tres lados: no hay costuras ni se corren al caminar
     luces                        los puntos débiles brillan solos (sin luces de verdad: cambiaría la cuenta y recompilaría todo)
     muerte                       cae con BES_MUERE y se deshace en ceniza
   Avisos de ataque y polvo: bestias-marcas.js. Sonido: bestias-sonido.js.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const BEV={
  trozo:5,                 // ms por cuadro que se le dedica a armar el modelo
  sombra:135,              // m: más lejos no hace sombra
  luzAtras:-95,            // hasta dónde se estira hacia atrás la luz del sol: un cuerpo de 60 m queda por delante de ella
  bruma:0.78,borde:0.55,    // cuánta bruma la tapa (1: como a todo) y cuánta le ilumina el borde: que se lea la silueta entera desde lejos
  brillo:{luz:2.1,halo:0.34,haloTam:5},
  anillo:{de:"LDd41",a:"LDd42",en:.5,r:.8,g:.17,brilla:.75}, // en qué dedo, a qué altura y de qué tamaño (m)
  muere:{deshace:9,T:5},   // s después de morir en que empieza a deshacerse, y cuánto tarda
  detalle:{cuerpo:{k:.8},cabeza:{esc:1.7,k:.72},hoja_der:{k:.8},hoja_izq:{k:.8},rostro:{esc:2.6,k:.6},velo:{tela:1,k:.5}}
};
const BESM={}; // por bestia: {pide, listo, gr, huesos, mallas, luces, u, V}
const BES_DET={value:null};let besDetPide=null;
const besVistaT=()=>performance.now()/1000;
const besPausa=()=>new Promise(r=>requestAnimationFrame(()=>r()));
const besImagen=b=>createImageBitmap(b,{premultiplyAlpha:"none",colorSpaceConversion:"none"});

/* ---- bajar y armar ---- */
async function besBaja(u){const r=await fetch(u);if(!r.ok)throw Error(u+" "+r.status);return r;}
function besDetalle(){
  return besDetPide||(besDetPide=(async()=>{
    const I=await Promise.all([0,1,2,3].map(async i=>besImagen(await(await besBaja(`modelos/bestias/det${i}.jpg`)).blob()))),n=I[0].width,d=new Uint8Array(n*n*16),c=document.createElement("canvas");c.width=c.height=n;const x=c.getContext("2d",{willReadFrequently:true});
    for(let i=0;i<4;i++){x.drawImage(I[i],0,0);d.set(x.getImageData(0,0,n,n).data,i*n*n*4);I[i].close();await besPausa();}
    const t=new THREE.DataArrayTexture(d,n,n,4);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;BES_DET.value=t;return t;
  })().catch(e=>{besDetPide=null;throw e;}));
}
// la geometría viene por columnas: diferencias, bytes bajos y después altos. Se rehace cediendo el cuadro cada tanto
async function besAbre(k){
  const buf=await(await besBaja(`modelos/bestias/${k}.bin`)).arrayBuffer(),dv=new DataView(buf),n=dv.getUint32(4,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n)));let p=8+n;
  const geo=new Uint8Array(await new Response(new Blob([new Uint8Array(buf,p,H.geo)]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());p+=H.geo;
  if(geo.length!==H.geoN)throw Error(k+": geometría incompleta");
  const img=H.img.map(l=>{const b=new Blob([new Uint8Array(buf,p,l)],{type:"image/webp"});p+=l;return b;});
  let o=0,t0=performance.now();const cede=async()=>{if(performance.now()-t0>BEV.trozo){await besPausa();t0=performance.now();}};
  const col=async(n,f,dif=true)=>{let a=0;const lo=o,hi=o+n;o+=n*2;for(let i=0;i<n;){const m=Math.min(n,i+20000);for(;i<m;i++){const v=geo[lo+i]|geo[hi+i]<<8;f(i,dif?a=a+v&65535:v);}await cede();}};
  const mallas=[];
  for(const M of H.mallas){
    const n=M.v,P=new Float32Array(n*3),N=new Int16Array(n*4),U=new Uint16Array(n*2),S=new Float32Array(n*4),W=new Uint16Array(n*4);
    for(let c=0;c<3;c++){const a=M.min[c],e=(M.max[c]-a)/65535;await col(n,(i,v)=>{P[i*3+c]=a+v*e;});}
    const X=new Float32Array(n);await col(n,(i,v)=>{X[i]=(v<<16>>16)/2047;});
    await col(n,(i,v)=>{const y0=(v<<16>>16)/2047,x0=X[i],z=1-Math.abs(x0)-Math.abs(y0);let x=x0,y=y0;if(z<0){x=(1-Math.abs(y0))*(x0<0?-1:1);y=(1-Math.abs(x0))*(y0<0?-1:1);}const l=32767/(Math.hypot(x,y,z)||1);N[i*4]=x*l;N[i*4+1]=y*l;N[i*4+2]=z*l;});
    for(let c=0;c<2;c++)await col(n,(i,v)=>{U[i*2+c]=v;});
    for(let c=0;c<4;c++)await col(n,(i,v)=>{S[i*4+c]=v;});
    for(let c=0;c<4;c++)await col(n,(i,v)=>{W[i*4+c]=Math.round(v*65535/1023);});
    const g=new THREE.BufferGeometry(),A=(a,t,m)=>new THREE.BufferAttribute(a,t,m);
    g.setAttribute("position",A(P,3));g.setAttribute("normal",A(N,4,true));g.setAttribute("uv",A(U,2,true));g.setAttribute("skinIndex",A(S,4));g.setAttribute("skinWeight",A(W,4,true));
    if(M.c){const C=new Uint16Array(n*4).fill(65535);for(let c=0;c<3;c++)await col(n,(i,v)=>{C[i*4+c]=v;});g.setAttribute("color",A(C,4,true));}
    const Z=new Uint32Array(M.i),alto=o+M.i*2;await col(M.i,(i,v)=>{Z[i]=v;},false);await col(M.i,(i,v)=>{Z[i]|=v<<16;},false);
    let top=-1;for(let i=0;i<M.i;i++){const v=top+1-Z[i];Z[i]=v;if(v>top)top=v;}await cede();
    g.setIndex(A(Z,1));mallas.push({n:M.n,mat:M.mat,g});
  }
  return{H,mallas,img};
}

/* ---- materiales ---- */
// se deshace: come el cuerpo por manchas, con el borde en brasa. bMue: 0 entera, 1 nada
const BES_COME=`{float mr=bRuido(vBes*.55)*.62+bRuido(vBes*2.3)*.38,mq=bMue*1.12-.06;if(mr<mq)discard;totalEmissiveRadiance+=vec3(1.7,.42,.07)*smoothstep(mq+.055,mq,mr)*step(.001,bMue);}`;
const BES_RUIDO=`uniform float bMue;varying vec3 vBes;float bH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float bRuido(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(bH(i),bH(i+vec3(1,0,0)),f.x),mix(bH(i+vec3(0,1,0)),bH(i+vec3(1,1,0)),f.x),f.y),mix(mix(bH(i+vec3(0,0,1)),bH(i+vec3(1,0,1)),f.x),mix(bH(i+vec3(0,1,1)),bH(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
function besComun(s,U,borde=1){
  s.uniforms.bMue=U.mue;s.vertexShader="varying vec3 vBes;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvBes=position;");
  s.fragmentShader=BES_RUIDO+s.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n"+BES_COME)
    .replace("#include <opaque_fragment>",`#ifdef USE_FOG
outgoingLight+=pow(fogColor,vec3(2.2))*pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.5)*${(BEV.borde*borde).toFixed(2)};
#endif
#include <opaque_fragment>`).replace("#include <fog_fragment>",THREE.ShaderChunk.fog_fragment.replace("fogDensity*fogDensity",`fogDensity*fogDensity*${(BEV.bruma*BEV.bruma).toFixed(3)}`).replace(" gl_FragColor.rgb=nieMundo",(U.techo?` fogFactor=min(fogFactor,${TV_NIEBLA.toFixed(2)});gl_FragColor.rgb*=1.-.55*fogFactor*smoothstep(.15,.35,fogColor.g);\n`:"")+" gl_FragColor.rgb=nieMundo")); // techo: El Portón se pierde en la bruma lo mismo que el Templo que abraza (tvNiebla), ni más ni menos que su figura de lejos
}
// el canal azul del mapa de aspereza dice de qué está hecho cada punto: 0 piel, 0,5 carne, 1 hueso
function besConDetalle(s,o){
  s.uniforms.det=BES_DET;if(o.tela)s.fragmentShader=s.fragmentShader.replace("#include <normal_fragment_begin>","vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;");
  s.vertexShader="varying vec3 vR,vRN;varying mat3 vEj;\n"+s.vertexShader.replace("#include <skinnormal_vertex>","#include <skinnormal_vertex>\nvR=position;vRN=normal;vEj=normalMatrix*mat3(skinMatrix);");
  s.fragmentShader="uniform mediump sampler2DArray det;varying vec3 vR,vRN;varying mat3 vEj;\n"+s.fragmentShader
  .replace("#include <map_fragment>",`#include <map_fragment>
${o.tela?"diffuseColor.rgb*=.62;":""}vec3 dG=vec3(0.);float dC=.5,dM=0.,dW=1.;{
${o.tela?"float cp=3.;":"dM=texture2D(metalnessMap,vMetalnessMapUv).b;float cp=dM<.25?0.:dM<.75?1.:2.;dW=smoothstep(0.,.07,min(abs(dM-.25),abs(dM-.75)));"}
vec3 n=normalize(vRN),b=abs(n);b=b*b*b;b/=b.x+b.y+b.z;vec2 E=${o.tela?"vec2(.42,.08)":"(cp>1.5?vec2(.17,.61):cp>.5?vec2(.20,.67):vec2(.125,.47))"}*${(o.esc||1).toFixed(2)};
vec3 p=vR*E.x,q=vR*E.y+.37,x=texture(det,vec3(p.zy,cp)).xyz,y=texture(det,vec3(p.xz,cp)).xyz,z=texture(det,vec3(p.xy,cp)).xyz,x2=texture(det,vec3(q.zy,cp)).xyz,y2=texture(det,vec3(q.xz,cp)).xyz,z2=texture(det,vec3(q.xy,cp)).xyz;
dC=dot(b,vec3(x.z,y.z,z.z))*.6+dot(b,vec3(x2.z,y2.z,z2.z))*.4;x=x*2.-1.+(x2*2.-1.)*.6;y=y*2.-1.+(y2*2.-1.)*.6;z=z*2.-1.+(z2*2.-1.)*.6;
dG=b.x*vec3(0.,x.y,x.x)+b.y*vec3(y.x,0.,y.y)+b.z*vec3(z.x,z.y,0.);dG-=n*dot(dG,n);dC=mix(.5,dC,dW);dG*=dW;
diffuseColor.rgb*=mix(vec3(1.),${o.tela?"vec3(.3+1.5*dC)":"cp>1.5?vec3(.15+1.75*dC,.10+1.80*dC,.02+1.88*dC):cp>.5?vec3(.35+1.35*dC,.2+1.6*dC,.2+1.6*dC):vec3(.22+1.62*dC,.17+1.67*dC,.13+1.71*dC)"},dW);}`)
  .replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(.5-dC)*.45,.14,1.);")
  .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>\nnormal=normalize(normal+vEj*dG*${(o.k||.75).toFixed(2)});`)
  .replace("#include <aomap_fragment>",`#include <aomap_fragment>
${o.tela?"":"{float oc=smoothstep(.12,.75,texture2D(metalnessMap,vMetalnessMapUv).r);reflectedLight.directSpecular*=oc;reflectedLight.indirectSpecular*=oc;reflectedLight.directDiffuse*=mix(.55,1.,oc);}"}`);
}
// el viento lo pone la cadena, que mueve el pelo entero (bestia-marcha.js). Aquí cada mecha solo se separa un poco de sus vecinas, despacio y parejo de la raíz a la punta
function besMece(s,U){s.uniforms.bT=U.t;s.vertexShader="uniform float bT;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
{float a=color.b*.34,f=color.r*6.283;transformed.x+=a*sin(bT*.8+f-color.b*1.4);transformed.z+=a*sin(bT*.63+f*1.7-color.b*1.1);}`);}
function besMaterial(k,n,m,tx,U){
  const T=i=>i>=0?tx[i]:null;let x;
  if(n.startsWith("luz_")){x=new THREE.MeshStandardMaterial({color:new THREE.Color(...m.base),roughness:m.asp,vertexColors:true,emissive:0xffffff,emissiveIntensity:BEV.brillo.luz});
    x.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor.rgb*vColor.rgb*1.35;");besComun(s,U);};x.customProgramCacheKey=()=>"besLuz"+k;return x;}
  x=new THREE.MeshStandardMaterial({map:T(m.col),normalMap:T(m.rel),roughnessMap:T(m.mat),metalnessMap:T(m.mat),roughness:m.asp,metalness:0,side:m.corte?THREE.DoubleSide:THREE.FrontSide,alphaTest:m.corte||0});
  const D=BEV.detalle[n];
  x.onBeforeCompile=s=>{
    // pelo: la normal ya apunta hacia afuera por los dos lados de la tira; la raíz se deshilacha y el brillo corre a lo largo de la hebra
    // color de vértice: fase, tono y cuánto la mece el viento. De lejos la hebra es más fina que un punto: se engruesa para que el pelo no se transparente
    if(n==="pelo"){besMece(s,U);besCara(s,k,m.hu);s.fragmentShader=s.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
{vec2 q=vMapUv*vec2(1024.,2048.);float l=max(0.,.5*log2(max(dot(dFdx(q),dFdx(q)),dot(dFdy(q),dFdy(q)))));diffuseColor.a=min(1.,diffuseColor.a*(1.+.32*l))*(1.-smoothstep(.7,.96,q.y/2048.)*min(1.,l*.4));diffuseColor.a*=smoothstep(vColor.g*.02,vColor.g*.02+.012,vMapUv.y);diffuseColor.rgb*=1.+1.3*vColor.g*vColor.g;}`).replace("#include <color_fragment>","").replace("#include <lights_physical_fragment>","#include <lights_physical_fragment>\nmaterial.roughness=max(material.roughness,.6);material.specularColorBlended*=.3;material.specularF90*=.12;").replace("#include <normal_fragment_begin>","vec3 normal=normalize(vNormal);\nvec3 nonPerturbedNormal=normal;float faceDirection=1.;");}
    if(n==="velo"){besMece(s,U);s.fragmentShader=s.fragmentShader.replace("#include <color_fragment>","");}
    if(D)besConDetalle(s,D);
    if(n==="cuerpo"){s.uniforms.res=U.res;s.uniforms.pec=U.pec;s.vertexShader="uniform float res;uniform vec4 pec;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n{vec3 q=(position-pec.xyz)/pec.w;transformed+=q*vec3(1.,.5,.6)*res*exp(-dot(q,q)*1.6);}");}
    besComun(s,U,n==="pelo"?.3:1);};
  if(n==="pelo"||n==="velo")x.vertexColors=x.alphaToCoverage=true;x.customProgramCacheKey=()=>"bes_"+n+k;return x;
}
function besTrae(k){
  const m=BESM[k]||(BESM[k]={k});if(m.pide)return m.pide;
  return m.pide=(async()=>{
    const [A]=await Promise.all([besAbre(k),besDetalle()]),{H,mallas,img}=A,E=BES_HUESOS[k],U=m.u={techo:k==="porton",t:{value:0},mue:{value:0},res:{value:0},pec:{value:new THREE.Vector4(...(E.pecho||[0,57,-8,13]))}};
    const usa=new Map();for(const q of H.mats)for(const c of ["col","rel","mat"])if(q[c]>=0)usa.set(q[c],c);
    const tx=[];for(const [i,c] of usa){const t=tx[i]=new THREE.Texture(await besImagen(img[i]));t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=c==="col"?THREE.SRGBColorSpace:THREE.NoColorSpace;t.anisotropy=8;t.needsUpdate=true;await besPausa();renderer.initTexture(t);}
    await besPausa();renderer.initTexture(BES_DET.value);
    const h=m.huesos={},R={};for(const [n,p,x] of E.H){const b=h[n]=new THREE.Bone();b.name=n;R[n]=x;if(p){const a=R[p];b.position.set(x[0]-a[0],x[1]-a[1],x[2]-a[2]);h[p].add(b);}else b.position.set(...x);}
    const gr=m.gr=new THREE.Group();gr.name="bestia_"+k;gr.add(h[E.H[0][0]]);
    const es=new THREE.Skeleton(H.huesos.map(n=>h[n]),H.huesos.map(n=>new THREE.Matrix4().makeTranslation(-R[n][0],-R[n][1],-R[n][2])));m.mallas=[];m.luces=[];
    for(const q of mallas){const o=new THREE.SkinnedMesh(q.g,besMaterial(k,q.n,{...H.mats[q.mat],hu:H.huesos},tx,U));o.name="bes_"+q.n;o.bind(es,new THREE.Matrix4());o.boundingSphere=m.bola||(m.bola=new THREE.Sphere(new THREE.Vector3(),85));o.receiveShadow=true;
      if(q.n.startsWith("luz_"))m.luces.push({o,n:q.n.slice(4)});else{o.castShadow=true;o.userData.som=1;if(o.material.alphaTest>0)o.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:o.material.map,alphaTest:.4,side:THREE.DoubleSide});
        if(q.n==="pelo"||q.n==="velo"){o.customDepthMaterial.vertexColors=true;o.customDepthMaterial.onBeforeCompile=s=>{besMece(s,U);if(q.n==="pelo")besCara(s,k,H.huesos);};o.customDepthMaterial.customProgramCacheKey=()=>"besSom_"+q.n+(q.n==="pelo"?k:"");}}
      gr.add(o);m.mallas.push(o);}
    if(k==="zancuda")m.anillo=besAnillo(h,R);
    for(const l of m.luces){const L=E.luz[l.n],a=R[L.hueso];l.p=L.p;const s=l.s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff5a1c,transparent:true,opacity:BEV.brillo.halo,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));s.position.set(L.p[0]-a[0],L.p[1]-a[1],L.p[2]-a[2]);s.scale.setScalar(L.r*BEV.brillo.haloTam);h[L.hueso].add(s);}
    while(!BES_S.listo)await besPausa();besMarcas();gr.visible=false;scene.add(gr);await besPausa();await programas(gr);m.listo=true;
  })().catch(e=>{m.pide=null;m.falla=(m.falla||0)+1;console.warn("bestias: "+e.message);});
}
// el anillo de compromiso de La Prometida: le quedó puesto, y creció con ella. Lo único que brilla en esa mano
function besAnillo(h,R){
  const a=new THREE.Vector3(...R[BEV.anillo.de]),d=new THREE.Vector3(...R[BEV.anillo.a]).sub(a),A=BEV.anillo,m=new THREE.MeshStandardMaterial({color:0xffc65a,roughness:.22,metalness:.55,emissive:0x8a5200,emissiveIntensity:A.brilla}),o=new THREE.Mesh(new THREE.TorusGeometry(A.r,A.g,12,36),m);
  const p=new THREE.Mesh(new THREE.OctahedronGeometry(A.g*2.1,1),new THREE.MeshStandardMaterial({color:0xf4fbff,roughness:.05,metalness:.1,emissive:0xbfd6e6,emissiveIntensity:.5}));p.position.y=A.r+A.g*1.4;o.add(p);
  o.position.copy(d).multiplyScalar(A.en);const z=d.normalize(),y=new THREE.Vector3(0,1,0).addScaledVector(z,-z.y).normalize();o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z),y,z));o.castShadow=true;h[A.de].add(o);return o;
}
const besLista=k=>!!(BESM[k]&&BESM[k].listo);

/* ---- la que se ve ---- lo mismo que necesita besTiro, y lo que mira el dibujo ---- */
class BesVista{
  constructor(k,m,o,atras){
    this.k=k;this.m=m;this.id=o.i;this.luz=BES_HUESOS[k].luz;this.C=BES[k];this.codos={};for(const n in this.luz)if(n.startsWith("codo"))this.codos[n]={roto:false};this.v3=new THREE.Vector3();this.vB=new THREE.Vector3();this.H=[];this.t=0;this.fase=1;this.pelea=this.caida=this.fin=false;this.carga=this.apaga=0;this.fl={};
    const f=o.f,al=this.arriba=!!(o.s[1]&32),b=this.b=new Bestia(THREE,m.huesos,BES_CUERPO[k](BES_HUESOS[k].H),{sigue:true,suelo:al?besTecha:besSuelo,tapa:al?besTecha:besTapa,x:f[0],z:f[1],rumbo:f[2]});if(al)besSube(b);if(o.c&&!atras)b.arma(o.c);
    b.alPisar=(P,g)=>besPisa(this,P,g);b.alPegar=(P,M)=>besPega(this,P,M);this.recibe(o,true);b.mueve(1/60,{});
  }
  punto(h,p,o){return BestiaPelea.prototype.punto.call(this,h,p,o||this.v3);}
  zona(n,o){const l=this.luz[n];return this.punto(l.hueso,l.p,o);}
  frente(){return this.zona(this.k==="porton"?"rostro":"boca",this.vB);}
  recibe(o,primero){
    const ad=enRed?Math.min(.3,red.med.ida/1000):0,b=this.b;this.tP=o.t;
    if(!primero)b.pon(o.f,ad);else b.pon(o.f,0);
    const [f,q,r]=o.s;this.fase=f;this.pelea=!!(q&1);this.carga=q&2?1:0;this.apaga=q&4?1:0;this.caida=!!(q&8);this.duerme=b.sueno=!!(q&16);let i=0;for(const n in this.codos)this.codos[n].roto=!!(r&1<<i++);
    for(const [t,n,...a] of o.e||[]){const edad=Math.max(0,o.t-t)+ad;if(n==="H")besPeligro(this,a,edad);else if(n==="X")besQuita(this,a);else if(n==="E")besSuceso(this,a,edad);else{b.evento(n,a,edad);if(n==="g")this.fl[a[0]]=0;}}
  }
  mueve(dt){
    const b=this.b,m=this.m;this.t+=dt;b.mueve(dt,{});m.u.t.value=this.t%3600;m.u.res.value=(b.res||0)*(.55+b.hon*.95);
    {const r=b.res>-.4;if(r&&!this.inspira&&this.duerme)besSuena(this,"ronca",{});this.inspira=r;} // ronca cuando se le hinchan las costillas
    m.bola.center.set(b.x,b.cen.y,b.z);if(m.anillo)m.anillo.visible=m.u.mue.value<.3;const c=camera.position,d=Math.hypot(c.x-b.x,c.z-b.z);this.d=d;m.gr.visible=true;
    for(const o of m.mallas)if(o.userData.som)o.castShadow=d<BEV.sombra&&m.u.mue.value<.35;
    const viva=!this.fin,B=BEV.brillo;
    for(const l of m.luces){const roto=this.codos[l.n]&&this.codos[l.n].roto;let f=.86+.14*Math.sin(this.t*1.7+l.p[0])+.05*Math.sin(this.t*7.1+l.p[1]);
      if(this.fl[l.n]!==undefined){f+=2.6*Math.exp(-this.fl[l.n]*3.2);if((this.fl[l.n]+=dt)>3)delete this.fl[l.n];}
      if(this.carga&&(l.n==="boca"||l.n==="rostro"))f*=1.9+.5*Math.sin(this.t*16);if(roto)f=.1;if(this.apaga||this.duerme)f=0;if(!viva)f=Math.max(0,.6-this.tM*.12)*f;
      l.v=(l.v??f)+(f-(l.v??f))*Math.min(1,dt*14);l.o.material.emissiveIntensity=B.luz*l.v;l.s.material.opacity=B.halo*l.v;l.s.visible=l.v>.02;}
  }
}
// llega un envío de la que manda (del servidor, o de la misma partida si se juega solo)
function besRecibe(k,o){
  const m=BESM[k];if(!m||!m.listo||!BES_S.listo){if(m||BESM[k])(BESM[k].espera=true);return;}
  let V=m.V;if(!V||V.id!==o.i){if(V)besQuitaTodo(V);m.u.mue.value=0;m.gr.position.y=0;m.cae=null;V=m.V=new BesVista(k,m,o,m.espera);m.espera=false;}
  else if(!V.fin)V.recibe(o);
}
const BES_YO={};
function besLocal(e){const o=besVer(e.jx,[e],BES_YO);if(o)besRecibe(e.jx,o);}
const besMira=k=>{const V=BESM[k]&&BESM[k].V;return V&&!V.fin?V:null;};
function besAnima(e,dt){const V=besMira(e.jx);if(!V)return;V.e=e;V.mueve(dt);besPeligros(V,dt);}

/* ---- le pegan ---- */
const _beH=new THREE.Vector3();
function besImpacto(e,zona){
  const V=besMira(e.jx),n=BES_ZONAS[e.jx][zona]||"cuerpo";if(!V||n==="cuerpo"||n==="mano")return"hit";
  V.fl[n]=Math.min(V.fl[n]??9,.35);const p=V.zona(n,_beH);puff(p.x,p.y,p.z,10,0xff6a2a,9,4,12,.5);puff(p.x,p.y,p.z,5,0x3a1410,6,2,14,.8);return"hit";
}

/* ---- morir ---- */
function besCae(e){
  const k=e.jx,m=BESM[k],V=m&&m.V;if(!V||V.fin)return;V.fin=true;V.tM=0;besQuita(V,[0,0]);const b=V.b;if(b.F){b.F.v=b.F.w=0;b.F.anda=false;}b.suelta();b.clava=true;b.ojo=null;b.pesa=7;m.cae=BES_MUERE[k].map(q=>q.slice());V.eM=e;besSuena(V,"vence",{});
}
function besMuriendo(V,dt){
  const m=V.m,b=V.b,D=BEV.muere;V.tM+=dt;let t=0;
  m.cae.forEach((q,i)=>{t+=q[0];if(!q.ya&&V.tM>=t){q.ya=true;for(const n in b.post)if(n==="boca"||n==="reza")delete b.post[n];else b.post[n]=0;Object.assign(b.post,q[1]);b.brio=q[2];if(i)V.golpea=V.tM+1.1;}});
  if(V.golpea&&V.tM>V.golpea){V.golpea=0;besSuceso(V,["tierra",b.x,b.z,2.6],0);}
  V.mueve(dt);const u=clamp((V.tM-D.deshace)/D.T,0,1);m.u.mue.value=u;
  if(u>0&&u<.95&&Math.random()<dt*40){const h=b.H[(Math.random()*b.H.length)|0].P;besPolvoA(h.x+simVis(6),h.y+simVis(4),h.z+simVis(6),simVis(3),2+Math.random()*3,simVis(3),2.5,2.6);}
  if(u>=1){m.gr.visible=false;m.V=null;m.cae=null;m.u.mue.value=0;}
}
const simVis=k=>(Math.random()*2-1)*k;
function besQuitaTodo(V){besQuita(V,[0,0]);V.m.gr.visible=false;if(V.m.V===V)V.m.V=null;}
function besBorra(e){const m=BESM[e.jx];if(m&&m.V&&!m.V.fin&&(m.V.e===e||m.V.id===e.id||!enRed))besQuitaTodo(m.V);BES_YO.besV?.delete(e.jx);}

/* ---- cada cuadro ---- */
let besLuzLarga=false,besPrimera=false;
function besCuadro(dt){
  if(!started||!MAIPU_REAL_ON)return;
  besLejosPaso(dt);const intro=typeof introActiva==="function"&&introActiva(MISR.intro),d=Math.hypot(st.x-BES_CEN.x,st.z-BES_CEN.z);
  if(!intro&&d<BEC.precarga&&!st.pm&&location.protocol!=="file:"){
    besSueloPaso(3);
    for(const k of BES_K){const m=BESM[k];if(!(m&&m.pide)&&!(m&&m.falla>2)){besTrae(k);break;}if(!m.listo)break;}
  }
  let cerca=false;for(const k of BES_K){const V=BESM[k]&&BESM[k].V;if(!V)continue;if(V.fin)besMuriendo(V,dt);if(V.d<BEV.sombra)cerca=true;}
  if(cerca!==besLuzLarga){besLuzLarga=cerca;const c=sunL.shadow.camera;c.near=cerca?BEV.luzAtras:1;c.updateProjectionMatrix();SOMBRAS.clave="";}
  besMarcasPaso(dt);
}
// ?jefe=zancuda, ?jefe=porton y ?jefe=bestias (las dos, tranquilas): frente al Templo, con armas. Nada de eso se guarda
function besProbar(){
  if(enRed||!started)return;const n=jefePide();AVZ.prueba=n;
  for(const e of enemies.slice())if(e.bes)removeEnemy(e);BES_SOLO.bes=null;for(const k of BES_K)besTrae(k);
  st.hp=hpMax();st.en=enMax();st.invuln=2;const {x,y,z}=BEC.pruebaEn,b=enMano();respawnAt(x,y,z,Math.PI/2);
  if(b){darBotin(b,ARI.prueba);for(const id in CONFIG.municion)if(Object.values(ARMAS).some(w=>w.mun===id&&b.quantity(Object.keys(ARMAS).find(k=>ARMAS[k]===w))>0))darBotin(b,{[id]:CONFIG.municion[id].limite});}
}
for(const k of BES_K)Object.assign(JEFX[k],{anima:besAnima,impacto:besImpacto,cae:besCae,borra:besBorra,probar:besProbar});
JEFX.zancuda.caidos=besCuadro;JEFX.bestias.probar=besProbar;

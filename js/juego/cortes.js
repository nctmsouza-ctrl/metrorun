/* Metrorunners · js/juego/cortes.js — el corte de pelo de la gente: láminas con foto de hebras de verdad (MakeHuman, CC0), en vez del casco macizo que traían los modelos.
   - cortePide(id): baja el corte que le toca (CONFIG.caras.corte). cortePone(g,id): lo calza en la cabeza ya deformada de la persona, lo aprieta bajo gorros, capuchas y correas, y saca el casco viejo de la malla completa (de lejos sigue).
   - Cada corte es modelos/trajes/corte_<nombre>.js, hecho por tools/cabezas/pelos.py. La foto va en gris: el color es el de cada persona. Script clásico; va después de cabeza.js. */
"use strict";
const CORTES={};
function CORTE(n,H,bin,foto){
  const b=cvmBytes(bin).buffer,p=o=>Float32Array.from(new Int16Array(b,o,H.n*3),(x,i)=>x/5e4+(i%3===2?1.45:0)),t=new THREE.Texture();t.flipY=false;t.anisotropy=8;
  Object.assign(CORTES[n],{n:H.n,tup:H.tup,f:p(H.f),m:p(H.m),vp:new Uint16Array(b,H.vp,H.nv),uv:new Uint16Array(b,H.uv,H.nv*2),I:new Uint16Array(b,H.I,H.ni),de:new Uint16Array(b,H.de,H.n*4),pe:new Uint8Array(b,H.pe,H.n*4),t,foto});
}
const corteDe=id=>{const q=CONFIG.caras.corte[id];return q?q.split(" "):null;}; // "short01 largo:.9" → nombre y arreglos
const corteArreglos=q=>Object.fromEntries(q.slice(1).map(x=>{const i=x.indexOf(":");return [x.slice(0,i),+x.slice(i+1)];}));
function cortePide(id){
  const q=corteDe(id);if(!q)return null;const n=q[0],C=CORTES[n]||(CORTES[n]={});
  return C.pide||(C.pide=_cabScript("corte_"+n).then(async()=>{await fotoAbre(C.t,cvmBytes(C.foto),"image/webp");C.foto=null;}));
}
function corteMat(n){
  const C=CORTES[n];if(C.mat)return C.mat;
  const m=C.mat=new THREE.MeshStandardMaterial({map:C.t,vertexColors:true,alphaTest:0.42,side:THREE.DoubleSide,roughness:0.62,metalness:0,envMapIntensity:0.35});
  // bajo techo casi toda la luz viene de todos lados: sin la banda del ambiente (am) el pelo negro era una mancha lisa, como un gorro
  // brillo a lo largo de la hebra (una banda que rodea la cabeza, no un punto como en el plástico), y de lejos las láminas no se adelgazan hasta desaparecer
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nattribute vec3 cvHebra;varying vec3 coH;").replace("#include <skinnormal_vertex>",`#include <skinnormal_vertex>
 {vec3 h=cvHebra;
 #ifdef USE_SKINNING
 h=(skinMatrix*vec4(h,0.)).xyz;
 #endif
 coH=normalMatrix*h;}`).replace("#include <shadowmap_vertex>","#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS+NUM_SPOT_LIGHT_SHADOWS+NUM_POINT_LIGHT_SHADOWS>0\n worldPosition.xyz+=inverseTransformDirection(transformedNormal,viewMatrix)*.014;\n#endif\n#include <shadowmap_vertex>"); // la sombra se lee un poco afuera: si no, unas láminas oscurecen a las otras a parches
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 coH;")
     .replace("#include <normal_fragment_begin>",THREE.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : ?- ?1\.0/,"1.0")+"\ncoG=texture2D(map,vMapUv).r;")
     .replace("#include <map_fragment>","{vec4 q=texture2D(map,vMapUv);float cl=smoothstep(.02,.12,dot(vColor.rgb,vec3(.3,.6,.1)));diffuseColor*=vec4(q.rgb+cl*.30*(1.-smoothstep(.0,.45,q.r)),q.a);}") // la foto trae huecos negros entre mechones: en pelo claro parecían quemaduras
     .replace("#include <alphatest_fragment>","{vec2 d=fwidth(vMapUv)*vec2(textureSize(map,0));diffuseColor.a*=1.+.25*max(0.,log2(max(d.x,d.y)));}\n#include <alphatest_fragment>")
     .replace("#include <lights_physical_pars_fragment>",THREE.ShaderChunk.lights_physical_pars_fragment.replace(/reflectedLight\.directSpecular \+= irradiance \* [^;]*;/,
      "{vec3 cT=normalize(coH+geometryNormal*(coG-.5)*.7),cH=normalize(directLight.direction+geometryViewDir);float cA=dot(cT,cH),cB=dot(normalize(cT+geometryNormal*.22),cH);reflectedLight.directSpecular+=irradiance*(vec3(.0025)*pow(max(0.,1.-cA*cA),45.)+material.diffuseContribution*.22*pow(max(0.,1.-cB*cB),14.));}"));
    s.fragmentShader=s.fragmentShader.replace("varying vec3 coH;","varying vec3 coH;float coG=.5;")
     .replace("vec3 totalDiffuse =","reflectedLight.indirectSpecular*=.35;\n{vec3 cT=normalize(coH+normal*(coG-.5)*.7),cH=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz+normalize(vViewPosition));float cA=dot(cT,cH);vec3 am=reflectedLight.indirectDiffuse/max(material.diffuseContribution,vec3(.004));if(!gl_FrontFacing)reflectedLight.indirectDiffuse+=am*(material.diffuseContribution*2.+vec3(.012))*(.4+1.2*coG);reflectedLight.directSpecular+=am*(vec3(.022)+material.diffuseContribution*.45)*pow(max(0.,1.-cA*cA),9.)*(.25+1.5*coG);}\nvec3 totalDiffuse =");};
  m.customProgramCacheKey=()=>"corte";return m;
}
// el punto de la cabeza que hace de espejo de cada uno, para dar vuelta un corte de lado (espejo:1)
function cortePar(D){
  if(D.par)return D.par;const r=D.par=new Uint16Array(D.np),P=D.m,c=new Map(),k=(x,y,z)=>Math.round(x*2000)+","+Math.round(y*2000)+","+Math.round(z*2000);for(let i=0;i<D.nv;i++)if(!D.tipo[i]){const j=D.vp[i];c.set(k(P[j*3],P[j*3+1],P[j*3+2]),j);}
  for(let j=0;j<D.np;j++){let m=j;b:for(let a=-1;a<2;a++)for(let e=-1;e<2;e++)for(let f=-1;f<2;f++){const q=c.get(k(-P[j*3]+a/2000,P[j*3+1]+e/2000,P[j*3+2]+f/2000));if(q!=null){m=q;break b;}}r[j]=m;}return r;
}
// las correas de máscaras y antiparras se hicieron para el casco macizo, más grande: por detrás se cierran al pelo nuevo (P). Con gorro o capucha no: ahí es el pelo el que se aprieta
function corteCorreas(g,encima,O,P,u,viejo){
  const A=g.attributes.position.array,NA=72,NB=36,cas=(x,y,z,r)=>[((Math.atan2(x,z)/6.2832+0.5)*NA|0)%NA,clamp((Math.asin(clamp(y/r,-1,1))/3.1416+0.5)*NB|0,0,NB-1)],pel=new Float32Array(NA*NB),cor=new Float32Array(NA*NB).fill(9),E=[];
  const mete=(B,i)=>{const x=B[i*3]-O.x,y=B[i*3+1]-O.y,z=B[i*3+2]-O.z,r=Math.hypot(x,y,z)||1e-6;return [cas(x,y,z,r),r,x,y,z];};
  for(let i=0;i<P.length/3;i++){const [[a,b],r]=mete(P,i);pel[a+b*NA]=Math.max(pel[a+b*NA],r);}
  for(let i=0;i<CABEZA.d.nv;i++){if(CABEZA.d.tipo[i])continue;const [[a,b],r,x,y]=mete(A,u.desde+i);if(Math.abs(x)>0.074&&y>-0.02&&y<0.02)continue;pel[a+b*NA]=Math.max(pel[a+b*NA],r);} // sin la punta de las orejas: por ellas la correa quedaba en el aire, como un asa
  for(const i of encima){if(i>=u.desde||i<viejo)continue;const q=mete(A,i),[[a,b],r]=q;cor[a+b*NA]=Math.min(cor[a+b*NA],r);E.push([i,q]);}
  // un cintillo da la vuelta entera: ese se cierra también por delante, que quedaba como aureola
  const R=_trajePartes(g),aro=new Map();for(const [i] of E){const k=R(i),q=aro.get(k)||aro.set(k,[9,9,9,-9,-9,-9]).get(k);for(let e=0;e<3;e++){q[e]=Math.min(q[e],A[i*3+e]);q[e+3]=Math.max(q[e+3],A[i*3+e]);}}
  const cierra=i=>{const q=aro.get(R(i));return q[3]-q[0]>0.13&&q[5]-q[2]>0.18&&q[4]-q[1]<0.058&&q[2]<-0.08;};
  const vec=(T,a,b,f,ini)=>{let m=ini;for(let e=-1;e<2;e++)for(let c=-1;c<2;c++){const y=b+c;if(y>=0&&y<NB)m=f(m,T[(a+e+NA)%NA+y*NA]);}return m;};
  const nuca=i=>{const q=aro.get(R(i));return q[4]-q[1]<0.045&&q[3]-q[0]>0.08;}; // la correa de abajo: angosta y de lado a lado
  // cuánto entra cada casilla, y la correa sigue el promedio de las vecinas: así no se quiebra. La bufanda y el cuello no se tocan
  const en=new Float32Array(NA*NB).fill(-1);for(const [,[[a,b]]] of E){const k=a+b*NA;if(en[k]<0){const p=vec(pel,a,b,Math.max,0);en[k]=p?clamp(vec(cor,a,b,Math.min,9)-p-0.001,0,0.04):0;}}
  for(const [i,[[a,b],r,x,y,z]] of E){let m=0,t=0;for(let e=-3;e<4;e++)for(let c=-3;c<4;c++){const q=b+c;if(q<0||q>=NB)continue;const v=en[(a+e+NA)%NA+q*NA];if(v<0)continue;const w=Math.exp(-(e*e+c*c)/4);m+=v*w;t+=w;}
    const d=m/(t||1)*(cierra(i)?1:_ctxS(-0.075,-0.03,z)*(nuca(i)?1:_ctxS(-0.085,-0.05,y)));if(d<=0)continue;const f=(r-d)/r;A[i*3]=O.x+x*f;A[i*3+1]=O.y+y*f;A[i*3+2]=O.z+z*f;}
}
// centro de la cabeza, desde donde se mide cuánto sobresalen pelo y gorros
function corteCentro(id){const F=CONFIG.ojos.forma;return new THREE.Vector3(0,F.alto[esGente(id)?"gente":esSobreviviente(id)?"sobreviviente":"pm"]+0.022,0.012);}
// sombrero de ala (Yulimar): la tela de afuera y el forro venían arrugados y cruzados, con esquirlas en el canto. El ala se vuelve a armar: una curva pareja de la copa al canto y el forro 3 mm adentro
function gorroAla(pt,T,de,O){
  const NG=72,o=O.toArray(),C=pt.filter(q=>q.c===2),pol=p=>[(Math.atan2(p[0]-o[0],p[2]-o[2])/6.2832+1)*NG%NG,p[1]-o[1],Math.hypot(p[0]-o[0],p[2]-o[2])],med=L=>L.sort((a,b)=>a-b)[L.length>>1]||0;
  const AL=0.036,copa=[],canto=[],bajo=new Float32Array(NG).fill(9);for(const q of C){q.u=pol(q.p);const d=q.u[0]|0;bajo[d]=Math.min(bajo[d],q.u[1]);}
  for(const q of C){if(Math.abs(q.u[1]-AL)<0.008)copa.push(q.u);if(q.u[1]<bajo[q.u[0]|0]+0.012)canto.push(q.u);}
  if(med(canto.map(u=>u[2]))<med(copa.map(u=>u[2]))*1.15||canto.some(u=>u[2]>0.15))return; // no es ala, o es una visera
  const lee=(L,k,an,alto)=>Array.from({length:NG},(_,d)=>{let s=0,n=0;for(const u of L){const e=Math.abs(((u[0]-d+NG*1.5)%NG)-NG/2);if(e>an*2)continue;const w=Math.exp(-((e/an)**2))*(alto?Math.exp((u[2]-0.1)*150):1);s+=u[k]*w;n+=w;}return n?s/n:0;}),
    en=(L,a)=>{const k=a|0;return lerp(L[k%NG],L[(k+1)%NG],a-k);},RC=lee(copa,2,4,1),RE=lee(canto,2,5,1),YE=lee([...bajo].map((y,d)=>[d+0.5,y]).filter(u=>u[1]<9),1,5);
  // de qué lado es cada punto: afuera mira hacia arriba y hacia afuera
  const L=pt.map(()=>0);for(const t of T){const v=[0,1,2].map(k=>de.get(t[k])),[a,b,c]=v.map(q=>pt[q].p);if(pt[v[0]].c!==2)continue;const x=b.map((e,k)=>e-a[k]),y=c.map((e,k)=>e-a[k]),n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],r=Math.hypot(a[0]-o[0],a[2]-o[2])||1,s=(n[0]*(a[0]-o[0])+n[2]*(a[2]-o[2]))/r+n[1]*0.6;for(const q of v)L[q]+=s;}
  pt.forEach((q,i)=>{if(q.c!==2||q.u[1]>AL)return;const [a,y,r]=q.u,ye=en(YE,a),re=en(RE,a),rc=en(RC,a),canto=y<ye+0.004||y<ye+0.008&&r>re-0.004,h=canto?0:clamp((y-ye)/(AL-ye),0,1),f=1-h,w=_ctxS(1,0.8,h);
    const R=rc+(re-rc)*(0.35*f+0.65*f*f)-(L[i]<0&&!canto?0.003:0),n=lerp(r,R,w)/(r||1),Y=o[1]+(canto?ye:Math.max(y,ye+0.002));q.p[0]=o[0]+(q.p[0]-o[0])*n;q.p[2]=o[2]+(q.p[2]-o[2])*n;q.p[1]=Y;});return true;
}
// gorros de lana y cintillos: la vuelta quedaba como un aro rígido, a un dedo de la frente. Se ciñe a la cabeza y al pelo, y la copa la acompaña
function gorroCine(g,u,Q,X,mas,n0,de,es,T,fin,quien){
  const P=g.attributes.position.array,R=_trajePartes(g),M=new Map(),O=Q.O,NG=72,PY=0.004,W=new Set();let top=-9;
  for(const i of Q.mas.concat(Q.gor)){const k=R(i);(M.get(k)||M.set(k,[]).get(k)).push(i);}for(const V of M.values()){const l=e=>V.reduce((m,i)=>[Math.min(m[0],P[i*3+e]),Math.max(m[1],P[i*3+e])],[9,-9]),x=l(0),y=l(1),z=l(2);if(x[1]-x[0]<0.16||z[1]-z[0]<0.18||y[1]-y[0]<0.032||y[1]-y[0]>0.075||y[0]>O.y+0.035)continue;for(const i of V)W.add(i);top=Math.max(top,y[1]);}
  if(!W.size)return;const vu=new Set();for(const i of W)vu.add(de.get(i));mas.forEach((m,k)=>{if(W.has(m.a)||W.has(m.b)){vu.add(m.q);W.add(n0+k);}});
  const an=(x,z)=>(Math.atan2(x-O.x,z-O.z)/6.2832+1)*NG%NG,su=new Map(),cl=(a,y)=>((a+NG)%NG|0)+Math.floor(y/PY)*NG,pon=(x,y,z)=>{const k=cl(an(x,z),y),r=Math.hypot(x-O.x,z-O.z);if(!(su.get(k)>r))su.set(k,r);};
  const mide=(A,I,ok)=>{for(let t=0;t<I.length;t+=3){const p=[0,1,2].map(k=>I[t+k]);if(!ok(p[0])||p.every(i=>A[i*3+1]>top+0.01)||p.every(i=>A[i*3+1]<O.y-0.05))continue;const [a,b,c]=p.map(i=>[A[i*3],A[i*3+1],A[i*3+2]]),n=Math.ceil(Math.max(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2]),Math.hypot(b[0]-c[0],b[1]-c[1],b[2]-c[2]))/0.004)||1;for(let i=0;i<=n;i++)for(let j=0;i+j<=n;j++)pon(...a.map((v,e)=>v+(b[e]-v)*i/n+(c[e]-v)*j/n));}};
  mide(P,g.index.array,i=>i>=u.desde&&!CABEZA.d.tipo[i-u.desde]);const H=g.userData.corte?.g;if(H)mide(H.attributes.position.array,H.index.array,()=>true);
  // cuánto sobra en cada dirección: lo que le falta al revés de la vuelta para tocar la cabeza
  let s=new Float32Array(NG).fill(9);for(const j of vu){const p=X[j],a=an(p[0],p[2]),r=Math.hypot(p[0]-O.x,p[2]-O.z);let q=0;for(let e=-1;e<2;e++)for(let f=-1;f<2;f++)q=Math.max(q,su.get(cl(a+e,p[1]+f*PY))||0);if(q){const k=a|0;s[k]=Math.min(s[k],r-q);}}
  for(let k=0;k<NG;k++)if(s[k]>8){let m=9;for(let e=1;e<9&&m>8;e++)m=Math.min(s[(k+e)%NG],s[(k+NG-e)%NG]);s[k]=m>8?0:m;}
  s=s.map((v,k)=>Math.min(v,s[(k+1)%NG],s[(k+NG-1)%NG]));for(let v=0;v<4;v++)s=s.map((v,k)=>(s[(k+NG-1)%NG]+2*v+s[(k+1)%NG])/4);
  const T0=new Set(vu);for(const [i,j] of de)if(es.get(i)===2||es.get(i)===1&&P[i*3+1]>O.y-0.01)T0.add(j);for(const m of mas)if(m.c===2||m.c===1&&X[m.q][1]>O.y-0.01)T0.add(m.q);
  for(const j of T0){const p=X[j],a=an(p[0],p[2])-0.5+NG,k=a|0,q=clamp(lerp(s[k%NG],s[(k+1)%NG],a-k)-0.0012,0,0.022)*_ctxS(top+0.05,top-0.004,p[1]),r=Math.hypot(p[0]-O.x,p[2]-O.z)||1,f=Math.max(0.5,(r-q)/r);p[0]=O.x+(p[0]-O.x)*f;p[2]=O.z+(p[2]-O.z)*f;}
  const cae=CONFIG.caras.gorroFino.cae[quien];if(cae){let y0=9,y1=-9;for(const j of vu){y0=Math.min(y0,X[j][1]);y1=Math.max(y1,X[j][1]);}for(const j of vu){const p=X[j];p[1]-=cae*_ctxS(y1-0.004,y0+0.004,p[1]);}} // la vuelta baja hasta tapar el borde del gorro, que asomaba debajo como otro aro
  // lo que queda debajo (pelo y cráneo) se mete con él: por la copa se asomaban mechones
  const NB=36,re=new Map(),o=O.toArray(),d3=p=>{const x=p[0]-o[0],y=p[1]-o[1],z=p[2]-o[2],r=Math.hypot(x,y,z)||1e-6;return [(Math.atan2(x,z)/6.2832+1)*NG%NG|0,(Math.asin(clamp(y/r,-1,1))/3.1416+0.5)*NB|0,r];};
  for(const t of T){const v=[0,1,2].map(k=>fin(t[k]));if(!v.every(j=>T0.has(j)))continue;const [a,b,c]=v.map(j=>X[j]),n=Math.ceil(Math.max(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2]))/0.005)||1;for(let i=0;i<=n;i++)for(let j=0;i+j<=n;j++){const [q,w,r]=d3(a.map((v,e)=>v+(b[e]-v)*i/n+(c[e]-v)*j/n)),k=q+w*NG;if(!(re.get(k)<r))re.set(k,r);}}
  const lim=top-0.022,mete=(A,i)=>{const p=[A[i*3],A[i*3+1],A[i*3+2]];if(p[1]<lim)return;const [q,w,r]=d3(p);let t=9;for(let e=-1;e<2;e++)for(let f=-1;f<2;f++)t=Math.min(t,re.get((q+e+NG)%NG+(w+f)*NG)||9);t-=0.003;if(r<=t)return;const f=lerp(1,t/r,_ctxS(lim,lim+0.01,p[1]));for(let k=0;k<3;k++)A[i*3+k]=o[k]+(p[k]-o[k])*f;};
  if(H)for(let i=0;i<H.attributes.position.count;i++)mete(H.attributes.position.array,i);for(let i=u.desde;i<u.desde+CABEZA.d.nv;i++)if(!CABEZA.d.tipo[i-u.desde])mete(P,i);
}
// el ala terminaba en un filo de papel: lleva un cordón cosido alrededor, del mismo género
function alaRuedo(X,T,mas,n0,fin,O,z,es){
  const NG=96,o=O.toArray(),B=Array.from({length:NG},()=>null);let ve=null,me=-9;
  for(const t of T){if(es.get(t[4]??t[0])!==2)continue;for(let k=0;k<3;k++){const p=X[fin(t[k])],x=p[0]-o[0],w=p[2]-o[2],r=Math.hypot(x,w),d=Math.floor((Math.atan2(x,w)/6.2832+1)*NG)%NG,q=r-(p[1]-o[1])*0.8;if(!B[d]||q>B[d][2])B[d]=[r,p[1],q];if(p[2]-p[1]*0.2>me&&t[k]<n0&&p[1]>o[1]+0.03){me=p[2]-p[1]*0.2;ve=t[k];}}}
  if(!ve||B.filter(b=>!b).length>NG/3)return;for(let d=0;d<NG;d++)if(!B[d])for(let e=1;e<NG;e++){const b=B[(d+e)%NG];if(b){B[d]=b;break;}}
  let H=B;for(let v=0;v<3;v++)H=H.map((b,d)=>[0,1].map(k=>(H[(d+NG-1)%NG][k]+2*b[k]+H[(d+1)%NG][k])/4));
  const S=7,A=H.map(([r,y],d)=>{const a=(d+0.5)/NG*6.2832;return Array.from({length:S},(_,k)=>{const w=k/S*6.2832,e=r-0.001+Math.cos(w)*0.0026;X.push([o[0]+Math.sin(a)*e,y+Math.sin(w)*0.0026,o[2]+Math.cos(a)*e]);mas.push({a:ve,b:ve,c:3,q:X.length-1});return n0+mas.length-1;});});
  for(let d=0;d<NG;d++)for(let k=0;k<S;k++){const a=A[d],b=A[(d+1)%NG],j=(k+1)%S;T.push([a[k],b[k],b[j],z,ve],[a[k],b[j],a[j],z,ve]);}
}
/* la vuelta de un gorro de lana que venía sin borde (CONFIG.caras.gorroFino.vuelta): una franja acanalada que rodea la boca del gorro, con grosor abajo y arriba.
   Mide el gorro dirección por dirección desde O: su canto de abajo y cuánto sale en esa altura */
function gorroVuelta(X,T,mas,n0,fin,O,z,es,U,[alto,sale,sube]){
  const NG=336,NB=90,o=O.toArray(),NF=4,B=Array.from({length:NB},()=>[9,...Array(NF).fill(0)]),L=[];let ve=null,me=9;
  const dir=p=>Math.floor((Math.atan2(p[0]-o[0],p[2]-o[2])/6.2832+1)*NB)%NB,rad=p=>Math.hypot(p[0]-o[0],p[2]-o[2]);
  for(const t of T){if(es.get(t[4]??t[0])!==2)continue;const q=[0,1,2].map(k=>X[fin(t[k])]);for(let i=0;i<=4;i++)for(let j=0;i+j<=4;j++){const p=[0,1,2].map(k=>(q[0][k]*(4-i-j)+q[1][k]*i+q[2][k]*j)/4);L.push(p);const d=dir(p);B[d][0]=Math.min(B[d][0],p[1]);}
    const h=Math.abs(q[0][1]-o[1]-0.06)+Math.abs(q[0][0]-o[0]);if(q[0][2]<o[2]&&t[0]<n0&&h<me){me=h;ve=t[0];}}
  if(ve===null||B.filter(b=>b[0]>8).length>NB/4)return;
  for(const p of L){const b=B[dir(p)];const h=(p[1]-b[0]-sube)/alto*(NF-1),f=Math.round(h);if(f>=0&&f<NF&&(f<NF-1||h>f-0.05))b[1+f]=Math.max(b[1+f],rad(p));}
  for(const b of B){for(let f=1;f<=NF;f++)if(!b[f])b[f]=b.slice(f).find(x=>x)||b[f-1]||0;for(let f=NF-1;f;f--)b[f]=Math.max(b[f],b[f+1]);} // b: canto, y cuánto sale el gorro a cuatro alturas: la vuelta se cierra con la copa
  for(let d=0;d<NB;d++)if(B[d][0]>8||!B[d][1])for(let e=1;e<NB;e++){const b=B[(d+e)%NB];if(b[0]<8&&b[1]){B[d]=[...b];break;}}
  // el canto venía ondulado y con dos bultos en las sienes: la vuelta va pareja
  let H=B;for(let v=0;v<14;v++)H=H.map((b,d)=>b.map((x,k)=>(H[(d+NB-1)%NB][k]+2*x+H[(d+1)%NB][k])/4));
  {let y=H.map(b=>b[0]);for(let v=0;v<110;v++)y=y.map((x,d)=>(y[(d+NB-1)%NB]+2*x+y[(d+1)%NB])/4);H=H.map((b,d)=>[y[d],...b.slice(1)]);} // el canto, más parejo que el ancho: sobre la sien se hundía en una ola
  const en=a=>{const f=a/6.2832*NB-0.5,k=Math.floor(f),u=H[(k+NB)%NB],w=H[(k+1)%NB];return u.map((x,i)=>lerp(x,w[i],f-k));};
  {const ya=new Set();for(const t of T)if(es.get(t[4]??t[0])===2)for(let k=0;k<3;k++)ya.add(fin(t[k]));for(const j of ya){const p=X[j],y=en((Math.atan2(p[0]-o[0],p[2]-o[2])+6.2832)%6.2832)[0]+sube+0.003;if(p[1]<y)p[1]=y;}} // lo que el gorro bajaba de más queda dentro de la vuelta
  const perf=[[-0.004,0.10,0],[0,-0.03,0.4],[0.75,-0.035,0.8],[1,0.04,1],[1.05,0.5,1],[1,0.95,1],[0.6,1.04,0.7],[-4.5,1.03,0]]; // cuánto sale, a qué altura y cuánto se marca la canaleta: cuatro puntos por canaleta, con dos la luz de frente no veía la pendiente
  const V=Array.from({length:NG},(_,d)=>{const a=(d+0.5)/NG*6.2832,E=en(a),y=E[0]+sube;return perf.map(([s,h,c],k)=>{const f=clamp(h,0,1)*(NF-1),i=Math.min(NF-2,Math.floor(f)),e=lerp(E[1+i],E[2+i],f-i)+s*sale+[0.0004,0.0014,0.0004,-0.0034][d%4]*c;X.push([o[0]+Math.sin(a)*e,y+h*alto,o[2]+Math.cos(a)*e]);mas.push({a:ve,b:ve,c:3,q:X.length-1,uv:[U.getX(ve)+(d%16)*5e-5,U.getY(ve)+k*2e-4]});return n0+mas.length-1;});});
  for(let d=0;d<NG;d++)for(let k=1;k<perf.length;k++){const a=V[d],b=V[(d+1)%NG];T.push([a[k-1],b[k-1],b[k],z,ve],[a[k-1],b[k],a[k],z,ve]);}
}
/* cascos de bombero: la tela de la nuca y el elástico de las antiparras eran más anchos que el ala a los lados y salían a través de ella. Lo que está a la altura del casco se mete por dentro */
function cascoMete(g,u,pt,T,de,es,O){
  const NG=72,NY=60,o=O.toArray(),red=new Float32Array(NG*NY).fill(9),P=g.attributes.position.array,ky=y=>Math.floor((y-o[1]+0.06)/0.004),dir=(x,z)=>Math.floor((Math.atan2(x,z)/6.2832+1)*NG)%NG;let cola=0;
  for(const q of pt)if(q.c===2&&q.p[2]>o[2])cola=Math.max(cola,Math.hypot(q.p[0]-o[0],q.p[2]-o[2]));if(cola<0.155)return;
  // el borde del ala saltaba de la cola a los lados y quedaba una esquina aplastada: sigue una curva suave. Con antiparras, la visera sube y les pasa por encima
  {const q0=q=>[(Math.atan2(q.p[0]-o[0],q.p[2]-o[2])/6.2832+1)*NG%NG,Math.hypot(q.p[0]-o[0],q.p[2]-o[2]),q.p[1]-o[1]],L=pt.filter(q=>q.c===2&&q.p[1]<o[1]+0.012).map(q=>[q,...q0(q)]),an=(a,b)=>Math.abs((a-b+NG*1.5)%NG-NG/2);let lente=0;
    for(const i of new Set(g.index.array))if(i<u.desde&&!es.has(i)&&P[i*3+2]<o[2]-0.115&&Math.abs(P[i*3+1]-o[1]+0.015)<0.02)lente++;
    // el canto, punto por punto en orden de giro: en la esquina el radio cambia 3 cm en 10 grados y una ventana ancha lo inventaba
    const ce=L.map(([,a,r])=>L.reduce((m,[,b,q,y])=>an(a,b)<0.7?[Math.max(m[0],q),Math.min(m[1],y)]:m,[r,9])),ord=L.map(([,a],k)=>[a,...ce[k]]).sort((x,y)=>x[0]-y[0]),bor=Array.from({length:NG},(_,d)=>{let k=ord.findIndex(q=>q[0]>d);const B=ord[k<0?0:k],A=ord[(k<=0?ord.length:k)-1],g=(B[0]-A[0]+NG)%NG||1,f=((d-A[0]+NG)%NG)/g;return [lerp(A[1],B[1],f),lerp(A[2],B[2],f)];}),bis=Array.from({length:NG},(_,d)=>{let s=0,n=0;for(const [,a,r,y] of L)if(y>-0.005){const w=Math.exp(-((an(a,d)/1.5)**2)+r*400-40);s+=w*r;n+=w;}return n?s/n:0.1;}),
      lis=(k,an2)=>bor.map((_,d)=>{let s=0,n=0;for(let e=-14;e<15;e++){const w=Math.exp(-((e/an2)**2));s+=bor[(d+e+NG)%NG][k]*w;n+=w;}return s/n;}),med=bor.map((b,d)=>{const V=[-5,-3,0,3,5].map(e=>bor[(d+e+NG)%NG][0]).sort((x,y)=>x-y);return Math.min(b[0],V[2]+0.008);});bor.forEach((b,d)=>{b[2]=med[d];});
    const R=lis(2,5),Y=lis(1,5).map((y,d)=>lente>8?lerp(y,0.006,_ctxS(16,24,an(d,0))):y),en=(V,a)=>{const k=a|0;return lerp(V[k%NG],V[(k+1)%NG],a-k);};
    for(const [k,[q,a,r,y]] of L.entries()){if(y>-0.006)continue;const [re,ye]=ce[k],rh=en(bis,a),f=clamp((r-rh)/(re-rh||1),0,1.05),h=clamp(y/(ye||1),0,1.3),r2=rh+f*(en(R,a)-rh),y2=en(Y,a)*h;q.p[0]=o[0]+(q.p[0]-o[0])*r2/r;q.p[2]=o[2]+(q.p[2]-o[2])*r2/r;q.p[1]=o[1]+y2;}}
  for(const q of pt)if(q.c===1){const d=q.p.map((x,k)=>x-o[k]),r=Math.hypot(...d);q.p=d.map((x,k)=>o[k]+x*(r-0.0045)/r);} // la cresta y el escudo flotaban
  for(const t of T){const v=[0,1,2].map(k=>pt[de.get(t[k])]);if(v[0].c!==2)continue;const [a,b,c]=v.map(q=>q.p),n=Math.ceil(Math.max(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]))/0.003)||1;
    for(let i=0;i<=n;i++)for(let j=0;i+j<=n;j++){const p=a.map((e,k)=>e+(b[k]-e)*i/n+(c[k]-e)*j/n),x=p[0]-o[0],z=p[2]-o[2],y=ky(p[1]);if(y<0||y>=NY)continue;const k=dir(x,z)+y*NG,r=Math.hypot(x,z);if(r<red[k])red[k]=r;}}
  // la tela de la nuca, un poco más adentro: el elástico va por encima y se asomaba a pedazos
  {const Rp=_trajePartes(g),M=new Map();for(const i of new Set(g.index.array)){if(i>=u.desde||es.has(i)||P[i*3+1]<o[1]-0.2)continue;const k=Rp(i);(M.get(k)||M.set(k,[]).get(k)).push(i);}
    for(const V of M.values()){let a=9,b=-9,z=-9;for(const i of V){a=Math.min(a,P[i*3+1]);b=Math.max(b,P[i*3+1]);z=Math.max(z,P[i*3+2]);}if(V.length<120||b-a<0.13||b<o[1]-0.03||z<o[2]+0.08)continue;for(const i of V){const x=P[i*3]-o[0],z=P[i*3+2]-o[2],r=Math.hypot(x,z)||1,s=1-0.007*_ctxS(o[1]-0.09,o[1]-0.05,P[i*3+1])/r;P[i*3]=o[0]+x*s;P[i*3+2]=o[2]+z*s;}}}
  for(const i of new Set(g.index.array)){if(i>=u.desde||es.has(i))continue;const x=P[i*3]-o[0],z=P[i*3+2]-o[2],y=ky(P[i*3+1]),r=Math.hypot(x,z);if(y<-1||y>=NY||z<-0.04||r<0.06)continue;
    let m=9;const d=dir(x,z);for(let e=-2;e<3;e++)for(let v=-1;v<3;v++){const w=red[(d+e+NG)%NG+clamp(y+v,0,NY-1)*NG];if(w<m)m=w;}if(m>8||r<m-0.012)continue;const s=lerp(1,(m-0.012+0.009*(1-Math.exp((m-0.012-r)/0.009)))/r,_ctxS(-0.04,-0.01,z));P[i*3]=o[0]+x*s;P[i*3+2]=o[2]+z*s;}
}
// el vidrio de las antiparras atravesaba el marco y le dejaba muescas: va unos milímetros más adentro
function vidrioHunde(g,u){
  const c=g.userData.extras.cristal;if(c==null)return;const J=g.index.array,P=g.attributes.position.array,V=new Set();for(let t=c;t<J.length;t++)if(J[t]<u.desde&&P[J[t]*3+2]<-0.055&&P[J[t]*3+1]>1.41)V.add(J[t]);
  const d=CONFIG.caras.gorroFino.vidrio;if(V.size>60)for(const i of V){const x=P[i*3],r=Math.hypot(x,P[i*3+2])||1;P[i*3]-=x/r*d;P[i*3+2]-=P[i*3+2]/r*d;}
}
// casco de obra con antiparras: el ala era un aro aparte que las cortaba por la mitad. Por delante sube y les pasa por encima
function viseraSube(g,u,O){
  const P=g.attributes.position.array,R=_trajePartes(g),M=new Map();for(const i of new Set(g.index.array)){if(i>=u.desde||P[i*3+1]<O.y-0.07)continue;const k=R(i);(M.get(k)||M.set(k,[]).get(k)).push(i);}
  let ala=null,alto=0;for(const V of M.values()){const a=[9,9,9],b=[-9,-9,-9];for(const i of V)for(let k=0;k<3;k++){a[k]=Math.min(a[k],P[i*3+k]);b[k]=Math.max(b[k],P[i*3+k]);}
    if(b[0]-a[0]>0.24&&b[1]-a[1]<0.05&&a[2]<-0.17&&b[2]>0.1)ala=V;else if(b[0]-a[0]>0.17&&b[1]-a[1]>0.05&&b[1]-a[1]<0.09&&a[2]<-0.12&&b[2]<0&&b[1]>O.y&&b[1]<O.y+0.035)alto=Math.max(alto,b[1]);}
  if(!ala)return;if(!alto){alto=9;for(const i of u.gorro.gor)if(P[i*3+2]<O.z-0.09)alto=Math.min(alto,P[i*3+1]);if(alto>8)return;} // sin antiparras, hasta el borde del casco: colgaba más abajo, sin tocarlo
  const NG=36,ba=new Float32Array(NG).fill(9),d=i=>(Math.atan2(P[i*3],-P[i*3+2])/6.2832+1)*NG%NG;for(const i of ala){const k=d(i)|0;ba[k]=Math.min(ba[k],P[i*3+1]);}
  const li=[...ba].map((_,k)=>{let s=0,n=0;for(let e=-2;e<3;e++){const v=ba[(k+e+NG)%NG];if(v<9){s+=v;n++;}}return n?s/n:O.y;});
  for(const i of ala){const w=_ctxS(0.03,-0.08,P[i*3+2]);if(!w)continue;const a=d(i)-0.5+NG,k=a|0,b=lerp(li[k%NG],li[(k+1)%NG],a-k);P[i*3+1]+=Math.max(0,alto+0.0025-b)*w;}
}
/* la capucha venía abollada como una bolsa. La tela de atrás se lleva a una forma pareja (el radio suavizado en cada dirección) y se le cosen una costura al medio y los pliegues de la nuca.
   La boca, alrededor de la cara, solo se plancha */
const CAP=[0,1.47,0.03];
function capuchaBusca(g,u){
  const P=g.attributes.position.array,R=_trajePartes(g),M=new Map();for(const i of new Set(g.index.array)){if(i>=u.desde||P[i*3+1]<1.28)continue;const k=R(i);(M.get(k)||M.set(k,[]).get(k)).push(i);}
  for(const V of M.values()){if(V.length<500||V.length>1200)continue;const l=e=>{let a=9,b=-9;for(const i of V){a=Math.min(a,P[i*3+e]);b=Math.max(b,P[i*3+e]);}return [a,b];},x=l(0),y=l(1),z=l(2);if(x[1]-x[0]>0.19&&x[1]-x[0]<0.3&&y[0]<1.38&&y[1]>1.57&&y[1]-y[0]<0.34&&z[1]>0.11&&z[1]<0.2)return V;}
  return null;
}
const _capPeso=p=>_ctxS(-0.035,0.02,p[2])*_ctxS(1.335,1.375,p[1]);
// el cráneo en cada dirección, en metros desde CAP (0: ahí no hay)
function capuchaCraneo(g,u){
  const D=CABEZA.d,A=g.attributes.position.array,NA=72,NB=36,M=new Float32Array(NA*NB),v=(x,y,z)=>{x-=CAP[0];y-=CAP[1];z-=CAP[2];const r=Math.hypot(x,y,z)||1e-6;return [(Math.atan2(x,z)/6.2832+0.5)*NA,(Math.asin(clamp(y/r,-1,1))/3.1416+0.5)*NB,r];};
  for(let i=0;i<D.nv;i++){if(D.tipo[i])continue;const j=(u.desde+i)*3;if(A[j+1]<1.47||Math.abs(A[j])>0.074&&A[j+1]<1.52)continue;const [a,b,r]=v(A[j],A[j+1],A[j+2]),k=(a|0)%NA+Math.min(NB-1,b|0)*NA;M[k]=Math.max(M[k],r);} // sin las orejas
  for(let n=0;n<3;n++){const c=M.slice();for(let b=0;b<NB;b++)for(let a=0;a<NA;a++){const k=a+b*NA;let s=0,m=0;for(const e of [(a+1)%NA+b*NA,(a+NA-1)%NA+b*NA,b?k-NA:k,b<NB-1?k+NA:k,k])if(c[e]){s+=c[e];m++;}if(m>1)M[k]=n?s/m:c[k]||s/m;}}
  return p=>{const [a,b]=v(...p),A2=a-0.5+NA,B=clamp(b-0.5,0,NB-1.001),x=A2|0,y=B|0;let s=0,t=0;for(let e=0;e<2;e++)for(let f=0;f<2;f++){const m=M[(x+e)%NA+(y+f)*NA],w=(e?A2-x:1-A2+x)*(f?B-y:1-B+y);if(m){s+=m*w;t+=w;}}return t>0.3?s/t:0;};
}
function capuchaAlisa(pt,T,de){
  const L=pt.map(()=>0);for(const t of T){const v=[0,1,2].map(k=>de.get(t[k]));if(pt[v[0]].c!==4)continue;const [a,b,c]=v.map(q=>pt[q].p),x=b.map((e,k)=>e-a[k]),y=c.map((e,k)=>e-a[k]),n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],s=n[0]*(a[0]-CAP[0])+n[1]*(a[1]-CAP[1])+n[2]*(a[2]-CAP[2]);for(const q of v)L[q]+=s;}
  const C=pt.map((q,i)=>({q,i})).filter(o=>o.q.c===4);for(const o of C){const d=o.q.p.map((x,k)=>x-CAP[k]);o.r=Math.hypot(...d);o.d=d.map(x=>x/o.r);}
  const F=C.filter(o=>L[o.i]>0),nue=C.map(o=>{const w=_capPeso(o.q.p);if(!w)return null;let s=0,n=0;for(const f of F){const c=o.d[0]*f.d[0]+o.d[1]*f.d[1]+o.d[2]*f.d[2],e=Math.exp((c-1)*18)*(1+Math.max(0,f.r-0.1)*12);s+=f.r*e;n+=e;}
    return lerp(o.r,s/n+(L[o.i]>0?0.002:-0.002),w);});
  C.forEach((o,j)=>{if(nue[j])for(let k=0;k<3;k++)o.q.p[k]=CAP[k]+o.d[k]*nue[j];});
  // la boca, alrededor de la cara: venía arrugada como papel y sus pliegues quedaban negros. Se plancha de ida y vuelta, sin achicarla
  for(const o of C)o.w=(1-_capPeso(o.q.p))*_ctxS(1.36,1.40,o.q.p[1]);const B=C.filter(o=>o.w>0&&o.q.ve.size>2),n=CONFIG.caras.gorroFino.boca;
  for(let v=0;v<n*2;v++){const f=v%2?-0.52:0.5;for(const o of B){const m=[0,0,0];for(const j of o.q.ve)for(let k=0;k<3;k++)m[k]+=pt[j].p[k]/o.q.ve.size;o.m=m;}for(const o of B)for(let k=0;k<3;k++)o.q.p[k]+=(o.m[k]-o.q.p[k])*f*o.w;}
}
// el pelo entra bajo la capucha ya terminada: en cada dirección no pasa de la tela de afuera, y se agacha de a poco antes de llegar al borde. El forro no cuenta: por delante sigue por dentro de la cabeza
function capuchaPelo(g,X,T,fin,es,cra){
  const H=g.userData.corte?.g.attributes.position;if(!H)return;const NA=144,NB=72,L=new Float32Array(NA*NB).fill(9),v=(x,y,z)=>{x-=CAP[0];y-=CAP[1];z-=CAP[2];const r=Math.hypot(x,y,z)||1e-6;return [(Math.atan2(x,z)/6.2832+0.5)*NA,(Math.asin(clamp(y/r,-1,1))/3.1416+0.5)*NB,r];};
  for(const t of T){if(!es(t))continue;const [a,b,c]=[0,1,2].map(k=>X[fin(t[k])]);if(Math.max(a[1],b[1],c[1])<1.40)continue;const m=a.map((x,k)=>x-CAP[k]),e1=b.map((x,k)=>x-a[k]),e2=c.map((x,k)=>x-a[k]),n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0.35*Math.hypot(...n)*Math.hypot(...m))continue;for(let i=0;i<=4;i++)for(let j=0;i+j<=4;j++){const s=i/4,w=j/4,o=1-s-w,[e,f,r]=v(a[0]*o+b[0]*s+c[0]*w,a[1]*o+b[1]*s+c[1]*w,a[2]*o+b[2]*s+c[2]*w),k=(e|0)%NA+Math.min(NB-1,f|0)*NA;if(r<L[k])L[k]=r;}}
  for(let n=0;n<8;n++){const c=L.slice();for(let b=0;b<NB;b++)for(let a=0;a<NA;a++){const k=a+b*NA,s=0.0016;for(const m of [(a+1)%NA+b*NA,(a+NA-1)%NA+b*NA,b?k-NA:k,b<NB-1?k+NA:k])if(c[m]+s<L[k])L[k]=c[m]+s;}}
  for(let i=0;i<H.count;i++){const p=[H.getX(i),H.getY(i),H.getZ(i)],[a,b,r]=v(...p),A=a-0.5+NA,B=clamp(b-0.5,0,NB-1.001),x=A|0,y=B|0,q=(e,f)=>L[(x+e)%NA+(y+f)*NA],t=Math.max((cra(p)||-1)+0.003,lerp(lerp(q(0,0),q(1,0),A-x),lerp(q(0,1),q(1,1),A-x),B-y)-CONFIG.caras.gorroFino.guarda);if(r>t)H.setXYZ(i,...p.map((e,k)=>CAP[k]+(e-CAP[k])*t/r));}
}
// el dobladillo de la boca: la tela se metía en la cabeza a pedazos, con un tajo recto arriba. Mirado de frente, se busca por dónde entra y se le cose encima una vuelta pareja, apoyada en el pelo y la piel
function capuchaRuedo(g,u,X,T,mas,n0,fin,es,cu){
  const NX=150,NY=160,PA=0.002,y0=1.35,tela=new Float32Array(NX*NY).fill(9),cara=tela.slice(),A=g.attributes.position.array,I=g.index.array,C=CONFIG.caras.gorroFino.ruedo;
  const pinta=(M,a,b,c)=>{const n=Math.ceil(Math.max(Math.hypot(b[0]-a[0],b[1]-a[1]),Math.hypot(c[0]-a[0],c[1]-a[1]),Math.hypot(c[0]-b[0],c[1]-b[1]))/PA*1.4)||1;for(let i=0;i<=n;i++)for(let j=0;i+j<=n;j++){const s=i/n,w=j/n,o=1-s-w,x=Math.round((a[0]*o+b[0]*s+c[0]*w)/PA+NX/2),y=Math.round((a[1]*o+b[1]*s+c[1]*w-y0)/PA),z=a[2]*o+b[2]*s+c[2]*w;if(x>=0&&x<NX&&y>=0&&y<NY&&z<M[x+y*NX])M[x+y*NX]=z;}};
  const an=[];for(const t of T)if(es(t)){const q=[0,1,2].map(k=>X[fin(t[k])]);if(q[0][1]<y0)continue;pinta(tela,...q);an.push(t);}
  for(let t=0;t<I.length;t+=3)if(I[t]>=u.desde&&A[I[t]*3+1]>y0&&A[I[t]*3+2]<0.03)pinta(cara,...[0,1,2].map(k=>[...A.subarray(I[t+k]*3,I[t+k]*3+3)]));
  const H=g.userData.corte?.g;if(H){const P=H.attributes.position.array,J=H.index.array;for(let t=0;t<J.length;t+=3)if(P[J[t]*3+2]<0.03)pinta(cara,...[0,1,2].map(k=>[...P.subarray(J[t+k]*3,J[t+k]*3+3)]));}
  const N=57,te=i=>(i/(N-1)-0.5)*2*C.vuelta,en=(M,x,y)=>{const a=Math.round(x/PA+NX/2),b=Math.round((y-y0)/PA);return a<0||a>=NX||b<0||b>=NY?9:M[a+b*NX];},cy=1.49;
  let R=Array.from({length:N},(_,i)=>{const s=Math.sin(te(i)),c=Math.cos(te(i));for(let r=0.03;r<0.12;r+=0.001){let n=0;for(let e=0;e<6;e++){const x=s*(r+e*0.0015),y=cy+c*(r+e*0.0015);if(en(tela,x,y)<en(cara,x,y)-0.0005)n++;}if(n===6)return r;}return 0;});
  const val=R.filter(x=>x);if(val.length<N*0.7)return;for(let i=0;i<N;i++)if(!R[i]){let d=1;while(!R[i-d]&&!R[i+d])d++;R[i]=R[i-d]||R[i+d];}
  const liso=(V,n)=>{for(let v=0;v<n;v++)V=V.map((x,i)=>(V[Math.max(0,i-1)]+2*x+V[Math.min(N-1,i+1)])/4);return V;};
  R=liso(R.map((_,i)=>[...R].slice(Math.max(0,i-1),i+2).sort((a,b)=>a-b)[0]),10);
  // de adentro hacia afuera: a qué distancia del borde va cada fila y cuánto se levanta
  const pun=i=>_ctxS(0,7,Math.min(i,N-1-i)); // las puntas se pierden en la tela
  const F=C.filas.map(([d0,h0])=>{const de=i=>lerp(0.010,d0,pun(i)),al=i=>lerp(-0.004,h0,pun(i));const z=liso(R.map((r,i)=>{const s=Math.sin(te(i))*(r+de(i)),c=cy+Math.cos(te(i))*(r+de(i));let m=9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)m=Math.min(m,en(tela,s+a*PA,c+b*PA),en(cara,s+a*PA,c+b*PA));return m;}).map((z,i,V)=>z<9?z:V.find(x=>x<9)),6);return R.map((r,i)=>[Math.sin(te(i))*(r+de(i)),cy+Math.cos(te(i))*(r+de(i)),z[i]-al(i)]);});
  // el color sale de la tela de más cerca
  const cerca=p=>{let m=9,s=an[0][0];for(const t of an){const q=X[fin(t[0])],d=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);if(d<m){m=d;s=t[4]??t[0];}}return s;},ori=cerca(F[F.length-1][N>>1]); // un solo punto: entre uno y otro la foto cruza por otras prendas. Se corre apenas, porque sin avance el relieve no sabe para dónde va y sale con grano
  const pu=F.map(f=>f.map(p=>{X.push(p);return X.length-1;})),U=g.attributes.uv,V=pu.map((f,k)=>f.map((q,i)=>{mas.push({a:ori,b:ori,c:4,q,uv:[U.getX(ori)+i*1.5e-4,U.getY(ori)+k*3e-4]});return n0+mas.length-1;}));
  for(let k=1;k<F.length;k++)for(let i=1;i<N;i++){const a=V[k-1][i-1],b=V[k-1][i],c=V[k][i],d=V[k][i-1];T.push([a,c,b,cu,ori],[a,d,c,cu,ori]);}
}
// la linterna y las antiparras rodean la capucha: su cinta sigue la forma nueva, apoyada
function capuchaCinta(g,u,pt){
  const A=g.attributes.position.array,R=_trajePartes(g),M=new Map(),F=[];for(const q of pt)if(q.c===4){const d=q.p.map((x,k)=>x-CAP[k]),r=Math.hypot(...d);F.push([d[0]/r,d[1]/r,d[2]/r,r]);}
  for(const i of new Set(g.index.array)){if(i>=u.desde||A[i*3+1]<1.42)continue;const k=R(i);(M.get(k)||M.set(k,[]).get(k)).push(i);}
  for(const V of M.values()){if(V.length<60||V.length>700)continue;let a=[9,9,9],b=[-9,-9,-9];for(const i of V)for(let k=0;k<3;k++){a[k]=Math.min(a[k],A[i*3+k]);b[k]=Math.max(b[k],A[i*3+k]);}if(b[0]-a[0]<0.17||b[1]-a[1]>0.075||b[2]<0.06)continue;
    const L=V.map(i=>{const d=[0,1,2].map(k=>A[i*3+k]-CAP[k]),r=Math.hypot(...d);let m=0;for(const f of F){const c=(d[0]*f[0]+d[1]*f[1]+d[2]*f[2])/r;if(c>0.95){const e=f[3]*(1-(1-c)*1.2);if(e>m)m=e;}}return [i,d,r,m,Math.atan2(d[0],d[2])];});
    for(const [i,d,r,m,an] of L){const w=_ctxS(-0.085,-0.065,A[i*3+2]);if(!w||!m)continue;let bajo=9;for(const q of L)if(Math.abs(Math.atan2(Math.sin(q[4]-an),Math.cos(q[4]-an)))<0.12)bajo=Math.min(bajo,q[2]);const f=lerp(1,(m+0.0025+r-bajo)/r,w);for(const k of [0,2])A[i*3+k]=CAP[k]+d[k]*f;}}
}
function capuchaCose(p){
  const w=_capPeso(p);if(!w)return;const d=p.map((x,k)=>x-CAP[k]),r=Math.hypot(...d),y=p[1],a=Math.atan2(p[0],d[2]),na=_ctxS(1.49,1.40,y)*_ctxS(1.34,1.37,y); // la costura es un surco con labio; los pliegues caen hacia la nuca
  const h=-0.0022*Math.exp(-((p[0]/0.0035)**2))+0.0010*Math.exp(-(((Math.abs(p[0])-0.008)/0.004)**2))+na*(0.0045*Math.sin(a*7+Math.sin(y*60)*0.7)-0.004*Math.exp(-(((y-1.385)/0.012)**2)));
  for(let k=0;k<3;k++)p[k]=CAP[k]+d[k]*(1+h*w/r);
}
/* los filtros de las máscaras: la misma pieza de 18 lados en todos, con la rejilla pintada a pocos puntos. Se redondean y llevan una rejilla en relieve sobre un fondo negro (CONFIG.caras.rejilla) */
const filtroEje=(f,p)=>{const d=[0,1,2].map(k=>p[k]-f.c[k]),h=d[0]*f.a[0]+d[1]*f.a[1]+d[2]*f.a[2];return [h,Math.hypot(...d.map((x,k)=>x-f.a[k]*h))];};
const filtroVuelta=(f,p,q)=>{const [ha,ra]=filtroEje(f,p),[hb,rb]=filtroEje(f,q);return Math.abs(ha-hb)<0.0015&&Math.abs(ra-rb)<0.002&&ra>0.006;};
function filtrosBusca(g,u){
  const P=g.attributes.position.array,I=g.index.array,R=_trajePartes(g),M=new Map(),L=[];
  for(let t=0;t<I.length;t+=3){const y=P[I[t]*3+1];if(I[t]>=u.desde||y<1.27||y>1.5||P[I[t]*3+2]>0)continue;const k=R(I[t]);(M.get(k)||M.set(k,[]).get(k)).push(t);}
  for(const Q of M.values()){
    const p=i=>[P[i*3],P[i*3+1],P[i*3+2]];
    if(Q.length!==180)continue;const n=i=>p(i).map(x=>Math.round(x*2e4)).join(),J=new Map(),V=new Set();for(const t of Q)for(let k=0;k<3;k++){const i=I[t+k],q=n(i);V.add(i);(J.get(q)||J.set(q,{v:new Set(),t:[]}).get(q)).v.add(i);J.get(q).t.push([I[t+(k+1)%3],I[t+(k+2)%3]]);}
    // la tapa: el abanico de 18 con el centro más adelante; su vuelta es la única parte que se necesita
    const ce=[...J.values()].filter(q=>q.t.length===18).sort((a,b)=>P[[...a.v][0]*3+2]-P[[...b.v][0]*3+2])[0];if(!ce)continue;
    const bo=[...new Set(ce.t.flat().map(n))],c=[0,1,2].map(k=>bo.reduce((s,q)=>s+p([...J.get(q).v][0])[k],0)/bo.length),a=[0,0,0];
    for(const t of ce.t){const [u,v]=t.map(i=>p(i).map((x,k)=>x-c[k]));for(let k=0;k<3;k++)a[k]+=u[(k+1)%3]*v[(k+2)%3]-u[(k+2)%3]*v[(k+1)%3];}
    const l=Math.hypot(...a);for(let k=0;k<3;k++)a[k]/=l;const lx=Math.hypot(a[0],a[2]),x=[a[2]/lx,0,-a[0]/lx],y=[a[1]*x[2]-a[2]*x[1],a[2]*x[0]-a[0]*x[2],a[0]*x[1]-a[1]*x[0]],f={V:[...V],a,x,y,c};
    f.r=bo.reduce((s,q)=>s+filtroEje(f,p([...J.get(q).v][0]))[1],0)/bo.length;if(f.r<0.018||f.r>0.045)continue;L.push(f);
    // tapa y bisel quedan en círculos exactos: el calce a la cara los traía torcidos
    const be=[...new Set(bo.flatMap(q=>J.get(q).t.flat().map(n)))].filter(q=>!bo.includes(q)&&J.get(q)!==ce),re=(q,h,r)=>{for(const i of J.get(q).v){const d=p(i).map((x,k)=>x-c[k]),z=d[0]*a[0]+d[1]*a[1]+d[2]*a[2],e=d.map((x,k)=>x-a[k]*z),l=Math.hypot(...e)||1;for(let k=0;k<3;k++)P[i*3+k]=c[k]+a[k]*h+e[k]*r/l;}},rb=be.reduce((s,q)=>s+filtroEje(f,p([...J.get(q).v][0]))[1],0)/(be.length||1);
    for(const q of bo)re(q,0,f.r);for(const q of be)re(q,-0.003,rb);for(const i of ce.v)for(let k=0;k<3;k++)P[i*3+k]=c[k];
  }
  return L;
}
function filtroRejilla(g,f,id,X,T,mas,n0){
  const C=CONFIG.caras.rejilla,uv=REJILLA_UV[id];if(!uv)return;const vn=uv[4]&&VALVULA_UV[id],pano=uv[4]&&!vn; // de paño: un disco apenas abombado, sin rejilla. Con válvula, llevan rejilla sobre el negro de sus ranuras: el disco pelado se veía como una tapa blanca
  f.negro=vn?vn.slice(2,4):uv.slice(0,2);f.claro=uv.slice(2,4);
  const {a,c,r,x,y}=f,o=f.V[0],fin=i=>i<n0?X[f.de.get(i)]:X[mas[i-n0].q],tapa=new Set();
  T.forEach((t,i)=>{if(filtroDe(f,t)&&[0,1,2].every(k=>{const [h,d]=filtroEje(f,fin(t[k]));return h>-0.0013&&d<r+0.0012;}))tapa.add(i);});
  const pun=(u,v,h,col)=>{X.push([0,1,2].map(k=>c[k]+x[k]*u+y[k]*v+a[k]*h));mas.push({a:f.V[0],b:f.V[0],c:5,q:X.length-1,uv:col});return n0+mas.length-1;},cara=(p,q,s,t)=>T.push([p,q,s,f.z,o],[p,s,t,f.z,o]),pol=(q,w)=>[Math.cos(w)*q,Math.sin(w)*q];
  const fo=pano?-0.0012:-C.hondo,al=fo+C.alto,m=C.barra/2,ri=r*0.88,N=36,ray=C.rayos.split(" ").includes(id),W=6.28319;
  const me=pun(0,0,fo+(pano?0.0016:0),f.negro),bo=Array.from({length:N},(_,i)=>pun(...pol(ri+0.0005,i/N*W),fo,f.negro));for(let i=0;i<N;i++)T.push([me,bo[i],bo[(i+1)%N],f.z,o]);
  const aro=(q,an,N)=>{const L=[[q-an*1.25,fo],[q-an,al],[q+an,al],[q+an*1.25,fo]],A=Array.from({length:N},(_,i)=>L.map(([d,h])=>pun(...pol(d,i/N*W),h,f.claro)));for(let i=0;i<N;i++)for(let k=0;k<3;k++)cara(A[i][k],A[i][k+1],A[(i+1)%N][k+1],A[(i+1)%N][k]);};
  const bor=[[r+0.0012,-0.0011],[r-0.0004,0.0003],[ri+0.0006,0.0003],[ri,-0.0005],[ri,fo]],B=Array.from({length:N},(_,i)=>bor.map(([d,h])=>pun(...pol(d,i/N*W),h,f.claro)));for(let i=0;i<N;i++)for(let k=0;k<4;k++)cara(B[i][k+1],B[i][k],B[(i+1)%N][k],B[(i+1)%N][k+1]);
  const quita=()=>{const Z=T.filter((_,i)=>!tapa.has(i));T.length=0;for(const t of Z)T.push(t);};if(pano)return quita();
  if(!ray){aro(ri*0.7,m,30);aro(ri*0.4,m,20);}
  const n=ray?16:8,r0=r*(ray?0.16:0.1);for(let i=0;i<n;i++){const w=(i+0.5)/n*W,co=Math.cos(w),si=Math.sin(w),L=[[-m*1.25,fo],[-m,al-0.0002],[m,al-0.0002],[m*1.25,fo]],A=[r0,ri].map(d=>L.map(([t,h])=>pun(co*d-si*t,si*d+co*t,h,f.claro)));for(let k=0;k<3;k++)cara(A[0][k],A[1][k],A[1][k+1],A[0][k+1]);}
  const ce=pun(0,0,al+0.0005,f.claro),H=Array.from({length:16},(_,i)=>[pun(...pol(r0*1.15,i/16*W),al,f.claro),pun(...pol(r0*1.3,i/16*W),fo,f.claro)]);for(let i=0;i<16;i++){const j=(i+1)%16;T.push([ce,H[i][0],H[j][0],f.z,o]);cara(H[i][0],H[i][1],H[j][1],H[j][0]);}
  quita();
}
const filtroDe=(f,t)=>(f.en||(f.en=new Set(f.V))).has(t[4]??t[0]);
// el cuerpo de goma de la máscara: se parte como los gorros para que su contorno no se vea facetado
function gomaBusca(g,u){
  const P=g.attributes.position.array,R=_trajePartes(g),M=new Map();for(const i of new Set(g.index.array)){if(i>=u.desde||P[i*3+1]<1.28||P[i*3+1]>1.52)continue;const k=R(i);(M.get(k)||M.set(k,[]).get(k)).push(i);}
  for(const V of M.values()){if(V.length<260||V.length>310)continue;let a=9,b=-9,z=9,x=0;for(const i of V){a=Math.min(a,P[i*3+1]);b=Math.max(b,P[i*3+1]);z=Math.min(z,P[i*3+2]);x=Math.max(x,Math.abs(P[i*3]));}if(z<-0.115&&b-a>0.09&&b-a<0.16&&x<0.085)return V.concat([...M.values()].find(W=>W.length>194&&W.length<203&&W.every(i=>P[i*3+1]>1.34&&P[i*3+1]<1.47&&P[i*3+2]<-0.05&&P[i*3+2]>-0.105))||[]);} // con su aro de adentro, si lo tiene suelto
  return null;
}
// a los lados de la nariz la goma tiene unos triángulos con otra pintura, que brillaban como cinta adhesiva: toman la del resto
function gomaParche(g,X,T,mas,n0,fin,go){
  const U=g.attributes.uv,P=g.attributes.position.array;let v=-1,m=9;for(const i of go){const d=Math.abs(P[i*3])+Math.abs(P[i*3+1]-1.43)-P[i*3+2]*-0.3;if(d<m){m=d;v=i;}}if(v<0)return;
  const nue=new Map(),de=i=>{let j=nue.get(i);if(j===undefined){const p=X[fin(i)];mas.push({a:v,b:v,c:3,q:fin(i),uv:[U.getX(v)+(p[0]+0.03)*0.02,U.getY(v)+(p[2]+0.1)*0.02]});nue.set(i,j=n0+mas.length-1);}return j;};
  T.forEach((t,k)=>{const w=t[4]??t[0];if(!go.has(w))return;const c=[0,1,2].map(e=>(X[fin(t[0])][e]+X[fin(t[1])][e]+X[fin(t[2])][e])/3);if(c[1]<1.438||Math.abs(c[0])<0.006||Math.abs(c[0])>0.034)return;T[k]=[de(t[0]),de(t[1]),de(t[2]),t[3],w];});
}
// el labio de goma que sella contra la cara: un cordón redondo y continuo por todo el contorno, que de frente se veía en tramos rectos (CONFIG.caras.gorroFino.labio)
function gomaLabio(g,X,T,mas,n0,fin,go,z,[N,gr]){
  const U=g.attributes.uv,P=g.attributes.position.array,S=6,L=[],de=t=>go.has(t[4]??t[0]);let v=-1,m=9,y0=9,y1=-9;
  for(const i of go){const d=Math.abs(P[i*3])+Math.abs(P[i*3+1]-1.43)+P[i*3+2]*0.3;if(d<m){m=d;v=i;}}
  for(const t of T)if(de(t))for(let k=0;k<3;k++){const a=X[fin(t[k])],b=X[fin(t[(k+1)%3])];y0=Math.min(y0,a[1]);y1=Math.max(y1,a[1]);for(let e=0;e<4;e++)L.push(a.map((x,j)=>x+(b[j]-x)*e/4));}
  if(v<0||!L.length)return;const cy=(y0+y1)/2,B=Array.from({length:N},()=>null);
  for(const p of L){const r=Math.hypot(p[0],p[1]-cy),d=Math.floor((Math.atan2(p[0],p[1]-cy)/6.2832+1)*N)%N;if(!B[d]||r>B[d][0])B[d]=[r,p[2]];}
  if(B.filter(b=>!b).length>N/4)return;for(let d=0;d<N;d++)if(!B[d])for(let e=1;e<N;e++){const b=B[(d+e)%N];if(b){B[d]=[...b];break;}}
  let H=B;for(let q=0;q<5;q++)H=H.map((b,d)=>b.map((x,k)=>(H[(d+N-1)%N][k]+2*x+H[(d+1)%N][k])/4));
  // se apoya en la piel: hundido en la mejilla quedaba cortado a medio camino, en puntas
  const u=g.userData.cabeza;if(u){const D=CABEZA.d,I=g.index.array,W=0.002,M=new Map(),k=(x,y)=>Math.round(x/W)*1000+Math.round(y/W);
    for(let t=0;t<I.length;t+=3){const q=[I[t],I[t+1],I[t+2]];if(q.some(i=>i<u.desde||i>=u.desde+D.nv||D.tipo[i-u.desde]||P[i*3+2]>-0.02||Math.abs(P[i*3])>0.09||P[i*3+1]<y0-0.02||P[i*3+1]>y1+0.02))continue;
      const [a,b,c]=q.map(i=>[P[i*3],P[i*3+1],P[i*3+2]]),n=Math.ceil(Math.max(Math.hypot(a[0]-b[0],a[1]-b[1]),Math.hypot(b[0]-c[0],b[1]-c[1]),Math.hypot(c[0]-a[0],c[1]-a[1]))/W*1.5)||1;
      for(let e=0;e<=n;e++)for(let f=0;f<=n-e;f++){const o=n-e-f,z=(a[2]*o+b[2]*e+c[2]*f)/n,h=k((a[0]*o+b[0]*e+c[0]*f)/n,(a[1]*o+b[1]*e+c[1]*f)/n);if(!(M.get(h)<z))M.set(h,z);}}
    const falta=()=>H.map(([r,w],d)=>{const a=(d+0.5)/N*6.2832;let z=0;for(const e of [r-gr*1.2,r,r+gr*0.5]){const h=M.get(k(Math.sin(a)*e,cy+Math.cos(a)*e));if(h<z)z=h;}return z?Math.max(0,Math.min(0.012,w-z+gr*0.15)):0;});
    let F=falta();const F0=F;for(let q=0;q<4;q++)F=F.map((f,d)=>Math.max(F0[d],(F[(d+N-1)%N]+2*f+F[(d+1)%N])/4));H=H.map(([r,w],d)=>[r,w-F[d]]);}
  const A=H.map(([r,w],d)=>{const a=(d+0.5)/N*6.2832;return Array.from({length:S},(_,k)=>{const o=k/S*6.2832,e=r-gr*0.35+Math.cos(o)*gr;X.push([Math.sin(a)*e,cy+Math.cos(a)*e,w+Math.sin(o)*gr*1.25]);mas.push({a:v,b:v,c:3,q:X.length-1,uv:[U.getX(v)+(d%9)*1e-4,U.getY(v)+k*1e-4]});return n0+mas.length-1;});});
  for(let d=0;d<N;d++)for(let k=0;k<S;k++){const a=A[d],b=A[(d+1)%N],j=(k+1)%S;T.push([a[k],b[j],b[k],z,v],[a[k],a[j],b[j],z,v]);}
}
/* la válvula del medio de la máscara: un tapón de 10 lados con las ranuras pintadas. Se arma de nuevo, redonda y con las ranuras hundidas */
function valvulaBusca(g,u,id){
  if(!VALVULA_UV[id])return null;const P=g.attributes.position.array,I=g.index.array,R=_trajePartes(g),M=new Map();for(const i of new Set(I)){if(i>=u.desde||P[i*3+1]<1.3||P[i*3+1]>1.5)continue;const k=R(i);(M.get(k)||M.set(k,[]).get(k)).push(i);}
  for(const V of M.values()){if(V.length<40||V.length>51)continue;const q=[0,1,2].map(e=>V.reduce((m,i)=>[Math.min(m[0],P[i*3+e]),Math.max(m[1],P[i*3+e])],[9,-9])),d=q.map(b=>b[1]-b[0]);if(Math.abs(q[0][0]+q[0][1])>0.012||d[0]<0.026||d[0]>0.044||Math.abs(d[0]-d[1])>0.007||q[2][1]>-0.09)continue;
    const S=new Set(V),a=[0,0,0];for(let t=0;t<I.length;t+=3){if(!S.has(I[t]))continue;const p=[0,1,2].map(e=>[0,1,2].map(k=>P[I[t+e]*3+k])),x=p[1].map((v,k)=>v-p[0][k]),y=p[2].map((v,k)=>v-p[0][k]),n=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];if(-n[2]>Math.hypot(...n)*0.8)for(let k=0;k<3;k++)a[k]+=n[k];}
    const l=Math.hypot(...a);if(!l)return null;for(let k=0;k<3;k++)a[k]/=l;a[0]=0;const al=V.map(i=>P[i*3]*a[0]+P[i*3+1]*a[1]+P[i*3+2]*a[2]),h1=Math.max(...al),fr=V.filter((i,k)=>al[k]>h1-0.0015),c=[0,1,2].map(k=>{const b=fr.map(i=>P[i*3+k]);return (Math.min(...b)+Math.max(...b))/2;}),r=fr.reduce((m,i)=>Math.max(m,Math.hypot(P[i*3]-c[0],P[i*3+1]-c[1])),0);
    return {V,a,c,r:Math.max(r,d[0]/2-0.001),x:[1,0,0],y:[0,-a[2],a[1]],h:h1-Math.min(...al)};}
  return null;
}
function valvulaArma(f,id,X,T,mas,n0){
  const uv=VALVULA_UV[id],gr=uv.slice(0,2),ne=uv.slice(2),{a,c,r,x,y,h}=f,o=f.V[0],N=28,W=6.28319,pun=(u,v,d,q)=>{X.push([0,1,2].map(k=>c[k]+x[k]*u+y[k]*v+a[k]*d));mas.push({a:o,b:o,c:5,q:X.length-1,uv:q});return n0+mas.length-1;},ca=(p,q,s,t)=>T.push([p,q,s,f.z,o],[p,s,t,f.z,o]);
  const ri=r*0.8,fo=-0.0028,L=[[r*1.02,-h],[r*1.02,-0.0016],[r*0.97,0],[ri+0.0005,0],[ri,-0.0005],[ri,fo]],A=Array.from({length:N},(_,i)=>{const w=i/N*W;return L.map(([d,z])=>pun(Math.cos(w)*d,Math.sin(w)*d,z,gr));});
  for(let i=0;i<N;i++)for(let k=0;k<L.length-1;k++)ca(A[i][k],A[i][k+1],A[(i+1)%N][k+1],A[(i+1)%N][k]);
  const me=pun(0,0,fo,ne),B=Array.from({length:N},(_,i)=>pun(Math.cos(i/N*W)*ri,Math.sin(i/N*W)*ri,fo,ne));for(let i=0;i<N;i++)T.push([me,B[i],B[(i+1)%N],f.z,o]);
  // cuatro lamas, como una persiana: el canto de arriba más afuera que el de abajo
  for(let k=0;k<4;k++){const v=(k-1.5)*ri*0.44,g=ri*0.13,s=w=>Math.sqrt(Math.max(0,ri*ri-w*w)),Q=[[v-g*1.2,fo],[v-g,-0.0012],[v+g,-0.0003],[v+g*1.2,fo]].map(([w,z])=>[pun(-s(w),w,z,gr),pun(s(w),w,z,gr)]);for(let e=0;e<3;e++)ca(Q[e][0],Q[e+1][0],Q[e+1][1],Q[e][1]);}
}
/* anteojos: eran un tubo de 4 mm de 12 lados, hundidos en la máscara y con el gancho de la patilla suelto junto al lóbulo. Se arman de nuevo: aro fino, puente curvo y patilla que rodea la oreja,
   y se adelantan lo justo para apoyarse en la máscara o el pañuelo (CONFIG.caras.lentes) */
function lentesBusca(g,u){
  const P=g.attributes.position.array,R=_trajePartes(g),M=new Map(),l=(V,e)=>V.reduce((m,i)=>[Math.min(m[0],P[i*3+e]),Math.max(m[1],P[i*3+e])],[9,-9]);
  for(const i of new Set(g.index.array)){if(i>=u.desde||P[i*3+1]<1.3||P[i*3+1]>1.53)continue;const k=R(i);(M.get(k)||M.set(k,[]).get(k)).push(i);}
  const aro=[...M.values()].filter(V=>{if(V.length<70||V.length>100)return false;const [x,y,z]=[0,1,2].map(e=>l(V,e));return z[1]-z[0]<0.012&&z[1]<-0.09&&y[0]>1.415&&x[1]-x[0]>0.036&&x[1]-x[0]<0.06&&Math.abs(y[1]-y[0]-x[1]+x[0])<0.01;});if(aro.length!==2)return null;
  aro.sort((a,b)=>P[a[0]*3]-P[b[0]*3]);const c=aro.map(V=>[0,1,2].map(e=>(l(V,e)[0]+l(V,e)[1])/2)),pat=[...M.values()].filter(V=>V.length===48||V.length===150||V.length===300),L=pat.filter(V=>V.length===48&&l(V,2)[1]-l(V,2)[0]>0.05);if(L.length!==2)return null;L.sort((a,b)=>P[a[0]*3]-P[b[0]*3]);
  // el codo de cada patilla y dónde llega a la oreja
  const pun=L.map(V=>{const [a,b]=l(V,2),m=f=>{const Q=V.filter(i=>f(P[i*3+2]));return [0,1,2].map(e=>Q.reduce((s,i)=>s+P[i*3+e],0)/Q.length);};return [m(z=>z<a+0.004),m(z=>z>b-0.004)];});
  return {V:[...aro,...pat].flat(),aro,c,r:(l(aro[0],0)[1]-l(aro[0],0)[0])/2-0.002,pun};
}
function lentesArma(g,f,u,X,T,mas,n0){
  const C=CONFIG.caras.lentes,P=g.attributes.position.array,I=g.index.array,su=new Set(f.V),z=new Map(),o=f.V[0],W=6.28319,t=C.grosor/2,r=f.r+C.ancho,K=(x,y)=>Math.round(x*1000)*1000+Math.round(y*1000);
  // hasta dónde llega por delante lo que hay detrás de los aros, milímetro a milímetro
  const y0=f.c[0][1]-r-0.01,y1=f.c[0][1]+r+0.012;for(let k=0;k<I.length;k+=3){if(su.has(I[k]))continue;const p=[0,1,2].map(e=>[0,1,2].map(q=>P[I[k+e]*3+q]));if(p.some(q=>q[2]>-0.04)||p.every(q=>q[1]<y0)||p.every(q=>q[1]>y1)||p.every(q=>Math.abs(q[0])>0.075))continue;
    const n=Math.ceil(Math.max(Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]),Math.hypot(p[2][0]-p[0][0],p[2][1]-p[0][1]),Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]))/0.0008)||1;for(let i=0;i<=n;i++)for(let j=0;i+j<=n;j++){const q=p[0].map((v,e)=>v+(p[1][e]-v)*i/n+(p[2][e]-v)*j/n),c=K(q[0],q[1]);if(!(z.get(c)<q[2]))z.set(c,q[2]);}}
  const aro=(s,w,dy)=>{const c=f.c[s];return [c[0]+Math.cos(w)*r,c[1]+dy+Math.sin(w)*r,c[2]];};let me=9,dy=0,dz=0;
  for(let a=0;a<=C.sube;a+=0.001){let d=0;for(const s of [0,1])for(let i=0;i<48;i++){const [x,y,q]=aro(s,i/48*W,a),h=z.get(K(x,y));if(h!==undefined)d=Math.max(d,q+t+0.0004-h);}if(d+a*0.8<me){me=d+a*0.8;dy=a;dz=Math.min(d,C.sale);}}
  // un tubo por los puntos L: 5 lados, tapado en las puntas; ce: cerrado
  const uv=[g.attributes.uv.getX(o),g.attributes.uv.getY(o)],tubo=(L,rr,ce)=>{const n=L.length,A=L.map((p,i)=>{const a=L[ce?(i+n-1)%n:Math.max(0,i-1)],b=L[ce?(i+1)%n:Math.min(n-1,i+1)],d=b.map((v,k)=>v-a[k]),l=Math.hypot(...d);for(let k=0;k<3;k++)d[k]/=l;const e=Math.abs(d[2])<0.8?[0,0,1]:[0,1,0],x=[e[1]*d[2]-e[2]*d[1],e[2]*d[0]-e[0]*d[2],e[0]*d[1]-e[1]*d[0]],lx=Math.hypot(...x);for(let k=0;k<3;k++)x[k]/=lx;
      const y=[d[1]*x[2]-d[2]*x[1],d[2]*x[0]-d[0]*x[2],d[0]*x[1]-d[1]*x[0]],R=typeof rr==="function"?rr(i/(n-1)):rr;return Array.from({length:5},(_,k)=>{const w=k/5*W;X.push(p.map((v,q)=>v+(x[q]*Math.cos(w)+y[q]*Math.sin(w))*R));mas.push({a:o,b:o,c:3,q:X.length-1,uv});return n0+mas.length-1;});});
    for(let i=0;i<(ce?n:n-1);i++)for(let k=0;k<5;k++){const a=A[i],b=A[(i+1)%n],j=(k+1)%5;T.push([a[k],b[j],b[k],f.z,o],[a[k],a[j],b[j],f.z,o]);}
    if(!ce)for(const [a,v] of [[A[0],1],[A[n-1],0]])for(let k=1;k<4;k++)T.push(v?[a[0],a[k+1],a[k],f.z,o]:[a[0],a[k],a[k+1],f.z,o]);};
  const Z=p=>[p[0],p[1],p[2]-dz],cur=(L,n)=>{const k=new THREE.CatmullRomCurve3(L.map(p=>new THREE.Vector3(...p)));return k.getPoints(n).map(p=>p.toArray());};
  for(const s of [0,1]){const v=s?1:-1;tubo(Array.from({length:32},(_,i)=>Z(aro(s,i/32*W,dy))),t,true);
    const h=Z(aro(s,s?0.32:3.1416-0.32,dy)),[co,or]=f.pun[s];h[0]+=v*t*0.6;
    tubo([h,[h[0]+v*0.004,h[1]+0.0005,h[2]+0.0005]],t*1.25); // la bisagra
    tubo(cur([[h[0]+v*0.003,h[1],h[2]+0.001],[lerp(h[0],co[0],0.75),lerp(h[1],co[1],0.4),lerp(h[2],co[2],0.45)],[co[0]+v*0.001,lerp(h[1],or[1],0.45),co[2]+0.006],[lerp(co[0],or[0],0.6),lerp(h[1],or[1],0.75),lerp(co[2],or[2],0.55)],[or[0],or[1],or[2]],[or[0]-v*0.002,or[1]-0.007,or[2]+0.011],[or[0]-v*0.005,or[1]-0.021,or[2]+0.016]],18),q=>t*(0.8+0.25*q));}
  const a=Z(aro(0,0.42,dy)),b=Z(aro(1,3.1416-0.42,dy)),m=[(a[0]+b[0])/2,(a[1]+b[1])/2+0.0045,(a[2]+b[2])/2-0.0035];tubo(cur([a,[lerp(a[0],m[0],0.55),m[1]-0.0008,m[2]+0.0012],m,[lerp(b[0],m[0],0.55),m[1]-0.0008,m[2]+0.0012],b],10),t*0.95);
  lentesVidrio(g,[0,1].map(s=>[f.c[s][0],f.c[s][1]+dy,f.c[s][2]-dz]),r-t*0.5);
}
// el cristal: un casquete apenas curvo dentro de cada aro. Va en su propia malla (peloViste lo cuelga) para no mezclar transparencias con la ropa
function lentesVidrio(g,ce,r){
  const pos=[],nor=[],si=[],sw=[],ix=[],hu=g.userData.huesos.indexOf("head"),N=28,R=0.09;
  for(const c of ce){const i0=pos.length/3;for(let a=0;a<=3;a++)for(let k=0;k<(a?N:1);k++){const w=k/N*6.28319,q=r*a/3,x=Math.cos(w)*q,y=Math.sin(w)*q,z=R-Math.sqrt(R*R-q*q)-r*r/2/R;
      pos.push(c[0]+x,c[1]+y,c[2]+z);nor.push(x/R,y/R,-Math.sqrt(1-q*q/R/R));si.push(hu,0,0,0);sw.push(1,0,0,0);}
    const v=(a,k)=>a?i0+1+(a-1)*N+k%N:i0;for(let k=0;k<N;k++){ix.push(i0,v(1,k+1),v(1,k));for(let a=1;a<3;a++)ix.push(v(a,k),v(a,k+1),v(a+1,k+1),v(a,k),v(a+1,k+1),v(a+1,k));}}
  const G=g.userData.lentes=new THREE.BufferGeometry();for(const [n,L,z] of [["position",pos,3],["normal",nor,3],["skinWeight",sw,4]])G.setAttribute(n,new THREE.Float32BufferAttribute(L,z));G.setAttribute("skinIndex",new THREE.Float32BufferAttribute(si,4));G.setIndex(ix);
}
// deja ver el ojo casi entero y suma solo el reflejo: por eso no usa la transparencia común, que también lo apagaría
function lentesMat(){
  return lentesMat.m||(lentesMat.m=new THREE.MeshStandardMaterial({color:0x000000,roughness:0.06,metalness:0,envMapIntensity:CONFIG.caras.lentes.reflejo,opacity:CONFIG.caras.lentes.tinte,transparent:true,depthWrite:false,
    blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor}));
}
/* gorros, jockeys, cascos y pañuelos venían con pocos triángulos: el contorno se veía a pedazos y las abolladuras quedaban en punta. Se alisa la copa y cada triángulo se parte siguiendo
   la curva de sus normales (PN). Los puntos nuevos van al final de la malla: las versiones livianas siguen usando los de antes */
// por tramos (yield): lo arma cuerpoArma sin detener el cuadro. De una vez eran hasta 0,9 s en la entrada a la calle
function* gorroFino(g,quien){
  const u=g.userData.cabeza;if(u)vidrioHunde(g,u);if(u?.gorro)viseraSube(g,u,u.gorro.O);yield;const ca=u?capuchaBusca(g,u):null;yield;const Q=!ca&&u?.gorro||{gor:[],mas:[],correa:[],O:new THREE.Vector3()};const fi=u?filtrosBusca(g,u):[],len=u?lentesBusca(g,u):null;yield;const va=u?valvulaBusca(g,u,quien):null,cm=u?mcorBusca(g,u).filter(l=>(!ca||l.lente||l.luz)&&!(l.cintillo&&Q.gor.filter(i=>!l.V.includes(i)).length>300)):[];if(!u||!Q.gor.length&&!u.telas&&!ca&&!fi.length&&!len&&!va&&!cm.length)return;const C=CONFIG.caras.gorroFino,A=g.attributes,O=Q.O,es=new Map();for(const i of Q.mas)es.set(i,1);for(const i of Q.gor)es.set(i,2);for(const i of ca||[])es.set(i,4);for(const f of fi)for(const i of f.V)es.set(i,5);for(const i of u.telas||[])if(!es.has(i))es.set(i,3);if(len)for(const i of len.V)es.set(i,3);if(va)for(const i of va.V)es.set(i,5);for(const z of cm)for(const i of z.V)es.set(i,3);mcorEtiqueta(g,u,fi);yield;const go=new Set((fi.length||quien==="elisa")&&gomaBusca(g,u)||[]);for(const i of go)es.set(i,3);
  const P=A.position.array,pt=[],id=new Map(),de=new Map(); // pt: puntos juntando los repetidos (costuras de la textura)
  for(const [i,c] of es){const k=c+","+Math.round(P[i*3]*2e4)+","+Math.round(P[i*3+1]*2e4)+","+Math.round(P[i*3+2]*2e4);let q=id.get(k);if(q===undefined){id.set(k,q=pt.length);pt.push({p:[P[i*3],P[i*3+1],P[i*3+2]],c,ve:new Set()});}de.set(i,q);}
  const J=g.index.array,e=g.userData.extras,cr0=e.cristal;let T=[];const pone=[];
  for(let t=0;t<J.length;t+=3){const c=es.get(J[t]);if(!c||J[t]>=u.desde||!es.has(J[t+1])||!es.has(J[t+2])){pone.push(t);continue;}T.push([J[t],J[t+1],J[t+2],cr0!=null&&t<cr0?1:0]);const v=[0,1,2].map(k=>de.get(J[t+k]));for(let k=0;k<3;k++)pt[v[k]].ve.add(v[(k+1)%3]).add(v[(k+2)%3]);}
  for(const z of [len,va,...cm])if(z){const su=new Set(z.V);T=T.filter(t=>!su.has(t[0]));}
  // abolladuras: ida y vuelta (Taubin), para no achicar la copa. El ala y el borde no se tocan
  const copa=pt.filter(q=>q.c===2&&q.ve.size>2);for(const q of copa){const [x,y,z]=[0,1,2].map(k=>q.p[k]-O.toArray()[k]),r=Math.hypot(x,y,z);q.w=_ctxS(0.045,0.085,y)*_ctxS(0.19,0.165,r);}
  yield;for(const q of copa)q.vl=[...q.ve];
  for(let v=0;v<C.alisa*2;v++){const f=v%2?-0.53:0.5;for(const q of copa){const L=q.vl,n=L.length;let x=0,y=0,z=0;for(let j=0;j<n;j++){const p=pt[L[j]].p;x+=p[0]/n;y+=p[1]/n;z+=p[2]/n;}q.n=[x,y,z];}for(const q of copa)for(let k=0;k<3;k++)q.p[k]+=(q.n[k]-q.p[k])*f*q.w;}
  for(const [i,q] of de)P.set(pt[q].p,i*3);
  yield;
  // el forro del borde: sus puntas asomaban bajo la vuelta, como dientes. Queda apenas más arriba que el canto de afuera
  {const NG=72,bo=new Float32Array(NG).fill(9),ba=bo.slice(),ra=new Float32Array(NG),fu=new Set(),o=O.toArray(),dir=p=>(Math.atan2(p[0]-o[0],p[2]-o[2])/6.2832+1)*NG%NG|0,rad=p=>Math.hypot(p[0]-o[0],p[2]-o[2]);
    // lo que mira hacia afuera, y de eso solo la capa de más afuera: el forro también tiene caras que miran para allá
    const mira=[];for(const t of T){const v=[0,1,2].map(k=>de.get(t[k]));if(pt[v[0]].c>2)continue;const [a,b,c]=v.map(q=>pt[q].p),n=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(new THREE.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize(),r=rad(a);if((n.x*(a[0]-o[0])+n.z*(a[2]-o[2]))/(r||1)<0.7||Math.min(a[1],b[1],c[1])>o[1]+0.06)continue;
      const M=[];for(let k=0;k<3;k++){const p=pt[v[k]].p,q=pt[v[(k+1)%3]].p;for(let e=0;e<8;e++){const m=[p[0]+(q[0]-p[0])*e/8,p[1]+(q[1]-p[1])*e/8,p[2]+(q[2]-p[2])*e/8];M.push([dir(m),m[1],rad(m)]);}}mira.push([v,M]);for(const [d,y] of M)ba[d]=Math.min(ba[d],y);}
    for(const [,M] of mira)for(const [d,y,r] of M)if(y<ba[d]+0.012)ra[d]=Math.max(ra[d],r); // a la altura del canto: la correa de la linterna, más arriba, sobresale más
    for(const [v,M] of mira){if(M.some(([d,,r])=>r<ra[d]-0.007))continue;for(const q of v)fu.add(q);for(const [d,y] of M)bo[d]=Math.min(bo[d],y);}
    // el canto de afuera también venía en zigzag, medio centímetro: se empareja con el promedio de su vecindad. Donde hay visera no se toca
    const me=[...ra].sort((a,b)=>a-b)[NG>>1],li=bo.map((_,d)=>{let s=0,n=0;for(let e=-5;e<6;e++){const k=(d+e+NG)%NG;if(bo[k]>8||ra[k]>me+0.022)return 9;const w=6-Math.abs(e);s+=bo[k]*w;n+=w;}return s/n;});
    const cu=p=>{const a=(Math.atan2(p[0]-o[0],p[2]-o[2])/6.2832+1)*NG-0.5,k=Math.floor(a),u=li[(k+NG)%NG],v=li[(k+1)%NG];return Math.max(u,v)>8?9:lerp(u,v,a-k);};
    pt.forEach((q,i)=>{if(q.c>2)return;const y=cu(q.p),d=dir(q.p),b=bo[d];if(fu.has(i)){if(y<8&&(q.p[1]<y||q.p[1]<b+0.007&&q.p[1]<y+0.007))q.p[1]=y;}else{const h=(y<8?y:b)+0.0025;if(b<9&&q.p[1]<h&&q.p[1]>h-0.03&&rad(q.p)<ra[d]-0.002)q.p[1]=h;}});for(const [i,q] of de)P.set(pt[q].p,i*3);}
  yield;const ala=Q.gor.length&&gorroAla(pt,T,de,O);if(Q.gor.length){cascoMete(g,u,pt,T,de,es,O);}
  if(ca){yield;capuchaAlisa(pt,T,de);capuchaCinta(g,u,pt);}
  for(const [i,q] of de)P.set(pt[q].p,i*3);
  const X=pt.map(q=>q.p),mas=[],fin=i=>i<n0?de.get(i):mas[i-n0].q,n0=A.position.count; // mas: puntos nuevos {a,b: de qué par salen, q: su lugar en X}
  const qg=new Set();for(const i of go)qg.add(de.get(i));
  const qf=new Map();for(const f of fi)for(const i of f.V)qf.set(de.get(i),f);
  const normales=()=>{const N=X.map(()=>[0,0,0]),F=new Array(T.length);
    for(let i=0;i<T.length;i++){const t=T[i],i0=fin(t[0]),i1=fin(t[1]),i2=fin(t[2]),a=X[i0],b=X[i1],c=X[i2],x0=b[0]-a[0],x1=b[1]-a[1],x2=b[2]-a[2],y0=c[0]-a[0],y1=c[1]-a[1],y2=c[2]-a[2],f=F[i]=[x1*y2-x2*y1,x2*y0-x0*y2,x0*y1-x1*y0];
      for(let k=0;k<3;k++){const n=N[k?k>1?i2:i1:i0];n[0]+=f[0];n[1]+=f[1];n[2]+=f[2];}}
    for(const n of N){const l=Math.hypot(n[0],n[1],n[2])||1;n[0]/=l;n[1]/=l;n[2]/=l;}return [N,F];};
  const KP=1<<22; // la clave de un canto: sus dos puntos en un solo número
  for(let v=0;v<C.parte;v++){yield;
    const [N,F]=normales(),ar=new Map(),K=(a,b)=>a<b?a*KP+b:b*KP+a,U=(a,b)=>{const p=F[a],q=F[b];return (p[0]*q[0]+p[1]*q[1]+p[2]*q[2])/((Math.hypot(p[0],p[1],p[2])*Math.hypot(q[0],q[1],q[2]))||1);};
    T.forEach((t,i)=>{if(v&&es.get(t[4]??t[0])<2)return;for(let k=0;k<3;k++){const c=K(fin(t[k]),fin(t[(k+1)%3])),o=ar.get(c);o?o.f.push(i):ar.set(c,{f:[i]});}});yield;
    for(const [c,o] of ar){const b=c%KP,a=(c-b)/KP,p=X[a],q=X[b];if(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])<(qf.has(a)?0.007:qg.has(a)?(ca?C.goma[1]:C.goma[0]):ca?C.capucha:C.largo)||qf.has(a)&&!filtroVuelta(qf.get(a),p,q))continue; // ya es corto, o es el costado de un filtro: solo su vuelta se redondea
      const vivo=o.f.length!==2||U(o.f[0],o.f[1])<0.5,m=[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2];
      if(!vivo){const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],w1=d[0]*N[a][0]+d[1]*N[a][1]+d[2]*N[a][2],w2=-(d[0]*N[b][0]+d[1]*N[b][1]+d[2]*N[b][2]);for(let k=0;k<3;k++)m[k]-=(w1*N[a][k]+w2*N[b][k])/8;}
      const fl=qf.get(a);if(fl){const ra=filtroEje(fl,p)[1],rb=filtroEje(fl,q)[1];{for(let k=0;k<3;k++)m[k]=(p[k]+q[k])/2;const [h,r]=filtroEje(fl,m),e=(ra+rb)/2/r;for(let k=0;k<3;k++){const c=fl.c[k]+fl.a[k]*h;m[k]=c+(m[k]-c)*e;}}qf.set(X.length,fl);}if(qg.has(a))qg.add(X.length);
      o.q=X.length;X.push(m);}yield;
    const nue=new Map(),medio=(a,b)=>{const q=ar.get(K(fin(a),fin(b))).q;if(q===undefined)return -1;const c=K(a,b);let i=nue.get(c);if(i===undefined){nue.set(c,i=n0+mas.length);mas.push({a,b,c:a<n0?es.get(a):mas[a-n0].c,q});}return i;},S=[];
    for(const t of T){const [a,b,c,z]=t,o=t[4]??a;if(v&&es.get(o)<2){S.push(t);continue;}const x=medio(a,b),y=medio(b,c),w=medio(c,a);let L=[a];if(x>=0)L.push(x);L.push(b);if(y>=0)L.push(y);L.push(c);if(w>=0)L.push(w);
      if(L.length===6)S.push([a,x,w,z,o],[x,b,y,z,o],[w,y,c,z,o],[x,y,w,z,o]);else if(L.length===3)S.push(t);else{const h=L.findIndex(i=>i===x||i===y||i===w);L=[...L.slice(h),...L.slice(0,h)];for(let k=1;k<L.length-1;k++)S.push([L[0],L[k],L[k+1],z,o]);}}T=S;
  }
  yield;const aros=new Set(); // puntos de lo que da la vuelta entera: el doblez y la correa
  // la correa de la linterna y lo demás que va encima: la copa redondeada se lo tragaba a tramos. La correa de la máscara es al revés: pasa entera por debajo del gorro
  {const NA=120,NB=60,o=O.toArray(),re=new Map(),v=p=>{const x=p[0]-o[0],y=p[1]-o[1],z=p[2]-o[2],r=Math.hypot(x,y,z)||1e-6;return [(Math.atan2(x,z)/6.2832+0.5)*NA|0,(Math.asin(clamp(y/r,-1,1))/3.1416+0.5)*NB|0,r];},cl=new Map();
    for(const [i,q] of de)cl.set(q,es.get(i));for(const m of mas)cl.set(m.q,m.c);
    const sube=q=>{const [a,b,r]=v(X[q]),n=Math.min(NA/2,Math.ceil(r/Math.max(0.002,Math.hypot(X[q][0]-o[0],X[q][2]-o[2]))));for(let e=-n;e<=n;e++)for(let f=-1;f<2;f++){const k=(a+e+NA)%NA+(b+f)*NA;re.set(k,Math.max(re.get(k)||0,r));}};
    yield;for(const [q,c] of cl)if(c===2)sube(q);yield;
    // pieza por pieza y en orden: el doblez de lana va sobre la copa y la correa de la linterna sobre el doblez. A la misma altura se peleaban y la lana se comía la correa
    const pz=new Map(),Z=[];pt.forEach((p,i)=>{if(p.c!==1||pz.has(i))return;const L=[i];pz.set(i,Z.length);for(let k=0;k<L.length;k++)for(const w of pt[L[k]].ve)if(!pz.has(w)){pz.set(w,Z.length);L.push(w);}Z.push(L);});
    for(const m of mas)if(m.c===1&&!pz.has(m.q)){const z=pz.get(fin(m.a));pz.set(m.q,z);Z[z].push(m.q);}
    for(const L of Z){for(const q of L){const [a,b,r]=v(X[q]),t=re.get(a%NA+b*NA);if(!t||r>t+0.0035||r<t-0.012)continue;const f=(t+0.0035)/r;for(let k=0;k<3;k++)X[q][k]=o[k]+(X[q][k]-o[k])*f;}
      const x=L.map(q=>X[q][0]);if(Math.max(...x)-Math.min(...x)>0.12)for(const q of L){sube(q);aros.add(q);}} // solo lo que da la vuelta entera sostiene algo encima
    // los nervios del casco de obra flotaban como cintas: se asientan en la copa
    for(const l of Z){const e=k=>{const V=l.map(q=>X[q][k]);return Math.max(...V)-Math.min(...V);};if(!l.length||e(0)>0.03||e(2)<0.15)continue;const an=q=>Math.round(Math.atan2(X[q][1]-o[1],X[q][2]-o[2])*14),R=q=>Math.hypot(...X[q].map((x,k)=>x-o[k])),M=new Map();for(const q of l){const k=an(q);M.set(k,Math.max(M.get(k)||0,R(q)));}
      const nu=l.map(q=>{const r=R(q);return M.get(an(q))-r>0.0009?r-0.006:r-0.0012;});l.forEach((q,i)=>{const r=R(q);X[q]=X[q].map((x,k)=>o[k]+(x-o[k])*nu[i]/r);});}
    // la linterna quedaba en el aire, delante de su correa: se arrima hasta apoyarse en ella
    {let zs=9;for(const q of aros)if(Math.abs(X[q][0]-o[0])<0.03&&X[q][1]>o[1]+0.02)zs=Math.min(zs,X[q][2]);const L=Z.filter(l=>l.length>8&&l.every(q=>Math.abs(X[q][0]-o[0])<0.04&&X[q][2]<o[2]-0.1&&X[q][1]>o[1]+0.015)),zb=Math.max(-9,...L.flat().map(q=>X[q][2])),d=zs+0.010-zb;if(zs<9&&d>0&&d<0.03)for(const l of L)for(const q of l)X[q][2]+=d;}
    // la copa se alisó después de apretar el pelo: los mechones que asomaban por arriba vuelven adentro
    const H=g.userData.corte?.g.attributes.position;if(H)for(let i=0;i<H.count;i++){const p=[H.getX(i),H.getY(i),H.getZ(i)],[a,b,r]=v(p),t=re.get(a%NA+b*NA);if(t&&r>t-0.006){const f=(t-0.006)/r;H.setXYZ(i,...p.map((x,k)=>o[k]+(x-o[k])*f));}}
    for(const i of Q.correa||[]){const [a,b,r]=v([P[i*3],P[i*3+1],P[i*3+2]]),tope=(...F)=>Math.max(0,...[-2,-1,0,1,2].flatMap(e=>F.map(f=>re.get((a+e+NA)%NA+(b+f)*NA)||0)))||9,t=Math.min(tope(-2,-1,0,1,2)-0.008,tope(3,4,5)-0.001);if(r>t)for(let k=0;k<3;k++)P[i*3+k]=o[k]+(P[i*3+k]-o[k])*t/r;}}
  yield;if(ca){const q=new Set();for(const [i,k] of de)if(es.get(i)===4)q.add(k);for(const m of mas)if(m.c===4)q.add(m.q);for(const k of q)capuchaCose(X[k]);capuchaPelo(g,X,T,fin,t=>es.get(t[4]??t[0])===4,capuchaCraneo(g,u));yield;capuchaRuedo(g,u,X,T,mas,n0,fin,t=>es.get(t[4]??t[0])===4,cr0!=null?1:0);}
  const cu=cr0!=null?1:0;if(Q.gor.length){yield;gorroCine(g,u,Q,X,mas,n0,de,es,T,fin,quien);yield;}if(ala)alaRuedo(X,T,mas,n0,fin,O,cu,es);if(C.vuelta[quien]){gorroVuelta(X,T,mas,n0,fin,O,cu,es,A.uv,C.vuelta[quien]);yield;}if(quien==="vecina"||quien==="trabajador")gomaParche(g,X,T,mas,n0,fin,go);if(go.size){gomaLabio(g,X,T,mas,n0,fin,go,cu,C.labio);yield;}for(const f of fi){f.de=de;f.z=cu;}if(len){len.z=cu;lentesArma(g,len,u,X,T,mas,n0);yield;}if(va){va.z=cu;valvulaArma(va,quien,X,T,mas,n0);}if(cm.length){yield;mcorArma(g,u,quien,cm,cu,X,T,mas,n0,fin,(t,sin)=>{const c=es.get(t[4]??t[0]);return c===1&&!(sin&&t.slice(0,3).every(i=>{const p=X[fin(i)];return Math.abs(p[0])<0.042&&p[2]<-0.05;}))||c===2||c===4;},!!ca,de);yield;}for(const f of fi)filtroRejilla(g,f,quien,X,T,mas,n0);
  // el nudo del pañuelo era una pelota lisa del porte de un puño: queda chico, apoyado en la nuca y con la vuelta que lo aprieta al medio
  for(const [a,b,c] of u.nudos||[])for(const p of X){const x=(p[0]-a)/0.03,y=(p[1]-b)/0.02,z=(p[2]-c)/0.022,r=Math.hypot(x,y,z),w=_ctxS(1.5,1.12,r)*_ctxS(-1.1,-0.6,z);if(!w)continue;
    const s=Math.abs(x),q=1-0.34*Math.exp(-(((s-0.42)/0.16)**2)),h=[a+x*0.025,b-0.002+y*0.0135*q,c-0.007+z*0.014*q];for(let k=0;k<3;k++)p[k]=lerp(p[k],h[k],w);}
  // el ruedo del pañuelo: un doblez delgado que sigue el borde. Sin él la tela terminaba en un filo de papel
  for(const V of u.panos||[]){const W=new Set(V),NC=90,B=Array.from({length:NC},()=>[-9,0]),der=[],R=CONFIG.caras.pano.ruedo,L=[];
    for(const t of T){if(!W.has(t[4]??t[0]))continue;{const [a,b,c]=[0,1,2].map(k=>X[fin(t[k])]),nx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),nz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);if((nx*a[0]+nz*a[2])/(Math.hypot(nx,ny,nz)*Math.hypot(a[0],a[2])||1)<0.5)continue;for(let k=0;k<3;k++){const p=[a,b,c][k];der.push([(Math.atan2(p[0],-p[2])/6.2832+0.5)*NC,p[1],t[k]]);}}
      for(let k=0;k<3;k++){const p=X[fin(t[k])],q=X[fin(t[(k+1)%3])];for(let e=0;e<6;e++){const x=lerp(p[0],q[0],e/6),y=lerp(p[1],q[1],e/6),z=lerp(p[2],q[2],e/6),d=((Math.atan2(x,-z)/6.2832+0.5)*NC|0)%NC;if(y>B[d][0]){B[d]=[y,Math.hypot(x,z)];}}}}
    let H=B.map(b=>[b[0],b[1]]);for(let v=0;v<3;v++)H=H.map((h,i)=>{const a=H[(i+NC-1)%NC],c=H[(i+1)%NC];return [0,1].map(e=>(a[e]+2*h[e]+c[e])/4);});
    const co=H.map((h,i)=>{let m=9,s=der[0]?.[2]||0;for(const [a,y,v] of der){const e=Math.abs(a-i-0.5),q=Math.abs(y-h[0]+0.018)+Math.min(e,NC-e)*0.002;if(q<m){m=q;s=v;}}return s;}).map((s,i,L)=>L[NC>>1]); // de dónde saca su color: de la tela del derecho, un poco más abajo del borde y en un solo punto, el del medio: con uno por tramo quedaba a cuadros
    const PF=[[0.2,-3.2],[1.1,-2.3],[1.1,-0.2],[0.1,0.6],[-1.3,-1.2]],i0=NC*0.2|0,i1=NC*0.8|0;
    for(let i=i0;i<=i1;i++){const a=((i+0.5)/NC-0.5)*6.2832,m=Math.min(1,(i-i0)/8,(i1-i)/8),b=B[i];if(b[0]<-8)break;const pu=PF.map(([r,y])=>{X.push([Math.sin(a)*(H[i][1]+r*R*m),H[i][0]+y*R*m-0.002*(1-m),-Math.cos(a)*(H[i][1]+r*R*m)]);return X.length-1;});L.push(v=>pu.map(q=>{mas.push({a:v,b:v,c:3,q});return n0+mas.length-1;}));}
    for(let i=1,de=-1,A;i<L.length;i++){const o=co[i0+i];if(o!==de)A=L[i-1](de=o);const Z=L[i](o);for(let k=1;k<PF.length;k++)T.push([A[k-1],Z[k],Z[k-1],cu,o],[A[k-1],A[k],Z[k],cu,o]);A=Z;}}
  yield;let n1=n0+mas.length;const [N,F]=normales(),q={};for(const k in A){yield;const a=A[k],z=a.itemSize,o=q[k]=new a.array.constructor(n1*z);o.set(a.array);const sk=k==="skinIndex"||k==="skinWeight"||a.array instanceof Uint8Array&&!a.normalized;mas.forEach((m,i)=>{for(let e=0;e<z;e++)o[(n0+i)*z+e]=sk?o[m.a*z+e]:(o[m.a*z+e]+o[m.b*z+e])/2;});}
  {const o=q.uv,e=A.uv.itemSize,f=!A.uv.normalized?1:o instanceof Uint16Array?65535:o instanceof Uint8Array?255:32767;mas.forEach((m,i)=>{if(m.uv)for(let k=0;k<2;k++)o[(n0+i)*e+k]=m.uv[k]*f;});}
  for(const [i,j] of de)q.position.set(X[j],i*3);for(let i=0;i<mas.length;i++)q.position.set(X[mas[i].q],(n0+i)*3);
  {const no=q.normal,f=no instanceof Int8Array?127:no instanceof Int16Array?32767:1;for(const [i,c] of [...es].concat(mas.map((m,i)=>[n0+i,m.c])))if(c>1){const v=N[fin(i)];if(c===4&&v[1]<-0.25&&X[fin(i)][2]<0.02&&X[fin(i)][1]>1.45){v[1]=-0.25+(v[1]+0.25)*0.25;const l=Math.hypot(...v)||1;for(let k=0;k<3;k++)v[k]/=l;}/* el techo de la capucha, sobre la frente: recibe algo de la luz que rebota en la cara */for(let k=0;k<3;k++)no[i*A.normal.itemSize+k]=v[k]*f;}}
  // en el canto del borde cada cara lleva su propia luz: con una sola para las dos, la trama se estiraba como pelo. Los puntos del canto se repiten
  yield;{const ve=N.map(()=>[]),co=new Map(),ex=[];const liso=t=>{const c=es.get(t[4]??t[0]);return c>2&&c<5;};T.forEach((t,i)=>{if(liso(t))return;for(let k=0;k<3;k++)ve[fin(t[k])].push(i);});const L=F.map(f=>Math.hypot(f[0],f[1],f[2])||1),pun=(a,b)=>(F[a][0]*F[b][0]+F[a][1]*F[b][1]+F[a][2]*F[b][2])/(L[a]*L[b]);
    T=T.map((t,i)=>{if(liso(t))return t;const s=t.slice();for(let k=0;k<3;k++){const V=ve[fin(t[k])],n=[0,0,0];let todas=true;for(const f of V)if(pun(i,f)>0.94)for(let e=0;e<3;e++)n[e]+=F[f][e];else todas=false;if(todas)continue;const l=Math.hypot(...n)||1,c=t[k]+"_"+n.map(x=>Math.round(x/l*20));let j=co.get(c);if(j===undefined){co.set(c,j=n1+ex.length);ex.push([t[k],n.map(x=>x/l)]);}s[k]=j;}return s;});
    // doblez y correa: el canto de arriba tomaba la luz del cielo en cada punta y se veía un festón blanco. Se alumbran como un cilindro, menos el revés
    if(aros.size){const z=A.normal.itemSize,no=q.normal,f=no instanceof Int8Array?127:no instanceof Int16Array?32767:1,cil=(j,n)=>{const p=X[j],x=p[0]-O.x,y=p[2]-O.z,r=Math.hypot(x,y)||1;if(!aros.has(j)||(n[0]*x+n[2]*y)/r<-0.4)return n;const l=Math.hypot(1,0.12);return [x/r/l,0.12/l,y/r/l];};
      for(let i=0;i<n1;i++){if(i<n0&&!de.has(i))continue;const n=[0,1,2].map(k=>no[i*z+k]/f),m=cil(fin(i),n);if(m!==n)m.forEach((v,k)=>{no[i*z+k]=v*f;});}
      for(const e of ex)e[1]=cil(fin(e[0]),e[1]);}
    if(ex.length){const f=q.normal instanceof Int8Array?127:q.normal instanceof Int16Array?32767:1;for(const k in q){const z=A[k].itemSize,o=new q[k].constructor((n1+ex.length)*z);o.set(q[k]);ex.forEach(([i,n],j)=>{for(let e=0;e<z;e++)o[(n1+j)*z+e]=k==="normal"&&e<3?n[e]*f:q[k][i*z+e];});q[k]=o;}n1+=ex.length;}}
  yield;for(const k in q)g.setAttribute(k,new THREE.BufferAttribute(q[k],A[k].itemSize,A[k].normalized));
  const I=[];let cr=0;for(const z of [1,0]){for(const t of pone)if((cr0!=null&&t<cr0?1:0)===z)I.push(J[t],J[t+1],J[t+2]);for(const t of T)if(t[3]===z)I.push(t[0],t[1],t[2]);if(z)cr=I.length;}
  if(cr0!=null)g.userData.extras={...e,cristal:cr};g.setIndex(new THREE.BufferAttribute(n1>65535?new Uint32Array(I):new Uint16Array(I),1));
}
// gorros, cascos y cintillos: donde el borde se metía en la frente la piel lo recortaba a pedazos. Se saca afuera, y lo que estaba más adentro queda más adentro: así conserva su grosor
function corteGorro(g,encima,O,u){
  const D=CABEZA.d,A=g.attributes.position.array,R=_trajePartes(g),m=new Map();for(const i of encima){if(i>=u.desde)continue;const k=R(i);(m.get(k)||m.set(k,[]).get(k)).push(i);}
  const NA=90,NB=45,red=new Map(),ang=(x,y,z,r)=>[(Math.atan2(x,z)/6.2832+0.5)*NA,(Math.asin(clamp(y/r,-1,1))/3.1416+0.5)*NB];
  for(let i=0;i<D.nv;i++){if(D.tipo[i])continue;const j=(u.desde+i)*3,x=A[j]-O.x,y=A[j+1]-O.y,z=A[j+2]-O.z,r=Math.hypot(x,y,z);if(y<-0.05||Math.abs(x)>0.072&&y<0.01&&z>-0.03)continue;const [a,b]=ang(x,y,z,r),k=(a|0)+(b|0)*NA;(red.get(k)||red.set(k,[]).get(k)).push([x/r,y/r,z/r,r]);}
  // cuánto se levanta un punto sobre el cuero cabelludo de esa dirección
  const gor=[],sobre=i=>{const x=A[i*3]-O.x,y=A[i*3+1]-O.y,z=A[i*3+2]-O.z,r=Math.hypot(x,y,z);if(r<1e-4)return null;const [a,b]=ang(x,y,z,r);let s=0,t=0;
      const n=Math.min(NA>>1,Math.ceil(2/Math.max(0.04,Math.hypot(x,z)/r)));for(let v=2;v<9&&!t;v+=3)for(let e=-v;e<=v;e++)for(let c=-n*(v>2?3:1);c<=n*(v>2?3:1);c++){const L=red.get(((a|0)+c+NA)%NA+((b|0)+e)*NA);if(L)for(const p of L){const h=(p[0]-x/r)**2+(p[1]-y/r)**2+(p[2]-z/r)**2;if(h>0.015*v)continue;const w=1/(h+2e-4)**2;s+=w*p[3];t+=w;}}
      return t?[x,y,z,r-s/t]:null;};
  for(const V of m.values()){const q=[9,9,9,-9,-9,-9];for(const i of V)for(let e=0;e<3;e++){q[e]=Math.min(q[e],A[i*3+e]);q[e+3]=Math.max(q[e+3],A[i*3+e]);}
    if(q[3]-q[0]<0.15||q[5]-q[2]<0.17||q[4]-O.y<0.03||q[1]<O.y-0.075)continue; // solo lo que rodea la cabeza
    gor.push(V);
    const de=new Map();for(const i of V){const q=sobre(i);if(q)de.set(i,q);}
    // por dónde entraba el borde a la frente, por cada dirección: lo que seguía hacia abajo, escondido adentro, se recoge ahí como un dobladillo
    const NG=48,bo=new Float32Array(NG).fill(9),I=g.index.array,dir=(x,z)=>(Math.atan2(x,z)/6.2832+1)*NG%NG;
    for(let t=0;t<I.length;t+=3)for(let k=0;k<3;k++){const p=de.get(I[t+k]),q2=de.get(I[t+(k+1)%3]);if(!p||!q2||p[3]>=0||q2[3]<0)continue;const f=p[3]/(p[3]-q2[3]),k2=dir(p[0]+(q2[0]-p[0])*f,p[2]+(q2[2]-p[2])*f)|0;bo[k2]=Math.min(bo[k2],p[1]+(q2[1]-p[1])*f);}
    for(let v=0;v<3;v++){const c=bo.slice();for(let k=0;k<NG;k++){let s=0,n=0;for(let e=-1;e<2;e++){const y=c[(k+e+NG)%NG];if(y<9){s+=y;n++;}}if(n)bo[k]=s/n;}}
    for(const [i,[x,y,z,d]] of de){if(d>=0.013)continue;const r=Math.hypot(x,y,z),k=dir(x,z)|0;let h=y;if(d<0.004&&bo[k]<9&&y<bo[k])h=bo[k]-Math.min(0.006,(bo[k]-y)*0.15);if(h<-0.03)continue;
      const f=(r-d+(d<-0.012?0.0025:0.0025+(d+0.012)/0.025*0.0105))/r,l=Math.hypot(x,z)||1e-6,R2=r*f,e=h===y?l*f:Math.sqrt(Math.max(1e-6,R2*R2-h*h));A[i*3]=O.x+x/l*e;A[i*3+1]=O.y+(h===y?y*f:h);A[i*3+2]=O.z+z/l*e;}}
  /* el gorro venía hecho para la cabeza de antes, con el pelo macizo: la copa quedaba a 5 cm del cráneo, como turbante. Se aprieta hasta CONFIG.caras.gorro, y con él lo que lleva encima
     (linterna, antiparras subidas, la correa de la máscara). El vuelo del ala no se acorta: entra entero */
  const T=CONFIG.caras.gorro,SA=0.014,S=new Map(),alto=[],cima=V=>V.reduce((t,i)=>Math.max(t,A[i*3+1]),-9),arr=Math.max(...gor.map(cima)),copa=new Set(gor.filter(V=>cima(V)>arr-0.02)); // la correa de la linterna también rodea la cabeza, pero no es la copa
  for(const V of m.values()){let y=0;for(const i of V)y+=(A[i*3+1]-O.y)/V.length;const es=gor.includes(V),todo=es||y>0.03;for(const i of V){if(!todo&&A[i*3+1]<O.y)continue;const q=sobre(i);if(q){q.push(todo?1:_ctxS(0,0.035,q[1]),copa.has(V)?0:0.002,copa.has(V));S.set(i,q);if(q[1]>0.07&&es)alto.push(q[3]);}}}
  // una tira que baja hasta la mejilla es de la máscara aunque pase por la coronilla: va bajo el gorro, no encima
  const tira=V=>!gor.includes(V)&&cima(V)>O.y+0.05&&cima(V)-V.reduce((t,i)=>Math.min(t,A[i*3+1]),9)>0.11;
  if(gor.length)u.gorro={gor:[...copa].flat(),mas:[...m.values()].filter(V=>!copa.has(V)&&!tira(V)&&(V.reduce((t,i)=>t+A[i*3+1]-O.y,0)/V.length>0.03||gor.includes(V)&&cima(V)>O.y+0.04)).flat(),correa:[...m.values()].filter(V=>!gor.includes(V)&&cima(V)>O.y+0.05&&(tira(V)||V.reduce((t,i)=>t+A[i*3+1]-O.y,0)/V.length<=0.03)).flat(),nuca:[...m.values()].filter(V=>{const q=[0,1,2].map(e=>V.reduce((t,i)=>[Math.min(t[0],A[i*3+e]),Math.max(t[1],A[i*3+e])],[9,-9])),L=q.map(t=>t[1]-t[0]);return L[1]<0.045&&L[0]>0.08&&L[2]>0.08&&q[1][1]<O.y;}).flat(),O};
  if(!gor.length||alto.length<20)return;alto.sort((a,b)=>a-b);const B=0.013,k=clamp((T-B)/(alto[alto.length>>1]-B),0.3,1);if(k>0.97)return;
  for(const [i,[x,y,z,d,w,e,es]] of S){if(d<=B)continue;const r=Math.hypot(x,y,z);let s=Math.max(0,(Math.min(d,0.06)-B)*(1-k)-e)*w;if(es){const q=d-s-B;s+=(q-SA*Math.tanh(q/SA))*_ctxS(0.03,0.06,y);} // las bolsas de tela que cuelgan se aplastan contra la cabeza
   const f=(r-s)/r;A[i*3]=O.x+x*f;A[i*3+1]=O.y+y*f;A[i*3+2]=O.z+z*f;}
}
// Q: lo que devuelve peloPartes; cascos: puntos del pelo macizo que se reemplaza. Deja la malla en g.userData.corte
// cola de caballo: del elástico a la punta, en metros. Dos huesos que cuelgan de la cabeza y se mueven con la física de las telas (CONFIG.trajes.telas.coleta)
const COLETA=[[0,1.5,0.115],[0,1.385,0.145],[0,1.21,0.14]];
function coletaViste(K,g,gr,ori){
  const X=g.userData.coleta;if(!X)return ori;const h=["coleta0","coleta1"],G=h.map((n,i)=>{const e=new THREE.Group(),a=i?X[0]:ori("head");e.position.set(X[i][0]-a[0],X[i][1]-a[1],X[i][2]-a[2]);(i?gr.coleta0:gr.head).add(e);return gr[n]=e;});
  K.sueltos.push(G[0]);K.cuelga=trajeCadenas([{q:{h,x:X,p:"head",c:1},G,p:gr.head,po:ori("head"),f:null,fo:null}],ori);
  return n=>n==="coleta0"?X[0]:n==="coleta1"?X[1]:ori(n);
}
// la coronilla de las melenas y las colas se veía con caras planas: las aristas largas de arriba se parten y el punto nuevo sale a la curva que piden las normales de los lados
function corteRedondea(G,vp,N,baja){
  const B=CONFIG.caras.coronilla,cla=Array.from(vp),nn=[],A=G.attributes,D={};for(const k in A)D[k]=Array.from(A[k].array);
  for(let i=0;i<cla.length;i++){const k=cla[i]*3,r=Math.hypot(N[k],N[k+1],N[k+2])||1;nn.push([N[k]/r,N[k+1]/r,N[k+2]/r]);}
  let I=Array.from(G.index.array),sig=1e6;const X=D.position,puntos=new Map();
  for(let v=0;v<B.veces;v++){
    const M=new Map(),medio=(a,b)=>{
      if(a>b)[a,b]=[b,a];const c=a+"_"+b;if(M.has(c))return M.get(c);
      const p=a*3,q=b*3,L=Math.hypot(X[p]-X[q],X[p+1]-X[q+1],X[p+2]-X[q+2]);if(L<B.arista||Math.min(X[p+1],X[q+1])+baja<B.desde){M.set(c,-1);return -1;}
      const u=nn[a],w=nn[b],i=X.length/3,lado=cla[a]<cla[b]?cla[a]+"_"+cla[b]:cla[b]+"_"+cla[a];
      for(const k in D){const z=A[k].itemSize;for(let e=0;e<z;e++)D[k].push(k==="skinIndex"?D[k][a*z+e]:(D[k][a*z+e]+D[k][b*z+e])/2);}
      if(u[0]*w[0]+u[1]*w[1]+u[2]*w[2]>0.4){const m=[0,1,2].map(e=>X[i*3+e]),da=[0,1,2].reduce((t,e)=>t+(m[e]-X[p+e])*u[e],0),db=[0,1,2].reduce((t,e)=>t+(m[e]-X[q+e])*w[e],0);for(let e=0;e<3;e++)X[i*3+e]=m[e]-clamp(da,-B.tope,B.tope)*u[e]/4-clamp(db,-B.tope,B.tope)*w[e]/4;}
      if(!puntos.has(lado))puntos.set(lado,sig++);cla.push(puntos.get(lado));const s=[0,1,2].map(e=>u[e]+w[e]),r=Math.hypot(...s)||1;nn.push(s.map(x=>x/r));M.set(c,i);return i;};
    const J=[];
    for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],x=medio(a,b),y=medio(b,c),z=medio(c,a),n=(x>=0)+(y>=0)+(z>=0);
      if(!n)J.push(a,b,c);else if(n===3)J.push(a,x,z,x,b,y,z,y,c,x,y,z);
      else{const [p,q,r,m,o]=n===1?x>=0?[a,b,c,x]:y>=0?[b,c,a,y]:[c,a,b,z]:x<0?[a,b,c,y,z]:y<0?[b,c,a,z,x]:[c,a,b,x,y];
        if(n===1)J.push(p,m,r,m,q,r);else J.push(p,q,m,p,m,o,o,m,r);}}
    I=J;
  }
  for(let i=0;i<nn.length;i++){const k=i*3,r=Math.hypot(D.normal[k],D.normal[k+1],D.normal[k+2])||1;for(let e=0;e<3;e++)D.normal[k+e]/=r;}
  for(const k in A)G.setAttribute(k,new THREE.BufferAttribute(new A[k].array.constructor(D[k]),A[k].itemSize,A[k].normalized));
  G.setIndex(new THREE.BufferAttribute(new (X.length/3>65535?Uint32Array:Uint16Array)(I),1));
}
const CORTE_FLECO=[0.975,0.7]; // long01: a qué altura de la foto terminan las puntas, en la capa de afuera y en la de adentro
function* cortePone(g,id,Q,cascos){
  const q=corteDe(id),u=g.userData.cabeza;if(!q||!u||!CORTES[q[0]]?.n)return false;
  const C=CORTES[q[0]],R=corteArreglos(q),D=CABEZA.d,s=CONFIG.caras.de[id].sexo,N0=D[s],S=C[s],F=CONFIG.ojos.forma,baja=CARA_EJE.y-F.alto[esGente(id)?"gente":esSobreviviente(id)?"sobreviviente":"pm"],A=g.attributes.position.array,H=g.userData.huesos,n=C.n;
  const de=new Int32Array(D.np).fill(-1);for(let i=0;i<D.nv;i++)if(!D.tipo[i]&&de[D.vp[i]]<0)de[D.vp[i]]=u.desde+i;
  /* cada punto se corre lo mismo que la piel de la que cuelga */
  const es=R.espejo?-1:1,par=es<0?cortePar(D):null,P=new Float32Array(n*3);
  for(let i=0;i<n;i++){let x=S[i*3]*es,y=S[i*3+2]-baja,z=-S[i*3+1],t=0,a=0,b=0,c=0;for(let k=0;k<4;k++){const w=C.pe[i*4+k],j=es<0?par[C.de[i*4+k]]:C.de[i*4+k],v=de[j];if(v<0||!w)continue;a+=w*(A[v*3]-N0[j*3]);b+=w*(A[v*3+1]-N0[j*3+2]+baja);c+=w*(A[v*3+2]+N0[j*3+1]);t+=w;}t=t||1;P[i*3]=x+a/t;P[i*3+1]=y+b/t;P[i*3+2]=z+c/t;}
  /* largo: hasta qué altura (m) llega la melena. Se corta de verdad (apretarla dejaba placas en el borde), se curva hacia el cuello, la foto se corre para que su fleco caiga justo en el corte, y cae por fuera del pañuelo */
  const fuera=R.largo?new Uint8Array(n):null,den=fuera&&new Uint8Array(n),tira=fuera&&new Uint8Array(n),corte=(x,z,i)=>{const a=Math.atan2(x,z);return R.largo+0.004*Math.sin(a*5+1)+0.004*Math.sin(a*17)+(den?.[i]?0.040*_ctxS(0.045,0.01,z):0)+(tira?.[i]?0.062:0);};
  if(fuera)for(let i=0;i<C.vp.length;i++)if(C.uv[i*2]/65535<0.61)den[C.vp[i]]=1; // la capa de adentro se corta más arriba junto a la cara: asomaba negra bajo la de afuera
  /* las tiras angostas de adelante, sueltas del resto: cortadas junto a la mandíbula quedaban como astillas negras o como un gancho. Las que no pasan de la oreja terminan más arriba */
  if(fuera){const pa=Int32Array.from({length:n},(_,i)=>i),f=i=>{while(pa[i]!==i)i=pa[i]=pa[pa[i]];return i;},m=new Float32Array(n).fill(-9),to=new Float32Array(n).fill(-9);for(let t=0;t<C.I.length;t++)pa[f(C.vp[C.I[t]])]=f(C.vp[C.I[t-t%3]]);
    for(let i=0;i<n;i++){const k=f(i);to[k]=Math.max(to[k],P[i*3+2]);if(P[i*3+1]+baja>R.largo+0.01)m[k]=Math.max(m[k],P[i*3+2]);}for(let i=0;i<n;i++){if(to[f(i)]<0.01)fuera[i]=1;else if(m[f(i)]<0.02)tira[i]=1;}}
  if(fuera)for(let i=0;i<n;i++){const L=corte(P[i*3],P[i*3+2],i)-baja,r=Math.hypot(P[i*3],P[i*3+2])||1;if(P[i*3+1]<L){fuera[i]=1;P[i*3+1]=L;}const f=Math.min(1,(0.122-(den[i]?0.005:0)-0.016*_ctxS(0.07,0,P[i*3+1]-L))/r);P[i*3]*=f;P[i*3+2]*=f;}
  const O=corteCentro(id),cola=q[0].startsWith("ponytail"); // la cola va por fuera de las correas: apretada con ellas, el medio se hundía en la nuca y quedaba cortada en dos
  /* lo que va encima (gorro, capucha, correas) lo aprieta: distancia al centro por casillas de dirección */
  const NA=64,NB=32,tapa=new Float32Array(NA*NB),cas=(x,y,z,r)=>clamp((Math.atan2(x,z)/6.2832+0.5)*NA|0,0,NA-1)+clamp((Math.asin(clamp(y/r,-1,1))/3.1416+0.5)*NB|0,0,NB-1)*NA;
  yield;if(Q){corteGorro(g,Q.encima,O,u);yield;}
  if(Q){const enc=new Set(Q.encima),I=g.index.array,pt=(x,y,z)=>{x-=O.x;y-=O.y;z-=O.z;const r=Math.hypot(x,y,z)||1e-6,k=cas(x,y,z,r);if(z<-0.075&&y<0)return;tapa[k]=tapa[k]?Math.min(tapa[k],r):r;};
    for(let i=0;i<I.length;i+=3){if(!enc.has(I[i])||I[i]>=u.desde)continue;const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,L=Math.max(Math.hypot(A[a]-A[b],A[a+1]-A[b+1],A[a+2]-A[b+2]),Math.hypot(A[a]-A[c],A[a+1]-A[c+1],A[a+2]-A[c+2]),Math.hypot(A[b]-A[c],A[b+1]-A[c+1],A[b+2]-A[c+2])),m=clamp(Math.ceil(L/0.006),1,16);
      for(let e=0;e<=m;e++)for(let f=0;f<=m-e;f++){const k=e/m,l=f/m,o=1-k-l;pt(A[a]*o+A[b]*k+A[c]*l,A[a+1]*o+A[b+1]*k+A[c+1]*l,A[a+2]*o+A[b+2]*k+A[c+2]*l);}}}
  yield; // con capucha la cola y el pelo de atrás van guardados: la atravesaban por la nuca
  let nu=0;for(let b=13;b<21;b++)for(let a=28;a<36;a++)if(tapa[a+b*NA])nu++;
  // capucha es lo que además tapa bajo la nuca: un gorro con linterna dejaba pelados a Boris, Manuel, René y Yulimar
  let nb=0;for(let b=9;b<13;b++)for(let a=28;a<36;a++)if(tapa[a+b*NA])nb++;if(nb<16)nu=0;
  const guarda=nu>50?Uint8Array.from({length:n},(_,i)=>P[i*3+2]>(cola?0.105:0.02)&&(!cola||P[i*3+1]+baja<COLETA[0][1]+0.03)):fuera;
  // la capucha tapa sola el pelo que le queda adentro. Apretado casilla por casilla contra su forro arrugado, el pelo salía con escalones y un tajo recto arriba
  if(nu>50){const c=tapa.slice();for(let b=0;b<NB;b++)for(let a=0;a<NA;a++){if(!c[a+b*NA])continue;let s=0,n=0;for(let e=-3;e<4;e++)for(let f=-2;f<3;f++){const v=b+f<0||b+f>=NB?0:c[(a+e+NA)%NA+(b+f)*NA];if(v){s+=v;n++;}}tapa[a+b*NA]=s/n+0.008;}}
  const cra=new Float32Array(NA*NB);for(let i=0;i<D.nv;i++){if(D.tipo[i])continue;const j=(u.desde+i)*3,x=A[j]-O.x,y=A[j+1]-O.y,z=A[j+2]-O.z,r=Math.hypot(x,y,z);if(y<-0.03)continue;const k=cas(x,y,z,r),a=k%NA,b=k/NA|0;for(let e=-1;e<2;e++)for(let c=-1;c<2;c++)if(b+e>=0&&b+e<NB){const q=(a+c+NA)%NA+(b+e)*NA;cra[q]=Math.max(cra[q],r);}} // nunca más adentro que el cuero cabelludo
  for(let i=0;i<n;i++){const x=P[i*3]-O.x,y=P[i*3+1]-O.y,z=P[i*3+2]-O.z,r=Math.hypot(x,y,z)||1e-6,k=cas(x,y,z,r),t=tapa[k]&&Math.max(tapa[k]-0.004,cra[k]+0.0025);if(t&&t<r&&!(fuera&&y<-0.02)&&!(cola&&P[i*3+2]>(P[i*3+1]+baja<1.44?0.07:0.105)&&P[i*3+1]+baja<COLETA[0][1]-0.02)){const f=t/r;P[i*3]=O.x+x*f;P[i*3+1]=O.y+y*f;P[i*3+2]=O.z+z*f;}}
  // en una cabeza ancha el cráneo asomaba un milímetro por un cuadrado de la melena (la nuca de Julieta): por atrás, el pelo siempre queda por fuera
  if(fuera)for(let i=0;i<n;i++){const x=P[i*3]-O.x,y=P[i*3+1]-O.y,z=P[i*3+2]-O.z,r=Math.hypot(x,y,z)||1e-6,k=cas(x,y,z,r),t=cra[k]+(den[i]?0.0035:0.0055),w=_ctxS(0.03,0.06,z)*_ctxS(0.075,0.055,Math.abs(x));if(tapa[k]||!cra[k]||r>=t||w<=0)continue;const f=lerp(1,t/r,w);P[i*3]=O.x+x*f;P[i*3+1]=O.y+y*f;P[i*3+2]=O.z+z*f;}
  /* el flequillo cae sobre la frente en vez de sobresalir como visera */
  if(R.pega!==0)for(let i=0;i<n;i++){const x=P[i*3]-O.x,y=P[i*3+1]-O.y,z=P[i*3+2]-O.z,r=Math.hypot(x,y,z)||1e-6,c=cra[cas(x,y,z,r)],w=_ctxS(-0.045,-0.075,z)*_ctxS(0.085,0.045,y)*(R.pega??0.75);if(!c||w<=0)continue;const t=c+0.0035+(r-c)*0.12;if(t<r){const f=lerp(1,t/r,w);P[i*3]=O.x+x*f;P[i*3+1]=O.y+y*f;P[i*3+2]=O.z+z*f;}}
  /* patillas de pelo corto: la punta de la lámina caía más abajo que el pelo y quedaba en motas sueltas sobre la mejilla. Se recoge hasta la altura del ojo */
  {const pat=[],lim=O.y-0.024;let baja=9;for(let i=0;i<n;i++){const y=P[i*3+1],z=P[i*3+2];if(Math.abs(P[i*3])<0.05||z<-0.08||z>0.004)continue;baja=Math.min(baja,y);if(y<lim)pat.push(i);}
    if(baja>O.y-0.075)for(const i of pat)P[i*3+1]=lim-(lim-P[i*3+1])*0.3;}
  let cub=0;for(let k=NA*20;k<NA*NB;k++)if(tapa[k])cub++;if(Q&&cub<NA*(NB-20)*0.5)corteCorreas(g,Q.encima,O,P,u,CARAS_TABLA[id][0]);
  else if(Q&&u.gorro?.correa.length)corteCorreas(g,u.gorro.correa.concat(u.gorro.nuca),O,P,u,CARAS_TABLA[id][0]); // con gorro, solo las de la máscara: entre el gorro y la hebilla quedaba en el aire, como un asa
  /* la cola terminaba en un tajo recto: se junta hacia la punta y cada mechón llega a su propio largo */
  if(cola)for(let i=0;i<n;i++){const y=P[i*3+1]+baja,z=P[i*3+2];if(z<0.11||y>1.42)continue;const w=_ctxS(0.11,0.125,z),k=_ctxS(1.42,1.29,y)*w,x=P[i*3],m=0.5+0.5*Math.sin(x*230+z*310);P[i*3]=x*(1-0.42*k);P[i*3+2]=z+(0.143-z)*0.4*k;P[i*3+1]-=k*0.05*m*_ctxS(1.2,1.27,y);}
  yield; /* normales: la de la lámina mezclada con la redonda de la cabeza, para que el conjunto se ilumine como un volumen */
  const N=new Float32Array(n*3),I=C.I,vp=C.vp;for(let t=0;t<I.length;t+=3){const a=vp[I[t]]*3,b=vp[I[t+1]]*3,c=vp[I[t+2]]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],wx=P[c]-P[a],wy=P[c+1]-P[a+1],wz=P[c+2]-P[a+2];let X=uy*wz-uz*wy,Y=uz*wx-ux*wz,Z=ux*wy-uy*wx;if(X*(P[a]-O.x)+Y*(P[a+1]-O.y)+Z*(P[a+2]-O.z)<0){X=-X;Y=-Y;Z=-Z;}for(const k of [a,b,c]){N[k]+=X;N[k+1]+=Y;N[k+2]+=Z;}}
  yield;const nv=vp.length,pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),heb=new Float32Array(nv*3),uv=new Float32Array(nv*2),col=new Float32Array(nv*3),si=new Float32Array(nv*4),sw=new Float32Array(nv*4),hc=H.indexOf("head"),hp=H.indexOf("hair"),co=cola&&(g.userData.coleta=COLETA.map(x=>[x[0],x[1]-baja,x[2]]))&&[H.indexOf("coleta0")<0?H.push("coleta0","coleta1")-2:H.indexOf("coleta0"),0],v=new THREE.Vector3(),w=new THREE.Vector3(),d=new THREE.Vector3(),T=CARAS_TABLA[id],p=ojosRgb(T[2][0]||CONFIG.caras.de[id].vello),cano=R.canas||0;
  for(let i=0;i<nv;i++){const k=vp[i]*3;pos.set([P[k],P[k+1],P[k+2]],i*3);v.set(N[k],N[k+1],N[k+2]).normalize();w.set(P[k]-O.x,Math.max(-0.03,P[k+1]-O.y),P[k+2]-O.z).normalize();const y=P[k+1]+baja;v.lerp(w,0.55).normalize();if(cola&&P[k+2]>0.105&&y<COLETA[0][1]){const t=_ctxS(COLETA[0][1],COLETA[1][1],y),q=lerp(COLETA[0][2],COLETA[1][2],t)-0.004;w.set(P[k],0.004,P[k+2]-q).normalize();v.lerp(w,0.85*_ctxS(0.105,0.118,P[k+2])).normalize();}nor.set([v.x,v.y,v.z],i*3);
    d.set(P[k],P[k+1]-O.y-0.12,P[k+2]-0.03);d.addScaledVector(v,-d.dot(v)).normalize();heb.set([d.x,d.y,d.z],i*3);uv[i*2]=C.uv[i*2]/65535;uv[i*2+1]=1-C.uv[i*2+1]/65535;
    if(fuera){const h=y-corte(P[k],P[k+2],vp[i]),q=uv[i*2+1];uv[i*2+1]=lerp(q,CORTE_FLECO[uv[i*2]>0.61?1:0]-h*1.7,_ctxS(0.19,0.0,h)); // la foto mide 1,2 m y se recoge a lo largo de toda la melena: en 3 cm quedaba una franja aplastada, como quemada
      const e=uv[i*2],m=_ctxS(0.11,0.03,h);if(e>0.24&&e<0.305)uv[i*2]=lerp(e,0.24+(e-0.24)*0.38,m);else if(e>0.305&&e<0.38)uv[i*2]=lerp(e,0.38-(0.38-e)*0.5,m);else if(e<0.14)uv[i*2]=lerp(e,0.14-(0.14-e)*0.5,_ctxS(0.2,0.06,h));else if(e>0.47&&e<0.612)uv[i*2]=lerp(e,0.47+(e-0.47)*0.55,_ctxS(0.2,0.06,h));} // abajo la foto trae un hueco entre sus dos mitades, que caía justo en la nuca, y a los lados es fondo negro
    // el pelo oscuro de la sien se aclara para que se lean las mechas de la foto: era una mancha negra lisa
    const so=(1.5-0.75*clamp(p.x*1.6,0,1))*(!fuera&&!cola&&cano<0.1?1+clamp(0.1/(p.x+0.004),0.5,4)*_ctxS(1.54,1.47,y)*_ctxS(0.045,0.0,P[k+2]):cano>0.9?1+1.3*_ctxS(1.56,1.49,y)*_ctxS(0.08,0.02,P[k+2]):1)*(fuera?0.85+0.15*_ctxS(1.36,1.5,y):cola?0.55+0.45*_ctxS(1.40,1.56,y)+0.75*_ctxS(0.105,0.125,P[k+2]):0.55+0.45*_ctxS(1.40,1.56,y)),g1=cano>0.9?cano:cano*Math.max(_ctxS(0.05,0.085,Math.abs(P[k])),fuera?_ctxS(0.03,0.09,P[k+2]):0)*_ctxS(1.54,1.47,y)*(fuera?1-0.8*_ctxS(1.50,1.46,y)*_ctxS(0.045,0.01,P[k+2]):1);col.set([(p.x+(0.5-p.x)*g1)*so,(p.y+(0.48-p.y)*g1)*so,(p.z+(0.45-p.z)*g1)*so],i*3);
    if(co){const c=_ctxS(0.10,0.125,P[k+2])*_ctxS(COLETA[0][1]+0.005,COLETA[0][1]-0.06,y),e=_ctxS(COLETA[1][1]+0.045,COLETA[1][1]-0.05,y);si.set([hc,co[0],co[0]+1,0],i*4);sw.set([1-c,c*(1-e),c*e,0],i*4);continue;}
    const c=hp<0?0:_ctxS(0.10,0.15,P[k+2])*_ctxS(1.5,1.44,y);si.set([hc,Math.max(0,hp),0,0],i*4);sw.set([1-c,c,0,0],i*4);}
  yield;const G=new THREE.BufferGeometry(),B=(a,k)=>new THREE.BufferAttribute(a,k);G.setAttribute("position",B(pos,3));G.setAttribute("normal",B(nor,3));G.setAttribute("cvHebra",B(heb,3));G.setAttribute("uv",B(uv,2));G.setAttribute("color",B(col,3));G.setAttribute("skinIndex",B(si,4));G.setAttribute("skinWeight",B(sw,4));G.setIndex(B(guarda?I.filter((_,t)=>{t-=t%3;const s=guarda[vp[I[t]]]+guarda[vp[I[t+1]]]+guarda[vp[I[t+2]]];return guarda===fuera?s<3:!s;}):I,1));const base=fuera&&{attributes:{...G.attributes},index:G.index,punta:Uint8Array.from({length:nv},(_,i)=>{const j=vp[i];const h=P[j*3+1]+baja-corte(P[j*3],P[j*3+2],j),z=P[j*3+2];return z<(tira[j]?0.05:0.03)?h<0.02?1:0:!den[j]&&z>0.055&&h>0.012&&h<0.06?2:0;})};if(cola||fuera)corteRedondea(G,vp,N,baja);G.computeBoundingSphere();g.userData.corte={g:G,n:q[0],...(base&&{base})}; // base: la malla sin partir, donde nacen las hebras del borde (flequilloPelos)
 
  yield;const V=[];for(let i=0;i<nv;i++)V.push({p:new THREE.Vector3(pos[i*3],pos[i*3+1],pos[i*3+2])});const tr=[];for(let t=0;t<C.tup*3;t+=3)tr.push([V[I[t]],V[I[t+1]],V[I[t+2]]]);cabezaRaices(g,tr);
  {const f=g.attributes.cvFoto,c=g.attributes.cvCara.array;for(let i=0;i<D.nv;i++){const j=(u.desde+i)*4;if(!D.tipo[i]&&(c[j+1]>1.565||c[j+2]<0&&c[j+1]>1.45&&Math.abs(c[j])<0.066))f.setZ(u.desde+i,0);}} // el cuero cabelludo va del color del pelo, por si asoma entre las láminas
  /* el casco macizo queda solo en las versiones livianas */
  if(cascos.size){const J=g.index.array,e=g.userData.extras,nue=[];let cr=e.cristal;for(let t=0;t<J.length;t+=3){if(cascos.has(J[t])){if(cr!=null&&t<e.cristal)cr-=3;}else nue.push(J[t],J[t+1],J[t+2]);}if(cr!=null)g.userData.extras={...e,cristal:cr};g.setIndex(new THREE.BufferAttribute(new J.constructor(nue),1));}
  // con el pelo tomado atrás el casco es delgado y se asomaba el cráneo al lado de la cola: ahí se mete un poco
  if(/^ponytail/.test(q[0]))for(let i=u.desde,Y=g.attributes.cvCara;i<u.desde+D.nv;i++){if(D.tipo[i-u.desde])continue;const z=A[i*3+2],w=suave((z-0.03)/0.03)*suave((Y.getY(i)-1.432)/0.022);if(w>0){A[i*3]*=1-0.05*w;A[i*3+2]=z-0.0055*w;}}
  // bajo un gorro el pelo queda apretado contra el cráneo y la piel lo atravesaba en triángulos sobre la oreja: ahí la piel se mete un poco
  if(u.gorro?.gor.length)for(let i=u.desde,Y=g.attributes.cvCara;i<u.desde+D.nv;i++){if(D.tipo[i-u.desde])continue;const w=_ctxS(1.482,1.496,Y.getY(i))*_ctxS(0.03,0.005,Y.getZ(i));if(w<=0)continue;const x=A[i*3]-O.x,y=A[i*3+1]-O.y,z=A[i*3+2]-O.z,f=1-0.010*w/(Math.hypot(x,y,z)||1);A[i*3]=O.x+x*f;A[i*3+1]=O.y+y*f;A[i*3+2]=O.z+z*f;}
  return true;
}

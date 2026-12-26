/* Metrorunners · js/juego/avisos-piso.js — el piso avisa dónde va a pegar un golpe, sin nada pintado encima: se triza, la gravilla salta, se levanta polvo y, al final, se cuela la luz del túnel.
   Cada señal cubre la zona exacta del daño (el borde es donde más cosas se mueven) y crece con k, de 0 a 1: en 1 pega. Aquí nada hace daño: eso lo ve cada ataque de ZA.
     avpCirculo({x,z,y,r,...})   avpBanda({x,z,a,len,w,...})   avpMedia({x,z,a,r,abre,...}) abanico hacia "a" (abre: ángulo entero, medio círculo si falta)
     opciones: grieta (0: no se triza) · luz (color de lo que se cuela, 0: nada) · vela:0 sin nada en el borde (un charco que se queda) · cae:1 viene de arriba: cae gravilla y crece la sombra · chispa:1 electricidad en vez de luz
                piel: con qué reacciona el piso (avisos-piso-pieles.js: losa, agua, rasgo, niebla)
     devuelven {paso(k), pega(), fin()}: pega = reventó · fin = se cortó o terminó. Se apagan solas
     avpOla({x,z,y,alto,piel})   onda que levanta el pavimento: {paso(radio, fuerza), fin()}
     avpFila({y,alto,piel})      lo mismo en línea recta, para lo que barre a ras de piso: {paso(x, z, a, largo, fuerza), fin()}
   A quien está adentro le tiembla el piso y le cruje. El servidor no dibuja: allá no hacen nada.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const AVPQ={piedras:900,gotas:700,polvo:0x9d927f,calida:0xffc88c,fria:0xbfd4e6,sigue:0.75}; // sigue: s que queda el piso roto después del golpe
const AVP_NADA={paso(){},pega(){},fin(){}};
let AVPS=null; // lo compartido: se arma con la primera
function avpCirculo(o){return avpNueva({...o,q:0,len:o.r,w:o.r,a:0});}
function avpBanda(o){return avpNueva({...o,q:1});}
function avpMedia(o){return avpNueva({...o,q:2,len:o.r,w:o.r,me:(o.abre??Math.PI)/2});}

// ruido y placas de pavimento quebrado; los usan también las bestias del Templo (bestias-marcas.js)
const AVP_RUIDO=`float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.3));}
float no(vec2 p){vec2 i=floor(p),w=fract(p);w=w*w*(3.-2.*w);return mix(mix(h1(i),h1(i+vec2(1,0)),w.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),w.x),w.y);}
// distancia al canto de la placa más cercana y número de la placa
vec3 placa(vec2 p){vec2 n=floor(p),g=fract(p),mr,mg;float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 b=vec2(i,j),r=b+h2(n+b)*.86-g;float d=dot(r,r);if(d<md){md=d;mr=r;mg=b;}}
md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 b=mg+vec2(i,j),r=b+h2(n+b)*.86-g;if(dot(mr-r,mr-r)>1e-4)md=min(md,dot(.5*(mr+r),normalize(r-mr)));}return vec3(md,n+mg);}`;
const AVP_FS=`uniform float k,f,q,me,len,wd,gri,cae,uT,chi,sem;uniform vec3 luz,uLuz;varying vec2 vL,vW;${AVP_RUIDO}
// m hacia adentro del borde
float dentro(){if(q<.5)return len-length(vL);if(q<1.5)return min(min(vL.x,len-vL.x),wd-abs(vL.y));return min(len-length(vL),vL.x*sin(me)-abs(vL.y)*cos(me));}`;
const AVP_VS="varying vec2 vL,vW;\n#include <fog_pars_vertex>\nvoid main(){vL=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}";
const AVP_VS_BORDE=AVP_VS.replace("vec4(position,1.)","vec4(position.x,position.y-uv.y*alto,position.z,1.)").replace("varying","uniform float alto;varying"); // alto: cuánto le falta a la cortina para medir un metro
const AVP_FIN="\ngl_FragColor=vec4(cvLin(c),1.);\n#include <fog_fragment>\na=cvAlfa(a,c);gl_FragColor=vec4(gl_FragColor.rgb*a+cvLin(br)*a2,a);}";
function avpMat(vs,fs,u){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  uniforms:{...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),...u},vertexShader:vs,fragmentShader:THREE.LUZ_GLSL+AVP_FS+"\n#include <fog_pars_fragment>\n"+fs+AVP_FIN});}
const AVP_PISO=`void main(){float d=dentro();if(d<-.45)discard;vec2 p=vW+sem;float n=no(p*1.7),n2=no(p*6.),av=q<.5?length(vL)/len:q<1.5?vL.x/len:length(vL)/len;
float D=d+(n-.5)*.42,va=smoothstep(k*1.25+.02,k*1.25-.22,av+(n-.5)*.3),en=smoothstep(-.02,.1,D),ep=smoothstep(-.30,.55,d+(n-.5)*1.1);
vec3 P=placa(p*.95+(n2-.5)*.12),Q=placa(p*2.3+7.);float e=P.x/.95,e2=Q.x/2.3,h=h1(P.yz);
float w=(.008+.034*k)*(.35+1.3*n2*n)*va*gri,cr=smoothstep(w+.018,w*.6,e)*step(.004,w)*en;float w0=w,px=length(fwidth(vW))*.7+1e-4;w=.013*k*va*gri*step(.45,h);cr=max(cr,smoothstep(w+.012,w*.5,e2)*step(.004,w)*en*.8);
float wb=(.03+.05*min(1.,k*2.))*(.35+1.1*n2)*max(gri,.0),bo=smoothstep(wb+.03,wb*.5,abs(D-.06))*gri*smoothstep(0.,.12,k);cr=max(cr,bo);
float la=max(smoothstep(.17,.03,e)*va*en*gri,smoothstep(.30,.04,abs(D-.06))*smoothstep(0.,.1,k)*(.4+.6*gri))*(.35+.75*n2);
float pol=ep*(.10+.20*k)*(.35+.9*n)*(.35+.65*va)+en*gri*va*.16*(h-.5);
vec3 c=vec3(.66,.61,.53)*(.75+.5*n2)*(uLuz*.8+.16);float a=clamp(max(pol,la*(.35+.45*k)),0.,.85);
if(cae>.5){float s=q<.5?1.-length(vL)/len:d/wd;float so=smoothstep(.0,mix(.9,.14,k),s+.04)*(.2+.62*k);a=max(a*.95,so);c=mix(c,vec3(.012),so);}
c=mix(c,vec3(.010,.009,.008),cr);a=max(a,cr*.96);
float te=chi>.5?step(.62,no(vec2(uT*17.,h*31.)))*(.5+.9*no(vec2(uT*41.,h*7.))):.75+.25*no(vec2(uT*7.,h*9.));float fo=max(smoothstep(w0*.62+px,w0*.1,e)*smoothstep(.006,.014,w0)*min(1.,w0*.7/px),smoothstep(wb*.5,.0,abs(D-.06))*step(.5,n)*.5)*en;vec3 br=luz*fo*smoothstep(.45,1.,k)*te*smoothstep(.35,.75,no(vW*.9+sem));
float a2=(chi>.5?1.4:.8)*f;a*=f;`;
// el polvo que sale por el borde: una cortina baja, que se ve de canto desde lejos
const AVP_BORDE=`uniform vec3 cpo;uniform float cpa;void main(){float y=vL.y,x=vL.x;float g=no(vec2(x*1.5+sem,y*1.6-uT*1.5))*.6+no(vec2(x*4.1,y*3.4-uT*2.6+sem))*.4;
float a=smoothstep(1.,.0,y+(g-.5)*1.3)*smoothstep(0.,.14,k)*(.34+.46*k)*(1.+.7*cae)*(.15+1.5*g*g*1.4)*smoothstep(0.,.22,y+.06*g)*f*cpa,a2=0.;vec3 c=cpo*(uLuz*.95+.17)*(.8+.4*g),br=luz*0.;c+=luz*.10*smoothstep(.5,1.,k)*(1.-y)*(1.-y);`;
const avpU=o=>({k:{value:0},f:{value:1},alto:{value:0},q:{value:o.q},me:{value:o.me||0},cpa:{value:AVP_PIEL[o.piel||"losa"].vela??1},cpo:{value:new THREE.Vector3(...AVP_PIEL[o.piel||"losa"].borde)},len:{value:o.len},wd:{value:o.w},gri:{value:o.grieta??1},cae:{value:o.cae?1:0},chi:{value:o.chispa?1:0},sem:{value:(o.x*7.3+o.z*3.1)%50},uT:AVPS.T,uLuz:AVPS.luz,luz:{value:new THREE.Color(o.luz??AVPQ.calida)}});
// una piedra quebrada de 1 m
function avpRoca(){
  const g=new THREE.IcosahedronGeometry(0.5,0),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=0.72+0.5*_pbrHash(Math.round(p.getX(i)*97),Math.round(p.getY(i)*89+p.getZ(i)*71),9);p.setXYZ(i,p.getX(i)*k*1.25,p.getY(i)*k*0.8,p.getZ(i)*k);}g.computeVertexNormals();return g;
}
function avpArma(){
  const I=new THREE.InstancedMesh(avpRoca(),new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x0c0b09,flatShading:true}),AVPQ.piedras);I.frustumCulled=false;I.castShadow=false;I.receiveShadow=true;I.count=0;I.visible=false;scene.add(I);
  const q=new THREE.Color();for(let i=0;i<AVPQ.piedras;i++)I.setColorAt(i,q.setHex(i%5?i%3?0x6b655b:0x4d4a46:0x8a8072).multiplyScalar(0.8+0.4*Math.random())); // asfalto, vereda y hormigón
  const A=new THREE.InstancedMesh(new THREE.SphereGeometry(0.5,8,6),new THREE.MeshPhongMaterial({color:0x5d6f69,emissive:0x0b1110,specular:0xaebcb6,shininess:70,transparent:true,opacity:0.8}),AVPQ.gotas);A.frustumCulled=false;A.count=0;A.visible=false;scene.add(A);
  AVPS={I,A,m:0,L:[],T:{value:0},luz:{value:new THREE.Color(0.5,0.5,0.5)},alto:new Map(),n:0,oido:0};
}
// alto del piso, guardado cada medio metro: la señal sube con la vereda y baja con la calle
function avpAlto(x,z,y){
  if(y>1.4)return y;const i=Math.round(x*2),j=Math.round(z*2),c=i*100003+j;let v=AVPS.alto.get(c);
  if(v===undefined){if(AVPS.alto.size>6000)AVPS.alto.clear();v=groundYAt(i/2,j/2,(y||0)+0.5);AVPS.alto.set(c,v);}
  return y!==undefined&&Math.abs(v-y)>1.2?y:v;
}
// las piedras y las mallas de una zona. (l,m): metros a lo largo y al lado de "a"
function avpNueva(o){
  if(SIN_DIBUJO||efectosMudos)return AVP_NADA;if(!AVPS)avpArma();
  const c=Math.cos(o.a),s=Math.sin(o.a),en=(l,m)=>[o.x+c*l-s*m,o.z+s*l+c*m],B=[],M=0.45,l0=o.q===1?-M:o.q===2?-M:-o.len-M,l1=o.len+M,m1=o.w+M;
  // piso
  const nl=Math.max(4,Math.ceil((l1-l0)/0.62)),nm=Math.max(4,Math.ceil(m1*2/0.62)),P=[],U=[],X=[];
  for(let i=0;i<=nl;i++)for(let j=0;j<=nm;j++){const l=lerp(l0,l1,i/nl),m=lerp(-m1,m1,j/nm),[x,z]=en(l,m);P.push(x,avpAlto(x,z,o.y)+0.025,z);U.push(l,m);if(i&&j){const b=i*(nm+1)+j,d=b-nm-1;X.push(d-1,d,b-1,d,b,b-1);}}
  // borde: puntos [l,m] cada 40 cm
  const pone=(n,f)=>{for(let i=0;i<n;i++)B.push(f(i/n));};
  if(o.q===0)pone(Math.ceil(o.len*6.283/0.4),u=>[Math.cos(u*6.283)*o.len,Math.sin(u*6.283)*o.len]);
  else if(o.q===1){const n=Math.ceil(o.len/0.4),m=Math.max(2,Math.ceil(o.w*2/0.4));pone(n,u=>[u*o.len,o.w]);pone(m,u=>[o.len,o.w-u*2*o.w]);pone(n,u=>[o.len*(1-u),-o.w]);pone(m,u=>[0,-o.w+u*2*o.w]);}
  else{const h=o.me,co=Math.cos(h)*o.len,se=Math.sin(h)*o.len,n=Math.ceil(o.len/0.4);pone(Math.ceil(o.len*2*h/0.4),u=>[Math.cos((2*u-1)*h)*o.len,Math.sin((2*u-1)*h)*o.len]);pone(n,u=>[co*(1-u),se*(1-u)]);pone(n,u=>[co*u,-se*u]);}
  const V=[],W=[],Y=[];for(let i=0;i<=B.length;i++){const [l,m]=B[i%B.length],[x,z]=en(l,m),y=avpAlto(x,z,o.y);V.push(x,y-0.04,z,x,y+1,z);W.push(i*0.4,0,i*0.4,1);if(i){const b=i*2;Y.push(b-2,b-1,b,b-1,b+1,b);}}
  const geo=(p,u,x)=>{const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(u,2));g.setIndex(x);return g;};
  const pi=AVP_PIEL[o.piel||"losa"],un=avpU(o),piso=new THREE.Mesh(geo(P,U,X),avpMat(AVP_VS,pi.piso(),un)),bor=new THREE.Mesh(geo(V,W,Y),avpMat(AVP_VS_BORDE,AVP_BORDE,un));
  bor.visible=o.vela!==0;piso.renderOrder=2;bor.renderOrder=3;scene.add(piso,bor);
  // piedras: casi todas en el borde; adentro, sueltas
  const R=[],mete=(l,m,g,b)=>{if(!pi.piedra||o.vela===0&&b)g=0;else g*=pi.piedra;const [x,z]=en(l,m);R.push({x,z,y:avpAlto(x,z,o.y),g,b,f:Math.random()*6.283,w:13+Math.random()*9,t:Math.random()*0.35,vx:0,vy:0,vz:0,h:0,o:clamp(o.q===1?l/o.len:Math.hypot(l,m)/o.len,0,1)});};
  B.forEach(([l,m],i)=>{if(i%2&&B.length>90)return;const j=()=>(Math.random()-0.5)*(pi.gota?1:0.34);mete(l+j(),m+j(),0.08+0.17*Math.random()**3,1);for(let n=Math.random()*3.2|0;n--;)mete(l+j()*1.6,m+j()*1.6,0.035+0.05*Math.random(),1);});
  const ar=o.q===0?3.14*o.len*o.len:o.q===1?2*o.len*o.w:o.me*o.len*o.len,nd=Math.min(46,Math.round(ar*0.9));
  for(let i=0;i<nd;i++){const u=Math.sqrt(Math.random())*o.len*0.95,b=o.q===2?(Math.random()*2-1)*o.me:Math.random()*6.283;if(o.q===1)mete(Math.random()*o.len,(Math.random()*2-1)*o.w,0.04+0.12*Math.random()**3,0);else mete(Math.cos(b)*u,Math.sin(b)*u,0.04+0.12*Math.random()**3,0);}
  const Z={o,pi,un,piso,bor,R,k:0,t:0,fin_:0,roto:false,cruje:0,c,s,
    paso(k){Z.k=clamp(k,0,1);},
    pega(){if(Z.roto)return;Z.roto=true;if(o.cae)un.gri.value=1;Z.fin_=1e-6;Z.k=1;for(const p of R){const l=(p.x-o.x)*c+(p.z-o.z)*s,m=(p.z-o.z)*c-(p.x-o.x)*s,d=Math.hypot(l,m)||1,v=1.5+Math.random()*3.5,a=o.q===1?[-s*Math.sign(m),c*Math.sign(m)]:[(p.x-o.x)/d,(p.z-o.z)/d];p.vx=a[0]*v+(Math.random()-0.5)*2;p.vz=a[1]*v+(Math.random()-0.5)*2;p.vy=2.5+Math.random()*5;}},
    fin(){if(!Z.fin_)Z.fin_=1e-6;}};
  AVPS.L.push(Z);return Z;
}
// onda: una cresta de pavimento roto que corre
function avpOla(o){
  if(SIN_DIBUJO||efectosMudos)return AVP_NADA;if(!AVPS)avpArma();
  const N=72,g=new THREE.BufferGeometry(),X=[],U=[],pi=AVP_PIEL[o.piel||"losa"],m=pi.gota?3:2; // de polvo: una cortina · de agua: un lomo con sus dos lados
  for(let i=0;i<=N;i++){for(let k=0;k<m;k++)U.push(i,k%2);if(i)for(let k=0;k<m-1;k++){const b=i*m+k;X.push(b-m,b-m+1,b,b-m+1,b+1,b);}}
  g.setAttribute("position",new THREE.BufferAttribute(new Float32Array((N+1)*m*3),3));g.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));g.setIndex(X);
  const un=avpU({...o,q:0,len:1,w:1,luz:0}),bor=new THREE.Mesh(g,pi.gota?avpMat(AVP_VS,AVP_LOMO,un):avpMat(AVP_VS_BORDE,AVP_BORDE,un));bor.renderOrder=3;bor.frustumCulled=false;scene.add(bor);
  const Z={o,pi,m,un,bor,ola:true,N,r:0,k:1,t:0,fin_:0,R:Array.from({length:190},(_,i)=>({a:(i+Math.random()*0.7)/190*6.283,d:(Math.random()-0.5)*0.55,g:0.2+0.34*Math.random()**1.6,f:Math.random()*6.283})),paso(r,f){Z.r=r;Z.f=f;},fin(){if(!Z.fin_)Z.fin_=1e-6;}};
  AVPS.L.push(Z);return Z;
}
// lo que barre en línea: misma cresta, pero derecha
function avpFila(o){const Z=avpOla({x:0,z:0,...o});if(Z===AVP_NADA)return Z;Z.recta={x:0,z:0,a:0};Z.f=0;Z.paso=(x,z,a,r,f)=>{Object.assign(Z.recta,{x,z,a});Z.r=r;Z.f=f;};return Z;}
const _avM=new THREE.Matrix4(),_avQ=new THREE.Quaternion(),_avE=new THREE.Euler(),_avP=new THREE.Vector3(),_avS=new THREE.Vector3();
function avpPiedra(x,y,z,g,rx,ry,rz,fx=1,fy=0.75,gota=0){if(gota){g*=gota;if(AVPS.m<AVPQ.gotas&&g>0.01)AVPS.A.setMatrixAt(AVPS.m++,_avM.compose(_avP.set(x,y,z),_avQ.identity(),_avS.set(g*0.8,g*1.6,g*0.8)));return;}if(AVPS.n>=AVPQ.piedras||g<0.01)return;AVPS.I.setMatrixAt(AVPS.n++,_avM.compose(_avP.set(x,y,z),_avQ.setFromEuler(_avE.set(rx,ry,rz)),_avS.set(g*fx,g*fy,g)));}
// una de cada una, escondidas, para que nada se compile a media pelea. La llama mundoListo (preparar.js) al abrir el juego
function avpCalienta(g){if(!AVPS)avpArma();if(AVPS.cal)return;AVPS.cal=g;const c=new THREE.BoxGeometry(0.1,0.1,0.1);c.deleteAttribute("normal"); // como las de verdad: con normales es otro programa
  for(const [v,f] of [...Object.values(AVP_PIEL).map(q=>[AVP_VS,q.piso()]),[AVP_VS_BORDE,AVP_BORDE],[AVP_VS,AVP_LOMO]]){const m=new THREE.Mesh(c,avpMat(v,f,avpU({q:0,len:1,w:1,x:0,z:0})));m.visible=false;g.add(m);}}
// cada cuadro (la llama ZA.update)
function avpPaso(dt){
  if(!AVPS||!AVPS.L.length&&!AVPS.n&&!AVPS.m)return;AVPS.T.value=(AVPS.T.value+dt)%500;AVPS.n=AVPS.m=0;AVPS.oido-=dt;partLuz(AVPS.luz.value);
  for(const Z of AVPS.L.slice()){
    Z.t+=dt;if(Z.fin_)Z.fin_+=dt;const dura=Z.roto?AVPQ.sigue:0.28,q=Z.fin_?clamp(1-Z.fin_/dura,0,1):1;
    if(!q){AVPS.L.splice(AVPS.L.indexOf(Z),1);for(const m of [Z.piso,Z.bor])if(m){scene.remove(m);m.geometry.dispose();m.material.dispose();}continue;}
    if(Z.ola)avpOlaPaso(Z,q);else avpZonaPaso(Z,dt,q);
  }
  for(const [I,n] of [[AVPS.I,AVPS.n],[AVPS.A,AVPS.m]]){I.count=n;I.visible=n>0;if(n)I.instanceMatrix.needsUpdate=true;}
}
function avpZonaPaso(Z,dt,q){
  const {o,un,pi}=Z,G=pi.gota,k=Z.k,am=(0.03+0.24*k*k)*(Z.roto?0:q);un.k.value=k;un.alto.value=(0.72-0.42*k)*(pi.alto??1);un.f.value=q*q;
  for(const p of Z.R){
    if(Z.roto){p.vy-=17*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.h=Math.max(0,p.h+p.vy*dt);if(!p.h)p.vx=p.vz=0;avpPiedra(p.x,p.y+p.h+p.g*0.2,p.z,p.g*Math.min(1,q*2.5),p.f+p.h*2,p.f*3,p.h,1,0.75,G);continue;}
    if(o.cae){ // viene de arriba: primero cae lo chico, cada vez más seguido
      const s=(k*1.15-p.t*1.9-0.02)*3.2;if(s<0)continue;const h=s<1?7*(1-s*s):Math.abs(Math.sin((s-1)*9))*0.35*Math.exp(-(s-1)*2.2);p.h=h;avpPiedra(p.x,p.y+h+p.g*0.25,p.z,p.g*q,p.f+h*3,p.f*3,h*2,1,0.75,G);continue;}
    const b=p.b?1:clamp((k*1.25-p.o)*5,0,1);if(!b)continue;p.h=Math.abs(Math.sin(Z.t*p.w+p.f))*am*(0.5+p.f/6.3)*b; // salta en el lugar
    avpPiedra(p.x,p.y+p.h+p.g*0.22,p.z,p.g*b*Math.min(1,k*9+0.1)*q,p.f+p.h*3,p.f*3,p.h*4,1,0.75,G);
  }
  if(Z.roto||Z.fin_)return;
  if(Math.random()<dt*(6+22*k)){const p=Z.R[Math.random()*Z.R.length|0];if(p.b||Math.random()<0.3)puff(p.x,p.y+0.08,p.z,1,pi.puff,0.6,1.2+1.6*k,-0.5,0.5);}
  if(o.chispa&&Math.random()<dt*(5+30*k)){const p=Z.R[Math.random()*Z.R.length|0];puff(p.x,p.y+0.1,p.z,3,0xffe0b0,2.2,3,12,0.18,CHISPA);}
  // adentro se siente: tiembla cada vez más y cruje
  const dx=st.x-o.x,dz=st.z-o.z,l=dx*Z.c+dz*Z.s,m=dz*Z.c-dx*Z.s,ad=Math.abs(st.y-avpAlto(st.x,st.z,o.y))<2&&(o.q===1?l>0&&l<o.len&&Math.abs(m)<o.w:Math.hypot(dx,dz)<o.len&&(o.q===0||l*Math.sin(o.me)>Math.abs(m)*Math.cos(o.me)));
  if(ad)st.shake=Math.max(st.shake||0,0.03+0.12*k*k);
  if(AVPS.oido<=0&&(!Z.cruje||Z.cruje<2&&k>0.5&&ad)){const d=Math.hypot(dx,dz);if(d<45&&pi.son){AVPS.oido=0.16;sfx(pi.son,{v:(ad?0.6+0.7*k:0.5)*(1-d/50),jefe:1,en:{x:o.x,y:(o.y||0)+0.2,z:o.z}});}Z.cruje++;}
}
function avpOlaPaso(Z,q){
  const {o,N,r,recta:q0}=Z,G=Z.pi.gota,ca=q0&&Math.cos(q0.a),sa=q0&&Math.sin(q0.a),A=Z.bor.geometry.attributes.position,a=A.array,f=clamp(Z.f??1,0,1)*q,al=o.alto*(0.45+0.55*f);Z.un.k.value=1;Z.un.f.value=clamp(f*1.6+0.15,0,1)*q;
  const uv=Z.bor.geometry.attributes.uv,m=Z.m;for(let i=0;i<=N;i++){const b=i/N*6.283,cx=q0?-sa:Math.cos(b),cz=q0?ca:Math.sin(b),x=q0?q0.x+ca*r*i/N:o.x+cx*r,z=q0?q0.z+sa*r*i/N:o.z+cz*r,y=avpAlto(x,z,o.y),u=q0?r*i/N:b*r;
    if(m<3)a.set([x,y-0.05,z,x,y+al*1.25,z],i*6);else{const w=al*0.85,h=al*(0.85+0.3*Math.sin(u*1.7+Z.t*7)*Math.sin(u*0.61-Z.t*3)),t=q0?0:0.3*w;a.set([x-cx*w,y-0.03,z-cz*w,x+cx*t,y+h,z+cz*t,x+cx*w,y-0.03,z+cz*w],i*9);}
    for(let k=0;k<m;k++)uv.setX(i*m+k,u);}
  A.needsUpdate=uv.needsUpdate=true;
  if(q0){const n=Math.min(Z.R.length,Math.ceil(r/0.2)),cada=Z.R.length/n;for(let i=0;i<n;i++){const p=Z.R[i*cada|0],l=(i+0.5+p.d)/n*r,d=p.d*0.8,x=q0.x+ca*l-sa*d,z=q0.z+sa*l+ca*d,h=Math.abs(Math.sin(Z.t*(15+p.f)+p.f));avpPiedra(x,avpAlto(x,z,o.y)+al*(G?0.6+0.8*h:h*(1-Math.abs(d))),z,(G?p.g*0.2:p.g*0.55+0.04)*Math.min(1,f*2),p.f+Z.t*7,p.f,Z.t*9,1,0.75,G);}return;} // gravilla que salta por donde pasa
  if(G){for(const p of Z.R){const R=Math.max(0.2,r+p.d*1.6),x=o.x+Math.cos(p.a)*R,z=o.z+Math.sin(p.a)*R,h=Math.abs(Math.sin(Z.t*(5+p.f)+p.f*3));avpPiedra(x,avpAlto(x,z,o.y)+al*(0.5+0.9*h),z,p.g*0.2*q,0,0,0,1,1,1);}return;}
  const n=clamp(Math.ceil(r*6.283/0.42),24,Z.R.length),cada=Z.R.length/n;
  for(let i=0;i<n;i++){const p=Z.R[i*cada|0],R=Math.max(0.2,r+p.d-0.1),x=o.x+Math.cos(p.a)*R,z=o.z+Math.sin(p.a)*R,s=1-Math.abs(p.d)/0.5;avpPiedra(x,avpAlto(x,z,o.y)+al*0.62*s,z,(p.g+0.12)*(0.6+0.4*f)*q,p.f,-p.a,0.7-p.d*2.4,1.35,0.6);} // losas inclinadas hacia afuera
}

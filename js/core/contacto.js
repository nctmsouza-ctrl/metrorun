/* Metrorunners · js/core/contacto.js — sombra de contacto: lo que oscurece rincones, bases de muebles y el suelo donde se apoya la gente.
   1) Oclusión por horizontes (GTAO, Jiménez 2016) a media resolución: mide cuánto cielo tapa lo vecino en un radio de metros reales.
   2) Cuerpos: cada persona cercana son 5 esferas (pies, cadera, pecho, cabeza) que tapan el suelo bajo ella con una cuenta exacta, sin depender de lo que
      se ve en pantalla, y que le hacen sombra a la lámpara más fuerte del lugar. Números en CONFIG.mundo.contacto. Solo dibujo.
   Lo llama js/core/postproceso.js y va antes que él. Script clásico: comparte el ámbito global con los demás js/. */
"use strict";
const PV="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
const AO_GLSL=`uniform sampler2D tD;uniform mat4 pInv;varying vec2 vUv;
vec3 vpos(vec2 uv){vec2 m=vec2(textureSize(tD,0)),q=clamp(floor(uv*m),vec2(0.),m-1.);float z=texelFetch(tD,ivec2(q),0).x;vec4 v=pInv*vec4((q+.5)/m*2.-1.,z*2.-1.,1.);return v.xyz/v.w;} // el centro justo del punto leído: a medio punto de error, lo plano se mancha
float ruidoPx(vec2 p){return fract(52.9829189*fract(dot(p,vec2(0.06711056,0.00583715))));}`;
const CTO=CONFIG.mundo.contacto,CTO_MAX=CTO.cuerpos,CTO_ESF=5;
const matAO=new THREE.ShaderMaterial({defines:{CORTES:3,PASOS:4,NC:CTO_MAX,NE:CTO_ESF},uniforms:{
  tD:{value:null},pInv:{value:new THREE.Matrix4()},camW:{value:new THREE.Matrix4()},py:{value:1},asp:{value:1},px:{value:new THREE.Vector2()},
  rad:{value:CTO.radio},str:{value:CTO.fuerza},bruma:{value:0},nC:{value:0},
  esf:{value:Array.from({length:CTO_MAX*CTO_ESF},()=>new THREE.Vector4())},base:{value:Array.from({length:CTO_MAX},()=>new THREE.Vector4())},lam:{value:Array.from({length:CTO_MAX},()=>new THREE.Vector4())}
},vertexShader:PV,fragmentShader:AO_GLSL+`uniform mat4 camW;uniform float py,asp,rad,str,bruma;uniform vec2 px;uniform int nC;uniform vec4 esf[NC*NE],base[NC],lam[NC];
#define MPI 3.14159265
// base: centro del cuerpo a ras de suelo y fuerza · esf: esferas, todo relativo a la cámara · lam: dónde está la lámpara que manda y cuánto pesa su sombra
float cuerpos(vec3 p,vec3 n){float luz=1.;
  for(int c=0;c<NC;c++){if(c>=nC)break;vec4 b=base[c];vec3 q=p-b.xyz;if(b.w<=0.||dot(q.xz,q.xz)>9.||abs(q.y)>1.6)continue;
    float tapa=0.,som=1.;vec3 L=lam[c].xyz-p;float lL=length(L);L/=max(lL,.001);
    for(int i=0;i<NE;i++){vec4 e=esf[c*NE+i];vec3 d=e.xyz-p;float l2=dot(d,d),r2=e.w*e.w;
      // solo recibe lo que queda por debajo de la esfera: así el cuerpo no se ensucia a sí mismo
      float bajo=smoothstep(.1,.55,d.y/e.w);
      tapa+=bajo*clamp(dot(n,d)*inversesqrt(l2),0.,1.)*r2/max(l2,r2);
      if(lam[c].w>0.){float t=dot(d,L);if(t>0.&&t<lL){float s=sqrt(max(l2-t*t,0.));som=min(som,mix(1.,smoothstep(e.w*.55,e.w*1.25+t*.22,s),bajo));}}}
    float suelo=smoothstep(.45,.8,n.y)*(1.-smoothstep(.03,.075,q.y)); // el piso; no la suela ni el empeine
    luz*=1.-b.w*suelo*min(tapa*1.15,.88);
    luz*=1.-b.w*suelo*lam[c].w*(1.-som)*(1.-smoothstep(1.6,2.8,length(q.xz)));}
  return luz;}
float zp(vec2 o){vec2 m=vec2(textureSize(tD,0));return texelFetch(tD,ivec2(clamp(floor((vUv+o)*m),vec2(0.),m-1.)),0).x;}
void main(){float z0=textureLod(tD,vUv,0.).x;if(z0>=0.99999){gl_FragColor=vec4(1.);return;}
  vec3 P=vpos(vUv);float dist=-P.z,lejos=1.-smoothstep(${CTO.lejos[0].toFixed(1)},${CTO.lejos[1].toFixed(1)},dist);
  if(lejos<=0.){gl_FragColor=vec4(1.);return;}
  vec3 pr=vpos(vUv+vec2(px.x,0.)),pl=vpos(vUv-vec2(px.x,0.)),pu=vpos(vUv+vec2(0.,px.y)),pd=vpos(vUv-vec2(0.,px.y));
  // la inclinación se toma del lado cuya recta, seguida dos puntos, llega justo a este (la profundidad es recta en pantalla sobre una cara plana). Con el lado
  // de menor diferencia, un parche de 1 cm sobre la calle daba una cara volcada y una raya negra en escalera. En la orilla de la pantalla solo hay un lado
  float zr=zp(vec2(px.x,0.)),zl=zp(vec2(-px.x,0.)),zu=zp(vec2(0.,px.y)),zd=zp(vec2(0.,-px.y)),zc=zp(vec2(0.));vec2 bo=1.-px*2.,bi=px*2.;
  bool der=vUv.x<bi.x||vUv.x<bo.x&&abs(2.*zr-zp(vec2(2.*px.x,0.))-zc)<abs(2.*zl-zp(vec2(-2.*px.x,0.))-zc),arr=vUv.y<bi.y||vUv.y<bo.y&&abs(2.*zu-zp(vec2(0.,2.*px.y))-zc)<abs(2.*zd-zp(vec2(0.,-2.*px.y))-zc);
  vec3 dx=der?pr-P:P-pl,dy=arr?pu-P:P-pd;
  // el lado más parejo: sin halos en los bordes
  vec3 n=normalize(cross(dx,dy)),V=normalize(-P);
  float sr=min(rad*py*.5/dist,.22),vis=1.,todo; // radio en alto de pantalla, con tope para que de cerca no se dispare
  if(sr>px.y*1.5){
    float r1=ruidoPx(gl_FragCoord.xy),r2=fract(r1*7.13+dot(gl_FragCoord.xy,vec2(.754877,.569840)));todo=0.;vis=0.;
    P+=n*(.004+.0015*dist); // un pelo afuera de la cara: la precisión de la profundidad no mancha lo plano
    for(int s=0;s<CORTES;s++){float fi=(float(s)+r1)*MPI/float(CORTES);vec2 w=vec2(cos(fi),sin(fi));
      vec3 dv=vec3(w,0.),od=dv-dot(dv,V)*V,ax=normalize(cross(od,V)),pn=n-ax*dot(n,ax);float ln=max(length(pn),1e-4);
      float g=(dot(od,pn)<0.?-1.:1.)*acos(clamp(dot(pn,V)/ln,-1.,1.)),cg=cos(g),sg=sin(g);
      float m0=cos(g+MPI*.5),m1=cos(g-MPI*.5),h0=m0,h1=m1;
      for(int k=0;k<PASOS;k++){float t=(float(k)+r2)/float(PASOS);t=t*t+.02;vec2 o=vec2(w.x/asp,w.y)*max(t*sr,px.y*(1.+float(k)));
        vec3 a=vpos(vUv+o)-P,b=vpos(vUv-o)-P;float la=length(a),lb=length(b); // solo tapa lo que se levanta sobre la cara: un punto del mismo piso, leído a medio punto de la línea, no
        h0=max(h0,mix(m0,dot(a,V)/max(la,1e-4),clamp((rad-la)/(rad*.6),0.,1.)*smoothstep(.01,.08,dot(a,n)/max(la,1e-4))));
        h1=max(h1,mix(m1,dot(b,V)/max(lb,1e-4),clamp((rad-lb)/(rad*.6),0.,1.)*smoothstep(.01,.08,dot(b,n)/max(lb,1e-4))));}
      float a0=-acos(clamp(h1,-1.,1.)),a1=acos(clamp(h0,-1.,1.));
      vis+=ln*((cg+2.*a0*sg-cos(2.*a0-g))+(cg+2.*a1*sg-cos(2.*a1-g)));
      a0=-acos(clamp(m1,-1.,1.));a1=acos(clamp(m0,-1.,1.));todo+=ln*((cg+2.*a0*sg-cos(2.*a0-g))+(cg+2.*a1*sg-cos(2.*a1-g)));} // lo mismo sin nada delante: lo plano da justo 1 con pocos cortes
    float ce=1.-smoothstep(${CTO.cerca[1].toFixed(1)},${CTO.cerca[2].toFixed(1)},dist);vis=clamp(vis/max(todo,1e-4),.03,1.);vis=mix(vis,min(1.,vis/${CTO.cerca[3].toFixed(2)}),1.-smoothstep(.9,1.6,dist));vis=pow(vis,str*mix(1.,${CTO.cerca[0].toFixed(2)},ce)*mix(.4,1.,smoothstep(.55,.95,dist)));} // de cerca una cara no es un rincón: con toda la fuerza, los ojos y la nariz salían tiznados
  if(nC>0&&dist<${(CTO.verCuerpos+4).toFixed(1)})vis*=cuerpos(mat3(camW)*P,normalize(mat3(camW)*n));
  gl_FragColor=vec4(vec3(mix(1.,vis,lejos*exp(-bruma*bruma*dist*dist))),1.);}`}); // la bruma tapa la sombra igual que tapa lo demás
// desenfoque que respeta los bordes de profundidad: limpia el ruido sin que la sombra se corra a otro objeto. También limpia el aire (haces.js)
const matAOBlur=new THREE.ShaderMaterial({uniforms:{t:{value:null},tD:{value:null},pInv:{value:new THREE.Matrix4()},d:{value:new THREE.Vector2()}},
  vertexShader:PV,fragmentShader:AO_GLSL+`uniform sampler2D t;uniform vec2 d;
void main(){float z=-vpos(vUv).z,w=0.,zr=-vpos(vUv+d).z,zl=-vpos(vUv-d).z;vec4 s=vec4(0.);
  vec2 ba=vUv-d,bb=vUv+d;float m=min(ba.x,ba.y)<0.||max(bb.x,bb.y)<1.&&abs(zr-z)<abs(z-zl)?zr-z:z-zl; // inclinación de la cara: un piso visto de lado también se limpia
  for(int i=-3;i<=3;i++){vec2 u=vUv+d*float(i);if(min(u.x,u.y)<0.||max(u.x,u.y)>1.)continue;float zi=-vpos(u).z;
    float k=(1.-abs(float(i))*0.12)*clamp(1.-abs(zi-z-m*float(i))/(0.02*z+0.05),0.,1.);s+=textureLod(t,u,0.)*k;w+=k;}
  gl_FragColor=w>0.?s/w:textureLod(t,vUv,0.);}`});

/* ---- quiénes tapan el suelo ---- */
const CUERPOS=[]; // referencias débiles a todo cuerpo con huesos (crearCuerpo): se van solas cuando el juego lo suelta
function contactoAnota(K){if(!SIN_DIBUJO)CUERPOS.push(new WeakRef(K));return K;}
const _ctV=new THREE.Vector3(),_ctL=new THREE.Vector3(),_ctC=new THREE.Color();
function contactoVisible(o,esc){for(;o;o=o.parent){if(!o.visible)return false;if(o===esc)return true;}return false;}
// la lámpara que más alumbra un punto y cuánto manda sobre la luz pareja (0 a 1)
function contactoLampara(esc,x,y,z,sale){let mejor=0,suma=0;
  for(const l of airePuntos(esc)){if(l.intensity<=0||l.parent===pluces)continue;l.getWorldPosition(_ctV);const R=l.distance||40,d=Math.hypot(_ctV.x-x,_ctV.y-y,_ctV.z-z);if(d>=R||_ctV.y<y+0.8)continue;
    _ctC.copy(l.color);const k=l.intensity*Math.max(_ctC.r,_ctC.g,_ctC.b)*(1-d/R)**2/(1+d*0.25);suma+=k;if(k>mejor){mejor=k;sale.copy(_ctV);}}
  return mejor>0?mejor/suma*clamp(mejor/CTO.lamparaPlena,0,1):0;}
const CTO_LAM=new WeakMap(); // sombra de lámpara de cada cuerpo: pasa de una lámpara a otra de a poco
function contactoCuerpos(esc,dt){const U=matAO.uniforms,O=camera.getWorldPosition(_ctL).clone(),L=[];
  const suma=(h,g)=>{if(g.cvAusente||!contactoVisible(g,esc))return;const e=g.matrixWorld.elements,d=Math.hypot(e[12]-O.x,e[13]-O.y,e[14]-O.z);if(d<CTO.verCuerpos)L.push({h,g,d});};
  for(let i=CUERPOS.length;i--;){const K=CUERPOS[i].deref();if(!K)CUERPOS.splice(i,1);else if(K!==fpBrazos.K)suma(K,K.player);}
  L.sort((a,b)=>a.d-b.d);const tope=L.length>CTO_MAX?L[CTO_MAX].d:CTO.verCuerpos;let n=0;
  for(const {h:K,g,d} of L.slice(0,CTO_MAX)){const p=[K.legL.to,K.legR.to,K.hips,K.chest,K.head],r=CTO.radios;let bajo=1e9,s=g.matrixWorld.getMaxScaleOnAxis();
    for(let i=0;i<CTO_ESF;i++){const e=p[i].matrixWorld.elements,q=U.esf.value[n*CTO_ESF+i];q.set(e[12]-O.x,e[13]-O.y,e[14]-O.z,r[i]*s);bajo=Math.min(bajo,q.y-(i<2?0.07*s:q.w));} // el hueso del pie va 7 cm sobre la suela
    const c=U.esf.value[n*CTO_ESF+2],k=clamp((tope-d)/(tope*0.2),0,1),l=U.lam.value[n];U.base.value[n].set(c.x,bajo,c.z,k*CTO.cuerpo);
    let M=CTO_LAM.get(K);if(!M)CTO_LAM.set(K,M={p:new THREE.Vector3(),k:0,t:0,q:new THREE.Vector3(),m:0});
    if((M.t-=dt)<=0){M.t=0.2;M.m=contactoLampara(esc,c.x+O.x,bajo+O.y,c.z+O.z,M.q);if(M.k<0.02)M.p.copy(M.q);}
    const otra=M.p.distanceToSquared(M.q)>0.04;M.k+=((otra?0:M.m)-M.k)*Math.min(1,6*dt);if(otra&&M.k<0.03)M.p.copy(M.q);else if(!otra)M.p.copy(M.q);
    l.set(M.p.x-O.x,M.p.y-O.y,M.p.z-O.z,M.k*CTO.lampara);n++;}
  U.nC.value=n;}

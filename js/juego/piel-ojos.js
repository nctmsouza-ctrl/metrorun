/* Metrorunners · js/juego/piel-ojos.js — de qué están hechos los cuerpos vivos: piel que deja pasar la luz, tela con pelusa y ojos húmedos que parpadean y miran.
   No agrega imágenes ni mallas: todo se calcula en la tarjeta, encima de lo que ya traen los modelos.
   - carneLuz: por cada luz, la piel se enrojece donde la sombra parte y brilla con un poco de grasa; la tela se aclara a contraluz.
   - ojos de la gente: el modelo trae el ojo pintado sobre el párpado cerrado; aquí se abre y se dibuja encima. Cada uno parpadea y mira a su propio ritmo.
     ojosMalla cierra los del que cae, los deja mirando al frente en la cinemática y le pasa a la tarjeta cuánto abre la boca (K.habla, caras.js).
   - ojos de las Pesadillas: son bolas del modelo (tools/ojos.js anota dónde están); siguen a quien las mira y devuelven la luz de la linterna.
   Los usan gente-trama.js, jefes-piel.js y pesadillas-vista.js. Medidas en CONFIG.ojos. Solo dibujo. Script clásico; va antes de gente-trama.js. */
"use strict";
const OJOS={fijo:null,reloj:{get value(){return OJOS.fijo??performance.now()/1000%3600;}}}; // fijo: las pruebas detienen aquí el tiempo
const ojosRgb=h=>new THREE.Vector3(...[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255));
// centro del ojo de una persona en su modelo ya vestido: la contextura agranda la cabeza desde el cuello
const ojosLugar=id=>{const F=CONFIG.ojos.forma,c=CONFIG.contextura[id]?.cab||1,y=F.alto[esGente(id)?"gente":esSobreviviente(id)?"sobreviviente":"pm"];return {x:F.x*c,y:F.cuello+(y-F.cuello)*c,cab:c};};
const _glsl=n=>Array.isArray(n)?`vec${n.length}(${n.map(x=>x.toFixed(4)).join(",")})`:n.toFixed(4);

/* ---- luz ---- */
// cvCarne: cuánta piel · cvFibra: cuánta pelusa · cvGrasa: brillo de la piel · cvRetro: fondo de pupila que devuelve la luz. Lo juntado se suma al final, cuando la ropa ya compensó el color del lugar
const CARNE_GLSL=`float cvCarne=0.,cvFibra=0.,cvGrasa=0.,cvRetro=0.;vec3 cvSub=vec3(0.),cvPelo=vec3(0.),cvFondo=vec3(0.);
void RE_Direct_Carne(const in IncidentLight directLight,const in vec3 geometryPosition,const in vec3 geometryNormal,const in vec3 geometryViewDir,const in vec3 geometryClearcoatNormal,const in PhysicalMaterial material,inout ReflectedLight reflectedLight){
 vec3 cS=reflectedLight.directSpecular;RE_Direct_Physical(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
 reflectedLight.directSpecular=mix(reflectedLight.directSpecular,cS+(reflectedLight.directSpecular-cS)*${_glsl(CONFIG.ojos.piel.velo)},cvCarne); // sin esto la luz deja un velo gris sobre la piel, como en el plástico
 if(cvCarne+cvFibra+cvRetro<=0.)return;
 float cL=dot(directLight.color,vec3(.299,.587,.114));if(cL<=0.)return;
 float nl=dot(geometryNormal,directLight.direction),nv=saturate(dot(geometryNormal,geometryViewDir));vec3 h=normalize(directLight.direction+geometryViewDir);float nh=saturate(dot(geometryNormal,h));
 if(cvCarne>0.){vec3 w=${_glsl(CONFIG.ojos.piel.vuelta)};
  cvSub+=cL*cvCarne*(max(vec3(0.),(nl+w)/(1.+w))-max(0.,nl));
  if(nl>0.){float vh=saturate(dot(geometryViewDir,h)),d=nh*nh*(.0144-1.)+1.;cvPelo+=cL*nl*cvGrasa*.0144/(3.1416*d*d)*(.028+.97*pow(1.-vh,5.))*.25/max(.1,vh*vh);}}
 if(cvFibra>0.){float o=max(0.,1.-nh*nh),l=saturate(nl);
  cvPelo+=cL*cvFibra*(.56*pow(o,1.5)*l/(4.*(l+nv-l*nv)+.05)*(material.diffuseContribution*2.+.08)+.3*material.diffuseContribution*(max(0.,(nl+.3)/1.3)-l)*pow(1.-nv,2.));}
 if(cvRetro>0.)cvFondo+=directLight.color*cvRetro*pow(saturate(dot(directLight.direction,geometryViewDir)),40.);
}
#undef RE_Direct
#define RE_Direct RE_Direct_Carne
`,CARNE_SUMA=`{vec3 s=cvSub*RECIPROCAL_PI;reflectedLight.directDiffuse+=material.diffuseContribution*s/(1.+1.4*dot(s,vec3(.33)));reflectedLight.indirectSpecular*=1.-.5*cvCarne;reflectedLight.directSpecular+=min(cvPelo,vec3(.8));
 totalEmissiveRadiance+=min(cvFondo*vec3(.075,.04,.018),vec3(.28,.15,.07));}
`;
const carneLuz=f=>f.replace("#include <lights_physical_pars_fragment>","#include <lights_physical_pars_fragment>\n"+CARNE_GLSL).replace("vec3 totalDiffuse =",CARNE_SUMA+"vec3 totalDiffuse =");

/* ---- poros ---- */
// cuadro de L×L que se repite: poros en racimos, surcos finos y manchas anchas. Rojo y verde: relieve; azul: claros y oscuros. Siempre sale igual
function pielPoros(L){
  const A=new Float32Array(L*L),B=new Float32Array(L*L),W=L-1;let s=7;const az=()=>(s=s*16807%2147483647)/2147483647;
  const pon=(D,x,y,r,k)=>{for(let j=-Math.ceil(r);j<=r;j++)for(let i=-Math.ceil(r);i<=r;i++){const q=(i*i+j*j)/(r*r);if(q<1)D[(x+i&W)+(y+j&W)*L]+=k*(1-q)*(1-q);}};
  for(let n=0;n<5200;n++)pon(A,az()*L|0,az()*L|0,2.2+az()*2.6,-0.5-az()*0.6);
  for(let n=0;n<700;n++){let x=az()*L,y=az()*L,a=az()*6.283;for(let k=0;k<26;k++){x+=Math.cos(a)*1.6;y+=Math.sin(a)*1.6;a+=(az()-0.5)*0.5;pon(A,x&W,y&W,1.8,-0.16);}}
  for(let n=0;n<130;n++)pon(B,az()*L|0,az()*L|0,26+az()*46,(az()-0.5)*0.9);
  const o=new Uint8Array(L*L*4),u=v=>Math.max(0,Math.min(255,128+v*127));let m=0;for(let i=0;i<L*L;i++)m+=A[i]+B[i];m/=L*L;
  for(let y=0;y<L;y++)for(let x=0;x<L;x++){const i=x+y*L;o[i*4]=u((A[(x-1&W)+y*L]-A[(x+1&W)+y*L])*0.45);o[i*4+1]=u((A[x+(y-1&W)*L]-A[x+(y+1&W)*L])*0.45);o[i*4+2]=u((A[i]*0.55+B[i]-m)*0.5);o[i*4+3]=255;}
  return o;
}

/* ---- lo común a todos los ojos ---- */
const OJO_GLSL=(()=>{const O=CONFIG.ojos,P=O.parpadeo;return `
float ojH(float n){return fract(sin(n*12.9898+4.1)*43758.5453);}
float ojPulso(float d){return smoothstep(0.,${_glsl(P[2]*0.35)},d)*(1.-smoothstep(${_glsl(P[2]*0.5)},${_glsl(P[2])},d));}
// 0 abierto, 1 cerrado. s: semilla de cada quien. Una de cada cinco veces parpadea doble
float ojParpado(float t,float s){float w=t/${_glsl((P[0]+P[1])/2)}+s*7.,i=floor(w),d=(w-i)*${_glsl((P[0]+P[1])/2)}-ojH(i+s*3.)*${_glsl((P[1]-P[0])/2)};return max(ojPulso(d),ojH(i*3.+s)>.8?ojPulso(d-.32):0.);}
vec2 ojPunto(float i,float s,vec2 yo,float ati){return ojH(i+s*31.)<ati?yo:(vec2(ojH(i*1.7+s*5.),ojH(i*2.3+s*9.))-.5)*${_glsl(O.mira.tope)}*1.6;}
// ángulos de la mirada (derecha, arriba). v: hacia quien lo ve, en ejes de la cara (z adelante). Salta de un punto a otro y tiembla apenas, como un ojo vivo
vec2 ojMira(float t,float s,vec3 v,float ati){float w=t/${_glsl(O.mira.cada)}+s*17.,i=floor(w),n=floor(t*2.7+s*9.);vec2 yo=clamp(vec2(atan(v.x,max(v.z,.01)),asin(clamp(v.y,-1.,1.))),-${_glsl(O.mira.tope)},${_glsl(O.mira.tope)});ati*=step(.35,v.z);
 return mix(ojPunto(i-1.,s,yo,ati),ojPunto(i,s,yo,ati),smoothstep(0.,.03,w-i))+(vec2(ojH(n+s),ojH(n*1.3+s))-.5)*.03;}
// iris: q en radios del iris, pu: radio de la pupila, de: detalle (1 de cerca; de lejos las fibras titilarían)
vec3 ojIris(vec2 q,float pu,vec3 c,float s,float de){float r=length(q),a=atan(q.y,q.x+1e-6),f=.5+de*(.25*sin(a*23.+s*9.+3.*sin(r*5.+a*2.))+.25*sin(a*41.-s*5.+2.*sin(r*9.)));
 c*=(.78+.42*f*smoothstep(pu,1.,r+.15))*(1.+.2*exp(-pow((r-pu-.17)*8.,2.)))*(1.-.7*smoothstep(.72,1.,r));return mix(c,vec3(.015),1.-smoothstep(pu-.07,pu+.05,r));}
// ventana o farol reflejado: se apaga con la luz que le llega. Va en ejes de la pantalla
float ojReflejo(vec3 v,vec3 n){vec3 r=reflect(-v,n);return smoothstep(.95,.985,dot(r,vec3(-.35,.62,.702)))+.3*smoothstep(.965,.99,dot(r,vec3(.52,.2,.83)));}
float ojB=0.;
`;})(),OJO_SUMA=`if(ojB>0.){float l=dot((reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)/max(material.diffuseContribution,vec3(.004)),vec3(.299,.587,.114));reflectedLight.directSpecular+=ojReflejo(normalize(vViewPosition),normal)*ojB*min(l,1.)*${_glsl(CONFIG.ojos.brillo)};}
`;

/* ---- gente ---- */
// ojU (por persona, en la última fila de bindMatrixInverse, que Three no usa): cuánto tiene cerrados los ojos, semilla y cuánto mira a la cámara (más 2 por cada 1/20 de sonrisa, K.sonrie de 0 a 1; de pena, de 0 a -1, van de 21 a 40: la usa cabeza.js)
const OJOG_V="flat varying vec3 ojU;\n",OJOG_V2="\n#ifdef USE_SKINNING\n ojU=vec3(bindMatrixInverse[0].w,bindMatrixInverse[1].w,mod(bindMatrixInverse[2].w,2.));\n#else\n ojU=vec3(0.,0.,1.);\n#endif\n";
const OJOG_F=(()=>{const F=CONFIG.ojos.forma,R=CONFIG.ojos.piel.rubor;return OJO_GLSL+`flat varying vec3 ojU;uniform float ojT;uniform vec3 ojI,ojP;
// ¿está en la zona del ojo pintado? En los cuerpos que no traen el material, ese punto oscuro no se reconoce como piel
bool ojAqui(vec3 p,vec3 n){vec2 q=vec2((abs(caP.x)-.034)*1.05,caP.y-1.4735);return p.z<0.&&n.z<-.05&&abs(q.x)<.019&&abs(q.y)<.0125;}
// c: color · ru: aspereza · n: normal en la cámara · p, M: punto y ejes del cuerpo · ve: hacia la cámara
void ojGente(inout vec3 c,inout float ru,inout vec3 n,vec3 p,vec3 pn,mat3 M,vec3 ve){
 vec2 q=vec2((abs(caP.x)-.034)*1.05,caP.y-1.4735);if(p.z>0.||caP.w>2.5)return; // en la cabeza de modelado (caras.js): el ojo sigue a la cara
 {vec2 a=vec2(q.x-.011,q.y+.036),b=vec2(abs(caP.x),q.y+.03),o=vec2(q.x+.0357-.077,q.y+.012);c*=mix(vec3(1.),vec3(1.1,.62,.55),${_glsl(R)}*(exp(-dot(a,a)*2600.)+exp(-dot(b,b)*5200.)+exp(-dot(o,o)*2400.)));} // mejillas, nariz y orejas con más sangre
 q.y-=.1*q.x;float s=p.x<0.?-1.:1.,e=fwidth(q.y)+1e-5,u=q.x/${_glsl(F.ancho)},ar=1.-u*u;float le=(1.-smoothstep(.0022,.0055,e));
 if(ar<=0.||abs(q.y)>.011||pn.z>-.05||le<=0.)return;
 float t=ojT,se=ojU.y,ci=max(ojU.x,ojParpado(t,se));
 vec3 v=normalize(normalize(ve)*M),vf=vec3(v.x,v.y,-v.z);vec2 g=ojMira(t,se,vf,${_glsl(CONFIG.ojos.mira.ati)}*ojU.z);
 float yB=-${_glsl(F.abajo)}*pow(ar,.75),yT=(${_glsl(F.arriba)}+.0022*g.y)*pow(ar,.62),yA=mix(yT,yB+.0004,ci);
 float en=smoothstep(-e,e,yA-q.y)*smoothstep(-e,e,q.y-yB)*le,pa=smoothstep(-e,e,q.y-yA)*smoothstep(-e,e,yT+.0004-q.y)*smoothstep(-e,e,q.y-yB)*le*step(.01,ci);
 // párpado que baja, con su pliegue y las pestañas en el borde
 vec3 cp=ojP*(.86+.14*smoothstep(yB,yT,q.y));cp*=1.-.72*exp(-pow((q.y-yA)/max(.0008,e),2.));c=mix(c,cp,pa);
 c=mix(c,ojP*.9,ci*smoothstep(0.,.0008,q.y-yT)*(1.-smoothstep(.0074,.0092,q.y))*(1.-smoothstep(.8,1.,abs(u)))*le); // y se borra la sombra de las pestañas de arriba
 if(en<=0.)return;
 vec2 ic=vec2(s*sin(g.x),sin(g.y))*${_glsl(F.bola)},d=(q-vec2(0.,.0005)-ic-vec2(s*vf.x,vf.y)/max(vf.z,.45)*.0014)/${_glsl(F.iris)};float r=length(d),so=.42+.58*smoothstep(0.,.0046,yA-q.y),pu=.36+.05*sin(t*.7+se*20.)+.03*sin(t*1.9);
 vec3 bl=vec3(.63,.575,.53)*so*(1.-.42*u*u*u*u);bl=mix(bl,vec3(.5,.27,.235)*so,smoothstep(-.7,-.94,u));
 vec3 co=mix(bl,ojIris(d,pu,ojI*1.12,se,1.-smoothstep(.0006,.002,e))*(.5+.5*so),1.-smoothstep(.93,1.09,r));
 co=mix(co,ojP*.95,.65*(1.-smoothstep(0.,.0012,q.y-yB))); // borde húmedo del párpado de abajo
 c=mix(c,co,en);ru=mix(ru,.11,en);ojB=en;
 vec3 nb=normalize(vec3(s*q.x,q.y,-sqrt(max(1e-6,${_glsl(F.bola*F.bola)}-dot(q,q))))+vec3(s*d.x,d.y,0.)*.0042*(1.-smoothstep(.85,1.25,r)));n=normalize(mix(n,normalize(M*nb),en));
}
`;})();
// lo que cambia de una persona a otra. Sin id (manos, vocaciones con gafas) no hay ojos: tamaño 0
function ojosDe(id){const C=CONFIG.ojos.gente[id];if(!C)return null;const c=ojosRgb(C),p=ojosRgb(OJOS_TABLA.piel[id]),l=c.x*0.3+c.y*0.59+c.z*0.11,k=clamp((l-0.2)/0.12,0,1);c.lerp(new THREE.Vector3(l*1.06,l,l*0.92),0.45*k).multiplyScalar(1-0.36*k); // un iris claro es gris con algo de color: a color pleno parecía de vidrio
 return {ojT:OJOS.reloj,ojI:{value:c},ojP:{value:p}};}
// la cara que se tiene al frente recibe una luz suave de tres cuartos: bajo techo la luz venía toda de atrás y de frente quedaba plana y oscura.
// Usa la de relleno del jugador (pfill), que en primera persona está apagada: no agrega luces ni materiales
const CARAL={K:null,d:9,de:null,k:0,v:new THREE.Vector3(),w:new THREE.Vector3(),color:null};
function caraCerca(K){if(K===CUERPO||!K.head||K.rag||K.duerme)return;const d=K.head.getWorldPosition(CARAL.v).distanceTo(camera.position);if(d<CARAL.d){CARAL.d=d;CARAL.K=K;}}
function caraLuz(dt){
  const L=CARAL,C=CONFIG.caras.charla,K=L.K,d=L.d;L.K=null;L.d=9;let q=0;
  if(K&&FPC.on&&d<C.lejos){camera.getWorldDirection(L.w);K.head.getWorldPosition(L.v);q=_ctxS(0.75,0.92,L.w.dot(L.v.sub(camera.position).normalize()))*_ctxS(C.lejos,C.cerca,d);if(q>0)L.de=K;}
  if(L.de&&L.de!==K)q=0;L.k=FPC.on?L.k+(q-L.k)*(1-Math.exp(-5*dt)):0; // en tercera persona vuelve de inmediato a la espalda del jugador
  if(!L.color)L.color={c:pfill.color.clone(),p:pfill.position.clone(),d:pfill.distance};
  if(q<=0&&L.k<0.01||!L.de){if(!L.puesta)return;L.puesta=false;L.k=0;L.de=null;pfill.color.copy(L.color.c);pfill.position.copy(L.color.p);pfill.distance=L.color.d;return;}
  L.de.head.getWorldPosition(L.v);L.w.copy(camera.position).sub(L.v).setY(0).normalize();const x=L.w.x,z=L.w.z;L.v.addScaledVector(L.w,C.donde[2]);L.v.x+=z*C.donde[0];L.v.z-=x*C.donde[0];L.v.y+=C.donde[1];
  L.puesta=true;pluces.updateMatrixWorld();pfill.position.copy(pluces.worldToLocal(L.v));pfill.color.setHex(C.color);pfill.distance=C.alcance;pfill.intensity=C.luz*L.k;
}
// antes de dibujar la malla m del cuerpo K le dice a la tarjeta si tiene los ojos cerrados. Después lo borra: Three usa esa matriz para saber dónde cae un disparo
function ojosMalla(m,K){
  const antes=m.onBeforeRender,luego=m.onAfterRender,s=K.ojS??(K.ojS=Math.random());let c=0,t0=0,sr=0;
  m.onBeforeRender=function(...a){antes.apply(this,a);if(a[2]===camera)caraCerca(K);const t=performance.now(),q=K.duerme||K.rag&&!K.ragArr?1:0,e=m.bindMatrixInverse.elements;c+=(q-c)*Math.min(1,(t-t0)/180);sr+=((K.sonrie||0)*(1-q)-sr)*Math.min(1,(t-t0)/280);t0=t;if(Math.abs(q-c)<0.01)c=q;if(sr<-0.025||K.cejaK)cejasMueve(K,Math.round(clamp(-sr,0,1)*20)/20);
    e[3]=c;e[7]=s;e[11]=(introCine()?0:CARAL.de===K?1+CONFIG.caras.charla.ojos*CARAL.k:1)+2*(sr<0?20*(sr<-0.025)+Math.round(clamp(-sr,0,1)*20):Math.round(Math.min(sr,1)*20));const h=K.habla;if(h&&h.a>0.004)e[15]=1+Math.round(clamp(h.a,0,1)*63)+0.01+0.49*(1+clamp(h.r,-1,1));};
  m.onAfterRender=function(...a){luego.apply(this,a);const e=m.bindMatrixInverse.elements;e[3]=e[7]=e[11]=0;e[15]=1;};
}

/* ---- Pesadillas ---- */
const OJOP_V=n=>`attribute vec4 cvOjo;flat varying vec4 ojG;flat varying vec3 ojX;varying vec3 ojN;uniform float ojT;uniform vec4 ojF[${n}],ojM[${n}];
`+OJO_GLSL.replace("float ojB=0.;","");
const OJOP_V2=`#include <project_vertex>
 ojG=vec4(0.);ojX=vec3(1.,0.,0.);ojN=normal;
 if(cvOjo.w>.5){int i=int(cvOjo.w-.5);mat3 m=mat3(modelViewMatrix)*mat3(pesM);vec3 c=(modelViewMatrix*vec4((pesM*vec4(cvOjo.xyz,1.)).xyz,1.)).xyz,f=ojF[i].xyz,x=normalize(cross(f,vec3(0.,1.,0.))),y=cross(x,f),v=normalize(normalize(-c)*m);
  float s=fract(pesTono*7.3+ojF[i].w*.31);vec3 vf=vec3(dot(v,x),dot(v,y),dot(v,f));vec2 yo=clamp(vec2(atan(vf.x,max(vf.z,.01)),asin(clamp(vf.y,-1.,1.))),-vec2(.5,.4),vec2(.5,.4))*step(.15,vf.z);
  vec2 g=mix(ojM[i].xy+ojMira(ojT*.6,s,vec3(0.,0.,1.),.4),yo,ojM[i].z)+.022*sin(ojT*vec2(37.,29.)+s*9.)*step(.72,ojH(floor(ojT*.9+s*13.)))+(ojH(float(i)+s)-.5)*vec2(.1,.05); // cada tanto les tiembla, y no miran parejo
  ojG=vec4(normalize(m*(f+x*tan(g.x)+y*tan(clamp(g.y,-1.1,1.1)))),cvOjo.w);ojX=normalize(m*x);}`;
const OJOP_F=n=>OJO_GLSL+`flat varying vec4 ojG;flat varying vec3 ojX;uniform float ojT;uniform vec4 ojC[${n}],ojW[${n}];
`,OJOP_F2=`
 if(ojG.w>.5){int i=int(ojG.w-.5);vec3 n=normalize(nonPerturbedNormal);float k=dot(n,ojG.xyz),an=acos(clamp(k,-1.,1.)),r=an/.46;vec3 x=normalize(ojX-ojG.xyz*dot(ojX,ojG.xyz)),y=cross(ojG.xyz,x);
  vec2 q=vec2(dot(n,x),dot(n,y));q*=r/max(1e-4,length(q));float a=atan(q.y,q.x+1e-6),s=float(i)*1.7,pu=.4*ojC[i].w*(1.+.1*sin(ojT*1.3+s))+.03,le=1.-smoothstep(.35,1.1,fwidth(an)),
   ve=pow(1.-abs(sin(a*4.+s+1.6*sin(an*7.+a*2.)+.7*sin(an*19.+s))),14.)*smoothstep(.5,.95,an);
  vec3 b=ojW[i].rgb*(1.-.3*smoothstep(.5,1.5,an));b=mix(b,b*vec3(.8,.3,.24),min(1.,ve*.85+.4*smoothstep(.75,1.4,an)));
  vec3 co=mix(b,ojIris(q,pu,ojC[i].rgb,s,1.-smoothstep(.05,.16,fwidth(an))),1.-smoothstep(.92,1.1,r));ojB=1.-golH.x;
  diffuseColor.rgb=mix(diffuseColor.rgb,mix(mix(ojW[i].rgb,ojC[i].rgb,.35)*.8,co*.92,le),ojB);roughnessFactor=mix(roughnessFactor,.12,ojB);metalnessFactor*=1.-ojB;
  normal=normalize(mix(normal,normalize(n+(x*q.x+y*q.y)*.16*(1.-smoothstep(.85,1.2,r))),ojB));cvCarne*=1.-ojB;cvFibra*=1.-ojB;cvRetro=ojB*(1.-smoothstep(pu*.8,pu+.1,r));}
`;
// El Balón y La Camilla no llevan el acabado de jefes-piel.js: aquí reciben poros, hilo de la tela y la misma luz. pesPiel_ (pesadillas-vista.js) dice dónde hay piel
const OJOP_BASE=()=>`{vec3 w=pow(abs(normalize(ojN)),vec3(4.));w/=w.x+w.y+w.z;float p=pesPiel_*(1.-smoothstep(.1,.4,metalnessFactor)),t=(1.-pesPiel_)*smoothstep(.72,.86,roughnessFactor)*(1.-smoothstep(.1,.4,metalnessFactor)),l=jTr;
  if(l*p>.01){float a=trama(golP/${TRAMA.poro.toFixed(3)},w,4.).w,b=trama(golP/${(TRAMA.poro*4.3).toFixed(3)}+.37,w,4.).w;diffuseColor.rgb*=1.+p*(.3*a+b*vec3(.08,-.16,-.13));roughnessFactor=clamp(roughnessFactor-p*(a*.2+b*.15),.25,1.);}
  if(l*t>.01){float a=trama(golP/${CONFIG.ojos.tela.hilo.toFixed(3)},w,0.).w+.6*trama(golP/${(CONFIG.ojos.tela.hilo*4.3).toFixed(3)}+.37,w,0.).w;diffuseColor.rgb*=max(.4,1.+a*.9*t);}
  cvCarne=p*${CONFIG.ojos.piel.pesadilla.toFixed(3)};cvGrasa=p*${(CONFIG.ojos.piel.grasa*0.5).toFixed(3)};cvFibra=t*${CONFIG.ojos.tela.pesadilla.toFixed(3)};}
`;
// marca los vértices de cada ojo de la geometría g del tipo k. base: no tiene acabado de jefe. Devuelve lo que se le suma al sombreado de su material, o null si esa Pesadilla no tiene ojos
function ojosPes(g,k,base){
  const T=OJOS_TABLA.criaturas[k],C=CONFIG.ojos.criaturas[k];if(!T||!C)return null;
  const P=g.attributes.position,I=g.attributes.skinIndex.array,H=g.userData.huesos,o=new Float32Array(P.count*4),v=(...a)=>new THREE.Vector4(...a),U={ojT:OJOS.reloj,ojF:{value:[]},ojM:{value:[]},ojC:{value:[]},ojW:{value:[]}};
  T.forEach(([c,x,y,z,r,fx,fy,fz],n)=>{const q=C[c],b=ojosRgb(q[0]),i=ojosRgb(q[1]),h=H.indexOf("x_c"+c);
    U.ojF.value.push(v(fx,fy,fz,c));U.ojM.value.push(v(q[3],q[4],q[5],0));U.ojC.value.push(v(i.x,i.y,i.z,q[2]));U.ojW.value.push(v(b.x,b.y,b.z,0));
    for(let j=0;j<P.count;j++)if(I[j*4]===h&&Math.abs(Math.hypot(P.getX(j)-x,P.getY(j)-y,P.getZ(j)-z)/r-1)<0.06)o.set([x,y,z,n+1],j*4);});
  g.setAttribute("cvOjo",new THREE.BufferAttribute(o,4));const n=T.length;
  if(base){tramaPide().catch(e=>console.warn("trama: "+e.message));Object.assign(U,{trT:TRAMA.tex,jTr:{get value(){return TRAMA.tex.value?1:0;}}});}
  return sh=>{Object.assign(sh.uniforms,U);if(base)sh.fragmentShader=TRAMA_TEX+"uniform float jTr;varying vec3 ojN;\n"+carneLuz(sh.fragmentShader);sh.vertexShader=OJOP_V(n)+sh.vertexShader.replace("#include <project_vertex>",OJOP_V2);
    sh.fragmentShader=OJOP_F(n)+sh.fragmentShader.replace("#include <lights_physical_fragment>",(base?OJOP_BASE():"")+OJOP_F2+"#include <lights_physical_fragment>").replace("vec3 totalDiffuse =",OJO_SUMA+"vec3 totalDiffuse =");};
}

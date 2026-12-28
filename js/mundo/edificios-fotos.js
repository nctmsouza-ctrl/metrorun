/* Metrorunners · js/mundo/edificios-fotos.js — texturas de fotos para todos los edificios (Poly Haven, CC0; ver img/tex/edificios/CREDITOS.md).
   amat() (arquitectura.js) llama a edificioFoto() con cada material; las construcciones cerradas (maipu-lejos-edificios.js) usan los mismos. Mientras la foto abre se ve la
   textura hecha por código. Las arma tools/texturas/edificios.py. ?sinfotos=1 muestra el acabado anterior. Script clásico. */
"use strict";
// material: [imagen, metros que cubre la foto, fuerza del relieve]
const EDF={stuc:["estuco",4,1.6],conc:["hormigon",2.7,1.5],zinc:["zinc",2,1],memb:["membrana",2.2,1],brick:["ladrillo",1.4,1.1],pint:["pintura",2,0.8],pycor:["cortina",2,1],pytab:["cortina",3,0.9],pand:["hormigon",2.7,1.7],fierro:["fierro",1,0.8],
  teja:["teja",2.6,1.2],met:["metal",2,0.6],wood:["madera",1.2,0.7],parq:["parquet",1.2,0.8],cer:["ceramica",1.6,0.8]},
  EDF_IM={},EDF_NO=SIN_DIBUJO||!_isHttp||/[?&]sinfotos/.test(location.search);
function edfImagen(n,f){const j=EDF_IM[n]||(EDF_IM[n]={al:[],im:null});if(j.im)return f(j.im);j.al.push(f);if(j.al.length>1)return;
  const im=new Image();im.onload=()=>{j.im=im;j.al.splice(0).forEach(g=>g(im));};im.onerror=()=>console.warn("edificios-fotos: falta "+n);im.src="img/tex/edificios/"+n+".jpg";}
const EDF_T={}; // una textura por imagen y escala, compartida entre la versión de lejos y la de cerca
function edfTextura(n,k,f){const q=n+"|"+k;edfImagen(n,im=>{let t=EDF_T[q];if(!t){t=EDF_T[q]=smoothT(new THREE.Texture(im));t.needsUpdate=true;}f(t);});}
// la escala va en la textura: el UV de los edificios viene hecho para ATS[k] metros
// óxido de foto (img/tex/edificios/oxido.jpg, tools/texturas/oxido.py): rojo, costra que se come la pintura; verde, picaduras; azul, grano del óxido. Rojo y verde van emparejados:
// un valor sale tantas veces como cualquier otro, así "cuánto" es la parte del metal que queda comida
const OXI={value:null},OXI_USA=new Set(["zinc","fierro","metal","baranda"]);
function oxidoTex(U=OXI,n="oxido"){if(U.value)return U;const c=mkCanvas(2,2),x=c.getContext("2d");x.fillStyle="#000";x.fillRect(0,0,2,2);const t=U.value=new THREE.Texture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=ANISO;t.needsUpdate=true;
  const im=new Image();im.onload=()=>{t.dispose();t.image=im;t.needsUpdate=true;};im.src="img/tex/edificios/"+n+".jpg";return U;}
// devuelve: comido · teñido (halo naranjo y chorreo) · grano
const OXI_GL=`vec4 oxido(vec2 p,float n,float v){const mat2 K=mat2(.94,.34,-.34,.94);vec3 a=texture2D(uTriz,p).rgb,b=texture2D(uTriz,vec2(-p.x,p.y)*.61+vec2(.37,.13)).rgb;float s=smoothstep(.42,.58,vrN(p*1.3+4.)),h=mix(a.r,b.r,s),w=.05+min(.45,length(fwidth(p))*3.),t=1.-n;
float o=smoothstep(t-w,t+w,h),k=smoothstep(t*.4+.6-w,t*.4+.62+w,mix(b.g,a.g,s))*smoothstep(.0,.25,n)*.8,ch=texture2D(uTriz,vec2(p.x*1.7,p.y*.11)+.5).r;
return vec4(max(o,k),clamp(smoothstep(t-.3,t,h)*.75+smoothstep(.72-.35*n,1.,ch)*v*smoothstep(.05,.4,n)*.8,0.,1.),a.b*.6+b.b*.4,0.);}
vec3 oxiColor(float b){return mix(vec3(.14,.066,.036),vec3(.4,.205,.095),smoothstep(.15,.8,b));}
`;
// estuco caído (img/tex/edificios/cascaron.jpg, tools/texturas/cascaron.py). devuelve: hueco · qué tan al fondo (ladrillo) · grano · trizaduras; edfB: sombra del canto (+) o canto con luz (-)
const CASC={value:null},CASC_GL=`float edfB=0.,edfH=0.;
float cascR(vec2 p,float s){return mix(texture2D(uTriz,p).r,texture2D(uTriz,vec2(-p.x,p.y)*.73+vec2(.31,.17)).r,s);}
vec4 cascaron(vec2 e,float n){vec2 p=e*.29;float s=smoothstep(.4,.6,vrN(e*.2+4.)),w=.012+min(.4,length(fwidth(p))*2.5),t=1.-n,h=cascR(p,s),o=smoothstep(t-w,t+w,h);edfH=smoothstep(t-.16,t-.01,h)*(1.-o)*step(.02,n);
edfB=(o-smoothstep(t-w-.035,t+w+.035,cascR(p+vec2(.0024,.0052),s)))*(1.-smoothstep(.004,.03,length(fwidth(p))));
return vec4(o,smoothstep(t+.05,t+.16,h),texture2D(uTriz,e*.58).b,texture2D(uTriz,e*.55+.4).g);}
`;
function edificioFoto(m,k){const e=EDF[k];if(!e||EDF_NO)return;const [n,metros,ns]=e,r=ATS[k]/metros;
  edfTextura(n,k,t=>{t.repeat.set(r,r);m.map=t;});
  edfTextura(n+"-relieve",k,t=>{m.normalMap=t;m.normalScale.set(ns,ns);});
  edfTextura(n+"-rugosidad",k,t=>{m.roughnessMap=t;});edificioDesgaste(m,k);}
// Desgaste pintado por posición en el mundo: no se repite con la foto. e: metros por el muro (x) y alto (y); EDF_V es 1 en los muros y 0 en lo horizontal
// el ruido se arma en cuadrícula: u va torcido y cada escala girada (G), o el óxido y los cascarones salen con cantos rectos, como camuflaje
const EDF_GL={
  // mugre ancha y chorreos que bajan; el estuco se cae en paños grandes y sobre todo cerca del suelo, no en pecas por todo el muro (foto): mortero y, al medio, ladrillo. El canto de arriba echa sombra dentro del hueco y el de abajo recibe luz
  muro:`float g=vrN(e*.23)*.6+vrN(e*.9+7.)*.4,h=vrN(vec2(e.x*2.6,e.y*.22)+31.)*.65+vrN(vec2(e.x*7.,e.y*.5)+3.)*.35;
diffuseColor.rgb*=mix(1.12,.7,smoothstep(.36,.78,g));diffuseColor.rgb*=1.-.34*EDF_V*smoothstep(.52,.8,h);
float y=e.y-300.,pie=EDF_V*step(-.3,y)*(1.-smoothstep(.1,1.5,y+(vrN(e*1.4+17.)-.5)*1.1)),z=vrN(e*.13+60.)*.6+vrN(e*.55+11.)*.4;
float n=.5*smoothstep(.56,.8,z+pie*.17+(vrN(e*2.6+5.)-.5)*.14);n*=step(.07,n);
// bruñas del estuco cada 3,1 × 2,9 m; en el hormigón, las juntas del moldaje cada 1,22 × 2,44 m con sus perforaciones. Canto de arriba en sombra, el de abajo con luz, y mugre que baja desde la junta
vec2 mo=EDF_C<.4?vec2(1.22,2.44):vec2(3.1,2.9),jq=e/mo+vec2(0.,.07),jf=(fract(jq)-.5)*mo,ja=mo*.5-abs(jf),jw=vec2(.011)+fwidth(e)*.7;float jd=1.-smoothstep(6.,45.,length(vViewPosition));
vec2 jl=(1.-smoothstep(jw*.5,jw*1.5,ja))*.011/jw;float ju=clamp(max(jl.x,jl.y)*(.65+.5*vrN(e*3.+70.)),0.,1.)*EDF_V,jy=mo.y*.5-jf.y;
diffuseColor.rgb*=1.-.55*ju;diffuseColor.rgb*=1.+EDF_V*jd*(.1*(1.-smoothstep(0.,.012,abs(mo.y*.5+jf.y-.02)))-.17*(1.-smoothstep(0.,.55,jy))*smoothstep(.45,.75,vrN(vec2(e.x*5.,floor(jq.y)))));
if(EDF_C<.4){vec2 th=abs(jf)-vec2(.31,.61);float hr=length(th);diffuseColor.rgb*=1.-.6*EDF_V*jd*(1.-smoothstep(.014,.026,hr));}
diffuseColor.rgb*=.93+.14*vrH(floor(jq)+floor(vEdP.xz*.02));
vec4 k=cascaron(e,n);float K=k.x*EDF_V*min(1.,EDF_C*1.4);diffuseColor.rgb*=1.-.3*edfH*EDF_V*(.5+.8*vrN(e*7.));
vec3 mor=mix(diffuseColor.rgb*.42+vec3(.10,.088,.075),vec3(.35,.19,.13),k.y*step(.7,EDF_C))*(.35+1.3*k.z);
diffuseColor.rgb*=1.-(.55*k.w*(1.-k.x))*EDF_V*smoothstep(.02,.2,n);diffuseColor.rgb=mix(diffuseColor.rgb,mor,K);
diffuseColor.rgb*=1.-(.62*clamp(edfB,0.,1.)-.2*clamp(-edfB,0.,1.))*EDF_V*EDF_C;edfR=.1*K;
// al pie: barro que salpica la lluvia, con la marca de hasta dónde sube la humedad, y verdín en lo que no se seca
float su=pie*(.45+.55*vrN(e*5.+2.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.092,.07),su*.62);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.09,.045),pie*smoothstep(.55,.8,vrN(e*1.1+44.))*.5);`,
  // ladrillo: paños de distinto tono, hollín y algo de salitre
  ladrillo:`float g=vrN(e*.25)*.45+vrN(e*1.1+7.)*.3+vrN(e*4.+3.)*.25,h=vrN(vec2(e.x*2.2,e.y*.2)+31.);
diffuseColor.rgb*=mix(1.15,.76,smoothstep(.34,.8,g));diffuseColor.rgb*=1.-.15*EDF_V*smoothstep(.6,.9,h);
float s=smoothstep(.62,.82,vrN(e*.4+80.)*.65+vrN(e*3.1+2.)*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.36,.31),s*.4);`,
  // zinc: óxido en manchas de todos los tamaños, que chorrea hacia abajo
  zinc:`float g=vrN(e*.3)*.6+vrN(e*1.3+7.)*.4,c=smoothstep(.38,.8,vrN(e*.3+20.)*.7+vrN(e*1.1+9.)*.3);diffuseColor.rgb*=mix(1.15,.74,smoothstep(.35,.75,g));
float l=dot(diffuseColor.rgb,vec3(.33));vec4 o=oxido(e*.45,c*(.2+.4*c),EDF_V);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.02,.72,.5),o.y*.8);
diffuseColor.rgb=mix(diffuseColor.rgb,oxiColor(o.z)*(.75+l),o.x*.92);edfR=.3*max(o.x,o.y*.4);`,
  // pandereta: placas de 50 cm de distinto tono, la junta hundida, chorreos y humedad con musgo al pie
  pandereta:`float g=vrN(e*.3)*.6+vrN(e*1.2+7.)*.4,h=vrN(vec2(e.x*3.,e.y*.3)+31.),p=fract(e.y*2.),t=vrH(floor(vec2(e.x*.45,e.y*2.))),y=e.y-300.;
diffuseColor.rgb*=mix(1.15,.68,smoothstep(.34,.78,g))*(.9+.2*t);diffuseColor.rgb*=1.-.4*EDF_V*smoothstep(.5,.82,h);
diffuseColor.rgb*=1.-.55*EDF_V*(1.-smoothstep(.01,.05,min(p,1.-p)));
float b=EDF_V*step(-.2,y)*(1.-smoothstep(0.,.7,y))*smoothstep(.2,.7,vrN(e*2.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.105,.075),b*.6);edfR=.08*b;`,
  // reja: pintura que se salta y óxido en manchas chicas
  fierro:`vec4 o=oxido(e*.8,.06+.36*smoothstep(.36,.8,vrN(e*.6+20.)),EDF_V);float l=dot(diffuseColor.rgb,vec3(.33));
diffuseColor.rgb*=mix(1.05,.78,vrN(e*1.7));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.02,.72,.5),o.y*.8);diffuseColor.rgb=mix(diffuseColor.rgb,oxiColor(o.z)*(.8+l),o.x*.92);edfR=.3*o.x;`,
  // teja: hollín ancho, hongos grises y musgo en las partes que guardan agua
  teja:`float g=vrN(e*.35)*.6+vrN(e*1.6+7.)*.4,h=vrN(e*.7+40.)*.5+vrN(e*4.+3.)*.3+vrN(e*15.)*.2;
diffuseColor.rgb*=mix(1.15,.66,smoothstep(.34,.78,g));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.32,.28),smoothstep(.6,.74,h)*.4);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.15,.08),smoothstep(.6,.8,vrN(e*.5+80.)*.6+vrN(e*3.+2.)*.4)*.5);`,
  // barandas, marcos y planchas: polvo en manchas y puntos de óxido donde saltó la pintura
  metal:`float g=vrN(e*.5)*.6+vrN(e*2.2+7.)*.4,l=dot(diffuseColor.rgb,vec3(.33));vec4 o=oxido(e*.8,.03+.3*smoothstep(.45,.85,vrN(e*.5+20.)),EDF_V);
diffuseColor.rgb*=mix(1.06,.78,smoothstep(.35,.78,g));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.,.76,.56),o.y*.6);diffuseColor.rgb=mix(diffuseColor.rgb,oxiColor(o.z)*(.8+l),o.x*.8);edfR=.12*g+.3*o.x;`,
  // barandas, postes, rejas y paraderos de la calle: años a la intemperie. Pintura descolorida, óxido con borde en costra y más cerca del suelo, que chorrea
  baranda:`float g=vrN(e*.7)*.6+vrN(e*3.1+7.)*.4,l=dot(diffuseColor.rgb,vec3(.33));vec4 o=oxido(e*.75,.03+.4*smoothstep(.42,.82,vrN(e*.55+20.)*.7+vrN(e*2.3+9.)*.3),EDF_V);diffuseColor.rgb*=mix(1.12,.76,smoothstep(.32,.76,g));
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.02,.7,.48),o.y*.85);diffuseColor.rgb=mix(diffuseColor.rgb,oxiColor(o.z)*(.85+l*.6),o.x*.95);edfM=1.-.85*max(o.x,o.y*.4);edfR=.08*g+.38*max(o.x,o.y*.5);`},
  EDF_TIPO={stuc:["muro",1],pint:["muro",.5],conc:["muro",.35],brick:["ladrillo",0],zinc:["zinc",0],pand:["pandereta",0],fierro:["fierro",0],teja:["teja",0],met:["metal",0]};
// metal de calle: foto de fierro pintado más el óxido de arriba. veces: cuántos metros vale una unidad de su textura. La foto oscurece un 35 %: el color lo compensa
function metalViejo(m,veces=1){if(EDF_NO)return m;m.color.multiplyScalar(1.5);for(const [s,p] of [["","map"],["-relieve","normalMap"],["-rugosidad","roughnessMap"]])edfTextura("fierro"+s,"calle"+veces,t=>{t.repeat.set(veces,veces);m[p]=t;if(p==="normalMap")m.normalScale.set(0.8,0.8);if(p==="roughnessMap")m.roughness=0.9;m.needsUpdate=true;});m.txsv=1;edificioDesgaste(m,"",["baranda",0]);return m;}
function edificioDesgaste(m,k,T=EDF_TIPO[k]){if(!T)return;const q=m.onBeforeCompile;
  m.defines=Object.assign({},m.defines||{},{["EDF_"+T[0].toUpperCase()]:"",EDF_C:T[1].toFixed(2)}); // los defines separan los programas: la función es la misma para todos
  m.onBeforeCompile=(s,r)=>{if(q)q.call(m,s,r);if(OXI_USA.has(T[0]))s.uniforms.uTriz=oxidoTex();else if(T[0]==="muro")s.uniforms.uTriz=oxidoTex(CASC,"cascaron");
    s.vertexShader="varying vec3 vEdP;varying vec3 vEdN;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
#if defined(USE_INSTANCING)
vEdP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vEdN=mat3(instanceMatrix)*normal;
#elif defined(USE_BATCHING)
vEdP=(modelMatrix*batchingMatrix*vec4(position,1.)).xyz;vEdN=mat3(batchingMatrix)*normal;
#else
vEdP=(modelMatrix*vec4(position,1.)).xyz;vEdN=mat3(modelMatrix)*normal;
#endif`);
    s.fragmentShader="varying vec3 vEdP;varying vec3 vEdN;\n"+VR_RUIDO+(OXI_USA.has(T[0])?OXI_GL:T[0]==="muro"?CASC_GL:"")+s.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
float edfR=0.,edfM=1.;{vec3 w=abs(vEdN);float EDF_V=step(w.y,.6);vec2 e=EDF_V<.5?vEdP.xz:w.x>w.z?vEdP.zy:vEdP.xy;e+=300.;if(EDF_V>.5&&(w.x>w.z?vEdN.x:vEdN.z)>0.)e.x+=37.2; // dos muros que se miran no pueden llevar la misma mancha en espejo

const mat2 G=mat2(.8,.6,-.6,.8);vec2 u=e+(vec2(vrN(e*2.1+90.),vrN(e*2.1+140.))-.5)*.3+(vec2(vrN(e*9.+20.),vrN(e*9.+50.))-.5)*.09;
${EDF_GL[T[0]]}}`).replace("#include <color_fragment>","#include <color_fragment>\n"+(T[0]==="muro"?CLARO_VIEJO:"")).replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+edfR,.1,1.);").replace("#include <metalnessmap_fragment>","#include <metalnessmap_fragment>\nmetalnessFactor*=edfM;");};}
// suma el grano de una foto sobre una textura ya pintada que tiene su propio dibujo de juntas (los sillares del Templo); n: cuántas veces cabe
function edificioGrano(t,n,veces,fuerza){if(EDF_NO)return;edfImagen(n,im=>{const c=t.image,x=c.getContext("2d"),s=c.width/veces;x.save();x.globalCompositeOperation="overlay";x.globalAlpha=fuerza;
  for(let i=0;i<veces;i++)for(let j=0;j<veces;j++)x.drawImage(im,i*s,j*s,s,s);x.restore();t.needsUpdate=true;});}

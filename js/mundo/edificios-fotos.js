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
function edificioFoto(m,k){const e=EDF[k];if(!e||EDF_NO)return;const [n,metros,ns]=e,r=ATS[k]/metros;
  edfTextura(n,k,t=>{t.repeat.set(r,r);m.map=t;});
  edfTextura(n+"-relieve",k,t=>{m.normalMap=t;m.normalScale.set(ns,ns);});
  edfTextura(n+"-rugosidad",k,t=>{m.roughnessMap=t;});edificioDesgaste(m,k);}
// Desgaste pintado por posición en el mundo: no se repite con la foto. e: metros por el muro (x) y alto (y); EDF_V es 1 en los muros y 0 en lo horizontal
// el ruido se arma en cuadrícula: u va torcido y cada escala girada (G), o el óxido y los cascarones salen con cantos rectos, como camuflaje
const EDF_GL={
  // mugre ancha y chorreos que bajan; donde se junta, cascarones que dejan ver el mortero: el canto de la pintura brilla y le da sombra al hueco
  muro:`float g=vrN(e*.23)*.6+vrN(e*.9+7.)*.4,h=vrN(vec2(e.x*2.6,e.y*.22)+31.)*.65+vrN(vec2(e.x*7.,e.y*.5)+3.)*.35;
diffuseColor.rgb*=mix(1.12,.7,smoothstep(.36,.78,g));diffuseColor.rgb*=1.-.34*EDF_V*smoothstep(.52,.8,h);
float c=vrN(G*u*.55+60.)*.46+vrN(G*G*u*2.3+11.)*.27+vrN(G*G*G*u*8.+5.)*.17+vrN(G*u*27.)*.1+vrN(G*G*u*83.)*.05,m=(c-.715)/max(length(vec2(dFdx(c),dFdy(c)))/max(length(fwidth(e)),1e-5),.05); // m: metros desde el canto de la pintura, + adentro del hueco
float q=max(length(fwidth(e))*.7,.0015),k=smoothstep(-q,q,m)*EDF_V,b=smoothstep(-.014-q,-.004,m)*(1.-k)*EDF_V;
vec3 mor=(diffuseColor.rgb*.5+vec3(.105,.095,.083))*(.7+.45*vrN(e*17.)+.2*vrN(e*61.));
diffuseColor.rgb=mix(diffuseColor.rgb,mor,k*EDF_C);diffuseColor.rgb*=1.+.14*b*EDF_C-.35*k*EDF_C*(1.-smoothstep(0.,.02+q,m));edfR=.1*k;`,
  // ladrillo: paños de distinto tono, hollín y algo de salitre
  ladrillo:`float g=vrN(e*.25)*.45+vrN(e*1.1+7.)*.3+vrN(e*4.+3.)*.25,h=vrN(vec2(e.x*2.2,e.y*.2)+31.);
diffuseColor.rgb*=mix(1.15,.76,smoothstep(.34,.8,g));diffuseColor.rgb*=1.-.15*EDF_V*smoothstep(.6,.9,h);
float s=smoothstep(.62,.82,vrN(e*.4+80.)*.65+vrN(e*3.1+2.)*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.36,.31),s*.4);`,
  // zinc: óxido en manchas de todos los tamaños, que chorrea hacia abajo
  zinc:`float g=vrN(e*.3)*.6+vrN(e*1.3+7.)*.4,z=vrN(G*u*.35+20.)*.5+vrN(G*G*u*1.5+9.)*.28+vrN(G*G*G*u*6.+4.)*.14+vrN(G*u*19.)*.08,h=vrN(vec2(e.x*5.,e.y*.35)+31.);
diffuseColor.rgb*=mix(1.15,.74,smoothstep(.35,.75,g));float o=smoothstep(.62,.7,z),q=smoothstep(.5,.66,z)*smoothstep(.45,.85,h)*EDF_V;
vec3 x=mix(vec3(.12,.055,.03),vec3(.2,.095,.05),vrN(e*5.+50.)*.5+vrN(e*21.)*.5)*(.35+dot(diffuseColor.rgb,vec3(1.6)));
diffuseColor.rgb=mix(diffuseColor.rgb,x,max(o*.85,q*.5));edfR=.3*max(o,q*.5);`,
  // pandereta: placas de 50 cm de distinto tono, la junta hundida, chorreos y humedad con musgo al pie
  pandereta:`float g=vrN(e*.3)*.6+vrN(e*1.2+7.)*.4,h=vrN(vec2(e.x*3.,e.y*.3)+31.),p=fract(e.y*2.),t=vrH(floor(vec2(e.x*.45,e.y*2.))),y=e.y-300.;
diffuseColor.rgb*=mix(1.15,.68,smoothstep(.34,.78,g))*(.9+.2*t);diffuseColor.rgb*=1.-.4*EDF_V*smoothstep(.5,.82,h);
diffuseColor.rgb*=1.-.55*EDF_V*(1.-smoothstep(.01,.05,min(p,1.-p)));
float b=EDF_V*step(-.2,y)*(1.-smoothstep(0.,.7,y))*smoothstep(.2,.7,vrN(e*2.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.105,.075),b*.6);edfR=.08*b;`,
  // reja: pintura que se salta y óxido en manchas chicas
  fierro:`float z=vrN(G*u*.6+20.)*.45+vrN(G*G*u*3.+9.)*.3+vrN(G*G*G*u*11.)*.25,o=smoothstep(.5,.66,z);
vec3 x=mix(vec3(.15,.07,.035),vec3(.25,.12,.06),vrN(e*7.+50.))*(.6+dot(diffuseColor.rgb,vec3(.5)));
diffuseColor.rgb=mix(diffuseColor.rgb*mix(1.05,.78,vrN(e*1.7)),x,o*.8);edfR=.3*o;`,
  // teja: hollín ancho, hongos grises y musgo en las partes que guardan agua
  teja:`float g=vrN(e*.35)*.6+vrN(e*1.6+7.)*.4,h=vrN(e*.7+40.)*.5+vrN(e*4.+3.)*.3+vrN(e*15.)*.2;
diffuseColor.rgb*=mix(1.15,.66,smoothstep(.34,.78,g));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.32,.28),smoothstep(.6,.74,h)*.4);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13,.15,.08),smoothstep(.6,.8,vrN(e*.5+80.)*.6+vrN(e*3.+2.)*.4)*.5);`,
  // barandas, marcos y planchas: polvo en manchas y puntos de óxido donde saltó la pintura
  metal:`float g=vrN(e*.5)*.6+vrN(e*2.2+7.)*.4,z=vrN(G*u*.8+20.)*.45+vrN(G*G*u*4.+9.)*.3+vrN(G*G*G*u*14.)*.25,o=smoothstep(.64,.75,z);
diffuseColor.rgb*=mix(1.06,.78,smoothstep(.35,.78,g));vec3 x=mix(vec3(.15,.07,.035),vec3(.25,.12,.06),vrN(e*9.+50.))*(.6+dot(diffuseColor.rgb,vec3(.5)));
diffuseColor.rgb=mix(diffuseColor.rgb,x,o*.6);edfR=.12*g+.3*o;`,
  // barandas, postes, rejas y paraderos de la calle: años a la intemperie. Pintura descolorida, óxido con borde en costra y más cerca del suelo, que chorrea
  baranda:`float g=vrN(e*.7)*.6+vrN(e*3.1+7.)*.4,z=vrN(G*u*1.1+20.)*.4+vrN(G*G*u*4.7+9.)*.3+vrN(G*G*G*u*15.)*.18+vrN(G*u*41.)*.12,h=vrN(vec2(e.x*9.,e.y*.8)+31.);
float o=smoothstep(.55,.62,z),k=smoothstep(.5,.56,z)*(1.-o),q=smoothstep(.42,.6,z)*smoothstep(.55,.85,h)*EDF_V;diffuseColor.rgb*=mix(1.12,.76,smoothstep(.32,.76,g));
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.8+vec3(.045,.043,.04),k*.8);vec3 x=mix(vec3(.13,.058,.03),vec3(.25,.115,.055),vrN(e*9.+50.)*.55+vrN(e*33.)*.45)*(.75+dot(diffuseColor.rgb,vec3(.4)));
diffuseColor.rgb=mix(diffuseColor.rgb,x,max(o*.88,q*.45));edfM=1.-.85*max(o,q*.5);edfR=.08*g+.38*max(o,q*.5);`},
  EDF_TIPO={stuc:["muro",1],pint:["muro",.8],conc:["muro",.35],brick:["ladrillo",0],zinc:["zinc",0],pand:["pandereta",0],fierro:["fierro",0],teja:["teja",0],met:["metal",0]};
// metal de calle: foto de fierro pintado más el óxido de arriba. veces: cuántos metros vale una unidad de su textura. La foto oscurece un 35 %: el color lo compensa
function metalViejo(m,veces=1){if(EDF_NO)return m;m.color.multiplyScalar(1.5);for(const [s,p] of [["","map"],["-relieve","normalMap"],["-rugosidad","roughnessMap"]])edfTextura("fierro"+s,"calle"+veces,t=>{t.repeat.set(veces,veces);m[p]=t;if(p==="normalMap")m.normalScale.set(0.8,0.8);if(p==="roughnessMap")m.roughness=0.9;m.needsUpdate=true;});m.txsv=1;edificioDesgaste(m,"",["baranda",0]);return m;}
function edificioDesgaste(m,k,T=EDF_TIPO[k]){if(!T)return;const q=m.onBeforeCompile;
  m.defines=Object.assign({},m.defines||{},{["EDF_"+T[0].toUpperCase()]:"",EDF_C:T[1].toFixed(2)}); // los defines separan los programas: la función es la misma para todos
  m.onBeforeCompile=(s,r)=>{if(q)q.call(m,s,r);
    s.vertexShader="varying vec3 vEdP;varying vec3 vEdN;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvEdP=(modelMatrix*vec4(position,1.)).xyz;vEdN=mat3(modelMatrix)*normal;");
    s.fragmentShader="varying vec3 vEdP;varying vec3 vEdN;\n"+VR_RUIDO+s.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
float edfR=0.,edfM=1.;{vec3 w=abs(vEdN);float EDF_V=step(w.y,.6);vec2 e=EDF_V<.5?vEdP.xz:w.x>w.z?vEdP.zy:vEdP.xy;e+=300.;
const mat2 G=mat2(.8,.6,-.6,.8);vec2 u=e+(vec2(vrN(e*2.1+90.),vrN(e*2.1+140.))-.5)*.3+(vec2(vrN(e*9.+20.),vrN(e*9.+50.))-.5)*.09;
${EDF_GL[T[0]]}}`).replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+edfR,.1,1.);").replace("#include <metalnessmap_fragment>","#include <metalnessmap_fragment>\nmetalnessFactor*=edfM;");};}
// suma el grano de una foto sobre una textura ya pintada que tiene su propio dibujo de juntas (los sillares del Templo); n: cuántas veces cabe
function edificioGrano(t,n,veces,fuerza){if(EDF_NO)return;edfImagen(n,im=>{const c=t.image,x=c.getContext("2d"),s=c.width/veces;x.save();x.globalCompositeOperation="overlay";x.globalAlpha=fuerza;
  for(let i=0;i<veces;i++)for(let j=0;j<veces;j++)x.drawImage(im,i*s,j*s,s,s);x.restore();t.needsUpdate=true;});}

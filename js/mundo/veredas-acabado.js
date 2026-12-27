/* Metrorunners · js/mundo/veredas-acabado.js — cómo se ven las veredas, soleras, bandejones, patios de tierra y calzadas del Maipú real:
   pastelones con sus juntas, soleras de bloques con bisel y zarpa, franja de pasto junto a la calle, y el desgaste (parches, grietas,
   tapas, sumideros, maleza). Solo dibuja: los choques los ponen maipu-real.js y maipu-lejos.js, y su azar (aRand) es propio.
   Lo llama maipuLejos() con la grilla de calles lista, antes de desnivelesConstruir(), que lo baja con el terreno. Script clásico. */
"use strict";
const VR={losas:[],soleras:[],COL:{vereda:0x77746c,sendero:0x837f75,plaza:0x7d776c,solera:0x8d8a80,zarpa:0x55534e,pasto:0x66713f,tierra:0x7a6750},C:CONFIG.mundo.veredas};
// qué acabado lleva cada tipo de suelo de la grilla: [material, color]
const VR_SUELO={1:["VR_BAL",VR.COL.vereda],2:["VR_PAS",VR.COL.pasto],3:["VR_TIE",0x9a6b48],4:["PZ_ASF",0x55575b],5:["PZ_HOR",0x4d7a78],6:["VR_BAL",0x85817a],7:["PZ_HOR",0x8d5040],8:["VR_TIE",VR.COL.tierra],9:["VR_PAS",0x707a48]};
/* ---------------- materiales ----------------
   Todo va por posición en el mundo (1 unidad de textura = PZ_ESC metros): así las juntas calzan entre piezas vecinas, y el sombreado sabe en qué
   pastelón está cada punto y le da su tono, su inclinación y, a algunos, una trizadura. Con eso la textura no se nota repetida. */
const VR_TRIZ={value:null};
const VR_RUIDO="uniform sampler2D uTriz;\nfloat vrH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}\nfloat vrN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vrH(i),vrH(i+vec2(1,0)),f.x),mix(vrH(i+vec2(0,1)),vrH(i+vec2(1,1)),f.x),f.y);}\n";
function vrSombrea(m,defs,color,fin){
  m.defines=Object.assign(m.defines||{},{VR_OFF:"0."},defs);
  m.onBeforeCompile=s=>{s.uniforms.uTriz=VR_TRIZ;const ag=/vrAg=/.test(color);if(ag)aguaUniformes(s);s.fragmentShader=VR_RUIDO+(ag?AGUA_GOTA:"")+s.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\nvec2 vrM=vUv*VR_M+VR_OFF;float vrMoja=0.,vrAg=0.;vec2 vrInc=vec2(0.);float vrLiso=0.;\n"+color)
    .replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor-vrMoja,.12,1.);roughnessFactor=mix(roughnessFactor,.04,vrAg);")
    .replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\nnormal=normalize(mix(normal,normalize(vNormal),vrLiso)+(viewMatrix*vec4(vrInc.x,0.,vrInc.y,0.)).xyz);"+(ag?"if(vrAg>.0){vec2 o=agLluvia(vrM,length(vViewPosition));normal=normalize(mix(normal,(viewMatrix*vec4(o.x,1.,o.y,0.)).xyz,vrAg));}":""))+(fin||"");
    if(ag)s.fragmentShader=s.fragmentShader.replace("#include <fog_fragment>","#include <fog_fragment>\ngl_FragColor.a=1.-vrAg;");}; // el alfa lo lee reflejo.js
  if(!VR_TRIZ.value){const t=VR_TRIZ.value=new THREE.Texture(mkCanvas(2,2));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;const im=new Image();im.onload=()=>{t.dispose();t.image=im;t.needsUpdate=true;};im.src="img/tex/suelos/trizaduras.jpg";}
  m.customProgramCacheKey=()=>color;return m;
}
// pastelones: tono e inclinación por pieza; uno de cada doce trizado, alguno oscuro y húmedo; mugre ancha encima
const VR_GL_BAL=`vec2 vrC=floor(vrM/VR_P),vrF=fract(vrM/VR_P)-.5;float a=vrH(vrC),b=vrH(vrC+17.3);
float fw=length(fwidth(vrM));float vL=dot(texture2D(map,vUv).rgb,vec3(.333)),jn=1.-smoothstep(.06,.26,vL);diffuseColor.rgb*=.9+.18*a;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,1.,.93),step(.6,b));
// a tramos la junta quedó rellena de polvo y se borra: así la cuadrícula no se lee pareja en toda la cuadra
float ll=smoothstep(.36,.62,vrN(vrM*.31+21.)*.7+vrN(vrM*1.4+2.)*.3);diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vUv,6.).rgb*diffuse*(.86+.16*a),jn*ll*.8);jn*=1.-.85*ll;
// en las juntas hay tierra, y a manchones musgo; donde se junta el barro el pastelón casi no se distingue
vec3 vT=vec3(.34,.28,.2)*(.7+.6*vrN(vrM*6.));vT=mix(vT,vec3(.17,.2,.08),smoothstep(.5,.7,vrN(vrM*.45+60.)));diffuseColor.rgb=mix(diffuseColor.rgb,vT,jn*.85);
float bar=smoothstep(.56,.76,vrN(vrM*.21+11.)*.65+vrN(vrM*1.3+3.)*.25+vrN(vrM*5.)*.1);diffuseColor.rgb=mix(diffuseColor.rgb,vT*1.15,bar*.75);
if(b>.91){vec2 d=vec2(cos(a*6.28),sin(a*6.28));float q=abs(dot(vrF,d)+(vrN(vrM*9.)-.5)*.22);diffuseColor.rgb*=1.-.7*(1.-smoothstep(.008,.03+fw*1.5,q))*.02/(.02+fw);}
// parches de cemento de los arreglos, cada uno tapa varios pastelones; y pastelones que se sacaron: queda el hoyo de tierra, con sombra en dos bordes
vec2 pC=floor(vrC/vec2(6.,5.)),pF=vrC-pC*vec2(6.,5.)+vrF+.5,p0=floor(vec2(vrH(pC+5.1),vrH(pC+8.7))*2.),p1=p0+2.+floor(vec2(vrH(pC+2.3),vrH(pC+3.9))*2.99),pD=min(pF-p0,p1-pF);
float pa=step(.8,vrH(pC+31.7))*smoothstep(-.02,.05,min(pD.x,pD.y)+(vrN(vrM*7.)-.5)*.16);// cemento platachado a mano: grano fino, pasadas de llana, fisuras y un canto oscuro donde se separó del pastelón
float cg=(vrN(vrM*vec2(150.,170.))-.5)*(1.-smoothstep(.002,.008,fw))*.5+(vrN(vrM*48.)-.5)*(1.-smoothstep(.006,.025,fw))*.34,cl=vrN(vec2(dot(vrM,vec2(.8,.6))*3.,dot(vrM,vec2(-.6,.8))*34.)+vrN(vrM*1.7)*6.)-.5;
vec3 ct=texture2D(uTriz,vrM*.31+pC*.37).rgb;float cb=smoothstep(.0,.05,min(pD.x,pD.y)+(vrN(vrM*7.)-.5)*.16)-smoothstep(.05,.13+fw,min(pD.x,pD.y)+(vrN(vrM*7.)-.5)*.16);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.605,.565)*(.72+.42*vrN(vrM*.8+4.)+cg+cl*.13*(1.-smoothstep(.01,.04,fw)))*(1.-.65*clamp(ct.r*.7+smoothstep(.25,.8,ct.g),0.,1.))*(1.-.45*max(cb,0.)),pa);
float su=step(.9,vrH(vrC+51.9)-.14*step(vrN(vrC*.23+7.),.56))*(1.-pa),bo=min(.5-abs(vrF.x),.5-abs(vrF.y)),so=smoothstep(.0,.16,min(vrF.x+.5,vrF.y+.5));
diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.33,.29,.235),vec3(.5,.47,.42),step(.8,vrN(vrM*31.)))*(.5+.25*vrN(vrM*3.1+6.)+.35*vrN(vrM*27.)+.5*(vrN(vrM*90.)-.2))*(.35+.65*so),su*smoothstep(.02,.05,bo+(vrN(vrM*13.)-.5)*.05));vrLiso=max(pa,ll*.6);
float g=vrN(vrM*.16)*.6+vrN(vrM*.7+9.)*.4;diffuseColor.rgb*=mix(1.12,.62,smoothstep(.42,.8,g));
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.86,.58),smoothstep(.62,.85,vrN(vrM*.33+40.))*.35);
float pz=vrN(vrM*.23+140.)*.55+vrN(vrM*.8+33.)*.3+vrN(vrM*2.9+9.)*.15+jn*.05-(vL-.5)*.06,pl=smoothstep(.994,.9992,dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz));
vrAg=smoothstep(VR_AGUA,VR_AGUA+.03,pz)*pl;float hum=smoothstep(VR_AGUA-.12,VR_AGUA,pz)*pl;diffuseColor.rgb*=1.-.35*hum-.2*vrAg;
vrMoja=max(smoothstep(.55,.8,g)*.2,hum*.4);vrInc=(vec2(a,b)-.5)*.075;`;
// pasto: manchones secos y peladuras de tierra
const VR_GL_PAS=`float a=vrN(vrM*.22)*.6+vrN(vrM*1.1+5.)*.4;float l=dot(diffuseColor.rgb,vec3(.33));
diffuseColor.rgb=mix(diffuseColor.rgb,l*vec3(1.34,1.1,.66),smoothstep(.4,.62,a)*.8);diffuseColor.rgb=mix(diffuseColor.rgb,l*vec3(1.12,.94,.74)*.86,smoothstep(.6,.72,a));
diffuseColor.rgb*=.82+.4*vrN(vrM*2.7);vrInc=vec2(vrN(vrM*1.3)-.5,vrN(vrM*1.3+31.)-.5)*.34;`;
const VR_GL_TIE=`float a=vrN(vrM*.13)*.55+vrN(vrM*.9+5.)*.45;diffuseColor.rgb*=mix(.7,1.22,smoothstep(.25,.75,a));
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.8,.98,.6),smoothstep(.58,.74,vrN(vrM*.3+70.))*.7);
vrMoja=smoothstep(.42,.2,a)*.35;vrInc=vec2(vrN(vrM*1.1)-.5,vrN(vrM*1.1+31.)-.5)*.28;`;
// solera: cada bloque con su tono y los cantos comidos. En la cuneta (v bajo .14) se junta barro que tapa la zarpa a tramos, y trepa por la cara con musgo
const VR_GL_SOL=`float a=vrH(vec2(floor(vrM.x),3.)),v=vUv.y,vm=v<.14?v*3.:.42+(v-.14)*.45;vec2 sm=vec2(vrM.x,vm);
vec2 sw=mat2(.8,.6,-.6,.8)*sm+vec2(vrN(sm*1.7+21.),vrN(sm*1.7+47.))*.55; // torcido: con el ruido derecho las mordidas salían todas del mismo ancho, como festón
float oz=.004+.1*(vrN(vec2(vrM.x*.6,3.))*.5+vrN(sw*2.1+3.)*.27+(vrN(sw*7.+8.)*.6+vrN(sw*19.)*.4)*.23*smoothstep(.3,.7,vrN(vec2(vrM.x*.9,9.))));if(v<oz)discard; // la zarpa se pierde en el asfalto con la orilla comida, en curvas de todos los portes: con un ruido fino a lo largo salía un serrucho
float cu=1.-step(.14,v);diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,sm*.5+vec2(.13,.21)).rgb*diffuse,cu); // la foto también
float ob=(1.-smoothstep(oz,oz+.012+.045*vrN(sm*2.3+9.),v))*cu; // tierra y brea pegadas en el encuentro
diffuseColor.rgb*=.74+.4*a;diffuseColor.rgb*=.8+.36*vrN(vrM*.6);
float sa=smoothstep(.62,.7,vrN(vec2(vrM.x*7.,v*9.))*.6+vrN(vec2(vrM.x*23.,v*31.))*.4+.14*(1.-smoothstep(.0,.1,abs(v-.57)))-.08*step(.3,a))*step(.2,v);
diffuseColor.rgb*=1.-sa*(.2+.3*vrN(vec2(vrM.x*46.,v*40.)));
// medido en metros: con la v de la textura el barro de la cuneta salía estirado, como tablas
float su=vrN(vec2(vrM.x*.8,7.))*.6+vrN(sm*3.1)*.4,ba=max(1.-smoothstep(.04,.2+.34*su,v+(vrN(sm*13.)-.5)*.16),cu*smoothstep(.3,.6,vrN(sm*2.3+9.)*.6+vrN(sm*8.)*.4));
vec3 lo=mix(vec3(.2,.178,.145),vec3(.15,.165,.09),smoothstep(.5,.72,vrN(sm*vec2(.7,1.4)+40.)))*(.6+.35*vrN(sm*29.)+.45*vrN(sm*83.));
diffuseColor.rgb=mix(diffuseColor.rgb,lo,ba*smoothstep(.2,.55,su)*.8);// hormigón de la zarpa: arena, piedrecillas y juntas cada metro
float ca=vrN(sm*52.)*.5+vrN(sm*131.)*.5;diffuseColor.rgb*=mix(1.,.62+.62*ca+.35*step(.83,vrN(sm*38.+5.))-.5*(1.-smoothstep(.006,.02,abs(fract(vrM.x+.02*vrN(sm*5.))-.5))),cu);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.05,.044),ob*.35+ob*.4*smoothstep(.4,.7,vrN(sm*1.7+60.)));vrLiso=max(ba*.5,cu);vrInc=cu*(vec2(vrN(sm*19.),vrN(sm*19.+31.))-.5)*.2;vrMoja=ba*.15;`;
// calzada: paños de distinta edad, trizaduras en malla, aceite y charcos anchos
const VR_GL_ASF=`float l0=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vUv*.37+.21).rgb*diffuse,.35);diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(map,vUv,4.).rgb*diffuse,.6);
vec2 vrC=floor(vrM/vec2(9.,5.5));float a=vrH(vrC),n=vrN(vrM*.11)*.6+vrN(vrM*.5+8.)*.4;
diffuseColor.rgb*=.84+.3*a;diffuseColor.rgb*=mix(1.2,.72,smoothstep(.3,.75,n));
// trizaduras de foto (img/tex/suelos/trizaduras.jpg): malla de trozos en los paños malos, grietas largas en los demás; dos giros para que no se repitan
vec3 t1=texture2D(uTriz,vrM*.21).rgb,t2=texture2D(uTriz,vec2(vrM.y,-vrM.x)*.13+.37).rgb;
float gr=clamp(t1.r*smoothstep(.45,.57,vrN(vrM*.17+90.))*1.3+t2.r*smoothstep(.53,.63,vrN(vrM*.09+30.))+smoothstep(.25,.8,t2.g)*smoothstep(.42,.6,vrN(vrM*.12+50.)),0.,1.);diffuseColor.rgb*=1.-.72*gr;
// grietas selladas con brea: cordones oscuros de unos 3 cm, gastados y cortados a tramos, que serpentean por los paños más viejos
float bq=vrN(vrM*.19+63.)*.72+vrN(vrM*.9+12.)*.2+vrN(vrM*4.3)*.08-.5,bw=length(fwidth(vrM)),bd=abs(bq)*bw/max(length(vec2(dFdx(bq),dFdy(bq))),1e-5),br=(1.-smoothstep(.006,.022+bw,bd+(vrN(vrM*11.)-.5)*.026))*smoothstep(.3,.55,vrN(vrM*1.3+77.)*.6+vrN(vrM*17.)*.4)*smoothstep(.4,.47,vrN(vrM*.045+17.)*.7+vrN(vrM*.2+3.)*.3)*(.05/(.05+bw));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02,.02,.022),br*.72);
// donde está partida se junta tierra
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.1,.075),smoothstep(.55,.85,vrN(vrM*.17+90.)*.7+vrN(vrM*1.9)*.3)*.4);
// agua empozada: llena lo hundido y deja afuera las piedras; alrededor, un ruedo mojado y oscuro. En pendiente no se junta
float vL=dot(texture2D(map,vUv).rgb,vec3(.333)),pz=vrN(vrM*.17+140.)*.55+vrN(vrM*.61+33.)*.3+vrN(vrM*2.3+9.)*.15-(vL-.5)*.05+gr*.03,pl=smoothstep(.994,.9992,dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz));
vrAg=smoothstep(VR_AGUA,VR_AGUA+.045,pz)*pl;float hum=smoothstep(VR_AGUA-.14,VR_AGUA,pz+(vrN(vrM*5.)-.5)*.03)*pl;diffuseColor.rgb*=.86-.38*hum-.18*vrAg; // el borde de lo mojado se ve: seco claro y áspero, húmedo oscuro

// lo húmedo tiene los poros llenos: se alisa y brilla parejo. Con el relieve entero, cada piedra daba un destello y de lejos se veía grano blanco y negro
vrLiso=max(max(hum*.8,br*.85),smoothstep(4.,24.,length(vViewPosition))*.55);
vrMoja=br*.3+hum*hum*.3-.5*(1.-hum)-gr*.2*(1.-hum);vrInc=vec2(vrN(vrM*.8)-.5,vrN(vrM*.8+31.)-.5)*.05;`;
// pisos de la plaza (agregado y pastelón pardo): polvo y barro a manchones, regueros, grietas de foto y agua en lo plano. Sin esto, al sol se veían blancos y parejos
const VR_GL_PLA=`float vL=dot(texture2D(map,vUv).rgb,vec3(.333)),g=vrN(vrM*.13+5.)*.55+vrN(vrM*.55+9.)*.3+vrN(vrM*2.1)*.15,l=dot(diffuseColor.rgb,vec3(.33));
diffuseColor.rgb*=mix(.96,.5,smoothstep(.36,.68,g));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.25,.18)*(.5+l),smoothstep(.55,.75,vrN(vrM*.21+70.)*.7+vrN(vrM*1.7+3.)*.3)*.6);
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.66,.78,.5),smoothstep(.58,.76,vrN(vrM*.29+40.)*.75+vrN(vrM*4.)*.25)*.6);
vec3 t1=texture2D(uTriz,vrM*.17).rgb,t2=texture2D(uTriz,vec2(vrM.y,-vrM.x)*.11+.37).rgb;float gr=clamp(t1.r*smoothstep(.5,.62,vrN(vrM*.15+90.))+smoothstep(.25,.8,t2.g)*smoothstep(.4,.6,vrN(vrM*.1+50.)),0.,1.);diffuseColor.rgb*=1.-.6*gr;
float pz=vrN(vrM*.19+140.)*.55+vrN(vrM*.7+33.)*.3+vrN(vrM*2.6+9.)*.15+gr*.03-(vL-.5)*.05,pl=smoothstep(.994,.9992,dot(normalize(vNormal),(viewMatrix*vec4(0.,1.,0.,0.)).xyz));
vrAg=smoothstep(VR_AGUA,VR_AGUA+.03,pz)*pl;float hum=smoothstep(VR_AGUA-.13,VR_AGUA,pz)*pl;diffuseColor.rgb*=1.-.38*hum-.2*vrAg;vrMoja=hum*.4-.12*(1.-hum);`;
const vrPlaza=()=>{for(const [k,a] of [["PZ_AGR",0.03],["PZ_PAR",0.03],["PZ_HOR",0.08],["PZ_BAL",0.05]])vrSombrea(MATB[k],{VR_M:PZ_ESC[k].toFixed(2),VR_AGUA:(CONFIG.mundo.reflejo.charcos+a).toFixed(3)},VR_GL_PLA);}; // la llama pzMateriales
function vrMateriales(){
  if(SIN_DIBUJO||MATB.VR_BAL)return;const R=aRand(8831),r=(a,b)=>a+(b-a)*R();avMateriales();
  const grano=(x,S,n,a,b,o)=>{for(let i=0;i<n;i++){x.fillStyle=pzGris(R()<0.5?a:b,r(o*0.3,o));x.fillRect(R()*S,R()*S,r(1,2.8),r(1,2.8));}};
  // pastelones de hormigón de 50 cm, escobillados en un sentido distinto cada uno, con los cantos redondos y saltados (2 m por lado)
  MATB.VR_BAL=vrSombrea(pzTex(1024,(x,S)=>{x.fillStyle=pzGris(62);x.fillRect(0,0,S,S);const n=4,t=S/n;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){x.save();x.beginPath();x.roundRect(i*t+5,j*t+5,t-10,t-10,9);x.clip();const v=r(182,204)|0;x.fillStyle=pzGris(v);x.fillRect(i*t,j*t,t,t);
        const k=(i+j)%2;for(let q=0;q<64;q++){x.fillStyle=pzGris(R()<0.55?118:236,r(0.08,0.24));const u=q*t/64;k?x.fillRect(i*t,j*t+u,t,r(1,2.6)):x.fillRect(i*t+u,j*t,r(1,2.6),t);}
        x.strokeStyle=pzGris(112,0.5);x.lineWidth=7;x.strokeRect(i*t+4,j*t+4,t-8,t-8);x.restore();
        for(let q=0;q<3;q++)if(R()<0.4){const a=i*t+(R()<0.5?6:t-6),b=j*t+r(8,t-8);x.fillStyle=pzGris(78);x.beginPath();for(let e=0;e<7;e++)x.lineTo(a+Math.cos(e*0.9)*r(3,13),b+Math.sin(e*0.9)*r(4,17));x.fill();}}
    grano(x,S,15000,50,240,0.22);for(let i=0;i<190;i++){x.fillStyle=pzGris(70,r(0.3,0.8));x.beginPath();x.arc(R()*S,R()*S,r(1,3.2),0,6.3);x.fill();}
  },{strength:4.4,ns:1.15,roMin:0.38,roMax:0.92,puddles:0.26,env:1.15}),{VR_M:"2.",VR_P:"vec2(.5)",VR_AGUA:CONFIG.mundo.reflejo.vereda.toFixed(3)},VR_GL_BAL);PZ_ESC.VR_BAL=2;
  // pasto corto y ralo: briznas en manojos (1,8 m por lado)
  MATB.VR_PAS=vrSombrea(pzTex(512,(x,S)=>{x.fillStyle=pzGris(96);x.fillRect(0,0,S,S);grano(x,S,5000,50,150,0.4);x.lineCap="round";
    for(let i=0;i<900;i++){const a=R()*S,b=R()*S,g=R()*6.3;for(let k=0;k<7;k++){const h=g+r(-0.9,0.9),L=r(8,24);x.strokeStyle=pzGris(r(110,236)|0,0.85);x.lineWidth=r(1.2,2.8);x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+Math.cos(h)*L*0.6,b+Math.sin(h)*L*0.6,a+Math.cos(h+0.4)*L,b+Math.sin(h+0.4)*L);x.stroke();}}
  },{strength:3.6,ns:1.1,roMin:0.6,roMax:0.97,env:0.6}),{VR_M:"1.8"},VR_GL_PAS);PZ_ESC.VR_PAS=1.8;
  // tierra apisonada con piedras (2,4 m por lado)
  MATB.VR_TIE=vrSombrea(pzTex(512,(x,S)=>{x.fillStyle=pzGris(150);x.fillRect(0,0,S,S);
    for(let i=0;i<120;i++){const a=R()*S,b=R()*S,q=r(16,60),g=x.createRadialGradient(a,b,1,a,b,q);g.addColorStop(0,pzGris(R()<0.5?80:215,0.22));g.addColorStop(1,pzGris(150,0));x.fillStyle=g;x.fillRect(a-q,b-q,q*2,q*2);}grano(x,S,9000,70,220,0.4);
    for(let i=0;i<420;i++){const a=R()*S,b=R()*S,q=r(1.6,6.5);x.fillStyle=pzGris(70,0.55);x.beginPath();x.ellipse(a+1.5,b+2,q,q*0.75,0,0,6.3);x.fill();x.fillStyle=pzGris(r(170,235)|0);x.beginPath();x.ellipse(a,b,q,q*0.72,R()*3,0,6.3);x.fill();}
  },{strength:3.2,ns:1.05,roMin:0.5,roMax:0.97,puddles:0.2,env:0.7}),{VR_M:"2.4"},VR_GL_TIE);PZ_ESC.VR_TIE=2.4;
  // solera: dos bloques de 1 m por textura; v va de la zarpa a la vereda
  MATB.VR_SOL=vrSombrea(pzTex(512,(x,S)=>{x.fillStyle=pzGris(194);x.fillRect(0,0,S,S);grano(x,S,9000,60,240,0.24);
    for(let i=0;i<36;i++){x.fillStyle=pzGris(74,r(0.3,0.75));x.beginPath();const a=R()*S,b=R()*S;for(let e=0;e<7;e++)x.lineTo(a+Math.cos(e*0.9)*r(2,12),b+Math.sin(e*0.9)*r(2,16));x.fill();}
    for(const u of [0,S/2,S]){x.fillStyle=pzGris(40);x.fillRect(u-3,0,6,S);x.fillStyle=pzGris(120,0.5);x.fillRect(u-9,0,18,S);}
  },{strength:3.4,ns:1,roMin:0.45,roMax:0.92,env:1}),{VR_M:"2."},VR_GL_SOL);PZ_ESC.VR_SOL=2;
  // la calzada es el suelo del nivel: mismo material, con su desgaste encima
  // los parches de asfalto llevan el mismo desgaste en el mismo punto: así también se mojan. VR_OFF corre su cuenta a la del suelo
  vrSombrea(MATB.PZ_ASF,{VR_M:PZ_ESC.PZ_ASF.toFixed(5),VR_AGUA:CONFIG.mundo.reflejo.charcos.toFixed(3),VR_OFF:`vec2(${((WW+400)/2-WCX).toFixed(3)},${((WD+400)/2+WCZ).toFixed(3)})`},VR_GL_ASF);
  const m=floor.material;vrSombrea(m,{VR_M:"7.",VR_AGUA:CONFIG.mundo.reflejo.charcos.toFixed(3)},VR_GL_ASF);m.needsUpdate=true;
  if(typeof suelosFotos==="function")suelosFotos(); // js/mundo/suelos-fotos.js
}
/* ---------------- piezas ---------------- */
// polígono [[x,z,v],...] recortado a v entre lo y hi; v se interpola en el borde, igual en las dos celdas vecinas
function vrCorta(P,lo,hi){for(const [s,c] of [[1,lo],[-1,-hi]]){const o=[];for(let i=0,n=P.length;i<n;i++){const a=P[i],b=P[(i+1)%n],u=a[2]*s-c,v=b[2]*s-c;if(u>=0)o.push(a);if((u>=0)!==(v>=0)){const t=u/(u-v);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);}}P=o;if(P.length<3)return [];}return P;}
const vrPiso=(k,P,y)=>pzPiso(k[0],P,y,k[1]);
// el borde donde v=c dentro de la celda: [p,q] con la calle (v menor) a la derecha, o nada
function vrBorde(N,c){let s=null,e=null;for(let i=0;i<4;i++){const a=N[i],b=N[(i+1)%4];if((a[2]>c)===(b[2]>c))continue;const t=(a[2]-c)/(a[2]-b[2]),p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];if(a[2]>c)s=p;else e=p;}
  return s&&e&&Math.hypot(e[0]-s[0],e[1]-s[1])>0.02?[s,e]:null;}
// hacia adentro de la vereda en un punto, según el campo D(x,z)
function vrAdentro(D,p){const h=0.8,x=D(p[0]+h,p[1])-D(p[0]-h,p[1]),z=D(p[0],p[1]+h)-D(p[0],p[1]-h),l=Math.hypot(x,z);return l>1e-5?[x/l,z/l]:null;}
// perfil corrido entre p y q: [[cuánto adentro, alto, v],...] desde la calle hacia la vereda
function vrPerfil(p,q,a,b,F,mat,col){const L=Math.hypot(q[0]-p[0],q[1]-p[1]),tx=(q[0]-p[0])/L,tz=(q[1]-p[1])/L,u0=(p[0]*tx+p[1]*tz)/2,u1=u0+L/2,e=(c,n,f)=>[c[0]+n[0]*f[0],f[1],c[1]+n[1]*f[0]];
  for(let i=0;i+1<F.length;i++){const f=F[i],g=F[i+1];pzQ(mat,e(p,a,f),e(q,b,f),e(q,b,g),e(p,a,g),col,[[u0,f[2]],[u1,f[2]],[u1,g[2]],[u0,g[2]]]);}}
const VR_Y=0.15,VR_ZARPA=[[-0.42,0.005,0],[-0.35,0.013,0.03],[0,0.007,0.14]],VR_SOLERA=[[0,0,0.1],[0.016,0.112,0.5],[0.05,VR_Y+0.022,0.62],[0.17,VR_Y+0.022,0.97]],VR_SOLERILLA=[[-0.035,VR_Y-0.02,0.3],[-0.03,VR_Y+0.028,0.6],[0.035,VR_Y+0.028,0.9],[0.04,VR_Y-0.004,1]];
function vrSolera(p,q,D,zarpa){const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[(q[1]-p[1])/L,-(q[0]-p[0])/L],a=vrAdentro(D,p)||n,b=vrAdentro(D,q)||n;
  if(zarpa)vrPerfil(p,q,a,b,VR_ZARPA,"VR_SOL",VR.COL.zarpa);vrPerfil(p,q,a,b,VR_SOLERA,"VR_SOL",VR.COL.solera);VR.n=(VR.n||0)+1;VR.soleras.push([p,q,a]);} // soleras: las usa hojarasca.js
/* ---------------- barrios: la grilla de maipu-lejos.js ---------------- */
// islas de tierra entre calzadas (bandejones y triángulos): terreno suelto y angosto, sin tocar el sector de la plaza
function vrBandejones(G){const {nx,nz,W,d,T}=G,B=new Uint8Array(nx*nz),V=new Uint8Array(nx*nz),Q=[];
  const casa=new Set();for(const [X,Z] of MAIPU_LEJOS.casas)casa.add(Math.floor((Z/10-G.Z0)/LJ.C)*nx+Math.floor((X/10-G.X0)/LJ.C));
  for(let k=0;k<V.length;k++){if(V[k]||!T[k]||!vrTierra(G,k))continue;Q.length=0;Q.push(k);V[k]=1;let borde=false,m=0;
    for(let h=0;h<Q.length;h++){const c=Q[h],i=c%nx,j=(c-i)/nx;m=Math.max(m,d[j*W+i]);if(casa.has(c)||!i||!j||i===nx-1||j===nz-1){borde=true;if(!i||!j||i===nx-1||j===nz-1)continue;}
      for(const n of [c-1,c+1,c-nx,c+nx]){if(!T[n]){if(vrTierra(G,n))borde=true;continue;}if(!V[n]&&vrTierra(G,n)){V[n]=1;Q.push(n);}}}
    if(!borde&&m<VR.C.bandejon)for(const c of Q)B[c]=m>1.2?2:1;}
  return B;}
const vrTierra=(G,c)=>{const i=c%G.nx,k=(c-i)/G.nx*G.W+i,d=G.d;return d[k]>0||d[k+1]>0||d[k+G.W]>0||d[k+G.W+1]>0;};
function vrBarrios(){const G=LJ.G,{X0,Z0,nx,nz,W,d,T}=G,C=LJ.C,Y=LJ.Y,A=VR.C.ancho,F=VR.C.franja,B=vrBandejones(G);G.B=B;
  // calles con franja de pasto junto a la solera: las de barrio; los pasajes y las avenidas van con pastelón hasta la orilla
  const P=new Uint8Array(nx*nz);for(const [w,cl,Q] of MAIPU_LEJOS.calles){if(cl!==1&&cl!==2)continue;const r=w/20+F+C;for(let i=0;i+3<Q.length;i+=2){const ax=Q[i]/10,az=Q[i+1]/10,bx=Q[i+2]/10,bz=Q[i+3]/10;
    for(let j=Math.max(0,Math.floor((Math.min(az,bz)-r-Z0)/C));j<=Math.min(nz-1,Math.floor((Math.max(az,bz)+r-Z0)/C));j++)for(let k=Math.max(0,Math.floor((Math.min(ax,bx)-r-X0)/C));k<=Math.min(nx-1,Math.floor((Math.max(ax,bx)+r-X0)/C));k++)if(segDist(X0+k*C+1,Z0+j*C+1,ax,az,bx,bz)<r)P[j*nx+k]=1;}}
  const borde=(i,j)=>{const t=T[j*nx+i];if(!t)return false;if(t!==1&&t!==8)return !lleno(i,j);const k=j*W+i;return B[j*nx+i]>0||Math.min(d[k],d[k+1],d[k+W],d[k+W+1])<A;},lleno=(i,j)=>{const k=j*W+i;return d[k]>0&&d[k+1]>0&&d[k+W]>0&&d[k+W+1]>0;};
  ljRects(nx,nz,(i,j)=>{const t=T[j*nx+i];return t&&!borde(i,j)?(t===1?8:t):0;},(a,b,c,e,k)=>vrPiso(VR_SUELO[k],[[X0+a*C,Z0+e*C],[X0+b*C,Z0+e*C],[X0+b*C,Z0+c*C],[X0+a*C,Z0+c*C]],Y));
  const BAL=VR_SUELO[1],PAS=VR_SUELO[2],TIE=VR_SUELO[8];
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){if(!borde(i,j))continue;const x=X0+i*C,z=Z0+j*C,k=j*W+i,q=j*nx+i,N=[[x,z+C,d[k+W]],[x+C,z+C,d[k+W+1]],[x+C,z,d[k+1]],[x,z,d[k]]];if(N.every(n=>n[2]<=0))continue;
    const pinta=(m,lo,hi,y)=>{const P=vrCorta(N,lo,hi);if(P.length)vrPiso(m,P,y);},raya=c=>{const b=vrBorde(N,c);if(b){const L=Math.hypot(b[1][0]-b[0][0],b[1][1]-b[0][1]),n=[(b[1][1]-b[0][1])/L,-(b[1][0]-b[0][0])/L];vrPerfil(b[0],b[1],vrAdentro(ljD,b[0])||n,vrAdentro(ljD,b[1])||n,VR_SOLERILLA,"VR_SOL",VR.COL.solera);}};
    if(B[q]===1)pinta(BAL,0,99,Y);
    else if(B[q]){pinta(BAL,0,0.45,Y);pinta(PAS,0.45,99,Y-0.006);raya(0.45);}
    else if(P[q]){pinta(PAS,0.1,F,Y-0.012);pinta(BAL,F,A,Y);raya(F);pinta(T[q]===1||T[q]===8?TIE:VR_SUELO[T[q]],A,99,Y);}
    else{pinta(BAL,0,A,Y);pinta(T[q]===1||T[q]===8?TIE:VR_SUELO[T[q]],A,99,Y);}
    const b=vrBorde(N,0);if(b)vrSolera(b[0],b[1],ljD,true);}
}
/* ---------------- el sector de la plaza: las losas rectangulares de maipu-real.js ---------------- */
// vienen en franjas de 1 m; el borde se suaviza con el promedio de las celdas vecinas, así las diagonales no quedan en escalera
const vrPozo=([x,z],h=CONFIG.estanque.hoyo)=>x>h.x0-1&&x<h.x1+1&&z>h.z0-1&&z<h.z1+1; // su borde ya trae coronación
function vrSector(){const [X0,X1,Z0,Z1]=[-300,260,-250,290],nx=X1-X0,nz=Z1-Z0,W=nx+1,M=new Uint8Array(nx*nz),S=new Int8Array(nx*nz).fill(-1),E=(i,j)=>{if(i<0||j<0||i>=nx||j>=nz)return 0;const k=j*nx+i;return S[k]<0?S[k]=losaEn(X0+i+0.5,Z0+j+0.5)>0.1?1:0:S[k];};
  for(const [x0,x1,z0,z1,t] of VR.losas){for(let j=Math.max(0,Math.round(z0)-Z0);j<Math.min(nz,Math.round(z1)-Z0);j++)for(let i=Math.max(0,Math.round(x0)-X0);i<Math.min(nx,Math.round(x1)-X0);i++)if(!M[j*nx+i])M[j*nx+i]=t;}
  const v=(i,j)=>(E(i-1,j-1)+E(i,j-1)+E(i-1,j)+E(i,j))/4-0.5,D=(x,z)=>{const u=x-X0,w=z-Z0,i=Math.floor(u),j=Math.floor(w),a=u-i,b=w-j;return (v(i,j)*(1-a)+v(i+1,j)*a)*(1-b)+(v(i,j+1)*(1-a)+v(i+1,j+1)*a)*b;};
  const K=[null,VR_SUELO[1],["PZ_PAR",VR.COL.plaza]],corta=new Uint8Array(nx*nz);
  // en los escalones de una diagonal el borde pasa también por la celda de afuera: si no se dibuja, la solera queda con hoyos
  const vec=(i,j)=>{if(E(i,j)||!i||!j||i===nx-1||j===nz-1)return 0;const k=j*nx+i;return M[k-1]||M[k+1]||M[k-nx]||M[k+nx]||0;};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const t=M[j*nx+i]||vec(i,j);if(!t)continue;const x=X0+i,z=Z0+j,N=[[x,z+1,v(i,j+1)],[x+1,z+1,v(i+1,j+1)],[x+1,z,v(i+1,j)],[x,z,v(i,j)]];if(N.every(n=>n[2]>0))continue;corta[j*nx+i]=1;
    const P=vrCorta(N,0,9);if(P.length)vrPiso(K[t],P,VR_Y);const b=vrBorde(N,0);if(b)vrSolera(b[0],b[1],D,!enHoyo(CONFIG.cityPoint.hoyo,b[0][0],b[0][1])&&!vrPozo(b[0]));}
  ljRects(nx,nz,(i,j)=>corta[j*nx+i]?0:M[j*nx+i],(a,b,c,e,t)=>vrPiso(K[t],[[X0+a,Z0+e],[X0+b,Z0+e],[X0+b,Z0+c],[X0+a,Z0+c]],VR_Y));
}
/* ---------------- desgaste ---------------- */
// parche de asfalto: esquinas comidas y orilla despareja, con la brea del sello alrededor. col más oscuro que la calle: es asfalto más nuevo
function vrParche(Q,col,R0){for(let i=0;i<40;i++)R0(); // las tiradas de siempre, para que lo demás de la calle no cambie de lugar
  const R=aRand(Math.round(Math.abs(Q[0][0]*37+Q[0][1]*91))+7),P=[],B=[],m=[(Q[0][0]+Q[2][0])/2,(Q[0][1]+Q[2][1])/2];let d=0;
  for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4],n=9;for(let j=0;j<n;j++){const t=(j+0.25+R()*0.5)/n,es=Math.min(t,1-t);d=d*0.55+(R()-0.5)*0.09; // la orilla deriva de a poco y cada tanto le falta un mordisco
      const k=1-Math.max(0,0.09-es)*1.1-(R()<0.12?0.05+R()*0.07:0)+d,x=m[0]+(a[0]+(b[0]-a[0])*t-m[0])*k,z=m[1]+(a[1]+(b[1]-a[1])*t-m[1])*k,l=Math.hypot(x-m[0],z-m[1]),e=0.015+R()*R()*0.13;P.push([x,z]);B.push([x+(x-m[0])/l*e,z+(z-m[1])/l*e]);}}
  pzPiso("PZ_ASF",B,0.006,0x2b2b2b);pzPiso("PZ_ASF",P,0.011,dimc(col,0.8+R()*0.12));}
function vrDesgaste(){const R=aRand(8832),r=(a,b)=>a+(b-a)*R(),calle=(x,z)=>losaEn(x,z)<0.05&&!avFuera(x,z)&&!enHoyo(CONFIG.cityPoint.hoyo,x,z)&&!enHoyo(PZM.hoyo,x,z),vereda=(x,z)=>{const y=losaEn(x,z);return y>0.1&&y<0.2&&!avFuera(x,z)&&!ljOcupa(x,z,0.4)?y:0;};
  const cada=(n,f)=>{let t=R()*n;return (L,g)=>{for(;t<L;t+=n*r(0.5,1.5))g(t);t-=L;};};
  for(const [w,cl,P] of MAIPU_LEJOS.calles){const m=w/20,tapa=cada(70),sum=cada(48),par=cada(26),gri=cada(13),pas=cada(22),mal=cada(VR.C.maleza),sucio=cada(11);
    for(let i=0;i+3<P.length;i+=2){const ax=P[i]/10,az=P[i+1]/10,L=Math.hypot(P[i+2]/10-ax,P[i+3]/10-az);if(L<0.5)continue;const u=(P[i+2]/10-ax)/L,v=(P[i+3]/10-az)/L,yaw=Math.atan2(-v,u),en=(t,o)=>[ax+u*t-v*o,az+v*t+u*o],lado=()=>R()<0.5?1:-1;
      tapa(L,t=>{const [x,z]=en(t,r(-0.4,0.4)*m);if(calle(x,z))avTapa(x,z,0.33);});
      sum(L,t=>{const [x,z]=en(t,lado()*(m-0.42));if(calle(x,z)&&losaEn(...en(t,0))<0.05)avSumidero(x,z,yaw);});
      par(L,t=>{const o=r(-0.7,0.7)*m,a=r(0.7,2.4),b=r(0.5,1.3),[x,z]=en(t,o);if(!calle(x,z))return;const Q=[];for(const [p,q] of [[-a,-b],[a,-b],[a,b],[-a,b]])Q.push(en(t+p+r(-0.15,0.15),o+q+r(-0.12,0.12)));if(Q.every(p=>calle(p[0],p[1])))vrParche(Q,R()<0.6?AVC.ASF2:AVC.ASF,R);});
      gri(L,t=>{const [x,z]=en(t,r(-0.8,0.8)*m);if(calle(x,z)&&R()<0.4)pzMancha(1,x,0,z,r(1.6,4.6),r(1.6,4.6),R()*6.3,R()<0.7?0x0c0c0d:0x141414);});
      // pastelón levantado por las raíces: un canto al aire, sin estorbar el paso
      pas(L,t=>{const [x,z]=en(t,lado()*(m+r(1.5,3))),y=vereda(x,z);if(y){const e=r(0.03,0.08)*lado();pzCaja("PZ_HOR",x,y-0.03,z,0.5,0.05,0.5,yaw,dimc(0x8a867c,r(0.75,1.05)),{sinBase:true,rol:e,cab:r(-0.05,0.05)});pzMancha(1,x,y+0.004,z,1.3,1.3,R()*6,0x2c2822);}});
      mal(L,t=>{const l=lado(),[x,z]=en(t,l*(m+(R()<0.45?0.24:r(0.4,1.2)))),y=vereda(x,z);if(y)pzMata(x,y,z,r(0.28,0.7),r(0.14,0.42),R()<0.5?0xa8a878:0x93a074);});
      sucio(L,t=>{const o=lado()*(m+r(-0.5,2.8)),[x,z]=en(t,o),y=vereda(x,z),k=R();if(!y&&!calle(x,z))return;pzMancha(k<0.4?3:k<0.75?1:0,x,y,z,r(1,2.8),r(0.9,2.2),R()*6.3,k<0.4?0x5c4a2c:0x26231f);});}}
  // maleza alta en los bandejones
  const G=LJ.G;for(let j=0;j<G.nz;j++)for(let i=0;i<G.nx;i++)if(G.B[j*G.nx+i]===2&&R()<VR.C.matas){const x=G.X0+(i+R())*LJ.C,z=G.Z0+(j+R())*LJ.C;if(ljD(x,z)>0.7&&!ljOcupa(x,z,0.3))pzMata(x,LJ.Y,z,r(0.5,1.2),r(0.25,0.75),R()<0.5?0xb0ac7c:0x8c9c6c);}
}
// huellas de neumático: dos franjas oscuras y gastadas por pista, a tramos, y una que otra frenada. Azar propio
function vrHuellas(){const R=aRand(5521),r=(a,b)=>a+(b-a)*R(),ok=(x,z)=>losaEn(x,z)<0.05&&!avFuera(x,z)&&!enHoyo(CONFIG.cityPoint.hoyo,x,z)&&!enHoyo(PZM.hoyo,x,z);
  for(const [w,cl,P] of MAIPU_LEJOS.calles){const m=w/20;if(m<2.2)continue;for(let i=0;i+3<P.length;i+=2){const ax=P[i]/10,az=P[i+1]/10,L=Math.hypot(P[i+2]/10-ax,P[i+3]/10-az);if(L<6)continue;const u=(P[i+2]/10-ax)/L,v=(P[i+3]/10-az)/L,yaw=Math.atan2(-v,u),en=(t,o)=>[ax+u*t-v*o,az+v*t+u*o];
      for(let t=r(2,9);t<L-3;t+=r(5,15)){const l=Math.min(r(5,13),(L-t)*0.95),pista=(R()<0.5?-1:1)*m*r(0.4,0.55),fr=R()<0.16,g=(R()-0.5)*0.05,c=fr?0x030303:0x070707;
        for(const s of [-0.74,0.74]){const M=[0.1,0.5,0.9].map(k=>en(t+l*k,pista+s));if(!M.every(p=>ok(p[0],p[1])))continue;const n=fr?2:1;for(let k=0;k<n;k++)pzMancha(1,M[1][0],0.004,M[1][1],l*(fr?0.6:1),fr?0.22:r(0.26,0.36),yaw+g,c);}}}}}
// cada sumidero se arrima a la solera más cercana y toma su dirección; sin solera a mano queda donde estaba
function vrSumideros(){for(const [x,z,yaw] of AV_SUMI){let m=2.6,g=null;for(const s of VR.soleras){const [p,q]=s;if(Math.abs(p[0]-x)>5||Math.abs(p[1]-z)>5)continue;
    const u=q[0]-p[0],v=q[1]-p[1],t=clamp(((x-p[0])*u+(z-p[1])*v)/(u*u+v*v),0,1),a=p[0]+u*t,b=p[1]+v*t,d=Math.hypot(a-x,b-z);if(d<m){m=d;g=[a,b,s[2]];}}
  if(!g){avSumideroPone(x,z,yaw,0);continue;}
  // la dirección sale de los tramos vecinos en conjunto: cada uno por su cuenta viene quebrado por la cuadrícula
  let c=0,e=0;for(const [p,q,n] of VR.soleras){const k=1-Math.hypot((p[0]+q[0])/2-g[0],(p[1]+q[1])/2-g[1])/3.5;if(k<=0||n[0]*g[2][0]+n[1]*g[2][1]<0.6)continue;let u=q[0]-p[0],v=q[1]-p[1];if(v*g[2][0]-u*g[2][1]<0){u=-u;v=-v;}c+=u*k;e+=v*k;}
  const l=Math.hypot(c,e)||1,nx=e/l,nz=-c/l;avSumideroPone(g[0]-nx*0.33,g[1]-nz*0.33,Math.atan2(-nx,-nz),0.012);}AV_SUMI.length=0;}
function veredasAcabado(){if(SIN_DIBUJO)return;vrBarrios();vrSector();vrDesgaste();vrHuellas();vrSumideros();VR.losas.length=0;}

/* Metrorunners · js/juego/jefes-piel.js — acabado de cerca de los jefes: son tan grandes que su textura sola se ve borrosa al lado del jugador.
   Sobre el material de matPiel agrega grano fino (surcos de piel, arrugas de plástico y tela, picaduras de hueso y fierro) según de qué está hecho cada punto,
   partes húmedas, plástico que deja pasar la luz, heridas que aparecen a medida que pierde vida y el pecho que respira. Todo en el lugar de reposo del modelo: no resbala al moverse.
   Solo se ve: no toca reglas ni daño. La imagen sale de tools/texturas/jefes.py. Solo navegador. Script clásico. */
"use strict";
const JPI={tex:null,
  // grano: repeticiones por unidad del modelo · hondo: relieve del grano, en unidades del modelo · mojado: cuánto baja la aspereza en las zonas húmedas · luz: cuánta luz cruza el plástico · carne: cuánta cruza la piel
  // comun: true en las Pesadillas chicas, que se dibujan en lote: las heridas de bala las pone pesHeridas, una por criatura, y no esta (pesadillas-vista.js)
  // doble: se dibuja también el revés (telas que cuelgan) · sangre: color de las heridas · rubor: hacia qué color tira donde se junta la sangre · pecho: [x, y, z, radio, cuánto se hincha]
  base:{grano:5,hondo:0.0022,mojado:0.35,luz:0,carne:1,doble:true,herida:1,rubor:"0.12,-0.2,-0.16",sangre:0x3a0508,pecho:[0,1.3,0,0.3,0.012]}};
function jefeDetalle(){
  if(JPI.tex)return JPI.tex;
  const t=JPI.tex=new THREE.Texture();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.flipY=false;
  const c=mkCanvas(4,4),x=c.getContext("2d");x.fillStyle="#808080";x.fillRect(0,0,4,4);t.image=c;t.needsUpdate=true; // gris: sin grano hasta que llegue (o abriendo el juego sin servidor)
  if(_isHttp){const im=new Image();im.onload=()=>{t.dispose();t.image=im;t.needsUpdate=true;};im.src="img/tex/jefes/detalle.webp";}
  return t;
}
const JPI_GLSL=TRAMA_TEX+`uniform float jTr;uniform sampler2D jTex;uniform vec4 jA,jB;uniform vec3 jSangre;uniform vec4 jGol[${GOLPE_NJ}];varying vec3 vJP,vJN;
${GOLPE_GLSL}vec3 jTri(vec3 p,vec3 w){return texture2D(jTex,p.zy).rgb*w.x+texture2D(jTex,p.xz).rgb*w.y+texture2D(jTex,p.xy).rgb*w.z;}
`;
// le suma el acabado al material m (el de matPiel). o: lo que cambia de JPI.base. Devuelve lo que se mueve cada cuadro
function jefePiel(m,o){
  if(m.userData.jefe)return m.userData.jefe;
  const O={...JPI.base,...o},P=O.pecho,U={jTex:{value:jefeDetalle()},jA:{value:new THREE.Vector4(O.grano,O.hondo,O.mojado,O.luz)},jB:{value:new THREE.Vector4(0,0,1,0)}, // jB: herida, hinchado, brillo propio, escala del mundo
    jSangre:{value:new THREE.Color(O.sangre)},jGol:{value:Array.from({length:GOLPE_NJ},()=>new THREE.Vector4(0,0,0,0))},jPecho:{value:new THREE.Vector4(P[0],P[1],P[2],P[3])},trT:TRAMA.tex,jTr:{get value(){return TRAMA.tex.value?1:0;}}},antes=m.onBeforeCompile,clave=m.customProgramCacheKey.call(m);tramaPide().catch(e=>console.warn("trama: "+e.message));if(O.doble)m.side=THREE.DoubleSide; // telas: se les ve también el revés
  m.onBeforeCompile=sh=>{antes.call(m,sh);Object.assign(sh.uniforms,U);
    sh.vertexShader="uniform vec4 jB,jPecho;varying vec3 vJP,vJN;\n"+sh.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 vJP=position;vJN=normal;{vec3 q=(position-jPecho.xyz)/jPecho.w;transformed+=q*2.3*jB.y*exp(-dot(q,q));}`) // se abre desde el centro del pecho: por la normal, al botar el aire las piezas delgadas (puertas, tiradores, pelo) se encogían;
    sh.fragmentShader=(O.comun?JPI_GLSL.replace(GOLPE_GLSL,""):JPI_GLSL)+sh.fragmentShader
      .replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
 vec3 jW=pow(abs(normalize(vJN)),vec3(4.));jW/=jW.x+jW.y+jW.z;
 vec3 jF=jTri(vJP*jA.x,jW),jG=jTri(vJP*jA.x*.23+.37,jW);
 float jMet=smoothstep(.36,.5,metalnessFactor),jDur=smoothstep(.165,.195,metalnessFactor)*(1.-smoothstep(.28,.34,metalnessFactor)),jPla=smoothstep(.05,.09,metalnessFactor)*(1.-smoothstep(.15,.175,metalnessFactor)),jTel=smoothstep(.72,.86,roughnessFactor)*(1.-jMet)*(1.-jDur); // marcas de metal del modelo: 0,12 plástico · 0,225 duro y liso (goma, loza, vidrio, hueso, pintura): sin grano de piel
 float jCe=1.-smoothstep(.006,.03,max(length(dFdx(vJP)),length(dFdy(vJP)))*jA.x); // de lejos el grano se apaga: si no, titila
 jF=mix(vec3(.5),jF,.35+.65*jCe);
 float jPie=(1.-jMet)*(1.-jDur)*(1.-jPla)*(1.-jTel)*smoothstep(.004,.05,dot(diffuseColor.rgb,vec3(.33))); // el pelo negro queda liso
 vec3 jQ=vec3(jPie,1.5*jPla+.35*jTel,.5*jTel+.4*jMet+.1*jDur);float jC0=dot(jTri(vJP*jA.x,jW),jQ); // el relieve se mide un píxel al lado, como el bumpMap de three: con dFdx salía a cuadritos
 vec2 jD=vec2(dot(jTri((vJP+dFdx(vJP))*jA.x,jW),jQ),dot(jTri((vJP+dFdy(vJP))*jA.x,jW),jQ))-jC0;
 metalnessFactor*=(1.-jPla)*(1.-jDur); // eran solo marcas
 diffuseColor.rgb*=mix(1.,.72+.5*jF.r,jPie*.6)*mix(1.,.72+.5*jF.b,(jMet+jTel)*.7)*mix(1.,.86+.3*jG.g,jPla)*mix(1.,.88+.24*jG.b,jDur);
 if(jTr*jTel>.01){float a=trama(vJP/${CONFIG.ojos.tela.hilo.toFixed(3)},jW,0.).w+.6*trama(vJP/${(CONFIG.ojos.tela.hilo*4.3).toFixed(3)}+.37,jW,0.).w;diffuseColor.rgb*=max(.4,1.+a*.9*jTel);roughnessFactor=min(1.,roughnessFactor-a*.2*jTel);} // hilo de la tela
 diffuseColor.rgb*=1.+(jG.b-.5)*jPie*vec3(${O.rubor}); // sangre que se junta bajo la piel
 cvCarne=jPie*${(CONFIG.ojos.piel.pesadilla*O.carne).toFixed(3)};cvGrasa=jPie*${CONFIG.ojos.piel.grasa.toFixed(3)}*jG.r;cvFibra=jTel*${CONFIG.ojos.tela.pesadilla.toFixed(3)};
 float jHu=smoothstep(.45,.7,jG.r+.25*(jG.b-.5))*(jPie+.5*jMet);
 roughnessFactor=clamp(roughnessFactor*(1.12-.3*jF.r*jPie)-jA.z*jHu+jDur*.3*(jG.b-.5),.12+.08*(1.-jDur),1.);
 float jHe=0.;vec4 jGo=vec4(0.);
 if(jB.x>0.){float q=jG.g*.55+jG.b*.45+.18*(jF.r-.5),u=mix(.95,.5,jB.x);jHe=smoothstep(u,u+.07,q)*(jPie+.7*jTel+.5*jPla+.45*jDur);float b=smoothstep(u-.09,u,q)*(jPie+.5*jPla);
  diffuseColor.rgb=mix(diffuseColor.rgb*mix(vec3(1.),vec3(.62,.42,.42),b),jSangre*(.7+.9*jF.r),jHe);roughnessFactor=mix(roughnessFactor,.26,jHe);}
 ${O.comun?"":`for(int i=0;i<${GOLPE_NJ};i++)jGo=golJunta(jGo,golUna(vJP,jGol[i]));
 {jGo*=vec4(1.-.7*jMet,vec3(1.-jMet));vec4 h=jGo;diffuseColor.rgb=golCarne(diffuseColor.rgb,vJP,h,45.);roughnessFactor=mix(mix(roughnessFactor,.3,h.x),.8,h.y);metalnessFactor*=1.-h.x;}`}`)
      .replace("#include <clearcoat_normal_fragment_begin>",`{vec3 a=dFdx(vViewPosition),b=dFdy(vViewPosition);vec3 r1=cross(b,normal),r2=cross(normal,a);float d=dot(a,r1);vec2 g=(jD-1.4*vec2(dFdx(jHe),dFdy(jHe)))*jA.y*jB.w*jCe+vec2(dFdx(jGo.w),dFdy(jGo.w))*jB.w;
 vec3 n=abs(d)*normal+sign(d)*(g.x*r1+g.y*r2);float l=length(n);if(l>1e-9)normal=normalize(mix(normal,n/l,.9));
 vec3 v=fwidth(normal);roughnessFactor=sqrt(min(1.,roughnessFactor*roughnessFactor+min(.45,dot(v,v)*.9)));}
#include <clearcoat_normal_fragment_begin>`)
      .replace("vec3 totalDiffuse =",(O.comun?"":golOscuro("jGo"))+`
#if NUM_DIR_LIGHTS > 0
 if(jA.w>0.&&jPla>.01){float q=0.;for(int i=0;i<NUM_DIR_LIGHTS;i++){q+=max(0.,dot(-normal,directionalLights[i].direction))*dot(directionalLights[i].color,vec3(.33));}
  totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.98,.86)*min(q,1.6)*jA.w*jPla*(.5+.8*jG.g);}
#endif
vec3 totalDiffuse =`)
      .replace("*cvBorde;","*cvBorde*smoothstep(.01,.06,dot(diffuseColor.rgb,vec3(.33)));") // el borde de luz fría pintaba de azul el pelo negro
      .replace("*cvBrillo*cvCinta;","*cvBrillo*cvCinta*jB.z;");sh.fragmentShader=carneLuz(sh.fragmentShader);};
  m.customProgramCacheKey=()=>(O.comun?"jefecomun:":"jefe:")+O.carne+O.rubor+clave;m.needsUpdate=true;
  return m.userData.jefe={U,O,
    // res: -1 a 1, adentro o afuera el aire · brillo: cuánto alumbra lo que tiene luz propia
    mueve(e,res=0,brillo=1){const q=U.jB.value,he=O.herida*clamp((0.92-e.hp/e.max)/0.85,0,1);q.x+=(he-q.x)*0.06;q.y=P[4]*res;q.z=brillo;q.w=e.sc||e.g.scale.x;}};
}

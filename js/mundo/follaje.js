/* Metrorunners · js/mundo/follaje.js — cómo se ven hojas y cortezas: un solo material para todo lo que es planta. La lámina de ramas
   (img/tex/follaje/, 4 × 4 celdas) y las cortezas las arma tools/texturas/follaje.py con fotos libres.
   Cada punto trae aFol: x 0 hoja o 1 madera · y cuánto se mueve con el viento · z columna de la corteza. Solo dibujo. Script clásico. */
"use strict";
// celdas de la lámina; la hoja de palma ocupa dos
const FOL_C={platano:[0,1],otono:[2,0,2],quillay:[3,4],pimiento:[5],cedro:[6,7],palma:[8],pasto:[10],pastoSeco:[11],maleza:[12],hiedra:[13],ramitas:[14],cedroSeco:[15]};
const FOL_UV=(k,w=1)=>{const x=k%4,y=k>>2;return [x/4,1-(y+1)/4,(x+w)/4,1-y/4];};
const FOL={t:{}};
function follajeImagen(n){
  if(FOL.t[n])return FOL.t[n];
  const c=mkCanvas(2,2),t=FOL.t[n]=new THREE.Texture(c);if(/relieve/.test(n)){const x=c.getContext("2d");x.fillStyle="#8080ff";x.fillRect(0,0,2,2);} // mientras llega: sin hojas y sin relieve
  t.wrapS=t.wrapT=/corteza/.test(n)?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=ANISO;t.needsUpdate=true;
  const im=new Image();im.onload=()=>{t.dispose();t.image=im;t.needsUpdate=true;if(typeof SOMBRAS!=="undefined")SOMBRAS.clave=LEJOS.clave="";};im.src="img/tex/follaje/"+n; // la sombra guardada se hizo sin hojas
  return t;
}
const FOL_VERT=`#ifdef USE_INSTANCING
#define fMat instanceMatrix
#elif defined(USE_BATCHING)
#define fMat batchingMatrix
#endif
attribute vec3 aFol;varying vec3 vFol,vFoP;
`,FOL_VIENTO=`#include <begin_vertex>
vFol=aFol;vFoP=position;{vec3 fO=vec3(0.);float fE=1.;
#ifdef fMat
fO=fMat[3].xyz;fE=length(fMat[0].xyz);
#else
fO=vec3(position.x,0.,position.z);
#endif
float fG=vientoEn(fO.xz),fY=max(0.,position.y)*fE,fF=fO.x*.7+fO.z*.53,fB=min(.5,fY*fY*.0016)*(.25+fG)*(.75+.25*sin(uVT*1.1+fF));
vec2 fM=uVD*fB;float fP=dot(position,vec3(2.1,1.7,2.6))+fF;fM+=vec2(sin(uVT*2.3+fP),cos(uVT*1.9+fP*1.3))*aFol.y*(.02+.075*fG);
transformed.y+=sin(uVT*3.1+fP*1.6)*aFol.y*(.012+.05*fG)/fE;
#ifdef fMat
transformed.xz+=vec2(dot(fM,fMat[0].xz),dot(fM,fMat[2].xz))/(fE*fE);
#else
transformed.xz+=fM*aFol.y;
#endif
}`;
// de lejos la hoja promedia con el vacío de al lado y el árbol se pelaría: el recorte se compensa según cuánto se achicó la lámina
const FOL_CORTE=`float folA(float a,vec2 dx,vec2 dy){return a*(1.+.3*max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))*4194304.)));}
`;
/* corteza: una segunda escala rompe la repetición; el agua que escurre deja vetas oscuras, abajo sube la tierra, y el musgo crece hacia el lado de la sombra */
const FOL_MADERA=`float folH(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float folR(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(folH(i),folH(i+e.yxx),f.x),mix(folH(i+e.xyx),folH(i+e.yyx),f.x),f.y),mix(mix(folH(i+e.xxy),folH(i+e.yxy),f.x),mix(folH(i+e.xyy),folH(i+1.),f.x),f.y),f.z);}
vec3 folMadera(vec3 c,vec3 g,vec3 p){float l=dot(g,vec3(.33)),n=folR(p*vec3(3.1,1.3,3.1)),v=folR(p*vec3(9.,.55,9.)+7.),y=max(p.y,0.);
c*=mix(1.,clamp(l*3.2,.62,1.3),.65)*mix(.74,1.12,n);c*=1.-.42*smoothstep(.56,.78,v)*smoothstep(3.6,.4,y);
float t=smoothstep(.55,0.,y+(n-.5)*.5);c=mix(c,vec3(.085,.066,.048)*(.7+.9*v),t*.72);
float m=smoothstep(.5,.74,folR(p*vec3(5.,2.6,5.)+3.)*.6+n*.4+.12*smoothstep(-.1,.3,-p.z))*smoothstep(2.4,.15,y);return mix(c,vec3(.085,.1,.032)*(.6+l*2.4),m*.62);}
`;
const FOL_MAPA=`vec2 fDx=dFdx(vMapUv),fDy=dFdy(vMapUv);
if(vFol.x>.5){vec2 q=vec2((vFol.z+.004+fract(vMapUv.x)*.992)*.25,vMapUv.y),e=vec2(.25,1.);diffuseColor.rgb*=folMadera(textureGrad(uCor,q,fDx*e,fDy*e).rgb,textureGrad(uCor,vec2((vFol.z+.004+fract(vMapUv.x*.41+.3)*.992)*.25,vMapUv.y*.37+.2),fDx*e*.4,fDy*e*.4).rgb,vFoP);}
else{vec4 q=textureGrad(map,vMapUv,fDx,fDy);q.a=folA(q.a,fDx,fDy);diffuseColor*=q;}`;
function follajeMaterial(){
  if(MATB.FOL)return MATB.FOL;
  const m=MATB.FOL=new THREE.MeshLambertMaterial({vertexColors:true,map:follajeImagen("ramas.webp"),normalMap:follajeImagen("ramas-relieve.webp"),normalScale:new THREE.Vector2(0.9,0.9),alphaTest:0.4,side:THREE.DoubleSide});
  m.alphaToCoverage=true;m.userData.liso=true;const cor=follajeImagen("corteza.jpg"),rel=follajeImagen("corteza-relieve.jpg"),K=THREE.ShaderChunk;
  m.onBeforeCompile=s=>{
    vientoPone(s);s.uniforms.uCor={value:cor};s.uniforms.uCoR={value:rel};s.uniforms.uTras={value:CONFIG.mundo.arboles.trasluz};
    s.vertexShader=FOL_VERT+s.vertexShader.replace("#include <begin_vertex>",FOL_VIENTO);
    s.fragmentShader="varying vec3 vFol,vFoP;uniform sampler2D uCor,uCoR;uniform float uTras;\n"+FOL_CORTE+FOL_MADERA+s.fragmentShader
      .replace("#include <map_fragment>",FOL_MAPA)
      // la hoja recibe la luz según dónde está en la copa, no según qué cara muestra
      .replace("#include <normal_fragment_begin>",K.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0","1.0"))
      .replace("#include <normal_fragment_maps>",`{vec3 q;if(vFol.x>.5){vec2 e=vec2(.25,1.);q=textureGrad(uCoR,vec2((vFol.z+.004+fract(vMapUv.x)*.992)*.25,vMapUv.y),fDx*e,fDy*e).xyz*2.-1.;q.xy*=1.5;}else{q=textureGrad(normalMap,vNormalMapUv,fDx,fDy).xyz*2.-1.;q.xy*=normalScale;}normal=normalize(tbn*q);}`)
      // a contraluz la hoja deja pasar luz, más amarilla
      .replace("#include <lights_lambert_pars_fragment>",K.lights_lambert_pars_fragment.replace("reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );",
        `if(vFol.x<.5){float fN=dot(geometryNormal,directLight.direction);irradiance=(saturate(fN*.8+.2)*.9)*directLight.color;
float fT=(pow(saturate(-dot(geometryViewDir,directLight.direction)),3.)*.8+saturate(-fN)*.3)*uTras;reflectedLight.directDiffuse+=fT*directLight.color*BRDF_Lambert(material.diffuseColor*vec3(1.25,1.2,.55));}
reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );`));
  };
  m.customProgramCacheKey=()=>"follaje";return m;
}
function follajeSombra(){
  if(FOL.som)return FOL.som;const m=FOL.som=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:follajeImagen("ramas.webp"),alphaTest:0.42,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{s.vertexShader=FOL_VERT+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvFol=aFol;");
    s.fragmentShader="varying vec3 vFol;\n"+FOL_CORTE+s.fragmentShader.replace("#include <map_fragment>","if(vFol.x<.5)diffuseColor.a*=folA(texture2D(map,vMapUv).a,dFdx(vMapUv),dFdy(vMapUv));");};
  m.customProgramCacheKey=()=>"follaje-sombra";return m;
}
/* maleza, pasto y enredaderas: tarjetas sueltas de la misma lámina (pzMata, pzHoja). Reciben la luz como el suelo donde están, no como una pared */
function follajeBajo(){
  const m=MATB.PZ_HOJ=new THREE.MeshLambertMaterial({map:follajeImagen("ramas.webp"),vertexColors:true,alphaTest:0.4,side:THREE.DoubleSide});m.alphaToCoverage=true;m.userData.liso=true;
  m.onBeforeCompile=s=>{vientoPone(s);
    s.vertexShader=s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
{float fA=uv.y<.25?1.-uv.y*4.:uv.y*4.-1.;float fG=vientoEn(position.xz),fP=dot(position.xz,vec2(1.9,1.3));transformed.xz+=(uVD*fG*.09+vec2(sin(uVT*2.1+fP),cos(uVT*1.7+fP*1.4))*(.012+.05*fG))*fA*fA;}`)
      .replace("#include <beginnormal_vertex>","vec3 objectNormal=normalize(vec3(normal.x*.35,1.,normal.z*.35));");
    s.fragmentShader=FOL_CORTE+s.fragmentShader.replace("#include <map_fragment>","{vec4 q=texture2D(map,vMapUv);q.a=folA(q.a,dFdx(vMapUv),dFdy(vMapUv));diffuseColor*=q;}")
      .replace("#include <normal_fragment_begin>",THREE.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0","1.0"));};
  m.customProgramCacheKey=()=>"follaje-bajo";
}

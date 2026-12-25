/* Metrorunners · js/juego/trajes-color.js — el color que cada jugador le pone a su traje (CONFIG.trajes.tonos): dos amigos con la misma vocación no se ven iguales.
   No hay más imágenes: la tarjeta gráfica reconoce en la textura el color de fábrica de la vocación (CONFIG.trajes.acento) y lo cambia, conservando sombras, costuras y desgaste.
   El traje que se lleva es un solo número, traje + 10·color, más 1000 si va en el otro cuerpo ("código"), que es lo que se guarda en K.trajeQ y se manda por red. También, las piezas altas de la espalda del
   jugador propio se pliegan al apuntar. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const TRAJE_OTRO=1000; // lo que suma el código cuando lo lleva el otro cuerpo: una mujer en un traje modelado en un hombre, o al revés (trajes-figura.js)
const trajeCodigo=(n,tono,otro)=>n+10*(tono|0)+(otro?TRAJE_OTRO:0),trajeNivel=c=>c%10,trajeTono=c=>Math.floor(c%TRAJE_OTRO/10),trajeOtro=c=>c>=TRAJE_OTRO;
// ¿con ese sexo ("f", "m" o nada: el de siempre) toca el otro cuerpo?
const figuraOtro=(voc,sexo)=>!!sexo&&!!CONFIG.figura[voc]&&CONFIG.figura[voc].hace!==sexo;
// ¿existe ese color para esa vocación? También lo usa el servidor (sim/partidas.js)
const tonoVale=(voc,t)=>Number.isInteger(t)&&t>=0&&t<CONFIG.trajes.tonos.length&&(!t||!!CONFIG.trajes.acento[voc]&&!CONFIG.trajes.tonosNo[voc]?.includes(t));
// prog.tonos: el color de cada uno de los cuatro traje. Lo guardado puede venir de un archivo: aquí toma forma conocida
const tonosLimpio=q=>[0,1,2,3].map(i=>Array.isArray(q)&&Number.isInteger(q[i])&&q[i]>=0&&q[i]<CONFIG.trajes.tonos.length?q[i]:0);
const tonoDe=(voc,n,q=prog.tonos)=>{const t=(q||[])[n-1]||0;return tonoVale(voc,t)?t:0;};

/* ---- material ---- */
const _tonoRgb=t=>new THREE.Vector3(...[1,3,5].map(i=>parseInt(CONFIG.trajes.tonos[t][1].slice(i,i+2),16)/255)); // tal como se ve en pantalla: Three aún no pasa a lineal en ese punto (tools/three/entrada.js)
const TONO_GLSL=`uniform vec3 cvTono;uniform vec4 cvAceA,cvAceB;
vec3 cvTinte(vec3 c){float M=max(c.r,max(c.g,c.b)),C=M-min(c.r,min(c.g,c.b));if(C<.02)return c;
 float h=M==c.r?(c.g-c.b)/C:M==c.g?2.+(c.b-c.r)/C:4.+(c.r-c.g)/C,s=C/M;
 float w=(1.-smoothstep(cvAceA.y,cvAceA.y+cvAceA.z,abs(fract(h/6.-cvAceA.x+.5)-.5)))*smoothstep(cvAceB.x,cvAceB.y,s);
 return mix(c,min(vec3(1.),M*mix(vec3(1.),cvTono/cvAceB.z,min(1.,s/cvAceA.w))),w);}
`;
/* el material de g (matPiel) con el color t. mio: es del jugador de este PC, con las piezas altas que se pliegan. Se comparte entre todos los que lleven lo mismo */
function matTono(g,voc,t,mio){
  const base=matPiel(g),u=g.userData;if(!t&&!mio)return base;
  const k=t+(mio?"m":""),L=u.tonos||(u.tonos={});if(L[k])return L[k];
  const q={attributes:g.attributes,userData:{img:u.tx,antes:u.lista}},m=L[k]=matPiel(q,undefined,undefined,undefined,!!g.attributes.cvTela),antes=m.onBeforeCompile,a=CONFIG.trajes.acento[voc];
  if(!u.tx)return L[k]=base; // cuerpo sin textura horneada: no hay qué teñir
  m.onBeforeCompile=(s,r)=>{antes(s,r);
    if(t){Object.assign(s.uniforms,{cvTono:{value:_tonoRgb(t)},cvAceA:{value:new THREE.Vector4(a.tono,a.ancho,a.borde,a.pleno)},cvAceB:{value:new THREE.Vector4(a.sat[0],a.sat[1],a.luz,0)}});
      s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\n"+TONO_GLSL).replace("#include <map_fragment>","#include <map_fragment>\n diffuseColor.rgb=cvTinte(diffuseColor.rgb);");}
    if(mio&&g.attributes.cvAlto){s.uniforms.cvPliega=TRAJE.pliega;s.vertexShader="attribute float cvAlto;uniform float cvPliega;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n transformed.y-=cvAlto*cvPliega;");}};
  const clave=m.customProgramCacheKey();m.customProgramCacheKey=()=>clave+(t?"tono":"")+(mio&&g.attributes.cvAlto?"pliega":"");
  tramaPone(q,m,!g.attributes.cvTela&&!esGente(voc),voc);
  if(u.tex){m.vertexColors=false;m.map=u.tex[0];m.normalMap=u.tex[1];m.roughnessMap=m.metalnessMap=u.tex[2];m.roughness=m.metalness=1;} // ya están abiertas: no se espera ni un cuadro
  return m;
}
// pinta el cuerpo y las piezas de K con su color
function trajePinta(K,t){
  K.tono=t;K.piel.forEach(m=>{const g=m.geometry,q=matTono(g,K.voc,t,K===CUERPO);if(Array.isArray(m.material))m.material=[q,m.material[1]];else m.material=q;});
}

/* ---- las piezas altas de la espalda no tapan la mira ---- alas de parlantes, jaula de la grúa, rodillos…: cada pieza que queda detrás de la cabeza y pasa de TRAJE_ALTO baja hasta ahí
   mientras el jugador propio apunta en tercera persona. Los demás la ven siempre desplegada */
const TRAJE_ALTO=1.5;
function trajeAlto(g){
  const P=g.attributes.position.array,n=P.length/3,R=_trajePartes(g),pz=new Map(),usa=new Set(g.index.array),o=new Float32Array(n),I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array,cab=g.userData.huesos.indexOf("head");let hay=false;
  for(const i of usa){const k=R(i);let q=pz.get(k);if(!q)pz.set(k,q={y:-9,z:0,n:0,cab:0});q.y=Math.max(q.y,P[i*3+1]);q.z+=P[i*3+2];q.n++;for(let j=0;j<4;j++)if(W[i*4+j]&&I[i*4+j]===cab)q.cab++;}
  for(const i of usa){const q=pz.get(R(i));if(q.cab||q.z/q.n<0.1||q.y<TRAJE_ALTO+0.12)continue;o[i]=q.y-TRAJE_ALTO;hay=true;}
  if(hay)g.setAttribute("cvAlto",new THREE.BufferAttribute(o,1));return g;
}
function trajeMira(apunta,fp){const q=fp||!CUERPO.traje?0:clamp(apunta,0,1);TRAJE.pliega.value=q*q*(3-2*q);}

/* ---- elegir ---- la misma tira de muestras en el menú, con Rubén, en la mochila y en el probador. avisa(t) cuando se elige una; devuelve pinta(voc,n,t) */
function tonoTira(caja,avisa){
  caja.classList.add("tonos");
  return (voc,n,t=tonoDe(voc,n))=>{
    const nombre=document.createElement("b");nombre.textContent=CONFIG.trajes.tonos[t][0];
    caja.replaceChildren(...CONFIG.trajes.tonos.map(([nom,col],i)=>{if(!tonoVale(voc,i))return "";
      const l=document.createElement("label"),r=document.createElement("input");r.type="radio";r.name="tono-"+caja.id;r.value=i;r.checked=i===t;r.setAttribute("aria-label","Color "+nom);l.title=nom;
      l.style.setProperty("--tono",col||vocInfo(voc).color);l.append(r);
      r.addEventListener("change",e=>{e.stopPropagation();nombre.textContent=nom;avisa(i);});return l;}),nombre);
  };
}
// el jugador cambia el color de su traje n: queda guardado y los demás lo ven (red-enemigos.js manda el código cuando cambia)
function tonoElige(n,t){prog.tonos=tonosLimpio(prog.tonos);prog.tonos[n-1]=t;saveProg();if(n===trajeNivel(trajeMio()))trajePone(CUERPO,trajeMio());}

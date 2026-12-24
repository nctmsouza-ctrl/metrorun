/* Metrorunners · js/juego/intro-cielo.js — la tormenta de noche en que pasa «El filtro»: nubes que se revuelven, luz fría desde atrás de los cinco, relámpagos que alumbran todo
   y los vitrales del Templo encendidos. Es solo la luz de la escena: la hora del juego no cambia. Al partir la huida se va quedando atrás, con los metros que uno se aleja del Templo.
   También el charco de luz que cada runner lleva delante. No agrega luces: usa las que ya hay.
   Números en CONFIG.intro.cielo. Solo navegador. Script clásico: va después de intro-luz.js y antes de intro-cine.js. */
"use strict";
const INT_CIELO={k:0,o:null,vit:null,fuego:0,dir:new THREE.Vector3(),n:new THREE.Color().fromArray(INT_.cielo.niebla),a:new THREE.Color().fromArray(INT_.cielo.ambiente),s:new THREE.Color().fromArray(INT_.cielo.suelo),l:new THREE.Color().fromArray(INT_.cielo.luz)};
// cuánto manda: toda en la cinemática; corriendo, se apaga con la distancia
function introCieloVa(dt){
  const C=INT_CIELO,f=INT.p.fase,afuera=started&&TUNEL.on&&escenas.current==="superficie"&&!enMetro(players[0]),Q=INT_.cielo.queda;
  const q=!afuera?0:introCine()?1:f===INT_F.huida&&INT.corrio?1-suave((introVa_m(st.x,st.z)-Q[0])/(Q[1]-Q[0])):0;
  C.k=q===1||!afuera?q:C.k+clamp(q-C.k,-dt*0.6,dt*0.6);return C.k;
}
// tiñe el polvo de la tormenta (la llama tormenta.js antes de repartirlo en niebla, luces y velos)
const introNiebla=(c,dt)=>{const k=introCieloVa(dt);if(k>0)c.lerp(INT_CIELO.n,k);};
function introAmbiente(){ // la llama bucle.js después de la hora y de la tormenta
  const C=INT_CIELO,k=C.k,N=INT_.cielo,o=C.o;
  CINE_FX.frio=Math.max(0,k);
  if(k<=0){if(o&&o.visible){o.visible=false;introVitrales(0);}return;}
  const ray=CINE_FX.rayo*k,vuelo=introCine()&&INT.t<-4.7,baja=vuelo?0.5:lerp(0.55,1,CINE_FX.on),caen=introCine()?1+0.55*suave((INT.t-30.5)/1)*(1-suave((INT.t-INT_.caen.sudario.t-2.6)/0.6)):1; // caen: algo más de luz pareja mientras mueren, y menos contraluz: quemaba la arena y tapaba la sangre
  // vuelo: que mande la bengala que cae · al correr la cámara ya no oscurece la imagen: menos luz, para que siga siendo de noche
  scene.fog.color.lerp(C.n,k);scene.background.copy(scene.fog.color);scene.fog.density=lerp(scene.fog.density,N.densidad,k);GFU.fogD.value=scene.fog.density;
  ambL.color.lerp(C.a,k);ambL.intensity=lerp(ambL.intensity,N.pareja[0]*caen*lerp(0.75,1,CINE_FX.on),k);hemiL.color.lerp(C.a,k);hemiL.groundColor.lerp(C.s,k);hemiL.intensity=lerp(hemiL.intensity,N.pareja[1]*caen*lerp(0.75,1,CINE_FX.on)+0.6*ray*baja,k);
  // la luz con sombra viene de atrás de los cinco. A media salida se apaga, y recién ahí cambia de lugar: las sombras no barren el suelo
  if(k>0.5){const a=introEn(0).a+Math.PI+N.lado,e=N.alto;LUZ_DIR.set(Math.cos(a)*Math.cos(e),Math.sin(e),Math.sin(a)*Math.cos(e)).multiplyScalar(80);sunL.color.copy(C.l);sunL.intensity=(N.contra+N.rayo*ray)*baja*(2*k-1)*(1-1.05*(caen-1));}
  else sunL.intensity*=1-2*k;
  introVitrales(k);introNubes(k,ray);
}
function introVitrales(k){const V=typeof TVM!=="undefined"&&TVM.VIT;if(!V)return;if(INT_CIELO.vit===null)INT_CIELO.vit=V.emissiveIntensity;V.emissiveIntensity=lerp(INT_CIELO.vit,INT_.cielo.vitral,k);}
/* ---- las nubes ---- una cúpula sobre el cielo de siempre: ruido que se retuerce sobre sí mismo */
function introNubes(k,ray){
  let o=INT_CIELO.o;
  if(!o){
    const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,transparent:true,fog:false,uniforms:{t:{value:0},k:{value:0},ray:{value:0},fuego:{value:0},fDir:{value:new THREE.Vector3(1,0,0)},rDir:{value:new THREE.Vector3(1,0.3,0)},nie:{value:new THREE.Color()}},
      vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:THREE.LUZ_GLSL+`varying vec3 d;uniform float t,k,ray,fuego;uniform vec3 fDir,rDir,nie;
float h(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec2 p=v.xz/(y+.22)*1.15;
  vec2 q=vec2(fb(p+vec2(t*.035,0.)),fb(p+vec2(5.2,1.3-t*.03))),r=vec2(fb(p+2.6*q+vec2(1.7,9.2)+t*.05),fb(p+2.6*q+vec2(8.3,2.8)-t*.04)); // el ruido corre por donde lo empuja otro ruido: remolinos
  float f=fb(p+2.4*r),c=smoothstep(.28,.72,f*.75+.35*r.x);
  vec3 col=mix(vec3(.105,.118,.140),vec3(.40,.435,.475),c*c);col=mix(col,vec3(.50,.53,.56),.55*smoothstep(.62,.9,q.y+.35*c));
  col=mix(nie,col,smoothstep(-.02,.30,v.y));                                                   // se funde con la niebla del suelo
  float a=max(dot(v,normalize(rDir)),0.);col+=ray*(vec3(.42,.50,.66)*(.25+.9*c)*(.35+pow(a,3.)*1.6)); // el relámpago va por dentro de la nube
  float b=max(dot(normalize(vec3(v.x,v.y*1.5,v.z)),normalize(fDir)),0.);col=mix(col,vec3(.62,.20,.075)*(.55+.75*c),fuego*pow(b,5.)*.92);
  col+=(h(gl_FragCoord.xy+t)-.5)/200.;gl_FragColor=vec4(cvLin(max(col,0.)),k);}`});
    o=INT_CIELO.o=new THREE.Mesh(new THREE.SphereGeometry(skyDome.radius*0.98,40,24),m);o.frustumCulled=false;o.renderOrder=-999;scene.add(o);
  }
  const U=o.material.uniforms;o.visible=true;o.position.copy(camera.position);U.t.value=(U.t.value+(INT.lento||1)*0.016)%4000;U.k.value=k;U.ray.value=ray;U.nie.value.copy(scene.fog.color);U.fuego.value=INT_CIELO.fuego*k;U.fDir.value.copy(INT_CIELO.dir);
  if(ray>0.02&&!o.userData.r){const a=introEn(0).a+Math.PI+(Math.random()-0.5)*1.8;U.rDir.value.set(Math.cos(a),0.25+0.4*Math.random(),Math.sin(a));}o.userData.r=ray>0.02; // cada uno cae en otra parte
}
/* ---- lo que alumbra la luz del pecho ---- un charco en la arena, delante de cada runner. k: 0 a 1 */
const _icP=new THREE.Vector3();
function introCharco(K,k){
  let o=K.charcoE;if(!(k>0.02)||!K.player.visible){if(o)o.visible=false;return;}
  if(!o){o=K.charcoE=new THREE.Mesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:glowTex,color:0xffd9a6,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));o.scale.set(2.1,1,3);scene.add(o);}
  if(o.parent!==scene)scene.add(o);
  K.chest.localToWorld(_icP.set(0.1,0.1,-0.35));const a=K.player.rotation.y,y=groundYAt(_icP.x,_icP.z,_icP.y+0.3),alto=clamp(1-(_icP.y-y-1.2)/2.4,0,1);
  o.visible=alto>0;o.position.set(_icP.x-Math.sin(a)*1.15,y+0.03,_icP.z-Math.cos(a)*1.15);o.rotation.y=a;o.material.opacity=0.16*k*alto;
}

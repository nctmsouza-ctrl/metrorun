/* Metrorunners · js/juego/personajes-redondos.js — personajes de formas redondeadas (sin vóxel ni neón), uno por vocación.
   Arma cada personaje con esferas, cilindros, anillos y cajas de cantos redondos, y los une en UNA malla por hueso del
   esqueleto de crearCuerpo (personajes.js), así la animación por código sigue igual. Los trajes están en personajes-vocaciones.js.
   Coordenadas de diseño: metros, personaje de pie en reposo, y hacia arriba, frente hacia -z, +x es el lado derecho (legR/armR).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const PR=(()=>{
  const N={reflect:"#d5d9d6",metal:"#8b9197",metal2:"#5f656b",leather:"#6b4a32",leather2:"#4f3524",canvas:"#a8946c",canvas2:"#8a7852",
    rope:"#cdb98a",glass:"#5d7f8a",eye:"#17191b",wood:"#7a5a3a",white:"#e4e6df",black:"#23262a",black2:"#34383d",light:"#fff0bf"};
  // origen de cada hueso en reposo (igual que crearCuerpo): a cada pieza se le resta para dejarla en coordenadas del hueso
  const LX=3.5*V,SX=8.2*V,ORI={hips:[0,H0,0],spine:[0,H0+3*V,0],chest:[0,H0+10*V,0],neck:[0,H0+21*V,0],head:[0,H0+24*V,0],
    hair:[0,H0+34.8*V,5.2*V],pack:[0,H0+16*V,6*V],ant:[5.5*V,H0+21*V,10.2*V],coat:[0,H0+V,3.5*V],kit:[-8.4*V,H0-1.5*V,0]};
  for(const [n,s] of [["L",-1],["R",1]]){
    ORI["th"+n]=[s*LX,H0,0];ORI["kn"+n]=[s*LX,H0-16*V,0];ORI["an"+n]=[s*LX,H0-31*V,0];ORI["to"+n]=[s*LX,H0-32*V,-5*V];
    ORI["sh"+n]=[s*SX,H0+18.5*V,0];ORI["el"+n]=[s*SX,H0+7.5*V,0];ORI["wr"+n]=[s*SX,H0-3.5*V,0];
  }
  ORI.arcoE=ORI.pack; // arco a la espalda: hueso propio para poder esconderlo cuando está en la mano
  // perro: cuerpo, cabeza, cola y patas (arriba/abajo), igual que los grupos de personajes.js
  const ORIP={body:[0,0,0],head:[0,6.4*V2,-7.2*V2],tail:[0,0,0]};
  [[-2,-3.3],[2,-3.3],[-2,3.3],[2,3.3]].forEach(([x,z],i)=>{ORIP["up"+i]=[x*V2,6*V2,z*V2];ORIP["lo"+i]=[x*V2,3*V2,z*V2];});
  const _c=new THREE.Color(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion(),_e=new THREE.Euler(),
    _p=new THREE.Vector3(),_s=new THREE.Vector3(),_v=new THREE.Vector3(),_n=new THREE.Vector3(),_n3=new THREE.Matrix3(),
    _up=new THREE.Vector3(0,1,0),_d=new THREE.Vector3();
  const ESF=new THREE.SphereGeometry(1,12,8),ESFB=new THREE.SphereGeometry(1,8,5),SEMI=new THREE.SphereGeometry(1,12,5,0,6.2832,0,1.5708);
  function cajaR(w,h,d,r){
    const g=new THREE.BoxGeometry(w,h,d,2,2,2),P=g.attributes.position,Nn=g.attributes.normal;
    r=Math.min(r||0.001,w/2,h/2,d/2)*0.999;
    const hx=w/2-r,hy=h/2-r,hz=d/2-r;
    for(let i=0;i<P.count;i++){
      const x=P.getX(i),y=P.getY(i),z=P.getZ(i),cx=clamp(x,-hx,hx),cy=clamp(y,-hy,hy),cz=clamp(z,-hz,hz);
      _v.set(x-cx,y-cy,z-cz);const L=_v.length();
      if(L>1e-6){_v.multiplyScalar(1/L);P.setXYZ(i,cx+_v.x*r,cy+_v.y*r,cz+_v.z*r);Nn.setXYZ(i,_v.x,_v.y,_v.z);}
    }
    return g;
  }
  // Obra: junta las piezas de un personaje, separadas por hueso
  class Obra{
    constructor(ori){this.O=ori||ORI;this.h=ori?"body":"hips";this.P={};this.sw=0.15;this.zs=0.66;}
    en(h){this.h=h;return this;}
    _add(geo,col,x,y,z,q,sx,sy,sz){
      const o=this.O[this.h],b=this.P[this.h]||(this.P[this.h]={pos:[],nor:[],col:[],idx:[]});
      _m.compose(_p.set(x,y,z),q,_s.set(sx,sy,sz));_n3.getNormalMatrix(_m);_c.set(col);
      const P=geo.attributes.position,Nn=geo.attributes.normal,base=b.pos.length/3;
      for(let i=0;i<P.count;i++){
        _v.fromBufferAttribute(P,i).applyMatrix4(_m);b.pos.push(_v.x-o[0],_v.y-o[1],_v.z-o[2]);
        _n.fromBufferAttribute(Nn,i).applyMatrix3(_n3).normalize();b.nor.push(_n.x,_n.y,_n.z);
        const k=0.78+0.22*(_n.y*0.5+0.5); // sombra suave por debajo: da volumen sin texturas
        b.col.push(_c.r*k,_c.g*k,_c.b*k);
      }
      const I=geo.index.array;for(let i=0;i<I.length;i++)b.idx.push(base+I[i]);
      return this;
    }
    _rot(r){if(r){_e.set(r[0],r[1],r[2]);_q.setFromEuler(_e);}else _q.set(0,0,0,1);return _q;}
    // esfera o elipsoide
    s(x,y,z,rx,ry,rz,col){return this._add(ESF,col,x,y,z,this._rot(),rx,ry==null?rx:ry,rz==null?rx:rz);}
    // media esfera (la mitad de arriba)
    hm(x,y,z,rx,ry,rz,col){return this._add(SEMI,col,x,y,z,this._rot(),rx,ry,rz);}
    // caja de cantos redondos; rot=[x,y,z] en radianes
    b(x,y,z,w,h,d,col,r,rot){return this._add(cajaR(w,h,d,r==null?Math.min(w,h,d)*0.3:r),col,x,y,z,this._rot(rot),1,1,1);}
    // cilindro o cono con tapas entre dos puntos; ap aplasta el fondo (torso ovalado)
    c(a,b,r0,r1,col,ap,arc){
      _d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const L=_d.length();
      _q.setFromUnitVectors(_up,_d.multiplyScalar(1/L));
      return this._add(new THREE.CylinderGeometry(r1==null?r0:r1,r0,L,12,1,!!arc,arc?arc[0]:0,arc?arc[1]:6.2832),col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,_q,1,1,ap||1);
    }
    // extremidad: cilindro con una bola en cada punta
    l(a,b,r0,r1,col){
      this.c(a,b,r0,r1,col);_q.set(0,0,0,1);
      this._add(ESFB,col,a[0],a[1],a[2],_q,r0,r0,r0);return this._add(ESFB,col,b[0],b[1],b[2],_q,r1,r1,r1);
    }
    // cadena de extremidades por una lista de puntos (mangueras, arcos, cables)
    ch(pts,r,col){for(let i=0;i<pts.length-1;i++)this.l(pts[i],pts[i+1],r,r,col);return this;}
    // anillo. eje "y": acostado (cinturón); "z": de frente; "x": de lado. ap aplasta el fondo; rot lo inclina después
    t(x,y,z,R,r,col,eje,ap,rot){
      _e.set(eje==="z"?0:eje==="x"?0:Math.PI/2,eje==="x"?Math.PI/2:0,0);_q2.setFromEuler(_e);
      this._rot(rot).multiply(_q2);
      return this._add(new THREE.TorusGeometry(R,r,6,16),col,x,y,z,_q,1,ap||1,1);
    }
    // radio del torso a la altura y, y posición del frente y de la espalda
    r(y){const w=this.sw;return y<0.87?w-0.03:y<1.03?lerp(w-0.03,w-0.01,(y-0.87)/0.16):lerp(w-0.01,w+0.02,clamp((y-1.03)/0.17,0,1));}
    fz(y){return -this.r(y)*this.zs;}
    bz(y){return this.r(y)*this.zs;}
    hueso(y){return y<ORI.spine[1]?"hips":y<ORI.chest[1]?"spine":"chest";}
    // anillo de cinturón alrededor del torso
    cinto(y,g,col,extra){return this.en(this.hueso(y)).t(0,y,0,this.r(y)+(extra||0.008),g,col,"y",this.zs);}
  }
  // punto relativo a la cabeza: x al lado, f hacia el frente, u hacia arriba (medidas del diseño en Blender, a escala 0.92)
  const HK=0.92,HY=1.475,H=(x,f,u)=>[x*HK,HY+u*HK,-0.004-f*HK];
  /* cuerpo base. C: colores {skin,top,sleeve,fore,legs,boot,sole,glove,hair,ojos,orejas}. o: {sw ancho de torso, lr pierna, ar brazo} */
  function cuerpo(B,C,o){
    o=o||{};const sw=B.sw=o.sw||0.15,zs=B.zs,lr=o.lr||0.066,ar=o.ar||0.048,xa=B.xa=sw+0.063;
    for(const [n,s] of [["L",-1],["R",1]]){
      const x=s*LX,X=s*xa,sl=C.sleeve||C.top;
      B.en("th"+n).l([x,H0,0],[x,0.4275,0],lr,lr*0.88,C.legs);
      B.en("kn"+n).l([x,0.4275,0],[x,0.11,0],lr*0.86,lr*0.74,C.legs);
      B.en("an"+n).b(x,0.058,-0.02,0.118,0.1,0.19,C.boot,0.04).b(x,0.014,-0.02,0.124,0.028,0.196,C.sole||"#17191b",0.012);
      B.en("to"+n).b(x,0.046,-0.152,0.114,0.076,0.1,C.boot,0.034).b(x,0.014,-0.152,0.12,0.028,0.106,C.sole||"#17191b",0.012);
      B.en("sh"+n).s(X,1.2,0,ar+0.02,ar+0.02,ar+0.02,sl).l([X,1.2,0],[X,0.956,0],ar+0.008,ar+0.002,sl);
      B.en("el"+n).l([X,0.956,0],[X,0.72,0],ar+0.002,ar-0.005,C.fore||sl);
      B.en("wr"+n).s(X,0.665,0,0.052,0.058,0.052,C.glove).s(X-s*0.03,0.682,-0.034,0.021,0.025,0.023,C.glove);
    }
    B.en("hips").s(0,0.8,0,sw-0.012,0.085,(sw-0.012)*zs+0.012,C.legs);
    B.en("spine").c([0,0.83,0],[0,1.03,0],B.r(0.83),B.r(1.03),C.top,zs);
    B.en("chest").c([0,1,0],[0,1.2,0],B.r(1),B.r(1.2),C.top,zs).hm(0,1.2,0,B.r(1.2),0.062,B.r(1.2)*zs,C.top);
    B.en("neck").c([0,1.2,0],[0,1.37,0],0.047,0.043,C.skin);
    B.en("head").s(...H(0,0,0),0.118,0.135,0.124,C.skin).s(...H(-0.128,0,0),0.02,0.032,0.024,C.skin).s(...H(0.128,0,0),0.02,0.032,0.024,C.skin)
      .s(...H(-0.05,0.12,0.018),0.016,0.02,0.012,N.eye).s(...H(0.05,0.12,0.018),0.016,0.02,0.012,N.eye);
    return B;
  }
  // pelo: casquete sobre la cabeza
  function pelo(B,col){return B.en("head").hm(...H(0,-0.03,0.012),0.126,0.132,0.132,col);}
  const VOC={},GEOS={},MANO={}; // MANO: dónde queda la mano derecha de cada vocación (los brazos cambian de ancho)
  const mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  function mallas(B,gr,piel){
    for(const h in B.P){
      const p=B.P[h],g=new THREE.BufferGeometry();
      g.setAttribute("position",new THREE.Float32BufferAttribute(p.pos,3));
      g.setAttribute("normal",new THREE.Float32BufferAttribute(p.nor,3));
      g.setAttribute("color",new THREE.Float32BufferAttribute(p.col,3));
      g.setIndex(p.idx);
      if(gr){const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;gr[h].add(m);}else piel[h]=g;
    }
  }
  function vestirPerro(dB,dHeadG,dTailG,dL){
    if(SIN_DIBUJO)return;
    const B=new Obra(ORIP),gr={body:dB,head:dHeadG,tail:dTailG};
    dL.forEach((l,i)=>{gr["up"+i]=l.up;gr["lo"+i]=l.lo;});
    // perro modelado en Blender (modelos/p_perro.glb): una malla con pesos sobre estos mismos grupos, tomados en su postura de reposo
    if(hasModel("p_perro")&&!/[?&]procedural/.test(location.search))try{
      const g=vestirPerro.g||(vestirPerro.g=glbGeometry("p_perro")),H=g.userData.huesos,raiz=dB.parent;
      if(H.some(h=>!gr[h]))throw new Error("huesos que el juego no tiene");
      raiz.updateMatrixWorld(true);
      const ri=new THREE.Matrix4().copy(raiz.matrixWorld).invert(),m=new THREE.SkinnedMesh(g,matPiel(g));Promise.all([g.userData.lista,tramaPide()]).then(()=>{tramaPone(g,m.material,"perro");m.material.needsUpdate=true;}).catch(e=>console.warn("perro: "+e.message));
      m.bind(new THREE.Skeleton(H.map(h=>gr[h]),H.map(h=>new THREE.Matrix4().multiplyMatrices(ri,gr[h].matrixWorld).invert())),new THREE.Matrix4());
      m.frustumCulled=false;m.castShadow=m.receiveShadow=true;raiz.add(conLOD(m));return;
    }catch(e){console.warn("modelo p_perro no se pudo usar: "+e.message);}
    VOC.perro(B);mallas(B,gr);
  }
  function geos(voc){
    if(GEOS[voc])return GEOS[voc];
    const B=new Obra(),G=GEOS[voc]={};
    (VOC[voc]||VOC.veterinario)(B);mallas(B,null,G);
    MANO[voc]=[B.xa-SX,0.665-ORI.wrR[1],0];
    return G;
  }
  function grupos(K){
    const g={hips:K.hips,spine:K.spine,chest:K.chest,neck:K.neck,head:K.head,hair:K.hairG,pack:K.packG,ant:K.antG,coat:K.coatG,
      kit:K.kitM,arcoE:K.arcoG};
    for(const [n,leg,arm] of [["L",K.legL,K.armL],["R",K.legR,K.armR]]){
      g["th"+n]=leg.th;g["kn"+n]=leg.kn;g["an"+n]=leg.an;g["to"+n]=leg.to;g["sh"+n]=arm.sh;g["sh"+n+"2"]=arm.sh2;g["sh"+n+"3"]=arm.sh3;g["el"+n]=arm.el;g["wr"+n]=arm.wr;
    }
    return g;
  }
  // vocación con la que parte el jugador de este PC: la última que eligió en el menú; si no hay, veterinario
  function vocLocal(){
    for(const [clave,campo] of [["cv_prog","voc"],["cv_red","vocacion"]]) // cv_red: donde se guardaba antes
      try{const v=JSON.parse(localStorage.getItem(clave)||"null")?.[campo];if(v==="artista")return "grafitera";if(v!=="perro"&&VOC[v]||esSobreviviente(v))return v;}catch(e){}
    return "veterinario";
  }
  return {N,ORI,Obra,H,cuerpo,pelo,VOC,MANO,mallas,geos,grupos,mat,vocLocal,vestirPerro,LX};
})();
/* personajes modelados en Blender (tools/blender/personajes.py → modelos/p_<vocación>.glb): UNA malla orgánica con pesos por vértice.
   Sus huesos son los mismos grupos de crearCuerpo, así que toda la animación por código (carrera, apoyo de pies, puntería, red) la mueve igual.
   Si el modelo falta o falla, queda el personaje armado por código. Para comparar: index.html?procedural */
const PGLB={geo:{},mat:null,falla:{},brillo:1.2,borde:0.3,cristal:{rug:0.07,metal:0.25,paso:0.5,entorno:2.4}}; // brillo: cinta reflectante y luces · borde: luz fría en el contorno
// color de la ropa como en el prototipo de Blender: la luz de cada lugar (verdosa en el menú, azul de noche) aclara y oscurece, pero casi no tiñe ni quema.
// neutra: cuánto tinte de la luz se quita · tope: luz máxima sobre la tela · sat y cinta: en el mundo compensan el filtro de postproceso.js; el menú no lo tiene
const ROPA={neutra:0.85,tope:{value:0.8},sat:{value:1.3},cinta:{value:1},
  en(menu){this.sat.value=menu?1.25:1.3;this.cinta.value=menu?0.3:1;},
  glsl:`float cvVivo=0.;
vec3 cvRopaLuz(vec3 c,float n){return mix(c,vec3(dot(c,vec3(.299,.587,.114))),n);}
vec3 cvRopaTela(vec3 luz,vec3 tela,float n,float tope){vec3 i=cvRopaLuz(luz/max(tela,vec3(.002)),n);float l=dot(i,vec3(.299,.587,.114))/pow(tope,2.2);
 if(cvVivo>0.)return tela*i/(1.+.4*l); // piel: la luz sigue subiendo donde pega de frente. Con el tope de la tela la cara quedaba pareja y la sombra terminaba en un borde duro, como cartón
 return tela*i/pow(1.+l*l*l,1./3.);}
`};
// la luz de cuerpos y ropa, encima del material de Three. También la usa la cabeza (cabezaMat, cabeza.js)
function pielLuz(sh){
    sh.fragmentShader="uniform float cvBrillo,cvBorde,cvRopa,cvTope,cvSat,cvCinta;\n"+ROPA.glsl+sh.fragmentShader
      .replace("#include <metalnessmap_fragment>","#include <metalnessmap_fragment>\n#ifdef USE_ROUGHNESSMAP\n totalEmissiveRadiance+=diffuseColor.rgb*texture2D(roughnessMap,vUv).r*cvBrillo*cvCinta;\n#endif")
      .replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\n totalEmissiveRadiance+=vec3(0.3,0.4,0.55)*pow(1.0-saturate(dot(normal,normalize(vViewPosition))),3.0)*cvBorde;")
      .replace("vec3 totalDiffuse =",`reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(3.)); // a contraluz, un punto suelto del borde llegaba a 70 y destellaba al correr
if(cvRopa>0.){
 reflectedLight.directDiffuse=cvRopaTela(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,material.diffuseContribution,cvRopa,cvTope);reflectedLight.indirectDiffuse=vec3(0.);
 reflectedLight.directSpecular=cvRopaLuz(reflectedLight.directSpecular,cvRopa);reflectedLight.indirectSpecular=cvRopaLuz(reflectedLight.indirectSpecular,cvRopa);}
vec3 totalDiffuse =`)
      .replace("#include <tonemapping_fragment>","if(cvRopa>0.)gl_FragColor.rgb=cvLin(cvRopaLuz(cvGam(gl_FragColor.rgb),1.-cvSat));\n#include <tonemapping_fragment>");
}
function matPiel(g,piel,brillo,ropa=piel!==false,tela=false){ // tela: piezas con paños que ondean (trajeOnda) · piel=false: malla rígida sin huesos (manos de la primera persona) · brillo: cuánto alumbran sus luces (muebles de la base; sin él, las manos van apagadas) · ropa: conserva su color bajo cualquier luz
  const I=g&&g.userData.img;
  if(!I||I.length<3)return PGLB.mat||(PGLB.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.86,metalness:0,envMapIntensity:0.5}));
  if(g.userData.mat)return g.userData.mat;
  // modelo con textura horneada (color, relieve y material): parte con el color por vértice y cambia a la textura cuando las tres imágenes cargan
  const m=g.userData.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.86,metalness:0,envMapIntensity:0.6});
  // el canal rojo de la textura de material marca lo que brilla solo (cinta reflectante, luces blancas): así cada vocación se lee de lejos en la noche
  // y un borde de luz fría separa la silueta del fondo oscuro. En las manos de la primera persona, tan cerca de la cámara, todo va más apagado.
  if(piel===false&&brillo==null)m.color.setScalar(0.8);
  m.onBeforeCompile=sh=>{sh.uniforms.cvBrillo={value:brillo!=null?brillo:piel===false?0.3:PGLB.brillo};m.userData.br=sh.uniforms.cvBrillo;sh.uniforms.cvBorde={value:piel===false?0:PGLB.borde};
    sh.uniforms.cvRopa={value:ropa?ROPA.neutra:0};sh.uniforms.cvTope=ROPA.tope;sh.uniforms.cvSat=ROPA.sat;sh.uniforms.cvCinta=ropa?ROPA.cinta:{value:1};
    if(tela&&g.attributes.cvTela){sh.uniforms.cvOnda=TRAJE.onda;sh.vertexShader=TRAJE_ONDA_GLSL(sh.vertexShader);}
    pielLuz(sh);};
  if(tela){m.customProgramCacheKey=()=>"tela";m.side=THREE.DoubleSide;m.shadowSide=THREE.BackSide;} // por las dos caras: hombreras y paños son cáscaras, y por dentro se veía a través de ellas. La sombra, como en las de una cara
  const abre=[g.userData.antes];
  const T=g.userData.tx=I.map(im=>{if(im.isTexture)return im;const t=new THREE.Texture();t.flipY=false;t.anisotropy=4;
    abre.push(fotoAbre(t,im.bytes,im.mime)); // se abre fuera del hilo del juego (preparar.js): antes cada una lo frenaba al subirla
    return t;});
  g.userData.lista=Promise.all(abre).then(()=>{m.vertexColors=false;m.map=T[0];m.normalMap=T[1];m.roughnessMap=m.metalnessMap=T[2];m.roughness=1;m.metalness=1;m.needsUpdate=true;
      g.userData.tex=T;const c=g.userData.matC;if(c){c.vertexColors=false;c.map=T[0];c.normalMap=T[1];c.needsUpdate=true;}},e=>console.warn("textura de modelo: "+e.message));
  return m;}
// lentes de gafas y visores (piezas "cristal" del modelo: van al final de los índices, desde extras.cristal): vidrio con tinte que deja ver
// el interior oscuro de las gafas y refleja el entorno de verdad: el reflejo no se apaga con la transparencia. Hace la misma cuenta que "transmission" de Three
// para un vidrio delgado, pero mezclando sobre lo ya dibujado: "transmission" obliga a dibujar toda la ciudad dos veces por cuadro
function matCristal(g){
  if(g.userData.matC)return g.userData.matC;
  const c=g.userData.matC=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:PGLB.cristal.rug,metalness:PGLB.cristal.metal,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
    envMapIntensity:PGLB.cristal.entorno,clearcoat:1,clearcoatRoughness:0.04,depthWrite:false});
  c.onBeforeCompile=s=>{const p=PGLB.cristal.paso.toFixed(3);
    s.fragmentShader=s.fragmentShader.replace("#include <transmission_fragment>",`vec3 cvPaso=${p}*material.diffuseContribution*(1.-EnvironmentBRDF(normal,normalize(vViewPosition),material.specularColorBlended,material.specularF90,material.roughness));totalDiffuse*=1.-${p};`)
      .replace("#include <opaque_fragment>","cvPaso*=1.-material.clearcoat*Fcc;diffuseColor.a=1.-dot(cvPaso,vec3(.299,.587,.114));\n#include <opaque_fragment>");};
  c.customProgramCacheKey=()=>"cristal";
  const T=g.userData.tex;if(T){c.vertexColors=false;c.map=T[0];c.normalMap=T[1];}
  return c;}
const geoPiel=voc=>PGLB.geo[voc]||(PGLB.geo[voc]=dedosPrepara(glbGeometry("p_"+voc)));
function pielGLB(K,voc,traje){
  const n="p_"+voc;
  if(PGLB.falla[voc]||!hasModel(n)||/[?&]procedural/.test(location.search))return null;
  duermeLlama(voc);try{
    const g=traje?deltoidesViste(K,voc,TRAJE.geo[trajeClave(voc,traje)]):geoPiel(voc),gr=PR.grupos(K),H=g.userData.huesos,DO=g.userData.dedos||{},M=K.M=g.userData.cuerpo||null;let ori=trajeOri(M,DO);
    if(MANOS.estilo(voc))MANOS.quita(g); // sus manos son las de manos.js
    trajeHuesos(K,M);
    if(g.userData.dedos){ // huesos de los dedos (personajes-agarre.js): cuelgan de la muñeca
      if(!K.ded){K.ded={};for(const [h,pad] of [["dL1","wrL"],["dL2","dL1"],["dR1","wrR"],["dR2","dR1"],["dRi","wrR"]]){const q=new THREE.Group(),o=DO[h],po=ori(pad);q.position.set(o[0]-po[0],o[1]-po[1],o[2]-po[2]);(K.ded[pad]||gr[pad]).add(q);K.ded[h]=q;}}
      Object.assign(gr,K.ded);}
    ori=coletaViste(K,g,gr,ori);
    if(!H||H.some(h=>!gr[h]||!ori(h)))throw new Error("huesos que el juego no tiene");
    const iv=g.userData.extras&&g.userData.extras.cristal;let mt=matPiel(g);
    if(iv!=null&&iv<g.index.count){if(!g.groups.length){g.addGroup(0,iv,0);g.addGroup(iv,g.index.count-iv,1);}mt=[mt,matCristal(g)];}
    const m=new THREE.SkinnedMesh(g,mt);
    // en reposo cada hueso está en PR.ORI sin giro: su inversa es solo un traslado
    m.bind(new THREE.Skeleton(H.map(h=>gr[h]),H.map(h=>new THREE.Matrix4().makeTranslation(-ori(h)[0],-ori(h)[1],-ori(h)[2]))),new THREE.Matrix4());
    m.frustumCulled=false;m.castShadow=m.receiveShadow=true;K.player.add(conLOD(m));if(CONFIG.ojos.gente[voc])ojosMalla(m,K);peloViste(K,m);
    return m;
  }catch(e){PGLB.falla[voc]=1;console.warn("modelo "+n+" no se pudo usar: "+e.message);return null;}
}
// viste (o cambia de traje) un cuerpo de crearCuerpo según la vocación. Las mallas se comparten entre jugadores con la misma vocación.
// traje: 1 a 4 (trajes.js: lo pone trajePone, que espera a que cargue); 0 es el cuerpo base sin piezas, que solo se usa para armarlos
function vestirCuerpo(K,voc,traje=0){
  if(SIN_DIBUJO)return K;
  if(voc==="artista")voc="grafitera";
  if(!PR.VOC[voc]&&!cuerpoEntero(voc))voc="veterinario";
  if(K.voc===voc)return K;
  for(const m of [...K.piel||[],...K.sueltos||[]])m.parent.remove(m);
  MANOS.saca(K);K.flipG.visible=true; // lo que esperaba a su ropa (trajePone) ya no aplica: es otro cuerpo
  K.piel=[];K.sueltos=[];K.cuelga=K.espalda=K.M=null;K.voc=voc;K.traje=K.trajeQ=traje;K.clave=trajeClave(voc,traje);
  const sk=pielGLB(K,voc,traje);
  K.ag=false;
  if(sk){K.piel.push(sk);const e=sk.geometry.userData.extras,a=e.agarre,b=e.agarreI,O=PR.ORI;
    if(a&&b){ // manos modeladas en postura de agarre: lugar exacto del arma en la mano derecha y de la barra del guardamano en la izquierda (personajes-anim.js: poseArmaIK)
      K.ag=true;K.gunM.position.set(a[0]-O.wrR[0],a[2]-O.wrR[1],-a[1]);K.agI=new THREE.Vector3(b[0]-O.wrL[0],b[2]-O.wrL[1],-b[1]);K.agR=e.agarreR||0.024;K.torso=torsoDe(K.clave,sk.geometry);MANOS.viste(K,voc,sk);
    }else K.gunM.position.set(e.ax-O.wrR[0],0.665-O.wrR[1],0);}
  else{
    const G=PR.geos(voc),gr=PR.grupos(K);
    for(const h in G){
      const m=new THREE.Mesh(G[h],PR.mat);m.castShadow=true;m.receiveShadow=true;
      gr[h].add(m);K.piel.push(m);
    }
    K.gunM.position.set(...PR.MANO[voc]);
  }
  K.gunBv=voc;K.gunB=K.gunM.position.clone();
  if(sk&&traje&&!cuerpoEntero(voc))trajePiezas(K,voc,traje);
  return vestirArma(K,armasDe(voc)[0]||"pistol");
}

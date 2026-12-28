/* Metrorunners · js/juego/golpes-vista.js — cómo acusan un balazo o un golpe las Pesadillas y los jefes: se doblan hacia donde iba el tiro por la parte que lo recibió,
   les queda la herida ahí mismo, trastabillan si reciben mucho de una vez, y pierden la cabeza, un brazo o una pierna si el golpe fue fuerte.
   GOLPE.da lo llaman armas.js (cada tiro, también los de los compañeros) y SANGRE pone las gotas. El trozo que se suelta usa la misma malla en lote: es otra fila
   con todos sus huesos recogidos en el corte menos los suyos. Solo se ve: el daño y el tropiezo de verdad están en combate.js. Usa Math.random, nunca simRnd.
   Números en CONFIG.golpes. Se carga antes de jefes-piel.js y pesadillas-vista.js, que usan GOLPE_GLSL. Solo navegador. Script clásico. */
"use strict";
const GOLPE_N=6,GOLPE_NJ=8; // heridas que recuerda cada criatura y cada jefe
// herida en w.xyz (lugar de reposo del modelo) de radio w.w. Devuelve x: sangre que escurre sobre la piel · y: piel abierta · z: orilla rota (+) o hueco (-) · w: relieve en unidades del modelo
const GOLPE_GLSL=`vec4 golUna(vec3 p,vec4 w){if(w.w<=0.)return vec4(0.);vec3 q=(p-w.xyz)/w.w,s=q;if(s.y<0.)s.y*=.45;float e=length(q),d=length(s);if(d>1.4)return vec4(0.);
 float n=sin(q.x*7.+q.y*3.)*sin(q.y*6.-q.z*4.)*sin(q.z*7.+q.x*2.),m=sin(q.x*17.-q.y*11.)*sin(q.y*19.+q.z*13.)*sin(q.z*15.-q.x*9.);d+=n*.3+m*.1;float t=e+n*.2;e=t+m*.1;
 float h=(e-.44)/.075,k=(t-.46)/.14,b=1.-smoothstep(.16,.38,e);return vec4(1.-smoothstep(.55,.95,d),1.-smoothstep(.42,.5,e),exp(-h*h)-b,w.w*.05*(exp(-k*k)-1.5*(1.-smoothstep(.0,.46,t))));}
vec4 golJunta(vec4 a,vec4 b){return vec4(max(a.xy,b.xy),b.z<-.1||a.z<-.1?min(a.z,b.z):max(a.z,b.z),abs(b.w)>abs(a.w)?b.w:a.w);} // dos heridas que se tocan: manda el hueco
vec3 golCarne(vec3 c,vec3 p,vec4 h,float r){float f=.5+.5*sin(p.x*r+3.*sin(p.y*r*.31)+p.z*r*.7),g=clamp(-h.z,0.,1.),o=clamp(h.z,0.,1.);
 c=mix(c,c*vec3(.26,.04,.04)+vec3(.035,.002,.002),h.x*.9);c=mix(c,mix(mix(vec3(.15,.014,.013),vec3(.27,.06,.045),f*f),mix(vec3(.004,.0005,.0005),vec3(.05,.009,.008),f*f*f),g),h.y);return mix(c,vec3(.3,.13,.11)*(.7+.6*f),o*.6);}
vec3 golRelieve(vec3 n,float z,vec3 p){vec3 a=dFdx(p),b=dFdy(p),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 v=abs(d)*n+sign(d)*(dFdx(z)*r1+dFdy(z)*r2);float l=length(v);return l>1e-9?normalize(mix(n,v/l,.9)):n;}
`;
// el hueco no refleja: con brillo se veía gris en vez de hondo. h: cómo se llama la herida en ese shader
const golOscuro=h=>`{float k=1.-.95*clamp(-${h}.z,0.,1.);reflectedLight.directSpecular*=k;reflectedLight.indirectSpecular*=k;
#ifdef USE_CLEARCOAT
material.clearcoat*=k;
#endif
}`;
const GOLPE=(function(){
  const S=CONFIG.golpes,[_p,_q,_r,_o,_d,_c]=Array.from({length:6},()=>new THREE.Vector3()),[_M,_I,_T]=Array.from({length:3},()=>new THREE.Matrix4()),_Q=new THREE.Quaternion(),_Z=new THREE.Vector3();
  // por dónde se corta cada una (hueso del corte) · viva: brazos que puede perder sin morir, porque no los usa para pegar
  const CORTE={
    apretados:{c:["caL","caC","caR","elL","elR","kn0","kn1","kn2","kn3"],viva:["elL","elR"]},
    atrasado:{c:["ca","elL","elR","knL","knR"],viva:["elL"]},
    balon:{c:["ca","elL","elR","knL","knR"],viva:["elL","elR"]},
    sirena:{c:["em","elL","elR","knL","knR"],viva:["elL","elR"]},
    dearriba:{c:["ca","t0","t1","t2","t3","t4","t5"],viva:["t1","t4"]},
    jauria:{c:["ca","elL","elR","knL","knR"],viva:[]},
    manoteo:{c:["ca","elL","elR","ebL","ebR","knL","knR"],viva:["elL"]}
  };
  const trozos=[],chorros=[];let gotea=0;

  /* ---- dónde entró: el punto de la malla más cercano a la entrada del tiro ---- cada vértice se prueba en el lugar de reposo del hueso que más lo mueve ---- */
  function porHueso(g){
    if(g.userData.golV)return g.userData.golV;const I=g.attributes.skinIndex,W=g.attributes.skinWeight,L=[];
    for(let i=0;i<I.count;i++){let b=0,m=-1;for(let k=0;k<4;k++){const w=W.getComponent(i,k);if(w>m){m=w;b=I.getComponent(i,k);}}(L[b]||(L[b]=[])).push(i);}
    return g.userData.golV=L;
  }
  // mat(i) deja en _M la matriz que lleva del reposo al mundo, o devuelve false. Deja en RES hueso, punto de reposo, escala y punto en el mundo
  const RES={i:-1,duro:false,lejos:false,r:new THREE.Vector3(),w:new THREE.Vector3(),k:1};
  function busca(g,mat,o,d,ancho,lado=1,max=1e9,duro=null,tope=68){ // duro(hueso, x,y,z): lo que no es carne (golpes-motor.js) · max: m del rayo que alcanza · lado: cuánto pesa quedar al costado del rayo; con un fierro, harto: la herida va donde pega la punta
    const V=porHueso(g),P=g.attributes.position;let mejor=1e9;RES.i=-1;RES.duro=false;
    for(let i=0;i<V.length;i++){
      const L=V[i];if(!L||!mat(i))continue;const k=Math.hypot(_M.elements[0],_M.elements[1],_M.elements[2]);if(k<0.05)continue;
      _I.copy(_M).invert();_o.copy(o).applyMatrix4(_I);_d.copy(d).transformDirection(_I);const ox=_o.x,oy=_o.y,oz=_o.z,dx=_d.x,dy=_d.y,dz=_d.z;
      for(const v of L){const x=P.getX(v)-ox,y=P.getY(v)-oy,z=P.getZ(v)-oz,t=x*dx+y*dy+z*dz,f=Math.sqrt(Math.max(0,x*x+y*y+z*z-t*t))*k,n=t*k>max?99:f<ancho&&(ancho<2||t>0)?t*k+f*lado:50+f*20;if(n<mejor){const D=!!duro&&duro(i,P.getX(v),P.getY(v),P.getZ(v)),N=D&&!duro.macizo?n+S.duro:n;if(N>=mejor)continue;mejor=N;RES.duro=D;RES.i=i;RES.k=k;RES.r.set(P.getX(v),P.getY(v),P.getZ(v));}}
    }
    if(RES.i<0||mejor>tope)return false;RES.lejos=mejor>=50;mat(RES.i);RES.w.copy(RES.r).applyMatrix4(_M);return true; // 68: pasó a más de 0,9 m de toda la malla (hundido o fuera de cuadro). En un jefe grande, más: el tiro entre las patas cuenta, y sin esto la sangre salía en el aire
  }
  // las puertas del pecho son dos planchas con pocos puntos: el tiro que las cruzaba encontraba la carne de atrás y el vidrio sangraba. Se miran como cajas: si la bala entra por una, pegó ahí
  function puertas(K,V){
    const mat=matPes(K,1),C=V.puertas||(V.puertas=["puL","puR"].map(b=>{const i=V.idx[b],P=V.geo.attributes.position,B=new THREE.Box3();for(const v of porHueso(V.geo)[i])B.expandByPoint(_p.fromBufferAttribute(P,v));return{i,B};}));
    for(const {i,B} of C){
      if(!mat(i))continue;_I.copy(_M).invert();_o.copy(_q).applyMatrix4(_I);_d.copy(_c).transformDirection(_I);let a=-1e9,z=1e9;if(_d.z<0.2)continue; // mira hacia -z; por detrás no
      for(const k of "xyz"){const n=_d[k]||1e-9,p=(B.min[k]-_o[k])/n,q=(B.max[k]-_o[k])/n;a=Math.max(a,Math.min(p,q));z=Math.min(z,Math.max(p,q));}
      if(a>z)continue;_p.copy(_o).addScaledVector(_d,a);const w=_o.copy(_p).applyMatrix4(_M);
      if(!RES.lejos&&_d.copy(RES.w).sub(w).dot(_c)<-0.9)continue; // un brazo que iba por delante
      RES.i=i;RES.duro=true;RES.lejos=false;RES.r.copy(_p);RES.w.copy(w);return;
    }
  }
  // t: sin los colgajos (pelo, tiras de ropa); el tiro los atraviesa, si no la herida y el chorro quedaban en una punta suelta
  const matPes=(K,t)=>i=>{if(K.sin&&K.sin.has(i)||t&&/^xt/.test(K.V.nom[i]))return false;const p=K.V.ori[K.V.nom[i]];_M.copy(K.B[i].matrixWorld).multiply(_T.makeTranslation(-p[0],-p[1],-p[2]));return true;};
  const PELO=/^(mel|pel)[A-Z]?\d$/,pelo=m=>{if(m.golP)return m.golP;const h=m.K&&m.K.h,S=new Set();if(!h)return S;for(const k in h)if(PELO.test(k))S.add(h[k]);return m.golP=S;}; // los huesos del pelo: el tiro los atraviesa, la herida va en la carne
  const matJefe=(m,z)=>i=>{const s=m.skeleton;if(!s.bones[i]||z&&z.has(s.bones[i]))return false;_M.multiplyMatrices(s.bones[i].matrixWorld,s.boneInverses[i]).multiply(m.bindMatrix);return true;};
  function mallaJefe(m){
    if(m.golM&&m.golM.parent)return m.golM;let M=null;m.g.traverse(o=>{if(o.isSkinnedMesh&&o.geometry.attributes.skinIndex&&(!M||o.geometry.attributes.position.count>M.geometry.attributes.position.count))M=o;});return m.golM=M;
  }
  // suma una herida a la lista H (x,y,z,radio); si cae sobre otra, la agranda
  function hiere(H,n,p,r,tope){
    for(let i=0;i<n;i++){const o=i*4;if(H[o+3]>0&&Math.hypot(H[o]-p.x,H[o+1]-p.y,H[o+2]-p.z)<H[o+3]*0.8){H[o+3]=Math.min(tope,Math.hypot(H[o+3],r));return;}}
    let k=0;for(let i=0;i<n;i++){if(!(H[i*4+3]>0)){k=i;break;}if(H[i*4+3]<H[k*4+3])k=i;}H[k*4]=p.x;H[k*4+1]=p.y;H[k*4+2]=p.z;H[k*4+3]=r;
  }

  // los perdigones entran repartidos alrededor: hoyos chicos en vértices de la misma parte del cuerpo, los que miran hacia quien disparó
  function perdigona(g,n,abre,pone){ // abre: m alrededor · pone(punto): deja el hoyo
    const L=porHueso(g)[RES.i]||[],A=g.attributes.position,N=g.attributes.normal,ya=[];_d.copy(_c).transformDirection(_I.copy(_M).invert()); // _M viene de busca: la parte que recibió
    for(let k=0;k<n;k++)for(let q=0;q<24;q++){
      const i=L[Math.random()*L.length|0];_p.fromBufferAttribute(A,i);const d=_p.distanceTo(RES.r)*RES.k;if(d<abre[0]||d>abre[1]||N&&N.getX(i)*_d.x+N.getY(i)*_d.y+N.getZ(i)*_d.z>-0.2||ya.some(v=>v.distanceTo(_p)*RES.k<0.05))continue;
      ya.push(_p.clone());pone(_p,ya.length+k);break;}
  }

  /* ---- el golpe ---- x,y,z: donde el tiro tocó su contorno · dx,dy,dz: hacia dónde iba · filo: machete o hacha · gx,gz: hacia dónde se va el cuerpo si no es lo mismo (los golpes cruzan de lado). Devuelve el punto donde entró, o null ---- */
  function da(e,x,y,z,dx,dy,dz,dmg,cab,filo,gx,gz,ancho=0,he=1,perd=0){ // he: tamaño de la herida según el arma · perd: perdigones que le dieron · ancho: m a los lados en que un fierro igual encuentra un brazo o una pierna; si no, entre los brazos del Tendido no tocaba nada
    const m=e.zm;if(!S.activo||efectosMudos||!m||e.hu||e.eli||e.hp<=0||Math.hypot(x-camera.position.x,z-camera.position.z)>S.lejos)return null;
    const l=Math.hypot(dx,dy,dz)||1,F=clamp(0.35+dmg/45,0.4,2.2),w=dmg/(e.max||1),t=performance.now()/1000;_q.set(x,y,z);_c.set(dx/l,dy/l,dz/l);
    if(e.pes){
      const K=m.K;if(!K||!K.V||!m.ini)return null;const V=K.V;e.g.updateMatrixWorld(true);
      if(!busca(V.geo,matPes(K,1),_q,_c,0.14,1,1e9,GOLMOT.duro(e.pes.k,V.nom)))return null;if(gx!==undefined){if(e.grande&&RES.w.y>_q.y+S.alzaFierro)return null;_c.set(gx,0,gz).normalize();} // mirando para arriba, el machetazo le abría el cuello a La Hora Punta, a nueve metros
      if(e.pes.k==="horapunta"&&gx===undefined)puertas(K,V);
      GOLMOT.mole(e,m,_c,RES.w,F,gx===undefined?"":GOLPE.arma);
      if(GOLMOT.suena(e,RES,gx!==undefined,_c,he,perd)){if(e.pes.k==="camilla")GOLMOT.catre(m,"",F);if(e.pes.k==="horapunta")asusta(m,F,t);return RES.w;} // fierro contra fierro: ni herida ni sangre
      if(V.piel)jefeHiere(m,V.piel,RES,(0.12+0.08*F)*(0.5+0.5*he)/RES.k);
      else hiere(m.her||(m.her=new Float32Array(GOLPE_N*4)),GOLPE_N,RES.r,(0.035+0.075*F)*he/RES.k,0.26);
      if(perd>1&&!V.piel){const P=S.herida.perdigones,H=m.her;perdigona(V.geo,Math.min(perd-1,P.max),P.abre,(p,n)=>{let o=-1;for(let j=0;j<GOLPE_N;j++)if(!(H[j*4+3]>0)){o=j;break;}if(o<0)o=1+n%(GOLPE_N-1);H[o*4]=p.x;H[o*4+1]=p.y;H[o*4+2]=p.z;H[o*4+3]=lerp(...P.perdigon,Math.random())/RES.k;});}
      if(filo&&!V.piel){_I.copy(K.B[RES.i].matrixWorld).invert();_d.copy(_c).addScaledVector(_q.copy(RES.w).sub(camera.position).normalize(),-_c.dot(_q)).normalize().transformDirection(_I);const L=0.05+0.035*F; // el filo deja un tajo, no un hoyo: la herida se alarga por donde pasó
        for(const k of [-1,1])hiere(m.her,GOLPE_N,_p.copy(RES.r).addScaledVector(_d,k*L/RES.k),(0.04+0.028*F)/RES.k,0.15);}
      if(F>S.mana.desde)mana(e,m,null,F*S.mana.pes,K);
      dobla(e,m,K,RES.i,F*(e.grande?S.grande[e.pes.k]??0.3:1)*(gx!==undefined?S.fierro*(S.pesaFierro[GOLPE.arma]??1):1),w,t,gx!==undefined||F>1.4,gx===undefined);
      if(e.pes.k==="horapunta")asusta(m,F,t);
      m.golAn={b:K.B[RES.i],r:K.B[RES.i].worldToLocal(RES.w.clone()),q:S.sale[e.pes.k]};if(e.pes.k==="camilla")GOLMOT.catre(m,V.nom[RES.i],F);m.ult={t,i:RES.i,dmg,cab,filo,d:_c.clone()};if(!V.piel){const q=/([LCR])$/.exec(V.nom[RES.i]);m.cara={t:0,k:Math.min(1,0.45+0.4*F)*(e.pes.acc==="anda"?1:S.cara.enAtaque),l:e.pes.k==="apretados"&&q?q[1]:""};}vivo(e,m,K,RES.i,w,dmg,filo);
    }else{
      const M=mallaJefe(m);if(!M||!m.res)return null;e.g.updateMatrixWorld(true);const P=pelo(m),cuelga=!!(e.ten||e.aho),pesa=gx!==undefined&&cuelga?S.alLado:1; // cuelga: el Tendido y el Ahogado, con el cuerpo colgando atrás de brazos y pelo. En el Ariete y el Sudario se probó y se veía peor: la pierna golpeada sale volando y se llevaba el chorro
      let sale=null;
      const halla=()=>busca(M.geometry,matJefe(M,P),_q,_c,ancho||(P.size?0.75:0.3),pesa,gx!==undefined?S.alcanzaFierro:1e9,null,50+20*clamp(e.h*S.entrePatas,0.9,2.6));
      if(!halla()||gx!==undefined&&RES.w.distanceTo(_q)>S.alcanzaFierro)return null; // por debajo de la panza el rayo seguía de largo y sangraba un pie a siete metros
      if(gx===undefined&&RES.lejos){_q.y+=e.h*S.canilla;if(!halla()){_q.y-=e.h*S.canilla;halla();}} // pasó entre las patas: la herida va en la canilla o el bajo vientre y no en la punta de un dedo
      if(P.size){const i=RES.i,k=RES.k,r=RES.r.clone(),w=RES.w.clone(),L=w.distanceTo(_q);_p.copy(w).sub(_q).normalize(); // la sangre sale por delante del pelo que tapa esa herida, en la misma línea; un mechón de al lado la dejaba separada del golpe
        if(busca(M.geometry,matJefe(M),_q,_p,0.3,4)){const t=RES.w.sub(_q).dot(_p);if(t>0&&t<L-0.2&&RES.w.lengthSq()-t*t<0.12)sale=_q.clone().addScaledVector(_p,t);}RES.i=i;RES.k=k;RES.r.copy(r);RES.w.copy(w);}
      if(gx!==undefined&&cuelga&&!sale){const L=RES.w.distanceTo(_q);sale=RES.w.clone().lerp(_q,Math.min(0.45,(L>2.2?1.3:0.4)/L));} // la sangre salta hacia uno, en la misma línea: en un pecho a cuatro metros no se veía
      if(gx!==undefined)_c.set(gx,0,gz).normalize();
      const b=M.skeleton.bones[RES.i];m.golAn=cuelga?{b,r:b.worldToLocal((sale||RES.w).clone()),q:P.size?0.32:0.16}:null; // el chorro se va con la herida: si no, el jefe se movía y la sangre quedaba sola en el aire
      const sangra=!e.ari||cab||arieteParte(e,0,0,{st:{x:e.x-_c.x*5,z:e.z-_c.z*5}})[0]!=="frente"||gx!==undefined&&RES.w.y<e.y+(e.air||0)+e.h*0.4; // de frente lo cubre la plancha, pero las piernas no: ahí el fierro siempre saca sangre
      if(sangra&&m.piel){const tela=e.sud&&Object.keys(m.K.h).some(k=>k.startsWith("lona")&&m.K.h[k]===M.skeleton.bones[RES.i]);jefeHiere(m,m.piel,RES,(0.14+0.08*F)*(gx===undefined?S.heridaJefe[0]+S.heridaJefe[1]*he:0.5+0.5*he)*clamp(e.h/5.5,0.8,1.6)*(tela?0.55:1)/RES.k);if(perd>1){const J=S.herida.perdigones.jefe;perdigona(M.geometry,Math.min(perd-1,J.max),J.abre,p=>jefeHiere(m,m.piel,{r:p},lerp(...J.perdigon,Math.random())/RES.k));}mana(e,m,M,F); // en el plástico, menos: el hueco alcanzaba el tobillo y el pie quedaba suelto
     }
      jefeDobla(e,m,F,w,M.skeleton.bones[RES.i],gx!==undefined);
      if(e.ari&&sangra&&!cab)SANGRE.salpica(RES.w.x,RES.w.y,RES.w.z,_c.x,0.1,_c.z,0.8+0.4*F,CONFIG.sangre.oscura,gx!==undefined?CONFIG.sangre.jefe:1);
      if(sale)return sale;
    }
    return RES.w;
  }
  // la herida de un jefe sigue botando sangre un rato, desde donde está ese pedazo de cuerpo ahora
  function mana(e,m,M,F,K){ // K: la de una pesadilla, que no va con la malla de los jefes
    let c=chorros.find(c=>c.e===e&&c.i===RES.i&&c.r.distanceTo(RES.r)*RES.k<0.5);if(!c){if(chorros.filter(c=>c.e===e).length>=3)return;chorros.push(c={e,M,mat:K&&matPes(K),i:RES.i,r:RES.r.clone(),t:0,n:0,d:_c.clone(),k:1});}
    c.t=Math.min(S.mana.tope,c.t+S.mana.dura*F);c.k=K&&e.jx!=="horapunta"?0.75:clamp(e.h/5.5,0.8,1.7);
  }
  function jefeHiere(m,piel,R,r){const U=piel.U.jGol.value;if(piel.golDe!==m){piel.golDe=m;for(const v of U)v.w=0;}const H=new Float32Array(GOLPE_NJ*4);U.forEach((v,i)=>v.toArray(H,i*4));hiere(H,GOLPE_NJ,R.r,r,r*1.7);U.forEach((v,i)=>v.fromArray(H,i*4));
    const n=U.find(v=>v.x===Math.fround(R.r.x)&&v.y===Math.fround(R.r.y)&&v.w>0);if(n){const [a,b,d]=S.empapa;empapan.push({v:n,x:n.x,a:n.w*a,b:n.w*b,d,t:0,w:n.w*a});n.w*=a;}}
  const empapan=[]; // la herida nueva de un jefe parte chica y se va empapando hacia abajo
  function empapa(dt){for(let i=empapan.length-1;i>=0;i--){const h=empapan[i];h.t+=dt;if(h.v.x!==h.x||h.v.w!==h.w||h.t>=h.d){if(h.v.x===h.x&&h.v.w===h.w)h.v.w=h.b;empapan.splice(i,1);continue;}h.v.w=h.w=lerp(h.a,h.b,1-(1-h.t/h.d)**2);}}

  /* ---- se dobla ---- resortes por hueso: el golpeado cede entero y los de más abajo, cada vez menos; todo el cuerpo se va con el tiro ---- */
  // los que La Hora Punta lleva pegados sienten el golpe (pesadillas-gente.js)
  function asusta(m,F,t){if(typeof GENTE==="undefined")return;GENTE.susto={x:RES.w.x,y:RES.w.y,z:RES.w.z,t,k:clamp(F/1.6,0.6,1)};GOLMOT.raices(m,RES.w,F);}
  function dobla(e,m,K,i,F,w,t,seco,bala){
    if(S.panzon[e.pes.k]){const z=m.pz||(m.pz={x:0,v:0});z.v=Math.max(-2.4,z.v-S.panzon[e.pes.k].hunde*F);z.x=Math.max(-0.12,z.x-0.035*F);}
    const V=K.V,P=PESP[e.pes.k],g=m.gol||(m.gol={s:{},L:{},c:[0,0,0,0,0,0],tarde:[],ac:0,t,sig:0}),c=Math.cos(e.g.rotation.y),s=Math.sin(e.g.rotation.y),q=m.tec>0.5?-1:1,lx=(_c.x*c-_c.z*s)*q,lz=_c.x*s+_c.z*c;
    const lado=clamp(((RES.w.x-e.x)*c-(RES.w.z-e.z)*s)*q*5,-1,1); // de qué lado del cuerpo entró: 1 y -1, los hombros
    let b=K.h[V.nom[i]],n=0,lim=-1;for(let a=b;a&&a!==K.raiz&&lim<0;a=a.parent){const h=V.nom[K.B.indexOf(a)];lim=P.L.findIndex(L=>L.includes(h));}
    if(lim>=0){const L=g.L[lim]||(g.L[lim]=[0,0,0,0,0,0,0]);L[3]+=lx*F*3.4;L[4]+=F*1.1;L[5]+=lz*F*3.4;L[6]+=w;const pata=P.L[lim][3]!==null;if(pata){g.c[5]-=F*0.9;const C=S.cojea,d=C.dura*Math.min(1.5,F);if(g.coj&&g.coj.i===lim)g.coj.t=Math.min(C.tope,g.coj.t+d);else g.coj={i:lim,t:d,w:0,k:0};}if(bala)miembro(e,g,L,P.pecho,pata,lado,F);} // brazo: la mano se le va · pierna: se le hunde ese lado
    else for(let k=1;b&&b!==K.raiz&&n<4;b=b.parent){let h=V.nom[K.B.indexOf(b)];if(!h||h[0]==="x")continue;if(e.grande&&h===P.raiz){if(n)break;b=K.h[h=P.pecho];}
      const r=g.s[h]||(g.s[h]=[0,0,0,0,0,0]);r[3]+=lz*F*4.6*k;r[5]-=lx*F*4.6*k;r[4]+=(Math.random()-0.5)*F*3*k;if(bala&&!seco)latigo(e,r,h,lz*F,-lx*F,F,n,lado);k*=0.5;n++;}
    const junto=lim<0&&e.pes.k==="apretados"?tres(g,V.nom[i],lx,lz,F,seco):1; // de los tres, se dobla el que recibió y a los otros los arrastra
    g.c[3]+=lz*F*0.55*junto;g.c[4]-=lx*F*0.55*junto;
    if(lim<0||!bala||/^th/.test(V.nom[i])){const f=bala?F:F/S.fierro*S.frente.fierro*(S.frente.pesado[e.pes.k]??1);frente(e,m,g,K,P,V.nom[i],bala||Math.abs(lx)<0.25?lado:Math.sign(lx),lim<0?f:f*S.frente[/^th/.test(V.nom[i])?"muslo":"brazo"],lim>=0);} // con un fierro se va para donde cruzó el golpe
    if(GOLMOT.tiene(m))GOLMOT.da(e,m,g,lx,lz,F,bala?null:GOLPE.arma,lado);
    if(!bala&&!e.grande&&e.pes.acc==="anda"){g.vu=S.vuelve.dura;g.pisa=S.vuelve.pisa;}
    else if(bala&&seco&&!e.grande&&e.pes.acc==="anda")g.vu=S.vuelve.bala; // tras un escopetazo también se endereza con esfuerzo: a los 0,4 s ya estaba de pie como si nada
    if(bala&&e.pes.acc==="anda")g.baja=S.chica.baja; // la pata que iba en el aire baja al tiro: a medio paso, el balazo lo dejaba flotando
    if(seco){g.bl=0.5;for(const b in g.s)for(let j=0;j<3;j++)g.s[b][j]=clamp(g.s[b][j]+g.s[b][j+3]*(bala?S.duele.quiebra:0.018),-S.fuerte,S.fuerte);} // con un fierro o un tiro fuerte cede en el mismo cuadro del golpe, y se demora más en volver
    g.ac=Math.max(0,g.ac-(t-g.t)*S.tropieza.baja)+w;g.t=t;
    if(g.ac>=S.tropieza.vida&&t>g.sig&&!e.grande){g.ac=0;g.sig=t+S.tropieza.cada;const k=e.pes.acc==="anda"?1:0.45;g.c[3]+=lz*4.2*k;g.c[4]-=lx*4.2*k;g.c[5]-=1.5*k;pesOye(e,"grunido",1);duele(g,K,P,V.nom[i],F);} // trastabilla; si ya está atacando, menos, para que el aviso se siga leyendo
    if(seco)for(let j=0;j<2;j++)g.c[j]+=g.c[j+3]*(bala?S.duele.parte:0.015); // el pecho parte en el mismo cuadro del golpe; si no, la criatura se deslizaba parada
  }
  // una bala chica no la bota, pero la parte que toca salta en el mismo cuadro y vuelve al tiro: la cabeza se le va para atrás, y por el hombro el tronco gira. Atacando, menos: el aviso se tiene que leer
  function latigo(e,r,h,x,z,F,n,lado){
    const C=S.chica,k=(n?C.sigue:/^ca/.test(h)?C.cabeza:C.cuerpo)*(e.pes.acc==="anda"?1:C.enAtaque),t=(!n&&/^ca/.test(h)?C.topeCabeza:C.tope)*Math.min(1,F),mas=(j,v)=>{r[j]=Math.abs(r[j]+v)>t?Math.sign(r[j]+v)*Math.max(t,Math.abs(r[j])):r[j]+v;};
    mas(0,x*k);mas(2,z*k);mas(1,-lado*Math.abs(x)*k*C.gira);
  }
  // el que dispara la ve de frente, y un cuerpo que se va derecho para atrás casi no se le mueve: además gira por un hombro, se ladea y se le abren los brazos
  function frente(e,m,g,K,P,hueso,lado,F,muslo){
    const C=S.frente,f=Math.min(C.tope,F)*(e.pes.acc==="anda"?1:C.enAtaque),s=Math.abs(lado)>0.35?Math.sign(lado):Math.random()<0.5?-1:1,de=/[LCR]$/.exec(hueso),tr=e.pes.k==="apretados"&&de?"ab"+de[0]:P.pecho;
    const r=g.s[tr]||(g.s[tr]=[0,0,0,0,0,0]),mas=(j,v)=>{r[j]=clamp(r[j]+v,-0.5,0.5);r[j+3]+=v*C.sigue;};mas(1,-s*C.gira*f);mas(2,-s*C.ladea*f);
    const cab=["ca"+(de?de[0]:""),"ca","em"].find(b=>K.h[b]);if(cab)g.tarde.push({t:0.04,b:cab,v:[0,0,s*C.cabeza*f]});g.c[4]-=s*C.cuerpo*f;g.c[5]-=C.cede*f; // la cabeza de la Sirena se llama "em"
    acusa(e,m,g,K,P,f,s,tr!==P.pecho?de[0]:"",muslo);
    if(tr!==P.pecho)for(const l of "LCR"){const x=K.V.ori["ab"+l][0]-K.V.ori[tr][0];if(x*s<=0.05)continue;const q=g.s["ab"+l]||(g.s["ab"+l]=[0,0,0,0,0,0]);q[2]=clamp(q[2]-s*C.ladea*f*C.empuja,-0.5,0.5);q[5]-=s*C.ladea*f*C.empuja*C.sigue;g.tarde=g.tarde.filter(d=>d.b!=="ab"+l);} // el que se va de lado empuja al que tiene al lado, no lo atraviesa
    if(tr!==P.pecho)for(const h in g.s)if(h.endsWith(de[0])){const q=g.s[h];q[0]*=C.recto;q[3]*=C.recto;} // de frente, doblarse derecho para atrás lo aplastaba como un acordeón: parte de eso se va de lado
    P.L.forEach((l,i)=>{if(l[3]!==null||e.pes.k==="apretados"&&m.man[i])return;const x=Math.sign(K.V.ori[l[0]][0])||1,L=g.L[i]||(g.L[i]=[0,0,0,0,0,0,0]),q=(x===s?1:0.6)*f*(C.brazos[e.pes.k]??1);L[3]+=x*C.abre*q;L[4]+=C.alza*q;L[5]-=C.alza*0.5*q;for(let j=0;j<3;j++)L[j]=clamp(L[j]+L[j+3]*0.02,-0.4,0.4);});
  }
  // el golpe llega a los pies y no se le pasa al tiro: el del lado al que se va da un paso para no caerse, y un rato camina doblada y a los tumbos. Con una bala chica, menos
  function acusa(e,m,g,K,P,f,s,l,muslo){
    const C=S.acusa,c=Math.cos(e.g.rotation.y),n=Math.sin(e.g.rotation.y),d=C.lado*f*s*(m.tec>0.5?-1:1),i=P.L.findIndex(L=>L[3]!==null&&Math.sign(K.V.ori[L[2]][0])===s);
    if(i>=0&&!muslo&&e.pes.acc==="anda"&&m.libc<0.3)g.paso={i,t:C.espera,x:_c.x*C.atras*f+c*d,z:_c.z*C.atras*f-n*d};
    const k=0.4+0.6*Math.min(1,f/1.2),q=g.qu;g.qu={t:Math.max(q?q.t:0,C.dura*(0.5+0.5*k)),k:Math.max(q?q.k:0,k),a:q?q.a:0,s,l};
  }
  function secuela(e,m,g,h,P,dt){
    const o=g.qu,C=S.acusa;o.t-=dt;if(o.t<=0&&o.a<0.02){g.qu=null;return;}
    o.a+=((o.t>0?o.k:0)*(e.pes.acc==="anda"&&m.libc<0.3?1:C.enAtaque)-o.a)*(1-Math.exp(-(o.t>0?9:3.5)*dt));const a=o.a,v=Math.sin(m.fase*6.283)*Math.min(1,m.va),R=h[P.raiz],gira=(b,j,x)=>{if(h[b])h[b].rotation[j]+=x*a;};
    R.position.y-=C.baja*a;R.rotation.z+=C.tumbo*v*a;
    for(const l of h.abC?"LCR":[""]){const w=!l||l===o.l?1:0.45;gira(l?"ab"+l:P.pecho,"x",-C.dobla*(C.panza[e.pes.k]??1)*w);gira(l?"ab"+l:P.pecho,"z",-o.s*C.ladea*w);const cb=l?"ca"+l:h.ca?"ca":"em";gira(cb,"x",-C.cabeza*w);gira(cb,"z",-o.s*C.cabeza*0.7*w);}
  }
  // el paso que le toca dar a la pata i por el golpe, si le toca ahora
  const traspie=(m,i,dt)=>{const g=m.gol,p=g&&g.paso;if(!p||p.i!==i||(p.t-=dt)>0)return null;g.paso=null;return p;};
  // en un brazo o una pierna, esa parte también parte en el mismo cuadro y el tronco la acusa: la pierna se le dobla y se va encima de ella, por el brazo gira
  function miembro(e,g,L,b,pata,lado,F){
    const C=S.chica,f=Math.min(1.4,F)*(e.pes.acc==="anda"?1:C.enAtaque);for(let j=0;j<3;j++)L[j]=clamp(L[j]+L[j+3]*C.parte*(e.pes.acc==="anda"?1:C.enAtaque),-0.3,0.3);
    const r=g.s[b]||(g.s[b]=[0,0,0,0,0,0]);if(pata){r[0]=Math.max(-C.tope,r[0]-C.pierna*f);r[3]-=C.pierna*f*8;g.c[2]=Math.max(-0.2,g.c[2]-C.hunde*f);g.c[1]=clamp(g.c[1]-lado*C.ladea*f,-0.3,0.3);}else{r[1]=clamp(r[1]-lado*C.brazo*f,-C.tope,C.tope);r[4]-=lado*C.brazo*f*8;}
  }
  // el que tropieza queda un momento encogido sobre la herida, con la mano más cercana encima, y recién después se endereza. Si ataca, casi nada: el aviso se tiene que leer
  function duele(g,K,P,b,F){
    const de=/[LCR]$/.exec(b),l=K.h.abC&&de?de[0]:"";let br=-1,m=1e9;
    P.L.forEach((L,i)=>{if(L[3]!==null)return;const q=_p.setFromMatrixPosition(K.h[L[0]].matrixWorld).distanceTo(RES.w);if(q<m){m=q;br=i;}});
    g.du={t:0,k:Math.min(1,F/1.6),l,br:m<S.duele.alcanza?br:-1,a:0,v:new THREE.Vector3()};
  }
  function encoge(e,m,g,h,P,dt){
    const d=g.du,D=S.duele;d.t+=dt;if(d.t>D.dura+D.vuelve){g.du=null;return;}
    const s=v=>v<=0?0:v>=1?1:v*v*(3-2*v);d.a+=((e.pes.acc==="anda"?1:D.enAtaque)-d.a)*(1-Math.exp(-(d.a?14:60)*dt));
    const a=d.q=s((d.t-0.14)/0.24)*(1-s((d.t-D.dura)/D.vuelve))*d.k*d.a,gira=(b,x)=>{if(h[b])h[b].rotation.x-=x*a;};
    if(h.abC)for(const l of "LCR"){const q=l===d.l?1:0.45;gira("to"+l,0.12*q);gira("ab"+l,0.34*q);gira("pe"+l,0.22*q);gira("ca"+l,0.3*q);}
    else{gira(P.pecho,D.encoge);gira("cu",0.12);gira("ca",0.25);}
    h[P.raiz].position.y-=D.baja*a;
    const A=m.golAn;if(A&&d.br>=0){d.v.copy(A.r).applyMatrix4(A.b.matrixWorld);m.K.raiz.worldToLocal(d.v);}
  }
  // los Apretados son tres personas: la golpeada se quiebra por la cintura y la cabeza le llega tarde; las otras dos aguantan el tirón un instante después, para el otro lado
  function tres(g,h,lx,lz,F,seco){
    const de=/[LCR]$/.exec(h);if(!de)return 1;const em=(b,x,y,z)=>{const r=g.s[b]||(g.s[b]=[0,0,0,0,0,0]);r[3]+=x;r[4]+=y;r[5]+=z;},f=Math.min(F,1.6),T=S.tres,O=T.otros*(seco?1:T.leve);
    for(const l of "LCR"){const q=l===de[0];
      if(q){em("ab"+l,lz*f*T.quiebra,0,-lx*f*T.quiebra);g.tarde.push({t:0.05,b:"ca"+l,v:[-lz*f*T.cabeza,(Math.random()-0.5)*f*T.cabeza,lx*f*T.cabeza]});}
      else{const a="LCR".indexOf(l)<"LCR".indexOf(de[0])?1:-1,r=0.7+0.6*Math.random();g.tarde.push({t:0.02+0.05*Math.random(),b:"ab"+l,v:[lz*f*O*r,a*f*O*0.7,-a*f*O*r]},{t:0.07+0.06*Math.random(),b:"ca"+l,v:[-lz*f*O*r,a*f*O*1.5,a*f*O*0.8]});}}
    return T.junto;
  }
  // cada mitad de los Apretados, al soltarse del que murió: el tirón la echa hacia afuera, la cabeza le llega tarde y se hunde un poco. Antes una reaccionaba al tiro y la otra seguía parada como si nada
  function desgarra(m,l){
    const q=l<0?"L":"R",T=S.tres.desgarra,g=m.gol||(m.gol={s:{},L:{},c:[0,0,0,0,0,0],tarde:[],ac:0,t:0,sig:0}),r=g.s["ab"+q]||(g.s["ab"+q]=[0,0,0,0,0,0]);
    r[2]-=l*T*0.03;r[3]+=T*0.35;r[4]+=l*T*0.5;r[5]-=l*T;g.c[4]-=l*T*0.2;g.c[5]-=T*0.3;g.bl=0.5;g.tarde.push({t:0.07,b:"ca"+q,v:[-T*0.6,0,l*T*1.4]});
  }
  const paso=(r,j,k,c,dt,tope)=>{r[j+3]+=(-k*r[j]-c*r[j+3])*dt;r[j]=clamp(r[j]+r[j+3]*dt,-tope,tope);};
  // al que pesa mucho el golpe le entra igual, pero su cuerpo se demora en irse y en volver
  const tarda=(g,b,r,n,k)=>{const G=g.len||(g.len={}),v=G[b]||(G[b]=[0,0,0]),q=1-Math.exp(-k);for(let j=0;j<n;j++)v[j]+=(r[j]-v[j])*q;return v;};
  // lo llama pesAnima después de la postura y antes de poner las extremidades
  function pose(e,m,h,P,dt){
    const g=m.gol;if(!g)return;dt=Math.min(dt,1/30);if(g.mo||g.ti||g.pies)GOLMOT.paso(e.pes.k,m,g,dt);const len=S.lento[e.pes.k],Z=S.panzon[e.pes.k],at=x=>Z?x*(x>0?Z.atras:Z.vuelve):x;
    for(let i=g.tarde.length-1;i>=0;i--){const d=g.tarde[i];if((d.t-=dt)>0)continue;const r=g.s[d.b]||(g.s[d.b]=[0,0,0,0,0,0]);for(let j=0;j<3;j++)r[j+3]+=d.v[j];g.tarde.splice(i,1);}
    if(g.bl>0)g.bl-=dt;if(g.pisa>0)g.pisa-=dt;if(g.baja>0)g.baja-=dt;if(g.vu>0&&(g.vu-=dt)>0&&e.pes.acc!=="anda")g.vu=0;if(g.du)encoge(e,m,g,h,P,dt);if(g.coj)renguea(e,m,g,h,P,dt);if(g.qu)secuela(e,m,g,h,P,dt);if(m.cara)cara(m,h,dt);
    for(const b in g.s){const r=g.s[b];for(let j=0;j<3;j++){const l=g.vu>0,q=l&&r[j]*r[j+3]<=0;paso(r,j,q?S.vuelve.k:g.bl>0||l?95:190,q?S.vuelve.c:g.bl>0||l?12:15,dt,g.bl>0||l?S.fuerte:0.6);} // con un fierro se va rápido y se endereza con esfuerzo; si se pone a atacar, vuelve al tiro
      const o=h[b].rotation,v=len?tarda(g,b,r,3,len*dt):r;o.x+=at(v[0]);o.y+=v[1];o.z+=v[2];}
    for(const i in g.L)for(let j=0;j<3;j++)paso(g.L[i],j,150,14,dt,0.5);
    const R=h[P.raiz];paso(g.c,0,48,8,dt,0.55);paso(g.c,1,48,8,dt,0.55);paso(g.c,2,70,11,dt,0.3);const c=len?tarda(g,"_c",g.c,3,len*dt):g.c;const w=e.grande?S.plantada[e.pes.k]??0.2:1;R.rotation.x+=at(c[0])*w;R.rotation.z+=c[1]*w*(Z?Z.lado:1);if(e.pes.k==="apretados")R.rotation.z=clamp(R.rotation.z,-S.tres.cadera,S.tres.cadera); /* tres personas a lo ancho: ladeados enteros, las piernas de la orilla quedaban como tablas */ R.position.y+=(c[2]-0.1*Math.min(1,Math.hypot(c[0],c[1])*2))*w;R.position.z+=c[0]*0.45*w;R.position.x-=c[1]*0.45*w; // las grandes arrastran el manto: si se inclinaran desde el suelo, se les despegaría
  }
  // la cara y las manos también acusan: la boca se le abre de golpe y tirita, y los dedos se le estiran. En los tres pegados, el golpeado entero y los otros menos
  function cara(m,h,dt){
    const o=m.cara,C=S.cara,K=m.K;o.t+=dt;const u=(o.t-C.abre)/C.cierra;if(u>=1){m.cara=null;return;}
    const a=o.k*(u<=0?1:(1-u)*(1-u)),T=Math.sin(o.t*C.tirita)*0.08*a,L=K.caraH||(K.caraH=Object.keys(h).filter(b=>/^x_[mn]\d|^x[de][LR0-9]/.test(b)));
    for(const b of L){const r=h[b].rotation;
      if(b[1]==="_"){let q=1;if(o.l&&K.cab)for(const l of "LCR")if(l!==o.l&&K.cab[l]!==undefined&&+b.slice(3)===K.cab[l])q=0.4;
        if(h["x_n"+b.slice(3)])r.z+=(b[2]==="m"?1:-1)*(C.boca*0.6*a+T);else r.x=Math.min(r.x,Math.max(-C.tope,r.x-(C.boca*a+T)*q));}
      else r.x+=C.dedos*a;}
  }
  // al que es pura panza el golpe se le hunde en ella y rebota, en vez de echarlo para atrás: echado, de frente se le perdía la cara
  function rebota(m,dt){const z=m.pz;for(let n=3,q=Math.min(dt,1/30)/3;n--;){z.v+=(-z.x*150-z.v*7)*q;z.x+=z.v*q;}return z.x;}
  // pierna herida: cada vez que la apoya se hunde sobre ella y el tronco se le va para ese lado; la carga poco rato y la arrastra (pesPie)
  function renguea(e,m,g,h,P,dt){
    const o=g.coj,C=S.cojea;o.t-=dt;if(o.t<=0){g.coj=null;return;}
    const an=Math.min(1,m.va/0.6),f=m.pies[o.i],q=1-Math.exp(-14*dt),r=1-Math.exp(-(14+4*m.va)*dt);o.k+=(Math.min(1,o.t/C.sana)*(e.pes.acc==="anda"?1:C.enAtaque)*(m.trepc>0.4||m.tec>0.5?0:1)-o.k)*q;o.w+=((f.s<0?0.35+0.65*an:0)-o.w)*r;
    const R=h[P.raiz],[x,y]=m.K.V.ori[P.L[o.i][0]],a=o.k*o.w*(P.L.filter(l=>l[3]!==null).length===4?C.cuatro:1);R.position.y-=C.baja*y*a;R.rotation.z-=Math.sign(x)*C.ladea*a;h[P.pecho].rotation.x-=C.dobla*a;
  }
  // cuánto cojea de la pata i: 0 a 1
  const coja=(m,i)=>{const o=m.gol&&m.gol.coj;return o&&o.i===i?o.k:0;};
  const mano=(m,i,v)=>{const L=m.gol&&m.gol.L[i];if(L){v.x+=L[0];v.y+=L[1];v.z+=L[2];}const d=m.gol&&m.gol.du;if(d&&d.br===i&&d.q)v.lerp(d.v,0.85*d.q);};
  function jefeDobla(e,m,F,w,hueso,fierro){
    const c=Math.cos(e.g.rotation.y),s=Math.sin(e.g.rotation.y),lx=_c.x*c-_c.z*s,lz=_c.x*s+_c.z*c,R=m.res,em=(k,v)=>{if(R[k])R[k].v+=v;};
    const t=performance.now()/1000,pasa=t-(m.golT||0),J=S.jefeCede,A=e.ari||e.sud||e.ten||e.aho||e.pes;
    m.golA=Math.max(0,(m.golA||0)-pasa*0.02)+w;m.golN=Math.max(0,(m.golN||0)-pasa*J.olvida);m.golT=t;
    const F0=F;if(!fierro&&(e.ten||e.aho))F=Math.max(F,J.bala[0]+J.bala[1]*F); // el tiro chico también se tiene que acusar: con su golpe tal cual, el revólver casi no movía a los que se apoyan en los brazos. El escopetazo queda igual
    const brazos=!!(e.ten||e.aho);let k=J.fuerza*F*Math.max(brazos&&A.acc==="anda"?J.rafaga.piso:0,1/(1+m.golN*J.cansa))*(J.pesa[e.jx]||1);if(A&&A.acc!=="anda")k*=J.enAtaque;m.golN+=F0; // una ráfaga lo remece, pero no lo deja temblando; y el aviso de un ataque se tiene que seguir leyendo
    if(m.golA>S.jefe){m.golA=0;k=Math.max(k*1.3,J.fuerza*2.6);SANGRE.salpica(RES.w.x,RES.w.y,RES.w.z,-_c.x,0.5,-_c.z,2,CONFIG.sangre.oscura,2);pedazos(RES.w,_c,5,0.12,1);} // le entró harto: se le va el cuerpo y se le desprenden pedazos
    const Fv=fierro?F*J.vence.fierro:F;if((J.vence[e.jx]||fierro&&(e.ari||e.sud))&&A&&A.acc==="anda"&&Fv>=J.vence.leve){ // el tiro corriente lo vence un poco; el fuerte, o harto daño seguido, entero. A los que andan parados solo los vence el fierro, que les llega a la pierna
      const V=J.vence,x=(RES.w.x-e.x)*c-(RES.w.z-e.z)*s,q=m.ven,g=(fierro?Fv:F0)>=V.fuerte||!m.golA,ya=q?q.t:99;m.venG=g&&(!q||!q.g||ya>V.espera);
      const R_=J.rafaga;if(brazos&&q&&!q.fin&&!m.venG&&q.t>V.cae&&(q.dado=q.dado||0)<R_.aguanta){const s=Math.min(pasa,q.t-V.cae);q.t-=s;q.dado+=s;q.l0=-(q.l0||1);m.venV=Math.min(R_.tope,(m.venV||0)+R_.tiron);m.venL=clamp((m.venL||0)+R_.tiron*(q.l0<0?q.l:-q.l*0.5),-R_.tope,R_.tope);} // mientras le sigan pegando no se endereza: antes se paraba tranquilo en plena ráfaga. Y cada tiro le pega un tirón, a un lado y al otro, que se pasa en 5 cuadros
      else if(m.venG||ya>V.cae+V.dura+V.vuelve)m.ven={t:0,g:m.venG,k:m.venG?1:(fierro?V.pocoFierro:V.poco)*Math.min(1,Fv/V.fuerte),l:Math.abs(x)>e.h*0.03?Math.sign(x):Math.random()<0.5?-1:1};
    }
    em("pec",lz*k);em("cue",lz*k);em("cab",-lz*k*0.8+(Math.random()-0.5)*k*1.2);em("lad",-lx*k*0.8);em("gir",-lx*k*0.6);em("peso",-k*J.hunde);
    const E=m.emp||(m.emp={x:{x:0,v:0},z:{x:0,v:0}}),q=k*J.cuerpo;for(const [r,v] of [[E.x,lz*q],[E.z,-lx*q]]){r.v+=v;r.x+=v*0.02;}
    const d=(RES.w.x-e.x)*-_c.z+(RES.w.z-e.z)*_c.x,al=Math.abs(d)>e.h*0.04?Math.sign(d):Math.random()<0.5?-1:1,u=k*F*J.frente.fuerza*(J.frente.pesa[e.jx]||1),vz=(_c.x*s+_c.z*c)*al*u*J.frente.cuerpo;E.z.v+=vz;E.z.x+=vz*0.02; // de frente, irse para atrás no se ve: además gira por el lado que recibió y se ladea. Crece al cuadrado del golpe: el revólver apenas lo mueve, el escopetazo sí
    m.cedeG=J.frente.pesa[e.jx]?1.5:1;if(hueso)cede(m,hueso,k,al*u);
  }
  // el hueso golpeado gira por donde lo empujó el tiro y arrastra a los dos de más abajo. Va encima de la animación: se saca antes de cada cuadro (repone) y se vuelve a poner después
  const J_=S.jefeCede.vence,tronco=m=>m.golT_||(m.golT_=new Set(["cuerpo","de","tra","hips","spine","chest"].map(k=>m.K&&m.K.h[k])));
  function cede(m,b,k,u=0){
    const H=m.golM.skeleton.bones,L=m.ced||(m.ced=[]);for(let n=0;n<3&&H.includes(b);n++,b=b.parent){
      if(J_[m.v]&&tronco(m).has(b))continue; // el tronco de los que se apoyan en los brazos no gira suelto: les despegaría las manos del piso. De eso se encarga vence
      _p.setFromMatrixPosition(b.matrixWorld);_q.copy(RES.w).sub(_p);const l=Math.max(0.35,_q.length());_q.cross(_c);if(_q.lengthSq()<0.01)_q.set(_c.z,0,-_c.x);_q.normalize();
      let r=L.find(r=>r.b===b);if(!r){if(L.length>8)continue;L.push(r={b,q:new THREE.Quaternion(),puesto:false,x:new THREE.Vector3(),v:new THREE.Vector3()});}
      const v=k*S.jefeCede.parte/l*[1,0.6,0.35][n];r.v.addScaledVector(_q,v);r.x.addScaledVector(_q,v*0.02);
      if(u&&n<2){const f=u*[1.1,0.5][n],J=S.jefeCede.frente;_q.copy(_c).multiplyScalar(J.ladea*f);_q.y+=J.gira*f;r.v.add(_q);r.x.addScaledVector(_q,0.02);} // la cadera no: levantaría un pie
    }
  }
  function repone(e){const L=e.zm&&e.zm.ced;if(L)for(const r of L)if(r.puesto){r.b.quaternion.copy(r.q);r.puesto=false;}}
  function cediendo(m,dt){
    for(let i=m.ced.length-1;i>=0;i--){const r=m.ced[i];for(let n=Math.max(1,Math.ceil(dt/0.02)),h=dt/n;n--;){r.v.addScaledVector(r.x,-100*h).multiplyScalar(1-7*h);r.x.addScaledVector(r.v,h);}
      const a=r.x.length();if(a<0.002&&r.v.length()<0.02){m.ced.splice(i,1);continue;}const G=S.jefeCede.giro*(m.cedeG||1);if(a>G)r.x.multiplyScalar(G/a);
      r.b.parent.getWorldQuaternion(_Q).invert();_q.copy(r.x).applyQuaternion(_Q);const g=_q.length();r.q.copy(r.b.quaternion);r.b.quaternion.premultiply(_Q.setFromAxisAngle(_q.divideScalar(g||1),g));r.puesto=true;}
  }
  // el cuerpo entero se va con el tiro y vuelve, apoyado en el piso (colgado de una pared, no)
  function empuja(e,dt){
    const m=e.zm,E=m&&m.emp;if(m&&m.ced&&m.ced.length)cediendo(m,dt);if(!E)return;const r=e.g.rotation,T=S.jefeCede.tope;if(e.ten&&e.ten.sup>1)E.x.x=E.x.v=E.z.x=E.z.v=0;
    if(r.order!=="YXZ")r.order="YXZ";for(const j of ["x","z"]){ariResorte(E[j],0,1.25,0.42,dt);r[j]=E[j].x=clamp(E[j].x,-T,T);}
  }
  // al que anda parado se le dobla la pierna que recibió el fierro: baja, se va sobre ese lado y el pecho compensa; los pies quedan donde estaban
  function flaquea(e,dt,P,I,k){const v=vence(e,dt);if(!v)return;const J=S.jefeCede.vence.pierna[k],l=e.zm.venL;P[I.ca]+=l*J.corre;P[I.ca+1]+=v*J.baja;P[I.cr+2]-=l*J.ladea;P[I.pe+2]-=l*J.pecho;P[I.pe]-=v*J.dobla;P[I.pe+1]-=l*J.gira;}
  // al que anda en los brazos se le vence el lado golpeado: cae sobre él, con las manos clavadas donde estaban, y se vuelve a parar. Devuelve cuánto (0 a 1); m.venL es lo mismo con el signo del lado
  function vence(e,dt){
    const m=e.zm,q=m.ven,J=S.jefeCede.vence;if(!q)return 0;q.t+=dt;
    if(!q.fin&&(e.ten||e.aho||e.ari||e.sud).acc!=="anda")q.k*=Math.exp(-12*dt); // empezó un ataque: el aviso manda
    const v=q.k*(1-ariSuave((q.t-J.cae-J.dura*(q.g||!e.ten&&!e.aho?1:J.corto))/J.vuelve)),r=1-Math.exp(-dt*2.5/J.cae);m.venV=(m.venV||0)+(v-(m.venV||0))*r;m.venL=(m.venL||0)+(v*q.l-(m.venL||0))*r;return m.venV;
  }
  function endereza(e){repone(e);if(e.zm)e.zm.ced=null;if(e.zm&&e.zm.emp){e.g.rotation.x=e.g.rotation.z=0;e.zm.emp=null;}}

  // el tiro que mata a un jefe: se le vence el lado golpeado (si estaba parado) y el cuerpo se le va, y desde ahí se derrumba. Antes se lo enderezaba de golpe y su caída partía tranquila, como si no le hubieran dado. false: no lo mató un golpe reciente
  function remata(e){
    const m=e.zm,R=m&&m.res,J=S.jefeCede.remate,l=Math.hypot(e.tiroX,e.tiroZ);if(!R||!(e.ten||e.aho||e.sud)||!(l>0)||performance.now()-(e.tiroT||-1e9)>400)return false;
    const c=Math.cos(e.g.rotation.y),s=Math.sin(e.g.rotation.y),x=e.tiroX/l,z=e.tiroZ/l,lx=x*c-z*s,lz=x*s+z*c,k=J.fuerza*(m.rem=clamp(e.tiroK/J.llena,J.leve,1)),q=(RES.w.x-e.x)*c-(RES.w.z-e.z)*s,la=Math.abs(q)>e.h*0.03?Math.sign(q):Math.random()<0.5?-1:1,em=(n,v)=>{if(R[n])R[n].v+=v;};
    em("pec",lz*k);em("cue",lz*k);em("cab",-lz*k);em("lad",-lx*k);em("peso",-k*0.3);
    if(!(e.ten&&e.ten.sup>1)){const E=m.emp||(m.emp={x:{x:0,v:0},z:{x:0,v:0}});E.x.v+=lz*k*J.cuerpo;E.z.v-=(lx+la*0.5)*k*J.cuerpo;}
    if(!e.sud&&!(m.baja>0.5))m.ven={t:0,g:true,fin:true,k:1,l:la};return true;
  }

  /* ---- partes que se sueltan ---- */
  const rama=(K,r)=>{const L=[];K.B[r].traverse(o=>{const i=K.B.indexOf(o);if(i>=0)L.push(i);});return L;};
  function corteDe(K,k,i){const C=CORTE[k];if(!C)return -1;for(let b=K.B[i];b&&b!==K.raiz;b=b.parent){const j=K.B.indexOf(b);if(j>=0&&C.c.includes(K.V.nom[j]))return K.sin&&K.sin.has(j)?-1:j;}return -1;}
  function vivo(e,m,K,i,w,dmg,filo){
    const r=corteDe(K,e.pes.k,i);if(r<0||!CORTE[e.pes.k].viva.includes(K.V.nom[r]))return;
    const q=K.golR||(K.golR={});q[r]=(q[r]||0)+w;if(q[r]<S.brazo||dmg<20&&!filo)return;
    suelta(K,m,r,_c,3,K.tinte?0.1648:pesTonoDe(e.id||0));pesOye(e,"cruje",1.4);pesOye(e,"grunido",1.2);
  }
  // corta por el hueso r: el cuerpo se queda sin esa rama y sale volando un trozo igual
  function suelta(K,m,r,d,f,tono){
    const V=K.V,L=rama(K,r),J=new THREE.Vector3().setFromMatrixPosition(K.B[r].matrixWorld),k=K.B[r].matrixWorld.getMaxScaleOnAxis();
    const H=m.her||(m.her=new Float32Array(GOLPE_N*4));_p.fromArray(V.ori[V.nom[r]]);hiere(H,GOLPE_N,_p,0.13,0.2); // el muñón, en los dos lados
    // punta: lo más lejos del corte que llega algún vértice de la rama
    const B=new THREE.Vector3().copy(J),G=porHueso(V.geo),A=V.geo.attributes.position,mt=matPes({...K,sin:null});let mx=0;
    for(const i of L){if(!G[i]||K.B[i].matrixWorld.getMaxScaleOnAxis()<k*0.1)continue;mt(i);for(let a=0;a<G[i].length;a+=5){_q.fromBufferAttribute(A,G[i][a]).applyMatrix4(_M);const l=_q.distanceTo(J);if(l>mx){mx=l;B.copy(_q);}}}
    if(mx<0.05)return;
    const c={V,tono,t:0,quieto:0,hunde:0,r,L,J:J.clone(),A:J.clone(),B,l:mx,Q:new THREE.Quaternion(),e:B.clone().sub(J).normalize(),M:L.map(i=>K.B[i].matrixWorld.clone()),D:new Float32Array(V.n*16),her:H.slice(),g:0.05+Math.min(0.06,mx*0.16)};
    pesTinte(c.D,0,V.n,K.tinte);
    const v=()=>(Math.random()-0.5)*1.6,q=1/60;c.vA=c.A.clone().sub(_q.set(d.x*f*0.7+v(),S.salta*(0.4+Math.random()*0.6),d.z*f*0.7+v()).multiplyScalar(q));c.vB=c.B.clone().sub(_q.set(d.x*f*1.2+v(),S.salta*(0.7+Math.random()*0.9),d.z*f*1.2+v()).multiplyScalar(q));
    trozos.push(c);if(trozos.length>S.trozos)trozos.shift();trozoHuesos(c);
    const M=K.sin||(K.sin=new Map());for(const i of L)M.set(i,r);
    chorros.push({K,r,t:1.6,n:0,d:d.clone()});SANGRE.salpica(J.x,J.y,J.z,d.x,0.6,d.z,1.8,CONFIG.sangre.oscura,1,{b:K.B[r],r:new THREE.Vector3()});pedazos(J,d,2,0.045,0);
  }
  // el Apretado del medio, arrancado de los otros dos (pesSeParte): carne viva en la cintura y en los costados, y sangra mientras cae
  function arranca(c,K,r){
    const H=c.her||(c.her=new Float32Array(GOLPE_N*4)),o=K.V.ori[r];for(const [x,y,q] of [[0,-0.06,0.24],[-0.17,0.12,0.15],[0.17,0.12,0.15]])hiere(H,GOLPE_N,_p.set(o[0]+x,o[1]+y,o[2]+0.05),q,0.3);
    chorros.push({K,r:K.V.idx[r],t:0.9,n:0,d:_c.clone(),c});
  }
  // recoge en el punto (x,y,z) el hueso i de la fila que empieza en o
  // ancla del chorro (SANGRE.salpica) en el hueso i de un cuerpo que cae: el cuerpo se movía y la sangre quedaba colgada en el aire
  const caido=(c,i,r)=>{const M=new THREE.Matrix4(),o=c.V.ori[c.V.nom[i]],b={matrixWorld:M,updateWorldMatrix(){const m=M.fromArray(c.D,i*16).elements;m[3]=m[7]=m[11]=0;m[15]=1;}};b.updateWorldMatrix();return{b,r:new THREE.Vector3(o[0],o[1],o[2]).add(r||_p.set(0,0,0))};}; // con la matriz con que se dibuja: la cabeza va pegada a otro hueso y no tiene punto propio. En la última fila va el tinte (pesTinte)
  const recoge=(D,o,i,x,y,z)=>{const a=o+i*16;for(let c=0;c<3;c++)for(let r=0;r<3;r++)D[a+c*4+r]=c===r?0.001:0;D[a+12]=x;D[a+13]=y;D[a+14]=z;};
  function mocho(D,o,K){for(const [i,r] of K.sin){const e=K.B[r].matrixWorld.elements;recoge(D,o,i,e[12],e[13],e[14]);}}
  function trozoHuesos(c){
    const V=c.V,x=c.A.x,y=c.A.y-c.hunde,z=c.A.z;for(let i=0;i<V.n;i++)recoge(c.D,0,i,x,y,z);
    _M.makeRotationFromQuaternion(c.Q).setPosition(x,y,z).multiply(_T.makeTranslation(-c.J.x,-c.J.y,-c.J.z));
    c.L.forEach((i,j)=>pesHuesoEn(c.D,i*16,_I.multiplyMatrices(_M,c.M[j]).elements,V.ori[V.nom[i]]));
  }
  // murió: si el último golpe fue fuerte y dio en una parte que se corta, la pierde. c: el cuerpo que cae (pesCae)
  function muere(e,c){
    const m=e.zm,K=m.K,u=m.ult;c.her=m.her;if(!S.activo)return;
    if(u&&performance.now()/1000-u.t<1&&!e.grande&&Math.random()<(u.dmg>=S.corta||u.filo?S.suerte:u.cab&&u.dmg>=S.cabeza?S.suerte*0.55:0)){
      const r=corteDe(K,e.pes.k,u.i);if(r>=0){suelta(K,m,r,u.d,3.5,c.tono);c.her=m.her;pesOye(e,"cruje",1.6);const q=chorros[chorros.length-1];if(q)q.c=c;}
    }
    c.sin=K.sin;
  }
  function mochoCaido(c){for(const [i,r] of c.sin)recoge(c.D,0,i,c.P[r*3],c.P[r*3+1]-c.hunde,c.P[r*3+2]);}

  /* ---- pedazos sueltos ---- carne (tipo 0) o, en los jefes, también costra y plástico (1); de una luz rota, vidrio y carcasa (2) */
  const NP=40,PZ=Array.from({length:NP},()=>({t:0,p:new THREE.Vector3(),v:new THREE.Vector3(),q:new THREE.Quaternion(),w:new THREE.Vector3(),s:new THREE.Vector3(),y:0}));let ip=0,hay=0,_0=new THREE.Matrix4().makeScale(0,0,0),mP=null;
  if(!SIN_DIBUJO){const g=new THREE.IcosahedronGeometry(1,2),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=0.85+0.4*Math.sin(x*5+y*3)*Math.cos(z*4-y*2)+0.28*Math.sin(x*11+z*7)*Math.cos(y*9+x*4);a.setXYZ(i,x*k,y*k+0.35*x*x-0.2*z*x,z*k);}g.computeVertexNormals();{const N=g.attributes.normal,P=new Map(),cl=i=>[a.getX(i),a.getY(i),a.getZ(i)].map(v=>v.toFixed(3)).join();for(let i=0;i<a.count;i++){const q=cl(i),s=P.get(q)||[0,0,0];s[0]+=N.getX(i);s[1]+=N.getY(i);s[2]+=N.getZ(i);P.set(q,s);}for(let i=0;i<a.count;i++)N.setXYZ(i,...P.get(cl(i)));}g.normalizeNormals(); // jirón de carne: torcido y disparejo, con la luz de su propia forma; lisa parecía un tomate, y con las caras planas, una piedra
    mP=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.42,metalness:0}),NP);mP.frustumCulled=false;mP.castShadow=true;mP.instanceMatrix.setUsage(THREE.DynamicDrawUsage);const c=new THREE.Color(0x4a1210);for(let i=0;i<NP;i++){mP.setMatrixAt(i,_0);mP.setColorAt(i,c);}scene.add(mP);}
  const _col=new THREE.Color();
  function pedazos(p,d,n,tam,tipo){
    for(let i=0;i<n;i++){const k=ip++%NP,b=PZ[k],r=()=>Math.random()-0.5,f=tipo?1.6:1;b.t=S.dura*(0.7+0.3*Math.random());b.p.copy(p);b.y=pesSueloDe(p.x+d.x*0.8,p.y,p.z+d.z*0.8);
      b.v.set(d.x*(1+Math.random()*2.5)*(i%3<2?1:-0.3)+r()*2.4*f,1+Math.random()*2.4*f,d.z*(1+Math.random()*2.5)*(i%3<2?1:-0.3)+r()*2.4*f);b.w.set(r()*18,r()*18,r()*18);b.q.setFromAxisAngle(_Z.set(0,1,0),Math.random()*6);
      const s=tam*(0.6+Math.random()*0.9);b.s.set(s*1.25,s*(0.3+Math.random()*0.25),s*(0.45+Math.random()*0.4));mP.setColorAt(k,_col.setHex(tipo===2?[0x5f6866,0x1d1d1c,0x7a7566,0x2a2622][i%4]:tipo&&i%3===0?0x57503f:Math.random()<0.25?0x4a231b:0x240707));}
    if(n){mP.instanceColor.needsUpdate=true;hay=1;}
  }

  /* ---- cada cuadro ---- */
  function trozoPaso(c){
    const q=1/60;let mov=0;
    for(const [p,v] of [[c.A,c.vA],[c.B,c.vB]]){const x=p.x,y=p.y,z=p.z;p.set(x+(x-v.x)*0.99,y+(y-v.y)*0.99-9.8*q*q,z+(z-v.z)*0.99);v.set(x,y,z);if(!pointInBox(x,y+0.08,z,0)&&pointInBox(p.x,y+0.08,p.z,0.03)){p.x=v.x=x;p.z=v.z=z;}}
    for(let k=0;k<3;k++){_q.copy(c.B).sub(c.A);const l=_q.length()||1e-6;_q.multiplyScalar((l-c.l)/l*0.5);c.A.add(_q);c.B.sub(_q);
      for(const [p,v] of [[c.A,c.vA],[c.B,c.vB]]){const s=c.piso+c.g;if(p.y<s){if(!c.toco){c.toco=1;SANGRE.salpica(p.x,s,p.z,p.x-v.x,0.2,p.z-v.z,0.9,CONFIG.sangre.oscura);}const vy=p.y-v.y;p.y=s;v.y=s+vy*0.25;v.x+=(p.x-v.x)*0.3;v.z+=(p.z-v.z)*0.3;}}}
    mov=Math.max(c.A.distanceTo(c.vA),c.B.distanceTo(c.vB));
    _q.copy(c.B).sub(c.A).normalize();c.Q.premultiply(_Q.setFromUnitVectors(c.e,_q));c.Q.normalize();c.e.copy(_q);return mov;
  }
  function upd(dt){
    for(let i=trozos.length-1;i>=0;i--){const c=trozos[i];c.t+=dt;
      if(!c.quieto){if((c.pT=(c.pT||0)-dt)<=0){c.pT=0.08;c.piso=pesSueloDe(c.A.x,Math.max(c.A.y,c.B.y),c.A.z);}c.ac=Math.min((c.ac||0)+dt,3/60);let m=1;while(c.ac>=1/60){c.ac-=1/60;m=trozoPaso(c);}trozoHuesos(c);if(c.t>4||c.t>0.8&&m<0.0015)c.quieto=1;}
      else if(c.t>S.dura){c.hunde=(c.t-S.dura)*0.12;trozoHuesos(c);if(c.t>S.dura+2)trozos.splice(i,1);}}
    empapa(dt);for(let i=chorros.length-1;i>=0;i--){const c=chorros[i];c.t-=dt;if(c.e){if((c.n-=dt)<=0){c.n=(0.05+0.12*Math.random())*(c.M?S.mana.cada:1);if(c.M&&!c.M.parent||c.e.hp<=0||!(c.mat||matJefe(c.M))(c.i))c.t=0;else{_p.copy(c.r).applyMatrix4(_M);const l=0.5+0.5*Math.sin(c.t*9);SANGRE.chorrea(_p.x,_p.y,_p.z,-c.d.x*(0.5+l),-c.d.z*(0.5+l),c.k,c.M?S.mana.grueso:1);}}}else if((c.n-=dt)<=0){c.n=0.16;const P=c.c&&c.c.P;if(P)_p.set(P[c.r*3],P[c.r*3+1],P[c.r*3+2]);else _p.setFromMatrixPosition(c.K.B[c.r].matrixWorld);SANGRE.salpica(_p.x,_p.y,_p.z,c.d.x*0.5+Math.random()-0.5,1,c.d.z*0.5+Math.random()-0.5,0.5*Math.max(0.3,c.t/1.6),CONFIG.sangre.oscura,1,P?caido(c.c,c.r):{b:c.K.B[c.r],r:new THREE.Vector3()});}if(c.t<=0)chorros.splice(i,1);}
    // malheridas: van dejando gotas en el suelo
    if((gotea-=dt)<=0){gotea=0.35;const L=enemies.filter(e=>e.pes&&e.zm.her&&!e.grande&&e.hp>0&&e.hp<e.max*0.55&&e.g.visible&&e.zm.va>0.3&&Math.hypot(e.x-camera.position.x,e.z-camera.position.z)<28);if(L.length){const e=L[Math.random()*L.length|0];SANGRE.gotea(e.x+(Math.random()-0.5)*0.4,e.y+(e.air||0)+0.3,e.z+(Math.random()-0.5)*0.4,0.1+Math.random()*0.16,CONFIG.sangre.oscura);}}
    if(hay){hay=0;for(let i=0;i<NP;i++){const b=PZ[i];if(!(b.t>0))continue;b.t-=dt;hay=1;
        if(b.p.y>b.y+b.s.y*0.6||b.v.y>0){b.v.y-=9.8*dt;b.p.addScaledVector(b.v,dt);const a=b.w.length();if(a>0.01)b.q.premultiply(_Q.setFromAxisAngle(_Z.copy(b.w).divideScalar(a),a*dt));if(b.p.y<=b.y+b.s.y*0.6){b.p.y=b.y+b.s.y*0.6;if(b.v.y<-1.6){b.v.y*=-0.28;b.v.x*=0.5;b.v.z*=0.5;b.w.multiplyScalar(0.5);}else b.v.y=0;}}
        const k=clamp(b.t/0.8,0,1)*clamp((b.p.distanceTo(camera.position)-0.5)/1.2,0,1);mP.setMatrixAt(i,k>0?_M.compose(b.p,b.q,_p.copy(b.s).multiplyScalar(k)):_0);}
      mP.instanceMatrix.needsUpdate=true;}
  }
  return {da,desgarra,caido,rebota,empuja,vence,flaquea,repone,endereza,remata,pose,mano,coja,traspie,muere,arranca,mocho,mochoCaido,upd,trozos,pedazos,_:{PZ,CORTE,RES,suelta,corteDe}};
})();

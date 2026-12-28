/* Metrorunners · js/core/haces.js — aire con volumen: el polvo y la niebla tóxica se ven donde los cruza la luz.
   Una pasada a media resolución suma, a lo largo de la mirada y hasta lo primero que tapa:
   · sol y luna, a pasos, preguntando en cada uno a los mapas de sombra (render.js, sombras.js) si ahí llega la luz: salen rayos entre edificios y por ventanas
   · la linterna, un cono que se corta donde choca (17 rayos contra las cajas del lugar): no atraviesa muros
   · faroles, fuegos, bengalas y ampolletas: la cuenta exacta del halo de cada luz de punto, sin pasos ni ruido
   La mezcla con la imagen la hace matFinal (postproceso.js). Números en CONFIG.mundo.aire; el jugador lo sube o baja en el panel (T). Solo dibujo.
   Script clásico: comparte el ámbito global con los demás js/ y va después de contacto.js. */
"use strict";
const AIRE=CONFIG.mundo.aire,AIRE_P=8,AIRE_R=17; // AIRE_R: 1 rayo al centro y dos anillos de 8
const v3s=n=>Array.from({length:n},()=>new THREE.Vector3());
const matAire=new THREE.ShaderMaterial({defines:{NS:16,NL:10,NP:AIRE_P},uniforms:{
  tD:{value:null},pInv:{value:new THREE.Matrix4()},camW:{value:new THREE.Matrix4()},ojo:{value:new THREE.Vector3()},viento:{value:new THREE.Vector3()},
  sA:{value:null},sB:{value:null},mA:{value:new THREE.Matrix4()},mB:{value:new THREE.Matrix4()},solD:{value:new THREE.Vector3(0,1,0)},solC:{value:new THREE.Vector3()},
  pP:{value:Array.from({length:AIRE_P},()=>new THREE.Vector4(0,0,0,1))},pC:{value:v3s(AIRE_P)},nP:{value:0},
  lO:{value:new THREE.Vector3()},lD:{value:new THREE.Vector3(0,0,-1)},lU:{value:new THREE.Vector3(1,0,0)},lV:{value:new THREE.Vector3(0,1,0)},lC:{value:new THREE.Vector3()},
  lK:{value:new THREE.Vector3(0.8,0.9,30)},lR:{value:new Float32Array(AIRE_R)}
},vertexShader:PV,fragmentShader:"precision highp sampler2DShadow;\n"+AO_GLSL+`uniform mat4 camW,mA,mB;uniform vec3 ojo,viento,solD,solC,pC[NP],lO,lD,lU,lV,lC,lK;uniform vec4 pP[NP];uniform int nP;uniform float lR[17];uniform sampler2DShadow sA,sB;
float aH(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float aN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(aH(i),aH(i+vec3(1,0,0)),f.x),mix(aH(i+vec3(0,1,0)),aH(i+vec3(1,1,0)),f.x),f.y),mix(mix(aH(i+vec3(0,0,1)),aH(i+vec3(1,0,1)),f.x),mix(aH(i+vec3(0,1,1)),aH(i+vec3(1,1,1)),f.x),f.y),f.z);}
float polvo(vec3 p){return .35+1.3*aN((p+viento)*.42);}               // jirones de unos 2 m que arrastra el viento; en promedio, 1
float fino(vec3 p){return polvo(p)*(.6+.8*aN((p+viento*1.7)*1.9));}    // de cerca, además, volutas de medio metro
// ¿llega el sol a este punto? La sombra fina manda en su recuadro y, al borde, la toma la de la ciudad; más allá se da por alumbrado
float sol(vec3 p){vec3 a=(mA*vec4(p,1.)).xyz,b=(mB*vec4(p,1.)).xyz;vec2 q=abs(a.xy-.5)*2.,w=abs(b.xy-.5)*2.;float k=smoothstep(.88,.98,max(q.x,q.y)),j=smoothstep(.9,1.,max(w.x,w.y));
  float l=1.;if(j<1.&&b.z<1.)l=mix(texture(sB,vec3(b.xy,b.z-.0009)),1.,j);if(k<1.&&a.z<1.)l=mix(texture(sA,vec3(a.xy,a.z-.0006)),l,k);return l;}
float hasta(vec2 q){float r=clamp(length(q),0.,1.)*2.,a=fract(atan(q.y,q.x)/6.2831853+1.)*8.;int i=int(a)%8,j=(i+1)%8;float f=fract(a),u=mix(lR[1+i],lR[1+j],f);
  return r<1.?mix(lR[0],u,r):mix(u,mix(lR[9+i],lR[9+j],f),r-1.);}
void main(){float z=textureLod(tD,vUv,0.).x;vec4 h=pInv*vec4(vUv*2.-1.,z*2.-1.,1.);vec3 V=h.xyz/h.w;float L=z>=.99999?400.:length(V);
  vec3 d=mat3(camW)*normalize(V),s=vec3(0.);float r=ruidoPx(gl_FragCoord.xy);
  if(solC.r+solC.g+solC.b>0.){float T=min(L,${AIRE.alcance.toFixed(1)}),c=dot(d,solD),g=.55,f=.16+.84*(1.-g*g)/pow(1.+g*g-2.*g*c,1.5)*.28,a=0.,t0=0.;
    for(int i=0;i<NS;i++){float x=(float(i)+1.)/float(NS),t1=T*x*sqrt(x),t=mix(t0,t1,r);vec3 p=ojo+d*t;a+=(t1-t0)*sol(p)*polvo(p)*exp(-t*.014-max(p.y-ojo.y,0.)*.03);t0=t1;}
    s+=solC*f*a;}
  if(lC.r>0.){ // tramo de la mirada que pasa por dentro del cono: el primer signo de a dice si corta un lado o los dos
    float c2=lK.x*lK.x,dv=dot(d,lD),cv=-dot(lO,lD),a=dv*dv-c2,b=2.*(dv*cv+dot(d,lO)*c2),c=cv*cv-dot(lO,lO)*c2,D=b*b-4.*a*c,t0=1.,t1=0.;
    if(abs(a)<1e-5)a=a<0.?-1e-5:1e-5;
    if(D>=0.){D=sqrt(D);float u=(-b-D)/(2.*a),v=(-b+D)/(2.*a),lo=min(u,v),hi=max(u,v);if(a<0.){t0=lo;t1=hi;}else if(dv>0.){t0=hi;t1=1e4;}else{t0=-1e4;t1=lo;}}
    float R=lK.z,m=dot(d,lO),q=R*R-dot(lO,lO)+m*m;if(q<=0.)t1=-1.;else{q=sqrt(q);t0=max(t0,m-q);t1=min(t1,m+q);}
    t0=max(t0,.25);t1=min(t1,L);
    if(t1>t0&&dot(d*(t0+t1)*.5-lO,lD)>0.){float e=0.,k=pow(t1/t0,1./float(NL)),ta=t0; // pasos cada vez más largos: el detalle, cerca del ojo
      for(int i=0;i<NL;i++){float tb=ta*k,t=mix(ta,tb,r);vec3 p=d*t-lO;float l=length(p);vec3 w=p/max(l,.001);float co=dot(w,lD);
        vec2 uv=vec2(dot(w,lU),dot(w,lV))/max(sqrt(1.-c2),.01);float x=hasta(uv);
        e+=(tb-ta)*smoothstep(lK.x,lK.y,co)*(1.-smoothstep(x-.1,x+.35,l))*(1.-smoothstep(R*.55,R,l))*smoothstep(.3,2.2,t)*fino(ojo+d*t)/(.8+l*sqrt(l)*.32);ta=tb;}
      s+=lC*e;}}
  for(int i=0;i<NP;i++){if(i>=nP)break;vec3 c=pP[i].xyz;float R=pP[i].w,tc=dot(c,d),h2=max(dot(c,c)-tc*tc,0.),q=R*R-h2;if(q<=0.)continue;q=sqrt(q);
    float a=max(tc-q,0.),b=min(tc+q,L);if(b<=a)continue;float H=sqrt(h2+.12);
    s+=pC[i]*max((atan((b-tc)/H)-atan((a-tc)/H))/H-(b-a)/(R*R),0.)*polvo(ojo+d*clamp(tc,a,b));} // 1/r² a lo largo del rayo, llegando a cero justo en el alcance de la luz
  gl_FragColor=vec4(min(s,vec3(4.)),1.);}`});
// lleva lo hecho a media resolución al tamaño de la imagen sin que se derrame por los bordes: cada vecino pesa según lo parecida que es su profundidad
const SUBE_GLSL=`uniform sampler2D tD;uniform vec2 rm,cf; // rm: tamaño a media resolución · cf: cerca y lejos de la cámara
float zl(vec2 u){float z=textureLod(tD,u,0.).x;return cf.x*cf.y/(cf.y-z*(cf.y-cf.x));}
void vecinos(vec2 uv,out vec2 u[4],out vec4 w){vec2 p=uv*rm-.5,i=floor(p),f=p-i;float z=zl(uv);w=vec4((1.-f.x)*(1.-f.y),f.x*(1.-f.y),(1.-f.x)*f.y,f.x*f.y)+.02;
  for(int k=0;k<4;k++){u[k]=clamp((i+vec2(k%2,k/2)+.5)/rm,.5/rm,1.-.5/rm);w[k]/=.0004+abs(zl(u[k])-z)/max(z,.05);}w/=w.x+w.y+w.z+w.w;}
`;

/* ---- lo que cambia en cada cuadro ---- */
const AIRE_L=new Map(); // luces de punto de cada escena; se vuelven a juntar cada 2 s
function airePuntos(esc){const t=performance.now();let e=AIRE_L.get(esc);if(!e||t>e.t){if(!e)AIRE_L.set(esc,e={L:[],t:0});e.L.length=0;e.t=t+2000;esc.traverse(o=>{if(o.isPointLight)e.L.push(o);});}return e.L;}
const AIRE_V=new WeakMap(); // qué tanto se ve cada luz desde la cámara (suavizado): el halo no atraviesa muros
const _hzO=new THREE.Vector3(),_hzP=new THREE.Vector3(),aireLin=c=>c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4;
const aireColor=(v,c,k)=>v.set(aireLin(c.r)*k,aireLin(c.g)*k,aireLin(c.b)*k);
const aireVa=()=>!!qCfg().aire&&POSTFX.aire>0;
function airePrepara(esc,dt,metro){const U=matAire.uniforms,ci=metro?1:typeof luzInt==="number"?luzInt:0,O=camera.getWorldPosition(U.ojo.value),t=tAmb;_hzO.copy(O);
  U.camW.value.copy(camera.matrixWorld);U.pInv.value.copy(camera.projectionMatrixInverse);U.viento.value.set((t*0.35)%2000,-(t*0.06)%2000,(t*0.17)%2000);
  // la bruma de la noche (brumaNoche) no cuenta: con ella el haz de la linterna era un disco gris que tapaba la calle
  // tormenta, amanecer y la niebla del Sudario ya espesan la bruma: aquí espesan también lo que se ve en la luz
  const espeso=metro?AIRE.metro:lerp(AIRE.calle*clamp(Math.sqrt(Math.max(0,scene.fog.density-CONFIG.cielo.luz.brumaNoche*CICLO.estado.noche*(1-ci))/CONFIG.mundo.densidadNiebla),0.8,2.4),AIRE.interior,ci);
  // sol y luna: adentro la luz pareja del sol está casi apagada (updZone), pero la que entra por la ventana sigue siendo la de afuera
  const E=CICLO.estado,mA=sunL.castShadow&&sunL.shadow.map?.depthTexture,mB=sunF.castShadow&&sunF.shadow.map?.depthTexture,hay=!metro&&renderer.shadowMap.enabled&&mA&&mB;
  if(hay){U.sA.value=mA;U.sB.value=mB;U.mA.value.copy(sunL.shadow.matrix);U.mB.value.copy(sunF.shadow.matrix);U.solD.value.copy(LUZ_DIR).normalize();
    const adentro=CONFIG.cielo.luz.solDia*E.dia*E.fuerza*AIRE.ventana;aireColor(U.solC.value,sunL.color,lerp(sunL.intensity,adentro,ci)*lerp(AIRE.luna,AIRE.sol,E.dia)*espeso);}
  else U.solC.value.set(0,0,0);
  // linterna
  const l=LINT.luz,cos=Math.cos(l.angle);
  if(l.intensity>0){const D=U.lD.value.copy(LINT.dir).normalize(),A=U.lU.value.set(-D.z,0,D.x),B=U.lV.value,s=Math.sin(l.angle),R=AIRE.linternaLargo;
    if(A.lengthSq()<1e-6)A.set(1,0,0);A.normalize();B.crossVectors(A,D).normalize();U.lO.value.copy(l.position).sub(O);U.lK.value.set(cos,Math.cos(l.angle*(1-l.penumbra)),R);
    aireColor(U.lC.value,l.color,l.intensity*lerp(AIRE.linterna,AIRE.linternaNoche,metro?0:CICLO.estado.noche)*espeso);const T=U.lR.value,p=l.position;
    for(let i=0;i<AIRE_R;i++){const q=i?(i<9?0.5:0.97)*s:0,a=(i-1)%8*Math.PI/4,u=Math.cos(a)*q,v=Math.sin(a)*q,w=Math.sqrt(1-q*q);
      T[i]=rayoMuro(p.x,p.y,p.z,D.x*w+A.x*u+B.x*v,D.y*w+A.y*u+B.y*v,D.z*w+A.z*u+B.z*v,R);}}
  else U.lC.value.set(0,0,0);
  // las 8 luces de punto más cercanas; la 9.ª dice dónde la última llega a cero, para que ninguna aparezca de golpe
  const L=[];for(const p of airePuntos(esc)){if(p.intensity<=0.001||p.parent===pluces||!p.visible)continue;p.getWorldPosition(_hzP);const R=Math.min(p.distance||40,AIRE.halo),d=Math.max(0,_hzP.distanceTo(O)-R);if(d<AIRE.alcance)L.push({p,d,R,x:_hzP.x,y:_hzP.y,z:_hzP.z});}
  L.sort((a,b)=>a.d-b.d);const tope=L.length>AIRE_P?Math.max(L[AIRE_P].d,0.01):AIRE.alcance;let n=0;const punto=THREE.LUZ?THREE.LUZ.punto:1;
  for(const q of L.slice(0,AIRE_P)){let v=AIRE_V.get(q.p);const x=q.x-O.x,y=q.y-O.y,z=q.z-O.z,m=Math.hypot(x,y,z)||1;
    if(!v)AIRE_V.set(q.p,v={k:-1,x:q.x,z:q.z});if(Math.hypot(v.x-q.x,v.z-q.z)>2)v.k=0;v.x=q.x;v.z=q.z; // la luz se mudó de farol: parte de cero. Una bengala que se mueve, no
    const ve=m<0.6||rayoMuro(O.x,O.y,O.z,x/m,y/m,z/m,m)>m-0.6?1:AIRE.tapada;v.k=v.k<0?ve:v.k+(ve-v.k)*Math.min(1,5*dt);
    U.pP.value[n].set(x,y,z,q.R);aireColor(U.pC.value[n],q.p.color,q.p.intensity*punto*AIRE.punto*espeso*v.k*clamp((tope-q.d)/(tope*0.25),0,1));n++;}
  U.nP.value=n;}

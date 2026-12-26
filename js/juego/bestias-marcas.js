/* Metrorunners · js/juego/bestias-marcas.js — lo que avisan y lo que levantan La Prometida y El Portón: el suelo que se quiebra, ondas, hojas de hueso, púas y polvo.
   Cada peligro llega como una lista corta (V.H; las letras están en besPeligro) y se dibuja con la misma cuenta que usa la pelea para pegar (bestia-pelea.js). Aquí nada hace daño.
   Nada pinta el piso: se triza en placas grandes, bota polvo por el borde y crece la sombra de lo que cae (mismo criterio que avisos-piso.js). Lo claro es siempre lo seguro.
   Todo sigue el relieve: el suelo del Templo (BES_S.G) va en una textura y cada vértice toma de ahí su alto.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const BEQ={polvo:900,losas:260,tablas:168,puas:{pelo:180,rezo:240},brasa:"#ffb070",frio:"#c3cddb",hueco:"#ffe6c2"} // brasa y frio: lo que se cuela por las grietas · hueco: por dónde se pasa;
let BMR=null; // se arma una vez, antes de compilar
const _bmM=new THREE.Matrix4(),_bmQ=new THREE.Quaternion(),_bmE=new THREE.Euler(),_bmA=new THREE.Vector3(),_bmB=new THREE.Vector3();
const besSua=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};

/* ---- piezas ---- */
const BES_VS=`uniform sampler2D alt;uniform vec4 org;uniform float piso;varying vec2 u,vW;varying float vD;
float suelo(vec2 p){return piso>-90.?piso:texture2D(alt,(p-org.xy)/org.zw).r;}`;
const BES_FS=()=>`varying vec2 u,vW;varying float vD;uniform float piso;uniform vec3 fogC,uLuz;uniform float fogD,uT;${AVP_RUIDO}
vec4 bruma(vec4 c){if(piso>50.&&(vW.x<-796.||vW.x>-777.||vW.y<14.9||vW.y>45.1))discard;float f=exp(-fogD*fogD*vD*vD);return vec4(mix(fogC,c.rgb,f),c.a*mix(.25,1.,f));}
vec3 tierra(float n){return pow(vec3(.66,.61,.53)*(.72+.55*n)*(uLuz*.85+.24),vec3(2.2));}`;
const besU=o=>({alt:BMR.alt,org:BMR.org,fogC:BMR.fogL,fogD:GFU.fogD,uLuz:BMR.luz,uT:BMR.uT,piso:{value:-99},...o});
// q: 0 el suelo se quiebra en redondo · 1 grieta larga · 2 soplido en abanico · 3 sombra de un pie que viene bajando · 4 la luz de por dónde se pasa
const besMarca=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  uniforms:besU({k:{value:0},f:{value:0},c:{value:new THREE.Color(BEQ.brasa)},r:{value:5},q:{value:0},ab:{value:1},cae:{value:0}}),
  vertexShader:BES_VS+"void main(){u=uv*2.-1.;vec4 w=modelMatrix*vec4(position,1.);vW=w.xz;w.y=suelo(w.xz)+position.y+.10;vec4 m=viewMatrix*w;vD=-m.z;gl_Position=projectionMatrix*m;}",
  fragmentShader:"uniform float k,f,r,q,ab,cae;uniform vec3 c;"+BES_FS()+`
void main(){float a=0.,a2=0.,px=length(fwidth(vW))*.6;vec3 o=vec3(0.),br=vec3(0.);float n=no(vW*.55),n2=no(vW*2.3),n3=no(vW*7.);
if(q<.5||q>1.5&&q<2.5){float d0=length(u),av=d0,d=(1.-d0)*r;if(q>1.5){float an=abs(atan(u.x,u.y));d=min(d,d0*r*sin(ab*.5-min(an,ab*.5+1.5)));}if(d<-.1)discard;
float D=d+(n-.5)*min(1.5,r*.2)+(n2-.5)*.4,en=smoothstep(0.,.35,D),va=smoothstep(k*1.3+.03,k*1.3-.20,av+(n-.5)*.3);
if(q<.5){float es=clamp(r*.055,.24,.6);vec3 P=placa(vW*(.40/es*.5)+(n2-.5)*.16),Q=placa(vW*(1.1/es*.5)+7.);float e=P.x*es/.2,e2=Q.x*es/.55,h=h1(P.yz),w=(.03+.15*k)*es*2.*(.35+1.3*n2*n3)*va,cr=smoothstep(w+.05+px,w*.6-px*.4,e)*step(.01,w)*en*min(1.,w*1.6/px);
float w2=.05*es*2.*k*va*step(.4,h);cr=max(cr,smoothstep(w2+.035+px,w2*.5-px*.4,e2)*step(.01,w2)*en*.75*min(1.,w2*1.3/px));
float wb=(.10+.16*k)*es*2.*(.3+1.2*n2),bo=smoothstep(wb+.06+px,wb*.5,abs(D-.35))*smoothstep(0.,.10,k);cr=max(cr,bo);
float la=max(smoothstep(.5,.06,e)*va*en*.6,smoothstep(1.6,.1,abs(D-.35))*smoothstep(0.,.1,k)*(.35+.75*n3));float so=cae*smoothstep(0.,mix(.95,.18,k),1.-av)*(.26+.58*k)+f*.22*en;
a=clamp(max(la*(.45+.40*k),en*va*(.10+.12*h)),0.,.85);o=tierra(n3);a=max(a,so);o=mix(o,vec3(.004),clamp(so*1.2,0.,1.));o=mix(o,vec3(.004,.0035,.003),cr);a=max(a,cr*.97);
br=c*smoothstep(w*.7,w*.1,e)*step(.03,w)*en*smoothstep(.55,1.,k)*smoothstep(.40,.8,no(vW*.31))*(.8+.2*sin(uT*9.+h*20.));a2=.55+.6*f;}
else{float s=no(vec2(atan(u.x,u.y)*17.,d0*r*.30-uT*(3.+9.*k)))*.6+no(vec2(atan(u.x,u.y)*41.,d0*r*.8-uT*(6.+14.*k)))*.4;a=(.08+.62*k)*smoothstep(.35-.1*k,.85,s)*en+smoothstep(1.4,.1,abs(D-.3))*(.12+.3*k)*n3;o=tierra(s);}}
else if(q<1.5){float s=u.x*.5+.5,m=s*r,z=(no(vec2(m*.16,3.))-.5)*.9+(no(vec2(m*.55,9.))-.5)*.34+(n3-.5)*.05,d=abs(u.y-z*smoothstep(0.,.12,s)),pu=smoothstep(k*1.5+.01,k*1.5-.06,s)*smoothstep(1.,.9,s+(n2-.5)*.08)*smoothstep(0.,.03,s+(n2-.5)*.03),w=(.03+.20*k*(1.-s*.55))*(.55+.9*n2);
vec3 P=placa(vW*.62+(n3-.5)*.1);float e=P.x/.62,wf=(.02+.09*k)*(.4+1.2*n3),fi=smoothstep(wf+px,wf*.4,e)*smoothstep(.95,.30,abs(u.y)+(n-.5)*.5)*min(1.,wf*1.5/px);
float cr=max(smoothstep(w+.03,w*.75,d),fi*.85)*pu;o=mix(tierra(n3),vec3(.004,.0035,.003),cr);a=max(cr*.97,(smoothstep(w+.34,w,d)*.6+.16*k*smoothstep(1.,.6,abs(u.y)))*pu*(.35+.9*n3));br=c*smoothstep(w*.5,0.,d)*pu*smoothstep(.45,1.,k)*(.3+.6*n2);a2=.7;}
else if(q<3.5){float d=length(u);if(d>1.)discard;a=smoothstep(1.,mix(.75,.25,k),d+(n2-.5)*.08)*.62*k;o=vec3(.003);}
else{float d=length(u);if(d>1.)discard;br=c*smoothstep(1.,.1,d)*(.55+.6*n2)*(.8+.2*sin(uT*3.));a2=.5;}
vec4 z=bruma(vec4(o,clamp(a,0.,.97)));gl_FragColor=vec4(z.rgb*z.a+br*a2*exp(-fogD*fogD*vD*vD),z.a);}`});
// onda: el polvo que levanta; las losas que empuja van aparte (besLosas) no se mete dentro de los edificios
const besOnda=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:besU({r:{value:1},t:{value:0},al:{value:1},alto:{value:1}}),
  vertexShader:"uniform float alto;varying float vT;"+BES_VS+"void main(){u=uv;vec4 w=modelMatrix*vec4(position.x,0.,position.z,1.);vW=w.xz;vT=texture2D(alt,(w.xz-org.xy)/org.zw).g;w.y=suelo(w.xz)-.15+position.y*alto;vec4 m=viewMatrix*w;vD=-m.z;gl_Position=projectionMatrix*m;}",
  fragmentShader:"uniform float r,t,al,alto;varying float vT;"+BES_FS()+`
void main(){if(vT>.5)discard;float s=u.x*6.2832*r,g=no(vec2(s*.5,u.y*2.-t*3.))*.6+no(vec2(s*1.4,u.y*5.-t*5.))*.4,a=smoothstep(1.,.15,u.y+(g-.5)*.9)*(.55+.45*smoothstep(.3,0.,u.y));vec3 o=tierra(g);
gl_FragColor=bruma(vec4(o,a*al));}`});
// colmillo o costilla: redondo, torcido, con nudos y punta
function besTabla(){
  const N=11,M=9,p=[],u=[],ix=[];for(let i=0;i<=N;i++){const y=i/N,w=.5*Math.pow(1-y,.62)*(1+.13*Math.sin(y*17)+.08*Math.sin(y*41+1))+(i===N?0:.03),cx=Math.sin(y*2.6)*.24-y*y*.34,cz=y*y*1.5-.12*Math.sin(y*6);for(let k=0;k<=M;k++){const a=k/M*6.2832,q=1+.10*Math.sin(a*3+y*4);p.push(cx+Math.sin(a)*w*q,y,cz+Math.cos(a)*w*q);u.push(k/M*1.4,y*4.5);}}
  for(let i=0;i<N;i++)for(let k=0;k<M;k++){const a=i*(M+1)+k,b=a+M+1;ix.push(a,a+1,b,a+1,b+1,b);}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g;
}
// el hueso sale de la baldosa de hueso del cuerpo: relieve en rojo y verde, alto en azul
function besHueso(){
  const T=BES_DET.value,n=T.image.width,s=n/512,A=new Uint8Array(512*512*4),B=new Uint8Array(512*512*4),I=T.image.data,b=2*n*n*4;
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){const q=b+((y*s|0)*n+(x*s|0))*4,i=(y*512+x)*4,h=I[q+2]/255;A[i]=70+185*h;A[i+1]=58+190*h;A[i+2]=42+190*h;B[i]=I[q];B[i+1]=I[q+1];B[i+2]=235;A[i+3]=B[i+3]=255;}
  const t=d=>{const t=new THREE.DataTexture(d,512,512);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t;},map=t(A);map.colorSpace=THREE.SRGBColorSpace;
  const m=new THREE.MeshStandardMaterial({color:"#d9c7a4",roughness:.62,map,normalMap:t(B)});m.normalScale.set(1.6,1.6);return m;
}
function besMarcas(){
  if(BMR)return;const T=BES_T,n=T.w*T.h,G=new THREE.Group();G.name="bestias_marcas";BMR={G,alt:{value:null},org:{value:new THREE.Vector4(T.x0,T.z0,T.w,T.h)},fogL:{value:new THREE.Color()},luz:{value:new THREE.Color(.5,.5,.5)},uT:{value:0},puas:[],t:0,mar:0};
  const D=new Uint16Array(n*2),H=THREE.DataUtils.toHalfFloat;for(let k=0;k<n;k++){D[k*2]=H(BES_S.G[k]);D[k*2+1]=H(BES_S.A[k]-BES_S.G[k]>2.4?1:0);}
  const t=BMR.alt.value=new THREE.DataTexture(D,T.w,T.h,THREE.RGFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
  const plano=new THREE.PlaneGeometry(2,2,28,28).rotateX(-Math.PI/2),larga=new THREE.PlaneGeometry(1,1,40,2).translate(.5,0,0).rotateX(-Math.PI/2),cil=new THREE.CylinderGeometry(1,1,1,160,3,true).translate(0,.5,0);
  const pila=crea=>{const L=[],saca=()=>{let o=L.find(x=>!x.visible);if(!o){o=crea();o.frustumCulled=false;L.push(o);G.add(o);}o.visible=true;return o;};saca().visible=false;return{L,saca,limpia(){for(const o of L)o.visible=false;}};};
  const mk=(g,q)=>()=>{const o=new THREE.Mesh(g,besMarca());o.material.uniforms.q.value=q;o.renderOrder=2;return o;};
  BMR.cir=pila(mk(plano,0));BMR.gri=pila(mk(larga,1));BMR.con=pila(mk(plano,2));BMR.ani=pila(()=>{const o=new THREE.Mesh(cil,besOnda());o.renderOrder=3;return o;});
  BMR.los=pila(()=>{const n=BEQ.losas,o=new THREE.InstancedMesh(avpRoca(),new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x0b0a08,flatShading:true}),n),q=new THREE.Color();o.castShadow=o.receiveShadow=true;for(let i=0;i<n;i++)o.setColorAt(i,q.setHex(i%3?0x9a8c70:0x6f675a).multiplyScalar(.75+.45*Math.random()));return o;});
  const hu=besHueso(),tabla=besTabla();BMR.pue=pila(()=>{const o=new THREE.InstancedMesh(tabla,hu,BEQ.tablas);o.castShadow=o.receiveShadow=true;return o;});
  const punta=new THREE.ConeGeometry(.5,1,7).translate(0,.5,0);BMR.PU={pelo:new THREE.InstancedMesh(punta,new THREE.MeshStandardMaterial({color:"#0c090a",roughness:.35}),BEQ.puas.pelo),rezo:new THREE.InstancedMesh(tabla,hu,BEQ.puas.rezo)};
  for(const k in BMR.PU){const o=BMR.PU[k];o.frustumCulled=false;o.castShadow=true;o.count=0;o.visible=false;G.add(o);}
  // polvo: motas grandes que se abren y se apagan
  const N=BEQ.polvo,g=new THREE.BufferGeometry();BMR.pp=new Float32Array(N*3).fill(-999);BMR.pq=new Float32Array(N*2);g.setAttribute("position",new THREE.BufferAttribute(BMR.pp,3));g.setAttribute("q",new THREE.BufferAttribute(BMR.pq,2));
  BMR.pol=Array.from({length:N},()=>({t:9,d:1,r:1,x:0,y:0,z:0}));BMR.ip=0;
  BMR.pt=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{m:{value:glowTex},h:{value:800},fogC:BMR.fogL,fogD:GFU.fogD},
    vertexShader:"attribute vec2 q;varying float a,vD,vG;uniform float h;void main(){a=q.y;vec4 p=modelViewMatrix*vec4(position,1.);vD=-p.z;vG=fract(position.x*.37+position.z*.73);gl_Position=projectionMatrix*p;gl_PointSize=min(q.x*h/max(.5,-p.z),700.);}",
    fragmentShader:"uniform float fogD;uniform vec3 fogC;varying float a,vD,vG;void main(){vec2 c=gl_PointCoord-.5;float d=length(c)*2.,w=sin(atan(c.y,c.x)*3.+vG*40.)*.12+sin(atan(c.y,c.x)*7.+vG*90.)*.06,k=smoothstep(1.,.15,d+w);if(k*a<.004)discard;float f=exp(-fogD*fogD*vD*vD);gl_FragColor=vec4(mix(fogC,fogC*mix(.8,1.25,vG)*(1.1-.4*gl_PointCoord.y),f),k*a);}"}));
  BMR.pt.frustumCulled=false;BMR.pt.renderOrder=4;BMR.pt.visible=false;G.add(BMR.pt);scene.add(G);
}

/* ---- polvo y púas ---- */
function besPolvo(x,z,f,y=besSuelo(x,z)){
  if(!BMR||Math.hypot(camera.position.x-x,camera.position.z-z)>260)return;const n=Math.round(16*f)+6;
  for(let i=0;i<n;i++){const a=i/n*6.283+Math.random(),s=(3.5+Math.random()*3.5)*f;besPolvoA(x+Math.sin(a)*3.2,y+.4,z+Math.cos(a)*3.2,Math.sin(a)*s,.8+Math.random()*1.3*f,Math.cos(a)*s,(1.8+Math.random()*2.4)*(.7+f*.5),1.6+Math.random()*1.6);}
}
function besPolvoA(x,y,z,vx,vy,vz,r=2,d=1){if(!BMR)return;const k=BMR.ip=(BMR.ip+1)%BEQ.polvo,o=BMR.pol[k];o.t=0;o.d=d;o.r=r;o.x=vx;o.y=vy;o.z=vz;BMR.pp[k*3]=x;BMR.pp[k*3+1]=y;BMR.pp[k*3+2]=z;BMR.hay=3.5;}
function besVuela(dt){
  const P=BMR.pt;P.visible=(BMR.hay=(BMR.hay||0)-dt)>0;if(!P.visible)return;const {pp,pq,pol}=BMR,k=Math.exp(-dt*1.7);
  for(let i=0;i<pol.length;i++){const o=pol[i];if(o.t>=o.d){pq[i*2+1]=0;continue;}o.t+=dt;o.x*=k;o.y*=k;o.z*=k;pp[i*3]+=o.x*dt;pp[i*3+1]+=o.y*dt;pp[i*3+2]+=o.z*dt;const u=o.t/o.d;pq[i*2]=o.r*(1+u*2.6);pq[i*2+1]=.42*Math.min(1,u*9)*(1-u)*(1-u);}
  P.geometry.attributes.position.needsUpdate=P.geometry.attributes.q.needsUpdate=true;P.material.uniforms.h.value=RH*.42/Math.tan(camera.fov*Math.PI/360);
}
function besClava(k,x,z,n,r,alto,y=besSuelo(x,z)){for(let i=0;i<n;i++){const a=i/n*6.283+Math.random(),d=k==="pelo"?Math.random()*r*.7:(.2+.6*Math.random())*r;BMR.puas.push({k,x:x+Math.sin(a)*d,y,z:z+Math.cos(a)*d,t:0,h:alto*(.6+.6*Math.random()),w:k==="pelo"?.16+.1*Math.random():.7+.6*Math.random(),ix:simVis(.25),iy:Math.random()*6.3,iz:simVis(.25)});}}
function besPuas(dt){
  const n={pelo:0,rezo:0},L=BMR.puas;
  for(let i=L.length-1;i>=0;i--){const p=L[i],ne=p.k==="pelo";p.t+=dt;const V=ne?1.5:1;if(p.t>V+.5){L.splice(i,1);continue;}const s=p.t>V?1-(p.t-V)/.5:1,I=BMR.PU[p.k];if(n[p.k]>=I.instanceMatrix.count)continue;
    let y=p.y,h=p.h;if(ne)y+=p.h*.86*s+Math.max(0,.14-p.t)*260;else h*=(1-Math.pow(1-clamp(p.t/.11,0,1),3))*s;
    I.setMatrixAt(n[p.k]++,_bmM.compose(_bmA.set(p.x,y-(ne?0:.15),p.z),_bmQ.setFromEuler(_bmE.set(p.ix+(ne?Math.PI:0),p.iy,p.iz)),_bmB.set(p.w,h+.01,p.w)));}
  for(const k in n){const I=BMR.PU[k];I.count=n[k];I.visible=n[k]>0;if(n[k])I.instanceMatrix.needsUpdate=true;}
}

/* ---- los peligros ---- a anillo · c círculo · g grieta · d hoja de puerta · m mano · b barrido · q bocado · s inhala · i mirada · o soplido ---- */
// el piso donde pelea cada una: el del Templo o, para El Portón en el techo, el del mirador (bestia-techo.js)
let besPi=besSuelo,besAl=-99;const besDonde=V=>{besAl=V.arriba?BES_ALTO.piso:-99;besPi=V.arriba?besTecha:besSuelo;};
const besEncima=(x,z)=>besAl>0?x>BES_ALTO.terraza.x[0]-.4&&x<-777&&z>15&&z<45?0:99:BES_S.A[besI(x,z)]-besSuelo(x,z);
function besPeligro(V,a,edad){
  const [id,k,...p]=a,h={id,k,t:edad};
  if(k==="a")[h.x,h.z,h.r0,h.v,h.max,h.alto,h.espera,h.grito]=p;else if(k==="c")[h.x,h.z,h.r,h.aviso,h.clase,h.y]=p;else if(k==="g")[h.x,h.z,h.a,h.largo,h.ancho,h.aviso]=p;
  else if(k==="d")[h.x,h.z,h.a,h.v,h.fin,h.largo,h.hueco,h.centro,h.g,h.espera]=p;else if(k==="m"||k==="b"){h.P=V.b.pat[p[0]];h.r=p[1];}else if(k==="q")[h.a,h.c,h.T,h.r]=p;
  else if(k==="s"){[h.r,h.v,h.T]=p;besSuena(V,"traga",{T:h.T});}else if(k==="i")[h.aviso,h.dura]=p;else if(k==="o")[h.x,h.z,h.a,h.cono,h.largo,h.aviso]=p;
  V.H.push(h);
}
function besQuita(V,[id,menos]){V.H=id?V.H.filter(h=>h.id!==id):menos?V.H.filter(h=>h.k==="a"):[];}
// true mientras siga vivo. Lo que hace al terminar se ve y se oye aquí
function besVive(V,h,dt){
  besDonde(V);  const antes=h.t;h.t+=dt;const b=V.b,t=h.t;
  if(h.k==="a"){if(antes<h.espera&&t>=h.espera&&h.grito)besSuena(V,"grita",{n:h.espera});h.r=h.r0+h.v*Math.max(0,t-h.espera);return h.r<h.max;}
  if(h.k==="c"){if(h.clase==="cuerpo"){h.x=b.x;h.z=b.z;}if(t<h.aviso)return true;const y=h.y>-90?h.y:undefined;
    if(h.clase==="pelo"){besClava("pelo",h.x,h.z,3,h.r,9,y);besSuena(V,"pelo",h);}else if(h.clase==="rezo"){besClava("rezo",h.x,h.z,Math.round(5+h.r*1.2),h.r,4.2,y);besPolvo(h.x,h.z,.5,y);besSuena(V,"rezo",h);}return false;}
  if(h.k==="g"){if(t<h.aviso)return true;for(let i=1;i<7;i++){const u=i/7*h.largo,x=h.x+Math.sin(h.a)*u,z=h.z+Math.cos(h.a)*u;if(besEncima(x,z)>3)break;if(i%2)besPolvo(x,z,.45);besClava("rezo",x,z,3,1.5,3.6);}besSuena(V,"revienta",h);return false;}
  if(h.k==="d"){h.u=Math.min(h.fin,h.v*Math.max(0,t-h.espera));if(h.u<h.fin)return true;const nx=Math.sin(h.a),nz=Math.cos(h.a);for(let i=-3;i<4;i++)besPolvo(h.x+nx*h.fin+nz*i*11,h.z+nz*h.fin-nx*i*11,1.1);besSuena(V,"cierra",{x:h.x+nx*h.fin,z:h.z+nz*h.fin});return false;}
  if(h.k==="m")return !!h.P.man&&h.P.man.et<2;
  if(h.k==="b")return !!h.P.man&&h.P.man.et<3;
  if(h.k==="q"){b.post.cabY=(h.a+(h.c-h.a)*besSua(t/h.T))/BESTIA_M.GR;return t<h.T+.12;}
  if(h.k==="s"){const p=V.frente();h.x=p.x;h.z=p.z;if(enRed&&!st.inmovil&&!st.pm&&Math.hypot(st.x-h.x,st.z-h.z)<120&&!besTecho()){st.besTira=[h.x,h.z,h.v*besSua(t/.7)];st.besT=.3;}else if(enRed)st.besTira=null;if(t<h.T)return true;st.besTira=null;return false;}
  if(h.k==="i")return t<h.aviso+h.dura+.3;
  if(h.k==="o"){if(t<h.aviso)return true;for(let i=0;i<26;i++){const a=h.a+(Math.random()-.5)*h.cono,r=8+Math.random()*h.largo*.8,x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r;besPolvoA(x,besPi(x,z)+1+Math.random()*6,z,Math.sin(a)*34,3,Math.cos(a)*34,5,.9);}besSuena(V,"sopla",h);return false;}
  return false;
}
// bajo techo no lo arrastra: la misma regla del servidor (BesJugador.mide)
let _btT=0,_btV=false;function besTecho(){const n=performance.now();if(n>_btT){_btT=n+200;_btV=!st.besAlto&&jefPiso(st)-besSuelo(st.x,st.z)>4.5||rayHit(qBoxes(st.x-.2,st.x+.2,st.z-.2,st.z+.2),st.x,st.y+1.9,st.z,0,1,0,0,60)<59.5;}return _btV;}
// f: cuánto se hunde de golpe · cae: 1 viene de arriba, crece su sombra · q: qué se ve (besMarca)
function besCir(x,z,r,k,{f=0,c=BEQ.brasa,y=-99,cae=0,q=0}={}){if(y<-90)y=besAl;const o=BMR.cir.saca(),u=o.material.uniforms;o.position.set(x,0,z);o.scale.set(r,1,r);u.k.value=k;u.f.value=f;u.r.value=r;u.c.value.set(c);u.piso.value=y;u.cae.value=cae;u.q.value=q;
  if(!q&&Math.random()<.25+k*.5){const a=Math.random()*6.283,X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;besPolvoA(X,(y>-90?y:besPi(X,Z))+.3,Z,Math.sin(a)*1.5,1.2+2*k,Math.cos(a)*1.5,.5+.05*r+.7*k,.8);}}
function besDibuja(V,h,dt){
  besDonde(V);const t=BMR.t;
  if(h.k==="c")besCir(h.x,h.z,h.r,clamp(h.t/h.aviso,0,1),{c:h.clase==="pelo"?BEQ.frio:BEQ.brasa,y:h.y,cae:h.clase==="rezo"?0:1});
  else if(h.k==="m"){const M=h.P.man;if(M)besCir(h.P.a_.x,h.P.a_.z,h.r,clamp(M.t/(M.sube+M.fija+M.cae),0,1),{f:M.et>=1?1:0,cae:1});}
  else if(h.k==="b"){const p=h.P.pos;besCir(p.x,p.z,h.r,1,{f:.5});}
  else if(h.k==="q"){const p=V.zona("boca",V.vB);besCir(p.x,p.z,h.r,1,{f:.8,cae:1});}
  else if(h.k==="g"){const o=BMR.gri.saca(),u=o.material.uniforms;u.piso.value=besAl;o.position.set(h.x,0,h.z);o.rotation.y=h.a-Math.PI/2;o.scale.set(h.largo,1,h.ancho*1.9);u.k.value=clamp(h.t/h.aviso,0,1);u.r.value=h.largo;}
  else if(h.k==="o"){const o=BMR.con.saca(),u=o.material.uniforms;u.piso.value=besAl;o.position.set(h.x,0,h.z);o.rotation.y=h.a+Math.PI;o.scale.set(h.largo,1,h.largo);u.k.value=clamp(h.t/h.aviso,0,1);u.ab.value=h.cono;}
  else if(h.k==="a"&&h.t>=h.espera){const o=BMR.ani.saca(),u=o.material.uniforms;u.piso.value=besAl;o.position.set(h.x,0,h.z);o.scale.set(h.r,1,h.r);u.alto.value=h.alto*1.35;u.r.value=h.r;u.t.value=t;u.al.value=clamp((h.max-h.r)/12,0,1);besLosas(h,t);}
  else if(h.k==="d")besHoja(h,t,dt);
  else if(h.k==="s"){besCir(h.x,h.z,h.r,1,{f:.5});for(let i=0;i<2;i++)if(Math.random()<dt*70){const a=Math.random()*6.283,r=22+Math.random()*50,x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r,y=besPi(x,z)+.5+Math.random()*5,g=besPi(h.x,h.z)+14;_bmA.set(h.x-x,g-y,h.z-z).setLength(38);besPolvoA(x,y,z,_bmA.x,_bmA.y,_bmA.z,1.7,1.3);}}
}
// las losas que empuja una onda: inclinadas hacia afuera, tan altas como hay que saltar
function besLosas(h,t){
  const o=BMR.los.saca(),n=BEQ.losas,f=clamp((h.max-h.r)/12,0,1),L=h.r*6.283/n;let c=0;
  for(let i=0;i<n;i++){const s1=Math.abs(Math.sin(i*12.9898)*43758.5453%1),s2=Math.abs(Math.sin(i*78.233)*9631.7%1),a=(i+s1*.8)/n*6.283,r=h.r+(s2-.5)*1.6,x=h.x+Math.sin(a)*r,z=h.z+Math.cos(a)*r,y=besPi(x,z);if(besEncima(x,z)>2.4)continue;
    const g=clamp(L*1.5,.5,1.5)*(.55+.9*s1*s1)*(.35+.65*f),al=h.alto*(.25+.45*s2)*f;o.setMatrixAt(c++,_bmM.compose(_bmA.set(x,y+al*.45+Math.abs(Math.sin(t*11+i))*.12,z),_bmQ.setFromEuler(_bmE.set(.5+s2*.7,a+(s1-.5)*.7,(s2-.5)*.9,"YXZ")),_bmB.set(g*1.35,Math.max(.12,al*.7),g*.75)));}
  o.count=c;o.instanceMatrix.needsUpdate=true;
}
// hoja de puerta: tablas de hueso que brotan y avanzan; el hueco queda marcado en claro
function besHoja(h,t,dt){
  const o=BMR.pue.saca(),n=BEQ.tablas,nx=Math.sin(h.a),nz=Math.cos(h.a),w=h.largo/n,br=clamp(h.t/.5,0,1),X=h.x+nx*h.u,Z=h.z+nz*h.u;let c=0;
  for(let i=0;i<n;i++){const q=-h.largo/2+(i+.5)*w;if(Math.abs(q-h.centro)<h.hueco/2)continue;const s1=Math.abs(Math.sin(i*12.9898)*43758.5453%1),s2=Math.abs(Math.sin(i*78.233)*9631.7%1),at=i%2?1.1:0,x=X+nz*q-nx*at,z=Z-nx*q-nz*at,y=besPi(x,z);if(besEncima(x,z)>7)continue;
    const bo=Math.max(0,3.5-Math.abs(Math.abs(q-h.centro)-h.hueco/2)),al=(6.5+6*s1+bo*1.7)*br*(1+.03*Math.sin(t*17+i));o.setMatrixAt(c++,_bmM.compose(_bmA.set(x,y-.4,z),_bmQ.setFromEuler(_bmE.set(-.12+s2*.2,h.a+(i%2?Math.PI:0)+(s1-.5)*1.1,(s2-.5)*.42)),_bmB.set(1.25+s2*.8,al,1.25+s1*.9)));}
  o.count=c;o.instanceMatrix.needsUpdate=true;
  if(h.u>0&&Math.random()<dt*24){const q=(Math.random()-.5)*h.largo;if(Math.abs(q-h.centro)>h.hueco/2){const x=X+nz*q,z=Z-nx*q;besPolvoA(x,besPi(x,z)+.6,z,nx*4,2.5,nz*4,3.2,.8);}}
  besCir(X+nz*h.centro,Z-nx*h.centro,h.hueco*.5,0,{c:BEQ.hueco,q:4});
}
// con la que se mueve (besAnima): avanza sus peligros. El dibujo va aparte, una vez por cuadro
function besPeligros(V,dt){V.H=V.H.filter(h=>besVive(V,h,dt));if(enRed&&V.d<100&&!st.pm){st.besAlto=!!V.arriba;st.besManos=besManos(V.b,V.k);st.besT=Math.max(st.besT||0,.3);}}
function besMarcasPaso(dt){
  if(!BMR)return;BMR.t+=dt;BMR.uT.value=BMR.t%500;partLuz(BMR.luz.value);for(const k of ["cir","gri","con","ani","pue","los"])BMR[k].limpia();BMR.fogL.value.copy(scene.fog.color);for(const c of ["r","g","b"])BMR.fogL.value[c]**=2.2; // el color de la bruma viene como se ve en pantalla
 
  let negro=0;for(const k of BES_K){const V=BESM[k]&&BESM[k].V;if(!V)continue;besDonde(V);for(const h of V.H)besDibuja(V,h,dt);if(V.apaga&&V.d<140)negro=.5;
    if(V.d<170&&!V.fin)for(const p of V.b.pat)if(p.aire&&!p.man&&p.s_>.25)besCir(p.a_.x,p.a_.z,V.C.pisada,p.s_*.9,{q:3});} // la sombra de donde va a pisar
  besPuas(dt);besVuela(dt);besOscurece(negro,dt);
}
// La mirada: se apaga todo menos lo que uno alcanza a ver al lado
let _bnD=null,_bnV=0;function besOscurece(q,dt){_bnV+=(q-_bnV)*(1-Math.exp(-dt*3.5));if(_bnV<.004&&!q){if(_bnD)_bnD.style.display="none";return;}
  if(!_bnD){_bnD=document.createElement("div");_bnD.style.cssText="position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(0,0,0,.55) 20%,#000 90%)";canvas.after(_bnD);}_bnD.style.display="";_bnD.style.opacity=_bnV*1.5;}

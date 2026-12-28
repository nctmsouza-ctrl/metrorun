/* Metrorunners · js/juego/ceniza-papeles.js — lo que el viento lleva por la calle: ceniza que cae y hojas, diarios y bolsas que se arrastran, vuelan y se posan.
   No entran bajo techo: TECHO guarda, metro a metro alrededor de la cámara, hasta qué alto está tapado. Solo dibujo: usa Math.random, nunca simRnd.
   Viento: js/mundo/viento.js. Perillas en CONFIG.ambiente. Script clásico: va después de particulas.js. */
"use strict";
/* ---- alto de lo que tapa el cielo, en una cuadrícula de 64 m que se corre con la cámara ---- */
const TECHO={N:64,A:new Float32Array(4096).fill(999),K:new Array(4096).fill(""),R:[],rx:1e9,rz:0,nr:0,i:0,tex:null};
function techoAlto(x,z){
  let h=-99;for(const b of qBoxes(x-0.01,x+0.01,z-0.01,z+0.01))if(b.y1>h&&(b.x1-b.x0>0.6||b.z1-b.z0>0.6))h=b.y1;
  for(const r of TECHO.R)if(x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1){const y=!inInt&&st.y>r.y1-1.8&&st.y<r.y1?st.y-0.05:r.y1;if(y>h)h=y;} // parado en la azotea, el recinto llega hasta el pretil
  return h;
}
function techoPaso(cx,cz){
  const T=TECHO,N=T.N;let n=200,toca=false;
  if(Math.hypot(cx-T.rx,cz-T.rz)>15||T.nr!==INTR.length){T.rx=cx;T.rz=cz;T.nr=INTR.length;T.R=INTR.filter(r=>r.x1>cx-50&&r.x0<cx+50&&r.z1>cz-50&&r.z0<cz+50);}
  const x0=Math.floor(cx)-N/2,z0=Math.floor(cz)-N/2,m=v=>((v%N)+N)%N;
  for(let j=z0;j<z0+N;j++)for(let i=x0;i<x0+N;i++){const q=m(j)*N+m(i),k=i*65536+j;if(T.K[q]===k)continue;toca=true;if(n-->0){T.K[q]=k;T.A[q]=techoAlto(i+0.5,j+0.5);}else T.A[q]=999;} // lo que falta mirar cuenta como tapado
  for(let c=Math.min(n,64);c>0;c--){const q=T.i=(T.i+1)%(N*N),k=T.K[q];if(typeof k!=="number")continue;const i=x0+m(q%N-m(x0)),j=z0+m((q/N|0)-m(z0)),h=techoAlto(i+0.5,j+0.5);if(h!==T.A[q]){T.A[q]=h;toca=true;}} // repasa de a poco: los interiores se arman al acercarse
  if(toca&&T.tex)T.tex.needsUpdate=true;
}
/* ---- ceniza: copos chicos y chatos que giran; todo se calcula en el sombreado y la caja sigue a la cámara ---- */
const CENIZA={m:null,U:null,cuanta:0.6};
function cenizaCrea(){
  const C=CONFIG.ambiente.ceniza,n=C.copos,g=new THREE.InstancedBufferGeometry(),S=new Float32Array(n*4).map(()=>Math.random());
  TECHO.tex=new THREE.DataTexture(TECHO.A,TECHO.N,TECHO.N,THREE.RedFormat,THREE.FloatType);TECHO.tex.needsUpdate=true;
  g.setAttribute("position",new THREE.BufferAttribute(new Float32Array([1,0.1,0, 0.35,0.8,0, -0.6,0.65,0, -1,-0.15,0, -0.25,-0.75,0, 0.6,-0.6,0]),3));g.setAttribute("normal",new THREE.BufferAttribute(new Float32Array(18).map((v,i)=>i%3===2?1:0),3));
  g.setIndex([0,1,2,0,2,3,0,3,4,0,4,5]);g.setAttribute("aSem",new THREE.InstancedBufferAttribute(S,4));
  const U=CENIZA.U={uCam:{value:new THREE.Vector3()},uDer:{value:new THREE.Vector3()},uCaja:{value:new THREE.Vector3(...C.caja)},uTecho:{value:TECHO.tex},uCuanta:{value:C.base},uPx:{value:0.001},uRad:{value:new THREE.Vector2(...C.radio)},uCT:WIND_U.uTime};
  const m=new THREE.MeshLambertMaterial({color:0xa29c93,transparent:true,opacity:0.92,depthWrite:false,forceSinglePass:true,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=`attribute vec4 aSem;uniform vec3 uCam,uDer,uCaja;uniform sampler2D uTecho;uniform float uCuanta,uPx,uCT;uniform vec2 uRad;
`+s.vertexShader.replace("#include <beginnormal_vertex>",`float cB=fract(aSem.w*57.3),cC=fract(aSem.w*191.7),cR=uCT*(.8+2.2*cB)+aSem.w*40.,cQ=uCT*(.5+1.7*cC)+aSem.x*30.;
mat3 cM=mat3(cos(cR),0.,-sin(cR),0.,1.,0.,sin(cR),0.,cos(cR))*mat3(1.,0.,0.,0.,cos(cQ),sin(cQ),0.,-sin(cQ),cos(cQ));vec3 objectNormal=cM*normal;`)
      .replace("#include <begin_vertex>",`vec3 cP=aSem.xyz*uCaja+uDer*vec3(.65+.7*cB,.7+.6*cC,.65+.7*cB);
cP+=vec3(sin(uCT*(.6+.7*cC)+aSem.w*40.)*.4,sin(uCT*(1.1+cB)+aSem.z*20.)*.1,cos(uCT*(.5+.6*cB)+aSem.y*40.)*.35);
vec3 cL=mod(cP-uCam+uCaja*.5,uCaja)-uCaja*.5,cW=uCam+cL,cE=abs(cL)/uCaja;float cD=length(cL),cS=max(mix(uRad.x,uRad.y,cC*cC),cD*uPx*.55);
cS*=(1.-smoothstep(.42,.5,max(cE.x,max(cE.y,cE.z))))*smoothstep(.35,1.,cD)*step(texelFetch(uTecho,ivec2(mod(floor(cW.xz),64.)),0).r,cW.y)*step(fract(aSem.w*313.1),uCuanta);
vec3 transformed=cW+cM*(position*cS);`);};
  const o=CENIZA.m=new THREE.Mesh(g,m);o.name="ceniza";o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;o.renderOrder=2;o.matrixAutoUpdate=false;scene.add(o);
}
function cenizaPaso(dt,c){
  const C=CONFIG.ambiente.ceniza,V=CONFIG.ambiente.viento,U=CENIZA.U,g=vientoEn(c.x,c.z)*VIENTO.f.value,v=(V.brisa+V.rafaga*0.45*g)*dt;
  U.uDer.value.x+=VIENTO.dir[0]*v;U.uDer.value.z+=VIENTO.dir[1]*v;U.uDer.value.y-=C.cae*dt;U.uCam.value.set(c.x,c.y+1.5,c.z);
  let d=1e9;for(const f of FIRES)d=Math.min(d,Math.hypot(f.x-c.x,f.z-c.z));
  const q=C.base+(1-C.base)*clamp(1-d/C.fuego,0,1);U.uCuanta.value+=(q-U.uCuanta.value)*Math.min(1,dt*0.6);
  U.uPx.value=2/(RH*camera.projectionMatrix.elements[5]); // m que mide un punto de pantalla a 1 m
  CENIZA.m.geometry.instanceCount=Math.round(C.copos*Math.min(1,qCfg().lluvia/700));
}
/* ---- papeles: cada uno se posa, se arrastra con el viento, despega en la ráfaga, choca y no entra a los edificios ---- */
const PAPEL={L:[],M:[],e:new THREE.Euler(),q:new THREE.Quaternion(),m:new THREE.Matrix4(),p:new THREE.Vector3(),s:new THREE.Vector3()};
function papelesCrea(){
  const C=CONFIG.ambiente.papeles,R=aRand(6311),base=mndMaterial(),mat=base.clone();mat.alphaToCoverage=base.alphaToCoverage;
  // en el aire la hoja se comba y aletea (aVu: 0 posada, 1 volando)
  mat.onBeforeCompile=s=>{s.uniforms.uCT=WIND_U.uTime;s.vertexShader="attribute vec2 aVu;uniform float uCT;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\ntransformed.y+=aVu.x*(position.x*position.x*(1.3+1.1*sin(uCT*9.+aVu.y))+.03*sin(uCT*23.+aVu.y+position.z*14.));");};
  const tipos=[[C.hojas,M=>MNDP.papel(M,0,0,0,R)],[C.diarios,M=>MNDP.diario(M,0,0,0,R)],[C.bolsas,M=>MNDP.bolsa(M,0,0,0,R,0,0.13,0.07,0xb6b8b2)]];
  tipos.forEach(([n,f],t)=>{if(!n)return;const G={p:[],n:[],u:[],c:[],i:[]};f(G);const g=new THREE.BufferGeometry(),A=(a,k)=>new THREE.BufferAttribute(new Float32Array(a),k);g.setAttribute("position",A(G.p,3));g.setAttribute("normal",A(G.n,3));g.setAttribute("uv",A(G.u,2));g.setAttribute("color",A(G.c,3));g.setIndex(G.i);
    const v=new THREE.InstancedBufferAttribute(new Float32Array(n*2),2);v.setUsage(THREE.DynamicDrawUsage);g.setAttribute("aVu",v);
    const o=new THREE.InstancedMesh(g,mat,n);o.name="papeles";o.frustumCulled=false;o.castShadow=o.receiveShadow=true;o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.matrixAutoUpdate=false;scene.add(o);PAPEL.M.push(o);
    for(let i=0;i<n;i++)PAPEL.L.push({o,i,bolsa:t===2,hay:false,k:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,a:0,b:0,c:0,ga:0,gb:0,gc:0,vuela:false,al:0,um:0.6,seco:0,espera:Math.random(),f:Math.random()*6.28});});
}
// lo que hay para posarse bajo (x,z) sin pasar de y
function papelPiso(x,z,y){let h=enHondo(x,z)?pisoHondo(x,z,y+0.3):0;for(const b of qBoxes(x-0.02,x+0.02,z-0.02,z+0.02))if(b.x0<=x&&b.x1>=x&&b.z0<=z&&b.z1>=z&&b.y1<=y+0.12&&b.y1>h)h=b.y1;return h;}
function papelTapa(x,z,y){for(const b of qBoxes(x-0.08,x+0.08,z-0.08,z+0.08))if(b.y0<y+0.1&&b.y1>y+0.13)return true;for(const r of TECHO.R)if(x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1&&y>=r.y0&&y<r.y1-1)return true;return false;}
// lejos y ojalá fuera de la vista. Devuelve si encontró lugar
function papelPone(p,c,n){
  const C=CONFIG.ambiente.papeles,a=Math.random()*6.283,r=n?4+Math.random()*(C.lejos-6):C.lejos*(0.68+Math.random()*0.28),x=c.x+Math.cos(a)*r,z=c.z+Math.sin(a)*r;
  camera.getWorldDirection(PAPEL.p);const l=Math.hypot(PAPEL.p.x,PAPEL.p.z)||1;if(!n&&(Math.cos(a)*PAPEL.p.x+Math.sin(a)*PAPEL.p.z)/l>0.5&&Math.random()<0.85)return false;
  const y=papelPiso(x,z,2);if(papelTapa(x,z,y)||techoAlto(x,z)>y+0.4)return false;
  Object.assign(p,{hay:true,k:0,x,y,z,suelo:y,vx:0,vy:0,vz:0,a:Math.random()*6.283,b:0,c:0,vuela:false,al:0,seco:0,um:0.5+Math.random()*0.4});return true;
}
function papelSuelta(p,vy,vx=0,vz=0){const R=()=>Math.random()*2-1;p.vuela=true;p.vy=vy;p.vx+=vx;p.vz+=vz;p.ga=R()*3;p.gb=(2+Math.random()*4)*(Math.random()<0.5?-1:1);p.gc=R()*4;}
function papelMueve(p,dt){
  const C=CONFIG.ambiente.papeles,V=CONFIG.ambiente.viento,g=vientoEn(p.x,p.z)*VIENTO.f.value,t=WIND_U.uTime.value,rem=Math.sin(t*0.9+p.f+p.x*0.4);
  p.k=Math.min(1,p.k+dt*2);if(p.seco>0){p.seco-=dt;p.al=0;return;}
  if(!p.vuela){ // en el suelo: se arrastra raspando, y en la ráfaga despega
    const w=Math.max(0,g-p.um*0.8)*V.rafaga*0.7;p.vx+=(VIENTO.dir[0]*w-p.vx)*Math.min(1,dt*5);p.vz+=(VIENTO.dir[1]*w-p.vz)*Math.min(1,dt*5);p.al+=(clamp(w,0,0.35)-p.al)*Math.min(1,dt*8);p.a+=w*rem*0.8*dt;
    const f=Math.exp(-12*dt);p.b*=f;p.c*=f;if(g>p.um&&Math.random()<dt*1.6)papelSuelta(p,(0.7+Math.random()*1.6)*(p.bolsa?1.3:1));
    if(w<0.02&&!p.vuela){p.vx=p.vz=0;return;}
  }else{
    const w=V.brisa+V.rafaga*g,k=Math.min(1,dt*(p.bolsa?2.4:1.7));p.vx+=((VIENTO.dir[0]-VIENTO.dir[1]*rem*0.4)*w-p.vx)*k;p.vz+=((VIENTO.dir[1]+VIENTO.dir[0]*rem*0.4)*w-p.vz)*k;
    const sube=-(p.bolsa?0.55:0.95)+Math.max(0,g-0.45)*4.5*(0.5+0.5*Math.sin(t*1.7+p.f*3))-(p.y-p.suelo>C.alto?2:0);p.vy+=(sube-p.vy)*Math.min(1,dt*2.2);
    const q=0.5+g;p.a+=p.ga*q*dt;p.b+=p.gb*q*dt;p.c+=p.gc*q*dt;p.al+=(1-p.al)*Math.min(1,dt*5);
  }
  let nx=p.x+p.vx*dt,nz=p.z+p.vz*dt;const ny=p.vuela?p.y+p.vy*dt:p.y;
  if(papelTapa(nx,nz,ny)){ // muro: resbala por el lado que quede libre, o cae
    if(!papelTapa(nx,p.z,ny)){nz=p.z;p.vz*=-0.15;}else if(!papelTapa(p.x,nz,ny)){nx=p.x;p.vx*=-0.15;}else{nx=p.x;nz=p.z;p.vx*=-0.2;p.vz*=-0.2;if(p.vy>0)p.vy=0;}}
  p.x=nx;p.z=nz;const s=p.suelo=papelPiso(nx,nz,p.y);if(s<-20){p.hay=false;return;} // hoyo sin fondo
  if(!p.vuela){if(s<p.y-0.04)papelSuelta(p,0);else p.y=s;return;} // se acabó la vereda: cae
  p.y=ny;if(p.y<=s){p.y=s;if(aguaEn(p.x,p.z,s,0)){p.seco=15+Math.random()*30;p.b=p.c=0;p.vuela=false;p.vx=p.vz=0;return;} // cayó en un charco: queda pegado un rato
    if(g>p.um&&Math.random()<0.5)p.vy=0.4+Math.random()*1.1;else{p.vuela=false;const v=2*Math.PI;p.b=((p.b%v)+v*1.5)%v-Math.PI;p.c=((p.c%v)+v*1.5)%v-Math.PI;}}
}
// alguien pasa corriendo al lado: lo levanta la pasada
function papelEmpuja(x,y,z,vx,vz){const v=Math.hypot(vx,vz),d=CONFIG.ambiente.papeles.pasa;if(!(v>3.5))return;
  for(const p of PAPEL.L)if(p.hay&&!p.vuela&&p.seco<=0&&Math.abs(p.x-x)<d&&Math.abs(p.z-z)<d&&Math.abs(p.y-y)<0.5)papelSuelta(p,0.5+Math.min(9,v)*0.17,vx*0.35+(p.x-x),vz*0.35+(p.z-z));}
function papelesPaso(dt,c){
  const C=CONFIG.ambiente.papeles,primera=!PAPEL.listo;PAPEL.listo=true;
  papelEmpuja(st.x,st.y,st.z,st.vx,st.vz);if(enRed)for(const o of otros.values())papelEmpuja(o.s.x,o.s.y,o.s.z,o.s.vx,o.s.vz);
  for(const e of enemies)if(Math.abs(e.x-c.x)<30&&Math.abs(e.z-c.z)<30)papelEmpuja(e.x,e.y+(e.air||0),e.z,e.vx||0,e.vz||0);
  for(const p of PAPEL.L){
    if(p.hay&&Math.hypot(p.x-c.x,p.z-c.z)>C.lejos)p.hay=false;
    if(!p.hay){if((p.espera-=dt)>0&&!primera)continue;p.espera=0.25;for(let i=0;i<(primera?8:2)&&!papelPone(p,c,primera);i++);}
    if(p.hay)papelMueve(p,dt);
    const s=p.hay?p.k:0,o=p.o;PAPEL.m.compose(PAPEL.p.set(p.x,p.y+0.008+(p.vuela?0.05:0.03)*p.al,p.z),PAPEL.q.setFromEuler(PAPEL.e.set(p.b,p.a,p.c,"YXZ")),PAPEL.s.setScalar(s));
    o.setMatrixAt(p.i,PAPEL.m);o.geometry.attributes.aVu.setXY(p.i,p.bolsa?p.al*0.4:p.al,p.f*7);
  }
  for(const o of PAPEL.M){o.instanceMatrix.needsUpdate=true;o.geometry.attributes.aVu.needsUpdate=true;}
}
function updCenizaPapeles(dt){
  if(SIN_DIBUJO)return;const afuera=!escenas?.active||!!escenas.active.weather,c=camera.position;
  VIENTO.f.value=1+CONFIG.ambiente.viento.tormenta*(typeof TORMENTA!=="undefined"?TORMENTA.k:0);
  if(!CENIZA.m){if(!afuera)return;cenizaCrea();papelesCrea();}
  CENIZA.m.visible=afuera;for(const o of PAPEL.M)o.visible=afuera;if(!afuera)return;
  dt=Math.min(dt,0.05);techoPaso(c.x,c.z);cenizaPaso(dt,c);papelesPaso(dt,c);
}

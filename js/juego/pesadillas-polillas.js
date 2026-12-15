/* Metrorunners · js/juego/pesadillas-polillas.js — Las Polillas del Apagón en pantalla: cada nube son más de doscientas polillas de ceniza hechas por código,
   todas en una sola malla repetida. Revolotean en torno a la luz, forman una persona antes de atacar, envuelven, se dispersan y, al morir, caen como ceniza.
   También apagan los focos de la calle que tengan cerca (solo en este PC). Reglas en pesadillas-mentes.js. Solo navegador. Script clásico. */
"use strict";
const POL={n:230,nubes:6,m:null,caen:[],apaga:new Map(),t:0,u:{value:0}};
// silueta: puntos repartidos dentro de una persona de 1,9 m, con los brazos abiertos
POL.gente=(()=>{const r=aRand(4177),L=[],C=[[0,1.72,0,0.14,0.17,0.14,12],[0,1.25,0,0.24,0.32,0.15,34],[0,0.88,0,0.2,0.14,0.14,12],[-0.14,0.42,0,0.1,0.44,0.1,16],[0.14,0.42,0,0.1,0.44,0.1,16],[-0.48,1.36,-0.12,0.3,0.1,0.09,15],[0.48,1.36,-0.12,0.3,0.1,0.09,15]];
  for(const [x,y,z,a,b,c,n] of C)for(let i=0;i<n;i++){const g=r()*6.283,q=Math.acos(2*r()-1),k=Math.cbrt(r());L.push([x+a*k*Math.sin(q)*Math.cos(g),y+b*k*Math.cos(q),z+c*k*Math.sin(q)*Math.sin(g)]);}return L;})();
function polMalla(){
  // cuerpo (dos triángulos cruzados) y dos alas con su dibujo; "ala": -1 izquierda, 1 derecha, 0 cuerpo
  const P=[],U=[],A=[],I=[];const q=(v,uv,al)=>{const b=P.length/3;for(let i=0;i<4;i++){P.push(...v[i]);U.push(...uv[i]);A.push(al);}I.push(b,b+1,b+2,b,b+2,b+3);};
  for(const s of [-1,1])q([[0,0,-0.5],[s*0.95,0,-0.62],[s*0.8,0,0.45],[0,0,0.35]],[[0.02,0.98],[0.98,0.98],[0.98,0.3],[0.02,0.3]],s);
  q([[-0.09,0.04,-0.55],[0.09,0.04,-0.55],[0.06,0.04,0.5],[-0.06,0.04,0.5]],[[0.05,0.22],[0.2,0.22],[0.2,0.02],[0.05,0.02]],0);
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(U),2));g.setAttribute("ala",new THREE.BufferAttribute(new Float32Array(A),1));g.setIndex(I);g.computeVertexNormals();
  const c=mkCanvas(128,128),x=c.getContext("2d"),r=aRand(991);x.clearRect(0,0,128,128);
  x.fillStyle="#6b655b";x.beginPath();x.moveTo(2,6);x.quadraticCurveTo(70,-8,124,10);x.quadraticCurveTo(118,52,92,62);x.quadraticCurveTo(70,84,40,86);x.quadraticCurveTo(10,80,2,60);x.fill();
  x.globalCompositeOperation="source-atop";for(let i=0;i<240;i++){x.fillStyle=`rgba(${r()<0.5?"30,27,24":"168,160,146"},${0.1+r()*0.25})`;x.fillRect(r()*128,r()*92,1+r()*5,1+r()*2);}
  x.strokeStyle="rgba(28,24,20,.7)";x.lineWidth=2;for(let i=0;i<6;i++){x.beginPath();x.moveTo(2,12+i*8);x.quadraticCurveTo(60,8+i*12,122-i*10,12+i*12);x.stroke();}
  x.fillStyle="rgba(20,16,14,.9)";x.beginPath();x.ellipse(74,34,9,8,0,0,7);x.fill();x.fillStyle="rgba(196,186,166,.9)";x.beginPath();x.arc(75,33,3.4,0,7);x.fill();
  x.globalCompositeOperation="source-over";x.fillStyle="#3a352f";x.fillRect(4,96,26,32);
  const mt=new THREE.MeshStandardMaterial({color:0x6a645a,map:new THREE.CanvasTexture(c),side:THREE.DoubleSide,alphaTest:0.4,roughness:0.95,metalness:0,emissive:0x2a2620,emissiveIntensity:0.5});
  mt.onBeforeCompile=sh=>{sh.uniforms.polT=POL.u;sh.vertexShader="attribute float ala;uniform float polT;\n"+sh.vertexShader.replace("#include <begin_vertex>",`vec3 transformed=position;
float pf=dot(vec3(instanceMatrix[3]),vec3(3.1,0.,2.3))*0.+float(gl_InstanceID);float pa=ala*(.35+.95*sin(polT*(34.+mod(pf,7.)*3.)+pf*1.7));transformed=vec3(position.x*cos(pa),position.y+abs(position.x)*sin(pa*ala),position.z);`);};
  mt.customProgramCacheKey=()=>"polilla";
  const m=POL.m=new THREE.InstancedMesh(g,mt,POL.n*POL.nubes);m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.castShadow=false;scene.add(m);
}
function polNube(e){const p=[];for(let i=0;i<POL.n;i++)p.push({x:e.x,y:e.y+1.6,z:e.z,g:Math.random()*6.283,f:0.6+Math.random()*1.6,r:0.35+Math.random()*1.25,h:Math.random(),o:Math.random()*99,s:0.06+Math.random()*0.055,ry:0,vy:0});return p;}
const _poM=new THREE.Matrix4(),_poQ=new THREE.Quaternion(),_poE=new THREE.Euler(),_poP=new THREE.Vector3(),_poS=new THREE.Vector3();
// a dónde quiere ir cada una según lo que hace la nube
function polAnima(e,dt){
  const m=e.zm,a=e.pes,t=performance.now()/1000,L=m.pol||(m.pol=polNube(e)),viva=clamp(e.hp/e.max,0.15,1),n=Math.ceil(POL.n*viva);m.polN=n;
  const acc=a.acc,c=Math.cos(e.g.rotation.y),s=Math.sin(e.g.rotation.y),ha=acc==="forma"?ariSuave(a.t/0.6):0,j=e.obj&&!enRed?e.obj.st:null;
  const J=j||(acc==="envuelve"?[st,...[...otros.values()].map(o=>o.pos)].reduce((b,p)=>!b||Math.hypot(p.x-e.x,p.z-e.z)<Math.hypot(b.x-e.x,b.z-e.z)?p:b,null):null),cx=acc==="envuelve"&&J?lerp(e.x,J.x,0.6):e.x,cz=acc==="envuelve"&&J?lerp(e.z,J.z,0.6):e.z;
  const vel=acc==="forma"?7:acc==="envuelve"?9:acc==="dispersa"?3:3.4;
  for(let i=0;i<n;i++){
    const p=L[i],g=p.g+t*p.f*(i%2?1:-1)*(acc==="envuelve"?2.6:1);let x,y,z;
    if(ha>0){const q=POL.gente[i%POL.gente.length],w=Math.sin(t*9+p.o)*0.03,k=1.12;x=(q[0]+w)*k;z=q[2]*k;y=q[1]*k+Math.sin(t*2)*0.04+0.1;const X=x*c+z*s,Z=-x*s+z*c;x=lerp(e.x+Math.cos(g)*p.r,e.x+X,ha);z=lerp(e.z+Math.sin(g)*p.r,e.z+Z,ha);y=e.y+y;}
    else if(acc==="envuelve"){const r=0.42+p.r*0.42;x=cx+Math.cos(g)*r;z=cz+Math.sin(g)*r;y=e.y+0.25+p.h*1.75+Math.sin(t*4+p.o)*0.12;}
    else if(acc==="dispersa"){const r=p.r*3.4;x=e.x+Math.cos(g*0.4)*r;z=e.z+Math.sin(g*0.4)*r;y=e.y+1.2+p.h*3.4;}
    else{const r=p.r*(0.8+0.25*Math.sin(t*1.3+p.o));x=e.x+Math.cos(g)*r;z=e.z+Math.sin(g)*r;y=e.y+1.1+p.h*1.9+Math.sin(t*2.1+p.o)*0.25;}
    const dx=x-p.x,dy=y-p.y,dz=z-p.z,d=Math.hypot(dx,dy,dz);if(d>14){p.x=x;p.y=y;p.z=z;continue;}
    const k=1-Math.exp(-vel*dt);p.x+=dx*k;p.y+=dy*k;p.z+=dz*k;if(d>0.05)p.ry=Math.atan2(-dx,-dz);
  }
  if(acc==="envuelve"&&J===st&&Math.random()<dt*3)sfx("aleteo",{v:0.6});
}
const _polPone=(p,i,inc)=>{_poE.set(inc+Math.sin(p.o+POL.u.value*3)*0.5,p.ry,Math.sin(p.o*2+POL.u.value*4)*0.5);POL.m.setMatrixAt(i,_poM.compose(_poP.set(p.x,p.y,p.z),_poQ.setFromEuler(_poE),_poS.setScalar(p.s)));};
function polDibuja(dt){
  const L=enemies.filter(e=>e.pes&&e.pes.k==="polillas");if(!L.length&&!POL.caen.length){if(POL.m)POL.m.visible=false;polFocos(L,dt);return;}
  if(!POL.m)polMalla();POL.u.value+=dt;let i=0;const max=POL.n*POL.nubes;
  for(const e of L){if(!e.zm.pol||!e.g.visible||pesSeVe(e.x,e.z,8)<0)continue;for(let q=0;q<e.zm.polN&&i<max;q++)_polPone(e.zm.pol[q],i++,0.5);}
  for(let q=POL.caen.length-1;q>=0;q--){const p=POL.caen[q];p.vida-=dt;if(p.vida<=0){POL.caen.splice(q,1);continue;}
    if(p.y>p.piso+0.02){p.vy=Math.max(-1.5,p.vy-3*dt);p.y=Math.max(p.piso+0.02,p.y+p.vy*dt);p.x+=Math.sin(p.o+p.vida*5)*0.5*dt;p.z+=Math.cos(p.o+p.vida*4)*0.5*dt;}else p.vy=0;
    if(i<max){const s=p.s;p.s*=Math.min(1,p.vida);_polPone(p,i++,0);p.s=s;}}
  POL.m.count=i;POL.m.visible=i>0;POL.m.instanceMatrix.needsUpdate=true;polFocos(L,dt);
}
function polCae(e){
  const L=e.zm.pol;if(!L)return;const piso=groundYAt(e.x,e.z,e.y);puff(e.x,e.y+1.4,e.z,30,0x6e675c,3,1.5,-0.2,1.8);pesOye(e,"aleteo",1.2);
  for(let i=0;i<e.zm.polN;i+=2)POL.caen.push({...L[i],vy:0.6,piso,vida:3+Math.random()*3});if(POL.caen.length>400)POL.caen.splice(0,POL.caen.length-400);
}
// los focos que tengan cerca se apagan y vuelven cuando se van
function polFocos(L,dt){
  if((POL.t-=dt)>0)return;POL.t=0.4;const R=PES_T.polillas.apaga,cerca=l=>L.some(e=>Math.hypot(e.x-l.x,e.z-l.z)<R);
  for(const l of POL.apaga.keys())if(!cerca(l)){l.off=false;POL.apaga.delete(l);}
  if(L.length)for(const l of LS)if(!l.off&&!l.in&&!l.fire&&cerca(l)){l.off=true;POL.apaga.set(l,1);sfx("chispa",{v:0.5*clamp(1-Math.hypot(st.x-l.x,st.z-l.z)/40,0,1)});}
}

/* Metrorunners · js/juego/pesadillas-polillas.js — Las Polillas del Apagón en pantalla: cada nube son más de doscientas polillas de ceniza hechas por código,
   todas en una sola malla repetida. Revolotean en torno a la luz, forman una persona antes de atacar, envuelven, se dispersan y, al morir, caen como ceniza.
   También apagan los focos de la calle que tengan cerca (solo en este PC). Reglas en pesadillas-mentes.js. Solo navegador. Script clásico. */
"use strict";
const POL={n:230,nubes:6,m:null,caen:[],apaga:new Map(),t:0,u:{value:0},caras:null,conCara:new Set()};
// la cara que arma la nube al tomar forma: gente pálida que se quedó dormida en el apagón (tools/blender/pesadillas/polillas.py, tres en fila)
function polCaras(){
  if(POL.caras)return;POL.caras=[];_trajeArchivo("t_p_polillas").then(()=>{
    const g=glbGeometry("t_p_polillas"),mt=matPiel(g,false),P=g.attributes.position,I=g.index.array,B=[[],[],[]];
    for(let t=0;t<I.length;t+=3){const x=(P.getX(I[t])+P.getX(I[t+1])+P.getX(I[t+2]))/3;B[x<-0.21?0:x>0.21?2:1].push(I[t],I[t+1],I[t+2]);}
    for(const L of B){const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(L);const lo=new THREE.Vector3(1e9,1e9,1e9),hi=lo.clone().multiplyScalar(-1),v=new THREE.Vector3();for(const i of L){v.fromBufferAttribute(P,i);lo.min(v);hi.max(v);}
      q.boundingSphere=new THREE.Sphere(lo.clone().add(hi).multiplyScalar(0.5),hi.distanceTo(lo)/2);POL.caras.push({q,mt,c:lo.add(hi).multiplyScalar(0.5)});}
  }).catch(()=>{});
}
function polCara(e){const m=e.zm;if(m.polCara)return m.polCara;const C=POL.caras&&POL.caras[(m.polK??=(Math.random()*3|0))];if(!C)return null;
  const o=new THREE.Group(),me=new THREE.Mesh(C.q,C.mt);me.position.copy(C.c).negate();me.castShadow=false;o.add(me);o.visible=false;scene.add(o);POL.conCara.add(e);m.polV=0;return m.polCara=o;}
function polSinCara(e){const o=e.zm&&e.zm.polCara;if(o){scene.remove(o);e.zm.polCara=null;}POL.conCara.delete(e);}
// silueta: puntos repartidos dentro de una persona de 1,9 m, con los brazos abiertos
POL.gente=(()=>{const r=aRand(4177),L=[],C=[[0,1.72,0,0.14,0.17,0.14,12],[0,1.25,0,0.24,0.32,0.15,34],[0,0.88,0,0.2,0.14,0.14,12],[-0.14,0.42,0,0.1,0.44,0.1,16],[0.14,0.42,0,0.1,0.44,0.1,16],[-0.48,1.36,-0.12,0.3,0.1,0.09,15],[0.48,1.36,-0.12,0.3,0.1,0.09,15]];
  for(const [x,y,z,a,b,c,n] of C)for(let i=0;i<n;i++){const g=r()*6.283,q=Math.acos(2*r()-1),k=Math.cbrt(r());L.push([x+a*k*Math.sin(q)*Math.cos(g),y+b*k*Math.cos(q),z+c*k*Math.sin(q)*Math.sin(g)]);}return L;})();
// el dibujo: tres pares de alas distintos (moteada, la que tiene un ojo humano y la de la calavera) y, en el último cuadro, el pelo del cuerpo
function polDibujo(){
  const c=mkCanvas(1024,1024),x=c.getContext("2d"),r=aRand(991),T=512;x.clearRect(0,0,1024,1024);
  const ala=(q,del)=>{x.beginPath();if(del){x.moveTo(4,150);x.bezierCurveTo(90,40,330,-6,500,26);x.bezierCurveTo(516,60,492,110,470,128);x.bezierCurveTo(452,176,420,190,398,208);x.bezierCurveTo(300,262,120,262,4,236);}else{x.moveTo(4,292);x.bezierCurveTo(120,262,300,276,372,318);x.bezierCurveTo(398,352,366,392,350,404);x.bezierCurveTo(330,452,262,470,214,494);x.bezierCurveTo(120,500,36,452,4,392);}x.closePath();};
  const B=[["#6f675b","#3a342d","#b3a78f"],["#5b4a3d","#2a211c","#a98a63"],["#4d4c4c","#222122","#97938a"]];
  for(let q=0;q<3;q++){
    const [m,o,l]=B[q];x.save();x.translate((q%2)*T,(q>>1)*T);
    for(const del of [false,true]){
      const y0=del?0:262,yc=del?190:340,xr=4;x.save();ala(q,del);x.clip();x.fillStyle=m;x.fillRect(0,y0,T,T);
      for(let i=0;i<9;i++){const R=90+i*52;x.strokeStyle=i%2?o:l;x.globalAlpha=0.16+0.12*r();x.lineWidth=10+r()*22;x.beginPath();for(let k=0;k<=24;k++){const g=-1.2+k*0.11,w=R+14*Math.sin(k*1.7+i)+r()*8;x[k?"lineTo":"moveTo"](xr+Math.cos(g)*w,yc+Math.sin(g)*w*0.8);}x.stroke();}
      x.globalAlpha=1;for(let i=0;i<5200;i++){const g=-1.5+r()*3,w=r()*520,px=xr+Math.cos(g)*w,py=yc+Math.sin(g)*w*0.8,k=r();x.strokeStyle=k<0.45?o:k<0.8?m:l;x.globalAlpha=0.25+r()*0.4;x.lineWidth=1+r()*1.4;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.cos(g)*(6+r()*9),py+Math.sin(g)*(6+r()*9));x.stroke();} // escamas
      x.globalAlpha=0.75;x.strokeStyle="#191512";for(let i=0;i<9;i++){const g=-0.95+i*0.23+(del?-0.12:0.3);x.lineWidth=3.2-i*0.1;x.beginPath();x.moveTo(xr,yc);x.quadraticCurveTo(xr+Math.cos(g*0.6)*200,yc+Math.sin(g*0.6)*170,xr+Math.cos(g)*520,yc+Math.sin(g)*420);x.stroke();}
      x.globalAlpha=1;
      if(q===1){ // un ojo de persona que mira
        const ex=del?318:214,ey=del?116:382,e=del?1:0.8;x.save();x.translate(ex,ey);x.scale(e,e);x.rotate(-0.1);x.fillStyle="rgba(20,10,8,.75)";x.beginPath();x.ellipse(0,0,86,52,0,0,7);x.fill();x.beginPath();x.moveTo(-66,4);x.quadraticCurveTo(0,-50,66,0);x.quadraticCurveTo(0,42,-66,4);x.clip();x.fillStyle="#c9bda4";x.fillRect(-80,-60,160,120);x.strokeStyle="rgba(140,30,24,.75)";x.lineWidth=1.6;for(let i=0;i<16;i++){const g=r()*6.28;x.beginPath();x.moveTo(Math.cos(g)*66,Math.sin(g)*36);x.lineTo(Math.cos(g+0.2)*34,Math.sin(g+0.2)*20);x.stroke();}
        const ir=x.createRadialGradient(2,-2,5,2,-2,27);ir.addColorStop(0,"#0a0706");ir.addColorStop(0.42,"#0a0706");ir.addColorStop(0.5,"#8a6a34");ir.addColorStop(1,"#2c1c0e");x.fillStyle=ir;x.beginPath();x.arc(2,-2,27,0,7);x.fill();x.fillStyle="#f2ead8";x.beginPath();x.arc(-7,-11,5,0,7);x.fill();x.restore();
      }else if(q===2&&del){ // media calavera por ala: cuenca, nariz y dientes contra el cuerpo
        x.fillStyle="#b9ad92";x.beginPath();x.ellipse(60,172,104,78,0,0,7);x.fill();x.fillStyle="#0e0b0a";x.beginPath();x.ellipse(86,156,33,27,0.3,0,7);x.fill();x.beginPath();x.moveTo(0,186);x.lineTo(24,206);x.lineTo(0,214);x.fill();for(let i=0;i<5;i++)x.fillRect(8+i*17,224,4,22);
      }else{x.fillStyle=o;x.beginPath();x.ellipse(del?300:210,del?112:380,34,26,0,0,7);x.fill();x.fillStyle=l;x.beginPath();x.ellipse(del?304:212,del?110:378,13,10,0,0,7);x.fill();}
      x.restore();x.save();x.globalCompositeOperation="destination-out"; // cantos comidos y agujeros de ceniza
      for(let i=0;i<(del?13:10);i++){const g=-0.9+r()*1.7,w=del?430+r()*90:330+r()*80;x.beginPath();x.ellipse(xr+Math.cos(g)*w,yc+Math.sin(g)*w*0.6,6+r()*20,4+r()*10,r()*3,0,7);x.fill();}for(let i=0;i<3;i++){x.beginPath();x.ellipse(120+r()*240,(del?90:330)+r()*90,4+r()*9,3+r()*6,r()*3,0,7);x.fill();}x.restore();
    }x.restore();
  }
  x.fillStyle="#4a4239";x.fillRect(T,T,T,T);for(let i=0;i<5200;i++){const k=r();x.strokeStyle=k<0.4?"#25201b":k<0.75?"#6f6455":"#a3957d";x.globalAlpha=0.5;x.lineWidth=1.5+r()*2;const px=T+r()*T,py=T+r()*T;x.beginPath();x.moveTo(px,py);x.lineTo(px+(r()-0.5)*10,py+14+r()*18);x.stroke();}
  x.globalAlpha=0.5;x.fillStyle="#1c1714";for(let i=0;i<7;i++)x.fillRect(T,T+190+i*44,T,13);x.globalAlpha=1;const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;
}
function polMalla(){
  // cuerpo redondo y peludo, antenas, patas y cuatro alas con curva. "ala": -1 izquierda, 1 derecha, 0 cuerpo
  const P=[],U=[],A=[],I=[],v=(p,uv,al)=>{P.push(...p);U.push(uv[0]*0.5,0.5+uv[1]*0.5);A.push(al);return P.length/3-1;};
  for(const s of [-1,1])for(const [z0,z1,x1,v0,v1] of [[-0.72,0.06,1.02,1,0.49],[0.0,0.72,1.02,0.49,0]]){ // delantera y trasera: rejilla de 4 x 2, abombada
    const del=z0<-0.5,f=[];for(let i=0;i<=4;i++)for(let j=0;j<=2;j++){const a=i/4,b=j/2;f.push(v([s*(0.03+a*x1),(del?0.035:0.0)+0.1*Math.sin(a*2.6)-0.05*b*a,z0+(z1-z0)*b],[0.005+a*0.99,v0+(v1-v0)*b],s));}
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){const a=f[i*3+j],b=f[(i+1)*3+j],c=f[(i+1)*3+j+1],d=f[i*3+j+1];if(s>0)I.push(a,d,c,a,c,b);else I.push(a,c,d,a,b,c);}
  }
  const cu=(q,w)=>[1.02+q*0.96,-0.02-w*0.96],AN=[[-0.62,0.02],[-0.56,0.075],[-0.45,0.085],[-0.36,0.125],[-0.18,0.14],[-0.04,0.1],[0.14,0.105],[0.36,0.075],[0.56,0.012]],an=[]; // cabeza, tórax y abdomen
  AN.forEach(([z,R],k)=>{for(let i=0;i<=7;i++){const g=i/7*6.283;an.push(v([Math.sin(g)*R,Math.cos(g)*R*0.85-0.01,z],cu(i/7,k/8),0));}});
  for(let k=0;k<AN.length-1;k++)for(let i=0;i<7;i++){const a=an[k*8+i],b=an[k*8+i+1],c=an[(k+1)*8+i+1],d=an[(k+1)*8+i];I.push(a,c,b,a,d,c);}
  const tri=(a,b,c)=>{const q=[a,b,c].map(p=>v(p,cu(0.5,0.6),0));I.push(q[0],q[1],q[2]);};
  for(const s of [-1,1]){tri([s*0.03,0.03,-0.58],[s*0.16,0.1,-0.82],[s*0.07,0.05,-0.62]);tri([s*0.16,0.1,-0.82],[s*0.34,0.07,-1.0],[s*0.11,0.075,-0.72]);for(let k=0;k<3;k++){const z=-0.36+k*0.13;tri([s*0.08,-0.06,z-0.012],[s*0.26,-0.11,z-0.06+k*0.07],[s*0.08,-0.06,z+0.012]);tri([s*0.26,-0.11,z-0.06+k*0.07],[s*0.31,-0.26,z-0.04+k*0.1],[s*0.23,-0.1,z-0.04+k*0.07]);}}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(U),2));g.setAttribute("ala",new THREE.BufferAttribute(new Float32Array(A),1));g.setIndex(I);g.computeVertexNormals();
  POL.pin=new THREE.InstancedBufferAttribute(new Float32Array(POL.n*POL.nubes),1);POL.pin.setUsage(THREE.DynamicDrawUsage);g.setAttribute("pin",POL.pin);
  const tx=polDibujo(),mt=new THREE.MeshStandardMaterial({color:0x9a9286,map:tx,side:THREE.DoubleSide,alphaTest:0.4,roughness:0.95,metalness:0,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:0.07});
  mt.onBeforeCompile=sh=>{sh.uniforms.polT=POL.u;sh.vertexShader="attribute float ala,pin;uniform float polT;\n"+sh.vertexShader.replace("#include <uv_vertex>","#include <uv_vertex>\n{float q=mod(floor(pin*7.),5.);q=q<2.?0.:q<4.?1.:2.;if(ala!=0.){vec2 o=vec2(mod(q,2.)*.5,-floor(q*.5)*.5);vMapUv+=o;vEmissiveMapUv+=o;}}").replace("#include <begin_vertex>",`vec3 transformed=position;
float lx=abs(position.x),w=polT*(30.+mod(pin,7.)*3.)+pin*1.7,pa=ala*(.3+.95*sin(w-lx*.55)+(position.z>.0?.12:0.));if(ala!=0.){transformed=vec3(position.x*cos(pa)-position.y*sin(pa),position.y*cos(pa)+position.x*sin(pa),position.z);}else transformed.y-=.05*sin(w);`);};
  mt.customProgramCacheKey=()=>"polilla2";
  const m=POL.m=new THREE.InstancedMesh(g,mt,POL.n*POL.nubes);m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.count=0;m.castShadow=false;scene.add(m);
}
function polNube(e){const p=[];for(let i=0;i<POL.n;i++)p.push({x:e.x,y:e.y+1.6,z:e.z,g:Math.random()*6.283,f:0.6+Math.random()*1.6,r:0.35+Math.random()*1.25,h:Math.random(),o:Math.random()*99,s:Math.random()<0.07?0.15+Math.random()*0.06:0.05+Math.random()*0.05,ry:0,vy:0});return p;}
const _poM=new THREE.Matrix4(),_poQ=new THREE.Quaternion(),_poE=new THREE.Euler(),_poP=new THREE.Vector3(),_poS=new THREE.Vector3();
// a dónde quiere ir cada una según lo que hace la nube
function polAnima(e,dt){
  const m=e.zm,a=e.pes,t=performance.now()/1000,L=m.pol||(m.pol=polNube(e)),viva=clamp(e.hp/e.max,0.15,1),n=Math.ceil(POL.n*viva);m.polN=n;
  const acc=a.acc,c=Math.cos(e.g.rotation.y),s=Math.sin(e.g.rotation.y),ha=acc==="forma"?ariSuave(a.t/0.6):0,j=e.obj&&!enRed?e.obj.st:null;
  const J=j||(acc==="envuelve"?[st,...[...otros.values()].map(o=>o.pos)].reduce((b,p)=>!b||Math.hypot(p.x-e.x,p.z-e.z)<Math.hypot(b.x-e.x,b.z-e.z)?p:b,null):null),cx=acc==="envuelve"&&J?lerp(e.x,J.x,0.6):e.x,cz=acc==="envuelve"&&J?lerp(e.z,J.z,0.6):e.z;
  const fl=acc==="flecha",ju=acc==="junta"?ariSuave(a.t/0.7):fl?1:0;
  const vel=fl?16:ju?7:acc==="forma"?7:acc==="envuelve"?9:acc==="dispersa"?3:3.4;
  for(let i=0;i<n;i++){
    const p=L[i],g=p.g+t*p.f*(i%2?1:-1)*(acc==="envuelve"?2.6:1);let x,y,z;
    if(ha>0){const q=POL.gente[i%POL.gente.length],w=Math.sin(t*9+p.o)*0.03,k=1.12;x=(q[0]+w)*k;z=q[2]*k;y=q[1]*k+Math.sin(t*2)*0.04+0.1;const X=x*c+z*s,Z=-x*s+z*c;x=lerp(e.x+Math.cos(g)*p.r,e.x+X,ha);z=lerp(e.z+Math.sin(g)*p.r,e.z+Z,ha);y=e.y+y;}
    else if(acc==="envuelve"){const r=0.42+p.r*0.42;x=cx+Math.cos(g)*r;z=cz+Math.sin(g)*r;y=e.y+0.25+p.h*1.75+Math.sin(t*4+p.o)*0.12;}
    else if(ju){const w=p.r*lerp(1,0.2,ju),lg=(p.h-0.5)*(fl?3.4:2.2)*ju,X=Math.cos(g*2)*w;x=e.x+X*c+lg*s;z=e.z-X*s+lg*c;y=e.y+1.3+Math.sin(g*2)*w+Math.sin(t*38+p.o)*0.04;} // se aprietan en una flecha
    else if(acc==="dispersa"){const r=p.r*3.4;x=e.x+Math.cos(g*0.4)*r;z=e.z+Math.sin(g*0.4)*r;y=e.y+1.2+p.h*3.4;}
    else{const r=p.r*(0.8+0.25*Math.sin(t*1.3+p.o));x=e.x+Math.cos(g)*r;z=e.z+Math.sin(g)*r;y=e.y+1.1+p.h*1.9+Math.sin(t*2.1+p.o)*0.25;}
    const dx=x-p.x,dy=y-p.y,dz=z-p.z,d=Math.hypot(dx,dy,dz);if(d>14){p.x=x;p.y=y;p.z=z;continue;}
    const k=1-Math.exp(-vel*dt);p.x+=dx*k;p.y+=dy*k;p.z+=dz*k;if(d>0.05)p.ry=Math.atan2(-dx,-dz);
  }
  if(acc==="envuelve"&&J===st&&Math.random()<dt*3)sfx("aleteo",{v:0.6});
  const o=polCara(e);if(o){ // la cara aparece cuando se juntan en una persona y cuando te envuelven
    const qu=ha>0?ha:acc==="envuelve"?1:0;m.polV+=(qu-m.polV)*(1-Math.exp(-(qu>m.polV?5:3)*dt));o.visible=m.polV>0.04&&e.g.visible;
    if(o.visible){const k=PES_T.polillas.cara||1.25;o.scale.setScalar(k*(0.55+0.45*m.polV));if(acc==="envuelve"&&J){o.position.set(cx,e.y+1.55+Math.sin(t*1.7)*0.06,cz);o.rotation.set(0,Math.atan2(J.x-cx,J.z-cz),0);}else{o.position.set(e.x,e.y+1.72*1.12+0.12+Math.sin(t*2)*0.04,e.z);o.rotation.set(Math.sin(t*1.3)*0.06,e.g.rotation.y,Math.sin(t*0.9)*0.05);}}}
}
const _polPone=(p,i,inc)=>{POL.pin.array[i]=p.o;_poE.set(inc+Math.sin(p.o+POL.u.value*3)*0.5,p.ry,Math.sin(p.o*2+POL.u.value*4)*0.5);POL.m.setMatrixAt(i,_poM.compose(_poP.set(p.x,p.y,p.z),_poQ.setFromEuler(_poE),_poS.setScalar(p.s)));};
function polDibuja(dt){
  const L=enemies.filter(e=>e.pes&&e.pes.k==="polillas");if(!L.length&&!POL.caen.length){if(POL.m)POL.m.visible=false;polFocos(L,dt);return;}
  if(!POL.m)polMalla();polCaras();for(const e of POL.conCara)if(!L.includes(e))polSinCara(e);POL.u.value+=dt;let i=0;const max=POL.n*POL.nubes;
  for(const e of L){if(!e.zm.pol||!e.g.visible||pesSeVe(e.x,e.z,8)<0)continue;for(let q=0;q<e.zm.polN&&i<max;q++)_polPone(e.zm.pol[q],i++,0.5);}
  for(let q=POL.caen.length-1;q>=0;q--){const p=POL.caen[q];p.vida-=dt;if(p.vida<=0){POL.caen.splice(q,1);continue;}
    if(p.y>p.piso+0.02){p.vy=Math.max(-1.5,p.vy-3*dt);p.y=Math.max(p.piso+0.02,p.y+p.vy*dt);p.x+=Math.sin(p.o+p.vida*5)*0.5*dt;p.z+=Math.cos(p.o+p.vida*4)*0.5*dt;}else p.vy=0;
    if(i<max){const s=p.s;p.s*=Math.min(1,p.vida);_polPone(p,i++,0);p.s=s;}}
  POL.m.count=i;POL.m.visible=i>0;POL.m.instanceMatrix.needsUpdate=POL.pin.needsUpdate=true;polFocos(L,dt);
}
function polCae(e){
  polSinCara(e);const L=e.zm.pol;if(!L)return;const piso=groundYAt(e.x,e.z,e.y);puff(e.x,e.y+1.4,e.z,30,0x6e675c,3,1.5,-0.2,1.8);pesOye(e,"aleteo",1.2);
  for(let i=0;i<e.zm.polN;i+=2)POL.caen.push({...L[i],vy:0.6,piso,vida:3+Math.random()*3});if(POL.caen.length>400)POL.caen.splice(0,POL.caen.length-400);
}
// los focos que tengan cerca se apagan y vuelven cuando se van
function polFocos(L,dt){
  if((POL.t-=dt)>0)return;POL.t=0.4;const R=PES_T.polillas.apaga,cerca=l=>L.some(e=>Math.hypot(e.x-l.x,e.z-l.z)<R);
  for(const l of POL.apaga.keys())if(!cerca(l)){l.off=false;POL.apaga.delete(l);}
  if(L.length)for(const l of LS)if(!l.off&&!l.in&&!l.fire&&cerca(l)){l.off=true;POL.apaga.set(l,1);sfx("chispa",{v:0.5*clamp(1-Math.hypot(st.x-l.x,st.z-l.z)/40,0,1)});}
}

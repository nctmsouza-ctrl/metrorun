/* Metrorunners · js/juego/linea-piezas.js — lo que hay en el mapa para «La línea»: el interruptor de la calle, la escala, el cable por los techos con sus dos empalmes y el tramo roto,
   la radio de El Tendido, los once segundos de luz sobre Maipú y el horario de trenes que se alcanza a leer en PM-01.
   La luz es una onda que sale del interruptor: prende las ventanas lejanas (GFU.uMaipu, arquitectura.js), unos puntos tibios en las fachadas y el ambiente (linAmbiente).
   Reglas en linea.js; qué se muestra y cuándo, en linea-vista.js. Solo navegador. Script clásico: va antes de linea-vista.js. */
"use strict";
const LINP={g:null,foco:[],caja:[],hilo:{},puntos:null,horario:null},LIN_FOCO=0xff2f1c;
const linV=(x,y,z)=>new THREE.Vector3(x,y,z);
// un cable que cuelga entre dos puntos
function linTira(a,b,cae,r=0.022,n=18){
  const P=Array.from({length:7},(_,i)=>{const u=i/6,p=a.clone().lerp(b,u);p.y-=cae*4*u*(1-u);return p;});
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),n,r,6);
}
// los dos extremos de cada empalme, a la altura de las manos. s: -1 el que trae el cable, 1 el que lo lleva
const linPunta=(q,s)=>q===LIN_.hueco?linV(q.x-s*1.7,q.y+1.35,q.z+0.75):linV(q.x-s*0.34,q.y+1.12,q.z+(q===LIN_.empalmes[0]?-0.82:0.62));
function linArma(){
  const g=LINP.g=new THREE.Group(),I=LIN_.interruptor,E=LIN_.escala,[e1,e2]=LIN_.empalmes,H=LIN_.hueco,M={gris:conMat(0x5d665f),fe:conMat(0x4a5052),oxido:conMat(0x6b4a34),cable:conMat(0x15171a),loza:new THREE.MeshStandardMaterial({color:0xcfc8b4,roughness:0.25}),cobre:new THREE.MeshStandardMaterial({color:0xb5622e,roughness:0.35,metalness:0.8}),madera:conMat(0x4b3a2a)};
  const pon=(geo,m,x,y,z,rx=0,ry=0,rz=0,pa=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;pa.add(o);return o;},caja=(a,b,c)=>new THREE.BoxGeometry(a,b,c),cil=(r,h,n=12)=>new THREE.CylinderGeometry(r,r,h,n);
  const aisla=(x,y,z,pa=g)=>{for(let i=0;i<3;i++)pon(cil(0.075-0.012*i,0.05,14),M.loza,x,y+0.03+i*0.055,z,0,0,0,pa);};
  const foco=(x,y,z,k=1)=>{pon(cil(0.055,0.08),M.fe,x,y-0.05,z);const b=pon(new THREE.SphereGeometry(0.05,12,8),new THREE.MeshBasicMaterial({color:0x2a0a08}),x,y+0.02,z),h=glow(LIN_FOCO,1.1*k,1.1*k,0.8);b.castShadow=false;h.position.set(x,y+0.03,z);g.add(h);LINP.foco.push({b,h,k});};
  /* el interruptor: gabinete abierto, cuchilla de tres hojas con su manilla y la línea que sube al poste */
  const [cx,cz]=I.caja,y0=0.1;
  pon(cajaBisel(0.42,1.5,0.9),M.gris,cx-0.04,y0+0.75,cz);pon(caja(0.03,1.24,0.76),conMat(0x23292b),cx+0.18,y0+0.82,cz);
  const puerta=pon(cajaBisel(0.04,1.34,0.86),M.gris,cx+0.36,y0+0.8,cz-0.72,0,-0.95);puerta.castShadow=true;
  for(let i=0;i<3;i++){const z=cz-0.22+i*0.22;aisla(cx+0.2,y0+1.18,z);pon(caja(0.05,0.1,0.03),M.cobre,cx+0.23,y0+1.36,z);pon(caja(0.05,0.1,0.03),M.cobre,cx+0.23,y0+0.8,z);}
  const pal=LINP.pal=new THREE.Group();pal.position.set(cx+0.24,y0+0.8,cz);g.add(pal);
  for(let i=0;i<3;i++)pon(caja(0.018,0.54,0.05),M.cobre,0,0.27,-0.22+i*0.22,0,0,0,pal);pon(caja(0.05,0.05,0.56),M.madera,0.02,0.52,0,0,0,0,pal);pon(cil(0.024,0.34),conMat(0x8a2418),0.17,0.52,0,0,0,Math.PI/2,pal);
  foco(cx+0.1,y0+1.62,cz+0.3,0.8);
  const px=cx-0.1,pz=cz-0.75,alto=13.4;pon(new THREE.CylinderGeometry(0.11,0.16,alto,12),M.madera,px,alto/2,pz);pon(caja(0.09,0.1,1.5),M.madera,px,alto-0.5,pz);for(const d of [-0.6,0,0.6])aisla(px,alto-0.45,pz+d);
  pon(linTira(linV(cx,y0+1.5,cz-0.2),linV(px+0.14,alto-0.4,pz),0,0.026),M.cable,0,0,0);
  linDibujo(g);
  /* la escala por la fachada del mall chico */
  {const e=new THREE.Group(),h=E.techo+1.1,n=Math.floor((E.techo+0.1)/0.36);e.position.set(E.x,0,E.z);e.rotation.y=E.giro-Math.PI;for(const s of [-1,1])pon(caja(0.05,h,0.07),M.oxido,s*0.3,h/2+0.1,0.42,0,0,0,e);
    const R=new THREE.InstancedMesh(caja(0.58,0.035,0.045),M.oxido,n),m4=new THREE.Matrix4();for(let i=0;i<n;i++)R.setMatrixAt(i,m4.makeTranslation(0,0.35+i*0.36,0.42));R.computeBoundingSphere();e.add(R);g.add(e);}
  /* cajas de clima que sirven de grada entre techos */
  const mc=conMat(0x9aa09c);for(const [x0,x1,z0,z1,b,t] of LIN_.gradas){const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0,h=t-b;pon(cajaBisel(w-0.02,h-0.02,d-0.02),mc,x,b+h/2,z);pon(cil(Math.min(w,d)*0.34,0.05,24),M.fe,x,t-0.015,z);for(const s of [-1,1])for(let i=0;i<4;i++)pon(caja(w*0.8,0.025,0.02),M.fe,x,b+0.2+i*0.13,z+s*d/2);}
  /* el cable por los techos */
  const tubos=[],va=(a,b,c=0.15)=>{tubos.push(linTira(a,b,c));return b;},apoyo=(x,y,z,h=0.9)=>{pon(cil(0.035,h),M.oxido,x,y+h/2,z);pon(caja(0.34,0.04,0.34),M.oxido,x,y+0.02,z);aisla(x,y+h,z);return linV(x,y+h+0.17,z);};
  let p=va(linV(px,alto-0.28,pz),linV(-12.1,12.95,-71.4),0.7);aisla(-12.1,12.78,-71.4);p=va(p,linV(-13.6,11.6,-72.75),0.1);p=va(p,linPunta(e1,-1),0.12);
  p=va(linPunta(e1,1),linV(-17.6,11.6,-72.8),0.1);p=va(p,linV(-18.4,12.8,-73.1),0);p=va(p,apoyo(-19.5,12.5,-75.6));p=va(p,apoyo(-26.5,12.5,-78.6));p=va(p,linPunta(e2,-1),0.1);
  p=va(linPunta(e2,1),apoyo(-38.2,12.5,-79.2,0.5),0.1);p=va(p,apoyo(-44,10.15,-83.8),0.2);p=va(p,apoyo(-54,10.15,-84.6),0.25);p=va(p,linPunta(H,-1),0.2);
  p=va(linPunta(H,1),apoyo(-77,10.15,-84.6),0.25);p=va(p,linV(-79.6,10.3,-87.3),0.1);va(p,linV(-79.7,0.4,-87.75),0);
  const T=evFundirGeo(tubos),tm=new THREE.Mesh(T,M.cable);tm.castShadow=true;g.add(tm);
  /* cada empalme: dos aisladores en un caballete, con su foco rojo; las puntas van sueltas hasta que alguien las une */
  for(const q of [e1,e2]){
    const a=linPunta(q,-1),b=linPunta(q,1),z=a.z;pon(caja(1.15,0.07,0.09),M.madera,q.x,a.y-0.26,z);for(const s of [-0.5,0.5])pon(caja(0.07,a.y-0.26-q.y,0.07),M.madera,q.x+s,q.y+(a.y-0.26-q.y)/2,z);
    aisla(a.x,a.y-0.2,z);aisla(b.x,b.y-0.2,z);foco(q.x,a.y+0.42,z-0.02);pon(caja(0.05,0.62,0.04),M.madera,q.x,a.y+0.05,z-0.05);
    LINP.caja.push({q,a,b,L:tenHilo(8,0x15171a,false,6),R:tenHilo(8,0x15171a,false,6),nudo:pon(new THREE.TorusKnotGeometry(0.045,0.016,40,6,2,5),M.cobre,q.x,a.y-0.03,z)});
  }
  for(const c of LINP.caja)g.add(c.L,c.R);
  for(const s of [-1,1]){const a=linPunta(H,s);pon(cil(0.05,a.y-H.y),M.oxido,a.x,(a.y+H.y)/2-0.1,a.z);pon(caja(0.4,0.05,0.4),M.oxido,a.x,H.y+0.025,a.z);aisla(a.x,a.y-0.19,a.z);foco(a.x,a.y+0.3,a.z);}
  LINP.nudo=pon(new THREE.TorusKnotGeometry(0.055,0.018,48,6,2,5),M.cobre,H.x,H.y+1.22,H.z+0.75);LINP.nudo.visible=false;
  LINP.atado=[-1,1].map(s=>{const a=linPunta(H,s),o=new THREE.Group();for(let i=0;i<4;i++)pon(new THREE.TorusGeometry(0.07,0.017,6,16),M.cobre,a.x,a.y-0.2-i*0.034,a.z,Math.PI/2+0.12,0,0,o);o.visible=false;g.add(o);return o;}); // las vueltas del amarre
  for(const s of ["a","b"]){const h=LINP.hilo[s]=tenHilo(26,0x15171a,false,7);g.add(h);}
  /* su radio, al lado */
  const r=LINP.radio=new THREE.Group(),neg=conMat(0x23282a);pon(caja(0.1,0.24,0.06),neg,0,0.12,0,0,0,0,r);pon(new THREE.CylinderGeometry(0.008,0.012,0.22,8),neg,0.035,0.34,0,0,0,0,r);pon(caja(0.075,0.07,0.004),conMat(0x4a4f48),0,0.16,-0.031,0,0,0,r);
  LINP.led=pon(new THREE.SphereGeometry(0.009,8,8),new THREE.MeshBasicMaterial({color:0xff5030}),-0.03,0.225,-0.03,0,0,0,r);const l=glow(0xff7040,0.5,0.5,0.5);l.position.set(-0.03,0.24,-0.05);r.add(l);
  r.position.set(LIN_.radio.x,LIN_.radio.y,LIN_.radio.z);r.rotation.set(0,0.6,0.1);g.add(r);
  juntarGrupo(g,[LINP.pal,LINP.nudo,...LINP.atado,r,...LINP.foco.map(f=>f.b),...LINP.caja.flatMap(c=>[c.L,c.R,c.nudo]),LINP.hilo.a,LINP.hilo.b]);
  scene.add(g);return g;
}
// junta geometrías con índice en una sola
function evFundirGeo(L){
  const pos=[],nor=[];for(const q of L){const n=q.toNonIndexed();for(const v of n.attributes.position.array)pos.push(v);for(const v of n.attributes.normal.array)nor.push(v);}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));return g;
}
// en el muro del interruptor, la misma palanca rayada muchas veces, casi siempre abajo: nadie la explica
function linDibujo(g){
  const c=mkCanvas(1024,512),x=c.getContext("2d"),R=aRand(616);x.lineCap="round";
  for(let i=0;i<34;i++){const cx=50+R()*920,cy=60+R()*380,h=34+R()*42,sube=i%11===4,a=0.35+R()*0.45;x.strokeStyle=sube?`rgba(150,40,28,${a+0.2})`:`rgba(206,206,192,${a})`;x.lineWidth=2.5+R()*3;
    for(let n=0;n<2;n++){const j=()=>(R()-0.5)*4;x.strokeRect(cx+j(),cy+j(),h*0.55,h);x.beginPath();x.moveTo(cx+h*0.27+j(),cy+h*0.5+j());x.lineTo(cx+h*(0.75+R()*0.1),cy+h*(sube?0.12:0.92)+j());x.stroke();}}
  const m=new THREE.Mesh(new THREE.PlaneGeometry(1.3,0.65),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2}));
  const [cx,cz]=LIN_.interruptor.caja;m.position.set(cx-0.03,1,cz+0.455);m.scale.set(0.3,0.9,1);g.add(m);
}

/* ---- Maipú entero ---- */
const LIN_LUCES=15000; // de lejos se dibujan algo por delante de los techos, para que la ciudad entera se lea; de cerca alumbran las ventanas de verdad y se van
function linPuntos(){ // ventanas y faroles que se ven de lejos: puntos sobre las fachadas, sorteados una vez
  const R=aRand(1147),P=[],I=[],L=boxes.filter(b=>b.y1-b.y0>2.2&&b.y1<60&&Math.max(b.x1-b.x0,b.z1-b.z0)>3.5&&b.x1-b.x0<120&&b.z1-b.z0<120),S=L.map(b=>(b.x1-b.x0+b.z1-b.z0)*(b.y1-b.y0));const total=S.reduce((a,b)=>a+b,0)||1;
  L.forEach((b,i)=>{let n=S[i]/total*LIN_LUCES;n=Math.min(60,Math.floor(n)+(R()<n%1?1:0));const w=b.x1-b.x0,d=b.z1-b.z0;
    for(let k=0;k<n;k++){const y=b.y0+1.5+Math.floor(R()*Math.max(1,(b.y1-b.y0-1)/3))*3,u=R()*(w+d)*2,v=0.25;
      const q=u<w?[b.x0+u,b.z0-v]:u<w*2?[b.x0+u-w,b.z1+v]:u<w*2+d?[b.x0-v,b.z0+u-w*2]:[b.x1+v,b.z0+u-w*2-d];P.push(q[0],Math.min(y,b.y1-0.6),q[1]);I.push(0.5+R()*0.8,R());}});
  for(const l of LS)if(!l.in&&l.y>3&&l.y<14){P.push(l.x,l.y,l.z);I.push(2.6,0.9);} // los faroles, más grandes y blancos
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("aq",new THREE.Float32BufferAttribute(I,2));
  const m=new THREE.ShaderMaterial({uniforms:{uMaipu:GFU.uMaipu,uAlto:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:"uniform vec4 uMaipu;uniform float uAlto;attribute vec2 aq;varying vec3 vC;void main(){vec4 p=viewMatrix*vec4(position,1.);float d=length(p.xyz);p.xyz*=1.-min(.5,mix(1.6,16.,smoothstep(50.,140.,d))/d);gl_Position=projectionMatrix*p;float on=step(distance(position.xz,uMaipu.xy)+aq.y*26.,uMaipu.z)*uMaipu.w*(aq.x>2.?1.:smoothstep(28.,60.,d));gl_PointSize=on>0.?clamp(uAlto*aq.x*1.6/max(1.,-p.z),uAlto*.0065*min(aq.x,1.5),uAlto*.12):0.;vC=mix(vec3(1.,.62,.28),vec3(.92,.95,1.),step(.8,aq.y))*on*aq.x;if(on<=0.)gl_Position=vec4(0.,0.,2.,1.);}",
    fragmentShader:"varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.);gl_FragColor=vec4(vC*(a*1.6+smoothstep(.35,.1,d)*1.8),1.);}"});
  const o=LINP.puntos=new THREE.Points(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=4;scene.add(o);return o;
}
// t: segundos desde que se dio la luz; <0, apagado. La onda recorre todo en unos 3 s y al final parpadea y se corta de una vez
function linMaipu(t){
  const U=GFU.uMaipu.value,I=LIN_.interruptor,T=LIN_.luz;
  if(t<0||t>=T){U.w=LIN.p.noche?-1:0;U.z=0; // de noche, en la misión, ni una ventana
   if(LINP.puntos)LINP.puntos.visible=false;return 0;}
  if(!LINP.puntos)linPuntos();
  const fin=T-t,k=fin<0.9?(Math.sin(t*61)*Math.sin(t*37)>-0.1?0.9:0.25):Math.min(1,t/0.25)*(t<0.8&&Math.sin(t*70)<-0.4?0.35:1);
  U.set(I.x,I.z,30+Math.pow(t/3,1.5)*520,k);LINP.puntos.visible=true;LINP.puntos.material.uniforms.uAlto.value=renderer.domElement.height*0.9;return k;
}
// lo llama ciclo-dia.js después de poner la luz de la hora
const _linT=new THREE.Color(0xffb878);
function linAmbiente(ci){
  const k=Math.max(0,GFU.uMaipu.value.w)*(1-ci)*clamp(GFU.uMaipu.value.z/260,0,1);if(!k)return;
  ambL.color.lerp(_linT,0.35*k);ambL.intensity+=0.05*k;scene.fog.color.lerp(_linT,0.1*k);scene.background.copy(scene.fog.color);
}

/* ---- PM-01 ---- el horario de trenes, en el muro del andén: hasta que vuelve la luz no se alcanza a leer ---- */
CONFIG.linea.horario={x:3.7,y:-19.75,z:-123.72,giro:0,w:1.4,h:1.87}; // al fondo del andén, junto a la boca del túnel
function linHorario(){
  const Q=LIN_.horario,c=mkCanvas(768,1024),x=c.getContext("2d"),R=aRand(547);x.fillStyle="#cfc7ae";x.fillRect(0,0,768,1024);
  x.fillStyle="#7c1f22";x.fillRect(0,0,768,120);x.fillStyle="#efe7cf";x.font="bold 58px sans-serif";x.textAlign="center";x.fillText("HORARIO DE TRENES",384,80);
  x.fillStyle="#2a2824";x.font="bold 30px sans-serif";x.fillText("DIRECCIÓN PONIENTE · ÚLTIMOS SERVICIOS",384,172);x.font="34px monospace";
  const H=["20:10","20:34","21:02","21:30","22:05","22:40","23:15","23:50","0:25","1:10","2:00","3:15","4:30","5:47","6:20","6:44","7:02","7:18"];
  H.forEach((h,i)=>{const cx=i%3*230+154,cy=250+Math.floor(i/3)*108;x.fillText(h,cx,cy);x.fillStyle="rgba(42,40,36,0.25)";x.fillRect(cx-90,cy+30,180,2);x.fillStyle="#2a2824";});
  x.strokeStyle="rgba(158,28,22,0.85)";x.lineCap="round"; // a mano, dos vueltas
  {const i=H.indexOf("5:47"),cx=i%3*230+154,cy=238+Math.floor(i/3)*108;for(let v=0;v<2;v++){x.lineWidth=6-v*2;x.beginPath();for(let k=0;k<=30;k++){const a=k/30*6.7+0.6+v,q=1+0.05*Math.sin(a*2+v);x[k?"lineTo":"moveTo"](cx+Math.cos(a)*84*q,cy+Math.sin(a)*44*q);}x.stroke();}}
  for(let i=0;i<420;i++){x.fillStyle=`rgba(60,48,30,${R()*0.14})`;const s=R()*46;x.fillRect(R()*768,R()*1024,s,s*R());} // humedad y mugre
  const o=LINP.horario=new THREE.Group(),m=new THREE.Mesh(new THREE.PlaneGeometry(Q.w,Q.h),new THREE.MeshStandardMaterial({map:new THREE.CanvasTexture(c),roughness:0.85})),marco=new THREE.Mesh(cajaBisel(Q.w+0.12,Q.h+0.12,0.05),conMat(0x3c4244));m.position.z=0.03;m.receiveShadow=true;o.add(marco,m);
  const tubo=new THREE.Mesh(new THREE.BoxGeometry(Q.w*0.8,0.05,0.07),new THREE.MeshBasicMaterial({color:0xe8efe6}));tubo.position.set(0,Q.h/2+0.18,0.12);o.add(tubo);const l=glow(0xdfeadf,2.6,1.6,0.35);l.position.set(0,Q.h/2+0.1,0.2);o.add(l);
  o.position.set(Q.x,Q.y,Q.z);o.rotation.y=Q.giro;escenas.metroScene.add(o);return o;
}

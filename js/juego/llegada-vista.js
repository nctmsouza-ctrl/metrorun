/* Metrorunners · js/juego/llegada-vista.js — el último tramo antes de entrar a PM-01. En el muro rojo del fondo, una mano pintada por cada salida de la que se volvió (prog.sal.n); por las rendijas de la compuerta
   se cuela la luz de adentro; y arriba, el reflector del que nace el haz que barre el cielo (BALIZA, ciclo-aire.js).
   No suma luces ni choca. Números en CONFIG.volver.llegada. Solo navegador. Script clásico: va después de patio-vista.js. */
"use strict";
const LLG={g:null,cv:null,tex:null,n:-1,rendijas:[],foco:null};
// dónde va cada mano en el muro, en m desde el centro: [x, y, giro, tamaño, zurda, color]. Las primeras quedan al medio y a la altura del hombro; siempre las mismas
function llegadaManos(n){
  const {ancho:W,alto:H,junto}=CONFIG.volver.llegada.muro,a=azarDe(1206),L=[];
  for(let i=0,v=0;L.length<n&&v<4000;v++){const k=Math.min(1,0.25+L.length/26),x=(a()-0.5)*(W-0.3)*k,y=(a()-0.5)*(H-1)*Math.min(1,k+0.2)-0.3,t=a()<0.3?0.55+a()*0.15:0.8+a()*0.35;if(L.some(q=>Math.hypot(q[0]-x,(q[1]-y)*0.85)<junto))continue;L.push([x,y,(a()-0.5)*0.7,t,a()<0.4,["#cdbf9f","#c08530","#a3b0ab","#d2b885"][i++%4]]);}
  return L;
}
// una palma apoyada con pintura: dedos y palma separados, más cargada en las yemas y con chorreado
function llegadaMano(c,S,[x,y,giro,t,zurda,color],a){
  const cv=mkCanvas(220,260),k=cv.getContext("2d");k.translate(110,150);if(zurda)k.scale(-1,1);k.fillStyle=color;const g=(X,Y,rx,ry,r)=>{k.beginPath();k.ellipse(X,Y,rx,ry,r,0,6.3);k.fill();};
  g(2,28,38,30,-0.1);g(-22,40,17,28,0.35);g(26,36,13,26,-0.2);
  const abre=0.6+a()*0.9,gordo=0.85+a()*0.35,arr=a()<0.28?8+a()*26:0,L=[[-27,-20,-0.16,34],[-7,-30,-0.04,39],[14,-27,0.07,36],[33,-12,0.22,28]].map(([X,Y,r,l])=>[X,Y,r*abre+(a()-0.5)*0.09,l*(0.86+a()*0.26)]);for(const [X,Y,r,l] of L){const s=Math.sin(r),q=Math.cos(r);k.globalAlpha=0.6;g(X+s*l*0.6,Y-q*l*0.6,6.5*gordo,l*0.95,r);k.globalAlpha=1;g(X,Y,8*gordo,l*0.36,r);if(a()<0.85)g(X+s*l*0.72,Y-q*l*0.72,8*gordo,l*0.27,r);g(X+s*l*1.25,Y-q*l*1.25,8.5*gordo,l*0.24,r);if(arr){k.globalAlpha=0.35;g(X+s*l*1.25,Y-q*l*1.25+arr,7,arr,0);k.globalAlpha=1;}}
  g(-52,14,9,16,-0.75);g(-68,-6,9,14,-0.7);
  k.globalCompositeOperation="destination-out";for(let i=0;i<240;i++){k.fillStyle="rgba(0,0,0,"+a()*0.55+")";k.fillRect((a()-0.5)*190,(a()-0.6)*220,1+a()*6,1+a()*4);}g(3,24,13,8,0.3); // el hueco de la palma no toca el muro
  k.globalCompositeOperation="source-over";k.globalAlpha=0.75;for(let i=0;i<3;i++)if(a()<0.7){k.fillRect(-30+a()*60,40+a()*14,2+a()*2,14+a()*44);}
  c.save();c.translate(c.canvas.width/2+x*S,c.canvas.height/2-y*S);c.rotate(giro);const e=0.31*t*S/170;c.scale(e,e);c.globalAlpha=0.9;c.drawImage(cv,-110,-150);c.restore();
}
// «VOLVIMOS» a brocha, trazo por trazo: dónde se carga la pintura y por dónde se seca
const LLG_LETRA={V:[0.6,[[0,1],[0.3,0],[0.6,1]]],O:[0.62,[[0.31,1],[0.08,0.85],[0,0.5],[0.08,0.14],[0.31,0],[0.54,0.14],[0.62,0.5],[0.54,0.85],[0.33,1]]],L:[0.3,[[0.02,1],[0,0.02],[0.46,0]]],I:[0.05,[[0.02,1],[0.03,0]]],M:LTR_TRAZO.M,S:[0.5,[[0.48,0.86],[0.28,1],[0.05,0.88],[0.06,0.66],[0.42,0.42],[0.48,0.18],[0.25,0],[0,0.13]]]};
function llegadaLetras(c,S,txt,alto,y,a){
  const L=[...txt].map(q=>LLG_LETRA[q]),W=L.reduce((s,q)=>s+q[0]+0.24,-0.24);let x=-W/2;c.strokeStyle="#c4b697";c.lineCap=c.lineJoin="round";
  for(const [w,P] of L){const b=(a()-0.5)*0.09,Q=P.map(([X,Y])=>[c.canvas.width/2+(x+X+(a()-0.5)*0.04)*alto*S,y*S+(1-Y+b+(a()-0.5)*0.05)*alto*S]);
    // el cuerpo del trazo y encima los pelos de la brocha: cada uno se levanta y se seca por su cuenta
    const ancho=S*alto*0.13,curva=P.length>5,va=(ox,oy)=>{c.beginPath();c.moveTo(Q[0][0]+ox,Q[0][1]+oy);for(let i=1;i<Q.length;i++){const [X,Y]=Q[i],n=Q[i+1];curva&&n?c.quadraticCurveTo(X+ox,Y+oy,(X+n[0])/2+ox,(Y+n[1])/2+oy):c.lineTo(X+ox,Y+oy);}c.stroke();};
    c.lineCap="butt";c.globalAlpha=0.55;c.lineWidth=ancho*0.8;va(0,0);const largo=S*alto;for(let v=0;v<26;v++){const o=(v/25-0.5)*ancho*(1+a()*0.25);c.globalAlpha=0.25+a()*0.6;c.lineWidth=1+a()*ancho*0.09;c.setLineDash([largo*(0.3+a()*1.6),largo*(0.01+a()*0.14)]);c.lineDashOffset=-a()*largo;va(o*0.8,o*0.6);}c.setLineDash([]);c.lineCap="round";
    if(a()<0.6){const [X,Y]=Q.reduce((m,q)=>q[1]>m[1]?q:m);c.globalAlpha=0.7;c.lineWidth=S*0.012;c.beginPath();c.moveTo(X,Y);c.lineTo(X+1,Y+S*(0.08+a()*0.18));c.stroke();}x+=w+0.24;}
  c.globalAlpha=1;
}
// la pintura se saltó con el muro: placas donde se levantó el estuco, grano de hormigón y agua que la fue lavando
function llegadaGasta(c,S){
  const a=azarDe(404),W=c.canvas.width,H=c.canvas.height;c.save();c.globalCompositeOperation="destination-out";
  for(let i=0;i<210;i++){const x=a()*W,y=a()*H,r=S*(0.008+a()*a()*a()*0.075);c.fillStyle="rgba(0,0,0,"+(0.55+a()*0.45)+")";c.beginPath();for(let k=0;k<11;k++){const t=k/11*6.283,q=r*(0.4+a()*0.8);c[k?"lineTo":"moveTo"](x+Math.cos(t)*q*1.3,y+Math.sin(t)*q);}c.fill();}
  for(let i=0;i<9000;i++){c.fillStyle="rgba(0,0,0,"+a()*0.55+")";c.fillRect(a()*W,a()*H,1+a()*4,1+a()*3);}
  for(let i=0;i<26;i++){const x=a()*W,w=S*(0.01+a()*0.05),y=a()*H*0.5,h=H*(0.2+a()*0.5),q=c.createLinearGradient(0,y,0,y+h);q.addColorStop(0,"rgba(0,0,0,0)");q.addColorStop(0.3,"rgba(0,0,0,.4)");q.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=q;c.fillRect(x,y,w,h);}
  c.restore();
}
function llegadaPinta(n){
  const M=CONFIG.volver.llegada.muro,S=LLG.cv.width/M.ancho,c=LLG.cv.getContext("2d"),a=azarDe(77);LLG.n=n;c.clearRect(0,0,LLG.cv.width,LLG.cv.height);
  if(n>0){llegadaLetras(c,S,"VOLVIMOS",M.letra,0.1,azarDe(51));
  }
  for(const m of llegadaManos(Math.min(n,M.tope)))llegadaMano(c,S,m,a);llegadaGasta(c,S);LLG.tex.needsUpdate=true;
}
// una rendija entre latas dobladas: se angosta, se corta donde las hojas se tocan y se pierde hacia los bordes
function llegadaRendija(w,h,semilla){
  const alta=h>w,L=512,A=32,cv=mkCanvas(alta?A:L,alta?L:A),c=cv.getContext("2d"),a=azarDe(300+semilla),t=new THREE.CanvasTexture(cv);let k=0.6,v=0.6;t.colorSpace=THREE.SRGBColorSpace;
  for(let i=0;i<L;i++){if(i%14===0)v=a()<0.16?0.05:0.3+a()*0.7;k+=(v-k)*0.12;const e=Math.min(1,i/50,(L-i)/50),g=alta?c.createLinearGradient(0,0,A,0):c.createLinearGradient(0,0,0,A),s=0.06+0.34*k;
    g.addColorStop(0,"#000");g.addColorStop(0.5-s,"#000");g.addColorStop(0.5,`rgb(${[255,235,205].map(q=>Math.round(q*e*(0.25+0.75*k))).join()})`);g.addColorStop(0.5+s,"#000");g.addColorStop(1,"#000");c.fillStyle=g;c.fillRect(alta?0:i,alta?i:0,alta?A:1,alta?1:A);}
  return t;
}
function llegadaInstalar(){
  const C=CONFIG.volver.llegada,{sitio:[x,y,z],giro,ancho,alto}=C.muro,g=LLG.g=new THREE.Group();g.name="llegada";LLG.cv=mkCanvas(1536,Math.round(1536*alto/ancho));LLG.tex=new THREE.CanvasTexture(LLG.cv);LLG.tex.colorSpace=THREE.SRGBColorSpace;LLG.tex.anisotropy=8;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(ancho,alto),new THREE.MeshStandardMaterial({map:LLG.tex,emissive:0xffc27a,emissiveMap:LLG.tex,emissiveIntensity:0.03,transparent:true,roughness:0.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));m.receiveShadow=true;m.position.set(x,y,z);m.rotation.y=giro;g.add(m);
  const f=portonFarol(C.muro.farol,giro,PZM.YM),W=new THREE.MeshStandardMaterial({color:CIE.MAD,roughness:0.95}),tabla=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.36,0.035),W),brazo=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.035,0.2),W);tabla.position.set(0,0.36,0.012);tabla.rotation.z=0.03;brazo.position.set(0,0.35,0.09);for(const k of [tabla,brazo]){k.castShadow=k.receiveShadow=true;f.add(k);}g.add(f);const l=portonLava(4.4,3.6,1.5);l.position.set(x+Math.sin(giro)*0.01,y+0.4,z+Math.cos(giro)*0.01);l.rotation.y=giro;g.add(l);
  // rendijas: entre las dos hojas, por debajo y por la mirilla
  C.rendijas.forEach(([X,Y,Z,w,h],i)=>{const r=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:llegadaRendija(w,h,i),color:new THREE.Color(0xff9a45).multiplyScalar(7),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));r.position.set(X,Y,Z);r.rotation.y=Math.PI/2;g.add(r);const q=portonLava(w+0.8,h+0.8,1.5);q.position.set(X+0.012,Y,Z);q.rotation.y=Math.PI/2;g.add(q);LLG.rendijas.push(r,q);});
  const [px,pz,pr,pk]=C.piso;g.add(portonCharco(px,PZM.YM+0.05,pz,pr,pk));
  // el reflector: tambor en su horquilla sobre un mástil, con la luz que une el vidrio con el haz de lejos
  const R=C.reflector,F=new THREE.MeshStandardMaterial({color:0x4d534f,roughness:0.7,metalness:0.4,side:THREE.DoubleSide}),T=LLG.foco=new THREE.Group(),cil=(p,r0,r1,h,Y,o=false)=>{const k=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,24,1,o),F);k.position.y=Y;k.castShadow=true;p.add(k);return k;};
  cil(T,0.3,0.27,0.34,0,true);cil(T,0.27,0.12,0.16,-0.25);cil(T,0.325,0.325,0.04,0.17,true);const v=new THREE.Mesh(new THREE.CircleGeometry(0.29,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(CONFIG.mundo.foco.color).multiplyScalar(3)}));v.position.y=0.15;T.add(v,columnaLuz(CONFIG.mundo.foco.color,0.2,R.une,0.16));
  const boca=glow(CONFIG.mundo.foco.color,1.5,1.5,0.4);boca.position.y=0.25;T.add(boca);T.position.copy(BALIZA_XZ);const p=new THREE.Group();p.position.copy(T.position);for(const s of [-1,1]){const k=new THREE.Mesh(new THREE.BoxGeometry(0.04,0.5,0.07),F);k.position.set(s*0.35,-0.2,0);p.add(k);}const b=new THREE.Mesh(new THREE.BoxGeometry(0.74,0.05,0.07),F);b.position.y=-0.45;p.add(b);cil(p,0.045,0.05,T.position.y-R.pie,-0.45-(T.position.y-R.pie)/2);
  T.scale.setScalar(R.talla);for(const k of p.children.slice(0,3)){k.scale.setScalar(R.talla);k.position.multiplyScalar(R.talla);}g.add(T,p);scene.add(g);
}
function updLlegada(){
  const d=Math.hypot(BALIZA_XZ.x-st.x,BALIZA_XZ.z-st.z),ver=ciclo.on&&CIERRE.on&&!st.pm&&!red.duelo&&d<120;if(ver&&!LLG.g&&ciclo.fuera)llegadaInstalar();const g=LLG.g;if(!g)return;
  if(LLG.n!==prog.sal.n&&(LLG.n<0||!g.visible||!ciclo.fuera||d>30))llegadaPinta(prog.sal.n);g.visible=ver;if(!ver)return;
  LLG.foco.rotation.set(0,BALIZA.rotation.y,BALIZA.rotation.z,"YXZ");const t=performance.now()/1000,k=0.93+0.05*Math.sin(t*1.7)+0.02*Math.sin(t*9.1);LLG.rendijas.forEach((r,i)=>{if(i%2)r.material.opacity=0.5*k;});
}

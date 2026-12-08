/* Cyber-Vet · js/mundo/ciudad.js — barrios, lotes de geometría fusionada, torres por estilo e interiores de locales.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= CIUDAD: barrios, torres y estilos ================= */
const DIS=[
 {n:"CENTRO · PAJARITOS",col:"#22e8ff",fog:0x0b1420,amb:0x50688a,hs:0x6a86a8,hg:0x10141c,tint:0x0a2a4a},
 {n:"BARRIO CÍVICO",col:"#ffb030",fog:0x16110c,amb:0x7a6a55,hs:0x8a7a60,hg:0x14100a,tint:0x3a2808},
 {n:"POBLACIÓN GRAL. ORDÓÑEZ",col:"#ff6a30",fog:0x170c0c,amb:0x7a4a4a,hs:0x8a5a5a,hg:0x140808,tint:0x3a1410},
 {n:"LA COLONIA · EL CARMEN",col:"#ff7ab8",fog:0x120a16,amb:0x6a4a7a,hs:0x7a5a8a,hg:0x100814,tint:0x3a1030},
 {n:"TEMPLO VOTIVO",col:"#7ae8ff",fog:0x0a1218,amb:0x4a6a7a,hs:0x6a8a9a,hg:0x0a1014,tint:0x0a2a3a},
 {n:"PLAZA DE MAIPÚ",col:"#5dff8a",fog:0x07140e,amb:0x4a7a5e,hs:0x5a9a74,hg:0x0a140c,tint:0x0a3a1c},
 {n:"ESTADIO",col:"#ff4a20",fog:0x160a06,amb:0x7a4a3a,hs:0x8a5a4a,hg:0x120806,tint:0x3a1408},
 {n:"CAMPUS ORIENTE",col:"#c070ff",fog:0x0e0a18,amb:0x5a4a8a,hs:0x6a5a9a,hg:0x0c0814,tint:0x2a1048}];
function districtAt(x,z){if(x>16&&x<431&&z>-230&&z<-20)return 5;if(Math.hypot(x+845,z-20)<150)return 4;if(x>306&&z<-398||x>438&&z<-318)return 6;if(x>16&&x<438&&z<-230)return 1;
  if(x>438&&z<0)return 7;if(x>380&&z>0&&typeof xD==="function"&&x>xD(z))return 7;if(Math.abs(x)<150&&Math.abs(z)<160)return 0;return z<0?2:3;}
function inSafe(x,z){return (x>16&&x<431&&z>-230&&z<-20)||Math.hypot(x+845,z-20)<60;}
/* ---- lotes de geometría fusionada por material ---- */
const BATCH={};
// búfer tipado que crece al doble: evita arreglos JS dinámicos y la copia extra de Float32BufferAttribute
class GA{constructor(T,c){this.a=new T(c||1024);this.n=0;}
  g(k){const b=new this.a.constructor(Math.max(this.a.length*2,this.n+k));b.set(this.a);this.a=b;return b;}
  p1(x){let a=this.a;const n=this.n;if(n+1>a.length)a=this.g(1);a[n]=x;this.n=n+1;}
  p2(x,y){let a=this.a;const n=this.n;if(n+2>a.length)a=this.g(2);a[n]=x;a[n+1]=y;this.n=n+2;}
  p3(x,y,z){let a=this.a;const n=this.n;if(n+3>a.length)a=this.g(3);a[n]=x;a[n+1]=y;a[n+2]=z;this.n=n+3;}
  f32(){return this.a.slice(0,this.n);}
  idx(nv){const v=this.a.subarray(0,this.n);return new THREE.BufferAttribute(nv>65000?new Uint32Array(v):new Uint16Array(v),1);}}
function mkMat(key){const [t,a,b]=key.split("|");
  if(t==="R")return new THREE.MeshLambertMaterial({vertexColors:true,map:TX_CONC});
  if(t==="P")return new THREE.MeshLambertMaterial({vertexColors:true,map:TX_PAVE});
  if(t==="Q")return new THREE.MeshLambertMaterial({vertexColors:true,map:TX_TILE});
  if(t==="G")return new THREE.MeshLambertMaterial({vertexColors:true,map:TX_GRND});
  if(t==="E")return new THREE.MeshBasicMaterial({vertexColors:true});
  if(t==="X")return new THREE.MeshBasicMaterial({map:glowTex,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
  if(t==="w"){const T=winTex(a);return new THREE.MeshLambertMaterial({map:T.map,emissive:0xffffff,emissiveMap:T.em,emissiveIntensity:0.85});}
  if(t==="r")return new THREE.MeshLambertMaterial({color:parseInt(a)});
  if(t==="e")return new THREE.MeshBasicMaterial({color:parseInt(a)});
  if(t==="s")return new THREE.MeshBasicMaterial({map:iconTex(a,b),fog:false});
  if(t==="t")return new THREE.MeshBasicMaterial({map:txtTex(a,b),fog:false});
  if(t==="x")return new THREE.MeshBasicMaterial({map:glowTex,color:parseInt(a),opacity:parseFloat(b||"0.5"),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});}
function bat(key){return BATCH[key]||(BATCH[key]={key,pos:new GA(Float32Array),nor:new GA(Float32Array),uv:new GA(Float32Array),idx:new GA(Uint32Array),col:new GA(Float32Array),n:0});}
const VCK={};function vcOf(key){let v=VCK[key];if(v)return v;const [t,a,b]=key.split("|"),c=parseInt(a),f=t==="x"?parseFloat(b||"0.5"):1;
  return VCK[key]=[t==="r"?"R":t==="e"?"E":t==="p"?"P":t==="q"?"Q":t==="g"?"G":"X",((c>>16)&255)/255*f,((c>>8)&255)/255*f,(c&255)/255*f];}
function quad(key,p0,p1,p2,p3,nx,ny,nz,u,v){const t0=key.charCodeAt(0),vc=(key[1]==="|"&&(t0===114||t0===101||t0===120||t0===112||t0===113||t0===103))?vcOf(key):null;
  {const T=vc?vc[0]:(t0===119?"W":""),sc=T==="R"?3:T==="P"?2.4:T==="Q"?2:T==="G"?4:T==="W"?12:0;if(sc){u=Math.hypot(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2])/sc;v=Math.hypot(p3[0]-p0[0],p3[1]-p0[1],p3[2]-p0[2])/sc;if(v<1e-4)v=Math.hypot(p2[0]-p0[0],p2[1]-p0[1],p2[2]-p0[2])/sc;}}
  const B=bat((vc?vc[0]:key)+"@"+Math.floor((p0[0]+1200)/500)+"."+Math.floor((p0[2]+800)/500)),b=B.n;
  for(let q=0;q<4;q++){const p=q===0?p0:q===1?p1:q===2?p2:p3;B.pos.p3(p[0],p[1],p[2]);B.nor.p3(nx,ny,nz);if(vc)B.col.p3(vc[1],vc[2],vc[3]);}
  B.uv.p2(0,0);B.uv.p2(u,0);B.uv.p2(u,v);B.uv.p2(0,v);B.idx.p3(b,b+1,b+2);B.idx.p3(b,b+2,b+3);B.n+=4;}
// caja: lados con textura de ventanas (u,v por celda), techo con otro material
function box(x,y,z,w,h,d,side,roof,collide,cell){
  const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,y0=y,y1=y+h,cw=cell?cell[0]:6,ch=cell?cell[1]:12;
  quad(side,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],0,0,1,w/cw,h/ch);
  quad(side,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],0,0,-1,w/cw,h/ch);
  quad(side,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],1,0,0,d/cw,h/ch);
  quad(side,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],-1,0,0,d/cw,h/ch);
  quad(roof||side,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],0,1,0,1,1);
  if(collide!==false)addBox(x,y,z,w,h,d,"b");}
function flat(x,y,z,w,h,d,key){box(x,y,z,w,h,d,key,key,false);} // sin colisión, un solo material
function sign(kind,col,x,y,z,face,w,h,light){const key="s|"+kind+"|"+col,hw=w/2;
  if(face==="n")quad(key,[x-hw,y-h/2,z],[x+hw,y-h/2,z],[x+hw,y+h/2,z],[x-hw,y+h/2,z],0,0,1,1,1);
  else if(face==="s")quad(key,[x+hw,y-h/2,z],[x-hw,y-h/2,z],[x-hw,y+h/2,z],[x+hw,y+h/2,z],0,0,-1,1,1);
  else if(face==="e")quad(key,[x,y-h/2,z+hw],[x,y-h/2,z-hw],[x,y+h/2,z-hw],[x,y+h/2,z+hw],1,0,0,1,1);
  else quad(key,[x,y-h/2,z-hw],[x,y-h/2,z+hw],[x,y+h/2,z+hw],[x,y+h/2,z-hw],-1,0,0,1,1);
  const gx=face==="e"?0.5:face==="w"?-0.5:0,gz=face==="n"?0.5:face==="s"?-0.5:0;
  glowAt(parseInt(col.replace("#","0x")),x+gx,y,z+gz,w*1.8,h*1.8,0.35);if(light!==false)lightAt(parseInt(col.replace("#","0x")),x+gx*3,y,z+gz*3,0.7);}
function glowAt(col,x,y,z,sx,sy,op){const key="x|"+col+"|"+(Math.round((op==null?0.5:op)*10)/10),h=sx/2,k=sy/2;quad(key,[x-h,y-k,z],[x+h,y-k,z],[x+h,y+k,z],[x-h,y+k,z],0,0,1,1,1);
  quad(key,[x,y-k,z-h],[x,y-k,z+h],[x,y+k,z+h],[x,y+k,z-h],1,0,0,1,1);}
const LS=[];function lightAt(col,x,y,z,k){LS.push({x,y,z,col,k:k||1});}
const BATM=[];  // mallas de lotes estáticos: se ocultan pasada la niebla (ver updArq)
function flushBatches(){for(const k in BATCH){const B=BATCH[k];if(!B.n)continue;const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(B.pos.f32(),3));g.setAttribute("normal",new THREE.BufferAttribute(B.nor.f32(),3));g.setAttribute("uv",new THREE.BufferAttribute(B.uv.f32(),2));if(B.col.n)g.setAttribute("color",new THREE.BufferAttribute(B.col.f32(),3));
  g.setIndex(B.idx.idx(B.n));
  const base=k.split("@")[0];const m=new THREE.Mesh(g,MATB[base]||(MATB[base]=mkMat(base)));g.computeBoundingSphere();if(k.startsWith("X"))m.renderOrder=3;scene.add(m);if(m.material.fog!==false)BATM.push(m);}  // letreros/brillos sin niebla se ven de lejos: no se ocultan
  for(const k in BATCH)delete BATCH[k];}
const MATB={};
/* ---- texturas de ventanas por estilo ---- */
const WT={};
function winTex(id){if(WT[id])return WT[id];const [wall,line,lit,pl,kind]=WSTY[id];const S=512,B=128,a=mkCanvas(S,S),b=mkCanvas(S,S),x=a.getContext("2d"),y=b.getContext("2d");
  const ruin=id[0]==="p";
  x.fillStyle=wall;x.fillRect(0,0,S,S);blobs(x,S,S,60,12,70,["rgba(255,255,255,.07)","rgba(0,0,0,.14)","rgba(30,20,10,.1)"]);speck(x,S,S,6000,["rgba(0,0,0,.16)","rgba(255,255,255,.08)"],2);
  y.fillStyle="#000";y.fillRect(0,0,S,S);
  const frame="rgba(230,230,235,.35)";
  for(let f=0;f<4;f++){const fy=f*B;
    x.fillStyle=line;x.fillRect(0,fy+B-9,S,9);x.fillStyle="rgba(255,255,255,.10)";x.fillRect(0,fy+B-9,S,2);
    for(let k=0;k<4;k++){const bx=k*B;if(kind===0){x.fillStyle="rgba(0,0,0,.10)";x.fillRect(bx,fy,3,B);}
      let ww=58,wh=72,wx=bx+(B-58)/2,wy=fy+22;if(kind===1){ww=30;wh=96;wx=bx+(B-30)/2;wy=fy+12;}if(kind===2){ww=66;wh=86;wx=bx+(B-66)/2;wy=fy+16;}
      const broken=ruin?rng()<0.45:rng()<0.1,on=!broken&&rng()<pl;
      // marco y alféizar
      x.fillStyle=frame;x.fillRect(wx-4,wy-4,ww+8,wh+8);x.fillStyle="rgba(0,0,0,.35)";x.fillRect(wx-1,wy-1,ww+2,wh+2);
      x.fillStyle="rgba(210,210,215,.55)";x.fillRect(wx-8,wy+wh+3,ww+16,5);x.fillStyle="rgba(0,0,0,.25)";x.fillRect(wx-8,wy+wh+8,ww+16,3);
      const gs=x.createLinearGradient(0,wy+wh+8,0,wy+wh+40);gs.addColorStop(0,"rgba(15,12,10,.25)");gs.addColorStop(1,"rgba(15,12,10,0)");x.fillStyle=gs;x.fillRect(wx,wy+wh+8,ww,32);
      if(on){const col=lit[(rng()*lit.length)|0];const g=x.createLinearGradient(0,wy,0,wy+wh);g.addColorStop(0,col);g.addColorStop(1,"rgba(40,20,10,1)");
        x.fillStyle=g;x.fillRect(wx,wy,ww,wh);y.fillStyle=col;y.globalAlpha=0.9;y.fillRect(wx,wy,ww,wh);y.globalAlpha=1;
        if(rng()<0.6){const cw=ww*(0.25+rng()*0.2);x.fillStyle="rgba(0,0,0,.35)";x.fillRect(wx,wy,cw,wh);x.fillRect(wx+ww-cw*0.7,wy,cw*0.7,wh);y.fillStyle="rgba(0,0,0,.6)";y.fillRect(wx,wy,cw,wh);y.fillRect(wx+ww-cw*0.7,wy,cw*0.7,wh);}
        if(rng()<0.3){x.fillStyle="rgba(10,6,10,.75)";y.fillStyle="#000";const sx=wx+ww*0.3+rng()*ww*0.3;x.fillRect(sx,wy+wh*0.35,10,wh*0.65);x.fillRect(sx-3,wy+wh*0.3,16,10);y.fillRect(sx,wy+wh*0.35,10,wh*0.65);}}
      else{const g=x.createLinearGradient(wx,wy,wx+ww,wy+wh);g.addColorStop(0,"#1a2230");g.addColorStop(0.5,"#0a0e16");g.addColorStop(1,"#141a26");x.fillStyle=g;x.fillRect(wx,wy,ww,wh);
        x.fillStyle="rgba(150,180,220,.10)";x.beginPath();x.moveTo(wx+ww*0.2,wy);x.lineTo(wx+ww*0.45,wy);x.lineTo(wx+ww*0.1,wy+wh);x.lineTo(wx-0,wy+wh);x.fill();}
      if(kind!==1){x.fillStyle="rgba(200,200,205,.45)";x.fillRect(wx+ww/2-1.5,wy,3,wh);y.fillStyle="#000";y.fillRect(wx+ww/2-1.5,wy,3,wh);}
      if(broken){x.strokeStyle="rgba(220,230,240,.45)";x.lineWidth=1;for(let i=0;i<5;i++){x.beginPath();const cx=wx+rng()*ww,cy=wy+rng()*wh;x.moveTo(cx,cy);x.lineTo(cx+(rng()-0.5)*40,cy+(rng()-0.5)*40);x.stroke();}
        if(rng()<0.6){x.fillStyle="#5a4028";for(let i=0;i<3;i++){x.save();x.translate(wx+ww/2,wy+12+i*wh/3);x.rotate((rng()-0.5)*0.4);x.fillRect(-ww/2-4,-5,ww+8,10);x.fillStyle="rgba(0,0,0,.3)";x.fillRect(-ww/2-4,3,ww+8,2);x.fillStyle="#5a4028";x.restore();}}
        if(ruin&&rng()<0.5){const g=x.createLinearGradient(0,wy,0,wy-50);g.addColorStop(0,"rgba(5,4,4,.7)");g.addColorStop(1,"rgba(5,4,4,0)");x.fillStyle=g;x.fillRect(wx-6,wy-50,ww+12,52);}}
      if(kind===2){x.fillStyle="rgba(30,30,35,.9)";x.fillRect(wx-6,wy+wh-28,ww+12,3);x.fillRect(wx-6,wy+wh-2,ww+12,3);for(let i=0;i<=ww+12;i+=7)x.fillRect(wx-6+i,wy+wh-28,2,28);}
      if(rng()<0.22&&kind!==2){const ax=wx+ww+6>bx+B-26?wx-30:wx+ww+8,ay=wy+wh-18;x.fillStyle="#b8bcc4";x.fillRect(ax,ay,24,16);x.fillStyle="rgba(0,0,0,.4)";for(let i=0;i<5;i++)x.fillRect(ax+3+i*4,ay+3,2,10);
        x.fillStyle="rgba(10,10,10,.3)";x.fillRect(ax+10,ay+16,2,20);}}}
  return WT[id]={map:smoothT(new THREE.CanvasTexture(a)),em:smoothT(new THREE.CanvasTexture(b))};}

// id -> [muro, líneas, colores encendidos, prob. encendido, tipo (0 rejilla,1 ranura,2 balcón)]
const WSTY={
 g0:["#2c3648","#1a2230",["#22e8ff","#ffffff","#ff4060","#ffd23f"],0.34,0],
 g1:["#4a2e2e","#2a1a1a",["#ffd23f","#ff4060","#22e8ff"],0.30,0],
 g2:["#1e2838","#101824",["#22e8ff","#7ad8ff","#ffffff"],0.42,1],
 c0:["#4a1418","#26080c",["#ff3040","#ffb030","#ffd23f"],0.42,1],
 c1:["#2a1a22","#140a10",["#ffb030","#ff7a2a","#ff3040"],0.38,0],
 s0:["#b4502a","#6a2a14",["#ffd23f","#22e8ff","#ffffff"],0.30,0],
 s1:["#2a86a6","#145068",["#ffd23f","#ff5fa8","#ffffff"],0.30,0],
 s2:["#c89a2a","#7a5a14",["#22e8ff","#ff4060","#ffffff"],0.28,0],
 s3:["#6a8a3a","#34481a",["#ffd23f","#ff7a2a","#ffffff"],0.28,0],
 s4:["#a8407a","#5a1a40",["#ffd23f","#22e8ff","#ffffff"],0.30,0],
 k0:["#e89ab8","#a85a7a",["#ffffff","#ffd23f","#22e8ff"],0.36,2],
 k1:["#4ac4c0","#1a7a7a",["#ffffff","#ff7ab8","#ffd23f"],0.36,2],
 k2:["#f0d27a","#b08a2a",["#ffffff","#ff4a8a","#22e8ff"],0.34,2],
 k3:["#f08a6a","#a8402a",["#ffffff","#ffd23f","#22e8ff"],0.34,2],
 p0:["#3a2e28","#1e1612",["#ff6a20","#ffb030"],0.07,0],
 p1:["#2e2a2e","#161216",["#ff4a20","#ff8a2a"],0.05,1],
 h0:["#2a3050","#141830",["#ffd23f","#22e8ff","#ff2bd6","#ffffff"],0.4,0],
 h1:["#3a2a50","#1c1230",["#ff2bd6","#22e8ff","#ffd23f"],0.4,2]};
/* ---- pictogramas neón (en vez de texto) ---- */
const ICT={};
function iconTex(kind,col){const k=kind+col;if(ICT[k])return ICT[k];const c=mkCanvas(96,96),x=c.getContext("2d");
  x.fillStyle="#0a0618";x.fillRect(0,0,96,96);x.strokeStyle=col;x.fillStyle=col;x.lineWidth=3;x.strokeRect(4,4,88,88);
  x.lineWidth=6;x.lineCap=x.lineJoin="round";x.translate(48,48);const L=(...p)=>{x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke();};
  const A=(cx,cy,r,a0,a1)=>{x.beginPath();x.arc(cx,cy,r,a0,a1);x.stroke();};
  switch(kind){
   case"bowl":A(0,-4,26,0,Math.PI);L(-26,-4,26,-4);L(-8,-22,-4,-30,0,-22,4,-30);L(10,-6,28,-34);L(16,-6,32,-30);break;
   case"lantern":x.strokeRect(-14,-20,28,34);L(-8,-28,8,-28);L(-8,-20,-8,14);L(8,-20,8,14);L(0,14,0,32);L(-14,-4,14,-4);break;
   case"fish":x.beginPath();x.ellipse(-4,0,26,16,0,0,6.3);x.stroke();L(22,0,36,-14,36,14,22,0);x.beginPath();x.arc(-16,-3,3,0,6.3);x.fill();break;
   case"dragon":L(-34,20,-22,-10,-6,14,8,-14,22,10,34,-20);L(-22,-10,-26,-20);L(8,-14,6,-26);L(34,-20,26,-30);break;
   case"coin":A(0,0,28,0,6.3);x.strokeRect(-9,-9,18,18);break;
   case"star":{const p=[];for(let i=0;i<10;i++){const r=i%2?12:30,a=-Math.PI/2+i*Math.PI/5;p.push(Math.cos(a)*r,Math.sin(a)*r);}L(...p,p[0],p[1]);}break;
   case"cup":L(-18,-14,-14,20,14,20,18,-14,-18,-14);A(22,2,10,-1.5,1.5);L(-6,-24,-2,-32,2,-24,6,-32);break;
   case"bolt":L(8,-34,-14,4,2,4,-10,34);break;
   case"cross":x.strokeRect(-30,-30,60,60);L(0,-18,0,18);L(-18,0,18,0);break;
   case"sun":A(0,0,14,0,6.3);for(let i=0;i<8;i++){const a=i*Math.PI/4;L(Math.cos(a)*22,Math.sin(a)*22,Math.cos(a)*34,Math.sin(a)*34);}break;
   case"mount":L(-36,26,-12,-18,4,8,16,-6,36,26,-36,26);A(22,-22,7,0,6.3);break;
   case"flame":L(0,-34,-18,0,-14,22,0,30,14,22,18,0,6,-10,0,-34);break;
   case"heart":x.beginPath();x.moveTo(0,26);x.bezierCurveTo(-40,-6,-20,-34,0,-12);x.bezierCurveTo(20,-34,40,-6,0,26);x.stroke();break;
   case"palm":L(0,34,4,6,-2,-16);L(-2,-16,-26,-10);L(-2,-16,22,-12);L(-2,-16,-18,-30);L(-2,-16,16,-30);L(-2,-16,-2,-34);break;
   case"wave":for(let j=-18;j<=18;j+=18){x.beginPath();x.moveTo(-34,j);x.bezierCurveTo(-20,j-12,-10,j+12,0,j);x.bezierCurveTo(10,j-12,20,j+12,34,j);x.stroke();}break;
   case"glass":L(-26,-26,26,-26,0,6,-26,-26);L(0,6,0,28);L(-14,30,14,30);A(14,-14,5,0,6.3);break;
   case"eye":x.beginPath();x.moveTo(-34,0);x.quadraticCurveTo(0,-30,34,0);x.quadraticCurveTo(0,30,-34,0);x.stroke();A(0,0,9,0,6.3);break;
   case"key":A(-16,0,13,0,6.3);L(-3,0,34,0);L(22,0,22,12);L(30,0,30,10);break;
   case"skull":A(0,-4,24,0,6.3);L(-10,20,-10,32);L(10,20,10,32);x.beginPath();x.arc(-9,-6,5,0,6.3);x.arc(9,-6,5,0,6.3);x.fill();break;
   case"gear":A(0,0,16,0,6.3);for(let i=0;i<8;i++){const a=i*Math.PI/4;L(Math.cos(a)*22,Math.sin(a)*22,Math.cos(a)*34,Math.sin(a)*34);}break;
   case"pepper":L(-20,-24,-10,-10,0,6,8,22,22,30);L(-20,-24,-30,-30);L(-20,-24,-8,-28);break;
   case"guitar":A(-6,10,18,0,6.3);L(8,-4,34,-30);L(30,-34,38,-26);break;
   default:A(0,0,26,0,6.3);}
  return ICT[k]=nearest(new THREE.CanvasTexture(c));}

/* ---- constructores de torres por estilo ---- */
const rn=(a,b)=>a+rng()*(b-a),rni=(a,b)=>Math.floor(rn(a,b+1)),pk=a=>a[(rng()*a.length)|0];
const hx=c=>"0x"+c.toString(16).padStart(6,"0");
function strip(x,y,z,w,h,d,col){flat(x,y,z,w,h,d,"e|"+hx(col));}
function roofKey(c){return "r|"+hx(c);}
function beacon(x,y,z,col){strip(x,y,z,0.7,0.7,0.7,col);glowAt(col,x,y,z,9,9,0.6);lightAt(col,x,y-2,z);}
function mmAdd(x,z,w,d){mmShapes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});}
function facade(kind,col,cx,cz,w,d,y,faces){
  for(const f of faces){let px=cx,pz=cz;if(f==="n")pz=cz+d/2+0.05;else if(f==="s")pz=cz-d/2-0.05;else if(f==="e")px=cx+w/2+0.05;else px=cx-w/2-0.05;sign(kind,col,px,y,pz,f,5.2,5.2);}}
// ---- AVENIDA NEÓN (gringo): rascacielos escalonados art decó
function gringoTower(cx,cz,w,d,H){const sty=pk(["g0","g1","g2"]),sk="w|"+sty,roof=roofKey(0x10161f),acc=pk([0x22e8ff,0xffffff,0xff3050]);
  const t0=rn(10,16);box(cx,0,cz,w,t0,d,sk,roof);mmAdd(cx,cz,w,d);
  let y=t0,ww=w*0.82,dd=d*0.82;const h1=H*0.5;box(cx,y,cz,ww,h1,dd,sk,roof);y+=h1;
  for(const [sx,sz] of [[1,1],[-1,1],[1,-1],[-1,-1]])strip(cx+sx*ww/2,t0,cz+sz*dd/2,0.5,h1,0.5,acc);
  ww*=0.74;dd*=0.74;const h2=H*0.3;box(cx,y,cz,ww,h2,dd,sk,roof);y+=h2;
  strip(cx,y-h2,cz+dd/2+0.1,ww*0.12,h2,0.3,0xffffff);
  ww*=0.6;dd*=0.6;const h3=H-y-H*0.07;box(cx,y,cz,ww,h3,dd,sk,roof);y+=h3;
  strip(cx,y,cz,0.9,H*0.07+6,0.9,0x2a3446);beacon(cx,y+H*0.07+6,cz,0xff2030);
  facade(pk(["star","cup","bolt","cross","gear","eye"]),pk(["#22e8ff","#ff3050","#ffd23f","#ffffff"]),cx,cz,w,d,rn(5,9),["n","s"].slice(0,rni(1,2)));
  if(rng()<0.6){const tx=cx+rn(-w/3,w/3),tz=cz+rn(-d/3,d/3);strip(tx,t0,tz,2,2.4,2,0x3a2a22);flat(tx,t0+2.4,tz,2.4,0.4,2.4,roofKey(0x2a1c16));}}
// ---- BARRIO LINTERNA (chino): pagodas verticales con techos de teja y faroles
function chinoTower(cx,cz,w,d,H){const sty=pk(["c0","c1"]),sk="w|"+sty,roofk=roofKey(0x6a1418),gold=0xffb030;
  const n=Math.max(5,Math.floor(H/13));let y=0;mmAdd(cx,cz,w,d);addBox(cx,0,cz,w,H,d,"b");
  for(let i=0;i<n;i++){const k=1-i*0.012,ww=w*k,dd=d*k,hh=H/n-1.6;box(cx,y,cz,ww,hh,dd,sk,sk,false);y+=hh;
    flat(cx,y,cz,ww+3.2,0.7,dd+3.2,roofk);flat(cx,y+0.7,cz,ww+1.2,0.5,dd+1.2,roofk);strip(cx,y+0.2,cz+(dd+3.2)/2,ww+3.2,0.25,0.25,gold);strip(cx,y+0.2,cz-(dd+3.2)/2,ww+3.2,0.25,0.25,gold);
    if(i<6&&i%2===0){for(const [sx,sz] of [[1,1],[-1,1],[1,-1],[-1,-1]]){const lx=cx+sx*(ww+3.2)/2,lz=cz+sz*(dd+3.2)/2;strip(lx,y-1.6,lz,0.7,1.2,0.7,0xff2030);glowAt(0xff2030,lx,y-1,lz,5,5,0.5);}}
    y+=1.2;}
  box(cx,y,cz,w*0.5,5,d*0.5,sk,roofk,false);strip(cx,y+5,cz,0.5,9,0.5,gold);beacon(cx,y+14,cz,0xff3040);
  for(let i=0;i<rni(2,4);i++){const f=pk(["n","s","e","w"]),yy=rn(7,24),k=pk(["bowl","lantern","fish","dragon","coin","pepper"]),c=pk(["#ff3040","#ffb030","#ffd23f","#ff7a2a"]);
    const px=f==="e"?cx+w/2+0.9:f==="w"?cx-w/2-0.9:cx+rn(-w/3,w/3),pz=f==="n"?cz+d/2+0.9:f==="s"?cz-d/2-0.9:cz+rn(-d/3,d/3);
    sign(k,c,px,yy,pz,f,3.4,5.6);}}
// ---- CERRO ALTO (sudamérica): cajas de colores apiladas, cables y terrazas
function sudTower(cx,cz,w,d,H){mmAdd(cx,cz,w,d);addBox(cx,0,cz,w,H,d,"b");let y=0;const n=rni(5,9);
  for(let i=0;i<n;i++){const sty=pk(["s0","s1","s2","s3","s4"]),ww=w*rn(0.62,1.0),dd=d*rn(0.62,1.0),hh=(i===n-1?H-y:H/n*rn(0.8,1.25));if(y+hh>H)break;
    const px=cx+rn(-w*0.12,w*0.12),pz=cz+rn(-d*0.12,d*0.12);box(px,y,pz,ww,hh,dd,"w|"+sty,roofKey(pk([0x5a5a5a,0x7a3a2a,0x3a4a5a])),false,[5,8]);
    flat(px,y+hh,pz,ww+0.8,0.4,dd+0.8,roofKey(0x707078));
    if(rng()<0.7){flat(px+rn(-ww/3,ww/3),y+hh*0.4,pz+(rng()<0.5?1:-1)*(dd/2+1.3),rn(2,4),0.2,2.4,roofKey(pk([0x8a2a2a,0x2a6a8a,0xc8a02a])));}
    y+=hh;}
  sign(pk(["sun","mount","flame","heart","guitar","pepper"]),pk(["#ffb030","#ff5fa8","#22e8ff","#ffd23f"]),cx+rn(-3,3),rn(4,12),cz+d/2+0.3,"n",5.5,5.5);
  strip(cx,y,cz,0.4,7,0.4,0x888890);beacon(cx,y+7,cz,0xffb030);}
// ---- MALECÓN CORAL (caribe/centroamérica): arcadas pastel, balcones y palmeras
function palm(x,z,h){strip(x,0,z,0.35,h,0.35,0x6a4a2a);for(let i=0;i<5;i++){const a=i*1.26;strip(x+Math.cos(a)*1.2,h-0.2,z+Math.sin(a)*1.2,2.4,0.15,0.5,0x22e8a0);}glowAt(0x22e8a0,x,h,z,4,3,0.3);}
function caribeTower(cx,cz,w,d,H){const sty=pk(["k0","k1","k2","k3"]),sk="w|"+sty,roof=roofKey(0xf4f0e8);mmAdd(cx,cz,w,d);
  const a0=rn(6,9);box(cx,0,cz,w,a0,d,sk,roof,false);addBox(cx,0,cz,w,H,d,"b");
  for(let i=-2;i<=2;i++)strip(cx+i*(w/5),0,cz+d/2+1.2,0.6,a0,0.6,0xf4f0e8);flat(cx,a0,cz+d/2+0.6,w+0.6,0.4,2.4,roofKey(0xf4f0e8));
  const body=H-a0,ww=w*0.9,dd=d*0.9;box(cx,a0,cz,ww,body,dd,sk,roof,false);
  for(let by=a0+6;by<H-4;by+=6.5)flat(cx,by,cz+dd/2+0.7,ww+1.4,0.35,1.6,roofKey(0xffffff));
  strip(cx,H,cz,ww*0.5,2.2,dd*0.5,0xffffff);beacon(cx,H+3.5,cz,pk([0xff7ab8,0x22e8ff,0xffd23f]));
  sign(pk(["palm","wave","sun","glass","fish","heart"]),pk(["#ff7ab8","#22e8ff","#ffd23f","#ffffff"]),cx+rn(-3,3),a0+rn(2,5),cz+d/2+2.8,"n",5.2,5.2);
  palm(cx-w/2-1.5,cz+d/2+3,rn(5,7));palm(cx+w/2+1.5,cz+d/2+3,rn(5,7));}
// ---- PERIFERIA: bloques ruinosos con luces escasas
function periTower(cx,cz,w,d,H){const sty=pk(["p0","p1"]),sk="w|"+sty;mmAdd(cx,cz,w,d);const cut=rng()<0.6;
  const h1=cut?H*rn(0.45,0.8):H;box(cx,0,cz,w,h1,d,sk,roofKey(0x1c1410));
  if(cut)box(cx+w*0.2,h1,cz,w*rn(0.3,0.5),rn(4,14),d*0.6,sk,roofKey(0x1c1410),false);
  if(rng()<0.7){glowAt(0xff4a20,cx+rn(-w/2,w/2),rn(1,3),cz+d/2+1,5,4,0.5);lightAt(0xff4a20,cx,2,cz+d/2+2);}
  if(rng()<0.5)strip(cx+w/2+0.5,0,cz,0.8,rn(3,8),d*0.7,0x4a3a1a);}
function lowrise(cx,cz,w,d,h,sty,cell){box(cx,0,cz,w,h,d,"w|"+sty,roofKey(0x1a1824),true,cell||[5,8]);mmAdd(cx,cz,w,d);
  if(rng()<0.6){const ax=cx+rn(-w/3,w/3),az=cz+rn(-d/3,d/3);box(ax,h,az,2,1.3,1.6,roofKey(0x3a3c48),roofKey(0x4a4c58),false);}
  if(rng()<0.4)strip(cx,h,cz,0.2,rn(3,6),0.2,0x777788);}
function lamp(x,z,col,h){h=h||5.4;strip(x,0,z,0.25,h,0.25,0x1c1438);strip(x,h,z,0.8,0.3,0.8,col);glowAt(col,x,h,z,6,6,0.6);lightAt(col,x,h-0.5,z);addBox(x,0,z,0.4,h,0.4,"l");}
function crate(x,z,s,col){box(x,0,z,s,s,s,"r|"+hx(col||0x3a3040),"r|"+hx(col||0x3a3040),true);}
/* ---- interiores: locales recorribles pegados a cada torre ---- */
function topq(x,y,z,w,d,key){const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;quad(key,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],0,1,0,1,1);}
function botq(x,y,z,w,d,key){const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;quad(key,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],0,-1,0,1,1);}
const INTR=[],USE=[],ANX=[];let useCur=null;
const hintEl=document.createElement("div");hintEl.style.cssText="position:fixed;left:50%;bottom:24%;transform:translateX(-50%);padding:7px 16px;background:rgba(8,5,22,.78);border:1px solid #20ffd0;color:#20ffd0;font:700 15px monospace;letter-spacing:.18em;display:none;z-index:5;pointer-events:none;text-shadow:0 0 8px #20ffd0";document.body.appendChild(hintEl);
const tpFl=document.createElement("div");tpFl.style.cssText="position:fixed;inset:0;background:#bffcf0;opacity:0;pointer-events:none;z-index:4";document.body.appendChild(tpFl);
function tpTo(x,y,z,yaw){tpFl.style.transition="none";tpFl.style.opacity=0.95;requestAnimationFrame(()=>{tpFl.style.transition="opacity .6s";tpFl.style.opacity=0;});
  st.x=x;st.y=y;st.z=z;st.vx=st.vz=st.vy=0;st.sliding=false;st.dashT=0;st.jt=0;st.jlock=false;st.flipT=0;if(yaw!=null){cam.yaw=yaw;st.face=yaw;}cam.fx=x;cam.fy=y+1.3;cam.fz=z;}
const SHOP=[
 {ic:"cup",col:"#22e8ff",wall:0x1a2640,floor:0x0e1424,acc:0x22e8ff,acc2:0xff2bd6},
 {ic:"bowl",col:"#ff3040",wall:0x3a1418,floor:0x1c0a0e,acc:0xff3040,acc2:0xffb030},
 {ic:"pepper",col:"#ffb030",wall:0x4a3020,floor:0x22160c,acc:0xffb030,acc2:0x40d0a0},
 {ic:"palm",col:"#ff90c0",wall:0x2a4048,floor:0x122026,acc:0xff90c0,acc2:0x22e8d0},
 {ic:"key",col:"#20ffd0",wall:0x101e2e,floor:0x0a1220,acc:0x20ffd0,acc2:0xffffff}];
function annex(tx,tz,tw,td,q,nx,nz,o){o=o||{};
  const S=SHOP[q],W=o.W||11.6,Dp=o.D||7.6,Hs=o.H||4.8,tk=0.4,DW=3.4,DH=3.4,v0=(nx?tw:td)/2,tX=nz,tZ=-nx,wk=roofKey(S.wall);
  const wx=(u,v)=>tx+tX*u+nx*v,wz=(u,v)=>tz+tZ*u+nz*v;
  function LB(u,v,du,dv,y,h,key,col){key=key||wk;const sx=nx?dv:du,sz=nx?du:dv;box(wx(u,v),y,wz(u,v),sx,h,sz,key,key,false);if(col!==false)addBox(wx(u,v),y,wz(u,v),sx,h,sz,"b");}
  function LE(u,v,du,dv,y,h,col){const sx=nx?dv:du,sz=nx?du:dv;flat(wx(u,v),y,wz(u,v),sx,h,sz,"e|"+hx(col));}
  function P(u,vb,du,dv,y,h,col,coll){LB(u,v0+vb,du,dv,y,h,roofKey(col),coll!==false);}
  function PE(u,vb,du,dv,y,h,col){LE(u,v0+vb,du,dv,y,h,col);}
  const face=nz>0?"n":nz<0?"s":nx>0?"e":"w",vm=v0+Dp/2,vF=v0+Dp-tk/2,sw=(W-DW)/2;
  // piso, muros, techo
  LB(0,vm,W,Dp,0,0.17,roofKey(S.floor),false);
  LB(-W/2+tk/2,vm,tk,Dp,0,Hs);LB(W/2-tk/2,vm,tk,Dp,0,Hs);LB(0,v0+0.1,W-2*tk,0.2,0,Hs,null,false);
  LB(-(DW/2+sw/2),vF,sw,tk,0,Hs);LB(DW/2+sw/2,vF,sw,tk,0,Hs);LB(0,vF,DW,tk,DH,Hs-DH);
  LB(0,vm,W,Dp,Hs,0.4,roofKey(0x0e0c1a));
  { // cara inferior del techo (visible desde dentro)
    const cx=wx(0,vm),cz=wz(0,vm);botq(cx,Hs,cz,nx?Dp:W,nx?W:Dp,roofKey(0x1a1830)); }
  // marco de puerta y letrero
  LE(-(DW/2+0.12),v0+Dp+0.03,0.2,0.1,0,DH,S.acc);LE(DW/2+0.12,v0+Dp+0.03,0.2,0.1,0,DH,S.acc);LE(0,v0+Dp+0.03,DW+0.44,0.1,DH,0.2,S.acc);
  LE(0,v0+Dp+0.05,W,0.12,Hs-0.1,0.12,S.acc2);
  sign(S.ic,S.col,wx(0,v0+Dp+0.14),Hs+1.5,wz(0,v0+Dp+0.14),face,2.8,2.8);
  glowAt(S.acc,wx(0,v0+Dp+1.2),2,wz(0,v0+Dp+1.2),6,5,0.3);
  // luz del interior + tiras de techo
  lightAt(S.acc,wx(0,vm),3.7,wz(0,vm),0.3);
  for(const k of [0.3,0.7])LE(0,v0+Dp*k,W-1.6,0.35,Hs-0.05,0.05,S.acc);
  glowAt(S.acc,wx(0,vm),Hs-0.4,wz(0,vm),7,2.2,0.2);
  // regiones: lluvia off dentro
  const xs=[wx(-W/2,v0),wx(W/2,v0+Dp)],zs=[wz(-W/2,v0),wz(W/2,v0+Dp)];
  INTR.push({x0:Math.min(xs[0],xs[1]),x1:Math.max(xs[0],xs[1]),z0:Math.min(zs[0],zs[1]),z1:Math.max(zs[0],zs[1]),y0:-1,y1:Hs});
  mmAdd(wx(0,vm),wz(0,vm),nx?Dp:W,nx?W:Dp);
  ANX.push({dx:wx(0,v0+Dp),dz:wz(0,v0+Dp),nx,nz,cx:wx(0,vm),cz:wz(0,vm),q});
  glowAt(S.acc,wx(0,v0+Dp+0.6),7,wz(0,v0+Dp+0.6),2.4,14,0.4);
  const ih=W/2-tk;
  if(o.lobby){ // vestíbulo de la Torre: recepción + ascensor
    P(0,3.4,5.2,0.9,0,1.1,0x12303a);PE(0,3.4,5.3,1.0,1.1,0.08,S.acc);P(-5.6,5.5,1.2,1.2,0,1.0,0x1a2a40);P(5.6,5.5,1.2,1.2,0,1.0,0x1a2a40);
    LE(0,v0+0.28,3.4,0.1,0,3.1,0x20ffd0);LE(-1.9,v0+0.28,0.25,0.12,0,3.3,0xffffff);LE(1.9,v0+0.28,0.25,0.12,0,3.3,0xffffff);LE(0,v0+0.28,4.0,0.12,3.3,0.2,0xffffff);
    glowAt(0x20ffd0,wx(0,v0+0.6),1.6,wz(0,v0+0.6),6,5,0.5);
    USE.push({x:wx(0,v0+1.6),z:wz(0,v0+1.6),y:0,r:2.8,txt:"ASCENSOR · TU DEPARTAMENTO",fn:o.lobbyFn});
    return;}
  if(q===0){P(0,1.5,7.2,0.9,0,1.1,0x24385a);PE(0,1.5,7.3,1.0,1.1,0.07,S.acc);
    for(let k=-3;k<=3;k+=1.5)P(k,2.7,0.5,0.5,0,0.75,0xff2bd6,false);
    for(const sd of [-1,1])for(const vb of [3.6,5.6])P(sd*(ih-0.7),vb,1.4,1.7,0,0.9,0x40204a);
    P(ih-0.5,0.9,0.9,0.8,0,1.9,0x2a1a4a);PE(ih-0.5,1.35,0.5,0.06,0.6,1.1,S.acc2);PE(0,0.26,5,0.06,2.6,0.12,S.acc2);}
  else if(q===1){P(0,2.1,6,1.0,0,1.05,0x5a2a20);PE(0,2.1,6.1,1.1,1.05,0.07,S.acc2);
    for(let k=-2.4;k<=2.4;k+=1.2)P(k,3.2,0.5,0.5,0,0.65,0x802a20,false);
    for(const [u,vb] of [[-3.4,5],[0,5.4],[3.4,5]]){P(u,vb,1.7,1.5,0,0.72,0x6a3a22);P(u-1.3,vb,0.5,0.5,0,0.5,0x802a20,false);P(u+1.3,vb,0.5,0.5,0,0.5,0x802a20,false);}
    for(const [u,vb] of [[-4,2.4],[-1.6,4],[1.8,3.8],[4,2.2],[0,6]]){LE(u,v0+vb,0.55,0.55,3.0,0.9,0xff3040);glowAt(0xff3040,wx(u,v0+vb),3.4,wz(u,v0+vb),3.0,3.0,0.25);}
    PE(0,0.26,4,0.06,2.4,1.1,S.acc2);}
  else if(q===2){P(0,0.6,W-2.4,0.7,0,2.4,0x5a3a22);
    for(let r=0;r<3;r++)for(let u=-4.6;u<=4.6;u+=0.8)LB(u,v0+0.98,0.55,0.18,0.35+r*0.75,0.5,roofKey(pk([0xe04040,0xe0c040,0x40a0d0,0x40d090,0xd070c0,0xffffff])),false);
    P(-3.6,4.4,1.5,1.5,0,1.5,0x6a4a2c);P(-3.6,4.4,1.0,1.0,1.5,1.0,0x4a3220);P(3.8,5.4,1.7,1.4,0,1.2,0x6a4a2c);P(2.3,3.0,3.4,0.9,0,1.05,0x7a4a2a);PE(2.3,3.0,3.5,1.0,1.05,0.07,S.acc2);
    for(let k=0;k<6;k++){const u=-4.4+k*1.8;LB(u,v0+rn(2,6),0.12,0.12,2.6,2.2,roofKey(pk([0xd04040,0x40a0d0,0xe0c040,0x40d090])),false);}}
  else{P(-2.6,2.0,6.2,0.9,0,1.1,0x2a6a70);P(1.6,3.0,0.9,3.0,0,1.1,0x2a6a70);PE(-2.6,2.0,6.3,1.0,1.1,0.07,S.acc);
    for(const [u,vb] of [[-4.6,3.0],[-3,3.0],[-1.4,3.0],[0.2,3.6]])P(u,vb,0.5,0.5,0,0.75,0xff90c0,false);
    palm(wx(-ih+0.9,v0+5.6),wz(-ih+0.9,v0+5.6),3.3);palm(wx(ih-0.9,v0+5.6),wz(ih-0.9,v0+5.6),3.0);
    P(ih-0.8,1.2,1.2,1.0,0,1.6,0x20202a);P(-ih+0.8,1.2,1.2,1.0,0,1.6,0x20202a);
    for(let a=-3;a<=3;a+=2)for(let b=0;b<2;b++)topq(wx(a+(b?1:0),v0+4.8+b*1.0),0.18,wz(a+(b?1:0),v0+4.8+b*1.0),1.8,1.8,"e|"+hx((a+b)%2?0x40205a:0x1a5058));}
}


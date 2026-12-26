/* Metrorunners · js/mundo/maipu-plaza-metro-base.js — herramientas de la Plaza Mayor real: texturas propias, emisor de
   triángulos con color por vértice, recorte de polígonos y barandas. No usa rng(): su azar (aRand) es propio.
   La plaza se arma en maipu-plaza-metro.js. Script clásico: el orden de carga de index.html importa. */
"use strict";
const PZM={
  Y:0.15,YE:-2.35,YM:-6.85,          // nivel de la plaza, de la explanada hundida y del vestíbulo del metro
  hoyo:CONFIG.plazaMetro.hoyo,       // rectángulo sin calle ni losa (nivel.js)
  R:aRand(52012),                    // azar propio de lo que solo se ve
  RB:aRand(1953)                     // azar de lo que choca (barandas): igual en el servidor y en el navegador
};
// textura repetible pintada a mano, con su relieve y rugosidad
function pzTex(S,pinta,o){
  const c=mkCanvas(S,S),x=c.getContext("2d");pinta(x,S);
  const t=smoothT(new THREE.CanvasTexture(c));t.wrapS=t.wrapT=THREE.RepeatWrapping;
  const p=mkPBRPair(t,Object.assign({size:S,strength:2.6,roMin:0.5,roMax:0.92,invertRough:true,seed:S},o));
  return new THREE.MeshStandardMaterial({vertexColors:true,map:t,normalMap:p.normalMap,normalScale:new THREE.Vector2(o&&o.ns||0.9,o&&o.ns||0.9),
    roughnessMap:p.roughnessMap,roughness:1,metalness:0.04,envMapIntensity:o&&o.env||1});
}
const pzGris=(v,a)=>`rgba(${v},${v},${v},${a==null?1:a})`;
function pzMateriales(){
  if(SIN_DIBUJO||MATB.PZ_AGR)return;
  const R=aRand(771),r=(a,b)=>a+(b-a)*R();
  // hormigón de árido visto: gravilla de 1 a 2 cm (2,4 m por lado)
  MATB.PZ_AGR=pzTex(512,(x,S)=>{
    x.fillStyle=pzGris(168);x.fillRect(0,0,S,S);
    for(let i=0;i<15000;i++){x.fillStyle=pzGris(r(105,232)|0,r(0.35,0.9));x.beginPath();x.ellipse(R()*S,R()*S,r(0.8,2.3),r(0.7,1.7),R()*3.1,0,6.3);x.fill();}
    for(let i=0;i<26;i++){const g=x.createRadialGradient(0,0,2,0,0,r(30,90));g.addColorStop(0,pzGris(40,0.13));g.addColorStop(1,pzGris(40,0));x.save();x.translate(R()*S,R()*S);x.fillStyle=g;x.fillRect(-90,-90,180,180);x.restore();}
  },{strength:1.1,ns:0.5,roMin:0.4,roMax:0.88,puddles:0.34,env:1.2});
  // adoquín de los muros inclinados: hiladas de 12 cm con traba (2 m por lado)
  MATB.PZ_ADO=pzTex(512,(x,S)=>{
    x.fillStyle=pzGris(38);x.fillRect(0,0,S,S);const n=16,h=S/n;
    for(let j=0;j<n;j++){let u=-r(0,40);while(u<S){const w=r(40,66);
      {const v=r(112,205)|0,g=x.createLinearGradient(0,j*h,0,(j+1)*h);g.addColorStop(0,pzGris(v+18));g.addColorStop(0.7,pzGris(v));g.addColorStop(1,pzGris(v-55));
        x.fillStyle=g;x.beginPath();x.roundRect(u+2,j*h+2,Math.min(w-4,S-u-3),h-5,5);x.fill();}
      u+=w;}}
    for(let i=0;i<3800;i++){x.fillStyle=pzGris(R()<0.5?20:240,r(0.06,0.2));x.fillRect(R()*S,R()*S,r(1,3),r(1,3));}
  },{strength:4.2,roMin:0.32,roMax:0.85,env:1.25,ns:1.2});
  // baldosa gris de la terraza: pastelones de 40 cm con surcos (1,6 m por lado)
  MATB.PZ_BAL=pzTex(512,(x,S)=>{
    x.fillStyle=pzGris(86);x.fillRect(0,0,S,S);const n=4,t=S/n;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=r(170,202)|0;x.fillStyle=pzGris(v);x.fillRect(i*t+2,j*t+2,t-4,t-4);
      x.fillStyle=pzGris(96,0.75);for(let k=1;k<4;k++)x.fillRect(i*t+2,j*t+k*t/4-1,t-4,2);
      for(let k=1;k<8;k++)x.fillRect(i*t+k*t/8-0.5,j*t+2,1,t-4);}
    for(let i=0;i<5200;i++){x.fillStyle=pzGris(R()<0.6?30:235,r(0.05,0.2));x.fillRect(R()*S,R()*S,r(1,3),r(1,2));}
  },{strength:2.2,roMin:0.34,roMax:0.9,puddles:0.3,env:1.2});
  // baldosa del parque: cuadros de 50 cm, lisos (2 m por lado)
  MATB.PZ_PAR=pzTex(512,(x,S)=>{
    x.fillStyle=pzGris(104);x.fillRect(0,0,S,S);const n=4,t=S/n;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){x.fillStyle=pzGris(r(176,214)|0);x.fillRect(i*t+1.5,j*t+1.5,t-3,t-3);}
    for(let i=0;i<9000;i++){x.fillStyle=pzGris(R()<0.5?60:240,r(0.08,0.24));x.fillRect(R()*S,R()*S,r(1,2.6),r(1,2.6));}
  },{strength:1.8,roMin:0.4,roMax:0.9,puddles:0.3,env:1.1});
  // hormigón liso, manchado por el agua (3 m por lado)
  MATB.PZ_HOR=pzTex(512,(x,S)=>{
    x.fillStyle=pzGris(186);x.fillRect(0,0,S,S);
    for(let i=0;i<90;i++){const d=r(20,110),v=R()<0.6?70:235,a=r(0.03,0.1),px=R()*S,py=R()*S;for(const ox of [-S,0,S])for(const oy of [-S,0,S]){const g=x.createRadialGradient(px+ox,py+oy,1,px+ox,py+oy,d);g.addColorStop(0,pzGris(v,a));g.addColorStop(1,pzGris(v,0));x.fillStyle=g;x.fillRect(px+ox-d,py+oy-d,d*2,d*2);}}
    for(let i=0;i<60;i++){x.fillStyle=pzGris(60,r(0.02,0.08));x.fillRect(R()*S,R()*S*0.6,r(2,9),r(60,300));}
    for(let i=0;i<9000;i++){x.fillStyle=pzGris(R()<0.5?60:240,r(0.06,0.2));x.fillRect(R()*S,R()*S,r(1,2.6),r(1,2.6));}
    for(let i=0;i<70;i++){x.fillStyle=pzGris(50,r(0.3,0.7));x.beginPath();x.arc(R()*S,R()*S,r(0.8,2.4),0,6.3);x.fill();}
  },{strength:1.5,roMin:0.45,roMax:0.94,env:0.9,ns:0.7});
  // lona: trama fina con pliegues sucios
  const lona=(()=>{const c=mkCanvas(256,256),x=c.getContext("2d");x.fillStyle=pzGris(205);x.fillRect(0,0,256,256);for(let i=0;i<128;i++){x.fillStyle=pzGris(120,0.16);x.fillRect(0,i*2,256,1);x.fillRect(i*2,0,1,256);}for(let i=0;i<40;i++){x.fillStyle=pzGris(50,r(0.03,0.12));x.fillRect(R()*256,0,r(2,22),256);}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;return t;})();
  MATB.PZ_MET=metalViejo(new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.5,metalness:0.55,envMapIntensity:1.1}));
  MATB.PZ_LON=new THREE.MeshStandardMaterial({vertexColors:true,map:lona,side:THREE.DoubleSide,roughness:0.62,metalness:0,envMapIntensity:0.7});
  // vidrio en U: 6 paños por vano. La textura trae 4 estados en fila: entero, trizado, roto en punta, casi sin nada
  {const S=1024,c=mkCanvas(S,512),x=c.getContext("2d");
    for(let e=0;e<4;e++){const X=e*256;x.save();x.beginPath();x.rect(X,0,256,512);x.clip();
      const g=x.createLinearGradient(0,0,0,512);g.addColorStop(0,"rgba(128,156,148,.84)");g.addColorStop(1,"rgba(96,124,116,.88)");x.fillStyle=g;x.fillRect(X,0,256,512);
      for(let k=0;k<=6;k++){x.fillStyle="rgba(70,96,92,.95)";x.fillRect(X+k*256/6-2,0,4,512);x.fillStyle="rgba(176,200,192,.45)";x.fillRect(X+k*256/6+4,0,5,512);}
      for(let i=0;i<60;i++){x.fillStyle=`rgba(60,66,54,${r(0.03,0.12)})`;x.fillRect(X+R()*256,r(120,512),r(2,12),r(30,260));}
      if(e){ // se rompe por planchas: faltan 1, 3 o 5 de las 6, y quedan puntas arriba y abajo
        x.globalCompositeOperation="destination-out";x.fillStyle="#000";const pl=[[],[2],[1,3,4],[0,1,2,4,5]][e],W6=256/6;
        for(const k of pl){const a=X+k*W6+2.5,b=X+(k+1)*W6-2.5,y0=e===1?r(60,150):r(4,90),y1=e===1?r(300,400):r(350,506),n=7;x.beginPath();
          for(let q=0;q<=n;q++)x.lineTo(lerp(a,b,q/n),y0+r(-34,34)*(q%2?1:0.4));for(let q=n;q>=0;q--)x.lineTo(lerp(a,b,q/n),y1+r(-44,30)*(q%2?1:0.4));x.fill();}
        x.globalCompositeOperation="source-atop";x.strokeStyle="rgba(232,246,242,.5)";x.lineWidth=1.1;
        for(const k of pl)for(let q=0;q<9;q++){const u=X+(k+0.5)*W6+r(-30,30),v=r(40,480);x.beginPath();x.moveTo(u,v);x.lineTo(u+r(-40,40),v+r(-60,60));x.lineTo(u+r(-60,60),v+r(-90,90));x.stroke();}
        x.globalCompositeOperation="source-over";
      }x.restore();}
    const t=new THREE.CanvasTexture(c);t.anisotropy=ANISO;
    MATB.PZ_VID=new THREE.MeshStandardMaterial({vertexColors:true,map:t,transparent:true,alphaTest:0.08,side:THREE.DoubleSide,roughness:0.2,metalness:0.1,envMapIntensity:1.5});}
  // follaje: conífera · hoja de palma · maleza · enredadera
  {const S=1024,c=mkCanvas(S,S),x=c.getContext("2d"),H=512;x.lineCap="round";
    const raya=(x0,y0,x1,y1,w,col)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();};
    const verde=(a,b)=>{const v=r(a,b);return `rgb(${v*0.62|0},${v|0},${v*0.6|0})`;};
    raya(20,256,500,256,9,"#3a2c22"); // rama de conífera: crece hacia +x, con ramillas y agujas
    for(let i=0;i<46;i++){const u=24+i*10.2,L=(1-u/560)*225+18;for(const s of [-1,1]){const ex=u+L*0.55,ey=256+s*L;raya(u,256,ex,ey,3.5,"#3c3024");
      for(let k=0;k<16;k++){const q=k/16,px=u+(ex-u)*q,py=256+(ey-256)*q;for(const g of [-1,1])raya(px,py,px+r(8,20),py+g*r(6,17),2.6,verde(62,128));}}}
    for(let i=0;i<56;i++){const u=i/56,px=H+20+u*470,py=256-Math.sin(u*2.6)*26,L=(1-Math.abs(u-0.45)*1.35)*175+24; // hoja de palma
      for(const s of [-1,1]){x.fillStyle=verde(78,150);x.beginPath();x.moveTo(px-5,py);x.quadraticCurveTo(px+L*0.28,py+s*L*0.62,px+L*0.55,py+s*L);x.quadraticCurveTo(px+L*0.2,py+s*L*0.5,px+6,py);x.fill();}}
    x.strokeStyle="#6a6238";x.lineWidth=9;x.beginPath();for(let i=0;i<=20;i++)x.lineTo(H+12+i*24,256-Math.sin(i/20*2.6)*26);x.stroke();
    for(let i=0;i<150;i++){const px=r(60,450),al=r(140,460),cu=r(-70,70),seco=R()<0.42;x.strokeStyle=seco?`rgb(${r(120,176)|0},${r(104,146)|0},${r(58,84)|0})`:verde(80,150);x.lineWidth=r(2,6); // maleza
      x.beginPath();{const q=(px-255)/195,h=al*(1.12-q*q*0.75);x.moveTo(px,S-2);x.quadraticCurveTo(px+cu*0.2,S-h*0.6,px+cu+q*34,S-h);x.stroke();}if(R()<0.22){x.fillStyle="#a8946a";x.beginPath();x.ellipse(px+cu,S-al,5,15,cu*0.01,0,6.3);x.fill();}}
    for(let i=0;i<9;i++)raya(H+r(60,450),H+6,H+r(60,450),S-r(10,160),3,"#3b3026"); // enredadera: cuelga desde arriba
    for(let i=0;i<420;i++){const q=Math.pow(R(),0.8),px=H+256+r(-240,240)*(1-q*0.45),py=H+8+q*r(330,492);x.save();x.translate(px,py);x.rotate(r(-0.8,0.8));x.fillStyle=R()<0.16?"#7c5a34":verde(56,132);
      x.beginPath();x.moveTo(0,-11);x.lineTo(11,-2);x.lineTo(7,11);x.lineTo(0,7);x.lineTo(-7,11);x.lineTo(-11,-2);x.fill();x.restore();}
    const t=new THREE.CanvasTexture(c);t.anisotropy=ANISO;
    const m=MATB.PZ_HOJ=new THREE.MeshStandardMaterial({map:t,vertexColors:true,alphaTest:0.4,side:THREE.DoubleSide,roughness:0.86,metalness:0,envMapIntensity:0.4});
    m.onBeforeCompile=sh=>{sh.uniforms.uWindTime=WIND_U.uTime;sh.uniforms.uWindStr=WIND_U.uStrength;
      sh.vertexShader="uniform float uWindTime;uniform float uWindStr;\n"+sh.vertexShader.replace("#include <begin_vertex>",
        "#include <begin_vertex>\nfloat wH=clamp((position.y+2.0)*0.12,0.0,1.1);float wP=position.x*0.31+position.z*0.23+position.y*0.2;\n"+
        "transformed.x+=(sin(uWindTime*1.5+wP)*0.08+sin(uWindTime*3.6+wP*2.1)*0.025)*wH*uWindStr;transformed.z+=cos(uWindTime*1.3+wP*1.2)*0.06*wH*uWindStr;");};
    PZM.txHoja=t;}
  // calcomanías: grieta · mugre · verdín que chorrea · hojarasca
  {const S=1024,c=mkCanvas(S,S),x=c.getContext("2d"),H=512;
    const grieta=(px,py,a,L,w)=>{x.lineWidth=w;x.beginPath();x.moveTo(px,py);const n=L/14|0;for(let i=0;i<n;i++){a+=r(-0.55,0.55);px+=Math.cos(a)*14;py+=Math.sin(a)*14;if(px<14||py<14||px>498||py>498)break;x.lineTo(px,py);if(w>1.6&&R()<0.2)LL.push([px,py,a+(R()<0.5?1:-1)*r(0.6,1.3),L*0.42,w*0.55]);}x.stroke();};
    const LL=[];x.strokeStyle="rgba(255,255,255,.95)";for(let k=0;k<7;k++)LL.push([256,256,k*0.9+r(-0.2,0.2),r(220,360),r(3,6)]);while(LL.length)grieta(...LL.shift());
    const mancha=(X,Y,n,a,f)=>{for(let i=0;i<n;i++){const q=Math.pow(R(),0.7),t=R()*6.3,px=X+256+Math.cos(t)*q*205,py=Y+256+Math.sin(t)*q*205,d=r(8,f),g=x.createRadialGradient(px,py,0,px,py,d);g.addColorStop(0,`rgba(255,255,255,${a*(1-q*0.8)})`);g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(px-d,py-d,d*2,d*2);}};
    mancha(H,0,260,0.2,60);
    for(let i=0;i<70;i++){const px=r(24,470),w=r(6,34),L=r(140,490),g=x.createLinearGradient(0,H,0,H+L);g.addColorStop(0,`rgba(255,255,255,${r(0.25,0.7)})`);g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(px,H+2,w,L);}
    for(let i=0;i<620;i++){const q=Math.sqrt(R())*225,t=R()*6.3;x.save();x.translate(H+256+Math.cos(t)*q,H+256+Math.sin(t)*q);x.rotate(R()*6.3);x.fillStyle=`rgba(255,255,255,${r(0.5,1)})`;x.beginPath();x.ellipse(0,0,r(4,9),r(2,5),0,0,6.3);x.fill();x.restore();}
    const t=new THREE.CanvasTexture(c);t.anisotropy=ANISO;
    MATB.PZ_DEC=new THREE.MeshStandardMaterial({map:t,vertexColors:true,transparent:true,depthWrite:false,roughness:0.95,metalness:0,envMapIntensity:0.3,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});}
}
/* ---------------- emisor: triángulos y cuadros con color por vértice ---------------- */
const PZ_ESC={PZ_AGR:2.4,PZ_ADO:2,PZ_BAL:1.6,PZ_PAR:2,PZ_HOR:3,G:4,PZ_LON:3,PZ_MET:1};
const pzCol=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
function pzV(B,p,n,u,v,c){B.pos.p3(p[0],p[1],p[2]);B.nor.p3(n[0],n[1],n[2]);B.uv.p2(u,v);B.col.p3(c[0],c[1],c[2]);}
// polígono convexo plano (en abanico). uv: [[u,v],...] o nada (por posición, continua entre piezas vecinas). cols: un color o uno por vértice
function pzP(mat,P,col,uv,cols){
  if(SIN_DIBUJO||P.length<3)return;
  let nx=0,ny=0,nz=0;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[j],b=P[i];nx+=(a[1]-b[1])*(a[2]+b[2]);ny+=(a[2]-b[2])*(a[0]+b[0]);nz+=(a[0]-b[0])*(a[1]+b[1]);}
  const l=Math.hypot(nx,ny,nz);if(l<1e-7)return;const n=[nx/l,ny/l,nz/l],B=bat(mat+(/^VR_/.test(mat)?"@v"+Math.floor((P[0][0]+1200)/250)+"."+Math.floor((P[0][2]+800)/250):/^PZ_(MET|HOR|HOJ|DEC|ASF|AGU|CAB)$/.test(mat)?"@f"+Math.floor((P[0][0]+1200)/125)+"."+Math.floor((P[0][2]+800)/125):"@2.1")),b0=B.n,c=typeof col==="number"?pzCol(col):col,s=PZ_ESC[mat]||1;
  const piso=Math.abs(n[1])>0.75,hl=Math.hypot(n[0],n[2])||1,tx=-n[2]/hl,tz=n[0]/hl;
  for(let i=0;i<P.length;i++){const p=P[i];let u,v;
    if(uv){u=uv[i][0];v=uv[i][1];}else if(piso){u=p[0]/s;v=-p[2]/s;}else{u=(p[0]*tx+p[2]*tz)/s;v=p[1]/(s*Math.max(0.5,hl));}
    pzV(B,p,n,u,v,cols?cols[i]:c);}
  for(let i=1;i+1<P.length;i++)B.idx.p3(b0,b0+i,b0+i+1);
  B.n+=P.length;
}
const pzQ=(mat,a,b,c,d,col,uv,cols)=>pzP(mat,[a,b,c,d],col,uv,cols);
// polígono horizontal (o sobre h(x,z)) mirando hacia arriba; P: [[x,z],...] convexo en cualquier sentido. col: un color o una función (x,z)→[r,g,b] que lo pinta punto a punto
function pzPiso(mat,P,h,col,abajo){
  if(SIN_DIBUJO||P.length<3)return;
  let A=0;for(let i=0,j=P.length-1;i<P.length;j=i++)A+=P[j][0]*P[i][1]-P[i][0]*P[j][1];
  if(Math.abs(A)<1e-5)return;
  const Q=((A>0)!==!!abajo)?P.slice().reverse():P;
  const pinta=typeof col==="function";
  pzP(mat,Q.map(q=>[q[0],typeof h==="function"?h(q[0],q[1]):h,q[1]]),pinta?0:col,null,pinta?Q.map(q=>col(q[0],q[1])):null);
}
// recorta un polígono convexo: se queda con a*x+b*z<=c
function pzCorta(P,a,b,c){const o=[];for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[j],q=P[i],u=a*p[0]+b*p[1]-c,v=a*q[0]+b*q[1]-c;
  if((u<=0)!==(v<=0)){const t=u/(u-v);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}if(v<=0)o.push(q);}return o;}
const pzFranja=(P,a,b,c0,c1)=>pzCorta(pzCorta(P,a,b,c1),-a,-b,-c0);
function pzDentro(P,x,z){let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const p=P[i],q=P[j],xi=p[0],zi=p[1],xj=q[0],zj=q[1];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)r=!r;}return r;}
// caja orientada: centro, medios lados y tres ejes; choca aparte
function pzCaja(mat,x,y,z,w,h,d,yaw,col,o){
  if(SIN_DIBUJO)return;o=o||{};
  const c=Math.cos(yaw||0),s=Math.sin(yaw||0),ca=Math.cos(o.cab||0),sa=Math.sin(o.cab||0),cr=Math.cos(o.rol||0),sr=Math.sin(o.rol||0),W=w/2,D=d/2;
  const T=(a,b,e)=>{let p=a*cr-b*sr,q=a*sr+b*cr,r=e,q2=q*ca-r*sa,r2=q*sa+r*ca;return [x+p*c+r2*s,y+q2,z-p*s+r2*c];};
  const y0=o.centro?-h/2:0,y1=y0+h,v=[T(-W,y0,D),T(W,y0,D),T(W,y1,D),T(-W,y1,D),T(-W,y0,-D),T(W,y0,-D),T(W,y1,-D),T(-W,y1,-D)],k=o.arriba||col;
  const m=o.matArriba||mat;
  pzQ(mat,v[0],v[1],v[2],v[3],col);pzQ(mat,v[5],v[4],v[7],v[6],col);pzQ(mat,v[1],v[5],v[6],v[2],col);pzQ(mat,v[4],v[0],v[3],v[7],col);
  pzQ(m,v[3],v[2],v[6],v[7],k);if(!o.sinBase)pzQ(mat,v[4],v[5],v[1],v[0],col);
}
// barra entre dos puntos, de sección cuadrada (4 caras) o de "lados" caras
function pzBarra(mat,a,b,r,col,lados,r1){
  if(SIN_DIBUJO)return;
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz);if(L<1e-4)return;
  const e=[dx/L,dy/L,dz/L],t=Math.abs(e[1])<0.9?[0,1,0]:[1,0,0];
  let u=[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];const ul=Math.hypot(...u);u=u.map(q=>q/ul);
  const v=[e[1]*u[2]-e[2]*u[1],e[2]*u[0]-e[0]*u[2],e[0]*u[1]-e[1]*u[0]],n=lados||4,q=r1==null?r:r1,f=(p,R_,k)=>{const A=(k+0.5)/n*6.2832,c=Math.cos(A)*R_,s=Math.sin(A)*R_;return [p[0]+u[0]*c+v[0]*s,p[1]+u[1]*c+v[1]*s,p[2]+u[2]*c+v[2]*s];};
  for(let k=0;k<n;k++)pzQ(mat,f(a,r,k),f(a,r,k+1),f(b,q,k+1),f(b,q,k),col);
}
// calcomanía en el suelo (celda 0 grieta, 1 mugre, 2 verdín, 3 hojarasca)
const PZ_UV=k=>{const u=(k%2)*0.5,v=k<2?0.5:0;return [u+0.004,v+0.004,u+0.496,v+0.496];};
function pzMancha(k,x,y,z,w,d,yaw,col){
  if(SIN_DIBUJO)return;const c=Math.cos(yaw),s=Math.sin(yaw),q=PZ_UV(k),T=(a,b)=>[x+a*c+b*s,y+0.012,z-a*s+b*c];
  pzQ("PZ_DEC",T(-w/2,d/2),T(w/2,d/2),T(w/2,-d/2),T(-w/2,-d/2),col,[[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]]);
}
// tarjeta de follaje (celda 0 conífera, 1 palma, 2 maleza, 3 enredadera): a y b son los extremos de abajo; c y d, los de arriba
function pzHoja(k,a,b,c,d,col,col2){const q=PZ_UV(k),c1=pzCol(col),c2=pzCol(col2||col);pzP("PZ_HOJ",[a,b,c,d],col,[[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]],[c1,c1,c2,c2]);}
// mata de maleza: dos tarjetas cruzadas
function pzMata(x,y,z,w,h,col){const a=PZM.R()*3.14;for(const g of [a,a+1.5]){const c=Math.cos(g)*w/2,s=Math.sin(g)*w/2;pzHoja(2,[x-c,y-0.03,z-s],[x+c,y-0.03,z+s],[x+c,y+h,z+s],[x-c,y+h,z-s],0x34382c,dimc(col||0xbcc2a4,0.62));}}
/* ---------------- barandas ----------------
   P: [[x,y,z],...] por el pie. o: alto, col, paso (entre postes), pas (doble pasamanos), barr (barrotes), malas: probabilidad de módulo dañado */
function pzBaranda(P,o){
  o=Object.assign({alto:1,col:0x6a7276,paso:1.5,barr:0.125,malas:0.06,choca:true},o);const R=PZM.R;
  for(let i=0;i+1<P.length;i++){
    const A=P[i],B=P[i+1],L=Math.hypot(B[0]-A[0],B[2]-A[2]);if(L<0.1)continue;
    const n=Math.max(1,Math.round(L/o.paso)),yaw=Math.atan2(-(B[2]-A[2]),B[0]-A[0]),at=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t,A[2]+(B[2]-A[2])*t];
    for(let k=0;k<n;k++){
      const p=at(k/n),q=at((k+1)/n),z0=PZM.RB(),z1=PZM.RB(),m=o.rota&&o.rota(p,q)?3:z0<o.malas?1+(z1*2.4|0):0,al=h=>[[p[0],p[1]+h,p[2]],[q[0],q[1]+h,q[2]]],c=o.col;
      pzCaja("PZ_MET",p[0],p[1]-0.06,p[2],0.07,m===3?o.alto*0.5:o.alto+0.04,0.035,yaw,c,{sinBase:true,rol:m?(R()-0.5)*0.35:0});
      if(k===n-1)pzCaja("PZ_MET",q[0],q[1]-0.06,q[2],0.07,o.alto+0.04,0.035,yaw,c,{sinBase:true});
      if(m===3){ // módulo caído: queda tendido al pie
        const x=(p[0]+q[0])/2+(R()-0.5)*0.8,z=(p[2]+q[2])/2+(R()-0.5)*0.8,y=o.piso!=null?o.piso(x,z):p[1],g=yaw+(R()-0.5)*0.9,l=L/n,cs=Math.cos(g),sn=Math.sin(g),T=(a,b)=>[x+a*cs+b*sn,y+0.06,z-a*sn+b*cs];
        for(const b of [-0.45,0.45])pzBarra("PZ_MET",T(-l/2,b),T(l/2,b),0.025,c);for(let a=-l/2+0.1;a<l/2;a+=0.14)pzBarra("PZ_MET",T(a,-0.45),T(a,0.45),0.012,c);
        continue;
      }
      const cae=m===2?-0.28*R()-0.1:0,[a0,b0]=al(o.alto);b0[1]+=cae;pzBarra("PZ_MET",a0,b0,0.032,c);
      const [a1,b1]=al(0.1);pzBarra("PZ_MET",a1,b1,0.02,c);
      if(o.pas){const [e,f]=al(o.alto-0.14);f[1]+=cae;pzBarra("PZ_MET",e,f,0.018,c);}
      if(o.barr){const l=L/n,nb=Math.round(l/o.barr);for(let j=1;j<nb;j++){if(m&&R()<0.4)continue;const t=j/nb,x=p[0]+(q[0]-p[0])*t,z=p[2]+(q[2]-p[2])*t,y=p[1]+(q[1]-p[1])*t,d=m?(R()-0.5)*0.12:0;
        pzBarra("PZ_MET",[x,y+0.1,z],[x+d,y+o.alto+cae*t-(o.pas?0.14:0),z+d],0.011,c,3);}}
      else for(const h of [0.36,0.66]){const [e,f]=al(o.alto*h);pzBarra("PZ_MET",e,f,0.016,c);}
      if(o.choca){const l=L/n,nc=Math.max(1,Math.ceil(l*Math.min(Math.abs(Math.sin(yaw*2))+0.3,1)/0.55)),ex=Math.abs(q[0]-p[0])/nc,ez=Math.abs(q[2]-p[2])/nc;
        for(let j=0;j<nc;j++){const t=(j+0.5)/nc,y=Math.min(p[1],q[1]);addBox(p[0]+(q[0]-p[0])*t,y,p[2]+(q[2]-p[2])*t,Math.max(0.1,ex),o.alto+Math.abs(q[1]-p[1]),Math.max(0.1,ez),"b");}}
    }
  }
}

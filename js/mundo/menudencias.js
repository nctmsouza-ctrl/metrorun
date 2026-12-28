/* Metrorunners · js/mundo/menudencias.js — lo que la gente dejó botado: diarios, hojas, cartones, latas, botellas, bolsas, vasos, libros, yeso y vidrio molido.
   Arma los montones una vez y se repiten: en la calle (calle-detalle.js) y dentro de los edificios (interior-detalle.js). Todo comparte un material y una
   lámina de 4 × 4 dibujos pintada por código, sin marcas ni letreros. Solo se ve: no choca, y su azar (aRand) es propio. Script clásico. */
"use strict";
const MND={G:{},CEL:{diario:0,hoja:1,carton:2,bolsa:3,lata:4,botella:5,tela:6,hojas:7,envase:8,yeso:9,libro:10,vidrio:11}};
function mndMaterial(){
  if(MATB.PZ_BAS)return MATB.PZ_BAS;
  const S=1024,C=S/4,c=mkCanvas(S,S),x=c.getContext("2d"),R=aRand(6021),r=(a,b)=>a+(b-a)*R();
  const cel=(n,f)=>{const k=MND.CEL[n];x.save();x.translate(k%4*C,(k>>2)*C);x.beginPath();x.rect(0,0,C,C);x.clip();f();x.restore();};
  const base=v=>{x.fillStyle=pzGris(v);x.fillRect(0,0,C,C);},grano=(n,a)=>{for(let i=0;i<n;i++){x.fillStyle=pzGris(R()<0.5?40:245,r(a*0.3,a));x.fillRect(R()*C,R()*C,r(1,3),r(1,3));}};
  const mancha=(n,v,a)=>{for(let i=0;i<n;i++){const u=R()*C,w=R()*C,d=r(20,80),g=x.createRadialGradient(u,w,1,u,w,d);g.addColorStop(0,pzGris(v,a));g.addColorStop(1,pzGris(v,0));x.fillStyle=g;x.fillRect(u-d,w-d,d*2,d*2);}};
  const arrugas=(n,a)=>{x.lineWidth=1.6;for(let i=0;i<n;i++){let u=R()*C,w=R()*C,g=R()*6.3;const q=[[u,w]];for(let k=0;k<4;k++){g+=r(-0.7,0.7);u+=Math.cos(g)*r(12,34);w+=Math.sin(g)*r(12,34);q.push([u,w]);}for(const [o,v] of [[0,40],[2,250]]){x.strokeStyle=pzGris(v,r(a*0.4,a));x.beginPath();q.forEach(p=>x.lineTo(p[0]+o,p[1]+o));x.stroke();}}};
  const renglones=(u,w,an,al,v)=>{for(let j=0;j<al;j+=5){x.fillStyle=pzGris(v,r(0.45,0.75));let a=u;while(a<u+an-4){const l=Math.min(r(5,20),u+an-a);x.fillRect(a,w+j,l,2);a+=l+3;}}};
  cel("diario",()=>{base(214);x.fillStyle=pzGris(58);x.fillRect(16,14,150,15);x.fillRect(16,36,96,8);for(let k=0;k<4;k++){const u=14+k*58;if(k===1){x.fillStyle=pzGris(108);x.fillRect(u,56,110,74);for(let i=0;i<30;i++){x.fillStyle=pzGris(r(50,190)|0,0.6);x.fillRect(u+r(0,96),56+r(0,60),r(4,14),r(4,14));}renglones(u,138,52,106,70);}else renglones(u,k===2?138:56,52,k===2?106:188,70);}x.fillStyle=pzGris(150,0.7);x.fillRect(C/2-1,0,2,C);x.fillRect(0,C/2-1,C,2);mancha(5,70,0.22);arrugas(14,0.3);});
  cel("hoja",()=>{base(232);renglones(26,30,204,40,96);renglones(26,84,190,66,96);x.strokeStyle=pzGris(110,0.8);x.lineWidth=2;for(let i=0;i<4;i++)x.strokeRect(26,164+i*18,204,18);mancha(4,96,0.2);arrugas(12,0.28);});
  cel("carton",()=>{base(186);for(let i=0;i<C;i+=6){x.fillStyle=pzGris(150,0.35);x.fillRect(0,i,C,2);}x.fillStyle=pzGris(222,0.8);x.fillRect(0,C/2-15,C,30);mancha(9,70,0.25);grano(1200,0.2);x.fillStyle=pzGris(96,0.6);x.fillRect(C*0.7,24,40,5);x.fillRect(C*0.7,34,28,5);});
  cel("bolsa",()=>{base(168);mancha(10,235,0.35);arrugas(80,0.75);});
  cel("lata",()=>{const g=x.createLinearGradient(0,0,0,C);[[0,240],[0.09,150],[0.11,215],[0.5,190],[0.89,215],[0.91,150],[1,240]].forEach(([t,v])=>g.addColorStop(t,pzGris(v)));x.fillStyle=g;x.fillRect(0,0,C,C);x.fillStyle=pzGris(250,0.8);x.beginPath();x.ellipse(C/2,C/2,34,58,0.3,0,6.3);x.fill();mancha(6,60,0.3);grano(500,0.3);});
  cel("botella",()=>{base(176);x.fillStyle=pzGris(238);x.fillRect(0,C*0.3,C,C*0.3);x.fillStyle=pzGris(120);x.fillRect(0,C*0.36,C,10);renglones(18,C*0.45,90,30,90);renglones(150,C*0.45,80,30,90);mancha(7,60,0.35);});
  cel("tela",()=>{base(178);for(let i=0;i<C;i+=4){x.fillStyle=pzGris(120,0.35);x.fillRect(0,i,C,2);x.fillRect(i,0,2,C);}mancha(9,50,0.3);arrugas(16,0.35);});
  cel("hojas",()=>{for(let i=0;i<30;i++){x.save();x.translate(r(26,C-26),r(26,C-26));x.rotate(R()*6.3);const v=r(120,235)|0,l=r(13,22);x.fillStyle=pzGris(v);x.beginPath();x.moveTo(-l,0);x.quadraticCurveTo(0,-l*0.75,l,0);x.quadraticCurveTo(0,l*0.75,-l,0);x.fill();x.strokeStyle=pzGris(80);x.lineWidth=1.5;x.beginPath();x.moveTo(-l*1.3,0);x.lineTo(l,0);x.stroke();x.restore();}});
  cel("envase",()=>{base(205);x.fillStyle=pzGris(120);x.fillRect(0,C*0.55,C,C*0.3);x.fillStyle=pzGris(246);x.beginPath();x.ellipse(C/2,C*0.4,80,44,-0.2,0,6.3);x.fill();x.fillStyle=pzGris(230);x.fillRect(0,0,C,14);x.fillRect(0,C-14,C,14);arrugas(40,0.6);});
  cel("yeso",()=>{base(206);mancha(12,120,0.25);grano(2600,0.32);});
  cel("libro",()=>{base(196);x.strokeStyle=pzGris(240);x.lineWidth=5;x.strokeRect(20,20,C-40,C-40);x.fillStyle=pzGris(240);x.fillRect(60,60,C-120,14);x.fillRect(84,84,C-168,8);mancha(6,60,0.3);grano(500,0.2);});
  cel("vidrio",()=>{for(let i=0;i<44;i++){const u=C/2+r(-1,1)*r(10,108),w=C/2+r(-1,1)*r(10,108),l=r(4,15),g=R()*6.3;x.fillStyle=pzGris(r(170,252)|0);x.beginPath();for(let k=0;k<3+(i&1);k++)x.lineTo(u+Math.cos(g+k*1.9)*l*r(0.5,1),w+Math.sin(g+k*1.9)*l*r(0.5,1));x.fill();}});
  const t=new THREE.CanvasTexture(c);t.anisotropy=ANISO;const p=mkPBRPair(t,{size:512,strength:1.6,roMin:0.4,roMax:0.85,invertRough:true,seed:77});
  const m=MATB.PZ_BAS=new THREE.MeshStandardMaterial({vertexColors:true,map:t,normalMap:p.normalMap,normalScale:new THREE.Vector2(0.7,0.7),alphaTest:0.4,side:THREE.DoubleSide,roughness:0.66,metalness:0,envMapIntensity:0.7});
  // en la calle, la ráfaga les levanta la punta a hojas y diarios (aV: cuánto; los de interior no lo traen y no se mueven)
  m.onBeforeCompile=s=>{vientoPone(s);s.vertexShader="attribute float aV;\n"+s.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
#if defined(USE_INSTANCING)||defined(USE_BATCHING)
#ifdef USE_BATCHING
#define bM batchingMatrix
#else
#define bM instanceMatrix
#endif
if(aV>0.){vec2 bP=bM[3].xz;float bG=smoothstep(.35,1.,vientoEn(bP));transformed.y+=aV*bG*(.55+.45*sin(uVT*19.+position.x*9.+position.z*7.+bP.x*3.));}
#endif`);};
  return m;
}
// malla de (n+1) × (m+1) puntos f(a,b) con a y b de 0 a 1; la normal sale de los vecinos. s: sentido
function mndMalla(M,cel,n,m,f,col,uv){
  const k=MND.CEL[cel],e=0.012,u0=k%4/4+e,v0=1-(k>>2)/4-e,L=0.25-2*e,c=pzCol(col),b0=M.p.length/3,P=[],W=n+1;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)P.push(f(i/n,j/m));
  const q=(i,j)=>P[clamp(j,0,m)*W+clamp(i,0,n)];
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const p=P[j*W+i],a=q(i+1,j),b=q(i-1,j),d=q(i,j+1),g=q(i,j-1),ux=a[0]-b[0],uy=a[1]-b[1],uz=a[2]-b[2],vx=d[0]-g[0],vy=d[1]-g[1],vz=d[2]-g[2];let x=vy*uz-vz*uy,y=vz*ux-vx*uz,z=vx*uy-vy*ux;const l=Math.hypot(x,y,z);
    if(l>1e-9){x/=l;y/=l;z/=l;}else{x=0;y=1;z=0;}const som=0.72+0.28*clamp(p[1]/0.1,0,1),U=uv?uv(i/n,j/m):[i/n,j/m];M.p.push(p[0],p[1],p[2]);M.n.push(x,y,z);M.u.push(u0+U[0]*L,v0-U[1]*L);if(M.v)M.v.push((M.vuela||0)*Math.pow(Math.max(0,(i/n+j/m)/2-0.3)/0.7,2));M.c.push(c[0]*som,c[1]*som,c[2]*som);}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const o=b0+j*W+i;M.i.push(o,o+W,o+1,o+1,o+W,o+W+1);}
}
const mndGira=(x,z,g)=>{const c=Math.cos(g),s=Math.sin(g);return (a,y,b)=>[x+a*c+b*s,y,z-a*s+b*c];};
// piezas: M malla, (x,z) dónde, g giro, y alto del apoyo
const MNDP={
  papel(M,x,z,g,R,y=0,cel="hoja",w=0.21,l=0.3,col=0xcfcab8){M.vuela=l*0.32;const T=mndGira(x,z,g),q=R()*6,dobla=R()<0.35?0.05+R()*0.06:0,a=0.006+R()*0.012;mndMalla(M,cel,4,4,(u,v)=>T((u-0.5)*w,y+0.006+a*(1+Math.sin(u*5+q)*Math.cos(v*4+q*2))+dobla*Math.pow(Math.max(0,u+v-1.35)/0.65,1.5),(v-0.5)*l),col);M.vuela=0;},
  diario(M,x,z,g,R,y=0){MNDP.papel(M,x,z,g,R,y,"diario",0.4+R()*0.16,0.52,[0xb9b29c,0xaaa089,0xc4beaa][R()*3|0]);},
  // hoja hecha un bollo
  bollo(M,x,z,g,R,y=0){const T=mndGira(x,z,g),r=0.035+R()*0.03,q=R()*9;mndMalla(M,R()<0.5?"hoja":"diario",7,5,(u,v)=>{const a=u*6.2832,b=(v-0.5)*3.1416,k=r*(0.8+0.3*Math.sin(a*3+q)*Math.cos(b*4+q)+0.14*Math.sin(a*2-b*5));return T(Math.cos(a)*Math.cos(b)*k,y+r*0.85+Math.sin(b)*k*0.85,Math.sin(a)*Math.cos(b)*k);},0xc6c0ae);},
  // cilindro tendido: perfil [[largo 0..1, radio]...]
  rueda(M,cel,x,z,g,y,L,F,col,n,aplasta,R){const T=mndGira(x,z,g),q=R()*6.28,rm=Math.max(...F.map(f=>f[1])),m=F.length-1;mndMalla(M,cel,n,m,(u,v)=>{const [t,r]=F[Math.round(v*m)],a=u*6.2832+q,k=aplasta?1-aplasta*Math.sin(t*3.14)*(0.6+0.4*Math.sin(t*17+q)):1;return T((t-0.5)*L,y+Math.max(0.002,rm*k+Math.sin(a)*r*k),Math.cos(a)*r*(1+(1-k)*0.35));},col,(u,v)=>[u,F[Math.round(v*m)][0]]);},
  lata(M,x,z,g,R,y=0,col){MNDP.rueda(M,"lata",x,z,g,y,0.12,[[0,0],[0,0.026],[0.07,0.033],[0.4,0.033],[0.6,0.033],[0.93,0.033],[1,0.026],[1,0]],col||[0x9c2f28,0x3b6b52,0xa8a9a6,0x31538a,0xb98a34][R()*5|0],7,R()<0.6?0.25+R()*0.4:0,R);},
  botella(M,x,z,g,R,y=0){const v=R()<0.5;if(v)MNDP.rueda(M,"botella",x,z,g,y,0.27,[[0,0],[0,0.034],[0.05,0.037],[0.55,0.037],[0.72,0.018],[0.95,0.014],[1,0.015],[1,0]],[0x2f4a2c,0x4a2e18,0x5d6f66][R()*3|0],9,0,R);else MNDP.rueda(M,"botella",x,z,g,y,0.3,[[0,0],[0,0.036],[0.06,0.045],[0.3,0.041],[0.5,0.045],[0.68,0.043],[0.88,0.016],[1,0.015],[1,0]],[0x9fb0b0,0x7f9a86,0xa9aa9a][R()*3|0],9,0.2+R()*0.45,R);},
  vaso(M,x,z,g,R,y=0){MNDP.rueda(M,"envase",x,z,g,y,0.1,[[0,0],[0,0.026],[0.5,0.032],[1,0.039]],[0xd8d3c4,0xa8493a,0x8d9a94][R()*3|0],9,R()*0.35,R);},
  envase(M,x,z,g,R,y=0){const T=mndGira(x,z,g),q=R()*6;mndMalla(M,"envase",5,4,(u,v)=>T((u-0.5)*0.17,y+0.008+0.03*Math.sin(u*3.14)*(0.6+0.4*Math.sin(v*7+q))+0.008*Math.sin(u*11+q),(v-0.5)*0.23),[0xb8452e,0xc79a2e,0x3a6e8a,0x4f8a55][R()*4|0]);},
  // bolsa: r radio, h alto; de basura si es grande, con el nudo arriba
  bolsa(M,x,z,g,R,y=0,r=0.13,h=0.07,col){const T=mndGira(x,z,g),q=R()*9,gr=r>0.2,n=gr?14:9,m=gr?8:5;mndMalla(M,"bolsa",n,m,(u,v)=>{const a=u*6.2832,t=v,pl=1+0.1*Math.sin(a*3+q)+0.07*Math.sin(a*7+q*2)*(0.4+t),k=gr?(t<0.8?Math.pow(Math.max(0,Math.sin(Math.min(1,0.3+t*0.95)*3.1416)),0.6):0.1+0.25*(t-0.8)/0.2):Math.sqrt(Math.max(0,1-t*t));
      return T(Math.cos(a)*r*k*pl,y+0.003+h*(gr?(t<0.8?Math.pow(t/0.8,0.8)*0.86:0.86+(t-0.8)*0.7):t*(0.75+0.35*Math.sin(a*2+q))),Math.sin(a)*r*k*pl*0.85);},col!=null?col:gr?[0x232527,0x26282c,0x3a4c58,0x8c8c82][R()*4|0]:[0xb6b8b2,0x8f9ea6,0xa9a593,0x2c2e30][R()*4|0],(u,v)=>[u,0.08+v*0.84]);},
  tabla(M,x,z,g,R,y,w,l,col,cab=0,cel="carton"){const T=mndGira(x,z,g),q=R()*6,c=Math.cos(cab),s=Math.sin(cab);mndMalla(M,cel,3,3,(u,v)=>T((u-0.5)*w*c,y+0.008+Math.max(0,(u-0.5)*w*s+w*Math.abs(s)/2)+0.007*Math.sin(u*4+v*3+q),(v-0.5)*l),col);},
  // caja de cartón vencida: cuatro paredes que se abren y las aletas caídas
  caja(M,x,z,g,R,y=0,w=0.38,l=0.3,h=0.24){const T=mndGira(x,z,g),col=[0x9a7648,0x8a683e,0xa8865a][R()*3|0],k=R()*0.5,cae=0.35+R()*0.5;const P=(a,t,b)=>T(a*(1+t*0.12*k)+t*h*0.25*k,y+0.006+t*h*(1-0.25*k*(a>0?1:0)),b*(1+t*0.1*k));
    const N=[[-w/2,-l/2],[w/2,-l/2],[w/2,l/2],[-w/2,l/2]];for(let i=0;i<4;i++){const A=N[i],B=N[(i+1)%4],nx=(B[1]-A[1]),nz=-(B[0]-A[0]),q=Math.hypot(nx,nz)||1,f=0.12*(i===2?0.4:1);mndMalla(M,"carton",2,2,(u,v)=>P(lerp(A[0],B[0],u),v,lerp(A[1],B[1],u)),dimc(col,0.85+i*0.06));
      mndMalla(M,"carton",2,1,(u,v)=>{const a=lerp(A[0],B[0],u),b=lerp(A[1],B[1],u),p=P(a,1,b),o=T(nx/q*f*v,0,nz/q*f*v),z0=T(0,0,0);return [p[0]+o[0]-z0[0],p[1]-v*f*cae,p[2]+o[2]-z0[2]];},dimc(col,1.05));}
    mndMalla(M,"carton",1,1,(u,v)=>P((u-0.5)*w,0.02,(v-0.5)*l),dimc(col,0.6));},
  // cajón de feria: listones con luz entre medio, a veces volcado de lado
  java(M,x,z,g,R,y=0){const w=0.5,l=0.34,h=0.28,vol=R()<0.4,T0=mndGira(x,z,g),T=vol?(a,b,c)=>T0(a,l/2-c+y,b-h/2):(a,b,c)=>T0(a,y+b,c),col=[0xa8845a,0x8f6e48,0x9c7c56][R()*3|0];
    const L=(a0,a1,b0,b1,c0,c1)=>{const k=dimc(col,0.7+R()*0.35);if(c1-c0<0.03)for(const c of [c0,c1])mndMalla(M,"carton",1,1,(u,v)=>c===c0?T(lerp(a1,a0,u),lerp(b0,b1,v),c):T(lerp(a0,a1,u),lerp(b0,b1,v),c),k);else for(const a of [a0,a1])mndMalla(M,"carton",1,1,(u,v)=>a===a0?T(a,lerp(b0,b1,v),lerp(c0,c1,u)):T(a,lerp(b0,b1,v),lerp(c1,c0,u)),k);
      if(c1-c0<0.03||a1-a0<0.03)mndMalla(M,"carton",1,1,(u,v)=>T(lerp(a0,a1,u),b1,lerp(c1,c0,v)),dimc(col,1.1));};
    for(let i=0;i<3;i++){if(R()<0.12)continue;const b=0.02+i*0.09;for(const s of [-1,1])L(-w/2,w/2,b,b+0.07,s*l/2-0.006,s*l/2+0.006);for(const s of [-1,1])L(s*w/2-0.006,s*w/2+0.006,b,b+0.07,-l/2,l/2);}
    for(const s of [-1,1])for(const q of [-1,1])L(s*(w/2-0.025)-0.012,s*(w/2-0.025)+0.012,0,h,q*(l/2-0.022)-0.012,q*(l/2-0.022)+0.012);
    for(let i=0;i<4;i++){const c=-l/2+0.045+i*0.083;mndMalla(M,"carton",1,1,(u,v)=>T(lerp(-w/2,w/2,u),0.02,lerp(c+0.034,c-0.034,v)),dimc(col,0.62));mndMalla(M,"carton",1,1,(u,v)=>T(lerp(-w/2,w/2,u),0.012,lerp(c-0.034,c+0.034,v)),dimc(col,0.5));}},
  hojas(M,x,z,g,R,y=0){const T=mndGira(x,z,g),w=0.5+R()*0.3;mndMalla(M,"hojas",2,2,(u,v)=>T((u-0.5)*w,y+0.008+0.012*R(),(v-0.5)*w*0.8),[0x7a5a30,0x8a7340,0x5f5a34,0x6d4426][R()*4|0]);},
  vidrio(M,x,z,g,R,y=0){const T=mndGira(x,z,g),w=0.35+R()*0.35;mndMalla(M,"vidrio",1,1,(u,v)=>T((u-0.5)*w,y+0.009,(v-0.5)*w),0xa9bcb6);},
  // ropa botada: tela arrugada en pliegues que se levantan hasta 9 cm, con las orillas caídas al suelo
  trapo(M,x,z,g,R,y=0){const T=mndGira(x,z,g),q=R()*8,w=0.42+R()*0.22,H=0.05+R()*0.045,col=[0x5d6a72,0x7a5a48,0x54624e,0x6d3c3a,0x3d4452][R()*5|0];mndMalla(M,"tela",15,12,(u,v)=>{
    const a=u*2-1,b=v*2-1,k=Math.sqrt(1-0.42*a*a*b*b-0.14*(a*a+b*b)),o=1+0.1*Math.sin(b*5+q)+0.06*Math.sin(a*9-b*4+q*2),p=1+0.1*Math.cos(a*4.4+q),d=Math.max(Math.abs(a),Math.abs(b)),c=a*3.1+b*2.2+0.9*Math.sin(b*3.3+q)+q,e=b*4.6-a*1.7+0.8*Math.sin(a*4.1+q*1.7);
    const f=0.62*Math.pow(1-Math.abs(Math.sin(c)),1.6)+0.5*Math.pow(1-Math.abs(Math.sin(e)),2)+0.22;return T(a*k*o*w*0.5+0.02*Math.sin(e),y+0.006+H*f*Math.pow(1-d*d*d,0.7),b*k*p*w*0.42+0.02*Math.cos(c));},col);},
  // libro cerrado, a veces abierto boca abajo
  libro(M,x,z,g,R,y=0){const T=mndGira(x,z,g),col=[0x7a3a30,0x39546a,0x5a6a44,0x8a7446,0x3e3a48][R()*5|0],w=0.15,l=0.21,h=0.018+R()*0.025;if(R()<0.3){mndMalla(M,"libro",4,1,(u,v)=>T((u-0.5)*w*1.9,y+0.006+0.055*(1-Math.abs(u-0.5)*2),(v-0.5)*l),col);return;}
    const N=[[-w/2,-l/2],[w/2,-l/2],[w/2,l/2],[-w/2,l/2]];for(let i=0;i<4;i++){const A=N[i],B=N[(i+1)%4];mndMalla(M,"hoja",1,1,(u,v)=>T(lerp(A[0],B[0],u),y+0.002+v*h,lerp(A[1],B[1],u)),i===3?col:0xb8ae94);}mndMalla(M,"libro",1,1,(u,v)=>T((u-0.5)*w*1.04,y+h+0.003,(v-0.5)*l*1.03),col);},
  // cajita cerrada: de remedio, de perfume o cubo de juguete. franja: color de la banda de la tapa
  cajita(M,x,z,g,R,y=0,w=0.065,l=0.13,h=0.035,col,franja){const T=mndGira(x,z,g),c=col||[0xd6d2c6,0xc4ccc8,0xd2c4b4,0xb8c4cc][R()*4|0],f=franja||[0x2f6a8a,0x9c3a34,0x3f7a4a,0xb8862c,0x6a4a80][R()*5|0],N=[[-w/2,-l/2],[w/2,-l/2],[w/2,l/2],[-w/2,l/2]];
    for(let i=0;i<4;i++){const A=N[i],B=N[(i+1)%4];mndMalla(M,"hoja",1,1,(u,v)=>T(lerp(A[0],B[0],u),y+0.003+(1-v)*h,lerp(A[1],B[1],u)),i%2?f:c,()=>[0.5,0.5]);mndMalla(M,"hoja",1,1,(u,v)=>T(lerp(A[0],B[0],1-u),y+0.003+(1-v)*h,lerp(A[1],B[1],1-u)),i%2?f:c,()=>[0.5,0.5]);}
    for(const [a,b,k] of [[0,0.3,f],[0.3,1,c]])mndMalla(M,"hoja",1,1,(u,v)=>T((u-0.5)*w,y+h+0.003,(lerp(a,b,v)-0.5)*l),k,()=>[0.5,0.5]);},
  cubo(M,x,z,g,R,y=0){const c=[0xa83a30,0x2f5f94,0xc09a30,0x3f7f4c][R()*4|0];MNDP.cajita(M,x,z,g,R,y,0.075,0.075,0.072,c,dimc(c,0.8));},
  frasco(M,x,z,g,R,y=0){const r=0.022+R()*0.014,c=[0xc8b8a0,0xa86a80,0x6a8aa0,0xd4cfc4,0x7a5030][R()*5|0];MNDP.rueda(M,"envase",x,z,g,y,0.1+R()*0.05,[[0,0],[0,r],[0.62,r],[0.7,r*0.55],[0.72,r*0.7],[1,r*0.7],[1,0]],c,9,0,R);},
  // pelota de plástico medio desinflada, a gajos de dos colores
  pelota(M,x,z,g,R,y=0){const T=mndGira(x,z,g),r=0.09+R()*0.04,h=0.72+R()*0.28,C=[[0xa83a30,0xd0ccc0],[0x2f5f94,0xc09a30],[0x3f7f4c,0xd0ccc0]][R()*3|0],i0=R()*3;for(let k=0;k<6;k++)mndMalla(M,"envase",3,8,(u,v)=>{const a=(k+1-u)/6*6.2832,b=(0.5-v)*3.1416,p=Math.cos(b)*r,q=Math.sin(b)*r,t=Math.cos(a)*p;return T(t*Math.cos(i0)-q*Math.sin(i0),y+(r+(t*Math.sin(i0)+q*Math.cos(i0)))*h,Math.sin(a)*p);},C[k%2],()=>[0.5,0.5]);},
  yeso(M,x,z,g,R,y=0,k=0.09){const T=mndGira(x,z,g),w=k*(0.7+R()*0.9),l=k*(0.6+R()*0.6),h=k*(0.25+R()*0.35),q=R()*0.3;const N=[[-w/2,-l/2],[w/2,-l/2*(1-q)],[w/2*(1-q),l/2],[-w/2*(1-q),l/2*(1+q)]],col=[0x9d978b,0x8d867a,0x8a5a44,0xaaa598][R()*4|0];for(let i=0;i<4;i++){const A=N[i],B=N[(i+1)%4];mndMalla(M,"yeso",1,1,(u,v)=>T(lerp(A[0],B[0],u)*(1-v*0.2),y+v*h*(i&1?1:0.8+0.2*(i===0?1-u:u)),lerp(A[1],B[1],u)*(1-v*0.2)),col);}
    mndMalla(M,"yeso",1,1,(u,v)=>{const a=lerp(N[0][0],N[1][0],u)*(1-v)+lerp(N[3][0],N[2][0],u)*v,b=lerp(N[0][1],N[1][1],u)*(1-v)+lerp(N[3][1],N[2][1],u)*v;return T(a*0.8,y+h*(0.86+0.14*(1-u)),b*0.8);},col);}
};
/* montones listos. cada uno: medio largo (a lo largo de la solera o del muro), medio fondo y qué lleva [pieza, cuántas] */
const MND_MONTON={
  // a lo largo de la solera
  cuneta1:[1.3,0.24,[["hojas",4],["papel",3],["lata",2],["envase",2],["vaso",1]]],
  cuneta2:[1.2,0.22,[["hojas",3],["botella",2],["bollo",3],["diario",1],["bolsa",1]]],
  cuneta3:[1.4,0.24,[["hojas",5],["lata",3],["envase",3],["papel",2],["vidrio",1]]],
  // en vereda y calzada
  suelto1:[1.1,0.9,[["diario",3],["papel",3],["bollo",3],["vaso",1],["hojas",2]]],
  suelto2:[1,0.8,[["vidrio",3],["botella",3],["lata",2],["envase",1],["papel",1]]],
  suelto3:[1,0.9,[["trapo",2],["bolsa",2],["papel",3],["envase",2],["hojas",2]]],
  suelto4:[0.9,0.9,[["yeso",12],["vidrio",1],["bollo",2],["hojas",2]]],
  // contra el muro
  bolsas:[1.1,0.45,[["saco",4],["caja",1],["envase",3],["botella",2],["papel",3],["lata",2]]],
  cartones:[1.1,0.45,[["caja",2],["plancha",3],["diario",2],["bolsa",1],["lata",1]]],
  // bajo techo: caben en 70 cm
  casa1:[0.32,0.3,[["papel",4],["bollo",2],["libro",1]]],
  casa2:[0.32,0.3,[["yeso",9],["vidrio",1],["papel",1]]],
  casa3:[0.3,0.3,[["lata",2],["botella",1],["envase",2],["vaso",1]]],
  casa4:[0.3,0.28,[["caja",1],["papel",2],["lata",1]]],
  casa5:[0.3,0.3,[["trapo",1],["libro",2],["papel",1]]],
  casa6:[0.3,0.3,[["diario",2],["vidrio",1],["vaso",1],["bollo",1]]],
  casa7:[0.28,0.28,[["saco",1],["envase",1],["bollo",1]]],
  // sobre mesas, repisas y mesones: caben en 20 cm
  mesa1:[0.05,0.05,[["libro",2]]],mesa2:[0.07,0.06,[["lata",1],["bollo",1]]],mesa3:[0.03,0.05,[["papel",2]]],mesa4:[0.05,0.06,[["vaso",1],["envase",1]]],mesa5:[0.02,0.02,[["botella",1]]],
  // lo que vendía un local, botado cerca de la entrada (interior-fondo.js). Al final: el azar de cada montón sale de su lugar en esta lista
  merca1:[0.8,0.45,[["java",2],["caja",1],["plancha",1],["envase",9],["lata",6],["bolsa",1]]],
  merca2:[0.75,0.45,[["java",2],["botella",6],["lata",6],["vidrio",2],["envase",3]]],
  merca3:[0.8,0.45,[["saco",1],["java",2],["caja",1],["plancha",2],["lata",3],["yeso",5]]],
  merca4:[0.7,0.45,[["java",1],["caja",1],["envase",5],["vaso",5],["trapo",1],["botella",2],["papel",3]]],
  merca5:[0.75,0.45,[["libro",11],["papel",7],["caja",2],["diario",2]]],
  merca6:[0.8,0.45,[["trapo",5],["java",1],["caja",1],["bolsa",1],["papel",2]]],
  // remedios · juguetes y bazar · perfumes y cremas · dulces
  merca7:[0.8,0.45,[["caja",1],["cajita",20],["frasco",6],["papel",3],["bolsa",1]]],
  merca8:[0.8,0.45,[["caja",1],["pelota",3],["cubo",9],["cajita",4],["envase",3],["vaso",4]]],
  merca9:[0.75,0.45,[["caja",1],["frasco",12],["cajita",10],["papel",2],["vidrio",1]]],
  merca10:[0.75,0.45,[["caja",1],["envase",15],["vaso",2],["cajita",5],["bolsa",1]]],
  // lugar que ocupan las cosas de utileria.js (utSuelta); no llevan montón
  ut_bolsaph:[0.26,0.24,[]],ut_cartonph:[0.28,0.24,[]],ut_javaplas:[0.26,0.21,[]],ut_botiquin:[0.27,0.18,[]],ut_neumaticoph:[0.31,0.31,[]],ut_bidonph:[0.12,0.1,[]],
  // junto a los puestos de feria (carpas-feria.js). Los montones nuevos van al final: su azar sale del lugar en esta lista
  feria1:[0.85,0.5,[["java",3],["bolsa",1],["papel",2],["hojas",1]]],
  feria2:[0.8,0.5,[["java",2],["caja",1],["plancha",1],["trapo",1],["papel",1]]]
};
// malla de un montón, armada una vez: {p,n,u,c,i}
function mndMonton(k){
  if(MND.G[k])return MND.G[k];const [L,F,Q]=MND_MONTON[k],R=aRand(6100+Object.keys(MND_MONTON).indexOf(k)*17),M={p:[],n:[],u:[],c:[],i:[],v:[]},G=[];
  for(const [t,n] of Q)for(let i=0;i<n;i++){const gr=t==="saco"||t==="caja"||t==="java",e=gr?0.2:0.07;let x=0,z=0;for(let j=0;j<24;j++){x=(R()*2-1)*L;z=(R()*2-1)*F;if(gr)z=-F*0.4+R()*0.1;if(!G.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+e))break;}if(gr||t==="lata"||t==="botella"||t==="libro"||t==="yeso")G.push([x,z,e]);const g=R()*6.2832,y=(M.i.length%7)*0.0012;
    if(t==="saco"){const r=L<0.5?0.2:0.24+R()*0.08;MNDP.bolsa(M,x,z,g,R,0,r+0.001,r*(1.25+R()*0.35));}else if(t==="plancha")MNDP.tabla(M,x,z,g,R,y,0.5+R()*0.4,0.4+R()*0.3,[0x9a7648,0x8a683e,0x7c5f3c][i%3],R()*0.12);
    else if(t==="caja"&&L<0.5)MNDP.caja(M,x,z,g,R,0,0.3,0.24,0.2);else MNDP[t](M,x,z,g,R,t==="libro"&&i&&L<0.1?0.04:y);}
  return MND.G[k]=M;
}
function mndGeo(k){const M=mndMonton(k);if(M.geo)return M.geo;const g=M.geo=new THREE.BufferGeometry(),A=(a,n)=>new THREE.BufferAttribute(new Float32Array(a),n);g.setAttribute("position",A(M.p,3));g.setAttribute("normal",A(M.n,3));g.setAttribute("uv",A(M.u,2));g.setAttribute("color",A(M.c,3));g.setAttribute("aV",A(M.v,1));g.setIndex(M.i);return g;}

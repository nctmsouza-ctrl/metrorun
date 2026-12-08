/* Cyber-Vet · js/mundo/arquitectura.js — edificios a escala real: materiales, acumulador de geometría, LOD y unidades de detalle.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= ARQUITECTURA v0.30 · edificios a escala real, con interiores ================= */
// Metros reales: personaje 1,7 m · piso terminado +0,30 sobre la calzada · casas 2,70 m piso a piso (cielo 2,45)
// · blocks 2,60 · edificios 3,6–4,6. Cada edificio tiene una versión lejana barata (LOD, ventanas con interior
// simulado en shader) y una versión cercana completa (vanos reales, marcos, vidrio, interiores, muebles, escaleras)
// que se construye por partes cuando el jugador se acerca y se libera al alejarse.
function aRand(s){s=(s|0)||7;return function(){s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const C3=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const cmul=(c,f)=>[c[0]*f,c[1]*f,c[2]*f];
const pk2=(R,a)=>a[(R()*a.length)|0];
function tnoise(S,cells,oct,R){const out=new Float32Array(S*S);let amp=1,tot=0;
  for(let o=0;o<oct;o++){const c=cells<<o;if(c>S)break;const g=new Float32Array(c*c);for(let i=0;i<c*c;i++)g[i]=R();
    for(let y=0;y<S;y++){const fy=y/S*c,y0=fy|0,ty=fy-y0,sy=ty*ty*(3-2*ty),r0=y0*c,r1=((y0+1)%c)*c;
      for(let x=0;x<S;x++){const fx=x/S*c,x0=fx|0,tx=fx-x0,sx=tx*tx*(3-2*tx),x1=(x0+1)%c;
        const a=g[r0+x0]+(g[r0+x1]-g[r0+x0])*sx,b=g[r1+x0]+(g[r1+x1]-g[r1+x0])*sx;out[y*S+x]+=amp*(a+(b-a)*sy);}}
    tot+=amp;amp*=0.5;}
  for(let i=0;i<S*S;i++)out[i]/=tot;return out;}
// juego de texturas: color + normal (desde altura) + rugosidad, todas repetibles
const ANS={pint:0.12,stuc:0.45,wood:0.08,parq:0.35,cer:0.3,azu:0.35,fab:0.3,conc:0.5,brick:0.8,teja:0.9,zinc:0.7,memb:0.5,met:0.3};
function mkTS(S,nStr,fn){const al=new Uint8ClampedArray(S*S*4),hh=new Float32Array(S*S),ro=new Float32Array(S*S).fill(0.8);for(let i=0;i<S*S;i++)al[i*4+3]=255;fn(S,al,hh,ro);
  const nd=new Uint8ClampedArray(S*S*4),rd=new Uint8ClampedArray(S*S*4);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,l=hh[y*S+(x+S-1)%S],r=hh[y*S+(x+1)%S],u=hh[((y+S-1)%S)*S+x],d=hh[((y+1)%S)*S+x];
    const nx=(l-r)*nStr,ny=(d-u)*nStr,L=Math.hypot(nx,ny,1);nd[i*4]=(nx/L*0.5+0.5)*255;nd[i*4+1]=(ny/L*0.5+0.5)*255;nd[i*4+2]=(1/L*0.5+0.5)*255;nd[i*4+3]=255;
    const g=ro[i]*255;rd[i*4]=rd[i*4+1]=rd[i*4+2]=g;rd[i*4+3]=255;}
  // textura de datos directa (antes: canvas + putImageData + CanvasTexture, que copia todo dos veces más)
  const T=a=>{const t=new THREE.DataTexture(new Uint8Array(a.buffer),S,S,THREE.RGBAFormat);t.flipY=true;t.needsUpdate=true;
    t.onUpdate=()=>{t.image={data:null,width:S,height:S};t.onUpdate=null;};return smoothT(t);};  // ya está en la GPU: soltar la copia en RAM
  return {map:T(al),normalMap:T(nd),roughnessMap:T(rd)};}
const ATX={},ATS={};
(function(){const R=aRand(9091),C=(al,i,r,g,b)=>{al[i*4]=r;al[i*4+1]=g;al[i*4+2]=b;};
  // revoque/estuco pintable (2 m)
  ATS.stuc=2.0;ATX.stuc=mkTS(512,5,(S,al,hh,ro)=>{const n1=tnoise(S,6,5,R),n2=tnoise(S,48,3,R);
    for(let i=0;i<S*S;i++){const w=R(),v=0.86+(n1[i]-0.5)*0.16+(n2[i]-0.5)*0.12+(w-0.5)*0.05;C(al,i,236*v,232*v,224*v);hh[i]=n2[i]*0.6+w*0.25+n1[i]*0.15;ro[i]=0.86+w*0.1;}});
  // ladrillo fiscal (29×7 cm, cantería 1 cm, aparejo trabado) — 1,2 m
  ATS.brick=1.2;ATX.brick=mkTS(512,6,(S,al,hh,ro)=>{const n1=tnoise(S,16,4,R),n2=tnoise(S,64,2,R),BR=[];for(let k=0;k<64;k++)BR.push([R(),R(),R()]);
    for(let y=0;y<S;y++){const row=y>>5,yy=y&31;for(let x=0;x<S;x++){const i=y*S+x,xo=(x+(row&1)*64)%S,col=xo>>7,xx=xo&127,b=BR[(row*4+col)&63],w=R();
      if(yy<4||xx<4){const v=0.6+n2[i]*0.14+(w-0.5)*0.08;C(al,i,182*v,177*v,168*v);hh[i]=0.12+n2[i]*0.1;ro[i]=0.96;}
      else{const ed=Math.min(yy-4,31-yy,xx-4,127-xx),bev=Math.min(1,ed/3),burn=b[2]<0.12?0.62:1,v=(0.78+b[0]*0.22+(n1[i]-0.5)*0.22+(w-0.5)*0.08)*burn;
        C(al,i,(176+b[1]*26)*v,(84+b[1]*22)*v,(56+b[0]*14)*v);hh[i]=0.55+0.4*bev+n2[i]*0.15;ro[i]=0.82+w*0.1;}}}});
  // hormigón a la vista con juntas de moldaje y perforaciones de amarras (2,4 m)
  ATS.conc=2.4;ATX.conc=mkTS(512,5,(S,al,hh,ro)=>{const n1=tnoise(S,5,5,R),n2=tnoise(S,64,2,R),pt=[R(),R(),R(),R()];
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,pi=((y>>8)*2+(x>>8))&3,w=R(),seam=(y&255)<2||(x&255)<2,hx_=(x&127)-64,hy_=(y&127)-64,hole=hx_*hx_+hy_*hy_<10;
      let v=0.7+(n1[i]-0.5)*0.2+(n2[i]-0.5)*0.1+(w-0.5)*0.06+(pt[pi]-0.5)*0.05;if(seam)v*=0.78;if(hole)v*=0.45;
      C(al,i,200*v,198*v,192*v);hh[i]=seam?0.2:hole?0:0.7+n2[i]*0.2+w*0.1;ro[i]=0.88+w*0.08;}});
  // zinc acanalado galvanizado con óxido (1 m, 13 ondas)
  ATS.zinc=1.0;ATX.zinc=mkTS(256,9,(S,al,hh,ro)=>{const n1=tnoise(S,4,5,R),n2=tnoise(S,32,3,R);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,s=Math.sin(x/S*Math.PI*2*13),w=R(),rust=Math.max(0,Math.min(1,(n1[i]-0.56)*5+(n2[i]-0.5)*0.8)),v=0.72+(n2[i]-0.5)*0.15+w*0.04;
      C(al,i,168*v*(1-rust)+118*rust*(0.8+n2[i]*0.4),172*v*(1-rust)+62*rust,176*v*(1-rust)+34*rust);hh[i]=0.5+0.5*s;ro[i]=0.45+rust*0.5+w*0.05;}});
  // teja colonial de arcilla (1 m)
  ATS.teja=1.0;ATX.teja=mkTS(512,7,(S,al,hh,ro)=>{const n1=tnoise(S,8,4,R),T=[];for(let k=0;k<64;k++)T.push(R());
    for(let y=0;y<S;y++){const row=y>>7,yy=y&127;for(let x=0;x<S;x++){const i=y*S+x,xo=(x+(row&1)*64)%S,col=xo>>7,xx=xo&127,t=T[(row*4+col)&63],w=R(),arc=Math.sin(xx/128*Math.PI),sh=yy>118?0.55:1;
      const v=(0.72+t*0.25+(n1[i]-0.5)*0.25+(w-0.5)*0.06)*sh*(0.75+0.25*arc),moss=Math.max(0,(n1[i]-0.62)*3);
      C(al,i,168*v*(1-moss)+70*moss,78*v*(1-moss)+80*moss,48*v*(1-moss)+40*moss);hh[i]=arc*0.8+yy/128*0.2;ro[i]=0.7+w*0.15;}}});
  // membrana asfáltica con gravilla (2 m)
  ATS.memb=2.0;ATX.memb=mkTS(512,4,(S,al,hh,ro)=>{const n1=tnoise(S,6,4,R);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),g=w>0.9?1.6:w<0.1?0.6:1,seam=(y&255)<5;
    const v=(0.3+(n1[i]-0.5)*0.12)*g*(seam?1.15:1);C(al,i,190*v,188*v,184*v);hh[i]=(seam?0.8:0.3)+w*0.3;ro[i]=0.95;}});
  // piso flotante de madera (tablas de 20 cm) — 1,6 m
  ATS.parq=1.6;ATX.parq=mkTS(512,4,(S,al,hh,ro)=>{const nw=tnoise(S,4,3,R),PL=[];for(let k=0;k<8;k++)PL.push([R(),R()*512|0,R()]);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,pc=x>>6,xx=x&63,p=PL[pc],yy=(y+p[1])%S,w=R();
      const gr=0.5+0.5*Math.sin(xx*0.55+nw[i]*18+p[2]*9+Math.sin(y*0.02+pc)*2),v=(0.7+p[0]*0.3)*(0.82+0.18*gr)+(w-0.5)*0.04;
      if(xx<2||yy<2){C(al,i,40,28,20);hh[i]=0;ro[i]=0.9;}else{C(al,i,168*v,116*v,72*v);hh[i]=0.8+gr*0.1;ro[i]=0.5+gr*0.15;}}});
  // cerámica de piso 40×40 (1,6 m)
  ATS.cer=1.6;ATX.cer=mkTS(512,5,(S,al,hh,ro)=>{const n1=tnoise(S,8,5,R),n2=tnoise(S,32,3,R),TT=[];for(let k=0;k<16;k++)TT.push(R());
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,xx=x&127,yy=y&127,t=TT[((y>>7)*4+(x>>7))&15],w=R();
      if(xx<3||yy<3){C(al,i,150,146,138);hh[i]=0.1;ro[i]=0.9;}else{const m=0.86+t*0.1+(n1[i]-0.5)*0.12+(n2[i]-0.5)*0.08;C(al,i,222*m,212*m,196*m);hh[i]=0.6+0.3*Math.min(1,Math.min(xx-3,127-xx,yy-3,127-yy)/3);ro[i]=0.3+w*0.08;}}});
  // azulejo de baño 15×15 (0,6 m)
  ATS.azu=0.6;ATX.azu=mkTS(256,5,(S,al,hh,ro)=>{const TT=[];for(let k=0;k<16;k++)TT.push(R());
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,xx=x&63,yy=y&63,t=TT[((y>>6)*4+(x>>6))&15],w=R();
      if(xx<2||yy<2){C(al,i,188,190,188);hh[i]=0.1;ro[i]=0.8;}else{const m=0.93+t*0.05+(w-0.5)*0.02;C(al,i,236*m,240*m,242*m);hh[i]=0.6+0.4*Math.min(1,Math.min(xx-2,63-xx,yy-2,63-yy)/3);ro[i]=0.12;}}});
  // pintura interior (1,5 m)
  ATS.pint=1.5;ATX.pint=mkTS(256,2,(S,al,hh,ro)=>{const n1=tnoise(S,24,3,R);for(let i=0;i<S*S;i++){const w=R(),v=0.95+(n1[i]-0.5)*0.05+(w-0.5)*0.02;C(al,i,240*v,238*v,233*v);hh[i]=n1[i]*0.5+w*0.2;ro[i]=0.9;}});
  // (madera y tela se definen en "MUEBLES v2"; aquí se generaban dos veces y la primera se tiraba)
  // metal cepillado / aluminio (0,5 m)
  ATS.met=0.5;ATX.met=mkTS(128,1.5,(S,al,hh,ro)=>{const st=[];for(let y=0;y<S;y++)st.push(R());for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),v=0.9+(st[y]-0.5)*0.08+(w-0.5)*0.03;C(al,i,230*v,232*v,236*v);hh[i]=st[y]*0.3;ro[i]=0.38+st[y]*0.15;}});
  // reja de fierro (barrotes cada 12,5 cm, pletinas cada 50 cm) — con transparencia
  ATS.reja=1.0;ATX.reja=mkTS(256,0,(S,al,hh,ro)=>{for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x;C(al,i,200,200,200);if(!((x%32)<4||(y%128)<6))al[i*4+3]=0;ro[i]=0.5;}});
})();
/* ---- materiales ---- */
const HIDU={value:new Float32Array(24).fill(-9)};   // unidades de detalle construidas → su LOD se oculta
const AQM={},AROUGH={porc:0.12,dark:0.45};
function hideify(m){m.defines=Object.assign({},m.defines||{},{AQLOD:""});
  m.onBeforeCompile=s=>{s.uniforms.uHid=HIDU;s.vertexShader="attribute float aCell;\nuniform float uHid[24];\n"+s.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\n for(int i=0;i<24;i++){if(abs(uHid[i]-aCell)<0.5)gl_Position=vec4(0.,0.,2.,1.);}");};return m;}
const GFU={camPos:{value:camera.position},fogC:{value:scene.fog.color},fogD:{value:scene.fog.density},uHid:HIDU};
// vidrio lejano: "interior mapping" (piso, cielo, muros, mueble, cortinas, luz encendida o apagada) + reflejo
const GFAKE=new THREE.ShaderMaterial({uniforms:GFU,
 vertexShader:`attribute float aCell;attribute vec4 aR;attribute vec3 aS;attribute vec2 aW;uniform float uHid[24];
varying vec3 vWp;varying vec3 vN;varying vec4 vR;varying vec3 vS;varying vec2 vW;
void main(){vec4 w=modelMatrix*vec4(position,1.);vWp=w.xyz;vN=normal;vR=aR;vS=aS;vW=aW;gl_Position=projectionMatrix*viewMatrix*w;
for(int i=0;i<24;i++){if(abs(uHid[i]-aCell)<0.5)gl_Position=vec4(0.,0.,2.,1.);}}`,
 fragmentShader:`uniform vec3 camPos;uniform vec3 fogC;uniform float fogD;
varying vec3 vWp;varying vec3 vN;varying vec4 vR;varying vec3 vS;varying vec2 vW;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){vec3 V=normalize(vWp-camPos);vec3 n=normalize(vN);if(dot(V,n)>0.)n=-n;vec3 t=vec3(n.z,0.,-n.x);
 vec3 d=vec3(dot(V,t),V.y,-dot(V,n));d.z=max(d.z,0.03);
 float W=vR.z,H=vR.w,D=vS.x,sd=vS.y,lit=vS.z;vec3 p=vec3(vR.x,vR.y,0.);
 float tx=d.x>=0.?(W-p.x)/max(d.x,1e-4):-p.x/min(d.x,-1e-4);
 float ty=d.y>=0.?(H-p.y)/max(d.y,1e-4):-p.y/min(d.y,-1e-4);
 float tz=(D-p.z)/d.z;float tm=min(min(tx,ty),tz);vec3 h=p+d*tm;
 vec3 wc=mix(vec3(.62,.58,.52),vec3(.5,.56,.6),h1(sd*7.1));vec3 c;
 if(tm==tz){c=wc;vec2 q=h.xy;float px=W*(.25+.5*h1(sd*3.));if(abs(q.x-px)<.35&&abs(q.y-1.55)<.25)c=mix(vec3(.25,.3,.35),vec3(.45,.3,.2),h1(sd*4.));
   float dx=W*(.15+.7*h1(sd*5.));if(h1(sd*6.)>.5&&abs(q.x-dx)<.45&&q.y<2.05)c=vec3(.32,.24,.17);}
 else if(tm==ty){c=d.y>0.?vec3(.8,.79,.76):mix(vec3(.42,.3,.2),vec3(.55,.52,.48),h1(sd*5.));}
 else c=wc*.9;
 vec3 iv=1./(d+sign(d)*1e-5+vec3(1e-6));
 {vec3 b0=vec3(W*(.1+.3*h1(sd*8.)),0.,D-.95),b1=vec3(b0.x+min(W*.6,2.),.8,D-.05);vec3 t0=(b0-p)*iv,t1=(b1-p)*iv,mn=min(t0,t1),mx=max(t0,t1);
  float a=max(max(mn.x,mn.y),mn.z),b=min(min(mx.x,mx.y),mx.z);if(b>a&&a>0.&&a<tm){c=mix(vec3(.3,.22,.18),vec3(.2,.24,.3),h1(sd*9.));h=p+d*a;}}
 float dep=clamp(h.z/D,0.,1.);
 vec3 L=lit>.5?vec3(1.05,.78,.5)*(1.1-.45*dep)*(.7+.3*clamp(1.-distance(h.xy,vec2(W*.5,H))/(H*1.4),0.,1.)):vec3(.07,.085,.11)*(1.-.4*dep);
 c*=L;
 float cu=h1(sd*13.);if(cu>.3){float e=min(vW.x,1.-vW.x),cw=.1+.25*h1(sd*17.);if(e<cw)c=(lit>.5?vec3(.85,.55,.32):vec3(.09,.08,.08))*(.75+.25*sin(vW.x*90.));}
 if(cu>.82&&vW.y>.6)c=lit>.5?vec3(.8,.66,.48):vec3(.1);
 float fr=.05+.6*pow(1.-clamp(-dot(V,n),0.,1.),5.);c=mix(c,fogC*1.7+vec3(.02,.025,.035),fr);
 float dist=length(vWp-camPos);c=mix(c,fogC,1.-exp(-fogD*fogD*dist*dist));gl_FragColor=vec4(c,1.);}`});
function amat(k,lod){const key=k+(lod?"#":"");let m=AQM[key];if(m)return m;
  if(k==="gfake")return GFX||GFAKE;
  if(k==="lamp")m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
  else if(k==="glass")m=new THREE.MeshStandardMaterial({color:0xa8c0cc,roughness:0.06,metalness:0.2,transparent:true,opacity:0.2,depthWrite:false,side:THREE.DoubleSide});
  else{const T=ATX[k],nm=T&&T.normalMap;m=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:nm?1:(AROUGH[k]||0.6),metalness:k==="zinc"?0.25:k==="met"?0.35:k==="cromo"?0.55:0});
    if(T){m.map=T.map;if(k!=="reja"&&nm){m.normalMap=T.normalMap;m.roughnessMap=T.roughnessMap;const ns=ANS[k]!=null?ANS[k]:0.5;m.normalScale=new THREE.Vector2(ns,ns);}}
    if(k==="reja"){m.alphaTest=0.5;m.roughness=0.5;}if(k==="hoja")m.alphaTest=0.5;}
  if(lod)hideify(m);return AQM[key]=m;}

/* ---- acumulador de geometría (lotes por material) ---- */
let AS=null,ACELL=-1,ACH="",ACM=[1,1,1],AGR=0,AY0=0,AIN=null,AU0=0,AV0=0,ACOL=null,ALIT=null;
function aStore(){return {B:{}};}
function abat(k,ext){const key=k+ACH;let B=AS.B[key];if(!B)B=AS.B[key]={k,p:new GA(Float32Array),n:new GA(Float32Array),uv:new GA(Float32Array),c:new GA(Float32Array),ce:new GA(Float32Array),x:ext?[]:null,i:new GA(Uint32Array),nv:0};return B;}
function aq(k,a,b,c,d,col,X){const B=abat(k,!!X),i=B.nv;
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const L=Math.hypot(nx,ny,nz);if(L<1e-10)return;nx/=L;ny/=L;nz/=L;
  let tx=1,tz=0;if(Math.abs(ny)<0.999){const l=Math.hypot(nz,nx);tx=nz/l;tz=-nx/l;}
  const bx=ny*tz,by=nz*tx-nx*tz,bz=-ny*tx,ts=ATS[k]||1,lamp=k==="lamp";
  const m0=lamp?1:ACM[0],m1=lamp?1:ACM[1],m2=lamp?1:ACM[2];
  for(let q=0;q<4;q++){const p=q===0?a:q===1?b:q===2?c:d,px=p[0]-AU0,pz=p[2]-AV0;B.p.p3(p[0],p[1],p[2]);B.n.p3(nx,ny,nz);B.uv.p2((px*tx+pz*tz)/ts,(px*bx+p[1]*by+pz*bz)/ts);
    let f=1;if(!lamp){if(AGR)f*=1-0.3*Math.exp(-Math.max(0,p[1]-AY0)*1.6);if(AIN){const t=Math.max(0,Math.min(1,(p[1]-AIN[0])/(AIN[1]-AIN[0])));f*=AIN[2]+(AIN[3]-AIN[2])*t;}}
    B.c.p3(col[0]*f*m0,col[1]*f*m1,col[2]*f*m2);B.ce.p1(ACELL);}
  if(X)for(let j=0;j<4;j++)for(const v of X[j])B.x.push(v);
  B.i.p3(i,i+1,i+2);B.i.p3(i,i+2,i+3);B.nv+=4;}
function abx(k,x0,y0,z0,x1,y1,z1,col,skip){skip=skip||0;
  if(!(skip&1))aq(k,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col);
  if(!(skip&2))aq(k,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col);
  if(!(skip&4))aq(k,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],col);
  if(!(skip&8))aq(k,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],col);
  if(!(skip&16))aq(k,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col);
  if(!(skip&32))aq(k,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col);}
/* ---- marco local del edificio: u a lo largo de la fachada, v hacia el fondo, frente en v=0 ---- */
let FO=[0,0],FE=[1,0],FF=[0,1],FY=0;
const FRM={n:[-1,0,0,-1],s:[1,0,0,1],e:[0,1,-1,0],w:[0,-1,1,0]};
function setFr(cx,cz,W,D,face,y0){const m=FRM[face];FE=[m[0],m[1]];FF=[m[2],m[3]];FO=[cx-m[0]*W/2-m[2]*D/2,cz-m[1]*W/2-m[3]*D/2];FY=y0;AY0=y0;AU0=Math.floor(FO[0]/16)*16;AV0=Math.floor(FO[1]/16)*16;}
function WP(u,y,v){return [FO[0]+FE[0]*u+FF[0]*v,FY+y,FO[1]+FE[1]*u+FF[1]*v];}
function lq(k,a,b,c,d,col,X){aq(k,WP(a[0],a[1],a[2]),WP(b[0],b[1],b[2]),WP(c[0],c[1],c[2]),WP(d[0],d[1],d[2]),col,X);}
function alb(k,u0,y0,v0,u1,y1,v1,col,skip){const a=WP(u0,y0,v0),b=WP(u1,y1,v1);abx(k,Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.max(a[2],b[2]),col,skip);}
function fq(k,s,c,a0,a1,y0,y1,col){
  if(s==="+v")lq(k,[a0,y0,c],[a1,y0,c],[a1,y1,c],[a0,y1,c],col);else if(s==="-v")lq(k,[a1,y0,c],[a0,y0,c],[a0,y1,c],[a1,y1,c],col);
  else if(s==="+u")lq(k,[c,y0,a1],[c,y0,a0],[c,y1,a0],[c,y1,a1],col);else lq(k,[c,y0,a0],[c,y0,a1],[c,y1,a1],[c,y1,a0],col);}
function hq(k,u0,v0,u1,v1,y,up,col){if(up)lq(k,[u0,y,v1],[u1,y,v1],[u1,y,v0],[u0,y,v0],col);else lq(k,[u0,y,v0],[u1,y,v0],[u1,y,v1],[u0,y,v1],col);}
// caja rotada en el plano (u,v)
function lrb(k,cu,y0,cv,w,h,d,ang,col){const c=Math.cos(ang),s=Math.sin(ang),hw=w/2,hd=d/2,y1=y0+h,P=(x,y,z)=>WP(cu+c*x-s*z,y,cv+s*x+c*z);
  const A=P(-hw,y0,-hd),B=P(hw,y0,-hd),C=P(hw,y0,hd),D=P(-hw,y0,hd),A2=P(-hw,y1,-hd),B2=P(hw,y1,-hd),C2=P(hw,y1,hd),D2=P(-hw,y1,hd);
  aq(k,D,C,C2,D2,col);aq(k,B,A,A2,B2,col);aq(k,C,B,B2,C2,col);aq(k,A,D,D2,A2,col);aq(k,D2,C2,B2,A2,col);}
// barra entre dos puntos locales (pasamanos, postes)
function aseg(k,P,Q,s,col){const p=WP(P[0],P[1],P[2]),q=WP(Q[0],Q[1],Q[2]),dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],L=Math.hypot(dx,dy,dz);if(L<1e-4)return;
  const d=[dx/L,dy/L,dz/L];let h=[d[2],0,-d[0]],hl=Math.hypot(h[0],h[2]);if(hl<1e-4){h=[1,0,0];hl=1;}h=[h[0]/hl,0,h[2]/hl];
  const up=[h[1]*d[2]-h[2]*d[1],h[2]*d[0]-h[0]*d[2],h[0]*d[1]-h[1]*d[0]],a=s/2,C=(o,su,sh)=>[o[0]+up[0]*su*a+h[0]*sh*a,o[1]+up[1]*su*a+h[1]*sh*a,o[2]+up[2]*su*a+h[2]*sh*a],K=[[1,1],[1,-1],[-1,-1],[-1,1]];
  for(let i=0;i<4;i++){const c0=K[i],c1=K[(i+1)%4];aq(k,C(p,c0[0],c0[1]),C(p,c1[0],c1[1]),C(q,c1[0],c1[1]),C(q,c0[0],c0[1]),col);}}
function acylL(k,cu,y0,cv,r,h,n,col,cap){for(let i=0;i<n;i++){const a0=i/n*6.2832,a1=(i+1)/n*6.2832,p0=[cu+Math.cos(a0)*r,cv+Math.sin(a0)*r],p1=[cu+Math.cos(a1)*r,cv+Math.sin(a1)*r];
  lq(k,[p0[0],y0,p0[1]],[p1[0],y0,p1[1]],[p1[0],y0+h,p1[1]],[p0[0],y0+h,p0[1]],col);if(cap)lq(k,[cu,y0+h,cv],[cu,y0+h,cv],[p1[0],y0+h,p1[1]],[p0[0],y0+h,p0[1]],col);}}
/* ---- intervalos y rectángulos con huecos ---- */
function ivMinus(iv,a,b){const o=[];for(const [p,q] of iv){if(b<=p||a>=q){o.push([p,q]);continue;}if(a>p)o.push([p,a]);if(b<q)o.push([b,q]);}return o;}
function rectMinus(a0,a1,y0,y1,H){const xs=[a0,a1];for(const h of H){if(h.a1<=a0||h.a0>=a1||h.y1<=y0||h.y0>=y1)continue;xs.push(Math.max(a0,h.a0),Math.min(a1,h.a1));}
  xs.sort((p,q)=>p-q);const out=[];
  for(let i=0;i<xs.length-1;i++){const s0=xs[i],s1=xs[i+1];if(s1-s0<1e-3)continue;const m=(s0+s1)/2;let iv=[[y0,y1]];for(const h of H)if(h.a0<m&&h.a1>m)iv=ivMinus(iv,h.y0,h.y1);for(const [p,q] of iv)if(q-p>1e-3)out.push([s0,s1,p,q]);}
  out.sort((A,B)=>A[2]-B[2]||A[3]-B[3]||A[0]-B[0]);const M=[];for(const r of out){const l=M[M.length-1];if(l&&Math.abs(l[2]-r[2])<1e-4&&Math.abs(l[3]-r[3])<1e-4&&Math.abs(l[1]-r[0])<1e-4)l[1]=r[1];else M.push(r.slice());}return M;}
function wallF(k,s,c,a0,a1,y0,y1,H,col){for(const r of rectMinus(a0,a1,y0,y1,H))fq(k,s,c,r[0],r[1],r[2],r[3],col);}
function floorF(k,u0,v0,u1,v1,y,up,H,col){for(const r of rectMinus(u0,u1,v0,v1,H.map(h=>({a0:h.u0,a1:h.u1,y0:h.v0,y1:h.v1}))))hq(k,r[0],r[2],r[1],r[3],y,up,col);}
/* ---- colisiones y luces ---- */
function acolW(x0,y0,z0,x1,y1,z1){const b={x0,x1,y0,y1,z0,z1,tag:"b",_q:0};if(ACOL)ACOL.push(b);else{boxes.push(b);if(gridOn)gridAdd(b);}return b;}
function acol(u0,y0,v0,u1,y1,v1){const a=WP(u0,y0,v0),b=WP(u1,y1,v1);return acolW(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.min(a[2],b[2]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.max(a[2],b[2]));}
function alit(col,u,y,v,k){const p=WP(u,y,v),L={x:p[0],y:p[1],z:p[2],col,k:k||0.5,in:1};if(ALIT)ALIT.push(L);else LS.push(L);}
function gridDel(b){const ix0=Math.floor(b.x0/GC),ix1=Math.floor(b.x1/GC),iz0=Math.floor(b.z0/GC),iz1=Math.floor(b.z1/GC);
  if((ix1-ix0+1)*(iz1-iz0+1)>300){const i=BIGB.indexOf(b);if(i>=0)BIGB.splice(i,1);return;}
  for(let ix=ix0;ix<=ix1;ix++)for(let iz=iz0;iz<=iz1;iz++){const a=GRID.get((ix+2000)*4096+(iz+2000));if(!a)continue;const i=a.indexOf(b);if(i>=0)a.splice(i,1);}}
/* ---- volcado a mallas ---- */
const ALODM=[];
function aflush(S,lod){const out=[];for(const key in S.B){const B=S.B[key];if(!B.nv)continue;const g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.BufferAttribute(B.p.f32(),3));g.setAttribute("normal",new THREE.BufferAttribute(B.n.f32(),3));g.setAttribute("uv",new THREE.BufferAttribute(B.uv.f32(),2));g.setAttribute("color",new THREE.BufferAttribute(B.c.f32(),3));
    if(lod||B.k==="gfake")g.setAttribute("aCell",new THREE.BufferAttribute(B.ce.f32(),1));
    if(B.x){const n=B.nv,r=new Float32Array(n*4),s=new Float32Array(n*3),w=new Float32Array(n*2),X=B.x;for(let j=0;j<n;j++){for(let q=0;q<4;q++)r[j*4+q]=X[j*9+q];for(let q=0;q<3;q++)s[j*3+q]=X[j*9+4+q];w[j*2]=X[j*9+7];w[j*2+1]=X[j*9+8];}
      g.setAttribute("aR",new THREE.BufferAttribute(r,4));g.setAttribute("aS",new THREE.BufferAttribute(s,3));g.setAttribute("aW",new THREE.BufferAttribute(w,2));}
    g.setIndex(B.i.idx(B.nv));g.computeBoundingSphere();
    const m=new THREE.Mesh(g,amat(B.k,lod));if(B.k==="glass")m.renderOrder=2;m.matrixAutoUpdate=false;m.updateMatrix();scene.add(m);out.push(m);}
  S.B={};return out;}
/* ---- unidades de detalle: celdas de 48 m para casas, una propia para edificios grandes ---- */
let DUID=1;const DUS=[],DCELL=new Map(),ASTAT=aStore();
function duOf(cx,cz,hw,hd,own){let u;if(own){u={id:DUID++,x0:cx-hw,x1:cx+hw,z0:cz-hd,z1:cz+hd,blds:[],st:0};DUS.push(u);return u;}
  const k=Math.floor(cx/48)*100000+Math.floor(cz/48);u=DCELL.get(k);if(!u){u={id:DUID++,x0:1e9,x1:-1e9,z0:1e9,z1:-1e9,blds:[],st:0};DCELL.set(k,u);DUS.push(u);}
  u.x0=Math.min(u.x0,cx-hw);u.x1=Math.max(u.x1,cx+hw);u.z0=Math.min(u.z0,cz-hd);u.z1=Math.max(u.z1,cz+hd);return u;}
function wsz(b){return (b.face==="n"||b.face==="s")?[b.W,b.D]:[b.D,b.W];}
// registra un edificio ya planificado: LOD + partes fijas + colisiones exteriores; el detalle queda pendiente
function regB(b){const [wx,wz]=wsz(b);AS=ASTAT;ACH="@"+Math.floor((b.cx+1200)/160)+"."+Math.floor((b.cz+800)/160);setFr(b.cx,b.cz,b.W,b.D,b.face,0.15);ACM=[1,1,1];AIN=null;
  let u=null;if(!b.noDet){u=duOf(b.cx,b.cz,wx/2,wz/2,wx*wz>700||Math.max(wx,wz)>34);u.blds.push(b);}
  ACELL=u?u.id:-1;const R=aRand(b.seed*7+3);lodShell(b,R);
  ACELL=-1;staticParts(b,R);extCols(b);AGR=0;
  mmAdd(b.cx,b.cz,wx,wz);if(!b.noDet)INTR.push({x0:b.cx-wx/2,x1:b.cx+wx/2,z0:b.cz-wz/2,z1:b.cz+wz/2,y0:-1,y1:0.15+b.wtop});AS=null;ACH="";return b;}
const AQ_IN=TOUCHDEV?30:40,AQ_OUT=TOUCHDEV?46:62;let aqT=0,aqPX=1e9,aqPZ=1e9,AQCUR=null;const AQQ=[];
function duDist(u,x,z){return Math.hypot(Math.max(u.x0-x,0,x-u.x1),Math.max(u.z0-z,0,z-u.z1));}
function* duGen(u){for(const b of u.blds){yield* detB(b);yield;}}
function stepDU(u,t0,budget){if(!u.gen){u.S=aStore();u.cols=[];u.lights=[];u.gen=duGen(u);}
  AS=u.S;ACOL=u.cols;ALIT=u.lights;ACELL=-1;ACH="";let done=false;
  while(performance.now()-t0<budget){if(u.gen.next().done){done=true;break;}}
  AS=null;ACOL=null;ALIT=null;if(!done)return false;
  u.meshes=aflush(u.S,false);u.S=null;u.gen=null;for(const c of u.cols)gridAdd(c);for(const L of u.lights)LS.push(L);u.st=2;setHid();return true;}
function freeDU(u){for(const m of u.meshes||[]){scene.remove(m);m.geometry.dispose();}u.meshes=null;for(const c of u.cols||[])gridDel(c);
  if(u.lights&&u.lights.length){const S=new Set(u.lights);for(let i=LS.length-1;i>=0;i--)if(S.has(LS[i]))LS.splice(i,1);}u.cols=null;u.lights=null;u.st=0;setHid();}
function setHid(){const a=HIDU.value;a.fill(-9);let i=0;for(const u of DUS)if(u.st===2&&i<24)a[i++]=u.id;}
let GFX=null,GFN=0;
function updArq(dt,force){if(!GFX&&++GFN>3){GFX=new THREE.ShaderMaterial({uniforms:GFU,vertexShader:GFAKE.vertexShader,fragmentShader:GFAKE.fragmentShader});scene.traverse(o=>{if(o.material===GFAKE)o.material=GFX;});}GFU.fogD.value=scene.fog.density;const x=st.x,z=st.z;aqT-=dt;
  // primer cuadro: partir desde la posición del jugador (antes aqPX=1e9 forzaba un "salto" y bloqueaba 400 ms)
  if(aqPX===1e9){aqPX=x;aqPZ=z;aqT=0;}const jump=Math.hypot(x-aqPX,z-aqPZ)>28;
  if(aqT<=0||jump||force){aqT=0.25;aqPX=x;aqPZ=z;let nb=0;
    for(const u of DUS){const d=duDist(u,x,z);if(u.st===2){if(d>AQ_OUT)freeDU(u);else nb++;}
      else if(u.st===1&&d>AQ_OUT){u.st=0;u.gen=null;u.S=null;const i=AQQ.indexOf(u);if(i>=0)AQQ.splice(i,1);if(AQCUR===u)AQCUR=null;}
      else if(u.st===0&&d<AQ_IN){u.st=1;AQQ.push(u);}}
    if(nb>=22){const B=DUS.filter(u=>u.st===2).sort((a,b)=>duDist(b,x,z)-duDist(a,x,z));for(let i=0;i<nb-20;i++)if(duDist(B[i],x,z)>AQ_IN)freeDU(B[i]);}
    AQQ.sort((a,b)=>duDist(a,x,z)-duDist(b,x,z));
    const cx=camera.position.x,cz=camera.position.z;const LR=TOUCHDEV?CONFIG.mundo.radioDetalleTactil:CONFIG.mundo.radioDetallePC;for(const m of ALODM){const s=m.geometry.boundingSphere;m.visible=Math.hypot(s.center.x-cx,s.center.z-cz)-s.radius<LR;}
    for(const m of BATM){const s=m.geometry.boundingSphere;m.visible=Math.hypot(s.center.x-cx,s.center.z-cz)-s.radius<LR+60;}}
  // 400 ms solo en teletransportes reales; con el menú de inicio abierto se aprovecha el tiempo ocioso (12 ms por cuadro)
  const t0=performance.now(),budget=(jump||force)?400:started?5:12;
  while((AQCUR||AQQ.length)&&performance.now()-t0<budget){const u=AQCUR||AQQ[0];if(!AQCUR){AQCUR=u;AQQ.shift();}
    if(DUS.reduce((n,q)=>n+(q.st===2),0)>=24){break;}
    if(stepDU(u,t0,budget))AQCUR=null;}}
/* ---- lados del edificio ---- */
const SDO={f:"-v",b:"+v",l:"-u",r:"+u"},SDI={f:"+v",b:"-v",l:"+u",r:"-u"};
function sideC(b,s){return s==="f"?0:s==="b"?b.D:s==="l"?0:b.W;}
function sideL(b,s){return (s==="f"||s==="b")?b.W:b.D;}
// punto (a: a lo largo, y, d: profundidad desde la cara exterior hacia adentro) → local
function asp(b,s,a,y,d){return s==="f"?[a,y,d]:s==="b"?[a,y,b.D-d]:s==="l"?[d,y,a]:[b.W-d,y,a];}
function sbx(k,b,s,a0,a1,y0,y1,d0,d1,col){const p=asp(b,s,a0,y0,d0),q=asp(b,s,a1,y1,d1);alb(k,Math.min(p[0],q[0]),y0,Math.min(p[2],q[2]),Math.max(p[0],q[0]),y1,Math.max(p[2],q[2]),col);}
function sq(k,b,s,P,col){lq(k,asp(b,s,P[0][0],P[0][1],P[0][2]),asp(b,s,P[1][0],P[1][1],P[1][2]),asp(b,s,P[2][0],P[2][1],P[2][2]),asp(b,s,P[3][0],P[3][1],P[3][2]),col);}
function opsOf(b,s){return b.op.filter(o=>o.s===s);}
function holesOf(b,s,doorsOnly){return opsOf(b,s).filter(o=>!doorsOnly||o.t[0]==="d"||o.t==="o"||o.t==="g").map(o=>({a0:o.a0,a1:o.a1,y0:o.Y0,y1:o.Y1}));}
function roomOf(b,li,u,v){const lv=b.lv[li];if(!lv)return null;for(const r of lv.rooms)if(u>=r.u0&&u<=r.u1&&v>=r.v0&&v<=r.v1)return r;return null;}
const AWHT=[1,1,1];
// vidrio lejano con interior simulado
function glassFake(b,o,Y0,Y1,a0,a1){const s=o.s,lv=b.lv[o.l],ac=(a0+a1)/2,ins=b.tk+0.4,pin=s==="f"?[ac,ins]:s==="b"?[ac,b.D-ins]:s==="l"?[ins,ac]:[b.W-ins,ac];
  const rm=roomOf(b,o.l,pin[0],pin[1])||{u0:0,u1:b.W,v0:0,v1:b.D};const fb=s==="f"||s==="b",rw=fb?rm.u1-rm.u0:rm.v1-rm.v0,dep=Math.max(1.5,fb?rm.v1-rm.v0:rm.u1-rm.u0);
  const xr=a=>s==="f"?rm.u1-a:s==="b"?a-rm.u0:s==="l"?a-rm.v0:rm.v1-a,V=(a,y)=>[xr(a),y-lv.y,rw,lv.ch,dep,o.sd,o.lit?1:0,(a-a0)/(a1-a0),(y-Y0)/(Y1-Y0)];
  const ord=(s==="f"||s==="r")?[a1,a0,a0,a1]:[a0,a1,a1,a0],ys=[Y0,Y0,Y1,Y1],P=i=>asp(b,s,ord[i],ys[i],-0.012);
  lq("gfake",P(0),P(1),P(2),P(3),AWHT,[V(ord[0],ys[0]),V(ord[1],ys[1]),V(ord[2],ys[2]),V(ord[3],ys[3])]);}
/* ---- versión lejana: muros llenos, vidrios con interior simulado, puertas cerradas ---- */
function lodShell(b,R){const E=b.ext;
  for(const s of "fblr"){const c=sideC(b,s),L=sideL(b,s);AGR=1;fq(E.mat,SDO[s],c,0,L,0,b.wtop,E.col);AGR=0;
    fq("conc",SDO[s],c+(s==="f"||s==="l"?-0.02:0.02),-0.02,L+0.02,0,0.45,E.pl);
    for(const o of opsOf(b,s)){
      if(o.t==="w"||o.t==="s"){if(o.br===2){sq("wood",b,s,[[o.a0,o.Y0,-0.015],[o.a1,o.Y0,-0.015],[o.a1,o.Y1,-0.015],[o.a0,o.Y1,-0.015]],C3(0x4a3a2a));continue;}
        if(o.br===1){sq("dark",b,s,[[o.a0,o.Y0,-0.012],[o.a1,o.Y0,-0.012],[o.a1,o.Y1,-0.012],[o.a0,o.Y1,-0.012]],C3(0x0c0c0e));continue;}
        glassFake(b,o,o.Y0,o.Y1,o.a0,o.a1);}
      else if(o.t==="o")sq("dark",b,s,[[o.a0,o.Y0,-0.012],[o.a1,o.Y0,-0.012],[o.a1,o.Y1,-0.012],[o.a0,o.Y1,-0.012]],C3(0x141416));
      else if(o.t==="g")sq("zinc",b,s,[[o.a0,o.Y0,-0.012],[o.a1,o.Y0,-0.012],[o.a1,o.Y1,-0.012],[o.a0,o.Y1,-0.012]],C3(0x8a2420));
      else sq(o.t==="d2"?"dark":"wood",b,s,[[o.a0,o.Y0,-0.012],[o.a1,o.Y0,-0.012],[o.a1,o.Y1,-0.012],[o.a0,o.Y1,-0.012]],o.t==="d2"?C3(0x1a2026):C3(o.dc||0x5a3a26));}}}
/* ---- versión cercana: vanos reales con jambas, marcos de aluminio, vidrio, alféizar, rejas, puertas abiertas ---- */
function detShell(b,R){const E=b.ext,tk=b.tk,IC=C3(0xeeebe4);
  for(const s of "fblr"){const c=sideC(b,s),L=sideL(b,s),H=holesOf(b,s),HD=holesOf(b,s,true),out=(s==="f"||s==="l")?-1:1;
    AGR=1;wallF(E.mat,SDO[s],c,0,L,0.45,b.wtop,H,E.col);AGR=0;
    wallF("conc",SDO[s],c+out*0.02,-0.02,L+0.02,0,0.45,H,E.pl);
    for(const o of opsOf(b,s)){const a0=o.a0,a1=o.a1,Y0=o.Y0,Y1=o.Y1,dw=o.t[0]==="d"||o.t==="o"||o.t==="g";
      // jambas y dintel (mitad exterior en material de fachada, mitad interior pintada)
      for(const [d0,d1,k,col] of [[0,0.09,E.mat,E.col],[0.09,tk,"pint",IC]]){
        sq(k,b,s,[[a0,Y0,d0],[a0,Y0,d1],[a0,Y1,d1],[a0,Y1,d0]],col);sq(k,b,s,[[a1,Y0,d0],[a1,Y0,d1],[a1,Y1,d1],[a1,Y1,d0]],col);
        sq(k,b,s,[[a0,Y1,d0],[a1,Y1,d0],[a1,Y1,d1],[a0,Y1,d1]],col);if(!dw)sq(k==="pint"?"wood":k,b,s,[[a0,Y0,d0],[a1,Y0,d0],[a1,Y0,d1],[a0,Y0,d1]],k==="pint"?C3(0xd8d2c8):col);}
      if(dw)sq("conc",b,s,[[a0,Y0,0],[a1,Y0,0],[a1,Y0,tk],[a0,Y0,tk]],C3(0x9a968e));
      if(o.t==="w"||o.t==="s")winAsm(b,o,R);else if(o.t==="d"||o.t==="d2")doorAsm(b,o,R);
      else if(o.t==="g"){sbx("zinc",b,s,a0,a1,Y1-1.1,Y1,0.05,0.1,C3(0x8a2420));sbx("met",b,s,a0,a1,Y1-1.1,Y1-1.05,0.04,0.11,C3(0x606060));}
      else if(o.t==="o"&&o.rail){sq("reja",b,s,[[a0,Y0,0.08],[a1,Y0,0.08],[a1,Y0+1.0,0.08],[a0,Y0+1.0,0.08]],C3(0x2a2c30));sbx("met",b,s,a0,a1,Y0+1.0,Y0+1.05,0.03,0.13,C3(0x2a2c30));}}}}
function winAsm(b,o,R){const s=o.s,a0=o.a0,a1=o.a1,Y0=o.Y0,Y1=o.Y1,fw=0.045,d0=0.07,d1=0.12,fc=o.fc||[0.74,0.75,0.77],W=a1-a0;
  if(Y0>0.4)sbx("conc",b,s,a0-0.05,a1+0.05,Y0-0.05,Y0,-0.05,d0,C3(0xbab6ae));   // alféizar prefabricado
  if(o.br===2){for(let k=0;k<3;k++){const y=Y0+(Y1-Y0)*(0.2+k*0.3);sbx("wood",b,s,a0-0.06,a1+0.06,y,y+0.18,-0.04,-0.01,C3(pk2(R,[0x6a5440,0x5a4634,0x7a6448])));}return;}
  sbx("met",b,s,a0,a1,Y1-fw,Y1,d0,d1,fc);sbx("met",b,s,a0,a1,Y0,Y0+fw,d0,d1,fc);sbx("met",b,s,a0,a0+fw,Y0,Y1,d0,d1,fc);sbx("met",b,s,a1-fw,a1,Y0,Y1,d0,d1,fc);
  const panes=o.t==="s"?Math.max(1,Math.round(W/1.4)):W>0.8?2:1;
  for(let i=1;i<panes;i++){const m=a0+W*i/panes;sbx("met",b,s,m-0.025,m+0.025,Y0,Y1,d0,d1,fc);}
  if(o.t==="s"&&Y1-Y0>2.2)sbx("met",b,s,a0,a1,Y1-0.55,Y1-0.5,d0,d1,fc);
  if(o.br!==1)for(let i=0;i<panes;i++){const p0=a0+W*i/panes+0.02,p1=a0+W*(i+1)/panes-0.02,dd=o.t==="s"?0.095:(i%2?0.105:0.085);sq("glass",b,s,[[p0,Y0+fw,dd],[p1,Y0+fw,dd],[p1,Y1-fw,dd],[p0,Y1-fw,dd]],AWHT);}
  else{sq("glass",b,s,[[a0+0.03,Y0+fw,0.095],[a0+W*0.4,Y0+fw,0.095],[a0+W*0.2,Y0+(Y1-Y0)*0.45,0.095],[a0+0.03,Y0+(Y1-Y0)*0.6,0.095]],AWHT);}
  if(o.rj){sq("reja",b,s,[[a0-0.06,Y0-0.04,-0.05],[a1+0.06,Y0-0.04,-0.05],[a1+0.06,Y1+0.04,-0.05],[a0-0.06,Y1+0.04,-0.05]],C3(o.rjc||0x24262a));
    for(const a of [a0-0.06,a1+0.06])sbx("met",b,s,a-0.015,a+0.015,Y0-0.04,Y1+0.04,-0.065,-0.035,C3(o.rjc||0x24262a));}}
function doorAsm(b,o,R){const s=o.s,a0=o.a0,a1=o.a1,Y0=o.Y0,Y1=o.Y1,fw=0.06,fc=C3(o.t==="d2"?0x3a3e44:0xe8e4dc);
  sbx("wood",b,s,a0,a0+fw,Y0,Y1,0.04,0.14,fc);sbx("wood",b,s,a1-fw,a1,Y0,Y1,0.04,0.14,fc);sbx("wood",b,s,a0,a1,Y1-fw,Y1,0.04,0.14,fc);
  const leaves=o.t==="d2"?2:1,lw=(a1-a0-2*fw)/leaves,h=Y1-Y0-fw-0.01;
  for(let i=0;i<leaves;i++){const hg=i?a1-fw:a0+fw,sg=i?-1:1,ang=(o.open!=null?o.open:1.35)*(0.85+R()*0.15),dh=0.15;
    const H=asp(b,s,hg,0,dh),E=asp(b,s,hg+sg*Math.cos(ang)*lw,0,dh+Math.sin(ang)*lw),cu=(H[0]+E[0])/2,cv=(H[2]+E[2])/2,an=Math.atan2(E[2]-H[2],E[0]-H[0]);
    if(o.t==="d2"){lrb("met",cu,Y0+0.01,cv,lw,h,0.05,an,C3(0x2a2e34));const g=asp(b,s,hg+sg*Math.cos(ang)*lw*0.5,0,dh+Math.sin(ang)*lw*0.5);lrb("glass",g[0],Y0+0.12,g[2],lw-0.16,h-0.24,0.06,an,AWHT);}
    else{lrb("wood",cu,Y0+0.01,cv,lw,h,0.045,an,C3(o.dc||0x6a4630));const hn=asp(b,s,hg+sg*Math.cos(ang)*(lw-0.08),0,dh+Math.sin(ang)*(lw-0.08));lrb("met",hn[0],Y0+1.0,hn[2],0.03,0.03,0.16,an,C3(0xb8b0a0));}}}
/* ---- partes fijas (iguales de cerca y de lejos): techo, cornisas, pilastras, alero de puerta ---- */
function staticParts(b,R){if(b.roof.t==="gable")roofGable(b);else roofFlat(b,R);
  for(const o of b.op)if(o.cano){const s=o.s,ac=(o.a0+o.a1)/2,y=o.Y1+0.22;sbx("conc",b,s,ac-0.8,ac+0.8,y,y+0.09,-0.85,0,C3(0xb8b4ac));
    sbx("met",b,s,ac+0.75,ac+0.9,y-0.65,y-0.42,-0.1,0,C3(0x2a2a2c));sbx(o.lit?"lamp":"dark",b,s,ac+0.77,ac+0.88,y-0.6,y-0.45,-0.13,-0.1,o.lit?C3(0xffd8a0):C3(0x333333));
    if(o.lit)alit(0xffc890,...(()=>{const p=asp(b,s,ac+0.82,y-0.6,-0.5);return [p[0],p[1],p[2]];})(),0.5);
    if(o.Y0<0.3){sbx("conc",b,s,ac-0.75,ac+0.75,0,o.Y0,-0.6,0,C3(0x9a968e));const p=asp(b,s,ac-0.75,0,-0.6),q=asp(b,s,ac+0.75,o.Y0,0);acol(Math.min(p[0],q[0]),0,Math.min(p[2],q[2]),Math.max(p[0],q[0]),o.Y0,Math.max(p[2],q[2]));}}
  if(b.bands)for(const y of b.bands)for(const s of "fblr"){const L=sideL(b,s);sbx("stuc",b,s,-0.04,L+0.04,y,y+0.22,-0.04,0,b.bandc||cmul(b.ext.col,0.92));}
  if(b.pil)for(const [s,a] of b.pil)sbx(b.ext.mat,b,s,a-0.22,a+0.22,0.45,b.wtop,-0.12,0,cmul(b.ext.col,1.04));
  if(b.extra)b.extra(b,R);}
function roofGable(b){const W=b.W,D=b.D,yT=b.top,p=b.roof.p,ov=0.5,rk=0.32,th=0.14,k=b.roof.mat,col=b.roof.col,yR=yT+D/2*p,yE=yT-ov*p,E=b.ext,SO=C3(0xd8cfc0),FC=b.roof.fc||C3(0xe8e4da);
  lq(k,[-rk,yE,-ov],[W+rk,yE,-ov],[W+rk,yR,D/2],[-rk,yR,D/2],col);lq(k,[W+rk,yE,D+ov],[-rk,yE,D+ov],[-rk,yR,D/2],[W+rk,yR,D/2],col);
  // aleros: cara inferior de los voladizos
  lq("wood",[-rk,yE-th,-ov],[W+rk,yE-th,-ov],[W+rk,yT-th,0],[-rk,yT-th,0],SO);lq("wood",[W+rk,yE-th,D+ov],[-rk,yE-th,D+ov],[-rk,yT-th,D],[W+rk,yT-th,D],SO);
  for(const [u0,u1] of [[-rk,0],[W,W+rk]]){lq("wood",[u0,yE-th,-ov],[u1,yE-th,-ov],[u1,yR-th,D/2],[u0,yR-th,D/2],SO);lq("wood",[u1,yE-th,D+ov],[u0,yE-th,D+ov],[u0,yR-th,D/2],[u1,yR-th,D/2],SO);}
  // tapacanes y tapas laterales
  lq("wood",[-rk,yE-th-0.04,-ov-0.005],[W+rk,yE-th-0.04,-ov-0.005],[W+rk,yE+0.03,-ov-0.005],[-rk,yE+0.03,-ov-0.005],FC);lq("wood",[W+rk,yE-th-0.04,D+ov+0.005],[-rk,yE-th-0.04,D+ov+0.005],[-rk,yE+0.03,D+ov+0.005],[W+rk,yE+0.03,D+ov+0.005],FC);
  for(const u of [-rk-0.005,W+rk+0.005]){lq("wood",[u,yE-th-0.04,-ov],[u,yR-th-0.04,D/2],[u,yR+0.03,D/2],[u,yE+0.03,-ov],FC);lq("wood",[u,yE-th-0.04,D+ov],[u,yR-th-0.04,D/2],[u,yR+0.03,D/2],[u,yE+0.03,D+ov],FC);}
  // frontones
  AGR=1;for(const u of [0,W])lq(E.mat,[u,yT,0],[u,yT,D],[u,yR,D/2],[u,yR,D/2],E.col);AGR=0;
  alb(k,-rk,yR-0.04,D/2-0.16,W+rk,yR+0.07,D/2+0.16,cmul(col,0.9));
  // canaletas y bajadas
  const G=C3(0x8a8e92);for(const v of [-ov-0.14,D+ov+0.02])alb("met",-rk,yE-0.15,v,W+rk,yE-0.03,v+0.12,G);
  for(const [u,v] of [[0.08,-0.12],[W-0.16,-0.12],[0.08,D+0.04],[W-0.16,D+0.04]]){alb("met",u,0.1,v,u+0.08,yE-0.12,v+0.08,G);alb("met",u,yE-0.16,Math.min(v,v<0?-ov-0.08:v),u+0.08,yE-0.08,Math.max(v+0.08,v<0?v+0.08:D+ov+0.08),G);}
  // colisión escalonada del techo
  for(let i=0;i<4;i++){const va=-ov+i*(D/2+ov)/4,yt=yT+(va+(D/2+ov)/8)*p;acol(-rk,yT-0.25,Math.max(va,-ov),W+rk,Math.max(yt,yT),D-va);}}
function roofFlat(b,R){const W=b.W,D=b.D,yT=b.top,ph=b.wtop-yT,pt=0.15,E=b.ext,CC=C3(0xc4c0b8);
  hq("memb",0,0,W,D,yT,true,C3(0x8a8a86));acol(0,yT-0.25,0,W,yT,D);
  if(ph>0.05){wallF(E.mat,"+v",pt,pt,W-pt,yT,b.wtop,[],E.col);wallF(E.mat,"-v",D-pt,pt,W-pt,yT,b.wtop,[],E.col);wallF(E.mat,"+u",pt,pt,D-pt,yT,b.wtop,[],E.col);wallF(E.mat,"-u",W-pt,pt,D-pt,yT,b.wtop,[],E.col);
    alb("conc",-0.04,b.wtop,-0.04,W+0.04,b.wtop+0.06,pt+0.03,CC);alb("conc",-0.04,b.wtop,D-pt-0.03,W+0.04,b.wtop+0.06,D+0.04,CC);alb("conc",-0.04,b.wtop,pt,pt+0.03,b.wtop+0.06,D-pt,CC);alb("conc",W-pt-0.03,b.wtop,pt,W+0.04,b.wtop+0.06,D-pt,CC);
    acol(0,yT,0,W,b.wtop,pt);acol(0,yT,D-pt,W,b.wtop,D);acol(0,yT,0,pt,b.wtop,D);acol(W-pt,yT,0,W,b.wtop,D);}
  if(b.tanks)for(const [u,v] of b.tanks){alb("conc",u-0.7,yT,v-0.7,u+0.7,yT+0.25,v+0.7,C3(0x9a968e));acylL("met",u,yT+0.25,v,0.55,1.1,14,C3(pk2(R,[0x2a4a7a,0x1a1a1c,0xd8d8d0])),true);acol(u-0.6,yT,v-0.6,u+0.6,yT+1.35,v+0.6);}
  if(b.pent){const [u0,v0,u1,v1]=b.pent,h=2.7;AGR=0;alb(E.mat,u0,yT,v0,u1,yT+h,v1,cmul(E.col,0.95),8);alb("conc",u0-0.08,yT+h,v0-0.08,u1+0.08,yT+h+0.1,v1+0.08,CC);
    lq("wood",[u0+0.3,yT+0.02,v0-0.005],[u0+1.2,yT+0.02,v0-0.005],[u0+1.2,yT+2.1,v0-0.005],[u0+0.3,yT+2.1,v0-0.005],C3(0x4a4c50));acol(u0,yT,v0,u1,yT+h,v1);}}
/* ---- colisiones exteriores (fijas): muros con los vanos de puertas libres ---- */
function extCols(b){const tk=b.tk;acol(0,0,0,b.W,0.15,b.D);
  for(const s of "fblr"){const L=sideL(b,s),D=opsOf(b,s).filter(o=>o.t[0]==="d"||o.t==="o"||o.t==="g").sort((p,q)=>p.a0-q.a0);let cur=0;
    const box=(a0,a1,y0,y1)=>{if(a1-a0<0.01||y1-y0<0.01)return;const p=asp(b,s,a0,y0,0),q=asp(b,s,a1,y1,tk);acol(Math.min(p[0],q[0]),y0,Math.min(p[2],q[2]),Math.max(p[0],q[0]),y1,Math.max(p[2],q[2]));};
    for(const o of D){box(cur,o.a0,0,b.wtop);if(o.Y0>0.2)box(o.a0,o.a1,0,o.Y0);if(o.t==="o"&&o.rail)box(o.a0,o.a1,o.Y0,o.Y0+1.05);box(o.a0,o.a1,o.Y1,b.wtop);cur=o.a1;}box(cur,L,0,b.wtop);}}


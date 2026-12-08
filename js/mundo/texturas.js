/* Cyber-Vet · js/mundo/texturas.js — texturas procedurales de calle, asfalto y ventanas.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Texturas ================= */
function mkCanvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c;}
function nearest(t){t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;return t;}
function repeat(t){t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
const glowTex=(function(){const c=mkCanvas(64,64),x=c.getContext("2d");const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(.35,"rgba(255,255,255,.45)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
function glow(col,sx,sy,op){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:op==null?0.8:op,fog:false}));s.scale.set(sx,sy||sx,1);return s;}
/* ================= TEXTURAS PROCEDURALES (lineales, con mipmaps) ================= */
const ANISO=Math.min(8,renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():1);
function smoothT(t){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=ANISO;return t;}
function blobs(x,w,h,n,r0,r1,cols){for(let i=0;i<n;i++){const r=r0+rng()*(r1-r0),cx=rng()*w,cy=rng()*h,g=x.createRadialGradient(cx,cy,0,cx,cy,r),c=cols[(rng()*cols.length)|0];
  g.addColorStop(0,c);g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;for(const ox of [-w,0,w])for(const oy of [-h,0,h])if(Math.abs(cx+ox-w/2)<w/2+r&&Math.abs(cy+oy-h/2)<h/2+r){x.save();x.translate(ox,oy);x.fillRect(cx-r,cy-r,2*r,2*r);x.restore();}}}
function speck(x,w,h,n,cols,s){for(let i=0;i<n;i++){x.fillStyle=cols[(rng()*cols.length)|0];const z=1+(rng()*(s||2)|0);x.fillRect(rng()*w|0,rng()*h|0,z,z);}}
function crack(x,w,h,n,col,lw){x.strokeStyle=col;x.lineWidth=lw||1;for(let k=0;k<n;k++){let px=rng()*w,py=rng()*h;x.beginPath();x.moveTo(px,py);const a0=rng()*6.28;
  for(let i=0;i<14;i++){const a=a0+(rng()-0.5)*1.6;px+=Math.cos(a)*6;py+=Math.sin(a)*6;x.lineTo(px,py);}x.stroke();}}
// hormigón / revoque genérico (se tiñe con el color de cada pieza)
const TX_CONC=(function(){const S=256,c=mkCanvas(S,S),x=c.getContext("2d");x.fillStyle="#d4d4d4";x.fillRect(0,0,S,S);
  blobs(x,S,S,90,10,60,["rgba(255,255,255,.10)","rgba(0,0,0,.10)","rgba(40,30,20,.08)"]);speck(x,S,S,2600,["rgba(0,0,0,.18)","rgba(255,255,255,.18)","rgba(60,50,40,.15)"],2);
  for(let i=0;i<14;i++){const sx=rng()*S,sw=4+rng()*14,g=x.createLinearGradient(0,0,0,S*(0.3+rng()*0.6));g.addColorStop(0,"rgba(20,18,16,.22)");g.addColorStop(1,"rgba(20,18,16,0)");x.fillStyle=g;x.fillRect(sx,0,sw,S);}
  x.fillStyle="rgba(0,0,0,.12)";x.fillRect(0,S/2,S,2);x.fillRect(0,0,S,2);crack(x,S,S,4,"rgba(0,0,0,.35)",1);return smoothT(new THREE.CanvasTexture(c));})();
// baldosas de vereda
const TX_PAVE=(function(){const S=256,c=mkCanvas(S,S),x=c.getContext("2d"),n=4,t=S/n;x.fillStyle="#3a3a3a";x.fillRect(0,0,S,S);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=196+(rng()*40|0);x.fillStyle="rgb("+v+","+v+","+(v-4)+")";x.fillRect(i*t+2,j*t+2,t-4,t-4);
    x.fillStyle="rgba(255,255,255,.08)";x.fillRect(i*t+2,j*t+2,t-4,3);x.fillStyle="rgba(0,0,0,.10)";x.fillRect(i*t+2,j*t+t-5,t-4,3);}
  speck(x,S,S,2000,["rgba(0,0,0,.2)","rgba(255,255,255,.15)"],2);blobs(x,S,S,30,8,40,["rgba(0,0,0,.14)","rgba(30,40,20,.10)"]);crack(x,S,S,3,"rgba(0,0,0,.45)",1.2);
  return smoothT(new THREE.CanvasTexture(c));})();
// tejas
const TX_TILE=(function(){const S=256,c=mkCanvas(S,S),x=c.getContext("2d"),rh=S/8,cw=S/8;x.fillStyle="#808080";x.fillRect(0,0,S,S);
  for(let r=0;r<8;r++)for(let k=0;k<9;k++){const px=k*cw-(r%2?cw/2:0),py=r*rh,v=170+(rng()*60|0),g=x.createLinearGradient(0,py,0,py+rh);
    g.addColorStop(0,"rgb("+(v-40)+","+(v-40)+","+(v-40)+")");g.addColorStop(0.7,"rgb("+v+","+v+","+v+")");g.addColorStop(1,"rgb("+(v-70)+","+(v-70)+","+(v-70)+")");x.fillStyle=g;x.fillRect(px+1,py,cw-2,rh-1);}
  blobs(x,S,S,26,10,40,["rgba(20,40,10,.18)","rgba(0,0,0,.15)"]);speck(x,S,S,900,["rgba(0,0,0,.2)"],2);return smoothT(new THREE.CanvasTexture(c));})();
// pasto / tierra / follaje
const TX_GRND=(function(){const S=256,c=mkCanvas(S,S),x=c.getContext("2d");x.fillStyle="#b8b8b8";x.fillRect(0,0,S,S);
  blobs(x,S,S,160,4,24,["rgba(255,255,255,.18)","rgba(0,0,0,.22)","rgba(0,0,0,.12)"]);
  for(let i=0;i<3500;i++){const px=rng()*S,py=rng()*S,l=2+rng()*5;x.strokeStyle=rng()<0.5?"rgba(255,255,255,.22)":"rgba(0,0,0,.22)";x.lineWidth=1;x.beginPath();x.moveTo(px,py);x.lineTo(px+(rng()-0.5)*2,py-l);x.stroke();}
  return smoothT(new THREE.CanvasTexture(c));})();
// asfalto (no teñido)
const TX_ASPH=(function(){const S=512,c=mkCanvas(S,S),x=c.getContext("2d");x.fillStyle="#24272d";x.fillRect(0,0,S,S);
  blobs(x,S,S,70,20,90,["rgba(0,0,0,.25)","rgba(255,255,255,.04)","rgba(10,10,14,.3)"]);
  speck(x,S,S,22000,["rgba(255,255,255,.10)","rgba(0,0,0,.35)","rgba(120,120,130,.12)"],2);
  for(let i=0;i<6;i++){x.fillStyle="rgba(8,8,10,.45)";const w=30+rng()*90,h=20+rng()*60;x.fillRect(rng()*S,rng()*S,w,h);}
  blobs(x,S,S,8,10,30,["rgba(40,20,60,.25)","rgba(0,0,0,.4)"]);crack(x,S,S,10,"rgba(0,0,0,.6)",1.4);
  return smoothT(new THREE.CanvasTexture(c));})();

const asphalt=TX_ASPH;
const WINC=["#22e8ff","#ff2bd6","#ffd23f","#ffb347","#ffd23f","#22e8ff","#ff5fa8"];
function winPair(){const w=64,h=128,a=mkCanvas(w,h),b=mkCanvas(w,h),x=a.getContext("2d"),y=b.getContext("2d");
  x.fillStyle="#223344";x.fillRect(0,0,w,h);for(let j=0;j<h;j+=16){x.fillStyle="#16222e";x.fillRect(0,j,w,2);}x.fillStyle="#16222e";for(let i=0;i<w;i+=16)x.fillRect(i,0,2,h);
  y.fillStyle="#000";y.fillRect(0,0,w,h);
  for(let r=0;r<8;r++)for(let c=0;c<4;c++){const px=c*16+4,py=r*16+4;const lit=rng()<0.3;
    if(lit){const col=WINC[(rng()*WINC.length)|0];x.fillStyle=col;x.fillRect(px,py,8,8);y.fillStyle=col;y.fillRect(px,py,8,8);}else{x.fillStyle="#120c2a";x.fillRect(px,py,8,8);}}
  return {map:nearest(repeat(new THREE.CanvasTexture(a))),em:nearest(repeat(new THREE.CanvasTexture(b)))};}
const bTex=[winPair(),winPair(),winPair(),winPair()];
function neonSign(lines,col,w,h){const cw=256,ch=Math.max(32,Math.round(256*h/w)),c=mkCanvas(cw,ch),x=c.getContext("2d");
  x.fillStyle="#0a0618";x.fillRect(0,0,cw,ch);x.strokeStyle=col;x.lineWidth=4;x.strokeRect(4,4,cw-8,ch-8);
  x.fillStyle=col;x.textAlign="center";x.textBaseline="middle";const n=lines.length;
  for(let i=0;i<n;i++){const fs=Math.floor(ch/(n+0.9)*(n>1?(i?0.85:1):0.8));x.font="bold "+fs+"px monospace";x.fillText(lines[i],cw/2,ch*(i+1)/(n+1)+2);}
  const t=nearest(new THREE.CanvasTexture(c));const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,fog:false}));return m;}
const matCache={};function lam(c){return matCache[c]||(matCache[c]=new THREE.MeshLambertMaterial({color:c}));}


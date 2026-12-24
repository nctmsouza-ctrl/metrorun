/* Metrorunners · js/mundo/texturas.js — texturas procedurales de calle, asfalto y ventanas.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= Texturas ================= */
function mkCanvas(w,h){const c=document.createElement("canvas");c.width=w;c.height=h;return c;}
function nearest(t){t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;return t;}
function repeat(t){t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
const glowTex=(function(){
  const c=mkCanvas(64,64),x=c.getContext("2d");
  const g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,"rgba(255,255,255,1)");
  g.addColorStop(.35,"rgba(255,255,255,.45)");
  g.addColorStop(1,"rgba(255,255,255,0)");
  x.fillStyle=g;
  x.fillRect(0,0,64,64);
  return new THREE.CanvasTexture(c);
})();
// nube de humo o polvo: bordes deshilachados y densidad dispareja (blanca; el color lo pone quien la usa)
const TX_HUMO=(function(){const S=128,c=mkCanvas(S,S);if(SIN_DIBUJO)return new THREE.CanvasTexture(c);const x=c.getContext("2d"),id=x.createImageData(S,S),d=id.data;
  for(let y=0;y<S;y++)for(let i=0;i<S;i++){const u=i/S,v=y/S,n=_pbrNoise(u,v,4,7)*0.5+_pbrNoise(u,v,9,21)*0.3+_pbrNoise(u,v,19,5)*0.2,r=Math.hypot(u-0.5,v-0.5)*2;
    const b=clamp((1-r-(n-0.5)*0.9)*1.7,0,1),q=(y*S+i)*4;d[q]=d[q+1]=d[q+2]=255;d[q+3]=255*b*b*(3-2*b)*(0.45+0.55*n)*clamp((1-r)*5,0,1);}
  x.putImageData(id,0,0);return new THREE.CanvasTexture(c);})();
// fogonazo visto de frente: centro blanco y puntas desparejas
const TX_FOGON=(function(){const S=128,c=mkCanvas(S,S);if(SIN_DIBUJO)return new THREE.CanvasTexture(c);const x=c.getContext("2d"),g=x.createRadialGradient(64,64,0,64,64,30);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(0.4,"rgba(255,235,200,.7)");g.addColorStop(1,"rgba(255,190,110,0)");
  x.fillStyle=g;x.fillRect(0,0,S,S);[[0,60,7],[0.9,40,6],[1.75,56,7],[2.6,36,5],[3.4,62,7],[4.15,38,6],[4.95,52,7],[5.7,42,5]].forEach(([a,l,w])=>{x.save();x.translate(64,64);x.rotate(a);const q=x.createLinearGradient(0,0,l,0);q.addColorStop(0,"rgba(255,240,205,.95)");q.addColorStop(1,"rgba(255,150,60,0)");x.fillStyle=q;x.beginPath();x.moveTo(0,-w);x.quadraticCurveTo(l*0.5,-w*0.5,l,0);x.quadraticCurveTo(l*0.5,w*0.5,0,w);x.fill();x.restore();});
  return new THREE.CanvasTexture(c);})();
// haz de neblina suave para faroles: brillante arriba (v=1 -> y=0), bordes laterales suaves y disolución hacia el suelo
const TX_CONE=(function(){
  const w=64,h=128,c=mkCanvas(w,h),x=c.getContext("2d"),id=x.createImageData(w,h),d=id.data;
  for(let y=0;y<h;y++){
    const v=y/(h-1); // 0 = arriba (lámpara), 1 = abajo (suelo)
    const vert=Math.pow(1-v,1.45)*Math.min(1,v*9+0.18)*(1-Math.pow(v,4));
    for(let i=0;i<w;i++){
      const u=i/(w-1),hFade=Math.pow(Math.sin(Math.PI*u),2.15);
      const a=Math.max(0,Math.min(255,(vert*hFade*255)|0));
      const p=(y*w+i)*4;d[p]=255;d[p+1]=255;d[p+2]=255;d[p+3]=a;
    }
  }
  x.putImageData(id,0,0);
  const t=new THREE.CanvasTexture(c);
  t.minFilter=THREE.LinearFilter;t.magFilter=THREE.LinearFilter;
  return t;
})();
// máscara orgánica para charcos reflectantes localizados en calzadas y veredas
const TX_PUDDLE=(function(){
  const s=128,c=mkCanvas(s,s),x=c.getContext("2d"),id=x.createImageData(s,s),d=id.data;
  for(let y=0;y<s;y++)for(let i=0;i<s;i++){
    const dx=(i/s-0.5)*2,dy=(y/s-0.5)*2,ang=Math.atan2(dy,dx);
    const lobe=0.76+0.14*Math.sin(ang*2+0.6)+0.09*Math.cos(ang*3-0.9)+0.05*Math.sin(ang*5+1.4);
    const r=Math.hypot(dx,dy)/lobe;
    const edge=r>=1?0:r<0.68?1:0.5*(1+Math.cos(Math.PI*(r-0.68)/0.32));
    const v=(edge*255)|0,p=(y*s+i)*4;
    d[p]=v;d[p+1]=v;d[p+2]=v;d[p+3]=255;
  }
  x.putImageData(id,0,0);
  const t=new THREE.CanvasTexture(c);
  t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;
  return t;
})();
function glow(col,sx,sy,op){
  const s=new THREE.Sprite(new THREE.SpriteMaterial({
    map:glowTex,color:col,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,
    opacity:op==null?0.8:op,fog:false
  }));
  s.scale.set(sx,sy||sx,1);
  return s;
}
/* ================= TEXTURAS PROCEDURALES (lineales, con mipmaps) ================= */
const ANISO=Math.min(8,renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():1);
function smoothT(t){
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.magFilter=THREE.LinearFilter;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.generateMipmaps=true;
  t.anisotropy=ANISO;
  return t;
}
function blobs(x,w,h,n,r0,r1,cols){for(let i=0;i<n;i++){const r=r0+rng()*(r1-r0),cx=rng()*w,
cy=rng()*h,g=x.createRadialGradient(cx,cy,0,cx,cy,r),c=cols[(rng()*cols.length)|0];
  g.addColorStop(0,c);
  g.addColorStop(1,"rgba(0,0,0,0)");
  x.fillStyle=g;
  for(const ox of [-w,0,w])for(const oy of [-h,0,h])if(Math.abs(cx+ox-w/2)<w/2+r&&Math.abs(cy+oy-h/2)<h/2+r){
    x.save();
    x.translate(ox,oy);
    x.fillRect(cx-r,cy-r,2*r,2*r);
    x.restore();
  }
  }}
function speck(x,w,h,n,cols,s){
  for(let i=0;i<n;i++){
    x.fillStyle=cols[(rng()*cols.length)|0];
    const z=1+(rng()*(s||2)|0);
    x.fillRect(rng()*w|0,rng()*h|0,z,z);
  }
}
function crack(x,w,h,n,col,lw){x.strokeStyle=col;
x.lineWidth=lw||1;
for(let k=0;k<n;k++){let px=rng()*w,py=rng()*h;
x.beginPath();
x.moveTo(px,py);
const a0=rng()*6.28;
  for(let i=0;i<14;i++){const a=a0+(rng()-0.5)*1.6;px+=Math.cos(a)*6;py+=Math.sin(a)*6;x.lineTo(px,py);}x.stroke();}}
// hormigón / revoque genérico (se tiñe con el color de cada pieza)
const TX_CONC=(function(){const S=256,c=mkCanvas(S,S),x=c.getContext("2d");x.fillStyle="#d4d4d4";x.fillRect(0,0,S,S);
  blobs(x,S,S,90,10,60,["rgba(255,255,255,.10)","rgba(0,0,0,.10)","rgba(40,30,20,.08)"]);
  speck(x,S,S,2600,["rgba(0,0,0,.18)","rgba(255,255,255,.18)","rgba(60,50,40,.15)"],2);
  for(let i=0;i<14;i++){
    const sx=rng()*S,sw=4+rng()*14,g=x.createLinearGradient(0,0,0,S*(0.3+rng()*0.6));
    g.addColorStop(0,"rgba(20,18,16,.22)");
    g.addColorStop(1,"rgba(20,18,16,0)");
    x.fillStyle=g;
    x.fillRect(sx,0,sw,S);
  }
  x.fillStyle="rgba(0,0,0,.12)";
  x.fillRect(0,S/2,S,2);
  x.fillRect(0,0,S,2);
  crack(x,S,S,4,"rgba(0,0,0,.35)",1);
  return smoothT(new THREE.CanvasTexture(c));
  })();
// baldosas de vereda
const TX_PAVE=(function(){const S=256,c=mkCanvas(S,S),x=c.getContext("2d"),n=4,t=S/n;x.fillStyle="#3a3a3a";x.fillRect(0,0,S,S);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=196+(rng()*40|0);
  x.fillStyle="rgb("+v+","+v+","+(v-4)+")";
  x.fillRect(i*t+2,j*t+2,t-4,t-4);
    x.fillStyle="rgba(255,255,255,.08)";x.fillRect(i*t+2,j*t+2,t-4,3);x.fillStyle="rgba(0,0,0,.10)";x.fillRect(i*t+2,j*t+t-5,t-4,3);}
  speck(x,S,S,2000,["rgba(0,0,0,.2)","rgba(255,255,255,.15)"],2);
  blobs(x,S,S,30,8,40,["rgba(0,0,0,.14)","rgba(30,40,20,.10)"]);
  crack(x,S,S,3,"rgba(0,0,0,.45)",1.2);
  return smoothT(new THREE.CanvasTexture(c));})();
// tejas
const TX_TILE=(function(){const S=256,c=mkCanvas(S,S),x=c.getContext("2d"),rh=S/8,cw=S/8;x.fillStyle="#808080";x.fillRect(0,0,S,S);
  for(let r=0;r<8;r++)for(let k=0;k<9;k++){const px=k*cw-(r%2?cw/2:0),py=r*rh,v=170+(rng()*60|0),
  g=x.createLinearGradient(0,py,0,py+rh);
    g.addColorStop(0,"rgb("+(v-40)+","+(v-40)+","+(v-40)+")");
    g.addColorStop(0.7,"rgb("+v+","+v+","+v+")");
    g.addColorStop(1,"rgb("+(v-70)+","+(v-70)+","+(v-70)+")");
    x.fillStyle=g;
    x.fillRect(px+1,py,cw-2,rh-1);
    }
  blobs(x,S,S,26,10,40,["rgba(20,40,10,.18)","rgba(0,0,0,.15)"]);
  speck(x,S,S,900,["rgba(0,0,0,.2)"],2);
  return smoothT(new THREE.CanvasTexture(c));
  })();
// pasto / tierra / follaje
const TX_GRND=(function(){const S=256,c=mkCanvas(S,S),x=c.getContext("2d");x.fillStyle="#b8b8b8";x.fillRect(0,0,S,S);
  blobs(x,S,S,160,4,24,["rgba(255,255,255,.18)","rgba(0,0,0,.22)","rgba(0,0,0,.12)"]);
  for(let i=0;i<3500;i++){
    const px=rng()*S,py=rng()*S,l=2+rng()*5;
    x.strokeStyle=rng()<0.5?"rgba(255,255,255,.22)":"rgba(0,0,0,.22)";
    x.lineWidth=1;
    x.beginPath();
    x.moveTo(px,py);
    x.lineTo(px+(rng()-0.5)*2,py-l);
    x.stroke();
  }
  return smoothT(new THREE.CanvasTexture(c));})();
// asfalto (no teñido)
const TX_ASPH=(function(){const S=512,c=mkCanvas(S,S),x=c.getContext("2d");x.fillStyle="#24272d";x.fillRect(0,0,S,S);
  blobs(x,S,S,70,20,90,["rgba(0,0,0,.25)","rgba(255,255,255,.04)","rgba(10,10,14,.3)"]);
  speck(x,S,S,22000,["rgba(255,255,255,.10)","rgba(0,0,0,.35)","rgba(120,120,130,.12)"],2);
  for(let i=0;i<6;i++){x.fillStyle="rgba(8,8,10,.45)";const w=30+rng()*90,h=20+rng()*60;x.fillRect(rng()*S,rng()*S,w,h);}
  blobs(x,S,S,8,10,30,["rgba(40,20,60,.25)","rgba(0,0,0,.4)"]);crack(x,S,S,10,"rgba(0,0,0,.6)",1.4);
  return smoothT(new THREE.CanvasTexture(c));})();

const asphalt=TX_ASPH;
// Síntesis PBR (normalMap por Sobel 3×3 + roughnessMap con charcos opcionales) desde cualquier canvas o imagen
function _pbrHash(x,y,s){
  let n=(x*374761393+y*668265263+s*1442695041)|0;
  n=(n^(n>>>13))*1274126177;return((n^(n>>>16))>>>0)/4294967296;
}
function _pbrNoise(u,v,freq,seed){
  const fx=u*freq,fy=v*freq,x0=Math.floor(fx),y0=Math.floor(fy),tx=fx-x0,ty=fy-y0;
  const sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),x1=(x0+1)%freq,y1=(y0+1)%freq,xm=x0%freq,ym=y0%freq;
  const a=_pbrHash(xm,ym,seed),b=_pbrHash(x1,ym,seed),c=_pbrHash(xm,y1,seed),d=_pbrHash(x1,y1,seed);
  return a+(b-a)*sx+(c-a+(a-b-c+d)*sx)*sy;
}
function derivePBR(src,opts,dst){
  if(SIN_DIBUJO)return null;
  opts=opts||{};
  const S=opts.size||256,str=opts.strength!=null?opts.strength:3.2;
  const roMin=opts.roMin!=null?opts.roMin:0.35,roMax=opts.roMax!=null?opts.roMax:0.92;
  const invR=!!opts.invertRough,puddles=opts.puddles||0,seed=opts.seed||17;
  const sc=mkCanvas(S,S),sx=sc.getContext("2d",{willReadFrequently:true});
  let px=null;
  try{
    sx.drawImage(src,0,0,S,S);
    px=sx.getImageData(0,0,S,S).data;
  }catch(e){return dst||null;}
  const h=new Float32Array(S*S);
  for(let i=0;i<S*S;i++)h[i]=(px[i*4]*0.299+px[i*4+1]*0.587+px[i*4+2]*0.114)/255;
  const nd=new Uint8Array(S*S*4),rd=new Uint8Array(S*S*4);
  for(let y=0;y<S;y++){
    const ym=(y+S-1)%S,yp=(y+1)%S,v=y/S;
    for(let x=0;x<S;x++){
      const xm=(x+S-1)%S,xp=(x+1)%S,i=y*S+x,u=x/S;
      // Sobel 3×3 para relieve limpio sin ruido punteado
      const tl=h[ym*S+xm],t=h[ym*S+x],tr=h[ym*S+xp];
      const l=h[y*S+xm],c0=h[i],r=h[y*S+xp];
      const bl=h[yp*S+xm],b=h[yp*S+x],br=h[yp*S+xp];
      let pMask=0;
      if(puddles>0){
        const n1=_pbrNoise(u,v,3,seed)*0.65+_pbrNoise(u,v,7,seed+31)*0.35;
        const pRaw=(n1-(1-puddles))*4.2;
        pMask=pRaw<=0?0:pRaw>=1?1:pRaw*pRaw*(3-2*pRaw);
      }
      const damp=1-pMask*0.88; // los charcos alisan el relieve del asfalto
      const gx=(tr+2*r+br-tl-2*l-bl)*str*damp;
      const gy=(bl+2*b+br-tl-2*t-tr)*str*damp;
      const invL=1/Math.hypot(gx,gy,1);
      nd[i*4]=((-gx*invL)*0.5+0.5)*255;
      nd[i*4+1]=((gy*invL)*0.5+0.5)*255;
      nd[i*4+2]=(invL*0.5+0.5)*255;
      nd[i*4+3]=255;
      const hv=invR?(1-c0):c0;
      let ro=roMin+(roMax-roMin)*hv;
      if(pMask>0)ro=ro*(1-pMask)+(0.07+0.06*(1-c0))*pMask;
      const rv=Math.max(0,Math.min(255,(ro*255)|0));
      rd[i*4]=rd[i*4+1]=rd[i*4+2]=rv;rd[i*4+3]=255;
    }
  }
  const mkOrUpd=(old,data)=>{
    if(old){old.image={data,width:S,height:S};old.needsUpdate=true;return old;}
    const t=new THREE.DataTexture(data,S,S,THREE.RGBAFormat);
    t.flipY=true;t.needsUpdate=true;return smoothT(t);
  };
  return {normalMap:mkOrUpd(dst?.normalMap,nd),roughnessMap:mkOrUpd(dst?.roughnessMap,rd)};
}
function mkPBRPair(baseTex,opts){
  const pair=derivePBR(baseTex.image,opts);
  const res={normalMap:pair?pair.normalMap:null,roughnessMap:pair?pair.roughnessMap:null,opts};
  return res;
}
// Texturas reales generadas en img/tex/ con fallback al procedural (solo HTTP/HTTPS; en file:// WebGL bloquea texImage2D)
const _isHttp=typeof location!=="undefined"&&location.protocol!=="file:";
function loadImgTex(url,target,onLoad){
  if(!_isHttp)return target;
  const im=new Image();
  im.onload=()=>{
    target.image=im;
    target.needsUpdate=true;
    if(onLoad)onLoad(target,im);
  };
  im.onerror=()=>{};
  im.src=url;
  return target;
}
// Pone una foto en una textura de datos (las de derivePBR). Cambiarle solo la imagen hace fallar la subida a la tarjeta y la foto nunca se ve
function texFoto(t,im,S){
  const x=mkCanvas(S,S).getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0,S,S);
  t.image={data:new Uint8Array(x.getImageData(0,0,S,S).data.buffer),width:S,height:S};t.needsUpdate=true;
}
const PBR_ASPH=mkPBRPair(TX_ASPH,{size:256,strength:2.6,roMin:0.52,roMax:0.86,invertRough:true,puddles:0.46,seed:41});
const PBR_CONC=mkPBRPair(TX_CONC,{size:256,strength:2.8,roMin:0.74,roMax:0.95,invertRough:true,seed:19});
const PBR_PAVE=mkPBRPair(TX_PAVE,{size:256,strength:3.2,roMin:0.34,roMax:0.88,invertRough:true,puddles:0.28,seed:73});
const PBR_GRND=mkPBRPair(TX_GRND,{size:256,strength:3,seed:61}).normalMap;
const PBR_TILE=mkPBRPair(TX_TILE,{size:512,strength:3.4,roMin:0.54,roMax:0.84,invertRough:true,seed:29});
const TX_BARK=smoothT(new THREE.CanvasTexture(TX_CONC.image));
const PBR_BARK=mkPBRPair(TX_BARK,{size:256,strength:3.8,roMin:0.84,roMax:0.98,invertRough:true,seed:53});
const PBR_METRO_OPTS={
  tile:{strength:2.6,roMin:0.24,roMax:0.84,invertRough:true},
  mosaic:{strength:3.2,roMin:0.15,roMax:0.82,invertRough:true},
  concrete:{strength:2.8,roMin:0.74,roMax:0.96,invertRough:true},
  wood:{strength:2.4,roMin:0.48,roMax:0.84,invertRough:true},
  fabric:{strength:2.2,roMin:0.84,roMax:0.98},
  metal:{strength:1.6,roMin:0.28,roMax:0.62}
};
// la rugosidad va después del derivado: si llegara antes, derivePBR la pisaría
loadImgTex("img/tex/asfalto.jpg",TX_ASPH,(_,im)=>{derivePBR(im,Object.assign({},PBR_ASPH.opts,{size:512}),PBR_ASPH);
  const r=new Image();r.onload=()=>texFoto(PBR_ASPH.roughnessMap,r,512);r.src="img/tex/asfalto-rough.webp";});
loadImgTex("img/tex/hormigon.jpg",TX_CONC,(_,im)=>derivePBR(im,Object.assign({},PBR_CONC.opts,{size:512}),PBR_CONC));
loadImgTex("img/tex/plaza-pavimento.jpg",TX_PAVE,(_,im)=>derivePBR(im,Object.assign({},PBR_PAVE.opts,{size:512}),PBR_PAVE));
loadImgTex("img/tex/edificios/teja-gris.jpg",TX_TILE,(_,im)=>derivePBR(im,PBR_TILE.opts,PBR_TILE));
loadImgTex("img/tex/corteza.jpg",TX_BARK,(_,im)=>derivePBR(im,Object.assign({},PBR_BARK.opts,{size:512}),PBR_BARK));
const TX_LEAF=(()=>{
  // fallback procedural con alfa transparente (racimo real de hojas, nunca un cuadrado verde)
  const S=256,c=mkCanvas(S,S),x=c.getContext("2d");
  x.clearRect(0,0,S,S);
  // ramitas internas oscuras
  x.strokeStyle="#26201a";x.lineWidth=4;x.lineCap="round";
  for(const [x0,y0,x1,y1] of [[128,205,128,118],[128,165,78,108],[128,160,180,104],[128,132,96,74],[128,128,164,76]]){
    x.beginPath();x.moveTo(x0,y0);x.lineTo(x1,y1);x.stroke();
  }
  // racimo orgánico de hojas con borde recortado y gradiente de profundidad
  const pal=["#1d382a","#244634","#2d553f","#37664b","#427556","#213f2e"];
  for(let i=0;i<145;i++){
    const a=rng()*6.283,rad=Math.pow(rng(),0.62)*94;
    const lx=128+Math.cos(a)*rad*1.04,ly=132+Math.sin(a)*rad*0.92;
    const rx=10+rng()*14,ry=5+rng()*7,rot=a+(rng()-0.5)*1.8;
    x.save();x.translate(lx,ly);x.rotate(rot);
    x.fillStyle=pal[Math.min(pal.length-1,(rad/94*4+rng()*2)|0)];
    x.beginPath();x.ellipse(0,0,rx,ry,0,0,6.283);x.fill();
    x.restore();
  }
  const t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;
  t.magFilter=THREE.LinearFilter;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.anisotropy=ANISO;
  return loadImgTex("img/tex/foliaje.png",t);
})();
// aro suave de salpicadura de lluvia sobre el suelo mojado
const TX_SPLASH=(()=>{
  const S=64,c=mkCanvas(S,S),x=c.getContext("2d");
  x.clearRect(0,0,S,S);
  x.strokeStyle="rgba(210,224,236,0.75)";x.lineWidth=2.5;
  x.beginPath();x.arc(32,32,20,0,6.283);x.stroke();
  x.strokeStyle="rgba(185,205,222,0.38)";x.lineWidth=1.5;
  x.beginPath();x.arc(32,32,12,0,6.283);x.stroke();
  x.fillStyle="rgba(225,235,244,0.85)";
  x.beginPath();x.arc(32,32,2.6,0,6.283);x.fill();
  return new THREE.CanvasTexture(c);
})();
const TX_PROPS=(()=>{
  const t=new THREE.CanvasTexture(mkCanvas(6,6));
  t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;
  t.magFilter=THREE.LinearFilter;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.generateMipmaps=true;
  t.anisotropy=ANISO;
  return loadImgTex("img/tex/props.webp",t);
})();
const TX_PROPS2=(()=>{
  const t=new THREE.CanvasTexture(mkCanvas(6,6));
  t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;
  t.magFilter=THREE.LinearFilter;
  t.minFilter=THREE.LinearMipmapLinearFilter;
  t.generateMipmaps=true;
  t.anisotropy=ANISO;
  return loadImgTex("img/tex/props2.webp",t);
})();
let TX_WIN_HD=null;
if(_isHttp){const im=new Image();im.onload=()=>{const t=smoothT(new THREE.Texture(im));t.needsUpdate=true;TX_WIN_HD=t;
  if(typeof MATB!=="undefined")for(const k in MATB)if(k.startsWith("w|")&&MATB[k]){
    MATB[k].map=t;
    MATB[k].emissiveMap=t;
    MATB[k].emissiveIntensity=0.42;
    MATB[k].needsUpdate=true;
  }
  };
 im.onerror=()=>{};im.src="img/tex/ventanas.jpg";}
// Gasta los mismos números de rng() que las ventanas que se generaban aquí: sin esto cambia el mapa entero.
for(let i=0;i<128;i++)if(rng()<0.16)rng();
const matCache={};function lam(c){return matCache[c]||(matCache[c]=new THREE.MeshLambertMaterial({color:c}));}


/* Metrorunners · js/mundo/ciudad.js — lotes de geometría fusionada y texturas procedurales de ventanas/iconos.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ---- lotes de geometría fusionada por material ---- */
// LOTE: mientras no está vacío, lo luminoso (e| y x|) va a un material propio de ese edificio, para poder apagarlo (TORRE_U.alto: hasta qué altura hay luz)
let LOTE="";const TORRE_U={alto:{value:9999}};
const BATCH={};
// búfer tipado que crece al doble: evita arreglos JS dinámicos y la copia extra de Float32BufferAttribute
class GA{constructor(T,c){this.a=new T(c||1024);this.n=0;}
  g(k){const b=new this.a.constructor(Math.max(this.a.length*2,this.n+k));b.set(this.a);this.a=b;return b;}
  p1(x){let a=this.a;const n=this.n;if(n+1>a.length)a=this.g(1);a[n]=x;this.n=n+1;}
  p2(x,y){let a=this.a;const n=this.n;if(n+2>a.length)a=this.g(2);a[n]=x;a[n+1]=y;this.n=n+2;}
  p3(x,y,z){let a=this.a;const n=this.n;if(n+3>a.length)a=this.g(3);a[n]=x;a[n+1]=y;a[n+2]=z;this.n=n+3;}
  f32(){return this.a.slice(0,this.n);}
  idx(nv){const v=this.a.subarray(0,this.n);return new THREE.BufferAttribute(nv>65000?new Uint32Array(v):new Uint16Array(v),1);}}
const WIND_U={uTime:{value:0},uStrength:{value:1.0}};
let LEAF_DEPTH_MAT=null;
function mkMat(key){const [t,a,b]=key.split("|");
  if(t==="R")return new THREE.MeshStandardMaterial({
    vertexColors:true,map:TX_CONC,normalMap:PBR_CONC.normalMap,normalScale:new THREE.Vector2(0.85,0.85),
    roughnessMap:PBR_CONC.roughnessMap,roughness:1,metalness:0.04,envMapIntensity:0.85
  });
  if(t==="P")return new THREE.MeshStandardMaterial({
    vertexColors:true,map:TX_PAVE,normalMap:PBR_PAVE.normalMap,normalScale:new THREE.Vector2(0.95,0.95),
    roughnessMap:PBR_PAVE.roughnessMap,roughness:1,metalness:0.06,envMapIntensity:1.2
  });
  if(t==="Q")return new THREE.MeshStandardMaterial({
    vertexColors:true,map:TX_TILE,normalMap:PBR_TILE.normalMap,normalScale:new THREE.Vector2(0.9,0.9),
    roughnessMap:PBR_TILE.roughnessMap,roughness:1,metalness:0.04,envMapIntensity:0.8
  });
  if(t==="G")return new THREE.MeshLambertMaterial({vertexColors:true,map:TX_GRND});
  if(t==="B")return new THREE.MeshStandardMaterial({
    color:a==="1"?0x5c524a:0xc2b6a8,map:TX_BARK,normalMap:PBR_BARK.normalMap,normalScale:new THREE.Vector2(1.15,1.15),
    roughnessMap:PBR_BARK.roughnessMap,roughness:1,metalness:0,envMapIntensity:0.42
  });
  if(t==="F"){
    const m=new THREE.MeshStandardMaterial({
      map:TX_LEAF,vertexColors:true,alphaTest:0.38,side:THREE.DoubleSide,
      roughness:0.88,metalness:0,envMapIntensity:0.38
    });
    m.onBeforeCompile=sh=>{
      sh.uniforms.uWindTime=WIND_U.uTime;
      sh.uniforms.uWindStr=WIND_U.uStrength;
      sh.vertexShader="uniform float uWindTime;uniform float uWindStr;\n"+sh.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n"+
        "float wH=clamp((position.y-1.1)*0.15,0.0,1.35);\n"+
        "float wP=position.x*0.21+position.z*0.17;\n"+
        "float wG=0.72+0.28*sin(uWindTime*0.42+wP*0.35);\n"+
        "transformed.x+=(sin(uWindTime*1.65+wP)*0.11+sin(uWindTime*3.35+wP*2.2)*0.032)*wH*wG*uWindStr;\n"+
        "transformed.z+=(cos(uWindTime*1.35+wP*1.2)*0.085)*wH*wG*uWindStr;\n"+
        "transformed.y+=sin(uWindTime*2.55+wP*1.7)*0.022*wH*uWindStr;"
      );
    };
    return m;
  }
  if(t==="D")return new THREE.MeshLambertMaterial({ // calcomanías de mugre (escombros.js)
    vertexColors:true,alphaMap:TX_GRIME,transparent:true,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3
  });
  if(a==="torre"){
    const m=mkMat(t);
    m.onBeforeCompile=sh=>{
      sh.uniforms.uAlto=TORRE_U.alto;
      sh.vertexShader="varying float vAlto;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvAlto=position.y;");
      sh.fragmentShader="varying float vAlto;uniform float uAlto;\n"+sh.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\nif(vAlto>uAlto)diffuseColor.rgb*=0.05;");
    };
    return m;
  }
  if(t==="E")return new THREE.MeshBasicMaterial({vertexColors:true});
  if(t==="X")
    return new THREE.MeshBasicMaterial({
    map:glowTex,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
    fog:false
  });
  if(t==="C")
    return new THREE.MeshBasicMaterial({
    map:TX_CONE,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
    side:THREE.DoubleSide,fog:true
  });
  if(t==="U")
    return new THREE.MeshStandardMaterial({
    vertexColors:true,alphaMap:TX_PUDDLE,normalMap:PBR_ASPH.normalMap,normalScale:new THREE.Vector2(0.14,0.14),
    roughness:0.05,metalness:0.42,envMapIntensity:2.35,transparent:true,opacity:0.9,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2
  });
  if(t==="w"){
    const T=winTex(a);
    return new THREE.MeshStandardMaterial({
      map:TX_WIN_HD||T.map,emissive:0xffffff,emissiveMap:TX_WIN_HD||T.em,emissiveIntensity:TX_WIN_HD?0.42:0.85,
      roughness:0.32,metalness:0.18,envMapIntensity:1.1
    });
  }
  if(t==="r")return new THREE.MeshLambertMaterial({color:parseInt(a)});
  if(t==="e")return new THREE.MeshBasicMaterial({color:parseInt(a)});
  if(t==="s")return new THREE.MeshBasicMaterial({map:iconTex(a,b),fog:true});
  if(t==="t"){const st=key.split("|")[3]||"lit",tex=txtTex(a,b,st);
    if(st==="lit")return new THREE.MeshLambertMaterial({map:tex,emissive:0x3c362c,emissiveMap:tex,emissiveIntensity:0.26});
    return new THREE.MeshLambertMaterial({map:tex});}
  if(t==="PROP")return new THREE.MeshLambertMaterial({map:TX_PROPS,alphaTest:0.4,side:THREE.DoubleSide});
  if(t==="PROPEM")
    return new THREE.MeshLambertMaterial({
    map:TX_PROPS,emissive:0xffffff,emissiveMap:TX_PROPS,emissiveIntensity:0.85,alphaTest:0.4,
    side:THREE.DoubleSide
  });
  if(t==="PROP2")return new THREE.MeshLambertMaterial({map:TX_PROPS2,alphaTest:0.4,side:THREE.DoubleSide});
  if(t==="PROP2EM")
    return new THREE.MeshLambertMaterial({
    map:TX_PROPS2,emissive:0xffffff,emissiveMap:TX_PROPS2,emissiveIntensity:0.85,alphaTest:0.4,
    side:THREE.DoubleSide
  });
  if(t==="x")
    return new THREE.MeshBasicMaterial({
    map:glowTex,color:parseInt(a),opacity:parseFloat(b||"0.5"),transparent:true,blending:THREE.AdditiveBlending,
    depthWrite:false,fog:false
  });
  }
function bat(key){
  return BATCH[key]||(BATCH[key]={
    key,pos:new GA(Float32Array),nor:new GA(Float32Array),uv:new GA(Float32Array),idx:new GA(Uint32Array),
    col:new GA(Float32Array),n:0
  });
}
const VCK={};
function vcOf(key){let v=VCK[key];
if(v)return v;
const [t,a,b]=key.split("|"),c=parseInt(a),f=(t==="x"||t==="c")?parseFloat(b||"0.5"):1;
  return VCK[key]=[t==="r"?"R":t==="e"?"E":t==="p"?"P":t==="q"?"Q":t==="g"?"G":t==="c"?"C":t==="u"?"U":"X",((c>>16)&255)/255*f,
  ((c>>8)&255)/255*f,(c&255)/255*f];
  }
function quad(key,p0,p1,p2,p3,nx,ny,nz,u,v,uvr){if(SIN_DIBUJO)return;
  const t0=key.charCodeAt(0),vc=(key[1]==="|"&&(t0===114||t0===101||t0===120||t0===112||t0===113||t0===103||t0===99||t0===117))?vcOf(key):null;
  if(!uvr){
    const T=vc?vc[0]:(t0===119?"W":""),sc=T==="R"?3:T==="P"?2.4:T==="Q"?2:T==="G"?4:T==="W"?12:0;
    if(sc){
      u=Math.hypot(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2])/sc;
      v=Math.hypot(p3[0]-p0[0],p3[1]-p0[1],p3[2]-p0[2])/sc;
      if(v<1e-4)v=Math.hypot(p2[0]-p0[0],p2[1]-p0[1],p2[2]-p0[2])/sc;
    }
  }
  const B=bat((vc?vc[0]+(LOTE&&(vc[0]==="E"||vc[0]==="X")?LOTE:""):key)+"@"+Math.floor((p0[0]+1200)/500)+"."+Math.floor((p0[2]+800)/500)),b=B.n;
  for(let q=0;q<4;q++){
    const p=q===0?p0:q===1?p1:q===2?p2:p3;
    B.pos.p3(p[0],p[1],p[2]);
    B.nor.p3(nx,ny,nz);
    if(vc)B.col.p3(vc[1],vc[2],vc[3]);
  }
  if(uvr){
    B.uv.p2(uvr[0],uvr[1]);
    B.uv.p2(uvr[2],uvr[1]);
    B.uv.p2(uvr[2],uvr[3]);
    B.uv.p2(uvr[0],uvr[3]);
  }else{B.uv.p2(0,0);
  B.uv.p2(u,0);
  B.uv.p2(u,v);
  B.uv.p2(0,v);
  }B.idx.p3(b,b+1,b+2);
  B.idx.p3(b,b+2,b+3);
  B.n+=4;
  }
// tarjeta de follaje con color por vértice (gradiente botánico oscuro abajo -> luz arriba en lote F)
function leafQuad(p0,p1,p2,p3,nx,ny,nz,cBot,cTop){
  if(SIN_DIBUJO)return;
  const B=bat("F@"+Math.floor((p0[0]+1200)/500)+"."+Math.floor((p0[2]+800)/500)),b=B.n;
  const r0=((cBot>>16)&255)/255,g0=((cBot>>8)&255)/255,b0=(cBot&255)/255;
  const r1=((cTop>>16)&255)/255,g1=((cTop>>8)&255)/255,b1=(cTop&255)/255;
  B.pos.p3(p0[0],p0[1],p0[2]);B.nor.p3(nx,ny,nz);B.col.p3(r0,g0,b0);B.uv.p2(0,0);
  B.pos.p3(p1[0],p1[1],p1[2]);B.nor.p3(nx,ny,nz);B.col.p3(r0,g0,b0);B.uv.p2(1,0);
  B.pos.p3(p2[0],p2[1],p2[2]);B.nor.p3(nx,ny,nz);B.col.p3(r1,g1,b1);B.uv.p2(1,1);
  B.pos.p3(p3[0],p3[1],p3[2]);B.nor.p3(nx,ny,nz);B.col.p3(r1,g1,b1);B.uv.p2(0,1);
  B.idx.p3(b,b+1,b+2);B.idx.p3(b,b+2,b+3);B.n+=4;
}
// caja: lados con textura de ventanas (u,v por celda), techo con otro material
function box(x,y,z,w,h,d,side,roof,collide,cell){
  const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2,y0=y,y1=y+h,cw=cell?cell[0]:6,ch=cell?cell[1]:12;
  quad(side,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],0,0,1,w/cw,h/ch);
  quad(side,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],0,0,-1,w/cw,h/ch);
  quad(side,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],1,0,0,d/cw,h/ch);
  quad(side,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],-1,0,0,d/cw,h/ch);
  quad(roof||side,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],0,1,0,1,1);
  if(y0>0.18)quad(roof||side,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],0,-1,0,1,1);
  if(collide!==false)addBox(x,y,z,w,h,d,"b");}
function flat(x,y,z,w,h,d,key){box(x,y,z,w,h,d,key,key,false);} // sin colisión, un solo material
function sign(kind,col,x,y,z,face,w,h,light){const key="s|"+kind+"|"+col,hw=w/2;
  if(face==="n")quad(key,[x-hw,y-h/2,z],[x+hw,y-h/2,z],[x+hw,y+h/2,z],[x-hw,y+h/2,z],0,0,1,1,1);
  else if(face==="s")quad(key,[x+hw,y-h/2,z],[x-hw,y-h/2,z],[x-hw,y+h/2,z],[x+hw,y+h/2,z],0,0,-1,1,1);
  else if(face==="e")quad(key,[x,y-h/2,z+hw],[x,y-h/2,z-hw],[x,y+h/2,z-hw],[x,y+h/2,z+hw],1,0,0,1,1);
  else quad(key,[x,y-h/2,z-hw],[x,y-h/2,z+hw],[x,y+h/2,z+hw],[x,y+h/2,z-hw],-1,0,0,1,1);
  const gx=face==="e"?0.5:face==="w"?-0.5:0,gz=face==="n"?0.5:face==="s"?-0.5:0;
  glowAt(parseInt(col.replace("#","0x")),x+gx,y,z+gz,w*1.3,h*1.3,0.14);
  if(light!==false)lightAt(parseInt(col.replace("#","0x")),x+gx*3,y,z+gz*3,0.38);
  }
function glowAt(col,x,y,z,sx,sy,op){const key="x|"+col+"|"+(Math.round((op==null?0.5:op)*10)/10),
h=sx/2,k=sy/2;
quad(key,[x-h,y-k,z],[x+h,y-k,z],[x+h,y+k,z],[x-h,y+k,z],0,0,1,1,1);
  quad(key,[x,y-k,z-h],[x,y-k,z+h],[x,y+k,z+h],[x,y+k,z-h],1,0,0,1,1);}
const LS=[];function lightAt(col,x,y,z,k){LS.push({x,y,z,col,k:k||1});}
const BATM=[];  // mallas de lotes estáticos: se ocultan pasada la niebla (ver updArq)
function flushBatches(){if(SIN_DIBUJO){for(const k in BATCH)delete BATCH[k];return;}
if(typeof flushModels==="function")flushModels(); // modelos .glb instanciados (escombros.js)
for(const k in BATCH){const B=BATCH[k];if(!B.n)continue;const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(B.pos.f32(),3));
  g.setAttribute("normal",new THREE.BufferAttribute(B.nor.f32(),3));
  g.setAttribute("uv",new THREE.BufferAttribute(B.uv.f32(),2));
  if(B.col.n)g.setAttribute("color",new THREE.BufferAttribute(B.col.f32(),3));
  g.setIndex(B.idx.idx(B.n));
  const base=k.split("@")[0];
  const m=new THREE.Mesh(g,MATB[base]||(MATB[base]=mkMat(base)));
  if(!/^(E|X|e\||x\||s\||t\||PROPEM|PROP2EM)/.test(base)){
    m.receiveShadow=true;
    m.castShadow=!/^(P|G|D|PROP|PROP2)(\||$)/.test(base);
  }
  if(base==="F"||base.startsWith("F|")){
    if(!LEAF_DEPTH_MAT)LEAF_DEPTH_MAT=new THREE.MeshDepthMaterial({
      depthPacking:THREE.RGBADepthPacking,map:TX_LEAF,alphaTest:0.38,side:THREE.DoubleSide
    });
    m.customDepthMaterial=LEAF_DEPTH_MAT;
  }
  g.computeBoundingSphere();
  if(k.startsWith("X"))m.renderOrder=3;
  scene.add(m);
  if(m.material.fog!==false)BATM.push(m);
  } // letreros/brillos sin niebla se ven de lejos: no se ocultan
  for(const k in BATCH)delete BATCH[k];}
const MATB={};
/* ---- texturas de ventanas por estilo ---- */
const WT={};
function winTex(id){if(WT[id])return WT[id];
const [wall,line,lit,pl,kind]=WSTY[id];
const S=512,B=128,a=mkCanvas(S,S),b=mkCanvas(S,S),x=a.getContext("2d"),y=b.getContext("2d");
  const ruin=id[0]==="p";
  x.fillStyle=wall;
  x.fillRect(0,0,S,S);
  blobs(x,S,S,60,12,70,["rgba(255,255,255,.07)","rgba(0,0,0,.14)","rgba(30,20,10,.1)"]);
  speck(x,S,S,6000,["rgba(0,0,0,.16)","rgba(255,255,255,.08)"],2);
  y.fillStyle="#000";y.fillRect(0,0,S,S);
  const frame="rgba(230,230,235,.35)";
  for(let f=0;f<4;f++){const fy=f*B;
    x.fillStyle=line;x.fillRect(0,fy+B-9,S,9);x.fillStyle="rgba(255,255,255,.10)";x.fillRect(0,fy+B-9,S,2);
    for(let k=0;k<4;k++){const bx=k*B;if(kind===0){x.fillStyle="rgba(0,0,0,.10)";x.fillRect(bx,fy,3,B);}
      let ww=58,wh=72,wx=bx+(B-58)/2,wy=fy+22;
      if(kind===1){ww=30;
      wh=96;
      wx=bx+(B-30)/2;
      wy=fy+12;
      }if(kind===2){ww=66;
      wh=86;
      wx=bx+(B-66)/2;
      wy=fy+16;
      }
      const broken=ruin?rng()<0.45:rng()<0.1,on=!broken&&rng()<pl;
      // marco y alféizar
      x.fillStyle=frame;x.fillRect(wx-4,wy-4,ww+8,wh+8);x.fillStyle="rgba(0,0,0,.35)";x.fillRect(wx-1,wy-1,ww+2,wh+2);
      x.fillStyle="rgba(210,210,215,.55)";
      x.fillRect(wx-8,wy+wh+3,ww+16,5);
      x.fillStyle="rgba(0,0,0,.25)";
      x.fillRect(wx-8,wy+wh+8,ww+16,3);
      const gs=x.createLinearGradient(0,wy+wh+8,0,wy+wh+40);
      gs.addColorStop(0,"rgba(15,12,10,.25)");
      gs.addColorStop(1,"rgba(15,12,10,0)");
      x.fillStyle=gs;
      x.fillRect(wx,wy+wh+8,ww,32);
      if(on){const col=lit[(rng()*lit.length)|0];
      const g=x.createLinearGradient(0,wy,0,wy+wh);
      g.addColorStop(0,col);
      g.addColorStop(1,"rgba(40,20,10,1)");
        x.fillStyle=g;x.fillRect(wx,wy,ww,wh);y.fillStyle=col;y.globalAlpha=0.9;y.fillRect(wx,wy,ww,wh);y.globalAlpha=1;
        if(rng()<0.6){
          const cw=ww*(0.25+rng()*0.2);
          x.fillStyle="rgba(0,0,0,.35)";
          x.fillRect(wx,wy,cw,wh);
          x.fillRect(wx+ww-cw*0.7,wy,cw*0.7,wh);
          y.fillStyle="rgba(0,0,0,.6)";
          y.fillRect(wx,wy,cw,wh);
          y.fillRect(wx+ww-cw*0.7,wy,cw*0.7,wh);
        }
        if(rng()<0.3){
          x.fillStyle="rgba(10,6,10,.75)";
          y.fillStyle="#000";
          const sx=wx+ww*0.3+rng()*ww*0.3;
          x.fillRect(sx,wy+wh*0.35,10,wh*0.65);
          x.fillRect(sx-3,wy+wh*0.3,16,10);
          y.fillRect(sx,wy+wh*0.35,10,wh*0.65);
        }
        }
      else{const g=x.createLinearGradient(wx,wy,wx+ww,wy+wh);
      g.addColorStop(0,"#1a2230");
      g.addColorStop(0.5,"#0a0e16");
      g.addColorStop(1,"#141a26");
      x.fillStyle=g;
      x.fillRect(wx,wy,ww,wh);
        x.fillStyle="rgba(150,180,220,.10)";
        x.beginPath();
        x.moveTo(wx+ww*0.2,wy);
        x.lineTo(wx+ww*0.45,wy);
        x.lineTo(wx+ww*0.1,wy+wh);
        x.lineTo(wx-0,wy+wh);
        x.fill();
        }
      if(kind!==1){
        x.fillStyle="rgba(200,200,205,.45)";
        x.fillRect(wx+ww/2-1.5,wy,3,wh);
        y.fillStyle="#000";
        y.fillRect(wx+ww/2-1.5,wy,3,wh);
      }
      if(broken){x.strokeStyle="rgba(220,230,240,.45)";
      x.lineWidth=1;
      for(let i=0;i<5;i++){
        x.beginPath();
        const cx=wx+rng()*ww,cy=wy+rng()*wh;
        x.moveTo(cx,cy);
        x.lineTo(cx+(rng()-0.5)*40,cy+(rng()-0.5)*40);
        x.stroke();
      }
        if(rng()<0.6){
          x.fillStyle="#5a4028";
          for(let i=0;i<3;i++){
            x.save();
            x.translate(wx+ww/2,wy+12+i*wh/3);
            x.rotate((rng()-0.5)*0.4);
            x.fillRect(-ww/2-4,-5,ww+8,10);
            x.fillStyle="rgba(0,0,0,.3)";
            x.fillRect(-ww/2-4,3,ww+8,2);
            x.fillStyle="#5a4028";
            x.restore();
          }
        }
        if(ruin&&rng()<0.5){
          const g=x.createLinearGradient(0,wy,0,wy-50);
          g.addColorStop(0,"rgba(5,4,4,.7)");
          g.addColorStop(1,"rgba(5,4,4,0)");
          x.fillStyle=g;
          x.fillRect(wx-6,wy-50,ww+12,52);
        }
        }
      if(kind===2){
        x.fillStyle="rgba(30,30,35,.9)";
        x.fillRect(wx-6,wy+wh-28,ww+12,3);
        x.fillRect(wx-6,wy+wh-2,ww+12,3);
        for(let i=0;i<=ww+12;i+=7)x.fillRect(wx-6+i,wy+wh-28,2,28);
      }
      if(rng()<0.22&&kind!==2){const ax=wx+ww+6>bx+B-26?wx-30:wx+ww+8,ay=wy+wh-18;
      x.fillStyle="#b8bcc4";
      x.fillRect(ax,ay,24,16);
      x.fillStyle="rgba(0,0,0,.4)";
      for(let i=0;i<5;i++)x.fillRect(ax+3+i*4,ay+3,2,10);
        x.fillStyle="rgba(10,10,10,.3)";x.fillRect(ax+10,ay+16,2,20);}}}
  return WT[id]={map:smoothT(new THREE.CanvasTexture(a)),em:smoothT(new THREE.CanvasTexture(b))};}
/* ---- pictogramas neón (en vez de texto) ---- */
const ICT={};
function iconTex(kind,col){const k=kind+col;if(ICT[k])return ICT[k];const c=mkCanvas(96,96),x=c.getContext("2d");
  x.fillStyle="#0a0618";x.fillRect(0,0,96,96);x.strokeStyle=col;x.fillStyle=col;x.lineWidth=3;x.strokeRect(4,4,88,88);
  x.lineWidth=6;
  x.lineCap=x.lineJoin="round";
  x.translate(48,48);
  const L=(...p)=>{
    x.beginPath();
    x.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);
    x.stroke();
  };
  const A=(cx,cy,r,a0,a1)=>{x.beginPath();x.arc(cx,cy,r,a0,a1);x.stroke();};
  switch(kind){
   case"bowl":A(0,-4,26,0,Math.PI);L(-26,-4,26,-4);L(-8,-22,-4,-30,0,-22,4,-30);L(10,-6,28,-34);L(16,-6,32,-30);break;
   case"lantern":x.strokeRect(-14,-20,28,34);L(-8,-28,8,-28);L(-8,-20,-8,14);L(8,-20,8,14);L(0,14,0,32);L(-14,-4,14,-4);break;
   case"fish":x.beginPath();
   x.ellipse(-4,0,26,16,0,0,6.3);
   x.stroke();
   L(22,0,36,-14,36,14,22,0);
   x.beginPath();
   x.arc(-16,-3,3,0,6.3);
   x.fill();
   break;
   case"dragon":L(-34,20,-22,-10,-6,14,8,-14,22,10,34,-20);L(-22,-10,-26,-20);L(8,-14,6,-26);L(34,-20,26,-30);break;
   case"coin":A(0,0,28,0,6.3);x.strokeRect(-9,-9,18,18);break;
   case"star":{
     const p=[];
     for(let i=0;i<10;i++){
       const r=i%2?12:30,a=-Math.PI/2+i*Math.PI/5;
       p.push(Math.cos(a)*r,Math.sin(a)*r);
     }
     L(...p,p[0],p[1]);
   }
   break;
   case"cup":L(-18,-14,-14,20,14,20,18,-14,-18,-14);A(22,2,10,-1.5,1.5);L(-6,-24,-2,-32,2,-24,6,-32);break;
   case"bolt":L(8,-34,-14,4,2,4,-10,34);break;
   case"cross":x.strokeRect(-30,-30,60,60);L(0,-18,0,18);L(-18,0,18,0);break;
   case"sun":A(0,0,14,0,6.3);
   for(let i=0;i<8;i++){
     const a=i*Math.PI/4;
     L(Math.cos(a)*22,Math.sin(a)*22,Math.cos(a)*34,Math.sin(a)*34);
   }
   break;
   case"mount":L(-36,26,-12,-18,4,8,16,-6,36,26,-36,26);A(22,-22,7,0,6.3);break;
   case"flame":L(0,-34,-18,0,-14,22,0,30,14,22,18,0,6,-10,0,-34);break;
   case"heart":x.beginPath();x.moveTo(0,26);x.bezierCurveTo(-40,-6,-20,-34,0,-12);x.bezierCurveTo(20,-34,40,-6,0,26);x.stroke();break;
   case"palm":L(0,34,4,6,-2,-16);L(-2,-16,-26,-10);L(-2,-16,22,-12);L(-2,-16,-18,-30);L(-2,-16,16,-30);L(-2,-16,-2,-34);break;
   case"wave":for(let j=-18;j<=18;j+=18){
     x.beginPath();
     x.moveTo(-34,j);
     x.bezierCurveTo(-20,j-12,-10,j+12,0,j);
     x.bezierCurveTo(10,j-12,20,j+12,34,j);
     x.stroke();
   }
   break;
   case"glass":L(-26,-26,26,-26,0,6,-26,-26);L(0,6,0,28);L(-14,30,14,30);A(14,-14,5,0,6.3);break;
   case"eye":x.beginPath();
   x.moveTo(-34,0);
   x.quadraticCurveTo(0,-30,34,0);
   x.quadraticCurveTo(0,30,-34,0);
   x.stroke();
   A(0,0,9,0,6.3);
   break;
   case"key":A(-16,0,13,0,6.3);L(-3,0,34,0);L(22,0,22,12);L(30,0,30,10);break;
   case"skull":A(0,-4,24,0,6.3);L(-10,20,-10,32);L(10,20,10,32);x.beginPath();x.arc(-9,-6,5,0,6.3);x.arc(9,-6,5,0,6.3);x.fill();break;
   case"gear":A(0,0,16,0,6.3);
   for(let i=0;i<8;i++){
     const a=i*Math.PI/4;
     L(Math.cos(a)*22,Math.sin(a)*22,Math.cos(a)*34,Math.sin(a)*34);
   }
   break;
   case"pepper":L(-20,-24,-10,-10,0,6,8,22,22,30);L(-20,-24,-30,-30);L(-20,-24,-8,-28);break;
   case"guitar":A(-6,10,18,0,6.3);L(8,-4,34,-30);L(30,-34,38,-26);break;
   default:A(0,0,26,0,6.3);}
  return ICT[k]=nearest(new THREE.CanvasTexture(c));}

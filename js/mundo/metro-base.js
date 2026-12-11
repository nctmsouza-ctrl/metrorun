/* Cyber-Vet · PM-01 — estación Plaza de Maipú, refugio seguro con acabado arquitectónico y vida bajo tierra. */
"use strict";
window.createMetroBase=function({THREE,scene,group,block,sign,respawnAt,st,toast,setMetroMode,addCollider}){
  const origin={x:44,z:-52.4,floor:-12},levels={base:-12,mezz:-6,platform:-20};
  let built=false,zone="base",savedCamDist=null,animT=0;
  const M=new Map(),Y=new THREE.Vector3(0,1,0);
  const anims={fires:[],beacons:[],sway:[],dust:[]};
  const C={
    ink:0x0b1119,conc:0x69747b,conc2:0x879198,white:0xe3e7e5,blue:0x2b6091,blue2:0x183b64,
    cyan:0x73e5e5,amber:0xe6b52c,metal:0x87939a,darkmetal:0x28323a,wood:0x694d3b,rubber:0x20262b,
    red:0x8b3044,green:0x4e8b78,medGreen:0x38ff80,glass:0x9cc6d0
  };
  const _isHttp=typeof location!=="undefined"&&location.protocol!=="file:";
  const TEX_FILE={
    tile:"img/tex/baldosa-metro.jpg",tileRough:"img/tex/baldosa-metro-rough.webp",mosaic:"img/tex/metro-mosaico.jpg",concrete:"img/tex/hormigon.jpg",
    wood:"img/tex/madera-refugio.jpg",fabric:"img/tex/tela-refugio.jpg"
  };
  function tex(kind){
    const k="t:"+kind;if(M.has(k))return M.get(k);
    const s=128,c=document.createElement("canvas");c.width=c.height=s;const x=c.getContext("2d");
    const n=(a,b)=>a+Math.random()*(b-a);
    if(kind==="tile"){
      x.fillStyle="#d7dcda";x.fillRect(0,0,s,s);
      for(let y=2;y<s;y+=32)for(let z=2;z<s;z+=32){
        const v=205+n(0,28);
        x.fillStyle="rgb("+v+","+Math.min(235,v+7)+","+Math.min(235,v+9)+")";
        x.fillRect(z,y,28,28);
        x.fillStyle="rgba(255,255,255,.22)";x.fillRect(z,y,28,2);
        x.fillStyle="rgba(0,0,0,.14)";x.fillRect(z,y+26,28,2);
      }
    }
    else if(kind==="mosaic"){
      x.fillStyle="#274e78";x.fillRect(0,0,s,s);
      const p=["#173b68","#2a5d91","#3d79a6","#c6d2d4","#e5be45","#31587d"];
      for(let y=0;y<s;y+=14)for(let z=0;z<s;z+=32){
        x.fillStyle=p[(z/32+y/14|0)%p.length];x.fillRect(z+1,y+1,30,12);
      }
    }
    else if(kind==="concrete"){
      x.fillStyle="#778087";x.fillRect(0,0,s,s);
      for(let i=0;i<500;i++){
        const v=n(70,190)|0;
        x.fillStyle="rgba("+v+","+v+","+v+",.14)";x.fillRect(n(0,s),n(0,s),n(1,3),n(1,3));
      }
      x.fillStyle="rgba(20,25,28,.18)";x.fillRect(0,63,s,2);
    }
    else if(kind==="metal"){
      x.fillStyle="#8e989c";x.fillRect(0,0,s,s);
      for(let i=0;i<180;i++){
        x.fillStyle="rgba(255,255,255,"+n(.04,.16)+")";x.fillRect(0,n(0,s),s,n(.3,1));
      }
    }
    else if(kind==="wood"){
      x.fillStyle="#6d4d39";x.fillRect(0,0,s,s);
      for(let i=0;i<18;i++){
        x.strokeStyle="rgba(35,18,12,"+n(.18,.4)+")";x.lineWidth=n(.3,1.3);
        x.beginPath();x.moveTo(0,n(0,s));x.bezierCurveTo(40,n(0,s),90,n(0,s),s,n(0,s));x.stroke();
      }
    }
    else if(kind==="fabric"){
      x.fillStyle="#6d7a7e";x.fillRect(0,0,s,s);
      for(let y=0;y<s;y+=4){
        x.fillStyle=y%8?"rgba(255,255,255,.06)":"rgba(0,0,0,.08)";x.fillRect(0,y,s,2);
      }
    }
    else if(kind==="hazard"){
      x.fillStyle="#e2b426";x.fillRect(0,0,s,s);
      x.fillStyle="#181c20";
      for(let i=-s;i<s*2;i+=32){
        x.beginPath();x.moveTo(i,0);x.lineTo(i+16,0);x.lineTo(i-s+16,s);x.lineTo(i-s,s);x.closePath();x.fill();
      }
      x.fillStyle="rgba(0,0,0,.18)";
      for(let i=0;i<220;i++)x.fillRect(n(0,s),n(0,s),n(1,3),n(1,3));
    }
    else if(kind==="awning"){
      x.fillStyle="#d8c9b0";x.fillRect(0,0,s,s);
      x.fillStyle="#9e4933";
      for(let i=0;i<s;i+=32)x.fillRect(i,0,16,s);
      for(let y=0;y<s;y+=4){
        x.fillStyle=y%8?"rgba(255,255,255,.05)":"rgba(0,0,0,.07)";x.fillRect(0,y,s,2);
      }
    }
    else if(kind==="curtain"){
      x.fillStyle="#e8d6b2";x.fillRect(0,0,s,s);
      for(let i=0;i<s;i+=16){
        x.fillStyle=i%32?"rgba(165,78,52,.38)":"rgba(46,105,112,.32)";
        x.fillRect(i,0,8,s);
      }
      for(let y=0;y<s;y+=16){
        x.fillStyle="rgba(255,244,214,.25)";x.fillRect(0,y,s,3);
      }
    }
    else if(kind==="dirt"){
      x.fillStyle="#5d4937";x.fillRect(0,0,s,s);
      for(let i=0;i<620;i++){
        const v=n(-26,26)|0;
        x.fillStyle="rgb("+(94+v)+","+(74+v)+","+(56+v)+")";
        x.fillRect(n(0,s),n(0,s),n(1,5),n(1,4));
      }
      for(let i=0;i<36;i++){
        x.fillStyle="rgba(168,158,144,.32)";
        x.fillRect(n(0,s),n(0,s),n(2,6),n(2,5));
      }
    }
    else if(kind==="corrugated"){
      x.fillStyle="#5b636a";x.fillRect(0,0,s,s);
      for(let z=0;z<s;z+=8){
        x.fillStyle="rgba(255,255,255,.11)";x.fillRect(z,0,3,s);
        x.fillStyle="rgba(0,0,0,.22)";x.fillRect(z+4,0,3,s);
      }
      for(let i=0;i<140;i++){
        x.fillStyle="rgba(118,64,36,"+n(.05,.2)+")";x.fillRect(n(0,s),n(0,s),n(2,10),n(2,12));
      }
    }
    else {x.fillStyle="#20272e";x.fillRect(0,0,s,s);}
    const t=new THREE.CanvasTexture(c);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;
    t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.needsUpdate=true;
    const po=typeof PBR_METRO_OPTS!=="undefined"?PBR_METRO_OPTS[kind]:null;
    const pbr=po&&typeof derivePBR==="function"?derivePBR(c,Object.assign({size:512},po)):null;
    if(pbr)M.set("p:"+kind,pbr);
    if(_isHttp&&TEX_FILE[kind]){
      const im=new Image();
      im.onload=()=>{t.image=im;t.needsUpdate=true;if(pbr)derivePBR(im,Object.assign({size:512},po),pbr);if(kind==="tile"&&pbr&&TEX_FILE.tileRough){const rm=new Image();rm.onload=()=>{pbr.roughnessMap.image=rm;pbr.roughnessMap.needsUpdate=true;};rm.src=TEX_FILE.tileRough;}};
      im.onerror=()=>{};im.src=TEX_FILE[kind];
    }
    M.set(k,t);return t;
  }
  function material(kind,color=0xffffff,rough=.72,metal=0,em=0,op=1){
    const k="m:"+kind+":"+color+":"+rough+":"+metal+":"+em+":"+op;if(M.has(k))return M.get(k);
    const mp=tex(kind),pbr=M.get("p:"+kind);
    const o={
      color,map:mp,roughness:pbr&&!em?Math.min(1,rough*1.15):rough,metalness:metal,
      emissive:em?color:0,emissiveIntensity:em?(em>1?em:0.65):0
    };
    if(pbr&&!em){
      o.normalMap=pbr.normalMap;o.roughnessMap=pbr.roughnessMap;
      const ns=kind==="mosaic"||kind==="concrete"?0.85:kind==="tile"?0.75:0.6;
      o.normalScale=new THREE.Vector2(ns,ns);
      o.envMapIntensity=kind==="mosaic"||kind==="tile"?1.15:0.85;
    }
    if(op<1){o.transparent=true;o.opacity=op;o.depthWrite=false;}
    const m=new THREE.MeshStandardMaterial(o);
    M.set(k,m);return m;
  }
  const mesh=(g,kind,color=0xffffff,x=0,y=0,z=0,opts={})=>{
    const m=new THREE.Mesh(g,material(kind,color,opts.rough??.72,opts.metal??0,opts.em??0,opts.op??1));
    m.position.set(x,y,z);
    if(opts.scale)m.scale.set(...opts.scale);
    if(opts.rot)m.rotation.set(...opts.rot);
    if(opts.order)m.renderOrder=opts.order;
    group.add(m);
    return m;
  };
  const box=(x,y,z,w,h,d,kind="concrete",color=0xffffff,opts={})=>mesh(new THREE.BoxGeometry(w,h,d),kind,color,x,y+h/2,z,opts);
  const cyl=(x,y,z,r,h,kind="metal",color=0xffffff,seg=14,opts={})=>mesh(new THREE.CylinderGeometry(r,r,h,seg),kind,color,x,y+h/2,z,opts);
  const cone=(x,y,z,r,h,kind="metal",color=0xffffff,seg=12,opts={})=>mesh(new THREE.ConeGeometry(r,h,seg),kind,color,x,y+h/2,z,opts);
  const sphere=(x,y,z,r,kind,color,opts={})=>mesh(new THREE.SphereGeometry(r,14,10),kind,color,x,y,z,opts);
  const bar=(a,b,r,kind="metal",color=0xffffff,opts={})=>{
    const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),D=B.clone().sub(A);
    const m=mesh(new THREE.CylinderGeometry(r,r,D.length(),10),kind,color,0,0,0,opts);
    m.position.copy(A).add(B).multiplyScalar(.5);
    m.quaternion.setFromUnitVectors(Y,D.normalize());
    return m;
  };
  const wall=(x,y,z,w,h,d,kind="concrete",color=0xffffff,solid=false)=>block(group,x,y,z,w,h,d,color,solid);
  const light=(x,y,z,color=0xf3e4bd,intensity=.75,distance=18)=>{
    const l=new THREE.PointLight(color,intensity*.21,distance);
    l.position.set(x,y,z);
    group.add(l);
    return l;
  };
  const label=(t,x,y,z,color="#d6fff3",w=5)=>sign(t,x,y,z,color,w);

  // ---- cableado aéreo con caída natural (catenaria) y guirnaldas de bombillas ----
  function cable(a,b,sag=.55,r=.024,col=0x171c22){
    const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);
    const mid=A.clone().add(B).multiplyScalar(.5);mid.y-=sag;
    const curve=new THREE.QuadraticBezierCurve3(A,mid,B);
    const m=mesh(new THREE.TubeGeometry(curve,12,r,6,false),"metal",col,0,0,0,{rough:.82,metal:.25});
    return {mesh:m,curve};
  }
  function festoon(a,b,sag=.48,bulbs=7,col=0xffcf7a){
    const {curve}=cable(a,b,sag,.018,0x1d232a);
    for(let i=1;i<=bulbs;i++){
      const p=curve.getPoint(i/(bulbs+1));
      cyl(p.x,p.y-.09,p.z,.016,.09,"metal",C.darkmetal,6);
      sphere(p.x,p.y-.14,p.z,.075,"metal",col,{em:1.05,rough:.25});
    }
  }
  function clothesline(a,b,sag=.32,palette){
    const cols=palette||[0x5fa8a0,0xd67c5a,0x7d8a96,0xc8b068,0x94526a,0xd8d2c4];
    const {curve}=cable(a,b,sag,.012,0x9aa4a8);
    const n=5;
    for(let i=1;i<=n;i++){
      const t=i/(n+1),p=curve.getPoint(t),tan=curve.getTangent(t);
      const yaw=Math.atan2(tan.x,tan.z);
      const h=.72+(i%3)*.18,w=.48+(i%2)*.14;
      const g=new THREE.Group();
      g.position.set(p.x,p.y,p.z);g.rotation.y=yaw;
      const cl=new THREE.Mesh(
        new THREE.BoxGeometry(.045,h,w),
        material("fabric",cols[i%cols.length],.94,0,0,1)
      );
      cl.position.y=-h/2-.04;g.add(cl);
      const pin=new THREE.Mesh(
        new THREE.BoxGeometry(.05,.08,.05),
        material("wood",0xb99262,.8,0,0,1)
      );
      pin.position.y=-.02;g.add(pin);
      group.add(g);
      anims.sway.push({obj:g,ph:i*1.3+p.x*.2});
    }
  }

  // ---- elementos arquitectónicos y props compuestos (3-12 partes) ----
  function floor(cx,cy,cz,w,d,kind="tile",color=0xffffff,step=2){
    for(let x=-w/2+step/2;x<w/2;x+=step)for(let z=-d/2+step/2;z<d/2;z+=step)
      box(cx+x,cy,cz+z,step-.035,.035,step-.035,kind,color,{rough:.45});
  }
  function ceiling(cx,y,cz,w,d){
    box(cx,y,cz,w,.14,d,"concrete",0x39434a,{rough:.9});
    for(let x=cx-w/2+2;x<cx+w/2;x+=2)box(x,y-.04,cz,.09,.28,d-.4,"metal",0x59666e,{metal:.6});
    let li=0;
    for(let x=cx-w/2+4;x<cx+w/2;x+=8,li++){
      box(x,y-.2,cz,1.1,.06,d-1.2,"metal",0xaeb9b6,{metal:.5});
      box(x,y-.25,cz,0.22,.04,d-1.5,"metal",0xf1e6bd,{metal:.15,em:.35});
      if(li%2===0)light(x,y-.28,cz,0xffe5b1,1.0,22);
    }
  }
  function ribbedWall(x,y,z,w,h,d){
    wall(x,y,z,w,h,d,"concrete",0x65727a,true);
    for(let i=-w/2+1;i<w/2;i+=1.5)box(x+i,y+.25,z-d/2-.06,.08,h-.5,.12,"metal",0x8a969a,{metal:.55});
  }
  function mosaicWall(x,y,z,w,h,rot=0){
    const rows=Math.ceil(h/.7),cols=Math.ceil(w/1.45);
    for(let r=0;r<rows;r++)for(let i=0;i<cols;i++){
      const p=["blue","blue","blue2","white","blue","blue2","amber"][(i+r*2)%7];
      const col=p==="white"?C.white:p==="amber"?C.amber:p==="blue2"?C.blue2:C.blue;
      const m=box(x-w/2+.72+i*1.45,y+r*.7,z,.05,.66,1.88,"mosaic",col);
      m.rotation.y=rot;
    }
  }
  function signPanel(t,x,y,z,w=3.8,col=C.white){
    box(x,y,z,w,.72,.08,"metal",0x17232b,{metal:.35});
    label(t,x,y+.18,z-.08,typeof col==="string"?col:"#d6fff3",w*.78);
  }
  function lamp(x,y,z,col=0xffe4ad){
    cyl(x,y,z,.055,.42,"metal",C.darkmetal,10);
    sphere(x,y+.52,z,.17,"metal",col,{em:.55});
    light(x,y+.42,z,col,.8,14);
  }
  function greenCross(x,y,z,s=.65,rotY=0){
    const g=new THREE.Group();
    g.position.set(x,y,z);g.rotation.y=rotY;
    const mat=material("metal",C.medGreen,.25,.2,1.1,1);
    g.add(new THREE.Mesh(new THREE.BoxGeometry(s,s*.28,.05),mat));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(s*.28,s,.05),mat));
    group.add(g);
  }
  function crateStack(x,fy,z,col1=0x6f523a,col2=0x445a64){
    box(x,fy,z,.78,.56,.62,"wood",col1,{rough:.85});
    box(x+.62,fy,z+.18,.52,.44,.52,"metal",col2,{metal:.45,rough:.6});
    box(x+.12,fy+.56,z+.04,.46,.38,.44,"wood",0x886446,{rough:.84,rot:[0,.28,0]});
  }
  function beacon(x,fy,z,col=0xff9622,withLight=true){
    cyl(x,fy,z,.24,.08,"metal",C.darkmetal,10,{metal:.7});
    cyl(x,fy+.08,z,.045,1.05,"metal",0x4a565e,8,{metal:.65});
    const bulb=sphere(x,fy+1.22,z,.14,"metal",col,{em:1.2,rough:.2});
    const pl=withLight?light(x,fy+1.32,z,col,1.2,14):null;
    anims.beacons.push({bulb,pl,baseI:pl?pl.intensity:0,ph:x*.3+z*.2});
  }
  function jerseyBarrier(x,fy,z,len=2.1,rotY=0){
    const g=new THREE.Group();g.position.set(x,fy,z);g.rotation.y=rotY;
    const base=new THREE.Mesh(new THREE.BoxGeometry(len,.26,.58),material("concrete",0x7a8388,.92,0,0,1));
    base.position.y=.13;g.add(base);
    const body=new THREE.Mesh(new THREE.BoxGeometry(len,.56,.34),material("concrete",0x8c9499,.88,0,0,1));
    body.position.y=.54;g.add(body);
    const stripe=new THREE.Mesh(new THREE.BoxGeometry(len-.08,.18,.36),material("hazard",0xffffff,.55,.15,0,1));
    stripe.position.y=.62;g.add(stripe);
    group.add(g);
  }
  function tent(x,fy,z,rotY=0,col=0x5d7a72){
    const g=new THREE.Group();g.position.set(x,fy,z);g.rotation.y=rotY;
    const w=2.5,l=3.2,h=1.75;
    const matF=material("fabric",col,.94,0,0,1),matP=material("metal",C.darkmetal,.4,.7,0,1);
    // piso aislante + colchoneta
    const pad=new THREE.Mesh(new THREE.BoxGeometry(w-.1,.05,l-.1),material("fabric",0x2e383d,.95,0,0,1));
    pad.position.y=.025;g.add(pad);
    const mat=new THREE.Mesh(new THREE.BoxGeometry(1.15,.14,2.1),material("fabric",0xb87454,.95,0,0,1));
    mat.position.set(-.35,.12,0);g.add(mat);
    // dos faldones inclinados en A + cumbrera + postes
    for(const s of [-1,1]){
      const wallF=new THREE.Mesh(new THREE.BoxGeometry(.06,Math.hypot(w/2,h),l),matF);
      wallF.position.set(s*w/4,h/2,0);wallF.rotation.z=s*Math.atan2(w/2,h);g.add(wallF);
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,h+.08,8),matP);
      pole.position.set(0,h/2,s*(l/2-.06));g.add(pole);
    }
    const ridge=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,l+.12,8),matP);
    ridge.rotation.x=Math.PI/2;ridge.position.y=h;g.add(ridge);
    // fondo cerrado + farol cálido colgando
    const back=new THREE.Mesh(new THREE.BoxGeometry(w*.76,h*.78,.05),matF);
    back.position.set(0,h*.42,-l/2+.04);g.add(back);
    const lant=new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),material("metal",0xffcf78,.2,0,1.25,1));
    lant.position.set(0,h-.28,.55);g.add(lant);
    group.add(g);
  }
  function pillow(x,y,z,sx=1){sphere(x,y,z,.3,"wood",0xe2ddd3,{scale:[sx,.35,.7]});}
  function bunk(x,z,accent,fy=levels.base+.28){
    for(const dx of[-1.5,1.5]){
      cyl(x+dx,fy,z,.055,1.35,"metal",C.darkmetal,10);
      bar([x+dx,fy+1.3,z-.85],[x+dx,fy+1.3,z+.85],.045,"metal",C.darkmetal);
    }
    box(x,fy+.16,z,3.35,.14,1.65,"metal",C.darkmetal,{metal:.55});
    box(x,fy+.30,z,3.1,.34,1.28,"fabric",0xc8c0b3,{rough:.95});
    box(x,fy+.64,z+.05,3.0,.09,1.2,"fabric",accent,{rough:.94});
    pillow(x-1,fy+.80,z+.35);
    pillow(x+1,fy+.80,z+.35);
    box(x,fy+.52,z-.78,3.05,.65,.08,"wood",C.wood);
  }
  function locker(x,z,c=0x3c5962,fy=levels.base+.28){
    box(x,fy,z,.75,1.9,.55,"metal",c,{metal:.45});
    box(x-.18,fy+.7,z-.3,.04,.1,.02,"metal",C.metal,{metal:.8});
    box(x+.18,fy+.7,z-.3,.04,.1,.02,"metal",C.metal,{metal:.8});
    for(let dy=.45;dy<1.6;dy+=.27)box(x,fy+dy,z-.3,.36,.025,.025,"metal",0x17232b,{metal:.6});
  }
  function table(x,z,fy=levels.base+.28){
    cyl(x,fy+.74,z,.58,.07,"wood",0x8b6548,16,{rough:.72});
    for(const a of[0,1.57,3.14,4.71])cyl(x+Math.cos(a)*.38,fy,z+Math.sin(a)*.38,.045,.74,"metal",C.darkmetal,8);
    cyl(x,fy,z,.06,.74,"metal",C.darkmetal,8);
  }
  function chair(x,z,fy=levels.base+.28){
    box(x,fy+.44,z,.54,.07,.54,"fabric",0x394f57,{rough:.9});
    for(const a of[0,1.57,3.14,4.71])cyl(x+Math.cos(a)*.2,fy,z+Math.sin(a)*.2,.03,.44,"metal",C.darkmetal,8);
    box(x,fy+.51,z+.22,.54,.48,.07,"fabric",0x394f57,{rough:.9});
  }
  function waterJugs(x,fy,z){
    for(const [dx,dz] of [[0,0],[.46,.12],[.22,.44]]){
      cyl(x+dx,fy,z+dz,.16,.44,"glass",0x7ad6e8,10,{rough:.15,metal:.05,op:.78});
      cyl(x+dx,fy+.44,z+dz,.06,.08,"metal",0x246a92,8);
    }
  }
  function baseBuild(){
    if(typeof REFUGIO!=="undefined"&&REFUGIO.buildUnderground){
      REFUGIO.buildUnderground({
        THREE,group,origin,levels,C,
        box,cyl,cone,sphere,bar,wall,light,cable,festoon,clothesline,
        crateStack,waterJugs,greenCross,beacon,anims,material,
        addCollider,table,chair,locker,bunk
      });
    }
  }

  function ticketDesk(x,z){
    box(x,-5.75,z,8,.95,1.3,"wood",C.wood);
    box(x,-4.8,z,8.2,.14,1.48,"metal",0xc6bca9,{metal:.25});
    box(x,-4.65,z-.68,7.4,.78,.06,"glass",C.glass,{rough:.08,metal:.1,op:.55});
    for(const dx of[-2.5,0,2.5]){
      box(x+dx,-4.48,z-.71,1.2,.55,.08,"metal",C.red,{em:.15});
      box(x+dx,-3.92,z-.74,.05,.2,.02,"metal",C.cyan,{em:.8});
    }
  }
  function turnstile(x,z){
    cyl(x,-5.75,z,.08,1.02,"metal",C.metal,14,{metal:.8});
    for(const a of[0,2.09,4.18])bar([x,-5.22,z],[x+Math.cos(a)*.78,-5.22,z+Math.sin(a)*.78],.032,"metal",C.amber,{metal:.4});
    box(x,-4.95,z,.28,.06,.28,"metal",C.cyan,{em:.7});
  }
  function shelf(x,z){
    box(x,-5.75,z,.15,3.4,.48,"wood",C.wood);
    box(x+3.2,-5.75,z,.15,3.4,.48,"wood",C.wood);
    for(const y of[-5.55,-4.45,-3.35])box(x+1.6,y,z,3.35,.1,.52,"wood",0x805c43);
    for(let i=0;i<9;i++){
      const h=.5+(i%3)*.13;
      box(x+.35+i*.32,-5.45,z-.26,.2,h,.25,"wood",[0x2b6788,0xb35b48,0x4e8d62,0xd7a747][i%4]);
    }
  }
  function mezzBuild(){
    const X=origin.x,Z=origin.z,F=levels.mezz,fy=F+.25;
    wall(X,F,Z,48,.25,22,"concrete",0x303940,true);
    floor(X,fy,Z,44,18,"tile",0x626d70);
    wall(X,F+4.95,Z,48,.14,22,"concrete",0x252c32,true);
    box(X,fy,Z-10.6,46,2.0,.08,"mosaic",0xffffff);box(X,fy,Z+10.6,46,2.0,.08,"mosaic",0xffffff);
    for(const x of[X-21,X-14,X-7,X,X+7,X+14,X+21]){
      box(x,F,Z-8,.24,5,.24,"metal",C.metal,{metal:.65});
      box(x,F+4.65,Z-8,1.15,.13,.8,"metal",C.white,{em:.5});
      if(x===X-14||x===X||x===X+14)light(x,F+4.5,Z-8,0xffe5b2,1.05,22);
    }
    for(const x of[X-21,X-14,X-7,X,X+7,X+14,X+21])box(x,fy,Z-8,.045,4.7,.045,"metal",0x5a6670,{metal:.8});
    // guirnaldas y cableado comunitario en la Galería
    festoon([X-18,F+4.4,Z+1.2],[X+16,F+4.4,Z+1.2],.52,12,0xffd68e);
    cable([X-21,F+4.6,Z-7.8],[X+21,F+4.6,Z-7.8],.28,.025,0x181e24);

    ticketDesk(X-17,Z-2);
    crateStack(X-22,fy,Z-1.5,0x76543b,0x3f5d66);
    signPanel("BOLETERÍA · PM-01",X-17,F+3.05,Z-2,9,"#f2d7c2");
    for(let x=X-6;x<=X+6;x+=2)turnstile(x,Z-1);
    box(X+14,fy,Z-2,6.2,.9,1.6,"wood",C.wood);
    shelf(X+12.4,Z-2);
    label("BIBLIOMETRO",X+14,F+3.2,Z-2,"#ffca8a",4.4);
    // escalinata ancha de subida hacia la Plaza Hundida (luz exterior arriba)
    for(let s=0;s<10;s++)box(X+20.5,fy+s*.42,Z-7.5+s*.65,4.6,.42,.7,"tile",0x6f7982,{rough:.55});
    box(X+18.1,fy,Z-4.5,.12,2.6,6.5,"metal",C.metal,{metal:.6});
    box(X+22.9,fy,Z-4.5,.12,2.6,6.5,"metal",C.metal,{metal:.6});
    light(X+20.5,F+4.3,Z-4.5,0x7ae8ff,1.2,14);
    signPanel("SALIDA · PLAZA DE MAIPÚ ↑",X+20.5,F+3.4,Z-8.2,6.5,"#83ffd7");
    // bancas y maceteros comunitarios (despejando el Diorama)
    for(const x of[X-20,X-8.5,X+12.5]){
      box(x,fy+.34,Z+6.4,3.4,.12,.72,"wood",0xd19f39,{metal:.1});
      for(const dx of [-1.4,1.4])cyl(x+dx,fy,Z+6.4,.055,.36,"metal",C.darkmetal,8);
      box(x,fy+.52,Z+6.72,3.4,.42,.08,"wood",0xb98a2e);
    }
    // Diorama histórico iluminado dentro de vitrina de vidrio con marco metálico
    box(X,fy,Z+6.5,5.6,.9,2.2,"wood",0x5c4230);
    box(X,fy+.9,Z+6.5,5.2,.18,1.9,"fabric",0x4a6b48);
    for(const [dx,dz,c] of [[-1.2,0,0x3a6a9a],[1.1,0,0x8a3a3a],[-.2,.3,0xd8c890]])
      box(X+dx,fy+1.08,Z+6.5+dz,.45,.68,.45,"fabric",c);
    for(const sx of [-2.7,2.7])for(const sz of [-1.02,1.02])cyl(X+sx,fy+.9,Z+6.5+sz,.035,1.45,"metal",0x9ea8ae,8,{metal:.8});
    box(X,fy+2.32,Z+6.5,5.5,.08,2.1,"metal",0x243038,{metal:.65});
    box(X,fy+.92,Z+6.5,5.36,1.38,2.02,"glass",0xb8e6f0,{rough:.05,metal:.15,op:.22,order:4});
    light(X,F+3.2,Z+6.5,0xffe4ad,1.15,12);
    label("DIORAMA HISTÓRICO",X,F+2.95,Z+6.5,"#ffd89a",4.2);

    signPanel("PLAZA DE MAIPÚ",X,F+4.48,Z-9,8,"#d6fff3");
    signPanel("ANDÉN CENTRAL ↓",X+19,F+2.75,Z+7,6,"#7ae8ff");
    light(X-17,F+3.6,Z-2,0xffc48a,1.1,14);
    light(X+14,F+3.6,Z-2,0xffc48a,.8,14);
  }

  function railArch(x,fy,Z){
    box(x,fy,Z-10.3,1.2,5.5,1.2,"concrete",0x303b44,{rough:.92});
    box(x,fy,Z+10.3,1.2,5.5,1.2,"concrete",0x303b44,{rough:.92});
    box(x,fy,Z,1.1,5.5,1.1,"concrete",0x38454f,{rough:.92});
    box(x,fy+4.85,Z,1.3,.9,21.8,"concrete",0x26313a,{rough:.95});
  }
  function wagonHome(X,fy,trainZ){
    // carrocería de 3 coches L5 (celeste/blanco/franja roja sin marca) con bogies, acoples y aire acondicionado
    const cars=[-11.6,0,11.6],carL=10.8;
    for(const cx of cars){
      box(X+cx,fy+.38,trainZ,carL,3.22,2.45,"metal",0x2e5872,{metal:.52,rough:.46});
      box(X+cx,fy+3.6,trainZ,carL,.16,2.35,"metal",0x1b252b,{metal:.65});
      box(X+cx,fy+3.76,trainZ,3.6,.22,1.5,"metal",0x526068,{metal:.6}); // unidad A/C techo
      box(X+cx,fy+1.06,trainZ+1.24,carL,.22,.03,"metal",0xd8303a,{metal:.3}); // franja roja
      box(X+cx,fy+3.18,trainZ+1.24,carL,.14,.03,"metal",0xe5ecef,{metal:.25});
      // ruedas / bogies
      for(const dx of [-3.6,-2.2,2.2,3.6])cyl(X+cx+dx,fy+.02,trainZ+1.1,.34,.18,"metal",0x1c2228,12,{rot:[Math.PI/2,0,0],metal:.8});
      // ventanas iluminadas cálidas + cortinas de tela recogidas adentro
      for(const dx of [-3.1,0,3.1]){
        const wx=X+cx+dx;
        box(wx,fy+1.45,trainZ+1.21,2.35,1.52,.04,"metal",0xffce84,{em:.72,rough:.3}); // interior cálido
        box(wx-.84,fy+1.45,trainZ+1.25,.58,1.52,.05,"curtain",0xffffff,{rough:.94}); // cortina izq
        box(wx+.84,fy+1.45,trainZ+1.25,.58,1.52,.05,"curtain",0xffffff,{rough:.94}); // cortina der
        box(wx,fy+1.45,trainZ+1.28,2.38,1.54,.03,"glass",C.glass,{rough:.06,metal:.2,op:.35,order:3});
        box(wx,fy+1.34,trainZ+1.29,2.45,.09,.08,"metal",C.amber,{metal:.45});
      }
    }
    // fuelles de acople entre coches + cabina delantera con focos
    for(const bx of [-5.8,5.8])box(X+bx,fy+.55,trainZ,.85,2.95,2.2,"metal",0x1a2026,{rough:.88,metal:.25});
    box(X-17.05,fy+1.6,trainZ,.12,1.45,1.85,"glass",0x8cc2d4,{rough:.08,op:.6});
    sphere(X-17.08,fy+1.05,trainZ-.65,.18,"metal",0xffe9a6,{em:1.2});
    sphere(X-17.08,fy+1.05,trainZ+.65,.18,"metal",0xffe9a6,{em:1.2});
    // puerta abierta del vagón central con pasarela de madera hacia el andén
    box(X-7.2,fy+.4,trainZ+1.26,1.65,2.6,.08,"metal",0x121920,{metal:.6});
    box(X-7.2,fy+.02,trainZ+1.72,2.2,.24,1.15,"wood",0x886244,{rough:.8}); // porche de madera
    // toldo hogareño con postes, guirnaldas de luz cálida, tendedero, mesa y maceteros
    box(X-6.5,fy+2.95,trainZ+2.25,11.2,.12,2.35,"awning",0xffffff,{rot:[.18,0,0],rough:.92});
    for(const px of [X-11.8,X-6.5,X-1.2])cyl(px,fy,trainZ+3.25,.05,2.75,"wood",0x5b3f2b,8);
    festoon([X-11.8,fy+2.7,trainZ+3.25],[X-1.2,fy+2.7,trainZ+3.25],.28,7,0xffcf7a);
    festoon([X-1.2,fy+2.7,trainZ+3.25],[X+5.5,fy+3.1,trainZ+1.4],.34,5,0xffd890);
    // tendedero con ropa colgada desde el vagón al pilar del andén
    clothesline([X-13.2,fy+3.15,trainZ+1.35],[X-14,fy+2.85,trainZ+6.1],.35);
    clothesline([X+1.2,fy+3.15,trainZ+1.35],[X-4,fy+2.85,trainZ+6.1],.38,[0xd67c5a,0x5fa8a0,0xe2c874,0x7d8a96,0xa85e58]);
    // muebles de vida diaria en el porche
    box(X-6.5,fy+.02,trainZ+2.7,4.2,.03,1.5,"fabric",0x8c4a3e,{rough:.96}); // alfombra
    table(X-5.6,trainZ+2.65,fy);
    chair(X-4.6,trainZ+2.65,fy);
    chair(X-6.6,trainZ+2.65,fy);
    crateStack(X-10.2,fy,trainZ+2.6,0x78563c,0x49666e);
    waterJugs(X-8.8,fy,trainZ+2.3);
    // maceteros de hierbas en el borde del toldo
    for(const hx of [X-11.1,X-2.0]){
      box(hx,fy,trainZ+2.9,1.2,.42,.48,"wood",0x6d4e36);
      sphere(hx,fy+.56,trainZ+2.9,.26,"fabric",0x469856,{scale:[1.8,.7,1]});
    }
    light(X-5.8,fy+2.35,trainZ+2.6,0xffc57a,1.7,18);
    label("VAGÓN-HOGAR · L5",X-6.5,fy+3.72,trainZ+2.35,"#ffcf8e",4.6);
  }
  function platformBuild(){
    const X=origin.x,Z=origin.z,F=levels.platform,fy=F+.25;
    wall(X,F,Z,50,.25,22,"concrete",C.ink,true);
    // andén isla central entre dos vías (norte Z-6.2 y sur Z+6.2)
    floor(X,fy,Z,44,8.2,"tile",0x626c72);
    wall(X-24,F+3.9,Z,.4,8,22,"concrete",0x202a34,true);
    wall(X+24,F+3.9,Z,.4,8,22,"concrete",0x202a34,true);
    mosaicWall(X,F+1.1,Z-10.6,46,3.5);
    mosaicWall(X,F+1.1,Z+10.6,46,3.5);
    box(X,F+5.75,Z,49,.14,22,"concrete",0x1a2228,{rough:.95});
    // vigas de techo, luminarias y tuberías aéreas de servicio
    for(const x of[X-20,X-12,X-4,X+4,X+12,X+20]){
      box(x,F+5.48,Z,.18,.1,16,"metal",C.metal,{metal:.6});
      box(x,F+5.25,Z,1.1,.06,15,"metal",0xf2e7b5,{em:.8});
      if(x===X-12||x===X+4||x===X+20)light(x,F+5.2,Z,0xffe1a4,1.15,24);
    }
    for(const pz of [-2.4,2.4])bar([X-23,F+5.3,Z+pz],[X+23,F+5.3,Z+pz],.055,"metal",0x4e5c66,{metal:.7});
    // columnas centrales del andén isla con banda de mosaico + bancas
    for(const cx of [X-14,X-4,X+6]){
      box(cx,fy,Z,.62,5.3,.62,"concrete",0x6e7880,{rough:.8});
      box(cx,fy+1.4,Z,.68,1.1,.68,"mosaic",0xffffff,{rough:.5});
      box(cx+2.4,fy+.34,Z+.4,2.8,.1,.65,"wood",0xc99638);
      for(const dx of [-1.1,1.1])cyl(cx+2.4+dx,fy,Z+.4,.05,.35,"metal",C.darkmetal,8);
    }
    // bordes podotáctiles amarillos en ambos lados del andén isla
    for(const sz of [-3.7,3.7]){
      box(X,fy+.03,Z+sz,44,.04,.42,"tile",C.amber,{rough:.55});
      for(let x=X-21;x<X+21;x+=.4)box(x,fy+.07,Z+sz,.18,.015,.36,"metal",0xd6b12c,{metal:.2});
    }
    // vía norte con tren Línea 5 + Vagón-Hogar detallado
    const trainZ=Z-6.2;
    for(const sz of [-1.2,1.2])bar([X-23,F+.08,trainZ+sz],[X+23,F+.08,trainZ+sz],.065,"metal",0x171d24,{metal:.8});
    for(let x=X-22;x<=X+22;x+=1.1)box(x,F+.02,trainZ,.32,.08,2.7,"wood",0x4a4e56);
    wagonHome(X,fy,trainZ);

    // vía sur despejada (rieles y durmientes paralelos al andén)
    const trackS=Z+6.2;
    for(const sz of [-1.2,1.2])bar([X-23,F+.08,trackS+sz],[X+23,F+.08,trackS+sz],.065,"metal",0x171d24,{metal:.8});
    for(let x=X-22;x<=X+22;x+=1.1)box(x,F+.02,trackS,.32,.08,2.7,"wood",0x4a4e56);

    // portales de túnel en ambos extremos + barricada iluminada del Túnel Norte (X-22.4)
    railArch(X-23.3,fy,Z);
    railArch(X+23.3,fy,Z);
    // barricada de obra en el túnel norte (vía sur + borde andén oeste)
    jerseyBarrier(X-21.6,fy,trackS-.5,2.2,Math.PI/2);
    jerseyBarrier(X-21.6,fy,trackS+1.4,2.2,Math.PI/2);
    jerseyBarrier(X-20.8,fy,Z-.8,2.4,Math.PI/2+.12);
    jerseyBarrier(X-20.8,fy,Z+1.6,2.4,Math.PI/2-.12);
    bar([X-22.4,fy+.3,Z-3.4],[X-22.4,fy+3.8,Z+3.4],.08,"hazard",0xffffff);
    bar([X-22.4,fy+3.8,Z-3.4],[X-22.4,fy+.3,Z+3.4],.08,"hazard",0xffffff);
    // semáforo ferroviario en rojo + balizas ámbar pulsantes
    cyl(X-22.1,fy,Z+3.4,.07,3.4,"metal",C.darkmetal,8,{metal:.75});
    box(X-22.1,fy+2.7,Z+3.4,.28,.95,.28,"metal",0x151a20,{metal:.6});
    sphere(X-21.95,fy+3.4,Z+3.4,.1,"metal",0xff3636,{em:1.3});
    sphere(X-21.95,fy+3.05,Z+3.4,.09,"metal",0x3a2010);
    beacon(X-19.9,fy,Z-2.2,0xff8e24,true);
    beacon(X-19.9,fy,Z+2.5,0xff8e24,false);
    signPanel("TÚNEL NORTE · ZONA PELIGROSA",X-20.6,F+4.2,Z,9.5,"#ffbe66");
    label("PRÓXIMAMENTE · LÍNEA 5 CORTADA",X-20.2,F+2.9,Z,"#ff8e52",5.0);

    // escalera central subiendo hacia la Galería
    for(let s=0;s<8;s++)box(X+18,fy+s*.42,Z+1.5-s*.55,3.4,.42,.6,"tile",0x6f7982,{rough:.55});
    light(X,F+3.2,Z,0x88b9d0,.95,24);
    signPanel("ANDÉN CENTRAL · L5",X,F+4.45,Z,10,"#d6fff3");
    signPanel("GALERÍA ↑",X+18,F+3.8,Z+2.4,5.5,"#7ae8ff");
    light(X+16,F+3.8,Z,0x9edfff,.8,15);
  }

  function update(dt){
    if(!built||zone==="surface")return;
    animT+=dt;
    for(const f of anims.fires){
      const k=.86+.14*Math.sin(animT*11.3)+.07*Math.sin(animT*23.7);
      f.mesh.scale.set(.92+.08*Math.sin(animT*9),k,.92+.08*Math.cos(animT*8));
      f.mesh.position.y=f.baseY+(k-1)*.18;
      f.pl.intensity=f.baseI*(.88+.18*k);
    }
    for(const b of anims.beacons){
      const p=.45+.55*Math.pow(.5+.5*Math.sin(animT*4.2+b.ph),2);
      if(b.pl)b.pl.intensity=b.baseI*p;
      b.bulb.scale.setScalar(.92+.14*p);
    }
    for(const s of anims.sway){
      s.obj.rotation.z=Math.sin(animT*1.6+s.ph)*.06;
    }
    for(const d of anims.dust){
      d.pts.position.y=Math.sin(animT*.45)*.18;
      d.pts.position.x=Math.cos(animT*.31)*.14;
    }
  }

  function build(){if(built)return;built=true;baseBuild();mezzBuild();platformBuild();}
  function enterBase(){
    if(typeof setMetroMode==="function")setMetroMode(true);
    zone="base";
    respawnAt(origin.x+16.2,levels.base+.46,origin.z+5.0,Math.PI/2);
    st.invuln=2;
  }
  function enterMezz(){
    if(typeof setMetroMode==="function")setMetroMode(true);
    zone="mezz";
    respawnAt(origin.x+8,levels.mezz+.46,origin.z+5,0);
    st.invuln=2;
  }
  function enterPlatform(){
    if(typeof setMetroMode==="function")setMetroMode(true);
    zone="platform";
    respawnAt(origin.x+18,levels.platform+.46,origin.z+5,0);
    st.invuln=2;
  }
  function exit(){
    if(typeof setMetroMode==="function")setMetroMode(false);
    zone="surface";
    respawnAt(origin.x,.02,origin.z,Math.PI);
    st.invuln=2;
  }
  function setSurfaceZone(){zone="surface";}
  function dispose(){
    if(!built)return;
    for(const v of M.values()){
      if(v&&typeof v.dispose==="function")v.dispose();
      else if(v&&typeof v==="object"){
        if(v.normalMap&&typeof v.normalMap.dispose==="function")v.normalMap.dispose();
        if(v.roughnessMap&&typeof v.roughnessMap.dispose==="function")v.roughnessMap.dispose();
      }
    }
    M.clear();
    built=false;
  }
  zone="surface";
  return {
    origin,levels,build,update,enterBase,enterMezz,enterPlatform,exit,setSurfaceZone,dispose,get zone(){return zone;},
    basePoint(){
      return{x:origin.x+19.6,y:levels.base+.3,z:origin.z+5,r:3.4,height:2.5,color:0xe8be74,txt:"Subir por la escotilla · Superficie",fn:exit};
    },
    mezzPoint(){
      return{x:origin.x,y:levels.base+.3,z:origin.z-10.6,r:3.2,height:2.5,color:0xd8b86a,txt:"Brecha de excavación · Galería del Metro",fn:enterMezz};
    },
    backBasePoint(){
      return{x:origin.x+8,y:levels.mezz+.3,z:origin.z+5,r:3,height:2.5,color:0xd8be84,txt:"Volver al Refugio PM-01",fn:enterBase};
    },
    platformPoint(){
      return{x:origin.x+19,y:levels.mezz+.3,z:origin.z+5,r:3,height:2.5,color:0x7ae8ff,txt:"Bajar al andén",fn:enterPlatform};
    },
    backMezzPoint(){
      return{x:origin.x+18,y:levels.platform+.3,z:origin.z+5,r:3,height:2.5,color:0xd6fff3,txt:"Volver a la galería",fn:enterMezz};
    },
    surfacePoint(){
      return{x:origin.x,y:.02,z:origin.z,r:3.4,height:2.5,color:0xd8be84,txt:"Escotilla · Bajar al refugio",fn:enterBase};
    }
  };
};
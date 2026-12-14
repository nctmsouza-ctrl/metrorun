/* Metrorunners · mundo/metro-real.js — PM-01 dentro de la estación real Plaza de Maipú (Línea 5), a escala.
   Medidas del corte AA' de Mobil Arquitectos (1:500) y de fotos de la estación:
   mezanina -6,85 bajo los pabellones, caja de escaleras (x 34,6..46), descanso -17,3, andenes -21,3 bajo Av. Pajaritos
   en bóveda oval de lamas metálicas, dos andenes laterales, dos vías (corren norte-sur, a lo largo de z) y pasarela.
   Paso 1: casco recorrible a pie entre niveles (sin teletransporte). Las estaciones del refugio llegan en el paso 3.
   Misma interfaz que createMetroBase (escenas.js elige; ?pm01=viejo vuelve a la base anterior). Script clásico. */
"use strict";
window.createMetroReal=function({THREE,group,respawnAt,st,addCollider}){
  // ---- cotas (y = cara superior del piso) y planta, en coordenadas del juego (x este, z sur) ----
  const MEZ=-6.85,DES=-17.3,AND=-21.3,VIA=AND-1.1,ESC=-12.075;
  const levels={base:MEZ,mezz:DES,platform:AND};
  const origin={x:44,z:-46,floor:MEZ}; // escotilla de la plaza (44,-46), junto al pabellón B
  const MZ={x0:34.6,x1:62,z0:-88,z1:-40,h:5.85};          // mezanina
  const CJ={x0:34.6,x1:46,z0:-70,z1:-50};                  // caja de escaleras
  const HO={x0:35,x1:46,z0:-70,z1:-58.5};                  // atrio abierto sobre la caja
  const GA={x0:19,x1:34.6,z0:-62,z1:-56,h:2.9};            // galería del descanso hacia los andenes
  const BV={xo:-5,xe:19,cx:7,rx:12,ry:4,yr:-14.3,z0:-125,z1:5}; // bóveda: muros hasta yr, elipse encima
  const VI={x0:3,x1:11};                                     // foso de vías
  const PA={x0:-5,x1:19,z0:-62,z1:-58};                      // pasarela sobre las vías
  const TU={x0:2.7,x1:11.3,largo:24};                        // túneles en los extremos
  const llegadas={base:[origin.x,MEZ+.46,origin.z-2,Math.PI],mezz:[40,DES+.46,-53,Math.PI],
    platform:[15,AND+.46,-48,Math.PI],calle:[44,.02,-52.4,Math.PI]} /* calle: donde está la escotilla en la superficie (metro-superficie.js, maipu-plaza-metro-accesos.js) */;
  let built=false,zone="surface",animT=0;
  const M=new Map(),Y=new THREE.Vector3(0,1,0),parpadeo=[];

  // ---- texturas pintadas a escala (cada una cubre PASO metros) ----
  const PASO={granito:2,lamas:2,moteado:1.5,panel:2.4,hormigon:3,metal:1.5,acero:1.5,riel:2,goma:1};
  const rnd=(a,b)=>a+Math.random()*(b-a);
  function lienzo(w,h,pinta){
    const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");if(g)pinta(g,w,h);
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
  }
  function tex(kind){
    if(M.has("t:"+kind))return M.get("t:"+kind);
    let t;
    if(kind==="granito")t=lienzo(256,256,(g,s)=>{ // baldosa clara 50 cm con grano fino
      g.fillStyle="#cfcbc3";g.fillRect(0,0,s,s);
      for(let i=0;i<5000;i++){const v=rnd(150,230)|0;g.fillStyle=`rgba(${v},${v-4},${v-10},.35)`;g.fillRect(rnd(0,s),rnd(0,s),1.4,1.4);}
      g.fillStyle="rgba(70,66,60,.45)";for(let k=0;k<s;k+=64){g.fillRect(k,0,1.5,s);g.fillRect(0,k,s,1.5);}
    });
    else if(kind==="lamas")t=lienzo(256,64,(g,w,h)=>{ // lamas plateadas a lo largo del túnel: 2 m = 14 lamas
      for(let i=0;i<14;i++){const x=i*w/14,gr=g.createLinearGradient(x,0,x+w/14,0);
        gr.addColorStop(0,"#6d757c");gr.addColorStop(.18,"#c9d0d5");gr.addColorStop(.6,"#aab2b8");gr.addColorStop(1,"#545b62");
        g.fillStyle=gr;g.fillRect(x,0,w/14,h);}
      for(let i=0;i<400;i++){g.fillStyle="rgba(0,0,0,.05)";g.fillRect(rnd(0,w),rnd(0,h),1,rnd(2,8));}
    });
    else if(kind==="moteado")t=lienzo(256,256,(g,s)=>{ // mosaico gris claro moteado de negro (arcos y portales)
      g.fillStyle="#d9dcdf";g.fillRect(0,0,s,s);
      for(let y=0;y<s;y+=8)for(let x=0;x<s;x+=8){const r=Math.random(),v=r<.18?40:r<.32?120:r<.5?175:225;
        g.fillStyle=`rgb(${v},${v+2},${v+5})`;g.fillRect(x+.6,y+.6,6.8,6.8);}
    });
    else if(kind==="panel")t=lienzo(256,256,(g,s)=>{ // paneles beige de la mezanina con franja vertical azul
      g.fillStyle="#d6c7a8";g.fillRect(0,0,s,s);
      for(let i=0;i<1200;i++){g.fillStyle=`rgba(120,95,60,${rnd(.03,.09)})`;g.fillRect(rnd(0,s),rnd(0,s),rnd(1,3),rnd(1,3));}
      g.fillStyle="rgba(90,70,45,.5)";g.fillRect(0,0,s,1.5);g.fillRect(0,s/2,s,1.5);g.fillRect(s/2,0,1.5,s);
      g.fillStyle="#1d3f72";g.fillRect(s*.82,0,s*.07,s);
    });
    else if(kind==="hormigon")t=lienzo(256,256,(g,s)=>{
      g.fillStyle="#8a8f92";g.fillRect(0,0,s,s);
      for(let i=0;i<3000;i++){const v=rnd(90,180)|0;g.fillStyle=`rgba(${v},${v},${v},.16)`;g.fillRect(rnd(0,s),rnd(0,s),rnd(1,3),rnd(1,3));}
      g.fillStyle="rgba(30,30,30,.18)";g.fillRect(0,s*.66,s,1);
    });
    else if(kind==="metal"||kind==="acero")t=lienzo(128,128,(g,s)=>{
      g.fillStyle="#9aa2a7";g.fillRect(0,0,s,s);
      for(let i=0;i<160;i++){g.fillStyle=`rgba(255,255,255,${rnd(.03,.12)})`;g.fillRect(0,rnd(0,s),s,rnd(.3,1));}
    });
    else if(kind==="riel")t=lienzo(128,128,(g,s)=>{ // balasto/losa de vía con mugre
      g.fillStyle="#3b3d3f";g.fillRect(0,0,s,s);
      for(let i=0;i<2500;i++){const v=rnd(30,110)|0;g.fillStyle=`rgba(${v},${v-3},${v-6},.5)`;g.fillRect(rnd(0,s),rnd(0,s),2,2);}
    });
    else if(kind==="goma")t=lienzo(64,64,(g,s)=>{ // línea táctil amarilla de botones
      g.fillStyle="#e3b62a";g.fillRect(0,0,s,s);g.fillStyle="#c79a16";
      for(let y=4;y<s;y+=10)for(let x=4;x<s;x+=10){g.beginPath();g.arc(x+1,y+1,2.6,0,6.3);g.fill();}
    });
    else t=lienzo(4,4,(g)=>{g.fillStyle="#fff";g.fillRect(0,0,4,4);});
    M.set("t:"+kind,t);return t;
  }
  function material(kind,color=0xffffff,o={}){
    const k=["m",kind,color,o.rough,o.metal,o.em,o.op,o.side].join(":");if(M.has(k))return M.get(k);
    const p={color,map:kind==="liso"?null:tex(kind),roughness:o.rough??.75,metalness:o.metal??0};
    if(o.em){p.emissive=new THREE.Color(color);p.emissiveIntensity=o.em;}
    if(o.op!=null&&o.op<1){p.transparent=true;p.opacity=o.op;p.depthWrite=false;}
    if(o.side)p.side=THREE.DoubleSide;
    const m=new THREE.MeshStandardMaterial(p);M.set(k,m);return m;
  }
  const add=(geo,kind,color,o={})=>{const m=new THREE.Mesh(geo,material(kind,color,o));if(o.order)m.renderOrder=o.order;
    m.userData.une=geo.index!=null&&!o.op&&!o.vivo;group.add(m);return m;};
  // caja con UV a escala del mundo; y = base. o.solido agrega choque
  function box(x,y,z,w,h,d,kind="hormigon",color=0xffffff,o={}){
    const g=new THREE.BoxGeometry(w,h,d),p=g.attributes.position,uv=g.attributes.uv,paso=PASO[kind]||2,n=p.count/6;
    const E=[["z","y"],["z","y"],["x","z"],["x","z"],["x","y"],["x","y"]],get={x:"getX",y:"getY",z:"getZ"};
    for(let i=0;i<p.count;i++){const e=E[Math.floor(i/n)];uv.setXY(i,(p[get[e[0]]](i)+(e[0]==="x"?x:e[0]==="z"?z:y))/paso,(p[get[e[1]]](i)+(e[1]==="y"?y+h/2:e[1]==="x"?x:z))/paso);}
    g.translate(x,y+h/2,z);
    if(o.rotY){g.translate(-x,0,-z);g.rotateY(o.rotY);g.translate(x,0,z);}
    if(o.solido&&addCollider)addCollider(x,y,z,w,h,d);
    return add(g,kind,color,o);
  }
  const choque=(x0,y0,z0,x1,y1,z1)=>addCollider&&addCollider((x0+x1)/2,y0,(z0+z1)/2,x1-x0,y1-y0,z1-z0);
  const caja2=(x0,y0,z0,x1,y1,z1,kind,color,o={})=>box((x0+x1)/2,y0,(z0+z1)/2,x1-x0,y1-y0,z1-z0,kind,color,o);
  function bar(a,b,r,kind="acero",color=0xffffff,o={}){
    const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),D=B.clone().sub(A),g=new THREE.CylinderGeometry(r,r,D.length(),8);
    const q=new THREE.Quaternion().setFromUnitVectors(Y,D.clone().normalize());
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);return add(g,kind,color,o);
  }
  // plano vertical de muro: de (x0,z0) a (x1,z1), mira hacia "lado" (+1 = izquierda del sentido x0→x1). uRep = metros por repetición
  function muro(x0,z0,x1,z1,y0,h,mat,uRep,vRep){
    const L=Math.hypot(x1-x0,z1-z0),g=new THREE.PlaneGeometry(L,h),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/uRep,vRep?uv.getY(i)*h/vRep:uv.getY(i));
    g.rotateY(-Math.atan2(z1-z0,x1-x0));g.translate((x0+x1)/2,y0+h/2,(z0+z1)/2);
    mat.side=THREE.DoubleSide;const m=new THREE.Mesh(g,mat);m.userData.une=true;group.add(m);return m;
  }
  function luz(x,y,z,col=0xf3e4bd,i=1,dist=24){const l=new THREE.PointLight(col,i*.21,dist);l.position.set(x,y,z);group.add(l);return l;}

  // ---- mosaico del andén: franjas de azulejo azul (marino abajo, celeste y blanco arriba) + línea amarilla y verde ----
  function matMosaico(){
    if(M.has("mosaico"))return M.get("mosaico");
    const t=lienzo(512,448,(g,w,h)=>{ // 4 m de largo × 3,5 m de alto
      const tw=w/20,th=h/35; // azulejo 20 × 10 cm
      const P=[["#13305c","#1a3d6e","#21497f"],["#1f4f8f","#2a5d99","#3569a6"],["#3d79b4","#4b8ed1","#6aa3d8"],["#9fc0de","#d8e4ec","#eef2f4"]];
      for(let r=0;r<35;r++){const banda=r<9?0:r<19?1:r<28?2:3;
        for(let c=0;c<20;c++){let pal=P[banda];if(Math.random()<.16)pal=P[Math.max(0,Math.min(3,banda+(Math.random()<.5?-1:1)))];
          g.fillStyle=pal[(Math.random()*3)|0];const off=(r%2)*tw/2;g.fillRect(c*tw+off+.8,h-(r+1)*th+.8,tw-1.6,th-1.6);
          if(c===0&&off)g.fillRect(.8,h-(r+1)*th+.8,off-1.6,th-1.6);}}
      g.fillStyle="#e6c22c";g.fillRect(0,0,w,th*.7);g.fillStyle="#3f9a5a";g.fillRect(0,th*.7,w,th*.45);
      g.fillStyle="rgba(10,12,14,.18)";for(let i=0;i<14;i++){const x=rnd(0,w);g.fillRect(x,rnd(0,h*.3),rnd(2,6),rnd(20,90));} // chorreo de hollín
    });
    const m=new THREE.MeshStandardMaterial({map:t,roughness:.38,metalness:.05});M.set("mosaico",m);return m;
  }
  // friso con el nombre original, chico y gastado (el único texto: es de la estación, no un cartel nuevo)
  function matNombre(){
    if(M.has("nombre"))return M.get("nombre");
    const t=lienzo(512,64,(g,w,h)=>{g.fillStyle="#1d3f72";g.fillRect(0,0,w,h);
      g.fillStyle="#f2f2ee";g.font="700 34px Arial,Helvetica,sans-serif";g.textBaseline="middle";g.fillText("PLAZA DE MAIPÚ",18,h/2+2);
      for(let i=0;i<500;i++){g.fillStyle=`rgba(20,22,24,${rnd(.05,.3)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,4),rnd(1,3));}});
    t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;
    const m=new THREE.MeshStandardMaterial({map:t,roughness:.5});M.set("nombre",m);return m;
  }

  // ---- bóveda oval: media elipse extruida a lo largo de z, mirando hacia adentro ----
  function boveda(cx,yr,rx,ry,z0,z1,kind,color,seg=28,desde=0,hasta=Math.PI){
    const pos=[],uv=[],idx=[],nz=Math.max(2,Math.ceil((z1-z0)/4));let arco=0;const pts=[];
    for(let i=0;i<=seg;i++){const a=desde+(hasta-desde)*i/seg,x=cx+Math.cos(a)*rx,y=yr+Math.sin(a)*ry;
      if(i)arco+=Math.hypot(x-pts[i-1][0],y-pts[i-1][1]);pts.push([x,y,arco]);}
    for(let j=0;j<=nz;j++){const z=z0+(z1-z0)*j/nz;for(const p of pts){pos.push(p[0],p[1],z);uv.push(p[2]/(PASO[kind]||2),z/(PASO[kind]||2));}}
    const R=seg+1;for(let j=0;j<nz;j++)for(let i=0;i<seg;i++){const a=j*R+i,b=a+1,c=a+R,d=c+1;idx.push(a,c,b,b,c,d);}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const n=g.attributes.normal; // normales hacia el eje
    for(let i=0;i<n.count;i++){const px=pos[i*3]-cx,py=pos[i*3+1]-yr;if(n.getX(i)*px+n.getY(i)*py>0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));}
    return add(g,kind,color,{rough:.35,metal:.65,side:true});
  }
  // tapa de extremo: sección de la bóveda (muros + elipse) con un vano en arco para las vías
  function tapa(z,mira,kind,color){
    const s=new THREE.Shape();s.moveTo(BV.xo,VIA-.4);s.lineTo(BV.xe,VIA-.4);s.lineTo(BV.xe,BV.yr);
    for(let i=1;i<=24;i++){const a=Math.PI*i/24;s.lineTo(BV.cx+Math.cos(a)*BV.rx,BV.yr+Math.sin(a)*BV.ry);}
    s.lineTo(BV.xo,VIA-.4);
    const h=new THREE.Path(),hx=(TU.x1-TU.x0)/2,hc=(TU.x0+TU.x1)/2,hy=VIA+3.2;
    h.moveTo(TU.x0,VIA+.01);h.lineTo(TU.x1,VIA+.01);h.lineTo(TU.x1,hy);
    for(let i=1;i<=16;i++){const a=Math.PI*i/16;h.lineTo(hc+Math.cos(a)*hx,hy+Math.sin(a)*2.2);}
    h.lineTo(TU.x0,VIA+.01);s.holes.push(h);
    const g=new THREE.ShapeGeometry(s,8),uv=g.attributes.uv,p=g.attributes.position;
    for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/(PASO[kind]||2),p.getY(i)/(PASO[kind]||2));
    if(mira<0)g.rotateY(Math.PI);g.translate(0,0,z);
    add(g,kind,color,{rough:.5,side:true});
    // marco de mosaico moteado alrededor del vano (como en la estación)
    for(let i=0;i<16;i++){const a0=Math.PI*i/16,a1=Math.PI*(i+1)/16,am=(a0+a1)/2,r=1.15;
      const x=hc+Math.cos(am)*(hx+r*.5),y=hy+Math.sin(am)*(2.2+r*.5);
      const b=box(x,y-.45,z+mira*.06,hx*Math.PI/16*1.25+.1,.9,.12,"moteado",0xffffff);b.geometry.translate(-x,-(y),-(z+mira*.06));
      b.geometry.rotateZ(am-Math.PI/2);b.geometry.translate(x,y,z+mira*.06);}
    for(const sx of[TU.x0-.6,TU.x1+.6])box(sx,VIA,z+mira*.06,1.2,3.2,.12,"moteado",0xffffff);
    // choques del extremo (muro con el vano abierto)
    const zz=z+(mira>0?-.3:0);choque(BV.xo,VIA,zz,TU.x0,-10,zz+.3);choque(TU.x1,VIA,zz,BV.xe,-10,zz+.3);choque(TU.x0,hy+2,zz,TU.x1,-10,zz+.3);
  }

  // ---- escalera (fija o mecánica detenida). Sube de (za, ya) a (zb, yb) a lo largo de z, ocupa x0..x1 ----
  function escalera(x0,x1,za,ya,zb,yb,carriles){
    const n=Math.max(2,Math.round(Math.abs(yb-ya)/.2)),dz=(zb-za)/n,dy=(yb-ya)/n,piso=Math.min(ya,yb);
    for(let i=0;i<n;i++){ // peldaño i: el que queda a la altura ya+dy*(i+1) entre z(i) y z(i+1)
      const top=ya+dy*(i+1),zA=za+dz*i,zB=za+dz*(i+1),z0=Math.min(zA,zB),z1=Math.max(zA,zB);
      const bajo=top-piso<2.2?piso:top-.3;choque(x0,bajo,z0,x1,top,z1);
      for(const c of carriles){const mec=c.tipo==="mec";
        box((c.x0+c.x1)/2,top-.2,(z0+z1)/2,c.x1-c.x0,.2,z1-z0+.01,mec?"acero":"granito",mec?0x5d6469:0xc9c3b8,{rough:mec?.45:.6,metal:mec?.6:0});
        if(!mec&&i%1===0)box((c.x0+c.x1)/2,top-.005,(zA<zB?z1-.06:z0+.06),c.x1-c.x0,.012,.08,"goma",0xffffff);}
    }
    // losa inclinada por debajo y balaustradas de cada escalera mecánica
    const L=Math.hypot(zb-za,yb-ya),ang=Math.atan2(yb-ya,zb-za),zm=(za+zb)/2,ym=(ya+yb)/2;
    const losa=new THREE.BoxGeometry(x1-x0,.35,L);losa.rotateX(-ang);losa.translate((x0+x1)/2,ym-.45,zm);add(losa,"hormigon",0x9a9a96);
    for(const c of carriles){if(c.tipo!=="mec")continue;
      for(const bx of[c.x0-.06,c.x1+.06]){
        const vid=new THREE.BoxGeometry(.03,.9,L);vid.rotateX(-ang);vid.translate(bx,ym+.55,zm);add(vid,"liso",0x9fc4c9,{op:.3,rough:.05,metal:.2,order:3});
        const zo=new THREE.BoxGeometry(.14,.5,L+.6);zo.rotateX(-ang);zo.translate(bx,ym-.05,zm);add(zo,"acero",0xb7bec2,{metal:.7,rough:.3});
        const dir=new THREE.Vector3(0,yb-ya,zb-za).normalize().multiplyScalar(.9);
        bar([bx,ya+1.0-dir.y,za-dir.z],[bx,yb+1.0+dir.y,zb+dir.z],.045,"liso",0x15181b,{rough:.6});}}
  }

  // ---- baranda: tubos de acero con pasamanos; amarilla en los extremos del andén ----
  function baranda(x0,z0,x1,z1,y,col=0xb7bec2,solido=true){
    const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.2));
    bar([x0,y+1.05,z0],[x1,y+1.05,z1],.03,"acero",col,{metal:.6,rough:.35});bar([x0,y+.55,z0],[x1,y+.55,z1],.02,"acero",col,{metal:.6});
    for(let i=0;i<=n;i++){const t=i/n;bar([x0+(x1-x0)*t,y,z0+(z1-z0)*t],[x0+(x1-x0)*t,y+1.05,z0+(z1-z0)*t],.025,"acero",col,{metal:.6});}
    if(solido)choque(Math.min(x0,x1)-.05,y,Math.min(z0,z1)-.05,Math.max(x0,x1)+.05,y+1.1,Math.max(z0,z1)+.05);
  }
  // reticulado blanco de la pasarela (vigas Warren a cada costado)
  function reticulado(x0,x1,z,y,saltos){
    const H=1.25,n=Math.round((x1-x0)/2),W=0xeef0ee;
    bar([x0,y+H,z],[x1,y+H,z],.07,"liso",W,{rough:.4});bar([x0,y+.05,z],[x1,y+.05,z],.08,"liso",W,{rough:.4});
    for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n,m=(a+b)/2;
      if(saltos.some(s=>m>s[0]&&m<s[1]))continue;
      bar([a,y+.05,z],[m,y+H,z],.045,"liso",W,{rough:.4});bar([m,y+H,z],[b,y+.05,z],.045,"liso",W,{rough:.4});}
    let a=x0;for(const s of[...saltos,[x1,x1]]){if(s[0]>a)choque(a,y,z-.1,s[0],y+1.3,z+.1);a=s[1];}
  }

  // ======================= MEZANINA (-6,85) =======================
  function mezanina(){
    const F=MEZ,T=MEZ+MZ.h,{x0,x1,z0,z1}=MZ;
    // piso de granito en cuatro paños alrededor del atrio
    const pisos=[[x0,z0,x1,HO.z0],[x0,HO.z1,x1,z1],[HO.x1,HO.z0,x1,HO.z1],[x0,HO.z0,HO.x0,HO.z1]];
    for(const p of pisos){caja2(p[0],F-.35,p[1],p[2],F,p[3],"granito",0xffffff,{rough:.55});choque(p[0],F-.35,p[1],p[2],F,p[3]);}
    // losa de techo y vigas de hormigón muy marcadas, cada 6 m
    caja2(x0-.4,T,z0-.4,x1+.4,T+.5,z1+.4,"hormigon",0x7c8186);
    for(let z=z0+3;z<z1;z+=6)caja2(x0,T-.9,z-.3,x1,T,z+.3,"hormigon",0x8f9497);
    caja2(x0,T-.9,(z0+z1)/2-.3,x1,T,(z0+z1)/2+.3,"hormigon",0x8f9497);
    for(let z=z0+6;z<z1-1;z+=6)for(const x of[42,50,58])box(x,T-.95,z,1.6,.06,.5,"liso",0xfff4dc,{em:.9}); // luminarias entre vigas
    // muros de paneles beige con franja azul; zócalo de granito
    const pm=material("panel",0xffffff,{rough:.6});
    muro(x0,z1,x0,z0,F,MZ.h,pm,2.4,2.4);muro(x1,z0,x1,z1,F,MZ.h,pm,2.4,2.4);
    muro(x0,z0,x1,z0,F,MZ.h,pm,2.4,2.4);muro(x1,z1,x0,z1,F,MZ.h,pm,2.4,2.4);
    choque(x0,T,z0,x1,T+.5,z1); // techo
    choque(x0-.5,F,z0,x0,T,z1);choque(x1,F,z0,x1+.5,T,z1);choque(x0,F,z0-.5,x1,T,z0);choque(x0,F,z1,x1,T,z1+.5);
    for(const [a,b,c,d] of[[x0+.06,z0,x0+.12,z1],[x1-.12,z0,x1-.06,z1],[x0,z0+.06,x1,z0+.12],[x0,z1-.12,x1,z1-.06]])caja2(a,F,b,c,F+.25,d,"granito",0x6f6a62);
    // fila de columnas
    for(let z=z0+9;z<z1-3;z+=12)if(z<HO.z0-1||z>HO.z1+1){box(52,F,z,.7,MZ.h-.9,.7,"hormigon",0x9b9fa2,{solido:true});box(52,F,z,.74,.25,.74,"granito",0x6f6a62);}
    // boletería: caseta de vidrio con mesón (la radio de Rubén va aquí en el paso 3)
    const bx=55,bz=-64;caja2(bx-3,F,bz-2.2,bx+3,F+1.05,bz+2.2,"panel",0xffffff,{solido:true});
    caja2(bx-3.05,F+1.05,bz-2.25,bx+3.05,F+1.15,bz+2.25,"acero",0xc8c2b6,{metal:.3});
    for(const [a,b,c,d] of[[bx-3,bz-2.2,bx+3,bz-2.15],[bx-3,bz+2.15,bx+3,bz+2.2],[bx-3,bz-2.2,bx-2.95,bz+2.2]])
      caja2(a,F+1.15,b,c,F+2.6,d,"liso",0xa8cfd6,{op:.28,rough:.05,metal:.2,order:3});
    caja2(bx-3.05,F+2.6,bz-2.25,bx+3.05,F+2.75,bz+2.25,"acero",0x3b4248,{metal:.6});
    // línea de torniquetes en x = 49 (lado pagado al poniente, hacia la caja)
    for(let z=-82;z<=-46;z+=1.5){if(z>HO.z0-1&&z<HO.z1+1)continue;
      box(49,F,z,.9,1.0,.28,"acero",0xb9c0c4,{metal:.7,rough:.3});box(49,F+1.0,z,.92,.05,.3,"liso",0x8e2a2a,{rough:.4});
      bar([49.45,F+.85,z+.14],[49.45,F+.85,z+1.25],.03,"acero",0xd0d4d6,{metal:.8});}
    choque(48.5,F,-82.2,49.5,F+1.05,HO.z0-1);choque(48.5,F,HO.z1+1,49.5,F+1.05,-45.8);
    // locales comerciales en el muro oriente: frentes con cortina metálica (se llenan en el paso 3)
    for(const zc of[-84,-78,-72,-54,-48]){
      caja2(x1-.3,F,zc-2.6,x1-.05,F+3.2,zc+2.6,"liso",0x2c3136,{metal:.4,rough:.5});
      for(let k=0;k<12;k++)box(x1-.32,F+.4+k*.22,zc,.04,.12,5,"acero",0x8d959a,{metal:.7,rough:.35});
      caja2(x1-.35,F+3.2,zc-2.7,x1-.05,F+3.6,zc+2.7,"liso",0x1d3f72,{rough:.4});}
    // accesos reales sellados: escaleras a los pabellones A (norte) y B (sur) con escombro; salida a la explanada soldada
    for(const [za,zb] of[[-87.6,-80],[-40.4,-46.5]]){const dir=Math.sign(zb-za);
      for(let i=0;i<10;i++)caja2(36.2,F+i*.36,za+dir*i*.65-(dir>0?0:.65),41.8,F+(i+1)*.36,za+dir*i*.65+(dir>0?.65:0),"granito",0xbab3a6);
      for(let k=0;k<9;k++){const r=box(37+Math.random()*4.6,F+2+Math.random()*1.6,za+dir*(2+Math.random()*4),rnd(.6,1.6),rnd(.4,1.1),rnd(.6,1.4),"hormigon",0x7d7a74);
        r.rotation.set(rnd(-.5,.5),rnd(0,3),rnd(-.5,.5));}
      choque(36,F,Math.min(za,zb),42,T,Math.max(za,zb));}
    caja2(x1-.25,F,-65,x1-.05,F+4,-59,"acero",0x5b5249,{metal:.55,rough:.7});
    for(let k=0;k<5;k++)box(x1-.28,F+.4+k*.8,-62,.03,.04,6,"liso",0x2a2420); // costuras de soldadura
    // atrio: baranda de vidrio alrededor del hueco de la caja
    for(const [a,b,c,d] of[[HO.x0+4.5,HO.z1,HO.x1,HO.z1],[HO.x1,HO.z0,HO.x1,HO.z1],[HO.x0,HO.z0,HO.x1,HO.z0]]){
      baranda(a,b,c,d,F,0xb7bec2,true);
      const L=Math.hypot(c-a,d-b),g=new THREE.BoxGeometry(c===a?.02:L,.9,c===a?L:.02);g.translate((a+c)/2,F+.5,(b+d)/2);add(g,"liso",0xa8cfd6,{op:.25,rough:.05,order:3});}
    // escotilla: pozo con escala de acero que sube a la plaza
    caja2(origin.x-.9,T,origin.z-.9,origin.x+.9,T+6.5,origin.z-.85,"hormigon",0x6c7074);caja2(origin.x-.9,T,origin.z+.85,origin.x+.9,T+6.5,origin.z+.9,"hormigon",0x6c7074);
    caja2(origin.x-.9,T,origin.z-.9,origin.x-.85,T+6.5,origin.z+.9,"hormigon",0x6c7074);caja2(origin.x+.85,T,origin.z-.9,origin.x+.9,T+6.5,origin.z+.9,"hormigon",0x6c7074);
    for(const dz of[-.25,.25])bar([origin.x+.7,F,origin.z+dz],[origin.x+.7,T+6.3,origin.z+dz],.03,"acero",0x6f7377,{metal:.7});
    for(let y=F+.3;y<T+6.3;y+=.3)bar([origin.x+.7,y,origin.z-.25],[origin.x+.7,y,origin.z+.25],.018,"acero",0x6f7377,{metal:.7});
    luz(origin.x,T+1,origin.z,0xcfd8e0,.7,8);
    luz(43,F+4.6,-80,0xfff0d0,1.1,26);luz(55,F+4.6,-76,0xfff0d0,1.0,26);luz(55,F+4.6,-50,0xfff0d0,1.0,26);luz(42,F+4.6,-52,0xfff0d0,.9,22);
  }

  // ======================= CAJA DE ESCALERAS (-6,85 → -17,3) =======================
  function caja(){
    const {x0,x1,z0,z1}=CJ,top=MEZ-.35;
    caja2(x0,DES-.35,z0,x1,DES,z1,"granito",0xffffff,{rough:.55});choque(x0,DES-.35,z0,x1,DES,z1);
    const pm=material("panel",0xffffff,{rough:.6}),hm=material("hormigon",0xa3a7a9,{rough:.85});
    // muros: paneles abajo, hormigón visto arriba (la caja es un gran pozo)
    muro(x1,z0,x1,z1,DES,top-DES,hm,3,3);muro(x0,z0,x1,z0,DES,top-DES,hm,3,3);muro(x1,z1,x0,z1,DES,top-DES,hm,3,3);
    muro(x0,z1,x0,GA.z1,DES,top-DES,hm,3,3);muro(x0,GA.z0,x0,z0,DES,top-DES,hm,3,3);muro(x0,GA.z1,x0,GA.z0,DES+GA.h,top-DES-GA.h,hm,3,3);
    muro(x1-.02,z0,x1-.02,z1,DES,3,pm,2.4,2.4);
    choque(x1,DES,z0,x1+.5,top,z1);choque(x0,DES,z0-.5,x1,top,z0);choque(x0,DES,z1,x1,top,z1+.5);
    choque(x0-.5,DES,z0,x0,top,GA.z0);choque(x0-.5,DES,GA.z1,x0,top,z1);choque(x0-.5,DES+GA.h,GA.z0,x0,top,GA.z1);
    // descanso intermedio a -12,1 (norte de la caja)
    caja2(HO.x0,ESC-.35,z0,45.5,ESC,-67.5,"granito",0xffffff);choque(HO.x0,ESC-.35,z0,45.5,ESC,-67.5);
    baranda(HO.x0,-67.5,39.5,-67.5,ESC,0xb7bec2,false);
    // tramo 1: mezanina → -12,1 (bajando al norte). Escalera fija al centro, mecánicas detenidas a los lados
    escalera(35,39.5,-58.5,MEZ,-67.5,ESC,[{x0:35.1,x1:36.3,tipo:"mec"},{x0:36.5,x1:38.0,tipo:"fija"},{x0:38.2,x1:39.4,tipo:"mec"}]);
    // tramo 2: -12,1 → descanso -17,3 (bajando al sur)
    escalera(40.5,45.5,-67.5,ESC,-58.5,DES,[{x0:40.6,x1:41.8,tipo:"mec"},{x0:42,x1:44,tipo:"fija"},{x0:44.2,x1:45.4,tipo:"mec"}]);
    // tabique entre tramos
    caja2(39.6,DES,-67.5,40.4,MEZ+1.1,-58.5,"hormigon",0xa3a7a9,{solido:true});
    // ductos de ventilación que bajan por la caja (aquí va la purificadora en el paso 3)
    for(const dx of[0,1.3])box(45.3-dx*0,DES,-51.5-dx,.9,top-DES,.9,"acero",0x8b9398,{metal:.55,rough:.45,solido:true});
    luz(40,MEZ-2,-64,0xfff0d0,1.0,22);luz(40,DES+3,-54,0xffe8c4,.9,18);
  }

  // ======================= GALERÍA DEL DESCANSO (-17,3) =======================
  function galeria(){
    const {x0,x1,z0,z1,h}=GA;
    caja2(x0,DES-.35,z0,x1,DES,z1,"granito",0xffffff,{rough:.55});choque(x0,DES-.35,z0,x1,DES,z1);
    caja2(x0,DES+h,z0-.3,x1,DES+h+.4,z1+.3,"hormigon",0x7c8186);
    const pm=material("panel",0xffffff,{rough:.6});
    muro(x1,z0,x0,z0,DES,h,pm,2.4,2.4);muro(x0,z1,x1,z1,DES,h,pm,2.4,2.4);
    choque(x0,DES,z0-.4,x1,DES+h,z0);choque(x0,DES,z1,x1,DES+h,z1+.4);
    for(let x=x0+2;x<x1;x+=4)box(x,DES+h-.06,(z0+z1)/2,.5,.05,2.4,"liso",0xfff4dc,{em:.9});
    baranda(BV.xe,PA.z1,BV.xe,z1,DES); // borde sobre el andén oriente
    luz(27,DES+2.4,(z0+z1)/2,0xfff0d0,.8,16);
  }

  // ======================= ANDENES (-21,3) =======================
  function andenes(){
    const {z0,z1}=BV,L=z1-z0;
    // pisos de los andenes (de la vía al muro) y foso de vías
    for(const [a,b] of[[BV.xo,VI.x0],[VI.x1,BV.xe]]){caja2(a,VIA,z0,b,AND,z1,"granito",0xffffff,{rough:.5});choque(a,VIA,z0,b,AND,z1);}
    for(const [a,b] of[[VI.x0,VI.x0+.6],[VI.x1-.6,VI.x1]])caja2(a,AND-.001,z0,b,AND+.004,z1,"liso",0xf0eee8,{rough:.4}); // canto blanco
    for(const [a,b] of[[VI.x0-.6,VI.x0],[VI.x1,VI.x1+.6]])caja2(a,AND,z0,b,AND+.006,z1,"goma",0xffffff,{rough:.6}); // línea táctil
    caja2(TU.x0,VIA-.4,z0-TU.largo,TU.x1,VIA,z1+TU.largo,"riel",0xffffff,{rough:.95});choque(TU.x0,VIA-.4,z0-TU.largo,TU.x1,VIA,z1+TU.largo);
    for(const xc of[5,9]){ // dos vías: rieles y durmientes
      for(const dx of[-.72,.72])caja2(xc+dx-.04,VIA,z0-TU.largo,xc+dx+.04,VIA+.17,z1+TU.largo,"acero",0x5b5650,{metal:.85,rough:.35});
      for(let z=z0-TU.largo+.3;z<z1+TU.largo;z+=.75)box(xc,VIA,z,2.3,.1,.26,"hormigon",0x6f6d68);}
    caja2(VI.x0+.2,VIA,z0,VI.x0+.45,VIA+.9,z1,"hormigon",0x4c4c4a); // muretes bajo el canto
    caja2(VI.x1-.45,VIA,z0,VI.x1-.2,VIA+.9,z1,"hormigon",0x4c4c4a);
    // muros: mosaico abajo, lamas arriba; friso con el nombre
    const mm=matMosaico();
    muro(BV.xo,z1,BV.xo,z0,AND,3.5,mm,4);muro(BV.xe,z0,BV.xe,PA.z0,AND,3.5,mm,4);muro(BV.xe,GA.z1,BV.xe,z1,AND,3.5,mm,4);
    muro(BV.xe,PA.z0,BV.xe,GA.z1,AND,DES-AND,mm,4);
    const lm=material("lamas",0xffffff,{rough:.32,metal:.7});
    muro(BV.xo,z1,BV.xo,z0,AND+3.5,BV.yr-AND-3.5,lm,2,2);muro(BV.xe,z0,BV.xe,PA.z0,AND+3.5,BV.yr-AND-3.5,lm,2,2);
    muro(BV.xe,GA.z1,BV.xe,z1,AND+3.5,BV.yr-AND-3.5,lm,2,2);muro(BV.xe,PA.z0,BV.xe,GA.z1,DES+GA.h,BV.yr-DES-GA.h,lm,2,2);
    choque(BV.xo-.5,VIA,z0,BV.xo,-10.5,z1);choque(BV.xe,VIA,z0,BV.xe+.5,-10.5,PA.z0);choque(BV.xe,VIA,GA.z1,BV.xe+.5,-10.5,z1);
    choque(BV.xe,DES+GA.h,PA.z0,BV.xe+.5,-10.5,GA.z1);choque(BV.xo,-10.9,z0,BV.xe,-10.4,z1); // techo de la bóvedachoque(BV.xe,VIA,PA.z0,BV.xe+.5,DES,GA.z1);
    const nm=matNombre();
    for(let z=z0+12;z<z1-6;z+=24)for(const [x,s] of[[BV.xo+.02,1],[BV.xe-.02,-1]]){
      if(s<0&&z>PA.z0-4&&z<GA.z1+4)continue;
      const g=new THREE.PlaneGeometry(4,.5);g.rotateY(s*Math.PI/2);g.translate(x,AND+3.0,z);const m=new THREE.Mesh(g,nm);group.add(m);}
    // canal de luz continuo sobre el mosaico (luminaria lineal de la estación)
    for(const [x,s] of[[BV.xo+.18,1],[BV.xe-.18,-1]]){caja2(x-.18,AND+3.55,z0,x+.18,AND+3.75,z1,"acero",0x8d959a,{metal:.6});
      caja2(x-.12+s*.05,AND+3.5,z0,x+.12+s*.05,AND+3.56,z1,"liso",0xfff6e0,{em:1.1,vivo:true});}
    // bóveda de lamas plateadas y filas de focos redondos
    boveda(BV.cx,BV.yr,BV.rx,BV.ry,z0,z1,"lamas",0xffffff);
    for(let z=z0+3;z<z1;z+=6)for(const a of[.55,1.25,1.9,2.6]){
      const x=BV.cx+Math.cos(a)*(BV.rx-.05),y=BV.yr+Math.sin(a)*(BV.ry-.05);
      const g=new THREE.CylinderGeometry(.16,.16,.04,10);g.rotateZ(a-Math.PI/2);g.translate(x,y,z);add(g,"liso",0xfff8e8,{em:1.3});}
    // tapas de los extremos con los portales a los túneles
    tapa(z0,1,"lamas",0xffffff);tapa(z1,-1,"lamas",0xffffff);
    // túneles: hormigón oscuro, terminan en derrumbe
    for(const [a,b,fin] of[[z0-TU.largo,z0,z0-TU.largo],[z1,z1+TU.largo,z1+TU.largo]]){
      const hm=material("hormigon",0x5d6164,{rough:.92});
      muro(TU.x0,b,TU.x0,a,VIA,3.2,hm,3,3);muro(TU.x1,a,TU.x1,b,VIA,3.2,hm,3,3);
      boveda((TU.x0+TU.x1)/2,VIA+3.2,(TU.x1-TU.x0)/2,2.2,a,b,"hormigon",0x5d6164,16);
      choque(TU.x0-.4,VIA,a,TU.x0,VIA+5.4,b);choque(TU.x1,VIA,a,TU.x1+.4,VIA+5.4,b);
      for(let k=0;k<14;k++){const r=box(rnd(TU.x0+.4,TU.x1-.4),VIA+rnd(0,2.6),fin+(fin<z0?rnd(0,3):-rnd(0,3)),rnd(.8,2.2),rnd(.6,1.6),rnd(.8,2),"hormigon",0x6d6a64);r.rotation.set(rnd(-.6,.6),rnd(0,3),rnd(-.6,.6));}
      choque(TU.x0,VIA,fin<z0?fin-.5:fin-1.5,TU.x1,VIA+5.4,fin<z0?fin+1.5:fin+.5);
      const l=luz((TU.x0+TU.x1)/2,VIA+2.5,(a+b)/2,0xff9a4a,.7,16);parpadeo.push({l,b:l.intensity,ph:a});}
    // barandas amarillas al final de cada andén
    for(const z of[z0+.6,z1-.6]){baranda(BV.xo,z,VI.x0-.7,z,AND,0xe2b62a);baranda(VI.x1+.7,z,BV.xe,z,AND,0xe2b62a);}
    // bancas amarillas pegadas al muro
    for(let z=z0+18;z<z1-10;z+=16)for(const x of[BV.xo+.45,BV.xe-.45]){if(x>10&&z>PA.z0-8&&z<PA.z1+8)continue;
      box(x,AND+.42,z,.45,.06,2.4,"liso",0xe2b62a,{rough:.45});box(x,AND,z-1,.1,.42,.1,"acero",0x555b60);box(x,AND,z+1,.1,.42,.1,"acero",0x555b60);}
    // luces: pocas y repartidas, el resto lo da el canal emisivo
    for(let z=z0+14;z<z1;z+=32){luz(BV.xo+3,AND+3.2,z,0xfff0d4,1.0,24);luz(BV.xe-3,AND+3.2,z+13,0xfff0d4,1.0,24);}
  }

  // ======================= PASARELA (-17,3) =======================
  function pasarela(){
    const {x0,x1,z0,z1}=PA;
    caja2(x0,DES-.35,z0,x1,DES,z1,"granito",0xffffff,{rough:.55});choque(x0,DES-.35,z0,x1,DES,z1);
    caja2(x0,DES-.9,z0+.2,x1,DES-.35,z1-.2,"liso",0xe8eae8,{rough:.5});
    const sE=[13,17],sO=[-3.6,.4];
    reticulado(x0,x1,z0,DES,[]);reticulado(x0,x1,z1,DES,[sO,sE]);
    caja2(x0-.05,DES,z0,x0,DES+1.3,z1,"liso",0xeef0ee);
    // escaleras de la pasarela a cada andén (bajan al sur)
    escalera(sE[0],sE[1],z1,DES,z1+6.2,AND,[{x0:sE[0]+.1,x1:sE[1]-.1,tipo:"fija"}]);
    escalera(sO[0],sO[1],z1,DES,z1+6.2,AND,[{x0:sO[0]+.1,x1:sO[1]-.1,tipo:"fija"}]);
    for(const s of[sE,sO])for(const x of s){bar([x,DES+1,z1],[x,AND+1,z1+6.2],.03,"acero",0xb7bec2,{metal:.6});
      const zc=z1+3.1;const g=new THREE.BoxGeometry(.06,.9,6.6);g.rotateX(Math.atan2(DES-AND,6.2));g.translate(x,(DES+AND)/2+.45,zc);add(g,"liso",0xeef0ee);}
    luz(7,DES+2.6,(z0+z1)/2,0xfff0d4,.9,18);
  }

  function update(dt){
    if(!built)return;animT+=dt;
    if(st&&typeof st.y==="number")zone=st.y>MEZ-1.5?"base":st.y>DES-1.5?"mezz":"platform";
    for(const p of parpadeo)p.l.intensity=p.b*(.75+.25*Math.sin(animT*7+p.ph)*Math.sin(animT*2.3));
  }
  function build(){
    if(built)return;built=true;
    mezanina();caja();galeria();andenes();pasarela();
    if(typeof METRO_ACABADO!=="undefined")METRO_ACABADO.unir(THREE,group,new Set());
  }
  const ir=(k)=>()=>{respawnAt(...llegadas[k]);if(st)st.invuln=2;zone=k==="calle"?"surface":k;};
  return {
    real:true,origin,levels,llegadas,build,update,
    enterBase:ir("base"),enterMezz:ir("base"),enterPlatform:ir("platform"),exit:ir("calle"),
    setSurfaceZone(){zone="surface";},dispose(){for(const v of M.values())v&&v.dispose&&v.dispose();M.clear();built=false;},
    get zone(){return zone;},
    // puntos de E propios de esta base (escenas.js les pone fn)
    puntos(){return [
      {id:"salir",x:origin.x,y:MEZ+.3,z:origin.z,r:2.6,height:2.5,color:0xe8be74,txt:"Subir por la escotilla · Superficie"},
      {id:"banco",x:38,y:DES+.4,z:-52,r:3,txt:"Banco de trabajo · Crafteo",propia:true}
    ];},
    // planta para el minimapa: rectángulos [x0,z0,x1,z1,nivel]
    planta:[[MZ.x0,MZ.z0,MZ.x1,MZ.z1,"base"],[CJ.x0,CJ.z0,CJ.x1,CJ.z1,"mezz"],[GA.x0,GA.z0,GA.x1,GA.z1,"mezz"],[PA.x0,PA.z0,PA.x1,PA.z1,"mezz"],
      [BV.xo,BV.z0,VI.x0,BV.z1,"platform"],[VI.x1,BV.z0,BV.xe,BV.z1,"platform"],[CJ.x0,CJ.z0,CJ.x1,CJ.z1,"base"]]
  };
};

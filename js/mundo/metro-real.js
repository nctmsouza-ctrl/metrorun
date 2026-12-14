/* Metrorunners · mundo/metro-real.js — PM-01 dentro de la estación real Plaza de Maipú (Línea 5), a escala.
   Fuente principal: corte AA' de Mobil Arquitectos (1:500, 9,7 px/m) + fotos de la estación (obra 2010 y actuales).
   Recorrido real: escotilla → mezanina -6,85 (boletería, torniquetes, locales) → caja de escaleras con TRES tramos
   (escalera fija al centro y dos mecánicas) y dos descansos → nivel -17,3 → gran caja excavada (40 m de ancho) donde
   llegan los andenes: pasarela sobre las vías y escaleras mecánicas perpendiculares a la vía bajan a cada andén -21,3.
   Desde la caja sigue al sur el túnel oval de andenes (mosaico abajo, cornisa con luz, bóveda de lamas) y al norte el
   túnel de la línea. Vías norte-sur bajo Av. Pajaritos. Misma interfaz que createMetroBase (?pm01=viejo vuelve). */
"use strict";
window.createMetroReal=function({THREE,group,respawnAt,st,addCollider}){
  // ---- cotas (y = cara superior del piso) ----
  const MEZ=-6.85,DES=-17.3,AND=-21.3,VIA=AND-1.1,BAJ=-19.3;
  const D1=MEZ-(MEZ-DES)/3,D2=MEZ-2*(MEZ-DES)/3;          // descansos de la caja: -10,33 y -13,82
  const levels={base:MEZ,mezz:DES,platform:AND};
  const origin={x:44,z:-46,floor:MEZ};                     // escotilla de la plaza, junto al pabellón B
  // ---- planta (x este, z sur), en metros del juego ----
  const MZ={x0:34.6,x1:62,z0:-88,z1:-40,h:5.85};           // mezanina
  const CJ={x0:34.6,x1:46,z0:-72,z1:-45};                   // caja de escaleras (bajo los pabellones)
  const HO={x0:34.6,x1:46,z0:-72,z1:-50};                     // atrio abierto sobre la caja
  const HA={x0:-6.1,x1:34.6,z0:-72,z1:-48,techo:-12};       // gran caja de andenes
  const FO={x0:6.6,x1:14};                                  // foso de vías (ejes 8,5 y 12,1)
  const AW={x0:1.8,x1:FO.x0},AE={x0:FO.x1,x1:19.3};         // andenes poniente y oriente
  const NO={x1:26.9};                                       // nivel oriente -17,3 (con salas debajo) desde x 26,9
  const PA={x0:AW.x0,x1:NO.x1,z0:-66,z1:-62};               // pasarela sobre las vías
  const EM={z0:-54.5,z1:-49};                               // escaleras perpendiculares dentro de la caja
  const OV={cx:10.55,yc:AND+3.4,rx:13,ry:4.6,z0:HA.z1,z1:62}; // túnel oval de andenes
  const TU={x0:6.2,x1:14.4,largo:24};                       // túneles de vía en los extremos
  const llegadas={base:[origin.x,MEZ+.46,origin.z-2,Math.PI],mezz:[30,DES+.46,-60,Math.PI/2],
    platform:[16.5,AND+.46,-40,Math.PI],calle:[44,.02,-52.4,Math.PI]}; // calle: donde está la escotilla en la superficie (metro-superficie.js)
  let built=false,zone="surface",animT=0;
  const M=new Map(),Y=new THREE.Vector3(0,1,0),parpadeo=[];
  // ---- texturas pintadas a escala (cada una cubre PASO metros) ----
  const PASO={peldano:.3,granito:2,lamas:2,moteado:1.5,panel:2.4,hormigon:3,metal:1.5,acero:1.5,riel:2,goma:1,huella:.3};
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
      g.fillStyle="rgba(70,66,60,.45)";for(let k=0;k< s;k+=64){g.fillRect(k,0,1.5,s);g.fillRect(0,k,s,1.5);}
    });
    else if(kind==="lamas")t=lienzo(256,64,(g,w,h)=>{ // lamas plateadas a lo largo del túnel: 2 m = 14 lamas
      for(let i=0;i<14;i++){const x=i*w/14,gr=g.createLinearGradient(x,0,x+w/14,0);
        gr.addColorStop(0,"#6d757c");gr.addColorStop(.18,"#c9d0d5");gr.addColorStop(.6,"#aab2b8");gr.addColorStop(1,"#545b62");
        g.fillStyle=gr;g.fillRect(x,0,w/14,h);}
      for(let i=0;i<400;i++){g.fillStyle="rgba(0,0,0,.05)";g.fillRect(rnd(0,w),rnd(0,h),1,rnd(2,8));}
    });
    else if(kind==="moteado")t=lienzo(256,256,(g,s)=>{ // mosaico gris claro moteado de negro (arcos y portales)
      g.fillStyle="#d9dcdf";g.fillRect(0,0,s,s);
      for(let y=0;y< s;y+=8)for(let x=0;x< s;x+=8){const r=Math.random(),v=r<.18?40:r<.32?120:r<.5?175:225;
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
      for(let y=4;y< s;y+=10)for(let x=4;x< s;x+=10){g.beginPath();g.arc(x+1,y+1,2.6,0,6.3);g.fill();}
    });
    else if(kind==="peldano")t=lienzo(64,64,(g,s)=>{ // peldaño de escalera mecánica: estrías finas
      g.fillStyle="#3c4146";g.fillRect(0,0,s,s);g.fillStyle="#7d858b";for(let x=0;x< s;x+=4)g.fillRect(x,0,2,s);
    });
    else if(kind==="huella")t=lienzo(64,64,(g,s)=>{ // huella de escalera fija: goma gris con nervios
      g.fillStyle="#85827c";g.fillRect(0,0,s,s);g.fillStyle="#65625d";for(let x=0;x< s;x+=8)g.fillRect(x,0,3,s);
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
    for(let i=0;i< p.count;i++){const e=E[Math.floor(i/n)];uv.setXY(i,(p[get[e[0]]](i)+(e[0]==="x"?x:e[0]==="z"?z:y))/paso,(p[get[e[1]]](i)+(e[1]==="y"?y+h/2:e[1]==="x"?x:z))/paso);}
    g.translate(x,y+h/2,z);
    if(o.rotY){g.translate(-x,0,-z);g.rotateY(o.rotY);g.translate(x,0,z);}
    if(o.solido&&addCollider)addCollider(x,y,z,w,h,d);
    return add(g,kind,color,o);
  }
  // pieza de Blender (modelos/prop_<id>.glb), igual que en metro-base.js: frente hacia +z con giro 0; col = [ancho, alto, fondo] de lo que choca
  const pieza=(id,x,y,z,giro=0,col,esc=1)=>{
    if(col&&addCollider)addCollider(x,y,z,col[0],col[1],col[2]);
    if(typeof SIN_DIBUJO!=="undefined"&&SIN_DIBUJO||typeof hasModel!=="function"||!hasModel("prop_"+id))return;
    const m=new THREE.Mesh(glbGeometry("prop_"+id),matPiel(glbGeometry("prop_"+id),false,1.5));
    m.position.set(x,y,z);m.rotation.y=giro;m.scale.setScalar(esc);m.name="prop_"+id;group.add(conLOD(m));
  };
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
    for(let i=0;i< uv.count;i++)uv.setXY(i,uv.getX(i)*L/uRep,vRep?uv.getY(i)*h/vRep:uv.getY(i));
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

  // ---- arco de elipse extruido a lo largo de z (normales hacia el eje). uvFr: v = fracción del arco (mosaico de una pieza) ----
  function boveda(cx,yc,rx,ry,z0,z1,kind,color,seg,desde,hasta,o={}){
    const pos=[],uv=[],idx=[],nz=Math.max(2,Math.ceil((z1-z0)/4)),pts=[];let arco=0;
    for(let i=0;i<=seg;i++){const a=desde+(hasta-desde)*i/seg,x=cx+Math.cos(a)*rx,y=yc+Math.sin(a)*ry;
      if(i)arco+=Math.hypot(x-pts[i-1][0],y-pts[i-1][1]);pts.push([x,y,arco]);}
    const P=PASO[kind]||2;
    for(let j=0;j<=nz;j++){const z=z0+(z1-z0)*j/nz;for(const p of pts){pos.push(p[0],p[1],z);
      uv.push(o.uvFr?z/(o.uRep||4):p[2]/P,o.uvFr?p[2]/arco:z/P);}}
    const R=seg+1;for(let j=0;j< nz;j++)for(let i=0;i< seg;i++){const a=j*R+i,b=a+1,c=a+R,d=c+1;idx.push(a,c,b,b,c,d);}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const n=g.attributes.normal;
    for(let i=0;i< n.count;i++){const px=pos[i*3]-cx,py=pos[i*3+1]-yc;if(n.getX(i)*px+n.getY(i)*py>0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));}
    if(o.mat){const m=new THREE.Mesh(g,o.mat);o.mat.side=THREE.DoubleSide;m.userData.une=true;group.add(m);return m;}
    return add(g,kind,color,{rough:o.rough??.35,metal:o.metal??.65,side:true});
  }
  const angY=(y)=>Math.asin(Math.max(-1,Math.min(1,(y-OV.yc)/OV.ry)));   // ángulo del óvalo a una altura (lado oriente)
  const xOv=(y,lado)=>OV.cx+lado*OV.rx*Math.cos(angY(y));                // x del muro del túnel a esa altura
  // muro plano en z con un vano: contorno exterior y agujero como listas de [x,y]
  function muroVano(z,exterior,vano,kind,color,o={}){
    const s=new THREE.Shape(exterior.map(p=>new THREE.Vector2(p[0],p[1])));
    if(vano)s.holes.push(new THREE.Path(vano.map(p=>new THREE.Vector2(p[0],p[1]))));
    const g=new THREE.ShapeGeometry(s,1),uv=g.attributes.uv,p=g.attributes.position,P=PASO[kind]||2;
    for(let i=0;i< uv.count;i++)uv.setXY(i,p.getX(i)/P,p.getY(i)/P);
    g.translate(0,0,z);return add(g,kind,color,{rough:o.rough??.8,side:true});
  }
  // contorno del túnel oval (andenes): de andén poniente, por la bóveda, a andén oriente; luego el foso
  function perfilOval(n=40){
    const a0=Math.PI-angY(AND),a1=angY(AND),pts=[[AW.x0,AND]];
    for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;pts.push([OV.cx+Math.cos(a)*OV.rx,OV.yc+Math.sin(a)*OV.ry]);}
    pts.push([AE.x1,AND],[FO.x1,AND],[FO.x1,VIA],[FO.x0,VIA],[FO.x0,AND]);return pts;
  }
  // vano en arco del túnel de vía (portal)
  function perfilTunel(){const hc=(TU.x0+TU.x1)/2,hx=(TU.x1-TU.x0)/2,hy=VIA+3.2,pts=[[TU.x0,VIA],[TU.x1,VIA],[TU.x1,hy]];
    for(let i=1;i<16;i++){const a=Math.PI*i/16;pts.push([hc+Math.cos(a)*hx,hy+Math.sin(a)*2.2]);}pts.push([TU.x0,hy]);return pts;}
  // marco de mosaico moteado siguiendo un contorno (lista de puntos), pegado a un muro en z
  function marco(z,pts,ancho,mira){
    for(let i=0;i< pts.length-1;i++){const [x0,y0]=pts[i],[x1,y1]=pts[i+1],L=Math.hypot(x1-x0,y1-y0);if(L<.05)continue;
      const g=new THREE.BoxGeometry(L+ancho*.22,ancho,.14);g.rotateZ(Math.atan2(y1-y0,x1-x0));g.translate((x0+x1)/2,(y0+y1)/2,z+mira*.07);
      const uv=g.attributes.uv;for(let k=0;k< uv.count;k++)uv.setXY(k,uv.getX(k)*L/1.5,uv.getY(k)*ancho/1.5);add(g,"moteado",0xffffff,{rough:.45});}
  }

  // ---- escalera: corre a lo largo de eje ("z" o "x") entre (sa,ya) y (sb,yb). Un carril por tipo, como en el corte AA':
  //      {c0,c1,tipo:"mec"} una mecánica contra el muro · {c0,c1,tipo:"fija",desc:largo del descanso} ancha, narices amarillas.
  //      o.cierra: llena hasta el piso de abajo · o.relleno: franjas contra el muro · o.parapetos: costados abiertos
  function escalera(eje,sa,ya,sb,yb,carriles,o={}){
    if(ya< yb)[sa,ya,sb,yb]=[sb,yb,sa,ya];                                    // siempre se arma de arriba hacia abajo
    const EX=eje==="x",u=Math.sign(sb-sa),run=Math.abs(sb-sa),piso=yb,bajo=o.cierra?{piso}:{};
    const B=(cA,cB,s0,s1,y0,h,kind,col,q)=>EX?box((s0+s1)/2,y0,(cA+cB)/2,Math.abs(s1-s0),h,cB-cA,kind,col,q):box((cA+cB)/2,y0,(s0+s1)/2,cB-cA,h,Math.abs(s1-s0),kind,col,q);
    const C=(cA,cB,s0,s1,y0,y1)=>EX?choque(Math.min(s0,s1),y0,cA,Math.max(s0,s1),y1,cB):choque(cA,y0,Math.min(s0,s1),cB,y1,Math.max(s0,s1));
    const P=(c,s,y)=>EX?[s,y,c]:[c,y,s],recta=[[sa,ya],[sb,yb]];
    // choque angosto que sigue una ruta: que no se atraviesen barandas ni parapetos
    const valla=(c,esp,ruta,alto)=>{for(let i=0;i< ruta.length-1;i++){const [s0,y0]=ruta[i],[s1,y1]=ruta[i+1],n=Math.max(1,Math.ceil(Math.abs(y1-y0)/.5));
      for(let k=0;k< n;k++){const yA=y0+(y1-y0)*k/n,yB=y0+(y1-y0)*(k+1)/n;C(c-esp/2,c+esp/2,s0+(s1-s0)*k/n,s0+(s1-s0)*(k+1)/n,Math.min(yA,yB)-.2,Math.max(yA,yB)+alto);}}};
    // pasamanos doble de acero con pies, horizontal en las puntas
    const pasamanos=(c,ruta,pies)=>{const R=[[ruta[0][0]-u*.3,ya],...ruta,[sb+u*.3,yb]];
      for(const h of[.95,.68])for(let i=0;i< R.length-1;i++)bar(P(c,R[i][0],R[i][1]+h),P(c,R[i+1][0],R[i+1][1]+h),.024,"acero",0xc8ced2,{metal:.7,rough:.3});
      for(const q of[R[0],R[R.length-1]])bar(P(c,q[0],q[1]+(pies?0:.68)),P(c,q[0],q[1]+.95),.024,"acero",0xc8ced2,{metal:.7,rough:.3});
      if(pies)for(let i=0;i< ruta.length-1;i++){const [s0,y0]=ruta[i],[s1,y1]=ruta[i+1],n=Math.max(1,Math.round(Math.abs(s1-s0)/1.4));
        for(let k=0;k< n;k++){const s=s0+(s1-s0)*(k+.5)/n,y=y0+(y1-y0)*(k+.5)/n;bar(P(c,s,y-.18),P(c,s,y+.95),.022,"acero",0x9aa1a6,{metal:.7,rough:.35});}}};
    for(const c of carriles){
      const mec=c.tipo==="mec",cm=(c.c0+c.c1)/2,an=c.c1-c.c0,d=c.desc||0,ym=(ya+yb)/2;
      const ruta=d?[[sa,ya],[sa+u*(run-d)/2,ym],[sa+u*(run+d)/2,ym],[sb,yb]]:recta;
      if(!mec)B(c.c0,c.c1,sa,sa-u*.06,ya+.001,.008,"liso",0xd8b21c,{});           // nariz del piso de arriba
      for(let i=0;i< ruta.length-1;i++){
        const [s0,y0]=ruta[i],[s1,y1]=ruta[i+1],n=y0===y1?1:Math.round((y0-y1)/.182),ds=(s1-s0)/n,dy=(y0-y1)/n;
        for(let k=0;k< n;k++){const top=y0-dy*(k+1),a=s0+ds*k,b=a+ds;
          if(k< n-1||i< ruta.length-2||y0===y1)B(c.c0,c.c1,a,b,top-.17,.17,mec?"peldano":"huella",0xffffff,{rough:mec?.5:.8,metal:mec?.5:0});
          C(mec?c.c0-.15:c.c0,mec?c.c1+.15:c.c1,a,b,o.cierra?piso:top-.36,top);
          if(k< n-1||i< ruta.length-2)B(c.c0,c.c1,b-u*(mec?.03:.06),b+u*.004,top-.03,.034,"liso",0xd8b21c,{});} // nariz amarilla
      }
      perfil(EX,cm,ruta,-.36,-.2,mec?an+.26:an,"hormigon",0x9a9a96,bajo);
      if(!mec){
        if(an>3){pasamanos(cm,ruta,true);valla(cm,.06,ruta,.95);}
        for(const b of c.muros||[])pasamanos(b,ruta,false);
        continue;}
      for(const [s,y,e] of[[sa,ya,-u],[sb,yb,u]])B(c.c0,c.c1,s,s+e,y+.001,.012,"acero",0x9aa1a6,{metal:.75,rough:.3}); // placas de peine
      const F=1,largo=[[sa-u*F,ya],[sa,ya],[sb,yb],[sb+u*F,yb]];
      for(const lado of[-1,1]){const cb=lado<0?c.c0-.07:c.c1+.07;
        perfil(EX,cb,[[sa-u*F,ya],[sa,ya]],0,.2,.12,"acero",0xc3c9cd,{metal:.75,rough:.25});
        perfil(EX,cb,recta,-.36,.2,.12,"acero",0xc3c9cd,{metal:.75,rough:.25,...bajo});                 // zócalo inox
        perfil(EX,cb,[[sb,yb],[sb+u*F,yb]],0,.2,.12,"acero",0xc3c9cd,{metal:.75,rough:.25});
        perfil(EX,cb,largo,.2,.94,.025,"liso",0xa9cfd4,{op:.3,rough:.05,metal:.2,order:3});              // vidrio
        const pts=[],R=.38,arco=(s0,y0,e,sube)=>{for(let k=0;k<=8;k++){const t=(sube?k:8-k)/8*Math.PI;pts.push([s0+e*Math.sin(t)*R*.6,y0+.6-Math.cos(t)*R]);}};
        arco(sa-u*F,ya,-u,true);pts.push([sa-u*.12,ya+.98],[sa+u*.12,ya+.98-.12*(ya-yb)/run],[sb-u*.12,yb+.98+.12*(ya-yb)/run],[sb+u*.12,yb+.98]);arco(sb+u*F,yb,u,false);
        add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([s,y])=>new THREE.Vector3(...P(cb,s,y))),false,"centripetal"),90,.04,6,false),"liso",0x141618,{rough:.6}); // pasamanos negro
        valla(cb,.12,largo,1);
      }
    }
    for(const [a,b] of o.relleno||[]){perfil(EX,(a+b)/2,recta,-.36,.2,b-a,"acero",0xaab0b4,{metal:.6,rough:.4,...bajo});valla((a+b)/2,b-a,recta,1);}
    for(const p of o.parapetos||[]){const ruta=p.ruta||recta;perfil(EX,p.c,ruta,-.36,.85,.15,"hormigon",0xc4c6c4,{rough:.8,...bajo});
      for(let i=0;i< ruta.length-1;i++)bar(P(p.c,ruta[i][0],ruta[i][1]+.95),P(p.c,ruta[i+1][0],ruta[i+1][1]+.95),.03,"acero",0xc8ced2,{metal:.7,rough:.3});
      valla(p.c,.15,ruta,1);}
  }
  // franja vertical que sigue una ruta (s,y) entre y+lo y y+hi, con espesor esp, centrada en c (eje transversal)
  function perfil(EX,c,ruta,lo,hi,esp,kind,col,o){
    const pos=[],idx=[],n=ruta.length,h=esp/2,paso=PASO[kind]||2,uv=[];
    for(const side of[-h,h])for(const [s,y] of ruta)for(const dy of[lo,hi]){const Y=o.piso==null?y+dy:dy===lo?o.piso:Math.max(o.piso,y+dy);pos.push(EX?[s,Y,c+side]:[c+side,Y,s]);uv.push([s/paso,Y/paso]);}
    const V=(si,i,t)=>si*n*2+i*2+t;
    for(let i=0;i< n-1;i++){
      idx.push(V(0,i,0),V(0,i+1,0),V(0,i+1,1),V(0,i,0),V(0,i+1,1),V(0,i,1));   // cara 1
      idx.push(V(1,i,0),V(1,i+1,1),V(1,i+1,0),V(1,i,0),V(1,i,1),V(1,i+1,1));   // cara 2
      idx.push(V(0,i,1),V(0,i+1,1),V(1,i+1,1),V(0,i,1),V(1,i+1,1),V(1,i,1));   // canto superior
      idx.push(V(0,i,0),V(1,i+1,0),V(0,i+1,0),V(0,i,0),V(1,i,0),V(1,i+1,0));   // canto inferior
    }
    for(const i of[0,n-1])idx.push(V(0,i,0),V(1,i,0),V(1,i,1),V(0,i,0),V(1,i,1),V(0,i,1)); // tapas
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos.flat(),3));
    g.setAttribute("uv",new THREE.Float32BufferAttribute(uv.flat(),2));g.setIndex(idx);g.computeVertexNormals();
    return add(g,kind,col,{...o,side:true});
  }
  // trozo de cascote girado sobre su propio centro (y = centro)
  function piedra(x,y,z,w,h,d,col){const g=new THREE.BoxGeometry(w,h,d);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rnd(-.7,.7),rnd(0,3),rnd(-.7,.7))));g.translate(x,y,z);
    const uv=g.attributes.uv;for(let k=0;k< uv.count;k++)uv.setXY(k,uv.getX(k)*w/3,uv.getY(k)*h/3);return add(g,"hormigon",col,{rough:.95});}
  // ---- derrumbe: donde no hay datos del interior real, techo caído (losa inclinada, cascote, fierros, polvo) ----
  function derrumbe(x0,x1,z0,z1,y,alto,lado,muros=[]){ // muros: x de parapetos que el cascote no debe cruzar · // lado: dirección hacia donde cae la pila ("x+","x-","z+","z-")
    const w=x1-x0,d=z1-z0,EXd=lado[0]==="x",sg=lado[1]==="+"?1:-1,f1=rnd(0,6),f2=rnd(0,6);
    // talud: alto contra el muro, muere en el piso por el frente y por los costados; todo el cascote se apoya en él
    const talud=(x,z)=>{const t=EXd?(sg>0?x-x0:x1-x)/w:(sg>0?z-z0:z1-z)/d,c=EXd?(z-z0)/d:(x-x0)/w;
      const borde=Math.min(1,Math.min(c,1-c)*4.5),n=.12*Math.sin(x*2.1+f1)*Math.sin(z*1.7+f2);
      return Math.max(0,Math.min(1,(1-t)*1.08+n*(1-t)))**1.15*alto*Math.sqrt(borde);};
    const nx=Math.ceil(w/.45),nz=Math.ceil(d/.45),pos=[],uv=[],idx=[],V=[];
    for(let b=0;b<=nz;b++)for(let a=0;a<=nx;a++){const x=x0+w*a/nx,z=z0+d*b/nz,h=talud(x,z);V.push([x,y+(h>.05?h+rnd(-.12,.12):-.03),z]);}
    for(let b=0;b< nz;b++)for(let a=0;a< nx;a++){const q=b*(nx+1)+a;for(const k of[q,q+nx+1,q+1,q+1,q+nx+1,q+nx+2]){idx.push(pos.length/3);pos.push(...V[k]);uv.push(V[k][0]/3,V[k][2]/3);}} // caras planas
    const g0=new THREE.BufferGeometry();g0.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g0.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
    g0.setIndex(idx);g0.computeVertexNormals();add(g0,"hormigon",0x6a6661,{rough:.97});
    for(let k=0;k< Math.round(w*d*2.6);k++){const x=rnd(x0+.3,x1-.3),z=rnd(z0+.3,z1-.3),h=talud(x,z);if(h>alto-.7||muros.some(m=>Math.abs(x-m)<.95))continue;
      const q=h< .5?rnd(.15,.45):rnd(.3,1);piedra(x,y+h+q*.08,z,q*rnd(.9,1.6),q*rnd(.5,.9),q*rnd(.8,1.3),[0x8a8680,0x9a968f,0x716d68][k%3]);}
    // losas del techo tumbadas sobre el talud, con la misma pendiente
    const ang=Math.atan2(alto,EXd?w:d);
    for(const [t,c] of(EXd?d:w)>5?[[.42,.3],[.55,.68]]:[[.45,.5]]){const x=EXd?(sg>0?x0+t*w:x1-t*w):x0+c*w,z=EXd?z0+c*d:(sg>0?z0+t*d:z1-t*d),m=2.3,g=new THREE.BoxGeometry(m,.24,m*.8);
      g.rotateY(rnd(-.4,.4));if(EXd)g.rotateZ(-sg*ang);else g.rotateX(sg*ang);g.translate(x,y+talud(x,z)+.1,z);add(g,"hormigon",0xa09c95,{rough:.9});
      for(let k=0;k<4;k++){const e=rnd(-.8,.8),a=EXd?[x+sg*.9,y+talud(x+sg*.9,z)+.15,z+e]:[x+e,y+talud(x,z+sg*.9)+.15,z+sg*.9];bar(a,[a[0]+rnd(-.2,.2)+(EXd?sg*.5:0),a[1]+rnd(.05,.4),a[2]+rnd(-.2,.2)+(EXd?0:sg*.5)],.012,"liso",0x5a3a26,{rough:.8});}}
    // choque escalonado que sigue la pendiente (no se trepa: cada escalón > paso)
    for(let i=0;i<4;i++){const t0=i/4,t1=(i+1)/4,h=alto*(1-t0);
      if(EXd){const a=sg>0?x0+t0*w:x1-t1*w,b=sg>0?x0+t1*w:x1-t0*w;choque(a,y,z0,b,y+Math.max(h,1.2),z1);}
      else{const a=sg>0?z0+t0*d:z1-t1*d,b=sg>0?z0+t1*d:z1-t0*d;choque(x0,y,a,x1,y+Math.max(h,1.2),b);}}
    const l=luz((x0+x1)/2,y+alto+.5,(z0+z1)/2,0xffb070,.5,10);parpadeo.push({l,b:l.intensity,ph:x0});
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
    for(let i=0;i< n;i++){const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n,m=(a+b)/2;
      if(saltos.some(s=>m>s[0]&&m< s[1]))continue;
      bar([a,y+.05,z],[m,y+H,z],.045,"liso",W,{rough:.4});bar([m,y+H,z],[b,y+.05,z],.045,"liso",W,{rough:.4});}
    let a=x0;for(const s of[...saltos,[x1,x1]]){if(s[0]>a)choque(a,y,z-.1,s[0],y+1.3,z+.1);a=s[1];}
  }


  // ======================= MEZANINA (-6,85) =======================
  function mezanina(){
    const F=MEZ,T=MEZ+MZ.h,{x0,x1,z0,z1}=MZ;
    const pisos=[[x0,z0,x1,HO.z0],[x0,HO.z1,x1,z1],[HO.x1,HO.z0,x1,HO.z1],[x0,HO.z0,HO.x0,HO.z1]];
    for(const p of pisos){if(p[2]-p[0]< .01)continue;caja2(p[0],F-.35,p[1],p[2],F,p[3],"granito",0xffffff,{rough:.55});choque(p[0],F-.35,p[1],p[2],F,p[3]);}
    caja2(x0-.4,T,z0-.4,x1+.4,T+.5,z1+.4,"hormigon",0x7c8186);choque(x0,T,z0,x1,T+.5,z1);
    for(let z=z0+3;z< z1;z+=6)caja2(x0,T-.9,z-.3,x1,T,z+.3,"hormigon",0x8f9497);           // vigas muy marcadas
    caja2(48.7,T-.9,z0,49.3,T,z1,"hormigon",0x8f9497);
    for(let z=z0+6;z< z1-1;z+=6)for(const x of[42,55,59])box(x,T-.95,z,1.6,.06,.5,"liso",0xfff4dc,{em:.9});
    // muros: panel nervado claro con franjas verticales azules (como el vestíbulo real); zócalo de granito oscuro
    const pm=material("panel",0xffffff,{rough:.6});
    muro(x0,z1,x0,z0,F,MZ.h,pm,2.4,2.4);muro(x1,z0,x1,z1,F,MZ.h,pm,2.4,2.4);muro(x0,z0,x1,z0,F,MZ.h,pm,2.4,2.4);muro(x1,z1,x0,z1,F,MZ.h,pm,2.4,2.4);
    choque(x0-.5,F,z0,x0,T,z1);choque(x1,F,z0,x1+.5,T,z1);choque(x0,F,z0-.5,x1,T,z0);choque(x0,F,z1,x1,T,z1+.5);
    for(const [a,b,c,d] of[[x0+.06,z0,x0+.12,z1],[x1-.12,z0,x1-.06,z1],[x0,z0+.06,x1,z0+.12],[x0,z1-.12,x1,z1-.06]])caja2(a,F,b,c,F+.3,d,"liso",0x2a2b2d,{rough:.3});
    for(let z=z0+9;z< z1-3;z+=12)if(z< HO.z0-1||z>HO.z1+1){box(52,F,z,.7,MZ.h-.9,.7,"hormigon",0x9b9fa2,{solido:true});box(52,F,z,.74,.3,.74,"liso",0x2a2b2d);}
    // boletería
    const bx=55,bz=-64;caja2(bx-3,F,bz-2.2,bx+3,F+1.05,bz+2.2,"panel",0xffffff,{solido:true});
    caja2(bx-3.05,F+1.05,bz-2.25,bx+3.05,F+1.15,bz+2.25,"acero",0xc8c2b6,{metal:.3});
    for(const [a,b,c,d] of[[bx-3,bz-2.2,bx+3,bz-2.15],[bx-3,bz+2.15,bx+3,bz+2.2],[bx-3,bz-2.2,bx-2.95,bz+2.2]])
      caja2(a,F+1.15,b,c,F+2.6,d,"liso",0xa8cfd6,{op:.28,rough:.05,metal:.2,order:3});
    caja2(bx-3.05,F+2.6,bz-2.25,bx+3.05,F+2.75,bz+2.25,"acero",0x3b4248,{metal:.6});
    // radio de la guardia contra el costado sur de la boletería, y Rubén al lado, de cara al paso de los torniquetes (ruben-vista.js; el servidor solo conoce sus choques)
    pieza("radio",bx,F,bz+2.65,0,[1.8,.82,.72]);pieza("bitacora",bx+.62,F+.7425,bz+2.75,-.2,null,.75);pieza("silla",bx-.1,F,bz+3.4,Math.PI);
    const ux=bx+1.36,uz=bz+2.91;if(typeof RUBEN!=="undefined")RUBEN.pone(group,ux,F,uz,Math.atan2(ux-48,uz+58));
    if(addCollider)addCollider(ux,F,uz,.5,1.6,.5);
    // torniquetes en x = 49 (lado pagado al poniente, hacia la caja)
    for(let z=-84;z<=-44;z+=1.5){
      box(49,F,z,.9,1.0,.28,"acero",0xb9c0c4,{metal:.7,rough:.3});box(49,F+1.0,z,.92,.05,.3,"liso",0x8e2a2a,{rough:.4});
      bar([49.45,F+.85,z+.14],[49.45,F+.85,z+1.25],.03,"acero",0xd0d4d6,{metal:.8});}
    choque(48.5,F,-84.2,49.5,F+1.05,-61);choque(48.5,F,-59,49.5,F+1.05,-43.8);  // paso libre frente a la boletería
    // locales con cortina metálica en el muro oriente
    for(const zc of[-84,-78,-72,-54,-48]){
      caja2(x1-.3,F,zc-2.6,x1-.05,F+3.2,zc+2.6,"liso",0x2c3136,{metal:.4,rough:.5});
      for(let k=0;k<12;k++)box(x1-.32,F+.4+k*.22,zc,.04,.12,5,"acero",0x8d959a,{metal:.7,rough:.35});
      caja2(x1-.35,F+3.2,zc-2.7,x1-.05,F+3.6,zc+2.7,"liso",0x1d3f72,{rough:.4});}
    // accesos reales: las escaleras que bajan de los pabellones A (norte) y B (sur) llegan aquí; arriba están tapadas por el derrumbe
    for(const [sa,sb] of[[-87,-79.9],[-40.6,-46.4]]){const h=Math.abs(sa-sb)*Math.tan(.54);
      escalera("z",sa,F+h,sb,F,[{c0:36.2,c1:41.6,tipo:"fija"}],{cierra:true,parapetos:[{c:36.12},{c:41.68}]});}
    caja2(x1-.25,F,-65,x1-.05,F+4,-59,"acero",0x5b5249,{metal:.55,rough:.7});
    for(let k=0;k<5;k++)box(x1-.28,F+.4+k*.8,-62,.03,.04,6,"liso",0x2a2420);
    // atrio: baranda de vidrio alrededor del hueco (abierta solo donde arranca el tramo 1)
    for(const [a,b,c,d] of[[40.4,HO.z1,HO.x1,HO.z1],[HO.x1,HO.z0,HO.x1,HO.z1],[HO.x0,HO.z0,HO.x1,HO.z0]]){
      baranda(a,b,c,d,F,0xb7bec2,true);
      const L=Math.hypot(c-a,d-b),g=new THREE.BoxGeometry(c===a?.02:L,.9,c===a?L:.02);g.translate((a+c)/2,F+.5,(b+d)/2);add(g,"liso",0xa8cfd6,{op:.25,rough:.05,order:3});}
    // escotilla: pozo con escala que sube a la plaza
    for(const [a,b,c,d] of[[-.9,-.9,.9,-.85],[-.9,.85,.9,.9],[-.9,-.9,-.85,.9],[.85,-.9,.9,.9]])caja2(origin.x+a,T,origin.z+b,origin.x+c,T+6.5,origin.z+d,"hormigon",0x6c7074);
    for(const dz of[-.25,.25])bar([origin.x+.7,F,origin.z+dz],[origin.x+.7,T+6.3,origin.z+dz],.03,"acero",0x6f7377,{metal:.7});
    for(let y=F+.3;y< T+6.3;y+=.3)bar([origin.x+.7,y,origin.z-.25],[origin.x+.7,y,origin.z+.25],.018,"acero",0x6f7377,{metal:.7});
    luz(origin.x,T+1,origin.z,0xcfd8e0,.7,8);
    luz(43,F+4.6,-80,0xfff0d0,1.1,26);luz(55,F+4.6,-76,0xfff0d0,1.0,26);luz(55,F+4.6,-50,0xfff0d0,1.0,26);
  }

  // ======================= CAJA DE ESCALERAS: tres tramos (-6,85 → -10,33 → -13,82 → -17,3) =======================
  function caja(){
    const {x0,x1,z0,z1}=CJ,top=MEZ-.35,hm=material("hormigon",0xa3a7a9,{rough:.85}),pm=material("panel",0xffffff,{rough:.6});
    const A=[34.6,40.05],B=[40.55,46],run=(MEZ-D1)/Math.tan(Math.PI/6);           // 30°, 6,03 m por tramo
    const zN=-50-run;                                                         // -56,03
    // piso -17,3 al norte del tramo 3 y fondo bajo los tramos
    caja2(x0,DES-.35,z0,x1,DES,z1,"granito",0xffffff,{rough:.55});choque(x0,DES-.35,z0,x1,DES,zN);choque(B[0],DES-.35,zN,x1,DES,z1);
    // descanso 1 (-10,33) al norte, ancho completo; descanso 2 (-13,82) al sur, ancho completo
    caja2(HO.x0,D1-.35,zN-4.5,x1,D1,zN,"granito",0xffffff);choque(HO.x0,D1-.35,zN-4.5,x1,D1,zN);
    caja2(HO.x0,D2-.35,-50,x1,D2,z1,"granito",0xffffff);choque(HO.x0,D2-.35,-50,x1,D2,z1);
    baranda(HO.x0,zN-4.5,x1,zN-4.5,D1,0xb7bec2,true);
    // corte AA': fija de 3,9 m y una mecánica contra el muro exterior
    const cA=[{c0:34.85,c1:35.95,tipo:"mec"},{c0:36.1,c1:A[1],tipo:"fija",muros:[A[1]-.07]}],cB=[{c0:B[0],c1:44.5,tipo:"fija",muros:[B[0]+.07]},{c0:44.65,c1:45.75,tipo:"mec"}];
    const rA={relleno:[[34.6,34.72]]},rB={relleno:[[45.88,46]]};
    escalera("z",-50,MEZ,zN,D1,cA,rA);                    // tramo 1: baja al norte
    escalera("z",zN,D1,-50,D2,cB,rB);                     // tramo 2: vuelve al sur
    escalera("z",-50,D2,zN,DES,cA,{...rA,cierra:true});    // tramo 3: baja al norte, bajo el tramo 1
    caja2(40.05,DES,zN,40.55,MEZ+1.1,-50,"hormigon",0xb4b7b9,{solido:true});    // tabique entre tramos
    // muros: hormigón visto en el pozo, panel claro a la altura de la mano en cada nivel
    muro(x1,z0,x1,z1,DES,top-DES,hm,3,3);muro(x0,z0,x1,z0,DES,top-DES,hm,3,3);muro(x1,z1,x0,z1,DES,top-DES,hm,3,3);
    const xw=x0+.02;muro(xw,z1,xw,-56,DES,top-DES,hm,3,3);muro(xw,-66,xw,z0,DES,top-DES,hm,3,3);muro(xw,-56,xw,-66,DES+3.2,top-DES-3.2,hm,3,3);muro(xw,HO.z1,xw,HO.z0,top,.36,hm,3,3);
    for(const y of[DES,D1,D2])muro(x1-.02,z0,x1-.02,z1,y,2.6,pm,2.4,2.4);
    choque(x1,DES,z0,x1+.5,top,z1);choque(x0,DES,z0-.5,x1,top,z0);choque(x0,DES,z1,x1,top,z1+.5);
    choque(x0-.5,DES,z0,x0,top,-66);choque(x0-.5,DES,-56,x0,top,z1);choque(x0-.5,DES+3.2,-66,x0,top,-56);
    // ascensor en la esquina norte-oriente (pozo vidriado de mezanina a -17,3)
    caja2(42.6,DES,z0+.3,45.7,MEZ+2.7,z0+3.2,"liso",0x9cc4cc,{op:.25,rough:.05,metal:.3,order:3});choque(42.6,DES,z0+.3,45.7,MEZ+2.7,z0+3.2);
    for(const [x,z] of[[42.6,z0+.3],[45.7,z0+.3],[42.6,z0+3.2],[45.7,z0+3.2]])box(x,DES,z,.12,MEZ+2.72-DES,.12,"acero",0x9aa1a6,{metal:.7});
    for(const y of[DES,D1,D2,MEZ])box(44.15,y+2.6,z0+3.25,3.2,.12,.08,"acero",0x9aa1a6,{metal:.7});
    // ductos de ventilación (aquí va la purificadora)
    box(45.4,DES,-69.5+6,.9,MEZ+MZ.h-DES,.9,"acero",0x8b9398,{metal:.55,rough:.45,solido:true});
    luz(40,MEZ-2,-60,0xfff0d0,1.0,22);luz(40,D2+2.4,-49.5,0xfff0d0,.8,14);luz(40,DES+3,-64,0xffe8c4,.9,18);
  }

  // ======================= GRAN CAJA DE ANDENES (-21,3 / -19,3 / -17,3) =======================
  function hall(){
    const {x0,x1,z0,z1,techo}=HA,hm=material("hormigon",0xb3b5b4,{rough:.85}),pm=material("panel",0xffffff,{rough:.6}),mm=matMosaico();
    // pisos de andén dentro de la caja
    for(const [a,b] of[[AW.x0,AW.x1],[AE.x0,NO.x1]]){caja2(a,VIA,z0,b,AND,z1,"granito",0xffffff,{rough:.5});choque(a,VIA,z0,b,AND,z1);}
    // poniente: banda a -19,3 (sur) y bloque a -17,3 (norte, llegada de la pasarela)
    for(const [a,b,c,d] of[[x0,-59,AW.x0,EM.z0],[x0,EM.z1,AW.x0,z1],[x0,EM.z0,-1.9,EM.z1]]){caja2(a,VIA,b,c,BAJ,d,"hormigon",0x8f9396);choque(a,VIA,b,c,BAJ,d);}
    caja2(x0,BAJ-.02,-59,AW.x0,BAJ+.01,z1,"granito",0xffffff,{rough:.5});
    caja2(x0,VIA,z0,AW.x0,DES,-59,"hormigon",0x8f9396,{solido:true});caja2(x0,DES-.02,z0,AW.x0,DES+.01,-59,"granito",0xffffff,{rough:.5});
    const xm=AW.x0+.02,xp=NO.x1-.02,xh=x1-.02;muro(xm,z0,xm,-59,AND,DES-AND,mm,4);muro(xm,-59,xm,EM.z0,AND,BAJ-AND,mm,4);muro(xm,EM.z1,xm,z1,AND,BAJ-AND,mm,4);
    escalera("z",-59,DES,-59+(DES-BAJ)/Math.tan(.6),BAJ,[{c0:x0,c1:-2.35,tipo:"fija",muros:[x0+.07]}],{cierra:true,parapetos:[{c:-2.275}]}); // del bloque a la banda
    baranda(-1.9,EM.z0,AW.x0,EM.z0,BAJ);baranda(-1.9,EM.z1,AW.x0,EM.z1,BAJ);
    baranda(AW.x0,-59,AW.x0,EM.z0,BAJ);baranda(AW.x0,EM.z1,AW.x0,z1,BAJ);baranda(-2.2,-59,AW.x0,-59,DES,0xb7bec2,true);baranda(AW.x0,z0,AW.x0,PA.z0,DES);baranda(AW.x0,PA.z1,AW.x0,-59,DES);
    // oriente: nivel -17,3 con salas debajo (frente de panel con puertas de servicio)
    caja2(NO.x1,VIA,z0,x1,DES,z1,"hormigon",0x8f9396,{solido:true});caja2(NO.x1,DES-.02,z0,x1,DES+.01,z1,"granito",0xffffff,{rough:.5});
    muro(xp,z1,xp,EM.z1,AND,DES-AND,pm,2.4,2.4);muro(xp,EM.z0,xp,z0,AND,DES-AND,pm,2.4,2.4);
    for(const z of[-70,-67.5,-58,-56])caja2(NO.x1-.07,AND,z-.5,NO.x1-.01,AND+2.2,z+.5,"liso",0x40464b,{metal:.4});
    baranda(NO.x1,z0,NO.x1,PA.z0,DES);baranda(NO.x1,PA.z1,NO.x1,EM.z0,DES);baranda(NO.x1,EM.z1,NO.x1,z1,DES);
    // escaleras perpendiculares a la vía (como en el corte): oriente sube al este, poniente baja desde la banda
    const run=NO.x1-AE.x1,dm=1.3,ym=(AND+DES)/2,rO=[[NO.x1,DES],[NO.x1-(run-dm)/2,ym],[NO.x1-(run+dm)/2,ym],[AE.x1,AND]];
    escalera("x",NO.x1,DES,AE.x1,AND,[{c0:-54.3,c1:-53.2,tipo:"mec"},{c0:-53.05,c1:-49.15,tipo:"fija",desc:dm}],{cierra:true,parapetos:[{c:-49.075,ruta:rO}]});
    escalera("x",-1.9,BAJ,AW.x0,AND,[{c0:-54.25,c1:-53.15,tipo:"mec"},{c0:-53,c1:EM.z1,tipo:"fija",muros:[EM.z1-.07]}],{cierra:true,relleno:[[EM.z0,-54.38]]});
    // muros perimetrales de la caja (hormigón visto con panel abajo) y techo con vigas profundas
    muro(x0,z1,x0,z0,BAJ,techo-BAJ,hm,3,3);muro(xh,z0,xh,-66,DES,techo-DES,hm,3,3);muro(xh,-56,xh,z1,DES,techo-DES,hm,3,3);muro(xh,-66,xh,-56,DES+3.2,techo-DES-3.2,hm,3,3);
    choque(x0-.5,VIA,z0,x0,techo,z1);choque(x1,DES,z0,x1+.5,techo,-66);choque(x1,DES,-56,x1+.5,techo,z1);choque(x1,DES+3.2,-66,x1+.5,techo,-56);
    caja2(x0-.3,techo,z0-.3,x1+.3,techo+.6,z1+.3,"hormigon",0x8e9294);choque(x0,techo,z0,x1,techo+.6,z1);
    for(let x=x0+2;x< x1;x+=4.2)caja2(x-.35,techo-1.2,z0,x+.35,techo,z1,"hormigon",0xa0a3a4);
    for(let x=x0+4.1;x< x1-1;x+=4.2)for(let z=z0+3;z< z1;z+=6)box(x,techo-.08,z,.5,.06,1.6,"liso",0xfff6e2,{em:1});
    // muro norte con portal del túnel de la línea (hacia Del Sol); muro sur abierto al túnel oval de andenes
    const ext=[[x0,VIA-.5],[x1,VIA-.5],[x1,techo],[x0,techo]];
    muroVano(z0,ext,perfilTunel(),"hormigon",0xb3b5b4);marco(z0,perfilTunel().slice(1).concat([perfilTunel()[0]]),.9,1);
    const pv=perfilOval();muroVano(z1,ext,pv,"hormigon",0xb3b5b4);marco(z1,pv.slice(0,42),1.1,-1);
    choque(x0,VIA,z0-.4,TU.x0,techo,z0);choque(TU.x1,VIA,z0-.4,x1,techo,z0);choque(TU.x0,VIA+5.4,z0-.4,TU.x1,techo,z0);
    // mosaico en los costados del foso, bajo los andenes; canto blanco y línea táctil
    bordesAnden(z0,z1);
    // luces de la caja
    luz(10,techo-2,-68,0xfff4e0,1.1,28);luz(10,techo-2,-52,0xfff4e0,1.1,28);luz(30,DES+3,-60,0xfff0d0,.8,16);luz(-3,BAJ+3,-52,0xfff0d0,.7,14);
  }
  function bordesAnden(z0,z1){
    for(const [a,b] of[[AW.x1-.6,AW.x1],[AE.x0,AE.x0+.6]])caja2(a,AND,z0,b,AND+.004,z1,"liso",0xf0eee8,{rough:.4});
    for(const [a,b] of[[AW.x1-1.2,AW.x1-.6],[AE.x0+.6,AE.x0+1.2]])caja2(a,AND,z0,b,AND+.006,z1,"goma",0xffffff,{rough:.6});
    caja2(FO.x0,VIA-.4,z0,FO.x1,VIA,z1,"riel",0xffffff,{rough:.95});choque(FO.x0,VIA-.4,z0,FO.x1,VIA,z1);
    for(const xc of[8.5,12.1]){
      for(const dx of[-.72,.72])caja2(xc+dx-.04,VIA,z0,xc+dx+.04,VIA+.17,z1,"acero",0x5b5650,{metal:.85,rough:.35});
      for(let z=z0+.3;z< z1;z+=.75)box(xc,VIA,z,2.3,.1,.26,"hormigon",0x6f6d68);}
    caja2(FO.x0,VIA,z0,FO.x0+.25,AND-.05,z1,"hormigon",0x4c4c4a);caja2(FO.x1-.25,VIA,z0,FO.x1,AND-.05,z1,"hormigon",0x4c4c4a);
  }

  // ======================= PASARELA sobre las vías (-17,3) =======================
  function pasarela(){
    const {x0,x1,z0,z1}=PA;
    caja2(x0,DES-.35,z0,x1,DES,z1,"granito",0xffffff,{rough:.55});choque(x0,DES-.35,z0,x1,DES,z1);
    caja2(x0,DES-1.0,z0+.15,x1,DES-.35,z1-.15,"liso",0xe8eae8,{rough:.5});
    for(let x=x0+1;x< x1;x+=1.6)box(x,DES-1.04,(z0+z1)/2,.22,.04,.22,"liso",0xfff8e8,{em:1.3}); // fila de focos bajo la pasarela
    reticulado(x0,x1,z0,DES,[]);reticulado(x0,x1,z1,DES,[]);
    luz(10,DES+2.6,(z0+z1)/2,0xfff0d4,.9,18);
  }

  // ======================= TÚNEL OVAL DE ANDENES (sur de la caja) =======================
  function tunel(){
    const {cx,yc,rx,ry,z0,z1}=OV,aA=angY(AND),aT=angY(AND+3.2);
    for(const [a,b] of[[AW.x0,AW.x1],[AE.x0,AE.x1]]){caja2(a,VIA,z0,b,AND,z1,"granito",0xffffff,{rough:.5});choque(a,VIA,z0,b,AND,z1);}
    bordesAnden(z0,z1);
    // muros bajos curvos de mosaico (del andén a la cornisa), cornisa con canal de luz y bóveda de lamas
    const mm=matMosaico();
    boveda(cx,yc,rx,ry,z0,z1,"mos",0,8,Math.PI-aA,Math.PI-aT,{uvFr:true,mat:mm});
    boveda(cx,yc,rx,ry,z0,z1,"mos",0,8,aA,aT,{uvFr:true,mat:mm});
    for(const s of[-1,1]){const x=xOv(AND+3.2,s)-s*.25;
      caja2(x-.3,AND+3.15,z0,x+.3,AND+3.45,z1,"acero",0x2e5d4a,{metal:.4,rough:.5});               // cornisa verde oscura
      caja2(x-.18,AND+3.1,z0,x+.18,AND+3.16,z1,"liso",0xfff6e0,{em:1.15});}
    boveda(cx,yc,rx,ry,z0,z1,"lamas",0xffffff,36,aT,Math.PI-aT);
    for(let z=z0+4;z< z1;z+=6)for(const a of[.7,1.25,1.9,2.45]){const x=cx+Math.cos(a)*(rx-.05),y=yc+Math.sin(a)*(ry-.05);
      const g=new THREE.CylinderGeometry(.15,.15,.04,10);g.rotateZ(a-Math.PI/2);g.translate(x,y,z);add(g,"liso",0xfff8e8,{em:1.3});}
    for(const s of[-1,1])choque(s<0?AW.x0-.5:AE.x1,VIA,z0,s<0?AW.x0:AE.x1+.5,-11,z1);
    choque(AW.x0,-13.2,z0,AE.x1,-12.7,z1);
    // friso con el nombre (sobre el mosaico) y asientos amarillos de concha pegados al muro
    const nm=matNombre();
    for(let z=z0+14;z< z1-6;z+=24)for(const s of[-1,1]){const g=new THREE.PlaneGeometry(4,.5);g.rotateY(-s*Math.PI/2);g.translate(xOv(AND+2.9,s)-s*.04,AND+2.9,z);group.add(new THREE.Mesh(g,nm));}
    for(let z=z0+10;z< z1-8;z+=18)for(const s of[-1,1]){const x=(s<0?AW.x0:AE.x1)-s*.3;
      box(x,AND+.38,z,.06,.06,3.2,"acero",0x777d82,{metal:.6});
      for(let k=0;k<5;k++){const zz=z-1.3+k*.65;box(x-s*.18,AND+.42,zz,.4,.06,.46,"liso",0xe8b723,{rough:.4});box(x-s*.02,AND+.48,zz,.06,.38,.46,"liso",0xe8b723,{rough:.4});}}
    // fin sur: tapa con portal a la cola de maniobras
    const ext=[[AW.x0-6,VIA-.5],[AE.x1+6,VIA-.5],[AE.x1+6,-12],[AW.x0-6,-12]];
    muroVano(z1,ext,perfilTunel(),"lamas",0xffffff);marco(z1,perfilTunel().slice(1).concat([perfilTunel()[0]]),.9,-1);
    choque(AW.x0,VIA,z1,TU.x0,-11,z1+.4);choque(TU.x1,VIA,z1,AE.x1,-11,z1+.4);choque(TU.x0,VIA+5.4,z1,TU.x1,-11,z1+.4);
    for(const z of[z1-.6]){baranda(AW.x0,z,AW.x1-.7,z,AND,0xe2b62a);baranda(AE.x0+.7,z,AE.x1,z,AND,0xe2b62a);}
    for(let z=z0+16;z< z1;z+=30){luz(AW.x0+2.2,AND+3,z,0xfff0d4,1.0,24);luz(AE.x1-2.2,AND+3,z+15,0xfff0d4,1.0,24);}
  }

  // ======================= TÚNELES DE VÍA (norte: línea a Del Sol; sur: cola) =======================
  function tuneles(){
    const hm=material("hormigon",0x5d6164,{rough:.92});
    for(const [a,b,fin] of[[HA.z0-TU.largo,HA.z0,HA.z0-TU.largo],[OV.z1,OV.z1+TU.largo,OV.z1+TU.largo]]){
      caja2(TU.x0,VIA-.4,a,TU.x1,VIA,b,"riel",0xffffff,{rough:.95});choque(TU.x0,VIA-.4,a,TU.x1,VIA,b);
      for(const xc of[8.5,12.1])for(const dx of[-.72,.72])caja2(xc+dx-.04,VIA,a,xc+dx+.04,VIA+.17,b,"acero",0x5b5650,{metal:.85,rough:.35});
      muro(TU.x0,b,TU.x0,a,VIA,3.2,hm,3,3);muro(TU.x1,a,TU.x1,b,VIA,3.2,hm,3,3);
      boveda((TU.x0+TU.x1)/2,VIA+3.2,(TU.x1-TU.x0)/2,2.2,a,b,"hormigon",0x5d6164,16,0,Math.PI,{rough:.9,metal:0});
      choque(TU.x0-.4,VIA,a,TU.x0,VIA+5.4,b);choque(TU.x1,VIA,a,TU.x1+.4,VIA+5.4,b);
      const zf=fin< HA.z0?fin-.6:fin+.6;muro(TU.x0-.5,zf,TU.x1+.5,zf,VIA,5.6,hm,3,3);  // tapón del derrumbe (cierra el túnel)
      for(let k=0;k<34;k++){const hy=rnd(0,1)**1.6*5;piedra(rnd(TU.x0+.3+hy*.15,TU.x1-.3-hy*.15),VIA+hy,fin+(fin< HA.z0?rnd(0,3-hy*.5):-rnd(0,3-hy*.5)),rnd(.8,2.2),rnd(.6,1.6),rnd(.8,2),0x6d6a64);}
      choque(TU.x0,VIA,fin< HA.z0?fin-.5:fin-1.5,TU.x1,VIA+5.4,fin< HA.z0?fin+1.5:fin+.5);
      const l=luz((TU.x0+TU.x1)/2,VIA+2.5,(a+b)/2,0xff9a4a,.7,16);parpadeo.push({l,b:l.intensity,ph:a});}
  }

  function update(dt){
    if(!built)return;animT+=dt;
    if(st&&typeof st.y==="number")zone=st.y>MEZ-1.5?"base":st.y>DES-1.2?"mezz":"platform";
    if(zone==="base"&&typeof RUBEN!=="undefined")RUBEN.mueve(dt);
    for(const p of parpadeo)p.l.intensity=p.b*(.75+.25*Math.sin(animT*7+p.ph)*Math.sin(animT*2.3));
  }
  function build(){
    if(built)return;built=true;
    mezanina();caja();hall();pasarela();tunel();tuneles();
    // zonas sin datos del interior real: quedan derrumbadas
    derrumbe(-6.1,-1.6,-72,-66.5,DES,5.2,"z+");          // rincón nor-poniente del bloque -17,3
    derrumbe(MZ.x0,48,-88,-81,MEZ,5.4,"z+",[36.12,41.68]);             // extremo norte de la mezanina (bajo el pabellón A)
    derrumbe(34.7,43.1,-43.4,-40,MEZ,5.4,"z-",[36.12,41.68]);choque(35.4,MEZ,-41.8,42.4,MEZ+MZ.h,-40);   // escalera del pabellón B
    if(typeof METRO_ACABADO!=="undefined")METRO_ACABADO.unir(THREE,group,new Set());
  }
  const ir=(k)=>()=>{respawnAt(...llegadas[k]);if(st)st.invuln=2;zone=k==="calle"?"surface":k;};
  return {
    real:true,origin,levels,llegadas,build,update,
    enterBase:ir("base"),enterMezz:ir("mezz"),enterPlatform:ir("platform"),exit:ir("calle"),
    setSurfaceZone(){zone="surface";},dispose(){for(const v of M.values())v&&v.dispose&&v.dispose();M.clear();built=false;},
    get zone(){return zone;},
    puntos(){return [
      {id:"salir",x:origin.x,y:MEZ+.3,z:origin.z,r:2.6,height:2.5,color:0xe8be74,txt:"Subir por la escotilla · Superficie"},
      {id:"banco",x:30.5,y:DES+.4,z:-70,r:3,txt:"Banco de trabajo · Crafteo",propia:true}
    ];},
    planta:[[MZ.x0,MZ.z0,MZ.x1,MZ.z1,"base"],[CJ.x0,CJ.z0,CJ.x1,CJ.z1,"mezz"],[HA.x0,HA.z0,HA.x1,HA.z1,"mezz"],[PA.x0,PA.z0,PA.x1,PA.z1,"mezz"],
      [AW.x0,OV.z0,AW.x1,OV.z1,"platform"],[AE.x0,OV.z0,AE.x1,OV.z1,"platform"],[AW.x0,HA.z0,AW.x1,HA.z1,"platform"],[AE.x0,HA.z0,NO.x1,HA.z1,"platform"]]
  };
};

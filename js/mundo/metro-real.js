/* Metrorunners · mundo/metro-real.js — PM-01 dentro de la estación real Plaza de Maipú (Línea 5), a escala y saqueada.
   Fuentes: esquema oficial de Metro (niveles y qué va dónde), cortes AA' y CC' de Mobil Arquitectos (medidas) y fotos 2010–2020.
   Recorrido: escotilla → mezanina -6,85 (hall libre con la boletería al oriente, una línea de torniquetes al norte y otra al sur; las bajadas
   de la calle A y B se miran y están tapadas arriba, igual que el acceso C) → en cada zona pagada, bajada al -2 bajo la escalera de la calle →
   intermedio -12 con dos escaleras de espaldas → cambio de andén -17,3 → dos brazos sobre las vías → cuatro escaleras a los andenes -21,3.
   Lo que no tiene datos (fondos de la mezanina, puntas de los brazos, bocas de vía) está derrumbado. Misma interfaz que createMetroBase (?pm01=viejo vuelve). */
"use strict";
window.createMetroReal=function({THREE,group,respawnAt,st,addCollider}){
  // ---- cotas (y = cara superior del piso) ----
  const MEZ=-6.85,INT=-12,DES=-17.3,AND=-21.3,VIA=AND-1.1;
  const levels={base:MEZ,mezz:DES,platform:AND};
  const origin={x:46.1,z:-53.1,floor:MEZ};                 // escotilla: justo bajo la de la superficie (maipu-plaza-metro-accesos.js)
  // ---- planta (x este, z sur), en metros del juego ----
  const ZC=-64.5,AN=60;                                     // centro de la estación y medio largo de los andenes
  const MZ={x0:34.6,x1:62.2,z0:-107,z1:-25,h:6};            // mezanina
  const PIL0=ZC-42.5,PILP=8.5;                              // pilares: caen justo en las dos líneas de torniquetes
  const FO={x0:6.6,x1:14};                                  // foso de vías (ejes 8,5 y 12,1)
  const AW={x0:1.8,x1:FO.x0},AE={x0:FO.x1,x1:19.3};         // andenes poniente y oriente
  const OV={cx:10.55,yc:AND+3.4,rx:13,ry:4.6};              // túnel oval de andenes
  const TU={x0:6.2,x1:14.4,largo:14};                       // bocas de vía en los extremos
  const llegadas={base:[48.6,MEZ+.46,-55.6,-.5],mezz:[37,INT+.46,ZC,0],
    platform:[16.5,AND+.46,ZC,0],calle:[44,.02,-52.4,Math.PI]}; // calle: donde está la escotilla en la superficie
  let built=false,zone="surface",animT=0;
  const M=new Map(),Y=new THREE.Vector3(0,1,0),parpadeo=[];
  // ---- texturas pintadas a escala (cada una cubre PASO metros) ----
  const PASO={peldano:.3,granito:2,lamas:2,moteado:1.5,panel:4.8,negro:2.4,hormigon:3,metal:1.5,acero:1.5,riel:2,goma:1,huella:.3};
  const rnd=(a,b)=>a+Math.random()*(b-a);
  function lienzo(w,h,pinta){
    const c=document.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d");if(g)pinta(g,w,h);
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
  }
  function tex(kind){
    if(M.has("t:"+kind))return M.get("t:"+kind);
    let t;
    if(kind==="granito")t=lienzo(256,256,(g,s)=>{ // baldosa clara 50 cm con grano fino
      g.fillStyle="#a99c84";g.fillRect(0,0,s,s);
      for(let i=0;i<5000;i++){const v=rnd(125,195)|0;g.fillStyle=`rgba(${v},${v-9},${v-26},.35)`;g.fillRect(rnd(0,s),rnd(0,s),1.4,1.4);}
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
    else if(kind==="panel")t=lienzo(512,512,(g,s)=>{ // panel claro acanalado con franjas verticales azules (4,8 m)
      const n=16,w=s/n,C=["#c9bda6","#b3a58d","#d0c5af","#9b8e7b"];
      for(let i=0;i< n;i++){g.fillStyle=i===3||i===10||i===12?"#1c355f":C[(i*7)%4];g.fillRect(i*w,0,w+1,s);g.fillStyle="rgba(40,36,28,.35)";g.fillRect(i*w,0,1.2,s);
        for(let k=1;k<6;k++){g.fillStyle="rgba(0,0,0,.05)";g.fillRect(i*w+k*w/6,0,1,s);}}
      for(let i=0;i<60;i++){g.fillStyle=`rgba(50,40,28,${rnd(.02,.07)})`;g.fillRect(rnd(0,s),rnd(0,s*.6),rnd(1,5),rnd(30,160));}
    });
    else if(kind==="negro")t=lienzo(256,256,(g,s)=>{ // granito negro pulido en placas de 1,2 x 0,6 m
      g.fillStyle="#1d1e21";g.fillRect(0,0,s,s);
      for(let i=0;i<2600;i++){const v=rnd(20,78)|0;g.fillStyle=`rgba(${v},${v},${v+4},.5)`;g.fillRect(rnd(0,s),rnd(0,s),1.3,1.3);}
      g.fillStyle="#0a0b0c";for(let k=0;k<4;k++)g.fillRect(0,k*s/4,s,1.6);for(let k=0;k<2;k++)g.fillRect(k*s/2,0,1.6,s);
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
    const m=new THREE.MeshStandardMaterial(p);if(typeof TXSV!=="undefined")TXSV.mat(m,kind);M.set(k,m);return m;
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
  function luz(x,y,z,col=0xf3e4bd,i=1,dist=24){const l=new THREE.PointLight(col,i*.21,dist,1);l.position.set(x,y,z);group.add(l);return l;}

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
    const m=new THREE.MeshStandardMaterial({map:t,roughness:.38,metalness:.05});if(typeof TXSV!=="undefined")TXSV.mat(m,"mosaico");M.set("mosaico",m);return m;
  }
  // friso con el nombre original, chico y gastado (el único texto: es de la estación, no un cartel nuevo)
  function matNombre(v="azul"){
    const K="nombre:"+v;if(M.has(K))return M.get(K);
    const t=lienzo(512,64,(g,w,h)=>{g.fillStyle=v==="azul"?"#1d3f72":"#eceee9";g.fillRect(0,0,w,h);
      g.fillStyle=v==="azul"?"#f2f2ee":"#1f7a4a";g.font="700 34px Arial,Helvetica,sans-serif";g.textBaseline="middle";g.fillText("PLAZA DE MAIPÚ",18,h/2+2);
      for(let i=0;i<500;i++){g.fillStyle=`rgba(20,22,24,${rnd(.05,.3)})`;g.fillRect(rnd(0,w),rnd(0,h),rnd(1,4),rnd(1,3));}});
    t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;
    const m=new THREE.MeshStandardMaterial({map:t,roughness:.5});M.set(K,m);return m;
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
      const ruta=c.ruta||(d?[[sa,ya],[sa+u*(run-d)/2,ym],[sa+u*(run+d)/2,ym],[sb,yb]]:recta);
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
    for(const [a,b] of o.relleno||[]){perfil(EX,(a+b)/2,recta,-.36,.2,b-a,"liso",0x24426e,{rough:.55,...bajo});valla((a+b)/2,b-a,recta,1);}
    for(const p of o.parapetos||[]){const ruta=p.ruta||recta;perfil(EX,p.c,ruta,-.36,.85,.15,"liso",0x35598a,{rough:.6,...bajo});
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
  function derrumbe(x0,x1,z0,z1,y,alto,lado,muros=[],conLuz=true){const yb=typeof y==="function"?y:()=>y; // muros: x de parapetos que el cascote no debe cruzar · // lado: dirección hacia donde cae la pila ("x+","x-","z+","z-")
    const w=x1-x0,d=z1-z0,EXd=lado[0]==="x",sg=lado[1]==="+"?1:-1,f1=rnd(0,6),f2=rnd(0,6);
    // talud: alto contra el muro, muere en el piso por el frente y por los costados; todo el cascote se apoya en él
    const talud=(x,z)=>{const t=EXd?(sg>0?x-x0:x1-x)/w:(sg>0?z-z0:z1-z)/d,c=EXd?(z-z0)/d:(x-x0)/w;
      const borde=Math.min(1,Math.min(c,1-c)*4.5),n=.12*Math.sin(x*2.1+f1)*Math.sin(z*1.7+f2);
      return Math.max(0,Math.min(1,(1-t)*1.08+n*(1-t)))**1.15*alto*Math.sqrt(borde);};
    const nx=Math.ceil(w/.45),nz=Math.ceil(d/.45),pos=[],uv=[],idx=[],V=[];
    for(let b=0;b<=nz;b++)for(let a=0;a<=nx;a++){const x=x0+w*a/nx,z=z0+d*b/nz,h=talud(x,z);V.push([x,yb(x,z)+(h>.05?h+rnd(-.12,.12):-.03),z]);}
    for(let b=0;b< nz;b++)for(let a=0;a< nx;a++){const q=b*(nx+1)+a;for(const k of[q,q+nx+1,q+1,q+1,q+nx+1,q+nx+2]){idx.push(pos.length/3);pos.push(...V[k]);uv.push(V[k][0]/3,V[k][2]/3);}} // caras planas
    const g0=new THREE.BufferGeometry();g0.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g0.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
    g0.setIndex(idx);g0.computeVertexNormals();add(g0,"hormigon",0x6a6661,{rough:.97});
    for(let k=0;k< Math.round(w*d*2.6);k++){const x=rnd(x0+.3,x1-.3),z=rnd(z0+.3,z1-.3),h=talud(x,z);if(h>alto-.7||muros.some(m=>Math.abs(x-m)<.95))continue;
      const q=h< .5?rnd(.15,.45):rnd(.3,1);piedra(x,yb(x,z)+h+q*.08,z,q*rnd(.9,1.6),q*rnd(.5,.9),q*rnd(.8,1.3),[0x8a8680,0x9a968f,0x716d68][k%3]);}
    // losas del techo tumbadas sobre el talud, con la misma pendiente
    const ang=Math.atan2(alto,EXd?w:d);
    for(const [t,c] of(EXd?d:w)>5?[[.42,.3],[.55,.68]]:[[.45,.5]]){const x=EXd?(sg>0?x0+t*w:x1-t*w):x0+c*w,z=EXd?z0+c*d:(sg>0?z0+t*d:z1-t*d),m=2.3,g=new THREE.BoxGeometry(m,.24,m*.8);
      g.rotateY(rnd(-.4,.4));if(EXd)g.rotateZ(-sg*ang);else g.rotateX(sg*ang);g.translate(x,yb(x,z)+talud(x,z)+.1,z);add(g,"hormigon",0xa09c95,{rough:.9});
      for(let k=0;k<4;k++){const e=rnd(-.8,.8),a=EXd?[x+sg*.9,yb(x+sg*.9,z)+talud(x+sg*.9,z)+.15,z+e]:[x+e,yb(x,z+sg*.9)+talud(x,z+sg*.9)+.15,z+sg*.9];bar(a,[a[0]+rnd(-.2,.2)+(EXd?sg*.5:0),a[1]+rnd(.05,.4),a[2]+rnd(-.2,.2)+(EXd?0:sg*.5)],.012,"liso",0x5a3a26,{rough:.8});}}
    // choque escalonado que sigue la pendiente (no se trepa: cada escalón > paso)
    for(let i=0;i<4;i++){const t0=i/4,t1=(i+1)/4,h=alto*(1-t0);
      if(EXd){const a=sg>0?x0+t0*w:x1-t1*w,b=sg>0?x0+t1*w:x1-t0*w;choque(a,yb(a,z0),z0,b,yb(a,z0)+Math.max(h,1.2),z1);}
      else{const a=sg>0?z0+t0*d:z1-t1*d,b=sg>0?z0+t1*d:z1-t0*d;choque(x0,Math.min(yb(x0,a),yb(x0,b)),a,x1,Math.max(yb(x0,a),yb(x0,b))+Math.max(h,1.2),b);}}
    if(conLuz){const l=luz((x0+x1)/2,yb(x0,z0)+alto+.5,(z0+z1)/2,0xffb070,.5,10);parpadeo.push({l,b:l.intensity,ph:x0});}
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

  // ======================= AYUDAS DE LA ESTACIÓN =======================
  // la estación es simétrica respecto de ZC: s = -1 al norte (acceso A), s = 1 al sur (acceso B); k = metros desde el centro
  const Z=(s,k)=>ZC+s*k;
  const cajaK=(s,x0,y0,kA,x1,y1,kB,kind,col,o)=>{const a=Z(s,kA),b=Z(s,kB);return caja2(x0,y0,Math.min(a,b),x1,y1,Math.max(a,b),kind,col,o);};
  const choqueK=(s,x0,y0,kA,x1,y1,kB)=>{const a=Z(s,kA),b=Z(s,kB);choque(x0,y0,Math.min(a,b),x1,y1,Math.max(a,b));};
  const losa=(x0,z0,x1,z1,y)=>{caja2(x0,y-.35,z0,x1,y,z1,"granito",0xffffff,{rough:.55});choque(x0,y-.35,z0,x1,y,z1);};
  // terminación real: granito negro abajo, repisa de hormigón y panel claro con franjas azules arriba
  function pared(x0,z0,x1,z1,y0,y1,hn=2.75){
    const n=material("negro",0xffffff,{rough:.25,metal:.1}),p=material("panel",0xffffff,{rough:.55}),yn=Math.min(y1,y0+hn);
    muro(x0,z0,x1,z1,y0,yn-y0,n,2.4,2.4);if(yn>=y1)return;
    muro(x0,z0,x1,z1,yn,y1-yn,p,4.8,4.8);
    const ex=x0===x1?.12:0,ez=z0===z1?.12:0;
    caja2(Math.min(x0,x1)-ex,yn,Math.min(z0,z1)-ez,Math.max(x0,x1)+ex,yn+.2,Math.max(z0,z1)+ez,"hormigon",0xc9c8c2,{rough:.8});
  }
  // baranda de acero con vidrio
  function vidriada(x0,z0,x1,z1,y){
    baranda(x0,z0,x1,z1,y);const L=Math.hypot(x1-x0,z1-z0),g=new THREE.BoxGeometry(x0===x1?.02:L,.86,x0===x1?L:.02);
    g.translate((x0+x1)/2,y+.5,(z0+z1)/2);add(g,"liso",0xa8cfd6,{op:.22,rough:.05,order:3});
  }
  // muro en x constante con un vano: contornos como listas de [z,y]
  function muroVanoX(x,exterior,vano,kind,color,o={}){
    const s=new THREE.Shape(exterior.map(p=>new THREE.Vector2(p[0],p[1])));s.holes.push(new THREE.Path(vano.map(p=>new THREE.Vector2(p[0],p[1]))));
    const g=new THREE.ShapeGeometry(s,1),uv=g.attributes.uv,p=g.attributes.position,P=PASO[kind]||2;
    for(let i=0;i< uv.count;i++)uv.setXY(i,p.getX(i)/P,p.getY(i)/P);
    g.rotateY(-Math.PI/2);g.translate(x,0,0);return add(g,kind,color,{rough:o.rough??.6,side:true});
  }
  // papeles y boletos tirados: una sola malla por zona
  function papeles(x0,z0,x1,z1,y,n){
    const pos=[],uv=[],idx=[];
    for(let i=0;i< n;i++){const x=rnd(x0,x1),z=rnd(z0,z1),a=rnd(0,6.3),w=rnd(.05,.12),h=rnd(.08,.17),c=Math.cos(a),s=Math.sin(a),b=pos.length/3,yy=y+.008+rnd(0,.012);
      for(const [u,v] of[[-w,-h],[-w,h],[w,h],[w,-h]]){pos.push(x+u*c-v*s,yy,z+u*s+v*c);uv.push(0,0);}
      idx.push(b,b+1,b+2,b,b+2,b+3);}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
    g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    add(g,"liso",0xb9b4a4,{rough:.95,side:true});
  }
  // basura suelta: vidrio molido, cajas rotas y bolsas (sin choque, no pasa de 25 cm)
  function basura(x0,z0,x1,z1,y,n){
    for(let i=0;i< n;i++){const x=rnd(x0,x1),z=rnd(z0,z1),t=i%4;
      if(t===0)for(let k=0;k<6;k++)box(x+rnd(-.5,.5),y,z+rnd(-.5,.5),rnd(.03,.1),.012,rnd(.03,.1),"liso",0x9fc3c9,{rough:.1,metal:.3,rotY:rnd(0,3)});
      else if(t===1)box(x,y,z,rnd(.3,.5),rnd(.04,.2),rnd(.25,.4),"liso",0x8a6f4c,{rough:.95,rotY:rnd(0,3)});
      else if(t===2)box(x,y,z,rnd(.2,.35),rnd(.12,.22),rnd(.2,.3),"liso",0x23262a,{rough:.6,rotY:rnd(0,3)});
      else piedra(x,y+.06,z,rnd(.12,.3),rnd(.08,.16),rnd(.12,.25),0x8d8982);}
  }
  // derrumbe que tapa la parte alta de una escalera: se apoya en la pendiente (kA: pie, kB: fondo tapado)
  const tapaEscalera=(x0,x1,s,kA,kB,yA,yB,alto)=>{const a=Z(s,kA),b=Z(s,kB);
    derrumbe(x0,x1,Math.min(a,b),Math.max(a,b),(x,z)=>yA+(yB-yA)*Math.max(0,Math.min(1,(z-a)/(b-a))),alto,s>0?"z-":"z+",[],false);};
  // local saqueado: cara "x-" mira al poniente; "z+"/"z-" al sur/norte
  function local(x0,z0,x1,z1,F,cara,H=3.1){
    const enX=cara[0]==="x",f=cara==="x-"?x0:cara==="z-"?z0:z1,d=cara==="z+"?-1:1,a=enX?z0:x0,b=enX?z1:x1;   // d: hacia adentro
    const R=(u0,u1,v0,v1)=>{const p=f+d*v0,q=f+d*v1,m=Math.min(p,q),M=Math.max(p,q);return enX?[m,u0,M,u1]:[u0,m,u1,M];};
    const B=(u0,u1,v0,v1,y0,y1,kind,col,o)=>{const r=R(u0,u1,v0,v1);return caja2(r[0],y0,r[1],r[2],y1,r[3],kind,col,o);};
    const fondo=enX?x1-x0:z1-z0,an=b-a,pu=a+an*.55;                                                      // mostrador a un lado, paso abierto al otro
    for(const u of[a,b-.15])B(u,u+.15,0,fondo,F,F+H,"liso",0xb7b8b4,{solido:true,rough:.7});
    B(a,b,0,fondo,F+H,F+H+.15,"liso",0x8d9092,{solido:true});
    B(a,b,-.06,.02,F+H-.55,F+H+.16,"liso",0x1d3f72,{rough:.5});                                           // cenefa azul, sin texto
    B(a+.15,b-.15,fondo-.12,fondo-.02,F,F+H,"liso",0x6f7478,{rough:.85,solido:true});
    B(a+.15,pu,.05,.5,F,F+.95,"liso",0x3a4046,{solido:true,metal:.3});B(a+.15,pu,.02,.55,F+.95,F+1,"acero",0xb9bfc3,{metal:.6,rough:.35});
    for(let k=0;k<5;k++)B(a+.2,pu-rnd(0,an*.2),.1,.14,F+H-.75-k*.13,F+H-.65-k*.13,"acero",0x8d959a,{metal:.6,rough:.45}); // cortina a medio subir, rota
    if(fondo>1.8){
      for(const y of[.5,1.1,1.7])B(a+.3,b-.3,fondo-.5,fondo-.14,F+y,F+y+.04,"acero",0x7b8287,{metal:.5});
      const r=R(a+.3,b-.3,fondo-.5,fondo-.14);choque(r[0],F,r[1],r[2],F+1.8,r[3]);
      for(let k=0;k<7;k++){const u=rnd(a+.5,b-.8),y=[.54,1.14,1.74][k%3];B(u,u+rnd(.15,.35),fondo-.45,fondo-.2,F+y,F+y+rnd(.1,.3),"liso",[0x7a5c3c,0x4b5a4a,0x8e8a80][k%3],{rough:.9});}
    }
    const p=R(a+.4,b-.4,.6,Math.max(.8,fondo-.6));papeles(p[0],p[1],p[2],p[3],F,18);basura(p[0],p[1],p[2],p[3],F,5);
  }

  // ======================= NIVEL -1: MEZANINA Y BOLETERÍA =======================
  const XF=45.3,PAV=[12.1,26.9],HUECO=[13.5,25.5];                       // borde de la franja de escaleras, pabellón sobre la losa, hueco al -2
  function mezanina(){
    const F=MEZ,T=MEZ+MZ.h,{x0,x1,z0,z1}=MZ,hx=[45.98,47.06],hz=[origin.z-.9,origin.z+.9];
    // pisos: el hall corrido y la franja con los dos huecos que bajan al -2
    losa(XF,z0,x1,z1,F);losa(x0,z0,XF,Z(-1,HUECO[1]),F);losa(x0,Z(-1,HUECO[0]),XF,Z(1,HUECO[0]),F);losa(x0,Z(1,HUECO[1]),XF,z1,F);
    // losa de cielo, abierta bajo los dos pabellones y en la escotilla
    const cielo=(a,b,c,d)=>{caja2(a,T,b,c,T+.5,d,"hormigon",0xb9bab6);choque(a,T,b,c,T+.5,d);};
    cielo(hx[1],z0,x1,z1);cielo(43.6,z0,hx[0],z1);cielo(hx[0],z0,hx[1],hz[0]);cielo(hx[0],hz[1],hx[1],z1);
    cielo(x0,z0,43.6,Z(-1,PAV[1]));cielo(x0,Z(-1,PAV[0]),43.6,Z(1,PAV[0]));cielo(x0,Z(1,PAV[1]),43.6,z1);
    // vigas blancas paralelas de oeste a este y las dos vigas maestras sobre los pilares
    const enPav=z=>{const k=Math.abs(z-ZC);return k>PAV[0]-.3&&k< PAV[1]+.3;};
    for(let z=z0+.8,i=0;z< z1;z+=1.6,i++){
      const V=(a,b)=>caja2(a,T-1,z-.17,b,T,z+.17,"hormigon",0xe2e1da,{rough:.8});
      if(z>hz[0]-.2&&z< hz[1]+.2)V(47.1,58.25);else V(45.95,58.25);V(58.95,x1);if(!enPav(z))V(x0,45.25);
      if(i%2||z+.8>z1)continue;
      for(const x of[48.6,52.3,56,60.6]){const mala=i%10===6||x>60;
        if(i%6===4&&x===52.3){bar([x-.4,T-.1,z+.8],[x-.35,T-1.2,z+.8],.012,"liso",0x22262a);const g=new THREE.BoxGeometry(1.1,.05,.4);g.rotateZ(-.8);g.translate(x,T-1.6,z+.8);add(g,"liso",0x777a78);continue;} // luminaria colgando
        box(x,T-.5,z+.8,1.1,.05,.42,"liso",mala?0x6f716e:0xfff4dc,mala?{}:{em:.95});}}
    for(const x of[45.6,58.6]){caja2(x-.35,T-2.15,z0,x+.35,T-.001,z1,"hormigon",0xcfcfc9,{rough:.75});choque(x-.35,T-2.15,z0,x+.35,T,z1);
      for(let z=PIL0+PILP;z< z1-1;z+=PILP){box(x,F,z,.66,MZ.h-2.15,.66,"liso",0xc6c9c8,{rough:.45});choque(x-.33,F,z-.33,x+.33,T,z+.33);
        for(const y of[1.28,2.56])box(x,F+y,z,.675,.012,.675,"liso",0x85898a);box(x,F,z,.69,.18,.69,"liso",0x26282a,{rough:.3});}}
    // muros
    const op=[-80,-72.9],pm=material("panel",0xffffff,{rough:.55});                // op: abertura al acceso C
    pared(x0,z1,x0,z0,F,T);pared(x1,z0,x1,op[0],F,T);pared(x1,op[1],x1,z1,F,T);pared(x0,z0,x1,z0,F,T);pared(x1,z1,x0,z1,F,T);
    muro(x1,op[0],x1,op[1],F+2.9,T-F-2.9,pm,4.8,4.8);caja2(x1-.14,F+2.9,op[0],x1+.14,F+3.15,op[1],"hormigon",0xc9c8c2);
    for(const z of op)caja2(x1-.14,F,z-.1,x1+.44,F+2.9,z+.1,"hormigon",0xc9c8c2,{solido:true});
    choque(x0-.5,F,z0,x0,T,z1);choque(x1,F,z0,x1+.3,T,op[0]);choque(x1,F,op[1],x1+.3,T,z1);choque(x1,F+2.9,op[0],x1+.3,T,op[1]);choque(x0,F,z0-.5,x1,T,z0);choque(x0,F,z1,x1,T,z1+.5);
    // ---- bajadas de la calle A (norte) y B (sur): se miran; fija de dos tramos al centro y una mecánica a cada lado ----
    for(const s of[-1,1]){
      const top=.15,kT=25,kP=12.4,E=3.3,kA=PAV[0],kB=PAV[1],nm=material("negro",0xffffff,{rough:.25,metal:.1});
      escalera("z",Z(s,kT),top,Z(s,kP),F,[{c0:35.05,c1:36.15,tipo:"mec"},{c0:36.95,c1:41.35,tipo:"fija",desc:1.5},{c0:42.05,c1:43.15,tipo:"mec"}],{relleno:[[34.6,34.9],[36.3,36.95],[41.35,41.9],[43.3,43.6]]});
      // pozo del pabellón: granito negro, cortina metálica cerrada y escombro arriba
      for(const x of[x0+.01,43.6])muro(x,Z(s,kA),x,Z(s,kB),T,E-T,nm,2.4,2.4);for(const k of[kA,kB])muro(x0,Z(s,k),43.6,Z(s,k),T,E-T,nm,2.4,2.4);
      cajaK(s,x0,E,kA,43.6,E+.3,kB,"hormigon",0x55585a);choqueK(s,x0,E,kA,43.6,E+.3,kB);choqueK(s,x0-.3,T,kA,x0,E,kB);choqueK(s,43.6,T,kA,43.9,E,kB);
      choqueK(s,x0,T,kA-.3,43.6,E,kA);choqueK(s,x0,-.4,kB,43.6,E,kB+.3);
      cajaK(s,x0,top-.5,kT,43.6,top,kB,"granito",0xffffff);choqueK(s,x0,top-.5,kT,43.6,top,kB);
      for(let h=top+.1;h< E-.1;h+=.2)cajaK(s,x0+.3,h,kB-.12,43.3,h+.14,kB-.05,"acero",0x7f868b,{metal:.6,rough:.5});
      tapaEscalera(34.7,43.5,s,19.2,26.7,top-7*(kT-19.2)/12.6,top+.94,3);
      // ---- bajada al -2: bajo la escalera de la calle y en el mismo sentido ----
      escalera("z",Z(s,HUECO[1]),F,Z(s,15.7),INT,[{c0:35.05,c1:36.15,tipo:"mec"},{c0:37,c1:41.6,tipo:"fija",desc:1.4},{c0:43.2,c1:44.3,tipo:"mec"}],{relleno:[[34.6,34.9],[36.3,37],[41.6,43.05],[44.45,XF]]});
      vidriada(XF,Z(s,HUECO[0]),XF,Z(s,HUECO[1]),F);vidriada(43.6,Z(s,HUECO[0]),XF,Z(s,HUECO[0]),F);
      for(let k=HUECO[0]+.6;k< HUECO[1]-.3;k+=1.5)cajaK(s,XF+.1,F,k,XF+.25,F+.006,k+.2,"liso",0xfff0d0,{em:.8});       // luces a ras de piso junto al hueco
      torniquetes(s);
    }
    ascensorPuerta(x0+.02,ZC,F);ascensorPuerta(x0+.02,Z(1,27.4),F);                  // el de la calle, al medio del muro poniente, y el que baja al -3
    // escotilla: pozo con escala que sube a la plaza, pegado a la viga maestra
    const Y1=2.4;caja2(hx[0]-.06,T,hz[0]-.1,hx[1]+.1,Y1,hz[0],"hormigon",0x6c7074);caja2(hx[0]-.06,T,hz[1],hx[1]+.1,Y1,hz[1]+.1,"hormigon",0x6c7074);
    caja2(hx[1],T,hz[0],hx[1]+.1,Y1,hz[1],"hormigon",0x6c7074);caja2(hx[0]-.06,T,hz[0],hx[0],Y1,hz[1],"hormigon",0x6c7074);caja2(hx[0],Y1,hz[0],hx[1],Y1+.1,hz[1],"acero",0x5a4632);
    choque(hx[0],T+.2,hz[0],hx[1],T+.7,hz[1]);
    for(const dx of[.16,.64])bar([origin.x+dx,F,hz[0]+.1],[origin.x+dx,Y1,hz[0]+.1],.028,"acero",0x6f7377,{metal:.7});
    for(let y=F+.3;y< Y1;y+=.3)bar([origin.x+.16,y,hz[0]+.1],[origin.x+.64,y,hz[0]+.1],.018,"acero",0x6f7377,{metal:.7});
    boleteria();hallLibre();pagadas();accesoC();
    luz(52,F+3.6,-97,0xfff0d0,1,24);luz(52,F+3.6,-80,0xfff0d0,1.1,24);luz(53,F+3.6,-62,0xfff0d0,1.2,24);luz(52,F+3.6,-45,0xfff0d0,1.1,24);luz(52,F+3.6,-32,0xffe2b8,.8,20);luz(39,F+3.6,ZC,0xfff0d0,1,18);
  }
  // puerta de ascensor en un muro x constante que mira al oriente
  function ascensorPuerta(x,z,y){
    caja2(x,y,z-1.25,x+.12,y+2.7,z+1.25,"acero",0xaab1b5,{metal:.7,rough:.3});for(const d of[-1,1])caja2(x+.1,y,z+(d<0?-.98:.02),x+.15,y+2.25,z+(d<0?-.02:.98),"acero",0x6d757a,{metal:.75,rough:.4});
    caja2(x+.1,y+2.3,z-1,x+.16,y+2.6,z+1,"liso",0x1d3f72);box(x+.14,y+1.05,z+1.12,.04,.22,.1,"liso",0x23272a);choque(x,y,z-1.25,x+.14,y+2.7,z+1.25);
  }
  // línea de torniquetes completa, cruzada de oeste a este entre los dos pilares (corte AA')
  function torniquetes(s){
    const z=Z(s,HUECO[1]),F=MEZ;
    const mueble=(x0,x1)=>{caja2(x0,F,z-.3,x1,F+1.05,z+.3,"acero",0xb4bbbf,{metal:.65,rough:.35,solido:true});caja2(x0-.02,F+1.05,z-.32,x1+.02,F+1.1,z+.32,"liso",0x2b3034,{rough:.4});};
    vidriada(45.95,z,47.4,z,F);
    if(s>0)caja2(46.1,F+.25,z+.06,47.25,F+1,z+.1,"liso",0x2a5d99,{rough:.4});                                        // puerta lateral para silla de ruedas
    for(const x of[47.5,48.1,50.5])box(x,F,z,.12,1.15,.5,"acero",0xb4bbbf,{metal:.65,rough:.35,solido:true});          // paso de salida: faltan los postes del medio
    const g=new THREE.BoxGeometry(.12,1.15,.5);g.rotateX(Math.PI/2);g.rotateY(.5);g.translate(48.5,F+.07,z+s*1.9);g.translate(0,.18,0);add(g,"acero",0x9aa1a5,{metal:.6,rough:.45}); // uno arrancado, en el piso
    choque(48.1,F,z+s*1.9-.6,48.9,F+.5,z+s*1.9+.6);
    mueble(50.62,51.9);mueble(56.95,58.2);
    for(let i=0;i<6;i++){const x=52.2+i*.9;
      box(x,F,z,.3,1,1.25,"acero",0xb9c0c4,{metal:.7,rough:.3});box(x,F+1,z,.32,.04,1.27,"liso",0x33383c,{rough:.35});
      for(const d of[-.63,.63])box(x,F+.62,z+d,.14,.14,.02,"liso",0x3a0d0d);
      if(i<5&&i!==2)for(const t of[0,2.1,4.2])bar([x+.15,F+.8,z],[x+.5,F+.8+.3*Math.sin(t),z+.3*Math.cos(t)],.018,"acero",0xd8dcde,{metal:.8,rough:.25});}
    choque(51.9,F,z-.62,56.95,F+1.05,z+.62);
    vidriada(58.95,z,MZ.x1,z,F);
  }
  // boletería: mesón largo en el muro oriente, frente algo curvo, cenefa verde y blanca; vidrios rotos
  function boleteria(){
    const F=MEZ,za=-72.62,zb=-52,N=10,xs=z=>{const t=(z-(za+zb)/2)/((zb-za)/2);return 58-.9*(1-t*t);},X1=MZ.x1;
    for(let i=0;i< N;i++){const a=za+(zb-za)*i/N,b=za+(zb-za)*(i+1)/N,xa=xs(a),xb=xs(b),xm=(xa+xb)/2,zm=(a+b)/2,L=Math.hypot(xb-xa,b-a)+.01,r=Math.atan2(xb-xa,b-a),q={rotY:r};
      box(xm+.06,F,zm,.12,.95,L,"negro",0xffffff,{...q,rough:.3});box(xm+.2,F+.95,zm,.62,.06,L,"acero",0xb9bfc3,{...q,metal:.6,rough:.3});
      box(xm+.1,F+2.5,zm,.16,.5,L,"liso",0xeef0ec,{...q,rough:.5});box(xm+.08,F+3,zm,.2,.22,L,"liso",0x1f7a4a,{...q,rough:.45});
      box(xm-.35,F+3.2,zm,1.3,.06,L,"acero",0x9aa1a6,{...q,metal:.6});                                                   // visera hacia el hall
      box(xm+.6,F+2.9,zm,.12,.05,L*.8,"liso",i%3===1?0x55585a:0xfff4dc,i%3===1?q:{...q,em:.9});
      box(xa+.08,F+1.01,a+(i?0:.05),.07,1.49,.07,"acero",0x3b4248,{metal:.6});
      if(i%3!==1)box(xm+.08,F+1.01,zm,.02,i%3?1.49:.5,L-.1,"liso",0xa8cfd6,{...q,op:.26,rough:.05,metal:.2,order:3});    // ventanillas: unas enteras, otras reventadas
      else for(const u of[-.35,.1,.4])box(xm+.08,F+1.01,zm+u*L,.02,rnd(.1,.45),.25,"liso",0xa8cfd6,{...q,op:.26,rough:.05,order:3});
      choque(Math.min(xa,xb),F,a,Math.max(xa,xb)+.5,F+3.2,b);
      if(i%2)box(xm+1.3,F,zm+.3,.5,.45,.5,"liso",0x2a3f66,{rotY:rnd(0,3),rough:.8});
      box(xm+.32,F+1.01,zm-.5,.3,i%3?.28:.06,.36,"liso",0x33383c,{rotY:r+rnd(-.5,.5)});}
    const tab=(x0,z0,x1,z1,y0,y1)=>caja2(x0,y0,z0,x1,y1,z1,"liso",0xb7b8b4,{solido:true});
    tab(58.95,za-.12,X1,za,F,F+3.2);tab(58.05,zb,59.6,zb+.12,F,F+3.2);tab(60.8,zb,X1,zb+.12,F,F+3.2);tab(59.6,zb,60.8,zb+.12,F+2.2,F+3.2);
    {const g=new THREE.BoxGeometry(1.15,.05,2.1);g.rotateY(.3);g.translate(60.5,F+.03,zb-1.7);add(g,"liso",0x50565b,{metal:.3});}   // la puerta, botada de una patada
    for(const z of[-70,-66.5,-60.5,-56.2])pieza(z===-66.5?"lockers":"estante",61.75,F,z,-Math.PI/2,[.6,2,1.2]);
    papeles(59,za+.5,61.2,zb-.3,F,90);basura(59.2,za+.6,61,zb-.6,F,10);
    {const g=new THREE.PlaneGeometry(4,.36);g.rotateY(-Math.PI/2);g.translate(xs(-62.4)-.05,F+2.76,-62.4);group.add(new THREE.Mesh(g,matNombre("blanco")));}
    // radio de la guardia contra el mesón, y Rubén al lado, de cara a la bajada B y la escotilla (ruben-vista.js; el servidor solo conoce sus choques)
    const rx=57,rz=-55.2;pieza("radio",rx,F,rz,-Math.PI/2,[.72,.82,1.8]);pieza("bitacora",rx-.1,F+.7425,rz+.62,-Math.PI/2-.2,null,.75);pieza("silla",rx-.85,F,rz-.1,Math.PI/2);
    const ux=rx-.26,uz=rz+1.45;if(typeof RUBEN!=="undefined")RUBEN.pone(group,ux,F,uz,Math.atan2(ux-49,uz+54));
    if(addCollider)for(const [x,z] of[[ux,uz],...Object.values(CONFIG.oficios).filter(o=>o.inicial).map(o=>[o.x,o.z])])addCollider(x,F,z,.5,1.6,.5);
  }
  function hallLibre(){
    const F=MEZ,x0=MZ.x0;
    local(59.05,-50,MZ.x1-.05,-42,F,"x-");
    // cajeros reventados contra el muro poniente, entre los pies de A y B
    for(let i=0;i<4;i++){const z=-72.2+i*1.05;caja2(x0+.02,F,z-.42,x0+.72,F+2.05,z+.42,"liso",0x1c2c4a,{solido:true,rough:.5});
      caja2(x0+.7,F+1.1,z-.28,x0+.74,F+1.5,z+.28,"liso",0x0c0f12,{rough:.15});caja2(x0+.7,F+.95,z-.3,x0+.84,F+1,z+.3,"acero",0x9aa1a6,{metal:.6});
      if(i!==2){caja2(x0+.71,F+.1,z-.32,x0+.735,F+.85,z+.32,"liso",0x050607);const g=new THREE.BoxGeometry(.03,.74,.62);g.translate(0,0,.31);g.rotateY(1.1+i*.3);g.translate(x0+.76,F+.48,z-.32);add(g,"acero",0x6d757a,{metal:.6});}}
    papeles(35.8,-73,38.5,-67.5,F,40);basura(36,-72.5,38,-68,F,6);
    // vitrina del diorama: vacía y con el vidrio roto (ubicación supuesta)
    const a=-60.6,b=-56;caja2(x0+.02,F,a,x0+1,F+.85,b,"negro",0xffffff,{rough:.3});caja2(x0+.02,F+2.3,a,x0+1,F+2.7,b,"negro",0xffffff,{rough:.3});choque(x0,F,a,x0+1,F+2.7,b);
    for(const z of[a,b-.1])caja2(x0+.02,F+.85,z,x0+1,F+2.3,z+.1,"negro",0xffffff,{rough:.3});caja2(x0+.03,F+.85,a+.1,x0+.06,F+2.3,b-.1,"liso",0x7fa6c4,{rough:.9});
    for(let i=0;i<14;i++)piedra(x0+rnd(.3,.65),F+.87,rnd(a+.5,b-.5),rnd(.2,.45),rnd(.1,.3),rnd(.3,.6),[0x7d7448,0x6b6a3c,0x8c7a52][i%3]);
    for(const [z,h] of[[a+.3,1.1],[a+.75,.5],[b-.5,.8],[b-.9,.3]])caja2(x0+.96,F+.85,z-.2,x0+.975,F+.85+h,z+.2,"liso",0xa8cfd6,{op:.3,rough:.05,order:3});
    // banco de trabajo de la guardia y restos del campamento
    pieza("banco",56,F,-44.6,-Math.PI/2,[.9,.9,2]);pieza("herramientas",56.1,F,-42.6,-Math.PI/2,[.6,1,.8]);pieza("sacos",55.6,F,-50.6,0,[1.4,.6,.6]);
    pieza("lampara",53.6,F,-51.4,.4);pieza("litera",48.2,F,-69.6,0,[1,1.8,2.05]);pieza("maletas",48.2,F,-67.4,.7,[.9,.6,.7]);
    pieza("banca",52.4,F,-70,Math.PI/2,[.6,.8,1.9]);pieza("banca",52.4,F,-60.5,Math.PI/2,[.6,.8,1.9]);pieza("carro",54.8,F,-84.5,.9,[1,1,1]);
    // enfermería: camilla, suero y un biombo con la cruz verde. Se usa desde CONFIG.enfermeria
    {const x=CONFIG.enfermeria.x,z=CONFIG.enfermeria.z-1.1;pieza("camilla",x,F,z,0,[2.3,.75,1]);pieza("suero",x+1.35,F,z-.5,.5);
      caja2(x-1.2,F+.12,z-1.15,x+1.2,F+1.8,z-1.08,"liso",0xc9cdc4,{solido:true,rough:.9});
      for(const [w,h,y] of[[.62,.2,1.11],[.2,.62,.9]])box(x,F+y,z-1.07,w,h,.02,"liso",0x2f8f63,{rough:.8});
      for(const u of[-1.2,1.2])box(x+u,F,z-1.115,.06,1.85,.3,"acero",0x7c848a,{metal:.5});}
    papeles(46.5,-88,57,-41,F,170);basura(47,-87,57,-74,F,14);basura(47,-50,54.5,-41,F,7);
    for(const [x,z] of[[46.5,-72.4],[57.6,-81.5]])box(x,F,z,.55,.9,.55,"acero",0x4f565b,{metal:.4,rough:.6,solido:true,rotY:.1});   // basureros
  }
  function pagadas(){
    const F=MEZ,{x0,x1,z0,z1}=MZ;
    // Bibliometro: módulo azul con visera en punta y repisas casi vacías
    const bx=59.1,a=-100,b=-92.2,L=[0x7a2b22,0x2f5a4a,0x9a8446,0x3a4a70,0xbab2a0];
    caja2(bx,F,a,x1-.05,F+3,a+.15,"liso",0x182c55,{solido:true});caja2(bx,F,b-.15,x1-.05,F+3,b,"liso",0x182c55,{solido:true});caja2(bx-.1,F+3,a,x1-.05,F+3.2,b,"liso",0x182c55,{solido:true});
    caja2(bx,F,a+.15,bx+.5,F+1.05,-96,"liso",0x22407a,{solido:true,rough:.6});caja2(bx-.04,F+1.05,a+.15,bx+.55,F+1.1,-95.95,"acero",0xb9bfc3,{metal:.5});
    {const g=new THREE.BoxGeometry(1.3,.12,2.9);g.rotateZ(.32);g.translate(bx-.75,F+2.8,-93.8);add(g,"liso",0x1d3f72,{rough:.5});}
    for(let i=0;i<4;i++)caja2(bx-.14,F+2.62,-97.6+i*.42,bx-.1,F+2.95,-97.24+i*.42,"liso",[0xd2402c,0x2f62b8,0xe3b62a,0x2f8a52][i]);
    caja2(bx-.1,F+2.5,a,bx+.02,F+3,b,"liso",0x101c38);
    for(const y of[.4,.85,1.3,1.75,2.2]){caja2(x1-.45,F+y,a+.3,x1-.1,F+y+.03,b-.3,"acero",0x6d757a,{metal:.4});
      for(let k=0;k<9;k++){if((k*7+(y*20|0))%3===0)continue;const z=a+.5+k*.78;caja2(x1-.4,F+y+.03,z,x1-.18,F+y+.03+rnd(.2,.3),z+rnd(.1,.4),"liso",L[k%5],{rough:.9});}}
    choque(x1-.45,F,a+.3,x1,F+2.4,b-.3);
    for(let i=0;i<22;i++)box(rnd(bx+.8,x1-.7),F,rnd(a+.5,b-.5),rnd(.14,.2),rnd(.03,.07),rnd(.2,.26),"liso",L[i%5],{rotY:rnd(0,3),rough:.9});
    // oficina de atención: frente vidriado roto; detrás, el fondo norte derrumbado
    for(const x of[35,37.2,39.4,41.6,43.8,45.15])box(x,F,-103,.1,3,.1,"acero",0x3b4248,{metal:.6});
    caja2(35,F+2.6,-103.08,45.2,F+3.2,-102.92,"liso",0xe3b62a,{rough:.55});caja2(35,F,-103.06,45.2,F+.9,-102.94,"negro",0xffffff,{rough:.3});choque(34.6,F,-103.1,45.3,F+3.2,-102.9);
    for(const [x,h] of[[36.1,1.7],[38.3,.5],[42.7,1.2]])caja2(x-1,F+.9,-103.01,x+1,F+.9+h,-102.99,"liso",0xa8cfd6,{op:.26,rough:.05,order:3});
    pieza("silla",40.4,F,-101.3,2.2,[.5,.8,.5]);pieza("mesa",37.4,F,-101.6,0,[1.4,.8,.9]);pieza("estante",35.1,F,-98.6,Math.PI/2,[.6,2,1.2]);
    papeles(35,-102.6,58,-91.5,F,90);papeles(35,-38,61,-29.5,F,80);basura(47,-101.5,58,-92,F,9);basura(47,-37,61,-30,F,9);
    // sin datos: fondos norte y sur
    derrumbe(x0,45.2,z0,-103.2,F,5,"z+",[],false);derrumbe(46,x1,z0,-102.6,F,5.4,"z+",[],false);choque(45.2,F,z0,46,MEZ+MZ.h,-103);derrumbe(x0,x1,-29.6,z1,F,5.4,"z-");
    pieza("barricada",50,F,-32,.1,[2,1,.7]);
  }
  // acceso C: vestíbulo y tres tramos fijos hacia la explanada hundida, tapados arriba
  function accesoC(){
    const F=MEZ,x0=MZ.x1+.3,xe=65.4,x1=68.4,z0=-90.3,z1=-71,H=F+4.2,zt=-58.5,nm=material("hormigon",0xb3b5b4,{rough:.85}),yt=-2.35,Y=.9;
    losa(MZ.x1,z0,x1,z1,F);caja2(x0,H,z0,x1,H+.3,z1,"hormigon",0x8e9294);choque(x0,H,z0,x1,H+.3,z1);
    pared(x0,z0,x0,-80,F,H);pared(x0,-72.9,x0,z1,F,H);muro(x0,-80,x0,-72.9,F+2.9,H-F-2.9,nm,3,3);pared(x1,z1,x1,z0,F,H);pared(x0,z0,x1,z0,F,H);pared(x0,z1,xe,z1,F,H);
    caja2(MZ.x1,F+2.9,-80,x0,F+3.1,-72.9,"hormigon",0xc9c8c2);
    choque(x0-.3,F,z0,x0,H,-80);choque(x0-.3,F,-72.9,x0,H,z1);choque(x1,F,z0,x1+.4,Y,zt+2);choque(x0,F,z0-.4,x1,H,z0);choque(x0,F,z1,xe,H,z1+.3);
    const r=[[zt,yt],[zt-2.3,yt-1.5],[zt-5.1,yt-1.5],[zt-7.4,yt-3],[zt-10.2,yt-3],[z1,F]];                                     // tres tramos de 1,5 m con descansos de 2,8
    escalera("z",zt,yt,z1,F,[{c0:xe,c1:x1,tipo:"fija",ruta:r,muros:[xe+.09,x1-.09]}],{cierra:true});
    for(const x of[xe,x1])muro(x,z1,x,zt+2,F,Y-F,nm,3,3);choque(xe-.3,F,z1,xe,Y,zt+2);muro(xe,zt+2,x1,zt+2,yt-.4,Y-yt+.4,nm,3,3);choque(xe,yt-.4,zt+2,x1,Y,zt+2.4);muro(xe,z1,x1,z1,H,Y-H,nm,3,3);
    losa(xe,zt,x1,zt+2,yt);caja2(xe,Y,z1,x1,Y+.3,zt+2,"hormigon",0x55585a);choque(xe,Y,z1,x1,Y+.3,zt+2);
    const base=(x,z)=>{for(let i=0;i< r.length-1;i++)if(z<=r[i][0]&&z>=r[i+1][0])return r[i+1][1]+(r[i][1]-r[i+1][1])*(z-r[i+1][0])/((r[i][0]-r[i+1][0])||1);return yt;};
    derrumbe(xe+.05,x1-.05,-64.6,zt+1.9,base,2.9,"z-",[],false);
    local(x0+.05,z0+.05,x1-.05,-85,F,"z+");pieza("maletas",64,F,-83.4,.5,[.9,.6,.7]);papeles(63,-84,68,-72,F,45);basura(63.2,-84,67.8,-73,F,8);
    luz(65.4,F+3.2,-78,0xffe8c4,.9,14);
  }
  // ======================= NIVEL -2: INTERMEDIO =======================
  const OJO=[2.2,12.4];                                                              // hueco de cada escalera al -3, desde el centro
  function intermedio(){
    const F=INT,x0=MZ.x0,x1=XF,xo=39.6,T=MEZ-.35;
    losa(x0,Z(-1,15.7),xo,Z(1,15.7),F);losa(xo,Z(-1,OJO[0]),x1,Z(1,OJO[0]),F);
    for(const s of[-1,1]){const a=Z(s,OJO[1]),b=Z(s,15.7);losa(xo,Math.min(a,b),x1,Math.max(a,b),F);
      // de espaldas: una baja al norte y otra al sur, fija y mecánica contra el muro oriente
      escalera("z",Z(s,OJO[0]),F,Z(s,OJO[1]),DES,[{c0:39.8,c1:43.45,tipo:"fija",desc:1.3,muros:[43.38]},{c0:43.7,c1:44.95,tipo:"mec"}],{cierra:true,parapetos:[{c:39.72}],relleno:[[45.11,x1]]});
      vidriada(xo-.06,Z(s,OJO[0]),xo-.06,Z(s,OJO[1]),F);vidriada(xo,Z(s,OJO[1]),x1,Z(s,OJO[1]),F);
      for(const k of[4,8,12])for(const x of[36.4,42])box(x,T-.05,Z(s,k),1.1,.05,.4,"liso",k===8?0x6f716e:0xfff4dc,k===8?{}:{em:.95});
      cajaK(s,x0,T-.4,HUECO[0]-.02,x1,MEZ+.004,HUECO[0]+.06,"liso",0xe3b62a,{rough:.6});}                                          // canto amarillo de la losa, como en la foto
    pieza("maletas",36,F,-70,.4,[.9,.6,.7]);pieza("banca",35.1,F,-60,Math.PI/2,[.6,.8,1.9]);papeles(35,-79,39.3,-50,F,60);basura(35.2,-78,39,-51,F,9);
    luz(37.5,F+3.8,ZC-8,0xfff0d0,.9,18);luz(37.5,F+3.8,ZC+8,0xfff0d0,.9,18);
  }
  // ======================= NIVEL -3: CAMBIO DE ANDÉN =======================
  const ARCO={k0:15.4,k1:25.6,h:4.75},kF=28.6;                                       // gran arco hacia cada brazo, fondo del hall
  function cambioAnden(){
    const F=DES,x0=MZ.x0,x1=XF,T=MEZ-.35,pm=material("panel",0xffffff,{rough:.55});
    losa(x0,Z(-1,kF),x1,Z(1,kF),F);
    // muro oriente: granito negro hasta sobre el -2, panel arriba
    pared(x1,Z(-1,kF),x1,Z(1,kF),F,T,INT+1.2-F);choque(x1,F,Z(-1,kF),x1+.5,T,Z(1,kF));
    pared(x0,Z(1,14.5),x0,Z(-1,14.5),F,INT-.35);choque(x0-.5,F,Z(-1,14.5),x0,T,Z(1,14.5));pared(x0,Z(1,14.5),x0,Z(-1,14.5),INT,T);
    for(const s of[-1,1]){
      pared(x0,Z(s,kF),x1,Z(s,kF),F,T,3);choqueK(s,x0,F,kF,x1,T,kF+.5);
      const a=ARCO,km=(a.k0+a.k1)/2,R=(a.k1-a.k0)/2,pts=[];for(let i=0;i<=24;i++){const t=Math.PI*i/24;pts.push([Z(s,km+Math.cos(t)*R),F+.001+Math.sin(t)*a.h]);}
      const e0=Z(s,14.5),e1=Z(s,kF),w0=Math.min(e0,e1),w1=Math.max(e0,e1);
      muroVanoX(x0,[[e0,F-.02],[e1,F-.02],[e1,-12.35],[e0,-12.35]],pts,"panel",0xffffff);
      for(const [kA,kB] of[[14.5,a.k0-.2],[a.k1+.2,kF]])cajaK(s,x0-.05,F,kA,x0+.05,F+2.75,kB,"negro",0xffffff,{rough:.25});
      muro(x0,e0,x0,e1,-12.35,T+12.35,pm,4.8,4.8);caja2(x0-.12,-12.45,w0,x0+.12,-12.25,w1,"hormigon",0xc9c8c2);
      for(let i=0;i< pts.length-1;i++){const [za,ya]=pts[i],[zb,yb]=pts[i+1],L=Math.hypot(zb-za,yb-ya),g=new THREE.BoxGeometry(.5,.28,L+.06);
        g.rotateX(-Math.atan2(yb-ya,zb-za));g.translate(x0,(ya+yb)/2,(za+zb)/2);add(g,"liso",0xd6d0c0,{rough:.4,metal:.2});}         // marco del arco
      choqueK(s,x0-.3,F,14.5,x0+.3,-12,a.k0+.5);choqueK(s,x0-.3,F,a.k1-.5,x0+.3,-12,kF);choqueK(s,x0-.3,F+a.h*.8,a.k0,x0+.3,T,a.k1);choqueK(s,x0-.3,-12,14.5,x0,T,kF);
      const f0=Z(s,26.7),f1=Z(s,kF-.05),m0=Math.min(Z(s,14),Z(s,26)),m1=Math.max(Z(s,14),Z(s,26));
      local(36.2,Math.min(f0,f1),44.4,Math.max(f0,f1),F,s>0?"z-":"z+");                                                         // locales del fondo, vacíos
      for(const k of[14,17,20,23,26])box(x0+.2,F+6.6,Z(s,k),.2,.12,.3,"liso",0xffdf9c,{em:1.1});for(const x of[36.5,39.3,42.1])box(x,F+6.6,Z(s,kF-.2),.3,.12,.2,"liso",0xffdf9c,{em:1.1}); // apliques sobre el panel
      luz(40,F+5.2,Z(s,20),0xffe8c4,1.1,18);papeles(35.2,m0,45,m1,F,40);basura(35.5,m0,44.5,m1,F,8);}
    // local del centro, entre las espaldas de las dos escaleras
    const tab=(k0,k1,y0,y1,col)=>caja2(39.6,y0,ZC+k0,39.76,y1,ZC+k1,"liso",col,{solido:true});tab(-2.15,-1.2,F,F+2.45,0xb7b8b4);tab(1.4,2.15,F,F+2.45,0xb7b8b4);tab(-2.15,2.15,F+2.45,F+3.1,0x1d3f72);
    pieza("estante",44.8,F,ZC,-Math.PI/2,[.6,2,1.2]);papeles(40.2,ZC-1.9,44.3,ZC+1.9,F,30);basura(40.4,ZC-1.6,44,ZC+1.6,F,6);pieza("carretilla",36.1,F,ZC+6,.5,[1,.8,1.2]);
    luz(37,F+3.6,ZC,0xfff0d0,.7,14);
  }
  // ======================= BRAZOS: cruzan sobre las vías y bajan a los dos andenes =======================
  const BR={x0:-8,x1:34.6,k0:14.5,k1:kF,techo:-12,p0:21.4,p1:26,e0:15.1,e1:19.5};                  // p: pasarela, e: escaleras
  function brazo(s){
    const {x0,x1,k0,k1,techo,p0,p1,e0,e1}=BR,hm=material("hormigon",0xb3b5b4,{rough:.85}),mm=matMosaico(),xo=AW.x0,xe=AE.x1,ka=k0+.06,kb=k1-.06;
    const m0=k=>Math.min(Z(s,k[0]),Z(s,k[1])),m1=k=>Math.max(Z(s,k[0]),Z(s,k[1]));
    const macizo=(a,kA,c,kB)=>{cajaK(s,a,VIA,kA,c,DES-.02,kB,"hormigon",0x8f9396);choqueK(s,a,VIA,kA,c,DES,kB);cajaK(s,a,DES-.02,kA,c,DES,kB,"granito",0xffffff,{rough:.5});};
    // macizos con piso -17,3 a cada lado (debajo van las salas técnicas) y fondo de las dos cajas de escalera
    macizo(26.9,ka,x1,kb);macizo(xe,e1,26.9,kb);macizo(xe,ka,26.9,e0);macizo(x0,ka,-5.2,kb);macizo(-5.2,e1,xo,kb);macizo(-5.2,ka,xo,e0);
    for(const [a,c] of[[xe,26.9],[-5.2,xo]]){cajaK(s,a,VIA,e0,c,AND,e1,"granito",0xffffff);choqueK(s,a,VIA,e0,c,AND,e1);}
    // escaleras a los andenes: fija y mecánica de subida
    const c=(a,b)=>s>0?[ZC+a,ZC+b]:[ZC-b,ZC-a],cm=c(15.4,16.5),cf=c(16.7,19.4),rl=c(e0,15.25);
    const carriles=[{c0:cm[0],c1:cm[1],tipo:"mec"},{c0:cf[0],c1:cf[1],tipo:"fija",muros:[cf[0]+.08,cf[1]-.08]}];
    escalera("x",26.9,DES,20.1,AND,carriles,{cierra:true,relleno:[rl]});escalera("x",-5.2,DES,1.5,AND,carriles,{cierra:true,relleno:[rl]});
    // pasarela
    caja2(xo,DES-.35,m0([p0,p1]),xe,DES,m1([p0,p1]),"granito",0xffffff,{rough:.55});choqueK(s,xo,DES-.35,p0,xe,DES,p1);
    cajaK(s,xo,DES-1,p0+.15,xe,DES-.35,p1-.15,"liso",0x24426e,{rough:.5});
    for(let x=xo+1;x< xe;x+=1.6)box(x,DES-1.04,Z(s,(p0+p1)/2),.22,.04,.22,"liso",0xfff8e8,{em:1.3});
    const asc=s>0?[[2.2,4],[16.9,18.7]]:[];reticulado(xo,xe,Z(s,p0),DES,asc);reticulado(xo,xe,Z(s,p1),DES,[]);
    for(const x of[xo,xe]){vidriada(x,Z(s,e1),x,Z(s,p0),DES);vidriada(x,Z(s,p1),x,Z(s,kb),DES);}
    for(const [a,d] of[[-5.2,xo],[xe,26.9]]){vidriada(a,Z(s,e1+.06),d,Z(s,e1+.06),DES);vidriada(a,Z(s,e0-.06),d,Z(s,e0-.06),DES);}
    for(const x of[-5.2,26.9])vidriada(x,Z(s,ka),x,Z(s,e0),DES);
    for(const x of[xo+.02,xe-.02])for(const k of[[ka,e0],[e1,kb]])muro(x,Z(s,k[0]),x,Z(s,k[1]),AND,DES-AND-.36,mm,4);            // mosaico bajo los macizos
    for(const k of[23,25])cajaK(s,xe-.06,AND,k-.5,xe,AND+2.2,k+.5,"liso",0x40464b,{metal:.4});
    for(const [a,d] of asc){ // ascensores vidriados del andén a la pasarela
      caja2(a,AND,Z(1,19.6),d,DES+2.7,Z(1,21.3),"liso",0x9cc4cc,{op:.25,rough:.05,metal:.3,order:3});choque(a,AND,Z(1,19.6),d,DES+2.7,Z(1,21.45));
      for(const x of[a,d])for(const k of[19.6,21.3])box(x,AND,Z(1,k),.12,DES+2.7-AND,.12,"acero",0x9aa1a6,{metal:.7});
      for(const y of[AND,DES])caja2(a+.35,y,Z(1,21.3),d-.35,y+2.1,Z(1,21.36),"acero",0x7c848a,{metal:.7,rough:.35});caja2(a-.06,DES+2.7,Z(1,19.54),d+.06,DES+2.8,Z(1,21.36),"acero",0x9aa1a6,{metal:.6});}
    // muros de la caja, techo con vigas, luces
    muro(x0,Z(s,k0),x0,Z(s,k1),DES,techo-DES,hm,3,3);choqueK(s,x0-.5,VIA,k0,x0,techo,k1);
    cajaK(s,x0-.3,techo,k0,x1-.13,techo+.5,k1,"hormigon",0x8e9294);choqueK(s,x0,techo,k0,x1-.3,techo+.5,k1);
    for(let x=x0+2;x< x1-.6;x+=4.2)cajaK(s,x-.35,techo-.8,k0+.02,x+.35,techo,k1-.02,"hormigon",0xa0a3a4);
    for(let x=x0+4.1;x< x1-1;x+=4.2)for(const k of[18,24]){const mala=x>20&&k>20;box(x,techo-.08,Z(s,k),.5,.06,1.6,"liso",mala?0x6f716e:0xfff6e2,mala?{}:{em:1});}
    const ext=[[x0,VIA-.5],[x1,VIA-.5],[x1,techo],[x0,techo]],pv=perfilOval();
    for(const k of[k0,k1]){const kk=k===k0?k-.3:k+.3;muroVano(Z(s,k),ext,pv,"lamas",0xcdb892);marco(Z(s,k),pv.slice(1,42),1.1,k===k0?s:-s);
      for(const [a,d] of[[x0,AW.x0],[AE.x1,x1]])choqueK(s,a,VIA,k,d,techo,kk);choqueK(s,AW.x0,-13.2,k,AE.x1,techo,kk);}
    // ascensor de la boletería al cambio de andén (solo sur)
    if(s>0){const a=32.3,d=34.3,kA=26.4,kB=28.4;caja2(a,DES,Z(1,kA),d,techo-.02,Z(1,kB),"liso",0x9cc4cc,{op:.25,rough:.05,metal:.3,order:3});choque(a,DES,Z(1,kA),d,techo,Z(1,kB));
      for(const x of[a,d])for(const k of[kA,kB])box(x,DES,Z(1,k),.12,techo-DES-.02,.12,"acero",0x9aa1a6,{metal:.7});caja2(a+.4,DES,Z(1,kA)-.06,d-.4,DES+2.1,Z(1,kA),"acero",0x7c848a,{metal:.7,rough:.35});}
    derrumbe(x0,-2.2,m0([26.2,kb]),m1([26.2,kb]),DES,3.6,"x+",[],false);                                                             // punta del brazo, sin datos
    luz(9,techo-1.6,Z(s,20),0xfff4e0,1.1,26);luz(28,DES+3.4,Z(s,21),0xfff0d0,.9,16);luz(9,AND+2.4,Z(s,24),0xfff0d4,.6,14);
    papeles(0,m0([21.8,25.6]),33,m1([21.8,25.6]),DES,40);basura(21,m0([21,25.5]),31.5,m1([21,25.5]),DES,6);
  }
  // ======================= NIVEL -4: ANDENES =======================
  function bordesAnden(z0,z1){
    for(const [a,b] of[[AW.x1-.6,AW.x1],[AE.x0,AE.x0+.6]])caja2(a,AND,z0,b,AND+.004,z1,"liso",0xf0eee8,{rough:.4});
    for(const [a,b] of[[AW.x1-1.2,AW.x1-.6],[AE.x0+.6,AE.x0+1.2]])caja2(a,AND,z0,b,AND+.006,z1,"goma",0xffffff,{rough:.6});
    caja2(FO.x0,VIA-.4,z0,FO.x1,VIA,z1,"riel",0xffffff,{rough:.95});choque(FO.x0,VIA-.4,z0,FO.x1,VIA,z1);
    for(const xc of[8.5,12.1]){
      for(const dx of[-.72,.72])caja2(xc+dx-.04,VIA,z0,xc+dx+.04,VIA+.17,z1,"acero",0x5b5650,{metal:.85,rough:.35});
      for(let z=z0+.3;z< z1;z+=.75)box(xc,VIA,z,2.3,.1,.26,"hormigon",0x6f6d68);}
    caja2(FO.x0,VIA,z0,FO.x0+.25,AND-.05,z1,"hormigon",0x4c4c4a);caja2(FO.x1-.25,VIA,z0,FO.x1,AND-.05,z1,"hormigon",0x4c4c4a);
  }
  function andenes(){
    const a=Z(-1,AN),b=Z(1,AN);
    for(const [p,q] of[[AW.x0,AW.x1],[AE.x0,AE.x1]]){caja2(p,VIA,a,q,AND,b,"granito",0xffffff,{rough:.5});choque(p,VIA,a,q,AND,b);}
    bordesAnden(a,b);tunel(Z(-1,BR.k0),Z(1,BR.k0));tunel(Z(1,BR.k1),b,1);tunel(a,Z(-1,BR.k1),-1);
  }
  // túnel oval entre z0 y z1; fin: extremo tapado (+1 sur, -1 norte)
  function tunel(z0,z1,fin=0){
    const {cx,yc,rx,ry}=OV,aA=angY(AND),aT=angY(AND+3.2),mm=matMosaico(),zm=(z0+z1)/2;
    boveda(cx,yc,rx,ry,z0,z1,"mos",0,8,Math.PI-aA,Math.PI-aT,{uvFr:true,mat:mm});boveda(cx,yc,rx,ry,z0,z1,"mos",0,8,aA,aT,{uvFr:true,mat:mm});
    for(const s of[-1,1]){const x=xOv(AND+3.2,s)-s*.25;
      caja2(x-.3,AND+3.15,z0,x+.3,AND+3.45,z1,"acero",0x2e5d4a,{metal:.4,rough:.5});caja2(x-.18,AND+3.1,z0,x+.18,AND+3.16,z1,"liso",0xfff6e0,{em:1.15});} // cornisa verde con canal de luz
    boveda(cx,yc,rx,ry,z0,z1,"lamas",0xffffff,36,aT,Math.PI-aT);
    for(let z=z0+3;z< z1;z+=6)for(const a of[.7,1.25,1.9,2.45]){const x=cx+Math.cos(a)*(rx-.05),y=yc+Math.sin(a)*(ry-.05);
      const g=new THREE.CylinderGeometry(.15,.15,.04,10);g.rotateZ(a-Math.PI/2);g.translate(x,y,z);add(g,"liso",0xfff8e8,{em:1.3});}
    for(const s of[-1,1])choque(s<0?AW.x0-.5:AE.x1,VIA,z0,s<0?AW.x0:AE.x1+.5,-12.7,z1);
    choque(AW.x0,-13.2,z0,AE.x1,-12.7,z1);
    const nm=matNombre();
    for(const s of[-1,1]){const g=new THREE.PlaneGeometry(4,.5);g.rotateY(-s*Math.PI/2);g.translate(xOv(AND+2.9,s)-s*.04,AND+2.9,zm);group.add(new THREE.Mesh(g,nm));
      for(const z of[zm-7,zm+7]){const x=(s<0?AW.x0:AE.x1)-s*.3;box(x,AND+.38,z,.06,.06,3.2,"acero",0x777d82,{metal:.6});              // asientos de concha, varios arrancados
        for(let k=0;k<5;k++){if((k+(z>zm?1:3))%4===0)continue;const zz=z-1.3+k*.65;box(x-s*.18,AND+.42,zz,.4,.06,.46,"liso",0xe8b723,{rough:.4});box(x-s*.02,AND+.48,zz,.06,.38,.46,"liso",0xe8b723,{rough:.4});}
        choque(x-.35,AND,z-1.6,x+.35,AND+.5,z+1.6);}}
    for(const [a,b] of[[AW.x0+.6,AW.x1-.4],[AE.x0+.4,AE.x1-.6]]){papeles(a,z0+1,b,z1-1,AND,35);basura(a+.3,z0+2,b-.3,z1-2,AND,4);}
    luz(10.5,AND+4.2,zm,0xfff0d4,1.1,28);
    if(!fin)return;
    const zf=fin>0?z1:z0,ext=[[AW.x0-6,VIA-.5],[AE.x1+6,VIA-.5],[AE.x1+6,-12],[AW.x0-6,-12]],tapa=(p,q,y=0)=>choque(p,VIA+y,Math.min(zf,zf+fin*.4),q,-12,Math.max(zf,zf+fin*.4)),pt=perfilTunel();
    muroVano(zf,ext,pt,"lamas",0xffffff);marco(zf,pt.slice(1).concat([pt[0]]),.9,-fin);tapa(AW.x0,TU.x0);tapa(TU.x1,AE.x1);tapa(TU.x0,TU.x1,5.4);
    for(const [p,q] of[[AW.x0,AW.x1-.7],[AE.x0+.7,AE.x1]])baranda(p,zf-fin*.6,q,zf-fin*.6,AND,0xe2b62a);
    // boca de vía y derrumbe que la cierra
    const a=fin>0?zf:zf-TU.largo,b=fin>0?zf+TU.largo:zf,hm=material("hormigon",0x5d6164,{rough:.92}),zt=fin>0?b:a;
    caja2(TU.x0,VIA-.4,a,TU.x1,VIA,b,"riel",0xffffff,{rough:.95});choque(TU.x0,VIA-.4,a,TU.x1,VIA,b);
    for(const xc of[8.5,12.1])for(const dx of[-.72,.72])caja2(xc+dx-.04,VIA,a,xc+dx+.04,VIA+.17,b,"acero",0x5b5650,{metal:.85,rough:.35});
    muro(TU.x0,b,TU.x0,a,VIA,3.2,hm,3,3);muro(TU.x1,a,TU.x1,b,VIA,3.2,hm,3,3);
    boveda((TU.x0+TU.x1)/2,VIA+3.2,(TU.x1-TU.x0)/2,2.2,a,b,"hormigon",0x5d6164,16,0,Math.PI,{rough:.9,metal:0});
    choque(TU.x0-.4,VIA,a,TU.x0,VIA+5.4,b);choque(TU.x1,VIA,a,TU.x1+.4,VIA+5.4,b);muro(TU.x0,zt,TU.x1,zt,VIA,5.6,hm,3,3);choque(TU.x0,VIA,zt-.3,TU.x1,VIA+5.6,zt+.3);
    derrumbe(TU.x0+.05,TU.x1-.05,fin>0?zt-6:zt,fin>0?zt:zt+6,VIA,4.6,fin>0?"z-":"z+");
  }

  function update(dt){
    if(!built)return;animT+=dt;
    if(st&&typeof st.y==="number")zone=st.y>MEZ-1.5?"base":st.y>DES-1.2?"mezz":"platform";
    if(zone==="base"&&typeof RUBEN!=="undefined"){RUBEN.mueve(dt);oficiosMueve(dt);}
    for(const p of parpadeo)p.l.intensity=p.b*(.75+.25*Math.sin(animT*7+p.ph)*Math.sin(animT*2.3));
  }
  // cajas con algo que todavía sirve: cada jugador abre las suyas (escenas.js las engancha al saqueo de la calle)
  const BOTIN=[[61,MEZ,-64],[60.2,MEZ,-45.2],[60.4,MEZ,-93.8],[36.6,MEZ,-95.5],[67,MEZ,-87.2],[36,INT,-56.5],[42.2,DES,ZC],[42.6,DES,Z(1,27.6)],[42.6,DES,Z(-1,27.6)],[3.2,AND,ZC-1],[17.6,AND,Z(1,44)]];
  function build(){
    if(built)return;built=true;
    mezanina();intermedio();cambioAnden();brazo(-1);brazo(1);andenes();
    for(const [x,y,z] of BOTIN){box(x,y,z,.95,.45,.6,"liso",0x3f4a36,{metal:.3});box(x,y+.45,z,1,.09,.65,"liso",0x3f4a36,{metal:.3});
      for(const d of[-.28,.28])box(x+d,y,z,.08,.57,.67,"liso",0x9dbb8a,{metal:.5,rough:.5});box(x,y+.3,z+.31,.16,.1,.02,"liso",0x6dffb0,{em:1.2});}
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
      {id:"banco",x:55,y:MEZ+.4,z:-44.6,r:2.4,txt:"TALLER",propia:true},
      ...BOTIN.map(([x,y,z])=>({id:"caja",x,y:y+.2,z,r:1.9,height:1.5,txt:"SAQUEAR · CAJA",propia:true,tabla:"civic"}))
    ];},
    planta:[[MZ.x0,MZ.z0,MZ.x1,MZ.z1,"base"],[62.2,-90.3,68.4,-71,"base"],[MZ.x0,Z(-1,15.7),XF,Z(1,15.7),"mezz"],[MZ.x0,Z(-1,kF),XF,Z(1,kF),"mezz"],
      ...[-1,1].map(s=>[BR.x0,Math.min(Z(s,BR.k0),Z(s,BR.k1)),BR.x1,Math.max(Z(s,BR.k0),Z(s,BR.k1)),"mezz"]),
      [AW.x0,Z(-1,AN),AW.x1,Z(1,AN),"platform"],[AE.x0,Z(-1,AN),AE.x1,Z(1,AN),"platform"]]
  };
};

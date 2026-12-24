/* Metrorunners · js/juego/inicio-escena.js — la escena 3D de la pantalla de inicio: la cuadrilla (las seis vocaciones y el perro) al pie de la
   escalera de la estación PM-01, a contraluz del aire contaminado de la superficie. En la portada la cámara los mira a todos; al elegir
   vocación se acerca a la elegida, que queda sola (el perro solo acompaña al veterinario), da un paso al frente bajo un foco y gira para verse entera (se puede arrastrar).
   Usa su propio lienzo (#vista) y su propio contexto 3D, que se apaga al empezar a jugar. Si el contexto no se puede crear, el menú funciona igual, sin escena.
   Los personajes son los mismos cuerpos del juego (crearCuerpo + animarCuerpo). Sin neón: luz pálida de afuera, fuego y ampolletas adentro.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const vistaPrevia={
  r:null,esc:null,cam:null,K:null,s:null,viva:false,cubre:false,fase:"portada",elegida:null,arrastre:null,quieto:0,antes:0,t:0,cuadros:0,salto:0,
  cuerpos:{},mouse:{x:0,y:0},lado:0.085,
  // lugar de cada vocación en la formación: x, z y giro (0 = de frente a la cámara)
  LUGAR:{cantante:[2.0,1.15,0.34],grafitera:[1.1,0.4,0.2],veterinario:[0.1,-0.85,0.04],ingeniero:[-1.25,0.1,-0.1],medica:[-2.1,0.75,-0.22],atleta:[-3.1,1.25,-0.36]}, // en pantalla, de izquierda a derecha (la cámara mira hacia +z)
  APARTE:{vecina:[0.1,-0.85,0.04],trabajador:[0.1,-0.85,0.04]}, // quien eres antes de la vocación: no está en la cuadrilla, solo aparece al elegirlo
  PASO:1.15, // metros que avanza la vocación elegida

  abrir(){
    if(this.viva)return;
    const c=$("vista");if(PRUEBA){c.hidden=true;return;} // en la escena de prueba el menú va sin su escena 3D
    try{
      this.r=this.r||new THREE.WebGLRenderer({canvas:c,antialias:true,powerPreference:"high-performance"});
      if(!this.esc)this.armar();
    }catch(e){console.warn("escena de inicio no disponible: "+e.message);this.viva=false;this.cubre=false;c.hidden=true;return;}
    this.viva=this.cubre=true;this.antes=performance.now();
    this.faltan=Object.keys(this.LUGAR); // los cuerpos se crean de a uno por cuadro para no trabar la carga
    requestAnimationFrame(()=>this.cuadro());
  },
  // el mundo de atrás ya se dibujó 8 veces y terminó de armar lo cercano: hasta empezar a jugar no hace falta tocarlo
  mundoDescansa(){return this.cubre&&this.salto>=64&&!AQQ.length&&!AQCUR;},
  cerrar(){this.modo("portada");},
  apagar(){this.viva=this.cubre=false;if(this.r){this.r.dispose();this.r.forceContextLoss();this.r=null;}},
  modo(f){this.fase=f;$("start").dataset.fase=f;},
  // cuerpo de una vocación (o rama): se crea la primera vez que se pide
  cuerpo(id){
    if(id==="artista")id="grafitera";
    if(!this.LUGAR[id]&&!this.APARTE[id])id="veterinario";
    let C=this.cuerpos[id];
    if(C||!this.esc)return C||null;
    const L=this.LUGAR[id]||this.APARTE[id],K=iniciarPose(crearCuerpo(id)),s=nuevoEstado();
    Object.assign(s,{onGround:true,x:L[0],y:0,z:L[1],face:L[2],pface:L[2]});
    K.animT=L[0]*3.7+5; // cada uno respira a su tiempo
    this.esc.add(K.player);
    return this.cuerpos[id]={K,s,L,id};
  },
  elegir(id){
    const C=this.cuerpo(id);
    if(C){this.K=C.K;this.s=C.s;this.elegida=C.id;trajePone(C.K,trajeMio());}
    return C;
  },

  /* ---- escenario: vestíbulo de la estación, escalera a la superficie y la bruma de afuera ---- */
  armar(){
    const T=THREE,e=this.esc=new T.Scene(),r=this.r;
    r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
    e.background=new T.Color(0x060706);e.fog=new T.FogExp2(0x12140f,0.034);
    this.cam=new T.PerspectiveCamera(34,16/9,0.1,80);
    this.cp=new T.Vector3(0.3,0.62,-7.7);this.ct=new T.Vector3(0.3,1.6,2);
    let sem=7;const az=()=>(sem=(sem*16807)%2147483647)/2147483647; // azar con semilla: la escena es igual en cada apertura
    const lienzo=(w,h,f,rep)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);
      const t=new T.CanvasTexture(c);if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}t.anisotropy=4;return t;};
    const mugre=(x,w,h,n,a)=>{for(let i=0;i<n;i++){const px=az()*w,py=az()*h,s=6+az()*38,g=x.createRadialGradient(px,py,0,px,py,s),v=az()*30|0;g.addColorStop(0,`rgba(${v},${v},${v*0.7|0},${az()*a})`);g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(px-s,py-s,s*2,s*2);}};
    // baldosa de piso gastada · azulejo de muro · hormigón
    const tPiso=lienzo(256,256,(x,w,h)=>{x.fillStyle="#2c2e2b";x.fillRect(0,0,w,h);
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=44+az()*18|0;x.fillStyle=`rgb(${v},${v+2},${v-2})`;x.fillRect(i*64+2,j*64+2,60,60);}
      mugre(x,w,h,120,0.5);},[26,26]);
    const tMuro=lienzo(256,256,(x,w,h)=>{x.fillStyle="#4a4c46";x.fillRect(0,0,w,h);
      for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const v=112+az()*26|0;x.fillStyle=`rgb(${v},${v},${v-10})`;x.fillRect(i*64+(j%2)*32+1.5,j*32+1.5,61,29);}
      mugre(x,w,h,200,0.5);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"rgba(0,0,0,.45)");g.addColorStop(0.5,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.5)");x.fillStyle=g;x.fillRect(0,0,w,h);},[1,1]);
    const tHorm=lienzo(128,128,(x,w,h)=>{x.fillStyle="#55574f";x.fillRect(0,0,w,h);mugre(x,w,h,120,0.3);},[1,1]);
    const mat=(o)=>new T.MeshStandardMaterial(Object.assign({roughness:0.85,metalness:0},o));
    const mPiso=mat({map:tPiso,roughness:0.66,color:0x74746e}),mHorm=mat({map:tHorm,roughness:0.7}),mOsc=mat({color:0x16171a,roughness:0.9}),
      mMadera=mat({color:0x5a4632,roughness:0.9}),mSaco=mat({color:0x6c6652,roughness:1}),mFierro=mat({color:0x2a2420,roughness:0.6,metalness:0.4});
    const caja=(m,w,h,d,x,y,z,o)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);if(o){if(o.ry)b.rotation.y=o.ry;if(o.rz)b.rotation.z=o.rz;if(o.rx)b.rotation.x=o.rx;b.castShadow=!!o.sombra;}b.receiveShadow=true;e.add(b);return b;};
    const muro=(w,h,x,y,z,ry,col)=>{const t=tMuro.clone();t.needsUpdate=true;t.repeat.set(w/1.3,h/1.3);
      const m=new T.Mesh(new T.PlaneGeometry(w,h),mat({map:t,roughness:0.55,color:col||0xffffff}));m.position.set(x,y,z);m.rotation.y=ry;m.receiveShadow=true;e.add(m);return m;};
    // piso y cielo del vestíbulo
    const piso=new T.Mesh(new T.PlaneGeometry(42,42),mPiso);piso.rotation.x=-Math.PI/2;piso.position.z=-6;piso.receiveShadow=true;e.add(piso);
    caja(mOsc,20,0.3,19,0,5.35,-6.5);
    // muros: laterales, fondo a los lados de la escalera, dintel y caja de la escalera
    muro(19,5.2,-9,2.6,-6.5,Math.PI/2);muro(19,5.2,9,2.6,-6.5,-Math.PI/2);
    muro(5.8,5.2,-6.1,2.6,3,Math.PI);muro(5.8,5.2,6.1,2.6,3,Math.PI);
    caja(mHorm,6.8,1.4,0.5,0,4.6,3.05);
    muro(10,7,-3.2,3.5,8,Math.PI/2,0x6a6a62);muro(10,7,3.2,3.5,8,-Math.PI/2,0x6a6a62);
    caja(mOsc,6.6,0.3,10,0,7,8);
    // franja de línea (color propio, ocre gastado) a lo largo de los muros
    for(const [w,x,z,ry] of [[19,-8.97,-6.5,Math.PI/2],[19,8.97,-6.5,-Math.PI/2]]){
      const f=new T.Mesh(new T.PlaneGeometry(w,0.34),mat({color:0x8a6a26,roughness:0.6}));f.position.set(x,1.5,z);f.rotation.y=ry;e.add(f);}
    // escalera: 20 peldaños bajos y largos (se ve la salida completa desde abajo), con canto claro gastado
    const mCanto=mat({color:0x9a8f6a,roughness:0.5});
    for(let i=0;i<20;i++){caja(mHorm,6.4,0.13*(i+1),0.45,0,0.065*(i+1),3.225+0.45*i);caja(mCanto,6.4,0.02,0.06,0,0.13*(i+1)+0.004,3.03+0.45*i);}
    caja(mHorm,6.4,2.6,3,0,1.3,13.5);
    // pasamanos
    for(const x of [-3.05,3.05]){const p=caja(mFierro,0.05,0.05,9.6,x,2.25,7.5);p.rotation.x=-Math.atan2(2.6,9);}
    // arriba, en el descanso: barricada a contraluz (sacos, erizos de fierro, reja)
    for(let i=0;i<9;i++)caja(mSaco,0.72,0.24,0.4,-2.8+i*0.7+(az()-0.5)*0.1,2.72,12.2);
    for(let i=0;i<7;i++)caja(mSaco,0.72,0.24,0.4,-2.4+i*0.7,2.96,12.25);
    for(let i=0;i<3;i++)caja(mSaco,0.72,0.24,0.4,-2.1+i*0.7,3.2,12.2);
    for(const [x,z] of [[1.9,12.9],[-0.6,13.4]])for(const [rx,rz] of [[0.75,0.6],[-0.75,0.6],[0,-0.95]]){const v=caja(mFierro,0.09,1.7,0.09,x,3.2,z);v.rotation.set(rx,0,rz);}
    for(let i=0;i<5;i++)caja(mFierro,0.05,2.3,0.05,-3+i*0.62,3.75,14.2);
    caja(mFierro,2.6,0.05,0.05,-1.76,4.85,14.2);caja(mFierro,2.6,0.05,0.05,-1.76,3.3,14.2);
    // afuera: bruma pálida con la silueta de la ciudad en ruinas y la torre del templo a lo lejos
    const tAfuera=lienzo(1024,512,(x,w,h)=>{
      const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#8f9678");g.addColorStop(0.45,"#c9cda6");g.addColorStop(0.8,"#e6e4c0");g.addColorStop(1,"#d9d6b0");x.fillStyle=g;x.fillRect(0,0,w,h);
      const sol=x.createRadialGradient(w*0.56,h*0.5,10,w*0.56,h*0.5,330);sol.addColorStop(0,"rgba(255,250,222,.95)");sol.addColorStop(1,"rgba(255,250,222,0)");x.fillStyle=sol;x.fillRect(0,0,w,h);
      for(const [tono,hueco,base,alto,paso,vela] of [["#c0c49f","rgba(150,155,126,.35)",h*0.62,150,40,3],["#a3a888","rgba(96,101,80,.45)",h*0.7,125,52,2],["#7b8069","rgba(40,44,34,.55)",h*0.8,100,70,1]]){ // tres planos de edificios, más oscuros y nítidos al acercarse
        x.filter=`blur(${vela}px)`;
        for(let px=-20;px<w;px+=paso*(0.7+az()*0.7)){const bw=paso*(0.6+az()*0.6),bh=alto*(0.3+az()*0.7),y0=base-bh,cae=az()<0.45,n=8;
          x.fillStyle=tono;x.beginPath();x.moveTo(px,h);x.lineTo(px,y0);
          if(cae)for(let k=1;k<=n;k++){const d=k/n>0.55?(k/n-0.55)*bh*0.7:0;x.lineTo(px+bw*(k-0.5)/n,y0+d+az()*4);x.lineTo(px+bw*k/n,y0+d+az()*4);} // esquina derrumbada
          x.lineTo(px+bw,cae?y0+bh*0.34:y0);x.lineTo(px+bw,h);x.fill();
          if(!cae&&az()<0.6)x.fillRect(px+bw*(0.2+az()*0.4),y0-7,bw*0.2,8); // caja de escalera o estanque en la azotea
          x.fillStyle=hueco;for(let wy=y0+(cae?bh*0.4:7);wy<base+30;wy+=9)for(let wx=px+4;wx<px+bw-5;wx+=8)if(az()<0.8)x.fillRect(wx,wy,4,5);}
        x.filter="none";const v=x.createLinearGradient(0,base-alto*0.5,0,base+30);v.addColorStop(0,"rgba(214,214,180,0)");v.addColorStop(1,"rgba(214,214,180,.6)");x.fillStyle=v;x.fillRect(0,0,w,h); // bruma a sus pies
      }
      // torre del templo: lejos, a la izquierda, con su cruz
      x.fillStyle="#a9ad8c";x.beginPath();x.moveTo(250,h*0.64);x.lineTo(262,h*0.3);x.lineTo(280,h*0.2);x.lineTo(298,h*0.3);x.lineTo(310,h*0.64);x.fill();
      x.fillRect(277,h*0.11,6,h*0.1);x.fillRect(268,h*0.14,24,5);
      const v=x.createLinearGradient(0,h*0.55,0,h);v.addColorStop(0,"rgba(214,214,180,0)");v.addColorStop(1,"rgba(214,214,180,.55)");x.fillStyle=v;x.fillRect(0,0,w,h);
    });
    const afuera=new T.Mesh(new T.PlaneGeometry(30,15),new T.MeshBasicMaterial({map:tAfuera,fog:false}));afuera.position.set(0,6.4,19);afuera.rotation.y=Math.PI;e.add(afuera);
    // utilería del refugio: cajones, sacos, bidones
    const S={sombra:true};
    caja(mMadera,1.1,0.8,0.9,-5.3,0.4,0.6,{ry:0.2,sombra:true});caja(mMadera,0.9,0.7,0.8,-5.4,1.15,0.65,{ry:-0.15,sombra:true});caja(mMadera,0.8,0.6,0.8,5.6,0.3,0.9,{ry:0.5,sombra:true});
    for(const [n,x0,y] of [[5,3.3,0.12],[4,3.65,0.36],[2,4.0,0.6]])for(let i=0;i<n;i++)caja(mSaco,0.7,0.23,0.4,x0+i*0.72+(az()-0.5)*0.08,y,2.3+(az()-0.5)*0.08,{ry:(az()-0.5)*0.25,sombra:true});
    caja(mat({color:0x556b4a,roughness:0.7}),0.36,0.48,0.18,4.2,0.24,-0.2,{ry:0.4,sombra:true});caja(mat({color:0x7a3b2a,roughness:0.7}),0.36,0.48,0.18,4.55,0.24,0.1,{ry:-0.3,sombra:true});
    // tambor con fuego (a la izquierda): la luz cálida del refugio
    const tambor=new T.Mesh(new T.CylinderGeometry(0.3,0.28,0.9,18,1,true),mat({color:0x3a2c24,roughness:0.75,metalness:0.3,side:T.DoubleSide}));tambor.position.set(-3.9,0.45,2.1);tambor.castShadow=true;e.add(tambor);
    const brasa=new T.Mesh(new T.CircleGeometry(0.27,18),new T.MeshBasicMaterial({color:0xff7a22,fog:false}));brasa.rotation.x=-Math.PI/2;brasa.position.set(-3.9,0.8,2.1);e.add(brasa);
    const tLuz=lienzo(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(0.3,"rgba(255,255,255,.5)");g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.fillRect(0,0,w,h);});
    const brillo=(col,x,y,z,s,op)=>{const p=new T.Sprite(new T.SpriteMaterial({map:tLuz,color:col,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:op==null?1:op,fog:false}));p.position.set(x,y,z);p.scale.set(s,s,1);e.add(p);return p;};
    this.llamas=[brillo(0xff8a2a,-3.9,1.05,2.1,0.9,0.9),brillo(0xffb04a,-3.85,1.25,2.1,0.6,0.8),brillo(0xffd27a,-3.93,0.95,2.1,0.45,0.9)];
    this.fuego=new T.PointLight(0xff8f45,1.5,13,2);this.fuego.position.set(-3.8,1.35,1.7);e.add(this.fuego);
    // guirnalda de ampolletas cruzando el vestíbulo
    {const a=[-8.9,4.3,-1.6],b=[8.9,4.1,0.8],pts=[];
      for(let i=0;i<=24;i++){const u=i/24,y=a[1]+(b[1]-a[1])*u-1.1*Math.sin(Math.PI*u);pts.push(new T.Vector3(a[0]+(b[0]-a[0])*u,y,a[2]+(b[2]-a[2])*u));
        if(i%3===1){const amp=new T.Mesh(new T.SphereGeometry(0.045,8,6),new T.MeshBasicMaterial({color:0xffd9a0,fog:false}));amp.position.copy(pts[i]).y-=0.07;e.add(amp);brillo(0xffb060,pts[i].x,pts[i].y-0.07,pts[i].z,0.5,0.55);}}
      e.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x0c0c0c})));}
    const ampolleta=new T.PointLight(0xffc888,0.55,14,2);ampolleta.position.set(3.2,3.1,-2.6);e.add(ampolleta);
    // luces: la de afuera entra por la escalera (pálida, con sombras largas hacia la cámara) y un relleno tenue
    e.add(new T.HemisphereLight(0x8d947c,0x2b2622,0.34));
    const sol=this.sol=new T.SpotLight(0xe2e6c6,1.55,0,0.5,0.6,0);sol.position.set(0.4,8.2,15.5);sol.target.position.set(0,0.4,-2.2);
    sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.camera.near=6;sol.shadow.camera.far=30;sol.shadow.bias=-0.0006;sol.shadow.radius=3;e.add(sol,sol.target);
    // relleno desde la cámara: sin él las caras quedan negras a contraluz (cuadro() lo sube al elegir)
    const cara=this.cara=new T.DirectionalLight(0xc9d2cf,CONFIG.pantalla.inicioCara.portada);cara.position.set(-3,3.2,-9);cara.target.position.set(0,1.3,1);e.add(cara,cara.target);
    // foco de trabajo sobre la vocación elegida
    const foco=this.foco=new T.SpotLight(0xfff0dc,0,16,0.3,0.7,1.3);foco.position.set(0,4.6,-5);e.add(foco,foco.target);
    // haces de luz en la bruma: cartones aditivos de cara a la cámara, a distintas profundidades
    const tHaz=lienzo(512,512,(x,w,h)=>{x.clearRect(0,0,w,h);
      for(let i=0;i<26;i++){const cx=w*(0.5+(az()-0.5)*0.22),an=(az()-0.5)*1.05,lar=h*(0.75+az()*0.3),anc=14+az()*46;
        const g=x.createLinearGradient(cx,h*0.05,cx+Math.sin(an)*lar,h*0.05+Math.cos(an)*lar);g.addColorStop(0,`rgba(255,255,235,${0.05+az()*0.07})`);g.addColorStop(1,"rgba(255,255,235,0)");
        x.fillStyle=g;x.beginPath();x.moveTo(cx-6,h*0.05);x.lineTo(cx+6,h*0.05);x.lineTo(cx+Math.sin(an)*lar+anc,h*0.05+Math.cos(an)*lar);x.lineTo(cx+Math.sin(an)*lar-anc,h*0.05+Math.cos(an)*lar);x.fill();}
      const g=x.createRadialGradient(w/2,h*0.12,4,w/2,h*0.12,w*0.5);g.addColorStop(0,"rgba(255,255,235,.5)");g.addColorStop(1,"rgba(255,255,235,0)");x.fillStyle=g;x.fillRect(0,0,w,h);});
    this.haces=[[2.6,11,0.5],[0.6,12,0.34],[-2.4,13,0.16]].map(([z,s,op])=>{
      const m=new T.Mesh(new T.PlaneGeometry(s,s),new T.MeshBasicMaterial({map:tHaz,color:0xd9dcb8,blending:T.AdditiveBlending,transparent:true,opacity:op,depthWrite:false,fog:false}));
      m.position.set(0.2,5.6-s*0.5+1.2,z);m.rotation.y=Math.PI;m.userData.op=op;e.add(m);return m;});
    // polvo en suspensión
    {const n=420,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(az()-0.5)*11;p[i*3+1]=az()*4.6;p[i*3+2]=-6+az()*11;}
      const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(p,3));
      this.polvo=new T.Points(g,new T.PointsMaterial({map:tLuz,color:0xdfe0c0,size:0.05,transparent:true,opacity:0.5,blending:T.AdditiveBlending,depthWrite:false,fog:false}));e.add(this.polvo);}
    // el perro del veterinario, sentado a su lado
    {const dog=this.perro=new T.Group(),dB=new T.Group(),h=new T.Group(),c=new T.Group(),dL=[];
      dog.add(dB);h.position.set(0,6.4*V2,-7.2*V2);c.position.set(0,9*V2,5*V2);c.rotation.x=-0.7;dB.add(h,c);
      for(const [lx,lz] of [[-2,-3.3],[2,-3.3],[-2,3.3],[2,3.3]]){const up=new T.Group();up.position.set(lx*V2,6*V2,lz*V2);dB.add(up);const lo=new T.Group();lo.position.y=-3*V2;up.add(lo);dL.push({up,lo});}
      dog.position.set(-0.62,0,-1.45);dog.rotation.y=-0.2;e.add(dog);dog.updateMatrixWorld(true);
      PR.vestirPerro(dB,h,c,dL);
      dL.forEach((l,i)=>{if(i<2)l.up.rotation.x=-0.3;else{l.up.rotation.x=1.15;l.lo.rotation.x=-1.8;}});
      dB.position.y=-0.07;dB.rotation.x=0.38;h.rotation.x=-0.23;
      this.perroP={dB,h,c};}
    addEventListener("pointermove",ev=>{this.mouse.x=ev.clientX/innerWidth*2-1;this.mouse.y=ev.clientY/innerHeight*2-1;});
  },

  cuadro(){
    if(!this.viva)return;
    requestAnimationFrame(()=>this.cuadro());
    const t0=performance.now(),dt=Math.min(0.1,(t0-this.antes)/1000),c=$("vista"),w=c.clientWidth,h=c.clientHeight;this.antes=t0;
    if(!w||!h)return;
    const calmo=matchMedia("(prefers-reduced-motion:reduce)").matches,t=this.t+=dt,p=Math.min(1.5,devicePixelRatio||1,Math.sqrt(CONFIG.mundo.resolucionMenu/(w*h)));
    if(c.width!==Math.floor(w*p)||c.height!==Math.floor(h*p)){this.r.setPixelRatio(p);this.r.setSize(w,h,false);this.cam.aspect=w/h;}
    if(this.faltan.length&&this.cuadros++>1)this.cuerpo(this.faltan.shift());
    const elige=this.fase==="elige",k=x=>1-Math.exp(-x*dt);
    // personajes: la elegida avanza un paso y gira; las demás vuelven a su lugar
    // ya de cerca se dibuja solo la elegida: las demás y el perro de otro no se ven ni gastan
    let foco=null;const E=elige&&this.cuerpos[this.elegida],cerca=!!E&&this.cp.z>E.s.z-5.2;
    for(const id in this.cuerpos){
      const C=this.cuerpos[id],s=C.s,L=C.L,sel=elige&&id===this.elegida,tz=L[1]-(sel?this.PASO:0),dz=tz-s.z,v=1.9;
      const pz=s.z;
      s.z=Math.abs(dz)<v*dt?tz:s.z+Math.sign(dz)*v*dt;s.vx=0;s.vz=(s.z-pz)/Math.max(dt,0.001);
      if(sel){
        foco=C;
        if(s.z===tz&&this.arrastre===null&&!calmo&&(this.quieto-=dt)<=0)s.face+=dt*0.5;
      }else{let d=L[2]-s.face;d-=Math.round(d/6.2832)*6.2832;s.face+=d*k(5);}
      if(C.K.player.visible=sel||!cerca&&!this.APARTE[id])animarCuerpo(s,C.K,dt,{ix:0,iz:0},s,false);
    }
    // perro: sentado, mueve la cola y mira; acompaña al veterinario cuando lo eligen
    if(this.perroP&&(this.perro.visible=!elige||this.elegida==="veterinario")){const P=this.perroP,V=this.cuerpos.veterinario,tz=-1.45-(V?V.L[1]-V.s.z:0);
      this.perro.position.z+=(tz-this.perro.position.z)*k(3);
      P.c.rotation.y=Math.sin(t*7)*0.5;P.h.rotation.y=0.35*Math.sin(t*0.6);P.dB.position.y=-0.07+Math.sin(t*2.2)*0.004;}
    // luces: el fuego titila; el foco busca a la elegida y el resto se apaga un poco
    const f=1.5+0.22*Math.sin(t*11)+0.14*Math.sin(t*23.7)+0.1*Math.sin(t*5.3);
    this.fuego.intensity=f*(elige?0.7:1);
    this.llamas.forEach((l,i)=>{const s=[0.9,0.6,0.45][i]*(1+0.18*Math.sin(t*(9+i*4)+i));l.scale.set(s,s*1.25,1);l.position.y=[1.05,1.25,0.95][i]+0.04*Math.sin(t*(7+i*3));});
    this.cara.intensity+=((foco?CONFIG.pantalla.inicioCara.elige:CONFIG.pantalla.inicioCara.portada)-this.cara.intensity)*k(4);
    this.foco.intensity+=((foco?1.2:0)-this.foco.intensity)*k(4);
    if(foco){const s=foco.s;this.foco.position.lerp(_viA.set(s.x-1.2,4.6,s.z-3.6),k(4));this.foco.target.position.lerp(_viB.set(s.x,1,s.z),k(6));}
    this.haces.forEach((m,i)=>{m.material.opacity=m.userData.op*(elige?0.6:1)*(1+(calmo?0:0.12*Math.sin(t*0.5+i*2)));});
    // polvo: deriva lenta hacia la cámara y sube
    if(!calmo){const a=this.polvo.geometry.attributes.position,q=a.array;
      for(let i=0;i<q.length;i+=3){q[i]+=Math.sin(t*0.3+i)*0.0025;q[i+1]+=dt*(0.03+0.02*Math.sin(i));q[i+2]-=dt*0.06;if(q[i+1]>4.6)q[i+1]=0;if(q[i+2]<-6)q[i+2]=5;}
      a.needsUpdate=true;}
    // cámara: en la portada mira a la cuadrilla desde abajo, corrida para dejar el título a la izquierda; al elegir va a la vocación
    const mx=calmo?0:this.mouse.x,my=calmo?0:this.mouse.y;
    if(foco){const s=foco.s;_viA.set(s.x+0.1+mx*0.15,1.12-my*0.06,s.z-4.15);_viB.set(s.x,0.97,s.z);}
    else{const d=calmo?0:Math.sin(t*0.11)*0.4;_viA.set(0.3+d+mx*0.3,0.62-my*0.08,-7.7);_viB.set(0.3+d*0.3,1.6,2);}
    this.cp.lerp(_viA,k(2.6));this.ct.lerp(_viB,k(3.2));
    this.lado+=((foco?-0.035:0.085)-this.lado)*k(2.6);
    this.cam.position.copy(this.cp);this.cam.lookAt(this.ct);
    this.cam.setViewOffset(w,h,-this.lado*w,0,w,h);
    ROPA.en(true);if(THREE.LUZ)Object.assign(THREE.LUZ,CONFIG.mundo.luzLineal.inicio);this.r.render(this.esc,this.cam);ROPA.en(false);
  }
};
const _viA=new THREE.Vector3(),_viB=new THREE.Vector3();

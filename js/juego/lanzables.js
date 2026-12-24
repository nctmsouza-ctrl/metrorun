/* Metrorunners · js/juego/lanzables.js — molotov, bengala, fuegos artificiales y granada de humo: cómo se lanzan y lo que dejan donde caen
   ("zonas": fuego, luz roja, ruido y humo; también las de la pistola de bengalas). Los números están en CONFIG.armas y CONFIG.efectos.
   El vuelo es el de cualquier proyectil (lanzar y updVuelo, armas.js). Jugando solo, la zona la crea este PC; en red, se avisa dónde cayó
   y la crea el servidor (redPasoEnemigos, red-enemigos.js), que es quien quema y engaña a los enemigos; aquí solo se dibuja.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const ZONAS=[],EFEC=CONFIG.efectos;let zonaSig=1;
// t: s que lleva (negativo: todavía no empieza) · j: quién la puso (el daño del fuego cuenta como suyo)
function zonaNueva(tipo,x,y,z,j,op){
  const c=EFEC[tipo]||HABZ[tipo],dura=op&&op.dura||c.dura||1e9; // jid: número de quien la puso · p2: segundo punto o dirección (habilidades.js)
  return {id:op&&op.id||zonaSig++,tipo,c,x,y,z,j,jid:op&&op.jid!==undefined?op.jid:j?j.id:0,p2:op&&op.p2||null,dura,t:op&&op.t!==undefined?op.t:-(c.espera||0),tic:0,v:null};
}
// la zona que deja un arma donde cayó. golpe: le dio de lleno a un enemigo
function zonaDeArma(a,x,y,z,j,golpe){
  const tipo=golpe&&a.zonaGolpe||a.zona,c=EFEC[tipo];
  if(ZONAS.filter(z=>!z.c.hab).length>=EFEC.maximo)zonaBorra(ZONAS.findIndex(z=>!z.c.hab));
  const n=zonaNueva(tipo,x,y,z,j,{dura:c.dura*(a.duraAfin&&j&&afinDe(j,a)?a.duraAfin:1)});
  ZONAS.push(n);return n;
}
function zonaBorra(i){const z=ZONAS.splice(i,1)[0];if(z.v)(z.c.hab?HV:ZV).quita(z);}
// altura donde queda lo que cayó en (x,z) desde la altura y: el techo o mueble que haya debajo, o la calle
function pisoBajo(x,y,z){
  let p=enHondo(x,z)?-9:0;
  for(const b of qBoxes(x-0.05,x+0.05,z-0.05,z+0.05))if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.y1<=y+0.25&&b.y1>p)p=b.y1;
  return p;
}
// un lanzable o una bengala tocó algo. d: dirección que traía · e: enemigo al que le dio, si fue a uno
function zonaCae(s,a,x,y,z,d,e){
  if(e){x=e.x;z=e.z;y=e.y+0.5;}
  else{const h=Math.hypot(d[0],d[2])||1;x-=d[0]/h*0.25;z-=d[2]/h*0.25;} // un poco hacia atrás: no queda dentro del muro
  y=pisoBajo(x,y+0.1,z);
  if(!ZR.ajeno)emitNoise(x,z,a.ruido,"golpe");
  if(!SIN_DIBUJO)ZV.cae(s.id,x,y,z);
  if(!enRed)zonaDeArma(a,x,y,z,s.j,!!e);
  else if(!ZR.ajeno)ZR.zonas.push([s.id,red2(x),red2(y),red2(z),e?1:0]);
}
// ¿el enemigo e deja de ver al jugador st, que está a d metros? Humo entre los dos, o una luz o un ruido que lo distrae
function zonaCiega(e,st,d){
  for(const z of ZONAS){
    const c=z.c;
    if(z.t<0||c.activo&&z.t>c.activo)continue;
    if(c.toca){
      if(d<c.toca||z.t<0.5)continue;
      const dx=st.x-e.x,dz=st.z-e.z,t=clamp(((z.x-e.x)*dx+(z.z-e.z)*dz)/(dx*dx+dz*dz||1),0,1);
      if(Math.hypot(e.x+dx*t-z.x,e.z+dz*t-z.z)<c.radio*0.92&&Math.abs(lerp(e.y,st.y,t)+1-z.y)<4)return true;
    }else if(c.distrae&&!e.isBoss&&d>c.distrae&&Math.hypot(e.x-z.x,e.z-z.z)<c.atrae)return true;
  }
  return false;
}
// cada cuadro (o paso del servidor). Los efectos sobre los enemigos solo los hace quien manda: este PC jugando solo, o el servidor
function updZonas(dt){
  const manda=!enRed;
  for(let i=ZONAS.length-1;i>=0;i--){
    const z=ZONAS[i],c=z.c;
    z.t+=dt;
    if(z.t>=z.dura){zonaBorra(i);continue;}
    if(c.hab){if(manda)habZona(z,dt);if(!SIN_DIBUJO)HV.dibuja(z,dt);continue;}
    if(manda&&z.t>=0&&(z.tic-=dt)<=0){
      if(c.atrae){z.tic=1;NOISES.push({x:z.x,z:z.z,r:c.atrae,life:1.1,type:"world"});if(NOISES.length>28)NOISES.shift();}
      else if(c.quema){
        z.tic=0.25;
        for(const e of enemies)if(e.hp>0&&Math.hypot(e.x-z.x,e.z-z.z)<c.radio+e.r&&Math.abs(e.y+(e.air||0)-z.y)<2){
          if(!(e.quema>0))e.quemaT=0;
          e.quema=c.quema;e.quemaD=c.dano;e.quemaJ=z.j;
        }
      }else z.tic=1;
    }
    if(!SIN_DIBUJO)ZV.dibuja(z,dt);
  }
  if(manda)for(const e of enemies.slice())if(e.quema>0){ // arder: daño cada medio segundo, también un rato después de salir del fuego
    e.quema-=dt;
    if((e.quemaT-=dt)>0)continue;
    e.quemaT=0.5;
    hitEnemy(e,e.quemaD*0.5,0,1,0.01,0.01,players.includes(e.quemaJ)?e.quemaJ:players[0]);
  }
  if(!SIN_DIBUJO&&!efectosMudos)for(const e of enemies)if(e.g.visible&&Math.random()<dt*7&&(e.quema>0||enRed&&ZONAS.some(z=>z.c.quema&&z.t>0&&Math.hypot(e.x-z.x,e.z-z.z)<z.c.radio+e.r)))
    puff(e.x+(Math.random()-0.5)*0.4,e.y+e.h*(0.3+Math.random()*0.5),e.z+(Math.random()-0.5)*0.4,1,Math.random()<0.5?0xff8a2a:0xffc24a,0.5,1.6,-2,0.45);
}

/* ================= En la mano: mantener clic apunta (se ve la curva), soltar lanza, clic derecho se arrepiente ================= */
// G: saca un lanzable; con uno ya en la mano, pasa al otro tipo
function empunarLanzable(){
  const b=enMano();if(!b)return;
  const L=["lanzable","lanzable2"].map(r=>b.ranura(r)).filter(Boolean);
  if(!L.length){toast("NO LLEVAS LANZABLES","#ffad95");return;}
  const id=L[(L.indexOf(AR.id)+1)%L.length];
  if(id!==AR.id)empunar(id);else cambiarArma();
}
function lanzableEntrada(gat,flanco,arrepiente){
  if(arrepiente&&AR.prep){AR.prep=false;AR.nolanza=true;}
  if(!gat){
    if(AR.prep&&!AR.nolanza)disparar();
    AR.prep=AR.nolanza=false;
  }else if(!AR.nolanza&&!AR.vuelve&&(flanco||AR.prep))AR.prep=AR.cd<=0&&zonaCombate()&&armaCargada()>0;
}
function arrojar(a){
  if(AR.cd>0||AR.golpe>0||armaCargada()<=0)return false;
  AR.cd=AR.golpeT=a.cad;AR.golpe=a.golpe;AR.prep=false;
  // el brazo parte arriba, donde quedó al apuntar
  AR.golpeT=a.cad*0.73;
  encarar(cam.yaw,0.5);
  sfxArma(AR.id,"tiro");
  return true;
}
const miraLanzable=a=>apuntar(st.x,st.y+alturaTiro(st),st.z,a.alcance,0);
// la mano se abre: sale el objeto
function soltarLanzable(a){
  const b=enMano();
  if(!b||b.quantity(AR.id)<=0||st.hp<=0)return;
  const m=miraLanzable(a);
  encarar(Math.atan2(-m.d[0],-m.d[2]),0.3);
  dispararArma(players[0],AR.id,m.d,{mul:danoArma(),dist:m.dist});
  b.gastar(AR.id);AR.tiros++;AR.vuelve=0.45;retroLanza();
}
// curva que va a seguir y dónde cae
let curvaEl=null,curvaAro=null;
function updLanzable(dt,a){
  if(AR.vuelve>0&&(AR.vuelve-=dt)<=0){
    AR.vuelve=0;
    if(armaCargada()<=0){ // se acabaron: el otro tipo no, vuelve el arma de antes
      const b=enMano(),id=[AR.antes,b?.ranura("principal"),b?.ranura("secundaria")].find(q=>q&&b&&b.quantity(q))||"tubo";
      AR.golpeT=0;empunar(id);
    }
  }
  if(SIN_DIBUJO)return;
  const ver=!!a.lanza&&AR.prep;
  // con la mano recién abierta no se ve nada en ella
  for(const g of [CUERPO.armaG,fpArma.g])if(g&&g.children[0])g.children[0].visible=!(a.lanza&&AR.vuelve>0);
  if(!curvaEl&&ver){
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(96*3),3));
    curvaEl=new THREE.Points(g,new THREE.PointsMaterial({map:glowTex,color:0xffe2b0,size:0.26,transparent:true,depthWrite:false,depthTest:false,opacity:0.9,fog:false}));
    curvaAro=new THREE.Mesh(new THREE.RingGeometry(0.42,0.52,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffe2b0,transparent:true,opacity:0.8,depthWrite:false,fog:false}));
    curvaEl.frustumCulled=curvaAro.frustumCulled=false;scene.add(curvaEl,curvaAro);
  }
  if(!curvaEl)return;
  curvaEl.visible=curvaAro.visible=ver;
  if(!ver)return;
  encarar(cam.yaw,0.12);
  const m=miraLanzable(a),v=a.vel,P=curvaEl.geometry.attributes.position,g=a.caida,h=1/45;
  let x=st.x,y=st.y+alturaTiro(st),z=st.z,vx=m.d[0]*v,vy=m.d[1]*v+0.5*g*Math.min(m.dist,a.alcance)/v,vz=m.d[2]*v,n=0;
  for(;n<95;n++){
    const L=Math.hypot(vx,vy,vz)*h,dx=vx*h/L,dy=vy*h/L,dz=vz*h/L,w=Math.min(rayoMuro(x,y,z,dx,dy,dz,L+0.02),dy<0&&!enHondo(x,z)?(0.02-y)/dy:Infinity);
    {const q=0.5*Math.max(0,1-n/14);P.setXYZ(n,x-m.d[2]*q,y,z+m.d[0]*q);} // parte de la mano, a la derecha: de frente taparía la mira
    if(w<L){x+=dx*w;y+=dy*w;z+=dz*w;break;}
    x+=dx*L;y+=dy*L;z+=dz*L;vy-=g*h;
  }
  curvaEl.geometry.setDrawRange(1,Math.max(0,Math.min(95,n)-1));P.needsUpdate=true;
  curvaAro.position.set(x,pisoBajo(x,y+0.1,z)+0.06,z);
}

/* ================= Dibujo y sonido de las zonas ================= */
const ZV=SIN_DIBUJO?null:(()=>{
  // lengua de fuego: gota clara que se afina hacia arriba
  const llamaTex=(()=>{
    const c=mkCanvas(64,128),g=c.getContext("2d");
    for(let i=0;i<26;i++){
      const u=i/25,y=112-u*92,r=26*Math.pow(1-u,0.8)+2,q=g.createRadialGradient(32,y,0,32,y,r);
      q.addColorStop(0,"rgba(255,255,255,.17)");q.addColorStop(1,"rgba(255,255,255,0)");
      g.fillStyle=q;g.fillRect(0,0,64,128);
    }
    return new THREE.CanvasTexture(c);
  })();
  const suelo=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),AD=THREE.AdditiveBlending,NO=THREE.NormalBlending;
  const R=(a,b)=>a+Math.random()*(b-a);
  // una nube de imágenes que nacen, suben y se apagan en ciclo. k0→k1: tamaño · h: cuánto sube · v: ciclos por segundo
  function nube(z,n,o){
    for(let i=0;i<n;i++){
      const m=new THREE.SpriteMaterial({map:o.tex,color:o.col[i%o.col.length],blending:o.mez,transparent:true,depthWrite:false,opacity:0,fog:o.mez===NO});
      const s=new THREE.Sprite(m),a=R(0,6.283),r=o.r*Math.sqrt(Math.random());
      if(o.gira)m.rotation=R(0,6.283);
      z.v.g.add(s);z.v.l.push({s,o,f:Math.random(),x:Math.cos(a)*r,z:Math.sin(a)*r,k:R(0.75,1.25),w:R(0.8,1.2),b:r/(o.r||1),y:o.y+(o.alto||0)*Math.random()*(1-0.5*r/(o.r||1))});
    }
  }
  function piso(z,col,k,op){
    const m=new THREE.Mesh(suelo,new THREE.MeshBasicMaterial({map:glowTex,color:col,blending:AD,transparent:true,depthWrite:false,opacity:op,fog:false}));
    m.scale.setScalar(k);m.position.y=0.05;z.v.g.add(m);z.v.piso=m;z.v.pisoOp=op;
  }
  function luz(z,col,k,alto){z.v.luz={x:z.x,y:z.y+alto,z:z.z,col,k};LS.push(z.v.luz);}
  const H={
    fuego(z){
      const r=z.c.radio;
      nube(z,r>2?46:10,{tex:llamaTex,col:[0xff7a1e,0xffa030,0xff5a12,0xffc860],mez:AD,r:r*0.85,h:r>2?1.5:0.9,v:1.4,k0:r>2?[1.25,2.3]:[0.8,1.5],k1:[0.55,1.5],op:1,y:r>2?0.7:0.45});
      nube(z,r>2?7:3,{tex:smokeTex,col:[0x1c1a1c],mez:NO,r:r*0.5,h:4.5,v:0.4,k0:[1,1],k1:[3.4,3.4],op:0.5,y:1.3,gira:1});
      piso(z,0xff6a1a,r*3.2,0.6);luz(z,0xff7a28,r>2?1.5:0.8,1.2);
    },
    bengala(z){
      nube(z,10,{tex:smokeTex,col:[0xd24a3a,0xa83a34,0x7a3432],mez:NO,r:0.12,h:5.5,v:0.28,k0:[0.35,0.35],k1:[2.6,2.6],op:0.42,y:0.2,gira:1});
      nube(z,3,{tex:glowTex,col:[0xff2a1a],mez:AD,r:0.02,h:0.05,v:5,k0:[2.4,2.4],k1:[3.2,3.2],op:0.55,y:0.15});
      nube(z,2,{tex:glowTex,col:[0xffd0c0],mez:AD,r:0.02,h:0.03,v:9,k0:[0.5,0.5],k1:[0.35,0.35],op:1,y:0.1});
      piso(z,0xff2a1a,9,0.5);luz(z,0xff3020,1.7,1.4);
    },
    fuegos(z){
      const c=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,0.22,8),new THREE.MeshLambertMaterial({color:0xb8433a}));c.position.y=0.11;z.v.g.add(c);z.v.caja=c;
      z.v.sig=0;z.v.luz={x:z.x,y:z.y+6,z:z.z,col:0xffd080,k:0.01};LS.push(z.v.luz);
      z.v.des=glow(0xffffff,1,1,0);z.v.g.add(z.v.des);
    },
    humo(z){
      const r=z.c.radio;
      nube(z,60,{tex:smokeTex,col:[0x6f7578,0x5c6266,0x83888a,0x4c5256],mez:NO,r:r*0.85,h:1.5,v:0.1,k0:[1.9,1.9],k1:[3.6,3.6],op:0.95,y:0.45,alto:2,gira:1});
      nube(z,5,{tex:smokeTex,col:[0x9aa0a0],mez:NO,r:0.1,h:2.6,v:0.7,k0:[0.4,0.4],k1:[2.6,2.6],op:0.6,y:0.1,gira:1});
    }
  };
  const COL=[0xffc24a,0x40e0ff,0xff5ad0,0x7aff6a,0xffffff,0xff7a3a];
  const oye=(z,R)=>clamp(1-Math.hypot(z.x-st.x,z.z-st.z)/R,0,1);
  const suena=(id,ac,z,R)=>{const v=oye(z,R);if(v>0.02)audDesde(z,()=>sfxArma(id,ac,1,v));};
  function explota(z){ // un fuego artificial: estallido de color arriba y trueno
    const v=z.v,a=R(0,6.283),r=R(0,2.2),y=R(6,10),c=COL[Math.floor(Math.random()*COL.length)];
    const x=z.x+Math.cos(a)*r,q=z.z+Math.sin(a)*r;
    puff(x,z.y+y,q,46,c,7,5,5,0.9,CHISPA);puff(x,z.y+y,q,12,0xffffff,3,2,5,0.5,CHISPA);
    v.des.position.set(x-z.x,y,q-z.z);v.des.material.color.setHex(c);v.desT=0.28;
    v.luz.x=x;v.luz.y=z.y+y;v.luz.z=q;v.luz.col=c;v.luz.k=2;
    suena("fuegos","estalla",z,170);
  }
  return {
    // el instante en que toca el suelo
    cae(id,x,y,z){
      const p={x,z};
      if(id==="molotov"){puff(x,y+0.3,z,18,0xffa040,4.5,3.2);puff(x,y+0.2,z,8,0xbfd8c8,4,2.4);suena(id,"cae",p,60);}
      else if(id==="pistBengala"){puff(x,y+0.2,z,12,0xff5a3a,3,2.4);suena(id,"cae",p,45);}
      else{puff(x,y+0.1,z,4,0x9a968c,1.4,1);suena(id,"cae",p,30);}
    },
    dibuja(z,dt){
      if(z.t<0&&z.c.ver!=="fuegos")return;
      if(!z.v){z.v={g:new THREE.Group(),l:[],son:0};z.v.g.position.set(z.x,z.y,z.z);H[z.c.ver](z);scene.add(z.v.g);}
      const v=z.v,vida=clamp(Math.min((z.t+0.05)/(z.c.ver==="humo"?1.6:0.35),(z.dura-z.t)/(z.c.ver==="humo"?4:1.2)),0,1);
      for(const p of v.l){
        const o=p.o;p.f+=dt*o.v*p.w;if(p.f>=1)p.f-=1;
        const u=p.f,op=Math.min(1,u*5)*(1-u)*1.25,s=p.s,abre=o.mez===NO?1+u*0.35:1-u*0.35;
        s.position.set(p.x*abre,p.y+o.h*u*p.k,p.z*abre);
        const k=p.k*(o.tex===llamaTex?(1.15-0.45*p.b):1);
        s.scale.set(lerp(o.k0[0],o.k1[0],u)*k,lerp(o.k0[1],o.k1[1],u)*k,1);
        s.material.opacity=o.op*Math.min(1,op)*vida;
      }
      if(v.piso)v.piso.material.opacity=v.pisoOp*vida*(0.8+Math.random()*0.25);
      if(v.luz&&z.c.ver!=="fuegos")v.luz.k=Math.max(0.01,(v.k0||(v.k0=v.luz.k))*vida*(0.85+Math.random()*0.2));
      v.son-=dt;
      if(z.c.ver==="fuegos"){
        if(z.t<0){if(Math.random()<dt*30)puff(z.x,z.y+0.28,z.z,1,0xffd080,0.8,1.2,6,0.3);}
        else if(z.t<z.dura-0.8&&(v.sig-=dt)<=0){v.sig=R(0.22,0.55);explota(z);puff(z.x,z.y+0.3,z.z,5,0xffd080,0.7,9,4,0.6);}
        v.desT=Math.max(0,(v.desT||0)-dt);const k=v.desT/0.28;v.des.material.opacity=k;v.des.scale.setScalar(2+9*(1-k));v.luz.k=Math.max(0.01,2*k);
      }else if(v.son<=0){
        v.son=z.c.ver==="fuego"?0.22:z.c.ver==="humo"?(z.t<6?0.45:9):0.5;
        suena({fuego:"molotov",bengala:"bengalaMano",humo:"humo"}[z.c.ver],"arde",z,z.c.ver==="fuego"?28:20);
      }
      if(z.c.ver==="bengala"&&Math.random()<dt*22)puff(z.x,z.y+0.12,z.z,1,0xff8a6a,1.8,2.4,9,0.45);
      if(z.c.ver==="fuego"&&Math.random()<dt*8)puff(z.x+R(-1,1)*z.c.radio*0.6,z.y+0.6,z.z+R(-1,1)*z.c.radio*0.6,1,0xffa040,0.6,2.4,-1,0.9);
    },
    quita(z){
      scene.remove(z.v.g);
      z.v.g.traverse(o=>{if(o.material)o.material.dispose();});
      if(z.v.caja)z.v.caja.geometry.dispose();
      const i=LS.indexOf(z.v.luz);if(i>=0)LS.splice(i,1);
    }
  };
})();

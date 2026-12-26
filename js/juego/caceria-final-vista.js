/* Metrorunners · js/juego/caceria-final-vista.js — el final de cada jefe en pantalla (reglas en caceria-final.js): el refugio cerrado del Ariete, el plato y el perro del Ahogado, el tablero y las luces del Tendido, las velas de la lista del Sudario.
   Lo suyo se ve desde que él escapa hasta que uno se va de ahí. Las luces y el perro quedan después de que cae. Atajos: ?mision=caceria-final, caceria-ariete-final, caceria-tendido-final, caceria-sudario-final.
   Solo navegador. Script clásico: va después de caceria-jefes-vista.js; el orden de carga de index.html importa. */
"use strict";
const CFV={g:null,k:"",u:null,mano:null,manda:0,t:0,ci:null,vk:-1,poses:new Map(),luz:null},CFV_HACE={};
const cfvYo=()=>players[0].id,cfvHace=(que,dato)=>cazHace(que,dato),cfvOye=(k,x,z,v=1,o)=>{const n=v*clamp(1.2-Math.hypot(st.x-x,st.z-z)/55,0,1);if(n>0.03)sfx(k,{v:n,en:{x,y:groundYAt(x,z)+1.2,z},...o});};
const cfvPon=(g,geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
const cfvJefe=()=>{const q=CAZ.p.quien;return enemies.find(e=>e.hp>0&&cazQuien(e)===q)||null;};
// letrero pintado a mano: L, los renglones
function cfvLetras(L,ancho,alto,color,fondo){
  const c=mkCanvas(1024,Math.round(1024*alto/ancho)),k=c.getContext("2d"),R=aRand(L.join("").length*17+3);if(fondo){k.fillStyle=fondo;k.fillRect(0,0,c.width,c.height);}
  const h=c.height/(L.length+0.6);k.textAlign="center";k.fillStyle=color;
  L.forEach((s,i)=>{let n=h*0.86;do k.font="700 "+n+"px 'Arial Narrow',Impact,sans-serif";while(k.measureText(s).width>940&&(n*=0.94)>12);k.save();k.translate(512+(R()-0.5)*20,h*(i+1));k.rotate((R()-0.5)*0.03);k.fillText(s,0,0);k.restore();});
  k.globalCompositeOperation="destination-out";for(let i=0;i<500;i++){k.fillStyle="rgba(0,0,0,"+(0.1+R()*0.35)+")";k.fillRect(R()*1024,R()*c.height,1+R()*5,1+R()*16);}k.globalCompositeOperation="source-over";
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  return new THREE.Mesh(new THREE.PlaneGeometry(ancho,alto),new THREE.MeshStandardMaterial({map:t,transparent:!fondo,roughness:0.9,depthWrite:!!fondo,polygonOffset:true,polygonOffsetFactor:-2}));
}
const cfvBrillo=(col,s,o=0.8)=>{const q=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:col,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:o,fog:false}));q.scale.setScalar(s);return q;};
// el piso donde llega la luz cálida, en vez de otra luz de verdad
const cfvCharco=(g,x,z,r,col)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:glowTex,color:col,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.set(x,0.05,z);m.scale.setScalar(r);g.add(m);return m;};

/* ---- lo de cada uno ---- arma(g, si) en su medida: x hacia la guarida, z al lado. Devuelve lo que después mueve pinta(o, ci, dt, e) ---- */
const CFV_DE={
  ariete:{
    arma(g){
      const cha=cjMat("contenedor",{color:0x3f6a72,roughness:0.72,metalness:0.35}),osc=cjMat("contenedorD",{color:0x24393d,roughness:0.85,metalness:0.2}),fi=cjFierro(),B=(m,x,y,z,w,h,d,q=g)=>cfvPon(q,new THREE.BoxGeometry(w,h,d),m,x,y,z);
      // la chapa ondulada: un nervio cada 24 cm
      const nervio=new THREE.BoxGeometry(0.13,2.5,0.05),fondo=new THREE.BoxGeometry(0.05,2.5,0.13),N=new THREE.InstancedMesh(nervio,cha,48),F=new THREE.InstancedMesh(fondo,cha,12),M=new THREE.Matrix4();
      for(let i=0;i<24;i++)for(const [j,z] of [[0,-1.62],[1,1.62]])N.setMatrixAt(i*2+j,M.makeTranslation(-2.95+i*0.245,1.33,z));for(let i=0;i<12;i++)F.setMatrixAt(i,M.makeTranslation(-3.17,1.33,-1.36+i*0.247));for(const o of [N,F]){o.castShadow=o.receiveShadow=true;g.add(o);}
      for(const z of [-1.56,1.56])B(cha,-0.15,1.33,z,6,2.55,0.06);B(cha,-3.12,1.33,0,0.06,2.55,3.1);B(cha,-0.15,2.67,0,6.1,0.08,3.24);B(osc,-0.15,0.04,0,6,0.08,3.1);
      for(const z of [-1.58,1.58])for(const x of [-3.12,2.9]){B(osc,x,1.35,z,0.16,2.7,0.16);}for(const z of [-1.58,1.58])for(const y of [0.08,2.66])B(osc,-0.12,y,z,6.1,0.14,0.14);
      const w=cfvLetras(["REFUGIO","TORRE MÉDICA"],3.4,1.1,"#d9d2bd");w.position.set(-0.3,1.55,1.66);const w2=w.clone();w2.position.z=-1.66;w2.rotation.y=Math.PI;g.add(w,w2);
      const hojas=[-1,1].map(l=>{const h=new THREE.Group();h.position.set(2.92,0,l*1.5);B(cha,0,1.32,-l*0.745,0.07,2.5,1.47,h);for(const y of [0.3,1.32,2.34])B(osc,0.05,y,-l*0.745,0.05,0.09,1.4,h);for(const q of [0.35,1.1]){const b=cfvPon(h,new THREE.CylinderGeometry(0.025,0.025,2.4,8),fi,0.1,1.32,-l*q);b.castShadow=true;}g.add(h);return h;});
      const tranca=B(fi,3.12,1.15,0,0.09,0.16,2.7); // cruzada por fuera
      // adentro: tres colchones, frazadas dobladas, un brasero apagado y lo que dejaron escrito
      const tela=cjMat("colchon",{color:0x8f8674,roughness:0.95}),fra=cjMat("frazada",{color:0x7a3b35,roughness:1}),fra2=cjMat("frazada2",{color:0x4a5a44,roughness:1});
      for(const [x,z,q] of [[-2.1,-0.95,0],[-0.1,-0.95,1],[-1.6,1,0]]){B(tela,x,0.17,z,1.8,0.18,0.8);B(q?fra2:fra,x-0.55,0.31,z,0.5,0.12,0.62);}cfvPon(g,new THREE.CylinderGeometry(0.22,0.16,0.3,14),fi,0.6,0.23,1.05);
      const m=cfvLetras(["SALIMOS TODOS","14 DE 14"],2.5,1.15,"#efe6cf");m.position.set(-3.05,1.6,0);m.rotation.y=Math.PI/2;m.material.emissive=new THREE.Color(0xefe6cf);m.material.emissiveMap=m.material.map;m.material.emissiveIntensity=0;g.add(m);
      const luz=cfvBrillo(0xffc27a,3.2,0);luz.position.set(-2.4,2.1,0);g.add(luz);const charco=cfvCharco(g,-0.5,0,2.4,0xffb060);charco.position.y=0.1;
      return{hojas,tranca,m,luz,charco,ab:0,te:0};
    },
    pinta(o,ci,dt,e){
      const ab=ci&&ci.ab?1:0;o.ab+=(ab-o.ab)*(1-Math.exp(-(ab?5:9)*dt));o.te*=Math.exp(-7*dt);const av=ci&&!ci.ab?ci.av:0,vib=(CFV.vk===2&&ci&&ci.at.size?0.015*Math.sin(CFV.t*38):0)+o.te*0.05*Math.sin(CFV.t*60);
      o.hojas.forEach((h,i)=>h.rotation.y=(i?1:-1)*(1.9*o.ab+0.16*av+vib));o.tranca.rotation.x=0.9*o.ab;o.tranca.position.y=lerp(1.15-0.08*av,0.12,Math.min(1,o.ab*1.6));o.tranca.rotation.z=0.12*av;o.tranca.position.x=3.12+0.7*o.ab;
      o.m.material.emissiveIntensity=0.55*o.ab;o.luz.material.opacity=0.35*o.ab;o.charco.material.opacity=0.4*o.ab;
    },
    uso:ci=>CFV.vk===1||CFV.vk===2?"MANTENER · EMPUJAR CON ÉL"+(ci.av>0.02?" · "+Math.round(ci.av*100)+" %":""):null,hold:true
  },
  ahogado:{
    arma(g,si){
      const lata=cjMat("lata",{color:0x9aa0a0,roughness:0.35,metalness:0.85}),agua=new THREE.MeshStandardMaterial({color:0x5f7f86,roughness:0.05,metalness:0.2,transparent:true,opacity:0.85}),cu=cjMat("cuero",{color:0x2b1d14,roughness:0.85});
      const L=[[0.05,0.02],[0.27,0.02],[0.3,0.05],[0.23,0.17],[0.25,0.18],[0.22,0.17],[0.2,0.06],[0,0.05]].map(q=>new THREE.Vector2(...q));cfvPon(g,new THREE.LatheGeometry(L,28),lata,0,0,0);
      const w=cfvPon(g,new THREE.CircleGeometry(0.215,28).rotateX(-Math.PI/2),agua,0,0.07,0);w.castShadow=false;
      // una estaca con la correa cortada, y la frazada donde dormía
      cfvPon(g,new THREE.CylinderGeometry(0.03,0.04,0.7,8),cjMat("madera",{color:0x4a3a2c,roughness:0.95}),-0.7,0.32,0.55);const c=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.7,0.5,0.55],[-0.5,0.12,0.7],[-0.2,0.03,0.8],[0.2,0.03,0.62]].map(q=>new THREE.Vector3(...q))),20,0.014,6),cu);g.add(c);const a=cfvPon(g,new THREE.TorusGeometry(0.09,0.014,6,18),cu,0.28,0.03,0.6);a.rotation.x=Math.PI/2;
      cfvPon(g,new THREE.BoxGeometry(0.95,0.07,0.75),cjMat("frazada2",{color:0x4a5a44,roughness:1}),-0.95,0.04,-0.35).rotation.y=0.3;
      // el perro llega por donde haya más espacio
      const D=new THREE.Group();D.visible=false;scene.add(D);let b=0,bd=0;for(let i=0;i<16;i++){const q=i*0.3927,d=rayoMuro(si.x,0.8,si.z,Math.cos(q),0,Math.sin(q),24)-Math.abs(Math.cos((q-si.a)/2))*6;if(d>bd){bd=d;b=q;}}
      return{w,D,c:perroCuerpo(D),q:perroPose0(),b,lejos:Math.min(20,bd-1.5),n:0,fin:false,mio:true};
    },
    quita(o){o.D.parent?.remove(o.D);o.D.traverse(m=>{if(m.skeleton)m.skeleton.dispose();});},
    pinta(o,ci,dt,e,si){
      const av=ci?ci.k>1||CFV.vk>1?1:ci.av:o.fin?1:0;o.w.visible=av>0.02;o.w.position.y=0.06+0.09*av;o.w.scale.setScalar(0.75+0.25*av);
      if(CFV.vk===1&&ci&&ci.at.size&&!paused&&Math.random()<dt*20)puff(si.x+simRR(-0.08,0.08),groundYAt(si.x,si.z)+0.35,si.z+simRR(-0.08,0.08),1,0x9fc4cc,0.5,0.3,6,0.4);
      const n=ci?ci.n:3;if(n<1||!ci&&!o.fin)return;
      // de a poco: a la primera se asoma, a la segunda se acerca y a la tercera llega al plato. Al final se echa al lado de él
      const D=o.D,fin=o.fin||ci&&ci.k>=3,r=fin?0.75:n===1?o.lejos*0.62:n===2?o.lejos*0.28:0.75,echa=fin&&CFV.t-(o.llega||1e9)>3.4,[ex,ez]=cfinPunto(si,CFN.ahogado.frente-1.35,1.15),X=echa?ex:si.x+Math.cos(o.b)*r,Z=echa?ez:si.z+Math.sin(o.b)*r;
      if(!D.visible){D.visible=true;D.position.set(si.x+Math.cos(o.b)*o.lejos,0,si.z+Math.sin(o.b)*o.lejos);cfvOye("dog",D.position.x,D.position.z,1.2);}
      const dx=X-D.position.x,dz=Z-D.position.z,d=Math.hypot(dx,dz),v=Math.min(d,(fin?5.2:3.4)*dt*(d<1.2?0.5:1));if(d>0.08){D.position.x+=dx/d*v;D.position.z+=dz/d*v;}else if(fin&&!o.llega)o.llega=CFV.t;
      const mx=echa&&d<0.1&&e?e.x:d>0.1?X:si.x,mz=echa&&d<0.1&&e?e.z:d>0.1?Z:si.z;D.rotation.y+=giroCorto(-Math.atan2(mz-D.position.z,mx-D.position.x)-Math.PI/2-D.rotation.y)*Math.min(1,8*dt);
      D.position.y=groundYAt(D.position.x,D.position.z);o.q.que=fin&&o.llega&&!echa?PQ.lame:0;perroPose({g:D,q:o.q,c:o.c},dt);
      if(o.q.que===PQ.lame&&!paused&&(o.la=(o.la||0)-dt)<0){o.la=0.45;cfvOye("chapoteo",si.x,si.z,0.25);}
    },
    uso:ci=>CFV.vk===1?"MANTENER · LLENARLE EL PLATO"+(ci.av>0.02?" · "+Math.round(ci.av*100)+" %":""):CFV.vk===2?"CONTESTARLE EL SILBIDO · "+ci.n+" DE 3":null,hold:ci=>CFV.vk===1
  },
  tendido:{
    arma(g,si){
      const ma=cjMat("madera",{color:0x4a3a2c,roughness:0.95}),gab=cjMat("gabinete",{color:0x5d6a62,roughness:0.6,metalness:0.4}),fi=cjFierro(),cable=cjCable(),y0=groundYAt(si.x,si.z);
      cfvPon(g,new THREE.CylinderGeometry(0.12,0.16,5.4,12),ma,-0.35,2.7,0);cfvPon(g,new THREE.BoxGeometry(0.14,0.14,2.4),ma,-0.35,5,0);
      cfvPon(g,new THREE.BoxGeometry(0.3,1.05,0.8),gab,0,1.35,0);const t=cfvLetras(["LUZ DE LA VILLA"],0.7,0.16,"#e4dcc4");t.position.set(0.155,1.78,0);t.rotation.y=Math.PI/2;g.add(t);
      const pal=new THREE.Group();pal.position.set(0.17,1.32,0.2);cfvPon(pal,new THREE.CylinderGeometry(0.022,0.022,0.42,8),fi,0,0.21,0);cfvPon(pal,new THREE.SphereGeometry(0.05,12,10),cjMat("rojo",{color:0x9c2f26,roughness:0.5}),0,0.44,0);g.add(pal);
      const luces=[0,1,2].map(i=>{const m=cfvPon(g,new THREE.SphereGeometry(0.038,12,10),new THREE.MeshStandardMaterial({color:0x33180c,emissive:0xffa040,emissiveIntensity:0,roughness:0.3}),0.16,1.55-i*0.14,-0.2),h=cfvBrillo(0xffa040,0.5,0);h.position.copy(m.position).x+=0.04;g.add(h);return{m,h};});
      // tres tramos de ampolletas, a postes bajos alrededor, donde haya suelo libre
      const tramos=[0,1,2].map(i=>{
        const vidrio=new THREE.MeshStandardMaterial({color:0x4b4236,emissive:0xffbe6a,emissiveIntensity:0,roughness:0.35}),T={vidrio,h:[],ch:[],w:0},Q=[];
        for(const b of [i*2.094+0.35,i*2.094+1.4]){let r=8.5;const X=q=>[Math.cos(b)*q,Math.sin(b)*q],libre=q=>{const [x,z]=X(q),c=Math.cos(si.a),s=Math.sin(si.a),wx=si.x+c*x-s*z,wz=si.z+s*x+c*z;return!ariTopa({r:0.5,h:4,pisa:0.3},wx,wz)&&Math.abs(groundYAt(wx,wz)-y0)<0.3;};while(r>3.5&&!libre(r))r-=0.7;Q.push(X(r));}
        const V=(a,b,n,co)=>{const P=[];for(let k=0;k<=n;k++){const u=k/n,x=lerp(a[0],b[0],u),z=lerp(a[2],b[2],u),y=lerp(a[1],b[1],u)-Math.sin(Math.PI*u)*co;P.push(new THREE.Vector3(x,y,z));if(k&&k<n){const o=cfvPon(g,cjGeo("ampolleta",()=>new THREE.SphereGeometry(0.06,10,8)),vidrio,x,y-0.1,z);o.castShadow=false;const h=cfvBrillo(0xffb45a,0.95,0);h.position.set(x,y-0.1,z);g.add(h);T.h.push(h);}}const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),24,0.012,5),cable);g.add(m);};
        const A=[-0.35,4.9,(i-1)*1],P=Q.map(([x,z])=>[x,3.1,z]);for(const [x,,z] of P)cfvPon(g,new THREE.CylinderGeometry(0.05,0.06,3.2,8),ma,x,1.6,z);V(A,P[0],9,0.55);V(P[0],P[1],9,0.5);for(const [x,,z] of P)T.ch.push(cfvCharco(g,x*0.72,z*0.72,4.2,0xff9a40));return T;});
      const hilos=[-1,1].map(l=>{const L=new THREE.Line(new THREE.BufferGeometry().setAttribute("position",new THREE.BufferAttribute(new Float32Array(17*3),3)),new THREE.LineBasicMaterial({color:0x0c0c0e}));L.frustumCulled=false;const m=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03,0.03,1,6),cable,16);m.frustumCulled=false;scene.add(m);return{l,m};});
      return{pal,luces,tramos,hilos,pa:0,cu:0,cuT:0,pu:0,n:0};
    },
    quita(o){for(const h of o.hilos)h.m.parent?.remove(h.m);},
    pinta(o,ci,dt,e,si){
      if(ci)o.n=Math.max(o.n,ci.n);else if(o.fin)o.n=3;o.pa*=Math.exp(-3*dt);o.pal.rotation.z=-(o.fin||CFV.vk===2?1.9:1.9*Math.min(1,o.pa*1.5));o.cuT-=dt;if(o.cuT<=0)o.cu=0;
      o.luces.forEach((q,i)=>{const v=i<o.cu?1:0;q.m.material.emissiveIntensity=2.6*v;q.h.material.opacity=0.9*v;});
      o.tramos.forEach((T,i)=>{const va=i<o.n?1:0;T.w+=(va-T.w)*(1-Math.exp(-2.5*dt));const v=T.w*(va&&T.w<0.8&&Math.random()<0.25?0.4:1);T.vidrio.emissiveIntensity=2.4*v;for(const h of T.h)h.material.opacity=0.55*v;for(const c of T.ch)c.material.opacity=0.34*v;});
      // los dos cables, del tablero a sus manos
      const K=e&&e.zm&&e.zm.K,ve=!!K&&CFV.vk===1;o.hilos.forEach(({l,m},i)=>{m.visible=ve;if(!ve)return;const [ax,az]=cfinPunto(si,0.1,l*0.3),ay=groundYAt(si.x,si.z)+0.95;{const k=i?"t1":"t3",q=TEN_ORI[k],L=TEN_LOZA[1];K.h[k].localToWorld(_cfA.set((i?1:-1)*L[0]-q[0],L[1]-q[1],L[2]-q[2]));}const n=16;let px=ax,py=ay,pz=az;for(let k=1;k<=n;k++){const u=k/n,x=lerp(ax,_cfA.x,u),z=lerp(az,_cfA.z,u),y=lerp(ay,_cfA.y,u)-Math.sin(Math.PI*u)*0.35;_cfB.set(x-px,y-py,z-pz);const d=_cfB.length()||0.01;_cfM.compose(_cfC.set((x+px)/2,(y+py)/2,(z+pz)/2),_cfQ.setFromUnitVectors(_cfU,_cfB.divideScalar(d)),_cfS.set(1,d*1.05,1));m.setMatrixAt(k-1,_cfM);px=x;py=y;pz=z;}m.instanceMatrix.needsUpdate=true;});
    },
    uso:ci=>CFV.vk===1?"BAJAR LA PALANCA EN EL TRES · "+ci.n+" DE 3":null
  },
  sudario:{
    arma(g,si){
      const cera=cjMat("cera",{color:0xe6dcc0,roughness:0.6}),N=CFN.sudario.nombres,V=N.map((n,i)=>{ // una vela y un papel por cada nombre, en media luna frente a él
        const a=(i-(N.length-1)/2)*0.44,r=2.5,x=Math.cos(a)*r,z=Math.sin(a)*r,q=new THREE.Group();q.position.set(x,0,z);const alto=0.18+0.06*((i*7)%3);cfvPon(q,new THREE.CylinderGeometry(0.055,0.06,alto,12),cera,0,alto/2,0);
        const f=cfvBrillo(0xffb050,0.16,0),h=cfvBrillo(0xff9a3c,1.9,0);f.scale.set(0.12,0.28,1);f.position.y=alto+0.08;h.position.y=alto+0.1;q.add(f,h);const p=cfvLetras([n],0.52,0.15,"#1f2a3c","#d3ccb4");p.position.set(-0.3,0.09,0);p.rotation.set(-1.0,-Math.PI/2,0,"YXZ");q.add(p);q.rotation.y=-a+Math.PI;p.visible=false;const c=cfvCharco(q,0,0,1.6,0xff9a40);g.add(q);return{f,h,p,c,w:0};});
      return{V,n:0};
    },
    pinta(o,ci,dt){if(ci)o.n=Math.max(o.n,ci.n);o.V.forEach((v,i)=>{const va=i<o.n?1:0;v.w+=(va-v.w)*(1-Math.exp(-3*dt));v.p.visible=!!va;const p=v.w*(0.86+0.14*Math.sin(CFV.t*(9+i)+i*2));v.f.material.opacity=p;v.h.material.opacity=0.42*p;v.c.material.opacity=0.5*p;});},
    uso:ci=>CFV.vk===1&&ci.t>=CFN.sudario.cada?"LEERLE EL NOMBRE QUE SIGUE · "+ci.n+" DE "+CFN.sudario.nombres.length:null
  }
};
const [_cfA,_cfB,_cfC,_cfS]=Array.from({length:4},()=>new THREE.Vector3()),_cfU=new THREE.Vector3(0,1,0),_cfM=new THREE.Matrix4(),_cfQ=new THREE.Quaternion();

/* ---- lo que pasó (lo llama cazSuceso) ---- */
function cfvSuceso(e){
  const p=CAZ.p,si=p.si,D=CFN[p.quien];if(!si||Math.hypot(st.x-si.x,st.z-si.z)>70||st.pm)return;
  const mio=e.mio&&(!e.j||!enRed||misMio(typeof e.j==="object"?e.j.id:e.j)===0),nom=()=>enRed?misNombre(typeof e.j==="object"?e.j.id:e.j):"",oye=(k,v,o)=>cfvOye(k,si.x,si.z,v,o),[fx,fz]=cfinPunto(si,(D.frente||0)-2.3),y=groundYAt(si.x,si.z),o=CFV.o||{};
  if(CFV_DE[p.quien].suceso)return CFV_DE[p.quien].suceso(e,mio,nom,si);
  switch(e.que){
    case"cede":toast("YA NO PELEA · SÍGUELO","#ffe2a8",true);st.shake=Math.max(st.shake,0.25);break;
    case"toca":oye("martillazo",0.9+e.n*0.15);oye("clang",0.8+e.n*0.2);o.te=1;puff(fx,y+1.6,fz,8,0x8d867a,1.6,1);st.shake=Math.max(st.shake,0.1*clamp(1.4-Math.hypot(st.x-si.x,st.z-si.z)/16,0,1));if(e.n===3&&!CFV.dijo){CFV.dijo=1;toast("DESPUÉS DEL TERCER GOLPE, EMPUJA CON ÉL","#ffe2a8",true);}break;
    case"junto":if(mio)toast("¡AHÍ! JUNTO CON ÉL","#9dffc9");oye("ruge",0.5);break;
    case"abre":oye("clang",1.6);oye("escombro",1);oye("reja",0.8);puff(fx,y+1.2,fz,30,0x8d867a,3,2.4);st.shake=Math.max(st.shake,0.25);break;
    case"vacio":toast("NO QUEDA NADIE ADENTRO · SALIERON TODOS","#ffe2a8",true);break;
    case"silba":if(CFV.vk<3)cfvSilba(si,1);break;
    case"lleno":toast("SU PLATO ESTÁ LLENO · CUANDO SILBE, CONTÉSTALE","#ffe2a8",true);oye("chapoteo",0.6);break;
    case"responde":cfvSilba(st,0.8);toast(["","ALGO SE MOVIÓ A LO LEJOS","SE ESTÁ ACERCANDO","AHÍ VIENE"][e.n]||"","#9dffc9",true);break;
    case"espera":if(mio)toast("ESPERA A QUE TERMINE DE SILBAR","#ffb347");break;
    case"perro":cfvOye("dog",si.x,si.z,1.1);break;
    case"cuenta":o.cu=e.n;o.cuT=e.n===3?0.7:1.6;tone([0,330,392,523][e.n],[0,330,392,523][e.n],0.16,"square",0.035);oye("chispa",0.25+e.n*0.12);toast(["","UNO","DOS","TRES"][e.n],e.n===3?"#ffe2a8":"#e8dcc0");break;
    case"chispa":o.pa=1;oye("chispa",1.4);oye("zumbido",0.7,{d:0.6});puff(si.x,y+1.4,si.z,14,0xcfeaff,3,2.4,12,0.22,CHISPA);toast(mio?"NO ERA EN EL TRES · VUELVE A CONTAR":nom()+" SE ADELANTÓ · VUELVE A CONTAR","#ffb347",true);break;
    case"prende":case"luz":o.pa=1;o.n=e.n;oye("clang",1);oye("zumbido",0.8,{d:1.2});toast(e.que==="luz"?"VOLVIÓ LA LUZ A LA VILLA":["","PRENDIÓ LA PRIMERA PARTE · FALTAN DOS","FALTA LA ÚLTIMA"][e.n],"#ffe2a8",true);break;
    case"nombre":{const L=D.nombres,n=L[e.n-1];oye("papel",0.7);oye("mascaras",0.35,{sale:e.n%2});toast(n.toUpperCase()+(e.n===L.length?" · LA QUE FALTABA":""),"#ffe2a8",true);break;}
  }
}
function cfvSilba(q,v){const n=0.06*v*clamp(1.2-Math.hypot(st.x-q.x,st.z-q.z)/45,0,1);if(n<0.004)return;tone(1150,1720,0.22,"sine",n);audLuego(()=>tone(1720,1180,0.34,"sine",n),240);}

/* ---- el que empuja o llena el plato ---- */
function cfvPoses(dt){
  const p=CAZ.p,ci=p.ci,Q=new Map(),tras=CFV.t*2.4,g=Math.sin(tras);
  if(p.fase===CAZ_F.final&&ci)for(const id of ci.at.keys()){const yo=id===0||id===cfvYo(),o=yo?null:otros.get(id),K=yo?CUERPO:o?.K,s=yo?st:o?.s;if(K&&s&&!s.inmovil)Q.set(K,s);}
  for(const [K,s] of Q){
    let m=CFV.poses.get(K);if(!m||K.gesto!==m)CFV.poses.set(K,m=K.gesto={para:true,w:0,P:{}});m.w=Math.min(1,m.w+dt*4.5);K.libre=true;
    const D=CFV_DE[p.quien];m.P=D.postura?D.postura(s,CFV.t):p.quien==="ariete"?{spRX:-0.5+0.04*g,chRX:-0.16,hdRX:0.4,shLX:1.5,shRX:1.5,shLZ:0.12,shRZ:-0.12,elL:0.25+0.06*g,elR:0.25-0.06*g,thLX:0.75,knL:0.7,thRX:-0.55,knR:0.25,anL:0.1}:{spRX:-0.72,chRX:-0.25,hdRX:0.15,shRX:1.0+0.04*g,elR:0.5,shLX:0.6,elL:0.8,thLX:1.05,knL:1.5,thRX:0.1,knR:1.2,anL:0.2};
    const [x,z]=D.mira?D.mira(p.si):p.quien==="ariete"?cfinPunto(p.si,1.5):[p.si.x,p.si.z];let d=introYaw(Math.atan2(z-s.z,x-s.x))-s.face;d=Math.atan2(Math.sin(d),Math.cos(d));s.face+=d*Math.min(1,10*dt);s.pface=s.face;
  }
  for(const [K,m] of CFV.poses)if(!Q.has(K)){K.libre=false;if(K.gesto!==m){CFV.poses.delete(K);continue;}if((m.w-=dt*5)<=0){K.gesto=null;CFV.poses.delete(K);}}
}
function cfvInstala(){
  const u=CFV.u={x:0,y:0,z:0,r:2,height:2.2,propia:true,mision:true,txt:"",
    fn(){const D=CFV_DE[CAZ.p.quien],h=typeof D.hold==="function"?D.hold(CAZ.p.ci):D.hold;if(h){CFV.mano=true;CFV.manda=0;}else if(D.toca)D.toca(CAZ.p.ci);else cfvHace("toca");},
    si(){const p=CAZ.p;if(p.fase!==CAZ_F.final||!p.ci||!p.si||st.pm||!cfvJefe())return false;const t=CFV_DE[p.quien].uso(p.ci);if(!t)return false;const [x,z]=CFIN[p.quien].punto(p.si,CFN[p.quien]);Object.assign(u,{x,z,y:groundYAt(x,z,0.6),r:CFN[p.quien].r,txt:t,mudo:!!CFV_DE[p.quien].toca});return true;}};
  USE.push(u);
}
function cfvQuita(){if(CFV.g){CFV_DE[CFV.quien].quita?.(CFV.o);CFV.g.parent?.remove(CFV.g);if(CFV.luz)CFV.luz.off=true;}Object.assign(CFV,{g:null,o:null,k:"",dijo:0});}
// en red el paso y el reloj no viajan en cada cuadro: el paso sí, y aquí corre el tiempo desde que cambió
function cfvRed(p){if(!p.ci)return;const c=p.ci,a=CFV.ci;if(!(c.at instanceof Map))c.at=new Map(c.at.map(id=>[misMio(id),1]));c.t=a&&a.k===c.k&&a.n===c.n?a.t:0;CFV.ci=c;}

/* ---- un cuadro (lo llama updCaceria) ---- */
function updCazaFinal(dt){
  const p=CAZ.p,si=p.si,ci=p.ci;if(!CFV.u)cfvInstala();cfinCajas(p);
  const k=si?p.quien+si.g:"";if(k!==CFV.k||CFV.g&&st.pm){if(CFV.g&&!st.pm&&!k&&Math.hypot(st.x-CFV.x,st.z-CFV.z)<60)return;cfvQuita();if(k&&!st.pm){CFV.k=k;CFV.quien=p.quien;const g=CFV.g=new THREE.Group();g.position.set(si.x,groundYAt(si.x,si.z),si.z);g.rotation.y=-si.a;scene.add(g);CFV.x=si.x;CFV.z=si.z;CFV.o=CFV_DE[p.quien].arma(g,si);}}
  if(!paused){CFV.t+=dt;if(enRed&&ci)ci.t+=dt;}
  CFV.vk=ci&&p.fase===CAZ_F.final?ci.k:-1;
  if(CFV.mano){const D=CFV_DE[p.quien];if(paused||useCur!==CFV.u||!(keys.KeyE||gpPrev[12])||!ci||p.fase!==CAZ_F.final){CFV.mano=null;if(ci&&p.fase===CAZ_F.final)cfvHace("suelta");}else if((CFV.manda-=dt)<=0){CFV.manda=0.25;if(!ci.at.has(enRed?0:cfvYo()))cfvHace("toma");}}
  cfvPoses(dt);if(!CFV.o||!si)return;
  if(!p.fase&&ci)CFV.o.fin=true;CFV_DE[p.quien].pinta(CFV.o,ci,paused?0:dt,cfvJefe(),si);
}

/* Metrorunners · js/juego/habilidades-vista.js — lo que se ve y se oye de las habilidades: lo que queda en el mundo (HV, lo llama updZonas),
   el rastro del perro, el brillo del personaje cuando la definitiva está lista y los tres íconos del HUD.
   Reglas y teclas en habilidades.js. Solo en el navegador. Script clásico: el orden de carga de index.html importa. */
"use strict";
const HCOL={atleta:0xd9682a,ingeniero:0xd6a83c,medica:0x4fae80,veterinario:0x3fa5b1,grafitera:0xc2358f,cantante:0xa77bd0}; // color de cada vocación
const habOye=(z,R)=>clamp(1-Math.hypot(z.x-st.x,z.z-st.z)/R,0,1); // qué tan cerca suena, 0 a 1
const habSt=jid=>!enRed||jid===red.id?st:otros.get(jid)?.pos; // dónde está el jugador de ese número

/* ================= Lo que queda en el mundo ================= */
const HV=(()=>{
  const ME={};
  const mat=(c,luz)=>ME[c+"|"+!!luz]||(ME[c+"|"+!!luz]=luz?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshLambertMaterial({color:c}));
  const caja=(g,w,h,d,c,x,y,z,luz)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,luz));m.position.set(x,y,z);m.castShadow=!luz;g.add(m);return m;};
  const tubo=(g,r0,r1,h,c,x,y,z,luz)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r0,r1,h,12),mat(c,luz));m.position.set(x,y,z);m.castShadow=!luz;g.add(m);return m;};
  const luz=(z,col,k,alto)=>{z.v.luz={x:z.x,y:z.y+alto,z:z.z,col,k};LS.push(z.v.luz);};
  const uso=(z,x,y,q,txt,fn)=>{const u={x,y,z:q,r:2.4,height:2,propia:true,txt,fn};z.v.usos.push(u);USE.push(u);};
  // pintura sobre el piso o un muro: un plano con dibujo propio
  const TX={};
  function dibujo(id,w,h,f){
    if(!TX[id]){const c=mkCanvas(w,h);f(c.getContext("2d"),w,h);TX[id]=new THREE.CanvasTexture(c);TX[id].anisotropy=ANISO;}
    return new THREE.MeshLambertMaterial({map:TX[id],emissive:0xffffff,emissiveMap:TX[id],emissiveIntensity:0.22,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  }
  const plano=(g,w,h,m)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);g.add(p);return p;};
  // salpicadura: manchas alrededor de un centro, siempre las mismas
  const salpica=(g,x,y,r,n)=>{
    for(let i=0;i<n;i++){const a=i*2.399,d=r*Math.sqrt(i/n),k=r*(0.1+0.34*(1-i/n)*(0.6+0.4*Math.sin(i*5.1)));g.beginPath();g.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,k,0,6.283);g.fill();}
  };
  const mancha=(g,w)=>{g.fillStyle="#c2358f";salpica(g,w/2,w/2,w*0.42,60);g.fillStyle="#3aa6a0";salpica(g,w*0.42,w*0.56,w*0.16,16);};
  const flecha=(g,w)=>{
    g.strokeStyle=g.fillStyle="#e0b23a";g.lineCap=g.lineJoin="round";g.lineWidth=w*0.13;
    g.beginPath();g.moveTo(w/2,w*0.88);g.lineTo(w/2,w*0.2);g.moveTo(w*0.24,w*0.44);g.lineTo(w/2,w*0.16);g.lineTo(w*0.76,w*0.44);g.stroke();
    g.lineWidth=w*0.025;for(const x of [0.47,0.54]){g.beginPath();g.moveTo(w*x,w*0.88);g.lineTo(w*x,w*0.98);g.stroke();} // chorreado
  };
  // mural: el cerro, el sol y un perro mirando. Sin letras
  const mural=(g,w,h)=>{
    g.fillStyle="#2b3f55";g.fillRect(w*0.03,h*0.05,w*0.94,h*0.9);
    g.fillStyle="#e0b23a";g.beginPath();g.arc(w*0.68,h*0.36,h*0.2,0,6.283);g.fill();
    g.fillStyle="#3aa6a0";g.beginPath();g.moveTo(w*0.03,h*0.72);[[0.2,0.4],[0.32,0.58],[0.5,0.26],[0.7,0.6],[0.84,0.46],[0.97,0.7]].forEach(q=>g.lineTo(w*q[0],h*q[1]));g.lineTo(w*0.97,h*0.95);g.lineTo(w*0.03,h*0.95);g.fill();
    g.fillStyle="#c2358f";g.beginPath();[[0.16,0.95],[0.18,0.6],[0.13,0.38],[0.23,0.48],[0.31,0.48],[0.4,0.36],[0.37,0.62],[0.45,0.95]].forEach((q,i)=>i?g.lineTo(w*q[0],h*q[1]):g.moveTo(w*q[0],h*q[1]));g.fill();
    g.fillStyle="#ece6d6";for(const x of [0.225,0.32]){g.beginPath();g.arc(w*x,h*0.57,h*0.026,0,6.283);g.fill();}
    g.fillStyle="#1d1a22";g.beginPath();g.arc(w*0.272,h*0.68,h*0.032,0,6.283);g.fill();
    g.fillStyle="#ece6d6";for(let i=0;i<9;i++)g.fillRect(w*(0.08+i*0.105),h*0.95,w*0.008,h*(0.01+0.035*Math.abs(Math.sin(i*2.3))));
  };
  // vuelo de lo que se lanza, de p2 a su lugar, mientras t<0
  const vuela=z=>{const u=clamp(1+z.t/(z.c.espera||1),0,1),[a,b,c]=z.p2||[z.x,z.y,z.z];return [lerp(a,z.x,u),lerp(b,z.y+0.2,u)+Math.sin(u*Math.PI)*1.6,lerp(c,z.z,u)];};

  const H={
    cuerda(z){
      const g=z.v.g,[bx,by,bz]=z.p2,a=z.c.alto,d=new THREE.Vector3(bx-z.x,by-z.y,bz-z.z),L=d.length();
      for(const [x,y,q] of [[0,0,0],[bx-z.x,by-z.y,bz-z.z]]){tubo(g,0.04,0.05,a+0.1,0x4a4d4b,x,y+a/2,q);caja(g,0.5,0.06,0.5,0x33363a,x,y+0.03,q);caja(g,0.12,0.14,0.12,0xd6a83c,x,y+a,q);}
      const c=tubo(g,0.018,0.018,L,0x8a857a,d.x/2,d.y/2+a,d.z/2);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
      const f=()=>{if(enRed){if(!red.usar)red.usar=CUERDA;}else cuerdaEmpezar(st);sfx("slide");};
      uso(z,z.x,z.y,z.z,"TIROLESA",f);uso(z,bx,by,bz,"TIROLESA",f);
    },
    torreta(z){
      const g=z.v.g;
      for(let i=0;i<3;i++){const p=tubo(g,0.025,0.03,0.75,0x4a4d4b,Math.cos(i*2.094)*0.2,0.33,Math.sin(i*2.094)*0.2);p.rotation.set(Math.sin(i*2.094)*-0.55,0,Math.cos(i*2.094)*0.55);}
      const c=z.v.cab=new THREE.Group();c.position.y=0.85;g.add(c);
      caja(c,0.26,0.22,0.36,0x7a6a3c,0,0,0);caja(c,0.12,0.2,0.16,0x3a3d3b,0.18,0.06,0.04);
      const t=tubo(c,0.03,0.03,0.4,0x2c2f31,0,0.02,-0.34);t.rotation.x=Math.PI/2;caja(c,0.04,0.04,0.02,0xd9682a,0,0.13,-0.17,true);
    },
    generador(z){
      const g=z.v.g;
      caja(g,0.9,0.5,0.55,0x8a6f30,0,0.4,0);caja(g,1,0.07,0.65,0x2f3234,0,0.1,0);caja(g,0.3,0.34,0.02,0x2f3234,-0.2,0.42,0.285);tubo(g,0.04,0.04,0.35,0x3a3d3b,0.34,0.8,-0.14);
      tubo(g,0.025,0.025,1.5,0x4a4d4b,-0.38,1.3,0);caja(g,0.34,0.16,0.14,0x3a3d3b,-0.38,2.05,0);caja(g,0.28,0.1,0.02,0xffe6b8,-0.38,2.05,0.08,true);
      luz(z,0xffd9a0,z.c.luz,2.1);
    },
    sobrecarga(z){
      const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(new Float32Array(14*6*2*3),3));
      z.v.rayo=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0xbfdfe6,transparent:true,opacity:0.85}));z.v.rayo.frustumCulled=false;z.v.g.add(z.v.rayo);
      luz(z,0xaed4e0,1.2,1);
    },
    purificador(z){
      const g=z.v.g;
      tubo(g,0.2,0.24,0.7,0xb9bdb6,0,0.35,0);tubo(g,0.21,0.21,0.1,0x3a3d3b,0,0.5,0);tubo(g,0.12,0.18,0.12,0x5c6266,0,0.76,0);
      caja(g,0.16,0.05,0.02,0x2f8a57,0,0.28,0.235,true);caja(g,0.05,0.16,0.02,0x2f8a57,0,0.28,0.235,true); // cruz verde
      z.v.aro=new THREE.Mesh(new THREE.RingGeometry(z.c.radio-0.12,z.c.radio,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x7fbf9c,transparent:true,opacity:0.3,depthWrite:false}));
      z.v.aro.position.y=0.06;g.add(z.v.aro);luz(z,0xbfe0cc,0.7,1.2);
    },
    rastro(z){
      const L=rastroRutas(z),m=new THREE.InstancedMesh(new THREE.PlaneGeometry(0.34,0.34).rotateX(-Math.PI/2),dibujo("pata",64,64,g=>{g.fillStyle="#cfe3dc";for(const [x,y,r] of [[32,41,12],[15,28,6],[26,16,6.5],[40,16,6.5],[50,28,6]]){g.beginPath();g.arc(x,y,r,0,6.283);g.fill();}}),Math.max(1,L.length));
      const M=new THREE.Matrix4();L.forEach(([x,q,a],i)=>{M.makeRotationY(a);M.setPosition(x-z.x+(i%2?0.12:-0.12)*Math.cos(a),0.05,q-z.z-(i%2?0.12:-0.12)*Math.sin(a));m.setMatrixAt(i,M);});
      m.material.emissiveIntensity=0.6;m.frustumCulled=false;m.count=0;z.v.g.add(m);z.v.patas=m;z.v.total=L.length;z.v.g.position.y=0;
    },
    jauria(z){
      z.v.perros=[];z.v.g.position.set(0,0,0);
      for(let i=0;i<z.c.perros;i++){const g=new THREE.Group(),c=perroCuerpo(g),a=i*2.094;g.position.set(z.x+Math.cos(a)*6,z.y,z.z+Math.sin(a)*6);g.scale.setScalar(0.9+i*0.08);z.v.g.add(g);z.v.perros.push({g,c,f:i*2,a});}
      sfx("dog");
    },
    pintura(z){z.v.bola=tubo(z.v.g,0.13,0.1,0.26,0xc2358f,0,0,0);},
    flecha(z){const m=plano(z.v.g,0.8,0.8,dibujo("flecha",128,128,flecha));m.rotation.set(-Math.PI/2,0,z.p2?z.p2[0]:0);m.position.y=0.04;},
    mural(z){
      const [nx,nz,a]=z.p2||[0,0,0],piso=!nx&&!nz,m=plano(z.v.g,piso?4.6:4.2,piso?3.2:2.9,dibujo("mural",512,352,mural));
      if(piso){m.rotation.set(-Math.PI/2,0,a);m.position.y=0.04;}else{m.rotation.y=Math.atan2(nx,nz);m.position.y=1.65;}
      luz(z,0xe8c8a0,0.9,2);z.v.luz.x+=nx*1.5;z.v.luz.z+=nz*1.5;
    },
    parlante(z){
      const c=z.v.cab=new THREE.Group();z.v.g.add(c);
      caja(c,0.5,0.7,0.4,0x2c2b31,0,0.35,0);caja(c,0.3,0.05,0.05,0x8a857a,0,0.75,0);
      z.v.conos=[[0.24,0.17],[0.54,0.1]].map(([y,r])=>{const q=tubo(c,r,r*0.6,0.06,0xa77bd0,0,y,0.2);q.rotation.x=Math.PI/2;return q;});
    },
    cancion(z){luz(z,0xc9a5e0,1,1.6);}
  };
  // lo que cambia cada cuadro
  const A={
    torreta(z,dt){
      const e=habCerca(z.x,z.y,z.z,z.c.radio).find(q=>!tapado(z.x,z.y+0.9,z.z,q.x,pechoDe(q),q.z)),c=z.v.cab;
      if(!e){c.rotation.y+=dt*0.8;return;}
      const x=e.x-z.x,y=pechoDe(e)-z.y-0.87,q=e.z-z.z,L=Math.hypot(x,y,q)||1;c.rotation.y=Math.atan2(-x,-q);
      if((z.v.son-=dt)>0)return;
      z.v.son=z.c.cada;estela(z.x,z.y+0.87,z.z,[x/L,y/L,q/L],L);puff(e.x,pechoDe(e),e.z,2,0xb8bec4,1.6,1.2);
      tone(760,210,0.05,"square",0.035*habOye(z,40));
    },
    generador(z,dt){if((z.v.son-=dt)>0)return;z.v.son=0.24;const v=habOye(z,14);if(v)tone(62,58,0.26,"triangle",0.03*v*v);z.v.g.rotation.z=(Math.random()-0.5)*0.006;},
    sobrecarga(z,dt){
      z.v.luz.k=0.5+Math.random()*1.2;
      if((z.v.son-=dt)>0)return;
      z.v.son=0.07;const P=z.v.rayo.geometry.attributes.position,r=z.c.radio;let n=0;
      for(let i=0;i<14;i++){
        let a=Math.random()*6.283,d=Math.random()*r*0.5,x=Math.cos(a)*d,y=0.1,q=Math.sin(a)*d;
        for(let k=0;k<6;k++){P.setXYZ(n++,x,y,q);a+=(Math.random()-0.5)*1.4;x+=Math.cos(a)*r*0.09;q+=Math.sin(a)*r*0.09;y=0.06+Math.random()*0.5;P.setXYZ(n++,x,y,q);}
      }
      P.needsUpdate=true;if(Math.random()<0.5)tone(140+Math.random()*900,90,0.06,"sawtooth",0.03*habOye(z,40));
    },
    purificador(z,dt){
      z.v.aro.material.opacity=0.2+0.1*Math.sin(z.t*2);
      if(Math.random()<dt*9){const a=Math.random()*6.283,d=Math.random()*z.c.radio;puff(z.x+Math.cos(a)*d,z.y+0.2,z.z+Math.sin(a)*d,1,0xbfe0cc,0.1,0.9,-0.6,1.6);}
      if((z.v.son-=dt)<=0){z.v.son=0.5;const v=habOye(z,12);if(v)tone(230,215,0.5,"sine",0.014*v);}
    },
    rastro(z){z.v.patas.count=Math.min(z.v.total,Math.floor(z.t*38));z.v.patas.material.opacity=0.85*clamp((z.dura-z.t)/4,0,1);},
    jauria(z,dt){
      const L=habCerca(z.x,z.y,z.z,z.c.radio);
      z.v.perros.forEach((p,i)=>{
        const e=L.length?L[i%L.length]:null,a=p.a+z.t*0.9,o=p.g.position;
        const tx=e?e.x+Math.cos(z.t*5+i*2)*0.8:z.x+Math.cos(a)*3,tz=e?e.z+Math.sin(z.t*5+i*2)*0.8:z.z+Math.sin(a)*3,dx=tx-o.x,dz=tz-o.z,d=Math.hypot(dx,dz);
        if(d>0.05){const q=Math.min(d,12*dt);o.x+=dx/d*q;o.z+=dz/d*q;p.g.rotation.y=Math.atan2(-dx,-dz);p.f+=q*4.5;}
        o.y+=((e?e.y:pisoBajo(o.x,z.y+0.6,o.z))-o.y)*Math.min(1,10*dt);
        p.c.dL.forEach((l,k)=>{const s=Math.sin(p.f+(k%3?Math.PI:0));l.up.rotation.x=s*0.7;l.lo.rotation.x=Math.max(0,-s)*0.8;});p.c.dTailG.rotation.z=Math.sin(z.t*14+i)*0.4;p.c.dB.position.y=Math.abs(Math.sin(p.f))*0.05;
      });
      if((z.v.son-=dt)<=0){z.v.son=0.7+Math.random()*0.6;const v=habOye(z,45);if(v)tone(330+Math.random()*90,130,0.1,"sawtooth",0.05*v);}
    },
    pintura(z){
      if(z.t>=0&&!z.v.ya){
        z.v.ya=true;z.v.bola.visible=false;z.v.g.position.set(z.x,z.y,z.z);
        z.v.piso=plano(z.v.g,z.c.radio*2,z.c.radio*2,dibujo("mancha",256,256,mancha));z.v.piso.rotation.x=-Math.PI/2;z.v.piso.position.y=0.05;
        puff(z.x,z.y+0.5,z.z,26,0xc2358f,6,4);puff(z.x,z.y+0.5,z.z,10,0x3aa6a0,5,4);tone(260,60,0.22,"triangle",0.12*habOye(z,50));
      }
      if(z.v.ya){z.v.piso.material.opacity=clamp((z.dura-z.t)/1.5,0,1);for(const e of habCerca(z.x,z.y,z.z,z.c.radio)){e.pint=Math.max(e.pint||0,1);e.pintCol=0xc2358f;}}
    },
    parlante(z,dt){
      if(z.t<0)return;
      const b=z.t*2.2%1,k=1+0.25*Math.max(0,1-b*4);for(const c of z.v.conos)c.scale.set(k,1,k);z.v.cab.scale.y=1+0.05*(k-1)*4;
      if((z.v.son-=dt)<=0){z.v.son=1/2.2;const v=habOye(z,70);if(v)tone([70,70,94,62][z.v.n++%4],48,0.2,"square",0.07*v);puff(z.x,z.y+0.9,z.z,2,0xa77bd0,1.4,1.6,1,0.6);}
    },
    cancion(z,dt){
      if((z.v.son-=dt)>0)return;
      const n=z.v.n++,v=habOye(z,50);z.v.son=0.25;
      if(v){if(n%2===0)tone(n%8<4?82:98,n%8<4?80:96,0.22,"sawtooth",0.05*v);tone([330,392,440,392,494,440,392,330][n%8],330,0.2,"triangle",0.035*v);}
      if(n%4===0)habOnda({x:z.x,y:z.y,z:z.z},0xa77bd0,z.c.radio);
    }
  };
  return {
    dibuja(z,dt){
      if(z.c.sigue&&enRed){const s=habSt(z.jid);if(s){z.x=s.x;z.y=s.y;z.z=s.z;}} // en red la sigue cada navegador
      if(!z.v){
        z.v={g:new THREE.Group(),usos:[],son:0,n:0};z.v.g.position.set(z.x,z.y,z.z);H[z.tipo](z);scene.add(z.v.g);
        if(z.t<1&&habOye(z,40)&&z.c.dura!==undefined&&!z.c.espera)tone(180,320,0.12,"triangle",0.05*habOye(z,40));
      }
      const v=z.v;
      if(z.t<0)v.g.position.set(...vuela(z));else if(z.tipo!=="jauria"&&z.tipo!=="rastro")v.g.position.set(z.x,z.y,z.z);
      if(v.luz&&z.c.sigue){v.luz.x=z.x;v.luz.y=z.y+1.6;v.luz.z=z.z;}
      if(A[z.tipo])A[z.tipo](z,dt);
    },
    quita(z){
      scene.remove(z.v.g);
      for(const u of z.v.usos)USE.splice(USE.indexOf(u),1);
      if(z.v.luz)LS.splice(LS.indexOf(z.v.luz),1);
      if(z.tipo==="jauria"){for(const p of z.v.perros)puff(p.g.position.x,p.g.position.y+0.4,p.g.position.z,6,0x8f8a80,1.5,1);return;} // la malla del perro es una sola para todos
      const comp=new Set(Object.values(ME));
      z.v.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!comp.has(o.material))o.material.dispose();});
    }
  };
})();

/* ================= Rastro: por dónde lleva el perro ================= */
// camino a pie por la calle, en celdas de 1 m, dando un rodeo a los enemigos. Si no llega, hasta donde más se acercó. Devuelve [[x,z],…]
function rastroCamino(x0,z0,x1,z1,tope=9000){
  const libre=(x,z)=>{for(const b of qBoxes(x-0.45,x+0.45,z-0.45,z+0.45))if(b.x1>x-0.45&&b.x0<x+0.45&&b.z1>z-0.45&&b.z0<z+0.45&&b.y1>0.55&&b.y0<1.7)return false;return true;};
  const peligro=enemies.filter(e=>e.hp>0),K=(i,j)=>i*4096+j,N=new Map(),M=[]; // M: montón ordenado por f
  const sube=n=>{let i=M.push(n)-1;while(i){const p=(i-1)>>1;if(M[p].f<=n.f)break;M[i]=M[p];i=p;}M[i]=n;};
  const saca=()=>{const t=M[0],n=M.pop();if(M.length){let i=0;for(;;){let c=2*i+1;if(c>=M.length)break;if(c+1<M.length&&M[c+1].f<M[c].f)c++;if(M[c].f>=n.f)break;M[i]=M[c];i=c;}M[i]=n;}return t;};
  const falta=(i,j)=>Math.hypot(x0+i-x1,z0+j-z1),ini={i:0,j:0,g:0,f:0,p:null};
  let mejor=ini,bd=falta(0,0);N.set(K(0,0),0);sube(ini);
  for(let n=0;M.length&&n<tope;n++){
    const q=saca(),d=falta(q.i,q.j);
    if(d<bd){bd=d;mejor=q;if(d<1.5)break;}
    if(q.g>N.get(K(q.i,q.j)))continue;
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(a||b){
      const i=q.i+a,j=q.j+b,x=x0+i,z=z0+j,k=K(i,j);
      let g=q.g+(a&&b?1.41:1);
      if(N.has(k)&&N.get(k)<=g||!libre(x,z))continue;
      for(const e of peligro)if(Math.abs(e.x-x)<9&&Math.abs(e.z-z)<9)g+=4;
      if(N.has(k)&&N.get(k)<=g)continue;
      N.set(k,g);sube({i,j,g,f:g+falta(i,j)*1.4,p:q});
    }
  }
  const L=[];for(let q=mejor;q;q=q.p)L.unshift([x0+q.i,z0+q.j]);
  return L;
}
// huellas a los dos botines sin abrir más cercanos y hacia la entrada del metro: [x, z, giro]. El perro va adelante por la primera
function rastroRutas(z){
  const c=z.c,m=MAIPU_MAP.metroEntrance(),H=[];
  const metas=CAJAS.filter(q=>!abreEn(q)&&!(q.y>2)).map(q=>[q.x,q.z,Math.hypot(q.x-z.x,q.z-z.z)]).filter(q=>q[2]<c.busca&&q[2]>3).sort((a,b)=>a[2]-b[2]).slice(0,c.botines);
  const R=[...metas,[m.x,m.z]].map(q=>rastroCamino(z.x,z.z,q[0],q[1])).filter(L=>L.length>3);
  for(const L of R)for(let i=1;i<L.length;i++)H.push([L[i][0],L[i][1],Math.atan2(L[i-1][0]-L[i][0],L[i-1][1]-L[i][1])]);
  if(R.length&&z.jid===(enRed?red.id:players[0].id))HB.guia={L:R[0],i:0,t:c.guia};
  return H;
}
// adónde va el perro mientras guía: unos metros adelante de mí por el camino
function perroGuia(){
  const G=HB.guia;
  if(!G||charge)return null;
  while(G.i<G.L.length-1&&Math.hypot(G.L[G.i][0]-st.x,G.L[G.i][1]-st.z)<6)G.i++;
  return G.L[G.i];
}

/* ================= Señales del personaje ================= */
const ONDAS=[0,1,2].map(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(0.95,1,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.visible=false;scene.add(m);return {m,t:0,r:1};});
let ondaN=0;
// un aro en el piso que se abre hasta r metros
function habOnda(s,col,r){const o=ONDAS[ondaN++%3];o.m.material.color.setHex(col);o.m.position.set(s.x,s.y+0.08,s.z);o.t=0.6;o.r=r;o.m.visible=true;}
const habHalo=glow(0xffffff,1.6,2.2,0);habHalo.visible=false;scene.add(habHalo);
function updHab(dt){
  HB.no-=dt;
  for(const o of ONDAS)if(o.t>0){o.t-=dt;const u=1-Math.max(0,o.t)/0.6;o.m.scale.setScalar(0.5+o.r*u);o.m.material.opacity=0.5*(1-u);if(o.t<=0)o.m.visible=false;}
  if(HB.guia&&(HB.guia.t-=dt)<=0)HB.guia=null;
  habEmbiste(dt);
  HB.ult=Math.min(100,HB.ult+HAB.carga.porSegundo*dt);
  // un generador en la Torre le devuelve las luces; si se va, se apagan otra vez
  const c=AVZ.on&&AVZ.a.fase!==2&&habCorriente();
  if(c!==!!HB.corriente){HB.corriente=c;if(AVZ.a.fase!==2){AVZ.luz=c?9999:-1;avzLuzHasta(AVZ.luz);}}
  // brillo: un destello al usar una, y uno tenue que respira mientras la definitiva está lista
  HB.destello=Math.max(0,(HB.destello||0)-dt*2.5);
  const ver=started&&!FP&&st.hp>0,k=ver?0.45*HB.destello+(habLista(3)?0.1+0.04*Math.sin(performance.now()/400):0):0;
  habHalo.visible=k>0.01;
  if(habHalo.visible){habHalo.material.color.setHex(HCOL[prog.voc]);habHalo.material.opacity=k;habHalo.position.set(st.x,st.y+1,st.z);}
}

/* ================= HUD: tres íconos que se encienden cuando están listos ================= */
const HICO={ // dibujos de una tinta, en 48×48
  atleta:["M6 30l14-16 8 4 12-4 2 8-11 5 3 15h-8l-4-11-10 7z","M4 10l40 14v4L4 14zM20 22h4v6h6v12h-5v-7h-4v7h-5V28h4z","M26 3L10 27h11l-3 18 20-26H26z"],
  ingeniero:["M8 16h20v4h16v5H28v5H8zM16 32h5l5 13h-5l-3-7-3 7h-5z","M6 14h36v24H6zm20 3l-9 11h6l-2 8 10-12h-7z","M24 2l4 13 13-5-7 12 11 6-13 3 2 14-10-9-10 9 2-14L3 28l11-6-7-12 13 5z"],
  medica:["M32 4l12 12-4 4-3-3-5 5 2 2-16 16-7 1-6 6-3-3 6-6 1-7 16-16 2 2 5-5-4-4z","M14 8h20v6H14zM11 17h26v25H11zm10 5v5h-5v6h5v5h6v-5h5v-6h-5v-5z","M24 44L6 25a11 11 0 0 1 18-13 11 11 0 0 1 18 13zM21 18v6h-6v5h6v6h6v-6h6v-5h-6v-6z"],
  veterinario:["M12 3l8 9h9l4 8 11 4v6l-4 4H30l-3 5H8l3-14zM9 41h19v4H7z","M24 22c8 0 13 8 13 14s-6 7-13 5c-7 2-13 1-13-5s5-14 13-14zM10 14a4 6 0 1 0 .1 0zM38 14a4 6 0 1 0 .1 0zM18 4a4 6 0 1 0 .1 0zM30 4a4 6 0 1 0 .1 0z","M4 8l5 5h6l3 6-3 5H4zM30 8l5 5h6l3 6-3 5H30zM17 26l5 5h6l3 6-3 5H17z"],
  grafitera:["M24 3c8 12 14 18 14 27a14 14 0 0 1-28 0C10 21 16 15 24 3zM4 40h5v5H4zM40 40h5v5h-5z","M24 3l17 18H30v24H18V21H7z","M4 8h40v30H4zm4 25h32L29 17l-8 10-4-4zM14 12a3 3 0 1 0 .1 0zM10 40h4v6h-4zM32 40h4v4h-4z"],
  cantante:["M5 17h9l12-10v34L14 31H5zM31 14l4-3c6 7 6 19 0 26l-4-3c4-6 4-14 0-20zM39 8l4-3c8 10 8 28 0 38l-4-3c6-9 6-23 0-32z","M11 3h26v42H11zm13 4a5 5 0 1 0 .1 0zm0 14a9 9 0 1 0 .1 0z","M17 6l24-4v30a7 6 0 1 1-5-6V13l-14 3v21a7 6 0 1 1-5-6z"]
};
const HIC=[1,2,3].map(i=>{
  const d=document.createElement("div");d.className="sk";d.innerHTML='<div class="ic"></div><span class="k"></span>';d.children[1].textContent=habTecla(HRAN[i]);$("sks").append(d);
  return {d,ic:d.children[0],lista:null};
});
function hudHab(){
  if(HIC.voc!==prog.voc){
    HIC.voc=prog.voc;HIC.cambio=true;$("ayudaHab").textContent=habTexto(prog.voc);
    HIC.forEach((h,i)=>{h.ic.style.setProperty("--dib",'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path fill-rule="evenodd" d="'+HICO[prog.voc][i]+'"/></svg>')+'")');h.lista=null;});
  }
  HIC.forEach((h,i)=>{
    const l=habLista(i+1);
    if(l===h.lista)return;
    // volvió a estar lista: una nota corta (la definitiva, dos)
    if(l&&h.lista===false&&started){tone(520+i*90,660+i*90,0.12,"sine",0.03);if(i===2)tone(780,1040,0.35,"sine",0.035);}
    h.lista=l;HIC.cambio=true;h.d.classList.toggle("lista",l);
  });
}
// ¿se usó o quedó lista alguna desde la última vez?
function habCambio(){const c=!!HIC.cambio;HIC.cambio=false;return c;}

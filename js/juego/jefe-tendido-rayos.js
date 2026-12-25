/* Metrorunners · js/juego/jefe-tendido-rayos.js — los ataques eléctricos del Tendido y los remates que cambian. Números en CONFIG.jefeTendido (jefe-tendido.js).
   vivo      remate del latigazo: en vez de agarrar, el cable cae y queda vivo en el suelo: se salta o se rodea
   onda      remate del desplome: al caer sale una onda que se salta
   rebota    remate del desplome: cae y vuelve a saltar encima, con menos aviso
   tormenta  rayos: a veces van cayendo donde estás, uno tras otro (hay que seguir moviéndose); a veces caen en rueda alrededor y el último al medio (quieto y después afuera)
   postes    su firma: clava tres postes alrededor, tira cable entre ellos y la corriente se cierra hacia el medio: se sale antes o se salta. Otras veces vuelve a abrirse
   estaca    de cerca, en lo que pisa: clava las manos una y otra vez; a veces la última va con las dos y levanta una onda
   Mientras se carga, la estática le levanta el pelo y la cara recibe ×3: si le pegan harto ahí, pierde la carga (tenCorta).
   Corre igual jugando solo y en el servidor: cada ataque es una función de ZA, que en red repite cada navegador (ZA_RED, red-enemigos.js).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
Object.assign(TEN,{
  vivo:{dura:3.6,ancho:0.6,cada:0.7,dano:16,pica:8,max:2},
  caida:{max:13,vel:9,dano:16,alto:0.7},
  rebote:{aviso:0.68,vuela:0.6,espera:0.55,radio:4.6,dano:24,alcance:26},
  rueda:{n:8,lejos:5,radio:1.9,medio:3.4,aviso:1.2,entre:1.1},
  sigue:{n:3,masFuria:1,cada:0.5},
  postes:{n:3,lejos:6.4,junta:0.7,cae:1.0,radio:1.4,danoPoste:18,carga:0.8,cierra:1.5,dano:20,alto:0.75,alcance:28,furia:4},
  estaca:{alcance:9.5,radio:2,aviso:0.76,cada:0.54,n:3,dano:16,empuje:6,doble:{radio:3.5,aviso:0.95,dano:26},max:10,vel:9}
});
// qué tan cargado está (0 a 1): la estática le levanta el pelo y deja ver la cara. Lo usan las reglas (daño a la cara) y la vista
function tenCarga(a){
  const base=a.furia?0.4:0;
  switch(a.acc){
    case"carga":case"rueda":return Math.max(base,clamp(a.t/0.5,0,1));
    case"postes":return Math.max(base,clamp(a.t/0.5,0,1));
    case"pisa":return Math.max(base,clamp(a.t/0.4,0,1));
    case"salta":return Math.max(base,clamp(a.t/0.7,0,1)*0.6);
    case"arco":case"descarga":return Math.max(base,1-a.t*1.2);
    case"muere":case"derribado":case"chispazo":return 0;
  }
  return base;
}
const tenCorta=e=>!enemies.includes(e)||e.ten.acc==="chispazo"||e.ten.acc==="derriba"; // le pegaron en la cara o le rompieron un borne a media carga

/* ---- marcas y golpes ---- */
{
  const {add,mesh,marker,kill,hit,pd,G,Y}=ZA._,LUZ=0x9ad8ff;
  const suena=(k,x,z,v)=>{if(!SIN_DIBUJO)arieteOye(k,x,z,v);};
  const sube=(M,y)=>{for(const m of M)m.position.y=y+Y;return M;};
  const POSTE=new THREE.CylinderGeometry(0.16,0.2,1,10).translate(0,0.5,0);
  // una barra de luz de p a q (marcas y corriente)
  const barra=(m,p,q,y,g)=>{const dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz);m.position.set((p[0]+q[0])/2,y,(p[1]+q[1])/2);m.rotation.y=-Math.atan2(dz,dx);m.scale.set(Math.max(0.01,L),g,g);};
  // cable vivo: golpea al caer en toda la franja y después pica al que lo pisa
  ZA.vivo=(e,o)=>{
    const c=Math.cos(o.a),s=Math.sin(o.a),P=[];
    for(let i=0;i<=12;i++){const d=o.len*i/12,l=Math.sin(i*1.9+o.a*3)*0.32*(i%12?1:0);P.push(new THREE.Vector3(o.x+c*d-s*l,(o.y||0)+Y,o.z+s*d+c*l));}
    const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P),36,0.07,5),M=[mesh(geo,0x0c0b0e,1),mesh(G.box,LUZ,0.2,true)],pica=new Map();let ya=false;
    M[1].position.set(o.x+c*o.len/2,(o.y||0)+Y,o.z+s*o.len/2);M[1].rotation.y=-o.a;M[1].scale.set(o.len,0.03,o.w*2);
    return add({vivo:e,fin:P[12],step(){
      if(this.t>=o.dura)return false;const f=clamp((o.dura-this.t)/0.5,0,1);M[0].material.opacity=f;M[1].material.opacity=f*(0.16+(SIN_DIBUJO?0:Math.random()*0.3));
      if(!SIN_DIBUJO&&Math.random()<0.6){const p=P[Math.random()*13|0];puff(p.x,p.y+0.1,p.z,2,0xcfeaff,2.5,2.5,10,0.2);if(Math.random()<0.12)suena("chispa",p.x,p.z,0.5);}
      for(const j of players){
        const st=j.st,dx=st.x-o.x,dz=st.z-o.z,q=dx*c+dz*s,l=Math.abs(dz*c-dx*s),alto=st.y-(o.y||0);
        if(q<0||q>o.len||l>(ya?o.w:o.ancho)+0.2||Math.abs(alto)>(ya?0.45:1.2)||this.t<(pica.get(j)||0))continue;
        if(hit(ya?o.pica:o.dmg,j,o.x+c*q,o.z+s*q,o.y||0)){pica.set(j,this.t+o.cada);st.vx+=(l>0.02?Math.sign(dz*c-dx*s):1)*-s*3;st.vz+=(l>0.02?Math.sign(dz*c-dx*s):1)*c*3;}
      }
      ya=true;return true;
    },end(){for(const m of M)kill(m);geo.dispose();}});
  };
  // una estacada: el círculo se llena y cae la pata. o.pata: 1 (derecha), 3 (izquierda) o -1 (las dos), la lee la vista
  ZA.estaca=(e,o)=>{
    const M=sube(marker(o.x,o.z,o.r,0xffb070),o.y||0);
    return add({estaca:e,o,step(){
      if(tenCorta(e))return false;const k=Math.min(1,this.t/o.wind);M[0].material.opacity=0.08+0.35*k*k;M[1].scale.setScalar(o.r*(1.35-0.35*k));
      if(this.t<o.wind)return true;
      if(!this.ya){this.ya=true;for(const m of M)m.material.opacity=0;suena("martillazo",o.x,o.z,o.pata<0?1.4:0.8);suena("madera",o.x,o.z,1.2);puff(o.x,(o.y||0)+0.2,o.z,o.pata<0?30:14,0x8a8578,5,4);
        for(const j of players){const d=pd(j,o.x,o.z)||1;if(d>o.r+0.2||Math.abs(j.st.y-(o.y||0))>2.2||!hit(o.dmg,j,o.x,o.z,o.y||0))continue;j.st.vx+=(j.st.x-o.x)/d*o.push;j.st.vz+=(j.st.z-o.z)/d*o.push;}}
      return this.t<o.wind+0.25; // la pata queda clavada un momento
    },end(){for(const m of M)kill(m);}});
  };
  // postes: caen, se tiran los cables y la corriente va del borde al medio (y vuelve, si o.vuelve)
  ZA.postes=(e,o)=>{
    const n=o.n,V=[],cos=Math.cos(Math.PI/n),C=[],ya=[new Set(),new Set()],y=o.y||0;
    for(let i=0;i<n;i++){const b=o.a+i*Math.PI*2/n;V.push([o.x+Math.cos(b)*o.R,o.z+Math.sin(b)*o.R]);}
    const M=V.map(p=>sube(marker(p[0],p[1],o.r,LUZ),y)),T=V.map(p=>{const m=mesh(POSTE,0x3b2f26,1);m.position.set(p[0],y+30,p[1]);m.scale.y=5;m.visible=false;return m;});
    for(let i=0;i<n;i++)C.push([mesh(G.box,LUZ,0,true),mesh(G.box,LUZ,0,true),mesh(G.box,0xffffff,0,true)]); // cable de arriba, resplandor y filo de abajo
    let cayo=false;const T1=o.wind,T2=T1+o.carga,T3=T2+o.cierra,T4=o.vuelve?T3+0.35+o.cierra:T3;
    return add({postes:e,step(){
      const t=this.t;if(t<T2&&tenCorta(e))return false;
      const cae=clamp((t-T1+0.35)/0.35,0,1);T.forEach((m,i)=>{m.visible=cae>0;m.position.y=y+30*(1-cae*cae)-0.15-(t>T4?(t-T4)*5:0);});
      if(t<T1){const k=t/T1;for(const m of M){m[0].material.opacity=0.08+0.3*k;m[1].scale.setScalar(o.r*(1.3-0.3*k));}return true;}
      if(!cayo){cayo=true;for(const m of M)for(const q of m)q.material.opacity=0;
        V.forEach(p=>{puff(p[0],y+0.3,p[1],16,0x8a8578,5,4);suena("martillazo",p[0],p[1],0.9);for(const j of players){const d=pd(j,p[0],p[1])||1;if(d<o.r&&Math.abs(j.st.y-y)<3&&hit(o.poste,j,p[0],p[1],y)){j.st.vx+=(j.st.x-p[0])/d*6;j.st.vz+=(j.st.z-p[1])/d*6;}}});suena("chispa",o.x,o.z,1.2);}
      // k: 1 en el borde, 0 en el medio
      let k=1,fase=-1;if(t>=T2&&t<T3){k=1-(t-T2)/o.cierra;fase=0;}else if(t>=T3&&t<T4){k=clamp((t-T3-0.35)/o.cierra,0,1);fase=k>0?1:-1;}
      const viva=fase>=0,f=viva?1:t<T2?0.25+0.35*(t-T1)/o.carga*(SIN_DIBUJO?1:0.6+Math.random()*0.4):0,fin=t>T4?Math.max(0,1-(t-T4)*3):1;
      for(let i=0;i<n;i++){const p=V[i],q=V[(i+1)%n],a=[o.x+(p[0]-o.x)*k,o.z+(p[1]-o.z)*k],b=[o.x+(q[0]-o.x)*k,o.z+(q[1]-o.z)*k];
        barra(C[i][0],p,q,y+4.3,0.07);C[i][0].material.opacity=0.6*fin;barra(C[i][1],a,b,y+0.4,viva?0.6:0.25);C[i][1].material.opacity=0.35*f*fin;barra(C[i][2],a,b,y+0.4,viva?0.12:0.05);C[i][2].material.opacity=0.95*f*fin;
        if(!SIN_DIBUJO&&viva&&Math.random()<0.5){const u=Math.random();puff(lerp(a[0],b[0],u),y+0.4,lerp(a[1],b[1],u),1,0xcfeaff,2,2,10,0.2);}}
      if(viva){if(!SIN_DIBUJO&&Math.random()<0.1)suena("chispa",o.x,o.z,0.8);
        for(const j of players){if(ya[fase].has(j))continue;const st=j.st,dx=st.x-o.x,dz=st.z-o.z;let m=-9;for(let i=0;i<n;i++){const b=o.a+(i+0.5)*Math.PI*2/n;m=Math.max(m,dx*Math.cos(b)+dz*Math.sin(b));}
          if(Math.abs(m-k*o.R*cos)>0.5||Math.abs(st.y-y)>o.alto||!hit(o.dmg,j))continue;ya[fase].add(j);if(st.hp>0)st.vy=Math.max(st.vy,4);}}
      return t<T4+0.6;
    },end(){for(const m of M)m.forEach(kill);T.forEach(kill);for(const m of C)m.forEach(kill);}});
  };
}

/* ---- cómo empiezan ---- */
// alto de lo que pisa el jugador, aunque vaya saltando
function tenPiso(st){if(st.onGround!==false)return st.y;const d=rayHit(qBoxes(st.x-0.3,st.x+0.3,st.z-0.3,st.z+0.3),st.x,st.y+0.3,st.z,0,-1,0,0,60);return d<59?st.y+0.3-d:groundYAt(st.x,st.z);}
// el lugar libre más cercano donde cabe el cuerpo; null si no hay
function tenLibre(e,x,z,max=9){if(!ariTopa(e,x,z))return{x,z};for(let r=1.5;r<=max;r+=1.5)for(let b=0;b<6.28;b+=0.7)if(!ariTopa(e,x+Math.cos(b)*r,z+Math.sin(b)*r))return{x:x+Math.cos(b)*r,z:z+Math.sin(b)*r};return null;}
// salto encima de alguien. C: {aviso, vuela, radio, dano}
function tenSobre(e,st,C,acc,k=0.5){
  const a=e.ten,p=tenLibre(e,st.x+st.vx*k,st.z+st.vz*k,3)||tenLibre(e,st.x,st.z)||{x:a.B.x,z:a.B.z};
  a.sig={x:p.x,y:groundYAt(p.x,p.z),z:p.z};a.dir=Math.atan2(p.z-a.B.z,p.x-a.B.x);a.sobre=C;
  ZA.desplome(e,{x:p.x,z:p.z,y:a.sig.y,r:C.radio,wind:C.aviso+C.vuela,dmg:ariDano(e,C.dano),push:TEN.desplome.empuje});tenPoner(e,acc);
}
function tenRueda(e,st){
  const C=TEN.rueda,y=tenPiso(st),x=st.x+st.vx*0.3,z=st.z+st.vz*0.3,g=simRnd()*6.28,L=[];
  for(let i=0;i<C.n;i++){const b=g+i*6.2832/C.n;L.push({x:x+Math.cos(b)*C.lejos,y,z:z+Math.sin(b)*C.lejos,t0:i*0.05});}
  L.push({x,y,z,r:C.medio,t0:C.entre});return L;
}
const TEN_EMPIEZA={
  arco(e,j){ // la tormenta: seguida o en rueda
    const a=e.ten,C=TEN.arco;a.dos=0;
    if(ariVariante(a,"arco",2)){ZA.arcos(e,{donde:tenRueda(e,j.st),r:TEN.rueda.radio,wind:TEN.rueda.aviso,entre:0,dmg:ariDano(e,C.dano)});tenPoner(e,"rueda");}else tenPoner(e,"carga");
  },
  postes(e,j){
    const a=e.ten,C=TEN.postes,st=j.st,x=st.x+st.vx*0.3,z=st.z+st.vz*0.3,n=a.furia?C.furia:C.n;let g=0,mt=99;
    for(let i=0;i<6;i++){const b=simRnd()*6.28;let t=0;for(let q=0;q<n;q++)if(ariTopa({r:0.5,h:4,pisa:0.6},x+Math.cos(b+q*6.2832/n)*C.lejos,z+Math.sin(b+q*6.2832/n)*C.lejos))t++;if(t<mt){mt=t;g=b;}} // el giro en que menos postes caen en un muro
    ZA.postes(e,{x,z,y:tenPiso(st),a:g,n,R:C.lejos,r:C.radio,wind:C.junta+C.cae,carga:C.carga,cierra:C.cierra,vuelve:ariVariante(a,"postes",2)===1,alto:C.alto,poste:ariDano(e,C.danoPoste),dmg:ariDano(e,C.dano)});
    a.dir=Math.atan2(z-a.B.z,x-a.B.x);tenPoner(e,"postes");
  },
  piso(e,j){const a=e.ten,B=a.B;a.dir=Math.atan2(j.st.z-B.z,j.st.x-B.x);a.piso=true;a.sueloT=JEF.suelo.espera;jefSuelo(e,ariDano(e,JEF.suelo.dano),0x9ad8ff,"chispa",JEF.suelo.aviso,B.y);tenPoner(e,"pisa");},
  estaca(e,j){const a=e.ten;a.dir=Math.atan2(j.st.z-a.B.z,j.st.x-a.B.x);a.dos=0;ariVariante(a,"estaca",2);tenPoner(e,"estaca");}
};

/* ---- cómo siguen ---- */
const TEN_SIGUE={
  // rayos donde está cada uno, uno tras otro
  carga(e,dt,j){
    const a=e.ten,C=TEN.arco,S=TEN.sigue,n=S.n+(a.furia?S.masFuria:0)+(a.fase>2?1:0),o=tenOjo(e);
    if(a.dos<n&&a.t>=a.dos*S.cada){const k=a.dos%2?0.45:0.1;a.dos++;const donde=players.filter(q=>tenSirve(q)&&Math.hypot(q.st.x-o.x,q.st.z-o.z)<C.alcance+6).map(q=>({x:q.st.x+q.st.vx*k,y:tenPiso(q.st),z:q.st.z+q.st.vz*k}));
      if(donde.length)ZA.arcos(e,{donde,r:C.radio,wind:C.aviso,entre:0.12,junta:JEF.racimo.junta,dmg:ariDano(e,C.dano)});}
    if(a.t>=C.aviso+(n-1)*S.cada)tenPoner(e,"arco");
  },
  rueda(e){if(e.ten.t>=TEN.rueda.aviso+TEN.rueda.entre)tenPoner(e,"arco");},
  postes(e,dt){const a=e.ten,C=TEN.postes;if(a.sup!==2)ariEncara(e,a.dir,2,dt);if(a.t>=C.junta+C.cae+C.carga)tenPoner(e,"recupera");}, // la corriente se sigue cerrando mientras él vuelve a pelear
  estaca(e,dt,j){
    const a=e.ten,C=TEN.estaca,n=C.n+(a.furia?1:0),D=C.doble,ult=a.vr===1?C.cada*n+D.aviso:C.cada*(n-1)+C.aviso;
    if(j&&a.dos<n){a.dir=Math.atan2(j.st.z-a.B.z,j.st.x-a.B.x);ariEncara(e,a.dir,2.2,dt);}
    const pone=(C2,pata,k)=>{if(!j)return;const st=j.st;let x=st.x+st.vx*k-a.B.x,z=st.z+st.vz*k-a.B.z;const d=Math.hypot(x,z)||1,q=clamp(d,2.5,C.alcance)/d;ZA.estaca(e,{x:a.B.x+x*q,z:a.B.z+z*q,y:a.B.y,r:C2.radio,wind:C2.aviso,pata,dmg:ariDano(e,C2.dano),push:C.empuje});a.gx=a.B.x+x*q;a.gz=a.B.z+z*q;};
    if(a.dos<n&&a.t>=a.dos*C.cada){pone(C,a.dos%2?3:1,a.dos%2?0.35:0.15);a.dos++;}
    else if(a.vr===1&&a.dos===n&&a.t>=n*C.cada){a.dos++;pone(D,-1,0.2);}
    if(a.t>=ult){if(a.vr===1&&a.dos===n+1){a.dos++;ZA.onda(a.gx,a.gz,{col:0x9ad8ff,max:C.max,v:C.vel,dmg:ariDano(e,TEN.caida.dano),h:0.5,y:a.B.y});}if(a.t>=ult+0.3)tenPoner(e,"recupera");}
  },
  vivo(e){if(e.ten.t>=0.7)tenPoner(e,"recupera");},
  rebota(e,dt){TEN_SIGUE.salta(e,dt);},
  salta(e,dt){
    const a=e.ten,C=a.sobre||TEN.desplome;if(a.sup!==2)ariEncara(e,a.dir,3,dt);
    if(a.t>=C.aviso){const q=a.sig;tenTramo(e,"cae",{a:{x:q.x,y:q.y,z:q.z},T:C.vuela,sup:0,alto:a.sup===2?2:a.acc==="rebota"?5:3});tenPoner(e,"cae");}
  },
  cae(e){
    const a=e.ten;if(!tenAvanzaTramo(e))return;
    a.calle=simRR(...TEN.calle);a.arriba=1;tenPoner(e,"golpe");
    if(a.vr===1){const C=TEN.caida;ZA.onda(a.B.x,a.B.z,{col:0x9ad8ff,max:C.max,v:C.vel,dmg:ariDano(e,C.dano),h:C.alto});}
  },
  golpe(e,dt,j){
    const a=e.ten,C=TEN.rebote;
    if(a.vr===2&&a.t>=C.espera){a.vr=0;if(j&&Math.hypot(j.st.x-a.B.x,j.st.z-a.B.z)<C.alcance&&j.st.y<a.B.y+4&&ariCielo(j.st)){tenSobre(e,j.st,C,"rebota",0.35);return;}}
    if(a.t>=1.1)tenPoner(e,"anda");
  },
  pisa(e){const a=e.ten;if(a.t>=TEN.descarga.aviso){a.dos=0;if(a.piso)a.dos=1;else tenOnda(e);tenPoner(e,"descarga");}},
  descarga(e){const a=e.ten;if(a.furia&&!a.dos&&a.t>=0.75){a.dos=1;tenOnda(e);}if(a.t>=(a.furia?1.5:0.9))tenPoner(e,"recupera");}
};
function tenOnda(e){const C=TEN.descarga,B=e.ten.B;ZA.onda(B.x,B.z,{col:0x9ad8ff,max:C.radio,v:C.vel,dmg:ariDano(e,C.dano),h:0.5,y:B.y});}
// el cable que no agarró a nadie, o el que nunca quiso agarrar, queda vivo en el suelo
function tenVivo(e,st){
  const a=e.ten,C=TEN.vivo,o=tenOjo(e),viejos=ZA.lista.filter(q=>q.vivo===e);if(viejos.length>=C.max)viejos[0].t=1e3;
  const y=st?tenPiso(st):groundYAt(o.x+Math.cos(a.dir)*8,o.z+Math.sin(a.dir)*8),len=a.largo||12,d0=Math.min(len*0.4,Math.max(0,len-11)); // cae la punta: once metros de cable
  ZA.vivo(e,{x:o.x+Math.cos(a.dir)*d0,z:o.z+Math.sin(a.dir)*d0,a:a.dir,len:len-d0,y,w:C.ancho,ancho:TEN.latigazo.ancho,dura:C.dura,cada:C.cada,dmg:ariDano(e,C.dano),pica:ariDano(e,C.pica)});tenPoner(e,"vivo");
}

/* Metrorunners · js/juego/jefe-ariete-suelo.js — el Ariete le pega al suelo y el metro sale de abajo. Números en CONFIG.jefeAriete.
   cornada  remate de una embestida: frena encima y levanta los cuernos; a quien alcanza lo manda por el aire
   grietas  martinete cargado: los golpes avanzan en fila hacia donde apuntó
   remata   martinete doble: saca el tope, vuelve a apuntar y golpea otra vez, más rápido
   rieles   abanico de franjas: primero brotan unas y después las que estaban entre medio. Se esquiva cambiando de franja
   puertas  dos hojas salen a los lados del jugador y se cierran: se arranca a lo largo, no hacia una hoja. En la fase 3 viene otro par cruzado
   tercer   hunde los puños y el tercer riel electrifica el suelo a su alrededor: salir o subirse a algo (desde la fase 2)
   temblor  un círculo bajo cada jugador: separarse (desde la fase 2)
   Corre igual jugando solo y en el servidor: cada ataque es una función de ZA, que en red repite cada navegador (ZA_RED, red-enemigos.js).
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
{
  const {add,mesh,marker,kill,hit,pd,G,Y,banda,cortado}=ZA._;
  // cosa sólida que sale del suelo. partes: [color, x, y, z, ancho, alto, fondo, giro en z]; se arma acostada en el eje x
  const solido=partes=>{
    const g=new THREE.Group();if(SIN_DIBUJO)return g;
    for(const [col,x,y,z,a,b,c,r] of partes){const m=new THREE.Mesh(G.box,new THREE.MeshLambertMaterial({color:col}));m.position.set(x,y,z);m.scale.set(a,b,c);m.rotation.z=r||0;m.castShadow=true;g.add(m);}
    g.visible=false;scene.add(g);return g;
  };
  const bota=g=>{scene.remove(g);for(const m of g.children)m.material.dispose();};
  const suena=(k,x,z,v)=>{if(!SIN_DIBUJO)arieteOye(k,x,z,v);};

  ZA.cornada=(e,o)=>{
    const M=marker(o.x,o.z,o.r,0xff5a2a);
    return add({step(){
      if(cortado(e))return false;
      const k=Math.min(1,this.t/o.wind);M[0].material.opacity=0.1+0.35*k;M[1].material.opacity=0.4+0.6*k;M[1].scale.setScalar(o.r*(1.3-0.3*k));
      if(k<1)return true;
      puff(o.x,0.5,o.z,26,0x8d867a,5,6);
      for(const j of players)if(pd(j,o.x,o.z)<o.r&&j.st.y<2.6&&hit(o.dmg,j,o.x,o.z)&&j.st.hp>0){const f=trajeFrena(j);j.st.vy=Math.max(j.st.vy,o.sube*f);j.st.vx+=Math.cos(o.a)*5*f;j.st.vz+=Math.sin(o.a)*5*f;}
      return false;
    },end(){for(const m of M)kill(m);}});
  };
  ZA.grietas=(e,o)=>{
    const c=Math.cos(o.a),s=Math.sin(o.a),N=[],ya=new Set();
    for(let i=0;i<o.n;i++){const d=o.desde+i*o.paso,x=o.x+c*d,z=o.z+s*d;N.push({x,z,t:o.wind+i*o.cada,M:marker(x,z,o.r,0xff6a2a),g:solido([[0xb7a98a,-0.35,0.55,0,0.28,1.5,0.28,0.3],[0x8d7d5e,0.3,0.4,0.25,0.24,1.2,0.24,-0.35],[0x5d4030,0,0.35,-0.35,0.18,1,0.18,0.1]])});}
    return add({step(){
      if(!N[0].ya&&cortado(e))return false;
      for(const q of N){
        const k=clamp(this.t/q.t,0,1),u=this.t-q.t;q.M[0].material.opacity=u<0?0.06+0.34*k*k:0;q.M[1].material.opacity=u<0?0.2+0.7*k*k:0;
        if(u<0)continue;
        if(!q.ya){q.ya=true;puff(q.x,0.4,q.z,18,0x8d867a,4,4);suena("martillazo",q.x,q.z,0.45);
          for(const j of players)if(!ya.has(j)&&pd(j,q.x,q.z)<o.r&&j.st.y<1.6&&hit(o.dmg,j,q.x,q.z))ya.add(j);}
        q.g.visible=u<0.8;q.g.position.set(q.x,-1.6+1.6*Math.min(1,u/0.07)-Math.max(0,u-0.4)*4,q.z);q.g.rotation.y=q.x*3;
      }
      return this.t<N[o.n-1].t+0.85;
    },end(){for(const q of N){q.M.forEach(kill);bota(q.g);}}});
  };
  ZA.rieles=(e,o)=>{
    const N=[];
    for(let i=0;i<o.n;i++){
      const a=o.a+(i-(o.n-1)/2)*o.abre,tarde=i%2===(o.n>>1)%2?0:1,b={x:o.x+Math.cos(a)*2,z:o.z+Math.sin(a)*2,a,len:o.len,w:o.w},P=[];
      for(const l of [-0.5,0.5])P.push([0x6d5a4a,o.len/2,0,l,o.len,0.22,0.16]);
      for(let d=0.8;d<o.len;d+=1.5)P.push([0x4a3a2e,d,-0.12,0,0.3,0.16,1.5],[0xb7a98a,d+0.5,0.3,d%3<1.5?0.34:-0.34,0.2,1.3,0.2,-0.5]);
      N.push({o:b,t:o.wind+tarde*o.entre,B:banda(b,tarde?0xffa040:0xff5a2a),g:solido(P)});
    }
    const ya=new Set();
    return add({step(dt){
      if(!N.some(q=>q.ya)&&cortado(e))return false;
      for(const q of N){
        const u=this.t-q.t;if(u<0){q.B.llena(this.t/q.t);continue;}
        if(!q.ya){q.ya=true;q.B.llena(1);const c=Math.cos(q.o.a),s=Math.sin(q.o.a);suena("clang",q.o.x+c*5,q.o.z+s*5,0.6);
          for(let d=1;d<o.len;d+=1.6)puff(q.o.x+c*d,0.3,q.o.z+s*d,4,0x8d867a,2.4,3);
          for(const j of players){const dx=j.st.x-q.o.x,dz=j.st.z-q.o.z,d=dx*c+dz*s;if(!ya.has(j)&&j.st.y<1.5&&d>-0.4&&d<o.len+0.3&&Math.abs(dz*c-dx*s)<o.w+0.2&&hit(o.dmg,j,q.o.x,q.o.z)){ya.add(j);if(j.st.hp>0)j.st.vy=Math.max(j.st.vy,6);}}}
        q.B.apaga(Math.max(0,1-7*dt));q.g.visible=u<0.9;q.g.rotation.y=-q.o.a;q.g.position.set(q.o.x,-1.2+1.3*Math.min(1,u/0.08)-Math.max(0,u-0.45)*3,q.o.z);
      }
      return this.t<o.wind+o.entre+0.95;
    },end(){for(const q of N){q.B.M.forEach(kill);bota(q.g);}}});
  };
  // a: a lo largo de las hojas (por ahí se arranca); sep: desde dónde vienen; suben en "wind" y cierran en "cierra"
  ZA.puertas=(e,o)=>{
    const c=Math.cos(o.a),s=Math.sin(o.a),B=banda({x:o.x-c*o.len/2,z:o.z-s*o.len/2,a:o.a,len:o.len,w:o.sep},0xff7a3a),ya=new Set();
    const D=[-1,1].map(l=>{const g=solido([[0x8d8a78,0,1.7,0,o.len,3.4,0.3],[0x1d2326,-o.len*0.24,2.35,0,o.len*0.3,1.3,0.36],[0x1d2326,o.len*0.24,2.35,0,o.len*0.3,1.3,0.36],[0x6d2230,0,1.2,0,o.len,0.22,0.34],[0x151416,0,1.7,-l*0.18,o.len,3.4,0.12],[0xb7a98a,-o.len*0.42,3.5,0,0.3,0.9,0.3,0.3],[0xb7a98a,o.len*0.4,3.5,0,0.3,0.8,0.3,-0.3]]);g.rotation.y=-o.a;return{l,g};});
    let cerro=false,salio=false;
    return add({step(dt){
      if(!salio&&cortado(e))return false;
      const u=(this.t-o.wind)/o.cierra,k=clamp(u,0,1),lej=o.sep*(1-k*k),sube=clamp(this.t/(o.wind*0.7),0,1);
      if(!salio&&this.t>0.05){salio=true;suena("escombro",o.x,o.z,0.9);for(const d of D)for(let i=-2;i<3;i++)puff(o.x+c*i*o.len/5-s*d.l*o.sep,0.3,o.z+s*i*o.len/5+c*d.l*o.sep,5,0x8d867a,2.5,3);}
      for(const d of D){d.g.visible=true;d.g.position.set(o.x-s*d.l*(lej+0.16),-3.9*(1-ariSuave(sube))-Math.max(0,this.t-o.wind-o.cierra-0.35)*9,o.z+c*d.l*(lej+0.16));}
      if(u<0){B.llena(this.t/o.wind);return true;}
      if(!cerro){
        for(const j of players){ // las hojas llevan por delante a quien alcanzan
          const dx=j.st.x-o.x,dz=j.st.z-o.z;if(ya.has(j)||j.st.y>3||Math.abs(dx*c+dz*s)>o.len/2+0.2)continue;
          const l=dz*c-dx*s;if(Math.abs(l)>o.sep+0.3||Math.abs(l)<lej-0.45||!hit(o.dmg,j))continue;
          ya.add(j);j.st.vx+=s*Math.sign(l)*6;j.st.vz-=c*Math.sign(l)*6;
        }
        if(u>=1){cerro=true;suena("clang",o.x,o.z,1.5);suena("frenazo",o.x,o.z,0.4);puff(o.x,1.5,o.z,30,0x8d867a,5,4);if(!SIN_DIBUJO)ariRetumba({x:o.x,z:o.z},0.5,25);}
      }
      B.apaga(Math.max(0,1-5*dt));return this.t<o.wind+o.cierra+0.85;
    },end(){B.M.forEach(kill);D.forEach(d=>bota(d.g));}});
  };
}

/* ---- variantes ---- la misma seña no siempre termina igual: nunca dos veces seguidas el mismo remate del mismo ataque ---- */
function ariVaria(e,k,n){return ariVariante(e.ari,k,n);}
function ariVariante(a,k,n){
  const u=a.vars[k],L=[];for(let i=0;i<n;i++)if(i!==u)L.push(i);
  return a.vr=a.vars[k]=L[Math.floor(simRnd()*L.length)];
}
// lo que dura cada aviso del combo: a veces el tercero se hace esperar
const ariCombo=a=>a.vr===1?[...ARI.combo.avisos.slice(0,2),ARI.combo.avisos[2]+ARI.combo.espera]:ARI.combo.avisos;
const ariCarga=a=>ARI.martinete.aviso*(a.vr===1?ARI.grietas.carga:1); // aviso del martinete: cargado demora más
function ariPuertas(e,st,a,wind){const C=ARI.puertas;ZA.puertas(e,{x:st.x+st.vx*C.adelanta,z:st.z+st.vz*C.adelanta,a,len:C.largo,sep:C.sep,wind,cierra:C.cierra,dmg:ariDano(e,C.dano)});}

Object.assign(ARI_HACE,{
  tercer(e,j,ang,R){const C=ARI.rieles;e.ari.sueloT=JEF.suelo.espera;arietePoner(e,"rieles");jefSuelo(e,ariDano(e,JEF.suelo.dano),0x9ad8ff,"chispa",C.aviso/R+C.entre);},
  temblor(e,j,ang,R){const C=ARI.puertas;e.ari.dos=1;arietePoner(e,"puertas");jefRacimo(e,ariDano(e,JEF.racimo.dano),0xff7a3a,"martillazo",C.aviso/R+C.cierra*0.9);},
  rieles(e,j,ang,R){const C=ARI.rieles;arietePoner(e,"rieles");ZA.rieles(e,{x:e.x,z:e.z,a:ang,n:e.ari.fase>1?7:5,abre:C.abre,len:C.largo,w:C.ancho,wind:C.aviso/R,entre:C.entre,dmg:ariDano(e,C.dano)});},
  puertas(e,j,ang,R){e.ari.dos=0;arietePoner(e,"puertas");ariPuertas(e,j.st,ang+(simRnd()<0.5?0:Math.PI/2),ARI.puertas.aviso/R);}
});
Object.assign(ARI_SIGUE,{
  cornea(e,dt,j,R){const a=e.ari;ariEncara(e,a.dir,6,dt);if(a.t>=ARI.cornada.aviso/R)arietePoner(e,"recupera");},
  remata(e,dt,j,R){
    const a=e.ari;ariEncara(e,a.dir,5,dt);if(a.t<ARI.remata.aviso/R)return;
    ZA.onda(a.gx,a.gz,{max:ARI.onda.max,v:ARI.onda.v,dmg:ariDano(e,ARI.onda.dano),col:0xff7a3a,h:0.7});arietePoner(e,"recupera");
  },
  rieles(e,dt,j,R){const a=e.ari,C=ARI.rieles;ariEncara(e,a.dir,5,dt);if(a.t>=C.aviso/R+C.entre)arietePoner(e,"recupera");},
  puertas(e,dt,j,R){
    const a=e.ari,C=ARI.puertas,T=C.aviso/R+C.cierra;ariEncara(e,a.dir,3,dt);
    if(a.fase>2&&!a.dos&&a.t>=T*0.8){a.dos=1;const st=objetivoSt(e);ariPuertas(e,st,a.dir+Math.PI/4,C.aviso/R);}
    if(a.t>=T)arietePoner(e,"recupera");
  }
});
// tras el primer golpe de un martinete doble
function ariRemata(e){
  const a=e.ari,C=ARI.remata,R=ariRitmo(a),st=objetivoSt(e);a.dir=ariAdelanta(e,st,C.aviso*0.6);a.gx=e.x+Math.cos(a.dir)*2.7;a.gz=e.z+Math.sin(a.dir)*2.7;
  arietePoner(e,"remata");ZA.mazo(e,{x:a.gx,z:a.gz,r:ARI.martinete.radio,wind:C.aviso/R,dmg:ariDano(e,ARI.martinete.dano)});
}
// al frenar encima del jugador: levanta los cuernos
function ariCornea(e){
  const a=e.ari,C=ARI.cornada;arietePoner(e,"cornea");
  ZA.cornada(e,{x:e.x+Math.cos(a.dir)*C.llega,z:e.z+Math.sin(a.dir)*C.llega,r:C.radio,a:a.dir,wind:C.aviso/ariRitmo(a),sube:C.sube,dmg:ariDano(e,C.dano)});
}

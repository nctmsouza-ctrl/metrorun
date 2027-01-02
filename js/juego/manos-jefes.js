/* Metrorunners · js/juego/manos-jefes.js — las manos de los jefes que agarran (Ariete, Ahogado, Sudario): 15 huesos por mano, que cierran sobre lo que toman (solo dibujo).
   Modelos: modelos/mano_<jefe>.glb (tools/blender/manos_jefes.py). MANOS.geo hace la izquierda en espejo; aquí se cuelgan de la muñeca de cada jefe y se saca la mano rígida de su cuerpo.
   Cada dedo se cierra de a poco, falange por falange, hasta tocar algo (cierra): el cuerpo que tiene agarrado, el suelo donde se apoya o nada. Por eso ninguno flota ni atraviesa.
   MANOJ.agarra(e, K) lleva la mano al tronco del cuerpo K: la palma contra él, los dedos alrededor y el pulgar hacia la cabeza. El brazo se resuelve hasta ahí (sudLlega) y el giro
   de la muñeca se reparte con el antebrazo. Las peleas la llaman solas con quien tengan preso; en la intro la llama intro-cine.js después de mover a los runners.
   Postura: por dedo (pulgar a meñique) [de lado, tres dobleces] en grados. Solo navegador. Script clásico: comparte el ámbito global; va después de jefe-sudario-anim.js. */
"use strict";
const MANOJ=(()=>{
  const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),GR=Math.PI/180,UNO=new THREE.Quaternion(),X1=v3(1,0,0);
  // dir y dorso: hacia dónde caen los dedos y mira el dorso en reposo (los del modelo del cuerpo; s: 1 derecha, -1 izquierda) · mide: agranda la mano · polo: el codo · max: cuánto se estira el brazo
  const DE={
    ariete:{lados:[-1],mide:1.62,dir:s=>[0,-1,-0.1],dorso:s=>[s*0.5,0,-1],polo:[0.85,-0.35,0.5],max:1.12,piel:{grano:9,hondo:0.0016,mojado:0.3,rubor:"0.02,-0.04,-0.01",sangre:0x1c0a0a},partes:K=>({raiz:K.player,chest:K.chest,sh:{[-1]:K.armL.sh},el:{[-1]:K.armL.el},wr:{[-1]:K.armL.wr}})},
    ahogado:{garra:0.009,lados:[1,-1],mide:3.1,dir:s=>[s*0.1,-0.32,-1],dorso:s=>[0,1,-0.35],apoya:[0.36,[0.2,-0.42,-0.9],[0,0.9,-0.42]],polo:[0.6,0,1],max:1.3,piel:{grano:7,hondo:0.0018,mojado:0.55,sangre:0x1c1014}},
    sudario:{garra:0.013,lados:[1,-1],mide:1.85,dir:s=>[s*0.07,-1,-0.22],dorso:s=>[s*0.75,0.1,-0.6],apoya:[0.32,[0.2,-0.6,-0.8],[0,0.8,-0.6]],polo:[0.9,0.25,0.55],max:2.4,piel:{grano:7,hondo:0.0018,mojado:0.3,sangre:0x2a0a08}}};
  const P={
    cuelga:[-8,10,14,16, -6,16,30,20, -1,22,34,22, 5,26,36,22, 11,30,36,22],
    abre:[-34,-16,4,14, -17,-16,18,26, -5,-18,20,28, 7,-17,20,28, 19,-14,18,26],      // a punto de cerrar: abierta entera, con las puntas en garra
    suelo:[-38,-30,10,14, -20,-42,22,26, -6,-42,22,28, 8,-42,22,28, 22,-42,22,26],
    zarpa:[-22,2,20,28, -12,6,42,40, -3,6,44,42, 6,8,44,42, 15,10,42,40],             // garra tensa: golpes y barridos
    puno:[-4,26,44,40, -3,72,84,48, 0,76,86,50, 3,78,86,50, 7,80,84,48],
    roca:[-26,8,24,22, -12,24,34,26, -3,26,36,28, 6,26,36,28, 14,26,34,26]};         // un bloque de cemento contra la palma
  const TOPE=[[34,52,58],[82,96,62],[84,98,62],[84,98,62],[84,96,60]],RITMO=[1,1.25,0.95];

  function esqueleto(K,jefe){const D=DE[jefe];if(D.partes)return D.partes(K);const h=K.h,o=k=>({1:h[k+"R"],[-1]:h[k+"L"]});return{raiz:K.player,chest:h.chest,sh:o("sh"),el:o("el"),wr:o("wr")};}
  // giro de la mano: dedos hacia d, dorso hacia o
  const _x=v3(),_y=v3(),_z=v3(),_m=new THREE.Matrix4();
  function marco(s,d,o,q=new THREE.Quaternion()){_y.copy(d).normalize().negate();_x.copy(o).multiplyScalar(s);_x.addScaledVector(_y,-_x.dot(_y)).normalize();_z.crossVectors(_x,_y);return q.setFromRotationMatrix(_m.makeBasis(_x,_y,_z));}

  // saca la mano rígida: los triángulos de esa pieza que quedan de la muñeca hacia los dedos. También en las versiones livianas
  // y lo que quede tomado de la muñeca (las puertas del Ariete) pasa al antebrazo: que no gire con la mano
  function quita(g,jefe,muneca){
    if(g.userData.sinManoJ)return;g.userData.sinManoJ=true;
    const D=DE[jefe],Q=g.attributes.position,I=g.index.array,H=g.userData.huesos,si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight,R=_trajePartes(g),fuera=new Set(),q=v3();
    for(const s of D.lados){
      const w=muneca[s],d=v3(...D.dir(s)).normalize(),pal=w.clone().addScaledVector(d,0.1),j=H.indexOf("wr"+(s>0?"R":"L")),pesa=i=>{let k=0;for(let a=0;a<4;a++)if(si[i*4+a]===j)k+=sw.getComponent(i,a);return k;};
      const usa=[...new Set(I)].filter(i=>pesa(i)>0.35);let pieza,bd=9;for(const i of usa){const b=q.fromBufferAttribute(Q,i).distanceTo(pal);if(b<bd){bd=b;pieza=R(i);}}
      for(const i of usa)if(R(i)===pieza&&q.fromBufferAttribute(Q,i).sub(w).dot(d)>0.012)fuera.add(i);
    }
    if(jefe==="ariete"){const a=H.indexOf("wrL"),b=H.indexOf("elL");for(let i=0;i<si.length;i++)if(si[i]===a)si[i]=b;}
    const x=g.userData.extras,filtra=ix=>{const o=[];for(let i=0;i<ix.length;i+=3)if(!(fuera.has(ix[i])&&fuera.has(ix[i+1])&&fuera.has(ix[i+2])))o.push(ix[i],ix[i+1],ix[i+2]);return new THREE.BufferAttribute(new ix.constructor(o),1);};
    if(x&&x.cristal!=null){let n=0;for(let i=0;i<x.cristal;i+=3)if(!(fuera.has(I[i])&&fuera.has(I[i+1])&&fuera.has(I[i+2])))n+=3;g.userData.extras={...x,cristal:n};}
    g.setIndex(filtra(I));for(const l of g.userData.lods||[])l.ix=filtra(l.ix.array);
  }
  const GEO={};
  function geo(jefe,nom){
    if(GEO[nom])return GEO[nom];const g=MANOS.geo(nom),D=DE[jefe];
    if(D.lados.length<2){const mitad=ix=>{const n=ix.count/2;return new THREE.BufferAttribute(D.lados[0]>0?ix.array.slice(0,n):ix.array.slice(n),1);};g.setIndex(mitad(g.index));for(const l of g.userData.lods||[])l.ix=mitad(l.ix);} // el Ariete tiene una sola: en la otra lleva el pistón
    return GEO[nom]=g;
  }
  /* cuelga las manos. zm.K ya armado, ori: muñecas en reposo {1:[x,y,z], -1:[...]} */
  function viste(zm,jefe,{nom=jefe,piel=DE[jefe].piel}={}){ // nom: otro modelo de mano para el mismo cuerpo
    if(!hasModel("mano_"+nom)||/[?&]procedural/.test(location.search))return;
    const K=zm.K,D=DE[jefe],E=esqueleto(K,jefe),g=geo(jefe,nom),x=g.userData.extras,O=x.huesos,w=O.wr,B=new Array(34),inv=new Array(34),M=zm.manoJ={jefe,E,l:{},K,ag:0};
    for(const s of [1,-1]){
      const hay=D.lados.includes(s),q0=marco(s,v3(...D.dir(s)),v3(...D.dorso(s))),mu=new THREE.Group(),an=new THREE.Group(),b=[],eje=[],k0=s>0?0:16;
      for(const m of [mu,an]){m.quaternion.copy(q0);m.scale.setScalar(D.mide);}
      if(hay){for(const o of [E.sh[s],E.el[s],E.wr[s]])if(!o.userData.p)o.userData.p=o.position.clone();E.wr[s].add(mu);an.position.copy(E.wr[s].userData.p);E.el[s].add(an);} // la muñeca sigue al antebrazo
      const p0=new THREE.Matrix4().makeTranslation(-w[0]*s,-w[1],-w[2]);B[k0]=mu;inv[k0]=p0;B[s>0?32:33]=an;inv[s>0?32:33]=p0;
      const pos=[];
      for(let f=1;f<=5;f++)for(let k=1;k<=3;k++){
        const h="f"+f+k,p=O[h],a=k>1?O["f"+f+(k-1)]:w,G=new THREE.Group();G.position.set((p[0]-a[0])*s,p[1]-a[1],p[2]-a[2]);(k>1?b[b.length-1]:mu).add(G);b.push(G);pos.push(G.position.clone());
        const e=x.ejes[h];eje.push(v3(e[0],e[1]*s,e[2]*s).normalize());const i=k0+1+(f-1)*3+k-1;B[i]=G;inv[i]=new THREE.Matrix4().makeTranslation(-p[0]*s,-p[1],-p[2]);
        if(k===3){const u=x.puntas[f];pos.push(v3((u[0]-p[0])*s,u[1]-p[1],u[2]-p[2]));}
      }
      if(hay)M.l[s]={s,mu,q0,iq0:q0.clone().invert(),b,eje,pos,v:P.cuelga.slice(),o:P.cuelga.slice(),w:0,vel:14};
    }
    M.r=x.radio;M.rs=[M.r[0],M.r[1],M.r[2]+(D.garra||0)];M.palma=v3(-(x.muneca[0]*0.75+0.006),-0.062,-0.004); // de la muñeca al centro de la palma (derecha)
    const m=M.m=new THREE.SkinnedMesh(g,matPiel(g));jefePiel(m.material,piel);m.bind(new THREE.Skeleton(B,inv),new THREE.Matrix4());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;E.raiz.add(conLOD(m));
    if(D.apoya){const [alto,d,o]=D.apoya;K.manoAlto=alto;K.manoGira={};for(const s of [1,-1])K.manoGira[s]=marco(s,v3(s*d[0],d[1],d[2]),v3(...o)).multiply(M.l[s].iq0);} // se apoya como una araña: la palma en alto y los dedos en el suelo
  }

  /* ---- los dedos ---- */
  const q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),a0=v3(),a1=v3(),pm=v3();
  // cierra los dedos de la mano l desde la postura "de" hasta que cada falange toque. dist(p): m que faltan para tocar, en la medida de la mano. Deja los ángulos en l.o. cerca: el dedo que no alcance a tocar se queda donde más se acercó, en vez de empuñarse
  function cierra(l,de,dist,R,tope=1,cerca=false){
    for(let f=0;f<5;f++){
      const i=f*4,an=[de[i+1],de[i+2],de[i+3]],fijo=[0,0,0],T=TOPE[f],lat=q2.setFromAxisAngle(X1,de[i]*GR).clone();let min=9,toco=false,mejor=an.slice();
      for(let n=0;n<34&&!(fijo[0]&&fijo[1]&&fijo[2]);n++){
        const ant=an.slice();for(let k=0;k<3;k++)if(!fijo[k]){an[k]+=4*RITMO[k];if(an[k]>=T[k]*tope){an[k]=Math.max(ant[k],T[k]*tope);fijo[k]=1;}}
        const q=q1.copy(lat);a0.copy(l.pos[i]);let toca=-1;
        for(let k=0;k<3;k++){q.multiply(q2.setFromAxisAngle(l.eje[f*3+k],an[k]*GR));a1.copy(l.pos[i+k+1]).applyQuaternion(q).add(a0);
          if(dist(pm.copy(a0).lerp(a1,0.55))<R[k]||dist(a1)<R[Math.min(2,k+1)])toca=k;a0.copy(a1);}
        const h=cerca?dist(a1):0;if(h<min){min=h;mejor=an.slice();}
        if(toca>=0){toco=true;for(let k=0;k<=toca;k++)if(!fijo[k]){an[k]=ant[k];fijo[k]=1;}}
      }
      if(cerca&&!toco)for(let k=0;k<3;k++)an[k]=mejor[k];
      l.o[i]=de[i];l.o[i+1]=an[0];l.o[i+2]=an[1];l.o[i+3]=an[2];
    }
  }
  function pone(l,dt){
    const k=1-Math.exp(-l.vel*dt);
    for(let i=0;i<20;i++)l.v[i]+=(l.o[i]-l.v[i])*k;
    for(let f=0;f<5;f++)for(let j=0;j<3;j++){const q=l.b[f*3+j].quaternion.setFromAxisAngle(l.eje[f*3+j],l.v[f*4+1+j]*GR);if(!j)q.premultiply(q2.setFromAxisAngle(X1,l.v[f*4]*GR));}
  }
  const inv=new THREE.Matrix4(),pA=v3(),pB=v3(),sg=v3(),nn=v3(),pd=v3();
  // el suelo bajo la mano, visto desde la mano
  function piso(l,y,R){
    l.mu.updateWorldMatrix(true,false);const s=l.mu.getWorldScale(sg).x;inv.copy(l.mu.matrixWorld).invert();pA.setFromMatrixPosition(l.mu.matrixWorld).setY(y).applyMatrix4(inv);nn.set(0,1,0).transformDirection(inv);
    cierra(l,P.suelo,p=>pd.copy(p).sub(pA).dot(nn),R,0.8,true);return s;
  }
  // un cuerpo: de la cadera al cuello, de grosor r (m)
  function cuerpo(l,A,B,r,R){
    l.mu.updateWorldMatrix(true,false);const s=l.mu.getWorldScale(sg).x;inv.copy(l.mu.matrixWorld).invert();pA.copy(A).applyMatrix4(inv);pB.copy(B).applyMatrix4(inv).sub(pA);const L=pB.lengthSq(),g=r/s;
    cierra(l,P.abre,p=>{pd.copy(p).sub(pA);const t=clamp(pd.dot(pB)/L,-0.25,1.25);return pd.addScaledVector(pB,-t).length()-g;},R);
  }

  /* ---- agarrar ---- */
  const G=v3(),u=v3(),f=v3(),d0=v3(),n=v3(),d=v3(),W=v3(),T=v3(),Te=v3(),cP=v3(),cQ=new THREE.Quaternion(),rQ=new THREE.Quaternion(),hQ=new THREE.Quaternion(),gQ=new THREE.Quaternion(),tw=new THREE.Quaternion(),A_=v3(),B_=v3(),pol=v3(),eje=v3(),falta=v3();
  /* la mano s del jefe toma el cuerpo que va de A a B (m, en el mundo). w: cuánto manda · alto: en qué parte del tronco (0 cadera, 1 cuello). rd: grosor en que se cierran los dedos, si la palma va más afuera por lo que lleva en la espalda · desde: hacia dónde empuja la mano (mundo); si no, desde el codo. Devuelve cuánto le faltó llegar a la muñeca */
  function toma(M,s,A,B,{w=1,r=0.2,alto=0.6,gira=0.85,cruza=0.22,desde,rd=r}={}){
    const E=M.E,l=M.l[s],D=DE[M.jefe],sh=E.sh[s],el=E.el[s],wr=E.wr[s];if(!l)return null;
    E.raiz.updateWorldMatrix(true,true);const z=l.mu.getWorldScale(sg).x;
    G.copy(A).lerp(B,alto);u.copy(B).sub(A).normalize();el.getWorldPosition(f).sub(G).negate();if(desde)f.copy(desde);f.addScaledVector(u,-f.dot(u));if(f.lengthSq()<1e-4)f.set(0,0,-1).applyQuaternion(E.raiz.getWorldQuaternion(rQ));f.normalize();
    d0.crossVectors(u,f).multiplyScalar(-s);const c=Math.cos(gira),q=Math.sin(gira);n.copy(f).multiplyScalar(c).addScaledVector(d0,-q);d.copy(d0).multiplyScalar(c).addScaledVector(f,q);
    d.addScaledVector(u,cruza).normalize(); // los dedos suben un poco al rodearlo: nunca derechos
    marco(s,d,nn.copy(n).negate(),hQ);
    const pa=pd.set(M.palma.x*s,M.palma.y,M.palma.z).multiplyScalar(z).applyQuaternion(hQ);W.copy(G).addScaledVector(n,-r).sub(pa);
    // al espacio del cuerpo del jefe
    E.raiz.getWorldQuaternion(rQ);T.copy(W);E.raiz.worldToLocal(T);gQ.copy(rQ).invert().multiply(hQ).multiply(l.iq0);
    if(w<1){wr.getWorldPosition(Te);E.raiz.worldToLocal(Te);T.lerp(Te,1-w);gQ.slerp(wr.getWorldQuaternion(tw).premultiply(rQ.clone().invert()),1-w);}
    E.chest.getWorldPosition(cP);E.raiz.worldToLocal(cP);E.chest.getWorldQuaternion(cQ).premultiply(rQ.invert());
    sudLlega(cP,cQ,sh,el,wr,T,pol.set(s*D.polo[0],D.polo[1],D.polo[2]),D.max,gQ,1);
    // el giro sobre el eje del brazo lo hace el antebrazo entero, no solo la muñeca
    eje.copy(wr.userData.p).normalize();const k=wr.quaternion.x*eje.x+wr.quaternion.y*eje.y+wr.quaternion.z*eje.z;tw.set(eje.x*k,eje.y*k,eje.z*k,wr.quaternion.w);if(tw.lengthSq()>1e-6){tw.normalize();if(tw.w<0)tw.set(-tw.x,-tw.y,-tw.z,-tw.w);tw.slerp(UNO,0.45);el.quaternion.multiply(tw);wr.quaternion.premultiply(tw.invert());}
    wr.updateWorldMatrix(true,true);l.vel=30;cuerpo(l,A,B,rd,M.r);
    if(w<0.6)for(let i=0;i<20;i++)l.o[i]=lerp(P.abre[i],l.o[i],Math.max(0,(w-0.25)/0.35)); // llega abierta y cierra al tocar
    l.ocupa=2;return wr.getWorldPosition(falta).sub(W);
  }
  const tronco=(K,A,B)=>{K.player.updateWorldMatrix(true,true);K.hips.getWorldPosition(A);K.neck.getWorldPosition(B);};
  // reves: con el pulgar hacia la cadera, como la mano que uno se echa a la espalda
  function agarra(e,K,o){const M=e.zm.manoJ;if(!M)return null;tronco(K,A_,B_);if(o&&o.reves){falta.copy(A_);A_.copy(B_);B_.copy(falta);}return toma(M,(o&&o.s)||(M.jefe==="ariete"?-1:1),A_,B_,o);}

  /* ---- cada cuadro ---- después de que el jefe ya está en su postura */
  const cuerpoDe=j=>{if(j===players[0])return CUERPO;if(j.K)return j.K;for(const o of otros.values())if(o.s===j.st||o.j===j)return o.K;return null;};
  const preso=e=>{const a=e.ari||e.aho||e.sud,q=a.preso;return q&&["sostiene","arrastra","ahoga","traga"].includes(a.acc)?q:null;};
  function postura(e,s){
    const a=e.ari||e.aho||e.sud,t=a.t,c=a.acc;
    if(e.ari){if(c==="agarre")return t*ariRitmo(a)<ARI.agarre.aviso*0.8?P.abre:P.zarpa;if(c==="sostiene"||c==="azota")return P.abre;if(c==="arranca")return t*ariRitmo(a)>ARI.escombro.aviso*0.3?P.roca:P.zarpa;return["muro","combo","carga","planta","apunta","martinete","remata"].includes(c)?P.puno:["entra","furia","cornea","rieles","puertas"].includes(c)?P.zarpa:P.cuelga;}
    return["agarra","recoge","barre","gira","inhala","abre","succiona","alza","dolor","duele","sale","surge","manoI","manoD"].includes(c)?P.abre:["zarpa","zarpazo","reves","palma","grieta","suelta","manotea"].includes(c)?P.zarpa:P.cuelga;
  }
  function mueve(e,dt){
    const M=e.zm.manoJ;if(!M)return;const E=M.E,m=e.zm;
    if(M.jefe==="ariete"){const el=E.el[-1],wr=E.wr[-1];el.rotation.y=el.rotation.z=wr.rotation.y=wr.rotation.z=0;E.sh[-1].scale.setScalar(1);wr.scale.setScalar(1);}
    const q=preso(e),j=q&&!e.intro&&(q.pos||q.st||q.s);M.ag=clamp(M.ag+(j?dt/0.12:-dt/0.2),0,1);
    if(j){const K=cuerpoDe(q);if(K&&K.player.visible)tronco(K,A_,B_);if(!K||!K.player.visible||Math.hypot(A_.x-j.x,A_.z-j.z)>1.5){A_.set(j.x,j.y+0.9,j.z);B_.set(j.x,j.y+1.45,j.z);}toma(M,M.jefe==="ariete"?-1:1,A_,B_,{w:suave(M.ag)});}
    for(const s of DE[M.jefe].lados){
      const l=M.l[s];if(l.ocupa){l.ocupa--;if(j)pone(l,dt);continue;}
      const i=s>0?1:0,f=m.ap&&m.ap[2+i],apoya=f&&f.on&&m.pw&&(M.jefe==="ahogado"?m.pw[2+i]:m.pw[i])>0.8&&(m.hund||0)<0.05;
      if(apoya){l.vel=26;piso(l,f.p?f.p.y:E.raiz.getWorldPosition(sg).y+f.y,M.rs);}
      else{l.vel=11;const p=postura(e,s),t=performance.now()/1000;for(let k=0;k<20;k++)l.o[k]=p[k]+(k%4?2.5*Math.sin(t*(0.7+0.13*(k>>2))+k*1.7+s):0);}
      pone(l,dt);
    }
  }
  const dedos=(e,s,dt)=>{const l=e.zm.manoJ?.l[s];if(l)pone(l,dt);};
  return{viste,quita,mueve,agarra,toma,dedos,cierra,marco,P,DE};
})();

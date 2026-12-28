/* Metrorunners · js/juego/manos.js — manos con dedos de verdad: 15 huesos por mano, pulgar incluido (solo dibujo).
   Una sola mano modelada por tipo de guante (modelos/mano_<guante>.glb, tools/blender/manos.py): aquí se copia en espejo para la izquierda, se tiñe para cada
   quien (CONFIG.manos.de) y se cuelga de las muñecas del cuerpo. Reemplaza a la mano fija del modelo, que solo queda para verse de lejos.
   Qué hace cada mano se decide en este orden:
   - lo que lleva: la postura del arma (MANOS_TABLA, cerrada contra la malla del arma por tools/blender/manos_poses.py), con el índice en el gatillo al apuntar;
   - lo que le piden otros archivos con MANOS.pide (bulto, escalera, arrastrarse, reanimar, desmayo), que dura mientras se siga pidiendo;
   - si no hay nada, suelta: dedos a medio cerrar, nunca iguales ni quietos, que se empuñan al correr y se atrasan cuando la muñeca gira.
   Postura: [mm que se corre la mano, y por dedo (pulgar a meñique): de lado y tres dobleces, en grados]. Va a la derecha; la izquierda es su espejo.
   Se actualiza al dibujarse, así que las manos lejanas no cuestan nada. Script clásico: comparte el ámbito global; va después de personajes-agarre.js. */
"use strict";
const MANOS=(()=>{
  const C=CONFIG.manos,G={},M={},X=new THREE.Vector3(1,0,0),qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),hoy=()=>performance.now(),
    ss=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
  const P={
    suelta:[0, -4,12,12,14, -5,16,22,13, 1,22,28,16, 7,27,31,18, 11,30,33,19],   // colgando, tranquila
    corre:[0, -6,24,26,30, -5,40,55,30, 1,46,62,34, 7,50,64,36, 11,52,62,36],     // puño flojo de quien corre
    abierta:[0, -14,2,4,6, -4,2,10,6, 1,4,12,7, 6,6,13,8, 10,8,14,8],            // a punto de tomar algo
    floja:[0, 2,8,16,20, -7,24,34,20, 0,33,42,26, 6,38,46,28, 14,34,40,24],      // desmayado: cada dedo cae a su manera
    garra:[0, -18,10,18,26, -9,-6,48,38, -1,-8,52,40, 8,-6,50,38, 17,-2,46,34],  // clavando las yemas en el suelo
    palma:[0, -22,0,2,2, -8,-6,4,3, 0,-7,3,3, 7,-6,4,3, 14,-4,6,4],              // apoyada plana
    entre:[0, -6,10,14,12, -2,12,34,16, 1,14,38,18, 4,14,38,18, 8,14,36,18]};    // la de arriba al reanimar: abraza a la de abajo
  P.rollo=[0, -10,14,20,18, -3,26,38,22, 1,30,40,24, 5,32,40,24, 9,32,38,24];     // rodeando un rollo de venda o un cargador
  P.peldano=[0, -14,34,34,26, -2,64,74,40, 1,66,76,42, 4,66,76,42, 7,64,72,40];   // agarrado de un peldaño: los dedos pasan por encima y bajan por el otro lado
  P.pinza=[0, 4,24,24,18, -2,38,42,24, 1,44,46,28, 5,58,60,34, 9,62,60,34];      // un cartucho entre el pulgar y dos dedos
  P.bala=[0, -4,24,31,25, 8,46,44,19, -4,52,33,13, 6,58,60,34, 10,62,60,34];     // al recargar: yemas enfrentadas a 23 mm, con la bala apretada entre ellas (la cinemática cambia «pinza», que deja 39)
  P.indice=[0, 2,22,30,24, -4,4,6,5, 2,52,66,40, 6,58,70,42, 10,60,70,42];     // apretando un botón: el índice estirado y los demás recogidos
  P.estira=[0, -24,-8,0,0, -9,-26,-6,-4, 0,-26,-6,-4, 8,-26,-6,-4, 16,-24,-6,-4]; // lo más abierta que da: desde aquí cada dedo se cierra hasta tocar (tocaDedos)
  P.puno=MANOS_TABLA.tubo.d;P.afina=0.15; // cuánto se angosta el puño del guante dentro de la manga
  const estilo=voc=>{const d=C.de[voc];return d&&hasModel("mano_"+d[0])&&!/[?&]procedural/.test(location.search)?d:null;};
  // el guante terminaba justo en la manga: con las de boca ancha (atleta) quedaba un hueco y se veía a través del brazo. Su borde sigue 7 cm por dentro de la manga
  function alarga(a){
    const Y=a.attributes.position,n=Y.count,I=a.index.array,O=PR.ORI,y0=O.wrR[1],de=new Map(),id=i=>{const k=[Y.getX(i),Y.getY(i),Y.getZ(i)].map(v=>Math.round(v*2e4)).join();if(!de.has(k))de.set(k,i);return de.get(k);},ar=new Map();
    for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){const u=I[i+k],v=I[i+(k+1)%3],p=id(u),q=id(v),c=p<q?p+"_"+q:q+"_"+p;ar.has(c)?ar.set(c,null):ar.set(c,[u,v]);}
    const bo=[...ar.values()].filter(e=>e&&Y.getY(e[0])>y0+0.03&&Y.getY(e[1])>y0+0.03);if(bo.length<6)return a;
    const V=[...new Set(bo.flat())],N=V.length,c=[0,0];for(const i of V){c[0]+=Y.getX(i)/N;c[1]+=Y.getZ(i)/N;}
    const e=[O.elR[0]-O.wrR[0],O.elR[1]-O.wrR[1],O.elR[2]-O.wrR[2]].map((v,_,L)=>v/L[1]),s=Math.sign(c[0])===Math.sign(O.wrR[0])?1:-1,PA=[[0.022,0.94],[0.07,0.86]];
    // de dónde sale el dibujo: del mismo guante, como en un espejo
    const esp=PA.map(([d])=>V.map(i=>{let m=9,j=i;for(let k=0;k<n;k++){const h=Math.hypot(Y.getX(k)-Y.getX(i),Y.getY(k)-Y.getY(i)+Math.min(d,0.035),Y.getZ(k)-Y.getZ(i));if(h<m){m=h;j=k;}}return j;}));
    for(const k in a.attributes){const A=a.attributes[k],z=A.itemSize,v=new A.array.constructor((n+N*2)*z);v.set(A.array);const B=new THREE.BufferAttribute(v,z,A.normalized);
      PA.forEach(([d,f],r)=>V.forEach((i,j)=>{const t=n+r*N+j,o=k==="uv"?esp[r][j]:i;for(let q=0;q<z;q++)v[t*z+q]=A.array[o*z+q];if(k==="position")B.setXYZ(t,c[0]+(Y.getX(i)-c[0])*f+e[0]*d*s,Y.getY(i)+d,c[1]+(Y.getZ(i)-c[1])*f+e[2]*d);}));a.setAttribute(k,B);}
    const L=Array.from(I),w=new Map(V.map((i,j)=>[i,j])),r=(k,i)=>k<0?i:n+k*N+w.get(i);for(const [u,v] of bo)for(let k=0;k<2;k++)L.push(r(k-1,v),r(k-1,u),r(k,u),r(k-1,v),r(k,u),r(k,v));
    a.setIndex(new THREE.BufferAttribute(new Uint16Array(L),1));return a;
  }
  // las dos manos en una malla: los 16 huesos de la derecha y los 16 de la izquierda, en espejo
  function geo(e){
    if(G[e])return G[e];
    const a=alarga(glbGeometry("mano_"+e)),n=a.attributes.position.count,g=new THREE.BufferGeometry(),dos=(k,f)=>{const A=a.attributes[k],z=A.itemSize,v=new A.array.constructor(n*z*2);v.set(A.array);v.set(A.array,n*z);
        for(let i=n;i<n*2;i++)f&&f(v,i*z);g.setAttribute(k,new THREE.BufferAttribute(v,z,A.normalized));},
      ix=I=>{const v=new Uint16Array(I.count*2),s=I.array,t=s.length;v.set(s);for(let i=0;i<t;i+=3){v[t+i]=s[i]+n;v[t+i+1]=s[i+2]+n;v[t+i+2]=s[i+1]+n;}return new THREE.BufferAttribute(v,1);};
    dos("position",(v,i)=>{v[i]*=-1;});dos("normal",(v,i)=>{v[i]*=-1;});dos("uv");dos("color");dos("skinWeight");dos("skinIndex",(v,i)=>{for(let k=0;k<4;k++)v[i+k]+=16;});
    { // el puño sigue al antebrazo (huesos 32 y 33): si girara entero con la muñeca, su borde se saldría de la manga
      const Y=g.attributes.position,I=g.attributes.skinIndex.array,W=g.attributes.skinWeight.array,y0=PR.ORI.wrR[1];
      for(let i=0;i<n*2;i++){const f=ss(y0-0.008,y0+0.03,Y.getY(i));if(f<=0)continue;let j=0,h=0;for(let k=1;k<4;k++){if(W[i*4+k]>W[i*4+j])j=k;if(W[i*4+k]<W[i*4+h])h=k;}
        if(j===h)h=(j+1)%4;const w=Math.round(W[i*4+j]*f);W[i*4+j]-=w;I[i*4+h]=i<n?32:33;W[i*4+h]=w;}
    }
    { // y se afina hacia adentro de la manga: con la muñeca doblada, su borde atravesaba el elástico y se veía una punta suelta
      const Y=g.attributes.position,y0=PR.ORI.wrR[1],c=[0,0,0];let top=-9;for(let i=0;i<n;i++)top=Math.max(top,Y.getY(i));for(let i=0;i<n;i++)if(Y.getY(i)>top-0.012){c[0]+=Y.getX(i);c[1]+=Y.getZ(i);c[2]++;}
      if(top>y0+0.03)for(let i=0;i<n*2;i++){const f=ss(y0+0.02,y0+0.047,Y.getY(i))*P.afina;if(!f)continue;const x=(i<n?1:-1)*c[0]/c[2],z=c[1]/c[2];Y.setX(i,x+(Y.getX(i)-x)*(1-f));Y.setZ(i,z+(Y.getZ(i)-z)*(1-f));}
    }
    g.setIndex(ix(a.index));g.userData={img:a.userData.img,extras:a.userData.extras,huesos:a.userData.huesos};
    if(a.userData.lods)g.userData.lods=a.userData.lods.map(l=>({ix:ix(l.ix)}));
    g.computeBoundingSphere();g.boundingSphere.radius=C.cerca;return G[e]=g;
  }
  // el mismo guante en otro color: comparte las texturas
  function mat([e,color]){
    const k=e+color;if(M[k])return M[k];
    const g=geo(e);if(!g.userData.mat)matPiel(g);
    const m=M[k]=matPiel({userData:{img:g.userData.tx,antes:g.userData.lista},attributes:{}});m.color.set(color);m.userData.lista=Promise.all([g.userData.lista,tramaPide()]).then(()=>{tramaPone(g,m,"mano",e);m.needsUpdate=true;}).catch(q=>console.warn("manos: "+q.message));return m;
  }
  // la malla y el material de las manos de voc, ya con sus imágenes: se arman con el resto del cuerpo, para que nadie aparezca sin manos
  const lista=voc=>{const d=estilo(voc);if(!d)return Promise.resolve(null);const m=mat(d);return m.userData.lista.then(()=>[geo(d[0]),m]);};
  // saca la mano fija del modelo (la de cerca): las piezas sueltas que mueve la muñeca (guante, correa, hebillas)
  function quita(g){
    if(g.userData.sinMano||!g.attributes.skinIndex)return;g.userData.sinMano=true;
    const H=g.userData.huesos,es=new Set(["wrL","wrR","dL1","dL2","dR1","dR2","dRi"].map(h=>H.indexOf(h)).filter(i=>i>=0)),si=g.attributes.skinIndex.array,sw=g.attributes.skinWeight,Y=g.attributes.position,I=g.index.array,R=_trajePartes(g),Z=new Map();
    for(const i of new Set(I)){let w=0;for(let k=0;k<4;k++)if(es.has(si[i*4+k]))w+=sw.getComponent(i,k);const k=R(i);let z=Z.get(k);if(!z)Z.set(k,z=[0,0,0]);z[0]++;z[1]+=w;z[2]=Math.max(z[2],Y.getY(i));}
    const v=i=>{const z=Z.get(R(i));return z[2]<0.8&&z[1]>z[0]*(z[0]<150?0.03:0.25);};
    const x=g.userData.extras,iv=x&&x.cristal!=null?x.cristal:I.length,s=[];let antes=0;
    for(let i=0;i<I.length;i+=3){if(v(I[i]))continue;s.push(I[i],I[i+1],I[i+2]);if(i<iv)antes+=3;}
    g.setIndex(new THREE.BufferAttribute(new I.constructor(s),1));
    if(x&&x.cristal!=null){g.userData.extras={...x,cristal:antes};if(g.groups.length){g.clearGroups();g.addGroup(0,antes,0);g.addGroup(antes,s.length-antes,1);}}
  }
  function saca(K){const N=K.mano;if(!N)return;N.m.parent?.remove(N.m);for(const l of [N.R,N.L])for(const q of [l.b[0],l.b[3],l.b[6],l.b[9],l.b[12]])q.parent.remove(q);K.mano=null;}
  // cuelga las manos del cuerpo K, ya vestido con la malla "piel"
  function viste(K,voc,piel){
    const d=estilo(voc);if(!d||!K.ag)return;
    const g=geo(d[0]),E=g.userData.extras,O=PR.ORI,m=new THREE.SkinnedMesh(g,mat(d)),B=[],inv=[],lado=(A,s)=>{
      const w=O[s>0?"wrR":"wrL"],b=[],eje=[];B.push(A.wr);inv.push(new THREE.Matrix4().makeTranslation(-w[0],-w[1],-w[2]));
      for(let f=1;f<=5;f++)for(let k=1;k<=3;k++){
        const h="f"+f+k,p=E.huesos[h],a=k>1?E.huesos["f"+f+(k-1)]:[w[0]*s,w[1],w[2]],q=new THREE.Group();q.position.set((p[0]-a[0])*s,p[1]-a[1],p[2]-a[2]);(k>1?b[b.length-1]:A.wr).add(q);b.push(q);B.push(q);
        const e=E.ejes[h];eje.push(new THREE.Vector3(e[0],e[1]*s,e[2]*s).normalize());inv.push(new THREE.Matrix4().makeTranslation(-p[0]*s,-p[1],-p[2]));}
      return {b,eje,v:P.suelta.slice(),w:0,pide:null,pt:0,pw:0,ag:0,q:new THREE.Quaternion(),lat:0};};
    const N=K.mano={m,R:lado(K.armR,1),L:lado(K.armL,-1),gat:0,t:0,ta:0,vel:0,x:0,z:0,s:Math.random()*99};
    for(const [A,h] of [[K.armR,"elR"],[K.armL,"elL"]]){B.push(A.el);inv.push(new THREE.Matrix4().makeTranslation(-O[h][0],-O[h][1],-O[h][2]));}
    m.bind(new THREE.Skeleton(B,inv),new THREE.Matrix4());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;K.player.add(conLOD(m));
    const lod=m.onBeforeRender,ver=piel.onBeforeRender,G0=piel.geometry.userData.lodG;
    m.onBeforeRender=(r,s,c)=>{lod(r,s,c);mueve(K,0,true);};
    if(G0)piel.onBeforeRender=(r,s,c)=>{ver(r,s,c);m.visible=G0.indexOf(piel.geometry)<1;}; // de lejos, la mano del propio modelo
    K.gunM.position.set(C.agD[0]-O.wrR[0],C.agD[1]-O.wrR[1],C.agD[2]-O.wrR[2]);K.agI.set(-C.agI[0]-O.wrL[0],C.agI[1]-O.wrL[1],C.agI[2]-O.wrL[2]);
  }
  // lo que se corre cada mano para que la palma descanse en esa arma y el gatillo le quede al índice (personajes-agarre.js, antes de resolver los brazos)
  function calza(K){const N=K.mano,t=N&&MANOS_TABLA[K.arma];if(t){K.gunB.x=C.agD[0]-PR.ORI.wrR[0]+t.d[0]/1000;K.gunB.y=C.agD[1]-PR.ORI.wrR[1]+(t.y||0)/1000;K.gunB.z=C.agD[2]-PR.ORI.wrR[2]+(t.z||0)/1000;}}
  function calzaI(K,toma){const t=K.mano&&(MANOS_TABLA[K.arma]||{}).i;if(t)K.agI.x=-C.agI[0]-PR.ORI.wrL[0]-t[toma][0]/1000;}
  const palmaX=()=>-C.agI[0]-PR.ORI.wrL[0]; // la izquierda sin calzar a ninguna arma
  // el agarre del arma en este cuadro (lo llama _dedos): cuánto manda en la izquierda y cuánto entra el índice al gatillo
  function arma(K,wL,gat){const N=K.mano;N.L.w=wL;N.gat=gat;N.ta=hoy();}
  // postura pedida por otro archivo. lado: 1 derecha, -1 izquierda, 0 las dos · ms: dura eso si no se vuelve a pedir
  function pide(K,lado,pose,w=1,ms=150){const N=K.mano;if(!N)return;for(const l of lado?[lado>0?N.R:N.L]:[N.R,N.L]){l.pide=P[pose]||pose;l.pw=w;l.pt=hoy()+ms;}}
  const mete=(o,p,w)=>{if(w>0)for(let i=1;i<21;i++)o[i]+=(p[i]-o[i])*w;};
  const o=new Array(21);
  /* lleva los dedos hacia lo que les toca. dt en s (0: el reloj) */
  function mueve(K,dt){
    const N=K.mano;if(!N)return;
    const t=hoy();if(!dt){if(t-N.t<4)return;dt=Math.min(0.1,(t-N.t)/1000);}N.t=t;N.s+=dt;
    const p=K.player.position,v=Math.min(12,Math.hypot(p.x-N.x,p.z-N.z)/dt);N.x=p.x;N.z=p.z;N.vel+=(v-N.vel)*Math.min(1,6*dt);
    const T=MANOS_TABLA[K.arma],vivo=t-N.ta<150,enMano=T&&(K.fpPaso?vivo:K.armaG&&K.armaG.parent&&K.gunM.visible&&K.gunM.scale.x>0.01), /* los brazos de primera persona no llevan arma propia: la de la vista es fpArma */puno=ss(2.5,7,N.vel);
    for(const l of [N.R,N.L]){
      const der=l===N.R,A=der?K.armR:K.armL,s=N.s+(der?0:3.7);
      // suelta: respira despacio, cada dedo a su ritmo, y se atrasa cuando el brazo se balancea
      qa.copy(A.wr.quaternion).premultiply(A.el.quaternion);const gira=l.w0?2*(qa.x*l.q.w-qa.w*l.q.x)/dt:0;l.w0=true;l.q.copy(qa);l.lat+=(clamp(gira*1.6,-9,9)-l.lat)*Math.min(1,9*dt);
      for(let i=0;i<21;i++)o[i]=P.suelta[i]+(P.corre[i]-P.suelta[i])*puno;
      for(let f=0;f<5;f++){const n=Math.sin(s*(0.55+0.13*f)+f*1.9)+0.6*Math.sin(s*(1.27-0.11*f)+f*4.1);for(let k=0;k<3;k++)o[2+f*4+k]+=n*(k?2.2:1.6)+l.lat*(f?1:0.4);}
      const w=der?(enMano?1:0):enMano&&T.i&&vivo?N.L.w:0;l.ag=w;
      if(w>0){
        if(w<0.95)mete(o,P.abierta,Math.sin(Math.PI*w)); // al ir a tomarla se abre, y se cierra al llegar
        mete(o,der?T.d:T.i[Math.min(K.tomaI||0,T.i.length-1)],ss(0.45,0.95,w));
        if(der&&T.g){const g=vivo?clamp(N.gat/0.32,0,1):0,ap=clamp(K.patada||0,0,1);for(let k=0;k<4;k++)o[5+k]+=(T.g[k]+(k>1?7*ap:0)-o[5+k])*g;}
      }
      if(l.pt>t)mete(o,l.pide,l.pw);
      const k=1-Math.exp(-16*dt),tope=290*dt;
      for(let i=1;i<21;i++){let c=clamp((o[i]-l.v[i])*k,-tope,tope);
        if(i%4===1){const e=clamp((o[i+1]-l.v[i+1])*k,-tope,tope),t=Math.abs(c)+Math.abs(e);if(t>tope*1.2){c*=tope*1.2/t;l.v[i+1]+=e*tope*1.2/t;l.v[i++]+=c;continue;}} // el nudillo gira en dos ejes a la vez: juntos tampoco pasan del tope
        l.v[i]+=c;}
      pone(l,der?1:-1);
    }
  }
  const GR=Math.PI/180;
  function pone(l,s){for(let f=0;f<5;f++){const v=l.v,j=1+f*4;
    for(let k=0;k<3;k++){const q=l.b[f*3+k].quaternion.setFromAxisAngle(l.eje[f*3+k],v[j+1+k]*GR);if(!k)q.premultiply(qb.setFromAxisAngle(X,v[j]*GR));}}}
  return {P,lista,quita,viste,saca,calza,calzaI,palmaX,arma,pide,mueve,estilo,geo};
})();

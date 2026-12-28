/* Metrorunners · js/juego/efectos-impacto.js — dónde pegó la bala: polvo que sale de la pared o del suelo, chispas, una marca chica que se borra y su sonido.
   La sangre está en efectos-sangre.js. Solo dibuja: no toca el daño y usa Math.random, nunca simRnd, para no alterar la simulación compartida en red.
   Medidas en CONFIG.impacto. Script clásico: va después de efectos-tiro.js. */
"use strict";
const IMPACTO=(function(){
  if(SIN_DIBUJO)return {bala(){},upd(){}};
  const C=CONFIG.impacto,N=C.max,DURA=C.dura,L=[],TAM=C.tam,al=(a,b)=>a+(b-a)*Math.random();
  // el desconche: el muro saltado alrededor, más claro que la pintura y con trizaduras, y al centro el hoyo hondo. Un disco oscuro solo se leía como un punto pintado
  const [map,normalMap]=(()=>{
    const n=128,r=aRand(4407),H=new Float32Array(n*n),c=mkCanvas(n,n),e=mkCanvas(n,n),X=c.getContext("2d"),Y=e.getContext("2d"),A=X.createImageData(n,n),B=Y.createImageData(n,n),paso=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
    const P=Array.from({length:8},(_,i)=>[(i+0.75*r())/8*6.283,0.58+0.34*r()]),T=Array.from({length:3},()=>[r()*6.283,0.75+0.2*r()]),G=new Float32Array(33*33).map(()=>r()),ru=(x,y)=>{const i=x|0,j=y|0,u=x-i,v=y-j,g=(a,b)=>G[(b%33)*33+a%33];return lerp(lerp(g(i,j),g(i+1,j),u),lerp(g(i,j+1),g(i+1,j+1),u),v);};
    const borde=a=>{let k=P.findIndex(p=>p[0]>a);if(k<0)k=0;const p=P[(k+7)%8],q=P[k],w=((q[0]-p[0])+6.283)%6.283,t=clamp(((a-p[0])+12.566)%6.283,0,w);return p[1]*q[1]*Math.sin(w)/(p[1]*Math.sin(t)+q[1]*Math.sin(w-t));}; // a facetas: el concreto salta en lascas, no en círculo
    const M=(i,j)=>{const x=(i+0.5)/n*2-1,y=(j+0.5)/n*2-1,a=(Math.atan2(y,x)+6.283)%6.283;return[Math.hypot(x,y)+(ru(i/6,j/6)-0.5)*0.1+(ru(i/2.3,j/2.3)-0.5)*0.05,a,borde(a)];};
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const [d,,b]=M(i,j),u=d/b;H[j*n+i]=u>1?0:-0.3*paso(1,0.82,u)-0.35*paso(0.75,0.2,u)+(ru(i/3.1,j/3.1)-0.5)*0.12;}
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const [d,a,b]=M(i,j),u=d/b,o=(j*n+i)*4,q=(x,y)=>H[clamp(y,0,n-1)*n+clamp(x,0,n-1)],x=(q(i-1,j)-q(i+1,j))*3,y=(q(i,j+1)-q(i,j-1))*3,hoyo=1-paso(0.13,0.2,d);let tri=0;
      for(const [w,l] of T){const g=Math.abs(Math.atan2(Math.sin(a-w-0.25*Math.sin(d*9+w*5)),Math.cos(a-w-0.25*Math.sin(d*9+w*5))));tri=Math.max(tri,(1-paso(0.008,0.028,g*d))*(1-paso(l*0.75,l,d)));}
      const v=(100+58*ru(i/4,j/4)-46*paso(0.5,0.2,u))*(1-0.94*hoyo),den=1-paso(0.9,1.05,u),V=den>0.5?v:tri>0.2?30:120,N=hoyo>0.5?[0,-0.95,0.31]:(l=>[x/l,y/l,1/l])(Math.hypot(x,y,1));
      A.data[o]=V;A.data[o+1]=V*0.95;A.data[o+2]=V*0.83;A.data[o+3]=255*clamp(Math.max(den*lerp(0.98,0.8,paso(0.3,0.9,u)),tri*0.4*(u>1?1:0),0.3*Math.max(0,1-d)*(u>1?1:0)),0,1);for(let k=0;k<3;k++)B.data[o+k]=127.5+127.5*N[k];B.data[o+3]=255;}
    X.putImageData(A,0,0);Y.putImageData(B,0,0);return[c,e].map(k=>new THREE.CanvasTexture(k));
  })();
  const M=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map,normalMap,transparent:true,alphaTest:0.06,depthWrite:false,roughness:0.95,envMapIntensity:0.7,metalness:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),N); // el mismo programa que las manchas de sangre
  const _0=new THREE.Matrix4().makeScale(0,0,0),_m=new THREE.Matrix4(),_p=new THREE.Vector3(),_q=new THREE.Quaternion(),_g=new THREE.Quaternion(),_s=new THREE.Vector3(),_n=new THREE.Vector3(),_Z=new THREE.Vector3(0,0,1),_c=new THREE.Color();
  M.frustumCulled=false;for(let i=0;i<N;i++){M.setMatrixAt(i,_0);M.setColorAt(i,new THREE.Color(1,1,1));L.push(0);}scene.add(M);let sig=0,reloj=0;
  // cara de la caja en que pegó: normal hacia afuera y si es grande (en las chicas, como un poste, la marca quedaría en el aire)
  function cara(x,y,z,d){
    let mejor=0.05,r=null;
    for(const b of qBoxes(x-0.06,x+0.06,z-0.06,z+0.06)){
      if(x<b.x0-0.05||x>b.x1+0.05||y<b.y0-0.05||y>b.y1+0.05||z<b.z0-0.05||z>b.z1+0.05)continue;
      const X=b.x1-b.x0,Y=b.y1-b.y0,Z=b.z1-b.z0;
      for(const [q,n,u,v] of [[x-b.x0,[-1,0,0],Y,Z],[b.x1-x,[1,0,0],Y,Z],[z-b.z0,[0,0,-1],X,Y],[b.z1-z,[0,0,1],X,Y],[y-b.y0,[0,-1,0],X,Z],[b.y1-y,[0,1,0],X,Z]])
        if(Math.abs(q)<mejor&&n[0]*d[0]+n[1]*d[1]+n[2]*d[2]<0){mejor=Math.abs(q);r={n,grande:Math.min(u,v)>=0.6};}
    }
    return r||(d[1]<0&&y<0.06?{n:[0,1,0],grande:true}:null);
  }
  function marca(x,y,z,n,tam){ // en el suelo va más oscuro: en la calle, de asfalto, el concreto claro parecía una flor pintada
    const v=(n[1]>0.5?Math.abs(y)<0.06?C.tono[2]:C.tono[1]:C.tono[0])*al(0.88,1.1);
    const i=sig++%N;_q.setFromUnitVectors(_Z,_n.set(n[0],n[1],n[2])).multiply(_g.setFromAxisAngle(_Z,Math.random()*6.283));
    M.setMatrixAt(i,_m.compose(_p.set(x+n[0]*0.008,y+n[1]*0.008,z+n[2]*0.008),_q,_s.set(tam*al(0.7,1.3),tam*al(0.7,1.3),1)));M.setColorAt(i,_c.setRGB(v,v,v));M.instanceMatrix.needsUpdate=M.instanceColor.needsUpdate=true;L[i]=reloj+DURA;
  }
  // cuánto más clara que la luz del lugar está esa pared por la linterna: el polvo no la recibía y salía negro delante de un muro alumbrado
  function linterna(x,y,z){
    const l=LINT.luz;if(!l.intensity)return 1;_p.set(x,y,z).sub(l.position);const d=_p.length()||1,c=_p.dot(LINT.dir)/d,a=Math.cos(l.angle),b=Math.cos(l.angle*(1-l.penumbra)),k=clamp((c-a)/(b-a||1),0,1);
    return 1+C.linterna*k*l.intensity*Math.max(1,d)**-l.decay/Math.max(0.2,(pLuz.value.r+pLuz.value.g)/2);
  }
  // sale en la dirección en que mira la pared y se abre mientras se aleja: naciendo pegado a ella, el muro lo cortaba en líneas rectas
  function polvo(x,y,z,n,muchos,i){
    const luz=linterna(x,y,z)*(n[1]>0.5&&y<0.1?C.calle:1),una=(k,col,tipo,pone)=>{const i0=pIdx;puff(x,y,z,k,col,1,1,9,0.4,tipo);for(let j=0;j<k;j++)pone(parts[(i0+j)%PARTN]);},va=(p,v,ab)=>{p.vx=n[0]*v+al(-ab,ab);p.vy=n[1]*v+al(-ab*0.6,ab);p.vz=n[2]*v+al(-ab,ab);p.luz=luz;};
    una(muchos?i%2?1:2:C.polvo.n,C.polvo.color,POLVO,p=>{const f=al(0,1);p.x=x+n[0]*0.05;p.y=y+n[1]*0.05;p.z=z+n[2]*0.05;va(p,lerp(...C.polvo.vel,f)*(muchos?0.75:1),lerp(C.polvo.abre,0.25,f));p.tam=lerp(...C.polvo.tam,f)*al(0.6,1.25)*(muchos?0.8:1);p.luz=luz*al(0.75,1.1);p.g=0.5;p.life=p.max=al(...C.polvo.vida);});
    una(muchos?1:C.lascas,0x625c52,GOTA,p=>{va(p,al(0.8,3),1.1);p.vy+=al(0.2,1.4);p.tam=al(0.0025,0.0065);p.g=9.8;p.life=p.max=al(0.35,0.7);});
    if(!muchos||Math.random()<0.6)una(muchos?1:2,0xffcf8a,CHISPA,p=>{va(p,al(2,5),2.2);p.luz=1;p.tam*=0.45;p.life=p.max=al(0.07,0.14);});
  }
  // una bala o un perdigón (i: cuál) que terminó en (x, y, z) viniendo en la dirección d
  function bala(x,y,z,d,a,i){
    if(efectosMudos||Math.hypot(x-camera.position.x,z-camera.position.z)>110)return;
    const c=cara(x,y,z,d),n=c?c.n:[-d[0],-d[1],-d[2]],px=x+n[0]*0.04,py=y+n[1]*0.04,pz=z+n[2]*0.04,muchos=!!a.perdigones;
    if(n[1]>0.5&&charcoPie(x,y,z,-d[0]*0.5,-d[2]*0.5,muchos?0.25:0.6,0))return; // en un charco: salta agua y no queda marca
    polvo(px,py,pz,n,muchos,i);
    if(c&&c.grande)marca(x,y,z,n,TAM[a.mun]||0.06);
    if(i<3)sfxPegaBala(n[1]>0.5?"suelo":"muro",x,y,z,muchos?0.7:1);
  }
  function upd(dt){
    reloj+=dt;let c=false;
    for(let i=0;i<N;i++)if(L[i]&&L[i]<reloj){L[i]=0;M.setMatrixAt(i,_0);c=true;}
    if(c)M.instanceMatrix.needsUpdate=true;
  }
  return {bala,upd,_:{L,M,cara}};
})();

/* Metrorunners · js/juego/efectos-sangre.js — la sangre de los balazos (gotas, rocío y manchas en el suelo y los muros) y la señal de tiro a la cabeza:
   cuatro trazos en la mira y un golpe seco. Se carga después de js/juego/efectos-tiro.js. Solo dibuja: no toca el daño y usa Math.random,
   nunca simRnd, para no alterar la simulación compartida en red. Medidas en CONFIG.sangre. Script clásico. */
"use strict";
// ¿ese tiro dio en la cabeza? Los jefes dicen qué zona tocó; los demás, la altura
const enCabeza=(e,cabeza,zona)=>e.ari?zona===1:e.sud?zona>=10:e.pes?zona>0&&(e.jx!=="sirena"||e.pes.acc==="alza"||e.pes.acc==="grita"):e.jx?zona===1&&(!e.aho||ahoBoca(e.aho)):!!cabeza;
const SANGRE=(function(){
  if(SIN_DIBUJO)return {tiro(){},salpica(){},gotea(){},marca(){},upd(){}};
  const S=CONFIG.sangre,al=(a,b)=>a+(b-a)*Math.random(),_m=new THREE.Matrix4(),_0=new THREE.Matrix4().makeScale(0,0,0),_p=new THREE.Vector3(),_q=new THREE.Quaternion(),_g=new THREE.Quaternion(),_s=new THREE.Vector3(),_n=new THREE.Vector3(),_Z=new THREE.Vector3(0,0,1),_c=new THREE.Color();
  const malla=(g,m,n)=>{const M=new THREE.InstancedMesh(g,m,n);M.frustumCulled=false;M.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<n;i++){M.setMatrixAt(i,_0);M.setColorAt(i,_c.setHex(S.color));}scene.add(M);return M;};
  // gotas: hilos finos que se alargan hacia donde van; pegadas a la cámara se achican, si no parecen aceitunas
  const NG=340,G=[],mG=malla(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.28,metalness:0}),NG);let ig=0,vivas=0;
  for(let i=0;i<NG;i++)G.push({t:0,p:[0,0,0],v:[0,0,0],r:0,col:0,piso:0,deja:false,e:1});
  const TINTE=0.2,BRILLO=2; // BRILLO: cuánto más claro que la sangre puede ser un reflejo; con 1 el punto de luz salía rojo opaco · el verde y el azul van bajos en el dibujo y altos en el color: así el brillo sale casi blanco y no rojo
  // reventón: un abanico disparejo que nace del corte y va hacia donde cruza el golpe: hilos torcidos que se cortan en gotas; parejo para todos lados parecía una estrella
  // tres momentos de cada uno: chorro entero, hilos que se cortan y gotas sueltas. Así se deshace en vez de ponerse transparente, que se veía rosado
  // en un cuerpo chico va el dibujo de la mitad: los mismos hilos salen el doble de gruesos; achicando el grande se perdían y quedaba una nube oscura
  const [TXR,TXC]=[256,128].map(n=>[0,1,2].map(k=>[0,1,2].map(e=>{const c=mkCanvas(n,n),x=c.getContext("2d"),r=aRand(5113+k*77),X0=n*0.22,Y0=n/2,br=[];
    // cada gota: orilla oscura, cuerpo y un brillo arriba; de un solo color parecía una calcomanía
    const gota=(px,py,q,a)=>{const w=q*(1.2+r()*1.4),v=95+r()*50|0;x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.ellipse(px,py,w,q,a,0,7);x.fill();if(q>1.6)br.push([px,py-q*0.35,w*0.5,q*0.24,a,q]);};
    // los hilos nacen repartidos en el tajo, culebrean y se afinan a tirones: rectos y desde un solo punto se leían como una estrella pintada
    for(let i=0;i<13;i++){const a=(r()+r()+r()-1.5)*0.95,L=n*(0.14+0.52*r()*r()),dobla=(r()-0.5)*1.5,w=1.6+r()*r()*7,sy=(r()+r()-1)*n*0.13,sx=(r()-0.3)*n*0.1,on=4+r()*7,fa=r()*6.283,am=n*(0.008+0.016*r());
      for(let u=0;u<1;u+=0.012){const A=a+dobla*u*u,se=am*Math.sin(u*on+fa)*Math.min(1,u*4),px=X0+sx+Math.cos(A)*L*u-Math.sin(A)*se,py=Y0+sy+Math.sin(A)*L*u+Math.cos(A)*se,q=w*(1-u)*(0.55+0.9*Math.abs(Math.sin(u*on*1.7+fa*2)))*[1,0.75,0.6][e],z=r(),h=Math.sin(u*(23+i*3)+i*2);
        if(e?h<[0,0.1,0.72][e]||u<[0,0.12,0.35][e]:u>0.3&&(z<(u-0.3)*1.2||h>1.25-u))continue;gota(px,py,Math.max(0.7,q),A);}
      for(let j=0;j<9;j++){const u=0.55+r()*0.95,A=a+dobla*u*u+(r()-0.5)*0.35;gota(X0+sx+Math.cos(A)*L*u,Y0+sy+Math.sin(A)*L*u,0.6+r()**3*5,A);}}
    if(!e)for(let i=0;i<7;i++)gota(X0+(r()-0.2)*n*0.12,Y0+(r()+r()-1)*n*0.13,2+r()*5,r()*6);
    for(const [px,py,w,q,a] of br)if(r()<0.6){x.globalAlpha=0.35+0.65*r();x.fillStyle="#fff";x.beginPath();x.ellipse(px,py,w,Math.max(0.6,q),a,0,7);x.fill();}
    x.globalAlpha=1;return moja(x.getImageData(0,0,n,n).data,n);})));
  // del dibujo saca un grosor y lo pinta como líquido a contraluz: hondo oscuro, delgado más vivo y un filo de brillo arriba. Va sin lienzo a la tarjeta, con el rojo también donde no se ve nada:
  // el lienzo deja negro lo transparente y, de lejos, ese negro se mezclaba en la orilla y la sangre parecía hollín
  function moja(A,n){
    // lo vacío, que es casi todo, se salta entero; de borde a borde el dibujo no llega a la orilla
    const N=n*n,H=new Float32Array(N),B=new Float32Array(N),D=new Uint8Array(N*4),liso=255*0.4*TINTE/BRILLO;
    for(let i=0;i<N;i++){const a=A[i*4+3];if(a)H[i]=a/255*(0.25+0.75*A[i*4]/255);D[i*4]=255*0.4/BRILLO;D[i*4+1]=D[i*4+2]=liso;}
    for(let i=2;i<N-2;i++)B[i]=(H[i-2]+H[i-1]+H[i]+H[i+1]+H[i+2])/5;
    for(let i=2*n;i<N-2*n;i++)H[i]=(B[i-2*n]+B[i-n]+B[i]+B[i+n]+B[i+2*n])/5;
    for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){const p=j*n+i,t=H[p];if(!t)continue;
      const x=(H[p-1]-H[p+1])*3.2,y=(H[p+n]-H[p-n])*3.2,l=Math.sqrt(x*x+y*y+1),luz=Math.max(0,(-0.35*x+0.75*y+0.56)/l),b=(-0.25*x+0.62*y+0.74)/l,br=b>0.9&&t>0.2?b**70*Math.min(1,t*3-0.6):0,v=(0.07+0.95*luz*luz)*(1.25-0.62*t)/BRILLO,o=((n-1-j)*n+i)*4;
      D[o]=255*Math.min(1,v+br*0.9);D[o+1]=255*Math.min(1,v*TINTE*(1.1-0.6*t)+br*0.7);D[o+2]=255*Math.min(1,v*TINTE*(1.1-0.6*t)+br*0.5);D[o+3]=A[p*4+3];}
    const T=new THREE.DataTexture(D,n,n);T.magFilter=THREE.LinearFilter;T.minFilter=THREE.LinearMipmapLinearFilter;T.generateMipmaps=true;T.needsUpdate=true;return T;
  }
  // rocío: nube corta en el punto del impacto
  const R=[];for(let i=0;i<24;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:TX_HUMO,color:S.color,transparent:true,depthWrite:false,opacity:0}));s.visible=false;scene.add(s);R.push({s,t:0,d:1,v:[0,0,0],k:1});}let ir=0;
  // de una altura (sobre 0 hay sangre) saca el color y el relieve: el borde se redondea y en lo delgado se ve más rojo. ola: ondas suaves en lo hondo; fina: cuánto tapa el suelo lo delgado
  function liquido(n,H,k,ola,fina=0.86){
    const c=new ImageData(n,n),e=new ImageData(n,n),alto=t=>t<=0?0:t>=0.3?1:Math.sqrt(1-(1-t/0.3)**2),h=(i,j)=>alto(H[clamp(j,0,n-1)*n+clamp(i,0,n-1)]),o1=ola?0.05:0,A=ola||[0,0];
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const o=(j*n+i)*4,t=H[j*n+i],x=(h(i-1,j)-h(i+1,j))*k+o1*Math.sin(j*0.09+A[0]+Math.sin(i*0.05)*2),y=(h(i,j+1)-h(i,j-1))*k+o1*Math.sin(i*0.08+A[1]+Math.sin(j*0.06)*2),l=Math.hypot(x,y,1),g=clamp(t/0.5,0,1);
      c.data[o]=255-130*g;c.data[o+1]=c.data[o+2]=255-190*g;c.data[o+3]=255*clamp(t/0.05,0,1)*(fina+(1-fina)*g);
      e.data[o]=127.5+127.5*x/l;e.data[o+1]=127.5+127.5*y/l;e.data[o+2]=127.5+127.5/l;e.data[o+3]=255;}
    return[c,e];
  }
  // el charco: lo que se junta en el suelo. Una altura con lomos y entradas, cortada a ras; el borde se redondea como un líquido (de ahí el relieve) y en lo delgado se ve más rojo. Devuelve color y relieve
  function charcoDibujo(n,r){
    const B=Array.from({length:19},(_,i)=>{const a=r()*6.283;if(i>12){const d=0.3+0.11*r();return[0.5+Math.cos(a)*d,0.5+Math.sin(a)*d,0.008+0.016*r()];}const d=i?0.06+0.17*r():0;return[0.5+Math.cos(a)*d,0.5+Math.sin(a)*d*0.8,i?0.05+0.055*r():0.12];}),f=[1,2,3,4,5,6].map(()=>[r()*6.283,r()*6.283]),H=new Float32Array(n*n);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n,v=j/n;let h=0;for(const b of B)h+=Math.exp(-((u-b[0])**2+(v-b[1])**2)/(b[2]*b[2]));
      let o=0;f.forEach((q,k)=>{const w=9*1.75**k;o+=Math.sin(u*w+q[0]+2*Math.sin(v*w*0.7+q[1]))*Math.sin(v*w+q[1]+1.7*Math.sin(u*w*0.6+q[0]))/(1+k);});
      H[j*n+i]=(h-0.46+o*0.2)*(1-Math.min(1,Math.max(0,Math.hypot(u-0.5,v-0.5)-0.4)*12))-Math.max(0,Math.hypot(u-0.5,v-0.5)-0.42)*9;}
    return liquido(n,H,3,f[0]);
  }
  // las salpicaduras son gotas, no pinceladas: chicas y muchas, pocas grandes, alargadas hacia donde iban y más ralas mientras más lejos. Se dibujan como alturas y pasan por el mismo cálculo del charco
  function gotasDibujo(n,r,abanico){
    const e=n/256,c=mkCanvas(n,n),x=c.getContext("2d");x.fillStyle="#000";x.fillRect(0,0,n,n);x.globalCompositeOperation="lighter";
    const gota=(px,py,w,q,a,h=1)=>{x.save();x.translate(px,py);x.rotate(a);x.scale(w,q);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(255,255,255,${h})`);g.addColorStop(0.55,`rgba(255,255,255,${h*0.6})`);g.addColorStop(1,"rgba(255,255,255,0)");x.fillStyle=g;x.beginPath();x.arc(0,0,1,0,7);x.fill();x.restore();};
    if(abanico){
      const X=n*0.1,Y=n/2,ab=0.5+0.3*r(),L=n*0.86,rac=[1,2,3,4,5].map(()=>(r()+r()-1)*ab); // rac: rachas donde cayó más junta
      for(let i=0;i<16;i++)gota(X+n*0.26*r(),Y+(r()+r()-1)*n*0.16,n*(0.006+0.022*r()*r()),n*(0.005+0.013*r()*r()),r()*1.2-0.6,0.9);
      for(let i=0;i<380;i++){const u=0.17+0.83*r()**1.05,a=r()<0.5?rac[r()*5|0]+(r()+r()-1)*0.12:(r()+r()-1)*ab,z=r()**5,q=e*(1.1+5.5*z*(1.2-u))*(1.15-0.45*u);gota(X+Math.cos(a)*L*u,Y+Math.sin(a)*L*u,q*(1.3+2.4*u*r()+0.5*r()),q,a+(r()-0.5)*0.15);}
      for(let i=0;i<9;i++){const a=(r()+r()-1)*ab,d=L*(0.18+0.45*r()),l=n*(0.04+0.12*r()),w=e*(1.4+2*r());for(let u=0;u<1;u+=0.012)gota(X+Math.cos(a)*(d+l*u),Y+Math.sin(a)*(d+l*u),5*e,w*(1-0.75*u),a,0.16);gota(X+Math.cos(a)*(d+l*1.1),Y+Math.sin(a)*(d+l*1.1),w*1.5,w*0.9,a);}
    }else{ // la que cae de alto: un centro disparejo y corona de gotitas
      for(let i=0;i<8;i++){const a=r()*6.283,d=n*0.09*r();gota(n/2+Math.cos(a)*d,n/2+Math.sin(a)*d,n*(0.06+0.07*r()),n*(0.05+0.06*r()),a,0.7);}
      for(let i=0;i<70;i++){const a=r()*6.283,u=r(),d=n*(0.13+0.33*u*u),q=e*(1.6+7*r()**4)*(1.2-0.6*u);gota(n/2+Math.cos(a)*d,n/2+Math.sin(a)*d,q*(1+1.6*u),q,a);}
    }
    const D=x.getImageData(0,0,n,n).data,H=new Float32Array(n*n);for(let i=0;i<n*n;i++)H[i]=(D[i*4]/255-0.3)*0.5;return liquido(n,H,1.1,null,0.62);
  }
  // manchas: 0 y 1 gotas que caen, 2, 4 y 5 abanicos, 3 el charco. Cada dibujo se manda a la tarjeta solo mientras tenga alguna a la vista
  const ND=40,D=[0,1,2,3,4,5].map(k=>{
    const n=k>1&&k!==3?512:256,r=aRand(7301+k),q=k===3?charcoDibujo(n,r):gotasDibujo(n,r,k>1),[t,rel]=q.map(d=>{const c=mkCanvas(n,n);c.getContext("2d").putImageData(d,0,0);return new THREE.CanvasTexture(c);});let blanca=null;if(!k){const c=mkCanvas(n,n),d=q[0];for(let i=0;i<n*n;i++)d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=255-95*(1-d.data[i*4+1]/255);c.getContext("2d").putImageData(d,0,0);blanca=new THREE.CanvasTexture(c);} // blanca: la misma mancha sin color, para la pintura (armas.js)
    return {blanca,M:malla(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map:t,normalMap:rel,transparent:true,alphaTest:0.06,depthWrite:false,roughness:0.2,envMapIntensity:0.7,metalness:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),ND),L:Array.from({length:ND},()=>({t:0,e:0,T:0,p:new THREE.Vector3(),q:new THREE.Quaternion(),d:0})),i:0};});
  // techo de lo que hay bajo (x,z), sin pasar de y
  function piso(x,z,y){let m=enHondo(x,z)?(y>-2&&y<1.5?pisoHondo(x,z,y+0.1):-99):0;for(const b of qBoxes(x-0.02,x+0.02,z-0.02,z+0.02))if(b.x0<=x&&b.x1>=x&&b.z0<=z&&b.z1>=z&&b.y1<=y+0.1&&b.y1>m)m=b.y1;return m;}
  function mancha(x,y,z,nx,ny,nz,tam,col,crece=0,ang){const abanico=ang!==undefined,d=D[abanico?[2,4,5][Math.random()*3|0]:crece?3:Math.random()*2|0],i=d.i++%ND,m=d.L[i];
    const h=ny===1&&enHondo(x,z)?0.05:0.012; // en la explanada, las baldosas y la arena sobresalen del piso que se pisa
    m.p.set(x+nx*h,y+ny*h,z+nz*h);m.q.setFromUnitVectors(_Z,_n.set(nx,ny,nz)).multiply(_g.setFromAxisAngle(_Z,abanico?ang:Math.random()*6.283));m.t=m.d=S.dura;m.e=tam;m.T=0;m.c=crece;m.a=abanico?al(0.6,1.05):1;_c.setHex(col);if(ny===1&&col!==S.charco.color)_c.multiplyScalar(S.piso);d.M.setColorAt(i,_c);d.M.instanceColor.needsUpdate=true;}
  // detrás del herido, si hay un muro cerca, queda la salpicadura
  function muro(x,y,z,d,col,k){const L=rayoMuro(x,y,z,d[0],d[1],d[2],S.muro);if(L>=S.muro)return;const X=x+d[0]*L,Y=y+d[1]*L,Z=z+d[2]*L;let mejor=0.06,n=null;
    for(const b of qBoxes(X-0.1,X+0.1,Z-0.1,Z+0.1)){if(X<b.x0-0.05||X>b.x1+0.05||Z<b.z0-0.05||Z>b.z1+0.05||Y<b.y0||Y>b.y1+0.05)continue;for(const [q,a] of [[Math.abs(X-b.x0),[-1,0,0]],[Math.abs(X-b.x1),[1,0,0]],[Math.abs(Z-b.z0),[0,0,-1]],[Math.abs(Z-b.z1),[0,0,1]],[Math.abs(Y-b.y1),[0,1,0]]])if(q<mejor&&a[0]*d[0]+a[1]*d[1]+a[2]*d[2]<0){mejor=q;n=a;}}
    if(n)mancha(X,Y,Z,n[0],n[1],n[2],al(0.5,0.9)*k*(1-0.45*L/S.muro),col);}
  // x,y,z: dónde entró la bala · dx,dy,dz: hacia dónde iba · k: cuánta (1 = cuerpo, más en la cabeza)
  let tAb=-1e4;
  function salpica(x,y,z,dx,dy,dz,k,col=S.color,esc=1,an,forma){ // forma: "bala", un chorro angosto que sale del hoyo; "perdigones", varios chicos repartidos; sin ella, el abanico del fierro · esc: tamaño, para que en un cuerpo de seis metros no se vea chica · an: {b, r}, hueso y lugar de la herida: el chorro se va con ella, que si no quedaba solo en el aire; q: m que sale hacia la cámara (jefes)
    if(efectosMudos||!S.activa||Math.hypot(x-camera.position.x,z-camera.position.z)>S.lejos)return;
    const l=Math.hypot(dx,dy,dz)||1,d=[dx/l,dy/l,dz/l],n=Math.round(S.gotas*k*1.6),p0=piso(x+d[0]*0.6,z+d[2]*0.6,y),vz=Math.sqrt(esc);
    for(let i=0;i<n;i++){const g=G[ig++%NG],atras=i%4===0?-0.45:1,f=al(0.8,4.2)*atras*vz;g.t=i%4===1?1.5:al(0.3,0.7);g.e=1;g.r=al(0.003,0.0065)*(i%5?1:1.5)*esc;g.col=col;g.deja=i%4===1;g.piso=p0;
      g.p[0]=x+d[0]*0.1*atras;g.p[1]=y;g.p[2]=z+d[2]*0.1*atras;g.v[0]=d[0]*f+al(-1,1);g.v[1]=d[1]*f+al(0,2.1)*(0.7+k*0.3)*vz;g.v[2]=d[2]*f+al(-1,1);mG.setColorAt((ig-1)%NG,_c.setHex(col));}
    mG.instanceColor.needsUpdate=true;vivas=1;
    // el reventón: una nube sale hacia quien disparó, donde se ve, y las demás siguen la bala
    const mx=camera.matrixWorld.elements,de=d[0]*mx[0]+d[2]*mx[2],cruza=Math.abs(de)>0.45,giro=cruza?Math.atan2(0.25,de):Math.random()*6.283,cx=camera.position.x-x,cz=camera.position.z-z,cl=Math.hypot(cx,cz)||1; // hacia dónde va el golpe visto en la pantalla · cruza: pasó de lado (un fierro), y la sangre se va con él
    const F=forma&&S.forma[forma]||{abre:0.5,largo:1,ancho:1,junto:0},da=0.03*Math.min(1.2,k)+F.junto*Math.sqrt(esc),vuelta=F.junto>0&&!cruza,mayor=esc>1.3?1.45:1.15,lejos=forma?S.forma.fuerza[0]+S.forma.fuerza[1]*k:1;const roc=col===S.color?S.rocio[0]:col===S.oscura?S.rocio[1]:col,nr=k>1.3?6:4;
    for(let i=0;i<nr;i++){const r=R[ir++%R.length],h=i%3===1?1:-1,ab=h<0?al(0.55,1.15):1,q=h<0?(an?an.q||0.05:0.16):-0.1*i;r.s.material.color.setHex(roc);if(h<0){const c=r.s.material.color.multiplyScalar(S.vivo*BRILLO);c.g/=TINTE;c.b/=TINTE;}r.tx=h<0?(esc>1.3?TXR:TXC)[Math.random()*3|0]:null;r.s.material.map=r.tx?r.tx[0]:TX_HUMO;r.o=h<0?1:cruza?0.12:0.2;r.roto=h>=0;r.col=roc;r.p0=p0;r.an=r.tx&&an||null;if(r.an)r.u=(r.u||new THREE.Vector3()).copy(an.r).applyMatrix4(an.b.matrixWorld);r.s.center.set(h<0?0.22:0.5,0.5);r.s.material.rotation=h<0?giro+al(-F.abre,F.abre)*(vuelta&&!i?0.2:1):Math.random()*6.283;r.s.position.set(x+cx/cl*q+al(-da,da),y+al(-da,da),z+cz/cl*q+al(-da,da));
      r.ax=h<0?F.largo*lejos*(vuelta&&!i?mayor:1):1;r.ay=h<0?F.ancho*(vuelta&&!i?mayor:1)*(Math.random()<0.5?-1:1):1;r.t=r.d=h<0?al(...S.vive):al(0.1,0.16);r.k=al(0.2,0.3)*Math.min(2,0.6+k*0.4)*(h<0?cruza?2:1.35:0.8)*(h<0&&esc<=1.3?S.chico*esc:esc)*ab;{const s=cruza&&h<0?1:h;const f=h<0&&!cruza?(an?0.12:0.4):1;const la=h<0?al(-0.9,0.9):0;r.v=[d[0]*al(0.5,1.6)*s*f-d[2]*la,al(-0.2,0.9),d[2]*al(0.5,1.6)*s*f+d[0]*la];};r.s.visible=true;}
    muro(x+d[0]*0.3,y,z+d[2]*0.3,d,col,Math.min(1.5,k));
    if(k>=S.reguero.desde&&performance.now()-tAb>250&&p0>-50&&y-p0<3.2&&Math.hypot(d[0],d[2])>0.3){const L=S.reguero.largo*(0.7+0.3*Math.min(3,k))*Math.min(1.8,esc)*al(0.85,1.15),h=Math.hypot(d[0],d[2]),a=Math.atan2(-d[2],d[0])+al(-0.15,0.15),X=x+d[0]/h*L*0.45,Z=z+d[2]/h*L*0.45,q=piso(X,Z,p0+0.3);if(q>-50){tAb=performance.now();mancha(X,q,Z,0,1,0,L,col,0.45,a);}} // en el suelo queda el abanico, hacia donde cruzó el golpe; uno por golpe, que dos cruzados forman una V
  }
  // el dibujo del chorro se corta en gotas de verdad, que siguen de largo y caen: antes se quedaba transparentando en el aire
  function rompe(r){
    r.roto=true;const m=camera.matrixWorld.elements,L=r.s.scale.x,o=r.s.position;
    for(let i=0;i<S.trozos;i++){const g=G[ig++%NG],A=r.s.material.rotation+al(-0.55,0.55),u=al(0.05,0.65)*L,c=Math.cos(A),n=Math.sin(A),f=al(0.3,1.7);g.t=i<2?1.4:al(...S.cae.dura);g.deja=i<2;g.r=(0.0025+0.013*Math.random()**4)*(0.6+Math.min(r.k,0.8)*0.7+S.cae.jefe*clamp(r.k-0.8,0,1));g.col=S.oscura;g.piso=r.p0;g.e=al(0.15,0.75);
      for(let a=0;a<3;a++){const d=m[a]*c+m[4+a]*n;g.p[a]=o.getComponent(a)+d*u;g.v[a]=r.v[a]*0.5+d*f;}
      mG.setColorAt((ig-1)%NG,_c.setHex(r.col).multiplyScalar(0.42));}
    mG.instanceColor.needsUpdate=true;vivas=1;
  }
  // hilo que sale de una herida abierta: gotas pesadas, sin nube
  function chorrea(x,y,z,vx,vz,esc,grueso=1){if(efectosMudos||!S.activa||Math.hypot(x-camera.position.x,z-camera.position.z)>S.lejos*0.5)return;const p0=piso(x+vx*0.4,z+vz*0.4,y);
    for(let i=0;i<4;i++){const g=G[ig++%NG];g.t=1.6;g.e=1;g.r=(0.0035+0.008*Math.random()**3)*esc*grueso;g.col=S.oscura;g.deja=i===0;g.piso=p0;g.p[0]=x+al(-0.05,0.05)*esc;g.p[1]=y;g.p[2]=z+al(-0.05,0.05)*esc;g.v[0]=vx+al(-0.25,0.25);g.v[1]=al(-0.2,0.6);g.v[2]=vz+al(-0.25,0.25);mG.setColorAt((ig-1)%NG,_c.setHex(S.oscura).multiplyScalar(grueso>1?0.5:1));}
    mG.instanceColor.needsUpdate=true;vivas=1;}
  // una gota sola en el suelo que hay bajo (x,y,z)
  function gotea(x,y,z,tam,col){const p=piso(x,z,y);if(p>-50&&y-p<1.5)mancha(x,p,z,0,1,0,tam,col);}
  // el que quedó tirado se desangra: un charco que crece de a poco bajo el pecho
  function charco(x,y,z,k){const p=piso(x,z,y),C=S.charco;if(efectosMudos||!S.activa||p<-50||y-p>0.8)return;mancha(x,p,z,0,1,0,C.tam*k*al(0.8,1.15),C.color,C.tarda);}
  // k: más sangre según la fuerza del arma
  // un tiro que dio en el enemigo e. La plancha no sangra; lo del Sudario y las abominaciones es casi negro
  function tiro(e,x,y,z,dx,dy,dz,cab,zona,k=1,forma){if(e.ari&&!cab||e.jx==="polillas"||e.jx==="balon"&&zona||e.zm&&e.zm.enDuro)return;salpica(x,y,z,dx,dy,dz,Math.min(4,(cab?S.cabeza:1)*k),e.hu||e.jx==="humano"?S.color:S.oscura,e.h>4||e.jx==="horapunta"?S.jefe*clamp(S.jefeArma[0]+S.jefeArma[1]*k,1,S.jefeArma[2]):1,e.zm&&e.zm.golAn,forma);}
  // señal de tiro a la cabeza, solo para quien disparó
  const mk=document.createElement("div");mk.id="pega";mk.innerHTML="<i></i><i></i><i></i><i></i>";$("cross").after(mk);let mT=0;
  function marca(){mT=S.marca;mk.style.opacity=1;if(typeof _noiseBurst==="function"){_noiseBurst(0.05,2600,"bandpass",2.4,0.07,900);tone(1480,620,0.07,"triangle",0.05);}}
  function upd(dt){
    if(mT>0){mT-=dt;mk.style.opacity=clamp(mT/(S.marca*0.6),0,1);mk.style.setProperty("--a",(0.45+0.55*clamp(1-(S.marca-mT)/0.07,0,1)).toFixed(2)+"em");}
    for(const r of R)if(r.t>0){r.t-=dt;const f=1-r.t/r.d;if(r.t<=0){r.s.visible=false;continue;}const va=!r.tx?1:S.pegado[f<S.rompe?0:1];if(r.tx){r.s.material.map=r.tx[f<S.rompe*0.5?0:f<S.rompe?1:2];r.v[1]-=(f<S.rompe?7:16)*dt*va;if(!r.roto&&f>=S.rompe)rompe(r);}if(r.an){r.an.b.updateWorldMatrix(true,false);_n.copy(r.an.r).applyMatrix4(r.an.b.matrixWorld);r.s.position.add(_n).sub(r.u);r.u.copy(_n);}for(let a=0;a<3;a++)r.s.position.setComponent(a,r.s.position.getComponent(a)+r.v[a]*dt*va); /* mientras es un chorro entero no se separa de la herida: crece desde ella; antes el abanico completo salía volando */{const q=r.k*(0.5+1.1*(1-(1-f)*(1-f)));r.s.scale.set(q*r.ax,q*r.ay*(r.tx?1-0.35*clamp((f-S.rompe)/(1-S.rompe),0,1):1),1);}r.s.material.opacity=r.o*(r.tx?clamp((1-f)/(1-S.rompe)*2.8,0,1):1-f*f);}
    if(vivas){vivas=0;for(let i=0;i<NG;i++){const g=G[i];if(!(g.t>0))continue;g.t-=dt;g.v[1]-=9.8*dt;for(let a=0;a<3;a++)g.p[a]+=g.v[a]*dt;
        if(g.p[1]<=g.piso+0.01){if(g.deja){const y=piso(g.p[0],g.p[2],g.piso+0.3);if(y>-50)mancha(g.p[0],y,g.p[2],0,1,0,al(...S.gota),g.col);}g.t=0;}
        if(g.t<=0){mG.setMatrixAt(i,_0);continue;}
        vivas=1;const v=Math.hypot(...g.v);const c=g.r*Math.min(1,g.t/0.12)*clamp((Math.hypot(g.p[0]-camera.position.x,g.p[1]-camera.position.y,g.p[2]-camera.position.z)-0.25)/1.1,0,1);_q.setFromUnitVectors(_Z,_n.set(g.v[0]/v,g.v[1]/v,g.v[2]/v));mG.setMatrixAt(i,_m.compose(_p.set(g.p[0],g.p[1],g.p[2]),_q,_s.set(c,c,c*(1+Math.min(S.estira,v*0.8)*g.e))));}
      mG.instanceMatrix.needsUpdate=true;}mG.visible=!!vivas;
    for(const d of D){let c=false,hay=false;for(let i=0;i<ND;i++){const m=d.L[i];if(!(m.t>0))continue;hay=true;m.t-=dt;const e=m.t<=0?0:m.e*(m.c?1-0.8*Math.max(0,1-(m.d-m.t)/m.c)**2:Math.min(1,0.55+(m.d-m.t)*5))*Math.min(1,m.t/1.5);if(Math.abs(e-m.T)<1e-4&&m.t>0)continue;m.T=e;c=true;d.M.setMatrixAt(i,e?_m.compose(m.p,m.q,_s.set(e,e*(m.a||1),1)):_0);}if(c)d.M.instanceMatrix.needsUpdate=true;d.M.visible=hay;}
  }
  return {tiro,salpica,chorrea,charco,gotea,marca,upd,_:{G,D,mk}};
})();

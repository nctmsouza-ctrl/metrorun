/* Metrorunners · js/juego/contextura.js — le da su silueta a cada persona de CONFIG.contextura: al cargar el cuerpo corre los puntos de la malla y los huesos de hombros y piernas.
   El alto va como escala del personaje entero (K.alto), así las piernas, los pasos y el arma siguen calzando; la cabeza se compensa para que un bajo no parezca un alto de lejos.
   Las manos no engordan: el agarre de las armas es el de siempre. Coordenadas del juego: y arriba, -z adelante.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const _ctxS=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
// ancho del tronco a cada altura: [y, veces el ancho], con paso suave entre una y otra
function _ctxPerfil(C){
  const L=[[0.55,Math.max(C.cad,1+(C.pier-1)*0.6)],[0.86,C.cad],[0.99,C.cint],[1.16,C.pecho],[1.27,1+C.hom/0.17],[1.335,1+(C.bra-1)*0.5]];
  return y=>{if(y<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(y<L[i][0])return lerp(L[i-1][1],L[i][1],_ctxS(L[i-1][0],L[i][0],y));return L[L.length-1][1];};
}
// a qué parte sigue un hueso: 0 tronco · 1 brazo · 2 pierna · 3 cabeza
const contexturaTipo=h=>/^(sh|el|wr|esc)[LR]$|^d[LR]/.test(h)?1:/^(th|kn|an|to)[LR]$/.test(h)?2:h==="head"||h==="hair"?3:0;
// P: puntos ya ensanchados con M (trajes.js). Deja puntos y normales en g y devuelve las medidas nuevas de los huesos. tipos: de qué parte es cada hueso que cuelga del traje (trajes-figura.js)
function contexturaPone(g,P,M,C,tipos={}){
  const H=g.userData.huesos,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,N=g.attributes.normal,n=P.length/3,o=new Float32Array(n*3),q=new Float32Array(n*3),f=_ctxPerfil(C);
  const lg=(C.cad-1)*0.07+Math.max(0,C.pier-1)*0.05,AX=8.2*V+M.sh,LX=PR.LX+M.lg;
  const tipo=H.map(h=>tipos[h]??contexturaTipo(h));
  for(let i=0;i<n;i++){
    const x=P[i*3],y=P[i*3+1],z=P[i*3+2],w=[0,0,0,0],l=[0,0,0,0];let T=0;
    for(let k=0;k<4;k++){const p=sw.getComponent(i,k),b=si.getComponent(i,k);if(!p)continue;w[tipo[b]]+=p;T+=p;if(H[b].endsWith("L")||/^dL/.test(H[b]))l[tipo[b]]+=p;}
    T=T||1;const alto=_ctxS(0.7,0.87,y),mu=w[2]*alto;w[0]+=mu;w[2]-=mu; // arriba del muslo manda la cadera: sin escalón entre las dos
    let X=0,Y=0,Z=0,ex=0,ez=0,gx=0,gy=0;
    if(w[0]){const a=f(y),b=1+(a-1)*0.75;let d=0;
      if(C.panza){ // la guata: sale adelante, más abajo del ombligo que arriba, y se pierde hacia los costados
        const u=y-0.985,s=u>0?0.115:0.11,B=Math.exp(-u*u/(2*s*s)),c=Math.exp(-x*x/0.0242),ad=_ctxS(0.03,-0.07,z);d=C.panza*B*c*ad;gy=-d*u/(s*s);gx=-d*x/0.0121;}
      if(C.busto){const u=y-1.155,v=Math.abs(x)-0.062,D=C.busto*Math.exp(-u*u/0.0072-v*v/0.0062)*_ctxS(0,-0.07,z);d+=D;gy-=D*u/0.0036;gx-=D*v/0.0031*(x<0?-1:1);} // dos lomos suaves, solo adelante
      X+=x*a*w[0];Y+=y*w[0];Z+=(z*b-d)*w[0];ex+=a*w[0];ez+=b*w[0];gx*=w[0];gy*=w[0];}
    if(w[1]){const s=l[1]*2>w[1]?-1:1,e=(1+(C.bra-1)*(0.45*_ctxS(0.69,0.78,y)+0.55*_ctxS(0.95,1.1,y)))*(1-(C.fino||0)*_ctxS(0.67,0.73,y)*(1-_ctxS(0.77,1,y)));X+=(s*(AX+C.hom)+(x-s*AX)*e)*w[1];Y+=y*w[1];Z+=z*e*w[1];ex+=e*w[1];ez+=e*w[1];}
    if(w[2]){const s=x<0?-1:1,e=1+(C.pier-1)*_ctxS(0.06,0.3,y);X+=(s*(LX+lg)+(x-s*LX)*e)*w[2];Y+=y*w[2];Z+=z*e*w[2];ex+=e*w[2];ez+=e*w[2];}
    if(w[3]){const c=C.cab;X+=x*c*w[3];Y+=(1.335+(y-1.335)*c)*w[3];Z+=z*c*w[3];ex+=c*w[3];ez+=c*w[3];}
    X/=T;Y/=T;Z/=T;
    if(C.cae&&w[3]<T*0.5){ // hombros caídos: la línea baja del cuello hacia afuera, y la manga deja de asomar como hombrera
      const sx=x<0?-1:1,ax=sx*X,j=AX+C.hom,u=_ctxS(j-0.075,j-0.005,ax),k=u*_ctxS(1.02,1.2,y);
      X-=(X-sx*j)*0.17*k+sx*0.03*u*_ctxS(1.08,1.27,y);Z*=1-0.1*k;if(Y>1.225)Y-=(Y-1.225)*0.22*u;
      Y-=C.cae*_ctxS(0.05,0.19,ax)*_ctxS(0.96,1.2,y);
    }
    o[i*3]=X;o[i*3+1]=Y;o[i*3+2]=Z;
    const nz=N.getZ(i),a=(N.getX(i)+gx*nz)/(ex/T),b=N.getY(i)+gy*nz,c=nz/(ez/T),m=Math.hypot(a,b,c)||1;q[i*3]=a/m;q[i*3+1]=b/m;q[i*3+2]=c/m;
  }
  if(C.fino){const c=g.attributes.color,S=CONFIG.contexturaSisa.pulso;for(let i=0;i<n;i++){let a=0;for(let k=0;k<4;k++)if(tipo[si.getComponent(i,k)]===1)a+=sw.getComponent(i,k);const k=1-S*(1-_ctxS(0.7,0.92,P[i*3+1]));if(a>0.5&&c)c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k);}} // brazo desnudo: se va oscureciendo hasta el tono de la mano, sin corte en la muñeca
  if(C.nuca)contexturaCuello(g,o,P,C.nuca);
  if(C.cae)contexturaSisa(g,o,AX+C.hom);
  if(C.cab!==1)for(const k of ["cvPar","cvBoca"]){const a=g.attributes[k];if(a)for(let i=0;i<a.array.length;i++)a.array[i]*=C.cab;} // el párpado y la mandíbula se mueven a la medida de la cabeza: sin esto los niños no cerraban los ojos
  g.setAttribute("position",new THREE.BufferAttribute(o,3));g.setAttribute("normal",new THREE.BufferAttribute(q,3));
  return {...M,sh:M.sh+C.hom,lg:M.lg+lg,alto:C.alto,panza:C.panza,hom:Math.max(0,C.hom)+C.panza*0.3};
}
// con el hombro caído, el borde vuelto de la manga y la piel de la base del cuello quedaban a la vista: los dos se meten bajo la ropa. o: puntos ya con su contextura · j: dónde está el hombro
function contexturaSisa(g,o,j){
  const S=CONFIG.contexturaSisa,R=_trajePartes(g),I=new Set(g.index.array),Z=new Map(),c=g.userData.cabeza?.desde??Infinity;
  for(const i of I){const k=R(i),x=Math.abs(o[i*3]),y=o[i*3+1],q=Z.get(k)||Z.set(k,[9,9,-9,0]).get(k);q[0]=Math.min(q[0],x);q[1]=Math.min(q[1],y);q[2]=Math.max(q[2],y);q[3]++;}
  for(const i of I){
    const e=i*3,s=o[e]<0?-1:1,ax=Math.abs(o[e]),y=o[e+1],q=Z.get(R(i));
    if(i>=c){if(y<1.29&&ax>S.piel)o[e]=s*(S.piel+(ax-S.piel)*0.3);continue;}
    if(q[3]<300||q[0]<0.08||q[1]>0.85||q[2]<1.1||q[2]>1.28)continue; // solo mangas: piezas largas que nacen en el hombro
    const k=_ctxS(j-S.de,j-S.a,ax)*_ctxS(1.04,1.16,y);o[e]-=s*S.entra*k;o[e+1]-=S.baja*k;o[e+2]*=1-S.junta*k;
  }
}
// el cuello de un niño: la cabeza va agrandada y arrastraba la nuca, que salía más ancha que la quijada. o: puntos ya con su contextura · P: los de antes · r: medio ancho
function contexturaCuello(g,o,P,r){
  const c=g.userData.cabeza?.desde;if(c==null)return;const {eje,hondo,deja,sube,base}=CONFIG.contexturaSisa.cuello,H=g.userData.huesos,nk=H.indexOf("neck"),si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
  for(let i=0;i<c;i++)for(let k=0;k<4;k++)if(si.getComponent(i,k)===nk)o[i*3+1]+=sube*V*sw.getComponent(i,k); // el cuello se acorta bajando su hueso (vecinosVista.cuello): el de la ropa se queda donde estaba
  for(let i=c,n=o.length/3;i<n;i++){
    const e=i*3,y=P[e+1],b=1-_ctxS(1.215,1.255,y);if(b>0){const q=Math.hypot(o[e],o[e+2]-eje);if(q>base){const k=lerp(1,base/q,b);o[e]*=k;o[e+2]=eje+(o[e+2]-eje)*k;}o[e+1]-=0.03*b;} // la base, adentro de la ropa
    const w=_ctxS(1.225,1.265,y)*(1-_ctxS(1.362,1.392,y));if(w<=0)continue;
    const x=o[e],z=o[e+2]-eje,q=Math.hypot(x/r,z/(r*hondo));if(q<=1)continue;const k=lerp(1,(1+(q-1)*deja)/q,w);o[e]=x*k;o[e+2]=eje+z*k;
  }
}

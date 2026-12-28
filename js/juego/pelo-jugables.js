/* Metrorunners · js/juego/pelo-jugables.js — el pelo de las vocaciones es un casco macizo con surcos: de cerca se veía tallado y con el borde recortado en bloques.
   Aquí se le suman hebras finas (cejas.js: peloSuma, el mismo material que el pelo de los vecinos) que salen de la coronilla, siguen el casco y pasan su borde cada una a su largo.
   Un mapa redondo alrededor de la cabeza dice a qué distancia está el casco, para que no se hundan ni floten. Medidas: CONFIG.caras.jugables. Script clásico: el orden de carga de index.html importa. */
"use strict";
const _pjPuntos={}; // vocación → puntos de cada parte: casco, cola, moño, en la malla base
function* _pjBusca(voc){
  if(_pjPuntos[voc])return _pjPuntos[voc];
  const g=geoPiel(voc);matPiel(g);const P=g.attributes.position.array,I=g.index.array,n=P.length/3,r=new Int32Array(n),S=new Map();
  for(let i=0;i<n;i++){const k=P[i*3+1]<1.2?i:Math.round(P[i*3]*2e4)*4e9+Math.round(P[i*3+1]*2e4)*6e4+Math.round(P[i*3+2]*2e4+3e4);const j=k===i?i:S.get(k);if(j===undefined){S.set(k,i);r[i]=i;}else r[i]=j;}
  yield;const R=i=>{while(r[i]!==i)i=r[i]=r[r[i]];return i;};for(let t=0;t<I.length;t+=3){const a=R(I[t]);r[R(I[t+1])]=a;r[R(I[t+2])]=a;}
  yield;return _pjPuntos[voc]=CONFIG.caras.jugables.de[voc].map(([x,y,z])=>{let m=1e-5,q=-1;for(let i=0;i<n;i++){const d=(P[i*3]-x)**2+(P[i*3+1]-y)**2+(P[i*3+2]-z)**2;if(d<m){m=d;q=i;}}if(q<0)return null;const k=R(q),o=new Uint8Array(n);for(let i=0;i<n;i++)o[i]=R(i)===k?1:0;return o;});
}
// tipo con «desde»: pelo pintado sobre la piel (la médica); se siembra desde esa altura (cada vez más tupido en los «nace» metros que siguen) y hasta «atras», y no se toca la malla
// cola: false si esa figura no la lleva (trajes-figura.js)
// por tramos, como el pelo de los vecinos: de corrido detenía el juego una décima de segundo al vestirse
async function jugablePelos(g,voc,cola){const r=_pjPelos(g,voc,cola);try{while(!r.next().done)await turno_();}catch(e){console.warn("pelo de "+voc+": "+e.message);}return g.userData.pelo;}
function* _pjPelos(g,voc,cola=true){
  const B=CONFIG.caras.jugables;delete g.userData.pelo;if(!B.de[voc]||!g.userData.huesos)return;
  const P=g.attributes.position.array,I=g.index.array,H=g.userData.huesos,v=()=>new THREE.Vector3(),lleno=peloLleno(),pos=[],nor=[],uv=[],col=[],ski=[],ix=[];
  let s=[...voc].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)&0x7fffffff||1;const az=()=>(s=s*16807%2147483647)/2147483647;
  const L0=yield* _pjBusca(voc);for(let k=0;k<L0.length;k++){
    const es=L0[k],tipo=B.de[voc][k][3]||"casco",cas=tipo==="casco",cil=tipo==="cola",Q=B[tipo],crn=cas||Q.desde!=null;if(!es||!crn&&!cola)continue;const T=[],ar=[];let S=0;const lo=v().setScalar(9),hi=v().setScalar(-9);
    for(let t=0;t<I.length;t+=3){if(!es[I[t]])continue;const [a,b,c]=[0,1,2].map(j=>v().fromArray(P,I[t+j]*3)),e=b.clone().sub(a),f=c.clone().sub(a),n=e.clone().cross(f),d=n.length();if(d<1e-10||!cas&&crn&&(Math.max(a.y,b.y,c.y)<Q.desde||Math.min(a.z,b.z,c.z)>Q.atras))continue;lo.min(a);hi.max(a);T.push({a,b,c,e,f,n:n.divideScalar(d)});ar.push(S+=d);}
    if(!T.length)continue;yield;
    // casco: ángulo alrededor y altura desde el centro de la cabeza. Cola: ángulo alrededor de su eje, a cada altura
    const A=0.03,NA=210,NE=cil?Math.ceil((hi.y-lo.y)/0.006)+1:105,M=new Float32Array(NA*NE),O=crn?v().set(...B.centro):lo.clone().add(hi).multiplyScalar(0.5),eje=[];
    if(cil)for(let j=0;j<NE;j++){const y=lo.y+j*0.006;let x=0,z=0,w=0;for(const t of T){const q=Math.exp(-(((t.a.y-y)/0.012)**2));x+=t.a.x*q;z+=t.a.z*q;w+=q;}eje.push([x/w,z/w]);}
    const cen=y=>eje[clamp(Math.round((y-lo.y)/0.006),0,NE-1)],cel=p=>{let x=p.x-O.x,y=p.y-O.y,z=p.z-O.z,e;if(cil){const c=cen(p.y);x=p.x-c[0];z=p.z-c[1];e=Math.round((p.y-lo.y)/0.006);}else e=Math.floor(Math.atan2(y,Math.hypot(x,z))/A)+52;const a=Math.floor((Math.atan2(x,z)+Math.PI)/A);return a<0||a>=NA||e<0||e>=NE?-1:e*NA+a;};
    const rad=p=>{if(!cil)return p.distanceTo(O);const c=cen(p.y);return Math.hypot(p.x-c[0],p.z-c[1]);};
    let van=0;for(const t of T){if(++van%400===0)yield;const m=Math.ceil(Math.max(t.e.length(),t.f.length(),t.c.distanceTo(t.b))/0.0025)||1;for(let i=0;i<=m;i++)for(let j=0;i+j<=m;j++){const p=t.a.clone().addScaledVector(t.e,i/m).addScaledVector(t.f,j/m),q=cel(p),r=rad(p);if(q>=0&&r>M[q])M[q]=r;}}
    if(cas&&!g.userData.casco){g.userData.casco=true; // la otra figura copia este casco ya hecho
      // el casco: sin los escalones entre mechones, y el borde baja hasta la piel en vez de terminar en un canto grueso
      const L=new Float32Array(NA*NE),X=3;for(let q=0;q<L.length;q++){if(!M[q])continue;let m=0,w=0,va=0;for(let j=-X;j<=X;j++)for(let i=-X;i<=X;i++){const r=M[q+j*NA+i];if(r){m+=r;w++;}else va++;}L[q]=m/w-B.canto*Math.min(1,va/((2*X+1)**2*0.42));}
      for(let i=0;i<es.length;i++){if(!es[i])continue;const p=v().fromArray(P,i*3),q=cel(p);if(q<0||!L[q])continue;const r=p.distanceTo(O);if(r<M[q]-0.012)continue;p.sub(O).multiplyScalar((L[q]-(M[q]-r)*0.4)/r).add(O).toArray(P,i*3);}
      M.set(L);const h=B.hunde[voc];if(h)for(let i=0;i<es.length;i++){if(!es[i])continue;const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(x*h[0]<0||y>h[1]||y<h[2]||z<h[3]||z>h[4])continue;const p=v().set(x,y,z).sub(O),l=p.length();p.multiplyScalar(1-0.02*Math.min(1,(h[1]-y)/0.012)/l).add(O).toArray(P,i*3);} // un mechón macizo suelto: se mete bajo la piel y quedan sus hebras
    }
    // huecos de piel encerrados entre pelo (la nuca junto al audífono, la sien detrás de un mechón): el casco los pasa por encima y ahí se siembra más tupido
    const HU=[];if(cas){const F=M.slice(),[hv,hh,hondo]=B.hueco,U=M.slice();
      for(let q=0;q<M.length;q++)if(M[q]){let m=0;for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++)m=Math.max(m,M[q+j*NA+i]||0);if(M[q]<m-hondo)U[q]=0;} // la tapa de adentro del casco, bajo la piel, no es pelo
      const busca=(q,s,n,e)=>{for(let i=1;i<=n;i++){const k=e?q+s*i*NA:Math.floor(q/NA)*NA+(q%NA+s*i+NA)%NA;if(k<0||k>=M.length)return 0;if(U[k])return[U[k],i];}return 0;};
      for(let q=0;q<M.length;q++){if(U[q])continue;for(const [e,n] of [[1,hv],[0,hh]]){const a=busca(q,-1,n,e),b=a&&busca(q,1,n,e);if(b){F[q]=(a[0]*b[1]+b[0]*a[1])/(a[1]+b[1]);HU.push(q);break;}}}
      M.set(F);yield;}
    const alto=p=>{const q=cel(p);if(q<0)return 0;let m=0,w=0;for(const o of [0,-1,1,-NA,NA]){const r=M[q+o];if(r){m+=r*(o?1:2);w+=o?1:2;}}return M[q]?m/w:0;};
    const pone=(p,r)=>{if(!cil){const d=p.clone().sub(O);p.copy(O).addScaledVector(d,r/d.length());return;}const c=cen(p.y),x=p.x-c[0],z=p.z-c[1],l=Math.hypot(x,z)||1;p.x=c[0]+x/l*r;p.z=c[1]+z/l*r;};
    const fue=p=>{if(!cil)return p.clone().sub(O).normalize();const c=cen(p.y);return v().set(p.x-c[0],0,p.z-c[1]).normalize();},cor=v().set(...Q.corona||B.corona).normalize(),d0=v(),hu=H.indexOf(crn?"head":"hair"),{x:cR,y:cG,z:cB}=ojosRgb(B.de[voc][k][4]||B.color[voc]);
    for(let m=0,C=null,N=Q.hebras+HU.length*(Q.tapa||0);m<N;m++){
      if(m%300===299)yield;
      if(m%B.junta===0&&m>=Q.hebras){const q=HU[az()*HU.length|0],e=(Math.floor(q/NA)-52+az())*A,a=(q%NA+az())*A-Math.PI,p=v().set(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)),n=p.clone();
        p.addScaledVector(d0.copy(cor).addScaledVector(n,-cor.dot(n)).normalize(),0.05+az()*0.2).normalize().multiplyScalar(M[q]).add(O);C={p,lar:Q.largo[0]+az()*(Q.largo[1]-Q.largo[0]),gi:(az()-0.5)*Q.abre*0.5,va:B.tono[0]+az()**2*(B.tono[1]-B.tono[0]),al:Q.alza*(az()-0.6)};
      }else if(m%B.junta===0){const q=az()*S;let i=0,h=ar.length-1;while(i<h){const e=i+h>>1;ar[e]<q?i=e+1:h=e;}const t=T[i];let e=az(),f=az();if(e+f>1){e=1-e;f=1-f;}const p=t.a.clone().addScaledVector(t.e,e).addScaledVector(t.f,f);
        if(!cas&&crn&&(p.y<Q.desde+az()**1.5*Q.nace||p.z>Q.atras)){C=null;m+=B.junta-1;continue;}
        C={p,lar:Q.largo[0]+az()*(Q.largo[1]-Q.largo[0]),gi:(az()-0.5)*Q.abre,va:B.tono[0]+az()**2*(B.tono[1]-B.tono[0]),al:Q.alza*(0.3+az())};}
      const p=C.p.clone(),N0=fue(p),lado=v(),d=v(),PA=Q.partes,lar=C.lar*(0.75+0.4*az()),co=(az()-0.5)*B.mechon,an=(Q.ancho||B.ancho)*(m<Q.hebras?1:Q.gruesa)*(0.7+0.6*az())/2,va=C.va*(0.8+0.4*az()),W=[];let r0=0,fuera=0;
      if(Q.lana){ // pompón: hebras de lana derechas hacia afuera, cada una para su lado
        d.set(az()-0.5,az()-0.5,az()-0.5).multiplyScalar(Q.abre).add(N0).normalize();lado.set(az()-0.5,az()-0.5,az()-0.5).cross(d).normalize();p.addScaledVector(lado,co*(Q.suelta||1)).addScaledVector(d,-0.004);
        for(let j=0;j<=PA;j++){W.push([p.clone(),N0,lado.clone()]);p.addScaledVector(d,lar/PA);d.y-=0.12;d.normalize();}
      }else for(let j=0;j<=PA;j++){
        const n=fue(p);if(cil)d.set(0,-1,0);else d.copy(cor).negate();d.addScaledVector(n,-d.dot(n)).normalize().applyAxisAngle(n,C.gi*(1-j/PA*0.5));lado.crossVectors(n,d);
        if(!j)p.addScaledVector(lado,co);const w=j/PA,h=alto(p);if(h)r0=h;else if(!r0)break;else{fuera+=lar/PA;if(fuera>Q.pasa+lar/PA*0.5)break;}
        pone(p,r0+(h?C.al*Math.sin(Math.min(1,w*1.4+0.12)*Math.PI*0.75):0.0004)-(j?0:0.0012));W.push([p.clone(),n,lado.clone()]);p.addScaledVector(d,lar/PA).addScaledVector(lado,-co*0.5/PA);
      }
      if(W.length<3)continue;const i0=pos.length/3;
      W.forEach(([q,n,l],j)=>{const w=j/(W.length-1),a2=an*(1-(Q.lana?0.3:0.8)*w*w);for(const z of [-1,1]){pos.push(q.x+l.x*a2*z,q.y+l.y*a2*z,q.z+l.z*a2*z);const x=n.clone().addScaledVector(l,z*0.3).normalize();nor.push(x.x,x.y,x.z);uv.push(lleno[0],lleno[1]);col.push(cR*va,cG*va,cB*va);ski.push(hu,0,0,0);}if(j){const q=i0+j*2;ix.push(q-2,q-1,q,q-1,q+1,q);}});
    }
  }
  if(ix.length)peloSuma(g,{pos,nor,uv,col,ski,ix});
}

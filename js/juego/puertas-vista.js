/* Metrorunners · js/juego/puertas-vista.js — cómo se ven, se mueven y suenan las puertas de js/mundo/puertas.js, y el aviso de la tecla E.
   Cada modelo se arma una vez por código y se dibuja repetido (InstancedMesh): cien puertas cuestan lo mismo que una en llamadas de dibujo.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ---- taller de piezas ---- */
// acumula caras con normal, veta y color; "veta" 1 = fibra vertical (montantes), 0 = horizontal (travesaños)
function puTaller(escala){
  const p=[],n=[],u=[],c=[];
  const T={
    tri(a,b,d,col,veta,N){
      let nx=(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),ny=(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]),nz=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);
      const l=Math.hypot(nx,ny,nz);if(l<1e-12)return;nx/=l;ny/=l;nz/=l;
      [a,b,d].forEach((q,i)=>{
        p.push(q[0],q[1],q[2]);if(N)n.push(...N[i]);else n.push(nx,ny,nz);
        const h=Math.abs(nx)>0.7?q[2]:q[0],v=Math.abs(ny)>0.7?q[2]:q[1];
        if(veta)u.push(v/escala,h/escala);else u.push(h/escala,v/escala);
        c.push(col[0],col[1],col[2]);
      });
    },
    quad(a,b,d,e,col,veta,N){T.tri(a,b,d,col,veta,N&&[N[0],N[1],N[2]]);T.tri(a,d,e,col,veta,N&&[N[0],N[2],N[3]]);},
    // caja con los cantos rebajados en k metros
    caja(x0,y0,z0,x1,y1,z1,k,col,veta=0){
      k=Math.min(k,(x1-x0)/2.01,(y1-y0)/2.01,(z1-z0)/2.01);
      const V=(sx,sy,sz,e)=>[(sx?x1:x0)+(e===0?0:sx?-k:k),(sy?y1:y0)+(e===1?0:sy?-k:k),(sz?z1:z0)+(e===2?0:sz?-k:k)];
      const cara=(L,cl)=>{ // orden hacia afuera, sin pensar el sentido de cada una
        const m=[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],g=[0,1,2].map(i=>L.reduce((s,q)=>s+q[i],0)/L.length-m[i]);
        const a=L[0],b=L[1],d=L[2],nn=[(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]),(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])];
        if(nn[0]*g[0]+nn[1]*g[1]+nn[2]*g[2]<0)L.reverse();
        if(L.length===3)T.tri(L[0],L[1],L[2],cl,veta);else T.quad(L[0],L[1],L[2],L[3],cl,veta);
      };
      const orla=cmul(col,1.06);
      for(const s of [0,1]){
        cara([V(s,0,0,0),V(s,1,0,0),V(s,1,1,0),V(s,0,1,0)],col);
        cara([V(0,s,0,1),V(1,s,0,1),V(1,s,1,1),V(0,s,1,1)],col);
        cara([V(0,0,s,2),V(1,0,s,2),V(1,1,s,2),V(0,1,s,2)],col);
        for(const t of [0,1]){
          cara([V(s,t,0,0),V(s,t,1,0),V(s,t,1,1),V(s,t,0,1)],orla);
          cara([V(s,0,t,0),V(s,1,t,0),V(s,1,t,2),V(s,0,t,2)],orla);
          cara([V(0,s,t,1),V(1,s,t,1),V(1,s,t,2),V(0,s,t,2)],orla);
          for(const w of [0,1])cara([V(s,t,w,0),V(s,t,w,1),V(s,t,w,2)],orla);
        }
      }
    },
    // barra redonda entre dos puntos, con tapas
    barra(A,B,r,r2,col,lados=12){
      const d=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],L=Math.hypot(...d),D=d.map(v=>v/L),q=Math.abs(D[1])<0.9?[0,1,0]:[1,0,0];
      const X=[D[1]*q[2]-D[2]*q[1],D[2]*q[0]-D[0]*q[2],D[0]*q[1]-D[1]*q[0]],lx=Math.hypot(...X);X.forEach((v,i)=>X[i]=v/lx);
      const Y=[D[1]*X[2]-D[2]*X[1],D[2]*X[0]-D[0]*X[2],D[0]*X[1]-D[1]*X[0]];
      const N=a=>X.map((v,i)=>v*Math.cos(a)+Y[i]*Math.sin(a)),P=(O,m,k)=>O.map((v,i)=>v+m[i]*k);
      for(let i=0;i<lados;i++){
        const m=N(i/lados*6.2832),o=N((i+1)/lados*6.2832);
        T.quad(P(A,m,r),P(A,o,r),P(B,o,r2),P(B,m,r2),col,0,[m,o,o,m]);
        T.tri(B,P(B,m,r2),P(B,o,r2),col);T.tri(A,P(A,o,r),P(A,m,r),col);
      }
    },
    geo(){
      const g=new THREE.BufferGeometry();
      [["position",p,3],["normal",n,3],["uv",u,2],["color",c,3]].forEach(([k,a,t])=>g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),t)));
      return g;
    }
  };
  return T;
}
const PUB=[1,1,1],PUM=[0.86,0.85,0.82],PUN=[0.1,0.1,0.11];
// manilla de palanca con su placa, por las dos caras. x: dónde va · la palanca apunta a la bisagra
function puManilla(T,x,y,z,llave){
  for(const s of [-1,1]){
    T.caja(x-0.024,y-0.13,Math.min(s*z,s*(z+0.007)),x+0.024,y+0.09,Math.max(s*z,s*(z+0.007)),0.003,PUM);
    T.barra([x,y,s*z],[x,y,s*(z+0.05)],0.011,0.010,PUM);
    T.barra([x+0.008,y,s*(z+0.05)],[x-0.115,y-0.004,s*(z+0.052)],0.0105,0.0085,PUM);
    T.barra([x,y-0.085,s*z],[x,y-0.085,s*(z+0.012)],0.0115,0.0105,cmul(PUM,0.8),10);
    T.caja(x-0.0015,y-0.092,Math.min(s*z,s*(z+0.0135)),x+0.0015,y-0.078,Math.max(s*z,s*(z+0.0135)),0.0004,PUN);
    if(llave){ // segunda cerradura, de seguridad
      T.barra([x,y+0.3,s*z],[x,y+0.3,s*(z+0.014)],0.028,0.024,PUM,16);
      T.caja(x-0.002,y+0.29,Math.min(s*z,s*(z+0.0155)),x+0.002,y+0.31,Math.max(s*z,s*(z+0.0155)),0.0005,PUN);
    }
  }
  T.caja(x+0.05,y-0.11,-0.012,x+0.0585,y+0.09,0.012,0.001,PUM); // frente de la chapa en el canto
}
function puBisagras(T,H){for(const y of [0.22,H/2+0.1,H-0.24]){T.barra([-0.004,y-0.05,0.026],[-0.004,y+0.05,0.026],0.0075,0.0075,PUM,8);T.caja(0,y-0.05,0.019,0.034,y+0.05,0.0235,0.001,PUM);}}
/* ---- modelos: bisagra en x=0, la hoja va hacia +x, el piso es y=0 ---- */
const PUW={casa:[1.2,2.34],interior:[1.08,2.2],doble:[1,2.34]};
// hoja de tableros: montantes, travesaños y tableros en relieve
function puHoja(W,H,g,tr,division){
  const T=puTaller(1),m=0.125,k=0.004;
  T.caja(0,0,-g,m,H,g,k,PUB,1);T.caja(W-m,0,-g,W,H,g,k,PUB,1);
  for(const [a,b] of tr)T.caja(m-0.001,a,-g,W-m+0.001,b,g,k,cmul(PUB,0.97));
  for(let i=0;i<tr.length-1;i++){
    const y0=tr[i][1],y1=tr[i+1][0],col=[[m,division?W/2-0.05:W-m]];
    if(division){col.push([W/2+0.05,W-m]);T.caja(W/2-0.05,y0-0.001,-g,W/2+0.05,y1+0.001,g,k,cmul(PUB,0.98),1);}
    for(const [x0,x1] of col){
      const z=g*0.42,e=0.055,f=0.03,fo=cmul(PUB,0.72);
      for(const s of [-1,1]){
        const V=(x,y,q)=>[x,y,s*q],Q=(a,b,c,d,cl)=>s>0?T.quad(a,b,c,d,cl,1):T.quad(d,c,b,a,cl,1);
        const A=(d,q)=>[V(x0+d,y0+d,q),V(x1-d,y0+d,q),V(x1-d,y1-d,q),V(x0+d,y1-d,q)];
        // moldura que baja al fondo, fondo en sombra, bisel que sube y tablero
        const R=[A(0,g*0.86),A(0.014,z),A(f,z),A(e,g*0.8)],C=[cmul(PUB,0.9),fo,cmul(PUB,0.94)];
        for(let r=0;r<3;r++)for(let i2=0;i2<4;i2++){const j=(i2+1)%4;Q(R[r][i2],R[r][j],R[r+1][j],R[r+1][i2],C[r]);}
        Q(R[3][0],R[3][1],R[3][2],R[3][3],PUB);
      }
    }
  }
  return T.geo();
}
function puModelos(){
  const M={},met=o=>Object.assign(amat("met").clone(),{roughness:0.75,metalness:0.8,envMapIntensity:0.9},o),cr=(...L)=>L;
  const madera=amat("wood").clone(),laca=amat("lac").clone();madera.envMapIntensity=0.35;
  const acero=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.3,metalness:0.6,envMapIntensity:1.3}),perfil=met({metalness:0.55});
  {const [W,H]=PUW.casa;const T=puTaller(0.5);
    puManilla(T,W-0.062,1.0,0.0235,true);puBisagras(T,H);
    T.barra([W/2,1.52,0.02],[W/2,1.52,0.029],0.013,0.011,PUM);T.barra([W/2,1.52,-0.02],[W/2,1.52,-0.029],0.013,0.011,PUM);  // mirilla
    for(const s of [-1,1])T.caja(0.06,0.03,Math.min(s*0.0232,s*0.0255),W-0.06,0.2,Math.max(s*0.0232,s*0.0255),0.001,cmul(PUM,0.75)); // zócalo de metal
    M.casa=cr([puHoja(W,H,0.0235,[[0,0.24],[0.92,1.06],[1.62,1.74],[H-0.13,H]],true),madera,true],[T.geo(),acero]);}
  {const [W,H]=PUW.interior,T=puTaller(0.5);puManilla(T,W-0.06,1.0,0.02,false);puBisagras(T,H);
    M.interior=cr([puHoja(W,H,0.02,[[0,0.2],[0.88,1.0],[H-0.12,H]],false),laca,true],[T.geo(),acero]);}
  {const [W,H]=PUW.doble,T=puTaller(0.5),V=puTaller(1),A=puTaller(0.5),g=0.024,o=[0.2,0.21,0.23],k=0.004;
    T.caja(0,0,-g,0.075,H,g,k,o);T.caja(W-0.075,0,-g,W,H,g,k,o);T.caja(0.07,0,-g,W-0.07,0.2,g,k,o);T.caja(0.07,H-0.09,-g,W-0.07,H,g,k,o);T.caja(0.07,0.98,-g,W-0.07,1.05,g,k,o);
    for(const s of [-1,1]){ // tirador largo de acero
      A.barra([W-0.11,0.72,s*0.075],[W-0.11,1.55,s*0.075],0.0145,0.0145,PUM,12);
      for(const y of [0.82,1.45])A.barra([W-0.11,y,s*0.02],[W-0.11,y,s*0.075],0.009,0.009,PUM,8);
      for(const [y0,y1] of [[0.2,0.98],[1.05,H-0.09]]){T.caja(0.075,y0,Math.min(s*0.008,s*0.014),W-0.075,y0+0.012,Math.max(s*0.008,s*0.014),0.001,PUN);T.caja(0.075,y1-0.012,Math.min(s*0.008,s*0.014),W-0.075,y1,Math.max(s*0.008,s*0.014),0.001,PUN);}
    }
    puBisagras(A,H);
    V.quad([0.07,0.19,0],[W-0.07,0.19,0],[W-0.07,0.99,0],[0.07,0.99,0],PUB);V.quad([0.07,1.04,0],[W-0.07,1.04,0],[W-0.07,H-0.08,0],[0.07,H-0.08,0],PUB);
    const vid=amat("glass").clone();vid.opacity=0.26;
    M.doble=cr([T.geo(),perfil],[A.geo(),acero],[V.geo(),vid]);}
  // persiana: tamaño 1×1, colgada de arriba (y de -1 a 0), se enrolla achicándose
  {const T=puTaller(0.5),n=26;
    for(let i=0;i<n;i++){
      const y0=-1+i/n,dy=1/n,L=[[0,0.004],[0.2,0.016],[0.5,0.02],[0.8,0.016],[0.97,0.004],[1,-0.004]];
      for(let q=0;q<L.length-1;q++){const a=L[q],b=L[q+1],cl=cmul(PUB,0.62+0.38*Math.sin(Math.min(1,a[0]+0.12)*Math.PI));
        T.quad([-0.5,y0+a[0]*dy,a[1]],[0.5,y0+a[0]*dy,a[1]],[0.5,y0+b[0]*dy,b[1]],[-0.5,y0+b[0]*dy,b[1]],cl);}
    }
    T.caja(-0.5,-1.0,-0.012,0.5,-0.965,0.034,0.004,[0.45,0.45,0.46]);
    M.persiana=cr([T.geo(),met({roughness:1,metalness:0.4})]);}
  // tambor y rieles de la persiana: fijos, ancho 1 × alto 1
  {const T=puTaller(0.5),o=[0.5,0.51,0.53];
    T.caja(-0.53,-0.02,-0.02,0.53,0.1,0.2,0.012,o);T.caja(-0.53,-1,-0.01,-0.495,0,0.05,0.004,o);T.caja(0.495,-1,-0.01,0.53,0,0.05,0.004,o);
    M.tambor=cr([T.geo(),perfil]);}
  // tablones clavados por fuera, sobre un vano de 1×1
  {const T=puTaller(1),C=puTaller(0.5),R=aRand(77);
    for(const [y,g] of [[0.2,0.06],[0.42,-0.1],[0.62,0.14],[0.83,-0.04]]){
      const L=0.57,q=puTaller(1),v=0.72+R()*0.3,an=0.033;
      const borde=R()*0.04;
      q.caja(-L-borde,-an,0,L+R()*0.05,an,0.028,0.004,[v,v*0.96,v*0.9]);
      const geo=q.geo(),cs=Math.cos(g*0.5),sn=Math.sin(g*0.5),P=geo.attributes.position,U=geo.attributes.uv,z=0.004+R()*0.02;
      const pos=i=>{const x=P.getX(i),yy=P.getY(i)*1.0;return [x*cs-yy*sn*0.45,y+x*sn*0.45+yy*cs,P.getZ(i)+z];};
      for(let i=0;i<P.count;i+=3)T.tri(pos(i),pos(i+1),pos(i+2),[v,v*0.96,v*0.9]);
      for(const x of [-0.54,-0.5,0.5,0.54]){const yy=y+x*sn*0.45+(R()-0.5)*0.03;C.barra([x,yy,0.02],[x,yy,z+0.031],0.008,0.008,[0.4,0.36,0.33],6);}
    }
    M.tablones=cr([T.geo(),madera,true],[C.geo(),acero]);}
  // hoja rota: astillas que quedaron en las bisagras y pedazos en el suelo (hacia adentro = +z)
  {const T=puTaller(1),R=aRand(5),punta=(x,y0,y1,l,z)=>{const a=[x,y0,-0.02+z],b=[x,y1,-0.02+z],c=[x+l,y0+(y1-y0)*(0.25+R()*0.5),-0.012+z],d=p=>[p[0],p[1],p[2]+0.034],cl=cmul(PUB,0.95),cr2=[1.25,1.1,0.85];
      T.tri(a,c,b,cl);T.tri(d(a),d(b),d(c),cl);T.quad(b,c,d(c),d(b),cr2);T.quad(c,a,d(a),d(c),cr2);};
    T.caja(0,0,-0.0235,0.1,0.62,0.0235,0.004,PUB,1);T.caja(0,1.5,-0.0235,0.085,2.3,0.0235,0.004,PUB,1);
    for(let i=0;i<9;i++)punta(0.09,i*0.065,i*0.065+0.08,0.04+R()*0.2,0);
    for(let i=0;i<11;i++)punta(0.075,1.5+i*0.07,1.5+i*0.07+0.085,0.04+R()*0.17,0);
    punta(0.005,0.6,0.64,0.12,0);
    M.rota=cr([T.geo(),madera,true]);
    const S=puTaller(1);
    for(let i=0;i<9;i++){
      const x=0.1+R()*1.0,z=0.15+R()*1.1,L=0.14+R()*0.34,an=0.03+R()*0.05,g=R()*6.28,y=0.012+R()*0.02,cs=Math.cos(g),sn=Math.sin(g),q=(a,b,h)=>[x+a*cs-b*sn,y+h,z+a*sn+b*cs];
      const e=[q(-L,-an,0),q(L*0.8,-an*0.9,0),q(L,an*0.2,0),q(L*0.7,an,0),q(-L*0.9,an*0.8,0)],t=e.map(v=>[v[0],v[1]+0.022,v[2]]),cl=cmul(PUB,0.8+R()*0.25);
      for(let j=1;j<4;j++)S.tri(t[0],t[j+1],t[j],cl);
      for(let j=0;j<5;j++)S.quad(e[j],t[j],t[(j+1)%5],e[(j+1)%5],[1.15,1.0,0.8]);
    }
    M.restos=cr([S.geo(),madera,true]);}
  // buzón de muro (frente hacia +z)
  {const T=puTaller(0.5),o=[0.34,0.43,0.4],C=puTaller(0.5);
    T.caja(-0.13,-0.17,0,0.13,0.13,0.09,0.008,o);T.caja(-0.145,0.12,-0.002,0.145,0.15,0.115,0.008,cmul(o,0.85));
    T.caja(-0.09,0.06,0.088,0.09,0.078,0.0925,0.001,PUN);T.caja(-0.1,0.078,0.088,0.1,0.092,0.102,0.003,cmul(o,1.25));
    T.caja(-0.1,-0.14,0.0885,0.1,0.03,0.0945,0.004,cmul(o,1.12));T.barra([0.07,-0.05,0.09],[0.07,-0.05,0.102],0.011,0.01,[0.8,0.7,0.4],10);
    M.buzon=cr([T.geo(),met({metalness:0.35,roughness:1})]);}
  return M;
}
/* ---- dibujo ---- */
const PUMAX=320;let PUMOD=null,puT=0,puSucio=true;const PUCERCA=[],puMv=[];
function puIniciar(){
  PUMOD={};const L=puModelos();
  for(const k in L)PUMOD[k]={n:0,M:L[k].map(([g,m,tinte])=>{
    const q=new THREE.InstancedMesh(g,m,PUMAX);q.count=0;q.frustumCulled=false;q.receiveShadow=true;q.castShadow=false;q.matrixAutoUpdate=false;
    q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if(tinte||k==="persiana")q.instanceColor=new THREE.BufferAttribute(new Float32Array(PUMAX*3).fill(1),3);
    if(m.transparent)q.renderOrder=2;
    scene.add(q);return q;
  })};
}
const _pm=new THREE.Matrix4(),_pc=[1,1,1];
// agrega una copia del modelo k: giro en el eje vertical y tamaño
function puCopia(k,x,y,z,g,sx,sy,sz,col){
  const D=PUMOD[k],i=D.n;if(i>=PUMAX)return;
  const c=Math.cos(g),s=Math.sin(g),e=_pm.elements;
  e[0]=c*sx;e[1]=0;e[2]=-s*sx;e[3]=0;e[4]=0;e[5]=sy;e[6]=0;e[7]=0;e[8]=s*sz;e[9]=0;e[10]=c*sz;e[11]=0;e[12]=x;e[13]=y;e[14]=z;e[15]=1;
  for(const m of D.M){m.setMatrixAt(i,_pm);if(m.instanceColor){const a=m.instanceColor.array;a[i*3]=col[0];a[i*3+1]=col[1];a[i*3+2]=col[2];}}
  D.n++;
}
const PUCOL={persiana:[[0.5,0.2,0.17],[0.36,0.42,0.45],[0.28,0.36,0.3],[0.5,0.47,0.4]]};
function puDibujarUna(r){
  const c=puertaCod(r.id),traba=PUE.traba[r.id],giro=puGiro([0,0,0],[r.ax,0,r.az]),fuera=puGiro([0,0,0],[-r.nx,0,-r.nz])+Math.PI/2; // fuera: +z mira a la calle
  const mod=r.tipo==="doble"?"doble":r.tipo==="interior"?"interior":"casa",[W,H]=PUW[mod];
  const vib=r.sac>0?Math.sin(r.sac*70)*0.016*r.sac:0;
  for(const h of r.hojas){
    if(c&PB.rota&&mod!=="doble"){
      puCopia("rota",h.x,h.y,h.z,h.g0+h.dg*0.45,h.w/W,h.h/H,1,r.col);
      puCopia("restos",h.x,h.y,h.z,Math.atan2(r.nx,r.nz),1,1,1,r.col);
      continue;
    }
    if(c&PB.rota)continue;
    puCopia(mod,h.x,h.y,h.z,h.g0+h.dg*clamp(r.k,0,1.04)+vib*Math.sign(h.dg),h.w/W,h.h/H,1,r.col);
  }
  if(traba===PC_.tablones&&!(c&(PB.libre|PB.rota)))puCopia("tablones",r.x-r.nx*0.14,r.y,r.z-r.nz*0.14,fuera+vib,r.w,r.h,1,[0.62,0.5,0.38]);
  if(traba===PC_.persiana){
    const pc=PUCOL.persiana[r.id%4],d=0.1,sube=r.sube===undefined?(c&PB.libre?1:0):r.sube;
    puCopia("persiana",r.x-r.nx*d,r.y+r.h,r.z-r.nz*d,fuera,r.w,r.h*(1-0.9*sube),1+sube*2.2+vib*8,pc);
    puCopia("tambor",r.x-r.nx*d,r.y+r.h,r.z-r.nz*d,fuera,r.w,r.h,1,pc);
  }
  if(r.buzon)puCopia("buzon",r.buzon.x,r.buzon.y,r.buzon.z,r.buzon.g,1,1,1,PUB);
}
// cada cuadro: mueve las hojas que no llegaron a su lugar y, si algo cambió, rehace la lista de lo que se dibuja
function updPuertas(dt){
  if(!PUMOD){if(!started&&!PUE.act.size)return;puIniciar();}
  puT-=dt;
  if(puT<=0){
    puT=0.25;PUCERCA.length=0;
    const c=camera.position;
    for(const r of PUE.act.values()){
      const d=Math.hypot(r.x-c.x,r.z-c.z),fuera=r.tipo==="casa"||r.tipo==="doble";
      if(d<(fuera?60:26)&&(fuera||Math.abs(r.y+1-c.y)<7))PUCERCA.push([d,r]);
    }
    PUCERCA.sort((a,b)=>a[0]-b[0]);if(PUCERCA.length>PUMAX/2)PUCERCA.length=PUMAX/2;
    puSucio=true;
  }
  for(const r of PUE.act.values()){
    const t=puertaPasa(r)?1:0;
    if(r.iba!==t){if(r.iba!==undefined)tocaOtroPuerta(r);r.iba=t;}
    if(r.espera>0)r.espera-=dt; // la hoja parte cuando la mano llega a la manilla
    else if(r.k!==t||r.v){ // resorte: sale rápido, frena y al abrir se pasa apenas
      const w=t?7:10.5;
      r.v+=((t-r.k)*w*w-2*(t?0.78:0.62)*w*r.v)*Math.min(dt,0.03);r.k+=r.v*Math.min(dt,0.03);
      if(!t&&r.k<=0){if(r.v<-1.2)puSonido("cierra",r);r.k=0;r.v=0;r.sac=Math.max(r.sac,0.35);}
      else if(Math.abs(t-r.k)<0.002&&Math.abs(r.v)<0.02){r.k=t;r.v=0;}
      puSucio=true;
    }
    if(PUE.traba[r.id]===PC_.persiana){
      const q=puertaCod(r.id)&PB.libre?1:0;if(r.sube===undefined)r.sube=q;
      if(r.sube!==q){r.sube=q>r.sube?Math.min(q,r.sube+dt*1.6):q;puSucio=true;}
    }
    if(r.sac>0){r.sac=Math.max(0,r.sac-dt*2.6);puSucio=true;}
  }
  if(!puSucio)return;
  puSucio=false;
  for(const k in PUMOD)PUMOD[k].n=0;
  for(const [,r] of PUCERCA)if(PUE.act.get(r.id)===r)puDibujarUna(r);
  for(const k in PUMOD)for(const m of PUMOD[k].M){
    m.count=PUMOD[k].n;m.visible=m.count>0;
    if(m.count){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
  }
}
/* ---- sonido ---- */
// chirrido de bisagra: una nota áspera que resbala, filtrada por la madera de la hoja
function puChirrido(v,dura,f0,f1){
  if(!AC||AUD_MUTED)return;
  try{
    const t=AC.currentTime,o=AC.createOscillator(),lf=AC.createOscillator(),lg=AC.createGain(),b=AC.createBiquadFilter(),g=AC.createGain();
    o.type="sawtooth";o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+dura*0.7);o.frequency.linearRampToValueAtTime(f0*0.9,t+dura);
    lf.type="square";lf.frequency.value=19+Math.random()*12;lg.gain.value=f0*0.12;lf.connect(lg);lg.connect(o.frequency);
    b.type="bandpass";b.frequency.setValueAtTime(900+Math.random()*500,t);b.frequency.linearRampToValueAtTime(1700,t+dura);b.Q.value=5;
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+dura*0.25);g.gain.linearRampToValueAtTime(v*0.5,t+dura*0.75);g.gain.linearRampToValueAtTime(0.0001,t+dura);
    o.connect(b);b.connect(g);g.connect(audSale());o.start(t);lf.start(t);o.stop(t+dura+0.02);lf.stop(t+dura+0.02);
  }catch(e){}
}
const puSonido=(que,r)=>{if(!efectosMudos)audDesde(r,()=>puSuena(que,r));}; // se oye desde la puerta
function puSuena(que,r){
  const d=Math.hypot(r.x-st.x,r.y-st.y,r.z-st.z),v=clamp(1.15-d/26,0,1),j=0.92+Math.random()*0.16;
  if(v<=0)return;
  const metal=r.tipo==="doble",persiana=puertaTraba(r.id)===PC_.persiana;
  if(que==="abre"){
    tone(1500*j,700,0.03,"square",0.012*v);_noiseBurst(0.035,2600*j,"bandpass",2.5,0.05*v,1400);
    audLuego(()=>{if(metal)_noiseBurst(0.4,500*j,"bandpass",0.9,0.03*v,260);else puChirrido(0.02*v,0.42+Math.random()*0.15,95*j,150*j);},60);
  }else if(que==="empieza"){if(!metal)puChirrido(0.012*v,0.25,130*j,90*j);}
  else if(que==="cierra"){
    tone((metal?150:105)*j,44,0.16,"sine",0.13*v);_noiseBurst(0.09,metal?1500:700,"lowpass",0.8,0.12*v,200);
    audLuego(()=>{tone(1250*j,620,0.025,"square",0.012*v);_noiseBurst(0.03,2900*j,"bandpass",3,0.045*v);},45);
  }else if(que==="trabada"){
    for(let i=0;i<3;i++)audLuego(()=>{tone((metal||persiana?240:140)*j,80,0.05,"triangle",0.05*v);_noiseBurst(0.04,2100*j,"bandpass",3,0.05*v,1200);},i*85);
  }else if(que==="golpe"){
    if(persiana||metal){tone(210*j,90,0.3,"triangle",0.08*v);_noiseBurst(0.28,1300*j,"bandpass",2.2,0.12*v,600);}
    else{tone(120*j,42,0.14,"sine",0.16*v);_noiseBurst(0.07,1500*j,"bandpass",1.2,0.12*v,420);}
  }else if(que==="rompe"){
    sfx("forzada",{v});
    tone(95*j,34,0.3,"sine",0.18*v);
    for(let i=0;i<5;i++)audLuego(()=>_noiseBurst(0.07+Math.random()*0.06,(metal?3800:1500)+Math.random()*1200,"bandpass",1.5,0.13*v*(1-i*0.15),metal?2600:450),i*38);
  }else if(que==="sube"){
    for(let i=0;i<13;i++)audLuego(()=>{_noiseBurst(0.05,1700*j+i*60,"bandpass",2.4,0.08*v,900);if(i%3===0)tone(190*j,110,0.06,"triangle",0.03*v);},i*42);
  }else if(que==="llave"){for(let i=0;i<4;i++)audLuego(()=>tone((2300+i*260)*j,(2100+i*240)*j,0.09,"triangle",0.022*v),i*55);}
}
/* ---- qué pasa al cambiar ---- */
const puAstillas=(r,n,col)=>{for(const y of [0.5,1.1,1.7])puff(r.x,r.y+y,r.z,n,col,3.4,1.8);};
if(!SIN_DIBUJO){
  PUE.alCambiar=(r,antes,c)=>{
    puSucio=true;
    if(!r||efectosMudos)return;
    const nuevo=c&~antes,traba=PUE.traba[r.id];
    if(nuevo&PB.rota){puSonido("rompe",r);puAstillas(r,9,r.tipo==="doble"?0xa8c4d0:0x8a6444);if(Math.hypot(r.x-st.x,r.z-st.z)<4)st.shake=Math.max(st.shake,0.22);return;}
    if(nuevo&PB.libre&&traba===PC_.persiana)puSonido("sube",r);
    else if(nuevo&PB.libre&&traba===PC_.tablones){puSonido("rompe",r);puAstillas(r,6,0x9a7a56);}
    if(nuevo&PB.abierta)puSonido("abre",r);
    else if(antes&PB.abierta&&!(c&PB.abierta))puSonido("empieza",r);
    if(nuevo&PB.llave){
      puSonido("llave",r);
      const m=Math.round(Math.hypot(r.x-st.x,r.z-st.z));
      toast(nuevo&PB.buzon?"LLAVE DE REPUESTO · ABRE ESTA CASA":"LLAVE DE UNA CASA · PUERTA A "+m+" M AL "+puRumbo(r.x-st.x,r.z-st.z),"#ffe2a8",true);
    }else if(nuevo&PB.buzon){puSonido("trabada",r);toast("BUZÓN VACÍO · UN VECINO PUEDE TENER LA LLAVE, O FUERZA LA PUERTA","#ffb347",true);}
  };
  PUE.alGolpear=(r,traba)=>{
    r.sac=1;puSucio=true;puSonido("golpe",r);
    puff(r.x-(r.x-st.x)*0.08,r.y+1.15,r.z-(r.z-st.z)*0.08,traba===PC_.persiana||r.tipo==="doble"?4:7,traba===PC_.persiana?0xffc27a:0x9a7a56,2.6,1.2);
  };
  PUE.alNegar=(r,motivo)=>{
    if(efectosMudos)return;
    r.sac=Math.max(r.sac,0.7);puSucio=true;puSonido("trabada",r);
    toast({llave:r.buzon&&!(puertaCod(r.id)&PB.buzon)?"CERRADA CON LLAVE · REVISA EL BUZÓN O FUÉRZALA A GOLPES":"CERRADA CON LLAVE · UN VECINO PUEDE TENERLA, O FUÉRZALA A GOLPES",
      tablones:"TAPIADA · ROMPE LOS TABLONES A GOLPES",persiana:"PERSIANA TRABADA · LA BARRA LA LEVANTA DE UN GOLPE",ocupada:"HAY ALGUIEN EN LA PUERTA"}[motivo],"#ffb347",true);
  };
}
const puRumbo=(x,z)=>["ESTE","SURESTE","SUR","SUROESTE","OESTE","NOROESTE","NORTE","NORESTE"][Math.round(Math.atan2(z,x)/(Math.PI/4))+8&7];
/* ---- aviso de la tecla E ---- */
const puUso={x:0,y:0,z:0,r:0,puerta:true,aviso:false,txt:"",cod:0,fn:()=>puertaComando(st,puUso.cod)};
// la puerta o el buzón que el jugador tiene más a mano y hacia donde mira; si no, lo que ya estaba elegido
function puertaCerca(otro,dOtro){
  const fx=-Math.sin(cam.yaw),fz=-Math.cos(cam.yaw);let bk=Infinity,br=null,ba=0;
  const ver=(x,z,r,acc,alc)=>{
    const dx=x-st.x,dz=z-st.z,d=Math.hypot(dx,dz);
    if(d>alc)return;
    const mira=d<0.35?1:(dx*fx+dz*fz)/d,k=d-mira*0.9;
    if(mira>-0.35&&k<bk){bk=k;br=r;ba=acc;}
  };
  for(const r of PUE.act.values()){
    if(Math.abs(r.x-st.x)>3||Math.abs(r.z-st.z)>3||Math.abs(r.y-st.y)>1.4)continue;
    const c=puertaCod(r.id);if(c&PB.rota)continue;
    ver(r.x,r.z,r,c&PB.abierta?PA_.cerrar:PA_.abrir,PU.alcance);
    if(r.buzon&&!(c&(PB.buzon|PB.llave|PB.libre))&&!puertaAdentro(r,st))ver(r.buzon.x,r.buzon.z,r,PA_.buzon,1.5);
  }
  if(!br||otro&&dOtro<Math.hypot(br.x-st.x,br.z-st.z))return otro;
  const t=puertaTraba(br.id),c=puertaCod(br.id),dentro=puertaAdentro(br,st);
  puUso.x=br.x;puUso.y=br.y;puUso.z=br.z;puUso.r=PU.alcance;puUso.cod=PU_BASE+br.id*4+ba;
  puUso.aviso=ba===PA_.abrir&&t===PC_.tablones;
  puUso.txt=ba===PA_.buzon?"REVISAR EL BUZÓN":ba===PA_.cerrar?"CERRAR PUERTA":t===PC_.tablones?"PUERTA TAPIADA · ROMPE LOS TABLONES":
    t===PC_.persiana&&!dentro?"PERSIANA TRABADA":t===PC_.persiana?"SUBIR PERSIANA":t===PC_.llave&&c&PB.llave?"ABRIR CON LA LLAVE":t===PC_.llave&&!dentro?"PUERTA CON LLAVE":"ABRIR PUERTA";
  return puUso;
}

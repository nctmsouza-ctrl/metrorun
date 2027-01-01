/* Metrorunners · js/juego/cabeza.js — la cabeza de la gente: una malla de persona de verdad (MakeHuman, CC0) con párpados, globos, labios, dientes y orejas, que se deforma para cada quien y lleva piel de foto.
   La cabeza que traen los modelos horneados tenía 2.100 triángulos y los ojos y la boca pintados; aquí se cambia por esta al cargar a la persona y la vieja queda solo para verse de lejos.
   - cabezaPone(g,id): suma sexo, años, origen y rasgos (CONFIG.caras.cabeza), reemplaza la cabeza y corre pelo, gorros y máscaras lo mismo que se corrió la piel de abajo. Va antes de ensanchar el cuerpo (trajes.js).
   - Después de caraPone, cabezaCierra(g) mide los ojos ya en su lugar.
   - CAB_V y CAB_F: párpados que bajan sobre el globo, mandíbula, globo del ojo, dientes, lengua, pestañas y piel de foto.
   cvCara.w dice qué es cada punto: 3 piel · 4 dentro de la boca · 5 pestaña · 6 dientes · 7 lengua · 8 y 9 globo izquierdo y derecho · 10 base del cuello. Datos: tools/cabezas/arma.py y pieles.py. Script clásico; va después de caras.js. */
"use strict";
const CABEZA={d:null,pide:null,pieles:{},espera:{},foto:[0.64,0.146,0.356,0.676],globo:[22,13]};
const CABEZA_ARCO=0.05; // centro del arco de los dientes, hacia adelante (m)
const CABEZA_BAJA={3:0.0055,4:-0.0012,5:-0.0015}; // cuánto bajan (m) los dientes de arriba, los de abajo (suben) y la lengua, para que se vean al hablar
const CABEZA_TIPO=[3,4,5,6,6.25,7,10,5]; // 6.25: dientes de abajo
const _cabScript=n=>new Promise((ok,mal)=>{const s=document.createElement("script");s.src="modelos/trajes/"+n+".js";s.onload=()=>{s.remove();ok();};s.onerror=()=>{s.remove();mal(new Error("falta modelos/trajes/"+n+".js"));};document.head.appendChild(s);});
function cabezaAbre(){
  const H=CABEZA_DATOS,b=cvmBytes(CABEZA_BIN).buffer,i16=(o,n)=>new Int16Array(b,o,n),u16=(o,n)=>new Uint16Array(b,o,n),base=o=>Float32Array.from(i16(o,H.np*3),(x,i)=>x/2e4+(i%3===2?1.45:0));
  const D=CABEZA.d={np:H.np,nv:H.nv,f:base(H.f),m:base(H.m),vp:u16(H.vp,H.nv),uv:u16(H.uv,H.nv*2),tipo:new Uint8Array(b,H.tipo,H.nv),I:u16(H.I,H.nt*3),ojos:H.ojos.map(o=>u16(o,H.nojo)),formas:{}};
  for(const n in H.formas){const q=D.formas[n]={};for(const s in H.formas[n]){const f=H.formas[n][s];if(f)q[s]={k:u16(f[0],f[2]),d:i16(f[1],f[2]*3)};}}
}
// la llama cada archivo piel_<nombre>.js: color de la mejilla e imagen
function CABEZA_PIEL(n,c,url){CABEZA.espera[n]={c,url};}
function cabezaPide(id){
  const n=cabezaPiel(id),P=CABEZA.pieles;
  const m=CABEZA.pide||(CABEZA.pide=_cabScript("cabeza").then(cabezaAbre));
  const t=P[n]||(P[n]=_cabScript("piel_"+n).then(async()=>{const e=CABEZA.espera[n];delete CABEZA.espera[n];const x=new THREE.Texture();x.flipY=false;x.anisotropy=8;P[n].t=x;P[n].c=e.c;await fotoAbre(x,cvmBytes(e.url.slice(e.url.indexOf(",")+1)),"image/webp");}));
  return Promise.all([m,t]);
}
// qué foto le toca: sexo, años y tono
function cabezaPiel(id){const C=CONFIG.caras.de[id],R=cabezaRasgos(id),p=ojosRgb(OJOS_TABLA.piel[id]),l=0.3*p.x+0.59*p.y+0.11*p.z;
  return C.sexo+"_"+(C.edad<33?"joven":C.edad<52?"medio":"viejo")+"_"+(l<0.33||(R.afr||0)>0.5?"oscura":(R.asi||0)>0.3?"media":"clara");}
// "asi:.4 cab-round:.5" → {asi:.4,…}, y un poco de asimetría propia: ninguna cara de verdad es pareja
function cabezaRasgos(id){
  const R=cabezaRasgos.m||(cabezaRasgos.m={});if(R[id])return R[id];const o=R[id]={};
  for(const q of (CONFIG.caras.cabeza[id]||"").split(" "))if(q){const i=q.lastIndexOf(":");o[q.slice(0,i)]=+q.slice(i+1);}
  return o;
}
function cabezaForma(id){
  const D=CABEZA.d,C=CONFIG.caras.de[id],R=cabezaRasgos(id),s=C.sexo,P=D[s].slice(),e=clamp((C.edad-26)/46,0,1),asi=R.asi||0,afr=R.afr||0,W=[["viejo-"+s,e*(1-asi-afr)],["asi-"+s,asi*(1-e)],["asi-viejo-"+s,asi*e],["afr-"+s,afr*(1-e)],["afr-viejo-"+s,afr*e]];
  for(const k in R)if(k!=="asi"&&k!=="afr")W.push([k,R[k]]);
  let z=[...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,5)&0x7fffffff||1;const az=()=>(z=z*16807%2147483647)/2147483647,A=Object.keys(D.formas).filter(k=>k.startsWith("asi-")&&D.formas[k]["-"]);
  for(const k of A)W.push([k,(az()+az()-1)*CONFIG.caras.asimetria]);
  for(const [k,w] of W){if(Math.abs(w)<0.004)continue;const F=D.formas[k];if(!F){console.warn("cabeza "+id+": no existe la forma "+k);continue;}const f=w<0&&F["-"]?F["-"]:F["+"],a=(w<0&&F["-"]?-w:w)*1e-5;if(!f)continue;for(let i=0;i<f.k.length;i++){const j=f.k[i]*3;P[j]+=f.d[i*3]*a;P[j+1]+=f.d[i*3+1]*a;P[j+2]+=f.d[i*3+2]*a;}}
  /* que ninguno quede con los ojos casi cerrados o de susto: se mide cuánto abren y se lleva al rango */
  const F=D.formas["x-cierra"]["+"],mide=()=>{let a=0;for(const o of D.ojos){const c=[0,0,0];let lo=9,hi=-9;for(const j of o){for(let k=0;k<3;k++)c[k]+=P[j*3+k]/o.length;lo=Math.min(lo,P[j*3+2]);hi=Math.max(hi,P[j*3+2]);}const r=(hi-lo)/2;let T=1,B=-1;
    for(let i=0;i<D.nv;i++){const t=D.tipo[i];if(t!==2&&t!==7)continue;const j=D.vp[i]*3,x=(P[j]-c[0])/r,y=(P[j+2]-c[2])/r,z=(P[j+1]-c[1])/r;if(Math.abs(x)>0.35||z<0||D.uv[i*2+1]>9000)continue;if(t===2)T=Math.min(T,y);else B=Math.max(B,y);}a+=(T-B)/2;}return a;};
  const [lo,hi]=CONFIG.caras.abren,a0=mide(),a1=clamp(a0*0.5+(lo+hi)*0.25,lo,hi),mue=t=>{for(let i=0;i<F.k.length;i++){const j=F.k[i]*3;for(let e=0;e<3;e++)P[j+e]+=F.d[i*3+e]*t*1e-5;}};
  mue(0.2);const p=Math.min(-0.2,(mide()-a0)/0.2);mue(-0.2);mue(clamp((a1-a0)/p,-0.6,0.5));P.cierra=clamp(-mide()/p*1.04,0.7,2.2); // y cuánto tiene que bajar el párpado para llegar justo al de abajo
  return P;
}
// los labios en reposo se tocan: entre uno y otro quedaba una ranura negra de 1 a 3 mm, más ancha en las comisuras. De arriba es lo que no baja al abrir la boca. Deja en cvFoto.z cuánto se tapa la luz ahí (1 nada, 2 todo)
function cabezaJunta(g){
  const u=g.userData.cabeza;if(!u)return;const D=CABEZA.d,f=D.formas["x-abre"]["+"],P=g.attributes.position.array,F=g.attributes.cvFoto,k=CONFIG.caras.junta,n=60,X=0.032;let B=D.labios;
  if(!B){const t=new Uint8Array(D.np),ba=new Float32Array(D.np),N=D.f,L=[],V=new Map();for(let i=0;i<D.nv;i++)t[D.vp[i]]|=D.tipo[i]===0?1:D.tipo[i]===1?2:4;for(let i=0;i<f.k.length;i++)ba[f.k[i]]=f.d[i*3+2]*1e-5;
    for(let j=0;j<D.np;j++)if(t[j]===3)L.push(j);
    for(let j=0;j<D.np;j++){if(t[j]>3)continue;let c=1;for(const q of L)c=Math.min(c,Math.hypot(N[q*3]-N[j*3],N[q*3+1]-N[j*3+1],N[q*3+2]-N[j*3+2]));if(c<0.016)V.set(j,{c,a:ba[j]>(Math.abs(N[j*3])<0.0225?-0.014:-0.0205),v:t[j]&1,i:[]});}
    for(let i=0;i<D.nv;i++)V.get(D.vp[i])?.i.push(i);B=D.labios=[...V.values()];}
  const U=new Float32Array(n+1).fill(9),W=new Float32Array(n+1).fill(-9),S=new Float32Array(n+1);
  for(let i=0;i<=n;i++){const x=(i/n*2-1)*X;for(const q of B){if(!q.v||q.c>0.007)continue;const j=(u.desde+q.i[0])*3;if(Math.abs(P[j]-x)>0.0012)continue;if(q.a)U[i]=Math.min(U[i],P[j+1]);else W[i]=Math.max(W[i],P[j+1]);}}
  for(let i=0;i<=n;i++){let a=0,t=0;for(let e=0;e<=n;e++){if(U[e]>8||W[e]<-8)continue;const w=Math.exp(-(((i-e)/4.5)**2));a+=(U[e]-W[e])*w;t+=w;}S[i]=t>0.05?a/t:0;}
  for(const q of B)for(const i of q.i){const j=u.desde+i,x=clamp((P[j*3]/X+1)/2*n,0,n-1e-3),e=x|0,h=lerp(S[e],S[e+1],x-e)*k,w=1-_ctxS(0.004,0.015,q.c);P[j*3+1]+=q.a?-(h*0.5+0.0008)*w:h*0.5*w;if(!D.tipo[i])F.setZ(j,1+Math.exp(-q.c*q.c/3e-6));}
}
// los aros se hornearon para la oreja vieja y quedaban flotando a 6 mm: van al lóbulo nuevo. Son las piezas sueltas y chicas que hay junto a cada oreja, una por lado
function cabezaAros(g,id){
  const u=g.userData.cabeza;if(!u)return;const D=CABEZA.d,N=D[CONFIG.caras.de[id].sexo],P=g.attributes.position.array,Q=g.attributes.normal.array,R=_trajePartes(g),Z=new Map();
  for(const i of new Set(g.index.array)){if(i>=u.desde||Math.abs(P[i*3])<0.08||Math.abs(P[i*3])>0.125||P[i*3+1]<1.38||P[i*3+1]>1.48||P[i*3+2]<-0.02||P[i*3+2]>0.004)continue;const k=R(i);(Z.get(k)||Z.set(k,[]).get(k)).push(i);}
  for(const V of Z.values()){const c=[0,0,0],r=[0,1,2].map(k=>{let a=9,b=-9;for(const i of V){a=Math.min(a,P[i*3+k]);b=Math.max(b,P[i*3+k]);}c[k]=(a+b)/2;return (b-a)/2;}),m=Math.max(...r);if(V.length<100||m>0.0045||c[2]+r[2]<-0.0065)continue;
    const s=Math.sign(c[0]);let j=-1,b=9;for(let i=0;i<D.nv;i++){if(D.tipo[i])continue;const e=D.vp[i]*3,q=Math.hypot(N[e]*s-0.0778,N[e+2]-0.0025-1.4335,N[e+1]);if(q<b){b=q;j=u.desde+i;}}
    for(let k=0;k<3;k++){const t=P[j*3+k]+Q[j*3+k]*m*0.55-c[k];for(const i of V)P[i*3+k]+=t;}}
}
// pañuelos: venían para un cuello más angosto y por la nuca se hundían en la piel, con el nudo en el aire. Donde quedan adentro salen, con su grosor
function cabezaPanuelo(g,id){
  const u=g.userData.cabeza;if(!u)return;const viejo=CARAS_TABLA[id][0],P=g.attributes.position.array,C=g.attributes.cvCara.array,R=_trajePartes(g),H=g.userData.huesos,si=g.attributes.skinIndex.array,y0=corteCentro(id).y-0.18,Z=new Map(),Y=new Map(),NA=60,NB=40,L=[];
  for(const i of new Set(g.index.array)){if(i>=u.desde){const w=C[i*4+3];if((w===3||w===10)&&P[i*3+2]>-0.02)L.push(i);continue;}const h=H[si[i*4]];if(i<viejo||P[i*3+1]<y0-0.12)continue;const k=R(i);if(h!=="head"&&h!=="neck"){(Y.get(k)||Y.set(k,[]).get(k)).push(i);continue;}(Z.get(k)||Z.set(k,[]).get(k)).push(i);}
  const cas=i=>{const x=P[i*3],z=P[i*3+2],b=(P[i*3+1]-y0)/0.005|0;return b<0||b>=NB?null:[(Math.atan2(x,z)/6.2832+0.5)*NA%NA|0,b,Math.hypot(x,z)];};
  // lo más afuera de cada casilla (dirección y altura)
  const llena=(L,e0)=>{const T=new Float32Array(NA*NB);for(const i of L){const c=cas(i);if(!c)continue;for(let e=-e0;e<=e0;e++)for(let f=-e0;f<=e0;f++){const y=c[1]+f;if(y>=0&&y<NB){const k=(c[0]+e+NA)%NA+y*NA;T[k]=Math.max(T[k],c[2]);}}}return T;};
  let piel=null,cara=null;
  // cuellos y pañuelos que rodean el cuello: gorroFino los redondea
  for(const k of new Set([...Z.keys(),...Y.keys()])){const V=[...Z.get(k)||[],...Y.get(k)||[]],m=(e,f)=>V.reduce((t,i)=>f(t,P[i*3+e]),f===Math.min?9:-9),mi=Math.min,ma=Math.max;if(V.length>60&&V.length<4000&&m(1,ma)<y0+0.19&&m(1,ma)>y0+0.03&&m(1,mi)>y0-0.115&&m(0,ma)-m(0,mi)>0.15&&m(0,ma)-m(0,mi)<0.3&&m(2,mi)<-0.05&&m(2,ma)>0.04)(u.telas||(u.telas=[])).push(...V);}
  for(const V of Z.values()){const a=[9,9,9],b=[-9,-9,-9];for(const i of V)for(let e=0;e<3;e++){a[e]=Math.min(a[e],P[i*3+e]);b[e]=Math.max(b[e],P[i*3+e]);}
    if(b[0]-a[0]<0.17||a[2]>-0.1||b[2]<0.08||a[1]>y0+0.04||b[1]<y0+0.12||b[1]>y0+0.19)continue; // solo lo que tapa la boca y da la vuelta
    piel=piel||llena(L,2);const tela=llena(V,1),F=new Float32Array(NA*NB);for(let k=0;k<F.length;k++)if(tela[k]&&piel[k])F[k]=clamp(piel[k]+0.006-tela[k],0,0.05);
    for(const i of V){const c=cas(i);if(!c||P[i*3+2]<0.02)continue;let m=0,n=0;for(let e=-2;e<3;e++)for(let f=-2;f<3;f++){const y=c[1]+f,k=(c[0]+e+NA)%NA+y*NA;if(y<0||y>=NB||!tela[k])continue;const w=Math.exp(-(e*e+f*f)/3);m+=F[k]*w;n+=w;}
      const d=Math.max(m/(n||1),F[c[0]+c[1]*NA])*_ctxS(0.02,0.04,P[i*3+2]);if(d<=0)continue;const f=(c[2]+d)/c[2];P[i*3]*=f;P[i*3+2]*=f;}
    // por delante el paño inflaba un globo bajo la nariz, que asomaba por encima: el borde sube al puente y la tela se apoya en la cara
    if(!cara){const D=[],n=[0,0,9];for(const i of new Set(g.index.array)){const w=C[i*4+3],y=P[i*3+1]-y0;if(i<u.desde||w!==3&&w!==10||P[i*3+2]>0.03)continue;D.push(i);if(P[i*3+2]<n[2]&&y>0.09&&y<0.155)n.splice(0,3,P[i*3],P[i*3+1],P[i*3+2]);}cara={T:llena(D,1),n};}
    u.nariz=cara.n;const PA=CONFIG.caras.pano,sube=clamp(cara.n[1]+PA.sube-b[1],0,0.022);
    // cada punto de la tela (juntando las costuras de la textura): 1 el derecho, 0 el revés o el lomo del rollo; orilla: del derecho y pegado al lomo
    const NO=g.attributes.normal,ang=i=>Math.atan2(P[i*3],-P[i*3+2]),pu=new Map(),de=new Map(),J=g.index.array;
    for(const i of V){const k=[0,1,2].map(e=>Math.round(P[i*3+e]*2e4)).join(),r=Math.hypot(P[i*3],P[i*3+2])||1;let q=pu.get(k);if(!q)pu.set(k,q={m:0,n:0});q.m+=(NO.getX(i)*P[i*3]+NO.getZ(i)*P[i*3+2])/r;q.n++;de.set(i,q);}
    for(const q of pu.values())q.d=q.m/q.n>0.4?1:0;
    for(let t=0;t<J.length;t+=3){const T=[de.get(J[t]),de.get(J[t+1]),de.get(J[t+2])];if(T[0]&&T[1]&&T[2]&&T.some(q=>q.d)&&T.some(q=>!q.d))for(const q of T)if(q.d)q.o=1;}
    const NC=48,alto=(f,v)=>{let T=new Float32Array(NC).fill(-9);for(const i of V)if(f(i)){const k=(ang(i)/6.2832+0.5)*NC|0;for(let e=-3;e<4;e++){const q=(k+e+NC)%NC;T[q]=Math.max(T[q],P[i*3+1]);}}for(;v--;)T=T.map((x,k)=>(T[(k+NC-1)%NC]+2*x+T[(k+1)%NC])/4);return a=>{const x=(a/6.2832+0.5)*NC-0.5+NC,k=Math.floor(x);return lerp(T[k%NC],T[(k+1)%NC],x-k);};};
    {const lomo=alto(i=>de.get(i).d,2),tope=alto(()=>true,10);
      // el derecho llega hasta el borde y el lomo del rollo, que era oscuro, se dobla hacia adentro
      for(const i of V){const q=ang(i),u=_ctxS(1.9,1.4,Math.abs(q)),o=de.get(i);if(!u)continue;const y=P[i*3+1],l=lomo(q),t=tope(q)-0.003+sube*Math.exp(-q*q/(2*PA.ancho*PA.ancho))-PA.baja*Math.exp(-(((Math.abs(q)-0.8)/0.34)**2)),n=!o.d?Math.min(y,t-0.007):o.o&&y>l-0.03?t:Math.min(t-0.003,y+(t-l)*_ctxS(l-0.055,l,y));P[i*3+1]=lerp(y,n,u);}}
    {const G=new Float32Array(NA*NB),B=new Float32Array(NA*NB),bor=alto(()=>true,1),W=(k,y,Q,r)=>{let m=0,n=0;for(let e=-r;e<=r;e++)for(let f=-r;f<=r;f++){if(y+f<0||y+f>=NB)continue;const v=Q[(k+e+NA)%NA+(y+f)*NA];if(!v)continue;const w=Math.exp(-(e*e+f*f)/(r*r*0.5));m+=v*w;n+=w;}return n?m/n:0;};
      for(let y=0;y<NB;y++)for(let k=0;k<NA;k++){G[k+y*NA]=Math.max(W(k,y,cara.T,3),cara.T[k+y*NA]);B[k+y*NA]=W(k,y,cara.T,1);}
      // G entre casillas, para que la tela no quede a escalones
      const en=(i,G)=>{const a=(Math.atan2(P[i*3],P[i*3+2])/6.2832+0.5)*NA-0.5+NA,h=clamp((P[i*3+1]-y0)/0.005-0.5,0,NB-1.001),k=Math.floor(a),v=h|0,p=a-k,q=h-v;let m=0,n=0;for(const [e,f,w] of [[0,0,(1-p)*(1-q)],[1,0,p*(1-q)],[0,1,(1-p)*q],[1,1,p*q]]){const x=G[(k+e)%NA+(v+f)*NA];if(x){m+=x*w;n+=w;}}return n?m/n:0;};
      for(const i of V){const c=cas(i),z=P[i*3+2];if(!c||z>0.02)continue;const o=_ctxS(0.016,0.003,bor(ang(i))-P[i*3+1]),r0=en(i,G),r=lerp(r0,en(i,B)||r0,o);if(!r)continue; // el borde se recoge contra la cara: seguía derecho y quedaba como un tubo delante de la nariz
        /*fo: 1 el revés de la tela, que va metido en la piel, para que no asome*/const fo=1-de.get(i).d,d=r+lerp(PA.aire,0.0025,o)*(1-fo)-0.003*fo-c[2],h=_ctxS(b[1]-PA.cae,b[1]-PA.cae+0.04,P[i*3+1]),e=(d>0?d:d*h)*_ctxS(0.02,-0.03,z),f=(c[2]+e)/c[2];P[i*3]*=f;P[i*3+2]*=f;}}
    (u.panos||(u.panos=[])).push(V);
    {let m=-9;for(const i of V)if(Math.abs(P[i*3])<0.025&&P[i*3+2]>0.08)m=Math.max(m,P[i*3+1]);if(m>-9)(u.nudos||(u.nudos=[])).push([0,m-0.02,b[2]-0.022]);} // la pelota de la nuca: gorroFino le da forma de nudo
    // bajo el nudo quedaba un hueco: el borde de la vuelta de abajo sube hasta taparlo
    const ey=y0+0.158;for(const i of V){const y=P[i*3+1]-ey,z=P[i*3+2];if(z<0.02||y>-0.084)continue;const t=clamp((y+ey-a[1])/(ey-0.095-a[1]),0,1);P[i*3+1]+=0.034*t*t*_ctxS(1.0,0.55,Math.abs(Math.atan2(P[i*3],z)));}
  }
}
function* cabezaPone(g,id){ // por tramos, como gorroFino (cortes.js)
  if(!CABEZA.d||!CONFIG.caras.de[id]||!CARAS_TABLA[id])return;
  const D=CABEZA.d,N0=D[CONFIG.caras.de[id].sexo],P=cabezaForma(id),A=g.attributes,n0=A.position.count,viejo=CARAS_TABLA[id][0],H=g.userData.huesos,pos=A.position.array,F=CONFIG.ojos.forma,baja=CARA_EJE.y-F.alto[esGente(id)?"gente":esSobreviviente(id)?"sobreviviente":"pm"];
  /* lo que lleva puesto se corre lo mismo que la piel más cercana. La nariz no cuenta: tiraría de la máscara */
  const con=[];for(let i=0,k=0;i<D.nv;i++){if(D.tipo[i])continue;const j=D.vp[i]*3;if(Math.abs(N0[j])<0.022&&N0[j+2]>1.43&&N0[j+2]<1.472&&N0[j+1]>0.06)continue;if(k++%6)continue;con.push(N0[j],N0[j+2]-baja,-N0[j+1],P[j]-N0[j],P[j+2]-N0[j+2],-(P[j+1]-N0[j+1]));}
  yield;const si=A.skinIndex.array,cab=H.map(h=>h==="head"||h==="hair"),cu=H.map(h=>h==="neck"),nt=con.length,ya=new Map();
  const corre=(x,y,z)=>{let a=0,b=0,c=0,t=0;for(let q=0;q<nt;q+=6){const u=x-con[q],v=y-con[q+1],w=z-con[q+2],r=u*u+v*v+w*w+0.00009,p=1/(r*r);a+=con[q+3]*p;b+=con[q+4]*p;c+=con[q+5]*p;t+=p;}return [a/t,b/t,c/t];};
  let tope=9;
  for(let i=0;i<n0;i++){const h=si[i*4];if(!cab[h]&&!cu[h])continue;const x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],k=(x*4000|0)+","+(y*4000|0)+","+(z*4000|0);let q=ya.get(k);if(!q)ya.set(k,q=corre(x,y,z));
    const f=cab[h]?1:0.5;pos[i*3]+=q[0]*f;pos[i*3+1]+=q[1]*f;pos[i*3+2]+=q[2]*f;if(i>=viejo&&Math.abs(x)<0.014&&Math.abs(y+baja-1.449)<0.016&&z<-0.08)tope=Math.min(tope,-pos[i*3+2]);}
  if(tope<9){let m=0;for(let j=0;j<P.length;j+=3)if(Math.abs(P[j])<0.03&&Math.abs(P[j+2]-1.449)<0.02)m=Math.max(m,P[j+1]);const b=0.08,f=Math.min(1,(tope-0.003-b)/(m-b));if(f<1)for(let j=0;j<P.length;j+=3)if(P[j+1]>b&&P[j+2]>1.42&&P[j+2]<1.485&&Math.abs(P[j])<0.03)P[j+1]=b+(P[j+1]-b)*Math.max(0.15,f);}
  yield; /* puntos nuevos: la cabeza y los dos globos */
  const [gu,gv]=CABEZA.globo,ng=(gu+1)*gv+1,n1=D.nv+ng*2,tot=n0+n1,no=new Float32Array(P.length),v=(j,k)=>P[j*3+k];
  for(let t=0;t<D.I.length;t+=3){const a=D.vp[D.I[t]],b=D.vp[D.I[t+1]],c=D.vp[D.I[t+2]],ux=v(b,0)-v(a,0),uy=v(b,1)-v(a,1),uz=v(b,2)-v(a,2),wx=v(c,0)-v(a,0),wy=v(c,1)-v(a,1),wz=v(c,2)-v(a,2),X=uy*wz-uz*wy,Y=uz*wx-ux*wz,Z=ux*wy-uy*wx;for(const j of [a,b,c]){no[j*3]+=X;no[j*3+1]+=Y;no[j*3+2]+=Z;}}
  const q={position:new Float32Array(tot*3),normal:new Float32Array(tot*3)},ref=cabezaRef(g,viejo,baja);
  for(const k in A){const a=A[k],s=a.itemSize,o=q[k]||(q[k]=new a.array.constructor(tot*s));o.set(a.array);if(k==="uv"||k==="color")for(let i=n0;i<tot;i++)for(let e=0;e<s;e++)o[i*s+e]=a.array[ref*s+e];}
  const cara=new Float32Array(tot*4),foto=new Float32Array(tot*3).fill(1),par=new Float32Array(tot*3),boca=new Float32Array(tot*3),IX=[H.indexOf("head"),H.indexOf("neck"),H.indexOf("chest")],W=q.skinWeight,S=q.skinIndex,[fu,fv,fw,fh]=CABEZA.foto;
  const den=(k,t)=>{const f=D.formas[k]["+"],o=new Float32Array(D.np*3);for(let i=0;i<f.k.length;i++)for(let e=0;e<3;e++)o[f.k[i]*3+e]=f.d[i*3+e]*1e-5*t;return o;},ci=den("x-cierra",P.cierra||1),ab=den("x-abre",1);
  const pon=(i,x,h,d,nx,nh,nd,tipo,cx,ch,cd)=>{q.position.set([x,h-baja,-d],i*3);const l=Math.hypot(nx,nh,nd)||1;q.normal.set([nx/l,nh/l,-nd/l],i*3);cara.set([cx,ch,cd,tipo],i*4);
    const y=h-baja+0.25*Math.max(0,d),a=tipo===3||tipo===10?_ctxS(1.32,1.358,y):1,b=(1-a)*_ctxS(1.262,1.285,y),w=[Math.round(a*255),Math.round(b*255)];S.set([...IX,0],i*4);W.set([w[0],w[1],255-w[0]-w[1],0],i*4);};
  for(let i=0;i<D.nv;i++){const j=D.vp[i],o=n0+i;const t=D.tipo[i];pon(o,v(j,0)*(t===5?0.95:1),v(j,2)-(CABEZA_BAJA[t]||0),v(j,1)+(t===3?0.0035:t===4?0.001:0),no[j*3],no[j*3+2],no[j*3+1]+(t===5?0.9*Math.hypot(no[j*3],no[j*3+1],no[j*3+2]):0),CABEZA_TIPO[D.tipo[i]],N0[j*3],N0[j*3+2],N0[j*3+1]+(t===5?0.028:0));
    foto[o*3]=(D.uv[i*2]/65535-fu)/fw;foto[o*3+1]=1-(D.uv[i*2+1]/65535-fv)/fh;if(D.tipo[i]===2||D.tipo[i]===7){foto[o*3]=D.uv[i*2]/65535;foto[o*3+1]=D.uv[i*2+1]/65535*(D.tipo[i]===7?1.7:1);}par.set([ci[j*3],ci[j*3+2],-ci[j*3+1]],o*3);{const lb=CONFIG.caras.de[id].sexo==="f"?1.412:1.418,pp=CABEZA_TIPO[t]===10||CABEZA_TIPO[t]===3?1-0.75*(1-_ctxS(0.03,0.062,N0[j*3+1]))*(1-_ctxS(1.372,1.392,N0[j*3+2])):1,k=pp-0.78*pp*Math.min(1,Math.abs(N0[j*3])/0.0245)**2.6*Math.exp(-(((N0[j*3+2]-lb)/0.0075)**2))*(t===3||t===4?0:1);boca.set([ab[j*3]*k,ab[j*3+2]*k,-ab[j*3+1]*k],o*3);}if(t===5){const w=_ctxS(0,0.045,v(j,1));boca.set([0,-0.0225*w-1.1*w**0.6*Math.max(0,N0[j*3+2]-1.400),0.017*w],o*3);}} // la lengua baja con la mandíbula y se aplana detrás de los dientes de abajo (quedaba 1 cm más alta, como un bloque); la piel de bajo el mentón se queda en la garganta (pp), si no hace un pliegue café
  yield;const I=[];let o=n0+D.nv;
  for(let e=0;e<2;e++){const lo=[9,9,9],hi=[-9,-9,-9];for(const j of D.ojos[e])for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v(j,k));hi[k]=Math.max(hi[k],v(j,k));}
    const c=[0,1,2].map(k=>(lo[k]+hi[k])/2),r=[0,1,2].map(k=>(hi[k]-lo[k])/2*CONFIG.caras.globo),t=e?8:9; // e 0: el de la derecha de la persona
    const p=(a,b)=>{const x=Math.sin(a)*Math.cos(b),h=Math.sin(a)*Math.sin(b),d=Math.cos(a);pon(o++,c[0]+x*r[0],c[2]+h*r[2],c[1]+d*r[1],x/r[0],h/r[2],d/r[1],t,x,h,d);},o0=o;
    p(0,0);for(let y=1;y<=gv;y++)for(let x=0;x<=gu;x++)p(y/gv*Math.PI/2,x/gu*Math.PI*2);
    for(let y=0;y<gv;y++)for(let x=0;x<gu;x++){const a=o0+1+y*(gu+1)+x,b=a-(gu+1);if(!y)I.push(o0,a+1,a);else I.push(b,a+1,a,b,b+1,a+1);}}
  // el revés de los dientes no va: de costado, la fila del otro lado se veía como una chapa gris en vez del fondo de la boca
  const reves=t=>{const i=D.I[t],k=D.tipo[i];if(k!==3&&k!==4)return false;const [a,b,c]=[0,1,2].map(e=>D.vp[D.I[t+e]]),[x,y,z,l,m,n]=[...[0,1,2].map(k=>v(b,k)-v(a,k)),...[0,1,2].map(k=>v(c,k)-v(a,k))],X=y*n-z*m,Y=z*l-x*n,h=v(a,0),d=v(a,1)-CABEZA_ARCO;return X*h+Y*d<-0.25*Math.hypot(X,Y,x*m-y*l)*Math.hypot(h,d);};
  for(let t=0;t<D.I.length;t+=3)if(!reves(t))I.push(n0+D.I[t],n0+D.I[t+1],n0+D.I[t+2]);
  /* los triángulos de la cabeza vieja quedan solo en las versiones livianas */
  const J=g.index.array,ex=g.userData.extras;let cr=ex.cristal;const nue=I.slice();for(let t=0;t<J.length;t+=3){if(J[t]<viejo){if(cr!=null&&t<cr)cr-=3;}else nue.push(J[t],J[t+1],J[t+2]);}if(cr!=null)g.userData.extras={...ex,cristal:cr+I.length};
  for(const k in q)g.setAttribute(k,new THREE.BufferAttribute(q[k],A[k].itemSize,A[k].normalized));
  g.setAttribute("cvCara",new THREE.BufferAttribute(cara,4));g.setAttribute("cvFoto",new THREE.BufferAttribute(foto,3));g.setAttribute("cvPar",new THREE.BufferAttribute(par,3));g.setAttribute("cvBoca",new THREE.BufferAttribute(boca,3));
  g.setIndex(new THREE.BufferAttribute(tot>65535?new Uint32Array(nue):new Uint16Array(nue),1));g.userData.cabeza={desde:n0,ng};
}
// un punto de la frente de la cabeza vieja: de ahí sacan los nuevos el material de piel del cuerpo (aspereza, clase)
function cabezaRef(g,n,baja){const P=g.attributes.position.array;let m=9,r=0;for(let i=0;i<n;i++){const d=Math.hypot(Math.abs(P[i*3])-0.03,P[i*3+1]+baja-1.44,(P[i*3+2]+0.075)*0.5);if(d<m){m=d;r=i;}}return r;}
// con todo en su lugar: centro y radios de cada globo, y dónde quedaron los párpados abiertos (en radios)
const CABEZA_PLIEGUE=new Set([1058,1059,1084,1085,3039,3040,3065,3066]); // borde de adentro del párpado de arriba, hacia la sien: siempre va bajo el globo
function cabezaCierra(g){
  const u=g.userData.cabeza;if(!u)return;cabezaJunta(g);const D=CABEZA.d,P=g.attributes.position.array,E=u.ojos=[];
  for(let e=0;e<2;e++){const a=u.desde+D.nv+e*u.ng,lo=[9,9,9],hi=[-9,-9,-9];for(let i=a;i<a+u.ng;i++)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],P[i*3+k]);hi[k]=Math.max(hi[k],P[i*3+k]);}
    const c=[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,hi[2]],r=[(hi[0]-lo[0])/2,(hi[1]-lo[1])/2,hi[2]-lo[2]];let T=0.9,B=-0.9;
    for(let i=0;i<D.nv;i++){const t=D.tipo[i];if(t!==2&&t!==7)continue;const j=(u.desde+i)*3,x=(P[j]-c[0])/r[0],y=(P[j+1]-c[1])/r[1],z=(P[j+2]-c[2])/r[2];if(Math.abs(x)>0.35||z>0||D.uv[i*2+1]>9000)continue;if(t===2)T=Math.min(T,y);else B=Math.max(B,y);}
    // la piel del fondo del ojo va por debajo del globo: en ojos chicos algún punto quedaba a ras y asomaba un triángulo de piel sobre el blanco
    const Q=g.attributes.cvPar;for(let i=0;i<D.nv;i++){if(D.tipo[i])continue;const k=u.desde+i,j=k*3,x=(P[j]-c[0])/r[0],y=(P[j+1]-c[1])/r[1],z=(P[j+2]-c[2])/r[2],l=Math.hypot(x,y,z),w=Math.sqrt(Math.max(0,1-x*x)),pl=l<1.15&&CABEZA_PLIEGUE.has(D.vp[i]);if(!pl&&(z>0||l>1.04||l<0.9||Math.abs(x)>0.75||y<B*w+0.05||y>T*w+0.1||Math.hypot(Q.getX(k),Q.getY(k),Q.getZ(k))>0.0006))continue;
      for(let e=0;e<3;e++)P[j+e]=c[e]+[x,y,z][e]*r[e]*0.88/l;}
    E.push({c:new THREE.Vector3(...c),r:new THREE.Vector3(...r),T,B});}
}
// adentro de la nariz casi no entra luz y la piel brillaba naranja. Se mide una vez en la cabeza de base, tirando rayos desde cada punto (la malla es la misma para todos), y va en cvFoto.z como entre los labios
function* cabezaFosas(g){ // por tramos, como gorroFino (cortes.js)
  const u=g.userData.cabeza;if(!u)return;const D=CABEZA.d,F=g.attributes.cvFoto;
  while(!D.fosas&&D.fosasVa)yield; // mide la primera que llega y las demás la esperan: si cada una midiera con su cara, cambiaría la sombra de la nariz
  if(!D.fosas){D.fosasVa=true;try{const C=g.attributes.cvCara.array,v=i=>{const j=D.vp[i]*3;return new THREE.Vector3(D.f[j],D.f[j+2],-D.f[j+1]);},en=i=>!D.tipo[i]&&Math.abs(C[(u.desde+i)*4])<0.0165&&C[(u.desde+i)*4+1]>1.42&&C[(u.desde+i)*4+1]<1.460&&C[(u.desde+i)*4+2]>0.05,T=[],N=new Map(),L=[],R=new THREE.Ray(),h=new THREE.Vector3();
    for(let t=0;t<D.I.length;t+=3){const I=[D.I[t],D.I[t+1],D.I[t+2]];if(!I.every(en))continue;const V=I.map(v),n=V[1].clone().sub(V[0]).cross(V[2].clone().sub(V[0]));T.push(V);for(const i of I){const k=D.vp[i],m=N.get(k);m?m.add(n):N.set(k,n.clone());}}
    yield;const hecho=new Map();for(let i=0;i<D.nv;i++){const n=N.get(D.vp[i]);if(!n||!en(i))continue;let o=hecho.get(D.vp[i]);
      if(o===undefined){n.normalize();const e=new THREE.Vector3(Math.abs(n.x)<0.8?1:0,Math.abs(n.x)<0.8?0:1,0).cross(n).normalize(),f=n.clone().cross(e);let c=0;for(let k=0;k<16;k++){const s=Math.sqrt((k+0.5)/16)*0.95,a=k*2.4;R.direction.copy(n).multiplyScalar(Math.sqrt(1-s*s)).addScaledVector(e,s*Math.cos(a)).addScaledVector(f,s*Math.sin(a));R.origin.copy(v(i)).addScaledVector(n,0.0003);if(T.some(t=>R.intersectTriangle(t[0],t[1],t[2],false,h)&&h.distanceTo(R.origin)<0.03))c++;}hecho.set(D.vp[i],o=_ctxS(0.06,0.34,c/16));if(hecho.size%40===0)yield;}
      if(o>0)L.push([i,o]);}D.fosas=L;
  }finally{D.fosasVa=false;}}
  for(const [i,o] of D.fosas)F.setZ(u.desde+i,Math.max(F.getZ(u.desde+i),1+o));
}
// a qué distancia del pelo queda cada punto de la frente y las sienes (cvFoto.z, en metros): ahí la piel lleva las raíces. T: triángulos del casco de pelo
function cabezaRaices(g,T){
  const u=g.userData.cabeza;if(!u)return;const D=CABEZA.d,P=g.attributes.position.array,F=g.attributes.cvFoto,C=g.attributes.cvCara.array,t=new THREE.Triangle(),p=new THREE.Vector3(),q=new THREE.Vector3(),cel=new Map(),k=(x,y,z)=>(Math.floor(x*40)+500)*1e6+(Math.floor(y*40)+500)*1e3+Math.floor(z*40)+500;
  for(const s of T){const lo=s[0].p.clone().min(s[1].p).min(s[2].p),hi=s[0].p.clone().max(s[1].p).max(s[2].p);for(let x=lo.x-0.02;x<hi.x+0.045;x+=0.025)for(let y=lo.y-0.02;y<hi.y+0.045;y+=0.025)for(let z=lo.z-0.02;z<hi.z+0.045;z+=0.025){const c=k(x,y,z);(cel.get(c)||cel.set(c,[]).get(c)).push(s);}}
  for(let i=0;i<D.nv;i++){if(D.tipo[i])continue;const j=u.desde+i;if(C[j*4+1]<(C[j*4+2]<0?1.40:1.45))continue; // en la nuca, más abajo: junto al moño se veía piel como una calva
   p.fromArray(P,j*3);let m=F.getZ(j)**2;for(const s of cel.get(k(p.x,p.y,p.z))||[]){t.set(s[0].p,s[1].p,s[2].p).closestPointToPoint(p,q);m=Math.min(m,q.distanceToSquared(p));}F.setZ(j,Math.sqrt(m)+(C[j*4+2]>=0?0.03*_ctxS(1.478,1.455,C[j*4+1]):0));} // junto a la cara se apagan antes de la última altura: cortaban en un cuadrado
}
// lo que cambia de una persona a otra
function cabezaDe(id,g){const u=g.userData.cabeza;if(!u)return null;const t=CABEZA.pieles[cabezaPiel(id)],[a,b]=u.ojos;return {cabT:{value:t.t},cabS:{value:new THREE.Vector2(t.t.image?.width||1024,t.t.image?.height||1024).multiplyScalar(.5)},cabM:{value:new THREE.Vector3(...t.c)},cabH:{value:ojosRgb(CARAS_TABLA[id][2][0]||CONFIG.caras.de[id].vello)},cabCd:{value:a.c},cabCi:{value:b.c},cabR:{value:a.r},cabP:{value:new THREE.Vector4(a.T,a.B,b.T,b.B)}};}
const CAB_V="attribute vec3 cvFoto;attribute vec3 cvPar,cvBoca;varying vec2 caF;varying float caCi,caPl,caRz;uniform float ojT;uniform vec3 cabCd,cabCi,cabR;\n",
CAB_V2=`
 caF=cvFoto.xy;caRz=cvFoto.z;caCi=0.;caPl=0.;
 #ifdef USE_SKINNING
 if(cvCara.w>2.5){float so=floor(bindMatrixInverse[2].w*.5+.01)/20.;if(so>1.01)so=1.-so;float ci=max(max(ojU.x,ojParpado(ojT,ojU.y)),.16*so);caCi=ci;caPl=ci*min(1.,length(cvPar)*400.);
  if(cvCara.w<5.5||cvCara.w>9.5){transformed+=cvPar*ci*1.04;vec3 c=position.x>0.?cabCd:cabCi,e=(transformed-c)/cabR;float l=length(e),q=min(1.,dot(cvPar,cvPar)*3e5);if(l<1.045&&ci>.02)transformed=mix(transformed,c+e/l*1.045*cabR,q);
   vNormal=normalize(mix(vNormal,trM*normalize(e/cabR),ci*smoothstep(.0002,.0011,length(cvPar))));transformedNormal=vNormal;} // el párpado abierto está doblado hacia adentro: cerrado, mira hacia afuera
  // sonrisa leve (K.sonrie; bajo cero, pena: lo mismo al revés): las comisuras suben y se abren pegadas a los dientes, la mejilla se levanta y el párpado de abajo la sigue
  if(so!=0.&&cvCara.w<4.5){vec3 p=cvCara.xyz;float a=abs(p.x),s=sign(p.x),f=smoothstep(.03,.055,p.z),k=(a-.026)/.0125,y=(p.y-caB.y)/.0125,m=exp(-k*k-y*y)*f,l=(a-.040)/.017,h=(p.y-1.443)/.015,g=exp(-l*l-h*h)*f,b=smoothstep(.0,.026,a)*exp(-y*y)*smoothstep(.060,.030,a)*f;
   transformed+=so*(so<0.?vec3(s*.0004*m,.0040*m+.0006*g,.0008*m):vec3(s*(.0042*m+.0016*b+.0010*g),.0052*m+.0026*g,.0026*m-.0030*g)); // la pena solo deja caer las comisuras: si además se juntan, es un puchero
   if(so<0.){float w=(a-.0105)/.0455,d=1.-smoothstep(.0,.62,w),bq=(p.y-1.499)/.014;bq=exp(-bq*bq)*f*-so;transformed+=vec3(-s*.0016*d*smoothstep(.0,.009,a),.0062*d-.0016*smoothstep(.45,1.,w),0.)*bq;} // las cejas con la pena: lo mismo que cejaPena (cejas.js)
   vec3 dn=vec3(s*(-.55*k*m*.5+.42*l*g),-.42*h*g*-1.,0.)*so*(so<0.?.35:1.);vNormal=normalize(vNormal+trM*dn);transformedNormal=vNormal;}
  float v=bindMatrixInverse[3].w-1.;if(v>0.&&cvCara.w<9.5){float J=floor(v+.001)/63.,R=fract(v+.001)*2.-1.;transformed+=cvBoca*J*${(CONFIG.habla.abre/0.030).toFixed(3)};
   if(cvCara.w<4.5){vec3 p=cvCara.xyz;float s=1.-.27*max(R,0.)+.09*max(-R,0.),q=exp(-pow((p.y-caB.y)/.012,2.))*smoothstep(.0,.05,p.z);transformed.x+=p.x*(s-1.)*q*smoothstep(.055,.026,abs(p.x));transformed.z-=.004*max(R,0.)*q*exp(-pow(p.x/.017,2.));}}}
 #endif`,
CAB_F=`varying vec2 caF;varying float caCi,caPl,caRz;uniform sampler2D cabT;uniform vec2 cabS;uniform vec3 cabM,cabH;uniform vec4 cabP;
// derivadas y foto se leen una vez, fuera de toda rama: dentro de un «if», Direct3D (Windows) desarma todas las ramas y el programa se vuelve enorme de compilar y de dibujar
vec2 cabDx,cabDy;vec3 cabSx,cabSy,cabTx;float cabE,cabPe=1.;
void cabLee(vec3 vp){cabDx=dFdx(caF);cabDy=dFdy(caF);cabSx=dFdx(vp);cabSy=dFdy(vp);
#ifdef CAB_PIEL
 cabTx=texture2D(cabT,caF).rgb;
#endif
 vec3 a=abs(dFdx(caP.xyz))+abs(dFdy(caP.xyz));cabE=a.x+a.y;}
// una pestaña por casilla, más fina hacia la punta. De lejos queda la sombra de la raíz
float cabPestana(vec2 p){float k=p.x*2100.+p.y*3.*sin(p.x*300.),i=floor(k),e=2100.*(abs(cabDx.x)+abs(cabDy.x))+2.2*(abs(cabDx.y)+abs(cabDy.y));if(e>.9)return step(p.y,.24);float la=.34+.42*caR(vec2(i,3.));return step(abs(k-i-.5+.3*(caR(vec2(i,9.))-.5)),.40*(1.-p.y/la))*step(p.y,la);}
float cabL(vec2 u){return dot(textureLod(cabT,u,1.).rgb,vec3(.35,.5,.15));}
// pendiente de la foto, con curvas suaves entre puntos: con la lineal se veía su cuadrícula como un tejido
// Cuatro muestras en molinete, a un punto de distancia: la versión cúbica de antes se veía igual y Direct3D tardaba 20 segundos en prepararla
vec2 cabG(vec2 u){vec2 e=1./cabS;float x=cabL(u+e*vec2(1.,.333))-cabL(u-e*vec2(1.,.333)),y=cabL(u+e*vec2(-.333,1.))-cabL(u-e*vec2(-.333,1.));return cabS*.45*vec2(x-.333*y,y+.333*x);}
// piel de foto pasada al tono de la persona, con el relieve de sus propios poros y arrugas
void cabPiel(inout vec3 c,inout vec3 n,vec3 vp){
 vec3 t=cabTx/cabM;float l=dot(t,vec3(.35,.5,.15));float pc=smoothstep(.1,.55,caPl);t=mix(t,min(t,vec3(.93,.85,.83)),smoothstep(.02,.2,caPl));t=mix(t,vec3(.90,.83,.81)*(1.-.10*smoothstep(.55,1.,caPl)),pc);vec3 p=caP.xyz; // párpado cerrado: la foto trae ahí el ojo abierto
 float cu=smoothstep(1.352,1.325,p.y);t=mix(t,vec3(1.),cu*.85);
 float pe=smoothstep(1.525,1.555,p.y+.55*max(0.,.055-p.z)*smoothstep(1.42,1.57,p.y))*smoothstep(1.,.72,l);c=ojP*t;c=mix(c,cabH*(.55+.6*l),pe*.8); // raíces del color de su pelo
 if(caRz<.026){vec2 q=vec2(atan(p.x,max(p.z,.001))*.085,p.y);float oj=step(0.,p.z)*smoothstep(.064,.034,abs(p.x))*smoothstep(1.538,1.505,p.y)+smoothstep(.070,.077,abs(p.x))*smoothstep(1.505,1.485,p.y)*smoothstep(.006,.001,p.z),ra=caRz+.004*(caN(q*300.)-.5)+.026*oj;
  float la=smoothstep(.052,.062,abs(q.x))*smoothstep(1.54,1.52,p.y),co=0.,s=0.,e=caPx*2100.,rr=max(caRz,0.)+.026*oj;
  for(int j=0;j<3;j++){float n=float(j),cu=(n-1.)*.45*rr+.00035*sin(rr*700.+n*2.+q.x*90.);vec2 h=caHebra(mix(q.x,p.y,la)+cu,2100.,n+20.);float L=mix(.003,.017,h.y*h.y),w=.44*(1.-rr/L);co=max(co,smoothstep(w+e*.5+.02,w-e*.5-.02,h.x)*step(.0,w));s=max(s,h.y);}
  float k=smoothstep(.013,.0,ra),m=clamp(max(max(k*k*k*.7,smoothstep(.0075,.0025,ra+.003*(caN(vec2(mix(q.x,p.y,la)*1500.,rr*120.+7.))-.5))),mix(co,k*.6,smoothstep(.7,1.6,e))*.9),0.,.95);c=mix(c,mix(cabH*(1.3+1.1*s)*mix(.35,1.,step(-.02,p.z)),c*.6,.65*smoothstep(.03,.12,dot(cabH,vec3(.3,.6,.1)))),m);trE*=1.-.95*m;cabPe=1.-m;} // nacimiento del pelo: pelitos que se van tupiendo hacia atrás, sin borde ni brillo de piel. Con pelo claro o teñido la raíz va del color de la piel en sombra: si no, parecía pintura. Ni entre las cejas ni en las orejas
 {float o=clamp(caRz-1.,0.,1.);c*=1.-.62*o;trE*=1.-.9*o;cabPe*=1.-o;} // donde se juntan los labios casi no entra luz
 vec2 dx=cabDx,dy=cabDy;float de=1.-smoothstep(.0008,.004,max(length(dx),length(dy)));
 if(de>0.){vec3 sx=cabSx,sy=cabSy,r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1);vec2 g=cabG(caF);
  vec3 G=sign(d)*(dot(g,dx)*r1+dot(g,dy)*r2)*_RF_*de*(1.-cu)*(1.-pc);vec3 nu=abs(d)*n-G;float l2=dot(nu,nu);if(l2>1e-30)n=nu*inversesqrt(l2);}
}
// globo: caP.xyz es la dirección desde su centro (derecha, arriba, adelante)
void cabOjo(inout vec3 c,inout float ru,inout vec3 n,mat3 M,vec3 ve){
 bool der=caP.w>8.5;vec3 d=normalize(caP.xyz),v=normalize(normalize(ve)*M);vec3 vf=vec3(v.x,v.y,-v.z);float t=ojT,se=ojU.y;vec2 g=ojMira(t,se,vf,_AT_*ojU.z);
 vec2 ab0=der?cabP.xy:cabP.zw;g.y+=clamp((ab0.x+ab0.y)*.5+.07,-.16,.16)*.85;g.y=mix(g.y,min(g.y,ab0.y+.47),.85); // en reposo el iris queda al centro de lo que abre el párpado: más arriba se veía blanco debajo, mirada perdida. Al mirar hacia arriba no se despega del párpado de abajo
 g.x+=der?-.035:.035;vec3 f=normalize(vec3(tan(g.x),tan(g.y),1.)),x=normalize(cross(vec3(0.,1.,0.),f)),y=cross(f,x);
 vec2 q=vec2(dot(d,x),dot(d,y))/_IR_;float fr=step(0.,dot(d,f)),r=length(q),li=1.-smoothstep(.9,1.08,r);
 q-=vec2(dot(vf,x),dot(vf,y))/max(dot(vf,f),.5)*.16*(1.-r*r)*li; // el iris está detrás de la córnea
 vec2 pb=der?cabP.xy:cabP.zw;float T=mix(pb.x,pb.y,caCi),cur=.20*d.x*d.x,al=T-cur-d.y,ab=d.y-pb.y-cur,so=(.30+.70*smoothstep(-.02,.30,al))*(.72+.28*smoothstep(-.02,.16,ab))*(1.-.45*smoothstep(.45,.95,abs(d.x)));
 float pu=.31+.05*sin(t*.7+se*20.)+.03*sin(t*1.9),e=cabE;
 vec3 bl=vec3(.60,.545,.51);float ve2=caN(d.xy*vec2(9.,34.)+7.*caN(d.xy*11.));bl=mix(bl,vec3(.66,.42,.37),smoothstep(.35,.9,abs(d.x))*(.35+.5*smoothstep(.55,.75,ve2)));
 vec3 ir=ojIris(q,pu,ojI*1.25,se,1.-smoothstep(.02,.09,e));c=mix(bl,ir,li*fr)*so;ru=.09;ojB=so;
 vec3 nn=normalize(vec3(d.x,d.y,-d.z)+(vec3(f.x,f.y,-f.z)*0.+vec3(x.x*q.x+y.x*q.y,x.y*q.x+y.y*q.y,0.))*.16*li*fr);n=normalize(M*nn);
}
// todo lo que no es piel de foto. Devuelve si ya está listo
bool cabResto(inout vec3 c,inout float ru,inout vec3 n,mat3 M,vec3 ve){
 float w=caP.w;if(w<3.5||w>9.5)return false;
 if(w<4.5){float a=smoothstep(.086,.060,caP.z);c=mix(ojP*vec3(.80,.52,.52),mix(vec3(.30,.075,.065),vec3(.085,.014,.012),smoothstep(.062,.028,caP.z)),a);ru=mix(.6,1.,a);trE=.1*(1.-a);} // el fondo no refleja: de costado se veía como una placa gris
 else if(w<5.5){if(cabPestana(caF)<.5)discard;c=caC*.35;ru=.7;}
 else if(w<6.5){float x=caP.x,ab=step(6.1,w),ax=abs(x),i1=mix(.0086,.0054,ab),i2=mix(.0152,.0114,ab),u=sign(x)*(ax<i1?ax/i1-.5:ax<i2?(ax-i1)/(i2-i1)-.5:fract((ax-i2)/.0074)-.5),k=abs(u)*2.,lj=smoothstep(.012,.029,ax),fl=caB.y+.0045,al=clamp(ab>.5?(fl-caP.y)/.0165:(caP.y-fl)/.0175,0.,1.),en=smoothstep(.44,.52,al+.13*k*k),fi=(ax>i1&&ax<i2?.045:.0)*(1.-ab)+.075*pow(k,7.);c=vec3(.96,.86,.73)*mix(mix(.5+.14*ab,.76,smoothstep(.0,.16,al)),1.,smoothstep(1.,mix(.82,.93,smoothstep(.0,.16,al)),k))*(1.-.24*k*k)*mix(vec3(.93,.95,.98),vec3(1.,.95,.86),smoothstep(.05,.5,al))*(1.-.85*lj)*mix(1.,.12,smoothstep(-.4,.1,trN.z)*(1.-.85*ab))*mix(vec3(1.),vec3(.30,.27,.235),ab)*mix(1.,.5,(1.-ab)*smoothstep(.10,.40,al))*mix(vec3(1.),vec3(.90,.82,.68),smoothstep(.25,.8,caA.z));c=mix(c,vec3(.52,.23,.21)*(1.-.8*lj),en)*mix(vec3(.16,.06,.055),vec3(1.),smoothstep(fi-.035,fi+.02,al));n=normalize(n+M*vec3(u*1.1*(1.-lj),0.,0.));ru=.35;trE=.12*(1.-lj);} // dos incisivos con la unión al medio (i1, i2: dónde termina cada uno, más angostos abajo); cada diente es redondo de lado a lado, con encía en su raíz y uniones que se abren hacia el filo; los de abajo, más apagados: les daba toda la luz y salían más blancos que los de arriba
 else if(w<7.5){float x=caP.x;c=vec3(.215,.082,.076)*mix(.10,1.,smoothstep(.050,.0705,caP.z+x*x*-22.))*(1.-.72*smoothstep(.005,.0185,abs(x)))*(1.-.22*exp(-x*x/1.2e-5))*(.88+.24*caN(caP.xz*1800.))*mix(.22,1.,smoothstep(caB.y-.0085,caB.y-.0025,caP.y));n=normalize(n+M*vec3(x*38.-.15*sign(x)*exp(-x*x/1.2e-5),0.,0.));ru=.55;trE=.05;} // redonda, con surco al medio y húmeda: lisa parecía una tabla
 else cabOjo(c,ru,n,M,ve);
 return true;}
`.replace("_RF_",CONFIG.caras.piel.foto.toFixed(4)).replace("_AT_",CONFIG.ojos.mira.ati.toFixed(3)).replace("_IR_",CONFIG.caras.iris.toFixed(3));

/* ---- las dos partes ---- */
// La cabeza va aparte del cuerpo, en dos mallas con los mismos puntos y huesos: piel (con el cuello) y resto (ojos, dientes, boca, pestañas).
// Cada una lleva su programa, corto. En uno solo con la ropa, Direct3D (Windows) no alcanzaba a armarlo y la tarjeta se caía: pantalla en blanco
function cabezaParte(g,id){
  const u=g.userData,c=u.cabeza;if(!c)return;const J=g.index.array,C=g.attributes.cvCara.array,L={cuerpo:[],piel:[],resto:[]},e=u.extras;let cr=e.cristal;
  for(let t=0;t<J.length;t+=3){const w=J[t]<c.desde?0:C[J[t]*4+3],q=!w?L.cuerpo:w<3.5||w>9.5?L.piel:L.resto;if(w&&cr!=null&&t<e.cristal)cr-=3;q.push(J[t],J[t+1],J[t+2]);}
  if(cr!=null)u.extras={...e,cristal:cr};const ix=a=>new THREE.BufferAttribute(new J.constructor(a),1);g.setIndex(ix(L.cuerpo));
  c.partes=["piel","resto"].map(k=>{const p=new THREE.BufferGeometry();for(const n in g.attributes)if(n!=="uv")p.setAttribute(n,g.attributes[n]);p.setIndex(ix(L[k]));p.boundingSphere=g.boundingSphere;p.userData={parte:k,huesos:u.huesos,img:u.img,mat:cabezaMat(g,id,k)};return p;});
}
function cabezaMat(g,id,k){
  const m=new THREE.MeshStandardMaterial({roughness:CONFIG.caras.piel.base,metalness:0,envMapIntensity:0.6}),piel=k==="piel",P=CONFIG.ojos.piel,E=TRAMA.espe[2].toFixed(3),po=TRAMA.poro;
  m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{trT:TRAMA.tex,cvBrillo:{value:0},cvBorde:{value:TRAMA.borde},cvRopa:{value:ROPA.neutra},cvTope:ROPA.tope,cvSat:ROPA.sat,cvCinta:ROPA.cinta},ojosDe(id),caraDe(id),cabezaDe(id,g));
    sh.vertexShader=OJOG_V+CARA_V+CAB_V+OJO_GLSL.replace("float ojB=0.;","")+TRAMA_V+sh.vertexShader.replace("#include <skinnormal_vertex>",`#include <skinnormal_vertex>
 trP=position;trN=normal;caP=cvCara;
 #ifdef USE_SKINNING
  trM=mat3(normalMatrix)*mat3(skinMatrix);
 #else
  trM=mat3(normalMatrix);
 #endif`+OJOG_V2).replace("#include <begin_vertex>",CARA_V2+CAB_V2);
    pielLuz(sh);
    const [a,b]=CARA_F.split("void caPiel("),ojos=OJOG_F.slice(0,OJOG_F.indexOf("// ¿está"));
    sh.fragmentShader="#define CABEZA\n"+(piel?"#define CAB_PIEL\n":"")+"varying vec3 trP,trN;varying mat3 trM;float trE=1.;\n"+PIEL_TONO+TRAMA_TEX+a+ojos+CAB_F+(piel?"void caPiel("+b:"")+carneLuz(sh.fragmentShader.replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\ncvVivo=1.;cabLee(-vViewPosition);\n"+(piel?`caPx=fwidth(caP.x)+fwidth(caP.y);
 {vec3 w=pow(abs(normalize(trN)),vec3(4.));w/=w.x+w.y+w.z;vec4 f=trama(trP/${po.toFixed(3)},w,4.),h=trama(trP/${(po*4.3).toFixed(3)}+.37,w,4.);roughnessFactor=clamp(roughnessFactor-f.w*.2-h.w*.12,.3,1.);
  normal=normalize(normal+trM*(f.xyz*.13+h.xyz*.09));trE=${E};cvCarne=${P.fuerza.toFixed(3)};cvGrasa=${P.grasa.toFixed(3)}*(.75+h.w);
  cabPiel(diffuseColor.rgb,normal,-vViewPosition);cvGrasa*=cabPe;caPiel(diffuseColor.rgb,roughnessFactor,normal,cvGrasa,ojP,trM);cvCarne*=.25+.75*cabPe;diffuseColor.rgb=pielTono(diffuseColor.rgb);}`:`trE=${E};if(cabResto(diffuseColor.rgb,roughnessFactor,normal,trM,vViewPosition)){if(caP.w<7.5)totalEmissiveRadiance=vec3(0.);cvCarne=ojB>0.||caP.w>4.5&&caP.w<6.5?0.:.2*(1.-ojB);}
 trE=mix(trE,1.,ojB);if(ojB<=0.)diffuseColor.rgb=pielTono(diffuseColor.rgb);`))
      .replace("vec3 totalDiffuse =","reflectedLight.directSpecular*=trE;reflectedLight.indirectSpecular*=trE;\nvec3 totalDiffuse =")).replace("vec3 totalDiffuse =",(piel?"reflectedLight.directSpecular*=.1+.9*smoothstep(-.8,-.15,normalize(trN).y);reflectedLight.directSpecular/=1.+1.4*max(reflectedLight.directSpecular.r,max(reflectedLight.directSpecular.g,reflectedLight.directSpecular.b)); // lo que mira al suelo no brilla (una luz de atrás dejaba blanco bajo el mentón) y la frente no destella como plástico\n":OJO_SUMA)+"vec3 totalDiffuse =");};
  m.customProgramCacheKey=()=>"cabeza "+k;return m;
}
// cuelga las dos partes del cuerpo K en su malla m; devuelve las mallas (peloViste, caras.js, las esconde de lejos)
function cabezaViste(K,m){
  return (m.geometry.userData.cabeza?.partes||[]).map(p=>{const h=new THREE.SkinnedMesh(p,p.userData.mat);h.bind(m.skeleton,m.bindMatrix);h.frustumCulled=false;h.castShadow=h.receiveShadow=true;h.userData.parte=p.userData.parte;ojosMalla(h,K);m.add(h);return h;});
}

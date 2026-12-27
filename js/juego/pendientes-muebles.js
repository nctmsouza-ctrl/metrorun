/* Metrorunners · js/juego/pendientes-muebles.js — tres muebles de «Lo pendiente» hechos aquí: los buzones de la pensión y la saca de correo sobre su cajón (Raúl), y el poste del desfibrilador (Teresa).
   Las piezas repetidas van fundidas en una sola malla. Medidas en metros, con la base en y=0 y el frente hacia +z.
   Solo dibujo. Script clásico: va después de pendientes-oficios.js, y se suma a su PO_MUEBLE. */
"use strict";
// varias geometrías ya puestas en su lugar, en una sola. uv(x, y, z): de qué parte del dibujo sale cada punto; sin él conservan el suyo
function pmJunta(L,uv){
  const P=[],N=[],U=[],I=[];for(const G of L){const b=P.length/3,p=G.attributes.position,n=G.attributes.normal,u=G.attributes.uv;
    for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));U.push(...(uv?uv(p.getX(i),p.getY(i),p.getZ(i)):[u.getX(i),u.getY(i)]));}
    if(G.index)for(let i=0;i<G.index.count;i++)I.push(b+G.index.getX(i));else for(let i=0;i<p.count;i++)I.push(b+i);}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g;
}
const pmEn=(G,x,y,z)=>G.translate(x,y,z);
const pmAzar=i=>{const v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v);};
// los sobres que asoman: papel viejo, cada uno con su dirección y su estampilla
const pmSobre=i=>plMat("sobre"+i%4,()=>pcCara(256,160,(c,w,h)=>{pcPapel(c,w,h,["#cdbf9d","#c3b592","#d2c7aa","#b7a988"][i%4]);c.fillStyle=["#58708a","#7a3a30","#5d6b48","#7a5f2e"][i%4];c.fillRect(w-52,14,38,46);c.strokeStyle="rgba(40,30,20,.55)";c.lineWidth=2;c.beginPath();c.arc(w-62,46,24,0,6.3);c.stroke();c.fillStyle="rgba(34,38,70,.75)";for(let k=0;k<3;k++)c.fillRect(36,74+k*20,120-k*22-i%3*9,4);},{roughness:0.95}));
/* ---- los buzones: 28 puertas de fierro pintado, con el número y el apellido de cada pieza ---- */
const PM_BUZ={W:1.54,Y0:0.78,Y1:1.9,F:-0.06,B:-0.28,C:7,R:4,abre:4+7,llenas:[2,9,17,20,24]}; // F y B: el frente y la espalda · abre: la puerta abierta, donde va la carta · llenas: con sobres atascados
const PM_GENTE=["Soto","Vera","Huaiquil","Rojas","","Paredes","Núñez","Cid","Araya","Morales","","","Tapia","Leal","Pino","Curín","Vega","Lagos","","Bravo","Salas","Mella","Ortiz","","Farías","Reyes","Jara","Poblete"];
function pmBuzones(g){
  const {W,Y0,Y1,F,B,C,R,abre,llenas}=PM_BUZ,cw=(W-0.05)/C,ch=(Y1-Y0-0.05)/R,cx=i=>-W/2+0.025+cw*(i%C+0.5),cy=i=>Y1-0.025-ch*((i/C|0)+0.5),pw=cw-0.014,ph=ch-0.014;
  const caj=pcMat(0x6b776f,0.62,0.15),osc=pcMat(0x39403b,0.95),ac=pcMat(0x8f918b,0.42,0.75);
  // el mueble: el marco, el fondo y los tabiques
  const M=[],caja=(L,w,h,d,x,y,z)=>L.push(pmEn(cajaBisel(w,h,d),x,y,z));const d=F-B,zm=(F+B)/2;
  for(const s of [-1,1]){caja(M,0.025,Y1-Y0,d,s*(W/2-0.0125),(Y0+Y1)/2,zm);caja(M,W+0.03,0.025,d+0.03,0,s>0?Y1-0.0125:Y0+0.0125,zm+0.01);}
  for(let i=1;i<C;i++)caja(M,0.014,Y1-Y0-0.04,d-0.004,-W/2+0.025+cw*i,(Y0+Y1)/2,zm-0.002);for(let j=1;j<R;j++)caja(M,W-0.04,0.014,d-0.004,0,Y1-0.025-ch*j,zm-0.002);
  pcPone(g,pmJunta(M),caj,0,0,0);pcCaja(g,W-0.02,Y1-Y0-0.02,0.008,0,(Y0+Y1)/2,B+0.004,osc);
  // las puertas, con todo su frente en un solo dibujo
  const pint=plMat("buzones",()=>pcCara(1792,1303,(c,w,h)=>{
    const K=w/W,X=x=>(x+W/2)*K,Y=y=>(Y1-y)*K;c.fillStyle="#9aa99c";c.fillRect(0,0,w,h);
    for(let i=0;i<9000;i++){c.fillStyle=i%2?"rgba(20,26,22,.07)":"rgba(214,224,210,.05)";c.fillRect((i*97.3)%w,(i*61.7)%h,2+i%4,1+i%2);}
    for(let i=0;i<C*R;i++){const x=X(cx(i)),y=Y(cy(i)),a=pw*K/2,b=ph*K/2,r=k=>pmAzar(i*9+k);
      c.fillStyle=`rgba(${r(1)<0.5?"18,24,20":"196,206,186"},${0.04+r(2)*0.1})`;c.fillRect(x-a,y-b,a*2,b*2); // cada una envejeció a su manera
      const q=c.createLinearGradient(0,y-b,0,y+b);q.addColorStop(0,"rgba(12,14,12,.3)");q.addColorStop(0.2,"rgba(12,14,12,0)");q.addColorStop(0.8,"rgba(12,14,12,0)");q.addColorStop(1,"rgba(12,14,12,.36)");c.fillStyle=q;c.fillRect(x-a,y-b,a*2,b*2);
      // la pintura saltada en los cantos y alrededor de la chapa, con el óxido que corre
      for(let k=0;k<26;k++){const t=r(k+10)*6.283,l=Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t))),px=x+Math.cos(t)/l*a*(0.93+r(k+50)*0.07),py=y+Math.sin(t)/l*b*(0.93+r(k+50)*0.07),n=2+r(k+90)*7;c.fillStyle=k%3?"rgba(92,54,32,.75)":"rgba(150,152,142,.7)";c.beginPath();c.ellipse(px,py,n,n*0.6,t,0,6.3);c.fill();}
      if(r(4)<0.55){const u=x+(r(5)-0.5)*a*1.5,s=c.createLinearGradient(0,y-b*0.2,0,y+b);s.addColorStop(0,"rgba(104,58,30,.5)");s.addColorStop(1,"rgba(104,58,30,0)");c.fillStyle=s;c.fillRect(u,y-b*0.2,3+r(6)*5,b*1.1);}
      c.fillStyle="#0b0d0c";c.fillRect(x-a*0.68,y-b*0.6,a*1.36,b*0.14); // la ranura
      // la tarjeta: número y apellido; algunas quedaron sin nadie
      const nom=PM_GENTE[i];c.save();c.translate(x-a*0.16,y+b*0.32);if(nom){c.rotate((r(7)-0.5)*0.05);c.fillStyle=["#c9bd9c","#bfb18e","#d0c6aa"][i%3];c.fillRect(-a*0.55,-b*0.2,a*1.1,b*0.4);c.textAlign="center";pcLetra(c,String(i+1),-a*0.38,b*0.11,36,"#6e2a22",PC_IMP);pcLetra(c,nom,a*0.13,b*0.1,36,"#22242c",undefined,a*0.76);}
      else{c.fillStyle="#2c332f";c.fillRect(-a*0.55,-b*0.2,a*1.1,b*0.4);c.fillStyle="rgba(200,190,160,.5)";c.fillRect(-a*0.55,-b*0.2,a*0.2,b*0.16);}c.restore();}
  },{roughness:0.6,metalness:0.12})),uv=(x,y)=>[x/W+0.5,(y-Y0)/(Y1-Y0)],D=[],A=[];
  for(let i=0;i<C*R;i++){const x=cx(i),y=cy(i);if(i===abre)continue;caja(D,pw,ph,0.012,x,y,F+0.004);
    const o=cajaBisel(pw*0.74,0.03,0.005);o.rotateX(llenas.includes(i)?-0.9:-0.18);A.push(pmEn(o,x,y+ph*0.33,F+(llenas.includes(i)?0.022:0.014))); // la tapa de la ranura
    for(const s of [-1,1]){caja(A,pw*0.6,0.004,0.005,x-pw*0.08,y-ph*0.16+s*ph*0.115,F+0.011);caja(A,0.004,ph*0.24,0.005,x-pw*0.08+s*pw*0.3,y-ph*0.16,F+0.011);} // el marco de la tarjeta
    const k=new THREE.CylinderGeometry(0.0095,0.0105,0.009,14);k.rotateX(1.5708);A.push(pmEn(k,x+pw*0.36,y-ph*0.16,F+0.013));}
  pcPone(g,pmJunta(D,uv),pint,0,0,0);pcPone(g,pmJunta(A),ac,0,0,0);
  // lo que no se alcanzó a retirar
  llenas.forEach((i,n)=>{for(let k=0;k<2+n%2;k++){const o=pcPone(g,new THREE.BoxGeometry(0.13,0.002,0.09),pmSobre(i+k),cx(i)+(k-0.5)*0.008,cy(i)+ph*0.27+k*0.005,F+0.03+k*0.006,0.35+k*0.05,(pmAzar(i+k)-0.5)*0.14,0);o.castShadow=false;}});
  // la que abrieron: la puerta girada hacia afuera, con su dibujo, y dos cartas más adentro
  {const x=cx(abre),y=cy(abre),H=new THREE.Group();H.position.set(x-pw/2,y,F+0.004);H.rotation.y=-1.95;g.add(H);const q=pmJunta([pmEn(cajaBisel(pw,ph,0.012),x,y,0)],uv).translate(-x+pw/2,-y,0);pcPone(H,q,pint,0,0,0);
    for(let k=0;k<3;k++)pcCaja(g,0.15,0.0025,0.1,x-0.006+k*0.006,y-ph/2+0.004+k*0.004,F-0.09,pmSobre(k),0,0.12-k*0.13,0);}
}
/* ---- la saca de correo, a medio llenar, al lado del cajón donde Raúl ordenaba ---- */
function pmSaca(g){
  const m=pcMat(0x8d6b45,0.88),cl=pcMat(0x8f918b,0.4,0.8);ecSombra(g,0.62,0.42);
  // el cajón: tablas con luz entre medio y las cuatro esquinas por dentro
  for(const s of [-1,1]){for(let j=0;j<4;j++){pcCaja(g,0.6,0.092,0.014,0,0.06+j*0.105,s*0.188,m);pcCaja(g,0.014,0.092,0.362,s*0.293,0.06+j*0.105,0,m);}for(const t of [-1,1]){pcCaja(g,0.034,0.42,0.034,s*0.268,0.215,t*0.163,m);for(let j=0;j<4;j++)pcTubo(g,0.0045,0.003,s*0.268,0.06+j*0.105,t*0.1955,cl,1.5708,0,0,8);}}
  for(let i=0;i<4;i++)pcCaja(g,0.62,0.016,0.093,0,0.438,-0.147+i*0.098,m);
  // la saca: lona gruesa, vencida hacia un lado, con la boca abierta
  const S=poGrupo(g,0.62,0,0.02,-0.12);ecSombra(S,0.44,0.4);const n=64,l=34,G=new THREE.PlaneGeometry(1,1,n,l),V=G.attributes.position,Q=G.attributes.uv;
  for(let i=0;i<V.count;i++){const u=(i%(n+1))/n,v=(i/(n+1)|0)/l,a=u*6.2832,b=Math.sin(Math.min(1,v*7)*1.5708),bo=Math.max(0,v-0.8)/0.2;
    const pl=Math.sin(a*7+Math.sin(v*6+a)*1.6)*0.011*v+Math.sin(a*3+v*9)*0.012+Math.sin(v*17+Math.sin(a*2)*2.2)*0.008*(1-bo*0.6),r=(0.205-v*0.03-Math.sin(Math.max(0,v-0.5)*3.6)*0.02+bo*0.035)*b+pl*b;
    V.setXYZ(i,Math.cos(a)*r+v*v*0.05,v*0.6-Math.sin(a+0.7)*0.035*v*v-(1-b)*0,Math.sin(a)*r*0.88);Q.setXY(i,1-u,v);}
  G.computeVertexNormals();{const N=G.attributes.normal;for(let j=0;j<=l;j++){const p=j*(n+1),q=p+n,x=N.getX(p)+N.getX(q),y=N.getY(p)+N.getY(q),z=N.getZ(p)+N.getZ(q),k=Math.hypot(x,y,z)||1;N.setXYZ(p,x/k,y/k,z/k);N.setXYZ(q,x/k,y/k,z/k);}} // sin costura a la vista
  pcPone(S,G,plMat("saca",()=>pcCara(1024,512,(c,w,h)=>{c.fillStyle="#877b5e";c.fillRect(0,0,w,h);for(let y=0;y<h;y+=3){c.fillStyle=y%2?"rgba(40,32,18,.1)":"rgba(250,240,210,.05)";c.fillRect(0,y,w,1);}for(let x=0;x<w;x+=3){c.fillStyle=x%2?"rgba(40,32,18,.09)":"rgba(250,240,210,.05)";c.fillRect(x,0,1,h);}
    for(const [x,y,r,k] of [[180,440,160,.4],[620,470,190,.42],[900,430,130,.34],[420,180,120,.16],[790,210,90,.18]]){const q=c.createRadialGradient(x,y,4,x,y,r);q.addColorStop(0,`rgba(48,36,20,${k})`);q.addColorStop(1,"rgba(48,36,20,0)");c.fillStyle=q;c.fillRect(0,0,w,h);}
    c.fillStyle="rgba(64,34,26,.8)";c.fillRect(0,40,w,16);c.textAlign="center";for(const x of [256,768]){pcLetra(c,"CORREO",x,250,76,"rgba(44,36,28,.72)",PC_IMP);pcLetra(c,"SECTOR SUR",x,300,34,"rgba(44,36,28,.62)",PC_IMP);}for(let i=0;i<700;i++){c.fillStyle="rgba(135,123,94,.8)";c.fillRect(140+(i*37.7)%760,190+(i*23.3)%116,3,2);}},{roughness:1,side:THREE.DoubleSide})),0,0,0);
  // adentro, lo que quedó sin repartir
  for(let i=0;i<15;i++){const a=i*2.4,r=0.03+(i%5)*0.026;pcPone(S,new THREE.BoxGeometry(0.17,0.105,0.003),pmSobre(i),0.045+Math.cos(a)*r,0.5+(i%4)*0.028,Math.sin(a)*r,-0.3+pmAzar(i)*0.6,a*0.7,(pmAzar(i+40)-0.5)*0.9);}
}
/* ---- el poste del desfibrilador público: la caja abierta a la altura de la mano, con su letrero ---- */
function pmPoste(g){
  const b=pcMat(0xa9a797,0.6,0.1),v=pcMat(0x2f6046,0.6,0.1),n=pcMat(0x1d2021,0.7),a=pcMat(0x8f918b,0.4,0.8),W=0.42,D=0.32,Y=0.94,H=0.34;ecSombra(g,0.44,0.36);
  pcCaja(g,0.42,0.022,0.34,0,0.011,0,n);pcCaja(g,0.13,Y-0.02,0.075,0,Y/2,-0.05,b);for(const s of [-1,1])for(const t of [-1,1])pcTubo(g,0.011,0.008,s*0.17,0.026,t*0.13,a,0,0,0,6);
  // la caja, con el fondo verde y el borde de goma
  pcCaja(g,W,0.016,D,0,Y+0.008,0,b);pcCaja(g,W,0.016,D,0,Y+H-0.008,0,b);for(const s of [-1,1])pcCaja(g,0.016,H,D,s*(W/2-0.008),Y+H/2,0,b);pcCaja(g,W-0.02,H-0.02,0.01,0,Y+H/2,-D/2+0.006,v);
  for(const s of [-1,1]){pcCaja(g,W-0.03,0.008,0.008,0,Y+H/2+s*(H/2-0.02),D/2-0.002,n);pcCaja(g,0.008,H-0.04,0.008,s*(W/2-0.02),Y+H/2,D/2-0.002,n);}
  // la puerta, abierta de par en par: marco y vidrio rayado
  const P=poGrupo(g,-W/2,Y+H/2,D/2+0.004,-1.9);for(const s of [-1,1]){pcCaja(P,W,0.032,0.014,W/2,s*(H/2-0.016),0,b);pcCaja(P,0.032,H,0.014,W/2+s*(W/2-0.016),0,0,b);pcTubo(g,0.007,0.05,-W/2-0.003,Y+H/2+s*0.1,D/2+0.004,a);}
  pcPone(P,new THREE.BoxGeometry(W-0.05,H-0.05,0.004),poVidrio(),W/2,0,0).castShadow=false;pcCaja(P,0.014,0.07,0.02,W-0.016,0,0.014,a);
  // el letrero, de pie sobre la caja
  const L=pcCara(620,400,(c,w,h)=>{c.fillStyle="#1f7a4c";c.fillRect(0,0,w,h);c.strokeStyle="#efe9d6";c.lineWidth=9;c.strokeRect(14,14,w-28,h-28);
    c.fillStyle="#efe9d6";c.beginPath();c.moveTo(310,262);c.bezierCurveTo(130,150,215,20,310,104);c.bezierCurveTo(405,20,490,150,310,262);c.fill();c.fillStyle="#1f7a4c";c.beginPath();[[330,72],[270,164],[308,164],[284,240],[356,140],[316,140]].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.fill();
    c.textAlign="center";pcLetra(c,"DESFIBRILADOR",w/2,342,68,"#efe9d6",PC_IMP);for(let i=0;i<240;i++){c.fillStyle=i%3?"rgba(20,30,24,.22)":"rgba(150,120,80,.24)";c.fillRect((i*137.3)%w,(i*i*7.1)%h,2+i%9,1+i%4);}const q=c.createLinearGradient(0,h*0.55,0,h);q.addColorStop(0,"rgba(40,30,18,0)");q.addColorStop(1,"rgba(40,30,18,.18)");c.fillStyle=q;c.fillRect(0,0,w,h);},{roughness:0.65});
  pcCaja(g,0.41,0.27,0.012,0,Y+H+0.14,-0.06,b);pcPlano(g,0.395,0.255,0,Y+H+0.14,-0.0533,L,0);
}
Object.assign(PO_MUEBLE,{buzones:pmBuzones,saca:pmSaca,poste:pmPoste});

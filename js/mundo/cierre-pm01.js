/* Metrorunners · js/mundo/cierre-pm01.js — la entrada de PM-01 en la calle: la escalera del tercer acceso, cerrada por la guardia. Arriba, un portón que
   corre solo cuando llega alguien; alrededor, planchas, malla y concertina; abajo, la compuerta blindada por donde se entra (js/mundo/metro-real.js sigue adentro).
   Ninguna Pesadilla ni jefe pisa el recinto: para ellos es un bloque entero (qMob, en vez de qBoxes) y, si algo los deja adentro, cierreEcha los saca.
   Vale igual jugando solo y en el servidor. En la escena chica no existe. Script clásico: va después de maipu-plaza-metro-accesos.js. */
"use strict";
const CIERRE={
  on:false,cajas:[],sacos:[],hoja:null,abre:0,
  P:[[65.9,-58.2],[69.6,-58.2],[66.2,-73.2],[69.3,-80],[62.6,-83.5],[62.6,-74]],x0:62.6,x1:69.6,z0:-83.5,z1:-58.2, // el recinto: escalera y foso
  porton:{x:67.9,y:-2.35,z:-57.6},          // afuera, frente al portón: lo que marcan el mapa y la luz
  boca:{x:64.7,y:-6.85,z:-77.2,r:2.8},      // al pie, frente a la compuerta: desde aquí se entra
  sale:[64.9,-6.83,-77.2,Math.PI*1.12]      // dónde se aparece al salir, mirando a la escalera
};
if(!HONDO)Object.assign(CIERRE,{boca:{x:44,y:0,z:-52.4,r:3.4},sale:[44,0.02,-52.4,Math.PI]}); // la escena chica es plana: se baja por una escotilla
const cierreDentro=(x,z)=>CIERRE.on&&x>CIERRE.x0&&x<CIERRE.x1&&z>CIERRE.z0&&z<CIERRE.z1&&pzDentro(CIERRE.P,x,z);
// lo que choca a una Pesadilla: lo de todos, más el recinto entero
function qMob(x0,x1,z0,z1){
  const L=qBoxes(x0,x1,z0,z1);
  if(!CIERRE.on||x1<CIERRE.x0||x0>CIERRE.x1||z1<CIERRE.z0||z0>CIERRE.z1)return L;
  const q=CIERRE.cajas.filter(b=>b.x1>x0&&b.x0<x1&&b.z1>z0&&b.z0<z1);return q.length?L.concat(q):L;
}
// un salto o un empujón la dejó adentro: vuelve al borde más cercano
function cierreEcha(e){
  if(!cierreDentro(e.x,e.z))return false;
  const P=CIERRE.P,m=e.r+0.35;let d=1e9,x=e.x,z=e.z;
  P.forEach(([ax,az],i)=>{const [bx,bz]=P[(i+1)%P.length],vx=bx-ax,vz=bz-az,l=Math.hypot(vx,vz),k=clamp(((e.x-ax)*vx+(e.z-az)*vz)/(l*l),0,1),px=ax+vx*k,pz=az+vz*k,q=Math.hypot(px-e.x,pz-e.z);
    if(q>=d)return;const s=pzDentro(P,px+vz/l*0.05,pz-vx/l*0.05)?-1:1;d=q;x=px+vz/l*s*m;z=pz-vx/l*s*m;});
  e.x=x;e.z=z;e.y=groundYAt(x,z,1);e.vy=0;e.kx=e.kz=0;return true;
}
/* ================= lo construido ================= */
const CIE={PLA:0x5f5a50,PLA2:0x6d5a45,PLA3:0x4c5558,FIE:0x4a4e50,ALA:0x7c8082,MAD:0x5c4a36,LON:0x6b634f};
// un tramo de cierre entre a y b, con el pie en ya..yb (tono: más oscura donde pega la linterna): postes, planchas acanaladas, malla de fierro y concertina arriba
function cierreTramo(a,b,ya,yb,h,R,tono=1){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),n=Math.max(1,Math.round(L/1.5)),en=(t,y)=>[lerp(a[0],b[0],t),lerp(ya,yb,t)+y,lerp(a[1],b[1],t)];
  for(let i=0;i<=n;i++){const p=en(i/n,-0.3);pzCaja("PZ_MET",p[0],p[1],p[2],0.08,h+0.55,0.08,yaw,CIE.FIE);}
  for(let i=0;i<n;i++){const p=en((i+0.5)/n,0),w=L/n,k=R(),pend=Math.atan2(yb-ya,L);
    if(k<0.72){ // plancha, con sus canales
      const c=dimc([CIE.PLA,CIE.PLA2,CIE.PLA3][R()*3|0],(0.8+R()*0.35)*tono),t=(R()-0.5)*0.05;pzCaja("PZ_MET",p[0],p[1]-0.12,p[2],w-0.06,h*(0.86+R()*0.14),0.03,yaw,c,{rol:t+pend*0.4});
      for(let u=-w/2+0.16;u<w/2-0.1;u+=0.24)pzCaja("PZ_MET",p[0]+Math.cos(yaw)*u,p[1]-0.1,p[2]-Math.sin(yaw)*u,0.05,h*0.84,0.07,yaw,dimc(c,0.86),{sinBase:true});
      if(R()<0.4)pzCaja("PZ_MET",p[0],p[1]+h*0.35,p[2],w*0.6,0.5,0.09,yaw,dimc(CIE.PLA2,0.7+R()*0.4),{rol:(R()-0.5)*0.12}); // parche
    }else{for(let y=0.1;y<h;y+=0.2)pzBarra("PZ_MET",en(i/n,y),en((i+1)/n,y),0.009,CIE.ALA);for(let u=0;u<=1;u+=0.125)pzBarra("PZ_MET",en((i+u)/n,0),en((i+u)/n,h),0.009,CIE.ALA);}
  }
  for(const y of [0.25,h-0.08])pzBarra("PZ_MET",en(0,y),en(1,y),0.03,CIE.FIE);
  // concertina: vueltas de alambre sobre el borde, algo vencidas y ninguna igual, con sus púas atravesadas
  const v=Math.round(L*2.3),r=0.24,V=26,W=x=>Math.sin(x*1.7)*0.5+Math.sin(x*4.3+2)*0.3;let q=null;if(!SIN_DIBUJO)for(let i=0;i<=v*V;i++){
    const g=i/V*6.2832,k=i/V,R1=r*(1+0.14*W(k)),c=en(clamp(i/(v*V)+0.012*Math.sin(g+W(k)),0,1),h+0.23-0.05*Math.abs(W(k*0.4))+Math.sin(g)*R1),s=Math.cos(g)*R1,p=[c[0]+Math.sin(yaw)*s,c[1],c[2]+Math.cos(yaw)*s];if(q)pzBarra("PZ_MET",q,p,0.0045,CIE.ALA,3);q=p;
    if(i%3===0){const e=0.026,a=g+0.8,x=Math.sin(yaw),z=Math.cos(yaw);for(const o of [a,a+1.57]){const d=[x*Math.cos(o)*e+z*e*0.5,Math.sin(o)*e,z*Math.cos(o)*e-x*e*0.5];pzBarra("PZ_MET",[p[0]-d[0],p[1]-d[1],p[2]-d[2]],[p[0]+d[0],p[1]+d[1],p[2]+d[2]],0.0032,0x9a9c98,3);}}}
  // choque, en trozos cortos porque va en diagonal
  const m=Math.ceil(L/0.45);for(let i=0;i<m;i++){const p=en((i+0.5)/m,0),d=L/m;addBox(p[0],p[1]-0.5,p[2],Math.max(0.2,Math.abs(b[0]-a[0])/m+0.05),h+0.6,Math.max(0.2,Math.min(d,Math.abs(b[1]-a[1])/m+0.05)),"b");}
}
// recién afuera y de espaldas a la compuerta no se ofrece entrar: se va saliendo. Después sí, también de espaldas, por si se llega retrocediendo
function cierreOfrece(){
  const s=typeof ciclo!=="undefined"&&ciclo.fuera&&ciclo.salida,C=CIERRE.boca;if(!s||!((s.t||0)<CONFIG.volver.racha.sale))return true;
  return (C.x-1.7-st.x)*-Math.sin(cam.yaw)+(C.z-st.z)*-Math.cos(cam.yaw)>0;
}
function cierreSacos(x,z,y,yaw,n,alto){ // un parapeto: dos corridas del mismo modelo de PM-01, la de arriba dada vuelta
  const w=n*0.52,c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw)),k=w*1.12/2;addBox(x,y,z,Math.max(0.32,w*c),alto*0.18,Math.max(0.32,w*s),"b");
  CIERRE.sacos.push([x,z,y,yaw,k,alto*0.18/2]);
}
function cierreInstalar(){ // los sacos, cuando los modelos ya se pueden abrir (al crear las escenas)
  if(!hasModel("prop_sacos"))return;const [g,limpio]=muebleGLB("prop_sacos"),m=limpio.clone(),G=new THREE.Group();m.color.setHex(0xb0a284);G.name="sacos"; // afuera juntan tierra
  for(const [x,z,y,yaw,k,h] of CIERRE.sacos)for(const v of [0,1]){const o=new THREE.Mesh(g,m),q=yaw+(v?-0.06:Math.PI+0.03);o.scale.set(k*(1-v*0.08),h/0.6,k);o.rotation.y=q;o.position.set(x-Math.sin(q)*0.196*k,y+v*h*0.96,z-Math.cos(q)*0.196*k);o.castShadow=o.receiveShadow=true;G.add(o);}
  juntarGrupo(G,[],true);scene.add(G);
}
// la compuerta: dos hojas de plancha soldada en la boca del foso, que mira al oriente
function cierreCompuerta(R){
  const Y=PZM.YM,x=62.98,z=-77.2,g=Math.PI/2;
  for(const s of [-1,1]){const c=z+s*0.8;
    pzCaja("PZ_MET",x,Y,c,1.56,2.7,0.12,g,0x4b5452);
    for(const y of [0.05,0.9,1.75,2.52])pzCaja("PZ_MET",x+0.08,Y+y,c,1.5,0.14,0.06,g,0x3b4241);
    for(const u of [-0.7,0.7])pzCaja("PZ_MET",x+0.08,Y,c+u,0.12,2.7,0.07,g,0x3b4241);
    pzBarra("PZ_MET",[x+0.1,Y+0.2,c-0.62],[x+0.1,Y+0.88,c+0.62],0.03,0x343a39);pzBarra("PZ_MET",[x+0.1,Y+1.05,c+0.62],[x+0.1,Y+1.72,c-0.62],0.03,0x343a39);
    for(let i=0;i<4;i++)pzCaja("PZ_MET",x+0.13,Y+2.02,c-0.45+i*0.3,0.17,0.12,0.02,g,i%2?0x8a7328:0x1c1d1c,{rol:0.5,sinBase:true}); // franja de peligro gastada
  }
  pzCaja("PZ_MET",x+0.12,Y+1.5,z+0.62,0.42,0.14,0.05,g,0x15191a);                                             // mirilla
  pzBarra("PZ_MET",[x+0.2,Y+1.12,z-0.34],[x+0.2,Y+1.12,z+0.34],0.035,0x6d7478,8);                              // tranca
  // a los lados, la boca tapiada con planchas y sacos
  for(const [a,b] of [[-75.5,-74.45],[-79.95,-78.9]]){pzCaja("PZ_MET",x-0.04,Y,(a+b)/2,b-a+0.12,2.75,0.06,g,CIE.PLA2);for(let u=a+0.12;u<b;u+=0.22)pzCaja("PZ_MET",x,Y,u,0.05,2.7,0.06,g,dimc(CIE.PLA2,0.82));}
  cierreSacos(63.75,-74.75,Y,0.15,2,4);cierreSacos(63.8,-80.2,Y,-0.1,3,4);
  // lámpara de jaula sobre el dintel, con su cable
  pzCaja("PZ_MET",x+0.22,Y+2.98,z,0.3,0.12,0.24,g,0x33383a);pzCaja("E",x+0.24,Y+2.86,z,0.2,0.12,0.14,g,0xffd9a0);pzBarra("PZ_MET",[x+0.1,Y+3.05,z],[62.8,Y+4.6,-74.3],0.012,0x17191a);
  lightAt(0xffc98a,x+1.3,Y+2.6,z,0.85);
}
// techo a medias sobre el foso: tijerales de poniente a oriente y planchas de zinc, con huecos por donde entra la luz
function cierreTecho(R){
  const xe=z=>z<-73.2?lerp(69.25,66.1,clamp((z+80)/6.8,0,1)):66.1,y0=2.05,y1=0.2;
  for(let i=0;i<5;i++){const z=-82+i*2.1,b=xe(z)+0.1;pzBarra("PZ_MET",[62.6,y0,z],[b,y1,z],0.05,CIE.FIE);pzBarra("PZ_MET",[62.6,y0-0.3,z],[b,y1-0.1,z],0.03,CIE.FIE);
    if(i===4)continue;for(let k=0;k<5;k++){if(R()<0.26)continue;const u0=k/5,u1=(k+1.06)/5,e=(xe(z)+xe(z+2.1))/2,A=[lerp(62.5,e,u0),lerp(y0,y1,u0)+0.07],B=[lerp(62.5,e,u1),lerp(y0,y1,u1)+0.07],c=dimc([0x6a6e6e,CIE.PLA2,CIE.PLA][R()*3|0],0.8+R()*0.3);
      pzCaja("PZ_MET",(A[0]+B[0])/2,(A[1]+B[1])/2,z+1.05,Math.hypot(B[0]-A[0],B[1]-A[1]),0.03,2.2,0,c,{rol:Math.atan2(B[1]-A[1],B[0]-A[0])});}}
}
// la hoja que corre: una sola malla
function cierreHoja(){
  const pos=[],nor=[],uv=[],caja=(x,y,z,w,h,d)=>{const g=new THREE.BoxGeometry(w,h,d).translate(x,y+h/2,z).toNonIndexed();pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);uv.push(...g.attributes.uv.array);};
  caja(0,0.08,0,2.1,2.35,0.03);for(let u=-0.92;u<1;u+=0.23)caja(u,0.1,0.02,0.05,2.3,0.07);
  for(const y of [0.05,1.2,2.38])caja(0,y,0.06,2.16,0.1,0.07);for(const u of [-1.03,1.03])caja(u,0.05,0.06,0.1,2.43,0.07);
  for(const u of [-0.75,0.75]){const g=new THREE.CylinderGeometry(0.07,0.07,0.05,10).rotateX(Math.PI/2).translate(u,0.03,0.06).toNonIndexed();pos.push(...g.attributes.position.array);nor.push(...g.attributes.normal.array);uv.push(...g.attributes.uv.array);}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x59605e,roughness:0.82,metalness:0.35}));m.position.set(67.9,PZM.YE,-58.02);m.castShadow=m.receiveShadow=true;scene.add(m);CIERRE.hoja=m;
}
// se abre con cualquiera de la partida cerca. No choca: nunca deja a alguien apretado, y a las Pesadillas las para el recinto
function cierreMueve(dt){
  const m=CIERRE.hoja;if(!m)return;const C=CIERRE.porton,cerca=p=>Math.abs(p.y-C.y)<4&&Math.hypot(p.x-C.x,p.z-C.z)<5.5;
  const va=cerca(st)||[...otros.values()].some(o=>!o.s.pm&&cerca(o.pos))?1:0,a=CIERRE.abre;
  if(va!==CIERRE.va){CIERRE.va=va;const d=Math.hypot(st.x-C.x,st.z-C.z);if(d<25&&started)sfx("compuerta",{v:0.7*(1-d/25),en:{x:C.x,y:C.y,z:C.z}});}
  CIERRE.abre=clamp(a+(va?3.2:-1.6)*dt,0,1);if(a!==CIERRE.abre)m.position.x=67.9+2.15*suave(CIERRE.abre);
}
// donde se junta el agua, a un lado del portón: palos y muebles que chocan. La lona y el agua, en js/juego/acopio-vista.js
function cierreAcopio(){
  if(!CIERRE.on)return;const C=CONFIG.volver.acopio,Y=PZM.YE;for(const [x,z,h] of C.palos)pzChoca(x,Y,z,0.12,h,0.12);{const {sitio:[x,z],piso,alto}=CONFIG.volver.camino;pzChoca(x,piso,z,0.14,alto,0.14);}
  for(const [n,x,z,g] of C.muebles){const [w,h,d]=ECA_M[n],c=Math.abs(Math.cos(g)),s=Math.abs(Math.sin(g));pzChoca(x,Y,z,2*(c*w+s*d)*0.94,h,2*(s*w+c*d)*0.94);if(!SIN_DIBUJO)escMete(n,x,Y,z,g,1);}
}
function cierrePM01(){
  const C=CIERRE,Y=PZM.Y,YE=PZM.YE,R=aRand(5801);C.on=true;
  // el recinto, en franjas de medio metro: solo lo ven las Pesadillas
  for(let z=C.z0;z<C.z1;z+=0.5){let a=null;for(let x=C.x0;x<=C.x1+0.2;x+=0.2){const d=pzDentro(C.P,x+0.1,z+0.25);if(d&&a===null)a=x;else if(!d&&a!==null){C.cajas.push({x0:a,x1:x,y0:-9,y1:9,z0:z,z1:Math.min(z+0.5,C.z1),tag:"b"});a=null;}}}
  // alrededor: norte y poniente en la terraza, poniente por el murete, oriente por el borde de la explanada
  cierreTramo([62.65,-83.25],[69.15,-80.05],Y,Y,2.2,R);cierreTramo([62.6,-83.25],[62.62,-74],Y,Y,2.2,R);
  for(let i=0;i<5;i++){const z=-74+i*3.1,f=q=>[pzMuretX(q)-0.12,q];cierreTramo(f(z),f(z+3.1),pzMuretY(z)+0.15,pzMuretY(z+3.1)+0.15,2.3,R);}
  cierreTramo([69.25,-80],[66.12,-73.2],-2.02,-2.02,2.3,R);cierreTramo([66.12,-73.2],[69.58,-58.4],-2.02,-2.02,2.3,R,0.7);
  // el frente: dos paños fijos, el riel y la hoja
  cierreTramo([65.9,-58.3],[66.85,-58.3],YE,YE,2.45,R);cierreTramo([68.95,-58.3],[69.6,-58.3],YE,YE,2.45,R,0.42);
  for(const x of [66.85,68.95])pzCaja("PZ_MET",x,YE,-58.2,0.14,2.9,0.14,0,CIE.FIE);pzCaja("PZ_MET",69,YE+2.52,-58.1,4.4,0.1,0.1,0,CIE.FIE);pzCaja("PZ_MET",69,YE+0.03,-58,4.4,0.03,0.09,0,0x33383a);
  pzCaja("PZ_MET",71.15,YE,-58.1,0.1,2.6,0.1,0,CIE.FIE);addBox(71.15,YE,-58.1,0.12,2.6,0.12,"b");
  for(const x of [67.79,68.01])pzCaja("PZ_MET",x,YE+2.6,-58.13,0.03,0.17,0.05,0,0x33383a,{sinBase:true}); // las patas de la lámpara, sobre el riel
  pzCaja("PZ_MET",67.9,YE+2.75,-58.1,0.34,0.14,0.26,0,0x33383a);pzCaja("E",67.9,YE+2.66,-58.02,0.22,0.09,0.16,0,0xffd9a0);lightAt(0xffc98a,67.9,YE+2.3,-57.2,0.7);
  cierreSacos(65.2+1.05,-57.2,YE,0.2,2,4);cierreSacos(70.4,-56.6,YE,-0.25,3,4);
  // el puesto de guardia, detrás de los sacos: un techito de zinc apoyado en el paño fijo y el sitio de la silla (la silla y lo demás, en js/juego/porton-vista.js)
  {const x0=65.86,x1=66.8,za=-58.24,zb=-57.02,ya=YE+2.52,yb=YE+2.24;for(let i=0;i<5;i++){const x=lerp(x0,x1,(i+0.5)/5);pzCaja("PZ_MET",x,(ya+yb)/2+(i%2)*0.012,(za+zb)/2,0.2,0.018,1.28,0,dimc(CIE.PLA2,0.78+i%3*0.1),{cab:0.226});}
    for(const x of [x0+0.06,x1-0.06]){pzBarra("PZ_MET",[x,ya-0.03,za],[x,yb-0.03,zb],0.018,CIE.FIE);pzBarra("PZ_MET",[x,ya-0.75,za],[x,yb+0.06,zb-0.42],0.014,CIE.FIE);}
    addBox(66.52,YE,-57.8,0.44,0.5,0.46,"b");}
  // para bajar del prado a la explanada sin saltar: cuatro tarimas de pallet
  for(let i=0;i<4;i++){const x=66.55+i*0.62,y=-1.52-i*0.2;addBox(x,YE,-51.2,0.64,y-YE,1.7,"f");for(let k=0;k<5;k++)pzCaja("PZ_HOR",x,y-0.05,-51.9+k*0.35,0.62,0.05,0.28,0,dimc(CIE.MAD,0.8+R()*0.35));for(const k of [-0.75,0,0.75])pzCaja("PZ_HOR",x,YE,-51.2+k,0.6,y-YE-0.05,0.09,0,dimc(CIE.MAD,0.65));}
  cierreCompuerta(R);cierreTecho(R);if(!SIN_DIBUJO)cierreHoja();
  USE.push({...C.boca,txt:"COMPUERTA · ENTRAR A PM-01",pm:0,si:cierreOfrece,fn:()=>typeof escenas!=="undefined"&&escenas?escenas.go("metro-pm01",{zone:"base"}):toast("REFUGIO PM-01","#d8b474")});
}

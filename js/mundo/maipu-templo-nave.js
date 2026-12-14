/* Metrorunners · js/mundo/maipu-templo-nave.js — el interior del Templo Votivo: vestíbulo, nave y alas con sus bancas, crucero,
   presbiterio, retablo y camarín, saqueados y golpeados por el terremoto. La cripta, el museo y la sacristía norte quedaron
   bajo el derrumbe: no hay planos publicados de su interior. Botín con saqueo.js. Script clásico: el orden de carga importa. */
"use strict";
const TV_LUGARES=[]; // puntos a los que se tiene que poder llegar caminando (los revisa tools/templo-chequeo.js)
const tvLugar=(n,u,v,h)=>{const w=tvW([u,v,h]);TV_LUGARES.push([n,w[0],w[1],w[2]]);};
const tvCofre=(id,rotulo,u,v,h,tabla,da)=>{const w=tvW([u,v,h]);CONFIG.botin.cajas.push({id:"tv-"+id,rotulo,x:+w[0].toFixed(2),y:+w[1].toFixed(2),z:+w[2].toFixed(2),tabla,da});};
const TVP=0.8; // alto del presbiterio
/* ---- banca de madera: largo L, centro (u,v), mira hacia el ábside ---- */
function tvBanca(u,v,L,yaw,o){
  o=o||{};const h=o.h||0,c=Math.cos(yaw),s=Math.sin(yaw),col=[0x6e4a2c,0x5e3e24,0x7a5432][(Math.abs(u*7+v*3)|0)%3],p=(a,b)=>[u+a*c-b*s,v+a*s+b*c]; // a a lo largo, b hacia atrás (oriente)
  const pz=(a,b,y,w,d,al)=>{const q=p(a,b);tvCaja("MAD",q[0],q[1],h+y,w,d,al,yaw,col,{nc:true,nr:true,base:y>0.1});};
  if(o.caida){pz(0,0.1,0.02,L,0.44,0.05);pz(0,-0.32,0.02,L,0.06,0.42);for(const a of [-L/2+0.04,L/2-0.04])pz(a,-0.1,0,0.06,0.9,0.46);}
  else{pz(0,0,0.42,L,0.4,0.05);pz(0,0.22,0.47,L,0.05,0.46);pz(0,-0.5,0.14,L,0.16,0.05);for(const a of L>4.5?[-L/2+0.04,0,L/2-0.04]:[-L/2+0.04,L/2-0.04])pz(a,-0.02,0,0.07,0.54,a?0.95:0.42);}
  const n=Math.max(1,Math.ceil(L*Math.abs(Math.sin(yaw*2))/0.9)),al=o.caida?0.42:0.9;
  for(let i=0;i<n;i++){const a=p(-L/2+L*i/n,-0.25),b=p(-L/2+L*(i+1)/n,0.25),A=tvW([...a,h]),B=tvW([...b,h]);addBox((A[0]+B[0])/2,A[1],(A[2]+B[2])/2,Math.max(0.4,Math.abs(A[0]-B[0])),al,Math.max(0.4,Math.abs(A[2]-B[2])),"b");}
  if(TVREG){const q=[[-L/2,-0.25],[L/2,-0.25],[L/2,0.25],[-L/2,0.25]].map(([a,b])=>{const w=tvW([...p(a,b),h]);return [w[0],w[2]];});TVREG.push({g:o.g||"banca"+u.toFixed(1)+v.toFixed(1)+TVS,P:q,y0:TV_P+h+0.05,y1:TV_P+h+al});}
}
/* ---- piso, pasillo central y zócalos ---- */
function tvPisoNave(){
  if(SIN_DIBUJO)return;
  for(let i=0;i<18;i++)tvTapa("PIS",tvRec(40+i*2.3,42.28+i*2.3,-1.5,1.5),0.012,i%2?0x57534c:0x4c4944);
  tvAmbos(()=>{for(let i=0;i<9;i++)tvTapa("PIS",[tvR(37+i*3,0.36),tvR(39.9+i*3,0.36),tvR(39.9+i*3,0.4),tvR(37+i*3,0.4)],0.011,0x6a655c);
    // zócalo gris azulado de 3,5 m en las alas y el crucero
    for(const [a,b] of [[44.8,51.5],[52.7,58.8],[60,66],[67.2,69.2]])tvMuro("LIS",[[a,TV_LAT(a)-0.4],[b,TV_LAT(b)-0.4]],0,3.5,TVC.ZOC,[],{e:0.07,nc:true,nr:true});});
}
/* ---- bancas: hileras en arco en torno al altar ---- */
const TV_LIBRE=[[58,3.6,2.4],[56.5,-19,2.7],[64.5,21,2.4],[72.6,6.2,3.4],[73.4,-7,4],[68.3,12.4,3],[68.3,-12.4,3],[40,-3,2],[71,-12.2,2]]; // escombros, cruz, mesón y pilares: ahí no van bancas
function tvBancas(){
  const libre=(u,v,L,y)=>[-0.5,-0.25,0,0.25,0.5].every(k=>TV_LIBRE.every(q=>Math.hypot(u+Math.cos(y)*L*k-q[0],(v+Math.sin(y)*L*k)*TVS-q[1])>q[2]*0.85));
  const R=aRand(1974);
  tvAmbos(s=>{
    for(let i=0;i<15;i++){const r=38.4+i*1.55,lim=tvCorta(r,u=>TV_LIM(u)-1.5),a0=tvAng(r,2.1);const L=(lim-a0)*r-0.1;if(L<2)continue;
      if(R()<0.24){R();continue;}const q=tvR(r,(a0+lim)/2+(R()-0.5)*0.012),caida=R()<0.16;if(libre(q[0],q[1],L,(a0+lim)/2+Math.PI/2))tvBanca(q[0]+(caida?0.15:0),q[1],L,(a0+lim)/2+Math.PI/2+(R()-0.5)*0.05,{caida});}
    for(let i=0;i<14;i++){const r=38.6+i*1.6,a0=tvCorta(r,u=>TV_LIM(u)+1.7),a1=tvCorta(r,u=>TV_LAT(u)-2.4),L=(a1-a0)*r;if(L<2)continue;
      if(R()<0.36){R();continue;}const q=tvR(r,(a0+a1)/2);if(libre(q[0],q[1],L,(a0+a1)/2+Math.PI/2))tvBanca(q[0],q[1],L,(a0+a1)/2+Math.PI/2+(R()-0.5)*0.06,{caida:R()<0.2});}
  });
  // barricadas: bancas desarmadas contra los vanos del portal y una trinchera a media nave
  tvPieza("barricada",()=>{
    for(const [u,v,L,y,h] of [[82.2,4.6,2.6,1.57,0],[82.15,4.5,2.4,1.5,0.92],[81.7,-4.7,2.6,1.6,0],[82.2,-4.5,2.5,1.62,0.92],[81.9,-4.6,2,1.5,1.84]])tvBanca(u,v,L,y,{h,g:"barricada",caida:h>1});
    if(!SIN_DIBUJO){const q=aRand(5);for(let i=0;i<16;i++){const s=q()<0.5?-1:1,v=s*(3.4+q()*2.4),h=q()*2.2;tvBarra("MAD",[82+q()*0.5,v,h],[81.4+q()*0.6,v+(q()-0.5)*2,h+0.4+q()*1.2],0.05,TVC.MA2,4);}}
  });
}
/* ---- presbiterio: plataforma, seis gradas en arco, altar, sitial y muros en U ---- */
function tvPresbiterio(){
  const U=TVO.u,a=0.72;
  tvPieza("presbiterio",()=>{
    const borde=tvArco(22.3,-a,a,18),sur=U.slice(1).map(p=>[p[0],-p[1]]);
    tvPrisma("LIS",[...borde,[27.8,14.6],...U.slice().reverse().slice(1),...sur],0,TVP,TVC.CR2,{mt:"PIS",ct:TVC.PIS,tag:"f",paso:0.5});
    tvGradas("LIS",tvArco(22.3,a,-a,20),5,0.16,0.42,TVP,-0.05,TVC.BLA,-1);
    // tres gradas del coro, en U
    for(let k=0;k<3;k++){const r=0.82-k*0.1,P=U.map(p=>[Math.max(p[0],15.4+k*0.5)+(k?0:0),p[1]*1]).filter(p=>p[0]<26),w=P.map(p=>[p[0]+(1.9-k*0.6)*0.9,Math.max(0,p[1]-(1.9-k*0.6)*0.9)]);
      const ex=[...w.slice().reverse().map(p=>[p[0],-p[1]]),...w],iz=[...P.slice().reverse().map(p=>[p[0],-p[1]]),...P];tvPrisma("LIS",[...ex,...iz.reverse()],TVP,TVP+0.16*(k+1),TVC.CR2,{tag:"f",mt:"PIS",ct:TVC.PIS,paso:0.4,nr:true});void r;}
  });
  tvPieza("altar",()=>{tvPrisma("LIS",tvRec(28.8,34.3,-2.75,2.75),TVP+0.02,TVP+0.17,TVC.BLA,{tag:"f"});
    tvPrisma("SIL",tvRec(30.6,32.2,-1.5,1.5),TVP+0.17,TVP+1.02,0xb8ae9a,{});tvPrisma("LIS",tvRec(30.3,32.5,-1.8,1.8),TVP+1.02,TVP+1.2,0xd8d2c4,{base:true});});
  tvPieza("ambón",()=>tvCaja("LIS",33.2,5.2,TVP,0.7,0.6,1.15,0.4,0xc8c0b0,{}));
  // pilares que reciben el segundo manto y muro en U con paño de listones oscuros
  tvAmbos(()=>{
    tvPieza("crucero",()=>tvPrisma("SIL",[tvK(375,577),tvK(398,563),tvK(418,592),tvK(409,640),tvK(393,636)],0,TVH.TAM+1.5,TVC.SIL,{}));
    tvPieza("tambor",()=>{tvMuro("LIS",[...TVO.u.slice(2),[32,16.1]],0,TVH.TAM-0.05,TVC.CRE,[],{e:0.5,d:0.25});});
    tvPieza("listones",()=>{if(SIN_DIBUJO)return;const P=TVO.u.slice(3);const L=tvLargo(P);for(let s=0.2;s<L-0.2;s+=0.34){const q=tvEn(P,s);if((s*7|0)%11===0)continue;tvCaja("MAD",q[0]+0.06*Math.sin(q[2]),q[1]-0.06*Math.cos(q[2]),TVP+0.5,0.2,0.08,4.6+(s*13|0)%3*0.12,q[2],0x3e2a1c,{nc:true,nr:true});}});
    // sitiales del coro
    tvPieza("sitiales",()=>{for(let i=0;i<5;i++){if(i===3&&TVS>0)continue;const q=tvEn(TVO.u.slice(3),1.8+i*1.5);tvCaja("MAD",q[0]+0.95*Math.sin(q[2]),q[1]-0.95*Math.cos(q[2]),TVP+0.5,1,0.6,0.5,q[2],TVC.MAD,{nr:true});tvCaja("MAD",q[0]+0.66*Math.sin(q[2]),q[1]-0.66*Math.cos(q[2]),TVP+1,1,0.07,0.9,q[2],TVC.MAD,{nc:true,nr:true});}});
  });
  tvRetablo();
}
/* ---- retablo: abanico de listones en torno al nicho de la Virgen ---- */
function tvRetablo(){
  const u=15.5,H=5.6;
  tvPieza("retablo",()=>{tvMuro("LIS",[[15.3,-5.1],[15.3,5.1]],TVP-0.75,TVH.TAM-0.05,TVC.CRE,[{s:[5.1-1.5,5.1+1.5],h:[4.35,9.2],arco:2.2}],{e:0.4,nr:true});});
  if(SIN_DIBUJO)return;const R=aRand(33);
  for(let i=0;i<46;i++){const a=-0.35+i*(Math.PI+0.7)/45,r0=1.75+0.25*Math.sin(a),r1=Math.min(6.6,Math.abs(5/Math.max(0.05,Math.abs(Math.cos(a)))),a>0&&a<Math.PI?6.1/Math.max(0.5,Math.sin(a)):3.2);if(R()<0.13)continue;const k=R()<0.12?0.55:1,c=Math.cos(a),s=Math.sin(a),w=0.09;
    const A=[u+0.12,r0*c,H+0.6+r0*s*1.35],B=[u+0.12+0.25,r1*k*c,H+0.6+r1*k*s],x=-s*w,y=c*w;
    tvCara("MAD",[[A[0],A[1]-x,A[2]-y],[A[0],A[1]+x,A[2]+y],[B[0],B[1]+x*2,B[2]+y*2],[B[0],B[1]-x*2,B[2]-y*2]],i%2?0xa87844:0x8c6238,{n:[1,0,0]});
    tvCara("MAD",[[A[0],A[1]+x,A[2]+y],[B[0],B[1]+x*2,B[2]+y*2],[B[0]-0.3,B[1]+x*2,B[2]+y*2],[A[0]-0.15,A[1]+x,A[2]+y]],0x5e3e24,{dos:true});}
  // la imagen: figura de manto claro con capa azul, sobre una peana, con algunos rayos dorados en pie
  const b=[15,0];tvCil("LIS",b[0],b[1],0.55,4.35,4.75,0xc8a868,{nc:true,nr:true,n:10});
  tvSup("LIS",12,6,(s,t)=>{const a=s*6.2832,r=[0.46,0.42,0.36,0.3,0.27,0.22,0.08][Math.round(t*6)];return [b[0]+r*0.8*Math.cos(a),b[1]+r*Math.sin(a),4.75+1.15*t];},0xe4dcc8,{con:[b[0],b[1],5.2],uv:[2,1]});
  tvSup("LIS",8,5,(s,t)=>{const a=1.2+s*3.9,r=[0.56,0.5,0.43,0.35,0.3,0.15][Math.round(t*5)];return [b[0]+r*0.85*Math.cos(a),b[1]+r*Math.sin(a),4.78+1.24*t];},0x3c5a8c,{dos:true,con:[b[0],b[1],5.2],uv:[2,1]});
  tvSup("LIS",8,5,(s,t)=>{const a=s*6.2832,q=(t-0.5)*Math.PI;return [b[0]+0.05+0.13*Math.cos(q)*Math.cos(a),0.13*Math.cos(q)*Math.sin(a),6.05+0.16*Math.sin(q)];},0xd0a888,{con:[b[0]+0.05,0,6.05],uv:[1,1]});
  for(let i=0;i<18;i++){if(R()<0.25)continue;const a=i/18*6.283,q=0.75,w=q+0.3+(i%2)*0.22;tvBarra("MET",[b[0]-0.25,q*Math.cos(a),5.5+q*1.25*Math.sin(a)],[b[0]-0.25,w*Math.cos(a),5.5+w*1.25*Math.sin(a)],0.025,0xc8a040,4,0.008);}
}
/* ---- deambulatorio: tres tramos de gradas suben por detrás del altar hasta el camarín (sur); el norte está tapado ---- */
const TV_CAM=4.32;
function tvDeambulatorio(){
  // borde interior (muro en U) y exterior (tambor), recorridos desde el crucero hacia el fondo
  const I=[[31.4,16.4],...TVO.u.slice(2).reverse().map(p=>[p[0]-0.2,p[1]+0.75])],E=[[29.2,21.9],[24.6,21],...TVO.tam.slice(0,-2).reverse().map(p=>[p[0]+0.35,p[1]*0.98])].filter(p=>p[1]>6.2);
  const LI=tvLargo(I),LE=tvLargo(E),par=t=>[tvEn(I,LI*t).slice(0,2),tvEn(E,LE*t).slice(0,2)];
  tvAmbos(s=>{
    const sur=s<0,T=[[0.2,0.4],[0.5,0.66],[0.74,0.9]],dh=0.18,N=8;let h=0;
    tvPieza("gradas camarín",()=>{
      const paso=(a,b,y)=>{const p=par(a),q=par(b);tvPrisma("LIS",[p[0],q[0],q[1],p[1]],0,y,TVC.CR2,{mt:"PIS",ct:TVC.PI2,tag:"f",paso:0.4});};
      if(sur){T.forEach(([a,b],k)=>{for(let i=0;i<N;i++){h+=dh;paso(a+(b-a)*i/N,a+(b-a)*(i+1)/N,h);}paso(b,k<2?T[k+1][0]:0.985,h);});}
      else{for(let i=0;i<5;i++){h+=dh;paso(0.2+0.025*i,0.225+0.025*i,h);}paso(0.325,0.5,h);}
    });
    if(!sur){ // derrumbe de la sacristía: queda un hueco contra el muro exterior
      const R=aRand(614);for(const [t,k,r,al] of [[0.4,0.28,1.5,2.6],[0.52,0.5,2.1,3.4],[0.5,0.18,1.6,3.2]]){const p=par(t),q=[p[0][0]+(p[1][0]-p[0][0])*k,p[0][1]+(p[1][1]-p[0][1])*k];tvEscombro(q[0],q[1],t>0.33?h*0.9:0,r,al,R,22,true);}
      const a=par(0.3),b=par(0.43);tvPieza("losa caída",()=>{if(!SIN_DIBUJO)tvSup("SIL",4,3,(x,t)=>{const p=[a[0][0]+(a[1][0]-a[0][0])*x*0.55,a[0][1]+(a[1][1]-a[0][1])*x*0.55],q=[b[0][0]+(b[1][0]-b[0][0])*x*0.6,b[0][1]+(b[1][1]-b[0][1])*x*0.6];return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,1.1+t*3.4];},TVC.CR2,{dos:true,uv:[4,4]});});
      const c=par(0.4),m=k=>[c[0][0]+(c[1][0]-c[0][0])*k,c[0][1]+(c[1][1]-c[0][1])*k],q=m(0.82);tvCofre("sacristia","BOTIQUÍN DE LA SACRISTÍA",q[0],q[1],h,"medical",{medkit:2});tvLugar("sacristía derrumbada",q[0],q[1],h);
      tvZona("int",()=>tvPieza("cajonera",()=>{const w=par(0.45);tvCaja("MAD",w[1][0]+0.5,w[1][1]-0.7,h,1.5,0.5,0.95,tvEn(E,LE*0.45)[2],TVC.MAD,{nr:true});}));
    }else{const p=par(0.45);tvLugar("primer descanso del camarín",(p[0][0]+p[1][0])/2,(p[0][1]+p[1][1])/2,1.44);}
  });
  // camarín: sala detrás de la imagen; del norte solo quedan escombros
  tvPieza("gradas camarín",()=>{const a=par(0.985),P=[a[0],[14.2,5.2]],Q=[...TVO.tam.slice(0,-2).map(p=>[p[0]+0.35,p[1]*0.98]).filter(p=>p[1]<a[1][1]-0.3)];
    tvPrisma("LIS",[...P,[14.2,-5.2],[a[0][0],-a[0][1]],[a[1][0],-a[1][1]],...Q.slice(1).reverse().map(p=>[p[0],-p[1]]),...Q,a[1]],0,TV_CAM,TVC.CR2,{mt:"PIS",ct:TVC.PIS,tag:"f",paso:0.4});});
  const R=aRand(88);TVS=1;tvEscombro(12.4,8.6,TV_CAM,2,3,R,22,true);tvEscombro(10.6,10.6,TV_CAM,1.8,3,R,18,true);TVS=1;
  tvLugar("camarín de la Virgen",12,0,TV_CAM);tvCofre("camarin","ALCANCÍA DEL CAMARÍN",10.6,-3.4,TV_CAM,"civic",{scrap:4,energy:1});
  tvPieza("vitrina camarín",()=>tvCaja("MAD",8.2,0,TV_CAM,2.6,0.6,1,Math.PI/2,TVC.MAD,{}));
}
/* ---- brazos: dos capillas con altar, y la bajada tapada a la cripta y el museo ---- */
function tvCapillas(){
  tvAmbos(s=>{const c=TVO.bulbo,a=TV_BRAZO,d=[Math.cos(a),Math.sin(a)],p=(k,l)=>[c[0]+d[0]*k-d[1]*l,c[1]+d[1]*k+d[0]*l];
    tvPieza("capilla",()=>{const P=tvBulbo(5.2,2).map(q=>[q[0],q[1]]);tvPrisma("LIS",P,0,0.16,TVC.BLA,{mt:"PIS",ct:TVC.PIS,tag:"f"});
      const q=p(2.6,0);tvCaja("LIS",q[0],q[1],0.16,2.4,0.9,0.95,a+Math.PI/2,0xc8c0b0,{nr:true});tvCaja("LIS",q[0],q[1],1.11,2.7,1.1,0.1,a+Math.PI/2,0xdcd4c4,{nc:true,nr:true});
      const w=p(4.3,0);tvCaja("MAD",w[0],w[1],0.16,1.9,0.3,4.6,a+Math.PI/2,TVC.MA2,{nr:true});if(!SIN_DIBUJO){const m=p(4.1,0);tvBarra("MET",[...m,2.4],[...m,4.5],0.06,TVC.BRO,6);tvBarra("MET",[...p(4.1,-0.6),3.8],[...p(4.1,0.6),3.8],0.06,TVC.BRO,6);}});
    for(let i=0;i<3;i++)for(const k of [-1,1]){if((i+k+s)%4===0)continue;const q=p(-0.9-i*1.5,k*1.9);tvBanca(q[0],q[1],2.3,a+Math.PI/2+Math.PI,{h:i<2?0.16:0});}
    // velero de fierro con cabos de vela
    const v=p(0.6,-3.4);tvPieza("velero",()=>{tvCaja("MET",v[0],v[1],0.16,1.3,0.5,0.85,a,0x3a3632,{});if(!SIN_DIBUJO){const R=aRand(12+s);for(let i=0;i<22;i++){const q=[v[0]+(R()-0.5)*0.9,v[1]+(R()-0.5)*0.6];tvCil("LIS",q[0],q[1],0.025,1.01,1.05+R()*0.16,R()<0.4?0xb04030:0xe8e0c8,{nc:true,nr:true,n:5});}}});
    if(s>0){const q=p(0.2,-2.1);tvCofre("velas","VELAS Y FÓSFOROS",q[0],q[1],0.16,"civilian",{scrap:2,energy:1});tvLugar("capilla norte",...p(0.2,0.6),0.16);}else{const q=p(0.2,-2.1);tvCofre("ofrendas","BIDÓN DE AGUA",q[0],q[1],0.16,"commercial",{energy:2});tvLugar("capilla sur",...p(0.2,0.6),0.16);}
  });
  if(!SIN_DIBUJO)lightAt(0xff9a50,...(()=>{const w=tvW([30.4,32,1.4]);return w;})(),0.7);
  // bajada a la cripta y al museo: el antepecho sigue en pie y la escala está llena de escombros
  tvPieza("bajada a la cripta",()=>{const R=aRand(301);tvMuro("LIS",[[44.9,14.8],[44.9,11.4],[39.4,11.4],[39.4,14.8]],0,1,TVC.CR2,[],{e:0.25});if(!SIN_DIBUJO)tvTapa("OSC",tvRec(39.5,44.8,11.5,14.8),0.02,0x0c0d0f);});
  const R=aRand(302);TVS=1;tvPieza("bajada a la cripta",()=>{for(const [u,v,r] of [[40.8,13.2,1.1],[42.4,13.3,1.2],[43.8,13.2,1]])tvEscombro(u,v,0,r,1.3,R,14);});
}
/* ---- vestíbulo: la Gran Cruz de 25 cubos de madera, el mesón de recuerdos y las puertas de vidrio amarillo ---- */
function tvVestibulo(){
  const cu=72.6,cv=6.2,t=0.42,M=[0x7a5432,0x9a6c40,0x5a3a22,0xb08450,0x6e4a2c];
  tvPieza("gran cruz",()=>{tvCaja("LIS",cu,cv,0,1.5,1.5,0.3,0,TVC.CR2,{});for(let i=0;i<15;i++)tvCaja("MAD",cu,cv,0.3+i*t,t-0.02,t-0.02,t-0.02,(i%5===3)?0.12:0,M[i*7%5],{nc:i>4,nr:true});
    for(let i=1;i<=5;i++)for(const k of [-1,1]){if(k>0&&i>2)continue;tvCaja("MAD",cu,cv+k*i*t,0.3+10*t,t-0.02,t-0.02,t-0.02,0,M[(i*3+k+5)%5],{nc:true,nr:true,base:true});}
    for(const [u,v,y] of [[71.4,7.6,0.4],[70.9,8.1,1],[72,8.4,0.2]])tvCaja("MAD",u,v,0,t-0.02,t-0.02,t-0.02,y,M[2],{});});
  tvPieza("mesón",()=>{tvMuro("MAD",[[71.4,-8.4],[71.4,-5],[75.2,-5]],0,1,TVC.MAD,[],{e:0.55});if(!SIN_DIBUJO)tvMuro("VID",[[71.4,-8.3],[71.4,-5.1]],1.0,1.35,0x9ab0b8,[],{e:0.5,nc:true,nr:true});});
  tvPieza("repisa",()=>{for(const [u,v,y] of [[74.6,-8.6,0],[72.8,-8.7,0.06]]){tvCaja("MAD",u,v,0,1.5,0.4,1.9,y,TVC.MA2,{nr:true});}});
  tvCofre("recuerdos","TIENDA DE RECUERDOS",73.4,-7,0,"commercial",{scrap:2});tvLugar("tienda de recuerdos",73.4,-6.6,0);
  // hojas de vidrio amarillo del portal: cerradas a los lados, una caída al centro
  if(!SIN_DIBUJO){const hoja=(P,ax,ay,w,h,col)=>{for(let i=0;i<4;i++)for(let j=0;j<8;j++){if((i*5+j*3)%7===0)continue;const q=(a,b)=>P.map((p,k)=>p+ax[k]*a*w+ay[k]*b*h);tvCara("VID",[q(i/4,j/8),q((i+1)/4,j/8),q((i+1)/4,(j+1)/8),q(i/4,(j+1)/8)],col,{dos:false,n:[1,0.5,0]});}
      const q=(a,b)=>P.map((p,k)=>p+ax[k]*a*w+ay[k]*b*h);for(let i=0;i<=4;i++)tvBarra("MET",q(i/4,0),q(i/4,1),0.035,TVC.MET,4);for(let j=0;j<=8;j++)tvBarra("MET",q(0,j/8),q(1,j/8),0.03,TVC.MET,4);};
    for(const v of [3.2,4.65,-6.05,-4.6])hoja([83.1,v,0.05],[0,1,0],[0,0,1],1.42,8.5,0xd8b040);hoja([80.2,-1.9,0.06],[0.2,0.98,0],[0.98,-0.2,0.02],1.4,3.4,0xd8b040);}
  for(const v of [4.6,-4.6])addBox(...tvCajaM(83.1,v,0,0.2,2.9,8.6));
  // estandartes lisos, rasgados, en sus mástiles
  if(!SIN_DIBUJO){const R=aRand(19),C=[0x8a2f2a,0x2f4a80,0xd0c8b4,0x5a6a3a,0xb89040];tvAmbos(s=>{for(let i=0;i<5;i++){const u=51.5+i*3.6,v=TV_LIM(u)-0.9,c=C[(i+(s>0?0:2))%5],k=R();if(k<0.2)continue;const y=7.4;tvBarra("MET",[u,v+0.45,y],[u,v-1.1,y+0.9],0.035,TVC.BRO,5);
        tvSup("LIS",4,6,(a,t)=>[u+0.12*Math.sin(a*5+t*4+i),v+0.2-a*1.1,y+0.15+a*0.62-t*(2.6-(k>0.6&&a>0.5?1.1:0)-0.3*Math.sin(a*9+i))],c,{dos:true,uv:[1.2,2.6]});}});}
}
/* ---- techo para la lluvia y los tiros: cajas gruesas bajo los mantos ---- */
function tvTechos(){
  const alt=(u,v)=>{const a=Math.abs(v),R=Math.hypot(u-TV_C,v);if(u>67)return null;if(R>35&&a<TV_LIM(u)-0.5)return Math.floor(tvHC(R)-1.5);
    if(R>35&&u>44&&a<TV_LAT(u)-1)return Math.floor(tvHL(R)-1.5);if(a<17&&R>22&&R<35.6)return 23;if(a<21&&u>16&&R<22.6)return Math.hypot(u-27,v)<14?14:12;if(u>26&&u<42&&a<38&&a>17)return Math.hypot(u-31,a-33.2)<6.2||a<29?14:null;if(Math.hypot(u-27.7,v)<21.5)return 12;return null;};
  pzFilas(0,68,-40,40,2,alt,(a,b,c,d,h)=>{addBox(TV_X+(a+b)/2,TV_P+h,TV_Z-(c+d)/2,b-a,0.6,d-c,"b");});
  const rec=(u0,u1,v,h0,h1,dia)=>{const r={x0:TV_X+u0,x1:TV_X+u1,z0:TV_Z-v,z1:TV_Z+v,y0:TV_P+h0,y1:TV_P+h1,kind:"shop",dia};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(r);else INTR.push(r);};
  rec(0.5,83,39,-0.5,55,x=>x>TV_X+60?0.75:0.5);rec(69.5,83.4,9,TVH.MIR-0.5,TVH.MIR+9.5,()=>0.85);
}
/* ---- daño: grietas, revoque caído y montones al pie ---- */
function tvGrieta(P,N,col){if(SIN_DIBUJO)return;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],w=0.05*(1-i/P.length)+0.012,d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],x=[d[1]*N[2]-d[2]*N[1],d[2]*N[0]-d[0]*N[2],d[0]*N[1]-d[1]*N[0]],l=Math.hypot(...x)||1,e=x.map(v=>v/l*w),o=(p,k)=>[p[0]+e[0]*k+N[0]*0.03,p[1]+e[1]*k+N[1]*0.03,p[2]+e[2]*k+N[2]*0.03];
    tvCara("OSC",[o(a,-1),o(a,1),o(b,0.7),o(b,-0.7)],col||0x2a2620,{dos:true});}}
function tvDano(){
  const R=aRand(2702),zig=(p,d,n,l,q)=>{const L=[p];for(let i=0;i<n;i++){const a=L[L.length-1];L.push([a[0]+d[0]*l+(R()-0.5)*q[0],a[1]+d[1]*l+(R()-0.5)*q[1],a[2]+d[2]*l+(R()-0.5)*q[2]]);}return L;};
  tvZona("det",()=>{for(const [v,h,n] of [[10.6,4,12],[-11.4,30,14],[-9.8,8,9],[12.2,44,8]])tvGrieta(zig([87.9-Math.abs(Math.abs(v)-11.5)*0.35-(h/56)*0.7,v,h],[0,0.15,1],n,0.8,[0,0.6,0.2]),[1,0,0]);});
  tvZona("int",()=>{for(const s of [1,-1]){tvGrieta(zig([67.15,s*12.2,0.5],[0,0,1],16,0.9,[0,0.7,0.3]),[-1,0,0]);tvGrieta(zig([69.55,s*12.6,2],[0,0,1],10,0.9,[0,0.6,0.3]),[1,0,0]);}
    // pilar del crucero con el revestimiento caído, como quedó en 2010
    const p=[47.2,-8.1];if(!SIN_DIBUJO)for(let i=0;i<9;i++)tvCaja("LAD",p[0]-0.12-R()*0.04,p[1]+(R()-0.5)*0.9,1+i*0.62,0.5+R()*0.5,0.08,0.66,Math.PI/2,0x8a6a54,{nc:true,nr:true});});
  for(const [u,v,r,al,n] of [[45.4,-6.6,1,0.5,14],[58,3.6,1.5,0.6,18],[56.5,-19,1.6,0.7,20],[64.5,21,1.3,0.6,14],[79.8,5.6,1.2,0.6,14],[40,-3,1.3,0.5,14],[71,-12.2,1.2,0.6,12]])tvEscombro(u,v,0.01,r,al,R,n);
}
function tvNave(){
  tvZona("int",()=>{tvPisoNave();tvBancas();tvPresbiterio();tvDeambulatorio();tvCapillas();tvVestibulo();});
  tvTechos();tvDano();
  tvLugar("portal",80,0,0);tvLugar("altar",35,0,TVP);tvLugar("ala norte",60,18,0);tvLugar("ala sur",60,-18,0);tvLugar("terraza sur por el brazo",45,-26,TVH.TERR);
  tvLugar("coro",79.5,0,TVT.coro);tvLugar("torreón norte, descanso",82.6,11.5,TVH.MIR);tvLugar("terraza alta",76,12.5,TVH.MIR);tvLugar("mirador",80,0,TVH.MIR);tvLugar("campanario",79.6,-2.5,66.5);
  tvCofre("torre","HERRAMIENTAS",79.2,11.6,TVT.coro,"industrial",{scrap:4,kit:1});tvCofre("carillon","CABLES Y BATERÍAS",71.6,-4.6,66.5,"lab",{circuit:3,scrap:2});tvCofre("mirador","TURISTA PERDIDO",71,-7.6,TVH.MIR,"civilian",{energy:1});
}

/* Metrorunners · js/mundo/maipu-interior-base.js — interiores de los edificios del Maipú real que antes eran pura fachada.
   CI_PLAN[id] es la planta hecha a mano de cada uno; bEdificio (maipu-b-piezas.js) la toma al construir la ficha de ese id.
   Ejes de la ficha: a al oriente, b al sur, desde la esquina norponiente. Plan:
   {pu:[[lado,t,ancho?]] puertas nuevas, abre:{i:{…}} cambia el frente i, v alto de los vanos, tono:[tela,madera,muro], piso:[material,color], cielo:alto (0 = se ve el techo),
    ven:[[lado,t0,t1,y0,y1]] ventanas tapiadas por dentro, esc:[[a0,b0,a1,b1,hacia]], alto2: piso de arriba (esc2 y alto3 para un tercero), gradas:[[lado,t0,t1,cuántas]] por fuera, W: ancho, si el número está repetido,
    pisos:[{tab:[[eje,c,t0,t1,[puertas]]], m:[[mueble,lado,t,c?]], esco:[[a,b,ra,rb,h]], cajas:[[a,b,tabla]]}]}
   En los muebles, "lado" es hacia dónde va la espalda; t, donde empieza; c, el plano de la espalda (si falta, el muro exterior). Script clásico. */
"use strict";
const CI_PLAN={},CIP={};let CI_T=C3(0x5a4a44),CI_M=C3(0x6a4a30);
const ciMueble=(n,w,d,h,f)=>{CIP[n]={w,d,h,f};},ciFondo=(E,s)=>s==="n"||s==="w"?B_G+0.02:(s==="s"?E.L:E.W)-B_G-0.02;
// marco de un mueble: x a lo largo de la pared, z hacia adentro
function ciEn(E,[n,s,t,c],fn){const w=CIP[n].w,q=c==null?ciFondo(E,s):c;if(s==="n")orEn(t,q,0,0,fn);else if(s==="s")orEn(t+w,q,Math.PI,0,fn);else if(s==="w")orEn(q,t+w,-Math.PI/2,0,fn);else orEn(q,t,Math.PI/2,0,fn);}
function ciHuella(E,[n,s,t,c]){const {w,d}=CIP[n],q=c==null?ciFondo(E,s):c;return s==="n"?[t,q,t+w,q+d]:s==="s"?[t,q-d,t+w,q]:s==="w"?[q,t,q+d,t+w]:[q-d,t,q,t+w];}
const ciNivel=(E,P,p)=>p>1?P.alto3:p?P.alto2||2.75:E.Y,ciSube=(P,p)=>[P.esc,P.esc2][p]||[]; // escalas que parten del piso p
// alto del cielo de cada piso; bajo un techo plano queda la losa
const ciCielo=(E,P,p)=>p<P.pisos.length-1?ciNivel(E,P,p+1)-0.25:P.cielo===0?null:P.cielo||(E.techo==="plano"?E.ye-0.78:E.ye-(P.pisos.length>1?0.08:0.2));
// se llama antes de construir: abre los vanos y deja puestos los muebles y las cajas de botín
function ciPone(E){const P=CI_PLAN[E.id];if(!P||E.ci||P.W&&Math.abs(P.W-E.W)>0.1)return;E.ci=P;E.v=P.v||(E.v>0?+E.v:2.15); /* en scCasa E.v es la lista de ventanas */ E.frentes=E.frentes.map((F,i)=>P.abre&&P.abre[i]?Object.assign({},F,P.abre[i]):F);
  for(const [s,t,w] of P.pu||[])E.frentes.push({s,t0:t-0.15,t1:t+(w||1)+0.15,tipo:"abierta",baja:0,cortina:0x4a3a2c});
  E.cajas=P.pisos.flatMap((N,p)=>(N.cajas||[]).map((c,i)=>({id:"b"+E.id+"-i"+p+i,rotulo:P.rotulo||"CASA",a:c[0],b:c[1],y:ciNivel(E,P,p),tabla:c[2]})));
  const f=E.fuera,d=E.dentro;E.fuera=function(Q,R){if(f)f(Q,R);for(const [i,u] of (P.pu||[]).entries())ciHoja(E,u,i);for(const u of P.gradas||[])ciGradas(E,u);};E.dentro=function*(Q,R){if(d)yield* d(Q,R);yield* ciDentro(E,P,R);};}
// hoja de la puerta: abierta contra el muro por fuera o botada adentro
function ciHoja(E,[s,t,w,h],i){const c=s==="e"?E.W:s==="s"?E.L:0,o=s==="e"||s==="s"?1:-1,k=C3([0x5e4128,0x4a3424,0x6a4a34,0x3a5a5a][(E.id+i)%4]),W=w||1,u=h===2?t-W+0.06:t+W-0.06;if(h===0||W>1.4)return;
  const v0=Math.min(c+o*0.02,c+o*0.07),v1=Math.max(c+o*0.02,c+o*0.07);if(s==="n"||s==="s")orB("wood",u,v0,u+W-0.06,v1,E.Y+0.03,E.Y+2.05,k);else orB("wood",v0,u,v1,u+W-0.06,E.Y+0.03,E.Y+2.05,k);}
// gradas de hormigón por fuera, hasta el alto del piso
function ciGradas(E,[s,t0,t1,n]){const h=(E.Y-0.15)/n,hz=s==="n"||s==="s",c=s==="e"?E.W:s==="s"?E.L:0,o=s==="e"||s==="s"?1:-1;for(let i=0;i<n;i++){const q=c+o*(0.9+i*0.34),u=i?q-o*0.34:c,a=Math.min(u,q),b=Math.max(u,q),y=E.Y-h*i-(i?0:0.01);hz?orBC("conc",t0,a,t1,b,0,y,BC.gris):orBC("conc",a,t0,b,t1,0,y,BC.gris);}}
function* ciDentro(E,P,R){const g=B_G,A=[g,g,E.W-g,E.L-g],[tl,md,mu]=P.tono||[0x5a4a44,0x6a4a30,0xcbc2ae],K=C3(mu),pi=P.piso||["parq",0x8a6a4a];CI_T=C3(tl);CI_M=C3(md);
  for(let p=0;p<P.pisos.length;p++){const N=P.pisos[p],y=ciNivel(E,P,p),h=ciCielo(E,P,p),H=p?ciSube(P,p-1).map(e=>e.slice(0,4)):[],S=ciSube(P,p).map(e=>e.slice(0,4)),mas=p<P.pisos.length-1,top=h==null?E.ye-(E.techo==="plano"?0.76:0.02):h,ps=N.piso||pi,q=r=>({a0:r[0],a1:r[2],y0:r[1],y1:r[3]});
    for(const r of rectMinus(A[0],A[2],A[1],A[3],p?H.map(q):[]))orPlano(ps[0],r[0],r[2],r[1],r[3],y+0.004,true,C3(ps[1]));
    // piel de los muros por dentro, sin tapar los vanos
    for(const s of ["n","s","w","e"]){const hz=s==="n"||s==="s",c=s==="n"||s==="w"?g+0.008:(hz?E.L:E.W)-g-0.008,V=p?[]:E.frentes.filter(f=>f.s===s).map(f=>({a0:f.t0+0.15,a1:f.t1-0.15,y0:y,y1:y+E.v}));
      for(const r of rectMinus(g,(hz?E.W:E.L)-g,y,top,V))orCara("pint",{n:"s",s:"n",w:"e",e:"w"}[s],c,r[0],r[1],r[2],r[3],cmul(K,hz?1:0.94));}
    if(h!=null)ciCieloRaso(A,h,S,R,mas?ciNivel(E,P,p+1)-0.004:0,N.sano);yield;
    for(const [e,c,t0,t1,D] of N.tab||[]){const V=(D||[]).map(t=>[t,t+0.9,y,y+2.05]);orMuro("pint",e==="v"?"e":"s",c,t0,t1,y,top,V,K,0.1);for(const v of V)ciMarco(e,c,v,y);}
    for(const z of N.zona||[])orPlano(z[4],z[0],z[1],z[2],z[3],y+0.007,true,C3(z[5]));yield;
    for(const e of ciSube(P,p))ciEscala(e,y,ciNivel(E,P,p+1));if(p)for(const e of ciSube(P,p-1))ciBaranda(E,e,y);
    for(const v of P.ven||[])if(v[3]>y-0.2&&v[3]<top)for(const u of ciLibre(E,N,v,y))ciVentana(E,u,R);
    let i=0;for(const m of N.m||[]){if(!CIP[m[0]])throw Error("mueble sin definir "+m[0]);ciEn(E,m,()=>CIP[m[0]].f(y,R));if(++i%5===0)yield;}
    for(const e of N.esco||[])orEscombro(e[0],e[1],e[2],e[3],y,e[4]||0.8,16,R);
    orPapeles(A[0]+0.5,A[1]+0.5,A[2]-0.6,A[3]-0.6,y+0.012,p&&H.length?0:Math.round((A[2]-A[0])*(A[3]-A[1])*0.22),R);
    const l=N.luz||[(A[0]+A[2])/2,(A[1]+A[3])/2];if(P.luz!==0)alit(0x98a4a6,l[0],Math.min(2.2,top-y-0.3)+(p?y-E.Y:0),l[1],0.4);yield;}}
// cielo de planchas, con algunas caídas; y1 = cara de arriba de la losa entre pisos
function ciCieloRaso(A,h,H,R,y1,sano){const nx=Math.max(2,Math.round((A[2]-A[0])/1.2)),nz=Math.max(2,Math.round((A[3]-A[1])/1.2)),w=(A[2]-A[0])/nx,d=(A[3]-A[1])/nz,hq=H.map(r=>({a0:r[0],a1:r[2],y0:r[1],y1:r[3]}));
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=A[0]+w*i,b=A[1]+d*j,c=cmul(BC.blanco,0.78+R()*0.12);if(R()<(sano?0:0.07)){orPlano("wood",a,b,a+w,b+d,h+(y1?0.06:0.02),false,cmul(BC.maderaO,0.6));continue;}for(const r of rectMinus(a+0.006,a+w-0.006,b+0.006,b+d-0.006,hq))orPlano("pint",r[0],r[2],r[1],r[3],h,false,c);}
  for(const r of rectMinus(A[0],A[2],A[1],A[3],hq))orCol(r[0],r[2],r[1],r[3],h,y1||h+0.1);
  for(const q of H)if(y1)for(const [k,c,t0,t1] of [["s",q[1],q[0],q[2]],["n",q[3],q[0],q[2]],["e",q[0],q[1],q[3]],["w",q[2],q[1],q[3]]])orCara("pint",k,c,t0,t1,h,y1,cmul(BC.blanco,0.7));}
// marco de una puerta interior
function ciMarco(e,c,v,y){const k=cmul(CI_M,1.1),B=(t0,t1,y0,y1)=>e==="v"?orB("wood",c-0.12,t0,c+0.02,t1,y0,y1,k):orB("wood",t0,c-0.12,t1,c+0.02,y0,y1,k);B(v[0]-0.05,v[0]+0.01,y,v[3]+0.05);B(v[1]-0.01,v[1]+0.05,y,v[3]+0.05);B(v[0]+0.01,v[1]-0.01,v[3],v[3]+0.05);}
// escala de madera, cerrada por abajo; "hacia" es el lado al que sube
function ciEscala([a0,b0,a1,b1,s],y0,y1){const N=12,h=(y1-y0)/N,hz=s==="e"||s==="w",L=hz?a1-a0:b1-b0;for(let i=0;i<N;i++){const p=L*i/N,q=L*(i+1)/N,y=y0+h*(i+1),r=s==="e"?[a0+p,b0,a0+q,b1]:s==="w"?[a1-q,b0,a1-p,b1]:s==="s"?[a0,b0+p,a1,b0+q]:[a0,b1-q,a1,b1-p];orB("wood",...r,y0,y-0.03,cmul(CI_M,0.85));orB("wood",...r,y-0.03,y,cmul(CI_M,1.25));orCol(...r,y0,y);}}
// baranda del hueco de la escala, por los lados que no son muro ni la llegada
function ciBaranda(E,[a0,b0,a1,b1,s,sin],y){const M=0.12,k=cmul(CI_M,0.9),L={n:[a0,b0,a1,b0],s:[a0,b1,a1,b1],w:[a0,b0,a0,b1],e:[a1,b0,a1,b1]};
  for(const l of ["n","s","w","e"]){if(l===s||(sin||"").includes(l)||l==="n"&&b0<B_G+M||l==="s"&&b1>E.L-B_G-M||l==="w"&&a0<B_G+M||l==="e"&&a1>E.W-B_G-M)continue;const q=L[l],D=Math.hypot(q[2]-q[0],q[3]-q[1]),n=Math.max(2,Math.round(D/0.14)),P=(t,u)=>[q[0]+(q[2]-q[0])*t,y+u,q[1]+(q[3]-q[1])*t];
    aseg("wood",P(0,0.92),P(1,0.92),0.07,k);aseg("wood",P(0,0.06),P(1,0.06),0.05,k);for(let i=0;i<=n;i++)if(i%7!==4)aseg("wood",P(i/n,0),P(i/n,i%n?0.9:1),i%n?0.03:0.08,k);orCol(Math.min(q[0],q[2])-0.04,Math.min(q[1],q[3])-0.04,Math.max(q[0],q[2])+0.04,Math.max(q[1],q[3])+0.04,y,y+0.95);}}
// lo que queda a la vista de una ventana: donde hay un mueble alto contra el muro no se dibuja
function ciLibre(E,N,[s,t0,t1,y0,y1],y){let L=[[t0,t1]];const hz=s==="n"||s==="s";for(const m of N.m||[]){if(y+CIP[m[0]].h<y0-0.1)continue;const r=ciHuella(E,m),d=s==="n"?r[1]:s==="w"?r[0]:s==="s"?E.L-r[3]:E.W-r[2];if(d<B_G+0.2)L=L.flatMap(v=>ivMinus([v],(hz?r[0]:r[1])-0.2,(hz?r[2]:r[3])+0.2));}return L.filter(v=>v[1]-v[0]>0.6).map(v=>[s,v[0],v[1],y0,y1]);}
// ventana vista desde adentro: marco, vidrio sucio y tablas clavadas
function ciVentana(E,[s,t0,t1,y0,y1],R){const o=s==="n"||s==="w"?1:-1,c=s==="n"||s==="w"?B_G+0.012:(s==="s"?E.L:E.W)-B_G-0.012,cara={n:"s",s:"n",w:"e",e:"w"}[s],k=cmul(CI_M,1.15),B=(u0,u1,h0,h1,d)=>{const p=Math.min(c,c+o*d),q=Math.max(c,c+o*d);s==="n"||s==="s"?orB("wood",u0,p,u1,q,h0,h1,k):orB("wood",p,u0,q,u1,h0,h1,k);};
  orCara("dark",cara,c+o*0.002,t0,t1,y0,y1,BC.negro);orCara("glass",cara,c+o*0.012,t0,t1,y0,y1,cmul(BC.vidrio,0.6));for(const t of [t0-0.06,(t0+t1)/2-0.03,t1])B(t,t+0.06,y0-0.06,y1+0.06,0.05);for(const y of [y0-0.06,y1])B(t0,t1,y,y+0.06,0.06);
  for(let i=0,n=Math.round((y1-y0)/0.36);i<n;i++)if(R()<0.75)aseg("wood",orPt(s,c+o*0.08,t0-0.12,y0+0.16+i*0.36+R()*0.08),orPt(s,c+o*0.08,t1+0.12,y0+0.12+i*0.36+R()*0.14),0.14,cmul(BC.madera,0.6+R()*0.4));}

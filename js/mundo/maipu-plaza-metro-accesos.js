/* Metrorunners · js/mundo/maipu-plaza-metro-accesos.js — accesos del metro de la Plaza Mayor real: los dos pabellones de vidrio en U con sus
   escaleras, el cubo de servicio, la reja del tercer acceso, el poste de la estación y la escotilla de PM-01. Script clásico. */
"use strict";
const PZN={GRA:0x202226,GRA2:0x15171a,ACE:0x646c70,ACE2:0x484f53,LIS:0x4c3c2e,OSC:0x060708};
const pzChoca=(x,y,z,w,h,d,t)=>addBox(x,y,z,w,h,d,t||"b");
// pabellón: nave de 9 x 14,8 m. reja: lado abierto, "n" o "s"
function pzPabellon(z0,z1,reja,sem){
  const x0=34.6,x1=43.6,Y=PZM.Y,R=aRand(sem),zr=reja==="s"?z1:z0,zf=reja==="s"?z0:z1,h1=Y+1,h2=Y+3.6,h3=Y+4.2,cx=(x0+x1)/2,cz=(z0+z1)/2,C=PZN;
  // lados: [ax,az,bx,bz,vanos]
  const lados=[[x0,z0,x0,z1,6,-1,0],[x1,z0,x1,z1,6,1,0],[x0,zf,x1,zf,4,0,reja==="s"?-1:1]];
  for(const [ax,az,bx,bz,n,nx,nz] of lados){
    const L=Math.hypot(bx-ax,bz-az),yaw=ax===bx?Math.PI/2:0,mx=(ax+bx)/2-nx*0.14,mz=(az+bz)/2-nz*0.14;
    pzCaja("PZ_HOR",mx,Y,mz,L,1,0.28,yaw,C.GRA,{arriba:0x34373c});pzCaja("PZ_MET",mx,h1,mz,L,0.06,0.3,yaw,C.ACE2);
    pzChoca(mx,Y,mz,ax===bx?0.28:L,1,ax===bx?L:0.28);
    // juntas del granito
    for(let u=0.6;u<L;u+=0.6)pzCaja("PZ_HOR",ax+(bx-ax)*u/L+nx*0.004,Y,az+(bz-az)*u/L+nz*0.004,0.012,1,0.006,yaw,0x0c0d0f,{sinBase:true});
    for(let i=0;i<n;i++){
      const p=i/n,q=(i+1)/n,r=R(),e=r<0.2?0:r<0.44?1:r<0.72?2:3,a=[ax+(bx-ax)*p-nx*0.12,az+(bz-az)*p-nz*0.12],b=[ax+(bx-ax)*q-nx*0.12,az+(bz-az)*q-nz*0.12];
      const u0=e*0.25+0.002,u1=e*0.25+0.248;
      pzQ("PZ_VID",[a[0],h1+0.06,a[1]],[b[0],h1+0.06,b[1]],[b[0],h2,b[1]],[a[0],h2,a[1]],0x8c9c96,[[u0,0],[u1,0],[u1,1],[u0,1]]);
      if(e<3)pzChoca((a[0]+b[0])/2,h1,(a[1]+b[1])/2,Math.max(0.12,Math.abs(a[0]-b[0])),2.6,Math.max(0.12,Math.abs(a[1]-b[1])));
      if(i){pzCaja("PZ_MET",a[0],h1,a[1],0.07,2.6,0.12,yaw,C.ACE2);}                                  // montante
      pzQuiebre((a[0]+b[0])/2+nx*0.5,Y,(a[1]+b[1])/2+nz*0.5,e*5,0.9,R);                                       // trozos en el suelo
      pzQuiebre((a[0]+b[0])/2-nx*0.35,Y,(a[1]+b[1])/2-nz*0.35,e*2,0.3,R);
    }
  }
  // columnas de acero en las esquinas y a media nave
  for(const x of [x0+0.2,x1-0.2])for(const z of [z0+0.2,cz,z1-0.2]){pzBarra("PZ_MET",[x,Y,z],[x,h2+0.1,z],0.1,C.ACE2,10);pzChoca(x,Y,z,0.2,3.6,0.2);}
  // cenefa de planchas y techo
  for(const [ax,az,bx,bz,nx,nz] of [[x0,z0,x0,z1,-1,0],[x1,z0,x1,z1,1,0],[x0,z0,x1,z0,0,-1],[x0,z1,x1,z1,0,1]]){
    const L=Math.hypot(bx-ax,bz-az)+0.5,yaw=ax===bx?Math.PI/2:0,n=Math.round(L/1.25);
    for(let i=0;i<n;i++){const t=(i+0.5)/n-0.5,v=0.86+R()*0.2;pzCaja("PZ_MET",(ax+bx)/2+(ax===bx?0:t*L)+nx*0.2,h2,(az+bz)/2+(ax===bx?t*L:0)+nz*0.2,L/n-0.012,0.6,0.1,yaw,dimc(C.ACE,v),{rol:R()<0.07?(R()-0.5)*0.14:0});}}
  pzCaja("PZ_HOR",cx,h3-0.12,cz,x1-x0+0.34,0.14,z1-z0+0.34,0,0x4a4c4c);pzChoca(cx,h2,cz,x1-x0+0.5,0.62,z1-z0+0.5);
  pzCaja("PZ_HOR",cx,h2+0.3,cz,x1-x0,0.04,z1-z0,0,0x1a1b1c);
  // cielo de listones: faltan varios y otros cuelgan
  for(let z=z0+0.35;z<z1-0.2;z+=0.2){const r=R();if(r<0.16)continue;const cae=r>0.95;pzCaja("PZ_HOR",cx+(cae?1.6:0),h2+(cae?-0.75:0.1),z,x1-x0-0.5,0.07,0.1,0,dimc(C.LIS,0.75+R()*0.4),{rol:cae?-0.21:0});}
  for(const x of [cx-2.2,cx+2.2])pzCaja("PZ_MET",x,h2+0.04,cz,0.16,0.07,z1-z0-1.4,0,0xb4b8b4,{rol:x>cx?0.02:0}); // luminarias apagadas
  // reja de barras horizontales, corredera, forzada al medio
  const s=reja==="s"?1:-1,hoja=(xa,xb,off,o)=>{const w=xb-xa;o=o||{};
    for(let y=0.08;y<2.5;y+=0.115)pzCaja("PZ_MET",(xa+xb)/2,Y+y,zr-s*(0.12+off),w,0.022,0.03,0,0x6d7478,{rol:o.rol&&Math.abs(y-1.1)<0.75?(R()-0.5)*0.16:0,sinBase:true});
    for(const x of [xa,(xa+xb)/2,xb])pzCaja("PZ_MET",x,Y,zr-s*(0.12+off),0.05,2.55,0.05,0,0x565d61);
    pzChoca((xa+xb)/2,Y,zr-s*(0.12+off),w,2.55,0.1);};
  hoja(x0+0.3,x0+3.1,0,{rol:1});hoja(x1-3.1,x1-0.3,0);hoja(x1-3.5,x1-0.9,0.12,{rol:1});
  pzCaja("PZ_MET",cx,Y+2.55,zr-s*0.14,x1-x0-0.4,0.14,0.22,0,C.ACE2);pzCaja("PZ_MET",cx,Y+0.002,zr-s*0.14,x1-x0-0.4,0.012,0.2,0,0x3c4042);
  { // la hoja arrancada, tirada afuera
    const g=0.3*s,hx0=cx+0.5,hz=zr+s*1.9,c=Math.cos(g),q=Math.sin(g);for(let i=0;i<20;i++){const b=-1.15+i*0.12;pzBarra("PZ_MET",[hx0-1.3*c+b*q,Y+0.05,hz+1.3*q+b*c],[hx0+1.3*c+b*q,Y+0.07+(i%7===0?0.12:0),hz-1.3*q+b*c],0.013,0x62686b);}
    for(const a of [-1.3,0,1.3])pzBarra("PZ_MET",[hx0+a*c-1.15*q,Y+0.04,hz-a*q-1.15*c],[hx0+a*c+1.15*q,Y+0.04,hz-a*q+1.15*c],0.025,0x565d61);}
  pzBajada(reja==="s"?PZ_ESCALAS.pabB:PZ_ESCALAS.pabA,-s,R);
  const rec={x0,x1,z0,z1,y0:-5,y1:Y+4,kind:"hall"};if(typeof MAIPU_MAP!=="undefined")MAIPU_MAP.registerInterior(rec);else INTR.push(rec);mmAdd(cx,cz,x1-x0,z1-z0);
}
// trozos de vidrio: astillas planas sobre el piso
function pzQuiebre(x,y,z,n,r,R){
  for(let i=0;i<n;i++){const a=R()*6.3,d=Math.sqrt(R())*r,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d,k=0.03+R()*0.09,g=R()*6.3,v=dimc(0x9db4ac,0.7+R()*0.5);
    pzPiso("PZ_MET",[[px+Math.cos(g)*k,pz+Math.sin(g)*k],[px+Math.cos(g+1.9)*k*0.8,pz+Math.sin(g+1.9)*k*0.8],[px+Math.cos(g+4)*k*1.2,pz+Math.sin(g+4)*k*1.2]],y+0.008+R()*0.012,v);}
}
// lo que baja dentro de un pabellón: muros, dos escaleras mecánicas detenidas, la fija, y abajo la cortina tapada por el derrumbe
function pzBajada(e,dir,R){ // dir: hacia dónde baja en z
  const Y=PZM.Y,[a,b]=[e.P[0][0],e.P[1][0]],zz=e.P.map(p=>p[1]),za=Math.min(...zz),zb=Math.max(...zz),zc=dir<0?zb:za,zd=dir<0?za:zb,yb=e.y,A=(x,y,z)=>[x,y,z];
  const alt=z=>clamp(e.y+(z-e.o[1])*e.d[1]/0.3*e.dh,yb,Y);
  for(const [x,rx] of [[a,90],[b,-90]]){pzMuro("PZ_HOR",[A(x,yb,za),A(x,yb,zb)],[A(x,Y,za),A(x,Y,zb)],[x+rx,0],0x66645c,0x3e3c37);
    // revestimiento claro con su franja
    pzMuro("PZ_HOR",[A(x+rx*2e-4,alt(za)+1,za),A(x+rx*2e-4,alt(zb)+1,zb)],[A(x+rx*2e-4,alt(za)+1.12,za),A(x+rx*2e-4,alt(zb)+1.12,zb)],[x+rx,0],0x7a3a30);
    pzCaja("PZ_HOR",x+(rx>0?-0.14:0.14),Y,(za+zb)/2,0.26,0.95,zb-za,0,PZN.GRA,{arriba:0x34373c});pzChoca(x+(rx>0?-0.14:0.14),Y,(za+zb)/2,0.26,0.95,zb-za);
    const p=A(x+(rx>0?0.09:-0.09),alt(zc)+0.9,zc),m=e.o[1]+e.d[1]*0;pzBarra("PZ_MET",A(p[0],yb+0.95,m),A(p[0],Y+0.95,zc),0.03,PZN.ACE);}
  pzMuro("PZ_HOR",[A(a,yb,zd),A(b,yb,zd)],[A(a,Y,zd),A(b,Y,zd)],[39,zd-dir*9],0x7c7a70,0x4a4842);pzCaja("PZ_HOR",(a+b)/2,Y,zd+dir*0.1,b-a,0.95,0.24,0,PZN.GRA,{arriba:0x34373c});pzChoca((a+b)/2,Y,zd+dir*0.1,b-a,0.95,0.24);
  // cajas de las escaleras mecánicas: dos juntas al costado oriente
  const L=8.1,ax=e.o[1],bx=e.o[1]+e.d[1]*L;
  for(const x of [38.6,40,41.4]){ // barandillas de acero y goma negra
    const q=(z,y)=>A(x,y,z),lado=k=>{const d=k*0.07,P=[A(x+d,yb,ax),A(x+d,Y,bx),A(x+d,Y+0.95,bx),A(x+d,yb+0.95,ax)];k>0?pzP("PZ_MET",e.d[1]>0?P.slice().reverse():P,0x737b7f):pzP("PZ_MET",e.d[1]>0?P:P.slice().reverse(),0x737b7f);};lado(1);lado(-1);
    pzBarra("PZ_HOR",q(ax-e.d[1]*0.7,yb+0.97),q(ax,yb+0.99),0.065,0x121314,6);pzBarra("PZ_HOR",q(ax,yb+0.99),q(bx,Y+0.99),0.065,0x121314,6);pzBarra("PZ_HOR",q(bx,Y+0.99),q(bx+e.d[1]*0.5,Y+0.97),0.065,0x121314,6);
    pzCaja("PZ_MET",x,yb,ax-e.d[1]*0.36,0.14,0.95,0.72,0,0x737b7f);
    for(let i=0;i<14;i++){const t=(i+0.5)/14,z=lerp(ax,bx,t),y=lerp(yb,Y,t);pzChoca(x,y-0.4,z,0.16,1.35,L/14+0.02);}}
  for(const x of [39.3,40.7])for(let i=0;i<27;i++){const z=e.o[1]+e.d[1]*(i*0.3+0.15),y=e.y+e.dh*(i+1);pzCaja("PZ_MET",x,y,z,1.1,0.008,0.28,0,i%2?0x4c5255:0x565d60,{sinBase:true});pzCaja("PZ_MET",x,y,z-e.d[1]*0.14,1.1,0.012,0.03,0,0x9c8420,{sinBase:true});}
  for(let i=0;i<27;i+=1){const z=e.o[1]+e.d[1]*(i*0.3+0.03),y=e.y+e.dh*(i+1);pzCaja("PZ_HOR",37,y,z,2.9,0.006,0.05,0,0xa08a2c,{sinBase:true});} // cinta amarilla de la escalera fija
  // abajo: cortina metálica doblada y el techo del túnel venido encima
  for(let i=0;i<22;i++)pzCaja("PZ_MET",39,yb+i*0.125,zd-dir*(0.16+(i>3&&i<15?Math.sin((i-3)/12*3.14)*0.34:0)),6.6,0.12,0.04,0,dimc(0x6b7276,0.75+R()*0.35),{rol:i>3&&i<15?(R()-0.5)*0.03:0});
  pzChoca(39,yb,zd-dir*0.3,7,2.8,0.4);pzCaja("PZ_HOR",39,yb+2.78,zd-dir*0.2,7,0.42,0.4,0,0x5d5b54);
  for(let i=0;i<9;i++){const k=0.35+R()*0.8,x=36.2+R()*5.8,z=zd-dir*(0.5+R()*1.3);pzCaja("PZ_HOR",x,yb-0.08,z,k*1.5,k*0.55,k,R()*3,dimc(0x7c786e,0.7+R()*0.4),{cab:(R()-0.5)*0.7,rol:(R()-0.5)*0.7});}
  pzChoca(39,yb,zd-dir*0.9,6.4,0.42,1.3,"f");
  lightAt(0xc9a060,39,yb+2.2,zd-dir*2.2,0.24);pzCaja("E",42.3,yb+2.3,zd-dir*2.4,0.06,0.1,0.3,0,0xb08a4a); // una luz de emergencia que aguanta
}
function plazaAccesos(){
  const Y=PZM.Y,N=PZN;
  pzPabellon(-91.4,-76.6,"n",91);pzPabellon(-52,-37.2,"s",37);
  // cubo de servicio vidriado (ascensor)
  {const x0=30.2,x1=33.8,z0=-66.3,z1=-61.2,cx=32,cz=-63.75,R=aRand(66);
    for(const [ax,az,bx,bz,nx,nz] of [[x0,z0,x0,z1,-1,0],[x1,z0,x1,z1,1,0],[x0,z0,x1,z0,0,-1],[x0,z1,x1,z1,0,1]]){const L=Math.hypot(bx-ax,bz-az),yaw=ax===bx?Math.PI/2:0,n=2;
      pzCaja("PZ_HOR",(ax+bx)/2-nx*0.1,Y,(az+bz)/2-nz*0.1,L,0.5,0.2,yaw,N.GRA);pzCaja("PZ_MET",(ax+bx)/2-nx*0.06,Y+3,(az+bz)/2-nz*0.06,L+0.1,0.4,0.14,yaw,N.ACE);
      for(let i=0;i<n;i++){const e=R()*3|0,p=i/n,q=(i+1)/n,a=[ax+(bx-ax)*p,az+(bz-az)*p],b=[ax+(bx-ax)*q,az+(bz-az)*q];pzQ("PZ_VID",[a[0],Y+0.5,a[1]],[b[0],Y+0.5,b[1]],[b[0],Y+3,b[1]],[a[0],Y+3,a[1]],0x8c9c96,[[e*0.25+0.002,0],[e*0.25+0.248,0],[e*0.25+0.248,1],[e*0.25+0.002,1]]);
        pzCaja("PZ_MET",a[0],Y,a[1],0.09,3.2,0.09,0,N.ACE2);}}
    pzCaja("PZ_MET",cx,Y,cz,1.9,2.5,1.9,0,0x4d5457);pzCaja("PZ_MET",cx,Y+0.1,cz+0.96,0.95,2.1,0.03,0,0x71797d);pzCaja("PZ_HOR",cx,Y+3.4,cz,3.9,0.12,5.4,0,0x46484a);pzChoca(cx,Y,cz,3.6,3.5,5.1);mmAdd(cx,cz,3.6,5.1);}
  // tercer acceso, en el foso: la boca entra hacia el poniente, bajo la terraza (corte CC' de Mobil), con la reja doblada. Al norte, el muro del bloque rojo
  {const a=[62.75,-74.35],b=[62.72,-80.05],L=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),n=[(b[1]-a[1])/-L,(b[0]-a[0])/L],Q=(t,d)=>[a[0]+(b[0]-a[0])*t+n[0]*d,a[1]+(b[1]-a[1])*t+n[1]*d],YM=PZM.YM,ref=[Q(0.5,9)[0],Q(0.5,9)[1]],A=(t,d,y)=>{const p=Q(t,d);return [p[0],y,p[1]];};
    pzMuro("PZ_HOR",[[62.75,YM,-83.23],[69.15,YM,-80.01]],[[62.75,-0.25,-83.23],[69.15,-0.25,-80.01]],[66,-74],0x7e2c24,0x4a1c17);pzMuro("PZ_HOR",[A(0,0.02,YM),A(1,0.02,YM)],[A(0,0.02,YM+2.9),A(1,0.02,YM+2.9)],ref,N.OSC);
    const R=aRand(83);for(const t of [0.01,0.25,0.5,0.75,0.99]){const p=Q(t,0.12);pzCaja("PZ_HOR",p[0],YM,p[1],0.28,2.95,0.28,yaw,0x6e6b63);}
    {const p=Q(0.5,0.14);pzCaja("PZ_HOR",p[0],YM+2.85,p[1],L,0.4,0.36,yaw,PZC.HOR);}
    for(let m=0;m<4;m++){if(m===2)continue;const p=Q(0.13+m*0.245,0.14);for(let y=0.1;y<2.8;y+=0.13)pzCaja("PZ_MET",p[0],YM+y,p[1],L*0.22,0.024,0.03,yaw,0x656c70,{rol:m===1&&y>0.5&&y<2?(R()-0.5)*0.2:0,sinBase:true});}
    {const p=Q(0.6,0.95);for(let i=0;i<18;i++)pzCaja("PZ_MET",p[0]+n[0]*(i*0.1-0.9),YM+0.05+i*0.012,p[1]+n[1]*(i*0.1-0.9),1.5,0.024,0.03,yaw+0.15,0x656c70,{sinBase:true});} // la hoja caída
    for(let i=0;i<5;i++){const t=0.1+i*0.2,d=0.3;const p=Q(t,d-0.15);pzChoca(p[0],YM,p[1],1.4,2.9,0.9);}
    lightAt(0xb05a3a,Q(0.62,1.2)[0],YM+2.2,Q(0.62,1.2)[1],0.3);}
  // poste de la estación: aro y letra chica
  {const x=44.9,z=-35.6,h=5.4;pzBarra("PZ_MET",[x,Y,z],[x,Y+h-1,z],0.09,0x1e2022,12);pzCaja("PZ_HOR",x,Y,z,0.5,0.12,0.5,0,PZC.HO2);pzChoca(x,Y,z,0.24,4.6,0.24);
    const P=(a,r)=>[x+Math.cos(a)*r,Y+h-0.4+Math.sin(a)*r*0.8,z];for(let i=0;i<24;i++)pzBarra("PZ_MET",P(i/24*6.2832,0.72),P((i+1)/24*6.2832,0.72),0.055,0xa4abae,6);
    const M=[[-0.34,-0.3],[-0.34,0.3],[0,-0.08],[0.34,0.3],[0.34,-0.3]],y=Y+h-0.4;for(let i=0;i<4;i++)pzBarra("PZ_MET",[x+M[i][0],y+M[i][1],z],[x+M[i+1][0],y+M[i+1][1],z],0.055,0x9c2a24,4);}
  pzEscotilla();
}
/* ---- la escotilla de PM-01: pegada a la esquina nororiente del pabellón B; el punto de llegada (44, -52,4) queda libre ---- */
function pzEscotilla(){
  const Y=PZM.Y,x=46.1,z=-53.1,O=0x5a4632,H=0x4d5254;
  for(const [a,b,w,d] of [[0,-0.85,2.3,0.14],[0,0.85,2.3,0.14],[-1.08,0,0.14,1.56],[1.08,0,0.14,1.56]]){pzCaja("PZ_HOR",x+a,Y,z+b,w,0.34,d,0,0x7a766c);}
  pzCaja("PZ_HOR",x,Y+0.01,z,2,0.02,1.56,0,PZN.OSC);
  for(const s of [-1,1]){const c=x+s*1.34;pzCaja("PZ_MET",c,Y+0.3,z,0.05,1.05,1.6,0,O,{rol:-s*0.42});for(const k of [-0.5,0.5])pzCaja("PZ_MET",c-s*0.04,Y+0.36,z+k,0.06,0.9,0.07,0,H,{rol:-s*0.42});}
  for(const k of [-0.24,0.24])pzBarra("PZ_MET",[x+k,Y,z-0.72],[x+k,Y+1.15,z-0.72],0.028,H,6);for(let i=0;i<4;i++)pzBarra("PZ_MET",[x-0.24,Y+0.2+i*0.29,z-0.72],[x+0.24,Y+0.2+i*0.29,z-0.72],0.018,H,6);
  // farol a pilas y sacos alrededor
  pzCaja("PZ_MET",x+1.6,Y,z+0.75,0.16,0.24,0.16,0.4,0x3c3a30);pzCaja("E",x+1.6,Y+0.07,z+0.75,0.17,0.1,0.17,0.4,0xd9a860);lightAt(0xffb868,x+1.2,Y+0.9,z+0.5,0.42);
  for(let i=0;i<7;i++)pzCaja("PZ_LON",x-1.1+i*0.42,Y+(i%2)*0.02,z-1.25,0.5,0.2,0.28,0.1*(i%3-1),dimc(0x6e6450,0.8+(i%3)*0.12));for(let i=0;i<5;i++)pzCaja("PZ_LON",x-0.8+i*0.42,Y+0.19,z-1.24,0.5,0.2,0.28,-0.08*(i%3-1),dimc(0x6e6450,0.75+(i%3)*0.12));
  pzChoca(x,Y,z,2.3,0.34,1.84);pzChoca(x-1.34,Y,z,0.3,1.2,1.6);pzChoca(x+1.34,Y,z,0.3,1.2,1.6);pzChoca(x+0.1,Y,z-1.25,3,0.4,0.3);
  USE.push({x:44,z:-52.4,y:0,r:3.4,txt:"ESCOTILLA · BAJAR AL REFUGIO",pm:0,fn:()=>typeof escenas!=="undefined"&&escenas?escenas.go("metro-pm01",{zone:"base"}):toast("REFUGIO PM-01","#d8b474")});
}

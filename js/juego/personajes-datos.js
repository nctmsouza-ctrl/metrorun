/* Cyber-Vet · js/juego/personajes-datos.js — paletas, piezas vóxel del jugador y perro, y curvas mocap.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const PALH={
  h:"#6a3cd0",H:"#a77dff",o:"#ff8a1f",O:"#e89a86",s:"#dca07c",S:"#b4744f",e:"#120a24",m:"#9a3a40",
  a:"#ff3fd8",u:"#38f4ff",l:"#ffb030",x:"#3a4668",X:"#283250",
  j:"#2f7fa8",J:"#1f5878",w:"#e6eef5",b:"#34344a",y:"#ffd23f",p:"#566a3e",P:"#3f5030",q:"#6e8454",
  k:"#46322a",K:"#221619",r:"#ff3050",v:"#38ff80",
  M:"#9a8a7a",N:"#6a5a4c",Y:"#ffe14a",c:"#22e8ff",R:"#ff2040",d:"#3d3458",D:"#5e5088",g:"#9a9ab8",t:"#6a5a7e",T:"#41304f",B:"#d8f4ff"
};
const PAL={};
for(const k in PALH){const c=new THREE.Color(PALH[k]);PAL[k]=[c.r,c.g,c.b];}
const FACE_DEFS=[
  {n:[1,0,0],g:[1,0,0],s:0.78,v:[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]},
  {n:[-1,0,0],g:[-1,0,0],s:0.7,v:[[0,0,1],[0,1,1],[0,1,0],[0,0,0]]},
  {n:[0,1,0],g:[0,-1,0],s:1.08,v:[[0,1,0],[0,1,1],[1,1,1],[1,1,0]]},
  {n:[0,-1,0],g:[0,1,0],s:0.5,v:[[0,0,1],[0,0,0],[1,0,0],[1,0,1]]},
  {n:[0,0,1],g:[0,0,1],s:0.62,v:[[1,0,1],[1,1,1],[0,1,1],[0,0,1]]},
  {n:[0,0,-1],g:[0,0,-1],s:0.95,v:[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]}
];
const ACC="aulzc",ACCK="culaz";
const V=0.0225,H0=35*V,V2=0.052;
const rf=(a,b,t)=>a+(b-a)*t;
const hsh=(a,b,c)=>{
  let n=(a*374761393+b*668265263+c*1274126177)|0;
  n=Math.imul(n^(n>>>13),1274126177);
  return(((n^(n>>>16))>>>0)%1000)/1000;
};
const camo=(x,y,z)=>{const n=hsh((x/2)|0,(y/3)|0,(z/2)|0);return n<0.26?"P":n<0.5?"q":"p";};
function lim(h,mrx,mrz,rxf,rzf,col){const w=2*Math.ceil(mrx)+1,d=2*Math.ceil(mrz)+1,cx=(w-1)/2,cz=(d-1)/2;
  return {
    w,h,d,f:(x,y,z)=>{
      const t=h>1?y/(h-1):0,rx=rxf(t),rz=rzf(t),dx=x-cx,dz=z-cz;
      if(dx*dx/(rx*rx)+dz*dz/(rz*rz)>1.04)return null;
      return col(x,y,z,dx,dz,t,h);
    }
  };
  }
function fromMaps(front,back,D){
  const h=front.length,w=front[0].length;
  return {w,h,d:D,f:(x,y,z)=>{
    const m=(z===0||!back)?front:back;
    const c=m[y][x];
    return c==="."?null:c;
  }
  };
}
const KIT=fromMaps(["wwwwwww","wwwvwww","wwvvvww","wwwvwww","wwwwwww"],null,3);
const SHIN=lim(15,3.6,3.6,t=>2.2+1.5*Math.sin(Math.PI*clamp(t*1.2,0,1)),t=>2.2+1.4*Math.sin(Math.PI*clamp(t*1.2,
0,1)),(x,y,z,dx,dz,t,h)=>{
  if(y>=h-6){if(y===h-6)return"u";return y===h-1?"K":"k";}
  if(y<=3)return"X";
  return"x";});
const THIGH=lim(16,4.6,4.6,t=>rf(4.3,3.2,t),t=>rf(4.2,3.1,t),(x,y,z,dx,dz,t,h)=>{
  const rx=rf(4.3,3.2,t);
  if(Math.abs(dx)>rx-1.4&&Math.abs(dz)<1.3&&y>=2&&y<=h-4)return"a";
  if(y>=h-3)return"X";return"x";});
const FOOT={
  w:5,h:4,d:8,f:(x,y,z)=>{
    if(y===3){return(x===0||x===4)&&z>=1&&z<=6?"u":"K";
    }if(z===0&&(y<2||x===0||x===4))return null;
    if(z===0&&y===2)return"K";
    if(y===0&&z>=2&&z<=4&&x===2)return"w";
    return"k";
  }
};
const TOE={
  w:5,h:3,d:4,f:(x,y,z)=>{
    if(y===2)return"K";
    if(z===3&&(y===0||x===0||x===4))return null;
    if(z===3&&y===1)return"K";
    return"k";
  }
};
const PELVIS=lim(6,6.8,4.4,t=>6.5,t=>4.2,(x,y,z,dx,dz)=>{if(y<=1){if(dz<-2.6&&Math.abs(dx)<=1.4)return"u";return"K";}return"x";});
const ABDO=lim(7,6.4,4.5,t=>rf(5.7,6.2,t),t=>rf(4,4.3,t),(x,y,z,dx,dz,t,h)=>{
  if(y>=h-2)return"u";
  if(dz<-3&&Math.abs(dx)<=0.6)return"u";
  return y>=h-3?"J":"j";
});
const CHEST=lim(11,7.7,5.2,t=>t<0.13?rf(4.2,7.4,t/0.13):rf(7.4,5.9,(t-0.13)/0.87),t=>rf(4.3,4.7,t),(x,y,z,dx,dz,t,h)=>{
  if(y<=1&&Math.abs(dx)<4.8)return"w";
  if(dz<-3.2&&Math.abs(dx)<=0.6&&y>=2)return"u";
  if(dz<-3){const px=Math.round(dx+4),py=y-4;if(px>=-1&&px<=1&&py>=0&&py<=2)return(px===0||py===1)?"v":"w";}
  if(dz<-3&&Math.abs(Math.abs(dx)-2.2)<=0.5&&y>=2)return"a";
  if(y===h-1)return"a";
  if(y>=h-3&&dz<-1)return"J";
  if(Math.abs(dx)>6.2&&y>=2&&y<=3)return"a";
  return((x+y)%3===0&&hsh(x,y,z)>0.4)?"J":"j";});
const NECK=lim(3,2.4,2.4,t=>2.1,t=>2.1,()=>"S");
const HW=11,HH=13,HD=11;
const hsolid=(x,y,z)=>{
  const ty=Math.max(0,(y-8)/4.5),rx=5.6*(1-0.3*ty),rz=5.8*(1-0.16*ty);
  const dx=(x-5)/rx,dy=(y-5.9)/6.8,dz=(z-5.3)/rz;
  return dx*dx+dy*dy+dz*dz<=1.02;
};
const HEAD={w:HW,h:HH,d:HD,f:(x,y,z)=>{
  if(!hsolid(x,y,z))return null;
  const front=!hsolid(x,y,z-1),ex=Math.abs(x-5);
  if(front&&y>=3&&y<=7&&ex<=4){
    if(y===3||y===7)return"K";
    const G=[["ccc","c.c","ccc"],["c.c",".c.",".c."],["ccc","cc.","ccc"]],gi=(x-1)/3|0,gx=(x-1)%3;
    if(x>=1&&x<=9){const ch=G[gi][y-4][gx];return ch==="c"?"c":"e";}return"K";}
  if(ex>=5&&y>=4&&y<=6)return y===5?"u":"K";
  if(!front&&y===4)return"K";
  if(y<=2)return hsh(x,y,z)>0.72?"H":"h";
  if(y===3||(y<=6&&ex>=5)||(!front&&z>=8&&y<=10))return hsh(x,y,z)>0.78?"H":"h";
  if(ex>=5&&y>=7&&y<=8)return y===8?"u":"s";
  if(front){
    if((x===2||x===3||x===7||x===8)&&(y===7||y===8))return(y===7&&(x===2||x===7))?"B":"e";
    if(x===5&&y===9)return"S";
    if(y===10&&x>=4&&x<=6)return"m";
    if(y===9&&(x===1||x===9))return"O";
  }
  if(y>=11)return"S";
  return"s";}};
const HAIR=lim(13,2,2,t=>rf(1.9,0.9,t),t=>rf(1.9,0.9,t),(x,y,z,dx,dz,t,h)=>{
  if(y>=h-3&&Math.abs(dx)<=0.6&&dz<0)return"a";
  return hsh(x,y,z)>0.78?"H":"h";
});
const UARM=lim(11,3,3,t=>rf(2.8,2.3,t),t=>rf(2.8,2.3,t),(x,y,z,dx,dz,t,h)=>{if(y===4)return"a";return y>=h-2?"J":"j";});
const FARM=lim(11,2.6,2.6,t=>rf(2.3,1.7,t),t=>rf(2.3,1.7,t),(x,y,z,dx,dz,t,h)=>y<=6?"j":y===7?"a":y===8?"K":"K");
const HAND={w:4,h:6,d:3,f:(x,y,z)=>{if(y===5&&(x===0||x===3))return null;return y<=2?"K":(y===3?"D":"K");}};
const GUN={
  w:3,h:6,d:10,f:(x,y,z)=>{
    if(y<=2){
      if(z===0&&y===1&&x===1)return"c";
      if(y===0&&x===1)return"M";
      return(x===1||y===1)?"N":null;
    }
    if(z>=6&&z<=8&&y>=3&&x===1)return"N";
    return null;
  }
};
const PACK={w:9,h:10,d:5,f:(x,y,z)=>{
  if(y===0&&(x<=1||x>=7))return null;
  if(z===4&&y>=3&&y<=7&&x>=2&&x<=6){const px=x-4,py=y-5;return(px===0||py===0)?"v":"w";}
  if(z===4&&(x===0||x===8)&&y>=1&&y<=8)return"u";
  if(y===9)return"a";return y<=2?"X":"d";}};
// cyber-perro
const DBODY={w:6,h:5,d:10,f:(x,y,z)=>{if(y===0&&(x===2||x===3)&&z%3!==2)return"c";if(z%5===0&&y>0)return"N";return "M";}};
const DHEAD={
  w:5,h:6,d:5,f:(x,y,z)=>{
    if(y===0)return(x===0||x===4)?"N":null;
    if(z===0&&y===3)return"Y";
    if(z===0&&y===4&&(x===0||x===4))return"N";
    return "M";
  }
};
const DUP={w:2,h:3,d:2,f:(x,y,z)=>y===2?"K":"N"},DLO={w:2,h:3,d:2,f:(x,y,z)=>y===0?"K":"N"},DTAIL={w:1,h:1,d:4,f:()=>"N"};
/* Ciclo de carrera medido de mocap real (CMU, sujeto 9: 7 ciclos, 12 muestras por ciclo) */
const MC={
  th:[0.563,0.446,0.324,0.2,-0.015,-0.252,-0.357,-0.258,-0.031,0.226,0.496,0.654],
  kn:[0.83,0.57,0.525,0.614,0.55,0.417,0.646,0.934,1.373,1.691,1.755,1.512],
  an:[-0.106,-0.074,-0.009,0.051,0.013,-0.147,-0.555,-0.576,-0.518,-0.407,-0.289,-0.224],
  to:[0.0,0.0,0.0,0.0,0.0,0.0,0.184,0.204,0.152,0.051,0.0,0.0],
  arm:[-0.693,-0.608,-0.467,-0.285,-0.112,-0.035,-0.159,-0.245,-0.371,-0.525,-0.671,-0.758],
  elb:[1.677,1.7,1.726,1.785,1.851,1.932,1.883,1.803,1.698,1.62,1.604,1.638],
  roll:[0.071,0.057,0.019,-0.036,-0.074,-0.091,-0.071,-0.057,-0.019,0.036,0.074,0.091],
  yaw:[0.012,0.032,0.055,0.075,0.056,0.055,-0.012,-0.032,-0.055,-0.075,-0.056,-0.055],
  syaw:[0.125,0.129,0.104,0.064,0.007,-0.082,-0.125,-0.129,-0.104,-0.064,-0.007,0.082],
  lift:[0.034,0.001,0.0,0.0,0.0,0.041,0.034,0.001,0.0,0.0,0.0,0.041]
};
MC.fp=MC.th.map((t,i)=>t-MC.kn[i]+MC.an[i]);

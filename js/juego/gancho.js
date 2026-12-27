/* Metrorunners · js/juego/gancho.js — el gancho del ingeniero: se agarra de un muro o de un techo y lo lleva volando hasta ahí.
   Mueve al jugador, así que va en redPaso, igual en el servidor y en el navegador: el comando lleva la dirección en un número y los dos lados
   buscan el mismo punto con las mismas cajas. Mientras dura reemplaza a la física (torreMover). Números en CONFIG.habilidades.ingeniero.definitiva;
   el cable que se ve, en habilidades-cuerpo.js. Se carga también en Node. Script clásico: el orden de carga de index.html importa. */
"use strict";
// gaF: 0 nada · 1 hacia el muro · 2 pasa el borde del techo. gaX, gaY, gaZ: a dónde va ahora · gaA, gaB, gaC: dónde pisa después (gaB -1000: en ninguna parte, cae). gaR: s hasta el próximo
const GAN_ST=["gaF","gaX","gaY","gaZ","gaA","gaB","gaC"],GAN_=1e6,GAN_Y=4096,GAN_P=1024;
const ganchoComando=n=>n<=-GAN_&&n>-GAN_-GAN_Y*GAN_P;
// la dirección d en un número, y de vuelta
function ganchoCodigo(d){
  const y=Math.round((Math.atan2(d[0],d[2])/(2*Math.PI)+0.5)*GAN_Y)%GAN_Y,p=clamp(Math.round((Math.asin(clamp(d[1],-1,1))/Math.PI+0.5)*GAN_P),0,GAN_P-1);
  return -(GAN_+y*GAN_P+p);
}
function ganchoLee(n){
  const k=-n-GAN_,y=(Math.floor(k/GAN_P)/GAN_Y-0.5)*2*Math.PI,p=((k%GAN_P)/GAN_P-0.5)*Math.PI,c=Math.cos(p);
  return [Math.sin(y)*c,Math.sin(p),Math.cos(y)*c];
}
const ganchoCabe=(x,y,z)=>!qBoxes(x-R,x+R,z-R,z+R).some(b=>overlaps(b,x,y,z));
// ¿pasa el cuerpo derecho de un punto a otro?
function ganchoPasa(x,y,z,X,Y,Z){
  const n=Math.ceil(Math.hypot(X-x,Y-y,Z-z)/0.3);
  for(let i=1;i<=n;i++){const u=i/n;if(!ganchoCabe(lerp(x,X,u),lerp(y,Y,u),lerp(z,Z,u)))return false;}
  return true;
}
// a dónde lleva desde s en la dirección (a,b,c): {de: hasta el muro, a: dónde pisa o null}. null si no hay de qué agarrarse o algo estorba
function ganchoDonde(s,a,b,c){
  const H=HAB.ingeniero.definitiva,oy=s.y+alturaTiro(s),l=rayoMuro(s.x,oy,s.z,a,b,c,H.alcance);
  if(l>=H.alcance-0.01||l<H.minimo)return null;
  const x=s.x+a*l,y=oy+b*l,z=s.z+c*l,h=Math.hypot(a,c),sale=s.y+0.12;
  if(Math.abs(pisoBajo(x+a*0.05,y+0.1,z+c*0.05)-y)<0.12&&b<0&&ganchoCabe(x,y+0.05,z)) // le dio a algo por arriba: se para ahí. En el mismo piso no: no es para arrastrarse por la calle
    return Math.abs(y-s.y)>0.6&&ganchoPasa(s.x,sale,s.z,x,y+0.05,z)?{de:[x,y+0.05,z],a:null}:null;
  if(h<0.2)return null; // derecho para arriba: un cielo
  const ux=a/h,uz=c/h,atras=R/Math.max(Math.abs(ux),Math.abs(uz))+0.08,X=x-ux*atras,Z=z-uz*atras; // el cuerpo queda por fuera del muro
  const tx=x+ux*(R+0.35),tz=z+uz*(R+0.35),techo=pisoBajo(tx,y+H.borde,tz);
  if(techo>=y-0.3&&ganchoCabe(tx,techo+0.03,tz)&&ganchoCabe(X,techo+0.15,Z)&&ganchoPasa(s.x,sale,s.z,X,techo+0.15,Z)&&ganchoPasa(X,techo+0.15,Z,tx,techo+0.15,tz))
    return {de:[X,techo+0.15,Z],a:[tx,techo+0.03,tz]};
  const Y=Math.max(y-1.3,pisoBajo(X,y+0.1,Z)+0.05);
  return ganchoPasa(s.x,sale,s.z,X,Y,Z)?{de:[X,Y,Z],a:null}:null;
}
function ganchoTira(s,a,b,c){
  if(s.gaR>0||s.agT>0||s.dashT>0||s.inmovil||s.pm||s.hp<=0||torreOcupado(s))return false;
  const g=ganchoDonde(s,a,b,c);if(!g)return false;
  const [A,B,C]=g.a||[0,-1000,0];
  Object.assign(s,{gaF:1,gaX:g.de[0],gaY:g.de[1],gaZ:g.de[2],gaA:A,gaB:B,gaC:C,gaR:HAB.ingeniero.definitiva.recarga*0.95,sliding:false,sigilo:false,camina:false,dashT:0,flipT:0,face:Math.atan2(-a,-c)});
  s.y+=0.12;s.onGround=false;
  return true;
}
// un paso del viaje; devuelve true si se hizo cargo del movimiento
function ganchoPaso(s,dt,inp){
  const H=HAB.ingeniero.definitiva,dx=s.gaX-s.x,dy=s.gaY-s.y,dz=s.gaZ-s.z,L=Math.hypot(dx,dy,dz)||1e-6,v=H.vel*(s.gaF===2?0.35:1),m=Math.min(L,v*dt);
  if(s.hp<=0||s.inmovil||s.agT>0){s.gaF=0;return false;}
  const ux=dx/L,uy=dy/L,uz=dz/L,sale=(k,sube)=>{s.gaF=0;s.vx=ux*v*k;s.vz=uz*v*k;s.vy=sube;};
  if(inp.jumpPressed){sale(H.suelta,Math.max(3.5,uy*v*H.suelta));sfx("jump");return true;} // se suelta en el aire y sigue de largo
  const x=s.x+ux*m,y=s.y+uy*m,z=s.z+uz*m;
  if(!ganchoCabe(x,y,z)){sale(0,0);return false;} // se cerró una puerta o algo se movió: cae ahí
  s.x=x;s.y=y;s.z=z;s.vx=ux*v;s.vy=0;s.vz=uz*v;s.onGround=s.sprinting=s.wallTouch=false;
  if(m<L-1e-6)return true;
  if(s.gaF===1&&s.gaB>-999){s.gaF=2;s.gaX=s.gaA;s.gaY=s.gaB;s.gaZ=s.gaC;return true;}
  sale(s.gaF===2?0.6:0,0);sfx("land");
  return true;
}
// el jugador de este PC lo aprieta: hacia lo que tiene en la mira
function ganchoUsa(H){
  if(st.gaR>0||st.agT>0||st.dashT>0||torreOcupado(st)||enRed&&red.usar)return false;
  const n=ganchoCodigo(habMira(H.alcance).d),d=ganchoLee(n);
  if(!ganchoDonde(st,...d))return habNo("APUNTA A UN MURO O AL BORDE DE UN TECHO, SIN NADA EN MEDIO");
  if(enRed)red.usar=n;else ganchoTira(st,...d);
  sfx("clava");tone(900,240,0.18,"sawtooth",0.04);
  return true;
}

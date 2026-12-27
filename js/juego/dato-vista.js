/* Metrorunners · js/juego/dato-vista.js — «El dato de Rubén» en pantalla: lo dice por radio una vez ya afuera, se marca en el mapa y con un farol al lado del mueble, y se avisa al encontrarlo. Reglas en dato.js.
   Solo navegador. Script clásico: va después de racha-vista.js. */
"use strict";
const DATV={dicho:"",desde:0,i:-1,g:null}; // desde: cuándo se encontró el último, en s de la salida · i, g: el mueble marcado y su farol
const datoHay=()=>ciclo.on&&!red.duelo&&!introActiva(INT.p)?datoCual(ciclo.alijo):-1;
function datoSuceso(e){
  sfx("recoge");tone(330,494,0.5,"sine",0.05);toast((e.mio||!enRed?"ERA EL DATO DE RUBÉN":"ENCONTRARON EL DATO DE RUBÉN")+" · +"+DAT_.xp+" XP","#83ffd7",true);addXP(DAT_.xp);
  if(ciclo.salida)DATV.desde=ciclo.salida.t||0; // el que sigue lo nombra después, con calma
  if(!enRed)cicloGuardar();
}
// el mismo farol que se ve al lado del mueble; en el mapa grande, con el nombre
function datoMapa(c,X,Z,grande){
  const i=datoHay();if(i<0)return;
  const q=CAJAS[i],x=X(q.x),z=Z(q.z),u=grande?1.5:0.85,caja=(a,b,w,h)=>c.fillRect(x+a*u,z+b*u,w*u,h*u);
  c.fillStyle="#000";c.beginPath();c.arc(x,z,9*u,0,6.2832);c.fill();
  c.fillStyle=MAPA.ocre;caja(-4,4,8,2.5);caja(-3,-5,6,2);caja(-1,-7,2,1.5);c.fillStyle="#ffe9b8";caja(-2.6,-2.4,5.2,5.8);
  if(grande){c.fillStyle=MAPA.papel;const t="EL DATO DE RUBÉN";c.strokeText(t,x,z-18);c.fillText(t,x,z-18);}
}
// el farol y el cartón, en el suelo delante del mueble, a la izquierda: a la derecha lo taparía el arma. El que ya se encontró queda ahí, apagado, hasta que uno se aleja
function datoMarca(i){
  const c=CAJAS[DATV.i],lejos=!c||Math.hypot(c.x-st.x,c.z-st.z)>28;
  if(DATV.i!==i){if(DATV.g)DATV.g.userData.farol.userData.prende(false);if(lejos){DATV.i=-1;if(DATV.g)DATV.g.visible=false;}}
  if(i<0||DATV.i>=0)return;
  const q=CAJAS[i],m=q.m;if(!m||Math.hypot(q.x-st.x,q.z-st.z)>SUE_VE)return; // todavía no se sabe dónde quedó el mueble (sueloUbica)
  const M=SUE.muebles[m.mueble].mide,co=Math.cos(m.giro),se=Math.sin(m.giro),X=(x,z)=>[m.x+x*co+z*se,m.z-x*se+z*co],f=M[2];
  const cabe=([x,z])=>!qBoxes(x-0.14,x+0.14,z-0.14,z+0.14).some(b=>b.x0<x+0.14&&b.x1>x-0.14&&b.z0<z+0.14&&b.z1>z-0.14&&b.y1>m.y+0.05&&b.y0<m.y+0.5)&&Math.abs(groundYAt(x,z,m.y+0.3)-m.y)<0.12;
  const lados=[X(-M[0]-0.05,f+0.5),X(-M[0]+0.12,f+0.55),X(M[1]+0.1,f+0.42),X(0,f+0.5)],p=lados.find(cabe)||lados[3];
  if(!DATV.g){const g=DATV.g=new THREE.Group(),o=rubenFarol(),k=rubenCarton();k.position.set(0.31,0,0.06);k.rotation.y=-0.12;k.scale.setScalar(1.5);g.add(o,k);g.userData.farol=o;scene.add(g);}
  DATV.g.position.set(p[0],m.y,p[1]);DATV.g.rotation.y=m.giro;DATV.g.userData.farol.userData.prende(true);DATV.g.visible=true;DATV.i=i;
}
// un cuadro (lo llama updPend)
function updDato(){
  if(!enRed&&!paused)for(const e of datoPaso(SUE_SOLO,ciclo.alijo,players))datoSuceso({...e,mio:true});
  const i=datoHay();updRacha();datoMarca(i);if(i<0)return;
  if((ciclo.salida?.t||0)<DATV.desde)DATV.desde=0; // salida nueva
  const k=ciclo.alijo.dat.s+":"+ciclo.alijo.dat.n;
  if(DATV.dicho!==k&&ciclo.fuera&&!paused&&!RADIO.va&&(ciclo.salida?.t||0)>DATV.desde+DAT_.avisa&&calTranquila(players[0])){DATV.dicho=k;const t=datoDe(ciclo.alijo).dice;radio(t,t,"#ffcf8a","RUBÉN");}
}

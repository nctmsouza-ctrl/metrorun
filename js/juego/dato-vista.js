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
function datoSigno(c,x,z,u=1){u*=0.85;const caja=(a,b,w,h)=>c.fillRect(x+a*u,z+b*u,w*u,h*u);
  c.fillStyle="#000";c.beginPath();c.arc(x,z,9*u,0,6.2832);c.fill();
  c.fillStyle=MAPA.papel;caja(-4,4,8,2.5);caja(-3,-5,6,2);caja(-1,-7,2,1.5);c.fillStyle=MAPA.polvo;caja(-2.6,-2.4,5.2,5.8);
}
function datoMapa(c,X,Z,grande){
  const i=datoHay();if(i<0)return;const q=CAJAS[i],x=X(q.x),z=Z(q.z);datoSigno(c,x,z,grande?1.7:1);
  if(grande){c.fillStyle=MAPA.papel;const t="EL DATO DE RUBÉN";c.strokeText(t,x,z-18);c.fillText(t,x,z-18);}
}
// el farol y el cartón, en el suelo delante del mueble, a la izquierda: a la derecha lo taparía el arma. El que ya se encontró queda ahí, apagado, hasta que uno se aleja
function datoMarca(i){
  const c=CAJAS[DATV.i],lejos=!c||Math.hypot(c.x-st.x,c.z-st.z)>28;
  if(DATV.i!==i){if(DATV.g){DATV.g.userData.farol.userData.prende(false);DATV.g.userData.vitrina.visible=false;}if(lejos){DATV.i=-1;if(DATV.g)DATV.g.visible=false;}}
  if(i<0||DATV.i>=0)return;
  const q=CAJAS[i],m=q.m;if(!m||Math.hypot(q.x-st.x,q.z-st.z)>SUE_VE)return; // todavía no se sabe dónde quedó el mueble (sueloUbica)
  const M=SUE.muebles[m.mueble].mide,co=Math.cos(m.giro),se=Math.sin(m.giro),X=(x,z)=>[m.x+x*co+z*se,m.z-x*se+z*co],f=M[2];
  const cabe=([x,z])=>!qBoxes(x-0.14,x+0.14,z-0.14,z+0.14).some(b=>b.x0<x+0.14&&b.x1>x-0.14&&b.z0<z+0.14&&b.z1>z-0.14&&b.y1>m.y+0.05&&b.y0<m.y+0.5)&&Math.abs(groundYAt(x,z,m.y+0.3)-m.y)<0.12;
  const lados=[[-M[0]-0.05,f+0.5],[-M[0]+0.12,f+0.55],[M[1]+0.1,f+0.42],[0,f+0.5]],l=lados.find(q=>cabe(X(...q)))||lados[3],p=X(...l);
  if(!DATV.g){const g=DATV.g=new THREE.Group(),o=rubenFarol(),k=rubenCarton();k.position.set(0.31,0,0.06);k.rotation.y=-0.12;k.scale.setScalar(1.5);const v=g.userData.vitrina=glow(0xff9238,1,1,0.55);v.material.color.multiplyScalar(4.5);g.add(o,k,v);g.userData.farol=o;scene.add(g);}
  {const [y,x0,x1,z0,,alto]=SUE.muebles[m.mueble].rep[0],v=DATV.g.userData.vitrina;v.position.set((x0+x1)/2-l[0],y+Math.min(alto,0.36)/2,z0+0.03-l[1]);v.scale.set((x1-x0)*1.5,Math.min(alto,0.36)*2.2,1);v.visible=true;} // lo prometido, a contraluz en su repisa
  DATV.g.position.set(p[0],m.y,p[1]);DATV.g.rotation.y=m.giro;DATV.g.userData.farol.userData.prende(true);DATV.g.visible=true;DATV.i=i;
}
// cuántas de las primeras cosas del punto i son las del dato (datoPaso las pone adelante); 0 si no es ese
const datoCuantas=(i,p)=>{const n=i===datoHay()?sueloParte(datoDa(ciclo.alijo,0)).length:0;return p.L.length>=n?n:0;};
const datoClave=()=>ciclo.alijo.dat.s+":"+ciclo.alijo.dat.n+(ciclo.alijo.dat.q||"");
const datoPara=()=>DAT_.gente[ciclo.alijo.dat?.q]; // lo que pide la gente: {n, t, para, dice}, si algo
const datoFrase=()=>(datoPara()||datoDe(ciclo.alijo)).dice;
// lo dice Rubén al volver, cuando aparece en el cierre; ya no lo repite afuera
function datoDice(){if(recibeVecinoDice())return; // habla quien salió a esperarte (recibe-animo.js)
  if(datoHay()<0||SAL.luto&&!datoPara())return; // si acaba de morir alguien, el botín espera: lo dice afuera
  DATV.dicho=datoClave();radioContesta(datoFrase(),"#ffcf8a","RUBÉN");}
// un cuadro (lo llama updPend)
function updDato(){
  if(!enRed&&!paused)for(const e of datoPaso(SUE_SOLO,ciclo.alijo,players,VECV.v))datoSuceso({...e,mio:true});
  const i=datoHay();updRacha();datoMarca(i);if(i<0)return;
  if((ciclo.salida?.t||0)<DATV.desde)DATV.desde=0; // salida nueva
  const k=datoClave();
  if(DATV.dicho!==k&&ciclo.fuera&&!paused&&!RADIO.va&&(ciclo.salida?.t||0)>DATV.desde+DAT_.avisa&&calTranquila(players[0])){DATV.dicho=k;const t=datoFrase();radio(t,t,"#ffcf8a","RUBÉN");}
}

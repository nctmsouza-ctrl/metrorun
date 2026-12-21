/* Metrorunners · js/core/red-bultos.js — en la partida en red, los bultos que se dejan en la calle: los tiene el servidor, así que todos ven los mismos y cualquiera saca.
   Del navegador: ["bulto","pon","cosa:cuántas:segundos de aire:número del bulto"] y ["bulto","saca","número:cosa:cuántas"]. De vuelta, los sucesos bultoDa y bultoNo.
   Quien deja algo ya lo descontó de su mochila; lo que no cupo le vuelve. En pantalla: js/juego/saqueo-bandeja.js. Script clásico: el orden de carga importa. */
"use strict";
const BUL={cerca:2.5,maximo:24,filas:10}; // m a los que se junta con otro bulto · cuántos por sala: al pasarse, se va el más viejo · alto de la cuadrícula
const bultoCuad=()=>crearCuadricula(CONFIG.inventario.bandeja,BUL.filas,id=>CONFIG.inventario.piezas[id]);
const bultoCabe=(b,id,n)=>{const c=bultoCuad();c.ajustar(new Map(Object.entries(b.Q)));return Math.min(n,c.cabe(id,n));};
const bultoA=(b,s,r)=>Math.hypot(b.x-s.x,b.z-s.z)<r&&Math.abs(b.y-s.y)<1.5+CIR.margen;
function bultoUsar(w,j,accion,dato){
  const P=String(dato).split(":"),s=j.st,L=w.bultos||(w.bultos=[]),ev=e=>w.mis.ev.push(["ciclo",{...e,j:j.id}]);
  const saca=accion==="saca",id=saca?P[1]:P[0],n=+(saca?P[2]:P[1]);
  if(!Object.hasOwn(CONFIG.inventario.piezas,id)||!(Number.isInteger(n)&&n>0&&n<=1000))return;
  if(saca){
    const b=L.find(b=>b.n===+P[0]),k=b&&!w.duelo&&!s.pm&&!s.inmovil&&bultoA(b,s,BUL.cerca+CIR.margen)?Math.min(n,b.Q[id]||0):0;
    if(!k)return; // otro llegó primero
    if((b.Q[id]-=k)<=0)delete b.Q[id];
    armSaca(b,j.arm,id);
    ev({t:"bultoDa",id,n:k,cart:id==="cartucho"?b.cart.splice(0,k):[]});
    if(!Object.keys(b.Q).length)L.splice(L.indexOf(b),1);
  }else if(accion==="pon"){
    const seg=clamp(+P[2]||0,0,AIRE_.cartuchos.militar),no=n=>ev({t:"bultoNo",id,n,seg});
    if(w.duelo||s.pm)return no(n);
    let b=L.find(b=>b.n===+P[3]&&bultoA(b,s,BUL.cerca+CIR.margen))||L.find(b=>bultoA(b,s,BUL.cerca));
    if(!b){w.nBulto=(w.nBulto||0)+1;b={n:w.nBulto,x:red2(s.x),y:red2(s.y),z:red2(s.z),Q:{},cart:[],armas:{}};}
    const k=bultoCabe(b,id,n);
    if(k<n)no(n-k);
    if(k<=0)return;
    if(!L.includes(b)){if(L.length>=BUL.maximo)L.shift();L.push(b);}
    b.Q[id]=(b.Q[id]||0)+k;armGuarda(b,j.arm,id);
    if(id==="cartucho")for(let i=0;i<k;i++)b.cart.push(seg);
  }
}
const bultosFoto=L=>(L||[]).map(b=>[b.n,b.x,b.y,b.z,b.Q]);

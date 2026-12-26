/* Metrorunners · js/juego/bestia-cuerpos.js — cómo es y cómo camina cada bestia; con esto y sus huesos (bestias-huesos.js) la mueve bestia-marcha.js.
     La Prometida  patas de ciervo que terminan en manos. Pisa con los dedos primero, sin ruido, y no deja de mirar
     El Portón   pesa: cada mano cae, el hombro se hunde y el resto llega después. El cráneo son dos hojas que se abren; adentro duerme un rostro
   v y w: a cuántos m/s y rad/s camina · T0 y T1: s que dura el ciclo lento y rápido · centro, largo, mano: medidas en m · gestos: [segundo, cuánto] de cada cosa que mueve.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
const BES_CUERPO={
zancuda:H=>{const pel=[];for(const[p,n,m]of[["pelo",16,12],["crin",5,4]])for(let i=0;i<n;i++)pel.push(Array.from({length:m},(_,k)=>p+(p==="pelo"?String(i).padStart(2,"0"):i)+"_"+k));for(const l of"RL")for(let i=0;i<6;i++)pel.push(Array.from({length:5},(_,k)=>"velo"+l+i+"_"+k));
return{nombre:"La Prometida",H,centro:[0,58,0],largo:32,mano:7,lejos:1.35,
  baja:20, // m que puede hundir el cuerpo para alcanzar con una mano
  // f: en qué momento del ciclo pisa cada una (atrás derecha, adelante derecha, atrás izquierda, adelante izquierda)
  patas:[{k:"RT",f:0,abre:2.6,alza:.85},{k:"RD",f:.25,del:true,fuera:.25},{k:"LT",f:.5,abre:2.6,alza:.85},{k:"LD",f:.75,del:true,fuera:.25}],
  paso:{v:4.6,w:.10,ac:.9,fr:1.1,aw:.05,radio:26,T0:7.2,T1:6.0,pisa:.69,max:2,min:.7,tol:1.6,alza:8.5,salida:.06,llega:.05,curva:.42,suelta:2.5,cuelga:58,toca:15,dedos:24,abanico:20,apoya:.07,talon:.62,sale:34,sigue:.42,carga:.20,gira:.42,rola:2.4,inclina:.5,bote:.55,boteF:.9,agacha:2.2,estira:.972,sube:9,terreno:.55,golpe:.5,golpeRol:.012},
  res:{lado:[1.5,1],lar:[1.4,1],suelo:[1.5,1],yaD:[4,1],yaT:[4,1],roD:[2.4,.9],roT:[2.4,.9],pit:[1.6,.8],rol:[1.8,.7],y:[2.6,.75],cabY:[1.5,.9],cabP:[1.8,.9],cabX:[3.2,.35],cue:[1.7,.85],cabR:[1.2,.9],boca:[3.2,.7]},
  quieta:{lado:1.3,aire:7,sube:.35,pecho:.5},omo:[{h:"omoR",pata:"RD",k:.5,sube:3},{h:"omoL",pata:"LD",k:.5,sube:3}],
  cuello:["cuello0","cuello1","cuello2","cuello3","cuello4"],cabeza:{nuca:.31,golpe:.55,maxY:1.25,maxP:.7,base:-8,vaga:22,antes:2.5,anda:-3,bote:1.6,fase:2.1,ladea:7,nivel:.82,boca:.35,bocaR:.05,w:[.12,.18,.22,.24,.24],c:[1,.8,.6,.5,.4]},
  boca(b,x,cab){const M=BESTIA_M,q=b.q[4].setFromAxisAngle(b.u[0].set(1,0,0),-(x-.62)*.95);b._pon("quijada",q.premultiply(cab.Q));}, // 0 cerrada · 0,62 como está esculpida · 1 desencajada
  cara:BES_CARA.zancuda,cadenas:pel,golpe:{y:4,lado:.10,pit:.10,cab:1.6},
  gestos:{
    // baja el cuello y te mira de cerca
    asoma:{dura:11,quieta:true,c:{agacha:[[0,0],[3,16],[7.5,16.5],[10.5,0]],cuello:[[0,0],[1.4,4],[3.4,-7],[7.5,-7.5],[10.5,0]],cabP:[[0,0],[3.4,10],[7.5,12],[10.5,0]],pit:[[0,0],[3,-7],[7.5,-7],[10.5,0]],cabR:[[3,0],[4.6,13],[6,13],[7.2,-7],[9,0]],boca:[[0,.35],[4,.15],[6.6,.2],[7.4,.8],[9.5,.35]]}},
    // se yergue y abre la boca más de lo que se puede
    grita:{dura:8.5,quieta:true,c:{agacha:[[0,0],[1.6,5],[2.8,-.6],[6.4,-.6],[8,0]],cuello:[[0,0],[1.6,-14],[3,26],[6.4,24],[8.3,0]],cabP:[[0,0],[1.6,-18],[3,26],[6.4,24],[8.3,0]],pit:[[0,0],[1.6,-3],[3,5],[6.4,5],[8.3,0]],boca:[[0,.35],[1.6,.05],[2.8,1.12],[6.2,1.05],[7.8,.35]],cabR:[[2.8,0],[3.6,7],[4.4,-7],[5.2,6],[6,-4],[7,0]]}}}};},
porton:H=>{const pel=[];for(const l of"RL"){for(let i=0;i<7;i++)pel.push(Array.from({length:5},(_,k)=>"velo"+l+i+"_"+k));for(let i=0;i<3;i++)pel.push(Array.from({length:4},(_,k)=>"crin"+l+i+"_"+k));}
return{nombre:"El Portón",H,centro:[0,50,0],largo:58,mano:13,lejos:1.1,
  baja:15, // m que puede hundir el cuerpo para alcanzar con una mano
  patas:[{k:"RT",f:0,abre:1,alza:.7,tam:.67,r0:5.6},{k:"RD",f:.28,del:true,corre:6,fuera:.3,r0:5.6},{k:"LT",f:.5,abre:1,alza:.7,tam:.67,r0:5.6},{k:"LD",f:.78,del:true,corre:6,fuera:.3,r0:5.6}],
  paso:{v:5.0,w:.085,ac:.75,fr:1.0,aw:.04,radio:34,T0:6.4,T1:5.4,pisa:.70,max:2,min:.8,tol:2,alza:8.8,salida:.05,llega:.10,curva:.50,cae:2.0,suelta:2.5,cuelga:46,toca:4,dedos:20,abanico:16,apoya:.05,talon:.66,sale:26,sigue:.40,carga:.30,gira:.40,rola:4.6,inclina:.7,bote:.9,boteF:.6,agacha:3.2,estira:.965,sube:8,terreno:.5,golpe:1.7,golpeRol:.05},
  res:{lado:[1.5,.95],lar:[1.4,1],suelo:[1.5,1],yaD:[3.6,1],yaT:[3.6,1],roD:[2.6,.75],roT:[2.6,.75],pit:[1.7,.75],rol:[1.8,.65],y:[2.9,.6],cabY:[1.3,.9],cabP:[1.6,.85],cabX:[2.8,.35],cue:[1.6,.7],cabR:[1.1,.9],boca:[4.2,.62],rz:[1.6,.8]},
  quieta:{lado:1.7,aire:6,sube:.6,pecho:1.1},omo:[{h:"omoR",pata:"RD",k:.45,sube:5},{h:"omoL",pata:"LD",k:.45,sube:5}],
  cuello:["cuello0","cuello1","cuello2"],cabeza:{nuca:.62,maxY:.95,maxP:.5,base:-18,vaga:16,antes:2.2,anda:-4,bote:3,fase:1.4,ladea:6,nivel:.72,golpe:.8,golpeAbierta:.8,boca:.27,bocaR:.05,w:[.3,.33,.37],c:[1,.8,.7]},
  // 0,15 cerrado, dientes trabados · 0,27 respirando · 1 abierto del todo. Bisagras a los lados, eje vertical del cráneo (inclinado 18 grados)
  // tope: con .165 los dientes ya quedaron trabados, sin tocar la otra hoja; de ahí no pasa, por mucho que empuje el resorte
  boca(b,x,cab){let d=x-.165;x=.165+.5*(d+Math.sqrt(d*d+.0016));d=1.09-x;x=1.09-.5*(d+Math.sqrt(d*d+.0016));   // abierto del todo: más allá las hojas toparían con el cuello
    const e=b.u[0];e.set(0,Math.cos(.314),-Math.sin(.314));const q=b.q[4];b._pon("hojaR",q.setFromAxisAngle(e,-(x-.17)*.98+0).premultiply(cab.Q));b._pon("hojaL",q.setFromAxisAngle(e,(x-.17)*.98).premultiply(cab.Q));
    const r=b._pon("rostro",cab.Q),av=Math.max(0,x-.45)*3.4;r.suelto=true;r.P.add(b.u[1].set(0,-.309,-.951).multiplyScalar(av).applyQuaternion(cab.Q));},
  // brazos chicos: rezan, tiemblan y se separan cuando el cráneo se abre
  extra(b,dt,m,g,k){const z=b.R.rz.a(g("reza",0),dt),t=b.t,q=b.q[4],p=b._r("pecho"),re=Math.sin(t*1.05)*.05+Math.sin(t*.37)*.05+(b.res||0)*.03,te=Math.sin(t*23)*.0035;
    // si los colmillos o la quijada bajan hasta los brazos, los brazos se recogen
    let bajo=99;const v=b.u[2],qi=b.q[5].copy(p.Q).invert();for(const[h,x,y,z_]of[["hojaR",8.6,41.6,-44.5],["hojaL",-8.6,41.6,-44.5],["hojaR",3,45,-47.5],["hojaL",-3,45,-47.5]]){const o=b._r(h);v.set(x,y,z_).sub(o.r).applyQuaternion(o.Q).add(o.P).sub(p.P).applyQuaternion(qi).add(p.r);bajo=Math.min(bajo,v.y);}
    const fa=47.2+z*1.6-bajo,re2=Math.min(1.05,.5*(fa+Math.sqrt(fa*fa+2.2))/14.5);
    for(const[l,s]of[["R",1],["L",-1]]){const n=l+"C",a=b._pon(n+"0",q.setFromEuler(b.e.set(re+te-z*.25-re2,-s*z*.55,s*z*.35,"YXZ")).premultiply(p.Q)),c=b._pon(n+"1",q.setFromEuler(b.e.set(-re*.6+z*.35,s*(.15*(1-z)-z*.75),0,"YXZ")).premultiply(a.Q)),w=b._pon(n+"m",q.setFromEuler(b.e.set(-re*.4-z*.3,-s*z*.3,0,"YXZ")).premultiply(c.Q));
      for(let d=1;d<=5;d++){let Q=w.Q;for(let f=1;f<=3;f++){const o=z*(.16+.05*Math.sin(t*2.3+d))*(d===1?.5:1);Q=b._pon(n+"d"+d+f,q.setFromEuler(b.e.set(0,0,-s*o*(f===1?-1:1),"YXZ")).premultiply(Q)).Q;}}}},
  cara:BES_CARA.porton,cadenas:pel,golpe:{y:5,lado:.14,pit:.10,cab:1.8},
  gestos:{
    // el cráneo se abre de par en par y el rostro sale a mirar
    abre:{dura:10,quieta:true,c:{boca:[[0,.3],[1.5,.02],[2.5,.02],[3.4,1.06],[7.4,1.0],[8.8,.3]],reza:[[1.8,0],[3.6,1],[7.2,1],[9.2,0]],cuello:[[0,0],[1.8,-16],[3.5,15],[7.4,13],[9.4,0]],cabP:[[0,0],[1.8,-10],[3.6,12],[7.4,10],[9.4,0]],pit:[[0,0],[1.9,-3],[3.6,4],[7.4,4],[9.4,0]],agacha:[[0,0],[1.9,5],[3.5,-.5],[7.4,-.5],[9,0]],cabR:[[3.4,0],[4.2,6],[5,-6],[5.8,5],[6.6,-3],[7.4,0]]}},
    // levanta un brazo entero y lo deja caer
    aplasta:{dura:7.5,quieta:true,mano:{k:"RD",sube:.7,arriba:2.6,cae:3.2,pega:3.72,alto:33,ade:7,lado:-2},c:{pit:[[0,0],[.7,-2],[2.3,8],[2.8,8],[3.3,-7],[5,-4],[7,0]],lado:[[0,0],[1.4,-6],[3.2,-6],[4.2,-1],[6.5,0]],rol:[[.4,0],[2.6,-5],[3.25,-6],[3.7,4],[5,2],[6.8,0]],agacha:[[0,0],[2.2,-.5],[2.6,0],[3.2,6.5],[5,5],[7,0]],boca:[[0,.3],[2.6,.7],[3.6,.85],[3.8,.05],[5.4,.3]],cuello:[[0,0],[2.6,12],[3.3,14],[3.8,-14],[5.4,-6],[7,0]],reza:[[1,0],[2.6,.7],[5,.4],[7,0]]}}}};}
};

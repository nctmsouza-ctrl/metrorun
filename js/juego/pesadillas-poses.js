/* Metrorunners · js/juego/pesadillas-poses.js — cómo se mueven las Pesadillas: posturas de cada acción, paso con los pies clavados y brazos por IK.
   PESP: extremidades, zancada y puntos débiles de cada tipo. PES_POSE: la postura de cada acción; escribe giros por hueso (rad) y dónde va cada mano, y todo
   llega suave a su lugar. x positivo: hacia atrás y arriba · y positivo: hacia su izquierda · z positivo: se ladea a su izquierda. Frente = -z.
   Se carga antes de pesadillas-vista.js, que lo enchufa. Solo navegador. Script clásico: el orden de carga de index.html importa. */
"use strict";
// L: extremidades [hueso1, hueso2, hueso3, fase del paso (null: brazo libre), hacia dónde dobla] · zanc: m por ciclo · sube: cuánto levanta el pie
const PESP={
  apretados:{mancha:1,raiz:"hips",pecho:"hips",zanc:1.25,apoya:0.6,sube:0.15,peso:0.5,L:[["th0","kn0","an0",0,[0,0,-1]],["th1","kn1","an1",0.5,[0,0,-1]],["th2","kn2","an2",0,[0,0,-1]],["th3","kn3","an3",0.5,[0,0,-1]],
    ["shL","elL","wrL",null,[-0.6,-0.4,0.8]],["shR","elR","wrR",null,[0.6,-0.4,0.8]]],radio:1.3,grosor:{h:0.1,t:0.1,a:0.07,p:0.1,c:0.09,abL:0.1,abC:0.1,abR:0.1},debil:[[1,"caL",[0,0.05,-0.03],0.18],[2,"caC",[0,0.05,-0.03],0.18],[3,"caR",[0,0.05,-0.03],0.18]],piel:{comun:true,doble:false,grano:9,hondo:0.0014,mojado:0.35,herida:0,pecho:[0,1.4,0,0.3,0]}},
  atrasado:{mancha:1.1,raiz:"hips",pecho:"sp",zanc:2.5,apoya:0.42,sube:0.28,peso:0.3,L:[["thL","knL","anL",0,[0,0,1]],["thR","knR","anR",0.12,[0,0,1]],["shL","elL","wrL",0.5,[-0.4,0,0.9]],["shR","elR","wrR",0.62,[0.4,0,0.9]]],
    radio:1.6,debil:[[1,"ca",[0,0.05,-0.04],0.2]],piel:{comun:true,doble:false,grano:9,hondo:0.0014,mojado:0.4,herida:0,pecho:[0,1.2,0,0.3,0]}},
  balon:{mancha:1.15,raiz:"hips",pecho:"pan",zanc:0.95,apoya:0.62,sube:0.12,peso:0.9,L:[["thL","knL","anL",0,[-0.2,0,-1]],["thR","knR","anR",0.5,[0.2,0,-1]],["shL","elL","wrL",null,[-0.7,-0.5,0.5]],["shR","elR","wrR",null,[0.7,-0.5,0.5]]],
    radio:2,debil:[[1,"val",[0,0,-0.08],0.21]],piel:{comun:true,doble:false,grano:9,hondo:0.0014,mojado:0.45,herida:0,pecho:[0,1.2,0,0.3,0]}},
  sirena:{mancha:0.6,cuelga:["xt0","xt0b"],raiz:"hips",pecho:"sp",zanc:1.5,apoya:0.6,sube:0.14,peso:0,L:[["thL","knL","anL",0,[0,0,-1]],["thR","knR","anR",0.5,[0,0,-1]],["shL","elL","wrL",null,[-0.5,0,0.8]],["shR","elR","wrR",null,[0.5,0,0.8]]],
    debil:[[1,"em",[0,0.04,-0.06],0.22]],piel:{comun:true,doble:false,grano:9,hondo:0.0014,mojado:0.35,herida:0,pecho:[0,1.9,0,0.3,0]}},
  dearriba:{mancha:1.4,raiz:"cuerpo",pecho:"cuerpo",zanc:1.1,apoya:0.55,sube:0.2,peso:0,L:[0,1,2,3,4,5].map(i=>["f"+i,"t"+i,"m"+i,i%2?0.5:0,[0,1,0]]),radio:1.9,debil:[[1,"ca",[0,0.04,-0.08],0.2]],piel:{comun:true,doble:false,grano:9,hondo:0.0014,mojado:0.35,herida:0,pecho:[0,1.5,0,0.3,0]}},
  jauria:{mancha:0.75,raiz:"hips",pecho:"sp",zanc:1.7,apoya:0.42,sube:0.14,peso:0,L:[["thL","knL","anL",0,[0,0,-1]],["thR","knR","anR",0.12,[0,0,-1]],["shL","elL","wrL",0.5,[0,0,1]],["shR","elR","wrR",0.62,[0,0,1]]],radio:1.1,debil:[[1,"ca",[0,0,-0.1],0.17]],piel:{comun:true,doble:false,grano:9,hondo:0.0012,mojado:0.4,herida:0,pecho:[0,2.2,0,0.3,0]}},
  manoteo:{mancha:0.8,raiz:"hips",pecho:"pe",zanc:1.3,apoya:0.45,sube:0.14,peso:0,L:[["thL","knL","anL",0,[-0.6,0.2,-1]],["thR","knR","anR",0.5,[0.6,0.2,-1]],["sbL","ebL","wbL",0.55,[-0.8,0.3,0.5]],["sbR","ebR","wbR",0.05,[0.8,0.3,0.5]],
    ["shL","elL","wrL",null,[-1,0.2,0.4]],["shR","elR","wrR",null,[1,0.2,0.4]]],radio:1.2,debil:[[1,"ca",[0,0.02,-0.06],0.2]],piel:{comun:true,doble:false,grano:9,hondo:0.0014,mojado:0.35,herida:0,pecho:[0,1.6,0,0.3,0]}}
};

/* ---- posturas ---- g(hueso,x,y,z): giro · m.o: corre el cuerpo · m.man[i]=[cuánto,x,y,z]: la extremidad i va a ese punto · m.lib: 1 en el aire
   m.rap: qué tan rápido llega · k: cuánto camina (0 a 1) · f: fase del paso en radianes · u: segundos en la acción */
const _ps=ariSuave;
const PES_BOCA=[[0.08,0.55],[0.4,0.55],[0.03,0.85]]; // El Atrasado, por cara (atrasado.py): cuánto se cierra en reposo y cuánto alcanza a abrir
const PES_POSE={
  apretados(e,a,m,g,t,u,k,f){
    // tres personas, no un bloque: cada una respira, se tuerce y tironea por su cuenta; el peso pasa de un par de piernas al otro
    const s=Math.sin(f),C=PES_T.apretados,caza=e.prov>0,mi=a.x[0],re=Math.sin(t*1.9),cab=m.K.cab;
    let to=-0.05-0.07*k,ca=0.02,br=caza?0.65:0,lej=-0.72,alt=1.3,ja=caza?0.1:-0.12,tir=caza?1:0.5,de=caza?0.1:0.35,jala=0,ab=0.5,baj=0; // baj: brazos en diagonal, uno arriba y el otro abajo
    g("hips",0,s*0.07*k,s*0.07*k);m.o[0]=s*0.05*k;m.o[1]=-0.035*k-0.03*Math.abs(Math.cos(f))*k+re*0.004;
    if(a.acc==="frenada"){const q=_ps(u/0.16),v=_ps((u-C.frenada+0.25)/0.25);to=0.26*q-0.24*v;ca=0.75*q-0.55*v;br=1;lej=lerp(-0.2,-0.5,v);alt=1.8;m.o[2]=0.14*q-0.04*v;m.o[1]-=0.09*q;ja=0.5*q;tir=2.4;de=-0.35;jala=q;m.rap=22;}
    else if(a.acc==="empujon"){to=-0.48;ca=0.42;br=1;lej=-1.08;alt=1.4;m.o[2]=-0.18;m.o[1]-=0.1;ja=0.55;tir=1.6;de=0.75*_ps(u/0.2)-0.3;m.rap=28;}
    else if(a.acc==="jalon"){const q=_ps(u/0.3),v=_ps((u-C.jala+0.04)/0.12),w=_ps((u-C.jala-0.2)/0.2); // abren los brazos de par en par, echados atrás, y los cierran de golpe adelante
      to=0.17*q-0.82*v+0.7*w;ca=-0.1*q+0.35*v;br=1;ab=lerp(lerp(0.5,1.2,q),0.22,v);lej=-0.35+0.2*q-1.35*v+0.9*w;alt=1.4+0.2*q-0.25*v;ja=0.6*q;tir=1.8;de=-0.45*q+1.1*w;m.o[2]=0.12*q-0.42*v+0.2*w;m.o[1]-=0.06*q+0.06*v;m.o[0]+=Math.sin(t*34)*0.012*q*(1-v);m.rap=v>0?34:16;}
    else if(a.acc==="azote"){const q=_ps(u/0.4),v=_ps((u-C.azota*0.9)/0.15);to=0.1*q-0.2*v;ca=-0.2*q+0.4*v;br=1;lej=-0.35-0.15*v;alt=1.25+0.2*v;ab=0.35+0.65*v;baj=q*(1-v);m.gira=v;ja=0.4*q;tir=2;de=0.4;m.o[1]-=0.18*q*(1-v);g("hips",0,0.8*q*(1-v),0.12*q*(1-v));m.rap=v>0?30:14;} // se enroscan como quien lanza el disco: un brazo arriba a un lado, el otro abajo y atrás; y giran
    else if(a.acc==="recupera"){const q=1-_ps(u/C.recupera);to=-0.34*q;ca=-0.3*q;br=0.2;ja=0.2*q;m.o[1]-=0.08*q;}
    for(const [l,q,i] of [["L",-1,0],["C",0,1],["R",1,2]]){
      const viva=a.x[1]&1<<i,w=t*(1.5+i*0.23)+i*2.1,r=Math.sin(w),on=Math.sin(f-0.5-i*0.5)*k;
      // tirón: cada tanto una se sacude sola, como si quisiera zafarse
      const c=(t*0.45+i*0.37)%1,z=c<0.12?Math.sin(c/0.12*Math.PI)*Math.sin(t*41+i)*tir:0;
      g("to"+l,to*0.45+r*0.012,q*-0.05*jala+on*0.05,on*0.05);g("ab"+l,to*0.4+r*0.02,on*0.06+z*0.02,-on*0.04);g("pe"+l,to*0.3+r*0.028,-on*0.09+z*0.03,r*0.02-on*0.03);
      if(viva){
        g("cu"+l,ca*0.5-to*0.4+z*0.1,0,-0.1*q+Math.sin(w*0.6)*0.1-on*0.05);g("ca"+l,ca*0.5-to*0.35+Math.sin(w*0.8+1)*0.05+z*0.14,Math.sin(t*0.7+i*2)*0.34*(caza?0.25:1)+z*0.22,0.1*(i-1)+Math.sin(w*0.5)*0.13-on*0.06);
        if(cab)g("x_m"+cab[l],-(ja+0.07*Math.sin(w*1.7)+(a.acc==="frenada"||a.acc==="empujon"?Math.sin(t*37+i)*0.06:Math.max(0,Math.sin(w*2.3))*0.08)+Math.abs(z)*0.2));
      }else{g("cu"+l,-0.75,0,q*0.35||0.2);g("ca"+l,-0.7+on*0.1,0.3,on*0.12);if(cab)g("x_m"+cab[l],-0.35);} // muerta: la cabeza cuelga y se bambolea
    }
    for(const [l,q] of [["L",1],["R",-1]]){const w=Math.sin(t*2.3+q)*0.12,v=de+w;g("xd"+l,0,0,q*v);g("xe"+l,0,0,q*(v*1.3+0.1));g("xp"+l,-v*0.5,0,q*v*0.3);}
    if(mi){const l=mi===1?-1:1;m.o[0]=-l*MITAD_X;m.pieX=m.oc[0]; /* los pies se corren con el cuerpo: si no, caminaba inclinado como una tabla */ g("hips",-0.12,0,l*(0.1+0.16*s));m.o[1]-=0.07*Math.abs(s);} // la mitad cojea
    m.man[4]=[br,-ab-baj*0.65,alt+re*0.05-baj*0.35,lej+baj*0.7+Math.sin(t*3.1)*0.04];m.man[5]=[br,ab+baj*0.55,alt-re*0.05+baj*0.45,lej-baj*0.1+Math.cos(t*2.7)*0.04];
  },
  atrasado(e,a,m,g,t,u,k,f){
    // apurado y a tirones: el paso sale de golpe, la cabeza salta de un lado a otro y jadea hasta quieto. ja: cuánto abre la boca (0 cerrada, 1 desencajada)
    const C=PES_T.atrasado,s0=Math.sin(f),s=Math.sign(s0)*Math.sqrt(Math.abs(s0)),s2=Math.sin(f-0.7),caza=e.prov>0,x="x_m"+m.K.cab,h=m.K.h,ai=Math.sin(t*(caza?11:6.5));
    let ja=0.16+0.09*ai+k*0.4*Math.max(0,s0);const cierra=(w,c)=>1-_ps(1-Math.abs(w-c)/0.09); // la boca se cierra en el instante c y vuelve a abrirse
    h.sp.scale.set(1-0.03*ai,1,1-0.03*ai);h.pe.scale.set(1+0.065*ai,1+0.03*ai,1+0.05*ai); // el pecho se infla y la guata se hunde
    // el lomo se arquea y se estira como látigo: cadera, cintura y pecho van uno detrás del otro
    g("sp",s*0.25*k+ai*0.02,s2*0.08*k);g("pe",-s2*0.24*k-ai*0.03,-s2*0.09*k);g("hips",-s*0.17*k,0,Math.cos(f)*0.09*k);m.o[1]=Math.cos(f)*0.085*k+ai*0.006;
    const de=0.12+0.3*Math.max(0,Math.sin(f+3.1))*k+Math.sin(t*1.7)*0.06;g("xdL",-de);g("xeL",-de*1.2);g("xpL",-de*0.4);
    // quieto, a cada rato mira la hora y golpea el piso con el mazo, impaciente
    const ho=caza||k>0.1||a.acc!=="anda"?0:Math.min(_ps(((t*0.17)%1-0.5)/0.05),1-_ps(((t*0.17)%1-0.85)/0.05));if(ho>0){m.man[2]=[ho,-0.1,1.12,-0.74];m.man[3]=[ho,0.32,0.2+0.11*Math.abs(Math.sin(t*8)),-0.42];g("cu",-0.25*ho);g("ca",-0.2*ho,0.25*ho);m.rap=14;}
    // la cabeza cambia de rumbo de golpe y se queda ahí un momento
    const n=Math.floor(t*(caza?2.6:1.3)),q0=(1-0.75*k)*(1-ho)*(caza?0.5:1);g("ca",(pesAzar(n,3)-0.5)*0.3*q0,(pesAzar(n,1)-0.5)*1.3*q0,(pesAzar(n,2)-0.5)*0.7*q0);g("cu",0.1+s*0.13*k);if(!ho)m.rap=16;
    let tic=caza?0.3:0.62;
    switch(a.acc){
      // aviso: se agazapa con el lomo arriba y golpea dos veces el suelo; con cada golpe, la boca se cierra de un mordisco
      case"patea":{const q=_ps(u/0.2),w=u/C.patea,G=[[0.22,0.45],[0.55,0.78]];ja=0.95*q;m.o[1]=-0.24*q;g("hips",-0.26*q);g("sp",0.12*q);g("cu",-0.1*q);g("ca",0.05*q);m.rap=30;tic=0.14;
        G.forEach(([x,y],i)=>{ja*=cierra(w,y);if(w>x&&w<y){const z=(w-x)/(y-x);m.man[3]=[1,0.32,0.2+Math.sin(Math.min(1,z*1.15)*Math.PI)*0.7,-0.42];}if(w>=y&&w<y+0.15&&m.mordio!==a.n*2+i){m.mordio=a.n*2+i;pesOye(e,"mordisco",1.3);pesOye(e,"pisada",0.8);}});break;}
      case"carga":ja=0.85+0.15*Math.sin(t*22);m.o[1]-=0.1;g("cu",-0.1);g("ca",0,0,Math.sin(t*17)*0.12);m.rap=24;tic=0.1;break;
      case"derrapa":{const q=_ps((u-0.1)/0.35);ja=0.7;m.man[3]=[1-_ps((u-0.6)/0.15),lerp(1.05,-0.75,q),0.62,lerp(-0.1,-1.05,q)];g("hips",0,0,-0.22);g("sp",0,lerp(-0.5,0.5,q));m.o[1]=-0.16;m.rap=26;break;}
      case"maletin":{const v=C.maletin,q=_ps(u/(v*0.75)),w=_ps((u-v*0.86)/0.12);ja=0.15+0.85*q*(1-w);g("hips",0.35*q*(1-w));g("sp",0.45*q-0.75*w);g("ca",-0.1*q);m.man[3]=[1-_ps((u-v-0.2)/0.25),lerp(0.36,0.14,w),lerp(0.2+1.75*q,0.14,w),lerp(-0.35,-1.15,w)];m.man[2]=[0.8*q*(1-w),-0.4,1.1,-0.5];m.rap=w>0?34:14;break;}
      case"amaga":{const l=(u<C.amaga*0.45?1:-1);ja=0.35+0.3*Math.sin(t*20);m.o[1]-=0.1;g("hips",0,0,0.2*l*Math.sin(t*5));g("sp",0,0.25*l);m.man[3]=[0.7,0.5,0.75,-0.35];m.rap=20;break;}
      case"aturdido":{ja=0.7+0.1*Math.sin(t*2);m.o[1]=-0.24;g("hips",0.1,0,Math.sin(t*2.6)*0.08);g("cu",-0.35+Math.sin(t*3.1)*0.2,0,Math.sin(t*2.2)*0.3);g("ca",0,Math.sin(t*2.7)*0.4);m.rap=9;tic=0.9;break;}
      case"recupera":m.o[1]=-0.12;g("cu",-0.2);ja=0.4;break;
    }
    ja=clamp(ja,0,1.05);const b=PES_BOCA[m.K.cab];g(x,b[0]-ja*b[1]);g("ca",0.1+ja*0.15);pesTic(e,m,tic); // cada cara viene del modelo con su propia abertura
  },
  balon(e,a,m,g,t,u,k,f){
    const C=PES_T.balon,s=Math.sin(f),caza=e.prov>0;g("hips",0,-s*0.08*k,s*0.1*k);g("pan",0.06,0,-s*0.06*k);g("pe",Math.sin(t*1.4)*0.02);g("ca",0,Math.sin(t*0.7)*0.3);m.o[1]=-Math.abs(Math.cos(f))*0.03*k;m.infla=1+Math.sin(t*1.4)*0.012;
    // la panza llega tarde a cada paso y el pecho la sigue; la cara mira y jadea
    const s2=Math.sin(f-0.9);g("pan",s2*0.03*k,0,s2*0.05*k);g("bal",Math.cos(f*2)*0.03*k,0,-s2*0.05*k);let ja=0.1+0.08*Math.sin(t*1.4)+0.1*k,de=0.25+0.12*Math.sin(t*1.1);
    let L=[caza?0.6:0,-0.95,1.3,-0.65],R=[caza?0.6:0,0.95,1.3,-0.65];const tir=(q,h=55)=>{m.o[0]=Math.sin(t*h)*0.022*q;g("pe",Math.sin(t*h*0.8)*0.025*q,0,Math.sin(t*h*1.1)*0.03*q);g("val",Math.sin(t*70)*0.2*q);};
    switch(a.acc){
      case"silba":{const q=_ps(u/0.3);tir(q);L=[q,-1.2,1.65,-0.55];R=[q,1.2,1.65,-0.55];g("pan",0.14*q);g("cu",0.12*q);g("ca",0.18*q);m.infla=1+0.05*q*u/C.silba;ja=0.02;de=-0.15*q;break;}
      case"abraza":L=[1,0.12,1.35,-1.12];R=[1,-0.12,1.2,-1.12];g("pan",-0.16);g("ca",-0.35);m.o[0]=Math.sin(t*9)*0.05;m.rap=24;ja=0.35+0.2*Math.sin(t*9);de=0.8;break;
      case"revienta":{const q=_ps(u/C.revienta);ja=0.2+0.6*q;de=-0.3*q;tir(1+q*2,70);m.infla=1+0.22*q;g("pan",0.22*q);g("ca",0.7*q);L=[1,-0.75,1.75,-0.6];R=[1,0.75,1.75,-0.6];m.rap=26;break;}
      case"cohete":m.lib=1;tir(1.5,60);g("hips",Math.sin(t*7)*0.5,0,Math.sin(t*9)*0.5);L=[1,-1.1,1.9+Math.sin(t*14)*0.3,-0.2];R=[1,1.1,1.9+Math.cos(t*13)*0.3,-0.2];m.rap=18;ja=0.7;de=-0.3;break;
      case"panza":{const q=_ps(u/0.35),v=_ps((u-C.panza+0.03)/0.12); // levanta los brazos, se echa atrás y tira la panza adelante (el abrazo, en cambio, los abre a los lados)
        g("hips",0.12*q-0.08*v);g("pan",0.2*q-0.46*v);g("ca",-0.12*q-0.08*v);m.o[2]=0.24*q-0.5*v;m.o[1]=-0.08*q;m.infla=1+0.07*q+0.13*Math.min(1,u/C.panza)*(1-v);const w=Math.sin(u*9)*0.05*q*(1-v);
        L=[1,lerp(-0.5,-1.15,v),lerp(2.7,1.5,v)+w,-0.1];R=[1,lerp(0.5,1.15,v),lerp(2.7,1.5,v)+w,-0.1];m.rap=v>0?32:14;ja=0.05+0.5*v;de=0.1;break;}
      case"rebota":{const q=_ps(u/0.6);tir(q*0.6,38);m.o[1]=-0.34*q;g("pan",-0.12*q);g("ca",0.35*q);m.infla=1-0.06*q;L=[q,-0.9,0.6,0.35];R=[q,0.9,0.6,0.35];m.rap=14;ja=0.05;break;}
      case"bote":m.lib=1;m.infla=1.08;g("pan",0.15);g("ca",-0.3);L=[1,-1.2,1.9,-0.2];R=[1,1.2,1.9,-0.2];m.rap=24;ja=0.6;de=0.8;break;
      case"aplasta":{const q=1-_ps(u/0.6);m.o[1]=-0.36*q;m.infla=1+0.12*q*Math.cos(u*22);g("pan",-0.1*q);ja=0.4*q;m.rap=30;if(u<0.05)puff(e.x,e.y+0.2,e.z,26,0x6b6459,7,1.5,2,0.9);break;}
      case"recupera":g("pan",-0.1);ja=0.4;break;
    }
    g("x_m"+m.K.cab,-ja);for(const l of"LR"){g("xd"+l,-de);g("xe"+l,-de*1.2);g("xp"+l,-de*0.4);}
    m.man[2]=L;m.man[3]=R;
  },
  sirena(e,a,m,g,t,u,k,f){
    const C=PES_T.sirena,s=Math.sin(f),r=Math.sin(t*0.8);m.est=0;g("hips",0,-s*0.1*k,s*0.05*k);g("sp",-0.05+r*0.03,0,r*0.05);g("pe",0,s*0.1*k,-r*0.05);g("cu",-0.08,0,Math.sin(t*0.6)*0.16);g("cu2",0.05,Math.sin(t*0.5)*0.3,0);g("em",0,0,Math.sin(t*0.9)*0.12);
    const co=q=>{g("coL",0,0.9*q);g("coR",0,-0.9*q);};co(0.08+r*0.05);let L=[0,-0.3,1.1,0],R=[0,0.3,1.1,0],de=0.2+0.15*Math.sin(t*1.3);
    // camina como marioneta: la cabeza se queda atrás y vuelve de un tirón; las costillas respiran
    const ti=Math.pow(Math.max(0,Math.sin(t*0.9+e.id)),18);g("em",-0.1*ti,0.5*ti*Math.sin(t*0.37),0.25*ti);g("cu",Math.sin(f*2)*0.05*k,Math.sin(f-0.8)*0.1*k);g("sp",0,s*0.07*k,-Math.sin(f-0.5)*0.05*k);
    if(a.acc==="alza"){const q=_ps(u/(C.alza*0.8));m.est=q;co(q);g("pe",0.16*q);g("cu",0.25*q);g("em",0.45*q);L=[q,-0.5,2.1+1.25*q,-0.15];R=[q,0.5,2.1+1.25*q,-0.15];m.rap=14;de=-0.2*q;}
    else if(a.acc==="grita"){const q=1-_ps((u-C.grita+0.4)/0.4),v=Math.sin(t*46)*0.05;m.est=q;co(1.25*q);g("sp",-0.18*q);g("cu",-0.2*q+v);g("em",0.12*q+v,v);L=[q,-1.05,2.35,0.35];R=[q,1.05,2.35,0.35];m.rap=22;de=-0.35+Math.sin(t*50)*0.1;}
    else if(a.acc==="toma"){const q=_ps(u/(C.toma*0.35)),v=_ps(u/C.toma); // se encoge sobre la boca del pecho con las manos juntas debajo; al revés del grito, que la estira entera
      m.est=0.25*q;co(0.7*q+0.3*v);m.o[1]-=0.16*q+0.08*v;g("sp",0.3*q+0.12*v);g("cu",0.4*q+0.15*v);g("em",0.3*q-0.35*v);L=[q,-0.24,1.6,-0.42];R=[q,0.24,1.6,-0.42];m.rap=16;de=0.5*q;}
    else if(a.acc==="llora"){const v=Math.sin(t*52)*0.04;m.est=0.5;co(1);g("sp",-0.4);g("cu",-0.3+v);g("em",-0.1+v);L=[1,-0.4,1.5,-0.75];R=[1,0.4,1.5,-0.75];m.rap=20;de=-0.3;
      const c=-Math.sin(e.g.rotation.y),w=-Math.cos(e.g.rotation.y);for(let i=0;i<3;i++){const d=1+Math.random()*(C.lloraLargo-2);if(!tapado(e.x,e.y+1.6,e.z,e.x+c*d,e.y+1.3,e.z+w*d))puff(e.x+c*d,e.y+1.1+Math.random()*0.6,e.z+w*d,1,0xb9c4c8,1.6,0.3,0,0.45);}}
    for(const l of"LR"){g("xd"+l,-de);g("xe"+l,-de*1.2);g("xp"+l,-de*0.4);}
    m.man[2]=L;m.man[3]=R;
  },
  dearriba(e,a,m,g,t,u,k,f){
    const C=PES_T.dearriba,r=Math.sin(t*1.1);m.tecT=0;g("cuerpo",0,Math.sin(f)*0.06*k,0);m.o[1]=r*0.012;g("cu",0.1,Math.sin(t*0.7)*0.3);g("col",0.15+r*0.08,Math.sin(t*1.3)*0.25);
    // el espinazo culebrea con los pasos, la cabeza gira como de búho a tirones y los dedos tantean
    const s=Math.sin(f),gi=Math.sin(Math.floor(t*0.7+e.id)*12.9);g("pe",0,-s*0.12*k,s*0.04*k);g("col",0,Math.sin(f-1.2)*0.18*k);g("ca",0,0.25*gi*(1-k),0.9*gi*(1-k));let ja=0.12+0.1*Math.sin(t*2.3),de=0.1;
    switch(a.acc){
      case"techo":m.tecT=1;g("cu",-0.1);break;
      case"polvo":{const q=_ps(u/0.5);m.tecT=1;m.o[1]=0.1*q;m.o[0]=Math.sin(t*44)*0.012*q;g("cu",0.45*q);g("ca",0.5*q);ja=0.3+0.2*Math.sin(t*31);de=0.6*q;if(Math.random()<0.6)puff(e.x+(Math.random()-0.5)*1.3,e.y+(e.air||0)+e.h,e.z+(Math.random()-0.5)*1.3,1,Math.random()<0.5?0x4a463e:0x2e2b27,0.5,-0.4,6,1);break;}
      case"cae":ja=0.55;de=-0.4;m.lib=1;m.rapTec=16;g("ca",0.4);for(const i of [0,3])m.man[i]=[1,i?-0.55:0.55,0.5,-1.1];m.rap=24;break;
      case"aterriza":{const q=1-_ps(u/0.5);m.o[1]=-0.2*q;g("ca",0.3);m.rap=20;break;}
      case"arrastra":ja=0.25+0.3*Math.abs(Math.sin(t*11));de=0.8;m.o[1]=0.12;g("cuerpo",0.2);g("cu",-0.2);g("ca",-0.1+Math.sin(t*11)*0.25);m.man[0]=[1,0.22,0.55,-0.85];m.man[3]=[1,-0.22,0.55,-0.85];m.rap=18;break;
      case"zarpa":{const v=C.zarpa,q=_ps(u/(v*0.7)),w=_ps((u-v*0.86)/0.12),z=1-_ps((u-v-0.1)/0.25);m.o[1]=0.28*q*(1-w);g("cuerpo",0.5*q*(1-w)-0.15*w);for(const i of [0,3]){const l=i?-1:1;m.man[i]=[z,l*lerp(0.55,0.16,w),lerp(0.2+1.1*q,0.12,w),lerp(-0.8,-1.6,w)];}m.rap=w>0?34:14;ja=0.15+0.4*w*z;de=-0.4*q+1.1*w;break;}
      case"encoge":{const q=_ps(u/0.3),z=_ps((u-0.35)/0.2); // como gato antes de saltar: el lomo arriba y la cara colgando boca abajo, mirándote, las manos plantadas adelante, y se menea
        m.o[1]=0.1*q;m.o[2]=0.12*q;m.o[0]=Math.sin(u*13)*0.09*z;g("cuerpo",-0.62*q,0,Math.sin(u*13+0.6)*0.1*z);g("cu",-0.45*q);g("ca",1.15*q);for(const i of [0,3]){const l=i?-1:1;m.man[i]=[q,l*0.5,0.1,-1.05];}ja=0.55*q;de=0.4*q;m.rap=16;break;}
      case"brinca":m.lib=1;ja=0.6;de=-0.5;g("cuerpo",0.25);g("ca",0.2);m.man[0]=[1,0.5,0.6,-1.2];m.man[3]=[1,-0.5,0.6,-1.2];m.rap=26;break;
      case"reves":{const q=_ps(u/(C.reves*0.6)),w=_ps((u-C.reves*0.85)/0.14),z=1-_ps((u-C.reves-0.15)/0.25);g("cuerpo",0.15*q,(0.5*q-1.0*w)*z);m.man[0]=[z,lerp(1.25*q,-0.6,w),0.7,lerp(-0.5,-1.4,w)];m.rap=w>0?34:16;ja=0.45*q;de=-0.4*q+1.1*w;break;}
      case"trepa":m.tecT=_ps(u/0.6);m.lib=m.tec<0.9?1:0;break;
    }
    g("x_m"+m.K.cab,-ja);for(const i of[0,3]){const q=de+0.22*Math.sin(t*6+i);g("xd"+i,-q);g("xe"+i,-q);g("xp"+i,-q*0.4);}
  },
  jauria(e,a,m,g,t,u,k,f){
    const C=PES_T.jauria,s=Math.sin(f),s2=Math.sin(f-0.8),jefe=a.x[0],i=m.K.cab,q0=1-k,v=e.id*1.7,oli=Math.max(0,Math.sin(t*0.5+v))*q0; // quieto: olfatea el piso de a ratos, respira cortito y mueve las orejas
    g("hips",-s*0.17*k,0,Math.cos(f)*0.04*k);g("sp",s*0.24*k+Math.sin(t*9)*0.006,s2*0.05*k);g("pe",-s2*0.18*k,-s2*0.05*k);m.o[1]=Math.cos(f)*0.045*k+Math.sin(t*9)*0.002;
    g("cu",0.1-s2*0.14*k-0.55*oli,Math.sin(t*0.9+v)*0.25*q0);g("ca",s2*0.1*k+Math.sin(t*23)*0.015+0.1*oli*Math.sin(t*14),Math.sin(t*1.1+v)*0.3*q0,Math.sin(t*0.6+v)*0.16*q0);
    const ja=q=>{g("x_m"+i,0.1*q,q);g("x_n"+i,0.1*q,-q);};let bo=0.12+0.07*Math.sin(t*7)+0.1*k*(1+s);g("ta",0.3-0.25*k,Math.sin(t*5)*0.3*(1-k*0.6));g("ta2",0,Math.sin(t*5-0.8)*0.4);if(jefe)g("cad",0,Math.sin(t*3)*0.2*k);
    switch(a.acc){
      case"agacha":{const q=_ps(u/0.35);m.o[1]=-0.05*q;m.o[2]=0.12*q;g("hips",-0.32*q);g("pe",-0.06*q);g("cu",0.4*q);g("ca",0.35*q);m.man[2]=[q,-0.2,0.03,-0.72];m.man[3]=[q,0.2,0.03,-0.72];bo=-0.02+0.55*_ps((u-0.6)/0.3)+0.05*Math.sin(t*38)*q;g("ta",-0.5*q);break;}
      case"salta":{m.lib=1;const z=_ps(u/(C.salta*0.8));g("hips",0.4-0.64*z);g("sp",0.2-0.4*z);g("cu",0.2-0.05*z);bo=0.85*(1-_ps((u-0.25)/0.1));m.man[2]=[1,-0.24,0.72,-0.8];m.man[3]=[1,0.24,0.6,-0.86];m.man[0]=[1,-0.16,0.25,0.9];m.man[1]=[1,0.16,0.18,0.86];m.rap=26;break;}
      case"huye":g("ta",-0.9);g("cu",-0.2);bo=0.05;break;
    }
    ja(bo);
  },
  manoteo(e,a,m,g,t,u,k,f){
    const C=PES_T.manoteo,s=Math.sin(f),ca=m.K.cab,tic=Math.pow(Math.max(0,Math.sin(t*1.9+Math.sin(t*0.7)*3)),14);g("pe",-0.06*k+Math.sin(t*2)*0.03,s*0.12*k,Math.sin(t*0.9)*0.06*(1-k));g("hips",0,-s*0.1*k,Math.cos(f)*0.06*k);
    // dedos que no paran: los de adelante se frotan como mosca, los de apoyo agarran el piso; la cabeza da tirones cortos
    let ja=0.06+0.05*Math.sin(t*3)+0.25*tic,de=0.35;g("ca",0.15*tic,0.5*tic*Math.sin(t*0.8),0.35*tic);
m.o[1]=Math.abs(s)*0.05*k;g("cu",0.12);g("ca",0,Math.sin(t*2.3)*0.45*(1-k),Math.sin(t*1.7)*0.2);g("bul",s*0.12*k,0,Math.cos(f)*0.1*k);m.trep=0;
    m.man[4]=[0.5,-0.26,0.62+Math.sin(t*6)*0.03,-0.42];m.man[5]=[0.5,0.26,0.62+Math.cos(t*6)*0.03,-0.42];
    switch(a.acc){
      case"tintinea":{const q=_ps(u/0.25);m.o[1]+=0.12*q;g("pe",0.25*q);g("ca",0.1,0,0.3*Math.sin(t*12));m.man[5]=[q,0.3,1.12,-0.38+Math.sin(t*26)*0.05];m.man[4]=[q,-0.34,0.8,-0.5];m.rap=20;ja=0.2+0.15*Math.sin(t*24);break;}
      case"encoge":{const q=_ps(u/0.35);m.o[1]=-0.16*q;g("pe",-0.3*q);g("ca",0.3*q,0,0.25*Math.sin(t*16));const z=Math.min(1,u/C.encoge);m.man[4]=[q,-0.8+0.2*z,0.95+0.45*z,-0.3];m.man[5]=[q,0.8-0.2*z,0.95+0.45*z,-0.3];m.rap=18;ja=0.5*q;de=-0.2;break;} // se aplasta y abre los brazos arriba, como mantis: con ellos te pasa por encima
      case"brinca":m.lib=1;g("pe",0.5);m.man[4]=[1,-0.5,1.0,-0.3];m.man[5]=[1,0.5,1.0,-0.3];m.rap=26;ja=0.6;de=-0.4;break;
      case"manotea":{const q=_ps(u/0.16);g("pe",-0.35);m.man[4]=[1,-0.08,0.85,lerp(-0.3,-1.25,q)];m.man[5]=[1,0.14,0.75,lerp(-0.2,-1.15,q)];m.rap=34;ja=0.7;de=q<0.9?-0.4:0.9;break;}
      case"huye":if(a.x[1]){m.trep=1;}if(a.x[0])m.man[5]=[1,0.14,0.72,-0.4];m.rap=18;ja=0.25;break;
    }
    g("x_m"+ca,-ja);["L","R"].forEach((l,i)=>{const q=de+0.3*Math.sin(t*7+i*2)*(1-k);g("xd"+l,-q);g("xe"+l,-q*1.2);g("xp"+l,-0.2-0.25*Math.sin(t*9+i));const r=0.15+0.2*Math.max(0,Math.sin(f+i*3.1))*k;g("xf"+l,-r);g("xg"+l,-r);});
  }
};

/* ---- tensión: ningún aviso se queda quieto ----
   La pose llega temprano para que se entienda qué viene; desde ahí el cuerpo sigue cargando, cada vez más hondo y temblando, y lo suelta justo antes del golpe */
const PES_CARGA={frenada:[0.3],jalon:[0.5,"jala",0.1],azote:[0.35,"azota"],patea:[0.55],silba:[0.2],panza:[0.3],rebota:[0.3],toma:[0.35],encoge:[0.45],agacha:[0.35]}; // cuánto más carga · su duración, si se llama distinto · cuánto carga el tronco, si no es lo mismo
function pesTensa(e,a,m,ori,P,t){
  const q=PES_CARGA[a.acc];if(!q)return;const T=(a.dura||PES_T[a.k][q[1]||a.acc]||0)+(a.acc==="agacha"&&a.esp||0);if(!T)return;
  const u=a.t/T,k=clamp((u-0.3)/0.6,0,1)*(1-_ps((u-0.93)/0.07));if(k<=0)return;
  const f=q[0]*k,c=(q[2]??q[0])*k,w=k*k*0.016;for(const b in m.T){const r=m.T[b];r[0]*=1+c;r[1]*=1+c*0.4;r[2]*=1+c*0.4;}
  m.o[0]+=Math.sin(t*41)*w;m.o[1]*=1+f;m.o[2]*=1+f;m.T[P.pecho][0]+=Math.sin(t*37)*w*1.5;
  m.man.forEach((M,i)=>{const o=ori[P.L[i][2]];for(let j=0;j<3;j++)M[j+1]+=(M[j+1]-o[j])*f*0.5+Math.sin(t*39+i*2+j)*w;});
}

/* ---- cada cuadro ---- */
const [_paT,_paN,_paP,_paV,_paW,_paO]=Array.from({length:6},()=>new THREE.Vector3()),[_paQ,_paG,_paE]=Array.from({length:3},()=>new THREE.Quaternion()),[_paR,_paI,_paM,_paL]=Array.from({length:4},()=>new THREE.Matrix4()),_paX=new THREE.Vector3(1,0,0),_paS=new THREE.Vector3(),_paU=new THREE.Euler();
function pesNuevo(m,K,P,e){
  m.ini=1;m.gAnt=e.g.rotation.y;m.ax=e.x;m.az=e.z;m.va=m.vx=m.vz=0;m.fase=Math.random();m.R={};m.T={};for(const b in K.h){m.R[b]=[0,0,0];m.T[b]=[0,0,0];}
  m.oc=[0,0,0];m.o=[0,0,0];m.mc=P.L.map(()=>[0,0,0,0]);m.pies=P.L.map(()=>({w:new THREE.Vector3(),de:new THREE.Vector3(),s:-1,ya:false}));m.libc=0;m.tec=e.pes.acc==="techo"?1:0;m.infla=m.inflac=1;m.est=m.estc=0;m.gp=m.gp||0;m.trepc=0;
}
// la mitad de los Apretados anda más al centro que cuando eran tres; el cuerpo y los pies parten ahí mismo, sin arrastrarse ni ladearse
const MITAD_X=0.32;
function pesMitad(a,m){if(!a.x[0])return;m.oc[0]=m.pieX=a.x[0]===1?MITAD_X:-MITAD_X;for(const f of m.pies){f.ya=false;f.tr=null;}if(m.gol)m.gol.paso=null;if(a.acc==="recupera"&&a.t<0.3)GOLPE.desgarra(m,a.x[0]===1?-1:1);}
function pesAnima(e,dt){
  const m=e.zm,a=e.pes;if(enRed)a.t+=dt;
  if(a.k==="polillas"){polAnima(e,dt);return;}
  if(!m.K){if(!pesMonta(m))return;pesPinta(e);}
  if(pesSeVe(e.x,e.z,18,PES_T[a.k].seVe)<0){m.ini=0;return;}
  const K=m.K,h=K.h,V=K.V,ori=V.ori,P=PESP[a.k],t=performance.now()/1000+e.id*1.7,sc=e.sc||1;if(!m.ini){pesNuevo(m,K,P,e);if(a.k==="apretados"){m.mitad=a.x[0];pesMitad(a,m);}} // si se partieron sin que nadie los viera, el cuerpo no aparece de golpe
  if(m.mitad===0&&a.x[0]){m.mitad=a.x[0];pesSeParte(e,m);pesMitad(a,m);}
  // velocidad de verdad
  const dx=e.x-m.ax,dz=e.z-m.az,q=1-Math.exp(-12*dt);m.ax=e.x;m.az=e.z;if(Math.hypot(dx,dz)>3){m.ini=0;return;}
  if(dt>0){m.vx+=(dx/dt-m.vx)*q;m.vz+=(dz/dt-m.vz)*q;}m.va=Math.hypot(m.vx,m.vz);
  const k=Math.min(1,m.va/(PES_T[a.k].vel*0.8)),zan=P.zanc*sc*(0.7+0.3*k)*(1+Math.max(0,m.va-7)*0.05),fr=m.va>0.15?Math.max(0.7,m.va/zan):0;m.fase+=fr*dt;
  // postura: se pide de nuevo cada cuadro y llega suave
  for(const b in m.T){const r=m.T[b];r[0]=r[1]=r[2]=0;}
  m.o[0]=m.o[1]=m.o[2]=0;m.man=[];m.lib=m.gira=0;m.rap=11;m.rapTec=7;
  PES_POSE[a.k](e,a,m,(b,x=0,y=0,z=0)=>{const r=m.T[b];r[0]+=x;r[1]+=y;r[2]+=z;},t,a.t,k,m.fase*6.283);
  pesTensa(e,a,m,ori,P,t);pesPeso(e,m,P,dt);if(a.acc==="sube")pesPosaSube(a.k,m,P,ori,t);else if(a.k!=="manoteo")m.trep=0;
  if(e.stun>0.2&&a.acc==="anda"){m.T[P.pecho][0]-=0.12;m.o[1]-=0.05;}
  const c=1-Math.exp(-m.rap*dt);m.gp*=Math.exp(-7*dt);
  for(const b in m.R){const r=m.R[b],w=m.T[b];r[0]+=(w[0]-r[0])*c;r[1]+=(w[1]-r[1])*c;r[2]+=(w[2]-r[2])*c;h[b].rotation.set(r[0]+(b===P.pecho?m.gp*0.22:0),r[1]+(b===P.pecho?m.gp*(m.gl||0)*0.2:0),r[2]);}
  for(let i=0;i<3;i++)m.oc[i]+=(m.o[i]-m.oc[i])*c;const R=h[P.raiz];R.position.copy(R.userData.p);R.position.x+=m.oc[0];R.position.y+=m.oc[1];R.position.z+=m.oc[2];GOLPE.pose(e,m,h,P,dt);if(m.mole)GOLMOT.molePaso(e.pes.k,m,h,dt);if(m.catre)GOLMOT.catrePaso(m,h,dt);if(m.encoge)GOLMOT.raicesPaso(m,h,dt);if(m.pz)GOLPE.rebota(m,dt);if(m.gas>0)pesGas(m,h,dt);
  pesFormas(a,m,h,c,e);pesTelas(e,m,K,dt);
  // al cielo raso: patas arriba · trepando un muro: de frente a él
  m.tec+=((m.tecT||0)-m.tec)*(1-Math.exp(-m.rapTec*dt));m.trepc+=((m.trep||0)-m.trepc)*(1-Math.exp(-10*dt));
  K.raiz.rotation.set(m.trepc*1.15,0,m.tec*Math.PI);K.raiz.position.y=m.tec*e.h/sc;
  // extremidades
  e.g.updateMatrix();K.raiz.updateMatrix();_paR.multiplyMatrices(e.g.matrix,K.raiz.matrix);_paI.copy(_paR).invert();m.libc+=((m.lib||m.trepc>0.4?1:0)-m.libc)*(1-Math.exp(-18*dt));
  let alguno=false;for(const f of m.pies)if(f.s>=0)alguno=true;
  for(let i=0;i<P.L.length;i++){
    const [b1,b2,b3,fa,polo]=P.L[i],J=ori[b3],f=m.pies[i],mc=m.mc[i],mt=m.man[i],pa=V.HU[b1][0];
    if(h[pa].scale.x<0.1)continue;
    pesDesdeRaiz(h[pa],K.raiz);_paM.decompose(_paP,_paQ,_paS);
    let pit=0;
    if(fa===null){ // brazo libre: cuelga del cuerpo y se balancea
      const p=ori[pa];_paT.set(J[0]-p[0],J[1]-p[1],J[2]-p[2]).applyQuaternion(_paQ).add(_paP);_paT.z+=Math.sin(m.fase*6.283+(i%2)*Math.PI)*0.22*k;
    }else{
      const co=GOLPE.coja(m,i);pesPie(e,m,P,f,J,fa,fr,dt,alguno,co,GOLPE.traspie(m,i,dt));if(f.s>=0)alguno=true;
      _paT.copy(f.w).applyMatrix4(_paI);const al=f.s>=0?Math.sin(Math.min(1,f.s)*Math.PI):0;_paT.y+=J[1]-clamp(pesSuela(V,b3).y,0,0.08)+al*P.sube*(0.5+0.5*k)*(1-co*CONFIG.golpes.cojea.arrastra);pit=f.s>=0&&f.s<1?-0.5*Math.sin(f.s*6.283)*k:0;
      if(m.libc>0.01){const w=m.trepc>0.4||a.acc==="sube"?Math.sin(m.fase*6.283+t*9+i*2.4)*0.16:0;_paT.lerp(_paN.set(J[0]+m.oc[0],J[1]+m.oc[1]+w,J[2]+m.oc[2]),m.libc);}
    }
    for(let j=0;j<4;j++){const w=mt?mt[j]:j?mc[j]:0;mc[j]=mc[0]<0.02&&j&&mt?mt[j]:mc[j]+(w-mc[j])*c;}
    if(mc[0]>0.01)_paT.lerp(_paN.set(mc[1],mc[2],mc[3]),Math.min(1,mc[0]));
    GOLPE.mano(m,i,_paT);const pie=fa!==null?1-Math.min(1,mc[0]):0;
    sudLlega(_paP,_paQ,h[b1],h[b2],h[b3],_paT,_paV.fromArray(polo),1.22,_paG.setFromAxisAngle(_paX,pit),pie);
  }
}
// trepando tras alguien: las de cuatro patas se pegan al muro; las de dos, brazo a brazo con las piernas empujando
function pesPosaSube(k,m,P,ori,t){
  const br=P.L.map((l,i)=>l[3]===null?i:-1).filter(i=>i>=0);m.trep=["atrasado","jauria","dearriba","manoteo"].includes(k)?1:0.12;m.lib=1;m.rap=16;
  for(const i of br){const l=P.L[i],s=ori[l[0]],q=Math.sin(t*7+(s[0]>0?Math.PI:0));m.man[i]=[1,s[0]*1.1,s[1]+0.3+0.28*q,-0.42];}
}
// matriz de un hueso respecto del cuerpo: queda en _paM
function pesDesdeRaiz(b,raiz){_paM.identity();while(b&&b!==raiz){b.updateMatrix();_paM.premultiply(b.matrix);b=b.parent;}}
// un pie: clavado donde pisó hasta que le toca el paso; entonces viaja a donde va a hacer falta
const P_ABRE=0.24; // parte de la zancada que una pata puede quedar abierta hacia el lado
function pesPie(e,m,P,f,J,fa,fr,dt,alguno,co=0,tr=null){ // co: cuánto cojea de esta (golpes-vista.js): la apoya menos rato y la adelanta menos
  _paN.set(J[0]+(m.pieX||0),0,J[2]).applyMatrix4(_paR);const an=fr>0,C=CONFIG.golpes.cojea,ap=P.apoya*(1-co*C.apoyo),du=an?(1-ap)/fr:0.2,ad=an?P.apoya/fr*0.5*(1-co*C.apoyo):0;
  _paW.set(_paN.x+m.vx*ad,_paN.y,_paN.z+m.vz*ad); // donde conviene pisar
  if(!f.ya||m.libc>0.6){f.ya=true;f.s=-1;f.w.copy(_paN);f.de.copy(_paN);return;}
  if(m.gira>0.1){f.w.lerp(_paN,1-Math.exp(-32*dt));f.de.copy(f.w);f.tr=null;f.s=(performance.now()/160+fa)%1;return;} // gira muy rápido: los pies van con el cuerpo, a pasitos, en vez de quedarse atrás y cruzarse
  const abre=Math.abs((f.w.x-_paN.x)*Math.cos(e.g.rotation.y)-(f.w.z-_paN.z)*Math.sin(e.g.rotation.y))>Math.max(0.35,P.zanc*P_ABRE); // el cuerpo se fue de lado y la pata quedó abierta: la recoge al tiro, con un paso corto
  if(tr){f.s=0;f.ab=0;f.de.copy(f.w);f.tr=tr;} // el traspié: un paso corto hacia donde lo mandó el tiro, y se queda un momento apoyada ahí
  if(f.tr){
    const D=CONFIG.golpes.acusa;f.s+=dt/D.paso;if(f.s<1){const q=f.s*f.s*(3-2*f.s);f.w.lerpVectors(f.de,_paW.set(_paN.x+f.tr.x,_paN.y,_paN.z+f.tr.z),q);return;}
    if(!f.tr.ya){f.tr.ya=1;charcoPie(f.w.x,f.w.y,f.w.z,m.vx,m.vz,0.4+P.peso*0.5);}
    f.w.y=_paN.y;if(f.s<1+D.aguanta/D.paso&&Math.hypot(f.w.x-_paN.x,f.w.z-_paN.z)<P.zanc*0.9&&!abre)return;f.tr=null;f.s=-1;
  }
  const baja=m.gol&&m.gol.baja>0; // recién baleada: la que iba en el aire baja al tiro y la que quedó lejos del cuerpo lo alcanza
  const pisa=m.gol&&m.gol.pisa>0; // recién golpeada: el pie que iba en el aire baja al tiro y ninguno parte
  if(f.s<0){
    const er=Math.hypot(f.w.x-_paN.x,f.w.z-_paN.z),u=((m.fase+fa)%1+1)%1;f.w.y=_paN.y;
    if(er>1.6*P.zanc){f.w.copy(_paW);return;}
    if(abre&&!(baja&&alguno)||baja&&er>0.3&&!alguno||!pisa&&(an?u>ap&&u<ap+0.3||er>P.zanc*0.75||m.gol&&m.gol.du&&er>P.zanc*0.3&&!alguno:er>0.13*P.zanc&&!alguno)){f.s=0;f.ab=abre;f.de.copy(f.w);}
  }
  if(f.s>=0){f.s+=dt/Math.max(0.05,pisa||baja?Math.min(du,0.09):f.ab?Math.min(du,0.16):du);const s=Math.min(1,f.s),q=s*s*(3-2*s);f.w.lerpVectors(f.de,_paW,q);if(f.s>=1){f.s=-1;charcoPie(f.w.x,f.w.y,f.w.z,m.vx,m.vz,0.4+P.peso*0.5);if(P.peso&&pesSeVe(e.x,e.z,18)<22)pesOye(e,"pisada",P.peso*0.5);}}
}
// lo que cambia de tamaño: mitades, globo, cuello que se estira, cadena y maletín
function pesFormas(a,m,h,c,e){
  if(PES_FORMA[a.k])return PES_FORMA[a.k](a,m,h,c,e); // las grandes
  const ve=(b,s)=>h[b].scale.setScalar(s?1:0.001);
  if(a.k==="apretados"){const x=a.x[0];ve("toL",x!==2);ve("toC",!x);ve("toR",x!==1);ve("barra",x!==2);}
  else if(a.k==="jauria")ve("cad",a.x[0]);
  else if(a.k==="balon"){m.inflac+=(m.infla-m.inflac)*c;h.pan.scale.setScalar(m.inflac+(m.pz?m.pz.x:0));if(m.pz&&h.val.userData.p){h.val.position.copy(h.val.userData.p);h.val.position.z+=Math.min(0,m.pz.x)*0.7;}const i=h.ca.rotation.x;h.ca.position.copy(h.ca.userData.p);h.ca.position.y-=0.045+0.16*Math.max(0,i);h.ca.position.z+=0.12*Math.max(0,i);} // cuello cortísimo: si echa la cabeza atrás, se hunde entre los hombros en vez de despegarse
  else if(a.k==="sirena"){m.estc+=(m.est-m.estc)*c;for(const b of ["pe","cu","cu2","em"]){h[b].position.copy(h[b].userData.p);h[b].position.y+=0.25*m.estc;}}
}

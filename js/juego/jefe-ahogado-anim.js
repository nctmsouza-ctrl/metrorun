/* Metrorunners · js/juego/jefe-ahogado-anim.js — cómo se mueve el Ahogado: brazadas, poses de cada golpe, tapa que se vuelve aureola, pelo, velo y la cola que lo sigue por donde pasó.
   No camina: nada en el asfalto. Las manos quedan clavadas donde cayeron y los brazos se resuelven con la IK del Sudario (sudLlega); al embestir van las dos juntas.
   Solo navegador. Script clásico: comparte el ámbito global con los demás js/; va después de jefe-ahogado-vista.js, que tiene el esqueleto (AHO_HUESOS). */
"use strict";
const AHO_RES=["cab","pec","peso","pel","vel","lad"],AHO_PELO=[["melR",5],["melL",5],["pel",4]];
const AHO_APOYO=[[-1.175,0,-0.93],[1.175,0,-0.93]],AHO_HONDO=2.7,AHO_ATRAS=0.3; // apoyos: mano I, mano D (en reposo) · cuánto baja al hundirse y cuánto va hacia atrás del centro (1 = 3 m)

/* ---- cada cuadro ---- */
const [_aA,_aT,_aC,_aP,_aPo,_aW,_aL]=Array.from({length:7},()=>new THREE.Vector3()),[_aQh,_aQc,_aG]=Array.from({length:3},()=>new THREE.Quaternion()),_aM=new THREE.Matrix4();
const _aQs=new THREE.Quaternion(),_aQt=new THREE.Quaternion(),_aV=new THREE.Vector3();
const _aCol=new THREE.Color(0.42,0.47,0.4);const AHO_LIBRE=new THREE.Quaternion(),_aE=new THREE.Euler(),_aQp=new THREE.Quaternion(),AHO_NUCA=new THREE.Vector3(0,0.07,0.26); // AHO_NUCA: adónde corre la bisagra de la tapa al abrirse
// lo que cuelga (pelo, velo del brazo) no gira con el hueso que lo lleva: cae derecho, con un vaivén (x, z) de más
function ahoCuelga(K,h,x,z){h.parent.getWorldQuaternion(_aQp).invert();h.quaternion.copy(_aQp).multiply(K.player.getWorldQuaternion(_aQh)).multiply(_aG.setFromEuler(_aE.set(x,0,z)));}
function ahogadoAnima(e,dt){
  const a=e.aho,m=e.zm,K=m.K;if(enRed)a.t+=dt;
  if(!K)return;
  if(m.piel)m.piel.mueve(e,a.acc==="muere"?-1:Math.sin(performance.now()/1000*1.6)+(a.acc==="abre"||a.acc==="succiona"?0.8:0));
  const h=K.h,raiz=K.player,s=e.sc,t=performance.now()/1000,R=m.res,vivo=a.acc!=="muere";
  if(!m.ini){Object.assign(m,{ini:1,ax:e.x,az:e.z,va:0,fase:0,mar:0,hund:1,tapa:0,mY:0,mX:0,pw:[1,1],chorro:0});}
  // velocidad de verdad
  const dx=e.x-m.ax,dz=e.z-m.az,dd=Math.hypot(dx,dz),salta=dd>4;m.ax=e.x;m.az=e.z;if(salta)m.ap=null;
  m.va+=((salta?0:dd/Math.max(dt,1e-4))-m.va)*(1-Math.exp(-10*dt));if(!salta&&dd>1e-4)m.al=Math.atan2(dz,dx);
  // hundido: 1 abajo del todo · 0 parado en la calle
  const u=a.t,H=AHO.hunde;let hund=0;
  switch(a.acc){case"bajo":case"asoma":hund=1;break;case"bucea":hund=ariSuave(u/H);break;case"sale":hund=1-ariSuave(u/(AHO.asoma.sale*0.7));break;case"hunde":hund=ariSuave(u/H);break;case"seva":hund=ariSuave(u/AHO.seva);break;case"ahoga":hund=0.42;break;case"muere":hund=a.t>10?Math.min(1,(a.t-10)/5):0;break;}
  if(AHO_ABAJO.includes(a.acc))m.hund=0; // en la cámara se mueve de verdad (e.y)
  m.hund+=(hund-m.hund)*(a.acc==="sale"||a.acc==="hunde"||a.acc==="bucea"?1:1-Math.exp(-6*dt));
  raiz.visible=m.hund<0.98;
  // pose: cuánto se para en dos patas; cadera, pecho, cuello y cabeza (+ agacha), tapa abierta, brazos sueltos [I, D]
  let real=false,rear=0,cad=0,pec=0,cue=0,cab=0,tapa=0,baja=0,suelta=[0,0],man=null,gira=0,boca=0,tum=0,tubo=0,atras=0,manW=null; // tum: cuánto se tiende entero (rad) · tubo: 1, con la cintura dentro del desagüe · atras: corre el cuerpo para que quede centrado · manW: lo mismo que man, en el mundo
  // man: adónde van las manos sueltas [I, D]
  const ga=Math.sin(t*1.6);
  switch(a.acc){
    case"grieta":tum=-0.62+ga*0.012;tubo=1;cue=0.15;cab=0.3+ga*0.02;pec=ga*0.03;suelta=[1,1];manW=ahoMuro(ga);break; // metido de espaldas en la boca hasta la cintura, afirmado en el muro y en el suelo
    case"manotea":{const C=AHC.manotea,k=ariSuave(u/(C.aviso*0.8)),q=ariSuave((u-C.aviso+0.12)/0.24),f=ariSuave((u-C.aviso-0.75)/0.7),D=EQ_.desague,M=ahoMuro(0),de=[esqX(D.u+3.6),EQ_.fondo+4.9,esqZ(20.2)],a2=[esqX(D.u-4.2),EQ_.fondo+0.7,esqZ(17.4)],md=[esqX(D.u+0.6),EQ_.fondo+0.9,esqZ(15.6)]; // sin salirse del desagüe: una mano en el muro, la otra sube, barre a ras de suelo y vuelve
      tum=-0.62-0.16*q*(1-f);tubo=1;cue=-0.2*k*(1-f);cab=lerp(0.3,-0.35,k*(1-f));gira=(-0.5*k+1.05*q)*(1-f);pec=0.2*q*(1-f);tapa=0.85*k*(1-f);boca=0.9*k*(1-f);suelta=[1,1];
      const w=[0,1,2].map(i=>lerp(lerp(M[1][i],de[i],k),lerp(lerp(de[i],md[i],q),lerp(md[i],a2[i],q),q),q));manW=[M[0],w.map((x,i)=>lerp(x,M[1][i],f))];break;}
    case"suelta":{const k=ariSuave(u/0.5);rear=0.5*(1-k);cab=-0.3*k;tapa=0.7*k;tum=lerp(-0.62,-1.25,k);tubo=1-k;atras=0.9*k;suelta=[1,1];real=true;man=[[lerp(-1.12,-0.8,k),lerp(1.3,1.7,k),lerp(0.36,-1.2,k)],[lerp(1.2,0.8,k),lerp(0.62,1.5,k),lerp(0.36,-1.3,k)]];break;}
    case"nada":{const f=(m.fase||0)*6.2832,g=0.5+0.5*Math.cos(f),b=Math.max(0,Math.sin(f));cue=-0.2;cab=-0.35;tum=-1.32+0.07*Math.sin(f-0.6);atras=0.9;suelta=[1,1];real=true;man=[-1,1].map(l=>[l*(0.45+0.95*b),lerp(0.5,2.6,g),-0.8-0.4*b]);break;} // tendido, a brazadas de las dos manos
    case"oleaje":{const k=ariSuave(u/(AHC.oleaje.aviso*0.8)),q=ariSuave((u-AHC.oleaje.aviso)/0.3);rear=0.8*k*(1-q);tum=-0.5+0.4*k;suelta=[1,1];man=[-1,1].map(l=>[l*0.7,lerp(1.9*k,0.4,q),-0.6-0.4*q]);break;}
    case"borde":{const C=AHC.borde,k=ariSuave(u/(C.aviso*0.85)),q=ariSuave((u-C.aviso+0.12)/0.2),f=ariSuave((u-C.aviso-0.55)/0.4),v=ariSuave((u-C.aviso-C.cuelga)/0.5); // se alza, barre y queda colgado del borde
      rear=0.55*k-0.35*q;pec=0.2*q;cab=-0.25*f*(1-v)+Math.sin(t*3)*0.03;tapa=lerp(0.15,1,f)*(1-v);boca=0.7*f*(1-v);gira=lerp(-0.35*k,0.35,q)*(1-f);suelta=[1-v,1-v];real=true;
      const y=clamp(((typeof EV==="undefined"?e.y+0.6:Math.max(EV.e.h,EQ_.pasillo))+0.15-e.y)/s,0.3,1.7);man=[[-0.62,lerp(0.4,y,k),-1.25],[lerp(lerp(1.25,-0.5,q),0.62,f),lerp(lerp(0.6,2.3,k),y+0.12*(1-f),q),lerp(lerp(-0.7,-0.3,k),-1.35,q)]];break;}
    case"salta":{const C=AHC.salta,k=clamp((u-C.aviso)/C.dura,0,1);tum=k>0?lerp(-0.5,-2.1,k):-0.9;atras=0.6;cab=-0.2;tapa=0.3;boca=0.4;suelta=[1,1];real=true;man=[[-0.45,1.75,-1.45],[0.45,1.6,-1.55]];break;}
    case"varado":baja=0.6;cue=-0.1;cab=-0.45+Math.sin(t*5)*0.12;pec=Math.sin(t*5)*0.05;tapa=1;boca=0.6+Math.sin(t*5)*0.3;suelta=[1,1];real=true;man=[[-1.35,0.16,-0.95],[1.5,0.16,-0.35]];break; // boquea, como pez
    case"repta":{const c=e.hp<e.max&&m.va>2.2;baja=0.6;cue=0.15;cab=c?0.25:Math.sin(t*2)*0.05;tapa=c?0:0.95;boca=c?0:0.45;break;} // rápido y con la tapa cerrada: ya no aguanta más balas
    case"raspa":{const C=AHC.raspa,k=ariSuave(u/(C.aviso*0.85)),q=ariSuave((u-C.aviso+0.1)/0.2);baja=0.45;rear=0.3*k*(1-q);tapa=0.9;boca=0.6;gira=lerp(-0.4*k,0.45,q);suelta=[0,1];real=true;man=[null,[lerp(lerp(1.2,1.5,k),-0.6,q),lerp(lerp(0.4,1.7,k),0.3,q),lerp(lerp(-0.7,-0.1,k),-1.45,q)]];break;}
    case"tapona":{const k=ariSuave(u/AHC.tapona);tubo=ariSuave(k*1.6-0.6);tum=-0.62*k;baja=0.5*(1-k);rear=0.2*k;cue=0.3*k;cab=0.4*k;tapa=0.95*(1-ariSuave((u/AHC.tapona-0.6)/0.4));boca=0.4*(1-k);suelta=[k,k];if(k>0.35)manW=ahoMuro(0);else suelta=[0,0];break;}
    case"jala":{const C=AHC.jala,k=ariSuave(u/C.pilar),q=clamp((u-C.suelta)/(C.dura-C.suelta),0,1),b=EQ_.hoyo; // se agarra del pilar mientras el agua se lo lleva; la tapa se le suelta
      tum=-0.55*k+0.35*q;rear=0.2;cue=-0.2;cab=-0.35*k+Math.sin(t*7)*0.06*(1-q);tapa=clamp((u-C.pilar)/1.2,0,1);boca=0.8;suelta=[1,1];real=true;
      if(q<=0)manW=[-1,1].map(l=>[b.x0+36+l*1.25,EQ_.pasillo+0.72,b.z0+14.55+0.08*Math.sin(t*9+l)]);else man=[[-0.55,1.5,-1.75],[0.5,1.75,-1.7]];break;}
    case"sale":rear=0.6*(1-ariSuave(u/AHO.asoma.sale));tapa=0.6;suelta=[1-ariSuave(u),1-ariSuave(u)];break;
    case"zarpa":{const k=ariSuave(u/AHO.zarpazo.aviso);rear=0.35*k;pec=-0.2*k;suelta=[0,1];man=[null,[0.95,1.6,0.15]];gira=-0.25*k;break;}
    case"zarpazo":{const k=ariSuave(u/0.25);rear=0.35*(1-k);pec=0.25*k;suelta=[0,1-ariSuave((u-0.3)/0.25)];man=[null,[lerp(0.95,-0.35,k),lerp(1.6,0.35,k),lerp(0.15,-1.15,k)]];gira=lerp(-0.25,0.3,k);break;}
    case"reves":{const T=AHO.reves.aviso,k=ariSuave(u/(T*0.8)),q=ariSuave((u-T)/0.2);rear=0.35*k*(1-q);pec=0.25*q;suelta=[1-ariSuave((u-T-0.25)/0.15),0];man=[[lerp(lerp(-0.5,-0.95,k),0.35,q),lerp(lerp(0.9,1.6,k),0.35,q),lerp(lerp(-0.6,0.15,k),-1.15,q)],null];gira=lerp(0.25*k,-0.3,q);break;}
    case"palma":{const T=AHO.palma.aviso,k=ariSuave(u/(T*0.75)),q=ariSuave((u-T+0.16)/0.16);rear=0.85*k*(1-q);baja=0.15*q;pec=0.35*q-0.2*k*(1-q);cab=0.2*q-0.2*k*(1-q);tapa=0.35*k;suelta=[k,k];man=[-1,1].map(l=>[l*lerp(0.6,0.42,q),lerp(lerp(0.6,2.05,k),0.14,q),lerp(lerp(-0.8,-0.25,k),-1.15,q)]);break;}
    case"alza":if(ZA.lista.some(q=>q.suelo===e)){ // inunda: abre los brazos, se deja caer con las dos palmas y queda aplastado, con la cara arriba y el agua saliéndole de abajo
        const T=JEF.suelo.aviso,k=ariSuave(u/(T*0.3)),q=ariSuave((u-T*0.36)/0.22),h=q*(0.5+0.5*Math.sin(t*16));
        rear=0.55*k*(1-q);baja=0.95*q;pec=0.12*q;cue=-0.35*q;cab=-0.5*q+0.03*h;tapa=k;boca=0.35*k+0.55*q;suelta=[k,k];real=true;man=[-1,1].map(l=>[l*lerp(1.5,1.95,q),lerp(1.9,0.16,q),lerp(-0.4,-0.75,q)]);break;
      }else{ // marea: levanta el agua con los dos brazos juntos, bien arriba, y la suelta hacia adelante
        const T=AHO.marea.aviso,k=ariSuave(u/(T*0.55)),q=ariSuave((u-T+0.1)/0.25);
        rear=0.95*k-0.3*q;cue=0.1*k;cab=0.1*k-0.25*k*(1-q);tapa=k;boca=0.5*k;suelta=[k,k];real=true;man=[-1,1].map(l=>[l*lerp(lerp(1,0.8,k),0.75,q),lerp(lerp(0.4,2.85,k),0.9,q),lerp(lerp(-0.6,-0.3,k),-1.7,q)]);break;}
    case"geiser":{const G=AHO.geiser,j=G.junta,k=ariSuave(u/(j*0.55)),c=u<j?u/j:(u-j)/G.cada%1,sube=u<j?k:ariSuave((c-0.25)/0.4),q=ariSuave((c-0.8)/0.2),al=u<j?sube*(1-q):c<0.25?0:sube*(1-q); // con los dos puños juntos le pega al suelo: un golpe por columna
      rear=0.35*al;baja=0.5*k*(1-al);pec=0.15*k*(1-al);cue=0.15*k;cab=0.1*k;suelta=[k,k];real=true;man=[-1,1].map(l=>[l*lerp(1,0.34,k),lerp(0.2,2.0,al),lerp(-1.35,-0.95,al)]);break;}
    case"bucea":baja=0.3*ariSuave(u/0.4);cab=0.5;cue=0.3;break;
    case"chorro":{const C=AHO.chorro,k=ariSuave(u/C.aviso);rear=lerp(0.75,0.2,k);cab=0.1*k+Math.sin(t*30)*0.04*k;tapa=1;boca=1;break;}
    case"apunta":{const T=AHO.embiste.aviso,k=ariSuave(u/(T*0.5)),q=ariSuave((u-T*0.62)/(T*0.38)); // se echa atrás con los brazos recogidos y se agazapa justo antes de salir
      rear=0.6*k*(1-q);atras=0.35*k;baja=0.55*q;pec=-0.2*k+0.4*q;cad=0.25*q;cab=0.2*k-0.8*q;cue=-0.5*q;boca=0.4*k;suelta=[k,k];real=true;man=[-1,1].map(l=>[l*lerp(1.15,1.0,q),lerp(1.35*k,0.3,q),lerp(-0.15,-0.7,q)]);break;}
    case"embiste":{const k=ariSuave(u/0.16),z=Math.sin(u*17);tum=-0.42*k;baja=0.3;pec=0.25+0.08*z;cab=-0.95*k;cue=-0.75*k;boca=0.9;suelta=[1,1];real=true;man=[-1,1].map(l=>[l*lerp(1.0,0.72,k),lerp(0.4,(l>0?1.35:0.95)+0.1*z*l,k),lerp(-0.7,l>0?-1.85:-1.45,k)]);break;} // se tira entero, con las dos manos adelante
    case"aturdido":if(jefFlaquea(a)){ // lo vencieron a fierrazos: se le dobla un brazo, cae de pecho sobre ese lado con la cara al suelo, y se vuelve a parar
        const l=a.n&1,k=ariSuave(u/0.24),z=ariSuave((u-1.05)/0.6),w=k*(1-z),y=Math.sin(u*7)*w;baja=0.9*w;pec=0.15*w;gira=(l?-0.4:0.4)*w;cue=-0.45*w;cab=(-0.45+0.1*y)*w;tapa=0.95*w;boca=0.6*w;suelta=l?[0,w]:[w,0];real=true;man=[null,null];man[l]=[(l?1:-1)*1.55,0.17,-0.35];break;}
      rear=0.25;cab=-0.3+Math.sin(t*4)*0.25;cue=Math.sin(t*3)*0.2;tapa=0.3;break;
    case"abre":{const k=ariSuave(u/AHO.succion.aviso);rear=0.75*k;tapa=k;suelta=[k,k];man=[[-0.95,1.15,-0.25],[0.95,1.15,-0.25]];boca=0.6*k;break;}
    case"sacude":{const T=MON_.tensa,D=MON_.sacude,k=ariSuave(u/(T*0.7)),q=clamp((u-T)/0.12,0,1)*(1-ariSuave((u-T-D+0.35)/0.35)),z=Math.sin((u-T)*13.5),b=Math.abs(Math.sin((u-T)*6.75)); // se agazapa y junta fuerza; después corcovea: se alza a tirones y tuerce el lomo a cada lado
      baja=0.6*k*(1-q)+0.25*q*(1-b);cue=-0.3*k*(1-q)+0.25*q;cab=-0.45*k*(1-q)+0.35*z*q;rear=0.75*b*q;pec=0.2*k*(1-q)-0.25*b*q;gira=0.62*z*q;tapa=0.3*k+0.3*q;boca=0.7*q;if(q>0&&!m.sac)ahoOye(e,"ruge",0.9),ariRetumba(e,0.3,20);m.sac=q>0;break;}
    case"manoI":case"manoD":{const l=MON_MANO[a.acc],M=MON_.mano,T=M.aviso,k=ariSuave(u/(T*0.42)),v=ariSuave((u-T*0.34)/(T*0.28)),c=ariSuave((u-T+0.13)/0.13),q=m.lanza&&u>0.1?ariSuave((u-T-M.lleva-0.1)/(M.queda-0.15)):ariSuave((u-T-0.42)/0.6); // echa el brazo atrás por fuera, lo deja en alto sobre la espalda, a la vista del que va arriba, y lo baja de golpe. Si agarra a alguien, la mano la lleva montaPone
      const z=[lerp(lerp(lerp(1.3,1.6,k),0.68,v),0.2,c),lerp(lerp(lerp(0.4,2.0,k),1.85,v),1.3,c),lerp(lerp(lerp(-0.7,0.15,k),1.12,v),0.98,c)];
      if(u<0.1)m.lanza=0;if(a.mon&&a.mon.some(x=>x.f===2))m.lanza=1;const p=m.lanza?ariSuave((u-T)/(M.lleva*0.8)):0;[0.87,1.35,lerp(-0.8,-1.35,ariSuave((u-T-M.lleva)/0.18))].forEach((x,i)=>z[i]=lerp(z[i],x,p)); // p: lo agarró, y el brazo termina adelante
      if(!m.lanza){const r=ariSuave((u-T)/0.5);z[1]-=0.38*r;z[0]+=0.45*r;z[2]+=0.06*r;} // no agarró a nadie: la mano rasguña el lomo hacia abajo y se va
      real=true;suelta=l>0?[0,1-q]:[1-q,0];man=l>0?[null,z]:[z,null];man[l>0?1:0][0]*=l;rear=0.3*k*(1-q);baja=0.25*c*(1-q);gira=(-l*(0.45*k+0.1*c)*(1-p)+l*0.15*p)*(1-q);cue=0.15*k;cab=-0.15*k*(1-q);pec=-0.12*k*(1-q);boca=0.3*k*(1-q);break;}
    case"succiona":{const z=Math.sin(u*5.2),b=0.5-0.5*Math.cos(u*5.2);rear=0.72-0.36*b;pec=-0.28+0.85*b;cue=0.15*b;cab=-0.12+0.2*b+Math.sin(t*25)*0.035;tapa=1;gira=0.1*z;suelta=[1,1];man=[-1,1].map(l=>{const c=0.5-0.5*Math.cos(u*5.2-(l>0?0.7:0));return[l*lerp(1.0,0.72,c),lerp(l>0?1.45:1.2,0.75,c),lerp(-0.1,-0.8,c)];});boca=0.75+0.25*b;break;} // traga a bocanadas: con cada una se echa encima y junta los brazos
    case"vomita":{const k=ariSuave(u/AHO.vomito.aviso);rear=0.75*(1-k);cue=0.3*k;cab=0.2*k+Math.sin(t*30)*0.06*k;tapa=1;boca=1;pec=0.25*k;break;}
    case"agarra":{const T=AHO.arrastre.aviso,k=ariSuave(u/(T*0.6)),q=ariSuave((u-T+0.14)/0.14); // abre los dos brazos como para abrazar, con las manos a la vista, y los cierra
      rear=0.45*k*(1-q);pec=-0.15*k+0.4*q;cab=0.2*k;suelta=[k,k];real=true;man=[-1,1].map(l=>[l*lerp(1.35,0.3,q),lerp(lerp(0.6,1.75,k),0.75,q),lerp(-0.75,-1.6,q)]);break;}
    case"arrastra":suelta=[0,1];cab=0.2;break;
    case"ahoga":cue=-0.2;cab=0.1+Math.sin(t*6)*0.15;tapa=0.55+Math.sin(t*5)*0.3;suelta=[1,1];break;
    case"revienta":rear=0.4*Math.max(0,1-u);pec=0.4*Math.sin(u*9)*Math.max(0,1-u/2);cab=-0.4*Math.max(0,1-u);tapa=0.5;break;
    case"yace":{const k=ariSuave(u/1.6),q=Math.max(0,Math.sin((u-0.3)*1.36));baja=0.86*k;pec=0.08*k+0.02*ga;cue=lerp(0,-0.18+0.1*q,k);cab=(-0.12-0.2*q)*k;tapa=0.2*k+0.25*q*k;boca=0.35*q*k;suelta=[k,k];real=true;man=[[-1.45,0.17,-1.25],[1.3,0.17,-1.55]];break;} // rendido, al lado del plato (caceria-final.js)
    case"muere":{const D=m.de||(m.de={baja:m.baja||0,cue:m.cue||0,cab:m.cab||0,tapa:m.tapa||0}),y=D.baja>0.5,k=ariSuave(u/1.4),d=ariSuave((u-0.25)/1.5),q=y?Math.sin(Math.PI*Math.sqrt(clamp(u/0.7,0,1)))*1.3*(m.rem||0.7):0; // de: cómo estaba al morir. El último golpe lo recibe rendido en el suelo (yace): sin partir de ahí, se volvía a parar para caerse. q: el golpe le sacude el cuerpo, sin levantarlo
      baja=lerp(D.baja,0.98,k)-0.3*q;pec=0.12*k+0.25*q;cue=lerp(D.cue,-0.55,k)+0.6*q;cab=lerp(D.cab,-0.35,k)+0.5*q;tapa=lerp(D.tapa,0.95,d);suelta=y?[1,1]:[k>0.3?1:0,k>0.45?1:0];real=true;
      man=y?[[lerp(-1.45,-1.35,k),0.17+0.25*q,lerp(-1.25,-1.75,k)],[lerp(1.3,1.6,k),0.17,lerp(-1.55,-0.95,k)]]:[[lerp(-1,-1.35,k),lerp(0.7,0.2,k),lerp(-1.1,-1.75,k)],[lerp(1,1.6,k),lerp(0.7,0.2,k),lerp(-1,-0.95,k)]];break;}
  }
  const moj=AHO_ABAJO.includes(a.acc)?1:0;if(m.moj!==moj){m.moj=moj;raiz.traverse(o=>{if(o.isMesh&&o.material.color){o.material.userData.seco??=o.material.color.getHex();o.material.color.setHex(o.material.userData.seco);if(moj)o.material.color.multiply(_aCol);}});} // en la cámara está empapado y a media luz: la piel se apaga
  const ve=GOLPE.vence(e,dt),VE=CONFIG.golpes.jefeCede.vence.ahogado,vl=ve&&m.venL; // el tiro fuerte le vence un brazo: cae sobre ese lado, con la mano donde estaba
  if(man&&!real)man=man.map(q=>q&&[q[0]*1.45,q[1]*1.28,q[2]*1.42]); // las poses están en la medida de su primer cuerpo
  if(a.preso&&a.acc==="arrastra"){const q=a.preso===players[0]?st:a.preso.pos||a.preso.st;real=true;if(q){_aA.set(q.x,q.y+0.8,q.z);raiz.worldToLocal(_aA);man=[null,[_aA.x,_aA.y,_aA.z]];}}
  m.tapa+=(tapa-m.tapa)*(1-Math.exp(-10*dt));m.boca=(m.boca||0)+(boca-(m.boca||0))*(1-Math.exp(-9*dt));m.gira=(m.gira||0)+(gira-(m.gira||0))*(1-Math.exp(-14*dt));m.rear=(m.rear||0)+(rear-(m.rear||0))*(1-Math.exp(-7*dt));m.baja=(m.baja||0)+(baja-(m.baja||0))*(1-Math.exp(-8*dt));
  // la raíz: baja al hundirse (en la medida del modelo: 1 = 3 m); se encoge un poco al pasar por la alcantarilla. Va un poco atrás: la cabeza queda sobre el centro del golpe
  raiz.position.set(0,-m.hund*AHO_HONDO,AHO_ATRAS);raiz.scale.setScalar(1-m.hund*0.14);
  m.tum=(m.tum||0)+(tum-(m.tum||0))*(1-Math.exp(-(a.acc==="embiste"?16:6)*dt));raiz.rotation.x=m.tum;m.tubo=(m.tubo||0)+(tubo-(m.tubo||0))*(1-Math.exp(-8*dt));m.atras=(m.atras||0)+(atras-(m.atras||0))*(1-Math.exp(-6*dt));raiz.position.y-=0.25*m.tubo;raiz.position.z+=m.atras;
  const jala=a.acc==="jala"?u-AHC.jala.suelta:0;h.tapa.scale.setScalar(jala>0?0.001:1); // la tapa quedó en el pilar (estanque-camara-vista.js)
  if(jala>0.9){const k=1-0.6*ariSuave((jala-0.9)/0.6);raiz.scale.set(k,k,1);} // por la boca pasa apretado
  // brazadas: una mano se clava adelante y tira del cuerpo mientras la otra vuelve por el aire; al embestir van las dos juntas, como mariposa
  const nada=a.acc==="nada",junta=a.acc==="embiste"||nada,marcha=(a.acc==="anda"||junta||a.acc==="arrastra")&&m.va>0.6&&m.hund<0.1,largo=Math.max(4.2,m.va*(junta?0.62:0.78));
  m.mar+=((marcha?1:0)-m.mar)*(1-Math.exp(-6*dt));m.jun=(m.jun||0)+((junta?1:0)-(m.jun||0))*(1-Math.exp(-7*dt));if(marcha)m.fase=(m.fase+m.va*dt/largo)%1;
  const fa=m.fase*6.2832,g=m.mar,cr=g*(1-m.jun),mp=g*m.jun; // cr: crol, una y una · mp: mariposa
  const peso=ariResorte(R.peso,0,2.4,0.35,dt),pecR=ariResorte(R.pec,0,2.6,0.3,dt),cabR=ariResorte(R.cab,0,3,0.25,dt);
  const hi=h.hips,h0=AHO_ORI.hips,B=m.baja,ola=Math.sin(fa-0.5)*mp;
  hi.position.set(Math.sin(fa-0.9)*0.07*cr+vl*VE.corre,h0[1]-ve*VE.baja+0.3*m.rear-0.06*B+Math.abs(Math.sin(fa))*0.04*cr+0.08*ola+peso*0.04,h0[2]+0.1*m.rear);
  hi.rotation.set(0.12*m.rear-0.1*B+0.12*Math.sin(fa-1.4)*mp,-Math.sin(fa)*0.10*cr,Math.sin(fa-0.9)*0.09*cr-vl*VE.ladea);
  const incl=0.5*(1.15*B+cad+pec*0.7+pecR*0.3)-0.16*m.rear; // cuánto se tiende hacia adelante
  h.spine.rotation.set(-incl-0.06*Math.abs(Math.sin(fa))*cr+0.22*Math.sin(fa-0.7)*mp+ga*0.012,Math.cos(fa)*0.10*cr+m.gira*0.4,-Math.sin(fa-0.3)*0.06*cr+m.gira*0.10);
  h.chest.rotation.set(-incl+0.24*Math.sin(fa)*mp+ga*0.014,Math.cos(fa)*0.20*cr+m.gira*0.6-vl*VE.gira,-Math.sin(fa)*0.12*cr+m.gira*0.12);
  // mira al jugador de este PC (o a su presa)
  let mY=0,mX=0;if(vivo&&!["aturdido","geiser","grieta","suelta","varado","salta","tapona","jala"].includes(a.acc)){h.cuello1.updateMatrixWorld(true);_aW.set(st.x,st.y+1.2,st.z);h.cuello1.worldToLocal(_aW);const yaw=Math.atan2(-_aW.x,-_aW.z);if(Math.abs(yaw)<2.2){mY=clamp(yaw,-1,1);mX=clamp(Math.atan2(_aW.y,Math.hypot(_aW.x,_aW.z)),-0.6,0.6);}}
  if(a.acc==="grieta"){const o=aguaOido();e.g.updateMatrixWorld();_aW.set(st.x,0,st.z);e.g.worldToLocal(_aW);mY=clamp(Math.atan2(-_aW.x,-_aW.z),-1.1,1.1)*o;mX=0.6*o;} // oyó algo: levanta la cabeza hacia allá
  m.mY+=(mY-m.mY)*(1-Math.exp(-(a.acc==="grieta"?1.8:4)*dt));m.mX+=(mX-m.mX)*(1-Math.exp(-4*dt));
  m.cue=(m.cue||0)+(cue-(m.cue||0))*(1-Math.exp(-7*dt));m.cab=(m.cab||0)+(cab-(m.cab||0))*(1-Math.exp(-14*dt));
  const cu=m.cue+(0.26-0.42*m.rear)*vivo,sos=incl*0.85; // cu: en reposo la cabeza le pesa; alzado, la levanta · sos: si se tiende, el cuello la sostiene al frente
  h.cuello1.rotation.set(-cu*0.55+sos+m.mX*0.25-0.10*Math.sin(fa+0.5)*mp,m.mY*0.35-Math.cos(fa)*0.16*cr,Math.sin(t*0.7)*0.04*vivo+Math.sin(fa)*0.08*cr);h.cuello2.rotation.set(-cu*0.45+sos*0.6+m.mX*0.25,m.mY*0.3-Math.cos(fa)*0.08*cr,Math.sin(t*0.55+1)*0.05*vivo);
  h.head.rotation.set(-m.cab+0.12*cu+m.mX*0.3+cabR*0.3-ve*VE.cabeza*0.5,m.mY*0.35-vl*VE.cabeza*0.4,cabR*0.15-vl*VE.cabeza+Math.sin(t*0.9)*0.06*vivo+(vivo?0:0.5*ariSuave(u/1.6)));
  h.x_m0.rotation.x=-0.36*m.boca;
  K.boca.material.opacity=m.boca*(0.3+0.08*Math.sin(t*9));K.boca.visible=m.boca>0.05;
  raiz.updateMatrixWorld(true);
  // la tapa corre hasta la nuca y se para derecha detrás de la cabeza, esté como esté el cuello
  raiz.getWorldQuaternion(_aQh);h.head.getWorldQuaternion(_aQp).invert().multiply(_aQh);_aW.set(0,1,0.12).applyQuaternion(_aQp);
  const alza=Math.atan2(0.5,-0.866),meta=Math.atan2(_aW.z,_aW.y);let gt=(meta-alza)%6.2832;if(gt<1)gt+=6.2832;
  h.tapa.rotation.x=clamp(gt,2.2,4.4)*ariSuave(m.tapa)+(m.tapa>0.4?Math.sin(t*21)*0.015:0);h.tapa.position.copy(h.tapa.userData.p).lerp(AHO_NUCA,ariSuave((m.tapa-0.35)/0.65));
  // el pelo cae derecho, pesado de agua, y se queda atrás cuando corre
  const pel=ariResorte(R.pel,clamp(-m.va*0.035,-0.6,0)-cabR*0.2,1.1,0.2,dt),lad=ariResorte(R.lad,-Math.cos(fa)*0.12*cr-m.gira*0.5,1.0,0.22,dt),vel=ariResorte(R.vel,clamp(-m.va*0.04,-0.6,0)+0.2*ola,1.1,0.2,dt);
  const piso=AHO_ABAJO.includes(a.acc)?e.y:groundYAt(e.x,e.z); // al llegar al suelo, el pelo se tiende
  for(const [k,n] of AHO_PELO)for(let i=0;i<n;i++){const q=h[k+i];q.getWorldPosition(_aV);const alto=(_aV.y-piso)/s,cae=m.hund>0.05||i===n-1&&alto>0.5?0:Math.acos(clamp((alto-0.03)/0.36,0,1))*(k==="pel"?-1:1);ahoCuelga(K,q,cae||pel*(0.35+0.28*i)+Math.sin(t*1.3-i*0.8)*0.03,(k==="melR"?-0.03:k==="melL"?0.03:0)+lad*(0.4+0.3*i)+Math.sin(t*0.9-i*0.7)*0.035);q.updateMatrixWorld(true);}
  // apoyos
  ahoApoyos(e,dt,marcha,largo,K,suelta,junta);
  const qh=_aQh.copy(hi.quaternion),P=hi.position,F=m.ap;
  // brazos: desde el pecho; la mano apoyada va a su punto en el suelo, la suelta a lo que diga la pose
  const C=_aC.copy(h.spine.position).applyQuaternion(qh).add(P),qc=_aQc.copy(qh).multiply(h.spine.quaternion);C.add(_aP.copy(h.chest.position).applyQuaternion(qc));qc.multiply(h.chest.quaternion);
  for(let i=0;i<2;i++){
    const l=i?"R":"L",lado=i?1:-1,w=m.pw[i]+=((suelta[i]>0.5?0:1)-m.pw[i])*(1-Math.exp(-12*dt));
    _aT.copy(F[i].p);raiz.worldToLocal(_aT);_aT.y+=K.manoAlto||0.3;
    // suelta: delante del pecho, o donde diga la pose
    _aA.set(lado*0.95,0.9,-1.05);
    if(manW)raiz.worldToLocal(_aA.fromArray(manW[i]));else if(man&&man[i])_aA.fromArray(man[i]);
    _aT.lerp(_aA,1-w);
    sudLlega(C,qc,h["sh"+l],h["el"+l],h["wr"+l],_aT,_aPo.set(lado*0.95,0.35,0.9),1.25,K.manoGira?K.manoGira[lado]:AHO_LIBRE,w);
  }
  ahoVelo(K,vel,t,vivo);ahoCola(e,dt,K,fa,cr,mp,salta);
  MANOJ.mueve(e,dt);
  // bomba reventada: chorro de vapor
  if(m.chorro>0){m.chorro-=dt;h.chest.getWorldPosition(_aW);if(Math.random()<0.5)puff(_aW.x,_aW.y+1.5,_aW.z,2,0xd8d8d0,3,4,8,0.6);}
  if(!a.bomba&&Math.random()<0.05){h.chest.getWorldPosition(_aW);puff(_aW.x,_aW.y+1.5,_aW.z,1,0xc8c8c0,1,2,6,0.5);}
  // buceando: solo se ve el agua que empuja desde abajo
  if((a.acc==="bucea"&&u>H*0.6||a.acc==="asoma")&&Math.random()<0.7)puff(e.x+simRR(-1,1),0.15,e.z+simRR(-1,1),2,0xb8c8be,2,2.4);
  if(a.acc==="chorro"&&u>AHO.chorro.aviso&&Math.random()<0.6){K.boca.getWorldPosition(_aW);puff(_aW.x,_aW.y,_aW.z,3,0x9ab8ac,4,1,8,0.4);}
  // goteo y respiración
  if(vivo&&m.hund<0.5&&Math.random()<0.08)puff(e.x+simRR(-1.5,1.5),simRR(1,3.5),e.z+simRR(-1.5,1.5),1,0x2a3420,0.3,-1,4,0.4);
  if((m.res2=(m.res2??2)-dt)<0&&vivo&&m.hund<0.5){m.res2=2.2+Math.random();const d=Math.hypot(st.x-e.x,st.z-e.z);if(d<40)sfx("burbujas",{v:clamp(1-d/40,0,1)*0.6,en:e});}
}
// dónde se afirma cuando tapa el desagüe: una mano en el muro, la otra en el suelo
const ahoMuro=g=>{const D=EQ_.desague;return[[esqX(D.u-2.5),EQ_.fondo+2.9+0.03*g,esqZ(23.3)],[esqX(D.u+2.2),EQ_.fondo+0.25,esqZ(20.6)]];};
// el velo del brazo: su medio va entre el codo y el costado, y de ahí para abajo cae solo
function ahoVelo(K,vel,t,vivo){
  const h=K.h;h.chest.updateMatrixWorld(true);
  for(const [l,s] of [["R",1],["L",-1]]){
    const a=h["ala"+l+"0"],b=h["ala"+l+"1"],E=AHO_ORI["el"+l],C=AHO_ORI.chest;
    h["el"+l].getWorldPosition(_aV);h.chest.worldToLocal(_aV);a.position.copy(a.userData.p);a.position.x+=(_aV.x-(E[0]-C[0]))*0.55;a.position.y+=(_aV.y-(E[1]-C[1]))*0.6;a.position.z+=(_aV.z-(E[2]-C[2]))*0.55;
    ahoCuelga(K,a,vel*0.5+Math.sin(t*1.1+s)*0.03*vivo,s*Math.sin(t*0.8)*0.02);a.updateMatrixWorld(true);ahoCuelga(K,b,vel+Math.sin(t*1.1+s-0.9)*0.05*vivo,s*Math.sin(t*0.8-0.8)*0.04);b.updateMatrixWorld(true);
  }
}
/* la cola sigue por donde pasó la cadera, pegada al suelo. P: sus seis puntos en el mundo, de la cadera a los pies. Al hundirse entra por el mismo hoyo, detrás de él */
const _aD=new THREE.Vector3(),_aR=new THREE.Vector3(),AHO_COLA_R=[0,1,2,3,4].map(i=>{const a=AHO_ORI["cola"+i],b=AHO_ORI["cola"+(i+1)]||[0,0.1,a[2]+0.45];return new THREE.Vector3(0,b[1]-a[1],b[2]-a[2]).normalize();});
function ahoCola(e,dt,K,fa,cr,mp,salta){
  const m=e.zm,h=K.h,raiz=K.player,s=e.sc*raiz.scale.x,L=0.452*s,abajo=AHO_ABAJO.includes(e.aho.acc),nada=["nada","salta","suelta","borde","oleaje"].includes(e.aho.acc),tubo=e.aho.acc==="grieta"||e.aho.acc==="manotea"||e.aho.acc==="tapona"&&e.aho.t>1||e.aho.acc==="jala",ry=e.g.rotation.y,hon=m.hund*AHO_HONDO*e.sc,suelo=e.y;
  h.cola0.getWorldPosition(_aV);
  if(!m.cola||salta){m.cola=[0,1,2,3,4,5].map(i=>new THREE.Vector3(_aV.x+Math.sin(ry)*L*i,0,_aV.z+Math.cos(ry)*L*i));}
  const P=m.cola,D=m.colaD||(m.colaD=P.map(()=>new THREE.Vector3()));P[0].copy(_aV);D[0].copy(_aV);let ant=ry;
  for(let i=1;i<6;i++){
    let an=Math.atan2(P[i].x-P[i-1].x,P[i].z-P[i-1].z);const d=Math.atan2(Math.sin(an-ant),Math.cos(an-ant));an=ant+clamp(d,-0.62,0.62);ant=an;
    P[i].x=P[i-1].x+Math.sin(an)*L;P[i].z=P[i-1].z+Math.cos(an)*L;
    const lad=Math.sin(fa-i*1.0)*0.055*i*cr*s,al=i*L,k=al>1e-4?Math.max(0,al-hon)/al:0,x=_aV.x+(P[i].x-_aV.x+Math.cos(an)*lad)*k,z=_aV.z+(P[i].z-_aV.z-Math.sin(an)*lad)*k,y0=(AHO_ORI["cola"+i]||[0,0.1])[1]*s;
    const pi=tubo?_aV.y-y0:nada?_aV.y-0.35*i:abajo?suelo:groundYAt(x,z);D[i].set(x,al<hon?suelo-(hon-al):pi+y0*(1-0.25*Math.min(1,m.baja))+Math.max(0,Math.sin(fa-i*0.9))*0.12*i*mp*s*0.5+(nada||tubo&&e.aho.acc==="jala"?Math.sin(fa*nada+performance.now()/260-i*0.9)*0.12*s:0),z);
  }
  raiz.getWorldQuaternion(_aQs).invert();_aQp.copy(h.hips.quaternion);
  for(let i=0;i<5;i++){_aD.subVectors(D[i+1],i?_aR:D[0]);const l=_aD.length()||1;_aD.divideScalar(l);if(i)_aR.addScaledVector(_aD,L);else _aR.copy(D[0]).addScaledVector(_aD,L);
    _aD.applyQuaternion(_aQs);_aQt.setFromUnitVectors(AHO_COLA_R[i],_aD);h["cola"+i].quaternion.copy(_aQp).invert().multiply(_aQt);_aQp.copy(_aQt);}
}
// las manos quedan clavadas donde cayeron; en marcha, cada una a su hora. junta: las dos a la vez
const pisoCalle=(x,z)=>groundYAt(x,z);
function ahoApoyos(e,dt,marcha,largo,K,suelta,junta){
  const m=e.zm,raiz=K.player,s=e.sc,duty=junta?0.5:0.58,groundYAt=AHO_ABAJO.includes(e.aho.acc)?()=>e.y:pisoCalle; // en el fondo del pozo pisa donde está
  const casa=(i,o)=>{const q=AHO_APOYO[i];o.set(q[0],0,q[2]);raiz.localToWorld(o);o.y=groundYAt(o.x,o.z);return o;};
  if(!m.ap||m.hund>0.3){m.ap=[0,1].map(i=>{const p=casa(i,new THREE.Vector3());return{p,on:true,de:p.clone(),u:1,T:0.3,alto:0,err:0};});if(m.hund>0.3){for(const f of m.ap)f.p.y=groundYAt(f.p.x,f.p.z);}}
  const F=m.ap,ade=Math.cos(m.al||0),adz=Math.sin(m.al||0);
  F.forEach((f,i)=>{
    const h=casa(i,_aL);
    if(suelta[i]>0.5){f.p.lerp(h,1-Math.exp(-10*dt));f.on=true;f.err=0;return;} // mano en el aire: la pose manda
    if(marcha){
      const ph=(m.fase+(i?0:junta?0.06:0.5))%1;
      if(ph<duty){if(!f.on){f.on=true;ahoPisa(e,f,i);}}
      else{if(f.on){f.on=false;f.de.copy(f.p);}const u=(ph-duty)/(1-duty),k=ariSuave(u),lej=duty*largo*0.5;
        const af=(i?1:-1)*Math.sin(Math.PI*u)*0.35*s;f.p.set(lerp(f.de.x,h.x+ade*lej,k)-adz*af,0,lerp(f.de.z,h.z+adz*lej,k)+ade*af);f.p.y=groundYAt(f.p.x,f.p.z)+(junta?0.75:0.62)*s*Math.sin(Math.PI*Math.pow(u,0.85));}
    }else if(!f.on){f.u=Math.min(1,f.u+dt/f.T);const k=ariSuave(f.u);f.p.lerpVectors(f.de,h,k);f.p.y=h.y+f.alto*Math.sin(Math.PI*f.u);if(f.u>=1){f.on=true;ahoPisa(e,f,i,0.5);}}
    f.err=Math.hypot(f.p.x-h.x,f.p.z-h.z);
  });
  if(!marcha&&F.every(f=>f.on)){let b=null;for(const f of F)if(f.err>0.25*s&&(!b||f.err>b.err))b=f;if(b){b.on=false;b.u=0;b.de.copy(b.p);b.T=clamp(0.3-b.err*0.02,0.18,0.3);b.alto=clamp(b.err*0.25,0.2,0.8);}}
}
function ahoPisa(e,f,i,k=1){charcoPie(f.p.x,f.p.y,f.p.z,0,0,1.2+0.8*k,0.4);
  const d=Math.hypot(st.x-f.p.x,st.z-f.p.z);if(d>60)return;const v=k*clamp(1.2-d/60,0,1);
  audDesde({x:f.p.x,y:f.p.y,z:f.p.z},()=>{sfx("chapoteo",{v:v*0.5,jefe:1});sfx("pisada",{v:v*0.5,jefe:1});sfx("arrastra",{v});});if(Math.random()<0.6)puff(f.p.x,f.p.y+0.1,f.p.z,3,0x2a3420,1.2,0.6);if(d<16)ariRetumba(e,0.08*k,16);
}

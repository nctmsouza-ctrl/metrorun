/* Metrorunners · js/juego/pesadillas-tactica-vista.js — cómo se ven y se oyen los dos avisos de pesadillas-tactica.js:
     arroja   se agacha, arranca algo del suelo, lo levanta sobre la cabeza y lo tira. Lo que va a caer se ve en sus manos desde que lo recoge
     avisa    se para entera, abre los brazos y brama hacia las demás
   Se enchufa en PES_POSE y PES_SON. Solo navegador. Script clásico: va después de pesadillas-vista.js. */
"use strict";
// la: cuáles extremidades son los brazos · an: qué tan separadas van las manos con la carga · al: m de la carga en alto · lo: huesos del lomo · cu: los del cuello
const TACV={
  apretados:{la:[4,5],an:0.34,al:2.15,lo:["toL","toC","toR"],cu:["cuL","cuC","cuR"],cara:["L","C","R"]},
  balon:{la:[2,3],an:0.3,al:2.2,lo:["pan"],cu:["ca"]},
  atrasado:{la:[2,3],al:1.75,lo:["sp","pe"],cu:["cu","ca"]},
  manoteo:{la:[4,5],al:1.7,lo:["pe"],cu:["cu","ca"]}
};
// el cuerpo se dibuja por instancias y no cuelga de la escena: la carga va suelta y se borra sola cuando deja de levantarla
function tacLleva(e,x,y,z){
  const m=e.zm,k=e.pes.k;if(!m.carga){const c=m.carga=tacCosa(k);scene.add(c);ZA._.add({step:()=>enemies.includes(e)&&e.pes.acc==="arroja"&&e.pes.t<TAC_.saca[k].avisa,end(){scene.remove(c);c.traverse(q=>{if(q.material)q.material.dispose();});m.carga=null;}});}
  m.carga.position.set(x,y,z).applyMatrix4(m.K.raiz.matrix).applyMatrix4(e.g.matrix);m.carga.rotation.set(0,e.g.rotation.y,k==="balon"?Math.PI/2:0.2,"YXZ");
}
const TAC_POSA={
  arroja(e,a,m,g,t,u){
    const V=TACV[a.k],T=TAC_.saca[a.k].avisa,b=_ps(u/(T*0.32)),s=_ps((u-T*0.42)/(T*0.4)),w=_ps((u-T+0.05)/0.12),ba=b*(1-s); // baja · levanta · tira
    const y=lerp(lerp(1.2,0.3,b),V.al,s)-0.7*w,z=lerp(-0.75,-0.25,s)-0.95*w,x=V.an+(a.k==="balon"?0.02:0);
    m.o[1]-=0.3*ba;for(const h of V.lo)g(h,(-0.55*ba+0.3*s-0.75*w)/(V.lo.length>1&&a.k!=="apretados"?2:1));for(const h of V.cu)g(h,0.3*ba+0.12*s);
    m.o[0]+=Math.sin(t*38)*0.015*s*(1-w);m.man[V.la[0]]=[1,-x,y,z];m.man[V.la[1]]=[1,x,y,z];m.rap=w>0?34:15;
    const c0=m.mc[V.la[0]],c1=m.mc[V.la[1]];if(u>T*0.36&&u<T)tacLleva(e,(c0[1]+c1[1])/2,(c0[2]+c1[2])/2+0.08,(c0[3]+c1[3])/2); // va donde están las manos
  },
  avisa(e,a,m,g,t,u){
    const V=TACV[a.k],T=TAC_.llama.avisa,q=_ps(u/0.35)*(1-_ps((u-T+0.15)/0.15)),br=Math.sin(t*21)*0.05*q;
    m.o[1]+=0.06*q;for(const h of V.lo)g(h,0.32*q/(a.k==="apretados"?1:V.lo.length)+br*0.4);for(const h of V.cu)g(h,0.4*q/(a.k==="apretados"?1:V.cu.length)+br,Math.sin(t*3.2)*0.3*q);
    m.man[V.la[0]]=[q,-0.95,V.al+br,-0.05];m.man[V.la[1]]=[q,0.95,V.al-br,-0.05];m.rap=18;
    if(m.K.cab)for(const c of V.cara?V.cara.map(l=>m.K.cab[l]):[m.K.cab])g("x_m"+c,-0.8*q); // la boca, abierta entera
  }
};
for(const k in TACV){const f=PES_POSE[k];PES_POSE[k]=(e,a,m,g,t,u,...r)=>{f(e,a,m,g,t,u,...r);const P=TAC_POSA[a.acc];if(P)P(e,a,m,g,t,u);};}
// graves, nada de gritos agudos
Object.assign(PES_SON.apretados,{arroja:[["escombro",0.9],["ruge",0.5]],avisa:[["ruge",1.5],["grunido",1]]});
Object.assign(PES_SON.balon,{arroja:[["clang",0.7],["grunido",1]]});
Object.assign(PES_SON.atrasado,{avisa:[["ruge",1.3],["grunido",1.3]]});
Object.assign(PES_SON.manoteo,{avisa:[["ruge",1],["monedas",1.4]]});

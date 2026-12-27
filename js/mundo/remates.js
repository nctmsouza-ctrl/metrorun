/* Metrorunners · js/mundo/remates.js — lo que le faltaba a cada muro que da a la calle: arriba, la tapa que bota el agua; abajo, el zócalo y la mugre que se junta contra el suelo; y entremedio, pilares y cadenas de hormigón.
   Los lugares salen de mirar el mapa ya armado (tools/remates-lugares.js, remates-datos.js). Solo dibujo, sin choque: sobresale menos de 17 cm. Script clásico: va antes de maipu-ensamblado.js. */
"use strict";
function rematesArma(){
  const C=CONFIG.mundo.remates;if(SIN_DIBUJO||!C)return;const num=(i,n)=>parseInt(REMATES.substr(i,n),36),R=aRand(8123),TZ=[0x5e594f,0x6b6458,0x4d4944,0x64564a,0x57595a],TR=[0x8b867a,0x77736a,0x6f6256];
  for(let i=0;i<REMATES.length;i+=18){
    const x=num(i+1,4)/100-500,z=num(i+5,4)/100-600,y=num(i+9,3)/100-5,g=num(i+12,3)/46655*6.28319,l=num(i+15,3)/100,nx=Math.sin(g),nz=Math.cos(g),P=(e,o)=>[x+nz*e+nx*o,z-nx*e+nz*o];
    // el tono es del edificio: cambia cada 16 m de mapa
    const b=Math.abs(Math.sin(Math.floor(x/16)*12.9+Math.floor(z/16)*78.2)*43758.5)%1;
    if(REMATES[i]==="r"){
      // tapa de piezas de 2 a 3 m, una que otra corrida o perdida
      const n=Math.max(1,Math.round(l/2.5)),w=l/n,met=b>0.6;for(let k=0;k<n;k++){const s=R(),t=R(),c=dimc(TR[b*TR.length|0],0.85+R()*0.25),[a,q]=P(-l/2+w*(k+0.5)+(s>0.9?(t-0.5)*0.12:0),-0.09+(s>0.9?0.04:0));if(n>3&&s<C.falta)continue;
        pzCaja(met?"PZ_MET":"PZ_HOR",a,y-(met?0.05:0.02),q,w-0.012+(k===0||k===n-1?0.05:0),met?0.075:0.1,met?0.28:0.32,g,c,{rol:s>0.94?(t-0.5)*0.05:0});}
    }else if(REMATES[i]==="p"||REMATES[i]==="c"){
      // pilares y cadenas de hormigón a la vista, como en la albañilería de acá. Donde ya cuelga un tablero o un clima, no va
      const c=dimc(TR[b*TR.length|0],0.82+R()*0.16);if(REMATES[i]==="p"){if(FACH.L.some(q=>!q[3]&&Math.abs(q[1]-x)<0.75&&Math.abs(q[2]-z)<0.75))continue;const [a,q]=P(0,0.03);pzCaja("PZ_HOR",a,y-0.03,q,0.42,l+0.03,0.14,g,c,{sinBase:1});}
      else{const [a,q]=P(0,0.015);pzCaja("PZ_HOR",a,y,q,l,0.26,0.1,g,c);}
    }else if(REMATES[i]==="v"){
      // alféizar de hormigón, con vuelo y un poco caído hacia afuera: le da espesor al vano
      const [a,q]=P(0,0.05);pzCaja("PZ_HOR",a,y-0.05,q,l+0.3,0.07,0.23,g,dimc(TR[b*TR.length|0],0.8+R()*0.2),{});
    }else if(REMATES[i]==="j"){
      const [a,q]=P(0,0.015);pzCaja("PZ_HOR",a,y,q,0.13,l,0.17,g,dimc(TR[b*TR.length|0],0.76+R()*0.12),{sinBase:1});
    }else if(REMATES[i]==="d"){
      const [a,q]=P(0,0.015);pzCaja("PZ_HOR",a,y,q,l+0.32,0.15,0.21,g,dimc(TR[b*TR.length|0],0.76+R()*0.16),{});
    }else{
      const h=0.24+b*0.18,n=Math.max(1,Math.round(l/2.8)),w=l/n;for(let k=0;k<n;k++){const s=R(),v=0.8+R()*0.25,[a,q]=P(-l/2+w*(k+0.5),0.01);if(l>3&&s<C.falta)continue;
        pzCaja("PZ_HOR",a,y-0.03,q,w,h+0.03,0.05,g,dimc(TZ[b*TZ.length|0],v),{sinBase:1,arriba:dimc(TZ[b*TZ.length|0],v*1.25)});}
      // mugre al pie, ancha y despareja
      const m=Math.max(1,Math.round(l/2.2)),u=l/m;for(let k=0;k<m;k++){const [a,q]=P(-l/2+u*(k+0.5),0.2+R()*0.08);pzMancha(1,a,y+0.004,q,u*1.5,0.62+R()*0.4,g,dimc(0x2c2822,0.8+R()*0.5));}
    }}
}

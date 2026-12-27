/* Metrorunners · js/mundo/muebles.js — muebles, interiores y planos de casas, bloques y edificios.
   Script clásico: comparte el ámbito global con los demás js/ y el orden de carga de index.html importa. */
"use strict";
/* ================= MUEBLES v2 · texturas finas + geometría suave (normales por vértice) ================= */
(function(){const R=aRand(4471),C=(al,i,r,g,b)=>{al[i*4]=r;al[i*4+1]=g;al[i*4+2]=b;};
  // tela tejida (trama y urdimbre visibles, pelusa) — 0,3 m
  ATS.fab=0.3;
  ATX.fab=mkTS(256,4,(S,al,hh,ro)=>{const n1=tnoise(S,6,4,R),n2=tnoise(S,64,2,R);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),cx=x&7,cy=y&7,ov=((x>>3)+(y>>3))&1,
    tw=ov?Math.sin(Math.PI*(cx+0.5)/8):Math.sin(Math.PI*(cy+0.5)/8),v=0.8+0.14*tw+(n1[i]-0.5)*0.08+(n2[i]-0.5)*0.06+(w-0.5)*0.05;
    C(al,i,236*v,236*v,236*v);
    hh[i]=tw*0.7+w*0.12;
    ro[i]=0.96;
    }});
  // lino de cama (tejido fino + arrugas suaves) — 1,2 m
  ATS.lino=1.2;
  ATX.lino=mkTS(512,5,(S,al,hh,ro)=>{const n1=tnoise(S,5,3,R),n2=tnoise(S,18,2,R);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),f=((x+y)&3)<2?1:0,
    wr=n1[i]*0.6+n2[i]*0.4,v=0.92+(wr-0.5)*0.05+f*0.02+(w-0.5)*0.02;C(al,i,242*v,240*v,236*v);hh[i]=wr*0.5+f*0.08;ro[i]=0.95;}});
  // cuero (grano de piel) — 0,35 m
  ATS.cuero=0.35;
  ATX.cuero=mkTS(256,5,(S,al,hh,ro)=>{const n1=tnoise(S,40,2,R),n2=tnoise(S,6,3,R);
  for(let i=0;i<S*S;i++){const w=R(),p=Math.abs(n1[i]-0.5)*2,v=0.86+p*0.12+(n2[i]-0.5)*0.1+(w-0.5)*0.03;
    C(al,i,232*v,226*v,220*v);hh[i]=1-p*p;ro[i]=0.42+p*0.18;}});
  // madera con veta recta (fibras + anillos) — 1,0 m, tinte por color de vértice
  ATS.wood=1.0;
  ATX.wood=mkTS(512,2.5,(S,al,hh,ro)=>{const nw=tnoise(S,3,4,R),nf=tnoise(S,128,1,R),PLK=[R(),
  R(),R(),R()];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),pl=PLK[(y>>7)&3],
    ring=(y*0.07+nw[i]*0.8+Math.sin(x*0.012+pl*6)*0.35+pl*7)%1,late=Math.pow(Math.max(0,1-Math.abs(ring-0.5)*7),
    2),fib=(nf[i]-0.5),v=0.86+pl*0.07-late*0.1+fib*0.09+(w-0.5)*0.025;
    C(al,i,236*v,224*v,210*v);hh[i]=0.5-late*0.3+fib*0.3;ro[i]=0.5+late*0.15;}});
  // mármol blanco con vetas — 1,2 m
  ATS.marmol=1.2;
  ATX.marmol=mkTS(512,1.2,(S,al,hh,ro)=>{const n1=tnoise(S,3,6,R),n2=tnoise(S,8,4,R);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),
    t=Math.abs(Math.sin((x/S+y/S*0.6)*Math.PI*3+n1[i]*9)),vein=Math.pow(1-t,18)*0.5+Math.pow(Math.abs(Math.sin(n2[i]*20)),
    60)*0.25,v=0.95-vein*0.45+(n2[i]-0.5)*0.04;
    C(al,i,240*v,240*v,238*v);hh[i]=0.5;ro[i]=0.14+vein*0.1;}});
  // papel mural (líneas finas + motivo pequeño) — 0,6 m
  ATS.papel=0.64;
  ATX.papel=mkTS(256,1.5,(S,al,hh,ro)=>{for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,
  w=R(),xx=x&63,yy=y&63,str=(xx>29&&xx<34)?0.9:1,
    dx=Math.abs((x&127)-64),dy=Math.abs(((y+((x>>7)&1)*64)&127)-64),mot=(dx+dy<14&&dx+dy>9)?0.9:1,
    v=0.97*str*mot+(w-0.5)*0.02;
    C(al,i,240*v,238*v,232*v);
    hh[i]=(str<1||mot<1)?0.3:0.5+w*0.1;
    ro[i]=0.85;
    }});
  // listones de cajón de feria — 0,6 m
  ATS.caj=0.6;
  ATX.caj=mkTS(256,4,(S,al,hh,ro)=>{const nw=tnoise(S,4,3,R);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,w=R(),yy=y&63,gap=yy<5,gr=0.5+0.5*Math.sin(x*0.08+nw[i]*10),
  v=gap?0.35:0.78+gr*0.12+(w-0.5)*0.06;
    C(al,i,214*v,180*v,130*v);hh[i]=gap?0:0.7+gr*0.1;ro[i]=0.85;}});
  // ---- texturas pintadas (UV explícito, sin repetición) ----
  const paint=(w,h,fn)=>{
    const c=mkCanvas(w,h),g=c.getContext("2d",{willReadFrequently:true});
    fn(g,w,h);
    const t=new THREE.CanvasTexture(c);
    t.magFilter=THREE.LinearFilter;
    t.minFilter=THREE.LinearMipmapLinearFilter;
    t.anisotropy=ANISO;
    return {map:t};
  };
  const grain=(g,w,h,a)=>{
    const d=g.getImageData(0,0,w,h),p=d.data;
    for(let i=0;i<p.length;i+=4){const n=(R()-0.5)*a;
    p[i]+=n;
    p[i+1]+=n;
    p[i+2]+=n;
    }g.putImageData(d,0,0);
  };
  // lomos de libros: 8 variantes en u
  ATX.lomo=paint(512,256,(g,W,H)=>{for(let k=0;k<8;k++){const x=k*64;g.fillStyle="#e8e4dc";g.fillRect(x,0,64,H);const s=k%4,oro=s===1?"#5a5146":"#c9ae74";
    // filetes delgados arriba y abajo; en dos, los nervios del lomo cosido
    g.fillStyle=oro;for(const y of [16,22,H-24,H-18])g.fillRect(x,y,64,2);
    if(s===3)for(let j=1;j<5;j++){g.fillStyle="rgba(255,246,224,.35)";g.fillRect(x,30+j*40,64,3);g.fillStyle="rgba(0,0,0,.4)";g.fillRect(x,33+j*40,64,4);}
    // el título: a lo largo del lomo o en un tejuelo
    if(s===2){g.fillStyle="#bdb094";g.fillRect(x+7,46,50,62);g.fillStyle="#3a332a";for(let j=0;j<4;j++)g.fillRect(x+14+(j%2)*4,56+j*12,34-((k*5+j*7)%12),4);}
    else{const L=78+(k*23)%48;g.fillStyle=oro;for(let y=0;y<L;y+=9)g.fillRect(x+25+(k*3+y)%3,60+y,13-((k+y)%4),((k*7+y*3)%4)+3);if(k&1)g.fillRect(x+24,H-58,15,15);}
    // gastado: bordes oscuros, cabeza y pie pelados, y el lomo aclarado al medio
    const q=g.createLinearGradient(x,0,x+64,0);q.addColorStop(0,"rgba(0,0,0,.62)");q.addColorStop(0.2,"rgba(0,0,0,.08)");q.addColorStop(0.5,"rgba(255,248,230,.14)");q.addColorStop(0.82,"rgba(0,0,0,.1)");q.addColorStop(1,"rgba(0,0,0,.62)");g.fillStyle=q;g.fillRect(x,0,64,H);
    for(let j=0;j<26;j++){const a=(j*37+k*53)%60,b=(j*j*13+k*29)%22;g.fillStyle=j%3?"rgba(255,244,218,.3)":"rgba(30,22,14,.3)";g.fillRect(x+a,j&1?b:H-4-b,3+j%5,2);}
    g.fillStyle="rgba(24,18,10,.28)";g.fillRect(x,H-30-(k*11)%26,64,60);}grain(g,W,H,16);});
  // cuadros: 8 obras en 4×2
  ATX.arte=paint(1024,512,(g,W,H)=>{const cw=256,ch=256,cell=(k,f)=>{
    g.save();
    g.translate((k%4)*cw,(k>>2)*ch);
    g.beginPath();
    g.rect(0,0,cw,ch);
    g.clip();
    f();
    g.restore();
  };
    const grd=(y0,y1,a,b)=>{const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,a);q.addColorStop(1,b);return q;};
    cell(0,()=>{g.fillStyle=grd(0,170,"#2a1a4a","#f09048");
    g.fillRect(0,0,cw,ch);
    g.fillStyle="#3a2a3a";
    g.beginPath();
    g.moveTo(0,190);
    for(let x=0;x<=cw;x+=16)g.lineTo(x,120+Math.sin(x*0.05)*30+Math.sin(x*0.13)*14);
    g.lineTo(cw,ch);
    g.lineTo(0,ch);
    g.fill();
      g.fillStyle="#f4f0f4";
      for(const [x,y] of [[60,104],[150,96],[210,118]]){
        g.beginPath();
        g.moveTo(x-22,y+18);
        g.lineTo(x,y-4);
        g.lineTo(x+22,y+18);
        g.fill();
      }
      g.fillStyle="#1e2a1a";
      g.fillRect(0,214,cw,42);
      });
    cell(1,()=>{g.fillStyle=grd(0,140,"#86b8d8","#e8d8c0");
    g.fillRect(0,0,cw,140);
    g.fillStyle=grd(140,ch,"#2a6a8a","#123a52");
    g.fillRect(0,140,cw,116);
    g.fillStyle="#fff4d0";
    g.beginPath();
    g.arc(180,110,22,0,7);
    g.fill();
      g.strokeStyle="rgba(255,255,255,.5)";
      g.lineWidth=2;
      for(let i=0;i<14;i++){
        const y=150+i*7;
        g.beginPath();
        g.moveTo(10+i*13%60,y);
        g.lineTo(60+i*17%120,y);
        g.stroke();
      }
      });
    cell(2,()=>{g.fillStyle="#efe8da";
    g.fillRect(0,0,cw,ch);
    const C=["#c8302a","#1a3a8a","#e8b820","#1a1a1a"];
    g.fillStyle=C[0];
    g.fillRect(20,20,120,110);
    g.fillStyle=C[1];
    g.fillRect(150,140,86,96);
    g.fillStyle=C[2];
    g.fillRect(20,170,70,66);
      g.fillStyle=C[3];for(const [x,y,w,h] of [[140,0,8,ch],[0,130,cw,8],[90,130,8,126],[148,60,108,6]])g.fillRect(x,y,w,h);});
    cell(3,()=>{g.fillStyle="#2a3038";
    g.fillRect(0,0,cw,ch);
    g.fillStyle="#6a4a2a";
    g.beginPath();
    g.moveTo(100,250);
    g.lineTo(156,250);
    g.lineTo(168,180);
    g.lineTo(88,180);
    g.fill();
    g.strokeStyle="#3a6a2a";
    g.lineWidth=3;
      for(let i=0;i<9;i++){
        g.beginPath();
        g.moveTo(128,182);
        g.quadraticCurveTo(128+(i-4)*12,120,128+(i-4)*22,70+Math.abs(i-4)*8);
        g.stroke();
      }
      for(let i=0;i<9;i++){
        g.fillStyle=["#d83a4a","#f0c040","#f4f0e8","#e86a2a"][i%4];
        const x=128+(i-4)*22,y=70+Math.abs(i-4)*8;
        for(let p=0;p<6;p++){
          g.beginPath();
          g.arc(x+Math.cos(p)*7,y+Math.sin(p)*7,6,0,7);
          g.fill();
        }
        g.fillStyle="#3a2a10";
        g.beginPath();
        g.arc(x,y,4,0,7);
        g.fill();
      }
      });
    cell(4,()=>{
      g.fillStyle=grd(0,ch,"#a8c8b8","#4a6a4a");
      g.fillRect(0,0,cw,ch);
      for(let i=0;i<22;i++){
        const x=(i*47)%cw,s=40+(i*13)%50,y=ch-20-(i%3)*18;
        g.fillStyle=["#1e3a24","#2a4a2a","#355a30"][i%3];
        g.beginPath();
        g.moveTo(x-s/3,y);
        g.lineTo(x,y-s*1.6);
        g.lineTo(x+s/3,y);
        g.fill();
      }
    });
    cell(5,()=>{g.fillStyle=grd(0,ch,"#0a0a24","#3a1a4a");
    g.fillRect(0,0,cw,ch);
    for(let i=0;i<12;i++){const x=i*22,h=60+((i*53)%120);
    g.fillStyle="#141428";
    g.fillRect(x,ch-h,20,h);
      for(let yy=ch-h+6;yy<ch-6;yy+=9)for(let xx=x+3;xx<x+18;xx+=6)
        if(((xx*7+yy*3)%5)<2){
        g.fillStyle=["#ffd27a","#7ae8ff","#ff7ad8"][(xx+yy)%3];
        g.fillRect(xx,yy,3,4);
      }
      }});
    cell(6,()=>{g.fillStyle="#e8dcc4";
    g.fillRect(0,0,cw,ch);
    g.lineCap="round";
    for(let i=0;i<18;i++){g.strokeStyle=["#1a4a6a","#c84a2a","#e8a030","#2a2a2a","#6a8a5a"][i%5];
    g.lineWidth=4+(i%4)*5;
    g.globalAlpha=0.8;
    g.beginPath();
      g.moveTo((i*61)%cw,(i*37)%ch);
      g.bezierCurveTo((i*91)%cw,(i*17)%ch,(i*29)%cw,(i*73)%ch,(i*113)%cw,(i*53)%ch);
      g.stroke();
      }g.globalAlpha=1;
      });
    cell(7,()=>{g.fillStyle="#d8c8a8";
    g.fillRect(0,0,cw,ch);
    for(let r=0;r<6;r++)for(let c=0;c<6;c++){const x=c*44+22,y=r*44+22,col=["#8a1a1a","#1a1a1a",
    "#e8e0d0"][(r+c)%3];
    g.fillStyle=col;
    g.beginPath();
    g.moveTo(x,y-18);
    g.lineTo(x+18,y);
    g.lineTo(x,y+18);
    g.lineTo(x-18,y);
    g.fill();
      g.fillStyle="#d8c8a8";g.beginPath();g.moveTo(x,y-7);g.lineTo(x+7,y);g.lineTo(x,y+7);g.lineTo(x-7,y);g.fill();}});
    g.strokeStyle="rgba(0,0,0,.25)";
    for(let i=0;i<1400;i++){
      g.lineWidth=0.5;
      g.beginPath();
      const x=R()*W,y=R()*H;
      g.moveTo(x,y);
      g.lineTo(x+R()*3,y+R()*3);
      g.stroke();
    }
    grain(g,W,H,14);
    });
  // alfombras: 4 diseños en 2×2 (borde, flecos, medallón)
  ATX.alfombra=paint(512,512,(g,W,H)=>{const P=[["#7a2a2a","#e8d8b8","#2a3a5a","#c89a4a"],
  ["#2a3a4a","#d8d0c0","#8a5a3a","#5a7a8a"],["#c8c0b0","#4a4a4a","#8a8a80","#e8e4dc"],["#6a3a2a",
  "#e0d4b8","#2a3a4a","#c8a860"]];
    for(let k=0;k<4;k++){const x0=(k&1)*256,y0=(k>>1)*256,p=P[k];
    g.save();
    g.translate(x0,y0);
    g.fillStyle=p[0];
    g.fillRect(0,0,256,256);
    g.fillStyle=p[1];
    g.fillRect(14,14,228,228);
    g.fillStyle=p[0];
    g.fillRect(22,22,212,212);
      if(k===2){for(let i=0;i<256;i+=16){g.fillStyle=(i/16)%2?p[1]:p[2];g.fillRect(28,28+i*0.78,200,6);}}
      else{g.fillStyle=p[2];
      g.beginPath();
      g.moveTo(128,40);
      g.lineTo(220,128);
      g.lineTo(128,216);
      g.lineTo(36,128);
      g.fill();
      g.fillStyle=p[3];
      g.beginPath();
      g.moveTo(128,76);
      g.lineTo(180,128);
      g.lineTo(128,180);
      g.lineTo(76,128);
      g.fill();
        g.fillStyle=p[1];
        for(const [a,b] of [[50,50],[206,50],[50,206],[206,206]]){g.beginPath();
        g.arc(a,b,10,0,7);
        g.fill();
        }g.fillStyle=p[0];
        g.beginPath();
        g.arc(128,128,14,0,7);
        g.fill();
        }
      g.fillStyle=p[1];for(let i=2;i<256;i+=4){g.fillRect(i,0,2,6);g.fillRect(i,250,2,6);}g.restore();}grain(g,W,H,22);});
  // envases de supermercado: 8 diseños en 4×2
  ATX.caja=paint(512,256,(g,W,H)=>{const C=[["#d8302a","#f4e8c8"],["#1a5ab8","#f0f0f0"],["#f0c020",
  "#2a2a2a"],["#2a8a4a","#f8f0d8"],["#f4f4f0","#1a6ac8"],["#6a2a8a","#f0d040"],["#e86a1a",
  "#ffffff"],["#3a2a1a","#e8c890"]];
    for(let k=0;k<8;k++){const x=(k%4)*128,y=(k>>2)*128,c=C[k];
    g.fillStyle=c[0];
    g.fillRect(x,y,128,128);
    g.fillStyle=c[1];
    g.fillRect(x+10,y+30,108,40);
    g.fillStyle=c[0];
    g.fillRect(x+18,y+40,60,8);
    g.fillRect(x+18,y+54,80,6);
      g.fillStyle=c[1];g.beginPath();g.arc(x+64,y+96,16,0,7);g.fill();g.fillRect(x+8,y+8,30,8);}grain(g,W,H,10);});
  // hojas (con transparencia)
  ATX.hoja=paint(256,256,(g,W,H)=>{g.clearRect(0,0,W,H);
  for(let k=0;k<4;k++){const x0=(k&1)*128,y0=(k>>1)*128;
  g.save();
  g.translate(x0+64,y0+124);
      for(let l=0;l<(k<2?7:5);l++){const a=-1.3+l*(2.6/((k<2?7:5)-1)),L=k<2?70+((l*13)%20):95;
      g.save();
      g.rotate(a*0.6);
      g.fillStyle=["#2e5a26","#3a6a2c","#24502a","#4a7a34"][(k+l)%4];
        g.beginPath();
        g.moveTo(0,0);
        g.quadraticCurveTo(k<2?18:30,-L*0.5,0,-L);
        g.quadraticCurveTo(k<2?-18:-30,-L*0.5,0,0);
        g.fill();
        g.strokeStyle="rgba(200,230,160,.45)";
        g.lineWidth=1.2;
        g.beginPath();
        g.moveTo(0,0);
        g.lineTo(0,-L*0.95);
        g.stroke();
        g.restore();
        }g.restore();
        }});
})();
Object.assign(ANS,{fab:0.55,lino:0.15,cuero:0.6,wood:0.12,marmol:0.08,papel:0.25,caj:0.7});
Object.assign(AROUGH,{
  lac:0.32,plas:0.45,goma:0.9,cromo:0.16,espejo:0.04,porc:0.1,lomo:0.8,arte:0.85,alfombra:0.98,
  caja:0.6,hoja:0.65
});

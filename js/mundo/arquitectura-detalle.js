/* Metrorunners · mundo/arquitectura-detalle.js — desgaste y detalle exterior de los edificios (continuación de arquitectura-partes.js).
   Script clásico: ámbito global compartido; el orden de carga de index.html importa.
   Todo usa azar propio (aRand): no mueve el resto del mapa. Lo que va pegado al edificio entra al lote fijo
   por material (un mesh por trozo de 160 m). */
"use strict";
/* ---- atlas de manchas de muro 2x2: 0 chorreos · 1 humedad al pie · 2 grietas · 3 desconchón ---- */
let TX_MURO=null;
function texMuro(){if(TX_MURO)return TX_MURO;
  const S=512,H=256,c=mkCanvas(S,S),x=c.getContext("2d"),R=aRand(4471),A=a=>"rgba(255,255,255,"+a.toFixed(3)+")";
  x.clearRect(0,0,S,S);
  const celda=(ox,oy,fn,lados)=>{x.save();x.beginPath();x.rect(ox,oy,H,H);x.clip();x.translate(ox,oy);fn();
    x.globalCompositeOperation="destination-in";
    const g=x.createLinearGradient(0,0,H,0);g.addColorStop(0,A(0));g.addColorStop(0.12,A(1));g.addColorStop(0.88,A(1));g.addColorStop(1,A(0));
    x.fillStyle=g;x.fillRect(0,0,H,H);
    if(lados){const g2=x.createLinearGradient(0,0,0,H);g2.addColorStop(0,A(0));g2.addColorStop(0.12,A(1));g2.addColorStop(0.88,A(1));g2.addColorStop(1,A(0));
      x.fillStyle=g2;x.fillRect(0,0,H,H);}
    x.restore();};
  const blob=(cx,cy,r,a)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,A(a));g.addColorStop(1,A(0));x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r);};
  // 0: chorreos que nacen arriba y se pierden hacia abajo
  celda(0,0,()=>{let g=x.createLinearGradient(0,0,0,60);g.addColorStop(0,A(0.8));g.addColorStop(1,A(0));x.fillStyle=g;x.fillRect(0,0,H,60);
    for(let i=0;i<64;i++){const px=6+R()*244,len=60+R()*196,w=3+R()*R()*18;g=x.createLinearGradient(0,0,0,len);
      g.addColorStop(0,A(0.5+R()*0.45));g.addColorStop(0.6,A(0.3));g.addColorStop(1,A(0));x.fillStyle=g;x.fillRect(px-w/2,0,w,len);}});
  // 1: humedad que sube desde el piso, con borde irregular y salpicado
  celda(H,0,()=>{const g=x.createLinearGradient(0,H,0,H-110);g.addColorStop(0,A(0.9));g.addColorStop(1,A(0));x.fillStyle=g;x.fillRect(0,H-110,H,110);
    for(let i=0;i<70;i++)blob(R()*H,H-R()*R()*170,14+R()*42,0.3+R()*0.3);
    for(let i=0;i<120;i++)blob(R()*H,H-R()*200,1.5+R()*4,0.5);});
  // 2: grietas que suben ramificándose
  celda(0,H,()=>{x.strokeStyle=A(0.95);x.lineCap="round";
    const br=(px,py,a,len,w,dep)=>{x.lineWidth=w;x.beginPath();x.moveTo(px,py);
      for(let i=0;i<len;i++){a+=(R()-0.5)*0.8;px+=Math.cos(a)*7;py+=Math.sin(a)*7;x.lineTo(px,py);
        if(dep<3&&R()<0.14){x.stroke();br(px,py,a+(R()<0.5?1:-1)*(0.5+R()*0.7),len*0.5|0,w*0.6,dep+1);x.lineWidth=w;x.beginPath();x.moveTo(px,py);}}
      x.stroke();};
    br(128+(R()-0.5)*40,250,-1.57,30,2.6,0);br(90+R()*80,250,-1.57+(R()-0.5)*0.6,16,1.6,1);},true);
  // 3: desconchón / mancha irregular
  celda(H,H,()=>{for(let i=0;i<26;i++){const a=R()*6.283,d=R()*62;blob(128+Math.cos(a)*d,128+Math.sin(a)*d*0.8,22+R()*44,0.45+R()*0.35);}
    for(let i=0;i<50;i++){const a=R()*6.283,d=50+R()*60;blob(128+Math.cos(a)*d,128+Math.sin(a)*d,2+R()*6,0.6);}},true);
  const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=ANISO;return TX_MURO=t;}
function matMuro(){return new THREE.MeshStandardMaterial({map:texMuro(),vertexColors:true,transparent:true,depthWrite:false,
  polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,roughness:0.92,metalness:0,side:THREE.DoubleSide});}
function celdaUV(n,m){const c=n%m,r=(n/m)|0,p=0.012;return [c/m+p,1-(r+1)/m+p,(c+1)/m-p,1-r/m-p];}
/* mancha vertical pegada a la cara s del edificio */
function manchaMuro(b,s,a0,a1,y0,y1,celda,col,d){if(a1-a0<0.2||y1-y0<0.2)return;
  const ord=(s==="f"||s==="r")?[a1,a0,a0,a1]:[a0,a1,a1,a0],ys=[y0,y0,y1,y1],P=i=>asp(b,s,ord[i],ys[i],d||-0.014);
  lq("mugre",P(0),P(1),P(2),P(3),col,null,celdaUV(celda,2));}

function detalleEdificio(b){if(b.noDet)return;
  const R=aRand((b.seed|0)*31+977),E=b.ext,top=b.wtop,W=b.W,D=b.D,flat=b.roof.t!=="gable";
  const DK=[0.075,0.07,0.065],MOSS=[0.1,0.135,0.085],RUST=[0.3,0.17,0.09],GR=[0.045,0.045,0.045],FE_=C3(0x23272c);
  const lejosPlaza=!(b.cx>-180&&b.cx<480&&b.cz>-280&&b.cz<180);
  for(const s of "fblr"){const L=sideL(b,s),ops=opsOf(b,s);
    const libre=(a0,a1,y0,y1)=>!ops.some(o=>o.a0<a1&&o.a1>a0&&o.Y0<y1&&o.Y1>y0);
    for(const o of ops){if(o.t!=="w")continue;const ow=o.a1-o.a0;
      // chorreo de agua sucia bajo el alféizar
      if(R()<0.46){const h=1+R()*1.3,y0=Math.max(0.05,o.Y0-h);
        if(libre(o.a0-0.1,o.a1+0.1,y0,o.Y0-0.03))manchaMuro(b,s,o.a0-0.14,o.a1+0.14,y0,o.Y0-0.01,0,DK);}
      // reja de fierro en ventanas de primer piso
      if(!o.rj&&!b.dmg&&o.Y0<2.2&&o.Y0>0.5&&ow>=0.7&&R()<0.42){
        sq("reja",b,s,[[o.a0-0.04,o.Y0-0.04,-0.1],[o.a1+0.04,o.Y0-0.04,-0.1],[o.a1+0.04,o.Y1+0.04,-0.1],[o.a0-0.04,o.Y1+0.04,-0.1]],FE_);
        for(const y of [o.Y0-0.07,o.Y1+0.03])sbx("met",b,s,o.a0-0.07,o.a1+0.07,y,y+0.04,-0.12,0,FE_);
        for(const a of [o.a0-0.07,o.a1+0.03])sbx("met",b,s,a,a+0.04,o.Y0-0.07,o.Y1+0.07,-0.12,0,FE_);}
      // balcón angosto con baranda en los pisos altos (lejos de la plaza; cerca ya los pone facadeProps)
      else if(lejosPlaza&&!o.rj&&!b.dmg&&top>=6.8&&o.Y0>=3.2&&o.Y0<=14&&ow>=1.1&&R()<0.16){
        sbx("conc",b,s,o.a0-0.18,o.a1+0.18,o.Y0-0.12,o.Y0-0.02,-0.9,0,C3(0xb6b2aa));
        sbx("met",b,s,o.a0-0.16,o.a1+0.16,o.Y0+0.82,o.Y0+0.88,-0.88,-0.82,FE_);
        for(const ax of [o.a0-0.15,o.a1+0.15]){sbx("met",b,s,ax-0.02,ax+0.02,o.Y0-0.02,o.Y0+0.86,-0.88,-0.82,FE_);
          sq("reja",b,s,[[ax,o.Y0-0.02,-0.85],[ax,o.Y0-0.02,0],[ax,o.Y0+0.84,0],[ax,o.Y0+0.84,-0.85]],FE_);}
        sq("reja",b,s,[[o.a0-0.15,o.Y0-0.02,-0.85],[o.a1+0.15,o.Y0-0.02,-0.85],[o.a1+0.15,o.Y0+0.84,-0.85],[o.a0-0.15,o.Y0+0.84,-0.85]],FE_);
        manchaMuro(b,s,o.a0-0.2,o.a1+0.2,Math.max(0.05,o.Y0-1.5),o.Y0-0.12,0,DK,-0.016);}
    }
    // chorreos desde el coronamiento
    for(let a=0.15;a<L-0.9;){const w=1.3+R()*2.3,a1=Math.min(L-0.1,a+w);let y0=top-(1.2+R()*2.6);
      if(R()<0.62){for(const o of ops)if(o.a0<a1&&o.a1>a&&o.Y1+0.04>y0)y0=o.Y1+0.04;
        if(top-y0>0.4)manchaMuro(b,s,a,a1,y0,top-0.01,0,DK);}
      a+=w+R()*1.6;}
    // humedad y musgo al pie del muro
    for(let a=0.05;a<L-0.8;){const w=1.6+R()*2.8,a1=Math.min(L-0.05,a+w),h=0.75+R()*0.95;
      if(R()<0.72&&libre(a,a1,0,h))manchaMuro(b,s,a,a1,0,h,1,R()<0.45?MOSS:DK,-0.03);
      a+=w*(0.85+R()*0.6);}
    // grieta estructural
    if(R()<0.34){const w=1.1+R()*1.2,h=1.7+R()*1.9,a=0.3+R()*Math.max(0,L-w-0.6);
      if(a+w<L&&0.35+h<top&&libre(a,a+w,0.35,0.35+h))manchaMuro(b,s,a,a+w,0.35,0.35+h,2,GR,-0.03);}
    // desconchón de pintura
    if(top>4&&R()<0.4){const w=1.2+R()*1.6,h=1+R()*1.4,a=0.3+R()*Math.max(0,L-w-0.6),y=0.9+R()*Math.max(0,top-h-1.6);
      if(a+w<L&&y+h<top&&libre(a,a+w,y,y+h))manchaMuro(b,s,a,a+w,y,y+h,3,cmul(E.col,0.42));}
    // hiedra seca trepando por un paño ciego
    if(!b.dmg&&R()<0.13){const w=1.3+R()*0.9,h=Math.min(top-0.4,2.2+R()*3.2),a=0.3+R()*Math.max(0,L-w-0.6);
      if(a+w<L&&libre(a-0.1,a+w+0.1,0,h)){const n=7+(R()*6|0);
        for(let i=0;i<n;i++){const t=i/n,ws=(0.55+R()*0.45)*(1-t*0.45),ac=a+w/2+(R()-0.5)*w*(1-t*0.6),y=t*h*0.9+R()*0.2,f=0.5+R()*0.35;
          const ord=(s==="f"||s==="r")?[ac+ws/2,ac-ws/2]:[ac-ws/2,ac+ws/2],d=-0.035-R()*0.05,P=(q,yy)=>asp(b,s,ord[q],yy,d);
          lq("hoja",P(0,y),P(1,y),P(1,y+ws*1.1),P(0,y+ws*1.1),[0.62*f,0.66*f,0.42*f],null,celdaUV(R()*4|0,2));}}}
    // bajada de aguas lluvia en el costado
    if((s==="l"||s==="r")&&top>=5.5&&!b.dmg&&R()<0.8){const a=L-0.42;
      if(libre(a-0.3,a+0.3,0,top)){const PC=C3(pk2(R,[0x3a3e42,0x4a4640,0x2e3436]));
        sbx("met",b,s,a-0.05,a+0.05,0.14,top-0.04,-0.14,-0.04,PC);sbx("met",b,s,a-0.05,a+0.05,0.05,0.15,-0.36,-0.04,PC);
        for(let y=0.9;y<top-0.3;y+=2.7)sbx("met",b,s,a-0.09,a+0.09,y,y+0.05,-0.155,0,C3(0x1e2024));
        if(R()<0.6)manchaMuro(b,s,a-0.4,a+0.4,Math.max(0.1,top-1.2-R()*2),top-0.03,0,RUST,-0.02);}}
  }
  // equipos sobre la azotea
  if(flat&&!b.dmg&&W*D>40){const yT=b.top,usados=[],GAL=C3(0x8e9294);
    const cabe=(u,v,r)=>u>r+0.5&&u<W-r-0.5&&v>r+0.5&&v<D-r-0.5&&!(b.tanks||[]).some(t=>Math.hypot(t[0]-u,t[1]-v)<1.5+r)
      &&!(b.pent&&u>b.pent[0]-r-0.4&&u<b.pent[2]+r+0.4&&v>b.pent[1]-r-0.4&&v<b.pent[3]+r+0.4)&&!usados.some(q=>Math.hypot(q[0]-u,q[1]-v)<q[2]+r+0.4);
    const n=Math.min(7,2+Math.floor(W*D/80));
    for(let i=0;i<n;i++){const u=0.8+R()*(W-1.6),v=0.8+R()*(D-1.6),r=R();
      if(r<0.36){if(!cabe(u,v,0.6))continue;usados.push([u,v,0.6]);// condensador de aire
        const ang=R()<0.5?0:1.5708,c=Math.cos(ang),sn=Math.sin(ang),w=0.95,d=0.4,h=0.72;
        lrb("conc",u,yT,v,w*0.9,0.1,d+0.12,ang,C3(0x8a867e));lrb("met",u,yT+0.1,v,w,h,d,ang,C3(pk2(R,[0xb0b2ae,0x9c9e98,0xa8a090])));
        lrb("dark",u-sn*(d/2+0.006),yT+0.2,v+c*(d/2+0.006),w*0.6,h-0.2,0.012,ang,C3(0x121416));
        acol(u-0.5,yT,v-0.5,u+0.5,yT+0.82,v+0.5);}
      else if(r<0.66){if(!cabe(u,v,0.3))continue;usados.push([u,v,0.3]);// ventilación tipo hongo
        acylL("met",u,yT,v,0.11,0.55,8,GAL);acylL("met",u,yT+0.55,v,0.25,0.1,8,cmul(GAL,0.8),true);}
      else if(r<0.82&&top>=6){if(!cabe(u,v,0.3))continue;usados.push([u,v,0.3]);// antena de techo
        const hh=2.6+R()*1.2,AC=C3(0x2a2c2e);alb("conc",u-0.16,yT,v-0.16,u+0.16,yT+0.14,v+0.16,C3(0x8a867e));
        aseg("met",[u,yT+0.1,v],[u,yT+hh,v],0.035,AC);
        for(const [f,l] of [[0.98,0.55],[0.88,0.42],[0.78,0.32]])aseg("met",[u-l,yT+hh*f,v],[u+l,yT+hh*f,v],0.02,AC);}
      else{const w=1.6+R()*2.6,d=1.4+R()*2.2;if(u+w>W-0.4||v+d>D-0.4)continue;// agua estancada / mancha en la membrana
        lq("mugre",[u,yT+0.012,v],[u+w,yT+0.012,v],[u+w,yT+0.012,v+d],[u,yT+0.012,v+d],[0.05,0.05,0.055],null,celdaUV(3,2));}
    }
  }
}

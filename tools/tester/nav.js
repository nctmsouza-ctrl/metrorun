// Metrorunners · tools/tester/nav.js — que el bot de mesa.js camine por escaleras y pisos, abra puertas y pelee por el camino. Se inyecta después de pies.js. viaja() devuelve cómo le fue.
// camino con alturas: escaleras, pisos y losas. Celdas de 0,5 m; puertas cuentan como paso (se abren con E)
(()=>{const T=window.TESTER,DE=0.5;
 const malas=(x,z,y)=>{for(const b of qBoxes(x-.3,x+.3,z-.3,z+.3)){if(b.pu)continue;if(x+.3>b.x0&&x-.3<b.x1&&z+.3>b.z0&&z-.3<b.z1&&b.y1>y+.49&&b.y0<y+1.6)return b;}return null;};
 const piso=(x,z,y)=>{let s=y>4?-99:groundYAt(x,z,y);if(s>y)s=-99;for(const b of qBoxes(x-.28,x+.28,z-.28,z+.28))if(b.y1<=y&&b.y1>s&&b.x1>x-.28&&b.x0<x+.28&&b.z1>z-.28&&b.z0<z+.28&&!b.pu)s=b.y1;return s;};
 T.camino3=(tx,ty,tz,tope=120000)=>{const id=(i,j,y)=>i+','+j+','+Math.round(y/1.2);const N=new Map(),H=[];const h=(x,y,z)=>Math.hypot(x-tx,z-tz)+Math.abs(y-ty)*3;
  const pon=q=>{let i=H.push(q)-1;while(i){const p=(i-1)>>1;if(H[p][0]<=q[0])break;H[i]=H[p];i=p;}H[i]=q;},saca=()=>{const r=H[0],q=H.pop();if(H.length){let i=0;for(;;){let a=2*i+1;if(a>=H.length)break;if(a+1<H.length&&H[a+1][0]<H[a][0])a++;if(H[a][0]>=q[0])break;H[i]=H[a];i=a;}H[i]=q;}return r;};
  const k0=id(0,0,st.y),s={i:0,j:0,y:st.y,g:0,pa:null,ya:false};N.set(k0,s);pon([h(st.x,st.y,st.z),s]);let mej=s,mh=1e9,c=0;const ox=st.x,oz=st.z;
  while(H.length&&c++<tope){const n=saca()[1];if(n.ya)continue;n.ya=true;const x=ox+n.i*DE,z=oz+n.j*DE,d=h(x,n.y,z);if(d<mh){mh=d;mej=n;}if(Math.hypot(x-tx,z-tz)<.7&&Math.abs(n.y-ty)<1.2)break;
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){if(!a&&!b)continue;const i=n.i+a,j=n.j+b,nx=ox+i*DE,nz=oz+j*DE,y=piso(nx,nz,n.y+.46);if(!(y>-60)||y-n.y>.5||n.y-y>2.6)continue;const k=id(i,j,y);let m=N.get(k);if(m&&m.ya)continue;const g=n.g+(a&&b?.707:.5)+(n.y-y>.6?3:0);if(m&&m.g<=g)continue;if(malas(nx,nz,y)||(a&&b&&(malas(nx,z,n.y)||malas(x,nz,n.y))))continue;if(!m){m={i,j,ya:false};N.set(k,m);}m.y=y;m.g=g;m.pa=n;pon([g+h(nx,y,nz)*1.2,m]);}}
  const L=[];for(let n=mej;n&&n.pa;n=n.pa)L.push([ox+n.i*DE,oz+n.j*DE,n.y]);L.reverse();return{L,falta:+mh.toFixed(1),c};};
 const tecla=(c,on)=>{const k=T._k||(T._k=new Set());if(on===k.has(c))return;on?k.add(c):k.delete(c);document.body.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:c,key:c.replace('Key','').toLowerCase(),bubbles:true,cancelable:true}));};
 const suelta=()=>{for(const c of [...(T._k||[])])tecla(c,false);};
 const gira=(x,z,k)=>{let d=Math.atan2(-(x-st.x),-(z-st.z))-cam.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));cam.yaw+=d*k;return Math.abs(d);};
 // manos de alguien que recién empieza: window.MANO=NOVATO. Sin esto el bot apunta al instante, no erra y ve a su espalda, y todo parece fácil.
 // EXPERTO: alguien que ya juega este tipo de juegos. Reacciona antes, gira más rápido, erra menos y oye más lejos; no es un aimbot ni ve a través de un muro.
 // SUPREMO: se sabe el juego de memoria. Apunta al tiro, no erra, ve alrededor y se aparta apenas una criatura avisa el golpe. Sirve para recorrer, no para medir el peligro.
 // reacciona: s hasta apuntar a algo nuevo · gira: rad/s · erra: radianes de desvío, que cambia dos veces por segundo · ve: medio ángulo de visión · oye: m a los que nota lo que tiene detrás · entre: s entre tiros · baila: s de cada paso al lado mientras dispara (0: pelea parado)
 window.NOVATO={baila:.9,reacciona:.55,gira:3.2,erra:.075,ve:.85,oye:2.5,entre:.45};
 window.EXPERTO={baila:.55,reacciona:.22,gira:5.4,erra:.028,ve:1.15,oye:8,entre:.28};
 window.SUPREMO={baila:.28,reacciona:0,gira:22,erra:0,ve:3.2,oye:48,entre:.1};
 const azar=()=>{let a=0;for(let i=0;i<6;i++)a+=simAzar();return(a-3)/1.0;};let sem=7;const simAzar=()=>(sem=(sem*16807)%2147483647)/2147483647; // propio: no gasta el del juego
 // va a un punto con altura; pelea si algo se acerca. Devuelve lo que pasó
 window.viaja=async(tx,ty,tz,o={})=>{const {s=60,corre:c1=true,pelea=true,r=.9}=o;let R=T.camino3(tx,ty,tz),i=0,at=0,tr=0,fin='tiempo',nR=0,tE=0,min=1e9,hp0=st.hp,golpes=0;const Rs=[R.falta,R.L.length];let hpv=st.hp,hpa=st.hp,ant=[st.x,st.z];T.modo='quieto2';
  const seg=await corre(s,()=>{if(window.cadaCuadro)cadaCuadro();if(st.hp<hpa-1)golpes++;hpa=st.hp;if(st.hp<=0||st.inmovil){fin='caído';return true;}if(paused){suelta();fin='ventana abierta';return true;}
   const D=Math.hypot(tx-st.x,tz-st.z);min=Math.min(min,D);if(D<r&&Math.abs(st.y-ty)<1.6){fin='llegué';return true;}
   const V=pelea?enemies.filter(e=>e.hp>0&&!e.friendly&&Math.abs(e.y-st.y)<3).map(e=>[Math.hypot(e.x-st.x,e.z-st.z),e]).filter(q=>q[0]<(o.lejos||13)).sort((a,b)=>a[0]-b[0]):[];
   const M=o.mano||window.MANO,ang=e=>{const d=Math.atan2(-(e.x-st.x),-(e.z-st.z))-cam.yaw;return Math.atan2(Math.sin(d),Math.cos(d));};
   const v=V.find(q=>(typeof tapado!=='function'||!tapado(st.x,st.y+1.5,st.z,q[1].x,q[1].y+1.1,q[1].z))&&(!M||q[1]===T.blanco||Math.abs(ang(q[1]))<M.ve||q[0]<M.oye||st.hp<hpv));hpv=st.hp;
   if(v&&!(o.ignora&&o.ignora(v[1]))){const e=v[1];if(M){ // como una persona: tarda en verlo, gira a su ritmo y erra
     const n=performance.now()/1000;if(T.blanco!==e){T.blanco=e;T.desde=n+M.reacciona*(.7+.6*simAzar());}if(!(n<T.err)){T.err=n+.5;T.ex=azar()*M.erra;T.ey=azar()*M.erra*.6;}
     const lista=n>=T.desde,g=clamp(ang(e)+T.ex,-M.gira/30,M.gira/30);if(lista){cam.yaw+=g;const w=Math.atan2(camera.position.y-(e.y+(e.air||0)+(e.h||1.7)*.6),Math.hypot(camera.position.x-e.x,camera.position.z-e.z))+T.ey;cam.pitch+=clamp(clamp(w,-.5,.9)-cam.pitch,-M.gira/45,M.gira/45);}
     if(M===window.EXPERTO||M===window.SUPREMO){if(typeof armaCargada==='function'&&!armaCargada()&&ARMAS[AR.id]?.mun&&backpack.quantity(ARMAS[AR.id].mun)>0&&n>(T.rec||0)){T.rec=n+(M===window.SUPREMO?.7:1.6);T.toque('KeyR');}if(st.hp<hpMax()*(M===window.SUPREMO?.55:.42)&&n>(T.cura||0)){T.cura=n+(M===window.SUPREMO?2.2:3.2);T.toque(prog.voc==='medica'?'KeyQ':'KeyH');}}
     const avisa=M===window.SUPREMO&&v[0]<9&&/embiste|carga|golpe|agarra|salta|onda|zarp|abrazo|sopla|rayo|jala|borde/.test(String(e.pes?.acc||e.ari?.acc||e.aho?.acc||e.ten?.acc||e.sud?.acc||e.state||''));
     if(avisa){tecla('Digit1',false);tecla('KeyW',false);tecla('KeyS',false);tecla(T.lado==='KeyD'?'KeyA':'KeyD',true);if(!(T.esquiva>n)){T.esquiva=n+.7;T.lado=T.lado==='KeyA'?'KeyD':'KeyA';T.toque('Space',80);}T.disp=(T.disp||0)+1;at=0;return;}
     const auto=!!ARMAS[AR.id]?.auto,tira=lista&&(auto?Math.abs(g)<.12&&n%1<(M===window.SUPREMO?.92:.6):Math.abs(g)<(M===window.SUPREMO?.2:.05)&&n>(T.tiro||0));if(tira&&!auto)T.tiro=n+M.entre;tecla('Digit1',tira);tecla('ShiftLeft',false);tecla('KeyW',false);tecla('KeyS',v[0]<5);const l=M.baila?Math.floor(n/M.baila)%4:3;tecla('KeyA',l===0);tecla('KeyD',l===2);T.disp=(T.disp||0)+1;at=0;return;}
    const a=gira(e.x,e.z,.45);const ex=Math.hypot(camera.position.x-e.x,camera.position.z-e.z);cam.pitch+=(clamp(Math.atan2(camera.position.y-(e.y+(e.air||0)+(e.h||1.7)*.6),ex),-.5,.9)-cam.pitch)*.4;const t=performance.now();tecla('Digit1',a<.14&&Math.floor(t/180)%2===0);tecla('ShiftLeft',false);tecla('KeyW',false);tecla('KeyS',v[0]<6);tecla('KeyA',Math.sin(t/800)>.2);T.disp=(T.disp||0)+1;at=0;return;}
   tecla('Digit1',false);tecla('KeyS',false);tecla('KeyA',false);
   const cayo=R.L[i]&&Math.abs(R.L[i][2]-st.y)>1.2;if((tr+=1/30)>4||cayo&&tr>1){tr=0;const q=cayo?null:R.L[i];if(!q||Math.hypot(q[0]-st.x,q[1]-st.z)>2.5||at>1){R=T.camino3(tx,ty,tz);i=0;nR++;}}
   while(i<R.L.length-1&&Math.hypot(R.L[i][0]-st.x,R.L[i][1]-st.z)<.65&&Math.abs(R.L[i][2]-st.y)<.9)i++;const j=Math.min(R.L[i]&&Math.abs(R.L[i][2]-st.y)<.5?i+1:i,R.L.length-1),q=R.L[j]||[tx,tz];
   const a=gira(q[0],q[1],.4);cam.pitch+=(.2-cam.pitch)*.1;tecla('KeyW',a<1);tecla('ShiftLeft',c1&&a<.4&&D>5);
   const mov=Math.hypot(st.x-ant[0],st.z-ant[1])*30;ant=[st.x,st.z];at=mov<.7?at+1/30:Math.max(0,at-.06);
   if(useCur&&useCur.puerta&&performance.now()-tE>1800&&(at>.15||/ABRIR/i.test(useCur.txt||''))){tE=performance.now();T.toque('KeyE');}
   if(at>.6&&Math.floor(at*30)%14===0)T.toque('Space',150);if(at>1.4){const l=Math.floor(at/.8)%2;tecla('KeyA',!l);tecla('KeyD',!!l);}else tecla('KeyD',false); // pegado a algo: prueba por un lado y por el otro, como cualquiera
   if(at>7){fin='trabado';return true;}});
  suelta();T.modo='nada';return{fin,seg:+seg.toFixed(1),pos:[st.x,st.y,st.z].map(v=>+v.toFixed(1)),min:+min.toFixed(1),hp:Math.round(st.hp),golpes,ruta:Rs,rutas:nR,oye:(window.oye||[]).splice(0),av:T.avisos.splice(0)};};
})();

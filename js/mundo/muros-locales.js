/* Metrorunners · js/mundo/muros-locales.js — lo que cuelga de los muros de un local: guardapolvo, cañería eléctrica a la vista con sus cajas, enchufes e interruptor,
   el tablero abierto con los cables afuera, el extintor junto a la entrada y afiches viejos. Un muro sin nada de esto se ve enorme y de mentira.
   Lo llama bLocal con el marco del local. Va dentro de las mallas del edificio (a lo más un dibujo por edificio, el de los afiches), sobresale menos de lo que alcanza un cuerpo y no choca. Script clásico. */
"use strict";
// qué afiches van en cada local (AFIC.D, vitrinas.js): el del plato solo donde se vende comida y el de la polera solo donde se vende ropa
const MURO_COMIDA=new Set(["soda","restaurante","pizza","bar","panaderia","almacen","carnes","dulces","dulces2"]),MURO_ROPA=new Set(["ropa","hogar","hogar2"]);
const muroAfiches=r=>[5,0,6,1,3,...(MURO_COMIDA.has(r)?[2]:MURO_ROPA.has(r)?[7]:[])];
function muroLocal(w,d,y,h,rubro){
  if(SIN_DIBUJO||w<2||d<2.4)return;const R=aRand(((FO[0]*37+FO[1]*53)|0)*2+11),g=0.06,alto=Math.min(h-y-0.42,2.36),K=C3([0x8d8f8c,0x9a968a,0xb5afa0][R()*3|0]),TA=C3(0xa8a496),OS=C3(0x24262a),zo=C3([0x4a4038,0x54524c,0x3d4244][R()*3|0]),BA=[[],[]];if(rubro==="peluqueria")for(let v=0;v<d;v+=0.1)BA[0].push(v); // ahí van los espejos
  // ¿queda a la vista ese pedazo de muro? No, si hay un mueble delante o le pasa una bajada de cañería
  const libre=(l,v0,v1,a,b)=>{if(BA[l].some(v=>v>v0-0.03&&v<v1+0.03))return false;const X=l?w-0.2:0.2;for(let i=0;i<=4;i++){const p=WP(X,0,v0+(v1-v0)*i/4);for(const c of ACOL||[])if(c.y1>y+a&&c.y0<y+b&&p[0]>c.x0-0.12&&p[0]<c.x1+0.12&&p[2]>c.z0-0.12&&p[2]<c.z1+0.12&&(c.x1-c.x0)*(c.z1-c.z0)<w*d*0.5&&c.y1-c.y0<2.5)return false;}return true;};
  // caja sobre el muro izquierdo (l=0) o el derecho (l=1): v a lo largo, alto, y cuánto sobresale
  const en=(l,k,v0,v1,a,b,s0,s1,c)=>{if(l)orB(k,w-g-s1,v0,w-g-s0,v1,y+a,y+b,c);else orB(k,g+s0,v0,g+s1,v1,y+a,y+b,c);};
  for(const l of [0,1]){
    en(l,"wood",0.05,d-0.12,0,0.09,0,0.014,zo);
    // cañería por lo alto, un poco vencida entre una abrazadera y otra; en un lado se soltó el final y cuelga
    const x=l?w-g-0.016:g+0.016,n=Math.max(2,Math.round((d-0.5)/1.1)),sale=l?-1:1,P=[];for(let i=0;i<=n;i++)P.push([x,y+alto-(i%2?0.012*R():0),0.35+(d-0.55)*i/n]);
    const roto=R()<0.4?n-1:n;for(let i=0;i<n;i++){if(i>=roto){aseg("plas",P[i],[x+sale*0.09,y+alto-0.55-R()*0.3,P[i][2]+0.7],0.02,K);continue;}aseg("plas",P[i],P[i+1],0.02,K);en(l,"met",P[i][2]-0.014,P[i][2]+0.014,alto-0.022,alto+0.022,0,0.03,TA);}
    // bajadas a los enchufes, con la caja; a alguno le arrancaron la tapa
    for(let k=0,m=d>6?3:2;k<m;k++){const v=0.9+(d-1.7)*(k+0.25+R()*0.5)/m,bajo=k===0&&l===0?1.12:R()<0.3?1.1:0.32;BA[l].push(v);aseg("plas",[x,y+alto,v],[x,y+bajo+0.1,v],0.018,K);en(l,"plas",v-0.05,v+0.05,alto-0.05,alto+0.05,0,0.036,TA);
      en(l,"plas",v-0.058,v+0.058,bajo-0.04,bajo+0.1,0,0.03,TA);if(R()<0.35){en(l,"plas",v-0.044,v+0.044,bajo-0.026,bajo+0.086,0.03,0.0315,OS);aseg("goma",[x+sale*0.02,y+bajo+0.03,v],[x+sale*0.06,y+bajo-0.1,v+0.03],0.007,C3(0x8a2f26));}
      else for(const u of [-0.02,0.02])en(l,"plas",v+u-0.006,v+u+0.006,bajo+0.022,bajo+0.036,0.03,0.0315,OS);}
  }
  // tablero eléctrico, al fondo: caja, puerta abierta, automáticos y cables cortados
  const lt=R()<0.5?0:1,vt=d-1.15,xt=lt?w-g:g,q=lt?-1:1;if(d>4){en(lt,"met",vt,vt+0.34,1.42,1.9,0,0.1,C3(0x8b8d86));en(lt,"met",vt+0.025,vt+0.315,1.445,1.875,0.1,0.102,OS);for(let i=0;i<5;i++)en(lt,"plas",vt+0.06+i*0.045,vt+0.097+i*0.045,1.64,1.73,0.102,0.118,i===2?C3(0x7c2a22):TA);
    lq("met",[xt+q*0.1,y+1.42,vt],[xt+q*0.38,y+1.42,vt-0.17],[xt+q*0.38,y+1.9,vt-0.17],[xt+q*0.1,y+1.9,vt],C3(0x7d7f78));lq("met",[xt+q*0.38,y+1.42,vt-0.17],[xt+q*0.1,y+1.42,vt],[xt+q*0.1,y+1.9,vt],[xt+q*0.38,y+1.9,vt-0.17],C3(0x7d7f78));
    aseg("plas",[xt+q*0.02,y+1.9,vt+0.17],[xt+q*0.02,y+alto,vt+0.17],0.03,K);for(let i=0;i<4;i++)aseg("goma",[xt+q*0.11,y+1.5,vt+0.07+i*0.06],[xt+q*(0.15+R()*0.07),y+1.12+R()*0.25,vt+0.03+i*0.08],0.009,C3([0x7c2a22,0x1d1f22,0x2f4a63,0x4c6a3a][i]));}
  // extintor colgado junto a la entrada, con su letrero
  const le=1-lt,xe=le?w-g-0.085:g+0.085,ve=0.3;if(R()<0.6){acylL("lac",xe,y+0.86,ve,0.068,0.4,12,C3(0x8e2b22),true);acylL("met",xe,y+1.26,ve,0.03,0.06,8,OS,true);aseg("goma",[xe,y+1.28,ve+0.03],[xe,y+0.95,ve+0.085],0.014,OS);}
  en(le,"lac",ve-0.1,ve+0.1,1.52,1.78,0,0.004,C3(0x8e2b22));en(le,"lac",ve-0.082,ve+0.082,1.54,1.6,0.004,0.0055,C3(0xc9c4b6));
  // reloj parado, alto en el muro
  if(R()<0.6)for(let q=0;q<8;q++){const v=Math.min(d-0.8,1.2+R()*3);if(!libre(1-lt,v-0.17,v+0.17,1.9,2.25))continue;utPon("relojph",lt?g+0.018:w-g-0.018,y+1.93,v,{g:lt?Math.PI/2:-Math.PI/2,c:[0.85,0.82,0.72]});break;}
  // afiches: de uno a tres, a la altura de los ojos, despegándose
  for(let i=0,q=0,a0=R()*8|0,A=muroAfiches(rubro),m=1+(R()*(d>6?3:2)|0);i<m&&q<24;q++){const l=(i+lt+(q>7))%2,a=0.42+R()*0.16,b=a*1.33,v=0.75+(d-2.6)*((i+R()*0.9)/m),u=1.25+R()*0.12;if(!libre(l,v,v+a,u,u+b))continue;i++;BA[l].push(v,v+a/2,v+a);const X=l?w-g-0.006:g+0.006;aficPone((R()*1e6)|0,a,b,(p,t,s)=>[X+(l?-s:s),y+u+t,l?v+p:v+a-p],A[(a0+i)%A.length]);}
}

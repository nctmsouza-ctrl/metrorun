#include <math.h>
#include <string.h>
// rasteriza triángulos en el atlas: por texel guarda triángulo y pesos
void raster(int n,const float*uv,const int*f,int S,int*id,float*bc){
 for(long i=0;i<(long)S*S;i++)id[i]=-1;
 for(int t=0;t<n;t++){const float*a=uv+2*f[3*t],*b=uv+2*f[3*t+1],*c=uv+2*f[3*t+2];float ax=a[0]*S-.5f,ay=a[1]*S-.5f,bx=b[0]*S-.5f,by=b[1]*S-.5f,cx=c[0]*S-.5f,cy=c[1]*S-.5f;
  float d=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(fabsf(d)<1e-9f)continue;
  int x0=floorf(fminf(ax,fminf(bx,cx))-1),x1=ceilf(fmaxf(ax,fmaxf(bx,cx))+1),y0=floorf(fminf(ay,fminf(by,cy))-1),y1=ceilf(fmaxf(ay,fmaxf(by,cy))+1);
  if(x0<0)x0=0;if(y0<0)y0=0;if(x1>S-1)x1=S-1;if(y1>S-1)y1=S-1;
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){float u=((x-ax)*(cy-ay)-(cx-ax)*(y-ay))/d,v=((bx-ax)*(y-ay)-(x-ax)*(by-ay))/d,w=1-u-v;float m=fminf(u,fminf(v,w));long i=(long)y*S+x;
   if(m>=-1e-4f||(id[i]<0&&m>-.35f)){ if(m<0&&id[i]>=0)continue; id[i]=t;bc[2*i]=u;bc[2*i+1]=v;}}}
}

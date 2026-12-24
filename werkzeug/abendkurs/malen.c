// Malerischer Filter: anisotroper, verallgemeinerter Kuwahara-Filter (8 Sektoren, Strukturtensor).
// Aufruf: malen ein.f32 aus.f32 breite hoehe radius alpha schaerfe
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
#define N 8
static int W,H;
static inline int cl(int v,int m){return v<0?0:v>=m?m-1:v;}
static void blur(float*a,int ch,float s){
  int r=(int)ceilf(s*2.6f);float*k=malloc((2*r+1)*4);float t=0;
  for(int i=-r;i<=r;i++){k[i+r]=expf(-i*i/(2*s*s));t+=k[i+r];}
  for(int i=0;i<=2*r;i++)k[i]/=t;
  float*b=malloc((size_t)W*H*ch*4);
  #pragma omp parallel for
  for(int y=0;y<H;y++)for(int x=0;x<W;x++)for(int c=0;c<ch;c++){float v=0;for(int i=-r;i<=r;i++)v+=k[i+r]*a[((size_t)y*W+cl(x+i,W))*ch+c];b[((size_t)y*W+x)*ch+c]=v;}
  #pragma omp parallel for
  for(int y=0;y<H;y++)for(int x=0;x<W;x++)for(int c=0;c<ch;c++){float v=0;for(int i=-r;i<=r;i++)v+=k[i+r]*b[((size_t)cl(y+i,H)*W+x)*ch+c];a[((size_t)y*W+x)*ch+c]=v;}
  free(b);free(k);
}
int main(int n,char**v){
  W=atoi(v[3]);H=atoi(v[4]);float R=atof(v[5]),alpha=atof(v[6]),q=atof(v[7]);
  size_t P=(size_t)W*H;float*in=malloc(P*3*4),*out=malloc(P*3*4),*T=malloc(P*3*4);
  FILE*f=fopen(v[1],"rb");if(!f||fread(in,4,P*3,f)!=P*3)return 1;fclose(f);
  #pragma omp parallel for
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){
    float a=0,b=0,c=0;
    for(int k=0;k<3;k++){
      #define A(dx,dy) in[((size_t)cl(y+dy,H)*W+cl(x+dx,W))*3+k]
      float gx=(A(1,-1)+2*A(1,0)+A(1,1)-A(-1,-1)-2*A(-1,0)-A(-1,1))/4;
      float gy=(A(-1,1)+2*A(0,1)+A(1,1)-A(-1,-1)-2*A(0,-1)-A(1,-1))/4;
      a+=gx*gx;b+=gx*gy;c+=gy*gy;
    }
    float*t=T+((size_t)y*W+x)*3;t[0]=a;t[1]=b;t[2]=c;
  }
  blur(T,3,2.4f);
  #pragma omp parallel for schedule(dynamic,8)
  for(int y=0;y<H;y++)for(int x=0;x<W;x++){
    float*t=T+((size_t)y*W+x)*3,E=t[0],F=t[1],G=t[2];
    float d=sqrtf((E-G)*(E-G)+4*F*F),l1=.5f*(E+G+d),l2=.5f*(E+G-d);
    float phi=.5f*atan2f(2*F,E-G)+1.5707963f; // entlang der Kante
    float an=l1+l2>1e-7f?(l1-l2)/(l1+l2):0;
    float a=R*(alpha+an)/alpha; if(a>R*2)a=R*2; float b=R*alpha/(alpha+an);
    float cp=cosf(phi),sp=sinf(phi);
    int mx=(int)ceilf(sqrtf(a*a*cp*cp+b*b*sp*sp)),my=(int)ceilf(sqrtf(a*a*sp*sp+b*b*cp*cp));
    float m[N][4]={{0}},s[N][3]={{0}};
    for(int j=-my;j<=my;j++)for(int i=-mx;i<=mx;i++){
      float u=(i*cp+j*sp)/a,w=(-i*sp+j*cp)/b,r2=u*u+w*w;if(r2>1)continue;
      float*c=in+((size_t)cl(y+j,H)*W+cl(x+i,W))*3;
      float g=expf(-3.125f*r2),wt[N],sum=0,vxx=.33f-3.77f*u*u,vyy=.33f-3.77f*w*w,z;
      z=fmaxf(0,w+vxx);wt[0]=z*z;z=fmaxf(0,-u+vyy);wt[2]=z*z;z=fmaxf(0,-w+vxx);wt[4]=z*z;z=fmaxf(0,u+vyy);wt[6]=z*z;
      float u2=.70710678f*(u-w),w2=.70710678f*(u+w);vxx=.33f-3.77f*u2*u2;vyy=.33f-3.77f*w2*w2;
      z=fmaxf(0,w2+vxx);wt[1]=z*z;z=fmaxf(0,-u2+vyy);wt[3]=z*z;z=fmaxf(0,-w2+vxx);wt[5]=z*z;z=fmaxf(0,u2+vyy);wt[7]=z*z;
      for(int k=0;k<N;k++)sum+=wt[k];
      g/=sum;
      for(int k=0;k<N;k++){float e=wt[k]*g;m[k][3]+=e;for(int h=0;h<3;h++){m[k][h]+=c[h]*e;s[k][h]+=c[h]*c[h]*e;}}
    }
    float o[3]={0},ow=0;
    for(int k=0;k<N;k++){
      if(m[k][3]<1e-9f)continue;
      float sg=0,c[3];for(int h=0;h<3;h++){c[h]=m[k][h]/m[k][3];sg+=fabsf(s[k][h]/m[k][3]-c[h]*c[h]);}
      float e=1/(1+powf(255*sg*6,.5f*q));
      ow+=e;for(int h=0;h<3;h++)o[h]+=c[h]*e;
    }
    for(int h=0;h<3;h++)out[((size_t)y*W+x)*3+h]=o[h]/ow;
  }
  f=fopen(v[2],"wb");fwrite(out,4,P*3,f);fclose(f);return 0;
}

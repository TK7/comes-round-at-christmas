// True extent of Plain Bob on N bells using plain leads and singles only.
// Courses (cyclic orders) are nodes; singles join them along a spanning tree.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
int N,W; int NP[16],LB[16]; // necklace positions, bell->label
typedef unsigned char u8;
static void sw(u8*r,int a){u8 t=r[a];r[a]=r[a+1];r[a+1]=t;}
static void X(u8*r){for(int i=0;i+1<N;i+=2)sw(r,i);}
static void I(u8*r){for(int i=1;i+1<N-1;i+=2)sw(r,i);}
static void P(u8*r){for(int i=2;i+1<N;i+=2)sw(r,i);}
static void S(u8*r){for(int i=4;i+1<N;i+=2)sw(r,i);}
static void leadend(const u8*h,u8*e){ // 23 changes of plain hunt = swap internal pairs
  memcpy(e,h,N); I(e);}
static void canon(const u8*h,u8*c){u8 a[16];int z=0;for(int i=0;i<W;i++){a[i]=LB[h[NP[i]]];if(!a[i])z=i;}
  int p1=0,p2=0;for(int i=0;i<W;i++){int v=a[(z+i)%W];if(v==1)p1=i;if(v==2)p2=i;}
  int d=p1<p2?1:W-1;for(int i=0,j=z;i<W;i++,j=(j+d)%W)c[i]=a[j];}
static int isParent(const u8*c,const u8*p){ // p == c with first descent sorted
  int i=1;while(i<W-1&&c[i]<c[i+1])i++; if(i>=W-1)return 0;
  for(int k=0;k<W;k++){u8 v=k==i?c[i+1]:k==i+1?c[i]:c[k];if(v!=p[k])return 0;}return 1;}
static int next(const u8*h,u8*o){u8 e[16],s[16],c[16],d[16];leadend(h,e);memcpy(s,e,N);S(s);
  canon(h,c);canon(s,d); if(isParent(c,d)||isParent(d,c)){memcpy(o,s,N);return 1;}
  memcpy(o,e,N);P(o);return 0;}
static uint32_t rnk(const u8*r,int n){uint32_t k=0;unsigned seen=0;for(int i=0;i<n;i++){k=k*(n-i)+r[i]-__builtin_popcount(seen&((1u<<r[i])-1));seen|=1u<<r[i];}return k;}
int main(int c,char**v){N=atoi(v[1]);W=N-1;int K=c>2?atoi(v[2]):0;
  int cp[16],n=0;for(int p=1;p<N;p+=2)cp[n++]=p; for(int p=N-2;p>=2;p-=2)cp[n++]=p; // coursing positions 0-based
  for(int i=0;i<W;i++)NP[i]=cp[(2*i)%W];
  int z=0;for(int i=0;i<W;i++)if(NP[i]==N-1)z=i;
  for(int i=0;i<W;i++)LB[NP[(z+i)%W]]=i; // tenor = label 0
  uint64_t F=1;for(int i=2;i<=N;i++)F*=i; u8*bm=calloc(F/8+1,1);
  u8 r[16],h[16];for(int i=0;i<N;i++)r[i]=h[i]=i; uint64_t cnt=0,leads=0,sing=0,L=F/(2*N);
  FILE*f=K?fopen("anchors.bin","wb"):0; uint64_t firsts[8];int nf=0;
  for(;leads<L;leads++){ if(f&&leads%K==0){u8 q[16];for(int i=1;i<N;i++)q[i-1]=h[i]-1;uint32_t k=rnk(q,W);fwrite(&k,4,1,f);}
    memcpy(r,h,N);for(int j=0;j<2*N;j++){uint32_t k=rnk(r,N);if(bm[k>>3]>>(k&7)&1){printf("FALSE at lead %lu\n",leads);return 1;}bm[k>>3]|=1<<(k&7);cnt++;
      if(j<2*N-1){if(j&1)I(r);else X(r);}}
    u8 o[16];leadend(h,o);if(memcmp(o,r,N)){puts("leadend mismatch");return 1;}
    int s=next(h,o);sing+=s;if(s&&nf<8)firsts[nf++]=leads;memcpy(h,o,N);}
  int ok=1;for(int i=0;i<N;i++)ok&=h[i]==i;
  printf("N=%d rows=%lu of %lu leads=%lu singles=%lu comesround=%d first single leads:",N,cnt,F,leads,sing,ok);for(int i=0;i<nf;i++)printf(" %lu",firsts[i]);puts("");}

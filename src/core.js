const N=12,W=11,FACT=479001600,LEADS=19958400,STEP=4096;
const T0=Date.UTC(2026,11,25,5),T1=Date.UTC(2064,11,25,5),DT=(T1-T0)/FACT,BLOW=DT*2/25;
// ---- the composition: Plain Bob Maximus, plain leads and singles only ----
const NP=[1,5,9,10,6,2,3,7,11,8,4],LB=[];           // coursing order read two at a time
NP.forEach((p,i)=>LB[p]=(i-8+W)%W);                  // the tenor is label 0: no single ever touches it
const swap=(r,a)=>{const t=r[a];r[a]=r[a+1];r[a+1]=t};
const cross=(r,from,to)=>{for(let i=from;i<to;i+=2)swap(r,i);return r};
const canon=h=>{const a=NP.map(p=>LB[h[p]]),z=a.indexOf(0),b=a.slice(z).concat(a.slice(0,z));
  return b.indexOf(1)<b.indexOf(2)?b:[0].concat(b.slice(1).reverse())};
const isParent=(c,p)=>{let i=1;while(i<W-1&&c[i]<c[i+1])i++;if(i>=W-1)return false;
  for(let k=0;k<W;k++)if((k===i?c[i+1]:k===i+1?c[i]:c[k])!==p[k])return false;return true};
const leadEnd=h=>cross(h.slice(),1,10);
const nextLead=h=>{const e=leadEnd(h),s=cross(e.slice(),4,11),c=canon(h),d=canon(s);
  return isParent(c,d)||isParent(d,c)?{h:s,call:true}:{h:cross(e,2,11),call:false}};
const rank=h=>{let k=0;for(let i=1;i<N;i++){let v=h[i]-1;for(let j=1;j<i;j++)if(h[j]<h[i])v--;k=k*(N-i)+v}return k};
const unrank=k=>{const d=[];for(let n=1;n<=W;n++){d.unshift(k%n);k=Math.floor(k/n)}
  const p=[...Array(W)].map((_,i)=>i+1);return[0].concat(d.map(x=>p.splice(x,1)[0]))};
const raw=atob(ANCHORS),anchors=new Uint32Array(raw.length/4),where=new Map();
for(let i=0;i<anchors.length;i++){const b=j=>raw.charCodeAt(4*i+j);anchors[i]=b(0)+b(1)*256+b(2)*65536+b(3)*16777216;where.set(anchors[i],i)}
const leads=new Map();
const lead=n=>{n=((n%LEADS)+LEADS)%LEADS;let g=leads.get(n);if(g)return g;
  let m=n;while(m%STEP&&!leads.has(m))m--;
  let h=leads.has(m)?leads.get(m).h:unrank(anchors[m/STEP]);
  if(leads.size>9000)leads.clear();
  for(;;m++){const x=nextLead(h);g={h,call:x.call};leads.set(m,g);if(m===n)return g;h=x.h}};
const rowsOf=n=>{const g=lead(n);if(g.rows)return g;const r=g.h.slice();g.rows=[r.slice()];
  for(let j=0;j<23;j++)g.rows.push((j&1?cross(r,1,10):cross(r,0,11)).slice());return g};
const row=i=>{const l=Math.floor(i/24);return rowsOf(l).rows[i-l*24]};
const callAt=i=>{const l=Math.floor(i/24);return i-l*24===22&&lead(l).call};
const find=r=>{let h=r.slice(),t=0;while(h[0]!==0&&t<24){t&1?cross(h,1,10):cross(h,0,11);t++}
  if(h[0]!==0)return -1;
  for(let c of[h,leadEnd(h)]){const start=c;for(let k=0;k<STEP;k++){const a=where.get(rank(c));
      if(a!==undefined){const l=(a*STEP-k+LEADS)%LEADS,rs=rowsOf(l).rows,j=rs.findIndex(x=>x.every((v,i)=>v===r[i]));if(j>=0)return l*24+j}
      c=nextLead(c).h}}
  return -1};
const timeOf=i=>T0+i*DT,changeAt=t=>Math.floor((t-T0)/DT);
const strike=(i,p)=>T0+(i&1?i*DT:(i-1)*DT+12*BLOW)+p*BLOW;
const SYM='1234567890ET',str=r=>r.map(b=>SYM[b]).join('');

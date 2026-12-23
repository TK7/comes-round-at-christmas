// ---- the picture. Everything is a function of the time it is given. ----
const cv=document.getElementById('sky'),cx=cv.getContext('2d'),TAU=Math.PI*2,DAY=864e5;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mixn=(a,b,t)=>a+(b-a)*t,ramp=(x,a,b)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),rgb=(c,a=1)=>`rgba(${c.map(Math.round)},${a})`,mix=(a,b,t)=>a.map((v,i)=>mixn(v,b[i],t));
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const nyf=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'});
const ny=t=>{const o={};for(const p of nyf.formatToParts(t))o[p.type]=+p.value;o.doy=(Date.UTC(o.year,o.month-1,o.day)-Date.UTC(o.year,0,1))/DAY;return o};
let WD=0,HT=0,DPR=1,G={};
function size(){const r=cv.getBoundingClientRect();WD=r.width;HT=r.height;DPR=Math.min(devicePixelRatio||1,2);cv.width=WD*DPR;cv.height=HT*DPR;
  const wide=innerWidth>900,live=document.getElementById('live').offsetHeight,say=document.getElementById('say');
  if(wide){const tw=Math.min(HT*.40,WD*.30,400);G={tw,th:Math.min(tw*2.02,HT*.84),x:WD*.67,base:HT*.945,l:WD*.40,r:WD*.985,y0:-6,tree:-1.06}}
  else{const top=say.offsetTop+say.offsetHeight,b=HT-live-34,th=Math.max(180,Math.min((b-top-8)/1.12,WD*1.12));G={tw:Math.min(th/1.72,WD*.56),th,x:WD*.56,base:b,l:WD*.02,r:WD*.98,y0:top+4,tree:-.92}}
  G.wide=wide;G.rh=wide?24:19;G.hor=G.base-G.th*.16;key=''}
// sun, season, light
function world(t){const n=ny(t),L=40.8*Math.PI/180,dec=.4093*Math.sin(TAU*(n.doy-81)/365),utc=(t%DAY+DAY)%DAY/36e5,ha=(utc-4.93-12)*15*Math.PI/180;
  const el=Math.asin(Math.sin(L)*Math.sin(dec)+Math.cos(L)*Math.cos(dec)*Math.cos(ha))*180/Math.PI,d=n.doy;
  const snow=clamp(ramp(d,331,346)+1-ramp(d,56,78)),leaf=ramp(d,100,140)*(1-ramp(d,292,318)),turn=ramp(d,268,298),wint=clamp(ramp(d,325,345)+1-ramp(d,66,96));
  const day=ramp(el,-6,14),dusk=ramp(el,-13,-3)*(1-ramp(el,3,16));
  const stops=[[-13,'#0d1a3a','#1a3260','#35557f'],[-5,'#223464','#5d5a86','#d68c74'],[3,'#3d6795','#8fa1b4','#f0c096'],[17,'#2f79a8','#6fabc6','#bcdbe0']].map(s=>[s[0],...s.slice(1).map(hex)]);
  let i=0;while(i<2&&el>stops[i+1][0])i++;const k=clamp((el-stops[i][0])/(stops[i+1][0]-stops[i][0]));let sky=[1,2,3].map(j=>mix(stops[i][j],stops[i+1][j],k));
  const grey=['#476f8c','#7597aa','#b4c8d0'].map(hex);sky=sky.map((c,j)=>mix(c,grey[j],wint*day*.62));
  const light=mix(mix([78,102,158],[196,160,170],dusk),[255,255,255],day);
  const lit=c=>(typeof c==='string'?hex(c):c).map((v,j)=>v*light[j]/255);
  let gr=mix(hex('#8fb05c'),hex('#6c9c4c'),ramp(d,130,190));gr=mix(gr,hex('#b09a58'),ramp(d,255,310));gr=mix(gr,hex('#9aa06a'),d<130?1-ramp(d,70,115):0);gr=mix(gr,hex('#f4f8fb'),snow);
  return{t,n,el,ha,snow,leaf,turn,wint,day,dusk,sky,lit,gr,age:(t-T0)/(365.25*DAY),dark:1-day,kind:d>=74&&d<152?1:d>=152&&d<244?2:d>=244&&d<329?3:0}}
// the four things that fall, one shape per bell
const FALL=[0,1,2,3].map(kind=>[...Array(12)].map((_,b)=>{const c=document.createElement('canvas'),R=30,s=(4.2+b*.42)*3;c.width=c.height=R*2;const g=c.getContext('2d'),r=rng(b*77+kind*5+3);g.translate(R,R);g.lineCap='round';
  if(kind===0){g.strokeStyle='#fff';const a=.35+r()*.2,q=.68+r()*.12,l1=.25+r()*.2,l2=.2+r()*.22,hub=r()*.3;g.lineWidth=2.5+b*.09;for(let k=0;k<6;k++){g.save();g.rotate(k*TAU/6);g.beginPath();g.moveTo(0,0);g.lineTo(0,-s);
      for(const[p,l]of[[a,l1],[q,l2]])for(const d of[-1,1]){g.moveTo(0,-s*p);g.lineTo(d*s*l*.86,-s*(p+l*.5))}g.stroke();g.restore()}
      if(hub>.12){g.beginPath();for(let k=0;k<6;k++)g.lineTo(Math.sin(k*TAU/6)*s*hub,-Math.cos(k*TAU/6)*s*hub);g.closePath();g.fillStyle='#fff';g.fill()}}
  if(kind===1){g.rotate(r()*TAU);g.fillStyle=['#fff','#ffdfe6','#ffc6d4'][b%3];g.beginPath();g.moveTo(0,s);g.bezierCurveTo(s*1.1,s*.2,s*.8,-s,s*.12,-s*.82);g.lineTo(0,-s*.62);g.lineTo(-s*.12,-s*.82);g.bezierCurveTo(-s*.8,-s,-s*1.1,s*.2,0,s);g.fill()}
  if(kind===2){g.strokeStyle='#fffdf0';g.lineWidth=1.5;const m=9+b%4;for(let k=0;k<m;k++){const a=-Math.PI*(.06+.88*k/(m-1));g.beginPath();g.moveTo(0,s*.2);g.lineTo(Math.cos(a)*s,s*.2+Math.sin(a)*s);g.stroke();g.beginPath();g.arc(Math.cos(a)*s,s*.2+Math.sin(a)*s,1.7,0,TAU);g.fillStyle='#fffdf0';g.fill()}g.beginPath();g.moveTo(0,s*.2);g.lineTo(0,s);g.stroke();g.fillStyle='#8a6a3c';g.beginPath();g.ellipse(0,s,1.8,3.6,0,0,TAU);g.fill()}
  if(kind===3){g.rotate(r()*TAU);const f=['#e08a2c','#d2542b','#efb93f','#b8402a'][b%4];g.fillStyle=f;g.beginPath();g.moveTo(0,-s);g.bezierCurveTo(s*.4,-s*.8,s*1.1,-s*.3,s*.8,s*.3);g.bezierCurveTo(s*.6,s*.75,s*.2,s*.8,0,s*.55);g.bezierCurveTo(-s*.2,s*.8,-s*.6,s*.75,-s*.8,s*.3);g.bezierCurveTo(-s*1.1,-s*.3,-s*.4,-s*.8,0,-s);g.fill();g.strokeStyle='rgba(90,30,10,.55)';g.lineWidth=1.6;g.beginPath();g.moveTo(0,-s*.8);g.lineTo(0,s*1.05);g.stroke()}
  return c}));
const back=document.createElement('canvas'),front=document.createElement('canvas');
const poly=(g,p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()};
const box=(g,x,y,w,h)=>g.fillRect(x,y,w,h);
function sheet(c){if(c.width!==cv.width||c.height!==cv.height){c.width=cv.width;c.height=cv.height}const g=c.getContext('2d');g.setTransform(DPR,0,0,DPR,0,0);g.clearRect(0,0,WD,HT);return g}
function paintBack(w){const g=sheet(back),s=g.createLinearGradient(0,0,0,G.hor);s.addColorStop(0,rgb(w.sky[0]));s.addColorStop(.6,rgb(w.sky[1]));s.addColorStop(1,rgb(w.sky[2]));g.fillStyle=s;box(g,0,0,WD,HT);
  const st=1-ramp(w.el,-12,-4),r=rng(12);if(st>0)for(let i=0;i<190;i++){const x=r()*WD,y=r()*r()*G.hor,a=r();g.fillStyle=`rgba(255,250,235,${st*(.25+a*.65)*(1-y/G.hor*.7)})`;g.beginPath();g.arc(x,y,.5+a*a*1.1,0,TAU);g.fill()}
  // moon, at its real phase
  const ph=((w.t-Date.UTC(2000,0,6,18,14))/(29.530588*DAY)%1+1)%1,mh=w.ha-ph*TAU,me=Math.cos(mh);if(me>-.1&&w.dark>.25){const mx=WD*(.5+.42*Math.sin(mh)),my=G.hor*(.80-.66*Math.max(0,me)),R=G.wide?25:17;
    g.save();g.globalAlpha=clamp(w.dark*1.3-.2);g.translate(mx,my);g.fillStyle=rgb(mix(w.sky[0],[255,255,255],.13));g.beginPath();g.arc(0,0,R,0,TAU);g.fill();g.fillStyle='#fff4dc';g.beginPath();const c=Math.cos(ph*TAU),wax=ph<.5?1:-1;g.arc(0,0,R,-Math.PI/2,Math.PI/2,wax<0);g.ellipse(0,0,Math.abs(c)*R,R,0,Math.PI/2,-Math.PI/2,wax>0?c>0:c<0);g.fill();g.restore()}
  // low sun
  if(w.el>-3&&w.el<24&&w.wint<.6){const x=WD*(.5+.46*Math.sin(w.ha)),y=G.hor-(w.el+2)/26*G.hor*.7;g.fillStyle='rgba(255,236,190,.9)';g.beginPath();g.arc(x,y,24,0,TAU);g.fill()}
  // the comet, summer 2061
  if(w.n.year===2061&&w.n.doy>165&&w.n.doy<245&&st>.05){const x=WD*(G.wide?.41:.2),y=G.wide?HT*.2:G.y0+34,l=G.wide?165:100;const q=g.createLinearGradient(x,y,x+l*.8,y-l*.6);q.addColorStop(0,`rgba(255,255,255,${.85*st})`);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(x-2,y-4);g.quadraticCurveTo(x+l*.4,y-l*.42,x+l*.82,y-l*.66);g.lineTo(x+l*.95,y-l*.5);g.quadraticCurveTo(x+l*.5,y-l*.24,x+3,y+4);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y,4.5,0,TAU);g.fill()}
  // hills
  const hill=(y,a,k,sd,c)=>{g.fillStyle=rgb(c);g.beginPath();g.moveTo(0,HT);for(let x=0;x<=WD+8;x+=8)g.lineTo(x,y+Math.sin(x*k+sd)*a+Math.sin(x*k*2.3+sd*2)*a*.4);g.lineTo(WD,HT);g.fill()};
  const far=mix(w.lit(w.gr),w.sky[2],.62),mid=mix(w.lit(w.gr),w.sky[2],.34);hill(G.hor-G.th*.03,16,.0042,1.2,far);
  const h2=x=>G.hor+G.th*.035+Math.sin(x*.0061+3.4)*11+Math.sin(x*.0061*2.3+6.8)*4.4;hill(G.hor+G.th*.035,11,.0061,3.4,mid);
  // woods and the village
  const q=rng(5),wood=mix(w.lit(mix(mix([86,96,98],[74,112,70],w.leaf),[170,104,50],w.leaf*w.turn)),w.sky[2],.35);for(let i=0;i<46;i++){const x=q()*WD,s=7+q()*13;g.fillStyle=rgb(mix(wood,[255,255,255],w.snow*.10*q()));g.beginPath();g.moveTo(x-s*.42,h2(x)+4);g.quadraticCurveTo(x-s*.3,h2(x)-s*.9,x,h2(x)-s*1.35);g.quadraticCurveTo(x+s*.3,h2(x)-s*.9,x+s*.42,h2(x)+4);g.fill()}
  const hr=w.n.hour,eve=w.n.month===12&&w.n.day>=24&&w.n.day<=25;for(let i=0;i<13;i++){const x=WD*(i+.3+q()*.5)/13,y=h2(x)+5+q()*9,W2=15+q()*9,H2=9+q()*4;g.fillStyle=rgb(mix(w.lit(['#c9a58a','#d8cdbd','#a86f5c'][i%3]),w.sky[2],.18));box(g,x,y-H2,W2,H2);g.fillStyle=rgb(mix(w.lit(mix([110,70,62],[246,250,252],w.snow)),w.sky[2],.12));poly(g,[[x-2,y-H2],[x+W2*.22,y-H2-7],[x+W2*.8,y-H2-7],[x+W2+2,y-H2]]);
    const up=q();if(w.dark>.35&&(eve||(hr>=16&&hr<22+up*2)||(hr>=5&&hr<8&&up>.5)||up>.93)){g.fillStyle='#ffd27a';box(g,x+3,y-H2+3,3,3.5);box(g,x+W2-6,y-H2+3,3,3.5)}}}
// the linden: one skeleton, revealed with age
const TREE=(()=>{const r=rng(2026),out=[];(function grow(x,y,a,l,d,o){const x2=x+Math.cos(a)*l,y2=y+Math.sin(a)*l;out.push({x,y,x2,y2,d,o,b:(r()-.5)*l*.22,tip:d>=4,s:r()});if(d>=8)return;const n=d<2?3:d<5?(r()<.5?3:2):2;
  for(let i=0;i<n;i++){const sp=n===3?[-.66,.04,.62][i]:[-.40,.36][i],up=(-Math.PI/2-a)*(d<3?.12:.02),mid=n===3&&i===1;grow(x2,y2,a+sp+(r()-.5)*.34+up,l*(mid?.86:d<2?.66:.72)*(.92+r()*.16),d+1,r())}
  if(d>0&&d<4)for(const e of[-1,1]){const f=.45+r()*.3;grow(x+(x2-x)*f,y+(y2-y)*f,a+e*(.75+r()*.3),l*.5,d+3,r())}})(0,0,-Math.PI/2,.25,0,0);const top=Math.min(...out.map(s=>s.y2));return out.map(s=>({...s,x:s.x/-top,y:s.y/-top,x2:s.x2/-top,y2:s.y2/-top,b:s.b/-top}))})();
function paintTree(g,w){const age=clamp(w.age,0,38);if(w.t<T0+8.6*36e5)return;const X=G.x+G.tree*G.tw,Y=G.base+G.th*.012,H=G.th*(.055+.78*Math.pow(age/38,.82)),D=1.6+age/38*7,bark=w.lit('#5b4a42'),barkL=w.lit('#8a7566');
  g.fillStyle=rgb(mix(w.lit(w.gr),[20,34,66],.22),.8);g.beginPath();g.ellipse(X+H*.12,Y+3,H*.34+4,H*.03+2,0,0,TAU);g.fill();
  if(age<3.2){g.strokeStyle=rgb(w.lit('#b28a5c'));g.lineWidth=2;g.beginPath();g.moveTo(X+5,Y+2);g.lineTo(X+5,Y-G.th*.07);g.stroke();g.strokeStyle='#d8402f';g.lineWidth=2.5;g.beginPath();g.moveTo(X-1,Y-G.th*.045);g.lineTo(X+6,Y-G.th*.047);g.stroke()}
  g.lineCap='round';const tips=[];for(const pass of[0,1])for(const s of TREE){const k=clamp(D-s.d);if(k<=0)continue;const x=X+s.x*H,y=Y+s.y*H,ex=mixn(x,X+s.x2*H,k),ey=mixn(y,Y+s.y2*H,k),lw=Math.max(.7,H*.052*Math.pow(.62,s.d)*(.5+.5*age/38));
    if(!pass){if(D-s.d<4||s.d>=5)tips.push([ex,ey,s.s,k]);g.strokeStyle=rgb(bark);g.lineWidth=lw;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+ex)/2+s.b*H,(y+ey)/2,ex,ey);g.stroke()}
    else if(s.d<4){g.strokeStyle=w.snow>.4?rgb(mix(barkL,w.lit([250,252,255]),w.snow)):rgb(barkL,.6);g.lineWidth=lw*.34;g.beginPath();g.moveTo(x-lw*.26,y);g.quadraticCurveTo((x+ex)/2+s.b*H-lw*.26,(y+ey)/2-lw*.12,ex-lw*.2,ey-lw*.2);g.stroke()}
    else if(w.snow>.4){g.strokeStyle=rgb(w.lit([250,252,255]),.75*w.snow);g.lineWidth=Math.max(.6,lw*.5);g.beginPath();g.moveTo(x,y-lw*.4);g.lineTo(ex,ey-lw*.4);g.stroke()}}
  if(w.leaf>.02){const base=mix(mix(hex('#5f9440'),hex('#3d7a3c'),ramp(w.n.doy,130,190)),hex('#d99a2b'),w.turn),R=(H*(.055-.018*age/38)+3)*Math.sqrt(w.leaf);
    for(const[dx,dy,c,z,al]of[[.35,.35,mix(base,[16,40,46],.42),1.05,1],[0,0,base,.92,1],[-.45,-.5,mix(base,[255,240,150],.34),.5,.95]]){g.fillStyle=rgb(w.lit(c),al);for(const p of tips)if(p[2]<(z<.6?.55:1)*(.35+w.leaf*.65)){g.beginPath();g.ellipse(p[0]+dx*R,p[1]+dy*R,R*z*(.7+p[2]*.5),R*z*(.55+p[2]*.4),p[2]*3,0,TAU);g.fill()}}
    if(w.n.doy>165&&w.n.doy<190){g.fillStyle=rgb(w.lit('#f7efb0'));for(const p of tips)if(p[2]<.5){g.beginPath();g.arc(p[0]+p[2]*8-3,p[1]+R*.3,1.6,0,TAU);g.fill()}}}
  // the swing, and the stone
  if(age>9.53&&age<27){const sx=X-H*.17,sy=Y-H*.36,ey=Y-9;g.strokeStyle=rgb(w.lit('#d9c7a0'));g.lineWidth=1.2;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx,ey);g.moveTo(sx+13,sy);g.lineTo(sx+13,ey);g.stroke();g.fillStyle=rgb(w.lit('#b5563a'));box(g,sx-2,ey,17,3)}
  if(w.t>Date.UTC(2049,3,5)){const sx=X+G.tw*.19,s=G.tw*.05;g.fillStyle=rgb(w.lit('#8f8d8c'));g.beginPath();g.moveTo(sx,Y+4);g.lineTo(sx,Y-s*1.1);g.arc(sx+s*.55,Y-s*1.1,s*.55,Math.PI,0);g.lineTo(sx+s*1.1,Y+4);g.fill();g.fillStyle=rgb(w.lit('#c9c6c2'));g.beginPath();g.moveTo(sx,Y+4);g.lineTo(sx,Y-s*1.1);g.arc(sx+s*.45,Y-s*1.1,s*.45,Math.PI,0);g.lineTo(sx+s*.9,Y+4);g.fill();if(w.snow>.4){g.fillStyle=rgb(w.lit([250,252,255]));g.beginPath();g.arc(sx+s*.5,Y-s*1.25,s*.52,Math.PI,0);g.fill()}}}
// the tower
const T={bel:[.115,.435],band:[.435,.545],room:[.545,.845],floor:.845};
const ty=f=>G.base-G.th*(1-f),slot=b=>G.x-G.tw*.435+G.tw*.87*(b+.5)/12;
function paintFront(w){const g=sheet(front),{tw,x}=G,L=x-tw/2,R=x+tw/2,snow=rgb(w.lit([250,252,255])),st=w.lit('#cdbfa8'),dk=w.lit('#94867a'),lt=w.lit('#e6dac4');
  const gy=G.base-G.th*.02;let q=g.createLinearGradient(0,gy-20,0,HT);q.addColorStop(0,rgb(w.lit(w.gr)));q.addColorStop(1,rgb(w.lit(mix(w.gr,[70,100,150],.3))));g.fillStyle=q;g.beginPath();g.moveTo(0,HT);g.lineTo(0,gy+8);g.bezierCurveTo(WD*.25,gy-16,WD*.45,gy+4,WD*.62,gy-2);g.bezierCurveTo(WD*.8,gy-8,WD*.9,gy+10,WD,gy-4);g.lineTo(WD,HT);g.fill();
  paintTree(g,w);
  // ground shadow, buttresses, body
  g.fillStyle=rgb(mix(w.lit(w.gr),[20,34,66],.28),.75);g.beginPath();g.ellipse(x+tw*.22,G.base+2,tw*.72,tw*.045,0,0,TAU);g.fill();
  for(const[a,b,c]of[[L,-1,lt],[R,1,dk]]){g.fillStyle=rgb(c);poly(g,[[a,ty(.5)],[a+b*tw*.035,ty(.53)],[a+b*tw*.035,ty(.74)],[a+b*tw*.075,ty(.77)],[a+b*tw*.075,G.base+3],[a,G.base+3]]);if(w.snow>.3){g.fillStyle=snow;for(const[f,k,k0]of[[.53,.04,0],[.77,.08,.035]])poly(g,[[a+b*tw*k0,ty(f-.03)],[a+b*tw*k,ty(f)],[a+b*tw*k,ty(f)+3],[a+b*tw*k0,ty(f-.03)+4]])}}
  g.fillStyle=rgb(st);box(g,L,ty(.06),tw,G.base+3-ty(.06));
  const r=rng(9);g.fillStyle=rgb(dk,.35);for(let i=0;i<120;i++){const f=.07+r()*.92,u=r();if(u>.05&&u<.95&&((f>T.bel[0]&&f<T.bel[1])||(f>T.room[0]&&f<T.room[1])))continue;box(g,L+u*tw*.95,ty(f),6+r()*13,1.6);}
  // parapet
  g.fillStyle=rgb(lt);box(g,L-tw*.03,ty(.075),tw*1.06,G.th*.018);g.fillStyle=rgb(st);for(let i=0;i<7;i++)box(g,L-tw*.01+i*tw*.157,ty(.035),tw*.078,G.th*.045);
  if(w.snow>.3){g.fillStyle=snow;for(let i=0;i<7;i++){g.beginPath();g.ellipse(L+tw*.029+i*tw*.157,ty(.035),tw*.046,4,0,Math.PI,TAU);g.fill()}}
  for(const a of[L+tw*.005,R-tw*.005]){g.fillStyle=rgb(a<x?lt:dk);poly(g,[[a-tw*.026,ty(.05)],[a-tw*.026,ty(.0)],[a,ty(-.055)],[a+tw*.026,ty(.0)],[a+tw*.026,ty(.05)]])}
  // vane
  g.strokeStyle=rgb(w.lit('#4a3f3c'));g.lineWidth=2;g.beginPath();g.moveTo(x,ty(.04));g.lineTo(x,ty(-.085));g.stroke();if(!(w.t>Date.UTC(2057,8,18,6)&&w.t<Date.UTC(2057,8,21,12))){g.save();g.translate(x,ty(-.085));g.scale(tw/330,tw/330);g.fillStyle=rgb(mix(w.lit('#e2a93c'),[226,169,60],.35));g.beginPath();g.moveTo(-17,2);g.bezierCurveTo(-24,-8,-20,-20,-12,-17);g.bezierCurveTo(-10,-7,0,-6,5,-10);g.bezierCurveTo(6,-18,12,-19,14,-15);g.lineTo(19,-13);g.lineTo(14,-11);g.bezierCurveTo(14,2,2,8,-6,6);g.closePath();g.fill();g.restore()}
  // belfry
  const il=L+tw*.055,iw=tw*.89;q=g.createLinearGradient(0,ty(T.bel[0]),0,ty(T.bel[1]));q.addColorStop(0,'#241a22');q.addColorStop(1,'#46312f');g.fillStyle=q;box(g,il,ty(T.bel[0]),iw,ty(T.bel[1])-ty(T.bel[0]));
  g.fillStyle=rgb(mix(w.sky[1],[36,26,34],.35));for(const a of[il+iw*.09,il+iw*.41,il+iw*.73]){g.beginPath();g.moveTo(a,ty(.40));g.lineTo(a,ty(.20));g.arc(a+iw*.09,ty(.20),iw*.09,Math.PI,0);g.lineTo(a+iw*.18,ty(.40));g.fill()}
  g.fillStyle='#33242a';for(let f=.16;f<.4;f+=.026)for(const a of[.09,.41,.73])box(g,il+iw*a-2,ty(f),iw*.18+4,G.th*.012);
  g.fillStyle='#7d5637';for(const f of[.196,.338]){box(g,il,ty(f),iw,G.th*.011)}g.fillStyle='#64432c';for(const u of[0,.325,.655,.978])box(g,il+iw*u,ty(T.bel[0]),iw*.022,ty(T.bel[1])-ty(T.bel[0]));
  // ringing room
  q=g.createRadialGradient(x,ty(.6),tw*.05,x,ty(.66),tw*.62);q.addColorStop(0,'#c9503f');q.addColorStop(.5,'#a2322c');q.addColorStop(1,'#74201f');g.fillStyle=q;box(g,il,ty(T.room[0]),iw,ty(T.room[1])-ty(T.room[0]));
  g.fillStyle='#5b181a';box(g,il,ty(.735),iw,ty(T.floor)-ty(.735));g.fillStyle='#7a2725';for(let i=0;i<16;i++)box(g,il+iw*i/16+2,ty(.742),iw/16-4,ty(.80)-ty(.742));
  g.fillStyle='#a87449';poly(g,[[il,ty(T.floor)],[il,ty(.812)],[il+iw,ty(.812)],[il+iw,ty(T.floor)]]);g.fillStyle='#8a5a38';for(let i=0;i<4;i++)box(g,il,ty(.818+i*.0075),iw,1);
  // peal boards and window
  for(const u of[.08,.80]){g.fillStyle='#e9d9b8';box(g,il+iw*u-2,ty(.585)-2,iw*.12+4,G.th*.062+4);g.fillStyle='#1b1213';box(g,il+iw*u,ty(.585),iw*.12,G.th*.062);g.fillStyle='#e9d9b8';for(let i=0;i<5;i++)box(g,il+iw*(u+.02+(i%2)*.008),ty(.596+i*.010),iw*(.08-(i%2)*.016),1.2)}
  if(w.n.doy>343||w.n.doy<6){g.strokeStyle='#3f7a45';g.lineWidth=5;g.beginPath();for(let i=0;i<5;i++){g.moveTo(il+iw*i/5,ty(.549));g.quadraticCurveTo(il+iw*(i+.5)/5,ty(.575),il+iw*(i+1)/5,ty(.549))}g.stroke();g.fillStyle='#ffe3a0';for(let i=0;i<30;i++){const u=(i%6)/6,k=Math.floor(i/6);g.beginPath();g.arc(il+iw*(k+u)/5,ty(.549+.052*u*(1-u))+1,1.7,0,TAU);g.fill()}}
  // band and clock
  g.fillStyle=rgb(lt);box(g,L-tw*.012,ty(T.band[0]),tw*1.024,G.th*.012);box(g,L-tw*.012,ty(T.band[1])-G.th*.012,tw*1.024,G.th*.012);if(w.snow>.3){g.fillStyle=snow;box(g,L-tw*.012,ty(T.band[0])-2,tw*1.024,3.5)}
  // base: door
  const dw=tw*.17,db=G.base+2;g.fillStyle=rgb(lt);g.beginPath();g.moveTo(x-dw*.68,db);g.lineTo(x-dw*.68,ty(.94));g.quadraticCurveTo(x-dw*.6,ty(.885),x,ty(.868));g.quadraticCurveTo(x+dw*.6,ty(.885),x+dw*.68,ty(.94));g.lineTo(x+dw*.68,db);g.fill();
  g.fillStyle='#4b2a1f';g.beginPath();g.moveTo(x-dw*.5,db);g.lineTo(x-dw*.5,ty(.945));g.quadraticCurveTo(x-dw*.42,ty(.90),x,ty(.885));g.quadraticCurveTo(x+dw*.42,ty(.90),x+dw*.5,ty(.945));g.lineTo(x+dw*.5,db);g.fill();g.fillStyle=w.dark>.4?'#ffcf7a':'#caa06a';box(g,x-dw*.26,ty(.925),dw*.2,G.th*.02);box(g,x+dw*.06,ty(.925),dw*.2,G.th*.02);
  if(w.n.doy>343||w.n.doy<6){g.strokeStyle='#3f7a45';g.lineWidth=4;g.beginPath();g.arc(x,ty(.955),dw*.17,0,TAU);g.stroke();g.fillStyle='#e8402f';g.beginPath();g.arc(x,ty(.955)+dw*.17,2.6,0,TAU);g.fill()}
  // shadow plane down the right-hand side, over stone only
  g.fillStyle=`rgba(24,26,58,${.16+.1*w.dark})`;box(g,R-tw*.055,ty(.075),tw*.055,G.base+3-ty(.075));box(g,x+tw*.2,ty(T.band[0]),tw*.245,ty(T.band[1])-ty(T.band[0]));box(g,x+tw*.2,ty(T.floor),tw*.245,G.base+3-ty(T.floor));
  if(w.snow>.3){g.fillStyle=snow;g.beginPath();g.ellipse(L-tw*.03,G.base+5,tw*.13,7,0,Math.PI,TAU);g.ellipse(R+tw*.05,G.base+5,tw*.11,6,0,Math.PI,TAU);g.fill()}}
// ---- moving parts ----
const place=(i,b)=>row(i).indexOf(b);
function swing(b,t){const c=changeAt(t);let last=c&1;for(let i=c+2;i>=c-2;i--){if(i>FACT)continue;const u=(t-strike(i,place(i,b))+1250)/1750;if(u>=0&&u<=1)return{hand:i&1,u,i};if(u>1){last=i&1;return{hand:last,u:1,i}}}return{hand:last,u:1}}
const wave=(u,k)=>{for(let i=1;i<k.length;i++)if(u<=k[i][0]){const a=k[i-1],b=k[i],s=(u-a[0])/(b[0]-a[0]);return mixn(a[1],b[1],s*s*(3-2*s))}return k[k.length-1][1]};
const HAND=[[0,0],[.34,.42],[.82,-1],[1,-1]],BACK=[[0,-1],[.18,-1],[.6,.42],[1,0]];
function bell(g,b,t,s){const up=b%2===0,x=slot(b),y=ty(up?.202:.344),r=G.tw*(.041+b*.0021),e=s.u*s.u*(3-2*s.u),th=(s.hand?1:-1)*(-Math.PI+TAU*e),hit=clamp(1-Math.abs(s.u-.72)*7);
  g.save();g.translate(x,y);g.rotate(th);g.strokeStyle='#5f4029';g.lineWidth=2;g.beginPath();g.arc(-r*.1,0,r*1.02,0,TAU);g.stroke();g.fillStyle='#8f6440';box(g,-r*.9,-r*.22,r*1.8,r*.42);
  g.fillStyle='#b7873f';g.beginPath();g.moveTo(-r*.42,r*.18);g.bezierCurveTo(-r*.7,r*.5,-r*.55,r*1.25,-r,r*1.62);g.lineTo(r,r*1.62);g.bezierCurveTo(r*.55,r*1.25,r*.7,r*.5,r*.42,r*.18);g.closePath();g.fill();
  g.fillStyle='#e6bd6c';g.beginPath();g.moveTo(-r*.42,r*.18);g.bezierCurveTo(-r*.7,r*.5,-r*.55,r*1.25,-r,r*1.62);g.lineTo(-r*.45,r*1.62);g.bezierCurveTo(-r*.2,r*1.2,-r*.35,r*.5,-r*.1,r*.18);g.closePath();g.fill();
  g.fillStyle='#7d5724';box(g,-r*.86,r*1.34,r*1.72,r*.09);g.fillStyle='#3b2a20';g.beginPath();g.ellipse(0,r*1.62,r*.9,r*.13,0,0,TAU);g.fill();g.fillStyle='#d8d2c8';g.beginPath();g.arc(r*.3*(s.hand?-1:1)*(s.u>.3&&s.u<.95?1:0),r*1.68,r*.15,0,TAU);g.fill();
  if(hit>0){g.globalAlpha=hit*.75;g.fillStyle='#fff3cf';g.beginPath();g.moveTo(-r*.42,r*.18);g.bezierCurveTo(-r*.7,r*.5,-r*.55,r*1.25,-r,r*1.62);g.lineTo(r,r*1.62);g.bezierCurveTo(r*.55,r*1.25,r*.7,r*.5,r*.42,r*.18);g.fill()}g.restore()}
const holder=(b,t)=>{let n=ROPES[b][0][1];for(const[d,p]of ROPES[b])if(d.length>4&&t>=nyTime(d+(d==='2045-12-25'?' 00:00':' 09:00')))n=p;return n};
const nyc=new Map(),nyTime=s=>{if(nyc.has(s))return nyc.get(s);const[a,y,m,d,h,i]=s.match(/(\d+)-(\d+)-(\d+) (\d+):(\d+)/)||[];let t=Date.UTC(y,m-1,d,+h+5,i);const n=ny(t);if(n.hour!==+h)t-=36e5;nyc.set(s,t);return t};
let names=[],namesAt=0;
function person(g,b,t,s){const back=b%2,who=names[b],[born,coat,hair,skin,sty]=FOLK[who],age=clamp((t-Date.UTC(born,6,1))/(365.25*DAY),6,110),grow=.62+.38*ramp(age,5,17),U=G.tw*.0132*(back?.94:1),x=slot(b),fl=ty(back?.822:.838),h=U*19*grow,boxes=who!=='Pip'&&b===0&&age<13?U*2.6:0,y=fl-boxes;
  const off=wave(s.u,s.hand?HAND:BACK),chest=y-h*.60,up=off<0,hy=chest+(up?off*h*.62:off*h*.36),sal=chest+(up?off*h*1.02:off*h*.36)+U*1.7;
  if(boxes){g.fillStyle='#c79355';box(g,x-U*2.7,fl-boxes,U*5.4,boxes);g.fillStyle='#8f6434';box(g,x-U*2.7,fl-boxes*.52,U*5.4,1)}
  const grey=mix(hex(hair),[226,224,222],ramp(age,48,72)),cc=hex(coat),px=x-U*.55;
  // legs, coat, head
  g.fillStyle='#2b2230';box(g,px-U*1.35,y-h*.27,U*1.15,h*.27);box(g,px+U*.25,y-h*.27,U*1.15,h*.27);g.fillStyle='#17121a';box(g,px-U*1.6,y-U*.6,U*1.5,U*.6);box(g,px+U*.15,y-U*.6,U*1.5,U*.6);
  const body=(l,r,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(px+l*U*2.1,y-h*.22);g.quadraticCurveTo(px+l*U*2.15,y-h*.6,px+l*U*1.35,y-h*.69);g.lineTo(px+r*U*1.35,y-h*.69);g.quadraticCurveTo(px+r*U*2.15,y-h*.6,px+r*U*2.1,y-h*.22);g.closePath();g.fill()};
  body(-1,1,rgb(cc));g.save();g.beginPath();g.rect(px+U*.7,y-h,U*2,h);g.clip();body(-1,1,rgb(mix(cc,[60,20,40],.3)));g.restore();
  const hr=U*1.75*(.9+.1/grow),hx=px,hyy=y-h*.69-hr*.92;if(sty===3||sty===2){g.fillStyle=rgb(mix(grey,[0,0,0],.12));g.beginPath();g.ellipse(hx,hyy+(sty===3?hr*.5:hr*.15),hr*1.16,hr*(sty===3?1.25:1.05),0,0,TAU);g.fill()}
  g.fillStyle=skin;box(g,hx-U*.5,hyy+hr*.5,U,hr*.8);g.beginPath();g.arc(hx,hyy,hr,0,TAU);g.fill();g.fillStyle=rgb(grey);g.beginPath();if(sty===1){g.ellipse(hx,hyy-hr*.1,hr*1.05,hr*.5,0,Math.PI*.95,TAU*1.02);g.ellipse(hx,hyy+hr*.62,hr*.8,hr*.5,0,0,Math.PI)}else{g.arc(hx,hyy-hr*.1,hr*1.05,Math.PI*1.02,TAU*.99);g.quadraticCurveTo(hx+hr*.2,hyy-hr*.1,hx-hr*1.05,hyy-hr*.12)}g.fill();
  g.fillStyle='#22181a';const look=up?-hr*.12:hr*.08;g.beginPath();g.arc(hx-hr*.34,hyy+hr*.12+look,hr*.11,0,TAU);g.arc(hx+hr*.38,hyy+hr*.12+look,hr*.11,0,TAU);g.fill();
  // rope: line, sally, tail
  g.strokeStyle='#e8dcc4';g.lineWidth=Math.max(1,U*.32);g.beginPath();g.moveTo(x,ty(T.room[0]));g.lineTo(x,Math.max(hy,sal));const tail=y-h*.16;g.quadraticCurveTo(x+U*2.6,Math.max(hy,tail),x+U*1.1,Math.min(tail,hy+h*.4));g.stroke();
  const sl=U*5.6,sw=U*1.0;let a=sal-sl*.5;for(let k=0;k<6;k++){const yy=a+k*sl/6;if(yy<ty(T.room[0]))continue;g.fillStyle=['#f04a3a','#fff','#7fc4e6'][k%3];g.beginPath();g.moveTo(x-sw,yy+sl*.05);g.lineTo(x+sw,yy-sl*.03);g.lineTo(x+sw,yy+sl/6);g.lineTo(x-sw,yy+sl/6+sl*.05);g.fill()}
  g.strokeStyle=rgb(mix(cc,[255,255,255],.12));g.lineWidth=U*1.25;g.lineCap='round';g.lineJoin='round';const sy=y-h*.63,el=(sy+hy)/2+(up?0:U*1.8);for(const d of[-1,1]){g.beginPath();g.moveTo(px+d*U*1.45,sy);g.lineTo(px+d*U*(up?2.0:2.5)+(x-px)*.3,el);g.lineTo(x+d*U*.35,hy+(d>0?U*.7:0));g.stroke()}
  g.fillStyle=skin;g.beginPath();g.arc(x,hy,U*.8,0,TAU);g.arc(x,hy+U*1,U*.75,0,TAU);g.fill()}
function cat(g,w){const t=w.t;if(t>nyTime('2043-03-12 06:30')&&t<nyTime('2043-05-20 08:00'))return;const s=G.tw*.0034,h=w.n.hour,out=w.day>.6&&w.snow<.5&&h%3,X=out?G.x+G.tw*.78:slot(11)+G.tw*.012,Y=out?G.base+2:ty(.845),c=t<nyTime('2043-05-20 08:00')?'#e3913f':'#8f98a5',d=t<nyTime('2043-05-20 08:00')?'#b8652a':'#69717f';if(!out&&G.tw<150)return;
  g.save();g.translate(X,Y);g.scale(s,s);g.fillStyle=out?rgb(w.lit(c)):c;g.beginPath();g.ellipse(0,-7,12,7.5,0,0,TAU);g.fill();g.strokeStyle=out?rgb(w.lit(d)):d;g.lineWidth=3.6;g.lineCap='round';g.beginPath();g.moveTo(10,-4);g.quadraticCurveTo(4,2,-7,-1);g.stroke();g.fillStyle=out?rgb(w.lit(c)):c;g.beginPath();g.arc(-9,-9,5.5,0,TAU);g.moveTo(-14,-11);g.lineTo(-13.5,-18);g.lineTo(-9,-14);g.moveTo(-9,-14);g.lineTo(-5,-18);g.lineTo(-4,-11);g.fill();g.restore()}
function clock(g,w){const x=G.x,y=ty(.490),r=G.th*.043,n=w.n,m=n.minute/60*TAU,h=(n.hour%12+n.minute/60)/12*TAU;g.fillStyle='#16264a';g.beginPath();g.arc(x,y,r*1.14,0,TAU);g.fill();g.fillStyle='#fdf6e6';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.strokeStyle='#16264a';for(let i=0;i<12;i++){g.lineWidth=i%3?1:2;g.beginPath();g.moveTo(x+Math.sin(i*TAU/12)*r*.78,y-Math.cos(i*TAU/12)*r*.78);g.lineTo(x+Math.sin(i*TAU/12)*r*.93,y-Math.cos(i*TAU/12)*r*.93);g.stroke()}
  g.lineCap='round';for(const[a,l,k]of[[h,.5,3],[m,.78,2]]){g.lineWidth=k*r/19;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.sin(a)*r*l,y-Math.cos(a)*r*l);g.stroke()}}
let key='',W0=null;
// t = tower time for the picture; bt = time on the bells (they differ only in the time-lapse)
function draw(t,bt,follow,mark){
  const k=[Math.floor(t/6e4),cv.width,cv.height].join();if(k!==key){const m=Math.floor(t/6e4)*6e4;W0=world(m);W0.t=t;paintBack(W0);paintFront(W0);key=k}
  if(Math.abs(t-namesAt)>1e3||!names.length||t<namesAt){names=ROPES.map((_,b)=>holder(b,t));namesAt=t}
  const g=cx,w=W0;g.setTransform(DPR,0,0,DPR,0,0);g.drawImage(back,0,0,WD,HT);
  // the weave
  const c=changeAt(bt),n=Math.ceil((G.hor-G.y0)/G.rh)+3,cw=(G.r-G.l)/12,tt=calm?timeOf(c+1):bt,bot=G.hor+G.th*.05,ease=u=>u<0?0:u>1?1:u*u*(3-2*u);
  const px=(i,b)=>{const p=place(i,b),y=G.y0+(tt-strike(i,p))/DT*G.rh;const j=Math.sin(i*12.9898+b*78.233)*43758.5453,k=Math.min(1,(y-G.y0)/160),f=j-Math.floor(j);return[G.l+(p+.5)*cw+(Math.sin(y*.009+tt*.00022)*.24+(f-.5)*.42)*cw*k,y+(f*7%1-.5)*G.rh*.5*k]};
  const from=Math.min(c+1,FACT),fall=FALL[w.kind];g.lineJoin='round';
  if(from>=c-n){for(let b=0;b<12;b++){const f=b===follow;if(f)continue;g.strokeStyle='rgba(255,255,255,.36)';g.lineWidth=1;g.beginPath();let s=0;for(let i=from;i>c-n;i--){const[x,y]=px(i,b);if(y<G.y0)continue;if(y>bot)break;s++?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
    const pts=[];for(let i=from;i>c-n;i--){const[x,y]=px(i,follow);if(y>=G.y0&&y<=bot)pts.push([x,y])}if(pts.length>1){const q=g.createLinearGradient(0,G.y0,0,bot);q.addColorStop(0,'rgba(255,106,77,1)');q.addColorStop(.75,'rgba(255,106,77,.9)');q.addColorStop(1,'rgba(255,106,77,0)');g.strokeStyle=q;g.lineWidth=G.wide?3:2.4;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}
    for(let i=from;i>c-n;i--){const m=i===mark;for(let b=0;b<12;b++){const[x,y]=px(i,b);if(y<G.y0||y>bot)continue;const nw=clamp(1-(y-G.y0)/9),z=(G.wide?1:.82)*(20+nw*16)*(m?1.5:1)*(b===follow?1.15:1);g.globalAlpha=clamp((bot-y)/70)*(m?1:.94);g.drawImage(fall[b],x-z/2,y-z/2,z,z)}}g.globalAlpha=1}
  if(bt>T1+4e3){const a=clamp((bt-T1-4e3)/2e4);for(let i=0;i<150;i++){const r=rng(i*31+7),x0=r(),v=.018+r()*.02,y=((r()+ (bt-T1)*v/HT/1.2)%1)*G.hor*1.06,x=(x0*WD+Math.sin(bt*.0004+i)*18+WD)%WD,z=6+r()*11;g.globalAlpha=a*(.35+r()*.6);g.drawImage(FALL[0][i%12],x-z/2,y-z/2,z,z)}g.globalAlpha=1}
  g.drawImage(front,0,0,WD,HT);clock(g,w);
  g.save();g.beginPath();g.rect(G.x-G.tw*.445,ty(T.bel[0]),G.tw*.89,ty(T.bel[1])-ty(T.bel[0]));g.clip();const sw=[];
  for(let b=0;b<12;b++){sw[b]=calm?{hand:0,u:1}:swing(b,bt);g.strokeStyle='rgba(232,220,196,.5)';g.lineWidth=1;g.beginPath();g.moveTo(slot(b)+(b%2?0:0),ty(b%2?.344:.202));g.lineTo(slot(b),ty(T.bel[1]));g.stroke()}for(let b=0;b<12;b++)bell(g,b,bt,sw[b]);g.restore();
  // lamp
  const lx=G.x,ly=ty(.603);g.save();g.beginPath();g.rect(G.x-G.tw*.445,ty(T.room[0]),G.tw*.89,G.base-ty(T.room[0]));g.clip();const q=g.createRadialGradient(lx,ly,2,lx,ly,G.tw*.3);q.addColorStop(0,'rgba(255,214,130,.6)');q.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=q;box(g,lx-G.tw*.3,ly-G.tw*.3,G.tw*.6,G.tw*.6);g.strokeStyle='#3d1414';g.lineWidth=1.5;g.beginPath();g.moveTo(lx,ty(T.room[0]));g.lineTo(lx,ly-7);g.stroke();g.fillStyle='#2f6f62';poly(g,[[lx-11,ly],[lx-4,ly-9],[lx+4,ly-9],[lx+11,ly]]);g.fillStyle='#fff0c2';g.beginPath();g.arc(lx,ly,5,0,Math.PI);g.fill();
  for(const o of[1,0])for(let b=0;b<12;b++)if(b%2===o)person(g,b,t,sw[b]);g.restore();cat(g,w);
  // bell numbers on the step
  const fs=Math.max(9,G.tw*.034);g.font=`700 ${fs}px Ale,sans-serif`;g.textAlign='center';for(let b=0;b<12;b++){g.fillStyle=b===follow?'#ff4a2c':rgb(mix(w.lit('#40302a'),[255,244,230],w.dark>.5?.85:0));g.fillText(b+1,slot(b),ty(T.floor)+fs*1.05)}
  // the call
  if(bt<T1+9e3){let say='';if(bt>=T1+2.6e3)say='Stand.';else for(let i=c;i>c-2;i--)if(i<FACT&&callAt(i)&&bt-timeOf(i)<2300)say='Single!';if(say){const z=Math.max(15,G.tw*.062);g.font=`italic ${z}px Fell,Georgia,serif`;const tw=g.measureText(say).width+z,X=Math.min(slot(11)+z*.6,WD-tw/2-6),Y=ty(.60);g.fillStyle='#fff';g.beginPath();g.roundRect(X-tw/2,Y-z*.95,tw,z*1.4,z*.35);g.fill();poly(g,[[slot(11)-z*.4,Y+z*.4],[slot(11)+z*.2,Y+z*.4],[slot(11)-z*.1,Y+z*.95]]);g.fillStyle='#7c1f21';g.textAlign='center';g.fillText(say,X,Y+z*.08)}}
}

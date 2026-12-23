// ---- the clock, the sound and the controls ----
const $=id=>document.getElementById(id),esc=s=>s.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const FIRST=nyTime('2026-12-21 19:00'),LAST=T1+72e5;
let off=0,follow=6,lapse=null,mark=-1,order=[...'13579E24680T'].map(c=>SYM.indexOf(c)),held=-1;
const bellNow=()=>Date.now()+off;
const fmt=(o)=>new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',...o});
const fDay=fmt({weekday:'long',day:'numeric',month:'long',year:'numeric'}),fTime=fmt({hour:'numeric',minute:'2-digit'}),fSec=fmt({hour:'numeric',minute:'2-digit',second:'2-digit'}),fYear=fmt({year:'numeric'});
const num=n=>n.toLocaleString('en-US');
BOOK.forEach(e=>{e.t=e.i===undefined?nyTime(e.w):timeOf(e.i)});BOOK.sort((a,b)=>a.t-b.t);
// sound: each bell is nine partials, tuned to a major scale with the tenor at the bottom
let ac=null,out,bufs,sounding=false,sent=0;
const SCALE=[0,2,4,5,7,9,11,12,14,16,17,19].reverse();
function makeBells(){const sr=ac.sampleRate;return SCALE.map((st,b)=>{const f=262*Math.pow(2,st/12),len=Math.floor(sr*(3.2+b*.22)),buf=ac.createBuffer(1,len,sr),d=buf.getChannelData(0),k=1+b*.055;
  for(const[r,a,q]of[[.5,.30,3.0],[1,.42,1.5],[1.003,.18,1.4],[1.19,.34,1.35],[1.5,.13,.8],[2,.50,.85],[2.51,.16,.45],[3.0,.20,.4],[4.02,.11,.24],[5.1,.05,.14]]){const w=2*Math.PI*f*r/sr,c=2*Math.cos(w),dec=Math.exp(-1/(sr*q*k*.52));if(f*r>sr*.45)continue;let y1=Math.sin(-w),y2=Math.sin(-2*w),e=a;for(let i=0;i<len;i++){const y=c*y1-y2;y2=y1;y1=y;d[i]+=y*e;e*=dec}}
  let s=b*999+1;for(let i=0;i<sr*.012;i++){s=s*16807%2147483647;d[i]+=(s/1073741823-1)*.16*(1-i/(sr*.012))}for(let i=0;i<60;i++)d[i]*=i/60;for(let i=0;i<4000;i++)d[len-1-i]*=i/4000;return buf})}
function startSound(){if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=3;out=ac.createGain();const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;
    const sr=ac.sampleRate,ir=ac.createBuffer(2,sr*2.4,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let s=c*77+5,z=0;for(let i=0;i<d.length;i++){s=s*16807%2147483647;z+=(s/1073741823-1-z)*.35;d[i]=z*Math.pow(1-i/d.length,3.2)}}
    const rv=ac.createConvolver(),wet=ac.createGain();rv.buffer=ir;wet.gain.value=.30;out.connect(lp);lp.connect(comp);lp.connect(rv);rv.connect(wet);wet.connect(comp);comp.connect(ac.destination);bufs=makeBells()}
  ac.resume();out.gain.cancelScheduledValues(0);out.gain.setValueAtTime(.2,ac.currentTime);sounding=true;sent=bellNow()}
function stopSound(){sounding=false;out.gain.setTargetAtTime(0,ac.currentTime,.25)}
function pump(){if(!sounding)return;const n=bellNow(),to=n+(document.hidden?2600:420);if(sent<n-1500)sent=n;const c=changeAt(n);for(let i=c-1;i<=c+3;i++){if(i>FACT)break;const r=row(i);for(let p=0;p<12;p++){const s=strike(i,p);if(s>sent&&s<=to){const v=ac.createBufferSource();v.buffer=bufs[r[p]];const pan=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();if(pan.pan)pan.pan.value=(r[p]-5.5)*.09;v.connect(pan);pan.connect(out);v.start(Math.max(ac.currentTime,ac.currentTime+(s-n)/1000))}}}sent=to}
setInterval(pump,120);
$('listen').onclick=()=>{sounding?stopSound():startSound();label()};
function label(){$('listen').textContent=sounding?'Stop listening':'Listen to the bells';$('lapse').textContent=lapse?'Stop here':'Watch all 38 years';$('now').hidden=!off&&!lapse}
// travelling
function go(t,top=true){lapse=null;off=Math.round(clamp(t,FIRST,LAST)-Date.now());if(Math.abs(off)<2000)off=0;sent=bellNow();lastBook=-1;label();if(top)$('top').scrollIntoView({behavior:calm?'auto':'smooth'})}
$('now').onclick=()=>{lapse=null;off=0;sent=bellNow();lastBook=-1;label()};
const SPAN=76e3;
$('lapse').onclick=()=>{if(lapse){const t=sceneNow();lapse=null;go(t,false)}else{lapse={at:Date.now()};off=T1-13e3-SPAN-Date.now();sent=bellNow();$('top').scrollIntoView({behavior:calm?'auto':'smooth'})}label()};
function sceneNow(){const b=bellNow();if(!lapse)return b;const f=(Date.now()-lapse.at)/SPAN;if(f>=1){lapse=null;label();return b}
  const d=Math.floor(f*13880);return Math.min(T0+d*DAY+17.4*36e5,T1-13e3)}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(!sounding)startSound();if(b.dataset.go==='last')go(T1-6e4);else{mark=349356216;go(timeOf(mark)-15e3)}label()});
const D0=Date.UTC(2026,11,21,17);$('t').oninput=e=>go(D0+e.target.value*DAY+(+e.target.value>=13882?12*36e5-6e4:0),false);
// the live row
$('row').innerHTML=[...SYM].map((s,b)=>`<button id="b${b}" aria-label="Follow bell ${b+1}">${s==='0'?'10':s==='E'?'11':s==='T'?'12':s}</button>`).join('');
const keys=[...$('row').children];keys.forEach((k,b)=>k.onclick=()=>{follow=b;press()});const press=()=>keys.forEach((k,b)=>k.setAttribute('aria-pressed',b===follow));press();
const shown=Array(12).fill(-1),pos=Array(12).fill(-1);
function live(t,bt){const c=changeAt(bt);for(let i=c-1;i<=Math.min(c+1,FACT);i++){const r=row(i);for(let p=0;p<12;p++)if(strike(i,p)<=bt&&bt-strike(i,p)<DT*2.2){const b=r[p];if(shown[b]!==i&&strike(i,p)>bt-2600){shown[b]=i;if(pos[b]!==p){pos[b]=p;keys[b].style.left=p*8.333+'%'}if(!lapse){keys[b].classList.remove('hit');void keys[b].offsetWidth;keys[b].classList.add('hit')}}}}
  if(pos.includes(-1)||bt>T1){const r=row(Math.min(c,FACT));r.forEach((b,p)=>{if(pos[b]!==p&&(pos[b]<0||bt>T1+3e3)){pos[b]=p;keys[b].style.left=p*8.333+'%'}})}
  const n=changeAt(t),far=T0-t;$('when').textContent=lapse?fmt({month:'long',year:'numeric'}).format(t):`${fmt({day:'numeric',month:'long',year:'numeric'}).format(t)}, ${fTime.format(t)}`;
  $('count').textContent=t<T0?`Practising. ${far>36e5?`${Math.floor(far/36e5)} h ${Math.floor(far/6e4)%60} min`:far>6e4?`${Math.floor(far/6e4)} min ${Math.floor(far/1e3)%60} s`:Math.ceil(far/1e3)+' s'} to the first change`:n>=FACT?`All ${num(FACT)} changes rung`:`Change ${num(n)} of ${num(FACT)}`;
  const fl=['The snow falls','Petals fall','Linden seeds fall','Leaves fall'][W0.kind];if($('falls').textContent!==fl)$('falls').textContent=fl;
  let f='';if(!lapse)for(let i=Math.min(c,FACT);i>c-4;i--){const s=FAMOUS[str(row(i))];if(s&&bt-timeOf(i)<6e3&&bt>timeOf(i)){f=s;break}}if($('name').textContent!==f)$('name').textContent=f;
  $('year').textContent=lapse?fYear.format(t):$('year').textContent;$('year').style.opacity=lapse?.95:0;if(document.activeElement!==$('t')||lapse)$('t').value=Math.round((t-D0)/DAY)}
// the book
let lastBook=-1,lastBand='';
function book(t){const n=BOOK.filter(e=>e.t<=t+500).length;if(n!==lastBook){lastBook=n;$('pages').innerHTML=BOOK.slice(0,n).reverse().map((e,k)=>`<li><time datetime="${new Date(e.t).toISOString()}">${fDay.format(e.t)}, ${fTime.format(e.t)}${e.i>0?` · <button data-i="${e.i}">change ${num(e.i)}</button>`:''}</time><p>${esc(e.s)}</p></li>`).join('');
    const x=BOOK[n];$('next').innerHTML=x?`<span>Next page: ${fDay.format(x.t)}</span><button id="turn">Turn to it</button>`:'<span>That is the last page.</span><button id="again">Go back to the first change</button>';
    if(x)$('turn').onclick=()=>go(x.t+(x.i===undefined?1e3:-1.2e4+(x.i===0?0:0)),x.i!==undefined);else $('again').onclick=()=>go(T0-15e3)}
  const y=fYear.format(t),k=ROPES.map((_,b)=>holder(b,t)).join()+y;if(k!==lastBand){lastBand=k;$('band').children[0].textContent=t<T0?'At practice':t>T1?'The band that rang it out':'At the ropes, '+y;$('band').children[1].innerHTML=ROPES.map((_,b)=>{const p=holder(b,t),a=Math.floor((t-Date.UTC(FOLK[p][0],0,1))/(365.25*DAY));return`<li><span>${b+1}</span><span><i style="background:${FOLK[p][1]}"></i>${p}</span><span>${a}</span></li>`}).join('')}}
$('pages').onclick=e=>{const i=e.target.dataset.i;if(i){mark=+i;go(timeOf(+i)-1e4)}};
// the finder
let found=0;
function pick(){$('pick').innerHTML=order.map((b,p)=>`<button data-p="${p}" aria-pressed="${p===held}" aria-label="Bell ${b+1}, place ${p+1}">${b+1}</button>`).join('');
  found=find(order);const t=timeOf(found),r=str(order),nm=FAMOUS[r];$('ans').textContent=found===0?'Rounds: twice, first and last.':`${fDay.format(t)}, at ${fSec.format(t)}`;
  const loc=new Date(t).toLocaleTimeString([], {hour:'numeric',minute:'2-digit',second:'2-digit',timeZoneName:'short'}),me=Intl.DateTimeFormat().resolvedOptions().timeZone;
  $('ans2').textContent=(nm&&found?`Ringers know this one as ${nm[0].toLowerCase()===nm[0]?nm:nm}. `.replace('as One pair out','as a near miss: one pair out from rounds'):'')+(found?`It is change ${num(found)}. It lasts two and a half seconds and is never rung again.`:'It starts at midnight on Christmas 2026 and comes back at midnight on Christmas 2064.')+(me!=='America/New_York'&&found?` That’s ${loc} where you are.`:'');
  const u=x=>clamp((x-T0)/(T1-T0))*100;$('line').innerHTML=[...Array(39)].map((_,k)=>`<i style="left:${k/38*100}%;height:${k%10===4?22:11}px"></i>`).join('')+[4,14,24,34].map(k=>`<span style="left:calc(${k/38*100}% - 1em)">${2026+k}</span>`).join('')+`<b style="left:calc(${u(t)}% - 2px)"></b>`}
$('pick').onclick=e=>{const p=e.target.dataset.p;if(p===undefined)return;if(held<0)held=+p;else{[order[held],order[+p]]=[order[+p],order[held]];held=-1}pick();$('pick').children[+p].focus()};
$('shuffle').onclick=()=>{for(let i=11;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}held=-1;pick()};
document.querySelectorAll('[data-set]').forEach(b=>b.onclick=()=>{order=[...b.dataset.set].map(c=>SYM.indexOf(c));held=-1;pick()});
$('go').onclick=()=>{if(!sounding)startSound();mark=found;go(timeOf(found)-(found?1e4:15e3));label()};
// run
function frame(){if(WD<80||HT<80)return size();const bt=bellNow(),t=sceneNow();draw(t,lapse?bt:t,follow,mark);live(t,lapse?bt:t);book(t)}
function start(s){if(s&&typeof s==='object'){if(Array.isArray(s.order)&&s.order.length===12)order=s.order;if(s.off)off=s.off;if(s.follow>=0)follow=s.follow}
  size();pick();press();label();const again=()=>{size();frame()};addEventListener('resize',again);document.fonts&&document.fonts.ready.then(again);
  if(calm)setInterval(frame,500);else(function loop(){frame();requestAnimationFrame(loop)})()}
const hot=window.claude&&window.claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>({order,off,follow}));if(hot&&hot.ready)hot.ready(start);else start(hot&&hot.data);

// Checks that the page's own code agrees with the proof: node proof/check-page.js
const fs=require('fs'),path=require('path'),src=f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8');
eval('const ANCHORS='+JSON.stringify(src('anchors.b64').trim())+';'+src('core.js')+`
let bad=0;const same=(a,b)=>str(a)===str(b);
if(!same(row(0),row(FACT))||str(row(0))!==SYM)bad++;
for(let k=0;k<2000;k++){const i=Math.floor(Math.random()*FACT);
  if(find(row(i).slice())!==i)bad++;                                              // order -> moment -> order
  const a=row(i),b=row(i+1);if(a.some((v,p)=>Math.abs(b.indexOf(v)-p)>1))bad++}  // no bell jumps
if(timeOf(FACT/2)!==Date.UTC(2045,11,25,5))bad++;
console.log(bad?bad+' problems':'2,000 random changes checked: all good');process.exit(bad?1:0)`);

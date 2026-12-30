// Run "node check.js": the rules of the 3.1 wedges and gifts, in one go.
const fs=require('fs'),A=require('assert'),D=new Function(fs.readFileSync(__dirname+'/design.js','utf8')+';return DESIGN')();
const near=(a,b)=>A(Math.abs(a-b)<1e-6,a+' is not '+b),run=(t,l=1,o={})=>{const s=D.newRun(1,[]);s.wheel[0]={t,l,g:0};Object.assign(s,o);return s},f=(t,l,o)=>D.flat(run(t,l,o),0),no=()=>.99;
D.setGifts([]);
near(f('anemone'),12);near(f('anemone',1,{chain:3}),4);
near(f('gull'),1.5*3);near(f('octo'),2.5);near(f('roger'),6);
near(f('kelp',2,{chain:4}),10);near(f('kelp',1,{chain:40}),12);
near(f('puffer'),4);near(f('puffer',1,{sore:1}),16);
near(f('sword'),7);near(f('light',1,{glows:500}),24);near(f('astro'),8);near(f('manta'),6);
let s=run('drum');near(D.flat(s,0),3);D.land(s,0,{rng:no});near(D.flat(s,0),14);
s=run('hydra');D.land(s,0,{rng:no});near(D.flat(s,0),12);
s=run('mpurse');const a=D.land(s,0,{rng:no}).gain;s=run('mpurse');s.L.luck=0;near(D.land(s,0,{rng:()=>.1}).gain,a*8);
s=run('seahorse');const t0=D.spinTime(s);D.land(s,0,{rng:no});near(D.spinTime(s),t0*.6);D.land(s,2,{rng:no});D.land(s,2,{rng:no});near(D.spinTime(s),t0);
s=run('blood');const c0=D.coin(s);D.land(s,0,{rng:no});near(D.coin(s),c0*2);D.land(s,0,{rng:no});near(D.coin(s),c0*2);D.land(s,2,{rng:no});D.land(s,2,{rng:no});near(D.coin(s),c0);
s=run('comb');for(let i=0;i<5;i++)D.land(s,0,{rng:no});A.equal(s.freeDredge,1);
s=run('jones');s.haul=100;const r=D.land(s,0,{rng:no});near(r.kept,s.money);near(s.money/(s.money+s.haul),.4);
// gifts
near(D.biteShare(s),.5);D.setGifts(['teeth1','teeth2','teeth3']);near(D.biteShare(s),.5*.98*.95);
s=D.newRun(1,[]);let hit=0;for(let i=0;i<10;i++){s.haul=10;if(!D.land(s,3,{rng:no}).safe)hit++}A.equal(hit,8);
D.setGifts(['mercy1']);s=D.newRun(1,[]);A.equal(s.chain,1);near(D.krakenShare(s),1);D.setGifts(['mercy3']);near(D.krakenShare(s),.9);
D.setGifts(['nets3']);A.equal(D.draft(D.newRun(1,[])).length,4);
D.setGifts([]);const o=D.odds(D.newRun(1,[]));near(o[1]+o[2]+o[3]+o[4],1);
A(D.WEDGES.filter(w=>w.r>0).every(w=>[1,2,3].every(l=>w.text(l)&&Number.isFinite(f(w.id,l)))));
console.log('all rules hold');

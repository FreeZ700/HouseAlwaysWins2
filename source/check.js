// Run "node check.js": the rules of the wedges, gifts, curses, trades and gulpers, in one go.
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
// curses: the gauge opens after the first Maelstrom, a curse ends by itself and pays
D.setGifts([]);const spin=(s,i,n=1)=>{let r;while(n--)r=D.land(s,i,{rng:no});return r},safe=o=>Object.assign(D.newRun(1,[]),o);
s=safe({});spin(s,0,50);A.equal(s.hex,0);s=safe({storms:1});spin(s,0,19);A(!D.hexDue(s));spin(s,0);A(D.hexDue(s));
for(const h of D.HEXES){s=safe({storms:1,hex:20});D.takeHex(s,h);A(h.text&&D.cursed(s)&&!D.hexDue(s));spin(s,0,h.n-1);A(D.cursed(s),h.id);const m=s.money,r=spin(s,0);A(!D.cursed(s)&&r.lifted&&s.money>m,h.id);A.equal(s.hex,0)}
const hex=(id,o={})=>{const s=safe({storms:1,...o});D.takeHex(s,D.HEXES.find(h=>h.id===id));return s};
near(D.chainX(hex('links',{chain:20})),1+4*.15);A.equal(D.glowSpot(hex('black')),-1);s=hex('deaf',{safe:9,haul:10});A(!D.land(s,3,{rng:no}).safe);near(D.danger(s),2/12);
s=hex('toll',{haul:100});near(D.bank(s),85);s=hex('leak',{haul:100});D.land(s,9,{rng:no});near(s.haul,0);s=hex('leak');const g=D.land(s,0,{rng:no}).gain;near(s.haul,g*.95);
A(new Set(D.drawHexes(safe({})).map(h=>h.id)).size===3);
// trades: every one ends at the next bell and leaves nothing behind
for(const q of D.TRADES){s=safe({bells:2});s.wheel[1].t='gold';const c0=JSON.stringify([D.coin(s),D.slip(s),D.spinTime(s),D.price(s,D.UPGRADES[0]),D.biteShare(s)]);D.takeTrade(s,q.id,no);A(q.good&&q.bad&&s.boons[0].trade===q.id);A.equal(s.wheel.filter(w=>w.off).length,q.id==='chains'?1:0);
 if(q.id==='chains'){const i=s.wheel.findIndex(w=>w.off);A(s.wheel[i].t!=='coin');near(D.flat(s,i),0);A(!D.canPlace(s,i,{t:'silver',l:1}));A(D.land(s,i,{rng:no}).locked)}
 D.duelWon(s);A.equal(s.trades.length,2);s.bells--;A.equal(JSON.stringify([D.coin(s),D.slip(s),D.spinTime(s),D.price(s,D.UPGRADES[0]),D.biteShare(s)]),c0,q.id);A(!s.wheel.some(w=>w.off))}
// gulpers: from voyage 2, every 20 spins, one wedge at a time, three at most, 30 spins to buy back, 100 to lose it
const n=t=>s.wheel.filter(w=>w.t===t).length;s=D.newRun(1,[]);spin(s,0,60);A.equal(n('gulper'),0);
s=D.newRun(2,[]);const sh=n('shark');A.equal(sh,2);s.wheel[1]={t:'gold',l:2,g:0};spin(s,5,19);A.equal(n('gulper'),0);A.equal(spin(s,5).turned,'gulper');A.equal(n('gulper'),sh);A.equal(n('shark'),0);
const put=(s,n)=>s.wheel.forEach((w,i)=>{if(!D.hazard(w.t))s.wheel[i]=n-->0?{t:'gold',l:2,g:0}:{t:'coin',l:1,g:0}});put(s,D.GULPMIN+1);s.haul=100;let e=spin(s,s.wheel.findIndex(w=>w.t==='gulper'));A.equal(e.stole.w.t,'gold');near(s.haul,100);A.equal(n('gulper'),0);A.equal(n('shark'),sh);A.equal(n('gold'),D.GULPMIN);near(D.lostPrice(s.lost[0]),3);
A.equal(spin(s,5,29).ready.length,0);A.equal(spin(s,5).ready.length,1);A.equal(spin(s,5,69).gone.length,0);A.equal(spin(s,5).gone.length,1);A.equal(s.lost.length,0);
s=D.newRun(2,[]);spin(s,5,20);A.equal(spin(s,5,7).turned,undefined);A.equal(spin(s,5).turned,'shark');
s=D.newRun(2,[]);s.lost=[1,2,3].map(()=>({w:{t:'gold',l:1,g:0},n:0}));spin(s,5,20);s.haul=100;e=spin(s,s.wheel.findIndex(w=>w.t==='gulper'));A(!e.stole);near(e.lost,50);
s=D.newRun(2,[]);spin(s,5,20);put(s,D.GULPMIN);s.haul=100;e=spin(s,s.wheel.findIndex(w=>w.t==='gulper'));A(!e.stole&&e.lost>0); // it leaves four
// harder: hits needed per spin, against the gold on the wheel, at least 1.5 times
for(let b=0;b<7;b++){const a=D.duelSpec(safe({bells:b})),h=D.duelSpec(Object.assign(D.newRun(2,[]),{bells:b}));A(h.need<=h.spins);A(h.need/h.marks/(a.need/a.marks)>=1.5,'bell '+(b+1));near(a.spins,[5,5,5,6,6,6,9][b])}
// putting a curse back costs one pearl more each time and leaves nothing of it behind
s=safe({storms:1,hex:20});near(D.hexCost(s),1);D.takeHex(s,D.HEXES[1]);D.rerollHex(s);A(!D.cursed(s)&&D.hexDue(s));near(D.hexCost(s),2);near(D.coin(s),D.coin(D.newRun(1,[])));
// tasks: closed until the board is bought, three at a time, never two alike, each one ends and pays once
s=safe({});A.equal(D.doJobs(s).length,0);A.equal(s.jobs.length,0);s.L.tasks=1;s.L.baro=1;s.storms=1;for(let i=0;i<400;i++){D.doJobs(s);A.equal(s.jobs.length,3);A.equal(new Set(s.jobs.map(j=>D.jobOf(j).t(1))).size,3);A(s.jobs.filter(j=>D.jobOf(j).big).length<2);
 const j=s.jobs[i%3],n=s.tasks;A(D.jobOf(j).t(j.n)&&j.pay>=1&&j.pay<=5);near(D.jobAt(s,j),0);j.from-=j.n;A.deepEqual(D.doJobs(s),[j]);A.equal(s.tasks,n+1)}
A.equal(D.goodJobs(s,[{id:'nope',n:1,from:0},null,{id:'spins',n:5,from:2,pay:99}])[0].pay,5);A.equal(D.goodJobs(s,undefined).length,0);
s=D.newRun(1,[]);s.L.tasks=1;s.jobs=[{id:'spins',n:3,from:0,pay:1}];spin(s,0,2);A.equal(D.doJobs(s).length,0);spin(s,0);A.equal(D.doJobs(s)[0].id,'spins');s.chain=6;s.haul=9;D.bank(s);near(s.six,1);near(s.twelve,0);
console.log('all rules hold');

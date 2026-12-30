const fs=require('fs');const D=new Function(fs.readFileSync(__dirname+'/design.js','utf8')+';return DESIGN')();
function run(v,relics,skill,log){const s=D.newRun(v,relics);let t=0;const marks=[];let failed=0;const rnd=Math.random;
 const best=()=>{const x=(w,l)=>D.hazard(w.t)?-9e9:0;};
 while(s.bells<7&&t<9000){
  // storm
  if(D.stormReady(s)){s.storm=0;s.storms++;const L=D.stormLen(s);let hits=L*(.6+.7*skill);const c=[...Array(12).keys()].filter(i=>!D.hazard(s.wheel[i].t)).sort(()=>rnd()-.5);for(const i of c){if(hits--<0)break;D.strike(s,i)}t+=L+1.5}
  const glow=D.glowSpot(s),glow2=s.L.glow2?D.glowSpot(s,rnd,glow):-1;let i=rnd()*12|0;
  if(rnd()<skill){const c=[i,i+1,i+2,i+3].map(x=>x%12);const sc=j=>D.hazard(s.wheel[j].t)&&!s.safe?-1e9:D.flat(s,j)*(j==glow?D.glowX(s):1);i=c.sort((a,b)=>sc(b)-sc(a))[0]}
  const r=D.land(s,i,{glow,glow2,ring:rnd()*8|0,anchor:rnd()<skill});t+=D.spinTime(s)*.9+.45;s.money+=D.pegPay(s)*30;s.total+=D.pegPay(s)*30;
  if(r.stole){s.st=(s.st||0)+1}if(D.hexDue(s)){D.takeHex(s,D.drawHexes(s)[0]);s.hx=(s.hx||0)+1;t+=5}if(s.trades){D.takeTrade(s,s.trades[rnd()*2|0]);t+=8}
  D.ACH.forEach(a=>{if(!s.ach.includes(a.id)&&a.test(s))s.ach.push(a.id)});
  if(D.bottleDue(s)){s.sinceBottle=0;s.bottles++;const b=D.drawBottle(s);(rnd()<.5||!b.b?b.a:b.b)[2](s,rnd);t+=7;s.boons=s.boons.filter(x=>!x.secs)}
  if(s.haul>0&&!D.pressOn(s)||s.haul>D.toll(s)-s.money&&s.haul>0&&rnd()<.6){D.bank(s);t+=.5}
  // shop
  for(let k=0;k<6;k++){const opts=D.UPGRADES.filter(u=>D.canBuy(s,u)).sort((a,b)=>D.price(s,a)-D.price(s,b));const to=D.toll(s);if(opts[0]&&D.price(s,opts[0])<to*.45){s.money-=D.price(s,opts[0]);s.L[opts[0].k]++;t+=.8}else break}
  if(D.dredgePrice(s)<D.toll(s)*.3&&D.payDredge(s)){const d=D.draft(s);if(d.some(x=>D.WD[x.t].r==4))s.lg=(s.lg||0)+1;d.sort((a,b)=>D.WD[b.t].r-D.WD[a.t].r);let w=d[0];let m=d.map(x=>[x,s.wheel.findIndex(y=>y.t==x.t&&y.l<3)]).find(x=>x[1]>=0);let j;if(m){w=m[0];j=m[1]}else j=s.wheel.map((x,q)=>[D.flat(s,q),q]).filter(x=>!D.hazard(s.wheel[x[1]].t)).sort((a,b)=>a[0]-b[0])[0][1];D.place(s,j,w);t+=6}
  if(s.money>=D.toll(s)){const c=D.duelSpec(s),p=D.toll(s);s.money-=p;let h=0;const q=Math.min(.95,c.marks/12+skill*.45*(c.curse=='calm'?1.2:.85));let n=0;while(n<c.spins&&h<c.need){n++;if(rnd()<q-(c.rage&&h>=c.need/2?1/12:0))h++}t+=n*3.6+5;if(h>=c.need){D.duelWon(s);marks.push(+(t/60).toFixed(1))}else{D.duelLost(s,p);failed++}}
 }
 return{t:t/60,marks,spins:s.spins,failed,ach:s.ach.length,left:D.LEVELS-Object.values(s.L).reduce((a,b)=>a+b,0),dredges:s.dredges,wheel:s.wheel.map(w=>w.t+w.l).join(' '),storms:s.storms,lg:s.lg||0,st:s.st||0,hx:s.hx||0,total:s.total}}
const med=a=>a.sort((x,y)=>x-y)[a.length>>1];
const G={none:[],half:D.ARMS.flatMap(a=>[a.n[0].id,a.n[1].id]),full:D.GIFTS.map(x=>x.id)};for(const[n,g]of[[process.argv[2],G[process.argv[2]]]]){D.setGifts(g);console.log('gifts',n);for(const [v,r] of [[1,[]],[2,['ledger']],[5,['ledger','oil','knot','whistle']]])for(const sk of [0,.35,.7]){const R=Array.from({length:30},()=>run(v,r,sk));
 console.log('v'+v,'skill',sk,'min',med(R.map(x=>x.t)).toFixed(1),'range',Math.min(...R.map(x=>x.t)).toFixed(0)+'-'+Math.max(...R.map(x=>x.t)).toFixed(0),'spins',med(R.map(x=>x.spins)),'bells',[0,1,2,3,4,5,6].map(i=>med(R.map(x=>x.marks[i]||99))).join(' '),'fail',med(R.map(x=>x.failed)),'unbought',med(R.map(x=>x.left)),'dredge',med(R.map(x=>x.dredges)),'storms',med(R.map(x=>x.storms)),'stolen',med(R.map(x=>x.st)),'hex',med(R.map(x=>x.hx)),'legend',med(R.map(x=>x.lg)),'ach',med(R.map(x=>x.ach)))}}
console.log(run(1,[],.35).wheel);

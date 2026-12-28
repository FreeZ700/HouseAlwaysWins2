// ---------- design ----------
const DESIGN=(()=>{
const N=12,BELLS=7,INCOME=6,PRICE=7;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),byId=(l,id)=>l.find(x=>x.id===id);
const flag=(a,b)=>l=>l?a:b,pc=v=>Math.round(v*100);
// deck: how many bells must be rung before the pact surfaces
const UPGRADES=[
['wages','Dead Man’s Wages',0,1.2,1.42,15,l=>`+${100*l}% base pay`],
['peg','Paid by the Peg',0,3,1.6,8,l=>l?`each peg pays ${4*l}% of a coin`:'pegs pay nothing'],
['grease','Whale Grease',0,6,1.75,7,l=>`${pc(1-.92**l)}% faster spins`],
['chainup','Heavier Anchor',0,9,2,5,l=>`${pc(1-.76**l)}% less anchor slip`],
['fools','Chain of Fools',1,40,1.65,8,l=>`+${15+5*l}% per chain link`],
['brine','Brine-Soaked Ledger',1,60,1.55,12,l=>`+${30*l}% winnings`],
['cage','Shark Cage',1,75,1.8,5,l=>`sharks bite ${50-7*l}%`],
['net','Stronger Net',2,350,1.9,5,l=>`dredging costs ${8*l}% less, finds rarer`],
['baro','The Barometer',2,420,1,1,flag('Maelstroms unlocked','no Maelstroms')],
['glow','Hungry Glow',2,500,1.75,6,l=>`glowing wedge pays ×${3+l}`],
['hand2','Second Hand',3,3500,1,1,flag('a second pointer pays 60%','one pointer')],
['crew','Ghost Crew',3,4200,1,1,flag('they spin and bank for you [A]','you turn the wheel')],
['bribe','Kraken’s Cut',3,3600,1.8,5,l=>`the kraken leaves you ${12*l}%`],
['tide','High Water',3,4000,1.6,10,l=>`×${(1+.4*l).toFixed(1)} winnings`],
['ring','The Inner Compass',4,38e3,1,1,flag('a multiplier ring turns inside','no inner ring')],
['eye','Eye of the Storm',4,3e4,1.7,6,l=>`Maelstroms last ${(7+.8*l).toFixed(1)}s`],
['glass','Falling Glass',4,34e3,1.7,5,l=>`Maelstrom every ${24-2*l} good spins`],
['hull','Pressure Hull',4,4e4,1.8,5,l=>`banking keeps ${10*l}% of your chain`],
['twin','Two-Faced Coin',5,2e5,1.6,8,l=>`${5*l}% to pay double`],
['abyss','Abyssal Bullion',5,18e4,1.55,10,l=>`×${(1+.5*l).toFixed(1)} base pay`],
['glow2','Twin Lure',5,2.6e5,1.7,4,l=>l?`a second wedge glows, paying ×${2+l}`:'one glowing wedge'],
['silk','Silk Bearings',5,2e5,1.7,5,l=>`${pc(1-.94**l)}% faster still`],
['hand3','Third Hand',6,1.5e6,1,1,flag('a third pointer pays 60%','two pointers')],
['rose','Compass Rose',6,8e5,1.65,6,l=>`inner ring +${30*l}% stronger`],
['trench','Trench Gold',6,7e5,1.6,8,l=>`×${(1+.6*l).toFixed(1)} winnings`]
].map(([k,name,deck,cost,grow,max,fx])=>({k,name,deck,cost,grow,max,fx}));
const LEVELS=UPGRADES.reduce((a,u)=>a+u.max,0);

/* Wedges. pay: flat coins at level 1. LV scales by level. */
const LV=[0,1,2.5,6];
const WEDGES=[
{id:'coin',name:'Brass Coin',r:0,pay:1,text:()=>'Pays 1 coin.'},
{id:'silver',name:'Silver Fish',r:1,pay:4,text:l=>`Pays ${4*LV[l]} coins.`},
{id:'pearl',name:'Black Pearl',r:1,pay:2,text:l=>`Pays ${2*LV[l]}, and ${LV[l]} more every time you land it.`},
{id:'coral',name:'Blood Coral',r:1,pay:1,text:l=>`Grows by ${LV[l]} every spin. Landing it harvests the lot.`},
{id:'jelly',name:'Jellyfish',r:1,pay:3,text:l=>`Pays ${3*LV[l]} for every jellyfish on the wheel.`},
{id:'rum',name:'Captain’s Rum',r:1,pay:2,text:l=>`Pays ${2*LV[l]}. Your next landing pays ×${2+l}.`},
{id:'hook',name:'Harpoon',r:1,pay:3,text:l=>`Pays ${3*LV[l]}. Drives one shark off for ${3+3*l} spins.`},
{id:'crab',name:'Hermit Crab',r:1,pay:2,text:l=>`Pays ${2*LV[l]}. Carries ${5+10*l}% of your haul to your purse, and your chain keeps going.`},
{id:'shell',name:'Echo Shell',r:2,pay:1,text:l=>`Pays what both neighbours pay${l>1?`, ×${1+.5*(l-1)}`:''}.`},
{id:'gold',name:'Gold Doubloon',r:2,pay:9,text:l=>`Pays ${9*LV[l]} coins.`},
{id:'lantern',name:'Storm Lantern',r:2,pay:3,text:l=>`Pays ${3*LV[l]}. Adds ${1+l} extra links to your chain.`},
{id:'chest',name:'Sunken Chest',r:2,pay:3,text:l=>`Swells your haul by ${10+15*l}%.`},
{id:'compass',name:'Lost Compass',r:2,pay:1,text:l=>`Pays ${1.5*LV[l]} for each different wedge on the wheel.`},
{id:'siren',name:'Siren',r:2,pay:3,text:l=>`Pays ${3*LV[l]}. Nothing can bite you for ${l+1} spins.`},
{id:'mirror',name:'Drowned Mirror',r:2,pay:1,text:l=>`Copies the wedge opposite, ×${1+.5*l}.`},
{id:'bell',name:'Diving Bell',r:2,pay:3,text:l=>`Pays ${3*LV[l]}. Fills ${10+10*l}% of the Maelstrom.`},
{id:'keg',name:'Powder Keg',r:2,pay:20,text:l=>`Pays ${20*LV[l]}, then blows your chain to nothing.`},
{id:'figure',name:'Figurehead',r:3,pay:2,text:l=>`Pays ${2*LV[l]}. Both neighbours always pay ×${1+l}.`},
{id:'crown',name:'Drowned Crown',r:3,pay:6,text:l=>`Pays ${6*LV[l]}. ×5 if your chain is 6 or longer.`},
{id:'moon',name:'Moonstone',r:3,pay:4,text:l=>`Multiplies your whole haul by ${1.5+.5*l}.`},
{id:'nautilus',name:'Golden Nautilus',r:3,pay:4,text:l=>`Pays as much as the best other wedge on the wheel${l>1?`, ×${.5+.5*l}`:''}.`},
{id:'trident',name:'Poseidon’s Trident',r:4,pay:8,text:l=>`Pays ${8*LV[l]} for every shark and kraken on the wheel, then scares them off for ${2+l} spins.`},
{id:'galleon',name:'Ghost Galleon',r:4,pay:6,text:l=>`Pays ${25+25*l}% of every other wedge on the wheel, added together.`},
{id:'heart',name:'The Captain’s Heart',r:4,pay:10,text:l=>`Pays ${10*LV[l]}. Doubles your chain, up to ${5+5*l} extra links.`},
{id:'sun',name:'The Black Sun',r:4,pay:10,text:l=>`Pays ${10*LV[l]}. The whole wheel glows for your next ${1+l} spins.`},
{id:'egg',name:'The Kraken’s Egg',r:4,pay:8,text:l=>`Pays ${8*LV[l]}, plus ${LV[l]} for every bite you have taken this voyage, up to 60 bites.`},
{id:'shark',name:'Shark',r:-1,pay:0,text:()=>'Bites a chunk out of your haul and halves your chain.'},
{id:'kraken',name:'Kraken',r:-1,pay:0,text:()=>'Drags your whole haul and chain to the bottom.'}
];
const RARITY={0:'Starter',1:'Common',2:'Uncommon',3:'Rare',4:'Legendary','-1':'Hazard'};
const WD={};WEDGES.forEach(w=>WD[w.id]=w);const hazard=t=>t==='shark'||t==='kraken';

/* Effect keys. Multiply: gain time price need bite slip glow dredge storm. Add: leave link start twin */
const RELICS=[
{id:'ledger',name:'Waterlogged Ledger',desc:'All winnings +30%.',e:{gain:1.3}},
{id:'tooth',name:'Shark’s Tooth',desc:'Sharks bite half as hard.',e:{bite:.5}},
{id:'ink',name:'Jar of Ink',desc:'The kraken leaves 25% more behind.',e:{leave:.25}},
{id:'keel',name:'Splinter of Keel',desc:'The anchor slips 35% less.',e:{slip:.65}},
{id:'oil',name:'Lamp Oil',desc:'Glowing wedges pay 40% more.',e:{glow:1.4}},
{id:'scrip',name:'Company Scrip',desc:'All prices 12% lower.',e:{price:.88}},
{id:'spyglass',name:'Cracked Spyglass',desc:'Dredging costs 30% less.',e:{dredge:.7}},
{id:'knot',name:'Hangman’s Knot',desc:'Every chain starts with 2 links.',e:{start:2}},
{id:'whistle',name:'Bosun’s Whistle',desc:'Spins are 12% faster.',e:{time:.88}},
{id:'bottle',name:'Storm in a Bottle',desc:'Maelstroms come 25% sooner.',e:{need:.75}},
{id:'doubloon',name:'Two Doubloons',desc:'Begin every voyage with two Gold Doubloons.',e:{},gold:2},
{id:'coin2',name:'The Ferryman’s Coin',desc:'+8% chance to pay double.',e:{twin:.08}}
];
const freeLevels=(s,n)=>{const got=[];for(let i=0;i<n;i++){const u=UPGRADES.filter(u=>u.deck<=s.bells&&s.L[u.k]<u.max).sort((a,b)=>price(s,a)-price(s,b))[0];if(!u)break;s.L[u.k]++;got.push(u.name)}return got};
const give=(s,n)=>{const g=n*avgLand(s);s.money+=g;s.total+=g;return g};
const boon=(s,name,e,left)=>s.boons.push({name,e,left});
// msg functions return text; {m} is replaced with money
const BOTTLES=[
{id:'letter',name:'A Love Letter, Never Sent',text:'The ink still runs. So does she.',a:['Read it','Winnings doubled',s=>{boon(s,'Love letter',{gain:2},15);return 'She writes beautifully, for the dead.'},{i:'heart',dur:'For 15 spins',c:'red'}],b:['Sell it','20 spins of pay',s=>({t:'Paid in wet notes.',g:give(s,20)}),{i:'gold',dur:'At once',c:'gold'}]},
{id:'helmet',name:'A Diver’s Helmet',text:'Something inside is knocking.',a:['Knock back','Even odds: 50 spins of pay',(s,r)=>r()<.5?{t:'He pays for the company.',g:give(s,50)}:(s.money*=.8,'He was not alone in there.'),{i:'twin',dur:'At once',c:'red',bad:'Or lose a fifth of your purse'}],b:['Let him sleep','Nothing can bite you',s=>{s.safe+=6;return 'The water goes quiet around you.'},{i:'siren',dur:'For 6 spins',c:'sea'}]},
{id:'flask',name:'The Captain’s Flask',text:'Still warm. That is the worrying part.',a:['Drink','Spins 35% faster',s=>{boon(s,'Captain’s flask',{time:.65},25);return 'It tastes of lightning.'},{i:'grease',dur:'For 25 spins',c:'sea'}],b:['Pour it out','Winnings +40%',s=>{boon(s,'Libation',{gain:1.4},25);return 'The sea is grateful.'},{i:'tide',dur:'For 25 spins',c:'gold'}]},
{id:'chart',name:'A Chart With No Land',text:'Every line on it leads down.',a:['Follow it','One free dredge',s=>{s.freeDredge++;return 'There is something under the wreck.'},{i:'dredge',dur:'At once',c:'sea'}],b:['Burn it','Two free upgrades',s=>{const g=freeLevels(s,2);return g.length?'The ash spells: '+g.join(', ')+'.':'It burns to nothing.'},{i:'chest',dur:'At once',c:'red'}]},
{id:'tooth',name:'A Tooth The Size Of A Hand',text:'It is still looking for the rest of its mouth.',a:['Wear it','Sharks only nibble',s=>{boon(s,'Tooth charm',{bite:.2},25);return 'They take you for family.'},{i:'cage',dur:'For 25 spins',c:'sea'}],b:['Throw it back','18 spins of pay',s=>({t:'The sea tips you.',g:give(s,18)}),{i:'gold',dur:'At once',c:'gold'}]},
{id:'rust',name:'A Bottle of Rust',kind:'curse',text:'It breaks in your hand. The axle drinks every drop.',a:['Wipe your hands','Nothing. You found the bad one',s=>{s.boons.push({name:'Rusted axle',e:{time:1.6},left:-1,secs:10});return 'The wheel groans and drags.'},{i:'rust',dur:'For 10 seconds',c:'red',bad:'The wheel turns 60% slower'}]},
{id:'musicbox',name:'A Child’s Music Box',text:'It plays a song you almost remember.',a:['Wind it','Glowing wedges pay double',s=>{boon(s,'Music box',{glow:2},25);return 'Lights gather to listen.'},{i:'glow',dur:'For 25 spins',c:'sea'}],b:['Smash it','22 spins of pay',s=>({t:'There were coins inside. And a tooth.',g:give(s,22)}),{i:'gold',dur:'At once',c:'gold'}]},
{id:'cat',name:'The Ship’s Cat',text:'Dry fur. Forty years underwater. She is hungry.',a:['Feed her','Winnings +15%',s=>{s.money*=.9;boon(s,'The ship’s cat',{gain:1.15},-1);return 'She has decided you live here now.'},{i:'silver',dur:'All voyage',c:'sea',bad:'Costs a tenth of your purse'}],b:['Shoo','12 spins of pay',s=>({t:'She leaves you a gift anyway.',g:give(s,12)}),{i:'gold',dur:'At once',c:'gold'}]},
{id:'contract',name:'A Blank Contract',text:'Blank, except for your signature.',a:['Honour it','Winnings +35%',s=>{boon(s,'Blank contract',{gain:1.35,price:1.2},-1);return 'You always knew the terms.'},{i:'crown',dur:'All voyage',c:'red',bad:'Prices +20%'}],b:['Tear it up','20 spins of pay',s=>({t:'The pieces are worth something.',g:give(s,20)}),{i:'gold',dur:'At once',c:'gold'}]},
{id:'key',name:'A Rusted Key',text:'It turns in the water, in no lock at all.',a:['Turn it','A random wedge gains a star',(s,r)=>{const c=s.wheel.filter(w=>!hazard(w.t)&&w.t!=='coin'&&w.l<3);if(!c.length){boon(s,'Rusted key',{gain:1.3},25);return 'It opens your luck instead.'}const w=c[r()*c.length|0];w.l++;return WD[w.t].name+' grows stronger.'},{i:'wheel',dur:'At once',c:'sea'}],b:['Pocket it','Upgrades 25% cheaper',s=>{boon(s,'Rusted key',{price:.75},30);return 'Doors open. Shutters too.'},{i:'scrip',dur:'For 30 spins',c:'gold'}]},
{id:'mirror',name:'A Hand Mirror',text:'Your reflection is already drowned.',a:['Look closer','Your worst coin copies your best wedge',s=>{const i=s.wheel.findIndex(w=>w.t==='coin');const b=s.wheel.map((w,j)=>[flat(s,j),j]).filter(x=>!hazard(s.wheel[x[1]].t)).sort((a,b)=>b[0]-a[0])[0];if(i<0)return {t:'Nothing left to replace. It pays you off.',g:give(s,20)};s.wheel[i]={...s.wheel[b[1]],g:0,l:1};return 'Now there are two of them.'},{i:'mirror',dur:'At once',c:'sea'}],b:['Cover it','Nothing can bite you',s=>{s.safe+=6;return 'What cannot see you cannot bite you.'},{i:'siren',dur:'For 6 spins',c:'sea'}]},
{id:'idol',name:'The Drowned King’s Gold',kind:'grand',text:'He was buried with all of it. He has no use for it now.',a:['Take it all','80 spins of pay, and a Brass Coin turns into a two-star Gold Doubloon',s=>{const i=s.wheel.findIndex(w=>w.t==='coin');if(i>=0)s.wheel[i]={t:'gold',l:2,g:0};return{t:'It is still warm.',g:give(s,80)}},{i:'idol',dur:'At once',c:'gold'}]}
];
const sources=s=>[...s.relics.map(id=>byId(RELICS,id)),...s.boons].filter(x=>x&&x.e);
const mul=(s,k)=>sources(s).reduce((a,x)=>a*(x.e[k]===undefined?1:x.e[k]),1),add=(s,k)=>sources(s).reduce((a,x)=>a+(x.e[k]||0),0);

const BASIC=['coin','silver','shark','kraken'];
const START=['coin','silver','coin','shark','coin','coin','silver','coin','coin','kraken','coin','coin'];
function newRun(voyage,relics){
 const s={voyage:Math.max(1,voyage|0),relics:[...(relics||[])],money:0,total:0,spins:0,time:0,haul:0,chain:0,bells:0,L:{},wheel:START.map(t=>({t,l:1,g:0})),storm:0,rum:0,safe:0,blaze:0,legend:0,dry:0,calm:[],boons:[],sinceBottle:0,dredges:0,freeDredge:0,mercy:0,
  best:0,bestChain:0,banks:0,storms:0,sweeps:0,eaten:0,anchors:0,bottles:0,glows:0,duelsLost:0,ach:[],recent:[]};
 UPGRADES.forEach(u=>s.L[u.k]=0);
 relics&&relics.forEach(id=>{const r=byId(RELICS,id);for(let i=0;i<(r&&r.gold||0);i++){const j=s.wheel.findIndex(w=>w.t==='coin');if(j>=0)s.wheel[j].t='gold'}});
 if(s.voyage>1)addHazard(s);
 s.chain=add(s,'start');return s}
const nice=n=>{const p=10**Math.max(0,Math.floor(Math.log10(n))-1);return Math.max(1,Math.round(n/p)*p)};
const price=(s,u)=>nice(2*u.cost*u.grow**s.L[u.k]*PRICE**(s.voyage-1)*mul(s,'price'));
const open=(s,u)=>u.deck<=s.bells;
const canBuy=(s,u)=>open(s,u)&&s.L[u.k]<u.max&&s.money>=price(s,u);
const progress=s=>s.bells/BELLS;
const TOLL=[45,450,4200,38e3,33e4,14e5,68e5];
const toll=s=>s.bells>=BELLS?Infinity:nice(TOLL[s.bells]*PRICE**(s.voyage-1));
const dredgePrice=s=>s.freeDredge?0:nice(9*1.62**s.dredges*PRICE**(s.voyage-1)*(1-.08*s.L.net)*mul(s,'dredge')*mul(s,'price'));

// money
const coin=s=>.12*(1+s.L.wages)*(1+.5*s.L.abyss)*(1+.3*s.L.brine)*(1+.4*s.L.tide)*(1+.6*s.L.trench)*(1+.04*s.ach.length)*mul(s,'gain')*INCOME**(s.voyage-1);
const chainX=(s,c=s.chain)=>1+Math.min(c,25)*(.15+.05*s.L.fools);
const biteShare=s=>clamp((.5-.07*s.L.cage)*mul(s,'bite'),0,1),krakenShare=s=>clamp(1-.12*s.L.bribe-add(s,'leave'),.1,1);
const twinChance=s=>clamp(.05*s.L.twin+add(s,'twin'),0,.75),glowX=s=>(3+s.L.glow)*mul(s,'glow'),glow2X=s=>(2+s.L.glow2)*mul(s,'glow');
const pegPay=s=>.04*s.L.peg*coin(s);
const at=(s,i)=>s.wheel[(i%N+N)%N];
// flat coins a wedge pays, before chain and multipliers
function flat(s,i,deep=0){const w=at(s,i),d=WD[w.t],k=LV[w.l];if(hazard(w.t))return 0;let v=d.pay*k;
 if(w.t==='pearl'||w.t==='coral')v+=w.g;
 else if(w.t==='jelly')v*=s.wheel.filter(x=>x.t==='jelly').length;
 else if(w.t==='compass')v=1.5*k*new Set(s.wheel.filter(x=>!hazard(x.t)).map(x=>x.t)).size;
 else if(w.t==='crown'&&s.chain>=6)v*=5;
 else if(w.t==='trident')v*=Math.max(1,s.wheel.filter(x=>hazard(x.t)).length);
 else if(deep<2&&w.t==='nautilus'){let q=0;for(let j=1;j<N;j++)q=Math.max(q,flat(s,i+j,deep+1));v=Math.max(v,q*(.5+.5*w.l))}
 else if(w.t==='egg')v+=k*Math.min(60,s.eaten);
 else if(deep<2&&w.t==='galleon'){let q=0;for(let j=1;j<N;j++)q+=flat(s,i+j,deep+1);v=Math.max(v,q*(.25+.25*w.l))}
 else if(deep<2&&w.t==='shell')v=Math.max(1,(flat(s,i-1,deep+1)+flat(s,i+1,deep+1))*(1+.5*(w.l-1)));
 else if(deep<2&&w.t==='mirror')v=Math.max(1,flat(s,i+6,deep+1)*(1+.5*w.l));
 for(const j of[-1,1]){const n=at(s,i+j);if(n.t==='figure')v*=1+n.l}
 return v}
const avgFlat=s=>s.wheel.reduce((a,w,i)=>a+flat(s,i),0)/N;
const avgLand=s=>avgFlat(s)*coin(s)*chainX(s,3);
const RING=[1,1.5,1,2,1,1.5,1,3];
const ringX=(s,i)=>1+(RING[(i%8+8)%8]-1)*(1+.3*s.L.rose);
const hands=s=>s.L.hand3?[4,8]:s.L.hand2?[4]:[];
const spinTime=s=>Math.max(.95,2.7*.92**s.L.grease*.94**s.L.silk*mul(s,'time'));
const slip=s=>1.1*.76**s.L.chainup*mul(s,'slip'); // wedges, either way
const stormNeed=s=>Math.max(6,Math.round((24-2*s.L.glass)*mul(s,'need')));
const stormLen=s=>7+.8*s.L.eye;
const danger=s=>s.safe>0?0:s.wheel.filter((w,i)=>hazard(w.t)&&!calmed(s,i)).length/N;
const calmed=(s,i)=>s.calm.some(c=>c.i===(i%N+N)%N&&c.n>0);
const glowSpot=(s,rng=Math.random,not=-1)=>{const c=s.wheel.map((w,i)=>i).filter(i=>i!==not&&!hazard(s.wheel[i].t));return c.length?c[rng()*c.length|0]:-1};

// one landing. Everything won goes to the haul, never straight to the purse.
function land(s,i,o={}){const rng=o.rng||Math.random,w=at(s,i),r={i,t:w.t,gain:0,lost:0,extra:[],glow:false,twin:false,ring:1,notes:[],parts:[]};
 s.spins++;s.sinceBottle++;s.recent=[...s.recent.slice(-7),w.t];
 const coral=s.wheel.filter(x=>x.t==='coral');
 if(hazard(w.t)){
  if(s.safe>0||calmed(s,i)){r.safe=true}
  else{const share=w.t==='shark'?biteShare(s):krakenShare(s);r.lost=s.haul*share;s.haul-=r.lost;if(r.lost>0)s.eaten++;r.chainLost=s.chain;s.chain=w.t==='shark'?Math.floor(s.chain/2):Math.min(s.chain,add(s,'start'));s.rum=0}
 }else{
  let v=flat(s,i);r.ring=s.L.ring&&o.ring!=null?ringX(s,o.ring):1;
  const x=coin(s)*chainX(s)*r.ring*(s.rum||1);r.base=v*coin(s);if(s.chain>0)r.parts.push(['chain',chainX(s)]);if(r.ring>1)r.parts.push(['ring',r.ring]);if(s.rum>1)r.parts.push(['rum',s.rum]);s.rum=0;
  r.glow2=o.glow2===i&&!(s.blaze>0);r.glow=o.glow===i||s.blaze>0||r.glow2;if(r.glow){r.glowX=r.glow2?glow2X(s):glowX(s);v*=r.glowX;s.glows++;r.parts.push(['glow',r.glowX])}
  r.twin=rng()<twinChance(s);if(r.twin){v*=2;r.parts.push(['two-faced',2])}
  r.gain=v*x;
  for(const h of hands(s)){const g=.6*flat(s,i+h)*x;if(g>0){r.extra.push({i:(i+h)%N,gain:g});r.gain+=g}}
  s.haul+=r.gain;s.chain++;
  if(w.t==='chest'){const g=s.haul*(.1+.15*w.l);s.haul+=g;r.gain+=g;r.notes.push(`Haul +${10+15*w.l}%`)}
  if(w.t==='moon'){const g=s.haul*(.5+.5*w.l);s.haul+=g;r.gain+=g;r.notes.push(`Haul ×${1.5+.5*w.l}`)}
  if(w.t==='crab'){const g=s.haul*(.05+.1*w.l);s.haul-=g;s.money+=g;s.total+=g;r.kept=g}
  if(w.t==='pearl')w.g+=LV[w.l];if(w.t==='coral')w.g=-LV[w.l];
  if(w.t==='rum'){s.rum=2+w.l;r.notes.push(`Next landing ×${s.rum}`)}
  if(w.t==='lantern'){s.chain+=1+w.l;r.notes.push(`Chain +${2+w.l}`)}
  if(w.t==='heart'){const g=Math.min(s.chain,5+5*w.l);s.chain+=g;r.notes.push(`Chain +${g}`)}
  if(w.t==='sun'){s.blaze=w.l+2;r.notes.push('The whole wheel ignites')}
  if(w.t==='trident'){s.safe=Math.max(s.safe,w.l+3);r.notes.push(`Teeth flee for ${w.l+2} spins`)}
  if(w.t==='galleon')r.notes.push('Every wedge pays tribute');
  if(w.t==='siren'){s.safe+=w.l+2;r.notes.push(`Safe for ${w.l+1} spins`)}
  if(w.t==='bell'&&s.L.baro){s.storm+=stormNeed(s)*(.1+.1*w.l);r.notes.push('The glass falls')}
  if(w.t==='keg'){s.chain=0;r.notes.push('Chain destroyed')}
  if(w.t==='hook'){let j=-1;for(let d=1;d<=6&&j<0;d++)for(const q of[i+d,i-d])if(j<0&&at(s,q).t==='shark'&&!calmed(s,q))j=(q%N+N)%N;if(j>=0){s.calm.push({i:j,n:4+3*w.l});r.calm=j;r.notes.push('A shark flees')}}
  if(s.L.baro)s.storm++;
 }
 coral.forEach(x=>x.g+=LV[x.l]);if(s.safe>0)s.safe--;if(s.blaze>0)s.blaze--;s.calm=s.calm.filter(c=>--c.n>0);
 s.bestChain=Math.max(s.bestChain,s.chain);
 r.ended=[];s.boons=s.boons.filter(b=>{if(b.left<0||--b.left>0)return true;r.ended.push(b.name);return false});
 return r}
function bank(s){const g=s.haul;if(!(g>0))return 0;s.money+=g;s.total+=g;s.haul=0;s.best=Math.max(s.best,g);s.banks++;s.lastChain=s.chain;s.chain=Math.max(add(s,'start'),Math.floor(s.chain*.1*s.L.hull));return g}
// Is one more spin worth it, on average?
function pressOn(s){const n=s.wheel.reduce((a,w)=>{const bad=!hazard(w.t)||s.safe>0?0:w.t==='shark'?biteShare(s):krakenShare(s);a.loss+=bad*s.haul/N;return a},{loss:0});return avgFlat(s)*coin(s)*chainX(s)>n.loss}
const stormReady=s=>s.L.baro&&s.storm>=stormNeed(s);
// during a Maelstrom a struck wedge pays double, into the haul
function strike(s,i){const g=2*flat(s,i)*coin(s)*chainX(s);s.haul+=g;return g}

// dredging: draft one of three wedges, then set it into the wheel
const rarityW=(s,r,rich=0)=>r===1?10:r===2?5+1.5*s.L.net+5*rich:r===4?.12+.08*s.L.net+.03*s.dry+.5*rich:.8+.6*s.L.net+3*rich;
function odds(s){const o={},p=WEDGES.filter(w=>w.r>0&&(w.r<4||s.bells>=2)&&(w.id!=='bell'||s.L.baro)),t=p.reduce((a,w)=>a+rarityW(s,w.r),0);for(const r of[1,2,3,4])o[r]=p.filter(w=>w.r===r).reduce((a,w)=>a+rarityW(s,r),0)/t;return o}
function draft(s,rng=Math.random,rich=0){const out=[],pool=WEDGES.filter(w=>w.r>0&&(w.r<4||s.bells>=2));
 if(s.legend>0){s.legend--;const c=pool.filter(w=>w.r===4),n=c.filter(w=>!s.wheel.some(x=>x.t===w.id)),q=n.length?n:c;if(q.length)out.push({t:q[rng()*q.length|0].id,l:1,g:0})}
 const wt=w=>rarityW(s,w.r,rich);
 while(out.length<3){const c=pool.filter(w=>!out.some(o=>o.t===w.id)&&(w.id!=='bell'||s.L.baro));let r=rng()*c.reduce((a,w)=>a+wt(w),0),w=c[0];for(w of c)if((r-=wt(w))<0)break;
  out.push({t:w.id,l:w.r<4&&rng()<.04+.03*s.bells+.1*rich?2:1,g:0})}
 s.dry=out.some(o=>WD[o.t].r===4)?0:s.dry+1;return out}
const canPlace=(s,i,w)=>{const c=at(s,i);return !hazard(c.t)&&!(c.t===w.t&&c.l>=3)};
function place(s,i,w){const c=at(s,i);if(!canPlace(s,i,w))return null;const merged=c.t===w.t;s.wheel[i]=merged?{t:c.t,l:Math.min(3,Math.max(c.l,w.l)+1),g:c.g}:{...w};return merged?'merged':'set'}
function payDredge(s){const p=dredgePrice(s);if(s.money<p)return false;if(s.freeDredge)s.freeDredge--;else{s.money-=p;s.dredges++}return true}
function addHazard(s){let b=-1,v=1e99;s.wheel.forEach((w,i)=>{if(hazard(w.t)||hazard(at(s,i-1).t)||hazard(at(s,i+1).t))return;const f=flat(s,i)*(w.l>1?9:1);if(f<v){v=f;b=i}});if(b>=0)s.wheel[b]={t:'shark',l:1,g:0};return b}

// the Captain's duels: land `need` marks in `spins` spins
const CURSES={
calm:['Calm Waters','No tricks. He is only watching.'],
ink:['Ink Cloud','He clouds the wheel while it turns.'],
under:['Undertow','The wheel turns back on itself.'],
drift:['Drifting Marks','The marks crawl while you aim.'],
gale:['Gale','A faster wheel and a loose anchor.'],
spot:['Black Spot','Land on a black spot and lose a mark.'],
all:['The Captain’s Own','Every trick he has, one after another.']};
const DUELS=[['calm',5,2,5],['ink',5,3,6],['under',5,3,6],['drift',5,3,6],['gale',5,3,6],['spot',5,3,6],['all',5,4,8]];
const duelSpec=s=>{const [curse,marks,need,spins]=DUELS[Math.min(s.bells,6)];return{curse,name:CURSES[curse][0],desc:CURSES[curse][1],marks:Math.min(8,marks+s.mercy),need,spins}};
const drawMarks=(n,spots,rng=Math.random)=>{const a=[...Array(N).keys()];for(let i=N-1;i>0;i--){const j=rng()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return{marks:a.slice(0,n),spots:a.slice(n,n+(spots?2:0))}};
function duelWon(s){s.bells++;s.mercy=0;s.freeDredge++;if(s.bells===4||s.bells===6)s.legend=1;return s.bells===3||s.bells===5?addHazard(s):-1}
function duelLost(s,paid){s.mercy++;s.duelsLost++;s.money+=paid/2}

const bottleDue=s=>s.sinceBottle>=30;
const drawBottle=(s,rng=Math.random)=>{const c=BOTTLES.filter(b=>!(s.drunk||[]).includes(b.id)),p=c.length?c:BOTTLES;if(!c.length)s.drunk=[];const b=p[rng()*p.length|0];s.drunk=[...(s.drunk||[]),b.id];return b};
const offline=(s,sec)=>s.L.crew?.2*clamp(sec||0,0,14400)*avgLand(s)/(spinTime(s)+.5):0;
const drawRelics=(s,rng=Math.random)=>{const p=RELICS.filter(m=>!s.relics.includes(m.id)),o=[];while(o.length<3&&p.length)o.push(p.splice(rng()*p.length|0,1)[0]);return o};
const VOYAGES=['The Drowned Floor','The Midnight Zone','The Abyssal Plain','The Hadal Gate','The Blind Trench','The Maw'];
const roman=n=>[[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']].reduce((o,[v,r])=>{while(n>=v){o+=r;n-=v}return o},'');
const voyageName=n=>VOYAGES[n-1]||'The Maw '+roman(n-5);
const fathoms=s=>Math.round(6666*(1-s.bells/BELLS));

const ACH=[
['first','Sea Legs','Spin the wheel once.',s=>s.spins>0],
['hundred','Deckhand','Spin 100 times.',s=>s.spins>=100],
['four','Able Seaman','Spin 400 times.',s=>s.spins>=400],
['nine','Old Salt','Spin 900 times.',s=>s.spins>=900],
['chain8','Unbroken','Build a chain of 8.',s=>s.bestChain>=8],
['chain15','Nerves of Kelp','Build a chain of 15.',s=>s.bestChain>=15],
['chain25','The Long Chain','Build a chain of 25.',s=>s.bestChain>=25],
['bitten','Chum','Lose part of a haul to the wheel.',s=>s.eaten>=1],
['bitten20','Regular Feeding','Lose 20 hauls to the wheel.',s=>s.eaten>=20],
['bank50','Safe Harbour','Bank 50 hauls.',s=>s.banks>=50],
['k1','Small Fortune','Win $1,000 in one voyage.',s=>s.total>=1e3],
['k100','Shipping Magnate','Win $100,000 in one voyage.',s=>s.total>=1e5],
['m10','Titanic Wealth','Win $10,000,000 in one voyage.',s=>s.total>=1e7],
['whale','White Whale','Bank $1,000,000 in a single haul.',s=>s.best>=1e6],
['glow25','Moth','Land 25 glowing wedges.',s=>s.glows>=25],
['anchor100','Dead Stop','Drop the anchor 100 times.',s=>s.anchors>=100],
['storm1','Storm Chaser','Ride out a Maelstrom.',s=>s.storms>=1],
['storm12','Stormborn','Ride out 12 Maelstroms.',s=>s.storms>=12],
['sweep','Clean Sweep','Strike every wedge in one Maelstrom.',s=>s.sweeps>=1],
['merge','Shipwright','Raise a wedge to level 3.',s=>s.wheel.some(w=>w.l>=3)],
['legend','Myth Made Wood','Set a legendary wedge in your wheel.',s=>s.wheel.some(w=>WD[w.t].r===4)],
['nocoin','No Small Change','Leave no Brass Coins on the wheel.',s=>!s.wheel.some(w=>w.t==='coin')],
['bottle5','Pen Pal','Open 5 bottles.',s=>s.bottles>=5],
['bell4','Halfway Up','Ring four bells in one voyage.',s=>s.bells>=4],
['deeper','Second Voyage','Go down again.',s=>s.voyage>=2]
].map(([id,name,desc,test])=>({id,name,desc,test}));

const LINES={
greet:['Welcome aboard. Mind the water. It minds you.','You came down the stairs. They all do.','My ship. My wheel. Your breath.','Nobody has left since the band drowned. Listen, they still play.'],
idle:['The wheel rusts when you stare at it.','I can wait. I have been waiting since 1929.','Tick, tick. That is only your ears giving in.','The deep is patient. I am worse.','Are you praying? Nobody down here answers.'],
win:['Keep it close. Things can smell it.','Shiny. I used to like shiny.','Lucky. It will not keep.','That was mine, you know.','Go on. One more. What is the harm?'],
push:['Greedy. I like you.','That haul is getting loud.','They can smell how rich you are.','Bank it, coward. Or do not. Please do not.','Look how heavy your pockets are. Heavy things sink.'],
shark:['Just a nibble.','She has had worse. So will you.','He likes you. Mostly the leg.','Half for the house. Fair is fair.'],
kraken:['Down it goes.','She says thank you.','All of it! Look at your face.','That is how I lost my ship, too.'],
bank:['Safe. How dull.','Coward’s money spends the same.','Yes, hide it. I know where you sleep.','You will put it all back on the wheel.'],
buy:['Sold, to the one still breathing.','A fine purchase. Slightly damp.','No refunds below a thousand fathoms.','I took that off a better sailor.'],
storm:['The glass is falling. Hold on to something.','She is waking up!','Now you have annoyed the sea.'],
duel:['You want my bell? Come and take it.','That bell has my name on it.','My wheel. My rules. Spin.','Let us see those hands shake.'],
duelWin:['That bell was load-bearing!','The ship is moving. Stop that.','You feel it? We are rising. I hate rising.','Enjoy the light. It burns.'],
duelLose:['Again. When you can afford it.','The bell stays quiet. So should you.','I barely cheated.','Half back. I am not a monster. I am, but still.'],
bottle:['Something bobbing out there. Leave it.','Ah, post.','That one has been drifting longer than you have lived.'],
legend:['Put that back. Please.','That is not salvage. That is a story.','I looked for that for ninety years.'],
dredge:['Mind what you pull up.','The seabed has a lost property box.','Finders, keepers. Keepers, weepers.'],
broke:['Not with those pockets.','Come back when you are heavier.','I do not take buttons.']};
return{N,BASIC,BELLS,UPGRADES,LEVELS,WEDGES,WD,hazard,RELICS,BOTTLES,CURSES,DUELS,TOLL,VOYAGES,RARITY,LV,RING,odds,glow2X,newRun,price,open,canBuy,progress,toll,dredgePrice,coin,chainX,biteShare,krakenShare,twinChance,glowX,pegPay,flat,avgFlat,avgLand,ringX,hands,spinTime,slip,stormNeed,stormLen,stormReady,strike,danger,calmed,glowSpot,land,bank,pressOn,draft,canPlace,place,payDredge,addHazard,duelSpec,drawMarks,duelWon,duelLost,bottleDue,drawBottle,offline,drawRelics,voyageName,fathoms,ACH,LINES};
})();

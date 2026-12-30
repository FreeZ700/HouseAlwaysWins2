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
['polish','Brass Polish',0,4,1.7,5,l=>`Brass Coins pay +${50*l}%`],
['fools','Chain of Fools',1,40,1.65,8,l=>`+${15+5*l}% per chain link`],
['brine','Brine-Soaked Ledger',1,60,1.55,12,l=>`+${30*l}% winnings`],
['fresh','Fresh Start',1,55,1.7,5,l=>l?`first landing after banking pays ×${1+.5*l}`:'the first landing after banking is nothing special'],
['drift','Current Charts',1,70,1.7,5,l=>`a bottle every ${30-2*l} spins`],
['pouch','Hidden Pocket',1,85,1.65,6,l=>`${3*l}% of every win goes straight to your purse`],
['cage','Shark Cage',1,75,1.8,5,l=>`sharks bite ${50-7*l}%`],
['net','Stronger Net',2,350,1.9,5,l=>`casting costs ${8*l}% less, finds rarer`],
['shoal','Shoal Caller',2,380,1.65,6,l=>`common wedges pay +${20*l}%`],
['stitch','Patched Net',2,440,1.8,5,l=>`${5*l}% more wedges come up with an extra star`],
['horn','The Fog Horn',2,480,1.7,6,l=>l?`every 5th link pays ×${1+.5*l}`:'every link pays the same'],
['salvage','Salvage Rights',1,90,1.7,5,l=>l?`after a bite, next landing pays ×${1+l}`:'a bite is a bite'],
['baro','The Barometer',2,420,1,1,flag('Maelstroms unlocked','no Maelstroms')],
['tasks','The Task Board',2,460,1,1,flag('three tasks at a time, paid in pearls','no tasks')],
['glow','Hungry Glow',2,500,1.75,6,l=>`glowing wedge pays ×${3+l}`],
['hand2','Second Hand',3,3500,1,1,flag('a second pointer pays 60%','one pointer')],
['crew','Ghost Crew',3,4200,1,1,flag('they spin and bank for you [A]','you turn the wheel')],
['bribe','Kraken’s Cut',3,3600,1.8,5,l=>`the kraken leaves you ${12*l}%`],
['tide','High Water',3,4000,1.6,10,l=>`×${(1+.4*l).toFixed(1)} winnings`],
['bellows','Storm Bellows',3,3400,1.65,6,l=>`strikes in a Maelstrom pay +${20*l}%`],
['stars','Star Charts',3,3800,1.65,6,l=>`+${2*l}% winnings for every extra star on the wheel`],
['policy','Lloyd’s Policy',3,3200,1.7,5,l=>`${10*l}% of what a bite takes goes to your purse`],
['reckon','Dead Reckoning',3,3e3,1.7,6,l=>`+${8*l}% pay when you drop the anchor`],
['ring','The Inner Compass',4,38e3,1,1,flag('a multiplier ring turns inside','no inner ring')],
['eye','Eye of the Storm',4,3e4,1.7,6,l=>`Maelstroms last ${(7+.8*l).toFixed(1)}s`],
['glass','Falling Glass',4,34e3,1.7,5,l=>`Maelstrom every ${24-2*l} good spins`],
['hull','Pressure Hull',4,4e4,1.8,5,l=>`banking keeps ${10*l}% of your chain`],
['tithe','Captain’s Tithe',4,32e3,1.7,5,l=>`banking a chain of 8 or more pays +${6*l}%`],
['locker','Chain Locker',4,36e3,1.7,5,l=>`the chain pays up to ${25+3*l} links`],
['interest','Deep Interest',4,42e3,1.75,5,l=>`banking adds ${l}% of your purse, up to the haul itself`],
['twin','Two-Faced Coin',5,2e5,1.6,8,l=>`${5*l}% to pay double`],
['abyss','Abyssal Bullion',5,18e4,1.55,10,l=>`×${(1+.5*l).toFixed(1)} base pay`],
['glow2','Twin Lure',5,2.6e5,1.7,4,l=>l?`a second wedge glows, paying ×${2+l}`:'one glowing wedge'],
['silk','Silk Bearings',5,2e5,1.7,5,l=>`${pc(1-.94**l)}% faster still`],
['luck','Drowned Man’s Luck',5,2.2e5,1.7,5,l=>`${7*l}% of bites miss`],
['barnacle','Golden Barnacles',5,1.9e5,1.65,6,l=>`rare wedges pay +${25*l}%`],
['myth','Myth Bait',5,2.4e5,1.7,5,l=>`legends come up +${40*l}% more often`],
['dare','Daredevil’s Bonus',5,2.1e5,1.65,6,l=>`+${6*l}% winnings for each shark and kraken on the wheel`],
['throne','Sunken Throne',6,1.1e6,1.65,6,l=>`legendary wedges pay +${30*l}%`],
['tenth','Tidal Engine',6,1e6,1.7,5,l=>l?`every 10th spin pays ×${1+l}`:'every spin pays the same'],
['hand3','Third Hand',6,1.5e6,1,1,flag('a third pointer pays 60%','two pointers')],
['rose','Compass Rose',6,8e5,1.65,6,l=>`inner ring +${30*l}% stronger`],
['trench','Trench Gold',6,7e5,1.6,8,l=>`×${(1+.6*l).toFixed(1)} winnings`],
['choir','The Choir Below',6,9e5,1.65,5,l=>`+${8*l}% winnings for every bell rung`]
].map(([k,name,deck,cost,grow,max,fx])=>({k,name,deck,cost,grow,max,fx}));
const LEVELS=UPGRADES.reduce((a,u)=>a+u.max,0);

/* Wedges. pay: flat coins at level 1. LV scales by level. */
const LV=[0,1,2.5,6];
// once something has scared the teeth off, nothing can scare them again for this many spins
const HUSH=14;
const WEDGES=[
{id:'coin',name:'Brass Coin',r:0,pay:1,text:()=>'Pays 1 coin.'},
{id:'silver',name:'Silver Fish',r:1,pay:4,text:l=>`Pays ${4*LV[l]} coins.`},
{id:'pearl',name:'Black Pearl',r:1,pay:2,text:l=>`Pays ${2*LV[l]}, and ${LV[l]} more every time you land it.`},
{id:'coral',name:'Blood Coral',r:1,pay:1,text:l=>`Grows by ${LV[l]} every spin. Landing it harvests the lot.`},
{id:'jelly',name:'Jellyfish',r:1,pay:3,text:l=>`Pays ${3*LV[l]} for every jellyfish on the wheel.`},
{id:'rum',name:'Captain’s Rum',r:1,pay:2,text:l=>`Pays ${2*LV[l]}. Your next landing pays ×${2+l}.`},
{id:'hook',name:'Harpoon',r:1,pay:3,text:l=>`Pays ${3*LV[l]}. Drives one shark off for ${3+3*l} spins.`},
{id:'crab',name:'Hermit Crab',r:1,pay:2,text:l=>`Pays ${2*LV[l]}. Carries ${5+10*l}% of your haul to your purse, and your chain keeps going.`},
{id:'urchin',name:'Sea Urchin',r:1,pay:7,text:l=>`Pays ${7*LV[l]}, but its spines cut one link from your chain.`},
{id:'starfish',name:'Starfish',r:1,pay:2,text:l=>`Pays ${2*LV[l]}. Pays ×5 on every fifth spin.`},
{id:'turtle',name:'Old Turtle',r:1,pay:2,text:l=>`Pays ${2*LV[l]}, and ${2*LV[l]} more for every bell you have rung.`},
{id:'sponge',name:'Sea Sponge',r:1,pay:3,text:l=>`Pays ${3*LV[l]}. Soaks up ${15+15*l}% of the next bite.`},
{id:'anemone',name:'Sea Anemone',r:1,pay:4,text:l=>`Pays ${4*LV[l]}. Pays ×3 while your chain is 2 or shorter.`},
{id:'gull',name:'Storm Gull',r:1,pay:1.5,text:l=>`Pays ${1.5*LV[l]} for every common wedge on the wheel.`},
{id:'kelp',name:'Kelp Rope',r:1,pay:1,text:l=>`Pays ${LV[l]} for every link in your chain, up to 12 links.`},
{id:'puffer',name:'Pufferfish',r:1,pay:4,text:l=>`Pays ${4*LV[l]}. Pays ×4 on the first landing after a bite.`},
{id:'mpurse',name:'Mermaid’s Purse',r:1,pay:3,text:l=>`Pays ${3*LV[l]}. One landing in five it opens and pays ×8.`},
{id:'shell',name:'Echo Shell',r:2,pay:1,text:l=>`Pays what both neighbours pay${l>1?`, ×${1+.5*(l-1)}`:''}.`},
{id:'gold',name:'Gold Doubloon',r:2,pay:9,text:l=>`Pays ${9*LV[l]} coins.`},
{id:'lantern',name:'Storm Lantern',r:2,pay:3,text:l=>`Pays ${3*LV[l]}. Adds ${1+l} extra links to your chain.`},
{id:'chest',name:'Sunken Chest',r:2,pay:3,text:l=>`Swells your haul by ${10+15*l}%.`},
{id:'compass',name:'Lost Compass',r:2,pay:1,text:l=>`Pays ${1.5*LV[l]} for each different wedge on the wheel.`},
{id:'siren',name:'Siren',r:2,pay:3,text:l=>`Pays ${3*LV[l]}. Nothing can bite you for ${l+1} spins. After her song, teeth ignore every song for ${HUSH} spins.`},
{id:'mirror',name:'Drowned Mirror',r:2,pay:1,text:l=>`Copies the wedge opposite, ×${1+.5*l}.`},
{id:'bell',name:'Diving Bell',r:2,pay:3,text:l=>`Pays ${3*LV[l]}. Fills ${10+10*l}% of the Maelstrom.`},
{id:'keg',name:'Powder Keg',r:2,pay:20,text:l=>`Pays ${20*LV[l]}, then blows your chain to nothing.`},
{id:'eel',name:'Electric Eel',r:2,pay:4,text:l=>`Pays ${4*LV[l]}. Shocks both neighbours into paying ${25+25*l}% of their worth too.`},
{id:'dice',name:'Bone Dice',r:2,pay:8,text:l=>`Pays anything from ${1*LV[l]} to ${15*LV[l]}. The house does not say what is fair.`},
{id:'sand',name:'Sandglass',r:2,pay:4,text:l=>`Pays ${4*LV[l]}. The next bottle drifts by ${2+2*l} spins sooner.`},
{id:'cannon',name:'Ship’s Cannon',r:2,pay:5,text:l=>`Pays ${5*LV[l]}. Drives one kraken off for ${2+2*l} spins.`},
{id:'map',name:'Torn Map',r:2,pay:3,text:l=>`Pays ${3*LV[l]}. Every third landing digs up ${45*LV[l]} instead.`},
{id:'seahorse',name:'Seahorse',r:2,pay:5,text:l=>`Pays ${5*LV[l]}. Your next ${1+l} spins take 40% less time.`},
{id:'sword',name:'Swordfish',r:2,pay:3,text:l=>`Pays ${3*LV[l]}, and ${4*LV[l]} more for every shark on the wheel.`},
{id:'drum',name:'War Drum',r:2,pay:3,text:l=>`Pays ${3*LV[l]}, then ${14*LV[l]} on every second landing.`},
{id:'manta',name:'Manta Ray',r:2,pay:3,text:l=>`Pays as much as its better neighbour, ×${1+.5*l}.`},
{id:'light',name:'Lighthouse',r:2,pay:4,text:l=>`Pays ${4*LV[l]}, and ${LV[l]} more per 5 glows landed, up to 100 glows.`},
{id:'octo',name:'Little Octopus',r:2,pay:2.5,text:l=>`Pays ${2.5*LV[l]} for every uncommon wedge on the wheel.`},
{id:'figure',name:'Figurehead',r:3,pay:2,text:l=>`Pays ${2*LV[l]}. Both neighbours always pay ×${1+l}.`},
{id:'crown',name:'Drowned Crown',r:3,pay:6,text:l=>`Pays ${6*LV[l]}. ×5 if your chain is 6 or longer.`},
{id:'moon',name:'Moonstone',r:3,pay:4,text:l=>`Multiplies your whole haul by ${1.5+.5*l}.`},
{id:'nautilus',name:'Golden Nautilus',r:3,pay:4,text:l=>`Pays as much as the best other wedge on the wheel${l>1?`, ×${.5+.5*l}`:''}.`},
{id:'angler',name:'Lantern Jaw',r:3,pay:4,text:l=>`Pays ${4*LV[l]}. It carries its own light, so it always glows.`},
{id:'whale',name:'White Whale',r:3,pay:6,text:l=>`Pays ${6*LV[l]}, plus 2% of your purse, up to ${25*LV[l]} coins.`},
{id:'king',name:'King of Coins',r:3,pay:3,text:l=>`Pays ${3*LV[l]} for every Brass Coin and Gold Doubloon on the wheel.`},
{id:'astro',name:'Brass Astrolabe',r:3,pay:4,text:l=>`Pays ${4*LV[l]} for each rarity on the wheel. Doubled if you have all four.`},
{id:'comb',name:'Mermaid’s Comb',r:3,pay:6,text:l=>`Pays ${6*LV[l]}. Every ${6-l} landings earn a free cast of the net.`},
{id:'roger',name:'Jolly Roger',r:3,pay:6,text:l=>`Pays ${6*LV[l]} for every rare wedge on the wheel.`},
{id:'trident',name:'Poseidon’s Trident',r:4,pay:8,text:l=>`Pays ${8*LV[l]} for every shark and kraken on the wheel, then scares them off for ${2+l} spins, unless they are wise to it.`},
{id:'galleon',name:'Ghost Galleon',r:4,pay:6,text:l=>`Pays ${25+25*l}% of every other wedge on the wheel, added together.`},
{id:'heart',name:'The Captain’s Heart',r:4,pay:10,text:l=>`Pays ${10*LV[l]}. Doubles your chain, up to ${5+5*l} extra links.`},
{id:'sun',name:'The Black Sun',r:4,pay:10,text:l=>`Pays ${10*LV[l]}. The whole wheel glows for your next ${1+l} spins.`},
{id:'egg',name:'The Kraken’s Egg',r:4,pay:8,text:l=>`Pays ${8*LV[l]}, plus ${LV[l]} for every bite you have taken this voyage, up to 60 bites.`},
{id:'wave9',name:'The Ninth Wave',r:4,pay:9,text:l=>`Pays ${9*LV[l]}. Pays ×9 if your chain is 9 or longer.`},
{id:'serpent',name:'The World Serpent',r:4,pay:5,text:l=>`Pays ${5*LV[l]} for every wedge with more than one star, and 10 more by itself.`},
{id:'hydra',name:'The Hydra',r:4,pay:8,text:l=>`Pays ${8*LV[l]}, and ${4*LV[l]} more every time you land it. It grows a new head.`},
{id:'jones',name:'Davy Jones’ Key',r:4,pay:10,text:l=>`Pays ${10*LV[l]}. Locks ${25+15*l}% of your haul in your purse, and your chain keeps going.`},
{id:'blood',name:'The Blood Moon',r:4,pay:9,text:l=>`Pays ${9*LV[l]}. All winnings are doubled for your next ${1+l} spins.`},
{id:'shark',name:'Shark',r:-1,pay:0,text:()=>'Bites a chunk out of your haul and halves your chain.'},
{id:'kraken',name:'Kraken',r:-1,pay:0,text:()=>'Drags your whole haul and chain to the bottom.'},
{id:'gulper',name:'Gulper',r:-1,pay:0,text:()=>'Swallows one of your wedges whole and leaves a Brass Coin behind. If you have four good wedges or fewer, it bites your haul like a shark.'}
];
const RARITY={0:'Starter',1:'Common',2:'Uncommon',3:'Rare',4:'Legendary','-1':'Hazard'};
const WD={};WEDGES.forEach(w=>WD[w.id]=w);const hazard=t=>t==='shark'||t==='kraken'||t==='gulper',sharky=t=>t==='shark'||t==='gulper';
// a wedge that cannot pay: teeth, or chained shut by a trade
const dead=w=>hazard(w.t)||!!w.off;

/* Effect keys. Multiply: gain time price need bite slip glow dredge storm. Add: leave link start twin.
 Only curses and trades use: cap (links that count), leak and fee (shares), dark deaf jam still (on or off) */
const RELICS=[
{id:'ledger',name:'Waterlogged Ledger',desc:'All winnings +30%.',e:{gain:1.3}},
{id:'tooth',name:'Shark’s Tooth',desc:'Sharks bite half as hard.',e:{bite:.5}},
{id:'ink',name:'Jar of Ink',desc:'The kraken leaves 25% more behind.',e:{leave:.25}},
{id:'keel',name:'Splinter of Keel',desc:'The anchor slips 35% less.',e:{slip:.65}},
{id:'oil',name:'Lamp Oil',desc:'Glowing wedges pay 40% more.',e:{glow:1.4}},
{id:'scrip',name:'Company Scrip',desc:'All prices 12% lower.',e:{price:.88}},
{id:'spyglass',name:'Cracked Spyglass',desc:'Casting the net costs 30% less.',e:{dredge:.7}},
{id:'knot',name:'Hangman’s Knot',desc:'Every chain starts with 2 links.',e:{start:2}},
{id:'whistle',name:'Bosun’s Whistle',desc:'Spins are 12% faster.',e:{time:.88}},
{id:'bottle',name:'Storm in a Bottle',desc:'Maelstroms come 25% sooner.',e:{need:.75}},
{id:'doubloon',name:'Two Doubloons',desc:'Begin every voyage with two Gold Doubloons.',e:{},gold:2},
{id:'coin2',name:'The Ferryman’s Coin',desc:'+8% chance to pay double.',e:{twin:.08}}
];
/* The Kraken's Favour. Permanent gifts, bought with pearls, one arm at a time from the root to the tip.
 e works like a relic. Everything else is read with has(id). */
const ARMS=[
{id:'greed',name:'The Greedy Arm',say:'She likes a heavy purse. It sinks better.',n:[
 ['greed1','Loose Change','All winnings +15%.',5,{gain:1.15}],['greed2','Heavy Pockets','All winnings +20%.',9,{gain:1.2}],['greed3','Her Private Hoard','All winnings +35%.',18,{gain:1.35}]]},
{id:'grip',name:'The Steady Arm',say:'Hold still. Stiller than that.',n:[
 ['grip1','Dry Hands','The anchor slips 10% less.',3,{slip:.9}],['grip2','Barnacled Rope','The anchor slips 15% less.',6,{slip:.85}],['grip3','Dead Stop','The anchor slips 20% less.',11,{slip:.8}]]},
{id:'mercy',name:'The Gentle Arm',say:'She can be gentle. It surprises her too.',n:[
 ['mercy1','A Light Touch','Every chain starts with 1 link.',3,{start:1}],['mercy2','She Knows You Now','Nothing can bite you for 8 spins after every bell.',6],['mercy3','Fed and Sleepy','The kraken leaves 10% more of your haul.',11,{leave:.1}]]},
{id:'teeth',name:'The Biting Arm',say:'Sharks are only snacks with opinions.',n:[
 ['teeth1','Shark Repellent','Sharks bite 2% less.',3,{bite:.98}],['teeth2','Old Scars','Sharks bite 5% less.',6,{bite:.95}],['teeth3','Shark Supper','Every fifth bite misses you.',11]]},
{id:'tide',name:'The Restless Arm',say:'Eight arms, and she is always bored.',n:[
 ['tide1','Quick Current','Spins are 5% faster.',3,{time:.95}],['tide2','Riptide','Spins are 7% faster.',6,{time:.93}],['tide3','Head Start','Every voyage starts with 5 free upgrades.',11]]},
{id:'nets',name:'The Searching Arm',say:'She knows where everything fell.',n:[
 ['nets1','Good Knots','Casting the net costs 5% less.',3,{dredge:.95}],['nets2','First Cast Free','Every voyage starts with two free casts of the net.',6],['nets3','A Wider Net','The net brings up four wedges to choose from, not three.',11]]},
{id:'storm',name:'The Stormy Arm',say:'The weather is mostly her.',n:[
 ['storm1','Low Pressure','Maelstroms come 10% sooner.',3,{need:.9}],['storm2','Eye Wide Open','Maelstroms last 2 seconds longer.',6],['storm3','Thunderstruck','Wedges you strike in a Maelstrom pay ×2.5, not ×2.',11]]},
{id:'bells',name:'The Ringing Arm',say:'She has never liked his bells. Take them.',n:[
 ['bells1','Cheap Rope','Every bell costs 10% less.',4],['bells2','One More Spin','One extra spin in every duel.',7],['bells3','Her Mark','One extra gold mark on the wheel in every duel.',20]]}
].map(a=>({...a,n:a.n.map(([id,name,text,cost,e])=>({id,name,text,cost,e:e||{},arm:a.id}))}));
const GIFTS=ARMS.flatMap(a=>a.n);let gifts=new Set();
const setGifts=l=>{gifts=new Set(l)},has=id=>gifts.has(id),PEARLS=[1,1,2,2,3,3,5];
const giftOpen=(got,id)=>{const n=GIFTS.find(x=>x.id===id),a=ARMS.find(x=>x.id===n.arm).n,i=a.indexOf(n);return !i||got.includes(a[i-1].id)};
const freeLevels=(s,n)=>{const got=[];for(let i=0;i<n;i++){const u=UPGRADES.filter(u=>u.deck<=s.bells&&s.L[u.k]<u.max).sort((a,b)=>price(s,a)-price(s,b))[0];if(!u)break;s.L[u.k]++;got.push(u.name)}return got};
const give=(s,n)=>{const g=n*avgLand(s);s.money+=g;s.total+=g;return g};
const boon=(s,name,e,left,more)=>s.boons.push({name,e,left,max:left,...more});
// what an effect does, in words
const less=(v,a,b)=>v<1?`${pc(1-v)}% ${a}`:`${pc(v-1)}% ${b}`;
const FX={gain:v=>v<1?`Winnings −${pc(1-v)}%`:v===2?'Winnings doubled':`Winnings +${pc(v-1)}%`,time:v=>v<1?`Spins ${pc(1-v)}% faster`:`Spins take ${pc(v-1)}% longer`,price:v=>`Everything costs ${less(v,'less','more')}`,bite:v=>`Sharks bite ${less(v,'less','harder')}`,slip:v=>`The anchor slips ${less(v,'less','more')}`,
 glow:v=>v===2?'Glowing wedges pay double':v===.5?'Glowing wedges pay only half':`Glowing wedges pay ${pc(v-1)}% more`,need:v=>`Maelstroms come ${less(v,'sooner','later')}`,dredge:v=>`Casting the net costs ${less(v,'less','more')}`,twin:v=>`+${pc(v)}% chance to pay double`,start:v=>`Every chain starts with ${v} links`,leave:v=>`The kraken leaves ${pc(v)}% more`,
 cap:v=>`Your chain pays no more after ${v} links`,leak:v=>`${pc(v)}% of your haul drips away on every spin`,fee:v=>`Banking costs you ${pc(v)}% of the haul`,dark:()=>'No wedge glows',deaf:()=>'Nothing can scare the teeth away',jam:()=>'The anchor will not drop',still:()=>'Spins no longer feed the Maelstrom'};
const fxText=e=>Object.entries(e||{}).map(([k,v])=>FX[k]?FX[k](v):'').filter(Boolean).join('. ');
// msg functions return text; {m} is replaced with money
const BOTTLES=[
{id:'letter',name:'A Love Letter, Never Sent',text:'The ink still runs. So does she.',a:['Read it','Winnings doubled',s=>{boon(s,'Love letter',{gain:2},15);return 'She writes beautifully, for the dead.'},{i:'heart',dur:'For 15 spins',c:'red'}],b:['Sell it','20 spins of pay',s=>({t:'Paid in wet notes.',g:give(s,20)}),{i:'gold',dur:'At once',c:'gold'}]},
{id:'helmet',name:'A Diver’s Helmet',text:'Something inside is knocking.',a:['Knock back','Even odds: 50 spins of pay',(s,r)=>r()<.5?{t:'He pays for the company.',g:give(s,50)}:(s.money*=.8,'He was not alone in there.'),{i:'twin',dur:'At once',c:'red',bad:'Or lose a fifth of your purse'}],b:['Let him sleep','Nothing can bite you',s=>{s.safe+=6;return 'The water goes quiet around you.'},{i:'siren',dur:'For 6 spins',c:'sea'}]},
{id:'flask',name:'The Captain’s Flask',text:'Still warm. That is the worrying part.',a:['Drink','Spins 35% faster',s=>{boon(s,'Captain’s flask',{time:.65},25);return 'It tastes of lightning.'},{i:'grease',dur:'For 25 spins',c:'sea'}],b:['Pour it out','Winnings +40%',s=>{boon(s,'Libation',{gain:1.4},25);return 'The sea is grateful.'},{i:'tide',dur:'For 25 spins',c:'gold'}]},
{id:'chart',name:'A Chart With No Land',text:'Every line on it leads down.',a:['Follow it','One free cast of the net',s=>{s.freeDredge++;return 'There is something under the wreck.'},{i:'dredge',dur:'At once',c:'sea'}],b:['Burn it','Two free upgrades',s=>{const g=freeLevels(s,2);return g.length?'The ash spells: '+g.join(', ')+'.':'It burns to nothing.'},{i:'chest',dur:'At once',c:'red'}]},
{id:'tooth',name:'A Tooth The Size Of A Hand',text:'It is still looking for the rest of its mouth.',a:['Wear it','Sharks only nibble',s=>{boon(s,'Tooth charm',{bite:.2},25);return 'They take you for family.'},{i:'cage',dur:'For 25 spins',c:'sea'}],b:['Throw it back','18 spins of pay',s=>({t:'The sea tips you.',g:give(s,18)}),{i:'gold',dur:'At once',c:'gold'}]},
{id:'rust',name:'A Bottle of Rust',kind:'curse',text:'It breaks in your hand. The axle drinks every drop.',a:['Wipe your hands','Nothing. You found the bad one',s=>{s.boons.push({name:'Rusted axle',e:{time:1.6},left:-1,secs:10});return 'The wheel groans and drags.'},{i:'rust',dur:'For 10 seconds',c:'red',bad:'The wheel turns 60% slower'}]},
{id:'musicbox',name:'A Child’s Music Box',text:'It plays a song you almost remember.',a:['Wind it','Glowing wedges pay double',s=>{boon(s,'Music box',{glow:2},25);return 'Lights gather to listen.'},{i:'glow',dur:'For 25 spins',c:'sea'}],b:['Smash it','22 spins of pay',s=>({t:'There were coins inside. And a tooth.',g:give(s,22)}),{i:'gold',dur:'At once',c:'gold'}]},
{id:'cat',name:'The Ship’s Cat',text:'Dry fur. Forty years underwater. She is hungry.',a:['Feed her','Winnings +15%',s=>{s.money*=.9;boon(s,'The ship’s cat',{gain:1.15},-1);return 'She has decided you live here now.'},{i:'silver',dur:'All voyage',c:'sea',bad:'Costs a tenth of your purse'}],b:['Shoo','12 spins of pay',s=>({t:'She leaves you a gift anyway.',g:give(s,12)}),{i:'gold',dur:'At once',c:'gold'}]},
{id:'contract',name:'A Blank Contract',text:'Blank, except for your signature.',a:['Honour it','Winnings +35%',s=>{boon(s,'Blank contract',{gain:1.35,price:1.2},-1);return 'You always knew the terms.'},{i:'crown',dur:'All voyage',c:'red',bad:'Prices +20%'}],b:['Tear it up','20 spins of pay',s=>({t:'The pieces are worth something.',g:give(s,20)}),{i:'gold',dur:'At once',c:'gold'}]},
{id:'key',name:'A Rusted Key',text:'It turns in the water, in no lock at all.',a:['Turn it','A random wedge gains a star',(s,r)=>{const c=s.wheel.filter(w=>!hazard(w.t)&&w.t!=='coin'&&w.l<3);if(!c.length){boon(s,'Rusted key',{gain:1.3},25);return 'It opens your luck instead.'}const w=c[r()*c.length|0];w.l++;return WD[w.t].name+' grows stronger.'},{i:'wheel',dur:'At once',c:'sea'}],b:['Pocket it','Upgrades 25% cheaper',s=>{boon(s,'Rusted key',{price:.75},30);return 'Doors open. Shutters too.'},{i:'scrip',dur:'For 30 spins',c:'gold'}]},
{id:'mirror',name:'A Hand Mirror',text:'Your reflection is already drowned.',a:['Look closer','Your worst coin copies your best wedge',s=>{const i=s.wheel.findIndex(w=>w.t==='coin');const b=s.wheel.map((w,j)=>[flat(s,j),j]).filter(x=>!hazard(s.wheel[x[1]].t)).sort((a,b)=>b[0]-a[0])[0];if(i<0)return {t:'Nothing left to replace. It pays you off.',g:give(s,20)};s.wheel[i]={...s.wheel[b[1]],g:0,l:1};return 'Now there are two of them.'},{i:'mirror',dur:'At once',c:'sea'}],b:['Cover it','Nothing can bite you',s=>{s.safe+=6;return 'What cannot see you cannot bite you.'},{i:'siren',dur:'For 6 spins',c:'sea'}]},
{id:'idol',name:'The Drowned King’s Gold',kind:'grand',text:'He was buried with all of it. He has no use for it now.',a:['Take it all','80 spins of pay, and a Brass Coin turns into a two-star Gold Doubloon',s=>{const i=s.wheel.findIndex(w=>w.t==='coin');if(i>=0)s.wheel[i]={t:'gold',l:2,g:0};return{t:'It is still warm.',g:give(s,80)}},{i:'idol',dur:'At once',c:'gold'}]}
];
/* Curses of the deep. After the first Maelstrom a gauge fills with every spin. When it is full you turn over one of three.
 They end by themselves, and a curse you outlast pays HEXPAY spins of pay. */
const HEXEVERY=20,HEXPAY=12;
const HEXES=[
['rime','Barnacled Axle','Forty years of barnacles, all at once.',{time:1.35},8],
['lead','Leaden Purse','Your pockets fill with lead. It looks a lot like gold.',{gain:.75},10],
['salt','Salt Thirst','Everything you want is suddenly dear.',{price:1.3},10],
['chum','Blood in the Water','You are bleeding a little. They have noticed.',{bite:1.5},9],
['slick','Eel Slime','The rope runs through your hands.',{slip:1.7},9],
['black','Black Water','Every lamp on the ship goes out.',{dark:1},10],
['links','Rusted Links','The chain is only as long as its last good link.',{cap:4},9],
['leak','Leaking Hold','You can hear the coins going, one by one.',{leak:.05},9],
['deaf','Deaf Teeth','They have heard every song. They are done listening.',{deaf:1},10],
['jam','Jammed Winch','The anchor hangs there. It is almost funny.',{jam:1},6],
['toll','The Ferryman’s Cut','He rows for nobody for free.',{fee:.15},10],
['calm','The Dead Calm','No wind. No waves. No weather at all.',{still:1},12]
].map(([id,name,say,e,n])=>({id,name,say,e,n,text:fxText(e)}));
const cursed=s=>s.boons.find(b=>b.curse),hexOpen=s=>s.storms>0,hexDue=s=>hexOpen(s)&&!cursed(s)&&s.hex>=HEXEVERY;
const few=(l,n,rng)=>{const p=[...l],o=[];while(o.length<n&&p.length)o.push(p.splice(rng()*p.length|0,1)[0]);return o};
const drawHexes=(s,rng=Math.random)=>{let p=HEXES.filter(h=>!s.hexDone.includes(h.id));if(p.length<3){s.hexDone=[];p=HEXES}return few(p,3,rng)};
function takeHex(s,h){s.hex=0;s.hexDone.push(h.id);boon(s,h.name,h.e,h.n,{curse:h.id})}
// a turned curse can go back in the water for pearls. Every time costs one pearl more, until the voyage ends
const hexCost=s=>1+s.hexRolls;
function rerollHex(s){s.boons=s.boons.filter(b=>!b.curse);s.hex=HEXEVERY;s.hexRolls++}
/* Tasks. The Task Board opens them after bell 2: three at a time, and a finished one makes room for the next.
 of(s) is a counter that only goes up, so a task just remembers where it started. big: one at a time, after three others. */
const JOBS=[
['glow',n=>`Land ${n} glowing wedges`,[6,8,11],s=>s.glows,'glow'],
['spins',n=>`Spin the wheel ${n} times`,[50,70,95],s=>s.spins,'wheel'],
['six',n=>`Bank ${n} chains of 6 or more`,[3,5,7],s=>s.six,'chain'],
['anchor',n=>`Drop the anchor ${n} times`,[30,45,60],s=>s.anchors,'anchor'],
['bottles',n=>`Open ${n} bottles`,[2,2,3],s=>s.bottles,'msg'],
['casts',n=>`Cast the net ${n} times`,[2,3,4],s=>s.casts,'castnet'],
['buy',n=>`Buy ${n} upgrades`,[6,9,13],s=>Object.values(s.L).reduce((a,b)=>a+b,0),'pouch',s=>LEVELS-Object.values(s.L).reduce((a,b)=>a+b,0)>40],
['stars',n=>`Land ${n} wedges with two stars or more`,[8,12,17],s=>s.stars,'starfish',s=>s.wheel.filter(w=>w.l>1).length>1],
['rare',n=>`Land ${n} rare or legendary wedges`,[5,8,11],s=>s.rares,'crown',s=>s.wheel.filter(w=>WD[w.t].r>2).length>1],
['storms',n=>`Ride out ${n} Maelstroms`,[2,3,4],s=>s.storms,'storm',s=>s.L.baro],
['struck',n=>`Strike ${n} wedges in a Maelstrom`,[12,18,26],s=>s.struck,'bellows',s=>s.L.baro],
['hexes',n=>`Outlast ${n} curse${n>1?'s':''}`,[1,2,2],s=>s.lifted,'hex',s=>s.storms>0],
['twelve',n=>`Bank ${n} chains of 12 or more`,[3,4,5],s=>s.twelve,'locker',0,1],
['moths',n=>`Land ${n} glowing wedges`,[25,32,40],s=>s.glows,'lantern',0,1],
['gales',n=>`Strike ${n} wedges in a Maelstrom`,[45,60,75],s=>s.struck,'eye',s=>s.L.baro,1]
].map(([id,t,n,of,ic,ok,big])=>({id,t,n,of,ic,ok:ok||(()=>true),big}));
const jobOf=j=>byId(JOBS,j.id),jobAt=(s,j)=>clamp(jobOf(j).of(s)-j.from,0,j.n);
function newJob(s,rng){const k=s.last||[],c=JOBS.filter(x=>x.ok(s)&&!s.jobs.some(j=>{const y=jobOf(j);return y.ic===x.ic||y.big&&x.big||y.t(1)===x.t(1)})&&(!x.big||s.tasks>=3)),p=c.filter(x=>!k.includes(x.id)),l=p.length?p:c,x=l[rng()*l.length|0],i=rng()*3|0;
 return{id:x.id,n:x.n[i],from:x.of(s),pay:x.big?3+i:i>1?2:1}}
// takes out what is done, fills the gaps, and returns the finished ones. The caller pays the pearls
function doJobs(s,rng=Math.random){if(!s.L.tasks)return[];const done=s.jobs.filter(j=>jobAt(s,j)>=j.n);s.jobs=s.jobs.filter(j=>!done.includes(j));for(const j of done){s.tasks++;s.last=[...(s.last||[]).slice(-2),j.id]}while(s.jobs.length<3)s.jobs.push(newJob(s,rng));return done}
const goodJobs=(s,l)=>(Array.isArray(l)?l:[]).filter(j=>j&&jobOf(j)&&j.n>0&&Number.isFinite(j.from)).slice(0,3).map(j=>({id:j.id,n:+j.n,from:j.from,pay:clamp(j.pay|0,1,5)}));
/* Davy Jones’ trades. He offers two after every bell. Each gives something and takes something, and all of them end at the next bell. */
const TRADES=[
['chains','The Chained Wedge','Give me one wedge. You will not miss it. Much.',{gain:1.5},0,['lock','One of your wedges is chained shut']],
['blood','Blood Money','Good money. It smells a little.',{gain:1.8},{bite:1.6},['purse']],
['goods','Cheap Goods','I found these. Do not ask on whom.',{price:.7},{gain:.85},['scrip']],
['wind','Dead Man’s Wind','He has no more use for his breath.',{time:.7},{slip:1.5},['bellows']],
['hand','A Steady Hand','It was attached to someone steady.',{slip:.5},{time:1.25},['anchor']],
['lamp','The Long Light','Moths, sailors. It is all the same to a lamp.',{glow:2},{gain:.8},['lantern']],
['leash','Leashed Sharks','They only pull when they smell you.',{bite:.3},{price:1.25},['cage']],
['links','Four Good Links','Forged for a prisoner. He will not need them.',{start:4},{fee:.12},['chain']],
['squall','Borrowed Weather','Bring it back when you are done.',{need:.6},{slip:1.4},['storm']],
['faces','Two Faces','One of us is smiling.',{twin:.2},{glow:.5},['twin']],
['nets','A Dead Man’s Net','Mind the knots. And the fingers.',{dredge:.5},{gain:.88},['castnet']],
['cash','Cash in Hand','Take it now. Miss it later.',0,{gain:.8},['gold','60 spins of pay, right now']]
].map(([id,name,say,g,b,[ic,x]])=>({id,name,say,e:{...g,...b},ic,good:g?fxText(g):x,bad:b?fxText(b):x}));
const drawTrades=(s,rng=Math.random)=>few(TRADES.filter(t=>(t.id!=='squall'||s.L.baro)&&!s.tradeDone.includes(t.id)),2,rng).map(t=>t.id);
function takeTrade(s,id,rng=Math.random){const t=byId(TRADES,id);s.trades=null;s.tradeDone=[...s.tradeDone.slice(-5),id];if(id==='cash')give(s,60);
 if(id==='chains'){const c=s.wheel.filter(w=>!dead(w)),p=c.filter(w=>w.t!=='coin'),l=p.length?p:c,w=l[rng()*l.length|0];if(w)w.off=1}
 boon(s,t.name,t.e,-1,{trade:id});return t}
const endTrades=s=>{s.boons=s.boons.filter(b=>!b.trade);s.wheel.forEach(w=>delete w.off)};
/* The gulpers, from the second voyage on. Every TURN spins all sharks become gulpers, until one has eaten or GULP spins have passed.
 A swallowed wedge lies with the Kraken: for sale after LOSTREADY spins, gone for good after LOSTGONE. She keeps three. */
const TURN=20,GULP=8,LOSTREADY=30,LOSTGONE=100,LOSTMAX=3,GULPMIN=4; // GULPMIN: it never eats a wheel down to nothing but coins
const turnTeeth=(s,a,b)=>s.wheel.forEach((w,i)=>{if(w.t===a)s.wheel[i]={...w,t:b}});
const lostPrice=x=>[1,1,2,3,5][WD[x.w.t].r]+x.w.l-1;
function swallow(s,rng,r){if(s.lost.length>=LOSTMAX)return false;const c=s.wheel.map((w,i)=>i).filter(i=>!dead(s.wheel[i])&&s.wheel[i].t!=='coin');if(c.length<=GULPMIN)return false;
 const i=c[rng()*c.length|0],w=s.wheel[i];r.stole={i,w};s.lost.push({w,n:0});s.wheel[i]={t:'coin',l:1,g:0};s.gulp=0;turnTeeth(s,'gulper','shark');return true}
const sources=s=>[...s.relics.map(id=>byId(RELICS,id)),...s.boons,...GIFTS.filter(g=>gifts.has(g.id))].filter(x=>x&&x.e);
const mul=(s,k)=>sources(s).reduce((a,x)=>a*(x.e[k]===undefined?1:x.e[k]),1),add=(s,k)=>sources(s).reduce((a,x)=>a+(x.e[k]||0),0);

const BASIC=['coin','silver','shark','kraken'];
const START=['coin','silver','coin','shark','coin','coin','silver','coin','coin','kraken','coin','coin'];
function newRun(voyage,relics){
 const s={voyage:Math.max(1,voyage|0),relics:[...(relics||[])],money:0,total:0,spins:0,time:0,haul:0,chain:0,bells:0,L:{},wheel:START.map(t=>({t,l:1,g:0})),storm:0,rum:0,safe:0,blaze:0,swift:0,legend:0,dry:0,calm:[],boons:[],sinceBottle:0,dredges:0,freeDredge:0,mercy:0,
  hex:0,hexDone:[],hexRolls:0,lifted:0,jobs:[],tasks:0,six:0,twelve:0,casts:0,stars:0,rares:0,struck:0,trades:null,tradeDone:[],beast:0,gulp:0,lost:[],ret:null,
  best:0,bestChain:0,banks:0,storms:0,sweeps:0,eaten:0,anchors:0,bottles:0,glows:0,duelsLost:0,ach:[],recent:[]};
 UPGRADES.forEach(u=>s.L[u.k]=0);
 relics&&relics.forEach(id=>{const r=byId(RELICS,id);for(let i=0;i<(r&&r.gold||0);i++){const j=s.wheel.findIndex(w=>w.t==='coin');if(j>=0)s.wheel[j].t='gold'}});
 if(s.voyage>1)addHazard(s);
 if(has('nets2'))s.freeDredge+=2;if(has('tide3'))freeLevels(s,5);
 s.chain=add(s,'start');return s}
const SHOP=1.05; // the Locker's cut
const nice=n=>{const p=10**Math.max(0,Math.floor(Math.log10(n))-1);return Math.max(1,Math.round(n/p)*p)};
const price=(s,u)=>nice(2*SHOP*u.cost*u.grow**s.L[u.k]*PRICE**(s.voyage-1)*mul(s,'price'));
const open=(s,u)=>u.deck<=s.bells;
const canBuy=(s,u)=>open(s,u)&&s.L[u.k]<u.max&&s.money>=price(s,u);
const progress=s=>s.bells/BELLS;
const TOLL=[45,520,6200,8e4,1e6,6.5e6,4.8e7];
// from the second voyage on, everything is harder
const hard=s=>s.voyage>1;
const toll=s=>s.bells>=BELLS?Infinity:nice(TOLL[s.bells]*PRICE**(s.voyage-1)*(hard(s)?1.5:1)*(has('bells1')?.9:1));
const dredgePrice=s=>s.freeDredge?0:nice(9*SHOP*1.62**s.dredges*PRICE**(s.voyage-1)*(1-.08*s.L.net)*mul(s,'dredge')*mul(s,'price'));

// money
const coin=s=>.12*(1+s.L.wages)*(1+.5*s.L.abyss)*(1+.3*s.L.brine)*(1+.4*s.L.tide)*(1+.6*s.L.trench)*(1+.08*s.L.choir*s.bells)*(1+.05*s.bells)*(1+.02*s.L.stars*s.wheel.reduce((a,w)=>a+w.l-1,0))*(1+.06*s.L.dare*s.wheel.filter(w=>hazard(w.t)).length)*(1+.04*s.ach.length)*mul(s,'gain')*INCOME**(s.voyage-1);
const chainX=(s,c=s.chain)=>1+Math.min(c,25+3*s.L.locker,...s.boons.map(b=>b.e&&b.e.cap||99))*(.15+.05*s.L.fools);
const biteShare=s=>clamp((.5-.07*s.L.cage)*mul(s,'bite'),0,1),krakenShare=s=>clamp(1-.12*s.L.bribe-add(s,'leave'),.1,1);
const twinChance=s=>clamp(.05*s.L.twin+add(s,'twin'),0,.75),glowX=s=>(3+s.L.glow)*mul(s,'glow'),glow2X=s=>(2+s.L.glow2)*mul(s,'glow');
const pegPay=s=>.04*s.L.peg*coin(s);
const at=(s,i)=>s.wheel[(i%N+N)%N];
// flat coins a wedge pays, before chain and multipliers
function flat(s,i,deep=0){const w=at(s,i),d=WD[w.t],k=LV[w.l];if(dead(w))return 0;let v=d.pay*k;
 if(w.t==='pearl'||w.t==='coral'||w.t==='hydra')v+=w.g;
 else if(w.t==='jelly')v*=s.wheel.filter(x=>x.t==='jelly').length;
 else if(w.t==='compass')v=1.5*k*new Set(s.wheel.filter(x=>!hazard(x.t)).map(x=>x.t)).size;
 else if(w.t==='crown'&&s.chain>=6)v*=5;
 else if(w.t==='trident')v*=Math.max(1,s.wheel.filter(x=>hazard(x.t)).length);
 else if(deep<2&&w.t==='nautilus'){let q=0;for(let j=1;j<N;j++)q=Math.max(q,flat(s,i+j,deep+1));v=Math.max(v,q*(.5+.5*w.l))}
 else if(w.t==='egg')v+=k*Math.min(60,s.eaten);
 else if(deep<2&&w.t==='galleon'){let q=0;for(let j=1;j<N;j++)q+=flat(s,i+j,deep+1);v=Math.max(v,q*(.25+.25*w.l))}
 else if(deep<2&&w.t==='shell')v=Math.max(1,(flat(s,i-1,deep+1)+flat(s,i+1,deep+1))*(1+.5*(w.l-1)));
 else if(deep<2&&w.t==='mirror')v=Math.max(1,flat(s,i+6,deep+1)*(1+.5*w.l));
 else if(w.t==='turtle')v+=2*k*s.bells;
 else if(w.t==='starfish'&&s.spins%5===4)v*=5; // the spin about to land is number spins+1
 else if(w.t==='map'&&w.g%3===2)v=45*k;
 else if(w.t==='whale')v+=Math.min(25*k,.02*s.money/coin(s));
 else if(w.t==='king')v*=Math.max(1,s.wheel.filter(x=>x.t==='coin'||x.t==='gold').length);
 else if(w.t==='wave9'&&s.chain>=9)v*=9;
 else if(w.t==='anemone'&&s.chain<=2)v*=3;
 else if(w.t==='gull'||w.t==='octo'||w.t==='roger')v*=s.wheel.filter(x=>WD[x.t].r===d.r).length;
 else if(w.t==='kelp')v*=clamp(s.chain,1,12);
 else if(w.t==='puffer'&&s.sore)v*=4;
 else if(w.t==='sword')v+=4*k*s.wheel.filter(x=>sharky(x.t)).length;
 else if(w.t==='drum'&&w.g%2)v=14*k;
 else if(deep<2&&w.t==='manta')v=Math.max(v,Math.max(flat(s,i-1,deep+1),flat(s,i+1,deep+1))*(1+.5*w.l));
 else if(w.t==='light')v+=k*Math.min(20,Math.floor(s.glows/5));
 else if(w.t==='astro'){const q=new Set(s.wheel.map(x=>WD[x.t].r).filter(r=>r>0)).size;v*=q*(q>3?2:1)}
 else if(w.t==='serpent')v=k*(10+5*s.wheel.filter(x=>x.l>1).length);
 v*=w.t==='coin'?1+.5*s.L.polish:d.r===1?1+.2*s.L.shoal:d.r===3?1+.25*s.L.barnacle:d.r===4?1+.3*s.L.throne:1;
 for(const j of[-1,1]){const n=at(s,i+j);if(n.t==='figure')v*=1+n.l}
 return v}
const avgFlat=s=>s.wheel.reduce((a,w,i)=>a+flat(s,i),0)/N;
const avgLand=s=>avgFlat(s)*coin(s)*chainX(s,3);
const RING=[1,1.5,1,2,1,1.5,1,3];
const ringX=(s,i)=>1+(RING[(i%8+8)%8]-1)*(1+.3*s.L.rose);
const hands=s=>s.L.hand3?[4,8]:s.L.hand2?[4]:[];
const spinTime=s=>Math.max(.95,2.7*.92**s.L.grease*.94**s.L.silk*mul(s,'time'))*(s.swift>0?.6:1);
const slip=s=>1.1*.76**s.L.chainup*mul(s,'slip'); // wedges, either way
const stormNeed=s=>Math.max(6,Math.round((24-2*s.L.glass)*mul(s,'need')));
const stormLen=s=>7+.8*s.L.eye+(has('storm2')?2:0);
const shielded=s=>s.safe>0&&!add(s,'deaf');
const danger=s=>shielded(s)?0:s.wheel.filter((w,i)=>hazard(w.t)&&(!calmed(s,i)||add(s,'deaf'))).length/N;
const calmed=(s,i)=>s.calm.some(c=>c.i===(i%N+N)%N&&c.n>0);
const glowSpot=(s,rng=Math.random,not=-1)=>{if(add(s,'dark'))return -1;const c=s.wheel.map((w,i)=>i).filter(i=>i!==not&&!dead(s.wheel[i]));return c.length?c[rng()*c.length|0]:-1};

// one landing. Everything won goes to the haul, never straight to the purse.
// sirens and tridents: teeth fall for it once, then they are wise to it for a while
const scare=(s,n)=>{if(s.hush>0)return false;s.safe=Math.max(s.safe,n);s.hush=HUSH+1;return true};
function land(s,i,o={}){const rng=o.rng||Math.random,w=at(s,i),r={i,t:w.t,gain:0,lost:0,extra:[],glow:false,twin:false,ring:1,notes:[],parts:[]};
 s.spins++;s.sinceBottle++;s.lost.forEach(x=>x.n++);r.gone=s.lost.filter(x=>x.n>=LOSTGONE);r.ready=s.lost.filter(x=>x.n===LOSTREADY);s.lost=s.lost.filter(x=>x.n<LOSTGONE);
 if(hexOpen(s)&&!cursed(s))s.hex++;s.recent=[...s.recent.slice(-7),w.t];
 const coral=s.wheel.filter(x=>x.t==='coral');
 if(hazard(w.t)){
  if(shielded(s)||calmed(s,i)&&!add(s,'deaf')||(r.lucky=rng()<.07*s.L.luck||has('teeth3')&&(s.nips=(s.nips||0)+1)%5===0)){r.safe=true}
  else if(w.t==='gulper'&&swallow(s,rng,r)){}
  else{const share=(sharky(w.t)?biteShare(s):krakenShare(s))*(1-(s.soak||0));r.lost=s.haul*share;s.haul-=r.lost;if(r.lost>0){if(s.soak)r.soaked=1;s.soak=0;if(s.L.policy){r.paid=r.lost*.1*s.L.policy;s.money+=r.paid}s.eaten++;s.sore=1;if(w.t==='kraken'&&s.chain>=8)r.spat=1}r.chainLost=s.chain;s.chain=sharky(w.t)?Math.floor(s.chain/2):Math.min(s.chain,add(s,'start'));s.rum=0}
 }else if(w.off)r.locked=true;
 else{
  s.spins--;let v=flat(s,i);s.spins++;r.ring=s.L.ring&&o.ring!=null?ringX(s,o.ring):1;
  const x=coin(s)*chainX(s)*r.ring*(s.rum||1);r.base=v*coin(s);if(s.chain>0)r.parts.push(['chain',chainX(s)]);if(r.ring>1)r.parts.push(['ring',r.ring]);if(s.rum>1)r.parts.push(['rum',s.rum]);s.rum=0;
  r.glow2=o.glow2===i&&!(s.blaze>0);r.glow=o.glow===i||s.blaze>0||r.glow2||w.t==='angler';if(r.glow){r.glowX=r.glow2?glow2X(s):glowX(s);v*=r.glowX;s.glows++;r.parts.push(['glow',r.glowX])}
  if(s.sore&&s.L.salvage){v*=1+s.L.salvage;r.parts.push(['salvage',1+s.L.salvage])}s.sore=0;
  if(s.fresh&&s.L.fresh){v*=1+.5*s.L.fresh;r.parts.push(['fresh start',1+.5*s.L.fresh])}s.fresh=0;
  if(s.L.tenth&&s.spins%10===0){v*=1+s.L.tenth;r.parts.push(['tidal engine',1+s.L.tenth])}
  if(w.t==='dice'){const q=(1+14*rng())/8;v*=q;r.notes.push(q>1.5?'High roll':q<.5?'Snake eyes':'A fair roll')}
  if(w.t==='mpurse'&&rng()<.2){v*=8;r.parts.push(['open purse',8]);r.notes.push('Something inside')}
  if(s.L.horn&&(s.chain+1)%5===0){v*=1+.5*s.L.horn;r.parts.push(['fog horn',1+.5*s.L.horn])}
  if(o.anchor&&s.L.reckon){v*=1+.08*s.L.reckon;r.parts.push(['reckoning',1+.08*s.L.reckon])}
  r.twin=rng()<twinChance(s);if(r.twin){v*=2;r.parts.push(['two-faced',2])}
  r.gain=v*x;
  for(const h of hands(s)){const g=.6*flat(s,i+h)*x;if(g>0){r.extra.push({i:(i+h)%N,gain:g});r.gain+=g}}
  if(w.t==='eel')for(const h of[-1,1]){const g=(.25+.25*w.l)*flat(s,i+h)*x;if(g>0){r.extra.push({i:((i+h)%N+N)%N,gain:g});r.gain+=g}}
  s.haul+=r.gain;s.chain++;if(w.l>1)s.stars++;if(WD[w.t].r>2)s.rares++;if(s.L.pouch){const g=.03*s.L.pouch*r.gain;s.money+=g;s.total+=g}
  if(w.t==='chest'){const g=s.haul*(.1+.15*w.l);s.haul+=g;r.gain+=g;r.notes.push(`Haul +${10+15*w.l}%`)}
  if(w.t==='moon'){const g=s.haul*(.5+.5*w.l);s.haul+=g;r.gain+=g;r.notes.push(`Haul ×${1.5+.5*w.l}`)}
  if(w.t==='crab'){const g=s.haul*(.05+.1*w.l);s.haul-=g;s.money+=g;s.total+=g;r.kept=g}
  if(w.t==='jones'){const g=s.haul*(.25+.15*w.l);s.haul-=g;s.money+=g;s.total+=g;r.kept=g}
  if(w.t==='drum')w.g++;
  if(w.t==='hydra'){w.g+=4*LV[w.l];r.notes.push('Another head')}
  if(w.t==='seahorse'){s.swift=w.l+2;r.notes.push('The current takes the wheel')}
  if(w.t==='blood'){s.boons=s.boons.filter(b=>b.name!=='Blood Moon');boon(s,'Blood Moon',{gain:2},w.l+2);r.notes.push('Everything pays double')}
  if(w.t==='comb'){const n=6-w.l;if(++w.g>=n){w.g=0;s.freeDredge++;r.notes.push('A free cast of the net')}else r.notes.push(`${n-w.g} more to a free cast`)}
  if(w.t==='pearl')w.g+=LV[w.l];if(w.t==='coral')w.g=-LV[w.l];
  if(w.t==='rum'){s.rum=2+w.l;r.notes.push(`Next landing ×${s.rum}`)}
  if(w.t==='lantern'){s.chain+=1+w.l;r.notes.push(`Chain +${2+w.l}`)}
  if(w.t==='heart'){const g=Math.min(s.chain,5+5*w.l);s.chain+=g;r.notes.push(`Chain +${g}`)}
  if(w.t==='sun'){s.blaze=w.l+2;r.notes.push('The whole wheel ignites')}
  if(w.t==='trident')r.notes.push(scare(s,w.l+3)?`Teeth flee for ${w.l+2} spins`:'The teeth are wise to it')
  if(w.t==='galleon')r.notes.push('Every wedge pays tribute');
  if(w.t==='siren')r.notes.push(scare(s,w.l+2)?`Safe for ${w.l+1} spins`:'The teeth ignore her song');
  if(w.t==='urchin'){s.chain=Math.max(0,s.chain-2);r.notes.push('One link cut')}
  if(w.t==='sponge'){s.soak=Math.max(s.soak||0,.15+.15*w.l);r.notes.push(`Soaks up ${15+15*w.l}% of the next bite`)}
  if(w.t==='sand'){s.sinceBottle+=2+2*w.l;r.notes.push('Something drifts closer')}
  if(w.t==='map'){w.g++;r.notes.push(w.g%3?`${3-w.g%3} more to the treasure`:'X marks the spot')}
  if(w.t==='cannon'){const j=s.wheel.findIndex((q,n)=>q.t==='kraken'&&!calmed(s,n));if(j>=0){s.calm.push({i:j,n:3+2*w.l});r.calm=j;r.notes.push('The kraken flees')}}
  if(w.t==='bell'&&s.L.baro){s.storm+=stormNeed(s)*(.1+.1*w.l);r.notes.push('The Maelstrom draws closer')}
  if(w.t==='keg'){s.chain=0;r.notes.push('Chain destroyed')}
  if(w.t==='hook'){let j=-1;for(let d=1;d<=6&&j<0;d++)for(const q of[i+d,i-d])if(j<0&&sharky(at(s,q).t)&&!calmed(s,q))j=(q%N+N)%N;if(j>=0){s.calm.push({i:j,n:4+3*w.l});r.calm=j;r.notes.push('A shark flees')}}
  if(s.L.baro&&!add(s,'still'))s.storm++;
 }
 coral.forEach(x=>x.g+=LV[x.l]);if(s.safe>0)s.safe--;if(s.hush>0)s.hush--;if(s.blaze>0)s.blaze--;if(s.swift>0)s.swift--;s.calm=s.calm.filter(c=>--c.n>0);
 s.bestChain=Math.max(s.bestChain,s.chain);
 if(add(s,'leak'))s.haul*=1-add(s,'leak');
 r.ended=[];s.boons=s.boons.filter(b=>{if(b.left<0||--b.left>0)return true;if(b.curse)r.lifted=b;else r.ended.push(b.name);return false});if(r.lifted){s.lifted++;r.paidHex=give(s,HEXPAY)}
 if(hard(s)){if(s.gulp>0){if(!--s.gulp){turnTeeth(s,'gulper','shark');r.turned='shark'}}else if(++s.beast>=TURN){s.beast=0;s.gulp=GULP;turnTeeth(s,'shark','gulper');r.turned='gulper'}}
 return r}
function bank(s){const g=(s.haul*(s.chain>=8?1+.06*s.L.tithe:1)+Math.min(s.haul,.01*s.L.interest*s.money))*(1-Math.min(.9,add(s,'fee')));if(!(g>0))return 0;s.fresh=1;s.money+=g;s.total+=g;s.haul=0;s.best=Math.max(s.best,g);s.banks++;if(s.chain>5)s.six++;if(s.chain>11)s.twelve++;s.lastChain=s.chain;s.chain=Math.max(add(s,'start'),Math.floor(s.chain*.1*s.L.hull));return g}
// Is one more spin worth it, on average?
function pressOn(s){const n=s.wheel.reduce((a,w)=>{const bad=!hazard(w.t)||shielded(s)||w.t==='gulper'?0:w.t==='shark'?biteShare(s):krakenShare(s);a.loss+=bad*s.haul/N;return a},{loss:0});return avgFlat(s)*coin(s)*chainX(s)>n.loss}
const stormReady=s=>s.L.baro&&s.storm>=stormNeed(s);
// during a Maelstrom a struck wedge pays double, into the haul
function strike(s,i){const g=(has('storm3')?2.5:2)*(1+.2*s.L.bellows)*flat(s,i)*coin(s)*chainX(s);s.haul+=g;s.struck++;return g}

// casting the net: draft one of three wedges, then set it into the wheel
const rarityW=(s,r,rich=0)=>r===1?10:r===2?5+1.5*s.L.net+5*rich:r===4?(.12+.08*s.L.net+.03*s.dry+.5*rich)*(1+.4*s.L.myth):.8+.6*s.L.net+3*rich;
const castW=(s,w,rich)=>rarityW(s,w.r,rich)*(s.wheel.some(x=>x.t===w.id&&x.l<3)?1.6:1);
function odds(s){const o={},p=WEDGES.filter(w=>w.r>0&&(w.r<4||s.bells>=2)&&(w.id!=='bell'||s.L.baro)),t=p.reduce((a,w)=>a+castW(s,w),0);for(const r of[1,2,3,4])o[r]=p.filter(w=>w.r===r).reduce((a,w)=>a+castW(s,w),0)/t;return o}
function draft(s,rng=Math.random,rich=0){const out=[],pool=WEDGES.filter(w=>w.r>0&&(w.r<4||s.bells>=2));
 if(s.legend>0){s.legend--;const c=pool.filter(w=>w.r===4),n=c.filter(w=>!s.wheel.some(x=>x.t===w.id)),q=n.length?n:c;if(q.length)out.push({t:q[rng()*q.length|0].id,l:1,g:0})}
 const wt=w=>castW(s,w,rich);
 while(out.length<(has('nets3')?4:3)){const c=pool.filter(w=>!out.some(o=>o.t===w.id)&&(w.id!=='bell'||s.L.baro));let r=rng()*c.reduce((a,w)=>a+wt(w),0),w=c[0];for(w of c)if((r-=wt(w))<0)break;
  out.push({t:w.id,l:w.r<4&&rng()<.04+.03*s.bells+.1*rich+.05*s.L.stitch?2:1,g:0})}
 s.dry=out.some(o=>WD[o.t].r===4)?0:s.dry+1;return out}
const canPlace=(s,i,w)=>{const c=at(s,i);return !dead(c)&&!(c.t===w.t&&c.l>=3)};
function place(s,i,w){const c=at(s,i);if(!canPlace(s,i,w))return null;const merged=c.t===w.t;s.wheel[i]=merged?{t:c.t,l:Math.min(3,Math.max(c.l,w.l)+1),g:c.g}:{...w};return merged?'merged':'set'}
function payDredge(s){const p=dredgePrice(s);if(s.money<p)return false;s.casts++;if(s.freeDredge)s.freeDredge--;else{s.money-=p;s.dredges++}return true}
function addHazard(s){let b=-1,v=1e99;s.wheel.forEach((w,i)=>{if(hazard(w.t)||hazard(at(s,i-1).t)||hazard(at(s,i+1).t))return;const f=flat(s,i)*(w.l>1?9:1);if(f<v){v=f;b=i}});if(b>=0)s.wheel[b]={t:s.gulp>0?'gulper':'shark',l:1,g:0};return b}

// the Captain's duels: land `need` marks in `spins` spins
// Bell 7 is fought twice: at half of the marks he loses his temper, and there are fewer to hit.
const CURSES={
calm:['Calm Waters','No tricks. He is only watching.'],
ink:['Ink Cloud','He clouds the wheel while it turns.'],
under:['Undertow','The wheel turns back on itself.'],
drift:['Drifting Marks','The marks crawl while you aim.'],
gale:['Gale','A faster wheel and a loose anchor.'],
spot:['Black Spot','Land on a black spot and lose a mark.'],
all:['The Captain’s Own','Every trick he has, one after another.']};
const DUELS=[['calm',5,3,5],['ink',5,3,5],['under',4,3,5],['drift',4,4,6],['gale',4,4,6],['spot',4,4,6],['all',4,6,9]];
const duelSpec=s=>{const [curse,marks,need,spins]=DUELS[Math.min(s.bells,6)];return{curse,name:CURSES[curse][0],desc:CURSES[curse][1],marks:Math.min(8,marks+s.mercy+(has('bells3')?1:0)-(hard(s)?1:0)),need:need+(hard(s)?1:0),spins:spins+(has('bells2')?1:0),rage:s.bells>=6}};
const drawMarks=(n,spots,rng=Math.random)=>{const a=[...Array(N).keys()];for(let i=N-1;i>0;i--){const j=rng()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return{marks:a.slice(0,n),spots:a.slice(n,n+(spots?2:0))}};
const bellPearls=(s,i=s.bells-1)=>PEARLS[i]+(hard(s)?1:0);
function duelWon(s,rng=Math.random){s.bells++;endTrades(s);s.trades=s.bells<BELLS?drawTrades(s,rng):null;s.mercy=0;if(has('mercy2'))s.safe=Math.max(s.safe,8);s.freeDredge++;if(s.bells===4||s.bells===6)s.legend=1;return s.bells===3||s.bells===5?addHazard(s):-1}
function duelLost(s,paid){s.mercy++;s.duelsLost++;s.money+=paid/2}

const bottleDue=s=>s.sinceBottle>=30-2*s.L.drift;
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
['deeper','Second Voyage','Go down again.',s=>s.voyage>=2],
['fifth','Long Haul','Bank a chain of 12 or more.',s=>s.lastChain>=12],
['deadstop','Perfect Reckoning','Land 10 gold marks in duels.',s=>(s.marksHit||0)>=10],
['tasks10','Odd Jobs','Finish 10 tasks in one voyage.',s=>s.tasks>=10],
['bell7','The Seventh Bell','Ring all seven bells.',s=>s.bells>=7]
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
storm:['The sea is turning. Hold on to something.','She is waking up!','Now you have annoyed the sea.'],
duel:['You want my bell? Come and take it.','That bell has my name on it.','My wheel. My rules. Spin.','Let us see those hands shake.'],
duelWin:['That bell was load-bearing!','The ship is moving. Stop that.','You feel it? We are rising. I hate rising.','Enjoy the light. It burns.'],
duelLose:['Again. When you can afford it.','The bell stays quiet. So should you.','I barely cheated.','Half back. I am not a monster. I am, but still.'],
bottle:['Something bobbing out there. Leave it.','Ah, post.','That one has been drifting longer than you have lived.'],
legend:['Put that back. Please.','That is not salvage. That is a story.','I looked for that for ninety years.'],
dredge:['Mind what you pull up.','The seabed has a lost property box.','Finders, keepers. Keepers, weepers.'],
gulper:['It swallowed it whole. No manners.','They are not sharks any more. They are hungrier.','That was a good wedge. Was.'],
hex:['You made noise. The deep makes noise back.','Three hands under the water. Shake one.','It has been patient with you. That is over.'],
trade:['Sit. I am in a generous mood. Check your fingers after.','Two papers, one pen. I sign last.','Everything has a price. Mine are only written smaller.'],
noTrade:['Smart. Boring, but smart.','Your loss. Usually it is.','I will remember that. I remember everything.'],
broke:['Not with those pockets.','Come back when you are heavier.','I do not take buttons.']};
return{fxText,HEXES,HEXEVERY,HEXPAY,cursed,hexOpen,hexDue,drawHexes,takeHex,hexCost,rerollHex,JOBS,jobOf,jobAt,doJobs,goodJobs,TRADES,takeTrade,TURN,GULP,LOSTREADY,LOSTGONE,LOSTMAX,GULPMIN,lostPrice,hard,dead,shielded,add,bellPearls,HUSH,ARMS,GIFTS,PEARLS,setGifts,has,giftOpen,N,BASIC,BELLS,UPGRADES,LEVELS,WEDGES,WD,hazard,RELICS,BOTTLES,CURSES,DUELS,TOLL,VOYAGES,RARITY,LV,RING,odds,glow2X,newRun,price,open,canBuy,progress,toll,dredgePrice,coin,chainX,biteShare,krakenShare,twinChance,glowX,pegPay,flat,avgFlat,avgLand,ringX,hands,spinTime,slip,stormNeed,stormLen,stormReady,strike,danger,calmed,glowSpot,land,bank,pressOn,draft,canPlace,place,payDredge,addHazard,duelSpec,drawMarks,duelWon,duelLost,bottleDue,drawBottle,offline,drawRelics,voyageName,fathoms,ACH,LINES};
})();

// ---------- how to play: one big moving picture and a few words at a time. The portholes below jump to any part
function buildHow({D,ART,root}){
 const ic=(k,f)=>ART.icon(k)||ART.icon(f||'info'),k=a=>a.map(x=>`<kbd>${x}</kbd>`).join('');
 // [picture, porthole icon, short name, title, text, keys]
 const STEPS=[
 ['spin','wheel','Spin','Spin the wheel','The wedge under the arrow pays you. A glowing wedge pays triple.',['Space']],
 ['anchor','anchor','Stop','Drop the anchor','Press again to stop. The wheel slides on for about two more wedges, so drop it early.',['Space']],
 ['bank','haul','Bank','Bank your haul','What you win is at risk until you bank it. Every win in a row adds to your chain, and a longer chain pays more. Banking ends the chain.',['B']],
 ['teeth','danger','Teeth','Mind the teeth',`A shark bites off half your haul. The kraken takes it all. Sirens can keep them away, but then nothing scares them again for ${D.HUSH||14} spins.`,[]],
 ['net','castnet','Net','Cast the net','Pick one of three new wedges and put it on your wheel. Two of the same become one with more stars, and it pays more.',['N']],
 ['bells','bell','Bells','Ring seven bells','Beat the Captain: land on his gold wedges before your spins run out. Each bell adds 5% to all winnings. The last fight is twice as hard, and halfway through he loses his temper.',['R']],
 ['storm','storm','Maelstrom','Ride the Maelstrom','Buy the Barometer after bell two. When the storm comes, hit each lit wedge as it passes the arrow. Every hit pays double. A miss freezes you for a second and a half.',['Space']],
 ['curses','hex','Curses','Curses and trades','The first Maelstrom wakes the deep. Its gauge fills with every spin, then you turn over a curse. Outlast it and the sea pays you, or throw it back for pearls and draw again. After each bell Davy Jones offers a trade that lasts until the next one.',[]],
 ['tasks','tasks','Tasks','Tasks for pearls','Buy the Task Board after bell three. Three tasks hang on the left at a time. Finish one and it pays pearls, then a new one takes its place.',['T']],
 ['favour','kraken','Favour','The Kraken’s Favour','Earn pearls from bells, deeds, tasks, clean sweeps and chains of 8 or more lost to the kraken. Trade them for gifts you keep for good, on every voyage.',['K']],
 ['keys','info','Keys','All the keys','',[]]];
 const KEYS=[['Space','Spin, drop the anchor','wheel'],['B','Bank your haul','haul'],['N','Cast the net','castnet'],['R','Ring the bell','bell'],['E','Open a drifting bottle','msg'],['A','Ghost Crew on or off','crew'],['T','Fold or open your tasks','tasks'],['K','The Kraken','kraken'],['L','The log','log'],['M','Sound on or off','speaker'],['Esc','Settings','gear']];
 root.innerHTML=`<header class="phead"><h2>How to play</h2></header>
 <div class="hwpic"><div class="hwart"></div></div>
 <div class="hwtxt" aria-live="polite"><h3></h3><p></p></div>
 <div class="hwnav" role="tablist" aria-label="Parts of the guide">${STEPS.map((s,i)=>`<button role="tab" data-i="${i}" aria-label="${s[3]}"><i>${ic(s[1])}</i><span>${s[2]}</span></button>`).join('')}</div>
 <div class="hwbar"><button class="plate hwprev" aria-label="Previous"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M3 12L17 2V8H37V16H17V22Z"/></svg></button><button data-close class="plate">To the wheel</button><button class="plate hwnext" aria-label="Next"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M3 12L17 2V8H37V16H17V22Z"/></svg></button></div>`;
 const q=s=>root.querySelector(s),scr=root.closest('.screen'),art=q('.hwart');let at=-1;
 function go(i){i=Math.max(0,Math.min(STEPS.length-1,i));if(i===at)return;at=i;const[p,,,t,txt,keys]=STEPS[i];root.classList.toggle('allkeys',p==='keys');
  art.innerHTML=p==='keys'?`<div class="hwkeys">${KEYS.map(([a,b,c])=>`<div><i>${ic(c)}</i><span>${b}</span><kbd>${a}</kbd></div>`).join('')}</div>`:HOWART(p);
  q('.hwtxt h3').innerHTML=`<span>${t}</span>${k(keys)}`;q('.hwtxt p').textContent=txt||'Hold Space to keep spinning.';
  [...q('.hwnav').children].forEach((b,j)=>{b.classList.toggle('sel',j===i);b.classList.toggle('done',j<i);b.setAttribute('aria-selected',j===i)});q('.hwprev').disabled=!i;q('.hwnext').disabled=i===STEPS.length-1;
  art.style.animation='none';art.offsetWidth;art.style.animation=''}
 q('.hwnav').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)};q('.hwprev').onclick=()=>go(at-1);q('.hwnext').onclick=()=>go(at+1);
 addEventListener('keydown',e=>{if(!scr||!scr.classList.contains('show')||e.ctrlKey||e.metaKey||e.altKey)return;const d={ArrowRight:1,PageDown:1,ArrowLeft:-1,PageUp:-1}[e.code];if(d){go(at+d);e.preventDefault()}});
 let sx=null;art.addEventListener('pointerdown',e=>sx=e.clientX);art.addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>40)go(at+(e.clientX<sx?1:-1));sx=null});
 go(0)}

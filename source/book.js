// ---------- the ship's log: a book that lists everything in the game. Pages are built from DESIGN, so new entries appear by themselves
function createBook({D,ART,get,fmt,short,clock,paint,sound,close}){
 const $=id=>document.getElementById(id),chunk=(a,n)=>a.length?[a.slice(0,n),...chunk(a.slice(n),n)]:[],ic=k=>`<i class="ph">${ART.icon(k)}</i>`,stars=n=>'★'.repeat(n);
 const row=(a,b)=>`<div class="ln"><span>${a}</span><b>${b}</b></div>`;
 // a page title: icon, name, and a coloured banner. sec() is the smaller one for parts of a section
 const head=(t,sub,i,c='sea',tag='')=>`<header class="hd ${c}"><i>${ART.icon(i)}</i><h2>${t}</h2>${tag?`<b>${tag}</b>`:''}</header>${sub?`<p class="lead">${sub}</p>`:''}`;
 const sec=(t,i,c='sea',tag='')=>`<h3 class="sec ${c}"><i>${ART.icon(i)}</i><span>${t}</span>${tag?`<b>${tag}</b>`:''}</h3>`;
 const q='<i class="ph q">?</i>',RANK={0:'r0',1:'r1',2:'r2',3:'r3',4:'r4','-1':'rx'};
 // text the player has not earned is swapped for scribble before it is blurred, so it cannot be read
 const fog=t=>`<span class="fog" aria-label="Unknown">${t.replace(/[a-z]/gi,(c,i)=>'nuoeramsi'[(i*7+c.charCodeAt(0))%9])}</span>`;
 const wedge=(w,s)=>{const got=s.found[w.id]||0,on=s.wheel.filter(x=>x.t===w.id).length,one=D.hazard(w.id)||w.id==='coin';
  if(!got)return `<div class="ent lock ${RANK[w.r]}">${q}<div><h4>${w.name}<em>${D.RARITY[w.r]}</em></h4>${one?'':'<p class="tiers"><u>★</u><u>★★</u><u>★★★</u></p>'}</div></div>`;
  const text=w.id==='shark'?`Bites ${Math.round(D.biteShare(s)*100)}% of your haul and halves your chain.`:w.id==='kraken'?`Takes ${Math.round(D.krakenShare(s)*100)}% of your haul and your whole chain.`:'';
  return `<div class="ent ${RANK[w.r]}">${ic(w.id)}<div><h4>${w.name}<em>${D.RARITY[w.r]}</em></h4>${one?`<p>${text||w.text(1)}</p>`:[1,2,3].map(l=>got>=l?`<p><u>${stars(l)}</u>${w.text(l)}</p>`:`<p class="dim"><u>${stars(l)}</u>Not reached yet</p>`).join('')}${on?`<small>On your wheel${on>1?' ×'+on:''}</small>`:''}</div></div>`};
 const pact=(u,s)=>{const l=s.L[u.k],open=D.open(s,u),pr=n=>short(D.price({...s,L:{...s.L,[u.k]:n}},u));
  return `<div class="ent sm${l||s.had[u.k]?'':' un'}">${ic(u.k)}<div><h4>${u.name}<em>${l>=u.max?'Full':`${l} of ${u.max}`}</em></h4><p>${u.max>1?`${u.fx(1)} <u>to</u> ${u.fx(u.max)}`:u.fx(1)}</p><small>${u.max>1?`${pr(0)} to ${pr(u.max-1)}`:pr(0)}${open?'':', still locked'}</small></div></div>`};
 const bottle=(b,s)=>{const met=s.met[b.id],f=x=>`${x[1]}${x[3].bad?'. '+x[3].bad:''}. ${x[3].dur}.`,o=[b.a,b.b].filter(Boolean);
  return `<div class="ent sm${met?'':' lock'}">${met?ic(b.id):q}<div><h4>${b.name}</h4>${o.map(x=>met?`<p><u>${x[0]}</u>${f(x)}</p>`:`<p>${fog(x[0]+' '+f(x))}</p>`).join('')}</div></div>`};
 const relic=(r,s)=>{const own=s.relics.includes(r.id),k=own||s.known[r.id];return `<div class="ent sm${k?'':' lock'}">${k?ic(r.id):q}<div><h4>${r.name}${own?'<em>Yours</em>':''}</h4><p>${k?r.desc:'<span class="nf">Not found yet</span>'}</p></div></div>`};
 const W=r=>D.WEDGES.filter(w=>w.r===r||r===1&&w.r===0),split=(a,n)=>[a.slice(0,n),a.slice(n)];
 const spread=(r,n,c,name,sub,s)=>split(W(r),n).map((l,i)=>`<div class="${l.length>4?'tight':''}">${i?'':head('Wedges',sub,'wheel',c,name)}${l.map(w=>wedge(w,s)).join('')}</div>`);
 const PRIZE=['A free dredge.','A free dredge.','A free dredge, and a new shark.','A free dredge with a legend in it.','A free dredge, and a new shark.','A free dredge with a legend in it.','The surface.'];
 // [id, icon, tab name, pages, bookmarks on top: [name, colour, page inside the section]]
 const CATS=[
 ['voyage','wheel','Voyage',s=>[head(D.voyageName(s.voyage),`Voyage ${s.voyage}, ${D.fathoms(s).toLocaleString('en-US')} fathoms from the surface.`,'spyglass')+row('Bells rung',`${s.bells} of 7`)+row('Total won',fmt(s.total))+row('Best haul',fmt(s.best))+row('Longest chain',s.bestChain)+row('Spins',s.spins.toLocaleString('en-US'))+row('Hauls banked',s.banks)+row('Hauls bitten',s.eaten)+row('Glows caught',s.glows)+row('Maelstroms',s.storms)+row('Clean sweeps',s.sweeps)+row('Duels lost',s.duelsLost)+row('Time aboard',clock(s.time)),
  sec('Your wheel','wheel')+'<canvas class="mini" width="560" height="560"></canvas><div class="names">'+Object.values(s.wheel.reduce((a,w)=>{const k=w.t+w.l;(a[k]=a[k]||{w,n:0}).n++;return a},{})).sort((a,b)=>D.WD[b.w.t].r-D.WD[a.w.t].r).map(({w,n})=>`<span>${D.WD[w.t].name}${w.l>1?' '+stars(w.l):''}${n>1?' ×'+n:''}</span>`).join('')+'</div>']],
 ['wedges','silver','Wedges',s=>[...spread(1,4,'sea','Common','Set one on its twin to raise its stars, up to three.',s),...spread(2,4,'amber','Uncommon','',s),...spread(3,9,'rose','Rare','',s).slice(0,1),sec('Hazards','shark','blood')+'<p class="lead">They cannot be dredged out. The Captain adds more.</p>'+W(-1).map(w=>wedge(w,s)).join('')],[['Common','sea',0],['Uncommon','amber',2],['Rare','rose',4],['Hazards','blood',5]]],
 ['legends','trident','Legends',s=>split(W(4),2).map((l,i)=>(i?'':head('Legends','They only rise once two bells have rung. The fourth and sixth bells each promise you one.','crown','myth'))+l.map(w=>wedge(w,s)).join(''))],
 ['stores','wages','Locker',s=>[0,1,2,3,4,5,6].map(d=>(d?sec(`Opens at bell ${d}`,'bell',s.bells>=d?'sea':'dull',s.bells>=d?'Open':'Locked'):head('The Locker','','chest','sea','From the start'))+D.UPGRADES.filter(u=>u.deck===d).map(u=>pact(u,s)).join('')),[['Start','sea',0],...[1,2,3,4,5,6].map(d=>['Bell '+d,['sea','amber','rose','blood','violet','moss'][d-1],d])]],
 ['waters','storm','Waters',s=>{const c=v=>'×'+(+v.toFixed(2)),odds=D.odds(s);return[head('The Waters','What pays more: everything below multiplies. These are your numbers right now.','tide')+row('A coin is worth',fmt(D.coin(s)))+row(`Chain of ${s.chain}`,c(D.chainX(s)))+row('Each chain link',`+${15+5*s.L.fools}%`)+row('Glowing wedge',c(D.glowX(s)))+row('Second glow',s.L.glow2?c(D.glow2X(s)):'Bell 5')+row('Inner ring',s.L.ring?`${c(D.ringX(s,1))}, ${c(D.ringX(s,3))} or ${c(D.ringX(s,7))}`:'Bell 4')+row('Two-Faced Coin',s.L.twin||D.twinChance(s)?`${Math.round(D.twinChance(s)*100)}% to pay double`:'Bell 5')+row('Extra pointers',s.L.hand2?`${D.hands(s).length}, at 60%`:'Bell 3')+row('Deeds',`+${4*s.ach.length}%`)+sec('The teeth','shark','blood')+row('A shark bites',Math.round(D.biteShare(s)*100)+'%')+row('The kraken takes',Math.round(D.krakenShare(s)*100)+'%'),
  head('Maelstrom','Strike lit wedges as they pass. Each pays double, once. A miss costs one second. Strike them all for half as much again.','storm','violet')+row('Good spins needed',s.L.baro?D.stormNeed(s):'Bell 2')+row('How long it lasts',D.stormLen(s).toFixed(1)+' s')+sec('Dredging','dredge','amber')+'<p>Three wedges to pick from. Odds for each one, today:</p>'+[1,2,3,4].map(r=>row(D.RARITY[r],(odds[r]*100).toFixed(odds[r]&&odds[r]<.1?1:0)+'%')).join('')+row('Next dredge',s.freeDredge?'Free':fmt(D.dredgePrice(s)))]}],
 ['bells','bell','Bells',s=>chunk(D.DUELS.map(([k,marks,need,spins],i)=>`<div class="ent sm${s.bells>i?'':' un'}">${ic('bell')}<div><h4>${i+1}. ${D.CURSES[k][0]}<em>${s.bells>i?'Rung':fmt(D.toll({...s,bells:i}))}</em></h4><p>${D.CURSES[k][1]}</p><small>${need} marks in ${spins} spins, ${marks} gold wedges. ${PRIZE[i]}</small></div></div>`),4).map((c,i)=>(i?'':head('Seven Bells','Pay the toll, beat the Captain, and the ship rises.','bell','amber'))+c.join(''))],
 ['bottles','msg','Bottles',s=>chunk(D.BOTTLES,6).map((c,i)=>(i?'':head('Bottles','One floats past every 30 spins.','msg','moss',`${D.BOTTLES.filter(b=>s.met[b.id]).length} of ${D.BOTTLES.length}`))+c.map(b=>bottle(b,s)).join(''))],
 ['relics','keel','Relics',s=>chunk(D.RELICS,6).map((c,i)=>(i?'':head('Relics','You may keep one after every voyage, for good.','keel','rose',`${D.RELICS.filter(r=>s.known[r.id]||s.relics.includes(r.id)).length} of ${D.RELICS.length}`))+c.map(r=>relic(r,s)).join(''))],
 ['deeds','crown','Deeds',s=>[D.ACH.slice(0,11),...chunk(D.ACH.slice(11),14)].map((c,i)=>(i?'':head('Deeds','Each adds 4% to all winnings.','crown','violet',`${s.ach.length} of ${D.ACH.length}`))+c.map(a=>`<div class="deed${s.ach.includes(a.id)?' got':''}"><b>${a.name}</b>${a.desc}</div>`).join(''))]];
 let pages=[],start={},at=0,busy=0,narrow=false;const per=()=>narrow?1:2;
 const L=$('pgL'),R=$('pgR'),book=$('book');
 function build(){const s=get();pages=[];start={};for(const[k,,,f]of CATS){if(!narrow&&pages.length%2)pages.push('');start[k]=pages.length;pages.push(...f(s))}if(!narrow&&pages.length%2)pages.push('')}
 const put=(el,i)=>{el.innerHTML=pages[i]===undefined?'':(pages[i]||'<div class="blank">'+ART.icon('anchor')+'</div>')+`<span class="no">${i+1}</span>`;el.scrollTop=0;const c=el.querySelector('canvas');if(c)paint(c)};
 const catAt=i=>CATS.reduce((a,c)=>start[c[0]]<=i?c[0]:a,CATS[0][0]);
 function tabs(){const cur=catAt(at);[...$('tabs').children].forEach((b,j)=>{const k=CATS[j][0];b.classList.toggle('sel',k===cur);b.classList.toggle('past',start[k]<start[cur]);b.setAttribute('aria-selected',k===cur)});subs(cur);$('bprev').disabled=at<=0;$('bnext').disabled=at+per()>=pages.length;const sel=$('tabs').querySelector('.sel');if(narrow&&sel)sel.scrollIntoView({inline:'center',block:'nearest'})}
 // bookmarks along the top edge, for sections with parts
 let subK='';
 function subs(cur){const c=CATS.find(x=>x[0]===cur),l=c[4]||[],b=$('subs');if(subK!==cur){subK=cur;b.innerHTML=l.map(([n,col,p])=>`<button class="${col}" data-p="${p}">${n}</button>`).join('');b.classList.toggle('many',l.length>4)}
  [...b.children].forEach((e,i)=>{const p=start[cur]+l[i][2],end=i+1<l.length?start[cur]+l[i+1][2]:start[cur]+99;e.classList.toggle('sel',p<at+per()&&end>at)})}
 function show(){if(narrow)put(R,at);else{put(L,at);put(R,at+1)}tabs()}
 const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 function go(to){to=Math.max(0,Math.min(pages.length-1,to));to-=to%per();if(to===at||busy)return;const from=at,fwd=to>from,n=Math.min(3,Math.ceil(Math.abs(to-from)/per()/2)),off=per()-1;at=to;tabs();
  if(calm()){show();return}
  busy=1;const gap=90,T=560,leaves=[];
  // the new page waits underneath while one to three leaves turn over it
  if(fwd)put(R,to+off);else if(off)put(L,to);
  for(let q=0;q<n;q++){const f=document.createElement('div');f.className='leaf';const a=document.createElement('div'),b=document.createElement('div');a.className='page r face';b.className='page l face back';f.append(a,b);
   if(fwd){if(q===0)put(a,from+off);else a.innerHTML='';if(q===n-1&&off)put(b,to)}else{if(q===0&&off)put(b,from);if(q===n-1)put(a,to+off)}
   book.append(f);leaves.push(f);const k=fwd?[0,-180]:[-180,0];f.style.zIndex=fwd?20-q:10+q;f.style.transform=`rotateY(${k[0]}deg)`;
   const an=f.animate([{transform:`rotateY(${k[0]}deg)`},{transform:`rotateY(${k[1]}deg)`}],{duration:T,delay:q*gap,easing:'cubic-bezier(.45,.05,.35,1)',fill:'forwards'});setTimeout(()=>{f.style.zIndex=fwd?10+q:20-q},q*gap+T/2);sound(q)}
  setTimeout(()=>{show();leaves.forEach(f=>f.remove());busy=0},T+(n-1)*gap+20)}
 $('tabs').innerHTML=CATS.map(([k,i,n],j)=>`<button role="tab" data-k="${k}" style="top:${j*71}px">${ART.icon(i)}<span>${n}</span></button>`).join('');
 $('tabs').onclick=e=>{const b=e.target.closest('button');if(b){go(start[b.dataset.k]);b.blur()}};
 $('subs').onclick=e=>{const b=e.target.closest('button');if(!b)return;b.blur();const p=start[catAt(at)]+ +b.dataset.p;if(p>=at&&p<at+per()){const h=(p===at&&!narrow?L:R).querySelector('.hd,.sec');if(h&&!calm())h.animate([{transform:'none'},{transform:'scale(1.05)',filter:'brightness(1.5)'},{transform:'none'}],{duration:420});sound(0)}else go(p)};
 $('bprev').onclick=()=>go(at-per());$('bnext').onclick=()=>go(at+per());$('bclose').onclick=()=>close();
 let sx=null;book.addEventListener('pointerdown',e=>sx=e.clientX);book.addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>60)go(at+(e.clientX<sx?per():-per()));sx=null});
 function layout(){const n=innerWidth<900;if(n===narrow&&pages.length)return;const k=pages.length?catAt(at):'voyage';narrow=n;book.classList.toggle('one',n);build();at=start[k];show()}
 return{open(k){narrow=innerWidth<900;book.classList.toggle('one',narrow);const keep=k||(pages.length?catAt(at):'voyage');build();at=start[keep];show()},refresh(){if(!pages.length)return;build();at=Math.min(at,pages.length-1);show()},key(c){if(c==='ArrowRight'||c==='PageDown')go(at+per());else if(c==='ArrowLeft'||c==='PageUp')go(at-per());else return false;return true},resize(){if($('ledscr').classList.contains('show'))layout()},go:k=>go(start[k]),get at(){return at},get n(){return pages.length}}}

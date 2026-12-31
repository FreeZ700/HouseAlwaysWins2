// ---------- the ship's log: a book that lists everything in the game. Entries are built from DESIGN, so new ones appear by themselves.
// Each chapter is a list of blocks. They are measured and poured into pages, so nothing is ever cut off, whatever the screen size
function createBook({D,ART,get,fmt,short,clock,paint,sound,close}){
 const $=id=>document.getElementById(id),I=(k,f)=>ART.icon(k)||ART.icon(f||'')||ART.icon('log'),stars=n=>'★'.repeat(n),num=n=>n.toLocaleString('en-US');
 const uri=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`,L=$('pgL'),R=$('pgR'),book=$('book'),css=document.documentElement.style;
 // ---- binding: leather, brass scallop corners, chart paper
 {const TAU=Math.PI*2,gold='<linearGradient id="g" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#fff4c4"/><stop offset=".3" stop-color="#e2b657"/><stop offset=".62" stop-color="#8a5a1c"/><stop offset="1" stop-color="#e9c36a"/></linearGradient>';
  const svg=(w,h,s,x='')=>uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" ${x}>${s}</svg>`);
  css.setProperty('--leather',svg(220,220,'<filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 .05  0 0 0 0 .06  0 0 0 1.5 -.52"/></filter><rect width="220" height="220" filter="url(#n)"/>'));
  // gilt lines pressed into the leather, all round
  css.setProperty('--tooling',svg(120,120,`<g fill="none" stroke="#e2b657"><rect x="1.500" y="1.500" width="117" height="117" rx="9" stroke="#02090b" stroke-width="3"/><rect x="3.700" y="3.700" width="112.600" height="112.600" rx="7" stroke-width="1.800"/><rect x="8" y="8" width="104" height="104" rx="4" stroke-opacity=".55" stroke-dasharray="4 3"/></g>`));
  const n=6,f=(a,r)=>`${(9+Math.cos(a)*r).toFixed(1)} ${(9+Math.sin(a)*r).toFixed(1)}`,A=i=>i/n*(Math.PI/2+.16)-.08;
  const fan=(r,q)=>`M4 4L${f(A(0),r)}${[...Array(n)].map((_,i)=>`Q${f((A(i)+A(i+1))/2,r+q)} ${f(A(i+1),r)}`).join('')}Z`;
  const corner=`<svg viewBox="0 0 88 88" aria-hidden="true"><defs>${gold.replace('"g"','"bkG"')}</defs><path d="${fan(67,15)}" fill="#02090b" opacity=".55" transform="translate(2 3)"/><path d="${fan(66,15)}" fill="#02090b"/><path d="${fan(63.500,14)}" fill="url(#bkG)"/>${[...Array(n-1)].map((_,i)=>`<path d="M${f(A(i+1),16)}L${f(A(i+1),63)}" stroke="#5e3a0e" stroke-width="2.200" stroke-linecap="round"/><path d="M${f(A(i+1)+.035,18)}L${f(A(i+1)+.022,62)}" stroke="#fff4c4" stroke-width="1" stroke-opacity=".65"/>`).join('')}<path d="${fan(42,9)}" fill="none" stroke="#5e3a0e" stroke-opacity=".7" stroke-width="1.500"/><path d="M6 6L${f(-.05,64)}M6 6L${f(Math.PI/2+.05,64)}" stroke="#fff4c4" stroke-width="1.400" stroke-opacity=".8"/><circle cx="15" cy="15" r="10.500" fill="#02090b"/><circle cx="15" cy="15" r="8.500" fill="url(#bkG)"/><circle cx="15" cy="15" r="5.600" fill="#f6ecdf"/><circle cx="13.300" cy="13" r="2" fill="#fff"/></svg>`;
  // the paper: faint chart lines, a compass, soundings, water stains
  const ray=(x,y,k)=>[...Array(k)].map((_,i)=>`<path d="M${x} ${y}l${(Math.cos(i*TAU/k)*900).toFixed(0)} ${(Math.sin(i*TAU/k)*900).toFixed(0)}"/>`).join('');
  const stain=(x,y,rx,ry,r)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="url(#w)"/>`;
  // one chart runs across both pages
  const chart=svg(1040,680,`<defs><radialGradient id="w"><stop offset="0" stop-color="#8a5a24" stop-opacity=".07"/><stop offset=".86" stop-color="#8a5a24" stop-opacity=".08"/><stop offset=".95" stop-color="#7a4a1a" stop-opacity=".1"/><stop offset="1" stop-color="#7a4a1a" stop-opacity="0"/></radialGradient></defs><g fill="none" stroke="#7a4f22" stroke-width=".8" opacity=".13">${ray(812,520,16)}<circle cx="812" cy="520" r="84"/><circle cx="812" cy="520" r="77"/><circle cx="812" cy="520" r="38"/></g><path d="M812 430L824 508L902 520L824 532L812 610L800 532L722 520L800 508Z" fill="#7a4f22" opacity=".07"/>
<g fill="none" stroke="#0f4650" opacity=".13"><path d="M-10 120C120 90 180 150 300 130S520 40 660 70S860 20 1060 60M-10 140C128 112 192 170 320 150S524 66 672 92S880 44 1060 84M-10 164C140 140 208 192 344 172S540 96 688 118S892 74 1060 112"/><path d="M-10 470C60 440 130 480 156 530S110 620 150 690M-10 492C52 468 102 498 124 540S80 620 116 690M-10 518C42 500 74 520 92 552S50 620 80 690"/></g>
<g font-family="Georgia,serif" font-size="10" fill="#7a4f22" opacity=".16"><text x="412" y="30">42</text><text x="742" y="30">67</text><text x="212" y="664">113</text><text x="640" y="660">208</text></g>${stain(120,640,190,96,-14)}${stain(985,54,150,84,12)}${stain(560,700,150,60,0)}`,'preserveAspectRatio="none"');
  css.setProperty('--chart',chart);
  const cv=book.querySelector('.cover');cv.innerHTML='<i class="ribbon"></i><i class="bands"></i>';
  cv.insertAdjacentHTML('afterend',`<div class="stack"></div>${[1,2,3,4].map(i=>`<i class="bc c${i}">${corner}</i>`).join('')}<i class="cord"></i>`)}
 $('bprev').className=$('bnext').className=$('bclose').className='plate';
 $('bprev').innerHTML=$('bnext').innerHTML='<svg viewBox="0 0 40 24" aria-hidden="true"><path d="M3 12L17 2V8H37V16H17V22Z"/></svg>';
 // engravings for the empty parts of a page
 const EN=['<path d="M100 14a9 9 0 1 1-.1 0M100 32V104M76 42H124M60 78Q66 106 100 108Q134 106 140 78M60 78L52 90M60 78L72 86M140 78L148 90M140 78L128 86"/><path d="M100 32C120 44 84 56 104 66S88 92 112 100S160 96 186 84" stroke-dasharray="5 3"/><path d="M14 116q12-8 24 0t24 0t24 0t24 0t24 0t24 0t24 0" opacity=".6"/>',
  '<path d="M22 72C30 40 78 28 118 42C146 52 158 62 172 46C166 34 160 26 146 24C160 18 172 22 178 32C184 20 194 18 200 22C196 36 190 44 184 50C182 80 150 96 108 96C62 96 26 92 22 72ZM24 76C50 88 90 90 124 80M92 92C92 104 100 110 112 110C112 102 108 98 104 95M46 62q4-4 8 0"/><path d="M64 36V22M64 24Q58 10 48 14M64 24Q70 10 80 14"/><path d="M36 86L52 89M34 82L58 86" opacity=".6"/><path d="M4 114q12-8 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0" opacity=".6"/>',
  '<path d="M52 84H156Q150 106 134 108H76Q60 106 52 84ZM78 84V26M106 84V12M134 84V32M80 32Q98 42 84 56Q100 66 80 78M108 18Q132 30 114 48Q134 62 108 78M136 38Q152 46 140 58Q152 68 136 78M156 84L176 70M106 12L118 16L106 20"/><path d="M8 110q12-8 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0" opacity=".6"/>'];
 const engrave=(i,c='tail')=>`<div class="${c}"><svg viewBox="0 0 208 122" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${EN[i%EN.length]}</g></svg>${c=='blank'?`<p>${['The rest is water.','Here be nothing. For now.','This page is still dry.'][i%3]}</p>`:''}</div>`;
 // ---- the parts pages are made of
 const md=(k,c='',f)=>`<i class="md ${c}"><span>${I(k,f)}</span></i>`;
 const head=(t,sub,i,tag='',c='')=>({h:`<header class="bh ${c}">${md(i)}<div><h2>${t}</h2><p>${sub}${tag?`<b>${tag}</b>`:''}</p></div></header>`,keep:1});
 const sec=(t,mark='',tag='',c='')=>({h:`<h3 class="bs ${c}"><span>${t}</span><u></u>${tag?`<b>${tag}</b>`:''}</h3>`,keep:1,mark,t});
 const row=(a,b,i='')=>`<div class="br">${i?`<i>${I(i)}</i>`:''}<span>${a}</span><u></u><b>${b}</b></div>`;
 const RANK={0:'r0',1:'r1',2:'r2',3:'r3',4:'r4','-1':'rx'},pips=(l,n)=>n>8?`<em>${l} of ${n}</em>`:`<em class="pips" aria-label="${l} of ${n}">${[...Array(n)].map((_,i)=>`<s${i<l?' class="on"':''}></s>`).join('')}</em>`;
 // text the player has not earned is swapped for scribble before it is blurred, so it cannot be read
 const fog=t=>`<span class="fog" aria-label="Unknown">${t.replace(/[a-z]/gi,(c,i)=>'nuoeramsi'[(i*7+c.charCodeAt(0))%9])}</span>`;
 const ent=(c,icon,name,tag,body,f)=>`<div class="be ${c}">${md(icon,'',f)}<div><h4><span>${name}</span>${tag}</h4>${body}</div></div>`;
 // a wedge says what it does once, at its best star. The numbers that change with stars sit below it
 const NUM=/×?\d+(?:\.\d+)?%?/g,tiers=(w,got)=>{const t=[1,2,3].map(l=>w.text(l).match(NUM)||[]),n=Math.max(...t.map(x=>x.length)),v=t.map(x=>x.length<n?[...x,...Array(n-x.length).fill('×1')]:x),ch=[...Array(n).keys()].filter(i=>v.some(x=>x[i]!==v[0][i]));
  return `<p class="bt">${[1,2,3].map(l=>`<span class="${l<=got?'on':''}${l===got?' top':''}"><u>${stars(l)}</u>${l<=got?ch.map(i=>v[l-1][i]).join(', '):'?'}</span>`).join('')}</p>`};
 const wedge=(w,s)=>{const got=s.found[w.id]||0,on=s.wheel.filter(x=>x.t===w.id).length,hz=D.hazard(w.id),one=hz||w.id==='coin',tag=`<em>${D.RARITY[w.r]}</em>`;
  if(!got)return ent(RANK[w.r]+' lock',w.id,w.name,tag,`<p class="nf">${on?'On your wheel. Land on it to learn what it does.':hz?'You have not met. Yet.':w.r===4?'Only sailors’ talk, so far.':'Not found yet. Cast the net.'}</p>`);
  const text=w.id==='shark'?`Bites ${Math.round(D.biteShare(s)*100)}% of your haul and halves your chain.`:w.id==='kraken'?`Takes ${Math.round(D.krakenShare(s)*100)}% of your haul and your whole chain.`:w.text(one?1:got);
  return ent(RANK[w.r],w.id,w.name,tag,`<p>${text}</p>${one&&!on?'':`<div class="bf">${one?'':tiers(w,got)}${on?`<small>On your wheel${on>1?' ×'+on:''}</small>`:''}</div>`}`)};
 const cap=t=>t[0].toUpperCase()+t.slice(1),N2=/[+×]?\d+(?:\.\d+)?[%s]?/g,best=u=>{const a=u.fx(1).match(N2)||[],b=u.fx(u.max).match(N2)||[],d=b.filter((x,i)=>x!==a[i]);return a.length===b.length&&d.length?d.join(', '):u.fx(u.max)};
 const pact=(u,s)=>{const l=s.L[u.k],pr=n=>short(D.price({...s,L:{...s.L,[u.k]:n}},u)),seen=l||s.had[u.k];
  return ent('sm'+(seen?'':' un'),u.k,u.name,pips(l,u.max),`<p>${l&&l<u.max?`${cap(u.fx(l))}<q>at best ${best(u)}</q>`:l||u.max<2?cap(u.fx(u.max)):`${cap(u.fx(1))}<q>at best ${best(u)}</q>`}</p><small>${l>=u.max?'Paid in full':l?`Next costs ${pr(l)}`:u.max>1?`${pr(0)} to ${pr(u.max-1)}`:pr(0)}</small>`)};
 const bottle=(b,s)=>{const met=s.met[b.id],f=x=>`${x[1]}${x[3].bad?'. '+x[3].bad:''}. <i>${x[3].dur}.</i>`;
  return ent('sm'+(met?'':' lock'),met?b.id:'msg',met?b.name:'A sealed bottle','',[b.a,b.b].filter(Boolean).map(x=>met?`<p><u>${x[0]}</u>${f(x)}</p>`:`<p>${fog(x[0]+' '+x[1]+'. '+x[3].dur+'.')}</p>`).join(''))};
 const relic=(r,s)=>{const own=s.relics.includes(r.id),k=own||s.known[r.id];return ent('sm'+(k?'':' lock'),r.id,r.name,own?'<em class="own">Yours</em>':'',`<p${k?'':' class="nf"'}>${k?r.desc:'Not found yet.'}</p>`)};
 const W=r=>D.WEDGES.filter(w=>w.r===r||r===1&&w.r===0),wl=(r,s)=>W(r).map(w=>wedge(w,s)),cnt=(l,f)=>`${l.filter(f).length} of ${l.length}`;
 const PRIZE=['Free cast','Free cast','Free cast, one more shark','Free cast with a legend','Free cast, one more shark','Free cast with a legend','The surface'];
 const tile=(i,v,t,f)=>`<div>${md(i,'',f)}<p><b>${v}</b><span>${t}</span></p></div>`;
 const again=k=>get().seen['g_'+k]?[`<button class="bagain" data-g="${k}">Show me how it works</button>`]:[];
 // the parts of the log: [id, icon, name, leather, blocks]
 const PARTS=[
 ['voyage','wheel','Voyage','sea',s=>[head(D.voyageName(s.voyage),`Voyage ${s.voyage}. ${num(D.fathoms(s))} fathoms to the surface.`,'wheel'),
  `<div class="b7" aria-label="${s.bells} of 7 bells rung">${[...Array(7)].map((_,i)=>`<i class="${i<s.bells?'on':''}">${I('bell')}</i>`).join('')}</div>`,
  `<div class="b4">${tile('gold',fmt(s.total),'Total won')}${tile('haul',fmt(s.best),'Best haul','chest')}${tile('chain',s.bestChain,'Longest chain','fools')}${tile('glass',clock(s.time),'Time aboard')}</div>`,
  row('Spins',num(s.spins),'wheel'),row('Hauls banked',num(s.banks),'chest'),row('Hauls bitten',num(s.eaten),'shark'),row('Glows landed',num(s.glows),'glow'),row('Maelstroms',num(s.storms),'storm'),row('Clean sweeps',num(s.sweeps),'eye'),row('Duels lost',num(s.duelsLost),'bell'),
  {...sec('Your wheel'),brk:1},`<div class="bw"><canvas class="mini" width="640" height="640"></canvas></div>`,`<div class="names">${Object.values(s.wheel.reduce((a,w)=>{const k=w.t+w.l;(a[k]=a[k]||{w,n:0}).n++;return a},{})).sort((a,b)=>D.WD[b.w.t].r-D.WD[a.w.t].r).map(({w,n})=>`<span>${D.WD[w.t].name}${w.l>1?' <u>'+stars(w.l)+'</u>':''}${n>1?` <b>×${n}</b>`:''}</span>`).join('')}</div>`]],
 ['wedges','silver','Wedges','rust',s=>[head('Wedges','Put a wedge on its twin to add a star, up to three.','silver',cnt(D.WEDGES,w=>s.found[w.id])),sec('Common','Common'),...wl(1,s),sec('Uncommon','Uncommon'),...wl(2,s),sec('Rare','Rare'),...wl(3,s),sec('Hazards','Hazards','They cannot be replaced','red'),...wl(-1,s)]],
 ['legends','trident','Legends','wine',s=>[head('Legends','They rise after two bells. Bells four and six promise one.','crown',cnt(W(4),w=>s.found[w.id]),'myth'),...wl(4,s)]],
 ['stores','chest','Locker','sea',s=>[head('The Locker','Everything the shop will sell you this voyage.','chest',cnt(D.UPGRADES,u=>s.L[u.k])),...[...new Set(D.UPGRADES.map(u=>u.deck))].flatMap(d=>[sec(d?`Bell ${d}`:'From the start',d?'Bell '+d:'Start',s.bells>=d?'':'Locked',s.bells>=d?'':'dull'),...D.UPGRADES.filter(u=>u.deck===d).map(u=>pact(u,s))])]],
 ['waters','tide','Waters','rust',s=>{const c=v=>'×'+(+v.toFixed(2)),odds=D.odds(s);return[head('The Waters','What your next landing is worth. These all multiply.','tide'),
  row('A coin is worth',fmt(D.coin(s)),'coin'),row(`Your chain of ${s.chain}`,c(D.chainX(s)),'fools'),row('Each chain link',`+${15+5*s.L.fools}%`,'fools'),row('Glowing wedge',c(D.glowX(s)),'glow'),row('Second glow',s.L.glow2?c(D.glow2X(s)):'From bell 5','glow2'),row('Inner ring',s.L.ring?`${c(D.ringX(s,1))}, ${c(D.ringX(s,3))} or ${c(D.ringX(s,7))}`:'From bell 4','ring'),row('Chance to pay double',s.L.twin||D.twinChance(s)?`${Math.round(D.twinChance(s)*100)}%`:'From bell 5','twin'),row('Extra pointers',s.L.hand2?`${D.hands(s).length}, at 60%`:'From bell 3','hand2'),row('Bells rung',`+${5*s.bells}%`,'bell'),row('Deeds',`+${4*s.ach.length}%`,'trophy'),
  sec('What bites'),row('A shark takes',Math.round(D.biteShare(s)*100)+'%','shark'),row('The kraken takes',Math.round(D.krakenShare(s)*100)+'%','kraken'),
  {...sec('The Maelstrom'),brk:1},'<p class="bp">Hit each lit wedge as it passes the pointer. A miss costs a second and a half. Hit them all for half as much again.</p>',row('Good spins to wake it',s.L.baro?D.stormNeed(s):'From bell 2','baro'),row('How long it lasts',D.stormLen(s).toFixed(1)+' s','glass'),...again('storm'),
  sec('Casting the net'),`<p class="bp">You choose one of ${D.has('nets3')?'four':'three'} wedges. Today the net brings up:</p>`,[1,2,3,4].map(r=>`<div class="bo o${r}"><span>${D.RARITY[r]}</span><u style="--w:${(odds[r]*100).toFixed(1)}%"></u><b>${(odds[r]*100).toFixed(odds[r]&&odds[r]<.1?1:0)}%</b></div>`).join(''),row('Next cast',s.freeDredge?'Free':fmt(D.dredgePrice(s)),'net')]}],
 ['bells','bell','Bells','sea',s=>[head('Seven Bells','Each one adds 5% to all winnings.','bell',`${s.bells} of 7`),...D.DUELS.map(([k],i)=>{const q=D.duelSpec({...s,bells:i,mercy:0}),n=D.bellPearls({...s,bells:i+1});return ent('sm bell'+(s.bells>=i?'':' un'),'c_'+k,`${i+1}. ${D.CURSES[k][0]}`,`<em>${s.bells>i?'Rung':fmt(D.toll({...s,bells:i}))}</em>`,`<p>${D.CURSES[k][1]}${i===6?' Halfway through he loses his temper.':''}</p><small>${q.marks} gold wedges. Hit ${q.need} in ${q.spins} spins.</small><small class="rw">${PRIZE[i]}${`, ${n} pearl${n>1?'s':''}`}</small>`,'bell')})]],
 ['bottles','msg','Bottles','rust',s=>[head('Bottles','One drifts past every 30 spins.','msg',cnt(D.BOTTLES,b=>s.met[b.id])),...D.BOTTLES.map(b=>bottle(b,s))]],
 ['relics','spyglass','Relics','sea',s=>[head('Relics','Keep one after every voyage, for good.','spyglass',cnt(D.RELICS,r=>s.known[r.id]||s.relics.includes(r.id))),...D.RELICS.map(r=>relic(r,s))]],
 ['curses','hex','Curses','ink',s=>{const open=s.seen.hex||Object.keys(s.hexed).length,q=(x,got,ic,body)=>open||got?ent('sm'+(got?'':' lock blur'),got?ic:'hex',got?x.name:fog(x.name),'',body(got?t=>t:fog)):ent('sm lock mystery','hex','?','','<p class="nf">Something is down there.</p>');
  return[head('Curses and trades',open?'Curses come after a Maelstrom, trades after a bell.':'What the deep does to people who make noise.','hex',`${cnt(D.HEXES,h=>s.hexed[h.id])}`,'ink'),
  sec('Curses','Curses',open?'':'After the first Maelstrom','red'),...(open?[`<p class="bp">The gauge fills in ${D.HEXEVERY} spins. Then you turn over one of three. Outlast a curse and the sea pays ${D.HEXPAY} spins of pay. Throw one back for pearls and draw again. Each time costs one pearl more.</p>`]:[]),...D.HEXES.map(h=>q(h,s.hexed[h.id],'h_'+h.id,f=>`<p>${f(h.text+'.')}</p><small>${f('For '+h.n+' spins')}</small>`)),
  ...again('hex'),sec('Davy Jones’ trades','Trades',`${cnt(D.TRADES,x=>s.dealt[x.id])}`),'<p class="bp">After a bell he offers two. Take one or none. A trade ends when you ring the next bell.</p>',...D.TRADES.map(t=>{const got=s.dealt[t.id];return ent('sm'+(got?'':' lock blur'),got?t.ic:'contract',got?t.name:fog(t.name),'',`<p><u class="tgood">+</u>${got?t.good+".":fog(t.good)}</p><p><u class="tbad">−</u>${got?t.bad+".":fog(t.bad)}</p>`)}),...again('trade')]}],
 ['favour','kraken','Favour','ink',s=>{const have=D.GIFTS.filter(g=>D.has(g.id)).length;return[head('The Kraken’s Favour','Bought with pearls. Yours for good.','kraken',`${have} of ${D.GIFTS.length}`,'ink'),...(have?[]:['<p class="bp">Nothing here yet. Bring her pearls, and every gift she gives you is written down on this page.</p>']),...D.ARMS.map(a=>{const own=a.n.filter(g=>D.has(g.id));return own.length?`<div class="ba"><h4><span>${a.name}</span><em class="pips pearl" aria-label="${own.length} of ${a.n.length}">${a.n.map((g,i)=>`<s${i<own.length?' class="on"':''}></s>`).join('')}</em></h4>${own.map(g=>`<p class="on"><b>${g.name}</b><span>${g.text}</span></p>`).join('')}</div>`:''}).filter(Boolean),...again('favour')]}],
 ['tasks','tasks','Tasks','rust',s=>[head('The Task Board',s.L.tasks?'Three hang at a time. Each one pays pearls.':'The Locker sells the board after bell 3.','tasks',`${s.tasks} done`),...(s.L.tasks?s.jobs.map(j=>{const x=D.jobOf(j);return ent('sm',x.ic,x.t(j.n),'',`<p>${num(D.jobAt(s,j))} of ${num(j.n)}</p><small class="rw">${j.pay} pearl${j.pay>1?'s':''}</small>`)}):['<p class="nf">Nothing is nailed up yet.</p>']),...again('tasks')]],
 ['deeds','trophy','Deeds','wine',s=>[head('Deeds','Each one adds 4% to all winnings.','trophy',cnt(D.ACH,a=>s.ach.includes(a.id))),...D.ACH.map(a=>`<div class="bd${s.ach.includes(a.id)?' on':''}"><i></i><p><b>${a.name}</b><span>${a.desc}</span></p></div>`)]]];
 // six bookmarks. Each chapter binds a few parts, and every part gets a flag of its own along the edge: [id, icon, tab, leather, [part, flag]...]
 // a part without a flag brings its own
 const part=k=>PARTS.find(p=>p[0]===k),bind=(k,flag)=>s=>part(k)[4](s).map((b,i)=>i?b:{...(typeof b==='string'?{h:b}:b),keep:1,brk:1,t:flag||part(k)[2],mark:flag});
 const CATS=[
  ['voyage','wheel','Voyage','sea',[['voyage','Voyage'],['bells','Bells'],['waters','Waters']]],
  ['wedges','silver','Wedges','rust',[['wedges'],['legends','Legends']]],
  ['stores','chest','Locker','sea',[['stores']]],
  ['finds','msg','Finds','rust',[['bottles','Bottles'],['relics','Relics'],['favour','Gifts']]],
  ['curses','hex','Perils','ink',[['curses']]],
  ['deeds','trophy','Deeds','wine',[['deeds','Deeds'],['tasks','Tasks']]]].map(([k,i,n,c,p])=>[k,i,n,c,s=>p.flatMap(([a,f])=>{const o=bind(a,f)(s);o[0].part=a;return o}),p]);
 // ---- pouring blocks into pages
 let from={},pages=[],start={},marks={},at=0,busy=0,narrow=false,size='';const per=()=>narrow?1:2;
 const M=document.createElement('div');M.className='page r meas';M.setAttribute('aria-hidden','true');book.append(M);
 function pour(c,s){const p=fill(c,s,''),n=p[0].length;if(n>1&&p[0][n-1].left>p[2]*.55){const q=fill(c,s,' tight');if(q[0].length<n)return q}return p}
 function fill(c,s,tt){const bl=c[4](s).map(b=>typeof b==='string'?{h:b}:b);M.innerHTML=`<div class="in${tt}">${bl.map(b=>b.h).join('')}</div>`;
  const box=M.firstChild,H=box.clientHeight,el=[...box.children].slice(0),out=[],mk=[];
  // a block may hold several elements side by side in the flow, so remember which block each one came from
  const own=[];bl.forEach((b,i)=>{const t=document.createElement('template');t.innerHTML=b.h;for(let n=t.content.childElementCount;n--;)own.push(i)});
  from={};const top=[],end=[];el.forEach((e,j)=>{const i=own[j];if(top[i]===undefined)top[i]=e.offsetTop;end[i]=e.offsetTop+e.offsetHeight});
  let a=0,sect='',run='';const cut=b=>{const left=H-(end[b-1]-top[a]),last=b>=bl.length;out.push({h:bl.slice(a,b).map(x=>x.h).join(''),run:a?`${c[2]}${run?'<i></i>'+run:''}`:'',cls:tt+' '+(!last&&left<H*.17&&b-a>2?'even':''),left,tail:left>132?engrave(out.length+c[2].length):''});a=b;run=b<bl.length&&!bl[b].t?sect:''};
  bl.forEach((b,i)=>{if(i>a){let e=i;while(bl[e]&&bl[e].keep&&e+1<bl.length)e++;if(b.brk||end[i]-top[a]>H||b.keep&&end[e]-top[a]>H)cut(i)}
   if(b.mark)mk.push([b.mark,out.length]);if(b.part)from[b.part]=out.length;if(b.t)sect=b.t});
  cut(bl.length);M.innerHTML='';return[out,mk,H]}
 function build(){const s=get();narrow=innerWidth<980;book.classList.toggle('one',narrow);$('ledscr').classList.toggle('slim',narrow);size=innerWidth+'x'+innerHeight;pages=[];start={};marks={};
  for(const c of CATS){if(!narrow&&pages.length%2)pages.push(null);start[c[0]]=pages.length;const[p,m]=pour(c,s);marks[c[0]]=m;for(const[a]of c[5])if(a!==c[0])start[a]=pages.length+(from[a]||0);pages.push(...p)}if(!narrow&&pages.length%2)pages.push(null)}
 const put=(el,i)=>{const p=pages[i];el.innerHTML=p?`${p.run?`<div class="run">${p.run}</div>`:''}<div class="in ${p.cls}">${p.h}${p.tail}</div><span class="no">${i+1}</span>`:p===null?engrave(i>>1,'blank')+`<span class="no">${i+1}</span>`:'';const c=el.querySelector('canvas');if(c)paint(c)};
 const catAt=i=>CATS.reduce((a,c)=>start[c[0]]<=i?c[0]:a,CATS[0][0]);
 function tabs(){const cur=catAt(at);[...$('tabs').children].forEach((b,j)=>{const k=CATS[j][0];b.classList.toggle('sel',k===cur);b.setAttribute('aria-selected',k===cur)});subs(cur);$('bprev').disabled=at<=0;$('bnext').disabled=at+per()>=pages.length}
 // small flags along the top edge, for chapters with parts
 let subK='';const KIND={Common:'k1',Uncommon:'k2',Rare:'k3',Hazards:'kx'};
 function subs(cur){const l=marks[cur],b=$('subs'),key=cur+l;if(subK!==key){subK=key;b.innerHTML=l.map(([n,p])=>`<button data-p="${p}" class="${KIND[n]||''}">${n}</button>`).join('');b.classList.toggle('many',l.length>4)}
  [...b.children].forEach((e,i)=>{const p=start[cur]+l[i][1],end=i+1<l.length?start[cur]+l[i+1][1]:1e9;e.classList.toggle('sel',p<at+per()&&(end>at||p>=at))})}
 function show(){if(narrow)put(R,at);else{put(L,at);put(R,at+1)}tabs()}
 const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
 function go(to){to=Math.max(0,Math.min(pages.length-1,to));to-=to%per();if(to===at||busy)return;const from=at,fwd=to>from,n=Math.min(3,Math.ceil(Math.abs(to-from)/per()/2)),off=per()-1;at=to;tabs();
  if(calm()){show();return}
  busy=1;const gap=95,T=640,leaves=[],fill={duration:T,easing:'linear',fill:'both'};
  // the new page waits underneath while one to three leaves turn over it
  if(fwd)put(R,to+off);else if(off)put(L,to);
  for(let q=0;q<n;q++){const f=document.createElement('div');f.className='leaf';const a=document.createElement('div'),b=document.createElement('div');a.className='page r face';b.className='page l face back';f.append(a,b);
   if(fwd){if(q===0)put(a,from+off);if(q===n-1&&off)put(b,to)}else{if(q===0&&off)put(b,from);if(q===n-1)put(a,to+off)}
   // light slides over the paper as it lifts
   for(const x of[a,b]){const sh=document.createElement('div');sh.className='shade';x.append(sh);sh.animate([{opacity:x===a^fwd?.75:0},{opacity:x===a^fwd?0:.75}],{...fill,delay:q*gap})}
   book.append(f);leaves.push(f);const k=fwd?[0,-180]:[-180,0],r=(d,t)=>({transform:`rotateY(${d}deg) skewY(${t}deg)`});f.style.zIndex=fwd?20-q:10+q;f.style.transform=`rotateY(${k[0]}deg)`;
   f.animate([r(k[0],0),{...r((k[0]+k[1])/2,fwd?-1.6:1.6),offset:.5},r(k[1],0)],{duration:T,delay:q*gap,easing:'cubic-bezier(.45,.05,.35,1)',fill:'forwards'});setTimeout(()=>{f.style.zIndex=fwd?10+q:20-q},q*gap+T/2);sound(q)}
  setTimeout(()=>{show();leaves.forEach(f=>f.remove());busy=0},T+(n-1)*gap+20)}
 $('tabs').innerHTML=CATS.map(([k,i,n,c])=>`<button role="tab" data-k="${k}" class="${c}" aria-label="${n}">${I(i,'crown')}<span>${n}</span></button>`).join('');
 $('tabs').onclick=e=>{const b=e.target.closest('button');if(b){go(start[b.dataset.k]);b.blur()}};
 $('subs').onclick=e=>{const b=e.target.closest('button');if(!b)return;b.blur();const p=start[catAt(at)]+ +b.dataset.p;if(p>=at&&p<at+per()){const h=[...(p===at&&!narrow?L:R).querySelectorAll('.bs')].find(x=>x.textContent.includes(b.textContent)||b.textContent=='Start');if(h&&!calm())h.animate([{transform:'none'},{transform:'translateX(8px)'},{transform:'none'}],{duration:380});sound(0)}else go(p)};
 $('bprev').onclick=()=>go(at-per());$('bnext').onclick=()=>go(at+per());$('bclose').onclick=$('bx').onclick=()=>close();
 // two crossed belaying pins on a red enamel button
 {const pin=a=>`<g transform="rotate(${a} 32 32)"><path d="M32 11C35 11 36.500 14 35.500 18L34.500 25H36V29H34.300V46C34.300 50 33.500 53 32 53S29.700 50 29.700 46V29H28V25H29.500L28.500 18C27.500 14 29 11 32 11Z" fill="#02090b" stroke="#02090b" stroke-width="4" stroke-linejoin="round"/><path d="M32 11C35 11 36.500 14 35.500 18L34.500 25H36V29H34.300V46C34.300 50 33.500 53 32 53S29.700 50 29.700 46V29H28V25H29.500L28.500 18C27.500 14 29 11 32 11Z" fill="#fff0c4"/><path d="M31 14V24M31.200 30V48" stroke="#fff" stroke-width="1.200" stroke-linecap="round"/><path d="M28 27H36" stroke="#b9802c" stroke-width="2"/></g>`;
 $('bx').innerHTML=`<svg viewBox="0 0 64 64" aria-hidden="true"><defs><radialGradient id="bxR" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#ff7a5a"/><stop offset=".45" stop-color="#c22a22"/><stop offset="1" stop-color="#4a060c"/></radialGradient></defs><circle cx="32" cy="32" r="31" fill="#02090b"/><circle cx="32" cy="32" r="29" fill="url(#bkG)"/>${[...Array(16)].map((_,i)=>`<circle cx="${(32+Math.cos(i*Math.PI/8)*26).toFixed(1)}" cy="${(32+Math.sin(i*Math.PI/8)*26).toFixed(1)}" r="1.500" fill="#5e3a0e"/>`).join('')}<circle cx="32" cy="32" r="23.500" fill="#02090b"/><circle cx="32" cy="32" r="22" fill="url(#bxR)"/>${pin(45)}${pin(-45)}</svg>`}
 // the first time the log is opened, a note explains what deeds are for
 const note=$('deednote');
 function deeds(){const s=get();if(s.seen.deeds)return;s.seen.deeds=1;const n=s.ach.length,all=D.ACH.length,next=D.ACH.find(a=>!s.ach.includes(a.id));
  note.innerHTML=`<div class="dn"><i class="dnt">${I('trophy')}</i><h3 id="dnh">Deeds make you richer</h3><p>Deeds are small feats, like a long chain or a full voyage. You do not claim them. They count the moment you do them.</p><div class="dn3"><span><b>+4%</b>to all winnings, for every deed</span><span><b>+1 <i>${ART.icon('pearlcoin')||I('pearl')}</i></b>pearl for the Kraken, the first time</span><span><b>${all}</b>deeds to find, up to +${4*all}%</span></div><p class="dnn">${n?`You have done <b>${n}</b>, so everything you win pays <b>${4*n}%</b> more.`:'You have not done any yet.'}${next?` Try this one: <b>${next.name}</b>. ${next.desc}`:''}</p><div class="dnb"><button class="platered" id="dngo">Show me the deeds</button><button class="plate" id="dnok">Got it</button></div></div>`;
  note.hidden=false;const off=()=>{note.hidden=true;sound(0)};$('dnok').onclick=off;$('dngo').onclick=()=>{off();go(start.deeds)};setTimeout(()=>$('dngo').focus({preventScroll:true}),60)}
 let sx=null;book.addEventListener('pointerdown',e=>sx=e.clientX);book.addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>60)go(at+(e.clientX<sx?per():-per()));sx=null});
 // pour again at another size, and stay in the same chapter
 function relay(k){const c=k||(pages.length?catAt(at):'voyage'),was=!k&&pages.length?at-start[c]:0,n=narrow;build();const next=k?null:CATS[CATS.findIndex(x=>x[0]===c)+1],lim=(next?start[next[0]]:pages.length)-1;at=n===narrow&&!k?Math.min(start[c]+was,lim):start[c];at-=at%per();show()}
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(pages.length&&!busy)relay()});
 return{open(k){note.hidden=true;relay(k);deeds()},refresh(){if(pages.length)relay()},key(c){if(!note.hidden)return false;if(c==='ArrowRight'||c==='PageDown')go(at+per());else if(c==='ArrowLeft'||c==='PageUp')go(at-per());else return false;return true},resize(){if($('ledscr').classList.contains('show')&&size!==innerWidth+'x'+innerHeight)relay()},go:k=>go(start[k]),get at(){return at},get n(){return pages.length}}}

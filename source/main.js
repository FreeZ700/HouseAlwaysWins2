// ---------- main ----------
(()=>{
'use strict';
const D=DESIGN,$=id=>document.getElementById(id),body=document.body,TAU=Math.PI*2,SEG=TAU/12,N=12;
const pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mod=(a,n)=>(a%n+n)%n;
const UNITS=['','','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
function fmt(n){if(!isFinite(n))return '$∞';if(n<1e4)return '$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});if(n<1e6)return '$'+Math.floor(n).toLocaleString('en-US');const e=Math.min(UNITS.length-1,Math.floor(Math.log10(n)/3));return '$'+(n/10**(3*e)).toFixed(2)+UNITS[e]}
const short=n=>n<1e4?'$'+Math.round(n).toLocaleString('en-US'):n<1e6?'$'+(n/1e3).toFixed(n<1e5?1:0)+'K':fmt(n);
const clock=s=>s<3600?`${s/60|0} min`:`${s/3600|0} h ${s%3600/60|0} min`;

// save
const SAVE='haw2-save-v1',OPT='haw2-options';
let s,fresh=true,noSave=false;
// found: best star of each wedge. met: bottles opened. had: upgrades ever bought. known: relics ever held
const extra=o=>Object.assign(o,{won:!!o.won,seen:o.seen||{},drunk:o.drunk||[],found:o.found||{},met:o.met||Object.fromEntries((o.drunk||[]).map(k=>[k,1])),had:o.had||{},known:o.known||{}});
const opened=o=>{if(o.bottles>0||o.drunk.length)o.seen.opened=1;return o};
function load(){
 s=extra(D.newRun(1,[]));
 try{const d=JSON.parse(localStorage.getItem(SAVE));
  if(d&&d.s&&Array.isArray(d.s.wheel)&&d.s.wheel.length===N&&d.s.wheel.every(w=>w&&D.WD[w.t])){const b=D.newRun(d.s.voyage||1,d.s.relics||[]),L={...b.L};for(const k in L)L[k]=d.s.L&&d.s.L[k]|0;s=opened(extra({...b,...d.s,L}));fresh=false;return d.at||0}
 }catch(e){}
 return 0}
function save(){if(noSave||fresh&&!s.spins)return;try{localStorage.setItem(SAVE,JSON.stringify({s,at:Date.now()}))}catch(e){}}
const savedAt=load();
const opt={mus:.7,sfx:.8,qual:'auto',calm:matchMedia('(prefers-reduced-motion:reduce)').matches,mute:false,bankAt:0};
try{Object.assign(opt,JSON.parse(localStorage.getItem(OPT)))}catch(e){}
const saveOpt=()=>{try{localStorage.setItem(OPT,JSON.stringify(opt))}catch(e){}};

// stage
const nil=new Proxy({},{get:(t,k)=>k in t?t[k]:()=>0,set:(t,k,v)=>(t[k]=v,true)});
let stage=nil,has3D=true;
try{stage=createStage($('stage'))}catch(e){has3D=false;console.error(e);nil.wheelScreen=nil.pointerScreen=nil.wedgeScreen=()=>({x:innerWidth/3,y:innerHeight*.4,r:120});nil.pickWheel=()=>({on:false});nil.hitBottle=()=>false}

// audio
let bus=null,sfx=nil,music=nil,master;
function initAudio(){
 if(bus){if(bus.ac.state!='running')bus.ac.resume();return}
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
 try{
  const ac=new A();ac.resume();master=ac.createGain();const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=12;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.22;master.connect(comp);comp.connect(ac.destination);
  const g=()=>{const x=ac.createGain();x.connect(master);return x},sx=g(),mu=g(),verb=ac.createConvolver(),wet=g();wet.gain.value=.5;verb.connect(wet);
  const n=ac.sampleRate*3.2|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const a=b.getChannelData(c);let lp=0;for(let i=0;i<n;i++){const t=i/n,k=.5-.4*t;lp+=((Math.random()*2-1)-lp)*k;a[i]=lp*(1-t)**3*(i<900?i/900:1)}}
  verb.buffer=b;bus={ac,sfx:sx,music:mu,verb};sfx=createSfx(bus);music=createMusic(bus);volumes();
 }catch(e){console.error(e);sfx=nil;music=nil}
}
function volumes(){if(!bus)return;const t=bus.ac.currentTime;master.gain.setTargetAtTime(opt.mute?0:.9,t,.03);bus.sfx.gain.setTargetAtTime(opt.sfx**1.5*1.2,t,.03);bus.music.gain.setTargetAtTime(opt.mus**1.5*1.4,t,.03)}

// state
let on=false,cine=false,modal=null,held=false,auto=false,wait=0,shown=0,shownHaul=0,scene='title';
let tutT=0,glow2I=-1,ringShow='',leftAt=savedAt;
let ang=0,rang=0,peg=0,spin=null,storm=null,duel=null,placing=null,glowI=-1,bankQ=false,drag=null,revealT=0;
let idleT=30,saveT=0,uiT=0,groanT=50,bottleT=0,toMael=0,autoT=0;
const live=()=>on&&!modal&&!cine;
const topIdx=()=>mod(Math.round(-ang/SEG),N),ringIdx=()=>mod(Math.round(-rang/(TAU/8)),8);

// small views
let pri=0,priT=0;
function banner(t,sub='',p=1,cls=''){const now=performance.now();if(now<priT&&p<pri)return;pri=p;priT=now+(p>1?950:350);document.querySelectorAll('.banner').forEach(b=>b.remove());const d=document.createElement('div');d.className='banner '+cls;const b=document.createElement('b'),m=document.createElement('small');b.textContent=t;m.textContent=sub;d.append(b);if(sub)d.append(m);body.append(d);const ms=p>4&&sub.length>18?2600:1350;d.style.animationDuration=ms+'ms';setTimeout(()=>d.remove(),ms)}
function flash(c,a=.4){if(opt.calm)return;const f=$('flash');f.style.background=c;f.animate([{opacity:a},{opacity:0}],{duration:420,easing:'ease-out'})}
function toast(t,sub=''){const box=$('toasts');while(box.children.length>3)box.firstChild.remove();const d=document.createElement('div');d.textContent=t;if(sub){const m=document.createElement('small');m.textContent=sub;d.append(m)}box.append(d);setTimeout(()=>d.remove(),4200)}
let popN=0;
function pop(t,c,big=1,p=stage.pointerScreen()){if(document.querySelectorAll('.pop').length>9)return;const d=document.createElement('div');d.className='pop';d.textContent=t;d.style.color=c;const x=p.x+[0,-60,60,-30,30][popN++%5],y=p.y+20;body.append(d);const w=d.offsetWidth/2;d.animate([{transform:`translate(${x-w}px,${y}px) scale(.5)`,opacity:0},{transform:`translate(${x-w}px,${y-22}px) scale(${1.18*big})`,opacity:1,offset:.16},{transform:`translate(${x-w}px,${y-40}px) scale(${big})`,opacity:1,offset:.65},{transform:`translate(${x-w}px,${y-96}px) scale(${.9*big})`,opacity:0}],{duration:1250,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>d.remove()}
let sayId=0,sayAt=-1e9;
function say(t,mood='talk',force=true){const now=performance.now();if(!t||!force&&now-sayAt<7000)return;sayAt=now;const id=++sayId,el=$('say');let i=0;el.textContent='';el.style.opacity=1;
 stage.mood(mood,mood=='talk'?1.1+t.length*.02:2.2);sfx.voice(mood=='angry'||mood=='shock'?'angry':mood=='laugh'?'pleased':'taunt',clamp(t.length/9|0,2,6));
 const step=()=>{if(id!=sayId)return;i+=2;el.textContent=t.slice(0,i);if(i<t.length)setTimeout(step,30);else setTimeout(()=>{if(id==sayId)el.style.opacity=0},4200+t.length*30)};step()}
const line=(k,mood,force)=>{const a=D.LINES[k];if(a)say(pick(a),mood,force)};
let hintId=0,hintBusy=0;
function hint(k,t){if(s.seen[k]||tutOn())return false;const now=performance.now();if(now<hintBusy)return false;hintBusy=now+4500;s.seen[k]=1;const id=++hintId;$('hinttext').textContent=t;$('hint').classList.add('show');setTimeout(()=>{if(id==hintId)$('hint').classList.remove('show')},9000);return true}
function setScene(n){if(scene==n)return;scene=n;music.scene(n)}
const baseScene=()=>setScene(duel?'defy':storm?'frenzy':'play');

// stores
function step(a,b){const x=a.split(' '),y=b.split(' ');if(x[0]==y[0]){let i=0;while(i<x.length&&i<y.length-1&&x[i]==y[i])i++;return[a,y.slice(i).join(' ')]}let j=0;while(x.length-j>1&&y.length-j>1&&x[x.length-1-j]==y[y.length-1-j])j++;return[x.slice(0,x.length-j).join(' '),b]}
$('crest').innerHTML=ART.captain('18 6 176 176');$('bottle').firstChild.innerHTML=ART.icon('msg');$('plock').innerHTML=ART.icon('lock');
D.UPGRADES.forEach(u=>{const b=u.el=document.createElement('button');b.onclick=e=>{buy(u,e.shiftKey);b.blur()};b.onpointerenter=()=>{if(!b.disabled)sfx.hover()};$('list').append(b)});
for(let i=0;i<D.BELLS;i++)$('bells').insertAdjacentHTML('beforeend',ART.icon('bell'));
function buy(u,many){
 if(!live()||duel||!D.canBuy(s,u)){sfx.denied();return}
 do{s.money-=D.price(s,u);s.L[u.k]++}while(many&&D.canBuy(s,u));
 s.money=Math.max(0,s.money);const max=s.L[u.k]>=u.max;max?sfx.sold():sfx.buy();
 u.el.classList.remove('bought');void u.el.offsetWidth;u.el.classList.add('bought');
 if(u.k=='crew')auto=true;
 line('buy','laugh',false);syncStage();ui();save()}
let boonKey='',relicKey='';
const setBtn=(b,h,ready,p,dis)=>{if(b.h!==h)b.innerHTML=b.h=h;b.classList.toggle('ready',ready);b.style.setProperty('--p',clamp(p,0,1).toFixed(3));if(b.disabled!==dis)b.disabled=dis};
function ui(){
 let maxed=0,ready=0,locked=0;
 for(const u of D.UPGRADES){const l=s.L[u.k],max=l>=u.max,op=D.open(s,u)||l>0;if(l>0)s.had[u.k]=1;const tease=!op&&u.deck==s.bells+1&&!locked;if(tease)locked=1;u.el.hidden=!op&&!tease;if(u.el.hidden)continue;if(max)maxed++;const p=max?0:D.price(s,u);
  const h=tease?`<span class="ic">${ART.icon('bell')}</span><b>Locked below deck</b><small>Ring bell ${s.bells+1} to open ${D.UPGRADES.filter(x=>x.deck==s.bells+1).length} more upgrades</small>`:`<span class="ic">${ART.icon(u.k)}</span><b>${u.name}</b>${max?'':`<em>${short(p)}</em>`}<small>${max?u.fx(l):step(u.fx(l),u.fx(l+1)).join(' → <u>')+'</u>'}</small><span class="pips">${'◆'.repeat(l)+'◇'.repeat(u.max-l)}</span>`;
  if(u.h!==h)u.el.innerHTML=u.h=h;const can=!tease&&!max&&s.money>=p;if(can)ready++;if(u.can!==can){u.can=can;u.el.disabled=!can;u.el.classList.toggle('ready',can)}if(u.k=='wages'){const n=can&&!l&&s.voyage==1;u.el.classList.toggle('nudge',n);$('shopbtn').classList.toggle('nudge',n)}u.el.classList.toggle('max',max);u.el.style.setProperty('--p',tease||max?0:clamp(s.money/p,0,1).toFixed(3))}
 $('sold').hidden=!maxed;
 const tl=D.toll(s),dp=D.dredgePrice(s),spec=s.bells<7?D.duelSpec(s):null,can=s.money+s.haul>=tl;
 if(spec)setBtn($('belltoll'),`${ART.icon('bell')}<span><b>Ring bell ${s.bells+1}</b><small>${spec.name}: ${spec.need} marks in ${spec.spins} spins</small></span><em>${short(tl)}</em>`,can,(s.money+s.haul)/tl,!can||!!duel||!!storm);
 setBtn($('dredge'),`${ART.icon('dredge')}<span><b>Dredge a wedge</b><small>${s.freeDredge?`${s.freeDredge} free haul${s.freeDredge>1?'s':''} owed to you`:'Pick 1 of 3, set it in the wheel'}</small></span><em>${dp?short(dp):'Free'}</em>`,s.money>=dp,dp?s.money/dp:1,s.money<dp||!!duel||!!storm);
 if(can||s.money>=dp)ready++;$('shopbtn').classList.toggle('ready',!!ready);
 [...$('bells').children].forEach((e,i)=>e.classList.toggle('on',i<s.bells));
 const gl=s.voyage==1&&s.bells<7&&!duel&&!storm&&!tutOn();$('goal').hidden=!gl;if(gl)$('goal').textContent=s.bells?`${s.bells} of 7 bells rung. Ring them all to reach the surface.`:'Ring all seven bells to reach the surface.';$('foot').textContent=s.bells?`${7-s.bells} more bell${s.bells<6?'s':''} to raise the ship`:'Ring all 7 bells to raise the ship';
 $('circle').textContent=(s.voyage>1?`Voyage ${s.voyage}: `:'')+D.voyageName(s.voyage);
 {const lk=!s.L.baro,sb=$('stormbar');if(sb.classList.contains('locked')&&!lk&&on){sb.classList.add('unlock');setTimeout(()=>sb.classList.remove('unlock'),1600)}sb.classList.toggle('locked',lk);sb.title=lk?'Locked. The Barometer opens it, in the Locker after bell 2.':'Good spins fill it. When it is full, a Maelstrom starts.';if(lk){$('sfill').style.transform='scaleX(.55)';$('stext').textContent='Storm gauge';sb.classList.remove('full')}}
 if(s.L.baro){const v=clamp(s.storm/D.stormNeed(s),0,1);$('sfill').style.transform=`scaleX(${v})`;$('stext').textContent=storm?'Maelstrom!':'Storm gauge';$('stormbar').classList.toggle('full',v>=1)}
 $('auto').hidden=$('bankat').hidden=!s.L.crew;$('auto').textContent='Crew: '+(auto?'on':'off');$('bankat').textContent=opt.bankAt?`Bank at ${opt.bankAt}`:'Bank wisely';
 $('stats').textContent=`${s.spins.toLocaleString('en-US')} spins, best haul ${short(s.best)}`;
 $('chain').lastChild.textContent='×'+(+D.chainX(s).toFixed(2));const dg=D.danger(s);$('risk').lastChild.textContent=dg?Math.round(dg*100)+'%':'Safe';$('risk').classList.toggle('safe',!dg);
 $('ringx').hidden=!s.L.ring;
 $('bank').disabled=!(s.haul>0)||!!duel||!!storm;$('bank').classList.toggle('queued',bankQ);$('haul').classList.toggle('hot',s.haul>0&&s.chain>=6);
 const rk=s.relics.join();if(rk!==relicKey){relicKey=rk;$('relicrow').innerHTML=s.relics.map(id=>{const r=D.RELICS.find(x=>x.id==id);return `<span title="${r.name}: ${r.desc}">${ART.icon(id)}</span>`}).join('')}
 const list=[...s.boons.map(b=>[b.name,b.secs?Math.ceil(b.secs)+'s':b.left>0?b.left:'']),...(s.safe>0?[['Nothing can bite',s.safe]]:[]),...(s.blaze>0?[['Black Sun: all wedges glow',s.blaze]]:[]),...(s.rum>1?[['Next landing','×'+s.rum]]:[])],bk=JSON.stringify(list);
 if(bk!==boonKey){boonKey=bk;$('boons').replaceChildren(...list.map(([n,l])=>{const e=document.createElement('div');e.className='boon';e.textContent=n;if(l!==''){const c=document.createElement('b');c.textContent=l;e.append(c)}return e}))}
 const bd=D.bottleDue(s)&&!duel&&on&&!placing;if(bd&&$('bottle').hidden){sfx.bottle();line('bottle','offer',false);stage.showBottle(true)}$('bottle').hidden=!bd;$('bottle').classList.toggle('first',!s.seen.opened);if(!bd)stage.showBottle(false);
}
function syncStage(){stage.setWheel(s.wheel);stage.setHands(D.hands(s).length);stage.setRing(s.L.ring?D.RING.map((v,i)=>D.ringX(s,i)):null);stage.setRise(s.bells/7);music.intensity(s.bells/7);setTheme();showGlow()}
function setTheme(){stage.setVoyage(s.voyage);body.dataset.v=Math.min(6,s.voyage)}

// what each wedge shows right now
function showGlow(win=null){const g=Array(N).fill(null);
 if(duel){for(let i=0;i<N;i++)g[i]=duel.marks.includes(i)?{c:0xffc030,k:2,a:.95,p:5}:duel.spots.includes(i)?{c:0xff2010,k:1.6,a:.9,p:8}:{c:0,k:0,a:.75}}
 else if(storm){for(let i=0;i<N;i++)g[i]=storm.hit.has(i)?{c:0,k:0,a:.9}:D.hazard(s.wheel[i].t)?{c:0,k:0,a:.7}:{c:0x40ffe0,k:1.4,a:.6,p:9}}
 else{s.wheel.forEach((w,i)=>{if(D.hazard(w.t)&&(s.safe>0||D.calmed(s,i)))g[i]={c:0x0,k:0,a:.6}});s.wheel.forEach((w,i)=>{if(D.WD[w.t].r==4)g[i]={c:0xffb8ff,k:1.1,a:.26,p:1.7}});if(s.blaze>0)s.wheel.forEach((w,i)=>{if(!D.hazard(w.t))g[i]={c:0xffa030,k:1.6,a:.8,p:5}});if(glow2I>=0)g[glow2I]={c:0xff60d0,k:1.5,a:.85,p:6};if(glowI>=0)g[glowI]={c:0xffe070,k:1.5,a:.85,p:6}}
 if(placing){for(let i=0;i<N;i++)g[i]=!D.canPlace(s,i,placing.w)?{c:0,k:0,a:.8}:s.wheel[i].t==placing.w.t?{c:0x60ffb0,k:1.7,a:.95,p:6}:{c:0x40e0ff,k:.9,a:.35,p:3}}
 if(win)for(const[i,c,k]of win)g[i]={c,k:k||2.2,a:1,p:14};
 stage.setGlow(g)}

// ---------- spinning
const spinning=()=>!!spin;
function startSpin(flick=0){
 if(!live()||spin||storm||placing||modal)return;
 if(duel&&duel.spins<=0)return;
 let T=duel?2.9:D.spinTime(s),revs=clamp(T*1.12,1.5,3)+Math.random()*.9,curse=duel?duel.curse:'';
 if(duel){if(duel.spec.curse=='all')curse=duel.curse=pick(['ink','under','drift','gale','spot']);if(curse=='gale'){T=2.1;revs=3.4}if(curse=='ink')stage.setInk(true);if(curse=='spot'||duel.spec.curse=='all'){const m=D.drawMarks(duel.spec.marks,curse=='spot');duel.marks=m.marks;duel.spots=m.spots;showGlow()}if(duel.spec.curse=='all')$('ddesc').textContent=D.CURSES[curse][0]+': '+D.CURSES[curse][1]}
 else{glowI=D.glowSpot(s);glow2I=s.L.glow2?D.glowSpot(s,Math.random,glowI):-1;showGlow()}
 if(flick)revs=clamp(revs*clamp(Math.abs(flick)/9,.7,1.35),1.2,4);
 const dir=flick<0?-1:1;
 spin={t:0,T,w0:dir*revs*TAU*2.4/T,mode:'free',curse,flip:curse=='under'?T*(.28+Math.random()*.2):0,driftT:.7,v:0,calls:0};spin.v=spin.w0;peg=Math.floor(ang/SEG-.5);
 sfx.spin();revealT=0;tipHide();rollLabel()}
function dropAnchor(){
 if(!spin||spin.mode!='free'||spin.t<.22)return;
 const v=spin.v,av=Math.abs(v);if(av<.25)return;
 const sl=D.slip(s)*(duel?.8:1)*(spin.curse=='gale'?1.7:1)*.5;
 let d=av*.21+(Math.random()*2-1)*sl*SEG;d=Math.max(SEG*.18,d);
 spin.mode='stop';spin.a0=ang;spin.d=Math.sign(v)*d;spin.t2=0;spin.T2=2*d/av;s.anchors++;stage.setInk(false);
 sfx.anchor();stage.fx('anchor');rollLabel()}
function spinTick(dt){
 const q=spin;q.t+=dt;const before=ang;
 if(q.mode=='free'){
  let v=q.w0*Math.pow(Math.max(0,1-q.t/q.T),1.4);if(q.flip&&q.t>q.flip){if(!q.flipped){q.flipped=1;sfx.dud();stage.fx('shake',.4)}v=-v*1.15}
  q.v=v;ang+=v*dt;if(q.curse=='ink'&&Math.abs(v)<1.4)stage.setInk(false);if(q.t>=q.T)return settle();
 }else{q.t2+=dt;const u=clamp(q.t2/q.T2,0,1);ang=q.a0+q.d*(1-(1-u)*(1-u));q.v=2*q.d*(1-u)/q.T2;if(u>=1){pegs();return settle()}}
 rang-=(ang-before)*.72;pegs();
 if(q.curse=='drift'&&(q.driftT-=dt)<=0&&q.mode=='free'){q.driftT=.8;duel.marks=duel.marks.map(i=>(i+1)%N);sfx.tick();showGlow()}
}
function pegs(){const p=Math.floor(ang/SEG-.5);if(p===peg)return;const n=Math.min(12,Math.abs(p-peg)),dir=Math.sign(p-peg),v=Math.abs(spin?spin.v:storm?storm.v:3);peg=p;
 sfx.peg(v);stage.kick(3.5+Math.min(9,v*.75),dir);
 if(s.L.peg&&!duel&&!storm){const g=D.pegPay(s)*n;s.money+=g;s.total+=g}}
function settle(){
 const c=spin.curse,i=topIdx();spin=null;stage.setInk(false);rollLabel();
 // drift to the wedge's centre so the result is never ambiguous
 snap={from:ang,to:-Math.round(-ang/SEG)*SEG,t:0};{const k=Math.round(ang/SEG)*SEG;snap.to=ang+(k-ang)*.55}
 if(duel)return duelLand(i,c);
 landed(i)}
let snap=null;
const WCOL={shark:0xff4030,kraken:0x9040ff};
function landed(i){
 const glow=glowI,ri=ringIdx(),r=D.land(s,i,{glow,glow2:glow2I,ring:ri}),w=D.WD[r.t];glowI=glow2I=-1;caught(s.wheel[i]);if(s.L.ring&&!D.hazard(r.t))stage.flashRing(ri,r.ring);
 wait=held||auto?.22:.12;
 if(D.hazard(r.t)){
  if(r.safe){banner('No bite',r.t=='shark'?'The shark swims on':'The kraken looks away',2,'sea');sfx.dud();showGlow([[i,0x60ffe0]])}
  else if(r.lost>0){const k=r.t=='kraken';banner(k?'Dragged under':'Bitten','−'+fmt(r.lost)+(s.haul>.005?`, ${fmt(s.haul)} left`:''),4,'bad');k?sfx.kraken():sfx.bite();stage.fx(k?'kraken':'bite',1);line(r.t,'laugh');const h=$('haulv');h.classList.remove('lost');void h.offsetWidth;h.classList.add('lost');showGlow([[i,WCOL[r.t]]]);wait=.75;hint('teeth',k?'The kraken took your haul. Money you bank is safe from it.':'Sharks bite the haul you have not banked. Press B to bank.')}
  else{banner(w.name,'Nothing in your haul to take',2,'bad');sfx.dud();showGlow([[i,WCOL[r.t]]])}
 }else{
  const big=r.gain/Math.max(1e-9,D.avgLand(s)),v=clamp(big/8,.08,1);
  showGlow([[i,r.glow?0xfff0a0:0xffc860],...r.extra.map(e=>[e.i,0x40ffe0,1.8])]);
  pop('+'+fmt(r.gain),r.glow?'#fff3a0':r.twin?'#a8f08c':'#ffe9c0',r.glow||big>5?1.35:1);
  if(r.kept>0){later(.35,()=>pop('Saved '+fmt(r.kept),'#ffc08a',.9,stage.wheelScreen()));sfx.coins(4)}
  r.extra.forEach(e=>pop('+'+fmt(e.gain),'#8ff0dc',.7,stage.wedgeScreen(e.i)));
  sfx.land(clamp(s.chain/18,0,1));if(s.chain>2)sfx.combo(Math.min(9,Math.ceil(s.chain/2)));music.streak(Math.min(12,s.chain-1));
  stage.fx(big>4||r.glow?'big':'land',v,r.glow?0xfff0a0:0xffc060);
  showMult(r);
  if(w.r==4){banner(w.name,r.notes[0]||'+'+fmt(r.gain),4);sfx.legend();stage.fx('big',.8,0xffb0ff)}
  else if(r.glow){banner(r.glow2?'Second glow':'Glow caught','+'+fmt(r.gain),3);sfx.hit(true)}
  else if(r.t=='moon'||r.t=='chest'||big>9){banner(w.name,r.notes[0]||'+'+fmt(r.gain),3);big>9?sfx.jackpot():sfx.hit(false)}
  else if(r.notes.length)banner(w.name,r.notes.join(', '),2,'sea');
  else if(r.twin)banner('Two-faced','Paid double',1);
  else if(s.chain%5==0)banner(`Chain of ${s.chain}`,`Every landing pays ×${+D.chainX(s).toFixed(2)}`,2);
  if(s.chain>=7&&Math.random()<.25)line('push','offer',false);else if(big>5)line('win','shock',false);
  if(s.spins>=1)hint('bank','Winnings sit in your haul. Press B to bank them before something bites.');
  const h=$('haulv');h.classList.remove('bump');void h.offsetWidth;h.classList.add('bump');
 }
 stage.setWheel(s.wheel);
 for(const n of r.ended)toast(`${n} has worn off`);
 achieve();
 if(s.spins>=5)hint('glow','One wedge glows on every spin. Land it for triple pay.');
 if(s.spins>9&&s.money>=D.dredgePrice(s))hint('dredge','You can afford to dredge. New wedges make a better wheel.');
 if(s.money+s.haul>=D.toll(s)&&!s.bells)hint('toll','You can pay the toll. Ring the bell to raise the ship.');
 if(bankQ){bankQ=false;doBank()}
 if(D.stormReady(s))toMael=.9;
 ui()}
// every multiplier that hit, added up over the hub of the wheel
const PCOL={chain:'#8ff0dc',ring:'#ffb347',rum:'#7fe0a0',glow:'#fff08a','two-faced':'#d8c0ff'};let multT=0;
function showMult(r){const big=r.parts.filter(p=>p[0]!='chain');if(!big.length)return;const m=$('mult'),p=stage.hubScreen(),t=r.parts.reduce((a,x)=>a*x[1],1),n=v=>+v.toFixed(v<10?1:0);
 m.firstChild.textContent='×'+n(t);m.lastChild.replaceChildren(...r.parts.map(([k,v])=>{const e=document.createElement('span');e.textContent=k+' ×'+(+v.toFixed(1));e.style.color=PCOL[k];return e}));
 m.style.left=p.x+'px';m.style.top=p.y+'px';m.classList.remove('go');void m.offsetWidth;m.classList.add('go')}
function caught(w,loud){const f=s.found,was=f[w.t]||0;if(was>=w.l)return;f[w.t]=w.l;if(loud&&!was){toast('New entry in the log',D.WD[w.t].name);$('ledgerbtn').classList.add('new')}}
function achieve(){D.ACH.forEach(a=>{if(!s.ach.includes(a.id)&&a.test(s)){s.ach.push(a.id);toast(a.name,a.desc+' +4% winnings');sfx.achievement()}})}
function doBank(){
 if(!on||cine||duel||storm||!(s.haul>0))return;
 if(spin){bankQ=!bankQ;bankQ?sfx.click():sfx.denied();ui();return}
 const c=s.chain,big=clamp(s.haul/(D.avgLand(s)*25),0,1),g=D.bank(s);sfx.bank(big);stage.fx('bank',big);music.streak(s.chain);
 pop('Banked '+fmt(g),'#ffe08a',1+big*.35,stage.wheelScreen());if(c>=10)banner('Safe harbour',`A chain of ${c} brought in ${fmt(g)}`,3);
 $('money').classList.remove('bump');void $('money').offsetWidth;$('money').classList.add('bump');
 if(Math.random()<.3)line('bank','talk',false);achieve();ui();save()}
function rollLabel(){const idle=!storm&&!spin;$('k1').lastChild.textContent=storm?'Strike a lit wedge':duel?'Spin for a gold mark':'Spin the wheel';$('k2').lastChild.textContent=storm?'on teeth costs a second':'again to drop the anchor';$('k1').classList.toggle('now',idle||!!storm);$('k2').classList.toggle('now',!!spin&&spin.mode=='free');
 const b=$('roll').firstChild,r=$('roll'),t=storm?'Strike':spin?(spin.mode=='free'?'Drop anchor':'Holding…'):duel?'Spin for a mark':'Spin';if(b.textContent!==t)b.textContent=t;r.classList.toggle('drop',!!spin||!!storm)}

// ---------- maelstrom
function startStorm(){
 s.storm=0;s.storms++;const L=D.stormLen(s);storm={t:-1.1,L,hit:new Set(),v:0,lock:0,dir:Math.random()<.5?1:-1,k:1,kn:1,kt:.8,won:0,total:s.wheel.filter(w=>!D.hazard(w.t)).length};
 $('stormbig').hidden=false;sfx.stormStart();stage.fx('storm',1);banner('Maelstrom','Strike each wedge as it passes',5,'sea');line('storm','shock');baseScene();showGlow();rollLabel();ui();hint('storm',auto?'The crew is hiding. Press Space each time a lit wedge reaches the pointer.':'Press Space each time a lit wedge reaches the pointer.')}
function strike(){
 const q=storm;if(!q||q.t<0||q.lock>0)return;const i=topIdx();if(i===q.last&&q.t-q.lastT<.4)return;
 if(q.hit.has(i)||D.hazard(s.wheel[i].t)){q.lock=q.wait=1;sfx.dud();stage.fx('shake',.35);const p=stage.pointerScreen(),c=$('cool');c.style.left=p.x+'px';c.style.top=p.y+74+'px';c.firstChild.textContent=(D.hazard(s.wheel[i].t)?'Teeth!':'Empty!')+' Wait';c.classList.add('show');$('roll').classList.add('wait');return}
 q.hit.add(i);q.last=i;q.lastT=q.t;const g=D.strike(s,i);q.won+=g;sfx.strike(q.hit.size);stage.fx('strike',.6,0x70ffe8);pop('+'+fmt(g),'#c8fff0',1);q.lock=.10;showGlow();
 if(q.hit.size>=q.total){s.sweeps++;const b=q.won*.5;s.haul+=b;q.won+=b;banner('Clean sweep','+'+fmt(b)+' extra',6);sfx.jackpot();stage.fx('big',1);stage.fx('rain',1);endStorm()}
 ui()}
const coolOff=()=>{$('cool').classList.remove('show');$('roll').classList.remove('wait')};
function endStorm(){const q=storm;storm=null;coolOff();$('stormbig').hidden=true;sfx.stormEnd();if(q.hit.size<q.total)banner('The sea settles',`${q.hit.size} of ${q.total} struck, +${fmt(q.won)}`,5,'sea');baseScene();wait=.9;peg=Math.floor(ang/SEG-.5);snap=null;showGlow();rollLabel();achieve();ui();save()}
function stormTick(dt){const q=storm;q.t+=dt;q.lock-=dt;const ease=clamp((q.t+1.1)/1.1,0,1);const wob=1+.28*Math.sin(q.t*1.7);
 // every second or so the current picks a new speed: 10% slower, normal, or 10% faster
 if((q.kt-=dt)<=0){q.kt=.6+Math.random()*.9;q.kn=pick([.9,1,1.1].filter(x=>x!=q.kn))}q.k+=(q.kn-q.k)*Math.min(1,dt*7);
 q.v=q.dir*(1.9+.25*Math.min(3,s.bells/2))*ease*wob*q.k;ang+=q.v*dt;rang-=q.v*dt*.8;pegs();
 // the crew never strikes: a Maelstrom is the player's job
 if(q.wait){const c=$('cool');if(q.lock>0){c.children[1].firstChild.style.transform=`scaleX(${q.lock})`;c.lastChild.textContent=q.lock.toFixed(1)+'s'}else{q.wait=0;coolOff()}}
 $('stormt').style.transform=`scaleX(${clamp(1-Math.max(0,q.t)/q.L,0,1)})`;if(q.t>=q.L)endStorm()}

// ---------- the Captain's duels
function ringBell(){
 if(!live()||duel||storm||placing||s.bells>=7)return;const p=D.toll(s);if(s.money+s.haul<p){sfx.denied();line('broke','laugh',false);return}
 if(spin)return;if(s.haul>0)doBank();if(s.money<p){sfx.denied();return}
 s.money-=p;const spec=D.duelSpec(s),m=D.drawMarks(spec.marks,spec.curse=='spot');duel={spec,paid:p,hits:0,spins:spec.spins,curse:spec.curse,marks:m.marks,spots:m.spots,t:0};s.duelPaid=p;
 held=false;glowI=glow2I=-1;body.classList.add('duel');body.classList.remove('shopopen');$('duelbar').hidden=false;$('dname').textContent=`Bell ${s.bells+1}: ${spec.name}`;$('ddesc').textContent=spec.desc;duelDots();
 stage.setDuel(true);sfx.duelStart();baseScene();banner('The Captain’s wheel',`Land ${spec.need} gold marks in ${spec.spins} spins`,6,'bad');line('duel','angry');wait=1.5;showGlow();rollLabel();ui();save();hint('duel','Aim for gold. Drop the anchor about two wedges early.')}
function duelDots(){$('dhits').textContent='◆'.repeat(duel.hits)+'◇'.repeat(Math.max(0,duel.spec.need-duel.hits));$('dspins').textContent='●'.repeat(duel.spins)+'○'.repeat(duel.spec.spins-duel.spins)}
function duelLand(i){
 const d=duel;s.anchors|=0;d.spins--;const hit=d.marks.includes(i),spot=d.spots.includes(i);wait=1;
 showGlow([[i,hit?0xfff0a0:spot?0xff2010:0x4a7a80]]);
 if(hit){d.hits++;sfx.mark(d.hits);stage.fx('big',.7,0xffd060);banner('Marked',d.spec.need-d.hits>0?`${d.spec.need-d.hits} to go`:'',5);if(d.hits<d.spec.need)stage.mood('angry',1.4)}
 else if(spot){d.hits=Math.max(0,d.hits-1);sfx.bite();stage.fx('bite',.5);banner('Black spot','He takes a mark back',5,'bad');stage.mood('laugh',1.6)}
 else{sfx.noMark();banner('Wide',d.spins?`${d.spins} spin${d.spins>1?'s':''} left`:'',4,'bad');stage.mood('laugh',1.2)}
 duelDots();
 if(d.hits>=d.spec.need)return setTimeout(()=>duelEnd(true),900),d.spins=0,rollLabel();
 if(d.spins<=0||d.hits+d.spins<d.spec.need)return d.spins=0,setTimeout(()=>duelEnd(false),1000);
 setTimeout(()=>{if(duel===d&&!spin){const m=D.drawMarks(d.spec.marks,d.spec.curse=='spot');d.marks=m.marks;d.spots=m.spots;showGlow()}},850)}
function duelEnd(win){
 const d=duel;if(!d)return;duel=null;s.duelPaid=0;body.classList.remove('duel');$('duelbar').hidden=true;stage.setDuel(false);stage.setInk(false);wait=1.4;
 if(win){const shark=D.duelWon(s);achieve();save();sfx.bell(s.bells);stage.fx('rise',1);
  if(s.bells>=7){ui();return finale()}
  banner(`Bell ${s.bells}`,`The ship rises to ${D.fathoms(s).toLocaleString('en-US')} fathoms`,7,'sea');line('duelWin','shock');
  setTimeout(()=>{if(!on||cine)return;const n=D.UPGRADES.filter(u=>u.deck==s.bells).length;toast('New in the Locker',`${n} new upgrade${n>1?'s':''} to buy`);if(shark>=0)toast('The Captain is not pleased','He has set another shark in your wheel');if(s.freeDredge)toast(s.legend?'Something shines in the net':'The net is full',s.legend?'One free dredge, and a legend is in it':'One free dredge, with richer wedges')},1500);s.richDredge=1}
 else{D.duelLost(s,d.paid);sfx.laugh();stage.fx('shake',.8);banner('The bell stays silent',`${fmt(d.paid/2)} comes back to you`,7,'bad');line('duelLose','laugh');setTimeout(()=>toast('The marks will be easier','One extra gold mark next time'),1200)}
 baseScene();syncStage();rollLabel();ui();save()}

// ---------- dredging
const HEX=Object.fromEntries(Object.entries({silver:['#1c4256','#3a7a92'],gold:['#5a3a08','#d89a24'],pearl:['#241c3a','#6a5a9a'],coral:['#4a0c1c','#b84048'],jelly:['#3a1048','#a04aa8'],rum:['#0c3a30','#1f8a66'],hook:['#1c2c34','#54727e'],shell:['#4a1a40','#b8589a'],lantern:['#5a2a04','#c86a14'],chest:['#3a2008','#8a5a24'],compass:['#0c2c44','#2468a0'],siren:['#04403c','#12968a'],mirror:['#1c3a4a','#5a94a8'],bell:['#4a3404','#b08a20'],keg:['#3a1408','#9a441a'],figure:['#2c3a10','#7a9a30'],crab:['#4a1c08','#c8602e'],nautilus:['#3a1c04','#d8963a'],crown:['#4a0c3a','#a02878'],trident:['#032a4a','#2aa0e8'],galleon:['#0a3a30','#4ad8b0'],heart:['#4a0410','#e83a48'],sun:['#1a0626','#9a3ac8'],egg:['#3a0a2a','#e8609a'],moon:['#1a2a5a','#5a78c0']}));
function card(name,id,i,lines,cols){const b=document.createElement('button');b.className='card rich';b.style.setProperty('--i',i);if(cols){b.style.setProperty('--c1',cols[0]);b.style.setProperty('--c2',cols[1])}const inn=document.createElement('div');inn.className='in';const f=document.createElement('div');f.className='f';f.innerHTML=`<span class="art">${ART.icon(id)}</span>`;const h=document.createElement('h3');h.textContent=name;f.append(h);for(const[c,t]of lines)if(t){const p=document.createElement('p');p.className=c;p.textContent=t;f.append(p)}inn.append(f);b.append(inn);
 b.onpointermove=e=>{const r=b.getBoundingClientRect();b.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*22+'deg');b.style.setProperty('--rx',-((e.clientY-r.top)/r.height-.5)*16+'deg')};b.onpointerleave=()=>{b.style.setProperty('--rx','0deg');b.style.setProperty('--ry','0deg')};b.onpointerenter=()=>sfx.hover();return b}
function openDredge(){
 if(!live()||spin||storm||duel||placing)return;if(s.net){return showDraft(s.net)}
 if(s.money<D.dredgePrice(s)){sfx.denied();line('broke','laugh',false);return}
 const free=s.freeDredge>0,rich=free&&s.richDredge?1:0;D.payDredge(s);if(free)s.richDredge=0;s.net=D.draft(s,Math.random,rich);showDraft(s.net);ui();save()}
const RAR=D.RARITY;
function showDraft(ws){
 body.classList.remove('shopopen');
 $('draftcards').replaceChildren(...ws.map((w,i)=>{const d=D.WD[w.t],own=s.wheel.filter(x=>x.t==w.t),b=card(d.name,w.t,i,[['lv',w.l>1?'★'.repeat(w.l):''],['rar r'+d.r,RAR[d.r]],['good',d.text(w.l)],['merge',own.some(x=>x.l<3)?`You have ${own.length>1?own.length:'one'}. Set it there to raise it to level ${Math.min(3,Math.max(...own.filter(x=>x.l<3).map(x=>Math.max(x.l,w.l)))+1)}`:'']],HEX[w.t]);if(d.r==4)b.classList.add('myth');
  b.onclick=()=>{if(modal!='draftscr')return;closeModal();startPlacing(w)};setTimeout(()=>sfx.draw(i),i*140);return b}));
 const myth=ws.some(w=>D.WD[w.t].r==4);$('drafttitle').textContent=myth?'A legend in the net':pick(['The net comes up','Something heavy in the net','The seabed gives']);line(myth?'legend':'dredge',myth?'shock':'talk',myth);if(myth)later(.35,()=>sfx.legend());peekFill(ws);setScene('deal');openModal('draftscr')}
// a look at the wheel without leaving the net
function peekFill(ws){const by={};s.wheel.forEach(w=>{const k=w.t+w.l;(by[k]=by[k]||{w,n:0}).n++});stage.paintWheel($('peekbox').firstChild);$('peeklist').innerHTML=Object.values(by).sort((a,b)=>D.WD[b.w.t].r-D.WD[a.w.t].r||b.w.l-a.w.l).map(({w,n})=>`<div class="${ws.some(x=>x.t==w.t)?'twin':''}">${ART.icon(w.t)}<span>${D.WD[w.t].name}${n>1?' ×'+n:''}</span><b>${D.hazard(w.t)?'':'★'.repeat(w.l)}</b></div>`).join('')}
const peek=b=>$('draftscr').classList.toggle('peeking',b);$('peek').onpointerenter=e=>{if(e.pointerType!='touch')peek(true)};$('peek').onpointerleave=e=>{if(e.pointerType!='touch')peek(false)};$('peek').onfocus=()=>{if($('peek').matches(':focus-visible'))peek(true)};$('peek').onblur=()=>peek(false);$('peek').onclick=()=>{if(matchMedia('(hover:none)').matches)peek(!$('draftscr').classList.contains('peeking'))};
$('draftskip').onclick=()=>{s.net=null;sfx.click();closeModal();ui();save()};
function startPlacing(w){placing={w};held=false;body.classList.add('placing');$('placing').hidden=false;$('placeart').innerHTML=ART.icon(w.t);$('placename').textContent=D.WD[w.t].name+(w.l>1?' '+'★'.repeat(w.l):'');$('placetext').textContent=innerWidth<760?'Tap a wedge to replace it':'Click a wedge to replace it. Its twin glows green.';showGlow()}
function endPlacing(){placing=null;s.net=null;body.classList.remove('placing');$('placing').hidden=true;stage.hoverWedge(-1);tipHide();baseScene();showGlow();ui();save()}
$('tossit').onclick=()=>{sfx.click();endPlacing()};
function placeAt(i){const w=placing.w,r=D.place(s,i,w);if(!r){sfx.denied();toast(D.hazard(s.wheel[i].t)?'The teeth stay':'Already at its best',D.hazard(s.wheel[i].t)?'Hazards cannot be replaced':'Level 3 is the highest');return}
 endPlacing();caught(s.wheel[i],true);stage.setWheel(s.wheel);if(D.WD[w.t].r==4)sfx.legend();sfx.set(r=='merged');stage.fx(r=='merged'?'big':'land',.8,0x70ffd0);banner(r=='merged'?`${D.WD[w.t].name} ${'★'.repeat(s.wheel[i].l)}`:D.WD[w.t].name,r=='merged'?'Raised a level':'Set into the wheel',3,'sea');showGlow([[i,0x70ffd0]]);achieve();wait=.5;ui()}

// wedge tooltip
const tip=$('tip');let tipI=-1;
function tipHide(){tipI=-1;tip.classList.remove('show')}
function tipFor(i,x,y){const w=s.wheel[i],d=D.WD[w.t],hz=D.hazard(w.t);
 const key=i+w.t+w.l+w.g+(placing?1:0);if(tipI!==key){tipI=key;let t=`<b>${d.name}${w.l>1?' <i>'+'★'.repeat(w.l)+'</i>':''}</b>`;
  if(hz)t+=w.t=='shark'?`Bites ${Math.round(D.biteShare(s)*100)}% of your haul and halves your chain.`:`Takes ${Math.round(D.krakenShare(s)*100)}% of your haul and all of your chain.`;else t+=d.text(w.l);
  if(!hz)t+=`<small>Pays ${short(D.flat(s,i)*D.coin(s)*D.chainX(s)).replace('$0','under $1')} now</small>`;
  if(placing)t+=`<small>${!D.canPlace(s,i,placing.w)?'Cannot be replaced':w.t==placing.w.t?`Combine into level ${Math.min(3,Math.max(w.l,placing.w.l)+1)}`:'Replace with '+D.WD[placing.w.t].name}</small>`;tip.innerHTML=t}
 const W=250,H=tip.offsetHeight||110;tip.style.transform=`translate(${clamp(x+18,6,innerWidth-W)}px,${clamp(y+18,6,innerHeight-H-8)}px)`;tip.classList.add('show')}

// ---------- modals
function openModal(id){modal=id;$(id).scrollTop=0;held=false;tipHide();peek(false);$(id).classList.add('show');const b=$(id).querySelector('.card,.choice,button');if(b)b.focus({preventScroll:true})}
function closeModal(){if(!modal)return;$(modal).classList.remove('show');modal=null;if(document.activeElement)document.activeElement.blur();if(on&&!cine)baseScene()}
function openBottle(){
 if(!live()||spin||storm||duel||placing||!D.bottleDue(s))return;const b=D.drawBottle(s,Math.random);s.bottles++;s.sinceBottle=0;body.classList.remove('shopopen');
 s.seen.opened=1;s.met[b.id]=1;
 $('bottleart').innerHTML=ART.icon(b.id);$('dealtitle').textContent=b.name;$('dealtext').textContent=b.text;$('dealscr').dataset.kind=b.kind||'';
 const TONE={gold:['#5a3a08','#e0a02c'],sea:['#04343c','#1fa898'],red:['#4a0a18','#c83a40']};
 $('dealcards').replaceChildren(...[b.a,b.b].filter(Boolean).map(([t,d,f,o],i)=>{const pay=f(JSON.parse(JSON.stringify(s)),()=>.4).g,e=card(t,o.i,i,[[b.kind=='curse'?'meh':'good',d],['worth',pay?'Worth '+short(pay):''],['bad',o.bad||''],['dur',o.dur]],TONE[o.c]);
  e.onclick=()=>{if(modal!='dealscr')return;const r=f(s,Math.random),o=typeof r=='string'?{t:r}:r;s.money=Math.max(0,s.money);closeModal();b.kind=='curse'?sfx.dud():b.kind=='grand'?sfx.jackpot():sfx.set(false);if(o.g)sfx.coins(12);if(b.kind=='grand'){stage.fx('big',1);stage.fx('rain',1)}else stage.fx(o.g?'bank':'flash',.4,0x40e0d0);banner(b.name,o.t+(o.g?' +'+fmt(o.g):''),5,b.kind=='curse'?'bad':'sea');s.wheel.forEach(w=>caught(w,true));achieve();syncStage();ui();save()};setTimeout(()=>sfx.draw(i),i*140);return e}));
 b.kind=='curse'?sfx.bite():sfx.bottle();stage.showBottle(false);setScene('deal');openModal('dealscr');ui()}
const greet=()=>{line('greet','offer');if(innerWidth<760)hint('first','Tap Spin. Tap again to drop the anchor on the wedge you want.')};

// ---------- ending
const later=(sec,f)=>setTimeout(f,sec*1000);
function cineSay(t,sec=3){const e=$('cinetext');e.textContent=t;e.style.opacity=1;clearTimeout(cineSay.t);cineSay.t=setTimeout(()=>e.style.opacity=0,sec*1000)}
function finale(){
 cine=true;s.won=true;storm=null;duel=null;spin=null;held=false;snap=null;save();stage.setGlow(null);stage.showBottle(false);
 body.className='playing cine';setScene('finale');sfx.finale(1);stage.finale(1);
 cineSay('Seven bells. She is moving. Make her stop.',3.2);later(3.6,()=>cineSay('We are too shallow. I can see my own hands.',2.8));later(3.7,()=>sfx.voice('angry',6));
 later(7.2,()=>{stage.finale(2);sfx.finale(2);cineSay('Light. After all these years. Is that the sun?',3.6)});
 later(12.6,()=>{stage.finale(3);sfx.finale(3);cineSay('No.',1.6)});
 later(15,()=>cineSay('That is not the sun.',3));
 later(20.2,()=>{stage.finale(4);sfx.finale(4)});
 later(22.4,()=>{setScene('end');showEnd()})}
let relic=null;
function showEnd(){
 on=false;cine=true;body.className='';stage.finale(4);$('endtitle').textContent=s.voyage%2?'THAT WAS NOT THE SUN':'SWALLOWED AGAIN';
 $('endsay').textContent=s.voyage==1?'You raised the ship. Something bigger had been holding out a light for it. Inside, in the dark, a band begins to play.':'Down the throat, past the wrecks of other winners. At the bottom, a lit window, and a wheel.';
 $('endstats').textContent=`${fmt(s.total)} won over ${s.spins.toLocaleString('en-US')} spins in ${clock(s.time)}. Best haul ${fmt(s.best)}, longest chain ${s.bestChain}.`;
 if(!s.offer||!s.offer.length)s.offer=D.drawRelics(s,Math.random).map(m=>m.id);const ms=s.offer.map(id=>D.RELICS.find(m=>m.id==id)).filter(Boolean);relic=ms.length?null:'none';$('marktitle').hidden=!ms.length;save();
 $('marks').replaceChildren(...ms.map((m,i)=>{const b=card(m.name,m.id,i,[['good',m.desc]]);b.onclick=()=>{relic=m.id;sfx.draw(i);[...$('marks').children].forEach(x=>x.classList.toggle('sel',x==b));$('descend').disabled=false};return b}));
 $('descend').disabled=!relic;$('descend').textContent='Wake in '+D.voyageName(s.voyage+1);$('end').classList.add('show')}
$('descend').onclick=()=>{if(!relic)return;const keep={ach:s.ach,seen:s.seen,found:s.found,met:s.met,had:s.had,known:s.known},rs=relic=='none'?s.relics:[...s.relics,relic];s=extra(D.newRun(s.voyage+1,rs));Object.assign(s,keep);fresh=false;$('end').classList.remove('show');stage.finale(0);stage.setRise(0,true);boonKey=relicKey='';play();banner(D.voyageName(s.voyage),`Voyage ${s.voyage}. The wheel has grown another shark`,8,'sea');achieve();save()};
$('leave').onclick=()=>{save();location.reload()};

// ---------- flow
function play(){
 cine=false;on=true;spin=storm=duel=placing=null;bankQ=false;auto=!!s.L.crew;setTheme();wait=1.6;shown=s.money;shownHaul=s.haul;$('haulv').textContent=fmt(shownHaul);$('money').textContent=fmt(shown);fresh=false;glowI=glow2I=-1;s.wheel.forEach(w=>caught(w,!D.BASIC.includes(w.t)));toMael=0;
 $('title').classList.remove('show');body.className='playing';stage.title(false);
 if(s.duelPaid){s.money+=s.duelPaid;s.duelPaid=0;later(2,()=>toast('The duel was abandoned','Your toll has been returned'))}
 syncStage();stage.setRise(s.bells/7,true);scene='play';music.scene('play');rollLabel();ui();resize();
 if(s.seen.tut==null)s.seen.tut=s.spins>0||s.voyage>1||s.total>0?99:0;
 if(s.spins<1)later(1.6,greet);else line('greet','offer')}
$('enter').onclick=()=>{if(on)return;initAudio();sfx.titleStart();if(s.won){$('title').classList.remove('show');stage.title(false);scene='end';music.scene('end');showEnd();return}
 play();if(leftAt)away((Date.now()-leftAt)/1000);leftAt=0};
function away(sec){if(sec<60||!s.L.crew)return;const g=D.offline(s,sec);if(g>0){s.money+=g;s.total+=g;toast('The ghost crew kept spinning','They earned you '+fmt(g));sfx.coins(8);ui()}}
for(const ev of['pointerdown','keydown'])addEventListener(ev,()=>{if(!on&&!cine&&!bus){initAudio();music.start('title')}},{capture:true,once:true});
let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=Date.now();save();held=false}else if(hid){prev=performance.now();if(on&&!cine&&!modal&&!duel)away((Date.now()-hid)/1000);hid=0}});
function act(){if(!live()||placing)return;initAudio();if(storm)return strike();if(spin)return dropAnchor();if(wait>0||toMael>0){queued=.35;return}startSpin()}
let queued=0;
// the wheel can be grabbed and flicked
const cv=$('stage');
cv.addEventListener('pointerdown',e=>{if(!live())return;initAudio();if(!duel&&!storm&&!placing&&stage.hitBottle(e.clientX,e.clientY))return openBottle();
 const p=stage.pickWheel(e.clientX,e.clientY);
 if(placing){if(p.face)placeAt(p.i);return}
 if(p.on&&!spin&&!storm&&wait<=0&&toMael<=0){drag={a:p.a,t:performance.now(),v:0,moved:0};snap=null;try{cv.setPointerCapture(e.pointerId)}catch(_){}tipHide();return}
 act()});
cv.addEventListener('pointermove',e=>{if(!on||modal||cine)return;const p=stage.pickWheel(e.clientX,e.clientY);
 if(drag){let d=p.a-drag.a;d=Math.atan2(Math.sin(d),Math.cos(d));const now=performance.now(),dt=Math.max(1,now-drag.t)/1000;drag.v=drag.v*.6+(d/dt)*.4;drag.a=p.a;drag.t=now;drag.moved+=Math.abs(d);ang+=d;const q=Math.floor(ang/SEG-.5);if(q!==peg){stage.kick(5,Math.sign(d));sfx.peg(3);peg=q}return}
 if(p.face&&!spin&&!storm&&!duel){tipFor(p.i,e.clientX,e.clientY);if(placing)stage.hoverWedge(p.i);cv.style.cursor=placing?'pointer':'grab'}else{tipHide();stage.hoverWedge(-1);cv.style.cursor=p.on?'grab':'default'}});
const drop=e=>{if(!drag)return;const d=drag;drag=null;if(!live())return;if(d.moved<.12)return startSpin();if(performance.now()-d.t<90&&Math.abs(d.v)>1.6)startSpin(d.v);else snap={from:ang,to:Math.round(ang/SEG)*SEG,t:0}};
cv.addEventListener('pointerup',drop);cv.addEventListener('pointercancel',()=>drag=null);cv.addEventListener('pointerleave',()=>{if(!drag){tipHide();stage.hoverWedge(-1)}});
$('roll').addEventListener('pointerdown',e=>{e.preventDefault();act()});$('roll').onclick=e=>{if(e.detail===0)act();$('roll').blur()};
$('bank').onclick=()=>{doBank();$('bank').blur()};$('belltoll').onclick=()=>{ringBell();$('belltoll').blur()};$('dredge').onclick=()=>{openDredge();$('dredge').blur()};$('bottle').onclick=()=>{$('bottle').blur();openBottle()};
function toggleAuto(){if(s.L.crew&&live()){auto=!auto;sfx.click();ui()}}
$('auto').onclick=()=>{toggleAuto();$('auto').blur()};$('bankat').onclick=()=>{const o=[0,4,8,12,16];opt.bankAt=o[(o.indexOf(opt.bankAt)+1)%o.length];saveOpt();sfx.click();ui();$('bankat').blur()};
$('shopbtn').onclick=()=>body.classList.add('shopopen');$('shopclose').onclick=()=>body.classList.remove('shopopen');
function openPanel(id){if(modal||cine||storm||spin&&duel)return;sfx.click();openModal(id)}
buildHow({D,ART,root:$('howbox')});document.querySelectorAll('[data-ic]').forEach(e=>e.innerHTML=ART.icon(e.dataset.ic));
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{sfx.click();closeModal()});
$('how').onclick=()=>openPanel('howscr');$('tset').onclick=$('menubtn').onclick=()=>{$('tomenu').hidden=!on;$('menubtn').blur();openPanel('setscr')};$('how2').onclick=()=>{closeModal();openPanel('howscr')};
$('tset').innerHTML=ART.icon('gear');$('how').firstChild.innerHTML=ART.icon('compass');for(const i of $('enter').querySelectorAll('i'))i.innerHTML=ART.icon('chainup');
$('ledgerbtn').firstChild.innerHTML=ART.icon('log');$('menubtn').firstChild.innerHTML=ART.icon('gear');$('peek').firstChild.innerHTML=ART.icon('wheel');
const book=createBook({D,ART,get:()=>s,fmt,short,clock,paint:c=>stage.paintWheel(c),sound:i=>sfx.page(i),close:()=>{sfx.click();closeModal()}});
function openLog(k){if(modal||cine||storm||spin&&duel)return;$('ledgerbtn').classList.remove('new');book.open(k);sfx.page(0);openPanel('ledscr');if(document.activeElement)document.activeElement.blur()}
function titleInfo(){$('tagname').textContent=D.voyageName(s.voyage);if(!fresh){$('enter').children[1].textContent=s.won?'Return to the dark':'Back to the wheel';$('saveinfo').textContent=`Voyage ${s.voyage}, ${D.voyageName(s.voyage)}. ${s.won?'The ship was swallowed.':`${s.bells} of 7 bells rung, ${fmt(s.money)} in your purse.`}`}}
$('tomenu').onclick=()=>{if(!on)return;sfx.click();closeModal();if(duel){s.money+=s.duelPaid||0;s.duelPaid=0;duel=null;$('duelbar').hidden=true;stage.setDuel(false);stage.setInk(false);toast('The duel was abandoned','Your toll has been returned')}
 spin=null;snap=null;drag=null;bankQ=false;held=false;toMael=0;save();leftAt=Date.now();on=false;tutDraw(null);body.className='';stage.setGlow(null);stage.showBottle(false);titleInfo();$('title').classList.add('show');stage.title(true);setScene('title')};
$('ledgerbtn').onclick=()=>{$('ledgerbtn').blur();openLog()};
$('vmus').value=opt.mus;$('vsfx').value=opt.sfx;const setQ=()=>[...$('qual').children].forEach(b=>{const o=b.dataset.q==opt.qual;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)});setQ();const vol=()=>['vmus','vsfx'].forEach(id=>{const e=$(id);e.style.setProperty('--v',e.value);e.nextElementSibling.textContent=Math.round(e.value*100)+'%'});vol();$('setscr').addEventListener('input',vol);$('calm').checked=stage.calm=opt.calm;
$('vmus').oninput=e=>{opt.mus=+e.target.value;opt.mute=false;volumes();saveOpt()};$('vsfx').oninput=e=>{opt.sfx=+e.target.value;opt.mute=false;volumes();saveOpt()};$('vsfx').onchange=()=>sfx.coins(3);
$('qual').onclick=e=>{const b=e.target.closest('button');if(!b)return;opt.qual=b.dataset.q;stage.setQuality(opt.qual);setQ();sfx.click();saveOpt()};$('calm').onchange=e=>{opt.calm=stage.calm=e.target.checked;saveOpt()};
$('full').onclick=()=>{try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();if(p)p.catch(()=>toast('Fullscreen is blocked here'))}catch(e){toast('Fullscreen is blocked here')}};
let sure=0;$('reset').onclick=()=>{if(Date.now()-sure<4000){noSave=true;try{localStorage.removeItem(SAVE)}catch(e){}location.reload()}else{sure=Date.now();$('reset').lastChild.textContent='Sure? Click again';setTimeout(()=>$('reset').lastChild.textContent='Wipe save',4000)}};
addEventListener('keydown',e=>{
 if(e.repeat){if(e.code=='Space'&&on&&!modal)e.preventDefault();return}
 if(e.code=='Escape'){if(modal=='dealscr')return;if(modal=='draftscr')$('draftskip').click();else if(modal)closeModal();else if(placing)$('tossit').click();else if(on&&!cine)$('menubtn').click();return}
 if(e.altKey&&!e.ctrlKey&&!e.metaKey&&/^Digit[1-5]$/.test(e.code)){e.preventDefault();if(on&&!cine)dev(+e.code[5]);return}
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code=='KeyM'){opt.mute=!opt.mute;volumes();saveOpt();toast(opt.mute?'Sound off':'Sound on');return}
 const CB={dealscr:'dealcards',draftscr:'draftcards'}[modal];if(CB&&/^(Digit|Numpad)[123]$/.test(e.code)){const c=$(CB).children[+e.code.slice(-1)-1];if(c)c.click();return}
 if(modal=='ledscr'){if(e.code=='KeyL')closeModal();else if(book.key(e.code))e.preventDefault();return}
 if(!live())return;
 if(e.code=='Space'){e.preventDefault();held=!duel&&!storm;heldT=0;act()}
 else if(e.code=='KeyB'||e.code=='Enter'&&e.target==body)doBank();else if(e.code=='KeyR')ringBell();else if(e.code=='KeyD')openDredge();else if(e.code=='KeyE')openBottle();
 else if(e.code=='KeyA')toggleAuto();else if(e.code=='KeyL')openLog()});
// developer keys
function dev(n){
 if(n==1){s.freeDredge++;ui();if(live()&&!spin&&!storm&&!duel&&!placing)openDredge();else toast('One free dredge')}
 else if(n==2){D.UPGRADES.forEach(u=>s.L[u.k]=u.max);auto=false;syncStage();toast('Every upgrade, maxed')}
 else if(n==3){D.WEDGES.forEach(w=>s.found[w.id]=D.hazard(w.id)||w.id=='coin'?1:3);D.BOTTLES.forEach(b=>s.met[b.id]=1);D.RELICS.forEach(r=>s.known[r.id]=1);D.UPGRADES.forEach(u=>s.had[u.k]=1);s.ach=D.ACH.map(a=>a.id);book.refresh();toast('The log is full')}
 else if(n==4){s.money+=1e6;toast('+$1,000,000')}
 else return freeBell();
 sfx.achievement();ui();save()}
// one bell without the duel, with everything a won duel gives
function freeBell(){
 if(s.bells>=7)return;if(modal=='draftscr'||modal=='dealscr'||placing){toast('Finish choosing first');return}
 if(modal)closeModal();if(storm)endStorm();spin=null;snap=null;drag=null;bankQ=false;stage.setInk(false);
 if(!duel)duel={spec:D.duelSpec(s),paid:0,hits:0,spins:0,marks:[],spots:[]};duelEnd(true)}

// ---------- tutorial. seen.tut is the step, 99 means finished or skipped
const tutOn=()=>s.voyage==1&&s.seen.tut<5;
let tutKey='',tutAt=0;
function tutEnd(){s.seen.tut=99;s.seen.bank=1;tutDraw(null);ui();save()}
$('skiptut').onclick=()=>{sfx.click();$('skiptut').blur();tutEnd()};$('coach').lastChild.onclick=()=>{sfx.click();tutEnd()};
// t: what to say. look: what lights up. by: what the note stands next to
function tutDraw(t){
 const c=$('coach');$('skiptut').hidden=!tutOn();
 const look=t?t.look:null;document.querySelectorAll('.tutlook').forEach(e=>{if(e!==look)e.classList.remove('tutlook')});if(look)look.classList.add('tutlook');
 if(!t){c.hidden=true;tutKey='';return}
 const key=s.seen.tut+t.head+t.text;if(key!==tutKey){const fresh=!tutKey.startsWith(s.seen.tut+t.head);tutKey=key;c.querySelector('b').textContent=t.head;c.querySelector('.ct span').innerHTML='<i></i>'.repeat(5);c.querySelector('p').innerHTML=t.text;c.lastChild.hidden=s.seen.tut!=4;if(fresh){c.classList.remove('in');void c.offsetWidth;c.classList.add('in')}}
 [...c.querySelectorAll('.ct span i')].forEach((e,i)=>e.className=i<s.seen.tut?'d':i==s.seen.tut?'n':'');
 c.hidden=false;const r=t.by.getBoundingClientRect(),w=c.offsetWidth,h=c.offsetHeight,side=t.by.closest('#shop')&&innerWidth>760,a=c.firstChild;
 const x=side?r.left-w-20:clamp(r.left+r.width/2-w/2,8,innerWidth-w-8),y=side?clamp(r.top+r.height/2-h/2,8,innerHeight-h-8):t.by.closest('#shop')?r.bottom+16:r.top-h-16;
 c.style.transform=`translate(${Math.round(x)}px,${Math.round(Math.max(8,y))}px)`;a.hidden=!!t.free;a.className=side?'r':t.by.closest('#shop')?'u':'';a.style.cssText=side?`top:${r.top+r.height/2-y-9}px`:`left:${clamp(r.left+r.width/2-x-9,14,w-32)}px`}
function tut(){
 if(!on||cine||!tutOn())return tutDraw(null);
 const q=s.seen,u=D.UPGRADES.find(x=>x.k=='wages'),p=D.price(s,u),tap=matchMedia('(hover:none)').matches||innerWidth<=760,key=k=>`<kbd>${k}</kbd>`,small=innerWidth<=760,step=n=>{q.tut=n;tutAt=s.spins;save()};
 if(q.tut==0&&(spin||s.spins>0))step(1);
 if(q.tut==1&&!spin&&(s.anchors>0&&s.spins>0||s.spins>=3))step(2);
 if(q.tut==2&&s.banks>0){q.bank=1;step(3)}
 if(q.tut<4&&Object.values(s.L).some(x=>x>0)){q.bank=1;step(4)}
 if(q.tut==4&&(s.bells>0||s.spins>tutAt+8))return tutEnd();
 if(modal||duel||storm||placing||small&&body.classList.contains('shopopen')&&q.tut!=3)return tutDraw(null);
 const haul=$('haul');let t;
 if(q.tut==0)t={head:'Spin the wheel',text:tap?'Tap <b>Spin</b> to set it turning.':`Press ${key('Space')} or click <b>Spin</b>.`,look:$('roll'),by:$('roll')};
 else if(q.tut==1)t={head:'Drop the anchor',text:(spin?'':'Spin again. ')+(tap?'While it turns, tap again to stop it.':`While it turns, press ${key('Space')} again to stop it.`)+' It slides on for about two wedges, so aim early.',look:$('roll'),by:haul,free:1};
 else if(q.tut==2)t=s.haul>0?{head:'Bank your haul',text:`This money is not yours yet. A shark bites half of it, the kraken takes it all. ${tap?'Tap <b>Bank it</b>':`Press ${key('B')} or click <b>Bank it</b>`} to keep it safe.`,look:$('bank'),by:$('bank')}:{head:'Win something to bank',text:'Everything you win lands here first, in your haul. Spin until there is money in it.',look:haul,by:haul};
 else if(q.tut==3){
  const el=small&&!body.classList.contains('shopopen')?$('shopbtn'):u.el;
  if(s.money>=p)t={head:'Buy your first upgrade',text:el==u.el?`You can afford <b>${u.name}</b>. ${tap?'Tap':'Click'} it, and every wedge pays double.`:`You can afford <b>${u.name}</b>. Tap <b>Locker</b> to buy it.`,look:el,by:el};
  else if(s.money+s.haul>=p&&s.haul>0)t={head:'Bank it now',text:`Your haul covers <b>${u.name}</b>, your first upgrade. Bank it so you can buy it.`,look:$('bank'),by:$('bank')};
  else t={head:'Banked, and safe',text:`Save ${short(p)} for your first upgrade. Each spin in a row raises the chain and pays more, but the whole haul is at risk until you bank.`,look:$('chain'),by:$('chain')}}
 else{const el=small?$('shopbtn'):$('belltoll');t={head:'Now ring the bells',text:`Save ${short(D.toll(s))} to ring the first bell. Ring all seven and the ship reaches the surface.`,look:el,by:el}}
 tutDraw(t)}
let heldT=0;
addEventListener('keyup',e=>{if(e.code=='Space')held=false});addEventListener('blur',()=>held=false);addEventListener('pagehide',save);
function resize(){stage.resize(innerWidth,innerHeight);book.resize()}addEventListener('resize',resize);

let prev=performance.now(),errs=0;
const G={slow:false,storm:false,duel:false,danger:0,speed:0,zoom:0};
function tick(dt){
 if(live()){
  s.time+=dt;wait-=dt;if(held)heldT+=dt;if(queued>0)queued-=dt;
  if(spin)spinTick(dt);else if(storm)stormTick(dt);else if(snap&&!drag){snap.t+=dt;const u=clamp(snap.t/.22,0,1);ang=snap.from+(snap.to-snap.from)*(1-(1-u)**3);if(u>=1)snap=null}
  if(!spin&&!storm&&!duel&&!placing&&!drag){
   if(toMael>0&&(toMael-=dt)<=0&&D.stormReady(s))startStorm();
   else if(toMael<=0&&wait<=0){
    if(auto&&s.haul>0&&(opt.bankAt?s.chain>=opt.bankAt:!D.pressOn(s))){doBank();wait=.4}
    else if(auto||held&&heldT>.45||queued>0){queued=0;startSpin()}}}
  else if(duel&&!spin&&wait<=0&&queued>0&&duel.spins>0){queued=0;startSpin()}
  if(!placing&&!duel&&(idleT-=dt)<=0){idleT=45;if(!spin&&!storm)line('idle','talk',false)}if(spin)idleT=Math.max(idleT,20);
  if((groanT-=dt)<=0){groanT=55+Math.random()*70;sfx.groan();stage.fx('shake',.12)}
  if((saveT+=dt)>5){saveT=0;save()}if((uiT+=dt)>.5){uiT=0;ui()}if((tutT-=dt)<=0){tutT=.12;tut()}
  for(const b of s.boons)if(b.secs&&(b.secs-=dt)<=0){s.boons=s.boons.filter(x=>x!==b);toast(`${b.name} has worn off`);ui();break}
 }
 if(on||duel)stage.setAngle(ang,rang);
 const m=s.money;if(shown!==m){shown=Math.abs(m-shown)<Math.max(.01,Math.abs(m)*.0008)?m:shown+(m-shown)*Math.min(1,dt*11);$('money').textContent=fmt(shown)}
 const h=s.haul;if(shownHaul!==h){shownHaul=Math.abs(h-shownHaul)<Math.max(.01,Math.abs(h)*.0008)?h:shownHaul+(h-shownHaul)*Math.min(1,dt*12);$('haulv').textContent=fmt(shownHaul)}
 if(s.L.ring&&on){const x=D.ringX(s,ringIdx()),t='×'+(+x.toFixed(1));if(t!==ringShow){ringShow=t;const e=$('ringx');e.lastChild.textContent=t;e.classList.toggle('hot',x>1);e.classList.toggle('max',x>=2.5)}}
 const v=spin?spin.v:storm?storm.v:0,near=spin&&Math.abs(v)<3.2&&(spin.t>spin.T*.45||spin.mode=='stop');
 G.storm=!!storm;G.duel=!!duel;G.speed=v;G.zoom=duel?.62+(near?.38:0):near?.55:storm?.4:0;G.slow=!!(duel&&near);G.danger=duel?.25:s.haul>0&&!s.safe?clamp((s.chain-6)/16,0,.6):0;
 stage.update(modal&&on&&!/^(deal|draft)scr$/.test(modal)?0:dt,G);
}
function frame(){requestAnimationFrame(frame);const now=performance.now(),dt=clamp((now-prev)/1000,0,.1);prev=now;try{tick(dt)}catch(e){if(errs++<3)console.error(e)}}
stage.setQuality(opt.qual=='auto'?(innerWidth<760?'medium':'auto'):opt.qual);
stage.setWheel(s.wheel);stage.setRise(s.won?0:s.bells/7,true);stage.title(true);resize();$('money').textContent=fmt(s.money);
titleInfo();setTheme();
if(!has3D)$('saveinfo').textContent='This browser cannot draw 3D, so the wheel is hidden. Rules and money still work.';
if(/[?&]dev\b/.test(location.search))window.__haw={D,get s(){return s},set(f){f(s);syncStage();ui()},stage,step(n=60,d=1/60){for(let i=0;i<n;i++)tick(d)},get st(){return{on,cine,modal,spin,storm,duel,placing,auto,wait,ang,scene,top:topIdx()}},startSpin,dropAnchor,act,book,openLog,startPlacing,showDraft,doBank,ringBell,openDredge,openBottle,dev,tut,startStorm,strike,finale,showEnd,placeAt,duelEnd,get sfx(){return sfx},get music(){return music},get bus(){return bus}};
frame();
})();

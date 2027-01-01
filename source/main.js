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
// the Kraken's gifts live outside the voyage: pearls, gifts bought, deeds already paid for
const PKEY='haw2-kraken-v1';let P={pearls:0,total:0,got:[],deeds:[]},owed=0;
try{const d=JSON.parse(localStorage.getItem(PKEY));if(d&&Array.isArray(d.got))P={pearls:Math.max(0,d.pearls|0),total:Math.max(0,d.total|0),got:d.got.filter(id=>D.GIFTS.some(g=>g.id===id)),deeds:Array.isArray(d.deeds)?d.deeds:[]}}catch(e){}
D.setGifts(P.got);
const saveP=()=>{if(!noSave)try{localStorage.setItem(PKEY,JSON.stringify(P))}catch(e){}};
// found: best star of each wedge. met: bottles opened. had: upgrades ever bought. known: relics ever held. hexed: curses met. dealt: trades seen
const extra=o=>Object.assign(o,{won:!!o.won,seen:o.seen||{},drunk:o.drunk||[],found:o.found||{},met:o.met||Object.fromEntries((o.drunk||[]).map(k=>[k,1])),had:o.had||{},known:o.known||{},hexed:o.hexed||{},dealt:o.dealt||{}});
const opened=o=>{if(o.bottles>0||o.drunk.length)o.seen.opened=1;return o};
function load(){
 s=extra(D.newRun(1,[]));
 try{const d=JSON.parse(localStorage.getItem(SAVE));
  if(d&&d.s&&Array.isArray(d.s.wheel)&&d.s.wheel.length===N&&d.s.wheel.every(w=>w&&D.WD[w.t])){const b=D.newRun(d.s.voyage||1,d.s.relics||[]),L={...b.L};for(const u of D.UPGRADES)L[u.k]=clamp(d.s.L&&d.s.L[u.k]|0,0,u.max);for(const k in b)if(typeof b[k]=='number'&&!Number.isFinite(d.s[k]))delete d.s[k];s=opened(extra({...b,...d.s,L}));s.jobs=D.goodJobs(s,s.jobs);if(!Array.isArray(s.last))s.last=[];if(!s.seen.v34){for(const[k,g]of[['ring','ring'],['crew','crew'],['hand2','hand2'],['glow2','glow2']])if(s.L[k])s.seen['g_'+g]=1;if(s.storms||s.seen.g_storm)s.seen.g_storm=1;if(P.total)s.seen.l_pearl=1}fresh=false;return d.at||0}
 }catch(e){}
 return 0}
function save(){if(noSave||fresh&&!s.spins)return;s.seen.v34=1;try{localStorage.setItem(SAVE,JSON.stringify({s,at:Date.now()}))}catch(e){}}
const savedAt=load();
// a save from before the Kraken: she pays for bells and deeds already done
if(!fresh&&!P.total){P.deeds=[...s.ach];owed=s.ach.length+(s.voyage-1)*17+D.PEARLS.slice(0,s.bells).reduce((a,b)=>a+b,0);P.pearls+=owed;P.total+=owed;if(owed)saveP()}
const opt={mus:.7,sfx:.8,qual:'high',calm:matchMedia('(prefers-reduced-motion:reduce)').matches,mute:false,bankAt:0,jobs:null};
try{Object.assign(opt,JSON.parse(localStorage.getItem(OPT)))}catch(e){}
// 3.6: sharp by default, once, for everyone who never chose a setting
if(!opt.v36){if(opt.qual=='auto')opt.qual='high';opt.v36=1;opt.step=opt.hstep=0}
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
const live=()=>on&&!modal&&!cine&&!halted();
const topIdx=()=>mod(Math.round(-ang/SEG),N),ringIdx=()=>mod(Math.round(-rang/(TAU/8)),8);

// small views
let pri=0,priT=0;
function banner(t,sub='',p=1,cls=''){const now=performance.now();if(now<priT&&p<pri)return;pri=p;priT=now+(p>1?950:350);document.querySelectorAll('.banner').forEach(b=>b.remove());const d=document.createElement('div');d.className='banner '+cls;const b=document.createElement('b'),m=document.createElement('small');b.textContent=t;m.textContent=sub;d.append(b);if(sub)d.append(m);body.append(d);const ms=p>4&&sub.length>18?2600:1350;d.style.animationDuration=ms+'ms';setTimeout(()=>d.remove(),ms)}
function flash(c,a=.4){if(opt.calm)return;const f=$('flash');f.style.background=c;f.animate([{opacity:a},{opacity:0}],{duration:420,easing:'ease-out'})}
// phones, upright or sideways: the HUD folds into one strip along the top
// one switch for the whole play screen. drawer: the Locker slides up from below. compact: the readouts sit in a strip along the top
const drawer=()=>innerWidth<=760||innerWidth<=1000&&innerHeight>560,compact=()=>drawer()||innerHeight<=560,moneyTxt=v=>compact()&&v>=1e5&&v<1e6?short(v):fmt(v);
const haulTxt=v=>small()&&v>=1e3?short(v):fmt(v);
function toast(t,sub=''){const box=$('toasts');while(box.children.length>(small()?1:3))box.firstChild.remove();const d=document.createElement('div');d.textContent=t;if(sub){const m=document.createElement('small');m.textContent=sub;d.append(m)}box.append(d);setTimeout(()=>d.remove(),4200)}
let popN=0;
function pop(t,c,big=1,p=stage.pointerScreen()){if(document.querySelectorAll('.pop').length>9)return;const d=document.createElement('div');d.className='pop';d.textContent=t;d.style.color=c;body.append(d);const w=d.offsetWidth/2,room=innerWidth-(small()?0:parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--side'))||0);big=Math.min(big,room/2/w*.94);const half=w*Math.max(1,big)+8,x=Math.max(half,Math.min(room-half,p.x+[0,-60,60,-30,30][popN++%5])),y=p.y+20;d.animate([{transform:`translate(${x-w}px,${y}px) scale(.5)`,opacity:0},{transform:`translate(${x-w}px,${y-22}px) scale(${1.18*big})`,opacity:1,offset:.16},{transform:`translate(${x-w}px,${y-40}px) scale(${big})`,opacity:1,offset:.65},{transform:`translate(${x-w}px,${y-96}px) scale(${.9*big})`,opacity:0}],{duration:1250,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>d.remove()}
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
const obj=k=>ART.obj?ART.obj(k):ART.icon({help:'compass',kraken:'kraken'}[k]||k);
document.querySelectorAll('[data-ic]').forEach(e=>e.innerHTML=ART.icon(e.dataset.ic));
$('crest').innerHTML=ART.captain('18 6 176 176');$('coach').querySelector('.face').innerHTML=ART.captain('18 6 176 176');$('stormbar').firstChild.innerHTML=ART.icon('storm');$('gulpbar').firstChild.innerHTML=ART.icon('gulper');$('bottle').children[1].innerHTML=ART.icon('msg');
D.UPGRADES.forEach(u=>{const b=u.el=document.createElement('button');b.onclick=e=>{buy(u,e.shiftKey);b.blur()};b.onpointerenter=()=>{if(!b.disabled)sfx.hover()};$('list').append(b)});
for(let i=0;i<D.BELLS;i++)$('bells').insertAdjacentHTML('beforeend',`<span>${ART.icon('bell')}</span>`);
function buy(u,many){
 if(!live()||duel||!D.canBuy(s,u)){sfx.denied();return}
 do{s.money-=D.price(s,u);s.L[u.k]++}while(many&&D.canBuy(s,u));
 s.money=Math.max(0,s.money);const max=s.L[u.k]>=u.max;max?sfx.sold():sfx.buy();
 u.el.classList.remove('bought');void u.el.offsetWidth;u.el.classList.add('bought');
 if(u.k=='crew')auto=true;if(GUIDES[u.k=='baro'?'storm':u.k]&&s.L[u.k]==1)wait=Math.max(wait,.8);
 line('buy','laugh',false);syncStage();ui();save()}
let relicKey='',hexIc='';
const setBtn=(b,h,ready,p,dis)=>{if(b.h!==h)b.innerHTML=b.h=h;b.classList.toggle('ready',ready);b.style.setProperty('--p',clamp(p,0,1).toFixed(3));if(b.disabled!==dis)b.disabled=dis};
function ui(){
 let maxed=0,ready=0,locked=0;
 for(const u of D.UPGRADES){const l=s.L[u.k],max=l>=u.max,op=D.open(s,u)||l>0;if(l>0)s.had[u.k]=1;const tease=!op&&u.deck==s.bells+1&&!locked;if(tease)locked=1;u.el.hidden=!op&&!tease;if(u.el.hidden)continue;if(max)maxed++;const p=max?0:D.price(s,u);
  const h=tease?`<span class="ic">${ART.icon('hatch')}</span><b>Locked below deck</b><small>Ring bell ${s.bells+1} to break the chain</small><span class="below" aria-label="${D.UPGRADES.filter(x=>x.deck==s.bells+1).length} upgrades wait below">${D.UPGRADES.filter(x=>x.deck==s.bells+1).slice(0,6).map(x=>'<i>'+ART.icon(x.k)+'</i>').join('')}</span>`:`<span class="ic">${ART.icon(u.k)}</span>${max?'':`<em>${short(p)}</em>`}<b>${u.name}</b><small>${max?u.fx(l):step(u.fx(l),u.fx(l+1)).join(' → <u>')+'</u>'}</small><span class="pips">${'<i class="d"></i>'.repeat(l)+'<i></i>'.repeat(u.max-l)}</span>`;
  if(u.h!==h)u.el.innerHTML=u.h=h;const can=!tease&&!max&&s.money>=p;if(can)ready++;if(u.can!==can){u.can=can;u.el.disabled=!can;u.el.classList.toggle('ready',can)}if(u.k=='wages'){const n=can&&!l&&s.voyage==1;u.el.classList.toggle('nudge',n);$('shopbtn').classList.toggle('nudge',n)}u.el.classList.toggle('max',max);u.el.classList.toggle('tease',tease);u.el.style.setProperty('--p',tease||max?0:clamp(s.money/p,0,1).toFixed(3))}
 $('sold').hidden=!maxed;
 const tl=D.toll(s),dp=D.dredgePrice(s),spec=s.bells<7?D.duelSpec(s):null,can=s.money+s.haul>=tl;
 if(spec)setBtn($('belltoll'),`<span class="pic1">${ART.icon('bell')}</span><b>Ring bell ${s.bells+1}</b><small><span>${spec.name}<br>${spec.need} marks, ${spec.spins} spins</span></small><span class="mt"><i></i></span><em>${short(tl)}</em>`,can,(s.money+s.haul)/tl,!can||!!duel||!!storm);
 setBtn($('dredge'),`<span class="pic1">${ART.icon('castnet')||ART.icon('net')}</span><b>Cast the net</b><small><span>${s.freeDredge?`${s.freeDredge} free cast${s.freeDredge>1?'s':''}<br>owed to you`:`Pick 1 of ${D.has('nets3')?4:3}<br>new wedges`}</span></small><span class="mt"><i></i></span><em>${dp?short(dp):'Free'}</em>`,s.money>=dp,dp?s.money/dp:1,s.money<dp||!!duel||!!storm);
 if(can||s.money>=dp)ready++;$('shopbtn').classList.toggle('ready',!!ready);{const n=$('shopbtn').querySelector('.lkn');if(n.t!==ready){n.t=ready;n.hidden=!ready;n.textContent=ready}}
 [...$('bells').children].forEach((e,i)=>{e.classList.toggle('on',i<s.bells);e.classList.toggle('next',i==s.bells)});pearlUi();
 $('belltower').title=`${s.bells} of 7 bells rung. Click to see what each one does.`;$('foot').textContent=s.bells?`${7-s.bells} more bell${s.bells<6?'s':''} to raise the ship`:'Ring all 7 bells to raise the ship';
 $('circle').textContent=(s.voyage>1&&!compact()?`Voyage ${s.voyage}: `:'')+D.voyageName(s.voyage);
 // the Maelstrom's gauge is not there at all until the Barometer is bought. Then it rises into place
 {const sb=$('stormbar'),lk=!s.L.baro;if(sb.hidden!==lk){sb.hidden=lk;if(!lk&&on){sb.classList.add('unlock');setTimeout(()=>sb.classList.remove('unlock'),1800)}}if(!sb.tip)sb.tip={ic:'storm',name:'The Maelstrom',text:'Good spins fill it. When it is full, a Maelstrom starts.'}}
 gauges();jobsUi();
 if(s.L.baro){const v=clamp(s.storm/D.stormNeed(s),0,1);fill($('sfill'),storm?1-Math.max(0,storm.t)/storm.L:v);$('stormbar').dataset.n=storm||v>=1?'!':'';$('stext').textContent=storm?'Maelstrom!':'Maelstrom';$('stormbar').classList.toggle('full',v>=1)}
 $('auto').hidden=$('bankat').hidden=!s.L.crew;$('auto').textContent='Crew: '+(auto?'on':'off');$('bankat').textContent=opt.bankAt?`Bank at ${opt.bankAt}`:'Bank wisely';
 $('stats').textContent=`${s.spins.toLocaleString('en-US')} spins, best haul ${short(s.best)}`;
 {const c=$('chain').lastChild,t='×'+(+D.chainX(s).toFixed(2));if(c.textContent!=t){c.textContent=t;c.classList.remove('nudge');void c.offsetWidth;c.classList.add('nudge')}}const dg=D.danger(s);$('risk').lastChild.textContent=dg?Math.round(dg*100)+'%':'Safe';$('risk').classList.toggle('safe',!dg);$('risk').style.setProperty('--r',Math.min(1,dg/.6));$('risk').dataset.lv=!dg?0:dg<.2?1:dg<.35?2:3;$('risk').title=dg?`${Math.round(dg*100)} in 100 spins end in teeth`:'Nothing can bite you right now';
 $('ringx').hidden=!s.L.ring;
 $('bank').disabled=!(s.haul>0)||!!duel||!!storm;$('bank').classList.toggle('queued',bankQ);$('haul').classList.toggle('hot',s.haul>0&&s.chain>=6);
 const rk=s.relics.join();if(rk!==relicKey){relicKey=rk;$('relicrow').innerHTML=s.relics.map(id=>{const r=D.RELICS.find(x=>x.id==id);return `<span data-tip tabindex="0" aria-label="${r.name}: ${r.desc}">${ART.icon(id)}</span>`}).join('');relicTips($('relicrow'))}
 drawBoons(boonList());
 const bd=D.bottleDue(s)&&!duel&&on&&!placing;if(bd&&$('bottle').hidden){sfx.bottle();line('bottle','offer',false);stage.showBottle(true)}$('bottle').hidden=!bd;$('bottle').classList.toggle('first',!s.seen.opened);if(!bd)stage.showBottle(false);
}
const relicTips=box=>[...box.children].forEach((e,i)=>{const r=D.RELICS.find(x=>x.id==s.relics[i]);e.tip={ic:r.id,name:r.name,text:r.desc,small:'Relic. Yours on every voyage'}});
// ---- everything that works on the wheel right now: an icon, a name, and a bar that runs down
const FXIC={gain:'gold',time:'grease',price:'scrip',bite:'cage',slip:'anchor',glow:'glow',need:'storm',dredge:'castnet',twin:'twin',start:'chain'},most={},chips=new Map();
function boonList(){const n=(v,u='spin')=>`${v} ${u}${v==1?'':'s'}`,L=s.boons.filter(b=>!b.curse).map(b=>{const tr=b.trade&&D.TRADES.find(x=>x.id==b.trade),v=b.secs?Math.ceil(b.secs):b.left;
  return{k:b.name,name:b.name,c:tr?'trade':'',ic:tr?tr.ic:b.name=='Blood Moon'?'blood':FXIC[Object.keys(b.e)[0]]||'msg',text:tr?tr.good+'. '+tr.bad+'.':D.fxText(b.e)+'.',v:v>0?v:0,b:tr?'Bell '+(s.bells+1):b.secs?v+'s':v>0?v:'',small:tr?`Ends when you ring bell ${s.bells+1}`:b.secs?n(v,'second')+' left':v>0?n(v)+' left':'For the whole voyage'}});
 const add=(k,on,ic,name,text,v,b=v)=>{if(on)L.push({k,ic,name,text,v,b,c:'',small:v>0?n(v)+' left':'Until your next landing'})};
 add('safe',D.shielded(s),'siren','Nothing can bite','Sharks and the kraken let you pass.',s.safe);add('hush',s.hush>0&&!(s.safe>0),'horn','Teeth ignore songs','No siren or trident can scare the teeth again until this ends.',s.hush);add('blaze',s.blaze>0,'sun','Black Sun','Every wedge on the wheel glows.',s.blaze);add('swift',s.swift>0,'seahorse','Seahorse','Spins take 40% less time.',s.swift);
 add('rum',s.rum>1,'rum','Captain’s Rum',`Your next landing pays ×${s.rum}.`,0,'×'+s.rum);add('fresh',s.fresh&&s.L.fresh,'fresh','Fresh Start',`Your next landing pays ×${1+.5*s.L.fresh}.`,0,`×${1+.5*s.L.fresh}`);
 if(s.soak>0)L.push({k:'soak',ic:'sponge',name:'Sea Sponge',text:`The next bite takes ${Math.round(s.soak*100)}% less.`,v:0,b:`−${Math.round(s.soak*100)}%`,c:'',small:'Until something bites'});return L}
function drawBoons(L){for(const[k,e]of chips)if(!L.some(x=>x.k==k)){e.remove();chips.delete(k);delete most[k]}
 for(const x of L){let e=chips.get(x.k);if(!e){e=document.createElement('div');e.dataset.tip='';e.tabIndex=0;e.innerHTML=`<i>${ART.icon(x.ic)}</i><span></span><b></b><u></u>`;chips.set(x.k,e);$('boons').append(e)}
  most[x.k]=Math.max(most[x.k]||0,x.v);e.className='boon '+x.c;e.children[1].textContent=x.name;e.children[2].textContent=x.b;e.style.setProperty('--p',x.v>0?(x.v/most[x.k]).toFixed(3):1);e.classList.toggle('low',x.v>0&&x.v<=3);e.tip=x;e.setAttribute('aria-label',`${x.name}. ${x.text} ${x.small}`)}
 if(infoEl){if(!infoEl.isConnected)infoHide();else infoShow(infoEl)}}
// the liquid in a gauge. Every change makes it slosh
function fill(e,v){v=clamp(v,0,1);if(e.v===v)return;const jump=Math.abs(v-(e.v||0))>.008;e.v=v;e.style.setProperty('--v',v.toFixed(4));e.parentNode.parentNode.style.setProperty('--v',v.toFixed(3));if(jump&&!opt.calm){e.classList.remove('slosh');void e.offsetWidth;e.classList.add('slosh')}}
// the gulpers and the curse, two gauges under the Maelstrom
function gauges(){const g=$('gulpbar'),h=$('hexbar'),set=(e,v,t)=>{fill(e.lastChild.firstChild,v);const x=e.lastChild.lastChild;if(x.textContent!==t)x.textContent=t};
 g.hidden=!D.hard(s);if(!g.hidden){const on=s.gulp>0,left=D.TURN-s.beast;g.classList.toggle('hunt',on);g.dataset.n=on?s.gulp:left<=9?left:'';set(g,on?s.gulp/D.GULP:s.beast/D.TURN,on?`Gulpers! ${s.gulp} left`:'Gulpers');
  g.tip={ic:'gulper',name:on?'The gulpers are here':'Gulpers',text:'Every '+D.TURN+' spins the sharks turn into gulpers. Land on one and it swallows a wedge. Once one has eaten, they turn back.',small:(on?`They leave in ${s.gulp} spin${s.gulp>1?'s':''}`:`They come in ${left} spin${left>1?'s':''}`)+(s.lost.length?`. The Kraken holds ${s.lost.length} of your wedges`:'')}}
 h.hidden=!D.hexOpen(s);if(!h.hidden){s.seen.hex=1;const c=D.cursed(s),q=c&&D.HEXES.find(x=>x.id==c.curse),ic=q?'h_'+q.id:'hex',left=Math.max(0,D.HEXEVERY-s.hex);if(hexIc!==ic){hexIc=ic;h.firstChild.innerHTML=ART.icon(ic)}h.classList.toggle('on',!!c);h.dataset.n=c?c.left:'';set(h,c?c.left/c.max:s.hex/D.HEXEVERY,c?`${c.name}: ${c.left}`:'Curse');
  h.tip=c?{ic,name:c.name,text:q.text+'.',small:`${c.left} spin${c.left>1?'s':''} left, then the sea pays you`}:{ic,name:'Curse of the deep',text:'It fills with every spin. When it is full, you turn over one of three curses. Outlast it and the sea pays you '+D.HEXPAY+' spins of pay.',small:left?`${left} more spin${left>1?'s':''}`:'Any moment now'}}}
// ---- tasks: three slips under the gauges. Folded, only their medallions show
let jobKey='';const pl=n=>`${n} pearl${n>1?'s':''}`;
function jobsUi(){const b=$('jobs'),L=$('joblist'),lk=!s.L.tasks;if(b.hidden!==lk)b.hidden=lk;if(lk)return;const open=!compact()&&(opt.jobs==null?innerHeight>880&&innerWidth>1000:opt.jobs);b.classList.toggle('open',open);$('jobhead').setAttribute('aria-expanded',open);
 const key=s.jobs.map(j=>j.id+j.from).join();if(key!==jobKey){const old=jobKey.split(',');jobKey=key;L.replaceChildren(...s.jobs.map(j=>{const o=D.jobOf(j),e=document.createElement('div');e.className='job'+(o.big?' big':'')+(old.includes(j.id+j.from)?'':' new');e.dataset.tip='';e.tabIndex=0;e.innerHTML=`<i><span>${ART.icon(o.ic)}</span></i><b>${o.t(j.n)}</b><u></u><em>${j.pay}${pearlIc()}</em>`;return e}))}
 s.jobs.forEach((j,i)=>{const e=L.children[i],o=D.jobOf(j),v=D.jobAt(s,j);e.style.setProperty('--p',(v/j.n).toFixed(3));const t=v+' of '+j.n;if(e.t!==t){e.t=t;e.children[2].textContent=t;e.setAttribute('aria-label',`${o.t(j.n)}: ${t}. Pays ${pl(j.pay)}`);e.tip={ic:o.ic,name:o.t(j.n),text:`${t} done.`,small:`Pays ${pl(j.pay)}, then a new task takes its place`}}})}
function doTasks(){if(!s.L.tasks)return;const n=s.jobs.length,done=D.doJobs(s);for(const j of done){banner('Task done',D.jobOf(j).t(j.n),3,'sea');gainPearls(j.pay,'Task done: '+D.jobOf(j).t(j.n));sfx.achievement()}if(done.length||n!=s.jobs.length){jobsUi();if(done.length){achieve();save()}}}
function foldJobs(){if(!s.L.tasks)return;if(compact()){if(!modal)openLog('tasks');return}opt.jobs=!$('jobs').classList.contains('open');saveOpt();sfx.page?sfx.page(1):sfx.click();jobsUi()}
// ---- one small panel explains anything that carries a tip
const info=$('info');let infoEl=null,infoT=0;
function infoHide(){infoEl=null;info.classList.remove('show')}
function infoShow(e){const x=e.tip;if(!x)return;infoEl=e;const key=x.ic+x.name+x.text+x.small;if(info.k!==key){info.k=key;info.innerHTML=`<i>${ART.icon(x.ic)}</i><div><b>${x.name}</b><p>${x.text}</p>${x.small?`<small>${x.small}</small>`:''}</div>`}
 const q=e.getBoundingClientRect(),w=info.offsetWidth,h=info.offsetHeight,up=q.top+q.height/2>innerHeight*.6;info.style.transform=`translate(${Math.round(clamp(q.left+(q.width>120?0:q.width/2-34),8,innerWidth-w-8))}px,${Math.round(clamp(up?q.top-h-12:q.bottom+12,8,innerHeight-h-8))}px)`;info.classList.add('show')}
const infoOn=e=>{const x=e.target.closest&&e.target.closest('[data-tip]');clearTimeout(infoT);if(x&&!body.classList.contains('duel')){infoShow(x);if(e.pointerType=='touch')infoT=setTimeout(infoHide,4200)}else if(infoEl)infoHide()};
document.addEventListener('pointerover',infoOn);document.addEventListener('focusin',infoOn);document.addEventListener('pointerleave',infoHide);
function syncStage(){stage.setWheel(s.wheel);stage.setHands(D.hands(s).length);stage.setRing(s.L.ring?D.RING.map((v,i)=>D.ringX(s,i)):null);stage.setRise(s.bells/7);music.intensity(s.bells/7);setTheme();showGlow()}
function setTheme(){stage.setVoyage(s.voyage);body.dataset.v=Math.min(6,s.voyage)}

// ---------- pearls and the Kraken
let pearlN='';const pearlIc=()=>ART.icon('pearlcoin')||ART.icon('pearl');
function pearlUi(){const n=P.pearls,can=D.GIFTS.some(g=>!P.got.includes(g.id)&&D.giftOpen(P.got,g.id)&&g.cost<=n);const back=!!s&&!s.won&&s.lost.some(x=>x.n>=D.LOSTREADY&&D.lostPrice(x)<=n),key=[n,can,back].join();if(pearlN===key)return;pearlN=key;$('pearls').innerHTML=pearlIc()+'<b>'+n+'</b>';for(const id of['krakbtn','tkrak','endkrak']){$(id).querySelector('.cnt').innerHTML=n?pearlIc()+n:'';$(id).classList.toggle('new',can||back&&id!='endkrak')}}
function gainPearls(n,why){if(!(n>0))return;P.pearls+=n;P.total+=n;saveP();pearlUi();const e=$('pearls');e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump');if(why)toast(`+${n} pearl${n>1?'s':''}`,why);sfx.coins(2);}
// ---- where pearls come from: one page, five ways, each with what it pays and how far you are. It lies over whatever is open
const pearlRow=(L)=>`<span class="pstr">${L.map(([n,on])=>`<i class="${on?'on':''}">${on===2?'<svg viewBox="0 0 20 20"><path d="M4 10.500L8.500 15L16.500 5.500"/></svg>':n}</i>`).join('')}</span>`;
function openPearls(){const x=on?s:null,h=x&&D.hard(x)?1:0,b=x?x.bells:0,deeds=P.deeds.length,ways=[
  ['bells','bell','Ring a bell','Beat him in a duel. Later bells pay more.',pearlRow(D.PEARLS.map((n,i)=>[n+h,x&&i<b?2:i==b?1:0])),'1 to '+(D.PEARLS[6]+h)],
  ['deeds','trophy','Do a deed','Small feats, listed in the log.',`<span class="pbar" style="--p:${deeds/D.ACH.length}"><b>${deeds} of ${D.ACH.length} done</b></span>`,'1'],
  ['tasks','tasks','Finish a task',x&&x.L.tasks?'Three hang on your board now.':'Buy the Task Board after bell 3.',x&&x.L.tasks?pearlRow(x.jobs.map(j=>[j.pay,1])):`<span class="plock">${ART.icon('lock')}Not bought yet</span>`,'1 to 5'],
  ['sweep','storm','Sweep a Maelstrom','Strike every lit wedge before time runs out.',x&&!x.L.baro?`<span class="plock">${ART.icon('lock')}Buy the Barometer</span>`:`<span class="pnote">${x?x.sweeps:0} swept so far</span>`,'1'],
  ['chain','kraken','Feed her a long chain','Lose a chain of 8 or more to the kraken.','<span class="pnote">She chokes, and spits one up</span>','1']];
 const e=$('pearlhow');e.innerHTML=`<div class="pbox" role="dialog" aria-modal="true" aria-labelledby="phh"><div class="pshell">${ART.icon('pearlcoin')}</div><h2 id="phh">How to find pearls</h2><p class="phave">You have <b>${P.pearls}</b>${pearlIc()}</p><ol>${ways.map(([k,ic,t,d,x,n],i)=>`<li class="p-${k}" style="--i:${i}"><i class="pic">${ART.icon(ic)}</i><div><h3>${t}</h3><p>${d}</p>${x}</div><strong aria-label="Pays ${n}"><small>pays</small>${n}${pearlIc()}</strong></li>`).join('')}</ol><button class="platered" id="phok">Got it</button></div>`;
 e.hidden=false;sfx.page?sfx.page(0):sfx.click();$('phok').onclick=closePearls;e.onclick=q=>{if(q.target===e)closePearls()};setTimeout(()=>{if(!e.hidden)$('phok').focus({preventScroll:true})},60)}
// ---- the seven bells: one rope, a card for whichever bell you touch
function openBells(pickd){const e=$('pearlhow'),b=s.bells,hard=D.hard(s)?1:0;let sel=clamp(pickd??Math.min(b,6),0,6);
 const card=i=>{const d=D.duelSpec({...s,bells:i,mercy:i==b?s.mercy:0}),t=D.toll({...s,bells:i}),st=i<b?'done':i==b?'now':'later',have=s.money+s.haul,ups=D.UPGRADES.filter(u=>(u.deck|0)==i+1);
  return `<div class="bcard" data-st="${st}"><div class="bcl"><i>${ART.icon('bell')}</i><u>${i+1}</u></div><div class="bct"><small>${{done:'Rung',now:'Next',later:`After bell ${i}`}[st]}</small><h3>${d.name}</h3><p>${d.desc}</p></div><ul>
   <li><i>${ART.icon('gold')}</i><span>Toll</span><b>${short(t)}</b>${i==b?`<em style="--p:${Math.min(1,have/t)}"></em>`:''}</li><li><i>${ART.icon('glow')}</i><span>To win</span><b>${d.need} marks, ${d.spins} spins</b></li><li><i>${ART.icon('pearlcoin')}</i><span>Pays</span><b>${D.PEARLS[i]+hard} pearl${D.PEARLS[i]+hard>1?'s':''}, +5%</b></li></ul>${ups.length?`<div class="bup"><span>Opens in the Locker</span>${ups.slice(0,3).map(u=>`<b>${u.name}</b>`).join('')}${ups.length>3?`<span>and ${ups.length-3} more</span>`:''}</div>`:''}</div>`};
 e.innerHTML=`<div class="pbox bellbox" role="dialog" aria-modal="true" aria-labelledby="phh"><h2 id="phh">The seven bells</h2><p class="phave">Ring all seven and the ship rises. <b>${b} of 7</b> rung.</p><div class="brope" role="tablist">${[...Array(7)].map((_,i)=>`<button role="tab" data-i="${i}" class="${i<b?'done':i==b?'now':''}" aria-label="Bell ${i+1}" style="--i:${i}">${ART.icon('bell')}<span>${i<b?'✓':i+1}</span></button>`).join('')}</div><div id="bcard"></div><div class="bhow"><span><i>1</i>Pay the toll in the Locker</span><span><i>2</i>Land on his gold marks</span><span><i>3</i>Earn 5% more, for good</span></div><button class="platered" id="phok">Got it</button></div>`;
 const show=(i,q)=>{sel=i;e.querySelectorAll('.brope button').forEach((x,j)=>{x.classList.toggle('sel',j==i);x.setAttribute('aria-selected',j==i)});$('bcard').innerHTML=card(i);if(q)sfx.bell?sfx.bell(i+1):sfx.click()};show(sel);
 e.querySelector('.brope').onclick=q=>{const x=q.target.closest('button');if(x)show(+x.dataset.i,1)};e.turn=d=>show((sel+d+7)%7,1);
 e.hidden=false;body.classList.remove('shopopen');sfx.click();$('phok').onclick=closePearls;e.onclick=q=>{if(q.target===e)closePearls()};setTimeout(()=>{if(!e.hidden)$('phok').focus({preventScroll:true})},60)}
function closePearls(){const e=$('pearlhow');if(e.hidden)return false;e.hidden=true;e.turn=null;e.innerHTML='';sfx.click();return true}
addEventListener('keydown',e=>{if($('pearlhow').hidden)return;if(e.code!='Tab'){e.preventDefault();e.stopImmediatePropagation()}if($('pearlhow').turn&&/^Arrow(Left|Right)$/.test(e.code)){$('pearlhow').turn(e.code=='ArrowLeft'?-1:1);return}if(/^(Escape|Space|Enter)$/.test(e.code)&&!e.repeat)closePearls()},true);
// ---- the first visit: fog rolls over everything but her eye, and it stays until you touch it
function openFog(){if(modal)return;const f=$('fogscr');body.classList.remove('shopopen');s.seen.fog=1;save();openModal('fogscr');
 const put=()=>{if(modal!='fogscr')return;const r=$('krakbtn').querySelector('i').getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,R=r.width/2+9;f.style.setProperty('--x',x+'px');f.style.setProperty('--y',y+'px');f.style.setProperty('--r',R+'px');f.dataset.v=y<innerHeight/2?'top':'low';f.eye=[x,y,R+16];requestAnimationFrame(put)};put();
 $('fogsay').innerHTML=`<b>She felt that</b><span>${tap()?'Tap':'Click'} the eye to meet the Kraken.</span><small>You hold <b>${P.pearls}</b>${pearlIc()}. She trades them for gifts that never leave you.</small>`;sfx.groan();
 f.onclick=e=>{const[x,y,R]=f.eye;if(e.detail===0||Math.hypot(e.clientX-x,e.clientY-y)<R){closeModal();openKrak();return}sfx.denied();f.classList.remove('no');void f.offsetWidth;f.classList.add('no')}}
function buyGift(id){const g=D.GIFTS.find(x=>x.id==id);if(!g||P.got.includes(id)||!D.giftOpen(P.got,id)||P.pearls<g.cost)return false;P.pearls-=g.cost;P.got.push(id);D.setGifts(P.got);saveP();if(fresh||!s.spins&&!s.bells&&s.voyage==1){s=extra(Object.assign(D.newRun(1,[]),{seen:s.seen}))}
 pearlUi();syncStage();ui();return true}
// a swallowed wedge, bought back. It waits in s.ret until it is set into the wheel
function buyBack(i){const x=s.lost[i];if(!x||x.n<D.LOSTREADY||s.ret||P.pearls<D.lostPrice(x))return false;P.pearls-=D.lostPrice(x);s.lost.splice(i,1);s.ret=x.w;saveP();save();pearlUi();sfx.sold();closeModal();toast(D.WD[x.w.t].name+' is yours again','Set it anywhere on the wheel');return true}
const krak=createKraken({D,ART,get:()=>P,buy:buyGift,lost:()=>s.won?[]:s.lost,buyBack,sfx:new Proxy({},{get:(t,k)=>(...a)=>sfx[k]?sfx[k](...a):0}),close:()=>{sfx.click();closeModal()},pearls:openPearls});$('pearls').onclick=()=>{if(!modal)openPearls()};
function openKrak(){if(modal||storm||spin&&duel||cine&&!$('end').classList.contains('show'))return;initAudio();sfx.kraken();krak.open();openModal('krakscr');if(document.activeElement)document.activeElement.blur()}

// what each wedge shows right now
function showGlow(win=null){const g=Array(N).fill(null);
 if(duel){for(let i=0;i<N;i++)g[i]=duel.marks.includes(i)?{c:0xffc030,k:2,a:.95,p:5}:duel.spots.includes(i)?{c:0xff2010,k:1.6,a:.9,p:8}:{c:0,k:0,a:.75}}
 else if(storm){for(let i=0;i<N;i++)g[i]=storm.hit.has(i)?{c:0,k:0,a:.9}:D.dead(s.wheel[i])?{c:0,k:0,a:.7}:{c:0x40ffe0,k:1.4,a:.6,p:9}}
 else{s.wheel.forEach((w,i)=>{if(D.hazard(w.t)&&(D.shielded(s)||D.calmed(s,i)&&!D.add(s,'deaf')))g[i]={c:0x0,k:0,a:.6};else if(w.t=='gulper')g[i]={c:0xa8e03a,k:1.3,a:.5,p:4};else if((w.t=='siren'||w.t=='trident')&&s.hush>0)g[i]={c:0,k:0,a:.55}});s.wheel.forEach((w,i)=>{if(D.WD[w.t].r==4&&!g[i])g[i]={c:0xffb8ff,k:1.1,a:.26,p:1.7}});if(s.blaze>0)s.wheel.forEach((w,i)=>{if(!D.dead(w))g[i]={c:0xffa030,k:1.6,a:.8,p:5}});if(glow2I>=0)g[glow2I]={c:0xff60d0,k:1.5,a:.85,p:6};if(glowI>=0)g[glowI]={c:0xffe070,k:1.5,a:.85,p:6}}
 if(placing){for(let i=0;i<N;i++)g[i]=!D.canPlace(s,i,placing.w)?{c:0,k:0,a:.8}:s.wheel[i].t==placing.w.t?{c:0x60ffb0,k:1.7,a:.95,p:6}:{c:0x40e0ff,k:.9,a:.35,p:3}}
 if(win)for(const[i,c,k]of win)g[i]={c,k:k||2.2,a:1,p:14};
 stage.setGlow(g)}

// ---------- spinning
const spinning=()=>!!spin;
function startSpin(flick=0){
 if(!live()||spin||storm||placing||modal)return;
 if(duel&&duel.spins<=0)return;
 let T=duel?2.9:D.spinTime(s),revs=clamp(T*1.12,1.5,3)+Math.random()*.9,curse=duel?duel.curse:'';
 if(duel){if(curse=='gale'){T=2.1;revs=3.4}if(curse=='ink')stage.setInk(true)}
 else{glowI=D.glowSpot(s);glow2I=s.L.glow2?D.glowSpot(s,Math.random,glowI):-1;showGlow()}
 if(flick)revs=clamp(revs*clamp(Math.abs(flick)/9,.7,1.35),1.2,4);
 const dir=flick<0?-1:1;
 spin={t:0,T,w0:dir*revs*TAU*2.4/T,mode:'free',curse,flip:curse=='under'?T*(.28+Math.random()*.2):0,driftT:.7,v:0,calls:0};spin.v=spin.w0;peg=Math.floor(ang/SEG-.5);
 sfx.spin();revealT=0;tipHide();rollLabel()}
function dropAnchor(){
 if(!spin||spin.mode!='free'||spin.t<(duel?.3:.22))return; // a duel cannot be won by tapping twice
 if(!duel&&D.add(s,'jam')){if(!spin.jam){spin.jam=1;sfx.denied();banner('The winch is jammed','The wheel stops when it wants to',2,'ink')}return}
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
 const c=spin.curse,i=topIdx(),held=spin.mode=='stop';spin=null;stage.setInk(false);rollLabel();
 // drift to the wedge's centre so the result is never ambiguous
 snap={from:ang,to:-Math.round(-ang/SEG)*SEG,t:0};{const k=Math.round(ang/SEG)*SEG;snap.to=ang+(k-ang)*.55}
 if(duel)return duelLand(i,c);
 landed(i,held)}
let snap=null;
const WCOL={shark:0xff4030,kraken:0x9040ff,gulper:0xa8e03a};
function landed(i,anchor){
 const glow=glowI,ri=ringIdx(),r=D.land(s,i,{glow,glow2:glow2I,ring:ri,anchor}),w=D.WD[r.t];glowI=glow2I=-1;caught(r.t=='gulper'?{t:r.t,l:1}:s.wheel[i]);if(s.L.ring&&!D.hazard(r.t))stage.flashRing(ri,r.ring);
 wait=held||auto?.22:.12;
 if(D.hazard(r.t)){
  if(r.safe){banner(r.lucky?'Drowned man’s luck':'No bite',r.t=='kraken'?'The kraken looks away':`The ${r.t} swims on`,2,'sea');sfx.dud();showGlow([[i,0x60ffe0]])}
  else if(r.stole){const n=D.WD[r.stole.w.t].name;banner('Swallowed whole',n+' is gone from your wheel',6,'moss');sfx.bite();stage.fx('bite',.7);line('gulper','laugh');showGlow([[i,WCOL.gulper],[r.stole.i,0xff4030]]);wait=1.2;later(1.6,()=>toast('The Kraken has your '+n,`She sells it back after ${D.LOSTREADY} spins, for ${D.lostPrice({w:r.stole.w})} pearl${D.lostPrice({w:r.stole.w})>1?'s':''}`))}
  else if(r.lost>0){const k=r.t=='kraken';banner(k?'Dragged under':'Bitten','−'+fmt(r.lost)+(s.haul>.005?`, ${fmt(s.haul)} left`:''),4,'bad');k?sfx.kraken():sfx.bite();stage.fx(k?'kraken':'bite',1);line(r.t,'laugh');const h=$('haulv');h.classList.remove('lost');void h.offsetWidth;h.classList.add('lost');showGlow([[i,WCOL[r.t]]]);wait=.75;if(r.paid>.005)later(.4,()=>pop('Insured '+fmt(r.paid),'#ffe08a',.9,stage.wheelScreen()));if(r.spat)gainPearls(1,'She choked on a long chain');hint('teeth',k?'The kraken took your haul. Money you bank is safe from it.':'Sharks bite the haul you have not banked. Bank before they do.')}
  else{banner(w.name,'Nothing in your haul to take',2,'bad');sfx.dud();showGlow([[i,WCOL[r.t]]])}
 }else if(r.locked){banner('Chained shut','This wedge pays nothing until the next bell',2,'bad');sfx.dud();showGlow([[i,0x8090a0]])}
 else{
  const big=r.gain/Math.max(1e-9,D.avgLand(s)),v=clamp(big/8,.08,1);
  showGlow([[i,r.glow?0xfff0a0:0xffc860],...r.extra.map(e=>[e.i,0x40ffe0,1.8])]);
  pop('+'+fmt(r.gain),r.glow?'#fff3a0':r.twin?'#a8f08c':'#ffe9c0',r.glow||big>5?1.35:1);
  if(r.kept>0){later(.35,()=>pop('Saved '+fmt(r.kept),'#ffc08a',.9,stage.wheelScreen()));sfx.coins(4)}
  r.extra.forEach(e=>pop('+'+fmt(e.gain),'#8ff0dc',.7,stage.wedgeScreen(e.i)));
  sfx.land(clamp(s.chain/18,0,1));if(s.chain>2)sfx.combo(Math.min(9,Math.ceil(s.chain/2)));
  stage.fx(big>4||r.glow?'big':'land',v,r.glow?0xfff0a0:0xffc060);
  showMult(r);
  if(w.r==4){banner(w.name,r.notes[0]||'+'+fmt(r.gain),4);sfx.legend();stage.fx('big',.8,0xffb0ff)}
  else if(r.glow){banner(r.glow2?'Second glow':'Glow caught','+'+fmt(r.gain),3);sfx.hit(true)}
  else if(r.t=='moon'||r.t=='chest'||big>9){banner(w.name,r.notes[0]||'+'+fmt(r.gain),3);big>9?sfx.jackpot():sfx.hit(false)}
  else if(r.notes.length)banner(w.name,r.notes.join(', '),2,'sea');
  else if(r.twin)banner('Two-faced','Paid double',1);
  else if(s.chain%5==0)banner(`Chain of ${s.chain}`,`Every landing pays ×${+D.chainX(s).toFixed(2)}`,2);
  if(s.chain>=7&&Math.random()<.25)line('push','offer',false);else if(big>5)line('win','shock',false);
  if(s.spins>=1)hint('bank','Winnings sit in your haul. Bank them before something bites.');
  const h=$('haulv');h.classList.remove('bump');void h.offsetWidth;h.classList.add('bump');
 }
 stage.setWheel(s.wheel);
 for(const n of r.ended)toast(`${n} has worn off`);
 for(const x of r.gone)toast(D.WD[x.w.t].name+' is lost for good','The Kraken got bored of waiting');
 for(const x of r.ready)toast('The Kraken will sell your '+D.WD[x.w.t].name,`${D.lostPrice(x)} pearl${D.lostPrice(x)>1?'s':''}, within ${D.LOSTGONE-D.LOSTREADY} spins`);
 if(r.lifted)later(.7,()=>{banner('The curse lifts','The sea pays you +'+fmt(r.paidHex),6,'ink');sfx.coins(10);stage.fx('big',.6,0xc890ff)});
 if(r.turned&&!r.stole)later(.7,()=>{const g=r.turned=='gulper';banner(g?'The sharks are changing':'The gulpers sink away',g?'Gulpers swallow wedges. Watch where you land':'Only sharks again. Only',6,'moss');if(g){sfx.kraken();stage.fx('shake',.5);line('gulper','offer')}else sfx.stormEnd()});
 achieve();
 if(s.spins>=5)hint('glow','One wedge glows on every spin. Land it for triple pay.');
 if(s.spins>9&&!s.dredges&&s.money>=D.dredgePrice(s))teach('net',{head:'Cast the net',text:'You can afford a cast. The net brings up new wedges. Take one and set it into my wheel, over a plain coin. Two of the same make a stronger one.',at:()=>small()?$('shopbtn'):$('dredge')});
 if(s.money+s.haul>=D.toll(s)&&!s.bells)hint('toll','You can pay the toll. Ring the bell to raise the ship.');
 if(bankQ){bankQ=false;doBank()}
 if(D.stormReady(s))toMael=.9;
 ui()}
// every multiplier that hit, added up over the hub of the wheel
const PCOL={'fresh start':'#c8f0a0','tidal engine':'#80d8ff',salvage:'#ffc08a','fog horn':'#ffe08a',reckoning:'#a8e0ff',chain:'#8ff0dc',ring:'#ffb347',rum:'#7fe0a0',glow:'#fff08a','two-faced':'#d8c0ff'};let multT=0;
function showMult(r){const big=r.parts.filter(p=>p[0]!='chain');if(!big.length)return;const m=$('mult'),p=stage.hubScreen(),t=r.parts.reduce((a,x)=>a*x[1],1),n=v=>+v.toFixed(v<10?1:0);
 m.firstChild.textContent='×'+n(t);m.lastChild.replaceChildren(...r.parts.map(([k,v])=>{const e=document.createElement('span');e.textContent=k+' ×'+(+v.toFixed(1));e.style.color=PCOL[k];return e}));
 m.style.left=p.x+'px';m.style.top=p.y+'px';m.classList.remove('go');void m.offsetWidth;m.classList.add('go')}
function caught(w,loud){const f=s.found,was=f[w.t]||0;if(was>=w.l)return;f[w.t]=w.l;if(loud&&!was){toast('New entry in the log',D.WD[w.t].name);$('ledgerbtn').classList.add('new')}}
function achieve(){D.ACH.forEach(a=>{if(!s.ach.includes(a.id)&&a.test(s)){s.ach.push(a.id);const first=!P.deeds.includes(a.id);if(first)P.deeds.push(a.id);toast(a.name,a.desc+' +4% winnings'+(first?', +1 pearl':''));sfx.achievement();if(first)gainPearls(1)}})}
function doBank(){
 if(!on||cine||halted()||duel||storm||!(s.haul>0))return;
 if(spin){bankQ=!bankQ;bankQ?sfx.click():sfx.denied();ui();return}
 const c=s.chain,big=clamp(s.haul/(D.avgLand(s)*25),0,1),g=D.bank(s);sfx.bank(big);stage.fx('bank',big);
 pop('Banked '+fmt(g),'#ffe08a',1+big*.35,stage.wheelScreen());if(c>=10)banner('Safe harbour',`A chain of ${c} brought in ${fmt(g)}`,3);
 $('money').classList.remove('bump');void $('money').offsetWidth;$('money').classList.add('bump');
 if(Math.random()<.3)line('bank','talk',false);achieve();ui();save()}
function rollLabel(){const idle=!storm&&!spin;$('k1').lastChild.textContent=storm?'Strike a lit wedge':duel?'Spin for a gold mark':'Spin the wheel';$('k2').lastChild.textContent=storm?'a miss costs 1.5 seconds':'again to drop anchor';$('k1').classList.toggle('now',idle||!!storm);$('k2').classList.toggle('now',!!spin&&spin.mode=='free');
 const b=$('roll').firstChild,r=$('roll'),t=storm?'Strike':spin?(spin.mode=='free'?!duel&&D.add(s,'jam')?'Winch jammed':'Drop anchor':'Holding…'):duel?'Spin for a mark':'Spin';if(b.textContent!==t){b.textContent=t;r.classList.toggle('long',t.length>8)}r.classList.toggle('drop',!!spin||!!storm)}

// ---------- maelstrom
function startStorm(){
 s.storm=0;s.storms++;const L=D.stormLen(s);storm={t:-1.1,L,hit:new Set(),v:0,lock:0,dir:Math.random()<.5?1:-1,k:1,kn:1,kt:.8,won:0,total:s.wheel.filter(w=>!D.dead(w)).length,slow:s.storms<2?1:0,rate:1};
 $('stormbig').hidden=false;sfx.stormStart();stage.fx('storm',1);banner('Maelstrom','Strike each wedge as it passes',5,'sea');line('storm','shock');baseScene();showGlow();rollLabel();ui();$('stormbig').querySelector('small').textContent=storm.slow?'Slow water. Learn the beat':STRIKE}
const STRIKE='Strike each lit wedge as it passes the pointer';
const MISS=1.5; // seconds a miss costs
function strike(){
 const q=storm;if(!q||q.t<0||q.lock>0)return;const i=topIdx();if(i===q.last&&q.t-q.lastT<.4)return;
 if(q.hit.has(i)||D.dead(s.wheel[i])){const w=s.wheel[i],hz=D.hazard(w.t),p=stage.hubScreen(),c=$('miss');q.lock=q.wait=MISS;sfx.dud();sfx.bite();stage.fx('shake',.6);
  c.style.left=p.x+'px';c.style.top=p.y+'px';c.querySelector('.mi').innerHTML=ART.icon(hz?w.t:w.off?'lock':'skull');c.querySelector('b').textContent=hz?'Teeth!':w.off?'Chained!':'Empty!';c.querySelector('small').textContent=hz?'You hit the '+w.t:w.off?'That wedge is locked':'You struck that one already';c.classList.remove('show');void c.offsetWidth;c.classList.add('show');$('roll').classList.add('wait');return}
 q.hit.add(i);q.last=i;q.lastT=q.t;const g=D.strike(s,i);q.won+=g;sfx.strike(q.hit.size);stage.fx('strike',.6,0x70ffe8);pop('+'+fmt(g),'#c8fff0',1);q.lock=.10;showGlow();
 if(q.hit.size>=q.total){s.sweeps++;gainPearls(1,'A clean sweep');const b=q.won*.5;s.haul+=b;q.won+=b;banner('Clean sweep','+'+fmt(b)+' extra',6);sfx.jackpot();stage.fx('big',1);stage.fx('rain',1);endStorm()}
 ui()}
const coolOff=()=>{$('miss').classList.remove('show');$('redtint').style.opacity=0;$('roll').classList.remove('wait')};
function endStorm(){const q=storm;storm=null;$('roll').classList.remove('hit');coolOff();$('stormbig').hidden=true;sfx.stormEnd();if(q.hit.size<q.total)banner('The sea settles',`${q.hit.size} of ${q.total} struck, +${fmt(q.won)}`,5,'sea');baseScene();wait=.9;peg=Math.floor(ang/SEG-.5);snap=null;showGlow();rollLabel();achieve();ui();save();}
// the very first one runs slow until four wedges are struck
function stormTick(dt){const q=storm;if(q.slow&&q.hit.size>3){q.slow=0;banner('Full speed','Now the sea means it',6,'sea');sfx.stormStart();$('stormbig').querySelector('small').textContent=STRIKE}q.rate+=((q.slow?.42:1)-q.rate)*Math.min(1,dt*2.5);dt*=q.rate;$('roll').classList.toggle('hit',!!q.slow&&q.t>0&&!q.wait&&!q.hit.has(topIdx())&&!D.dead(s.wheel[topIdx()]));
 q.t+=dt;q.lock-=dt;const ease=clamp((q.t+1.1)/1.1,0,1);const wob=1+.28*Math.sin(q.t*1.7);
 // every second or so the current picks a new speed: 10% slower, normal, or 10% faster
 if((q.kt-=dt)<=0){q.kt=.6+Math.random()*.9;q.kn=pick([.9,1,1.1].filter(x=>x!=q.kn))}q.k+=(q.kn-q.k)*Math.min(1,dt*7);
 q.v=q.dir*(1.9+.25*Math.min(3,s.bells/2))*ease*wob*q.k;ang+=q.v*dt;rang-=q.v*dt*.8;pegs();
 // the crew never strikes: a Maelstrom is the player's job
 if(q.wait){const u=q.lock/MISS;if(u>0){$('miss').style.setProperty('--p',u.toFixed(3));$('miss').querySelector('em').textContent=q.lock.toFixed(1);$('redtint').style.opacity=u.toFixed(3)}else{q.wait=0;coolOff()}}
 fill($('sfill'),1-Math.max(0,q.t)/q.L);$('stormt').style.transform=`scaleX(${clamp(1-Math.max(0,q.t)/q.L,0,1)})`;if(q.t>=q.L)endStorm()}

// ---------- the Captain's duels
function ringBell(){
 if(!live()||duel||storm||placing||s.bells>=7)return;const p=D.toll(s);if(s.money+s.haul<p){sfx.denied();line('broke','laugh',false);return}
 if(spin)return;if(s.haul>0)doBank();if(s.money<p){sfx.denied();return}
 s.money-=p;const spec=D.duelSpec(s);duel={spec,paid:p,hits:0,spins:spec.spins,curse:spec.curse,marks:[],spots:[],t:0,intro:1};s.duelPaid=p;
 held=false;glowI=glow2I=-1;body.classList.add('duel');body.classList.remove('shopopen');dealMarks(true);if(tutOn())tutEnd();
 stage.setDuel(true);sfx.duelStart();baseScene();line('duel','angry');rollLabel();ui();save();
 // the rule, big and in the middle, until it is dismissed; then it moves to the top and stays there
 const c=$('rule');c.className='show';c.innerHTML=`<div class="rb">${ART.icon('bell')}<span>Bell ${s.bells+1}</span></div><div class="re">${ART.icon('c_'+spec.curse)}</div><h2>${spec.name}</h2><p>${spec.desc}</p><div class="rn"><span><b>${spec.need}</b> gold marks to land</span><span><b>${spec.spins}</b> spins to do it</span></div><button class="platered">${tap()?'Face him':'Face him <kbd>Space</kbd>'}</button>`;c.lastChild.onclick=introEnd}
function introEnd(){const d=duel;if(!d||!d.intro)return;d.intro=0;const c=$('rule'),b=$('duelbar');sfx.click();b.hidden=false;duelDots();const r=c.getBoundingClientRect(),q=b.firstChild.getBoundingClientRect();
 c.style.setProperty('--dy',Math.round(q.top+q.height/2-r.top-r.height/2)+'px');c.className='go';setTimeout(()=>{if(!duel||!duel.intro)c.className=''},480);wait=.35;
 if(!s.bells)teach('duel',{head:'My wheel, my rules',text:`Land on <b>${d.spec.need} gold marks</b> in ${d.spec.spins} spins and the bell is yours. Lose, and I keep half of what you paid. Drop the anchor about two wedges early.`,at:wheelRect,round:1});
 else if(d.spec.curse=='all')ruleFlash();rollLabel()}
// bell 7 changes its rule on every spin: say which one, before the spin
function dealMarks(first){const d=duel;if(d.spec.curse=='all'){let c;do c=pick(['ink','under','drift','gale','spot']);while(c==d.curse);d.curse=c;if(!first)ruleFlash()}
 const m=D.drawMarks(d.spec.marks,d.curse=='spot');d.marks=m.marks;d.spots=m.spots;$('dface').innerHTML=ART.icon('c_'+d.curse);$('dname').textContent=`Bell ${s.bells+1}: ${d.spec.curse=='all'?D.CURSES[d.curse][0]:d.spec.name}`;$('ddesc').textContent=D.CURSES[d.curse][1];showGlow()}
function ruleFlash(){const c=D.CURSES[duel.curse];banner(c[0],c[1],8,'ink');sfx.noMark()}
const dots=(n,m)=>'<u class="d"></u>'.repeat(Math.max(0,n))+'<u></u>'.repeat(Math.max(0,m-n));
function duelDots(){$('dhits').innerHTML=dots(duel.hits,duel.spec.need);$('dspins').innerHTML=dots(duel.spins,duel.spec.spins)}
function duelLand(i){
 const d=duel;s.anchors|=0;d.spins--;const hit=d.marks.includes(i),spot=d.spots.includes(i);wait=1;
 showGlow([[i,hit?0xfff0a0:spot?0xff2010:0x4a7a80]]);
 if(hit){d.hits++;s.marksHit=(s.marksHit||0)+1;sfx.mark(d.hits);stage.fx('big',.7,0xffd060);banner('Marked',d.spec.need-d.hits>0?`${d.spec.need-d.hits} to go`:'',5);if(d.hits<d.spec.need)stage.mood('angry',1.4)}
 else if(spot){d.hits=Math.max(0,d.hits-1);sfx.bite();stage.fx('bite',.5);banner('Black spot','He takes a mark back',5,'bad');stage.mood('laugh',1.6)}
 else{sfx.noMark();banner('Wide',d.spins?`${d.spins} spin${d.spins>1?'s':''} left`:'',4,'bad');stage.mood('laugh',1.2)}
 duelDots();
 if(d.spec.rage&&!d.raged&&d.hits>=d.spec.need/2&&d.hits<d.spec.need){d.raged=1;d.spec.marks=Math.max(D.hard(s)?2:3,d.spec.marks-1);later(.55,()=>{if(duel!==d)return;banner('He loses his temper','Fewer gold marks from here on',7,'bad');stage.mood('angry',3);stage.fx('shake',.9);sfx.laugh();line('duel','angry')});wait=2}
 if(d.hits>=d.spec.need)return setTimeout(()=>duelEnd(true),900),d.spins=0,rollLabel();
 if(d.spins<=0||d.hits+d.spins<d.spec.need)return d.spins=0,setTimeout(()=>duelEnd(false),1000);
 setTimeout(()=>{if(duel===d&&!spin)dealMarks()},850)}
function duelEnd(win){
 const d=duel;if(!d)return;duel=null;s.duelPaid=0;body.classList.remove('duel');$('duelbar').hidden=true;$('rule').className='';stage.setDuel(false);stage.setInk(false);wait=1.4;
 if(win){const shark=D.duelWon(s);achieve();gainPearls(D.bellPearls(s),`Bell ${s.bells} is yours`);{const b=$('bells').children[s.bells-1];b.classList.remove('ring');void b.offsetWidth;b.classList.add('ring')}save();sfx.bell(s.bells);stage.fx('rise',1);
  if(s.bells>=7){ui();return finale()}
  banner(`Bell ${s.bells}`,`All winnings +5%. The ship rises to ${D.fathoms(s).toLocaleString('en-US')} fathoms`,7,'sea');line('duelWin','shock');wait=2.8;
  setTimeout(()=>{if(!on||cine)return;const n=D.UPGRADES.filter(u=>u.deck==s.bells).length;toast('New in the Locker',`${n} new upgrade${n>1?'s':''} to buy`);if(shark>=0)toast('The Captain is not pleased','He has set another shark in your wheel');if(s.freeDredge)toast(s.legend?'Something shines in the net':'The net is full',s.legend?'One free cast, and a legend is in it':'One free cast, with richer wedges')},1500);s.richDredge=1}
 else{D.duelLost(s,d.paid);sfx.laugh();stage.fx('shake',.8);banner('The bell stays silent',`${fmt(d.paid/2)} comes back to you`,7,'bad');line('duelLose','laugh');setTimeout(()=>toast('The marks will be easier','One extra gold mark next time'),1200)}
 baseScene();syncStage();rollLabel();ui();save()}

// ---------- casting the net
const HEX=Object.fromEntries(Object.entries({silver:['#1c4256','#3a7a92'],gold:['#5a3a08','#d89a24'],pearl:['#241c3a','#6a5a9a'],coral:['#4a0c1c','#b84048'],jelly:['#3a1048','#a04aa8'],rum:['#0c3a30','#1f8a66'],hook:['#1c2c34','#54727e'],shell:['#4a1a40','#b8589a'],lantern:['#5a2a04','#c86a14'],chest:['#3a2008','#8a5a24'],compass:['#0c2c44','#2468a0'],siren:['#04403c','#12968a'],mirror:['#1c3a4a','#5a94a8'],bell:['#4a3404','#b08a20'],keg:['#3a1408','#9a441a'],figure:['#2c3a10','#7a9a30'],crab:['#4a1c08','#c8602e'],nautilus:['#3a1c04','#d8963a'],crown:['#4a0c3a','#a02878'],trident:['#032a4a','#2aa0e8'],galleon:['#0a3a30','#4ad8b0'],heart:['#4a0410','#b02a3a'],sun:['#1a0626','#6a2a8a'],egg:['#3a0a2a','#8a4a90'],urchin:['#1c1230','#5a4a86'],starfish:['#4a1c08','#b8642e'],turtle:['#0c3020','#3a7a4a'],sponge:['#4a3a08','#a8862a'],eel:['#04303a','#1a8a9a'],dice:['#3a3020','#8a7a5a'],sand:['#4a300a','#a87a3a'],cannon:['#1c2024','#5a646c'],map:['#3a2410','#94703a'],angler:['#041c30','#1c5a80'],whale:['#1c3448','#6a94ac'],king:['#3a1a04','#b0701a'],wave9:['#04284a','#1c78b8'],serpent:['#043a30','#1c9a78'],moon:['#1a2a5a','#5a78c0'],anemone:['#4a1030','#c04a80'],gull:['#1c3a4a','#6a9ab0'],kelp:['#0c3018','#3a7a34'],puffer:['#4a3404','#b08a2a'],mpurse:['#2a1a0c','#6a4a2a'],seahorse:['#4a2404','#c07a2a'],sword:['#0a2440','#2a6498'],drum:['#4a0c10','#a0302a'],manta:['#0a1c38','#30508a'],light:['#0c2c3c','#2f7f94'],octo:['#4a1a04','#c0582a'],astro:['#0c3438','#2a7a78'],comb:['#04403c','#1a9a88'],roger:['#14101c','#4a3c5c'],hydra:['#0a3010','#3a9a3a'],jones:['#041c2c','#1a6a8a'],blood:['#2a0208','#a01420']}));
function card(name,id,i,lines,cols){const b=document.createElement('button');b.className='card rich';b.style.setProperty('--i',i);if(cols){b.style.setProperty('--c1',cols[0]);b.style.setProperty('--c2',cols[1])}const inn=document.createElement('div');inn.className='in';const f=document.createElement('div');f.className='f';f.innerHTML=`<span class="art">${ART.icon(id)}</span>`;const h=document.createElement('h3');h.textContent=name;f.append(h);for(const[c,t]of lines)if(t){const p=document.createElement('p');p.className=c;p.textContent=t;f.append(p)}inn.append(f);b.append(inn);
 b.onpointermove=e=>{const r=b.getBoundingClientRect();b.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*22+'deg');b.style.setProperty('--rx',-((e.clientY-r.top)/r.height-.5)*16+'deg')};b.onpointerleave=()=>{b.style.setProperty('--rx','0deg');b.style.setProperty('--ry','0deg')};b.onpointerenter=()=>sfx.hover();return b}
// an offer from a bottle: a letter on two rods, under a porthole that stands off the page
function letter(name,id,i,kind,lines,dur,cols){const b=document.createElement('button');b.className='dk';b.dataset.kind=kind||'';b.style.setProperty('--i',i);if(cols){b.style.setProperty('--c1',cols[0]);b.style.setProperty('--c2',cols[1])}
 b.innerHTML=`<span class="dkin"><span class="dkhole"><span class="dkglass">${ART.icon(id)}</span></span><span class="dkpaper"><h3></h3>${lines.filter(l=>l[1]).map(l=>`<p class="${l[0]}"></p>`).join('')}</span><span class="dkband"></span></span>`;b.querySelector('h3').textContent=name;[...b.querySelectorAll('p')].forEach((p,n)=>p.textContent=lines.filter(l=>l[1])[n][1]);b.querySelector('.dkband').textContent=dur;return tilt(b)}
const tilt=b=>{b.onpointermove=e=>{if(e.pointerType=='touch')return;const r=b.getBoundingClientRect();b.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*22+'deg');b.style.setProperty('--rx',-((e.clientY-r.top)/r.height-.5)*16+'deg')};b.onpointerleave=()=>{b.style.setProperty('--rx','0deg');b.style.setProperty('--ry','0deg')};b.onpointerenter=()=>sfx.hover();return b};
function openDredge(){
 if(!live()||spin||storm||duel||placing)return;if(s.net){return showDraft(s.net)}
 if(s.money<D.dredgePrice(s)){sfx.denied();line('broke','laugh',false);return}
 const free=s.freeDredge>0,rich=free&&s.richDredge?1:0;D.payDredge(s);if(free)s.richDredge=0;s.net=D.draft(s,Math.random,rich);showDraft(s.net);ui();save()}
const RAR=D.RARITY;
function showDraft(ws){
 body.classList.remove('shopopen');
 $('draftcards').replaceChildren(...ws.map((w,i)=>{const d=D.WD[w.t],own=s.wheel.filter(x=>x.t==w.t),b=card(d.name,w.t,i,[['lv',w.l>1?'★'.repeat(w.l):''],['rar r'+d.r,RAR[d.r]],['good',d.text(w.l)],['merge',own.some(x=>x.l<3)?`You have ${own.length>1?own.length:'one'}. Set it there for level ${Math.min(3,Math.max(...own.filter(x=>x.l<3).map(x=>Math.max(x.l,w.l)))+1)}`:'']],HEX[w.t]);if(d.r==4)b.classList.add('myth');
  b.onclick=()=>{if(modal!='draftscr')return;closeModal();startPlacing(w)};setTimeout(()=>sfx.draw(i),i*140);return b}));
 const myth=ws.some(w=>D.WD[w.t].r==4);$('drafttitle').textContent=myth?'A legend in the net':pick(['The net comes up','Something heavy in the net','The seabed gives']);line(myth?'legend':'dredge',myth?'shock':'talk',myth);if(myth)later(.35,()=>sfx.legend());peekFill(ws);setScene('deal');openModal('draftscr')}
// a look at the wheel without leaving the net
function peekFill(ws){const by={};s.wheel.forEach(w=>{const k=w.t+w.l;(by[k]=by[k]||{w,n:0}).n++});stage.paintWheel($('peekbox').firstChild);$('peeklist').innerHTML=Object.values(by).sort((a,b)=>D.WD[b.w.t].r-D.WD[a.w.t].r||b.w.l-a.w.l).map(({w,n})=>`<div class="${ws.some(x=>x.t==w.t)?'twin':''}">${ART.icon(w.t)}<span>${D.WD[w.t].name}${n>1?' ×'+n:''}</span><b>${D.hazard(w.t)?'':'★'.repeat(w.l)}</b></div>`).join('')}
const peek=b=>$('draftscr').classList.toggle('peeking',b);$('peek').onpointerenter=e=>{if(e.pointerType!='touch')peek(true)};$('peek').onpointerleave=e=>{if(e.pointerType!='touch')peek(false)};$('peek').onfocus=()=>{if($('peek').matches(':focus-visible'))peek(true)};$('peek').onblur=()=>peek(false);$('peek').onclick=()=>{if(matchMedia('(hover:none)').matches)peek(!$('draftscr').classList.contains('peeking'))};
$('draftskip').onclick=()=>{s.net=null;sfx.click();closeModal();ui();save()};
function startPlacing(w){placing={w};held=false;$('tossit').hidden=!!s.ret;body.classList.add('placing');$('placing').hidden=false;$('placeart').innerHTML=ART.icon(w.t);$('placename').textContent=D.WD[w.t].name+(w.l>1?' '+'★'.repeat(w.l):'');$('placetext').textContent=innerWidth<760?'Tap a wedge to replace it':'Click a wedge to replace it. Its twin glows green.';showGlow()}
function endPlacing(){placing=null;s.net=s.ret=null;body.classList.remove('placing');$('placing').hidden=true;stage.hoverWedge(-1);tipHide();baseScene();showGlow();ui();save()}
$('tossit').onclick=()=>{if(s.ret){sfx.denied();return}sfx.click();endPlacing()};
function placeAt(i){const w=placing.w,r=D.place(s,i,w);if(!r){sfx.denied();const x=s.wheel[i];toast(D.hazard(x.t)?'The teeth stay':x.off?'It is chained shut':'Already at its best',D.hazard(x.t)?'Hazards cannot be replaced':x.off?'The next bell frees it':'Level 3 is the highest');return}
 endPlacing();caught(s.wheel[i],true);stage.setWheel(s.wheel);if(D.WD[w.t].r==4)sfx.legend();sfx.set(r=='merged');stage.fx(r=='merged'?'big':'land',.8,0x70ffd0);banner(r=='merged'?`${D.WD[w.t].name} ${'★'.repeat(s.wheel[i].l)}`:D.WD[w.t].name,r=='merged'?'Raised a level':'Set into the wheel',3,'sea');showGlow([[i,0x70ffd0]]);achieve();wait=.5;ui()}

// wedge tooltip
const tip=$('tip');let tipI=-1;
function tipHide(){tipI=-1;tip.classList.remove('show')}
function tipFor(i,x,y){const w=s.wheel[i],d=D.WD[w.t],hz=D.hazard(w.t);
 const key=i+w.t+w.l+w.g+(placing?1:0)+(w.off?'x':'');if(tipI!==key){tipI=key;let t=`<b>${d.name}${w.l>1?' <i>'+'★'.repeat(w.l)+'</i>':''}</b>`;
  if(w.off)t+='Chained shut by your trade. It pays nothing until the next bell.';else if(w.t=='gulper')t+=d.text(1);else if(hz)t+=w.t=='shark'?`Bites ${Math.round(D.biteShare(s)*100)}% of your haul and halves your chain.`:`Takes ${Math.round(D.krakenShare(s)*100)}% of your haul and all of your chain.`;else t+=d.text(w.l);
  if(!hz&&!w.off)t+=`<small>Pays ${short(D.flat(s,i)*D.coin(s)*D.chainX(s)).replace('$0','under $1')} now</small>`;
  if(placing)t+=`<small>${!D.canPlace(s,i,placing.w)?'Cannot be replaced':w.t==placing.w.t?`Combine into level ${Math.min(3,Math.max(w.l,placing.w.l)+1)}`:'Replace with '+D.WD[placing.w.t].name}</small>`;tip.innerHTML=t}
 const W=250,H=tip.offsetHeight||110;tip.style.transform=`translate(${clamp(x+18,6,innerWidth-W)}px,${clamp(y+18,6,innerHeight-H-8)}px)`;tip.classList.add('show')}

// ---------- modals
function openModal(id){modal=id;$(id).scrollTop=0;held=false;tipHide();peek(false);$(id).classList.add('show');popAt=performance.now();const b=$(id).querySelector('.card,.choice,button');if(b&&!POPS.test(id))b.focus({preventScroll:true})}
// screens that open by themselves take no key press or tap for the first half second
const POPS=/^(hex|trade|hard|guide)scr$/;let popAt=0;const early=()=>performance.now()-popAt<500;
function closeModal(){if(!modal)return;infoHide();if(modal=='krakscr')krak.stop();$(modal).classList.remove('show');$('deednote').hidden=true;modal=null;if(document.activeElement)document.activeElement.blur();if(on&&!cine)baseScene()}
let bottleQ=false;
function openBottle(){
 // tapped while the wheel still turns (the crew never rests): it opens as soon as the wheel stands still
 if(spin&&live()&&!storm&&!duel&&!placing&&D.bottleDue(s)){bottleQ=true;$('bottle').classList.add('held');sfx.click();return}bottleQ=false;$('bottle').classList.remove('held');
 if(!live()||spin||storm||duel||placing||!D.bottleDue(s))return;const b=D.drawBottle(s,Math.random);s.bottles++;s.sinceBottle=0;body.classList.remove('shopopen');
 s.seen.opened=1;s.met[b.id]=1;
 $('bottleart').innerHTML=BOTTLEART(b.kind,b.id);$('dealtitle').textContent=b.name;$('dealtext').textContent=b.text;$('dealscr').dataset.kind=b.kind||'';$('dealvista').innerHTML=b.kind=='grand'?VISTA('gold'):'';
 const TONE={gold:['#5a3a08','#e0a02c'],sea:['#04343c','#1fa898'],red:['#4a0a18','#c83a40']};
 $('dealcards').replaceChildren(...[b.a,b.b].filter(Boolean).map(([t,d,f,o],i)=>{const pay=f(JSON.parse(JSON.stringify(s)),()=>.4).g,e=letter(t,o.i,i,b.kind,[[b.kind=='curse'?'meh':'good',d],['worth',pay?'Worth '+short(pay):''],['bad',o.bad||'']],o.dur,TONE[o.c]);
  e.onclick=()=>{if(modal!='dealscr')return;const r=f(s,Math.random),o=typeof r=='string'?{t:r}:r;s.money=Math.max(0,s.money);closeModal();b.kind=='curse'?sfx.dud():b.kind=='grand'?sfx.jackpot():sfx.set(false);if(o.g)sfx.coins(12);if(b.kind=='grand'){stage.fx('big',1);stage.fx('rain',1)}else stage.fx(o.g?'bank':'flash',.4,0x40e0d0);banner(b.name,o.t+(o.g?' +'+fmt(o.g):''),5,b.kind=='curse'?'bad':'sea');s.wheel.forEach(w=>caught(w,true));achieve();syncStage();ui();save()};setTimeout(()=>sfx.draw(i),i*140);return e}));
 b.kind=='curse'?sfx.bite():sfx.bottle();stage.showBottle(false);setScene('deal');openModal('dealscr');ui()}

// ---------- curses, trades and the colder water. They open by themselves when the wheel stands still
function popup(){if(s.ret){startPlacing(s.ret);return true}if(D.hard(s)&&!s.seen.hard){openHard();return true}
 for(const[k,on]of[['storm',s.L.baro],['tasks',s.L.tasks],['ring',s.L.ring],['crew',s.L.crew],['hand2',s.L.hand2],['glow2',s.L.glow2],['gulper',s.gulp>0],['lost',s.lost.length],['trade',s.trades],['hex',D.hexOpen(s)],['favour',!tutOn()&&P.total>0],['bottle',!tutOn()&&!s.seen.opened&&D.bottleDue(s)]])if(on&&!s.seen['g_'+k]){openGuide(k);return true}
 if(!s.seen.fog&&s.seen.g_favour&&!s.seen.mute&&P.pearls>0&&!P.got.length&&!tutOn()){openFog();return true}
 if(s.trades){openTrade();return true}if(D.hexDue(s)){openHex();return true}return false}
// ---- a page of its own for everything new, once (see guides.js)
function openGuide(k){const[look,icon,tag,head,steps,go,what]=GUIDES[k],scr=$('guidescr');body.classList.remove('shopopen');scr.dataset.c=look;scr.dataset.g=k;$('vista').innerHTML=VISTA(k);$('guide').querySelector('.gmed span').innerHTML=ART.icon(icon);$('guide').querySelector('.gtag').textContent=tag;$('gh').textContent=head;
 const key=(t)=>t.replace('KEYE',tap()?'Tap it':'Press <kbd>E</kbd>').replace('KEY',tap()?'Tap <em>Strike</em>':'Press <kbd>Space</kbd>');
 $('guide').querySelector('ol').innerHTML=steps.map(([h,t],i)=>`<li style="--i:${i}"><div class="gin"><div class="gwin">${GUIDEART(k,i)}</div><i class="gnum">${i+1}</i><b>${h}</b><p>${key(t)}</p></div></li>`).join('');
 $('guideok').textContent=go;$('guideok').onclick=()=>{if(modal!='guidescr'||performance.now()-popAt<700)return;s.seen['g_'+k]=1;sfx.click();closeModal();setTimeout(()=>{if(modal!='guidescr'){$('guide').querySelector('ol').innerHTML='';$('vista').innerHTML=''}},900);ui();save();const e=what&&$(what);if(e){e.classList.add('woke');setTimeout(()=>e.classList.remove('woke'),3300)}};sfx.groan();sfx.bell(2);setScene('deal');openModal('guidescr')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.bagain');if(b&&modal=='ledscr'){if(b.dataset.p){sfx.click();openPearls()}else if(on){sfx.click();closeModal();openGuide(b.dataset.g)}}});
function openHex(){
 body.classList.remove('shopopen');const hs=D.drawHexes(s),box=$('hexcards'),scr=$('hexscr');let took=null;scr.classList.remove('took');$('hextitle').textContent='The deep wants its due';$('hextext').textContent=pick(D.LINES.hex);$('hexok').hidden=$('hexre').hidden=true;let gone=0;const cost=D.hexCost(s);
 const out=()=>{if(gone||modal!='hexscr'||!took)return;closeModal();banner(took.name,took.text,5,'ink');stage.fx('flash',.3,0x8040d0);showGlow();ui();save()};
 box.replaceChildren(...hs.map((h,i)=>{const b=document.createElement('button');b.className='hx';b.style.setProperty('--i',i);b.setAttribute('aria-label','A face-down curse, '+(i+1)+' of 3');b.innerHTML=`<span class="hin"><span class="hback"><i></i><em>${ART.icon('hex')}</em></span><span class="hface"><em>${ART.icon('h_'+h.id)}</em><b>${h.name}</b><strong>${h.text}</strong><span class="hrow"><span>Holds for <b>${h.n} spins</b></span><span>Then pays you <b class="hpay"></b></span></span></span></span>`;
  b.onpointerenter=()=>{if(!took)sfx.hover()};b.onclick=()=>{if(took||modal!='hexscr'||early())return;took=h;D.takeHex(s,h);s.hexed[h.id]=1;b.querySelector('.hpay').textContent=short(D.HEXPAY*D.avgLand({...s,boons:s.boons.filter(x=>!x.curse)}));b.classList.add('up');scr.classList.add('took');sfx.cardFlip();later(.35,()=>{sfx.kraken();$('hextitle').textContent='It is yours now';$('hextext').textContent=h.say});later(.9,()=>{if(gone||modal!='hexscr')return;const r=$('hexre'),ok=P.pearls>=cost;r.hidden=false;r.setAttribute('aria-disabled',!ok);r.classList.toggle('off',!ok);r.lastChild.innerHTML=ok?`and draw again for <b>${cost}</b>${pearlIc()}`:`costs <b>${cost}</b>${pearlIc()}, you have ${P.pearls}`;$('hexok').hidden=false;$('hexok').focus({preventScroll:true})});ui();save();if(auto)later(4,out)};setTimeout(()=>sfx.draw(i),i*140);return b}));
 $('hexok').onclick=out;$('hexre').onclick=()=>{if(gone||!took||modal!='hexscr')return;if(P.pearls<cost){sfx.denied();return}gone=1;P.pearls-=cost;saveP();pearlUi();D.rerollHex(s);stage.fx('shake',.4);sfx.bottle();save();openHex()};
 sfx.groan();setScene('deal');openModal('hexscr');
 if(auto)later(6,()=>{if(!gone&&modal=='hexscr'&&!took)pick([...box.children]).click()})} // the crew does not wait for you
const INK='M30 46C38 14 52 4 50 20C48 36 34 50 46 44C58 36 58 26 62 32C66 40 54 46 66 42C78 36 74 26 82 30C90 36 76 48 88 42C100 34 96 8 106 8C114 10 96 44 108 42C120 40 116 28 126 30C134 34 122 46 136 40C148 34 146 24 154 30C160 38 150 46 166 38C180 30 188 24 196 34C176 52 112 58 58 54';
function openTrade(){
 body.classList.remove('shopopen');const ts=s.trades.map(id=>D.TRADES.find(x=>x.id==id)).filter(Boolean);if(!ts.length){s.trades=null;return}let took=0;ts.forEach(q=>s.dealt[q.id]=1);
 $('tradetext').textContent=pick(D.LINES.trade);
 const when=document.createElement('div');when.id='tradewhen';when.innerHTML=`<i>${ART.icon('bell')}</i><span>The deal ends at <b>bell ${s.bells+1}</b></span>`;$('tradescr').classList.remove('signed');
 $('tradecards').replaceChildren(...ts.map((q,i)=>{const b=document.createElement('button');b.className='tc';b.style.setProperty('--i',i);b.innerHTML=`<span class="tart">${ART.icon(q.ic)}</span><b>${q.name}</b><span class="tg"><small>You get</small>${q.good}</span><span class="tb"><small>He takes</small>${q.bad}</span><span class="tsign"><svg viewBox="0 0 210 64" aria-hidden="true"><path class="tline" d="M22 50H200"/><path class="tx" d="M6 40L16 52M16 40L6 52"/><path class="tink" pathLength="1" d="${INK}"/></svg><span class="tword">Sign here</span><i class="tquill">${ART.icon('quill')}</i></span><span class="tseal">${ART.icon('seal')}</span>`;b.setAttribute('aria-label',`${q.name}. You get: ${q.good}. He takes: ${q.bad}. Sign`);
  b.onpointerenter=()=>{if(!took)sfx.hover()};b.onclick=()=>{if(took||modal!='tradescr'||early())return;took=1;const fast=opt.calm;b.classList.add('signing');$('tradescr').classList.add('signed');sfx.scratch();D.takeTrade(s,q.id);save();later(fast?.1:1.35,()=>{b.classList.add('sealed');sfx.sold();stage.fx('shake',.25)});later(fast?.9:2.5,()=>{if(modal!='tradescr')return;closeModal();banner(q.name,'Until bell '+(s.bells+1),5,'sea');sfx.laugh();stage.mood('laugh',2);if(q.id=='cash')sfx.coins(12);syncStage();ui();save()})};setTimeout(()=>sfx.draw(i),i*140);return b}));$('tradecards').children[0].after(when);
 $('tradeno').onclick=()=>{if(took||early())return;took=1;s.trades=null;sfx.click();closeModal();line('noTrade','talk');ui();save()};
 setScene('deal');openModal('tradescr')}
function openHard(){
 body.classList.remove('shopopen');$('hardname').textContent=D.voyageName(s.voyage);$('hardlist').innerHTML=[['bell','His bells fight back','Every bell costs half as much again. It wants one more gold mark, with one gold wedge less on the wheel.'],['gulper','The sharks change','Every '+D.TURN+' spins they turn into gulpers. Land on one and it swallows a wedge off your wheel.'],['kraken','She keeps what they eat','After '+D.LOSTREADY+' spins the Kraken sells it back for pearls. After '+D.LOSTGONE+' it is gone. She holds '+D.LOSTMAX+' at most.'],['pearlcoin','Worth the trip','Every bell pays one more pearl. The hauls are bigger down here, and so are the prices.']].map(([ic,h,p],i)=>`<div style="--i:${i}" class="${i>2?'good':''}"><i>${ART.icon(ic)}</i><b>${h}</b><p>${p}</p></div>`).join('');
 $('hardok').onclick=()=>{if(early())return;s.seen.hard=1;closeModal();sfx.bell(3);stage.fx('rise',.6);line('greet','laugh');save()};sfx.groan();setScene('deal');openModal('hardscr')}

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
 $('endstats').innerHTML=[['purse','Won',fmt(s.total)],['haul','Best haul',fmt(s.best)],['chain','Longest chain',s.bestChain],['wheel','Spins',s.spins.toLocaleString('en-US')],['hourglass','Time aboard',clock(s.time)]].map(([i,n,v])=>`<div><i>${ART.icon(i)}</i><b>${v}</b><span>${n}</span></div>`).join('');
 $('endown').innerHTML=s.relics.map(()=>'<span data-tip tabindex="0"></span>').join('');[...$('endown').children].forEach((e,i)=>e.innerHTML=ART.icon(s.relics[i]));relicTips($('endown'));$('endown').hidden=!s.relics.length;
 if(!s.offer||!s.offer.length)s.offer=D.drawRelics(s,Math.random).map(m=>m.id);const ms=s.offer.map(id=>D.RELICS.find(m=>m.id==id)).filter(Boolean);relic=ms.length?null:'none';$('marktitle').hidden=!ms.length;save();
 $('marks').replaceChildren(...ms.map((m,i)=>{const b=card(m.name,m.id,i,[['good',m.desc]]);b.dataset.tip='';b.tip={ic:m.id,name:m.name,text:m.desc,small:'Keep it, and it works on every voyage'};b.onclick=()=>{relic=m.id;sfx.draw(i);[...$('marks').children].forEach(x=>x.classList.toggle('sel',x==b));$('descend').disabled=false;$('descend').querySelector('small').textContent='Wake in'};return b}));
 $('descend').disabled=!relic;pearlUi();$('descend').dataset.v=Math.min(6,s.voyage+1);$('descend').querySelector('small').textContent=relic?'Wake in':'Choose a relic to wake in';$('descend').querySelector('b').textContent=D.voyageName(s.voyage+1);$('end').classList.add('show')}
$('descend').onclick=()=>{if(!relic)return;const keep={ach:s.ach,seen:s.seen,found:s.found,met:s.met,had:s.had,known:s.known,hexed:s.hexed,dealt:s.dealt},rs=relic=='none'?s.relics:[...s.relics,relic];s=extra(D.newRun(s.voyage+1,rs));Object.assign(s,keep);fresh=false;$('end').classList.remove('show');stage.finale(0);stage.setRise(0,true);relicKey='';play();banner(D.voyageName(s.voyage),`Voyage ${s.voyage}. One more shark waits on the wheel`,8,'sea');achieve();save()};
$('leave').onclick=()=>{save();location.reload()};

// ---------- flow
function play(){
 cine=false;on=true;spin=storm=duel=placing=null;bankQ=false;auto=!!s.L.crew;setTheme();wait=1.6;once=null;tutB=null;shown=s.money;shownHaul=s.haul;$('haulv').textContent=fmt(shownHaul);$('money').textContent=fmt(shown);fresh=false;glowI=glow2I=-1;s.wheel.forEach(w=>caught(w,!D.BASIC.includes(w.t)));toMael=0;
 $('title').classList.remove('show');body.className='playing';stage.title(false);
 if(s.duelPaid){s.money+=s.duelPaid;s.duelPaid=0;later(2,()=>toast('The duel was abandoned','Your toll has been returned'))}
 syncStage();stage.setRise(s.bells/7,true);scene='play';music.scene('play');rollLabel();ui();resize();
 if(s.seen.tut==null)s.seen.tut=s.spins>0||s.voyage>1||s.total>0?99:0;
 if(owed){const n=owed;owed=0;later(2.4,()=>gainPearls(0)||toast(`The Kraken remembers you: ${n} pearls`,'For every bell and deed before today'))}
 if(!tutOn())line('greet','offer')}
$('enter').onclick=()=>{if(on)return;initAudio();sfx.titleStart();if(s.won){$('title').classList.remove('show');stage.title(false);scene='end';music.scene('end');showEnd();return}
 play();if(leftAt)away((Date.now()-leftAt)/1000);leftAt=0};
function away(sec){if(sec<60||!s.L.crew)return;const g=D.offline(s,sec);if(g>0){s.money+=g;s.total+=g;toast('The ghost crew kept spinning','They earned you '+fmt(g));sfx.coins(8);ui()}}
for(const ev of['pointerdown','keydown'])addEventListener(ev,()=>{if(!on&&!cine&&!bus){initAudio();music.start('title')}},{capture:true,once:true});
let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=Date.now();save();held=false}else if(hid){prev=performance.now();if(on&&!cine&&!modal&&!duel)away((Date.now()-hid)/1000);hid=0}});
function act(){if(!live()||placing)return;initAudio();if(duel&&duel.intro)return introEnd();if(storm)return strike();if(spin)return dropAnchor();if(wait>0||toMael>0){queued=.35;return}startSpin()}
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
$('jobhead').onclick=()=>{foldJobs();$('jobhead').blur()};$('jobhead').firstChild.innerHTML=ART.icon('tasks');$('shopbtn').onclick=()=>body.classList.add('shopopen');$('shopclose').onclick=()=>body.classList.remove('shopopen');
 // a tap beside the open Locker closes it and does nothing else
 addEventListener('click',e=>{if(body.classList.contains('shopopen')&&drawer()&&!modal&&!tutOn()&&$('pearlhow').hidden&&!e.target.closest('#shop,#shopbtn,#info')){e.stopImmediatePropagation();e.preventDefault();body.classList.remove('shopopen')}},true);
 $('belltower').onclick=()=>{if(!tutOn()&&!modal)openBells()};$('belltower').onkeydown=e=>{if(/^(Enter|Space)$/.test(e.code)){e.preventDefault();e.stopPropagation();openBells()}};
function openPanel(id){if(modal||cine||storm||spin&&duel)return;sfx.click();openModal(id)}
buildHow({D,ART,root:$('howbox')});document.querySelectorAll('[data-ic]').forEach(e=>{if(!e.firstChild)e.innerHTML=ART.icon(e.dataset.ic)});
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{sfx.click();closeModal()});
$('how').onclick=()=>openPanel('howscr');$('tset').onclick=$('menubtn').onclick=()=>{$('tomenu').hidden=$('tutor').hidden=!on;$('menubtn').blur();openPanel('setscr')};$('how2').onclick=()=>{closeModal();openPanel('howscr')};
for(const[id,k]of[['endkrak','kraken'],['tset','gear'],['menubtn','gear'],['how','help'],['tlog','log'],['ledgerbtn','log'],['tkrak','kraken'],['krakbtn','kraken']])$(id).firstChild.innerHTML=obj(k);
$('tkrak').onclick=$('krakbtn').onclick=$('endkrak').onclick=openKrak;$('tlog').onclick=()=>{initAudio();openLog()};$('tutor').onclick=()=>{sfx.click();closeModal();if(!on)return;for(const k in s.seen)if(k.startsWith('l_')||k=='mute')delete s.seen[k];s.seen.tut=0;tutB=null};$('peek').firstChild.innerHTML=ART.icon('wheel');$('leave').firstChild.innerHTML=ART.icon('home');$('tradeface').innerHTML=ART.captain('18 6 176 176');
const book=createBook({D,ART,get:()=>s,fmt,short,clock,paint:c=>stage.paintWheel(c),sound:i=>sfx.page(i),close:()=>{sfx.click();closeModal()}});
function openLog(k){if(modal||cine||storm||spin&&duel)return;$('ledgerbtn').classList.remove('new');book.open(k);sfx.page(0);openPanel('ledscr');if(document.activeElement)document.activeElement.blur()}
function titleInfo(){pearlUi();if(!fresh){$('enter').firstChild.textContent=s.won?'Return to the dark':'Back to the wheel';$('saveinfo').textContent=`Voyage ${s.voyage}, ${D.voyageName(s.voyage)}. ${s.won?'The ship was swallowed.':`${s.bells} of 7 bells rung, ${fmt(s.money)} in your purse.`}`}}
$('tomenu').onclick=()=>{if(!on)return;sfx.click();closeModal();if(duel){s.money+=s.duelPaid||0;s.duelPaid=0;duel=null;$('duelbar').hidden=true;stage.setDuel(false);stage.setInk(false);toast('The duel was abandoned','Your toll has been returned')}
 spin=null;snap=null;drag=null;bankQ=false;held=false;toMael=0;save();leftAt=Date.now();on=false;once=null;tutDraw(null);body.className='';stage.setGlow(null);stage.showBottle(false);titleInfo();$('title').classList.add('show');stage.title(true);setScene('title')};
$('ledgerbtn').onclick=()=>{$('ledgerbtn').blur();openLog()};
$('vmus').value=opt.mus;$('vsfx').value=opt.sfx;const setQ=()=>[...$('qual').children].forEach(b=>{const o=b.dataset.q==opt.qual;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)});setQ();const vol=()=>['vmus','vsfx'].forEach(id=>{const e=$(id);e.style.setProperty('--v',e.value);e.nextElementSibling.textContent=Math.round(e.value*100)+'%'});vol();$('setscr').addEventListener('input',vol);$('calm').checked=stage.calm=opt.calm;
$('vmus').oninput=e=>{opt.mus=+e.target.value;opt.mute=false;volumes();saveOpt()};$('vsfx').oninput=e=>{opt.sfx=+e.target.value;opt.mute=false;volumes();saveOpt()};$('vsfx').onchange=()=>sfx.coins(3);
$('qual').onclick=e=>{const b=e.target.closest('button');if(!b)return;opt.qual=b.dataset.q;opt.step=opt.hstep=0;autoQ();setQ();sfx.click();saveOpt()};$('calm').onchange=e=>{opt.calm=stage.calm=e.target.checked;saveOpt()};
$('full').onclick=()=>{try{const p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();if(p)p.catch(()=>toast('Fullscreen is blocked here'))}catch(e){toast('Fullscreen is blocked here')}};
let sure=0;$('reset').onclick=()=>{if(Date.now()-sure<4000){noSave=true;try{localStorage.removeItem(SAVE);localStorage.removeItem(PKEY)}catch(e){}location.reload()}else{sure=Date.now();$('reset').lastChild.textContent='Pearls too. Sure?';setTimeout(()=>$('reset').lastChild.textContent='Wipe save',4000)}};
addEventListener('keydown',e=>{
 if(e.repeat){if(e.code=='Space'&&on&&!modal)e.preventDefault();return}
 if(e.code=='Escape'){if(modal=='dealscr'||POPS.test(modal))return;if(modal=='fogscr'){$('fogscr').click();return}if(modal=='draftscr')$('draftskip').click();else if(modal)closeModal();else if(placing)$('tossit').click();else if(on&&!cine)$('menubtn').click();return}
 if(e.altKey&&!e.ctrlKey&&!e.metaKey&&/^Digit[1-6]$/.test(e.code)){e.preventDefault();if(on&&!cine)dev(+e.code[5]);return}
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code=='KeyM'){opt.mute=!opt.mute;volumes();saveOpt();toast(opt.mute?'Sound off':'Sound on');return}
 if(modal=='fogscr'&&/^(KeyK|Space|Enter)$/.test(e.code)){e.preventDefault();$('fogscr').click();return}
 if((modal=='guidescr'||modal=='hardscr')&&(e.code=='Space'||e.code=='Enter')){e.preventDefault();$(modal=='hardscr'?'hardok':'guideok').click();return}
 const CB={dealscr:'dealcards',draftscr:'draftcards',hexscr:'hexcards',tradescr:'tradecards'}[modal];if(CB&&/^(Digit|Numpad)[1234]$/.test(e.code)){const c=$(CB).querySelectorAll('button')[+e.code.slice(-1)-1];if(c)c.click();return}
 if(modal=='ledscr'){if(e.code=='KeyL')closeModal();else if(book.key(e.code))e.preventDefault();return}
 if(modal=='krakscr'){if(e.code=='KeyK')closeModal();else if(krak.key(e.code))e.preventDefault();return}
 if(halted()&&!modal&&(e.code=='Space'||e.code=='Enter')){e.preventDefault();lessonDone();return}
 if(!live())return;
 if(e.code=='Space'){e.preventDefault();held=!duel&&!storm;heldT=0;act()}
 else if(e.code=='KeyB'||e.code=='Enter'&&e.target==body)doBank();else if(e.code=='KeyR')ringBell();else if(e.code=='KeyN'||e.code=='KeyD')openDredge();else if(e.code=='KeyK')openKrak();else if(e.code=='KeyE')openBottle();
 else if(e.code=='KeyA')toggleAuto();else if(e.code=='KeyT')foldJobs();else if(e.code=='KeyL')openLog()});
// developer keys
function dev(n){
 if(n==1){s.freeDredge++;ui();if(live()&&!spin&&!storm&&!duel&&!placing)openDredge();else toast('One free cast')}
 else if(n==2){D.UPGRADES.forEach(u=>s.L[u.k]=u.max);auto=false;syncStage();toast('Every upgrade, maxed')}
 else if(n==3){D.WEDGES.forEach(w=>s.found[w.id]=D.hazard(w.id)||w.id=='coin'?1:3);D.BOTTLES.forEach(b=>s.met[b.id]=1);D.RELICS.forEach(r=>s.known[r.id]=1);D.HEXES.forEach(h=>s.hexed[h.id]=1);D.TRADES.forEach(q=>s.dealt[q.id]=1);s.seen.hex=1;D.UPGRADES.forEach(u=>s.had[u.k]=1);s.ach=D.ACH.map(a=>a.id);book.refresh();toast('The log is full')}
 else if(n==4){s.money+=1e6;toast('+$1,000,000')}
 else if(n==6)gainPearls(20,'From nowhere at all');
 else return freeBell();
 sfx.achievement();ui();save()}
// one bell without the duel, with everything a won duel gives
function freeBell(){
 if(s.bells>=7)return;if(modal=='draftscr'||modal=='dealscr'||POPS.test(modal)||placing){toast('Finish choosing first');return}
 if(modal)closeModal();if(storm)endStorm();spin=null;snap=null;drag=null;bankQ=false;stage.setInk(false);
 if(!duel)duel={spec:D.duelSpec(s),paid:0,hits:0,spins:0,marks:[],spots:[]};duelEnd(true)}

// ---------- lessons. One thing lights up, the Captain explains it.
// seen.tut is the step of the first lesson, 99 means finished or skipped. One-off lessons are remembered as seen.l_key
const tutOn=()=>s.seen.tut<99,small=drawer,tap=()=>matchMedia('(hover:none)').matches||small();
let once=null,lesson=null,tutKey='',tutB=null;
const halted=()=>!!(lesson&&lesson.stop);
function teach(key,o){if(s.seen['l_'+key]||s.seen.mute||tutOn())return;s.seen['l_'+key]=1;once={stop:1,...o};tut()}
const wheelRect=()=>{const c=stage.wheelScreen(),r=c.r*1.2;return{left:c.x-r,top:c.y-r,right:c.x+r,bottom:c.y+r,width:2*r,height:2*r}};
function tutEnd(){s.seen.tut=99;s.seen.bank=1;tutDraw(null);ui();save()}
const tutGo=n=>{s.seen.tut=n;tutB=null;save()};
$('skiptut').onclick=()=>{sfx.click();s.seen.mute=1;tutEnd()};
function lessonDone(){sfx.click();if(once){once=null;tutDraw(null);tut();return}tutGo(s.seen.tut+1);tutDraw(null);tut()}
$('gotit').onclick=lessonDone;
// t: head, text, at: what lights up, stop: the game waits for Aye, soft: nothing dims, round: a circle
function tutDraw(t){
 const c=$('coach'),g=$('cring');lesson=t;body.classList.toggle('lesson',halted());
 if(!t){c.hidden=true;g.classList.remove('show');tutKey='';return}
 const at=t.at(),r=at.getBoundingClientRect?at.getBoundingClientRect():at,W=innerWidth,H=innerHeight,key=t.head+t.text;
 if(key!==tutKey){tutKey=key;c.querySelector('h3').textContent=t.head;c.querySelector('p').innerHTML=t.text;$('gotit').hidden=!t.stop;$('skiptut').hidden=!!once;c.querySelector('.cd').innerHTML=once?'':[...Array(10)].map((_,i)=>`<i class="${i<s.seen.tut?'d':i==s.seen.tut?'n':''}"></i>`).join('');c.hidden=false;c.classList.remove('in');void c.offsetWidth;c.classList.add('in');if(t.stop)$('gotit').focus({preventScroll:true})}
 const p=t.round?0:7;g.style.cssText=`left:${r.left-p}px;top:${r.top-p}px;width:${r.width+2*p}px;height:${r.height+2*p}px;border-radius:${t.round?'50%':'16px'}`;g.classList.toggle('soft',!!t.soft);g.classList.add('show');
 const w=c.offsetWidth,h=c.offsetHeight;let x,y;
 if(t.round){x=small()?(W-w)/2:22;y=H-h-(small()?12:22)}
 else if(t.soft&&!small()){x=r.left+r.width/2-w/2;y=$('haul').getBoundingClientRect().top-h-14}
 else if(r.left>W*.6&&!small()&&r.height<H*.5&&r.top<H*.8){x=r.left-w-24;y=r.top+r.height/2-h/2}
 else if(r.right<W*.45&&!small()&&r.top<H*.5){x=r.right+24;y=r.top}
 else{x=r.left+r.width/2-w/2;y=r.top>H*.5?r.top-h-24:r.bottom+24}
 c.style.transform=`translate(${Math.round(clamp(x,8,W-w-8))}px,${Math.round(clamp(y,8,H-h-8))}px)`}
function tut(){
 if(!on||cine||modal||placing||!once&&!tutOn())return tutDraw(null);
 if(once)return tutDraw(once);
 if(duel||storm)return tutDraw(null);
 const lv=()=>Object.values(s.L).reduce((a,b)=>a+b,0),b=tutB||(tutB={spins:s.spins,anchors:s.anchors,banks:s.banks,lv:lv()}),n=s.seen.tut,sp=tap()?'tap <b>Spin</b>':'press <kbd>Space</kbd>';
 if(n==1&&(spin||s.spins>b.spins)){tutGo(2);return tut()}
 if(n==2&&!spin&&(s.anchors>b.anchors&&s.spins>b.spins||s.spins>=b.spins+3)){tutGo(3);return tut()}
 if(n==5&&s.banks>b.banks){tutGo(6);return tut()}
 if(n==7&&lv()>b.lv){tutGo(8);return tut()}
 const Sp=sp[0].toUpperCase()+sp.slice(1),again={head:'Win something first',text:`${Sp} until there is money in your haul.`,at:()=>$('roll'),soft:1};let t;
 if(n==0)t={head:'Welcome aboard',text:'Seven bells hold my ship on the seabed. Each one you ring adds 5% to all you win. Ring all seven, the ship rises, and you beat me.',at:()=>$('belltower'),stop:1};
 else if(n==1)t={head:'Spin my wheel',text:`${Sp} to set it turning.`,at:()=>$('roll')};
 else if(n==2)t={head:'Drop the anchor',text:(spin?'Now ':'Spin, then ')+(tap()?'tap the button again':'press <kbd>Space</kbd> again')+' to stop the wheel where you want it. It slides on for about two wedges, so drop early.',at:()=>$('roll'),soft:1};
 else if(n==3)t=s.haul>0?{head:'Your haul',text:'What you win lands here first. Pretty, is it not? It is not yours yet.',at:()=>$('purse1'),stop:1}:spin?null:again;
 else if(n==4)t={head:'Mind the teeth',text:'Red teeth on the wheel are trouble. A <b>shark</b> bites half your haul. The <b>kraken</b> takes all of it.',at:wheelRect,round:1,stop:1};
 else if(n==5)t=s.haul>0?{head:'Bank it',text:`${tap()?'Tap <b>Bank it</b>':'Press <kbd>B</kbd> or click <b>Bank it</b>'}. Banked money is safe from anything with teeth.`,at:()=>$('bank')}:spin?null:again;
 else if(n==6)t={head:'The chain',text:'Every landing in a row adds a link, and each link pays more. A bite or a trip to the bank breaks it. So, one more spin, or bank it? That is the whole game.',at:()=>$('chain'),stop:1};
 else if(n==7){const u=D.UPGRADES.filter(u=>D.open(s,u)&&s.L[u.k]<u.max).sort((a,b)=>D.price(s,a)-D.price(s,b))[0],p=u?D.price(s,u):0;
  if(!u){tutGo(8);return tut()}
  if(s.money>=p)t=small()&&!body.classList.contains('shopopen')?{head:'Open the Locker',text:'You can afford your first upgrade.',at:()=>$('shopbtn')}:{head:'Buy an upgrade',text:`You can afford <b>${u.name}</b>. ${u.k=='wages'&&!s.L.wages?'Every wedge will pay double.':'It lasts for the whole voyage.'}`,at:()=>u.el};
  else if(s.money+s.haul>=p&&s.haul>0&&!spin)t={head:'Bank for an upgrade',text:`Your haul covers <b>${u.name}</b>. Bank it, then buy it.`,at:()=>$('bank'),soft:1};
  else t=spin?null:{head:'Earn a little more',text:`Save ${short(p)} for <b>${u.name}</b>, your first upgrade.`,at:()=>$('roll'),soft:1}}
 else if(n==9){tutEnd();return tutDraw(null)} // the page about the Kraken comes next, by itself
 else t={head:'Now ring a bell',text:`Save ${short(D.toll(s))} and ring bell ${s.bells+1} here. I will not let it go quietly. You will have to beat me for it.`,at:()=>small()?$('shopbtn'):$('belltoll'),stop:1};
 tutDraw(t)}
let heldT=0;
addEventListener('keyup',e=>{if(e.code=='Space')held=false});addEventListener('blur',()=>held=false);addEventListener('pagehide',save);
// cards lean toward the mouse
if(matchMedia('(hover:hover)').matches){let was=null;addEventListener('pointermove',e=>{const t=e.target.closest?.('.kpanel,#big button,.bcard')||null;if(was&&was!==t){was.style.setProperty('--tx',0);was.style.setProperty('--ty',0)}was=t;if(!t)return;t.classList.add('tilt');const r=t.getBoundingClientRect();t.style.setProperty('--tx',((e.clientX-r.left)/r.width*2-1).toFixed(2));t.style.setProperty('--ty',((e.clientY-r.top)/r.height*2-1).toFixed(2))},{passive:true})}
function resize(){body.classList.toggle('compact',compact());body.classList.toggle('drawer',drawer());stage.resize(innerWidth,innerHeight);book.resize()}addEventListener('resize',resize);

let prev=performance.now(),errs=0,turning=false;
const G={slow:false,storm:false,duel:false,danger:0,speed:0,zoom:0};
function tick(dt){
 if(live()){
  s.time+=dt;wait-=dt;if(held)heldT+=dt;if(queued>0)queued-=dt;
  if(spin)spinTick(dt);else if(storm)stormTick(dt);else if(snap&&!drag){snap.t+=dt;const u=clamp(snap.t/.22,0,1);ang=snap.from+(snap.to-snap.from)*(1-(1-u)**3);if(u>=1)snap=null}
  if(!spin&&!storm&&!duel&&!placing&&!drag){
   if(toMael>0&&(toMael-=dt)<=0&&D.stormReady(s)){if(s.seen.g_storm)startStorm();else{toMael=.5;openGuide('storm')}}
   else if(toMael<=0&&wait<=0&&popup());
   else if(bottleQ&&toMael<=0)openBottle();
   else if(toMael<=0&&wait<=0){
    if(auto&&s.haul>0&&(opt.bankAt?s.chain>=opt.bankAt:!D.pressOn(s))){doBank();wait=.4}
    else if(auto||held&&heldT>.45||queued>0){queued=0;startSpin()}}}
  else if(duel&&!spin&&wait<=0&&queued>0&&duel.spins>0){queued=0;startSpin()}
  if(!placing&&!duel&&(idleT-=dt)<=0){idleT=45;if(!spin&&!storm)line('idle','talk',false)}if(spin)idleT=Math.max(idleT,20);
  if((groanT-=dt)<=0){groanT=55+Math.random()*70;sfx.groan();stage.fx('shake',.12)}
  if((saveT+=dt)>5){saveT=0;save()}if((uiT+=dt)>.5&&!spin){uiT=0;doTasks();ui()}
  for(const b of s.boons)if(b.secs&&(b.secs-=dt)<=0){s.boons=s.boons.filter(x=>x!==b);toast(`${b.name} has worn off`);ui();break}
 }
 if((tutT-=dt)<=0){tutT=.12;if(on)tut()}
 if(on||duel)stage.setAngle(ang,rang);
 const m=s.money;if(shown!==m){shown=Math.abs(m-shown)<Math.max(.01,Math.abs(m)*.0008)?m:shown+(m-shown)*Math.min(1,dt*11);$('money').textContent=moneyTxt(shown)}
 const h=s.haul;if(shownHaul!==h){shownHaul=Math.abs(h-shownHaul)<Math.max(.01,Math.abs(h)*.0008)?h:shownHaul+(h-shownHaul)*Math.min(1,dt*12);$('haulv').textContent=haulTxt(shownHaul)}
 if(s.L.ring&&on){const x=D.ringX(s,ringIdx()),t='×'+(+x.toFixed(1));if(t!==ringShow){ringShow=t;const e=$('ringx');e.lastChild.textContent=t;e.classList.toggle('hot',x>1);e.classList.toggle('max',x>=2.5)}}
 const v=spin?spin.v:storm?storm.v:0,near=spin&&Math.abs(v)<3.2&&(spin.t>spin.T*.45||spin.mode=='stop');
 G.storm=!!storm;G.duel=!!duel;G.speed=v;G.zoom=duel?.62+(near?.38:0):near?.55:storm?.4:0;G.slow=!!(duel&&near||storm&&storm.slow);G.danger=duel?.25:s.haul>0&&!s.safe?clamp((s.chain-6)/16,0,.6):0;
 if(turning!==!!spin){turning=!!spin;$('game').classList.toggle('turning',turning)}
 stage.update(modal&&on&&!/^(deal|draft|hex|trade|hard|guide|fog)scr$/.test(modal)?0:dt,G);
}
// what auto starts with: the step this device settled on last time, or a guess from the size of its screen
function autoQ(){const hi=opt.qual=='high';if(opt.qual!='auto'&&!hi)return stage.setQuality(opt.qual);const touch=matchMedia('(pointer:coarse)').matches;stage.setQuality(opt.qual,Math.max(touch?1:0,(hi?opt.hstep:opt.step)|0))}
// the browser's own frame clock, with its small jitter taken out, so a slow turn of the wheel never stutters
let even=1/60,debt=0;
function frame(t){requestAnimationFrame(frame);const now=t||performance.now(),raw=clamp((now-prev)/1000,0,.1);prev=now;even=Math.abs(raw-even)<.007?even+(raw-even)*.12:raw;const dt=Math.max(0,even+debt*.1);debt=clamp(debt+raw-dt,-.05,.05);try{tick(dt)}catch(e){if(errs++<3)console.error(e)}}
stage.onStep=n=>{opt[opt.qual=='high'?'hstep':'step']=n;saveOpt()};autoQ();
stage.setWheel(s.wheel);stage.setRise(s.won?0:s.bells/7,true);stage.title(true);resize();$('money').textContent=fmt(s.money);
titleInfo();setTheme();
if(!has3D)$('saveinfo').textContent='This browser cannot draw 3D, so the wheel is hidden. Rules and money still work.';
if(/[?&]dev\b/.test(location.search))window.__haw={D,get s(){return s},set(f){f(s);syncStage();ui()},stage,step(n=60,d=1/60){for(let i=0;i<n;i++)tick(d)},get st(){return{on,cine,modal,spin,storm,duel,placing,auto,wait,ang,scene,top:topIdx()}},startSpin,dropAnchor,act,book,openLog,startPlacing,showDraft,doBank,ringBell,openDredge,openBottle,dev,tut,popup,openHex,openTrade,openGuide,closeModal,GUIDES,doTasks,openHard,buyBack,startStorm,strike,finale,showEnd,placeAt,duelEnd,get sfx(){return sfx},get music(){return music},get bus(){return bus},get P(){return P},gainPearls,openKrak,openPearls,closePearls,openBells,drawer,openFog,compact,teach,get lesson(){return lesson}};
frame();
})();

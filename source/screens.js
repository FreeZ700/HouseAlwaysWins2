// ---------- how to play: short steps, each with a small moving picture
function buildHow({D,ART,root}){
 const ic=ART.icon,TAU=Math.PI*2,pt=(a,r)=>`${(60+Math.sin(a)*r).toFixed(1)} ${(60-Math.cos(a)*r).toFixed(1)}`;
 const wheel=(cls,cols)=>`<svg class="hw ${cls}" viewBox="0 0 120 120" aria-hidden="true"><g>${cols.map((c,i)=>{const n=cols.length,a=(i-.5)*TAU/n,b=(i+.5)*TAU/n;return `<path d="M60 60L${pt(a,48)}A48 48 0 0 1 ${pt(b,48)}Z" fill="${c}" stroke="#e8b84a" stroke-width="1.600"/>`}).join('')}${cols.map((c,i)=>{const [x,y]=pt(i*TAU/cols.length,32).split(' ');return ic(c==R?'shark':c==B?'silver':'coin').replace('<svg ',`<svg class="wi" x="${x-9}" y="${y-9}" width="18" height="18" `)}).join('')}<circle cx="60" cy="60" r="50" fill="none" stroke="#7a4a20" stroke-width="7"/><circle cx="60" cy="60" r="53.500" fill="none" stroke="#e8b84a" stroke-width="1.600"/>${cols.map((c,i)=>{const [x,y]=pt((i+.5)*TAU/cols.length,50).split(' ');return `<circle cx="${x}" cy="${y}" r="2.600" fill="#fff0c0"/>`}).join('')}<circle cx="60" cy="60" r="11" fill="#c98a3a" stroke="#04141a" stroke-width="2"/></g><path d="M52 1H68L60 21Z" fill="#ff8a5a" stroke="#04141a" stroke-width="2"/></svg>`;
 const A='#8a5a1c',B='#2f6a80',G='#ffcf5a',R='#7a1420';
 const step=(n,t,txt,pic,key)=>`<li class="hs"><div class="pic">${pic}</div><h3><i>${n}</i>${t}</h3><p>${txt}</p>${key}</li>`;
 const k=(...a)=>`<div class="hk">${a.map(x=>`<kbd>${x}</kbd>`).join('')}</div>`;
 const tile=(i,t,txt,tag='')=>`<div class="ht"><span class="hi">${HOWART(i)}</span><div><b>${t}${tag?`<em>${tag}</em>`:''}</b>${txt}</div></div>`;
 root.innerHTML=`<button data-close class="xclose" aria-label="Close"></button><header class="phead"><i>${ic('wheel')}</i><h2>How to play</h2></header>
 <ol class="hsteps">
 ${step(1,'Spin','Set the wheel turning.',wheel('turn',[A,B,A,R,A,A,B,A]),k('Space'))}
 ${step(2,'Drop the anchor','It stops about two wedges later. Aim early.',wheel('stop',[A,B,A,A,G,A,B,R])+`<span class="anch">${ic('chainup')}</span>`,k('Space'))}
 ${step(3,'Push on, or bank','Each spin in a row pays more. A bite takes it, unless you bank.',HOWART('bank'),k('B'))}
 ${step(4,'Ring seven bells','Pay the toll and beat the Captain. Seven bells raise the ship.',HOWART('bells'),k('R'))}
 </ol>
 <h3 class="hsec"><span>On the wheel</span></h3>
 <div class="hgrid">
 ${tile('dredge','Dredge','Pick one of three new wedges and choose where it goes.')}
 ${tile('twins','Twins','Set a wedge on its twin to add a star. Three is the most.')}
 ${tile('glow','Glowing wedge','Land it for triple pay. It moves every spin.')}
 ${tile('shark','Shark','Bites half your haul and half your chain.')}
 ${tile('kraken','Kraken','Takes the whole haul. Banked money is safe.')}
 ${tile('bottle','Bottles','Click one when it floats past. Most give you a choice.')}
 </div>
 <h3 class="hsec"><span>Later on</span></h3>
 <div class="hgrid">
 ${tile('storm','Maelstrom','Strike each lit wedge as it passes for double pay. Its speed varies.','Bell 2')}
 ${tile('crew','Ghost Crew','They spin and bank for you. They hide from Maelstroms.','Bell 3')}
 ${tile('ring','Inner ring','The number under the teal arrow multiplies your landing.','Bell 4')}
 </div>
 <h3 class="hsec"><span>Keys</span></h3>
 <div class="hkeys">${[['Space','Spin, anchor'],['B','Bank'],['R','Ring bell'],['D','Dredge'],['E','Open bottle'],['A','Crew'],['L','Log'],['M','Mute'],['Esc','Settings']].map(([a,b])=>`<span><kbd>${a}</kbd>${b}</span>`).join('')}</div>
 <button data-close class="plate">To the wheel</button>`}

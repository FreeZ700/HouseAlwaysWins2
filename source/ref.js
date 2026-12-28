// Run "node ref.js" to rebuild ../REFERENCE.md from design.js.
process.chdir(__dirname);const fs=require('fs');const D=new Function(fs.readFileSync('design.js','utf8')+';return DESIGN')();
const n=x=>x>=1e6?+(x/1e6).toFixed(2)+'M':x>=1e4?+(x/1e3).toFixed(1)+'K':x.toLocaleString('en-US'),$=x=>'$'+n(x),pct=x=>(x*100).toFixed(1)+'%';
const T=(h,r)=>`| ${h.join(' | ')} |\n|${h.map(()=>'---').join('|')}|\n${r.map(x=>`| ${x.join(' | ')} |`).join('\n')}\n`;
const s=D.newRun(1,[]);let o=`# House Always Wins II: everything in the game (v2.3)

Generated from the game's own data. Money values are for voyage 1.

**To add something:** open \`index.html\` and search for \`const DESIGN\`. Each table below names the list to add to. The log book, the drafts and the shop read those lists, so a new entry appears in them by itself. A new wedge, upgrade, bottle or relic also needs an icon with the same id in the \`ART\` block just after it, and a wedge with a special effect needs its rule in \`flat()\` (what it pays) or \`land()\` (what it does).

## Contents
1. [Wedges](#1-wedges) 2. [Legendaries](#2-legendaries) 3. [Hazards](#3-hazards) 4. [Upgrades](#4-upgrades) 5. [Bells and duels](#5-bells-and-duels) 6. [Bottles](#6-bottles-random-events) 7. [Maelstrom](#7-maelstrom) 8. [Relics](#8-relics) 9. [Deeds](#9-deeds) 10. [Voyages](#10-voyages) 11. [How a landing is paid](#11-how-a-landing-is-paid)

`;
const W=(f)=>D.WEDGES.filter(f).map(w=>[`**${w.name}**`,'`'+w.id+'`',D.RARITY[w.r],w.text(1),w.r==0?'–':w.text(2),w.r==0?'–':w.text(3)]);
const H=['Name','id','Rarity','★','★★','★★★'];
o+=`## 1. Wedges\nList: \`WEDGES\`. Amounts are in coins. One coin starts at $0.12 and grows with upgrades. Setting a wedge on its twin raises its stars, up to three. Brass Coins cannot be drafted.\n\n`+T(H,W(w=>w.r>=0&&w.r<4));
o+=`\n## 2. Legendaries\nList: \`WEDGES\`, with \`r:4\`. They can appear in any dredge from bell 2. The free dredge after bells 4 and 6 always holds one.\n\n`+T(H,W(w=>w.r==4));
o+=`\n### Odds per card\n`+T(['When','Common','Uncommon','Rare','Legendary'],[['Bells 0 to 1',0,0],['Bell 2, no net',2,0],['Bell 3, Stronger Net 3',3,3],['Bell 5, Stronger Net 5',5,5]].map(([a,b,c])=>{const q=D.newRun(1,[]);q.bells=b;q.L.net=c;q.L.baro=b>2?1:0;const p=D.odds(q);return[a,...[1,2,3,4].map(r=>pct(p[r]))]}))+`\nEvery dredge without a legendary raises the chance of the next one a little. A dredge costs $9 at first and 62% more each time.\n`;
o+=`\n## 3. Hazards\n`+T(['Name','id','What it does'],D.WEDGES.filter(w=>w.r<0).map(w=>[`**${w.name}**`,'`'+w.id+'`',w.text(1)]))+`\nA shark takes 50% of the haul before upgrades and the kraken takes 100%. A new shark joins the wheel after bells 3 and 5, and one more is there from the start on voyage 2 and deeper.\n`;
o+=`\n## 4. Upgrades\nList: \`UPGRADES\`. "Opens" is how many bells you must have rung. Each level costs the growth number times the last.\n\n`+T(['Name','id','Opens','Levels','First price','Last price','Growth','Level 1','Max level'],D.UPGRADES.map(u=>{const a=D.price(s,u);s.L[u.k]=u.max-1;const b=D.price(s,u);s.L[u.k]=0;return[`**${u.name}**`,'`'+u.k+'`',u.deck?'Bell '+u.deck:'Start',u.max,$(a),u.max>1?$(b):'–',u.max>1?'×'+u.grow:'–',u.fx(1),u.max>1?u.fx(u.max):'–']}));
o+=`\n## 5. Bells and duels\nLists: \`DUELS\`, \`CURSES\`, \`TOLL\`. Land enough marks before the spins run out. If you lose, half the toll comes back and the next try has one more gold wedge.\n\n`+T(['Bell','Duel','Toll','Marks to land','Spins','Gold wedges','Trick','Reward'],D.DUELS.map(([c,m,k,sp],i)=>[i+1,`**${D.CURSES[c][0]}**`,$(D.TOLL[i]),k,sp,m,D.CURSES[c][1],i==6?'The surface, and a relic':'Free dredge'+(i==3||i==5?' with a legendary':'')+(i==2||i==4?', and a new shark':'')]));
o+=`\n## 6. Bottles (random events)\nList: \`BOTTLES\`. One floats past every 30 spins. Ten offer two choices, the other two offer none. "Spins of pay" means that many average landings at your current strength.\n\n`+T(['Name','id','First choice','Second choice'],D.BOTTLES.map(b=>[`**${b.name}**`,'`'+b.id+'`',...[b.a,b.b].map(x=>x?`**${x[0]}:** ${x[1]}${x[3].bad?'. '+x[3].bad:''}. ${x[3].dur}.`:'None')]));
o+=`\n## 7. Maelstrom\nOpens with The Barometer. Rules: \`strike()\`, \`stormNeed()\`, \`stormLen()\`.\n\n- Starts after 24 good spins. Falling Glass lowers that to 14.\n- Lasts 7 seconds. Eye of the Storm raises that to 11.8.\n- Each lit wedge can be struck once and pays double.\n- Strike every wedge for a clean sweep: half of what the storm paid, again.\n- Striking an empty or toothed wedge locks you out for 1 second. The storm carries on.\n- The wheel's speed keeps changing during the storm, up to 10% slower or faster.\n- The Ghost Crew never strikes. This one is yours.\n`;
o+=`\n## 8. Relics\nList: \`RELICS\`. Pick one of three each time you finish a voyage. They are permanent.\n\n`+T(['Name','id','Effect'],D.RELICS.map(r=>[`**${r.name}**`,'`'+r.id+'`',r.desc]));
o+=`\n## 9. Deeds\nList: \`ACH\`. There are ${D.ACH.length}, and each adds 4% to all winnings.\n\n`+T(['Name','id','How'],D.ACH.map(a=>[`**${a.name}**`,'`'+a.id+'`',a.desc]));
const look=['Teal water, gold trim','Violet water, glowing tube worms','Bone-coloured water, whale ribs','Ember light, vents and lava cracks','Pale dark, blinking eyes','Crimson water, teeth around the room'];
o+=`\n## 10. Voyages\nList: \`VOYAGES\` for names, \`THEMES\` for looks. Each voyage multiplies winnings by 6 and prices by 7.\n\n`+T(['Voyage','Name','Look'],D.VOYAGES.map((v,i)=>[i==5?'6 and deeper':i+1,`**${v}**`,look[i]]));
o+=`\n## 11. How a landing is paid\n\`wedge coins × coin value × chain × inner ring × rum × glow × Two-Faced Coin\`\n\n`+T(['Part','Starts at','Best from upgrades'],[
['Chain','+15% per link, up to 25 links','+55% per link'],['Inner ring',`×1, ×1.5, ×2 or ×3 (opens at bell 4)`,(()=>{const q=D.newRun(1,[]);q.L.rose=6;return [1,3,7].map(i=>'×'+ +D.ringX(q,i).toFixed(2)).join(', ')})()],
['Rum','×3 to ×5, next landing only','–'],['Glowing wedge','×3','×9'],['Second glowing wedge','×3 (opens at bell 5)','×6'],['Two-Faced Coin','5% chance to pay ×2','40% chance'],['Second and third pointer','60% of their wedge each, added on','–']])+`\nCoin value is $0.12 times Dead Man's Wages, Abyssal Bullion, Brine-Soaked Ledger, High Water, Trench Gold, deeds and relics.\n`;
fs.writeFileSync('../REFERENCE.md',o);

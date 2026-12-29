// ---------- kit: the plates, frames and patterns every screen shares ----------
{const uri=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`,root=document.documentElement.style;
 const gold=`<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".3" stop-color="#dcae52"/><stop offset=".55" stop-color="#7d5418"/><stop offset=".8" stop-color="#e9c36a"/><stop offset="1" stop-color="#8f6420"/></linearGradient>`;
 // a brass-bound plate with clipped porthole corners. Use: border-image:var(--plate) 32 fill/16px
 const P=(i,w,r)=>`M${i+r} ${i}H${120-i-r}A${w} ${w} 0 0 0 ${120-i} ${i+r}V${120-i-r}A${w} ${w} 0 0 0 ${120-i-r} ${120-i}H${i+r}A${w} ${w} 0 0 0 ${i} ${120-i-r}V${i+r}A${w} ${w} 0 0 0 ${i+r} ${i}Z`;
 const plate=(a,b,c,hi)=>uri(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><defs>${gold}<linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
<path d="${P(2,15,15)}" fill="#02090b"/><path d="${P(4,14,14.5)}" fill="url(#g)"/><path d="${P(7.500,14,14.5)}" fill="#02090b"/><path d="${P(9,14,14.5)}" fill="url(#b)"/><path d="M25 10.500H95" stroke="${hi}" stroke-width="2" stroke-opacity=".75"/><path d="${P(13.500,13,14)}" fill="none" stroke="#e9c36a" stroke-opacity=".55"/>
${[[10,10],[110,10],[10,110],[110,110]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6.500" fill="#02090b"/><circle cx="${x}" cy="${y}" r="4.800" fill="url(#g)"/><circle cx="${x-1.2}" cy="${y-1.4}" r="1.300" fill="#fff8dc"/>`).join('')}</svg>`);
 root.setProperty('--plate',plate('#12454f','#0a2a33','#04141a','#4fa3a6'));
 root.setProperty('--platered',plate('#f0563c','#b3231f','#5a0a12','#ffb08a'));
 root.setProperty('--plategold',plate('#ffe9a4','#dca843','#8a5a1a','#fffbe0'));
 root.setProperty('--plateink',plate('#3a2450','#1f1233','#0c0618','#9a7ac8'));
 // the big frame: twisted rope between two brass rails, a shell in every corner. Use: border-image:var(--frame) 90 fill/60px
 const rope=(x1,y1,x2,y2)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#3a2410" stroke-width="9"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#d9b06a" stroke-width="6.500"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#7a5222" stroke-width="6.500" stroke-dasharray="1.600 5.066"/>`;
 const shell=t=>`<g transform="${t}"><path d="M8 8H66Q62 24 50 28Q52 42 38 42Q40 56 28 52Q24 64 8 66Z" fill="#02090b"/><path d="M11 11H61Q57 22 46 25Q47 38 35 38Q36 50 25 47Q21 58 11 61Z" fill="url(#g)"/><path d="M14 14L54 17M14 14L42 27M14 14L33 35M14 14L25 43M14 14L17 55" stroke="#6b4413" stroke-width="2.200" stroke-linecap="round"/><path d="M14 13L52 14M13 14L14 52" stroke="#fff6cf" stroke-width="1.200" stroke-opacity=".8"/><circle cx="16" cy="16" r="7" fill="#02090b"/><circle cx="16" cy="16" r="5.200" fill="#f4e9dc"/><circle cx="14.500" cy="14.300" r="1.800" fill="#fff"/></g>`;
 root.setProperty('--frame',uri(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><defs>${gold}<radialGradient id="b" cx=".5" cy=".2" r="1"><stop offset="0" stop-color="#0e3a44"/><stop offset=".55" stop-color="#07222a"/><stop offset="1" stop-color="#031014"/></radialGradient></defs>
<rect x="8" y="8" width="284" height="284" fill="#02090b"/><rect x="10" y="10" width="280" height="280" fill="url(#g)"/><rect x="13" y="13" width="274" height="274" fill="#02090b"/><rect x="28" y="28" width="244" height="244" fill="url(#g)"/><rect x="30" y="30" width="240" height="240" fill="#02090b"/><rect x="32" y="32" width="236" height="236" fill="url(#b)"/><rect x="38" y="38" width="224" height="224" fill="none" stroke="#e9c36a" stroke-opacity=".35"/>
${rope(60,20.5,240,20.5)}${rope(60,279.500,240,279.500)}${rope(20.5,60,20.5,240)}${rope(279.500,60,279.500,240)}${shell('')}${shell('translate(300 0) scale(-1 1)')}${shell('translate(0 300) scale(1 -1)')}${shell('translate(300 300) scale(-1 -1)')}</svg>`));
 // fish-scale damask for dark panels
 root.setProperty('--scales',uri(`<svg xmlns="http://www.w3.org/2000/svg" width="44" height="44"><g fill="none" stroke="#5fc7bd" stroke-opacity=".13"><path d="M0 0A22 22 0 0 0 44 0M-22 22A22 22 0 0 0 22 22A22 22 0 0 0 66 22"/><path d="M7 0A15 15 0 0 0 37 0M-15 22A15 15 0 0 0 15 22M29 22A15 15 0 0 0 59 22" stroke-opacity=".07"/></g></svg>`));

 // ---------- shaped plates. Each is an outline, a paint and a texture; the ends keep their shape and the middle repeats
 const grad=(id,...c)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${c.map((x,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${x}"/>`).join('')}</linearGradient>`;
 const TEX={
  wave:['23" height="12',`<path d="M0 9Q6 1 11.500 6T23 9M0 15Q6 7 11.500 12T23 15M0 3Q6 -5 11.500 0T23 3" fill="none" stroke="#fff" stroke-opacity=".13" stroke-width="1.600"/>`],
  wood:['60" height="24',`<path d="M0 .5H60M0 12.500H60" stroke="#000" stroke-opacity=".55" stroke-width="1.600"/><path d="M0 2H60M0 14H60" stroke="#ffd9a0" stroke-opacity=".16"/><path d="M0 5Q15 3 30 6T60 5M0 8Q20 10 34 8T60 8M0 17Q14 19 30 17T60 17M0 21Q18 19 36 21T60 21" fill="none" stroke="#1c0c04" stroke-opacity=".38"/><path d="M22 0V12M50 12V24" stroke="#000" stroke-opacity=".5" stroke-width="1.400"/><circle cx="19" cy="6" r="1" fill="#e9c36a" fill-opacity=".6"/><circle cx="47" cy="18" r="1" fill="#e9c36a" fill-opacity=".6"/>`],
  fan:['30" height="15',`<g fill="none" stroke="#e9c36a" stroke-opacity=".17"><path d="M0 0A15 15 0 0 0 30 0M5 0A10 10 0 0 0 25 0M10 0A5 5 0 0 0 20 0M-15 15A15 15 0 0 1 0 0M30 0A15 15 0 0 1 45 15M-15 15A15 15 0 0 0 15 15A15 15 0 0 0 45 15M20 15A10 10 0 0 1 30 5M10 15A10 10 0 0 0 0 5"/></g>`],
  dent:['20" height="20',`<g fill="#fff" fill-opacity=".16"><ellipse cx="5" cy="5" rx="4" ry="2.500"/><ellipse cx="15" cy="14" rx="4" ry="2.500"/></g><g fill="#5a3208" fill-opacity=".2"><ellipse cx="5" cy="7" rx="4" ry="2"/><ellipse cx="15" cy="16" rx="4" ry="2"/></g>`]};
 const shape=(name,w,h,d,paint,tex,more='')=>root.setProperty('--'+name,uri(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs>${gold}${grad('b',...paint)}<pattern id="t" patternUnits="userSpaceOnUse" width="${TEX[tex][0]}">${TEX[tex][1]}</pattern><clipPath id="c"><path d="${d}"/></clipPath></defs><path d="${d}" fill="none" stroke="#02090b" stroke-width="11" stroke-linejoin="round"/><path d="${d}" fill="url(#b)" stroke="url(#g)" stroke-width="7.500" stroke-linejoin="round"/><g clip-path="url(#c)"><path d="${d}" fill="url(#t)"/><path d="${d}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="20"/><path d="${d}" fill="none" stroke="#e9c36a" stroke-opacity=".75" stroke-width="13"/><path d="${d}" fill="none" stroke="#02090b" stroke-width="10.500"/></g>${more}</svg>`));
 const rivet=(...p)=>p.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#02090b"/><circle cx="${x}" cy="${y}" r="3.700" fill="url(#g)"/><circle cx="${x-1}" cy="${y-1.2}" r="1.100" fill="#fff8dc"/>`).join('');
 const RED=['#ff6a4e','#d23227','#8a1218','#4a060c'],TEAL=['#17525d','#0c3540','#051a20'],GOLD=['#fff0b4','#e6b44c','#b07a26','#8a5a1a'],WOOD=['#6a3c1c','#4a2812','#2a1408'],INK=['#4a2e66','#2a1842','#0f0820'];
 // a ship's name board with pointed, scalloped ends
 const board='M7 50Q24 42 27 24Q43 25 47 7H213Q217 25 233 24Q236 42 253 50Q236 58 233 76Q217 75 213 93H47Q43 75 27 76Q24 58 7 50Z',eyes=`<g fill="none" stroke="#e9c36a" stroke-width="2.200"><path d="M34 50Q44 38 58 50Q44 62 34 50ZM226 50Q216 38 202 50Q216 62 226 50Z"/></g>`+rivet([46,50],[214,50]);
 shape('board',260,100,board,RED,'wave',eyes);shape('boardgold',260,100,board,GOLD,'dent',eyes);
 // a rowing boat's hull that carries the haul
 shape('hull',260,100,'M8 9H252Q249 62 214 91H46Q11 62 8 9Z',WOOD,'wood',`<path d="M9 19H251" stroke="#02090b" stroke-width="5"/><path d="M9 19H251" stroke="url(#g)" stroke-width="2.600"/>`+rivet([26,33],[234,33]));
 // a brass strongbox lock: round shoulders and a keyhole notch
 shape('vault',200,100,'M26 8H174Q176 24 192 26V74Q176 76 174 92H26Q24 76 8 74V60A10 10 0 0 0 8 40V26Q24 24 26 8Z',GOLD,'dent',rivet([30,27],[170,27],[30,73],[170,73]));shape('vaultoff',200,100,'M26 8H174Q176 24 192 26V74Q176 76 174 92H26Q24 76 8 74V60A10 10 0 0 0 8 40V26Q24 24 26 8Z',TEAL,'fan');
 // a deck beam lashed with rope at both ends, for the bells
 const lash=x=>[0,8,16].map(k=>`<rect x="${x+k}" y="4" width="9" height="82" rx="4" fill="#02090b"/><rect x="${x+k+1.2}" y="5" width="6.600" height="80" rx="3.300" fill="#d9b06a"/><path d="M${x+k+2} 14L${x+k+7} 9M${x+k+2} 28L${x+k+7} 23M${x+k+2} 42L${x+k+7} 37M${x+k+2} 56L${x+k+7} 51M${x+k+2} 70L${x+k+7} 65M${x+k+2} 82L${x+k+7} 77" stroke="#7a5222" stroke-width="1.800"/>`).join('');
 shape('beam',240,90,'M12 10H228L233 20V70L228 80H12L7 70V20Z',WOOD,'wood',lash(17)+lash(198));
 // a stepped arch, like a ship's window: the two big deeds and every card
 const arch=(w,h,u)=>{const x=v=>+(v*u).toFixed(1),X=v=>+(w-v*u).toFixed(1),Y=v=>+(h-v*u).toFixed(1);return `M${x(9)} ${Y(27)}V${x(80)}Q${x(9)} ${x(52)} ${x(34)} ${x(50)}Q${x(36)} ${x(14)} ${x(82)} ${x(8)}H${X(82)}Q${X(36)} ${x(14)} ${X(34)} ${x(50)}Q${X(9)} ${x(52)} ${X(9)} ${x(80)}V${Y(27)}Q${X(26)} ${Y(25)} ${X(28)} ${Y(8)}H${x(28)}Q${x(26)} ${Y(25)} ${x(9)} ${Y(27)}Z`},win=(w,h,u)=>`<path d="M${w/2} 13L${w/2-6} 22L${w/2} 31L${w/2+6} 22Z" fill="url(#g)"/>`+rivet([24*u,72*u],[w-24*u,72*u],[36*u,h-21*u],[w-36*u,h-21*u]);
 for(const[n,w,h,u,p]of[['arch',148,178,.78,TEAL],['archred',148,178,.78,RED],['card',246,384,1,TEAL],['cardink',246,384,1,INK],['cardlow',262,330,1,TEAL],['rulebg',460,470,1.35,RED]])shape(n,w,h,arch(w,h,u),p,'fan',win(w,h,u));
 // a cargo tag: a round cradle for the medallion, a stepped end for the price
 const tag='M44 8H198Q200 20 212 21Q213 32 225 34V56Q213 58 212 69Q200 70 198 82H44A37 37 0 0 1 44 8Z';
 shape('cargo',232,90,tag,TEAL,'wave');shape('cargolit',232,90,tag,['#2a7c86','#135260','#082a34'],'wave');
 // a long bolt head for the smaller buttons
 shape('bolt',150,80,'M34 8H116Q118 18 128 20L143 40L128 60Q118 62 116 72H34Q32 62 22 60L7 40L22 20Q32 18 34 8Z',TEAL,'fan',rivet([24,40],[126,40]));
 shape('boltred',150,80,'M34 8H116Q118 18 128 20L143 40L128 60Q118 62 116 72H34Q32 62 22 60L7 40L22 20Q32 18 34 8Z',RED,'wave',rivet([24,40],[126,40]));
 // the Captain's own colours, cut like a flag
 shape('flag',300,110,'M8 9H292L268 55L292 101H8L32 55Z',['#c8322a','#7a1016','#3a0408'],'fan',rivet([44,24],[44,86],[256,24],[256,86]));
 // wallpaper: brass fans on dark water, and planking
 root.setProperty('--fans',uri(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="30"><g fill="none" stroke="#e9c36a" stroke-opacity=".13"><path d="M0 0A30 30 0 0 0 60 0M8 0A22 22 0 0 0 52 0M16 0A14 14 0 0 0 44 0M24 0A6 6 0 0 0 36 0M-30 30A30 30 0 0 1 0 0M60 0A30 30 0 0 1 90 30M0 30V22M0 14V8M60 30V22M60 14V8M8 30A22 22 0 0 0 0 8M16 30A14 14 0 0 0 0 16M24 30A6 6 0 0 0 0 24M52 30A22 22 0 0 1 60 8M44 30A14 14 0 0 1 60 16M36 30A6 6 0 0 1 60 24"/></g></svg>`));
 root.setProperty('--planks',uri(`<svg xmlns="http://www.w3.org/2000/svg" width="60" height="24">${TEX.wood[1]}</svg>`));
}

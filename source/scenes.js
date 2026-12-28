// ---------- small pictures for How to play. Each is one 112 by 72 drawing
const HOWART=(ART=>{
 const K='#04141a',T2=Math.PI*2,at=(cx,cy,a,r)=>`${(cx+Math.sin(a)*r).toFixed(1)} ${(cy-Math.cos(a)*r).toFixed(1)}`;
 const put=(k,x,y,s,x2='')=>ART.icon(k).replace('<svg ',`<svg x="${x}" y="${y}" width="${s}" height="${s}" overflow="visible" ${x2}`);
 const slice=(cx,cy,r0,r1,a,b,f,o='')=>`<path d="M${at(cx,cy,a,r0)}L${at(cx,cy,a,r1)}A${r1} ${r1} 0 0 1 ${at(cx,cy,b,r1)}L${at(cx,cy,b,r0)}A${r0} ${r0} 0 0 0 ${at(cx,cy,a,r0)}Z" fill="${f}" stroke="#e8b84a" stroke-width="1.600" ${o}/>`;
 const star=(x,y,r)=>`<path d="M${[...Array(10)].map((_,i)=>at(x,y,i*T2/10,i%2?r*.45:r)).join('L')}Z" fill="#ffd86b" stroke="${K}" stroke-width="1.300" stroke-linejoin="round"/>`;
 const line=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
 const sea=(y,c,o=1)=>`<path d="M-4 ${y}Q5 ${y-6} 14 ${y}T32 ${y}T50 ${y}T68 ${y}T86 ${y}T104 ${y}T122 ${y}V80H-4Z" fill="${c}" opacity="${o}"/>`;
 const arrow=(x,y)=>`<path d="M${x} ${y-4}H${x+8}V${y-9}L${x+18} ${y}L${x+8} ${y+9}V${y+4}H${x}Z" fill="#ffd86b" stroke="${K}" stroke-width="1.400" stroke-linejoin="round"/>`;
 const cardp=(x,y,r,c,k)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-15" y="-21" width="30" height="42" rx="3" fill="#0a2a34" stroke="#ffd983" stroke-width="1.800"/><rect x="-12" y="-18" width="24" height="25" rx="2" fill="${c}"/>${put(k,-10.5,-16,21)}<path d="M-8 12H8M-5 16H5" stroke="#cfe0d8" stroke-width="1.600"/></g>`;
 const arc=(n,mid,cols,r1=74,r0=40,cy=88)=>cols.map((f,i)=>slice(56,cy,r0,r1,(i-n/2)*mid,(i-n/2+1)*mid,f)).join('');
 const ptr=(c='#ff8a5a')=>`<path d="M49 1H63L56 19Z" fill="${c}" stroke="${K}" stroke-width="1.600" stroke-linejoin="round"/>`;
 const S={
 dredge:line('M56 0V8','#c9d8de',2)+cardp(27,42,-14,'#5a4a86','pearl')+cardp(85,42,14,'#8a3a90','jelly')+cardp(56,37,0,'#c86a14','lantern'),
 twins:put('silver',4,2,34)+put('silver',4,36,34)+arrow(43,36)+put('silver',64,5,44)+star(77,59,7)+star(95,59,7),
 glow:`<g>${arc(5,.44,['#5a3410','#2f6a80','#ffd24a','#5a3410','#2f6a80'])}</g><g class="gl">${[-.62,-.31,0,.31,.62].map(a=>line(`M${at(56,40,a,31)}L${at(56,40,a,38)}`,'#fff0a0',2.6)).join('')}</g>${put('coin',44,22,24)}${put('coin',10,37,17,'opacity=".6"')}${put('coin',85,37,17,'opacity=".6"')}`,
 shark:[[14,58],[14,50],[14,42],[30,58],[30,50]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="4" fill="#8a5a18" stroke="${K}" stroke-width="1.200"/><ellipse cx="${x}" cy="${y-3}" rx="9" ry="4" fill="#f0c860" stroke="${K}" stroke-width="1.200"/>`).join('')+`<g class="bite">${put('shark',38,2,66)}</g>`+put('coin',24,14,12)+put('coin',10,20,9),
 kraken:`<rect x="-2" y="58" width="116" height="16" fill="#02090d"/>`+put('kraken',26,1,60)+put('coin',8,40,15)+put('coin',89,36,17)+put('coin',84,55,13)+put('coin',17,57,12),
 bottle:`<circle cx="88" cy="17" r="10" fill="#fff6c8"/><circle cx="88" cy="17" r="16" fill="#fff6c822"/>`+sea(48,'#1c7a80')+`<g class="bob">${put('msg',30,4,54)}</g>`+sea(58,'#0f4a58',.93)+sea(66,'#082c38'),
 storm:[[50,27],[39,20.500],[28,14],[17,8]].map(([a,b],i)=>`<ellipse cx="56" cy="38" rx="${a}" ry="${b}" fill="${['#0c4a56','#0a3c4a','#072c3a','#02121a'][i]}" stroke="${['#2fa89c','#4fc8b8','#7ff0e0','#c8fff4'][i]}" stroke-width="2" stroke-dasharray="${[70,54,40,26][i]} 9" class="wh w${i}"/>`).join('')+line('M92 4L84 17H92L85 30','#ffd24a',3.600)+put('coin',14,30,14)+put('coin',68,47,12)+put('silver',34,14,16),
 crew:`<g opacity=".95">${put('wheel',44,10,60)}</g>`+`<g class="bob">${put('crew',12,8,56)}</g>`,
 ring:arc(5,.44,['#0a3440','#0f5a62','#e8a02c','#0f5a62','#0a3440'],66,30,84)+[['×1',-2],['×2',-1],['×3',0],['×1',1],['×2',2]].map(([t,i])=>{const [x,y]=at(56,84,i*.44,47).split(' ');return `<text x="${x}" y="${+y+5}" text-anchor="middle" font-family="Limelight,serif" font-size="${i?13:18}" fill="${i?'#cfeee6':'#1a0c02'}" transform="rotate(${i*25} ${x} ${y})">${t}</text>`}).join('')+ptr('#40e0c8')};
 const stack=(x,n)=>[...Array(n)].map((_,i)=>`<ellipse cx="${x}" cy="${64-i*6}" rx="9" ry="3.600" fill="#8a5a18" stroke="${K}" stroke-width="1.200"/><ellipse cx="${x}" cy="${61.5-i*6}" rx="9" ry="3.600" fill="#f0c860" stroke="${K}" stroke-width="1.200"/>`).join('')+`<text x="${x}" y="${53-n*6}" text-anchor="middle" font-family="Limelight,serif" font-size="9" fill="#8ff0dc">×${[1,1.3,1.6][n/2-1]}</text>`;
 S.bank=stack(8,2)+stack(29,4)+stack(50,6)+arrow(62,50)+put('chest',80,28,40);
 S.bells=[...Array(7)].map((_,i)=>{const a=(i-3)*.42;return `<g class="rg" style="animation-delay:${i*.22}s">${put('bell',56+Math.sin(a)*50-8,58-Math.cos(a)*50-6,16)}</g>`}).join('')+`<g class="bob">${put('galleon',35,22,42)}</g>`+sea(63,'#1c7a80')+sea(69,'#0f4a58');
 return k=>`<svg viewBox="0 0 112 72" aria-hidden="true">${S[k]}</svg>`;
})(ART);

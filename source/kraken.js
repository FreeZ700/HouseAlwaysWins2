// ---------- the Kraken’s Favour: a living skill tree, one arm to a branch ----------
// Skin is sculpted once as height fields lit per pixel; every frame only bends and places those pictures.
function createKraken({D,ART,get,buy,sfx,close,calm,lost,buyBack,pearls}){
 const HOW='Give her pearls. Her gifts work on every voyage, for good.';
 const TAU=Math.PI*2,{sin,cos,abs,min,max,sqrt,hypot,atan2,exp,round,floor}=Math,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},rnd=(a=1,b=0)=>b+Math.random()*(a-b);
 const mq=matchMedia('(prefers-reduced-motion:reduce)'),still=()=>calm?!!calm():mq.matches;
 const snd=(k,...a)=>{try{sfx&&sfx[k]&&sfx[k](...a)}catch(e){}};
 const pick=(...k)=>{for(const x of k){const i=ART.icon(x);if(i)return i}return ''};
 const ICON={greed1:['gold'],greed2:['chest'],greed3:['crown'],grip1:['peg'],grip2:['knot','chainup'],grip3:['anchor','keel'],mercy1:['fools','knot'],mercy2:['siren'],mercy3:['kraken'],teeth1:['whistle','cage'],teeth2:['tooth'],teeth3:['shark'],
  tide1:['tide'],tide2:['grease'],tide3:['compass'],nets1:['net'],nets2:['castnet','dredge','hull'],nets3:['spyglass','galleon'],storm1:['baro'],storm2:['eye'],storm3:['storm'],bells1:['bell'],bells2:['wheel','hand2'],bells3:['trident','sun']};
 const PEARL=pick('pearlcoin','pearl'),N=D.GIFTS.length,num=n=>n+(n==1?' pearl':' pearls');
 const mk=(w,h)=>{const c=document.createElement('canvas');c.width=max(1,round(w));c.height=max(1,round(h));return c};

 // ---- page
 const el=document.createElement('section');el.className='screen';el.id='krakscr';el.setAttribute('aria-label','The Kraken’s Favour');
 el.innerHTML=`<canvas class="kbg" aria-hidden="true"></canvas><canvas class="khalo" aria-hidden="true"></canvas><canvas class="kfx" aria-hidden="true"></canvas>
 <header class="khead"><h2 class="gt">The Kraken’s Favour</h2><p>${HOW}</p></header>
 <div class="kpurse"><span class="kp" role="status"><i>${PEARL}</i><b>0</b><small>pearls</small></span><span class="kprog"><b></b><i><u></u></i></span><button class="kmore" aria-label="How to find pearls"><i>${PEARL}</i><b>Find pearls</b></button></div>
 <ul class="kleg" aria-hidden="true"><li class="can">You can take it</li><li class="shut">Take the one before it</li><li class="own">Yours</li></ul>
 <div class="klost" role="group" aria-label="Wedges she will sell back" hidden></div>
 <div class="ksea" role="group" aria-label="Her eight arms">${D.GIFTS.map(g=>`<button class="kn" data-id="${g.id}" tabindex="-1"><span class="kin"><span class="cup"></span><span class="med">${pick(...(ICON[g.id]||[]),'pearl')}</span><span class="fog"></span><span class="tag"></span></span></button>`).join('')}</div>
 <aside class="kpanel" aria-live="polite"><div class="kart"><span></span></div><div class="ktxt"><div class="karm"><b></b><i></i></div><h3></h3><p class="kwhat"></p><p class="ksay"></p></div><div class="kbuy"><div class="kcost"></div><button class="ktake"></button></div></aside>
 <button class="kclose">Leave her be</button><button class="kx" aria-label="Close" title="Close"></button>`;
 document.body.appendChild(el);
 const q=s=>el.querySelector(s),bg=q('.kbg'),fx=q('.kfx'),hal=q('.khalo'),X=fx.getContext('2d'),sea=q('.ksea'),nodes=D.GIFTS.map(g=>sea.querySelector(`[data-id="${g.id}"]`)),take=q('.ktake'),purse=q('.kp');

 // ---- noise
 const NT=new Float32Array(65536);{let s=7;for(let i=0;i<65536;i++){s=(s*16807)%2147483647;NT[i]=s/2147483647}}
 const vn=(x,y,px=256)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),a=((i%px)+px)%px,b=(a+1)%px,c=(j&255)<<8,d=((j+1)&255)<<8;return mix(mix(NT[c+a],NT[c+b],u),mix(NT[d+a],NT[d+b],u),v)};
 const smax=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return max(a,b)+h*h*k*.25};
 // light one pixel: albedo, normal, then violet key, foam rim and wet shine
 const lit=(o,i,al,nx,ny,r,g,b,ao,wet,rim)=>{const z=1/sqrt(nx*nx+ny*ny+1);nx*=z;ny*=z;const key=max(0,-.42*nx-.62*ny+.66*z),f=1-z,hl=max(0,-.3*nx-.5*ny+.81*z)**38*wet,rm=f*f*max(0,.35+.75*nx-.1*ny)*rim,L=(.16+key*1.05)*ao;
  o[i]=min(255,r*L+hl*215+rm*90);o[i+1]=min(255,g*L+hl*205+rm*225);o[i+2]=min(255,b*L+hl*235+rm*205);o[i+3]=al*255};

 // ---- one repeat of arm skin: 512 long, a sucker every 64. kind 0 asleep, 1 awake, 2 only the light it gives
 const TL=512,TH=128;
 function tile(kind){const w=TL+140,c=mk(w,TH),x=c.getContext('2d'),im=x.createImageData(w,TH),o=im.data,H=new Float32Array(w*TH),C=new Float32Array(w*TH);
  const cup=(u,y)=>{let best=9,r0=1;for(const[off,cy,r]of[[0,.44,.255],[32,.83,.2]]){const d=((u-off+32+TL)%64)-32,q=hypot(d/64/r,(y-cy)/r*1.05);if(q<best){best=q;r0=r}}return[best,r0]};
  for(let j=0;j<TH;j++)for(let i=0;i<w;i++){const y=(j+.5)/64-1,u=i%TL,b=1-y*y;let h=b>0?sqrt(b):0;h+=(vn(u/16,j/9,32)-.5)*.07+(vn(u/6.4,j/5,80)-.5)*.022;h+=.022*sin(u/TL*TAU*24+y*2.5)*ss(.3,-.6,y);const[k,r]=cup(u,y);C[j*w+i]=k;if(k<1.12){const t=k<.62?-.14*(1-(k/.62)**2)+.045:.045+.115*sqrt(max(0,1-((k-.82)/.3)**2));h+=t*(r/.255)}H[j*w+i]=h}
  for(let j=0;j<TH;j++)for(let i=0;i<w;i++){const n=j*w+i,k=C[n],y=(j+.5)/64-1,u=i%TL,hx=(H[j*w+min(w-1,i+1)]-H[j*w+max(0,i-1)])*32,hy=(H[min(TH-1,j+1)*w+i]-H[max(0,j-1)*w+i])*32,m=vn(u/32,j/14,16)*.6+vn(u/8,j/7,64)*.4,al=ss(1,.95,abs(y)),i4=n*4;
   const sp=vn(u/12.8,j/10+40,40),spot=ss(.70,.92,sp)*ss(.25,-.1,y);
   if(kind==2){const ring=exp(-(((k-.82)/.17)**2)),edge=ss(.62,.97,-y);let a=max(spot*.95,ring*.62,edge*.5);const inn=ss(.55,.1,k)*.4;a=max(a,inn)*al;o[i4]=mix(110,170,spot);o[i4+1]=mix(222,255,spot);o[i4+2]=mix(226,240,spot);o[i4+3]=a*255;continue}
   let r,g,b;const s=k<1.05?ss(1.08,.9,k):0;if(kind){r=mix(66,118,m);g=mix(32,58,m);b=mix(108,166,m);r=mix(r,176,s);g=mix(g,120,s);b=mix(b,178,s)}else{r=mix(34,62,m);g=mix(25,46,m);b=mix(56,88,m);r=mix(r,104,s);g=mix(g,82,s);b=mix(b,116,s)}
   const ao=(k<.6?.42:1)*(1-.5*ss(.35,1,y))*(k>1.0&&k<1.25?.72:1);lit(o,i4,al,-hx,-hy,r,g,b,ao,kind?.16:.12,kind?1:.6);
   // the steady part of her light is baked in, so a frame only adds the wave that runs over it
   if(kind){const a=max(spot*.6,exp(-(((k-.82)/.17)**2))*.62,ss(.62,.97,-y)*.5,ss(.55,.1,k)*.4)*.36;o[i4]=min(255,o[i4]+90*a);o[i4+1]=min(255,o[i4+1]+235*a);o[i4+2]=min(255,o[i4+2]+228*a)}}
  x.putImageData(im,0,0);return c}

 // ---- the big suckers the gifts sit in: 0 shut, 1 open, 2 awake
 function cupArt(kind){const S=176,c=mk(S,S),x=c.getContext('2d'),im=x.createImageData(S,S),o=im.data,H=new Float32Array(S*S);
  const f=(i,j)=>{const x=(i+.5)/S*2-1,y=(j+.5)/S*2-1,r=hypot(x,y),a=atan2(y,x),fold=cos(a*22+sin(a*3)*.8);if(r>.985)return -1;const e=r+.012*sin(a*5+1)+.008*sin(a*9);let h;
   if(kind==0){h=.34*sqrt(max(0,1-((e-.62)/.38)**2));if(e<.62)h=.34-.2*(1-e/.62)**1.3;h+=.045*cos(a*13+sin(a*2))*ss(.98,.6,r)*ss(0,.2,r)}
   else{h=.33*sqrt(max(0,1-((e-.80)/.195)**2));if(e<.68)h=.03+.1*ss(.45,.7,e);h+=.03*fold*ss(.62,.76,r)*ss(1,.9,r)}
   return h+(vn(i/7,j/7)-.5)*.03};
  for(let j=0;j<S;j++)for(let i=0;i<S;i++)H[j*S+i]=f(i,j);
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const n=j*S+i,x=(i+.5)/S*2-1,y=(j+.5)/S*2-1,r=hypot(x,y),hx=(H[j*S+min(S-1,i+1)]-H[j*S+max(0,i-1)])*44,hy=(H[min(S-1,j+1)*S+i]-H[max(0,j-1)*S+i])*44,m=vn(i/15,j/15),al=ss(.985,.955,r);
   const A=[[58,46,78],[150,110,158],[214,160,212]][kind],B=[[36,28,54],[96,62,116],[142,88,170]][kind],bowl=kind?ss(.70,.6,r):0;
   lit(o,n*4,al,-hx,-hy,mix(B[0],A[0],m)*(1-bowl*.8),mix(B[1],A[1],m)*(1-bowl*.8),mix(B[2],A[2],m)*(1-bowl*.7),kind?1:mix(.45,1,ss(0,.7,r)),.6,kind==2?1.2:.5);
   if(kind==2){const g=exp(-(((r-.665)/.05)**2))*.8;o[n*4]=mix(o[n*4],176,g);o[n*4+1]=mix(o[n*4+1],250,g);o[n*4+2]=mix(o[n*4+2],232,g)}}
  x.putImageData(im,0,0);return c.toDataURL()}

 // ---- her head, 400 px to a unit, eye at 0,0
 const HS=400,HX=.68,HY=1.04,HW=round(HX*2*HS),HH=round((HY+.70)*HS);
 const LOBE=[[.20,.10,.52,-.01],[.22,.16,.56,.25],[.16,.22,.43,.50],[.07,.25,.17,.62]];
 function*headArt(){const w=HW,h=HH,c=mk(w,h),x=c.getContext('2d'),im=x.createImageData(w,h),o=im.data,H=new Float32Array(w*h).fill(-1);
  const ell=(cx,cy,rx,ry,d,a=0)=>{const ca=cos(a),sa=sin(a);return(x,y)=>{x-=cx;y-=cy;const u=(x*ca+y*sa)/rx,v=(-x*sa+y*ca)/ry,q=u*u+v*v;return q<1?d*sqrt(1-q):-(q-1)*d*.7}};
  const cap=(x0,y0,x1,y1,r0,r1,z0,z1)=>{const dx=x1-x0,dy=y1-y0,l=dx*dx+dy*dy;return(x,y)=>{const t=cl(((x-x0)*dx+(y-y0)*dy)/l),r=mix(r0,r1,t),d=hypot(x-x0-dx*t,y-y0-dy*t)/r;return d<1?mix(z0,z1,t)+r*sqrt(1-d*d):-(d-1)*.3}};
  const sym=f=>(x,y)=>f(abs(x),y);
  const body=[ell(0,-.50,.385,.47,.40),ell(0,-.72,.27,.27,.36),ell(0,.02,.40,.33,.42),sym(ell(.23,-.17,.20,.115,.47,.42)),sym(ell(.27,.13,.16,.17,.42)),...LOBE.map(l=>sym(cap(l[0],l[1],l[2],l[3],.15,.10,.08,-.02)))];
  // horns over the brow and along the mantle
  const horn=[[.17,-.27,.30,-.47,.05,.40],[.28,-.19,.445,-.31,.045,.33],[.07,-.31,.105,-.47,.036,.44],[.30,-.55,.43,-.70,.036,.22],[.25,-.80,.345,-.965,.032,.16],[.345,-.38,.49,-.47,.032,.18]].map(a=>sym(cap(a[0],a[1],a[2],a[3],a[4],.006,a[5]-.03,a[5]+.02)));
  const wart=[];for(let i=0;i<46;i++){const a=i*2.399,r=sqrt(i/46);wart.push([cos(a)*r*.33,-.54+sin(a)*r*.38,.008+NT[i*7]*.017])}
  const RX=.265,RY=.215;
  for(let j=0;j<h;j++){for(let i=0;i<w;i++){const X=(i+.5)/HS-HX,Y=(j+.5)/HS-HY;let z=-1;for(const f of body){const v=f(X,Y);z=z<-.9?v:smax(z,v,.13)}
    if(z>-.05){const up=ss(-.12,-.4,Y);z+=(vn(X*9+9,Y*7+9)-.5)*.055+(vn(X*24+9,Y*24+9)-.5)*.018;
     z+=.020*sin(X*46+sin(Y*9)*1.6+vn(X*5+20,Y*4)*5)*up*ss(-1,-.75,Y);                         // furrows run up the mantle
     const fr=abs(X)<.3?ss(.3,.08,abs(X)):0;z-=.030*exp(-(((Y+.335+X*X*.9)/.013)**2))*fr+.026*exp(-(((Y+.385+X*X*.8)/.012)**2))*fr; // a frown
     if(up>.05)for(const[a,b,r]of wart){const d=((X-a)**2+(Y-b)**2)/(r*r);if(d<1)z+=r*.8*sqrt(1-d)}
     // rings of tired skin round the socket
     const e=sqrt((X/RX)**2+(Y/RY)**2);if(e<2){z+=.075*exp(-(((e-1.13)/.115)**2))+.022*exp(-(((e-1.42)/.06)**2))+.014*exp(-(((e-1.62)/.05)**2));if(e<1)z-=.16*(1-e*e)}}
    for(const f of horn){const v=f(X,Y);if(v>z)z=v}
    H[j*w+i]=z}if(j%12==0)yield}
  for(let j=0;j<h;j++){for(let i=0;i<w;i++){const n=j*w+i,z=H[n];if(z<=-.02)continue;const X=(i+.5)/HS-HX,Y=(j+.5)/HS-HY,at=(a,b)=>max(-.02,H[cl(b,0,h-1)*w+cl(a,0,w-1)]);let hx=(at(i+1,j)-at(i-1,j))*HS/2,hy=(at(i,j+1)-at(i,j-1))*HS/2;hx=cl(hx,-5,5);hy=cl(hy,-5,5);
    // hollows: compare with the skin a little way off
    const far=(at(i+9,j)+at(i-9,j)+at(i,j+9)+at(i,j-9))/4,ao=cl(1+(z-far)*13,.32,1.22),m=vn(X*8+30,Y*8+30)*.6+vn(X*26,Y*26+50)*.4,sp=ss(.62,.74,vn(X*17+70,Y*17+9)),pale=ss(-.05,.45,Y)*.45-ss(1.75,1.05,hypot(X/RX,Y/RY))*.30;
    const old=ss(1.7,1,hypot(X/RX,Y/RY))*.5;let r=mix(56,112,m),g=mix(32,60,m),b=mix(92,150,m);r=mix(r,34,sp*.55);g=mix(g,18,sp*.55);b=mix(b,62,sp*.55);r=mix(r,168,pale*.6);g=mix(g,106,pale*.6);b=mix(b,160,pale*.6);r=mix(r,44,old);g=mix(g,22,old);b=mix(b,72,old);
    const y0=Y-.12,reach=hypot(X*.98,y0),end=Y>-.12?ss(.56,.40,reach):1;lit(o,n*4,ss(-.02,.03,z)*end,-hx,-hy,r,g,b,ao*mix(.55,1,end)*mix(1,.72,ss(-.3,-1,Y)),.62,1.15);
    // her own eye lights her face
    const d2=X*X+Y*Y,nz=1/sqrt(hx*hx+hy*hy+1),d=sqrt(d2)+.001,lf=max(0,(hx*X/d+hy*Y/d)*nz*.8+nz*.25)*exp(-d2*9)*ao*.85;o[n*4]=min(255,o[n*4]+lf*230);o[n*4+1]=min(255,o[n*4+1]+lf*120);o[n*4+2]=min(255,o[n*4+2]+lf*26)}if(j%12==0)yield}
  x.putImageData(im,0,0);
  // a few barnacles and one gold coin that never came loose
  const at=(X,Y)=>[(X+HX)*HS,(Y+HY)*HS];for(const[X,Y,r]of[[-.24,-.66,11],[-.20,-.70,8],[-.275,-.61,7],[-.19,-.64,6],[.17,-.83,8],[.205,-.80,6],[.30,.27,8],[.27,.31,6]]){const[a,b]=at(X,Y),g=x.createRadialGradient(a-r*.4,b-r*.4,0,a,b,r);g.addColorStop(0,'#f1e2bd');g.addColorStop(.6,'#a08a68');g.addColorStop(1,'#3d2c33');x.fillStyle='#0a0412aa';x.beginPath();x.arc(a+1,b+3,r+1,0,7);x.fill();x.fillStyle=g;x.beginPath();for(let k=0;k<=16;k++){const t=k/16*TAU,R=r*(k%2?.86:1.04);x.lineTo(a+cos(t)*R,b+sin(t)*R)}x.fill();x.fillStyle='#1b0f1c';x.beginPath();x.ellipse(a,b,r*.36,r*.46,.4,0,7);x.fill()}
  return c}

 // ---- the iris: amber fibres, burnt at the rim
 function irisArt(){const S=300,c=mk(S,S),x=c.getContext('2d'),im=x.createImageData(S,S),o=im.data;for(let j=0;j<S;j++)for(let i=0;i<S;i++){const X=(i+.5)/S*2-1,Y=(j+.5)/S*2-1,r=hypot(X,Y),a=(atan2(Y,X)/TAU+.5),f=vn(a*72,r*3.2,72)*.6+vn(a*160,r*6+30,160)*.4,cr=vn(a*22,r*8+60,22),k=ss(.2,.95,r);let R=mix(255,214,k),G=mix(214,96,k),B=mix(96,18,k);const d=.62+.75*f-.35*ss(.45,.7,cr)*ss(.9,.5,r);const rim=ss(.99,.80,r);R*=d*mix(.16,1,rim);G*=d*mix(.07,1,rim);B*=d*mix(.05,1,rim);const ring=exp(-(((r-.46)/.05)**2))*.35;const n=(j*S+i)*4;o[n]=min(255,R+ring*90);o[n+1]=min(255,G+ring*70);o[n+2]=min(255,B+ring*20);o[n+3]=ss(1,.95,r)*255}x.putImageData(im,0,0);return c}
 function puffArt(r,g,b){const S=256,c=mk(S,S),x=c.getContext('2d'),im=x.createImageData(S,S),o=im.data;for(let j=0;j<S;j++)for(let i=0;i<S;i++){const X=i/S*2-1,Y=j/S*2-1,wx=vn(i/40,j/40+9)*2-1,wy=vn(i/40+50,j/40)*2-1,f=vn(i/34+wx*2,j/34+wy*2)*.6+vn(i/15+wx*3,j/15+wy*3)*.28+vn(i/7,j/7)*.12,d=hypot(X,Y),n=(j*S+i)*4;o[n]=r;o[n+1]=g;o[n+2]=b;o[n+3]=255*cl(ss(1,.15,d+(.5-f)*.5)*ss(.22,.75,f))}x.putImageData(im,0,0);return c}
 const glowArt=(a,b,c)=>{const S=128,k=mk(S,S),x=k.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,a);g.addColorStop(.35,b);g.addColorStop(1,c);x.fillStyle=g;x.fillRect(0,0,S,S);return k};

 // built in small slices while idle, finished at once if she is called for sooner
 const art={};const job=(function*(){art.t0=tile(0);yield;art.t1=tile(1);yield;art.t2=tile(2);yield;for(let i=0;i<3;i++){el.style.setProperty('--cup'+i,`url(${cupArt(i)})`);yield}
  art.iris=irisArt();yield;art.ink=puffArt(74,40,112);yield;art.dark=puffArt(10,4,20);yield;art.foam=glowArt('#e8fffaff','#8ff0dc70','#8ff0dc00');art.amber=glowArt('#ffe2a0ff','#ff9a2a66','#ff7a1000');art.head=yield*headArt();art.ok=true})();
 const finish=()=>{while(!art.ok&&!job.next().done);};
 {const idle=window.requestIdleCallback||(f=>setTimeout(()=>f({timeRemaining:()=>6}),60)),run=d=>{if(art.ok)return;const t=performance.now();do{if(job.next().done)return}while(d.timeRemaining()>3&&performance.now()-t<9);idle(run)};setTimeout(()=>idle(run),2500)}

 // ---- where everything lives. x in half widths, y in half heights of the sea, right side only; the left is its mirror
 const WIDE=[[[.38,-.40],[.60,-.71],[.88,-.80]],[[.50,-.07],[.72,-.33],[.94,-.40]],[[.48,.33],[.71,.12],[.94,.04]],[[.27,.76],[.55,.68],[.83,.47]]];
 const TALL=[[[.24,-.67],[.50,-.87],[.85,-.86]],[[.55,-.42],[.87,-.56],[.87,-.27]],[[.60,-.05],[.88,.02],[.80,.30]],[[.30,.52],[.62,.58],[.80,.86]]];
 const CURLW=[1,1,1,1],CURLT=[1,-1,-1,-1];
 // arms in the data go round the clock: right side top to bottom, then left side bottom to top
 const SLOT=[[1,0],[1,1],[1,2],[1,3],[-1,3],[-1,2],[-1,1],[-1,0]];
 let W=0,H=0,Q=1,B=300,cx=0,cy=0,nd=60,arms=[],stars=[];
 function layout(){
  W=innerWidth;H=innerHeight;
  const r=sea.getBoundingClientRect(),A=r.width/2,b=r.height/2,tall=r.width/r.height<.95;cx=r.left+A;cy=r.top+b*(tall?1:1.02);
  // a phone held upright: she looks down from the top and her eight arms hang in eight straight columns, three gifts on each
  if(el.classList.contains('kgrid')){const pt=r.width/8,row=cl((r.height-(r.height<215?62:96))/3.35,42,74);nd=round(cl(min(pt-7,row-14),34,58));el.style.setProperty('--nd',nd+'px');const top=r.height-row*3+(row-nd)/2-6;B=cl(top/1.62,40,A*.62);cy=r.top+B*1.02;
   arms=D.ARMS.map((a,i)=>{const[s,k]=SLOT[i%8],l=LOBE[k],x=s*(3.5-k)*pt,y0=top+nd/2-B*1.02,lift=k==0?16:k==1?9:k==2?3:0,n=[0,1,2].map(j=>[x+s*(j%2?1.5:-1.5),y0+j*row-lift*(1-j*.5)]);
    return{a,s,k,n,root:[s*l[0]*B,l[1]*B],mid:[mix(s*l[2]*B,x,.62),mix(l[3]*B,n[0][1],.42)],curl:-s,tip:.17,w:min(pt*.74,B*.3),ph:i*1.9+.4,lit:0,to:0,boost:0,pts:[],cut:[]}})}
  else{
  nd=round(cl(min(b*.205,A*.17),44,84));el.style.setProperty('--nd',nd+'px');B=min(b*.98,A*(tall?.72:.62));
  const px=A-nd*.5-3,py=b-nd*.5-(W<620?9:13),head=B*.44+nd*.5;
  arms=D.ARMS.map((a,i)=>{const[s,k]=SLOT[i%8],P=(tall?TALL:WIDE)[k],l=LOBE[k],n=P.map(([x,y],j)=>[s*(!j&&!tall&&k<1?max(x*px,head*.93):x*px),y*py]);
   const root=[s*l[0]*B,l[1]*B],mid=[s*l[2]*B*.9,(l[3]*.9)*B];
   return{a,s,k,n,root,mid,curl:s*(tall?CURLT:CURLW)[k]*(k==3&&!tall?-1:1),w:B*(tall?.19:.205),ph:i*1.9+.4,lit:0,to:0,boost:0,pts:[],cut:[]}})}
  Q=min(devicePixelRatio||1,W*H>1.6e6?1.25:1.6);fx.width=round(W*Q);fx.height=round(H*Q);
  stars=[...Array(round(cl(W*H/15000,30,90)))].map(()=>({x:rnd(W),y:rnd(H),z:rnd(1,.25),p:rnd(7)}));
  deep()}
 // the water behind her: a paper theatre of a drowned chapel, with rays, swells, a wreck and her brass halo
 function deep(){const c=bg;c.width=W;c.height=H;const x=c.getContext('2d'),far=hypot(W,H),w2=min(W,cx*2),lin=(y0,y1,...k)=>{const g=x.createLinearGradient(0,y0,0,y1);k.forEach((q,i)=>g.addColorStop(i/(k.length-1),q));return g},rad=(r0,r1,...k)=>{const g=x.createRadialGradient(cx,cy,r0,cx,cy,r1);k.forEach((q,i)=>g.addColorStop(i/(k.length-1),q));return g};
  x.fillStyle=lin(0,H,'#0c4a58','#123a5a','#2a1a52','#160c30','#05060f');x.fillRect(0,0,W,H);
  x.fillStyle=rad(B*.1,max(W,H)*.62,'#7a4aa8d0','#4a2a7a90','#1a4a6a40','#0000');x.fillRect(0,0,W,H);
  // rays, cut like a fan, with a brass edge on every blade
  const n=40;for(let i=0;i<n;i++){const q=(i+.5)/n*TAU,d=TAU/n/2;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+cos(q-d)*far,cy+sin(q-d)*far);x.lineTo(cx+cos(q+d)*far,cy+sin(q+d)*far);x.closePath();x.fillStyle=i%2?rad(B*.5,far*.7,'#6fd0c838','#3a8a9a1c','#0000'):rad(B*.5,far*.7,'#1a08304a','#0a041a30','#0000');x.fill();x.strokeStyle=rad(B*.6,far*.6,'#ffd98a5c','#e9b85a22','#0000');x.lineWidth=1.3;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+cos(q-d)*far,cy+sin(q-d)*far);x.stroke()}
  // tiers of scales open around her like a shell
  for(let j=7;j>=0;j--){const R=B*(1.02+j*.2),m=30+j*4,s=TAU/m;x.beginPath();for(let i=0;i<m;i++){const q=i*s+(j%2)*s/2;x.moveTo(cx+cos(q)*R,cy+sin(q)*R);x.quadraticCurveTo(cx+cos(q+s/2)*R*(1+1.3/m*2),cy+sin(q+s/2)*R*(1+1.3/m*2),cx+cos(q+s)*R,cy+sin(q+s)*R)}x.strokeStyle='#ffcf7a';x.globalAlpha=.26-j*.028;x.lineWidth=1.6;x.stroke()}x.globalAlpha=1;
  const z=H/900;
  // the surface hangs above in scalloped folds
  for(const[y,s,col,rim]of[[78,150,'#0e3a4c','#5fd0c4'],[50,118,'#0a2c3e','#c89a4a'],[24,92,'#061c2a','#5fd0c4']]){const r=s*z;x.beginPath();x.moveTo(-r,-9);let i=0;for(let X=-r*(y%2?.5:1);X<W+r;X+=r,i++){x.lineTo(X,y*z*.72);x.quadraticCurveTo(X+r/2,y*z*1.5,X+r,y*z*.72)}x.lineTo(W+r*2,-9);x.closePath();x.fillStyle=col;x.globalAlpha=.8;x.fill();x.strokeStyle=rim;x.globalAlpha=.4;x.lineWidth=2;x.stroke()}x.globalAlpha=1;
  // chains that go up and never arrive
  for(const[u,l]of[[.045,.50],[.955,.40]]){const X=w2*u,L=H*l,r=11*z;x.strokeStyle='#0a1826';for(let y=-r;y<L;y+=r*1.75){const flat=round(y/(r*1.75))%2;x.lineWidth=5*z+1;x.beginPath();x.ellipse(X,y,flat?r*.18:r*.6,r*1.15,0,0,TAU);x.stroke();x.lineWidth=1;x.save();x.strokeStyle='#c89a4a66';x.stroke();x.restore()}
   x.save();x.translate(X,L+34*z);x.scale(z,z);x.fillStyle='#0a1826';x.strokeStyle='#c89a4a99';x.lineWidth=2;x.beginPath();const A=new Path2D('M-5 -30H5V-18H24V-9H5V34Q28 30 34 10L24 14L42 -10L52 18L42 14Q34 44 0 52Q-34 44 -42 14L-52 18L-42 -10L-24 14L-34 10Q-28 30 -5 34V-9H-24V-18H-5Z');x.fill(A);x.stroke(A);x.restore()}
  // swells, back to front. Each is one sheet of paper with a lit edge
  const swell=(y,amp,len,ph,cols,rim)=>{const g=lin(y-amp,H,...cols);x.beginPath();x.moveTo(-len,H+9);x.lineTo(-len,y);for(let X=-len+ph%len;X<W+len;X+=len){x.bezierCurveTo(X+len*.28,y,X+len*.42,y-amp*1.05,X+len*.66,y-amp);x.bezierCurveTo(X+len*.84,y-amp*.96,X+len*.86,y-amp*.42,X+len*.70,y-amp*.46);x.bezierCurveTo(X+len*.74,y-amp*.1,X+len*.86,y,X+len,y)}x.lineTo(W+len,H+9);x.closePath();x.fillStyle=g;x.fill();x.strokeStyle=rim;x.lineWidth=2.4;x.stroke();
   // two engraved lines follow the crest
   x.save();x.clip();x.globalAlpha=.3;x.lineWidth=1.2;for(const o of[11,20]){x.translate(0,o*z);x.stroke()}x.restore()};
  swell(H*.80,46*z,250*z,60*z,['#2c2a66','#150e34'],'#8a6ac088');
  // a wreck lies where she put it
  const art2=(X,Y,s,r,f)=>{x.save();x.translate(X,Y);x.rotate(r);x.scale(s,s);f();x.restore()},sh=(d,fill,rim,lw=2)=>{const p=new Path2D(d);x.fillStyle=fill;x.fill(p);if(rim){x.strokeStyle=rim;x.lineWidth=lw;x.stroke(p)}};
  art2(w2*.13,H*.85,z*1.05,-.2,()=>{sh('M-6 -190H2L6 0H-8ZM-84 -140H-77L-72 0H-84ZM70 -130H77L78 0H66ZM-40 -160H38V-155H-40ZM-112 -112H-48V-107H-112ZM44 -104H104V-99H44Z','#120c2c');sh('M-34 -154Q-20 -110 -38 -66Q-14 -78 4 -62Q16 -82 34 -70Q22 -112 32 -154Q0 -146 -34 -154ZM-106 -106Q-96 -76 -108 -44Q-90 -54 -76 -40Q-62 -58 -52 -46Q-60 -78 -54 -106ZM50 -98Q58 -72 48 -46Q66 -56 78 -42Q90 -58 100 -48Q92 -74 98 -98Z','#251a4c','#b98ae066');sh('M-150 -34Q-120 -16 -96 -14H86Q118 -18 150 -52Q148 20 104 60H-92Q-140 30 -150 -34Z','#150e30','#ffcf7a77');x.fillStyle='#ffb84a';for(const q of[-84,-46,-8,30,68]){x.globalAlpha=.75;x.fillRect(q,8,13,11)}x.globalAlpha=1;x.strokeStyle='#ffcf7a44';x.beginPath();x.moveTo(-128,28);x.lineTo(126,28);x.stroke()});
  // drowned columns on the other side, one of them broken
  art2(w2*.885,H*.88,z,.03,()=>{for(const[X,h]of[[-96,150],[-30,236],[40,196],[104,112]]){sh(`M${X-15} 0L${X-12} ${-h}H${X+12}L${X+15} 0Z`,'#1a1238','#b98ae055');x.strokeStyle='#8a6ac044';x.lineWidth=1.5;x.beginPath();for(const q of[-6,0,6]){x.moveTo(X+q,-6);x.lineTo(X+q*.85,-h+6)}x.stroke();sh(`M${X-22} ${-h}Q${X} ${-h+9} ${X+22} ${-h}V${-h-11}H${X-22}Z`,'#251a4c','#ffcf7a77')}sh('M-58 -248H64L68 -262H18L6 -290L-8 -264H-62Z','#251a4c','#ffcf7a88')});
  swell(H*.875,54*z,310*z,190*z,['#1c4a6a','#0c1a38'],'#5fd0c477');
  // weed in the corners, bent by one slow current
  for(const[X,m]of[[w2*.02,1],[w2*.06,1],[w2*.23,.6],[w2*.78,.6],[w2*.965,1.05],[w2*.93,.8]]){x.strokeStyle='#0c2434';const y0=H+6,h=H*.26*m;for(let i=0;i<9;i++){const t=i/9,Y=y0-h*t,X1=X+sin(t*4+X)*16*z,s=(1-t)*30*z+9*z;for(const d of[-1,1]){x.beginPath();x.moveTo(X1,Y);x.quadraticCurveTo(X1+d*s*.7,Y-s*.1,X1+d*s,Y-s*.95);x.quadraticCurveTo(X1+d*s*.3,Y-s*.6,X1,Y-s*.35);x.fillStyle='#0a2230';x.fill();x.strokeStyle='#5fd0c455';x.lineWidth=1.1;x.stroke()}}}
  swell(H*.965,48*z,220*z,110*z,['#0c2c40','#040a14'],'#ffcf7a88');
  x.fillStyle=rad(B*.9,far*.66,'#02040a00','#02040a30','#02040ad8');x.fillRect(0,0,W,H);
  halo()}
 // her halo: a brass sea clock that turns once in four minutes
 function halo(){const R=B*1.2,S=round(R*2.2),x=hal.getContext('2d');hal.width=hal.height=S;hal.style.cssText=`left:${cx-S/2}px;top:${cy-B*.1-S/2}px;width:${S}px;height:${S}px`;x.translate(S/2,S/2);const g=x.createLinearGradient(0,-R,0,R);g.addColorStop(0,'#fff0b8');g.addColorStop(.4,'#d8a648');g.addColorStop(.7,'#7d5418');g.addColorStop(1,'#e9c36a');x.strokeStyle=x.fillStyle=g;
  const ring=(r,w,o)=>{x.globalAlpha=o;x.lineWidth=w;x.beginPath();x.arc(0,0,r,0,TAU);x.stroke()};ring(R,5,.62);ring(R*.965,1.5,.6);ring(R*.84,2.5,.55);ring(R*.815,1,.5);
  x.globalAlpha=.55;for(let i=0;i<72;i++){x.save();x.rotate(i/72*TAU);x.fillRect(-1,-R*.955,2,i%6?R*.022:R*.05);x.restore()}
  for(let i=0;i<16;i++){x.save();x.rotate(i/16*TAU);x.globalAlpha=.42;x.fillStyle='#d8a648';x.beginPath();if(i%2){x.moveTo(0,-R*1.085);x.lineTo(R*.022,-R*1.015);x.lineTo(-R*.022,-R*1.015)}else{x.moveTo(0,-R*1.09);x.quadraticCurveTo(R*.05,-R*1.04,R*.045,-R*1.01);x.lineTo(-R*.045,-R*1.01);x.quadraticCurveTo(-R*.05,-R*1.04,0,-R*1.09)}x.fill();x.restore()}
  // the moon goes round eight times between the rings, waves in between
  for(let i=0;i<8;i++){x.save();x.rotate(i/8*TAU);x.translate(0,-R*.898);const r=R*.036;x.globalAlpha=.85;x.fillStyle='#120a26';x.beginPath();x.arc(0,0,r*1.25,0,TAU);x.fill();x.fillStyle='#f6e6c4';x.beginPath();x.arc(0,0,r,0,TAU);x.fill();if(i!=4){x.fillStyle='#120a26';x.beginPath();x.arc((i<4?-1:1)*r*(i<4?i:8-i)*.52,0,r*1.02,0,TAU);x.fill()}x.strokeStyle=g;x.lineWidth=1.6;x.beginPath();x.arc(0,0,r*1.25,0,TAU);x.stroke();x.restore();
   x.globalAlpha=.55;x.lineWidth=1.8;x.beginPath();for(let k=0;k<=20;k++){const q=(i+.2+k/20*.6)/8*TAU,rr=R*(.898+.016*sin(k/20*TAU*3));x.lineTo(cos(q-TAU/4)*rr,sin(q-TAU/4)*rr)}x.stroke()}}

 // ---- bend an arm: a smooth curve through root, sockets and a curling tip
 const SEG=[7,12,14,14];
 function bend(m,t,calmly){
  const am=calmly?0:(2.2+1.9*m.lit)*(B/300)*(1+m.boost),wv=(k,l)=>sin(t*(.55+.06*m.lit)+m.ph-k*.9)*am*l,p=[m.root,[m.mid[0]+wv(.5,.5),m.mid[1]+wv(.9,.6)],...m.n];
  m.at=p.slice(2);const a=p[3],b=p[4];let h=atan2(b[1]-a[1],b[0]-a[0]),st=nd*(m.tip||.50),x=b[0],y=b[1],kk=.18;const c=m.curl*(1+(calmly?0:sin(t*.5+m.ph)*.10));for(let i=0;i<9;i++){h+=c*kk;kk=min(.92,kk+.15);x+=cos(h)*st;y+=sin(h)*st;st*=.87;p.push([x,y])}
  const o=m.pts;let n=0;m.cut.length=0;const put=(x,y)=>{const e=o[n]||(o[n]=[0,0,0,0]);e[0]=x;e[1]=y;n++};
  const cr=(i,cnt)=>{const p0=p[max(0,i-1)],p1=p[i],p2=p[i+1],p3=p[min(p.length-1,i+2)];for(let k=0;k<cnt;k++){const u=k/cnt,u2=u*u,u3=u2*u;put(.5*(2*p1[0]+(p2[0]-p0[0])*u+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*u2+(3*p1[0]-p0[0]-3*p2[0]+p3[0])*u3),.5*(2*p1[1]+(p2[1]-p0[1])*u+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*u2+(3*p1[1]-p0[1]-3*p2[1]+p3[1])*u3))}};
  for(let i=0;i<4;i++){cr(i,SEG[i]);m.cut.push(n)}for(let i=4;i<p.length-1;i++)cr(i,4);put(...p[p.length-1]);o.length=n;
  let L=0;for(let i=1;i<n;i++){L+=o[i][3]=hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1])}let s=0;for(let i=0;i<n;i++){if(i)s+=o[i][3];const u=s/L;o[i][2]=m.w*(1-u)**.78*.93+4}}
 // how far along the arm a point is, counted in gifts
 const unit=(m,i)=>{const[c0,c1,c2,c3]=m.cut;return i<c1?i/c1:i<c2?1+(i-c1)/(c2-c1):i<c3?2+(i-c2)/(c3-c2):3+(i-c3)/(m.pts.length-c3)};
 function drawArm(x,m,t){const o=m.pts,n=o.length,flip=m.s*(m.curl*m.s>0?1:-1);
  // shadow on the water behind
  x.setTransform(Q,0,0,Q,cx*Q,(cy+B*.035)*Q);x.fillStyle='#01000680';x.beginPath();for(let k=0;k<2;k++)for(let j=0;j<n;j+=2){const i=k?n-1-j:j,a=o[max(0,i-1)],b=o[min(n-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,w=(o[i][2]*.5+4)*(k?-1:1);x.lineTo(o[i][0]-(b[1]-a[1])/l*w,o[i][1]+(b[0]-a[0])/l*w)}x.fill();
  let u=(m.ph*90)%TL;const glow=[];
  for(let i=4;i<n-1;i++){const a=o[i],b=o[i+1],w=a[2],ds=b[3];if(ds<.05)continue;const su=min(128,ds*TH/w),p=o[max(0,i-1)],e=o[min(n-1,i+2)],h=atan2(e[1]-p[1],e[0]-p[0]),c=cos(h),s=sin(h),k=w/TH,ov=1.5+w*.045,q=unit(m,i),on=cl((m.lit-q)*5+.5);
   x.setTransform(c*Q,s*Q,-s*flip*Q,c*flip*Q,(cx+a[0])*Q,(cy+a[1])*Q);const sw=min(TL+140-u,su+ov/k);
   x.drawImage(on>.5?art.t1:art.t0,u,0,sw,TH,-ov*.5,-w/2,ds+ov,w);
   if(on>0&&on<1){x.globalAlpha=on>.5?1-on:on;x.drawImage(on>.5?art.t0:art.t1,u,0,sw,TH,-ov*.5,-w/2,ds+ov,w);x.globalAlpha=1}
   if(on>0)glow.push(i,u,sw,ov,on,c,s,q);
   u+=su;if(u>=TL)u-=TL}
  // her light, running outward
  if(glow.length){x.globalCompositeOperation='lighter';const full=m.lit>3.5?.3:0;for(let g=0;g<glow.length;g+=8){const i=glow[g],a=o[i],w=a[2],c=glow[g+5],s=glow[g+6],q2=glow[g+7],wave=sin(q2*4.2-t*1.7+m.ph),al=(.42*max(0,wave)**3+m.boost*.4)*glow[g+4];
    x.setTransform(c*Q,s*Q,-s*flip*Q,c*flip*Q,(cx+a[0])*Q,(cy+a[1])*Q);if(al>.08){x.globalAlpha=min(1,al);x.drawImage(art.t2,glow[g+1],0,glow[g+2],TH,0,-w/2,o[i+1][3]+.4,w)}
    if(i%7==0){const r=w*(1.15+full);x.globalAlpha=(.12+full*.35)*glow[g+4];x.drawImage(art.foam,-r,-r,r*2,r*2)}}
   x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  // the front of the light as it climbs
  if(m.to>m.lit+.02&&m.lit>.01){for(let i=0;i<n;i++)if(unit(m,i)>=m.lit){const a=o[i],r=a[2]*1.7+10;x.setTransform(Q,0,0,Q,cx*Q,cy*Q);x.globalCompositeOperation='lighter';x.drawImage(art.foam,a[0]-r,a[1]-r,r*2,r*2);x.globalCompositeOperation='source-over';if(!still())spark(cx+a[0],cy+a[1],1,.5);break}}}

 // ---- the eye
 const eye={x:0,y:0,open:0,want:.8,mood:0,pupil:1,blink:2,bl:0,joy:0,cross:0,tx:0,ty:0,idle:0};let mx=0,my=0,moved=-9;
 function look(dt,t){const e=eye;e.joy=max(0,e.joy-dt/2.2);e.cross=max(0,e.cross-dt/1.3);
  if(t-moved<4){const dx=mx-cx,dy=my-cy,d=hypot(dx,dy)||1,k=min(1,d/(B*.9));e.tx=dx/d*k;e.ty=dy/d*k}else if((e.idle-=dt)<0){e.idle=rnd(4,1.5);const n=nodes[sel].p||[0,0],d=hypot(...n)||1;if(Math.random()<.5){e.tx=n[0]/d*.8;e.ty=n[1]/d*.8}else{e.tx=rnd(.8,-.8);e.ty=rnd(.5,-.5)}}
  const f=1-exp(-dt*9);e.x+=(e.tx-e.x)*f;e.y+=(e.ty-e.y)*f;
  if((e.blink-=dt)<0){e.blink=Math.random()<.2?.28:rnd(6.5,2.6);e.bl=1}e.bl=max(0,e.bl-dt*(e.bl>.5?6.5:3.6));
  const lid=e.bl>.5?(1-e.bl)*2:1-e.bl*2;e.want=e.joy>0?1.12:e.cross>0?.34:.80+.03*sin(t*.7);e.open+=(e.want-e.open)*(1-exp(-dt*(e.joy>0?13:6)));e.lid=max(.0,e.open*(e.bl>0?abs(lid):1));
  e.pupil+=((e.joy>0?1.75:e.cross>0?.55:1+.06*sin(t*1.1))-e.pupil)*(1-exp(-dt*7))}
 function drawEye(x){const e=eye,RX=.262*B,RY=.212*B,o=e.lid,up=-RY*o*1.02,dn=RY*(.30+.62*o)*(o<.05?o*8:1),cr=e.cross>0?e.cross**.5*.16*RY:0;
  const open=()=>{x.moveTo(-RX*.97,RY*.04);x.bezierCurveTo(-RX*.92,up*.95+cr*.2,-RX*.42,up*1.06+cr,0,up*.93+cr*1.4);x.bezierCurveTo(RX*.42,up*1.06+cr,RX*.92,up*.95+cr*.2,RX*.97,RY*.04);x.bezierCurveTo(RX*.90,dn*1.16,RX*.44,dn*1.20,0,dn*1.20);x.bezierCurveTo(-RX*.44,dn*1.20,-RX*.90,dn*1.16,-RX*.97,RY*.04)};
  // ball
  x.save();x.beginPath();x.ellipse(0,0,RX,RY,0,0,TAU);x.clip();
  let g=x.createRadialGradient(-RX*.2,-RY*.2,RY*.2,0,0,RX);g.addColorStop(0,'#f7c768');g.addColorStop(.6,'#a8581a');g.addColorStop(1,'#2c0d10');x.fillStyle=g;x.fillRect(-RX,-RY,RX*2,RY*2);
  const ix=e.x*RX*.34,iy=e.y*RY*.26,ir=RY*.90,sx=1-abs(e.x)*.10,sy=1-abs(e.y)*.07;
  // veins toward the iris
  x.strokeStyle='#7a1a1466';x.lineWidth=max(1,B*.004);x.beginPath();for(let i=0;i<14;i++){const a=i/14*TAU+.2,r=1.05;x.moveTo(cos(a)*RX*r,sin(a)*RY*r);x.quadraticCurveTo(cos(a+.12)*RX*.82,sin(a+.12)*RY*.86,ix+cos(a-.05)*ir*.98,iy+sin(a-.05)*ir*.98)}x.stroke();
  x.save();x.translate(ix,iy);x.scale(sx,sy);x.fillStyle='#1d080c88';x.beginPath();x.arc(0,0,ir*1.05,0,TAU);x.fill();x.drawImage(art.iris,-ir,-ir,ir*2,ir*2);
  // a wide, wavering pupil like an octopus has; joy makes it round
  const dip=mix(.86,1.12,min(1,e.joy*2)),pw=ir*(.60+.05*e.pupil),ph=ir*(.15*e.pupil+(e.joy>0?.26*min(1,e.joy*2):0));x.fillStyle='#ffd98a55';x.beginPath();x.ellipse(0,0,pw*1.09,ph*1.28,0,0,TAU);x.fill();x.fillStyle='#07020a';x.beginPath();x.moveTo(-pw,0);x.bezierCurveTo(-pw*.86,-ph*1.5,-pw*.34,-ph*1.12,0,-ph*dip);x.bezierCurveTo(pw*.34,-ph*1.12,pw*.86,-ph*1.5,pw,0);x.bezierCurveTo(pw*.8,ph*1.45,-pw*.8,ph*1.45,-pw,0);x.fill();x.restore();
  // shade under the upper lid, then the wet shine
  g=x.createLinearGradient(0,up*1.15,0,up*1.15+RY*.8);g.addColorStop(0,'#0a0208e6');g.addColorStop(1,'#0a020800');x.fillStyle=g;x.fillRect(-RX,-RY,RX*2,RY*2);
  x.fillStyle='#fffaf0e8';x.beginPath();x.ellipse(-RX*.27+ix*.35,-RY*.36*max(.35,o)+iy*.3,RX*.105,RY*.085,-.45,0,TAU);x.fill();x.fillStyle='#d8fff655';x.beginPath();x.ellipse(RX*.30+ix*.35,RY*.40+iy*.3,RX*.16,RY*.05,-.3,0,TAU);x.fill();
  // lids: skin over everything outside the opening
  g=x.createLinearGradient(0,-RY,0,RY);g.addColorStop(0,'#1c0e2c');g.addColorStop(.22,'#573672');g.addColorStop(.45,'#3d2455');g.addColorStop(.8,'#3a2150');g.addColorStop(1,'#170a24');x.fillStyle=g;x.beginPath();x.rect(-RX*1.1,-RY*1.1,RX*2.2,RY*2.2);open();x.fill('evenodd');
  x.strokeStyle='#1a0a2688';x.lineWidth=B*.008;for(const k of[1.22,1.46]){x.beginPath();x.moveTo(-RX*.86,-RY*.10);x.quadraticCurveTo(0,min(up*1.6,up*k-RY*.10*k)*1.05,RX*.86,-RY*.10);x.stroke()}
  x.lineWidth=B*.020;x.strokeStyle='#150720';x.beginPath();open();x.stroke();x.lineWidth=B*.006;x.strokeStyle='#c08ac888';x.save();x.translate(0,-B*.010);x.beginPath();open();x.stroke();x.restore();x.restore();
  g=x.createRadialGradient(0,0,RY*.8,0,0,RX*1.02);g.addColorStop(0,'#05010a00');g.addColorStop(.72,'#05010a30');g.addColorStop(1,'#05010acc');x.fillStyle=g;x.beginPath();x.ellipse(0,0,RX*1.02,RY*1.03,0,0,TAU);x.fill()}

 // ---- pearls in flight, sparks, ink
 const fly=[],bits=[],inks=[],rings=[];let kick=0;
 const spark=(x,y,n,v=1,c=0)=>{while(n--&&bits.length<340){const a=rnd(TAU),s=rnd(230,40)*v;bits.push({x,y,vx:cos(a)*s,vy:sin(a)*s,l:rnd(1.1,.4),t:0,r:rnd(3,1),c:c||Math.random()<.25?1:0})}};
 function effects(x,dt,calmly){x.setTransform(Q,0,0,Q,0,0);
  for(let i=rings.length;i--;){const r=rings[i];r.t+=dt/r.d;if(r.t>=1){rings.splice(i,1);continue}if(r.t<0)continue;const k=1-(1-r.t)**3;x.globalAlpha=(1-r.t)*.8;x.strokeStyle=r.c;x.lineWidth=(1-r.t)*r.w+1;x.beginPath();x.ellipse(r.x,r.y,r.r*k,r.r*k*r.f,0,0,TAU);x.stroke()}
  x.globalAlpha=1;x.globalCompositeOperation='lighter';
  for(let i=bits.length;i--;){const b=bits[i];b.t+=dt;if(b.t>=b.l){bits.splice(i,1);continue}b.vx*=1-2.2*dt;b.vy=b.vy*(1-2.2*dt)-26*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;const r=b.r*3.6;x.globalAlpha=1-b.t/b.l;x.drawImage(b.c?art.amber:art.foam,b.x-r,b.y-r,r*2,r*2)}
  x.globalCompositeOperation='source-over';
  for(let i=fly.length;i--;){const f=fly[i];f.t+=dt/f.d;if(f.t<0)continue;const k=min(1,f.t),e=k*k*(3-2*k),mx=mix(f.x,cx,.5)+f.b,my=min(f.y,cy)-B*.35,X=(1-e)**2*f.x+2*e*(1-e)*mx+e*e*cx,Y=(1-e)**2*f.y+2*e*(1-e)*my+e*e*cy,r=mix(13,B*.045,e)*(k>.9?(1-k)*10:1);
   x.globalAlpha=.7;x.drawImage(art.foam,X-r*3,Y-r*3,r*6,r*6);x.globalAlpha=1;const g=x.createRadialGradient(X-r*.35,Y-r*.4,r*.05,X,Y,r+.01);g.addColorStop(0,'#fff');g.addColorStop(.4,'#f4e9dc');g.addColorStop(.8,'#c9a9b8');g.addColorStop(1,'#6b5478');x.fillStyle=g;x.beginPath();x.arc(X,Y,max(.1,r),0,TAU);x.fill();if(!calmly&&Math.random()<.5)spark(X,Y,1,.25);
   if(k>=1){fly.splice(i,1);f.done()}}
  x.globalAlpha=1}

 // ---- frame
 let on=false,raf=0,last=0,T=0,cost=0;
 function frame(now){raf=requestAnimationFrame(frame);const dt=cl((now-last)/1000,0,.05);last=now;paint(dt)}
 function paint(dt){const t0=performance.now(),x=X,calmly=still();if(!calmly)T+=dt;const t=T,real=now();look(dt,real);kick=max(0,kick-dt*1.6);
  if(W!=innerWidth||H!=innerHeight)resize();
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,fx.width,fx.height);x.setTransform(Q,0,0,Q,0,0);
  // ink that hangs about her
  const got=arms.reduce((a,m)=>a+m.lit,0)/32;for(let i=0;i<4;i++){const a=t*(.03+i*.008)*(i%2?1:-1)+i*2.1,r=B*(1.25+i*.16+.05*sin(t*.3+i)+kick*.3);x.setTransform(Q*cos(a),Q*sin(a),-Q*sin(a),Q*cos(a),(cx+sin(i*2.4)*B*.45)*Q,(cy+cos(i*1.7)*B*.25)*Q);x.globalAlpha=(.34+got*.3)*(1-i*.12);x.drawImage(i%3==2?art.dark:art.ink,-r,-r,r*2,r*2)}
  for(let i=inks.length;i--;){const p=inks[i];p.t+=dt/p.d;if(p.t>=1){inks.splice(i,1);continue}const k=1-(1-p.t)**2.4,r=B*mix(.2,p.r,k),a=p.a+p.t*p.v;x.setTransform(Q*cos(a),Q*sin(a),-Q*sin(a),Q*cos(a),(cx+cos(p.a)*k*B*p.o)*Q,(cy+sin(p.a)*k*B*p.o*.8)*Q);x.globalAlpha=(1-p.t)**1.3*.9;x.drawImage(p.k?art.ink:art.dark,-r,-r,r*2,r*2)}
  x.setTransform(Q,0,0,Q,0,0);x.globalAlpha=1;
  // marine snow
  x.fillStyle='#bfe6e0';for(const s of stars){if(!calmly){s.y+=(5+s.z*11)*dt;s.x+=sin(t*.4+s.p)*s.z*5*dt;if(s.y>H+4){s.y=-4;s.x=rnd(W)}}x.globalAlpha=s.z*.34*(.7+.3*sin(t+s.p));const r=s.z*1.7;x.fillRect(s.x,s.y,r,r)}x.globalAlpha=1;
  for(const m of arms){m.boost=max(0,m.boost-dt*.8);if(m.lit!=m.to){const v=(m.fast||1)*dt;m.lit=calmly?m.to:m.lit<m.to?min(m.to,m.lit+v):m.to;m.wait=m.wait.filter(w=>{if(m.lit>=w.at-.001){w.done();return false}return true})}bend(m,t+m.boost*2,calmly)}
  for(const k of[2,1,0,3])for(const m of arms)if(m.k==k)drawArm(x,m,t);
  // her head breathes
  const br=calmly?0:sin(t*.8)*.010,k=B/HS*(1+kick*.035),hy=calmly?0:sin(t*.55)*B*.008;x.setTransform(Q,0,0,Q,cx*Q,(cy+hy)*Q);const gl=(1.0+.08*sin(t*1.3)+eye.joy*.35)*(.35+.65*cl(eye.lid));
  x.globalAlpha=.55;x.drawImage(art.dark,-B*.85,-B*1.05,B*1.7,B*1.9);x.globalAlpha=1;x.drawImage(art.head,-HX*HS*k*(1+br),-HY*HS*k*(1-br*.7),HW*k*(1+br),HH*k*(1-br*.7));drawEye(x);
  x.globalCompositeOperation='lighter';x.globalAlpha=.30*gl;const R=B*.72;x.drawImage(art.amber,-R,-R,R*2,R*2);x.globalAlpha=1;x.globalCompositeOperation='source-over';
  effects(x,dt,calmly);
  arms.forEach((m,i)=>m.at.forEach((p,j)=>{const n=nodes[i*3+j];n.p=p;n.style.transform=`translate(${(p[0]+cx-ox).toFixed(1)}px,${(p[1]+cy-oy).toFixed(1)}px)`}));
  cost+=(performance.now()-t0-cost)*.05}
 const now=()=>performance.now()/1000;let ox=0,oy=0;

 // ---- gifts
 let sel=0,waking=new Set(),busy=0;
 const G=()=>{const g=get()||{};return{pearls:g.pearls|0,got:g.got||[],total:g.total||0}};
 const prev=g=>{const a=D.ARMS.find(a=>a.id==g.arm).n;return a[a.indexOf(g)-1]};
 const state=(g,s)=>s.got.includes(g.id)?'own':!D.giftOpen(s.got,g.id)?'shut':s.pearls>=g.cost?'can':'poor';
 const seen=g=>{const p=prev(g);return p&&waking.has(p.id)?'shut':state(g,G())},scrib=t=>t.replace(/[a-z0-9]/gi,(c,i)=>'nuoeramsi'[(i*7+c.charCodeAt(0))%9]);
 const SAY={own:'yours',shut:'locked',can:'you can take this',poor:'not enough pearls'};
 function draw(){const s=G();
  D.GIFTS.forEach((g,i)=>{const n=nodes[i],st=waking.has(g.id)?'wake':seen(g);const c=`kn ${st}${i==sel?' sel':''}`;if(n.className!=c)n.className=c;n.tabIndex=i==sel?0:-1;n.setAttribute('aria-pressed',i==sel);
   n.setAttribute('aria-label',`${st=='shut'?'A gift in the fog':g.name}, ${D.ARMS[i/3|0].name}, gift ${i%3+1} of 3, ${st=='shut'?SAY.shut:st=='own'||st=='wake'?SAY.own:num(g.cost)+', '+SAY[st]}`);
   const t=st=='own'?'<svg viewBox="0 0 20 20"><path d="M4 10.500L8.500 15L16.500 5.500"/></svg>':st=='shut'?pick('lock'):st=='wake'?'':`${g.cost}<i>${PEARL}</i>`,l=n.querySelector('.tag');if(l._t!==t)l.innerHTML=l._t=t});
  arms.forEach((m,i)=>{const k=D.ARMS[i].n.filter(g=>s.got.includes(g.id)&&!waking.has(g.id)).length,to=k==3?4:k;if(to!=m.to){m.to=to;m.fast=1.6}if(!on)m.lit=to});
  purse.querySelector('b').textContent=s.pearls;purse.querySelector('small').textContent=s.pearls==1?'pearl':'pearls';purse.title=`${num(s.total)} found in all`;
  const c=s.got.filter(id=>D.GIFTS.some(g=>g.id==id)).length;q('.kprog b').textContent=c==N?'All her gifts are yours':`${c} of ${N} gifts`;q('.kprog u').style.transform=`scaleX(${c/N})`;panel(s)}
 let shown='';
 function panel(s=G()){const g=D.GIFTS[sel],i=sel/3|0,a=D.ARMS[i],st=seen(g),p=prev(g),fg=st=='shut',key=[sel,st,s.pearls,s.got.length].join();if(key==shown)return;const fresh=shown.split(',')[0]!=sel;shown=key;
  const P=q('.kpanel');P.dataset.st=st;if(fresh){P.classList.remove('turn');void P.offsetWidth;P.classList.add('turn')}q('.kart span').innerHTML=pick(...(ICON[g.id]||[]),'pearl');q('.karm b').textContent=a.name;q('.karm i').innerHTML=a.n.map((x,j)=>`<u class="${s.got.includes(x.id)?'on':''}${j==sel%3?' me':''}"></u>`).join('');
  q('.kpanel h3').textContent=fg?scrib(g.name):g.name;q('.kwhat').textContent=fg?scrib(g.text):g.text;q('.ksay').textContent=fg?'Something is there. It is waiting for the one before it.':a.say;for(const e of[q('.kpanel h3'),q('.kwhat')])e.toggleAttribute('aria-hidden',fg);q('.kcost').innerHTML=fg?`<b class="kq">?</b><i>${PEARL}</i>`:st=='own'?'<small>Yours for every voyage</small>':`<b>${g.cost}</b><i>${PEARL}</i><small>${g.cost==1?'pearl':'pearls'}</small>`;
  const need=g.cost-s.pearls;take.textContent=st=='own'?'Yours':fg?(seen(p)=='shut'?'Lost in the fog':`Take ${p.name} first`):st=='can'?'Take the gift':`${need} more pearl${need==1?'':'s'}`;take.classList.toggle('long',st=='shut');take.setAttribute('aria-disabled',st!='can');take.classList.toggle('off',st!='can');
  if(fresh&&!still())q('.ktxt').animate([{opacity:0,translate:'0 6px'},{opacity:1,translate:'0'}],{duration:220,easing:'ease-out'})}
 function choose(i,focus){if(i!=sel){sel=i;snd('hover');draw();eye.idle=0}if(focus)nodes[i].focus({preventScroll:true})}
 function no(){snd('denied');eye.cross=1;eye.joy=0;const n=nodes[sel].firstChild;if(!still())for(const e of[n,take])e.animate([{translate:'0'},{translate:'-6px'},{translate:'6px'},{translate:'-3px'},{translate:'0'}],{duration:280})}
 function offer(){const g=D.GIFTS[sel],i=sel,s=G();if(state(g,s)!='can'||!buy(g.id))return no();
  const m=arms[i/3|0],calmly=still(),r=purse.querySelector('i').getBoundingClientRect(),born=visit;waking.add(g.id);snd('buy');draw();
  const pop=()=>{if(born!=visit)return;const n=nodes[i],p=n.p||[0,0];waking.delete(g.id);draw();n.classList.add('pop');setTimeout(()=>n.classList.remove('pop'),900);const nx=nodes[i+1];if(nx&&(i+1)%3){nx.classList.add('clear');setTimeout(()=>nx.classList.remove('clear'),1700)}if(!calmly){spark(cx+p[0],cy+p[1],34);rings.push({x:cx+p[0],y:cy+p[1],r:nd*1.7,t:0,d:.7,w:5,f:1,c:'#8ff0dc'})}
   const s=G(),all=D.GIFTS.every(x=>s.got.includes(x.id)),arm=D.ARMS[i/3|0].n.every(x=>s.got.includes(x.id)&&!waking.has(x.id));if(all&&!waking.size){snd('jackpot');eye.joy=1;if(!calmly)for(const n of nodes)spark(cx+n.p[0],cy+n.p[1],9,1,1)}else if(arm){snd('achievement');m.boost=1.4}else snd('sold')};
  const gulp=()=>{if(born!=visit)return;eye.joy=1;eye.cross=0;eye.bl=0;kick=calmly?0:1;if(!calmly){for(let k=0;k<9;k++)inks.push({a:k/9*TAU+rnd(.4),t:0,d:rnd(2.4,1.5),r:rnd(1.05,.6),o:rnd(.95,.5),v:rnd(1,-1),k:k%3});rings.push({x:cx,y:cy,r:B*1.5,t:0,d:1.1,w:9,f:.86,c:'#ffc65a'},{x:cx,y:cy,r:B*1.15,t:-.12,d:1.2,w:5,f:.86,c:'#b98ae0'});spark(cx,cy,26,1.2,1)}
   m.boost=max(m.boost,.9);const at=i%3+1;m.to=max(m.to,at==3?4:at);m.fast=1.35;if(calmly)pop();else m.wait.push({at,done:pop})};
  if(calmly)gulp();else for(let k=0;k<min(g.cost,5);k++)fly.push({x:r.left+r.width/2,y:r.top+r.height/2,t:-k*.11,d:.75,b:rnd(60,-60),done:k==min(g.cost,5)-1?gulp:()=>{kick=max(kick,.3)}})}
 // the next node that way, near the line of travel
 function step(dx,dy){const p=nodes[sel].p||[0,0];let b=-1,bs=1e9;nodes.forEach((n,i)=>{if(i==sel||!n.p)return;const x=n.p[0]-p[0],y=n.p[1]-p[1],f=x*dx+y*dy,o=abs(x*dy)+abs(y*dx);if(f<8||o>f*2.4)return;const s=(f+o*1.7)*((i/3|0)==(sel/3|0)?.55:1);if(s<bs){bs=s;b=i}});if(b>=0)choose(b,true)}
 nodes.forEach((n,i)=>{n.onclick=e=>{const was=n._was;n._was=false;if(e.detail&&was)return offer();if(i!=sel||!e.detail)snd('click');choose(i)};n.onpointerdown=()=>{n._was=sel==i};n.onfocus=()=>choose(i)});
 take.onclick=offer;q('.kmore').onclick=()=>{snd('click');pearls&&pearls()};q('.kclose').onclick=q('.kx').onclick=()=>close();
 // ---- the wedges the gulpers swallowed. She sells each back for a while, then keeps it
 function stall(){const l=lost?lost():[],p=G().pearls,b=q('.klost');b.hidden=!l.length;b.innerHTML=l.length?`<b class="klh">Swallowed.<br>She has it now.</b>`+l.map((x,i)=>{const w=D.WD[x.w.t],c=D.lostPrice(x),wait=D.LOSTREADY-x.n,ok=wait<=0,can=ok&&p>=c;
   return `<button data-i="${i}" class="${ok?can?'can':'poor':'wait'}" ${can?'':'aria-disabled="true"'}><i class="klm q${w.r}">${ART.icon(x.w.t)}<em>${'★'.repeat(x.w.l)}</em></i><span><b>${w.name}</b></span><u style="--p:${(ok?(D.LOSTGONE-x.n)/(D.LOSTGONE-D.LOSTREADY):x.n/D.LOSTREADY).toFixed(3)}"></u><small>${ok?`Gone in ${D.LOSTGONE-x.n} spins`:`She sells in ${wait} spin${wait>1?'s':''}`}</small><strong>${c}<i>${PEARL}</i></strong></button>`}).join(''):'';
  for(const e of b.querySelectorAll('button'))e.onclick=()=>{if(!buyBack(+e.dataset.i))no()}}
 el.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;moved=now()});
 el.addEventListener('pointerdown',e=>{mx=e.clientX;my=e.clientY;moved=now();if(hypot((mx-cx)/(.27*B),(my-cy)/(.22*B))<1&&!e.target.closest('button')){eye.bl=1;kick=max(kick,.25)}}); // do not poke her
 // the panel is as tall as its longest gift, so choosing another never shifts anything
 const roomy=()=>{const P=q('.kpanel'),L=['h3','.kwhat','.ksay','.karm b'].map(s=>P.querySelector(s));let m=0;P.style.minHeight='';take.classList.add('long');for(const a of D.ARMS)a.n.forEach((g,i)=>{[g.name,g.text,a.say,a.name].forEach((t,j)=>L[j].textContent=t);take.textContent=i?`Take ${a.n[i-1].name} first`:'Take the gift';q('.kcost').innerHTML=`<b>${g.cost}</b><i>${PEARL}</i>`;m=max(m,P.offsetHeight)});P.style.minHeight=m+'px';shown='';if(on)panel()};
 const place=()=>{el.classList.toggle('kside',innerWidth/innerHeight>1.12&&innerWidth>=620);el.classList.toggle('kphone',innerWidth<620);el.classList.toggle('kgrid',innerWidth<620||innerHeight<=480);roomy();layout();const r=sea.getBoundingClientRect();ox=r.left;oy=r.top;arms.forEach(m=>m.wait=[])};
 let visit=0;
 function open(){finish();visit++;waking.clear();fly.length=bits.length=inks.length=rings.length=0;const s=G(),f=k=>D.GIFTS.findIndex(g=>state(g,s)==k);el.classList.toggle('still',still());sel=max(0,f('can')>=0?f('can'):f('poor'));shown='';q('.kx').innerHTML=document.getElementById('bx').innerHTML;stall();place();on=true;draw();if(!still())arms.forEach(m=>{m.lit=0;m.fast=2.2});else arms.forEach(m=>m.lit=m.to);
  eye.open=eye.lid=0;eye.joy=eye.cross=0;eye.blink=3;eye.bl=0;moved=-9;cancelAnimationFrame(raf);last=performance.now();paint(0);raf=requestAnimationFrame(frame);setTimeout(()=>{if(on)nodes[sel].focus({preventScroll:true})},30)}
 function stop(){on=false;visit++;cancelAnimationFrame(raf);fx.width=fx.height=1;W=0}
 const resize=()=>{if(!on)return;const w=arms.map(m=>[m.lit,m.to,m.wait,m.boost]);place();arms.forEach((m,i)=>[m.lit,m.to,m.wait,m.boost]=w[i])};
 function key(c){if(!on)return false;const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[c];if(d){step(...d);return true}
  if(c=='Enter'||c=='NumpadEnter'){const f=document.activeElement;if(f==take||f&&f.closest('.kclose,.kx,.klost'))return false;offer();return true}return false} // a focused button already answers Enter itself
 return{open,stop,draw,key,el,get cost(){return cost},frame:paint}}

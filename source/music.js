// ---------- music ----------
// Adaptive score for a drowned dance band: a slow habanera in D minor that tightens as the haul grows. API: start(scene) stop(fade) scene(name) intensity(0..1) duck(amount,sec) streak(n)
function createMusic(bus){
  'use strict';
  const ac=bus.ac, SR=ac.sampleRate||44100, LOOK=.35;
  const hz=m=>440*Math.pow(2,(m-69)/12), clamp=(x,a,b)=>x<a?a:x>b?b:x, num=(x,d)=>Number.isFinite(+x)?+x:d;
  let seed=(Math.random()*4294967296)>>>0;
  const R=()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const chance=p=>R()<p, hum=a=>(R()+R()-1)*a;

  // ---------- harmony: root (bass midi), rootless voicing pitch classes, third, fifth ----------
  const CH={
    Dm6:[38,[5,9,11,4],3,7], Dm9:[38,[5,0,4,9],3,7], Bb9:[34,[2,8,0,4],4,7], BbM:[34,[2,9,0,5],4,7],
    Em:[40,[7,10,2,4],3,6], A7:[33,[1,7,10,4],4,7], Gm:[31,[10,5,9,2],3,7], Eb9:[39,[7,1,5,10],4,7],
    C13:[36,[4,10,2,9],4,7], FM:[41,[9,4,7,0],4,7], DM:[38,[6,9,1,4],4,7],
    dim:[38,[5,8,11,2],3,6], Neap:[38,[7,10,2,3],5,8]
  };
  const HA='Dm9|Dm6|Gm|Dm9|Bb9|Gm|';
  const FORM={
    V:'Dm6|Dm9|Bb9|A7', A1:HA+'A7|A7', A2:HA+'A7|Dm6', B:'Gm|Dm9|Eb9|Dm6|Gm|C13|FM|A7',
    E:'Dm9|Gm|BbM|A7|Dm9|Gm|Em A7|DM', R:'DM|Gm|DM|DM', D:'dim|dim|Neap|dim'
  };
  for(const k in FORM)FORM[k]=FORM[k].split('|').map(b=>b.split(' '));

  // ---------- composed melodies: [beat, midi, beats] over 8 bars ----------
  const headA=[[0,74,1.5],[1.5,73,.5],[2,74,1],[3,69,1],[4,65,2.6],[8,70,1.5],[9.5,69,.5],[10,67,1],[11,70,1],[12,69,2.6],
    [16,65,1],[17,68,1],[18,70,1],[19,74,1],[20,79,1.5],[21.5,77,.5],[22,74,1],[23,70,1]];
  const altA=[[0,62,.5],[.5,65,.5],[1,69,1],[2,74,1.8],[4,71,1],[5,69,.5],[5.5,65,2],[8,67,.5],[8.5,70,.5],[9,74,1],[10,79,1.8],[12,77,1],[13,76,.5],[13.5,74,2],
    [16,70,1.5],[17.5,68,.5],[18,65,1.7],[20,67,.5],[20.5,70,.5],[21,74,1],[22,77,1.7]];
  const MEL={
    main:{A1:headA.concat([[24,73,1.5],[25.5,76,.5],[26,79,1.8],[28,76,1],[29,73,2]]),
      A2:headA.concat([[24,73,1.5],[25.5,70,.5],[26,67,1],[27,64,1],[28,62,3.4]]),
      B:[[.5,70,.5],[1,74,1],[2,79,1.5],[3.5,77,.5],[4,77,1],[5,74,.5],[5.5,69,2],[8.5,70,.5],[9,75,1],[10,79,1],[11,75,1],[12,74,2.8],
        [16.5,74,.5],[17,70,1],[18,67,1],[19,70,1],[20,76,1.5],[21.5,74,.5],[22,72,1],[23,70,1],[24,69,1.5],[25.5,72,.5],[26,77,1.8],[28,76,1],[29,73,1],[30,70,1],[31,69,.9]],
      E:[[0,74,1.5],[1.5,73,.5],[2,74,1],[3,69,1],[4,70,3],[8,74,1.5],[9.5,72,.5],[10,70,1],[11,65,1],[12,64,3],[16,74,1],[17,77,1],[18,81,2],
        [20,79,1.5],[21.5,77,.5],[22,74,1],[23,70,1],[24,67,1.5],[25.5,70,.5],[26,69,1],[27,73,1],[28,74,1],[29,78,1],[30,81,2]],
      D:[[8,74,1.5],[9.5,75,.5],[10,74,1],[11,68,2]],V:[],R:[]},
    alt:{A1:altA.concat([[24,76,1],[25,73,.5],[25.5,70,.5],[26,69,1.7],[28,67,1.5],[29.5,64,1.5]]),
      A2:altA.concat([[24,76,1],[25,73,.5],[25.5,70,.5],[26,69,1],[27,64,1],[28,62,3]])}
  };
  MEL.alt.B=MEL.main.B; MEL.alt.E=MEL.main.E; MEL.alt.D=MEL.main.D; MEL.alt.V=MEL.alt.R=[];

  // arrangement book: lead, melody, drums 0-2, bass, comp, pad, answering box
  const a=(lead,mel,dr,bass,comp,pad,ans)=>({lead,mel,dr,bass,comp,pad,ans});
  const BOOK=[
    [a('box','main',0,'hab','pizz',1,0),a('ther','main',1,'hab','sust',1,1),a('keys','main',1,'hab','pizz',1,0),a('tpt','main',2,'hab','stab',0,1)],
    [a('ther','alt',1,'hab','pizz',0,0),a('keys','alt',1,'hab','sust',1,1),a('ther','main',2,'walk','stab',0,0),a('tpt','main',2,'hab','stab',1,0)],
    [a('keys','alt',0,'pizz','',1,0),a('box','main',1,'hab','pizz',1,0),a('tpt','main',1,'hab','sust',0,1),a('ther','alt',2,'walk','stab',1,0)],
    [a('tpt','main',1,'hab','pizz',0,1),a('ther','alt',2,'hab','sust',1,0),a('','main',2,'walk','stab',0,1),a('keys','main',1,'hab','pizz',1,1)]
  ];
  const REST=a('','main',0,'','sust',1,0);
  const FIX={title:a('box','main',0,'ped','',1,0),deal:a('box','alt',0,'pizz','',1,0),frenzy:a('tpt','alt',3,'walk','hot',1,0),
    defy:a('box','main',0,'drone','trem',0,0),finale:a('organ','main',4,'ped','organ',1,0),end:a('box','main',0,'','',1,0)};
  const ORDER={title:['A1','V','A2','V','B','V'],deal:['A1','B','A2'],defy:['D'],finale:['A1','B','A2'],end:['E','R']};
  // part levels per scene
  const PARTS={bass:.12,drums:.05,keys:.14,lead:.13,box:.38,pad:.45,trem:.12,brass:.10,clock:0,organ:.14};
  const L=(bass,drums,keys,lead,box,pad,trem,brass,clock,organ,crackle)=>({bass,drums,keys,lead,box,pad,trem,brass,clock,organ,crackle});
  const MIX={title:L(.7,0,.6,.5,1,.9,0,0,0,0,1),play:L(1,1,1,1,.8,.8,.7,.8,.5,0,.75),deal:L(1,.7,.9,.7,.6,.7,.8,.4,.8,0,.6),
    frenzy:L(1.05,1.25,.9,1.1,.5,.5,.8,1,.4,0,.3),defy:L(.9,1,.3,.4,.6,.6,1,.3,1,0,.6),finale:L(1,1.1,.3,.8,.6,.8,.8,1,.5,1,.8),end:L(.5,0,.4,.3,1,1,0,0,0,0,1)};
  const BPM={title:60,deal:62,frenzy:168,defy:84,finale:78,end:54};

  // ---------- one-time graph ----------
  let built=false,out,wetOut,duckD,duckW,parts={},crackle,crackleSrc,wetIn,W={},noiseBuf,rideBuf,vib,persistent=[];
  const G=v=>{const g=ac.createGain();g.gain.value=v;return g};
  const F=(type,f,q,gain)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;if(gain!=null)b.gain.value=gain;return b};
  const wave=h=>{const im=new Float32Array(h.length+1),re=new Float32Array(h.length+1);h.forEach((v,i)=>{im[i+1]=v});return ac.createPeriodicWave(re,im)};
  const lfo=(f,amt,param)=>{const o=ac.createOscillator(),g=G(amt);o.frequency.value=f;o.connect(g);if(param)g.connect(param);o.start();persistent.push(o);return g};
  const buf=(sec,fn)=>{const n=Math.floor(sec*SR),b=ac.createBuffer(1,n,SR),d=b.getChannelData(0);fn(d,n);return b};
  function build(){
    built=true;
    W.bass=wave([1,.55,.3,.16,.1,.06,.03]); W.rhodes=wave([1,.16,.05,.1,0,.02,.04]); W.piano=wave([1,.5,.35,.22,.14,.1,.07,.04]);
    W.tpt=wave([.55,.8,1,.85,.7,.5,.4,.28,.2,.13,.08]); W.ther=wave([1,.22,.09,.03]); W.str=wave([1,.5,.34,.25,.2,.16,.13,.11,.1,.08]);
    W.box=wave([1,.02,.12,.3,.02,.05]); W.organ=wave([1,.8,.5,.55,0,.35,0,.3]);
    noiseBuf=buf(2,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1});
    rideBuf=buf(1.1,d=>{const p=[3170,4210,5130,6270,7430,8890].map(f=>f*6.2832/SR);
      for(let i=0;i<d.length;i++){const t=i/SR;let s=(Math.random()*2-1)*.5*Math.exp(-t*30);for(const w of p)s+=Math.sin(i*w)*.13*Math.exp(-t*4.5);d[i]=s*Math.min(1,i/40)*Math.min(1,(d.length-i)/2000)}});
    const crBuf=buf(9,(d,n)=>{let b=0;for(let i=0;i<n;i++){b=b*.97+(Math.random()*2-1)*.03;d[i]=b*.06}
      for(let k=0;k<110;k++){const p=Math.floor(Math.random()*(n-300)),v=Math.pow(Math.random(),4)*.7+.04,w=6+Math.random()*40;for(let i=0;i<w*5;i++)d[p+i]+=(Math.random()*2-1)*v*Math.exp(-i/w)}
      for(let i=0;i<400;i++){const k=i/400;d[i]*=k;d[n-1-i]*=k}});
    // dry: parts > wow/flutter delay > soft saturator (hard ceiling .34) > duck > fade > bus.music
    const sum=G(1),tape=ac.createDelay(.1),sat=ac.createWaveShaper(),hp=F('highpass',32,.6),c=new Float32Array(1025);
    for(let i=0;i<1025;i++)c[i]=.34*Math.tanh((i/512-1)/.34);
    sat.curve=c; tape.delayTime.value=.02; lfo(.43,.0011,tape.delayTime); lfo(5.7,.00004,tape.delayTime);
    duckD=G(1);duckW=G(1);out=G(0);wetOut=G(0);wetIn=G(1);
    sum.connect(tape);tape.connect(hp);hp.connect(sat);sat.connect(duckD);duckD.connect(out);out.connect(bus.music);
    wetIn.connect(duckW);duckW.connect(wetOut);if(bus.verb)wetOut.connect(bus.verb);
    for(const k in PARTS){
      const g=G(0),s=G(PARTS[k]);let i=G(1);parts[k]={in:i,g};
      if(k==='bass'){const e=F('peaking',105,1.1,4),e2=F('peaking',620,1.6,3);i.connect(e);e.connect(e2);e2.connect(g)}
      else if(k==='keys'){const t=G(.84);lfo(4.6,.15,t.gain);i.connect(t);t.connect(g)}
      else if(k==='trem'){const t=G(.6);lfo(9.3,.4,t.gain);i.connect(t);t.connect(g)}
      else if(k==='lead'){const m=F('peaking',1450,1.8,8);i.connect(m);m.connect(g)}
      else if(k==='pad'){const m=F('peaking',650,2,5),lp=F('lowpass',1500,.5);i.connect(m);m.connect(lp);lp.connect(g)}
      else i.connect(g);
      g.connect(sum);g.connect(s);s.connect(wetIn);
    }
    vib=lfo(5.2,1,null);
    crackle=G(0);const cf=F('bandpass',2300,.35);crackleSrc=ac.createBufferSource();crackleSrc.buffer=crBuf;crackleSrc.loop=true;
    crackleSrc.connect(cf);cf.connect(crackle);crackle.connect(sum);crackleSrc.start();
  }

  // ---------- voices ----------
  let voices=[],nodes=0;
  const MAXN=120;
  function reg(src,all,end){for(const s of src)s.stop(end);voices.push({src,all,end});nodes+=all.length}
  function free(v){for(const n of v.all){try{n.disconnect()}catch(e){}}nodes-=v.all.length}
  function reap(){const n=ac.currentTime;voices=voices.filter(v=>v.end+.05<n?(free(v),false):true)}
  function killAll(){for(const v of voices){for(const s of v.src){try{s.stop()}catch(e){}}free(v)}voices=[]}
  const room=n=>nodes+n<=MAXN;
  const safe=t=>Math.max(t,ac.currentTime+.004);
  function osc(w,m,t,end,det){const o=ac.createOscillator();o.setPeriodicWave(w);o.frequency.setValueAtTime(hz(m),t);const b0=bend(t),b1=bend(end);o.detune.setValueAtTime(b0+(det||0),t);if(b0!==b1)o.detune.linearRampToValueAtTime(b1+(det||0),end);o.start(t);return o}
  function pluck(p,t,v,at,dec){p.setValueAtTime(0,t);p.linearRampToValueAtTime(v,t+at);p.exponentialRampToValueAtTime(Math.max(1e-5,v*.001),t+at+dec);p.linearRampToValueAtTime(0,t+at+dec+.02);return t+at+dec+.04}
  function hold(p,t,v,at,dur,rel){at=Math.min(at,dur*.6);const h=Math.max(dur,at+.01);p.setValueAtTime(0,t);p.linearRampToValueAtTime(v,t+at);p.setValueAtTime(v,t+h);p.linearRampToValueAtTime(0,t+h+rel);return t+h+rel+.02}

  function bass(m,t,v,dec,pizz){if(!room(3))return;t=safe(t);const g=G(0),f=F('lowpass',900,1.2),o=osc(W.bass,m,t,t+dec);
    f.frequency.setValueAtTime(pizz?1900:1300,t);f.frequency.exponentialRampToValueAtTime(230,t+Math.min(.35,dec));
    const e=pluck(g.gain,t,v*.17,.009,dec);o.connect(f);f.connect(g);g.connect(parts.bass.in);reg([o],[o,f,g],e)}
  function keys(m,t,v,dur,piano){if(!room(2))return;t=safe(t);const g=G(0),o=osc(piano?W.piano:W.rhodes,m,t,t+dur);
    const e=pluck(g.gain,t,v*(piano?.036:.05),.006,dur);o.connect(g);g.connect(parts.keys.in);reg([o],[o,g],e)}
  function box(m,t,v){if(!room(4))return;t=safe(t);const d=clamp(2.6-(m-72)*.04,1.1,2.8),g=G(0),o=osc(W.box,m,t,t+d,hum(5)),g2=G(0),o2=osc(W.ther,m+29,t,t+.16);
    const e=pluck(g.gain,t,v*.055,.003,d);pluck(g2.gain,t,v*.012,.002,.12);o.connect(g);o2.connect(g2);g.connect(parts.box.in);g2.connect(parts.box.in);reg([o,o2],[o,g,o2,g2],e)}
  let lastLead=0;
  function lead(kind,m,t,dur,v){if(!room(4))return;t=safe(t);const th=kind==='ther',o=osc(th?W.ther:W.tpt,m,t,t+dur+.15),g=G(0),vg=G(0),f=F('lowpass',th?2600:1500,.8);
    if(th&&lastLead&&Math.abs(lastLead-m)<13){o.frequency.setValueAtTime(hz(lastLead),t);o.frequency.exponentialRampToValueAtTime(hz(m),t+.13)}
    else if(!th){o.frequency.setValueAtTime(hz(m-.6),t);o.frequency.exponentialRampToValueAtTime(hz(m),t+.07);f.frequency.setValueAtTime(700,t);f.frequency.linearRampToValueAtTime(1300+900*v,t+.09)}
    lastLead=m;vg.gain.setValueAtTime(0,t);vg.gain.linearRampToValueAtTime(th?26:4,t+Math.min(.25,dur*.5));vg.gain.linearRampToValueAtTime(th?32:17,t+Math.max(.3,dur));
    vib.connect(vg);vg.connect(o.detune);const e=hold(g.gain,t,v*(th?.05:.042),th?.09:.035,dur,th?.16:.09);o.connect(f);f.connect(g);g.connect(parts.lead.in);reg([o],[o,f,g,vg],e)}
  // one filter+env, n oscillators: pad / tremolo / brass / organ
  function block(part,w,ms,t,dur,v,at,rel,f0,f1,spread){if(!room(ms.length*(spread?2:1)+2))return;t=safe(t);const g=G(0),f=F('lowpass',f0,.7),src=[];
    f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+Math.max(.05,dur*.5));
    const e=hold(g.gain,t,v/Math.sqrt(ms.length*(spread?2:1)),at,dur,rel);
    for(const m of ms)for(const d of spread?[-spread,spread]:[hum(4)]){const o=osc(w,m,t,e,d);o.connect(f);src.push(o)}
    f.connect(g);g.connect(parts[part].in);reg(src,src.concat(f,g),e)}
  function hit(t,type,f,q,v,at,dec,part){if(!room(3))return;t=safe(t);const s=ac.createBufferSource(),b=F(type,f,q),g=G(0);s.buffer=noiseBuf;s.loop=true;
    const e=pluck(g.gain,t,v,at,dec);s.connect(b);b.connect(g);g.connect(parts[part||'drums'].in);s.start(t,R()*1.8);reg([s],[s,b,g],e)}
  function thump(t,f0,f1,v,dec,part){if(!room(2))return;t=safe(t);const o=ac.createOscillator(),g=G(0);o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+Math.min(.12,dec));
    const e=pluck(g.gain,t,v,.006,dec);o.connect(g);g.connect(parts[part||'drums'].in);o.start(t);reg([o],[o,g],e)}
  function ride(t,v){if(!room(2))return;t=safe(t);const s=ac.createBufferSource(),g=G(v*.05);s.buffer=rideBuf;s.playbackRate.value=1+hum(.015);s.connect(g);g.connect(parts.drums.in);s.start(t);reg([s],[s,g],t+1.05)}
  const kick=(t,v)=>thump(t,95,46,v*.13,.2),brush=(t,v)=>hit(t,'bandpass',2100,.6,v*.06,.006,.14),swirl=(t,d,v)=>hit(t,'bandpass',3400,.7,v*.016,d*.45,d*.6),
    tom=(t,f,v)=>thump(t,f*1.3,f,v*.11,.32),tick=(t,v,hi)=>hit(t,'bandpass',hi?3600:2500,9,v*.16,.001,.045,'clock');
  function bell(t,m,v){if(!room(4))return;t=safe(t);const g=G(0),s=[0,12,15.2].map(d=>osc(W.ther,m+d,t,t+4));const e=pluck(g.gain,t,v*.03,.004,4);s.forEach(o=>o.connect(g));g.connect(parts.organ.in);reg(s,s.concat(g),e)}

  // ---------- state ----------
  let running=false,timer=0,stopAt=0,cur='',pend='',inten=0,strk=0,next=0,bt=0,unit=0,playUnit=0,sec='V',arr=REST,mel=[],finT=0,lastTick=0,voicing=[56,60,64,69],musGain=-1,fadeTo=0;
  function bend(t){if(cur!=='finale')return 0;const x=clamp((t-finT)/34,0,1);return -900*x*x-Math.sin((t-finT)*1.7)*18*x}
  function bpm(){if(cur==='play')return 88+16*inten;if(cur==='finale')return 82-36*clamp((next-finT)/34,0,1);return BPM[cur]}
  const swing=x=>{const i=Math.floor(x),f=x-i,s=cur==='frenzy'?.61:cur==='deal'||cur==='defy'||cur==='finale'?.5:.545;return i+(f<.5?f/.5*s:s+(f-.5)/.5*(1-s))};
  const chord=(s,b)=>{const bars=FORM[s],c=bars[(b>>2)%bars.length];return CH[c[c.length>1&&b%4>=2?1:0]]};
  // least-motion voice leading over all 24 assignments
  const PERM=[];(function p(x,r){if(!r.length)PERM.push(x);r.forEach((v,i)=>p(x.concat(v),r.filter((_,j)=>j!==i)))})([],[0,1,2,3]);
  function voice(c){let best=null,bs=1e9;for(const p of PERM){let s=0;const v=voicing.map((o,i)=>{const pc=c[1][p[i]];let m=o+((pc-o)%12+12)%12;if(m-o>6)m-=12;while(m<52)m+=12;while(m>73)m-=12;s+=Math.abs(m-o);return m}).sort((x,y)=>x-y);
      for(let i=1;i<4;i++){const d=v[i]-v[i-1];if(d===0)s+=40;if(d===1)s+=i===1?6:2;if(d>9)s+=4}if(s<bs){bs=s;best=v}}return voicing=best}
  const near=(c,m)=>{let b=m,d=99;for(const pc of c[1])for(let o=48;o<96;o+=12){const x=o+pc;if(x!==m&&Math.abs(x-m)<d){d=Math.abs(x-m);b=x}}return b};

  function vary(src,s,amt){ // composed line -> phrased performance; motif contour always survives
    const r=[];for(const n0 of src){let [b,m,d]=n0;
      if(b%4===0&&d>=1&&d<2&&chance(amt*.3)){b+=.5;d-=.5}
      if(d>=2.5&&chance(amt*.75)){const c=chord(s,Math.floor(b+2)),x=near(c,m+3),y=near(c,x+2);r.push([b,m,1.4,0]);r.push([b+2,x,.5,0]);r.push([b+2.5,y,.9,0]);continue}
      if(d>=1&&chance(amt*.2)){r.push([b,m+1,.25,0]);r.push([b+.25,m,d-.25,0]);continue}
      r.push([b,m,d,chance(amt*.3)?1:0])}
    return r}

  function enter(){ // set up section for current unit
    bt=0;
    if(cur==='play'||cur==='frenzy'){
      const pos=((unit%5)+5)%5,ch=Math.floor(unit/5);sec=['V','A1','A2','B','A2'][pos];
      if(cur==='frenzy'){arr=Object.assign({},FIX.frenzy);if(pos===3)arr.lead=ch%2?'keys':'ther';if(pos===0)arr.lead=''}
      else if(pos===0)arr=ch===0?Object.assign({},REST,{bass:'ped',comp:''}):Object.assign({},REST,{comp:ch%2?'sust':'',bass:ch%2?'':'ped'});
      else{arr=Object.assign({},BOOK[ch%4][pos-1]);
        if(ch>3&&arr.lead&&chance(.45))arr.lead=['tpt','ther','keys','box'].filter(x=>x!==arr.lead)[Math.floor(R()*3)];
        if(inten>.35&&arr.dr===1&&pos>2)arr.dr=2;if(inten>.5&&arr.bass==='two')arr.bass='walk';if(inten>.6&&pos!==1)arr.pad=1}
      mel=vary(MEL[arr.mel][sec],sec,ch===0?(pos===4?.4:.1):.65);playUnit=unit;
    }else{
      const o=ORDER[cur];sec=o[unit%o.length];arr=Object.assign({},FIX[cur]);
      if(cur==='deal'&&unit%2)arr.mel='main';if(cur==='deal'&&unit%4===3)arr.lead='';
      mel=vary(MEL[arr.mel][sec],sec,cur==='title'?.25:cur==='end'&&unit>1?.3:0)}
  }
  function apply(name,t){
    const was=cur;pend='';if(name===was)return;cur=name;if(name==='finale')finT=t;lastLead=0;
    const m=MIX[name];for(const k in parts)parts[k].g.gain.setTargetAtTime(m[k],t,name==='defy'||name==='frenzy'?.12:.35);
    crackle.gain.setTargetAtTime(m.crackle*.11,t,.8);
    const jazz=x=>x==='play'||x==='frenzy';
    if(jazz(name)&&jazz(was)){const k=bt;enter();bt=k}
    else{unit=jazz(name)?(was?(playUnit%5?playUnit:playUnit+1):0):0;enter()}
    if(name==='frenzy'){hit(t,'highpass',5200,.5,.07,.004,1.3);kick(t,1.3);block('brass',W.tpt,[50,57,62,68],t,.5,.05,.02,.2,700,2600)}
    if(name==='finale'){thump(t,70,30,.22,1.4);bell(t,50,1.3)}
    if(name==='defy')hit(t,'lowpass',500,.7,.08,.3,1.2);
  }

  function beat(t){
    const spb=60/bpm(),b=bt,q=b%4,c=chord(sec,b),nc=chord(sec,Math.min(b+1,FORM[sec].length*4-1)),bars=FORM[sec].length,last=b>=bars*4-4;
    const at=x=>t+(swing(b+x)-b)*spb,changed=q===0||(q===2&&FORM[sec][b>>2].length>1),v=()=>.88+hum(.14),j=()=>hum(.011);
    const vc=changed?voice(c):voicing, clen=(FORM[sec][b>>2].length>1?2:4)*spb;
    // melody
    for(const n of mel){if(n[0]<b||n[0]>=b+1)continue;const x=at(n[0]-b)+.012+j(),d=n[2]*spb*.93,acc=n[0]%4===0?1.1:.95,k=arr.lead;
      if(k==='tpt'||k==='ther'){lead(k,n[1],x,d,v()*acc);if(cur==='frenzy'&&k==='tpt'&&n[2]>=1)block('brass',W.tpt,[n[1]-5],x,Math.min(d,.5),.022,.02,.1,900,1800)}
      else if(k==='box'){const e=cur==='defy'?0:12;box(n[1]+e,x,v()*acc);if(n[0]%8===0&&chance(.5))box(n[1]+e-12,x+.03,.5)}
      else if(k==='keys'){keys(n[1]+12,x,v()*1.05,Math.max(.7,d*1.4),true);if(n[2]>=1)keys(n[1],x,.65,d*1.2,true)}
      else if(k==='organ'){block('organ',W.organ,[n[1],n[1]+12],x,d,.045,.03,.12,1600,2400);if(b>=16)block('brass',W.tpt,[n[1]-12],x,d,.035,.04,.1,600,1700)}
    }
    // music-box answers in the gaps left by long notes: head motif transposed to the chord
    if(arr.ans&&(b===6||b===14||b===30))[0,.5,1,1.5].forEach((o,i)=>{const m=near(c,79-i*3);box(m,at(0)+swing(o)*spb+j(),.6-i*.07)});
    // comping
    const strum=(x,vel,dur,pn,n)=>vc.slice(4-(n||4)).forEach((m,i)=>keys(m,x+i*.011+Math.abs(j()),vel*v(),dur,pn));
    if(arr.comp==='sust'){if(changed)strum(at(0),.72,clen*1.05);else if(q===3&&chance(.22))strum(at(.5),.38,spb*1.2,false,3)}
    else if(arr.comp==='stab'){if(q===0)strum(at(0),.6,spb*1.1,true);if(q===1)strum(at(.5),.68,spb*.8,true);if(q===3&&chance(.4))strum(at(.5),.45,spb*.7,true,3)}
    else if(arr.comp==='hot'){if(q%2)strum(at(0),.75,.3,true,3);if((q===1||q===3)&&chance(.3))strum(at(.5),.6,.22,true,3);
      const riff=(b>>2)%4;if(riff===1&&(q===0||q===1)||riff===3&&q>=1)block('brass',W.tpt,vc.slice(1),at(q===1?.5:0),.13,.055*v(),.012,.09,800,3000)}
    else if(arr.comp==='pizz'){if(q===1||q===3)vc.slice(2).forEach((m,i)=>bass(m,at(q===3?.5:0)+i*.012,.3*v(),.2,true))}
    else if(arr.comp==='organ'&&changed)block('organ',W.organ,[c[0]+12].concat(vc.slice(0,3)),t,clen*.96,.06,.05,.25,900,2000);
    else if(arr.comp==='trem'&&q===0){const up=Math.min(8,unit*2+(b>>2));block('trem',W.str,[50+up,56+up,62+up,68+up],t,spb*3.9,.075,.2,.35,1300,2600)}
    // bass
    const hi=c[0]<33?c[0]+12:c[0],third=hi+c[2],fifth=hi+c[3]>45?hi+c[3]-12:hi+c[3];
    if(arr.bass==='two'){if(changed)bass(c[0],at(0)+j(),v(),clen*.5);else if(q===2)bass(fifth,at(0)+j(),.8*v(),spb*1.6);else if(q===3&&chance(.35))bass(nc[0]+(chance(.5)?1:-1),at(.5),.55,spb*.5)}
    else if(arr.bass==='walk'){const nr=chord(sec,(b+1)%(bars*4))[0];let m;if(changed)m=hi;else if(q===3||FORM[sec][b>>2].length>1)m=nr+(chance(.6)?1:-1);else if(q===1)m=chance(.6)?third:fifth;else m=chance(.6)?fifth:hi+12>47?third:hi+12;
      bass(m,at(0)+j(),(q%2?.95:.86)*v(),spb*.92);if(chance(.12))bass(m,at(.5),.4,spb*.3)}
    else if(arr.bass==='pizz'){if(q===0||q===2)bass(q?fifth:hi,at(0)+j(),.8*v(),.4,true);if(q===2)bass(third,at(.5),.5*v(),.3,true)}
    else if(arr.bass==='hab'){if(q!==1)bass(q===0?c[0]:q===2?fifth:hi,at(0),(q?.75:1)*v(),q?.35:.7,q>0);else bass(hi,at(.5),.7*v(),.3,true)}
    else if(arr.bass==='ped'){if(q===0)bass(cur==='finale'?c[0]-(c[0]>38?12:0):c[0],t,cur==='finale'?1.2:.75,spb*3.4)}
    else if(arr.bass==='drone'&&q===0)block('bass',W.str,[38,38.1],t,spb*3.95,.06,.3,.3,160,240);
    // strings / choir pad: open spacing, guide tones on top
    if(arr.pad&&changed){const p=[c[0]+12,vc[0],vc[2]];block('pad',W.str,p,t,clen,(cur==='title'||cur==='end'?.055:.04)*(1+inten*.25),clen*.35,Math.min(1.4,clen*.5),500,1100,7)}
    if(cur==='play'&&inten>.6&&changed&&arr!==REST&&(unit&1))block('trem',W.str,[vc[3]+12],t,clen*.95,.022*inten,.3,.4,1400,2200,5);
    if(cur==='play'&&inten>.8&&last&&q===0&&unit%5)block('brass',W.tpt,vc.slice(0,3),t,spb*3.5,.035,spb*2.5,.3,400,1900);
    // drums
    const D=arr.dr,lift=.85+inten*.3;
    if(D===1||D===2){swirl(t,spb,v());if(q%2)brush(at(0)+j(),.75*lift*v());if(q%2===0)kick(at(0)+j(),(q?.5:.75)*lift);if(D===2){ride(at(0)+j(),.75*lift*v());if(q%2)ride(at(.5)+j(),.5*lift*v())}else if(q===3&&chance(.3))brush(at(.5),.35);
      if(last&&q>=2&&chance(.8))for(let i=0;i<3;i++)if(chance(.75))(chance(.5)?brush(t+i*spb/3,.35+i*.12):tom(t+i*spb/3,140-i*18-(q-2)*20,.4+i*.12))}
    if(D===3){kick(at(0),.85);ride(at(0)+j()*.5,v());if(q%2){ride(at(.5),.7*v());brush(at(0),1.25*v())}if(chance(.28))brush(at(.5),.45);
      if(last){tom(at(0),165-q*22,.9);tom(at(.5),150-q*22,.7)}}
    if(D===4){if(q===0){thump(t,80,38,.2,.7);if((b>>2)%2===0)bell(t,50,1)}if(q===2)tom(t,62,1);if(last)for(let i=0;i<3;i++)tom(t+i*spb/3,60,.35+i*.15+q*.08)}
    if(cur==='defy'){const s=1+.35*Math.min(1,unit/3);thump(t,68,40,.24*s,.2);thump(t+.27,60,36,.16*s,.18);tick(t,.8,1);tick(t+spb/2,.55)}
    if(cur==='deal'){if(q===0)tom(t,58,.8);if(q===3)brush(t,.35);if(q%2===0)tick(t,.4,q===0);if(q===0&&(b>>2)%4===3)block('trem',W.str,[vc[3],vc[3]+6],t,spb*3.6,.03,spb*2,.4,900,2400)}
    if(cur==='title'&&last&&q===0&&sec==='V')box(81,t,.4);
    if(cur==='end'&&sec==='R'&&b===4){box(78,t,.5);box(81,t+spb,.42);box(86,t+spb*2,.34)}
    // streak colour: a climbing, trembling pedal, then a clock under it
    if(strk>=2&&(cur==='play'||cur==='frenzy')){const n=Math.min(10,strk);if(b%2===0)block('trem',W.str,n>5?[68+n,74+n]:[68+n],t,spb*2,.012+.0035*n,Math.min(.3,spb*.5),.3,1200,1800+n*160);if(n>=5&&cur==='play'){tick(t,.3+n*.05,1);if(n>=8)tick(t+spb/2,.4)}}
    bt++;if(bt>=bars*4){unit++;enter()}
    return spb;
  }

  function level(v,tc){fadeTo=v;const n=ac.currentTime;out.gain.setTargetAtTime(v,n,tc);musGain=bus.music.gain?bus.music.gain.value:1;wetOut.gain.setTargetAtTime(v*musGain,n,tc)}
  function pump(){
    const now=ac.currentTime;reap();
    if(stopAt){if(now>=stopAt){finish();return}}
    if(ac.state&&ac.state!=='running')return;
    // reverb send follows the music volume fader
    const mg=bus.music.gain?bus.music.gain.value:1;if(!stopAt&&Math.abs(mg-musGain)>.01){musGain=mg;wetOut.gain.setTargetAtTime(fadeTo*mg,now,.08)}
    const hidden=typeof document!=='undefined'&&document.hidden;
    if(next<now-.02)next=now+.06; // late (throttled tab): drop the gap, keep musical position
    let guard=0;while(next<now+(hidden?1.6:LOOK)&&guard++<12){
      if(pend){const p=pend,bar=bt%4===0;
        const ok=!cur||p==='defy'||p==='finale'||p==='end'||cur==='defy'||cur==='title'||cur==='finale'||bar||(p==='frenzy'&&bt%2===0);if(ok)apply(p,safe(next))}
      next+=beat(next)}
  }
  function finish(){clearInterval(timer);timer=0;running=false;stopAt=0;cur=pend='';killAll();for(const k in parts){const p=parts[k].g.gain;p.cancelScheduledValues(0);p.setValueAtTime(0,ac.currentTime)}}
  const valid=n=>Object.prototype.hasOwnProperty.call(MIX,n);

  const music={
    start(name){
      name=valid(name)?name:'play';if(!built)build();
      if(running){const s=stopAt;stopAt=0;if(s)level(1,.3);music.scene(name);return music}
      running=true;stopAt=0;cur='';pend=name;unit=playUnit=0;next=ac.currentTime+.12;voicing=[56,60,64,69];
      level(1,.4);clearInterval(timer);timer=setInterval(pump,50);pump();return music},
    stop(sec){if(!running)return music;sec=clamp(num(sec,1.5),.05,20);level(0,sec/4);stopAt=ac.currentTime+sec*1.25;return music},
    scene(name){if(!valid(name))return music;if(!running)return music.start(name);pend=name===cur?'':name;return music},
    intensity(x){inten=clamp(num(x,0),0,1);return music},
    streak(n){strk=clamp(Math.floor(num(n,0)),0,20);return music},
    duck(amount,sec){if(!built)return music;const k=1-clamp(num(amount,.6),0,1),d=clamp(num(sec,.6),.05,20),n=ac.currentTime;
      for(const g of [duckD,duckW]){g.gain.cancelScheduledValues(n);g.gain.setTargetAtTime(k,n,.025);g.gain.setTargetAtTime(1,n+d,.22)}return music},
    get current(){return pend||cur},get playing(){return running&&!stopAt},
    _debug:()=>({nodes,voices:voices.length,scene:cur,section:sec,unit,beat:bt})
  };
  return music;
}


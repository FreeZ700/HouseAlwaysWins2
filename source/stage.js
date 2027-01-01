// ---------- visual ----------
/* House Always Wins II: 3D stage. Defines exactly one global: createStage(canvas) */
function createStage(canvas){
'use strict';
const T3=THREE,V3=T3.Vector3,Q4=T3.Quaternion,PI=Math.PI,rnd=a=>(Math.random()-.5)*a,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const damp=(a,b,k,dt)=>mix(a,b,1-Math.exp(-k*dt));
const C=(h,k=1)=>new T3.Color(h).convertSRGBToLinear().multiplyScalar(k);
const R=new T3.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
R.outputEncoding=T3.LinearEncoding;R.toneMapping=T3.NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
const gl2=R.capabilities.isWebGL2,hasDepth=gl2||!!R.extensions.get('WEBGL_depth_texture'),ANI=Math.min(8,R.capabilities.getMaxAnisotropy());
const scene=new T3.Scene();scene.background=C(0x020a10);scene.fog=new T3.FogExp2(C(0x06242e).getHex(),.045);
const cam=new T3.PerspectiveCamera(50,1,.1,120),mcam=new T3.PerspectiveCamera(50,1,.1,120);cam.layers.enable(1);
const TY=1,TZ=1.5,DS=.74,DH=DS/2;
const uT={value:0},uRise={value:0},uFin={value:0},uEye={value:0},uTier={value:0},uFall={value:0},uHell={value:0},uFrz={value:0};
const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+3.1));}
float vn(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(h21(mod(i,w)),h21(mod(i+vec2(1,0),w)),f.x),mix(h21(mod(i+vec2(0,1),w)),h21(mod(i+vec2(1,1),w)),f.x),f.y);}
float fbm(vec2 p,float w){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(p,w);p*=2.;w*=2.;a*=.5;p+=vec2(17.,9.);}return s;}
vec2 wor(vec2 p,float w){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h22(mod(i+g,w));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}
`;
// ---------- fullscreen helpers
const fsCam=new T3.OrthographicCamera(-1,1,1,-1,0,1),fsGeo=new T3.BufferGeometry();
fsGeo.setAttribute('position',new T3.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
const fsMesh=new T3.Mesh(fsGeo),fsScene=new T3.Scene();fsMesh.frustumCulled=false;fsScene.add(fsMesh);
const pass=(frag,uniforms,extra={})=>new T3.ShaderMaterial(Object.assign({uniforms,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;\n'+frag},extra));
function blit(mat,target){fsMesh.material=mat;R.setRenderTarget(target);R.render(fsScene,fsCam)}
function bake(s,body,u={},srgb=true){const t=new T3.WebGLRenderTarget(s,s,{generateMipmaps:true,minFilter:T3.LinearMipmapLinearFilter,depthBuffer:false});
 t.texture.wrapS=t.texture.wrapT=T3.RepeatWrapping;t.texture.anisotropy=ANI;if(srgb)t.texture.encoding=T3.sRGBEncoding;
 const m=pass(NOISE+body,u,{blending:T3.NoBlending});blit(m,t);R.setRenderTarget(null);m.dispose();return t.texture}
function canvasTex(w,h,draw,lin){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new T3.CanvasTexture(c);t.anisotropy=ANI;if(!lin)t.encoding=T3.sRGBEncoding;t.redraw=f=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);f(x,w,h);t.needsUpdate=true};return t}
const PF=(x,d,c)=>{x.fillStyle=c;x.fill(new Path2D(d))},dot=(x,a,b,r,c)=>{x.beginPath();x.arc(a,b,r,0,7);x.fillStyle=c;x.fill()},ring2=(x,a,b,r,w,c)=>{x.beginPath();x.arc(a,b,r,0,7);x.lineWidth=w;x.strokeStyle=c;x.stroke()};
const gild=(x,h=600)=>{const g=x.createLinearGradient(0,0,512,h);['#7b5a22','#ffe6a0','#a37a30','#f3d27a','#6b4e1c'].forEach((c,i)=>g.addColorStop(i/4,c));return g};
const spots={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};

// ---------- baked procedural textures
const noiseT=bake(512,`void main(){vec2 w=wor(v*8.,8.);gl_FragColor=vec4(fbm(v*4.,4.),fbm(v*8.+3.,8.),smoothstep(.0,.09,w.y-w.x),fbm(v*32.,32.));}`,{},false);
const marbleT=bake(1024,`
vec4 slab(vec2 p,float red){float a=fbm(p*4.,64.),b=fbm(p*6.+a*3.,64.);float vein=pow(1.-abs(2.*fbm(p*3.+b*1.6,64.)-.97),15.);float fine=pow(1.-abs(2.*fbm(p*9.+a*2.,64.)-.97),22.);
 vec3 base=mix(vec3(.035,.055,.065),vec3(.03,.20,.21),red)*(.55+b*1.1);vec3 c=mix(base,mix(vec3(.45,.55,.52),vec3(.55,.78,.68),red),clamp(vein*.55+fine*.25,0.,.8));
 return vec4(c,.16+.35*b*b+vein*.1);}
void main(){vec2 g=v*2.,i=floor(g),f=fract(g);float ch=mod(i.x+i.y,2.);vec4 c=slab(v+i*3.7+.3,ch);
 vec2 d=abs(f-.5);float e=max(d.x,d.y),dia=d.x+d.y;float gold=smoothstep(.482,.487,e)+smoothstep(.010,.004,abs(dia-.36))*ch+smoothstep(.13,.125,dia)*(1.-ch);
 float n=fbm(v*24.,24.);c=mix(c,vec4(vec3(.66,.46,.17)*(.55+n*.8),.22+n*.25),clamp(gold,0.,1.));c.rgb*=.75+.4*fbm(v*5.,5.);gl_FragColor=c;}`);
const damC=canvasTex(512,512,(x,W)=>{x.fillStyle='#000';x.fillRect(0,0,W,W);
 const motif=(cx,cy)=>{for(const s of[1,-1]){x.save();x.translate(cx,cy);x.scale(s,1);x.fillStyle='#fff';
  [['M0 -118C26 -92 34 -70 6 -44C18 -66 10 -84 0 -92Z'],['M4 -40C40 -70 78 -58 84 -26C64 -44 40 -38 26 -18C50 -28 66 -14 62 6C48 -10 26 -8 6 6Z'],['M4 14C30 2 58 18 52 46C42 28 24 28 14 44C30 44 36 58 26 74C20 60 8 58 2 66Z'],['M0 72C16 80 18 100 0 122Z'],['M92 -30C104 -20 100 -4 88 -2C96 -12 94 -20 92 -30Z']].forEach(p=>x.fill(new Path2D(p[0])));
  x.strokeStyle='#999';x.lineWidth=5;x.stroke(new Path2D('M0 -150C70 -120 120 -60 122 0C120 60 70 120 0 150'));x.restore()}dot(x,cx,cy+2,9,'#000');dot(x,cx,cy-20,7,'#fff')};
 [[128,128],[384,384],[384,-128],[384,128+256],[128,640],[-128,384],[640,128],[128,128]].forEach(p=>motif(...p));},true);
const damT=bake(1024,`uniform sampler2D m;void main(){float k=texture2D(m,v*2.).r,k2=texture2D(m,v*2.+vec2(.004,-.004)).r;float n=fbm(v*6.,6.),f=fbm(v*vec2(40.,40.),40.);float g=smoothstep(.45,.75,fbm(v*3.+7.,3.));
 vec3 c=mix(vec3(.05,.17,.20),vec3(.30,.38,.27),k)*(.72+.5*f);c+=(k2-k)*.10;c*=mix(1.,.42,g)*(.75+.5*n);gl_FragColor=vec4(c,k*(1.-g*.7));}`,{m:{value:damC}});
const brassT=bake(512,`void main(){float b=fbm(v*vec2(6.,120.),240.),t=smoothstep(.45,.72,fbm(v*5.,5.));vec3 c=mix(vec3(.95,.74,.38),vec3(.16,.42,.36),t*.62)*(.8+.35*b);gl_FragColor=vec4(c,.24+.3*t+.2*b);}`);

const uSea={value:new V3(1,1,1)},shaftU={value:new V3(.25,.85,.82)};
// ---------- environment map
const env=(()=>{const s=new T3.Scene(),b=(w,h,d,c,k,x,y,z)=>{const m=new T3.Mesh(new T3.BoxGeometry(w,h,d),new T3.MeshBasicMaterial({color:C(c,k),side:T3.DoubleSide}));m.position.set(x,y,z);s.add(m)};
 b(20,12,20,0x0c3440,.9,0,2,0);b(20,.1,20,0x04141a,1,0,-3,0);b(5,.1,5,0xffd9a0,9,0,7,2);b(.6,7,.1,0x50ffe0,6,-6,2,-9);b(.6,7,.1,0x50ffe0,6,6,2,-9);b(.1,5,1.4,0x30c0ff,5,-9,1.5,3);b(.1,5,1.4,0xffc080,7,9,1.5,3);b(7,.5,.1,0xffe6b8,7,0,4,9);b(3,2.5,.1,0x2090a0,3,0,3,-9);
 for(let i=0;i<9;i++)b(.35,.35,.35,0xffe0a0,22,Math.cos(i*.7)*4,4.6+i%2,Math.sin(i*.7)*4);
 const p=new T3.PMREMGenerator(R),t=p.fromScene(s,.02).texture;p.dispose();return t})();
scene.environment=env;

// ---------- materials
const std=o=>new T3.MeshStandardMaterial(Object.assign({envMapIntensity:.55},o));
const roughA=(m,extra)=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*texture2D(map,vUv).a;diffuseColor.a=1.;');if(extra)extra(s)};return m};
const brass=roughA(std({map:brassT,color:C(0xffe2a8),metalness:1,envMapIntensity:1.15}));
const velvet=std({color:C(0x0c4a52),roughness:.95,envMapIntensity:.15,side:T3.DoubleSide});
const fuzz=(m,col,k)=>{m.onBeforeCompile=s=>{s.uniforms.nT={value:noiseT};s.uniforms.fz={value:C(col,k)};
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 oP;').replace('#include <begin_vertex>','#include <begin_vertex>\noP=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 oP;uniform sampler2D nT;uniform vec3 fz;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat fn=texture2D(nT,oP.xy*vec2(1.7,.5)).a;diffuseColor.rgb*=.6+.8*fn;float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.5);totalEmissiveRadiance+=fz*fr*(.5+fn);')};return m};
fuzz(velvet,0x2fb0b0,.13);
const bone=std({color:C(0xe6d3ab),roughness:.42}),black=std({color:C(0x0c0709),roughness:.28,metalness:.3,envMapIntensity:.9});
const add=(g,m,x=0,y=0,z=0,p=scene,o={})=>{const e=new T3.Mesh(g,m);e.position.set(x,y,z);e.receiveShadow=true;e.castShadow=!!o.cast;if(o.main)e.layers.set(1);p.add(e);return e};
const cyl=(a,b,h,n=24,...r)=>new T3.CylinderGeometry(a,b,h,n,1,...r),box=(w,h,d)=>new T3.BoxGeometry(w,h,d);
const uvs=(g,a,b)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*a,u.getY(i)*b);return g};
function tube(pts,rf,seg=24,rad=10){const c=new T3.CatmullRomCurve3(pts.map(p=>new V3(...p))),f=c.computeFrenetFrames(seg),P=[],U=[],I=[],v=new V3();
 for(let i=0;i<=seg;i++){const t=i/seg,o=c.getPointAt(t),r=Math.max(.0005,rf(t));for(let j=0;j<=rad;j++){const a=j/rad*2*PI;v.copy(o).addScaledVector(f.normals[i],Math.cos(a)*r).addScaledVector(f.binormals[i],Math.sin(a)*r);P.push(v.x,v.y,v.z);U.push(j/rad,t*3);if(i<seg&&j<rad){const q=i*(rad+1)+j;I.push(q,q+1,q+rad+1,q+1,q+rad+2,q+rad+1)}}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('uv',new T3.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}

// ---------- water light, shared by every surface
const CAUS=`float caus(vec2 p,float t){vec2 q=p*.55;float a=texture2D(nT,q*.35+vec2(t*.013,t*.009)).r,b=texture2D(nT,q*.35-vec2(t*.011,-t*.014)+.4).r;return pow(1.-abs(a-b)*3.2,9.)*.9;}`;
const reflU={value:null},reflM={value:new T3.Matrix4()},reflK={value:0},waterK={value:1};
const wet=(m,plane)=>s=>{Object.assign(s.uniforms,{uT,uRise,wK:waterK,nT:{value:noiseT}});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 wP;').replace('#include <begin_vertex>','#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wP;uniform float uT,uRise,wK;uniform sampler2D nT;'+CAUS)
 .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=diffuseColor.rgb*vec3(.35,1.,.92)*caus(${plane},uT)*(.55+uRise*1.3)*wK;`)};
// ---------- floor: ballroom marble under a foot of black water
const floor=(()=>{const g=uvs(new T3.PlaneGeometry(26,26,1,1),8,8);g.rotateX(-PI/2);
 const m=roughA(std({map:marbleT,metalness:.1,envMapIntensity:.35}),s=>{Object.assign(s.uniforms,{uT,uRise,uFrz,wK:waterK,nT:{value:noiseT},tR:reflU,mR:reflM,kR:reflK});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 mR;varying vec4 vR;varying vec3 wP;').replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;vR=mR*vec4(wP,1.);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uT,uRise,uFrz,kR,wK;uniform sampler2D nT,tR;varying vec4 vR;varying vec3 wP;'+CAUS)
   .replace('#include <emissivemap_fragment>','diffuseColor.rgb*=mix(vec3(1.),vec3(.38,.75,.78),wK);totalEmissiveRadiance+=diffuseColor.rgb*vec3(.4,1.,.9)*caus(wP.xz,uT)*(.7+uRise*1.5+uFrz)*wK;')
   .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`vec2 rp=(texture2D(nT,wP.xz*.16+vec2(uT*.02,uT*.013)).rg+texture2D(nT,wP.xz*.31-vec2(uT*.017,-uT*.022)).gr-.96)*(1.+uFrz*2.5);
    vec3 V=normalize(vViewPosition);float fr=.08+.85*pow(1.-clamp(dot(V,normal),0.,1.),3.);vec2 ru=vR.xy/vR.w+rp*vec2(.05,.10);
    vec3 rf=(texture2D(tR,ru).rgb*2.+texture2D(tR,ru+vec2(.003,.006)).rgb+texture2D(tR,ru+vec2(-.003,.009)).rgb)/4.;float gl=pow(max(0.,rp.x*rp.y*30.),2.);
    outgoingLight+=min(rf,vec3(4.))*fr*kR+vec3(.02,.09,.10)*fr+vec3(.5,1.,.95)*gl*.02*(1.+uRise*3.);gl_FragColor=vec4(outgoingLight,1.);`)});
 const e=new T3.Mesh(g,m);e.receiveShadow=true;scene.add(e);return e})();
// ---------- room
const wallM=roughA(std({map:damT,metalness:0,envMapIntensity:.25}),wet(0,'vec2(wP.x+wP.z,wP.y)'));
const woodM=roughA(std({map:brassT,color:C(0x0f3038),roughness:1,envMapIntensity:.6}),wet(0,'vec2(wP.x+wP.z,wP.y)'));
const back=new T3.Group(),left=new T3.Group(),right=new T3.Group();scene.add(back,left,right);
const PR=3.05,PY=3.75;// the great porthole
// ocean seen through the glass. uRise lifts the ship out of the dark, uFin runs the finale
const seaFrag=`varying vec2 u;varying vec3 w;uniform float uT,uRise,uFin,uEye,uFrz,uOff;uniform vec3 uSea;uniform sampler2D nT;
float fish(vec2 p){float b=length(p*vec2(1.,2.3))-.10;vec2 t=p-vec2(-.13,0.);float tl=max(abs(t.y)-(.0-t.x)*.75-.01,-t.x-.08);tl=max(tl,t.x-.0);return min(b,tl);}
void main(){vec2 p=(u*2.-1.)*${'3.05'};float lit=uRise+uFin*.4;
 vec3 deep=vec3(.008,.050,.072),mid=vec3(.020,.17,.20),sun=vec3(.06,.42,.46);float h=clamp(p.y/6.+.5,0.,1.);
 vec3 c=mix(deep,mix(mid,sun,smoothstep(.25,1.,lit)),smoothstep(0.,1.,h*.8+lit*.35));c*=1.15+lit*.7;
 float ray=texture2D(nT,vec2(p.x*.05+p.y*.018+uT*.004+uOff,uT*.006)).r*texture2D(nT,vec2(p.x*.11+p.y*.03-uT*.006,.3)).g;c+=vec3(.22,.75,.72)*pow(ray*2.2,3.)*smoothstep(-.4,1.,h)*(.24+lit*.7);
 float m=texture2D(nT,p*.09+vec2(uT*.006,0.)).r;c*=.7+m*.7;
 for(int i=0;i<5;i++){float f=float(i),s=1.+f*.35,dir=mod(f,2.)<1.?1.:-1.;vec2 q=p*s;q.x=mod(q.x*dir+uT*(.12+.05*f)+f*3.7,9.)-4.5;q.y+=1.6-f*.85+sin(uT*.5+f*2.)*.15+sin(q.x*3.-uT*5.)*.012;float d=min(fish(q),min(fish(q-vec2(.42,.17)),fish(q-vec2(.36,-.2))));c=mix(c,deep*.8,smoothstep(.02,0.,d)*.75);}
 for(int i=0;i<3;i++){float f=float(i);vec2 k=p-vec2(-2.6+f*2.55+uOff*2.,-3.4);float sw=sin(k.y*1.2+uT*.6+f)*.13*k.y*.4;float wd=.05+.05*abs(sin(k.y*7.+f));float d=abs(k.x-sw)-wd*smoothstep(4.2,0.,k.y);c=mix(c,deep*.5,smoothstep(.03,0.,d)*step(0.,k.y)*step(k.y,4.2)*.9);}
 for(int i=0;i<2;i++){vec2 q=p*(3.+float(i)*3.);q.y-=uT*(.3+.2*float(i));vec2 id=floor(q);float r=h21(id);vec2 o=vec2(r,h21(id+7.))*.7+.15;float d=length(fract(q)-o);c+=vec3(.25,.8,.75)*smoothstep(.06,.0,d)*step(.72,r)*.35;}
 c*=uSea;
 // something very large, looking in
 if(uEye>.001){vec2 q=(p-vec2(sin(uT*.23)*.3,.35+uEye*.1))/vec2(1.75,1.2);float r=length(q);vec2 lk=vec2(sin(uT*.7)*.16,-.12);float ir=length((q-lk)*vec2(1.,.72));float a=texture2D(nT,vec2(atan(q.y-lk.y,q.x-lk.x)*.5,ir*.4)).r;
  vec3 e=mix(vec3(1.5,.72,.10),vec3(.30,.10,.02),smoothstep(.15,.62,ir+a*.12));e*=smoothstep(.055,.11,abs(q.x-lk.x)*1.1+pow(abs(q.y-lk.y),2.)*.22);e+=vec3(1.2)*smoothstep(.09,.0,length(q-lk-vec2(-.2,.28)));
  float lid=smoothstep(1.,.93,r)*smoothstep(0.,.06,uEye*1.05-abs(q.y)*.9);c=mix(c,vec3(.008,.022,.028),smoothstep(1.55,1.05,r)*uEye);c=mix(c,e,lid*smoothstep(.62,.5,ir)*uEye+lid*uEye*.25);}
 // finale: the sun that is not the sun
 if(uFin>.001){vec2 q=p-vec2(0.,mix(3.2,.55,smoothstep(0.,1.4,uFin)));float r=length(q);float g=smoothstep(0.,.7,uFin);c+=vec3(1.,.93,.62)*g*(exp(-r*1.25)*2.2+smoothstep(.62,.52,r)*7.);
  float j=smoothstep(1.55,3.,uFin);if(j>0.){float gap=mix(3.6,.62,j*j);float n=texture2D(nT,p*.3).r*.12;
   for(int s=0;s<2;s++){float sg=s==0?1.:-1.;float yy=sg*(p.y-.45)+n;float x=p.x*1.35+(s==0?0.:.5);float ft=abs(fract(x)-.5)*2.;float id=floor(x);float len=(.75+.75*h21(vec2(id,float(s)+3.)))*(1.-abs(p.x)*.10);float edge=gap-abs(p.x)*abs(p.x)*.10;
    float tooth=step(edge-len*(1.-ft)*1.15,yy);float gum=smoothstep(edge-.02,edge+.10,yy);vec3 tc=mix(vec3(.75,.78,.62),vec3(.10,.14,.13),smoothstep(0.,1.,(yy-edge+len)/len*.8))*(.35+1.2*exp(-r*.55));c=mix(c,tc*(.55+.45*ft),tooth);c=mix(c,vec3(.018,.030,.034)*(1.+2.*exp(-r*.6)),gum);}}
  c*=1.-smoothstep(3.,3.4,uFin);}
 float e=smoothstep(1.,.9,length(u*2.-1.));gl_FragColor=vec4(c*(.35+.65*e),1.);}`;
const seaMat=off=>new T3.ShaderMaterial({uniforms:{uT,uRise,uFin,uEye,uFrz,uSea,uOff:{value:off},nT:{value:noiseT}},vertexShader:'varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',fragmentShader:NOISE+seaFrag});
{// back wall with the porthole cut out
 const W=17,s=new T3.Shape();s.moveTo(-W/2,0);s.lineTo(W/2,0);s.lineTo(W/2,9);s.lineTo(-W/2,9);s.closePath();const h=new T3.Path();h.absarc(0,PY,PR,0,PI*2,true);s.holes.push(h);
 const g=new T3.ShapeGeometry(s,72),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)/3.4,p.getY(i)/3.4);add(g,wallM,0,0,0,back);
 add(new T3.PlaneGeometry(PR*2.02,PR*2.02),seaMat(0),0,PY,-.35,back);
 add(new T3.TorusGeometry(PR+.12,.24,14,110),brass,0,PY,.08,back);add(new T3.TorusGeometry(PR+.42,.06,8,110),brass,0,PY,.08,back);add(new T3.TorusGeometry(PR-.16,.045,8,110),brass,0,PY,.02,back);
 for(let i=0;i<28;i++){const a=i/28*2*PI;add(new T3.SphereGeometry(.075,10,8),brass,Math.cos(a)*(PR+.12),PY+Math.sin(a)*(PR+.12),.30,back)}
 for(let i=0;i<24;i++){const a=i/24*2*PI,L=i%2?.55:.95;const r=add(box(.05,L,.05),brass,Math.cos(a)*(PR+.55+L/2),PY+Math.sin(a)*(PR+.55+L/2),.06,back,{main:1});r.rotation.z=a-PI/2;add(new T3.OctahedronGeometry(.06),brass,Math.cos(a)*(PR+.6+L),PY+Math.sin(a)*(PR+.6+L),.07,back,{main:1})}
 for(const x of[-5.9,5.9]){add(box(4.6,1.35,.12),woodM,x,.675,.05,back);add(box(4.6,.07,.2),brass,x,1.38,.08,back)}add(box(W,.4,.45),woodM,0,8,.1,back);add(box(W,.07,.5),brass,0,7.76,.12,back)}
back.position.z=-3.6;
function side(g,s){add(uvs(new T3.PlaneGeometry(16,9),16/3.4,9/3.4),wallM,0,4.5,0,g);add(box(16,1.35,.12),woodM,0,.675,.05,g);add(box(16,.07,.2),brass,0,1.38,.08,g);
 for(const x of[-4.6,-1.2,2.2]){add(new T3.CircleGeometry(1.05,48),seaMat(.37*x+s),x,3.7,.05,g);add(new T3.TorusGeometry(1.1,.13,12,56),brass,x,3.7,.08,g);add(new T3.TorusGeometry(1.3,.03,6,56),brass,x,3.7,.05,g,{main:1});for(let i=0;i<12;i++){const a=i*PI/6;add(new T3.SphereGeometry(.045,8,6),brass,x+Math.cos(a)*1.1,3.7+Math.sin(a)*1.1,.2,g,{main:1})}}}
side(left,1);side(right,-1);left.position.set(-7.2,0,3);left.rotation.y=PI/2;right.position.set(7.2,0,3);right.rotation.y=-PI/2;
for(const s of[-1,1]){// fluted pillars and drifting drapes
 for(let i=0;i<9;i++){const a=i/9*2*PI;add(cyl(.075,.075,7.4,8),i%3?woodM:brass,s*4.75+Math.cos(a)*.24,3.9,-2.7+Math.sin(a)*.24)}[.62,.5,.4].forEach((w,i)=>{add(cyl(w,w,.16,28),brass,s*4.75,7.4-i*.17,-2.7);add(cyl(w,w,.16,28),brass,s*4.75,.1+i*.17,-2.7)});}
const drapeU={uT,uFrz};const drapeM=velvet.clone();drapeM.onBeforeCompile=(f=>s=>{f(s);Object.assign(s.uniforms,drapeU);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uFrz;').replace('oP=position;','oP=position;float sw=clamp((3.2-position.y)/6.5,0.,1.);transformed.x+=sin(uT*.55+position.y*.7)*.28*sw*(1.+uFrz);transformed.z+=cos(uT*.45+position.y*.9+position.x)*.22*sw*(1.+uFrz);')})(velvet.onBeforeCompile);
for(const s of[-1,1]){const g=new T3.PlaneGeometry(1.9,6.6,90,30),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i);a.setZ(i,Math.sin(x*9+Math.sin(y*.7)*.5)*.15+Math.sin(x*21)*.05);a.setX(i,x*(1-.10*Math.sin((y+3.3)*.5)))}g.computeVertexNormals();add(g,drapeM,s*5.9,4.6,-2.9)}
// coral and barnacle clusters where wall meets water
{const cm=std({roughness:.7}),n=150,m=new T3.InstancedMesh(new T3.ConeGeometry(.05,.42,6),cm,n),d=new T3.Object3D(),cs=[0xd0485a,0xe08048,0xa04a90,0x2f9a90];let q=0;[[-4.75,-2.2],[4.75,-2.2],[-6.2,-1.2],[6.3,-1],[-3.2,-3],[3.2,-3]].forEach(([x,z],k)=>{for(let i=0;i<25;i++){const a=Math.random()*6.283,r=Math.random()*.6;d.position.set(x+Math.cos(a)*r,.12+Math.random()*.25,z+Math.sin(a)*r);d.rotation.set(Math.sin(a)*r*1.3,a,-Math.cos(a)*r*1.3);d.scale.setScalar(.6+Math.random()*1.3);d.updateMatrix();m.setMatrixAt(q,d.matrix);m.setColorAt(q++,C(cs[(k+(i%5==0?1:0))%4]))}});scene.add(m)}
// drowned fortune: heaps of coins either side of the wheel
{const n=520,m=new T3.InstancedMesh(cyl(.085,.085,.02,18),std({color:C(0xffcf5a),metalness:1,roughness:.28,envMapIntensity:1.5}),n),d=new T3.Object3D();for(let i=0;i<n;i++){const s=i%2?1:-1,a=Math.random()*6.283,r=Math.pow(Math.random(),.7)*1.35,h=Math.max(0,.62*(1-r/1.35));d.position.set(s*3.15+Math.cos(a)*r,.02+h*Math.random()*1.02+.02,-.1+Math.sin(a)*r*.8);d.rotation.set(rnd(1.3)*(h+.2),a,rnd(1.3)*(h+.2));d.updateMatrix();m.setMatrixAt(i,d.matrix)}m.castShadow=m.receiveShadow=true;scene.add(m)}
// ---------- jellyfish chandeliers
const jellies=[];const jellyU={uT,uFrz};
const jellyM=k=>new T3.ShaderMaterial({uniforms:{...jellyU,k:{value:k},col:{value:C([0x46ffe0,0xff70c8,0x7ab8ff][k%3])}},transparent:true,depthWrite:false,side:T3.DoubleSide,blending:T3.AdditiveBlending,
 vertexShader:'uniform float uT,k;varying vec3 n,vv;varying float y;void main(){vec3 p=position;y=uv.y;float b=sin(uT*1.6+k*2.);p.xz*=1.+.10*b*(1.-y);p.y+=.05*b*(1.-y);vec4 q=modelViewMatrix*vec4(p,1.);vv=-q.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*q;}',
 fragmentShader:'varying vec3 n,vv;varying float y;uniform vec3 col;uniform float uT,k,uFrz;void main(){float f=1.-abs(dot(normalize(n),normalize(vv)));float s=.6+.4*sin(uT*1.6+k*2.);gl_FragColor=vec4(col*(pow(f,2.)*1.5+.14+smoothstep(.12,.0,y)*1.1)*(.8+.5*s+uFrz),1.);}'});
const tentM=k=>new T3.ShaderMaterial({uniforms:{...jellyU,k:{value:k},col:{value:C([0x46ffe0,0xff70c8,0x7ab8ff][k%3])}},transparent:true,depthWrite:false,side:T3.DoubleSide,blending:T3.AdditiveBlending,vertexShader:'uniform float uT,k,uFrz;varying float y;void main(){y=uv.y;vec3 p=position;float d=1.-y;p.x+=sin(uT*1.3+d*5.+p.z*9.+k)*.16*d;p.z+=cos(uT*1.1+d*4.+p.x*7.)*.13*d;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying float y;uniform vec3 col;void main(){gl_FragColor=vec4(col*pow(y,1.4)*.7,1.);}'});
[[-3.1,5.5,-1.5,.62],[3.2,5.9,-1.7,.55],[-4.9,4.6,.9,.42],[5.0,4.9,.6,.45],[-1.9,6.5,-2.2,.36],[1.7,6.7,-2.3,.3]].forEach(([x,y,z,r],k)=>{const g=new T3.Group();g.position.set(x,y,z);g.base=[x,y,z,k];const b=new T3.SphereGeometry(r,40,20,0,PI*2,0,PI*.56);const m=new T3.Mesh(b,jellyM(k));m.renderOrder=6;g.add(m);const inner=new T3.Mesh(new T3.SphereGeometry(r*.5,24,12,0,PI*2,0,PI*.6),jellyM(k+1));inner.position.y=r*.2;inner.renderOrder=6;g.add(inner);
 const P=[],U=[],I=[];for(let i=0;i<11;i++){const a=i/11*2*PI,rr=r*(.35+.5*(i%3)/2),L=r*(2.2+(i*7%5)*.35);for(let j=0;j<=14;j++){const t=j/14,wd=.016*(1-t*.8);P.push(Math.cos(a)*rr-wd,-t*L,Math.sin(a)*rr,Math.cos(a)*rr+wd,-t*L,Math.sin(a)*rr);U.push(0,1-t,1,1-t);if(j<14){const q=i*30+j*2;I.push(q,q+1,q+2,q+1,q+3,q+2)}}}const tg=new T3.BufferGeometry();tg.setAttribute('position',new T3.Float32BufferAttribute(P,3));tg.setAttribute('uv',new T3.Float32BufferAttribute(U,2));tg.setIndex(I);const tm=new T3.Mesh(tg,tentM(k));tm.renderOrder=6;tm.frustumCulled=false;g.add(tm);scene.add(g);jellies.push(g)});

// ---------- the wheel
const WY=2.42,WZ=.75,RW=1.78,hubP=new V3(0,WY,WZ+.15),SEG=PI/6;
const rig=new T3.Group();rig.position.set(0,WY,WZ);scene.add(rig);const wheel=new T3.Group();rig.add(wheel);
const FACE=2048,faceC=canvasTex(FACE,FACE,x=>{x.fillStyle='#04141a';x.fillRect(0,0,FACE,FACE)}),faceMR=canvasTex(1024,1024,x=>{x.fillStyle='#000';x.fillRect(0,0,1024,1024)},true);
// wedge look: [inner, outer] colours
const WCOL={gulper:['#0a1c0c','#3c5c1c'],coin:['#5a3410','#8a5a1c'],silver:['#1c4256','#3a7a92'],gold:['#8a5208','#d89a24'],pearl:['#241c3a','#5a4a86'],coral:['#4a0c1c','#a83040'],jelly:['#3a1048','#8a3a90'],rum:['#0c3a30','#1f7a5c'],hook:['#1c2c34','#4a6470'],shell:['#4a1a40','#b0508c'],lantern:['#5a2a04','#c86a14'],chest:['#3a2008','#7a4a1a'],compass:['#0c2c44','#1f5a86'],siren:['#04403c','#12968a'],mirror:['#1c3a4a','#5a94a8'],bell:['#4a3404','#a07818'],keg:['#3a1408','#8a3a14'],figure:['#2c3a10','#6a8a2a'],crab:['#4a1c08','#b8542a'],nautilus:['#3a1c04','#c88a3a'],crown:['#4a0c3a','#a02878'],trident:['#032a4a','#1a8ad0'],galleon:['#0a3a30','#3ac09a'],heart:['#4a0410','#d82a3a'],sun:['#1a0626','#8a2ab0'],egg:['#3a0a2a','#d8508a'],moon:['#1a2a5a','#5a78c0'],urchin:['#1c1230','#5a4a86'],starfish:['#4a1c08','#b8642e'],turtle:['#0c3020','#3a7a4a'],sponge:['#4a3a08','#a8862a'],eel:['#04303a','#1a8a9a'],dice:['#3a3020','#7a6a4a'],sand:['#4a300a','#a87a3a'],cannon:['#1c2024','#5a646c'],map:['#3a2410','#94703a'],angler:['#041c30','#1c5a80'],whale:['#1c3448','#6a94ac'],king:['#3a1a04','#b0701a'],wave9:['#04284a','#1c78b8'],serpent:['#043a30','#1c9a78'],anemone:['#4a1030','#c04a80'],gull:['#1c3a4a','#6a9ab0'],kelp:['#0c3018','#3a7a34'],puffer:['#4a3404','#b08a2a'],mpurse:['#2a1a0c','#6a4a2a'],seahorse:['#4a2404','#c07a2a'],sword:['#0a2440','#2a6498'],drum:['#4a0c10','#a0302a'],manta:['#0a1c38','#30508a'],light:['#0c2c3c','#2f7f94'],octo:['#4a1a04','#c0582a'],astro:['#0c3438','#2a7a78'],comb:['#04403c','#1a9a88'],roger:['#14101c','#4a3c5c'],hydra:['#0a3010','#3a9a3a'],jones:['#041c2c','#1a6a8a'],blood:['#2a0208','#a01420'],shark:['#0a0e12','#28343c'],kraken:['#120206','#5a0a14']};
const LEGEND={trident:1,galleon:1,heart:1,sun:1,egg:1,wave9:1,serpent:1,hydra:1,jones:1,blood:1},icons={};let faceState=null,faceDirty=false;
function icon(k){if(icons[k])return icons[k];const im=new Image();icons[k]=im;im.onload=()=>{im.ok=true;faceDirty=true};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(ART.svg(k,320));return im}
function drawFace(x,S){const c=S/2,sc=S/2048,Rr=1010*sc,ri=430*sc;x.clearRect(0,0,S,S);x.fillStyle='#06181e';x.fillRect(0,0,S,S);if(!faceState)return;
 faceState.forEach((w,i)=>{const a=i*SEG-PI/2,a0=a-SEG/2,a1=a+SEG/2,co=WCOL[w.t]||WCOL.coin;x.save();x.beginPath();x.moveTo(c,c);x.arc(c,c,Rr,a0,a1);x.closePath();x.clip();
  const g=x.createRadialGradient(c,c,ri*.8,c,c,Rr);g.addColorStop(0,co[0]);g.addColorStop(.75,co[1]);g.addColorStop(1,co[0]);x.fillStyle=g;x.fillRect(0,0,S,S);
  x.translate(c,c);x.rotate(a+PI/2);x.globalAlpha=.13;x.strokeStyle='#ffe9b0';x.lineWidth=3*sc;for(let k=-7;k<=7;k++){x.beginPath();x.moveTo(0,0);x.lineTo(k*46*sc,-Rr);x.stroke()}for(let k=0;k<4;k++){x.beginPath();x.arc(0,-Rr,(120+k*46)*sc,0,7);x.stroke()}x.globalAlpha=1;
  if(LEGEND[w.t]){x.save();x.globalAlpha=.5;x.fillStyle='#ffe9a0';for(let k=0;k<16;k++){x.save();x.translate(0,-700*sc);x.rotate(k*PI/8);x.beginPath();x.moveTo(-9*sc,-120*sc);x.lineTo(0,-290*sc);x.lineTo(9*sc,-120*sc);x.fill();x.restore()}x.restore();x.strokeStyle='#ffe08a';for(const[q,lw]of[[34,12],[56,4]]){x.lineWidth=lw*sc;const r0=(430+q)*sc,r1=(1010-q)*sc,d0=SEG/2-q*sc/r0,d1=SEG/2-q*sc/r1;x.beginPath();x.arc(0,0,r1,-PI/2-d1,-PI/2+d1);x.arc(0,0,r0,-PI/2+d0,-PI/2-d0,true);x.closePath();x.stroke()}}
  const haz=w.t=='shark'||w.t=='kraken'||w.t=='gulper';if(haz){x.strokeStyle=w.t=='gulper'?'#a8e03a':w.t=='kraken'?'#c02030':'#8a1c24';x.lineWidth=20*sc;x.beginPath();x.arc(0,0,(Rr/sc-52)*sc,-PI/2-SEG/2+.05,-PI/2+SEG/2-.05);x.stroke();x.fillStyle='#e8dcc0';for(let k=-4;k<=4;k++){const t=-PI/2+k*.052;x.save();x.rotate(t+PI/2);x.beginPath();x.moveTo(-20*sc,-(Rr-68*sc));x.lineTo(0,-(Rr-122*sc));x.lineTo(20*sc,-(Rr-68*sc));x.fill();x.restore()}}
  const im=icon(w.t),z=(haz?320:344)*sc,y=-(haz?686:706)*sc;x.shadowColor='#000c';x.shadowBlur=26*sc;x.shadowOffsetY=8*sc;{const d=x.createRadialGradient(0,y,z*.2,0,y,z*.72);d.addColorStop(0,'#000a');d.addColorStop(1,'#0000');x.save();x.shadowBlur=0;x.shadowOffsetY=0;x.fillStyle=d;x.fillRect(-z*.72,y-z*.72,z*1.44,z*1.44);x.restore()}x.filter='brightness(.84) saturate(1.35) contrast(1.1)';if(im.ok)x.drawImage(im,-z/2,y-z/2,z,z);x.filter='none';x.shadowBlur=0;x.shadowOffsetY=0;
  if(w.l>1){x.fillStyle='#ffe9a0';x.strokeStyle='#2a1404';x.lineWidth=5*sc;for(let k=0;k<w.l;k++){const X=(k-(w.l-1)/2)*50*sc,Y=-916*sc,q=23*sc;x.beginPath();for(let j=0;j<10;j++){const t=j*PI/5-PI/2,rr=j%2?q*.44:q;x.lineTo(X+Math.cos(t)*rr,Y+Math.sin(t)*rr)}x.closePath();x.stroke();x.fill()}}
  if((w.t=='pearl'||w.t=='coral'||w.t=='map')&&w.g>0){x.font=`${50*sc}px Limelight,serif`;x.textAlign='center';x.lineWidth=9*sc;x.strokeStyle='#0a0204';x.fillStyle='#ffe9c0';const t=w.t=='map'?w.g%3+'/3':'+'+Math.round(w.g);x.strokeText(t,0,-522*sc);x.fillText(t,0,-522*sc)}
  if(w.off){x.fillStyle='#04141ab0';x.fillRect(-S,-S,S*2,S*2)}x.restore()});
 gildLines(x,S,'#e0b050')}
function gildLines(x,S,col){const c=S/2,sc=S/2048;x.strokeStyle=col;for(let i=0;i<12;i++){const a=(i+.5)*SEG-PI/2;x.lineWidth=11*sc;x.beginPath();x.moveTo(c+Math.cos(a)*430*sc,c+Math.sin(a)*430*sc);x.lineTo(c+Math.cos(a)*1010*sc,c+Math.sin(a)*1010*sc);x.stroke()}
 [[1006,16],[978,4],[446,14],[474,4]].forEach(([r,w])=>{x.lineWidth=w*sc;x.beginPath();x.arc(c,c,r*sc,0,7);x.stroke()})}
faceMR.redraw((x,S)=>{x.fillStyle='#000';x.fillRect(0,0,S,S);gildLines(x,S,'#fff')});
const faceM=std({map:faceC,metalnessMap:faceMR,metalness:.9,roughness:.42,emissiveMap:faceC,emissive:C(0xffffff),emissiveIntensity:.34,envMapIntensity:.8});
// at speed the face is smeared along its turn, like a photograph of a real wheel. Without it the wedges flicker, and that reads as lag
const uMB={value:0};faceM.onBeforeCompile=s=>{s.uniforms.uMB=uMB;s.fragmentShader='uniform float uMB;vec4 faceT;vec4 smear(sampler2D t,vec2 u){if(abs(uMB)<.012)return texture2D(t,u);vec4 c=vec4(0.);vec2 d=u-.5;for(int i=0;i<8;i++){float a=uMB*((float(i)+.5)/8.-.5),k=cos(a),n=sin(a);c+=texture2D(t,vec2(d.x*k-d.y*n,d.x*n+d.y*k)+.5);}return c/8.;}\n'+s.fragmentShader.replace('#include <map_fragment>','faceT=smear(map,vUv);diffuseColor*=vec4(pow(faceT.rgb,vec3(2.2)),faceT.a);').replace('#include <emissivemap_fragment>','totalEmissiveRadiance*=pow(faceT.rgb,vec3(2.2));')};
add(new T3.CircleGeometry(RW,96),faceM,0,0,.02,wheel);
// per-wedge glow
const uW=Array.from({length:12},()=>new T3.Vector4()),tW=Array.from({length:12},()=>({r:0,g:0,b:0,a:0,p:0}));
const glowU={uW:{value:uW},uT};
const glow=add(new T3.CircleGeometry(RW,96),new T3.ShaderMaterial({uniforms:glowU,transparent:true,depthWrite:false,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 p;uniform vec4 uW[12];uniform float uT;void main(){float r=length(p)/${RW};if(r<.44)discard;float a=mod(atan(p.x,p.y)/6.28318+1.+1./24.,1.)*12.;int k=int(floor(a));vec4 c=vec4(0.);for(int i=0;i<12;i++)if(i==k)c=uW[i];float e=abs(fract(a)-.5)*2.;float ed=smoothstep(.62,.98,e)+smoothstep(.90,.985,r)+smoothstep(.52,.45,r);float al=c.a*(.30+.75*min(ed,1.));if(c.r+c.g+c.b<.2)al=c.a*.85;gl_FragColor=vec4(c.rgb*(1.+ed),al);}`}),0,0,.035,wheel);glow.renderOrder=3;
// inner compass ring
const ring8=new T3.Group();wheel.parent.add(ring8);let ringVals=null;
const ringDraw=x=>{const c=512;x.clearRect(0,0,1024,1024);x.fillStyle='#082630';x.beginPath();x.arc(c,c,510,0,7);x.fill();
 if(ringVals)ringVals.forEach((v,i)=>{const a=i*PI/4-PI/2;x.save();x.beginPath();x.moveTo(c,c);x.arc(c,c,500,a-PI/8,a+PI/8);x.closePath();const g=x.createRadialGradient(c,c,150,c,c,500);const hot=v>2.4?['#7a1020','#d83a30']:v>1.7?['#6a3a04','#d8901c']:v>1.1?['#0c4a4a','#23988c']:['#0a222c','#1a3e4a'];g.addColorStop(0,hot[0]);g.addColorStop(1,hot[1]);x.fillStyle=g;x.fill();x.strokeStyle='#e0b050';x.lineWidth=9;x.stroke();x.translate(c,c);x.rotate(a+PI/2);x.fillStyle=v>1.1?'#fff2c8':'#7fa8ac';x.strokeStyle='#04141a';x.lineWidth=20;x.lineJoin='round';const t='×'+(+v.toFixed(1));x.font='bold '+(t.length>2?128:176)+'px Georgia,serif';x.textAlign='center';x.strokeText(t,0,-336);x.fillText(t,0,-336);x.restore()});
 else{x.save();x.translate(c,c);x.strokeStyle='#e0b050';for(let i=0;i<16;i++){x.rotate(PI/8);PF(x,i%2?'M0 -470L38 -120L0 0L-38 -120Z':'M0 -330L26 -100L0 0L-26 -100Z',i%2?'#a87a2c':'#2f6a70')}for(let i=0;i<8;i++){x.rotate(PI/4);PF(x,'M0 -470L38 -120L0 0Z','#e8bc58')}x.restore()}
 [[500,14],[474,4]].forEach(([r,w])=>ring2(x,c,c,r,w,'#e0b050'))};
const ringT=canvasTex(1024,1024,ringDraw),RR=.765;
add(new T3.CircleGeometry(RR,72),std({map:ringT,metalness:.25,roughness:.4,emissiveMap:ringT,emissive:C(0xffffff),emissiveIntensity:.3,envMapIntensity:.8}),0,0,.07,ring8);add(new T3.TorusGeometry(RR,.035,10,80),brass,0,0,.07,ring8);
// which ring number counts: a fixed marker, and the segment lights up when it pays
const ringMark=add((()=>{const s=new T3.Shape();s.moveTo(-.075,.07);s.lineTo(.075,.07);s.lineTo(0,-.09);s.closePath();return new T3.ExtrudeGeometry(s,{depth:.03,bevelSize:.012,bevelThickness:.012,bevelSegments:1})})(),std({color:C(0x40ffe0),roughness:.3,emissive:C(0x18b0a0),envMapIntensity:1}),0,RR+.02,.13,rig);ringMark.visible=false;
const ringHi=add(new T3.RingGeometry(.33,RR-.02,20,1,PI/2-PI/8,PI/4),new T3.MeshBasicMaterial({color:C(0xfff0a0,1.6),transparent:true,opacity:0,depthWrite:false,blending:T3.AdditiveBlending}),0,0,.085,ring8);ringHi.renderOrder=4;let ringHiK=0;
// hub
const hub=new T3.Group();rig.add(hub);{const pr=[[.30,0],[.30,.05],[.25,.09],[.24,.14],[.15,.20],[.13,.24],[.0,.27]].map(p=>new T3.Vector2(...p));const g=new T3.LatheGeometry(pr,48);g.rotateX(PI/2);add(g,brass,0,0,.08,hub,{cast:1});for(let i=0;i<8;i++){const a=i*PI/4;add(new T3.SphereGeometry(.025,10,8),brass,Math.cos(a)*.24,Math.sin(a)*.24,.17,hub)}add(new T3.SphereGeometry(.07,20,14),new T3.MeshBasicMaterial({color:C(0xff4a2a,2.4)}),0,0,.35,hub)}
// rim, ship's-wheel handles, pegs
{const rimP=[[RW-.02,-.10],[RW-.03,.05],[RW+.02,.10],[RW+.09,.12],[RW+.17,.10],[RW+.20,.02],[RW+.17,-.08],[RW+.05,-.13]].map(p=>new T3.Vector2(...p));const g=uvs(new T3.LatheGeometry(rimP,120),14,1);g.rotateX(PI/2);add(g,brass,0,0,0,wheel,{cast:1});
 const hp=[[.0,.0],[.05,.0],[.055,.06],[.035,.09],[.06,.16],[.068,.25],[.05,.34],[.03,.37],[.045,.40],[.0,.44]].map(p=>new T3.Vector2(...p)),hg=new T3.LatheGeometry(hp,16),hm=std({color:C(0x7a3a18),roughness:.32,envMapIntensity:.9});
 for(let i=0;i<12;i++){const a=(i+.5)*SEG;const h=add(hg,i%2?hm:brass,Math.sin(a)*(RW+.17),Math.cos(a)*(RW+.17),.0,wheel,{cast:1});h.rotation.z=-a;h.scale.y=.76}
 add(cyl(RW,RW,.12,80),black,0,0,-.06,wheel).rotation.x=PI/2}
const pegM=std({color:C(0xffe6a0),metalness:1,roughness:.2,envMapIntensity:1.5});for(let i=0;i<12;i++){const a=(i+.5)*SEG,p=add(cyl(.028,.034,.16,12),pegM,Math.sin(a)*(RW-.10),Math.cos(a)*(RW-.10),.10,wheel,{cast:1});p.rotation.x=PI/2;add(new T3.SphereGeometry(.036,12,8),pegM,Math.sin(a)*(RW-.10),Math.cos(a)*(RW-.10),.18,wheel)}
// chasing bulbs live on the fixed frame
const NB=36,bulbs=new T3.InstancedMesh(new T3.SphereGeometry(.042,10,8),new T3.MeshBasicMaterial({color:0xffffff}),NB);{const d=new T3.Object3D();for(let i=0;i<NB;i++){const a=i/NB*2*PI;d.position.set(Math.sin(a)*(RW+.09),Math.cos(a)*(RW+.09),.135);d.updateMatrix();bulbs.setMatrixAt(i,d.matrix);bulbs.setColorAt(i,C(0xffb040))}}rig.add(bulbs);
// stand
{for(const s of[-1,1]){add(tube([[s*.18,.0,-.30],[s*.75,-1.0,-.32],[s*1.25,-2.15,-.25],[s*1.6,-2.4,-.1]],t=>.10+.04*t,24,12),brass,0,0,0,rig,{cast:1});add(new T3.SphereGeometry(.19,18,12),brass,s*1.6,-2.36,-.1,rig)}add(cyl(.1,.1,.5,16),brass,0,0,-.2,rig).rotation.x=PI/2}
// the guard rail: two fixed brass arms that rise from the feet either side of the wheel. The Captain holds on to these
const GR=2.53,GZ=.13;{const arc=(a0,a1,r,rad,seg)=>{const p=[];for(let i=0;i<=16;i++){const a=mix(a0,a1,i/16);p.push([Math.sin(a)*r,Math.cos(a)*r,GZ])}return tube(p,()=>rad,seg,14)};
 for(const s of[-1,1]){add(arc(s*.62,s*2.62,GR,.073,70),brass,0,0,0,rig,{cast:1});
  for(const a of[.62,1.42,1.90,2.34]){const c=add(new T3.TorusGeometry(.078,.026,8,22),brass,Math.sin(a)*GR*s,Math.cos(a)*GR,GZ,rig,{cast:1});c.rotation.set(0,PI/2,0);c.rotation.order='ZYX';c.rotation.z=-a*s}
  const f=add(new T3.SphereGeometry(.125,22,16),brass,Math.sin(.58)*GR*s,Math.cos(.58)*GR,GZ,rig,{cast:1});add(new T3.ConeGeometry(.055,.20,14),brass,Math.sin(.525)*GR*s,Math.cos(.525)*GR,GZ,rig,{cast:1}).rotation.z=s*(PI/2-.52);
  for(const a of[1.66,2.12])add(tube([[Math.sin(a)*GR*s,Math.cos(a)*GR,GZ],[Math.sin(a)*(GR+.02)*s,Math.cos(a)*(GR+.02),-.16],[Math.sin(a)*2.0*s,Math.cos(a)*2.0,-.34],[Math.sin(a)*.6*s,Math.cos(a)*.6,-.34]],()=>.045,24,8),brass,0,0,0,rig,{cast:1});
  add(cyl(.13,.24,.30,24),brass,Math.sin(2.62)*GR*s,Math.cos(2.62)*GR-.08,GZ,rig,{cast:1})}}
// the pointer: a brass tongue under the Captain's lure
const flap=new T3.Group();flap.position.set(0,RW+.30,.20);rig.add(flap);{const s=new T3.Shape();s.moveTo(-.10,.06);s.quadraticCurveTo(0,.16,.10,.06);s.lineTo(.03,-.40);s.lineTo(0,-.47);s.lineTo(-.03,-.40);s.closePath();const g=new T3.ExtrudeGeometry(s,{depth:.035,bevelSize:.014,bevelThickness:.014,bevelSegments:2,curveSegments:10});add(g,std({color:C(0xff3a28),roughness:.3,metalness:.2,emissive:C(0x8a1008),envMapIntensity:1}),0,0,0,flap,{cast:1});add(new T3.SphereGeometry(.05,14,10),brass,0,.03,.05,flap)}
{const b=add(box(.42,.13,.16),brass,0,RW+.36,.16,rig);b.castShadow=true;add(cyl(.05,.05,.5,12),brass,0,RW+.33,-.05,rig).rotation.x=PI/2}
const extra=[4,8].map(h=>{const g=new T3.Group(),a=h*SEG;g.position.set(Math.sin(a)*(RW+.30),Math.cos(a)*(RW+.30),.20);g.rotation.z=-a;const s=new T3.Shape();s.moveTo(-.09,.06);s.lineTo(.09,.06);s.lineTo(0,-.38);s.closePath();add(new T3.ExtrudeGeometry(s,{depth:.04,bevelSize:.012,bevelThickness:.012,bevelSegments:1}),std({color:C(0x28d0c0),roughness:.3,emissive:C(0x0a6a60),envMapIntensity:1}),0,0,0,g);add(new T3.SphereGeometry(.07,14,10),brass,0,.05,.03,g);g.visible=false;rig.add(g);return g});
// the ink that hides the wheel
const inkU={uT,k:{value:0},nT:{value:noiseT}},ink=add(new T3.CircleGeometry(RW+.5,64),new T3.ShaderMaterial({uniforms:inkU,transparent:true,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float uT,k;uniform sampler2D nT;void main(){float n=texture2D(nT,u*.35+vec2(uT*.03,-uT*.02)).r+texture2D(nT,u*.8-vec2(uT*.05,uT*.01)).g*.6;float r=length(u);gl_FragColor=vec4(vec3(.004,.008,.014)+vec3(.02,.05,.07)*n*n,k*smoothstep(1.,.72,r)*smoothstep(.45-k*.5,.75-k*.35,n+.12));}'}),0,0,.42,rig);ink.renderOrder=9;ink.visible=false;

// ---------- sculpting: a distance field meshed once with surface nets, normals straight from the field
const S2=Math.sqrt,smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25},smax=(a,b,k)=>-smin(-a,-b,k);
const sEll=(x,y,z,a,b,c,p,q,r)=>{x-=a;y-=b;z-=c;const u=x/p,v=y/q,w=z/r,k=S2(u*u+v*v+w*w),u2=u/p,v2=v/q,w2=w/r,g=S2(u2*u2+v2*v2+w2*w2);return g<1e-6?-Math.min(p,q,r):k*(k-1)/g};
const sCap=(x,y,z,a,b,c,p,q,r,s,t)=>{x-=a;y-=b;z-=c;p-=a;q-=b;r-=c;const k=clamp((x*p+y*q+z*r)/(p*p+q*q+r*r));x-=p*k;y-=q*k;z-=r*k;return S2(x*x+y*y+z*z)-s-(t-s)*k};
function nets(sd,[x0,y0,z0],[x1,y1,z1],S,paint){
 const nx=Math.ceil((x1-x0)/S)+1,ny=Math.ceil((y1-y0)/S)+1,nz=Math.ceil((z1-z0)/S)+1,xy=nx*ny,V=new Float32Array(xy*nz),vi=new Int32Array(xy*nz).fill(-1),P=[],N=[],K=[],I=[],B=4,far=B*S*1.35,kc=new T3.Color();
 // blocks well away from the skin are filled without looking closer
 for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){const m=sd(x0+(i+1.5)*S,y0+(j+1.5)*S,z0+(k+1.5)*S),skip=Math.abs(m)>far;for(let c=k;c<Math.min(k+B,nz);c++)for(let b=j;b<Math.min(j+B,ny);b++)for(let a=i;a<Math.min(i+B,nx);a++)V[a+nx*b+xy*c]=skip?m:sd(x0+a*S,y0+b*S,z0+c*S)}
 const O=[0,1,nx,nx+1,xy,xy+1,xy+nx,xy+nx+1],E=[0,1,2,3,4,5,6,7,0,2,1,3,4,6,5,7,0,4,1,5,2,6,3,7],h=S*.4;
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=i+nx*j+xy*k;let c=0;for(let q=0;q<8;q++)if(V[o+O[q]]<0)c++;if(!c||c==8)continue;
  let n=0,X=0,Y=0,Z=0;for(let e=0;e<24;e+=2){const a=E[e],b=E[e+1],p=V[o+O[a]],q=V[o+O[b]];if(p<0!=q<0){const t=p/(p-q),s=1-t;X+=(a&1)*s+(b&1)*t;Y+=(a>>1&1)*s+(b>>1&1)*t;Z+=(a>>2)*s+(b>>2)*t;n++}}
  X=x0+(i+X/n)*S;Y=y0+(j+Y/n)*S;Z=z0+(k+Z/n)*S;vi[o]=P.length/3;P.push(X,Y,Z);
  const a=sd(X+h,Y-h,Z-h),b=sd(X-h,Y-h,Z+h),c2=sd(X-h,Y+h,Z-h),d=sd(X+h,Y+h,Z+h);let u=a-b-c2+d,v=-a-b+c2+d,w=-a+b-c2+d;const l=S2(u*u+v*v+w*w)||1;u/=l;v/=l;w/=l;N.push(u,v,w);
  if(paint){const R=S*3.2;paint(kc,X,Y,Z,u,v,w,clamp(sd(X+u*R,Y+v*R,Z+w*R)/R));K.push(kc.r,kc.g,kc.b)}}
 const D=[1,nx,xy];for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=i+nx*j+xy*k,p=V[o]<0;for(let ax=0;ax<3;ax++){if(p==V[o+D[ax]]<0)continue;const U=D[(ax+1)%3],W=D[(ax+2)%3],a=vi[o],b=vi[o-U],c=vi[o-U-W],d=vi[o-W];p?I.push(a,b,c,a,c,d):I.push(a,c,b,a,d,c)}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));if(paint)g.setAttribute('color',new T3.Float32BufferAttribute(K,3));g.setIndex(I);return g}

// ---------- the Captain: an anglerfish who bought the uniform and kept the ship
const HY=5.70,HZ=-.28;const cap=new T3.Group();cap.position.set(0,0,HZ);scene.add(cap);const body=new T3.Group(),head=new T3.Group(),jawG=new T3.Group(),arms=new T3.Group();cap.add(body,head,arms);head.position.set(0,HY,0);head.add(jawG);
const lureP=new V3(1.10,.16,.86);
// wet skin: slime sheen, fine pores, a cold rim and warm blood where the lure shines through
const hideU={uLure:{value:new T3.Color(1,.6,.2)}};
const hide=(o,key='hide')=>{const m=std(Object.assign({vertexColors:true,roughness:.36,metalness:0,envMapIntensity:.75},o));m.onBeforeCompile=s=>{Object.assign(s.uniforms,{nT:{value:noiseT},uT},hideU);
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 oP,oN;'+(key=='barb'?'attribute float aS;uniform float uT;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\noP=position;oN=normal;'+(key=='barb'?'{float t=uT*1.5+position.x*3.;transformed+=vec3(sin(t+aS*2.),cos(t*.8+aS*2.5)*.35,cos(t*.7+aS*3.)*.6)*aS*aS*.085;}':''));
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 oP,oN;uniform sampler2D nT;uniform vec3 uLure;')
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   vec3 aw=abs(normalize(oN));vec2 sp=aw.z>.6?oP.xy:aw.x>aw.y?oP.zy:oP.xz;float n0=texture2D(nT,sp*1.7).b,n1=texture2D(nT,sp*.8).a;vec2 dn=vec2(texture2D(nT,sp*1.7+vec2(.006,0.)).b-n0,texture2D(nT,sp*1.7+vec2(0.,.006)).b-n0)+.7*vec2(texture2D(nT,sp*.8+vec2(.004,0.)).a-n1,texture2D(nT,sp*.8+vec2(0.,.004)).a-n1);
   normal=normalize(normal-vec3(dn,0.)*.42);`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*(.62+.75*texture2D(nT,oP.xy*.9+oP.z*.4).r);diffuseColor.rgb*=.70+.55*texture2D(nT,oP.xy*.55+oP.z*.31).g;')
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {vec3 nv=normalize(normal),vv=normalize(vViewPosition);float fr=pow(1.-clamp(dot(nv,vv),0.,1.),3.);totalEmissiveRadiance+=vec3(.05,.42,.40)*fr*smoothstep(-.35,.7,nv.y+abs(nv.x)*.5)*.75;totalEmissiveRadiance+=diffuseColor.rgb*uLure*(.10+.30*clamp(nv.x*.6+.45,0.,1.));}`)};m.customProgramCacheKey=()=>'hide'+key;return m};
const skinM=hide({});
const K0=C(0x1f6a66),K1=C(0x07232c),K2=C(0x86a88a),K3=C(0x5a1218),K4=C(0xb9b48a),mot=(x,y,z)=>Math.sin(x*9+Math.sin(y*12+z*4)*1.8)*Math.sin(y*11+z*9+Math.sin(x*7)*1.4);
const ml=X=>-.19+.36*X*X;// the mouth line: a grin that climbs to the cheekbones
const warts=[[.50,.10,.46,.030],[.55,.02,.42,.022],[.16,.42,.60,.026],[-.47,.05,.48,.028],[-.60,.16,.33,.034],[-.24,.46,.55,.022],[.30,-.42,.70,.026],[-.40,-.36,.64,.030],[-.33,-.46,.62,.020],[.52,-.30,.52,.022]];
const scar=(x,y,z)=>sCap(x,y,z,-.20,.52,.62,-.33,.24,.66,.0,.0),scar2=(x,y,z)=>sCap(x,y,z,-.36,.06,.66,-.52,-.16,.58,.0,.0);
function sdSkull(x,y,z){const X=Math.abs(x);let d=sEll(X,y,z,0,.25,-.06,.60,.56,.58);
 d=smin(d,sEll(X,y,z,0,-.02,.14,.66,.25,.54),.16);
 d=smin(d,Math.min(sCap(X,y,z,.07,.235,.60,.33,.36,.56,.075,.125),sCap(X,y,z,.33,.36,.56,.64,.47,.24,.125,.05)),.07);// brow: a permanent scowl
 d=smin(d,sCap(X,y,z,.33,-.045,.59,.68,.10,.16,.075,.115),.08);// cheekbone
 d=smin(d,sCap(X,y,z,0,.20,.60,0,.0,.72,.055,.095),.09);
 d=smax(d,-sEll(X,y,z,.335,.165,.66,.190,.150,.20),.05);// socket
 d=smin(d,sCap(X,y,z,.20,.045,.63,.47,.055,.545,.026,.030),.035);// the bag under the eye
 d=smax(d,-sCap(X,y,z,.045,-.02,.83,.095,.045,.79,.012,.020),.02);
 d=smax(d,-sCap(X,y,z,.17,.01,.76,.56,-.04,.50,.004,.014),.05);
 for(let i=0;i<7;i++){const w=warts[i];d=smin(d,S2((x-w[0])**2+(y-w[1])**2+(z-w[2])**2)-w[3],.03)}
 if(x<0){d=smax(d,-scar(x,y,z)+.016,.03);d=smax(d,-scar2(x,y,z)+.014,.03)}
 const m=ml(X);d=smin(d,Math.min(sCap(X,y,z,0,-.135,.68,.34,-.095,.585,.05,.05),sCap(X,y,z,.34,-.095,.585,.66,.07,.27,.05,.045)),.04);
 return smax(d,(m-.0-y)*.86,.03)}
function sdJaw(x,y,z){const X=Math.abs(x);let d=sEll(X,y,z,0,-.32,.14,.70,.36,.60);
 d=smin(d,sEll(X,y,z,0,-.47,.60,.33,.23,.25),.20);d=smin(d,sCap(X,y,z,.50,-.34,.36,.70,.06,-.06,.15,.13),.14);
 d=smax(d,-sEll(X,y,z,0,-.02,.18,.585,.40,.60),.05);
 d=smin(d,Math.min(sCap(X,y,z,0,-.225,.86,.36,-.165,.735,.062,.056),sCap(X,y,z,.36,-.165,.735,.70,.05,.30,.056,.046)),.05);
 d=smax(d,-sCap(X,y,z,0,-.62,.90,0,-.40,.90,.004,.022),.06);
 d=smax(d,-sCap(X,y,z,.10,-.30,.90,.46,-.27,.70,.004,.008),.05);
 for(let i=0;i<3;i++)d=smax(d,-sCap(X,y,z,.74-.012*i,-.34,.24-i*.13,.78-.01*i,-.02,.12-i*.13,.018,.026),.03);// gills
 for(let i=7;i<10;i++){const w=warts[i];d=smin(d,S2((x-w[0])**2+(y-w[1])**2+(z-w[2])**2)-w[3],.03)}
 return smax(d,(y-ml(X)-.055)*.86,.03)}
const paintSkin=lo=>(c,x,y,z,a,b,e,ao)=>{const X=Math.abs(x),n=mot(x,y,z),up=lo?smooth(-.75,-.05,y):smooth(-.25,.55,y);c.copy(K0).lerp(K1,up*(lo?.45:.75));c.lerp(K2,smooth(.55,-.05,up)*(lo?.62:.35)*clamp(e*.7+.5));if(n>.18)c.lerp(K1,clamp((n-.18)*1.3)*.75);if(n<-.45)c.lerp(K4,(-.45-n)*.5);
 const lip=1-smooth(.02,.085,Math.abs(y-ml(X)-(lo?-.02:.03)));c.lerp(K3,lip*.62*smooth(.1,.3,z));
 if(lo)for(let i=0;i<3;i++)c.lerp(K3,.9*(1-smooth(.02,.055,sCap(X,y,z,.74-.012*i,-.34,.24-i*.13,.78-.01*i,-.02,.12-i*.13,0,0))));
 else{c.lerp(K1,.8*(1-smooth(.0,.07,S2((X-.335)**2+((y-.165)*1.15)**2)-.17)));if(x<0)c.lerp(K4,.75*(1-smooth(.010,.034,Math.min(scar(x,y,z),scar2(x,y,z)))))}
 c.multiplyScalar(.30+.70*smooth(.1,.95,ao))};
add(nets(sdSkull,[-.86,-.28,-.70],[.86,.86,.90],.023,paintSkin(0)),skinM,0,0,0,head,{cast:1});
const JP=[0,.0,-.06];jawG.position.set(...JP);{const g=nets(sdJaw,[-.92,-.80,-.52],[.92,.26,.99],.023,paintSkin(1));g.translate(-JP[0],-JP[1],-JP[2]);add(g,skinM,0,0,0,jawG,{cast:1})}
// the throat, and what is left of the last sailor to argue
const mouthM=new T3.MeshBasicMaterial({color:C(0x5a0a12,.9)});{const m=add(new T3.SphereGeometry(1,32,20),mouthM,0,-.10,.02,head);m.scale.set(.60,.26,.50);const t=add(new T3.SphereGeometry(1,28,18),std({color:C(0x9a2430),roughness:.22,envMapIntensity:1}),0,-.20,.42,jawG);t.scale.set(.26,.075,.36);t.rotation.x=-.18}
// geometry helpers: many small parts, one draw call
function mergeG(L){const keep=['position','normal','uv','color','aS'].filter(k=>L.every(([g])=>g.attributes[k])),out={},I=[],v=new V3(),nm=new T3.Matrix3();keep.forEach(k=>out[k]=[]);let base=0;
 for(const[g,m]of L){const n=g.attributes.position.count,flip=m&&m.determinant()<0;if(m)nm.getNormalMatrix(m);for(const k of keep){const a=g.attributes[k],o=out[k];for(let i=0;i<n;i++){if(m&&(k=='position'||k=='normal')){v.fromBufferAttribute(a,i);k=='position'?v.applyMatrix4(m):v.applyMatrix3(nm).normalize();o.push(v.x,v.y,v.z)}else for(let q=0;q<a.itemSize;q++)o.push(a.array[i*a.itemSize+q])}}
  const ix=g.index?g.index.array:null,c=ix?ix.length:n;for(let i=0;i<c;i+=3){const a=ix?ix[i]:i,b=ix?ix[i+1]:i+1,d=ix?ix[i+2]:i+2;flip?I.push(base+a,base+d,base+b):I.push(base+a,base+b,base+d)}base+=n}
 const g=new T3.BufferGeometry();for(const k of keep)g.setAttribute(k,new T3.Float32BufferAttribute(out[k],k=='uv'?2:k=='aS'?1:3));g.setIndex(I);return g}
const TR=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T3.Matrix4().compose(new V3(x,y,z),new Q4().setFromEuler(new T3.Euler(rx,ry,rz)),new V3(sx,sy,sz)),MIR=new T3.Matrix4().makeScale(-1,1,1);
const both=(g,m=new T3.Matrix4())=>[[g,m],[g,MIR.clone().multiply(m)]];
const tint=(g,f)=>{const p=g.attributes.position,c=new T3.Color(),a=[];for(let i=0;i<p.count;i++){f(c,g.attributes.uv?g.attributes.uv.getY(i)/3:0,p.getX(i),p.getY(i),p.getZ(i));a.push(c.r,c.g,c.b)}g.setAttribute('color',new T3.Float32BufferAttribute(a,3));return g};
// needle teeth: glassy, irregular, brown at the gum
const toothM=std({vertexColors:true,roughness:.16,envMapIntensity:1.1,transparent:true,opacity:.95,emissive:C(0x6a5028),emissiveIntensity:.32});
const needle=(L,r,bend,lean)=>tint(tube([[0,-.05,0],[lean*.35,L*.40,bend*.5],[lean*.8,L*.78,bend*.6],[lean,L,bend*.1]],t=>r*Math.pow(1-t,.72)*(1+.25*Math.exp(-t*9))+.0012,12,8),(c,t)=>c.copy(C(0x6a3c1c)).lerp(C(0xf6e8c2),smooth(.02,.38,t)));
{const lo=[],up=[],LL=[.20,.33,.17,.40,.26,.36,.15,.30,.42,.19,.34,.24,.37,.16,.28,.21],UL=[.13,.20,.11,.24,.15,.22,.12,.19,.25,.13,.21,.16,.12];
 LL.forEach((L,i)=>{const a=((i+.5)/LL.length-.5)*2.36,x=Math.sin(a)*.665,z=.17+Math.cos(a)*.635;lo.push([needle(L*(1-.35*Math.abs(a)/1.2),.030+.016*(i*7%3)/2,-.05,(i*5%7-3)*.014),TR(x-JP[0],ml(x)-.045-JP[1],z-JP[2],.10*Math.cos(a),0,-Math.sin(a)*.22)])});
 UL.forEach((L,i)=>{const a=((i+.5)/UL.length-.5)*2.2,x=Math.sin(a)*.575,z=.12+Math.cos(a)*.525;up.push([needle(L*(1-.25*Math.abs(a)),.027+.010*(i*5%3)/2,.03,(i*3%5-2)*.014),TR(x,ml(x)+.055,z,PI-.06,0,Math.sin(a)*.12)])});
 add(mergeG(lo),toothM,0,0,0,jawG,{cast:1});add(mergeG(up),toothM,0,0,0,head,{cast:1})}
// eyes: two harbour lamps with a slit in them
const eyeU={uLook:{value:new T3.Vector2()},uCol:{value:new T3.Color(3,2.1,.5)},uPup:{value:.3},uT,nT:{value:noiseT}},lids=[];
for(const s of[-1,1]){const e=add(new T3.SphereGeometry(.165,36,28),new T3.ShaderMaterial({uniforms:eyeU,vertexShader:'varying vec3 n;varying vec3 vn;void main(){n=normal;vn=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 n,vn;uniform vec2 uLook;uniform vec3 uCol;uniform float uPup;uniform sampler2D nT;void main(){vec3 l=normalize(vec3(uLook*.34,1.)),N=normalize(n);vec3 X=normalize(cross(vec3(0.,1.,0.),l)),Y=cross(l,X);vec2 q=vec2(dot(N,X),dot(N,Y));float d=length(q),a=atan(q.y,q.x);
  float fib=texture2D(nT,vec2(a*.95,d*.35)).a;vec3 hot=uCol*vec3(1.05,.92,.75),rim=uCol*vec3(.34,.085,.02);vec3 c=mix(hot,rim,smoothstep(.10,.80,d+(fib-.5)*.35));c*=.72+.56*fib;
  float w=uPup*.40,sl=abs(q.x)-w*sqrt(max(0.,1.-pow(abs(q.y)/.70,2.)));float p=smoothstep(-.015,.03,abs(q.y)>.70?1.:sl);c+=uCol*.45*exp(-max(sl,0.)*16.);c*=p;
  c=mix(c,vec3(.012,.010,.006),smoothstep(.74,.86,d));c=mix(c,vec3(.10,.085,.04),smoothstep(.88,.97,d));vec3 v2=normalize(vn);c*=.55+.45*smoothstep(.75,-.1,v2.y);c+=vec3(1.7,1.6,1.3)*smoothstep(.13,.07,length(v2.xy-vec2(-.30,.36)))+vec3(.3,.5,.5)*smoothstep(.10,.03,length(v2.xy-vec2(.34,-.34)));gl_FragColor=vec4(c,1.);}`}),s*.335,.165,.475,head);e.rotation.y=s*.12;
 const lid=new T3.Group();lid.position.copy(e.position);lid.rotation.y=s*.12;head.add(lid);const tl=new T3.Group();tl.rotation.z=s*.24;lid.add(tl);const g=tint(new T3.SphereGeometry(.180,30,14,0,PI*2,0,PI*.5),(c,t,x,y)=>c.copy(K0).lerp(K1,smooth(.10,.0,y)*.9));add(g,skinM,0,0,0,tl);add(tint(new T3.TorusGeometry(.179,.012,8,36),c=>c.copy(K1)),skinM,0,0,0,tl).rotation.x=PI/2;lids.push(lid);
 const lo=add(tint(new T3.SphereGeometry(.180,30,8,0,PI*2,PI*.70,PI*.3),c=>c.copy(K0).lerp(K1,.5)),skinM,0,0,0,lid);lo.rotation.x=-.12;lo.userData.lo=1;e.add(lo);lo.position.set(0,0,0)}
// barbels: a waxed moustache and a beard that never stops moving
{const L=[],bar=(pts,r,seg)=>{const g=tube(pts,t=>r*(1-.72*t)*(1+.10*Math.sin(t*46)*(1-t))*(t>.93?1.35:1)+.001,seg,9),n=g.attributes.position.count,a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=g.attributes.uv.getY(i)/3;g.setAttribute('aS',new T3.Float32BufferAttribute(a,1));return tint(g,(c,t)=>c.copy(K0).lerp(K1,smooth(0,.5,t)*.75).lerp(C(0xa8442c),smooth(.72,1,t)*.85))};
 for(const s of[-1,1]){L.push([bar([[s*.10,-.015,.78],[s*.34,.02,.79],[s*.66,-.045,.68],[s*.96,.02,.56],[s*1.10,.20,.50],[s*1.02,.34,.50],[s*.92,.27,.52]],.044,44)]);L.push([bar([[s*.62,-.12,.52],[s*.86,-.24,.52],[s*.98,-.46,.46],[s*.90,-.66,.44]],.030,24)])}
 add(mergeG(L),hide({},'barb'),0,0,0,head,{cast:1});const J=[];[[-.40,.36,.60],[-.26,.50,.74],[-.12,.42,.84],[.03,.60,.86],[.16,.40,.83],[.29,.54,.72],[.42,.34,.58]].forEach(([x,l,z],i)=>J.push([bar([[x,-.56,z-.05],[x*1.12,-.64-l*.35,z],[x*1.1+(i%2?.05:-.05),-.64-l*.7,z-.06],[x*1.2,-.62-l,z-.02]],.040,20)]));const j=mergeG(J);j.translate(-JP[0],-JP[1],-JP[2]);add(j,hide({},'barb'),0,0,0,jawG,{cast:1})}
// ear fins: blades of bone with skin stretched between them
const finM=new T3.MeshStandardMaterial({vertexColors:true,roughness:.34,side:T3.DoubleSide,envMapIntensity:.7,emissive:C(0x0a3436),emissiveIntensity:.6}),fins=[];finM.onBeforeCompile=s=>{Object.assign(s.uniforms,{nT:{value:noiseT}},hideU);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uLure;').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.10,.24,.22)+uLure*.22);')};finM.customProgramCacheKey=()=>'fin';
{const n=6,m=8,q=9,P=[],K=[],I=[],c=new T3.Color(),spn=[],R=[.50,.70,.80,.76,.60,.42],at=(u,v)=>{const i=Math.min(n-2,u|0),f=u-i,a=1.18-u/(n-1)*2.05,r=mix(R[i],R[i+1],f)*(1-.26*Math.sin(f*PI))*v;return[Math.cos(a)*r*.92,Math.sin(a)*r,-.16*v-.10*v*v+.055*Math.sin(f*PI)*v+.05*Math.cos(f*2*PI)*v]};
 for(let i=0;i<=(n-1)*m;i++)for(let j=0;j<=q;j++){const u=i/m,v=.04+.96*j/q,f=u%1;P.push(...at(u,v));c.copy(K1).lerp(C(0x1f7a72),smooth(.05,.6,v)).lerp(C(0xc24a2c),smooth(.55,1,v)*.9).multiplyScalar(.75+.35*Math.sin(f*PI));K.push(c.r,c.g,c.b);if(i<(n-1)*m&&j<q){const k=i*(q+1)+j;I.push(k,k+1,k+q+1,k+1,k+q+2,k+q+1)}}
 const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('color',new T3.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();
 for(let i=0;i<n;i++){const a=at(Math.min(i,n-1.0001),.03),b=at(Math.min(i,n-1.0001),.55),e=at(Math.min(i,n-1.0001),1.12);spn.push([tint(tube([a,b,e],t=>.030*(1-t*.86)+.001,12,7),(c,t)=>c.copy(K0).lerp(K4,smooth(.3,1,t)*.7))])}const sg2=mergeG(spn);
 for(const s of[-1,1]){const f=new T3.Group();f.position.set(s*.60,.14,-.10);head.add(f);const w=new T3.Group();w.scale.x=s;f.add(w);add(g,finM,0,0,0,w,{cast:1});add(sg2,skinM,0,0,0,w,{cast:1});fins.push(f)}}

// ---------- the uniform
const gold=std({color:C(0xf2bd5a),metalness:1,roughness:.26,envMapIntensity:1.5,emissive:C(0x3a2208),emissiveIntensity:.5});
const navy=std({color:C(0x0b2038),roughness:.78,envMapIntensity:.45,vertexColors:false,side:T3.DoubleSide});fuzz(navy,0x2c6a8a,.10);
const redM=std({color:C(0x7a1018),roughness:.5,envMapIntensity:.6,side:T3.DoubleSide}),patent=std({color:C(0x05080c),roughness:.13,envMapIntensity:1.5,side:T3.DoubleSide});
const barn=new T3.LatheGeometry([[.0,0],[1,0],[.82,.5],[.5,.95],[.36,.95],[.30,.55],[0,.45]].map(p=>new T3.Vector2(...p)),9),barnM=std({color:C(0xb8ab88),roughness:.85,envMapIntensity:.3});
const clump=(L,x,y,z,n,sp,rx,rz,r=.035)=>{for(let i=0;i<n;i++){const a=i*2.4,q=sp*S2(i/n),k=r*(.55+.6*((i*7%5)/4));L.push([barn,TR(x,y,z,rx,0,rz).multiply(TR(Math.cos(a)*q,0,Math.sin(a)*q,Math.sin(a)*.3,a,-Math.cos(a)*.3,k))])}};
// peaked cap, worn at an angle
const hat=new T3.Group();hat.position.set(.0,.47,-.02);hat.rotation.set(-.05,0,-.085);head.add(hat);
{const lift=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i),k=smooth(.16,.42,y);p.setY(i,y+k*(.15*smooth(-.5,.8,z)-.03));p.setZ(i,z*.94)}g.computeVertexNormals();return g};
 const pr=[[.585,.0],[.590,.15],[.66,.22],[.84,.33],[.875,.385],[.845,.43],[.60,.455],[.0,.43]].map(p=>new T3.Vector2(...p));add(lift(new T3.LatheGeometry(new T3.SplineCurve(pr).getPoints(40),72)),navy,0,0,0,hat,{cast:1});
 const pipe=lift(new T3.TorusGeometry(.872,.016,8,90).rotateX(PI/2).translate(0,.388,0));add(pipe,gold,0,0,0,hat,{cast:1});
 const band=new T3.CylinderGeometry(.600,.596,.15,72,1,true).scale(1,1,.94).translate(0,.085,0);add(band,patent,0,0,0,hat);for(const y of[.018,.152])add(new T3.TorusGeometry(.603,.011,8,80).rotateX(PI/2).scale(1,1,.94),gold,0,y,0,hat);
 // visor
 const nu=36,nv=8,P=[],I=[],rimP=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const u=(i/nu*2-1),a=u*1.22,v=j/nv,w=.34*Math.pow(Math.cos(u*PI/2),.55),r=.592+w*v,x=Math.sin(a)*r,z=Math.cos(a)*r*.94,y=.012-.05*u*u*v-.155*v*v*Math.cos(u*PI/2)-.035*v;P.push(x,y,z);if(j==nv&&i%2==0)rimP.push([x,y,z]);if(i<nu&&j<nv){const k=i*(nv+1)+j;I.push(k,k+1,k+nv+1,k+1,k+nv+2,k+nv+1)}}
 const v=new T3.BufferGeometry();v.setAttribute('position',new T3.Float32BufferAttribute(P,3));v.setIndex(I);v.computeVertexNormals();add(v,patent,0,0,0,hat,{cast:1});add(tube(rimP,()=>.013,60,7),gold,0,0,0,hat);
 // gold oak on the visor
 const leaf=new T3.SphereGeometry(1,10,8),L=[];for(let i=-6;i<=6;i++){if(!i)continue;const a=i*.135,r=.755-.012*Math.abs(i),q=Math.abs(i)/6;for(const o of[-1,1])L.push([leaf,TR(Math.sin(a)*(r+o*.028),.012-.034*(1-q*.4)-.018+.004,Math.cos(a)*(r+o*.028)*.94,.25,a+o*.6+(i>0?1.2:-1.2),0,.017,.009,.044)])}
 // braid: two cords twisted over the visor
 for(const o of[0,PI]){const T=[];for(let i=0;i<=40;i++){const a=(i/40*2-1)*1.30,b=i*1.15+o;T.push([Math.sin(a)*(.615+.014*Math.cos(b)),.052+.016*Math.sin(b),Math.cos(a)*(.615+.014*Math.cos(b))*.94])}L.push([tube(T,()=>.013,150,6)])}
 for(const s of[-1,1])L.push([new T3.SphereGeometry(.034,14,10),TR(s*.594,.056,.155)]);
 // badge: an anchor in a wreath
 const A=new T3.Matrix4().compose(new V3(0,.285,.735),new Q4().setFromEuler(new T3.Euler(.16,0,0)),new V3(1.12,1.12,1.12)),B=(g,m=TR())=>L.push([g,A.clone().multiply(m)]);
 B(new T3.TorusGeometry(.032,.011,8,20),TR(0,.105,.03));B(new T3.CylinderGeometry(.013,.016,.19,10),TR(0,-.01,.03));B(new T3.CylinderGeometry(.011,.011,.12,8),TR(0,.055,.03,0,0,PI/2));B(tube([[-.088,-.035,.03],[-.062,-.092,.03],[0,-.118,.032],[.062,-.092,.03],[.088,-.035,.03]],t=>.008+.010*Math.sin(t*PI),24,8));for(const s of[-1,1])B(new T3.ConeGeometry(.026,.05,4),TR(s*.090,-.030,.03,0,0,s*.5));
 for(const s of[-1,1])for(let i=0;i<7;i++){const a=-2.0+i*.40,r=.150;for(const o of[-1,1])B(leaf,TR(s*-Math.cos(a+PI)*-r*1.0+s*o*.012,Math.sin(a)*r*.95,.012,0,.3*o,s*(a+PI/2)*-1+o*.55,.015,.034,.010))}
 B(new T3.SphereGeometry(.020,12,8),TR(0,-.155,.02));add(mergeG(L),gold,0,0,0,hat,{cast:1});const en=add(new T3.CylinderGeometry(.118,.126,.03,36).rotateX(PI/2),redM,0,.285,.728,hat);en.rotation.x=.16;
 const Bn=[];clump(Bn,-.60,.30,.40,9,.11,.6,.75,.036);clump(Bn,.56,.43,.02,6,.09,-.1,-.35,.030);add(mergeG(Bn),barnM,0,0,0,hat,{cast:1})}
// the lure: a ship's lamp grown on a stalk
add(tint(tube([[.30,.44,.40],[.48,.66,.56],[.78,.92,.70],[1.06,.86,.82],[1.14,.58,.88],[1.10,.33,.86]],t=>.040*(1-t*.62)+.004*Math.sin(t*60)*(1-t),60,10),(c,t)=>c.copy(K0).lerp(K1,smooth(.1,.6,t)*.8)),skinM,0,0,0,head,{cast:1});
const lure=add(new T3.SphereGeometry(.078,24,18),new T3.MeshBasicMaterial({color:C(0xffe9a0,5)}),lureP.x,lureP.y,lureP.z,head);
{const L=[[new T3.CylinderGeometry(.030,.070,.045,16),TR(0,.118,0)],[new T3.CylinderGeometry(.018,.024,.05,12),TR(0,.155,0)],[new T3.TorusGeometry(.030,.008,8,18),TR(0,.190,0)],[new T3.CylinderGeometry(.062,.040,.030,16),TR(0,-.108,0)],[new T3.SphereGeometry(.018,10,8),TR(0,-.135,0)],[new T3.TorusGeometry(.106,.007,6,30).rotateX(PI/2)]];for(let i=0;i<5;i++)L.push([tube([[.058,.10,0],[.102,.045,0],[.106,0,0],[.092,-.055,0],[.052,-.10,0]],()=>.007,14,6),TR(0,0,0,0,i*PI*.4,0)]);add(mergeG(L),gold,lureP.x,lureP.y,lureP.z,head)}
const lureH=add(new T3.PlaneGeometry(1.7,1.7),new T3.ShaderMaterial({uniforms:{k:{value:1},col:{value:C(0xffc860)}},transparent:true,depthWrite:false,depthTest:false,blending:T3.AdditiveBlending,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k;uniform vec3 col;void main(){float r=length(u);gl_FragColor=vec4(col*(exp(-r*6.5)*.42+exp(-r*r*70.)*.5)*k*smoothstep(1.,.6,r),1.);}'}),lureP.x,lureP.y,lureP.z,head);lureH.renderOrder=8;

// ---------- the grip. GA: where on the guard rail he holds on (clock angle); the rail never turns, so the hands never let go
const GA=1.0,gx=Math.sin(GA)*GR,gy=WY+Math.cos(GA)*GR,gz=WZ+GZ-HZ;
const gripM=new T3.Matrix4().makeBasis(new V3(Math.cos(GA),-Math.sin(GA),0),new V3(Math.sin(GA),Math.cos(GA),0),new V3(0,0,1)).setPosition(gx,gy,gz);// x along the rail, y outward, z to the player
const wrist=new V3(.02,.40,-.34).applyMatrix4(gripM),elbow=new V3(2.72,4.30,.02),should=new V3(1.02,4.56,-.04);
// coat: chest, shoulders and sleeves in one cloth, with folds that gather at the elbow
const cuffA=wrist.clone().lerp(elbow,.10),cuffB=wrist.clone().lerp(elbow,.42);
function sdCoat(x,y,z){const X=Math.abs(x);let d=sEll(X,y,z,0,3.75,-.05,1.02,1.15,.46);d=smin(d,sCap(X,y,z,.25,4.72,-.06,should.x,should.y,should.z,.24,.27),.22);
 const f=.014*Math.sin(X*19+y*7+Math.sin(z*8))*smooth(1.25,1.9,X)*smooth(2.95,2.2,X);let a=sCap(X,y,z,should.x,should.y,should.z,elbow.x,elbow.y,elbow.z,.28,.225)+f;
 const q=clamp((z-elbow.z)/(cuffA.z-elbow.z));a=smin(a,sCap(X,y,z,elbow.x,elbow.y,elbow.z,cuffA.x,cuffA.y,cuffA.z,.235,.165)+.012*Math.sin(q*26)*Math.sin(q*PI),.10);
 d=smin(d,a,.14);return smin(d,sCap(X,y,z,cuffB.x,cuffB.y,cuffB.z,cuffA.x,cuffA.y,cuffA.z,.205,.225),.012)}
add(nets(sdCoat,[-3.05,3.10,-.60],[3.05,5.06,1.15],.045),navy,0,0,0,arms,{cast:1});
{const L=[],R2=[],q=new Q4().setFromUnitVectors(new V3(0,0,1),elbow.clone().sub(wrist).normalize()),ring=(k,r,w)=>both(new T3.TorusGeometry(r,w,8,44),new T3.Matrix4().compose(wrist.clone().lerp(elbow,k),q,new V3(1,1,1)));
 L.push(...ring(.085,.216,.018),...ring(.17,.226,.014),...ring(.23,.222,.014),...ring(.29,.218,.014),...ring(.43,.205,.016));R2.push(...both(new T3.CylinderGeometry(.205,.175,.16,36,1,true).rotateX(PI/2),new T3.Matrix4().compose(wrist.clone().lerp(elbow,.12),q,new V3(1,1,1))));
 add(mergeG(L),gold,0,0,0,arms,{cast:1});add(mergeG(R2),redM,0,0,0,arms)}
// epaulettes, lapels, collar, medal
{const L=[],F=[],e=TR(1.08,4.80,-.02,.05,0,-.20);L.push(...both(new T3.CylinderGeometry(.33,.36,.075,40).scale(1,1,.86),e));L.push(...both(new T3.TorusGeometry(.345,.036,8,44).rotateX(PI/2).scale(1,1,.86),e));L.push(...both(new T3.BoxGeometry(.42,.05,.30),e.clone().multiply(TR(-.40,.005,0))));L.push(...both(new T3.SphereGeometry(.045,14,10),e.clone().multiply(TR(-.52,.04,0))));
 for(let i=0;i<30;i++){const a=-2.1+i/29*4.2;F.push(...both(new T3.CylinderGeometry(.019,.024,.24+.02*(i%2),6),e.clone().multiply(TR(Math.cos(a)*.352,-.145,Math.sin(a)*.300,Math.sin(a)*-.16,0,Math.cos(a)*.16))))}
 const st5=new T3.TorusGeometry(.085,.016,6,5);L.push(...both(st5.rotateX(PI/2),e.clone().multiply(TR(0,.045,0))));
 for(let i=0;i<4;i++)L.push(...both(new T3.SphereGeometry(.052,14,10).scale(1,1,.6),TR(.40+.02*i,4.52-i*.26,.42)));
 L.push([new T3.TorusGeometry(.055,.014,8,24),TR(-.62,4.58,.36)],[new T3.SphereGeometry(.036,12,8),TR(-.62,4.58,.37)]);
 add(mergeG(L),gold,0,0,0,body,{cast:1});add(mergeG(F),gold,0,0,0,body,{cast:1});
 // collar: a tall fan behind the jaw, blood red inside
 const sheet=(o,n=40,m=8)=>{const P=[],I=[],edge=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=(i/n*2-1)*2.35,v=j/m,p=Math.pow(Math.abs(a)/2.35,3),r=.56+o+.26*v+.14*v*v+p*.10*v,h=.42+.20*smooth(1.0,2.0,Math.abs(a))-.10*smooth(2.1,2.35,Math.abs(a));P.push(Math.sin(a)*r*1.06,4.72+h*v-.10*p,-.06-Math.cos(a)*r*.72);if(j==m)edge.push(P.slice(-3));if(i<n&&j<m){const k=i*(m+1)+j;I.push(k,k+1,k+m+1,k+1,k+m+2,k+m+1)}}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return[g,edge]};
 const[a,ed]=sheet(.015),[b]=sheet(0);add(a,navy,0,0,0,body,{cast:1});add(b,redM,0,0,0,body);add(tube(ed,()=>.016,80,7),gold,0,0,0,body);
 // lapels and cravat
 const sh=new T3.Shape();sh.moveTo(.10,-1.0);sh.lineTo(.16,.10);sh.lineTo(.42,.34);sh.lineTo(.80,.18);sh.lineTo(.66,.02);sh.lineTo(.78,-.08);sh.closePath();const lp=new T3.ExtrudeGeometry(sh,{depth:.03,bevelSize:.012,bevelThickness:.012,bevelSegments:2});add(mergeG(both(lp,TR(0,4.50,.335,-.20,.28,0))),navy,0,0,0,body,{cast:1});
 const cr=[];for(let i=0;i<5;i++)cr.push([new T3.SphereGeometry(1,18,12),TR(rnd(.04),4.86-i*.12,.40+i*.03,.3,0,(i%2?1:-1)*.12,.19+.02*i,.085,.10)]);add(mergeG(cr),redM,0,0,0,body);
 const Bn=[];clump(Bn,1.62,4.80,-.05,8,.13,0,-.10,.040);clump(Bn,-1.75,4.77,.05,10,.15,.2,.10,.040);clump(Bn,-.95,5.0,-.02,5,.07,.1,.2,.028);add(mergeG(Bn),barnM,0,0,0,arms,{cast:1})}
// hands: palm behind the rail, four webbed fingers over the front, thumb hooked round from below. One skin
const hands=[];
// every finger lifts from the knuckle and the thumb swings open. aW: how much each vertex belongs to finger 1 to 4, aH: to the thumb.
// The lift angles are uniforms, so the fingers cost nothing. aW is smooth, so the webbing stretches between two fingers instead of tearing
const KN=[.235,-.035],TN=[.03,-.155],LIFT=[0,1].map(()=>({uF:{value:new T3.Vector4()},uH:{value:0}}));
const bends=(m,u,key)=>{const was=m.onBeforeCompile;m.onBeforeCompile=q=>{if(was)was(q);Object.assign(q.uniforms,u);const rot=`mat2 fr(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}`;
  q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aW;attribute float aH;uniform vec4 uF;uniform float uH;'+rot).replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal.yz=fr(uH*aH)*fr(-dot(aW,uF))*objectNormal.yz;')
   .replace('#include <project_vertex>',`{vec2 kn=vec2(${KN}),th=vec2(${TN});transformed.yz=fr(-dot(aW,uF))*(transformed.yz-kn)+kn;transformed.yz=fr(uH*aH)*(transformed.yz-th)+th;}\n#include <project_vertex>`)};m.customProgramCacheKey=()=>'bend'+key;return m};
{const fx=[-.225,-.075,.075,.215],fl=[.93,1.04,1.0,.86],fr2=[.060,.064,.062,.054],RB=.075,caps=[],claws=[],cp2=(a,b,r,s)=>caps.push([...a,...b,r,s]);
 fx.forEach((x,i)=>{const r=fr2[i],o=RB+r*.86,sp=x*.24,k=fl[i],p=[[x*.80,.20,-.20],[x,.245*k,-.035],[x+sp*.35,.165*k,.150],[x+sp*.55,.005,o+.028],[x+sp*.6,-.128*k,.085+r*.35]];// knuckle, first joint, over the front, and curled in under
  for(let j=0;j<4;j++)cp2(p[j],p[j+1],r*[1.16,1.12,1.0,.90][j],r*[1.12,1.0,.90,.70][j]);p.slice(1,4).forEach((q,j)=>cp2(q,[q[0]+.001,q[1],q[2]],r*[1.24,1.17,1.05][j],r*[1.24,1.17,1.05][j]));claws.push([p[4],p[3],r])});
 cp2([-.15,.17,-.20],[.15,.17,-.20],.105,.10);cp2([0,.20,-.20],[.02,.38,-.33],.150,.125);cp2([-.17,.06,-.155],[.17,.06,-.155],.075,.07);
 const th=[[-.17,.15,-.20],[-.315,.03,-.155],[-.372,-.110,-.045],[-.392,-.098,.062]];cp2(th[0],th[1],.092,.076);cp2(th[1],th[2],.072,.062);cp2(th[2],th[3],.062,.044);claws.push([th[3],th[2],.060]);
 const sd=(x,y,z)=>{let d=9;for(const c of caps){const e=sCap(x,y,z,c[0],c[1],c[2],c[3],c[4],c[5],c[6],c[7]);if(e<d+.03)d=smin(d,e,.026)}
  // webbing: a thin skin that dips between the fingers
  for(let i=0;i<3;i++){const x0=fx[i],x1=fx[i+1],t=clamp((x-x0)/(x1-x0)),sag=Math.sin(t*PI);if(x<x0-.02||x>x1+.02)continue;const w=Math.max(Math.abs(S2((y*.95)**2+(z*1.05)**2)-(.178-.030*sag))-.012,-(z*.75+y*.66-.02+.0*sag),(z*.62-y*.78)-.045+.075*sag,x0-x,x-x1);d=smin(d,w,.022)}
  return Math.max(d,(RB-.004)-S2(y*y+z*z))};
 const pale=C(0x7aa48c);const g=nets(sd,[-.50,-.24,-.44],[.42,.52,.27],.0165,(c,x,y,z,a,b,e,ao)=>{const n=mot(x*2.6,y*2.6,z*2.6);c.copy(K0).lerp(pale,smooth(-.02,-.16,y)*.5);c.lerp(K1,smooth(.05,.30,y)*.55);if(n>.2)c.lerp(K1,(n-.2)*.8);let k=1;for(const q of caps)if(Math.abs(q[0]-q[3])<.0011&&q[1]==q[4])k=Math.min(k,S2((x-q[0])**2+(y-q[1])**2+(z-q[2])**2)/(q[6]*1.35));c.lerp(K3,(1-smooth(.75,1.05,k))*.28);c.multiplyScalar(.28+.72*smooth(.05,.9,ao))});
 const clawG=mergeG(claws.map(([p,q,r])=>{const d=new V3(p[0]-q[0],p[1]-q[1],p[2]-q[2]).normalize(),P=new V3(...p),a=P.clone().addScaledVector(d,-.02),b=P.clone().addScaledVector(d,.060).add(new V3(0,0,-.004)),e=P.clone().addScaledVector(d,.135).add(new V3(0,0,-.035));return[tube([a.toArray(),b.toArray(),e.toArray()],t=>r*.66*Math.pow(1-t,.7)+.001,12,8)]}));
 {// finger i owns capsules i*7 to i*7+3; the thumb owns three after the palm
  const seg=(p,c)=>{const a=[c[3]-c[0],c[4]-c[1],c[5]-c[2]],w=[p[0]-c[0],p[1]-c[1],p[2]-c[2]],t=clamp((a[0]*w[0]+a[1]*w[1]+a[2]*w[2])/(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]||1));return[S2((w[0]-a[0]*t)**2+(w[1]-a[1]*t)**2+(w[2]-a[2]*t)**2)-mix(c[6],c[7],t),t]};
  for(const G of[g,clawG]){const P=G.attributes.position,W=new Float32Array(P.count*4),H=new Float32Array(P.count);
   for(let i=0;i<P.count;i++){const p=[P.getX(i),P.getY(i),P.getZ(i)];if(G===clawG){const n=i/(P.count/5)|0;n>3?H[i]=1:W[i*4+n]=1;continue}let sum=0,best=9,part=0;const k=[];
    for(let f=0;f<4;f++){let d=9,on=0;for(let j=0;j<4;j++){const[e,t]=seg(p,caps[f*7+j]);if(e<d){d=e;on=j==0?0:j==1?smooth(0,.7,t):1}}const w=1/(Math.max(0,d)+.006)**3;k.push(w);sum+=w;part+=w*on;best=Math.min(best,d)}
    let td=9,to=0;for(let j=0;j<3;j++){const[e,t]=seg(p,caps[31+j]);if(e<td){td=e;to=j?1:smooth(.35,1,t)}}
    const pd=Math.min(seg(p,caps[28])[0],seg(p,caps[29])[0],seg(p,caps[30])[0]);
    if(td<best&&td<pd+.02)H[i]=to;else for(let f=0;f<4;f++)W[i*4+f]=k[f]/sum*(part/sum)}
   G.setAttribute('aW',new T3.BufferAttribute(W,4));G.setAttribute('aH',new T3.BufferAttribute(H,1))}}
 const clawM=()=>std({color:C(0x120c08),roughness:.18,envMapIntensity:1.4});
 for(const s of[-1,1]){const w=new T3.Group(),h=new T3.Group();w.scale.x=s;arms.add(w);h.applyMatrix4(gripM);h.q0=h.quaternion.clone();w.add(h);const u=LIFT[hands.length];add(g,bends(hide({roughness:.32}),u,'skin'),0,0,0,h,{cast:1});add(clawG,bends(clawM(),u,'claw'),0,0,0,h,{cast:1});h.p0=h.position.clone();hands.push(h)}}

// ---------- particles
const NS=700,sp=new Float32Array(NS*3),sc=new Float32Array(NS*3),ss=new Float32Array(NS),sv=new Float32Array(NS*4);let si=0;
const ptMat=(vs,u={})=>new T3.ShaderMaterial({uniforms:Object.assign({uT,uPx:{value:900}},u),transparent:true,depthWrite:false,blending:T3.AdditiveBlending,vertexShader:vs,fragmentShader:'varying vec3 c;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;gl_FragColor=vec4(c*(exp(-d*5.)),1.);}'});
const sg=new T3.BufferGeometry();sg.setAttribute('position',new T3.BufferAttribute(sp,3));sg.setAttribute('col',new T3.BufferAttribute(sc,3));sg.setAttribute('sz',new T3.BufferAttribute(ss,1));
const sparkM=ptMat('attribute vec3 col;attribute float sz;uniform float uPx;varying vec3 c;void main(){c=col*sz*3.;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(40.,uPx*.05*sz/-p.z);gl_Position=projectionMatrix*p;}'),sparks=new T3.Points(sg,sparkM);sparks.frustumCulled=false;sparks.renderOrder=8;scene.add(sparks);
const tc=new T3.Color();function burst(n,hex,p,o=hubP){tc.copy(C(hex));while(n--){const j=si++%NS,a=Math.random()*6.283,u=Math.random();sv[j*4]=Math.cos(a)*p*(.2+u);sv[j*4+1]=(.3+Math.random())*p*.9;sv[j*4+2]=Math.sin(a)*p*(.2+u);sv[j*4+3]=.5+Math.random()*.8;sp[j*3]=o.x;sp[j*3+1]=o.y;sp[j*3+2]=o.z;sc[j*3]=tc.r+.15;sc[j*3+1]=tc.g+.05;sc[j*3+2]=tc.b}}
const emb=(()=>{const n=320,p=new Float32Array(n*3),r=new Float32Array(n*3);for(let i=0;i<n*3;i++){p[i]=Math.random();r[i]=Math.random()}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('r',new T3.BufferAttribute(r,3));
 const m=new T3.Points(g,ptMat('attribute vec3 r;uniform float uT,uPx,uAmt;varying vec3 c;void main(){float t=fract(position.y+uT*(.02+.05*r.x));vec3 q=vec3((position.x-.5)*13.,t*7.-.5,(position.z-.5)*9.+.5);q.x+=sin(uT*.6+r.y*20.+t*9.)*.35;q.z+=cos(uT*.5+r.z*20.+t*7.)*.3;float k=step(r.z,uAmt)*sin(t*3.14)*(.55+.45*sin(uT*8.*r.y+r.x*30.));c=vec3(2.6,.7,.12)*k;vec4 p=modelViewMatrix*vec4(q,1.);gl_PointSize=min(26.,uPx*(.016+.026*r.y)/-p.z);gl_Position=projectionMatrix*p;}',{uAmt:{value:.35}}));m.frustumCulled=false;m.renderOrder=8;scene.add(m);return m})();

// ---------- bubbles, plankton, silt
const bub=(()=>{const n=260,p=new Float32Array(n*3),r=new Float32Array(n*3);for(let i=0;i<n*3;i++){p[i]=Math.random();r[i]=Math.random()}const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(p,3));g.setAttribute('r',new T3.BufferAttribute(r,3));
 const m=new T3.Points(g,new T3.ShaderMaterial({uniforms:{uT,uPx:{value:900},uAmt:{value:.4},uSp:{value:0}},transparent:true,depthWrite:false,blending:T3.AdditiveBlending,
 vertexShader:'attribute vec3 r;uniform float uT,uPx,uAmt,uSp;varying float b;varying float k;void main(){float t=fract(position.y+(uT*(.03+.06*r.x)+uSp*(.4+r.x)));vec3 q=vec3((position.x-.5)*13.,t*8.-.2,(position.z-.5)*8.);q.x+=sin(uT*1.2+r.y*20.+t*14.)*.12;b=step(.45,r.y);k=step(r.z,uAmt)*sin(t*3.14)*(b>.5?1.:.5+.5*sin(uT*2.+r.x*30.));vec4 p=modelViewMatrix*vec4(q,1.);gl_PointSize=min(40.,uPx*(b>.5?.02+.045*r.x:.014)/-p.z);gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying float b,k;void main(){if(k<.01)discard;vec2 p=gl_PointCoord*2.-1.;float d=length(p);if(d>1.)discard;vec3 c=b>.5?vec3(.35,.85,.85)*(smoothstep(.6,.92,d)*smoothstep(1.,.92,d)*.8+.05+smoothstep(.28,.0,length(p-vec2(-.35,-.4)))*1.1):vec3(.25,1.1,.9)*exp(-d*d*5.);gl_FragColor=vec4(c*k,1.);}'}));m.frustumCulled=false;m.renderOrder=8;scene.add(m);return m})();
const VBB='varying vec2 u;varying vec3 w;void main(){u=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}';const smokeA={value:1};
const silt=(w,h,x,y,z,flat,k,s)=>{const m=add(new T3.PlaneGeometry(w,h),new T3.ShaderMaterial({uniforms:{uT,uRise,uFrz,nT:{value:noiseT},k:{value:k},s:{value:s},uAmt:smokeA},transparent:true,depthWrite:false,side:T3.DoubleSide,vertexShader:VBB,
 fragmentShader:`varying vec2 u;uniform float uT,k,s,uAmt,uRise,uFrz;uniform sampler2D nT;void main(){vec2 p=u*vec2(${(w/9).toFixed(2)},${(h/9).toFixed(2)})+s;float a=texture2D(nT,p*.55+vec2(uT*.010,uT*.004)).r;float b=texture2D(nT,p*1.1+a*.35-vec2(uT*.013,-uT*.007)).r;float d=smoothstep(.42,.80,a*.5+b*.62);vec2 e=smoothstep(0.,.35,u)*smoothstep(1.,.65,u);gl_FragColor=vec4(mix(vec3(.02,.10,.12),vec3(.10,.34,.34),max(uRise*.7,uFrz))*(.5+b),d*e.x*e.y*k*uAmt);}`}),x,y,z);if(flat)m.rotation.x=-PI/2;m.renderOrder=flat?2:5;return m};
const fogs=[silt(14,9,0,.16,1.5,1,.5,.1),silt(14,6,0,2.4,-2.6,0,.45,.2),silt(12,4,0,.9,2.4,0,.16,.8)];
// light shafts from the skylight
const shafts=[[-2.2,-.16,.9],[1.6,.20,1.15],[3.6,.06,.7]].map(([x,r,w],i)=>{const m=add(new T3.PlaneGeometry(w*1.7,9),new T3.ShaderMaterial({uniforms:{uT,uRise,uFrz,sh:shaftU,nT:{value:noiseT},s:{value:i*.37}},transparent:true,depthWrite:false,side:T3.DoubleSide,blending:T3.AdditiveBlending,vertexShader:VBB,fragmentShader:'varying vec2 u;uniform float uT,uRise,uFrz,s;uniform vec3 sh;uniform sampler2D nT;void main(){float n=texture2D(nT,vec2(u.x*.5+s,uT*.012+s)).r*texture2D(nT,vec2(u.x*.9-uT*.01,s)).g*3.2;float e=pow(sin(u.x*3.1416),1.5);gl_FragColor=vec4(sh*n*e*smoothstep(0.,.6,u.y)*(.035+uRise*.26+uFrz*.08),1.);}'}),x,4.4,-1.6-i*.3);m.rotation.z=r;m.renderOrder=7;return m});
// a shoal that lives in the ballroom
const NFi=26,fishI=new T3.InstancedMesh((()=>{const s=new T3.Shape();s.moveTo(.16,0);s.quadraticCurveTo(.04,.075,-.08,.015);s.lineTo(-.17,.07);s.lineTo(-.14,0);s.lineTo(-.17,-.07);s.lineTo(-.08,-.015);s.quadraticCurveTo(.04,-.075,.16,0);return new T3.ExtrudeGeometry(s,{depth:.012,bevelSize:.008,bevelThickness:.014,bevelSegments:2})})(),std({color:C(0xffa050),metalness:.6,roughness:.25,envMapIntensity:1.6,emissive:C(0x5a2408),emissiveIntensity:.5}),NFi),fr=Array.from({length:NFi},(_,i)=>({o:Math.random()*6.28,s:.35+Math.random()*.12,h:rnd(.7),r:rnd(.8),w:Math.random()*6}));fishI.frustumCulled=false;scene.add(fishI);const dmy=new T3.Object3D();
// coin fountain
const RN=200,rain=new T3.InstancedMesh(cyl(.07,.07,.016,16),std({color:C(0xffcf5a),metalness:1,roughness:.22,envMapIntensity:1.6,emissive:C(0x7a4c08),emissiveIntensity:.5}),RN),rv=Array.from({length:RN},()=>({l:0,x:0,y:-9,z:0,v:0,vx:0,vz:0}));rain.frustumCulled=false;scene.add(rain);
function shower(n,from){for(const r of rv){if(n<=0)break;if(r.l<=0){r.l=2.6;if(from){r.x=from.x+rnd(.3);r.y=from.y;r.z=from.z+.2;r.v=2.5+Math.random()*3.2;r.vx=rnd(5);r.vz=.4+Math.random()*2}else{r.x=rnd(7);r.y=6+Math.random()*3;r.z=.6+Math.random()*2.6;r.v=0;r.vx=rnd(.8);r.vz=0}n--}}}
// bottle that bobs past
const bot=new T3.Group();scene.add(bot);bot.visible=false;{const pr=[[0,-.30],[.13,-.29],[.15,-.24],[.15,.04],[.12,.13],[.052,.20],[.05,.34],[.065,.35],[.065,.39],[.045,.40]].map(p=>new T3.Vector2(...p));add(new T3.LatheGeometry(pr,28),new T3.MeshPhysicalMaterial({color:C(0x3ad0a8),roughness:.06,transparent:true,opacity:.55,envMapIntensity:2,emissive:C(0x0a6a50),emissiveIntensity:.8,side:T3.DoubleSide}),0,0,0,bot);add(cyl(.045,.04,.12,12),std({color:C(0x9a6a3a)}),0,.42,0,bot);const sc=add(cyl(.05,.05,.30,12),std({color:C(0xf4e6bc),emissive:C(0x8a7440),emissiveIntensity:.7}),0,-.08,0,bot);sc.rotation.z=.2;add(new T3.TorusGeometry(.055,.012,6,16),new T3.MeshBasicMaterial({color:C(0xff3a2a,1.5)}),0,-.08,0,bot).rotation.x=PI/2}
let botOn=false,botK=0;
const waveR=add(new T3.RingGeometry(.92,1,96),new T3.MeshBasicMaterial({color:C(0x7ff0e0,1.6),transparent:true,opacity:0,depthWrite:false,blending:T3.AdditiveBlending}),0,WY,WZ+.3);
// ---------- lights
scene.add(new T3.HemisphereLight(C(0xa8f0f0),C(0x0c4450),.6));
const key=new T3.SpotLight(C(0xffe2b8),2.4,16,.60,.8,1);key.position.set(1.4,6.9,6);key.target.position.set(0,3,0);scene.add(key,key.target);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.near=2;key.shadow.camera.far=13;key.shadow.radius=5;key.shadow.bias=-.0006;key.shadow.normalBias=.02;
const pl=(c,i,x,y,z,d)=>{const l=new T3.PointLight(C(c),i,d,1.6);l.position.set(x,y,z);scene.add(l);return l};
const lureL=pl(0xffd070,2,1.15,5.95,1.25,4.5),rimL=pl(0x20e0d0,4,-2.9,5.2,-1.5,8),rimR=pl(0xff60b0,2.6,2.9,5.4,-1.5,8),portL=pl(0x30b0c0,2,0,4,-2.7,9),front=pl(0xffc890,.9,0,2.4,5.6,10),lowL=pl(0xffb050,1.2,0,.7,1.8,6);

// ---------- one look per voyage: same room, deeper water
const THEMES=[
 {bg:0x020a10,fog:0x06242e,tint:[.94,1.05,1.06],sea:[1,1,1],wall:0xffffff,wood:0x0f3038,drape:0x0c4a52,floor:0xffffff,rimL:0x20e0d0,rimR:0xff60b0,port:0x30b0c0,bulb:0xffb450,jelly:[0x46ffe0,0xff70c8,0x7ab8ff],fish:0xffa050,shaft:[.25,.85,.82],amt:0},
 {bg:0x060414,fog:0x181040,tint:[1.00,.94,1.20],sea:[1.25,.62,1.75],wall:0x9a86ff,wood:0x241c50,drape:0x22124e,floor:0xb0a4ff,rimL:0x7050ff,rimR:0x20d0ff,port:0x6a50e0,bulb:0xb890ff,jelly:[0xa070ff,0x40d0ff,0xff80f0],fish:0x60e0ff,shaft:[.50,.38,1.1],amt:.4},
 {bg:0x0a0d0b,fog:0x27322a,tint:[1.10,1.08,.88],sea:[1.9,1.15,.75],wall:0xd8d8a0,wood:0x3a3c2a,drape:0x5a5a34,floor:0xe8e4c0,rimL:0xc8e890,rimR:0xffd080,port:0x90a868,bulb:0xfff0b0,jelly:[0xe8ffb0,0xffe0a0,0xb0ffd8],fish:0xe8e0c0,shaft:[.75,.80,.45],amt:.1},
 {bg:0x120403,fog:0x3a1008,tint:[1.20,.93,.82],sea:[4.2,.62,.34],wall:0xff8a60,wood:0x4a1a10,drape:0x7a2010,floor:0xffa888,rimL:0xff5a20,rimR:0xffa030,port:0xe04818,bulb:0xff7030,jelly:[0xff8040,0xffc050,0xff5060],fish:0x40d8c0,shaft:[1.1,.42,.18],amt:.3},
 {bg:0x030407,fog:0x10161e,tint:[.98,1.02,1.10],sea:[.9,.72,.85],wall:0x8c98a8,wood:0x20262e,drape:0x28303c,floor:0xa8b4c4,rimL:0xd8f0ff,rimR:0x90b0ff,port:0x7090b0,bulb:0xe8f4ff,jelly:[0xf0ffff,0xb0d0ff,0xe0e8ff],fish:0xd0e0f0,shaft:[.55,.68,.85],amt:0},
 {bg:0x12030c,fog:0x3a0c26,tint:[1.18,.90,1.02],sea:[3.4,.45,1.05],wall:0xff78a8,wood:0x4a1230,drape:0x801440,floor:0xff9cc0,rimL:0xff3080,rimR:0xffb040,port:0xd02868,bulb:0xffc060,jelly:[0xff60a0,0xffb060,0xd060ff],fish:0xffe080,shaft:[1.0,.30,.55],amt:.2}];
let TH=THEMES[0];const tintU={value:new V3(.94,1.05,1.06)};
const props=THEMES.map(()=>{const g=new T3.Group();g.visible=false;scene.add(g);return g}),lit=(c,k)=>new T3.MeshBasicMaterial({color:C(c,k)});
{// II: glowing tube worms crowd the pillars
 const w=std({color:C(0x2a2050),roughness:.6}),a=lit(0xb070ff,2.2),b=lit(0x40d8ff,2.2);for(const s of[-1,1])for(let i=0;i<16;i++){const x=s*(4.2+Math.random()*1.9),z=-2.3+Math.random()*1.5,h=.45+Math.random()*1.35,l=rnd(.35);add(tube([[x,0,z],[x+l*.4,h*.5,z+rnd(.1)],[x+l,h,z]],t=>.035+.012*t,10,7),w,0,0,0,props[1]);const c=add(new T3.ConeGeometry(.085,.17,9,1,true),i%3?a:b,x+l,h+.07,z,props[1]);c.rotation.x=PI;c.material.side=T3.DoubleSide}}
{// III: the ribs of a whale arch over the room
 const m=std({color:C(0xd8ceac),roughness:.62});for(let i=0;i<5;i++)for(const s of[-1,1]){const z=-2.9+i*1.0,k=1-i*.03;add(tube([[s*5.6*k,-.1,z],[s*6.3*k,2.6,z-.1],[s*5.2*k,5.6,z],[s*2.6*k,7.4,z+.1],[s*.35,7.85,z+.1]],t=>.15*Math.sin(PI*(.16+t*.74))+.03,34,9),m,0,0,0,props[2])}for(let i=0;i<9;i++){const v=add(new T3.SphereGeometry(.26,12,9),m,0,7.9,-3.2+i*.6,props[2]);v.scale.set(1.3,.8,.8)}}
{// IV: the floor has split, and something is hot underneath
 const m=lit(0xff5a18,2.6),r=std({color:C(0x1a0a08),roughness:.9});for(let i=0;i<13;i++){const s=i%2?1:-1;let x=s*(2.6+Math.random()*3.6),z=-2.6+Math.random()*4.6;const P=[[x,.02,z]];for(let k=0;k<4;k++)P.push([x+=rnd(.8),.02,z+=rnd(.8)]);const e=add(tube(P,t=>.030*Math.sin(PI*(.08+t*.84)),20,5),m,0,0,0,props[3]);e.scale.y=.35}
 for(const[x,z,h]of[[-5.7,-1.9,1.7],[5.8,-1.8,1.4],[-6.2,-.4,1.0],[6.2,-.2,1.2]]){add(new T3.CylinderGeometry(.16,.50,h,9),r,x,h/2,z,props[3]);const o=add(new T3.TorusGeometry(.15,.045,6,14),m,x,h,z,props[3]);o.rotation.x=PI/2}}
const eyesV=[];{// V: things that have never seen light, looking at yours
 for(let i=0;i<13;i++){const g=new T3.Group(),s=i%2?1:-1,d=.05+Math.random()*.05;g.position.set(s*(3.9+Math.random()*3),1.7+Math.random()*4.7,-3.1+Math.random()*.9);const m=lit([0xf4ffff,0xfff0b0,0xffb0a0][i%3],2.2);for(const q of[-1,1]){const e=add(new T3.SphereGeometry(d,10,8),m,q*d*1.7,0,0,g);e.scale.set(1,.72,.5)}g.o=Math.random()*20;props[4].add(g);eyesV.push(g)}}
{// VI: teeth, above and below
 const m=std({color:C(0xf0e2c4),roughness:.35}),gum=std({color:C(0x7a1838),roughness:.35});for(let i=0;i<19;i++){const x=(i-9)*.78,h=.9+(i*7%5)*.24;const t=add(new T3.ConeGeometry(.22,h,9),m,x,8.05-h/2,-2.55+Math.abs(x)*.09,props[5]);t.rotation.x=PI}add(tube([[-7.4,8.05,-1.9],[-3.5,8.12,-2.4],[0,8.12,-2.6],[3.5,8.12,-2.4],[7.4,8.05,-1.9]],()=>.30,40,9),gum,0,0,0,props[5]);
 for(const s of[-1,1])for(let i=0;i<6;i++){const h=.55+(i%3)*.25;add(new T3.ConeGeometry(.17,h,9),m,s*(5.4+i%2*.4),h/2,-1.9+i*.72,props[5])}}
function setVoyage(n){const i=Math.min(Math.max(1,n|0),6)-1;TH=THEMES[i];props.forEach((g,k)=>g.visible=k===i);scene.background=C(TH.bg);scene.fog.color=C(TH.fog);tintU.value.fromArray(TH.tint);uSea.value.fromArray(TH.sea);shaftU.value.fromArray(TH.shaft);
 wallM.color=C(TH.wall);woodM.color=C(TH.wood);drapeM.color=C(TH.drape);floor.material.color=C(TH.floor);rimL.color=C(TH.rimL);fishI.material.color=C(TH.fish);
 jellies.forEach((j,k)=>j.children.forEach((m,q)=>{m.material.uniforms.col.value=C(TH.jelly[(k+(q==1?1:0))%3])}))}

// ---------- post pipeline
const HF=T3.HalfFloatType,rt=(f=HF,o={})=>new T3.WebGLRenderTarget(4,4,Object.assign({type:f,minFilter:T3.LinearFilter,magFilter:T3.LinearFilter,depthBuffer:false},o));
const rtS=rt(HF,{depthBuffer:true}),rtL=rt(T3.UnsignedByteType),rtA=rt(T3.UnsignedByteType),rtA2=rt(T3.UnsignedByteType),rtM=rt(HF,{depthBuffer:true}),rtRay=rt(),B=[0,1,2,3,4].map(()=>rt());
if(hasDepth){rtS.depthTexture=new T3.DepthTexture(4,4);rtS.depthTexture.type=T3.UnsignedIntType}reflU.value=rtM.texture;
const px=()=>({value:new T3.Vector2()}),tx=t=>({value:t});
const POS='uniform sampler2D tD;uniform mat4 iP;vec3 vp(vec2 u){float d=texture2D(tD,u).r;vec4 p=iP*vec4(vec3(u,d)*2.-1.,1.);return p.xyz/p.w;}';
const mAO=pass(POS+`uniform vec2 px;uniform float pr,uT;void main(){vec3 p=vp(v);if(-p.z>40.){gl_FragColor=vec4(1.);return;}vec3 r=vp(v+vec2(px.x,0.)),l=vp(v-vec2(px.x,0.)),t=vp(v+vec2(0.,px.y)),b=vp(v-vec2(0.,px.y));
 vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(b.z-p.z)?t-p:p-b;vec3 n=normalize(cross(dx,dy));float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,o=0.;float R=.5,rs=R*pr/-p.z;
 for(int i=0;i<12;i++){float f=(float(i)+.5)/12.;float an=a+f*6.283*3.;vec2 d=vec2(cos(an),sin(an))*f*rs;d.x*=px.x/px.y;vec3 q=vp(v+d)-p;float dd=dot(q,q);o+=max(0.,dot(q,n)-.02+p.z*.0012)/(dd+.012)*sqrt(dd)*smoothstep(R*R*2.,0.,dd);}
 float ao=clamp(1.-o*1.75/12.*1.6,0.,1.);gl_FragColor=vec4(ao*ao,0.,0.,1.);}`,{tD:tx(rtS.depthTexture),iP:{value:cam.projectionMatrixInverse},px:px(),pr:{value:1},uT});
const mAB=pass(POS+`uniform sampler2D tA;uniform vec2 dir;void main(){float z=vp(v).z,s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 u=v+dir*float(i);float k=exp(-abs(vp(u).z-z)*7.)*(1.-abs(float(i))*.2);s+=texture2D(tA,u).r*k;w+=k;}gl_FragColor=vec4(s/w);}`,{tD:tx(rtS.depthTexture),iP:{value:cam.projectionMatrixInverse},tA:tx(null),dir:px()});
const mPre=pass(`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.);vec3 s=min(texture2D(t,v+o*px).rgb,vec3(12.));c+=s/(1.+max(s.r,max(s.g,s.b))*.25);}c*=.25;float l=max(c.r,max(c.g,c.b));c*=smoothstep(.55,1.5,l);gl_FragColor=vec4(c,1.);}`,{t:tx(null),px:px()});
const mDn=pass(`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture2D(t,v).rgb*4.;c+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v+px*vec2(-1.,1.)).rgb;gl_FragColor=vec4(c/8.,1.);}`,{t:tx(null),px:px()});
const mUp=pass(`uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=texture2D(t,v+vec2(x,y)*px).rgb*(x==0?2.:1.)*(y==0?2.:1.);gl_FragColor=vec4(c/16.*.85,1.);}`,{t:tx(null),px:px()},{blending:T3.CustomBlending,blendSrc:T3.OneFactor,blendDst:T3.OneFactor,transparent:true});
const mRay=pass(`uniform sampler2D t;uniform vec2 c;void main(){vec2 d=(c-v)/22.;vec2 u=v+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));float w=1.;vec3 s=vec3(0.);for(int i=0;i<18;i++){s+=texture2D(t,u).rgb*w;w*=.93;u+=d;}gl_FragColor=vec4(s/18.,1.);}`,{t:tx(null),c:px()});
const cu={tS:tx(rtS.texture),tB:tx(B[0].texture),tA:tx(rtA.texture),tY:tx(rtRay.texture),nT:tx(noiseT),kA:{value:1},kY:{value:.3},uT,asp:{value:1},ca:{value:.001},heat:{value:0},sh:{value:new T3.Vector4(.5,.5,0,0)},fl:{value:new T3.Vector4()},ex:{value:1.2},slow:{value:0},dan:{value:0},vig:{value:1},ctr:px(),blood:{value:0},tint:tintU};
const mCo=pass(`uniform sampler2D tS,tB,tA,tY,nT;uniform float kA,kY,uT,asp,ca,heat,ex,slow,dan,vig,blood;uniform vec4 sh,fl;uniform vec2 ctr;uniform vec3 tint;
 vec3 aces(vec3 c){mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(b*c,0.,1.);}
 void main(){vec2 u=v;if(heat>.001){vec2 n=texture2D(nT,v*vec2(1.2*asp,1.)*.8-vec2(0.,uT*.22)).rg-.48;u+=n*heat*.022*(1.1-v.y);}
 vec2 q=(v-sh.xy)*vec2(asp,1.);float r=length(q);float w=exp(-pow((r-sh.z)*11.,2.))*sh.w;u-=q/(r+.001)*w*.045/vec2(asp,1.);
 vec2 e=(u-ctr);float k=ca*(.35+dot(e,e)*4.)+w*.006;vec3 c=vec3(texture2D(tS,u-e*k*2.).r,texture2D(tS,u).g,texture2D(tS,u+e*k*2.).b);
 float ao=mix(1.,texture2D(tA,u).r,kA);float l=max(c.r,max(c.g,c.b));c*=mix(vec3(ao),vec3(1.),smoothstep(.6,1.6,l));
 c+=texture2D(tB,u).rgb*.27;c+=texture2D(tY,u).rgb*kY*vec3(.55,1.,.95);c+=fl.rgb*fl.w;c*=mix(tint,vec3(1.),blood);
 float g=dot(c,vec3(.25,.65,.1));c=mix(c,vec3(g)*vec3(.62,.98,1.05),slow*.5);c=mix(c,vec3(g*1.5+c.r*.25,c.g*.3,c.b*.25),blood*.45);
 vec2 vv=(v-ctr)*vec2(min(asp,1.5),1.);float vg=dot(vv,vv);c*=mix(1.,1./(1.+vg*vg*5.+vg*.7),vig);c+=vec3(.45,.02,.01)*dan*smoothstep(.12,.7,vg)*(.6+.4*sin(uT*5.));
 c=aces(c*ex);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.22);c+=vec3(.0,.006,.010)*(1.-c);
 float gr=fract(sin(dot(gl_FragCoord.xy+fract(uT)*vec2(71.,37.),vec2(12.9898,78.233)))*43758.5453)-.5;c+=gr*.026*(1.-g*.4);gl_FragColor=vec4(c,1.);}`,cu);
const mFX=pass(`uniform sampler2D t;uniform vec2 px;float L(vec3 c){return dot(c,vec3(.3,.59,.11));}void main(){vec3 m=texture2D(t,v).rgb;float a=L(texture2D(t,v+vec2(-1.,-1.)*px).rgb),b=L(texture2D(t,v+vec2(1.,-1.)*px).rgb),c=L(texture2D(t,v+vec2(-1.,1.)*px).rgb),d=L(texture2D(t,v+px).rgb),l=L(m);
 float mn=min(l,min(min(a,b),min(c,d))),mx=max(l,max(max(a,b),max(c,d)));if(mx-mn<max(.045,mx*.12)){vec3 w=(texture2D(t,v+vec2(0.,1.)*px).rgb+texture2D(t,v-vec2(0.,1.)*px).rgb+texture2D(t,v+vec2(1.,0.)*px).rgb+texture2D(t,v-vec2(1.,0.)*px).rgb)*.25;gl_FragColor=vec4(m+clamp((m-w)*.55,-.045,.045),1.);return;}vec2 D=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=1./(min(abs(D.x),abs(D.y))+max((a+b+c+d)*.03,.008));D=clamp(D*r,-8.,8.)*px;
 vec3 A=.5*(texture2D(t,v+D*(1./3.-.5)).rgb+texture2D(t,v+D*(2./3.-.5)).rgb),E=A*.5+.25*(texture2D(t,v-D*.5).rgb+texture2D(t,v+D*.5).rgb);float e=L(E);gl_FragColor=vec4(e<mn||e>mx?A:E,1.);}`,{t:tx(rtL.texture),px:px()});

// ---------- state
// "min" is the sharpness a step insists on even on an ordinary screen: 1.5 draws more pixels than the screen has and folds them down, which smooths every edge
// High never gives up resolution. If the device cannot keep up it drops the smoothing first, then the floor mirror and soft shading (h0 to h3). Auto goes on from there and lowers the resolution too
const Q={h0:{dpr:2,min:1.5,ao:1,refl:1,ray:1,sh:1},h1:{dpr:2,ao:1,refl:1,ray:1,sh:1},h2:{dpr:2,ao:0,refl:0,ray:1,sh:1},h3:{dpr:1.75,ao:0,refl:0,ray:0,sh:1},high:{dpr:2,ao:1,refl:1,ray:1,sh:1},medium:{dpr:1,ao:1,refl:0,ray:1,sh:1},low:{dpr:.75,ao:0,refl:0,ray:0,sh:0},
 // the steps auto walks down by itself. They never switch shadows off, because that would compile every shader again in the middle of a spin
 a0:{dpr:2,ao:1,refl:1,ray:1,sh:1},a1:{dpr:1.6,ao:0,refl:0,ray:1,sh:1},a2:{dpr:1.2,ao:0,refl:0,ray:1,sh:1},a3:{dpr:.85,ao:0,refl:0,ray:1,sh:1},a4:{dpr:.68,ao:0,refl:0,ray:0,sh:1}};
const WIDE=()=>W>1000||W>760&&H<=560;let W=1,H=1,q='high',frameMs=16,lastNow=0,slowFor=0,time=0,play=0,wantPlay=0,titleOn=false,phase=0,phT=0,shake=0,punch=0,zoom=0,slowK=0,frz=0,danger=0,riseT=0,riseV=0,caK=0,shT=9,shP=0,moodN='idle',moodT=0,blinkT=3,blink=0,lean=0,headX=0,headZ=0,headY=0,openJ=.12,dive=0,duelK=0,eyeT=0,eyeV=0,flapA=0,flapV=0,bulbT=0,lureK=1,waveK=0,bubK=0,inkT=0,hoverI=-1,angle=0,rang=0;
const ptr=new T3.Vector2(),look=new T3.Vector2(),shC=new T3.Vector2(.5,.5),flash=new T3.Vector4();let flashA=0;
const onPtr=e=>{ptr.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)};addEventListener('pointermove',onPtr,{passive:true});
const st={get info(){return{fps:Math.round(1000/frameMs),quality:q}}};
let glance=0;const gripA=[0,0],qa=new Q4(),xA=new V3(1,0,0),va=new V3(),vb=new V3(),qv=new V3(),cp=new V3(),cl=new V3();
function sizeAll(){const d=Math.min(Math.max(Math.min(window.devicePixelRatio||1,Q[q].dpr),Q[q].min||0),Math.max(1,Math.sqrt(7e6/(W*H)))),w=Math.max(2,Math.round(W*d)),h=Math.max(2,Math.round(H*d));R.setPixelRatio(1);R.setSize(w,h,false);
 rtS.setSize(w,h);rtL.setSize(w,h);const w2=w>>1||1,h2=h>>1||1;rtA.setSize(w2,h2);rtA2.setSize(w2,h2);rtM.setSize(w2,h2);rtRay.setSize(w>>2||1,h>>2||1);B.forEach((b,i)=>b.setSize(Math.max(1,w>>(i+1)),Math.max(1,h>>(i+1))));
 mAO.uniforms.px.value.set(1/w2,1/h2);mPre.uniforms.px.value.set(.75/w,.75/h);mFX.uniforms.px.value.set(1/w,1/h);cu.asp.value=w/h;sparkM.uniforms.uPx.value=bub.material.uniforms.uPx.value=h*1.1;setCam()}
let side1=1;
// the play view must fit the wheel, its handles and the Captain's cap between the dock and the top edge
function setCam(){const sw=W>1000?340:292,e=play*play*(3-2*play)*side1,usable=WIDE()?W-sw*e:W,a=usable/H;cam.aspect=W/H;cam.fov=clamp(Math.max(mix(50,56,e),2*Math.atan(Math.tan(mix(.40,.345,e))/a)*180/PI),40,92);
 const ox=WIDE()?sw*.5*e:0,oy=H*(WIDE()?.075:.085)*e;cam.setViewOffset(W,H,ox,oy,W,H);cam.updateProjectionMatrix();cu.ctr.value.set(.5-ox/W,.5+oy/H);mAO.uniforms.pr.value=cam.projectionMatrix.elements[5]*.5}
st.resize=(w,h)=>{W=Math.max(1,w);H=Math.max(1,h);sizeAll()};
let autoQ=true,fam='a',last=4,step=0,ups=0,was=0,dud=0,tick=0,fastFor=0;st.setQuality=(n,self)=>{if(n=='auto'||n=='high'){autoQ=true;fam=n=='high'?'h':'a';last=fam=='h'?3:4;step=clamp(self|0,0,last);ups=dud=was=0;n=fam+step}else if(!self)autoQ=false;if(!Q[n])return;q=n;key.castShadow=!!Q[n].sh;slowFor=0;sizeAll()};
const toScreen=(p,r)=>{va.copy(p).project(cam);const x=(va.x+1)*W/2,y=(1-va.y)*H/2;vb.copy(p).applyMatrix4(cam.matrixWorldInverse);return{x,y,r:r*cam.projectionMatrix.elements[5]*H/2/Math.max(.1,-vb.z)}};
// ---------- wheel api. Angles are clockwise radians; wedge i sits under the pointer when angle = -i*SEG
st.SEG=SEG;st.setWheel=w=>{faceState=w.map(x=>({...x}));faceDirty=true};
st.setAngle=(a,b)=>{angle=a;wheel.rotation.z=-a;if(b!=null){rang=b;ring8.rotation.z=-b}};
st.kick=(v,dir=1)=>{flapV=clamp(flapV+dir*v,-26,26)};
st.setGlow=list=>{for(let i=0;i<12;i++){const g=list&&list[i],t=tW[i];if(g){const c=C(g.c,g.k||1.4);t.r=c.r;t.g=c.g;t.b=c.b;t.a=g.a==null?1:g.a;t.p=g.p||0}else t.a=0}};
st.setHands=n=>extra.forEach((g,i)=>g.visible=i<n);st.setRing=v=>{const k=v?v.join():'';if(st.rk===k)return;st.rk=k;ringVals=v;ringMark.visible=!!v;ringT.redraw(ringDraw)};
const wc=new V3(0,WY,WZ+.1);st.wheelScreen=()=>toScreen(wc,RW);st.pointerScreen=()=>toScreen(qv.set(0,WY+RW+.1,WZ+.2),.2);
st.wedgeScreen=i=>{const a=i*SEG+angle;return toScreen(qv.set(Math.sin(a)*1.22,WY+Math.cos(a)*1.22,WZ+.1),.4)};
st.pickWheel=(x,y)=>{const c=st.wheelScreen(),dx=x-c.x,dy=y-c.y,d=Math.hypot(dx,dy)/c.r;const a=Math.atan2(dx,-dy);return{on:d<1.32,face:d>.43&&d<1.02,a,i:((Math.round((a-angle)/SEG)%12)+12)%12}};
st.setVoyage=setVoyage;st.flashRing=(i,v)=>{ringHi.rotation.z=-i*PI/4;ringHiK=v>1?1:.35};st.hubScreen=()=>toScreen(wc,.4);
st.paintWheel=c=>{const x=c.getContext('2d'),S=c.width;x.save();x.clearRect(0,0,S,S);x.beginPath();x.arc(S/2,S/2,S*.497,0,7);x.clip();drawFace(x,S);x.translate(S/2,S/2);x.fillStyle='#082630';x.beginPath();x.arc(0,0,S*.212,0,7);x.fill();x.strokeStyle='#e0b050';x.lineWidth=S*.007;x.stroke();x.restore()};
st.hoverWedge=i=>{hoverI=i};
st.setInk=b=>{inkT=b?1:0};st.setDuel=b=>{duelK=b?1:0;eyeT=b?1:0};st.setRise=(t,snap)=>{riseT=clamp(t);if(snap)riseV=riseT};
st.showBottle=b=>{botOn=!!b;if(b){bot.visible=true;botK=0}};st.hitBottle=(x,y)=>{if(!botOn)return false;const c=toScreen(bot.position,.4);return Math.hypot(x-c.x,y-c.y)<Math.max(50,c.r*1.4)};
if(document.fonts&&document.fonts.load)document.fonts.load('40px Limelight').then(()=>{faceDirty=true;ringT.redraw(ringDraw)}).catch(()=>{});
st.mood=(n,s=1.5)=>{moodN=n;moodT=n=='idle'?0:s};
function shock(p,o=wc){const s=toScreen(o,1);shC.set(s.x/W,1-s.y/H);shT=0;shP=p}
function doFlash(c,k){tc.copy(C(c));flash.set(tc.r,tc.g,tc.b,0);flashA=st.calm?k*.25:k}
const topP=new V3(0,WY+RW*.7,WZ+.3);
st.fx=(n,p=.5,c)=>{p=clamp(p);const col=c==null?0xffc060:c;switch(n){
 case'land':burst(16+p*70|0,col,1.6+p*2.6,topP);punch=Math.max(punch,.10+p*.35);shake=Math.max(shake,.012+p*.045);break;
 case'big':burst(60+p*160|0,col,3+p*3,topP);shock(.35+p*.6);doFlash(col,.12+p*.28);shower(20+p*90,topP);punch=1;caK=Math.max(caK,p);waveK=1;break;
 case'bank':shower(14+p*90,qv.copy(hubP));burst(40+p*80|0,0xffd070,3,hubP);doFlash(0xffc860,.08+p*.2);punch=Math.max(punch,.4);waveK=1;break;
 case'rain':shower(30+p*160);break;
 case'bite':doFlash(0x700810,.5);shake=Math.max(shake,.10+p*.12);caK=1;shock(.7);burst(80,0xff3a3a,3.5,topP);lureK=.05;break;
 case'kraken':doFlash(0x020608,1.4);shake=.26;caK=1;shock(1);burst(150,0x6040a0,4,hubP);lureK=0;eyeT=1;setTimeout(()=>{if(!duelK&&!phase)eyeT=0},2600);break;
 case'anchor':shake=Math.max(shake,.07);punch=Math.max(punch,.5);burst(26,0xffe0a0,2.4,topP);caK=Math.max(caK,.35);break;
 case'strike':burst(26,col,2.6,topP);shake=Math.max(shake,.05);punch=Math.max(punch,.35);waveK=.8;break;
 case'storm':doFlash(0x40ffe0,.5);shock(1);shake=.16;bubK=1;break;
 case'rise':doFlash(0x9ffff0,.55);shock(1);shake=.24;bubK=1.6;shower(120);break;
 case'flash':doFlash(col,.15+p*.6);break;case'shake':shake=Math.max(shake,p*.22);caK=Math.max(caK,p*.8);break}};
st.title=b=>{b=!!b;if(titleOn===b&&wantPlay==(b?0:1))return;titleOn=b;wantPlay=b?0:1;if(b)play=0};
st.finale=p=>{phase=p|0;phT=0;const v=phase!==4;[rig,cap,floor,back,left,right].forEach(o=>o.visible=v);jellies.forEach(j=>j.visible=v);shafts.forEach(j=>j.visible=v);props.forEach((g,i)=>g.visible=v&&TH===THEMES[i]);
 if(phase==1){shock(1);shake=.3;st.mood('shock',9);eyeT=0;botOn=false;riseT=1;bubK=2;doFlash(0x9ffff0,.8)}if(phase==2){shake=.12;st.mood('shock',60)}if(phase==3){shake=.2}
 if(phase==0){uFin.value=0;dive=0;eyeT=0;cu.blood.value=0;rig.position.y=WY;st.mood('idle')}};
// ---------- what his hands do while he waits. f: how far finger i is up at time t (4 is the thumb), palm: how far the hand leans off the rail
const hump=u=>u>0&&u<1?Math.sin(u*PI)**1.5:0,plate2=(t,d,e=.35)=>smooth(0,e,t)*smooth(d,d-e,t);
const FID={
 drum:{d:1.9,f(t,i){if(i>3)return 0;const o=[.27,.18,.09,0][i];let v=0;for(let r=0;r<3;r++)v=Math.max(v,hump((t-o-r*.5)/.30));return v*.62}},
 tap:{d:1.5,f:(t,i)=>i?i>3?0:hump(t/1.5)*.08:Math.max(hump(t/.28),hump((t-.46)/.28),hump((t-.92)/.28))*.72},
 ripple:{d:2.8,two:1,f:(t,i)=>i>3?0:Math.max(0,Math.sin(t*5.2-i*.95))*.55*plate2(t,2.8)},
 stretch:{d:2.8,two:1,palm:t=>hump(t/2.8)*.16,f:(t,i)=>hump((t-[.18,.12,.06,0,.25][i])/2.4)*[.92,.84,.88,1,.8][i]},
 twiddle:{d:3.2,palm:t=>plate2(t,3.2,.5)*.38,f:(t,i)=>plate2(t,3.2,.45)*(i>3?.65+.25*Math.sin(t*9):.62+.42*Math.sin(t*9-i*1.25))},
 slap:{d:1.1,palm:t=>Math.max(hump(t/.36),hump((t-.5)/.36))*.24,f:(t,i)=>Math.max(hump(t/.36),hump((t-.5)/.36))*(i>3?.4:.30)}};
let fid=null,fidT=0,fidW=2.2,fidWas='';const palmK=[0,0],wr=new V3(.02,.40,-.34),wq=new V3(),qb=new Q4();
function fidget(dt,M){
 if(fid&&(fidT+=dt)>FID[fid.k].d+.15)fid=null;
 if(M!=fidWas&&!fid&&!phase){if(M=='angry')fidW=0;if(M=='laugh')fidW=Math.min(fidW,.25)}fidWas=M;
 if(!fid&&!phase&&(fidW-=dt)<=0){const r=Math.random(),k=M=='angry'?r<.6?'drum':'slap':M=='laugh'?'slap':r<.26?'drum':r<.44?'ripple':r<.60?'tap':r<.84?'twiddle':'stretch';fid={k,h:Math.random()*2|0};fidT=0;fidW=2.2+Math.random()*3.2}
 for(let h=0;h<2;h++){const a=fid&&(FID[fid.k].two||fid.h==h)?FID[fid.k]:null,v=i=>(a?a.f(fidT,i):0)+(phase?0:i>3?.03:.035*(1+Math.sin(time*.9+i*1.3+h*2)));LIFT[h].uF.value.set(v(0),v(1),v(2),v(3));LIFT[h].uH.value=v(4);palmK[h]=a&&a.palm?a.palm(fidT):0}}
st.fidget=(k,h=0,t=0)=>{fid={k,h};fidT=t;fidW=5};
// ---------- frame
st.update=(dt,g)=>{
 g=g||{};dt=clamp(dt||0,0,.1);{const want=phase?0:1;if(side1!=want){side1+=(want-side1)*Math.min(1,dt*2.5);if(Math.abs(want-side1)<.002)side1=want}}
 const now=performance.now(),el=now-lastNow;lastNow=now;if(el>3&&el<200&&!document.hidden){frameMs=mix(frameMs,el,.08);
  if(autoQ){if(frameMs>20.5)slowFor+=el;else slowFor=Math.max(0,slowFor-el*2);fastFor=frameMs<17.6?fastFor+el:0;
   if(slowFor>900&&step<last&&dud<2){// if two steps down did not help, the screen itself is slow (a phone saving battery), so the picture gets its detail back
    dud=was&&frameMs>was*.92?dud+1:0;was=frameMs;if(dud>1)step=Math.max(1,step-2);else step++;fastFor=0;st.setQuality(fam+step,1);if(st.onStep)st.onStep(step)}
   else if(fastFor>20000&&step>1&&ups<1&&!g.speed){ups++;fastFor=was=dud=0;step--;st.setQuality(fam+step,1)}}}
 time+=dt;uT.value=time;phT+=dt;const sd=dt;
 slowK=damp(slowK,g.slow?1:0,6,dt);frz=damp(frz,g.storm?1:0,4,dt);uFrz.value=frz;danger=damp(danger,g.danger||0,3,dt);riseV=damp(riseV,riseT,.7,dt);uRise.value=riseV;eyeV=damp(eyeV,eyeT*(phase?0:1),1.6,dt);uEye.value=eyeV<.004?0:eyeV;
 play=wantPlay>play?Math.min(1,play+dt/1.7):Math.max(wantPlay,play-dt/1.7);
 if(titleOn&&!phase)st.setAngle(angle+dt*.35,rang-dt*.2);
 if(faceDirty&&faceState){faceDirty=false;faceC.redraw((x,w)=>drawFace(x,w))}
 // flapper: a damped spring the pegs push aside
 {const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let i=0;i<n;i++){flapV+=(-520*flapA-15*flapV)*h;flapA=clamp(flapA+flapV*h,-.62,.62)}flap.rotation.z=-flapA}
 for(let i=0;i<12;i++){const t=tW[i],v=uW[i],pu=t.p?.62+.38*Math.sin(time*t.p+i*.4):1;let a=t.a*pu;if(i==hoverI&&t.a<.9){if(a<.05){v.x=1.5;v.y=1.3;v.z=.7}a=Math.max(a,.65)}if(t.a>0){v.x=damp(v.x,t.r,18,dt);v.y=damp(v.y,t.g,18,dt);v.z=damp(v.z,t.b,18,dt)}v.w=damp(v.w,a,16,dt)}
 // bulbs chase faster with the wheel
 bulbT+=dt*(3+Math.min(26,Math.abs(g.speed||0)*2.2)+frz*14);for(let i=0;i<NB;i++){const on=((i-Math.floor(bulbT))%4+4)%4<1.5?1:.12;const c=phase==2?0x9ffff0:g.duel?0xff4a30:frz>.5?0x60ffe8:TH.bulb;tc.copy(C(c,on*(1.8+punch*2.6)));bulbs.setColorAt(i,tc)}bulbs.instanceColor.needsUpdate=true;
 // particles
 let any=false;for(let i=0;i<NS;i++){const l=sv[i*4+3];if(l<=0)continue;any=true;sv[i*4+3]=l-sd;sv[i*4+1]-=3.2*sd;const j=i*3,dr=Math.pow(.35,sd);sv[i*4]*=dr;sv[i*4+2]*=dr;sp[j]+=sv[i*4]*sd;sp[j+1]+=sv[i*4+1]*sd;sp[j+2]+=sv[i*4+2]*sd;ss[i]=Math.max(0,Math.min(1,(l-sd)*1.7))}
 sparks.visible=any;if(any)sg.attributes.position.needsUpdate=sg.attributes.col.needsUpdate=sg.attributes.sz.needsUpdate=true;
 let live=false;for(let i=0;i<RN;i++){const r=rv[i];if(r.l>0){live=true;r.l-=sd;r.v-=7*sd;r.y+=r.v*sd;r.x+=r.vx*sd;r.z+=r.vz*sd;if(r.y<.06){r.y=.06;r.v*=-.3;r.vx*=.5;r.vz*=.5}dmy.position.set(r.x,r.y,r.z);dmy.rotation.set(time*7+i,i,time*4+i);dmy.scale.setScalar(Math.min(1,r.l*3))}else{dmy.position.set(0,-99,0);dmy.scale.setScalar(.001)}dmy.updateMatrix();rain.setMatrixAt(i,dmy.matrix)}rain.visible=live;if(live)rain.instanceMatrix.needsUpdate=true;
 for(let i=0;i<NFi;i++){const f=fr[i],a=time*f.s*.55+f.o*.35+(i%2?PI:0)+frz*Math.sin(time*2+i)*.2,rx=4.4+f.r,rz=1.0+f.r*.4;dmy.position.set(Math.cos(a)*rx,3.1+f.h+Math.sin(a*2+f.w)*.5+(i%2?1.7:0),-1.9+Math.sin(a)*rz);dmy.rotation.set(0,Math.atan2(-Math.cos(a)*rz,-Math.sin(a)*rx)+Math.sin(time*9+i)*.22,Math.sin(a*2)*.15);dmy.scale.setScalar(.8+f.s);dmy.updateMatrix();fishI.setMatrixAt(i,dmy.matrix)}fishI.instanceMatrix.needsUpdate=true;fishI.visible=phase<3;
 jellies.forEach((j,i)=>{const b=j.base;j.position.set(b[0]+Math.sin(time*.23+i*2)*.18,b[1]+Math.sin(time*.5+i*1.7)*.16,b[2]);j.rotation.z=Math.sin(time*.3+i)*.09});
 bubK=damp(bubK,0,.8,dt);bub.material.uniforms.uSp.value+=dt*bubK*.5;bub.material.uniforms.uAmt.value=clamp(.42+TH.amt+frz*.5+bubK+(phase?.4:0));
 ringHiK=Math.max(0,ringHiK-dt*.75);ringHi.material.opacity=Math.min(1,ringHiK*1.6)*(.55+.35*Math.sin(time*16));if(props[4].visible)eyesV.forEach(g=>{const t=(time+g.o)%7;g.scale.y=t<.18?.08:1;g.visible=(time*.6+g.o)%9>1.5});
 waveK=Math.max(0,waveK-dt*1.6);waveR.material.opacity=waveK*.7;waveR.scale.setScalar(RW+(1-waveK)*1.8);
 inkU.k.value=damp(inkU.k.value,inkT,inkT?5:9,dt);ink.visible=inkU.k.value>.02;
 if(bot.visible){botK+=dt;const t=botK;const e=smooth(0,1.2,t);bot.position.set(mix(-5.2,-2.62,e)+Math.sin(t*.5)*.10,mix(1.0,1.55,e)+Math.sin(t*1.3)*.10,2.15);bot.rotation.set(Math.sin(t*.8)*.18,t*.7,.38+Math.sin(t*1.1)*.16);if(!botOn){bot.position.x-=5;if(bot.position.x<-8)bot.visible=false}}
 // the Captain
 if(moodT>0){moodT-=dt;if(moodT<=0)moodN='idle'}const M=moodN;if((blinkT-=dt)<0)blinkT=2+Math.random()*4;blink=damp(blink,blinkT<.12&&M!='shock'?1:0,40,dt);
 const L=M=='laugh'?[.10,-.12+Math.sin(time*13)*.06,Math.sin(time*6)*.06,.75+Math.sin(time*13)*.25]:M=='angry'?[.24,.12,rnd(.04),.62]:M=='shock'?[-.10,-.14,Math.sin(time*18)*.03,1]:M=='offer'?[.18,.08,.14,.22]:M=='talk'?[.06,.02,0,.35+.4*Math.abs(Math.sin(time*11)*Math.sin(time*5.3))]:[0,0,0,.42+.06*Math.sin(time*1.4)];
 fidget(dt,M);const gl=M=='idle'&&!phase?1:0;{const n=time*.21,c=n-Math.floor(n);glance=damp(glance,gl*(c>.62&&c<.86?(Math.floor(n)%2?1:-1):0),3.2,dt)}L[2]+=glance*.10;
 lean=damp(lean,L[0],5,dt);headX=damp(headX,L[1],8,dt);headZ=damp(headZ,L[2]+Math.sin(time*.4)*.035,6,dt);openJ=damp(openJ,L[3],14,dt);
 look.x=damp(look.x,ptr.x,7,dt);look.y=damp(look.y,ptr.y-.35,7,dt);eyeU.uLook.value.copy(look);eyeU.uPup.value=damp(eyeU.uPup.value,M=='shock'?.13:M=='angry'?.2:.30,6,dt);const ek=(M=='angry'?1.5:1)*(1+frz*.4+duelK*.3);eyeU.uCol.value.setRGB(2.8*ek,(M=='angry'||duelK?.9:2.0)*ek,(M=='angry'?.15:.45)*ek);
 lids.forEach((l,i)=>l.children[0].rotation.x=mix(M=='shock'?-1.1:M=='angry'?.02:M=='laugh'?.16:M=='offer'?.05:-.14,1.05,blink));
 const br=Math.sin(time*1.3);head.position.set(look.x*.05,HY+br*.022,lean);head.rotation.set(headX+.10-look.y*.08,look.x*.24+glance*.20,headZ-look.x*.05);jawG.rotation.x=openJ*.40;jawG.position.y=JP[1]-openJ*.05;cap.position.y=-dive*4.2;body.position.y=br*.016;body.rotation.z=Math.sin(time*.4)*.010+glance*.012;body.position.z=lean*.12;mouthM.color.copy(C(0xa01828,.5+openJ*.9));
 fins.forEach((f,i)=>{const s=i?1:-1;f.rotation.y=s*(.25+Math.sin(time*2.2+i)*.12+(M=='angry'?-.35:0));f.rotation.z=s*Math.sin(time*1.6)*.06});
 // a grip rolls around the rail it holds, and leans off it when the fingers play
 hands.forEach((h,i)=>{gripA[i]=damp(gripA[i],M=='laugh'?Math.sin(time*13+i)*.07:M=='angry'?.10:M=='shock'?-.12:Math.sin(time*.9+i)*.02,10,dt);const b=palmK[i];qb.setFromAxisAngle(xA,-b);h.quaternion.copy(h.q0).multiply(qb).multiply(qa.setFromAxisAngle(xA,gripA[i]));
  // a leaning palm turns about the wrist, so the sleeve never comes apart
  h.position.copy(h.p0);if(b)h.position.add(wq.copy(wr).sub(va.copy(wr).applyQuaternion(qb)).applyQuaternion(h.q0))});
 lureK=damp(lureK,1,1.1,dt);const lk=lureK*(.86+.10*Math.sin(time*5.3)+.06*Math.sin(time*13.7))*(1+punch*.6)*(phase>=2?.1:1);lure.material.color.copy(C(duelK?0xff5030:frz>.5?0x70ffe8:0xffe9a0,.3+3.4*lk));lureH.material.uniforms.k.value=lk*1.0;lureH.material.uniforms.col.value.copy(C(duelK?0xff4020:frz>.5?0x40ffe0:0xffc860));lureH.quaternion.copy(head.quaternion).invert().multiply(cam.quaternion);lureL.intensity=2.0*lk;lureL.color.copy(lureH.material.uniforms.col.value);hideU.uLure.value.copy(lureL.color).multiplyScalar(lk);
 // finale: he sinks away from the light, and the light is not the sun
 if(phase){uFin.value=damp(uFin.value,[0,.45,1.45,3.0,3.5][phase],phase==3?.55:.8,dt);if(phase==1)shake=Math.max(shake,.035);if(phase==2){dive=damp(dive,1,.55,dt);rig.position.y=WY-dive*4.2}if(phase==3)shake=Math.max(shake,.02+uFin.value*.012)}
 // lights
 const fl=.94+.06*Math.sin(time*3.1)+.04*Math.sin(time*7.3+1),fin=phase?clamp(uFin.value):0,sl=1-.35*slowK-.30*duelK;
 key.intensity=(2.5+riseV*.8)*mix(.75,1,play)*sl*(1+fin);key.color.copy(C(duelK?0xff9a80:0xffe2b8)).lerp(C(0xe8fff4),riseV*.6);front.intensity=1.25*mix(.7,1,play)*sl;lowL.intensity=1.1*fl*sl;
 rimL.intensity=(5.0+frz*4)*fl;rimR.intensity=(3.4+frz*2)*(1.94-fl);rimR.color.copy(C(duelK?0xff3018:TH.rimR));portL.intensity=2.6+riseV*4+fin*9+frz*1.5;portL.color.copy(C(TH.port)).lerp(C(0xc8fff0),riseV).lerp(C(0xffe6a8),fin);
 // camera
 zoom=damp(zoom,g.zoom||0,3,dt);punch*=Math.pow(.10,dt);const k=shake+frz*.012,e=play*play*play*(play*(6*play-15)+10),t=time;
 cp.set(mix(Math.sin(t*.13)*.45,Math.sin(t*.23)*.06,e),mix(4.5+Math.sin(t*.17)*.12,3.05+Math.sin(t*.31)*.03+.25*zoom,e),mix((WIDE()?6.3:5.6)+Math.cos(t*.11)*.2,8.3-1.5*zoom-punch*.22,e));cl.set(0,mix(WIDE()?5.5:4.62,3.12+.55*zoom,e),mix(-.2,.3,e));
 if(phase){const z=phase==1?smooth(0,4,phT)*.25:phase==2?.25+.75*smooth(0,5,phT):1;cp.lerp(qv.set(Math.sin(t*.4)*.05,3.95,2.6-(phase==3?smooth(0,6,phT)*2.6:0)),z);cl.lerp(qv.set(0,3.9,-3.6),z)}
 cam.position.set(cp.x+Math.sin(t*61)*k*.5+rnd(k),cp.y+Math.sin(t*53)*k*.5+rnd(k),cp.z+rnd(k*.5));cam.lookAt(cl);cam.rotateZ(Math.sin(t*47)*k*.12+Math.sin(t*.35)*.006);shake*=Math.pow(.02,dt);setCam();if(window.__dc){const d=window.__dc;cam.position.set(...d.p);cam.lookAt(...d.l);cam.clearViewOffset();cam.fov=d.f||40;cam.updateProjectionMatrix();mAO.uniforms.pr.value=cam.projectionMatrix.elements[5]*.5}cam.updateMatrixWorld();window.__R=R;window.__sc=scene;
 // render
 const S=Q[q];uMB.value=clamp((g.speed||0)*.0125,-.3,.3);
 tick++;R.shadowMap.needsUpdate=!!S.sh&&tick%(S.ao?2:3)==0||tick<3;const refl=S.refl&&phase<3;reflK.value=refl?1:0;
 // the mirror in the water is drawn on the frames in between
 if(refl&&(tick%2||tick<3)){mcam.position.set(cam.position.x,-cam.position.y,cam.position.z);mcam.up.set(0,-1,0);mcam.lookAt(cl.x,-cl.y,cl.z);mcam.projectionMatrix.copy(cam.projectionMatrix);mcam.projectionMatrixInverse.copy(cam.projectionMatrixInverse);mcam.updateMatrixWorld();mcam.matrixWorldInverse.copy(mcam.matrixWorld).invert();reflM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(mcam.projectionMatrix).multiply(mcam.matrixWorldInverse);
  floor.visible=false;fogs.forEach(f=>f.visible=false);R.setRenderTarget(rtM);R.render(scene,mcam);floor.visible=true;fogs.forEach(f=>f.visible=true)}
 R.setRenderTarget(rtS);R.render(scene,cam);
 const ao=S.ao&&hasDepth;cu.kA.value=ao?.85:0;if(ao){blit(mAO,rtA2);const d=mAB.uniforms;d.tA.value=rtA2.texture;d.dir.value.set(1.3/rtA.width,0);blit(mAB,rtA);d.tA.value=rtA.texture;d.dir.value.set(0,1.3/rtA.height);blit(mAB,rtA2);cu.tA.value=rtA2.texture}
 mPre.uniforms.t.value=rtS.texture;blit(mPre,B[0]);for(let i=1;i<5;i++){mDn.uniforms.t.value=B[i-1].texture;mDn.uniforms.px.value.set(1/B[i-1].width,1/B[i-1].height);blit(mDn,B[i])}
 cu.kY.value=S.ray?.10+riseV*.16+.18*frz+fin*.35:0;if(cu.kY.value){qv.set(0,phase?4.2:6.4,-3.8).project(cam);mRay.uniforms.c.value.set(clamp(qv.x*.5+.5,-.3,1.3),clamp(qv.y*.5+.5,-.3,1.4));mRay.uniforms.t.value=B[1].texture;blit(mRay,rtRay)}
 R.autoClear=false;for(let i=4;i>0;i--){mUp.uniforms.t.value=B[i].texture;mUp.uniforms.px.value.set(1/B[i].width,1/B[i].height);blit(mUp,B[i-1])}R.autoClear=true;
 shT+=dt;const sA=shT<1.1?shP*(1-shT/1.1):0;cu.sh.value.set(shC.x,shC.y,shT*1.25,sA);caK*=Math.pow(.05,dt);cu.ca.value=.0016+caK*.02+slowK*.003+frz*.004+shake*.05;cu.heat.value=.10+frz*.6+(phase&&phase<4?.35:0);flashA*=Math.pow(.004,dt);cu.fl.value.set(flash.x,flash.y,flash.z,flashA);cu.slow.value=slowK*.6;cu.dan.value=danger*.8;cu.vig.value=1+slowK*.5+duelK*.5;cu.ex.value=mix(1.1,1.25,play)*(phase==4?0:1);
 blit(mCo,rtL);blit(mFX,null);
};
// ---- fewer, bigger pieces: still parts that hang on the same group and share a material become one mesh. The scene goes from about 380 draws a frame to about 130
{const loose=new Set([waveR,ringHi,ringMark,glow,ink,lure,...fins,...lids.map(l=>l.children[0])]),M=new Map();
 scene.traverse(o=>{const m=o.material;if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.children.length||loose.has(o)||!o.visible||m.isShaderMaterial||m.transparent||Object.keys(o.userData).length)return;const k=[o.parent.uuid,m.uuid,o.castShadow,o.receiveShadow,o.renderOrder,o.layers.mask,o.frustumCulled,Object.keys(o.geometry.attributes).sort()].join();M.has(k)?M.get(k).push(o):M.set(k,[o])});
 for(const L of M.values()){if(L.length<2)continue;const o=L[0],m=new T3.Mesh(mergeG(L.map(e=>{e.updateMatrix();return[e.geometry,e.matrix]})),o.material);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.layers.mask=o.layers.mask;m.frustumCulled=o.frustumCulled;const p=o.parent;L.forEach(e=>p.remove(e));p.add(m)}}
st.resize(canvas.clientWidth||innerWidth,canvas.clientHeight||innerHeight);wantPlay=play=1;
setVoyage(1);
return st;
}

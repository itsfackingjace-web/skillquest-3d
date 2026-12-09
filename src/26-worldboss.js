/* ===== 26 world bosses (2D sections 080 and 082): the Flame Wisp, the Stone Giant, the Demon and the Ancient Dragon =====
   As in 2D: every 30 minutes (on the clock) a world boss appears for 20 minutes. Which boss and where come from the clock too
   (the same seeded dice as 2D), so the 3D and 2D games agree on what's up:
     Flame Wisp (Hollow Island or Briarwood) · Stone Giant (Ironcrest) · Demon (the Shattered Expanse) · Ancient Dragon (Ashfall).
   It drifts around its lair on the same path as in 2D and attacks in fixed patterns: red circles that fill up before they land
   (fire rain, falling rocks, meteors, demon pools), a shockwave ring, and beams or fire breath. Hit it with anything. When its
   health (2D's: twice the base) runs out you get 2D's loot; in single-player you're always the top damage dealer, so the
   top-three bonus applies. Its rare drops: the Flame crown, a Castle, an Imp pet, the Dragonsoul amulet (8% each).
   The models are 3D versions of 2D section 082's art: a living fireball with a face, flame tongues and orbiting embers; a mossy
   rock golem with glowing eyes and a boulder club; a horned demon with bat wings and burning fists; a red dragon with spread wings,
   horns, belly plates and a spiked tail. */
const WB_SLOT=30*60*1000,WB_LIFE=20*60*1000;
const WBT={
 wisp:{n:'Flame Wisp',ic:'🔥',hp:1400,per:7000,dmg:1,col:0xf88830,c2:0xf8e060,where:['hollow','briarwood'],pats:['rain','ring','rain'],gold:[150,300]},
 giant:{n:'Stone Giant',ic:'⛰',hp:3200,per:7000,dmg:2,col:0xa08060,c2:0xd8c8a8,where:['ironcrest'],pats:['ring','rocks','ring'],gold:[300,600]},
 demon:{n:'Demon',ic:'😈',hp:4600,per:6500,dmg:2,col:0xa040e0,c2:0xf070f8,where:['shattered'],pats:['beams','pools','ring'],gold:[500,900]},
 dragon:{n:'Ancient Dragon',ic:'🐉',hp:6400,per:6000,dmg:2,col:0xf05020,c2:0xf8c040,where:['ashfall'],pats:['meteors','breath','ring'],gold:[800,1500]}};
const wbRng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function wbFor(slot){const r=wbRng(slot*7919+17),p=r();let type=p<.35?'wisp':p<.6?'giant':p<.8?'demon':'dragon';const F=window.SQWBFORCE;if(F&&F.type)type=F.type;const T=WBT[type];let where=T.where[Math.floor(r()*T.where.length)];if(F&&F.where)where=F.where;
  return{slot,type,T,where,start:slot*WB_SLOT,end:slot*WB_SLOT+(F?WB_SLOT:WB_LIFE),mhp:F&&F.hp?F.hp:T.hp}}
const WB={slot:-1,b:null,dmg:0,lair:null,lairKey:'',told:-1,fell:-1,ent:null,fx:new Map(),hit:{},hitAt:0};
const wbMap=b=>WMAPS.find(m=>m.id===b.where);
const wbWhere=b=>{const m=wbMap(b);return m?m.n:b.where};
/* the lair: a big open patch of land, found the same way every time (2D's search, on the same tiles; 2D px = tile*16) */
function wbLair(b){const key=b.slot+':'+b.where;if(WB.lairKey===key)return WB.lair;const m=wbMap(b);if(!m)return null;let found=null;const W=m.W,H=m.H,t=m.tile;
  if(b.where==='hollow'){const V=MAP.TOWNS.find(t=>t.id==='hollow_village')||{x:W/2,y:H/2},r=wbRng(b.slot*31+5);
    for(let k=0;k<500&&!found;k++){const x=14+Math.floor(r()*(W-28)),y=14+Math.floor(r()*(H-28));if(Math.hypot(x-V.x,y-V.y)<26)continue;let ok=true;
      for(let dy=-5;dy<=4&&ok;dy++)for(let dx=-5;dx<=5;dx++){const i=(y+dy)*W+x+dx;if(!t[i]||zoneAt(m.otx+x+dx,y+dy)||m.bridge.has(i)){ok=false;break}}if(ok)found={x:x*16+8,y:y*16+8}}}
  else{const R=m.R,sp=R.spawn||[W/2,H/2],clear=(x,y)=>!(R.res||[]).some(q=>q.kind!=='resource'&&x+5>=q.x&&x-5<q.x+q.w&&y+4>=q.y&&y-4<q.y+q.h);
    for(let pass=0;pass<2&&!found;pass++){const r=wbRng(b.slot*31+9);
      for(let k=0;k<(pass?800:6000)&&!found;k++){const x=8+Math.floor(r()*(W-16)),y=8+Math.floor(r()*(H-16)),d=Math.hypot(x-sp[0],y-sp[1]);if(d<22||d>95)continue;let ok=pass||clear(x,y);
        for(let dy=-3;dy<=3&&ok;dy++)for(let dx=-4;dx<=4;dx++){const i=(y+dy)*W+x+dx;if(!t[i]||m.bridge.has(i)){ok=false;break}}if(ok)found={x:x*16+8,y:y*16+8}}}}
  if(found)found.ox=m.otx*16;WB.lair=found;WB.lairKey=found?key:'';return found}
/* 2D px <-> 3D voxels: px*PXV; a map's own px plus its offset */
const wbV=(L,px,py)=>[(L.ox+px)*PXV,py*PXV];
const wbNow=()=>Date.now();
function wbPos(b,L,t){const s=(t-b.start)/1000;return{x:L.x+Math.cos(s*.21)*28+Math.sin(s*.53)*8,y:L.y+Math.sin(s*.29)*16}}
function wbAttacks(b,L,t){const T=b.T,per=T.per,c=Math.floor((t-b.start)/per),out=[];for(const cc of[c-1,c]){if(cc<0)continue;const t0=b.start+cc*per,hit=t0+1600,pat=T.pats[cc%T.pats.length],r=wbRng(b.slot*1009+cc*97),bp=wbPos(b,L,hit);
  if(pat==='rain'||pat==='rocks'||pat==='meteors'||pat==='pools'){const n={rain:5,rocks:7,meteors:9,pools:9}[pat],rad={rain:22,rocks:26,meteors:24,pools:18}[pat];
    for(let i=0;i<n;i++){const a=r()*6.283,d=30+r()*140;out.push({k:'c',x:bp.x+Math.cos(a)*d,y:bp.y+Math.sin(a)*d*.8,r:rad,t0,hit,id:cc+'c'+i,pat})}}
  else if(pat==='ring')out.push({k:'r',x:bp.x,y:bp.y,t0,hit,id:cc+'r',pat});
  else if(pat==='beams'||pat==='breath'){const n=pat==='beams'?6:3,a0=r()*6.283,spread=pat==='beams'?6.283/n:.55;for(let i=0;i<n;i++)out.push({k:'b',x:bp.x,y:bp.y-10,a:a0+i*spread,len:pat==='beams'?170:190,w:pat==='beams'?16:30,t0,hit,id:cc+'b'+i,pat})}}
  return out}
const wbHp=b=>Math.max(0,b.mhp-WB.dmg);
/* ---------- the models ---------- */
const WBM={};
function wbB(w,h,d,c,x,y,z,p,basic){const m=new T.Mesh(boxG(w,h,d),basic?new T.MeshBasicMaterial({color:c}):M(c));m.position.set(x,y,z);m.castShadow=!basic;p.add(m);return m}
const wbGrp=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
/* a rounded voxel blob: a cube with its edges cut (three crossing slabs) */
function wbBlob(w,h,d,c,x,y,z,p,basic,k=.72){const g=wbGrp(p,x,y,z);wbB(w,h*k,d*k,c,0,0,0,g,basic);wbB(w*k,h,d*k,c,0,0,0,g,basic);wbB(w*k,h*k,d,c,0,0,0,g,basic);wbB(w*.86,h*.86,d*.86,c,0,0,0,g,basic);return g}
/* a voxel ball: round slabs stacked up, each a cross of two boxes so its corners are cut */
function wbBall(rx,ry,rz,c,x,y,z,p,basic,n=7){const g=wbGrp(p,x,y,z);for(let i=0;i<n;i++){const v=-1+(i+.5)*2/n,k=Math.sqrt(1-v*v),h=ry*2/n*1.02;wbB(rx*2*k,h,rz*2*k*.62,c,0,v*ry,0,g,basic);wbB(rx*2*k*.62,h,rz*2*k,c,0,v*ry,0,g,basic);wbB(rx*2*k*.86,h,rz*2*k*.86,c,0,v*ry,0,g,basic)}return g}
function wbWing(p,side,c,bone,span,hgt){const g=wbGrp(p,0,0,0);const sh=new T.Shape(),s=side;
  sh.moveTo(0,0);sh.lineTo(s*span*.35,hgt*.95);sh.lineTo(s*span*.62,hgt*.7);sh.lineTo(s*span,hgt*.82);sh.lineTo(s*span*.84,hgt*.28);sh.lineTo(s*span*.62,hgt*.08);sh.lineTo(s*span*.5,-hgt*.25);sh.lineTo(s*span*.3,-hgt*.1);sh.lineTo(s*span*.18,-hgt*.35);sh.lineTo(0,-hgt*.2);
  const geo=new T.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false});const mem=new T.Mesh(geo,new T.MeshLambertMaterial({color:c,side:T.DoubleSide,flatShading:true}));mem.position.z=-.025;mem.castShadow=true;g.add(mem);
  for(const[x,y]of[[.35,.95],[.62,.7],[1,.82],[.5,-.25]]){const L=Math.hypot(x*span,y*hgt),b=wbB(L,.07,.08,bone,s*x*span/2,y*hgt/2,0,g);b.rotation.z=Math.atan2(y*hgt,s*x*span)}
  return g}
function wbFlame(p,x,y,z,h,c,c2,basic=true){const t=wbGrp(p,x,y,z);wbB(h*.42,h*.5,h*.42,c,0,h*.25,0,t,basic);wbB(h*.28,h*.34,h*.28,c,0,h*.6,0,t,basic);wbB(h*.14,h*.2,h*.14,c2,0,h*.86,0,t,basic);return t}
WBM.wisp=(sc=1)=>{const R={root:new T.Group(),tips:[],embers:[]},g=wbGrp(R.root,0,0,0);R.body=g;g.scale.setScalar(sc);
  /* the fireball: orange outside, yellow towards the front, a white-hot heart */
  wbBall(1.05,1,.95,0xf88830,0,0,0,g,1);wbBall(.82,.78,.08,0xf8c040,0,-.05,.9,g,1,6);wbBall(.5,.45,.06,0xfff0b0,0,-.15,.98,g,1,5);wbB(.8,.3,.8,0xe85010,0,-1.0,0,g,1);wbB(.4,.3,.4,0xe85010,0,-1.22,0,g,1);
  /* the face: angry brows, dark eyes with a spark, a wide grin */
  for(const s of[-1,1]){const br=wbB(.42,.1,.06,0x6a1404,s*.36,.42,1.06,g,1);br.rotation.z=s*.35;wbB(.22,.3,.05,0x3a0602,s*.34,.16,1.07,g,1);wbB(.07,.08,.03,0xfff0b0,s*.34+.05,.24,1.1,g,1)}
  wbB(.7,.12,.05,0x3a0602,0,-.28,1.07,g,1);wbB(.5,.14,.05,0x3a0602,0,-.4,1.07,g,1);wbB(.12,.06,.03,0xfff0b0,-.15,-.26,1.1,g,1);wbB(.12,.06,.03,0xfff0b0,.15,-.26,1.1,g,1);
  /* tongues of fire: each rises from the ball wide and deep orange, narrows through orange and gold to a pale curling tip,
     with a brighter heart inside it; the segments sway one after another so the flame licks upwards. Sparks rise off the top. */
  const FC=[0xd83a08,0xe85010,0xf87020,0xf8902a,0xf8b038,0xfcd060,0xfff0b0];
  /* a tongue is a teardrop: it swells just above the ball, then thins and curls over to one side at its tip */
  const tongue=(x,y,z,h,w,lean,curl,ph)=>{const T0={g:wbGrp(g,x,y,z),seg:[],ph,lean,h,curl,n:8};const n=T0.n;
    /* coloured from the outside in: a red-orange skin, a gold flame inside it, a pale heart at the bottom of that */
    for(let k=0;k<n;k++){const f=k/(n-1),prof=f<.28?.8+f*.75:1.01-(f-.28)*1.22,ww=w*Math.max(.14,prof),hh=h/n*1.6;
      const s0=wbB(ww,hh,ww*.8,f>.8?0xf88830:f>.5?0xf06a1c:0xe85010,0,0,0,T0.g,1);
      if(f<.86)wbB(ww*.62,hh*1.02,ww*.62,f>.55?0xfcd060:0xf8a830,0,0,ww*.14,s0,1);
      if(f<.5)wbB(ww*.3,hh*.96,ww*.3,0xfff0b0,0,0,ww*.36,s0,1);T0.seg.push(s0)}
    T0.g.rotation.z=lean;return T0};
  for(const[x,z,h,w,lean,curl]of[[0,-.1,1.9,1.0,0,.5],[-.52,.05,1.35,.82,.3,-.55],[.54,0,1.45,.82,-.32,.55],[-.15,-.5,1.25,.78,.1,-.45],[.3,-.45,1.15,.75,-.18,.5],[0,.38,.85,.75,0,-.5]]){
    const yy=Math.sqrt(Math.max(0,1-(x*x+z*z)/1.1))*.78-.1;R.tips.push(tongue(x,yy,z,h,w,lean,curl,Math.random()*6))}
  wbBall(.82,.3,.72,0xe85010,0,.6,-.05,g,1,3);
  R.sparks=[];for(let k=0;k<8;k++){const sp=wbB(.1,.1,.1,k%2?0xfff0b0:0xfcd060,0,0,0,g,1);sp.userData={a:Math.random()*6.283,r:.2+Math.random()*.6,t:Math.random()};R.sparks.push(sp)}
  for(let k=0;k<6;k++){const e=wbB(.18,.18,.18,k%2?0xfff0a0:0xf88830,0,0,0,R.root,1);R.embers.push(e)}
  R.h=3.2*sc;R.lift=2.1*sc;
  R.anim=(t)=>{g.position.y=Math.sin(t*3)*.12*sc;
    for(const T0 of R.tips){const n=T0.n,fl=.86+Math.sin(t*7+T0.ph)*.1+Math.sin(t*13+T0.ph*2)*.05,cu=T0.curl*(1+Math.sin(t*2.3+T0.ph)*.35);
      T0.seg.forEach((s0,k)=>{const f=k/(n-1);s0.position.x=cu*f*f*T0.h*.45+Math.sin(t*6-k*.8+T0.ph)*.07*f;s0.position.z=Math.cos(t*5-k*.7+T0.ph)*.05*f;s0.position.y=(k+.5)*T0.h/n*fl;s0.scale.y=fl;s0.rotation.z=-cu*f*.9});
      T0.g.rotation.z=T0.lean+Math.sin(t*3+T0.ph)*.06}
    R.sparks.forEach(sp=>{const u=sp.userData;u.t+=.016;const k=u.t%1.4/1.4;sp.position.set(Math.cos(u.a)*u.r+Math.sin(t*4+u.a)*.1,1+k*2.4,Math.sin(u.a)*u.r);sp.scale.setScalar(1-k*.8)});
    R.embers.forEach((e,k)=>{const a=t*1.8+k*1.047;e.position.set(Math.cos(a)*1.7*sc,Math.sin(a*.7+k)*.4*sc,Math.sin(a)*1.7*sc*.8);e.rotation.y=t*3})};return R};
WBM.giant=()=>{const R={root:new T.Group(),legs:[],arms:[]},g=R.root,S1=0x8a8478,S2=0xa49c8e,D=0x66604f,MO=0x58a040,MO2=0x7ac050;
  for(const s of[-1,1]){const lg=wbGrp(g,s*.6,1.3,0);wbB(.75,1.3,.8,D,0,-.65,0,lg);wbB(.85,.25,.95,0x4e483c,0,-1.18,.05,lg);R.legs.push(lg)}
  const b=wbGrp(g,0,1.3,0);R.body=b;wbBlob(2.6,2.2,1.9,S1,0,1.0,0,b);wbBlob(1.8,1.2,.4,S2,-.2,1.25,.8,b);
  for(const[x,y,z,w]of[[-.7,1.8,.75,.5],[.6,.5,.85,.45],[.9,1.6,.6,.4],[-.2,2.05,.2,.7],[-.9,.6,.55,.35],[.2,1.0,-.95,.6]])wbB(w,w*.5,.2,[MO,MO2][Math.round(w*10)%2],x,y,z,b);
  const hd=wbGrp(b,0,2.25,.35);R.head=hd;wbBlob(1.05,.9,.9,S1,0,.3,0,hd);wbB(.7,.2,.6,MO,0,.75,0,hd);for(const s of[-1,1]){wbB(.2,.12,.05,0xf8e060,s*.22,.38,.47,hd,1);wbB(.24,.07,.06,0x4e483c,s*.22,.5,.47,hd)}wbB(.4,.08,.05,0x2a2620,0,.12,.47,hd);
  for(const s of[-1,1]){const a=wbGrp(b,s*1.45,1.75,0);wbBlob(.7,.7,.7,S1,0,0,0,a);wbB(.6,1.2,.6,S1,0,-.8,0,a);wbBlob(.7,.6,.7,S2,0,-1.5,0,a);if(s<0)wbB(.4,.2,.2,MO,0,.3,.3,a);R.arms.push(a)}
  /* the club in the right fist, raised */
  const club=wbGrp(R.arms[1],0,-1.5,0);R.club=club;wbB(.22,2.4,.22,0x8a6a48,0,-1.1,0,club);for(const y of[-.4,-.6,-1.7])wbB(.27,.08,.27,0xc8a070,0,y,0,club);wbBall(.55,.5,.5,0x8a8a94,0,-2.55,0,club,0,6);wbB(.4,.15,.3,MO,.1,-2.95,.2,club);
  R.arms[1].rotation.x=-2.85;R.h=4.6;R.lift=0;
  R.anim=(t,mv)=>{const w=Math.sin(t*2);R.legs.forEach((l,i)=>l.rotation.x=w*.25*(i?1:-1));b.position.y=1.3+Math.abs(w)*.06;R.arms[0].rotation.x=-w*.3;R.arms[1].rotation.x=-2.85+Math.sin(t*1.3)*.18;hd.rotation.y=Math.sin(t*.7)*.2};return R};
WBM.demon=()=>{const R={root:new T.Group(),legs:[],arms:[],fl:[]},g=R.root,K=0xa82424,K2=0xc83a2a,DK=0x701414,H=0xe8dcc0;
  for(const s of[-1,1]){const lg=wbGrp(g,s*.35,1.05,0);wbB(.4,.6,.45,K,0,-.3,0,lg);wbB(.34,.5,.4,DK,0,-.8,.05,lg);wbB(.42,.14,.6,0x2a0808,0,-1.0,.1,lg);R.legs.push(lg)}
  const b=wbGrp(g,0,1.05,0);R.body=b;wbB(.95,.35,.6,0x3a1010,0,.1,0,b);wbBlob(1.3,1.25,.8,K,0,.85,0,b);wbB(.9,.6,.1,K2,0,1.0,.4,b);for(const y of[.55,.75])wbB(.5,.08,.08,DK,0,y,.42,b);
  const hd=wbGrp(b,0,1.75,.08);R.head=hd;wbBlob(.75,.7,.7,K,0,.2,0,hd);wbB(.6,.15,.1,DK,0,.38,.33,hd);for(const s of[-1,1]){wbB(.14,.09,.05,0xf8f040,s*.16,.28,.37,hd,1);
    const h1=wbGrp(hd,s*.3,.5,0);wbB(.14,.35,.14,H,0,.15,0,h1).rotation.z=-s*.5;wbB(.1,.3,.1,H,-s*.12,.42,0,h1).rotation.z=s*.3;wbB(.06,.12,.04,0xf8f8f0,s*.12,-.02,.36,hd)}
  wbB(.36,.08,.05,0x1a0404,0,.06,.37,hd);
  for(const s of[-1,1]){const a=wbGrp(b,s*.78,1.25,0);wbB(.35,.7,.35,K,0,-.3,0,a);wbB(.32,.5,.32,DK,0,-.85,.1,a);wbBlob(.4,.38,.4,K2,0,-1.15,.12,a);
    for(let k=0;k<4;k++){const f=wbFlame(a,(k%2-.5)*.15,-.95,.12+(k>1?.12:0),.5+k*.08,k%2?0xf8d040:0xf86020,0xfff0a0);R.fl.push(f)}R.arms.push(a)}
  R.wings=[-1,1].map(s=>{const w=wbWing(b,s,0x5a1418,0x2a0408,1.9,1.4);w.position.set(s*.3,1.1,-.42);return w});
  const tl=wbGrp(b,0,.15,-.35);R.tail=tl;for(let k=0;k<5;k++)wbB(.14,.14,.3,K,0,-.05*k,-.25*k-.1,tl);wbB(.3,.3,.06,DK,0,-.25,-1.4,tl).rotation.z=.78;
  R.h=3.3;R.lift=0;
  R.anim=(t)=>{const w=Math.sin(t*2.4);b.position.y=1.05+w*.06;R.wings.forEach((x,i)=>x.rotation.y=(i?-1:1)*(.35+Math.sin(t*3)*.35));R.fl.forEach((f,i)=>f.scale.y=.7+Math.abs(Math.sin(t*11+i*2))*.6);
    R.arms.forEach((a,i)=>a.rotation.x=-.25+Math.sin(t*2+i*3)*.15);R.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*2)*.12*(i?1:-1));if(R.tail)R.tail.rotation.y=Math.sin(t*1.7)*.4};return R};
WBM.dragon=()=>{const R={root:new T.Group(),legs:[],arms:[]},g=R.root,K=0xc8301e,K2=0xee5a30,DK=0x9a1c16,BL=0xdca840,BL2=0xf4d070,H=0xece4cc,MEM=0x862224;
  for(const s of[-1,1]){const lg=wbGrp(g,s*.55,.95,0);wbBlob(.6,.75,.75,K,0,-.2,0,lg);wbB(.4,.5,.4,DK,0,-.65,.1,lg);wbB(.5,.14,.65,DK,0,-.88,.2,lg);for(const x of[-.15,0,.15])wbB(.07,.08,.14,H,x,-.9,.56,lg);R.legs.push(lg)}
  const b=wbGrp(g,0,.95,0);R.body=b;wbBlob(1.5,1.6,1.15,K,0,.75,-.05,b);for(let k=0;k<5;k++)wbB(.8-k*.06,.16,.1,k%2?BL:BL2,0,.25+k*.26,.55,b);
  for(let k=0;k<4;k++)wbB(.1,.26,.2,BL,0,1.45-k*.32,-.65,b);
  const nk=wbGrp(b,0,1.5,.1);wbB(.55,.6,.55,K,0,.2,.05,nk);wbB(.3,.5,.08,BL,0,.15,.35,nk);
  const hd=wbGrp(nk,0,.75,.15);R.head=hd;wbBlob(.8,.65,.75,K,0,.05,0,hd);wbB(.55,.3,.55,K2,0,-.05,.5,hd);wbB(.5,.12,.5,DK,0,-.24,.45,hd);wbB(.4,.08,.4,0xe86070,0,-.15,.5,hd);
  for(const x of[-.18,-.06,.06,.18])wbB(.05,.08,.04,0xffffff,x,-.1,.74,hd);for(const s of[-1,1]){wbB(.12,.1,.05,0xf8f040,s*.24,.2,.39,hd,1);wbB(.06,.06,.02,0x200404,s*.22,.2,.42,hd);wbB(.04,.04,.02,0x200404,s*.08,.06,.78,hd);
    const h1=wbGrp(hd,s*.25,.35,-.15);wbB(.12,.4,.12,H,0,.15,0,h1).rotation.x=-.6;wbB(.08,.2,.08,H,0,.36,-.2,h1).rotation.x=-1;wbB(.08,.16,.06,K2,s*.42,.0,-.05,hd)}
  for(const s of[-1,1]){const a=wbGrp(b,s*.62,1.05,.35);wbB(.25,.5,.25,K,0,-.2,0,a);wbB(.28,.14,.3,DK,0,-.48,.08,a);for(const x of[-.08,.08])wbB(.05,.06,.1,H,x,-.52,.26,a);a.rotation.x=-.5;R.arms.push(a)}
  R.wings=[-1,1].map(s=>{const w=wbWing(b,s,MEM,DK,2.3,1.6);w.position.set(s*.35,1.25,-.45);return w});
  const tl=wbGrp(b,0,.35,-.55);R.tail=tl;let p=tl;for(let k=0;k<6;k++){const seg=wbGrp(p,0,0,k?-.36:-.1);wbB(.42-k*.05,.38-k*.04,.42,K,0,0,-.18,seg);wbB(.06,.14,.12,BL,0,.2-k*.02,-.18,seg);seg.rotation.y=.18;seg.rotation.x=.05;p=seg}
  wbB(.35,.35,.08,H,0,0,-.45,p).rotation.z=.78;
  R.h=3.6;R.lift=0;
  R.anim=(t)=>{const w=Math.sin(t*1.8);b.position.y=.95+w*.05;R.wings.forEach((x,i)=>{x.rotation.y=(i?-1:1)*(.3+Math.sin(t*2.6)*.4);x.rotation.x=Math.sin(t*2.6)*.1});
    hd.rotation.x=Math.sin(t*1.1)*.1;let q=tl;let k=0;while(q){q.rotation.y=Math.sin(t*1.6-k*.6)*.2;q=q.children.find(c=>c.isGroup);k++}};return R};
function wbModel(type,sc){return WBM[type](sc)}
/* ---------- the boss in the world: it joins the monsters so every attack can hit it ---------- */
for(const k in WBT)MOBDEF['wb_'+k]={n:WBT[k].n,hp:WBT[k].hp,spd:0,dmg:0,drop:[],gold:[0,0],boss:true,big:true};
const WB_BIG=1e6;
function wbHere(){const B=WB.b;if(!B||wbHp(B)<=0||S.dun||!started)return null;const m=curMap();if(!m||m.id!==B.where)return null;const L=wbLair(B);return L?{B,L}:null}
function wbTick(dt){const now=wbNow(),slot=Math.floor(now/WB_SLOT),b=wbFor(slot);
  if(slot!==WB.slot){WB.slot=slot;const sv=S.wb||{};WB.dmg=sv.s===slot?sv.d||0:0;WB.lair=null;WB.lairKey='';WB.hit={}}
  WB.b=now<b.end?b:null;const B=WB.b;
  if(B&&WB.told!==slot&&started){WB.told=slot;const left=Math.max(1,Math.round((B.end-now)/60000));toast('WORLD BOSS! '+B.T.n+' has appeared on '+wbWhere(B)+'.','#f86048');say('WORLD BOSS! '+B.T.n+' has appeared on '+wbWhere(B)+'. It leaves in '+left+' minute'+(left>1?'s':'')+'.');sfx('lvl')}
  const H=wbHere();let e=WB.ent;
  if(e&&(!H||e.slot!==H.B.slot)){e.gone=1;e.dead=true;e.deadT=0;WB.ent=e=null}
  if(H&&!e){const p=wbPos(H.B,H.L,now),[x,z]=wbV(H.L,p.x,p.y),gy=groundV(Math.floor(x),Math.floor(z))+1;e=WB.ent=spawnMob('wb_'+H.B.type,x,z,gy,{hp:WB_BIG,max:WB_BIG,wb:H.B,slot:H.B.slot})}
  wbDrawAttacks(H,now);if(B&&wbHp(B)<=0&&WB.fell!==slot){WB.fell=slot;wbLoot(B)}}
/* called from the monster loop in place of the usual walking and biting */
function wbMobTick(m,dt){const H=wbHere();if(!H||H.B.slot!==m.slot){m.gone=1;return}
  const lost=WB_BIG-m.hp;if(lost>=.5&&!dead){WB.dmg+=Math.min(60,lost);WB.hitAt=performance.now();S.wb={s:WB.slot,d:WB.dmg,k:(S.wb&&S.wb.k)|0,c:(S.wb&&S.wb.c)||[]}}m.hp=WB_BIG;m.burn=0;m.slow=0;m.frz=0;m.psn=0;m.kx=m.kz=0;
  const now=wbNow(),p=wbPos(H.B,H.L,now),[x,z]=wbV(H.L,p.x,p.y);m.x=x;m.z=z;const gy=groundV(Math.floor(x),Math.floor(z))+1;m.y+=(gy-m.y)*Math.min(1,dt*4);
  const R=m.R,t=performance.now()/1000;m.R.root.position.set(m.x*VS,m.y*VS+(R.lift||0),m.z*VS);const dx=pl.x-m.x,dz=pl.z-m.z;const want=Math.atan2(dx,dz);let cur=R.root.rotation.y,dd=((want-cur+Math.PI*3)%(Math.PI*2))-Math.PI;R.root.rotation.y=cur+dd*Math.min(1,dt*2);
  if(R.anim)R.anim(t);const hit=performance.now()-WB.hitAt<110;R.root.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissive)o.material.emissive.setHex(hit?0x502010:0)});
  if(!WB.light){WB.light=new T.PointLight(0xffa040,0,14);scene.add(WB.light)}WB.light.intensity=m.type==='wb_wisp'?1.4:m.type==='wb_dragon'||m.type==='wb_demon'?.5:0;WB.light.position.set(m.x*VS,m.y*VS+2.4,m.z*VS)}
/* the attacks: telegraphs on the ground, and they land on you */
function wbGround(x,z){return(groundV(Math.floor(x),Math.floor(z))+1)*VS+.04}
function wbFxMesh(a,T0){let o=WB.fx.get(a.id);if(o)return o;const g=new T.Group();scene.add(g);o={g,a};
  const mat=(c,op)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:op,side:T.DoubleSide,depthWrite:false,depthTest:false});g.renderOrder=5;
  if(a.k==='c'){o.out=new T.Mesh(new T.CircleGeometry(1,28),mat(0xe02020,.3));o.in=new T.Mesh(new T.CircleGeometry(1,28),mat(T0.col,.6));o.fl=new T.Mesh(new T.CircleGeometry(1,28),mat(T0.c2,.9));for(const q of[o.out,o.in,o.fl]){q.rotation.x=-Math.PI/2;q.renderOrder=5;g.add(q)}o.in.position.y=.01;o.fl.position.y=.02}
  else if(a.k==='r'){o.ring=new T.Mesh(new T.RingGeometry(.85,1,48),mat(0xe02020,.35));o.ring.rotation.x=-Math.PI/2;o.ring.renderOrder=5;g.add(o.ring)}
  else{o.bar=new T.Mesh(new T.PlaneGeometry(1,1),mat(0xe02020,.3));o.bar.rotation.x=-Math.PI/2;o.core=new T.Mesh(new T.PlaneGeometry(1,.5),mat(T0.c2,.9));o.core.rotation.x=-Math.PI/2;o.core.position.y=.01;o.bar.renderOrder=o.core.renderOrder=5;g.add(o.bar,o.core)}
  WB.fx.set(a.id,o);return o}
function wbDrawAttacks(H,now){const seen=new Set();
  if(H){const T0=H.B.T,L=H.L;for(const a of wbAttacks(H.B,H.L,now)){if(now<a.t0)continue;const end=a.k==='r'?a.hit+1100:a.k==='b'?a.hit+350:a.hit+400;if(now>end)continue;seen.add(a.id);const o=wbFxMesh(a,T0),pre=Math.min(1,(now-a.t0)/(a.hit-a.t0));
      const[x,z]=wbV(L,a.x,a.y);o.g.position.set(x*VS,wbGround(x,z),z*VS);const R=a.k==='c'?a.r*PXV*VS:0;
      if(a.k==='c'){if(now<a.hit){o.out.visible=o.in.visible=true;o.fl.visible=false;o.out.scale.setScalar(R);o.out.material.opacity=.3+.3*pre;o.in.scale.setScalar(Math.max(.01,R*pre))}
        else{const k=(now-a.hit)/400;o.out.visible=o.in.visible=false;o.fl.visible=true;o.fl.scale.setScalar(R*(1+k*.3));o.fl.material.opacity=.9*(1-k)}}
      else if(a.k==='r'){if(now<a.hit){const r=(30*pre+10)*PXV*VS;o.ring.scale.setScalar(r);o.ring.material.color.setHex(0xe02020);o.ring.material.opacity=.25+.45*pre}
        else{const rr=(16+(now-a.hit)/1000*160)*PXV*VS;o.ring.scale.setScalar(rr);o.ring.material.color.setHex(T0.c2);o.ring.material.opacity=Math.max(0,1-(now-a.hit)/1100)}}
      else{const len=a.len*PXV*VS,w=a.w*PXV*VS;o.g.rotation.y=-a.a;o.bar.scale.set(len,w,1);o.bar.position.x=len/2;o.core.scale.set(len,w,1);o.core.position.x=len/2;
        if(now<a.hit){o.bar.material.color.setHex(0xe02020);o.bar.material.opacity=.28+.32*pre;o.core.visible=false}else{const k=(now-a.hit)/350;o.core.visible=true;o.bar.material.color.setHex(T0.col);o.bar.material.opacity=.8*(1-k);o.core.material.opacity=.9*(1-k)}}
      wbStrike(H,a,now)}}
  for(const[id,o]of WB.fx)if(!seen.has(id)){scene.remove(o.g);o.g.traverse(q=>{if(q.geometry)q.geometry.dispose();if(q.material)q.material.dispose()});WB.fx.delete(id)}}
function wbStrike(H,a,now){if(dead||pnOpen||(typeof DCT!=='undefined'&&DCT.open()))return;const key=a.id+':'+H.B.slot;if(WB.hit[key])return;const px=pl.x/PXV-H.L.ox,py=pl.z/PXV;let hit=false;
  if(Math.abs(pl.y-(groundV(Math.floor(pl.x),Math.floor(pl.z))+1))>4)return;
  if(a.k==='c'){if(now>=a.hit&&now<a.hit+150)hit=Math.hypot(px-a.x,py-a.y)<a.r}
  else if(a.k==='r'){if(now>=a.hit&&now<a.hit+1100){const rr=16+(now-a.hit)/1000*160,d=Math.hypot(px-a.x,py-a.y);hit=Math.abs(d-rr)<9}}
  else if(now>=a.hit&&now<a.hit+250){const dx=px-a.x,dy=py-a.y,al=dx*Math.cos(a.a)+dy*Math.sin(a.a),pe=Math.abs(-dx*Math.sin(a.a)+dy*Math.cos(a.a));hit=al>0&&al<a.len&&pe<a.w/2}
  if(!hit)return;WB.hit[key]=1;
  if(Math.random()<blockChance()*.5){say('Blocked!');sfx('anvil');return}
  hurtT=0;hurtPlayer(H.B.T.dmg,null);say({wisp:'Scorched by the Flame Wisp!',giant:'The Giant crushes you!',demon:'Demonfire burns you!',dragon:'The Dragon\'s fire hits you!'}[H.B.type])}
/* it fell: the loot (2D's wbLoot; you're the top damage dealer in single-player) */
function wbLoot(b){const mine=WB.dmg;if(!(mine>=1))return;const sv=S.wb=S.wb||{};sv.c=sv.c||[];if(sv.c.includes(b.slot))return;sv.c.push(b.slot);sv.c=sv.c.slice(-20);sv.k=(sv.k|0)+1;
  if(WB.ent){WB.ent.gone=1;WB.ent=null}
  const top=true,r=Math.random,T0=b.T,g=Math.round((T0.gold[0]+r()*(T0.gold[1]-T0.gold[0]))*(top?1.6:1)),got={};const add=(k,n)=>{if(n>0&&IT[k]){give(k,n);got[k]=(got[k]|0)+n}};
  if(b.type==='wisp'){add('oaklog',3+Math.floor(r()*4));add('pot_heal',1+(r()<.5?1:0));if(r()<.35)add(r()<.5?'ruby':'sapphire',1);
    if(r()<(top?.08:.05)||window.SQFCDROP){add('eq_fcrown',1);setTimeout(()=>{say('A FLAME CROWN! Wear it and your campfires call a little flame wisp.');sfx('lvl')},400)}}
  else if(b.type==='giant'){add(r()<.5?'mbar':'mithore',3+Math.floor(r()*3));add('pot_str',1);if(r()<.4)add(r()<.6?'emerald':'diamond',1);
    if(r()<(top?.08:.05)||window.SQCASTLEDROP){if(IT.castle)add('castle',1);else{(S.keep=S.keep||{}).castle=((S.keep.castle)|0)+1;got.castle=1}setTimeout(()=>{say('A CASTLE! It waits in Kept items until 3D has building.');sfx('lvl')},400)}}
  else if(b.type==='demon'){add('abar',2+Math.floor(r()*2));add(['ruby','sapphire','emerald'][Math.floor(r()*3)],1+Math.floor(r()*2));if(r()<.12)add('elixir',1);
    if(r()<(top?.08:.05)||window.SQIMPDROP){const had=cnt('pet_imp')>0||S.eq.pet==='pet_imp';if(had)give('pet_imp');else givePet('imp');got.pet_imp=1;setTimeout(()=>{say(had?'Another imp bows to you! It waits in your bag.':'AN IMP PET! It follows you and stabs whatever hurts you.');sfx('lvl')},400)}}
  else{add('abar',3+Math.floor(r()*3));add('diamond',1+(r()<.4?1:0));add('yewlog',4);if(r()<.2)add('elixir',1);
    if(r()<(top?.08:.05)||window.SQDSOULDROP){add('ja_dsoul',1);setTimeout(()=>{say('A DRAGONSOUL AMULET! The dragon\'s spirit is yours.');sfx('lvl')},400)}}
  if(top)add(['ruby','sapphire','emerald','diamond'][Math.min(3,Math.floor(r()*4))],1);
  S.gold+=g;const ck='wb:'+b.type;if(DCBY[ck]&&dcRoll())dcGive(ck,'worldboss');
  const list=Object.keys(got).map(k=>got[k]+' × '+(IT[k]?nm(k):k).toLowerCase()).concat([g+' gold']).join(', ');
  toast('The '+T0.n+' has been defeated!','#f0c040');say('#1 damage! Boss loot: '+list+'.');sfx('lvl');S.bosses=S.bosses||{};S.bosses['wb_'+b.type]=(S.bosses['wb_'+b.type]||0)+1;try{save()}catch(e){}}
/* ---------- the banner: what, where, how long, and its health ---------- */
(()=>{const st=document.createElement('style');st.textContent=`#wbb{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 6px);z-index:9;display:none;width:min(340px,calc(100vw - 24px));box-sizing:border-box;padding:6px 10px 8px;font:700 13px var(--pf);pointer-events:none;text-align:center;background:#2a1418;color:#f8e8d8;border:3px solid #702018;border-radius:6px;box-shadow:inset 0 0 0 2px #c04030}
#wbb .t{display:flex;justify-content:space-between;gap:8px}#wbb .t b{color:#f8c040}#wbb .bar{height:9px;margin-top:5px;background:#100808;border:2px solid #000;position:relative}#wbb .bar i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#f86048,#b82018)}#wbb small{display:block;font-weight:500;font-size:11px;opacity:.85;margin-top:3px}
#wbb.mini{padding:3px 7px 4px;font-size:10px;line-height:1.1;opacity:.9;white-space:nowrap;width:auto}#wbb.mini .bar{display:inline-block;vertical-align:middle;width:44px;height:5px;margin:0 0 0 6px}`;document.head.appendChild(st)})();
const wbbEl=document.createElement('div');wbbEl.id='wbb';document.body.appendChild(wbbEl);
function wbBanner(){const B=WB.b,show=B&&started&&!dead&&!pnOpen&&!(typeof DCT!=='undefined'&&DCT.open())&&wbHp(B)>0;wbbEl.style.display=show?'block':'none';if(!show)return;
  const left=Math.max(0,B.end-wbNow()),mm=Math.floor(left/60000)+':'+String(Math.floor(left/1000)%60).padStart(2,'0'),H=wbHere(),hp=wbHp(B);let sub='',near=false;
  if(H){const[lx,lz]=wbV(H.L,H.L.x,H.L.y),d=Math.hypot(lx-pl.x,lz-pl.z)/PXV;if(d>260){const a=Math.atan2(lz-pl.z,lx-pl.x),dir=['east','south-east','south','south-west','west','north-west','north','north-east'][(Math.round(a/(Math.PI/4))+8)%8];sub='Its lair is '+Math.round(d/16)+' steps to the '+dir+'.'}else{near=true;sub='Your damage: '+Math.round(WB.dmg)+' · Dodge the red!'}}
  else sub='On '+wbWhere(B);
  /* away from the lair the quest box shows it instead (53-wbtrack); the big bar is for the fight */if(!near){wbbEl.style.display='none';return}
  const mini=false;wbbEl.classList.toggle('mini',mini);
  wbbEl.innerHTML=mini?'<span>'+esc(B.T.ic)+' '+mm+'</span><div class="bar"><i style="width:'+(hp/B.mhp*100).toFixed(1)+'%"></i></div>':'<div class="t"><span>'+esc(B.T.ic+' '+B.T.n.toUpperCase())+'</span><b>'+mm+'</b></div><div class="bar"><i style="width:'+(hp/B.mhp*100).toFixed(1)+'%"></i></div><small>'+esc(sub)+' · '+Math.ceil(hp)+' / '+B.mhp+'</small>'}
setInterval(()=>{try{wbBanner()}catch(e){console.warn(e)}},200);
/* its monster model: the 3D boss */
{const _mm=makeMonster;makeMonster=function(type){if(/^wb_/.test(type)){const R=wbModel(type.slice(3));R.type=type;R.root.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissive)o.material=o.material.clone()});return R}return _mm.apply(this,arguments)}}
if(window.SQ3D_TEST)window.__sqwb={WB,WBT,wbFor,wbLair,wbHere,wbModel,wbAttacks,wbHp,wbLoot,wbTick};

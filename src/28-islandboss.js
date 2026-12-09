/* ===== 28 island bosses: the sealed doors open (2D sections 099, 109 and 133) =====
   Every outer island's great sealed landmark hides an island boss. Five of the island's sigil shards (its monsters drop them, 2 in 25)
   open the door for one fight in a round arena. The boss uses 2D's attacks with their wind-ups and timings (projectile fans and
   spirals, target circles, shockwave rings, leaps, charges, great-sword sweeps, blinks and summons) and gets faster at half health.
     Briarwood: Whispering Ruins vault, the Briar Queen (rare Webling pet)   Ashfall: the Fallen Bastion grate, the Iron Warlord (rare Warlord's blade)
     Ironcrest: the Giant's Stair door, the Frost Wyrm (rare Frostbite ring)  Shattered: the Fractured Temple, the Void Herald (rare Voidling pet)
     No Man's Land: the Old Silver Mine, Black Jack, the Outlaw King (rare Outlaw's hat)
   2D's health (x2.2 since Nov 9), gold, loot, XP (Attack, and 40% as much Tactics), the 5% rare drop and the Drop Card. When it falls you're
   walked back out after 6 seconds. Chapter two: The Sealed Doors (beat one) and Legend of the Isles (beat all five), counted in S.ibk.
   Section 109 for every boss: dungeon bosses have double health, bosses hit 60% harder when one is near, and you can eat once every 3 s. */
const IB={
 briarwood:{n:'The Briar Queen',door:'vault',lm:'Whispering Ruins',hp:420,col:0x5a8a3a,sc:[0x68b048,0x2e6a28],floor:['#56603e','#4e5838'],wall:'#3a4228',trim:'#1e2414',fog:0x141a0e,gold:[300,500],loot:[['oaklog',15],['willowlog',10],['emerald',1]],xp:1500,rare:['pet_pweb','Webling (pet)'],
   atk:[['fan',2.6,{n:3,spread:.35,sp:85,k:'web',slow:1}],['leap',5.5,{}],['summon',9,{key:'spiderling',n:3,cap:5}]]},
 ashfall:{n:'The Iron Warlord',door:'sealgate',lm:'The Fallen Bastion',hp:620,col:0xa04020,sc:[0xf07030,0x802010],floor:['#4a3430','#42302c'],wall:'#2e2220',trim:'#140c0a',fog:0x1a0e0a,gold:[450,750],loot:[['ibar',8],['gbar',3],['ruby',1]],xp:2200,rare:['eq_sword8','Warlord\'s blade'],
   atk:[['charge',4,{}],['sweep',3,{}],['circles',5,{n:5,r:20,delay:1.1,k:'fire'}]]},
 ironcrest:{n:'The Frost Wyrm',door:'sealdoor',lm:'The Giant\'s Stair',hp:820,col:0x78b8e0,sc:[0xb8e8ff,0x4888c0],floor:['#7c8ea0','#748698'],wall:'#506478',trim:'#2c3848',fog:0x18222c,gold:[600,950],loot:[['mbar',3],['mithore',8],['sapphire',1]],xp:3000,rare:['ja_frost','Frostbite ring'],
   atk:[['fan',2.4,{n:7,spread:.22,sp:110,k:'ice',slow:1}],['circles',4.5,{n:6,r:18,delay:1.2,k:'ice'}],['ring',6.5,{max:120}]]},
 shattered:{n:'The Void Herald',door:'temple',lm:'The Fractured Temple',hp:1100,col:0x8050c0,sc:[0xc8a0ff,0x5a3a8a],floor:['#2c2838','#353044'],wall:'#1e1a28',trim:'#0c0a14',fog:0x0c0a14,gold:[800,1300],loot:[['abar',3],['adamore',6],['sapphire',2]],xp:4200,rare:['pet_pvoidl','Voidling (pet)'],
   atk:[['spiral',2.8,{n:12,sp:80,k:'void'}],['blink',5,{}],['circles',5.5,{n:4,r:24,delay:1.3,k:'void'}],['summon',12,{key:'vwolf',n:2,cap:3,half:1}]]},
 nomans:{n:'Black Jack, the Outlaw King',door:'nmmine',lm:'The Old Silver Mine',hp:820,col:0xc8a040,sc:[0xe8e8f0,0x8a8a98],floor:['#6a5a48','#625240'],wall:'#4a3c2e',trim:'#2a2018',fog:0x1a140e,gold:[700,1100],loot:[['gbar',4],['sbar',4],['iarrow',30]],xp:3000,rare:['eq_ohat','Outlaw\'s hat'],
   atk:[['fan',1.9,{n:5,spread:.18,sp:170,k:'bullet',burst:2}],['circles',4.2,{n:3,r:26,delay:1.4,k:'dyn'}],['summon',11,{key:'bandit',n:2,cap:2}]]}};
for(const k in IB)IB[k].hp=Math.round(IB[k].hp*2.2);
const IBAW=30,IBAH=24,IBBX=15,IBBY=9,IB_BIG=1e6;
/* 2D's arena: an oval room, a way in at the bottom, six crystal pillars */
function genArena(){const G=new Uint8Array(IBAW*IBAH).fill(1),ex=IBAW>>1;
  for(let y=1;y<IBAH-1;y++)for(let x=1;x<IBAW-1;x++){const nx=(x-IBBX)/12.5,ny=(y-IBBY-2)/9.5;if(nx*nx+ny*ny<=1)G[y*IBAW+x]=0}
  for(let y=IBAH-6;y<IBAH;y++)for(let x=ex-1;x<=ex+1;x++)G[y*IBAW+x]=0;for(let x=0;x<IBAW;x++)G[(IBAH-1)*IBAW+x]=1;
  for(const[x,y]of[[5,6],[24,6],[4,14],[25,14],[9,18],[20,18]])G[y*IBAW+x]=1;return{G,ex}}
/* the arenas live with the dungeons (one floor each); you come out by the door */
const IBK0=DUNS.length;
for(const id in IB){const B=IB[id],m=WMAPS.find(q=>q.id===id),L=m&&m.R.lmi.find(l=>l.k===B.door);
  DUNS.push({id:'ib_'+id,ib:id,n:B.n,gen:'arena',W:IBAW,H:IBAH,floors:1,floor:hs(B.floor[0]),floor2:hs(B.floor[1]),wall:hs(B.wall),trim:hs(B.trim),fog:B.fog,mobs:[['slime',1]],boss:null,
    tx:L?m.otx+L.x+((L.w||1)>>1):0,ty:L?L.y+(L.h||1)+1:0});MOBDEF['ib_'+id]={n:B.n,hp:B.hp,spd:0,dmg:0,drop:[],gold:[0,0],big:true}}
MOBDEF.spiderling={n:'Spiderling',hp:12,spd:4.6,dmg:1,drop:[],gold:[0,0]};
{const _fo=floorOf;floorOf=function(k,f){const D=DUNS[k];if(!D||D.gen!=='arena')return _fo(k,f);const key=k*10+f;let F=FLOORS.get(key);if(F)return F;const g=genArena();
  /* the arenas sit on a fourth row under the dungeons' floors (the islands start where a sixth dungeon column would end) */
  F={k,f,D,G:g.G,W:D.W,H:D.H,ex:g.ex,ox:DOX+(k-IBK0)*DSTEP,oz:3*FSTEP,rnd:dRng(k),torch:new Map()};
  for(const[x,y]of[[1,10],[28,10],[3,4],[26,4]]){const vx=F.ox+x*TV+1,vz=F.oz+y*TV+1;F.torch.set(vx*100000+vz,{vx,vz,dx:x<15?1:-1,dy:0})}FLOORS.set(key,F);return F}}
{const _dc=dunCol;dunCol=function(vx,vz){const c=Math.floor((vx-DOX)/DSTEP),f=Math.floor(vz/FSTEP);if(f!==3)return _dc(vx,vz);const k=IBK0+c;if(c<0||!DUNS[k]||!DUNS[k].ib)return null;
  const F=floorOf(k,0),lx=vx-F.ox,lz=vz-F.oz,tx=Math.floor(lx/TV),tz=Math.floor(lz/TV);return{F,open:tx>=0&&tz>=0&&tx<F.W&&tz<F.H&&!F.G[tz*F.W+tx],tx,tz}}}
/* a save made inside an arena wakes up outside its door */
{const _ef=enterFloor;enterFloor=function(k,f){if(DUNS[k]&&DUNS[k].ib){S.dun=null;leaveDungeon('The way into the lair has closed behind you.');return}return _ef.apply(this,arguments)}}
/* ---------- the doors ---------- */
const IBDOOR=[];
for(const s of STATIONS)if(s.kind==='landmark'&&s.lk){const B=IB[s.isl];if(B&&s.lk===B.door){s.ib=s.isl;IBDOOR.push(s);s.label=B.lm}}
function ibDoorUse(s){const id=s.ib,B=IB[id],k='ibs_'+id,have=cnt(k);
  if(have<5){dialog(B.lm,['A great sealed door. Five '+nm(k).toLowerCase()+'s would open it (you have '+have+'). The island\'s monsters drop them.']);sfx('talk');return}
  take(k,5);try{save()}catch(e){}say('The five shards blaze with light. The door grinds open...');sfx('lvl');enterArena(id)}
/* the door glows while you carry five shards */
const ibGlow=IBDOOR.map(s=>{const B=IB[s.ib],m=new T.Mesh(new T.RingGeometry(1.2,1.6,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:B.sc[0],transparent:true,opacity:0,depthWrite:false}));m.position.set(s.x*VS,s.y*VS+.06,s.z*VS);scene.add(m);return{s,m}});
/* ---------- the fight ---------- */
const IBS={b:null,m:null,id:null,F:null,pr:[],hz:[],act:null,wind:null,cds:[],t:0,n:0,kick:0,fx:new Map(),beaten:false};
let SLOWP=0,BOSSNEAR=0;
const ibPx=()=>{const F=IBS.F;return{x:(pl.x-F.ox)/PXV,y:(pl.z-F.oz)/PXV}};
const ibSolid=(x,y)=>{const F=IBS.F,tx=Math.floor(x/16),ty=Math.floor(y/16);return tx<0||ty<0||tx>=F.W||ty>=F.H||!!F.G[ty*F.W+tx]};
function ibStep(b,dx,dy){if(!ibSolid(b.x+dx,b.y))b.x+=dx;if(!ibSolid(b.x,b.y+dy))b.y+=dy}
const ibHit=(d,msg)=>{if(dead||hurtT>0)return false;const h0=S.hp;hurtPlayer(d,null);if(S.hp<h0){say(msg);return true}return false};
function enterArena(id){const k=DUNS.findIndex(D=>D.ib===id);if(pnOpen)closePanel();clearFloor();const F=floorOf(k,0);dunFloor=F;S.dun={k,f:0};IBS.F=F;IBS.id=id;
  pl.x=F.ox+F.ex*TV+1.5;pl.z=F.oz+(F.H-3)*TV+1.5;pl.y=FY+1;vel.set(0,0,0);rY=pl.y;facing=Math.PI;yaw=0;
  dObj('exit',F,F.ex,F.H-2,'Way out');
  /* crystal pillars in the island's colours */
  const B=IB[id];for(const[x,y]of[[5,6],[24,6],[4,14],[25,14],[9,18],[20,18]]){const g=new T.Group(),vx=F.ox+x*TV+1.5,vz=F.oz+y*TV+1.5;
    for(const[w,h,ox,oz,c]of[[.7,3.2,0,0,B.sc[0]],[.5,2.2,.45,.3,B.sc[1]],[.45,1.8,-.4,-.25,B.sc[0]]]){const m=new T.Mesh(boxG(w,h,w),new T.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.35}));m.position.set(ox,h/2,oz);m.rotation.y=.4;g.add(m)}
    g.position.set(vx*VS,(FY+1)*VS,vz*VS);scene.add(g);dunObjs.push({mesh:g})}
  for(const t of F.torch.values()){const g=new T.Group();part(.12,.36,.12,0x5a3a20,0,0,0,g);const fl=part(.2,.26,.2,0,0,.28,0,g,new T.MeshBasicMaterial({color:0xffb040}));g.userData.fl=fl;
    g.position.set((t.vx+.5+t.dx*.6)*VS,(FY+4.6)*VS,(t.vz+.5)*VS);scene.add(g);torchFlames.push(g)}
  IBS.b={x:IBBX*16+8,y:IBBY*16+8,hp:B.hp,mhp:B.hp,ib:id,t:0,jump:0,half:0,face:0,cast:0};IBS.pr=[];IBS.hz=[];IBS.act=null;IBS.wind=null;IBS.cds=B.atk.map((a,i)=>1.5+i*1.2);IBS.beaten=false;
  IBS.m=spawnMob('ib_'+id,F.ox+IBS.b.x*PXV,F.oz+IBS.b.y*PXV,FY+1,{dun:1,hp:IB_BIG,max:IB_BIG,ibb:1});
  wantKey='';toast(B.n,'#c8a060');sfx('fire');setTimeout(()=>{if(IBS.b&&!IBS.beaten){say(B.n.toUpperCase()+' awakens!');sfx('lvl')}},500)}
const ibIn=()=>!!(S.dun&&DUNS[S.dun.k]&&DUNS[S.dun.k].ib&&IBS.b&&IBS.F&&dunFloor===IBS.F);
function ibStart(b,a,o){if(a==='summon'&&o.half&&b.hp>=b.mhp/2)return;if(a==='leap'||a==='charge'||a==='sweep')return ibFire(b,a,o);IBS.wind={a,o,t:0,d:a==='blink'?.35:.45}}
function ibFire(b,a,o){const T0=ibPx(),B=IB[b.ib],dx=T0.x-b.x,dy=T0.y-b.y,d=Math.hypot(dx,dy)||1,an=Math.atan2(dy,dx),en2=b.hp<b.mhp/2;
  if(a==='fan'){const shots=o.burst||1;for(let s=0;s<shots;s++)setTimeout(()=>{if(!ibIn()||IBS.beaten)return;const T2=ibPx(),an2=Math.atan2(T2.y-b.y,T2.x-b.x);for(let k=0;k<o.n;k++){const q=an2+(k-(o.n-1)/2)*o.spread;IBS.pr.push({id:++IBS.n,x:b.x,y:b.y,vx:Math.cos(q)*o.sp,vy:Math.sin(q)*o.sp,t:3,k:o.k,slow:o.slow})}sfx('swing')},s*350)}
  else if(a==='spiral'){const n=en2?o.n+4:o.n;b.sp0=(b.sp0||0)+.4;for(let k=0;k<n;k++){const q=k/n*6.283+b.sp0;IBS.pr.push({id:++IBS.n,x:b.x,y:b.y,vx:Math.cos(q)*o.sp,vy:Math.sin(q)*o.sp,t:3.4,k:o.k})}}
  else if(a==='circles'){const n=o.n+(en2?2:0);for(let k=0;k<n;k++){const r=k?20+Math.random()*50:0,q=Math.random()*6.283;IBS.hz.push({id:++IBS.n,k:'circ',x:T0.x+Math.cos(q)*r,y:T0.y+Math.sin(q)*r*.7,r:o.r,t:0,d:o.delay+k*.08,kind:o.k})}}
  else if(a==='ring')IBS.hz.push({id:++IBS.n,k:'ring',x:b.x,y:b.y,r:10,max:o.max,t:0});
  else if(a==='leap'){IBS.act={k:'leap',t:0,d:1,tx:T0.x,ty:T0.y,ox:b.x,oy:b.y};IBS.hz.push({id:++IBS.n,k:'circ',x:T0.x,y:T0.y,r:30,t:0,d:1,kind:'land',nohit:1})}
  else if(a==='charge')IBS.act={k:'charge',t:0,d:.75,ax:dx/d,ay:dy/d,run:0};
  else if(a==='sweep')IBS.act={k:'sweep',t:0,d:.65,an};
  else if(a==='blink'){for(let t=0;t<30;t++){const x=(4+Math.random()*(IBAW-8))*16,y=(3+Math.random()*(IBAH-9))*16;if(!ibSolid(x+8,y+8)&&Math.hypot(x-T0.x,y-T0.y)>70){ibPuff(b,B.sc[0]);b.x=x+8;b.y=y+8;ibPuff(b,B.sc[0]);break}}}
  else if(a==='summon'){if(o.half&&!en2)return;const alive=mobs.filter(m=>m.ibadd&&!m.dead).length;for(let k=alive;k<Math.min(o.cap,alive+o.n);k++){const q=Math.random()*6.283,x=b.x+Math.cos(q)*40,y=b.y+Math.sin(q)*28;if(ibSolid(x,y))continue;
    const F=IBS.F,hp=o.key==='spiderling'?12:o.key==='bandit'?30:40;spawnMob(o.key,F.ox+x*PXV,F.oz+y*PXV,FY+1,{dun:1,ibadd:1,hp,max:hp})}}}
function ibPuff(b,c){const F=IBS.F;for(let k=0;k<12;k++){const p=new T.Mesh(boxG(.16,.16,.16),new T.MeshBasicMaterial({color:c,transparent:true}));p.position.set((F.ox+b.x*PXV)*VS,(FY+2.5)*VS,(F.oz+b.y*PXV)*VS);scene.add(p);const v=[(Math.random()-.5)*4,Math.random()*3,(Math.random()-.5)*4];let t=0;
  const mv=()=>{t+=1/60;p.position.x+=v[0]/60;p.position.y+=v[1]/60;p.position.z+=v[2]/60;p.material.opacity=1-t/.5;if(t<.5)requestAnimationFrame(mv);else scene.remove(p)};mv()}}
/* the boss's turn: from the monster loop, in place of walking and biting */
function ibMobTick(m,dt){if(!ibIn()||m!==IBS.m){m.gone=1;return}const b=IBS.b,B=IB[b.ib],F=IBS.F;
  const lost=IB_BIG-m.hp;if(lost>0&&!IBS.beaten){b.hp-=lost;IBS.hitAt=performance.now()}m.hp=IB_BIG;m.burn=0;m.psn=0;m.kx=m.kz=0;if(m.frz>0){m.frz-=dt}
  if(b.hp<=0&&!IBS.beaten){ibReward();return}
  if(IBS.beaten){m.R.root.scale.setScalar(Math.max(.01,m.R.root.scale.x-dt*1.5));return}
  const en2=b.hp<b.mhp/2;b.t+=dt;if(!b.half&&en2){b.half=1;say(B.n+' is enraged!');sfx('lvl')}
  const T0=ibPx(),dx=T0.x-b.x,dy=T0.y-b.y,d=Math.hypot(dx,dy)||1;let mv=0;
  if(b.cast>0)b.cast-=dt;if(IBS.wind){IBS.wind.t+=dt;if(IBS.wind.t>=IBS.wind.d){const w=IBS.wind;IBS.wind=null;b.cast=.4;ibFire(b,w.a,w.o)}}
  const A=IBS.act;if(A){A.t+=dt;
    if(A.k==='leap'){const p=Math.min(1,A.t/A.d);b.x=A.ox+(A.tx-A.ox)*p;b.y=A.oy+(A.ty-A.oy)*p;b.jump=Math.sin(p*Math.PI)*30;if(p>=1){b.jump=0;IBS.act=null;IBS.hz.push({id:++IBS.n,k:'ring',x:b.x,y:b.y,r:8,max:56,t:0});if(Math.hypot(T0.x-b.x,T0.y-b.y)<26)ibHit(2,B.n+' lands on you!');sfx('mine')}}
    else if(A.k==='charge'){if(A.t>A.d){const sp=260*dt,nx=b.x+A.ax*sp,ny=b.y+A.ay*sp;if(!ibSolid(nx,ny+6)&&A.run<.6){b.x=nx;b.y=ny;A.run+=dt;mv=1;if(Math.hypot(T0.x-b.x,T0.y-b.y)<22&&!A.hit){A.hit=1;ibHit(2,B.n+' tramples you!')}}else IBS.act=null}}
    else if(A.k==='sweep'){if(A.t>A.d&&!A.done){A.done=1;const q=Math.atan2(T0.y-b.y,T0.x-b.x),da=Math.abs(((q-A.an+Math.PI*3)%(Math.PI*2))-Math.PI);if(d<64&&da<1.1)ibHit(2,'The great sword cleaves you!');sfx('swing')}if(A.t>A.d+.3)IBS.act=null}}
  else{const want=b.ib==='nomans'||b.ib==='shattered'?90:30;if(!IBS.wind&&!(m.frz>0)){if(d>want+10){ibStep(b,dx/d*(en2?34:26)*dt,dy/d*(en2?34:26)*dt);mv=1}else if(d<want-10){ibStep(b,-dx/d*24*dt,-dy/d*24*dt);mv=1}}
    for(let i=0;i<B.atk.length;i++){IBS.cds[i]-=dt*(en2?1.35:1);if(IBS.cds[i]<=0&&!IBS.act&&!IBS.wind){IBS.cds[i]=B.atk[i][1]*(.85+Math.random()*.3);ibStart(b,B.atk[i][0],B.atk[i][2]);break}}}
  /* projectiles */
  for(const p of IBS.pr){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(ibSolid(p.x,p.y+4)){p.t=0;continue}
    if(Math.hypot(T0.x-p.x,T0.y-p.y)<8){p.t=0;if(ibHit(1,p.k==='web'?'You\'re caught in sticky web!':p.k==='ice'?'An icicle hits you!':p.k==='bullet'?'Black Jack\'s bullet hits you!':'A void orb hits you!')&&p.slow)SLOWP=2}}
  IBS.pr=IBS.pr.filter(p=>p.t>0);
  /* circles and rings */
  for(const h of IBS.hz){h.t+=dt;if(h.k==='circ'){if(h.t>=h.d&&!h.done){h.done=1;if(!h.nohit&&Math.hypot(T0.x-h.x,(T0.y-h.y)*1.4)<h.r)ibHit(h.kind==='dyn'?2:1,h.kind==='fire'?'Fire rains down on you!':h.kind==='ice'?'An icicle crashes onto you!':h.kind==='dyn'?'Dynamite!':'The void bursts under you!');if(h.kind!=='land')sfx(h.kind==='dyn'?'mine':'swing')}}
    else{const pr=h.r;h.r+=150*dt;const dd=Math.hypot(T0.x-h.x,T0.y-h.y);if(!h.hit&&dd>pr-6&&dd<h.r+6){h.hit=1;if(ibHit(1,'A shockwave knocks into you!')&&b.ib==='ironcrest')SLOWP=1.5}}}
  IBS.hz=IBS.hz.filter(h=>h.k==='circ'?h.t<h.d+.35:h.r<h.max);
  /* the model */
  const R=m.R;m.x=F.ox+b.x*PXV;m.z=F.oz+b.y*PXV;m.y=FY+1;R.root.position.set(m.x*VS,(m.y+b.jump*PXV)*VS+(R.lift||0),m.z*VS);
  const face=A&&A.k==='charge'?Math.atan2(A.ax,A.ay):A&&A.k==='sweep'?Math.atan2(Math.cos(A.an),Math.sin(A.an)):Math.atan2(dx,dy);let cur=R.root.rotation.y,dd2=((face-cur+Math.PI*3)%(Math.PI*2))-Math.PI;R.root.rotation.y=cur+dd2*Math.min(1,dt*5);
  if(R.anim)R.anim(b.t,mv,IBS.wind?IBS.wind.t/IBS.wind.d:0,A,b.cast>0);
  const hit=performance.now()-(IBS.hitAt||0)<110;R.root.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissive&&!o.userData.glow)o.material.emissive.setHex(hit?0x502020:0)});
  ibDraw()}
/* drawing the attacks: projectiles as glowing cubes, circles filling on the floor, rings, the charge lane and the sweep arc */
const IBPC={web:[0xf0f0f0,0xc8c8c8],ice:[0xe8f8ff,0x78c0f0],bullet:[0xf8e070,0x302010],void:[0xd8b0ff,0x7040c0]};
const IBHC={fire:0xff7828,ice:0xa0dcff,void:0xb478ff,dyn:0xffc850,land:0x78c85a};
function ibDraw(){const F=IBS.F,seen=new Set(),Y=(FY+1)*VS+.05,mat=(c,op)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:op,side:T.DoubleSide,depthWrite:false,depthTest:false});
  const get=(id,mk)=>{let o=IBS.fx.get(id);if(!o){o=mk();o.renderOrder=5;o.traverse(q=>q.renderOrder=5);scene.add(o);IBS.fx.set(id,o)}seen.add(id);return o};
  const at=(o,x,y,h)=>o.position.set((F.ox+x*PXV)*VS,h,(F.oz+y*PXV)*VS);
  for(const p of IBS.pr){const o=get('p'+p.id,()=>{const g=new T.Group(),c=IBPC[p.k]||IBPC.void,s=p.k==='bullet'?.14:.26;const a=new T.Mesh(boxG(s,s,s),new T.MeshBasicMaterial({color:c[1]})),b2=new T.Mesh(boxG(s*.6,s*.6,s*.6),new T.MeshBasicMaterial({color:c[0]}));b2.position.y=s*.1;g.add(a,b2);return g});
    at(o,p.x,p.y,(FY+1)*VS+.75);o.rotation.y+=.2;o.rotation.x+=.15}
  for(const h of IBS.hz){const c=IBHC[h.kind]||0xf0e6d2;
    if(h.k==='circ'){const o=get('h'+h.id,()=>{const g=new T.Group(),a=new T.Mesh(new T.RingGeometry(.92,1,32).rotateX(-Math.PI/2),mat(c,.8)),f=new T.Mesh(new T.CircleGeometry(1,32).rotateX(-Math.PI/2),mat(c,.3));g.add(a,f);g.userData={a,f};return g});
      const R0=h.r*PXV*VS,p=Math.min(1,h.t/h.d);at(o,h.x,h.y,Y);o.scale.set(R0,1,R0*.7);if(!h.done){o.userData.f.scale.setScalar(Math.max(.01,p));o.userData.f.material.opacity=.15+.3*p;o.userData.a.material.opacity=.5+.4*Math.sin(performance.now()/60)}else{o.userData.f.scale.setScalar(1);o.userData.f.material.opacity=.55*(1-(h.t-h.d)/.35);o.userData.a.material.opacity=0}}
    else{const o=get('h'+h.id,()=>new T.Mesh(new T.RingGeometry(.9,1,48).rotateX(-Math.PI/2),mat(0xf0e6d2,.8)));const R0=h.r*PXV*VS;at(o,h.x,h.y,Y);o.scale.set(R0,1,R0*.62);o.material.opacity=.8*(1-h.r/h.max)}}
  const A=IBS.act,b=IBS.b;
  if(A&&A.k==='charge'&&A.t<A.d){const o=get('charge',()=>new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),mat(0xff503c,.5)));const L=160*PXV*VS;at(o,b.x+A.ax*80,b.y+A.ay*80,Y);o.scale.set(10*PXV*VS*2,1,L);o.rotation.y=Math.atan2(A.ax,A.ay);o.material.opacity=.35+.3*Math.sin(performance.now()/50)}
  if(A&&A.k==='sweep'&&!A.done){const o=get('sweep',()=>new T.Mesh(new T.CircleGeometry(1,24,-1.1,2.2).rotateX(-Math.PI/2),mat(0xff5a3c,.3)));at(o,b.x,b.y,Y);const R0=64*PXV*VS;o.scale.set(R0,1,R0);o.rotation.y=-A.an;o.material.opacity=.15+.25*(A.t/A.d)}
  for(const[id,o]of IBS.fx)if(!seen.has(id)){scene.remove(o);o.traverse(q=>{if(q.geometry)q.geometry.dispose();if(q.material)q.material.dispose()});IBS.fx.delete(id)}}
function ibClear(){IBS.pr=[];IBS.hz=[];IBS.act=null;IBS.wind=null;ibDraw()}
/* it falls: 2D's ibReward */
function ibReward(){const b=IBS.b,B=IB[b.ib];IBS.beaten=true;ibClear();for(const m of mobs)if(m.ibadd&&!m.dead){m.dead=true;m.deadT=.6}
  const g0=B.gold[0]+Math.floor(Math.random()*(B.gold[1]-B.gold[0]));S.gold+=g0;const got=[g0+' gold'];
  for(const[k,n]of B.loot)if(IT[k]){give(k,n);got.push(n+' × '+nm(k).toLowerCase())}addXp(ATK,B.xp);addXp(TAC,Math.round(B.xp*.4));
  let rare=null;if(Math.random()<.05||window.SQIBRARE){const[rk,rn]=B.rare;rare=rn;if(/^pet_/.test(rk)){const pk=rk.slice(4);if(cnt(rk)>0||S.eq.pet===rk)give(rk);else givePet(pk)}else give(rk)}
  S.ibk=S.ibk||[];if(!S.ibk.includes(b.ib)){S.ibk.push(b.ib);questCheck();const q=curQuest();if(q&&q.type==='ib'&&S.ibk.length>=q.amt)setTimeout(()=>{say('Quest updated: '+q.n+' - return to Elder Rowan.');sfx('lvl')},2500)}
  S.bosses=S.bosses||{};S.bosses['ib_'+b.ib]=(S.bosses['ib_'+b.ib]||0)+1;
  const ck='ib:'+b.ib;if(DCBY[ck]&&dcRoll())dcGive(ck,'islandboss');
  toast(B.n+' is defeated!','#f0c040');say(B.n+' is defeated! '+got.join(', ')+(rare?'. RARE DROP: '+rare.toUpperCase()+'!':'.'));sfx('lvl');
  const F=IBS.F;for(let k=0;k<30;k++){const q=k/30*6.283,p=new T.Mesh(boxG(.2,.2,.2),new T.MeshBasicMaterial({color:k%2?B.sc[0]:0xf8d048,transparent:true}));p.position.set((F.ox+b.x*PXV)*VS,(FY+3)*VS,(F.oz+b.y*PXV)*VS);scene.add(p);let t=0;
    const mv=()=>{t+=1/60;p.position.x+=Math.cos(q)*5/60;p.position.z+=Math.sin(q)*5/60;p.position.y+=(2-t*6)/60;p.material.opacity=1-t/.8;if(t<.8)requestAnimationFrame(mv);else scene.remove(p)};mv()}
  try{save()}catch(e){}
  clearTimeout(IBS.kick);IBS.kick=setTimeout(function out(){if(!ibIn()&&!(S.dun&&DUNS[S.dun.k]&&DUNS[S.dun.k].ib))return;if(dead){IBS.kick=setTimeout(out,2000);return}if(pnOpen)closePanel();IBS.b=null;if(IBS.m){IBS.m.gone=1;IBS.m=null}leaveDungeon('The way into the lair closes behind you. Bring more sigil shards to face it again.')},6000)}
/* ticking: slows, the door glows, the boss bar; leaving the arena tidies up */
const ibbEl=document.createElement('div');ibbEl.id='ibb';document.body.appendChild(ibbEl);
(()=>{const st=document.createElement('style');st.textContent='#ibb{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 8px);z-index:9;display:none;width:min(420px,calc(100vw - 24px));box-sizing:border-box;padding:4px 8px 6px;background:rgba(20,16,24,.82);color:#f8f0e0;font:700 13px var(--pf);text-align:center;pointer-events:none;border-radius:4px}#ibb .bar{height:10px;margin-top:3px;background:#3a1a1a;outline:1px solid #f8f0e0}#ibb .bar i{display:block;height:100%}';document.head.appendChild(st)})();
function ibTick(dt){if(SLOWP>0)SLOWP=Math.max(0,SLOWP-dt);
  const t=performance.now()/1000;for(const o of ibGlow){const n=cnt('ibs_'+o.s.ib);o.m.material.opacity=n>=5?.3+.25*Math.sin(t*3):0;o.m.scale.setScalar(1+.08*Math.sin(t*3))}
  const inA=ibIn();if(!inA&&(IBS.b||IBS.fx.size)){if(!(S.dun&&DUNS[S.dun.k]&&DUNS[S.dun.k].ib)){IBS.b=null;IBS.m=null;ibClear()}}
  const b=IBS.b,show=inA&&b&&!IBS.beaten&&!pnOpen;ibbEl.style.display=show?'block':'none';if(show){const B=IB[b.ib],f=Math.max(0,b.hp/b.mhp),c=b.hp<b.mhp/2?'#f05030':'#'+B.col.toString(16).padStart(6,'0');
    ibbEl.innerHTML=esc(B.n.toUpperCase())+'<div class="bar"><i style="width:'+(f*100).toFixed(1)+'%;background:'+c+'"></i></div>'}
  /* section 109: a boss within 360 px (or an arena) makes every hit on you 60% harder */
  BOSSNEAR=inA&&b&&!IBS.beaten?1:0;if(!BOSSNEAR)for(const m of mobs){if(m.dead)continue;const D=MOBDEF[m.type];if(!(D&&(D.boss||D.big)))continue;if(m.wb&&!(WB.b&&wbHp(WB.b)>0))continue;if(Math.hypot(m.x-pl.x,m.z-pl.z)<360*PXV){BOSSNEAR=1;break}}
  if(EATCD>0)EATCD-=dt}
/* ---------- section 109: tougher bosses, a 3-second eating cooldown ---------- */
let EATCD=0;
{const _hp=hurtPlayer;hurtPlayer=function(n,src){return _hp.call(this,BOSSNEAR?Math.ceil(n*1.6*10)/10:n,src)}}
{const _sm=spawnMob;spawnMob=function(type,x,z,y,o){const m=_sm.apply(this,arguments);const D=MOBDEF[type];if(m&&D&&D.boss&&!m.wb&&!m.ibb&&!m._hard){m._hard=1;m.hp=Math.round(m.hp*2);m.max=Math.round((m.max||m.hp/2)*2)}return m}}
{const _eat=eat;eat=function(k){if(EATCD>0&&(FOODV[k]||POTS[k])&&!POTS[k]){say('Still chewing... ('+EATCD.toFixed(1)+'s)');return}const h0=S.hp,f0=S.food,n0=cnt(k);const r=_eat.apply(this,arguments);if(!POTS[k]&&(S.hp!==h0||S.food!==f0||cnt(k)!==n0))EATCD=3;return r}}
/* ---------- quests: The Sealed Doors and Legend of the Isles (2D chapter two) ---------- */
{const gi=QUESTS.findIndex(q=>q.n==='Grandmaster');QUESTS.splice(gi>=0?gi:QUESTS.length,0,{n:'The Sealed Doors',d:'"Every island hides a sealed door, and something waits behind it." Gather an island\'s sigil shards (its monsters drop them), open its door and defeat the island boss inside.',type:'ib',amt:1,r:{g:1500,xp:[ATK,4000]},fin:'You opened one of the old doors and lived. Remarkable.'});
  QUESTS.push({n:'Legend of the Isles',d:'"There are five sealed doors in these seas." Defeat all five island bosses: the Briar Queen, the Iron Warlord, the Frost Wyrm, the Void Herald and Black Jack.',type:'ib',amt:5,r:{g:5000,xp:[TAC,10000]},fin:'A legend of the isles. I\'m proud to have known you from the start.'})}
const IBQ_AT=QUESTS.findIndex(q=>q.n==='The Sealed Doors');
{const _qp=questProgress;questProgress=function(){const q=curQuest();if(q&&q.type==='ib')return[Math.min((S.ibk||[]).length,q.amt),q.amt];return _qp.apply(this,arguments)}}
if(window.SQ3D_TEST)window.__sqib={IB,IBS,enterArena,ibReward,ibDoorUse,IBDOOR,get SLOWP(){return SLOWP},get BOSSNEAR(){return BOSSNEAR},get EATCD(){return EATCD}};

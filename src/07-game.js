/* ===== 07 game: player state, skills, bag, gathering, fishing, fires, cooking, smithing, farming, combat, monsters, quests ===== */
const DAYLEN=720,DAYLIGHT=480;
const S={name:'',look:{sk:1,hs:0,hc:1,sh:2,pn:1,ht:0,hcol:0,so:0},xp:new Array(16).fill(0),inv:{},eq:{},gold:0,pos:null,time:120,day:1,hp:6,food:100,mana:10,
  q:{i:0,acc:false,prog:0,night:0},qv:2,plots:null,buffs:{},kills:0};
const lv=i=>lvOfXp(S.xp[i]);
const totalLv=()=>S.xp.reduce((a,x)=>a+lvOfXp(x),0);
const maxHp=()=>6+Math.floor(lv(DEF)/15);
const maxMana=()=>10+Math.floor(lv(MAG)/5)+(P(MAG,'reservoir')?5:0)+(P(MAG,'archmage')?10:0);
const nm=k=>(IT[k]&&IT[k].n)||k;
const cnt=k=>S.inv[k]|0;
function give(k,n=1){S.inv[k]=(S.inv[k]|0)+n;bagDirty=true}
function take(k,n=1){if(cnt(k)<n)return false;S.inv[k]-=n;if(S.inv[k]<=0)delete S.inv[k];bagDirty=true;return true}
const hasAll=c=>Object.entries(c).every(([k,n])=>cnt(k)>=n);
const takeAll=c=>{for(const k in c)take(k,c[k])};
let bagDirty=true;
function addXp(i,x){x=Math.round(x*(S.buffs.wis?1.2:1)*xpMul(i));if(x<=0)return;const b=lv(i);S.xp[i]=Math.min(S.xp[i]+x,200000000);const a=lv(i);
  floatText('+'+x+' '+AB[i],SKC[i]);if(a>b){toast('Level up! '+SKN[i]+' '+a,SKC[i]);sfx('lvl')}questCheck()}

/* ---------- player body & physics (voxel units) ---------- */
const HW=.6,PH=3.5;
const pl={x:0,y:60,z:0},vel=new T.Vector3();let onGround=false,inWater=false,rY=0,facing=0,walk=0,phase=0;
function nodeAtTile(tx,ty){return NODEAT.get(nkey(tx,ty))}
const NR={tree:.7,pine:.7,oak:.9,willow:.7,maple:.7,yew:.7,cactus:.5,bush:1,nutbush:1,rock:1.2,ore:1.2,gold:1.2,mith:1.2,adam:1.2,boulder:1.6,obi:1.6,obg:1.6,obm:1.6,oba:1.6};
const NH={tree:13,void:14,pine:15,oak:15,willow:12,maple:13,yew:16,cactus:7,rock:4,boulder:5,ore:4,gold:4,mith:4,adam:4,obi:5,obg:5,obm:5,oba:5,bush:3,nutbush:3};
function hit(px,py,pz){
  for(let x=Math.floor(px-HW);x<=Math.floor(px+HW);x++)for(let y=Math.floor(py);y<=Math.floor(py+PH-.01);y++)for(let z=Math.floor(pz-HW);z<=Math.floor(pz+HW);z++){const b=blockAt(x,y,z);if(b<0||SOLID[b])return true}
  for(let tx=Math.floor((px-HW+.4)/TV);tx<=Math.floor((px+HW-.4)/TV);tx++)for(let ty=Math.floor((pz-HW+.4)/TV);ty<=Math.floor((pz+HW-.4)/TV);ty++){const n=nodeAtTile(tx,ty);
    if(n&&nodeSolid(n)&&py<n.gy+NH[n.k]&&py+PH>n.gy){const cx=tx*TV+1.5,cz=ty*TV+1.5,r=NR[n.k]||1.2;
      if(Math.abs(px-cx)<r+HW&&Math.abs(pz-cz)<r+HW)return true}}
  for(const s of STATIONS)if(Math.abs(px-s.x)<s.r+HW&&Math.abs(pz-s.z)<s.r+HW&&py<s.y+s.h&&py+PH>s.y)return true;
  return false}
function move(dx,dy,dz,canStep){
  const steps=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dy),Math.abs(dz))/.35));let blocked=false;onGround=false;dx/=steps;dy/=steps;dz/=steps;
  const stepUp=()=>canStep&&!hit(pl.x,pl.y+1.02,pl.z)&&(pl.y+=1.02,true);
  for(let s=0;s<steps;s++){
    if(dy){pl.y+=dy;if(hit(pl.x,pl.y,pl.z)){if(dy<0){pl.y=Math.floor(pl.y)+1;if(hit(pl.x,pl.y,pl.z))pl.y-=dy;onGround=true}else pl.y=Math.floor(pl.y+PH)-PH-.001;vel.y=0;dy=0}}
    if(dx){pl.x+=dx;if(hit(pl.x,pl.y,pl.z)&&!stepUp()){pl.x-=dx;blocked=true;dx=0}}
    if(dz){pl.z+=dz;if(hit(pl.x,pl.y,pl.z)&&!stepUp()){pl.z-=dz;blocked=true;dz=0}}}
  if(!onGround&&vel.y<=0&&hit(pl.x,pl.y-.03,pl.z))onGround=true;
  return blocked}
const SPAWN=(()=>{const vx=Math.floor(MAP.SP[0]*TV),vz=Math.floor(MAP.SP[1]*TV);return[vx+.5,groundV(vx,vz)+1,vz+.5]})();
function respawn(msg){const rm=S.dun?null:curReg();if(S.dun){clearFloor();S.dun=null}sailing=false;[pl.x,pl.y,pl.z]=SPAWN;if(rm){const sp=rm.R.spawn;pl.x=(rm.otx+sp[0])*TV+1.5;pl.z=sp[1]*TV+3.5;pl.y=groundV(Math.floor(pl.x),Math.floor(pl.z))+1;wantKey=''}vel.set(0,0,0);S.hp=maxHp();S.food=Math.max(S.food,60);rY=pl.y;fishing=null;if(msg)say(msg)}
const tilePos=()=>({tx:pl.x/TV,ty:pl.z/TV});
const isNight=()=>S.time%DAYLEN>=DAYLIGHT;

/* ---------- stations, fires, plots ---------- */
const STATIONS=[];
function addStation(kind,tx,ty,label){const vx=Math.floor(tx*TV),vz=Math.floor(ty*TV);const gy=groundV(vx,vz)+1;STATIONS.push({kind,x:vx+.5,z:vz+.5,y:gy,h:3,r:.9,label});}
(()=>{const b=k=>MAP.B.find(q=>q.k===k);const side=(k,dx,kind,lab)=>{const q=b(k);if(q)addStation(kind,q.tx+(dx<0?-1.2:q.w+1.2),q.ty+1.6,lab)};
  side('smith',1,'furnace','Furnace');side('smith',-1,'anvil','Anvil');
  side('forge',1,'furnace','Furnace');side('forge',-1,'anvil','Anvil');
  side('dh_hall',-1,'furnace','Furnace');side('dh_forge',1,'anvil','Anvil');
  side('fh_work',1,'anvil','Anvil');side('fh_work',-1,'furnace','Furnace');
  side('inn',1,'stove','Cooking stove');side('fh_lodge',1,'stove','Cooking stove');side('dh_rest',1,'stove','Cooking stove');side('tw_kitchen',1,'stove','Cooking stove');
  const em=MAP.NPC.find(n=>n.k==='emporium');if(em)addStation('cauldron',em.x+2.2,em.y+.4,'Cauldron');
  addStation('bench',110.5+3.4,110+5.2,'Crafting bench')})();
const fires=[];
const plots=(()=>{const bea=MAP.NPC.find(n=>n.id==='bea')||{x:102,y:117};const out=[];for(let j=0;j<2;j++)for(let i=0;i<4;i++)out.push({tx:Math.floor(bea.x)-6+i,ty:Math.floor(bea.y)+1+j,crop:null,stage:0,t:0,w:0});return out})();
for(const p of plots){const n=nodeAtTile(p.tx,p.ty);if(n){NODEAT.delete(nkey(p.tx,p.ty));n.gone=1}}

/* ---------- targeting: what HIT would act on ---------- */
function faceVec(){if(camModeId()==='fp')return[-Math.sin(yaw),-Math.cos(yaw)];return[Math.sin(facing),Math.cos(facing)]}
function inCone(dx,dz,d,cone){if(d<1.2)return true;const[fx,fz]=faceVec();return(dx*fx+dz*fz)/d>cone}
function findTarget(){
  const px=pl.x*VS,pz=pl.z*VS,py=pl.y*VS;let best=null,bs=1e9;
  const cand=(kind,ref,x,z,reach,cone=.35,y)=>{const dx=x-px,dz=z-pz,d=Math.hypot(dx,dz);if(d>reach||!inCone(dx,dz,d,cone))return;if(y!=null&&Math.abs(y-py)>2.5)return;const[fx,fz]=faceVec();const sc=d-(dx*fx+dz*fz)/(d||1)*.8;if(sc<bs){bs=sc;best={kind,ref,x,z,d}}};
  for(const m of mobs)if(!m.dead)cand('mob',m,m.x*VS,m.z*VS,MOBDEF[m.type].boss?3.6:2.4,.2,m.y*VS);
  if(best)return best;
  for(const n of MAP.NPC)if(n.mesh)cand('npc',n,n.wx,n.wz,curRoom?3.6:2.6,.2);
  for(const s of STATIONS)if(!s.nohit)cand('station',s,s.x*VS,s.z*VS,2.4);
  for(const f of fires)cand('fire',f,f.x*VS,f.z*VS,2.2);
  for(const p of plots)cand('plot',p,(p.tx+.5)*TM,(p.ty+.5)*TM,2.2);
  const ttx=Math.floor(pl.x/TV),tty=Math.floor(pl.z/TV);
  for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const n=nodeAtTile(ttx+i,tty+j);if(n&&!n.gone)cand('node',n,(n.tx+.5)*TM,(n.ty+.5)*TM,2.5,.3,n.gy*VS)}
  if(best)return best;
  /* ranged: monsters further away when holding a bow or wand */
  const off=IT[S.eq.off]&&IT[S.eq.off].eq;
  if(off&&(off.kind==='bow'||off.kind==='wand')){const rng=off.kind==='bow'?bowRng():12;for(const m of mobs)if(!m.dead)cand('mob',m,m.x*VS,m.z*VS,rng,.6,m.y*VS);if(best)return best}
  /* water in front: fishing */
  const[fx,fz]=faceVec();for(const r of[1.4,2.2,3,3.8]){const wx=px+fx*r,wz=pz+fz*r;for(let y=Math.floor(pl.y)+1;y>=pl.y-7;y--){const b=blockAt(wx/VS,y,wz/VS);if(b===WATER)return{kind:'water',x:wx,z:wz,y:(SEA+.82)*VS,d:r};if(b<0||SOLID[b])break}}
  return null}
function hitWord(t){if(!t)return'HIT';
  if(t.kind==='mob')return'ATTACK';if(t.kind==='npc')return'TALK';if(t.kind==='fire')return'COOK';if(t.kind==='water')return fishing?'STOP':'FISH';
  if(t.kind==='station')return({wreck:S.wreck===S.day?'…':'SEARCH',hut:'LOOK',furnace:'SMELT',anvil:'SMITH',stove:'COOK',cauldron:'BREW',bench:'CRAFT',entrance:'ENTER',grotto:'ENTER',stairs:'DOWN',exit:dunFloor&&dunFloor.f?'UP':'LEAVE',chest:t.ref.opened?'EMPTY':'OPEN',grave:'COLLECT'})[t.ref.kind];
  if(t.kind==='plot'){const p=t.ref;return!p.crop?'PLANT':p.stage>=CROPS[p.crop].max?'HARVEST':'WATER'}
  if(t.kind==='node'){const n=t.ref;if(n.st)return'…';const k=NK[n.k];return k.sk===WC?'CHOP':k.sk===MIN?'MINE':'PICK'}return'HIT'}
function targetLabel(t){if(!t)return'';
  if(t.kind==='mob')return MOBDEF[t.ref.type].n+' · '+Math.ceil(t.ref.hp)+'/'+t.ref.max;
  if(t.kind==='npc')return t.ref.label;if(t.kind==='station')return t.ref.kind==='chest'&&t.ref.opened?'Empty chest':t.ref.label;if(t.kind==='fire')return'Campfire';
  if(t.kind==='plot'){const p=t.ref;if(!p.crop)return'Farm plot';const c=CROPS[p.crop];return c.n+(p.stage>=c.max?' · ready!':' · growing'+(p.w?' (watered)':''))}
  if(t.kind==='water')return'Water';
  if(t.kind==='node'){const n=t.ref,k=NK[n.k];if(n.st)return k.n+' · regrowing';return k.n+' · '+SKN[k.sk]+' '+k.lv}return''}

/* ---------- actions ---------- */
let swingT=0,heldShow=null,heldT=0,fishing=null,actCount=0;
const toolTier=slot=>{const k=S.eq[slot];return k&&IT[k]&&IT[k].eq?IT[k].eq.tier:0};
function doHit(){if(swingT>0||dead)return;const t=findTarget();
  if(fishing&&(!t||t.kind!=='water')){fishing=null}
  if(!t){swing(.45,null);return}
  if(t.kind==='mob')return attackMob(t.ref,t.d);
  if(t.kind==='npc')return talkTo(t.ref);
  if(t.kind==='station')return useStation(t.ref);
  if(t.kind==='fire')return openStation('fire');
  if(t.kind==='plot')return farmPlot(t.ref);
  if(t.kind==='water')return startFishing(t);
  if(t.kind==='node')return gather(t.ref)}
function swing(dur,tool){swingT=dur;swingD=Math.max(.05,dur);heldShow=tool;heldT=Math.max(1.2,dur+.4);actCount++}
function gather(n){const k=NK[n.k];
  if(n.st){say(k.n+' is growing back.');return swing(.3,null)}
  if(lv(k.sk)<k.lv){say('You need '+SKN[k.sk]+' level '+k.lv+' for this.');return swing(.3,null)}
  let pw=1,tier=0;
  if(k.tool){tier=toolTier(k.tool);
    if(k.tool==='pick'&&tier<1){say('You need a pickaxe. Craft one with C (4 wood).');return swing(.3,null)}
    if(tier<k.tl){say('You need a'+(k.tl>=7?'n':'')+' '+['','wooden','stone','iron','steel','mithril','mithril','adamant','adamant','meteorite'][k.tl]+(k.tool==='axe'?' axe':' pickaxe')+' or better.');return swing(.3,null)}}
  if(k.sledge&&baseOf(S.eq.main)!=='eq_sledge'){say('Boulders need the Stone Sledgehammer. Each one is four rocks in one.');return swing(.3,null)}
  if(k.sk!==WC&&k.sk!==MIN){/* foraging and the rest: unchanged */
    swing(.7/(1+(k.sk===FOR?gSpeed(FOR):0)),'hand');sfx('pick');n.acc+=1;n.shake=.25;if(n.acc<k.tough)return;n.acc-=k.tough;give(k.item,1);addXp(k.sk,k.xp);petGather(n.k,k.sk,k.item,1);cardGather(n.k,k.sk,k.item,1);floatText('+1 '+nm(k.item),'#fff');
    if(k.sk===FOR){gBoost(FOR,{[k.item]:1});if(P(FOR,'fg_hidden')&&Math.random()<.1){const sd=['wheatseed','carrotseed','pumpkinseed'][Math.floor(Math.random()*3)];give(sd);floatText('+1 '+nm(sd),'#e060a0')}
      if(n.hp<=1&&Math.random()<sumP(FOR,[['fg_abund',.15],['fg_endless',.25]])){floatText('It grows straight back!',SKC[FOR]);return}}
    if(k.rare&&lv(k.sk)>=k.rare[2]&&Math.random()<1/k.rare[1]){give(k.rare[0]);toast('Rare find: '+nm(k.rare[0])+'!','#f0c040')}
    if(--n.hp<=0){n.st=1;n.re=S.time+k.re;n.acc=0;nodeChanged(n)}return}
  /* Woodcutting and Mining as SkillQuest has them (2D sections 285, 287 and 302): every swing the same time, tool POWER against TOUGHNESS,
     each quarter of the tree or rock pays 1 log/ore and a quarter of its XP, and felling or breaking it pays 1 up to your extra limit */
  const G=gatherRules(k.sk),mult=k.mult||1,t=k.tough*mult,xpAll=k.xp*mult,d=(k.sledge?3:TPOWS[tier])/t,before=n.acc||0,after=Math.min(1,before+d),fell=after>=1-1e-9;
  const st=G.time();swing(fell?st*Math.max(.25,Math.min(1,(1-before)/d)):st,k.tool);sfx(k.sk===WC?'chop':'mine');n.acc=after;n.shake=.25;
  const q0=Math.min(4,Math.floor(before*4+1e-6)),q1=fell?4:Math.min(3,Math.floor(after*4+1e-6)),qx=j=>j<4?Math.floor(xpAll/4):xpAll-3*Math.floor(xpAll/4);
  let got=0,xp=0,extra=0;for(let j=q0+1;j<=q1;j++){xp+=qx(j);if(j<4)got+=mult;else{extra=1+Math.floor(Math.random()*Math.max(1,G.limit()));got+=extra*mult}}
  if(got){give(k.item,got);floatText('+'+got+' '+nm(k.item),'#fff');wear(k.tool,got);petGather(n.dead?'dead':n.k,k.sk,k.item,got);cardGather(n.dead?'dead':n.k,k.sk,k.item,got)}if(xp)addXp(k.sk,xp);
  if(!fell)return;
  const gems=[];if(k.gem){for(let r=0;r<mult;r++){if(Math.random()<GEMP[k.gem]/100*(1+Math.min(99,lv(MIN))/99))gems.push(gemPick(k.gem));for(const g of G.pros())if(Math.random()<.03)gems.push(g)}}
  for(const g of gems){give(g);toast('Rare find: '+nm(g)+'!','#80c0ff')}
  if(k.sk===WC&&Math.random()<gRare(WC)){give('heartwood');toast('Rare find: Heartwood!','#d8a040')}
  if(k.rare&&lv(k.sk)>=k.rare[2]&&Math.random()<1/k.rare[1]){give(k.rare[0]);toast('Rare find: '+nm(k.rare[0])+'!','#f0c040')}
  say((k.sk===WC?'The '+k.n.toLowerCase()+' falls: ':'The rock breaks: ')+extra*mult+' of '+G.limit()+' extra. It will grow back.');
  n.st=1;n.re=S.time+k.re;n.acc=0;nodeChanged(n)}
/* the perks behind it: Quick Chop or Bigger Haul, Quick Pick, Rich Vein or a Prospector (S.perks is SkillQuest's own save shape) */
const PERKLV=[10,20,30,40,50,60,70,80,90],TPOWS={0:1,1:1,2:1.25,3:1.5,4:1.75,5:2,6:2.25,7:2.5,8:2.75,9:3},GEMP={ore:2,gold:3,mith:4,adam:5};
const PROS={20:'sapphire',40:'emerald',60:'ruby',80:'diamond'};
function perkPicks(sk){const P=(S.perks||{})[sk]||{},l=lv(sk);let a=0,b=0;const c=[];for(const v of PERKLV){if(l<v)continue;if(P[v]==='a')a++;else if(P[v]==='b')b++;else if(P[v]==='c')c.push(v)}return{a,b,c}}
function gatherRules(sk){const p=perkPicks(sk);return{time:()=>Math.max(.1,1-.05*p.a-.0025*lv(sk)),limit:()=>(sk===WC?1+p.b:1+2*p.b)+upOf(S.eq[sk===WC?'axe':'pick']),pros:()=>sk===MIN?p.c.map(v=>PROS[v]).filter(Boolean):[]}}
function gemPick(base){const w=GEMW[base]||GEMW.ore,tot=w.reduce((a,b)=>a+b,0);let r=Math.random()*tot;for(let i=0;i<4;i++){r-=w[i];if(r<0)return GEMK[i]}return GEMK[0]}
function pickPerk(sk,l,c){const T=PTREE[sk];if(!T||!T.choices[l]||lv(sk)<l||((S.perks||{})[sk]||{})[l])return;(S.perks=S.perks||{})[sk]=S.perks[sk]||{};S.perks[sk][l]=c;sfx('lvl');toast('Perk chosen: '+T.choices[l]['abc'.indexOf(c)][1],'#5DA84A');save()}
function startFishing(t){
  if(fishing){fishing=null;say('You reel in your line.');return swing(.3,null)}
  if(!S.eq.rod){say(cnt('eq_rod')?'Equip your fishing rod from the Bag.':'You need a fishing rod. Buy one at the general store or craft it (Crafting 3).');return swing(.3,null)}
  fishing={x:t.x,z:t.z,y:t.y,t:0,next:fishWait()};swing(.5,'rod');say('You cast your line…')}
function fishWait(){let w=(2+Math.random()*3)*Math.max(.6,1-lv(FISH)*.006)/(1+gSpeed(FISH));if(cnt('bait')){if(!(Math.random()<(P(FISH,'fs_bait')?.2:0)+(P(FISH,'fs_endless')?.35:0)))take('bait');w*=.4}return w}
function fishTick(dt){if(!fishing)return;fishing.t+=dt;heldShow='rod';heldT=1;
  if(fishing.t>=fishing.next){const L=lv(FISH);fishing.t=0;fishing.next=fishWait();
    if(nearGull()&&Math.random()<.3){give('rainbow');addXp(FISH,150);toast('A RAINBOW FISH! It shimmers in every colour.','#f0a0f0');sfx('lvl');return}
    let f=deepFish(L);const rm=curReg(),rl=rm?RFISH[rm.id].filter(q=>q[2]<=L):[];
    if(f){}else if(rl.length&&Math.random()<=.5){const q=rl[Math.random()<.7?0:rl.length-1];if(Math.random()<Math.min(.85,.45+L*.01))f={k:q[0],xp:q[3]};else{if(P(FISH,'fs_patient')&&Math.random()<.2)f=baseFish(L);else{say('It got away...');return}}}
    else f=baseFish(L);
    give(f.k);addXp(FISH,f.xp);floatText('+1 '+nm(f.k),'#fff');sfx('splash');wear('rod',1);petGather(null,FISH,f.k,1);gBoost(FISH,{[f.k]:1});
    if(Math.random()<gRare(FISH)){give('rainbow');addXp(FISH,150);toast('A RAINBOW FISH! It shimmers in every colour.','#f0a0f0')}
    if(P(FISH,'fs_treasure')&&Math.random()<.1){if(Math.random()<.6)give('bait',2);else give('coin')}
    if(P(FISH,'fs_rapid'))fishing.next*=.8}}
function baseFish(L){const open=FISHT.filter(f=>L>=f.lv);let i=open.length-1;while(i>0&&Math.random()<.5)i--;return open[i]}
/* campfires as SkillQuest has them (2D sections 004 and 228): 3 logs + 1 stone, 150 s + 3 s a level, better logs burn longer and give 3 x their XP */
function lightFire(){if(dead)return;const need=P(FM,'fi_kindle')?2:3;
  const ok=LOGFM.filter(([k,l])=>cnt(k)>=need&&lv(FM)>=l);
  if(!ok.length||!cnt('stone')){say(!cnt('stone')?'A campfire needs '+need+' wood (or logs) and 1 stone.':LOGFM.some(([k])=>cnt(k)>=need)?'Your Firemaking level is too low for those logs.':'A campfire needs '+need+' wood (or logs) and 1 stone.');return}
  const[k,,xp,m]=ok[ok.length-1];const[fx,fz]=faceVec();const x=pl.x+fx*2.6,z=pl.z+fz*2.6,gy=groundV(Math.floor(x),Math.floor(z))+1;
  if(gy<=SEA+1||Math.abs(gy-pl.y)>2){say("You can't build a fire there.");return}
  startJob({label:'Building a campfire',secs:2.6/(1+pSpeed(FM)),n:1,step:()=>{if(cnt(k)<need||!cnt('stone'))return false;
    let free=P(FM,'fi_sov')&&(SOVN[FM]=(SOVN[FM]|0)+1)>=5;if(free)SOVN[FM]=0;if(!free){take(k,need);take('stone')}
    let life=(150+lv(FM)*3)*m*(1+pSecond(FM)+sumP(FM,[['fi_long',.15],['fi_endure',.2],['fi_master',.25],['fi_eternal',.35],['fi_guard',.5]]));if(P(FM,'fi_dchar')&&Math.random()<.12)life*=2;
    if(P(FM,'fi_lone')){life=1800;for(const f of fires)if(f.mine)f.life=0}life=Math.min(1800,life);
    fires.push({x,z,y:gy,life,max:life,log:k,mesh:null,mine:1});addXp(FM,xp);sfx('fire');
    if(!free){if(Math.random()<pThird(FM)+sumP(FM,[['fi_saver',.1],['fi_fuelm',.2]]))give(k,1);if(P(FM,'fi_eff')){let b=0;for(let i=0;i<need;i++)if(Math.random()<.15)b++;if(b)give(k,b);if(Math.random()<.15)give('stone')}}
    say('Campfire built'+(k!=='wood'?' with '+nm(k).toLowerCase():'')+'.');questEvent('fire',1);return true}})}
/* cooking as SkillQuest has it (2D sections 007, 022 and 039): a few seconds each, burn chance from your level, burn saves and the cooking perks */
function cook(raw,all,stove){const r=COOKS.find(c=>c[0]===raw);if(!r)return;const[,out,req,xp]=r;if(lv(COOK)<req)return say('You need Cooking '+req+'.');if(!cnt(raw))return say('You have no '+nm(raw).toLowerCase()+'.');
  let ok=0,burnt=0;startJob({label:'Cooking '+nm(raw).toLowerCase(),secs:2.4/(1+pSpeed(COOK)),n:all?cnt(raw):1,
    step:()=>{if(!cnt(raw)||lv(COOK)<req)return false;take(raw);const cl=lv(COOK),b=.4-(cl-req)*.02-cl*.004,ch=stove?Math.max(.02,b*.55):Math.max(.03,b);
      if(Math.random()<ch){if(Math.random()<cBurnSave()){give(out);ok++;addXp(COOK,Math.max(0,xp-5));floatText('Saved it!',SKC[COOK]);prodBoost(COOK,{out,n:1,used:{[raw]:1}})}else{burnt++;addXp(COOK,5)}}
      else{give(out);ok++;addXp(COOK,xp);if(raw==='meat')questEvent('cook',1);prodBoost(COOK,{out,n:1,used:{[raw]:1}})}sfx('fire');return true},
    end:()=>say(ok?'Cooked '+ok+' '+nm(out).toLowerCase().replace(/^cooked /,'')+(burnt?', burnt '+burnt:'')+'.':burnt?'Burnt '+burnt+' '+nm(raw).toLowerCase()+'.':'You stop cooking.')})}
/* making things takes time (2D section 108): smelting and forging take each recipe's own seconds (Material XP sheet), crafting 2.4 s, brewing 2.4 s */
function make(r,all){const L=lv(r.sk);if(L<r.lv)return say('You need '+SKN[r.sk]+' '+r.lv+'.');
  if(!hasAll(r.c))return say('You need '+Object.entries(r.c).map(([k,c])=>c+' '+nm(k).toLowerCase()).join(', ')+'.');
  let n=0;const smelt=SMELTR.includes(r),base=r.t||(r.sk===SMITH?(smelt?2.4:2.6):2.4),spd=r.sk===BREW?.005*(L-1)+(L>=35?.05:0)+(L>=75?.05:0):pSpeed(r.sk);
  let max=0;{const c={...S.inv};while(Object.entries(r.c).every(([k,v])=>(c[k]|0)>=v)&&max<500){for(const k in r.c)c[k]-=r.c[k];max++}}
  startJob({label:(r.sk===SMITH?smelt?'Smelting ':'Forging ':r.sk===BREW?'Brewing ':'Making ')+nm(r.k).toLowerCase(),secs:base/(1+spd),n:all?max:1,
    step:()=>{if(!hasAll(r.c))return false;takeAll(r.c);give(r.k,r.n);addXp(r.sk,r.xp);n++;if(r.sk===BREW)cardBrewed(r.k);sfx(r.sk===SMITH?'anvil':'craft');
      prodBoost(r.sk,{out:r.k,n:1,q:r.n,used:{...r.c},prefer:r.sk===SMITH?(smelt?Object.keys(r.c).filter(k=>k!=='wood'):Object.keys(r.c).filter(k=>/bar$/.test(k))):r.sk===CRAFT&&P(CRAFT,'cr_careful')?['wood','berry']:null,
        fewerKeys:r.sk===SMITH?(smelt?(P(SMITH,'sm_smelt')?Object.keys(r.c).filter(k=>k!=='wood'):[]):Object.keys(r.c).filter(k=>/bar$/.test(k))):null});
      if(smelt&&r.c.wood&&P(FM,'fi_gchar')&&Math.random()<.2)give('wood',r.c.wood);
      if(smelt&&P(SMITH,'sm_smelter')&&Math.random()<.12)give(r.k,1);return true},
    end:()=>{if(n)say('You make '+(n*r.n>1?n*r.n+' × ':'')+nm(r.k)+'.')}})}
/* farming as SkillQuest has it (2D sections 016, 038 and 152): crops only grow while watered (150 s a watering), XP once a harvest, seeds 45% + 0.5% a level */
function farmPlot(p){const c=p.crop&&CROPS[p.crop];
  if(c&&p.stage>=c.max){const L=lv(FARM);let y=c.y[0]+(Math.random()<.35+L*.01?c.y[1]-c.y[0]:0);if(P(FARM,'fm_endless')){const more=y*.25;y+=Math.floor(more)+(Math.random()<more%1?1:0)}
    give(p.crop,y);addXp(FARM,c.xp);floatText('+'+y+' '+c.n,'#fff');gBoost(FARM,{[p.crop]:y});
    let ns=Math.random()<Math.min(.95,.45+L*.005+(P(FARM,'fm_pouch')?.15:0))?1:0;if(!ns&&P(FARM,'fm_heir'))ns=1;if(ns&&Math.random()<Math.min(.45,.05*Math.floor(L/10)))ns++;
    if(ns&&P(FARM,'fm_twin')){let x=0;for(let i=0;i<ns;i++)if(Math.random()<.25)x++;ns+=x}if(P(FARM,'fm_seed')&&Math.random()<.2)ns++;if(ns)give(c.seed,ns);
    say('Harvested '+y+' '+c.n.toLowerCase()+(ns?ns>1?' and '+ns+' seeds':' and a seed':'')+'!');p.crop=null;p.stage=0;p.t=0;p.wl=0;questEvent('harvest',1);return swing(.25,'hand')}
  if(c){if(!(S.eq.off==='eq_can'||cnt('eq_can')))return say('Buy a watering can at the general store to water crops. They only grow while watered.');if(p.wl>0)return say('Already watered.');p.wl=150;p.w=1;addXp(FARM,3);sfx('splash');say('Watered the '+c.n.toLowerCase()+'.');return swing(.25,'can')}
  if(!(S.eq.off==='eq_hoe'||cnt('eq_hoe')))return say('You need a hoe to plant. The general store sells one, or craft it.');
  const seed=Object.keys(CROPS).reverse().find(k=>cnt(CROPS[k].seed)&&lv(FARM)>=CROPS[k].lv);
  if(!seed)return say(Object.keys(CROPS).some(k=>cnt(CROPS[k].seed))?'Your Farming level is too low for those seeds.':'You need seeds. The general store sells them.');
  take(CROPS[seed].seed);p.crop=seed;p.stage=0;p.t=0;p.w=0;addXp(FARM,5);say('You plant '+CROPS[seed].n.toLowerCase()+'.');swing(.25,'hoe')}
function farmTick(dt){const gs=gSpeed(FARM),hardy=P(FARM,'fm_roots');for(const p of plots){if(!p.crop)continue;const c=CROPS[p.crop];if(p.stage>=c.max)continue;
  if(p.wl>0){p.t+=dt*(1+gs);p.wl-=dt*(P(FARM,'fm_soil')?.8:1);if(p.wl<=0){p.wl=0;p.w=0;p.dirty=1}}else if(hardy)p.t+=dt*.25*(1+gs);if(p.t>=c.st){p.t=0;p.stage++;p.dirty=1}}}
function eatBest(){const cand=Object.keys(FOODV).filter(k=>cnt(k)&&k!=='pot_heal');
  if(!cand.length)return say(cnt('pot_heal')?'Use healing potions from your Bag.':'You have nothing to eat. Cook some food!');
  const need=maxHp()-S.hp;cand.sort((a,b)=>need>0?FOODV[b].heal-FOODV[a].heal||FOODV[b].hun-FOODV[a].hun:FOODV[a].heal-FOODV[b].heal||FOODV[b].hun-FOODV[a].hun);eat(cand[0])}
function eat(k){const f=FOODV[k];if(POTS[k]){take(k);S.buffs[POTS[k].b]=POTS[k].s;say(nm(k)+': '+POTS[k].n+'.');sfx('eat');return}
  if(!f)return;take(k);const ckd=COOKS.some(c=>c[1]===k);S.hp=Math.min(maxHp(),S.hp+f.heal+(f.heal>0&&P(DEF,'ironstomach')?1:0));S.food=Math.min(100,S.food+f.hun+(ckd?Math.round(f.hun*cFood()):0));
  if(ckd){if(P(COOK,'co_lasting'))LASTT=60;if(P(COOK,'co_eternal'))FEASTT=30}say('You eat the '+nm(k).toLowerCase()+'.');sfx('eat')}

/* ---------- combat ---------- */
const MOBDEF={slime:{n:'Slime',hp:3,spd:2.4,dmg:1,drop:[['meat',.6]],gold:[1,3]},wolf:{n:'Snow wolf',hp:6,spd:3.6,dmg:1,drop:[['meat',1],['pelt',.7]],gold:[0,0]},skel:{n:'Skeleton',hp:8,spd:2.6,dmg:1,drop:[['bone',1],['coin',.03]],gold:[2,5]},
  bat:{n:'Bat',hp:5,spd:4.2,dmg:1,drop:[['coin',.04]],gold:[1,3],fly:1},ibat:{n:'Ice bat',hp:6,spd:4.2,dmg:1,drop:[['coin',.05]],gold:[2,4],fly:1},fslime:{n:'Frost slime',hp:6,spd:2.4,dmg:1,drop:[['meat',.5]],gold:[2,4]},
  dskel:{n:'Dust skeleton',hp:10,spd:2.6,dmg:1,drop:[['bone',1],['coin',.05]],gold:[3,6]},scorp:{n:'Sand scorpion',hp:9,spd:3,dmg:1,drop:[['cfruit',.2],['coin',.05]],gold:[3,6]},beetle:{n:'Burrowing beetle',hp:12,spd:2.2,dmg:1,drop:[['coin',.08]],gold:[4,8]},
  slimeking:{n:'The Slime King',hp:30,spd:2.2,dmg:1,boss:1,drop:[],gold:[0,0],sc:2.6},
  bonelord:{n:'The Bone Lord',hp:45,spd:2.2,dmg:1,boss:1,drop:[],gold:[0,0],sc:2.2},
  alpha:{n:'The Frostfang Alpha',hp:57,spd:3.8,dmg:2,boss:1,drop:[],gold:[0,0],sc:2.2},
  tslime:{n:'Tide slime',hp:6,spd:2.4,dmg:1,drop:[['shrimp',.4]],gold:[2,4]},crab:{n:'Reef crawler',hp:10,spd:2.8,dmg:1,drop:[['coin',.06]],gold:[3,6]},guard:{n:'Drowned guardian',hp:14,spd:2.4,dmg:1,drop:[['bone',.6],['coin',.08]],gold:[4,8]},
  tidek:{n:'The Tidekeeper',hp:48,spd:2.4,dmg:1,boss:1,drop:[],gold:[0,0],sc:2.3},
  matri:{n:'The Sandclaw Matriarch',hp:55,spd:2.6,dmg:2,boss:1,drop:[],gold:[0,0],sc:2.4}};
function spawnMob(type,x,z,y,o){const D=MOBDEF[type],m=Object.assign({type,x,z,y,hp:D.hp,max:D.hp,cd:1,kx:0,kz:0,ph:Math.random()*6,sp:0},o||{});m.R=makeMonster(type);if(D.sc)m.R.root.scale.setScalar(D.sc);scene.add(m.R.root);mobs.push(m);return m}
const mobShots=[];
function mobCanGo(m,nx,nz){if(m.dun)return dunOpenV(nx,nz)&&dunOpenV(nx+.8,nz)&&dunOpenV(nx-.8,nz)&&dunOpenV(nx,nz+.8)&&dunOpenV(nx,nz-.8);const ng=groundV(Math.floor(nx),Math.floor(nz))+1;return ng>SEA+1&&Math.abs(ng-m.y)<3&&!bldAtV(Math.floor(nx),Math.floor(nz))&&!zoneAt(nx/TV,nz/TV)}
const mobs=[],shots=[];let dead=false,hurtT=0;
const armorSet=p=>['helm','body','legs'].filter(s=>S.eq[s]&&clsOf(S.eq[s])===p).length;
function blockChance(){let b=0;for(const s of['helm','body','legs']){const e=S.eq[s]&&IT[S.eq[s]].eq;if(e)b+=e.arm?e.arm*5:5}return perkBlock(b/100+(S.buffs.iron?.15:0))}
function meleeDmg(){const sw=S.eq.main&&IT[S.eq.main].eq;let d=sw?(SWD[sw.tier]||1)+gearDmg(S.eq.main):1;if(S.eq.off==='idag')d+=1;if(S.eq.off==='sdag')d+=2;if(S.buffs.str)d+=2;return d}
function attackMob(m,d){const off=S.eq.off&&IT[S.eq.off].eq;
  if(d>2.4&&off&&off.kind==='bow')return shoot(m,'arrow');
  if(d>2.4&&off&&off.kind==='wand')return shoot(m,'bolt');
  const sw=S.eq.main&&IT[S.eq.main].eq;if(sw&&SWREQ[sw.tier]&&lv(ATK)<SWREQ[sw.tier]){say('You need Attack '+SWREQ[sw.tier]+' to use that sword well.')}
  swing(Math.max(.4,.25*swingMul()),sw?'sword':'hand');sfx('swing');let dmg=perkMelee(m,meleeDmg());const first=!m.hitOnce;m.hitOnce=1;if(Math.random()<critChance(m)||(first&&P(TAC,'sucker'))){dmg*=critMul(m);floatText('Critical!','#ffd040')}
  if(P(ATK,'deathblow')&&!MOBDEF[m.type].boss&&Math.random()<.08){dmg=Math.max(dmg,m.hp);floatText('Deathblow!','#ffd040')}
  addXp(ATK,4*dmg);addXp(TAC,3);hurtMob(m,dmg,'melee');gearHit(m,'melee',dmg);if(P(ATK,'twin')&&!m.dead&&Math.random()<.2)hurtMob(m,dmg,'melee');if(P(ATK,'lifesteal')&&Math.random()<.06)perkHeal(1,'(Lifesteal)')}
function shoot(m,kind){const off=S.eq.off;
  if(kind==='arrow'){const a=ARROWS.find(([k])=>cnt(k));if(!a){say('You need arrows. Craft them (wood + stone) or buy some.');return swing(.3,null)}if(!arrowSaved())take(a[0]);
    let dmg=perkArrow(m,arrowBase(off)+a[1]+(armorSet('r')>=2?1:0));dmg=gearArrow(dmg);swing(.35*(P(ARCH,'quickdraw')?.75:1),'bow');sfx('bow');shots.push({x:pl.x*VS,y:(rY+2.4)*VS,z:pl.z*VS,m,dmg,kind,sk:ARCH,col:0x8a5a2a})}
  else{const w=wandOf(off);if(lv(MAG)<w.lv){say('You need Magic '+w.lv+' for that wand.');return swing(.3,null)}const cost=w.m+(P(MAG,'overcharge')?1:0);if(S.mana<cost){say('Not enough mana.');return swing(.3,null)}S.mana-=cost;ultOnSpell();
    const dmg=gearSpell(perkSpell(spellBase(off)+(armorSet('m')>=2?1:0)));swing(.4,'wand');sfx('zap');shots.push({x:pl.x*VS,y:(rY+2.4)*VS,z:pl.z*VS,m,dmg,kind,el:w.el,sk:MAG,col:w.c})}}
function hurtMob(m,dmg,how){m.hp-=dmg;m.hitT=.25;floatText('-'+dmg,'#ff8080',m);
  const[fx,fz]=[m.x-pl.x,m.z-pl.z],l=Math.hypot(fx,fz)||1;m.kx=fx/l*5;m.kz=fz/l*5;
  if(m.hp<=0&&!m.dead){m.dead=true;m.deadT=.6;const D=MOBDEF[m.type];petOnKill(m);cardOnKill(m);if(how==='arrow')addXp(ARCH,14);else if(how==='bolt')addXp(MAG,14);else addXp(ATK,12);if(how==='melee')addXp(TAC,10);addXp(DEF,8);S.kills++;
    if(how==='melee'){if(P(ATK,'bloodthirst')&&Math.random()<.15)perkHeal(1,'(Bloodthirst)');if(P(ATK,'unstoppable')&&UNSTT<=0){UNSTT=8;perkHeal(1,'(Unstoppable)')}}
    if(how==='bolt'&&P(MAG,'siphon'))S.mana=Math.min(maxMana(),S.mana+2);
    for(const[k,ch]of D.drop)if(Math.random()<ch){give(k);floatText('+1 '+nm(k),'#fff')}
    const g=Math.round((D.gold[0]+Math.floor(Math.random()*(D.gold[1]-D.gold[0]+1)))*(1+(fxOn('gold')+petGold())/100));if(g){S.gold+=g;floatText('+'+g+' gold','#f8d848')}
    if(m.reg)regionDrop(m);questEvent('kill',1,m.type);sideEvent('kill',m.type);if(D.boss){if(m.dun&&dunFloor)payLoot(dLoot(dunFloor.D,3,true),'Boss chest');questEvent('boss',1,m.type);sideEvent('boss',m.type);toast(D.n+' is beaten!','#f0c040');sfx('lvl');S.bosses=S.bosses||{};S.bosses[m.type]=(S.bosses[m.type]||0)+1}}
  if(m.sleep){m.sleep=0}}
function shotsTick(dt){for(const s of shots){const tx=s.m.x*VS,ty=(s.m.y+1)*VS,tz=s.m.z*VS,dx=tx-s.x,dy=ty-s.y,dz=tz-s.z,d=Math.hypot(dx,dy,dz);
  if(!s.mesh){s.mesh=new T.Mesh(boxG(s.kind==='arrow'?.06:.18,s.kind==='arrow'?.06:.18,s.kind==='arrow'?.5:.18),s.kind==='arrow'?M(s.col):new T.MeshBasicMaterial({color:s.col}));scene.add(s.mesh)}
  const st=Math.min(d,22*dt);s.x+=dx/d*st;s.y+=dy/d*st;s.z+=dz/d*st;s.mesh.position.set(s.x,s.y,s.z);s.mesh.lookAt(tx,ty,tz);
  if(d<.5||s.m.dead){s.done=1;if(!s.m.dead){addXp(s.sk,(s.sk===MAG?4:3)*s.dmg);if(s.el==='fire')s.m.burn=4;if(s.el==='ice')s.m.slow=4;hurtMob(s.m,s.dmg,s.kind);gearHit(s.m,s.kind,s.dmg)}}}
  for(let i=shots.length-1;i>=0;i--)if(shots[i].done){scene.remove(shots[i].mesh);shots.splice(i,1)}}
function hurtPlayer(n,src){if(hurtT>0||dead)return;hurtT=1;if(src&&typeof src==='object'&&petGuard())return;
  if(Math.random()<blockChance()){if(src&&typeof src==='object')wearArmour();floatText('Blocked!','#a0c0ff');addXp(DEF,10);sfx('block');if(P(DEF,'recover')&&Math.random()<.15)perkHeal(1,'(Recovery)');return}
  if(Math.random()<sumP(DEF,[['tough',.2],['secondskin',.15]])){floatText('Shrugged off!','#a0c0ff');return}
  S.hp-=n;if(src&&typeof src==='object')gearHurt();petOnHurt(src);if(S.hp<=0&&P(DEF,'survivor')&&SURVT<=0){S.hp=1;SURVT=180;toast('Survivor! You hang on at 1 heart.','#5DA84A')}
  if(S.hp>0&&S.hp<=1&&P(DEF,'secondwind')&&SWINDT<=0){SWINDT=90;perkHeal(2,'(Second Wind)')}addXp(DEF,6);floatText('-'+n,'#ff5050');sfx('hurt');flashHurt();
  if(S.hp<=0){if(cnt('elixir')){take('elixir');S.hp=maxHp();toast('The Elixir of Life saves you!','#f0c040');return}
    dead=true;deadT=2.5;S.q.night=0;
    const items=Object.keys(S.inv).length;if(items){const p=S.dun?outsideOf(S.dun.k):[pl.x,Math.max(pl.y,SEA+1),pl.z];const g={x:p[0],y:p[1],z:p[2],inv:S.inv};S.inv={};bagDirty=true;(S.graves=S.graves||[]).push(g);makeGrave(g.x,g.y,g.z,g.inv)}
    say('You fainted… You wake up in Hollow Village.'+(items?' Your bag is in a gravestone where you fell'+(S.dun?' (outside the dungeon).':'.'):''))}}
let deadT=0;
function spawnTick(dt){
  const night=isNight(),px=pl.x,pz=pl.z,{tx,ty}=tilePos();
  /* Hollow Island's night creatures as 2D 001/014 makes them: under 4 at a time, 6.9-9.4 tiles away, never near a fire; snow makes wolves (5 health), desert skeletons (6), anywhere else slimes (3) */
  if(!S.dun&&!sailing&&night&&!curReg()&&mobs.filter(m=>!m.dead&&!m.dun).length<4&&Math.random()<dt*.3&&!zoneAt(tx,ty)){
    const a=Math.random()*6.283,dd=20.6+Math.random()*7.5,x=px+Math.cos(a)*dd,z=pz+Math.sin(a)*dd,stx=Math.floor(x/TV),sty=Math.floor(z/TV),t=tAt(stx,sty);
    const gy=groundV(Math.floor(x),Math.floor(z))+1;
    if(t&&gy>SEA+2&&!zoneAt(stx,sty)&&!fires.some(f=>Math.hypot(f.x-x,f.z-z)<13.1)&&!isBridge(stx,sty)){const type=t===4?'wolf':t===5?'skel':'slime',hp=type==='wolf'?5:type==='skel'?6:3;
      spawnMob(type,x,z,gy,{hp,max:hp})}}
  for(const m of mobs){if(m.dead){m.deadT-=dt;m.R.root.scale.setScalar(Math.max(.01,m.deadT/.6));continue}
    if(m.wb){wbMobTick(m,dt);continue}
    if(m.ibb){ibMobTick(m,dt);continue}
    if(m.broot){elBlightTick(m,dt);continue}
    const D=MOBDEF[m.type],dx=pl.x-m.x,dz=pl.z-m.z,d=Math.hypot(dx,dz)||1;
    if(m.sleep){if(d<9/VS*(D.boss?1.4:1)){m.sleep=0;floatText('!','#ffd040',m)}else{m.R.root.position.set(m.x*VS,m.y*VS,m.z*VS);continue}}
    if(D.boss)bossAct(m,dt,d,dx,dz);
    if(!m.dun&&!night&&m.type==='slime'){m.hp-=dt*.4;if(m.hp<=0){m.dead=true;m.deadT=.6}}
    const nearFire=fires.find(f=>Math.hypot(f.x-m.x,f.z-m.z)<10);if(nearFire){m.hp-=dt*.5;if(m.hp<=0){m.dead=true;m.deadT=.6}}
    if(m.burn>0){m.burn-=dt;m.hp-=dt*.5;if(m.hp<=0&&!m.dead)hurtMob(m,0)}
    if(m.slow>0)m.slow-=dt;if(m.frz>0)m.frz-=dt;if(m.psn>0){m.psn-=dt;m.hp-=dt*.5;if(m.hp<=0&&!m.dead)hurtMob(m,0)}
    const flee=!m.dun&&(nearFire||(!night&&m.type!=='slime'));
    let sp=(D.spd*(m.spm||1)/VS)*(m.slow>0?.5:1)*(d<40/VS?1:.2)*(flee?-1:1)*(dead?0:1)*(m.frz>0?0:1);
    if(m.lunge>0){m.lunge-=dt;sp*=3}
    if(m.type.includes('slime')||m.type==='slimeking'){m.ph+=dt*5;sp*=Math.max(0,Math.sin(m.ph))*1.6}
    let mx=dx/d*sp*dt+m.kx*dt,mz=dz/d*sp*dt+m.kz*dt;m.kx*=.85;m.kz*=.85;
    const reach=(D.boss?2.6:1.6)/VS;if(d<reach&&!flee)mx=mz=0;
    const nx=m.x+mx,nz=m.z+mz;
    if(mobCanGo(m,nx,nz)){m.x=nx;m.z=nz;if(!m.dun){const ng=groundV(Math.floor(nx),Math.floor(nz))+1;m.y+=(ng-m.y)*Math.min(1,dt*10)}}else if(mobCanGo(m,nx,m.z))m.x=nx;else if(mobCanGo(m,m.x,nz))m.z=nz;
    m.cd-=dt;if(d<reach+.2/VS&&m.cd<=0&&!flee&&!(m.frz>0)&&Math.abs(m.y-pl.y)<3){m.cd=1.2;hurtPlayer(D.dmg,m)}
    m.R.root.position.set(m.x*VS,m.y*VS+(D.fly?1.1+Math.sin(S.time*6+m.ph)*.15:0),m.z*VS);m.R.root.rotation.y=Math.atan2(dx,dz);
    if(m.R.wings)m.R.wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*Math.sin(S.time*22+m.ph)*.8);
    if(m.R.body&&(m.type.includes('slime')||m.type==='slimeking')){const s=Math.sin(m.ph);m.R.body.scale.set(1+Math.max(0,-s)*.15,1+s*.12,1+Math.max(0,-s)*.15);m.R.root.position.y+=Math.max(0,s)*.25}
    else if(m.R.legs){const w=Math.sin(S.time*10+m.ph);m.R.legs.forEach((p,i)=>p.rotation.x=w*.6*(i%2?1:-1));if(m.R.arms)m.R.arms.forEach((p,i)=>p.rotation.x=-w*.5*(i?1:-1)-.3);if(m.R.tail)m.R.tail.rotation.y=w*.4}
    if(m.hitT>0){m.hitT-=dt;m.R.root.visible=Math.floor(m.hitT*20)%2===0}else m.R.root.visible=true;
    if(d>60/VS&&!m.dun)m.gone=1}
  mobShotsTick(dt);
  for(let i=mobs.length-1;i>=0;i--){const m=mobs[i];if((m.dead&&m.deadT<=0)||m.gone){scene.remove(m.R.root);mobs.splice(i,1)}}}

/* ---------- quests (Elder Rowan's main line) ---------- */
function curQuest(){return QUESTS[S.q.i]}
function questEvent(type,n,what){const q=curQuest();if(!q||!S.q.acc)return;
  if(q.type===type&&(!q.item||(type!=='kill'&&type!=='boss')||q.item===what)){S.q.prog=Math.min(q.amt,S.q.prog+n);questCheck()}}
function questProgress(){const q=curQuest();if(!q)return[0,1];
  if(q.type==='give')return[Math.min(cnt(q.item),q.amt),q.amt];
  if(q.type==='steel')return[['eq_axe4','eq_pick4','eq_sword4'].some(k=>cnt(k)||Object.values(S.eq).includes(k))?1:0,1];
  if(q.type==='total')return[Math.min(totalLv(),q.amt),q.amt];
  if(q.type==='village')return[['frosthollow','dusthaven','tidewatch'].filter(t=>vState(t).i>=VSIDE[t].length).length,q.amt];
  if(q.type==='vline')return[vState(q.item).i>=VSIDE[q.item].length?1:0,1];
  return[S.q.prog,q.amt]}
function questCheck(){hudQuestDirty=true}
function finishQuest(){if(curQuest().type==='boss')S.q.prog=0;const q=curQuest();if(q.type==='give')take(q.item,q.amt);const r=q.r;S.gold+=r.g;
  if(r.xp)addXp(r.xp[0],r.xp[1]);if(r.it){give(r.it);toast('Reward: '+nm(r.it),'#f0c040')}
  toast('Quest complete: '+q.n+' (+'+r.g+' gold)','#f0c040');sfx('lvl');S.q.i++;S.q.acc=false;S.q.prog=0;S.q.night=0;questCheck();save()}
function talkTo(n){swing(.3,null);const id=n.id||n.k;
  if(n.k==='elder'){const q=curQuest();if(!q)return dialog('Elder Rowan',["You've done everything I can ask for now. More quests are coming in the next update!"]);
    if(!S.q.acc){S.q.acc=true;S.q.prog=0;questCheck();return dialog('Elder Rowan',[q.n+': '+q.d])}
    const[a,b]=questProgress();if(a>=b)return finishQuest(),dialog('Elder Rowan',[(q.fin||'Wonderful, thank you!')]);
    return dialog('Elder Rowan',[q.n+': '+q.d,'So far: '+a+' of '+b+'.'])}
  if(id==='hermit'){const q=curQuest();if(q&&S.q.acc&&q.type==='hermit'&&!S.q.prog){S.q.prog=1;questCheck();toast('You found the hermit! Tell the Elder.','#f0c040')}}
  if(id==='ida'){const q=curQuest();if(q&&S.q.acc&&q.type==='talk'&&q.item==='ida'){S.q.prog=1;questCheck();return dialog('Captain Ida',['Welcome to Saltmere! Tell the Elder the road is safe.'])}}
  if(n.k==='cardsharp'){sfx('talk');return openPanel('ace')}
  if(n.k==='chess'){sfx('talk');return openPanel('chess')}
  if(isFolk(n))return openFolk(n);
  const shopK=n.sc&&SHOPS[n.sc]?n.sc:SHOPS[n.k]?n.k:null;
  if(shopK)return openShop(shopK,n);
  dialog(n.label,LINES[id]||LINES[n.k]||['Hello there!'])}
function nightTick(){const q=curQuest();if(!q||!S.q.acc||q.type!=='night')return;const ph=S.time%DAYLEN;
  if(ph>=DAYLIGHT&&!S.q.night&&!dead)S.q.night=1;
  if(S.q.night===1&&ph<5){S.q.prog=1;S.q.night=2;questCheck();toast('You saw the night through! Tell the Elder.','#f0c040')}}

/* ---------- save ---------- */
function save(){S.pos=[pl.x,pl.y,pl.z];S.sail=sailing;S.q.n=curQuest()?curQuest().n:'(done)';S.plots=plots.map(p=>[p.crop,p.stage,p.t,p.w]);store.set('save',S)}
function load(){const s=store.get('save',null);if(!s)return false;Object.assign(S,s);/* 2D's Opening Moves (chess) quest sits at index 3: older 3D saves move up one */if(!s.qv&&S.q&&S.q.i>=3)S.q.i++;/* and The Sealed Doors before Grandmaster */if((s.qv|0)<2&&S.q&&S.q.i>=IBQ_AT)S.q.i++;S.qv=2;
  for(const k of['royaljelly','lordbone','alphafang','matristing','tidepearl','thornseed','emberheart'])if(S.inv[k]){S.inv['x3_'+k]=(S.inv['x3_'+k]||0)+S.inv[k];delete S.inv[k]}
  {const nmq=s.q&&s.q.n?s.q.n:(s.q?QOLD1[s.q.i]:null);if(nmq==='(done)')S.q.i=QUESTS.length;else if(nmq){const i=QUESTS.findIndex(q=>q.n===nmq);if(i>=0)S.q.i=i}}S.xp=(s.xp||[]).concat(new Array(16).fill(0)).slice(0,16);
  if(s.pos){[pl.x,pl.y,pl.z]=s.pos}else[pl.x,pl.y,pl.z]=SPAWN;
  if(s.plots)s.plots.forEach((v,i)=>{if(plots[i]&&v){[plots[i].crop,plots[i].stage,plots[i].t,plots[i].w]=v;plots[i].dirty=1}});return true}

/* boss moves */
function bossAct(m,dt,d,dx,dz){m.sp-=dt;m.sp2=(m.sp2||4)-dt;const near=d<22/VS;if(!near)return;
  if(m.type==='slimeking'&&m.sp<=0){m.sp=7;const adds=mobs.filter(q=>q.add&&!q.dead).length;if(adds<4)for(let i=0;i<2;i++)spawnMob('slime',m.x+(Math.random()-.5)*4,m.z+(Math.random()-.5)*4,m.y,{dun:m.dun,add:1});say('The Slime King splits off little slimes!')}
  if(m.type==='thornheart'){if(m.sp2<=0){m.sp2=3.2;mobShots.push({x:m.x,z:m.z,y:m.y+2,vx:dx/d*7,vz:dz/d*7,t:3,mesh:null})}
    if(m.sp<=0){m.sp=10;if(mobs.filter(q=>q.add&&!q.dead).length<3)for(let i=0;i<2;i++)spawnMob('briarwolf',m.x+(Math.random()-.5)*5,m.z+(Math.random()-.5)*5,m.y,{dun:m.dun,add:1});say('Briar wolves burst from the roots!')}}
  if(m.type==='emberlord'){if(m.sp2<=0){m.sp2=2;for(const a of[-.25,0,.25]){const c=Math.cos(a),s2=Math.sin(a),vx=(dx*c-dz*s2)/d*10,vz=(dx*s2+dz*c)/d*10;mobShots.push({x:m.x,z:m.z,y:m.y+3,vx,vz,t:3,mesh:null})}}
    if(m.sp<=0){m.sp=11;if(mobs.filter(q=>q.add&&!q.dead).length<3)for(let i=0;i<2;i++)spawnMob('cinderbeetle',m.x+(Math.random()-.5)*5,m.z+(Math.random()-.5)*5,m.y,{dun:m.dun,add:1});say('The Emberlord calls cinder beetles from the lava!')}}
  if(m.type==='bonelord'){if(m.sp2<=0){m.sp2=2.6;mobShots.push({x:m.x,z:m.z,y:m.y+3,vx:dx/d*9/VS*VS,vz:dz/d*9/VS*VS,t:3,mesh:null})}
    if(m.sp<=0){m.sp=9;const adds=mobs.filter(q=>q.add&&!q.dead).length;if(adds<3)for(let i=0;i<2;i++)spawnMob('skel',m.x+(Math.random()-.5)*5,m.z+(Math.random()-.5)*5,m.y,{dun:m.dun,add:1});say('The Bone Lord raises skeletons!')}}
  if(m.type==='alpha'&&m.sp<=0&&d<14/VS){m.sp=4;m.lunge=.55;floatText('Lunge!','#ff8080',m)}
  if(m.type==='tidek'){if(m.sp2<=0){m.sp2=2.4;mobShots.push({x:m.x,z:m.z,y:m.y+2.5,vx:dx/d*9,vz:dz/d*9,t:3,mesh:null,water:1})}if(m.sp<=0){m.sp=9;if(mobs.filter(q=>q.add&&!q.dead).length<3){for(let i=0;i<2;i++)spawnMob('tslime',m.x+(Math.random()-.5)*5,m.z+(Math.random()-.5)*5,m.y,{dun:m.dun,add:1});say('The Tidekeeper calls up tide slimes!')}}}
  if(m.type==='matri'&&m.sp<=0){m.sp=10;if(mobs.filter(q=>q.add&&!q.dead).length<3){spawnMob('beetle',m.x+2,m.z+2,m.y,{dun:m.dun,add:1});say('Beetles burrow up around the Matriarch!')}}}
function mobShotsTick(dt){for(const s of mobShots){s.t-=dt;if(!s.mesh){s.mesh=s.water?new T.Mesh(boxG(.3,.3,.3),new T.MeshBasicMaterial({color:0x60c8ff})):new T.Mesh(boxG(.5,.12,.12),M(0xeeeae0));scene.add(s.mesh)}
    s.x+=s.vx*dt/VS*VS*2;s.z+=s.vz*dt/VS*VS*2;s.mesh.position.set(s.x*VS,(s.y)*VS,s.z*VS);s.mesh.rotation.y+=dt*14;
    if(Math.hypot(s.x-pl.x,s.z-pl.z)<1.6&&Math.abs(s.y-pl.y-1.5)<3){hurtPlayer(1);s.t=0}
    const b=blockAt(s.x,s.y,s.z);if(b>0&&SOLID[b])s.t=0}
  for(let i=mobShots.length-1;i>=0;i--)if(mobShots[i].t<=0){scene.remove(mobShots[i].mesh);mobShots.splice(i,1)}}
/* everything you can HIT that isn't a tree, rock or person */
function useStation(s){swing(.3,null);
  if(s.kind==='entrance')return enterDungeon(s.dun);
  if(s.kind==='harbor')return sfx('talk'),openPanel('routes');
  if(s.kind==='chess')return sfx('talk'),openPanel('chess');
  if(s.kind==='cairn')return clearCairn();
  if(s.kind==='landmark'&&s.ib)return ibDoorUse(s);
  if(s.kind==='landmark')return dialog(s.label,[s.text||'Weathered by the sea wind.']);
  if(s.kind==='wreck')return lootWreck();
  if(s.kind==='hut')return say("The hermit's hut. He's usually just outside.");
  if(s.kind==='stairs')return enterFloor(dunFloor.k,dunFloor.f+1);
  if(s.kind==='exit')return dunFloor.f?enterFloor(dunFloor.k,dunFloor.f-1):leaveDungeon('You climb back out into the daylight.');
  if(s.kind==='chest')return openChest(s);
  if(s.kind==='grave')return collectGrave(s);
  openStation(s.kind)}

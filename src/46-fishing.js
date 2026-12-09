/* ===== 46 fishing, timed as 2D does it (sections 007, 020, 026, 038, 093, 093b, 109, 229, 279) =====
   3D's fishing had only the wait, so a catch came every 1.2-3 s with every speed-up on every catch. 2D, per catch:
   - the wait: 2-5 s when you cast; after a catch 2-5 s x (1 - 0.6% a Fishing level, down to 60%);
   - a bite (0.45 s: the bobber dips), then reeling it in (1.8 s, "Reeling it in...") before anything lands;
   - the catch, in 2D's order: 1 in 500 a sunken treasure chest; the deep fish (moonfin, abyssal eel, ancient koi: each with
     its own chance per bite); on the outer islands half the bites are that island's fish; otherwise the normal fish for your
     level (or a rainbow fish near a gull, 30%). The deep and island fish can get away (45% + 1% a level, up to 85% caught),
     and so can normal fish (55% + 1.2% a level, up to 90%); Patient Angler lands 20% of the normal ones that got away;
   - only the normal catches (not the deep or island fish) use bait (the next wait x0.4), Rapid Reel (x0.8), the perks'
     speed, Bountiful/rare/treasure rolls, and the Bait Saver/Endless Bait refunds, as in 2D (093/093b reset the wait themselves).
   Moving, sailing off or getting hurt stops fishing (2D 007). */
const FISHBITE=.45,FISHREEL=1.8;
const fBaitSave=()=>(P(FISH,'fs_bait')?.2:0)+(P(FISH,'fs_endless')?.35:0);
const fWaitAfter=L=>(2+Math.random()*3)*Math.max(.6,1-L*.006);
const fCaught=L=>Math.random()<Math.min(.85,.45+L*.01);
function fBait(){if(cnt('bait')>0){take('bait');if(Math.random()<fBaitSave())give('bait');return .4}return 1}
/* the cast (2D 007 + 020's bait + 038's speed) */
fishWait=function(){let w=2+Math.random()*3;w*=fBait();return w/(1+gSpeed(FISH))};
const TRLOOT=[['gbar',30,1,2],['pot_heal',22,1,2],['iarrow',18,10,25],['sapphire',12,1,1],['emerald',9,1,1],['ruby',7,1,1],['diamond',2,1,1]];
function fTreasure(L){const gold=60+L*3+Math.floor(Math.random()*(60+L*5)),got=[gold+' gold'];S.gold+=gold;const pool=TRLOOT.filter(r=>IT[r[0]]),n=Math.random()<.35?2:1;
  for(let i=0;i<n&&pool.length;i++){let w=pool.reduce((a,r)=>a+r[1],0)*Math.random(),j=0;while(j<pool.length-1&&(w-=pool[j][1])>0)j++;const[k,,a,b]=pool.splice(j,1)[0],q=a+Math.floor(Math.random()*(b-a+1));give(k,q);got.push(q+' '+nm(k).toLowerCase())}
  const open=FISHT.filter(f=>L>=f.lv),best=open[open.length-1];addXp(FISH,(best?best.xp:15)*2);toast('Sunken treasure! '+got.join(', '),'#f8d048');sfx('lvl')}
function fLand(k,xp,msg){give(k);addXp(FISH,xp);floatText('+1 '+nm(k),'#fff');sfx('splash');petGather(null,FISH,k,1);if(msg)say(msg)}
function fishCatch(){const L=lv(FISH),f0=fishing;wear('rod',1);
  /* 279: sunken treasure (Davy's skeleton, 1 in 100,000, needs the Davy pet: here it's a chest) */
  if((typeof FTFORCE!=='undefined'&&FTFORCE&&!(FTFORCE=0))||Math.random()<1/500){fTreasure(L);fishing.t=0;fishing.next=fWaitAfter(L);return}
  /* 093b / 229: the deep fish */
  const r=curReg&&curReg();
  for(const f of DEEPF){if(L<f.lv)continue;if(f.where&&!(r&&f.where.includes(r.id)))continue;if(f.night&&!(isNight()||S.dun))continue;if(Math.random()>=f.p)continue;
    if(fCaught(L))fLand(f.k,f.xp,'You catch '+(/^[aeiou]/i.test(nm(f.k))?'an ':'a ')+nm(f.k).toLowerCase()+'!');else say('It got away...');fishing.t=0;fishing.next=fWaitAfter(L);return}
  /* 093: the islands' own fish, half the bites */
  const rl=r&&RFISH[r.id]?RFISH[r.id].filter(q=>q[2]<=L):[];
  if(rl.length&&Math.random()<=.5){const q=rl[Math.random()<.7?0:rl.length-1];if(fCaught(L))fLand(q[0],q[3],'You catch a '+nm(q[0]).toLowerCase()+'!');else say('It got away...');fishing.t=0;fishing.next=fWaitAfter(L);return}
  /* 038 around 026 (gull) / 020 (bait) / 007 (the normal catch) */
  let got=null;
  if(nearGull()&&Math.random()<.3){give('rainbow');addXp(FISH,150);toast('A RAINBOW FISH! It shimmers in every colour.','#f0a0f0');sfx('lvl');got='rainbow';fishing.next=fWaitAfter(L)*fBait()}
  else{const f=baseFish(L);if(Math.random()<Math.min(.9,.55+L*.012)){fLand(f.k,f.xp,null);got=f.k}else say('It got away...');fishing.next=fWaitAfter(L)*fBait()}
  fishing.t=0;
  if(!got&&P(FISH,'fs_patient')&&Math.random()<.2){const f=baseFish(L);fLand(f.k,f.xp,'Patience pays off: you land '+(f.k==='shrimp'?'some shrimp':'a '+nm(f.k).toLowerCase())+'!');got=f.k}
  if(got){gBoost(FISH,{[got]:1});
    if(Math.random()<gRare(FISH)){give('rainbow');addXp(FISH,150);toast('A RAINBOW FISH! It shimmers in every colour.','#f0a0f0')}
    if(P(FISH,'fs_treasure')&&Math.random()<.1){if(Math.random()<.6)give('bait',2);else give('coin')}
    if(P(FISH,'fs_rapid'))fishing.next*=.8}
  fishing.next/=(1+gSpeed(FISH))}
fishTick=function(dt){if(!fishing)return;heldShow='rod';heldT=1;
  if(fishing.hp0!=null&&S.hp<fishing.hp0){fishing=null;say('You stop fishing.');return}fishing.hp0=S.hp;
  if(fishing.reel!=null){fishing.t=fishing.next;if((fishing.reel-=dt)<=0){fishing.reel=null;fishCatch()}return}
  if(fishing.bite>0){fishing.t=fishing.next;if((fishing.bite-=dt)<=0){fishing.bite=0;fishing.reel=FISHREEL;say('Reeling it in...')}return}
  fishing.t+=dt;if(fishing.t>=fishing.next){fishing.bite=FISHBITE;sfx('splash')}};
if(window.SQ3D_TEST)window.__sqfish={gather:n=>gather(n),get swingT(){return swingT},set swingT(v){swingT=v},fishCatch,tick:dt=>fishTick(dt),start(){fishing={x:pl.x,z:pl.z,y:pl.y,t:0,next:fishWait()}},get fishing(){return fishing},fWaitAfter};

/* ===== 39 the Dev Suite's live changes that 2D applies on top of the game (asset library `live`, 2026-12-04 export) =====
   - Stats: Outlaw's Hat and Warlord's Blade renamed, a house sells for 400, stew gives Wisdom (+20% XP) for 2 minutes (2D 161b/184).
   - Monster rules (2D 122, Monsters tab): health/speed/damage in % of the game's own, extra gold, extra drops, or drops that
     replace the game's own (rep). Speed scales movement; damage scales health you lose while a ruled monster is within 40 px
     (2.5 tiles); health is applied once when the monster appears.
   - Island edits (2D 151/201): Ashfall's camp with Kassidy (quest giver: Counterfeit Castles), Ironcrest's camps and a loot chest
     (tiles, trees and landmarks are baked into regdata by tools/patch_regions.py; Hollow's 16 tiles are in 01-core).
   - Monster zones (2D 151/201): every second, each zone within 30 tiles of you tops itself up to its count, at least 7.5 tiles
     from you. Hollow's zones let their monsters go when you're far away.
   - The Ember Wolf (Dev Suite monster cm:newmonsterb, a wolf at 100 health) for Ashfall's zones.
   World bosses' health in the Dev Suite (10x the game's) is not applied here yet: that's a decision for single-player 3D. */

/* ---- stats ---- */
if(IT.eq_ohat)IT.eq_ohat.n="Outlaw's Hat";if(IT.eq_sword8)IT.eq_sword8.n="Warlord's Blade";if(IT.house)IT.house.v=400;
FOODBUFF.stew=['wis',120];if(FOODV.stew){FOODV.stew.heal=5;FOODV.stew.hun=90}

/* ---- the Ember Wolf ---- */
MOBDEF.emberwolf=Object.assign({},MOBDEF.wolf,{n:'Ember Wolf',hp:100});MSKIN.emberwolf=['wolf',0x8a2a14];
if(typeof DCMOB!=='undefined')DCMOB.emberwolf='wolf';

/* ---- monster rules: keys are 3D monster types (2D's m:<key>) ---- */
const MRULE={
  alpha:{hp:150,spd:100,dmg:200,gold:1000,dr:[]},                        /* m:alpha */
  emberwolf:{hp:200,spd:150,dmg:200,gold:0,rep:1,dr:[['cooked',1,3,100],['pot_napalm',1,1,10]]},/* m:cm:newmonsterb */
  emberlord:{hp:400,spd:100,dmg:100,gold:0,dr:[]},                       /* m:emberl */
  guard:{hp:100,spd:100,dmg:100,gold:0,dr:[['eq_wice_m',1,1,10]]},       /* m:guard */
  dskel:{hp:100,spd:100,dmg:100,gold:0,dr:[['jr_gold',1,1,5]]},          /* m:skel:dust */
  ib_briarwood:{hp:400,spd:120,dmg:100,gold:0,dr:[['eq_cu_spider_hood',1,1,10],['eq_cu_spider_weaver_robe',1,1,5]]},
  ib_ironcrest:{hp:400,spd:100,dmg:100,gold:0,dr:[]},ib_nomans:{hp:200,spd:100,dmg:100,gold:0,dr:[]}};
const mrOf=m=>m&&!m.ibb&&!m.ibadd?MRULE[m.type]:null;
function mrGive(r,at){const got=[];if(r.gold){S.gold+=r.gold;got.push(r.gold+' gold')}
  for(const[k,n,x,c]of r.dr)if(IT[k]&&Math.random()*100<c){const q=n+Math.floor(Math.random()*(x-n+1));give(k,q);got.push(q+' × '+nm(k).toLowerCase())}
  if(got.length){floatText('+'+got.join(', +'),'#f8d848',at);sfx('coin')}}
{const _sp=spawnMob;spawnMob=function(type,x,z,y,o){const m=_sp.apply(this,arguments),r=mrOf(m);
  if(r){if(r.hp!==100){m.hp=Math.max(1,Math.round(m.hp*r.hp/100));m.max=Math.max(1,Math.round((m.max||m.hp)*r.hp/100))}if(r.spd!==100)m.spm=r.spd/100}return m}}
{const _hm=hurtMob;hurtMob=function(m,dmg,how){const was=m.dead,r=mrOf(m);if(!r||was)return _hm.apply(this,arguments);
  const g0=S.gold,inv0=r.rep?Object.assign({},S.inv):null;const out=_hm.apply(this,arguments);
  if(m.dead&&!was){if(r.rep){S.gold=g0;for(const k in S.inv)if(!(k in inv0))delete S.inv[k];Object.assign(S.inv,inv0);bagDirty=true}mrGive(r,m)}return out}}
{const _hp=hurtPlayer;hurtPlayer=function(n,src){if(typeof n==='number'){let f=1;
    for(const m of mobs){const r=mrOf(m);if(!r||r.dmg===100||m.dead)continue;if(Math.hypot(m.x-pl.x,m.z-pl.z)<7.5)f=Math.max(f,r.dmg/100)}
    if(src&&typeof src==='object'&&src.zrg&&RGEXTRA[src.zrg])n+=RGEXTRA[src.zrg];if(f!==1)n=Math.max(1,Math.round(n*f))}
  return _hp.call(this,n,src)}}
/* island bosses: health once when the fight starts, speed on every move it makes, drops when it's beaten */
{const _ea=enterArena;enterArena=function(id){const out=_ea.apply(this,arguments),r=MRULE['ib_'+id],b=IBS.b;
  if(r&&b&&r.hp!==100){b.hp=b.mhp=Math.max(1,Math.round(b.mhp*r.hp/100))}return out}}
{const _mt=ibMobTick;ibMobTick=function(m,dt){const b=IBS.b,r=b&&MRULE['ib_'+b.ib];if(!r||r.spd===100)return _mt.apply(this,arguments);
  const x0=b.x,y0=b.y,out=_mt.apply(this,arguments);if(IBS.b===b&&!(IBS.act&&IBS.act.k==='leap')){const f=r.spd/100;b.x=x0+(b.x-x0)*f;b.y=y0+(b.y-y0)*f;if(typeof ibSolid==='function'&&ibSolid(b.x,b.y)){b.x=x0;b.y=y0}}return out}}
{const _ir=ibReward;ibReward=function(){const b=IBS.b,r=b&&MRULE['ib_'+b.ib];const out=_ir.apply(this,arguments);if(r&&r.dr.length)setTimeout(()=>mrGive(r,null),900);return out}}

/* ---- the islands' new people and chests ---- */
const QCC={id:'q_new_quest_1',n:'Counterfeit Castles',k:'castle',amt:1,g:50000,xp:2500,xs:8,
  d:"I was found guilty of giving away duplicated castles. Now I'm stuck here on this island, working the Castle Buy-Back Program. Bring me a castle, I'll pay you in coin."};
const cqS=()=>(S.cq=S.cq||{});
for(const s of STATIONS){if(s.kind!=='landmark'||!s.L)continue;const L=s.L;
  if(L.use==='npc'){scene.remove(s.mesh);const R=chibi({ch:Object.assign({sk:1,hs:0,hc:1,sh:2,pn:1,ht:0,hcol:0,so:0},L.look||{})});s.npcR=R;s.mesh=R.root;
    s.mesh.position.set(s.x*VS,s.y*VS,s.z*VS);scene.add(s.mesh);s.label=L.name||'Islander';s.r=.6;s.h=3}
  else if(L.use==='loot'){scene.remove(s.mesh);const g=new T.Group();part(.9,.5,.6,0x8a5a2a,0,.25,0,g);const lid=new T.Group();lid.position.set(0,.5,-.3);
    part(.9,.2,.6,0x9a6a32,0,.1,.3,lid);part(.15,.15,.05,0xe8c040,0,0,.62,lid);g.add(lid);g.userData.lid=lid;s.mesh=g;g.position.set(s.x*VS,s.y*VS,s.z*VS);scene.add(g);
    s.label=L.name||'Chest';s.r=.8;s.h=2}}
function lootKey(s){return s.isl+':'+(s.L.ci!=null?s.L.ci:s.L.x+'.'+s.L.y)}
function lootOpened(s){return!!(S.ilt&&S.ilt[lootKey(s)])}
function lootLids(){for(const s of STATIONS)if(s.L&&s.L.use==='loot'&&s.mesh.userData.lid)s.mesh.userData.lid.rotation.x=lootOpened(s)?-1.1:0}
function useLoot(s){if(lootOpened(s)){say('The chest is empty. You already took what was inside.');sfx('swish');return}
  const parts=[];for(const k in s.L.loot||{}){const n=Math.max(0,Math.min(100000,s.L.loot[k]|0));if(!n)continue;
    if(k==='gold'){S.gold+=n;parts.push(n+' gold')}else if(IT[k]){give(k,n);parts.push(n+' '+nm(k).toLowerCase())}}
  (S.ilt=S.ilt||{})[lootKey(s)]=1;lootLids();swing(.4,null);say(parts.length?'You open the '+(s.label||'chest').toLowerCase()+': '+parts.join(', ')+'!':'The chest is empty.');sfx(parts.length?'coin':'swish');save()}
function useIslander(s){const L=s.L,who=s.label,m=/^quest:(.+)$/.exec(L.ro||'');sfx('talk');
  if(!m||m[1].split(',')[0]!==QCC.id)return dialog(who,L.lines&&L.lines.length?L.lines:['Hello there.']);
  const C=cqS(),st=C[QCC.id];
  if(st===99)return dialog(who,(L.lines&&L.lines.length?L.lines:['Thanks again.']));
  if(st===1){if(cnt(QCC.k)>=QCC.amt){take(QCC.k,QCC.amt);C[QCC.id]=99;delete C[QCC.id+'#'];delete C[QCC.id+'@'];S.gold+=QCC.g;addXp(QCC.xs,QCC.xp);
      say(who+': "Thank you!" Quest complete: '+QCC.n+' ('+QCC.g+' gold · '+QCC.xp+' '+SKN[QCC.xs]+' XP).');sfx('quest');save();return}
    say(who+': "Bring '+QCC.amt+' castle ('+Math.min(cnt(QCC.k),QCC.amt)+'/'+QCC.amt+')."');return}
  C[QCC.id]=1;C[QCC.id+'@']=0;C[QCC.id+'#']=0;say(who+': "'+QCC.d+'" New quest: '+QCC.n+'. Bring 1 castle.');sfx('quest');save()}
{const _us=useStation;useStation=function(s){if(s&&s.kind==='landmark'&&s.L){if(s.L.use==='loot')return useLoot(s);if(s.L.use==='npc')return useIslander(s)}return _us.apply(this,arguments)}}
{const _rp=renderPanel;renderPanel=function(){const r=_rp.apply(this,arguments);
  if(pnOpen==='quests'){const st=cqS()[QCC.id],b=$('#pbody'),p=b.querySelector('p.dim:last-child'),
    h='<h4>Ashfall Coast</h4><div class="row q '+(st===1?'now':st===99?'done':'')+'"><div class="grow"><b>'+(st===99?'✓ ':'')+QCC.n+'</b><small>'+(st===99?QCC.g+' gold · '+QCC.xp+' '+SKN[QCC.xs]+' XP':st===1?(cnt(QCC.k)>=QCC.amt?'Return to Kassidy.':'Bring 1 castle ('+Math.min(cnt(QCC.k),1)+'/1).'):'Talk to Kassidy on Ashfall Coast.')+'</small></div></div>';
    if(p)p.insertAdjacentHTML('beforebegin',h);else b.insertAdjacentHTML('beforeend',h)}return r}}

/* ---- monster zones ---- */
const MZONES={
  hollow:{keep:1,z:[[66,102,23,31,['slime'],2],[19,97,24,25,['slime'],2],[120,134,13,12,['slime'],1],[42,170,27,26,['skel:dust'],2],[130,157,32,21,['skel:dust'],2],
    [40,16,23,8,['wolf'],3],[14,41,29,41,['wolf'],2],[100,16,42,54,['wolf','wolf:snow'],2],[185,126,17,14,['wolf'],1]]},
  ashfall:{z:[[48,40,26,16,['skel:ember'],4],[84,23,23,13,['skel:ember'],2],[89,38,22,18,['skel:ember'],4],[129,85,15,15,['skel:ember'],4],[57,59,26,25,['skel:ember'],4],
    [124,26,13,9,['skel:ember'],1],[93,62,31,21,['cm:newmonsterb'],1],[126,39,9,12,['cm:newmonsterb'],2]]}};
/* 2D's monster keys -> 3D type, health (SQISLIFE.MOBS) and region (its harder-hitting islands) */
const ZMOB={slime:['slime',3],'skel:dust':['dskel',14,'ashfall'],wolf:['wolf',5],'wolf:snow':['wolf',16,'ironcrest'],'skel:ember':['eskel',16,'ashfall'],'cm:newmonsterb':['emberwolf',100]};
let ZT=0;
function zoneTick(dt){if((ZT-=dt)>0)return;ZT=1;if(dead||sailing||S.dun||(typeof curRoom!=='undefined'&&curRoom)||pnOpen)return;
  const mp=curMap&&curMap();if(!mp)return;const Z=MZONES[mp.id];
  const{tx,ty}=tilePos(),ptx=tx-mp.otx;
  for(const q of mobs)if(q.zi&&!q.dead&&q.zm!==mp.id){q.dead=true;q.gone=1}/* left that island */
  if(!Z)return;
  Z.z.forEach(([x,y,w,h,ms,n],k)=>{const zi=mp.id+':'+k,mine=mobs.filter(q=>!q.dead&&q.zi===zi);
    if(ptx<x-30||ptx>x+w+30||ty<y-30||ty>y+h+30){if(Z.keep)for(const q of mine)if(Math.hypot(q.x-pl.x,q.z-pl.z)>26.25*TV){q.dead=true;q.gone=1}return}
    if(mine.length>=n)return;
    for(let t=0;t<12;t++){const sx=x+Math.floor(Math.random()*w),sy=y+Math.floor(Math.random()*h),wx=mp.otx+sx,ti=tAt(wx,sy);
      if(!ti||ti===3||ti===9||ti===14||nodeAtTile(wx,sy))continue;
      const vx=wx*TV+1.5,vz=sy*TV+1.5;if(Math.hypot(vx-pl.x,vz-pl.z)<7.5*TV||zoneAt(wx,sy)||bldAtV(Math.floor(vx),Math.floor(vz)))continue;
      const gy=groundV(Math.floor(vx),Math.floor(vz))+1;if(gy<=SEA+2)continue;
      const[type,hp,rg]=ZMOB[ms[Math.floor(Math.random()*ms.length)]];const q=spawnMob(type,vx,vz,gy,{hp,max:hp,zi,zm:mp.id,zrg:rg||null});break}})}
{const _dt=deepTick;deepTick=function(dt){_dt.apply(this,arguments);zoneTick(dt)}}
{const _ld=load;load=function(){const r=_ld.apply(this,arguments);try{lootLids()}catch(e){}return r}}
setTimeout(lootLids,0);
if(window.SQ3D_TEST)window.__sqlive={MRULE,MZONES,ZMOB,zoneTick,useLoot,useIslander,QCC,lootLids};

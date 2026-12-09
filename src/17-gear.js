/* ===== 17 gear: SkillQuest's later gear, upgrades (+1 to +3), durability and repairs, jewelry, and the Dev Suite's gear rules =====
   Everything here follows the 2D game: sections 078 (mithril/adamant bows and wands), 071 (jewelry), 114/186 (Dev Suite gear rules
   and effects), 208 (turtle armour), 224 (meteorite gear), 226 (daggers), 280 (cores), 282 (upgrades) and 283 (durability and repairs).
   3D has no player houses yet, so the Blacksmith's bench (upgrades, repairs, cores) is part of the anvil. */
const UPRE=/^u([123])_(.+)$/,WRE=/^w(\d{1,7})_((?:u[123]_)?[a-z0-9_]{3,60})$/;
const fullOf=k=>{const w=k&&WRE.exec(k);return w?w[2]:k};
const baseOf=k=>{if(!k)return k;k=fullOf(k);const m=UPRE.exec(k);return m?m[2]:k};
const upOf=k=>{if(!k)return 0;const m=UPRE.exec(fullOf(k));return m?+m[1]:0};
const eqOf=k=>k&&IT[k]&&IT[k].eq||null;
const clsOf=k=>{const e=eqOf(k);return e&&e.cls||null};
const colOf=k=>{const e=eqOf(k);if(!e)return 0;if(typeof e.col==='string'&&/^#[0-9a-f]{6}$/i.test(e.col))return parseInt(e.col.slice(1),16);return e.tier?TIERCOL[e.tier]||0:e.arm?ARMCOL[e.arm]:0};

/* ---- stats for the new gear ---- */
Object.assign(SWD,{8:9});Object.assign(SWREQ,{8:50});
Object.assign(BOWD,{eq_bow4:5,eq_bow5:7,eq_bow6:9});Object.assign(BOWR,{eq_bow4:17,eq_bow5:19,eq_bow6:20});// 2D ranges 195/220/235 at 3D's scale (125 -> 11)
for(const[el,c,d,m]of[['fire',0xff8030,3,1],['ice',0x80d8ff,3,1],['storm',0xfff070,4,2]]){WAND['eq_w'+el+'_m']={d:d+1,m,el,lv:30,c};WAND['eq_w'+el+'_a']={d:d+2,m,el,lv:40,c}}
WAND.eq_wvoid={d:7,m:2,el:'void',lv:50,c:0x9a60f0};WAND.eq_wmeteor={d:9,m:2,el:'meteor',lv:75,c:0x8a60e0};
const DAGD={idag:1,sdag:2,mdag:3,adag:4,stdag:5,metdag:6};
ARROWS.unshift(['marrow',4]);
for(const[k,lv,xp,c,n]of GEARREC)ANVILR.push(RC(k,SMITH,lv,xp,c,n,Math.max(.6,Object.values(c).reduce((a,b)=>a+b,0)*.4)));
/* jewelry at the furnace with Crafting (2D section 071): gold bars and a gem */
for(const[k,g,b,lv,xp]of[['jr_gold','',1,8,40],['jr_sapphire','sapphire',1,18,70],['jr_emerald','emerald',1,28,100],['jr_ruby','ruby',1,38,140],['jr_diamond','diamond',1,52,200],
  ['ja_gold','',2,12,60],['ja_sapphire','sapphire',2,22,90],['ja_emerald','emerald',2,32,120],['ja_ruby','ruby',2,42,160],['ja_diamond','diamond',2,58,240]])SMELTR.push(RC(k,CRAFT,lv,xp,Object.assign({gbar:b},g?{[g]:1}:{}),1,1.2));
/* spare shards fuse back into a bar at a furnace (2D 283) */
for(const m of['ibar','sbar','mbar','abar','metbar','turtfrag'])SMELTR.push(RC(m,SMITH,1,0,{['shd_'+m]:10},1,.6));
/* the Dev Suite's gear rules, as the game reads them: dmg, rng, blk, mp, rq and the effects, flattened */
for(const k in GEARRULE)delete GEARRULE[k];
for(const k in GEARLIVE){const g=GEARLIVE[k],o={};for(const f of['dmg','rng','blk','mp'])if(g[f])o[f]=g[f];if(g.rq)o.rq=g.rq;Object.assign(o,g.fx||{});GEARRULE[k]=o}
const fxOn=f=>gearFx(f);

/* ---- what a piece needs (2D: the rule's rq first, then the item's own requirement) ---- */
function reqOf(k){const b=baseOf(k),e=eqOf(b);if(!e)return null;const g=GEARRULE[b];if(g&&g.rq)return g.rq.l>0?[g.rq.s,g.rq.l]:null;
  if(e.rq2)return[e.rq2.s,e.rq2.l];if(e.req)return[e.req.s,e.req.l];if(e.tt)return[DEF,50];
  if(e.atk)return[ATK,e.atk];if(e.arch)return[ARCH,e.arch];if(e.kind==='wand'&&e.lv)return[MAG,e.lv];if(e.cls==='m'&&e.lv)return[MAG,e.lv];
  if(e.slot==='main'&&SWREQ[e.tier]&&b!=='eq_sledge')return[ATK,SWREQ[e.tier]];
  if((e.slot==='axe'||e.slot==='pick')&&TOOLREQ[e.tier])return[e.slot==='axe'?WC:MIN,TOOLREQ[e.tier]];
  if(e.arm&&ARMREQ[e.arm]&&!['eq_fcrown','eq_ohat'].includes(b))return[DEF,ARMREQ[e.arm]];return null}

/* ---- upgrades (2D 282): 10 copies make the next level, at the level that makes the item + 10/20/30, for 2x/10x/50x its XP ---- */
const NOUP=new Set(['eq_cu_ancient_helmet','eq_cu_dark_wizard_s_hat','eq_sword1','eq_sword2','eq_axe1','eq_axe2','eq_pick1','eq_pick2','eq_helm1','eq_body1','eq_legs1','eq_bow1','eq_wfire','eq_wice','eq_wstorm','eq_mhelm','eq_mbody','eq_mlegs','eq_sword5','eq_bow3']);
const BOSSUP={eq_sword8:['core_ember',SMITH],eq_sledge:['core_frost',SMITH],eq_fcrown:['core_briar',SMITH],eq_wvoid:['core_void',SMITH],eq_ohat:['core_silver',CRAFT],eq_cu_spider_hood:['core_briar',CRAFT],eq_cu_spider_weaver_robe:['core_briar',CRAFT]};
const UPSLOT=new Set(['helm','body','legs','main','off','axe','pick']),XPM=[0,2,10,50],CORESN=[0,1,10,100];
let UPT=null;
function upTable(){if(UPT)return UPT;const U={};const add=(k,sk,lv,xp)=>{const e=eqOf(k);if(!e||U[k]||NOUP.has(k)||BOSSUP[k]||!UPSLOT.has(e.slot)||e.kind==='hoe'||e.kind==='can'||e.kind==='jewel')return;U[k]={sk,lv:Math.max(1,lv|0),xp:Math.max(1,xp|0)}};
  for(const r of ANVILR)add(r.k,SMITH,r.lv,r.xp);for(const r of CRAFTR)add(r.k,CRAFT,r.lv,r.xp);add('eq_sword4',SMITH,25,300);
  for(const k in BOSSUP)if(eqOf(k))U[k]={sk:BOSSUP[k][1],lv:60,xp:1000,core:BOSSUP[k][0]};return UPT=U}
const upNeed=(b,L)=>Math.min(99,upTable()[b].lv+10*L);
function upEffect(b,L){const e=eqOf(b)||{};if(e.kind==='dagger')return L>=2?'+'+(L-1)+' damage':'no extra damage yet (+1 damage at +2)';
  if(['helm','body','legs'].includes(e.slot))return'+'+L+'% block chance and +'+L+'% to your block limit'+(e.cls==='r'?', and '+5*L+'% more bow range':'');
  if(e.slot==='axe')return'+'+L+' extra log limit';if(e.slot==='pick')return'+'+L+' extra ore limit';
  return(e.kind==='bow'?'arrows hit ':e.kind==='wand'?'spells hit ':'hits ')+5*L+'% harder'}
const durText=L=>L>=3?'never wears out':'lasts '+Math.pow(10,L)+' times as long';
function upLine(b){const U=upTable()[b];if(!U)return'';const n=[1,2,3].map(L=>upNeed(b,L));
  if(U.core)return'Upgrades at an anvil with '+nm(U.core).toLowerCase()+'s: 1 makes a +1 ('+SKN[U.sk]+' '+n[0]+'), 10 a +2 ('+n[1]+') and 100 a +3 ('+n[2]+').';
  return'Upgrades at an anvil: 10 of these make a +1 ('+SKN[U.sk]+' '+n[0]+'), 10 of the +1 a +2 ('+n[1]+') and 10 of the +2 a +3 ('+n[2]+').'}
const bump=(v,L)=>{if(!L||!(v>0))return 0;const x=v*.05*L,f=Math.floor(x);return f+(Math.random()<x-f?1:0)};

/* ---- durability (2D 283): wood 250, starter 500, iron 1,000, steel 1,500, mithril 2,500, adamant 4,000, boss 5,000, meteorite 6,000; bows x2, wands x1.5 ---- */
const DURV={wood:250,start:500,iron:1000,steel:1500,mith:2500,adam:4000,boss:5000,met:6000},DURT={eq_rod:2000};
for(const[t,ks]of[['wood','eq_axe1 eq_pick1 eq_sword1'],['start','eq_axe2 eq_pick2 eq_sword2 eq_helm1 eq_body1 eq_legs1 eq_bow1 eq_wfire eq_wice eq_wstorm eq_mhelm eq_mbody eq_mlegs'],
  ['iron','eq_helm2 eq_body2 eq_legs2 eq_sword3 eq_axe3 eq_pick3 idag eq_bow2 eq_rhelm eq_rbody eq_rlegs'],['steel','eq_helm3 eq_body3 eq_legs3 eq_sword4 eq_axe4 eq_pick4 sdag'],
  ['mith','eq_sword6 eq_helm4 eq_body4 eq_legs4 eq_bow4 eq_wfire_m eq_wice_m eq_wstorm_m eq_axe6 eq_pick6 mdag eq_cu_dark_wizard_s_hat eq_cu_mushroom_leggings eq_cu_mushroom_robe'],
  ['adam','eq_sword7 eq_helm5 eq_body5 eq_legs5 eq_bow5 eq_wfire_a eq_wice_a eq_wstorm_a eq_axe7 eq_pick7 adag stdag'],
  ['boss','eq_thelm eq_tbody eq_tlegs eq_cu_ancient_helmet eq_sword5 eq_bow3 eq_sword8 eq_ohat eq_cu_spider_hood eq_cu_spider_weaver_robe eq_fcrown eq_sledge eq_wvoid'],
  ['met','eq_axe9 eq_pick9 eq_mhelm9 eq_mbody9 eq_mlegs9 eq_bow6 eq_wmeteor metdag']])for(const k of ks.split(' '))DURT[k]=DURV[t];
const DURSLOT=['main','off','helm','body','legs','axe','pick','rod'];
function maxD(k){if(!k||upOf(k)>=3)return 0;const b=baseOf(k),e=eqOf(b);if(!e||!DURSLOT.includes(e.slot)||e.kind==='hoe'||e.kind==='can')return 0;
  let v=DURT[b]||(e.base&&DURT[e.base])||DURV.iron;v*=e.kind==='bow'?2:e.kind==='wand'?1.5:1;return Math.round(v*Math.pow(10,upOf(k)))}
const durNow=s=>{const k=S.eq[s];if(!k)return 0;const mx=maxD(k);return S.dur&&S.dur[s]!=null?Math.min(mx,S.dur[s]):mx};
const pctD=(d,mx)=>mx?Math.max(d>0?1:0,Math.floor(100*d/mx)):0;
function wear(s,n){const k=S.eq[s];if(!k||n<=0)return;const mx=maxD(k);if(!mx)return;S.dur=S.dur||{};const d0=durNow(s),d=Math.max(0,d0-n);S.dur[s]=d;
  if(d0>mx*.2&&d<=mx*.2&&d>0){const r=repInfo(k);say('Your '+nm(k).toLowerCase()+' is wearing out ('+pctD(d,mx)+'% left). '+(r&&r.no?'Bought gear can\'t be repaired: get a new one soon.':'Repair it at an anvil.'))}
  if(d<=0){delete S.eq[s];delete S.dur[s];const w='w0_'+k;regKey(w);give(w);toast('Your '+nm(k).toLowerCase()+' is worn out and comes off. Repair it at an anvil.','#e08040');updateLook()}}
const wearArmour=()=>{for(const s of['helm','body','legs'])wear(s,5)};

/* ---- upgraded ('u<L>_<item>') and used ('w<durability>_<item>') copies are their own items, made when they first turn up ---- */
function regKey(k){if(!k||IT[k])return!!IT[k];const w=WRE.exec(k);
  if(w){const inner=w[2];if(!regKey(inner))return false;const d=+w[1],mx=maxD(inner),n0=nm(inner),l=n0.charAt(0).toLowerCase()+n0.slice(1);const r=repInfo(inner);
    IT[k]={n:upOf(inner)>=3?n0:d<=0?'Worn-out '+l:'Used '+l+' ('+pctD(d,mx)+'%)',v:0,eq:Object.assign({},eqOf(inner),{wornOf:inner,wd:d}),used:1,
      d:(d>0?'A used '+n0.toLowerCase()+': '+d.toLocaleString()+' / '+mx.toLocaleString()+' durability left. Wear it again, or repair it':'A worn-out '+n0.toLowerCase()+'. It can\'t be worn until it\'s repaired')+(r&&r.no?'. Bought gear can\'t be repaired: buy a new one.':r?' at an anvil ('+SKN[r.sk]+' '+r.rl+').':'.')};return true}
  const u=UPRE.exec(k);if(u){const L=+u[1],b=u[2],e=eqOf(b),U=upTable()[b];if(!e||!U)return false;const nx=L<3?(U.core?'Next: this and '+CORESN[L+1]+' '+nm(U.core).toLowerCase()+(CORESN[L+1]>1?'s':''):'Next: 10 of these')+' make a +'+(L+1)+' at '+SKN[U.sk]+' '+upNeed(b,L+1)+'. ':'';
    IT[k]={n:nm(b)+' +'+L,v:U.core?(IT[b].v|0)+[0,1,11,111][L]*((IT[U.core]||{}).v|0):(IT[b].v|0)*Math.pow(10,L),eq:Object.assign({},e,{upOf:b,upL:L}),
      d:'Upgraded to +'+L+' at the anvil: '+upEffect(b,L)+'; '+durText(L)+'. '+nx+(IT[b].d||'')};return true}return false}
function regAll(){for(const k of Object.keys(S.inv||{}))regKey(k);for(const s in S.eq||{})regKey(S.eq[s])}

/* ---- wearing and taking off ---- */
equip=function(q){regKey(q);const it=IT[q],e=it&&it.eq;if(!e||!cnt(q))return;const w=WRE.exec(q);
  if(w&&+w[1]<=0)return say('It\'s worn out. Repair it at an anvil first.');
  const rq=reqOf(q);if(rq&&lv(rq[0])<rq[1])return say('You need '+SKN[rq[0]]+' '+rq[1]+' to use the '+nm(baseOf(q)).toLowerCase()+'.');
  const slot=e.slot,k=w?w[2]:q;regKey(k);if(S.eq[slot])unequip(slot);take(q);S.eq[slot]=k;S.dur=S.dur||{};if(w)S.dur[slot]=+w[1];else delete S.dur[slot];
  say((e.kind==='jewel'?'You put on the ':'Equipped the ')+nm(k).toLowerCase()+'.');updateLook()};
unequip=function(s){const k=S.eq[s];if(!k)return;const mx=maxD(k),d=S.dur&&S.dur[s];const q=mx&&d!=null&&d<mx?'w'+d+'_'+k:k;regKey(q);give(q);delete S.eq[s];if(S.dur)delete S.dur[s];updateLook()};

/* ---- what you're wearing does ---- */
const worn=k=>Object.values(S.eq).some(q=>baseOf(q)===k);
const setCount=f=>['helm','body','legs'].filter(s=>{const e=eqOf(S.eq[s]);return e&&e[f]}).length;
blockChance=function(){let b=0,cap=0;for(const s of['helm','body','legs']){const k=S.eq[s],e=eqOf(k);if(!e)continue;b+=(e.arm?e.arm*5:5)/100;const g=GEARRULE[baseOf(k)];if(g&&g.blk)b+=g.blk/100;const L=upOf(k);b+=L*.01;cap+=L*.01}
  const t=setCount('tt');b+=t*.03+(t>=2?.05:0)+(t>=3?.05:0);if(t>=3)cap+=.05;const m=setCount('mt');b+=m*.05+(m>=2?.05:0)+(m>=3?.05:0);if(m>=3)cap+=.08;
  if(worn('jr_gold'))b+=.03;if(worn('jr_diamond'))b+=.05;if(worn('ja_ruby'))b+=.06;return perkBlock(b+(S.buffs.iron?.15:0),cap)};
meleeDmg=function(){const k=S.eq.main,sw=eqOf(k);let d=sw?(SWD[sw.tier]||1)+gearDmg(k):1;const off=S.eq.off,oe=eqOf(off);
  if(oe&&oe.kind==='dagger'){d+=DAGD[baseOf(off)]||1;const Lo=upOf(off);if(Lo>=2)d+=Lo-1}
  if(worn('jr_ruby'))d+=1;if(worn('jr_diamond'))d+=1;if(worn('ja_diamond')&&sw)d+=1;if(S.buffs.str)d+=2;
  const p=fxOn('mel');if(p)d+=Math.round(d*p/100);return d+bump(d,upOf(k))};
const arrowBase=off=>(BOWD[baseOf(off)]||3)+gearDmg(off)+(worn('ja_emerald')?1:0)+(worn('ja_diamond')?1:0);
const gearArrow=d=>{const p=fxOn('arc');if(p)d=Math.max(1,Math.round(d*(1+p/100)));return d+bump(d,upOf(S.eq.off))};
const wandOf=off=>WAND[baseOf(off)];
const spellBase=off=>{const w=wandOf(off);return w.d+gearDmg(off)+(worn('ja_sapphire')?1:0)+(worn('ja_diamond')?1:0)};
const gearSpell=d=>{const p=fxOn('mag');if(p)d=Math.max(1,Math.round(d*(1+p/100)));return d+bump(d,upOf(S.eq.off))};
function bowRng(){const off=S.eq.off;let r=BOWR[baseOf(off)]||11;const g=GEARRULE[baseOf(off)];if(g&&g.rng)r+=g.rng*11/125;let up=0;for(const s of['helm','body','legs'])if(clsOf(S.eq[s])==='r')up+=upOf(S.eq[s]);return r*(1+.05*up)}
let VOIDN=0;
/* on every hit that lands (sword, arrow or spell): life steal, burn, slow; the rings; the void wand; wear */
function gearHit(m,how,dmg){if(!m)return;PETYOURS={m,t:S.time};const ls=fxOn('ls'),bu=fxOn('burn'),sl=fxOn('slow');
  if(ls&&Math.random()<ls/100&&S.hp<maxHp())perkHeal(1,'(Life steal)');if(bu&&Math.random()<bu/100)m.burn=Math.max(m.burn||0,4);if(sl&&Math.random()<sl/100)m.slow=Math.max(m.slow||0,4);
  if(how==='melee'){if(worn('ja_ember'))m.burn=Math.max(m.burn||0,3);if(worn('ja_frost')){m.slow=Math.max(m.slow||0,2);if(!MOBDEF[m.type].boss&&Math.random()<.2)m.frz=1.2}
    if(eqOf(S.eq.off)&&eqOf(S.eq.off).kind==='dagger'){coatStrike(m,dmg);wear('off',1)}wear('main',1)}
  else{wear('off',1);if(how==='bolt'){const w=wandOf(S.eq.off);
    if(w&&w.el==='void'&&++VOIDN%4===0&&S.hp<maxHp())perkHeal(1,'(Void drain)');
    if(w&&w.el==='meteor')for(const o of mobs)if(o!==m&&!o.dead&&Math.hypot(o.x-m.x,o.z-m.z)<3.4)hurtMob(o,Math.max(1,Math.ceil(dmg*.4)),'bolt')}}}
/* the Thorn amulet: whatever hurts you takes 4 back (the nearest monster) */
function gearHurt(){wearArmour();if(!worn('ja_thorn'))return;let best=null,bd=9;for(const m of mobs){if(m.dead)continue;const d=Math.hypot(m.x-pl.x,m.z-pl.z);if(d<bd){bd=d;best=m}}if(best)hurtMob(best,4,'thorn')}
const xpMul=i=>1+(fxOn('xp')+petXp()+(worn('ja_gold')?5:0)+(worn('jr_emerald')&&[WC,MIN,FOR,FISH,FARM].includes(i)?10:0))/100;
const manaMul=()=>(1+fxOn('mreg')/100)*(worn('jr_sapphire')?1.5:1);
let HREGT=0;function gearTick(dt){const h=fxOn('hreg');if(h&&!dead&&S.hp<maxHp()){HREGT+=dt;if(HREGT>=600/h){HREGT=0;S.hp=Math.min(maxHp(),S.hp+1);floatText('+1 HP','#5DA84A')}}else HREGT=0}

/* ---- the anvil's bench work: upgrades, repairs and cores ---- */
const REPNO=new Set(['eq_helm1','eq_body1','eq_legs1','eq_mhelm','eq_mbody','eq_mlegs','eq_wfire','eq_wice','eq_wstorm']);// bought gear
const REPSPECIAL={eq_sword5:{sk:SMITH,rl:50,c:{sbar:2},xp:200},eq_bow3:{sk:SMITH,rl:50,c:{bone:20},xp:200}};
const REPFALL={eq_cu_ancient_helmet:[SMITH,75,360,{abar:2}],eq_cu_dark_wizard_s_hat:[CRAFT,50,400,{shroom:100}]};
const SHM=['ibar','sbar','mbar','abar','metbar','turtfrag'],SKIPM=/log$|^wood$|^ruby$|^sapphire$|^emerald$|^diamond$|^amethyst$|^topaz$/;
const CORES=[['core_briar','briarwood',40],['core_ember','ashfall',50],['core_frost','ironcrest',60],['core_silver','nomans',60],['core_void','shattered',70]];
function mainMat(c){const ks=Object.keys(c||{}).filter(k=>+c[k]>0);if(!ks.length)return null;const sh=ks.find(k=>SHM.includes(k));if(sh)return[sh,+c[sh]];let L=ks.filter(k=>!SKIPM.test(k));if(!L.length)L=ks;L.sort((a,b)=>c[b]-c[a]);return[L[0],+c[L[0]]]}
function repInfo(k){const b=baseOf(k);if(REPNO.has(b))return{no:1};if(REPSPECIAL[b])return REPSPECIAL[b];const U=upTable()[b];
  if(REPFALL[b]){const f=REPFALL[b];return{sk:f[0],rl:Math.min(99,f[1]+5),c:{[mainMat(f[3])[0]]:mainMat(f[3])[1]/2},xp:Math.max(1,Math.round(f[2]/2))}}
  if(U&&U.core){const c=CORES.find(x=>x[0]===U.core);return c?{sk:U.sk,rl:50,c:{['ibs_'+c[1]]:10},xp:200}:null}
  let r=[...ANVILR,...CRAFTR].find(x=>x.k===b);if(!r&&b==='eq_sword4')r={sk:SMITH,lv:25,xp:300,c:{sbar:3}};if(!r&&REPFALL[b]){const f=REPFALL[b];r={sk:f[0],lv:f[1],xp:f[2],c:f[3]}}
  if(!r)return null;const m=mainMat(r.c);if(!m)return null;return{sk:r.sk,rl:Math.min(99,r.lv+5),c:{[m[0]]:m[1]/2},xp:Math.max(1,Math.round(r.xp/2))}}
function repCost(k,d){const r=repInfo(k),mx=maxD(k);if(!r||r.no||!mx||d>=mx)return null;const f=(mx-d)/mx,need=[];
  for(const m in r.c){const a=r.c[m];if(SHM.includes(m))need.push([m,Math.max(1,Math.ceil(a*10*f-1e-9)),true]);else need.push([m,Math.max(1,Math.ceil(a*f-1e-9)),false])}return{r,need,xp:Math.max(1,Math.round(r.xp*f))}}
const haveM=(m,sh)=>sh?cnt('shd_'+m)+10*cnt(m):cnt(m);
function payM(c){for(const[m,n,sh]of c.need){if(!sh){take(m,n);continue}let left=n;const s=cnt('shd_'+m);if(s>=left){take('shd_'+m,left);continue}if(s)take('shd_'+m,s);left-=s;const bars=Math.ceil(left/10);take(m,bars);if(bars*10-left)give('shd_'+m,bars*10-left)}}
/* the things on you or in your bag that could be repaired, and the upgrades you could make */
function benchRepairs(){const L=[];for(const s of DURSLOT){const k=S.eq[s];if(k&&maxD(k)&&durNow(s)<maxD(k))L.push({s,k,d:durNow(s)})}
  for(const q in S.inv){const w=WRE.exec(q);if(w&&S.inv[q]>0&&+w[1]<maxD(w[2])){regKey(q);L.push({q,k:w[2],d:+w[1]})}}return L}
function benchUpgrades(){const U=upTable(),out=[];for(const b in U){for(let L=1;L<=3;L++){const from=L===1?b:'u'+(L-1)+'_'+b;regKey(from);
  const have=cnt(from)+(Object.values(S.eq).includes(from)?1:0);if(!have)continue;const u=U[b];out.push({b,L,from,have,need:u.core?1:10,core:u.core,cn:u.core?CORESN[L]:0,lvl:upNeed(b,L),sk:u.sk,xp:u.xp*XPM[L]})}}return out}
function benchHTML(){let h='<h4>Blacksmith\'s bench</h4><p class="dim">Upgrade gear to +3, repair worn gear, and smith cores from sigil shards.</p>';
  const ups=benchUpgrades();h+='<h4>Upgrades</h4>'+(ups.length?ups.map((o,i)=>{const okL=lv(o.sk)>=o.lvl,okC=o.core?o.have>=1&&cnt(o.core)>=o.cn:o.have>=10;
    return'<div class="row'+(okL?'':' lock')+'"><img class="ic" src="'+icon('u'+o.L+'_'+o.b)+'"><div class="grow"><b>'+esc(nm(o.b))+' +'+o.L+'</b><small>'+SKN[o.sk]+' '+o.lvl+' · '+o.xp.toLocaleString()+' xp · '+esc(upEffect(o.b,o.L))+'</small><div class="cost">'+
    (o.core?'1 '+esc(nm(o.from).toLowerCase())+' + '+o.cn+' '+esc(nm(o.core).toLowerCase())+(o.cn>1?'s':'')+' (have '+cnt(o.core)+')':'10 '+esc(nm(o.from).toLowerCase())+' (have '+o.have+')')+'</div></div><button class="sb" data-a="gu_'+o.from+'" '+(okL&&okC?'':'disabled')+'>Upgrade</button></div>'}).join(''):'<p class="dim">Bring 10 of the same piece of gear (the one you wear counts) to make a +1.</p>');
  const reps=benchRepairs();h+='<h4>Repairs</h4>'+(reps.length?reps.map(o=>{const c=repCost(o.k,o.d),r=repInfo(o.k),mx=maxD(o.k),id=o.s?'s:'+o.s:'q:'+o.q;
    if(!c)return'<div class="row lock"><img class="ic" src="'+icon(o.q||o.k)+'"><div class="grow"><b>'+esc(nm(o.k))+'</b><small>'+(r&&r.no?'Bought gear can\'t be repaired.':'3D can\'t repair this yet.')+'</small></div></div>';
    const okL=lv(c.r.sk)>=c.r.rl,okC=c.need.every(([m,n,sh])=>haveM(m,sh)>=n);
    return'<div class="row'+(okL?'':' lock')+'"><img class="ic" src="'+icon(o.q||o.k)+'"><div class="grow"><b>'+esc(nm(o.k))+(o.s?' (worn)':'')+'</b><small>'+pctD(o.d,mx)+'% · '+SKN[c.r.sk]+' '+c.r.rl+' · '+c.xp+' xp</small><div class="cost">'+
    c.need.map(([m,n,sh])=>n+' '+esc(sh?nm('shd_'+m).toLowerCase()+(n>1?'s':''):nm(m).toLowerCase())+' (have '+haveM(m,sh)+')').join(' + ')+'</div></div><button class="sb" data-a="gr_'+id+'" '+(okL&&okC?'':'disabled')+'>Repair</button></div>'}).join(''):'<p class="dim">Nothing needs repairing.</p>');
  h+='<h4>Cores</h4>'+CORES.map(([k,isl,lvl])=>'<div class="row'+(lv(SMITH)>=lvl?'':' lock')+'"><img class="ic" src="'+icon(k)+'"><div class="grow"><b>'+esc(nm(k))+'</b><small>Smithing '+lvl+' · 1,000 xp</small><div class="cost">100 '+esc(nm('ibs_'+isl).toLowerCase())+'s (have '+cnt('ibs_'+isl)+')</div></div><button class="sb" data-a="gc_'+k+'" '+(lv(SMITH)>=lvl&&cnt('ibs_'+isl)>=100?'':'disabled')+'>Smith</button></div>').join('');
  return h}
function doUpgrade(from){const o=benchUpgrades().find(x=>x.from===from);if(!o)return;if(lv(o.sk)<o.lvl)return say('You need '+SKN[o.sk]+' '+o.lvl+'.');
  const wornS=Object.keys(S.eq).find(s=>S.eq[s]===from);
  if(o.core){if(cnt(o.core)<o.cn)return say('You need '+o.cn+' '+nm(o.core).toLowerCase()+'.');take(o.core,o.cn)}else if(o.have<10)return say('You need 10 of them.');
  let n=o.core?1:10;const inBag=Math.min(cnt(from),n);take(from,inBag);n-=inBag;const to='u'+o.L+'_'+o.b;regKey(to);
  if(n>0&&wornS){S.eq[wornS]=to;if(S.dur)delete S.dur[wornS];updateLook()}else give(to);
  addXp(o.sk,o.xp);sfx('lvl');toast('You made '+nm(to).toLowerCase()+'!','#f0c040')}
function doRepair(id){const[t,v]=[id.slice(0,1),id.slice(2)],k=t==='s'?S.eq[v]:WRE.exec(v)[2],d=t==='s'?durNow(v):+WRE.exec(v)[1];const c=repCost(k,d);if(!c)return;
  if(lv(c.r.sk)<c.r.rl)return say('You need '+SKN[c.r.sk]+' '+c.r.rl+' to repair it.');if(!c.need.every(([m,n,sh])=>haveM(m,sh)>=n))return say('You don\'t have the materials.');
  payM(c);if(t==='s'){S.dur=S.dur||{};delete S.dur[v]}else{take(v);give(k)}addXp(c.r.sk,c.xp);sfx('anvil');say('Repaired your '+nm(k).toLowerCase()+'.')}
function doCore(k){const c=CORES.find(x=>x[0]===k);if(!c||lv(SMITH)<c[2]||cnt('ibs_'+c[1])<100)return;take('ibs_'+c[1],100);give(k);addXp(SMITH,1000);sfx('lvl');toast('You smith a '+nm(k).toLowerCase()+'.','#f0c040')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||!$('#pn').contains(b))return;const a=b.dataset.a;
  if(a.startsWith('gu_'))doUpgrade(a.slice(3));else if(a.startsWith('gr_'))doRepair(a.slice(3));else if(a.startsWith('gc_'))doCore(a.slice(3));else return;renderPanel()});
for(const[k,c]of[['idag','#c8ccd4'],['sdag','#7890c0'],['mdag','#6880e0'],['adag','#48b860'],['stdag','#c8d8ff'],['metdag','#8a60e0']])if(IT[k]&&IT[k].eq)IT[k].eq.col=c;
/* every key that comes into the bag gets its item made if it's an upgraded or used copy; saves too */
{const _give0=give;give=function(k,n){regKey(k);return _give0.apply(this,arguments)}}
{const _load0=load;load=function(){const r=_load0.apply(this,arguments);try{regAll();if(r)reclaimKept()}catch(e){console.warn(e)}return r}}
if(window.SQ3D_TEST)window.__sqg={regKey,equip:q=>equip(q),unequip:s=>unequip(s),wear,benchHTML,doUpgrade,doRepair,doCore,meleeDmg:()=>meleeDmg(),blockChance:()=>blockChance(),maxD,durNow,reqOf,xpMul,manaMul,
  give:(k,n)=>give(k,n),cnt,IT,upTable,gearFx,arrowBase,spellBase,bowRng,repCost,benchUpgrades,benchRepairs,icon:k=>icon(k),openPanel:(a,b)=>openPanel(a,b),gearHurt,gearHit,setLv:(i,x)=>{S.xp[i]=x}};
/* 2D's own descriptions talk about the 2D bench and ultimates: say where it happens in 3D, and what isn't here yet */
for(const k in IT){const it=IT[k];if(!it||typeof it.d!=='string')continue;it.d=it.d.replace(/ ?Upgrades at a Blacksmith's bench[,:][^.]*\./g,'');
  if(/\bULT\b|ultimate/i.test(it.d)&&!/not in 3D yet/.test(it.d))it.d+=' (Ultimates are not in 3D yet.)'}
for(const b in upTable())if(IT[b]&&!/Upgrades at an anvil/.test(IT[b].d))IT[b].d=(IT[b].d||'').replace(/\s*$/,'')+' '+upLine(b);

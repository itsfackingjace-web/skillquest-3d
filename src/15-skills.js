/* ===== 15 skills: SkillQuest's skill trees and perks (2D sections 036-039, 152, 218, 220, 285-302), copied as they are ===== */
/* PERKDATA is the 2D game's own TREES, read from the running game: {skill: {extra, choices: {level: [[id, name, text], ...]}}}.
   S.perks is the 2D save's own shape: {skill index: {level: 'a'|'b'|'c'}}, so a player's picks carry straight across. */
const PTREE=PERKDATA;
PTREE[2].choices[10][1][2]='+2 extra ore limit: a rock you break can give 2 more ore.';
function P(sk,id){const c=(S.perks||{})[sk],T=PTREE[sk];if(!c||!T)return false;for(const l in c){if(lv(sk)<+l)continue;const ch=T.choices[l],i='abc'.indexOf(c[l]);if(ch&&ch[i]&&ch[i][0]===id)return true}return false}
const sumP=(sk,L)=>L.reduce((a,[id,v])=>a+(P(sk,id)?v:0),0);
/* perks that do something in 3D today; the rest are kept (and carry over) and say "not in 3D yet" */
const PWORKS=new Set(['wc_quick','wc_haul','mn_quick2','mn_rich','mn_psap','mn_pemer','mn_pruby','mn_pdiam',
  'fg_quick','fg_berry','fg_eye','fg_double','fg_scout','fg_abund','fg_finder','fg_gold','fg_nature','fg_hidden','fg_master','fg_fortune','fg_endless','fg_dgather','fg_ancient','fg_relent','fg_sov','fg_legend',
  'co_steady','co_quick','co_hearty','co_saver','co_double','co_timing','co_safe','co_rich','co_gold','co_eff','co_feastm','co_lasting','co_master','co_perfect','co_endless','co_portions','co_flaw','co_hfeast','co_sov','co_eternal',
  'fi_long','fi_quick','fi_saver','fi_lone','fi_endure','fi_kindle','fi_hearth','fi_eff','fi_dchar','fi_fuelm','fi_master','fi_rapid','fi_eternal','fi_sov','fi_guard','fi_gchar',
  'cr_quick','cr_saver','cr_double','cr_eff','cr_rapid','cr_bonus','cr_careful','cr_gold','cr_cheap','cr_prod','cr_resource','cr_master','cr_hands','cr_endless','cr_creation','cr_relent','cr_fortune','cr_sov','cr_legend',
  'fs_hook','fs_dcatch','fs_lucky','fs_patient','fs_net','fs_swift','fs_deep','fs_bait','fs_gold','fs_rapid','fs_ocean','fs_treasure','fs_master','fs_rare','fs_endless','fs_haul','fs_legend_w','fs_relent','fs_sov','fs_legend',
  'sm_quick','sm_saver','sm_heavy','sm_bonus','sm_double','sm_smelt','sm_fortune','sm_gold','sm_cheap','sm_smelter','sm_rapid','sm_master','sm_precious','sm_anvil','sm_eff','sm_relent','sm_mastery','sm_sov','sm_legend',
  'fm_rapid','fm_double','fm_gseeds','fm_soil','fm_pouch','fm_rich','fm_swift','fm_roots','fm_bloom','fm_twin','fm_gold','fm_bounty','fm_seed','fm_master','fm_cult','fm_heir','fm_endless','fm_yield','fm_ancient','fm_relent','fm_sov','fm_legend',
  'brawler','quick','bloodthirst','executioner','berserk','crusher','lifesteal','deathblow','twin','weaponmaster','laststand','unstoppable',
  'battletac','flank','sucker','focus','checkstrike','grandstrat','coupdegrace',
  'shieldwall','tough','recover','secondwind','ironstomach','fortress','bastion','secondskin','regen','armormaster','juggernaut','survivor',
  'scavenger','headshot','steady','hunter','deadeye','marksman','quiver','quickdraw',
  'reservoir','siphon','overcharge','recovery','crit','archmage','br_twice','br_thrift']);
/* ---------- production (2D section 039): speed, a second and third bonus by level, and the per-item rolls ---------- */
const PSK={[COOK]:{e:[3,3,5],r:2},[FM]:{e:[5,5,5],r:3},[SMITH]:{e:[3,3,5],r:2},[CRAFT]:{e:[3,3,5],r:2},[BREW]:{e:[3,3,5],r:2}};
const PSPD={[COOK]:[['co_quick',.1],['co_timing',.15],['co_master',.2]],[FM]:[['fi_quick',.15],['fi_rapid',.3]],
  [SMITH]:[['sm_quick',.1],['sm_heavy',.15],['sm_rapid',.2],['sm_master',.2],['sm_relent',.25],['sm_legend',.35]],[CRAFT]:[['cr_quick',.1],['cr_rapid',.15],['cr_master',.2],['cr_relent',.25],['cr_legend',.35]]};
function pSpeed(sk){const l=lv(sk);return .005*(l-1)+(l>=35?.05:0)+(l>=75?.05:0)+sumP(sk,PSPD[sk]||[])}
function pSecond(sk){const l=lv(sk),G=PSK[sk];return .01*Math.floor(l/5)+((l>=25?G.e[0]:0)+(l>=55?G.e[1]:0)+(l>=95?G.e[2]:0))/100}
function pThird(sk){const l=lv(sk),G=PSK[sk];return .01*Math.floor(l/15)+((l>=65?G.r:0)+(l>=85?G.r:0))/100}
const cBurnSave=()=>Math.min(.95,pSecond(COOK)+sumP(COOK,[['co_steady',.1],['co_safe',.15],['co_flaw',.25]]));
const cFood=()=>pThird(COOK)+sumP(COOK,[['co_hearty',.05],['co_rich',.08],['co_perfect',.1],['co_hfeast',.15],['co_eternal',.25]]);
const PROD={[COOK]:{save:()=>sumP(COOK,[['co_saver',.1],['co_endless',.2]]),fewer:()=>sumP(COOK,[['co_eff',.1]]),extra:()=>sumP(COOK,[['co_feastm',.12]]),dbl:()=>sumP(COOK,[['co_double',.08],['co_portions',.15]]),sov:'co_sov'},
  [SMITH]:{save:()=>pSecond(SMITH)+sumP(SMITH,[['sm_saver',.1],['sm_fortune',.08],['sm_precious',.15]]),fewer:()=>sumP(SMITH,[['sm_cheap',.1],['sm_eff',.15],['sm_legend',.2]]),extra:()=>pThird(SMITH)+sumP(SMITH,[['sm_bonus',.05],['sm_mastery',.2]]),dbl:()=>sumP(SMITH,[['sm_double',.08],['sm_anvil',.15]]),sov:'sm_sov'},
  [CRAFT]:{save:()=>pSecond(CRAFT)+sumP(CRAFT,[['cr_saver',.1],['cr_resource',.2],['cr_endless',.25]]),fewer:()=>sumP(CRAFT,[['cr_eff',.1],['cr_cheap',.15],['cr_hands',.2],['cr_legend',.25]]),extra:()=>pThird(CRAFT)+sumP(CRAFT,[['cr_double',.05],['cr_bonus',.08],['cr_prod',.12],['cr_fortune',.2]]),dbl:()=>sumP(CRAFT,[['cr_creation',.15]]),sov:'cr_sov'},
  [BREW]:{save:()=>pSecond(BREW)+sumP(BREW,[['br_thrift',.15]]),fewer:()=>0,extra:()=>pThird(BREW)+sumP(BREW,[['br_twice',.15]]),dbl:()=>0,sov:''}};
const SOVN={};
function prodBoost(sk,o){const C=PROD[sk];if(!C||!o.n)return;const usedK=Object.keys(o.used||{}).filter(k=>o.used[k]>0),pick=()=>{const pr=(o.prefer||[]).filter(k=>usedK.includes(k)),L=pr.length?pr:usedK;return L[Math.floor(Math.random()*L.length)]};
  const back={},got={},ps=C.save(),pf=C.fewer(),pe=C.extra(),pd=C.dbl();
  for(let u=0;u<o.n;u++){if(usedK.length&&Math.random()<ps){const k=pick();back[k]=(back[k]|0)+1}
    let more=0;if(Math.random()<pe)more++;if(Math.random()<pd)more++;if(C.sov&&P(sk,C.sov)&&(SOVN[sk]=(SOVN[sk]|0)+1)>=5){SOVN[sk]=0;more++}
    if(more){if(o.out)got[o.out]=(got[o.out]|0)+more*(o.q||1);else if(usedK.length){const k=pick();back[k]=(back[k]|0)+more}}}
  if(pf>0)for(const k of usedK){if(o.fewerKeys&&!o.fewerKeys.includes(k))continue;const base=o.used[k]-(back[k]|0);for(let u=0;u<base;u++)if(Math.random()<pf)back[k]=(back[k]|0)+1}
  for(const k in back){const v=Math.min(back[k],o.used[k]);if(v>0){give(k,v);floatText('+'+v+' '+nm(k)+' saved',SKC[sk])}}
  for(const k in got){give(k,got[k]);floatText('Bonus: +'+got[k]+' '+nm(k),SKC[sk])}}
/* ---------- gathering (2D section 038): speed, extra, rare and double chances by level and perk ---------- */
const GSPD={[FOR]:[['fg_quick',.1],['fg_scout',.15],['fg_master',.2],['fg_relent',.25],['fg_legend',.35]],[FISH]:[['fs_hook',.1],['fs_swift',.15],['fs_master',.2],['fs_relent',.25],['fs_legend',.35]],[FARM]:[['fm_rapid',.1],['fm_swift',.15],['fm_master',.2],['fm_relent',.25],['fm_legend',.35]]};
const GEXT={[FISH]:[['fs_dcatch',.1]],[FOR]:[['fg_berry',.1]],[FARM]:[['fm_double',.1]]};
const GRAR={[FISH]:[['fs_lucky',.05],['fs_deep',.08],['fs_rare',.1],['fs_legend_w',.15],['fs_legend',.2]],[FOR]:[['fg_eye',.05],['fg_finder',.08],['fg_fortune',.1],['fg_ancient',.15],['fg_legend',.2]],[FARM]:[['fm_gseeds',.05],['fm_bloom',.08],['fm_cult',.1],['fm_ancient',.15],['fm_legend',.2]]};
const GDBL={[FISH]:[['fs_net',.08],['fs_ocean',.12],['fs_haul',.15]],[FOR]:[['fg_double',.08],['fg_nature',.12],['fg_dgather',.15]],[FARM]:[['fm_rich',.08],['fm_bounty',.12],['fm_yield',.15]]};
function gSpeed(sk){const l=lv(sk);return .005*(l-1)+(l>=35?.05:0)+(l>=75?.05:0)+sumP(sk,GSPD[sk]||[])}
function gExtra(sk){const l=lv(sk);return .01*Math.floor(l/5)+(l>=25?.03:0)+(l>=55?.03:0)+(l>=95?.05:0)+sumP(sk,GEXT[sk]||[])}
function gRare(sk){const l=lv(sk);return .01*Math.floor(l/15)+(l>=65?.02:0)+(l>=85?.02:0)+sumP(sk,GRAR[sk]||[])}
const gDouble=sk=>sumP(sk,GDBL[sk]||[]),GSOV={[FISH]:'fs_sov',[FOR]:'fg_sov',[FARM]:'fm_sov'};
function gBoost(sk,gains){const main=Object.entries(gains).filter(([,n])=>n>0);if(!main.length)return;
  if(Math.random()<gExtra(sk)){const[k]=main[0];give(k,1);floatText('+1 '+nm(k),SKC[sk])}
  let dbl=Math.random()<gDouble(sk);if(GSOV[sk]&&P(sk,GSOV[sk])&&(SOVN[sk]=(SOVN[sk]|0)+1)>=5){SOVN[sk]=0;dbl=true}
  if(dbl){for(const[k,n]of main)give(k,n);floatText('Double!',SKC[sk])}
  if(Math.random()<gRare(sk)){const rk=sk===FOR?'honey':sk===FARM?'goldcrop':null;if(rk){give(rk,1);toast('Rare find: '+nm(rk)+'!','#58a8ff')}}}
/* ---------- timed actions (2D section 108): every cook, fire, smelt, forge, craft and brew takes a few seconds; moving stops it ---------- */
let JOB=null;
function startJob(o){if(JOB){say('You are busy. Move to stop.');return false}JOB=Object.assign({t:0,done:0,x:pl.x,z:pl.z},o);closePanel();jobShow();return true}
function stopJob(msg){if(!JOB)return;const J=JOB;JOB=null;$('#jobbar').classList.add('hidden');if(J.end)J.end(J.done,msg)}
function jobShow(){const b=$('#jobbar');if(!JOB){b.classList.add('hidden');return}b.classList.remove('hidden');$('#jobL').textContent=JOB.label+(JOB.n>1?'  '+(JOB.done+1)+'/'+JOB.n:'');$('#jobF').style.width=Math.min(100,JOB.t/JOB.secs*100)+'%'}
function jobTick(dt){if(!JOB)return;if(Math.hypot(pl.x-JOB.x,pl.z-JOB.z)>1.2||dead)return stopJob('moved');JOB.t+=dt;heldT=1;
  if(JOB.t>=JOB.secs){JOB.t=0;const ok=JOB.step();if(ok)JOB.done++;if(!ok||JOB.done>=JOB.n)return stopJob()}jobShow()}
/* ---------- food drain perks: Lasting Meals, Eternal Feast, Hearthkeeper ---------- */
let LASTT=0,FEASTT=0;
function foodMul(dt){LASTT=Math.max(0,LASTT-dt);FEASTT=Math.max(0,FEASTT-dt);if(FEASTT>0)return 0;
  if(P(FM,'fi_hearth')&&fires.some(f=>f.mine&&Math.hypot(f.x-pl.x,f.z-pl.z)<12))return 0;return LASTT>0?.9:1}
/* ---------- selling: the gold perks ---------- */
function perkSell(k){let m=1;const fish=new Set([...FISHT.map(f=>f.k),...FISHT.map(f=>'c'+f.k),'rainbow','crainbow',...Object.values(RFISH).flat().flatMap(f=>[f[0],'c'+f[0]])]);
  if(P(FOR,'fg_gold')&&(k==='berry'||k==='honey'))m+=.25;if(P(COOK,'co_gold')&&COOKS.some(c=>c[1]===k))m+=.2;if(P(CRAFT,'cr_gold')&&CRAFTR.some(r=>r.k===k))m+=.2;
  if(P(SMITH,'sm_gold')&&[...SMELTR,...ANVILR].some(r=>r.k===k))m+=.2;if(P(FISH,'fs_gold')&&fish.has(k))m+=.25;if(P(FARM,'fm_gold')&&CROPS[k])m+=.25;return m}
/* ---------- combat perks (Attack, Tactics, Defence, Archery, Magic) ---------- */
const atkLv=()=>lv(ATK);
function perkMelee(m,base){const l=atkLv();let d=base+Math.floor(l/15)+(l>=95?1:0);if(Math.random()<l/100)d+=1;
  if(P(ATK,'brawler'))d+=1;if(P(ATK,'weaponmaster'))d+=2;if(P(ATK,'executioner')&&m.hp<=4)d+=3;if(P(ATK,'berserk'))d+=Math.max(0,Math.floor(maxHp()-S.hp));
  if(P(ATK,'crusher')&&MOBDEF[m.type].boss)d+=3;if(P(ATK,'laststand')&&S.hp<=1)d*=3;return d}
function swingMul(){let f=1;const l=atkLv();if(l>=25)f*=.9;if(l>=55)f*=.9;if(P(ATK,'quick'))f*=.8;if(P(ATK,'weaponmaster'))f*=.9;return f}
function critChance(m){return gearFx('crit')/100+lv(TAC)*.006+sumP(TAC,[['battletac',.05],['focus',.08],['checkstrike',.1],['grandstrat',.15]])}
function critMul(m){if(P(TAC,'coupdegrace')&&m.hp>=m.max)return 4;return P(TAC,'flank')||P(TAC,'checkstrike')?3:2}
function perkBlock(b,xcap=0){const l=lv(DEF);let cap=.6+xcap+(l>=25?.05:0)+(l>=75?.05:0)+sumP(DEF,[['fortress',.1],['juggernaut',.1]]);
  b+=l*.004+sumP(DEF,[['shieldwall',.05],['juggernaut',.1]]);if(P(DEF,'armormaster'))b+=['helm','body','legs'].filter(s=>S.eq[s]).length*.02;if(P(DEF,'bastion')&&S.hp<=1)b+=.25;return Math.min(cap,b)}
function arrowSaved(){let c=lv(ARCH)>1?lv(ARCH)*.01:0;c+=sumP(ARCH,[['scavenger',.15]]);if(P(ARCH,'quiver'))c=1-(1-c)*.5;return Math.random()<c}
function perkArrow(m,d){const l=lv(ARCH);d+=Math.floor(l/25)+(l>=95?1:0)+sumP(ARCH,[['steady',1],['marksman',2]]);if(P(ARCH,'hunter')&&/wolf|alpha/.test(m.type))d+=2;
  if(P(ARCH,'headshot')&&Math.random()<.1)d*=3;else if(P(ARCH,'deadeye')&&Math.random()<.2)d*=2;return d}
function perkSpell(d){const l=lv(MAG);d+=Math.floor(l/15)+(P(MAG,'overcharge')?2:0)+(P(MAG,'archmage')?1:0);if(P(MAG,'crit')&&Math.random()<.15)d*=2;return d}
let REGENT=0,SWINDT=0,SURVT=0,UNSTT=0;
function perkTick(dt){REGENT+=dt;SWINDT=Math.max(0,SWINDT-dt);SURVT=Math.max(0,SURVT-dt);UNSTT=Math.max(0,UNSTT-dt);
  if(P(DEF,'regen')&&REGENT>=40){REGENT=0;if(S.hp<maxHp()){S.hp=Math.min(maxHp(),S.hp+1);floatText('+1 HP','#5DA84A')}}}
function perkHeal(n,why){S.hp=Math.min(maxHp(),S.hp+n);floatText('+'+n+' HP '+why,'#5DA84A')}

/* gear rules published from SkillQuest's Dev Suite (assets/live/gear, read 3 Dec 2026): extra damage and effects on top of the game's own */
const GEARRULE={eq_bow1:{dmg:1},eq_bow2:{dmg:1},eq_bow3:{dmg:1},eq_sword1:{dmg:-1},eq_sword2:{dmg:-1},eq_sword3:{dmg:-1},eq_sword4:{dmg:-1},eq_sword5:{dmg:-1,crit:15},eq_sword6:{dmg:-1},eq_sword7:{dmg:-1},
  eq_wfire:{burn:1},eq_mhelm:{mag:5,mreg:5},eq_mbody:{mag:5,mreg:5},eq_mlegs:{mag:5,mreg:5},eq_rhelm:{spd:3},eq_rbody:{spd:4},eq_rlegs:{spd:4}};
const gearDmg=k=>{k=baseOf(k);return(GEARRULE[k]&&GEARRULE[k].dmg)|0};
const gearFx=f=>Object.values(S.eq).reduce((a,k)=>{k=baseOf(k);return a+((GEARRULE[k]&&GEARRULE[k][f])|0)},0);

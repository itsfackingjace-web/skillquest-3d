/* ===== 47 gathering checked against 2D (Dec 5), measured in both games with the same character =====
   - Everything you take grows back after 240 s (2D 006/050: CLK - at > 240), and not while you stand within 2.5 tiles of it.
     3D had its own times (20 s for a rock, 30 s a tree ... 180 s an adamant boulder, each +/-20%).
   - Foraging, as 2D (004, 050, 098, 038): a swing is 0.25 s (berry bushes and cacti: quicker with the Foraging speed perks and
     20% quicker with Swift Hands). A berry bush and a mushroom patch are picked in one swing, a hazel bush or a cactus in two;
     what it gives comes when it's picked clean: berries 2 (+1 at your Foraging level in %) for 10 XP, nuts 2 (+1 35%) for 32 XP,
     mushrooms 1 (+1 40%) for 22 XP, cactus fruit 2 and 1 wood for 14 XP. Bushes and cacti then roll 038's extras (Berry Bounty,
     the doubles, wild honey from the rare chance, Hidden Ingredients' seeds, and Wild Abundance growing it straight back).
     3D had 0.7 s swings, one item a swing, its own XP (14-22 a swing) and a 1-in-80 honey of its own.
   - A plain tree gives 25 XP (pines 28), as 2D; 3D gave 28 for both. Cacti need no Foraging level (3D asked for 5). */
NK.tree.xp=25;NK.cactus.lv=1;for(const k in NK)NK[k].re=240;
const FORG={bush:{hp:1,xp:10,spd:1,give:L=>[['berry',2+(Math.random()<L*.01?1:0)]]},nutbush:{hp:2,xp:32,spd:0,give:()=>[['nuts',2+(Math.random()<.35?1:0)]]},
  shroom:{hp:1,xp:22,spd:0,give:()=>[['shroom',1+(Math.random()<.4?1:0)]]},cactus:{hp:2,xp:14,spd:1,give:()=>[['cfruit',2],['wood',1]]}};
for(const k in FORG){NK[k].hp=FORG[k].hp;delete NK[k].rare}
{const _g=gather;gather=function(n){const F=FORG[n.k];if(!F)return _g.apply(this,arguments);const k=NK[n.k];
  if(n.st){say(k.n+' is growing back.');return swing(.3,null)}
  if(lv(FOR)<k.lv){say('You need Foraging '+k.lv+' to pick from a '+k.n.toLowerCase()+'.');return swing(.25,null)}
  swing(.25*(F.spd?1/(1+gSpeed(FOR))*(P(FOR,'fg_hands')?.8:1):1),'hand');sfx('pick');n.shake=.25;
  n.hp=(n.hp==null?F.hp:n.hp)-1;if(n.hp>0)return;
  const got=F.give(lv(FOR)),gains={};for(const[it,q]of got){give(it,q);gains[it]=q}addXp(FOR,F.xp);
  floatText(got.map(([it,q])=>'+'+q+' '+nm(it)).join(', '),'#fff');const[mk,mq]=got[0];petGather(n.k,FOR,mk,mq);cardGather(n.k,FOR,mk,mq);
  if(F.spd){gBoost(FOR,gains);
    if(P(FOR,'fg_hidden')&&Math.random()<.1){const sd=['wheatseed','carrotseed','pumpkinseed'][Math.floor(Math.random()*3)];give(sd);floatText('+1 '+nm(sd),'#e060a0')}
    if(Math.random()<sumP(FOR,[['fg_abund',.15],['fg_endless',.25]])){n.hp=F.hp;floatText('It grows straight back!',SKC[FOR]);return}}
  n.st=1;n.re=S.time+240;n.acc=0;nodeChanged(n)}}

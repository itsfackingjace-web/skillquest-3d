/* ===== 20 content: the newer fish (2D section 229), the dagger coatings (226), and the Dev Suite's own content (items, recipes, crops) ===== */
/* ---- Fishing 70, 80 and 90: checked rarest first on every bite, before the island fish ---- */
const DEEPF=[{k:'akoi',n:'Ancient koi',lv:90,xp:420,p:.06,where:null,heal:8,hun:100,raw:160,ckv:260,d:'An ancient golden koi. Very rarely bites, anywhere, for master anglers (Fishing 90).'},
  {k:'abeel',n:'Abyssal eel',lv:80,xp:280,p:.35,where:['shattered','ironcrest'],heal:7,hun:100,raw:80,ckv:130,d:'A long eel from the deep, cold waters of the Shattered Expanse and Ironcrest (Fishing 80).'},
  {k:'moonfin',n:'Moonfin',lv:70,xp:220,p:.4,where:null,heal:6,hun:95,raw:60,ckv:100,d:'A pale fish that only rises at night (Fishing 70).',night:1}];
for(const f of DEEPF){IT[f.k]={n:'Raw '+f.n.toLowerCase(),v:f.raw,eq:null,d:f.d+' Cook it at a campfire (Cooking '+f.lv+').'};IT['c'+f.k]={n:'Cooked '+f.n.toLowerCase(),v:f.ckv,eq:null,d:'Restores food and '+f.heal+' hearts.'};
  COOKS.push([f.k,'c'+f.k,f.lv,Math.round(f.xp*1.3)]);FOODV['c'+f.k]={heal:f.heal,hun:f.hun}}
function deepFish(L){const r=curReg&&curReg();for(const f of DEEPF){if(L<f.lv)continue;if(f.where&&!(r&&f.where.includes(r.id)))continue;if(f.night&&!(isNight()||S.dun))continue;if(Math.random()<f.p)return{k:f.k,xp:f.xp}}return null}
/* ---- dagger coatings, brewed at the cauldron (2D 226's recipes). They're used by the dagger's ultimate, which 3D doesn't have yet ---- */
for(const[k,n,v,d]of[['pot_poison','Poison potion',240,'Coats your off-hand dagger: every strike poisons.'],['pot_napalm','Napalm',420,'Coats your off-hand dagger: every strike sets the target burning.'],['pot_zap','Electricity in a bottle',640,'Coats your off-hand dagger: every strike sends lightning to nearby monsters.']])
  IT[k]={n,v:Math.round(v/3),eq:null,d:d+' Pin it in your bag for your dagger\'s ULT. (Ultimates are not in 3D yet.)'};
BREWR.push(RC('pot_poison',BREW,15,50,{shroom:3,bone:1}),RC('pot_napalm',BREW,35,90,{eeel:1,nuts:2}),RC('pot_zap',BREW,55,140,{sapphire:1,iron:2}));
BREWR.sort((a,b)=>a.lv-b.lv);
if(!IT.eeel)IT.eeel={n:'Raw ember eel',v:30,eq:null,d:'An eel from the hot waters around Ashfall. Brewers use it for napalm.'};
/* ---- the Dev Suite's content (assets/live/content and gather, 4 Dec) ---- */
IT.it_new_item_1={n:'Pizza',v:500,eq:null,d:'Pizza! Restores 6 hearts and fills you up, and gives you Strength for a minute.'};FOODV.it_new_item_1={heal:6,hun:100};
const FOODBUFF={it_new_item_1:['str',60]};
IT.it_new_item_2={n:'Cotton',v:50,eq:null,d:'Used for crafting a variety of things.'};
IT.it_cotton_seeds={n:'Cotton seeds',v:20,eq:null,d:'Plant on tilled soil (Farming 40), then water. Grows into cotton.'};
CROPS.it_new_item_2={n:'Cotton',seed:'it_cotton_seeds',lv:40,st:60,max:3,y:[3,6],xp:200};
SHOPS.gen.sell.push(['it_cotton_seeds',100,5]);
/* recipes: the Dev Suite's content recipes, and the anvil/bench recipes of its new gear (2D 114: XP = the base item's, or 6 a level) */
ANVILR.push(RC('eq_cu_ancient_helmet',SMITH,75,900,{eq_helm5:1,coin:100},1,3));
CRAFTR.push(RC('eq_cu_dark_wizard_s_hat',CRAFT,50,300,{shroom:100,ruby:10,it_new_item_2:25}),RC('eq_cu_mushroom_leggings',CRAFT,50,300,{it_new_item_2:35,ruby:15,shroom:250}),RC('eq_cu_mushroom_robe',CRAFT,50,300,{it_new_item_2:45,ruby:10,shroom:300}));
const STOVER=[RC('stew',COOK,15,60,{cshrimp:2,nuts:1}),RC('it_new_item_1',COOK,50,200,{wheat:15,cooked:10,cshroom:1})];
UPT=null;// the upgrade table reads the recipe lists
for(const b in upTable())if(IT[b]&&!/Upgrades at an anvil/.test(IT[b].d))IT[b].d=(IT[b].d||'').replace(/\s*$/,'')+' '+upLine(b);
{const _e=eat;eat=function(k){const had=cnt(k);_e.apply(this,arguments);if(FOODBUFF[k]&&cnt(k)<had){const[b,s]=FOODBUFF[k];S.buffs[b]=Math.max(S.buffs[b]||0,s);say('You eat the '+nm(k).toLowerCase()+'. Strength for '+s+' s!')}}}
if(window.SQ3D_TEST)window.__sqc={deepFish,STOVER,eat:k=>eat(k),CROPS,IT,BREWR,CRAFTR,ANVILR,COOKS,FOODV};

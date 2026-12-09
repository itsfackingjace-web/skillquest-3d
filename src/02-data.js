/* ===== 02 data: skills, items, gathering tiers, recipes, shops, quests (numbers from SkillQuest) ===== */
const SKN=['Attack','Woodcutting','Mining','Foraging','Cooking','Firemaking','Crafting','Tactics','Defence','Fishing','Smithing','Farming','Archery','Magic','Brewing','Merchant'];
const SKC=['#e04040','#48c048','#90a8d0','#e060a0','#f0a840','#f87830','#a880e0','#c8b890','#7090c0','#40a8d8','#a0a0b0','#88b838','#58a058','#9060e0','#60c0a0','#e8b830'];
const AB=['ATK','WC','MIN','FOR','COOK','FM','CRAFT','TAC','DEF','FISH','SMITH','FARM','ARCH','MAGIC','BREW','MERCH'];
const [ATK,WC,MIN,FOR,COOK,FM,CRAFT,TAC,DEF,FISH,SMITH,FARM,ARCH,MAG,BREW,MERCH]=SKN.map((_,i)=>i);
const XT=[0];(()=>{let a=0;for(let l=1;l<99;l++){a+=Math.floor(l+300*Math.pow(2,l/7));XT.push(Math.floor(a/4))}})();
const lvOfXp=x=>{let l=1;while(l<99&&x>=XT[l])l++;return l};

/* items: names, descriptions and shop values come from SkillQuest (SQITEMS); a few are filled in here */
const IT={};for(const k in SQITEMS){const s=SQITEMS[k];IT[k]={n:s.n||k,d:s.d||'',v:s.v||1,eq:s.eq||null}}
IT.coin.n='Ancient coin';
Object.assign(IT,{eq_sword5:{n:'Crystal blade',d:'Damage 5 per hit · +15% critical hit chance. LEGENDARY. A blade of living crystal from the depths of the Slime Caverns. Hits harder than steel.',v:500,eq:{slot:'main',kind:'sword',tier:5}},
  x3_royaljelly:{n:'Royal jelly',d:"Wobbly jelly from the Slime King's crown. Only he drops it. Sells well.",v:80},x3_lordbone:{n:"Lord's bone",d:'A heavy, glowing bone from the Bone Lord. Sells well.',v:100},
  x3_tidepearl:{n:'Tide pearl',d:'A glowing pearl from the Tidekeeper. Only it drops them. Sells well.',v:120},x3_alphafang:{n:'Alpha fang',d:'A huge fang from the Frostfang Alpha. Sells well.',v:90},x3_matristing:{n:"Matriarch's stinger",d:'The Sandclaw Matriarch\'s stinger. Sells well.',v:110}});
if(IT.eq_bow3)IT.eq_bow3.eq=Object.assign({slot:'off',kind:'bow',tier:3},IT.eq_bow3.eq||{});
const SWD={1:2,2:3,3:4,4:5,5:6,6:7,7:8},SWREQ={6:30,7:40},TPOW={0:.6,1:1,2:1.25,3:1.5,4:1.75,6:2.25,7:2.5};
const ARMREQ={2:10,3:20,4:30,5:40},TOOLREQ={6:30,7:45};
const BOWD={eq_bow1:3,eq_bow2:4,eq_bow3:6},BOWR={eq_bow1:11,eq_bow2:15,eq_bow3:18};
const WAND={eq_wfire:{d:3,m:1,el:'fire',lv:1,c:0xff8030},eq_wice:{d:3,m:1,el:'ice',lv:10,c:0x80d8ff},eq_wstorm:{d:4,m:2,el:'storm',lv:20,c:0xfff070}};
const ARROWS=[['adarrow',3],['mitharrow',2],['iarrow',1],['arrow',0]];
const FOODV={};for(const[k,heal,hun]of[['cooked',2,60],['cshrimp',1,30],['ctrout',2,45],['csalmon',3,60],['cswordfish',4,80],['crainbow',5,90],['bread',2,55],['rcarrot',1,40],['pie',4,90],['cshroom',2,35],['rnuts',1,35],['stew',5,90],['honey',2,50],['meat',0,20],['berry',0,18],['nuts',0,16],['carrot',0,15],['shroom',0,10],['cfruit',1,22],['pot_heal',6,0]])FOODV[k]={heal,hun};
const POTS={pot_str:{b:'str',s:120,n:'+2 melee damage'},pot_swift:{b:'swift',s:120,n:'run without extra hunger, a little faster'},pot_iron:{b:'iron',s:120,n:'+15% block chance'}};

/* gathering nodes (levels, toughness, logs/ores per node, XP) */
const NK={
  tree:{sk:WC,lv:1,tough:3,hp:3,item:'wood',xp:28,tool:'axe',tl:0,n:'Tree',re:30},
  pine:{sk:WC,lv:1,tough:3,hp:3,item:'wood',xp:28,tool:'axe',tl:0,n:'Pine tree',re:30},
  oak:{sk:WC,lv:15,tough:6,hp:6,item:'oaklog',xp:60,tool:'axe',tl:1,n:'Oak tree',re:45},
  willow:{sk:WC,lv:30,tough:9.5,hp:8,item:'willowlog',xp:100,tool:'axe',tl:1,n:'Willow tree',re:60},
  maple:{sk:WC,lv:45,tough:14,hp:10,item:'maplelog',xp:160,tool:'axe',tl:2,n:'Maple tree',re:80},
  void:{sk:WC,lv:75,tough:30,hp:14,item:'voidlog',xp:400,tool:'axe',tl:7,n:'Void tree',re:140},
  yew:{sk:WC,lv:60,tough:20,hp:14,item:'yewlog',xp:250,tool:'axe',tl:3,n:'Yew tree',re:110},
  rock:{sk:MIN,lv:1,tough:3,hp:4,item:'stone',xp:25,tool:'pick',tl:1,n:'Rock',re:20},
  boulder:{sk:MIN,lv:1,tough:3,mult:4,sledge:1,hp:10,item:'stone',xp:25,tool:'pick',tl:1,n:'Boulder',re:60},
  ore:{sk:MIN,lv:5,tough:6,hp:5,item:'iron',xp:60,tool:'pick',tl:2,n:'Iron vein',re:30,gem:'ore'},
  gold:{sk:MIN,lv:30,tough:9.5,hp:8,item:'goldore',xp:100,tool:'pick',tl:2,n:'Gold vein',re:50,gem:'gold'},
  mith:{sk:MIN,lv:45,tough:14,hp:10,item:'mithore',xp:160,tool:'pick',tl:3,n:'Mithril vein',re:70,gem:'mith'},
  adam:{sk:MIN,lv:60,tough:20,hp:14,item:'adamore',xp:250,tool:'pick',tl:3,n:'Adamant vein',re:100,gem:'adam'},
  obi:{sk:MIN,lv:5,tough:6,mult:4,sledge:1,hp:12,item:'iron',xp:60,tool:'pick',tl:1,n:'Iron boulder',re:90,gem:'ore'},
  obg:{sk:MIN,lv:30,tough:9.5,mult:4,sledge:1,hp:14,item:'goldore',xp:100,tool:'pick',tl:1,n:'Gold boulder',re:120,gem:'gold'},
  obm:{sk:MIN,lv:45,tough:14,mult:4,sledge:1,hp:16,item:'mithore',xp:160,tool:'pick',tl:1,n:'Mithril boulder',re:150,gem:'mith'},
  oba:{sk:MIN,lv:60,tough:20,mult:4,sledge:1,hp:18,item:'adamore',xp:250,tool:'pick',tl:1,n:'Adamant boulder',re:180,gem:'adam'},
  bush:{sk:FOR,lv:1,tough:1,hp:2,item:'berry',xp:14,n:'Berry bush',re:25,rare:['honey',80,20]},
  nutbush:{sk:FOR,lv:10,tough:1.5,hp:2,item:'nuts',xp:22,n:'Hazel bush',re:35},
  cactus:{sk:FOR,lv:5,tough:1.5,hp:2,item:'cfruit',xp:18,n:'Cactus',re:35},
  shroom:{sk:FOR,lv:1,tough:1,hp:1,item:'shroom',xp:16,n:'Mushrooms',re:40}};
const GEMW={ore:[60,30,10,0],gold:[45,30,20,5],mith:[35,30,25,10],adam:[25,30,30,15]},GEMK=['sapphire','emerald','ruby','diamond'];
const FISHT=[{k:'shrimp',lv:1,xp:15},{k:'trout',lv:10,xp:40},{k:'salmon',lv:20,xp:70},{k:'swordfish',lv:35,xp:110}];
const COOKS=[['meat','cooked',1,30],['shrimp','cshrimp',1,30],['shroom','cshroom',5,35],['nuts','rnuts',3,25],['wheat','bread',5,40],['carrot','rcarrot',8,50],['trout','ctrout',10,70],['pumpkin','pie',15,110],['salmon','csalmon',20,90],['rainbow','crainbow',25,180],['swordfish','cswordfish',35,140]];
/* campfire logs (2D section 228): [log, Firemaking level, XP, burn-time multiplier]; tier logs give 3 x their per-log XP */
const LOGFM=[['wood',1,40,1],['oaklog',15,135,1.4],['willowlog',30,225,1.8],['maplelog',45,330,2.2],['yewlog',60,495,2.6]];
const CROPS={wheat:{n:'Wheat',seed:'wheatseed',lv:1,st:40,max:3,y:[2,3],xp:30},carrot:{n:'Carrot',seed:'carrotseed',lv:5,st:55,max:3,y:[2,3],xp:45},pumpkin:{n:'Pumpkin',seed:'pumpkinseed',lv:15,st:70,max:4,y:[1,2],xp:90}};

/* recipes: [key, makes, skill, level, xp, cost{}, count] */
const RC=(k,sk,lv,xp,c,n=1,t)=>({k,sk,lv,xp,c,n,t});
const CRAFTR=[
  RC('eq_axe1',CRAFT,1,40,{wood:3}),RC('eq_pick1',CRAFT,1,40,{wood:4}),RC('eq_sword1',CRAFT,1,40,{wood:3}),
  RC('bowl',CRAFT,1,25,{wood:2}),RC('eq_hoe',CRAFT,1,40,{wood:3,stone:2}),RC('eq_can',CRAFT,1,40,{wood:2,stone:3}),
  RC('eq_rod',CRAFT,3,40,{wood:4,iron:1}),RC('jam',CRAFT,3,35,{berry:3,wood:1}),
  RC('eq_axe2',CRAFT,5,80,{wood:2,stone:3}),RC('eq_pick2',CRAFT,5,80,{wood:2,stone:3}),RC('eq_sword2',CRAFT,5,80,{wood:1,stone:2}),RC('brick',CRAFT,5,45,{stone:2}),
  RC('statue',CRAFT,10,110,{stone:6,wood:2}),RC('eq_rhelm',CRAFT,10,60,{pelt:2,wood:1}),RC('eq_rlegs',CRAFT,12,80,{pelt:3,wood:1}),
  RC('eq_sword3',CRAFT,15,150,{wood:2,iron:2}),RC('nails',CRAFT,15,90,{iron:1,wood:1}),RC('eq_rbody',CRAFT,15,110,{pelt:4,wood:2}),
  RC('lantern',CRAFT,20,180,{iron:2,wood:2}),];
/* smelting and anvil recipes: SkillQuest's own (its SM list), with its Material XP and seconds */
const SMELTR=[RC('ibar',SMITH,1,20,{iron:1,wood:1},1,1),RC('sbar',SMITH,20,45,{iron:2,stone:2,wood:1},1,2.2),RC('gbar',SMITH,30,70,{goldore:1,wood:1},1,1.2),RC('mbar',SMITH,45,110,{mithore:1,wood:2},1,1.6),RC('abar',SMITH,60,170,{adamore:2,wood:2},1,1.6)];
const ANVILR=[RC('idag',SMITH,1,30,{ibar:1},1,0.6),
  RC('sdag',SMITH,20,65,{sbar:1},1,0.8),
  RC('eq_helm2',SMITH,5,60,{ibar:2},1,1.2),
  RC('eq_legs2',SMITH,9,90,{ibar:3},1,1.8),
  RC('eq_body2',SMITH,12,120,{ibar:4},1,2.4),
  RC('eq_helm3',SMITH,22,130,{sbar:2},1,1.6),
  RC('eq_legs3',SMITH,25,195,{sbar:3},1,2.4),
  RC('eq_body3',SMITH,30,260,{sbar:4},1,3.2),
  RC('eq_sword6',SMITH,50,220,{mbar:2},1,1.8),
  RC('eq_helm4',SMITH,50,220,{mbar:2},1,1.8),
  RC('eq_legs4',SMITH,53,330,{mbar:3},1,2.7),
  RC('eq_body4',SMITH,56,440,{mbar:4},1,3.6),
  RC('eq_sword7',SMITH,65,340,{abar:2},1,2),
  RC('eq_helm5',SMITH,65,340,{abar:2},1,2),
  RC('eq_legs5',SMITH,68,510,{abar:3},1,3),
  RC('eq_body5',SMITH,72,680,{abar:4},1,4),
  RC('eq_axe3',SMITH,5,65,{ibar:2,wood:1},1,1.4),
  RC('eq_pick3',SMITH,5,65,{ibar:2,wood:1},1,1.4),
  RC('eq_axe4',SMITH,25,135,{sbar:2,wood:1},1,1.8),
  RC('eq_pick4',SMITH,25,135,{sbar:2,wood:1},1,1.8),
  RC('eq_axe6',SMITH,52,225,{mbar:2,wood:1},1,2),
  RC('eq_pick6',SMITH,52,225,{mbar:2,wood:1},1,2),
  RC('eq_axe7',SMITH,67,345,{abar:2,wood:1},1,2.2),
  RC('eq_pick7',SMITH,67,345,{abar:2,wood:1},1,2.2),
  RC('arrow',SMITH,1,10,{wood:1,stone:1},10,0.4),
  RC('eq_bow1',SMITH,1,25,{wood:5},1,1),
  RC('iarrow',SMITH,15,40,{ibar:1,wood:2},10,1),
  RC('eq_bow2',SMITH,20,110,{wood:10,ibar:2},1,3.2),
  RC('mitharrow',SMITH,40,140,{mbar:1,maplelog:2},15,1.5),
  RC('adarrow',SMITH,55,220,{abar:1,yewlog:2},15,1.6)];
const BREWR=[RC('pot_heal',BREW,1,25,{berry:4,shroom:1}),RC('pot_str',BREW,10,40,{bone:1,nuts:2}),RC('pot_swift',BREW,20,55,{cfruit:2,carrot:1}),RC('pot_iron',BREW,30,70,{iron:1,shroom:2})];

/* shops: [item, price] lists; every shop buys at the SkillQuest sell price (some pay a bonus for their trade) */
const SHOPS={
  gen:{n:'General Store',who:'Shopkeeper',sell:[['berry',2],['cooked',14],['bait',1],['wheatseed',5],['carrotseed',10],['pumpkinseed',25],['eq_rod',20],['eq_hoe',15],['eq_can',15],['arrow',2]],buy:1},
  smith:{n:'Blacksmith',who:'Blacksmith',sell:[['eq_axe1',8],['eq_pick1',8],['eq_sword1',8],['eq_axe2',30],['eq_pick2',30],['eq_sword2',30],['eq_axe3',90],['eq_pick3',90],['eq_sword3',90],['eq_helm1',20],['eq_legs1',28],['eq_body1',35],['eq_helm2',60],['eq_legs2',90],['eq_body2',110]],buy:1,bonus:{iron:1.25,stone:1.33,ibar:1.2,sbar:1.2,goldore:1.2,mithore:1.2,adamore:1.2,gbar:1.2,mbar:1.2,abar:1.2}},
  emporium:{n:"Marlo's Emporium",who:'Marlo',sell:[['eq_wfire',150],['eq_wice',250],['eq_wstorm',400],['eq_mhelm',80],['eq_mbody',160],['eq_mlegs',120],['pot_heal',90]],buy:0},
  tackle:{n:'Tackle Shop',who:'Gil',sell:[['eq_rod',18],['bait',1]],buy:1,bonus:{shrimp:1.3,trout:1.3,salmon:1.3,swordfish:1.3,rainbow:1.3,cshrimp:1.2,ctrout:1.2,csalmon:1.2,cswordfish:1.2}},
  inn:{n:"The Gull's Rest",who:'Rosa',sell:[['stew',20],['bread',16]],buy:0},
  forge:{n:'Saltmere Forge',who:'Brann',sell:[['eq_axe4',150],['eq_pick4',150],['eq_sword4',180],['eq_helm3',150],['eq_legs3',200],['eq_body3',260]],buy:1,bonus:{iron:1.25,ibar:1.25,sbar:1.25}},
  fh_pine:{n:'Pine & Plank',who:'Bram',sell:[['eq_axe2',30],['eq_axe3',90]],buy:1,bonus:{wood:1.5,oaklog:1.3,willowlog:1.3,maplelog:1.3,yewlog:1.3}},
  fh_lodge:{n:'Ember Lodge',who:'Elowen',sell:[['stew',22],['cooked',16]],buy:0},
  fh_work:{n:'Northwind Workshop',who:'Nessa',sell:[['eq_pick2',30],['eq_pick3',90],['eq_hoe',15],['eq_can',15]],buy:1},
  fh_ranger:{n:"Ranger's Cabin",who:'Torren',sell:[['eq_bow1',25],['eq_bow2',120],['arrow',2],['iarrow',5],['eq_rhelm',60],['eq_rbody',100],['eq_rlegs',80]],buy:1,bonus:{pelt:1.5}},
  dh_market:{n:'Sandstone Market',who:'Zahra',sell:[['berry',2],['cfruit',8],['pumpkinseed',25],['eq_rod',20]],buy:1,bonus:{cfruit:1.3,bone:1.5}},
  dh_forge:{n:'Copper Sun Forge',who:'Kellan',sell:[['eq_sword3',90],['eq_helm2',60],['eq_body2',110],['eq_legs2',90]],buy:1},
  dh_rest:{n:'Oasis Rest',who:'Mira',sell:[['stew',22],['bread',16]],buy:0},
  dh_hall:{n:"Excavator's Hall",who:'Doran',sell:[['eq_pick2',30],['eq_pick3',90],['eq_pick4',160]],buy:1,bonus:{goldore:1.3,mithore:1.3,adamore:1.3,sapphire:1.1,emerald:1.1,ruby:1.1,diamond:1.1}},
  tw_tackle:{n:'Silverhook Tackle',who:'Corin',sell:[['eq_rod',18],['bait',1]],buy:1,bonus:{shrimp:1.3,trout:1.3,salmon:1.3,swordfish:1.3,rainbow:1.3}},
  tw_kitchen:{n:'Seabreeze Kitchen',who:'Luma',sell:[['stew',20],['ctrout',18]],buy:0},
  tw_post:{n:'Driftwood Trading Post',who:'Fen',sell:[['berry',2],['bait',1],['arrow',2]],buy:1},
  trader:{n:'Desert Trader',who:'Desert trader',sell:[['pot_heal',100]],buy:1,bonus:{pelt:1.8,bone:2}}};

/* lines for people (written for 9-year-olds, like SkillQuest) */
const LINES={
  elder:['Welcome to Hollow Village! I am Elder Rowan.'],chess:['Care for a game? Beat me and I will pay you.'],cardsharp:['Pull up a crate! Every monster, tree and boss out there drops a card, if you\'re lucky.','Found a shiny yet? One card in fifty sparkles.'],
  banker:['Welcome to the bank! I\'m Penny. Hollow\'s homes are safe with me.'],gallery:['Welcome to the Patron Art Gallery!'],harbor:['Ahoy! A sailboat is 250 gold. Face the water and set sail!'],
  sera:['Mind the charts, they\'re older than me.','Have a look through the telescope.'],hermit:['You found me! Not many come this far.'],
  bea:['My crops love water. Try the plots by my farm!','Seeds come from the general store.'],finn:['The forest east of here has oak trees. You need Woodcutting 15.'],
  marina:['Saltmere has the best fish on the island!'],tom:['Back in my day we fished with our hands.'],pip:['Have you seen the boats? So many boats!'],nell:["Brann's forge makes steel. Strong stuff!"],
  pipkin:['Brr! Keep a fire going at night up here.'],tavi:['Skeletons wander the dunes at night. Watch out!'],ollo:['The lighthouse keeps the ships safe.']};

/* main quest line (SkillQuest's first chapter, in order) */
const QUESTS=[
  {n:'Firewood',d:'The village is running low on firewood. Bring the Elder 10 wood.',type:'give',item:'wood',amt:10,r:{g:30,xp:[WC,150]}},
  {n:'Slime Trouble',d:'Slimes creep toward the village at night. Defeat 5 of them.',type:'kill',item:'slime',amt:5,r:{g:50,it:'eq_helm1'}},
  {n:'Hearth & Home',d:'Show you can feed yourself. Cook 3 meat at a campfire.',type:'cook',item:'cooked',amt:3,r:{g:40,xp:[COOK,200]}},
  {n:'Opening Moves',d:'Grandmaster Orla sits at the chess table in the village square. Beat her once on any difficulty.',type:'chess',amt:1,r:{g:100,xp:[TAC,300]}},
  {n:'Stone Mason',d:'The well needs repairs. Bring 15 stone.',type:'give',item:'stone',amt:15,r:{g:60,xp:[MIN,250]}},
  {n:'Gone Fishing',d:'The Elder craves seafood. Buy a rod at the general store, then bring him 5 cooked shrimp.',type:'give',item:'cshrimp',amt:5,r:{g:60,xp:[FISH,300]}},
  {n:'The Road East',d:'Take the road and bridge east to the port of Saltmere and greet Captain Ida at the harbor.',type:'talk',item:'ida',amt:1,r:{g:100,xp:[FISH,300]}},
  {n:'Night Watch',d:'Keep this quest from dusk until dawn and see one whole night through without fainting.',type:'night',amt:1,r:{g:80,it:'eq_body1'}},
  {n:'Iron Will',d:'The blacksmith needs ore. Bring 5 iron ore.',type:'give',item:'iron',amt:5,r:{g:150,xp:[CRAFT,500]}},
  {n:'Forged in Fire',d:"Smelt iron ore at the blacksmith's furnace and bring the Elder 3 iron bars.",type:'give',item:'ibar',amt:3,r:{g:120,xp:[SMITH,400]}},
  {n:'Slime Slayer',d:'Thin out the slime hordes for good. Defeat 25 slimes.',type:'kill',item:'slime',amt:25,r:{g:200,it:'eq_legs2'}},
  {n:'Into the Cold',d:'Travel to the snowy north and bring the Elder 3 wolf pelts. Wolves hunt at night.',type:'give',item:'pelt',amt:3,r:{g:150,xp:[ATK,400]}},
  {n:'Northern Supplies',d:'Frosthollow is building a longhouse. Bring 8 oak logs (Woodcutting 15).',type:'give',item:'oaklog',amt:8,r:{g:220,xp:[WC,600]}},
  {n:"The Ranger's Warning",d:"Torren's rangers need warm hoods. Bring 4 wolf pelts.",type:'give',item:'pelt',amt:4,r:{g:240,xp:[ATK,650]}},
  {n:'Bone Collector',d:'Skeletons roam the southern desert at night. Bring the Elder 5 bones.',type:'give',item:'bone',amt:5,r:{g:150,xp:[DEF,400]}},
  {n:'The Slime King',d:'A great slime rules the Slime Caverns in the snowy northern mountains. Find the cave, go down three floors and defeat it.',type:'boss',item:'slimeking',amt:1,r:{g:300,xp:[TAC,800]}},
  {n:'Green Thumb',d:'Get a hoe and seeds from the general store, then grow and harvest 5 crops at the farm plots.',type:'harvest',amt:5,r:{g:120,xp:[FARM,500]}},
  {n:'Desert Provisions',d:'Travelers heading to Dusthaven need provisions. Bring 5 bread (bake wheat at a campfire).',type:'give',item:'bread',amt:5,r:{g:200,xp:[COOK,550]}},
  {n:'Across the Western Sea',d:"Tidewatch's feast day is coming. Bring 4 cooked salmon (Fishing 20, Cooking 20).",type:'give',item:'csalmon',amt:4,r:{g:260,xp:[FISH,700]}},
  {n:'Good Neighbor',d:'Townsfolk in Hollow Village and Saltmere each have a small request every day. Talk to them and complete 5 requests.',type:'jobs',amt:5,r:{g:200,xp:[FOR,600]}},
  {n:'Steel Yourself',d:'Brann at the Saltmere forge sells steel tools, or smith your own. Get any steel tool.',type:'steel',amt:1,r:{g:300,xp:[SMITH,800]}},
  {n:'The Bone Lord',d:'A tomb lies buried in the southern desert. Find the Sunken Tomb and defeat the Bone Lord on its third floor. (Bring arrows and food!)',type:'boss',item:'bonelord',amt:1,r:{g:400,xp:[ARCH,1200]}},
  {n:'Castaway',d:'Buy a sailboat from Captain Ida in Saltmere, then sail west and find the hermit who lives alone on an island.',type:'hermit',amt:1,r:{g:300,xp:[FISH,1500]}},
  {n:'Three Villages, One Island',d:'Hollow Island is growing. Complete the quest lines of Frosthollow (north), Dusthaven (south) and Tidewatch (west).',type:'village',amt:3,r:{g:750,xp:[TAC,1800]},fin:"You've become a friend to every corner of this island."},
  {n:'Beyond the Horizon',d:'Sera in Tidewatch charts the sea lanes. Take on her voyages, chart the Western Route and sail to Briarwood Isle.',type:'visit',item:'briarwood',amt:1,r:{g:400,xp:[FISH,1500]},fin:'Briarwood! I remember those oaks from when I was young. The world is bigger than Hollow, isn\'t it?'},
  {n:"Thornbrook's Troubles",d:'The people of Thornbrook on Briarwood Isle need help. Complete their quest line (Hazel, Wren and Old Moss).',type:'vline',item:'briarwood',amt:1,r:{g:900,xp:[TAC,2500]},fin:'Thornbrook sent a letter. They call you a friend of the forest.'},
  {n:'Fire Beneath the Mountain',d:'Emberwatch on the Ashfall Coast lives in the shadow of a volcano. Complete their quest line (Brann, Kesh and Old Pell).',type:'vline',item:'ashfall',amt:1,r:{g:1400,xp:[TAC,3500]},fin:'The Emberlord, beaten! Even the old smiths of Saltmere are talking about you.'},
  {n:'Grandmaster',d:'Become a true master of many skills. Reach total level 150.',type:'total',amt:150,r:{g:1500,xp:[TAC,4000]}}];

/* the round-one quest order, for moving old saves onto the new list by name */
const QOLD1=['Firewood','Slime Trouble','Hearth & Home','Stone Mason','Gone Fishing','The Road East','Night Watch','Iron Will','Forged in Fire','Slime Slayer','Into the Cold','Northern Supplies',"The Ranger's Warning",'Bone Collector','Green Thumb','Desert Provisions','Across the Western Sea','Steel Yourself','Grandmaster'];

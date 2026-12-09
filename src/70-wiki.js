/* 70. The wiki and patch notes (2D sections 075, 080, 255 and 286; the 3D audit, 8 Dec).
   Menu > Wiki opens a full-screen wiki with 2D's sections down the left (Home, Getting started, Skills, Items, Making things, Monsters,
   World, Quests, Together, What's new) and a search box. Every page is built from 3D's own game data as it runs, so it always matches
   the game: items (how to get each one and what it's used in, gear stats, value), skills (what trains them at each level, their perks,
   your level and XP), recipes, shops with today's stock, monsters and their drops, dungeons, bosses, islands, townsfolk, quests and
   the controls as you've set them. What's new is 3D's own patch notes (2D's are about 2D). The Menu marks the wiki "new" until you've
   read the latest notes (localStorage sq3d_seenv). */
const PATCH3=[
 {v:'3d-2026.12.08-3',d:'Dec 8, 2026',t:'Vessa, eating, campfires, sharks, the map and this wiki',n:[
  'Vessa has a potion stall in Emberwatch on the Ashfall Coast. She sells 2D\'s seven potions at 2D\'s prices, and buys the potions you brew for 1.5 times their usual value.',
  'EAT picks your food the way 2D does: a food pinned with ★ EAT FIRST goes first; otherwise the smallest food that heals what you\'re missing, and at full health the food that heals least. Potions and buff meals stay in the bag. Full health and full food: "You\'re full."',
  'Gluttony: at Cooking 99 you eat on your own at half health or less. Options has an on/off button.',
  'Campfires: pin a log with 🔥 BURN FIRST to build fires from it. Next to your own fire, F lets you feed it one log at a time for more time and XP (up to 30 minutes of burn). A fire fed a better log burns in that log\'s colours.',
  'A doubled harvest or a bonus item when making things now gives XP for the extra items too.',
  'DEPOSIT BAG on your home\'s chests puts your whole bag in at once (your cards stay in your binder).',
  'Sharks cruise the Shattered Expanse. They leave you alone until you\'re down to half your hearts, then they come for you on the water. HIT them from the shore or your boat for gold, Fishing XP and Attack XP.',
  'The world map shows your home, and while a world boss is out, the boss and its lair.',
  'The wiki (Menu > Wiki), with these patch notes.']},
 {v:'3d-2026.12.08-2',d:'Dec 8, 2026',t:'Weather, achievements, daily challenges and controllers',n:[
  'Weather: rain showers that water your crops, snow in the north, heat haze in the desert, and gulls over Saltmere.',
  'Achievements (Menu > Achievements), with your 2D achievements and collection log carried over.',
  'Daily challenges at the top of the Quests screen, and skill tomes you can READ from the bag.',
  'Shops have 2D\'s daily stock: 8 raw materials, 2 tools or pieces of gear, 20 of everything else and 200 bait, restocking each morning.',
  'Controller support, and Options > Controls to change any key or controller button.',
  'Training dummies give Attack XP when you hit them, up to Attack 30.',
  'Imported characters keep their island bosses, pinned food and log, dagger potion, ultimate, guild and guild cape. The guild cape shows on your back and your boat\'s sail.']},
 {v:'3d-2026.12.08-1',d:'Dec 8, 2026',t:'Chat, first person and the world boss card',n:[
  'Chat (Enter, or Menu > Chat).',
  'First person has a crosshair and shows your arm and what you\'re holding. Camera, Options and Report a bug moved into the menu.',
  'Sword slashes with a whoosh, a new axe chop, fishing, bow and wand poses in first person, and the off-hand dagger.',
  'The third-person camera follows from behind you.',
  'When a world boss appears, your quest box becomes its card with TRACK and DON\'T TRACK. The big health bar shows only at its lair.']},
 {v:'3d-2026.12.07',d:'Dec 7, 2026',t:'Emotes and animations',n:[
  'All 11 of 2D\'s emotes (J, or Menu > Emotes).',
  'Animations for lighting fires, cooking, smithing, crafting, brewing, fishing, farming and foraging, and the dodge roll (Z).']},
 {v:'3d-2026.12.05',d:'Dec 5, 2026',t:'Checked against 2D, music and bosses\' attacks',n:[
  'Every skill measured against 2D and matched: speeds, XP and chances.',
  '2D\'s soundtrack, all 18 songs.',
  'The guided start for new characters, and the BUG box.',
  'Dungeon bosses and monsters fight with 2D\'s own attacks, with markers on the ground before an attack lands.',
  'Backyards and courtyards to farm and decorate, berry planters, named chests.',
  'Drag cards in Drop Card.']},
 {v:'3d-2026.12.04',d:'Dec 4, 2026',t:'The islands open up',n:[
  'Building interiors, houses and castles you can build and decorate.',
  'Island bosses behind each outer island\'s sealed door, world bosses and meteor strikes.',
  'Chess with Grandmaster Orla, Drop Card with all of 2D\'s cards, every pet, every piece of gear, capes and dyes, ultimates.',
  'Deep Veins, Ironcrest\'s caves, Outlaw Country and A Woodcutter\'s Tale.']}];
const WK3={el:null,open:false,tab:'start',q:'',pg:null,hist:[]};
const wkSeen3=()=>{try{return localStorage.getItem('sq3d_seenv')||''}catch(e){return''}},wkNew3=()=>wkSeen3()!==PATCH3[0].v;
const WKSECT3=[{k:'home',n:'Home',i:'🏠',t:[['start','Home']]},{k:'begin',n:'Getting started',i:'🧭',t:[['guides','Guides'],['controls','Controls']]},
 {k:'skills',n:'Skills',i:'⭐',t:[['skills','Skills'],['xp','XP table']]},{k:'items',n:'Items',i:'🎒',t:[['items','Items'],['shops','Shops']]},
 {k:'make',n:'Making things',i:'🔨',t:[['craft','Crafting and smithing'],['cook','Cooking'],['brew','Brewing']]},
 {k:'fight',n:'Monsters',i:'👾',t:[['mobs','Monsters'],['bosses','Bosses'],['dungeons','Dungeons'],['pets','Pets']]},
 {k:'world',n:'World',i:'🗺️',t:[['world','Islands and towns'],['npcs','Townsfolk']]},{k:'quests',n:'Quests',i:'📜',t:[['quests','Quests'],['ach','Achievements']]},
 {k:'together',n:'Together',i:'🤝',t:[['social','Playing together']]},{k:'news',n:"What's new",i:'📰',t:[['patch','Patch notes']]}];
const WKSKD=['Fight up close with swords. Train it on monsters.','Chop trees with an axe.','Mine rocks with a pickaxe.','Pick berries, mushrooms, nuts and more.','Cook raw food at a campfire.','Build and feed campfires.','Make tools, gear and furniture at the workbench.','Fighting skill: earned alongside every kind of fighting.','Take hits and block them. You earn it when monsters hurt you.','Catch fish with a rod and bait.','Smelt bars at the furnace and forge gear at the anvil.','Plant, water and harvest crops.','Fight from range with a bow.','Fight with wands and spells.','Brew potions at a cauldron.','Sell on the World Market (comes with multiplayer).'];
const wkE=s=>esc(String(s==null?'':s)),wkN=v=>(Math.round((+v||0)*10)/10).toLocaleString('en-US');
const wkL=(k,lab)=>'<a data-wk3="item:'+wkE(k)+'">'+(IT[k]?'<img src="'+icon(k)+'">':'')+wkE(lab||nm(k))+'</a>';
const wkCard=(t,h)=>'<div class="wc">'+(t?'<b>'+t+'</b>':'')+h+'</div>';
const wkTbl=(head,rows)=>'<table class="wt"><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table>';
const wkCost=c=>Object.entries(c||{}).map(([k,n])=>n+' × '+wkL(k)).join(', ');
const wkRecipes=()=>[...CRAFTR.map(r=>[r,'Workbench']),...SMELTR.map(r=>[r,'Furnace']),...ANVILR.map(r=>[r,'Anvil']),...BREWR.map(r=>[r,'Cauldron'])].filter(([r])=>r&&r.k);
/* ---------- what each item comes from and goes into ---------- */
function wkSources(k){const out=[];try{
  for(const[r,st]of wkRecipes())if(r.k===k)out.push('Made at the '+st.toLowerCase()+' ('+SKN[r.sk]+' '+r.lv+'): '+wkCost(r.c)+(r.n>1?' → '+r.n:''));
  for(const c of COOKS)if(c[1]===k)out.push('Cooked from '+wkL(c[0])+' at a campfire (Cooking '+c[2]+')');
  for(const id in NK){const n=NK[id];if(n.item===k)out.push(n.n+' ('+SKN[n.sk]+' '+n.lv+')')}
  for(const f of FISHT)if(f.k===k)out.push('Fishing ('+f.lv+'), Hollow Island\'s waters');
  for(const isl in RFISH)for(const f of RFISH[isl])if(f[0]===k)out.push('Fishing ('+f[2]+') around '+((REG[isl]&&REG[isl].n)||isl));
  for(const c in CROPS){const C=CROPS[c];if(c===k||C.crop===k)out.push('Grown from '+wkL(C.seed)+' (Farming '+C.lv+')')}
  for(const id in MOBDEF){const m=MOBDEF[id];for(const d of m.drop||[])if(d[0]===k)out.push('Dropped by '+wkE(m.n)+' ('+Math.round(d[1]*1000)/10+'%)')}
  for(const s in SHOPS){const S0=SHOPS[s];for(const r of S0.sell||[])if(r[0]===k)out.push('Sold by '+wkE(S0.who||S0.n)+(S0.n?' ('+wkE(S0.n)+')':'')+' for '+r[1].toLocaleString()+' gold')}
  for(const q of QUESTS)if(q.r&&q.r.it===k)out.push('Reward for the quest '+wkE(q.n));
  if(PETSRC&&/^pet_/.test(k)&&PETSRC[k.slice(4)])out.push('Found from '+wkE(PETSRC[k.slice(4)]))}catch(e){}return out}
function wkUses(k){const out=[];try{
  for(const[r,st]of wkRecipes())if(r.c&&r.c[k])out.push(r.c[k]+' to make '+wkL(r.k)+' ('+st+', '+SKN[r.sk]+' '+r.lv+')');
  for(const c of COOKS)if(c[0]===k)out.push('Cook it into '+wkL(c[1])+' (Cooking '+c[2]+')');
  const lf=LOGFM.find(r=>r[0]===k);if(lf)out.push('Campfires (Firemaking '+lf[1]+'): '+lf[2]+' XP to build, and feeding a fire');
  for(const c in CROPS)if(CROPS[c].seed===k)out.push('Plant it to grow '+wkE(CROPS[c].n)+' (Farming '+CROPS[c].lv+')');
  for(const q of QUESTS)if(q.type==='give'&&q.item===k)out.push('The quest '+wkE(q.n)+' wants '+q.amt);
  if(FOODV[k])out.push('Food: heals '+FOODV[k].heal+' and fills '+FOODV[k].hun+'% food');if(POTS[k])out.push('Potion: '+wkE(POTS[k].n))}catch(e){}return out}
function wkGroup(k){const it=IT[k]||{},e=it.eq;if(/^pet_/.test(k))return'Pets';if(typeof isCardKey==='function'&&isCardKey(k)||/^dc_/.test(k))return'Drop Card';if(POTS[k]||k==='pot_heal'||/^pot_/.test(k))return'Potions';if(FOODV[k])return'Food';
  if(e){const s=e.slot||'';if(s==='main'||e.kind==='bow'||e.kind==='wand'||e.kind==='sword')return'Weapons';if(/helm|body|legs|cape/.test(s))return'Armour';if(e.kind==='jewel')return'Rings and amulets';if(e.kind==='dagger'||s==='off')return'Off-hand';return'Tools'}
  if(/seed$/.test(k))return'Seeds';if(/log$|^wood$/.test(k))return'Logs';if(/ore$|^iron$|^stone$|^coal$/.test(k))return'Ores and stone';if(/bar$/.test(k))return'Bars';if(/^xpb_/.test(k))return'Skill tomes';
  if(COOKS.some(c=>c[0]===k))return'Raw food';if(FURN2D.some(f=>f.k===k))return'Furniture';return'Other'}
/* ---------- pages ---------- */
function wkItemPage(k){const it=IT[k];if(!it)return'<p>Not an item.</p>';const e=it.eq;let h='<div class="wh"><img src="'+icon(k)+'" class="big"><div><h2>'+wkE(it.n)+'</h2><p>'+wkE(it.d)+'</p><p class="dim">'+wkGroup(k)+' · worth '+wkN(it.v)+' gold'+(cnt(k)?' · you have '+cnt(k).toLocaleString():'')+'</p></div></div>';
  if(e){const rows=[];if(e.slot)rows.push(['Slot',wkE(e.slot)]);if(e.kind)rows.push(['Kind',wkE(e.kind)]);if(e.tier!=null)rows.push(['Tier',e.tier]);if(e.arm)rows.push(['Armour',e.arm]);
    try{const rq=reqOf(k);if(rq)rows.push(['Needs',wkE(typeof rq==='string'?rq:JSON.stringify(rq))])}catch(x){}h+=wkCard('Gear',wkTbl(['',''],rows))}
  const so=wkSources(k),us=wkUses(k);h+=wkCard('How to get it',so.length?'<ul>'+so.map(s=>'<li>'+s+'</li>').join('')+'</ul>':'<p class="dim">Not found anywhere in 3D yet, or only from events, imports or other players.</p>');
  if(us.length)h+=wkCard('What it\'s for',' <ul>'+us.map(s=>'<li>'+s+'</li>').join('')+'</ul>');
  if(S.eatp===k)h+='<p class="dim">★ You eat this first.</p>';return h}
function wkSkillPage(i){const l=lv(i),x=S.xp[i]|0,nx=l<99?XT[l]:null;let h='<h2 style="color:'+SKC[i]+'">'+SKN[i]+'</h2><p>'+wkE(WKSKD[i])+'</p><p class="dim">You: level '+l+' · '+x.toLocaleString()+' XP'+(nx?' · '+(nx-x).toLocaleString()+' to level '+(l+1):'')+'</p>';
  const rows=[];const add=(L,what,xp)=>rows.push([L,what,xp==null?'':wkN(xp)]);
  for(const id in NK){const n=NK[id];if(n.sk===i)add(n.lv,wkE(n.n)+' → '+wkL(n.item),n.xp)}
  if(i===FISH){for(const f of FISHT)add(f.lv,wkL(f.k),f.xp);for(const isl in RFISH)for(const f of RFISH[isl])add(f[2],wkL(f[0],f[1])+' <span class="dim">('+wkE((REG[isl]&&REG[isl].n)||isl)+')</span>',f[3])}
  if(i===COOK)for(const c of COOKS)add(c[2],wkL(c[0])+' → '+wkL(c[1]),c[3]);
  if(i===FM)for(const r of LOGFM)add(r[1],'Campfire from '+wkL(r[0])+' (feed: +'+((FEEDT[r[0]]||[0,0])[1])+'s, '+((FEEDT[r[0]]||[0])[0])+' XP)',r[2]);
  if(i===FARM)for(const c in CROPS)add(CROPS[c].lv,wkL(CROPS[c].seed)+' → '+wkE(CROPS[c].n),CROPS[c].xp);
  for(const[r,st]of wkRecipes())if(r.sk===i)add(r.lv,wkL(r.k)+' <span class="dim">('+st+')</span>',r.xp);
  rows.sort((a,b)=>a[0]-b[0]);if(rows.length)h+=wkCard('Training',wkTbl(['Level','What','XP'],rows.map(r=>[r[0],r[1],r[2]])));
  const T0=PTREE[i]||PTREE[String(i)];if(T0){const pr=[];for(const L in T0.extra||{})pr.push([+L,'<b>Bonus</b>',wkE(T0.extra[L])]);for(const L in T0.choices||{})for(const c of T0.choices[L])pr.push([+L,'<b>'+wkE(c[1])+'</b>',wkE(c[2])]);
    pr.sort((a,b)=>a[0]-b[0]);h+=wkCard('Perks and bonuses','<p class="dim">At each perk level you choose one perk from the choices.</p>'+wkTbl(['Level','Perk',''],pr))}
  return h}
function wkMobPage(id){const m=MOBDEF[id];if(!m)return'';const dr=(m.drop||[]).map(d=>wkL(d[0])+' '+Math.round(d[1]*1000)/10+'%').join(', ');
  return'<h2>'+wkE(m.n)+'</h2>'+wkTbl(['',''],[['Health',m.hp],['Damage',m.dmg],['Speed',m.spd],['Gold',m.gold?m.gold[0]+'–'+m.gold[1]:'0'],['Drops',dr||'—']].filter(r=>r[1]!=null))}
function wkTab(t){const P0={
 start:()=>{const p=PATCH3[0],nx=[];for(let i=0;i<16;i++){if(i===15)continue;const T0=PTREE[i]||PTREE[String(i)],l=lv(i);if(!T0)continue;const L=Object.keys(T0.choices||{}).map(Number).filter(v=>v>l).sort((a,b)=>a-b)[0];if(L)nx.push([L-l,'<a data-wk3="skill:'+i+'">'+SKN[i]+'</a>','level '+L+': '+T0.choices[L].map(c=>wkE(c[1])).join(' or ')])}
   nx.sort((a,b)=>a[0]-b[0]);const tried=SKN.map((n,i)=>[n,i]).filter(([n,i])=>i!==15&&!(S.xp[i]>0));
   return'<div class="whero"><div><h2>SkillQuest 3D wiki</h2><p>Everything here is read from the game as it runs, so it always matches what you\'ll find.</p></div><button data-wk3="tab:patch">What\'s new<b>'+wkE(p.t)+'</b></button></div>'+
    wkCard('Your next perks',nx.length?wkTbl(['Levels away','Skill','Unlocks'],nx.slice(0,6)):'<p class="dim">You\'ve unlocked every perk!</p>')+
    (tried.length?wkCard('Skills you haven\'t tried',tried.map(([n,i])=>'<a data-wk3="skill:'+i+'">'+n+'</a>').join(' · ')):'')+
    wkCard('Sections',WKSECT3.slice(1).map(s=>'<a data-wk3="tab:'+s.t[0][0]+'">'+s.i+' '+s.n+'</a>').join(' · '))},
 guides:()=>wkCard('First steps','<p>New characters get a guided start in the quest box: talk to Elder Rowan in Hollow Village, chop wood by hand, make a wooden axe and pickaxe, mine stone and build a campfire. Tap the quest box for your quest log.</p>')+
   wkCard('Staying alive','<p>Food drains as you move and fight; EAT (E) picks a food for you, or pin one with ★ EAT FIRST from its bag page. Cook raw food at a campfire (F builds one from 3 logs and 1 stone). Monsters come out at night on Hollow Island, and campfires scare them off.</p>')+
   wkCard('Earning gold','<p>Sell what you gather and make to the shops in each town (each shop pays best for its own trade), finish quests and daily challenges, and beat bosses. Vessa in Emberwatch pays the most for potions.</p>')+
   wkCard('Boats and the islands','<p>Face the water and press G to set sail; face land and press G again to go ashore. Sera at the Saltmere harbour sends you on voyages to the outer islands, each with its own town, shop, monsters, fish and a sealed island boss.</p>')+
   wkCard('Dungeons and mines','<p>Dark squares on the map are entrances. Each floor gets tougher; the last one has the boss (or, in a mine, a Deep Vein).</p>'),
 controls:()=>wkCard('Keyboard and mouse',wkTbl(['Action','Key'],KACT.map(([id,n])=>[wkE(n),'<kbd>'+wkE(kName(KB[id]))+'</kbd>']))+'<p class="dim">Change any of them in Options > Controls.</p>')+
   wkCard('Controller',wkTbl(['Button','Action'],PACT.map(([n,lab])=>['<kbd>'+wkE(PADN[PADMAP[n]])+'</kbd>',wkE(lab)]))+'<p class="dim">Left stick moves, right stick turns the camera, L3 sprints. On the menu: the D-pad or stick moves, ✕ picks, ○ goes back.</p>'),
 skills:()=>'<div class="wgrid">'+SKN.map((n,i)=>'<a class="wc" data-wk3="skill:'+i+'"><b style="color:'+SKC[i]+'">'+n+'</b><small>Level '+lv(i)+' · '+wkE(WKSKD[i])+'</small></a>').join('')+'</div>',
 xp:()=>{const r=[];for(let l=2;l<=99;l++)r.push([l,XT[l-1].toLocaleString(),(XT[l-1]-XT[l-2]||XT[l-1]).toLocaleString()]);return'<p>XP needed for each level (the same table for every skill, 200,000,000 XP at most).</p>'+wkTbl(['Level','Total XP','From the last level'],r)},
 items:()=>{const G={};for(const k in IT){if(!IT[k].n||/_\+\d|_w$/.test(k))continue;const g=wkGroup(k);(G[g]=G[g]||[]).push(k)}const gs=Object.keys(G).sort();WK3.ig=WK3.ig&&G[WK3.ig]?WK3.ig:gs[0];
   return'<div class="wchips">'+gs.map(g=>'<button data-wk3="ig:'+wkE(g)+'" class="'+(g===WK3.ig?'on':'')+'">'+wkE(g)+'<small>'+G[g].length+'</small></button>').join('')+'</div><div class="wgrid">'+G[WK3.ig].sort((a,b)=>nm(a).localeCompare(nm(b))).map(k=>'<a class="wc" data-wk3="item:'+k+'"><span><img src="'+icon(k)+'"> <b>'+wkE(nm(k))+'</b></span><small>'+wkE(IT[k].d||'').slice(0,90)+'</small></a>').join('')+'</div>'},
 shops:()=>Object.keys(SHOPS).map(s=>{const S0=SHOPS[s];if(!S0.sell||!S0.sell.length)return'';return wkCard(wkE(S0.n||s)+(S0.who?' <span class="dim">· '+wkE(S0.who)+'</span>':''),wkTbl(['Item','Price','Today'],S0.sell.filter(r=>IT[r[0]]).map(r=>{let left='';try{left=typeof stkLeft==='function'?stkLeft(r[0])+' / '+stkMax(r[0]):stkMax(r[0])+' a day'}catch(e){}return[wkL(r[0]),r[1].toLocaleString()+'g',left]})))}).join('')+'<p class="dim">Shops restock each morning: 8 raw materials, 2 tools or pieces of gear, 20 of everything else and 200 bait a day.</p>',
 craft:()=>['Workbench','Furnace','Anvil'].map(st=>wkCard(st,wkTbl(['Level','Makes','Needs','XP'],wkRecipes().filter(x=>x[1]===st).sort((a,b)=>a[0].sk-b[0].sk||a[0].lv-b[0].lv).map(([r])=>[SKN[r.sk]+' '+r.lv,wkL(r.k)+(r.n>1?' ×'+r.n:''),wkCost(r.c),wkN(r.xp)])))).join(''),
 cook:()=>wkCard('Campfire cooking',wkTbl(['Level','Raw','Cooked','XP','Heals','Food'],COOKS.map(c=>[c[2],wkL(c[0]),wkL(c[1]),c[3],FOODV[c[1]]?FOODV[c[1]].heal:'',FOODV[c[1]]?FOODV[c[1]].hun+'%':''])))+'<p class="dim">The burn chance drops as your Cooking level rises. Gluttony at Cooking 99 eats for you at half health.</p>',
 brew:()=>wkCard('Cauldron',wkTbl(['Level','Potion','Needs','XP'],BREWR.map(r=>[r.lv,wkL(r.k),wkCost(r.c),r.xp])))+wkCard('Potions',wkTbl(['Potion','Effect'],Object.keys(POTS).filter(k=>IT[k]).map(k=>[wkL(k),wkE(POTS[k].n)]))),
 mobs:()=>'<div class="wgrid">'+Object.keys(MOBDEF).filter(k=>!MOBDEF[k].boss&&!/^wb_/.test(k)).map(k=>'<a class="wc" data-wk3="mob:'+k+'"><b>'+wkE(MOBDEF[k].n)+'</b><small>'+MOBDEF[k].hp+' health'+((MOBDEF[k].drop||[]).length?' · drops '+MOBDEF[k].drop.map(d=>wkE(nm(d[0]))).join(', '):'')+'</small></a>').join('')+'</div>',
 bosses:()=>wkCard('Dungeon bosses',wkTbl(['Boss','Dungeon','Health'],DUNS.filter(D=>D.boss&&MOBDEF[D.boss]).map(D=>['<a data-wk3="mob:'+D.boss+'">'+wkE(MOBDEF[D.boss].n)+'</a>',wkE(D.n),MOBDEF[D.boss].hp])))+
   wkCard('Island bosses',wkTbl(['Boss','Where','Health','Gold','XP'],Object.keys(IB).map(k=>[wkE(IB[k].n),wkE(IB[k].lm)+' ('+wkE((REG[k]&&REG[k].n)||k)+')',IB[k].hp,IB[k].gold.join('–'),IB[k].xp]))+'<p class="dim">Five sigil shards open an island\'s sealed door.</p>')+
   wkCard('World bosses',wkTbl(['Boss','Where','Health','Gold'],Object.keys(WBT).map(k=>[wkE(WBT[k].ic+' '+WBT[k].n),WBT[k].where.map(w=>wkE((REG[w]&&REG[w].n)||(w==='hollow'?'Hollow Island':w))).join(', '),WBT[k].hp.toLocaleString(),WBT[k].gold.join('–')]))+'<p class="dim">A world boss appears every 30 minutes and stays for 20. It roams round its lair; the map shows where.</p>'),
 dungeons:()=>wkTbl(['Dungeon','Monsters','Boss'],DUNS.filter(D=>D.n&&D.mobs).map(D=>[wkE(D.n),(D.mobs||[]).map(m=>'<a data-wk3="mob:'+m[0]+'">'+wkE((MOBDEF[m[0]]||{}).n||m[0])+'</a>').join(', '),D.boss&&MOBDEF[D.boss]?'<a data-wk3="mob:'+D.boss+'">'+wkE(MOBDEF[D.boss].n)+'</a>':'—'])),
 pets:()=>wkTbl(['Pet','Where from','Value'],Object.keys(PETDATA).map(k=>[IT['pet_'+k]?wkL('pet_'+k,PETDATA[k].n):wkE(PETDATA[k].n),wkE(PETSRC[k]||'—'),(PETDATA[k].v|0).toLocaleString()])),
 world:()=>wkCard('Islands',wkTbl(['Island','Town'],WMAPS.map(m=>[wkE(m.n||(m.id==='hollow'||!m.id?'Hollow Island':m.id)),wkE(m.town?m.town.n:(m===WMAPS[0]?MAP.TOWNS.map(t=>t.name).join(', '):'—'))])))+wkCard('Islets',ISLES.map(i=>wkE(i.n)).join(' · ')),
 npcs:()=>wkTbl(['Who','Where','What they do'],MAP.NPC.filter(n=>n.n||n.id).map(n=>{const id=n.id||n.n,sh=n.sc&&SHOPS[n.sc];const t=MAP.TOWNS.find(t=>Math.hypot(t.x-n.x,t.y-n.y)<30)||null;return[wkE(n.n||id),wkE(t?t.name:''),sh?'Shop: '+wkE(sh.n||''):wkE(((LINES[id]||[])[0]||'').slice(0,80))]})),
 quests:()=>wkTbl(['Quest','What','Reward'],QUESTS.map(q=>[wkE(q.n),wkE(q.d),[q.r.g?q.r.g+' gold':'',q.r.xp?q.r.xp[1]+' '+SKN[q.r.xp[0]]+' XP':'',q.r.it?wkL(q.r.it):''].filter(Boolean).join(', ')]))+'<p class="dim">Elder Rowan gives these one at a time. Townsfolk on the islands have their own quest lines, and Sera sends you on voyages.</p>',
 ach:()=>'<p>Your achievements and collection log are in Menu > Achievements.</p><button class="sb" data-wk3="openach">Open Achievements</button>',
 social:()=>'<p>Playing with other people (seeing each other, chat between players, friends, parties, trading, the World Market, guilds, PvP and duels, shared boss fights, leaderboards and the weekly event) comes with accounts and multiplayer. Your 2D character, items, guild and progress carry over when it does.</p>',
 patch:()=>PATCH3.map(p=>wkCard(wkE(p.t)+' <span class="dim">· '+wkE(p.d)+'</span>','<ul>'+p.n.map(x=>'<li>'+wkE(x)+'</li>').join('')+'</ul>')).join('')};
 try{return(P0[t]||P0.start)()}catch(e){console.warn('wiki',t,e);return'<p class="dim">This page couldn\'t be built.</p>'}}
function wkSearch(q){q=q.toLowerCase();const out=[];for(const k in IT){const it=IT[k];if(!it.n||/_\+\d|_w$/.test(k))continue;if(it.n.toLowerCase().includes(q))out.push('<a class="wc" data-wk3="item:'+k+'"><span><img src="'+icon(k)+'"> <b>'+wkE(it.n)+'</b></span><small>'+wkGroup(k)+'</small></a>')}
  SKN.forEach((n,i)=>{if(n.toLowerCase().includes(q))out.unshift('<a class="wc" data-wk3="skill:'+i+'"><b>'+n+'</b><small>Skill</small></a>')});
  for(const id in MOBDEF)if(String(MOBDEF[id].n).toLowerCase().includes(q))out.push('<a class="wc" data-wk3="mob:'+id+'"><b>'+wkE(MOBDEF[id].n)+'</b><small>Monster</small></a>');
  return'<h2>Search: '+wkE(q)+'</h2>'+(out.length?'<div class="wgrid">'+out.slice(0,120).join('')+'</div>':'<p class="dim">Nothing matches.</p>')}
function wkRender(){const el=WK3.el;if(!el)return;let title='',body='';
  if(WK3.q){title='Search';body=wkSearch(WK3.q)}else if(WK3.pg){const[a,b]=WK3.pg.split(':');title=a==='item'?'Item':a==='skill'?'Skill':'Monster';body=a==='item'?wkItemPage(b):a==='skill'?wkSkillPage(+b):wkMobPage(b)}
  else{const s=WKSECT3.find(s=>s.t.some(x=>x[0]===WK3.tab))||WKSECT3[0];title=s.t.find(x=>x[0]===WK3.tab)[1];body=(s.t.length>1?'<div class="wchips">'+s.t.map(x=>'<button data-wk3="tab:'+x[0]+'" class="'+(x[0]===WK3.tab?'on':'')+'">'+x[1]+'</button>').join('')+'</div>':'')+wkTab(WK3.tab)}
  const cur=WKSECT3.find(s=>s.t.some(x=>x[0]===WK3.tab));
  el.innerHTML='<div class="wtop"><b>📖 SkillQuest Wiki</b><input id="wk3q" placeholder="Search items, skills, monsters…" value="'+wkE(WK3.q)+'"><button data-wk3="back"'+(WK3.hist.length?'':' disabled')+'>‹ Back</button><button data-wk3="close">✕</button></div>'+
   '<div class="wmain"><nav>'+WKSECT3.map(s=>'<button data-wk3="tab:'+s.t[0][0]+'" class="'+(!WK3.pg&&!WK3.q&&s===cur?'on':'')+'">'+s.i+' '+s.n+(s.k==='news'&&wkNew3()?' <i>new</i>':'')+'</button>').join('')+'</nav><section><h1>'+wkE(title)+'</h1>'+body+'</section></div>';
  if(WK3.tab==='patch'&&!WK3.pg&&!WK3.q){try{localStorage.setItem('sq3d_seenv',PATCH3[0].v)}catch(e){}}
  const inp=el.querySelector('#wk3q');inp.addEventListener('input',()=>{WK3.q=inp.value.trim();const p=inp.selectionStart;wkRender();const i2=WK3.el.querySelector('#wk3q');i2.focus();try{i2.setSelectionRange(p,p)}catch(e){}})}
function wkGo(st){WK3.hist.push({tab:WK3.tab,pg:WK3.pg,q:WK3.q});if(WK3.hist.length>40)WK3.hist.shift();Object.assign(WK3,st);wkRender();const s=WK3.el.querySelector('section');if(s)s.scrollTop=0}
function openWiki(tab){if(!WK3.el){const css=document.createElement('style');css.textContent=`
#wk3{position:fixed;inset:0;z-index:60;background:#eef2f8;color:#1c2848;font:14px/1.45 system-ui,sans-serif;display:flex;flex-direction:column}
#wk3 .wtop{display:flex;gap:8px;align-items:center;padding:8px 12px;background:#26324e;color:#ffd86a;border-bottom:3px solid #141c32}#wk3 .wtop b{font:bold 18px "Pixelify Sans",monospace;white-space:nowrap}
#wk3 .wtop input{flex:1;min-width:80px;padding:7px 10px;border:2px solid #141c32;font:inherit}#wk3 .wtop button{font:inherit;font-weight:700;padding:6px 12px;background:#33426a;color:#ffd86a;border:2px solid #ffd86a;cursor:pointer}#wk3 .wtop button:disabled{opacity:.4}
#wk3 .wmain{flex:1;display:flex;min-height:0}#wk3 nav{width:190px;overflow:auto;background:#dde4f0;border-right:2px solid #b8c4da;padding:6px}#wk3 nav button{display:block;width:100%;text-align:left;font:inherit;font-weight:700;padding:8px 10px;margin:2px 0;border:0;background:none;color:#2c3a5c;cursor:pointer}
#wk3 nav button.on{background:#26324e;color:#fff}#wk3 nav i{font-style:normal;font-size:11px;background:#e04040;color:#fff;padding:1px 5px;margin-left:4px}
#wk3 section{flex:1;overflow:auto;padding:14px 18px 40px}#wk3 h1{margin:0 0 10px;font:bold 22px "Pixelify Sans",monospace}#wk3 h2{margin:0 0 6px}#wk3 .dim{color:#5a6680}
#wk3 .wc{display:block;background:#fff;border:2px solid #c9d3e4;padding:10px 12px;margin:0 0 10px;color:inherit;text-decoration:none}#wk3 .wc>b{display:block;margin-bottom:4px}#wk3 a.wc{cursor:pointer}#wk3 a.wc:hover{border-color:#3c5898}#wk3 .wc small{display:block;color:#5a6680}
#wk3 .wgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}#wk3 .wgrid .wc{margin:0}
#wk3 a[data-wk3]{color:#2b52a8;cursor:pointer}#wk3 a img{width:16px;height:16px;image-rendering:pixelated;vertical-align:-3px;margin-right:3px}#wk3 .wc img{width:20px;height:20px;image-rendering:pixelated;vertical-align:-5px}
#wk3 .wt{border-collapse:collapse;width:100%;background:#fff}#wk3 .wt th{text-align:left;background:#e3e9f3;padding:5px 8px}#wk3 .wt td{padding:5px 8px;border-top:1px solid #e3e9f3;vertical-align:top}
#wk3 .wchips{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}#wk3 .wchips button{font:inherit;font-weight:700;font-size:12px;padding:5px 9px;border:2px solid #b8c4da;background:#fff;color:#2c3a5c;cursor:pointer}#wk3 .wchips button.on{background:#26324e;color:#fff;border-color:#26324e}#wk3 .wchips small{opacity:.7;margin-left:4px}
#wk3 .wh{display:flex;gap:14px;align-items:flex-start;margin-bottom:10px}#wk3 img.big{width:64px;height:64px;image-rendering:pixelated;background:#fff;border:2px solid #c9d3e4}
#wk3 .whero{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;background:#26324e;color:#fff;padding:14px 16px;margin-bottom:12px;border:2px solid #141c32}#wk3 .whero h2{color:#ffd86a}#wk3 .whero p{margin:4px 0 0;color:#d8e2f6}
#wk3 .whero button{text-align:left;font:inherit;font-weight:600;font-size:12px;padding:8px 12px;border:2px solid #ffd86a;background:#33426a;color:#ffd86a;cursor:pointer;max-width:340px}#wk3 .whero button b{display:block;color:#fff;font-size:14px}
#wk3 kbd{background:#26324e;color:#fff;padding:1px 6px;font:12px monospace}#wk3 ul{margin:4px 0;padding-left:20px}
@media(max-width:700px){#wk3 .wmain{flex-direction:column}#wk3 nav{width:auto;display:flex;overflow-x:auto;border-right:0;border-bottom:2px solid #b8c4da}#wk3 nav button{width:auto;white-space:nowrap}#wk3 .wtop b{display:none}}`;document.head.appendChild(css);
  const el=WK3.el=document.createElement('div');el.id='wk3';el.style.display='none';document.body.appendChild(el);
  el.addEventListener('click',e=>{const b=e.target.closest('[data-wk3]');if(!b)return;e.stopPropagation();const a=b.dataset.wk3,i=a.indexOf(':'),op=i<0?a:a.slice(0,i),v=i<0?'':a.slice(i+1);sfx('pick');
   if(op==='close')return closeWiki();if(op==='back'){const h=WK3.hist.pop();if(h){Object.assign(WK3,h);wkRender()}return}
   if(op==='openach'){closeWiki();openPanel('ach');return}if(op==='tab')return wkGo({tab:v,pg:null,q:''});if(op==='ig'){WK3.ig=v;return wkRender()}wkGo({pg:op+':'+v,q:''})})}
  WK3.open=true;WK3.el.style.display='flex';if(tab)WK3.tab=tab;WK3.pg=null;WK3.q='';WK3.hist=[];wkRender()}
function closeWiki(){WK3.open=false;if(WK3.el)WK3.el.style.display='none';try{if(typeof rSM==='function')rSM()}catch(e){}}
window.addEventListener('keydown',e=>{if(!WK3.open)return;if(e.code==='Escape'){closeWiki();e.stopImmediatePropagation();e.preventDefault();return}if(!(WK3.el&&WK3.el.contains(e.target)))e.stopImmediatePropagation()},true);
window.addEventListener('keyup',e=>{if(WK3.open&&!(WK3.el&&WK3.el.contains(e.target)))e.stopImmediatePropagation()},true);
if(window.SQ3D_TEST)window.__sqwk={openWiki,closeWiki,wkGo,WK3,wkTab,wkSources,wkUses};

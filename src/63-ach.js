/* 63. Achievements and the collection log (2D 134; the 3D audit, 8 Dec). Menu > Achievements, two pages:
   - Achievements: 2D's 41 goals across skills, gathering, combat, quests and travel, wealth and collecting, each paying its gold once,
     the moment it's reached (a message and the level-up jingle), with progress shown until then.
   - Collection log: every item, gear piece and pet, by 2D's categories: what you've had in colour, the rest as a dark shape; tap one for
     its name.
   Counting works like 2D's: items arriving in a moment the matching skill gained XP, fires by Firemaking XP, monsters by `kills`,
   island boss wins by each win. Levels, gold, quests, chess and pets read the game itself, so they show straight away.
   Saved as S.ach = {c: counters, d: {id: day reached}, col: [item keys], rg: [islands visited]}: the same as 2D's `ach`, which the
   import now reads. Duels and trades wait for other players. */
const ACH=(()=>{const st=()=>{S.ach=S.ach&&typeof S.ach==='object'?S.ach:{};const a=S.ach;a.c=a.c||{};a.d=a.d||{};a.col=Array.isArray(a.col)?a.col:[];a.rg=Array.isArray(a.rg)?a.rg:[];return a};
 const cnt=k=>st().c[k]|0,maxLv=()=>Math.max(...SKN.map((_,i)=>lv(i))),tot=()=>SKN.reduce((s,_,i)=>s+lv(i),0);
 const quests=()=>Math.min(S.q?S.q.i|0:0,QUESTS.length),lines=()=>SIDEKEYS.filter(t=>VSIDE[t]&&vState(t).i>=VSIDE[t].length).length;
 const pets=()=>new Set([...Object.keys(S.inv).filter(k=>/^pet_/.test(k)&&cnt2(k)),...(S.eq&&S.eq.pet?[S.eq.pet]:[])]).size,cnt2=k=>(S.inv[k]|0)>0;
 const A=[];const add=(g,id,n,d,val,goal,gold)=>A.push({g,id,n,d,val,goal,gold});
 add('Skills','lv10','Getting Good','Reach level 10 in any skill',maxLv,10,50);add('Skills','lv30','Skilled','Reach level 30 in any skill',maxLv,30,250);
 add('Skills','lv50','Expert','Reach level 50 in any skill',maxLv,50,800);add('Skills','lv99','Master','Reach level 99 in any skill',maxLv,99,10000);
 add('Skills','tot50','Jack of All Trades','Reach total level 50',tot,50,100);add('Skills','tot150','Well Rounded','Reach total level 150',tot,150,500);
 add('Skills','tot300','Island Veteran','Reach total level 300',tot,300,1500);add('Skills','tot600','Living Legend','Reach total level 600',tot,600,5000);
 add('Gathering','log100','Lumberjack','Chop 100 logs',()=>cnt('wc'),100,100);add('Gathering','log1k','Timberlord','Chop 1,000 logs',()=>cnt('wc'),1000,800);
 add('Gathering','ore100','Rock Bottom','Mine 100 ore or stone',()=>cnt('mine'),100,100);add('Gathering','ore1k','Deep Delver','Mine 1,000 ore or stone',()=>cnt('mine'),1000,800);
 add('Gathering','fish50','Gone Fishin\'','Catch 50 fish',()=>cnt('fish'),50,100);add('Gathering','fish500','Master Angler','Catch 500 fish',()=>cnt('fish'),500,800);
 add('Gathering','for100','Forager','Forage 100 berries, mushrooms or plants',()=>cnt('forage'),100,100);add('Gathering','crop50','Green Fingers','Harvest 50 crops',()=>cnt('farm'),50,250);
 add('Gathering','cook50','Line Cook','Cook 50 meals',()=>cnt('cook'),50,100);add('Gathering','cook500','Head Chef','Cook 500 meals',()=>cnt('cook'),500,800);
 add('Gathering','fire25','Firestarter','Light 25 fires',()=>cnt('fire'),25,100);add('Gathering','craft25','Handy','Craft 25 things',()=>cnt('craft'),25,150);
 add('Gathering','smith25','Anvil Ringer','Smith 25 things (bars count too)',()=>cnt('smith'),25,150);
 add('Combat','kill1','First Blood','Beat a monster',()=>Math.max(cnt('kill'),0),1,20);add('Combat','kill100','Monster Hunter','Beat 100 monsters',()=>cnt('kill'),100,200);
 add('Combat','kill1k','Slayer','Beat 1,000 monsters',()=>cnt('kill'),1000,1500);add('Combat','ib1','Door Opener','Defeat an island boss',()=>Math.max((S.ibk||[]).length,cnt('ibw')),1,500);
 add('Combat','ib5','Legend of the Isles','Defeat all five island bosses',()=>(S.ibk||[]).length,5,5000);add('Combat','ib10','Boss Regular','Win 10 island boss fights',()=>cnt('ibw'),10,2000);
 add('Combat','duel1','Duelist','Win a duel against another player',()=>cnt('duelw'),1,200);add('Combat','duel10','Champion of the Ring','Win 10 duels',()=>cnt('duelw'),10,1500);
 add('Quests & travel','q10','Helping Hand','Finish 10 of Elder Rowan\'s quests',quests,10,200);add('Quests & travel','qall','Elder\'s Champion','Finish every one of Elder Rowan\'s quests',quests,()=>QUESTS.length,3000);
 add('Quests & travel','line3','Friend of the Island','Finish 3 village quest lines',lines,3,500);add('Quests & travel','lineall','Friend of Every Shore','Finish every village quest line',lines,()=>SIDEKEYS.length,3000);
 add('Quests & travel','sea1','Sea Legs','Set foot on another island',()=>st().rg.length,1,150);add('Quests & travel','sea5','World Traveller','Visit 5 islands beyond Hollow',()=>st().rg.length,5,1500);
 add('Quests & travel','chess5','Chess Champion','Win 5 games of chess',()=>(S.chess&&S.chess.w)|0,5,300);
 add('Quests & travel','daily7','Every Day Counts','Keep a 7-day daily challenge streak',()=>(S.daily&&S.daily.s)|0,7,1000);add('Quests & travel','trade1','Trader','Finish a trade with another player',()=>cnt('trade'),1,100);
 add('Wealth & collecting','g1k','Pocket Change','Have 1,000 gold at once',()=>S.gold,1000,0);add('Wealth & collecting','g10k','Well Off','Have 10,000 gold at once',()=>S.gold,10000,0);
 add('Wealth & collecting','g100k','Tycoon','Have 100,000 gold at once',()=>S.gold,100000,0);
 add('Wealth & collecting','col50','Collector','Fill 50 collection log slots',()=>colCount(),50,500);add('Wealth & collecting','col100','Hoarder','Fill 100 collection log slots',()=>colCount(),100,2000);
 add('Wealth & collecting','pet3','Pet Lover','Own 3 pets',pets,3,300);add('Wealth & collecting','pet10','Menagerie','Own 10 pets',pets,10,2000);
 const goalOf=a=>typeof a.goal==='function'?a.goal():a.goal;
 /* the collection log: 2D's categories, in order (each item in the first that fits) */
 const FISH=['shrimp','trout','salmon','swordfish','rainbow','pike','gcarp','eeel','lsnap','icod','gchar','vray','cangl'];
 const CATS=[['Logs',k=>/^(wood|heartwood|\w+log)$/.test(k)],['Ores & bars',k=>/^(stone|iron|\w*ore|[isgma]bar)$/.test(k)],['Fish',k=>FISH.includes(k)],
  ['Cooking',k=>/^c(shrimp|trout|salmon|swordfish|rainbow|pike|gcarp|eeel|lsnap|icod|gchar|vray|cangl|shroom)$/.test(k)||['cooked','bread','rcarrot','pie','stew','jam','rnuts'].includes(k)],
  ['Farming & foraging',k=>['berry','wheat','carrot','pumpkin','honey','goldcrop','cfruit','nuts','shroom','meat','pelt','bone'].includes(k)],
  ['Rare finds',k=>/^ibs_/.test(k)||['elixir','coin','ftroph','eq_fcrown','eq_ohat','eq_sword8','ja_frost','ja_dsoul','ja_thorn','ja_ember','pet_pweb','pet_pvoidl'].includes(k)],
  ['Gems & jewellery',k=>/^(ruby|sapphire|emerald|diamond|jr_\w+|ja_\w+)$/.test(k)],['Weapons & tools',k=>/^(eq_(sword|axe|pick|bow|w)\w*|eq_sledge|eq_rod|eq_hoe|eq_can|idag|sdag)$/.test(k)],
  ['Armour',k=>/^eq_(helm|body|legs|r(helm|body|legs)|m(helm|body|legs))\w*$/.test(k)],['Pets',k=>/^pet_/.test(k)]];
 const COPYK=/^u[123]_|^w\d+_/;let CATL=null;
 function cats(){if(CATL)return CATL;const used=new Set(),out=[];for(const[n,f]of CATS){const L=[];for(const k in IT){if(used.has(k)||/^eq_cu_|^u[123]_/.test(k)||!IT[k].n)continue;if(f(k)){L.push(k);used.add(k)}}out.push([n,L])}return CATL=out}
 const inLog=k=>cats().some(([,L])=>L.includes(k)),colSet=()=>new Set(st().col);
 const colCount=()=>{const C=colSet();let n=0;for(const[,L]of cats())for(const k of L)if(C.has(k))n++;return n},colTotal=()=>cats().reduce((s,[,L])=>s+L.length,0);
 function note(k,quiet){const a=st();if(!IT[k]||COPYK.test(k)||a.col.includes(k)||!inLog(k))return;a.col.push(k);const rare=cats().find(([n])=>n==='Rare finds')[1].includes(k)||/^pet_/.test(k);if(rare&&!quiet)say('New in your collection log: '+IT[k].n.replace(/ \(pet\)$/,'')+'!')}
 /* counting */
 const WHICH={1:'wc',2:'mine',3:'forage',9:'fish',4:'cook',11:'farm',6:'craft',10:'smith'},MIN1={craft:1,smith:1};let LAST=null,LK=null,XF=new Set(),tick=0,seeded=false;
 {const _ax=addXp;addXp=function(i,x){if(x>0){XF.add(i);if(i===FM)st().c.fire=cnt('fire')+1}return _ax.apply(this,arguments)}}
 {const _ib=ibReward;ibReward=function(){st().c.ibw=cnt('ibw')+1;return _ib.apply(this,arguments)}}
 function seed(){for(const k in S.inv)if((S.inv[k]|0)>0)note(k,true);for(const s in S.eq||{})if(S.eq[s])note(baseOf(S.eq[s]),true)}
 function step(dt){if(!started||dead)return;if(!seeded){seed();seeded=true;LK=S.kills|0}
  if(LAST){const got={};let tot=0;for(const k in S.inv){const v=(S.inv[k]|0)-(LAST[k]|0);if(v>0){got[k]=v;tot+=v;note(k)}}if(XF.size)for(const i of XF){const c=WHICH[i];if(!c)continue;st().c[c]=cnt(c)+(MIN1[c]?Math.max(1,tot):tot)}}
  if((S.kills|0)>LK){st().c.kill=cnt('kill')+((S.kills|0)-LK)}LK=S.kills|0;XF.clear();LAST=Object.assign({},S.inv);
  if((tick-=dt)<=0){tick=1;for(const s in S.eq||{})if(S.eq[s])note(baseOf(S.eq[s]));const m=curMap();if(m&&m.id!=='hollow'&&!st().rg.includes(m.id))st().rg.push(m.id);check()}}
 function check(){const a=st();for(const x of A){if(a.d[x.id])continue;let v=0;try{v=x.val()}catch(e){}if(v>=goalOf(x)){a.d[x.id]=Math.floor(Date.now()/864e5);if(x.gold)S.gold+=x.gold;
   say('Achievement unlocked: '+x.n+'!'+(x.gold?' +'+x.gold.toLocaleString()+' gold':''));try{sfx('lvl')}catch(e){}try{save()}catch(e){}if(pnOpen==='ach')renderPanel();break}}}
 return{A,goalOf,cats,colSet,colCount,colTotal,step,check,st,reset(){LAST=null;seeded=false}}})();
/* the import: 2D's ach comes across as it is */
{const _ir=importRecord;importRecord=function(r){const o=_ir.apply(this,arguments);try{const v=r.ach;if(v&&typeof v==='object')S.ach={c:Object.assign({},v.c||{}),d:Object.assign({},v.d||{}),col:Array.isArray(v.col)?v.col.filter(k=>typeof k==='string'):[],rg:Array.isArray(v.rg)?v.rg.filter(k=>typeof k==='string'):[]};ACH.reset()}catch(e){}return o}}
{const _l=load;load=function(){const r=_l.apply(this,arguments);ACH.reset();return r}}
{const _v=vmTick;vmTick=function(dt){_v.apply(this,arguments);try{ACH.step(dt)}catch(e){if(!ACH.e){ACH.e=1;console.warn('ach',e)}}}}
/* the screen */
let ACHV='a',ACHPICK='';
{const st=document.createElement('style');st.textContent=`#pbody .ach{display:flex;gap:10px;align-items:center;padding:8px 4px;border-bottom:1px solid rgba(90,60,30,.2)}#pbody .ach.done{background:rgba(120,180,60,.12)}
#pbody .ach .ic{flex:none;width:30px;height:30px;display:flex;align-items:center;justify-content:center;font-weight:700;border:2px solid #7a5a3a;background:#efe2c4;color:#7a5a3a}#pbody .ach.done .ic{background:#f8d048;border-color:#a07010;color:#604000}
#pbody .ach .tx{flex:1;min-width:0}#pbody .ach b{display:block}#pbody .ach small{display:block;opacity:.85}#pbody .ach .bar{height:5px;background:rgba(90,60,30,.2);margin-top:4px}#pbody .ach .bar div{height:5px;background:#5a9a3a}
#pbody .ach .gd{flex:none;font-weight:700;color:#a07010}#pbody .colg{display:grid;grid-template-columns:repeat(auto-fill,minmax(42px,1fr));gap:4px;margin:6px 0 12px}
#pbody .colg button{all:unset;cursor:pointer;aspect-ratio:1;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.35);border:2px solid rgba(90,60,30,.25)}#pbody .colg button.on{background:#f8f0d8;border-color:#c8a060}
#pbody .colg img{width:30px;height:30px;image-rendering:pixelated}#pbody .colg button:not(.on) img{filter:brightness(0);opacity:.3}#pbody .colh{display:flex;justify-content:space-between;font-weight:700;margin-top:8px}`;document.head.appendChild(st)}
function achHTML(){const a=ACH.st();let h='<div style="display:flex;gap:6px;margin:0 0 8px"><button class="sb" data-ach="a" style="flex:1;opacity:'+(ACHV==='a'?1:.55)+'">Achievements</button><button class="sb" data-ach="c" style="flex:1;opacity:'+(ACHV==='c'?1:.55)+'">Collection log</button></div>';
 if(ACHV==='a'){const n=ACH.A.filter(x=>a.d[x.id]).length;h+='<p class="dim">'+n+' of '+ACH.A.length+' achievements · each pays gold the moment you reach it.</p>';let g='';
  for(const x of ACH.A){if(x.g!==g){g=x.g;h+='<div class="colh"><span>'+esc(g)+'</span></div>'}const goal=ACH.goalOf(x);let v=0;try{v=x.val()}catch(e){}const dn=!!a.d[x.id],pc=Math.min(100,Math.round(v/goal*100));
   h+='<div class="ach'+(dn?' done':'')+'"><div class="ic">'+(dn?'✓':'?')+'</div><div class="tx"><b>'+esc(x.n)+'</b><small>'+esc(x.d)+'</small>'+(dn?'':'<div class="bar"><div style="width:'+pc+'%"></div></div><small>'+Math.min(v,goal).toLocaleString()+' / '+goal.toLocaleString()+'</small>')+'</div>'+(x.gold?'<div class="gd">'+x.gold.toLocaleString()+' g</div>':'')+'</div>'}}
 else{const C=ACH.colSet();h+='<p class="dim">'+ACH.colCount()+' of '+ACH.colTotal()+' found. <b class="acpick">'+esc(ACHPICK||'Tap a slot to see its name.')+'</b></p>';
  for(const[n,L]of ACH.cats()){const got=L.filter(k=>C.has(k)).length;h+='<div class="colh"><span>'+esc(n)+'</span><span>'+got+'/'+L.length+'</span></div><div class="colg">'+L.map(k=>{const on=C.has(k);return'<button class="'+(on?'on':'')+'" data-acn="'+esc(on?IT[k].n.replace(/ \(pet\)$/,''):'Not found yet')+'"><img alt="" src="'+icon(k)+'"></button>'}).join('')+'</div>'}}
 return h}
{const _rp=renderPanel;renderPanel=function(){if(pnOpen==='ach'){$('#ptabs').innerHTML='';$('#ptitle').textContent='Achievements';$('#pbody').innerHTML=achHTML();return}return _rp.apply(this,arguments)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ach],[data-acn]');if(!b||pnOpen!=='ach')return;if(b.dataset.ach){ACHV=b.dataset.ach;ACHPICK='';sfx('talk');renderPanel();return}
 ACHPICK=b.dataset.acn;const q=document.querySelector('#pbody .acpick');if(q)q.textContent=ACHPICK});
if(window.SQ3D_TEST)window.__sqach=ACH;
/* 2D's other achievement groups (256/262: Drop Card; 215: Meteors) */
{const A=ACH.A,c=k=>()=>ACH.st().c[k]|0,add=(g,id,n,d,val,goal,gold)=>{if(!A.some(a=>a.id===id))A.push({g,id,n,d,val,goal,gold})};
 const rows=()=>DCROWS.map(r=>({key:dcKeyOf(r[0]),g:r[2]})),earned=C=>(cnt(C.key)+(dcShOf(C.key)?cnt(dcShOf(C.key)):0))>0;
 const nE=f=>rows().filter(C=>(!f||f(C))&&earned(C)).length,nA=f=>rows().filter(C=>!f||f(C)).length,sh=()=>rows().reduce((a,C)=>a+(dcShOf(C.key)?cnt(dcShOf(C.key)):0),0);
 add('Drop Card','dc_first','First card','Find your first Drop Card.',()=>nE(),1,100);add('Drop Card','dc_10','Collector','Find 10 different Drop Cards.',()=>nE(),10,500);
 add('Drop Card','dc_25','Card hoarder','Find 25 different Drop Cards.',()=>nE(),25,1500);add('Drop Card','dc_mon','Monster binder','Find every monster card.',()=>nE(C=>C.g==='reg'),()=>nA(C=>C.g==='reg'),5000);
 add('Drop Card','dc_tree','Grove keeper','Find every tree card.',()=>nE(C=>C.g==='tree'),()=>nA(C=>C.g==='tree'),1000);add('Drop Card','dc_boss1','Trophy card','Find a boss card.',()=>nE(C=>DCBOSS.has(C.g)),1,2000);
 add('Drop Card','dc_boss','Boss collector','Find every boss card.',()=>nE(C=>DCBOSS.has(C.g)),()=>nA(C=>DCBOSS.has(C.g)),25000);add('Drop Card','dc_shiny','Ooh, shiny','Find a shiny Drop Card.',sh,1,1000);
 add('Drop Card','dc_win','Card shark','Win a Drop Card match.',c('dcwin'),1,500);add('Drop Card','dc_pvp','Card duelist','Win a Drop Card match against another player.',c('dcpvpw'),1,500);
 add('Meteors','met1','Starfall','Help break a meteor core',c('mtcore'),1,300);add('Meteors','met10','Meteor Chaser','Help break 10 meteor cores',c('mtcore'),10,2500);
 add('Meteors','mettop','Biggest Hitter','Do the most damage to a meteor core',c('mttop'),1,1000);add('Meteors','metvein','Star Miner','Break 25 meteorite veins',c('mtvein'),25,1500);
 add('Meteors','metdust','Stardust Collector','Pick up 50 stardust',c('mtdust'),50,500);add('Meteors','metisl','Far From Home','Help break a meteor core on an island',c('mtisl'),1,750)}
{const _f=dcFinish;dcFinish=function(){const won=DCM&&!DCM.done&&DCM.s&&DCM.s.win===0;const r=_f.apply(this,arguments);if(won){const a=ACH.st();a.c.dcwin=(a.c.dcwin|0)+1;ACH.check()}return r}}
/* a broken meteor core: you always count as the top damage dealer alone; veins and stardust by what lands in the bag */
let MTPAYING=false;{const _p=mtPay;mtPay=function(){const c=MT.cur,paid=c&&mtPaid(c.id);MTPAYING=true;try{return _p.apply(this,arguments)}finally{MTPAYING=false;if(c&&!paid&&mtPaid(c.id)){const a=ACH.st();a.c.mtcore=(a.c.mtcore|0)+1;a.c.mttop=(a.c.mttop|0)+1;if(c.loc&&c.loc!=='hollow')a.c.mtisl=(a.c.mtisl|0)+1}}}}
{let lastD=null,lastO=null;setInterval(()=>{if(!started)return;const d=cnt('stardust'),o=cnt('meteorore');if(lastD!=null&&d>lastD){const a=ACH.st();a.c.mtdust=(a.c.mtdust|0)+(d-lastD)}
  if(lastO!=null&&o>lastO&&o-lastO<=3&&!MTPAYING&&MT.cur){const a=ACH.st();a.c.mtvein=(a.c.mtvein|0)+1}lastD=d;lastO=o},250)}
